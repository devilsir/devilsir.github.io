// Montador genérico de estação: ambiente + célula de processo + máquinas extras definidas pela etapa.
import { grupo } from '../render/kit.js';
import { ambiente, placa } from './ambiente.js';
import { montarCelula } from './celula3d.js';
import { FUNDO_SALAO, sombrasDeContato } from './salao_producao.js';

export function celulaAtiva(cel) {
  if (!cel) return false;
  for (const l of Object.values(cel.linhas)) if (l.bombaLigada || l.vazaoAtual > 0) return true;
  for (const v of Object.values(cel.vasos)) if (v.aquecendo || v.resfriando || v.agitando) return true;
  return false;
}

export default async function montarEstacao(ctx, et) {
  const s = await et.montar(ctx);
  const g = grupo(`estação:${et.id}`);
  g.add(ambiente(s.ambiente || 'fabrica', { ...s.ambienteOpts, integrado:ctx.mapa }));
  const maquinas = [];
  if (s.celula) {
    const c = montarCelula(s.celula, s.layout || { vasos: {} }, { app: ctx.app, corDe: s.corDe });
    g.add(c.grupo);
    maquinas.push(...c.maquinas);
    s.objsCelula = c.objs;
  }
  for (const e of s.extras || []) {
    if (e.obj) g.add(e.obj);
    if (e.maquina) maquinas.push({ obj: e.obj || g, ...e.maquina });
  }
  if (s.placa) { const p = placa(s.placa.texto, s.placa); p.position.set(...(s.placa.pos || [0, 2.4, -3])); g.add(p); }
  s.aposMontar?.(g);
  const interno = s.ambiente !== 'campo' && !ctx.mapa;
  if (interno) g.add(sombrasDeContato(maquinas));
  return {
    fundo: interno ? FUNDO_SALAO : null,
    campo: !interno && !ctx.mapa,
    grupo: g,
    maquinas,
    pontos: s.pontos || [],
    camera: s.camera || { alvo: { x: 0, y: 1, z: 0 }, raio: 9, theta: 0.5, phi: 1.05 },
    tempo: s.tempo || null,
    info: s.info || null,
    passo: (dtMin) => { s.celula?.passo(dtMin); s.passo?.(dtMin); },
    ativo: () => !!(s.ativo?.() || celulaAtiva(s.celula)),
    avancar: s.avancar,
    concluir: s.concluir,
    cada: s.cada,
    leiturasGerais: s.leiturasGerais,
    dispose: s.dispose,
    celula: s.celula,
    spec: s,
  };
}
