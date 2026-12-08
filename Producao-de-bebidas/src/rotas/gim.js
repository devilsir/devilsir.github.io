// ROTA GIM – zimbro e botânicos → receita e infusão no álcool base → redestilação em coluna (cesto de botânicos) → padronização → envase.
// Fontes: Aula Vodka e Gin (img. 5–7: Juniperus communis; img. 17: 10 L álcool base, 100 g de zimbro, 4,5 g de especiarias, infusão 48 h;
// img. 18: X zimbro, X/2 coentro, X/10 botânicos médios, X/100 botânicos fortes; img. 14: retificação em coluna com refluxo e deflegmador;
// Decreto 6.871/2009 citado: 35–54 % v/v, açúcar até 15 g/L). Relatório 6 (apoio: 33–54 %; leituras 78 → 68 → 58 °GL; 70–90 °C na coluna).
import { Celula, PROPS_AGUA } from '../sim/celula.js';
import { round, clamp } from '../sim/chem.js';
import { CORES } from '../sim/cores.js';
import { estacaoPadrao, pontoVaso, ponto, dosagem, ultimo, ultimoValido, linhaDado } from './comum.js';
import { etapaAlambique, etapaPadronizacao, etapaEnvase } from './etapas.js';
import { avaliarLiberacao } from './cachaca.js';
import { zimbral } from '../estacoes/campo.js';

