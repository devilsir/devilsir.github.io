import {THREE as T} from './three-atlas.js';
import {V,grupo,malha,bola,mat,camera,pin,aparecer,s} from './formas.js';
import {prepararCorpo,corpo,corpoVestido,mamas,vulva,rotVulva,vidro,malhasDoTronco} from './corpos.js';
import {campoFem,feminizar} from './figura.js';
import {pelve} from './pelve.js';
import {eixoPeniano} from './masculino.js';
import {ajustarReto} from './neutro.js';

import {uniforme} from './uniforme.js';
import {materialAnatomia,vida,respirar} from './vida.js';
import {palcoChao} from './luz.js';

const dados=globalThis.atlasBin;
const ler=async n=>JSON.parse(new TextDecoder().decode(await dados(n)));
const texto=ler('rotulos');
const pecas=['roupa','pele','gordura','musculos','orgaos','vasos','nervos','esqueleto'];
export const nomes=['Roupa','Pele','Gordura','Músculos','Órgãos','Vasos','Nervos','Ossos'];
const guias=[
  ['Modelo vestido','Escolha uma camada para ver o corpo por dentro. Ative “Combinar” para sobrepor estruturas e comparar suas posições.'],
  ['Superfície corporal','Use as vistas para observar a pele, a região glútea e o períneo. A aba Reprodução mostra as estruturas externas e internas em detalhe.'],
  ['Tecido adiposo','A gordura subcutânea fica sob a pele. Sua distribuição varia entre pessoas. Observe os lóbulos no tronco e nos membros.'],
  ['Músculos e tendões','Os tendões transmitem força dos músculos aos ossos. Em Fisiologia, abra Movimento muscular para acompanhar uma flexão e uma extensão do cotovelo.'],
  ['Órgãos internos','Observe a posição dos órgãos no tórax, no abdômen e na pelve. A aba Fisiologia mostra os trajetos e os movimentos em cortes ampliados.'],
  ['Rede vascular','As artérias conduzem sangue para fora do coração. As veias trazem o sangue de volta. A camada também inclui vasos linfáticos.'],
  ['Rede nervosa','Siga a medula espinhal e as ramificações dos nervos até os membros. Combine com Ossos para observar as relações com a coluna vertebral.'],
  ['Esqueleto e articulações','Localize os ossos do crânio, do tronco e dos membros. Combine com Músculos para ver as estruturas que participam do movimento.']
];
export const camadas=pecas.map((id,i)=>[id,nomes[i],['camisa','folha','rede','forca','orgaos','pulso','mama','osso'][i],i===1?['Frente','Costas','Períneo','Glúteos','Tronco']:['Corpo','Tronco','Cabeça','Braço','Perna','Costas']]);
export const ehCamada=id=>pecas.includes(id);
export const lerCamada=id=>{const [titulo,texto]=guias[pecas.indexOf(id)];return {titulo,texto}};

