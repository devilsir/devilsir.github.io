import {
    WIDTH, HEIGHT, ramp, ease, brushWipe, floatingGrain, rain,
    lightWash, projectorBeam, fourthShadow, roadMist
} from "./OpeningInk.js";

const backgrounds = {
    convite: new URL("../../assets/opening/painted/convite.webp", import.meta.url).href,
    projecao: new URL("../../assets/opening/painted/projecao.webp", import.meta.url).href,
    body: new URL("../../assets/opening/painted/body.webp", import.meta.url).href,
    fechamento: new URL("../../assets/opening/painted/fechamento.webp", import.meta.url).href,
    fita: new URL("../../assets/opening/painted/fita.webp", import.meta.url).href,
    monitor: new URL("../../assets/opening/painted/monitor.webp", import.meta.url).href,
    quadro: new URL("../../assets/opening/painted/quadro.webp", import.meta.url).href,
    arquivo: new URL("../../assets/opening/painted/arquivo.webp", import.meta.url).href,
    pista: new URL("../../assets/opening/painted/pista.webp", import.meta.url).href,
    estrada: new URL("../../assets/opening/painted/estrada.webp", import.meta.url).href,
    rota17: new URL("../../assets/opening/painted/rota17.webp", import.meta.url).href,
    ficha: new URL("../../assets/opening/painted/ficha.webp", import.meta.url).href
};
const poses = new URL("../../assets/opening/painted/body-poses.webp", import.meta.url).href;
// The held drawings change only at the marks of the wave and bow.
const salute = [[5090, 3], [3580, 0], [3350, 1], [3010, 2], [2810, 1], [2570, 2], [2390, 1], [0, 0]];
const ink = "#0c0a08";
const transitions = {
    convite: { time: 1500, kind: "ink" },
    projecao: { time: 880, kind: "ink" },
    fechamento: { time: 940, kind: "ink" },
    monitor: { time: 540, kind: "dissolve" },
    arquivo: { time: 1100, kind: "paper" },
    pista: { time: 900, kind: "paper" },
    rota17: { time: 960, kind: "dissolve" }
};

function loaded(image) {
    return image.complete && image.naturalWidth > 0;
}

function loadImage(url, priority = "auto") {
    const image = new Image();
    image.fetchPriority = priority;
    image.decoding = "async";
    image.src = url;
    return image;
}

function wash(ctx, color, opacity) {
    ctx.fillStyle = color;
    ctx.globalAlpha = opacity;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.globalAlpha = 1;
}

function paintBackground(ctx, image) {
    if (loaded(image)) ctx.drawImage(image, 0, 0, WIDTH, HEIGHT);
    else wash(ctx, ink, 1);
}

function camera(ctx, cue, time) {
    // Some shots lock the camera. Others begin with a hold and move only after the action starts.
    if (cue === "convite") {
        const move = ease(time, 2200, 9000);
        ctx.translate(-12 - 40 * move, -4 - 21 * move);
        ctx.scale(1.035 + .068 * move, 1.035 + .068 * move);
    } else if (cue === "fechamento") {
        const move = ease(time, 1250, 9800);
        ctx.translate(-4 - 46 * move, -12 * move);
        ctx.scale(1.015 + .052 * move, 1.015 + .052 * move);
    } else if (cue === "quadro") {
        const move = ease(time, 4370, 5370);
        ctx.translate(-56 * move, -32 * move);
        ctx.scale(1 + .09 * move, 1 + .09 * move);
    } else if (cue === "estrada") {
        const move = ease(time, 2000, 10100);
        const lurch = ease(time, 4790, 5920);
        ctx.translate(-30 - 85 * move + 13 * lurch, -16 - 58 * move);
        ctx.scale(1.07 + .19 * move, 1.07 + .19 * move);
    } else if (cue === "rota17" || cue === "chegada") {
        const move = cue === "chegada" ? 1 : ease(time, 3600, 8700);
        ctx.translate(-10 - 43 * move, -6 - 29 * move);
        ctx.scale(1.035 + .078 * move, 1.035 + .078 * move);
    }
}

