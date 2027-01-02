import {moduleActions} from './ui/module-actions.js';
import {sandboxOptions} from './ui/sandbox-options.js';
import {normalizeSandbox} from './sim/sandbox.js';
import {SPEEDS,calendarClock,calendarElapsedDay,calendarDuration,CLOCK_EXPLANATION} from './sim/calendar.js';
import {brandAccent} from './data/branding.js';
import {brandPicker} from './ui/branding.js';
// Ponto de entrada: menu, HUD, navegação, relógio de simulação (separado do FPS), saves e entrada.
import { syncModelLifecycle } from './sim/model-lifecycle.js';
import { h, fill, num, short, usd, pct, dateStr, tag, btn, toast, RES, initTips, bar, meter, stat, refreshReadouts, liveReadout } from './ui/dom.js';
import { icone, logo } from './ui/icones.js';
import { niveisVisiveis, nomeNivel } from './sim/niveis.js';
import { createWorld } from './render/world.js';
import { newGame } from './sim/state0.js';
import { step, offline, updateMissions } from './sim/game.js';
import { on, now, note, sandboxUnlimited, MAX_SANDBOX_CASH } from './sim/core.js';
import { save, load, meta } from './sim/save.js';
import * as I from './sim/infra.js';
import * as Mk from './sim/market.js';
import { departmentActivity } from './sim/work.js';
import { readyCount } from './sim/deliveries.js';
import { dayLight, weatherAt, formatLocalHour } from './sim/daylight.js';
import { addNotification } from './sim/notifications.js';
import { createNotifications } from './ui/notifications.js';
import {createHudReadouts} from './ui/hud-metrics.js';
import { createTVNews } from './ui/tv-news.js';
import * as So from './sim/society.js';
import { MISSIONS, ACH } from './sim/missions.js';
import { REGIONS } from './data/regions.js';
import { SPECS, DIFFS, GOALS, MODES, CHALLENGES } from './data/market.js';
import { MODULES } from './data/hardware.js';
import { ROLES, AGENT_ROLES, SK } from './data/people.js';
import { painel, modelos, trabalho, pessoas, agentCard, personCard } from './ui/panelsA.js';
import { hardware, construir, laboratorio } from './ui/panelsB.js';
import { produtos, mercado, pesquisa, financas, sociedade, noticias, mundo, enciclopedia, ajustes } from './ui/panelsC.js';
import { HUBS, MISSAO, hubDe, pagina, painelHub, enxugar } from './ui/nav.js';
import { montarBuscaMenu } from './ui/menu-search.js';
import * as A from './audio.js';
import { getModel } from './sim/compute.js';

const PANELS = [painel, trabalho, modelos, pessoas, hardware, construir, laboratorio, produtos, mercado, pesquisa, financas, sociedade, noticias, mundo, enciclopedia, ajustes];
/** Navegação: cinco destinos na lateral e o menu no topo (ver ui/nav.js). Cada um abre uma lista; cada linha, uma tela */
const grupoDe = id => hubDe(id), TRILHO = HUBS.filter(q => !q.fora);
for (const q of HUBS) PANELS.push(painelHub(q, (id, aba) => badge(id) && pagina(id)[1] === aba, q.id === 'empresa' ? G => G.S.decisions.map(d => G.decisionCard(d)) : null));

// ---------- opções persistentes
const OPT_KEY = 'aiidle.opts';
const opts = Object.assign({ quality: 'medio', auto: true, reduce: matchMedia('(prefers-reduced-motion: reduce)').matches, contrast: false, bigtext: false, bubbles: true, departments: true, muted: false, vol: null, missionHidden: false }, JSON.parse(localStorage.getItem(OPT_KEY) || '{}'));
const saveOpts = () => localStorage.setItem(OPT_KEY, JSON.stringify(opts));
function applyOpts() { document.body.classList.toggle('reduce', !!opts.reduce); document.body.classList.toggle('contrast', !!opts.contrast); document.body.classList.toggle('bigtext', !!opts.bigtext); }
const marca = c => document.documentElement.style.setProperty('--acc', brandAccent(c));
applyOpts(); A.initAudio(opts.vol); A.setMuted(opts.muted);
if (!localStorage.getItem(OPT_KEY)) { const gl = document.createElement('canvas').getContext('webgl2'); const r = gl?.getParameter(gl.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL || 0x1F01) || ''; if (/GT \d{3}\b|Intel|HD Graphics|llvmpipe|SwiftShader|Mali|Adreno/i.test(r) || (navigator.hardwareConcurrency || 4) <= 4) opts.quality = 'baixo'; }

// ---------- estado global da interface
let S = null, speed = 0, lastSpeed = 1, acc = 0;

const app = document.getElementById('app');
const G = { form: {}, opts, saveOpts, applyOpts, view: 'site', panel: null, tab: null, ACH, get S() { return S; } };
const DEMO = (() => { const d = newGame({ seed: 5, name: 'Demo' }); const st = d.sites[0]; for (const [t, x, y] of [['reuniao', 0, 5], ['cafe', 7, 0], ['sofa', 8, 5], ['estante', 0, 0], ['holo', 4, 5], ['arte', 9, 3]]) if (I.fits(st, t, x, y, 0)) st.mods.push({ id: 'dm' + x + y, t, x, y, r: 0 }); return d; })();
const world = createWorld(document.getElementById('stage'), () => S || DEMO, { ...opts, get paused() { return !!S && speed === 0; }, get simulationSpeed() { return S ? SPEEDS[speed] : 1; }, get quality() { return opts.quality; }, set quality(v) { opts.quality = v; }, get auto() { return opts.auto; }, get reduce() { return opts.reduce; }, get bubbles() { return opts.bubbles; }, get departments(){ return opts.departments; }, onQuality: q => { toast(`Qualidade gráfica reduzida para "${q}" para manter a fluidez.`, 'info'); saveOpts(); } });
G.world = world; G.openNotifications = () => notificationsUI?.open();

