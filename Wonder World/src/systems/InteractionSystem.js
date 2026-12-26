import { Ray } from "@babylonjs/core/Culling/ray";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { HighlightLayer } from "@babylonjs/core/Layers/highlightLayer";
// Marcas usadas pela camada de destaque do motor: objeto contornado e restante da cena.
const OUTLINED = 2, ORDINARY = 1;

export class InteractionSystem {
    scene;
    camera;
    getPlayerPosition;
    definitions = new Map();
    highlight;
    meshAddedObserver;
    current = null;
    outlined = null;
    onPrompt;
    highContrast = true;
    lastInteractionAt = 0;
    refreshRemaining = 0;
    constructor(scene, camera, getPlayerPosition, onPrompt) {
        this.scene = scene;
        this.camera = camera;
        this.getPlayerPosition = getPlayerPosition;
        this.onPrompt = onPrompt;
        this.highlight = new HighlightLayer("interaction-highlight", scene, {
            blurHorizontalSize: 0.7,
            blurVerticalSize: 0.7
        });
        this.highlight.outerGlow = true;
        this.highlight.innerGlow = false;
        // Sem nada em destaque, a camada não precisa ser desenhada.
        this.highlight.isEnabled = false;
        // A mão e a tocha ficam na frente do objeto. Marcadas como se fossem parte dele,
        // o brilho do contorno não é pintado por cima dos dedos.
        const engine = scene.getEngine();
        this.meshAddedObserver = scene.onNewMeshAddedObservable.add((mesh) => {
            if (!mesh.metadata?.torchRig || mesh.name === "torch-flame-3d")
                return;
            mesh.onBeforeBindObservable.add(() => {
                if (this.highlight.isEnabled) engine.setStencilFunctionReference(OUTLINED);
            });
            mesh.onAfterRenderObservable.add(() => {
                if (this.highlight.isEnabled) engine.setStencilFunctionReference(ORDINARY);
            });
        });
        // Fachos, sombras e chuva apagavam a marca que separa o objeto do próprio contorno,
        // e ele aparecia inteiro pintado de amarelo.
        scene.onNewMaterialAddedObservable.add((material) => queueMicrotask(() => this.protectOutline(material)));
        for (const material of scene.materials) this.protectOutline(material);
    }
    register(mesh, definition) {
        mesh.isPickable = true;
        this.definitions.set(mesh.uniqueId, { mesh, definition });
    }
    unregister(mesh) {
        this.definitions.delete(mesh.uniqueId);
        if (this.current?.mesh === mesh)
            this.clearCurrent();
    }
    setHighContrast(enabled) {
        if (enabled !== this.highContrast)
            this.clearCurrent();
        this.highContrast = enabled;
    }
    update(deltaSeconds) {
        this.refreshRemaining -= deltaSeconds;
        if (this.refreshRemaining > 0)
            return;
        this.refreshRemaining = 0.05;
        this.refreshCurrent();
    }
    interact() {
        // E always performs a fresh proximity scan. This does not depend on the HUD
        // having refreshed first, so pickups and doors respond immediately.
        this.refreshCurrent();
        const selected = this.current;
        if (!selected || selected.definition.enabled?.() === false)
            return false;
        // The input is intentionally listened to at the game level as well as by the
        // canvas. Guard against browsers dispatching the same physical press twice.
        const now = performance.now();
        if (now - this.lastInteractionAt < 120)
            return true;
        this.lastInteractionAt = now;
        selected.definition.onInteract({ mesh: selected.mesh });
        this.refreshCurrent();
        return true;
    }
    dispose() {
        this.scene.onNewMeshAddedObservable.remove(this.meshAddedObserver);
        this.highlight.dispose();
        this.definitions.clear();
    }
    /**
     * Returns a live interaction point near the room-level destination. This lets
     * the luminous guide continue all the way to the active lever, pickup or
     * puzzle control instead of stopping at the centre of the room.
     */
    getGuideTarget(objectiveId, expectedTarget, searchRadius = 16) {
        let best = null;
        let bestScore = Number.POSITIVE_INFINITY;
        const objective = objectiveId.toLowerCase();
        const keywords = this.guideKeywordsForObjective(objective);
        const allowDoor = objective.includes("door") || objective.includes("entry") || objective.includes("auditorium") || objective.includes("cell-lock") || objective.includes("underground") || objective.includes("exit");
        const allowLoot = objective.includes("fuel") || objective.includes("recover") || objective.includes("collect") || objective.includes("equipment") || objective.includes("cell") || objective.includes("item");
        const allowDocument = objective.includes("file") || objective.includes("archive") || objective.includes("evidence") || objective.includes("inspect") || objective.includes("memory");
        for (const candidate of this.definitions.values()) {
            const { mesh, definition } = candidate;
            if (!mesh.isEnabled() || definition.enabled?.() === false || definition.excludeFromGuide)
                continue;
            mesh.computeWorldMatrix(true);
            const point = mesh.getBoundingInfo().boundingBox.centerWorld.clone();
            const explicit = definition.guideObjectives?.includes(objectiveId) ?? false;
            const distanceToExpected = Vector3.Distance(point, expectedTarget);
            const name = mesh.name.toLowerCase();
            const prompt = (typeof definition.prompt === "function" ? definition.prompt() : definition.prompt).toLowerCase();
            const searchable = `${name} ${prompt}`;
            const keywordMatches = keywords.reduce((count, keyword) => count + (searchable.includes(keyword) ? 1 : 0), 0);
            const semanticRadius = Math.max(searchRadius, 110);
            if (!explicit && distanceToExpected > searchRadius && (keywordMatches === 0 || distanceToExpected > semanticRadius))
                continue;
            const isCheckpoint = name.includes("checkpoint") || prompt.includes("checkpoint");
            const isDoor = name.includes("door") || prompt.includes("porta");
            const isLoot = name.includes("chest") || name.includes("loot") || name.includes("locker") || name.includes("trunk") || prompt.includes("baú") || prompt.includes("armário") || prompt.includes("porta-malas");
            const isDocument = name.includes("document") || prompt.includes("documento") || prompt.includes("ler");
            const completed = ["concluíd", "estável", "resolvid", "ativado", "abertas", "já colet", "já recuper", "vazio", "sem conteúdo"].some((token) => prompt.includes(token));
            if (!explicit && completed)
                continue;
            if (!explicit && (isCheckpoint || (isDoor && !allowDoor) || (isLoot && !allowLoot) || (isDocument && !allowDocument)))
                continue;
            const playerDistance = Vector3.Distance(point, this.getPlayerPosition());
            const semanticPenalty = keywords.length > 0 && keywordMatches === 0 ? 18 : -keywordMatches * 16;
            const score = (explicit ? -80 : 0) + distanceToExpected * (keywordMatches > 0 ? 0.3 : 1) + playerDistance * 0.04 + semanticPenalty + (definition.guidePriority ?? 0);
            if (score < bestScore) {
                bestScore = score;
                best = point;
            }
        }
        return best;
    }
    guideKeywordsForObjective(objectiveId) {
        const aliases = {
            "find-fuel": ["fuel", "combust", "galão", "porta-malas"],
            "reach-side-door": ["side-entrance", "entrada lateral", "porta"],
            "restore-power": ["panel-key", "chave", "fuse", "fusível", "cable", "cabo", "crank", "manivela", "painel", "quadro", "energia"],
            "solve-body-puzzles": ["hand", "eye", "heart", "foot", "mão", "olho", "coração", "pé", "válvula", "espelho", "placa"],
            "enter-auditorium": ["auditorium-door", "auditório", "porta"],
            "unlock-underground": ["body-card-reader", "cartão", "elevador"],
            "recover-cells": ["energy-cell", "célula"],
            "blackout-control": ["blackout", "reserva", "switch", "chave"],
            "activate-machine": ["machine", "máquina", "socket", "pressure", "track", "lock"],
            "sphere-return": ["winch", "guincho", "retorno"],
            "watch-jack-box": ["jack", "caixa", "melody", "melodia"],
            "inspect-daniel-room": ["daniel"],
            "collect-daniel-items": ["daniel-metal-club", "daniel-replacement-torch", "daniel-recorder", "porrete", "tocha", "gravador"],
            "activate-five-generators": ["generator", "gerador", "breaker", "cable", "console"],
            "ventilate-gas-room": ["gas", "vent", "válvula", "repair"],
            "synchronize-generator5": ["generator5", "lever", "alavanca"],
            "repair-intercom": ["intercom", "fio"],
            "open-cell-lock": ["mechanical-lock", "mecanismo", "haste"],
            "recover-equipment": ["equipment", "locker", "armário", "equipamento"],
            "identify-mimic": ["identity", "evidence", "console", "identidade", "evidência"],
            "search-mimic-remains": ["body-inspect", "corpo", "restos"],
            "reach-archives": ["archive-exit", "arquivo", "saída"],
            "prove-life": ["proof", "mirror", "recorder", "token", "prova"],
            "search-archives": ["archive-record", "record", "arquivo"],
            "find-own-file": ["childhood", "projector", "token", "arquivo"],
            "recover-memory": ["archive-core", "memory", "memória"],
            "synchronized-exit": ["reader", "leitor", "exit"]
        };
        const explicit = aliases[objectiveId];
        if (explicit)
            return explicit;
        return objectiveId.split("-").filter((token) => !["find", "reach", "enter", "escape", "survive", "follow", "watch", "approach", "search", "recover", "activate", "open", "inspect", "collect", "talk", "choose", "defeat", "return", "current"].includes(token));
    }
    refreshCurrent() {
        const next = this.findBestCandidate();
        if (!next) {
            this.clearCurrent();
            return;
        }
        if (this.current?.mesh !== next.mesh) {
            this.clearCurrent();
            this.current = next;
            const outline = next.definition.highlightMesh ?? next.mesh;
            if (this.highContrast && outline.isVisible && outline.visibility > 0.01) {
                this.highlight.isEnabled = true;
                this.outlined = outline;
                this.highlight.addMesh(outline, new Color3(1, 0.73, 0.25));
            }
        }
        // Só o objeto em destaque entra na camada. Sem isto o contorno de um único item
        // fazia a cena inteira ser desenhada duas vezes. O motor recria a textura (e perde
        // a lista) quando a tela muda de tamanho, por isso a conferência se repete.
        const layer = this.outlined && this.highlight.mainTexture;
        if (layer && layer.renderList?.[0] !== this.outlined) layer.renderList = [this.outlined];
        const hintValue = typeof next.definition.contextHint === "function"
            ? next.definition.contextHint()
            : next.definition.contextHint;
        const hint = typeof hintValue === "string" ? hintValue.trim() : "";
        const label = typeof next.definition.prompt === "function" ? next.definition.prompt() : next.definition.prompt;
        this.onPrompt(hint ? `${label}\n${hint}` : label);
    }
    findBestCandidate() {
        this.camera.computeWorldMatrix(true);
        const playerPosition = this.getPlayerPosition().clone();
        const cameraPosition = this.camera.globalPosition.clone();
        // Reach from the torso. Measuring from the soles made raised controls
        // disappear from the prompt even when standing directly in front.
        playerPosition.y += Math.min(1.05, Math.max(0, cameraPosition.y - playerPosition.y) * 0.7);
        const forward = this.camera.getForwardRay(1).direction.normalize();
        let best = null;
        let bestScore = Number.POSITIVE_INFINITY;
        for (const candidate of this.definitions.values()) {
            const { mesh, definition } = candidate;
            if (!mesh.isEnabled() || definition.enabled?.() === false)
                continue;
            mesh.computeWorldMatrix();
            const box = mesh.getBoundingInfo().boundingBox;
            const nearestToPlayer = this.closestPointInBox(playerPosition, box.minimumWorld, box.maximumWorld);
            const distance = definition.floorSwitch
                ? Math.hypot(playerPosition.x - nearestToPlayer.x, playerPosition.z - nearestToPlayer.z)
                : Vector3.Distance(playerPosition, nearestToPlayer);
            const maxDistance = Math.min(definition.maxDistance ?? 1.75, 2.15);
            if (!Number.isFinite(distance) || distance > maxDistance)
                continue;
            const nearestToCamera = this.closestPointInBox(cameraPosition, box.minimumWorld, box.maximumWorld);
            const aimPoint = Vector3.DistanceSquared(cameraPosition, nearestToCamera) > 0.0001
                ? nearestToCamera
                : box.centerWorld;
            const offset = aimPoint.subtract(cameraPosition);
            const direction = offset.lengthSquared() > 0.0001 ? offset.normalize() : forward;
            const facing = Vector3.Dot(forward, direction);
            // At close range proximity is authoritative. Farther away, the object only
            // needs to be broadly in front instead of under a pixel-perfect crosshair.
            if (distance > 1.05 && facing < 0.12)
                continue;
            const facingPenalty = distance <= 0.85 ? 0 : (1 - Math.max(-1, Math.min(1, facing))) * 0.62;
            const score = distance + facingPenalty + (definition.priority ?? 0);
            if (score < bestScore && !this.blockedByCover(candidate, cameraPosition, box.centerWorld)) {
                best = candidate;
                bestScore = score;
            }
        }
        return best;
    }
    blockedByCover({mesh, definition}, origin, target) {
        const owner = definition.sightRoot;
        if (!owner && definition.ignoreLineOfSight) return false;
        if (owner?.metadata?.lootContainerRoot) {
            const { x, z } = origin.subtract(owner.getAbsolutePosition());
            if (x * Math.sin(owner.rotation.y) + z * Math.cos(owner.rotation.y) > 0.05) return true;
        }
        const path = target.subtract(origin);
        const distance = path.length();
        if (distance < 0.1) return false;
        const ray = new Ray(origin, path.scale(1 / distance), distance - 0.06);
        // Test structural barriers only for puzzles embedded in their own console.
        // For containers, other solid props can also obstruct access.
        const hit = this.scene.pickWithRay(ray, part => {
            if (part === mesh || !part.checkCollisions || !part.isEnabled() || part === this.camera.parent
                || part.name === "player-collider" || (owner && part.isDescendantOf(owner))) return false;
            // A door can be operated from its own opening, never through a different one.
            if (!owner && part.metadata?.doorwayBlocker && part.intersectsPoint(target)) return false;
            return Boolean(owner || part.metadata?.roomWall || part.metadata?.corridorWall
                || part.metadata?.doorwayBlocker || part.metadata?.mapBoundary);
        }, true);
        return Boolean(hit?.hit && hit.distance < distance - 0.06);
    }
    closestPointInBox(point, minimum, maximum) {
        return new Vector3(Math.max(minimum.x, Math.min(maximum.x, point.x)), Math.max(minimum.y, Math.min(maximum.y, point.y)), Math.max(minimum.z, Math.min(maximum.z, point.z)));
    }
    clearCurrent() {
        if (this.current)
            this.highlight.removeMesh(this.current.definition.highlightMesh ?? this.current.mesh);
        this.current = this.outlined = null;
        this.highlight.isEnabled = false;
        this.onPrompt(null);
    }
    protectOutline(material) {
        if (!material.stencil || !(material.alpha < 1 || material.opacityTexture || material.alphaMode === 1 || material.disableDepthWrite)) return;
        material.stencil.enabled = true;
        material.stencil.mask = 0;
    }
    // Desenha o contorno uma vez, invisível de tão pequeno, para o primeiro objeto
    // destacado não travar o jogo enquanto os shaders da camada são compilados.
    prime() {
        for (const material of this.scene.materials) this.protectOutline(material);
        if (this.primed) return;
        this.primed = true;
        const primer = MeshBuilder.CreateBox("interaction-highlight-primer", { size: 0.002 }, this.scene);
        primer.metadata = { constructionLocked: true, dynamicModel: true };
        primer.isPickable = false;
        primer.position.copyFrom(this.camera.globalPosition).addInPlace(this.camera.getForwardRay(1).direction.scale(3));
        this.highlight.isEnabled = true;
        this.highlight.addMesh(primer, Color3.Black());
        window.setTimeout(() => {
            this.highlight.removeMesh(primer);
            if (!this.current) this.highlight.isEnabled = false;
            primer.dispose();
        }, 900);
    }
    isInteractive(mesh) {
        if (this.definitions.has(mesh.uniqueId)) return true;
        for (const { definition } of this.definitions.values())
            if (definition.highlightMesh === mesh) return true;
        return false;
    }
}
