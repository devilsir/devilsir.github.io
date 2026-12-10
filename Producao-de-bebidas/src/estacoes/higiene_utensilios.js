import * as T from '../../vendor/three.module.js';
import { montarResiduoVariado } from './higiene_residuos_visuais.js';
import { etiquetaCurva } from './etiqueta3d.js';

import { HIGIENE_PONTOS_LIXEIRA } from '../sim/logistica_limpeza.js';
export { HIGIENE_PONTOS_LIXEIRA };
const geo={
  plane:new T.PlaneGeometry(1,1),box:new T.BoxGeometry(1,1,1),tube:new T.CylinderGeometry(1,1,1,12),cone:new T.CylinderGeometry(.73,1,1,12),
  bulb:new T.SphereGeometry(1,12,6),lip:new T.TorusGeometry(1,.082,5,16),
};
const materials=new Map();
const mat=(c,metalness=0)=>{const key=c+'|'+metalness;if(!materials.has(key))materials.set(key,new T.MeshStandardMaterial({color:c,metalness,roughness:metalness>.1?.38:.73}));return materials.get(key);};
function group(p,n,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);g.name=n;p?.add(g);return g;}
function mesh(p,kind,n,x,y,z,sx,sy,sz,c,metal=0){
  const m=new T.Mesh(geo[kind],mat(c,metal));
  m.name=n;m.position.set(x,y,z);m.scale.set(sx,sy,sz);p.add(m);return m;
}
const box=(p,n,x,y,z,w,h,d,c,metal)=>mesh(p,'box',n,x,y,z,w,h,d,c,metal);
const cyl=(p,n,x,y,z,r,h,c,metal)=>mesh(p,'tube',n,x,y,z,r,h,r,c,metal);
const rim=(p,n,x,y,z,r,c)=>{const m=mesh(p,'lip',n,x,y,z,r,r,r,c);m.rotation.x=-Math.PI/2;return m;};
const faixaLathe=(p,n,perfil,seg,c,metal=0)=>{
  const o=new T.Mesh(new T.LatheGeometry(perfil.map(([x,y])=>new T.Vector2(x,y)),seg),mat(c,metal));o.name=n;p.add(o);return o;
};
function haste(p,n,a,b,r,c,metal=.3){
  const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),m=A.addScaledVector(d,.5);
  const s=cyl(p,n,m.x,m.y,m.z,r,d.length(),c,metal);
  s.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return s;
}
const noRay=()=>{};
const ignorar=g=>g.traverse(o=>{if(o.isMesh){o.raycast=noRay;o.userData.ignorarRaio=true;}});
const inox=0xaebec6,borracha=0x2d4146,azul=0x3987a1,menta=0x8bd3b7,amarelo=0xf4c775,cerda=0xc7984b;
const tonsLixeira={loja:0x446b60,oficina:0xb07a46,farmacia:0x3f7484,praca:0x548470};
const rotulos=new Map();
function rotulo(p,texto,w,h,x,y,z,cor='#203c40',fundo='#f0f0dc'){
  if(typeof document==='undefined')return box(p,'Etiqueta '+texto,x,y,z,w,h,.002,0xe0e5da);
  const key=texto+'|'+cor+'|'+fundo;
  if(!rotulos.has(key)){
    const a=document.createElement('canvas');a.width=192;a.height=64;const ctx=a.getContext('2d');
    if(!ctx)return;
    ctx.fillStyle=fundo;ctx.fillRect(0,0,192,64);ctx.fillStyle=cor;ctx.fillRect(0,0,192,7);ctx.fillRect(0,57,192,7);
    ctx.font='bold 20px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(texto,96,33,176);
    const tx=new T.CanvasTexture(a);tx.colorSpace=T.SRGBColorSpace;
    rotulos.set(key,new T.MeshBasicMaterial({map:tx,toneMapped:false}));
  }
  const m=new T.Mesh(geo.plane,rotulos.get(key));m.scale.set(w,h,1);m.name='Etiqueta '+texto;m.position.set(x,y,z);p.add(m);return m;
}
function balde(p,n,x,y,z){
  const g=group(p,n,x,y,z);
  faixaLathe(g,'Parede e fundo contínuos do balde oco',[[0,.002],[.083,.002],[.092,.007],[.109,.148],[.116,.154],[.116,.165],[.105,.168],[.099,.159],[.096,.144],[.081,.017],[0,.017]],24,azul);
  faixaLathe(g,'Reforço moldado no pé do balde',[[.080,.001],[.095,.003],[.095,.011],[.092,.018]],24,0x327087);
  faixaLathe(g,'Boca rebatida do balde',[[.109,.149],[.118,.153],[.118,.165],[.108,.169],[.106,.166]],24,0x356f78);
  for(const sx of [-1,1]){
    box(g,'Reforço do olhal unido à parede',sx*.105,.134,0,.026,.026,.034,azul);
    cyl(g,'Olhal da alça',sx*.113,.130,0,.010,.023,inox,.38).rotation.z=Math.PI/2;
  }
  const a=new T.Mesh(new T.TorusGeometry(.113,.006,5,16,Math.PI),mat(inox,.38));
  a.name='Alça dobrada encaixada nos dois olhais';a.position.y=.130;a.rotation.x=Math.PI/2;g.add(a);
  haste(g,'Luva central sobre a alça',[-.024,.130,.111],[.024,.130,.111],.012,borracha,0);
  return g;
}
function frasco(p,n,x,y,z,c,tag,pump=false){
  const g=group(p,n,x,y,z);
  box(g,'Corpo de polietileno',0,.072,0,.072,.116,.058,c);
  box(g,'Borda moldada da base',0,.012,0,.069,.020,.055,c);
  const ombro=new T.Mesh(new T.CylinderGeometry(.49,1,1,4,1,false,Math.PI/4),mat(c));
  ombro.name='Ombro chanfrado e unido ao corpo';ombro.scale.set(.050,.029,.041);
  ombro.position.y=.143;g.add(ombro);
  cyl(g,'Pescoço rosqueado',0,.158,0,.016,.024,c);
  cyl(g,'Tampa anelada',0,.170,0,.020,.019,borracha);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    box(g,'Ranhura da tampa',Math.cos(a)*.0198,.170,Math.sin(a)*.0198,.003,.013,.005,0x375350).rotation.y=-a;
  }
  if(pump){
    cyl(g,'Haste do dosador',0,.184,0,.0085,.019,inox,.29);
    box(g,'Comando de pressão do dosador',0,.198,.009,.029,.012,.043,borracha);
    box(g,'Canal contínuo do bico',0,.191,.026,.019,.015,.013,borracha);
    rim(g,'Bocal do dosador',0,.184,.029,.005,0x162b30);
  }
  rotulo(g,tag,.064,.047,0,.081,.0296);
  return g;
}

