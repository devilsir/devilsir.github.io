export class SceneBudget {
    candidates = { data: [], length: 0 };
    baseScale = 1;
    scaleMultiplier = 1;
    rehearsal = null;
    calm = 0;
    patience = 3;
    samples = [];
    work = [];

    constructor(scene, camera, canLimitView) {
        this.engine = scene.getEngine();
        const defaultCandidates = scene.getActiveMeshCandidates.bind(scene);
        scene.getActiveMeshCandidates = () => {
            if (this.rehearsal)
                return this.rehearsal;
            if (scene.activeCamera !== camera || !canLimitView())
                return defaultCandidates();
            const view = camera.globalPosition;
            const frustum = scene.frustumPlanes;
            // Além desta distância a névoa já escondeu mais de 97% da imagem.
            const fogRange = scene.fogDensity > 0 ? 1.9 / scene.fogDensity : camera.maxZ;
            const range = Math.min(this.viewRange, fogRange);
            const radiusSquared = range * range;
            const { data } = this.candidates;
            let length = 0;
            for (const mesh of scene.meshes) {
                // Peças reunidas pelo StaticScenery já aparecem no conjunto delas.
                if (mesh.staticJoined || !mesh.isEnabled() || mesh.isBlocked)
                    continue;
                // Invisible collision bodies stay in the scene for movement and rays.
                // Babylon's render candidate callback is independent of those queries.
                if (mesh.actionManager) {
                    data[length++] = mesh;
                    continue;
                }
                if (!mesh.isVisible || mesh.visibility <= 0 || !(mesh.layerMask & camera.layerMask))
                    continue;
                mesh.nearDistance = mesh.metadata?.backdrop ? 1e9 : 0;
                if (!mesh.alwaysSelectAsActiveMesh && !mesh.hasInstances && !mesh.hasThinInstances) {
                    mesh.computeWorldMatrix();
                    const { minimumWorld: min, maximumWorld: max } = mesh.getBoundingInfo().boundingBox;
                    const x = Math.max(min.x - view.x, view.x - max.x, 0);
                    const y = Math.max(min.y - view.y, view.y - max.y, 0);
                    const z = Math.max(min.z - view.z, view.z - max.z, 0);
                    const distance = x * x + y * y + z * z;
                    if (distance > radiusSquared)
                        continue;
                    mesh.nearDistance = distance;
                    if (!scene.skipFrustumClipping && frustum && !mesh.isInFrustum(frustum))
                        continue;
                }
                data[length++] = mesh;
            }
            data.length = length;
            this.candidates.length = length;
            return this.candidates;
        };
        // Do mais perto para o mais longe: a placa descarta sem calcular o que ficou
        // atrás de uma parede já desenhada.
        scene.setRenderingOrder(0, (a, b) => (a.getMesh().nearDistance ?? 0) - (b.getMesh().nearDistance ?? 0));
    }

    // Ensaio: por alguns quadros, atrás da tela de carregamento, desenha estas peças onde
    // quer que estejam. O driver só termina de montar um shader no primeiro desenho, e
    // era isso que travava o jogo ao virar para uma sala nova.
    async rehearse(meshes, nextFrame) {
        const usual = meshes.map((mesh) => mesh.alwaysSelectAsActiveMesh);
        for (const mesh of meshes) mesh.alwaysSelectAsActiveMesh = true;
        this.rehearsal = { data: meshes, length: meshes.length };
        try {
            for (let frame = 0; frame < 3; frame++) await nextFrame();
        }
        finally {
            this.rehearsal = null;
            meshes.forEach((mesh, index) => { mesh.alwaysSelectAsActiveMesh = usual[index]; });
        }
    }

    configure(quality, canvas) {
        this.viewRange = quality.viewRange;
        this.adaptive = quality.effects > 0 && quality.effects < 4;
        const pixels = Math.max(1, canvas.clientWidth * canvas.clientHeight);
        this.baseScale = Math.max(quality.minScale, Math.sqrt(pixels / quality.maxPixels));
        this.scaleMultiplier = 1;
        this.calm = 0;
        this.patience = 3;
        this.samples.length = this.work.length = 0;
        if (!this.resize())
            this.engine.resize();
    }

    // Só reduz a resolução quando a placa é o gargalo. Se a demora vier do processador
    // (`workMs`), menos pixels não ajudariam e a imagem ficaria borrada à toa. A mediana
    // ignora engasgos isolados, como a abertura de uma sala.
    sample(elapsedMs, targetFps, workMs = 0) {
        if (!this.adaptive || elapsedMs <= 0)
            return;
        this.samples.push(elapsedMs);
        this.work.push(workMs);
        if (this.samples.length < 90)
            return;
        const middle = (values) => values.sort((a, b) => a - b)[values.length >> 1];
        const frameBudget = 1000 / targetFps;
        const frameTime = middle(this.samples), workTime = middle(this.work);
        this.samples.length = this.work.length = 0;
        if (frameTime > frameBudget * 1.14 && workTime < frameTime * 0.72 && this.scaleMultiplier < 1.5) {
            this.scaleMultiplier = Math.min(1.5, this.scaleMultiplier * 1.1);
            // Cada queda exige mais tempo de folga antes de tentar subir de novo; sem isso
            // a imagem ficaria mudando de nitidez a cada poucos segundos.
            this.patience = Math.min(40, this.patience * 2);
        }
        else if (frameTime < frameBudget * 1.08 && this.scaleMultiplier > 1 && ++this.calm >= this.patience)
            this.scaleMultiplier = Math.max(1, this.scaleMultiplier / 1.06);
        else return;
        this.calm = 0;
        this.resize();
    }

    resize() {
        const scale = this.baseScale * this.scaleMultiplier;
        if (Math.abs(this.engine.getHardwareScalingLevel() - scale) <= 0.001)
            return false;
        this.engine.setHardwareScalingLevel(scale);
        return true;
    }
}