// ---------- HUD
let hudReadouts,tvNews, notificationsUI, top, rail, panelEl, bottom, missionEl, inspEl, andaresEl, alertsEl, buildEl, overEl, camadasEl, kp = {}, assin = {};
const VEL = ['Pausar', '1×', '4×', '16×', '48×'], CAMADAS = [['normal', 'Nenhuma'], ['calor', 'Calor'], ['energia', 'Energia'], ['rede', 'Rede'], ['agua', 'Água']];
/** Redesenha um trecho só quando a assinatura muda, para não derrubar cliques e animações */
const seMudou = (k, v, f) => { const s = JSON.stringify(v); if (assin[k] !== s) { assin[k] = s; f(); } };
function buildHUD() {
  app.innerHTML = ''; kp = {}; assin = {}; marca(S.company.color);
  hudReadouts=createHudReadouts();
  const ind = (k,n,ir,dica)=>{const b=h('b','—');kp[k]=b;const line=k==='usuarios'?hudReadouts.userLine:k==='tarefas'?hudReadouts.taskLine:null;const el=h('button.kpi'+(line?'.kpi-metric.kpi-'+k:''),{type:'button',onclick:()=>go(...ir),'data-t':dica},h('small',n),b,line);if(k==='usuarios')hudReadouts.bindUsers(el);if(k==='tarefas')hudReadouts.bindTasks(el);return el;};
  tvNews = createTVNews(G,()=>go('noticias','Manchetes'));
  G.replayNews = n => { notificationsUI?.close(); closePanel(); inspect(null); tvNews.replay(n); };
  notificationsUI = createNotifications(G, n => { if (n.site) { world.show(n.site); if(n.link==='construir')G.form.site=n.site; else G.form['mail.site'] = n.site; } go(n.link, n.tab); }, () => { if (G.panel) closePanel(); });
  top = h('header.top', h('div.brand', logo(S.company.color,S.company.logo), h('b', S.company.name)),
    h('div.kpis', h('button.kpi', { type: 'button', onclick: () => go('financas', 'Resultado'), 'data-t': 'Dinheiro disponível e resultado do último mês fechado.' }, kp.caixa = h('b', '—'), kp.mes = h('b.mes', '—')), ind('usuarios', 'Usuários', ['produtos'], 'Pessoas usando seus produtos.'),ind('fama','Fama',['painel','Visão geral'],'Reconhecimento de mercado por usuários, tarefas, modelos, pesquisa e divulgação. Não é confiança.'),ind('tarefas','Entregues',['trabalho','Tarefas'],'Encomendas entregues corretamente.')),
    h('div.clock', { role: 'group', 'aria-label': 'Tempo',title:CLOCK_EXPLANATION,'data-t':CLOCK_EXPLANATION }, h('span.date'), h('button.spd.play', { type: 'button', onclick: () => setSpeed(speed ? 0 : lastSpeed) }), h('button.spd.vel', { type: 'button', onclick: () => setSpeed(lastSpeed % 4 + 1) })),
    notificationsUI.trigger, h('button.iconbtn', { type: 'button', 'data-g2': 'menu', title: 'Menu: salvar, som, imagem e ajuda', 'aria-label': 'Menu', onclick: () => toggleGrupo(HUBS.at(-1)) }, icone('menu', 19)));
  rail = h('nav.rail', { 'aria-label': 'Navegação' }, TRILHO.map((q, i) => h('button', { type: 'button', 'data-g2': q.id, title: `${q.n} (F${i + 1})`, onclick: () => toggleGrupo(q) }, icone(q.id, 22), q.n)));
  panelEl = h('section.panel.closed', { id: 'panel', 'aria-live': 'off', tabIndex: -1 });
  camadasEl = h('div.pop', { hidden: true });
  bottom = h('div.bottom', h('button.ticker', { type: 'button', onclick: () => go('noticias', 'Manchetes'), title: 'Abrir notícias' }),
    h('button.weather-chip',{type:'button',onclick:()=>go('mundo','Clima'),title:'Horário local e clima da instalação','aria-label':'Clima local'}),
    h('div.views', camadasEl, h('button', { type: 'button', 'data-camadas': 1, onclick: () => { camadasEl.hidden = !camadasEl.hidden; } }, icone('camadas', 17), h('span', 'Camadas'))),
    h('div.views', h('button', { type: 'button', 'data-vista': 1, onclick: () => setView(G.view === 'site' ? 'globe' : 'site') })));
  missionEl = h('aside.mission', { hidden: true, 'aria-live': 'polite' }); alertsEl = h('div.alerts'); inspEl = h('aside.insp', { hidden: true }); buildEl = h('div.buildbar', { hidden: true }); overEl = h('div'); andaresEl = h('div.andares', { hidden: true, role: 'group', 'aria-label': 'Andares' });
  app.append(top, rail, panelEl, notificationsUI.drawer, bottom, andaresEl, missionEl, alertsEl, inspEl, buildEl, tvNews.panel, overEl); refreshHUD();
}
function indicador(k, txt, cls = '') { const b = kp[k]; if (b.textContent === txt && b.dataset.c === cls) return; const era = b.textContent; b.textContent = txt; b.dataset.c = cls; b.className = (k === 'mes' ? 'mes ' : '') + cls; if (era !== '—' && !['caixa','usuarios','tarefas'].includes(k)) { void b.offsetWidth; b.classList.add('pulso'); } }
function refreshHUD() {
  if (!S || !top) return; updateMissions(S); notificationsUI?.update(); if (G.panel) refreshReadouts(panelEl); if (!inspEl.hidden) refreshReadouts(inspEl); const M = S.months[S.months.length - 1], prof = M ? M.rev - M.exp : 0;
  indicador('caixa', usd(S.cash) + (sandboxUnlimited(S) ? ' ∞' : ''), S.cash < 0 ? 'dn' : ''); indicador('mes', M ? (prof > 0 ? '+' : '') + usd(prof) + '/mês op.' : '', prof > 0 ? 'up' : prof < 0 ? 'dn' : ''); indicador('usuarios', short(Mk.currentUsers(S))); indicador('fama',num(Mk.fame(S).score,0)+'/100'); indicador('tarefas',short(S.stat.jobsOk||0)); hudReadouts.update(S,Mk.currentUsers(S),S.stat.jobsOk||0);
  seMudou('data', [now(S)], () => fill(top.querySelector('.date'), dateStr(now(S)), h('small', calendarClock(S))));
  seMudou('vel', [speed, lastSpeed], () => { const b = top.querySelector('.play'); b.classList.toggle('parado', !speed); fill(b, icone(speed ? 'pausa' : 'toca', 17)); b.title = (speed ? 'Pausar' : 'Continuar') + ' (Espaço)'; b.setAttribute('aria-label', speed ? 'Pausar' : 'Continuar'); const v = top.querySelector('.vel'); v.textContent = VEL[speed || lastSpeed]; v.title = 'Mudar a velocidade (teclas 1 a 4). '+CLOCK_EXPLANATION; v.setAttribute('aria-label', `Velocidade ${VEL[speed || lastSpeed]}. Mudar`); });
  const gr = G.panel && grupoDe(G.panel)?.id, av = TRILHO.map(q => [...q.p, ...q.mais].some(l => badge(l[0])));
  seMudou('rail', [gr, av], () => { top.querySelector('[data-g2]').classList.toggle('on', gr === 'menu'); rail.querySelectorAll('button').forEach((b, i) => { b.classList.toggle('on', b.dataset.g2 === gr); b.querySelector('.dot')?.remove(); if (av[i]) b.appendChild(h('span.dot')); }); });
  const tecnico = gr === 'infra' || world.overlay !== 'normal'; seMudou('vista', [G.view, world.overlay, tecnico], () => {
    { const b = bottom.querySelector('[data-vista]'), s = G.view === 'site'; fill(b, icone(s ? 'mundo' : 'local', 17), s ? 'Ver globo' : 'Voltar ao local'); b.title = 'Tecla G'; } const c = bottom.querySelector('[data-camadas]'), nome = CAMADAS.find(x => x[0] === world.overlay)[1]; c.classList.toggle('on', world.overlay !== 'normal'); c.lastChild.textContent = world.overlay === 'normal' ? 'Camadas' : nome; c.parentNode.hidden = G.view !== 'site' || !tecnico;
    fill(camadasEl, CAMADAS.map(([k, n]) => h('button' + (k === world.overlay ? '.on' : ''), { type: 'button', onclick: () => { world.setOverlay(k); camadasEl.hidden = true; refreshHUD(); if (G.panel === 'construir') renderPanel(true); } }, n)));
  });
  const sitio = S.sites.find(s => s.id === world.site), nv = sitio ? niveisVisiveis(sitio) : []; andaresEl.hidden = G.view !== 'site' || nv.length < 2;
  const reg=(G.view==='site'?sitio?.region:null)||S.company.region, l=dayLight(S,reg), weather=weatherAt(S,reg), celsius=Math.round(weather.temp);
  seMudou('climaLocal',[reg,l.hour,l.period,celsius,weather.label],()=>{
    const b=bottom.querySelector('.weather-chip'),icon=weather.storm>.45?'raio':weather.snow>.2?'neve':weather.rain>.18?'chuva':weather.cloud>.6?'nuvem':l.daylight<.25?'lua':'sol';
    fill(b,icone(icon,18),h('span.weather-main',formatLocalHour(l.hour)+' · '+celsius+' °C'),h('small.weather-desc',weather.label));
    b.setAttribute('aria-label',`${REGIONS[reg].n}: ${formatLocalHour(l.hour)}, ${celsius} graus Celsius, ${weather.label}. Abrir clima`);
  });
  seMudou('andares', [nv, world.nivel], () => fill(andaresEl, [['f', 'Prédio'], ...nv.map(f => [f, nomeNivel(f)])].map(([f, nome]) => h('button' + (world.nivel === f ? '.on' : ''), { type: 'button', onclick: () => G.nivel(f) }, nome))));
  const n = S.news[0]; seMudou('noticia', [n?.t, n?.kind], () => fill(bottom.querySelector('.ticker'), n ? h('span.novo', n.kind === 'ficcao' ? n.t : [h('b', So.kindName(n.kind)), '  ' + n.t]) : ''));
  const m = MISSIONS[S.missions.cur], some = !m || opts.missionHidden || G.view !== 'site' || !!G.panel || !buildEl.hidden;
  seMudou('missao', [m?.id, some], () => { missionEl.hidden = some; if (!some) fill(missionEl, h('small', 'Próximo passo'), h('h4', { 'data-t': m.learn }, m.t), h('p', m.d), btn('Ir', () => G.missao(m), { cls: 'sm pri' }), h('button.iconbtn.x', { type: 'button', 'aria-label': 'Ocultar missão', title: 'Ocultar', onclick: () => { opts.missionHidden = true; saveOpts(); refreshHUD(); } }, icone('fechar', 15))); });
  // avisos: uma linha cada, clicáveis por inteiro
  const al = []; if (S.decisions.length) al.push([S.decisions[0].t, 'h.empresa']); if (S.strike) al.push(['Greve em andamento', 'pessoas', null, 1]);
  const tired = S.staff.filter(p => p.energy < 25 && !p.off).length; if (tired) al.push([tired === 1 ? 'Uma pessoa está exausta' : `${tired} pessoas exaustas`, 'pessoas', null, 1]);
  if (S.cash < 0) al.push([`Caixa negativo há ${calendarDuration(S.bankrupt*24)}`, 'financas', 'Crédito', 1]);
  for (const st of S.sites) if (st.live.hot || st.live.over || st.live.seco) al.push([`${st.name}: ${st.live.hot ? 'desligada por calor' : st.live.over ? 'potência insuficiente' : 'falta água para as torres'}`, 'construir', st.live.seco && !st.live.hot ? 'Água' : null, 1, st.id]);
  const recentSecurity=(S.securityLog||[]).find(e=>e.kind&&e.kind!=='digital'&&S.hour-e.hour<6);
  if(recentSecurity)al.push([recentSecurity.name+': incidente de segurança','construir','Segurança',1,recentSecurity.site]);
  const secSite=S.sites.find(s=>s.live.secUntil>S.hour);
  if(secSite)al.push([secSite.name+': interrupção digital','construir','Segurança',1,secSite.id]);
  if (S.tasks.some(t => t.wait)) al.push(['Uma tarefa espera sua decisão', 'trabalho']);
  const esconde = !inspEl.hidden || !buildEl.hidden || !al.length; alertsEl.hidden = esconde;
  seMudou('avisos', al, () => fill(alertsEl, al.slice(0, 2).map(([tx, id, aba, ruim, lugar]) => h('button.alerta', { type: 'button', onclick: () => { if (lugar) world.show(lugar); go(id, aba); } }, h('span.dot' + (ruim ? '.b' : '')), tx, icone('seta', 15)))));
}
document.addEventListener('pointerdown', e => { if (camadasEl && !camadasEl.hidden && !camadasEl.parentNode.contains(e.target)) camadasEl.hidden = true; });
const badge = id => ({ trabalho: S.tasks.some(t => t.wait) || (S.offers.length > 0 && !S.tasks.length), pessoas: !!S.strike, painel: S.decisions.length > 0, sociedade: Object.values(S.society).some(r => r.protests.length), hardware: readyCount(S) > 0 || S.stock.length > 0 || S.sites.some(s => s.servers.some(v => v.state === 'falha')) }[id]);