export function criarUtensilioHigiene(tipo,{emMao=false}={}){
  const g=group(null,{pano:'Pano dobrado de limpeza',escova:'Escova manual de bancada',vassoura:'Vassoura de cerdas',esfregao:'Esfregão com tiras flexíveis'}[tipo]??'Utensílio de limpeza');
  if(tipo==='pano'){
    for(let i=0;i<3;i++)box(g,'Dobra do pano',.001*i,.005+i*.006,.002*i,.100,.008,.075,i===1?0x569a8c:menta);
    box(g,'Costura de reforço',0,.019,.031,.098,.002,.003,0xc1e2cb);
  }else if(tipo==='escova'){
    box(g,'Base de madeira',0,.009,0,.137,.033,.067,0xa86e48);
    for(let i=0;i<5;i++)box(g,'Fileira de cerdas',-.052+i*.026,-.019,0,.026,.031,.058,cerda);
    box(g,'Empunhadura',0,.047,0,.086,.020,.034,borracha);
    for(let i=0;i<5;i++)box(g,'Textura aderente sobre a empunhadura',(i-2)*.013,.056,0,.004,.004,.032,0x51726e);
    for(const x of [-.031,.031])box(g,'Pé da empunhadura',x,.033,0,.020,.028,.038,borracha);
  }else{
    const base=emMao?-.94:.032,topo=emMao?.41:1.382;
    cyl(g,'Cabo do utensílio',0,(base+topo)/2,0,.015,topo-base,amarelo);
    cyl(g,'Aderência do cabo',0,topo-.098,0,.023,.153,borracha);
    cyl(g,'Encaixe da cabeça do cabo',0,base+.038,0,.033,.10,azul);
    box(g,'Travessa da cabeça',0,base+.010,0,tipo==='vassoura'?.204:.153,.027,.077,azul);
    for(let i=0;i<7;i++){
      const mp=tipo==='esfregao';
      const tira=box(g,mp?'Tira do esfregão':'Feixe de cerdas',(i-3)*(mp?.028:.032),base-.018,0,mp?.028:.029,.050,mp?.108:.052,mp?(i%2?0x86c5b3:0xafdfc8):cerda);
      if(mp)tira.rotation.y=(i-3)*.16;
    }
  }
  ignorar(g);
  return g;
}