function paintProjection(ctx, image, time) {
    const seconds = time / 1000;
    const lamp = ease(time, 160, 1300) * (1 - ease(time, 9930, 10800));
    if (loaded(image) && lamp) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(364, 76);
        ctx.lineTo(811, 30);
        ctx.lineTo(828, 386);
        ctx.lineTo(363, 386);
        ctx.closePath();
        ctx.clip();
        ctx.globalCompositeOperation = "multiply";
        ctx.globalAlpha = lamp * .68;
        ctx.filter = "grayscale(1) sepia(.85)";
        ctx.drawImage(image, 340 - ease(time, 2100, 7600) * 22, 23, 507, 371);
        ctx.restore();
    }
    projectorBeam(ctx, lamp * (.36 + Math.sin(seconds * 4.7) * .045));
    floatingGrain(ctx, seconds, lamp * .55);
}

function paintMascot(ctx, image, time, calm) {
    const pose = calm ? 0 : salute.find(([start]) => time >= start)[1];
    const seconds = time / 1000;
    const entrance = calm ? 1 : ease(time, 110, 1120);
    if (!calm) {
        lightWash(ctx, 480, 226, 345, "#f8d395", .19 + .13 * Math.sin(seconds * 1.2));
        floatingGrain(ctx, seconds, .22);
    }
    ctx.save();
    ctx.translate(480, 451);
    ctx.globalAlpha = entrance;
    ctx.save();
    ctx.scale(1, .12);
    const contact = ctx.createRadialGradient(0, 8, 18, 0, 8, 131);
    contact.addColorStop(0, "#2617079f");
    contact.addColorStop(.75, "#26170774");
    contact.addColorStop(1, "#26170700");
    ctx.fillStyle = contact;
    ctx.beginPath();
    ctx.arc(0, 8, 131, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (loaded(image)) {
        const bow = calm ? 0 : ease(time, 4770, 5350);
        ctx.rotate((Math.sin(entrance * Math.PI) * -.021) + bow * .016);
        const size = 341 - bow * 9;
        ctx.drawImage(image, pose * 320, 0, 320, 320, -size / 2, -size * .975 + 13 * (1 - entrance), size, size);
    }
    ctx.restore();
}

function spinReel(ctx, image, x, y, radius, flatten, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, flatten);
    const aperture = new Path2D();
    aperture.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.clip(aperture);
    ctx.rotate(angle);
    ctx.scale(1, 1 / flatten);
    ctx.drawImage(image, -x, -y, WIDTH, HEIGHT);
    ctx.restore();
}

function paintDeck(ctx, image, time) {
    const turn = ease(time, 1700, 3290) * .8 + ramp(time, 3300, 5900) * 1.5 + ease(time, 5900, 7550) * .45;
    if (turn && loaded(image)) {
        spinReel(ctx, image, 330, 280, 84, .91, turn);
        spinReel(ctx, image, 698, 194, 77, .94, turn * 1.13);
    }
}

function paintMonitor(ctx, time) {
    const running = ease(time, 2340, 2750) * (1 - ease(time, 8790, 9580));
    if (!running) return;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(80, 43, 410, 326, [74, 59]);
    ctx.clip();
    const y = 8 + (time / 5.4) % 460;
    ctx.fillStyle = "#e6e4b7";
    ctx.globalAlpha = running * .46;
    ctx.fillRect(78, y, 423, 2);
    ctx.globalAlpha = running * .13;
    ctx.fillRect(78, y + 3, 423, 11);
    ctx.restore();
    lightWash(ctx, 469, 423, 22, "#ee6c2a", running * .63);
}

function paintRoute(ctx, time) {
    const progress = ease(time, 2180, 6710);
    if (!progress) return;
    const route = new Path2D("M28 534 C74 462 122 455 163 432 C226 394 206 370 241 344 C287 314 313 356 368 356 C420 356 479 344 499 326 C533 296 505 271 535 250 C563 233 603 245 623 223 C638 208 638 182 672 163 C700 150 720 142 748 139");
    ctx.save();
    ctx.lineWidth = 5;
    ctx.strokeStyle = "#7c281e";
    ctx.globalAlpha = .76;
    ctx.lineCap = "round";
    ctx.setLineDash([900, 900]);
    ctx.lineDashOffset = 900 * (1 - progress);
    ctx.stroke(route);
    ctx.restore();
}

