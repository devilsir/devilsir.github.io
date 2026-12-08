// Painel esquerdo (estação ativa): cabeçalho limpo, máquinas vivas, tempo, coleta e dock fixo de checklist/ações.
import { h, limpar, toast, controle, leituras } from './dom.js';
import { icone } from './icones.js';
import { abrirDecisao } from './decisao.js';
import { fmtH } from '../rotas/comum.js';
import { instrumentosParaEnsaio } from './lab_catalogo.js';
import { montarFluxoVinhedo, montarFluxoMaturacao } from './vinho.js';
import { abrirRotulador } from './rotulador.js';
import { painelProximoPasso } from './tutorial.js';
import { proximoPassoVinho } from './tutorial_vinho.js';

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
  const totalEtapas = app.rotaMod?.etapas.length || 1;
  const topo = h(
    'div',
    { class: 'painel-topo' },
    h(
      'div',
      { class: 'eyebrow' },
      `Etapa ${app.etapaIdx + 1} de ${totalEtapas}`,
      et.local ? h('span', { class: 'tag-local' }, et.local) : '',
    ),
    h('h2', {}, et.titulo),
    h('div', { class: 'objetivo' }, et.objetivo),
    app.modo === 'guiado' && et.dica
      ? h('div', { class: 'dica' }, icone('bulb', 16), h('span', {}, et.dica))
      : '',
  );

  // 2) Corpo rolável: desafio, máquinas, cálculos, tempo e pontos de coleta
  const corpo = h('div', { class: 'painel-corpo' });
  if (est.spec?.fluxoVinhedo || est.spec?.fluxoMaturacao) {
    ui.reqBox = h('div', { class: 'painel-rodape' });
    if (est.spec.fluxoVinhedo) montarFluxoVinhedo(ui, corpo, ui.reqBox, est.spec.fluxoVinhedo);
    else montarFluxoMaturacao(ui, corpo, ui.reqBox, est.spec.fluxoMaturacao);
    ui.esq.append(topo, corpo, ui.reqBox);
    return;
  }

  if (app.modo === 'guiado') {
    const painel = painelProximoPasso();
    const pecasPorMaquina = new WeakMap();
    topo.append(painel.el);
    ui.guiaEstacao = () => {
      const reqs = app.requisitos();
      const pendente = reqs.find(r => !r.ok);
      const decisaoFeita = !et.decisao || app.decisoes.some(d => d.lotId === app.lote.id && d.etapaId === et.id && d.aceita);
      const passo = app.rotaMod.id === 'vinho' ? proximoPassoVinho(app, reqs, decisaoFeita)
        : pendente ? { texto: `Complete o requisito ${pendente.descricao}.`, requisito: reqs.indexOf(pendente) }
          : !decisaoFeita ? { texto: 'Clique em Decidir, escolha uma opção e registre sua justificativa.', decisao: true }
            : { texto: 'Opere os controles da etapa conforme a instrução. Quando terminar, clique para avançar.', proxima: true };
      let alvo;
      let instrucao = passo.texto;
      if (passo.maquina) {
        const maq = corpo.querySelector(`[data-maq="${CSS.escape(passo.maquina)}"]`);
        if (maq?.open) {
          const linha = maq.querySelector(`[data-id="${CSS.escape(passo.id)}"]`);
          alvo = linha?.querySelector('input:not(:disabled), select:not(:disabled)') ? linha : linha?.querySelector('button:not(:disabled)');
        } else if (maq) {
          alvo = maq.querySelector('summary');
          const nome = est.maquinas.find(m => m.id === passo.maquina)?.nome;
          if (nome) instrucao = `Abra ${nome} para ver o controle. ${instrucao}`;
        }
      } else if (passo.ponto) alvo = corpo.querySelector(`[data-ponto-id="${CSS.escape(passo.ponto)}"]`);
      else if (passo.horas) alvo = corpo.querySelector(`[data-tempo-guia="${passo.horas}"]`);
      else if (passo.instr) alvo = ui.reqBox.querySelector('[data-guia-lab]');
      else if (passo.decisao) alvo = ui.reqBox.querySelector('[data-guia-decisao]');
      else if (passo.proxima) alvo = ui.reqBox.querySelector('[data-guia-proxima]');
      else if (passo.requisito != null) alvo = ui.reqBox.querySelector(`[data-guia-requisito="${passo.requisito}"] .req-lab-link`);
      const atalho = ui.reqBox.querySelector('[data-guia-lab]');
      if (atalho) {
        atalho.hidden = !passo.instr;
        if (passo.instr) atalho.onclick = () => ui.abrirLab(passo.instr, passo.amostra);
      }
      const maquina = est.maquinas.find(m => m.id === passo.maquina);
      const idPonto = passo.ponto ?? reqs[passo.requisito]?.ponto;
      const ponto = est.pontos.find(p => p.id === idPonto);
      let objeto = maquina?.obj ?? (ponto?.vasoId ? est.spec?.objsCelula?.[ponto.vasoId] : ponto?.obj);
      if (maquina?.obj && passo.id) {
        let pecas = pecasPorMaquina.get(maquina.obj);
        if (!pecas) {
          pecas = new Map();
          maquina.obj.traverse(obj => {
            const info = obj.userData.controle3D;
            if (info?.maquina === maquina.id) pecas.set(info.controle,obj);
          });
          pecasPorMaquina.set(maquina.obj,pecas);
        }
        objeto = pecas.get(passo.id) ?? objeto;
      }
      if (!objeto && app.rotaMod.id !== 'vinho' && pendente) objeto = est.maquinas.find(m => m.obj)?.obj;
      app.motor.destacarGuia(objeto ?? null);
      painel.atualizar(instrucao, alvo, objeto ? () => {
        app.motor.destacarGuia(objeto,{forcar:true});
        ui.abaMovel('cena');
      } : null);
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
          h('button', { class: 'bt sutil mini', onclick: () => { app.desafio = null; app.modo = 'guiado'; ui.mudarModo('guiado'); } }, 'Sair'),
        ),
      ),
    );
  }

  if (est.maquinas?.length) {
    corpo.append(h('h3', {}, 'Equipamentos e controles', h('span', { class: 'fonte' }, `${est.maquinas.length}`)));
    for (const m of est.maquinas) {
      const aberta = ui.maqAberta.has(m.id) || est.maquinas.length <= 2;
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
    const grid = h('div', { class: 'coletas-grid' });
    for (const p of est.pontos) {
      const nCol = app.lote ? app.amostras.filter((a) => a.lotId.startsWith(app.lote.id) && a.ponto === p.id).length : 0;
      grid.append(
        h(
          'button',
          {
            type: 'button',
            class: 'coleta-bt',
            'data-ponto-id': p.id,
            onclick: () => {
              const s = app.coletar(p);
              if (s) toast(`${s.id} coletada (${p.label}). Abra o Laboratório (L) para analisar.`);
            },
          },
          h(
            'span',
            { class: 'coleta-bt-esq' },
            h('span', { class: 'coleta-bt-ic', 'aria-hidden': 'true' }, icone('pipette', 14)),
            h('span', {}, p.label),
          ),
          h('span', { class: `coleta-badge${nCol === 0 ? ' novo' : ''}` }, nCol > 0 ? `${nCol} coleta${nCol > 1 ? 's' : ''}` : 'Coletar'),
        ),
      );
    }
    corpo.append(h('h3', {}, 'Pontos de coleta', h('span', { class: 'fonte' }, 'gera amostra para o Lab')), grid);
  }

  // 3) Dock inferior sempre visível: requisitos, decisão e concluir etapa
  ui.reqBox = h('div', { class: 'painel-rodape' });
  ui.esq.append(topo, corpo, ui.reqBox);
  renderRequisitos(ui);
  if (ui.guiaEstacao) ui.vivos.push(ui.guiaEstacao);
}

