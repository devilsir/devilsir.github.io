// Exploração de uma ilha: câmera, caminhada, encontros e diálogos.
(() => {
  'use strict';
  const EB = window.EB;
  const { html, Icone, dados: D, regras: R } = EB;
  const { useState, useEffect, useRef, useMemo } = React;
  const MUNDO = 3000, H = 720, PE = 640; // largura do mundo, altura virtual e linha dos pés
  const VEL = 400, ALCANCE = 150;
  const FATOR = { ceu: 0.12, meio: 0.5, chao: 1, frente: 1.22 };

  function Portao({ aberto, guardiao }) {
    return html`<svg class="portao ${aberto ? 'aberto' : ''} ${guardiao ? 'guardiao-porta' : ''}" viewBox="0 0 220 300" aria-hidden="true">
      <path class="luz" d="M46 292V128a64 64 0 0 1 128 0v164z" /><path class="giro" d="M66 292V130a44 44 0 0 1 88 0v162M88 292V134a22 22 0 0 1 44 0v158" /><path class="estrelas" d="M110 168l5 11 11 5-11 5-5 11-5-11-11-5 11-5zM78 214l3 7 7 3-7 3-3 7-3-7-7-3 7-3zM143 236l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" />
      <path class="pedra" d="M20 296V128a90 90 0 0 1 180 0v168h-30V128a60 60 0 0 0-120 0v168z" /><path class="pedra-luz" d="M170 296V128a60 60 0 0 0-60-60V38a90 90 0 0 1 90 90v168z" />
      <path class="runas" d="M35 250v-16M35 210l-6 8M35 170v14M48 98l8 8M78 62l5 10M110 48v10M142 62l-5 10M172 98l-8 8M185 170v14M185 210l6 8M185 250v-16" /></svg>`;
  }

  function Ilha({ indice, save, pausado, inicio = 5, aoMissao, aoBatalha, aoResponder, aoFala, aoViajar, aoGuardiao, aoMapa, abrir }) {
    const ilha = D.ilhas[indice], reg = R.regiao(ilha.region), ini = save.learningMode === 'beginner', pet = R.pet(save);
    const palco = useRef(null), mundo = useRef(null), eu = useRef(null), echo = useRef(null), bicho = useRef(null), seta = useRef(null);
    const telas = { ceu: useRef(null), meio: useRef(null), chao: useRef(null), frente: useRef(null) };
    const tam = EB.useTamanho(palco), e = tam ? tam.a / H : 1;
    const [perto, setPerto] = useState(null), [fala, setFala] = useState(null);
    const v = useRef({ x: inicio * 30, eco: inicio * 30 - 70, pet: inicio * 30 + 60, cam: null, destino: null, ao: null, esq: false, dir: false, toque: 0 });

    const feita = ilha.activityType === 'mission' ? save.completedMissions.includes(ilha.activityId) : save.answeredNpcs.includes(ilha.activityId);
    const ultima = indice === 8 && !save.bossDefeated;
    const alvos = useMemo(() => {
      const l = [...D.npcs.filter(n => n.island === ilha.id).map(n => ({ id: n.id, tipo: 'morador', x: n.x * 30, npc: R.morador(save, n) })), ...D.mobs.filter(m => m.island === ilha.id).map(m => ({ id: m.id, tipo: 'criatura', x: m.x * 30, mob: m })), { id: 'portao', tipo: 'portao', x: 2760 }];
      if (ilha.activityType === 'mission') { const m = R.missoes[ilha.activityId]; l.push({ id: m.id, tipo: 'missao', x: m.x * 30, missao: m }); }
      return l.sort((a, b) => a.x - b.x);
    }, [ilha.id, save.schoolMode]);
    const objetivo = feita ? 'portao' : ilha.activityId;

    // Pinta as camadas (só quando muda a ilha ou o tamanho da janela).
    useEffect(() => {
      if (!tam || !tam.a) return;
      const vista = tam.l / e, alt = EB.nitidez(tam.a);
      for (const [k, r] of Object.entries(telas)) { const l = vista + Math.max(0, MUNDO - vista) * FATOR[k]; EB.cenarios.pintar(r.current, ilha.id, k, l, alt); r.current.style.width = l * e + 'px'; }
      v.current.cam = null;
    }, [tam, ilha.id]);
    useEffect(() => { EB.som.tema(ilha.region); }, [ilha.region]);

    const abrirEncontro = a => {
      EB.som.tocar('pagina');
      const n = a.npc, m = a.missao;
      if (n) aoFala(ilha.id, n.name, n.greeting); else if (m) aoFala(m.id, m.npc, ini ? D.guias[m.id].dialogue : m.falaEn);
      setFala({ a, erradas: [], ok: n && save.answeredNpcs.includes(n.id), opcoes: n && EB.embaralhar(n.options) });
    };
    const livre = !pausado && !fala;
    const estado = useRef({});
    estado.current = { livre, alvos, abrirEncontro, e, vista: tam ? tam.l / e : 1280, objetivo };

    // Um único laço de animação: move o Runner, a câmera e os companheiros direto no DOM.
    useEffect(() => {
      let raf, antes = performance.now(), pertoId = null, andava = null;
      const passo = agora => {
        raf = requestAnimationFrame(passo);
        const s = estado.current, d = v.current, dt = Math.min(0.25, (agora - antes) / 1000); // até 4 quadros por segundo a velocidade se mantém
        antes = agora;
        if (document.hidden || !s.e) return;
        let rumo = 0, chegou = null;
        const anda = VEL * dt;
        if (s.livre) {
          rumo = Math.sign((d.dir ? 1 : 0) - (d.esq ? 1 : 0) + d.toque);
          if (rumo) { d.destino = null; d.ao = null; }
          else if (d.destino !== null) {
            const falta = d.destino - d.x;
            // para exatamente no destino, mesmo com quadros longos
            if (Math.abs(falta) <= anda) { d.x = d.destino; chegou = d.ao; d.destino = d.ao = null; } else rumo = Math.sign(falta);
          }
        }
        d.x = Math.max(90, Math.min(2860, d.x + rumo * anda));
        chegou?.();
        const lado = rumo || d.lado || 1; d.lado = lado;
        const k = Math.min(1, dt * 5);
        d.eco += (d.x - lado * 78 - d.eco) * k; d.pet += (d.x - lado * 150 - d.pet) * k * 0.8;
        const alvoCam = Math.max(0, Math.min(MUNDO - s.vista, d.x + lado * 60 - s.vista / 2));
        d.cam = d.cam === null ? alvoCam : d.cam + (alvoCam - d.cam) * Math.min(1, dt * 4.5);
        const cam = s.vista >= MUNDO ? 0 : d.cam;
        for (const [n, r] of Object.entries(telas)) if (r.current) r.current.style.transform = 'translate3d(' + (-cam * FATOR[n] * s.e).toFixed(1) + 'px,0,0)';
        if (mundo.current) mundo.current.style.transform = 'translate3d(' + (-cam * s.e).toFixed(1) + 'px,0,0)';
        const por = (r, x) => { if (r.current) r.current.style.transform = 'translate3d(' + (x * s.e).toFixed(1) + 'px,0,0)'; };
        por(eu, d.x); por(echo, d.eco); por(bicho, d.pet);
        const chave = rumo + '/' + lado;
        if (chave !== andava) { andava = chave; for (const r of [eu, bicho]) { r.current?.classList.toggle('andando', !!rumo); r.current?.classList.toggle('vira', lado < 0); } }
        const p = s.alvos.reduce((m, a) => { const q = Math.abs(a.x - d.x); return q < ALCANCE && (!m || q < Math.abs(m.x - d.x)) ? a : m; }, null);
        if ((p?.id || null) !== pertoId) { pertoId = p?.id || null; setPerto(pertoId); }
        const o = s.alvos.find(a => a.id === s.objetivo), sx = o ? o.x - cam : 0;
        if (seta.current) { const lugar = !o || (sx > 20 && sx < s.vista - 20) ? '' : sx <= 20 ? 'esquerda' : 'direita'; if (seta.current.dataset.lado !== lugar) seta.current.dataset.lado = lugar; }
      };
      raf = requestAnimationFrame(passo);
      const soltar = () => Object.assign(v.current, { esq: false, dir: false, toque: 0 });
      const tecla = ev => {
        const alvo = ev.target;
        if (ev.type === 'keydown' && (ev.ctrlKey || ev.metaKey || ev.altKey || alvo.closest?.('input, textarea, select'))) return;
        const t = ev.key.toLowerCase(), d = v.current, desce = ev.type === 'keydown';
        if (t === 'arrowleft' || t === 'a') { d.esq = desce && estado.current.livre; if (d.esq) ev.preventDefault(); }
        if (t === 'arrowright' || t === 'd') { d.dir = desce && estado.current.livre; if (d.dir) ev.preventDefault(); }
        if (desce && !ev.repeat && estado.current.livre && (t === 'e' || (t === 'enter' && !alvo.closest?.('button')))) {
          const p = estado.current.alvos.find(a => a.id === pertoId);
          if (p) { ev.preventDefault(); soltar(); estado.current.abrirEncontro(p); }
        }
      };
      window.addEventListener('keydown', tecla); window.addEventListener('keyup', tecla); window.addEventListener('blur', soltar);
      return () => { cancelAnimationFrame(raf); window.removeEventListener('keydown', tecla); window.removeEventListener('keyup', tecla); window.removeEventListener('blur', soltar); };
    }, []);
    useEffect(() => { if (!livre) Object.assign(v.current, { esq: false, dir: false, toque: 0, destino: null, ao: null }); }, [livre]);

    const andarAte = (x, ao) => { if (livre) { v.current.destino = x; v.current.ao = ao || null; } };
    const irAlvo = a => { const lado = v.current.x <= a.x ? -1 : 1; andarAte(Math.max(100, a.x + lado * 96), () => estado.current.abrirEncontro(a)); };
    const tocarChao = ev => { if (ev.target.closest('button') || !livre) return; const r = palco.current.getBoundingClientRect(); andarAte((ev.clientX - r.left) / e + (v.current.cam || 0)); };
    const marca = a => {
      if (a.tipo === 'missao') return save.completedMissions.includes(a.id) ? 'certo' : 'estrela';
      if (a.tipo === 'morador') return save.answeredNpcs.includes(a.id) ? 'certo' : 'fala';
      if (a.tipo === 'criatura') return save.defeatedMobs.includes(a.id) ? 'certo' : 'espada';
      return feita ? 'avancar' : 'cadeado';
    };
    const nome = a => a.missao?.npc || a.npc?.name || a.mob?.name || (feita && ultima ? 'Torre do Guardião' : 'Portão');
    const verbo = a => ({ missao: 'Falar com ' + nome(a), morador: 'Falar com ' + nome(a), criatura: 'Encarar ' + nome(a), portao: feita ? 'Atravessar o portão' : 'Examinar o portão' })[a.tipo];
    const alvoPerto = alvos.find(a => a.id === perto), c = EB.contagemIlha(save, ilha);
    const segurar = d => ({ onPointerDown: ev => { ev.currentTarget.setPointerCapture(ev.pointerId); v.current.toque = d; }, onPointerUp: () => { v.current.toque = 0; }, onPointerCancel: () => { v.current.toque = 0; }, onContextMenu: ev => ev.preventDefault() });

    return html`<main class="tela ilha" style=${{ '--acento': reg.accent }}>
      <div class="palco" ref=${palco} style=${{ '--e': e }} onClick=${tocarChao}>
        <canvas ref=${telas.ceu} /><canvas ref=${telas.meio} /><canvas ref=${telas.chao} />
        <div class="mundo" ref=${mundo}>
          ${alvos.map(a => html`<button type="button" key=${a.id} tabindex="-1" class="alvo ${a.tipo} ${a.id === perto ? 'perto' : ''} ${a.id === objetivo ? 'principal-alvo' : ''}" style=${{ left: a.x * e + 'px', '--acento': a.mob?.accent || reg.accent }} aria-label=${verbo(a)} onClick=${() => irAlvo(a)}>
            <span class="placa"><${Icone} nome=${marca(a)} class="marca ${marca(a)}" /><b>${nome(a)}</b></span>
            ${a.tipo === 'missao' ? html`<${EB.Morador} id=${'mission:' + a.missao.npc} class="corpo parado ${a.missao.npc === 'Pip the Fox' ? 'raposa' : a.missao.npc === 'Ancient Stag' ? 'cervo' : ''}" />` : a.tipo === 'morador' ? html`<${EB.Morador} id=${a.id} class="corpo parado" />` : a.tipo === 'criatura' ? html`<${EB.Criatura} mob=${a.mob} pura=${save.defeatedMobs.includes(a.id)} virada=${true} class="corpo vivo" />` : html`<${Portao} aberto=${feita} guardiao=${ultima} />`}</button>`)}
          <div class="ator eco" ref=${echo}><${EB.Echo} cor=${save.echoColor} class="flutua" /></div>
          ${pet && html`<div class="ator mascote" ref=${bicho}><${EB.Pet} id=${pet.id} /></div>`}
          <div class="ator eu" ref=${eu}><${EB.Runner} save=${save} /></div>
        </div>
        <div class="particulas ${ilha.region}" aria-hidden="true">${Array.from({ length: 14 }, (_, i) => html`<i key=${i} style=${{ left: (i * 73) % 100 + '%', top: 20 + ((i * 37) % 60) + '%', '--d': -(i * 1.3) + 's', '--t': 6 + (i % 5) * 1.6 + 's' }} />`)}</div>
        <canvas ref=${telas.frente} class="frente" />
        <div class="seta-objetivo" ref=${seta} data-lado=""><${Icone} nome="direita" /><span>${feita ? 'Portão' : 'Objetivo'}</span></div>
      </div>
      <${EB.Topo} save=${save} abrir=${abrir} aoVoltar=${aoMapa}>
        <p class="objetivo"><strong>${ilha.name}</strong><span>${feita ? (ultima ? 'O Guardião espera além do portão.' : 'Ilha restaurada. O portão está aberto.') : ilha.objective}</span></p>
        <ul class="contas"><li title="Conversas"><${Icone} nome="fala" />${c.gente[0]}/${c.gente[1]}</li><li title="Criaturas"><${Icone} nome="espada" />${c.bichos[0]}/${c.bichos[1]}</li></ul><//>
      ${!fala && html`<div class="controles">
        <div class="direcoes"><button type="button" aria-label="Andar para a esquerda" ...${segurar(-1)}><${Icone} nome="esquerda" /></button><button type="button" aria-label="Andar para a direita" ...${segurar(1)}><${Icone} nome="direita" /></button></div>
        ${alvoPerto ? html`<button type="button" class="interagir" onClick=${() => abrirEncontro(alvoPerto)}><kbd>E</kbd><span>${verbo(alvoPerto)}</span></button>` : html`<p class="dica-teclas"><kbd>A</kbd><kbd>D</kbd> ou clique para andar</p>`}</div>`}
      ${fala && html`<${Conversa} key=${fala.a.id} fala=${fala} setFala=${setFala} save=${save} ilha=${ilha} indice=${indice} feita=${feita} ultima=${ultima} ini=${ini} ...${{ aoMissao, aoBatalha, aoResponder, aoViajar, aoGuardiao, aoMapa, x: () => v.current.x / 30 }} />`}
    </main>`;
  }

  // Caixa de diálogo: retrato, fala, frase em inglês e escolhas.
  function Conversa({ fala, setFala, save, ilha, indice, feita, ultima, ini, aoMissao, aoBatalha, aoResponder, aoViajar, aoGuardiao, aoMapa, x }) {
    const { a } = fala, caixa = useRef(null), fechar = () => setFala(null);
    EB.useEsc(fechar);
    useEffect(() => { (caixa.current.querySelector('.botao.principal') || caixa.current).focus({ preventScroll: true }); }, [fala.ok]);
    const n = a.npc, m = a.missao, b = a.mob;
    const responder = op => {
      if (fala.ok || fala.erradas.includes(op)) return;
      if (op === n.answer) { EB.som.tocar('certo'); setFala({ ...fala, ok: true, nova: !save.answeredNpcs.includes(n.id) }); aoResponder(n); }
      else { EB.som.tocar('erro'); setFala({ ...fala, erradas: [...fala.erradas, op] }); }
    };
    EB.useTecla(ev => { if (n && !fala.ok && '123'.includes(ev.key)) responder(fala.opcoes[+ev.key - 1]); });
    const feitaMissao = m && save.completedMissions.includes(m.id), vencida = b && save.defeatedMobs.includes(b.id), prox = D.ilhas[indice + 1];
    const quem = n ? [n.name, n.role] : m ? [m.npc, m.titulo] : b ? [b.name, b.title + ', nível ' + b.level] : [ultima && feita ? 'Torre do Guardião' : 'Portão da rota', ilha.name];
    return html`<section class="conversa" role="dialog" aria-label=${quem[0]} tabindex="-1" ref=${caixa}>
      <div class="conversa-retrato ${b ? 'bicho' : ''}" aria-hidden="true">${n ? html`<${EB.Morador} id=${n.id} busto=${true} />` : m ? html`<${EB.Morador} id=${'mission:' + m.npc} busto=${true} />` : b ? html`<${EB.Criatura} mob=${b} pura=${vencida} />` : html`<${EB.Echo} cor=${save.echoColor} humor=${feita ? 'feliz' : 'triste'} />`}</div>
      <div class="conversa-corpo">
        <header><h2>${quem[0]}</h2><p class="suave">${quem[1]}</p></header>
        ${n && html`
          <p>${fala.ok ? n.success : n.greeting}</p>
          <${EB.Papel} en=${n.english} opcoes=${save.settings} />
          ${fala.ok ? html`${fala.nova && html`<p class="ganho"><${Icone} nome="moeda" />+${n.reward.coins} moedas</p>`}<div class="acoes"><${EB.Botao} onClick=${fechar}>Até logo<//></div>`
            : html`<p class="pergunta">${n.question}</p><div class="escolhas">${fala.opcoes.map((op, i) => html`<button type="button" key=${op} class="escolha ${fala.erradas.includes(op) ? 'errada' : ''}" disabled=${fala.erradas.includes(op)} onClick=${() => responder(op)}><kbd>${i + 1}</kbd><span>${op}</span></button>`)}</div>
              <p class="retorno" aria-live="polite">${fala.erradas.length > 0 && n.hint}</p>`}`}
        ${m && html`<p lang=${ini || feitaMissao ? undefined : 'en'}>${feitaMissao ? 'Esta memória está estável. Repetir a missão serve de treino, sem novas recompensas.' : ini ? D.guias[m.id].dialogue : m.falaEn}</p>
          <div class="acoes"><${EB.Botao} onClick=${() => aoMissao(m, x())}>${feitaMissao ? 'Treinar de novo' : 'Começar missão'}<//><${EB.Botao} tipo="vidro" onClick=${fechar}>Agora não<//></div>`}
        ${b && html`<p>${vencida ? 'A criatura está em paz. Você pode treinar contra a lembrança dela, sem novas recompensas.' : b.description}</p>
          <div class="acoes"><${EB.Botao} icone="espada" onClick=${() => aoBatalha(b, x())}>${vencida ? 'Treinar' : 'Batalhar'}<//><${EB.Botao} tipo="vidro" onClick=${fechar}>Agora não<//></div>`}
        ${a.tipo === 'portao' && (!feita ? html`<p>O portão está sem energia. Para abri-lo: ${ilha.objective.charAt(0).toLowerCase() + ilha.objective.slice(1)}.</p><div class="acoes"><${EB.Botao} onClick=${fechar}>Continuar procurando<//></div>`
          : ultima ? html`<p>Uma presença enorme se move dentro da torre. É o Guardião de Estática, que guarda as palavras roubadas. O confronto tem três fases, e o Echo está com você.</p><div class="acoes"><${EB.Botao} icone="espada" onClick=${aoGuardiao}>Enfrentar o Guardião<//><${EB.Botao} tipo="vidro" onClick=${fechar}>Ainda não<//></div>`
          : html`<p>${prox ? 'A rota até ' + prox.name + ' está aberta.' : 'Todas as rotas estão abertas.'}</p><div class="acoes">${prox && html`<${EB.Botao} icone="avancar" onClick=${() => aoViajar(indice + 1)}>Ir para ${prox.name}<//>`}<${EB.Botao} tipo=${prox ? 'vidro' : 'principal'} onClick=${aoMapa}>Ver o mapa<//></div>`)}
      </div>
      <button type="button" class="redondo conversa-fechar" aria-label="Fechar conversa" onClick=${fechar}><${Icone} nome="fechar" /></button>
    </section>`;
  }

  EB.Ilha = Ilha;
})();
