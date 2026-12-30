/* Hotel Alchy — estado do jogo, cadernos salvos e migração da primeira versão.
   A chave antiga (hotel_alchy_profiles_v2) só é lida, nunca apagada. */
(function () {
  'use strict';
  const HA = window.HA, CHAVE = 'hotel_alchy_v3', V2 = 'hotel_alchy_profiles_v2', V1 = 'hotel_alchy_persistent_memory_v1', OPC = 'hotel_alchy_opcoes';
  const copia = o => JSON.parse(JSON.stringify(o)); const agora = () => Date.now(), novoId = p => p + agora().toString(36) + Math.random().toString(36).slice(2, 5);
  const le = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, poe = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const VISUAL0 = { bodyType: 'masculine', skinColor: '#ecbf9c', hairColor: '#3a2419', hairStyle: 'short', eyeColor: '#6b4526', eyeStyle: 'neutral', eyeShape: 'almond', noseStyle: 'classic', chinStyle: 'classic', mouthStyle: 'smile', facialHair: 'none', topStyle: 'labcoat', topColor: '#22526a', pantsColor: '#2c2f36', shoesColor: '#5c3a28', accessory: 'none' };
  const STATS0 = () => ({ crafts: 0, apparatusOps: 0, reagentsTotal: 0, furnitureTotal: 0, itemsPlaced: 0, itemsBought: 0, contractsDone: 0, reagentsUsed: {}, apparatusUsed: {}, apparatusCrafted: {}, compoundsCrafted: {}, furnitureUsed: {}, actionsUsed: {}, mapsVisited: { house: 1 } });
  const inicial = () => ({
    coins: 500, intelligence: 1, xp: 0, currentMap: 'house', inventory: { water_bottle: 5, acid_bottle: 2, base_powder: 2, phenolphthalein: 2, sodium_bicarbonate: 2, salt: 2 }, placedItems: HA.PLANTAS.house(), character: copia(VISUAL0), characterNeeds: { sleep: 90, food: 82, hygiene: 88, socialize: 75, fun: 78 },
    missionState: { completedCampaignIds: [], stats: STATS0() }, environment: { timeOfDay: 9.5, dayNightAuto: true, season: 'spring', weather: 'auto' }, hotel: { rep: 0, hospedes: [], proximo: 25, nome: 'Hotel Alchy' }, dicas: {}
  });
  const S = HA.S = {}; const ouv = []; HA.ouve = f => ouv.push(f); HA.avisa = (q, v) => { for (const f of ouv) f(q, v); };

  /* ---------- compacta: só a planta do hotel vai para o disco ---------- */
  const chao = p => (HA.ITENS[p.blueprintId] || {}).tipo === 'floor';
  const carreiras = l => { const R = []; let u = null; for (const p of l.filter(chao).sort((a, b) => a.z - b.z || a.x - b.x)) { if (u && u[0] === p.blueprintId && u[2] === p.z && u[1] + u[3] === p.x) u[3]++; else R.push(u = [p.blueprintId, p.x, p.z, 1]); } return R; };
  const estende = l => { const R = []; for (const [b, x, z, n] of l) for (let i = 0; i < n; i++) R.push({ id: 'f' + (x + i) + '_' + z, blueprintId: b, x: x + i, z, rotation: 0, mapId: 'house' }); return R; };
  const guarda = s => ({ c: Math.floor(s.coins), n: s.intelligence, x: s.xp, m: s.currentMap, i: s.inventory, f: carreiras(s.placedItems), p: s.placedItems.filter(p => !chao(p)).map(p => { const a = [p.id, p.blueprintId, p.x, p.z, Math.round(p.rotation / (Math.PI / 2) * 100) / 100]; if (p.variante !== undefined || p.color) a.push(p.variante === undefined ? null : p.variante, p.color); return a; }), v: s.character, ne: s.characterNeeds, ms: s.missionState, e: s.environment, h: s.hotel, d: s.dicas });
  const abre = g => { const s = inicial(); if (!g) return s; if (g.i && g.i.erlenmeyer) { g.i.flask = (g.i.flask || 0) + g.i.erlenmeyer; delete g.i.erlenmeyer; } for (const a of g.p || []) if (a[1] === 'erlenmeyer') a[1] = 'flask'; s.coins = +g.c || 0; s.intelligence = Math.max(1, +g.n || 1); s.xp = +g.x || 0; s.currentMap = HA.PLANTAS[g.m] ? g.m : 'house'; s.inventory = {}; for (const k in g.i || {}) if (HA.ITENS[k] && g.i[k] > 0) s.inventory[k] = g.i[k]; if (Array.isArray(g.p) && g.p.length) s.placedItems = estende((g.f || []).filter(a => HA.ITENS[a[0]])).concat(g.p.filter(a => HA.ITENS[a[1]]).map(a => { const p = { id: a[0], blueprintId: a[1], x: a[2], z: a[3], rotation: a[4] * Math.PI / 2, mapId: 'house' }; if (a[5] !== undefined && a[5] !== null) p.variante = a[5]; if (a[6]) p.color = a[6]; return p; })); Object.assign(s.character, g.v); Object.assign(s.characterNeeds, g.ne); if (g.ms) { s.missionState.completedCampaignIds = g.ms.completedCampaignIds || []; Object.assign(s.missionState.stats, g.ms.stats); } Object.assign(s.environment, g.e); Object.assign(s.hotel, g.h); s.dicas = g.d || {}; return s; };

  /* ---------- traz os saves da primeira versão ---------- */
  function migra(v) {
    const s = inicial(); if (!v) return guarda(s); s.coins = +v.coins || 0; s.intelligence = Math.max(1, +v.intelligence || 1); s.xp = +v.xp || 0; const inv = {}; for (const k in v.inventory || {}) if (HA.ITENS[k]) inv[k] = v.inventory[k];
    const itens = Array.isArray(v.placedItems) ? v.placedItems : [], casa = itens.filter(p => p.mapId === 'house' && HA.ITENS[p.blueprintId]); const fixo = /^(h_|y9i5wr$|lj2fa$|30mly$|vbvy9h$|j2qov$|slcz68$|n8ammt$|r1fle6$|auqst$|wl69ss$|9evle$|bdpync$)/, mexeu = casa.some(p => !fixo.test(p.id)) || casa.length < 780;
    /* casa que nunca foi mexida ganha a planta nova; casa montada pela pessoa fica como está */
    if (casa.length && mexeu) s.placedItems = casa.map(p => ({ id: p.id, blueprintId: p.blueprintId, x: p.x, z: p.z, rotation: p.rotation || 0, mapId: 'house', ...(p.color ? { color: p.color } : {}) }));
    for (const p of itens) if (p.mapId && p.mapId !== 'house' && !/^(p_|cl_|ps_)/.test(p.id) && HA.ITENS[p.blueprintId]) inv[p.blueprintId] = (inv[p.blueprintId] || 0) + 1; /* o que estava em outros lugares volta para a mochila */
    s.inventory = inv; Object.assign(s.character, v.character); s.character.skinColor = HA.pele(s.character.skinColor); if (s.character.topStyle === 'labcoat' && s.character.topColor === '#ffffff') s.character.topColor = '#22526a'; if (v.characterNeeds) for (const k in s.characterNeeds) if (v.characterNeeds[k] >= 0) s.characterNeeds[k] = v.characterNeeds[k];
    if (v.missionState) { s.missionState.completedCampaignIds = (v.missionState.completedCampaignIds || []).slice(); Object.assign(s.missionState.stats, v.missionState.stats); } if (v.environment) for (const k of ['timeOfDay', 'season', 'weather', 'dayNightAuto']) if (v.environment[k] !== undefined) s.environment[k] = v.environment[k]; s.hotel.rep = ((s.missionState.stats.contractsDone || 0) * 2); return guarda(s);
  }

  let db = { v: 3, ativo: null, perfis: {} };
  const perfil = (nome, estado, op) => Object.assign({ id: novoId('p'), nome, criado: agora(), mudou: agora(), tempo: 0, conquistas: [], diario: [], pontos: [], estado }, op);
  function carrega() {
    const d = le(CHAVE); if (d && d.perfis && Object.keys(d.perfis).length) { db = d; return; }
    const a = le(V2); if (a && a.profiles) for (const p of Object.values(a.profiles)) { const n = perfil(p.name || 'Cientista', migra(p.state), { criado: p.createdAt || agora(), tempo: p.playTimeSec || 0, conquistas: p.achievements || [], diario: (p.activityLog || []).slice(0, 30).map(l => ({ t: l.at, x: l.text })), veio: 1 }); db.perfis[n.id] = n; if (p.id === a.activeProfileId) db.ativo = n.id; }
    else { const b = le(V1); if (b && b.state) { const n = perfil('Meu hotel', migra(b.state), { veio: 1 }); db.perfis[n.id] = n; db.ativo = n.id; } }
    if (!db.ativo) db.ativo = Object.keys(db.perfis)[0] || null;
  }
  const grava = () => { if (poe(CHAVE, db)) return true; for (const p of Object.values(db.perfis)) p.pontos = p.pontos.slice(0, 1); return poe(CHAVE, db); };
  const aplica = s => { for (const k in S) delete S[k]; Object.assign(S, s); };
  const P = HA.perfis = {
    lista: () => Object.values(db.perfis).sort((a, b) => b.mudou - a.mudou), ativo: () => db.perfis[db.ativo] || null, resumo: p => { const e = p.id === db.ativo && S.placedItems ? guarda(S) : p.estado; return { nivel: e.n, moedas: e.c, rep: (e.h || {}).rep || 0, feitas: Object.keys(((e.ms || {}).stats || {}).compoundsCrafted || {}).length, missoes: ((e.ms || {}).completedCampaignIds || []).length }; },
    abre(id) { if (db.ativo !== id) P.salva(); const p = db.perfis[id]; if (!p) return false; db.ativo = id; aplica(abre(p.estado)); p.mudou = agora(); grava(); HA.avisa('carregou'); return true; },
    novo(nome, visual) { if (db.ativo && S.placedItems) P.salva(); const s = inicial(); if (visual) Object.assign(s.character, visual); const p = perfil((nome || '').trim().slice(0, 28) || 'Meu hotel', guarda(s)); db.perfis[p.id] = p; db.ativo = p.id; aplica(s); P.anota('Abriu as portas do hotel'); grava(); HA.avisa('carregou'); return p; },
    salva() { const p = db.perfis[db.ativo]; if (!p || !S.placedItems) return false; p.estado = guarda(S); p.mudou = agora(); return grava(); },
    ponto(rotulo) { const p = P.ativo(); if (!p) return; P.salva(); p.pontos.unshift({ t: agora(), rotulo, estado: p.estado }); p.pontos.length = Math.min(5, p.pontos.length); grava(); },
    volta(id, i) { const p = db.perfis[id]; if (!p || !p.pontos[i]) return; if (id === db.ativo) P.ponto('Antes de voltar no tempo'); const g = p.pontos[id === db.ativo ? i + 1 : i] || p.pontos[p.pontos.length - 1]; p.estado = copia(g.estado); db.ativo = id; aplica(abre(p.estado)); grava(); HA.avisa('carregou'); },
    apaga(id) { if (!db.perfis[id]) return; delete db.perfis[id]; if (db.ativo === id) { db.ativo = (P.lista()[0] || {}).id || null; for (const k in S) delete S[k]; if (db.ativo) aplica(abre(db.perfis[db.ativo].estado)); HA.avisa('carregou'); } grava(); },
    renomeia(id, n) { if (db.perfis[id] && n.trim()) { db.perfis[id].nome = n.trim().slice(0, 28); grava(); } },
    anota(x) { const p = P.ativo(); if (!p) return; p.diario.unshift({ t: agora(), x }); p.diario.length = Math.min(60, p.diario.length); },
    exporta(id) { P.salva(); const p = db.perfis[id]; if (!p) return null; return { nome: 'hotel-alchy-' + p.nome.normalize('NFD').replace(/[^\w-]+/g, '-').toLowerCase() + '.json', texto: JSON.stringify({ hotelAlchy: 3, perfil: Object.assign({}, p, { pontos: [] }) }) }; },
    importa(txt) { let j; try { j = JSON.parse(txt); } catch (e) { return false; } let n = null; if (j && j.hotelAlchy === 3 && j.perfil && j.perfil.estado) { const q = j.perfil; n = perfil(String(q.nome || 'Hotel importado').slice(0, 28), guarda(abre(q.estado)), { tempo: +q.tempo || 0, conquistas: Array.isArray(q.conquistas) ? q.conquistas : [] }); } else if (j && (j.profile || j.state)) { const q = j.profile || j; if (!q.state) return false; n = perfil(String(q.name || 'Hotel importado').slice(0, 28), migra(q.state), { tempo: +q.playTimeSec || 0, conquistas: Array.isArray(q.achievements) ? q.achievements : [] }); } if (!n) return false; db.perfis[n.id] = n; grava(); return P.abre(n.id); },
    conta(dt) { const p = P.ativo(); if (p) p.tempo += dt; }
  };
  HA.inicial = inicial; HA._guarda = guarda; HA._abre = abre; HA._migra = migra;

  /* ---------- opções do aparelho (não vão no save) ---------- */
  const reduz = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  HA.opcoes = Object.assign({ qualidade: 'auto', som: .7, musica: .35, telas: reduz ? 'suaves' : 'completas', paredes: false }, le(OPC)); HA.salvaOpcoes = () => poe(OPC, HA.opcoes);

  /* ---------- contas do jogo ---------- */
  const st = () => S.missionState.stats, soma = (o, k, n) => { o[k] = (o[k] || 0) + n; };
  HA.tem = id => S.inventory[id] || 0; HA.ganha = (id, n) => { const v = HA.tem(id) + (n === undefined ? 1 : n); if (v > 0) S.inventory[id] = v; else delete S.inventory[id]; HA.avisa('mochila', id); };
  HA.precoVenda = id => { const i = HA.ITENS[id]; return !i ? 0 : i.cat === 'produto' ? i.preco : Math.max(1, Math.round(i.preco * .6)); };
  HA.xpNivel = () => S.intelligence * 120;
  HA.premia = (xp, gc) => { let subiu = 0; S.coins += gc || 0; S.xp += xp || 0; while (S.xp >= HA.xpNivel()) { S.xp -= HA.xpNivel(); S.intelligence++; S.coins += S.intelligence * 100; subiu++; } HA.avisa('moedas'); if (subiu) HA.avisa('nivel', S.intelligence); return subiu; };
  HA.registra = (tipo, k, n) => {
    const s = st(); n = n || 1;
    if (tipo === 'reacao') { s.crafts += n; const nova = !s.compoundsCrafted[k.faz]; soma(s.compoundsCrafted, k.faz, n); s.reagentsTotal += k.usa.length; for (const u of k.usa) soma(s.reagentsUsed, u, 1); soma(s.apparatusUsed, k.alvo, n); soma(s.apparatusCrafted, k.alvo, n); HA.avisa('progresso'); return nova; }
    if (tipo === 'uso') { s.apparatusOps += n; soma(s.apparatusUsed, k, n); } else if (tipo === 'movel') { s.furnitureTotal += n; soma(s.furnitureUsed, k, n); } else if (tipo === 'acao') soma(s.actionsUsed, k, n); else if (tipo === 'lugar') soma(s.mapsVisited, k, n); else if (tipo === 'colocou') s.itemsPlaced += n; else if (tipo === 'comprou') s.itemsBought += n; else if (tipo === 'hospede') s.contractsDone += n; HA.avisa('progresso');
  };
  HA.andamento = m => { const s = st(), t = m.tipo; let v = 0; if (t === 'crafts') v = s.crafts; else if (t === 'apparatusOps') v = s.apparatusOps; else if (t === 'furnitureTotal') v = s.furnitureTotal; else if (t === 'reagentsTotal') v = s.reagentsTotal; else if (t === 'uniqueCompounds') v = Object.keys(s.compoundsCrafted).length; else if (t === 'mapVisit') v = s.mapsVisited[m.chave] || 0; else if (t === 'compound_any') for (const k of m.chave) v += s.compoundsCrafted[k] || 0; else if (t === 'apparatusCraft') for (const k of m.chave) v += s.apparatusCrafted[k] || 0; return Math.min(m.meta, v); };
  HA.missaoAtual = () => HA.CAMPANHA.find(m => !S.missionState.completedCampaignIds.includes(m.id)) || null;
  HA.estrelas = () => { const r = S.hotel.rep; return r >= 60 ? 5 : r >= 34 ? 4 : r >= 16 ? 3 : r >= 5 ? 2 : 1; }; HA.repProxima = () => [5, 16, 34, 60, 60][HA.estrelas() - 1];
  /* diária do hotel: nível, estrelas e aparelhos diferentes em casa */
  HA.diaria = () => { const k = new Set(); for (const p of S.placedItems) { const i = HA.ITENS[p.blueprintId]; if (i && (i.tipo === 'equipment' || i.tipo === 'glassware')) k.add(i.id); } return 6 + S.intelligence * 3 + HA.estrelas() * 4 + Math.min(25, k.size * 2); };
  HA.conferirConquistas = () => { const p = P.ativo(); if (!p) return []; const n = []; for (const c of HA.CONQUISTAS) if (!p.conquistas.includes(c.id) && c.f(S) >= c.meta) { p.conquistas.push(c.id); n.push(c); } return n; };
  carrega();
})();
