// Regras do jogo: salvamento, recompensas, missões do dia e escolha das perguntas.
// Todas as funções recebem o salvamento e devolvem um novo, sem mexer no original.
(() => {
  'use strict';
  const EB = window.EB;
  const D = EB.dados;
  const CHAVE = 'echobound-save-v1', CHAVE_PLACAR = 'echobound-scoreboard-v1';
  const agora = () => new Date().toISOString();
  const codigo = p => p + '-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
  const missoes = Object.fromEntries(D.regioes.flatMap(r => r.missions).map(m => [m.id, m]));
  const regiao = id => D.regioes.find(r => r.id === id);
  const nivel = xp => 1 + Math.floor(xp / 300);
  const soma = s => Object.values(s).reduce((a, b) => a + b, 0);

  /* ---------- salvamento ---------- */
  const OPCOES = { music: 35, sfx: 65, voice: 80, subtitles: true, slowVoice: false, portugueseHints: true, highContrast: false, animacao: 'sistema', largeText: false, dyslexiaFont: false, semTempo: false };
  const novoDia = () => ({ date: EB.hoje(), progress: { signal: 0, battle: 0, answers: 0, help: 0, arcade: 0 }, claimed: [] });
  const novo = () => ({
    version: 8, journeyId: codigo('journey'), createdAt: agora(), playerName: 'Runner', avatar: 0, appearance: {}, suitColor: '#62f6ff', echoColor: '#62f6ff',
    learningMode: 'beginner', schoolMode: 'integrated', activePet: 'none', level: 1, xp: 0, coins: 160, echoes: 0,
    completedMissions: [], answeredNpcs: [], defeatedMobs: [], islandProgress: 0, unlockedRegions: ['neon'], inventory: ['Echo Lens'], drops: {}, ownedShopItems: [], equippedCosmetics: [],
    achievements: [], bossDefeated: false, introComplete: false, settings: { ...OPCOES }, scores: { story: 0, battle: 0, puzzle: 0, minigame: 0, daily: 0 }, scoreHistory: [], transmissionHistory: [],
    dailyState: novoDia(), arcade: { puzzlesCompleted: [], puzzleScores: {}, minigameBest: {}, minigamePlays: {} },
    stats: { challenges: 0, firstTryWins: 0, totalAttempts: 0, hintsUsed: 0, regionsRestored: 0, battlesWon: 0, battlesLost: 0, mobsDefeated: 0, playDays: 1, lastPlayed: EB.hoje() },
    skillMetrics: {}, helpHistory: [], questoes: {}, revisoes: 0,
  });

  // Uma ilha só conta quando o objetivo dela e os das anteriores foram cumpridos.
  function comIlhas(s) {
    let n = 0;
    for (const i of D.ilhas) {
      if (!(i.activityType === 'mission' ? s.completedMissions : s.answeredNpcs).includes(i.activityId)) break;
      n++;
    }
    return { ...s, islandProgress: Math.max(s.islandProgress, n) };
  }
  const comDia = s => (s.dailyState.date === EB.hoje() ? s : { ...s, dailyState: novoDia() });

  // Aceita salvamentos de todas as versões anteriores do jogo.
  function migrar(v) {
    const b = novo();
    const petsAntigos = { 'pet-lumi': 'pet-dog', 'pet-nox': 'pet-cat', 'pet-zip': 'pet-parrot' }, ativos = { pip: 'none', lumi: 'dog', nox: 'cat', zip: 'parrot' };
    const itens = [...new Set((v.ownedShopItems || []).map(i => petsAntigos[i] || i))];
    const pet = ativos[v.activePet] || v.activePet || 'none';
    const pontos = v.scores || { story: (v.completedMissions?.length || 0) * 220 + (v.bossDefeated ? 600 : 0), battle: (v.defeatedMobs?.length || 0) * 180 };
    const { reducedMotion, ...opcoes } = v.settings || {};
    return comDia(comIlhas({
      ...b, ...v, version: 8, journeyId: v.journeyId || b.journeyId, appearance: EB.aparencia.normalizar(v.appearance), learningMode: v.learningMode || 'beginner', schoolMode: D.modos[v.schoolMode] ? v.schoolMode : 'integrated',
      ownedShopItems: itens, activePet: itens.includes('pet-' + pet) ? pet : 'none', equippedCosmetics: v.equippedCosmetics || (itens.includes('runner-cape') ? ['runner-cape'] : []),
      completedMissions: v.completedMissions || [], answeredNpcs: v.answeredNpcs || [], defeatedMobs: v.defeatedMobs || [], islandProgress: v.islandProgress || 0, drops: v.drops || {}, achievements: v.achievements || [], inventory: v.inventory || b.inventory,
      scores: { ...b.scores, ...pontos }, scoreHistory: v.scoreHistory || [], transmissionHistory: v.transmissionHistory || [], helpHistory: v.helpHistory || [], skillMetrics: v.skillMetrics || {},
      dailyState: v.dailyState ? { ...b.dailyState, ...v.dailyState, progress: { ...b.dailyState.progress, ...v.dailyState.progress }, claimed: v.dailyState.claimed || [] } : b.dailyState,
      arcade: { ...b.arcade, ...v.arcade }, settings: { ...b.settings, ...(reducedMotion ? { animacao: 'reduzida' } : {}), ...opcoes }, stats: { ...b.stats, ...v.stats }, questoes: v.questoes || {}, revisoes: v.revisoes || 0,
    }));
  }
  function ler(chave) {
    let texto = null;
    try { texto = localStorage.getItem(chave); return JSON.parse(texto); }
    catch { try { if (texto) localStorage.setItem(chave + '-danificado', texto); } catch { /* sem espaço */ } return null; } // guarda uma cópia do que não deu para ler
  }
  function gravar(chave, v) { try { localStorage.setItem(chave, JSON.stringify(v)); return true; } catch { return false; } }

  const carregar = () => { const v = ler(CHAVE); return v && typeof v === 'object' && (v.journeyId || v.playerName) ? migrar(v) : null; };
  const salvar = s => gravar(CHAVE, s);
  const lerPlacar = () => { const v = ler(CHAVE_PLACAR); return Array.isArray(v) ? v.filter(r => r?.journeyId && r.scores) : []; };
  function atualizarPlacar(lista, s) {
    const eu = { journeyId: s.journeyId, playerName: s.playerName, avatar: s.avatar, appearance: s.appearance, suitColor: s.suitColor, schoolMode: s.schoolMode, level: s.level, scores: s.scores, scoreHistory: s.scoreHistory, total: soma(s.scores), lastPlayed: agora() };
    const l = [eu, ...lista.filter(r => r.journeyId !== s.journeyId)].sort((a, b) => b.total - a.total || String(b.lastPlayed).localeCompare(String(a.lastPlayed))).slice(0, 50);
    gravar(CHAVE_PLACAR, l);
    return l;
  }
  const abrirDia = s => ({ ...s, stats: { ...s.stats, playDays: s.stats.playDays + (s.stats.lastPlayed === EB.hoje() ? 0 : 1), lastPlayed: EB.hoje() } });

  /* ---------- pontos e missões do dia ---------- */
  const DIARIAS = [
    { id: 'signal', title: 'Conclua uma missão', goal: 1, score: 80, coins: 18, icon: 'fragmento' },
    { id: 'battle', title: 'Vença uma batalha', goal: 1, score: 100, coins: 22, icon: 'espada' },
    { id: 'answers', title: 'Acerte cinco respostas', goal: 5, score: 120, coins: 25, icon: 'certo' },
    { id: 'help', title: 'Peça uma dica ao Echo ou ao pet', goal: 1, score: 60, coins: 15, icon: 'fala' },
    { id: 'arcade', title: 'Jogue no Arcade', goal: 1, score: 140, coins: 30, icon: 'jogo' },
  ];
  // Três por dia, sorteadas pela data: iguais o dia inteiro.
  const diariasDeHoje = (data = EB.hoje()) => EB.embaralhar(DIARIAS, 'dia' + data).slice(0, 3);

  function pontuar(s, categoria, n, rotulo) {
    if (n <= 0) return s;
    return { ...s, scores: { ...s.scores, [categoria]: s.scores[categoria] + n }, scoreHistory: [{ id: codigo('score'), category: categoria, amount: n, label: rotulo, createdAt: agora() }, ...s.scoreHistory].slice(0, 120) };
  }
  function avancarDia(s, id, n = 1) {
    s = comDia(s);
    if (!n) return s;
    const progress = { ...s.dailyState.progress, [id]: s.dailyState.progress[id] + n };
    const prontas = diariasDeHoje().filter(d => progress[d.id] >= d.goal && !s.dailyState.claimed.includes(d.id));
    s = { ...s, dailyState: { ...s.dailyState, progress, claimed: [...s.dailyState.claimed, ...prontas.map(d => d.id)] } };
    for (const d of prontas) s = { ...pontuar(s, 'daily', d.score, 'Missão do dia: ' + d.title), coins: s.coins + d.coins };
    return s;
  }
  const ganharXp = (s, n) => ({ ...s, xp: s.xp + n, level: nivel(s.xp + n) });
  const emblema = (s, ...ids) => ({ ...s, achievements: [...new Set([...s.achievements, ...ids.filter(Boolean)])] });
  const contar = (s, muda) => ({ ...s, stats: { ...s.stats, ...Object.fromEntries(Object.entries(muda).map(([k, n]) => [k, (s.stats[k] || 0) + n])) } });

  /* ---------- perguntas ---------- */
  const doAno = (s, ano) => s.schoolMode === 'integrated' || D.modos[s.schoolMode].grade === ano;
  const perguntasDe = (s, idRegiao) => D.perguntas.filter(q => (s.schoolMode === 'integrated' ? !idRegiao || q.region === idRegiao : doAno(s, q.grade)));
  const precisaRever = r => !!r && r.e > 0 && r.s < 2;
  // Primeiro o que ela errou, depois o que nunca viu, por fim o que já sabe. Sem repetir antes de esgotar.
  function sortear(s, lista, n) {
    const peso = q => { const r = s.questoes[q.id]; return precisaRever(r) ? 0 : !r ? 1 : 2 + Math.min(3, r.s) * 0.4; };
    const ordem = EB.embaralhar(lista).map((q, i) => ({ q, k: peso(q) + (i / lista.length) * 1.4 })).sort((a, b) => a.k - b.k).map(x => x.q);
    return Array.from({ length: Math.min(n, ordem.length) }, (_, i) => ({ ...ordem[i], options: EB.embaralhar(ordem[i].options) }));
  }
  // questoes[id] = { c: acertos, e: erros, s: acertos seguidos }
  function anotarResposta(s, id, certo) {
    const r = s.questoes[id] || { c: 0, e: 0, s: 0 };
    const n = { c: r.c + (certo ? 1 : 0), e: r.e + (certo ? 0 : 1), s: certo ? r.s + 1 : 0 };
    s = { ...s, questoes: { ...s.questoes, [id]: n } };
    if (precisaRever(r) && !precisaRever(n)) { s = { ...s, revisoes: (s.revisoes || 0) + 1 }; if (s.revisoes >= 10) s = emblema(s, 'review-10'); }
    return s;
  }
  const caderno = s => D.perguntas.filter(q => precisaRever(s.questoes[q.id]));
  function desempenho(s) {
    const t = {};
    for (const q of D.perguntas) {
      const r = s.questoes[q.id];
      if (!r) continue;
      const k = (t[q.grade + q.topic] ||= { topic: q.topic, grade: q.grade, c: 0, e: 0 });
      k.c += r.c; k.e += r.e;
    }
    return Object.values(t).map(k => ({ ...k, total: k.c + k.e, taxa: k.c / (k.c + k.e) })).sort((a, b) => a.taxa - b.taxa || b.total - a.total);
  }

  /* ---------- acontecimentos ---------- */
  function concluirMissao(s, m, r) {
    const antiga = s.completedMissions.includes(m.id);
    const h = s.skillMetrics[m.type] || { attempts: 0, successes: 0, hints: 0 };
    s = { ...s, skillMetrics: { ...s.skillMetrics, [m.type]: { attempts: h.attempts + r.attempts, successes: h.successes + 1, hints: h.hints + r.hints } } };
    s = contar(s, { challenges: 1, totalAttempts: r.attempts, firstTryWins: r.attempts === 1 ? 1 : 0, hintsUsed: r.hints });
    if (!antiga) {
      const feitas = [...s.completedMissions, m.id], reg = regiao(m.region), inteira = reg.missions.every(x => feitas.includes(x.id));
      const proxima = { neon: 'whisper', whisper: 'clockwork' }[m.region];
      s = ganharXp({ ...s, completedMissions: feitas, coins: s.coins + m.reward.coins, echoes: s.echoes + m.reward.echoes, inventory: [...s.inventory, m.reward.item], unlockedRegions: [...new Set([...s.unlockedRegions, ...(inteira && proxima ? [proxima] : [])])] }, m.reward.xp);
      if (inteira) s = contar(s, { regionsRestored: 1 });
      s = emblema(s, 'first-echo', r.attempts === 1 && 'clean-signal', inteira && m.region === 'neon' && 'harbor-restored', inteira && m.region === 'whisper' && 'forest-restored', s.echoes >= 6 && 'all-fragments');
      s = pontuar(s, 'story', Math.max(100, 260 - (r.attempts - 1) * 25 - r.hints * 12), 'Missão: ' + m.titulo);
    }
    return comIlhas(avancarDia(avancarDia(s, 'signal'), 'answers'));
  }
  function vencerCriatura(s, mob, r) {
    const antiga = s.defeatedMobs.includes(mob.id);
    s = contar(s, { battlesWon: 1, challenges: 1, totalAttempts: r.turns });
    if (!antiga) {
      const drops = { ...s.drops };
      mob.reward.drops.forEach(d => { drops[d.id] = (drops[d.id] || 0) + d.amount; });
      const vencidas = [...s.defeatedMobs, mob.id];
      s = contar(ganharXp({ ...s, drops, defeatedMobs: vencidas, coins: s.coins + mob.reward.coins }, mob.reward.xp), { mobsDefeated: 1 });
      s = emblema(s, 'first-battle', D.mobs.every(m => vencidas.includes(m.id)) && 'mob-hunter');
      s = pontuar(s, 'battle', 120 + mob.level * 35 + r.correct * 12, 'Batalha: ' + mob.name);
    }
    return avancarDia(avancarDia(s, 'battle'), 'answers', r.correct);
  }
  // Junta a ficha do morador com a conversa do ano do aluno. No modo integrado, vale o ano da região.
  function morador(s, npc) {
    const daRegiao = { neon: 6, whisper: 7, clockwork: npc.island === 'tomorrow-spire' ? 9 : 8 }[npc.region];
    const [greeting, english, question, options, success, hint] = D.conversas[npc.id][D.modos[s.schoolMode].grade || daRegiao];
    return { ...npc, greeting, english, question, options, answer: options[0], success, hint };
  }
  function responderMorador(s, npc) {
    if (s.answeredNpcs.includes(npc.id)) return s;
    s = { ...s, answeredNpcs: [...s.answeredNpcs, npc.id], coins: s.coins + npc.reward.coins };
    return comIlhas(avancarDia(pontuar(s, 'story', npc.reward.score, 'Conversa: ' + npc.name), 'answers'));
  }
  // A revanche contra o Guardião é treino: XP, moedas e pontos só na primeira vitória.
  function vencerGuardiao(s, erros) {
    if (s.bossDefeated) return avancarDia(contar(s, { challenges: 1 }), 'answers', 3);
    s = contar(ganharXp({ ...s, bossDefeated: true, coins: s.coins + 180, inventory: [...new Set([...s.inventory, 'Warden Core'])] }, 320), { challenges: 1, totalAttempts: erros + 1 });
    return avancarDia(pontuar(emblema(s, 'warden'), 'story', Math.max(350, 650 - erros * 20), 'Confronto final: Guardião de Estática'), 'answers', 3);
  }
  const cofresDe = s => D.cofres.filter(c => doAno(s, c.grade));
  function abrirCofre(s, c, pontos) {
    if (s.arcade.puzzlesCompleted.includes(c.id)) return s;
    const feitos = [...s.arcade.puzzlesCompleted, c.id];
    s = contar({ ...s, arcade: { ...s.arcade, puzzlesCompleted: feitos, puzzleScores: { ...s.arcade.puzzleScores, [c.id]: pontos } } }, { challenges: 1 });
    if (cofresDe(s).every(x => feitos.includes(x.id))) s = emblema(s, 'all-vaults');
    return avancarDia(avancarDia(pontuar(s, 'puzzle', pontos, 'Cofre: ' + c.title), 'arcade'), 'answers');
  }
  function terminarJogo(s, j, pontos, certas, rodadas) {
    const recorde = s.arcade.minigameBest[j.id] || 0;
    s = contar({ ...s, arcade: { ...s.arcade, minigameBest: { ...s.arcade.minigameBest, [j.id]: Math.max(recorde, pontos) }, minigamePlays: { ...s.arcade.minigamePlays, [j.id]: (s.arcade.minigamePlays[j.id] || 0) + 1 } } }, { challenges: 1, totalAttempts: rodadas });
    return avancarDia(avancarDia(pontuar(s, 'minigame', pontos - recorde, 'Novo recorde: ' + j.title), 'arcade'), 'answers', certas);
  }

  /* ---------- mercado ---------- */
  const item = id => D.loja.find(i => i.id === id);
  const vestir = (s, i) => ({ ...s, equippedCosmetics: [...s.equippedCosmetics.filter(x => item(x)?.slot !== i.slot), i.id] });
  function usarItem(s, id) {
    const i = item(id);
    if (!i || !s.ownedShopItems.includes(id)) return s;
    if (i.kind === 'pet') return { ...s, activePet: s.activePet === id.slice(4) ? 'none' : id.slice(4) };
    if (i.slot === 'echo') return { ...s, echoColor: s.echoColor === i.color ? '#62f6ff' : i.color };
    if (i.kind === 'cosmetic') return s.equippedCosmetics.includes(id) ? { ...s, equippedCosmetics: s.equippedCosmetics.filter(x => x !== id) } : vestir(s, i);
    return s;
  }
  function comprar(s, id) {
    const i = item(id);
    if (!i || s.ownedShopItems.includes(id) || s.coins < i.price) return s;
    s = { ...s, coins: s.coins - i.price, ownedShopItems: [...s.ownedShopItems, id] };
    return i.kind === 'help' ? s : usarItem(s, id);
  }
  const emUso = (s, i) => (i.kind === 'pet' ? s.activePet === i.id.slice(4) : i.slot === 'echo' ? s.echoColor === i.color : i.kind === 'help' ? s.ownedShopItems.includes(i.id) : s.equippedCosmetics.includes(i.id));

  /* ---------- registro de falas ---------- */
  function anotarFala(s, tipo, onde, quem, texto) {
    texto = (texto || '').trim();
    const u = s.transmissionHistory[0];
    if (!texto || (u && u.missionId === onde && u.text === texto)) return s;
    return { ...s, transmissionHistory: [{ id: codigo('line'), kind: tipo, missionId: onde, speaker: quem, text: texto, createdAt: agora() }, ...s.transmissionHistory].slice(0, 80) };
  }
  const pedirAjuda = (s, onde, quem, texto) => avancarDia(anotarFala(s, 'help', onde, quem, texto), 'help');

  EB.regras = {
    novo, carregar, salvar, lerPlacar, atualizarPlacar, abrirDia, comDia, migrar, soma, nivel, missoes, regiao, item, OPCOES, DIARIAS, diariasDeHoje,
    perguntasDe, sortear, anotarResposta, caderno, desempenho, doAno, cofresDe,
    concluirMissao, vencerCriatura, morador, responderMorador, vencerGuardiao, abrirCofre, terminarJogo, comprar, usarItem, emUso, anotarFala, pedirAjuda, contar,
    pet: s => D.pets.find(p => p.id === s.activePet) || null,
  };
})();