export function renderRequisitos(ui) {
  if (!ui.reqBox || !ui.app.etapa) return;
  if (ui.app.estacao?.spec?.fluxoVinhedo || ui.app.estacao?.spec?.fluxoMaturacao) return;
  const app = ui.app;
  const et = app.etapa;
  const rs = app.requisitos();
  limpar(ui.reqBox);

  const cumpridos = rs.filter((r) => r.ok).length;
  const todosReqOk = rs.every((r) => r.ok);
  const decisaoFeita = et.decisao ? !!app.decisoes.find((d) => d.lotId === app.lote.id && d.etapaId === et.id && d.aceita) : true;
  const prontaAvancar = (todosReqOk || app.modo === 'livre') && decisaoFeita;

  ui.reqBox.append(
    h(
      'div',
      { class: 'req-topo' },
      h('span', { class: 'req-tit' }, icone('checkCircle', 13), 'Checklist da etapa'),
      rs.length
        ? h('span', { class: `req-cont${todosReqOk ? ' ok' : ''}` }, todosReqOk ? 'Tudo medido ✓' : `${cumpridos}/${rs.length}`)
        : h('span', { class: 'req-cont ok' }, 'Livre'),
    ),
  );

  if (rs.length) {
    ui.reqBox.append(
      h(
        'ul',
        { class: 'req' },
        ...rs.map((r, i) => {
          const insts = !r.ok && app.modo !== 'desafio' ? instrumentosParaEnsaio(r.ensaio, r.descricao) : [];
          return h(
            'li',
            { class: r.ok ? 'ok' : 'nok', 'data-guia-requisito': i },
            h(
              'span',
              { class: 'req-item-txt' },
              r.descricao,
              r.detalhe && !r.ok ? ` — ${r.detalhe}` : '',
              h('span', { class: 'vh' }, r.ok ? ' (cumprido)' : ' (pendente)'),
            ),
            insts.length
              ? h('button', {
                type: 'button',
                class: 'req-lab-link',
                title: 'Abrir instrumento no laboratório',
                onclick: () => ui.abrirLab(insts[0]),
              }, 'Lab ›')
              : '',
          );
        }),
      ),
    );
  } else {
    ui.reqBox.append(h('div', { class: 'fonte', style: { marginBottom: '8px' } }, 'Sem ensaio obrigatório nesta etapa.'));
  }

  const acoes = h('div', { class: 'acoes-dock' });
  if (app.modo === 'guiado' && app.rotaMod.id === 'vinho') {
    acoes.append(h('button', { type: 'button', class: 'bt', 'data-guia-lab': '', hidden: true }, 'Abrir análise guiada'));
  }
  if (et.decisao) {
    const okReq = todosReqOk || app.modo === 'livre';
    acoes.append(
      h(
        'button',
        {
          class: `bt ${decisaoFeita ? '' : okReq ? 'cobre' : 'destaque'}`,
          'data-guia-decisao': '',
          disabled: !okReq || null,
          title: okReq ? 'Abrir painel de decisão da etapa' : 'Complete os dados exigidos antes de decidir',
          onclick: () => abrirDecisao(ui, et),
        },
        icone('scale', 15),
        decisaoFeita ? 'Rever decisão' : 'Decidir',
      ),
    );
  }

  const ultima = app.etapaIdx === app.rotaMod.etapas.length - 1;
  acoes.append(
    h(
      'button',
      {
        class: `bt ${prontaAvancar ? 'sucesso' : 'destaque'}`,
        'data-guia-proxima': '',
        onclick: () => ui.concluir(),
      },
      ultima ? icone('flag', 15) : '',
      ultima ? 'Concluir rota' : 'Próxima etapa',
      !ultima ? icone('arrowRight', 15) : '',
    ),
  );
  ui.reqBox.append(acoes);
  ui.guiaEstacao?.();
}
