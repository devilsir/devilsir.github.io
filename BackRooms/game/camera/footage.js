// =============================================================================
// game/camera/footage.js — A câmera (filmadora) como ferramenta:
//   clique esquerdo = foto · R = grava/para vídeo (gasta 1 Fita VHS)
//   roda do mouse = zoom (fora do modo construção)
// Cada foto/vídeo vira uma gravação com miniatura, assuntos documentados e
// valor em créditos. Gravações:
//   - alimentam o diário (aba Entidades: anotações liberadas por estágios;
//     aba Gravações: galeria; aba Lugares: o que já foi observado em cada nível)
//   - podem ser vendidas a comerciantes/guardas (preço depende da facção).
// O flash da foto faz barulho e pode chamar atenção.
// =============================================================================
import { scanSubjects } from './subjects.js';
import { ENTRIES, STAGE_AT, entryName } from './bestiary.js';
import { FACTIONS } from '../factions/data.js';
import { BIOMES } from '../biomes.js';
import { settings } from '../settings.js';
import { mut } from '../mutators.js';

const MAX_CLIPS = 48;
const MAX_REC = 45; // s
const THUMB_W = 160;
const THUMB_H = 90;
const FIRST_BONUS = 1.8;

export class FootageSystem {
  constructor(game) {
    this.game = game;
    this.hud = document.getElementById('cam-hud');
    this.flashEl = document.getElementById('photo-flash');
    this.reset();
  }

  reset() {
    this.clips = [];
    this.bestiary = {}; // chave → { count, best, firstBiome, seenIn: [] }
    this.places = {}; // bioma → [chaves observadas]
    this.nextId = 1;
    this.recording = false;
    this.rec = null;
    this.cool = 0;
    this.zoomTarget = 1;
    this.zoom = 1;
    this.pending = null;
    this._renderHud();
  }

  get usable() {
    const g = this.game;
    return g.camOn && g.state === 'playing';
  }

  // ---------------------------------------------------------------------------
  // Foto
  // ---------------------------------------------------------------------------
  photo() {
    const g = this.game;
    if (!g.camOn) return g.toast('Ligue a câmera (V) para fotografar.', 2);
    if (this.cool > 0) return;
    this.cool = 0.9;
    const level = g.world.current;
    const subs = scanSubjects(g, level).slice(0, 4);
    g.audio.shutter?.();
    this._flash();
    // o flash ilumina e faz barulho: entidades perto podem notar
    g.makeNoise(g.player.pos.x, g.player.pos.z, 7);
    const subjects = subs.map((s) => ({ key: s.key, kind: s.kind, q: +s.score.toFixed(2), t: 0 }));
    const clip = this._newClip('photo', subjects, level);
    this._capture(clip);
    this._afterClip(clip);
  }

  _flash() {
    const el = this.flashEl;
    if (!el) return;
    el.classList.remove('on');
    void el.offsetWidth;
    el.classList.add('on');
  }

  // ---------------------------------------------------------------------------
  // Vídeo
  // ---------------------------------------------------------------------------
  toggleRecord() {
    const g = this.game;
    if (this.recording) return this._stopRecording();
    if (!g.camOn) return g.toast('Ligue a câmera (V) para gravar.', 2);
    if (!g.inventory.has('tape') && !g.creative?.active) return g.toast('Sem Fita VHS. Compre com comerciantes (fotos são de graça: clique).', 3), g.audio.deny();
    this.recording = true;
    this.rec = { t: 0, scan: 0, subs: new Map(), bestScore: 0, level: g.world.current };
    g.audio.recStart?.();
    document.body.classList.add('recording');
    this._renderHud();
  }

  _stopRecording(silent = false) {
    const g = this.game;
    const r = this.rec;
    this.recording = false;
    this.rec = null;
    document.body.classList.remove('recording');
    g.audio.recStop?.();
    this._renderHud();
    if (!r || silent) return;
    if (r.t < 1.5) return g.toast('Gravação curta demais. Fita não usada.', 2);
    if (!g.creative?.active) g.inventory.remove('tape', 1);
    const subjects = [...r.subs.entries()]
      .map(([key, s]) => ({ key, kind: s.kind, q: +s.peak.toFixed(2), t: +s.time.toFixed(1) }))
      .filter((s) => s.t > 0.4)
      .sort((a, b) => b.q * (b.t + 1) - a.q * (a.t + 1))
      .slice(0, 6);
    const clip = this._newClip('video', subjects, r.level);
    clip.duration = Math.round(r.t);
    clip.thumb = r.thumb || null;
    if (!clip.thumb) this._capture(clip);
    this._afterClip(clip);
  }

