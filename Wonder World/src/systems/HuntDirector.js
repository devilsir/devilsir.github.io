// Sentidos e coordenação dos inimigos. Regras puras, sem o motor 3D.

// Quanto um inimigo percebe o jogador com os olhos, de 0 a 1 por segundo.
// Tocha acesa denuncia de longe; agachar no escuro esconde; de costas quase não se vê.
export function sightRate({ distance, facing, reach = 14, crouching = false, moving = false, torch = false }) {
    const range = reach * (torch ? 1.25 : 1) * (crouching ? 0.62 : 1);
    if (distance >= range) return 0;
    const cone = facing > 0.35 ? 1 : facing > -0.1 ? 0.4 : distance < 2 ? 0.55 : 0;
    const near = 1 - distance / range;
    return cone * (0.35 + near * near * 4.2) * (moving ? 1.2 : 0.85);
}

// Passos: correr se ouve longe, agachar quase não se ouve, parede abafa.
export function hearingRange({ moving, sprinting, crouching }) {
    if (!moving) return 0;
    return sprinting ? 13 : crouching ? 1.6 : 5.5;
}

// O calor vem da frente da chama. Atrás do jogador só protege quem está colado nele.
export function flameHeat(distance, facing, reach) {
    if (distance >= reach) return 0;
    const near = 1 - distance / reach;
    const cone = Math.min(1, Math.max(0, (facing - 0.42) / 0.33));
    const halo = Math.max(0, 1 - distance / 1.9) * 0.55;
    return Math.min(1, Math.max(halo, cone * (0.35 + near * 1.1)));
}

// Sorteio com memória: o golpe que acabou de sair quase não se repete, então o combate
// varia sem ficar imprevisível a ponto de ser injusto.
export function pickAttack(weights, recent = [], random = Math.random) {
    const pool = Object.entries(weights).filter(([, weight]) => weight > 0)
        .map(([name, weight]) => [name, weight * (recent[0] === name ? 0.12 : recent[1] === name ? 0.6 : 1)]);
    let roll = random() * pool.reduce((sum, [, weight]) => sum + weight, 0);
    for (const [name, weight] of pool) if ((roll -= weight) <= 0) return name;
    return pool.at(-1)?.[0] ?? null;
}

// Onde o alvo deve estar quando o inimigo chegar, sem exagerar na adivinhação.
export function interceptPoint(from, target, velocity, speed, limit = 1.1) {
    const time = Math.min(limit, Math.hypot(target.x - from.x, target.z - from.z) / Math.max(0.5, speed));
    return { x: target.x + velocity.x * time, z: target.z + velocity.z * time };
}

/**
 * Decide quem ataca e por onde cada um chega. Sem isto os inimigos fazem fila no mesmo
 * lado e saltam juntos; com isto um ataca, os outros cercam e esperam a vez.
 */
export class HuntDirector {
    members = new Set();
    attacker = null;
    pause = 0;

    constructor({ gap = 0.7, turn = 2.6 } = {}) {
        this.gap = gap;
        this.turn = turn;
        this.held = 0;
    }

    join(actor) { this.members.add(actor); }

    leave(actor) {
        this.members.delete(actor);
        if (this.attacker === actor) this.release(actor);
    }

    update(dt) {
        this.pause = Math.max(0, this.pause - dt);
        if (this.attacker && (this.held += dt) > this.turn) this.release(this.attacker);
    }

    request(actor) {
        if (this.attacker === actor) return true;
        if (this.attacker || this.pause > 0) return false;
        this.attacker = actor;
        this.held = 0;
        return true;
    }

    release(actor) {
        if (this.attacker !== actor) return;
        this.attacker = null;
        this.pause = this.gap;
    }

    // Ângulo de aproximação em volta do jogador, em radianos a partir da frente dele.
    // O primeiro vem pela frente; os demais abrem pelos flancos, cada um pelo lado em que já está.
    approachAngle(actor, bearing) {
        const order = [...this.members].sort((a, b) => a.huntDistance - b.huntDistance);
        const place = order.indexOf(actor);
        if (place <= 0 || order.length < 2) return bearing;
        const side = Math.sin(bearing) >= 0 ? 1 : -1;
        const spread = Math.min(2.5, 1.05 + 0.5 * Math.floor((place - 1) / 2));
        return side * Math.max(Math.abs(bearing), spread);
    }
}