export default {
  id: 'gim', nome: 'Gim', prefixo: 'GIM',
  opcoesPadrao: {},
  loteInicial: () => ({ volumeL: 0, cor: CORES.alcool, pH: 6, tempC: 20 }),
  etapas: [
    {
      id: 'zimbro', titulo: 'Zimbro e botânicos', local: 'campo', fonte: 'Aula Vodka e Gin img. 5–7 (Juniperus communis: arbusto da família Cupressaceae; bagas esféricas de 5–9 mm; o sabor do zimbro deve preponderar)',
      objetivo: 'Colher as bagas maduras do zimbro (o botânico obrigatório) e receber os demais botânicos.',
      dica: 'As bagas maduras têm coloração azul-escura.',
      estacao: estacaoPadrao,
      montar(ctx) {
        const { app, dados } = ctx;
        const st = (dados.zimbro ||= { colhido: false });
        const ob = zimbral({ getColhido: () => st.colhido });
        return {
          ambiente: 'campo',
          extras: [{ obj: ob, maquina: { id: 'zimbro', nome: 'Arbustos de zimbro', controles: () => [{ id: 'colher', tipo: 'botao', label: 'Colher bagas maduras (azul-escuras)', enabled: !st.colhido, motivo: 'Já colhidas.', acao: () => { st.colhido = true; dados.zimbroG = 400; app.registrar('400 g de bagas de zimbro colhidas e secas'); } }], leituras: () => [] } }],
          camera: { alvo: { x: 0, y: 1, z: 0 }, raio: 9, theta: 0.3, phi: 1.1 },
          concluir: () => (st.colhido ? { ok: true } : { ok: false, motivo: 'Colha o zimbro.' }),
        };
      },
    },
    {
      id: 'infusao', titulo: 'Receita e infusão', local: 'destilaria', fonte: 'Aula Vodka e Gin img. 17–18',
      objetivo: 'Montar a receita: 10 L de álcool base, X g de zimbro, X/2 de coentro, X/10 de botânicos médios (pimenta-rosa, baunilha, canela) e X/100 de botânicos fortes (casca de limão, laranja). Deixar em infusão por 48 h.',
      dica: 'Para 100 g de zimbro, use 50 g de coentro, 10 g de médios e 1 g de fortes. O teor da infusão entra no cálculo da redestilação.',
      estacao: estacaoPadrao,
      requisitos: [{ ponto: 'infusao', ensaio: 'teor alcoólico', descricao: 'Teor alcoólico válido da infusão' }],
      decisao: {
        pergunta: 'A receita respeita a regra X, X/2, X/10, X/100?',
        previsao: { pergunta: 'Se os botânicos fortes passarem de X/100, o gim tende a…', opcoes: ['Perder a preponderância do zimbro', 'Ficar igual', 'Ficar sem aroma'] },
        dados: (app) => [`Botânicos: ${Object.entries(app.estado.dados.receita || {}).map(([k, v]) => `${k} ${v} g`).join(' · ')}`, `Horas de infusão: ${round(app.estado.dados.infH ?? 0, 0)}`, linhaDado(ultimo(app, 'infusao', 'teor alcoólico'))],
        opcoes: [{ id: 'ok', label: 'Receita conforme: seguir para a redestilação', aplicar: (app) => avaliarReceita(app) }, { id: 'refazer', label: 'Rever a receita', aplicar: () => ({ aceita: false, texto: 'Ajuste as quantidades.', certo: null }) }],
        justificativas: ['As proporções seguem X, X/2, X/10, X/100 com o zimbro preponderante', 'Coloquei mais especiarias para dar sabor', 'Não conferi'],
      },
      montar(ctx) {
        const { app, lote, dados } = ctx;
        const r = (dados.receita ||= {});
        dados.infH ??= 0;
        const add = (k) => (v, q) => { r[k] = (r[k] ?? 0) + q; v.props.extratoBotanico = (v.props.extratoBotanico ?? 0) + q; v.props.cor = CORES.infusaoGin; app.registrar(`${k}: ${q} g`); };
        const cel = new Celula({ vasos: { inf: { nome: 'Tanque de infusão (álcool base 10 L)', cap: 14, vol: 10, props: { ...PROPS_AGUA, abv: 37, brix: 0.3, cor: CORES.alcool, o2mgL: 0, tempC: 20 }, agitador: true, extra: { dosagens: [
          dosagem({ id: 'zimbro', label: 'Zimbro (X)', unidade: 'g', min: 0, max: 400, passo: 1, inicial: 100, aplicar: add('zimbro') }),
          dosagem({ id: 'coentro', label: 'Coentro (X/2)', unidade: 'g', min: 0, max: 200, passo: 1, inicial: 50, aplicar: add('coentro') }),
          dosagem({ id: 'medios', label: 'Botânicos médios (X/10)', unidade: 'g', min: 0, max: 50, passo: 0.5, inicial: 10, aplicar: add('médios') }),
          dosagem({ id: 'fortes', label: 'Botânicos fortes (X/100)', unidade: 'g', min: 0, max: 20, passo: 0.1, inicial: 1, aplicar: add('fortes') }),
        ] } } }, linhas: [] });
        return {
          celula: cel, layout: { vasos: { inf: { x: 0, z: 0, raio: 0.35, altura: 0.8 } } },
          pontos: [pontoVaso(cel, 'inf', 'infusao', 'Infusão de botânicos')],
          tempo: { titulo: 'Infusão', botoes: [12, 24] },
          avancar(h) { dados.infH += h; },
          leiturasGerais: () => [{ label: 'Horas de infusão', valor: round(dados.infH, 0), estado: dados.infH >= 48 ? 'ok' : 'info' }],
          camera: { alvo: { x: 0, y: 0.6, z: 0 }, raio: 3, theta: 0.5, phi: 1.1 },
          concluir() { if (dados.infH < 48) return { ok: false, motivo: 'Infusão de 48 h.' }; if (!r.zimbro) return { ok: false, motivo: 'Sem zimbro não é gim.' }; dados.cestoG = Object.values(r).reduce((a, b) => a + b, 0); Object.assign(lote.props, cel.vasos.inf.props, { volumeL: cel.vasos.inf.vol }); return { ok: true }; },
        };
      },
    },
    etapaAlambique({
      id: 'redestilacao', titulo: 'Redestilação em coluna', glAlvo: 70, coluna: { pratos: 4, cesto: true },
      fonte: 'Aula Vodka e Gin img. 13–14 (retificação em coluna: refluxo, deflegmador, sensores de temperatura, vazão de água); relatório 6 (apoio: 70–90 °C; 78 → 68 → 58 °GL)',
      objetivo: 'Redestilar a infusão na coluna (refluxo no deflegmador) acompanhando temperatura do topo e teor na saída; separar cabeça, coração e cauda. O volume esperado usa 70 °GL como teor médio do destilado; depois dilui-se a 40 %.',
      dica: 'Meça a carga da caldeira antes de acender (o volume esperado usa esse teor). O teor da saída cai ao longo da destilação.',
      requisitos: [{ ponto: 'fracao-coracao', ensaio: 'teor alcoólico', descricao: 'Teor alcoólico válido do coração' }],
      decisao: { pergunta: 'Destino das frações', previsao: { pergunta: 'Ao longo da redestilação, o teor na saída…', opcoes: ['Cai', 'Sobe', 'Fica constante'] }, dados: (app) => ['cabeca', 'coracao', 'cauda'].map((k) => linhaDado(ultimo(app, `fracao-${k}`, 'teor alcoólico'), k)), opcoes: [{ id: 'coracao', label: 'Coração segue para padronização', aplicar: () => ({ aceita: true, texto: 'Coração separado.', certo: true }) }], justificativas: ['Separar cabeça e cauda'] },
    }),
    etapaPadronizacao({
      id: 'padronizacao', titulo: 'Padronização do teor', faixa: [35, 54], notaFaixa: 'faixa usada no simulador', alvos: [40, 37.5, 42, 45], pontoAntes: 'gim-coracao', acucarMaxGL: 15,
      fonte: 'Aula Vodka e Gin img. 5 (Decreto 6.871/2009 citado: 35–54 % v/v; açúcar até 15 g/L); relatório 6 (apoio: gim final 40 °GL)',
      objetivo: 'Diluir o coração ao teor de engarrafamento (ex.: 40 % v/v) pelo teor medido.',
      dica: 'Meça o teor antes de calcular a diluição.',
    }),
    etapaEnvase({
      id: 'envase', titulo: 'Controle final e envase', unidadeL: 0.75,
      fonte: 'Aula Vodka e Gin img. 5', pontoId: 'gim-final', pontoLabel: 'Gim pronto',
      objetivo: 'Confirmar o teor e engarrafar.', dica: 'Picnometria ou alcoômetro a 20 °C.',
      requisitos: [{ ponto: 'gim-final', ensaio: 'teor alcoólico', descricao: 'Teor alcoólico válido' }],
      decisao: { pergunta: 'Liberar o gim?', previsao: { pergunta: 'O teor final deve ficar entre…', opcoes: ['35 e 54 % v/v', '10 e 20 % v/v', '60 e 80 % v/v'] }, dados: (app) => [linhaDado(ultimo(app, 'gim-final', 'teor alcoólico'))], opcoes: [{ id: 'liberar', label: 'Liberar', aplicar: (app) => avaliarLiberacao(app, [35, 54], 'gim-final') }, { id: 'reter', label: 'Reter', aplicar: () => ({ aceita: false, texto: 'Retido.', certo: null }) }], justificativas: ['Teor válido na faixa citada'] },
      liberado: (app) => app.decisoes.some((d) => d.lotId === app.lote.id && d.etapaId === 'envase' && d.aceita),
    }),
  ],
};

function avaliarReceita(app) {
  const r = app.estado.dados.receita || {};
  const X = r.zimbro ?? 0;
  const perto = (v, alvo) => Math.abs((v ?? 0) - alvo) <= Math.max(0.15 * alvo, 0.2);
  const ok = X > 0 && perto(r.coentro, X / 2) && perto(r['médios'], X / 10) && perto(r.fortes, X / 100) && (app.estado.dados.infH ?? 0) >= 48;
  return { aceita: true, texto: `X = ${X} g → esperado: coentro ${X / 2} g, médios ${X / 10} g, fortes ${X / 100} g. Usado: ${r.coentro ?? 0} / ${r['médios'] ?? 0} / ${r.fortes ?? 0} g.`, certo: ok };
}
