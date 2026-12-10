import * as T from '../../vendor/three.module.js';
import {SETORES_MAPA} from '../sim/mapa_vinicola.js';
import {grupo,cilindro} from '../render/kit.js';
import {linhaTecnica} from './acabamento_infra.js';
import {criarModeloHigiene} from './higiene_tecnica.js';
import {montarCarrinhoHigiene} from './higiene_utensilios.js';
import {pausarMatrizesOcultas} from './visibilidade_interiores.js';

import {montarEstoqueCasa} from './casa_limpeza_estoque.js';

const [X,Z]=SETORES_MAPA.limpeza.origem;
// Fachada voltada para o passeio principal, no extremo leste.
const noCampus=(x,z)=>[X-x,0,Z-z];
const tinta=0x416870,metal=0xbdc9c4,rodape=0x77918c,parede=0xdadecb;
export const PORTA_CASA_LIMPEZA=Object.freeze({id:'limpeza',nome:'Porta da Casa de Limpeza',x:X,z:Z,giro:Math.PI,largura:2.08,altura:2.51,tema:'pintura',cor:0x416870});

export function montarCasaLimpeza(pai,{s,add,bloco,placa}){
  const raiz=add(pai,grupo('Casa de Limpeza'),X,0,Z);
  raiz.rotation.y=Math.PI;
  const interior=add(raiz,grupo('Interior da Casa de Limpeza'),0,0,0);
  pausarMatrizesOcultas(interior);
  const botoes=[],colisoes=[];
  const b=(p,w,h,d,x,y,z,m,cor)=>{
    const o=bloco(p,w,h,d,x,y,z,m,cor);
    o.castShadow=false;return o;
  };
  const col=(a,b,c,d)=>colisoes.push([X-b,X-a,Z-d,Z-c]);
  const placaComBase=(p,w,h,x,y,z,n,sub,giro=0)=>{
    const fr=b(p,w+.07,h+.06,.055,x,y,z,'pintura',tinta);fr.rotation.y=giro;
    placa(p,w,h,x+Math.sin(giro)*.036,y,z+Math.cos(giro)*.036,n,sub,giro);
  };
  const teto=b(raiz,7.60,.20,6.06,0,3.37,2.80,'pintura',0x395759);
  teto.userData.neveSuperficie='telhado';
  for(const x of [-3.69,3.69])b(raiz,.12,.18,6.06,x,3.28,2.80,'madeira',0x4b6d6a);
  b(raiz,7.43,.16,.139,0,3.32,-.225,'madeira',0x54817a);
  b(raiz,7.33,.12,5.67,0,-.045,2.77,'pedraVinicola',0xcbd5c3);
  for(const x of [-3.58,3.58]){
    b(raiz,.15,3.27,5.60,x,1.64,2.79,'rebocoVinicola',parede);
    b(raiz,.19,.31,5.70,x,.155,2.79,'pintura',rodape);
    col(x-.095,x+.095,-.08,5.63);
  }
  b(raiz,7.25,3.27,.16,0,1.64,5.59,'rebocoVinicola',parede);
  col(-3.65,3.65,5.50,5.69);
  for(const lado of [-1,1]){
    const x=lado*2.324;
    b(raiz,2.56,1.09,.176,x,.545,0,'rebocoVinicola',parede);
    b(raiz,2.56,.87,.176,x,2.837,0,'rebocoVinicola',parede);
    b(raiz,2.52,1.30,.037,x,1.74,-.006,'vidro',0xcde1dc);
    for(const dx of [-1.25,0,1.25])b(raiz,.068,1.42,.158,x+dx,1.75,0,'pintura',tinta);
    for(const y of [1.08,2.419])b(raiz,2.56,.083,.221,x,y,0,'pintura',tinta);
    col(lado<0?-3.64:1.04,lado<0?-1.04:3.64,-.104,.104);
  }
  b(raiz,2.15,.74,.185,0,2.88,0,'rebocoVinicola',parede);
  placaComBase(raiz,1.97,.42,0,2.906,-.12,'CASA DE LIMPEZA','HIGIENE E MANUTENÇÃO',Math.PI);
  b(raiz,7.02,.045,5.37,0,3.247,2.8,'rebocoVinicola',0xdce2d3);
  b(raiz,4.53,.73,.034,-1.105,1.111,5.486,'inox',0xb4c7c0);
  b(raiz,4.53,.033,.064,-1.105,1.482,5.474,'inoxEscuro',rodape);
  for(const x of [-2,2]){
    b(interior,1.05,.08,.245,x,3.205,2.95,'inoxEscuro',tinta);
    b(interior,.91,.026,.166,x,3.151,2.95,'led',0xddebd4);
  }
  // Mãos de um lado, utensílios de outro, insumos longe da área molhada.
  const lavatorio=criarModeloHigiene('posto-higiene');
  lavatorio.g.name='Lavatório da Casa de Limpeza';
  lavatorio.g.rotation.y=Math.PI;
  add(interior,lavatorio.g,-2.56,0,5.08);
  let maosAte=0,aguaAte=0,tempo=0;
  Object.assign(lavatorio.botao.userData,{acao:'usarPiaHigiene',equipamento:'casa-maos'});
  botoes.push({obj:lavatorio.botao,acao:'usarPiaHigiene',posicao:noCampus(-2.56,4.02),rotulo:'Abrir torneira do lavatório',executar(){
    maosAte=maosAte>tempo?tempo:tempo+4;return true;
  }});
  lavatorio.atualizar({t:0,dt:0,ativo:false,aberto:false,efeitos:false});
  col(-3.14,-1.98,4.68,5.53);
  placaComBase(interior,1.02,.208,-2.56,1.97,5.46,'LAVATÓRIO','MÃOS',Math.PI);
  const u=add(interior,grupo('Cuba de utensílios de limpeza'),-.37,0,5.15);u.rotation.y=Math.PI;
  b(u,2.09,.077,.055,0,.983,-.306,'inox',metal);
  for(const dx of [-1.02,1.02])b(u,.06,.072,.62,dx,.983,0,'inox',metal);
  b(u,2.10,.074,.067,0,.98,.292,'inox',metal);
  b(u,1.06,.074,.57,.515,.975,0,'inox',metal);
  for(const dx of [-.97,.97])for(const dz of [-.233,.233]){
    b(u,.062,.91,.063,dx,.458,dz,'inox',metal);
    b(u,.084,.025,.083,dx,.013,dz,'inoxEscuro',tinta);
  }
  for(const dx of [-.976,-.033])b(u,.041,.266,.536,dx,.838,0,'inoxEscuro',0x9baeb0);
  for(const dz of [-.252,.252])b(u,.962,.264,.037,-.505,.837,dz,'inoxEscuro',0x99aeb0);
  b(u,.95,.040,.502,-.505,.690,0,'inox',0x849da2);
  const c=(p,rt,rb,h,x,y,z,m,cor)=>add(p,cilindro(rt,rb,h,m,cor,14),x,y,z);
  c(u,.071,.071,.012,-.50,.714,.03,'inoxEscuro',0x354e52);
  linhaTecnica(u,[[-.50,.69,.03],[-.50,.55,.03],[-.50,.46,-.04],[-.50,.46,-.16],[-.50,.53,-.26],[-.50,.53,-.44]],.027,'inoxEscuro',0x677d80);
  linhaTecnica(u,[[-.51,.963,-.294],[-.51,1.315,-.294],[-.51,1.36,-.22],[-.51,1.36,-.041],[-.51,1.307,.009]],.022,'inox',metal);
  for(let i=0;i<7;i++)b(u,.94,.012,.016,.504,1.019,-.236+i*.079,'inoxEscuro',0x78908d);
  const eixoTorneira=add(u,grupo('Manete apoiada na válvula'),-.51,1.19,-.294);
  c(u,.039,.039,.058,-.51,1.19,-.294,'inox',metal);
  const torneira=b(eixoTorneira,.183,.043,.052,.086,0,0,'pintura',0x66a9b6);
  torneira.name='Torneira clicável da cuba de utensílios';torneira.userData.acao='usarPiaHigiene';
  const agua=c(u,.009,.026,.583,-.51,1.004,.009,'liquido',0x7eb5ca);
  agua.name='Água da cuba de utensílios';agua.visible=false;
  botoes.push({obj:torneira,acao:'usarPiaHigiene',posicao:noCampus(.14,4.18),rotulo:'Abrir torneira da cuba de utensílios',executar(){
    aguaAte=aguaAte>tempo?tempo:tempo+4;return true;
  }});
  col(-1.44,.73,4.81,5.49);
  placaComBase(interior,1.66,.208,-.39,1.91,5.46,'LAVAGEM DE UTENSÍLIOS','CUBA E ESCORREDOR',Math.PI);
  const estoque=montarEstoqueCasa(interior,{s,add,b,col,placaComBase,noCampus,botoes});
  const {visual:carrinho}=montarCarrinhoHigiene(interior);
  carrinho.position.set(2.76,0,3.33);carrinho.rotation.y=-Math.PI/2;
  col(2.19,3.26,2.91,3.75);
  const terminal=add(interior,grupo('Painel da gestão de limpeza'),-3.04,0,1.25);terminal.rotation.y=Math.PI/2;
  b(terminal,.062,1.40,.062,0,.71,0,'inoxEscuro',tinta);
  b(terminal,.34,.051,.34,0,.027,0,'inox',metal);
  const painel=b(terminal,.62,.38,.102,0,1.408,.053,'pintura',tinta);
  painel.userData.acao='abrirCasaLimpeza';
  placa(terminal,.54,.27,0,1.408,.111,'GESTÃO DE LIMPEZA','ACIONAR',0);
  botoes.push({obj:painel,acao:'abrirCasaLimpeza',posicao:noCampus(-2.33,1.25),rotulo:'Abrir gestão de limpeza'});
  col(-3.22,-2.83,1.05,1.46);
  let enxagueEquipe=false;
  return {raiz,interior,botoes,colisoes,acionarLogistica(tipo,progresso){
    if(tipo==='lavagem'){enxagueEquipe||=progresso>.16&&progresso<.90;return;}
    estoque.acionarLogistica(tipo);
  },tick(a,mostrar){
    tempo=a.t??tempo;
    const aberta=tempo<aguaAte||enxagueEquipe;enxagueEquipe=false;
    if(interior.visible!==mostrar)interior.visible=mostrar;
    estoque.tick(tempo,a.dt??.016,mostrar);
    if(!mostrar)return;
    agua.visible=aberta;
    eixoTorneira.rotation.y=aberta?.48:0;
    if(aberta)agua.scale.x=agua.scale.z=.9+.09*Math.sin(tempo*23);
    lavatorio.atualizar({t:tempo,dt:a.dt??.016,ativo:tempo<maosAte,aberto:false,efeitos:a.efeitos!=='baixo'});
  }};
}
