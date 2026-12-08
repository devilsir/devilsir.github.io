import { h, limpar, toast } from './dom.js';
import { previa3D } from './previa_3d.js';
import { mostruarioVinho } from '../estacoes/vinho_apresentacao.js';
import { ESCOLHAS_VINHO, perfilVinho } from '../sim/vinho_perfis.js';
import { ESTILOS_VINICOLA } from '../sim/vinicola.js';

let previa;
let modelo;
let seq = 0;

export function painelVinho({ ler, salvar, estilo = 'tinto', jogo = false, campos = ['barril','garrafa','fecho','taca','rotulo'], tituloBotao, marca }) {
  const perfil = perfilVinho(ler());
  const prefixo = `vinho-perfil-${++seq}`;
  const rotulos = { barril:'Recipiente', garrafa:'Garrafa', fecho:'Fechamento', taca:'Taça',rotulo:'Rótulo' };
  const notas = h('div',{class:'vinho-notas'});
  const termometro = h('input',{id:`${prefixo}-temp`,name:'temperatura-prova',type:'range',min:6,max:24,value:estilo === 'tinto' ? 16 : 11});
  const temperatura = h('output',{for:termometro.id});
  const saida = h('p',{class:'jogo-texto','aria-live':'polite'});
  let girando = false;
  let fase = 0;
  previa ||= previa3D('Mostruário em 3D de garrafa, fechamento, taça e barril. Arraste ou use as setas para girar.',{ alvo:.27,distancia:1.44,theta:Math.PI+.03 });

  function descreverProva() {
    const graus = Number(termometro.value);
    temperatura.value = `${graus} °C`;
    const volateis = graus < 10 ? 'A temperatura baixa reduz a liberação de muitos voláteis.' : graus > 19 ? 'Com o vinho mais quente, a percepção do álcool pode se intensificar.' : 'Compare a intensidade dos mesmos aromas em outra temperatura.';
    saida.textContent = `${volateis} ${girando ? 'Girar aumenta o contato com o ar e pode tornar o aroma mais perceptível logo após o movimento.' : 'Observe primeiro a amostra em repouso e depois gire a taça.'}`;
  }

  function desenhar() {
    const anterior = modelo;
    modelo = mostruarioVinho(perfil,ESTILOS_VINICOLA[estilo]?.cor ?? 0x731a32,marca);
    previa.mostrar(modelo);
    animarTaca();
    const geos = new Set(), materiais = new Set();
    anterior?.traverse(obj => { if (obj.isMesh) { geos.add(obj.geometry); materiais.add(obj.material); } });
    for (const g of geos) g.dispose();
    for (const m of materiais) { m.map?.dispose(); m.dispose(); }
  }

  function animarTaca() {
    if (girando) previa.animar(dt => { fase += dt * 5.4; modelo.userData.girarTaca(fase); });
    else {
      previa.animar(null);
      modelo.userData.girarTaca(null);
      previa.desenhar();
    }
  }

  function atualizar() {
    const fichas = campos.map(id => {
      const { nome, nota, aroma } = ESCOLHAS_VINHO[id][perfil[id]];
      return h('p',{},h('strong',{},`${nome}. `),aroma ? `${aroma}. ${nota}` : nota);
    });
    limpar(notas).append(...fichas);
    descreverProva();
    desenhar();
  }

  const camposUI = campos.map(id => {
    const select = h('select',{id:`${prefixo}-${id}`,name:id,onchange:e => { perfil[id] = e.target.value; atualizar(); }},
      ...Object.entries(ESCOLHAS_VINHO[id]).map(([valor,{nome}]) => h('option',{value:valor,selected:perfil[id] === valor},nome)));
    return h('label',{for:select.id},rotulos[id],select);
  });
  termometro.oninput = descreverProva;
  const girar = h('button',{type:'button',class:'bt mini','aria-pressed':'false',onclick:() => {
    girando = !girando;
    girar.setAttribute('aria-pressed',String(girando));
    girar.textContent = girando ? 'Repousar a taça' : 'Girar a taça';
    descreverProva();
    animarTaca();
  }},'Girar a taça');
  atualizar();
  return h('div',{class:'degustacao'},
    h('div',{},previa.el,h('div',{class:'vinho-prova'},h('label',{for:termometro.id},'Temperatura de prova ',temperatura),termometro,girar,saida)),
    h('div',{},h('div',{class:'vinho-parametros'},camposUI),notas,
      jogo && h('p',{class:'jogo-texto'},'A madeira é aplicada aos próximos lotes analisados. A garrafa, o rótulo e o fechamento aparecem no próximo envase.'),
      h('button',{type:'button',class:'bt jogo-principal',onclick:() => { salvar(perfilVinho(perfil)); toast('Configuração de vinho aplicada.'); }},tituloBotao ?? 'Aplicar configuração')));
}

export function abrirDegustacao(ui, cfg) {
  const caixa = ui.modal('Vinho e aroma', true, 'Compare o recipiente, a embalagem e a taça de serviço.');
  caixa.append(painelVinho({ ...cfg, salvar:perfil => { cfg.salvar(perfil); ui.fecharModal(); } }));
}
