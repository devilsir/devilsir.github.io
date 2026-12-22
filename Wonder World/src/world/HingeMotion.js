export const CHEST_OPEN_ANGLE = Math.PI * (96 / 180);
const motions = new WeakMap();

export function setChestLidOpen(hinge, open, animate = true) {
    setHingeAngle(hinge, "x", open ? CHEST_OPEN_ANGLE : 0, animate);
}

// One owner per pivot. Reversing an animation starts at the current pose,
// including when Babylon has not removed the previous observer yet.
export function setHingeAngle(hinge, axis, target, animate = true) {
    const scene = hinge.getScene();
    const observable = scene.onBeforeRenderObservable;
    const previous = motions.get(hinge);
    if (previous) {
        if (animate && previous.axis === axis && previous.target === target) return;
        observable.remove(previous.observer);
        motions.delete(hinge);
    }
    const from = hinge.rotation[axis];
    const distance = Math.abs(target - from);
    if (!animate || distance < 0.002 || !hinge.isEnabled()) {
        hinge.rotation[axis] = target;
        return;
    }
    const duration = (target ? 0.47 : 0.405) * (0.42 + 0.58 * distance / CHEST_OPEN_ANGLE);
    const motion = { axis, target, observer: null };
    let elapsed = 0;
    motion.observer = observable.add(() => {
        if (motions.get(hinge) !== motion) return;
        if (!hinge.isDisposed()) {
            // Use time between rendered frames, respecting pause, not engine
            // ticks that may be skipped by the graphics preset.
            const dt = scene.metadata?.wonderWorldFrameSeconds ?? scene.getEngine().getDeltaTime() / 1000;
            elapsed += Math.max(0, Math.min(0.1, dt));
            const t = hinge.isEnabled() ? Math.min(1, elapsed / duration) : 1;
            hinge.rotation[axis] = t === 1 ? target : from + (target - from) * t * t * (3 - 2 * t);
            if (t < 1) return;
        }
        observable.remove(motion.observer);
        motions.delete(hinge);
    });
    motions.set(hinge, motion);
}
