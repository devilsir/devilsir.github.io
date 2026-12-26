// Mapa de caminhos dos inimigos, de Noah e da seta guia. O chão é dividido em blocos de
// células e cada célula guarda a distância até o obstáculo mais próximo. Só os blocos em
// uso são calculados, a partir da geometria de colisão real, e se refazem quando uma porta
// ou um móvel muda de lugar. Não importa o motor 3D, então pode ser testado no Node.
const CELL = 0.4;
const SPAN = 32; // células por lado de cada bloco (12,8 m)
const REACH = 0.95; // distância máxima registrada até um obstáculo
const LOW = 0.38, HIGH = 1.5; // faixa do corpo: abaixo é degrau, acima se passa por baixo
const RECHECK_MS = 450;
const NEIGHBORS = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2]];

function clipBand(polygon, limit, keepAbove) {
    const result = [];
    for (let index = 0; index < polygon.length; index++) {
        const a = polygon[index], b = polygon[(index + 1) % polygon.length];
        const insideA = keepAbove ? a[1] >= limit : a[1] <= limit;
        const insideB = keepAbove ? b[1] >= limit : b[1] <= limit;
        if (insideA) result.push(a);
        if (insideA !== insideB) {
            const t = (limit - a[1]) / (b[1] - a[1]);
            result.push([a[0] + (b[0] - a[0]) * t, limit, a[2] + (b[2] - a[2]) * t]);
        }
    }
    return result;
}

function distanceToPolygon(x, z, polygon) {
    let best = Infinity, inside = false;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
        const ax = polygon[j][0], az = polygon[j][2], bx = polygon[i][0], bz = polygon[i][2];
        const dx = bx - ax, dz = bz - az;
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
        best = Math.min(best, (x - ax - dx * t) ** 2 + (z - az - dz * t) ** 2);
        if ((az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax) inside = !inside;
    }
    return inside ? 0 : Math.sqrt(best);
}

class Heap {
    items = [];
    get size() { return this.items.length; }
    push(cost, value) {
        const { items } = this;
        let at = items.push([cost, value]) - 1;
        while (at > 0) {
            const parent = (at - 1) >> 1;
            if (items[parent][0] <= items[at][0]) break;
            [items[parent], items[at]] = [items[at], items[parent]];
            at = parent;
        }
    }
    pop() {
        const { items } = this;
        const top = items[0], last = items.pop();
        if (items.length) {
            items[0] = last;
            for (let at = 0; ;) {
                const left = at * 2 + 1, right = left + 1;
                let small = at;
                if (left < items.length && items[left][0] < items[small][0]) small = left;
                if (right < items.length && items[right][0] < items[small][0]) small = right;
                if (small === at) break;
                [items[small], items[at]] = [items[at], items[small]];
                at = small;
            }
        }
        return top[1];
    }
}

export class NavGrid {
    tiles = new Map();
    now = () => performance.now();

    // `colliders` devolve as malhas sólidas do momento; `ignore` descarta o jogador e os próprios atores.
    constructor(colliders, ignore = () => false) {
        this.colliders = colliders;
        this.ignore = ignore;
    }

    keyOf(tx, tz, level) {
        return ((tx + 2048) * 4096 + tz + 2048) * 256 + level + 128;
    }