// ---------- painéis
function toggleGrupo(q) { if (G.panel && grupoDe(G.panel) === q) closePanel(); else go('h.' + q.id); }
/** Desloca a cena para o centro da área livre ao lado do painel */
const centralizar = () => { const largo = panelEl.classList.contains('wide'); document.body.classList.toggle('com-painel', !!G.panel); document.body.classList.toggle('com-largo', !!G.panel && largo); world.deslocar(G.panel && innerWidth > 900 ? -(largo ? 712 : 452) / 2 : 0); };
function go(id, tab) { notificationsUI?.close(); const P = PANELS.find(p => p.id === id); if (!P) return; const novo = G.panel !== id; if (!G.panel) A.sfx('open'); G.panel = id; const troca = novo || (tab && tab !== G.tab); if (troca) G.form['menu.query'] = ''; G.tab = tab && P.tabs.includes(tab) ? tab : P.hub ? '' : pagina(id)?.[1] || P.tabs[0]; if (id === 'construir' && G.view !== 'site') setView('site'); renderPanel(true, troca); centralizar(); refreshHUD(); }
function closePanel() { if (!G.panel) return; G.panel = null; panelEl.classList.add('closed'); A.sfx('close'); world.setBuild(null); buildEl.hidden = true; centralizar(); refreshHUD(); }
let lastRender = 0;
function renderPanel(force, entra) {
  if (!G.panel || !S) return; const P = PANELS.find(p => p.id === G.panel), a = document.activeElement;
  if (!force && panelEl.contains(a) && (/INPUT|SELECT|TEXTAREA/.test(a.tagName) || a.closest?.('.menu-search,.brand-picker'))) return; // não atrapalhar quem está digitando
  if (!force && (pressing || (panelEl.matches(':hover') && performance.now() - lastHover < 250) || performance.now() - lastClick < 1200)) return;
  const body = panelEl.querySelector('.pb');
  if (!entra && panelEl.dataset.panelKey === P.id && ((P.hub && P.refresh(G,body?.querySelector('.hub'))) || (!force && !P.hub && P.refresh?.(G,body,G.tab)))) { lastRender=performance.now();return; }
  const sc = entra ? 0 : body?.scrollTop || 0, abertos = entra ? [] : [...panelEl.querySelectorAll('details:not([data-k])')].map(d => d.open); let content;
  try { content = P.render(G, G.tab); if (!P.hub) content = enxugar(content, G.panel + '/' + G.tab, G); } catch (e) { console.error(e); content = h('div.card.bad', 'Erro ao desenhar este painel: ' + e.message); }
  panelEl.dataset.panelKey = P.id; panelEl.className = 'panel' + (P.wide ? ' wide' : '') + (entra ? ' entra' : ''); const q = grupoDe(P.id), pg = P.hub ? null : pagina(P.id, G.tab), at = pg?.[4];
  fill(panelEl, h('div.ph', P.hub ? null : h('button.iconbtn.volta', { type: 'button', 'aria-label': 'Voltar para ' + q.n, title: 'Voltar para ' + q.n, onclick: () => { A.sfx('click'); go('h.' + q.id); } }, icone('volta', 20)), h('h2', P.hub ? q.n : pg[2]), at ? btn(at[0], () => go(at[1], at[2]), { cls: 'sm pri' }) : null, h('button.iconbtn', { type: 'button', 'aria-label': 'Fechar painel', title: 'Fechar (Esc)', onclick: closePanel }, icone('fechar', 18))), h('div.pb', montarBuscaMenu(HUBS, G), content));
  panelEl.querySelectorAll('details:not([data-k])').forEach((d, i) => { if (abertos[i]) d.open = true; }); // a atualização periódica não fecha o que você abriu
  panelEl.querySelector('.pb').scrollTop = sc; lastRender = performance.now();
}
let lastHover = 0, lastClick = 0, pressing = false; document.addEventListener('pointermove', e => { if (panelEl?.contains(e.target)) lastHover = performance.now(); });
document.addEventListener('pointerdown', e => { if (panelEl?.contains(e.target)) { pressing = true; lastClick = performance.now(); } }, true); document.addEventListener('pointerup', () => { pressing = false; }, true);
G.applyBrand=()=>{marca(S.company.color);const brand=top?.querySelector('.brand');if(brand)fill(brand,logo(S.company.color,S.company.logo),h('b',S.company.name));world.rebuild();};
G.rerender = () => { refreshHUD(); renderPanel(true); };
G.nivel = f => { inspect(null); buildEl.hidden = true; G._move = null; world.setNivel(f); A.sfx('click'); G.rerender(); }; G.go = go; G.setView = setView; G.missao = m => go(...(MISSAO[m.id] || [m.go]));
G.decisionCard = d => h('div.card.hl', h('h4', d.t, d.ate ? h('span.r', `${calendarDuration(d.ate-S.hour)}`) : null), h('p', d.x), d.opts.map(([k, n, x]) => h('div.opcao', btn(n, () => { RES(So.decide(S, d.id, k)); G.rerender(); }, { cls: 'sm' }), x ? h('span.muted', x) : null)));
G.startBuild = t => { world.setBuild(t); buildEl.hidden = false; fill(buildEl, h('b', MODULES[t].n), h('span.muted', `${usd(I.modPrice(S, t, S.sites.find(s => s.id === world.site).region))} · clique no piso${MODULES[t].fence||t==='seguranca'?' · junções automáticas com grades adjacentes; Girar para orientar peças livres':''}`), btn('Girar', () => world.rotateBuild(), { cls: 'sm', title: 'R' }), btn('Concluir', () => { world.setBuild(null); buildEl.hidden = true; G.rerender(); }, { cls: 'sm' })); renderPanel(true); };
G.menu = () => { speed = 0; S = null; showMenu(); };
G.load = S2 => startGame(S2);

