import { h, limpar, toast } from './dom.js';
import { previa3D } from './previa_3d.js';
import { mostruarioVinho } from '../estacoes/vinho_apresentacao.js';
import { ESCOLHAS_VINHO, opcoesEmbalagem, perfilEmbalagem } from '../sim/vinho_perfis.js';
import { efeitoCopoSafra, efeitoEmbalagemSafra } from '../sim/safras_programadas.js';
import { ESTILOS_VINICOLA } from '../sim/vinicola.js';

let previa;
let modelo;
let seq = 0;

const dinheiro=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
const porcentagem=new Intl.NumberFormat('pt-BR',{style:'percent',maximumFractionDigits:1});
export const CAMPOS_PERFIL={barril:'Recipiente',garrafa:'Garrafa',fecho:'Fechamento',taca:'Taça',rotulo:'Rótulo'};
export function efeitosPerfil(bebida,estilo,p,idade) {
  const lote={loteId:1,bebida,estilo,copo:p.taca,perfil:p};
  const {custo,preco,apresentacao}=efeitoEmbalagemSafra(lote), prova=efeitoCopoSafra(lote);
  const barril=ESCOLHAS_VINHO.barril[p.barril];
  return {
    barril:!barril?null:p.barril==='inox'
      ? 'No jogo: sem etapa em madeira e sem bônus do recipiente.'
      : 'No jogo: +'+barril.ganho+' pts na análise do lote, respeitando o teto da nota; '+(Number.isFinite(idade)?idade+(idade===1?' dia':' dias'):'prazo definido na receita')+' em madeira. Consulte a capacidade disponível na adega.',
    embalagem:'Garrafa + fecho: '+(custo?dinheiro.format(custo)+' a mais por unidade no envase':'sem taxa extra de acabamento')+'. Garrafa + fecho + rótulo: '+(preco?'até +'+porcentagem.format(preco)+' no componente de preço e +'+apresentacao+' pt(s) de apresentação':'sem bônus de preço ou apresentação')+'. Preço final também depende do lote e da loja.',
    taca:prova?'Na degustação do jogo: +'+prova+' pt(s) de experiência neste estilo. Não altera o líquido.':'Na degustação do jogo: sem bônus para este estilo. Não altera o líquido.',
  };
}
export function painelVinho({ ler, salvar, estilo = 'tinto', jogo = false, lote, idade, somenteLeitura = false, campos = ['barril','garrafa','fecho','taca','rotulo'], tituloBotao, marca, escolherAmostra = false }) {
  const perfil = perfilEmbalagem('vinho',ler());
  const prefixo = `vinho-perfil-${++seq}`;
  const rotulos = CAMPOS_PERFIL;
  let estiloAmostra = Object.hasOwn(ESTILOS_VINICOLA,estilo) ? estilo : 'tinto';
  const escolher = escolherAmostra ? h('select',{
    id:`${prefixo}-amostra`,name:'vinho-tipo-amostra',onchange:e=>{
      estiloAmostra=e.target.value;termometro.value=estiloAmostra==='tinto'?16:11;atualizar();
    }},
    ...Object.entries(ESTILOS_VINICOLA).map(([id,d])=>h('option',{value:id,selected:estiloAmostra===id},d.nome))
  ) : null;
  const escolhaAmostra = escolher
    ? h('label',{for:escolher.id},'Vinho na garrafa e na taça (prévia)',escolher)
    : h('p',{class:'jogo-texto'},'Amostra: '+ESTILOS_VINICOLA[estiloAmostra].nome+'.');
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
    modelo = mostruarioVinho(perfil,ESTILOS_VINICOLA[estiloAmostra].cor,marca,'vinho',{...perfil,...lote,estilo:estiloAmostra});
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
    const efeitos=efeitosPerfil('vinho',estiloAmostra,perfil,idade);
    limpar(notas).append(...fichas,jogo&&h('div',{class:'agro-nota','aria-live':'polite'},
      h('strong',{},'Efeitos desta combinação no jogo'),
      ...['barril','embalagem','taca'].map(k=>efeitos[k]&&h('p',{class:'jogo-texto'},efeitos[k]))));
    descreverProva();
    desenhar();
  }

  const selects={};
  function listarCampo(campo,id) {
    const opcoes=opcoesEmbalagem('vinho',perfil)[id]??ESCOLHAS_VINHO[id];
    limpar(campo).append(...Object.entries(opcoes).map(([valor,{nome}])=>h('option',{value:valor,selected:perfil[id]===valor},nome)));
  }
  const camposUI=campos.map(id=>{
    const campo=h('select',{id:`${prefixo}-${id}`,name:id,disabled:somenteLeitura,onchange:e=>{
      perfil[id]=e.target.value;
      Object.assign(perfil,perfilEmbalagem('vinho',perfil));
      if(id==='garrafa'&&selects.fecho)listarCampo(selects.fecho,'fecho');
      atualizar();
    }});
    selects[id]=campo;listarCampo(campo,id);
    return h('label',{for:campo.id},rotulos[id],campo);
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
    h('div',{},h('div',{class:'vinho-parametros'},escolhaAmostra,...camposUI),notas,
      !somenteLeitura && h('button',{type:'button',class:'bt jogo-principal',onclick:() => {
        if(salvar(perfilEmbalagem('vinho',perfil))===false){toast('Esta safra já começou. O perfil em uso foi preservado.');return;}
        toast(jogo?'Perfil salvo.':'Configuração de vinho aplicada.');
      }},tituloBotao ?? 'Aplicar configuração')));
}

export function abrirDegustacao(ui, cfg) {
  const caixa = ui.modal('Vinho e aroma', true, 'Compare o recipiente, a embalagem e a taça de serviço.');
  caixa.append(painelVinho({ ...cfg, salvar:perfil => { cfg.salvar(perfil); ui.fecharModal(); } }));
}
