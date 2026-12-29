// Liga tudo: guarda o progresso, escolhe a tela e abre os painéis.
(() => {
  'use strict';
  const EB = window.EB;
  const { html, dados: D, regras: R } = EB;
  const { useState, useEffect, useRef, useCallback } = React;
  const sistemaParado = window.matchMedia?.('(prefers-reduced-motion: reduce)');

  function Jogo() {
    const [save, setSave] = useState(R.carregar), [placar, setPlacar] = useState(R.lerPlacar);
    const [opcoesSoltas, setOpcoesSoltas] = useState(R.OPCOES); // opções mexidas antes de existir uma jornada
    const [tela, setTela] = useState({ nome: 'titulo' }), [painel, setPainel] = useState(null), [premio, setPremio] = useState(null), [avisos, setAvisos] = useState([]);
    const [parado, setParado] = useState(!!sistemaParado?.matches), atual = useRef(save), falhou = useRef(false);
    const opcoes = save ? save.settings : opcoesSoltas;

    const avisar = useCallback((texto, icone = 'certo') => {
      const id = Math.random();
      setAvisos(a => [...a.slice(-2), { id, texto, icone }]);
      setTimeout(() => setAvisos(a => a.filter(x => x.id !== id)), 3200);
    }, []);
    // Toda mudança passa por aqui: calcula, guarda no aparelho e avisa o que foi conquistado.
    const mudar = useCallback(fn => {
      const antes = atual.current, novo = typeof fn === 'function' ? fn(antes) : fn;
      if (!novo || novo === antes) return novo;
      atual.current = novo; setSave(novo);
      if (!R.salvar(novo) && !falhou.current) { falhou.current = true; avisar('O navegador não deixou salvar o progresso.', 'cadeado'); }
      if (antes && antes.journeyId === novo.journeyId) {
        for (const id of novo.achievements) if (!antes.achievements.includes(id)) avisar('Conquista: ' + D.emblemas.find(e => e.id === id)?.name, 'medalha');
        if (antes.dailyState.date === novo.dailyState.date) for (const id of novo.dailyState.claimed) if (!antes.dailyState.claimed.includes(id)) { const d = R.DIARIAS.find(x => x.id === id); EB.som.tocar('moeda'); avisar('Missão do dia: ' + d.title + ' (+' + d.coins + ' moedas)', 'moeda'); }
        if (novo.level > antes.level) avisar('Você chegou ao nível ' + novo.level, 'estrela');
        if (novo.islandProgress > antes.islandProgress && novo.islandProgress < 9) avisar(D.ilhas[novo.islandProgress].name + ' entrou na rota', 'mapa');
      }
      return novo;
    }, []);

    useEffect(() => { const f = () => setParado(sistemaParado.matches); sistemaParado?.addEventListener?.('change', f); return () => sistemaParado?.removeEventListener?.('change', f); }, []);
    useEffect(() => { EB.som.volume(opcoes); }, [opcoes.music, opcoes.sfx]);
    useEffect(() => { const f = () => EB.som.iniciar(); window.addEventListener('pointerdown', f); window.addEventListener('keydown', f); return () => { window.removeEventListener('pointerdown', f); window.removeEventListener('keydown', f); }; }, []);
    // O placar acompanha a pontuação da jornada.
    useEffect(() => { if (save?.introComplete) setPlacar(p => R.atualizarPlacar(p, save)); }, [save?.scores, save?.playerName, save?.avatar, save?.appearance, save?.level]);
    // Aparência geral: classes no <html>.
    const reduzida = opcoes.animacao === 'reduzida' || (opcoes.animacao === 'sistema' && parado);
    useEffect(() => { const c = document.documentElement.classList; c.toggle('sem-animacao', reduzida); c.toggle('texto-maior', !!opcoes.largeText); c.toggle('letras-simples', !!opcoes.dyslexiaFont); c.toggle('contraste', !!opcoes.highContrast); }, [reduzida, opcoes.largeText, opcoes.dyslexiaFont, opcoes.highContrast]);
    useEffect(() => { window.scrollTo(0, 0); EB.voz.calar(); }, [tela.nome]);

    const ir = (nome, extra) => { setPainel(null); setTela({ nome, ...extra }); };
    const abrir = p => { EB.som.tocar('pagina'); if (atual.current) mudar(R.comDia); setPainel(p); };
    const emJogo = save && !['titulo', 'criar', 'prologo', 'final'].includes(tela.nome);
    EB.useEsc(() => abrir('diario'), !!emJogo && !painel && !premio);

    const mudarOpcoes = o => (atual.current ? mudar(s => ({ ...s, settings: o })) : setOpcoesSoltas(o));
    const continuar = () => { const s = mudar(R.abrirDia(R.comDia(atual.current))); ir(s.introComplete ? 'mapa' : 'prologo'); };
    // A jornada antiga só é substituída aqui, depois do último passo da criação.
    const comecar = v => { const s = { ...R.novo(), ...v, settings: opcoes }; atual.current = null; mudar(s); ir('prologo'); };
    const comprar = id => { const i = R.item(id), antes = atual.current; if (mudar(s => R.comprar(s, id)) !== antes) { EB.som.tocar('moeda'); avisar('Novo: ' + i.name, 'loja'); } };
    const usar = id => mudar(s => R.usarItem(s, id));
    const naIlha = tela.nome === 'ilha' || tela.volta;
    const voltarIlha = () => ir('ilha', { indice: tela.indice, inicio: tela.inicio });
    const anotar = (id, certo) => mudar(s => R.anotarResposta(s, id, certo));
    const pausado = !!painel || !!premio;

    let corpo;
    if (tela.nome === 'titulo' || !save && tela.nome !== 'criar') corpo = html`<${EB.Titulo} salvo=${save} parado=${reduzida} abrir=${abrir} aoContinuar=${continuar} aoNova=${() => ir('criar')} aoAnimar=${() => { mudarOpcoes({ ...opcoes, animacao: 'completa' }); avisar('Animações ligadas'); }} />`;
    else if (tela.nome === 'criar') corpo = html`<${EB.Criar} salvo=${save} opcoes=${opcoes} aoVoltar=${() => ir('titulo')} aoComecar=${comecar} />`;
    else if (tela.nome === 'prologo') corpo = html`<${EB.Prologo} save=${save} aoFim=${r => { mudar(s => ({ ...s, introComplete: true, inventory: [...s.inventory, { brave: 'Brave Signal Pin', careful: 'Steady Signal Pin', curious: 'Curious Circuit' }[r]] })); ir('ilha', { indice: 0 }); }} />`;
    else if (tela.nome === 'mapa') corpo = html`<${EB.Mapa} save=${save} foco=${tela.foco} abrir=${abrir} aoArcade=${() => ir('arcade')} aoEntrar=${i => ir('ilha', { indice: i })} />`;
    else if (tela.nome === 'ilha') corpo = html`<${EB.Ilha} key=${tela.indice} indice=${tela.indice} inicio=${tela.inicio} save=${save} pausado=${pausado} abrir=${abrir} aoMapa=${() => ir('mapa')}
      aoMissao=${(m, x) => ir('missao', { missao: m, indice: tela.indice, inicio: x, volta: true, n: Date.now() })} aoBatalha=${(m, x) => ir('batalha', { mob: m, indice: tela.indice, inicio: x, volta: true, n: Date.now() })}
      aoResponder=${n => mudar(s => R.responderMorador(s, n))} aoFala=${(onde, quem, t) => mudar(s => R.anotarFala(s, 'dialogue', onde, quem, t))} aoViajar=${i => ir('ilha', { indice: i })} aoGuardiao=${() => ir('guardiao', { indice: tela.indice, inicio: 84, volta: true, n: Date.now() })} />`;
    else if (tela.nome === 'missao') corpo = html`<${EB.Missao} key=${tela.n} missao=${tela.missao} save=${save} aoSair=${voltarIlha} aoAjuda=${(quem, t, soFala) => mudar(s => (soFala ? R.anotarFala(s, 'dialogue', tela.missao.id, quem, t) : R.pedirAjuda(s, tela.missao.id, quem, t)))}
      aoConcluir=${r => { const repetida = atual.current.completedMissions.includes(tela.missao.id); mudar(s => R.concluirMissao(s, tela.missao, r)); voltarIlha(); setPremio({ missao: tela.missao, resultado: r, repetida }); }} />`;
    else if (tela.nome === 'batalha') corpo = html`<${EB.Batalha} key=${tela.n} mob=${tela.mob} save=${save} pausado=${pausado} aoSair=${voltarIlha} aoResposta=${anotar} aoPerder=${() => mudar(s => R.contar(s, { battlesLost: 1 }))}
      aoTonico=${() => mudar(s => ({ ...s, drops: { ...s.drops, 'echo-tonic': Math.max(0, (s.drops['echo-tonic'] || 0) - 1) } }))} aoVencer=${r => { mudar(s => R.vencerCriatura(s, tela.mob, r)); voltarIlha(); }} />`;
    else if (tela.nome === 'arcade') corpo = html`<${EB.Arcade} key=${tela.aba || ''} inicio=${tela.aba} save=${save} pausado=${pausado} abrir=${abrir} aoVoltar=${() => ir('mapa')} aoResposta=${anotar} aoCofre=${(c, p) => mudar(s => R.abrirCofre(s, c, p))} aoJogo=${(j, p, c, r) => mudar(s => R.terminarJogo(s, j, p, c, r))} />`;
    else if (tela.nome === 'guardiao') corpo = html`<${EB.TelaGuardiao} key=${tela.n} save=${save} aoSair=${voltarIlha} aoVencer=${e => { mudar(s => R.vencerGuardiao(s, e)); ir('final'); }} />`;
    else corpo = html`<${EB.Final} save=${save} aoMapa=${() => ir('mapa')} aoRevanche=${() => ir('guardiao', { indice: 8, inicio: 84, volta: true, n: Date.now() })} />`;

    return html`<div class="jogo" onClickCapture=${e => { if (e.target.closest('button') && !e.target.closest('.voz')) EB.som.tocar('clique'); }}>
      <div class="cenario-atual" inert=${pausado}>${corpo}</div>
      ${painel === 'mercado' && save && html`<${EB.Mercado} save=${save} comprar=${comprar} usar=${usar} aoFechar=${() => setPainel(null)} />`}
      ${painel && painel !== 'mercado' && html`<${EB.Menu} aba=${painel} setAba=${setPainel} save=${tela.nome === 'titulo' ? null : save} opcoes=${opcoes} placar=${placar} aoFechar=${() => setPainel(null)} mudar=${v => mudar(s => ({ ...s, ...v }))} usar=${usar} aoOpcoes=${mudarOpcoes}
        aoMapa=${tela.nome !== 'mapa' && (() => ir('mapa', { foco: naIlha ? tela.indice : undefined }))} aoTitulo=${() => ir('titulo')} aoArcade=${aba => ir('arcade', { aba })} />`}
      ${premio && html`<${EB.Recompensa} dados=${premio} opcoes=${opcoes} aoFechar=${() => setPremio(null)} />`}
      <div class="avisos" role="status">${avisos.map(a => html`<p key=${a.id}><${EB.Icone} nome=${a.icone} />${a.texto}</p>`)}</div>
    </div>`;
  }

  ReactDOM.createRoot(document.getElementById('root')).render(html`<${Jogo} />`);
})();