async function textura(n,cor=true){
  const bitmap=await createImageBitmap(new Blob([await dados(n+'.jpg')],{type:'image/jpeg'}),{imageOrientation:'flipY'});
  const tx=new T.Texture(bitmap);
  tx.colorSpace=cor?T.SRGBColorSpace:T.NoColorSpace;
  tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.needsUpdate=true;
  tx.addEventListener('dispose',()=>bitmap.close());return tx;
}
async function tecido(g,id,nome,map=null,cor=true,extras={},parte=null){
  const [p,n,u,i,c]=await Promise.all(['p','n','u','i',...(cor?['c']:[])].map(k=>dados(id+'_'+k+'.bin')));
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(new Float32Array(p),3));
  geo.setAttribute('normal',new T.BufferAttribute(new Int16Array(n),4,true));
  geo.setAttribute('uv',new T.BufferAttribute(new Float32Array(u),2));
  if(c)geo.setAttribute('color',new T.BufferAttribute(new Uint8Array(c),4,true));
  geo.setIndex(new T.BufferAttribute(new Uint32Array(i),1));
  if(parte)feminizar(geo,parte,1000);
  const material=new T.MeshStandardMaterial({map,vertexColors:cor,side:T.DoubleSide,roughness:.78,...extras});
  material.onBeforeCompile=respirar;
  const o=malha(g||new T.Group(),nome,geo,material);o.scale.setScalar(1000);return o;
}
async function vestido(g,fem){
  await prepararCorpo();corpoVestido(g,fem);
  return uniforme(g,tecido,malhasDoTronco(fem),fem);
}
export async function anatomia(g,id,fem=false,selecionar=null,silhueta=false){
  const base='a_'+id;
  const [j,p,n,c,ix,rot]=await Promise.all([ler(base+'.json'),...['p','n','c','i'].map(k=>dados(base+'_'+k+'.bin')),texto]);
  const q=new Uint16Array(p),k=q.length/4,P=new Float32Array(k*3),I=new Uint32Array(ix);
  const clr=new Uint8Array(c),cores=new Float32Array(k*3),N=new Int8Array(n);
  for(let i=0;i<k;i++)for(let a=0;a<3;a++){
    const t=i*4+a;
    P[3*i+a]=1000*(j.min[a]+q[t]/65535*(j.max[a]-j.min[a]));
    cores[3*i+a]=(clr[t]/255)**2;
  }
  if(silhueta)for(let i=0;i<P.length;i+=3){const c=campoFem(P[i],P[i+1],P[i+2],'dentro');P[i]=c[0];P[i+2]=c[2]}
  const pos=new T.BufferAttribute(P,3),nor=new T.BufferAttribute(N,4,true),cor=new T.BufferAttribute(cores,3);
  const comum=materialAnatomia(id);
  const lista={};
  let masculino=false;
  for(const it of j.pecas){
    const chave=it.nome;
    if(chave==='Testículos')masculino=true;
    if(chave==='Reto e canal anal')masculino=false;
    if(selecionar&&!selecionar.includes(chave))continue;
    if(id==='orgaos'&&fem&&(masculino||['bexiga','Reto e canal anal','Esfíncter anal interno','Esfíncter anal externo','Corpo perineal','Levantador do ânus','Músculo puborretal','Músculos do períneo'].includes(chave)))continue;
    if(fem&&id!=='orgaos'&&/testicul|prostát|penian|escrota|deferent|cavernoso/i.test(chave))continue;
    const geo=new T.BufferGeometry(),ind=I.subarray(it.ini,it.ini+it.num);
    if(id==='orgaos'&&/^(Reto e canal anal|Esfíncter anal|Músculo puborretal|Levantador do ânus)/.test(chave)){
      const vertices=new Set(ind);
      for(const v of vertices){P[v*3+1]*=.001;P[v*3+2]*=.001}
      ajustarReto(chave,P,ind);
      for(const v of vertices){P[v*3+1]*=1000;P[v*3+2]*=1000}
    }
    geo.setAttribute('position',pos);geo.setAttribute('normal',nor);geo.setAttribute('color',cor);geo.setIndex(new T.BufferAttribute(ind,1));
    const material=chave==='pericardio'?mat(0xefcbba,.21,2):comum;
    const o=malha(g,it.rotulo||rot[chave]||chave,geo,material);
    o.userData.id=chave;lista[chave]=o;
  }
  return lista;
}
async function criar(g,id,fem){
  if(id==='roupa')return vestido(g,fem);
  if(id==='pele'){
    await prepararCorpo();corpo(g,fem);
    if(fem)vulva(g);else eixoPeniano(g).anima(0,'superficie');
    return;
  }
  if(id==='gordura'){
    const [a,b,c]=await Promise.all([textura('gord_c'),textura('gord_b'),textura('gord_ca',false)]);
    const parte=fem?'gordura':null;
    await Promise.all([tecido(g,'gordura_c','Gordura subcutânea da cabeça',a,false,{alphaMap:c,alphaTest:.5},parte),tecido(g,'gordura_b','Tecido adiposo subcutâneo',b,false,{},parte)]);
    return;
  }
  const partes=await anatomia(g,id,fem,null,fem);
  if(id==='orgaos'&&fem){
    pelve(g).mostra('completo');mamas(g);
    for(const d of [-1,1]){
      const q=V(40*d,990,-10);
      const a=V(36*d,966,10);
      const b=V(26*d,931,27);
      const p=V(15*d,923,38);
      malha(g,'Ureter',new T.TubeGeometry(new T.CatmullRomCurve3([q,a,b,p]),20,2,8),0x72bcb4);
    }
  }
  if(id==='musculos'){
    const [map,ids,j]=await Promise.all([textura('rosto_m'),dados('face_id.bin'),ler('face.json')]);
    const face=await tecido(g,'face','Músculos da face',map,false,{},fem?'dentro':null);
    const mapa=new Uint8Array(ids);
    face.userData.identificar=uv=>j.nomes[mapa[Math.min(j.a-1,Math.floor((1-uv.y)*j.a))*j.l+Math.min(j.l-1,Math.floor(uv.x*j.l))]-1]||'Músculos da face';
    await tecido(g,'musculo_base','Músculos profundos',null,true,{},fem?'dentro':null);
  }
  return partes;
}
const enquadra=[
  camera([0,846,41],[.12,.02,1],1810,760),
  camera([0,1137,61],[.16,.08,1],760,685),
  camera([0,1535,61],[.25,.04,1],411,346),
  camera([228,1036,23],[.33,.04,1],837,369),
  camera([85,462,47],[.26,.06,1],999,509),
  camera([0,846,41],[-.11,.03,-1],1810,760)
];
const peleCams=[enquadra[0],enquadra[5],camera([0,824,21],[0,-1,-.48],201,213,[0,-.48,1]),camera([0,880,-48],[0,-.11,-1],385,470),enquadra[1]];
const rotulos={
  pele:[pin('Tórax',[-63,1251,88],-1),pin('Abdômen',[35,1054,102]),pin('Coxa',[-81,692,69],-1)],
  musculos:[pin('Peitoral maior',[-65,1274,118],-1),pin('Bíceps braquial',[199,1216,74]),pin('Reto do abdômen',[-23,1096,115],-1),pin('Quadríceps',[99,649,95]),pin('Tibial anterior',[-102,245,59],-1)],
  esqueleto:[pin('Crânio',[0,1592,97],-1),pin('Costelas',[96,1244,60]),pin('Pelve',[-71,923,46],-1),pin('Fêmur',[103,657,53]),pin('Tíbia',[-111,307,64],-1)],
  orgaos:[pin('Encéfalo',[7,1615,82]),pin('Pulmão direito',[-83,1260,80],-1),pin('Coração',[20,1267,75]),pin('Fígado',[-72,1142,72],-1),pin('Estômago',[54,1126,67]),pin('Intestino grosso',[-94,1002,71],-1)],
  nervos:[pin('Plexo braquial',[-151,1338,50],-1),pin('Medula espinhal',[0,1207,-13]),pin('Nervo mediano',[-248,900,40],-1),pin('Nervo ciático',[94,682,14])],
  vasos:[pin('Carótida',[-24,1455,37],-1),pin('Aorta',[0,1207,26]),pin('Vasos do antebraço',[-250,944,34],-1),pin('Vasos femorais',[94,705,66])]
};
// Nomes das vistas de perto. 'e' usa só o lado esquerdo do corpo; o ponto sai da superfície voltada para a câmera.
const deperto={
  esqueleto:{1:['esterno','costelas:e','cintura_escapular:e','pelve:e'],3:['cintura_escapular:e','ossos_bracos:e','ossos_maos:e'],4:['ossos_pernas:e','patelas:e','ossos_pes:e'],5:['coluna','cintura_escapular:e','pelve:e','ossos_pernas:e']},
  orgaos:{1:['pulmao_direito','coracao','figado','estomago','intestino_grosso','diafragma'],2:['cerebro','laringe','traqueia','glandulas_salivares:e'],5:['pulmao_direito','rins:e','cerebelo','intestino_grosso']},
  vasos:{1:['Aorta','Veia cava inferior','Veia cava superior','Artéria axilar:e','Artéria ilíaca externa:e','Artérias renais:e'],2:['Artéria carótida comum:e','Veia jugular interna:e','Artéria temporal superficial:e','Seios venosos do crânio'],3:['Artéria axilar:e','Artéria braquial:e','Artéria radial:e','Artéria ulnar:e','Veia cefálica:e','Arcos palmares:e'],4:['Artéria femoral:e','Artéria tibial anterior:e','Veia safena magna:e','Artérias do pé:e'],5:['Artéria poplítea:e','Artéria femoral profunda:e','Artéria subclávia:e']}
};
const cabecaOssea=[pin('Osso frontal',[-22,1644,128],-1),pin('Órbita',[27,1580,116]),pin('Maxila',[-16,1538,134],-1),pin('Mandíbula',[-14,1506,128],-1),pin('Vértebras cervicais',[8,1440,18])];
const musculosDePerto={
  1:[pin('Peitoral maior',[-65,1274,118],-1),pin('Deltoide',[186,1330,30]),pin('Reto do abdômen',[-23,1096,115],-1),pin('Oblíquo externo',[112,1075,62])],
  3:[pin('Deltoide',[196,1330,30]),pin('Bíceps braquial',[199,1216,74]),pin('Flexores do antebraço',[236,1010,45])],
  4:[pin('Quadríceps',[99,649,95]),pin('Tibial anterior',[108,300,62]),pin('Gastrocnêmio',[62,330,10],-1)],
  5:[pin('Trapézio',[-40,1360,-58],1),pin('Latíssimo do dorso',[98,1150,-48],-1),pin('Glúteo máximo',[-72,890,-96],1),pin('Isquiotibiais',[88,620,-44],-1),pin('Gastrocnêmio',[-104,330,-52],1)]
};
function rotuloDaMalha(o,esquerdo,vista){
  const p=o.geometry.attributes.position,ix=o.geometry.index.array,a=V(),v=V(),passo=Math.max(1,Math.floor(ix.length/4000));
  const alto=vista.altura*.42,vale=()=>(!esquerdo||v.x>18)&&Math.abs(v.y-vista.alvo.y)<alto;
  let n=0;
  for(let i=0;i<ix.length;i+=passo){v.fromBufferAttribute(p,ix[i]);if(vale()){a.add(v);n++}}
  if(!n)return null;
  a.divideScalar(n);
  let melhor=null,nota=-1e9;
  for(let i=0;i<ix.length;i+=passo){
    v.fromBufferAttribute(p,ix[i]);if(!vale())continue;
    const frente=v.dot(vista.dir),d=v.clone().sub(a),longe=d.addScaledVector(vista.dir,-d.dot(vista.dir)).length();
    const f=frente*.6-longe;if(f>nota){nota=f;melhor=v.clone()}
  }
  const lado=V().crossVectors(vista.up,vista.dir).dot(melhor.clone().sub(vista.alvo));
  return pin(o.name,melhor,lado<0?-1:1);
}

