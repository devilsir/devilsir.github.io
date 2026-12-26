// Montador da estação 3D interativa do laboratório químico.
// Compõe bancada, reagentes, tubos de amostras, equipamentos operáveis, controlador Lab3D e câmeras de estação.
import { grupo } from '../render/kit.js';
import { ambiente } from './ambiente.js';
import { Lab3D } from './lab/interacao3d.js';
import { montarBancada } from './lab/bancada.js';
import { montarRefratometro, montarPHmetro, montarBureta, montarDensimetro, montarIodoCO2 } from './lab/instrumentos_basicos.js';
import { montarAcidezVolatil, montarPicnometro, montarABValuer } from './lab/instrumentos_analise.js';
import { montarExpansaoLab } from './lab/expansao_lab.js';
import { montarSegurancaLab } from './lab/seguranca.js';
import { montarGeladeira } from './lab/geladeira.js';
import { ExploracaoLab } from './lab/exploracao.js';

export default async function montarLab({ app, progresso = async () => {} }) {
  const g = grupo('Laboratório');
  const yb = 0.92;
  const lab3d = new Lab3D(app, yb);
  app.lab3d = lab3d;

  const sala = ambiente('lab', { largura: 17.6, prof: 8.4, lab3d });
  const conteudo = grupo('Equipamentos do laboratório');
  g.add(sala,conteudo);
  const geladeira = montarGeladeira(app);
  conteudo.add(montarSegurancaLab(app), geladeira);

  await progresso('Preparando a bancada 3D…');
  const { bancada, estante, pia, atualizarEstoque } = montarBancada(app, yb, lab3d);
  await progresso('Montando os instrumentos de análise…');
  const refrat = montarRefratometro(app, yb, lab3d);
  const ph = montarPHmetro(app, yb, lab3d);
  const bureta = montarBureta(app, yb, lab3d);
  const av = montarAcidezVolatil(app, yb, lab3d);
  await progresso('Montando os instrumentos de análise…');
  const picno = montarPicnometro(app, yb, lab3d);
  const abv = montarABValuer(app, yb, lab3d);
  lab3d.alimentar('ph', ph, () => {
    if (app.inst.ph.ligado) app.inst.ph.executar('ligar');
  });
  lab3d.alimentar('abv', abv, () => {
    if (app.inst.abv.ligado) app.inst.abv.executar('power');
  });
  const dens = montarDensimetro(app, yb, lab3d);
  const { iodo, co2 } = montarIodoCO2(app, yb, lab3d);
  const { expansao, baiaCaps, bancAux, capela, capela2, armario, bancadaEq, alambiqueLab, descarte, gcms, microBench, micro, espectro } = await montarExpansaoLab(app, yb, lab3d, progresso);

  conteudo.add(bancada, refrat, ph, bureta, av, picno, abv, dens, iodo, co2, expansao, lab3d.efeitosGrupo);
  await progresso('Preparando a visualização 3D…');

  const focos = { refrat, ph, bureta, at: bureta, av, picno, abv, dens, iodo, co2, micro, neubauer: micro.userData.partes.camara, espectro, amostras: estante, pia, capela, capela2, armario, vacuo: bancadaEq, gcms, alambique_lab: alambiqueLab, descarte, geladeira };
  const bloqueios = [];
  const explorador = new ExploracaoLab(app,g,bloqueios);
  lab3d.explorador = explorador;
  let equipamentos, chaveEquip;
  const pacotes = {
    vidraria:[bureta,dens], labPh:[ph,refrat.userData.abbemat.grupo], labBalanca:[picno], labMetodos:[av,abv,iodo,co2],
    labFrio:[geladeira],labCapelas:[baiaCaps,capela,capela2],labPreparo:[armario,bancAux,bancadaEq],labOptica:[microBench],labCromato:[gcms],
  };
  const areaExtra = {
    labCapelas:[[5.15,8.45,-3.84,-2.93]],labCromato:[[1.96,4.45,-3.87,-3.13]],labOptica:[[-3.5,-1.18,-3.87,-3.13]],
    labPreparo:[[-8.46,-7.93,-.30,1.73],[7.55,8.61,.09,2.6]],labFrio:[geladeira.userData.bloqueio],
  };
  const estacoes = {at:'vidraria',dens:'vidraria',ph:'labPh',abbemat:'labPh',picno:'labBalanca',av:'labMetodos',abv:'labMetodos',iodo:'labMetodos',co2:'labMetodos',
    capela:'labCapelas',capela2:'labCapelas',geladeira:'labFrio',armario:'labPreparo',vacuo:'labPreparo',alambique_lab:'labPreparo',
    micro:'labOptica',neubauer:'labOptica',espectro:'labOptica',gcms:'labCromato'};
  lab3d.equipDisponivel = id => !equipamentos || !estacoes[id] || !!equipamentos[estacoes[id]];
  const circuitos = {ph:'ph',agitador:'ph',av:'av',balanca:'picno',banho:'picno',abv:'abv',gcms:'gcms',optica:'micro'};
  lab3d.circuitoDisponivel = id => !equipamentos || lab3d.equipDisponivel(circuitos[id] ?? 'vacuo');
  function atualizarEquipamentos(eq) {
    const chave = eq ? Object.keys(pacotes).map(id => Number(!!eq[id])).join('') : 'didatico';
    if (chave === chaveEquip) return false;
    equipamentos = eq;
    chaveEquip = chave;
    atualizarEstoque(eq);
    bloqueios.splice(0,bloqueios.length,[-4.58,4.59,-1.74,-.28],[2.30,4.61,5.74,6.24],[-6.26,-5.35,-1.79,-.88]);
    for (const [id,objetos] of Object.entries(pacotes)) {
      const tem = !eq || !!eq[id];
      for (const obj of objetos) obj.visible = tem;
      if (tem && areaExtra[id]) bloqueios.push(...areaExtra[id]);
    }
    if (eq && !eq.labPh && app.inst?.refrat) app.inst.refrat.modoLeitura = 'optico';
    return true;
  }
  atualizarEquipamentos(null);
  return {
    grupo: g,
    sala, conteudo, atualizarEquipamentos,
    moveisMapa:{geladeira,armario,bancAux,bancadaEq,gcms,microBench},
    maquinas: [],
    pontos: [],
    focos,
    explorador,
    lab3d,
    cameras: lab3d.cameras,
    camera: lab3d.cameras.geral,
    tick: (anim) => lab3d.tick(anim),
    posTick: (anim) => lab3d.posTick(anim),
    ativo: () => false,
  };
}
