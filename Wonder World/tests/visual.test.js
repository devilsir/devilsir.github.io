import test from "node:test";
import assert from "node:assert/strict";
import { TextureForge, TILE_METERS, VARIANTS, canonicalVariant, variantTint } from "../src/world/TextureForge.js";
import { appendContactShadow, appendShell, createBuffers, metricUVs, openness } from "../src/world/ShellGeometry.js";
import { DEFAULT_SETTINGS, GRAPHICS_QUALITY, GRAPHICS_OPTIONS } from "../src/systems/Settings.js";
import { SceneBudget } from "../src/systems/SceneBudget.js";

const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
function checkBuffers({ positions, normals, uvs, colors, indices }, side = -1) {
    const vertices = positions.length / 3;
    assert.equal(normals.length, positions.length);
    assert.equal(uvs.length, vertices * 2);
    assert.equal(colors.length, vertices * 4);
    assert.ok([...positions, ...uvs, ...colors].every(Number.isFinite));
    for (let index = 0; index < indices.length; index += 3) {
        const [a, b, c] = indices.slice(index, index + 3).map((v) => { assert.ok(v < vertices); return positions.slice(v * 3, v * 3 + 3); });
        const face = cross(b.map((v, i) => v - a[i]), c.map((v, i) => v - a[i]));
        const normal = normals.slice(indices[index] * 3, indices[index] * 3 + 3);
        // Eixo Z para a frente: a face visível gira no sentido contrário ao da normal.
        assert.ok(face.reduce((sum, v, i) => sum + v * normal[i], 0) * side > 0, "face virada para dentro");
    }
}

test("Toda variante pedida pelo cenário cai em uma superfície existente com a mesma cor", () => {
    for (const kind of Object.keys(VARIANTS)) {
        for (const asked of [0, 1, 7, 226, -14, 118.6, NaN]) {
            const version = canonicalVariant(kind, asked);
            assert.ok(version >= 0 && version < VARIANTS[kind]);
        }
        assert.ok(variantTint(kind, 0).every((value) => value === 1));
        assert.ok(TILE_METERS[kind] > 0);
    }
    assert.equal(canonicalVariant("concrete", 226) % 2, 226 % 2);
});

test("As superfícies são determinísticas, têm relevo válido e não deixam emenda ao repetir", () => {
    const size = 64;
    for (const kind of Object.keys(VARIANTS)) {
        const { color, normal, finish } = new TextureForge(size).make(kind, 0);
        const again = new TextureForge(size).make(kind, 0);
        assert.deepEqual(color, again.color);
        for (const data of [color, normal, finish]) assert.equal(data.length, size * size * 4);
        for (let at = 0; at < normal.length; at += 4) assert.ok(normal[at + 2] >= 127, "normal para dentro em " + kind);
        // A diferença entre a primeira e a última coluna não passa da que há entre vizinhas.
        let seam = 0, inside = 0;
        for (let y = 0; y < size; y++) {
            const pixel = (x) => color[(y * size + x) * 4];
            seam += Math.abs(pixel(0) - pixel(size - 1));
            inside += Math.abs(pixel(size / 2) - pixel(size / 2 - 1)) + Math.abs(pixel(9) - pixel(8));
        }
        assert.ok(seam <= inside * 3 + size * 14, kind + " com emenda: " + seam + " x " + inside);
    }
    assert.equal(new TextureForge(size).make("metal", 0, { relief: false }).normal, null);
});

test("Paredes, pisos e tetos ficam virados para quem está dentro da sala", () => {
    const wall = { min: [-4, 0, 0], max: [4, 5.5, 0.35] };
    const floor = { min: [-4, -0.24, -10], max: [4, 0, 0] };
    const ceiling = { min: [-4, 5.5, -10], max: [4, 5.74, 0] };
    const neighbours = [wall, floor, ceiling];
    for (const [part, kind, painted] of [[wall, "wall", true], [wall, "wall", false], [floor, "floor"], [ceiling, "ceiling"]]) {
        const buffers = createBuffers();
        appendShell(buffers, part, { kind, tile: 3, painted, neighbours });
        assert.ok(buffers.indices.length > 0);
        checkBuffers(buffers);
    }
});

test("Os cantos escurecem e o centro da parede permanece claro", () => {
    const floor = { min: [-10, -1, -10], max: [10, 0, 10] };
    const near = openness([0, 0.02, 5], [0, 0, -1], [floor]);
    const far = openness([0, 2.5, 5], [0, 0, -1], [floor]);
    assert.ok(near < 0.6);
    assert.equal(far, 1);
});

test("A sombra de contato some nas bordas", () => {
    const buffers = createBuffers();
    appendContactShadow(buffers, 0, 2, 0, 1, 0.05);
    checkBuffers(buffers);
    for (let vertex = 0; vertex < 16; vertex++) {
        const border = vertex < 4 || vertex > 11 || vertex % 4 === 0 || vertex % 4 === 3;
        assert.equal(buffers.colors[vertex * 4 + 3] === 0, border);
    }
});

test("Peças retas recebem textura em metros e peças curvas mantêm a delas", () => {
    const uvs = metricUVs([0, 0, 0, 3, 0, 0], [0, 0, 1, 0, 0, 1], 1.5);
    assert.equal(uvs[2] - uvs[0], 2);
    assert.equal(metricUVs([0, 0, 0], [0.6, 0.8, 0], 1), null);
});

test("Os níveis gráficos crescem juntos e o padrão existe", () => {
    const levels = GRAPHICS_OPTIONS.map(([id]) => GRAPHICS_QUALITY[id]);
    for (let index = 1; index < levels.length; index++)
        for (const key of ["maxPixels", "textureSize", "effects", "points", "viewRange"])
            assert.ok(levels[index][key] >= levels[index - 1][key], key);
    assert.ok(Object.hasOwn(GRAPHICS_QUALITY, DEFAULT_SETTINGS.performancePreset));
});

test("A resolução só cai quando a placa é o gargalo", () => {
    let scale = 1;
    const engine = { getHardwareScalingLevel: () => scale, setHardwareScalingLevel: (value) => { scale = value; }, resize() {} };
    const budget = new SceneBudget({ getEngine: () => engine, getActiveMeshCandidates() {}, setRenderingOrder() {} }, {}, () => true);
    budget.configure({ viewRange: 100, effects: 2, minScale: 1, maxPixels: 1e9 }, { clientWidth: 100, clientHeight: 100 });
    const feed = (elapsed, work, count = 90) => { for (let index = 0; index < count; index++) budget.sample(elapsed, 60, work); };
    feed(30, 28);
    assert.equal(scale, 1, "processador lento não deve borrar a imagem");
    for (let index = 0; index < 90; index++) budget.sample(index % 12 ? 16.7 : 180, 60, 4);
    assert.equal(scale, 1, "engasgos isolados não contam");
    feed(30, 5);
    assert.ok(scale > 1);
    feed(16.6, 5, 90 * 5);
    assert.ok(scale > 1, "não sobe na primeira folga");
    feed(16.6, 5, 90 * 12);
    assert.equal(scale, 1, "a nitidez volta quando sobra desempenho");
});
