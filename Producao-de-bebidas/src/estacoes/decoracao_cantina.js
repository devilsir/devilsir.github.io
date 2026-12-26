
import * as THREE from '../../vendor/three.module.js';
import {caixa,grupo,cilindro,tanque,torno} from '../render/kit.js';
import { fundirPorMaterial } from '../render/refino.js';
import {material} from '../render/temas.js';
import {tampaComSuspiro} from './maquinas/suspiro_fermentacao.js';

export function montarDecoracaoCantina(pai,{placa,s}) {
  const raiz=grupo('Decoração e armário da cantina');pai.add(raiz);
  const madeira=0x8d6244, verde=0x385a4b, pedra=0xbab09a, dourado=0xc4a06a;
  const add=(p,o,x,y,z)=>{o.position.set(x,y,z);o.castShadow=false;p.add(o);return o;};
  const b=(p,w,h,d,x,y,z,k,c)=>add(p,caixa(w,h,d,k,c),x,y,z);
  const c=(p,r0,r1,h,x,y,z,k,cor)=>add(p,cilindro(r0,r1,h,k,cor,11),x,y,z);
  const fundo=-5.76;
  const frasco=(p,x,piso,z,cor,tampa=true,altura=.27)=>{
    const r=.065, t=.006, boca=.029, y=altura;
    const vidro=torno([[0,0],[r*.88,0],[r,.013],[r,y*.70],[boca*1.20,y*.87],[boca*1.20,y*.98],[boca,y],[boca-t,y-.005],[boca-t,y*.86],[r-t,y*.70],[r-t,.012],[0,.012]],'vidro',cor,16);
    vidro.name='Frasco oco com garganta e borda';add(p,vidro,x,piso,z);
    if(tampa){
      c(p,boca*1.26,boca*1.26,.024,x,piso+y+.009,z,'madeiraClara',0xad805d);
      c(p,r-t-.002,r-t-.002,y*.55,x,piso+y*.3,z,'liquido',cor);
    }
    return vidro;
  };
  const cantoneira=(p,x,y,z)=>{
    b(p,.069,.158,.034,x,y-.060,z-.112,'inoxEscuro',verde);
    b(p,.069,.029,.234,x,y-.048,z,'inoxEscuro',verde);
    const apoio=b(p,.041,.172,.036,x,y-.112,z-.034,'inoxEscuro',verde);apoio.rotation.x=Math.PI*.23;
    for(const dy of [-.025,-.098]){const parafuso=c(p,.011,.011,.012,x,y+dy,z-.09,'inox',0xbfc4b9);parafuso.rotation.x=Math.PI/2;}
  };
  const cestos=grupo('Expositor de insumos');add(raiz,cestos,4.48,0,fundo);
  for(const y of [1.45,2.12]) {
    b(cestos,2.22,.085,.27,0,y,0,'madeira',madeira);
    for(const x of [-.85,.85])cantoneira(cestos,x,y,0);
  }
  for(let i=0;i<7;i++){
    const x=(i-3)*.27,piso=1.493;
    frasco(cestos,x,piso,0,i%2?0xae6b46:0x647c4c,true,.265+(i%2)*.024);
    b(cestos,.099,.071,.006,x,piso+.116,.064,'papel',0xe5d4a4);
  }
  for(const x of [-.68,0,.69]){
    b(cestos,.57,.038,.245,x,2.181,0,'madeiraClara',0x9d7355);
    for(const z of [-.116,.116])b(cestos,.568,.202,.018,x,2.275,z,'madeiraClara',0x9d7355);
    for(const dx of [-.266,.266])b(cestos,.038,.206,.238,x+dx,2.276,0,'madeiraClara',0x9d7355);
    for(const dx of [-.15,0,.15])c(cestos,.041,.041,.133,x+dx,2.264,0,'madeiraClara',0xd3ab71);
    b(cestos,.49,.088,.013,x,2.280,.128,'pintura',verde);
    b(cestos,.171,.023,.014,x,2.285,.14,'papel',pedra);
  }
  fundirPorMaterial(cestos);
  placa(raiz,1.77,.27,4.48,2.70,fundo+.145,'INSUMOS E EMBALAGENS','CANTINA',0);
  const q=add(raiz,grupo('Armário de utensílios'),-5.78,0,fundo);
  b(q,1.32,.82,.050,0,1.67,-.132,'madeira',madeira);
  for(const x of [-.628,.628])b(q,.064,.82,.352,x,1.67,.055,'madeira',madeira);
  for(const y of [1.272,2.068])b(q,1.32,.048,.352,0,y,.055,'madeira',madeira);
  const dentro=add(q,grupo('Utensílios internos do armário'),0,0,0);
  b(dentro,1.23,.03,.15,0,1.67,.18,'madeiraClara',pedra);
  for(let i=0;i<5;i++) {
    const x=(i-2)*.206;
    add(dentro,torno([[0,0],[.046,0],[.053,.014],[.062,.196],[.058,.204],[.051,.197],[.041,.016],[0,.016]],'inox',0xaeb9ad,16),x,1.685,.169);
    frasco(dentro,x,1.296,.157,0x93b7a3,false,.167);
    if(i===1||i===3){const alca=add(dentro,new THREE.Mesh(new THREE.TorusGeometry(.047,.008,6,14),material('inox',undefined,0xaeb9ad)),x+.057,1.775,.165);alca.rotation.y=.23;}
  }
  const folhas=[];
  for(const s of [-1,1]) {
    const p=add(q,grupo('Porta de armário'),s*.642,1.67,.235);
    b(p,.628,.806,.061,-s*.309,0,0,'pintura',verde);
    b(p,.526,.691,.018,-s*.309,0,.041,'madeiraClara',0x8d7753);
    const pux=c(p,.019,.019,.19,-s*.530,0,.073,'inox',dourado);
    for(const y of [-.075,.075]){
      b(p,.029,.029,.052,-s*.530,y,.063,'inox',dourado);
      c(p,.021,.021,.078,s*.014,y*3,.003,'inoxEscuro',0x65746c);
    }
    folhas.push({p,s});
    pux.userData.ignorarRaio = true;
  }
  const botao=b(q,.118,.087,.072,.0,1.647,.295,'pintura',dourado);
  botao.name='Abrir ou fechar armário de utensílios';
  const botoes=[{obj:botao,acao:'armario'}];
  let aberto=false, curso=0;
  dentro.visible=false;
  for(let i=0;i<3;i++){
    const x=-2+1.36*i;
    b(raiz,1.14,.72,.065,x,2.69,fundo,'madeira',madeira);
    placa(raiz,1.03,.62,x,2.69,fundo+.044,['COLHEITA','CANTINA','ENVASE'][i],['CHEGADA DAS UVAS','DO MOSTO AO VINHO','DA LINHA À LOJA'][i],0);
  }
  const pipa=tanque({raio:.57,altura:1.33,aberto:false,tampa:false,getNivel:()=>.52,getCor:()=>0x944b65});
  pipa.name='Pipa didática de fermentação fechada';
  add(raiz,pipa,6.58,0,-3.43);
  const suspiro=tampaComSuspiro({raio:.57,getAtividade:()=>s.fermentando.some(l=>l.bebida==='vinho'&&(l.disponivelEm??(l.dia-1)*300)>s.tempo)?1:0});
  suspiro.position.y=pipa.userData.topo;
  pipa.add(suspiro);
  placa(raiz,1.36,.28,6.58,2.70,fundo+.082,'PIPA COM SUSPIRO','FERMENTAÇÃO FECHADA',0);
  return {
    raiz,dentro,botoes,marcadorFermentacao:pipa,
    acionar(){aberto=!aberto;return true;},
    tick({dt=0}) {
      const meta=Number(aberto);
      if(Math.abs(meta-curso)>.006)curso=THREE.MathUtils.damp(curso,meta,11,dt);
      else if(curso!==meta)curso=meta;
      dentro.visible=raiz.visible&&curso>.12;
      for(const {p,s} of folhas)p.rotation.y=s*curso*1.59;
    },
    dispose(){raiz.removeFromParent();raiz.traverse(o=>{
      o.geometry?.dispose();
      if(o.material?.map&&!o.userData.matKey){o.material.map.dispose();o.material.dispose();}
    });}
  };
}

