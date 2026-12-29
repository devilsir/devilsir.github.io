// Peças comuns e telas fora da ação: abertura, criação do Runner, prólogo, mapa, menu, mercado e final.
(() => {
  'use strict';
  const EB = window.EB;
  const { html, Icone, dados: D, regras: R, num } = EB;
  const { useState, useEffect, useRef, useMemo, useLayoutEffect } = React;
  const { CAMPOS, ESTILOS } = EB.aparencia;

  /* ---------- Esc: só a camada de cima responde ---------- */
  const pilhaEsc = [];
  window.addEventListener('keydown', e => { if (e.key === 'Escape' && pilhaEsc.length) { e.preventDefault(); pilhaEsc[pilhaEsc.length - 1].current(); } });
  EB.useEsc = (fn, ativo = true) => {
    const r = useRef(fn);
    r.current = fn;
    useEffect(() => {
      if (!ativo) return;
      pilhaEsc.push(r);
      return () => { pilhaEsc.splice(pilhaEsc.indexOf(r), 1); };
    }, [ativo]);
  };
  // Atalhos de teclado que não atrapalham quem está digitando.
  EB.useTecla = fn => {
    const r = useRef(fn);
    r.current = fn;
    useEffect(() => {
      const f = e => { if (!e.ctrlKey && !e.metaKey && !e.altKey && !e.target.closest?.('input, textarea, select')) r.current(e); };
      window.addEventListener('keydown', f);
      return () => window.removeEventListener('keydown', f);
    }, []);
  };
  EB.useTamanho = ref => {
    const [t, setT] = useState(null);
    useLayoutEffect(() => {
      const el = ref.current;
      let id;
      const medir = () => setT(a => (a && a.l === el.clientWidth && a.a === el.clientHeight ? a : { l: el.clientWidth, a: el.clientHeight }));
      medir();
      const ob = new ResizeObserver(() => { clearTimeout(id); id = setTimeout(medir, 90); });
      ob.observe(el);
      return () => { ob.disconnect(); clearTimeout(id); };
    }, []);
    return t;
  };
  EB.nitidez = a => Math.min(1080, a * Math.min(1.5, window.devicePixelRatio || 1));

  // Fundo pintado que se ajusta ao tamanho da tela.
  function Cena({ tipo = 'cena', ilha, class: c = '', ...o }) {
    const caixa = useRef(null), tela = useRef(null), t = EB.useTamanho(caixa);
    useEffect(() => {
      if (!t || !t.a) return;
      const l = (t.l / t.a) * 720, a = EB.nitidez(t.a);
      if (tipo === 'cena') EB.cenarios.cena(tela.current, ilha, l, a, o); else EB.cenarios[tipo](tela.current, l, a);
    }, [t, ilha, tipo]);
    return html`<div class="cena ${c}" ref=${caixa} aria-hidden="true"><canvas ref=${tela} /></div>`;
  }

  /* ---------- peças ---------- */
  function Voz({ texto, opcoes, devagar, rotulo = 'Ouvir em inglês', class: c = '' }) {
    const [tocando, setTocando] = useState(false), viva = useRef(true);
    useEffect(() => { viva.current = true; return () => { viva.current = false; }; }, []);
    if (!EB.voz.existe(opcoes)) return null;
    return html`<button type="button" class="voz ${tocando ? 'tocando' : ''} ${c}" aria-label="${rotulo}: ${texto}" title=${rotulo}
      onClick=${e => { e.stopPropagation(); setTocando(true); EB.voz.falar(texto, opcoes, { devagar, aoFim: () => viva.current && setTocando(false) }); }}><${Icone} nome="som" /></button>`;
  }
  // Tira de papel: no jogo inteiro, é nela que o inglês aparece.
  function Papel({ en, pt, opcoes, aberto, class: c = '' }) {
    const [ver, setVer] = useState(!!aberto);
    useEffect(() => setVer(!!aberto), [en, aberto]);
    return html`<div class="papel ${c}">
      <p lang="en">${en}</p>
      <${Voz} texto=${en} opcoes=${opcoes} />
      ${pt && (ver ? html`<small>${pt}</small>` : html`<button type="button" class="papel-traduz" onClick=${() => setVer(true)}>Ver tradução</button>`)}
    </div>`;
  }
  const Barra = ({ valor, class: c = '' }) => html`<span class="barra ${c}"><i style=${{ transform: 'scaleX(' + Math.max(0, Math.min(1, valor)) + ')' }} /></span>`;
  const Botao = ({ class: c = '', tipo = 'principal', icone, children, ...p }) => html`<button type="button" class="botao ${tipo} ${c}" ...${p}>${icone && html`<${Icone} nome=${icone} />`}<span>${children}</span></button>`;

  // Janela sobre o jogo: prende o foco, fecha com Esc e devolve o foco a quem a abriu.
  function Janela({ titulo, aoFechar, class: c = '', children, semFechar }) {
    const caixa = useRef(null);
    EB.useEsc(aoFechar);
    useEffect(() => {
      const antes = document.activeElement, el = caixa.current;
      (el.querySelector('[data-foco]') || el).focus({ preventScroll: true });
      const prender = e => {
        if (e.key !== 'Tab') return;
        const f = [...el.querySelectorAll('button:not([disabled]), input, select, summary, [tabindex="0"]')].filter(x => x.offsetParent);
        if (!f.length) return;
        if (e.shiftKey && (document.activeElement === f[0] || document.activeElement === el)) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      };
      el.addEventListener('keydown', prender);
      return () => { el.removeEventListener('keydown', prender); antes?.focus?.({ preventScroll: true }); };
    }, []);
    return html`<div class="veu" onMouseDown=${e => e.target === e.currentTarget && aoFechar()}>
      <section class="janela ${c}" role="dialog" aria-modal="true" aria-label=${titulo} tabindex="-1" ref=${caixa}>
        ${!semFechar && html`<button type="button" class="redondo janela-fechar" aria-label="Fechar" onClick=${aoFechar}><${Icone} nome="fechar" /></button>`}
        ${children}
      </section>
    </div>`;
  }

  // Barra do alto, igual no mapa e nas ilhas.
  function Topo({ save, abrir, aoVoltar, children }) {
    return html`<header class="topo">
      ${aoVoltar && html`<button type="button" class="redondo" onClick=${aoVoltar} aria-label="Voltar ao mapa" title="Voltar ao mapa"><${Icone} nome="mapa" /></button>`}
      <button type="button" class="ficha" onClick=${() => abrir('runner')} aria-label="Abrir personagem de ${save.playerName}, nível ${save.level}">
        <${EB.Runner} save=${save} busto=${true} class="retrato" />
        <span><strong>${save.playerName}</strong><small>Nível ${save.level}</small><${Barra} valor=${(save.xp % 300) / 300} /></span>
      </button>
      <div class="topo-meio">${children}</div>
      <div class="recursos">
        <span title="Fragmentos de eco"><${Icone} nome="fragmento" />${save.echoes}<small>/6</small></span>
        <span title="Moedas"><${Icone} nome="moeda" />${num(save.coins)}</span>
      </div>
      <button type="button" class="redondo" onClick=${() => abrir('diario')} aria-label="Abrir menu"><${Icone} nome="menu" /></button>
    </header>`;
  }

  function Logo() {
    const O = () => html`<svg viewBox="0 0 100 100" class="logo-o"><circle cx="50" cy="50" r="38" class="o1" /><circle cx="50" cy="50" r="58" class="o2" /><circle cx="50" cy="50" r="80" class="o3" /></svg>`;
    return html`<h1 class="logo" aria-label="Echobound: The Lost Language"><span aria-hidden="true">ECH<${O} /></span><span aria-hidden="true">B<${O} />UND</span><em lang="en">The Lost Language</em></h1>`;
  }

  /* ---------- abertura ---------- */
  const LANTERNAS = [['W', 47, 16, 1], ['O', 55, 30, 0.7], ['R', 63, 11, 0.85], ['D', 73, 24, 0.62], ['S', 83, 10, 0.9], ['h', 40, 34, 0.6], ['e', 91, 28, 0.66], ['y', 69, 37, 0.5]];
  function Titulo({ salvo, parado, aoContinuar, aoNova, abrir, aoAnimar }) {
    return html`<main class="tela titulo">
      <${Cena} tipo="abertura" />
      <div class="titulo-lanternas" aria-hidden="true">${LANTERNAS.map(([l, x, y, e], i) => html`<span key=${i} style=${{ left: x + '%', top: y + '%', '--e': e, '--d': -i * 1.7 + 's' }}><b>${l}</b></span>`)}</div>
      <div class="titulo-dupla" aria-hidden="true"><${EB.Runner} save=${salvo || { avatar: 0, suitColor: '#ff8078' }} class="titulo-runner parado" /><${EB.Echo} cor=${salvo?.echoColor || '#62f6ff'} class="titulo-echo flutua" /></div>
      <section class="titulo-texto">
        <${Logo} />
        <p>Uma tempestade apagou as palavras de nove ilhas. Aprenda inglês para trazê-las de volta.</p>
        <div class="titulo-acoes">
          ${salvo && html`<${Botao} class="grande" onClick=${aoContinuar} data-foco=${true}>Continuar como ${salvo.playerName}<//>`}
          <${Botao} class="grande" tipo=${salvo ? 'vidro' : 'principal'} onClick=${aoNova}>Nova jornada<//>
        </div>
        <nav class="titulo-links">
          <button type="button" onClick=${() => abrir('placar')}><${Icone} nome="placar" />Placar</button>
          <button type="button" onClick=${() => abrir('opcoes')}><${Icone} nome="ajuste" />Opções</button>
          ${parado && html`<button type="button" onClick=${aoAnimar}><${Icone} nome="raio" />Ligar animações</button>`}
        </nav>
      </section>
    </main>`;
  }

  /* ---------- editor de aparência ---------- */
  function Aparencia({ v, mudar }) {
    const [aba, setAba] = useState('hair');
    const b = ESTILOS[v.avatar], campo = CAMPOS[aba];
    const atual = aba === 'signal' ? v.suitColor : v.appearance[aba] ?? ({ hair: b.hair, outfit: b.outfit }[aba] || (campo.choices[0].value === 'style' ? 'style' : null));
    const por = x => mudar(aba === 'signal' ? { suitColor: x } : { appearance: EB.aparencia.normalizar({ ...v.appearance, [aba]: v.appearance[aba] === x ? undefined : x }) });
    return html`<div class="aparencia">
      <div class="aparencia-abas" role="tablist">${Object.entries(CAMPOS).map(([k, c]) => html`<button type="button" role="tab" key=${k} aria-selected=${k === aba} onClick=${() => setAba(k)}>${c.label}</button>`)}</div>
      <div class="aparencia-opcoes ${campo.choices[0].color ? 'cores' : ''}">
        ${campo.choices.map(c => c.color
          ? html`<button type="button" key=${c.value} class="cor" aria-pressed=${atual === c.value} aria-label=${c.label} title=${c.label} style=${{ '--c': c.color }} onClick=${() => por(c.value)} />`
          : html`<button type="button" key=${c.value} class="peca" aria-pressed=${atual === c.value} onClick=${() => por(c.value)}>
              <${EB.Runner} busto=${aba === 'hair' || aba === 'face'} save=${{ ...v, equippedCosmetics: [], appearance: { ...v.appearance, [aba]: c.value } }} /><span>${c.label}</span></button>`)}
      </div>
    </div>`;
  }
  const Estilos = ({ v, mudar }) => html`<div class="estilos" role="group" aria-label="Personagens">${ESTILOS.map((e, i) => html`<button type="button" key=${i} aria-pressed=${v.avatar === i} onClick=${() => mudar({ avatar: i, appearance: {} })}><${EB.Runner} busto=${true} save=${{ avatar: i, suitColor: v.suitColor, appearance: v.avatar === i ? v.appearance : {} }} /><span>${e.nome}</span></button>`)}</div>`;

  function CampoNome({ valor, mudar, erro }) {
    return html`<label class="campo-nome ${erro ? 'com-erro' : ''}"><span>Nome</span>
      <input data-foco=${true} value=${valor} maxlength="16" placeholder="Como quer ser chamado?" autoComplete="off" spellCheck="false" aria-invalid=${!!erro} onChange=${e => mudar(e.target.value.replace(/[<>]/g, ''))} />
      ${erro && html`<small role="alert">Use pelo menos 2 letras.</small>`}</label>`;
  }
  const APOIO = {
    beginner: ['Iniciante', 'As falas vêm em português e a tradução das frases está sempre à mão.'],
    adventure: ['Aventura', 'Os personagens das missões falam inglês. Traduções são dicas limitadas.'],
  };
  function EscolhaApoio({ valor, mudar, opcoes }) {
    return html`<div class="apoio" role="radiogroup" aria-label="Apoio de idioma">${Object.entries(APOIO).map(([k, [nome, texto]]) => html`<button type="button" role="radio" key=${k} aria-checked=${valor === k} onClick=${() => mudar(k)}>
      <strong>${nome}</strong><p>${texto}</p><span class="papel mini"><p lang="en">The key is under the chair.</p>${k === 'beginner' && html`<small>A chave está embaixo da cadeira.</small>`}</span></button>`)}</div>`;
  }

  /* ---------- criação em três passos ---------- */
  function Criar({ salvo, opcoes, aoVoltar, aoComecar }) {
    const [passo, setPasso] = useState(0), [erro, setErro] = useState(false), [detalhes, setDetalhes] = useState(false);
    const [v, setV] = useState({ playerName: '', avatar: 0, suitColor: '#62f6ff', appearance: {}, schoolMode: null, learningMode: 'beginner' });
    const mudar = x => setV(a => ({ ...a, ...x }));
    const voltar = () => (passo ? setPasso(passo - 1) : aoVoltar());
    EB.useEsc(voltar);
    const avancar = e => {
      e?.preventDefault();
      if (passo === 0 && v.playerName.trim().length < 2) { setErro(true); document.querySelector('.campo-nome input')?.focus(); return; }
      if (passo === 1 && !v.schoolMode) return;
      EB.som.tocar('pagina');
      if (passo < 2) setPasso(passo + 1); else aoComecar({ ...v, playerName: v.playerName.trim() });
    };
    const titulos = [['Quem vai atravessar o mar?', 'Escolha um personagem e dê um nome a ele.'], ['Em que ano você está?', 'As perguntas acompanham o seu ano. Isso não muda no meio da jornada.'], ['Quanta ajuda você quer?', 'Dá para trocar depois, no menu.']];
    return html`<main class="tela criar">
      <${Cena} ilha="festival-pier" marco=${0.24} />
      <div class="criar-palco" aria-hidden="true"><${EB.Runner} save=${v} humor=${passo === 2 ? 'feliz' : undefined} class="parado" key="r" /></div>
      <form class="criar-folha" onSubmit=${avancar} noValidate=${true}>
        <div class="criar-cabeca">
          <button type="button" class="redondo" onClick=${voltar} aria-label="Voltar"><${Icone} nome="voltar" /></button>
          <ol class="passos" aria-label="Passo ${passo + 1} de 3">${[0, 1, 2].map(i => html`<li key=${i} class=${i <= passo ? 'feito' : ''} />`)}</ol>
        </div>
        <div class="criar-corpo" key=${passo}>
          <h2>${titulos[passo][0]}</h2><p class="suave">${titulos[passo][1]}</p>
          ${passo === 0 && html`
            <${CampoNome} valor=${v.playerName} erro=${erro} mudar=${n => { setErro(false); mudar({ playerName: n }); }} />
            <${Estilos} v=${v} mudar=${mudar} />
            ${detalhes ? html`<${Aparencia} v=${v} mudar=${mudar} />` : html`<button type="button" class="link" onClick=${() => setDetalhes(true)}><${Icone} nome="lapis" />Mudar cabelo, roupa e cores</button>`}`}
          ${passo === 1 && html`<div class="anos" role="radiogroup" aria-label="Ano escolar">${Object.values(D.modos).map(m => html`<button type="button" role="radio" key=${m.id} aria-checked=${v.schoolMode === m.id} style=${{ '--c': m.color }} onClick=${() => mudar({ schoolMode: m.id })}>
            <b>${m.grade ? m.grade + 'º' : '6–9'}</b><span><strong>${m.label}</strong><small>${m.topics.slice(0, 3).join(', ')}</small></span></button>`)}</div>`}
          ${passo === 2 && html`<${EscolhaApoio} valor=${v.learningMode} mudar=${k => mudar({ learningMode: k })} />
            ${salvo && html`<p class="aviso"><${Icone} nome="escudo" /><span>A jornada de <strong>${salvo.playerName}</strong> (nível ${salvo.level}) será substituída. A pontuação dela continua no placar.</span></p>`}`}
        </div>
        <button type="submit" class="botao principal grande" disabled=${passo === 1 && !v.schoolMode}><span>${passo < 2 ? 'Continuar' : 'Começar a jornada'}</span><${Icone} nome="avancar" /></button>
      </form>
    </main>`;
  }

  /* ---------- prólogo ---------- */
  function Prologo({ save, aoFim }) {
    const [n, setN] = useState(0), [resposta, setResposta] = useState(null);
    const ini = save.learningMode === 'beginner', q = D.prologo[n][ini ? 'pt' : 'en'];
    const RESP = {
      brave: ['Yes, I understand you.', 'Sim, eu entendo você.', 'Sinal claro. E corajoso também. Acho que vamos formar uma boa equipe.', 'Clear signal. Brave, too. I like you already.'],
      careful: ['I understand some words.', 'Eu entendo algumas palavras.', 'Entender uma parte já é um começo. Vamos aprender o restante juntos.', 'Partial signal is still a signal. We’ll learn the rest together.'],
      curious: ['Who are you?', 'Quem é você?', 'Boa pergunta. Eu sou Echo… eu acho. A tempestade danificou minha memória.', 'Good question. I’m Echo… I think. The storm damaged my memory.'],
    };
    const seguir = () => { EB.som.tocar('pagina'); n < 3 ? setN(n + 1) : aoFim(resposta || 'careful'); };
    const escolher = k => { setResposta(k); EB.som.tocar('certo'); setN(3); };
    EB.useTecla(e => {
      if (n === 2 && '123'.includes(e.key)) escolher(['brave', 'careful', 'curious'][+e.key - 1]);
      else if (n !== 2 && ['Enter', ' ', 'ArrowRight'].includes(e.key) && !e.target.closest('button')) { e.preventDefault(); seguir(); }
    });
    return html`<main class="tela prologo quadro-${n}">
      <${Cena} ilha="festival-pier" marco=${0.68} escala=${1.1} />
      <div class="tempestade" aria-hidden="true"><i /><i /><i /></div>
      ${n >= 2 && html`<div class="prologo-echo ${n === 3 ? 'flutua' : ''}" aria-hidden="true"><${EB.Echo} cor="#62f6ff" humor=${n === 2 ? 'triste' : 'feliz'} /></div>`}
      ${n === 3 && html`<div class="prologo-runner" aria-hidden="true"><${EB.Runner} save=${save} humor="feliz" class="parado" /></div>`}
      <section class="legenda" key=${n}>
        <h2 lang=${ini && n !== 2 ? undefined : 'en'}>${q.title}</h2>
        <p lang=${ini ? undefined : 'en'}>${n === 3 && resposta ? RESP[resposta][ini ? 2 : 3] : q.body}</p>
        ${n === 2
          ? html`<div class="escolhas">${Object.entries(RESP).map(([k, r], i) => html`<button type="button" key=${k} class="escolha" onClick=${() => escolher(k)}><kbd>${i + 1}</kbd><span><b lang="en">${r[0]}</b>${ini && html`<small>${r[1]}</small>`}</span></button>`)}</div>`
          : html`<${Botao} onClick=${seguir} data-foco=${true}>${n < 3 ? 'Continuar' : 'Entrar em Neon Harbor'}<//>`}
      </section>
      ${n < 2 && html`<button type="button" class="link pular" onClick=${() => setN(2)}>Pular abertura</button>`}
    </main>`;
  }

  /* ---------- mapa ---------- */
  function Ilhota({ id, viva }) {
    const r = useRef(null);
    useEffect(() => EB.cenarios.ilhota(r.current, id, 340, viva), [id, viva]);
    return html`<canvas ref=${r} />`;
  }
  const contagem = (s, i) => {
    const n = D.npcs.filter(x => x.island === i.id), m = D.mobs.filter(x => x.island === i.id);
    return { gente: [n.filter(x => s.answeredNpcs.includes(x.id)).length, n.length], bichos: [m.filter(x => s.defeatedMobs.includes(x.id)).length, m.length] };
  };
  EB.contagemIlha = contagem;
  // Posições no mapa, em porcentagem: a rota desce, sobe e termina à direita.
  const LUGAR = [[9, 60], [21, 35], [32, 63], [41, 30], [52, 55], [63, 28], [71, 62], [82, 34], [92, 60]];
  function Mapa({ save, foco, aoEntrar, aoArcade, abrir }) {
    const atual = Math.min(save.islandProgress, 8);
    const [sel, setSel] = useState(foco ?? atual), i = D.ilhas[sel], c = contagem(save, i), trilho = useRef(null);
    useEffect(() => { const t = trilho.current; if (t && t.scrollWidth > t.clientWidth) t.scrollLeft = (LUGAR[sel][0] / 100) * t.scrollWidth - t.clientWidth / 2; }, []);
    const pronto = sel < save.islandProgress;
    return html`<main class="tela mapa" style=${{ '--acento': R.regiao(i.region).accent }}>
      <${Cena} tipo="mapa" />
      <${Topo} save=${save} abrir=${abrir} />
      <div class="mapa-trilho" ref=${trilho}><div class="mapa-mar">
        <svg class="rota" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${LUGAR.slice(0, -1).map(([x, y], k) => { const [a, b] = LUGAR[k + 1]; return html`<path key=${k} class=${k < save.islandProgress ? 'aberta' : ''} d=${`M${x} ${y + 5}Q${(x + a) / 2} ${(y + b) / 2 + (k % 2 ? 12 : -4)} ${a} ${b + 5}`} />`; })}</svg>
        ${D.ilhas.map((m, k) => { const aberta = k <= save.islandProgress, feita = k < save.islandProgress; return html`<button type="button" key=${m.id} class="ilhota ${k === sel ? 'escolhida' : ''} ${k === atual && !feita ? 'atual' : ''}" style=${{ left: LUGAR[k][0] + '%', top: LUGAR[k][1] + '%', '--acento': R.regiao(m.region).accent }}
          aria-disabled=${!aberta} aria-pressed=${k === sel} aria-label="${m.name}, ${feita ? 'restaurada' : aberta ? 'próxima ilha' : 'bloqueada'}" onClick=${() => (k === sel && aberta ? aoEntrar(k) : setSel(k))}>
          <${Ilhota} id=${m.id} viva=${aberta} /><span class="ilhota-nome">${feita ? html`<${Icone} nome="certo" />` : !aberta && html`<${Icone} nome="cadeado" />`}${m.name}</span></button>`; })}
      </div></div>
      <section class="mapa-cartao" aria-live="polite" key=${sel}>
        <div><h2>${i.name}</h2><p class="suave">${i.sub}</p>
          <p>${sel > save.islandProgress ? 'Restaure ' + D.ilhas[save.islandProgress].name + ' para abrir a rota até aqui.' : pronto ? 'Ilha restaurada. Você pode voltar para treinar.' : i.objective + '.'}</p>
          ${sel <= save.islandProgress && html`<ul class="contas"><li><${Icone} nome="fala" />${c.gente[0]}/${c.gente[1]} conversas</li><li><${Icone} nome="espada" />${c.bichos[0]}/${c.bichos[1]} criaturas</li></ul>`}</div>
        <${Botao} class="grande" disabled=${sel > save.islandProgress} onClick=${() => aoEntrar(sel)}>${pronto ? 'Revisitar' : 'Navegar até lá'}<//>
      </section>
      <nav class="mapa-lugares" aria-label="Lugares">
        <button type="button" onClick=${aoArcade}><${Icone} nome="jogo" /><span>Arcade</span></button>
        <button type="button" onClick=${() => abrir('mercado')}><${Icone} nome="loja" /><span>Mercado</span></button>
      </nav>
    </main>`;
  }

  /* ---------- menu: um painel só, seis abas ---------- */
  const ABAS = [['diario', 'Diário', 'livro'], ['mochila', 'Mochila', 'mochila'], ['runner', 'Personagem', 'pessoa'], ['aprendizado', 'Aprendizado', 'caderno'], ['placar', 'Conquistas', 'medalha'], ['opcoes', 'Opções', 'ajuste']];

  function Diario({ save }) {
    const hoje = R.diariasDeHoje(), h = save.completedMissions.map(id => R.missoes[id]).filter(Boolean);
    return html`<h2>Diário</h2>
      <h3>Missões de hoje</h3>
      <ul class="lista">${hoje.map(d => { const ok = save.dailyState.claimed.includes(d.id), n = Math.min(d.goal, save.dailyState.progress[d.id]); return html`<li key=${d.id} class=${ok ? 'ok' : ''}><${Icone} nome=${ok ? 'certo' : d.icon} /><span><strong>${d.title}</strong><${Barra} valor=${n / d.goal} /></span><b>${ok ? 'Feita' : d.coins + ' moedas'}</b></li>`; })}</ul>
      <h3>História recuperada</h3>
      ${h.length ? html`<ol class="historia">${h.map(m => html`<li key=${m.id}><strong>${m.titulo}</strong><em lang="en">${m.english}</em></li>`)}</ol>` : html`<p class="suave">A primeira memória aparece aqui quando você concluir uma missão.</p>`}
      ${save.transmissionHistory.length > 0 && html`<details><summary>Falas e dicas recentes</summary><ul class="falas">${save.transmissionHistory.slice(0, 30).map(f => html`<li key=${f.id}><b>${f.speaker}</b> ${f.text}</li>`)}</ul></details>`}`;
  }
  function Mochila({ save, usar }) {
    const drops = Object.entries(save.drops).filter(([, n]) => n > 0), pets = D.pets.filter(p => save.ownedShopItems.includes('pet-' + p.id)), ajuda = D.loja.filter(i => i.kind === 'help' && save.ownedShopItems.includes(i.id));
    return html`<h2>Mochila</h2>
      <h3>Itens da jornada</h3><ul class="grade-itens">${[...new Set(save.inventory)].map(n => html`<li key=${n}><${Icone} nome="fragmento" /><strong lang="en">${n}</strong><small>${D.itensMissao[n]}</small></li>`)}</ul>
      ${ajuda.length > 0 && html`<h3>Melhorias ativas</h3><ul class="grade-itens">${ajuda.map(i => html`<li key=${i.id}><${Icone} nome="raio" /><strong>${i.name}</strong><small>${i.category}</small></li>`)}</ul>`}
      <h3>Deixados pelas criaturas</h3>${drops.length ? html`<ul class="grade-itens">${drops.map(([k, n]) => html`<li key=${k} style=${{ '--c': D.itens[k].color }}><${Icone} nome=${k === 'echo-tonic' ? 'frasco' : 'estrela'} /><strong>${D.itens[k].name} × ${n}</strong><small>${D.itens[k].description}</small></li>`)}</ul>` : html`<p class="suave">Vença uma batalha para encontrar materiais e tônicos.</p>`}
      <h3>Companheiros</h3>${pets.length ? html`<div class="pets">${pets.map(p => html`<button type="button" key=${p.id} aria-pressed=${save.activePet === p.id} onClick=${() => usar('pet-' + p.id)}><${EB.Pet} id=${p.id} /><strong>${p.name}</strong><small>${p.battleBonus}</small></button>`)}</div>` : html`<p class="suave">Bolt, Miso e Loro esperam por você no Mercado.</p>`}`;
  }
  function Personagem({ save, mudar }) {
    const [nome, setNome] = useState(save.playerName), curto = nome.trim().length < 2;
    const gravarNome = () => { if (!curto && nome.trim() !== save.playerName) mudar({ playerName: nome.trim() }); };
    const m = D.modos[save.schoolMode];
    return html`<h2>Personagem</h2><div class="personagem">
      <div class="personagem-corpo"><${EB.Runner} save=${save} class="parado" /></div>
      <div onBlur=${gravarNome}><${CampoNome} valor=${nome} mudar=${setNome} erro=${curto} />
        <p class="suave">Nível ${save.level}, ${save.xp} pontos de experiência. Trilha: ${m.label}.</p>
        <h3>Aparência</h3><${Estilos} v=${save} mudar=${mudar} /><${Aparencia} v=${save} mudar=${mudar} />
        <h3>Apoio de idioma</h3><${EscolhaApoio} valor=${save.learningMode} mudar=${k => mudar({ learningMode: k })} /></div></div>`;
  }
  function Aprendizado({ save, aoArcade }) {
    const t = R.desempenho(save), rever = R.caderno(save), c = t.reduce((a, x) => a + x.c, 0), e = t.reduce((a, x) => a + x.e, 0);
    const lista = l => html`<ul class="assuntos">${l.map(k => html`<li key=${k.grade + k.topic}><span>${k.topic}<small>${k.grade}º ano</small></span><${Barra} valor=${k.taxa} class=${k.taxa < 0.6 ? 'fraca' : k.taxa > 0.85 ? 'forte' : ''} /><b>${k.c}/${k.total}</b></li>`)}</ul>`;
    return html`<h2>Aprendizado</h2>
      ${t.length === 0 ? html`<p class="suave">Responda às primeiras perguntas e este quadro mostra o que você já domina e o que vale treinar.</p>` : html`
        <div class="numeros"><p><strong>${c + e}</strong>respostas</p><p><strong>${Math.round((c / (c + e)) * 100)}%</strong>de acerto</p><p><strong>${save.revisoes || 0}</strong>${save.revisoes === 1 ? 'palavra corrigida' : 'palavras corrigidas'}</p></div>
        ${rever.length > 0 && html`<div class="chamada"><p><strong>${rever.length} ${rever.length === 1 ? 'pergunta está' : 'perguntas estão'} no caderno de erros.</strong> Acerte duas vezes seguidas para tirar cada uma de lá.</p><${Botao} onClick=${() => aoArcade('caderno')}>Revisar<//></div>`}
        <h3>Por assunto</h3>${lista(t.slice(0, 8))}${t.length > 8 && html`<details><summary>Ver os outros ${t.length - 8} assuntos</summary>${lista(t.slice(8))}</details>`}`}`;
  }
  function Conquistas({ save, placar }) {
    return html`${save && html`<h2>Conquistas</h2><ul class="emblemas">${D.emblemas.map(b => { const ok = save.achievements.includes(b.id); return html`<li key=${b.id} class=${ok ? 'ok' : ''}><${Icone} nome=${ok ? 'medalha' : 'cadeado'} /><strong>${b.name}</strong><small>${b.description}</small></li>`; })}</ul>`}
      ${save ? html`<h3>Placar deste aparelho</h3>` : html`<h2>Placar deste aparelho</h2>`}
      ${placar.length ? html`<ol class="placar">${placar.slice(0, 20).map(r => html`<li key=${r.journeyId} class=${save?.journeyId === r.journeyId ? 'eu' : ''}><${EB.Runner} busto=${true} save=${r} class="retrato" /><span><strong>${r.playerName}</strong><small>${(D.modos[r.schoolMode] || D.modos.integrated).curto} · nível ${r.level}</small></span><b>${num(r.total)}</b></li>`)}</ol>` : html`<p class="suave">Nenhuma jornada pontuou ainda.</p>`}`;
  }
  function Opcoes({ opcoes, mudar }) {
    const m = (k, v) => mudar({ ...opcoes, [k]: v });
    const Deslizar = (k, r) => html`<label class="deslizar"><span>${r}</span><input type="range" min="0" max="100" step="5" value=${opcoes[k]} onChange=${e => m(k, +e.target.value)} /><output>${opcoes[k]}%</output></label>`;
    const Chave = (k, r, d) => html`<label class="chave"><span><strong>${r}</strong><small>${d}</small></span><input type="checkbox" role="switch" checked=${!!opcoes[k]} onChange=${e => m(k, e.target.checked)} /><i /></label>`;
    return html`<h2>Opções</h2>
      <h3>Som</h3>${Deslizar('music', 'Música')}${Deslizar('sfx', 'Efeitos')}${Deslizar('voice', 'Voz em inglês')}${Chave('slowVoice', 'Voz mais lenta', 'Fala as frases em inglês devagar.')}
      <h3>Jogo</h3>${Chave('semTempo', 'Sem limite de tempo', 'Batalhas e minijogos esperam por você.')}${Chave('portugueseHints', 'Dicas em português', 'Permite pedir a tradução ao Echo nas missões.')}
      <h3>Tela</h3>
      <div class="chave"><span><strong>Animações</strong><small>“Do sistema” segue a configuração do seu computador.</small></span><div class="segmentos" role="radiogroup" aria-label="Animações">${[['sistema', 'Do sistema'], ['completa', 'Ligadas'], ['reduzida', 'Reduzidas']].map(([k, r]) => html`<button type="button" role="radio" key=${k} aria-checked=${opcoes.animacao === k} onClick=${() => m('animacao', k)}>${r}</button>`)}</div></div>
      ${Chave('largeText', 'Texto maior', 'Aumenta todas as letras do jogo.')}${Chave('dyslexiaFont', 'Letras mais legíveis', 'Letras simples e espaçadas, também nas frases em inglês.')}${Chave('highContrast', 'Alto contraste', 'Reforça textos e contornos.')}`;
  }
  function Menu({ aba, setAba, save, opcoes, placar, aoFechar, mudar, usar, aoOpcoes, aoMapa, aoTitulo, aoArcade }) {
    const corpo = useRef(null);
    useEffect(() => { corpo.current.scrollTop = 0; }, [aba]);
    return html`<${Janela} titulo="Menu" aoFechar=${aoFechar} class=${save ? 'menu' : 'menu sem-abas'}>
      ${save && html`<nav class="menu-abas" aria-label="Menu">${ABAS.map(([k, r, i]) => html`<button type="button" key=${k} aria-current=${aba === k ? 'page' : undefined} onClick=${() => setAba(k)}><${Icone} nome=${i} /><span>${r}</span></button>`)}
        <div class="menu-sair">${aoMapa && html`<button type="button" onClick=${aoMapa}><${Icone} nome="mapa" /><span>Voltar ao mapa</span></button>`}<button type="button" onClick=${aoTitulo}><${Icone} nome="porta" /><span>Salvar e sair</span></button></div></nav>`}
      <div class="menu-corpo" ref=${corpo}>
        ${aba === 'diario' && html`<${Diario} save=${save} />`}${aba === 'mochila' && html`<${Mochila} save=${save} usar=${usar} />`}${aba === 'runner' && html`<${Personagem} save=${save} mudar=${mudar} />`}
        ${aba === 'aprendizado' && html`<${Aprendizado} save=${save} aoArcade=${aoArcade} />`}${aba === 'placar' && html`<${Conquistas} save=${save} placar=${placar} />`}${aba === 'opcoes' && html`<${Opcoes} opcoes=${opcoes} mudar=${aoOpcoes} />`}
      </div><//>`;
  }

  /* ---------- mercado ---------- */
  const GRUPOS = [['cosmetic', 'Visual', i => i.kind === 'cosmetic' && i.slot !== 'echo'], ['echo', 'Echo', i => i.slot === 'echo'], ['pet', 'Pets', i => i.kind === 'pet'], ['help', 'Ajuda', i => i.kind === 'help']];
  const ICONE_AJUDA = { 'scan-plus': 'olho', 'link-plus': 'elo', 'hint-plus': 'traduz', 'battle-time': 'relogio', 'battle-pulse': 'fechar', 'armor-weave': 'escudo', 'power-coil': 'raio' };
  function Mercado({ save, comprar, usar, aoFechar }) {
    const [g, setG] = useState('cosmetic'), itens = D.loja.filter(GRUPOS.find(x => x[0] === g)[2]);
    return html`<${Janela} titulo="Mercado Noturno" aoFechar=${aoFechar} class="mercado">
      <header><div><h2>Mercado Noturno</h2><p class="suave">Ganhe moedas em missões, conversas e batalhas.</p></div><span class="saldo"><${Icone} nome="moeda" />${num(save.coins)}</span></header>
      <div class="abas" role="tablist">${GRUPOS.map(([k, r]) => html`<button type="button" role="tab" key=${k} aria-selected=${k === g} onClick=${() => setG(k)}>${r}</button>`)}</div>
      <ul class="vitrine">${itens.map(i => { const meu = save.ownedShopItems.includes(i.id), uso = meu && R.emUso(save, i), falta = i.price - save.coins; return html`<li key=${i.id} class=${uso ? 'em-uso' : ''}>
        <div class="vitrine-arte ${i.kind}">${i.kind === 'pet' ? html`<${EB.Pet} id=${i.id.slice(4)} />` : i.slot === 'echo' ? html`<${EB.Echo} cor=${i.color} />` : i.kind === 'cosmetic' ? html`<${EB.Runner} save=${{ ...save, equippedCosmetics: [i.id] }} />` : html`<${Icone} nome=${ICONE_AJUDA[i.id]} />`}</div>
        <strong>${i.name}</strong><p>${i.kind === 'pet' ? D.pets.find(p => 'pet-' + p.id === i.id).battleBonus : i.description}</p>
        ${meu ? (i.kind === 'help' ? html`<span class="selo"><${Icone} nome="certo" />Sempre ativo</span>` : html`<${Botao} tipo=${uso ? 'vidro' : 'principal'} onClick=${() => usar(i.id)}>${uso ? 'Tirar' : 'Usar'}<//>`)
          : html`<${Botao} icone="moeda" disabled=${falta > 0} title=${falta > 0 ? 'Faltam ' + falta + ' moedas' : undefined} onClick=${() => comprar(i.id)}>${i.price}<//>`}</li>`; })}</ul><//>`;
  }

  /* ---------- recompensa e final ---------- */
  function Recompensa({ dados: r, opcoes, aoFechar }) {
    const m = r.missao;
    return html`<${Janela} titulo="Missão concluída" aoFechar=${aoFechar} semFechar=${true} class="premio">
      <div class="premio-fragmento" aria-hidden="true"><i /><i /><${Icone} nome="fragmento" /></div>
      <h2>${r.repetida ? 'Treino concluído' : 'Fragmento recuperado'}</h2>
      <p>${m.titulo}. ${r.resultado.attempts === 1 ? 'De primeira, sem nenhum erro.' : 'Cada tentativa deixou o padrão mais claro.'}</p>
      <${Papel} en=${r.resultado.frase?.[0] || m.english} pt=${r.resultado.frase?.[1] || m.pt} opcoes=${opcoes} aberto=${true} />
      ${!r.repetida && html`<ul class="premio-itens"><li><b>+${m.reward.xp}</b>experiência</li><li><b>+${m.reward.coins}</b>moedas</li><li><b lang="en">${m.reward.item}</b>${D.itensMissao[m.reward.item]}</li></ul>`}
      <${Botao} class="grande" onClick=${aoFechar} data-foco=${true}>Voltar à ilha<//><//>`;
  }
  function Final({ save, aoMapa, aoRevanche }) {
    return html`<main class="tela titulo final"><${Cena} tipo="abertura" />
      <div class="titulo-lanternas" aria-hidden="true">${LANTERNAS.map(([l, x, y, e], i) => html`<span key=${i} style=${{ left: x + '%', top: y + '%', '--e': e, '--d': -i * 1.7 + 's' }}><b>${l}</b></span>`)}</div>
      <div class="titulo-dupla" aria-hidden="true"><${EB.Runner} save=${save} humor="feliz" class="titulo-runner parado" /><${EB.Echo} cor=${save.echoColor} humor="feliz" class="titulo-echo flutua" /></div>
      <section class="titulo-texto"><h1 class="final-titulo">O mundo voltou a falar.</h1>
        <p>Neon Harbor brilha. Whisperwood responde. Clockwork City se lembra do amanhã.</p>
        <${Papel} en=${'We recovered six fragments, ' + save.playerName + '. That means there are more.'} pt=${'Recuperamos seis fragmentos, ' + save.playerName + '. Isso quer dizer que existem outros.'} opcoes=${save.settings} aberto=${save.learningMode === 'beginner'} />
        <div class="titulo-acoes"><${Botao} class="grande" onClick=${aoMapa}>Explorar o mundo restaurado<//><${Botao} tipo="vidro" class="grande" onClick=${aoRevanche}>Enfrentar de novo<//></div></section></main>`;
  }

  Object.assign(EB, { Cena, Voz, Papel, Barra, Botao, Janela, Topo, Titulo, Criar, Prologo, Mapa, Menu, Mercado, Recompensa, Final });
})();
