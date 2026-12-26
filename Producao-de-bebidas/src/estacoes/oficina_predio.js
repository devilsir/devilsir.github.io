import * as T from '../../vendor/three.module.js';
import { criarBancadaMontagem } from './oficina_bancada.js';
import { grupo } from '../render/kit.js';
import { fundirPorMaterial } from '../render/refino.js';
import { pausarMatrizesOcultas } from './visibilidade_interiores.js';
import { criarPiaApoioOficina, criarEstanteConservasOficina } from './oficina_apoio_props.js';

export const ORIGEM_OFICINA=Object.freeze([-24.2,16]);
export const ZONAS_OFICINA=Object.freeze({
  padaria:{nome:'Padaria',sub:'Massas e forno',x:-3.01,z:3.18,cor:0xbb794d,area:[-4.74,-1.33,.84,5.32]},
  laticinios:{nome:'Laticínios',sub:'Leite e culturas',x:3.01,z:3.18,cor:0x518e96,area:[1.33,4.74,.84,5.32]},
  vegetais:{nome:'Conservas',sub:'Preparo e envase',x:-3.01,z:10.14,cor:0x6e9456,area:[-4.74,-1.33,7.68,12.75]},
  macerador:{nome:'Licores',sub:'Infusão e acabamento',x:3.01,z:10.14,cor:0x94708c,area:[1.33,4.74,7.68,12.75]},
  apoio:{nome:'Apoio e lavagem',sub:'Utensílios e almoxarifado',x:0,z:15.53,cor:0x5e9181,area:[-4.74,4.74,12.88,18.14]},
});
const [X,Z]=ORIGEM_OFICINA;
export const PORTAS_OFICINA=Object.freeze([
  ...Object.entries(ZONAS_OFICINA).filter(([id])=>id!=='apoio').map(([id,d])=>({id:'oficina-'+id,nome:'Porta da '+d.nome,x:X+Math.sign(d.x)*1.33,z:Z+(d.z<5?2.86:10.18),giro:Math.PI/2,largura:2.04,altura:2.62,tema:'pintura',cor:d.cor})),
  {id:'oficina-apoio',nome:'Porta do anexo de apoio',x:X,z:Z+12.78,largura:2.26,altura:2.62,tema:'pintura',cor:0x5e9181},
].map(Object.freeze));
export const POSICOES_OFICINA=Object.freeze({
  higienizacao:[X-3.70,0,Z+14.60],
  robot:[X+2.80,Z+17.34],
});

