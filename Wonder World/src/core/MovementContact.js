export const FOOT_PROBE_OFFSET = 0.42;

export function groundInReach(distance, normal, radii) {
    if (normal.y < 0.55) return false;
    const clearance = Math.hypot(radii.x * normal.x, radii.y * normal.y, radii.z * normal.z) / normal.y;
    return distance <= FOOT_PROBE_OFFSET + 0.015 + clearance - radii.y;
}

export function blockedHeadOn(stepX, stepZ, dx, dz) {
    const attempted = Math.hypot(stepX, stepZ);
    if (attempted < 1e-6 || Math.hypot(dx, dz) >= 0.005) return false;
    // Resolve motion along and across the intended heading. Retain even slow
    // walking and wall slides, suppress only the collision skin bouncing back.
    const progress = (dx * stepX + dz * stepZ) / attempted;
    const sideways = (dx * stepZ - dz * stepX) / attempted;
    return progress < attempted * 0.25 && Math.abs(sideways) < 0.0004;
}