  _newClip(type, subjects, level) {
    const g = this.game;
    return {
      id: this.nextId++,
      type,
      subjects,
      biome: level.id,
      variant: level.variant || null,
      at: Math.round(g.time()),
      date: Date.now(),
      sold: false,
      thumb: null,
      duration: 0,
    };
  }

  /** Valor base em créditos (sem multiplicador de quem compra). */
  baseValue(clip) {
    let v = 0;
    for (const s of clip.subjects) {
      const base = ENTRIES[s.key]?.base ?? 5;
      const q = 0.25 + 0.75 * s.q;
      const len = clip.type === 'video' ? Math.min(1.4, 0.45 + s.t / 7) : 0.55;
      v += base * q * len * (s.first ? FIRST_BONUS : 1);
    }
    if (mut(this.game, 'lens')) v *= 1.5; // fita "Só pela lente"
    if (!clip.subjects.length) v = 1;
    else if (this.game.party?.hasTalent('nando')) v *= 1.2; // o diretor (game/party/talents.js)
    return Math.max(1, Math.round(v));
  }

  /** Quanto um grupo paga por esta gravação. */
  priceFor(clip, faction) {
    const F = FACTIONS[faction];
    let mul = 1;
    if (F?.buysFootage) {
      let w = 0;
      let sum = 0;
      for (const s of clip.subjects) {
        const k = s.kind === 'faction' ? 'faction' : s.kind;
        sum += (F.buysFootage[k] ?? 1) * (ENTRIES[s.key]?.base ?? 5);
        w += ENTRIES[s.key]?.base ?? 5;
      }
      if (w) mul = sum / w;
    }
    const rep = this.game.factions?.priceMul(faction) ?? 1;
    return Math.max(1, Math.round((this.baseValue(clip) * mul) / Math.min(1.5, rep)));
  }

  /** Vende para um NPC (retorna mensagem). */
  sell(clipId, npc) {
    const g = this.game;
    const clip = this.clips.find((c) => c.id === clipId);
    if (!clip || clip.sold) return null;
    const price = this.priceFor(clip, npc.faction);
    clip.sold = true;
    clip.soldTo = npc.faction;
    g.economy.add(price);
    g.audio.coins?.();
    g.factions.addRep(npc.faction, Math.min(4, 1 + Math.floor(price / 25)));
    g.factions.support(npc.faction, 1);
    // gravações de um grupo vendidas aos inimigos dele
    for (const s of clip.subjects) {
      if (s.kind !== 'faction' && s.key !== 'ritual') continue;
      const f = s.key === 'ritual' ? 'culto' : s.key.slice(8);
      if (f !== npc.faction && g.factions.hostile(f, npc.faction)) g.factions.addRep(f, -4, 'vendeu imagens deles');
    }
    return `Vendido por ${price} cr.`;
  }

  // ---------------------------------------------------------------------------
  // Documentação (diário)
  // ---------------------------------------------------------------------------
  _afterClip(clip) {
    const g = this.game;
    const news = [];
    g.stats?.add(clip.type === 'photo' ? 'photos' : 'videos');
    for (const s of clip.subjects) {
      if (s.q < 0.12) continue;
      const b = (this.bestiary[s.key] ||= { count: 0, best: 0, firstBiome: clip.biome, seenIn: [] });
      if (b.count === 0) {
        s.first = true;
        news.push(entryName(s.key));
      }
      const before = STAGE_AT.filter((n) => b.count >= n).length;
      b.count++;
      b.best = Math.max(b.best, s.q);
      if (!b.seenIn.includes(clip.biome)) b.seenIn.push(clip.biome);
      const after = STAGE_AT.filter((n) => b.count >= n).length;
      if (after > before && b.count > 1) news.push(`${entryName(s.key)} (nova anotação)`);
      const pl = (this.places[clip.biome] ||= []);
      if (!pl.includes(s.key)) pl.push(s.key);
    }
    clip.value = this.baseValue(clip);
    this.clips.unshift(clip);
    // limite: descarta as vendidas/menos valiosas mais antigas
    while (this.clips.length > MAX_CLIPS) {
      let idx = this.clips.findLastIndex((c) => c.sold);
      if (idx < 0) idx = this.clips.length - 1;
      this.clips.splice(idx, 1);
    }
    const what = clip.subjects.length ? clip.subjects.slice(0, 2).map((s) => `${entryName(s.key)} ${'★'.repeat(Math.max(1, Math.round(s.q * 3)))}`).join(', ') : 'nada de especial';
    g.toast(`${clip.type === 'photo' ? 'Foto' : `Vídeo (${clip.duration}s)`}: ${what} — vale ~${clip.value} cr${news.length ? ` · Diário: ${news.join(', ')}` : ''}`, news.length ? 5 : 3);
  }

