// Painel esquerdo (estação ativa): cabeçalho limpo, máquinas vivas, tempo, coleta e dock fixo de checklist/ações.
import { h, limpar, toast, controle, leituras } from './dom.js';
import { icone } from './icones.js';
import { abrirDecisao } from './decisao.js';
import { fmtH } from '../rotas/comum.js';
import { instrumentosParaEnsaio } from './lab_catalogo.js';
import { montarFluxoVinhedo, montarFluxoMaturacao } from './vinho.js';
import { abrirRotulador } from './rotulador.js';
import { cartaoAgora } from './cartao_agora.js';
import { marcarPasso } from './tutorial.js';
import { passoAtual, objetoDoPasso } from './passos.js';

function estadoMaquina(cs, ls) {
  if (ls.some((l) => l.estado === 'erro')) return 'erro';
  if (ls.some((l) => l.estado === 'alerta')) return 'alerta';
  if (cs.some((c) => (c.tipo === 'toggle' && c.valor) || (c.tipo === 'slider' && Number(c.valor) > (c.min ?? 0) && /fogo|vaz|aque|pot|bomba/i.test(c.label)))) {
    return 'ativo';
  }
  return '';
}

export function renderPainelEstacao(ui) {
  const app = ui.app;
  const est = app.estacao;
  const et = app.etapa;
  limpar(ui.esq);
  ui.vivos = [];
  ui.reqBox = null;
  ui.guiaEstacao = null;
  ui.clicarParcela = null;

  if (!et) {
    ui.esq.append(
      h(
        'div',
        { class: 'painel-corpo' },
        h(
          'div',
          { class: 'cartao', style: { marginTop: '8px' } },
          h('div', { class: 'eyebrow' }, 'Simulador educacional 3D'),
          h('h2', {}, 'Bem-vindo ao Da Terra ao Copo'),
          h('p', { class: 'objetivo' }, 'Escolha uma rota de bebida para acompanhar um lote real do campo ao envase: opere máquinas, colete amostras, analise no laboratório e tome decisões baseadas nos seus dados.'),
          h(
            'div',
            { class: 'acoes' },
            h('button', { class: 'bt destaque', onclick: () => ui.escolherRota() }, icone('compass', 15), 'Escolher rota'),
          ),
        ),
      ),
    );
    return;
  }

  // 1) Cabeçalho fixo da etapa
  const totalEtapas = app.rotaMod?.etapas.length || 1, livre = app.modo === 'livre', revendo = app.revisando;
  const topo = h(
    'div',
    { class: 'painel-topo' },
    h(
      'div',
      { class: 'eyebrow' },
      `${livre ? 'Exploração livre, etapa' : revendo ? 'Revendo a etapa' : 'Etapa'} ${app.etapaIdx + 1} de ${totalEtapas}`,
      et.local ? h('span', { class: 'tag-local' }, et.local) : '',
    ),
    h('h2', {}, et.titulo),
    h('div', { class: 'objetivo' }, et.objetivo),
    et.dica ? h('details', { class: 'etapa-dica' }, h('summary', {}, 'Dica'), h('p', {}, et.dica)) : '',
    livre ? h('div', { class: 'livre-acoes' },
      h('button', { type: 'button', class: 'bt mini destaque', title: 'A etapa se opera sozinha, com legendas', onclick: () => ui.assistir() }, icone('play', 13), 'Assistir'),
      h('button', { type: 'button', class: 'bt mini', 'aria-pressed': String(app.dicasLivre), onclick: () => { app.dicasLivre = !app.dicasLivre; ui.renderTudo(); } }, icone('bulb', 14), 'Passo a passo'),
      h('button', { type: 'button', class: 'bt mini', onclick: () => ui.recomecarEtapa() }, icone('rotate', 13), 'Recomeçar')) : '',
  );

  // 2) Corpo rolável: desafio, máquinas, cálculos, tempo e pontos de coleta
  const corpo = h('div', { class: 'painel-corpo' });
  if (est.spec?.fluxoVinhedo || est.spec?.fluxoMaturacao) {
    ui.reqBox = h('div', { class: 'painel-rodape' });
    const dock = revendo ? h('div') : ui.reqBox;
    if (est.spec.fluxoVinhedo) montarFluxoVinhedo(ui, corpo, dock, est.spec.fluxoVinhedo);
    else montarFluxoMaturacao(ui, corpo, dock, est.spec.fluxoMaturacao);
    if (revendo) ui.reqBox.append(faixaRevisao(ui));
    else if (livre) ui.reqBox.append(navegacaoLivre(ui));
    ui.esq.append(topo, corpo, ui.reqBox);
    return;
  }

  ui.cartaoAgora = null;
  ui.passo = ui.alvoPasso = null;
  ui.etiqueta.definir(null);
  if (app.guiaAtivo) {
    const cartao = ui.cartaoAgora = cartaoAgora(ui);
    let aberta = null, marcado = null;
    ui.guiaEstacao = () => {
      const passo = passoAtual(app);
      cartao.atualizar(passo);
      // Só a máquina do passo atual fica aberta, além das que a pessoa abriu.
      if (passo?.maquina && passo.maquina !== aberta) {
        aberta = passo.maquina;
        for (const det of corpo.querySelectorAll('[data-maq]')) det.open = det.dataset.maq === aberta || ui.maqAberta.has(det.dataset.maq);
        corpo.querySelector(`[data-maq="${CSS.escape(aberta)}"]`)?.scrollIntoView({ block: 'nearest' });
      }
      const linha = passo?.id && corpo.querySelector(`[data-maq="${CSS.escape(passo.maquina)}"] [data-id="${CSS.escape(passo.id)}"]`);
      const alvo = linha || (passo?.ponto && corpo.querySelector(`[data-ponto-id="${CSS.escape(passo.ponto)}"]`)) || (passo?.horas && corpo.querySelector(`[data-tempo-guia="${passo.horas}"]`)) || null;
      if (alvo !== marcado) { marcarPasso(marcado, false); marcarPasso(alvo); marcado = alvo; if (alvo) alvo.scrollIntoView({ block: 'nearest' }); }
      const alvo3d = passo && !passo.espera ? objetoDoPasso(app, passo) : null;
      ui.passo = passo;
      ui.alvoPasso = alvo3d;
      app.motor.destacarGuia(alvo3d);
      ui.etiqueta.definir(passo);
    };
  }

  if (app.desafio) {
    const d = app.desafio;
    corpo.append(
      h(
        'div',
        { class: 'desafio-card' },
        h('strong', {}, icone('award', 16), `Desafio: ${d.titulo}`),
        h('div', { class: 'desafio-txt' }, d.enunciado),
        h(
          'div',
          { class: 'acoes' },
          d.decisao
            ? h('button', { class: 'bt cobre mini', onclick: () => abrirDecisao(ui, { id: `desafio:${d.titulo}`, decisao: d.decisao }) }, icone('scale', 14), d.respondido ? 'Rever resposta' : 'Responder desafio')
            : '',
          d.recoletar
            ? h('button', { class: 'bt mini', onclick: () => { const s = d.recoletar(); app.emitir('amostras'); toast(`${s.id} coletada`); } }, icone('pipette', 14), 'Recoletar homogeneizada')
            : '',
          h('button', { class: 'bt destaque mini', onclick: () => ui.alternarLab() }, icone('flask', 14), 'Laboratório'),
          h('button', { class: 'bt sutil mini', onclick: () => { app.desafio = null; app.modo = 'guiado'; ui.renderTudo(); ui.abrirMenuPrincipal(); } }, 'Sair'),
        ),
      ),
    );
  }

  if (est.maquinas?.length) {
    corpo.append(h('h3', {}, 'Equipamentos e controles', h('span', { class: 'fonte' }, `${est.maquinas.length}`)));
    for (const m of est.maquinas) {
      const aberta = ui.maqAberta.has(m.id) || est.maquinas.length <= 2 && !app.guiaAtivo;
      const det = h('details', { class: 'maq', open: aberta ? true : null, 'data-maq': m.id });
      const dot = h('span', { class: 'maq-dot', 'aria-hidden': 'true' });
      const btFoco = m.obj && h(
        'button',
        {
          type: 'button',
          class: 'maq-foco',
          title: `Aproximar câmera em ${m.nome}`,
          'aria-label': `Aproximar câmera em ${m.nome}`,
          onclick: () => app.motor.focarObjeto(m.obj),
        },
        icone('target', 14),
      );
      const sum = h(
        'summary',
        {
          onclick: () => setTimeout(() => {
            if (det.open) { ui.maqAberta.add(m.id); app.motor.focarObjeto(m.obj); }
            else ui.maqAberta.delete(m.id);
          }),
        },
        dot,
        h('span', { class: 'maq-nome', title: m.nome }, m.nome),
        icone('chevRight', 15, 'maq-chev'),
      );
      const mCorpo = h('div', { class: 'corpo' });
      const ctls = h('div');
      const leit = h('div', { class: 'leit-wrap' });
      mCorpo.append(ctls);
      if (m.rotulador) {
        mCorpo.append(h('button', { type: 'button', class: 'bt mini', onclick: () => abrirRotulador(ui, m.rotulador) }, 'Criar ou editar rótulo'));
      }
      if (m.embalagem) mCorpo.append(h('button',{type:'button',class:'bt mini',onclick:async () => {
        const { abrirDegustacao } = await import('./degustacao.js');
        abrirDegustacao(ui,m.embalagem);
      }},'Escolher garrafa, fechamento e taça'));
      mCorpo.append(leit);
      det.append(sum, mCorpo);
      corpo.append(h('div', { class: `maq-cartao${btFoco ? ' com-foco' : ''}` }, det, btFoco));

      let assinatura = '';
      let mapa = new Map();
      const viva = () => {
        const cs = m.controles();
        const ls = m.leituras();
        const sig = cs.map((c) => c.id).join('|');
        if (sig !== assinatura) {
          assinatura = sig;
          limpar(ctls);
          mapa = new Map();
          for (const c of cs) { const w = controle(c); mapa.set(c.id, w); ctls.append(w.el); }
        } else {
          for (const c of cs) mapa.get(c.id)?.atualizar(c);
        }
        limpar(leit);
        if (ls.length) leit.append(leituras(ls));
        const st = estadoMaquina(cs, ls);
        dot.className = `maq-dot${st ? ` ${st}` : ''}`;
      };
      viva();
      ui.vivos.push(viva);
    }
  }

  if (est.leiturasGerais) {
    const box = h('div', { class: 'cartao' });
    corpo.append(h('h3', {}, 'Cálculos com os seus dados'), box);
    const f = () => limpar(box).append(leituras(est.leiturasGerais()));
    f();
    ui.vivos.push(f);
  }

  if (est.tempo) {
    corpo.append(
      h(
        'div',
        { class: 'tempo-card' },
        h('h3', { style: { marginTop: 0 } }, h('span', { style: { display: 'inline-flex', alignItems: 'center', gap: '6px' } }, icone('clock', 13), est.tempo.titulo)),
        h(
          'div',
          { class: 'tempo-grid' },
          ...est.tempo.botoes.map((hh) => h('button', { class: 'bt mini', 'data-tempo-guia': hh, onclick: () => app.avancarTempo(hh) }, icone('fastForward', 13), `+${fmtH(hh)}`)),
        ),
        h('div', { class: 'fonte', style: { marginTop: '6px' } }, 'Avança somente quando você aciona um botão acima.'),
      ),
    );
  }

  if (est.pontos.length) {
    const SITUACAO = { nova: 'Coletar', igual: 'Já coletada', mudou: 'Coletar de novo', vazio: 'Ainda vazio' };
    const botoes = est.pontos.map((p) => {
      const selo = h('span', { class: 'coleta-badge' });
      const bt = h('button', { type: 'button', class: 'coleta-bt', 'data-ponto-id': p.id, onclick: () => {
        const s = app.coletar(p);
        if (s) toast(s.repetida ? 'Você já tem esta amostra, e o líquido não mudou.' : app.guiaAtivo ? 'Amostra coletada.' : 'Amostra coletada. Meça no laboratório (tecla L).');
        atualizar();
      } }, h('span', { class: 'coleta-bt-esq' }, h('span', { class: 'coleta-bt-ic', 'aria-hidden': 'true' }, icone('pipette', 14)), h('span', {}, p.label)), selo);
      const atualizar = () => {
        const s = app.situacaoDoPonto(p);
        if (bt.dataset.situacao === s) return;
        bt.dataset.situacao = s;
        selo.textContent = SITUACAO[s];
        bt.disabled = s === 'igual' || s === 'vazio';
        bt.title = s === 'igual' ? 'Nada mudou desde a última coleta' : s === 'vazio' ? p.motivoVazio ?? '' : '';
      };
      atualizar();
      ui.vivos.push(atualizar);
      return bt;
    });
    if (app.guiaAtivo) {
      // Na aula, o cartão "Agora" pede a coleta na hora certa; os outros pontos ficam guardados.
      corpo.append(h('details', { class: 'coletas-det', open: ui.coletasAbertas || null, ontoggle: (e) => { if (e.isTrusted) ui.coletasAbertas = e.currentTarget.open; } }, h('summary', {}, 'Coletas (o guia pede quando for a hora)'), h('div', { class: 'coletas-grid' }, ...botoes)));
    } else corpo.append(h('h3', {}, 'Pontos de coleta'), h('div', { class: 'coletas-grid' }, ...botoes));
  }

  // 3) Dock inferior sempre visível: requisitos, decisão e concluir etapa
  ui.reqBox = h('div', { class: 'painel-rodape' });
  ui.esq.append(topo, corpo, ui.reqBox);
  renderRequisitos(ui);
  if (ui.guiaEstacao) ui.vivos.push(ui.guiaEstacao);
}

