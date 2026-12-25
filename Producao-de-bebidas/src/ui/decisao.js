// Fluxo de decisão em 5 etapas visuais: previsão → dados → escolha → consequência → justificativa.
import { h, limpar, toast, virgula } from './dom.js';
import { icone } from './icones.js';
import { marcarPasso } from './tutorial.js';

function barraPassos(atual) {
  const etapas = [
    [1, 'Previsão'],
    [2, 'Dados'],
    [3, 'Decisão'],
    [4, 'Resultado'],
    [5, 'Justificativa'],
  ];
  const wrap = h('div', { class: 'dec-steps', 'aria-label': 'Etapas do raciocínio' });
  etapas.forEach(([n, rot], idx) => {
    if (idx) wrap.append(h('span', { class: 'dec-sep', 'aria-hidden': 'true' }));
    const cls = n < atual ? 'feito' : n === atual ? 'atual' : '';
    wrap.append(h('span', { class: `dec-step ${cls}` }, h('i', {}, n < atual ? '✓' : String(n)), rot));
  });
  return wrap;
}

export function abrirDecisao(ui, et) {
  const app = ui.app;
  toast('');
  const d = et.decisao;
  const c = ui.modal(d.pergunta, false, 'Analise seus dados medidos, registre sua decisão e justifique o raciocínio.');
  const reg = { previsao: null, opcao: null, justificativa: null, texto: '' };
  const corpo = h('div');
  const guiado = app.guiaAtivo;
  const destacar = (opcoes, botao, selecionado) => {
    marcarPasso(opcoes, guiado && !selecionado);
    marcarPasso(botao, guiado && selecionado);
  };
  c.append(corpo);

  const passoPrevisao = () => {
    limpar(corpo);
    if (!d.previsao) return passoDados();
    const btProx = h('button', { type: 'button', class: 'bt destaque', disabled: true, onclick: () => passoDados() }, 'Registrar previsão', icone('arrowRight', 15));
    const box = h('div', { class: 'opcoes-dec', role: 'radiogroup' });
    d.previsao.opcoes.forEach((o) => {
      box.append(
        h(
          'label',
          {},
          h('input', {
            type: 'radio',
            name: 'prev',
            value: o,
            onchange: () => { reg.previsao = o; btProx.disabled = false; destacar(box, btProx, true); },
          }),
          h('span', {}, o),
        ),
      );
    });
    corpo.append(
      barraPassos(1),
      h('p', { style: { margin: '0 0 8px' } }, h('strong', {}, 'Antes de olhar o resumo, qual é a sua previsão? '), d.previsao.pergunta),
      box,
      h('div', { style: { display: 'flex', justifyContent: 'flex-end' } }, btProx),
    );
    destacar(box, btProx, false);
    box.querySelector('input')?.focus();
  };

  const passoDados = () => {
    limpar(corpo);
    const btAplicar = h('button', { type: 'button', class: 'bt cobre', disabled: true, onclick: () => aplicar() }, 'Aplicar decisão', icone('arrowRight', 15));
    const box = h('div', { class: 'opcoes-dec', role: 'radiogroup' });
    d.opcoes.forEach((o) => {
      box.append(
        h(
          'label',
          {},
          h('input', {
            type: 'radio',
            name: 'op',
            value: o.id,
            onchange: () => { reg.opcao = o; btAplicar.disabled = false; destacar(box, btAplicar, true); },
          }),
          h('span', {}, o.label),
        ),
      );
    });

    corpo.append(
      barraPassos(3),
      h('strong', { style: { fontSize: '13.5px' } }, 'Seus dados medidos até aqui:'),
      h('div', { class: 'dec-dados-box' }, h('ul', {}, ...d.dados(app).map((t) => h('li', {}, virgula(t))))),
      h('strong', { style: { fontSize: '13.5px' } }, 'Qual decisão você toma para o lote?'),
      box,
      h('div', { style: { display: 'flex', justifyContent: 'flex-end' } }, btAplicar),
    );
    destacar(box, btAplicar, false);
    box.querySelector('input')?.focus();
  };

  const aplicar = () => {
    const r = reg.opcao.aplicar(app) || {};
    limpar(corpo);

    const box = h('div', { class: 'opcoes-dec', role: 'radiogroup' });
    (d.justificativas || []).forEach((j) => {
      box.append(
        h(
          'label',
          {},
          h('input', { type: 'radio', name: 'jus', value: j, onchange: () => (reg.justificativa = j) }),
          h('span', {}, j),
        ),
      );
    });

    const txt = h('textarea', {
      name: 'justificativa-texto',
      rows: 2,
      style: { width: '100%', marginBottom: '12px' },
      'aria-label': 'Justificativa com suas palavras',
      placeholder: 'Com suas palavras (opcional): quais leituras sustentam a decisão?',
    });

    corpo.append(
      barraPassos(5),
      h(
        'div',
        { class: `consequencia ${r.certo === true ? 'certo' : r.certo === false ? 'errado' : ''}` },
        h('div', {}, virgula(r.texto || '—')),
        r.certo === true
          ? h('div', { class: 'veredito' }, '✓ Decisão coerente com os dados medidos.')
          : r.certo === false
            ? h('div', { class: 'veredito' }, '✖ Decisão inconsistente: releia as medições.')
            : '',
      ),
      reg.previsao ? h('p', { class: 'fonte', style: { margin: '6px 0 12px' } }, `Sua previsão inicial: “${reg.previsao}”.`) : '',
      h('strong', { style: { fontSize: '13.5px' } }, 'Escolha uma justificativa e registre a decisão.'),
      box,
      txt,
      h(
        'div',
        { style: { display: 'flex', justifyContent: 'flex-end' } },
        h(
          'button',
          {
            type: 'button',
            class: `bt sucesso${guiado ? ' guia-alvo' : ''}`,
            onclick: () => {
              reg.texto = txt.value;
              const dec = app.decidir({
                ...(et.id?.startsWith('desafio') ? { etapaId: et.id } : {}),
                opcaoId: reg.opcao.id,
                opcaoLabel: reg.opcao.label,
                previsao: reg.previsao,
                justificativa: reg.justificativa,
                justificativaTexto: reg.texto,
                consequencia: r.texto,
                certo: r.certo ?? null,
                aceita: r.aceita !== false,
              });
              ui.fecharModal();
              ui.renderTudo();
              if (r.aceita === false) ui.app.emitir('aviso', { texto: 'Decisão registrada; a etapa continua.' });
              return dec;
            },
          },
          icone('check', 15),
          'Registrar justificativa e concluir',
        ),
      ),
    );
  };

  passoPrevisao();
}