  stage(key) {
    const c = this.bestiary[key]?.count || 0;
    return STAGE_AT.filter((n) => c >= n).length;
  }

  // ---------------------------------------------------------------------------
  // Miniatura (copia o canvas logo após o render do quadro)
  // ---------------------------------------------------------------------------
  _capture(clip) {
    this.pending = clip;
  }
  /** Chamado pelo loop logo depois de postfx.render(). */
  afterRender(canvas) {
    const clip = this.pending;
    if (!clip) return;
    this.pending = null;
    try {
      const c = document.createElement('canvas');
      c.width = THUMB_W;
      c.height = THUMB_H;
      const k = c.getContext('2d');
      const ar = canvas.width / canvas.height;
      const sw = ar > THUMB_W / THUMB_H ? canvas.height * (THUMB_W / THUMB_H) : canvas.width;
      const sh = sw / (THUMB_W / THUMB_H);
      k.drawImage(canvas, (canvas.width - sw) / 2, (canvas.height - sh) / 2, sw, sh, 0, 0, THUMB_W, THUMB_H);
      clip.thumb = c.toDataURL('image/jpeg', 0.6);
    } catch (e) {
      clip.thumb = null;
    }
  }

  // ---------------------------------------------------------------------------
  // Por frame
  // ---------------------------------------------------------------------------
  update(dt, level) {
    const g = this.game;
    this.cool = Math.max(0, this.cool - dt);
    // zoom suave
    this.zoom += (this.zoomTarget - this.zoom) * Math.min(1, dt * 8);
    const fov = settings.fov / this.zoom;
    if (Math.abs(g.camera.fov - fov) > 0.05) {
      g.camera.fov = fov;
      g.camera.updateProjectionMatrix();
    }
    if (!this.recording) return;
    const r = this.rec;
    if (!g.camOn || level !== r.level) return this._stopRecording();
    r.t += dt;
    r.scan -= dt;
    if (r.scan <= 0) {
      r.scan = 0.25;
      const subs = scanSubjects(g, level);
      let frame = 0;
      for (const s of subs) {
        const o = r.subs.get(s.key) || { kind: s.kind, time: 0, peak: 0 };
        o.time += 0.25 * Math.min(1, s.score * 2);
        o.peak = Math.max(o.peak, s.score);
        r.subs.set(s.key, o);
        frame += (ENTRIES[s.key]?.base ?? 5) * s.score;
      }
      if (frame > r.bestScore + 0.5) {
        r.bestScore = frame;
        const holder = { thumb: null };
        this.pending = holder;
        r.thumbHolder = holder;
      }
      if (r.thumbHolder?.thumb) r.thumb = r.thumbHolder.thumb;
      this._renderHud(subs[0]);
    }
    if (r.t >= MAX_REC) {
      g.toast('Fita cheia.', 2);
      this._stopRecording();
    }
  }

  setZoom(delta) {
    this.zoomTarget = Math.min(2.6, Math.max(1, this.zoomTarget * (delta > 0 ? 1 / 1.15 : 1.15)));
  }
  resetZoom() {
    this.zoomTarget = 1;
  }

  _renderHud(top) {
    const el = this.hud;
    if (!el) return;
    const g = this.game;
    if (!this.recording) {
      el.innerHTML = g.inventory ? `<span class="muted">clique: foto · R: gravar · fitas ×${g.inventory.count('tape')}</span>` : '';
      return;
    }
    const t = Math.floor(this.rec.t);
    el.innerHTML = `<b class="rec">● REC ${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}</b>${top ? ` <span>${entryName(top.key)} ${'★'.repeat(Math.max(1, Math.round(top.score * 3)))}</span>` : ''}`;
  }
  refreshHud() {
    this._renderHud();
  }

  /** Texto do que foi observado num bioma (aba Lugares do diário). */
  placeNotes(biomeId) {
    return (this.places[biomeId] || []).map(entryName);
  }

  serialize() {
    return { clips: this.clips, bestiary: this.bestiary, places: this.places, nextId: this.nextId };
  }
  restore(d) {
    this.reset();
    if (!d) return;
    this.clips = d.clips || [];
    this.bestiary = d.bestiary || {};
    this.places = d.places || {};
    this.nextId = d.nextId || this.clips.length + 1;
  }
}

export { BIOMES };