const inox=0xb0c3bc,azulejo=0xe5ebe0,painel=0x496a60,base=0x58796b,cinza=0x9aaea2;
export function construirOficinaInterna(predio,{add,bloco,placa,col}){
  const estrutura=add(predio,grupo('Estrutura e acabamentos da nova oficina'),0,0,0);
  const interiores=new Map(),luzes=new Map();
  const b=(p,w,h,d,x,y,z,k,c)=>{const o=bloco(p,w,h,d,x,y,z,k,c);o.castShadow=false;return o;};
  function colLocal(x,z,w,d,giro=0){
    const sin=Math.abs(Math.sin(giro)),cos=Math.abs(Math.cos(giro));
    const xx=(cos*w+sin*d)/2,zz=(sin*w+cos*d)/2;
    col(x-xx,x+xx,z-zz,z+zz);
  }
  const pratico=(pai,x,z,cor,giro=0,nome='Armário baixo de utensílios')=>{
    const p=add(pai,grupo(nome),x,0,z);
    p.rotation.y=giro;
    p.userData.frenteArmario='+Z local, voltada para o interior da sala';
    b(p,.58,.78,.52,0,.48,0,'pintura',painel).name='Corpo apoiado do armário';
    const topo=b(p,.62,.035,.55,0,.883,0,'inox',inox);
    topo.name='Tampo do armário de utensílios';
    for(const dx of [-.146,.146]){
      b(p,.275,.68,.028,dx,.49,.275,'pintura',cor).name='Porta frontal do armário';
      b(p,.254,.027,.009,dx,.806,.293,'inoxEscuro',painel);
      for(const y of [.484,.557])b(p,.027,.020,.033,dx*.35,y,.304,'inoxEscuro',base);
      b(p,.029,.108,.027,dx*.35,.52,.325,'inox',inox).name='Puxador preso à porta voltada para a sala';
    }
    for(const dx of [-.235,.235])for(const dz of [-.194,.194])b(p,.065,.10,.065,dx,.05,dz,'inoxEscuro',base);
    colLocal(x,z,.67,.69,giro);
    return fundirPorMaterial(p);
  };
  const estante=(pai,x,z,cor,giro=0,nome='Guardar utensílios')=>{
    const p=add(pai,grupo('Estante de parede • '+nome),x,0,z);
    p.rotation.y=giro;
    for(const hx of [-.42,.42])for(const hz of [-.18,.18])b(p,.04,1.72,.04,hx,.86,hz,'inoxEscuro',painel);
    for(const y of [.12,.58,1.04,1.50])b(p,.92,.046,.42,0,y,0,'inox',inox);
    for(const xx of [-.42,.42])for(const zz of [-.18,.18])
      b(p,.079,.053,.078,xx,.026,zz,'inoxEscuro',0x455f58).name='Sapata ajustável da estante';
    for(const y of [.12,.58,1.04,1.50])
      b(p,.88,.035,.019,0,y+.023,.208,'inoxEscuro',cinza);
    for(let n=0;n<3;n++){
      const xx=-.27+n*.27, corCaixa=[cor,0xc1a875,0x789b87][n];
      b(p,.212,.027,.315,xx,.614,0,'pintura',corCaixa);
      for(const dx of [-.096,.096])b(p,.021,.109,.315,xx+dx,.678,0,'pintura',corCaixa);
      for(const dz of [-.147,.147])b(p,.178,.109,.021,xx,.678,dz,'pintura',corCaixa);
      b(p,.083,.023,.024,xx,.690,.150,'inoxEscuro',base).name='Pega encaixada na caixa';
      placa(p,.117,.057,xx,.651,.158,['BANDEJAS','TAMPAS','PANOS'][n],null,0);
    }
    b(p,.55,.024,.31,0,1.074,0,'inoxEscuro',0x64847b);
    for(const xx of [-.27,0,.27])b(p,.024,.057,.301,xx,1.108,0,'inox',inox);
    for(const zz of [-.143,.143])b(p,.54,.055,.023,0,1.108,zz,'inox',inox);
    b(p,.897,.173,.027,0,1.584,.204,'inoxEscuro',painel).name='Plaqueta presa aos montantes da estante';
    placa(p,.84,.146,0,1.584,.222,nome,null,0);
    colLocal(x,z,.95,.49,giro);
    return fundirPorMaterial(p);
  };
  const piso=(p,x,z,w,d,cor)=>b(p,w,.026,d,x,.009,z,'pedraVinicola',cor);
  for(const [id,q] of Object.entries(ZONAS_OFICINA)){
    const [a,c,zi,zf]=q.area;
    const p=add(predio,grupo('Interior • '+q.nome),0,0,0);
    pausarMatrizesOcultas(p);
    interiores.set(id,p);
    piso(estrutura,(a+c)/2,(zi+zf)/2,c-a-.08,zf-zi-.08,id==='apoio'?0xbccdc2:0xcfd8ca);
    const luz=add(p,new T.PointLight(id==='padaria'?0xffefd6:0xf0faff,33,8.2,1.58),q.x,3.27,q.z);
    luz.visible=false;luzes.set(id,luz);
    for(const z of [q.z-1.04,q.z+1.04]){
      b(estrutura,1.00,.086,.24,q.x,3.48,z,'inoxEscuro',painel);
      b(estrutura,.86,.038,.18,q.x,3.421,z,'led',0xe5f0d5);
    }
    if(id!=='apoio'){
      const lado=Math.sign(q.x), zAnterior=q.z<5?.96:7.90;
      if(id==='vegetais'||id==='macerador'){
        pratico(p,lado*2.31,12.06,q.cor,Math.PI,'Armário baixo • '+q.nome);
        if(id==='vegetais'){
          const expositor=add(p,criarEstanteConservasOficina(),-3.76,0,12.38);
          expositor.rotation.y=Math.PI;
          b(expositor,1.16,.141,.027,0,1.735,.193,'inoxEscuro',painel).name='Plaqueta fixada na estante de conservas';
          placa(expositor,1.103,.118,0,1.735,.211,'CONSERVAS E FRUTAS',null,0);
          colLocal(-3.76,12.38,1.36,.49,Math.PI);
        }
      }
      chapaParede(estrutura,lado*1.33,q.z<5?2.86:10.18,q.nome.toUpperCase(),q.sub,q.cor,lado);
      // Proteção lavável para a parede externa próxima da linha de equipamentos.
      b(estrutura,.032,1.58,zf-zi-.26,lado*4.661,.94,q.z-.175,'inox',azulejo);
      b(estrutura,.048,.064,zf-zi-.26,lado*4.64,1.735,q.z-.175,'inoxEscuro',q.cor);
      b(estrutura,.082,.033,zf-zi-.27,lado*4.61,.038,q.z-.18,'pintura',cinza);
      b(estrutura,.44,.013,.087,lado*2.42,.019,zAnterior,'pintura',q.cor);
    }
  }
  function chapaParede(p,x,z,n,sub,cor,lado=0){
    const rot=lado?-lado*Math.PI/2:Math.PI;
    const m=b(p,1.69,.386,.067,x+(lado?-lado*.088:0),2.986,z,'pintura',cor);
    m.rotation.y=rot;m.name='Placa • '+n;
    placa(p,1.55,.308,x+(lado?-lado*.127:0),2.986,z+(lado?0:-.04),n,sub,rot);
  }
  function painelDivisor(x,a,c) {
    if(c-a<.08)return;
    const z=(a+c)/2,d=c-a;
    b(estrutura,.136,1.16,d,x,.58,z,'rebocoVinicola',azulejo);
    b(estrutura,.158,.21,d,x,1.21,z,'pintura',base);
    b(estrutura,.078,1.63,d,x,2.07,z,'vidro',0xb6d8d3);
    b(estrutura,.162,.73,d,x,3.27,z,'rebocoVinicola',azulejo);
    for(const zz of [a+.04,z,c-.04])b(estrutura,.158,1.64,.065,x,2.10,zz,'inoxEscuro',painel);
    col(x-.098,x+.098,a,c);
  }
  const faixaPiso=(x,z,w,d,cor)=>b(estrutura,w,.028,d,x,.021,z,'pintura',cor);
  for(const lado of [-1,1]){
    const x=lado*1.33;
    for(const [a,c] of [[.86,1.80],[3.92,5.32],[7.68,9.12],[11.24,12.78]])painelDivisor(x,a,c);
    for(const z of [2.86,10.18]){
      faixaPiso(x,z,.19,1.98,0x83a595);
      b(estrutura,.18,.76,2.10,x,3.18,z,'rebocoVinicola',azulejo);
    }
    for(const z of [.87,5.32,7.68]){
      const xm=lado*3.04;
      b(estrutura,3.41,1.24,.16,xm,.62,z,'rebocoVinicola',azulejo);
      b(estrutura,3.41,1.33,.09,xm,1.89,z,'vidro',0xb9d8d3);
      b(estrutura,3.41,.93,.16,xm,3.07,z,'rebocoVinicola',azulejo);
      for(const xx of [lado*1.37,lado*2.91,lado*4.71])b(estrutura,.063,1.32,.18,xx,1.91,z,'inoxEscuro',painel);
      col(lado<0?-4.75:1.32,lado<0?-1.32:4.75,z-.10,z+.10);
    }
  }
  const padaria=interiores.get('padaria');
  const montagem=criarBancadaMontagem();
  const preparo=add(padaria,montagem.g,-2.05,0,4.81);
  preparo.rotation.y=Math.PI;
  placa(preparo,.53,.063,.10,.719,.313,'BANCADA FRIA',null,0);
  col(-2.69,-1.41,4.505,5.115);
  const apoio=interiores.get('apoio');
  const zMin=12.82,zMax=18.18,mid=(zMin+zMax)/2;
  b(estrutura,9.64,.122,zMax-zMin,0,-.057,mid,'pedraVinicola',0xc3cec0);
  for(const lado of [-1,1]){
    const x=lado*4.76;
    b(estrutura,.185,3.65,zMax-zMin,x,1.82,mid,'rebocoVinicola',azulejo);
    b(estrutura,.202,.36,zMax-zMin,x,.18,mid,'pintura',base);
    b(estrutura,.021,1.40,zMax-zMin-.27,lado*4.652,.77,mid,'inox',0xc7d6ce);
    col(x-.10,x+.10,zMin,zMax);
    b(estrutura,3.63,3.64,.17,lado*2.99,1.82,12.8,'rebocoVinicola',azulejo);
    b(estrutura,3.63,.11,.19,lado*2.99,.18,12.805,'pintura',base);
    col(lado<0?-4.80:1.15,lado<0?-1.15:4.80,12.70,12.91);
  }
  b(estrutura,9.60,3.65,.192,0,1.819,zMax,'rebocoVinicola',azulejo);
  b(estrutura,9.50,.42,.20,0,.21,zMax-.08,'pintura',base);
  col(-4.82,4.82,zMax-.10,zMax+.10);
  const telhado=b(estrutura,9.88,.149,zMax-zMin+.30,0,3.76,mid,'pintura',painel);telhado.userData.neveSuperficie='telhado';
  b(estrutura,9.22,.069,zMax-zMin-.04,0,3.57,mid,'rebocoVinicola',0xd8e2d6);
  faixaPiso(0,12.78,2.21,.21,0x84a695);
  b(estrutura,2.28,.99,.19,0,3.11,12.78,'rebocoVinicola',azulejo);
  chapaParede(estrutura,0,12.648,'APOIO E LAVAGEM','UTENSÍLIOS  /  ESTOQUE',0x5e9181);
  estante(apoio,4.40,15.60,0xa79e6e,-Math.PI/2,'ESTOQUE LIMPO');
  estante(apoio,4.40,14.25,0x8db6a1,-Math.PI/2,'UTENSÍLIOS SECOS');
  pratico(apoio,-3.58,17.80,0x7b9b91,Math.PI,'Armário baixo • Apoio e lavagem');
  const pias=[],botoes=[];
  let ultimoTempo=0;
  for(const [tipo,x,z,giro,titulo,sub] of [
    ['utensilios',-4.35,17.15,Math.PI/2,'LAVAR UTENSÍLIOS','CUBA FUNDA'],
    ['enxague',1.01,17.76,Math.PI,'ENXÁGUE E ESCORRER','BANDEJAS E VIDRARIA DA OFICINA'],
  ]){
    const pia=criarPiaApoioOficina(tipo);
    add(apoio,pia.g,x,0,z);pia.g.rotation.y=giro;
    colLocal(x,z,pia.largura+.026,pia.profundidade+.055,giro);
    placa(pia.g,Math.min(1.15,pia.largura-.16),.141,0,1.377,-.261,titulo,sub,0);
    const teclaX=tipo==='utensilios'?.445:-.397;
    b(pia.g,.277,.106,.027,teclaX,1.259,-.265,'inoxEscuro',painel);
    const tecla=b(pia.g,.236,.072,.039,teclaX,1.259,-.241,'pintura',tipo==='utensilios'?0x76b4a0:0x81b5c5);
    tecla.name='Botão em relevo • '+titulo;
    Object.assign(tecla.userData,{acao:'usarPiaHigiene',piaOficina:tipo});
    placa(pia.g,.200,.054,teclaX,1.259,-.214,'ÁGUA',null,0);
    const estado={pia,ate:-Infinity};
    pias.push(estado);
    const ligar=()=>{
      estado.ate=estado.ate>ultimoTempo?-Infinity:ultimoTempo+3.6;
      pia.atualizar({t:ultimoTempo,ativo:estado.ate>ultimoTempo,efeitos:false});
      return true;
    };
    const spotX=x+Math.sin(giro)*.80,spotZ=z+Math.cos(giro)*.80;
    botoes.push({obj:tecla,acao:'usarPiaHigiene',posicao:[X+spotX,0,Z+spotZ],
      rotulo:tipo==='utensilios'?'Acionar pia de lavagem':'Acionar pia de enxágue',executar:ligar});
  }
  for(const x of [-2.73,2.29]){
    const aro=b(apoio,.40,.018,.40,x,.025,15.11,'inoxEscuro',0x6c847d);
    aro.name='Grelha de piso';
    for(let n=-2;n<=2;n++)b(apoio,.31,.007,.015,x,.038,15.11+n*.066,'painel',0x475f58);
  }
  // Bancada de apoio, descontada da circulação. Tampo fica acessível para o pano.
  const bancada=add(apoio,grupo('Bancada lavável do anexo'),-.77,0,17.36);
  for(const x of [-.70,.70])for(const z of [-.26,.26])b(bancada,.062,.879,.062,x,.452,z,'inoxEscuro',painel);
  const tampo=b(bancada,1.60,.077,.74,0,.93,0,'inox',inox);
  tampo.name='Tampo de higienização da oficina';
  b(bancada,1.43,.058,.64,0,.27,0,'inoxEscuro',base);
  b(bancada,.57,.135,.37,-.431,.804,-.03,'pintura',0x91a48e);
  col(-1.58,.05,16.96,17.78);
  function tick(anim={},visivel=true){
    const t=Number(anim.t);
    ultimoTempo=Number.isFinite(t)?t:ultimoTempo+Math.max(0,Number(anim.dt)||0);
    if(!visivel)return;
    const efeitos=anim.perfil?.nivel!=='baixo'&&anim.nivel!=='baixo'&&!anim.baixo;
    for(const p of pias)p.pia.atualizar({t:ultimoTempo,ativo:p.ate>ultimoTempo,efeitos});
  }
  fundirPorMaterial(estrutura); // paredes, molduras e vidros não se mexem
  return {estrutura,interiores,luzes,tampo,bancada,montagem,botoes,tick};
}