/** Rodapé do painel: o passo atual na aula, as medições na exploração e o checklist nos desafios. */
export function renderRequisitos(ui) {
  const { app } = ui, et = app.etapa, spec = app.estacao?.spec;
  if (!ui.reqBox || !et || spec?.fluxoVinhedo || spec?.fluxoMaturacao) return;
  limpar(ui.reqBox);
  if (app.revisando) { ui.reqBox.append(faixaRevisao(ui)); return; }
  const rs = app.requisitos(), livre = app.modo === 'livre';
  if (app.guiaAtivo && ui.cartaoAgora) {
    ui.reqBox.append(ui.cartaoAgora.el);
    if (livre) ui.reqBox.append(navegacaoLivre(ui));
    else ui.reqBox.append(h('div', { class: 'agora-pe' },
      rs.length ? h('details', { class: 'agora-medidas' }, h('summary', {}, `Medições: ${rs.filter((r) => r.ok).length} de ${rs.length}`),
        h('ul', { class: 'req' }, ...rs.map((r) => h('li', { class: r.ok ? 'ok' : 'nok' }, h('span', { class: 'req-item-txt' }, r.descricao, h('span', { class: 'vh' }, r.ok ? ' (feita)' : ' (falta)')))))) : h('span', {}),
      h('button', { type: 'button', class: 'elo', onclick: () => ui.recomecarEtapa() }, 'Recomeçar etapa')));
    ui.guiaEstacao?.();
    return;
  }
  if (rs.length) {
    ui.reqBox.append(h('div', { class: 'req-topo' }, h('span', { class: 'req-tit' }, livre ? 'Medições sugeridas' : 'Medições da etapa'),
      h('span', { class: `req-cont${rs.every((r) => r.ok) ? ' ok' : ''}` }, `${rs.filter((r) => r.ok).length} de ${rs.length}`)),
    h('ul', { class: 'req' }, ...rs.map((r) => {
      const [instr] = !r.ok && livre ? instrumentosParaEnsaio(r.ensaio, r.descricao) : [];
      return h('li', { class: r.ok ? 'ok' : 'nok' },
        h('span', { class: 'req-item-txt' }, r.descricao, r.detalhe && !r.ok ? `: ${r.detalhe}` : '', h('span', { class: 'vh' }, r.ok ? ' (feita)' : ' (falta)')),
        livre && !r.ok && r.ponto && r.ensaio ? h('button', { type: 'button', class: 'req-lab-link', title: 'Coleta e lê sem abrir o laboratório', onclick: () => ui.medirAgora(r) }, 'Medir já') : '',
        instr ? h('button', { type: 'button', class: 'req-lab-link', onclick: () => ui.abrirLab(instr) }, 'Lab') : '');
    })));
  }
  if (livre) { ui.reqBox.append(navegacaoLivre(ui)); return; }

  const pronto = rs.every((r) => r.ok), decidida = !et.decisao || app.decisoes.some((d) => d.lotId === app.lote.id && d.etapaId === et.id && d.aceita);
  const ultima = app.etapaIdx === app.rotaMod.etapas.length - 1;
  ui.reqBox.append(h('div', { class: 'acoes-dock' },
    et.decisao ? h('button', { type: 'button', class: `bt ${decidida ? '' : 'cobre'}`, disabled: !pronto, title: pronto ? '' : 'Complete as medições antes de decidir', onclick: () => abrirDecisao(ui, et) }, icone('scale', 15), decidida ? 'Rever decisão' : 'Decidir') : '',
    h('button', { type: 'button', class: `bt ${pronto && decidida ? 'sucesso' : ''}`, onclick: () => ui.concluir() }, ultima ? 'Concluir a rota' : 'Próxima etapa', icone(ultima ? 'flag' : 'arrowRight', 15))));
}

