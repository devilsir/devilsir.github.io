import { h, toast } from './dom.js';
import { icone } from './icones.js';
import { marcarPasso } from './tutorial.js';

const numero = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });

export function montarFluxoVinhedo(ui, corpo, rodape, fluxo) {
  const tipo = h('select', { id: 'vinhedo-tipo', onchange: () => fluxo.mudarTipo(tipo.value) },
    ...fluxo.tipos.map(([id, nome]) => h('option', { value: id }, nome)));
  const ajustarAdubacao = () => { fluxo.mudarAdubacao(adubo.value, nivel.value); atualizar(true); };
  const adubo = h('select', { id: 'vinhedo-adubo', onchange: ajustarAdubacao },
    ...fluxo.adubos.map(([id, nome]) => h('option', { value: id }, nome)));
  const nivel = h('select', { id: 'vinhedo-adubacao', onchange: ajustarAdubacao },
    ...fluxo.niveis.map(([id, nome]) => h('option', { value: id }, nome)));
  const manejo = h('p', { class: 'fonte' });
  const dia = h('strong', { id: 'vinhedo-calendario' });
  const ajuda = h('p', { class: 'vinho-ajuda', role: 'status' });
  const selecao = h('fieldset', { class: 'vinhedo-parcelas' }, h('legend', {}, 'Parcelas do vinhedo'));
  const linhas = fluxo.estado().parcelas.map((p, i) => {
    const escolha = h('input', { type: 'radio', name: 'parcela-vinhedo', value: i, onchange: () => atualizar(true) });
    const sanidade = h('span', { class: 'vinhedo-sanidade' });
    const brix = h('strong', { class: 'vinhedo-brix' });
    selecao.append(h('label', { class: 'vinhedo-parcela' },
      escolha,
      h('span', { class: 'vinhedo-identidade' }, h('strong', {}, `Parcela ${i + 1}`), h('span', {}, p.perfil), sanidade),
      brix,
    ));
    return { escolha, sanidade, brix };
  });
  corpo.append(h('div', { class: 'vinho-fluxo' },
    h('label', { class: 'vinho-campo', for: 'vinhedo-tipo' }, 'Estilo do vinho', tipo),
    h('details', { class: 'caderno-det' }, h('summary', {}, 'Adubação das parcelas'),
      h('div', { class: 'caderno-corpo' },
        h('label', { class: 'vinho-campo', for: 'vinhedo-adubo' }, 'Tipo de adubo', adubo),
        h('label', { class: 'vinho-campo', for: 'vinhedo-adubacao' }, 'Nível de adubação', nivel), manejo,
        h('button', { type: 'button', class: 'bt mini', onclick: () => { ui.abaMovel('cena'); fluxo.focarAdubos(); } }, 'Ver adubos em 3D'))),
    h('div', { class: 'vinhedo-calendario' }, icone('clock', 15), dia),
    selecao,
  ));

  const principal = h('button', { type: 'button', class: 'bt destaque vinho-principal', onclick: agir });
  const medirOpcional = h('button', { type: 'button', class: 'bt sutil vinho-principal', onclick: () => {
    if (fluxo.estado().parcelas.every((p) => p.amostra)) abrirRefratometro();
    else coletar();
  } });
  const esperar = h('button', { type: 'button', class: 'bt sutil vinho-principal', onclick: () => {
    if (!fluxo.esperar()) return;
    for (const linha of linhas) linha.escolha.checked = false;
    atualizar(true);
    principal.focus();
  } }, 'Esperar 7 dias');
  rodape.append(ajuda, principal, medirOpcional, esperar);

  let assinatura = '';
  let acao;
  function atualizar(forcar = false) {
    const { parcelas, tipo: estilo, adubacao, dia: atual, limite, colhida, podeDecidir } = fluxo.estado();
    const medidas = parcelas.filter((p) => p.brix != null).length;
    const assinaturaNova = JSON.stringify([parcelas.map((p) => [p.amostra?.id, p.brix]), estilo, atual, colhida, podeDecidir]);
    if (!forcar && assinatura === assinaturaNova) return;
    assinatura = assinaturaNova;
    dia.textContent = `Dia ${atual} de ${limite}`;
    tipo.disabled = fluxo.tipoFixado();
    tipo.value = estilo;
    adubo.disabled = nivel.disabled = tipo.disabled;
    adubo.value = adubacao.adubo;
    nivel.value = adubacao.nivel;
    manejo.textContent = tipo.disabled ? 'O manejo foi definido na primeira coleta.' : 'Escolha antes da primeira coleta. O manejo altera a maturação e a sanidade das uvas na simulação.';
    for (const [i, linha] of linhas.entries()) {
      const p = parcelas[i];
      linha.escolha.hidden = !podeDecidir && colhida == null;
      linha.escolha.disabled = !podeDecidir;
      if (colhida != null) linha.escolha.checked = colhida === i;
      linha.sanidade.textContent = `${Math.round(p.podridao * 100)}% com podridão`;
      linha.brix.textContent = p.brix == null ? '°Brix pendente' : `${numero.format(p.brix)} °Brix`;
      linha.brix.classList.toggle('medido', p.brix != null);
    }
    const faltaColeta = parcelas.some((p) => !p.amostra);
    acao = colhida != null ? 'seguir' : podeDecidir ? 'colher' : faltaColeta ? 'coletar' : 'medir';
    const textos = {
      seguir: ['Parcela colhida. Clique em Ir para recepção.', 'Ir para recepção'],
      colher: [
        atual >= limite ? 'Último dia da safra. Selecione uma parcela e clique em Colher e seguir.' : 'Compare o °Brix e a podridão. Selecione uma parcela e clique em Colher e seguir, ou use Esperar 7 dias para refazer a coleta.',
        'Colher e seguir',
      ],
      coletar: ['Escolha o estilo e, se quiser, a adubação. Depois clique em Coletar as 3 amostras.', 'Coletar as 3 amostras'],
      medir: [`${medidas} de 3 leituras válidas. Clique em Medir °Brix no laboratório e registre a análise de cada amostra.`, 'Medir °Brix no laboratório'],
    };
    ajuda.textContent = textos[acao][0];
    principal.textContent = textos[acao][1];
    principal.disabled = acao === 'colher' && !linhas.some((linha) => linha.escolha.checked);
    marcarPasso(selecao, ui.app.modo === 'guiado' && principal.disabled);
    marcarPasso(principal, ui.app.modo === 'guiado' && !principal.disabled);
    const parcela = linhas.findIndex(linha => linha.escolha.checked);
    const falta = parcelas.findIndex(p => !p.amostra);
    const foco = acao === 'coletar' ? fluxo.parcelas3D?.[falta] : acao === 'colher' && parcela >= 0 ? fluxo.parcelas3D?.[parcela] : null;
    ui.app.motor.destacarGuia(ui.app.modo === 'guiado' ? foco : null);
    medirOpcional.hidden = !podeDecidir || medidas === parcelas.length;
    medirOpcional.textContent = faltaColeta ? textos.coletar[1] : textos.medir[1];
    esperar.hidden = !podeDecidir || atual >= limite;
  }

  function coletar() {
    fluxo.coletar();
    atualizar();
  }

  ui.clicarParcela = indice => {
    if (!linhas[indice]) return;
    if (acao === 'coletar') fluxo.coletar(indice);
    else if (acao === 'colher') linhas[indice].escolha.checked = true;
    atualizar(true);
  };

  function abrirRefratometro() {
    const pendente = fluxo.estado().parcelas.find((p) => p.brix == null);
    return ui.abrirLab('refrat', pendente?.amostra?.id);
  }

  async function agir() {
    if (acao === 'coletar') {
      coletar();
    } else if (acao === 'medir') {
      await abrirRefratometro();
    } else if (acao === 'seguir') {
      await ui.concluir();
    } else {
      const i = linhas.findIndex((linha) => linha.escolha.checked);
      const resumo = fluxo.colher(i);
      if (resumo) {
        await ui.concluir();
        toast(resumo, 5500);
      }
    }
  }
  atualizar();
  ui.vivos.push(atualizar);
}

