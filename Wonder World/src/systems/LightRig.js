import { Color3 } from "@babylonjs/core/Maths/math.color";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { Light } from "@babylonjs/core/Lights/light";
import { PointLight } from "@babylonjs/core/Lights/pointLight";
import { SpotLight } from "@babylonjs/core/Lights/spotLight";
import { SphericalPolynomial } from "@babylonjs/core/Maths/sphericalPolynomial";
import { RawCubeTexture } from "@babylonjs/core/Materials/Textures/rawCubeTexture";

const CHOICE_INTERVAL = 0.16;
const FADE_SECONDS = 0.32;
const HIDDEN = () => false;
// A luz real perde força com o quadrado da distância; as intensidades escritas nos
// capítulos eram pequenas demais para alcançar o chão a quatro metros do teto.
const POINT_GAIN = 84;
const SPOT_GAIN = 58;
// Faróis e holofotes foram escritos com valores muito maiores que as lâmpadas de teto.
const soften = (intensity) => intensity / (1 + intensity * 0.24);

/**
 * O motor ilumina cada objeto com poucas luzes e escolhe pela ordem de criação. Em um
 * mapa com dezenas de luminárias, quase nenhuma aparecia. Aqui as luzes dos capítulos
 * viram apenas uma descrição, e um grupo fixo de luzes reais assume as mais importantes
 * perto do jogador. O número fixo também evita recompilar shaders no meio do jogo.
 */
export class LightRig {
    sources = new Set();
    slots = [];
    clock = 0;
    snapNext = true;
    focus = new Vector3();

    constructor(scene, camera, { points = 3, spots = 1 } = {}) {
        this.scene = scene;
        this.camera = camera;
        this.dark = Color3.Black();
        for (let index = 0; index < 6; index++) this.addSlot(new PointLight(`rig-point-${index}`, Vector3.Zero(), scene), "point");
        for (let index = 0; index < 2; index++) this.addSlot(new SpotLight(`rig-spot-${index}`, Vector3.Zero(), new Vector3(0, -1, 0), 1, 2, scene), "spot");
        this.configure(points, spots);
        for (const light of scene.lights) if (this.capture(light)) light._resyncMeshes();
        // O aviso oficial de luz nova chega atrasado, depois de todos os materiais terem
        // sido marcados para recompilar. A entrada é desviada antes disso.
        const add = scene.addLight.bind(scene);
        scene.addLight = (light) => {
            if (!this.capture(light)) return add(light);
            const { meshes } = scene;
            scene.meshes = [];
            try {
                add(light);
            }
            finally {
                scene.meshes = meshes;
            }
        };
        this.removal = scene.onLightRemovedObservable.add((light) => this.sources.delete(light));
        scene.environmentTexture = this.createEnvironment();
        // O aviso chega antes de o material terminar de nascer, por isso o ajuste espera.
        this.materialObserver = scene.onNewMaterialAddedObservable.add((material) => queueMicrotask(() => this.prepare(material)));
    }

    addSlot(light, type) {
        light.metadata = { constructionEditorLight: true, lightRig: true };
        light.falloffType = Light.FALLOFF_GLTF;
        light.intensity = 0;
        light.range = 12;
        // Fora do estado salvo pelo modo construção e do piscar das luminárias.
        light.doNotSerialize = true;
        this.slots.push({ light, type, source: null, next: null, fade: 0, active: true });
    }

    configure(points, spots) {
        this.maxSpots = spots;
        const left = { point: points, spot: spots };
        for (const slot of this.slots) this.activate(slot, left[slot.type]-- > 0);
        this.lightCount = points + spots + 4;
        for (const material of this.scene.materials) this.prepare(material);
        this.snapNext = true;
    }

    activate(slot, active) {
        slot.active = active;
        if (!active) {
            slot.light.intensity = slot.fade = 0;
            slot.source = slot.next = null;
        }
        if (slot.light.isEnabled(false) !== active) slot.light.setEnabled(active);
    }