// Batimento e respiração do peito, em 72 e 14 ciclos por minuto.
function animarPeito(partes){
  const centro=new Map(),v=V();
  const meio=o=>{
    if(!centro.has(o)){
      const b=new T.Box3(),ix=o.geometry.index.array,p=o.geometry.attributes.position;
      for(let i=0;i<ix.length;i+=5)b.expandByPoint(v.fromBufferAttribute(p,ix[i]));
      centro.set(o,b.getCenter(V()));
    }
    return centro.get(o);
  };
  const escala=(o,x,y,z,c)=>{o.scale.set(x,y,z);o.position.set(c.x*(1-x),c.y*(1-y),c.z*(1-z))};
  const peca=n=>partes.map(p=>p?.[n]).find(Boolean),coracao=peca('coracao');
  const juntos=['coracao','pericardio','gordura_coracao','coronarias','veias_coracao'].map(peca).filter(Boolean);
  return (bate,ar)=>{
    if(coracao)for(const o of juntos)escala(o,1-bate,1-.8*bate,1-bate,meio(coracao));
    for(const n of ['pulmao_direito','pulmao_esquerdo']){
      const o=peca(n);if(!o)continue;
      const c=meio(o).clone();c.y+=90;escala(o,1+ar*.045,1+ar*.055,1+ar*.05,c);
    }
    for(const [n,d] of [['diafragma',1],['figado',.8],['estomago',.55],['baco',.6],['vesicula',.7]]){const o=peca(n);if(o)o.position.y=-11*ar*d}
  };
}
export const temNoCorpo=(id,vista)=>camadas.find(c=>c[0]===id)[3].indexOf(vista);
export async function montarCamadas(g,sx,id,selecionadas){
  const fem=sx==='f',vis=selecionadas.filter(ehCamada);
  let modo=0;
  const grupos={},partes=[];
  for(const k of vis){
    const bloco=grupo(g);
    grupos[k]=bloco;
    partes.push(await criar(bloco,k,fem));
  }
  // sozinhos, órgãos, vasos e nervos ganham o contorno do corpo para não flutuar no vazio
  if(vis.length===1&&['orgaos','vasos','nervos'].includes(id)){await prepararCorpo();vidro(g,fem,null,id==='orgaos'?.62:.44)}
  palcoChao(g,vis.includes('roupa')?-17:0);
  const cam=()=>id==='pele'?peleCams[modo]:enquadra[modo];
  for(const k of vis){
    const i=pecas.indexOf(k);
    const translucido=vis.some(e=>pecas.indexOf(e)>i)&&i<5;
    aparecer(grupos[k],translucido?(k==='musculos'?.36:k==='orgaos'?.50:.18):1);
  }
  const peito=animarPeito(partes),prontos=new Map();
  function nomesDePerto(){
    if(vis.length>1)return [];
    if(id==='musculos')return (musculosDePerto[modo]||[]).map(r=>fem?{...r,p:V(...campoFem(...r.p,'dentro'))}:r);
    if(id==='esqueleto'&&modo===2)return cabecaOssea;
    if(!prontos.has(modo))prontos.set(modo,(deperto[id]?.[modo]||[]).map(k=>{const [n,e]=k.split(':'),o=partes[0]?.[n];return o&&rotuloDaMalha(o,!!e,cam())}).filter(Boolean));
    return prontos.get(modo);
  }
  function marcas(){
    if(id==='pele'&&modo===2)return fem?rotVulva:[pin('Ânus',[0,841,-41]),pin('Períneo',[0,825,0],-1),pin('Escroto',[17,798,87])];
    if(id==='pele'&&modo===3)return [pin('Sulco interglúteo',[0,902,-62]),pin('Região glútea',[67,870,-88],-1),pin('Ânus',[0,841,-41])];
    if(modo===0)return (rotulos[id]||[]).map(r=>fem?{...r,p:V(...campoFem(r.p.x??r.p[0],r.p.y??r.p[1],r.p.z??r.p[2],'dentro'))}:r);
    return id==='pele'?[]:nomesDePerto();
  }
  return {mudar:m=>{modo=m},animar:()=>{},marcas,cameraAtual:cam,mesmoPalco:()=>true,
    viver(t){
      const b=t*1.2%1,g=(x,a,l)=>Math.exp(-(((x-a)/l)**2)),bate=.075*g(b,.12,.07)+.03*g(b,.34,.06),ar=.5-.5*Math.cos(t*2*Math.PI*14/60);
      vida.tempo.value=t;vida.folego.value=ar;peito(bate,ar);
    }};
}