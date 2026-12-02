// The marks use the same 960 × 540 coordinate space as the painted backgrounds.
export const WIDTH = 960;
export const HEIGHT = 540;

export function ramp(value, from, to) {
    return Math.max(0, Math.min(1, (value - from) / (to - from)));
}

export function ease(value, from, to) {
    const amount = ramp(value, from, to);
    return amount * amount * (3 - 2 * amount);
}

function makeMarks(count, seed) {
    const random = () => {
        seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
        return seed / 4294967296;
    };
    return Array.from({ length: count }, () => [random(), random(), random(), random()]);
}

const grains = makeMarks(76, 503);
const bristles = makeMarks(35, 117);
const droplets = makeMarks(112, 904);
const brushEdge = [[-40, -21], [0, 17], [35, 44], [59, -6], [93, 30], [132, -33],
    [163, 3], [195, -29], [248, 29], [272, -15], [298, -35], [334, 5],
    [373, 41], [419, -9], [439, 12], [480, 38], [517, -46], [580, 12]];

function brush(ctx, color, x, y, length, weight, tilt) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + length * .32, y - weight * .61 + tilt * .32);
    ctx.lineTo(x + length * .86, y - weight * .28 + tilt * .86);
    ctx.lineTo(x + length, y + tilt);
    ctx.lineTo(x + length * .67, y + weight * .36 + tilt * .67);
    ctx.lineTo(x + length * .24, y + weight * .38 + tilt * .24);
    ctx.fill();
}

export function brushWipe(ctx, progress, paper, paint) {
    const edge = -210 + (WIDTH + 430) * progress;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-20, -40);
    for (const [y, roughness] of brushEdge) ctx.lineTo(edge + roughness + (y - 260) * .33, y);
    ctx.lineTo(-20, HEIGHT + 40);
    ctx.closePath();
    ctx.clip();
    paint();
    ctx.restore();

    const color = paper ? "#c0a37b" : "#100c08";
    for (const [position, drift, length, thickness] of bristles) {
        const y = position * HEIGHT;
        ctx.globalAlpha = .27 + thickness * .47;
        brush(ctx, color, edge + (y - 260) * .33 - 65 + drift * 128, y,
            16 + length * 124, .6 + thickness * 9, (drift - .83) * 19);
    }
    ctx.globalAlpha = 1;
}

export function floatingGrain(ctx, seconds, level, count = grains.length) {
    if (!level) return;
    for (let i = 0; i < count; i++) {
        const [width, height, speed, size] = grains[i];
        const x = ((width * WIDTH + seconds * (6 + speed * 14)) % WIDTH);
        const y = ((height * HEIGHT + HEIGHT - (seconds * (4 + size * 10)) % HEIGHT) % HEIGHT);
        const radius = .8 + size * 2.6;
        ctx.globalAlpha = level * (.25 + speed * .68);
        brush(ctx, i % 5 ? "#e5c88f" : "#43352b", x, y, radius * 1.6, radius, -radius);
    }
    ctx.globalAlpha = 1;
}

export function rain(ctx, seconds, level, near) {
    ctx.strokeStyle = near ? "#b3c3bc" : "#d2d0b8";
    ctx.lineCap = "square";
    for (const [width, height, speed, size] of droplets) {
        const travel = seconds * (near ? 1.5 : .78) * (.65 + speed * .58);
        const x = ((width + 1 - travel * .15 % 1) % 1) * (WIDTH + 120) - 45;
        const y = ((height + travel) % 1) * (HEIGHT + 125) - 75;
        const length = (near ? 24 : 6) + size * (near ? 79 : 38);
        ctx.globalAlpha = level * (.15 + speed * .55);
        ctx.lineWidth = (near ? 1.6 : .65) + speed * .96;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - length * .37, y + length);
        ctx.stroke();
    }
    ctx.globalAlpha = 1;
}

export function lightWash(ctx, x, y, radius, color, amount) {
    if (!amount) return;
    const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
    glow.addColorStop(0, color);
    glow.addColorStop(1, "transparent");
    ctx.fillStyle = glow;
    ctx.globalAlpha = amount;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.globalAlpha = 1;
}

export function projectorBeam(ctx, amount) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(178, 241);
    ctx.lineTo(670, 98);
    ctx.lineTo(799, 340);
    ctx.lineTo(177, 262);
    ctx.closePath();
    ctx.clip();
    lightWash(ctx, 375, 248, 545, "#f2c47d", amount);
    ctx.restore();
}

const shadowOutline = "M0 0 C23 21 53 38 59 58 C73 89 137 95 152 144 C176 153 186 128 173 106 C218 125 193 176 220 187 C255 209 279 219 323 222 C348 225 378 215 388 194 C402 162 368 141 339 161 C321 173 331 189 347 189 C323 208 298 196 309 173 C320 146 359 129 393 147 C429 168 438 202 413 226 C391 249 352 252 343 265 C388 266 427 239 456 240 C490 237 502 264 523 260 C541 248 556 256 569 269 C539 258 533 289 508 291 C476 300 484 276 457 283 C393 302 403 331 328 318 C266 308 201 282 167 239 C133 190 124 176 100 151 C81 136 47 118 48 91 C42 58 16 39 0 0 Z";
const tendrilOutline = "M4 0 C12 38 63 39 64 84 C64 110 43 130 72 137 C103 147 119 121 99 114 C124 101 142 131 119 153 C80 182 38 156 42 127 C46 100 60 82 34 53 C18 36 5 25 4 0 Z";

let shadow;
let tendril;

export function fourthShadow(ctx, time) {
    const reach = ease(time, 2200, 4570);
    if (!reach) return;
    shadow ??= new Path2D(shadowOutline);
    tendril ??= new Path2D(tendrilOutline);
    const recoil = ease(time, 5820, 6640);
    ctx.save();
    ctx.translate(532, 274);
    ctx.transform((.08 + reach * .69) * (1 - recoil * .08), 0, -.10,
        (.10 + reach * .64) * (1 - recoil * .19), 0, 0);
    ctx.fillStyle = "#30231a";
    ctx.globalCompositeOperation = "multiply";
    ctx.globalAlpha = .83;
    ctx.fill(shadow);
    ctx.save();
    ctx.clip(shadow);
    ctx.globalCompositeOperation = "source-over";
    for (const [x, y, length, thickness] of grains) {
        ctx.globalAlpha = .10 + thickness * .18;
        brush(ctx, "#8f7354", x * 572, y * 324, 3 + length * 41, thickness * 3.7, y * 12);
    }
    ctx.restore();
    ctx.translate(123, 126);
    ctx.rotate(-.60 + ease(time, 4370, 5300) * .20);
    ctx.scale(reach * .68, reach * .82);
    ctx.fill(tendril);
    ctx.restore();
    const drift = ease(time, 3300, 4200) * (1 - ease(time, 5400, 6400));
    for (const [x, y, speed, size] of bristles) {
        ctx.globalAlpha = drift * size * .66;
        brush(ctx, "#23160c", 537 + x * 395 * reach, 280 + y * 213 * reach, 2 + size * 15, 1 + speed * 5, -size * 6);
    }
    ctx.globalAlpha = 1;
}

export function roadMist(ctx, time, level) {
    for (const [y, drift, length, thickness] of bristles) {
        const x = ((drift * 1300 + time * (28 + y * 29)) % 1300) - 235;
        ctx.globalAlpha = level * (1 - y) * .27;
        brush(ctx, "#a3aca1", x, 328 + y * 132, 35 + length * 190, 1 + thickness * 9, (drift - .5) * 15);
    }
    ctx.globalAlpha = 1;
}