    tile(tx, tz, level) {
        const key = this.keyOf(tx, tz, level);
        let tile = this.tiles.get(key);
        const now = this.now();
        if (tile && now < tile.checkAt) return tile;
        const x0 = tx * SPAN * CELL, z0 = tz * SPAN * CELL, size = SPAN * CELL;
        const floor = level * 0.5;
        const near = [];
        let stamp = 17;
        for (const mesh of this.colliders()) {
            if (!mesh.checkCollisions || this.ignore(mesh)) continue;
            const { minimumWorld: min, maximumWorld: max } = mesh.getBoundingInfo().boundingBox;
            if (max.x < x0 - REACH || min.x > x0 + size + REACH || max.z < z0 - REACH || min.z > z0 + size + REACH
                || max.y < floor + LOW || min.y > floor + HIGH || !mesh.isEnabled()) continue;
            near.push(mesh);
            stamp = (stamp * 31 + mesh.uniqueId + Math.round((min.x + max.x * 3 + min.z * 7 + max.z * 13 + max.y * 5) * 50)) | 0;
        }
        if (tile?.stamp === stamp) {
            tile.checkAt = now + RECHECK_MS;
            return tile;
        }
        tile = { stamp, checkAt: now + RECHECK_MS + (tx * 7 + tz * 13 & 7) * 20, clearance: new Float32Array(SPAN * SPAN).fill(REACH) };
        for (const mesh of near) this.raster(mesh, tile.clearance, x0, z0, floor + LOW, floor + HIGH);
        if (this.tiles.size > 90) this.tiles.delete(this.tiles.keys().next().value);
        this.tiles.set(key, tile);
        return tile;
    }

    // Prepara com antecedência os blocos em volta de um ponto, no máximo um por chamada.
    // Assim a primeira perseguição não paga a conta inteira num só quadro.
    warm(point, reach = 1) {
        const level = Math.round((point.y ?? 0) * 2), size = SPAN * CELL;
        const tx = Math.floor(point.x / size), tz = Math.floor(point.z / size);
        for (let ring = 0; ring <= reach; ring++) for (let dz = -ring; dz <= ring; dz++) for (let dx = -ring; dx <= ring; dx++) {
            if (Math.max(Math.abs(dx), Math.abs(dz)) !== ring || this.tiles.has(this.keyOf(tx + dx, tz + dz, level))) continue;
            this.tile(tx + dx, tz + dz, level);
            return true;
        }
        return false;
    }

    // Monta os blocos ao longo de um trecho, um por fatia.
    *prepare(from, to, floor = from.y ?? 0) {
        const level = Math.round(floor * 2), size = SPAN * CELL;
        const steps = Math.ceil(Math.hypot(to.x - from.x, to.z - from.z) / (size * 0.5));
        for (let step = 0; step <= steps; step++) {
            const t = steps ? step / steps : 0;
            const tx = Math.floor((from.x + (to.x - from.x) * t) / size), tz = Math.floor((from.z + (to.z - from.z) * t) / size);
            if (this.tiles.has(this.keyOf(tx, tz, level))) continue;
            this.tile(tx, tz, level);
            yield;
        }
    }

    raster(mesh, clearance, x0, z0, low, high) {
        const points = mesh.getVerticesData("position"), faces = mesh.getIndices();
        if (!points || !faces) return;
        const base = mesh.getWorldMatrix();
        const copies = mesh.hasThinInstances ? mesh.thinInstanceGetWorldMatrices().map((matrix) => matrix.multiply(base).m) : [base.m];
        for (const m of copies) {
            const world = [];
            for (let i = 0; i < points.length; i += 3) {
                const x = points[i], y = points[i + 1], z = points[i + 2];
                world.push([x * m[0] + y * m[4] + z * m[8] + m[12], x * m[1] + y * m[5] + z * m[9] + m[13], x * m[2] + y * m[6] + z * m[10] + m[14]]);
            }
            for (let i = 0; i < faces.length; i += 3) {
                const a = world[faces[i]], b = world[faces[i + 1]], c = world[faces[i + 2]];
                if (Math.max(a[1], b[1], c[1]) < low || Math.min(a[1], b[1], c[1]) > high) continue;
                const polygon = clipBand(clipBand([a, b, c], low, true), high, false);
                if (polygon.length < 2) continue;
                const xs = polygon.map((p) => p[0]), zs = polygon.map((p) => p[2]);
                const fromX = Math.max(0, Math.floor((Math.min(...xs) - REACH - x0) / CELL)), toX = Math.min(SPAN - 1, Math.floor((Math.max(...xs) + REACH - x0) / CELL));
                const fromZ = Math.max(0, Math.floor((Math.min(...zs) - REACH - z0) / CELL)), toZ = Math.min(SPAN - 1, Math.floor((Math.max(...zs) + REACH - z0) / CELL));
                for (let cz = fromZ; cz <= toZ; cz++) for (let cx = fromX; cx <= toX; cx++) {
                    const at = cz * SPAN + cx;
                    if (clearance[at] === 0) continue;
                    const distance = distanceToPolygon(x0 + (cx + 0.5) * CELL, z0 + (cz + 0.5) * CELL, polygon);
                    if (distance < clearance[at]) clearance[at] = distance;
                }
            }
        }
    }

