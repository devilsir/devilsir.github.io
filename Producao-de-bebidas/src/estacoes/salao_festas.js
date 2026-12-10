import * as THREE from '../../vendor/three.module.js';
import { grupo } from '../render/kit.js';
import { agruparMalhasEstaticas } from './lotes_campus.js';
import { montarConvidadosSalao } from './salao_convidados.js';
import { pisoPalco,colisoesPalco,montarPortasSalao } from './geometria_salao.js';
export { pisoPalco,PORTAS_SALAO,BASE_PALCO_SALAO } from './geometria_salao.js';

const X=32,Z=21;
export const AREA_SALAO=[24.7,39.92,14.45,29.42];
export const AREA_COBERTA_SALAO=[24.82,34.34,14.57,29.31];
export const AREA_PISCINA_SALAO=[35.01,38.81,17.58,24.24];
export const ENTRADA_SALAO=[32,14.45];
export const INICIO_SALAO=[32,0,15.3];

const FESTAS={
  aniversario:{cor:0xffac80,bolo:true},confraternizacao:{cor:0xe8ba74,comida:true},
  encontro:{cor:0x9dc5a7,comida:true},
};
const CORES_BEBIDAS={vinho:0x8c2743,cerveja:0xe2a132,refrigerante:0x9e4824,cafe:0x543824,hidromel:0xe9b659,cachaca:0xe8bf77,uisque:0xc67432,vodca:0xbddef0,gim:0xa7cfaf,iogurte:0xf2dfd1,kombucha:0xe3904c};
const decor=[0xa65654,0x4b7875,0xc8a456,0x9b6e80,0x628666,0xbb7555];
const madeira=0x805638, creme=0xe1cba6, telha=0x8d5140, pedra=0xb5aa8f, escura=0x35403b;
const limite=(n,a,b)=>Math.min(b,Math.max(a,n));
export function montarSalaoFestas(pai,{s,add,bloco,placa}){
  const raiz=add(pai,grupo('Salão de festas • salão e pátio'),X,0,Z);
  const predio=add(raiz,grupo('Salão coberto de madeira, tijolo e vidro'),0,0,0);
  const piscina=add(raiz,grupo('Piscina encaixada no pátio'),0,0,0);
  const churras=add(raiz,grupo('Churrasqueira e bancada externa'),0,0,0);
  const festa=add(raiz,grupo('Convidados da reserva'),0,0,0);
  const estaticas=[];
  const colisoes=[], geometrias=new Set(), materiais=new Set(), compartilhadas=new Map();
  const parte=(nome,cria)=>{if(!compartilhadas.has(nome)){const g=cria();compartilhadas.set(nome,g);geometrias.add(g)}return compartilhadas.get(nome)};
  const mat=(cor,opts={})=>{const m=new THREE.MeshStandardMaterial({color:cor,roughness:.69,...opts});materiais.add(m);return m};
  const bas=(cor,opts={})=>{const m=new THREE.MeshBasicMaterial({color:cor,...opts});materiais.add(m);return m};
  const cubo=parte('cubo',()=>new THREE.BoxGeometry(1,1,1)), cil=parte('cil',()=>new THREE.CylinderGeometry(1,1,1,12)), bola=parte('bola',()=>new THREE.SphereGeometry(1,12,8));
  const caixa=(g,m,x,y,z,w,h,d,ry=0)=>peca(g,cubo,m,x,y,z,w,h,d,ry);
  function peca(g,geo,m,x,y,z,w,h,d,ry=0){const o=add(g,new THREE.Mesh(geo,m),x,y,z);o.scale.set(w,h,d);o.rotation.y=ry;o.receiveShadow=true;estaticas.push(o);return o;}
  function b(g,w,h,d,x,y,z,key='madeiraClara',cor=madeira){const o=bloco(g,w,h,d,x,y,z,key,cor);o.castShadow=false;geometrias.add(o.geometry);return o;}
  function placaDoSalao(parent,w,h,x,y,z,titulo,sub,angulo=Math.PI){
    const o=placa(parent,w,h,x,y,z,titulo,sub,angulo);
    o?.traverse(m=>{if(m.geometry)geometrias.add(m.geometry);if(m.material&&!m.userData.matKey)materiais.add(m.material)});
    return o;
  }
  const obst=(x0,x1,z0,z1)=>colisoes.push([X+x0,X+x1,Z+z0,Z+z1]);
  const mMadeira=mat(madeira),mPapel=mat(0xe4d0b2),mFerro=mat(escura,{metalness:.44,roughness:.43}),mCobre=mat(0xbb8c50,{metalness:.48}),
    mPorcelana=mat(0xf6ead6,{roughness:.33}),mVerde=mat(0x406b47),mFolha=mat(0x688f52),mPalha=mat(0xd4a763),mAmbar=mat(0x624230,{roughness:.28}),
    mCopo=mat(0xb3d3d4,{roughness:.24,transparent:true,opacity:.50,depthWrite:false}),mSuco=mat(0x8c2743,{roughness:.28}),mTinto=mat(0x4b303f,{roughness:.34});
  const mLanterna=bas(0xffdcaa,{toneMapped:false}),mFesta=bas(0xffb371,{toneMapped:false}),mAlvenaria=mat(0xb77f62);
  const mTelha=mat(telha),mFolhaTonal=mat(0x7a9d65),mTijolo=mat(0x9d674c),mJuntaTijolo=mat(0xb7a085),mGrelha=mat(0x534d44,{metalness:.68,roughness:.42});
  const matTecido=decor.map(c=>mat(c,{side:THREE.DoubleSide}));
  const batch=new Map();
  function ins(g,geo,material,x,y,z,w,h,d,ay=0,ax=0,az=0){
    let porGeo=batch.get(g);if(!porGeo)batch.set(g,porGeo=new Map());
    let porMat=porGeo.get(geo);if(!porMat)porGeo.set(geo,porMat=new Map());
    let lista=porMat.get(material);if(!lista)porMat.set(material,lista=[]);
    lista.push([x,y,z,w,h,d,ay,ax,az]);
  }
  function flush(){
    const dummy=new THREE.Object3D();
    for(const [g,gg] of batch)for(const [geo,mm] of gg)for(const [m,list] of mm){
      const obj=new THREE.InstancedMesh(geo,m,list.length);obj.receiveShadow=true;obj.userData.ignorarRaio=true;
      for(const [i,[x,y,z,w,h,d,ry,rx,rz]] of list.entries()){dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz);dummy.scale.set(w,h,d);dummy.updateMatrix();obj.setMatrixAt(i,dummy.matrix)}
      obj.computeBoundingSphere();g.add(obj);
    }
    batch.clear();
  }
  function texturaRadial(r,cx=.5,cy=.5){
    const size=32,data=new Uint8Array(size*size*4);
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      const k=(y*size+x)*4, dx=x/(size-1)-cx,dy=y/(size-1)-cy;
      const ll=Math.hypot(dx,dy)/r;
      const soft=Math.max(0,1-ll*ll)**2;
      data[k]=data[k+1]=data[k+2]=255;data[k+3]=Math.round(255*soft);
    }
    const t=new THREE.DataTexture(data,size,size);t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;return t;
  }
  const contatoGeo=parte('contato',()=>new THREE.PlaneGeometry(1,1));
  const contatoMat=bas(0x3c261b,{map:texturaRadial(.49),transparent:true,depthWrite:false,opacity:.27});
  const contato=(g,x,z,w,d,y=.026)=>ins(g,contatoGeo,contatoMat,x,y,z,w,d,1,0,-Math.PI/2,0);
  // Cobertura de duas águas e fechamento vazado; entrada e dois acessos amplos ao pátio.
  const fundoSala=8.23, centroZ=(fundoSala-6.37)/2, comprimento=(fundoSala+6.37);
  b(predio,9.52,.11,comprimento+.12,-2.42,-.055,centroZ,'passeioVinicola',creme);
  for(let j=0;j<20;j++) for(let i=0;i<13;i++) {
    const x=-6.82+i*.731,z=-6.02+j*.748;
    if(z>fundoSala-.30||(x>-2.56&&x<1.63&&z>1.55&&z<4.35))continue;
    const c=(i+j)%2===0?mPapel:mPalha;
    ins(predio,cubo,c,x,.005,z,.694,.011,.701);
  }
  const pista=add(predio,grupo('Pista de dança'),-.48,0,2.88);
  // Parquet de tacos entrelaçados: o piso é de madeira, não de placas metálicas.
  ins(pista,cubo,mMadeira,0,.006,0,4.09,.011,2.706);
  for(let j=0;j<6;j++)for(let i=0;i<9;i++)for(let k=0;k<3;k++){
    const x=(i-4)*.45,z=(j-2.5)*.45,horizontal=(j+i)%2===0;
    ins(pista,cubo,(i*11+j*7+k*3)%5<2?mMadeira:mPalha,x+(horizontal?0:(k-1)*.149),.019,z+(horizontal?(k-1)*.149:0),horizontal?.443:.144,.016,horizontal?.144:.443);
  }
  for(const d of [-1,1])ins(pista,cubo,mFerro,0,.025,d*1.377,4.13,.037,.07);
  for(const d of [-1,1])ins(pista,cubo,mFerro,d*2.045,.025,0,.07,.037,2.81);
  function viga(g,m,x0,y0,z0,x1,y1,z1,d=.12){
    const u=new THREE.Vector3(x1-x0,y1-y0,z1-z0);const o=caixa(g,m,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,d,u.length(),d);
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),u.normalize());
    return o;
  }
  const vidro=mat(0xaececc,{metalness:.08,roughness:.22,transparent:true,opacity:.19,depthWrite:false,side:THREE.DoubleSide});
  function frame(x0,x1,z,w=0){
    const viaX=w===0,len=x1-x0,x=viaX?(x0+x1)/2:z,zz=viaX?z:(x0+x1)/2;
    if(viaX){b(predio,len,.62,.17,x,.31,zz,'pedraVinicola',pedra);obst(x0,x1,zz-.095,zz+.095)}
    else {b(predio,.17,.62,len,x,.31,zz,'pedraVinicola',pedra);obst(x-.095,x+.095,x0,x1)}
    for(const y of [.66,2.58])ins(predio,cubo,mMadeira,x,y,zz,viaX?len:.11,.09,viaX?.11:len);
    const panes=Math.max(1,Math.round(len/.9));
    for(let k=1;k<panes;k++){
      const xf=viaX?x0+len*k/panes:x,zf=viaX?zz:x0+len*k/panes;
      ins(predio,cubo,mMadeira,xf,1.62,zf,.055,1.84,.055);
    }
    ins(predio,cubo,vidro,x,1.61,zz,viaX?len-.07:.018,1.84,viaX?.018:len-.07);
  }
  frame(-7.10,-1.38,-6.37);frame(1.38,2.28,-6.37);
  frame(-7.1,2.28,fundoSala);frame(-6.37,fundoSala,-7.10,1);
  frame(-6.37,-5.13,2.28,1);frame(-2.30,2.82,2.28,1);frame(5.29,fundoSala,2.28,1);
  const portasSalao=montarPortasSalao(predio,{add,caixa,mMadeira,mFerro,mCobre,mVidro:vidro,mLuz:mLanterna,x0:X,z0:Z});
  for(const x of [-7.05,2.23])for(const z of [-6.30,-3.95,-1.95,.23,2.69,5.14,6.29,8.18]){
    if(x>0&&z===-3.95)continue;
    ins(predio,cubo,mMadeira,x,1.52,z,.155,3.04,.18);obst(x-.093,x+.093,z-.093,z+.093);
  }
  for(const x of [-1.38,1.38]){
    ins(predio,cubo,mMadeira,x,1.51,-6.34,.15,3.02,.18);obst(x-.084,x+.084,-6.45,-6.24);
  }
  for(const lado of [-1,1]){
    viga(predio,mMadeira,lado*1.40,2.14,-6.38,lado*.89,2.81,-6.38,.103);
    ins(predio,cubo,mCobre,lado*1.38,.091,-6.38,.182,.180,.199);
  }
  placaDoSalao(predio,2.58,.50,0,2.67,-6.46,'SALÃO DE FESTAS','EVENTOS • DEGUSTAÇÃO • PÁTIO');
  const teto=-2.44;
  for(const side of [-1,1]){
    const pane=caixa(predio,mTelha,teto+side*2.40,3.62,centroZ,5.09,.12,comprimento+.38);pane.rotation.z=-side*.296;pane.userData.neveSuperficie='telhado';
    for(let i=0;i<10;i++){
      const d=.20+i*.50;
      const tel=caixa(predio,mTelha,teto+side*d,4.40-d*.303,centroZ,.09,.10,comprimento+.43);tel.rotation.z=-side*.296;tel.userData.neveSuperficie='telhado';
    }
  }
  caixa(predio,mFerro,teto,4.42,centroZ,.215,.14,comprimento+.49);
  for(const z of [-6.32,-3.88,-1.76,.49,2.82,5.15,6.35,8.18]){
    caixa(predio,mMadeira,teto,3.02,z,9.48,.13,.12);
    for(const side of [-1,1])viga(predio,mMadeira,teto,4.33,z,teto+side*4.67,2.94,z,.14);
    caixa(predio,mMadeira,teto,3.69,z,.12,1.37,.12);
    for(const side of [-1,1])viga(predio,mMadeira,teto,4.18,z,teto+side*2.61,3.06,z,.11);
    if(Math.abs(z)<6){
      ins(predio,cil,mFerro,-1.72,2.76,z,.012,.43,.012);
      ins(predio,bola,mLanterna,-1.72,2.45,z,.077,.081,.077);
      const shade=parte('shade',()=>new THREE.CylinderGeometry(.43,1.,.58,12,1,true));
      ins(predio,shade,mCobre,-1.72,2.56,z,.160,.218,.160);
      ins(predio,cil,mFerro,-1.72,2.65,z,.057,.025,.057);
    }
  }
  for(const [x0,z0,x1,z1] of [[-6.67,-5.3,1.78,-2.8],[-6.67,-.5,1.78,1.43],[-6.69,3.08,1.79,5.43]]){
    let prev;
    for(let i=0;i<=12;i++){
      const f=i/12,x=THREE.MathUtils.lerp(x0,x1,f),z=THREE.MathUtils.lerp(z0,z1,f),y=2.85-.36*Math.sin(Math.PI*f);
      if(prev)viga(predio,mFerro,...prev,x,y,z,.012);
      prev=[x,y,z];
      if(i%2)ins(predio,cubo,matTecido[i%matTecido.length],x,y-.113,z,.185,.200,.016,Math.atan2(z0-z1,x1-x0),.05,Math.sin(i*7)*.18);
      else ins(predio,bola,mFesta,x,y-.095,z,.043,.061,.043);
    }
  }
  const luzPalco=add(predio,new THREE.PointLight(0xffc991,0,7,1.7),-2.38,2.71,6.23);
  const luzesQuentes=[[-4.66,2.62,-3.4],[-3.81,2.55,3.1],[-3.50,2.74,6.81]].map(([x,y,z])=>add(predio,new THREE.PointLight(0xffcb8d,0,6.55,1.65),x,y,z));
  for(const l of luzesQuentes)l.visible=false;
  const mCesto=mat(0x937046),mTampa=mat(0xb09975),mVerdeEscuro=mat(0x385944);
  const mBolo=mat(0xdb946d),mPao=mat(0xbe844e),mCarne=mat(0xa65745),mTomate=mat(0xbd5547);
  const mGarrafas={vinho:mat(0x293d26,{roughness:.24,metalness:.05}),espumante:mat(0x254827,{roughness:.29}),transparente:mat(0x97a9a4,{roughness:.24,metalness:.12}),cerveja:mAmbar};
  const curvasGarrafas={
    vinho:[[0,.012],[.027,0],[.043,.004],[.044,.025],[.043,.187],[.042,.205],[.036,.225],[.023,.248],[.015,.266],[.015,.329],[.018,.338],[.018,.346],[.012,.346]],
    espumante:[[0,.026],[.032,.010],[.047,.007],[.053,.028],[.054,.148],[.049,.200],[.039,.232],[.024,.259],[.017,.289],[.017,.332],[.019,.341],[.013,.344]],
    destilado:[[0,.007],[.043,.006],[.055,.012],[.056,.033],[.055,.165],[.049,.185],[.024,.208],[.015,.215],[.015,.275],[.019,.282],[.019,.292],[.012,.296]],
    cerveja:[[0,.006],[.031,0],[.040,.010],[.039,.039],[.040,.144],[.037,.161],[.025,.184],[.015,.208],[.015,.249],[.020,.257],[.020,.263],[.013,.266]],
  };
  function garrafa(g,x,y,z,cor=mAmbar,tampa=mCobre,tipo='cerveja',face=-1){
    const pontos=curvasGarrafas[tipo]||curvasGarrafas.cerveja;
    const geo=parte('frasco-'+tipo,()=>new THREE.LatheGeometry(pontos.map(p=>new THREE.Vector2(...p)),18));
    ins(g,geo,cor,x,y,z,1,1,1);
    const topo=pontos.at(-1)[1];
    ins(g,cil,tampa,x,y+topo-.005,z,tipo==='espumante'?.023:.020,tipo==='espumante'?.052:.021,tipo==='espumante'?.023:.020);
    const r=tipo==='espumante'?.054:tipo==='destilado'?.056:tipo==='vinho'?.044:.040;
    const folha=parte('rótulo-curvo-'+tipo+face,()=>new THREE.CylinderGeometry(r+.0022,r+.0022,.068,10,1,true,(face<0?Math.PI:0)-.84,1.68));
    ins(g,folha,mPapel,x,y+.127,z,1,1,1);
    const faixa=parte('filete-rótulo-'+tipo+face,()=>new THREE.CylinderGeometry(r+.003,r+.003,.007,9,1,true,(face<0?Math.PI:0)-.77,1.54));
    for(const yy of [.100,.153])ins(g,faixa,mCobre,x,y+yy,z,1,1,1);
    ins(g,bola,face<0?mTinto:mFerro,x,y+.131,z+face*(r+.004),.012,.014,.002);
    ins(g,cil,tampa,x,y+topo-.027,z,.018,.022,.018);
  }
  function copos(g,x,y,z,comBebida=true){
    const shell=parte('copo-vidro-com-borda',()=>new THREE.LatheGeometry([[.022,.073],[.035,.082],[.044,.126],[.046,.163],[.047,.17],[.044,.17],[.043,.161],[.041,.122],[.032,.085],[.022,.077]].map(p=>new THREE.Vector2(...p)),18));
    ins(g,shell,mCopo,x,y,z,1,1,1);
    ins(g,cil,mCopo,x,y+.011,z,.037,.016,.037);
    ins(g,cil,mCopo,x,y+.047,z,.007,.070,.007);
    const anel=parte('borda-de-taça',()=>new THREE.TorusGeometry(.0444,.0017,4,18));
    ins(g,anel,mCopo,x,y+.167,z,1,1,1,0,Math.PI/2);
    if(comBebida){
      const vinho=parte('nível-da-taça',()=>new THREE.LatheGeometry([[0,.080],[.023,.080],[.032,.089],[.037,.106],[.041,.123],[.038,.126],[0,.126]].map(p=>new THREE.Vector2(...p)),18));
      ins(g,vinho,mSuco,x,y,z,1,1,1);
    }
  }

  const mSelado=mat(0x613529,{roughness:.65}),mRosado=mat(0x9f4940,{roughness:.56}),mGordura=mat(0xc69669,{roughness:.57});
  const mPimenta=mat(0x902c27),mAlecrim=mat(0x4f693d),mHortalica=mat(0x718b4a),mQueijo=mat(0xe8bf6a);
  const mChar=mat(0x38241c),paletaFruta=[0xb73845,0xdda142,0x7d9e52,0xc45354].map(c=>mat(c,{roughness:.48}));
  const ouroMesa=mat(0xc19b65,{roughness:.42,metalness:.21});
  function bife(g,x,y,z,w,d,a=0,cru=false){
    const a1=Math.cos(a),a2=Math.sin(a), top=y+.023;
    const ponto=(u,v)=>[x+u*a1+v*a2,z-u*a2+v*a1];
    const [xx,zz]=ponto(w*.18,-d*.20);
    ins(g,bola,cru?mRosado:mSelado,x,y+.021,z,w*.50,.030,d*.38,a);
    ins(g,bola,cru?mRosado:mCarne,xx,y+.032,zz,w*.27,.021,d*.31,a+.19);
    for(let i=0;i<4;i++){
      const [hx,hz]=ponto((i-1.5)*w*.146,d*(.05+(i%2)*.08));
      ins(g,cubo,cru?mGordura:mChar,hx,top+.024,hz,w*.027,.006,d*(.37+(i%2)*.06),a-.27);
    }
    const [fx,fz]=ponto(-w*.23,d*.245);
    ins(g,bola,mGordura,fx,y+.019,fz,w*.225,.019,d*.123,a+.35);
  }
  function corte(g,x,y,z,a=0){
    ins(g,bola,mSelado,x,y+.031,z,.046,.041,.041,a);
    ins(g,bola,mRosado,x+.007*Math.cos(a),y+.049,z+.007*Math.sin(a),.038,.025,.035,a);
    ins(g,bola,mGordura,x-.024*Math.cos(a),y+.046,z-.024*Math.sin(a),.017,.023,.033,a);
  }
  function arranjo(g,x,y,z,tipo='carne',f=.93){
    porcelana(g,x,y,z,f);
    if(tipo==='carne'){
      bife(g,x-.029,y+.011,z+.016,.132*f,.126*f,-.68);
      corte(g,x+.049,y+.015,z+.012,.82);
      for(let i=0;i<4;i++){
        const t=i*2.21,xx=x+.045+Math.sin(t)*.036,zz=z-.037+Math.cos(t)*.032;
        ins(g,bola,i%2?mHortalica:mAlecrim,xx,y+.036,zz,.024,.011,.016,t);
        ins(g,bola,mPimenta,xx-.013,y+.038,zz+.018,.010,.011,.010);
      }
    }else{
      for(let i=0;i<7;i++){
        const a=i*2.4,xx=x+Math.cos(a)*(.023+.007*i),zz=z+Math.sin(a)*(.024+.007*i);
        ins(g,i%3===0?cubo:bola,i%3===0?mQueijo:paletaFruta[i%paletaFruta.length],xx,y+.034+i%2*.012,zz,.026,.018,.024,a);
      }
      for(let i=0;i<4;i++)ins(g,bola,mHortalica,x+i*.018-.022,y+.043,z+.052,.027,.008,.013,i*.63);
    }
  }
  function vaso(g,x,y,z,flor=false){
    ins(g,cil,mAlvenaria,x,y+.075,z,.082,.15,.082);
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3;
      ins(g,bola,i%2?mFolha:mFolhaTonal,x+Math.cos(a)*.05,y+.177+(i%2)*.038,z+Math.sin(a)*.05,.040,.082,.024,a,0,.34);
    }
    if(flor)ins(g,bola,mBolo,x,y+.282,z,.04,.036,.04);
  }
  const mesas=[[-5.71,-4.49],[-3.15,-2.60],[-5.72,-.27],[-4.93,2.58]];
  const linho=mat(0xd7c39e),chairs=[],lugaresPrato=[];
  function porcelana(g,x,y,z,f=1){
    const borda=parte('prato-borda',()=>new THREE.LatheGeometry([[0,0],[.093,0],[.132,.008],[.144,.022],[.144,.027],[.129,.020],[.087,.013],[0,.012]].map(p=>new THREE.Vector2(...p)),24));
    ins(g,borda,mPorcelana,x,y,z,f,1,f);
    const aroPrato=parte('filete-porcelana',()=>new THREE.TorusGeometry(.137,.0021,4,28));
    ins(g,aroPrato,ouroMesa,x,y+.023,z,f,f,1,0,Math.PI/2);
  }
  for(const [j,[x,z]] of mesas.entries()){
    contato(predio,x,z,2.08,2.08);
    ins(predio,cil,mMadeira,x,.735,z,.63,.078,.63);ins(predio,cil,linho,x,.782,z,.61,.028,.61);
    ins(predio,cil,mMadeira,x,.38,z,.07,.68,.07);ins(predio,cil,mCobre,x,.054,z,.29,.087,.29);
    ins(predio,cil,mMadeira,x,.104,z,.091,.046,.091);
    for(let k=0;k<4;k++){
      const a=Math.PI*k/2,ss=Math.sin(a),cc=Math.cos(a);
      ins(predio,cubo,mMadeira,x+ss*.268,.051,z+cc*.268,.082,.072,.261,a);
    }
    vaso(predio,x,.795,z,true);
    for(let i=0;i<4;i++){
      const a=i*Math.PI*.5+.785+(j%2)*.19,ss=Math.sin(a),cc=Math.cos(a),xx=x+ss*.85,zz=z+cc*.85;
      ins(predio,cubo,mMadeira,xx,.425,zz,.35,.058,.34,a);
      for(const side of [-1,1])ins(predio,cubo,mMadeira,xx+cc*.137*side+ss*.135,.619,zz-ss*.137*side+cc*.135,.038,.365,.050,a);
      ins(predio,cubo,mMadeira,xx+ss*.147,.64,zz+cc*.147,.34,.355,.045,a);
      ins(predio,cubo,linho,xx,.461,zz,.323,.044,.31,a);
      for(const sx of [-1,1])for(const sz of [-1,1]){
        const dx=sx*.123,dz=sz*.11;
        ins(predio,cubo,mFerro,xx+dx*cc+dz*ss,.20,zz-dx*ss+dz*cc,.035,.40,.036,a);
      }
      const px=x+ss*.386,pz=z+cc*.386;
      porcelana(predio,px,.802,pz);lugaresPrato.push([px,pz]);
      ins(predio,cubo,matTecido[j%matTecido.length],px+cc*.176,.811,pz-ss*.176,.074,.011,.096,a);
      ins(predio,cubo,mCobre,px-cc*.174,.813,pz+ss*.174,.012,.009,.090,a);
      ins(predio,cubo,mCobre,px-cc*.181-ss*.036,.817,pz+ss*.181-cc*.036,.026,.010,.043,a);
      for(let garfo=-1;garfo<=1;garfo++)ins(predio,cubo,mCobre,px-cc*(.179+garfo*.008)+ss*.042,.817,pz+ss*(.179+garfo*.008)+cc*.042,.003,.005,.037,a);
      copos(predio,x+ss*.26+cc*.147,.802,z+cc*.26-ss*.147,i!==3);
      chairs.push([xx,zz,Math.atan2(ss,cc)]);
    }
    obst(x-.79,x+.79,z-.79,z+.79);
  }
  // Recepção fora da largura útil da entrada.
  const recepcao=add(predio,grupo('Recepção do salão de festas'),-1.93,0,-5.57);
  caixa(recepcao,mMadeira,0,.51,.00,.91,1.00,.56);caixa(recepcao,mCobre,0,1.03,.00,1.02,.073,.61);
  caixa(recepcao,mFerro,0,.67,-.28,.73,.35,.018);
  placaDoSalao(recepcao,.65,.255,0,.67,-.298,'RECEPÇÃO','AGENDA',Math.PI);
  const chamar=caixa(recepcao,mCobre,.31,1.108,-.10,.11,.087,.11);
  chamar.name='Campainha • Reservar salão';obst(-2.46,-1.43,-5.91,-5.24);
  const posto={obj:recepcao,acao:'abrirSalaoFestas',dica:'Reservar o salão de festas',nome:'Reservar o salão de festas'};
  // Bufê faz a divisão com o pátio sem bloquear as portas laterais.
  const bx=.719,bz=-.59;
  b(predio,1.02,.96,2.35,bx,.48,bz,'madeiraClara',0x7d5b42);
  b(predio,1.135,.073,2.47,bx,1.00,bz,'pedraVinicola',0xf1e3c7);
  obst(bx-.57,bx+.57,bz-1.24,bz+1.24);
  const tabua=add(predio,grupo('Tábuas e pratos do bufê'),bx-.24,1.04,bz-.19);
  ins(tabua,cubo,mMadeira,0,.016,0,.331,.032,.83);
  for(const side of [-1,1])ins(tabua,cubo,mCobre,0,.029,side*.398,.149,.012,.037);
  const aparenciaMenu={
    pao:['forno',0xba7946],queijo:['fatiado',0xf0c869],picles:['conserva',0x77954d],chucrute:['conserva',0xbca36b],
    iogurte:['porcao',0xf3e8cf],kefir:['porcao',0xf1ecd8],leite_fermentado:['porcao',0xf3e8d0],
    licor_jabuticaba:['bebida',0x713853],licor_amora:['bebida',0x8d425f],licor_acerola:['bebida',0xc96044],licor_jambu:['bebida',0x758846],
  };
  const matPorcao=mat(0xf3c271,{roughness:.49});
  const pratosMenu={};
  const opcao=tipo=>pratosMenu[tipo]=add(tabua,grupo('Serviço '+tipo),0,0,0);
  const meiaBaguete=opcao('forno');
  for(let i=0;i<5;i++){
    const x=i%2?.057:-.054,z=-.30+i*.151,a=i*.4;
    ins(meiaBaguete,bola,matPorcao,x,.067,z,.072,.047,.065,a);
    ins(meiaBaguete,cubo,mPalha,x,.106,z,.033,.008,.052,a+.63,0,.14);
  }
  const amadurecido=opcao('fatiado');
  for(let i=0;i<6;i++)ins(amadurecido,cubo,matPorcao,i%2?.070:-.072,.059,-.29+i*.112,.105,.05,.085,-.42+(i%3)*.26);
  const fermentado=opcao('conserva');
  const vidroMenu=parte('vidroMenu',()=>new THREE.CylinderGeometry(1,.82,1,12,1,true));
  for(let i=0;i<3;i++){
    const x=i%2?.059:-.05,z=-.23+i*.221;
    ins(fermentado,vidroMenu,mCopo,x,.097,z,.061,.125,.061);
    ins(fermentado,cil,mCobre,x,.172,z,.059,.019,.059);
    for(let j=0;j<3;j++)ins(fermentado,cil,matPorcao,x,.061+j*.029,z,.05,.019,.049,.5*j);
  }
  const cremoso=opcao('porcao');
  for(let i=0;i<4;i++){
    const x=i%2?.063:-.058,z=-.29+i*.179;
    ins(cremoso,cil,mPorcelana,x,.058,z,.055,.069,.055);
    ins(cremoso,cil,matPorcao,x,.094,z,.052,.012,.052);
  }
  const licoreira=opcao('bebida');
  garrafa(licoreira,-.034,.032,-.228,matPorcao,mCobre,'destilado');
  for(let i=0;i<2;i++)copos(licoreira,-.060+i*.081,.032,.10+i*.11,false);
  for(let j=0;j<4;j++){
    const forma=['vinho','espumante','destilado','cerveja'][j];
    garrafa(predio,bx+.27,1.04,bz-.88+j*.36,mGarrafas[forma]??mGarrafas.transparente,j%2?mCobre:mTinto,forma);
    if(j%2===1)copos(predio,bx+.093,1.04,bz-.88+j*.36,false);
  }
  arranjo(predio,bx-.29,1.04,bz+.39,'fruta',.86);
  for(let j=0;j<4;j++)porcelana(predio,bx-.31,1.04+j*.019,bz-.96,.83);
  for(let j=0;j<3;j++)ins(predio,cubo,mCesto,bx+.16,.31,bz-.73+j*.66,.21,.32,.46);
  ins(predio,cubo,mTampa,bx+.16,.48,bz-.73,.221,.038,.47);
  const porcoes=new THREE.InstancedMesh(bola,matPorcao,lugaresPrato.length*4);
  porcoes.name='Porções servidas e consumidas nos pratos';porcoes.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  porcoes.userData.ignorarRaio=true;porcoes.frustumCulled=false;porcoes.visible=false;predio.add(porcoes);
  let desenhoPorcoes='';
  const comensais=[1,3];
  const marcaMordida=(d,k)=>.24+d*.041+k*.175;
  function atualizarPratos(fracao){
    const quantidades=lugaresPrato.map((_,j)=>{
      if(fracao<.09+.006*(j%6))return 0;
      const d=comensais.indexOf(j);
      if(d<0)return j%5===0?0:3+(j%3===0?1:0);
      return 3-[0,1,2].filter(k=>fracao>=marcaMordida(d,k)).length;
    });
    const chave=quantidades.join('');
    if(desenhoPorcoes===chave)return;
    desenhoPorcoes=chave;
    const a=atualizarPratos.matriz??=(new THREE.Object3D());
    for(const [j,[x,z]] of lugaresPrato.entries())for(let k=0;k<4;k++){
      const ang=k*2.4+j*.73,visivel=k<quantidades[j];
      a.position.set(x+Math.sin(ang)*(.039+k*.013),.834,z+Math.cos(ang)*(.039+k*.013));
      a.scale.set(visivel?(.036+(k%2)*.008):0,visivel?(.018+(k%3)*.004):0,visivel?.027:0);
      a.rotation.set(.2,k*1.57,0);a.updateMatrix();porcoes.setMatrixAt(j*4+k,a.matrix);
    }
    porcoes.instanceMatrix.needsUpdate=true;porcoes.visible=quantidades.some(Boolean);
  }
  const bolo=add(predio,grupo('Bolo com velas da festa'),bx,1.04,bz+.72);
  porcelana(bolo,0,.004,0,1.22);
  for(let j=0;j<3;j++){
    ins(bolo,cil,mBolo,0,.058+j*.050,0,.139,.046,.139);
    ins(bolo,cil,mPorcelana,0,.080+j*.049,0,.140,.010,.140);
  }
  ins(bolo,cil,mPorcelana,0,.209,0,.147,.039,.147);
  for(let i=0;i<16;i++){const a=i*Math.PI/8;ins(bolo,bola,i%2?mPorcelana:paletaFruta[0],.122*Math.cos(a),.236+i%2*.014,.122*Math.sin(a),.017,.018,.018,a);}
  for(let i=0;i<6;i++){const a=i*Math.PI/3,x=.085*Math.sin(a),z=.085*Math.cos(a);ins(bolo,cil,matTecido[i],x,.268,z,.009,.094,.009);ins(bolo,bola,mLanterna,x,.322,z,.009,.020,.009)}
  const palco=add(predio,grupo('Palco com som e plantas'),-2.63,0,6.46);
  const deckPalco=mat(0x71503e,{roughness:.62}),tabuasPalco=[0x795645,0x805b46,0x88604a,0x755242].map(c=>mat(c));
  b(palco,7.12,.32,2.60,0,.16,0,'madeiraClara',0x59443b);
  colisoes.push(...colisoesPalco());
  for(let j=0;j<24;j++){
    const x=-3.41+j*.296;
    ins(palco,cubo,tabuasPalco[(j*7)%4],x,.338,0,.291,.043,2.55);
    ins(palco,cubo,mFerro,x,.158,-1.308,.021,.248,.027);
  }
  ins(palco,cubo,deckPalco,0,.185,-1.318,7.15,.285,.085);
  ins(palco,cubo,mCobre,0,.338,-1.332,7.18,.029,.056);
  for(const ax of [-2.83,2.83]){
    ins(palco,cubo,deckPalco,ax,.061,-1.637,.76,.121,.232);
    ins(palco,cubo,deckPalco,ax,.121,-1.497,.76,.241,.230);
    ins(palco,cubo,mCobre,ax,.127,-1.731,.769,.018,.042);
    ins(palco,cubo,mCobre,ax,.247,-1.585,.769,.018,.044);
    for(const q of [-1,1]){
      ins(palco,cubo,mCobre,ax+q*.351,.135,-1.62,.016,.013,.19);
      ins(palco,cubo,mCobre,ax+q*.351,.254,-1.48,.016,.013,.20);
    }
  }
  for(const x of [-3.05,3.05]){
    caixa(palco,mFerro,x,.80,.40,.46,.84,.39);
    for(const [y,r] of [[.64,.131],[.925,.084]]){
      ins(palco,cil,mCobre,x,y,.196,r+.023,.026,r+.023,0,Math.PI/2);
      ins(palco,cil,mFerro,x,y,.179,r,.021,r,0,Math.PI/2);
      ins(palco,bola,mGrelha,x,y,.169,r*.44,r*.44,.030);
    }
    vaso(palco,x*.91,.36,1.09);
  }
  // Console de DJ apoiado no tablado; fica atrás da banda, e não no corredor do palco.
  const som=add(palco,grupo('Mesa profissional de DJ'),-1.30,0,.88);
  const djCasco=mat(0x303c40,{metalness:.40,roughness:.41}),djApoio=mat(0x465657,{roughness:.6});
  const djBorracha=mat(0x25292a,{roughness:.85}),djPrato=mat(0x7c8680,{metalness:.58,roughness:.37});
  const djVinil=mat(0x242529,{roughness:.39}),djSulco=mat(0x3e4044,{roughness:.45});
  const djLeds=mat(0x66ac89,{emissive:0x66e1ab,emissiveIntensity:.18,roughness:.4});
  const djLeds2=mat(0xdf9856,{emissive:0xf0a260,emissiveIntensity:.11,roughness:.44});
  const djSulcos=parte('sulcos-vinil',()=>new THREE.TorusGeometry(1,.011,5,27));
  caixa(som,djCasco,0,1.003,0,1.355,.095,.474).name='Tampo e estrutura do console';
  caixa(som,djApoio,0,1.053,0,1.32,.020,.441);
  caixa(som,mFerro,0,.939,-.008,1.275,.044,.103);
  for(const x of [-.579,.579]){
    for(const z of [-.163,.163]){
      ins(som,cubo,djCasco,x,.658,z,.061,.502,.067);
      ins(som,cubo,djBorracha,x,.377,z,.115,.038,.103);
      ins(som,cubo,djApoio,x,.924,z,.077,.065,.082);
    }
  }
  for(const z of [-.129,.129])ins(som,cubo,djApoio,0,.492,z,1.152,.048,.054);
  for(const x of [-.563,.563])ins(som,cubo,djApoio,x,.552,0,.052,.052,.34);
  for(const z of [-.175,.175])ins(som,cubo,djCasco,0,.564,z,.620,.066,.039);
  ins(som,cubo,djCasco,0,.596,0,.647,.074,.337);
  for(let k=0;k<4;k++){
    ins(som,cubo,mFerro,0,.589+k*.018,-.173,.465,.008,.019);
    ins(som,bola,k%2?djLeds:mCobre,.257,.596+k*.016,-.190,.006,.006,.005);
  }
  viga(som,mFerro,-.591,1.005,.179,-.590,.792,.221,.010);
  viga(som,mFerro,-.590,.792,.221,-.581,.488,.182,.011);
  viga(som,mFerro,.114,.627,.15,.200,.404,.185,.014);
  for(const x of [-.455,.455]){
    caixa(som,djCasco,x,1.103,-.008,.398,.079,.385);
    caixa(som,djApoio,x,1.150,-.009,.376,.016,.363);
    ins(som,cil,djPrato,x,1.162,-.015,.155,.030,.155);
    ins(som,cil,djVinil,x,1.184,-.015,.147,.016,.147);
    for(const r of [.087,.105,.122,.138])ins(som,djSulcos,djSulco,x,1.193,-.015,r,r,.125,0,Math.PI/2);
    ins(som,cil,x<0?mVerde:mTinto,x,1.193,-.015,.045,.006,.045);
    ins(som,cil,djPrato,x,1.203,-.015,.009,.021,.009);
    const lado=x<0?-1:1, braço=x+lado*.141;
    ins(som,cil,djPrato,braço,1.185,.111,.031,.036,.031);
    viga(som,djPrato,braço,1.209,.111,braço-lado*.054,1.211,.036,.012);
    viga(som,djPrato,braço-lado*.054,1.211,.036,x+lado*.017,1.209,-.012,.012);
    ins(som,cubo,djBorracha,x+lado*.018,1.199,-.012,.032,.020,.034,.31);
    for(let j=0;j<3;j++)ins(som,cubo,j===1?djLeds:djBorracha,x+lado*(.098+.027*j),1.157,-.160,.018,.010,.020);
    ins(som,cubo,djCasco,x-lado*.163,1.158,.050,.026,.009,.151);
    ins(som,cubo,djPrato,x-lado*.163,1.170,.102,.035,.018,.047);
  }
  caixa(som,djCasco,0,1.112,-.008,.391,.105,.410);
  caixa(som,djBorracha,0,1.170,-.009,.371,.015,.397);
  for(const x of [-.132,-.049,.046,.129]){
    for(let j=0;j<3;j++){
      ins(som,cil,djBorracha,x,1.190,.130-j*.058,.018,.036,.018);
      ins(som,cubo,mPapel,x+.002,1.211,.138-j*.058,.005,.005,.016);
    }
    ins(som,cubo,djCasco,x,1.179,-.086,.011,.005,.110);
    ins(som,cubo,djPrato,x,1.187,-.112+(x+.15)*.198,.025,.019,.031);
  }
  for(let j=0;j<6;j++)for(let k=0;k<2;k++)
    ins(som,cubo,j>3?djLeds2:djLeds,-.018+k*.028,1.181,.149-j*.030,.016,.004,.016);
  for(const x of [-.041,.041])ins(som,cubo,djLeds2,x,1.185,-.162,.027,.008,.023);
  ins(som,cubo,djApoio,0,1.178,-.169,.144,.006,.011);
  ins(som,cubo,djPrato,.032,1.188,-.170,.029,.019,.025);

  obst(-4.62,-3.25,7.09,7.58); // console e estrutura
  obst(-3.40,-2.25,6.18,6.58); // teclado e estante
  obst(-1.76,-.16,6.13,7.42); // bateria, pedestais e assento
  obst(-5.88,-5.44,6.66,7.06);obst(.2,.64,6.66,7.06); // caixas de som
  caixa(palco,mVerdeEscuro,0,1.75,1.23,5.58,2.57,.035);
  for(let j=0;j<=34;j++){
    const x=-2.68+j*.156;
    ins(palco,cubo,j%2?mVerde:mVerdeEscuro,x,1.75,1.20,.075,2.56,.037);
  }
  placaDoSalao(palco,1.48,.365,0,2.54,1.17,'CASA DA VINHA','MÚSICA AO VIVO',Math.PI);
  const instrumentos=add(palco,grupo('Bateria, violão e microfone do palco'),0,0,0);
  const bateria=add(instrumentos,grupo('Bateria acústica com pratos e ferragem'),.29,0,-.05);
  const caixaTambor=mat(0x743c43,{roughness:.46,metalness:.19});
  const tambor=(x,y,z,raio,prof,frente=false)=>{
    const rx=frente?Math.PI/2:0;
    ins(bateria,cil,caixaTambor,x,y,z,raio,prof,raio,0,rx);
    for(const k of [-1,1]){
      ins(bateria,cil,mCobre,x,frente?y:y+k*prof*.49,frente?z+k*prof*.49:z,raio*1.04,.018,raio*1.04,0,rx);
      ins(bateria,cil,mPapel,x,frente?y:y+k*(prof*.49+.011),frente?z+k*(prof*.49+.011):z,raio*.94,.012,raio*.94,0,rx);
    }
  };
  tambor(1.41,.601,-.10,.262,.338,true);
  ins(bateria,cil,mFerro,1.41,.601,-.270,.237,.010,.237,0,Math.PI/2);
  ins(bateria,cil,mPapel,1.41,.621,-.277,.095,.016,.095,0,Math.PI/2);
  ins(bateria,cil,mGrelha,1.41,.621,-.287,.075,.011,.075,0,Math.PI/2);
  for(const x of [1.21,1.62])viga(bateria,mFerro,x,.369,-.27,x,.53,-.042,.028);
  tambor(1.19,.947,-.10,.128,.145);tambor(1.47,.959,-.094,.135,.158);
  tambor(1.42,.841,.282,.15,.126);tambor(1.87,.777,.208,.177,.219);
  for(const x of [1.70,2.02])viga(bateria,mGrelha,x,.368,.284,x,.703,.222,.022);
  const bancoBateria=add(bateria,grupo('Banco da bateria'),1.42,0,.65);
  ins(bancoBateria,cil,mFerro,0,.574,0,.026,.438,.026);
  ins(bancoBateria,cil,mGrelha,0,.808,0,.166,.088,.166);
  for(const [x,z,h] of [[.99,-.18,1.204],[1.99,.02,1.248],[1.11,.292,1.012]]){
    ins(bateria,cil,mFerro,x,(h+.362)/2,z,.013,h-.362,.013);
    ins(bateria,cil,mCobre,x,h,z,.192,.018,.192,0,.105);
    if(z>.28)ins(bateria,cil,mCobre,x,h-.025,z,.180,.014,.180,0,.105);
    ins(bateria,bola,mCobre,x,h+.021,z,.059,.027,.058);
    for(let k=0;k<3;k++){const a=k*2.094;viga(bateria,mFerro,x,.52,z,x+.138*Math.sin(a),.366,z+.138*Math.cos(a),.019)}
  }
  const viola=add(instrumentos,grupo('Violão apoiado no suporte') ,-2.22,.36,.72);viola.rotation.z=-.14;
  const moldeV=new THREE.Shape();
  moldeV.moveTo(0,.56);moldeV.bezierCurveTo(.16,.58,.198,.46,.151,.362);
  moldeV.bezierCurveTo(.118,.311,.139,.283,.181,.25);moldeV.bezierCurveTo(.27,.159,.212,.024,0,.024);
  moldeV.bezierCurveTo(-.212,.024,-.27,.159,-.181,.25);moldeV.bezierCurveTo(-.139,.283,-.118,.311,-.151,.362);
  moldeV.bezierCurveTo(-.198,.46,-.16,.58,0,.56);
  const gViola=parte('violao-corpo',()=>new THREE.ExtrudeGeometry(moldeV,{depth:.076,bevelEnabled:true,bevelThickness:.01,bevelSize:.012,bevelSegments:2,curveSegments:9}));
  const gTampo=parte('violao-tampo',()=>new THREE.ShapeGeometry(moldeV,16));
  const vernizViola=mat(0xbf8447,{roughness:.35,side:THREE.DoubleSide}),bordaViola=mat(0x684330,{roughness:.5});
  caixa(viola,bordaViola,0,.049,.066,.325,.045,.19);
  ins(viola,gViola,bordaViola,0,0,-.038,1,1,1);
  ins(viola,gTampo,vernizViola,0,.009,-.051,.957,.957,1,0,0,0);
  for(let j=0;j<9;j++){
    const x=-.129+j*.0323;
    ins(viola,cubo,j%3?vernizViola:mMadeira,x,.188,-.052,.002,.145-(Math.abs(x)*.22),.0015);
  }
  const roseta=parte('roseta',()=>new THREE.TorusGeometry(.053,.004,5,28));
  ins(viola,roseta,mCobre,0,.367,-.053,1,1,1);
  ins(viola,cil,mFerro,0,.367,-.056,.048,.013,.048,0,Math.PI/2);
  ins(viola,cubo,mMadeira,0,.652,-.003,.062,.434,.059);
  ins(viola,cubo,mFerro,0,.644,-.042,.053,.417,.022);
  ins(viola,cubo,bordaViola,0,.899,-.006,.086,.118,.056,0,0,.045);
  ins(viola,cubo,mFerro,0,.22,-.061,.128,.031,.024);
  ins(viola,cubo,mPapel,0,.231,-.077,.105,.008,.005);
  for(let k=0;k<6;k++){
    const x=(k-2.5)*.006;
    ins(viola,cubo,k<3?mCobre:mPapel,x,.549,-.077,.0018,.640,.0019);
    ins(viola,cil,mCobre,(k<3?-1:1)*.052,.873+k%3*.037,-.005,.014,.013,.014,0,0,Math.PI/2);
  }
  for(let k=0;k<10;k++)ins(viola,cubo,mCobre,0,.466+k*.037,-.058,.052,.003,.003);
  const suporteViolao=add(instrumentos,grupo('Suporte do violão'),-2.22,.36,.72);
  for(const dir of [-1,1]){
    viga(suporteViolao,mFerro,0,.295,.072,dir*.174,.025,-.138,.024);
    viga(suporteViolao,mFerro,0,.295,.072,dir*.132,.025,.171,.024);
    viga(suporteViolao,mFerro,dir*.15,.026,-.138,dir*.14,.125,-.076,.031);
  }
  const teclado=add(instrumentos,grupo('Teclado elétrico de 49 teclas'),-.19,0,-.07);teclado.rotation.y=Math.PI;
  const brancoTeclas=mat(0xf3e8d3,{roughness:.36}),pretoTeclas=mat(0x282b31,{roughness:.38}),ledTeclas=bas(0x9ef0bb,{toneMapped:false});
  caixa(teclado,pretoTeclas,0,1.054,0,1.106,.121,.346);
  caixa(teclado,mGrelha,0,1.121,.09,1.07,.026,.132);
  for(let i=0;i<29;i++){
    const x=(i-14)*.0335;
    ins(teclado,cubo,brancoTeclas,x,1.125,-.064,.0308,.019,.167);
    if(i<28&&![2,6].includes(i%7))ins(teclado,cubo,pretoTeclas,x+.0168,1.145,-.016,.017,.028,.097);
  }
  for(let i=0;i<11;i++)ins(teclado,cubo,i===4?ledTeclas:mCobre,-.452+i*.082,1.145,.086,.031,.016,.027);
  ins(teclado,cubo,mLanterna,.298,1.141,.111,.198,.012,.047);
  for(const s of [-1,1]){
    viga(teclado,mGrelha,-.44,.385,s*.102,.44,.994,s*.102,.047);
    viga(teclado,mGrelha,.44,.385,s*.102,-.44,.994,s*.102,.047);
  }
  for(const x of [-.441,.441]){
    ins(teclado,cubo,mGrelha,x,.391,0,.07,.056,.458);
    ins(teclado,cubo,mGrelha,x,.989,0,.07,.048,.324);
  }
  const mic=add(instrumentos,grupo('Microfone em pedestal'),-2.51,.36,-.81);
  ins(mic,cil,mFerro,0,.033,0,.136,.066,.136);
  ins(mic,cil,mFerro,0,.57,0,.015,1.07,.015);
  viga(mic,mFerro,0,1.085,0,0,1.207,.138,.027);
  ins(mic,cil,mFerro,0,1.229,.147,.024,.088,.024,0,Math.PI/2-.20);
  ins(mic,bola,mGrelha,0,1.240,.184,.032,.036,.036);
  for(let i=0;i<4;i++)ins(mic,cil,mCobre,0,1.235+i*.006,.181,.0335,.0016,.035,0,0,0);

  const faixasMusicais=new THREE.InstancedMesh(cubo,mFesta,16);
  faixasMusicais.name='Indicador de batida da música';faixasMusicais.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  faixasMusicais.frustumCulled=false;faixasMusicais.userData.ignorarRaio=true;faixasMusicais.visible=false;palco.add(faixasMusicais);
  const washMat=bas(0xffb684,{map:texturaRadial(.48),transparent:true,opacity:.30,depthWrite:false,blending:THREE.AdditiveBlending});
  const wash=Array.from({length:2},(_,i)=>{
    const o=add(pista,new THREE.Mesh(contatoGeo,washMat),(i-.5)*1.26,.043,0);
    o.rotation.x=-Math.PI/2;o.scale.set(1.9,1.45,1);o.visible=false;
    o.name='Luz da pista sincronizada à música';o.userData.ignorarRaio=true;return o;
  });

  // Bacia (buraco real no terreno), ralo, pequenas pastilhas e bordas de pedra niveladas com o pátio.
  function deck(w,d,x,z){b(piscina,w,.113,d,x,-.055,z,'passeioVinicola',0xcec3a8)}
  const [px0,px1,pz0,pz1]=AREA_PISCINA_SALAO.map((v,i)=>v-(i<2?X:Z));
  const pcx=(px0+px1)/2,pcz=(pz0+pz1)/2,pw=px1-px0,pd=pz1-pz0,iw=pw-.38,id=pd-.39;
  const deckOeste=2.18,deckLeste=7.90,deckNorte=-6.46,deckSul=6.66;
  const deckLarg=deckLeste-deckOeste,deckCentro=(deckLeste+deckOeste)/2;
  deck(deckLarg,pz0-deckNorte,deckCentro,(pz0+deckNorte)/2);
  deck(deckLarg,deckSul-pz1,deckCentro,(deckSul+pz1)/2);
  deck(px0-deckOeste,pd,(px0+deckOeste)/2,pcz);deck(deckLeste-px1,pd,(deckLeste+px1)/2,pcz);
  // Espreguiçadeiras e toalhas, ao lado do acesso norte sem ocupar a passagem central.
  for(const x of [4.31,5.65]){
    const z=-5.12;
    const cadeira=add(piscina,grupo('Espreguiçadeira de frente para a piscina'),x,0,z);cadeira.rotation.y=Math.PI;
    for(const s of [-1,1]){
      ins(cadeira,cubo,mMadeira,s*.245,.176,0,.041,.065,1.54);
      for(const z0 of [-.63,.58])ins(cadeira,cubo,mFerro,s*.245,.083,z0,.037,.159,.046);
    }
    for(let i=0;i<14;i++)ins(cadeira,cubo,mMadeira,0,.22+(i>9?(i-9)*.047:0),-.695+i*.103,.50,.047,.075,0,i>9?-.39:0);
    ins(cadeira,cubo,matTecido[x>5?1:0],0,.259,-.362,.445,.025,.61);
    for(let i=0;i<3;i++)ins(cadeira,cubo,mPapel,0,.273,-.52+i*.12,.434,.006,.028);
    ins(cadeira,bola,linho,0,.414,.597,.184,.042,.111,0,-.25);
    obst(x-.27,x+.27,z-.80,z+.76);
  }
  const mBorda=mat(0xdccfb3),mAzulejo=mat(0x327985),mAzulejoClaro=mat(0x57949b),mJunta=mat(0xa8c6ba);
  const fundoPiscina=caixa(piscina,mAzulejo,pcx,-1.096,pcz,pw,.15,pd);
  fundoPiscina.name='Fundo da piscina rebaixada';
  for(const side of [-1,1]){
    caixa(piscina,mAzulejo,pcx+side*(iw/2+.081),-.514,pcz,.163,1.065,pd);
    caixa(piscina,mAzulejo,pcx,-.514,pcz+side*(id/2+.093),iw,1.065,.188);
    caixa(piscina,mJunta,pcx+side*(iw/2+.09),.024,pcz,.218,.056,pd+.02);
    caixa(piscina,mJunta,pcx,.024,pcz+side*(id/2+.097),iw,.056,.229);
    for(let j=0;j<12;j++)ins(piscina,cubo,mBorda,pcx+side*(iw/2+.09),.040,pcz+(j-5.5)*pd/12,.22,.055,pd/12-.012);
    for(let j=0;j<6;j++)ins(piscina,cubo,mBorda,pcx+(j-2.5)*iw/6,.040,pcz+side*(id/2+.097),iw/6-.012,.055,.235);
    for(let j=0;j<20;j++){
      const z=pcz+(j-9.5)*id/20;
      for(let fiada=0;fiada<4;fiada++)
        ins(piscina,cubo,(j+fiada)%4?mAzulejo:mAzulejoClaro,pcx+side*(iw/2-.009),-.266-fiada*.196,z,.014,.176,id/20-.018);
    }
  }
  for(let j=0;j<21;j++)for(let i=0;i<11;i++){
    const x=pcx+(i-5)*iw/11,z=pcz+(j-10)*id/21;
    ins(piscina,cubo,(i+j)%3?mAzulejoClaro:mJunta,x,-1.010,z,iw/11-.013,.019,id/21-.013);
  }
  for(const side of [-1,1])for(let j=0;j<14;j++){
    const z=pcz+(j-6.5)*id/14;
    ins(piscina,cubo,j%2?mAzulejo:mFerro,pcx+side*(iw/2-.019),-.126,z,.025,.076,id/14-.018);
  }
  const dreno=add(piscina,grupo('Ralo submerso com grelha'),pcx,-.982,pcz+1.90);
  ins(dreno,cil,mFerro,0,0,0,.103,.014,.103);
  for(let i=-3;i<=3;i++)ins(dreno,cubo,mJunta,i*.024,.009,0,.009,.004,.166-Math.abs(i)*.023);
  const degraus=add(piscina,grupo('Escada submersa e corrimão'),pcx-.93,0,pcz-id/2);
  for(let i=0;i<5;i++){
    const h=1.027-.178*i;
    ins(degraus,cubo,mAzulejoClaro,0,-1.012+h/2,.098+i*.235,1.00,h,.244);
    ins(degraus,cubo,mJunta,0,-1.012+h+.006,.197+i*.235,1.01,.016,.037);
  }
  for(const x of [-.34,.34]){
    viga(degraus,mFerro,x,.0,-.14,x,.409,-.14,.055);
    viga(degraus,mFerro,x,.41,-.141,x,.412,.27,.055);
    viga(degraus,mFerro,x,.412,.27,x,-.62,1.14,.055);
  }
  const waterGeo=parte('water',()=>new THREE.PlaneGeometry(iw-.026,id-.025,12,21));
  const matAgua=new THREE.ShaderMaterial({
    side:THREE.DoubleSide,forceSinglePass:true,
    uniforms:{tempo:{value:0},claro:{value:new THREE.Color(0x66cbd3)},fundo:{value:new THREE.Color(0x187c96)}},
    transparent:true,depthWrite:false,
    vertexShader:'uniform float tempo; varying vec2 vUV; varying vec3 vP; void main(){vUV=uv; vec3 p=position; p.z+=.010*sin(p.y*7.7+tempo*1.8)+.006*sin(p.x*11.5-p.y*4.7-tempo*1.4); vec4 q=modelMatrix*vec4(p,1.); vP=q.xyz; gl_Position=projectionMatrix*viewMatrix*q;}',
    fragmentShader:`
uniform float tempo;
uniform vec3 claro;
uniform vec3 fundo;
varying vec2 vUV;
varying vec3 vP;
void main(){
  vec2 edge=min(vUV,1.-vUV);
  float borda=1.-smoothstep(.002,.085,min(edge.x,.6*edge.y));
  float d=sin(vUV.x*53.+vUV.y*44.+tempo*1.4+.75*sin(vUV.y*24.-tempo*.6));
  float e=sin(vUV.x*39.-vUV.y*61.-tempo*1.1);
  float ondula=smoothstep(.70,.96,d*e);
  float reflexo=pow(1.-abs(normalize(cameraPosition-vP).y),2.8);
  float raso=smoothstep(.62,1.,vUV.y);
  vec3 base=mix(fundo,claro,.20+.26*raso+.35*reflexo);
  vec3 brilho=mix(claro,vec3(.86,.96,.91),.34);
  gl_FragColor=vec4(mix(base,brilho,.25*ondula+.16*borda),.28+.32*reflexo+.18*borda+.12*ondula);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`
  });
  materiais.add(matAgua);
  const agua=add(piscina,new THREE.Mesh(waterGeo,matAgua),pcx,-.223,pcz);
  agua.name='Água animada em bacia rebaixada';agua.rotation.x=-Math.PI/2;agua.renderOrder=3;agua.userData.ignorarRaio=true;
  obst(px0,px1,pz0,pz1);
  const cerca=add(piscina,grupo('Cerca viva contínua do pátio da piscina'),0,0,0);
  // A sebe nasce do chão e dobra nas esquinas, como um único volume podado.
  // As extremidades encostam na fachada; as duas portas laterais do salão continuam livres.
  const pontosCerca=[];
  function trechoCerca(x0,z0,x1,z1){
    const n=Math.ceil(Math.hypot(x1-x0,z1-z0)/.115);
    for(let i=0;i<n;i++)pontosCerca.push([THREE.MathUtils.lerp(x0,x1,i/n),THREE.MathUtils.lerp(z0,z1,i/n)]);
  }
  function curvaCerca(x0,z0,x1,z1,x2,z2){
    for(let i=0;i<8;i++){
      const t=i/8,u=1-t;
      pontosCerca.push([u*u*x0+2*u*t*x1+t*t*x2,u*u*z0+2*u*t*z1+t*t*z2]);
    }
  }
  const muroOeste=2.23,muroLeste=7.91,muroNorte=-6.20,muroSul=6.35,canto=.34;
  trechoCerca(muroOeste,muroNorte,muroLeste-canto,muroNorte);
  curvaCerca(muroLeste-canto,muroNorte,muroLeste,muroNorte,muroLeste,muroNorte+canto);
  trechoCerca(muroLeste,muroNorte+canto,muroLeste,muroSul-canto);
  curvaCerca(muroLeste,muroSul-canto,muroLeste,muroSul,muroLeste-canto,muroSul);
  trechoCerca(muroLeste-canto,muroSul,muroOeste,muroSul);
  pontosCerca.push([muroOeste,muroSul]);
  const rel=[[-.84,0],[-.97,.07],[-1,.26],[-1,.56],[-.99,.81],[-.96,.91],[-.79,.974],[-.53,.998],[-.19,1],[.19,1],[.53,.998],[.79,.974],[.96,.91],[.99,.81],[1,.56],[1,.26],[.97,.07],[.84,0]];
  const corpoPos=[],corpoCor=[],corpoTri=[],perf=[];
  const corSombra=new THREE.Color(0x233826),corTopo=new THREE.Color(0x425b35),sombra=new THREE.Color();
  const bordaCerca=.204,renderLeaf=new THREE.Object3D();
  let sementeCerca=2825756;
  const sorteCerca=()=>((sementeCerca=Math.imul(sementeCerca,1664525)+1013904223)>>>0)/4294967296;
  for(let i=0;i<pontosCerca.length;i++){
    const [x,z]=pontosCerca[i],ant=pontosCerca[Math.max(0,i-1)],prox=pontosCerca[Math.min(pontosCerca.length-1,i+1)];
    const d=Math.hypot(prox[0]-ant[0],prox[1]-ant[1])||1,nx=-(prox[1]-ant[1])/d,nz=(prox[0]-ant[0])/d;
    const altura=2.01+.014*Math.sin(i*.24)+.010*Math.sin(i*1.45)+.006*Math.cos(i*.77);
    const larg=bordaCerca*(.975+.025*Math.cos(i*.29));
    perf.push([x,z,nx,nz,altura,larg]);
    for(let k=0;k<rel.length;k++){
      const [a,h]=rel[k],saliencia=1+(Math.sin(i*1.29+k*.8)*.026+Math.cos(k*1.28-i*.38)*.018)*(.5+.5*h);
      corpoPos.push(x+nx*a*larg*saliencia,.007+h*altura,z+nz*a*larg*saliencia);
      sombra.copy(corSombra).lerp(corTopo,.62*h+.25*sorteCerca()).multiplyScalar(.82+.28*sorteCerca());
      corpoCor.push(sombra.r,sombra.g,sombra.b);
      if(i&&k){
        const j=i*rel.length+k,a0=j-1,b0=j-rel.length,a1=b0-1;
        corpoTri.push(a1,b0,j,a1,j,a0);
      }
    }
  }
  // Tampas lisas no encontro com a parede, sem vasos nem base de alvenaria.
  for(const i of [0,perf.length-1]){
    const [x,z,,,altura]=perf[i],m=corpoPos.length/3,k=i*rel.length;
    corpoPos.push(x,altura*.47,z);corpoCor.push(corSombra.r,corSombra.g,corSombra.b);
    for(let j=0;j<rel.length;j++)corpoTri.push(m,k+j,k+(j+1)%rel.length);
  }
  const geHedge=new THREE.BufferGeometry();
  geHedge.setAttribute('position',new THREE.Float32BufferAttribute(corpoPos,3));
  geHedge.setAttribute('color',new THREE.Float32BufferAttribute(corpoCor,3));
  geHedge.setIndex(corpoTri);geHedge.computeVertexNormals();geHedge.computeBoundingSphere();
  geometrias.add(geHedge);
  const mioloCerca=add(cerca,new THREE.Mesh(geHedge,mat(0xffffff,{vertexColors:true,side:THREE.DoubleSide,roughness:.96})),0,0,0);
  mioloCerca.name='Volume podado contínuo';mioloCerca.receiveShadow=true;mioloCerca.userData.ignorarRaio=true;
  // Um lote de folhas pequenas, dobradas no veio, sobre o volume já fechado.
  // Sem transparência nem esfera por planta: mantém duas chamadas estáticas.
  const leafGeo=new THREE.BufferGeometry();
  leafGeo.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,-.35,.25,.015,-.52,.55,.002,-.32,.80,.012,0,1,0,.29,.81,.013,.47,.52,-.004,.29,.22,.010,0,.50,.11],3));
  leafGeo.setIndex([0,1,8,1,2,8,2,3,8,3,4,8,4,5,8,5,6,8,6,7,8,7,0,8]);leafGeo.computeVertexNormals();
  geometrias.add(leafGeo);
  const paletaCerca=[0x263e2a,0x304b2d,0x3b5633,0x486639,0x2c452d,0x38592f,0x507044].map(c=>new THREE.Color(c));
  const folhasCerca=new THREE.InstancedMesh(leafGeo,mat(0xffffff,{roughness:.87,side:THREE.DoubleSide}),perf.length*18);
  folhasCerca.name='Folhas do contorno em lote estático';
  let fIdx=0;
  for(let i=0;i<perf.length;i++){
    const [x,z,nx,nz,h,l]=perf[i];
    for(let k=0;k<18;k++){
      const f=sorteCerca(),lado=k%2?-1:1,faixa=k>>1,alto=faixa>=7,salt=sorteCerca();
      const nivel=alto?(.923+.075*f):((faixa+.12+.86*f)/7*.862+.033);
      const curva=alto?(.22+.74*sorteCerca()):(.982+.13*sorteCerca());
      const jitter=(sorteCerca()-.5)*.16;
      renderLeaf.position.set(x+nx*lado*l*curva-nz*jitter,.007+h*nivel,z+nz*lado*l*curva+nx*jitter);
      const dim=(.067+.060*sorteCerca())*(alto?1.03:1);
      renderLeaf.scale.set(dim*.80,dim,dim);
      renderLeaf.rotation.set((alto?-.78:0)+(sorteCerca()-.5)*1.1,Math.atan2(nx,nz)+(lado===1?0:Math.PI)+(sorteCerca()-.5)*1.32,(sorteCerca()-.5)*3.3);
      renderLeaf.updateMatrix();
      folhasCerca.setMatrixAt(fIdx,renderLeaf.matrix);
      folhasCerca.setColorAt(fIdx,paletaCerca[Math.floor(salt*paletaCerca.length)]);
      fIdx++;
    }
  }
  folhasCerca.computeBoundingSphere();folhasCerca.receiveShadow=true;folhasCerca.userData.ignorarRaio=true;cerca.add(folhasCerca);
  obst(muroOeste-.06,muroLeste+.09,muroNorte-.22,muroNorte+.235);
  obst(muroLeste-.24,muroLeste+.22,muroNorte+.02,muroSul);
  obst(muroOeste-.06,muroLeste+.09,muroSul-.25,muroSul+.22);
  // Braseiro e bancada, isolados do trajeto e com área livre na frente.
  const gx=5.57,gz=5.46;
  contato(churras,gx,gz,2.2,1.08,.016);
  const embasamento=add(churras,grupo('Embasamento e frente da churrasqueira'),gx,0,gz);
  ins(embasamento,cubo,mJuntaTijolo,0,.351,.267,1.86,.704,.168);
  for(let j=0;j<7;j++)for(let i=0;i<9;i++){
    const x=(i-4.25+(j%2)*.5)*.198;
    ins(embasamento,cubo,(i+j*3)%7?mTijolo:mAlvenaria,x,.059+j*.094,.163,.185,.082,.061);
  }
  for(const side of [-1,1]){
    ins(embasamento,cubo,mTijolo,side*.78,.34,-.019,.32,.682,.524);
    ins(embasamento,cubo,mGrelha,side*.585,.314,-.315,.169,.457,.028);
  }
  ins(embasamento,cubo,mFerro,0,.095,-.021,1.41,.048,.542);
  ins(embasamento,cubo,mFerro,0,.071,-.294,1.43,.055,.037);
  const lenha=parte('lenha',()=>new THREE.CylinderGeometry(.84,1,1,7));
  for(let i=0;i<7;i++){
    const c=i<4?-1:1,z=-.064+(i%3)*.09,x=c*.194+(i%3)*.022;
    ins(embasamento,lenha,i%2?mMadeira:mCesto,x,.159+Math.floor(i/4)*.093,z,.062,.36,.061,.1*(i%3),Math.PI/2);
  }
  caixa(churras,mFerro,gx,.729,gz,1.90,.091,.71);
  caixa(churras,mFerro,gx,.868,gz+.31,1.90,.31,.063);
  for(const k of [-1,1])caixa(churras,mFerro,gx+k*.922,.863,gz,.072,.27,.715);
  viga(churras,mFerro,gx-.86,1.0,gz+.28,gx-.86,1.94,gz+.28,.075);
  viga(churras,mFerro,gx+.86,1.0,gz+.28,gx+.86,1.94,gz+.28,.075);
  caixa(churras,mFerro,gx,1.96,gz,1.98,.17,.83);
  caixa(churras,mFerro,gx,2.20,gz+.085,1.18,.38,.62);
  caixa(churras,mFerro,gx,2.64,gz+.13,.36,.58,.38);
  caixa(churras,mFerro,gx,2.964,gz+.13,.46,.075,.45);
  for(let i=0;i<20;i++)ins(churras,cubo,mGrelha,gx-.825+i*.088,.903,gz,.021,.022,.58);
  for(const z of [-.269,.250])ins(churras,cubo,mGrelha,gx,.907,gz+z,1.78,.025,.044);
  for(const x of [-.68,.68])ins(churras,cubo,mCobre,gx+x,.832,gz-.373,.225,.035,.066);
  const pinca=add(churras,grupo('Pegador pendurado na churrasqueira'),gx+.987,1.05,gz+.11);
  for(const x of [-.019,.019])ins(pinca,cubo,mCobre,x,-.15,0,.022,.294,.014,0,0,-x*.91);
  ins(pinca,cil,mFerro,0,.015,0,.045,.026,.045);
  const luzBrasa=add(churras,new THREE.PointLight(0xff631e,0,3.25,1.52),gx,.933,gz);
  luzBrasa.visible=false;
  const brasas=add(churras,grupo('Brasas e espetos da reserva'),gx,.754,gz);
  const fogo=mat(0x563025,{emissive:0xff5815,emissiveIntensity:.8});
  for(let i=0;i<26;i++)ins(brasas,bola,fogo,(i%9-4)*.16,.036,(Math.floor(i/9)-1)*.158,.076,.05,.066,i*.77);
  for(let i=0;i<5;i++){
    const x=-.67+i*.294;ins(brasas,cubo,mCobre,x,.171,0,.012,.019,.85);
    for(let j=0;j<4;j++){
      const z=(j-1.5)*.096;
      if((i+j)%3===1)ins(brasas,bola, j%2?mPimenta:mHortalica,x,.204,z,.039,.031,.025,.22*j);
      else corte(brasas,x,.155,z,(i+j)*.62);
    }
  }
  obst(gx-.96,gx+.96,gz-.39,gz+.42);
  b(churras,1.10,.92,.61,3.64,.455,5.49,'madeiraClara',0x9a7658);
  b(churras,1.16,.074,.70,3.64,.944,5.49,'pedraVinicola',0xd6ceb9);obst(3.05,4.24,5.14,5.84);
  arranjo(churras,3.32,.982,5.40,'carne',.9);
  arranjo(churras,3.62,.982,5.39,'fruta',.84);
  garrafa(churras,3.48,.982,5.665,mGarrafas.vinho,mTinto,'vinho');
  ins(churras,cubo,mMadeira,3.89,1.009,5.63,.336,.041,.245,.06);
  for(let i=0;i<3;i++)bife(churras,3.80+i*.080,1.025,5.615,.068,.138,.15+i*.18,true);
  ins(churras,cubo,mFerro,3.931,1.035,5.50,.190,.015,.032,-.07);
  ins(churras,cubo,mFerro,4.019,1.038,5.497,.081,.033,.043,-.07);
  for(let i=0;i<4;i++)ins(churras,bola,mAlecrim,3.75+i*.017,1.038,5.688-i*.006,.016,.007,.023,-.23);
  const texturaFumaca=texturaRadial(.49);
  const fuma=Array.from({length:10},()=>{
    const m=new THREE.SpriteMaterial({map:texturaFumaca,color:0xe0d3bc,transparent:true,opacity:0,depthWrite:false,rotation:.1});
    materiais.add(m);
    const n=add(churras,new THREE.Sprite(m),gx,3,gz+.13);
    n.name='Fumaça animada da churrasqueira';n.renderOrder=4;n.userData.ignorarRaio=true;return n;
  });
  for(const [x,z] of [[1.98,7.78],[-6.73,7.76]]){
    const vasoM=mat(0xa66d5a);
    ins(raiz,cil,vasoM,x,.20,z,.175,.40,.175);ins(raiz,cil,mFerro,x,.395,z,.162,.032,.162);
    for(let i=0;i<9;i++){
      const a=i*2.4,r=.19+(i%3)*.042;
      ins(raiz,bola,i%2?mFolha:mVerde,x+Math.cos(a)*r*.64,.50+(i%4)*.086,z+Math.sin(a)*r*.64,.086,.232,.049,a,i*.29,.57);
    }
    obst(x-.177,x+.177,z-.177,z+.177);
  }
  flush();
  agruparMalhasEstaticas(estaticas,{bloquearRaio:true});estaticas.length=0;

  const convidados=montarConvidadosSalao(festa,{s,colisoes:[...colisoes,AREA_PISCINA_SALAO]});
  let reserva,relogio=0;
  // O anfitrião é o funcionário real da equipe do campus, não um hóspede replicado aqui.
  function sincronizar(){
    const atual=s.salaoFestas?.ativo??null;
    if(atual===reserva)return;
    if(atual?.id!==reserva?.id || atual?.dia!==reserva?.dia)relogio=0;
    reserva=atual;
    if(!reserva)convidados.sincronizar();
    const [servico,corPorcao]=aparenciaMenu[atual?.comida]??aparenciaMenu.pao;
    matPorcao.color.setHex(corPorcao);
    for(const [chave,amostra] of Object.entries(pratosMenu))amostra.visible=chave===servico;
    festa.visible=Boolean(reserva);viola.visible=!reserva;brasas.visible=Boolean(reserva);bolo.visible=Boolean(reserva&&FESTAS[reserva.id]?.bolo);
    atualizarPratos(fracaoReserva());
    if(reserva){
      mFesta.color.setHex(FESTAS[reserva.id]?.cor??0xffb371);
      mSuco.color.setHex(CORES_BEBIDAS[typeof reserva.bebida==='string'?reserva.bebida:reserva.bebida?.id]??0x8c2743);
    }else {mFesta.color.setHex(0xcaa975);djLeds.emissiveIntensity=.18;djLeds2.emissiveIntensity=.11;}
    for(const n of fuma)n.visible=Boolean(reserva);
  }
  let passoMusical=-1;
  // Música original sintetizada, habilitada só por gesto explícito no painel.
  let somCtx=null,somMaster=null,somOptIn=false,somPasso=-1;
  const audioAtivo=()=>somOptIn;
  async function liberarAudio(){
    const AC=globalThis.AudioContext||globalThis.webkitAudioContext;
    if(!AC)return false;
    try{
      if(!somCtx){somCtx=new AC();somMaster=somCtx.createGain();somMaster.gain.value=0;somMaster.connect(somCtx.destination)}
      await somCtx.resume();
      somOptIn=somCtx.state==='running';somPasso=-1;return somOptIn;
    }catch{somOptIn=false;return false}
  }
  function ganhoSom(alvo){
    if(somCtx&&somMaster&&somCtx.state==='running')somMaster.gain.setTargetAtTime(alvo,somCtx.currentTime,.075);
  }
  function pausarAudio(){somOptIn=false;somPasso=-1;ganhoSom(0)}
  function abaAudio(){if(globalThis.document?.hidden)ganhoSom(0)}
  globalThis.document?.addEventListener('visibilitychange',abaAudio);
  function notaSom(midi,onda,amp,dur,offset=0){
    const t=somCtx.currentTime+offset,oscil=somCtx.createOscillator(),env=somCtx.createGain();
    oscil.type=onda;oscil.frequency.value=440*2**((midi-69)/12);env.gain.value=.00001;
    env.gain.setValueAtTime(.00001,t);env.gain.exponentialRampToValueAtTime(amp,t+.015);
    env.gain.exponentialRampToValueAtTime(.00001,t+dur);
    oscil.connect(env);env.connect(somMaster);oscil.start(t);oscil.stop(t+dur+.018);
    oscil.onended=()=>{oscil.disconnect();env.disconnect()};
  }
  function atualizarSom(dist,bpm){
    const tocando=Boolean(somOptIn&&reserva&&dist<20&&!globalThis.document?.hidden&&somCtx?.state==='running');
    if(!tocando){if(somPasso!==-1)ganhoSom(0);somPasso=-1;return}
    const p=Math.floor(relogio*bpm/30);
    if(p===somPasso)return;
    somPasso=p;ganhoSom(.28*(1-limite((dist-4)/16,0,1))**1.6);
    const compasso=Math.floor(p/8)%4,parte=p%8,baixo=[48,45,41,43][compasso];
    // Piano/corda curto e baixo macio, em melodia própria sem arquivo ou referência externa.
    const acorde=[[0,4,7,12],[0,3,7,12],[0,4,7,12],[0,4,7,12]][compasso];
    if(parte%4===0)notaSom(baixo-12,'sine',.11,.25);
    if(parte%2===1)notaSom(baixo+12+acorde[(parte+compasso)%4],'triangle',.060,.31);
    if(parte===0||parte===4)for(const [i,n] of acorde.slice(0,3).entries())notaSom(baixo+n,'triangle',.037,.25,i*.020);
    if(parte%2===0)notaSom(31+parte,'sine',.072,.13);
  }
  const matrixMusica=new THREE.Object3D(),posMao=new THREE.Vector3();
  function fracaoReserva(){
    if(!reserva)return -1;
    const d=Number(reserva.duracao)||26,r=Number(reserva.restante);
    return Number.isFinite(r)?limite(1-r/d,0,1):limite(relogio/d,0,1);
  }
  function tick(anim,mostrar=true,agentesPorta){
    portasSalao.tick(anim,agentesPorta);
    const pos=anim.camera?.position,dist=pos?Math.hypot(pos.x-X,pos.z-Z):0;
    raiz.visible=mostrar&&dist<43;
    if(!raiz.visible){atualizarSom(Infinity,0);return}
    sincronizar();
    const dt=limite(Number(anim.dt)||0,0,.075);relogio+=dt;
    matAgua.uniforms.tempo.value=relogio;
    const perto=dist<19;
    for(const l of luzesQuentes){l.visible=perto;l.intensity=reserva?6.1:3.9}
    luzPalco.visible=Boolean(reserva&&dist<18);
    luzBrasa.visible=Boolean(reserva&&perto);
    faixasMusicais.visible=Boolean(reserva&&dist<23);
    for(const o of wash)o.visible=faixasMusicais.visible;
    const fumoBaixo=anim.efeitos==='baixo';
    for(const [i,n] of fuma.entries())n.visible=Boolean(reserva&&dist<(fumoBaixo?17:23)&&(!fumoBaixo||i%2===0));
    const bpm=reserva?.id==='encontro'?89:reserva?.id==='aniversario'?109:102;
    atualizarSom(dist,bpm);
    if(!reserva)return;
    const fracao=fracaoReserva();
    atualizarPratos(fracao);
    if(faixasMusicais.visible){
      const compasso=relogio*bpm/60,batida=Math.exp(-4.8*(compasso%1));
      const agora=Math.floor(compasso*24);
      if(passoMusical!==agora){
        passoMusical=agora;washMat.color.copy(mFesta.color);washMat.opacity=.11+.21*batida;
        djLeds.emissiveIntensity=.23+.95*batida;
        djLeds2.emissiveIntensity=.12+.38*batida;
        for(let i=0;i<16;i++){
          const h=.034+(.06+.18*batida)*(.21+.79*Math.abs(Math.sin(i*.57+compasso*2.7)));
          matrixMusica.position.set(-.885+i*.115,.062+h/2,-1.368);
          matrixMusica.scale.set(.065,h,.016);matrixMusica.updateMatrix();faixasMusicais.setMatrixAt(i,matrixMusica.matrix);
        }
        faixasMusicais.instanceMatrix.needsUpdate=true;
        wash[0].position.x=-.68+.37*Math.sin(compasso*.74);wash[0].position.z=-.35+.24*Math.cos(compasso*.53);
        wash[1].position.x=.68+.38*Math.cos(compasso*.73);wash[1].position.z=.35+.13*Math.sin(compasso*.58);
      }
    }
    luzPalco.color.setHex(FESTAS[reserva.id]?.cor??0xffb371);luzPalco.intensity=5.5+1.5*Math.sin(relogio*3.6);
    fogo.emissiveIntensity=1.2+.36*Math.sin(relogio*8)+.18*Math.sin(relogio*17);
    luzBrasa.intensity=fogo.emissiveIntensity*1.52;
    if(fuma[0].visible)for(const [i,n] of fuma.entries()){
      if(!n.visible)continue;
      const f=(relogio*.41+i/fuma.length)%1;
      const brisa=.13*Math.sin(relogio*.56)+.09*Math.sin(relogio*.91);
      n.position.set(gx+(brisa+Math.sin(i*17+f*3.7)*.33)*f,2.953+f*1.32,gz+.13+f*(.51+brisa));
      const v=.113+f*.49;n.scale.set(v,v*(1.08+.13*Math.sin(i*4)),1);
      n.material.opacity=.32*Math.sin(Math.PI*f)**1.02*(1-.40*f);
      n.material.rotation=i*.66+f*.84;
    }
    festa.visible=Boolean(reserva&&dist<25);
    if(festa.visible&&anim.camera)convidados.tick(anim);
  }
  sincronizar();
  function dispose(){
    convidados.dispose();
    globalThis.document?.removeEventListener('visibilitychange',abaAudio);
    pausarAudio();somMaster?.disconnect();somCtx?.close()?.catch(()=>{});somCtx=null;somMaster=null;
    raiz.traverse(o=>{if(o.isInstancedMesh)o.dispose()});
    const texturas=new Set();
    for(const m of materiais){if(m.map)texturas.add(m.map);m.dispose()}
    for(const t of texturas)t.dispose();
    for(const g of geometrias)g.dispose();
    raiz.removeFromParent();
  }
  const aderecosFesta={palco,violao:viola,bateria,teclado,microfone:mic,mesaDj:som,balcao:tabua,braseiro:brasas};
  return {raiz,colisoes,posto,sincronizar,tick,dispose,liberarAudio,pausarAudio,audioAtivo,aderecosFesta,pisoPalco,portaBloqueia:portasSalao.bloqueia};
}

