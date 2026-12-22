export const workshops = {
    hands: { name: "Mãos", target: [1, 3, 2, 0] },
    eyes: { name: "Olhos", target: [1, 2, 3] },
    heart: { name: "Coração", target: [2, 1, 3] },
    feet: { name: "Pés", target: [0, 2, 1, 3] }
};

export function turnHand(angles, index) {
    const turn = i => { angles[i] = (angles[i] + 1) % 4; };
    turn(index);
    if (index === 0 || index === 3) turn(index === 0 ? 1 : 2);
}

export function matches(id, readings) {
    return workshops[id].target.every((value, i) => readings[i] === value);
}

export function beatWindow(extended) {
    return extended ? [400, 1650] : [520, 1150];
}

export function recordBeat(pulses, now, extended) {
    const [min, max] = beatWindow(extended);
    const elapsed = now - pulses.at(-1);
    if (elapsed < min) return "early";
    if (elapsed > max) pulses.length = 0;
    pulses.push(now);
    return pulses.length === 3 ? "done" : elapsed > max ? "late" : "next";
}

export function stepSequence(round) {
    const pattern = workshops.feet.target;
    return round === 0 ? pattern : [...pattern].reverse();
}