    // Espaço livre em volta de uma célula, em metros.
    // Uma busca consulta milhares de células vizinhas, quase sempre no mesmo bloco.
    room(cx, cz, level) {
        const tx = cx >> 5, tz = cz >> 5; // blocos de 32 células
        if (tx !== this.lastX || tz !== this.lastZ || level !== this.lastLevel || !this.last) {
            this.last = this.tile(tx, tz, level);
            this.lastX = tx;
            this.lastZ = tz;
            this.lastLevel = level;
        }
        return this.last.clearance[(cz - (tz << 5)) * SPAN + cx - (tx << 5)];
    }

    roomAt(point, floor = point.y ?? 0) {
        this.last = null;
        return this.room(Math.floor(point.x / CELL), Math.floor(point.z / CELL), Math.round(floor * 2));
    }

    // Dá para andar em linha reta entre os dois pontos?
    clear(from, to, radius = 0.42, floor = from.y ?? 0) {
        this.last = null;
        const level = Math.round(floor * 2);
        const length = Math.hypot(to.x - from.x, to.z - from.z);
        const steps = Math.ceil(length / (CELL * 0.6));
        for (let step = 0; step <= steps; step++) {
            const t = steps ? step / steps : 0;
            // Quem já está encostado em algo precisa poder sair dali.
            if (t * length < 0.45) continue;
            if (this.room(Math.floor((from.x + (to.x - from.x) * t) / CELL), Math.floor((from.z + (to.z - from.z) * t) / CELL), level) < radius) return false;
        }
        return true;
    }

    nearestFree(point, radius, level, reach = 4) {
        const cx = Math.floor(point.x / CELL), cz = Math.floor(point.z / CELL);
        for (let ring = 0; ring <= reach; ring++) {
            let best = null, bestDistance = Infinity;
            for (let dz = -ring; dz <= ring; dz++) for (let dx = -ring; dx <= ring; dx++) {
                if (Math.max(Math.abs(dx), Math.abs(dz)) !== ring || this.room(cx + dx, cz + dz, level) < radius) continue;
                const distance = dx * dx + dz * dz;
                if (distance < bestDistance) { best = [cx + dx, cz + dz]; bestDistance = distance; }
            }
            if (best) return best;
        }
        return null;
    }

    /**
     * Caminho com curvas suavizadas, ou null. `danger(x, z)` encarece regiões, como o cone
     * da tocha ou o campo de visão do jogador, e faz o inimigo dar a volta por fora.
     */
    path(from, to, options) {
        const search = this.search(from, to, options);
        for (;;) {
            const { done, value } = search.next();
            if (done) return value?.points ?? null;
        }
    }

