// Pose de membros: dado onde a pata deve pisar, encontra os ângulos do ombro e do cotovelo.
// Assim o pé fica plantado no chão enquanto o corpo passa por cima dele.

// O membro em repouso pende para baixo (-y). `sign` escolhe o lado da dobra:
// +1 leva o antebraço para -z e -1 leva a canela para +z.
export function solveLimb(dx, dy, dz, upper, lower, sign = 1) {
    const reach = Math.hypot(dx, dy, dz) || 1e-6;
    const length = Math.min(upper + lower - 1e-4, Math.max(Math.abs(upper - lower) + 1e-3, reach));
    const scale = length / reach;
    const x = dx * scale, y = dy * scale, z = dz * scale;
    const cosine = (length * length - upper * upper - lower * lower) / (2 * upper * lower);
    const bend = sign * Math.acos(Math.min(1, Math.max(-1, cosine)));
    const alongY = -upper - lower * Math.cos(bend), alongZ = -lower * Math.sin(bend);
    const roll = Math.asin(Math.min(1, Math.max(-1, x / Math.max(1e-6, -alongY))));
    const pitch = Math.atan2(z, y) - Math.atan2(alongZ, alongY * Math.cos(roll));
    return { pitch: Math.atan2(Math.sin(pitch), Math.cos(pitch)), roll, bend };
}

// Ciclo do passo. Na fase de apoio a pata recua na mesma velocidade do corpo; na de
// balanço ela sobe e volta para a frente. Devolve o avanço (-1..1) e a altura (0..1).
export function stepCycle(phase, stance = 0.62) {
    const p = phase - Math.floor(phase);
    if (p < stance) return { reach: 1 - 2 * p / stance, lift: 0 };
    const t = (p - stance) / (1 - stance), smooth = t * t * (3 - 2 * t);
    return { reach: -1 + 2 * smooth, lift: Math.sin(t * Math.PI) };
}

// Quanto o ciclo avança para cada metro percorrido, para a pata não deslizar.
export const cyclePerMeter = (stride, stance = 0.62) => stance / Math.max(0.05, 2 * stride);

export class LimbRig {
    // limb: { upper, lower } com `lower` pendurado a `length * bendAt` do ombro.
    constructor({ upper, lower, length }, sign, rest) {
        this.upper = upper;
        this.lower = lower;
        this.a = -lower.position.y;
        this.b = length - this.a;
        this.sign = sign;
        this.rest = rest;
        this.pitch = this.roll = this.bend = 0;
        this.fresh = true;
    }

    // Alvo no mesmo espaço em que o ombro está posicionado. `blend` suaviza a transição.
    reach(x, y, z, blend = 1) {
        const { position } = this.upper;
        this.apply(solveLimb(x - position.x, y - position.y, z - position.z, this.a, this.b, this.sign), blend);
    }

    apply({ pitch, roll, bend }, blend = 1) {
        const k = this.fresh ? 1 : blend;
        this.fresh = false;
        this.pitch += Math.atan2(Math.sin(pitch - this.pitch), Math.cos(pitch - this.pitch)) * k;
        this.roll += (roll - this.roll) * k;
        this.bend += (bend - this.bend) * k;
        this.upper.rotation.set(this.pitch, 0, this.roll);
        this.lower.rotation.x = this.bend;
    }
}