    // Cada vaga de holofote custa quase um milissegundo na placa mesmo apagada, então ela só
    // existe nos setores que têm holofotes. A escolha acontece durante o carregamento:
    // mudar o número de luzes recompila os materiais e travaria o jogo por mais de um segundo.
    reserveSpots() {
        let left = 0;
        for (const light of this.sources) if (light.getClassName() === "SpotLight" && light.isEnabled()) left++;
        left = Math.min(left, this.maxSpots);
        for (const slot of this.slots) {
            if (slot.type !== "spot") continue;
            const active = left-- > 0;
            if (slot.active !== active) this.activate(slot, active);
        }
        this.snapNext = true;
    }

    prepare(material) {
        if ("maxSimultaneousLights" in material && material.maxSimultaneousLights !== this.lightCount)
            material.maxSimultaneousLights = this.lightCount;
    }

    capture(light) {
        const name = String(light.name ?? "");
        const type = light.getClassName?.();
        if (light.metadata?.constructionEditorLight || name.startsWith("rig-") || name === "torch-light" || name === "torch-beam"
            || (type !== "PointLight" && type !== "SpotLight") || this.sources.has(light))
            return false;
        this.sources.add(light);
        light.canAffectMesh = HIDDEN;
        return true;
    }

    // Após montar um setor, os materiais novos recebem o mesmo número de luzes.
    settle() {
        for (const material of this.scene.materials) this.prepare(material);
        this.snapNext = true;
    }

    score(light) {
        const position = light.getAbsolutePosition();
        const reach = Math.min(light.range, 60);
        const distance = Vector3.Distance(position, this.focus);
        if (distance > reach + 34) return 0;
        const strength = light.intensity * Math.max(light.diffuse.r, light.diffuse.g, light.diffuse.b);
        // Luzes que definem um lugar (letreiro, palco) valem mais que uma lâmpada qualquer.
        return (light.metadata?.rigPriority ?? 1) * Math.min(4, 0.35 + strength) / (1 + (distance / 7) ** 2);
    }

    choose() {
        const forward = this.camera.getForwardRay(1).direction;
        this.focus.copyFrom(this.camera.globalPosition).addInPlace(forward.scaleInPlace(5));
        const ranked = { point: [], spot: [] };
        for (const light of this.sources) {
            if (!light.isEnabled() || light.intensity <= 0.012) continue;
            light.computeTransformedInformation?.();
            const type = light.getClassName() === "SpotLight" ? "spot" : "point";
            let score = this.score(light);
            if (score <= 0) continue;
            // Quem já está aceso só perde o lugar para uma luz claramente melhor.
            if (this.slots.some((slot) => slot.source === light)) score *= 1.4;
            ranked[type].push({ light, score });
        }
        for (const type of ["point", "spot"]) {
            const slots = this.slots.filter((slot) => slot.type === type && slot.active);
            const winners = ranked[type].sort((a, b) => b.score - a.score).slice(0, slots.length).map(({ light }) => light);
            const waiting = new Set(winners);
            for (const slot of slots) {
                if (waiting.delete(slot.source)) slot.next = slot.source;
                else slot.next = null;
            }
            for (const slot of slots) {
                if (slot.next || !waiting.size) continue;
                const [light] = waiting;
                waiting.delete(light);
                slot.next = light;
            }
        }
    }

