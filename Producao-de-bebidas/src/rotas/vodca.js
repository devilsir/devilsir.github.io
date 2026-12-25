// ROTA VODCA – recebimento do álcool etílico potável de origem agrícola → diluição → filtração em carvão ativo → padronização → envase.
// Fontes: Aula Vodka e Gin (slides em imagem: álcool base, especificação CE, Decreto 6.871/2009 citado: 36–54 % v/v; açúcar até 2 g/L;
// filtração por carvão ativo para atenuar caracteres da matéria-prima). Relatório 6 (apoio).
import { Celula, PROPS_AGUA } from '../sim/celula.js';
import { round } from '../sim/chem.js';
import { CORES } from '../sim/cores.js';
import { estacaoPadrao, pontoVaso, ponto, ultimo, ultimoValido, linhaDado } from './comum.js';
import { etapaPadronizacao, etapaEnvase } from './etapas.js';
import { avaliarLiberacao } from './cachaca.js';
import { tanque, rotulo } from '../render/kit.js';

const TAMBORES = {
  A: { abv: 96.3, cabecaRel: 0.002, nota: 'certificado: 96,3 % v/v' },
  B: { abv: 93.1, cabecaRel: 0.03, nota: 'certificado: 96 % v/v' },
};

export default {
  id: 'vodca', nome: 'Vodca', prefixo: 'VOD',
  opcoesPadrao: {},
  loteInicial: () => ({ volumeL: 0, cor: CORES.alcool, pH: 6, tempC: 20 }),
  etapas: [
    {
      id: 'recebimento', titulo: 'Recebimento do álcool base', local: 'recebimento', fonte: 'Aula Vodka e Gin img. 2–4 (álcool potável de origem agrícola: grãos, tubérculos, raízes, melaço; cozimento → sacarificação → fermentação → destilação; mínimo 96 % v/v na especificação CE)',
      objetivo: 'Conferir dois tambores de álcool base. Meça o teor por picnometria (Tabela 5.3 vai até 100 %) e aceite só o que atende ao mínimo de 96 % v/v.',
      dica: 'Confira o teor alcoólico e o volume do álcool base recebido.',
      estacao: estacaoPadrao,
      requisitos: [{ ponto: 'tambor-A', ensaio: 'teor alcoólico', descricao: 'Teor válido do tambor A' }, { ponto: 'tambor-B', ensaio: 'teor alcoólico', descricao: 'Teor válido do tambor B' }],
      decisao: {
        pergunta: 'Qual tambor aceitar?',
        previsao: { pergunta: 'Um certificado garante o teor real?', opcoes: ['Não: é preciso conferir', 'Sim, sempre'] },
        dados: (app) => ['A', 'B'].map((k) => `${linhaDado(ultimo(app, `tambor-${k}`, 'teor alcoólico'), `Tambor ${k}`)} · ${TAMBORES[k].nota}`),
        opcoes: ['A', 'B'].map((k) => ({ id: `aceitar-${k}`, label: `Usar o tambor ${k}`, aplicar: (app) => { app.estado.dados.tambor = k; Object.assign(app.lote.props, { ...PROPS_AGUA, abv: TAMBORES[k].abv, cabecaRel: TAMBORES[k].cabecaRel, cor: CORES.alcool, volumeL: 20, brix: 0, o2mgL: 0 }); const m = ultimoValido(app, `tambor-${k}`, 'teor alcoólico'); return { aceita: true, texto: `Tambor ${k}: teor real ${TAMBORES[k].abv} % v/v.`, certo: TAMBORES[k].abv >= 96 && !!m }; } })),
        justificativas: ['O teor medido (válido) atende ao mínimo de 96 %', 'O certificado dizia 96 %', 'Era o mais barato'],
      },
      montar(ctx) {
        const g = ['A', 'B'].map((k, i) => { const t = tanque({ nome: `Tambor ${k}`, raio: 0.35, altura: 0.9, getNivel: () => 0.9, getCor: () => 0xf4f6f8, pernas: false, chave: 'pintura', maquina: `tambor:${k}` }); t.position.set(-1 + i * 2, 0, 0); return t; });
        return {
          extras: g.map((t, i) => ({ obj: t, maquina: { id: `tambor:${'AB'[i]}`, nome: `Tambor ${'AB'[i]} (200 L)`, controles: () => [], leituras: () => [{ label: 'Documento do fornecedor', valor: TAMBORES['AB'[i]].nota, estado: 'info' }] } })),
          placa: { texto: 'Recebimento do álcool base', pos: [0, 2.2, -2.5], w: 3.4, h: 0.7 },
          pontos: ['A', 'B'].map((k) => ponto(`tambor-${k}`, `Álcool do tambor ${k}`, () => ({ ...PROPS_AGUA, abv: TAMBORES[k].abv, cabecaRel: TAMBORES[k].cabecaRel, brix: 0, cor: CORES.alcool, o2mgL: 0, tempC: 20 }), { volumeML: 300, obj: g['AB'.indexOf(k)] })),
          camera: { alvo: { x: 0, y: 0.6, z: 0 }, raio: 4.5, theta: 0.4, phi: 1.1 },
          concluir: () => (ctx.dados.tambor ? { ok: true } : { ok: false, motivo: 'Decida qual tambor usar.' }),
        };
      },
    },
    etapaPadronizacao({
      id: 'diluicao', titulo: 'Diluição do álcool com água', faixa: [36, 54], alvos: [40, 38, 42, 45], pontoAntes: 'alcool-base',
      fonte: 'Aula Vodka e Gin img. 9 (vodca: destilação/retificação; diluída com água até a graduação de engarrafamento); aula prática 1 (C1·V1 = C2·V2)',
      objetivo: 'Diluir o álcool base com água potável até o teor de engarrafamento escolhido, calculando pela diluição com o teor MEDIDO.',
      dica: 'A mistura água-álcool contrai de volume; a picnometria depois da diluição confirma o teor real.',
    }),
    {
      id: 'carvao', titulo: 'Filtração em carvão ativo', local: 'filtração', fonte: 'Aula Vodka e Gin img. 4 e 9 (Decreto 6.871/2009 citado: filtração por carvão ativo para atenuar os caracteres organolépticos da matéria-prima)',
      objetivo: 'Passar a vodca diluída pela coluna de carvão ativo para atenuar odor e sabor da matéria-prima.',
      dica: 'Quanto mais devagar, mais contato com o carvão (relação didática).',
      estacao: estacaoPadrao,
      montar(ctx) {
        const { lote, dados } = ctx;
        const cel = new Celula({ vasos: {
          bruto: { nome: 'Vodca diluída', cap: lote.props.volumeL * 1.2, vol: lote.props.volumeL, props: { ...lote.props } },
          filtrado: { nome: 'Vodca filtrada', cap: lote.props.volumeL * 1.2, vol: 0, props: { ...PROPS_AGUA, tempC: 20 } },
        }, linhas: [{ id: 'C', de: 'bruto', para: 'filtrado', bomba: true, valvulas: 1, vazao: 0.5, vazaoMax: 2, vazaoMin: 0.1, nome: 'Linha de bombeamento (carvão)' }] });
        const col = tanque({ nome: 'Coluna de carvão', raio: 0.18, altura: 1.6, getNivel: () => 0.95, getCor: () => 0x1a1a1a, pernas: true, chave: 'inox', visorNivel: false });
        col.position.set(0, 0, -1);
        return {
          celula: cel, layout: { vasos: { bruto: { x: -1.6, z: 0, raio: 0.45, altura: 1.2 }, filtrado: { x: 1.6, z: 0, raio: 0.45, altura: 1.2 } } },
          extras: [{ obj: col, maquina: { id: 'coluna-carvao', nome: 'Coluna de carvão ativo', controles: () => [], leituras: () => [{ label: 'Painel sensorial do filtrado', valor: cel.vasos.filtrado.vol > 0 ? (cel.vasos.filtrado.props.cabecaRel < 0.004 ? 'neutro' : 'odor de matéria-prima perceptível') : '—', estado: 'info' }] } }],
          pontos: [pontoVaso(cel, 'filtrado', 'vodca-filtrada', 'Vodca filtrada')],
          passo() { const l = cel.linhas.C; if (l.vazaoAtual > 0) { const f = cel.vasos.filtrado; const fator = Math.exp(-1.5 / Math.max(0.1, l.vazao)); f.props.cabecaRel = Math.min(f.props.cabecaRel, cel.vasos.bruto.props.cabecaRel * fator); } },
          camera: { alvo: { x: 0, y: 0.9, z: 0 }, raio: 6.4, theta: 0.3, phi: 1.05 },
          concluir() { if (cel.vasos.bruto.vol > 0.1) return { ok: false, motivo: 'Filtre todo o lote.' }; Object.assign(lote.props, cel.vasos.filtrado.props, { volumeL: cel.vasos.filtrado.vol }); dados.filtrada = true; return { ok: true }; },
        };
      },
    },
    etapaEnvase({
      id: 'envase', titulo: 'Controle final e envase', unidadeL: 0.75,
      fonte: 'Aula Vodka e Gin img. 4 (Decreto 6.871/2009 citado: 36–54 % v/v a 20 °C; açúcar até 2 g/L)',
      objetivo: 'Confirmar o teor alcoólico (36–54 % v/v) e engarrafar.',
      dica: 'Use picnometria ou alcoômetro a 20 °C.',
      pontoId: 'vodca-final', pontoLabel: 'Vodca pronta',
      requisitos: [{ ponto: 'vodca-final', ensaio: 'teor alcoólico', descricao: 'Teor alcoólico válido' }],
      decisao: { pergunta: 'Liberar a vodca?', previsao: { pergunta: 'Diluir 96 % para 40 % aproximadamente…', opcoes: ['Multiplica o volume por ~2,4', 'Divide o volume por 2,4', 'Não muda o volume'] }, dados: (app) => [linhaDado(ultimo(app, 'padronizado', 'teor alcoólico'), 'Após diluição'), linhaDado(ultimo(app, 'vodca-final', 'teor alcoólico'), 'Final')], opcoes: [{ id: 'liberar', label: 'Liberar', aplicar: (app) => avaliarLiberacao(app, [36, 54], 'vodca-final') }, { id: 'reter', label: 'Reter', aplicar: () => ({ aceita: false, texto: 'Retida.', certo: null }) }], justificativas: ['Teor válido na faixa 36–54 %'] },
      liberado: (app) => app.decisoes.some((d) => d.lotId === app.lote.id && d.etapaId === 'envase' && d.aceita),
    }),
  ],
};