export function montarCarrinhoHigiene(pai,cor=azul){
  const g=group(pai,'Carrinho de limpeza equipado');
  box(g,'Base inferior do carrinho',0,.155,0,.54,.070,.40,cor);
  box(g,'Bandeja superior',0,.701,-.062,.425,.038,.276,cor);
  for(const x of [-.184,.184])haste(g,'Hastes fixas do puxador',[x,.710,-.186],[x,.778,-.222],.016,inox);
  haste(g,'Pegador revestido do carrinho',[-.195,.778,-.222],[.195,.778,-.222],.018,borracha,0);
  for(const x of [-.213,.213]){
    box(g,'Montante contínuo',x,.435,-.151,.028,.568,.032,inox,.45);
    box(g,'Montante contínuo',x,.435,.046,.026,.566,.028,inox,.45);
  }
  for(const [x,z,d,w] of [[-.198,-.065,.272,.026],[.198,-.065,.272,.026],[0,.069,.020,.405],[0,-.197,.020,.405]])
    box(g,'Borda de contenção da bandeja',x,.741,z,w,.054,d,cor);
  const rodas=[];
  for(const x of [-.212,.212])for(const z of [-.147,.147]){
    box(g,'Garfo do rodízio',x,.092,z,.055,.073,.060,inox,.45);
    const eixo=group(g,'Rodízio com eixo',x,.043,z);
    const o=cyl(eixo,'Roda de borracha',0,0,0,.043,.041,borracha);o.rotation.z=Math.PI/2;
    for(const lado of [-1,1]){
      const cubo=cyl(eixo,'Cubo e bucha da roda',lado*.022,0,0,.023,.006,inox,.4);cubo.rotation.z=Math.PI/2;
      const porca=cyl(eixo,'Porca do eixo',lado*.026,0,0,.008,.005,azul);porca.rotation.z=Math.PI/2;
    }
    rodas.push(eixo);
  }
  balde(g,'Balde oco da equipe',-.083,.192,.005);
  const p=criarUtensilioHigiene('pano');p.position.set(.121,.199,.093);g.add(p);
  const esfregao=criarUtensilioHigiene('esfregao');esfregao.position.set(.288,.072,-.12);g.add(esfregao);
  const vassoura=criarUtensilioHigiene('vassoura');vassoura.position.set(-.285,.049,-.129);g.add(vassoura);
  for(const x of [-.27,.27])box(g,'Abraçadeira lateral do cabo',x,.637,-.14,.12,.049,.065,borracha);
  frasco(g,'Frasco de sabão',-.125,.724,-.041,0xeac875,'SABÃO',true);
  frasco(g,'Frasco de detergente',-.029,.724,-.041,0x65ac77,'DETERGENTE');
  frasco(g,'Frasco de limpador genérico',.069,.724,-.040,0x6fafd1,'LIMPADOR');
  const escova=criarUtensilioHigiene('escova');escova.position.set(.102,.752,.039);g.add(escova);
  ignorar(g);
  return {visual:g,atualizar({t=0,velocidade=0}={}){for(const r of rodas)r.rotation.x=t*9*velocidade;},esfregao,vassoura,escova};
}

