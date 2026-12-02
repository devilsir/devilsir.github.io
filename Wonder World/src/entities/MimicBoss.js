import { Ray } from "@babylonjs/core/Culling/ray";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { fittedMesh, joinDetails, sculpt, taperedLimb } from "./HorrorMesh.js";
export class MimicBoss {
    state = "not-started";
    phase = 0;
    health = 100;
    identityRoundsCompleted = 0;
    postDefeatAttackCount = 0;
    postDefeatStopTime = 0;
    inspectedBody = false;
    attemptedImmediateExit = false;
    active = false;
    scene;
    mimic;
    materials;
    player;
    fire;
    audio;
    ui;
    callbacks;
    arenaCenter;
    settings;
    trueBodyRoot;
    trueBodyParts = [];
    faces = [];
    afterimages = [];
    discoveredEvidence = new Set();
    roundEvidence = new Set();
    roundIndex = 0;
    attackClock = 0;
    pendingStrike = null;
    nextAttack = 0;
    stateClock = 0;
    weaknessWindow = 0;
    tacticalWindow = 0;
    collapseDecisionClock = 0;
    postDefeatClock = 0;
    positionTarget = Vector3.Zero();
    chargeStart = Vector3.Zero();
    chargeTarget = Vector3.Zero();
    charging = false;
    chargeProgress = 0;
    falseObjectiveIndex = 0;
    extendedWindowMultiplier = 1;
    restoringState = false;
    rounds = [
        {
            identity: "maya",
            speaker: "Maya",
            opening: "Eu consegui sair. Daniel estava atrás de mim.",
            question: "Qual mão você usou para segurar a alavanca?",
            answer: "A direita. Você viu.",
            correctEvidence: "mirrored-hand",
            accusationLabel: "A mão dominante está invertida"
        },
        {
            identity: "daniel",
            speaker: "Daniel",
            opening: "Você pegou o gravador. Eu sabia que voltaria.",
            question: "O que havia na fita?",
            answer: "Eu disse que Maya encontrou uma criança.",
            correctEvidence: "wrong-memory",
            accusationLabel: "A lembrança da gravação está errada"
        },
        {
            identity: "employee",
            speaker: "Funcionário",
            opening: "Visitante permanente 04. Seu caminho seguro termina aqui.",
            question: "Por que todas as vozes respiram do mesmo jeito?",
            answer: "Porque vocês respiram juntos quando têm medo.",
            correctEvidence: "shared-breath",
            accusationLabel: "As vozes compartilham a mesma respiração"
        }
    ];
    constructor(scene, mimic, materials, player, fire, audio, ui, settings, arenaCenter, callbacks) {
        this.scene = scene;
        this.mimic = mimic;
        this.materials = materials;
        this.player = player;
        this.fire = fire;
        this.audio = audio;
        this.ui = ui;
        this.settings = settings;
        this.arenaCenter = arenaCenter.clone();
        this.callbacks = callbacks;
        this.trueBodyRoot = new TransformNode("mimic-boss-true-body", scene);
        this.trueBodyRoot.parent = this.mimic.getRoot();
        this.buildTrueBodyFoundation();
        this.setTrueBodyVisible(false);
    }
    applySettings(settings) {
        this.settings = settings;
        this.extendedWindowMultiplier = settings.extendedBossWindows ? 1.65 : 1;
    }
    start(restoredState = "identities", restoredHealth = 100, roundsCompleted = 0, restoringState = false) {
        this.restoringState = restoringState;
        this.active = true;
        this.health = Math.max(0, Math.min(100, restoredHealth));
        this.identityRoundsCompleted = Math.max(0, Math.min(this.rounds.length, roundsCompleted));
        this.roundIndex = this.identityRoundsCompleted;
        this.mimic.setVisible(true);
        this.mimic.setPosition(this.arenaCenter.add(new Vector3(0, 0, 7)), Math.PI);
        this.stateClock = 0;
        this.attackClock = 0;
        this.pendingStrike = null;
        this.nextAttack = 0;
        this.charging = false;
        this.ui.showBossUI("THE MIMIC");
        this.ui.setBossHealth(this.health);
        if (restoredState === "not-started" || restoredState === "identities")
            this.beginIdentityPhase();
        else if (restoredState === "true-body")
            this.beginTrueBodyPhase();
        else if (restoredState === "collapse")
            this.beginCollapsePhase();
        else if (restoredState === "post-defeat")
            this.beginPostDefeat();
        else if (restoredState === "stopped" || restoredState === "complete") {
            this.state = restoredState;
            this.phase = 4;
            this.active = restoredState !== "complete";
            this.mimic.setIdentity("composite", true);
            this.setTrueBodyVisible(true);
            this.mimic.getRoot().rotation.z = 1.34;
            this.mimic.getRoot().position.copyFrom(this.arenaCenter.add(new Vector3(0, 0, 1.5)));
            this.ui.hideTacticalActions();
            this.ui.setBossHealth(0);
        }
        this.restoringState = false;
    }
    stopForWorldDisable() {
        this.active = false;
        this.pendingStrike = null;
        this.charging = false;
        this.ui.hideBossUI();
    }
    update(deltaSeconds) {
        if (!this.active)
            return;
        this.stateClock += deltaSeconds;
        this.attackClock -= deltaSeconds;
        this.weaknessWindow = Math.max(0, this.weaknessWindow - deltaSeconds);
        this.tacticalWindow = Math.max(0, this.tacticalWindow - deltaSeconds);
        this.mimic.update(deltaSeconds);
        this.animateTrueBody(deltaSeconds);
        this.updateAfterimages(deltaSeconds);
        if (this.state === "identities")
            this.updateIdentityPhase(deltaSeconds);
        else if (this.state === "true-body")
            this.updateTrueBodyPhase(deltaSeconds);
        else if (this.state === "collapse")
            this.updateCollapsePhase(deltaSeconds);
        else if (this.state === "post-defeat")
            this.updatePostDefeat(deltaSeconds);
    }
    revealEvidence(evidence) {
        this.discoveredEvidence.add(evidence);
        this.roundEvidence.add(evidence);
        const messages = {
            "wrong-memory": "A fala contradiz a gravação de Daniel.",
            "mirrored-hand": "No espelho, a mão dominante não acompanha o gesto real.",
            "shared-breath": "Todas as vozes respiram no mesmo ritmo mecânico.",
            "missing-reflection": "Os olhos aparecem na sala, mas não no reflexo.",
            "mixed-clothing": "Uma costura pertence a outra pessoa.",
            "wrong-injury": "O ferimento está no lado errado.",
            "delayed-expression": "O rosto reage depois da voz.",
            "impossible-position": "Os pés não sustentam a posição do corpo."
        };
        this.ui.toast(messages[evidence], 3300);
        if (this.state === "identities")
            this.presentIdentityActions();
    }
    handleTacticalAction(action) {
        if (!this.active)
            return false;
        if (this.state === "identities") {
            const round = this.rounds[this.roundIndex];
            if (!round)
                return true;
            if (action === "question") {
                this.ui.showSubtitle("Protagonista", round.question, 3000);
                window.setTimeout(() => {
                    this.audio.falseVoice("answer", this.mimic.getRoot().position, 0.8);
                    this.ui.showSubtitle(round.speaker, round.answer, 4100);
                }, 1050);
                return true;
            }
            if (action === "inspect") {
                const clues = [...this.roundEvidence];
                this.ui.toast(clues.length ? `Evidências observadas: ${clues.length}.` : "Use as luzes, espelhos e o gravador dentro da arena.");
                return true;
            }
            if (action.startsWith("accuse:")) {
                const evidence = action.slice("accuse:".length);
                this.resolveAccusation(evidence);
                return true;
            }
            if (action === "attack") {
                this.resolveAccusation("impossible-position", true);
                return true;
            }
            return true;
        }
        if (this.state === "true-body") {
            if (action === "defend") {
                this.tacticalWindow = 2.4 * this.extendedWindowMultiplier;
                this.ui.toast("Você se prepara para o próximo impacto.", 1400);
            }
            else if (action === "light") {
                this.callbacks.onArenaEvent("lights");
                this.weaknessWindow = 4.4 * this.extendedWindowMultiplier;
                this.audio.electricalBurst(this.arenaCenter);
                this.ui.showSoundCaption("as luzes rotativas expõem as costuras");
            }
            else if (action === "mirror") {
                this.callbacks.onArenaEvent("afterimages");
                this.clearAfterimages();
                this.weaknessWindow = Math.max(this.weaknessWindow, 2.8 * this.extendedWindowMultiplier);
            }
            else if (action === "barrier") {
                this.callbacks.onArenaEvent("barriers");
                this.tacticalWindow = 3.2 * this.extendedWindowMultiplier;
            }
            this.ui.hideTacticalActions();
            return true;
        }
        if (this.state === "collapse") {
            this.resolveCollapseDecision(action);
            return true;
        }
        return this.state === "post-defeat";
    }
    handleAttack(charged, torchLit) {
        if (!this.active)
            return false;
        if (this.state === "post-defeat") {
            this.postDefeatAttackCount += 1;
            this.audio.clubImpact(this.mimic.getRoot().position, "plastic", charged);
            this.ui.setBossHealth(0);
            return true;
        }
        if (this.state === "identities") {
            this.resolveAccusation("impossible-position", true);
            return true;
        }
        if (this.state !== "true-body" && this.state !== "collapse")
            return true;
        const distance = Vector3.Distance(this.player.collider.position, this.mimic.getRoot().position);
        if (distance > (charged ? 3.25 : 2.55)) {
            this.audio.clubSwing(charged);
            return true;
        }
        const base = charged ? 12 : 6;
        const lightBonus = this.weaknessWindow > 0 ? 1.85 : 0.7;
        const fireBonus = torchLit ? 1.32 : 1;
        const damage = base * lightBonus * fireBonus;
        this.health = Math.max(0, this.health - damage);
        this.ui.setBossHealth(this.health);
        this.audio.clubImpact(this.mimic.getRoot().position, "plastic", charged);
        this.mimic.getRoot().rotation.z += (Math.random() - 0.5) * 0.22;
        if (torchLit && this.weaknessWindow > 0 && Math.random() < 0.45) {
            this.fire.igniteAt(this.mimic.getRoot().position.add(new Vector3(0, 2, 0)), 3.2, false);
            this.callbacks.onArenaEvent("fire");
        }
        if (this.health <= 52 && this.state === "true-body")
            this.beginCollapsePhase();
        else if (this.health <= 0 && this.state === "collapse")
            this.beginPostDefeat();
        return true;
    }
    inspectBody() {
        if (this.state !== "post-defeat")
            return;
        this.inspectedBody = true;
        this.ui.showDocument("CORPO INATIVO", "Sob a pele artificial, cabos ainda se contraem. Uma das faces mantém os olhos fechados; outra parece acompanhar sua respiração. Não há certeza de que isso seja morte.", () => this.voluntaryStop(false));
    }
    attemptLeave() {
        if (this.state !== "post-defeat")
            return false;
        this.attemptedImmediateExit = this.postDefeatClock < 4 && this.postDefeatAttackCount === 0;
        this.voluntaryStop(true);
        return true;
    }
    forcePhase(phase) {
        if (phase <= 1)
            this.beginIdentityPhase();
        else if (phase === 2)
            this.beginTrueBodyPhase();
        else if (phase === 3)
            this.beginCollapsePhase();
        else
            this.beginPostDefeat();
    }
    setPostDefeatAttackCount(count) {
        this.postDefeatAttackCount = Math.max(0, Math.min(999, Math.round(count)));
    }
    restorePostDefeatStats(attacks, elapsed, inspected, attemptedExit) {
        this.postDefeatAttackCount = Math.max(0, Math.min(999, Math.round(attacks)));
        this.postDefeatClock = Math.max(0, Math.min(3600, elapsed));
        this.postDefeatStopTime = this.postDefeatClock;
        this.inspectedBody = inspected;
        this.attemptedImmediateExit = attemptedExit;
    }
    previewIdentity(identity) {
        this.active = true;
        this.mimic.setVisible(true);
        this.mimic.setPosition(this.arenaCenter.add(new Vector3(0, 0, 5)), Math.PI);
        this.mimic.previewIdentity(identity);
        this.setTrueBodyVisible(identity === "composite");
    }
    getDiscoveredEvidence() {
        return [...this.discoveredEvidence];
    }
    restoreEvidence(ids) {
        this.discoveredEvidence.clear();
        ids.forEach((id) => this.discoveredEvidence.add(id));
    }
    isPostDefeat() {
        return this.state === "post-defeat";
    }
    inspectState() {
        return `mimicBoss state=${this.state} phase=${this.phase} health=${this.health.toFixed(1)} round=${this.identityRoundsCompleted}/${this.rounds.length} evidence=${[...this.discoveredEvidence].join(",")} postHits=${this.postDefeatAttackCount} stop=${this.postDefeatStopTime.toFixed(2)}`;
    }
    beginIdentityPhase() {
        this.state = "identities";
        this.phase = 1;
        this.health = 100;
        this.roundIndex = Math.min(this.identityRoundsCompleted, this.rounds.length - 1);
        this.stateClock = 0;
        this.setTrueBodyVisible(false);
        this.ui.showBossUI("THE MIMIC · IDENTIDADES");
        this.ui.setBossHealth(100);
        this.setupIdentityRound();
        if (!this.restoringState)
            this.callbacks.onCheckpoint(this.state, this.phase);
    }
    setupIdentityRound() {
        const round = this.rounds[this.roundIndex];
        if (!round) {
            this.beginTrueBodyPhase();
            return;
        }
        this.roundEvidence.clear();
        this.mimic.setIdentity(round.identity, true);
        this.mimic.setPosition(this.arenaCenter.add(new Vector3((this.roundIndex - 1) * 3.4, 0, 6.8)), Math.PI);
        if (round.identity === "maya")
            this.mimic.setMayaInjuredPose();
        this.audio.falseVoice("identity", this.mimic.getRoot().position, 0.75);
        this.ui.showSubtitle(round.speaker, round.opening, 4900);
        this.presentIdentityActions();
    }
    presentIdentityActions() {
        const round = this.rounds[this.roundIndex];
        if (!round)
            return;
        const actions = [
            { id: "question", label: "PERGUNTAR" },
            { id: "inspect", label: "EXAMINAR A SALA" }
        ];
        for (const evidence of this.roundEvidence) {
            actions.push({ id: `accuse:${evidence}`, label: this.evidenceLabel(evidence) });
        }
        actions.push({ id: "attack", label: "ATACAR" });
        this.ui.showTacticalActions(actions, (action) => this.handleTacticalAction(action));
    }
    resolveAccusation(evidence, blindAttack = false) {
        const round = this.rounds[this.roundIndex];
        if (!round)
            return;
        this.ui.hideTacticalActions();
        const correct = !blindAttack && evidence === round.correctEvidence && this.roundEvidence.has(evidence);
        if (!correct) {
            this.callbacks.onPlayerDamaged(blindAttack ? 13 : 9, blindAttack ? "o corpo falso reage antes do golpe" : "a identidade errada se rompe e ataca");
            this.audio.mimicVoice();
            this.spawnAfterimages(2);
            window.setTimeout(() => this.presentIdentityActions(), 1300);
            return;
        }
        this.identityRoundsCompleted += 1;
        this.roundIndex += 1;
        this.audio.electricalBurst(this.mimic.getRoot().position);
        this.mimic.setReflectionAnomaly("blank", 1.8);
        this.ui.showSoundCaption("a máscara facial perde a forma");
        this.callbacks.onCheckpoint(this.state, this.phase);
        window.setTimeout(() => this.setupIdentityRound(), 1200);
    }
    beginTrueBodyPhase() {
        this.state = "true-body";
        this.phase = 2;
        this.health = Math.min(100, Math.max(52, this.health));
        this.stateClock = 0;
        this.attackClock = 2.2;
        this.mimic.setIdentity("composite", true);
        this.mimic.setPosition(this.arenaCenter.add(new Vector3(0, 0, 7)), Math.PI);
        this.setTrueBodyVisible(true);
        this.ui.showBossUI("THE MIMIC · CORPO REAL");
        this.ui.setBossHealth(this.health);
        this.ui.hideTacticalActions();
        this.audio.mimicVoice();
        this.ui.showSubtitle("The Mimic", "Vocês me ensinaram cada movimento.", 4200);
        if (!this.restoringState)
            this.callbacks.onCheckpoint(this.state, this.phase);
    }
    updateIdentityPhase(deltaSeconds) {
        const root = this.mimic.getRoot();
        root.position.y = Math.sin(this.stateClock * 1.7) * 0.04;
        if (this.stateClock > 7 && Math.floor(this.stateClock) % 9 === 0 && Math.random() < deltaSeconds * 0.8) {
            this.mimic.setReflectionAnomaly("blank", 1.4);
        }
    }
    updateTrueBodyPhase(deltaSeconds) {
        const root = this.mimic.getRoot();
        const player = this.player.collider.position;
        if (Vector3.DistanceSquared(player, this.arenaCenter) > 25 ** 2) {
            this.pendingStrike = null;
            this.charging = false;
            this.attackClock = 1.2;
            return;
        }
        if (this.pendingStrike) {
            const strike = this.pendingStrike;
            strike.remaining -= deltaSeconds;
            const tense = Math.max(0, Math.min(1, 1 - strike.remaining / strike.duration));
            this.mimic.head.rotation.z = -tense * 0.24;
            this.mimic.torso.rotation.z = tense * 0.14;
            for (const part of this.trueBodyParts) {
                if (part.name.includes("support")) part.rotation.x = -tense * 0.45;
            }
            if (strike.remaining <= 0) {
                const facing = strike.facing;
                const offset = player.subtract(root.position);
                const toward = Math.hypot(offset.x, offset.z);
                const inArc = offset.x * Math.sin(facing) + offset.z * Math.cos(facing) >= toward * 0.58;
                this.pendingStrike = null;
                this.mimic.head.rotation.z = 0;
                this.mimic.torso.rotation.z = 0;
                if (strike.charge) {
                    this.charging = true;
                    this.chargeStart.copyFrom(root.position);
                    this.chargeTarget.copyFrom(root.position.add(new Vector3(Math.sin(facing), 0, Math.cos(facing)).scale(Math.min(9, strike.reach))));
                    this.chargeProgress = 0;
                } else if (toward <= strike.reach && inArc && Math.abs(offset.y) < 2.2
                    && this.tacticalWindow <= 0 && !this.arenaCover(root.position, player)) {
                    this.callbacks.onPlayerDamaged(strike.damage, strike.caption);
                }
                this.audio.impact(0.57);
            }
            return;
        }
        if (this.charging) {
            this.chargeProgress = Math.min(1, this.chargeProgress + deltaSeconds * 1.65);
            const next = Vector3.Lerp(this.chargeStart, this.chargeTarget, this.chargeProgress ** 2);
            const blocked = this.arenaCover(root.position, next);
            if (!blocked) root.position.copyFrom(next);
            const hitsPlayer = !blocked && Vector3.DistanceSquared(root.position, player) < 2.15 ** 2
                && this.tacticalWindow <= 0 && !this.arenaCover(root.position, player);
            if (hitsPlayer) this.callbacks.onPlayerDamaged(18, "o impacto pesado atravessa a plataforma");
            if (blocked || hitsPlayer || this.chargeProgress >= 1) {
                this.charging = false;
                this.attackClock = blocked ? 2.9 : 2.1;
                if (blocked) this.ui.showSoundCaption("o corpo composto choca-se contra a cobertura");
            }
            return;
        }
        this.repositionTowardPlayer(deltaSeconds, 1.1);
        if (this.attackClock > 0) return;
        const pattern = this.nextAttack++ % 6;
        const attacks = [
            [0.9, 5.1, 14, "os braços se abrem para varrer a plataforma"],
            [0.83, 4.2, 15, "quatro mãos se abrem antes de tentar agarrar"],
            null,
            [1.08, 7.4, 16, "uma nota de caixa de música antecede o braço estendido"],
            [1.05, 8.6, 18, "os apoios metálicos travam antes da investida"]
        ];
        if (pattern === 2) {
            this.callbacks.onArenaEvent("darkness");
            this.ui.showSoundCaption("as luzes apagam; juntas plásticas se movem no escuro");
            this.spawnAfterimages(3);
        } else if (pattern === 5) {
            this.performDarknessReposition();
        } else {
            const [seconds, reach, damage, caption] = attacks[pattern];
            const duration = seconds * this.extendedWindowMultiplier;
            this.pendingStrike = { duration, remaining: duration, reach, damage, caption, facing: root.rotation.y, charge: pattern === 4 };
            if (pattern === 3) this.audio.playJesseFalseCue(root.position);
            this.ui.showSoundCaption(caption, Math.round(duration * 1000));
        }
        this.offerEnvironmentWindow();
        this.attackClock = 4.2 - Math.min(1.0, (100 - this.health) * 0.014);
    }
    arenaCover(from, to) {
        const origin = from.add(new Vector3(0, 1.12, 0));
        const offset = to.add(new Vector3(0, 1.12, 0)).subtract(origin);
        const length = offset.length();
        if (length <= 0.005) return false;
        const ray = new Ray(origin, offset.scale(1 / length), length);
        const pick = this.scene.pickWithRay(ray, mesh => mesh.checkCollisions && mesh.isEnabled()
            && mesh !== this.player.collider && !mesh.isDescendantOf(this.mimic.getRoot()));
        return Boolean(pick?.hit && pick.distance < length - 0.03);
    }
    performDarknessReposition() {
        this.callbacks.onArenaEvent("afterimages");
        this.spawnAfterimages(4);
        const angle = Math.random() * Math.PI * 2;
        this.positionTarget = this.arenaCenter.add(new Vector3(Math.sin(angle) * 9, 0, Math.cos(angle) * 9));
        this.mimic.getRoot().position.copyFrom(this.positionTarget);
        this.ui.showSoundCaption("passos idênticos surgem em várias direções");
        this.offerEnvironmentWindow();
    }
    offerEnvironmentWindow() {
        this.ui.showTacticalActions([
            { id: "defend", label: "DEFENDER" },
            { id: "light", label: "LUZES" },
            { id: "mirror", label: "ESPELHOS" },
            { id: "barrier", label: "BARREIRA" }
        ], (action) => this.handleTacticalAction(action));
    }
    beginCollapsePhase() {
        this.state = "collapse";
        this.pendingStrike = null;
        this.charging = false;
        this.phase = 3;
        this.health = Math.max(34, this.health);
        this.stateClock = 0;
        this.collapseDecisionClock = 0;
        this.falseObjectiveIndex = 0;
        this.ui.showBossUI("THE MIMIC · COLAPSO DE IDENTIDADE");
        this.ui.setBossHealth(this.health);
        this.callbacks.onArenaEvent("memory");
        this.audio.mimicVoice();
        this.ui.showSubtitle("Vozes", "VOCÊ JÁ ESCOLHEU. VOCÊ SEMPRE ESCOLHE O CAMINHO ERRADO.", 5200);
        if (!this.restoringState)
            this.callbacks.onCheckpoint(this.state, this.phase);
    }
    updateCollapsePhase(deltaSeconds) {
        this.collapseDecisionClock -= deltaSeconds;
        if (this.collapseDecisionClock > 0)
            return;
        this.collapseDecisionClock = 5.4 * this.extendedWindowMultiplier;
        this.falseObjectiveIndex += 1;
        const identities = ["maya", "daniel", "child", "employee", "composite"];
        this.mimic.setIdentity(identities[this.falseObjectiveIndex % identities.length] ?? "composite");
        this.callbacks.onArenaEvent("memory");
        const prompts = [
            ["protect", "PROTEGER A VOZ", "mirror", "VERIFICAR O REFLEXO"],
            ["follow", "SEGUIR O OBJETIVO", "record", "COMPARAR A GRAVAÇÃO"],
            ["attack", "ATACAR A FIGURA", "listen", "OUVIR A RESPIRAÇÃO"],
            ["light", "APAGAR AS LUZES", "restore", "RESTAURAR A LUZ"]
        ];
        const prompt = prompts[this.falseObjectiveIndex % prompts.length] ?? prompts[0];
        this.ui.setObjective(this.falseObjectiveIndex % 2 ? "SIGA MAYA ATÉ A SAÍDA." : "ATAQUE ANTES QUE ELA MUDE.");
        this.ui.showTacticalActions([
            { id: prompt[0], label: prompt[1] },
            { id: prompt[2], label: prompt[3] },
            { id: "defend", label: "DEFENDER" }
        ], (action) => this.handleTacticalAction(action));
    }
    resolveCollapseDecision(action) {
        this.ui.hideTacticalActions();
        const safe = ["mirror", "record", "listen", "restore", "defend"].includes(action);
        if (safe) {
            this.weaknessWindow = 3.6 * this.extendedWindowMultiplier;
            this.health = Math.max(0, this.health - 11);
            this.ui.setBossHealth(this.health);
            this.ui.showSoundCaption("a memória falsa perde sincronização");
            this.audio.electricalBurst(this.mimic.getRoot().position);
        }
        else {
            this.callbacks.onPlayerDamaged(12, "a ordem falsa conduz diretamente ao ataque");
            this.spawnAfterimages(2);
        }
        if (this.health <= 0)
            this.beginPostDefeat();
    }
    beginPostDefeat() {
        this.state = "post-defeat";
        this.pendingStrike = null;
        this.charging = false;
        this.phase = 4;
        this.health = 0;
        this.postDefeatClock = 0;
        this.ui.setBossHealth(0);
        this.ui.hideTacticalActions();
        this.audio.stopMusicBoxTheme();
        this.mimic.setIdentity("composite", true);
        this.setTrueBodyVisible(true);
        this.mimic.getRoot().position.copyFrom(this.arenaCenter.add(new Vector3(0, 0, 1.5)));
        this.mimic.getRoot().rotation.z = 1.34;
        this.callbacks.onArenaEvent("lights");
        if (!this.restoringState) {
            this.callbacks.onDefeated();
            this.callbacks.onCheckpoint(this.state, this.phase);
        }
    }
    updatePostDefeat(deltaSeconds) {
        this.postDefeatClock += deltaSeconds;
        this.postDefeatStopTime = this.postDefeatClock;
        const root = this.mimic.getRoot();
        const pulse = Math.sin(this.postDefeatClock * 0.72) * 0.008;
        root.scaling.x = 1 + pulse;
        root.scaling.z = 1 - pulse;
    }
    voluntaryStop(fromExit) {
        if (this.state !== "post-defeat")
            return;
        this.state = "stopped";
        this.postDefeatStopTime = Math.max(0.1, this.postDefeatClock);
        if (fromExit && this.postDefeatClock < 2.5)
            this.attemptedImmediateExit = true;
        this.ui.hideBossUI();
        this.callbacks.onStopped({
            attacks: this.postDefeatAttackCount,
            stopTime: this.postDefeatStopTime,
            inspected: this.inspectedBody,
            attemptedExit: this.attemptedImmediateExit
        });
    }
    repositionTowardPlayer(deltaSeconds, speed) {
        const root = this.mimic.getRoot();
        const toward = this.player.collider.position.subtract(root.position);
        toward.y = 0;
        const distance = toward.length();
        if (distance > 4.6)
            root.position.addInPlace(toward.normalize().scale(deltaSeconds * speed));
        if (distance > 0.1)
            root.rotation.y = Math.atan2(toward.x, toward.z);
    }
    buildTrueBodyFoundation() {
        const wetSkin = this.materials.solid("mimic-wet-skin", new Color3(0.37, 0.21, 0.18), 0.43, 0.02);
        const scar = this.materials.solid("mimic-scar", new Color3(0.32, 0.105, 0.11), 0.78);
        const cable = this.materials.solid("mimic-cable", new Color3(0.16, 0.145, 0.15), 0.52, 0.61);
        const mask = this.materials.solid("mimic-borrowed-mask", new Color3(0.6, 0.53, 0.46), 0.59);
        const hollow = this.materials.solid("mimic-hollow", new Color3(0.028, 0.013, 0.022), 0.9);
        const ribs = [];
        for (let index = 0; index < 6; index += 1) {
            const rib = taperedLimb("mimic-chest-brace", this.scene, 0.73 + index % 3 * 0.2, 0.085, 6);
            rib.position.set((index % 2 ? 1 : -1) * 0.37, 3.13 + index * 0.25, 0.46);
            rib.rotation.z = (index % 2 ? 1 : -1) * (0.51 + index * 0.14);
            ribs.push(rib);
        }
        joinDetails("mimic-splayed-ribs", ribs, this.trueBodyRoot, cable);
        for (const side of [-1, 1]) {
            const support = taperedLimb(`mimic-support-${side}`, this.scene, side < 0 ? 2.42 : 2.66, 0.17);
            support.parent = this.trueBodyRoot;
            support.position.set(side * 1.14, side < 0 ? 4.14 : 4.36, -0.24);
            support.rotation.z = side * (side < 0 ? 0.98 : 1.19);
            support.material = wetSkin;
            support.isPickable = false;
            this.trueBodyParts.push(support);
            const outer = taperedLimb("mimic-elbow-blade", this.scene, side < 0 ? 1.63 : 1.94, 0.13);
            fittedMesh(outer, support, scar, side * -0.52, -0.94, 0.16);
            outer.rotation.z = side * -1.03;
            const hook = taperedLimb("mimic-limb-hook", this.scene, 0.72, 0.09, 6);
            fittedMesh(hook, outer, mask, side * 0.13, -0.72, 0.13);
            hook.rotation.set(0.52, 0, side * 0.54);
        }
        for (let index = 0; index < 4; index += 1) {
            const patch = taperedLimb(`mimic-victim-patch-${index}`, this.scene, 0.72, 0.27, 7);
            patch.parent = this.trueBodyRoot;
            patch.position.set((index % 2 ? 1 : -1) * (0.38 + index * 0.07), 2.55 + index * 0.49, 0.36);
            patch.rotation.z = index % 2 ? 0.97 : -0.71;
            patch.material = scar;
            patch.isPickable = false;
            this.trueBodyParts.push(patch);
        }
        for (let index = 0; index < 3; index += 1) {
            const face = sculpt(`mimic-moving-face-${index}`, this.scene, [
                [-0.36, 0, 0], [-0.30, 0.12, 0.075, 0.05], [-0.09, 0.19, 0.13],
                [0.11, 0.25, 0.12, -0.03], [0.25, 0.16, 0.065, -0.04], [0.3, 0, 0]
            ], 8, 1);
            face.parent = this.trueBodyRoot;
            face.position.set((index - 1) * 0.40, 3.14 + (index % 2) * 0.68, 0.62);
            face.rotation.z = (index - 1) * 0.46;
            face.material = mask;
            face.isPickable = false;
            const openings = [];
            for (const side of [-1, 1]) {
                const eye = MeshBuilder.CreateSphere("mimic-mask-empty-eye", { diameter: 0.12, segments: 6 }, this.scene);
                eye.position.set(side * 0.107, 0.087 + side * 0.02, 0.109);
                eye.scaling.set(0.75, 1.2, 0.45);
                openings.push(eye);
            }
            const mouth = MeshBuilder.CreateSphere("mimic-mask-empty-mouth", { diameter: 0.15, segments: 6 }, this.scene);
            mouth.position.set(0.02, -0.146, 0.126);
            mouth.scaling.set(0.65, 1.35, 0.44);
            openings.push(mouth);
            joinDetails(`mimic-mask-cavities-${index}`, openings, face, hollow);
            this.faces.push(face);
        }
    }
    setTrueBodyVisible(visible) {
        this.trueBodyRoot.setEnabled(visible);
    }
    animateTrueBody(deltaSeconds) {
        if (!this.trueBodyRoot.isEnabled())
            return;
        const time = performance.now() * 0.001;
        this.trueBodyParts.forEach((part, index) => {
            if (part.name.includes("support"))
                part.rotation.x = Math.sin(time * (1.1 + index * 0.08) + index) * 0.11;
            if (part.name.includes("patch"))
                part.scaling.z = 0.24 + Math.sin(time * 1.8 + index) * 0.025;
        });
        this.faces.forEach((face, index) => {
            face.rotation.y = Math.sin(time * 0.7 + index) * 0.25;
            face.position.z = 0.62 + Math.sin(time * 1.2 + index) * 0.035;
        });
        if (this.state === "post-defeat")
            this.trueBodyRoot.rotation.y += deltaSeconds * 0.01;
    }
    spawnAfterimages(count) {
        this.clearAfterimages();
        for (let index = 0; index < count; index += 1) {
            const root = new TransformNode(`mimic-afterimage-${index}`, this.scene);
            const angle = (index / Math.max(1, count)) * Math.PI * 2 + Math.random() * 0.5;
            root.position.copyFrom(this.arenaCenter.add(new Vector3(Math.sin(angle) * (5 + index), 0, Math.cos(angle) * (5 + index))));
            const parts = [];
            const torso = taperedLimb(`mimic-after-torso-${index}`, this.scene, 2.8, 0.48);
            torso.parent = root;
            torso.position.y = 3;
            torso.material = this.materials.get("glass", index + 14);
            torso.visibility = 0.2;
            torso.isPickable = false;
            parts.push(torso);
            const head = MeshBuilder.CreateSphere(`mimic-after-head-${index}`, { diameter: 0.9, segments: 8 }, this.scene);
            head.parent = root;
            head.position.y = 4.75;
            head.material = this.materials.get("glass", index + 18);
            head.visibility = 0.18;
            head.isPickable = false;
            parts.push(head);
            this.afterimages.push({ root, parts, life: 2.8 + index * 0.25 });
        }
    }
    updateAfterimages(deltaSeconds) {
        for (let index = this.afterimages.length - 1; index >= 0; index -= 1) {
            const after = this.afterimages[index];
            after.life -= deltaSeconds;
            after.root.position.y = Math.sin(performance.now() * 0.003 + index) * 0.08;
            after.parts.forEach((part) => part.visibility = Math.max(0, after.life / 8));
            if (after.life <= 0) {
                after.parts.forEach((part) => part.dispose());
                after.root.dispose();
                this.afterimages.splice(index, 1);
            }
        }
    }
    clearAfterimages() {
        this.afterimages.forEach((after) => {
            after.parts.forEach((part) => part.dispose());
            after.root.dispose();
        });
        this.afterimages.length = 0;
    }
    evidenceLabel(evidence) {
        const labels = {
            "wrong-memory": "ACUSAR: MEMÓRIA ERRADA",
            "mirrored-hand": "ACUSAR: GESTO ESPELHADO",
            "shared-breath": "ACUSAR: RESPIRAÇÃO IDÊNTICA",
            "missing-reflection": "ACUSAR: REFLEXO AUSENTE",
            "mixed-clothing": "ACUSAR: ROUPA DE OUTRA VÍTIMA",
            "wrong-injury": "ACUSAR: FERIMENTO INVERTIDO",
            "delayed-expression": "ACUSAR: EXPRESSÃO ATRASADA",
            "impossible-position": "ACUSAR: POSIÇÃO IMPOSSÍVEL"
        };
        return labels[evidence];
    }
}