export function montarFluxoMaturacao(ui, corpo, rodape, fluxo) {
  const instrucao = h('p', { class: 'vinho-ajuda', role: 'status' });
  const bt = h('button', { type: 'button', class: 'bt destaque vinho-principal', disabled: !fluxo.definido() && fluxo.opcoes.length > 0, onclick: () => {
    const escolha = corpo.querySelector('input:checked');
    if (escolha) fluxo.confirmar(Number(escolha.value));
    ui.concluir();
  } }, 'Ir para análise final');
  let selecao;
  const atualizar = () => {
    instrucao.textContent = bt.disabled ? 'Confira o recipiente e escolha a duração, ou selecione Sem espera.' : 'Clique em Ir para análise final para confirmar a escolha.';
    marcarPasso(selecao, ui.app.modo === 'guiado' && bt.disabled);
    marcarPasso(bt, ui.app.modo === 'guiado' && !bt.disabled);
    ui.app.motor.destacarGuia(ui.app.modo === 'guiado' ? fluxo.recipiente3D() : null);
  };
  if (!fluxo.definido() && fluxo.opcoes.length) {
    const opcoes = fluxo.opcoes.map(([meses, rotulo]) => h('label', { class: 'vinho-duracao' },
      h('input', { type: 'radio', name: 'maturacao-duracao', value: meses, onchange: () => { bt.disabled = false; atualizar(); } }), rotulo));
    selecao = h('fieldset', { class: 'vinhedo-parcelas' }, h('legend', {}, 'Tempo em tonel'), ...opcoes);
    corpo.append(h('div', { class: 'vinho-fluxo' },
      h('button', {class:'bt',type:'button',onclick:async () => {
        const { abrirDegustacao } = await import('./degustacao.js');
        abrirDegustacao(ui,fluxo.perfil);
      }}, 'Escolher barril ou inox e comparar aromas'),
      selecao,
    ));
  }
  rodape.append(instrucao, bt);
  atualizar();
  ui.vivos.push(atualizar);
}
