export class SceneBudget {
    candidates = { data: [], length: 0 };
    baseScale = 1;
    scaleMultiplier = 1;
    sampleTime = 0;
    sampleFrames = 0;

    constructor(scene, camera, canLimitView) {
        this.engine = scene.getEngine();
        const defaultCandidates = scene.getActiveMeshCandidates.bind(scene);
        scene.getActiveMeshCandidates = () => {
            if (scene.activeCamera !== camera || !canLimitView())
                return defaultCandidates();
            const view = camera.globalPosition;
            const frustum = scene.frustumPlanes;
            const fogRange = scene.fogDensity > 0 ? 2.15 / scene.fogDensity : camera.maxZ;
            const range = Math.max(this.viewRange, fogRange);
            const radiusSquared = range * range;
            const { data } = this.candidates;
            let length = 0;
            for (const mesh of scene.meshes) {
                if (!mesh.isEnabled() || mesh.isBlocked)
                    continue;
                // Invisible collision bodies stay in the scene for movement and rays.
                // Babylon's render candidate callback is independent of those queries.
                if (mesh.actionManager) {
                    data[length++] = mesh;
                    continue;
                }
                if (!mesh.isVisible || mesh.visibility <= 0 || !(mesh.layerMask & camera.layerMask))
                    continue;
                if (!mesh.alwaysSelectAsActiveMesh && !mesh.hasInstances && !mesh.hasThinInstances) {
                    mesh.computeWorldMatrix();
                    const { minimumWorld: min, maximumWorld: max } = mesh.getBoundingInfo().boundingBox;
                    const x = Math.max(min.x - view.x, view.x - max.x, 0);
                    const y = Math.max(min.y - view.y, view.y - max.y, 0);
                    const z = Math.max(min.z - view.z, view.z - max.z, 0);
                    if (x * x + y * y + z * z > radiusSquared)
                        continue;
                    if (!scene.skipFrustumClipping && frustum && !mesh.isInFrustum(frustum))
                        continue;
                }
                data[length++] = mesh;
            }
            data.length = length;
            this.candidates.length = length;
            return this.candidates;
        };
    }

    configure(quality, canvas) {
        this.viewRange = quality.viewRange;
        this.adaptive = quality.effects > 0 && quality.effects < 4;
        const pixels = Math.max(1, canvas.clientWidth * canvas.clientHeight);
        this.baseScale = Math.max(quality.minScale, Math.sqrt(pixels / quality.maxPixels));
        this.scaleMultiplier = 1;
        this.sampleTime = 0;
        this.sampleFrames = 0;
        if (!this.resize())
            this.engine.resize();
    }

    sample(elapsedMs, targetFps) {
        if (!this.adaptive || elapsedMs <= 0)
            return;
        this.sampleTime += elapsedMs;
        this.sampleFrames++;
        if (this.sampleTime < 1800)
            return;
        const frameBudget = 1000 / targetFps;
        const frameTime = this.sampleTime / this.sampleFrames;
        this.sampleTime = 0;
        this.sampleFrames = 0;
        if (frameTime > frameBudget * 1.26)
            this.scaleMultiplier = Math.min(1.42, this.scaleMultiplier * 1.12);
        else if (frameTime < frameBudget * 1.08)
            this.scaleMultiplier = Math.max(1, this.scaleMultiplier / 1.045);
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