function setView(v) { if (v === G.view) return; G.view = v; const pal = document.getElementById('stage'); pal.classList.add('troca'); setTimeout(() => { world.setView(G.view); pal.classList.remove('troca'); }, opts.reduce ? 0 : 230); if (v === 'globe') inspect(null); A.sfx('click'); refreshHUD(); }
function setSpeed(i) { if(S)S.clockPaused=i===0;if (i === speed) return; if (i && !speed) acc = 0; speed = i; if (i) lastSpeed = i; refreshHUD(); }

// ---------- inspetor
let inspected=null;
function inspect(p,keepFocus=false) {
  inspected=p;
  world.selecionar(p); if (!p || p.kind === 'floor') { inspEl.hidden = true; refreshHUD(); return; }
  const st = S.sites.find(s => s.id === world.site); let body = null;
  if (p.kind === 'mod') { const m = st.mods.find(x => x.id === p.id); if (!m) return; const M = MODULES[m.t], L = I.layout(S, st), slot = L.byMod[m.id], sv = st.servers.filter(v => v.mod === m.id), up=I.upgradeInfo(S,st,m);
    body = [h('h4', M.n, h('button.iconbtn.x', { type: 'button', onclick: () => inspect(null), 'aria-label': 'Fechar' }, icone('fechar', 16))), h('p.muted', M.d), up?h('div.card',h('h4','Nível '+up.level+' de 3'),h('p.muted',up.kind+': +'+num((up.now-1)*100,0)+'%'+(up.kind==='produtividade'?' para a pessoa da estação; agentes ganham 40% desse bônus.':'')),up.max?tag('Nível máximo','g'):btn('Melhorar para nível '+(up.level+1)+' · '+usd(up.cost),()=>{RES(I.upgradeModule(S,st,m.id));world.rebuild();inspect(p);},{cls:'sm pri',title:'Próximo benefício: +'+num((up.next-1)*100,0)+'%'})):null,m.legacyExterior ? h('p.muted','Equipamento de uma partida antiga: mova para uma área externa.') : null, m.wait > 0 ? tag(`aguardando entrega: ${calendarDuration(m.wait)}`, 'w') : null,
      slot ? h('div.row', tag(slot.net ? (slot.fast ? 'rede rápida' : 'rede conectada') : 'sem rede', slot.net ? 'g' : 'b'), M.liquid ? tag(slot.cdu ? 'CDU conectado' : 'sem CDU', slot.cdu ? 'g' : 'b') : null, tag(`${sv.length}/${M.slots} servidores`)) : null,
      sv.map(v => h('div.row', { style: { fontSize: '12.5px' } }, h('b', v.name), tag(v.state === 'falha' ? 'falha' : v.on ? `${pct(v.util)} uso` : 'desligado', v.state === 'falha' ? 'b' : ''), tag(`${num(v.temp, 0)} °C`, v.temp > 75 ? 'b' : ''), tag(v.role === 'inf' ? getModel(S, v.model)?.n || 'sem modelo' : v.role))),
      slot && sv.length < M.slots && S.stock.length ? h('div.row', btn(`Instalar ${S.stock[0].name} aqui`, () => { RES(I.install(S, S.stock[0].id, st.id, m.id)); world.rebuild(); inspect(p); }, { cls: 'sm pri' })) : null,
      moduleActions(st,m,{move:()=>{const t=m.t;world.setBuild(t,m.id);G._move=m.id;buildEl.hidden=false;fill(buildEl,h('b',`Mover ${M.n}`),btn('Girar (R)',()=>world.rotateBuild(),{cls:'sm'}),btn('Cancelar',()=>{world.setBuild(null);G._move=null;buildEl.hidden=true;},{cls:'sm'}));inspect(null);},rotate:()=>{const r=I.rotateMod(S,st,m.id);RES(r);if(r.ok)inspect(p,true);},sell:()=>{const r=I.removeMod(S,st,m.id);RES(r);if(r.ok)inspect(null);}})]; }
  if (p.kind === 'person') { const x = S.staff.find(q => q.id === p.id); if (!x) return; const t = S.tasks.find(q => q.id === x.task); body = [h('h4', x.n, h('button.iconbtn.x', { type: 'button', onclick: () => inspect(null), 'aria-label': 'Fechar' }, icone('fechar', 16))), h('div.row', tag(ROLES[x.role].n, 'v'), tag(x.dept)), h('p.muted', t ? `Trabalhando em: ${t.t}` : x.off ? 'De folga.' : S.strike?'Em greve.':x.energy < 35 ? 'Cansado(a), procurando descanso.' : departmentActivity(S,x)?.label||'Disponível, aguardando demanda.'), h('div.grid2.need-grid', liveReadout(()=>meter('Energia', pct(x.energy / 100), x.energy / 100)), liveReadout(()=>meter('Satisfação', pct(x.mood / 100), x.mood / 100))), h('div.row', Object.entries(x.sk).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => tag(`${SK[k]} ${Math.round(v)}`))), btn('Abrir em Pessoas', () => go('pessoas', 'Equipe'), { cls: 'sm' })]; }
  if (p.kind === 'agent') { const a = S.agents.find(q => q.id === p.id); if (!a) return; const t = S.tasks.find(q => q.id === a.task); body = [h('h4', a.n, h('button.iconbtn.x', { type: 'button', onclick: () => inspect(null), 'aria-label': 'Fechar' }, icone('fechar', 16))), h('div.row', tag(AGENT_ROLES[a.role].n, 'v'), tag(getModel(S, a.ref)?.n || '—', 'i'), tag(a.st, a.st === 'trabalhando' ? 'g' : a.st === 'sem modelo' ? 'b' : '')), h('p.muted', t ? `Tarefa: ${t.t} · etapa ${['planejar', 'implementar', 'testar', 'revisar'][t.st]}` : 'Sem tarefa.'), h('p', `Acertos ${a.ok}/${a.ok + a.bad} · custo ${usd(a.cost, 2)} · ${a.ok ? usd(a.cost / a.ok, 3) + ' por acerto' : ''}`), btn('Configurar', () => { G.form.agSel = a.id; go('trabalho', 'Agentes'); }, { cls: 'sm' })]; }
  if (p.kind === 'mailbox') { G.form['mail.site'] = p.id; inspEl.hidden = true; go('hardware', 'Entregas'); return; }
  if (p.kind === 'region') { G.form['w.r'] = p.id; go('mundo', 'Regiões'); return; }
  if (p.kind === 'site') { setView('site'); world.show(p.id); return; }
  if (!body) return; fill(inspEl, ...body); if(!keepFocus){inspEl.hidden=true;void inspEl.offsetWidth;} inspEl.hidden=false;alertsEl.hidden=true;if(keepFocus)inspEl.querySelector('[aria-label="Girar 90 graus no lugar"]')?.focus({preventScroll:true});else A.sfx('click');
}

