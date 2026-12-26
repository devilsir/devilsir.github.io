import { Color3 } from "@babylonjs/core/Maths/math.color";
import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { VertexData } from "@babylonjs/core/Meshes/mesh.vertexData";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";

const ARC_HALF = 1.05; // meia abertura do arco, em radianos
const LINE = 0.5, FILL = 0.26; // opacidade do contorno e do miolo

// Formas planas recortadas, com o brilho na opacidade dos vértices. Um quadrado com
// textura cobriria a tela de pixels transparentes, e placas fracas pagam por eles.
class Flat {
    points = [];
    faces = [];
    point(x, z, alpha) { return this.points.push([x, z, alpha]) - 1; }
    quad(a, b, c, d) { this.faces.push(a, b, c, a, c, d); }
    // Faixa curva entre dois raios. A frente do golpe é +z.
    band(inner, outer, from, to, alphaIn, alphaOut, steps = 36) {
        let previous = null;
        for (let index = 0; index <= steps; index++) {
            const angle = from + (to - from) * index / steps, x = Math.sin(angle), z = Math.cos(angle);
            const pair = [this.point(x * inner, z * inner, alphaIn), this.point(x * outer, z * outer, alphaOut)];
            if (previous) this.quad(previous[0], previous[1], pair[1], pair[0]);
            previous = pair;
        }
        return this;
    }
    // Traço reto de largura `width`.
    stroke(x0, z0, x1, z1, width, alpha) {
        const length = Math.hypot(x1 - x0, z1 - z0) || 1, nx = -(z1 - z0) / length * width / 2, nz = (x1 - x0) / length * width / 2;
        this.quad(this.point(x0 - nx, z0 - nz, alpha), this.point(x0 + nx, z0 + nz, alpha), this.point(x1 + nx, z1 + nz, alpha), this.point(x1 - nx, z1 - nz, alpha));
        return this;
    }
    build(name, scene) {
        const mesh = new Mesh(name, scene), data = new VertexData();
        data.positions = this.points.flatMap(([x, z]) => [x, 0, z]);
        data.normals = this.points.flatMap(() => [0, 1, 0]);
        data.colors = this.points.flatMap(([, , alpha]) => [1, 1, 1, alpha]);
        data.indices = this.faces;
        data.applyToMesh(mesh);
        mesh.hasVertexAlpha = true;
        return mesh;
    }
}

// Cada marca tem um contorno, que mostra a área do golpe, e um miolo que cresce até
// alcançá-lo: quando encosta, o golpe sai.
const SHAPES = {
    disc: {
        outline: () => {
            const flat = new Flat().band(0.965, 1, 0, Math.PI * 2, LINE, LINE, 56);
            for (let index = 0; index < 4; index++) {
                const angle = index * Math.PI / 2 + Math.PI / 4, x = Math.sin(angle), z = Math.cos(angle);
                flat.stroke(x * 0.76, z * 0.76, x * 0.93, z * 0.93, 0.035, LINE);
            }
            return flat;
        },
        fill: () => new Flat().band(0, 0.8, 0, Math.PI * 2, 0.03, FILL * 0.45, 40).band(0.8, 1, 0, Math.PI * 2, FILL * 0.45, FILL, 40)
    },
    arc: {
        outline: () => new Flat().band(0.97, 1, -ARC_HALF, ARC_HALF, LINE, LINE, 30)
            .stroke(0, 0, -Math.sin(ARC_HALF), Math.cos(ARC_HALF), 0.024, LINE).stroke(0, 0, Math.sin(ARC_HALF), Math.cos(ARC_HALF), 0.024, LINE),
        fill: () => new Flat().band(0, 1, -ARC_HALF, ARC_HALF, 0.02, FILL, 26)
    },
    // Unidade da faixa: 1 de largura por 1 de comprimento, centrada.
    lane: {
        outline: () => {
            const flat = new Flat().stroke(-0.49, -0.5, -0.49, 0.5, 0.02, LINE).stroke(0.49, -0.5, 0.49, 0.5, 0.02, LINE).stroke(-0.5, 0.495, 0.5, 0.495, 0.012, LINE);
            for (const z of [-0.28, 0.02, 0.32]) flat.stroke(-0.2, z - 0.07, 0, z, 0.022, LINE).stroke(0.2, z - 0.07, 0, z, 0.022, LINE);
            return flat;
        },
        fill: () => {
            const flat = new Flat();
            flat.quad(flat.point(-0.48, -0.5, 0.05), flat.point(0.48, -0.5, 0.05), flat.point(0.48, 0.5, FILL), flat.point(-0.48, 0.5, FILL));
            return flat;
        }
    },
    wave: { outline: () => new Flat().band(0.86, 0.96, 0, Math.PI * 2, 0, 0.75, 64).band(0.96, 1, 0, Math.PI * 2, 0.75, 0.1, 64), fill: null }
};