function windshield(ctx, time) {
    ctx.fillStyle = "#100e0df1";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(78, 0);
    ctx.quadraticCurveTo(31, 167, 40, 397);
    ctx.quadraticCurveTo(430, 475, 914, 420);
    ctx.lineTo(919, 140);
    ctx.lineTo(878, 0);
    ctx.lineTo(960, 0);
    ctx.lineTo(960, 540);
    ctx.lineTo(0, 540);
    ctx.closePath();
    ctx.fill();
    const sweep = ease(time, 670, 1380) * (1 - ease(time, 1410, 2190));
    if (!sweep) return;
    ctx.save();
    ctx.translate(593, 486);
    ctx.rotate(-1.85 + sweep * 1.47);
    ctx.fill(new Path2D("M3 4 L-227 -37 L-286 -50 L-267 -55 L-62 -29 L5 -5 Z"));
    ctx.restore();
}

export function createOpeningArtwork(canvas) {
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return { ready: Promise.resolve(), paint() {}, clear() {} };
    const images = Object.fromEntries(Object.entries(backgrounds).map(([cue, url], index) =>
        [cue, loadImage(url, index < 3 ? "high" : "auto")]));
    const mascot = loadImage(poses);
    ctx.setTransform(canvas.width / WIDTH, 0, 0, canvas.height / HEIGHT, 0, 0);
    const clear = () => wash(ctx, ink, 1);
    clear();
    const ready = new Promise((resolve) => {
        const first = images.convite;
        const timer = setTimeout(resolve, 2500);
        first.decode().catch(() => {}).finally(() => { clearTimeout(timer); resolve(); });
    });
    let lastFrame;

    function tableau(cue, time, duration, calm) {
        const image = images[cue === "chegada" ? "rota17" : cue];
        const seconds = time / 1000;
        ctx.save();
        if (!calm) camera(ctx, cue, time);
        paintBackground(ctx, image);
        if (cue === "projecao") paintProjection(ctx, images.convite, calm ? 5000 : time);
        if (cue === "body") paintMascot(ctx, mascot, time, calm);
        if (!calm) {
            switch (cue) {
                case "convite": floatingGrain(ctx, seconds, ease(time, 1300, 3300) * .36, 34); break;
                case "fechamento":
                    wash(ctx, "#0f1516", ease(time, 3900, 7730) * .56);
                    roadMist(ctx, seconds * .61, .73); break;
                case "fita": paintDeck(ctx, image, time); break;
                case "monitor": paintMonitor(ctx, time); break;
                case "quadro": fourthShadow(ctx, time); break;
                case "pista": paintRoute(ctx, time); break;
                case "estrada":
                    roadMist(ctx, seconds, .38);
                    rain(ctx, seconds, .76, true); break;
                case "rota17": roadMist(ctx, seconds, .32); rain(ctx, seconds, .52, false); break;
                case "chegada": rain(ctx, seconds, .41, false); break;
            }
        } else if (cue === "quadro") {
            fourthShadow(ctx, 5300);
        }
        ctx.restore();
        if (cue === "chegada") {
            windshield(ctx, calm ? 0 : time);
            wash(ctx, ink, calm ? 0 : ease(time, duration - 1710, duration) * .94);
        } else if (cue === "convite") {
            const cover = calm ? 0 : (1 - ease(time, 1650, 2850)) * .58;
            wash(ctx, ink, cover);
        }
    }

    function paint(cue, time, duration, previous, previousDuration, calm) {
        const transition = transitions[cue];
        const entering = !calm && transition && time < transition.time;
        const still = !entering && (calm || cue === "arquivo" || cue === "ficha");
        const bucket = still ? 0 : Math.floor(time / (1000 / 30));
        const key = cue + ":" + bucket + ":" + calm;
        const image = images[cue === "chegada" ? "rota17" : cue];
        if (key === lastFrame) return;
        // Keep trying if a static shot's artwork is still loading.
        if (loaded(image) && (cue !== "body" || loaded(mascot))) lastFrame = key;

        if (!entering) {
            tableau(cue, time, duration, calm);
        } else {
            if (previous) tableau(previous, previousDuration, previousDuration, false);
            else clear();
            const progress = ease(time, 0, transition.time);
            if (transition.kind === "dissolve") {
                ctx.save();
                // Composite the new plate only; its moving details enter at full opacity after the dissolve.
                camera(ctx, cue, time);
                ctx.globalAlpha = progress;
                if (loaded(image)) ctx.drawImage(image, 0, 0, WIDTH, HEIGHT);
                ctx.restore();
            } else {
                brushWipe(ctx, progress, transition.kind === "paper", () => tableau(cue, time, duration, false));
            }
        }
    }
    return { ready, paint, clear };
}