export function montarLixeiraHigiene(pai,setor,{x=0,y=0,z=0,giro=0}={},tipo='pedal'){
  const g=group(pai,'Lixeira de resíduos comuns — '+setor,x,y,z);g.rotation.y=giro;
  const cor=tonsLixeira[setor]??azul;
  for(const x of [-.137,.137])for(const z of [-.132,.132])cyl(g,'Sapata emborrachada apoiada',x,.011,z,.046,.022,borracha);
  box(g,'Base estável',0,.044,0,.412,.060,.391,borracha);
  box(g,'Fundo interno',0,.100,0,.379,.065,.361,borracha);
  for(const x of [-.147,.147])box(g,'Parede interna do saco ajustada à carcaça',x,.366,0,.009,.521,.333,0x394a45);
  for(const z of [-.145,.145])box(g,'Revestimento interno do saco',0,.366,z,.305,.521,.010,0x374744);
  box(g,'Forro do fundo',0,.135,0,.306,.009,.291,0x41534c);
  for(const z of [-.171,.171])box(g,'Frente/fundo',0,.365,z,.395,.55,.044,cor);
  for(const x of [-.173,.173])box(g,'Parede lateral',x,.365,0,.057,.55,.360,cor);
  for(const z of [-.163,.163])box(g,'Aro que prende o saco',0,.642,z,.403,.045,.070,borracha);
  for(const x of [-.168,.168])box(g,'Aro que prende o saco',x,.642,0,.062,.045,.291,borracha);
  const conteudo=group(g,'Saco de resíduos dentro da lixeira',0,.14,0);
  conteudo.visible=false;
  for(const [x,z,y,w,d,h] of [[0,0,.28,.133,.123,.26],[-.077,.053,.35,.063,.068,.146],[.063,-.055,.40,.075,.068,.136]]){
    mesh(conteudo,'bulb','Volume de resíduos',x,y,z,w,h,d,0x263531);
  }
  const tampa=group(g,'Tampa articulada da lixeira',0,.666,-.171);
  box(tampa,'Tampa',0,.017,.171,.416,.039,.400,cor);
  box(tampa,'Borda frontal da tampa',0,-.005,.367,.390,.037,.031,borracha);
  box(tampa,'Vinco superior para escoar água',0,.038,.170,.335,.006,.302,cor);
  box(tampa,'Pegador frontal da tampa',0,.035,.357,.151,.020,.033,borracha);
  for(const x of [-.125,.125])box(tampa,'Lingueta que se apoia no eixo',x,.004,.012,.052,.044,.047,borracha);
  for(const x of [-.125,.125])cyl(g,'Pino de dobradiça',x,.668,-.178,.022,.059,inox,.40).rotation.z=Math.PI/2;
  const pedal=group(g,'Pedal com eixo na base',0,.052,.164);
  box(pedal,'Corpo do pedal',0,-.005,.063,.134,.024,.127,inox,.45);
  for(const z of [.052,.076,.100])box(pedal,'Tira antiderrapante do pedal',0,.008,z,.108,.005,.011,borracha);
  for(const x of [-.052,.052])cyl(g,'Eixo transversal do pedal',x,.052,.165,.017,.030,inox,.35).rotation.z=Math.PI/2;
  rotulo(g,'RESÍDUOS COMUNS',.274,.078,0,.440,.194);
  if(tipo==='cesto')g.scale.set(.85,.81,.86);
  if(tipo==='seletiva'){
    box(g,'Faixa da coleta seletiva',0,.490,.194,.291,.028,.003,0xf2c65f);
    rotulo(g,'COLETA SELETIVA',.274,.078,0,.440,.198, '#253c28','#f2ebba');
  }
  g.userData.tipoLixeira=tipo;
  ignorar(g);
  let abertura=0;
  return {g,tampa,definirVolume(volume,capacidade){
    conteudo.visible=volume>0;conteudo.scale.y=.25+.75*Math.min(1,volume/Math.max(1,capacidade));
  },atualizar(aberta,dt=.016){
    const v=aberta?1:0;abertura+=(v-abertura)*(1-Math.exp(-15*dt));if(Math.abs(abertura-v)<.001)abertura=v;
    tampa.rotation.x=-1.08*abertura;
    pedal.rotation.x=.25*abertura;
    g.userData.aberta=abertura>.025;
  }};
}
function garrafa(g,vinho){
  const vidro=vinho?0x496037:0x6b754c;
  const gar=group(g,'Garrafa deitada',0,.044,0);gar.rotation.z=Math.PI/2;
  const perfil=[[0,.003],[.035,.003],[.041,.012],[.042,.030],[.042,.183],[.037,.204],[.025,.226],[.019,.245],[.019,.268],[.023,.270],[.023,.278],[.016,.279],[.013,.272],[.013,.247],[.020,.227],[.034,.203],[.037,.183],[.037,.030],[.032,.012],[0,.012]];
  faixaLathe(gar,'Garrafa vazia com o gargalo aberto',perfil,24,vidro,.15);
  if(typeof document!=='undefined')gar.add(etiquetaCurva({perfil,yMin:.067,yMax:.155,segmentos:24,angulo:2.33,titulo:vinho?'VINHO':'BEBIDA',subtitulo:'',faixa:vinho?'#546849':'#95552f',fundo:'#e8d9b4'}));
  else faixaLathe(gar,'Faixa fina de papel curvada',[[.04235,.067],[.04235,.155]],24,0xe8d9b4);
}
function farmacia(g){
  const c=0xdfebdf;
  box(g,'Cartucho de papelão',0,.030,0,.133,.058,.090,c);
  box(g,'Tarja azul do cartucho',-.041,.061,0,.032,.003,.09,0x528b9b);
  const tag=rotulo(g,'FARMÁCIA',.097,.037,.015,.062,.002);if(tag?.geometry===geo.plane)tag.rotation.x=-Math.PI/2;
  box(g,'Aba já aberta',.074,.039,0,.034,.011,.085,c).rotation.z=.46;
}
function prato(g){
  cyl(g,'Pé do prato',0,.008,0,.074,.012,0xc3cfc6);
  mesh(g,'cone','Prato com fundo',0,.019,0,.096,.018,.096,0xe5e7d4);
  rim(g,'Borda do prato',0,.027,0,.084,0xd4decd);
  for(let i=0;i<4;i++)mesh(g,'bulb','Restos do prato',Math.cos(i*1.7)*.046,.029,Math.sin(i*1.7)*.044,.014,.008,.010,i%2?0xbf7854:0x7b8153);
}
function embalagem(g){
  box(g,'Embalagem dobrada',0,.020,0,.147,.028,.109,0xc99c62);
  box(g,'Vinco do papel amassado',0,.035,-.01,.131,.019,.061,0xdbb381).rotation.y=-.10;
  box(g,'Lacre de papel',0,.046,-.01,.038,.004,.087,0x779d82).rotation.y=-.13;
}
export function criarResiduoVisual(tipo,setor){
  const g=group(null,'Resíduo no chão — '+tipo);
  const k=String(tipo??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  if(montarResiduoVariado(g,k) || (k==='papel'&&montarResiduoVariado(g,'papel_amassado')) || (k==='copo'&&montarResiduoVariado(g,'copo_descartavel'))){}
  else if(/garrafa|vinho|bebida/.test(k))garrafa(g,/vinho/.test(k));
  else if(/caixa|cartucho|remedio|farmac/.test(k)||(!k&&setor==='farmacia'))farmacia(g);
  else if(/prato|resto/.test(k))prato(g);
  else if(k==='casca'){
    mesh(g,'bulb','Casca colorida',0,.017,0,.102,.017,.024,0xcc9e46).rotation.y=.45;
  }else embalagem(g);
  ignorar(g);return g;
}


const DADOS_SETORES={
  loja:{ref:[.95,1.38],limites:[-6.12,6.12,-14,4.68]},
  farmacia:{ref:[23.87,-8.77],limites:[20.15,28.85,-36.35,-7.72]},
  praca:{ref:[26.23,6.35],limites:[21.75,29.04,-6.0,8.7]},
  festas:{ref:[33.48,21.35],limites:[24.75,39.88,14.5,29.38]},
};
function pontoChao(dado,setor){
  const {ref,limites:l}=DADOS_SETORES[setor];
  if(Number.isFinite(dado.x)&&Number.isFinite(dado.z)&&dado.x>=l[0]&&dado.x<=l[1]&&dado.z>=l[2]&&dado.z<=l[3])return [dado.x,dado.z];
  const a=((dado.semente??dado.id??0)*.61803398875)%1*Math.PI*2;
  const r=.16+.96*(((dado.id??0)*.371)%1);
  return [ref[0]+Math.cos(a)*r,ref[1]+Math.sin(a)*r];
}

export function montarResiduosHigiene(pai,setor){
  const pontos=HIGIENE_PONTOS_LIXEIRA[setor];
  if(!pontos)return null;
  const ramo=group(pai,'Resíduos e lixeiras — '+setor);
  const lixeiras=new Map(),itens=new Map();
  let chao=[];
  function atualizar({t=0,dt=.016,baixo=false,camera,registro,visivel=true,coletando=null}={}){
    ramo.visible=visivel;
    if(!visivel)return;
    const pos=camera?.position;
    if(registro){
      const compradas=registro.lixeiras??[],presentes=new Set();
      for(let i=0;i<compradas.length&&i<pontos.length;i++){
        const {id,tipo,volume,capacidade}=compradas[i];
        let d=lixeiras.get(id);
        if(d&&d.tipo!==tipo){d.modelo.g.removeFromParent();lixeiras.delete(id);d=null;}
        if(!d){
          d={modelo:montarLixeiraHigiene(ramo,setor,pontos[i],tipo),tipo,volume,limite:0};
          d.modelo.g.userData.idLixeira=id;
          lixeiras.set(id,d);
        }else if(volume!==d.volume){
          d.volume=volume;
          d.limite=coletando?.id===id?0:t+(baixo?.62:1.06);
        }
        d.modelo.g.position.set(pontos[i].x,pontos[i].y,pontos[i].z);
        d.modelo.g.userData.volume=volume;d.modelo.definirVolume(volume,capacidade);presentes.add(id);
      }
      for(const [id,d] of lixeiras)if(!presentes.has(id)){d.modelo.g.removeFromParent();lixeiras.delete(id);}
      // Grafo limitado às peças mais próximas. A contagem integral continua na simulação.
      const dist=(x,z)=>pos?(x-pos.x)**2+(z-pos.z)**2:0;
      const raio2=baixo?10**2:18**2;
      chao=(registro.chao??[]).map(i=>{
        const [x,z]=pontoChao(i,setor);return {i,x,z,s:dist(x,z)};
      }).filter(a=>a.s<raio2).sort((a,b)=>a.s-b.s).slice(0,baixo?12:30);
      const atuais=new Set();
      for(const {i,x,z} of chao){
        let item=itens.get(i.id);atuais.add(i.id);
        if(item&&item.userData.tipo!==i.tipo){item.removeFromParent();item=null;itens.delete(i.id);}
        if(!item){
          item=criarResiduoVisual(i.tipo,setor);
          item.userData.idResiduo=i.id;item.userData.tipo=i.tipo;
          item.rotation.y=((i.semente??i.id??0)*.61803398875)%1*Math.PI*2;
          ramo.add(item);itens.set(i.id,item);
        }
        item.position.set(x,pontos[0].y+.001,z);
      }
      for(const [id,item] of itens)if(!atuais.has(id)){item.removeFromParent();itens.delete(id);}
    }
    for(const [id,d] of lixeiras)d.modelo.atualizar(coletando?.id===id?coletando.progresso>.10&&coletando.progresso<.88:t<d.limite,dt);
  }
  return {ramo,atualizar,lixeiras,itens};
}
