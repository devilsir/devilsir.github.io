/* Motor cinematográfico da Marcha dos Cátions.
   Cada scene-N.html define window.CENA (versos, vidraria e reações) e este arquivo encena tudo:
   fundo e chamas em WebGL, vidraria e partículas em Canvas 2D, versos em HTML. */
(() => {
  'use strict';

  const CENA = window.CENA;
  const $ = s => document.querySelector(s);
  const perfilLeve = () => matchMedia('(max-width: 900px) and (any-pointer: coarse), (max-height: 480px) and (any-pointer: coarse)').matches;
  const leve = perfilLeve();
  document.documentElement.toggleAttribute('data-perfil-leve', leve);
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
  const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
  const css = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const WHITE = [255, 255, 255];
  const SUB = '₀₁₂₃₄₅₆₇₈₉', SUP = { '⁺': '+', '⁻': '−', '¹': '1', '²': '2', '³': '3', '⁴': '4' };
  const fmt = s => s
    .replace(/[₀-₉]+/g, m => `<sub>${[...m].map(c => SUB.indexOf(c)).join('')}</sub>`)
    .replace(/[⁺⁻¹²³⁴]+/g, m => `<sup>${[...m].map(c => SUP[c]).join('')}</sup>`);

  /* ---------- Interface ---------- */
  document.body.dataset.sceneIndex = CENA.index;
  document.documentElement.style.setProperty('--accent', CENA.accent);
  document.documentElement.style.setProperty('--accent2', CENA.palette[2]);
  document.body.insertAdjacentHTML('afterbegin', `
    <canvas id="ceu" aria-hidden="true"></canvas>
    <canvas id="palco" aria-hidden="true"></canvas>
    <div class="veu" aria-hidden="true"></div>
    <div class="rotulos" id="rotulos"></div>
    <section class="ato" id="ato">
      <p class="ato-num">${CENA.ato}</p>
      <h1>${CENA.titulo}</h1>
      <p class="ato-epigrafe">${CENA.epigrafe}</p>
    </section>
    <div class="legenda" aria-live="polite"><p class="anterior" id="anterior"></p><p class="verso" id="verso"></p><p class="nota" id="nota"></p></div>
    <aside class="poema" id="poema" aria-label="Poema completo">
      <button type="button" class="fechar" id="fecharPoema" aria-label="Fechar poema">×</button>
      <h2>${CENA.estrofes}</h2><div id="linhas"></div>
    </aside>
    <div class="ficha" id="ficha" role="status"><button type="button" class="fechar" aria-label="Fechar">×</button><strong></strong><em></em><p></p></div>`);

  const post = (type, payload = {}) => window.parent.postMessage({ source: 'marcha-scene', type, sceneIndex: CENA.index, ...payload }, '*');
  const V = CENA.versos;
  // agaceele e agadoiesse são as fórmulas ditas em voz alta: ao passar o mouse, mostram-se escritas
  const FORMULAS = { agaceele: ['HCl', 'ácido clorídrico'], agadoiesse: ['H₂S', 'sulfeto de hidrogênio'] };
  const dica = palavra => { const f = FORMULAS[palavra.toLowerCase().replace(/[^a-z]/g, '')]; return f ? `<span class="dica" role="tooltip"><b>${f[0]}</b><small>${f[1]}</small></span>` : ''; };
  const comFormulas = texto => texto.replace(/[^\s]+/g, w => dica(w) ? `<span class="formula" tabindex="0">${w}${dica(w)}</span>` : w);
  const linhas = V.map((v, i) => {
    const el = document.createElement('button');
    el.type = 'button'; el.className = 'linha'; el.innerHTML = comFormulas(v.t);
    if (v.estrofe) el.classList.add('nova-estrofe');
    el.addEventListener('click', () => { pause(); go(i); });
    $('#linhas').append(el);
    return el;
  });

  /* ---------- Estado ---------- */
  const sets = {}, all = {};
  for (const [name, def] of Object.entries(CENA.sets)) {
    sets[name] = { name, type: def.type, alpha: 0, items: def.itens.map(d => {
      const o = { ...d, type: def.type, set: name, plumes: [], bubbles: [], ripples: [], seed: rnd(100) };
      const el = document.createElement('button');
      el.type = 'button'; el.className = 'rotulo';
      el.addEventListener('click', () => openCard(o));
      $('#rotulos').append(el); o.el = el;
      all[name + ':' + d.id] = o;
      return o;
    }) };
  }
  let curSet = V[0].set, cur = -1, playing = false, mode = 'guided', speed = 1, active = true;
  let T = 0, wait = 0, voz = '', falando = 0, queue = [], droppers = [], air = [], specIon = null;
  let pulse = { x: 0, y: 0, s: 0, c: WHITE };
  const cam = { x: 0, y: 0, z: 1, ay: 0 };
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };

  function resetVessel(o) {
    Object.assign(o, {
      liq: rgb(o.cor || '#9fd4ff'), sed: 0, sedT: 0, sedCol: WHITE, sedColT: WHITE, turb: 0, turbT: 0, gas: 0, glow: 0,
      dim: 1, dimT: 1, flame: 0, flameT: 0, amp: 0, emit: 0, dissolving: 0, produto: '', flakes: []
    });
    o.liqT = o.liq;
    o.plumes.length = o.bubbles.length = o.ripples.length = 0;
    paintLabel(o);
  }
  function paintLabel(o) {
    o.el.innerHTML = `<b>${fmt(o.rotulo || o.id)}</b><span>${fmt(o.produto || o.nome || '')}</span>`;
    o.el.setAttribute('aria-label', `${o.nome}. Ver explicação`);
    o.el.classList.toggle('reagiu', !!o.produto);
  }
  const resetWorld = () => { queue = []; droppers = []; specIon = null; Object.values(all).forEach(resetVessel); };
  const at = (dt, fn) => queue.push({ t: T + dt, fn });

  /* ---------- Roteiro ---------- */
  // Resultado de uma reação em um recipiente; instant = usado ao saltar para um verso.
  function outcome(o, r, instant) {
    if (r.produto !== undefined) { o.produto = r.produto; paintLabel(o); }
    if (r.ppt) {
      const c = rgb(r.ppt);
      o.sedColT = c;
      if (o.sed < .02 || instant) o.sedCol = c;
      o.sedT = r.q ?? 1;
      if (instant) o.sed = o.sedT;
      else {
        o.turb = Math.max(o.turb, .12); o.turbT = .5 * Math.min(1, o.sedT * 1.5); o.emit = 2.6;
        burst(o, c, 18); at(2.4, () => { o.turbT = 0; });
      }
    }
    if (r.dissolve) {
      o.sedT = r.dissolve === true ? 0 : r.dissolve;
      if (instant) o.sed = o.sedT; else { o.dissolving = 2.2; burst(o, rgb(CENA.accent), 36); }
    }
    if (r.cor) { o.liqT = rgb(r.cor); if (instant) o.liq = o.liqT; }
    if (r.escurece) {
      o.sedColT = rgb(r.escurece);
      if (instant) o.sedCol = o.sedColT; else { o.turb = .5; o.turbT = 0; o.emit = 1.4; plume(o, o.sedColT, 26); }
    }
    if (!instant) {
      o.glow = 1;
      if (!Object.keys(r).length) return; // o reagente tocou, mas nada aconteceu
      const c = r.ppt ? rgb(r.ppt) : o.liqT;
      flash(o, Math.max(...c) < 90 ? rgb(CENA.palette[1]) : c);
      post('sound', { kind: r.dissolve ? 'dissolve' : 'reaction' });
    }
  }

  function runStep(v, instant) {
    const items = sets[v.set].items, find = id => all[v.set + ':' + id];
    if (v.limpa) items.forEach(o => {
      if (instant) return resetVessel(o);
      o.sedT = 0; o.liqT = rgb(o.cor || '#9fd4ff'); o.produto = ''; paintLabel(o);
    });
    if (v.sal && !instant && !RM) for (let i = 0; i < 130; i++) at(rnd(2.4), () => salt(items[0]));
    if (v.faz) Object.entries(v.faz.em).forEach(([id, r], i) => {
      const o = find(id);
      if (instant) return outcome(o, r, true);
      const t0 = i * (v.faz.passo ?? .32);
      if (v.faz.gas) {
        at(t0, () => { o.gas = 3.2; o.amp = 1; post('sound', { kind: 'bubble' }); });
        at(t0 + .9, () => outcome(o, r, false));
        return;
      }
      const c = rgb(v.faz.cor);
      droppers.push({ o, c, t: T + t0 });
      [.95, 1.35, 1.75].forEach((dt, k) => at(t0 + dt, () => {
        o.amp = 1; o.ripples.push({ a: 0 }); plume(o, c, 9); splash(o, c);
        post('sound', { kind: 'drop', n: i + k });
      }));
      at(t0 + 1.5, () => outcome(o, r, false));
    });
    if (v.gas !== undefined) items.forEach(o => { o.gas = v.gas && !instant ? 60 : 0; });
    (v.acende || []).forEach(id => {
      const o = find(id); o.flameT = 1;
      if (instant) { o.flame = 1; return; }
      post('sound', { kind: 'flame' }); flash(o, rgb(o.chama)); embers(o, 40);
    });
    specIon = v.espectro || null;
  }

  function go(i, auto) {
    i = clamp(i, 0, V.length - 1);
    if (i !== cur + 1 || cur < 0) { resetWorld(); for (let k = 0; k < i; k++) runStep(V[k], true); }
    cur = i;
    const v = V[i];
    document.body.classList.add('em-cena');
    fecharEpilogo();
    curSet = v.set;
    Object.values(all).forEach(o => { o.dimT = !v.foco || v.foco.includes(o.id) ? 1 : .3; });
    runStep(v, false);
    // a página toca a fala .25 s depois do "step"; o verso só termina quando a voz termina
    const fala = window.FALAS?.[voz]?.[`${CENA.index + 1}-${i}`];
    falando = fala ? fala[0] + .85 : 0;
    showVerse(v, i, fala);
    wait = v.dur || 3.6;
    linhas.forEach((l, k) => { l.classList.toggle('ativa', k === i); l.classList.toggle('lida', k < i); });
    const box = $('#poema');
    box.scrollTo({ top: linhas[i].offsetTop - box.clientHeight / 2, behavior: RM ? 'auto' : 'smooth' });
    $('#ficha').classList.remove('aberta');
    post('step', { current: i, total: V.length, text: v.t, complete: i === V.length - 1, auto: !!auto });
    post('sound', { kind: 'verse', n: i });
  }

  const restart = el => { el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; };
  function showVerse(v, i, fala) {
    const el = $('#verso'), ant = $('#anterior'), nota = $('#nota'), marks = v.cor || {};
    ant.innerHTML = i > 0 && !v.estrofe ? comFormulas(V[i - 1].t) : '';
    el.replaceChildren();
    v.t.split(' ').forEach((w, k) => {
      const s = document.createElement('span');
      s.textContent = w; s.style.setProperty('--d', `${fala ? Math.max(0, fala[1][k] + .1) : k * .09}s`);
      const key = Object.keys(marks).find(m => w.toLowerCase().startsWith(m));
      if (key) { s.className = 'tinta'; s.style.setProperty('--tinta', marks[key]); }
      if (dica(w)) { s.classList.add('formula'); s.tabIndex = 0; s.insertAdjacentHTML('beforeend', dica(w)); }
      el.append(s, ' ');
    });
    nota.innerHTML = v.nota ? fmt(v.nota) : '';
    restart(ant); restart(nota);
  }

  function play() {
    if (playing) return;
    playing = true; post('playing', { playing: true });
    if (cur >= V.length - 1) cur = -1;
    if (cur < 0) go(0, true); else wait = Math.min(wait, .3);
  }
  function pause() { if (!playing) return; playing = false; post('playing', { playing: false }); }
  function reset() {
    pause(); cur = -1; curSet = V[0].set; resetWorld();
    fecharEpilogo();
    document.body.classList.remove('em-cena');
    linhas.forEach(l => l.classList.remove('ativa', 'lida'));
    post('step', { current: 0, total: V.length, text: '', complete: false });
  }
  function finish() {
    pause(); specIon = null;
    if (!$('.final')) return post('ended');
    document.body.classList.add('fim', 'epilogo');
    post('epilogo', { on: true });
    quadro(0);
  }

  /* ---------- Epílogo: quadros que se sucedem no ritmo da narração ---------- */
  let epTimer = 0;
  const quadros = [...document.querySelectorAll('.quadro')];
  const pontos = $('.pontos');
  quadros.forEach(() => pontos?.append(document.createElement('i')));
  function quadro(n) {
    clearTimeout(epTimer);
    quadros.forEach((q, k) => { q.classList.toggle('ativo', k === n); q.classList.toggle('passou', k < n); });
    [...(pontos?.children || [])].forEach((p, k) => p.classList.toggle('on', k <= n));
    const q = quadros[n], chave = q.dataset.chave || `4-ep${n}`, fala = window.FALAS?.[voz]?.[chave];
    post('fala', { chave });
    if (n === quadros.length - 1) { epTimer = setTimeout(() => { document.body.classList.remove('epilogo'); post('epilogo', { on: false }); post('ended'); }, 2500); return; }
    const leitura = 3.2 + q.textContent.trim().split(/\s+/).length * .3;
    epTimer = setTimeout(() => quadro(n + 1), (fala ? Math.max(fala[0] + 1.8, 5) : leitura) * 1000);
  }
  function fecharEpilogo() {
    clearTimeout(epTimer);
    if (document.body.classList.contains('epilogo')) post('epilogo', { on: false });
    document.body.classList.remove('fim', 'epilogo');
    quadros.forEach(q => q.classList.remove('ativo', 'passou'));
  }

  function openCard(o) {
    const f = $('#ficha');
    f.querySelector('strong').innerHTML = `${o.nome} <small>${fmt(o.rotulo || o.id)}</small>`;
    f.querySelector('em').innerHTML = fmt(o.produto || '');
    f.querySelector('p').innerHTML = fmt(o.info || '');
    f.classList.add('aberta');
    if (o.type === 'bicos') { o.flameT = 1; embers(o, 30); flash(o, rgb(o.chama)); }
    else { o.amp = 1; o.glow = 1; plume(o, o.sed > .1 ? o.sedCol : o.liq, 10); }
    post('sound', { kind: 'glass' });
  }

  /* ---------- Partículas ---------- */
  const surf = o => o.y + o.h * (1 - o.fill);
  function plume(o, c, n) {
    if (RM) n = Math.ceil(n / 3);
    for (let i = 0; i < n; i++) o.plumes.push({ x: rnd(-.12, .12), y: rnd(0, .06), vx: rnd(-.16, .16), vy: rnd(.1, .42), r: rnd(.14, .32), a: 0, l: rnd(1.6, 3.2), c, p: rnd(TAU) });
    if (o.plumes.length > 90) o.plumes.splice(0, o.plumes.length - 90);
  }
  function spark(x, y, vx, vy, c, l, r, g = 0, floor = 0) { if (air.length < (leve ? 145 : 520)) air.push({ x, y, vx, vy, c, a: 0, l, r, g, floor }); }
  function burst(o, c, n) {
    if (RM) return;
    const k = Math.max(...c) < 90 ? rgb(CENA.accent) : mix(c, WHITE, .3);
    for (let i = 0; i < n; i++) {
      const a = rnd(TAU), s = rnd(10, 70);
      spark(o.x + Math.cos(a) * o.w * .5, surf(o) + rnd(o.h * .5), Math.cos(a) * s, -rnd(12, 70), k, rnd(1, 2.6), rnd(1, 2.8), -6);
    }
  }
  function splash(o, c) { if (!RM) for (let i = 0; i < 7; i++) spark(o.x, surf(o), rnd(-26, 26), -rnd(40, 95), mix(c, WHITE, .4), rnd(.4, .8), rnd(1.5, 3), 260); }
  function salt(o) { spark(o.x + rnd(-9, 9), o.y - o.h * .5, rnd(-4, 4), rnd(50, 120), mix(rgb('#cfe9ff'), rgb(CENA.palette[2]), rnd(.5)), 1.6, rnd(1.8, 4.4), 260, surf(o)); }
  function embers(o, n) { if (!RM) for (let i = 0; i < n; i++) spark(o.x + rnd(-14, 14), o.y - rnd(20, o.fh * .5), rnd(-34, 34), -rnd(50, 190), rgb(o.chama), rnd(1, 2.8), rnd(1.5, 4), -20); }
  function flash(o, c) { pulse = { x: o.x, y: o.type === 'bicos' ? o.y - o.fh * .5 : o.y + o.h * .6, s: RM ? .25 : 1, c }; }

  const sprites = new Map();
  function sprite(c) {
    const key = c.map(v => v >> 4).join();
    if (!sprites.has(key)) {
      const s = document.createElement('canvas'); s.width = s.height = 64;
      const x = s.getContext('2d'), f = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      f.addColorStop(0, css(c, 1)); f.addColorStop(.35, css(c, .55)); f.addColorStop(1, css(c, 0));
      x.fillStyle = f; x.fillRect(0, 0, 64, 64); sprites.set(key, s);
    }
    return sprites.get(key);
  }

  /* ---------- Céu, fumaça e chamas (WebGL) ---------- */
  let glScale = leve ? .32 : RM ? .4 : .6, nitidez = leve ? 1 : 1.75;
  const ceu = $('#ceu');
  const gl = ceu.getContext('webgl', { antialias: false, alpha: false, powerPreference: leve ? 'low-power' : 'high-performance' });
  const U = {};
  if (gl) {
    const fs = `precision highp float;
uniform vec2 uR;uniform float uT,uH,uS;uniform vec3 uA,uB,uC,uPc;uniform vec4 uP,uF[4];uniform vec3 uFc[4];
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
void main(){
 vec2 p=gl_FragCoord.xy/uR.y;float asp=uR.x/uR.y;float m=0.;
 // a bancada é um espelho d'água: abaixo dela a cena se repete, ondulada
 if(p.y<uH){m=1.;float d=uH-p.y;p.y=uH+d*1.15;p.x+=(n(vec2(p.x*30.,d*90.-uT*.5))-.5)*d*.09;}
 float t=uT*.06;
 vec2 q=vec2(fbm(p*1.7+t),fbm(p*1.7+vec2(5.2,1.3)-t*.8));
 float s=fbm(p*2.1+q*2.3+vec2(0.,-t*1.6));
 vec3 c=uA*(.75+.5*p.y);
 c=mix(c,uB*.95,smoothstep(.3,.8,s)*.9);
 c=mix(c,uC*.9,smoothstep(.36,.7,q.y)*smoothstep(.2,.65,s)*.9);
 c+=uC*.14*smoothstep(.55,.0,abs(p.y-uH-.02))+uB*.28*exp(-9.*abs(p.y-uH));
 vec2 l=p-vec2(asp*.5,1.25);float a=atan(l.x,-l.y);
 c+=mix(uB,uC,.5+.5*sin(a*3.+t))*pow(n(vec2(a*9.+t*2.,t))*.6+n(vec2(a*23.-t*3.,2.))*.4,3.)*.5*smoothstep(1.2,.1,length(l))*step(abs(a),1.4);
 vec2 sg=floor(p*90.);float st=h(sg);vec2 sf=fract(p*90.)-.5;
 c+=uS*vec3(.9,.95,1.)*step(.985,st)*smoothstep(.22,.0,length(sf))*(.4+.6*sin(uT*1.5+st*900.))*smoothstep(uH,uH+.5,p.y);
 for(int i=0;i<4;i++){
  float I=uF[i].w;if(I<.005)continue;
  vec2 d=(p-uF[i].xy)/uF[i].z;float fi=float(i)*7.3;
  float nn=fbm(vec2(d.x*3.2+fi,d.y*2.1-uT*1.7));
  float yy=max(d.y,0.);
  float sway=(fbm(vec2(fi+uT*.5,d.y*1.1-uT*.9))-.47)*.42*yy;
  float x=d.x-sway;
  float w=(.035+.23*pow(yy,.6)*(1.-.45*yy))*(1.-smoothstep(.1,1.05,yy+(nn-.45)*1.1));
  float fio=fbm(vec2(x*9.+fi,yy*3.4-uT*3.1));
  float b=smoothstep(w+.012,w*.3,abs(x)+(fio-.45)*.16*yy)*smoothstep(-.02,.03,d.y)*step(.004,w)*mix(1.,smoothstep(.22,.62,fio)*1.5,smoothstep(.05,.5,yy));
  float core=smoothstep(w*.5+.003,0.,abs(x))*smoothstep(.5,.06,yy);
  vec3 fc=uFc[i];
  c+=fc*(b*2.1+b*b*.5)*I+mix(fc,vec3(1.,.97,.9),.6)*core*b*.8*I;
  c+=vec3(.15,.4,1.)*smoothstep(.055,.0,abs(x))*smoothstep(.24,.0,yy)*step(0.,d.y)*min(I*1.6,1.);
  c+=fc*I*(.55*exp(-length((d-vec2(0.,.35))*vec2(1.25,.9))*3.4)+.12*exp(-length(d)*1.1));
 }
 float pd=length(p-uP.xy);c+=uPc*uP.z*(.75*exp(-pd*3.4)+.35*smoothstep(.07,0.,abs(pd-uP.w))*exp(-uP.w*1.6));
 if(m>.5)c*=.72*exp(-(p.y-uH)*2.1)+.08;
 c=1.-exp(-c*1.35);c+=(h(gl_FragCoord.xy+fract(uT))-.5)*.022;
 gl_FragColor=vec4(c,1.);}`;
    const sh = (type, src) => {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
      return s;
    };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'a');
    gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    ['uR', 'uT', 'uH', 'uS', 'uA', 'uB', 'uC', 'uP', 'uPc', 'uF', 'uFc'].forEach(k => { U[k] = gl.getUniformLocation(pr, k); });
  } else document.body.classList.add('sem-webgl');

  const nrm = h => rgb(h).map(v => v / 255);
  const PAL = CENA.palette.map(nrm);
  const tint = [PAL[1], PAL[2]];

  let céuEstrelas = CENA.estrelas || .25;
  function drawSky() {
    if (!gl) return;
    const F = new Float32Array(16), C = new Float32Array(12);
    let i = 0, hot = [0, 0, 0], sum = 0;
    // o shader tem 4 vagas de chama: o conjunto em cena entra primeiro
    for (const s of Object.values(sets).sort((a, b) => b.alpha - a.alpha)) {
      if (s.type !== 'bicos' || s.alpha < .01) continue;
      for (const o of s.items) {
        const I = o.flame * s.alpha * lerp(.5, 1, o.dim) * (o.fraca ? .4 : 1), c = nrm(o.chama);
        if (i < 4) { F.set([sx(o.x) / H, 1 - sy(o.y) / H, o.fh * cam.z / H, I], i * 4); C.set(c.map(v => v * v), i * 3); i++; }
        hot = hot.map((v, k) => v + c[k] * I * o.dim); sum += I * o.dim;
      }
    }
    // a fumaça se tinge com a cor das chamas acesas
    [0, 1].forEach(j => { const base = PAL[j + 1], goal = sum > .1 ? base.map((v, k) => lerp(v, hot[k] / sum, .5)) : base; tint[j] = mix(tint[j], goal, .02); });
    gl.uniform2f(U.uR, ceu.width, ceu.height);
    gl.uniform1f(U.uT, RM ? T * .2 + 20 : T + 20);
    gl.uniform1f(U.uH, 1 - sy(tableY) / H);
    céuEstrelas += ((document.body.classList.contains('epilogo') ? 2.6 : CENA.estrelas || .25) - céuEstrelas) * .01;
    gl.uniform1f(U.uS, céuEstrelas);
    gl.uniform3fv(U.uA, PAL[0]); gl.uniform3fv(U.uB, tint[0]); gl.uniform3fv(U.uC, tint[1]);
    gl.uniform4f(U.uP, sx(pulse.x) / H, 1 - sy(pulse.y) / H, pulse.s * .55, (1 - pulse.s) * 1.1);
    gl.uniform3fv(U.uPc, pulse.c.map(v => v / 255));
    gl.uniform4fv(U.uF, F); gl.uniform3fv(U.uFc, C);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /* ---------- Palco ---------- */
  const palco = $('#palco'), main = palco.getContext('2d');
  const G = document.createElement('canvas'), g = G.getContext('2d');
  const B = document.createElement('canvas'), bloom = B.getContext('2d');
  let W = 0, H = 0, D = 1, tableY = 0, areaTop = 0;

  // Meia-largura interna (0..1) ao longo da altura t (0 = boca, 1 = fundo).
  function profile(type, t, w, h) {
    if (type === 'frasco') {
      const r = 22 / h, k = clamp((t - .3) / .62);
      const body = .27 + .73 * (ease(k) * .6 + k * .4);
      return t > 1 - r ? body * (1 - .16 * (1 - Math.sqrt(Math.max(0, 1 - ((t - 1 + r) / r) ** 2)))) : body;
    }
    const r = (w / 2) / h;
    return t > 1 - r ? Math.sqrt(Math.max(0, 1 - ((t - 1 + r) / r) ** 2)) : 1;
  }
  function shape(o, inset) {
    const p = new Path2D(), n = 90, hw = o.w / 2 - inset, h = o.h - inset;
    const pt = (i, side) => { const t = 1 - (1 - i / n) ** 2; p.lineTo(o.x + side * profile(o.type, t, o.w, o.h) * hw, o.y + t * h); };
    for (let i = 0; i <= n; i++) pt(i, -1);
    for (let i = n; i >= 0; i--) pt(i, 1);
    return p;
  }

  function layout() {
    W = innerWidth; H = innerHeight;
    if (!W || !H) return;
    D = Math.min(devicePixelRatio || 1, W > 1800 ? 1.25 : 1.75, nitidez);
    palco.width = G.width = W * D; palco.height = G.height = H * D;
    B.width = Math.ceil(W / 7); B.height = Math.ceil(H / 7);
    const baixo = H < 520, estreito = W < 700;
    areaTop = baixo ? 50 : 78;
    tableY = H - (baixo ? 150 : estreito ? 345 : clamp(H * .36, 275, 350));
    const avail = tableY - areaTop;
    for (const s of Object.values(sets)) {
      const n = s.items.length;
      s.rows = estreito && n > 4 ? 2 : 1;
      const cols = Math.ceil(n / s.rows), rowH = avail / s.rows;
      s.items.forEach((o, i) => {
        const r = Math.floor(i / cols), inRow = r < s.rows - 1 ? cols : n - cols * r, c = i - r * cols;
        const step = Math.min(W * (estreito ? .94 : .84) / inRow, 210);
        o.x = W / 2 + (c - (inRow - 1) / 2) * step;
        const base = tableY - (s.rows - 1 - r) * rowH - (r < s.rows - 1 ? 26 : 0);
        if (s.type === 'frasco') { o.h = avail * .66; o.w = Math.min(o.h * .84, W * .6); o.fill = .5; }
        else { o.h = Math.min(rowH * (s.rows > 1 ? .68 : .7), 420); o.w = Math.min(step * .56, o.h * .27, 96); o.fill = .6; }
        o.y = base - o.h;
        if (s.type === 'bicos') { o.y = base - avail * .24; o.fh = avail * .74; o.bw = Math.min(step * .3, avail * .085, 34); }
        else { o.outer = shape(o, 0); o.inner = shape(o, 3); }
      });
    }
    if (gl) { ceu.width = W * glScale; ceu.height = H * glScale; gl.viewport(0, 0, ceu.width, ceu.height); }
    Object.assign(cam, { x: W / 2, y: tableY, ay: tableY, z: 1 });
  }

  // Em máquinas lentas (menos de ~38 quadros/s por 3 s), reduz a resolução em até dois degraus.
  let lentos = 0, degraus = 0;
  function adaptar(ms) {
    if (ms > 120 || degraus === 2) return;
    lentos = ms > 26 ? lentos + ms : Math.max(0, lentos - ms * 2);
    if (lentos < 3000) return;
    lentos = 0; degraus++; glScale *= .68; nitidez = degraus === 1 ? 1 : .75;
    const antes = { ...cam }; layout(); Object.assign(cam, antes);
  }

  function camera(dt) {
    const s = sets[curSet], v = V[Math.max(cur, 0)];
    const foco = cur >= 0 && v.foco ? s.items.filter(o => v.foco.includes(o.id)) : [];
    const abertura = document.body.classList.contains('intro');
    const epilogo = document.body.classList.contains('epilogo');
    let z = abertura ? 1.22 : epilogo ? .8 : cur < 0 ? .94 : 1, x = abertura && W >= 700 ? W * .3 : W / 2, y = tableY, ay = tableY;
    if (foco.length && !epilogo) {
      const a = Math.min(...foco.map(o => o.x)), e = Math.max(...foco.map(o => o.x));
      z = clamp(W * .62 / (e - a + 190), 1, s.rows > 1 ? 1.22 : 1.3);
      x = lerp(W / 2, (a + e) / 2, s.rows > 1 ? .75 : clamp((z - 1) * 2.6));
      if (s.rows > 1 && z > 1.05) { y = foco.reduce((q, o) => q + o.y + o.h / 2, 0) / foco.length; ay = lerp(y, (areaTop + tableY) / 2, .3); }
    }
    if (!RM) { z *= 1 + .012 * Math.sin(T * .22); x += Math.sin(T * .17) * 7; }
    const k = 1 - Math.exp(-dt * (RM ? 9 : 1.7));
    cam.x += (x - cam.x) * k; cam.y += (y - cam.y) * k; cam.z += (z - cam.z) * k; cam.ay += (ay - cam.ay) * k;
    if (!RM) { mouse.sx += (mouse.x - mouse.sx) * .05; mouse.sy += (mouse.y - mouse.sy) * .05; }
  }
  const sx = x => (x - cam.x) * cam.z + W / 2 - mouse.sx * 14;
  const sy = y => (y - cam.y) * cam.z + cam.ay - mouse.sy * 5;

  /* ---------- Vidraria ---------- */
  const gradient = (x0, y0, x1, y1, stops) => { const f = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([k, c]) => f.addColorStop(k, c)); return f; };

  function drawVessel(o, alpha) {
    const { x, y, w, h } = o, hw = w / 2, top = surf(o), bot = y + h, depth = bot - top;
    const dark = Math.max(...o.sedCol) < 90, ga = alpha * lerp(.22, 1, o.dim);

    // halo atrás do vidro
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = ga * (.16 + .34 * o.glow);
    const hr = w * (1.5 + o.glow * .5);
    g.drawImage(sprite(mix(o.liq, o.sed > .3 && !dark ? o.sedCol : o.liq, .5)), x - hr, top + depth * .5 - hr * 1.3, hr * 2, hr * 2.6);
    g.globalAlpha = ga; g.globalCompositeOperation = 'source-over';
    g.fillStyle = gradient(x - hw, 0, x + hw, 0, [[0, 'rgba(190,225,255,.17)'], [.25, 'rgba(160,205,255,.03)'], [.75, 'rgba(160,205,255,.03)'], [1, 'rgba(190,225,255,.14)']]);
    g.fill(o.outer);

    // líquido
    g.save(); g.clip(o.inner);
    const wave = px => Math.sin(px * .09 + T * 2.1 + o.seed) * (1 + o.amp * 4) + Math.sin(px * .17 - T * 3.4) * (.5 + o.amp * 2.4);
    g.beginPath(); g.moveTo(x - hw, bot + 4);
    for (let i = 0; i <= 16; i++) { const px = x - hw + w * i / 16; g.lineTo(px, top + wave(px - x)); }
    g.lineTo(x + hw, bot + 4); g.closePath();
    g.fillStyle = gradient(0, top, 0, bot, [[0, css(mix(o.liq, WHITE, .3), .62)], [.45, css(o.liq, .55)], [1, css(mix(o.liq, WHITE, .16), .85)]]);
    g.fill(); g.clip();
    g.fillStyle = gradient(x - hw, 0, x + hw, 0, [[0, 'rgba(4,6,26,.5)'], [.28, 'rgba(255,255,255,.12)'], [.6, 'rgba(255,255,255,0)'], [1, 'rgba(4,6,26,.46)']]);
    g.fillRect(x - hw, top - 10, w, depth + 14);

    // turvação
    if (o.turb > .01) {
      g.globalAlpha = ga * o.turb;
      for (let i = 0; i < 9; i++) {
        const px = x + Math.sin(T * .5 + i * 2.3 + o.seed) * hw * .5, py = top + depth * (.1 + .85 * ((i * .37 + T * .045) % 1)), r = w * .55;
        g.drawImage(sprite(o.sedCol), px - r, py - r, r * 2, r * 2);
      }
    }
    // tinta que se espalha
    for (const p of o.plumes) {
      const k = p.a / p.l, r = w * p.r * (.35 + k * 1.5);
      g.globalAlpha = ga * .6 * Math.sin(Math.PI * clamp(k, .04, 1));
      g.drawImage(sprite(p.c), x + p.x * w - r, top + p.y * depth - r, r * 2, r * 2);
    }
    g.globalAlpha = ga;
    // sedimento
    if (o.sed > .01) {
      const sh = depth * .3 * o.sed;
      const edge = () => { for (let i = 0; i <= 22; i++) { const px = -hw + w * i / 22; g.lineTo(x + px, bot - sh + Math.sin(px * .13 + o.seed) * 2.6 + Math.sin(px * .31 + o.seed * 2) * 1.5 - Math.cos(px / hw * 1.4) * 5 * o.sed); } };
      g.beginPath(); g.moveTo(x - hw, bot + 4); edge(); g.lineTo(x + hw, bot + 4); g.closePath();
      g.fillStyle = gradient(0, bot - sh - 6, 0, bot, [[0, css(mix(o.sedCol, WHITE, dark ? .16 : .35))], [.35, css(o.sedCol)], [1, css(mix(o.sedCol, [8, 6, 30], .38))]]);
      g.fill();
      g.beginPath(); edge();
      g.strokeStyle = dark ? css(mix(o.liq, WHITE, .4), .75) : 'rgba(255,255,255,.75)'; g.lineWidth = 1.2; g.stroke();
      if (!RM) for (let i = 0; i < 7; i++) {
        const tw = Math.sin(T * 2.2 + i * 1.9 + o.seed);
        if (tw < .55) continue;
        g.globalAlpha = ga * (tw - .55) * 2; g.fillStyle = '#fff';
        g.beginPath(); g.arc(x + Math.sin(i * 7.1 + o.seed) * hw * .7, bot - sh * (.25 + .6 * ((i * .37) % 1)), 1.2, 0, TAU); g.fill();
      }
    }
    // flocos
    g.fillStyle = css(mix(o.sedCol, WHITE, dark ? .04 : .25));
    for (const k of o.flakes) {
      g.globalAlpha = ga * k.o;
      g.beginPath(); g.ellipse(x + k.x * hw * .88, top + k.y * depth, k.r, k.r * .6, k.p + T * k.s, 0, TAU); g.fill();
    }
    // bolhas
    g.globalAlpha = ga; g.strokeStyle = 'rgba(255,255,255,.75)'; g.fillStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 1;
    for (const k of o.bubbles) { g.beginPath(); g.arc(x + (k.x + Math.sin(T * 5 + k.p) * .05) * hw, top + k.y * depth, k.r, 0, TAU); g.stroke(); g.fill(); }
    g.restore();

    // superfície
    const tw = profile(o.type, 1 - o.fill, w, h) * hw - 3;
    g.save(); g.globalAlpha = ga; g.globalCompositeOperation = 'lighter'; g.lineWidth = 1.2;
    g.beginPath(); g.ellipse(x, top, tw, Math.max(3, tw * .13), 0, 0, TAU);
    g.fillStyle = css(mix(o.liq, WHITE, .4), .3); g.fill();
    g.strokeStyle = css(mix(o.liq, WHITE, .65), .75); g.stroke();
    for (const r of o.ripples) { g.beginPath(); g.ellipse(x, top, tw * r.a, tw * .13 * r.a, 0, 0, TAU); g.strokeStyle = `rgba(255,255,255,${(1 - r.a) * .9})`; g.stroke(); }
    g.restore();

    // contorno, reflexos e boca do vidro
    g.globalAlpha = ga;
    g.strokeStyle = gradient(x - hw, y, x + hw, y + h, [[0, 'rgba(240,250,255,.85)'], [.4, 'rgba(170,210,255,.32)'], [.7, css(mix(rgb(CENA.palette[2]), WHITE, .3), .55)], [1, 'rgba(235,245,255,.8)']]);
    g.lineWidth = 1.7; g.stroke(o.outer);
    g.save(); g.clip(o.inner); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    for (const [off, lw, a] of [[-.7, .07, .42], [-.5, .02, .3], [.8, .035, .26]]) {
      g.beginPath();
      for (let i = 0; i <= 30; i++) { const t = .05 + .83 * i / 30; g.lineTo(x + off * profile(o.type, t, w, h) * hw, y + t * h); }
      g.strokeStyle = gradient(0, y, 0, y + h, [[0, `rgba(255,255,255,${a})`], [.5, `rgba(255,255,255,${a * .35})`], [.85, `rgba(255,255,255,${a * .8})`], [1, 'rgba(255,255,255,0)']]);
      g.lineWidth = Math.min(w, 110) * lw; g.stroke();
    }
    g.restore();
    const rw = profile(o.type, 0, w, h) * hw + 4;
    g.beginPath(); g.ellipse(x, y, rw, Math.max(3.5, rw * .15), 0, 0, TAU);
    g.fillStyle = 'rgba(200,230,255,.08)'; g.fill();
    g.strokeStyle = 'rgba(240,250,255,.85)'; g.lineWidth = 2.2; g.stroke();
    g.globalAlpha = 1;
  }

  function drawBurner(o, alpha) {
    const { x, y, bw } = o, hgt = tableY - y;
    g.globalAlpha = alpha * lerp(.35, 1, o.dim);
    const box = (hw, y0, y1, r) => {
      g.fillStyle = gradient(x - hw, 0, x + hw, 0, [[0, '#15131f'], [.22, '#8d93ad'], [.36, '#e6ecff'], [.55, '#4a4d66'], [.85, '#1b1927'], [1, '#5c5f7c']]);
      g.beginPath(); g.roundRect(x - hw, y0, hw * 2, y1 - y0, r); g.fill();
    };
    box(bw * .36, y, tableY - 8, 3); box(bw * .5, y + hgt * .45, y + hgt * .62, 4); box(bw * .46, y, y + 7, 3); box(bw * 1.5, tableY - 10, tableY, 6);
    if (o.flame > .02) { // a chama ilumina o metal
      const r = bw * 2.4, c = sprite(rgb(o.chama));
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = alpha * o.flame * .5;
      g.drawImage(c, x - r, y - r * .7, r * 2, r * 2);
      if (!gl) g.drawImage(c, x - o.fh * .14, y - o.fh * .85, o.fh * .28, o.fh);
      g.globalCompositeOperation = 'source-over';
    }
    g.globalAlpha = 1;
  }

  function drawDropper(d, alpha) {
    const t = T - d.t; if (t < 0) return;
    const o = d.o, s = clamp(o.w / 80, .5, 1) * (o.type === 'frasco' ? 1.15 : 1);
    const inn = ease(t / .75), out = ease((t - 2.35) / .8);
    const y = o.y - 16 * s - (1 - inn + out) * (o.h * .7 + 90), x = o.x, L = 118 * s, w = 15 * s;
    g.globalAlpha = alpha * clamp(inn * 1.4 - out);
    g.fillStyle = gradient(x - w, 0, x + w, 0, [[0, css(mix(d.c, [10, 5, 30], .7))], [.35, css(mix(d.c, WHITE, .25))], [1, css(mix(d.c, [10, 5, 30], .75))]]);
    g.beginPath(); g.roundRect(x - w * .62, y - L - 34 * s, w * 1.24, 38 * s, [w * .6, w * .6, 3, 3]); g.fill();
    const p = new Path2D();
    p.moveTo(x - w / 2, y - L); p.lineTo(x - w / 2, y - 34 * s); p.quadraticCurveTo(x - w * .4, y - 18 * s, x - 2.5 * s, y);
    p.lineTo(x + 2.5 * s, y); p.quadraticCurveTo(x + w * .4, y - 18 * s, x + w / 2, y - 34 * s); p.lineTo(x + w / 2, y - L); p.closePath();
    g.save(); g.clip(p); g.fillStyle = css(d.c, .9); g.fillRect(x - w, y - L * lerp(.82, .5, clamp((t - .7) / 1.2)), w * 2, L); g.restore();
    g.fillStyle = 'rgba(220,240,255,.14)'; g.fill(p);
    g.strokeStyle = 'rgba(235,248,255,.8)'; g.lineWidth = 1.3; g.stroke(p);
    g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(x - w * .28, y - L + 6, 2 * s, L * .62);
    // cada gota toca a superfície no mesmo instante em que runStep dispara as ondulações
    for (const hit of [.95, 1.35, 1.75]) {
      const k = (t - hit + .42) / .42; if (k <= 0 || k >= 1) continue;
      const fall = clamp((k - .4) / .6) ** 2, dy = lerp(y + 5 * s, surf(o), fall), r = 5.6 * s * clamp(k / .4), st = 1 + fall * .7;
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= .7; g.drawImage(sprite(d.c), x - r * 4, dy - r * 4, r * 8, r * 8); g.restore();
      g.fillStyle = css(mix(d.c, WHITE, .3)); g.beginPath(); g.ellipse(x, dy, r / Math.sqrt(st), r * st, 0, 0, TAU); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(x - r * .3, dy - r * .35, r * .25, 0, TAU); g.fill();
    }
    g.globalAlpha = 1;
  }

  /* ---------- Espectro de emissão ---------- */
  let specA = 0, specLast = null;
  function nmColor(nm) {
    let r = 0, v = 0, z = 0;
    if (nm < 440) { r = (440 - nm) / 60; z = 1; } else if (nm < 490) { v = (nm - 440) / 50; z = 1; } else if (nm < 510) { v = 1; z = (510 - nm) / 20; }
    else if (nm < 580) { r = (nm - 510) / 70; v = 1; } else if (nm < 645) { r = 1; v = (645 - nm) / 65; } else r = 1;
    return [r, v, z].map(k => 255 * clamp(k) ** .8);
  }
  function drawSpectrum(dt) {
    if (specIon) specLast = specIon;
    specA += ((specIon ? 1 : 0) - specA) * (1 - Math.exp(-dt * 3));
    if (specA < .02 || !specLast) return;
    const w = Math.min(W * .84, 620), x0 = (W - w) / 2, y = areaTop + 12, h = H < 520 ? 12 : 20, X = nm => x0 + (nm - 400) / 300 * w;
    main.save(); main.globalAlpha = specA;
    main.fillStyle = 'rgba(3,3,12,.72)'; main.beginPath(); main.roundRect(x0 - 14, y - 10, w + 28, h + 38, 12); main.fill();
    const f = main.createLinearGradient(x0, 0, x0 + w, 0);
    for (let i = 0; i <= 30; i++) f.addColorStop(i / 30, css(nmColor(400 + i * 10), .2));
    main.fillStyle = f; main.fillRect(x0, y, w, h);
    main.font = '500 12px Jost, system-ui, sans-serif'; main.textAlign = 'center'; main.fillStyle = 'rgba(235,240,255,.85)';
    [400, 500, 600, 700].forEach(nm => main.fillText(nm, X(nm), y + h + 19));
    main.fillText('nm', X(650), y + h + 19);
    main.globalCompositeOperation = 'lighter';
    for (const nm of specLast) {
      const c = nmColor(nm);
      main.fillStyle = css(mix(c, WHITE, .35)); main.fillRect(X(nm) - 1.2, y - 3, 2.4, h + 6);
      main.drawImage(sprite(c), X(nm) - 22, y - 18, 44, h + 36);
    }
    main.restore();
  }

  /* ---------- Simulação ---------- */
  function simulate(o, dt) {
    const k = r => 1 - Math.exp(-dt * r);
    o.liq = mix(o.liq, o.liqT, k(1.3)); o.sedCol = mix(o.sedCol, o.sedColT, k(1.5));
    o.sed += (o.sedT - o.sed) * k(o.sedT < o.sed ? 1.2 : .75); o.turb += (o.turbT - o.turb) * k(1.4);
    o.glow *= Math.exp(-dt * .9); o.amp *= Math.exp(-dt * 1.5); o.dim += (o.dimT - o.dim) * k(2.4);
    o.flame += (o.flameT - o.flame) * k(2.2); o.emit -= dt;
    if (o.type === 'bicos') { if (o.flame > .3 && !o.fraca && sets[o.set].alpha > .5 && rnd() < dt * 7) embers(o, 1); return; }
    const floor = 1 - .3 * o.sed;
    if (o.emit > 0 && !RM) for (let i = 0; i < (leve ? 1 : 2); i++) if (o.flakes.length < (leve ? 44 : 110)) o.flakes.push({ x: rnd(-.95, .95), y: rnd(.02, .5), v: rnd(.1, .3), r: rnd(.9, 3), p: rnd(TAU), s: rnd(-2, 2), o: 0 });
    if (o.dissolving > 0) { o.dissolving -= dt; if (!RM && rnd() < .7) o.flakes.push({ x: rnd(-.8, .8), y: floor, v: -rnd(.12, .34), r: rnd(1, 2.6), p: rnd(TAU), s: 1, o: .9, up: 1 }); }
    for (const f of o.flakes) { f.y += f.v * dt; f.x = clamp(f.x + Math.sin(T * 1.4 + f.p) * .12 * dt, -1, 1); f.o = f.up ? f.o - dt * .55 : Math.min(1, f.o + dt * 2); }
    o.flakes = o.flakes.filter(f => f.o > 0 && f.y > 0 && f.y < Math.min(floor + .03, .97));
    for (const p of o.plumes) { p.a += dt; p.x = clamp(p.x + (p.vx + Math.sin(T * 1.5 + p.p) * .1) * dt, -.45, .45); p.y = Math.min(.95, p.y + p.vy * dt); p.vy *= Math.exp(-dt * .7); }
    o.plumes = o.plumes.filter(p => p.a < p.l);
    const big = o.type === 'frasco';
    if (o.gas > 0) { o.gas -= dt; o.amp = Math.max(o.amp, .4); if (rnd() < dt * (big ? 46 : 18)) o.bubbles.push({ x: rnd(-.3, .3) * (big ? .6 : 1), y: .98, r: rnd(1.4, big ? 6.5 : 4), p: rnd(TAU) }); }
    for (const q of o.bubbles) q.y -= dt * (.3 + q.r * .06);
    o.bubbles = o.bubbles.filter(q => q.y > .01);
    for (const r of o.ripples) r.a += dt * 1.5;
    o.ripples = o.ripples.filter(r => r.a < 1);
  }

  const motes = Array.from({ length: RM ? 0 : leve ? 15 : 64 }, () => ({ x: Math.random(), y: Math.random(), z: rnd(.2, 1), p: rnd(TAU) }));
  const moteColors = [rgb(CENA.palette[1]), rgb(CENA.palette[2]), WHITE];

  function drawAir(dt) {
    main.setTransform(D, 0, 0, D, 0, 0); main.globalCompositeOperation = 'lighter';
    for (const p of air) {
      p.a += dt; p.vy += p.g * dt; p.x += (p.vx + Math.sin(T * 2 + p.l * 40) * 8) * dt; p.y += p.vy * dt;
      if (p.floor && p.y > p.floor) { p.a = p.l; sets[curSet].items[0].amp = .5; }
      const k = clamp(1 - p.a / p.l), r = p.r * cam.z * (1.4 + k * 1.8), X = sx(p.x), Y = sy(p.y);
      main.globalAlpha = k; main.drawImage(sprite(p.c), X - r, Y - r, r * 2, r * 2);
      main.globalAlpha = k * .9; main.fillStyle = '#fff'; main.beginPath(); main.arc(X, Y, p.r * .25 * cam.z, 0, TAU); main.fill();
    }
    air = air.filter(p => p.a < p.l);
    // poeira de luz: poucas partículas próximas da lente ficam grandes e desfocadas
    motes.forEach((m, i) => {
      const perto = m.z > .86, r = perto ? 20 + m.z * 24 : 1.5 + m.z * 4;
      const x = ((m.x + T * .004 * m.z + Math.sin(T * .2 + m.p) * .012) % 1) * (W + 160) - 80 - mouse.sx * 50 * m.z;
      const y = (((m.y - T * .009 * m.z) % 1 + 1) % 1) * (H + 160) - 80;
      main.globalAlpha = (perto ? .1 : .5) * (.55 + .45 * Math.sin(T * .9 + m.p));
      main.drawImage(sprite(moteColors[i % 3]), x - r, y - r, r * 2, r * 2);
    });
    main.globalAlpha = 1; main.globalCompositeOperation = 'source-over';
  }

  function composite() {
    const ty = sy(tableY) * D, w = palco.width, h = palco.height;
    main.setTransform(1, 0, 0, 1, 0, 0); main.globalCompositeOperation = 'source-over'; main.clearRect(0, 0, w, h);
    if (leve) { main.drawImage(G, 0, 0); return; }
    // reflexo na bancada, esmaecendo com a distância
    main.save(); main.globalAlpha = .34; main.translate(0, 2 * ty); main.scale(1, -1); main.drawImage(G, 0, 0); main.restore();
    const fade = main.createLinearGradient(0, ty, 0, ty + 190 * D); fade.addColorStop(0, 'rgba(0,0,0,0)'); fade.addColorStop(1, '#000');
    main.globalCompositeOperation = 'destination-out'; main.fillStyle = fade; main.fillRect(0, ty, w, h - ty);
    main.clearRect(0, 0, w, ty);
    main.globalCompositeOperation = 'source-over'; main.globalAlpha = 1; main.drawImage(G, 0, 0);
    // brilho difuso
    bloom.clearRect(0, 0, B.width, B.height); bloom.drawImage(G, 0, 0, B.width, B.height);
    main.globalCompositeOperation = 'lighter'; main.globalAlpha = .3; main.imageSmoothingQuality = 'high'; main.drawImage(B, 0, 0, w, h);
    main.globalAlpha = 1;
  }

  let last = 0, raf = 0;
  function syncFrames() {
    if (active && !document.hidden) {
      if (!raf) raf = requestAnimationFrame(frame);
    } else {
      if (raf) cancelAnimationFrame(raf);
      raf = 0; last = 0;
    }
  }
  function frame(now) {
    raf = 0;
    if (!active || document.hidden) { last = 0; return; }
    syncFrames();
    if (!W || (leve && last && now - last < 31)) return;
    const ms = last ? now - last : 16.67, real = clamp(ms / 1000, 0, .05); last = now;
    if (!leve) adaptar(ms);
    const dt = real * speed; T += dt;
    const due = queue.filter(e => e.t <= T); queue = queue.filter(e => e.t > T); due.forEach(e => e.fn());
    falando -= real;
    if (playing && cur >= 0) { wait -= dt; if (wait <= 0 && falando <= 0) { if (cur + 1 < V.length) go(cur + 1, true); else finish(); } }
    camera(real);
    pulse.s *= Math.exp(-dt * 1.5);
    for (const s of Object.values(sets)) {
      const on = s.name !== curSet ? 0 : cur < 0 && !document.body.classList.contains('intro') ? .22 : 1; // recua atrás da cartela
      s.alpha += (on - s.alpha) * (1 - Math.exp(-dt * (on ? 2.2 : 4.5)));
      s.items.forEach(o => simulate(o, dt));
    }
    droppers = droppers.filter(d => T - d.t < 3.2);
    drawSky();

    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, G.width, G.height);
    g.setTransform(D * cam.z, 0, 0, D * cam.z, D * sx(0), D * sy(0));
    for (const s of Object.values(sets)) if (s.alpha > .01) s.items.forEach(o => (s.type === 'bicos' ? drawBurner : drawVessel)(o, s.alpha));
    droppers.forEach(d => drawDropper(d, sets[d.o.set].alpha));
    composite(); drawAir(dt); drawSpectrum(real);

    for (const o of Object.values(all)) {
      const ly = sy(o.type === 'bicos' ? tableY : o.y + o.h) + 8, st = o.el.style;
      const a = cur < 0 || ly > tableY + 30 ? 0 : sets[o.set].alpha * lerp(.25, 1, o.dim); // abaixo disso ficam os versos
      st.opacity = a.toFixed(3); st.visibility = a < .05 ? 'hidden' : 'visible';
      st.transform = `translate(${sx(o.x).toFixed(1)}px,${ly.toFixed(1)}px) translateX(-50%)`;
    }
  }

  /* ---------- Comunicação com a página ---------- */
  const applyMode = () => document.body.classList.toggle('ver-poema', mode === 'explore' && innerWidth >= 1000);
  addEventListener('message', ({ data: d, source }) => {
    if (source !== window.parent || !d || d.source !== 'marcha-shell') return;
    const cmd = {
      init() { voz = d.voz || ''; speed = Number(d.speed) || 1; mode = d.mode; active = d.active !== false; applyMode(); document.body.classList.toggle('intro', !!d.intro); },
      play, pause, reset,
      epilogo() { go(V.length - 1); finish(); },
      previous() { pause(); go(Math.max(0, cur - 1)); },
      next() { pause(); go(cur + 1); },
      replay() { const i = Math.max(0, cur); cur = -2; go(i); },
      jump() { pause(); go(Number(d.index) || 0); },
      speed() { speed = Number(d.speed) || 1; },
      voz() { voz = d.voz || ''; if (!voz) falando = 0; },
      mode() { mode = d.mode; if (mode === 'explore') pause(); applyMode(); },
      poem() { document.body.classList.toggle('ver-poema'); },
      visibility() { active = d.active !== false; if (!active) pause(); },
      progressReset: reset
    }[d.command];
    cmd?.();
    syncFrames();
  });

  $('#fecharPoema').addEventListener('click', () => document.body.classList.remove('ver-poema'));
  $('#ficha .fechar').addEventListener('click', () => $('#ficha').classList.remove('aberta'));
  $('#pularEpilogo')?.addEventListener('click', () => quadro(quadros.length - 1));
  $('#verMapa')?.addEventListener('click', () => post('navigate', { index: 4 }));
  $('#verDeNovo')?.addEventListener('click', () => post('navigate', { index: 0, play: true }));
  addEventListener('pointermove', e => { mouse.x = e.clientX / W * 2 - 1; mouse.y = e.clientY / H * 2 - 1; post('activity'); }, { passive: true });
  addEventListener('pointerdown', () => post('activity'), { passive: true });
  addEventListener('keydown', e => {
    if (e.code === 'Space' && e.target.tagName === 'BUTTON') return;
    if (['Space', 'ArrowLeft', 'ArrowRight', 'KeyF', 'KeyP', 'KeyN'].includes(e.code) && !e.ctrlKey && !e.metaKey) { e.preventDefault(); post('key', { code: e.code, alt: e.altKey }); }
  });
  addEventListener('resize', layout);

  document.addEventListener('visibilitychange', syncFrames);
  resetWorld(); layout(); syncFrames();
  post('ready', { total: V.length, current: 0, text: '' });
})();
