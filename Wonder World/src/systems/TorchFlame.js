import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { VertexData } from "@babylonjs/core/Meshes/mesh.vertexData";
import { ShaderMaterial } from "@babylonjs/core/Materials/shaderMaterial";

// Closed, tapered tongues with real depth. One low-poly mesh and one material;
// no sprite sheet, camera-facing quad, texture upload or per-frame geometry.
const vertex = `
precision highp float;
attribute vec3 position;
attribute vec3 normal;
attribute vec2 uv;
uniform mat4 worldViewProjection;
uniform mat4 world;
uniform float flameTime;
uniform float flameSway;
uniform float flameFuel;
varying vec3 vNormal;
varying vec3 vWorld;
varying vec3 vLocal;
varying vec2 vFlame;

void main() {
    float h = uv.y;
    float layer = uv.x;
    float phase = layer * 6.9;
    float t = flameTime;
    float top = h * h;
    vec3 p = position;
    float spiral = atan(position.z + .0001, position.x + .0001);
    float breath = sin(t * 10.0 - h * 9.0 + phase);
    float ripple = sin(t * 16.8 - h * 13.0 + spiral * 3.0 + phase);
    p.xz *= 1.0 + (breath * .16 + ripple * .055) * (.25 + h * .75);
    p.y *= (0.83 + flameFuel * .17) * (1.0 + .12 * sin(t * 9.1 + phase) + .065 * sin(t * 17.9 + phase));
    p.x += top * (.045 * sin(t * 7.7 - h * 5.3 + phase) - flameSway * .37);
    p.z += top * (.032 * sin(t * 6.5 - h * 4.7 + phase));
    vNormal = normalize(mat3(world) * normal);
    vWorld = (world * vec4(p, 1.0)).xyz;
    vLocal = p;
    vFlame = uv;
    gl_Position = worldViewProjection * vec4(p, 1.0);
}
`;
const fragment = `
precision highp float;
uniform vec3 cameraPosition;
uniform float flameTime;
varying vec3 vNormal;
varying vec3 vWorld;
varying vec3 vLocal;
varying vec2 vFlame;

void main() {
    float h = vLocal.y;
    float height = vFlame.y;
    float layer = vFlame.x;
    float t = flameTime;
    vec3 viewDir = normalize(cameraPosition - vWorld);
    float face = abs(dot(normalize(vNormal), viewDir));
    float curl = sin(vLocal.x * 49.0 + vLocal.z * 33.0 - h * 38.0 + t * 13.0);
    float crease = sin(vLocal.x * 67.0 - vLocal.z * 51.0 + h * 45.0 - t * 9.0);
    float detail = 0.50 + .23 * curl + .12 * crease;
    float hot = (1.0 - smoothstep(.072, .233, h)) * (.69 + .19 * face + detail * .14);
    vec3 ember = vec3(1.0, .165, .025);
    vec3 orange = vec3(1.0, .45, .075);
    vec3 gold = vec3(1.0, .74, .30);
    vec3 cream = vec3(1.0, .94, .72);
    vec3 color = mix(ember, orange, smoothstep(.16, .77, detail + face * .16));
    color = mix(color, gold, hot);
    float core = (1.0 - smoothstep(.02, .17, h)) * smoothstep(.18, .84, face);
    if (layer > .78) core = max(core, .82 * (1.0 - smoothstep(.06, .18, h)));
    color = mix(color, cream, core);
    float foot = smoothstep(-.018, .028, h);
    float tip = 1.0 - smoothstep(.70, 1.0, height);
    float alpha = foot * tip * (.21 + .68 * smoothstep(.04, .91, face)) * (.79 + .21 * detail);
    if (layer > .78) alpha *= 1.08;
    gl_FragColor = vec4(color, alpha);
}
`;

const tongues = [
    { tag: 0.01, angle: 0.05, height: 0.346, width: 0.062, bend: 0.062, phase: 0.9 },
    { tag: 0.30, angle: 2.07, height: 0.259, width: 0.042, bend: 0.081, phase: 3.8 },
    { tag: 0.61, angle: 4.05, height: 0.220, width: 0.037, bend: 0.079, phase: 2.0 },
    { tag: 0.90, angle: 4.9, height: 0.194, width: 0.037, bend: 0.030, phase: 1.4 },
];
const ringRadius = [0.37, 0.80, 1.00, 0.89, 0.67, 0.49, 0.31, 0.17, 0.02];
const ringHeight = [0, 0.055, 0.151, 0.278, 0.419, 0.567, 0.715, 0.855, 1];
const segments = 10;

function makeFlameSurface() {
    const positions = [], indices = [], uvs = [], normals = [];
    for (const shape of tongues) {
        const first = positions.length / 3;
        for (let row = 0; row < ringRadius.length; row++) {
            const h = ringHeight[row];
            const radius = shape.width * ringRadius[row];
            const outward = shape.bend * h * h;
            const centerX = Math.cos(shape.angle) * outward;
            const centerZ = Math.sin(shape.angle) * outward;
            for (let col = 0; col < segments; col++) {
                const a = col * Math.PI * 2 / segments + h * 1.35 + shape.phase;
                const pinch = 1.0 + .13 * Math.cos(a * 3.0 + h * 9.0 + shape.phase);
                positions.push(centerX + Math.cos(a) * radius * pinch, shape.height * h - 0.012,
                    centerZ + Math.sin(a) * radius * pinch * .78);
                uvs.push(shape.tag, h);
            }
        }
        for (let row = 0; row < ringRadius.length - 1; row++) {
            for (let col = 0; col < segments; col++) {
                const a = first + row * segments + col;
                const b = first + row * segments + (col + 1) % segments;
                indices.push(a, a + segments, b, b, a + segments, b + segments);
            }
        }
        const end = first + (ringRadius.length - 1) * segments;
        for (let col = 1; col < segments - 1; col++) indices.push(first, first+col, first+col+1, end, end+col+1, end+col);
    }
    VertexData.ComputeNormals(positions, indices, normals);
    return { positions, indices, uvs, normals };
}

export function makeTorchFlame(scene, parent) {
    const flame = new Mesh("torch-flame-3d", scene);
    const geometry = new VertexData();
    Object.assign(geometry, makeFlameSurface());
    geometry.applyToMesh(flame);
    const material = new ShaderMaterial("torch-flame-3d-material", scene, { vertexSource: vertex, fragmentSource: fragment }, {
        attributes: ["position", "normal", "uv"],
        uniforms: ["world", "worldViewProjection", "cameraPosition", "flameTime", "flameSway", "flameFuel"],
        needAlphaBlending: true
    });
    material.backFaceCulling = false;
    flame.material = material;
    flame.parent = parent;
    flame.position.set(0.104, 0.233, 0.001);
    flame.isPickable = false;
    flame.alwaysSelectAsActiveMesh = true;
    flame.metadata = { constructionLocked: true, torchRig: true };
    material.onBindObservable.add(() => {
        if (scene.activeCamera) material.setVector3("cameraPosition", scene.activeCamera.globalPosition);
    });
    animateTorchFlame(flame, 0);
    flame.setEnabled(false);
    return flame;
}

export function animateTorchFlame(flame, seconds, sway = 0, fuel = 1) {
    flame.material.setFloat("flameTime", seconds);
    flame.material.setFloat("flameSway", sway);
    // Keep a visible pilot flame even near empty; only its geometry shrinks.
    flame.material.setFloat("flameFuel", Math.max(0.15, Math.min(1, fuel * 4)));
}