// ---------- entrada no canvas
const cv = world.renderer.domElement; let down = null;
cv.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY, e.button]; A.unlock(); });
cv.addEventListener('pointermove', e => { if (world.build) world.ghostAt(e); });
cv.addEventListener('pointerup', e => {
  if (!down || !S) return; const moved = Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5; if (moved || down[2] !== 0) { down = null; return; } down = null;
  if (world.build) { const g = world.ghostAt(e); if (!g) return; const st = S.sites.find(s => s.id === world.site); const r = G._move ? I.moveMod(S, st, G._move, g.x, g.y, g.r, g.f) : I.place(S, st, world.build.t, g.x, g.y, g.r, g.f); RES(r); if (r.ok) { world.rebuild(); if (G._move) { G._move = null; world.setBuild(null); buildEl.hidden = true; } else if (!e.shiftKey) { /* continua no modo construção para posicionar outro */ } } else A.sfx('error'); renderPanel(true); return; }
  inspect(world.pick(e));
});
cv.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => {
  if (!S || /INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName)) return;
  if (e.code === 'Space') { if(inspEl.contains(document.activeElement)&&document.activeElement?.tagName==='BUTTON')return; e.preventDefault(); setSpeed(speed ? 0 : lastSpeed); }
  else if (/^Digit[1-4]$/.test(e.code)) setSpeed(+e.code.slice(5));
  else if (e.key === 'r' || e.key === 'R') { if(e.repeat)return; if(world.build)world.rotateBuild(); else if(!inspEl.hidden&&inspected?.kind==='mod')inspEl.querySelector('[aria-label="Girar 90 graus no lugar"]')?.click(); }
  else if (e.key === 'g' || e.key === 'G') setView(G.view === 'site' ? 'globe' : 'site');
  else if (e.key === 'Escape') { if (notificationsUI?.opened) { notificationsUI.close(); } else if (tvNews?.active && !tvNews.panel.hidden) { tvNews.dismiss(); } else if (world.build) { world.setBuild(null); G._move = null; buildEl.hidden = true; renderPanel(true); } else if (!inspEl.hidden) inspect(null); else closePanel(); }
  else if (/^F[1-5]$/.test(e.key)) { e.preventDefault(); toggleGrupo(TRILHO[+e.key.slice(1) - 1]); }
});