    // A mesma busca em fatias: quem não tem pressa, como a seta guia, continua no quadro
    // seguinte. Com `nearest`, um destino fechado devolve o ponto mais próximo que se alcança.
    *search(from, to, { radius = 0.42, limit = 2600, floor = from.y ?? 0, danger = null, nearest = false } = {}) {
        this.last = null;
        const level = Math.round(floor * 2);
        const start = this.nearestFree(from, radius, level), goal = this.nearestFree(to, radius, level);
        if (!start || !goal) return null;
        const id = (x, z) => (x + 8192) * 16384 + z + 8192;
        const goalId = id(...goal);
        const open = new Heap(), cost = new Map([[id(...start), 0]]), previous = new Map(), done = new Set();
        const guess = (x, z) => {
            const dx = Math.abs(x - goal[0]), dz = Math.abs(z - goal[1]);
            return Math.max(dx, dz) + 0.414 * Math.min(dx, dz);
        };
        open.push(guess(...start), start);
        let found = false, closest = start, closestGuess = guess(...start);
        for (let visited = 0; open.size && visited < limit;) {
            if (visited % 220 === 219) {
                yield;
                this.last = null;
            }
            const [x, z] = open.pop(), here = id(x, z);
            if (done.has(here)) continue;
            done.add(here);
            visited++;
            if (here === goalId) { found = true; break; }
            if (nearest && guess(x, z) < closestGuess) { closest = [x, z]; closestGuess = guess(x, z); }
            for (const [dx, dz, step] of NEIGHBORS) {
                const nx = x + dx, nz = z + dz, next = id(nx, nz);
                if (done.has(next)) continue;
                const room = this.room(nx, nz, level);
                if (room < radius) continue;
                // Não corta a quina entre dois obstáculos na diagonal.
                if (dx && dz && (this.room(x + dx, z, level) < radius || this.room(x, z + dz, level) < radius)) continue;
                const total = cost.get(here) + step * (1 + Math.max(0, 0.8 - room) * 0.9 + (danger?.((nx + 0.5) * CELL, (nz + 0.5) * CELL) ?? 0));
                if (total >= (cost.get(next) ?? Infinity)) continue;
                cost.set(next, total);
                previous.set(next, [x, z]);
                open.push(total + guess(nx, nz), [nx, nz]);
            }
        }
        if (!found && !nearest) return null;
        const last = found ? goal : closest;
        const cells = [last];
        for (let cell = previous.get(id(...last)); cell; cell = previous.get(id(...cell))) cells.push(cell);
        cells.reverse();
        const points = cells.map(([x, z]) => ({ x: (x + 0.5) * CELL, z: (z + 0.5) * CELL }));
        if (found && this.roomAt(to, floor) >= radius) points[points.length - 1] = { x: to.x, z: to.z };
        if (danger) return { points: points.filter((point, index) => index === points.length - 1 || index % 3 === 0), reached: found };
        const result = [points[0]];
        for (let index = 0; index < points.length - 1;) {
            let far = Math.min(points.length - 1, index + 40);
            while (far > index + 1 && !this.clear(points[index], points[far], radius, floor)) far = index + ((far - index) >> 1);
            result.push(points[far]);
            index = far;
        }
        return { points: result, reached: found };
    }
}

// Segue um caminho e só o recalcula quando o alvo se afasta ou o trajeto fecha.
export class PathWalker {
    points = null;
    index = 0;
    wait = 0;
    goal = null;

    reset() {
        this.points = this.goal = null;
        this.wait = 0;
    }

    // Devolve o próximo ponto a perseguir. Sem caminho possível, devolve null.
    next(grid, from, to, dt, options = {}) {
        this.wait -= dt;
        // `budget.left` limita quantas buscas o grupo inteiro faz por quadro.
        const { radius = 0.42, floor = from.y ?? 0, danger = null, budget = null } = options;
        if (!danger && grid.clear(from, to, radius, floor)) {
            this.points = null;
            return to;
        }
        const moved = !this.goal || Math.hypot(this.goal.x - to.x, this.goal.z - to.z) > 1.4;
        if (this.wait <= 0 && (moved || !this.points || this.wait < -1.6) && (!budget || budget.left-- > 0)) {
            this.points = grid.path(from, to, options);
            this.index = 1;
            this.goal = { x: to.x, z: to.z };
            this.wait = this.points ? 0.45 : 1.8;
        }
        if (!this.points) return null;
        while (this.index < this.points.length - 1
            && Math.hypot(this.points[this.index].x - from.x, this.points[this.index].z - from.z) < 0.55) this.index++;
        return this.points[Math.min(this.index, this.points.length - 1)];
    }
}

const grids = new WeakMap();

// Um mapa por cena, dividido por todos.
export function navigationFor(scene, player) {
    let grid = grids.get(scene);
    if (!grid) {
        grid = new NavGrid(() => player.getCollisionMeshes(), (mesh) => mesh === player.collider || mesh.metadata?.navigationIgnore === true
            || mesh.metadata?.mannequinVisual === true || mesh.metadata?.guideMarker === true);
        grids.set(scene, grid);
    }
    return grid;
}
