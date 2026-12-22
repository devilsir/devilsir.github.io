// Horizontal steering only. The caller still checks the actual displacement
// against collisions at body width, including moving doors.
export function steerAround(actor, desired, clear, side = 1) {
    if (clear(desired)) {
        actor.detourSide = 0;
        return desired;
    }
    const first = actor.detourSide || side;
    for (const angle of [Math.PI / 4, Math.PI / 2, Math.PI * .72]) {
        for (const sign of [first, -first]) {
            const c = Math.cos(angle), s = sign * Math.sin(angle);
            const candidate = desired.clone();
            candidate.x = desired.x * c + desired.z * s;
            candidate.z = desired.z * c - desired.x * s;
            if (clear(candidate)) {
                actor.detourSide = sign;
                return candidate;
            }
        }
    }
    return desired;
}

// Reject steps that would stack bodies, but allow already crowded actors to separate.
export function wouldCrowd(position, delta, other, spacing) {
    const x = position.x - other.x, z = position.z - other.z;
    if (Math.abs(x) > spacing + Math.abs(delta.x) || Math.abs(z) > spacing + Math.abs(delta.z)) return false;
    const next = (x + delta.x) ** 2 + (z + delta.z) ** 2;
    return next < spacing * spacing && next < x * x + z * z;
}

export function canInspectLocker(actor, approach, blocked) {
    return Boolean(approach && Math.hypot(actor.x - approach.x, actor.z - approach.z) < 3.4
        && Math.abs(actor.y - approach.y) < 1.8 && !blocked(actor, approach));
}

export function bridgeHeight(z) {
    const ramp = Math.min(1, (z - 1927) / (1940.9 - 1927), (2008 - z) / (2008 - 1991.3));
    return Math.max(0, ramp) * 8.225;
}

const generatorDoors = [[-1,798], [1,830], [-1,866], [1,904]];

// A diagonal to a sound in a side room would hit the wall beside the opening.
// Lead Jesse to the aisle, then through the centre of the connecting corridor.
export function maintenanceWaypoint(from, to) {
    const branch = point => generatorDoors.find(([side, z]) =>
        point.x * side > 3 && Math.abs(point.z - z) < 15.5);
    const current = branch(from), target = branch(to);
    if (current === target) return null;
    if (current) {
        const [side,z] = current;
        if (side * from.x > 9.8 && Math.abs(from.z - z) > 1.5) return {x:side*11, z};
        return {x:side*1.7, z};
    }
    const [side,z] = target;
    if (Math.abs(from.z - z) > 1.5) return {x:side*1.7, z};
    return {x:side*11, z};
}
