/* Registered module: cooking-game */
(function(initialize) {
  if (window.VoicesModules) window.VoicesModules.define("cooking-game", initialize);
  else if (window.VOICES_MODULE_MODE) throw new Error("Module loader is missing");
  else initialize();
})(function() {
  (function() {
    "use strict";
    const V = window.V, P = V.Playground, D = V.CookingData, A = V.CookingArt, ID = D.id, clamp = V.clamp, esc = V.escape;
    const heatKinds = new Set(["fry", "simmer", "steam", "bake"]);
    const seasonSpots = [{ x: 376, y: 264 }, { x: 480, y: 228 }, { x: 584, y: 276 }];
    const instructions = {
      scale: "Deslize da cauda (esquerda) para a cabe\xE7a (direita) para soltar as escamas. Teclado: D ou \u2192.",
      cut: "Deslize a faca para baixo sobre a linha dourada. Teclado: S ou \u2193 executa cada corte.",
      grate: "Fa\xE7a movimentos verticais alternados para ralar. Teclado: alterne W/S ou \u2191/\u2193.",
      peel: "Deslize para cima e para baixo para descascar a banana-da-terra. Teclado: alterne W/S ou \u2191/\u2193.",
      wash: "Esfregue em c\xEDrculos suaves na bacia. Teclado: repita W, D, S, A ou \u2191, \u2192, \u2193, \u2190.",
      grind: "Gire o pil\xE3o em c\xEDrculos para triturar bem. Teclado: repita W, D, S, A ou \u2191, \u2192, \u2193, \u2190.",
      stir: "Mexa em c\xEDrculos acompanhando o anel dourado. Teclado: repita W, D, S, A ou \u2191, \u2192, \u2193, \u2190.",
      knead: "Empurre e puxe a massa alternadamente. Teclado: alterne W/S ou \u2191/\u2193.",
      fold: "Arraste o canto dourado da folha at\xE9 o centro. Teclado: W, D, S, A na ordem indicada.",
      layer: "Arraste cada ingrediente para a panela (ou toque no cart\xE3o e na panela). Teclado: A/D e E.",
      shape: "Arraste cada por\xE7\xE3o para a bancada (ou toque no cart\xE3o e na bancada). Teclado: A/D e E.",
      season: "Toque ou passe sobre as tr\xEAs marcas douradas para temperar por igual. Teclado: A/D e E.",
      plate: "Arraste cada por\xE7\xE3o ao contorno dourado do prato (ou toque na bandeja e no prato). Teclado: A/D e E.",
      pour: "Segure sobre a tigela para despejar e solte na faixa verde. Teclado: E inicia e E para.",
      fry: "Arraste a barra de fogo ou segure A/D (\u2190/\u2192) na faixa verde. Quando aparecer VIRAR, toque na panela ou pressione E.",
      simmer: "Arraste a barra de fogo ou segure A/D (\u2190/\u2192) para manter a chama na faixa verde.",
      steam: "Arraste a barra de vapor ou segure A/D (\u2190/\u2192) na faixa verde at\xE9 cozinhar.",
      bake: "Arraste o controle do forno ou segure A/D (\u2190/\u2192) na faixa verde at\xE9 dourar."
    };
    const tutorial = [
      D.step("Cortar a cebola", "cut", "prep", 1, 1, 3),
      D.step("Mexer a massa", "stir", "batter", 0, 1, 3, { visual: "bean-batter" }),
      D.step("Medir o leite de coco", "pour", "batter", 3, 2, 2, { visual: "moqueca-pour", liquid: "#f7f0dc" }),
      D.step("Regular o fogo", "simmer", "heat", 3, 1, 3, { visual: "chakalaka-simmer" }),
      D.step("Montar o prato", "plate", "dishes", 0, 0, 0, { dish: 0 })
    ];
    const tutorialEvents = ["cook-cut", "cook-stir", "cook-pour", "cook-heat", "cook-plate"];
    function stepInstruction(stepOrKind) {
      const kind = typeof stepOrKind === "string" ? stepOrKind : stepOrKind?.kind;
      const visual = typeof stepOrKind === "object" ? stepOrKind?.visual : null;
      const key = visual === "plantain-peel" ? "peel" : kind;
      if (!V.DuoChallenges.isChild) return instructions[key] || instructions[kind] || "";
      const right = +new URLSearchParams(location.search).get("player") === 1;
      const up = right ? "\u2191" : "W", down = right ? "\u2193" : "S", left = right ? "\u2190" : "A", east = right ? "\u2192" : "D", confirm = right ? "Enter" : "E";
      const keys = {
        scale: east + " raspa a faixa indicada.",
        cut: down + " executa um corte.",
        grate: "Alterne " + up + " e " + down + ".",
        peel: "Alterne " + up + " e " + down + ".",
        knead: "Alterne " + up + " e " + down + ".",
        wash: "Repita " + up + ", " + east + ", " + down + ", " + left + ".",
        grind: "Repita " + up + ", " + east + ", " + down + ", " + left + ".",
        stir: "Repita " + up + ", " + east + ", " + down + ", " + left + ".",
        fold: up + ", " + east + ", " + down + ", " + left + " na ordem indicada.",
        layer: left + "/" + east + " escolhe e " + confirm + " coloca.",
        shape: left + "/" + east + " escolhe e " + confirm + " modela.",
        season: left + "/" + east + " escolhe e " + confirm + " tempera.",
        plate: left + "/" + east + " escolhe e " + confirm + " serve.",
        pour: confirm + " inicia e " + confirm + " para o fluxo."
      };
      if (heatKinds.has(kind)) return "Mantenha o marcador na faixa verde com " + left + "/" + east + " ou arrastando a barra. " + (kind === "fry" ? "Quando aparecer VIRAR, use " + confirm + " ou toque na panela." : "A comida muda conforme cozinha.");
      const base = instructions[key] || instructions[kind] || "";
      const pointer = base.split("Teclado:")[0].trim();
      return pointer + " Teclado: " + (keys[key] || keys[kind] || "");
    }

    function playNoise(ctx, dest, duration, filterType, freq, vol, q = 1.4) {
      const len = Math.max(1, Math.floor(ctx.sampleRate * duration));
      const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.5);
      const src = ctx.createBufferSource();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      src.buffer = buffer;
      filter.type = filterType;
      filter.frequency.setValueAtTime(freq, ctx.currentTime);
      filter.Q.value = q;
      gain.gain.setValueAtTime(vol, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0005, ctx.currentTime + duration);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(dest);
      src.start();
    }

    function playTone(ctx, dest, f0, f1, duration, type = "sine", vol = 0.16, delay = 0) {
      const at = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f0, at);
      if (f1 !== f0) osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), at + duration);
      gain.gain.setValueAtTime(0.0005, at);
      gain.gain.linearRampToValueAtTime(vol, at + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0005, at + duration);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(at);
      osc.stop(at + duration + 0.02);
    }

    const K = V.Cooking = {
      instruction: stepInstruction,
      seasonSpots,
      sfx(kind, value = 0.5) {
        const A2 = V.Audio;
        if (!A2?.ctx || !A2.unlocked || V.settings?.muted || document.hidden) return;
        const ctx = A2.ctx, dest = A2.sfxGain;
        if (!dest) return;
        try {
          if (kind === "cut") {
            playNoise(ctx, dest, 0.065, "bandpass", 1350, 0.28, 1.6);
            playTone(ctx, dest, 210, 92, 0.08, "triangle", 0.22);
          } else if (kind === "scale") {
            playNoise(ctx, dest, 0.08, "bandpass", 3100, 0.22, 2.2);
            playTone(ctx, dest, 680, 980, 0.06, "sine", 0.1);
          } else if (kind === "wash") {
            playNoise(ctx, dest, 0.09, "bandpass", 1500, 0.14, 1.8);
            playTone(ctx, dest, 460 + value * 180, 740 + value * 140, 0.07, "sine", 0.08);
          } else if (kind === "grind") {
            playTone(ctx, dest, 155, 74, 0.09, "triangle", 0.22);
            playNoise(ctx, dest, 0.075, "lowpass", 950, 0.16, 1.2);
          } else if (kind === "stir") {
            playNoise(ctx, dest, 0.08, "bandpass", 1150, 0.12, 1.8);
            playTone(ctx, dest, 340 + value * 160, 420 + value * 180, 0.07, "sine", 0.08);
          } else if (kind === "grate" || kind === "peel") {
            playNoise(ctx, dest, 0.075, "bandpass", 2200, 0.19, 2.0);
          } else if (kind === "knead") {
            playTone(ctx, dest, 130, 68, 0.09, "sine", 0.24);
            playNoise(ctx, dest, 0.055, "lowpass", 650, 0.12, 1.0);
          } else if (kind === "fold") {
            playNoise(ctx, dest, 0.1, "highpass", 2300, 0.18, 1.2);
            playTone(ctx, dest, 320, 430, 0.07, "triangle", 0.09);
          } else if (kind === "season") {
            playNoise(ctx, dest, 0.09, "highpass", 3800, 0.15, 1.4);
            playTone(ctx, dest, 880, 1180, 0.06, "sine", 0.09, 0);
            playTone(ctx, dest, 1040, 1320, 0.06, "sine", 0.08, 0.045);
          } else if (kind === "place" || kind === "shape" || kind === "layer") {
            playTone(ctx, dest, 250, 140, 0.075, "triangle", 0.18);
            playTone(ctx, dest, 520 + value * 120, 680 + value * 140, 0.09, "sine", 0.12, 0.03);
          } else if (kind === "pourTick") {
            const f = 330 + clamp(value, 0, 1) * 440;
            playTone(ctx, dest, f, f * 1.12, 0.065, "sine", 0.1);
          } else if (kind === "flip") {
            playNoise(ctx, dest, 0.15, "bandpass", 2600, 0.22, 1.2);
            playTone(ctx, dest, 587, 880, 0.13, "triangle", 0.18, 0.02);
            playTone(ctx, dest, 880, 1046, 0.14, "sine", 0.15, 0.09);
          } else if (kind === "sizzle") {
            playNoise(ctx, dest, 0.08, "bandpass", 2900 + Math.random() * 1100, 0.07, 1.8);
          } else if (kind === "perfect") {
            playTone(ctx, dest, 659, 659, 0.11, "triangle", 0.16, 0);
            playTone(ctx, dest, 880, 880, 0.12, "triangle", 0.16, 0.06);
            playTone(ctx, dest, 1174, 1174, 0.18, "sine", 0.15, 0.12);
          } else if (kind === "stepDone") {
            playTone(ctx, dest, 523, 523, 0.12, "triangle", 0.16, 0);
            playTone(ctx, dest, 659, 659, 0.12, "triangle", 0.16, 0.065);
            playTone(ctx, dest, 784, 784, 0.18, "sine", 0.16, 0.13);
          } else if (kind === "scorch") {
            playNoise(ctx, dest, 0.18, "bandpass", 1800, 0.22, 1.1);
            playTone(ctx, dest, 220, 145, 0.18, "sawtooth", 0.12);
          }
        } catch {}
      },
      popup(r, x, y, text, color = "#fff2c6") {
        if (!r?.data) return;
        const d = r.data;
        d.popups ||= [];
        const px = clamp(x, 220, 740), py = clamp(y, 130, 390);
        for (const existing of d.popups) {
          if (Math.abs(existing.x - px) < 95 && Math.abs(existing.y - py) < 32) {
            existing.y = Math.max(118, existing.y - 32);
          }
        }
        d.popups.push({ x: px, y: py, text, color, life: 0.95, max: 0.95, vy: -30 });
        if (d.popups.length > 6) d.popups.splice(0, d.popups.length - 6);
      },
      addTrail(r, x, y, color = "#fff4cf", width = 6) {
        if (!r?.data || V.settings?.reducedMotion) return;
        const d = r.data;
        d.trail ||= [];
        d.trail.push({ x, y, color, width, life: 0.28, max: 0.28 });
        if (d.trail.length > 26) d.trail.splice(0, d.trail.length - 26);
      },
      recipe(r) {
        return D.recipes[clamp(r.data.stage || 0, 0, D.recipes.length - 1)];
      },
      steps(r) {
        return r.training ? tutorial : this.recipe(r).steps;
      },
      step(r) {
        return this.steps(r)[r.training ? r.step : r.data.step] || this.steps(r).at(-1);
      },
      reset(r) {
        const d = r.data;
        Object.assign(d, {
          progress: 0, phase: "work", transitionLeft: 0.85, t: 0, fill: 0, pouring: false,
          heat: 0.51, cooked: 0, flipped: false, overheat: 0, scorch: 0, burnHold: 0,
          angle: null, turns: 0, pattern: 0, lastDirection: -1, strokes: 0,
          selected: 0, placed: [], zones: [false, false, false, false, false, false], zoneSwipe: [0, 0, 0, 0, 0, 0],
          tool: { x: 480, y: 260 }, hover: { x: 480, y: 260, active: false },
          animation: 0, shake: 0, stroke: null, lastP: null, cutTriggered: false,
          dragMat: null, dragFold: null, dragHeat: false,
          particles: [], trail: [], popups: [], seasonSpots: [],
          sweetTime: 0, sizzleAt: 0, pourSfxAt: 0, stirSfxAt: 0, sweetPopAt: 0,
          warningUntil: 0, stepMistakes: r.mistakes || 0,
          qualitySum: 0, qualityCount: 0, quality: null, beatAt: -1, sway: 0, heatTime: 0, takenAt: null
        });
      },
      point(r) {
        const d = r.data, s = this.step(r);
        if (s.kind === "scale") {
          const n = Math.max(0, d.zones.indexOf(false));
          return { x: 335 + n % 3 * 105, y: 240 + Math.floor(n / 3) * 62 };
        }
        if (s.kind === "cut") return { x: 345 + Math.floor(d.progress * 5) * 57, y: 255 };
        if (s.kind === "fold") return V.CookingWorkshop?.foldPoint(r) || [{ x: 285, y: 180 }, { x: 675, y: 180 }, { x: 675, y: 370 }, { x: 285, y: 370 }][d.placed.length % 4];
        if (s.kind === "season") {
          const next = [0, 1, 2].find((i) => !d.placed.includes(i)) ?? 0;
          return seasonSpots[next];
        }
        return { x: 480, y: 270 };
      },
      advance(r) {
        const d = r.data;
        if (d.phase !== "done" || d.done || r.finished) return;
        if (r.training) return;
        V.Input.clear();
        P.held = { x: 0, y: 0 };
        P.drag = null;
        const stepMistakes = Math.max(0, (r.mistakes || 0) - (d.stepMistakes || 0));
        d.results.push({ step: d.step, title: this.step(r).title, mistakes: stepMistakes, points: Math.round((d.quality ?? 1) * 100) });
        if (d.step + 1 >= this.steps(r).length) {
          d.done = true;
          P.stageClear(r, d.stage);
          P.finish();
          return;
        }
        d.step++;
        this.reset(r);
        r.feedback = stepInstruction(this.step(r));
        P.controls();
        P.hud();
        P.save();
      },
      complete(r) {
        const d = r.data;
        if (d.phase !== "work") return;
        const step = this.step(r);
        const stepMistakes = Math.max(0, (r.mistakes || 0) - (d.stepMistakes || 0));
        d.progress = 1;
        d.phase = "done";
        d.transitionLeft = 0.85;
        d.pouring = false;
        d.stroke = null;
        d.dragMat = null;
        d.dragFold = null;
        d.dragHeat = false;
        if (r.training) d.platingMotion = [];
        d.quality = this.measure(r);
        this.judge?.(r);
        const grade = d.quality >= 0.92 ? "Perfeito!" : d.quality >= 0.76 ? "Muito bom!" : "Etapa pronta";
        this.sfx(d.quality >= 0.92 ? "perfect" : "stepDone");
        this.spark(r, 480, 240, "#ffe48f");
        this.popup(r, 480, 195, "\u2713 " + grade, "#aef0bc");
        P.hit(Math.round(45 + 95 * d.quality));
        P.feedback("\u2713 " + step.title + " conclu\xEDdo." + (r.training ? "" : " " + (d.step + 1 >= this.steps(r).length ? "Servindo a receita\u2026" : "Preparando a pr\xF3xima etapa\u2026")));
        if (r.training) P.event(tutorialEvents[r.step]);
        else P.controls();
        P.save();
      },
      // Every gesture is graded from 0 to 1; the step keeps the average.
      rate(r, value) {
        const d = r.data;
        d.qualitySum = (d.qualitySum || 0) + clamp(value, 0, 1);
        d.qualityCount = (d.qualityCount || 0) + 1;
      },
      measure(r) {
        const d = r.data, kind = this.step(r).kind, slips = Math.max(0, (r.mistakes || 0) - (d.stepMistakes || 0));
        let value = d.qualityCount ? d.qualitySum / d.qualityCount : 1;
        if (heatKinds.has(kind) && d.heatTime > 0) {
          const heat = clamp(0.42 + 0.72 * (d.sweetTime || 0) / d.heatTime, 0, 1);
          value = d.qualityCount ? value * 0.4 + heat * 0.6 : heat;
        }
        return clamp(value - slips * 0.12, 0.2, 1);
      },
      stars(r) {
        const list = r.data.results || [], average = list.length ? list.reduce((n, x) => n + (x.points ?? 100), 0) / list.length : 100, likes = r.data.order?.likes || [], happy = likes.every((x) => x.ok);
        return average >= 84 && happy ? 3 : average >= 62 && likes.filter((x) => x.ok).length * 2 >= likes.length ? 2 : 1;
      },
      // Too quick splashes; a steady hand keeps the mixture smooth.
      beat(r) {
        const d = r.data, gap = d.beatAt < 0 ? 0.3 : d.t - d.beatAt, fast = !r.calm && !r.training && gap < 0.11;
        d.beatAt = d.t;
        this.rate(r, fast ? 0.3 : gap > 1.2 ? 0.75 : 1);
        if (fast) this.hintMsg(r, "Mais devagar: est\xE1 espirrando!");
      },
      slice(r, x, line) {
        const d = r.data, off = Math.abs(x - line), clean = off <= 12, fair = off <= 27;
        this.rate(r, clean ? 1 : fair ? 0.78 : 0.45);
        if (clean) r.score += 10;
        d.shake = 0.13;
        this.sfx("cut");
        this.popup(r, line, 200, clean ? "Corte certeiro!" : fair ? "Bom corte" : "Saiu torto", clean ? "#aef5c0" : fair ? "#fff2a8" : "#ffc2a6");
        this.gain(r, 1 / 5, { x: line, y: 270 });
      },
      // With an order the jar and the pan show three choices instead of a single green area.
      pourZones(r) {
        return this.orderFor?.(r, "pour") ? [{ id: "little", label: "a little", from: 0.3, to: 0.48 }, { id: "some", label: "some", from: 0.53, to: 0.7 }, { id: "lots", label: "lots", from: 0.75, to: 0.92 }] : null;
      },
      doneness(r) {
        if (!this.orderFor?.(r, "done")) return null;
        const bake = this.step(r).kind === "bake";
        return { limit: 1.45, zones: [{ id: "light", label: bake ? "soft" : "light", from: 0.8, to: 0.98 }, { id: "golden", label: "golden", from: 0.98, to: 1.16 }, { id: "crispy", label: bake ? "well done" : "crispy", from: 1.16, to: 1.34 }] };
      },
      canTake(r) {
        const d = r.data, s = this.step(r);
        return d.phase === "work" && !!this.doneness(r) && d.cooked >= 0.8 && (s.kind === "bake" || d.flipped) && !(d.scorch >= 1);
      },
      take(r) {
        const d = r.data;
        if (!this.canTake(r)) return this.hintMsg(r, "Ainda n\xE3o est\xE1 no ponto. Espere mais um pouco.");
        d.takenAt = d.cooked;
        r.moves++;
        this.sfx("flip");
        this.complete(r);
      },
      canFinish(r) {
        const d = r.data, kind = this.step(r).kind;
        return d.phase === "work" && d.placed.length > 0 && (kind === "season" && !!this.orderFor?.(r, "spice") || kind === "plate" && !!this.orderFor?.(r, "portion"));
      },
      gain(r, n, origin = r.data.tool) {
        const d = r.data;
        if (d.phase !== "work") return;
        V.CookingWorkshop?.effect(r, origin);
        d.progress = clamp(d.progress + n, 0, 1);
        d.animation = 0.35;
        r.moves++;
        if (d.progress >= 0.999) this.complete(r);
      },
      mistake(r, text) {
        const d = r.data;
        if (d.warningUntil > d.t) return;
        d.warningUntil = d.t + 1.25;
        P.feedback(text, true);
      },
      hintMsg(r, text) {
        const d = r.data;
        if (d.warningUntil > d.t) return;
        d.warningUntil = d.t + 1.1;
        r.feedback = text;
        P.hud();
      },
      spark(r, x, y, color = "#f6e5b8") {
        if (V.settings.reducedMotion) return;
        for (let i = 0; i < 8; i++) {
          const angle = i * Math.PI * 2 / 8 + (r.moves % 5) * 0.25;
          r.data.particles.push({ x, y, vx: Math.cos(angle) * (42 + i * 9), vy: Math.sin(angle) * 32 - 42, life: 0.65, max: 0.65, color, size: 3.2 });
        }
        r.data.particles = r.data.particles.slice(-64);
      },
      direction(r, k) {
        const d = r.data, s = this.step(r), n = { w: 0, arrowup: 0, d: 1, arrowright: 1, s: 2, arrowdown: 2, a: 3, arrowleft: 3 }[k];
        if (n === void 0) return false;
        if (heatKinds.has(s.kind)) {
          if (n === 1 || n === 3) {
            d.heat = clamp(d.heat + (n === 1 ? 0.055 : -0.055), 0, 1);
            r.moves++;
          }
          return true;
        }
        if (s.kind === "scale") {
          if (n === 1) {
            const i = d.zones.indexOf(false);
            if (i >= 0) {
              const p = this.point(r);
              d.zones[i] = true;
              d.tool = { x: p.x + 30, y: p.y };
              this.sfx("scale");
              this.addTrail(r, p.x - 18, p.y, "#e8f6ff", 5);
              this.addTrail(r, p.x + 26, p.y, "#e8f6ff", 5);
              this.gain(r, 1 / 6, p);
            }
          }
          return true;
        }
        if (s.kind === "cut") {
          if (n === 2) {
            const p = this.point(r), x = p.x + (d.sway || 0);
            d.tool = { x, y: 318 };
            this.addTrail(r, x, 185, "#fff8d9", 6);
            this.addTrail(r, x, 330, "#fff8d9", 6);
            this.slice(r, x, p.x);
          }
          return true;
        }
        if (["grate", "knead"].includes(s.kind)) {
          if ((n === 0 || n === 2) && n !== d.lastDirection) {
            d.lastDirection = n;
            d.tool = { x: 480, y: n === 0 ? 205 : 330 };
            this.sfx(s.visual === "plantain-peel" ? "peel" : s.kind);
            this.beat(r);
            this.gain(r, 1 / 8, d.tool);
          }
          return true;
        }
        if (["stir", "grind", "wash"].includes(s.kind)) {
          if (n === d.pattern % 4) {
            d.pattern++;
            const tx = 480 + Math.sin(n * Math.PI / 2) * 115, ty = 266 - Math.cos(n * Math.PI / 2) * 86;
            d.tool = { x: tx, y: ty };
            this.addTrail(r, tx, ty, s.kind === "wash" ? "#a6e6ee" : "#ffe8a3", 6);
            this.sfx(s.kind, d.progress);
            this.beat(r);
            this.gain(r, 1 / 12, d.tool);
          }
          return true;
        }
        if (s.kind === "fold") {
          if (n === d.placed.length % 4) {
            const p = this.point(r);
            d.placed.push(n);
            d.tool = { x: 480, y: 268 };
            this.sfx("fold");
            this.popup(r, 480, 224, "Dobrado!", "#d4f2b8");
            this.gain(r, 1 / 4, p);
          }
          return true;
        }
        if (["shape", "layer", "season", "plate"].includes(s.kind)) {
          const open = [0, 1, 2].filter((i) => !d.placed.includes(i));
          if (open.length) {
            const at = open.indexOf(d.selected);
            const delta = n === 1 || n === 2 ? 1 : -1;
            d.selected = open[(Math.max(0, at) + delta + open.length) % open.length];
          }
          return true;
        }
        return true;
      },
      place(r, index) {
        const d = r.data, s = this.step(r);
        if (d.phase !== "work" || d.placed.includes(index) || index < 0 || index > 2) return;
        const recipe = this.recipe(r);
        const target = s.kind === "season" ? seasonSpots[index] : { x: 480 + (index - 1) * 58, y: 266 };
        d.placed.push(index);
        d.tool = target;
        if (s.kind === "season") {
          d.seasonSpots ||= [];
          d.seasonSpots.push({ x: target.x, y: target.y, colors: recipe.palette?.spice || ["#e7d7a0", "#8ec46a", "#d98245"] });
          this.sfx("season");
          this.popup(r, target.x, target.y - 26, "Temperado!", "#ffe8a6");
        } else {
          this.sfx(s.kind, d.placed.length / 3);
          this.popup(r, target.x, target.y - 26, s.kind === "shape" ? "Modelado!" : "Na panela!", "#ffe8a6");
        }
        this.gain(r, 1 / 3, target);
        d.selected = [0, 1, 2].find((i) => !d.placed.includes(i)) ?? 0;
      },
      pour(r, value) {
        const d = r.data;
        if (d.phase !== "work") return;
        if (value) {
          d.pouring = true;
          this.sfx("pourTick", d.fill);
          return;
        }
        if (!d.pouring) return;
        d.pouring = false;
        const zones = this.pourZones(r);
        if (zones) {
          const zone = zones.find((z) => d.fill >= z.from && d.fill <= z.to);
          if (zone) {
            const middle = (zone.from + zone.to) / 2;
            this.rate(r, 1 - Math.abs(d.fill - middle) / (zone.to - zone.from) * 0.7);
            this.complete(r);
          } else if (d.fill < zones[0].from) this.hintMsg(r, "Ainda \xE9 pouco. Segure de novo.");
          else if (d.fill > zones.at(-1).to) {
            this.mistake(r, "Foi demais. A jarra voltou cheia para voc\xEA tentar outra vez.");
            d.fill = 0;
          } else this.hintMsg(r, "Ficou entre duas medidas. Coloque mais um pouquinho.");
          return;
        }
        if (d.fill >= 0.55 && d.fill <= 0.78) {
          const exact = d.fill >= 0.62 && d.fill <= 0.71;
          this.rate(r, exact ? 1 : 0.78);
          if (exact) {
            r.score += 30;
            this.popup(r, 480, 210, "Medida exata! +30", "#aef5c0");
          }
          this.complete(r);
        } else if (d.fill < 0.55) {
          this.hintMsg(r, "Falta um pouquinho. Segure novamente at\xE9 entrar na faixa verde.");
        } else {
          this.mistake(r, "Passou da medida. Esvaziamos para voc\xEA despejar novamente na faixa verde.");
          d.fill = 0;
        }
      },
      setHeatFromPointer(r, x) {
        const d = r.data;
        d.heat = clamp((x - 293) / 374, 0, 1);
      },
      entry(index = 0) {
        window.VoicesApp?.loadFeature("cooking-art").catch(() => {});
        V.ChallengeCatalog.detail("play:" + ID);
        const level = V.$("#challenge-level");
        if (level) {
          const normal = V.$('input[name="challenge-mode"][value="normal"]');
          if (normal) {
            normal.checked = true;
            normal.dispatchEvent(new Event("change"));
          }
          level.value = String(clamp(index, 0, D.recipes.length - 1));
          level.dispatchEvent(new Event("change"));
        }
        return true;
      }
    };

    const ctrl = P.controllers[ID] = {
      create(training, stage = 0) {
        const r = { data: { version: 2, stage: clamp(stage, 0, D.recipes.length - 1), step: 0, results: [] }, mistakes: 0 };
        K.reset(r);
        return r.data;
      },
      guideStep(r) {
        K.reset(r);
        if (r.training && heatKinds.has(K.step(r).kind)) r.data.heat = 0.22;
        r.feedback = stepInstruction(K.step(r));
        P.controls();
      },
      model(r) {
        const d = r.data, recipe = K.recipe(r), s = K.step(r);
        return {
          request: (r.training ? "Treino" : recipe.name) + " \xB7 " + s.title,
          support: (r.training ? "Gestos de cozinha" : recipe.region) + " \xB7 etapa " + ((r.training ? r.step : d.step) + 1) + "/" + K.steps(r).length,
          progress: r.training ? r.step : d.step,
          total: K.steps(r).length,
          hint: stepInstruction(s)
        };
      },
      controls(r, h) {
        const s = K.step(r), d = r.data;
        const right = V.DuoChallenges.isChild && +new URLSearchParams(location.search).get("player") === 1;
        const confirm = right ? "Enter" : "E", leftKey = right ? "\u2190" : "A", rightKey = right ? "\u2192" : "D";
        const button = (id, label, action, arg, cls = "secondary") => h.append(P.button(id, label, () => P.action(action, arg), cls));
        if (d.phase === "done") {
          const status = document.createElement("p");
          status.className = "cook-transition";
          status.setAttribute("role", "status");
          status.textContent = r.training
            ? (r.step + 1 >= K.steps(r).length ? "\u2713 Treino conclu\xEDdo! Clique em Concluir tutorial." : "\u2713 Etapa conclu\xEDda! Clique em Continuar no PIX.")
            : (d.step + 1 >= K.steps(r).length ? "\u2713 Servindo sua receita\u2026" : "\u2713 Pr\xF3xima etapa em instantes\u2026");
          h.append(status);
          return;
        }
        if (heatKinds.has(s.kind)) {
          const word = s.kind === "bake" ? "Calor" : s.kind === "steam" ? "Vapor" : "Fogo";
          button("cook-less", "\u2212 " + word + " \xB7 " + leftKey, "heat", -0.07);
          if (s.kind === "fry") {
            const ready = d.cooked >= 0.42 && !d.flipped && !(d.scorch >= 1), out = d.flipped && K.doneness(r);
            if (out) button("cook-take", "Retirar \xB7 " + confirm, "take", null, K.canTake(r) ? "primary" : "secondary");
            else button("cook-flip", (ready ? "\u21BB Virar agora! \xB7 " : "Virar \xB7 ") + confirm, "flip", null, ready ? "primary" : "secondary");
          } else if (s.kind === "bake" && K.doneness(r)) button("cook-take", "Retirar \xB7 " + confirm, "take", null, K.canTake(r) ? "primary" : "secondary");
          button("cook-more", "+ " + word + " \xB7 " + rightKey, "heat", 0.07);
        } else if (s.kind === "pour") button("cook-pour", (d.pouring ? "Parar fluxo \xB7 " : "Despejar \xB7 ") + confirm, "pour", null, "primary");
        else if (s.kind === "scale") button("cook-scrape", right ? "Raspar faixa \xB7 \u2192" : "Raspar faixa \u2192 \xB7 D", "dir", "d", "primary");
        else if (s.kind === "cut") button("cook-cut", right ? "Cortar \xB7 \u2193" : "Cortar \u2193 \xB7 S", "dir", "s", "primary");
        else if (["grate", "knead"].includes(s.kind)) {
          const nextUp = d.lastDirection === 2 || d.lastDirection === -1;
          button("cook-up", right ? "\u2191" : "\u2191 \xB7 W", "dir", "w", nextUp ? "primary" : "secondary");
          button("cook-down", right ? "\u2193" : "\u2193 \xB7 S", "dir", "s", !nextUp ? "primary" : "secondary");
        } else if (["stir", "grind", "wash", "fold"].includes(s.kind)) {
          const nextIdx = s.kind === "fold" ? d.placed.length % 4 : d.pattern % 4;
          [["w", "\u2191"], ["d", "\u2192"], ["s", "\u2193"], ["a", "\u2190"]].forEach(([k, t], idx) => {
            button("cook-dir-" + k, right ? t : t + " " + k.toUpperCase(), "dir", k, idx === nextIdx ? "primary" : "secondary");
          });
        } else {
          button("cook-select-prev", "Escolher \xB7 " + leftKey, "dir", "a");
          button("cook-place", (s.kind === "season" ? "Temperar" : s.kind === "shape" ? "Modelar" : "Colocar") + " \xB7 " + confirm, "place", null, "primary");
          button("cook-select-next", "Escolher \xB7 " + rightKey, "dir", "d");
          if (K.canFinish(r)) button("cook-ready", "Est\xE1 bom assim \xB7 " + (right ? "." : "Q"), "ready");
        }
      },
      action(r, name, arg) {
        const d = r.data, s = K.step(r);
        if (d.done) return;
        if (name === "next") return K.advance(r);
        if (d.phase !== "work") return;
        if (name === "dir") {
          K.direction(r, arg);
          P.controls();
        } else if (name === "heat") {
          d.heat = clamp(d.heat + arg, 0, 1);
          r.moves++;
        } else if (name === "pour") {
          K.pour(r, !d.pouring);
          P.controls();
        } else if (name === "place") {
          K.place(r, d.selected);
          if (s.kind === "season") P.controls();
        } else if (name === "ready") {
          if (K.canFinish(r)) K.complete(r);
        } else if (name === "take" || name === "flip" && d.flipped && K.doneness(r)) {
          K.take(r);
        } else if (name === "flip") {
          if (s.kind === "fry" && d.cooked >= 0.42 && !d.flipped && !(d.scorch >= 1)) {
            d.flipped = true;
            d.animation = 0.65;
            d.shake = 0.16;
            K.sfx("flip");
            K.spark(r, 480, 265, "#ffd87a");
            K.popup(r, 480, 200, "Virou no ponto!", "#aef5c0");
            P.feedback("\u2713 Virou no ponto! Termine a fritura na faixa verde.");
            r.moves++;
            P.controls();
          } else if (!d.flipped && !(d.scorch >= 1)) {
            K.hintMsg(r, "Ainda dourando o primeiro lado\u2026 aguarde aparecer VIRAR.");
          }
        }
      },
      key(r, k, e = {}) {
        if (k === "escape" || k === "p") return false;
        const d = r.data, s = K.step(r);
        // Allow smooth key hold for stove/oven heat adjustments, guard discrete gestures.
        const isHeatNudge = heatKinds.has(s.kind) && ["a", "d", "arrowleft", "arrowright"].includes(k);
        if (e.repeat && !isHeatNudge) return true;
        if (d.phase === "done") {
          if (["e", " ", "enter"].includes(k)) K.advance(r);
          return true;
        }
        if (k === "q" || k === ".") {
          this.action(r, "ready");
          return true;
        }
        if (K.direction(r, k)) {
          if (!isHeatNudge) P.controls();
          P.hud();
          return true;
        }
        if (["e", " ", "enter"].includes(k)) {
          const kind = s.kind;
          if (kind === "pour") this.action(r, "pour");
          else if (kind === "fry") this.action(r, "flip");
          else if (kind === "bake" && K.doneness(r)) this.action(r, "take");
          else if (["shape", "layer", "season", "plate"].includes(kind)) this.action(r, "place");
          return true;
        }
        return false;
      },
      pointer(r, type, p) {
        const d = r.data, s = K.step(r);
        d.tool = { x: p.x, y: p.y };
        d.hover = { x: p.x, y: p.y, active: type !== "cancel" };
        if (d.phase !== "work") return;

        // Direct interactive stove/oven heat slider & minus/plus buttons on canvas
        if (heatKinds.has(s.kind)) {
          if (type === "down") {
            if (p.y >= 398 && p.y <= 470 && p.x >= 248 && p.x <= 712) {
              if (p.x < 290) d.heat = clamp(d.heat - 0.08, 0, 1);
              else if (p.x > 670) d.heat = clamp(d.heat + 0.08, 0, 1);
              else {
                d.dragHeat = true;
                K.setHeatFromPointer(r, p.x);
              }
              r.moves++;
              return;
            }
            if (s.kind === "fry" && p.y > 125 && p.y < 395 && p.x > 240 && p.x < 720) {
              this.action(r, "flip");
            }
            if (s.kind === "bake" && K.canTake(r) && p.y > 125 && p.y < 395 && p.x > 240 && p.x < 720) this.action(r, "take");
            return;
          }
          if (type === "move" && d.dragHeat) {
            K.setHeatFromPointer(r, p.x);
            return;
          }
          if (type === "up" || type === "cancel") {
            d.dragHeat = false;
            return;
          }
          return;
        }

        if (type === "down") {
          d.stroke = { x: p.x, y: p.y };
          d.lastP = { x: p.x, y: p.y };
          d.cutTriggered = false;
          d.angle = null;
          if (s.kind === "pour") {
            K.pour(r, true);
            P.controls();
          }
          if (s.kind === "season") {
            const i = seasonSpots.findIndex((a, idx) => !d.placed.includes(idx) && Math.hypot(a.x - p.x, a.y - p.y) < 58);
            if (i >= 0) K.place(r, i);
          }
          if (s.kind === "fold") {
            const target = K.point(r);
            if (Math.hypot(p.x - target.x, p.y - target.y) < 86) {
              d.dragFold = { corner: d.placed.length % 4, x: p.x, y: p.y };
            }
          }
          if (["shape", "layer"].includes(s.kind)) {
            if (p.y >= 370 && p.y <= 452) {
              const i = Math.round((p.x - 339) / 141);
              if (i >= 0 && i < 3 && !d.placed.includes(i)) {
                d.selected = i;
                d.dragMat = { index: i, x: p.x, y: p.y, startX: p.x, startY: p.y };
              }
            } else if (Math.hypot(p.x - 480, p.y - 265) < 175 && !d.placed.includes(d.selected)) {
              K.place(r, d.selected);
            }
          }
          return;
        }

        if (type === "cancel") {
          d.stroke = null;
          d.lastP = null;
          d.angle = null;
          d.dragMat = null;
          d.dragFold = null;
          d.cutTriggered = false;
          if (s.kind === "pour") d.pouring = false;
          return;
        }

        if (!d.stroke) return;

        if (type === "move") {
          if (s.kind === "cut" && !d.cutTriggered) {
            const x = K.point(r).x;
            K.addTrail(r, p.x, p.y, "#fff8d6", 5);
            const nearLine = Math.abs(p.x - x) < 52 || Math.abs(d.stroke.x - x) < 52 || (d.lastP && (d.lastP.x - x) * (p.x - x) <= 0);
            if (nearLine && p.y - d.stroke.y >= 46 && p.y >= 242) {
              d.cutTriggered = true;
              K.slice(r, p.x, x);
            }
          }
          if (s.kind === "season") {
            const i = seasonSpots.findIndex((a, idx) => !d.placed.includes(idx) && Math.hypot(a.x - p.x, a.y - p.y) < 52);
            if (i >= 0) K.place(r, i);
          }
          if (s.kind === "fold" && d.dragFold) {
            d.dragFold.x = p.x;
            d.dragFold.y = p.y;
            if (Math.hypot(p.x - 480, p.y - 268) < 92) {
              const target = K.point(r);
              d.placed.push(d.placed.length);
              d.dragFold = null;
              d.stroke = null;
              K.sfx("fold");
              K.popup(r, 480, 224, "Dobrado!", "#d4f2b8");
              K.gain(r, 1 / 4, target);
              return;
            }
          }
          if (["shape", "layer"].includes(s.kind) && d.dragMat) {
            d.dragMat.x = p.x;
            d.dragMat.y = p.y;
          }
          if (["stir", "grind", "wash"].includes(s.kind)) {
            const radius = Math.hypot(p.x - 480, p.y - 266);
            if (radius < 24 || radius > 245) {
              d.angle = null;
              d.lastP = { x: p.x, y: p.y };
              return;
            }
            const angle = Math.atan2(p.y - 266, p.x - 480);
            if (d.angle !== null) {
              let delta = angle - d.angle;
              while (delta > Math.PI) delta -= Math.PI * 2;
              while (delta < -Math.PI) delta += Math.PI * 2;
              if (Math.abs(delta) < 1.1 && Math.abs(delta) > 0.01) {
                d.turns += Math.abs(delta);
                const now = performance.now(), spin = Math.abs(delta) / Math.max(0.008, (now - (d.spinAt || now - 40)) / 1e3), splash = !r.calm && !r.training && spin > 17;
                d.spinAt = now;
                K.rate(r, splash ? 0.3 : 1);
                if (splash) K.hintMsg(r, "Mais devagar: est\xE1 espirrando!");
                K.addTrail(r, p.x, p.y, s.kind === "wash" ? "#a6e6ee" : "#ffe8a3", 6);
                if (d.t >= (d.stirSfxAt || 0)) {
                  d.stirSfxAt = d.t + 0.2;
                  K.sfx(s.kind, d.progress);
                }
                K.gain(r, Math.abs(delta) / (Math.PI * 3.8), p);
              }
            }
            d.angle = angle;
          }
          if (["grate", "knead"].includes(s.kind) && Math.abs(p.y - d.stroke.y) > 36 && Math.abs(p.x - 480) < 230) {
            const dir = p.y > d.stroke.y ? 2 : 0;
            if (dir !== d.lastDirection) {
              d.lastDirection = dir;
              K.sfx(s.visual === "plantain-peel" ? "peel" : s.kind);
              K.addTrail(r, p.x, p.y, "#fff0c4", 5);
              K.beat(r);
              K.gain(r, 1 / 8, p);
              P.controls();
            }
            d.stroke = { ...p };
          }
          d.lastP = { x: p.x, y: p.y };
          return;
        }

        if (type !== "up") return;
        const start = d.stroke;
        const dragMat = d.dragMat;
        const dragFold = d.dragFold;
        const alreadyCut = d.cutTriggered;
        d.stroke = null;
        d.lastP = null;
        d.angle = null;
        d.dragMat = null;
        d.dragFold = null;
        d.cutTriggered = false;

        if (s.kind === "pour") {
          K.pour(r, false);
          P.controls();
          return;
        }
        if (s.kind === "scale") {
          const dx = p.x - start.x, dy = p.y - start.y, col = Math.floor((start.x - 285) / 105), row = Math.floor((start.y - 209) / 62), i = row * 3 + col;
          if (dx >= 40 && Math.abs(dy) < 58 && col >= 0 && col < 3 && row >= 0 && row < 2 && !d.zones[i]) {
            d.zones[i] = true;
            K.sfx("scale");
            K.spark(r, p.x, p.y);
            K.gain(r, 1 / 6);
          } else if (dx < -25) K.mistake(r, "Raspe da cauda \xE0 cabe\xE7a: da esquerda para a direita.");
        }
        if (s.kind === "cut" && !alreadyCut) {
          const x = K.point(r).x;
          if (Math.abs(start.x - x) < 52 && Math.abs(p.x - x) < 62 && p.y - start.y > 40) {
            K.slice(r, p.x, x);
          } else if (Math.hypot(p.x - start.x, p.y - start.y) > 36) {
            if (p.y - start.y < -35) K.mistake(r, "Corte de cima para baixo sobre a linha dourada.");
            else K.hintMsg(r, "Deslize para baixo acompanhando a linha dourada.");
          }
        }
        if (s.kind === "fold" && dragFold) {
          const target = K.point(r);
          if (Math.hypot(p.x - 480, p.y - 268) < 118) {
            d.placed.push(d.placed.length);
            K.sfx("fold");
            K.popup(r, 480, 224, "Dobrado!", "#d4f2b8");
            K.gain(r, 1 / 4, target);
          } else K.hintMsg(r, "Arraste o canto dourado at\xE9 o centro da folha.");
        }
        if (["shape", "layer"].includes(s.kind) && dragMat) {
          const moved = Math.hypot(p.x - dragMat.startX, p.y - dragMat.startY);
          if (moved >= 18 && Math.hypot(p.x - 480, p.y - 265) < 190) {
            K.place(r, dragMat.index);
          }
        }
        if (s.kind === "plate") {
          const i = Math.round((start.x - 340) / 140);
          if (i >= 0 && i < 3 && start.y > 365 && Math.hypot(p.x - 480, p.y - 270) < 170) K.place(r, i);
        }
      },
      update(r, dt) {
        const d = r.data;
        if (d.done || r.training && r.ack) return;
        d.t += dt;
        d.animation = Math.max(0, d.animation - dt);
        d.shake = Math.max(0, (d.shake || 0) - dt);
        for (const p of d.particles) {
          p.life -= dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vy += (p.gravity ?? 130) * dt;
          p.rotation = (p.rotation || 0) + (p.spin || 0) * dt;
        }
        d.particles = d.particles.filter((p) => p.life > 0);
        if (d.trail?.length) {
          for (const tr of d.trail) tr.life -= dt;
          d.trail = d.trail.filter((tr) => tr.life > 0);
        }
        if (d.popups?.length) {
          for (const pop of d.popups) {
            pop.life -= dt;
            pop.y += pop.vy * dt;
          }
          d.popups = d.popups.filter((pop) => pop.life > 0);
        }
        if (d.phase === "done") {
          if (!r.training) {
            d.transitionLeft = Math.max(0, (d.transitionLeft ?? 0.85) - dt);
            if (d.transitionLeft <= 0) K.advance(r);
          }
          return;
        }
        if (d.phase !== "work") return;
        const s = K.step(r), hand = P.difficulty(r);
        // Without a mouse the knife sways over the line: the press decides how clean the cut is.
        d.sway = s.kind === "cut" && !r.calm && !r.training && !V.settings.reducedMotion ? Math.sin(d.t * [1.9, 2.5, 3.2][hand]) * [24, 33, 42][hand] : 0;
        if (s.kind === "pour" && d.pouring) {
          d.fill += dt * 0.25;
          if (d.t >= (d.pourSfxAt || 0)) {
            d.pourSfxAt = d.t + 0.14;
            K.sfx("pourTick", d.fill);
          }
          if (d.fill > 0.96) {
            d.pouring = false;
            d.fill = 0;
            P.controls();
            K.mistake(r, "A tigela transbordou. Solte dentro da faixa verde.");
          }
        }
        if (!heatKinds.has(s.kind)) return;
        const level = P.difficulty(r);
        const drift = r.calm ? 0 : [0.045, 0.068, 0.092][level] + Math.sin(d.t * 0.9) * 0.036;
        if (!d.dragHeat) d.heat = clamp(d.heat + drift * dt, 0, 1);
        const good = d.heat >= 0.36 && d.heat <= 0.69;
        const sweet = d.heat >= 0.45 && d.heat <= 0.6;
        const hot = d.heat > 0.79;
        const canScorch = s.kind === "fry" || s.kind === "bake", point = K.doneness(r), couldTake = K.canTake(r);
        if (good || d.heatTime > 0) d.heatTime = (d.heatTime || 0) + dt;
        const wasFlipReady = s.kind === "fry" && d.cooked >= 0.42 && !d.flipped;
        if (canScorch) {
          d.scorch ??= 0;
          if (d.scorch >= 1) {
            d.burnHold = Math.max(0, (d.burnHold || 0) - dt);
            if (d.burnHold || !good) return;
            Object.assign(d, { scorch: 0, cooked: 0, progress: 0, flipped: false, animation: 0, overheat: 0 });
            P.feedback("Nova por\xE7\xE3o na " + (s.kind === "bake" ? "assadeira" : "panela") + ". Mantenha o calor na faixa verde.");
            P.controls();
            return;
          }
          if (hot) {
            d.overheat += dt;
            d.scorch = Math.min(1, d.scorch + dt * (0.15 + (d.heat - 0.79) * 1.4));
            if (d.scorch >= 1) {
              d.burnHold = 0.85;
              d.warningUntil = 0;
              K.sfx("scorch");
              K.mistake(r, "A por\xE7\xE3o queimou. Volte \xE0 faixa verde para come\xE7ar uma nova.");
              return;
            }
            if (d.overheat - dt < 0.65 && d.overheat >= 0.65) {
              K.sfx("scorch");
              K.mistake(r, "Est\xE1 escurecendo r\xE1pido. Abaixe o calor!");
            }
          } else {
            d.overheat = 0;
            d.scorch = Math.max(0, d.scorch - dt * (good ? 0.18 : 0.06));
          }
        } else {
          d.overheat = d.heat > 0.85 ? d.overheat + dt : 0;
          if (d.overheat > 1.55) {
            d.overheat = 0;
            d.cooked = Math.max(0, d.cooked - 0.14);
            K.sfx("scorch");
            K.mistake(r, "Fogo alto demais. Abaixe para a faixa verde e continue.");
          }
        }
        if (good) {
          const baseTime = r.training ? 3.1 : r.calm ? 5.0 : 5.6 + level * 0.75;
          const speed = sweet ? 1.24 : 1.0;
          const waits = point && r.calm && d.cooked >= 1.07;
          if (!waits) d.cooked += dt * speed / baseTime * (point && d.cooked > 0.8 ? 0.62 : 1);
          if (sweet) {
            d.sweetTime = (d.sweetTime || 0) + dt;
            if (d.sweetTime > 1.5 && d.t >= (d.sweetPopAt || 0)) {
              d.sweetPopAt = d.t + 2.4;
              K.popup(r, 480, 175, "No ponto!", "#b8f5c4");
            }
          }
          if (["fry", "simmer"].includes(s.kind) && d.t >= (d.sizzleAt || 0)) {
            d.sizzleAt = d.t + 0.36;
            K.sfx("sizzle");
          }
        }
        if (s.kind === "fry" && !d.flipped) d.cooked = Math.min(d.cooked, 0.58);
        if (canScorch && d.scorch > 0.28 && !point) d.cooked = Math.min(d.cooked, 0.99);
        if (point && d.cooked > 1) d.scorch = Math.max(d.scorch, (d.cooked - 1) * 0.6);
        if (point && !couldTake && K.canTake(r)) P.controls();
        if (point && d.cooked >= point.limit && !(d.scorch >= 1)) {
          d.scorch = 1;
          d.burnHold = 0.85;
          d.warningUntil = 0;
          K.sfx("scorch");
          K.mistake(r, "Passou do ponto e queimou. Uma nova por\xE7\xE3o j\xE1 vem.");
          return;
        }
        d.progress = clamp(d.cooked, 0, 1);
        const nowFlipReady = s.kind === "fry" && d.cooked >= 0.42 && !d.flipped && !(d.scorch >= 1);
        if (!wasFlipReady && nowFlipReady) {
          K.popup(r, 480, 190, "\u21BB Hora de virar!", "#ffe694");
          P.controls();
        }
        if (d.cooked >= 1 && !point) K.complete(r);
      },
      hint(r) {
        P.feedback(stepInstruction(K.step(r)));
      },
      spot(r) {
        const kind = K.step(r).kind;
        if (heatKinds.has(kind)) return { x: 480, y: 432, w: 465, h: 78 };
        if (kind === "pour") return { x: 480, y: 345, w: 410, h: 255 };
        if (kind === "plate") return { x: 480, y: 270, w: 660, h: 290 };
        const p = K.point(r);
        return { x: p.x, y: kind === "cut" ? p.y - 14 : p.y, w: kind === "scale" ? 130 : kind === "cut" ? 96 : 330, h: kind === "cut" ? 216 : 210 };
      },
      draw(c, r) {
        const d = r.data, s = K.step(r), recipe = K.recipe(r), time = V.settings.reducedMotion ? 0 : d.t;
        const W = V.CookingWorkshop;
        if (W?.drawStage) return W.drawStage(c, r);
        // Fallback renderer if cooking-workshop module is absent
        c.fillStyle = "#294a3d";
        c.fillRect(0, 0, 960, 540);
        const cover = A.images.cover;
        if (cover?.naturalWidth) {
          c.globalAlpha = 0.2;
          c.drawImage(cover, 0, 0, 960, 540);
          c.globalAlpha = 1;
        }
        P.box(c, 190, 82, 580, 386, "#be9864", "#f2dbad");
        P.box(c, 224, 122, 512, 282, "#e0bb82", "#745634");
        P.text(c, r.training ? "OFICINA COM PIX" : recipe.name.toUpperCase(), 480, 37, 25, "#fff0c8");
        P.text(c, "ETAPA " + ((r.training ? r.step : d.step) + 1) + " \xB7 " + s.title, 480, 67, 15, "#d9e4c4");
        A.stage(c, s, d.progress, 280, 148, 400, 234);
        const progress = s.kind === "pour" ? d.fill : d.progress;
        P.box(c, 240, 486, 480, 13, "#2c4b3e");
        P.box(c, 240, 486, 480 * clamp(progress, 0, 1), 13, d.phase === "done" ? "#a6d3a7" : "#e4bf72");
        P.text(c, Math.round(progress * 100) + "%", 480, 518, 14, "#f9e5ba");
      }
    };

    const result = P.result.bind(P);
    P.result = function(r) {
      const out = result(r);
      if (r.game === ID) {
        const recipe = K.recipe(r), box = V.$(".pg-result"), stage = clamp(r.data.stage || 0, 0, D.recipes.length - 1);
        const nextIndex = (stage + 1) % D.recipes.length, nextRecipe = D.recipes[nextIndex];
        const results = r.data.results || [];
        const perfectCount = results.filter((x) => !x.mistakes).length;
        const item = V.AdventureData.items[recipe.output];
        const modal = V.$(".modal"), titleEl = V.$(".modal h2");
        modal?.classList.add("cooking-result-modal");
        if (titleEl) titleEl.textContent = "Prato pronto \xB7 " + recipe.name;
        if (box) {
          box.classList.add("cooking-result-layout");
          const existing = [...box.childNodes];
          const mediaCol = document.createElement("div");
          mediaCol.className = "cooking-result-media";
          mediaCol.innerHTML = A.dish(recipe.output, 150);
          const infoCol = document.createElement("div");
          infoCol.className = "cooking-result-info";
          for (const node of existing) {
            if (node.nodeType === 1 && node.classList?.contains("pg-stars")) mediaCol.append(node);
            else if (node.nodeType === 1 && /melhorar seu recorde/i.test(node.textContent || "")) continue;
            else infoCol.append(node);
          }
          const summary = document.createElement("div");
          summary.className = "cooking-result-summary";
          summary.innerHTML =
            `<div class="cooking-result-pills">` +
            `<span>${esc(recipe.region)}</span>` +
            (recipe.technique ? `<span>${esc(recipe.technique)}</span>` : "") +
            `<span>${perfectCount}/${results.length || recipe.steps.length} etapas perfeitas</span>` +
            (item?.nutrition ? `<span>+${item.nutrition} nutri\xE7\xE3o na mochila</span>` : "") +
            `</div>` +
            (recipe.tip ? `<p class="cooking-result-tip"><strong>Nota da cozinha:</strong> ${esc(recipe.tip)}</p>` : "");
          infoCol.append(summary);
          box.replaceChildren(mediaCol, infoCol);
        }
        const footer = V.$(".modal-footer");
        if (footer && !V.DuoChallenges.isChild) {
          V.$("#pg-result-more")?.remove();
          const btnNext = document.createElement("button");
          btnNext.id = "cook-result-next";
          btnNext.className = "primary";
          btnNext.textContent = "Pr\xF3xima: " + nextRecipe.name + " \u2192";
          btnNext.onclick = () => {
            V.UI.onClose = null;
            V.UI.close();
            P.closeResult(r, false);
            P.launch(ID, null, { kind: "stage", id: ID + "-" + nextIndex, stage: nextIndex });
          };
          const btnReplay = document.createElement("button");
          btnReplay.id = "cook-result-replay";
          btnReplay.className = "secondary";
          btnReplay.textContent = "Preparar novamente";
          btnReplay.onclick = () => {
            V.UI.onClose = null;
            V.UI.close();
            P.closeResult(r, false);
            P.launch(ID, null, { kind: "stage", id: ID + "-" + stage, stage });
          };
          const btnBook = document.createElement("button");
          btnBook.id = "cook-result-book";
          btnBook.className = "secondary";
          btnBook.textContent = "Livro de receitas";
          btnBook.onclick = () => {
            V.UI.onClose = null;
            V.UI.close();
            P.closeResult(r, false);
            K.book?.();
          };
          const back = V.$("#pg-result-back");
          if (back) {
            back.className = "secondary";
            back.textContent = "Voltar";
          }
          footer.prepend(btnNext, btnReplay, btnBook);
        }
      }
      return out;
    };

    const make = P.make.bind(P);
    P.make = function(id, key, context = {}) {
      const r = make(id, key, context);
      if (id === ID) r.data = ctrl.create(false, context.stage || 0);
      return r;
    };

    const attach = P.attach.bind(P);
    P.attach = function(r) {
      if (r.game === ID) {
        if (/antes.*depois/i.test(r.feedback || "")) r.feedback = "Etapa conclu\xEDda. Continue para a pr\xF3xima etapa.";
        if (r.arcade) {
          const stage = (r.arcade.start + r.arcade.leg) % D.recipes.length;
          if (r.data.stage !== stage || r.data.done) r.data = ctrl.create(false, stage);
        }
        window.VoicesApp?.loadFeature("cooking-art").catch(() => {});
        A.ensure();
      }
      const result2 = attach(r);
      if (r.game === ID) {
        const root = V.$("#playground-root");
        root?.classList.add("cooking-playing");
        const badge = root?.querySelector(".pg-top>img");
        if (badge) badge.src = "assets/ui/interface/care-meat.svg";
        if (r.training && r.data.phase !== "work" && !r.ack) K.reset(r);
      }
      return result2;
    };

    const detail = V.ChallengeCatalog.detail.bind(V.ChallengeCatalog);
    V.ChallengeCatalog.detail = function(key) {
      if (key === "play:" + ID) {
        window.VoicesApp?.loadFeature("cooking-art").catch(() => {});
        A.load?.();
        V.CookingWorkshop?.load?.();
      }
      const out = detail(key);
      if (key !== "play:" + ID) return out;
      const records = P.ensure().stageRecords?.[ID] || {};
      const select = V.$("#challenge-level");
      const preview = document.createElement("div");
      preview.className = "cooking-detail-preview";
      const renderPreview = () => {
        const idx = clamp(+(select?.value || 0), 0, D.recipes.length - 1);
        const rec = D.recipes[idx], done = records[idx];
        const diffLabel = ["F\xE1cil", "Intermedi\xE1ria", "Elaborada"][(rec.difficulty || 2) - 1];
        const stars = done?.completed ? " \xB7 " + "\u2605".repeat(done.stars || 1) : "";
        preview.innerHTML =
          `${V.Progress.icon(rec.output, 72)}` +
          `<div>` +
          `<div class="cooking-preview-meta"><span>${esc(rec.region)}</span><span>${esc(diffLabel)}</span><span>${rec.steps.length} etapas</span>${rec.technique ? `<span>${esc(rec.technique)}</span>` : ""}</div>` +
          `<strong>${esc(rec.name)}${stars}</strong>` +
          `<p>${esc(rec.tip || rec.context)}</p>` +
          (rec.english?.length ? `<small class="cooking-preview-en">PIX: ${esc(rec.english.join(" \xB7 "))}</small>` : "") +
          `</div>`;
      };
      const rename = () => {
        for (const option of select?.options || []) {
          const i = +option.value, rec = D.recipes[i], done = records[i];
          option.textContent = (i + 1) + " \xB7 " + rec.name + (done?.completed ? " \u2713 " + "\u2605".repeat(done.stars || 1) : "");
        }
        renderPreview();
      };
      rename();
      const optionsBox = V.$("details.challenge-options");
      optionsBox?.setAttribute("open", "");
      optionsBox?.before(preview);
      select?.addEventListener("change", renderPreview);
      V.$("label#challenge-level-field")?.firstChild?.replaceWith("Receita ");
      V.$$('input[name="challenge-mode"]').forEach((input) => {
        input.addEventListener("change", rename);
        if (["free", "circuit"].includes(input.value)) input.closest("label").hidden = true;
      });
      const art2 = V.$(".challenge-detail-art");
      if (art2) art2.innerHTML = '<img class="challenge-cover" src="assets/cooking/cover.webp" alt="Bancada da Cozinha dos Saberes">';
      const note = V.$("#challenge-mode-note");
      if (note) note.textContent = "A oficina fornece os ingredientes. Conclua todas as etapas para ganhar o prato na mochila. No treino n\xE3o h\xE1 recompensas.";
      const playBtn = V.$("#challenge-play");
      if (playBtn && K.book && !V.$("#cooking-open-book")) {
        const bookBtn = document.createElement("button");
        bookBtn.id = "cooking-open-book";
        bookBtn.className = "secondary";
        bookBtn.textContent = "Livro de receitas (" + Object.values(records).filter((x) => x?.completed).length + "/" + D.recipes.length + ")";
        bookBtn.onclick = () => K.book();
        playBtn.before(bookBtn);
      }
      return out;
    };

    const art = V.ChallengeCatalog.art.bind(V.ChallengeCatalog);
    V.ChallengeCatalog.art = function(g, large) {
      return g.id === ID ? '<img class="challenge-cover" src="assets/cooking/cover.webp" alt="" loading="lazy">' : art(g, large);
    };
    const items = V.ChallengeCatalog.items.bind(V.ChallengeCatalog);
    V.ChallengeCatalog.items = function() {
      return items().map((g) => g.id === ID ? { ...g, group: "workshops" } : g);
    };
    const controls = V.DuoChallenges.controls.bind(V.DuoChallenges);
    V.DuoChallenges.controls = function(game, i) {
      if (game === ID) return (i ? "Setas" : "WASD") + " para os gestos e o fogo \xB7 " + (i ? "Enter" : "E") + " confirma / vira / despeja \xB7 mouse ou toque segue os gestos na sua bancada.";
      return controls(game, i);
    };
  })();
});
