import { FreeCamera } from "@babylonjs/core/Cameras/freeCamera";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { Ray } from "@babylonjs/core/Culling/ray";
import { FOOT_PROBE_OFFSET, blockedHeadOn, groundInReach } from "./MovementContact.js";
export class PlayerController {
    camera;
    collider;
    health = 100;
    armor = 0;
    enabled = false;
    invulnerable = false;
    stamina = 100;
    scene;
    canvas;
    audio;
    settings;
    callbacks;
    keys = new Set();
    velocity = Vector3.Zero();
    verticalVelocity = 0;
    sprintToggled = false;
    crouchToggled = false;
    isGrounded = false;
    stepDistance = 0;
    lastPosition = Vector3.Zero();
    bobTime = 0;
    baseEyeHeight = 1.62;
    currentEyeHeight = 1.62;
    surface = "concrete";
    groundProbe = new Ray(Vector3.Zero(), Vector3.Down(), 0.72);
    groundProbeRemaining = 0;
    groundNormal = Vector3.Up();
    collisionMeshes = [];
    collisionMeshesReady = false;
    collisionRefresh = 0;
    bobWeight = 0;
    pointerLockPending = false;
    dragLookEnabled = false;
    lookDrag = null;
    touchMove = { x: 0, y: 0 };
    touchSprint = false;
    touchAutoSprint = false;
    touchCrouch = false;
    constructor(scene, canvas, audio, settings, callbacks) {
        this.scene = scene;
        this.canvas = canvas;
        this.audio = audio;
        this.settings = settings;
        this.callbacks = callbacks;
        this.collider = MeshBuilder.CreateBox("player-collider", { width: 0.75, height: 1.8, depth: 0.75 }, scene);
        this.collider.isVisible = false;
        this.collider.isPickable = false;
        this.collider.checkCollisions = true;
        this.collider.surroundingMeshes = this.collisionMeshes;
        const invalidate = () => { this.collisionMeshesReady = false; };
        scene.onNewMeshAddedObservable.add(invalidate);
        scene.onMeshRemovedObservable.add(invalidate);
        this.collider.ellipsoid = new Vector3(0.38, 0.88, 0.38);
        this.collider.ellipsoidOffset = new Vector3(0, 0.9, 0);
        this.camera = new FreeCamera("player-camera", new Vector3(0, this.currentEyeHeight, 0), scene);
        this.camera.parent = this.collider;
        this.camera.minZ = 0.05;
        this.camera.maxZ = 280;
        this.camera.fov = 1.05;
        this.camera.inertia = 0.16;
        this.camera.angularSensibility = this.sensitivityToAngular(settings.mouseSensitivity);
        this.camera.keysUp = [];
        this.camera.keysDown = [];
        this.camera.keysLeft = [];
        this.camera.keysRight = [];
        scene.activeCamera = this.camera;
        this.bindInput();
        this.lastPosition.copyFrom(this.collider.position);
    }
    setEnabled(enabled) {
        if (enabled && !this.enabled)
            this.canvas.focus({ preventScroll: true });
        this.enabled = enabled;
        if (!enabled) {
            this.lookDrag = null;
            this.velocity.setAll(0);
            this.verticalVelocity = 0;
            this.keys.clear();
            this.resetTouchInput();
        }
    }
    setTouchMove(x, y, autoSprint = false) {
        this.touchMove.x = Math.max(-1, Math.min(1, Number(x) || 0));
        this.touchMove.y = Math.max(-1, Math.min(1, Number(y) || 0));
        this.touchAutoSprint = Boolean(autoSprint);
    }
    toggleTouchSprint() {
        this.touchSprint = !this.touchSprint;
        if (this.touchSprint)
            this.touchCrouch = false;
        return this.touchSprint;
    }
    toggleTouchCrouch() {
        this.touchCrouch = !this.touchCrouch;
        if (this.touchCrouch)
            this.touchSprint = false;
        return this.touchCrouch;
    }
    resetTouchInput() {
        this.touchMove.x = 0;
        this.touchMove.y = 0;
        this.touchAutoSprint = false;
    }
    applySettings(settings) {
        this.settings = settings;
        this.camera.angularSensibility = this.sensitivityToAngular(settings.mouseSensitivity);
    }
    teleport(position, rotationY = 0) {
        this.collider.position.copyFrom(position);
        this.camera.position.set(0, this.currentEyeHeight, 0);
        this.camera.rotation.set(0, rotationY, 0);
        this.velocity.setAll(0);
        this.verticalVelocity = 0;
        this.isGrounded = false;
        this.groundProbeRemaining = 0;
        this.groundNormal.set(0, 1, 0);
        this.bobWeight = 0;
        this.stepDistance = 0;
        this.lastPosition.copyFrom(position);
        this.collider.computeWorldMatrix(true);
        this.camera.computeWorldMatrix(true);
    }
    lookAtWorld(target) {
        const origin = this.collider.position.add(new Vector3(0, this.currentEyeHeight, 0));
        const direction = target.subtract(origin).normalize();
        const horizontal = Math.sqrt(direction.x * direction.x + direction.z * direction.z);
        this.camera.rotation.x = -Math.atan2(direction.y, Math.max(0.0001, horizontal));
        this.camera.rotation.y = Math.atan2(direction.x, direction.z);
        this.camera.rotation.z = 0;
    }
    requestPointerLock() {
        if (!this.enabled || this.dragLookEnabled || this.pointerLockPending || document.pointerLockElement === this.canvas)
            return;
        this.pointerLockPending = true;
        try {
            if (typeof this.canvas.requestPointerLock !== "function") {
                this.enableDragLook();
                return;
            }
            this.canvas.requestPointerLock()?.catch(() => this.enableDragLook());
        }
        catch {
            this.enableDragLook();
        }
    }
    releasePointerLock() {
        this.pointerLockPending = false;
        this.lookDrag = null;
        if (document.pointerLockElement === this.canvas)
            document.exitPointerLock();
    }
    enableDragLook() {
        if (!this.pointerLockPending)
            return;
        this.pointerLockPending = false;
        this.dragLookEnabled = true;
        if (this.enabled)
            this.callbacks.onDragLook();
    }
    canUseGameplayInput(target) {
        return this.enabled && !this.callbacks.inputBlocked() &&
            !(target instanceof Element && target.closest("button, a[href], input, select, textarea, [contenteditable], .ww-touch-controls, #interaction-prompt, [data-touch-control]"));
    }
    turnCamera(x, y) {
        const sensitivity = Math.max(0.1, this.settings.mouseSensitivity) * 0.0055;
        const pitchLimit = Math.PI / 2 - 0.02;
        this.camera.rotation.y += x * sensitivity;
        this.camera.rotation.x = Math.max(-pitchLimit, Math.min(pitchLimit, this.camera.rotation.x + y * sensitivity));
    }
    damage(amount) {
        if (this.invulnerable || amount <= 0)
            return;
        const absorbed = Math.min(this.armor, amount * 0.65);
        this.armor = Math.max(0, this.armor - absorbed);
        this.health = Math.max(0, this.health - Math.max(0, amount - absorbed));
    }
    addArmor(amount) {
        this.armor = Math.min(100, this.armor + Math.max(0, amount));
    }
    heal(amount) {
        this.health = Math.min(100, this.health + amount);
    }
    forward() {
        const direction = this.camera.getForwardRay().direction.clone();
        direction.y = 0;
        return direction.lengthSquared() > 0.0001 ? direction.normalize() : new Vector3(0, 0, 1);
    }
    setSurface(surface) {
        this.surface = surface;
    }
    isMoving() {
        return this.velocity.lengthSquared() > 0.05;
    }
    isSprinting() {
        if (this.stamina <= 0.05 || this.isCrouching())
            return false;
        const kbSprint = this.settings.sprintMode === "toggle" ? this.sprintToggled : this.keys.has("ShiftLeft") || this.keys.has("ShiftRight");
        return kbSprint || this.touchSprint || this.touchAutoSprint;
    }
    consumeStamina(amount) {
        if (this.stamina < amount)
            return false;
        this.stamina = Math.max(0, this.stamina - amount);
        return true;
    }
    isCrouching() {
        const kbCrouch = this.settings.crouchMode === "toggle" ? this.crouchToggled : this.keys.has("ControlLeft") || this.keys.has("KeyC");
        return kbCrouch || this.touchCrouch;
    }
    getDebugSnapshot() {
        const format = (value) => `${value.x.toFixed(2)}, ${value.y.toFixed(2)}, ${value.z.toFixed(2)}`;
        return {
            enabled: this.enabled,
            grounded: this.isGrounded,
            collider: format(this.collider.position),
            cameraLocal: format(this.camera.position),
            velocity: format(this.velocity),
            verticalVelocity: Number(this.verticalVelocity.toFixed(2)),
            activeCamera: this.scene.activeCamera === this.camera,
            pointerLocked: document.pointerLockElement === this.canvas
        };
    }
    update(rawDeltaSeconds) {
        const deltaSeconds = Number.isFinite(rawDeltaSeconds) ? Math.max(0, Math.min(0.10, rawDeltaSeconds)) : 0;
        // Percorrer os dois mil objetos do setor a cada quadro custava mais que o próprio
        // movimento. O motor já ignora na hora o que foi desligado; a lista só precisa se
        // renovar para enxergar o que acabou de ser ligado.
        this.collisionRefresh -= deltaSeconds;
        if (this.collisionRefresh <= 0) {
            this.collisionRefresh = 0.1;
            this.collisionMeshesReady = false;
        }
        // Render-target cameras and context recovery can temporarily replace the active
        // camera. Reasserting it here prevents a fully simulated player from being shown
        // through a stale camera, which looked exactly like a frozen screen with footsteps.
        if (this.scene.activeCamera !== this.camera)
            this.scene.activeCamera = this.camera;
        if (!this.enabled || deltaSeconds <= 0) {
            this.syncCameraAndListener(0);
            return;
        }
        // Long frames still advance movement at a useful rate, but each collision
        // sees a short step. The camera and listener update once per display frame.
        this.getCollisionMeshes();
        const steps = Math.ceil(deltaSeconds / 0.041);
        let bob = 0;
        for (let step = 0; step < steps; step++)
            bob = this.stepMovement(deltaSeconds / steps);
        this.syncCameraAndListener(bob);
    }
    getCollisionMeshes() {
        if (!this.collisionMeshesReady) {
            const meshes = this.collisionMeshes;
            meshes.length = 0;
            for (const mesh of this.scene.meshes) {
                if (mesh.checkCollisions && mesh.isEnabled())
                    meshes.push(mesh);
            }
            this.collisionMeshesReady = true;
        }
        return this.collisionMeshes;
    }
    probeGround() {
        const ray = this.groundProbe;
        ray.origin.copyFrom(this.collider.position);
        ray.origin.y += FOOT_PROBE_OFFSET;
        let support = null;
        for (const mesh of this.collisionMeshes) {
            if (mesh === this.collider)
                continue;
            mesh.computeWorldMatrix();
            const { minimumWorld: min, maximumWorld: max } = mesh.getBoundingInfo().boundingBox;
            if (ray.origin.x < min.x || ray.origin.x > max.x || ray.origin.z < min.z || ray.origin.z > max.z
                || ray.origin.y < min.y || ray.origin.y - ray.length > max.y)
                continue;
            const pick = mesh.hasThinInstances && mesh.thinInstanceEnablePicking
                ? this.scene.pickWithRay(ray, candidate => candidate === mesh)
                : ray.intersectsMesh(mesh, false);
            // The ray starts 0.42 above the feet. A surface further down is
            // still a fall, not a reason to suspend the player in midair.
            if (!pick?.hit || (support && support.distance <= pick.distance))
                continue;
            const normal = pick.getNormal(true, false);
            if (!normal) continue;
            // A sloped plane touches the ellipsoid off-centre. Account for
            // that extra clearance so descending does not alternate with falls.
            if (!groundInReach(pick.distance, normal, this.collider.ellipsoid)) continue;
            this.groundNormal.copyFrom(normal);
            support = pick;
        }
        if (!support) this.groundNormal.set(0, 1, 0);
        return Boolean(support);
    }
    stepMovement(deltaSeconds) {
        const forward = this.forward();
        const right = Vector3.Cross(Vector3.Up(), forward).normalize();
        const desired = Vector3.Zero();
        if (this.keys.has("KeyW") || this.keys.has("ArrowUp"))
            desired.addInPlace(forward);
        if (this.keys.has("KeyS") || this.keys.has("ArrowDown"))
            desired.subtractInPlace(forward);
        if (this.keys.has("KeyA") || this.keys.has("ArrowLeft"))
            desired.subtractInPlace(right);
        if (this.keys.has("KeyD") || this.keys.has("ArrowRight"))
            desired.addInPlace(right);
        if (Math.abs(this.touchMove.y) > 0.04)
            desired.addInPlace(forward.scale(this.touchMove.y));
        if (Math.abs(this.touchMove.x) > 0.04)
            desired.addInPlace(right.scale(this.touchMove.x));
        if (desired.lengthSquared() > 1)
            desired.normalize();
        const crouching = this.isCrouching();
        const sprinting = this.isSprinting();
        const staminaRegen = sprinting && desired.lengthSquared() > 0.05 ? -15 : 19;
        this.stamina = Math.max(0, Math.min(100, this.stamina + staminaRegen * deltaSeconds));
        const targetEyeHeight = crouching ? 1.08 : this.baseEyeHeight;
        this.currentEyeHeight += (targetEyeHeight - this.currentEyeHeight) * (1 - Math.exp(-deltaSeconds * 10));
        // Babylon collision uses this ellipsoid, so crouching changes the collision body
        // without scaling the mesh that parents the camera.
        const targetEllipsoidY = crouching ? 0.55 : 0.88;
        const targetOffsetY = crouching ? 0.57 : 0.9;
        this.collider.ellipsoid.y += (targetEllipsoidY - this.collider.ellipsoid.y) * Math.min(1, deltaSeconds * 12);
        this.collider.ellipsoidOffset.y += (targetOffsetY - this.collider.ellipsoidOffset.y) * Math.min(1, deltaSeconds * 12);
        const movingBackward = desired.lengthSquared() > 0.01 && Vector3.Dot(desired, forward) < -0.25;
        const targetSpeed = crouching ? 1.75 : movingBackward ? (sprinting ? 3.6 : 2.7) : sprinting ? 5.7 : 3.25;
        const targetVelocity = desired.scale(targetSpeed);
        const acceleration = desired.lengthSquared() > 0 ? 11 : 16;
        const blend = 1 - Math.exp(-acceleration * deltaSeconds);
        Vector3.LerpToRef(this.velocity, targetVelocity, blend, this.velocity);
        if (!desired.lengthSquared() && this.velocity.lengthSquared() < 0.0001)
            this.velocity.setAll(0);
        this.groundProbeRemaining -= deltaSeconds;
        if (this.groundProbeRemaining <= 0) {
            this.isGrounded = this.probeGround();
            this.groundProbeRemaining = 0.068;
        }
        // Continuous downward pressure used to sink the camera by a few
        // millimetres every frame until the collision solver pushed it back.
        if (this.isGrounded && this.verticalVelocity <= 0)
            this.verticalVelocity = 0;
        else
            this.verticalVelocity = Math.max(-22, this.verticalVelocity - 18 * deltaSeconds);
        const movement = this.velocity.scale(deltaSeconds);
        movement.y = this.verticalVelocity * deltaSeconds;
        if (this.isGrounded && this.verticalVelocity === 0) {
            const n = this.groundNormal;
            if (Math.abs(n.y - 1) > 0.00001) {
                // Follow the ramp tangent in both directions, even on descent.
                movement.y = -(movement.x * n.x + movement.z * n.z) / n.y;
                this.groundProbeRemaining = 0;
            }
        }
        const position = this.collider.position;
        const { x: beforeX, y: beforeY, z: beforeZ } = position;
        if (movement.lengthSquared() > 1e-12) {
            const { x: stepX, y: stepY, z: stepZ } = movement;
            this.collider.moveWithCollisions(movement);
            // Ignore sub-millimetre rebounds and solver clearance when
            // pushing straight into a wall. Keep real travel along it.
            if (this.isGrounded && stepY === 0) {
                const dx = position.x - beforeX, dz = position.z - beforeZ;
                if (blockedHeadOn(stepX, stepZ, dx, dz)) {
                    position.x = beforeX;
                    position.z = beforeZ;
                    this.velocity.x = 0;
                    this.velocity.z = 0;
                }
            }
        }
        // Safety clamp behind the invisible wall meshes. It only activates at the
        // extreme campaign border and prevents a missed collision frame from letting
        // the player fall outside the authored maps.
        const clampedX = Math.max(-48.6, Math.min(48.6, this.collider.position.x));
        const clampedZ = Math.max(-31.5, Math.min(2127.5, this.collider.position.z));
        if (clampedX !== this.collider.position.x || clampedZ !== this.collider.position.z) {
            this.collider.position.x = clampedX;
            this.collider.position.z = clampedZ;
            this.velocity.x = 0;
            this.velocity.z = 0;
        }
        // A downward collision with almost no vertical displacement is authoritative
        // evidence that the feet are on a floor. This avoids an ever-growing downward
        // velocity cancelling horizontal movement when ray tolerances differ by browser.
        const actualVertical = this.collider.position.y - beforeY;
        const downwardBlocked = this.verticalVelocity < 0 && movement.y < -0.0001 && actualVertical > movement.y * 0.35;
        if (downwardBlocked) {
            this.isGrounded = true;
            this.verticalVelocity = 0;
            this.groundProbeRemaining = 0;
        }
        if (this.collider.position.y < -8) {
            this.callbacks.onFall();
            return 0;
        }
        const horizontalDistance = Math.hypot(this.collider.position.x - this.lastPosition.x, this.collider.position.z - this.lastPosition.z);
        this.stepDistance += horizontalDistance;
        if (this.isGrounded && this.stepDistance > (sprinting ? 1.25 : 1.65)) {
            this.audio.footstep(this.surface);
            this.callbacks.onFootstep(this.collider.position.clone(), crouching ? 0.18 : sprinting ? 0.92 : 0.42, this.surface, sprinting, crouching);
            this.stepDistance = 0;
        }
        this.lastPosition.copyFrom(this.collider.position);
        const targetBob = !this.settings.reducedHeadBob && this.isGrounded && desired.lengthSquared() > 0.001
            ? Math.min(1, horizontalDistance / (deltaSeconds * targetSpeed)) : 0;
        this.bobWeight += (targetBob - this.bobWeight) * (1 - Math.exp(-deltaSeconds * 12));
        if (!targetBob && this.bobWeight < 0.001) this.bobWeight = 0;
        this.bobTime += horizontalDistance * (sprinting ? 2.2 : 2.55);
        this.camera.rotation.z = Math.sin(this.bobTime * 0.5) * 0.003 * this.bobWeight;
        return Math.sin(this.bobTime) * (sprinting ? 0.032 : 0.021) * this.bobWeight;
    }
    syncCameraAndListener(bob) {
        this.camera.position.set(0, this.currentEyeHeight + bob, 0);
        this.collider.computeWorldMatrix(true);
        this.camera.computeWorldMatrix(true);
        const listenerPosition = this.collider.position.add(this.camera.position);
        this.audio.updateListener(listenerPosition, this.camera.getForwardRay().direction);
    }
    bindInput() {
        window.addEventListener("keydown", (event) => {
            if (event.defaultPrevented || !this.canUseGameplayInput(event.target))
                return;
            if (event.repeat && ["KeyF", "KeyG", "KeyQ", "KeyR"].includes(event.code))
                return;
            this.keys.add(event.code);
            if (["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(event.code)) {
                event.preventDefault();
            }
            if (event.code === "KeyF")
                this.callbacks.onTorchToggle();
            if (event.code === "KeyG")
                this.callbacks.onThrow();
            if (event.code === "KeyQ")
                this.callbacks.onSoundDevice();
            if (event.code === "KeyR")
                this.callbacks.onRearDoor();
            if (event.code === "Space")
                this.callbacks.onContextAction();
            if (!event.repeat && event.code === "ShiftLeft" && this.settings.sprintMode === "toggle")
                this.sprintToggled = !this.sprintToggled;
            if (!event.repeat && (event.code === "ControlLeft" || event.code === "KeyC") && this.settings.crouchMode === "toggle") {
                this.crouchToggled = !this.crouchToggled;
            }
        });
        window.addEventListener("keyup", (event) => this.keys.delete(event.code));
        this.canvas.addEventListener("contextmenu", (event) => event.preventDefault());
        this.canvas.addEventListener("pointerdown", (event) => {
            if (!this.canUseGameplayInput(event.target))
                return;
            const isMouse = event.pointerType === "mouse";
            if (isMouse) {
                if (!event.isPrimary || ![0, 2].includes(event.button))
                    return;
            }
            else if (this.lookDrag !== null) {
                return;
            }
            this.canvas.focus({ preventScroll: true });
            if (isMouse && document.pointerLockElement === this.canvas) {
                this.usePointerAction(event.button);
                return;
            }
            this.lookDrag = {
                id: event.pointerId, button: isMouse ? event.button : 0, x: event.clientX, y: event.clientY,
                moved: false, isTouch: !isMouse, canAttack: this.dragLookEnabled || !isMouse
            };
            try {
                this.canvas.setPointerCapture(event.pointerId);
            }
            catch {
                // Ignore capture failures on synthetic/cancelled pointers.
            }
            if (isMouse)
                this.requestPointerLock();
        });
        document.addEventListener("mousemove", (event) => {
            if (document.pointerLockElement === this.canvas && this.canUseGameplayInput(event.target))
                this.turnCamera(event.movementX, event.movementY);
        });
        document.addEventListener("pointerlockchange", () => {
            this.pointerLockPending = false;
            if (document.pointerLockElement !== this.canvas)
                return;
            this.lookDrag = null;
            if (!this.enabled)
                this.releasePointerLock();
        });
        document.addEventListener("pointerlockerror", () => this.enableDragLook());
        this.canvas.addEventListener("pointermove", (event) => {
            const drag = this.lookDrag;
            if (drag?.id !== event.pointerId || !this.canUseGameplayInput(event.target))
                return;
            const x = event.clientX - drag.x;
            const y = event.clientY - drag.y;
            if (!drag.moved && Math.hypot(x, y) < 4)
                return;
            drag.moved = true;
            drag.x = event.clientX;
            drag.y = event.clientY;
            const mult = drag.isTouch ? 1.25 : 1;
            this.turnCamera(x * mult, y * mult);
        });
        this.canvas.addEventListener("pointerup", (event) => {
            const drag = this.lookDrag;
            if (drag?.id !== event.pointerId)
                return;
            this.lookDrag = null;
            if (!drag.moved && drag.canAttack && this.canUseGameplayInput(event.target))
                this.usePointerAction(drag.button);
        });
        this.canvas.addEventListener("pointercancel", (event) => {
            if (this.lookDrag?.id === event.pointerId)
                this.lookDrag = null;
        });
        this.canvas.addEventListener("lostpointercapture", (event) => {
            if (this.lookDrag?.id === event.pointerId)
                this.lookDrag = null;
        });
        window.addEventListener("blur", () => {
            this.keys.clear();
            this.lookDrag = null;
            this.resetTouchInput();
        });
    }
    usePointerAction(button) {
        if (button === 0)
            this.callbacks.onFireUse();
        else if (button === 2)
            this.callbacks.onHeavyAttack();
    }
    sensitivityToAngular(value) {
        return 4200 / Math.max(0.1, value);
    }
}