// ---------- eventos da simulação → som, mundo, avisos
on('note', ({ kind, text }) => { if (S) { toast(text, kind, 5200, false); notificationsUI?.update(); } });
on('ui-notice', ({ kind, text }) => { if (S) { addNotification(S,kind,text); notificationsUI?.update(); } });
on('sfx', k => A.sfx(k)); on('pay', () => A.sfx('pay')); on('news', n => { A.sfx('news'); if(S)tvNews?.enqueue(n); });
on('site', id => { if (S && id === world.site) world.rebuild(); }); on('sites', () => { if (S) world.syncActors(); }); on('protest', () => { if (S) world.rebuild(); });
on('clima', () => { if (S) refreshHUD(); });
on('mission', () => { opts.missionHidden = false; });

// ---------- relógio
let last = performance.now(), hudT = 0, panelT = 0, saveT = 0;
function loop() {
  requestAnimationFrame(loop); const t = performance.now(), dt = Math.min(250, t - last) / 1000; last = t; if (!S) return;
  if (speed && !S.over) { acc += dt * SPEEDS[speed]; let n = Math.floor(acc); acc -= n; n = Math.min(n, 48); if (n) { try { step(S, n); } catch (e) { console.error(e); speed = 0; toast('Erro na simulação: ' + e.message, 'erro', 9000); } } }
  tvNews?.update(dt,!speed||!!S.over,!!G.panel||notificationsUI?.opened||!inspEl.hidden||!buildEl.hidden||!!S.over);
  if ((hudT -= dt) <= 0) { hudT = .5; refreshHUD(); const st = S.sites.find(s => s.id === world.site); if (st) A.ambience(speed ? st.live.it : 0, speed ? Math.min(1, st.live.heat / Math.max(1, st.live.cool)) : 0, st.type === 'datacenter'); const cl = world.tempo, fora = world.view === 'site' && speed ? 1 : 0; A.clima(Math.max(cl.chuva, 0) * fora, Math.max(cl.vento, cl.areia) * fora); }
  if ((panelT -= dt) <= 0) { panelT = speed ? 1 : 2.5; renderPanel(false); }
  if ((saveT += dt) > 60) { saveT = 0; save(S, 'auto'); }
  if (S.over && !overEl.hasChildNodes()) gameOver();
}
addEventListener('resize', () => { if (S) centralizar(); });
addEventListener('beforeunload', () => { if (S) save(S, 'auto'); });
document.addEventListener('visibilitychange', () => { if (document.hidden && S) save(S, 'auto'); });