function faixaRevisao(ui) {
  const { app } = ui, volta = app.etapaPendente, titulo = app.rotaMod.etapas[volta].titulo;
  return h('section', { class: 'agora', 'aria-label': 'Revisão' }, h('p', { class: 'agora-rotulo' }, 'Etapa já concluída'),
    h('p', { class: 'agora-texto' }, 'Opere à vontade: nada aqui muda o seu lote.'),
    h('div', { class: 'agora-acoes' }, h('button', { type: 'button', class: 'bt destaque', onclick: () => app.irEtapa(volta) }, icone('arrowRight', 15), `Voltar para ${titulo}`),
      h('button', { type: 'button', class: 'elo', onclick: () => ui.recomecarEtapa() }, 'Refazer a partir daqui')));
}

function navegacaoLivre(ui) {
  const { app } = ui, i = app.etapaIdx, et = app.etapa, { etapas } = app.rotaMod;
  return h('nav', { class: 'livre-nav', 'aria-label': 'Etapas vizinhas' },
    h('button', { type: 'button', class: 'bt', disabled: i === 0, title: etapas[i - 1]?.titulo ?? '', onclick: () => app.irEtapa(i - 1) }, icone('arrowLeft', 15), 'Anterior'),
    et.decisao ? h('button', { type: 'button', class: 'bt', onclick: () => abrirDecisao(ui, et) }, icone('scale', 15), 'Decidir') : '',
    h('button', { type: 'button', class: 'bt', title: etapas[i + 1]?.titulo ?? '', onclick: () => ui.concluir() }, i === etapas.length - 1 ? 'Concluir' : 'Próxima', icone('arrowRight', 15)));
}
