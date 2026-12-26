// Geometria visível de paredes, pisos e tetos. As caixas originais continuam na cena
// para colisão e raios; aqui nasce só o que aparece, com sombra de canto nos vértices.

const REACH = 0.75;
const DADO = 1.22;
const RAIL = 1.30;
const SKIRTING = 0.15;

// Cores da meia-parede pintada, uma por ala, como nos prédios públicos dos anos 60.
const DADO_TINTS = [
    [0.40, 0.60, 0.56], [0.78, 0.55, 0.33], [0.62, 0.30, 0.25], [0.42, 0.52, 0.66]
];
const PLAIN = [1, 1, 1];
const UPPER = [1.06, 1.04, 0.98];
const RAIL_TINT = [0.34, 0.27, 0.21];
const SKIRTING_TINT = [0.30, 0.28, 0.27];

export function dadoTint(x, z) {
    const wing = x < -7 ? 0 : x > 7 ? 2 : 1;
    const block = Math.floor(z / 190);
    return DADO_TINTS[(wing + block * 3 + 4000) % DADO_TINTS.length];
}

function distanceToBox(px, py, pz, { min, max }) {
    const dx = Math.max(min[0] - px, px - max[0], 0);
    const dy = Math.max(min[1] - py, py - max[1], 0);
    const dz = Math.max(min[2] - pz, pz - max[2], 0);
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

// Quanto um ponto da superfície enxerga do ambiente: 1 no aberto, menos nos cantos.
export function openness(point, normal, boxes) {
    const x = point[0] + normal[0] * REACH, y = point[1] + normal[1] * REACH, z = point[2] + normal[2] * REACH;
    let light = 1;
    for (const box of boxes) {
        const covered = Math.min(1, Math.max(0, (REACH - 0.02 - distanceToBox(x, y, z, box)) / REACH));
        light *= 1 - covered * covered * 0.62;
    }
    return Math.max(0.24, light);
}

function breaks(low, high, extra) {
    const span = high - low;
    const values = [low, high];
    if (span > REACH * 2.4) values.push(low + REACH * 0.45, low + REACH, high - REACH, high - REACH * 0.45);
    else if (span > 0.5) values.push(low + span * 0.3, high - span * 0.3);
    for (const value of extra)
        if (value > low + 0.02 && value < high - 0.02) values.push(value);
    values.sort((a, b) => a - b);
    return values.filter((value, index) => index === 0 || value - values[index - 1] > 0.12 || value === high)
        .filter((value, index, all) => index === all.length - 1 || all[index + 1] - value > 0.0001);
}

const FACES = [
    { axis: 0, sign: 1, u: 2, v: 1 }, { axis: 0, sign: -1, u: 2, v: 1 },
    { axis: 1, sign: 1, u: 0, v: 2 }, { axis: 1, sign: -1, u: 0, v: 2 },
    { axis: 2, sign: 1, u: 0, v: 1 }, { axis: 2, sign: -1, u: 0, v: 1 }
];

export function createBuffers() {
    return { positions: [], normals: [], uvs: [], colors: [], indices: [] };
}

// Acrescenta uma caixa do cenário. `kind`: "wall", "floor" ou "ceiling".
export function appendShell(out, part, { kind, tile, painted = false, neighbours = [] }) {
    const near = neighbours.filter((box) => box !== part
        && box.min[0] < part.max[0] + 1 && box.max[0] > part.min[0] - 1
        && box.min[1] < part.max[1] + 1 && box.max[1] > part.min[1] - 1
        && box.min[2] < part.max[2] + 1 && box.max[2] > part.min[2] - 1);
    for (const face of FACES) {
        // O lado de baixo do piso e o de cima do teto nunca são vistos.
        if (kind === "floor" && face.axis === 1 && face.sign < 0 && part.min[1] < 0.5) continue;
        if (kind === "ceiling" && face.axis === 1 && face.sign > 0) continue;
        if (kind === "wall" && face.axis === 1 && face.sign < 0 && part.min[1] < 0.3) continue;
        appendFace(out, part, face, { kind, tile, painted, near });
    }
}

function appendFace(out, part, { axis, sign, u, v }, { kind, tile, painted, near }) {
    const lowU = part.min[u], highU = part.max[u], lowV = part.min[v], highV = part.max[v];
    const area = (highU - lowU) * (highV - lowV);
    if (area < 1e-5) return;
    const plane = sign > 0 ? part.max[axis] : part.min[axis];
    const normal = [0, 0, 0];
    normal[axis] = sign;
    const thin = Math.min(highU - lowU, highV - lowV) < 0.6;
    const bands = painted && kind === "wall" && axis !== 1 && part.min[1] <= 0.06 && part.max[1] > 2.4 && !thin;
    const edgesU = [], edgesV = [];
    // Só interessa o que está na frente da face; o resto não faz sombra nela.
    const front = near.filter((box) => sign > 0 ? box.max[axis] > plane + 0.05 && box.min[axis] < plane + REACH
        : box.min[axis] < plane - 0.05 && box.max[axis] > plane - REACH);
    if (!thin) {
        for (const box of front) {
            if (box.min[u] > lowU) edgesU.push(box.min[u] - REACH, box.min[u]);
            if (box.max[u] < highU) edgesU.push(box.max[u], box.max[u] + REACH);
            if (box.min[v] > lowV) edgesV.push(box.min[v] - REACH, box.min[v]);
            if (box.max[v] < highV) edgesV.push(box.max[v], box.max[v] + REACH);
        }
    }
    if (bands) edgesV.push(SKIRTING, DADO, RAIL);
    const stepsU = thin ? [lowU, highU] : breaks(lowU, highU, edgesU);
    let stepsV = thin ? [lowV, highV] : breaks(lowV, highV, edgesV);
    if (bands) {
        // As linhas da pintura precisam ficar exatas, mesmo perto de outra divisão.
        stepsV = stepsV.filter((value) => [SKIRTING, DADO, RAIL].every((line) => value === line || Math.abs(value - line) > 0.05));
        for (const line of [SKIRTING, DADO, RAIL]) if (!stepsV.includes(line)) stepsV.push(line);
        stepsV.sort((a, b) => a - b);
    }
    const grid = stepsV.map((at) => stepsU.map((across) => {
        const point = [0, 0, 0];
        point[axis] = plane;
        point[u] = across;
        point[v] = at;
        return thin ? 0.72 : openness(point, normal, front);
    }));
    const tint = bands ? dadoTint(axis === 0 ? plane + sign : (lowU + highU) / 2, part.min[2]) : null;
    // Se nada escurece esta face, dois triângulos por faixa bastam.
    if (!thin && grid.every((row) => row.every((light) => light > 0.995))) {
        stepsU.splice(1, stepsU.length - 2);
        for (const row of grid) row.splice(1, row.length - 2);
        if (!bands) {
            stepsV.splice(1, stepsV.length - 2);
            grid.splice(1, grid.length - 2);
        }
    }
    // Só inverte a ordem dos triângulos; o motor usa eixo Z para a frente.
    const flip = (axis === 0 ? sign > 0 : axis === 1 ? sign > 0 : sign < 0);
    for (let row = 0; row < stepsV.length - 1; row++) {
        const middle = (stepsV[row] + stepsV[row + 1]) / 2;
        const paint = !bands ? PLAIN : middle < SKIRTING ? SKIRTING_TINT : middle < DADO ? tint : middle < RAIL ? RAIL_TINT : UPPER;
        for (let column = 0; column < stepsU.length - 1; column++) {
            const base = out.positions.length / 3;
            for (const [dv, du] of [[0, 0], [0, 1], [1, 1], [1, 0]]) {
                const point = [0, 0, 0];
                point[axis] = plane;
                point[u] = stepsU[column + du];
                point[v] = stepsV[row + dv];
                const light = grid[row + dv][column + du];
                out.positions.push(point[0], point[1], point[2]);
                out.normals.push(normal[0], normal[1], normal[2]);
                out.uvs.push(point[u] / tile, point[v] / tile);
                out.colors.push(paint[0] * light, paint[1] * light, paint[2] * light, 1);
            }
            if (flip) out.indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
            else out.indices.push(base, base + 2, base + 1, base, base + 3, base + 2);
        }
    }
}

// Sombra de contato: um retângulo escuro que some nas bordas, debaixo dos móveis.
export function appendContactShadow(out, minX, maxX, minZ, maxZ, y, border = 0.42, strength = 0.62) {
    const inset = Math.min(0.12, (maxX - minX) * 0.25, (maxZ - minZ) * 0.25);
    const xs = [minX - border, minX + inset, maxX - inset, maxX + border];
    const zs = [minZ - border, minZ + inset, maxZ - inset, maxZ + border];
    const base = out.positions.length / 3;
    for (let row = 0; row < 4; row++) {
        for (let column = 0; column < 4; column++) {
            const inner = row > 0 && row < 3 && column > 0 && column < 3;
            out.positions.push(xs[column], y, zs[row]);
            out.normals.push(0, 1, 0);
            out.uvs.push(0, 0);
            out.colors.push(0, 0, 0, inner ? strength : 0);
        }
    }
    for (let row = 0; row < 3; row++) {
        for (let column = 0; column < 3; column++) {
            const a = base + row * 4 + column, b = a + 1, c = a + 5, d = a + 4;
            // Nos cantos a diagonal acompanha o arredondado da sombra.
            if ((row + column) % 2) out.indices.push(a, b, c, a, c, d);
            else if (row === column) out.indices.push(a, b, c, a, c, d);
            else out.indices.push(a, b, d, b, c, d);
        }
    }
}

// Coordenadas de textura em metros para peças retas; devolve null se a peça for curva.
export function metricUVs(positions, normals, tile, offset = 0) {
    const uvs = new Float32Array(positions.length / 3 * 2);
    for (let index = 0; index < positions.length / 3; index++) {
        const nx = Math.abs(normals[index * 3]), ny = Math.abs(normals[index * 3 + 1]), nz = Math.abs(normals[index * 3 + 2]);
        if (Math.max(nx, ny, nz) < 0.985) return null;
        const x = positions[index * 3], y = positions[index * 3 + 1], z = positions[index * 3 + 2];
        uvs[index * 2] = (nx > 0.9 ? z : x) / tile + offset;
        uvs[index * 2 + 1] = (ny > 0.9 ? z : y) / tile + offset * 0.37;
    }
    return uvs;
}