    update(deltaSeconds) {
        this.clock -= deltaSeconds;
        const snap = this.snapNext;
        if (this.clock <= 0 || snap) {
            this.clock = CHOICE_INTERVAL;
            this.choose();
        }
        this.snapNext = false;
        const step = deltaSeconds / FADE_SECONDS;
        for (const slot of this.slots) {
            if (!slot.active) continue;
            const { light } = slot;
            if (slot.source !== slot.next) {
                slot.fade = snap ? 0 : Math.max(0, slot.fade - step);
                if (slot.fade <= 0) slot.source = slot.next;
            }
            if (slot.source === slot.next && slot.source) slot.fade = snap ? 1 : Math.min(1, slot.fade + step);
            const { source } = slot;
            if (!source || source.isDisposed() || !source.isEnabled()) {
                light.intensity = 0;
                if (source?.isDisposed()) slot.source = slot.next = null;
                continue;
            }
            source.computeTransformedInformation?.();
            light.position.copyFrom(source.getAbsolutePosition());
            light.diffuse.copyFrom(source.diffuse);
            light.specular.copyFrom(source.diffuse);
            light.range = source.range > 200 ? 40 : source.range * 1.45;
            const ease = slot.fade * slot.fade * (3 - 2 * slot.fade);
            if (slot.type === "spot") {
                const direction = source.parent ? source.transformedDirection : source.direction;
                light.direction.copyFrom(direction ?? source.direction);
                light.angle = source.angle;
                light.exponent = source.exponent;
                light.intensity = soften(source.intensity) * SPOT_GAIN * ease;
            }
            else light.intensity = soften(source.intensity) * POINT_GAIN * ease;
        }
    }

    // Ambiente mínimo para o metal, o azulejo e o piso molhado terem o que refletir.
    createEnvironment() {
        const size = 32;
        const faces = [];
        const direction = [
            (u, v) => [1, -v, -u], (u, v) => [-1, -v, u], (u, v) => [u, 1, v],
            (u, v) => [u, -1, -v], (u, v) => [u, -v, 1], (u, v) => [-u, -v, -1]
        ];
        const sample = (x, y, z) => {
            const sky = Math.max(0, y), ground = Math.max(0, -y);
            // Dois clarões difusos quebram o reflexo uniforme.
            const warm = Math.max(0, x * 0.62 + y * 0.58 + z * 0.52) ** 22;
            const cold = Math.max(0, -x * 0.70 + y * 0.36 - z * 0.61) ** 10;
            const strip = Math.max(0, 1 - Math.abs(x) * 5) * Math.max(0, y - 0.55) * 1.9;
            return [
                0.040 + sky * 0.050 + ground * 0.022 + warm * 0.55 + cold * 0.12 + strip * 0.34,
                0.047 + sky * 0.064 + ground * 0.020 + warm * 0.39 + cold * 0.22 + strip * 0.36,
                0.062 + sky * 0.092 + ground * 0.018 + warm * 0.23 + cold * 0.36 + strip * 0.37
            ];
        };
        for (const face of direction) {
            const data = new Uint8Array(size * size * 4);
            for (let y = 0; y < size; y++) {
                for (let x = 0; x < size; x++) {
                    const [dx, dy, dz] = face((x + 0.5) / size * 2 - 1, (y + 0.5) / size * 2 - 1);
                    const length = Math.hypot(dx, dy, dz);
                    const color = sample(dx / length, dy / length, dz / length);
                    const at = (y * size + x) * 4;
                    for (let channel = 0; channel < 3; channel++) data[at + channel] = Math.min(255, color[channel] ** (1 / 2.2) * 255);
                    data[at + 3] = 255;
                }
            }
            faces.push(data);
        }
        const texture = new RawCubeTexture(this.scene, faces, size, 5, 0, true, false, 3);
        texture.name = "rig-environment";
        texture.gammaSpace = true;
        texture.lodGenerationScale = 0.8;
        // Luz difusa de fundo: quase igual em todas as direções, um pouco mais fria no alto.
        const polynomial = new SphericalPolynomial();
        const base = new Vector3(0.050, 0.056, 0.070);
        const top = new Vector3(0.060, 0.070, 0.092), bottom = new Vector3(0.044, 0.042, 0.044);
        polynomial.xx.copyFrom(base);
        polynomial.zz.copyFrom(base);
        polynomial.yy.copyFrom(top.add(bottom).scale(0.5));
        polynomial.y.copyFrom(top.subtract(bottom).scale(0.5));
        texture.sphericalPolynomial = polynomial;
        return texture;
    }

    dispose() {
        delete this.scene.addLight;
        this.scene.onNewMaterialAddedObservable.remove(this.materialObserver);
        this.scene.onLightRemovedObservable.remove(this.removal);
        for (const { light } of this.slots) light.dispose();
    }
}