// Marcas no chão que mostram onde o golpe vai cair, para o combate depender de ler o
// inimigo e não de adivinhar. As malhas nascem prontas e são reaproveitadas.
export class AttackTelegraph {
    marks = [];

    constructor(scene, counts = { disc: 8, arc: 1, lane: 1, wave: 1 }) {
        this.scene = scene;
        this.root = new TransformNode("attack-telegraph", scene);
        this.root.metadata = { constructionLocked: true, dynamicModel: true };
        const material = this.material = new StandardMaterial("attack-telegraph", scene);
        material.disableLighting = true;
        material.diffuseColor = material.specularColor = Color3.Black();
        material.emissiveColor = new Color3(0.98, 0.32, 0.10);
        material.backFaceCulling = false;
        material.disableDepthWrite = true;
        material.zOffset = -2;
        material.fogEnabled = false;
        for (const [shape, count] of Object.entries(counts)) for (let index = 0; index < count; index++) {
            const node = new TransformNode(`telegraph-${shape}-${index}`, scene);
            node.parent = this.root;
            const make = (part, lift) => {
                const mesh = SHAPES[shape][part]?.().build(`telegraph-${shape}-${part}`, scene);
                if (!mesh) return null;
                mesh.parent = node;
                mesh.position.y = lift;
                mesh.material = material;
                mesh.isPickable = mesh.checkCollisions = false;
                mesh.metadata = { constructionLocked: true, dynamicModel: true };
                return mesh;
            };
            node.setEnabled(false);
            this.marks.push({ shape, node, outline: make("outline", 0.03), fill: make("fill", 0.02), active: false });
        }
    }

    show(shape, { x, z, floor = 0, heading = 0, width, length = width, seconds, hold = 0.12 }) {
        const mark = this.marks.find((item) => item.shape === shape && !item.active) ?? this.marks.find((item) => item.shape === shape);
        Object.assign(mark, { active: true, age: 0, seconds, hold, width, length });
        mark.node.position.set(x, floor, z);
        mark.node.rotation.y = heading;
        mark.node.setEnabled(true);
        this.pose(mark);
        return mark;
    }

    // Corredor da investida: começa no inimigo e vai até onde ele chega.
    lane({ x, z, heading, length, width, seconds, floor }) {
        return this.show("lane", { x: x + Math.sin(heading) * length / 2, z: z + Math.cos(heading) * length / 2, heading, width, length, seconds, floor });
    }
    arc({ x, z, heading, radius, seconds, floor }) {
        return this.show("arc", { x, z, heading, width: radius, seconds, floor });
    }
    disc({ x, z, radius, seconds, floor }) {
        return this.show("disc", { x, z, width: radius, seconds, floor });
    }

    pose(mark) {
        const t = Math.min(1, mark.age / mark.seconds), appear = Math.min(1, mark.age / 0.14);
        const { outline, fill, shape, width, length } = mark;
        const settle = 1.08 - 0.08 * appear;
        outline.scaling.set(width * settle, 1, length * settle);
        outline.visibility = appear * (0.55 + 0.45 * t);
        fill.visibility = appear * (0.35 + 0.65 * t);
        if (shape === "lane") {
            // Enche do inimigo para a frente.
            fill.scaling.set(width, 1, Math.max(0.01, length * t));
            fill.position.z = -length / 2 + length * t / 2;
        }
        else fill.scaling.set(Math.max(0.01, width * t), 1, Math.max(0.01, length * t));
    }

    cancel(mark) {
        if (!mark?.active) return;
        mark.active = false;
        mark.node.setEnabled(false);
    }

    clear() {
        for (const mark of this.marks) this.cancel(mark);
    }

    update(dt) {
        for (const mark of this.marks) {
            if (!mark.active) continue;
            mark.age += dt;
            if (mark.age > mark.seconds + mark.hold) this.cancel(mark);
            else this.pose(mark);
        }
    }

    // Onda de choque: o anel é conduzido por quem bate no chão.
    wave(x, z, radius, floor = 0) {
        const mark = this.marks.find((item) => item.shape === "wave");
        mark.node.position.set(x, floor, z);
        mark.outline.scaling.set(radius, 1, radius);
        mark.node.setEnabled(radius > 0);
        return mark;
    }

    dispose() {
        this.root.dispose();
        this.material.dispose();
        this.marks.length = 0;
    }
}
