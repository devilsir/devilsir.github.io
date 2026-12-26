import { Color3 } from "@babylonjs/core/Maths/math.color";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { Ray } from "@babylonjs/core/Culling/ray";
import { DynamicTexture } from "@babylonjs/core/Materials/Textures/dynamicTexture";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { navigationFor } from "./NavGrid.js";
import { cutCorners, pointAlong, projectOnRoute, resample } from "./RouteShape.js";

const ARROWS = 22, SPACING = 1.05, REACH = 17;
const AMBER = new Color3(1, 0.56, 0.16);
const SLICE_MS = 2.2; // tempo por quadro que o cálculo da rota pode usar

/**
 * Guia até o objetivo: setas de luz que correm pelo chão, um feixe no destino e a direção
 * para a bússola do HUD. Os pontos escritos no cenário são refinados contra a geometria
 * viva, então a rota contorna móveis, paredes e portas fechadas.
 */
export class GuidePathSystem {
    enabled = false;
    scene;
    player;
    routeProvider;
    accumulator = 0;
    animationTime = 0;
    complete = false;
    blockers = [];
    floors = [];
    displayedRoute = null;
    samples = null;
    beyond = 0;
    job = null;
    goalKey = "";
    age = 0;
    fade = 0;
    travelled = 0;
    constructor(scene, materials, player, routeProvider) {
        this.scene = scene;
        this.player = player;
        this.routeProvider = routeProvider;
        const marker = (mesh, material) => {
            mesh.material = material;
            mesh.isPickable = false;
            mesh.checkCollisions = false;
            mesh.metadata = { interactionPassthrough: true, guideMarker: true, constructionLocked: true, dynamicModel: true };
            mesh.setEnabled(false);
            return mesh;
        };
        // Todas as setas são cópias de um desenho só: uma chamada em vez de trinta e duas.
        this.arrows = marker(MeshBuilder.CreateGround("guide-arrows", { width: 0.62, height: 0.62 }, scene), this.paint("guide-arrow", 0.95, drawArrow));
        this.matrices = new Float32Array(ARROWS * 16);
        this.colors = new Float32Array(ARROWS * 4).fill(1);
        this.arrows.hasVertexAlpha = true;
        this.arrows.alwaysSelectAsActiveMesh = true;
        this.arrows.thinInstanceSetBuffer("matrix", this.matrices, 16, false);
        this.arrows.thinInstanceSetBuffer("color", this.colors, 4, false);
        this.ring = marker(MeshBuilder.CreateGround("guide-goal-ring", { width: 1.7, height: 1.7 }, scene), this.paint("guide-ring", 0.85, drawRing));
        this.beam = marker(MeshBuilder.CreateCylinder("guide-goal-beam", { height: 2.6, diameterTop: 0.78, diameterBottom: 0.62, tessellation: 24, cap: 0 }, scene),
            this.paint("guide-beam", 0.24, drawBeam));
        this.beam.material.backFaceCulling = false;
    }
    paint(name, alpha, draw) {
        const texture = new DynamicTexture(name, 128, this.scene, true);
        const context = texture.getContext();
        context.clearRect(0, 0, 128, 128);
        draw(context);
        texture.hasAlpha = true;
        texture.update();
        const material = new StandardMaterial(name, this.scene);
        material.disableLighting = true;
        material.diffuseColor = material.specularColor = Color3.Black();
        material.emissiveColor = AMBER.clone();
        material.opacityTexture = texture;
        material.alpha = alpha;
        material.disableDepthWrite = true;
        material.zOffset = -2;
        return material;
    }
    setEnabled(enabled) {
        this.enabled = enabled;
        if (!enabled) this.hideAll();
        else this.invalidate();
    }
    toggle() {
        this.setEnabled(!this.enabled);
        return this.enabled;
    }
    /** Refaz a rota logo após mudança de objetivo ou de cenário. */
    invalidate() {
        this.goalKey = "";
        this.accumulator = 1;
        this.job = null;
    }
    update(deltaSeconds) {
        this.animationTime += deltaSeconds;
        if (!this.enabled) return;
        this.accumulator += deltaSeconds;
        this.age += deltaSeconds;
        if (this.accumulator >= 0.2) {
            this.accumulator = 0;
            this.refresh();
        }
        this.advance();
        this.track();
        this.draw(deltaSeconds);
    }
    refresh() {
        const route = this.routeProvider();
        if (!route || route.length === 0 || !this.player.enabled) {
            this.job = null;
            this.hideAll();
            return;
        }
        const goalKey = (this.scene?.metadata?.guideObstacleRevision ?? 0) + "|"
            + route.map((point) => `${Math.round(point.x * 3)},${Math.round(point.y * 3)},${Math.round(point.z * 3)}`).join("|");
        const strayed = this.samples && this.offRoute > 1.5;
        // A rota só é refeita quando algo mudou; antes ela era refeita a cada passo.
        if (this.job || (goalKey === this.goalKey && !strayed && this.age < (this.complete ? 2.4 : 1.1))) return;
        const start = this.player.collider.position.clone();
        this.job = { steps: this.solve([start, ...route.map((point) => point.clone())]), goalKey };
    }
    advance() {
        if (!this.job) return;
        const limit = performance.now() + SLICE_MS;
        const { steps, goalKey } = this.job;
        while (performance.now() < limit) {
            const { done, value } = steps.next();
            if (!done) continue;
            this.job = null;
            this.age = 0;
            this.goalKey = goalKey;
            this.complete = value.complete;
            this.beyond = value.beyond;
            this.displayedRoute = value.points;
            this.samples = value.samples;
            return;
        }
    }
    *solve(points) {
        this.floors.length = this.blockers.length = 0;
        for (const mesh of this.player.getCollisionMeshes()) {
            if (this.isGuideFloor(mesh)) this.floors.push(mesh);
            else if (this.isNavigationBlocker(mesh)) this.blockers.push(mesh);
            else continue;
            mesh.computeWorldMatrix();
        }
        yield;
        const grid = navigationFor(this.scene, this.player);
        const result = [points[0].clone()];
        let complete = true, beyond = 0;
        for (let index = 0; index < points.length - 1; index += 1) {
            const start = result[result.length - 1], end = points[index + 1].clone();
            const floor = this.findFloorPoint(end);
            if (floor) end.y = floor.y;
            if (Math.hypot(end.x - start.x, end.z - start.z) < 0.45) continue;
            const isGoal = index === points.length - 2;
            let reached = false;
            if (Math.abs(end.y - start.y) < 0.7) {
                yield* grid.prepare(start, end, start.y);
                if (grid.clear(start, end, 0.4, start.y)) {
                    result.push(end);
                    continue;
                }
                const found = yield* grid.search(start, end, { radius: 0.4, limit: 9000, floor: start.y, nearest: true });
                if (found) {
                    for (const point of found.points.slice(1)) result.push(new Vector3(point.x, start.y, point.z));
                    const at = result[result.length - 1], gap = Math.hypot(end.x - at.x, end.z - at.z);
                    // Alavanca, porta ou painel: chegar à frente já é chegar.
                    reached = found.reached || gap < 2.2;
                    if (reached && gap > 0.5 && !isGoal && grid.clear(at, end, 0.2, start.y)) result.push(end);
                }
            }
            else {
                // Rampas e escadas seguem pelo piso, como antes.
                const deadline = performance.now() + 14;
                const path = this.segmentIsClear(start, end, isGoal) ? [end] : this.findSimpleDetour(start, end, deadline, isGoal)
                    ?? this.findNavigationPath(start, end, deadline, isGoal)?.slice(1);
                if (path?.length) {
                    result.push(...path);
                    reached = true;
                }
            }
            yield;
            if (reached) continue;
            complete = false;
            let from = result[result.length - 1];
            for (const point of points.slice(index + 1)) {
                beyond += Math.hypot(point.x - from.x, point.z - from.z);
                from = point;
            }
            break;
        }
        const smooth = cutCorners(result, (point) => grid.roomAt(point, point.y) > 0.34);
        const samples = resample(smooth, 0.5);
        for (let index = 0; index < samples.length && index < 80; index += 1) {
            samples[index].y = this.findFloorHeight(new Vector3(samples[index].x, samples[index].y, samples[index].z));
            if (index % 12 === 11) yield;
        }
        return { points: result, samples, complete, beyond };
    }
    // Quanto da rota já ficou para trás e o quanto o jogador saiu dela.
    track() {
        if (!this.samples) return;
        const { distance, offset } = projectOnRoute(this.samples, this.player.collider.position);
        this.travelled = distance;
        this.offRoute = offset;
    }
    draw(dt) {
        const { samples, travelled } = this;
        const length = samples ? (samples.length - 1) * samples.spacing : 0;
        const left = length - travelled, visible = Boolean(samples) && this.player.enabled && left > 0.9;
        this.fade += ((visible ? 1 : 0) - this.fade) * (1 - Math.exp(-dt * 7));
        const shown = this.fade > 0.02 && Boolean(samples);
        this.arrows.setEnabled(shown);
        if (shown) {
            const flow = this.animationTime * 0.9 % SPACING;
            for (let index = 0; index < ARROWS; index += 1) {
                const ahead = 0.75 + index * SPACING + flow, at = index * 16, color = index * 4;
                const point = ahead < left - 0.35 && ahead < REACH ? pointAlong(samples, travelled + ahead) : null;
                if (!point) {
                    this.matrices.fill(0, at, at + 16);
                    continue;
                }
                // Uma onda de brilho percorre a trilha no sentido do objetivo.
                const wave = Math.max(0, Math.cos((ahead - this.animationTime * 5.2) * 0.95)) ** 3;
                const strength = Math.min(1, (ahead - 0.7) / 0.9) * Math.min(1, (REACH - ahead) / 6) * Math.min(1, (left - ahead) / 0.8);
                const size = 0.86 + wave * 0.20, sin = Math.sin(point.yaw) * size, cos = Math.cos(point.yaw) * size;
                this.matrices.set([cos, 0, -sin, 0, 0, 1, 0, 0, sin, 0, cos, 0, point.x, point.y + 0.045, point.z, 1], at);
                const glow = 0.52 + wave * 0.48;
                this.colors.set([1, 0.86 + wave * 0.14, 0.72 + wave * 0.28, glow * strength * this.fade], color);
            }
            this.arrows.thinInstanceBufferUpdated("matrix");
            this.arrows.thinInstanceBufferUpdated("color");
        }
        const goal = samples?.[samples.length - 1];
        const beacon = shown && this.complete && left < 40 && left > 1.1;
        this.ring.setEnabled(beacon);
        this.beam.setEnabled(beacon);
        if (!beacon) return;
        const pulse = 0.5 + 0.5 * Math.sin(this.animationTime * 2.3), near = Math.min(1, (left - 1.1) / 3.5);
        this.ring.position.set(goal.x, goal.y + 0.05, goal.z);
        this.ring.rotation.y = this.animationTime * 0.5;
        this.ring.scaling.setAll(0.94 + pulse * 0.12);
        this.ring.visibility = this.fade * (0.55 + pulse * 0.45) * near;
        this.beam.position.set(goal.x, goal.y + 1.3, goal.z);
        this.beam.visibility = this.fade * (0.6 + pulse * 0.4) * near;
    }
    bearing() {
        const { samples } = this;
        if (!this.enabled || !this.player.enabled || !samples || samples.length < 2) return null;
        const origin = this.player.collider.position;
        const left = (samples.length - 1) * samples.spacing - this.travelled;
        const meters = left + this.beyond;
        if (meters < 0.8) return null;
        // Mira um ponto pouco à frente na trilha: a agulha antecipa a curva sem tremer.
        const ahead = pointAlong(samples, this.travelled + Math.min(left, 2.6));
        const goal = samples[samples.length - 1];
        return {
            angle: Math.atan2(ahead.x - origin.x, ahead.z - origin.z) - this.player.camera.rotation.y,
            meters: Math.round(meters), exact: this.complete, near: this.complete && meters < 3.2,
            rise: Math.abs(goal.y - origin.y) > 1.6 ? Math.sign(goal.y - origin.y) : 0
        };
    }
    dispose() {
        for (const mesh of [this.arrows, this.ring, this.beam]) mesh.dispose(false, true);
    }
    findSimpleDetour(start, end, deadline, isGoal) {
        const flat = new Vector3(end.x - start.x, 0, end.z - start.z);
        if (flat.lengthSquared() < 0.01)
            return null;
        flat.normalize();
        const perpendicular = new Vector3(-flat.z, 0, flat.x);
        for (const offset of [1.8, -1.8, 3.2, -3.2, 4.8, -4.8, 6.4, -6.4]) {
            if (performance.now() >= deadline) return null;
            const first = Vector3.Lerp(start, end, 0.28).add(perpendicular.scale(offset));
            const second = Vector3.Lerp(start, end, 0.72).add(perpendicular.scale(offset));
            first.y = this.findFloorHeight(first);
            second.y = this.findFloorHeight(second);
            if (this.segmentIsClear(start, first) && this.segmentIsClear(first, second) && this.segmentIsClear(second, end, isGoal))
                return [first, second, end.clone()];
        }
        for (const corner of [new Vector3(start.x, start.y, end.z), new Vector3(end.x, end.y, start.z)]) {
            if (performance.now() >= deadline) return null;
            corner.y = this.findFloorHeight(corner);
            if (this.segmentIsClear(start, corner) && this.segmentIsClear(corner, end, isGoal))
                return [corner, end.clone()];
        }
        return null;
    }
    findNavigationPath(start, end, deadline, isGoal) {
        if (performance.now() >= deadline) return null;
        const step = 0.9;
        const margin = 5.2;
        const minX = Math.floor((Math.min(start.x, end.x) - margin) / step) * step;
        const maxX = Math.ceil((Math.max(start.x, end.x) + margin) / step) * step;
        const minZ = Math.floor((Math.min(start.z, end.z) - margin) / step) * step;
        const maxZ = Math.ceil((Math.max(start.z, end.z) + margin) / step) * step;
        const cols = Math.round((maxX - minX) / step) + 1;
        const rows = Math.round((maxZ - minZ) / step) + 1;
        if (cols < 1 || rows < 1 || cols * rows > 4200)
            return null;
        const floorCache = new Map();
        const key = (x, z) => `${x},${z}`;
        const pointAt = (x, z) => {
            const id = key(x, z);
            if (floorCache.has(id))
                return floorCache.get(id)?.clone() ?? null;
            const wx = minX + x * step;
            const wz = minZ + z * step;
            const dx = end.x - start.x;
            const dz = end.z - start.z;
            const denominator = Math.max(0.001, dx * dx + dz * dz);
            const interpolation = Math.max(0, Math.min(1, ((wx - start.x) * dx + (wz - start.z) * dz) / denominator));
            const expectedY = start.y + interpolation * (end.y - start.y);
            const floor = this.findFloorPoint(new Vector3(wx, expectedY, wz));
            floorCache.set(id, floor?.clone() ?? null);
            return floor;
        };
        const nearestCell = (point) => ({
            x: Math.max(0, Math.min(cols - 1, Math.round((point.x - minX) / step))),
            z: Math.max(0, Math.min(rows - 1, Math.round((point.z - minZ) / step)))
        });
        const startCell = nearestCell(start);
        const endCell = nearestCell(end);
        const startKey = key(startCell.x, startCell.z);
        const endKey = key(endCell.x, endCell.z);
        if (startKey === endKey) return null;
        floorCache.set(startKey, start.clone());
        floorCache.set(endKey, end.clone());
        const open = [{ ...startCell, id: startKey, g: 0, f: Vector3.Distance(start, end) }];
        const cameFrom = new Map();
        const gScore = new Map([[startKey, 0]]);
        const closed = new Set();
        const directions = [
            [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
            [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2]
        ];
        let iterations = 0;
        while (open.length > 0 && iterations < 5200) {
            iterations += 1;
            open.sort((a, b) => a.f - b.f);
            const current = open.shift();
            if (!current || closed.has(current.id))
                continue;
            if (current.id === endKey) {
                const path = [end.clone()];
                let cursor = current.id;
                while (cursor !== startKey) {
                    const previous = cameFrom.get(cursor);
                    if (!previous)
                        return null;
                    cursor = previous;
                    if (cursor !== startKey) {
                        const [cx, cz] = cursor.split(",").map(Number);
                        const point = pointAt(cx, cz);
                        if (point)
                            path.push(point);
                    }
                }
                path.push(start.clone());
                path.reverse();
                return path;
            }
            closed.add(current.id);
            const currentPoint = pointAt(current.x, current.z);
            if (!currentPoint)
                continue;
            for (const [dx, dz, cost] of directions) {
                if (performance.now() >= deadline) return null;
                const nx = current.x + dx;
                const nz = current.z + dz;
                if (nx < 0 || nx >= cols || nz < 0 || nz >= rows)
                    continue;
                const neighborId = key(nx, nz);
                if (closed.has(neighborId))
                    continue;
                const neighborPoint = pointAt(nx, nz);
                if (!neighborPoint || Math.abs(neighborPoint.y - currentPoint.y) > 1.35)
                    continue;
                const finalEdge = isGoal && neighborId === endKey;
                if (!this.segmentIsClear(currentPoint, neighborPoint, finalEdge))
                    continue;
                const tentative = current.g + cost + Math.abs(neighborPoint.y - currentPoint.y) * 0.35;
                if (tentative >= (gScore.get(neighborId) ?? Number.POSITIVE_INFINITY))
                    continue;
                cameFrom.set(neighborId, current.id);
                gScore.set(neighborId, tentative);
                const heuristic = Math.hypot(neighborPoint.x - end.x, neighborPoint.z - end.z) / step;
                open.push({ x: nx, z: nz, id: neighborId, g: tentative, f: tentative + heuristic });
            }
        }
        return null;
    }
    segmentIsClear(start, end, allowDestinationContact = false) {
        const horizontal = new Vector3(end.x - start.x, 0, end.z - start.z);
        const length = horizontal.length();
        if (length < 0.12)
            return true;
        horizontal.normalize();
        const direction = end.subtract(start).normalize();
        const origin = start.add(new Vector3(0, 0.86, 0));
        const rayLength = Math.max(0.04, Vector3.Distance(start, end) - (allowDestinationContact ? 0.65 : 0.02));
        const ray = new Ray(origin, direction, rayLength);
        for (const mesh of this.blockers) {
            if (!this.overlapsXZ(mesh, start.x, start.z, end.x, end.z)) continue;
            for (const inset of [0, -0.29, 0.29]) {
                ray.origin.x = start.x - horizontal.z * inset;
                ray.origin.z = start.z + horizontal.x * inset;
                if (ray.intersectsMesh(mesh, true).hit) return false;
            }
        }
        return true;
    }
    overlapsXZ(mesh, x0, z0, x1 = x0, z1 = z0) {
        const { minimumWorld: min, maximumWorld: max } = mesh.getBoundingInfo().boundingBox;
        const margin = 0.75;
        return max.x >= Math.min(x0, x1) - margin && min.x <= Math.max(x0, x1) + margin
            && max.z >= Math.min(z0, z1) - margin && min.z <= Math.max(z0, z1) + margin;
    }
    isNavigationBlocker(mesh) {
        if (mesh === this.player.collider || !mesh.isEnabled() || !mesh.checkCollisions || mesh.metadata?.guideMarker || mesh.metadata?.guideFloor)
            return false;
        const name = mesh.name.toLowerCase();
        if (name.includes("floor") || /(^|-)ground(-|$)/.test(name) || name.includes("foundation") || name.includes("ceiling") || name.includes("roof") || name === "auditorium-stage" || name.includes("platform") || name.includes("ramp") || name.includes("track"))
            return false;
        return true;
    }
    findFloorPoint(point) {
        const expectedY = Number.isFinite(point.y) ? point.y : this.player.collider.position.y;
        const origin = new Vector3(point.x, expectedY + 2.8, point.z);
        const ray = new Ray(origin, new Vector3(0, -1, 0), 6.8);
        let best = null;
        for (const mesh of this.floors) {
            if (!this.overlapsXZ(mesh, point.x, point.z)) continue;
            const pick = ray.intersectsMesh(mesh, false);
            if (pick.hit && pick.pickedPoint && (!best || pick.distance < best.distance)) best = pick;
        }
        return best?.pickedPoint ?? null;
    }
    findFloorHeight(point) {
        const floor = this.findFloorPoint(point);
        if (floor)
            return floor.y;
        const expectedY = Number.isFinite(point.y) ? point.y : this.player.collider.position.y;
        return Math.max(0.02, expectedY - 0.08);
    }
    isGuideFloor(mesh) {
        if (mesh === this.player.collider || !mesh.checkCollisions || !mesh.isEnabled() || this.isGuideBlocker(mesh))
            return false;
        const name = mesh.name.toLowerCase();
        return Boolean(mesh.metadata?.guideFloor
            || mesh.metadata?.continuousInteriorFloor
            || name.includes("floor")
            || /(^|-)ground(-|$)/.test(name)
            || name.includes("platform")
            || name === "auditorium-stage"
            || name.includes("bridge-section")
            || name.includes("ramp")
            || name.includes("track"));
    }
    isGuideBlocker(mesh) {
        const name = mesh.name.toLowerCase();
        return Boolean(mesh.metadata?.mapBoundary
            || mesh.metadata?.roomCeiling
            || name.includes("ceiling")
            || name.includes("roof")
            || name.includes("lintel")
            || name.includes("wall")
            || name.includes("door")
            || name.includes("foundation"));
    }
    hideAll() {
        this.displayedRoute = this.samples = null;
        this.beyond = this.fade = 0;
        for (const mesh of [this.arrows, this.ring, this.beam]) mesh.setEnabled(false);
    }
}

// A ponta de cada desenho aponta para +z, o alto da textura.
function drawArrow(c) {
    const chevron = () => {
        c.beginPath();
        c.moveTo(24, 82);
        c.lineTo(64, 38);
        c.lineTo(104, 82);
        c.lineTo(88, 92);
        c.lineTo(64, 66);
        c.lineTo(40, 92);
        c.closePath();
    };
    c.shadowColor = "rgba(255,255,255,0.75)";
    c.shadowBlur = 16;
    c.fillStyle = "rgba(255,255,255,0.92)";
    chevron();
    c.fill();
    c.shadowBlur = 0;
}

function drawRing(c) {
    c.strokeStyle = "rgba(255,255,255,0.95)";
    c.shadowColor = "rgba(255,255,255,0.8)";
    c.shadowBlur = 8;
    c.lineWidth = 3;
    c.beginPath();
    c.arc(64, 64, 34, 0, Math.PI * 2);
    c.stroke();
    c.lineWidth = 5;
    for (let index = 0; index < 4; index++) {
        const angle = index * Math.PI / 2;
        c.beginPath();
        c.arc(64, 64, 50, angle + 0.22, angle + Math.PI / 2 - 0.22);
        c.stroke();
    }
}

function drawBeam(c) {
    const gradient = c.createLinearGradient(0, 128, 0, 0);
    gradient.addColorStop(0, "rgba(255,255,255,0.95)");
    gradient.addColorStop(0.35, "rgba(255,255,255,0.4)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = gradient;
    c.fillRect(0, 0, 128, 128);
}