function gameOver() {
  speed = 0; const ok = S.over === 'vitoria', C = CHALLENGES.find(c => c.id === S.challenge);
  fill(overEl, h('div.over', h('div.mbox', { style: { maxWidth: '560px' } }, h('h2', ok ? 'Vitória' : S.over === 'falencia' ? 'A empresa fechou' : 'Desafio não concluído'), h('p', S.over === 'falencia' ? 'O caixa ficou negativo por mais de 45 dias operacionais (11d 6h de calendário). Reveja custos fixos, preço dos produtos e dependência de APIs caras.' : C ? C.d : ''),
    h('div.grid3', stat('Dias de calendário',calendarElapsedDay(S)), stat('Valor', usd(S.stat.valuation)), stat('Usuários', short(S.stat.users))), h('div.row', { style: { marginTop: '12px' } }, S.over !== 'falencia' ? btn('Continuar jogando', () => { S.over = null; S.mode = S.mode === 'desafio' ? 'livre' : S.mode; fill(overEl, ); }, { cls: 'pri' }) : null, btn('Menu principal', () => { fill(overEl, ); G.menu(); })))));
}

// ---------- início de partida
function startGame(state, off) {
  S = state;syncModelLifecycle(S); world.resetDeliveries(); G.form = {}; G.panel = null; document.body.classList.remove('com-painel', 'com-largo'); world.menu(false); world.deslocar(0); world.setView('site'); G.view = 'site'; world.show(S.sites[0].id); world.frameSite(); speed = 0;buildHUD();
  if (off) { const r = offline(S, off); if (r) toast(`Enquanto você esteve fora (${num(r.real, 1)} h, limitado a 8 h):  ${calendarDuration(r.game)} de calendário simulados em ritmo reduzido. Caixa ${r.cash >= 0 ? '+' : ''}${usd(r.cash)}, usuários ${r.users >= 0 ? '+' : ''}${short(r.users)}.`, 'info', 9000); }
  if(!S.clockPaused)setTimeout(() => {if(S===state&&!S.clockPaused)setSpeed(1);},400);else refreshHUD();
}
/** Menu: uma coisa por tela. A cena ao fundo mostra ao vivo a cor, o nome e a região escolhidos */
function showMenu() {
  G.view = 'site'; world.setView('site'); app.innerHTML = ''; G.panel = null; document.body.classList.remove('com-painel', 'com-largo'); const caixa = h('div'), M = meta(), slots = Object.entries(M).sort((a, b) => b[1].t - a[1].t);
  const cfg = { name: 'Aurora IA', founder: '', color: '#f2b35d', logo:'prisma', region: 'br', spec: 'agentes', diff: 'normal', goal: 'valor', mode: 'historico', challenge: 'enxuta', cash: 200000, sandbox:normalizeSandbox({unlimited:true}), startDate: '2024-01-01' };
  const cena = () => { DEMO.company.color = cfg.color; DEMO.company.logo=cfg.logo; DEMO.company.name = cfg.name || 'Aurora IA'; DEMO.sites[0].region = cfg.region; marca(cfg.color); world.show(DEMO.sites[0].id); };
  const tela = (cls, ...k) => { const d = h('div' + cls, ...k); caixaAtual.replaceWith(d); caixaAtual = d; d.closest('.menu')?.scrollTo(0, 0); }; let caixaAtual = caixa;
  const abrir = k => { A.unlock(); const r = load(k); if (!r) return toast('Save ilegível.', 'erro'); if (r.restored) toast('O save principal estava corrompido; a cópia de segurança foi restaurada.', 'alerta'); startGame(r.S, Date.now() - r.saved); };
  const comecar = () => { A.unlock(); A.sfx('launch'); const o = { ...cfg }; if (cfg.mode !== 'sandbox') { delete o.cash; delete o.startDate; delete o.sandbox; } else if (!Number.isFinite(o.cash) || o.cash < 0 || o.cash > MAX_SANDBOX_CASH) { toast('Informe um caixa inicial entre US$ 0 e US$ 1 trilhão.', 'erro'); passo(1); return; } startGame(newGame(o)); };
  const voltar = (f, n = 'Voltar') => h('button.voltar', { type: 'button', onclick: () => { A.sfx('click'); f(); } }, icone('volta', 16), n), item = (n, d, f, cls = '') => h('button' + cls, { type: 'button', onclick: () => { A.sfx('click'); f(); } }, n, d ? h('small', d) : null);
  const inicio = () => tela('', logo(cfg.color,cfg.logo), h('h1', 'AI IDLE'), h('p.sub', 'Funde uma empresa de inteligência artificial e conviva com as escolhas, os custos e as consequências.'),
    h('div.lista', slots.length ? item('Continuar', `${slots[0][1].name}, ${dateStr(slots[0][1].date)}`, () => abrir(slots[0][0]), '.pri') : null, item('Nova partida', null, () => passo(0), slots.length ? '' : '.pri'), slots.length > 1 ? item('Carregar', null, carregar) : null, item('Som e imagem', null, opcoes), item('Sobre', null, sobre)));
  const carregar = () => tela('.passo', voltar(inicio), h('h2', 'Carregar'), h('div.lista', slots.map(([k, m]) => item(m.name, `${dateStr(m.date)} · ${k === 'auto' ? 'automático' : 'manual'}, ${new Date(m.t).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}`, () => abrir(k)))));
  const opcoes = () => tela('.passo', voltar(inicio), h('h2', 'Som e imagem'), ajustes.render(G, 'Som e imagem'));
  const sobre = () => tela('.passo', voltar(inicio), h('h2', 'Sobre'), h('p.muted', 'Simulação educacional. Preços, notas de modelos, concorrentes, fabricantes e efeitos econômicos são simulados e não são fatos.'), h('p.muted', 'Dados históricos vêm de fontes citadas no jogo; anúncios futuros e cenários hipotéticos aparecem com rótulos específicos. Nenhuma API paga ou conta real é usada.'), h('p.muted', 'A guerra de 2026 aparece como crise humanitária com efeitos econômicos; não há jogabilidade militar.'));
  // escolha em pílulas, com a descrição só da opção ativa
  const escolha = (k, ops, ao) => { const d = h('p.desc', { 'aria-live': 'polite' }), bs = ops.map(([v, n, x]) => h('button', { type: 'button', onclick: () => { cfg[k] = v; A.sfx('click'); marcaOp(); ao?.(); } }, n)), marcaOp = () => { ops.forEach(([v], i) => { bs[i].classList.toggle('on', cfg[k] === v); bs[i].setAttribute('aria-pressed', cfg[k] === v); }); d.textContent = ops.find(o => o[0] === cfg[k])?.[2] || ''; }; marcaOp(); return [h('div.escolhas', bs), d]; };
  const PASSOS = [
    () => ['Sua empresa', h('label.f', 'Nome da empresa', h('input', { type: 'text', value: cfg.name, maxLength: 28, oninput: e => cfg.name = e.target.value, onchange: cena })), h('label.f', 'Seu nome', h('input', { type: 'text', value: cfg.founder, maxLength: 24, placeholder: 'Você', oninput: e => cfg.founder = e.target.value })),
      h('h3','Identidade da empresa'),brandPicker(cfg,b=>{Object.assign(cfg,b);cena();},{previewName:'Marca da empresa'})],
    () => ['Como quer jogar?', escolha('mode', Object.entries(MODES).map(([k, m]) => [k, m.n, m.d]), () => passo(1)), cfg.mode === 'desafio' ? [h('h3', 'Desafio'), escolha('challenge', CHALLENGES.map(c => [c.id, c.n, c.d]))] : null,
      cfg.mode === 'sandbox' ? h('div.card', h('div.grid2', h('label.f', 'Caixa inicial (US$)', h('input', { type: 'number', value: cfg.cash, min: 0, max: MAX_SANDBOX_CASH, step: 1, oninput: e => cfg.cash = e.target.valueAsNumber })), h('label.f', 'Data de início', h('input', { type: 'date', value: cfg.startDate, min: '2022-12-01', max: '2030-12-31', oninput: e => cfg.startDate = e.target.value }))), btn('Usar caixa máximo',()=>{cfg.cash=MAX_SANDBOX_CASH;passo(1);},{cls:'sm'}),sandboxOptions(cfg.sandbox,values=>cfg.sandbox=values),h('p.muted','Eventos aleatórios e climáticos continuam ativos. A cronologia inclui cenários até 2030.')) : null],
    () => ['Onde começa?', escolha('region', Object.entries(REGIONS).map(([k, r]) => [k, r.n.split(' · ')[0], `${r.n.split(' · ')[1]}. ${r.d}`]), cena)],
    () => ['Seu ponto de partida', h('h3', 'Especialização'), escolha('spec', Object.entries(SPECS).map(([k, s]) => [k, s.n, s.d])), h('h3', 'Dificuldade'), escolha('diff', Object.entries(DIFFS).map(([k, d]) => [k, d.n, cfg.mode === 'sandbox' ? 'Altera demanda, custos e riscos; o caixa inicial é o valor escolhido no sandbox.' : 'Caixa inicial de ' + usd(d.cash) + '.'])), h('h3', 'Objetivo'), escolha('goal', Object.entries(GOALS).map(([k, g]) => [k, g.n, g.d]))],
  ];
  const passo = i => { const n = cfg.mode === 'desafio' ? 2 : 4, [tit, ...corpo] = PASSOS[i](), fim = i === n - 1; tela('.passo'+(i===1&&cfg.mode==='sandbox'?'.sandbox-setup':''), voltar(() => i ? passo(i - 1) : inicio()), h('h2', tit), corpo, h('div.pe', btn(fim ? 'Começar' : 'Continuar', () => fim ? comecar() : (A.sfx('click'), passo(i + 1)), { cls: 'pri' }), fim ? null : btn('Começar agora', comecar, { cls: 'txt', title: 'Usa as opções padrão para o que falta' }), h('span.pontos', { 'aria-label': `Passo ${i + 1} de ${n}` }, Array.from({ length: n }, (_, k) => h('i' + (k === i ? '.on' : '')))))); };
  app.appendChild(h('div.menu', caixa)); inicio(); cena(); world.frameSite(); world.menu(true); world.deslocar(innerWidth > 900 ? Math.min(300, innerWidth * .19) : 0, true);
}

initTips(); showMenu(); loop();
window.__aiidle = { get S() { return S; }, world, step: n => S && step(S, n), G }; // apoio a testes automatizados
