// Desafios: as seis missões, a batalha, o Arcade e o Guardião.
(() => {
  'use strict';
  const EB = window.EB;
  const { html, Icone, dados: D, regras: R, num, Botao, Papel, Voz, Barra, Cena } = EB;
  const { useState, useEffect, useRef, useMemo, useCallback } = React;
  const tem = (s, id) => s.ownedShopItems.includes(id);

  /* ---------- montar frase: usado no portão, nos cofres e no Guardião ---------- */
  function MontarFrase({ frase, traducao, semente, opcoes, rotulo = 'Conferir', aoErrar, aoCerto }) {
    const blocos = useMemo(() => EB.embaralharFrase(frase, semente), [semente]);
    const [linha, setLinha] = useState(() => frase.map(() => null)), [presas, setPresas] = useState([]), [erradas, setErradas] = useState([]), [ok, setOk] = useState(false);
    const vezes = useRef(1), relogio = EB.useRelogio();
    const cheia = linha.every(Boolean), usado = b => linha.some(x => x?.id === b.id);
    const por = b => { if (ok || erradas.length) return; const i = linha.indexOf(null); if (i < 0) return; EB.som.tocar('bloco'); setLinha(l => l.map((x, k) => (k === i ? b : x))); };
    const tirar = i => { if (ok || presas.includes(i) || erradas.length || !linha[i]) return; EB.som.tocar('clique'); setLinha(l => l.map((x, k) => (k === i ? null : x))); };
    const conferir = () => {
      if (!cheia || ok || erradas.length) return;
      const certas = linha.flatMap((b, i) => (b.word === frase[i] ? [i] : []));
      setPresas(certas);
      if (certas.length === frase.length) { setOk(true); EB.som.tocar('vitoria'); EB.voz.falar(frase.join(' '), opcoes); aoCerto(vezes.current); return; }
      EB.som.tocar('erro'); vezes.current++;
      setErradas(linha.flatMap((_, i) => (certas.includes(i) ? [] : [i])));
      aoErrar?.(certas.length, frase.length, vezes.current);
      relogio(() => { setLinha(l => l.map((b, i) => (certas.includes(i) ? b : null))); setErradas([]); }, 750);
    };
    EB.useTecla(e => {
      if (e.key === 'Backspace') { const i = linha.reduce((m, b, k) => (b && !presas.includes(k) ? k : m), -1); if (i >= 0) { e.preventDefault(); tirar(i); } }
      if (e.key === 'Enter' && cheia && !e.target.closest('button')) conferir();
    });
    return html`<div class="montar ${ok ? 'pronta' : ''}">
      <p class="meta"><small>Monte em inglês</small>${traducao}</p>
      <div class="linha" lang="en" aria-label="Sua frase">${linha.map((b, i) => html`<button type="button" key=${i} class="vaga ${b ? 'cheia' : ''} ${presas.includes(i) ? 'certa' : ''} ${erradas.includes(i) ? 'errada' : ''}" aria-label=${b ? 'Retirar ' + b.word : 'Espaço ' + (i + 1) + ' vazio'} onClick=${() => tirar(i)}>${b?.word}</button>`)}</div>
      ${!ok && html`<div class="banco" lang="en" aria-label="Palavras">${blocos.map(b => html`<button type="button" key=${b.id} class="bloco" disabled=${usado(b)} onClick=${() => por(b)}>${b.word}</button>`)}</div>
        <${Botao} class="grande" disabled=${!cheia || erradas.length > 0} onClick=${conferir}>${rotulo}<//>`}
    </div>`;
  }

  /* ---------- moldura das missões ---------- */
  // Dicas limitadas: Scan aponta, Link conecta, Tradução traduz e o pet ajuda uma vez.
  function useAjuda(missao, save, dicas, aoAjuda, muda) {
    const [usos, setUsos] = useState({}), [retorno, setRetorno] = useState(null), total = useRef(0), guia = { ...D.guias[missao.id], ...muda }, pet = R.pet(save), ini = save.learningMode === 'beginner';
    const botoes = [
      { id: 'scan', nome: 'Scan', icone: 'olho', max: tem(save, 'scan-plus') ? 3 : 2 }, { id: 'link', nome: 'Link', icone: 'elo', max: tem(save, 'link-plus') ? 2 : 1 },
      ...(save.settings.portugueseHints ? [{ id: 'translate', nome: 'Tradução', icone: 'traduz', max: tem(save, 'hint-plus') ? 2 : 1 }] : []), ...(pet ? [{ id: 'pet', nome: pet.name, max: 1 }] : []),
    ].map(b => ({ ...b, resta: b.max - (usos[b.id] || 0) }));
    const pedir = id => {
      const texto = id === 'pet' ? guia.petTips[pet.id] : dicas[id]();
      setUsos(u => ({ ...u, [id]: (u[id] || 0) + 1 })); total.current++;
      EB.som.tocar('pagina'); setRetorno({ tipo: 'dica', texto, quem: id === 'pet' ? pet.id : null }); aoAjuda(id === 'pet' ? pet.name : 'Echo', texto);
    };
    return { botoes, pedir, retorno, dizer: (tipo, texto) => setRetorno({ tipo, texto }), total, ini, guia };
  }
  function Moldura({ missao, save, ajuda, instrucao, progresso, aoSair, cenario = {}, children }) {
    const r = ajuda.retorno, reg = R.regiao(missao.region), ilha = D.ilhas.find(i => i.activityId === missao.id);
    return html`<main class="tela missao" style=${{ '--acento': reg.accent }}>
      <${Cena} ilha=${ilha.id} foco=${0.5} ...${cenario} />
      <header class="topo topo-missao">
        <button type="button" class="redondo" onClick=${aoSair} aria-label="Sair da missão"><${Icone} nome="voltar" /></button>
        <div><h1>${missao.titulo}</h1><p class="suave">${ajuda.guia.topic}</p></div>${progresso && html`<b class="progresso">${progresso}</b>`}
      </header>
      <section class="missao-corpo"><p class="instrucao">${instrucao}</p>${children}</section>
      <footer class="ajudante">
        <div class="ajudante-cara ${r?.tipo || ''}" aria-hidden="true">${r?.quem ? html`<${EB.Pet} id=${r.quem} />` : html`<${EB.Echo} cor=${save.echoColor} humor=${r?.tipo === 'certo' ? 'feliz' : r?.tipo === 'erro' ? 'triste' : undefined} />`}</div>
        <p class="balao ${r?.tipo || ''}" aria-live="polite">${r?.texto || (ajuda.ini ? ajuda.guia.concept : 'Estou com você. Se travar, peça uma dica.')}</p>
        <div class="dicas" aria-label="Pedir ajuda">${ajuda.botoes.map(b => html`<button type="button" key=${b.id} disabled=${b.resta <= 0} onClick=${() => ajuda.pedir(b.id)} title=${b.resta + ' de ' + b.max}>${b.icone ? html`<${Icone} nome=${b.icone} />` : html`<${EB.Pet} id=${R.pet(save).id} />`}<span>${b.nome}</span><small>${b.resta}</small></button>`)}</div>
      </footer>
    </main>`;
  }
  // Fim comum: espera um instante para o jogador ver o resultado.
  function useFim(aoConcluir, ajuda) { const relogio = EB.useRelogio(); return (tentativas, frase) => relogio(() => aoConcluir({ attempts: tentativas, hints: ajuda.total.current, frase }), 1900); }

  /* ---------- missão 1: achar objetos pela preposição ---------- */
  const LUGARES = [
    { id: 'on-crate', x: 250, y: 478, prep: 'on', movel: 'o caixote vermelho', en: 'on the red crate', pt: 'em cima do caixote vermelho' }, { id: 'behind-crate', x: 158, y: 560, prep: 'behind', movel: 'o caixote vermelho', en: 'behind the red crate', pt: 'atrás do caixote vermelho' },
    { id: 'on-chair', x: 560, y: 518, prep: 'on', movel: 'a cadeira azul', en: 'on the blue chair', pt: 'em cima da cadeira azul' }, { id: 'under-chair', x: 560, y: 606, prep: 'under', movel: 'a cadeira azul', en: 'under the blue chair', pt: 'embaixo da cadeira azul' },
    { id: 'on-table', x: 880, y: 462, prep: 'on', movel: 'a mesa amarela', en: 'on the yellow table', pt: 'em cima da mesa amarela' }, { id: 'under-table', x: 880, y: 594, prep: 'under', movel: 'a mesa amarela', en: 'under the yellow table', pt: 'embaixo da mesa amarela' },
    { id: 'near-lamp', x: 1080, y: 604, prep: 'next to', movel: 'a luminária verde', en: 'next to the green lamp', pt: 'ao lado da luminária verde' },
  ];
  // Duas buscas são sorteadas a cada partida; a chave sob a cadeira, que faz parte da história, é sempre a última.
  const HISTORIA = { en: 'The key is under the old blue chair.', pt: 'A chave está embaixo da velha cadeira azul.', alvo: 'under-chair' };
  function sortearBuscas() {
    const l = EB.embaralhar(LUGARES.filter(x => x.id !== HISTORIA.alvo)), um = l[0], dois = l.find(x => x.prep !== um.prep);
    const busca = (x, en, pt) => ({ en: 'The ' + en + ' is ' + x.en + '.', pt: pt + ' está ' + x.pt + '.', alvo: x.id });
    return [busca(um, 'ticket', 'O bilhete'), busca(dois, 'map', 'O mapa'), HISTORIA].map(x => ({ ...LUGARES.find(l => l.id === x.alvo), ...x }));
  }
  const ACHADOS = [html`<path d="M-26-15h52v10a6 6 0 0 0 0 11v9h-52v-9a6 6 0 0 0 0-11z" fill="#fbf1da" /><path d="M-6-13v26" stroke="#c4566f" stroke-width="3" stroke-dasharray="4 4" />`, html`<path d="M-26-14l17-6 18 6 17-6v34l-17 6-18-6-17 6z" fill="#fbf1da" /><path d="M-16 6l10-8 10 6 12-12" fill="none" stroke="#c4566f" stroke-width="3" stroke-dasharray="5 4" />`, html`<circle cx="-14" cy="0" r="11" fill="none" stroke="#ffc45c" stroke-width="7" /><path d="M-3 0h30M15 0v11M25 0v9" stroke="#ffc45c" stroke-width="7" stroke-linecap="round" />`];
  function Procurar({ missao, save, aoAjuda, aoConcluir, aoSair }) {
    const [n, setN] = useState(0), [achados, setAchados] = useState([]), [erro, setErro] = useState(null), [foco, setFoco] = useState(false), tent = useRef(1), relogio = EB.useRelogio(), [buscas] = useState(sortearBuscas), b = buscas[Math.min(n, 2)];
    const ajuda = useAjuda(missao, save, { scan: () => { setFoco(true); return 'Olhe perto de um móvel só: ' + b.movel + '.'; }, link: () => `“${b.prep}” diz a posição em relação ao móvel. Compare: on, em cima; under, embaixo; behind, atrás; next to, ao lado.`, translate: () => b.pt }, aoAjuda);
    const fim = useFim(aoConcluir, ajuda), terminou = achados.length === 3;
    const tocar = l => {
      if (terminou) return;
      if (l.id === b.alvo) { EB.som.tocar('certo'); ajuda.dizer('certo', b.pt); setAchados(a => [...a, l]); setErro(null); setFoco(false); if (n === 2) { EB.som.tocar('vitoria'); fim(tent.current); } else relogio(() => setN(n + 1), 900); }
      else { EB.som.tocar('erro'); tent.current++; setErro(l.id); ajuda.dizer('erro', `Aí é “${l.en}”: ${l.pt}. A frase diz “${b.prep}”.`); relogio(() => setErro(null), 700); }
    };
    return html`<${Moldura} ...${{ missao, save, ajuda, aoSair }} instrucao="Leia a frase e toque no lugar certo." progresso=${achados.length + '/3'} cenario=${{ marco: 0.7, foco: 0.36, limpo: true }}>
      <${Papel} en=${b.en} pt=${ajuda.ini && b.pt} opcoes=${save.settings} class="grande" />
      <div class="conves"><svg viewBox="60 380 1140 290" aria-hidden="true">
        <g class=${foco && b.movel.includes('caixote') ? 'realce' : ''}><path d="M186 510h130v130h-130z" fill="#c4504d" /><path d="M186 510h130v12h-130zM186 628h130v12h-130z" fill="#e2716a" /><path d="M194 624l114-100M194 524v102M308 524v102" stroke="#8f3440" stroke-width="9" fill="none" /></g>
        <g class=${foco && b.movel.includes('cadeira') ? 'realce' : ''}><path d="M508 640V424q0-14 14-14h78q14 0 14 14v216h-14V548h-78v92z" fill="#4c7fb0" /><path d="M522 424h78v12h-78zM522 452h78v10h-78zM522 480h78v10h-78z" fill="#2f5682" /><path d="M500 540h122v18h-122z" fill="#6fa3d0" /><path d="M530 428l16 24M582 470l10 14" stroke="#2f5682" stroke-width="3" /></g>
        <g class=${foco && b.movel.includes('mesa') ? 'realce' : ''}><path d="M752 490h256v20h-256z" fill="#ffd05f" /><path d="M752 506h256v8h-256z" fill="#d09a35" /><path d="M770 514h16l-6 126h-14zM974 514h16l4 126h-14z" fill="#e0a940" /></g>
        <g class=${foco && b.movel.includes('luminária') ? 'realce' : ''}><path d="M1140 636V452" stroke="#4a5a4c" stroke-width="8" /><path d="M1112 640h56v-8h-56z" fill="#4a5a4c" /><path d="M1100 456l20-56h40l20 56z" fill="#86c47a" /><ellipse cx="1140" cy="458" rx="40" ry="8" fill="#f4ffd0" /><circle cx="1140" cy="470" r="70" fill="#d9ff9a" opacity=".16" /></g>
        ${achados.map((l, i) => html`<g key=${l.id} transform=${`translate(${l.x} ${l.y})`} class="achado">${ACHADOS[i]}</g>`)}</svg>
        ${!terminou && LUGARES.filter(l => !achados.includes(l)).map((l, i) => html`<button type="button" key=${l.id} class="brilho ${erro === l.id ? 'errada' : ''}" style=${{ left: ((l.x - 60) / 1140) * 100 + '%', top: ((l.y - 380) / 290) * 100 + '%' }} aria-label=${'Lugar ' + (i + 1) + ': ' + l.en} onClick=${() => tocar(l)} />`)}
      </div><//>`;
  }

  /* ---------- missão 2: apresentar-se ao portão ---------- */
  function Forja({ missao, save, aoAjuda, aoConcluir, aoSair }) {
    const [[frase, pt, concept, topic]] = useState(() => EB.embaralhar(D.portao[save.schoolMode])[0]), p = frase.split(' '), [ok, setOk] = useState(false);
    const ajuda = useAjuda(missao, save, { scan: () => `A frase começa com “${p[0]}”.`, link: () => `“${p[0]}” se liga a “${p[1]}”, e a frase termina com “${p[p.length - 1]}”.`, translate: () => { EB.voz.falar(frase, save.settings, { devagar: true }); return EB.voz.existe(save.settings) ? 'Ouça a frase inteira e monte o que você escutou.' : `As três primeiras palavras são “${p.slice(0, 3).join(' ')}”.`; } }, aoAjuda, { concept, topic });
    const fim = useFim(aoConcluir, ajuda);
    return html`<${Moldura} ...${{ missao, save, ajuda, aoSair }} instrucao="O portão se abre quando a frase está na ordem certa.">
      <div class="com-figura"><div class="figura ${ok ? 'feliz' : ''}" aria-hidden="true"><${EB.Morador} id="mission:Unit K-8" class="parado" /></div>
        <${MontarFrase} frase=${p} traducao=${pt} semente=${frase} opcoes=${save.settings} rotulo="Falar com o portão"
          aoErrar=${(c, t, v) => ajuda.dizer('erro', c + ' de ' + t + ' palavras já estão no lugar. ' + (v > 2 ? `O começo é “${p[0]} ${p[1]}”.` : 'Reorganize as outras.'))} aoCerto=${v => { setOk(true); ajuda.dizer('certo', 'Frase aceita. O portão reconheceu você!'); fim(v, [frase + '.', pt]); }} /></div><//>`;
  }

  /* ---------- missão 3: interrogar testemunhas ---------- */
  const DEPOIMENTOS = { owl: 'Eu estava dormindo ao amanhecer, mas ouvi alguém dizer: “Eu sempre visito o rio antes do café da manhã.”', rabbit: 'Eu vou ao rio todas as manhãs. Hoje encontrei a Moonseed lá e a levei para longe da água que subia.', deer: 'Rumi me entregou a Moonseed. Ela está segura dentro da árvore oca.' };
  const BICHO = { owl: 'coruja', rabbit: 'coelho', deer: 'corca' };
  const TEORIAS = [['certa', 'Rumi moved the Moonseed to protect it from the water.', 'Rumi moveu a Moonseed para protegê-la da água.'], ['roubo', 'Dara stole the Moonseed before dawn.', 'Dara roubou a Moonseed antes do amanhecer.'], ['coruja', 'Orla carried the Moonseed to the river.', 'Orla levou a Moonseed até o rio.']];
  function Detetive({ missao, save, aoAjuda, aoConcluir, aoSair }) {
    const [ouvidas, setOuvidas] = useState([]), [atual, setAtual] = useState(null), [erradas, setErradas] = useState([]), [ok, setOk] = useState(false), tent = useRef(1);
    const teorias = useMemo(() => EB.embaralhar(TEORIAS), []), t = D.testemunhas.find(x => x.id === atual), pronto = ouvidas.length === 3;
    const ajuda = useAjuda(missao, save, { scan: () => 'Duas testemunhas falam da mesma rotina: procure “always” e “every morning”.', link: () => '“I always visit the river” e “I go to the river every morning” são da mesma pessoa.', translate: () => (atual ? DEPOIMENTOS[atual] : 'Ouça uma testemunha primeiro e eu traduzo a fala dela.') }, aoAjuda);
    const fim = useFim(aoConcluir, ajuda);
    const acusar = ([id]) => {
      if (ok || erradas.includes(id)) return;
      if (id === 'certa') { setOk(true); EB.som.tocar('vitoria'); ajuda.dizer('certo', 'Caso resolvido: a rotina de Rumi, o rio e a árvore de Dara se encaixam.'); fim(tent.current); }
      else { EB.som.tocar('erro'); tent.current++; setErradas([...erradas, id]); ajuda.dizer('erro', id === 'roubo' ? 'Dara disse que recebeu a semente de alguém: “Rumi gave the Moonseed to me.”' : 'Orla estava dormindo: “I was sleeping at dawn.”'); }
    };
    return html`<${Moldura} ...${{ missao, save, ajuda, aoSair }} instrucao=${pronto ? 'Quem moveu a Moonseed, e por quê?' : 'Ouça as três testemunhas.'} progresso=${ouvidas.length + '/3'}>
      <div class="testemunhas ${pronto ? 'compactas' : ''}">${D.testemunhas.map(x => html`<button type="button" key=${x.id} aria-pressed=${atual === x.id} class=${ouvidas.includes(x.id) ? 'ouvida' : ''} onClick=${() => { setAtual(x.id); if (!ouvidas.includes(x.id)) setOuvidas([...ouvidas, x.id]); EB.voz.falar(x.statement, save.settings); aoAjuda(x.name, x.statement, true); }}>
        <${EB.Animal} tipo=${BICHO[x.id]} class="parado" /><strong>${x.name}</strong><small>${x.role}</small></button>`)}</div>
      ${t && html`<${Papel} en=${t.statement} pt=${ajuda.ini && DEPOIMENTOS[t.id]} opcoes=${save.settings} />`}
      ${pronto && html`<div class="escolhas teorias">${teorias.map(x => html`<button type="button" key=${x[0]} class="escolha ${erradas.includes(x[0]) ? 'errada' : ''} ${ok && x[0] === 'certa' ? 'certa' : ''}" disabled=${ok || erradas.includes(x[0])} onClick=${() => acusar(x)}><span><b lang="en">${x[1]}</b>${ajuda.ini && html`<small>${x[2]}</small>`}</span></button>`)}</div>`}<//>`;
  }

  /* ---------- missão 4: seguir comandos pelas pedras ---------- */
  const PASSOS = { left: ['Move left', 'mova para a esquerda', -1, 0, 'esquerda'], right: ['Move right', 'mova para a direita', 1, 0, 'direita'], up: ['Step forward', 'dê um passo à frente', 0, -1, 'cima'], down: ['Step back', 'dê um passo para trás', 0, 1, 'baixo'] };
  function caminho(n) {
    for (;;) {
      let x = 2, y = 1; const visto = new Set(['2,1']), p = [];
      while (p.length < n) { const ops = Object.keys(PASSOS).filter(k => { const a = x + PASSOS[k][2], b = y + PASSOS[k][3]; return a >= 0 && a < 5 && b >= 0 && b < 3 && !visto.has(a + ',' + b); }); if (!ops.length) break; const k = ops[Math.floor(Math.random() * ops.length)]; x += PASSOS[k][2]; y += PASSOS[k][3]; visto.add(x + ',' + y); p.push(k); }
      if (p.length === n && new Set(p).size >= 3) return p;
    }
  }
  function Sinais({ missao, save, aoAjuda, aoConcluir, aoSair }) {
    const rota = useMemo(() => caminho(save.learningMode === 'beginner' ? 4 : 6), []), [n, setN] = useState(0), [comecou, setComecou] = useState(false), [errou, setErrou] = useState(false), tent = useRef(1), c = PASSOS[rota[Math.min(n, rota.length - 1)]], fimRota = n >= rota.length;
    const [lento, setLento] = useState(false), semVoz = !EB.voz.existe(save.settings);
    const falar = (i, devagar) => EB.voz.falar(PASSOS[rota[i]][0], save.settings, { devagar: devagar || lento });
    const ajuda = useAjuda(missao, save, { scan: () => `O verbo é “${c[0].split(' ')[0]}”. A outra palavra dá a direção.`, link: () => { setLento(true); falar(n, true); return 'Deixei a voz mais lenta até o fim da trilha.'; }, translate: () => `“${c[0]}” quer dizer “${c[1]}”.` }, aoAjuda);
    const fim = useFim(aoConcluir, ajuda), relogio = EB.useRelogio();
    let x = 2, y = 1; const pisadas = ['2,1']; rota.slice(0, n).forEach(k => { x += PASSOS[k][2]; y += PASSOS[k][3]; pisadas.push(x + ',' + y); });
    const mover = k => {
      if (!comecou || fimRota || errou) return;
      if (k === rota[n]) { EB.som.tocar(n + 1 === rota.length ? 'vitoria' : 'certo'); ajuda.dizer('certo', `“${c[0]}”: ${c[1]}. Isso!`); setN(n + 1); if (n + 1 === rota.length) fim(tent.current); else relogio(() => falar(n + 1), 500); }
      else { EB.som.tocar('erro'); tent.current++; setErrou(true); ajuda.dizer('erro', `As vinhas se mexeram. Você foi para “${PASSOS[k][0]}”, mas o chamado foi “${c[0]}”.`); relogio(() => { setErrou(false); falar(n, true); }, 900); }
    };
    EB.useTecla(e => { const k = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }[e.key]; if (k) { e.preventDefault(); mover(k); } });
    const comecar = () => { setComecou(true); falar(0); };
    return html`<${Moldura} ...${{ missao, save, ajuda, aoSair }} instrucao="Ouça ou leia o chamado e pise na pedra certa." progresso=${Math.min(n, rota.length) + '/' + rota.length}>
      ${!comecou ? html`<div class="com-figura"><div class="figura cervo" aria-hidden="true"><${EB.Animal} tipo="cervo" class="parado" /></div><div class="montar"><p class="meta">O cervo antigo vai chamar em inglês, um passo de cada vez.</p><${Botao} class="grande" onClick=${comecar} data-foco=${true}>Estou pronto<//></div></div>` : html`
        <div class="papel grande chamado" key=${n}>${fimRota ? html`<p lang="en">The path is open.</p>` : html`${save.settings.subtitles || semVoz ? html`<p lang="en">${c[0]}</p>` : html`<p>Ouça o chamado</p>`}<${Voz} texto=${c[0]} opcoes=${save.settings} devagar=${lento} />`}</div>
        <div class="trilha ${errou ? 'errou' : ''}"><div class="pedras" aria-hidden="true">${Array.from({ length: 15 }, (_, i) => html`<i key=${i} class=${pisadas.includes((i % 5) + ',' + Math.floor(i / 5)) ? 'acesa' : ''} />`)}<div class="peao" style=${{ left: x * 20 + 10 + '%', top: y * 33.33 + 16.6 + '%' }}><${EB.Runner} save=${save} /></div></div>
          <div class="cruz">${Object.entries(PASSOS).map(([k, p]) => html`<button type="button" key=${k} class=${k} aria-label=${p[1]} disabled=${errou || fimRota} onClick=${() => mover(k)}><${Icone} nome=${p[4]} /></button>`)}</div></div>`}<//>`;
  }

  /* ---------- missão 5: ordenar memórias ---------- */
  const CENAS = {
    lights: html`<path d="M30 14v22M90 14v22" stroke="#5a4668" stroke-width="4" /><path d="M16 36h28l8 22H8z" fill="#ffd98a" /><path d="M76 36h28l8 22H68z" fill="#6b5a86" /><path d="M8 58h44l14 38H-6z" fill="#ffd98a" opacity=".35" />`,
    train: html`<path d="M10 30h84q18 0 18 18v26H10z" fill="#a8454d" /><path d="M20 38h16v16H20zM44 38h16v16H44zM68 38h16v16H68z" fill="#33264a" /><path d="M10 62h102v5H10z" fill="#ffc45c" /><circle cx="30" cy="78" r="8" fill="#33264a" /><circle cx="60" cy="78" r="8" fill="#33264a" /><circle cx="90" cy="78" r="8" fill="#33264a" />`,
    bell: html`<path d="M60 12q26 6 26 38 0 16 10 22H24q10-6 10-22 0-32 26-38z" fill="#ffc45c" /><circle cx="60" cy="80" r="8" fill="#a87434" /><path d="M14 30q-8 14 0 28M106 30q8 14 0 28" fill="none" stroke="#ffc45c" stroke-width="4" stroke-linecap="round" />`,
    clock: html`<circle cx="60" cy="48" r="38" fill="#fff6e2" stroke="#c98a4e" stroke-width="7" /><path d="M60 48V24M60 48l16 10" stroke="#4a2f35" stroke-width="5" stroke-linecap="round" /><path d="M38 82l44-68" stroke="#e2574f" stroke-width="5" stroke-linecap="round" />`,
  };
  function Linha({ missao, save, aoAjuda, aoConcluir, aoSair }) {
    const cartas = useMemo(() => { let l; do l = EB.embaralhar(D.memorias); while (l[0].id === D.memorias[0].id); return l; }, []);
    const [ordem, setOrdem] = useState([]), [certas, setCertas] = useState(0), [ok, setOk] = useState(false), [treme, setTreme] = useState(false), tent = useRef(1), relogio = EB.useRelogio();
    const ajuda = useAjuda(missao, save, { scan: () => '“First” abre a sequência e “Finally” fecha.', link: () => '“While the doors were opening” só pode vir depois que o trem chegou.', translate: () => 'First: primeiro. Then: depois. While: enquanto. Finally: por fim.' }, aoAjuda), fim = useFim(aoConcluir, ajuda);
    const conferir = () => {
      const c = ordem.findIndex((o, i) => o.id !== D.memorias[i].id);
      if (c < 0) { setOk(true); setCertas(4); EB.som.tocar('vitoria'); ajuda.dizer('certo', 'A estação se lembra de tudo outra vez.'); fim(tent.current); return; }
      EB.som.tocar('erro'); tent.current++; setTreme(true); ajuda.dizer('erro', c ? c + (c === 1 ? ' memória está' : ' memórias estão') + ' no lugar. Refaça a partir daí.' : 'Nada encaixou ainda. Que palavra costuma abrir uma sequência?');
      relogio(() => { setOrdem(ordem.slice(0, c)); setCertas(c); setTreme(false); }, 700);
    };
    return html`<${Moldura} ...${{ missao, save, ajuda, aoSair }} instrucao="Toque nas memórias na ordem em que aconteceram.">
      <ol class="tempo ${treme ? 'treme' : ''}">${D.memorias.map((_, i) => { const m = ordem[i]; return html`<li key=${i} class=${i < certas ? 'certa' : ''}>${m ? html`<button type="button" class="memoria" aria-label=${'Retirar: ' + m.text} disabled=${ok || i < certas} onClick=${() => setOrdem(ordem.filter(o => o !== m))}><svg viewBox="-8 4 136 94">${CENAS[m.id]}</svg><p lang="en">${m.text}</p></button>` : html`<b>${i + 1}</b>`}</li>`; })}</ol>
      ${!ok && html`<div class="memorias">${cartas.map(m => html`<button type="button" key=${m.id} class="memoria" disabled=${ordem.includes(m)} onClick=${() => { EB.som.tocar('bloco'); setOrdem([...ordem, m]); }}><svg viewBox="-8 4 136 94">${CENAS[m.id]}</svg><p lang="en">${m.text}</p>${ajuda.ini && html`<small>${m.pt.replace(/^(Primeiro|Depois|Por fim), /, '… ').replace(/^Enquanto/, '…')}</small>`}</button>`)}</div>
        <${Botao} class="grande" disabled=${ordem.length < 4 || treme} onClick=${conferir}>Sincronizar o relógio<//>`}<//>`;
  }

  /* ---------- missão 6: ligar condição e consequência ---------- */
  const SE = [['gate', 'If I open the old gate,', 'Se eu abrir o portão velho,'], ['bridge', 'If the courier takes the blue bridge,', 'Se a mensageira usar a ponte azul,'], ['clock', 'If we repair the tower clock,', 'Se consertarmos o relógio da torre,']];
  const ENTAO = { gate: ['the static creature will escape.', 'a criatura de estática vai escapar.'], bridge: ['she will arrive safely.', 'ela vai chegar em segurança.'], clock: ['the city will wake up.', 'a cidade vai acordar.'] };
  function Condicionais({ missao, save, aoAjuda, aoConcluir, aoSair }) {
    const fins = useMemo(() => { let l; do l = EB.embaralhar(Object.keys(ENTAO)); while (l.every((k, i) => k === SE[i][0])); return l; }, []);
    const [sel, setSel] = useState('gate'), [elos, setElos] = useState({}), [certas, setCertas] = useState([]), [ruins, setRuins] = useState([]), [ok, setOk] = useState(false), tent = useRef(1), relogio = EB.useRelogio();
    const ajuda = useAjuda(missao, save, { scan: () => 'Pense em quem faz a ação: “she” só pode ser a mensageira, the courier.', link: () => { setElos(e => ({ ...Object.fromEntries(Object.entries(e).filter(([, v]) => v !== 'bridge')), bridge: 'bridge' })); setCertas(c => [...new Set([...c, 'bridge'])]); setSel(s => (s === 'bridge' ? null : s)); return 'Liguei a ponte azul à chegada segura.'; }, translate: () => (sel ? SE.find(s => s[0] === sel)[2] + ' …' : 'If + presente mostra a condição; will mostra o resultado.') }, aoAjuda), fim = useFim(aoConcluir, ajuda);
    const ligar = k => { if (!sel || ok || certas.includes(sel) || certas.some(c => elos[c] === k)) return; EB.som.tocar('bloco'); const n = { ...Object.fromEntries(Object.entries(elos).filter(([, v]) => v !== k)), [sel]: k }; setElos(n); setSel(SE.map(s => s[0]).find(s => !n[s]) || null); };
    const completo = Object.keys(elos).length === 3;
    const simular = () => {
      const c = SE.map(s => s[0]).filter(s => elos[s] === s); setCertas(c);
      if (c.length === 3) { setOk(true); EB.som.tocar('vitoria'); ajuda.dizer('certo', 'Futuro seguro: a mensageira chega e a cidade acorda.'); fim(tent.current); return; }
      EB.som.tocar('erro'); tent.current++; setRuins(SE.map(s => s[0]).filter(s => !c.includes(s))); ajuda.dizer('erro', c.length + ' de 3 futuros se sustentam. Refaça os outros.');
      relogio(() => { setElos(Object.fromEntries(c.map(k => [k, k]))); setRuins([]); setSel(SE.map(s => s[0]).find(s => !c.includes(s))); }, 800);
    };
    return html`<${Moldura} ...${{ missao, save, ajuda, aoSair }} instrucao="Escolha uma condição e toque no resultado que ela causa." progresso=${certas.length + '/3'}>
      <div class="elos"><div>${SE.map(([k, en, pt]) => html`<button type="button" key=${k} class="fio ${certas.includes(k) ? 'certa' : ''} ${ruins.includes(k) ? 'errada' : ''}" aria-pressed=${sel === k} disabled=${ok || certas.includes(k)} onClick=${() => setSel(k)}><p lang="en">${en}</p>${ajuda.ini && html`<small>${pt}</small>`}</button>`)}</div>
        <svg viewBox="0 0 100 300" preserveAspectRatio="none" aria-hidden="true">${SE.map(([k], i) => elos[k] && html`<path key=${k} class=${certas.includes(k) ? 'certa' : ruins.includes(k) ? 'errada' : ''} d=${`M0 ${50 + i * 100}C50 ${50 + i * 100} 50 ${50 + fins.indexOf(elos[k]) * 100} 100 ${50 + fins.indexOf(elos[k]) * 100}`} />`)}</svg>
        <div>${fins.map(k => html`<button type="button" key=${k} class="fio ${certas.some(c => elos[c] === k) ? 'certa' : ''}" disabled=${ok || !sel || certas.some(c => elos[c] === k)} onClick=${() => ligar(k)}><p lang="en">${ENTAO[k][0]}</p>${ajuda.ini && html`<small>${ENTAO[k][1]}</small>`}</button>`)}</div></div>
      ${!ok && html`<${Botao} class="grande" disabled=${!completo || ruins.length > 0} onClick=${simular}>Simular os futuros<//>`}<//>`;
  }
  const TIPOS = { context: Procurar, forge: Forja, detective: Detetive, signal: Sinais, timeline: Linha, conditional: Condicionais };
  EB.Missao = p => html`<${TIPOS[p.missao.type]} ...${p} />`;

  /* ---------- pergunta de múltipla escolha: batalha, minijogos e caderno ---------- */
  function useTempo(ativo, total, chave, aoAcabar) {
    const [resta, setResta] = useState(total), fim = useRef(aoAcabar);
    fim.current = aoAcabar;
    useEffect(() => setResta(total), [chave, total]);
    useEffect(() => { if (!ativo) return; const id = setInterval(() => setResta(r => Math.max(0, r - 1)), 1000); return () => clearInterval(id); }, [ativo, chave]);
    useEffect(() => { if (ativo && resta === 0) fim.current(); }, [resta, ativo]);
    return resta;
  }
  function Pergunta({ q, opcoes, resposta, tirada, aoResponder, aoSeguir }) {
    const ouvir = q.kind === 'listen', voz = EB.voz.existe(opcoes), oculto = ouvir && voz && !resposta, botao = useRef(null);
    useEffect(() => { if (ouvir) EB.voz.falar(q.display, opcoes); }, [q.id]);
    useEffect(() => { if (resposta && aoSeguir) botao.current?.querySelector('button')?.focus({ preventScroll: true }); }, [!!resposta]);
    EB.useTecla(e => { if (!resposta && '123'.includes(e.key)) { const o = q.options[+e.key - 1]; if (o && o !== tirada) aoResponder(o); } });
    return html`<div class="pergunta-bloco">
      <p class="enunciado">${q.prompt}</p>
      <div class="papel grande ${q.kind === 'letters' ? 'letras' : ''}">${oculto ? html`<p class="ouvindo">Toque para ouvir de novo</p>` : html`<p lang="en">${q.display.replace(/(_ ?)+/g, m => (q.kind === 'letters' ? m : '____ '))}</p>`}${(ouvir || q.kind !== 'letters') && html`<${Voz} key=${q.id} texto=${q.display} opcoes=${opcoes} />`}</div>
      <div class="escolhas">${q.options.map((o, i) => html`<button type="button" key=${o} class="escolha ${resposta && o === q.answer ? 'certa' : ''} ${resposta && resposta.op === o && o !== q.answer ? 'errada' : ''} ${o === tirada ? 'tirada' : ''}" disabled=${!!resposta || o === tirada} onClick=${() => aoResponder(o)}><kbd>${i + 1}</kbd><span>${o}</span></button>`)}</div>
      <div class="explica" aria-live="polite" ref=${botao}>${resposta && html`<p class=${resposta.certo ? 'certo' : 'erro'}><strong>${resposta.certo ? 'Certo.' : resposta.op ? 'Quase.' : 'O tempo acabou.'}</strong> ${q.explanation}</p>${aoSeguir && html`<${Botao} onClick=${aoSeguir}>Continuar<//>`}`}</div>
    </div>`;
  }

  /* ---------- batalha ---------- */
  function Batalha({ mob, save, pausado, aoResposta, aoTonico, aoVencer, aoPerder, aoSair }) {
    const pet = R.pet(save), [treino] = useState(() => save.defeatedMobs.includes(mob.id)), S = save.settings;
    const vidaMax = Math.min(11, 8 + Math.floor(save.level / 3)), tempo = (save.learningMode === 'beginner' ? 20 : 14) + (pet?.bonusKind === 'echo' ? 3 : 0) + (S.slowVoice ? 3 : 0) + (tem(save, 'battle-time') ? 3 : 0);
    const dano = 2 + (pet?.bonusKind === 'power' ? 1 : 0) + (tem(save, 'power-coil') ? 1 : 0), sofre = Math.max(1, (mob.level >= 5 ? 3 : 2) - (pet?.bonusKind === 'guard' ? 1 : 0) - (tem(save, 'armor-weave') ? 1 : 0));
    const novas = () => R.sortear(save, R.perguntasDe(save, mob.region), 60);
    const [fila, setFila] = useState(novas), [n, setN] = useState(0), [vida, setVida] = useState(vidaMax), [alvo, setAlvo] = useState(mob.hp), [acertos, setAcertos] = useState(0), [resposta, setResposta] = useState(null), [golpe, setGolpe] = useState(''), [fase, setFase] = useState('luta'), [tonico, setTonico] = useState(false);
    const relogio = EB.useRelogio(), q = fila[n % fila.length], ouvidas = S.semTempo;
    const tirada = useMemo(() => (pet?.bonusKind === 'echo' || tem(save, 'battle-pulse') ? q.options.find(o => o !== q.answer) : null), [q]);
    const seguir = useCallback(() => { setResposta(null); setGolpe(''); setN(x => x + 1); }, []);
    const responder = op => {
      if (resposta || fase !== 'luta') return;
      const certo = op === q.answer; aoResposta(q.id, certo); setResposta({ op, certo });
      if (certo) { const a = Math.max(0, alvo - dano); EB.som.tocar('golpe'); setGolpe('acertou'); setAlvo(a); setAcertos(x => x + 1); relogio(a ? seguir : () => { EB.som.tocar('vitoria'); setFase('venceu'); }, a ? 1700 : 1100); }
      else { const v = Math.max(0, vida - sofre); EB.som.tocar('dano'); setGolpe('levou'); setVida(v); if (!v) relogio(() => { setFase('perdeu'); aoPerder(); }, 1700); }
    };
    const resta = useTempo(fase === 'luta' && !resposta && !pausado && !ouvidas, tempo, n + '/' + fila[0].id, () => responder(null));
    const frascos = save.drops['echo-tonic'] || 0;
    const beber = () => { if (tonico || !frascos || vida >= vidaMax || resposta) return; EB.som.tocar('certo'); setVida(v => Math.min(vidaMax, v + 3)); setTonico(true); aoTonico(); };
    const denovo = () => { setFila(novas()); setN(0); setVida(vidaMax); setAlvo(mob.hp); setAcertos(0); setResposta(null); setGolpe(''); setTonico(false); setFase('luta'); };
    const Vida = (nome, v, max, c) => html`<div class="vida ${c}"><strong>${nome}</strong><${Barra} valor=${v / max} /><small>${v}/${max}</small></div>`;
    return html`<main class="tela batalha ${golpe} ${fase}" style=${{ '--acento': mob.accent }}>
      <${Cena} ilha=${mob.island} marco=${0.52} foco=${0.14} limpo=${true} />
      <header class="topo topo-missao"><button type="button" class="redondo" onClick=${aoSair} aria-label="Fugir da batalha"><${Icone} nome="voltar" /></button>
        ${Vida(save.playerName, vida, vidaMax, 'minha')}${Vida(mob.name, alvo, mob.hp, 'dele')}</header>
      <div class="arena" aria-hidden="true">
        <div class="lutador eu"><${EB.Runner} save=${save} humor=${fase === 'venceu' ? 'feliz' : undefined} class="parado" />${pet && html`<div class="lutador-pet"><${EB.Pet} id=${pet.id} /></div>`}</div>
        <div class="lutador ele"><${EB.Criatura} mob=${mob} pura=${fase === 'venceu' || treino} virada=${true} class="vivo" /></div>
        <div class="raio" key=${'r' + n + golpe} />${golpe === 'acertou' && html`<b class="numero ele">−${dano}</b>`}${golpe === 'levou' && html`<b class="numero eu">−${sofre}</b>`}
      </div>
      <section class="mesa">
        ${fase === 'luta' && html`
          ${!ouvidas && html`<div class="tempo-barra ${resta <= 5 ? 'curto' : ''}" role="timer" aria-label=${resta + ' segundos'}><${Barra} valor=${resta / tempo} /><span>${pausado ? 'Pausado' : resta + 's'}</span></div>`}
          <${Pergunta} key=${n + q.id} q=${q} opcoes=${S} resposta=${resposta} tirada=${tirada} aoResponder=${responder} aoSeguir=${resposta && !resposta.certo && vida > 0 ? seguir : null} />
          <button type="button" class="tonico" disabled=${tonico || !frascos || vida >= vidaMax || !!resposta} onClick=${beber}><${Icone} nome="frasco" />Tônico (${frascos})</button>`}
        ${fase === 'venceu' && html`<div class="fim-luta"><h2>${mob.name} voltou a ser ${treino ? 'lembrança' : 'como era'}.</h2><p class="suave">${acertos} ${acertos === 1 ? 'acerto' : 'acertos'} em ${n + 1} ${n ? 'turnos' : 'turno'}.</p>
          ${!treino && html`<ul class="premio-itens"><li><b>+${mob.reward.xp}</b>experiência</li><li><b>+${mob.reward.coins}</b>moedas</li>${mob.reward.drops.map(d => html`<li key=${d.id}><b>×${d.amount}</b>${D.itens[d.id].name}</li>`)}</ul>`}
          <${Botao} class="grande" onClick=${() => aoVencer({ turns: n + 1, correct: acertos })} data-foco=${true}>${treino ? 'Encerrar treino' : 'Recolher'}<//></div>`}
        ${fase === 'perdeu' && html`<div class="fim-luta"><h2>O sinal se desfez, mas nada foi perdido.</h2><p class="suave">O Echo guardou as perguntas que você errou. Elas voltam primeiro na próxima tentativa.</p><div class="acoes"><${Botao} class="grande" onClick=${denovo}>Tentar de novo<//><${Botao} class="grande" tipo="vidro" onClick=${aoSair}>Voltar à ilha<//></div></div>`}
      </section></main>`;
  }

  /* ---------- Arcade ---------- */
  function Partida({ jogo, save, pausado, perguntas, aoResposta, aoFim, aoSair }) {
    const treino = jogo.id === 'caderno', S = save.settings, [n, setN] = useState(0), [pontos, setPontos] = useState(0), [certas, setCertas] = useState(0), [combo, setCombo] = useState(0), [resposta, setResposta] = useState(null), relogio = EB.useRelogio();
    const [recorde] = useState(save.arcade.minigameBest[jogo.id] || 0), q = perguntas[n], tempo = jogo.timeLimit + (S.slowVoice ? 4 : 0), acabou = n >= perguntas.length, comTempo = !treino && !S.semTempo;
    const seguir = () => { setResposta(null); setN(x => x + 1); };
    const responder = op => {
      if (resposta || acabou) return;
      const certo = op === q.answer; aoResposta(q.id, certo); setResposta({ op, certo }); EB.som.tocar(certo ? 'certo' : 'erro');
      if (certo) { setPontos(p => p + 100 + (comTempo ? resta * 8 : 0) + combo * 20); setCertas(c => c + 1); setCombo(c => c + 1); relogio(seguir, 1300); } else setCombo(0);
    };
    const resta = useTempo(comTempo && !acabou && !resposta && !pausado, tempo, n, () => responder(null));
    useEffect(() => { if (acabou) EB.som.tocar('vitoria'); }, [acabou]);
    return html`<main class="tela partida" style=${{ '--acento': jogo.color }}><${Cena} ilha=${{ 'verb-rush': 'prism-docks', 'meaning-rift': 'echo-river', 'grammar-core': 'gearworks', 'listening-wave': 'stag-sanctuary' }[jogo.id] || 'moonroot-grove'} foco=${0.55} />
      <header class="topo topo-missao"><button type="button" class="redondo" onClick=${aoSair} aria-label="Sair"><${Icone} nome="voltar" /></button><div><h1>${jogo.title}</h1><p class="suave">${Math.min(n + 1, perguntas.length)} de ${perguntas.length}</p></div>${!treino && html`<b class="progresso">${num(pontos)}${combo > 1 && html` <small>×${combo}</small>`}</b>`}</header>
      <section class="missao-corpo">${acabou
        ? html`<div class="fim-luta"><h2>${treino ? 'Revisão terminada' : num(pontos) + ' pontos'}</h2><p class="suave">${certas} de ${perguntas.length} certas.${!treino && pontos > recorde ? ' Novo recorde!' : ''}</p><${Botao} class="grande" onClick=${() => aoFim(pontos, certas, perguntas.length)}>Voltar ao Arcade<//></div>`
        : html`<div class="mesa solta">${comTempo && html`<div class="tempo-barra ${resta <= 4 ? 'curto' : ''}" role="timer"><${Barra} valor=${resta / tempo} /><span>${pausado ? 'Pausado' : resta + 's'}</span></div>`}<${Pergunta} key=${n + q.id} q=${q} opcoes=${S} resposta=${resposta} aoResponder=${responder} aoSeguir=${resposta && !resposta.certo ? seguir : null} /></div>`}</section></main>`;
  }
  function Cofre({ cofre, save, aoAbrir, aoSair }) {
    const [v, setV] = useState(0), [erro, setErro] = useState(null);
    return html`<main class="tela partida" style=${{ '--acento': '#f5bd66' }}><${Cena} ilha="gearworks" foco=${0.55} />
      <header class="topo topo-missao"><button type="button" class="redondo" onClick=${aoSair} aria-label="Sair"><${Icone} nome="voltar" /></button><div><h1>${cofre.title}</h1><p class="suave">${cofre.topic}, ${cofre.grade}º ano</p></div></header>
      <section class="missao-corpo"><${MontarFrase} frase=${cofre.answer} traducao=${cofre.translation} semente=${cofre.id} opcoes=${save.settings} rotulo="Girar a chave" aoErrar=${(c, t) => setErro(c + ' de ' + t + ' palavras no lugar. As outras voltaram para o banco.')} aoCerto=${setV} />
        <p class="retorno" aria-live="polite">${v ? 'Cofre aberto!' : erro}</p>${v > 0 && html`<${Botao} class="grande" onClick=${() => aoAbrir(Math.max(80, cofre.reward - (v - 1) * 25))}>Guardar ${Math.max(80, cofre.reward - (v - 1) * 25)} pontos<//>`}</section></main>`;
  }
  function Arcade({ save, pausado, inicio, abrir, aoVoltar, aoResposta, aoCofre, aoJogo }) {
    const [aba, setAba] = useState(inicio || 'jogos'), [em, setEm] = useState(null), cofres = R.cofresDe(save), feitos = save.arcade.puzzlesCompleted, erros = R.caderno(save), aberto = cofres.findIndex(c => !feitos.includes(c.id));
    const lista = j => D.perguntas.filter(q => j.kinds.includes(q.kind) && R.doAno(save, q.grade));
    if (em?.cofre) return html`<${Cofre} cofre=${em.cofre} save=${save} aoSair=${() => setEm(null)} aoAbrir=${p => { aoCofre(em.cofre, p); setEm(null); }} />`;
    if (em) return html`<${Partida} jogo=${em.jogo} perguntas=${em.perguntas} save=${save} pausado=${pausado} aoResposta=${aoResposta} aoSair=${() => setEm(null)} aoFim=${(p, c, r) => { if (em.jogo.id !== 'caderno') aoJogo(em.jogo, p, c, r); setEm(null); }} />`;
    return html`<main class="tela arcade" style=${{ '--acento': '#bfa3f0' }}><${Cena} ilha="tomorrow-spire" marco=${0.8} foco=${0.5} />
      <${EB.Topo} save=${save} abrir=${abrir} aoVoltar=${aoVoltar}><p class="objetivo"><strong>Arcade</strong><span>Treine no seu ritmo.</span></p><//>
      <section class="arcade-corpo"><div class="abas" role="tablist">${[['jogos', 'Minijogos'], ['cofres', 'Cofres de frase'], ['caderno', 'Caderno de erros' + (erros.length ? ' (' + erros.length + ')' : '')]].map(([k, r]) => html`<button type="button" role="tab" key=${k} aria-selected=${aba === k} onClick=${() => setAba(k)}>${r}</button>`)}</div>
        ${aba === 'jogos' && html`<ul class="jogos">${D.jogos.map(j => html`<li key=${j.id} style=${{ '--c': j.color }}><h2 lang="en">${j.title}</h2><p>${j.description}</p><small>Recorde: ${num(save.arcade.minigameBest[j.id] || 0)}</small><${Botao} onClick=${() => setEm({ jogo: j, perguntas: R.sortear(save, lista(j), j.rounds) })}>Jogar<//></li>`)}</ul>`}
        ${aba === 'cofres' && html`<ol class="cofres">${cofres.map((c, i) => { const ok = feitos.includes(c.id), pode = i === aberto; return html`<li key=${c.id} class=${ok ? 'ok' : pode ? 'pode' : ''}><b><${Icone} nome=${ok ? 'certo' : pode ? 'chave' : 'cadeado'} /></b><span><strong>${c.title}</strong><small>${c.topic}, ${c.grade}º ano</small></span>${ok ? html`<em>${save.arcade.puzzleScores[c.id] || 0} pontos</em>` : pode ? html`<${Botao} onClick=${() => setEm({ cofre: c })}>Abrir<//>` : html`<em>até ${c.reward}</em>`}</li>`; })}</ol>`}
        ${aba === 'caderno' && html`<div class="caderno">${erros.length ? html`<p>Estas são as perguntas que você errou. Acerte cada uma duas vezes seguidas para tirá-la daqui. Sem relógio e sem pontos.</p><ul>${erros.slice(0, 12).map(q => html`<li key=${q.id}><span lang="en">${q.display}</span><small>${q.topic}</small></li>`)}</ul><${Botao} class="grande" onClick=${() => setEm({ jogo: { id: 'caderno', title: 'Caderno de erros', color: '#bfa3f0', timeLimit: 0 }, perguntas: R.sortear(save, erros, 10) })}>Revisar ${Math.min(10, erros.length)}<//>` : html`<p>Nenhum erro guardado. Quando você errar uma pergunta em batalhas ou minijogos, ela aparece aqui para revisão.</p>`}</div>`}
      </section></main>`;
  }

  /* ---------- Guardião de Estática ---------- */
  const NOMES = [['guarda', 'umbrella', 'guarda-chuva', ['window', 'bottle']], ['chave', 'key', 'chave', ['clock', 'chair']], ['relogio', 'clock', 'relógio', ['bridge', 'train']], ['livro', 'book', 'livro', ['boot', 'lock']]];
  const ORDENS = [['Raise the shield', 'levantar o escudo', 'escudo'], ['Duck', 'abaixar', 'baixo'], ['Jump', 'pular', 'cima'], ['Step back', 'recuar', 'esquerda']];
  function FaseNomes({ aoPasso, aoErro }) {
    const lista = useMemo(() => EB.embaralhar(NOMES).map(x => ({ x, ops: EB.embaralhar([x[1], ...x[3]]) })), []), [n, setN] = useState(0), [ruins, setRuins] = useState([]), { x, ops } = lista[Math.min(n, 3)];
    const tocar = o => { if (o === x[1]) { aoPasso(`“${o}” é ${x[2]}. Nome devolvido!`, n === 3); setRuins([]); setN(Math.min(3, n + 1)); } else { setRuins([...ruins, o]); aoErro('O Guardião trocou as placas. Olhe o objeto de novo.'); } };
    return html`<p class="instrucao">O Guardião embaralhou os nomes. Qual é o verdadeiro?</p><div class="objeto" key=${n}><${Icone} nome=${x[0]} /></div><div class="escolhas em-linha">${ops.map(o => html`<button type="button" key=${o} class="escolha ${ruins.includes(o) ? 'errada' : ''}" disabled=${ruins.includes(o)} onClick=${() => tocar(o)}><span lang="en">${o}</span></button>`)}</div>`;
  }
  function FaseOrdens({ save, aoPasso, aoErro }) {
    const lista = useMemo(() => EB.embaralhar(ORDENS), []), [n, setN] = useState(0), [visto, setVisto] = useState(false), [on, setOn] = useState(false), relogio = EB.useRelogio(), o = lista[Math.min(n, 3)], ini = save.learningMode === 'beginner';
    const atacar = i => { setVisto(true); setOn(false); EB.voz.falar(lista[i][0], save.settings); relogio(() => { setVisto(false); setOn(true); }, ini || save.settings.slowVoice ? 2300 : 1500); };
    const reagir = k => { if (!on) return; setOn(false); if (k === o) { aoPasso(`“${o[0]}”: ${o[1]}. A onda passou.`, n === 3); if (n < 3) { setN(n + 1); relogio(() => atacar(n + 1), 1100); } } else { aoErro(`Era “${o[0]}”: ${o[1]}. Lá vem de novo.`); relogio(() => atacar(n), 1500); } };
    const comecar = !visto && !on && n === 0;
    const [iniciado, setIniciado] = useState(false);
    return html`<p class="instrucao">Leia a ordem antes que ela suma e reaja.</p><div class="papel grande chamado ${visto ? '' : 'apagado'}"><p lang="en">${visto ? o[0] : iniciado ? (on ? 'Now!' : '…') : 'Ready?'}</p></div>
      ${comecar && !iniciado ? html`<${Botao} class="grande" onClick=${() => { setIniciado(true); atacar(0); }}>Em guarda<//>` : html`<div class="escolhas em-linha">${ORDENS.map(k => html`<button type="button" key=${k[0]} class="escolha" disabled=${!on} onClick=${() => reagir(k)}><${Icone} nome=${k[2]} /><span>${k[1]}</span></button>`)}</div>`}`;
  }
  function Guardiao({ save, aoVencer, aoSair }) {
    const [fase, setFase] = useState(0), [passo, setPasso] = useState(0), [texto, setTexto] = useState(null), [golpe, setGolpe] = useState(''), [troca, setTroca] = useState(false), erros = useRef(0), relogio = EB.useRelogio(), [p] = useState(() => EB.embaralhar(D.promessas[save.schoolMode])[0]);
    const bater = c => { setGolpe(c); relogio(() => setGolpe(''), 700); };
    const passar = () => { if (fase === 2) { relogio(() => aoVencer(erros.current), 2600); return; } setTroca(true); relogio(() => { setFase(fase + 1); setPasso(0); setTroca(false); setTexto(null); }, 2000); };
    const aoPasso = (t, ultimo) => { EB.som.tocar(ultimo ? 'vitoria' : 'golpe'); bater('acertou'); setPasso(x => x + 1); setTexto({ tipo: 'certo', t }); if (ultimo) passar(); };
    const aoErro = t => { erros.current++; EB.som.tocar('dano'); bater('levou'); setTexto({ tipo: 'erro', t }); };
    const forca = 1 - (fase + (fase === 2 ? passo : passo / 4)) / 3;
    return html`<main class="tela chefe fase-${fase} ${golpe}" style=${{ '--acento': ['#f28c74', '#f5bd66', '#bfa3f0'][fase] }}><${Cena} ilha="tomorrow-spire" marco=${null} foco=${0.32} limpo=${true} />
      <header class="topo topo-missao"><button type="button" class="redondo" onClick=${aoSair} aria-label="Recuar"><${Icone} nome="voltar" /></button><div class="vida dele"><strong>Guardião de Estática</strong><${Barra} valor=${forca} /><small>Fase ${fase + 1} de 3</small></div></header>
      <div class="chefe-arena" aria-hidden="true"><${EB.Guardiao} fase=${fase} class="chefe-corpo" /><div class="chefe-eu"><${EB.Runner} save=${save} class="parado" /><${EB.Echo} cor=${save.echoColor} class="flutua" /></div></div>
      <section class="mesa chefe-mesa">${troca ? html`<div class="fim-luta"><h2>Fase ${fase + 1} vencida</h2><p class="suave">O escudo dele rachou. Prepare-se.</p></div>`
        : fase === 0 ? html`<${FaseNomes} aoPasso=${aoPasso} aoErro=${aoErro} />` : fase === 1 ? html`<${FaseOrdens} save=${save} aoPasso=${aoPasso} aoErro=${aoErro} />`
        : html`<p class="instrucao">Reescreva a promessa que ele quebrou.</p><${MontarFrase} frase=${p[0].split(' ')} traducao=${p[1]} semente=${p[0]} opcoes=${save.settings} rotulo="Libertar a frase" aoErrar=${(c, t) => aoErro(c + ' de ' + t + ' palavras resistiram. Refaça as outras.')} aoCerto=${() => aoPasso('A frase virou uma ponte. O Guardião não consegue mais apagá-la.', true)} />`}
        <p class="retorno ${texto?.tipo || ''}" aria-live="polite">${!troca && texto?.t}</p></section></main>`;
  }

  Object.assign(EB, { Batalha, Arcade, TelaGuardiao: Guardiao });
})();
