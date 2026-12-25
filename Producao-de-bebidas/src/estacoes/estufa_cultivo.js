import { recipienteAberto, anelTecnico, linhaTecnica } from './acabamento_infra.js';
import * as THREE from '../../vendor/three.module.js';
import { grupo,torno,visorTexto } from '../render/kit.js';
import { etiquetaCurva } from './etiqueta3d.js';
import { material } from '../render/temas.js';
import { geoFolhaOval3D,geoPetalaCurva } from './campo/comum.js';
import { folhaCrespa } from './campo/lotes_botanicos.js';

const X=-12.63, Z=-9.55, L=3.82, D=3.93;
export const AREA_ESTUFA=[X-D,X+D,Z-L,Z+L];
export const ENTRADA_ESTUFA=[X+D,Z];
export const INICIO_ESTUFA=[X+D+.74,0,Z];
const creme=0xe8dfc2, pintura=0x537565, ferro=0x405e52, inox=0x9cb4a7, verde=0x346357, azul=0x408a90;
const verdes=[0x4e733e,0x688a48,0x90ad62,0xacb86b,0x567f66];
const ripaEixos=[-3.81,-2.50,-1.24,0,1.24,2.50,3.81];

export function montarEstufaCultivo(pai,{s,add,bloco,placa}) {
  const raiz=add(pai,grupo('Estufa e cultivo de precisão'),X,0,Z);
  raiz.rotation.y=Math.PI/2;
  const colisoes=[], fixos=[], colSolo=[], colEquip={hidroponia:[],aeroponia:[]};
  const casca=add(raiz,grupo('Estrutura da estufa'),0,0,0);
  const cobertura=add(raiz,grupo('Cobertura transparente e tela de sombra'),0,0,0);
  const irrigacao=add(raiz,grupo('Irrigação com aspersores e gotejamento'),0,0,0);
  const clima=add(raiz,grupo('Climatizador e ventilação'),0,0,0);
  const hidro=add(raiz,grupo('Hidroponia — calhas NFT'),-2.08,0,-.33);
  const aero=add(raiz,grupo('Aeroponia — câmara de raízes'),2.08,0,-.33);
  const soloEsq=add(raiz,grupo('Bancada de cultivo em solo — oeste'),-2.08,0,-.33);
  const soloDir=add(raiz,grupo('Bancada de cultivo em solo — leste'),2.08,0,-.33);
  const preparo=add(raiz,grupo('Bancada de preparo de nutrientes'),0,0,-3.02);

  const vidro=new THREE.MeshPhysicalMaterial({
    color:0xd7eee1,transparent:true,opacity:.18,depthWrite:false,roughness:.32,
    metalness:.03,side:THREE.DoubleSide,
  });
  const policarbonato=new THREE.MeshPhysicalMaterial({
    color:0xcde7d8,transparent:true,opacity:.20,depthWrite:false,roughness:.34,
    metalness:.04,side:THREE.DoubleSide,
  });
  const telaSombra=new THREE.MeshStandardMaterial({
    color:0x285748,transparent:true,opacity:.19,depthWrite:false,roughness:.85,side:THREE.DoubleSide,
  });
  const vidroTecnico=new THREE.MeshPhysicalMaterial({
    color:0xc5eaf0,transparent:true,opacity:.22,depthWrite:false,roughness:.27,side:THREE.DoubleSide,
  });
  // A translucidez continua mostrando o interior; as nervuras leem como policarbonato, nao vidro macico.
  function mapaCobertura(tipo) {
    if(typeof document==='undefined')return null;
    const c=document.createElement('canvas');c.width=c.height=64;
    const ctx=c.getContext('2d');if(!ctx)return null;
    ctx.fillStyle=tipo==='tela'?'#a4b8a6':'#edf6ed';ctx.fillRect(0,0,64,64);
    for(let i=0;i<64;i+=8){
      ctx.fillStyle=tipo==='tela'?'#405e4c':'#9fbbb0';ctx.fillRect(i,0,1,64);
      if(tipo==='tela')ctx.fillRect(0,i,64,1);
      else {ctx.fillStyle='#ffffff';ctx.fillRect(i+1,0,1,64);}
    }
    const t=new THREE.CanvasTexture(c);
    t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;
    t.repeat.set(tipo==='tela'?4:8,tipo==='tela'?8:1);t.anisotropy=4;
    return t;
  }
  policarbonato.map=mapaCobertura('flute');
  telaSombra.map=mapaCobertura('tela');
  for(const mat of [vidro,policarbonato,telaSombra,vidroTecnico]) mat.forceSinglePass=true;
  const folhaMat=material('folhaOval',undefined,0xffffff);
  const raizMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9});
  const tuboGeo=new THREE.CylinderGeometry(.5,.5,1,9);
  const folhaGeo=geoFolhaOval3D(.095,.28,.057,6);
  const folhaInterna=geoPetalaCurva(.075,.208,.068,6);
  const folhaSolo=folhaCrespa(.092,.25,1.2,6,6);
  const folhaNFT=folhaCrespa(.082,.24,1.6,6,6);
  const folhaAero=geoFolhaOval3D(.077,.283,.047,6);
  const esfera=new THREE.SphereGeometry(1,7,6);
  const peso=new THREE.Object3D(), corInst=new THREE.Color(), a=new THREE.Vector3(),b=new THREE.Vector3();
  const eixo=new THREE.Vector3(0,1,0);
  const leds = {};
  function obstaculo(lista,x0,x1,z0,z1) { lista.push([X+z0,X+z1,Z-x1,Z-x0]); }
  function peca(p,w,h,d,x,y,z,mat='pintura',cor=pintura,shadow=false) {
    const m=bloco(p,w,h,d,x,y,z,mat,cor); m.castShadow=shadow;return m;
  }
  function materialTema(chave,cor) {return material(chave,undefined,cor);}
  function marcar(m,chave,cor){
    m.userData.matKey=chave;
    m.userData.cor=cor;
    return m;
  }
  function cilindro(p,rt,rb,h,x,y,z,chave='inox',cor=inox,n=14) {
    const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,n),materialTema(chave,cor));
    marcar(m,chave,cor);return add(p,m,x,y,z);
  }
  function barra(p,origem,fim,d,chave='inoxEscuro',cor=ferro){
    a.fromArray(origem);b.fromArray(fim).sub(a);
    const m=new THREE.Mesh(tuboGeo,materialTema(chave,cor));
    marcar(m,chave,cor);m.scale.set(d,b.length(),d);m.position.copy(a).addScaledVector(b,.5);
    m.quaternion.setFromUnitVectors(eixo,b.normalize());p.add(m);return m;
  }
  function rotulo(p,w,h,x,y,z,titulo,sub='',rot=0) {
    peca(p,w+.070,h+.052,.049,x,y,z,'madeiraClara',0x967c55).rotation.y=rot;
    return placa(p,w,h,x+.029*Math.sin(rot),y,z+.029*Math.cos(rot),titulo,sub,rot);
  }
  function lamina(p,w,h,x,y,z,mat=vidro,rot=0) {
    const obj=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);
    obj.rotation.y=rot;obj.renderOrder=2;return add(p,obj,x,y,z);
  }
  function inst(p,geo,mat,arr,name) {
    const obj=new THREE.InstancedMesh(geo,mat,arr.length);
    obj.name=name;obj.castShadow=false;obj.receiveShadow=true;
    for(const [i,[x,y,z,sx,sy,sz,ry=0,rx=0,rz=0,cor]] of arr.entries()){
      peso.position.set(x,y,z);peso.scale.set(sx,sy,sz);peso.rotation.set(rx,ry,rz,'YXZ');peso.updateMatrix();
      obj.setMatrixAt(i,peso.matrix);
      if(cor!=null)obj.setColorAt(i,corInst.setHex(cor));
    }
    obj.computeBoundingSphere();p.add(obj);return obj;
  }
  function loteInfra(p,geo,chave,cor,arr,nome) {
    const m=marcar(inst(p,geo,materialTema(chave,cor),arr,nome),chave,cor);
    m.userData.ignorarRaio=true;
    return m;
  }
  function led(p,id,x,y,z,acento=0x7eca97) {
    const off=cilindro(p,.041,.044,.031,x,y,z,'ledOff',0x6f8070,10);
    const on=cilindro(p,.037,.038,.020,x,y,z+.018,'led',acento,10);
    off.rotation.x=on.rotation.x=Math.PI/2;
    on.visible=false;leds[id]=on;
  }

  peca(casca,7.63,.10,7.86,0,-.047,0,'pedraVinicola',0xc9c9ae);
  peca(casca,2.05,.036,8.70,0,.004,.393,'passeioVinicola',0xdacdab);
  for(const x of [-1.058,1.058]) peca(casca,.036,.011,7.66,x,.025,0,'pintura',0x8e9770);
  const eixoAltura=x=>2.67+1.04*Math.sqrt(Math.max(0,1-(x/L)**2));
  for(const z of ripaEixos){
    const pontos=Array.from({length:19},(_,i)=>{
      const x=-L+2*L*i/18;return new THREE.Vector3(x,eixoAltura(x),z);
    });
    const arco=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pontos),19,.034,6,false),materialTema('inoxEscuro',ferro));
    marcar(arco,'inoxEscuro',ferro);casca.add(arco);
    for(const x of [-L,L]) {
      peca(casca,.093,2.73,.096,x,1.38,z,'inoxEscuro',ferro,true);
      peca(casca,.125,.115,.13,x,.069,z,'inox',inox);
    }
  }
  for(const x of [-L,-2.59,-1.27,0,1.27,2.59,L]) {
    barra(casca,[x,eixoAltura(x),-D],[x,eixoAltura(x),D],.039,'inoxEscuro',ferro);
  }
  for(const x of [-L,L]){
    peca(casca,.14,.474,7.82,x,.236,0,'rebocoVinicola',0xa3aa96);
    peca(casca,.095,.039,7.85,x,.497,0,'inoxEscuro',ferro);
    peca(casca,.092,.059,7.85,x,2.605,0,'inoxEscuro',ferro);
    lamina(cobertura,7.74,2.07,x,1.55,0,vidro,Math.PI/2);
    obstaculo(fixos,x-.092,x+.092,-D,D);
  }
  peca(casca,7.53,.489,.170,0,.237,-D,'rebocoVinicola',0xa3aa96);
  peca(casca,7.61,.064,.092,0,2.669,-D,'inoxEscuro',ferro);
  lamina(cobertura,7.57,2.129,0,1.568,-D,vidro);
  obstaculo(fixos,-L,L,-D-.08,-D+.08);
  const arcoFachada=[[-L,2.66],...Array.from({length:21},(_,i)=>{
    const x=-L+2*L*i/20;
    return [x,eixoAltura(x)];
  }),[L,2.66]];
  const empena=new THREE.Shape();
  empena.moveTo(...arcoFachada[0]);for(const p of arcoFachada.slice(1))empena.lineTo(...p);
  empena.closePath();
  for(const z of [-D,D])add(cobertura,new THREE.Mesh(new THREE.ShapeGeometry(empena),policarbonato),0,0,z).renderOrder=2;
  for(const x of [-2.415,2.415]){
    peca(casca,2.81,.492,.168,x,.233,D,'rebocoVinicola',0xa3aa96);
    peca(casca,2.83,.063,.091,x,2.650,D,'inoxEscuro',ferro);
    peca(casca,2.83,.044,.091,x,.484,D,'inoxEscuro',ferro);
    lamina(cobertura,2.78,2.10,x,1.573,D,vidro);
    obstaculo(fixos,x-1.411,x+1.411,D-.094,D+.094);
  }
  for(const x of [-1.046,1.046]){
    peca(casca,.094,2.66,.11,x,1.327,D,'inoxEscuro',ferro,true);
    peca(casca,.046,.166,.08,x,1.07,D+.055,'inox',inox);
  }
  peca(casca,2.2,.085,.116,0,2.66,D,'inoxEscuro',ferro);
  rotulo(casca,2.79,.36,0,2.955,D+.035,'ESTUFA DA VINÍCOLA','SOLO · HIDROPONIA · AEROPONIA');
  peca(casca,2.12,.029,.34,0,.008,D+.17,'pedraVinicola',0xb0a57f);
  function lona(p,x0,x1,z0,z1,mat,curva) {
    const pontos=[], idx=[], uv=[];
    for(let i=0;i<=22;i++){
      const x=x0+(x1-x0)*i/22;
      pontos.push(x,curva(x),z0,x,curva(x),z1);
      uv.push(i/22,0,i/22,1);
      if(i)idx.push((i-1)*2,i*2,(i-1)*2+1,(i-1)*2+1,i*2,i*2+1);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pontos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
    const m=new THREE.Mesh(g,mat);m.renderOrder=2;p.add(m);return m;
  }
  const painelCurvo=lona(cobertura,-L,L,-D,D,policarbonato,x=>eixoAltura(x)+.025);
  painelCurvo.name='Painel curvo translúcido';painelCurvo.userData.neveSuperficie='telhado';
  // Calhas abertas nos beirais. Duas metades espelhadas compartilham uma geometria.
  const perfilCalha=new THREE.Shape();
  const perfilPts=[[-.105,.044],[-.104,-.015],[-.073,-.067],[.071,-.067],[.106,-.014],[.105,.044],
    [.087,.044],[.086,-.011],[.061,-.049],[-.061,-.049],[-.086,-.011],[-.087,.044]];
  perfilCalha.moveTo(...perfilPts[0]);perfilPts.slice(1).forEach(v=>perfilCalha.lineTo(...v));perfilCalha.closePath();
  const calhaGeo=new THREE.ExtrudeGeometry(perfilCalha,{depth:2*D-.05,bevelEnabled:false,curveSegments:1}).translate(0,0,-D+.025);
  loteInfra(cobertura,calhaGeo,'inoxEscuro',0x5a786b,[[-L+.115,2.633,0,1,1,1],[L-.115,2.633,0,1,1,1]],'Calhas abertas sob os beirais');
  const suportes=[], encontros=[], rebites=[];
  for(const z of ripaEixos) for(const x of [-L,L]){
    suportes.push([x,2.608,z,.177,.037,.085]);
    encontros.push([x,2.648,z,.178,.068,.123]);
    for(const a of [-1,1])rebites.push([x,1.39+1.22*a,z+.055,.018,.016,.018,0,Math.PI/2]);
  }
  loteInfra(cobertura,new THREE.BoxGeometry(1,1,1),'inox',0x8aa797,suportes,'Suportes das calhas entre os arcos');
  loteInfra(casca,new THREE.BoxGeometry(1,1,1),'inoxEscuro',0x446457,encontros,'Sapatas no encontro dos arcos');
  loteInfra(casca,new THREE.CylinderGeometry(.5,.5,1,6),'inox',0xb0c1b5,rebites,'Rebites das colunas da estufa');
  for(const dir of [-1,1]){
    const x=dir*(L-.115),z=-3.775;
    linhaTecnica(cobertura,[[x,2.59,z],[x,2.48,z],[x+dir*.091,2.34,z],[x+dir*.091,.29,z],[x+dir*.056,.193,z-.07]],.041,'inoxEscuro',0x57766a).name='Descida pluvial junto ao montante';
  }
  // Uma malha instanciada para as 18 ripas, com respiro sob a tela.
  const travessasTela=Array.from({length:18},(_,i)=>[-1.86,2.520,-2.40+i*.286,.013,1.80,.013,0,0,Math.PI/2]);
  marcar(inst(cobertura,tuboGeo,materialTema('pintura',0x647d60),travessasTela,'Ripado do sombreamento'), 'pintura',0x647d60);
  lona(cobertura,-2.76,-.96,-2.4,2.47,telaSombra,()=>2.533).name='Tela interna de sombreamento';
  for(const x of [-2.76,-.955]){
    barra(cobertura,[x,2.53,-2.52],[x,2.53,2.52],.027,'inox',inox);
    for(const z of [-2.50,0,2.50])
      barra(cobertura,[x,2.528,z],[x,eixoAltura(x)-.014,z],.015,'inoxEscuro',ferro);
  }

  // Eixos, aspersores e emissores da rede (instalação opcional).
  const coletorAgua=add(irrigacao,grupo('Coletor de água ancorado'),-3.35,0,-2.65);
  peca(coletorAgua,.32,.076,.39,0,.070,0,'pedraVinicola',0xa5a99a);
  peca(coletorAgua,.228,.36,.256,0,.278,0,'pintura',0x5f7768);
  peca(coletorAgua,.247,.037,.274,0,.449,0,'inoxEscuro',ferro);
  cilindro(coletorAgua,.067,.058,.069,0,.478,0,'inox',inox,12);
  const registro=cilindro(coletorAgua,.051,.051,.037,0,.315,.152,'pintura',azul,12);
  registro.rotation.x=Math.PI/2;
  peca(coletorAgua,.123,.022,.027,0,.315,.182,'pintura',0x71937c);
  linhaTecnica(coletorAgua,[[0,.191,-.106],[0,.144,-.219],[-.188,.117,-.235],[-.374,.111,-.235]],.024,'pintura',0x5a7f86);
  barra(irrigacao,[-3.35,.47,-2.65],[-3.35,2.54,-2.65],.092,'pintura',azul);
  barra(irrigacao,[-3.35,2.54,-2.65],[2.72,2.54,-2.65],.062,'pintura',azul);
  const fimColetor=cilindro(irrigacao,.045,.045,.027,2.707,2.54,-2.65,'inox',inox,12);
  fimColetor.rotation.z=Math.PI/2;
  for(const y of [.71,1.69,2.39]){
    anelTecnico(irrigacao,.049,.010,-3.35,y,-2.65,'inoxEscuro',ferro);
    barra(irrigacao,[-3.40,y,-2.65],[-3.808,y,-2.65],.022,'inoxEscuro',ferro);
  }
  // A tomada de baixa pressao sobe do coletor e alimenta todas as quatro linhas de gotejo.
  const xColetor=-3.35, zColetor=-2.65, yGota=1.191;
  const pressao=add(coletorAgua,grupo('Manometro e registro da irrigacao'),0,.492,.123);
  const corpoPressao=cilindro(pressao,.081,.081,.033,0,.068,0,'inoxEscuro',ferro,16);
  corpoPressao.rotation.x=Math.PI/2;
  const escalaPressao=cilindro(pressao,.069,.069,.009,0,.068,.021,'papel',0xe3e5d6,18);
  escalaPressao.rotation.x=Math.PI/2;
  const agulha=peca(pressao,.011,.051,.009,0,.085,.028,'pintura',0xba604c);
  agulha.rotation.z=-.65;
  cilindro(pressao,.019,.022,.063,0,.014,0,'inox',inox,9);
  linhaTecnica(irrigacao,[[xColetor,1.11,zColetor],[xColetor,yGota,zColetor],
    [xColetor,yGota,-2.19],[2.56,yGota,-2.19]],.014,'pintura',0x476e72).name='Derivacao de baixa pressao';
  const bocais=[],tampas=[],escala=[];
  for(let i=0;i<7;i++){
    const a=-Math.PI*.22+i*Math.PI*.238;
    escala.push([Math.cos(a)*.052,.068+Math.sin(a)*.052,.029,.008,.012,.004,0,0,a-Math.PI/2]);
  }
  loteInfra(pressao,new THREE.BoxGeometry(1,1,1),'inoxEscuro',0x345149,escala,'Marcacoes do manometro');
  const emissores=[],gotejadores=[];
  for (const x of [-2.08,2.08]){
    barra(irrigacao,[x,2.54,-2.65],[x,2.54,2.51],.044,'pintura',azul);
    for (const z of [-1.69,-.25,1.18]){
      barra(irrigacao,[x,2.54,z],[x,2.335,z],.023,'inoxEscuro',ferro);
      cilindro(irrigacao,.052,.064,.053,x,2.319,z,'pintura',verde,11);
      cilindro(irrigacao,.080,.065,.018,x,2.289,z,'pintura',0x9fbeac,12);
      bocais.push([x,2.274,z,.106,.025,.106]);
      emissores.push([x,2.259,z]);
    }
    for (const k of [-.48,.48]){
      barra(irrigacao,[x+k,1.191,-2.19],[x+k,1.191,1.53],.018,'pintura',ferro);
      tampas.push([x+k,1.191,1.536,.034,.032,.034,0,Math.PI/2]);
      for(const z of [-1.649,-.927,-.202,.524,1.252]){
        cilindro(irrigacao,.018,.026,.027,x+k,1.174,z,'pintura',azul,8);
        gotejadores.push([x+k,1.158,z]);
      }
      for(const z of [-2.02,1.38]) barra(irrigacao,[x+k,.82,z],[x+k,1.186,z],.017,'inoxEscuro',ferro);
    }
  }
  loteInfra(irrigacao,new THREE.CylinderGeometry(.29,.50,1,9),'latao',0xb4ae80,bocais,'Difusores dos aspersores');
  loteInfra(irrigacao,new THREE.CylinderGeometry(.5,.5,1,6),'inoxEscuro',ferro,tampas,'Tampas das linhas de gotejo');
  rotulo(irrigacao,.571,.220,-3.351,1.485,-2.602,'IRRIGAÇÃO');
  const gotas=new THREE.InstancedMesh(esfera,new THREE.MeshBasicMaterial({
    color:0xabe0ee,transparent:true,opacity:.61,depthWrite:false,toneMapped:false,
  }),emissores.length*12+gotejadores.length);
  gotas.name='Aspersores e gotejadores — gotas animadas';
  gotas.visible=false;
  gotas.frustumCulled=false;gotas.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  irrigacao.add(gotas);

  const montagemVent=add(clima,grupo('Ventilador de circulação'),2.09,2.24,-3.76);
  peca(montagemVent,1.24,1.151,.31,0,0,0,'inoxEscuro',ferro);
  for(const x of [-.502,.502]) for(const y of [-.46,.46]) {
    const parafuso=cilindro(montagemVent,.043,.043,.026,x,y,.171,'inox',inox,8);parafuso.rotation.x=Math.PI/2;
  }
  const rotor=add(montagemVent,grupo('Rotor animado do climatizador'),0,0,.197);
  const cubo=cilindro(rotor,.118,.118,.080,0,0,.004,'inoxEscuro',0x586e60);cubo.rotation.x=Math.PI/2;
  const laminaShape=new THREE.Shape();
  laminaShape.moveTo(.047,-.051);laminaShape.quadraticCurveTo(.171,-.185,.341,-.135);
  laminaShape.quadraticCurveTo(.458,-.086,.420,.042);laminaShape.quadraticCurveTo(.367,.162,.077,.094);laminaShape.closePath();
  const paGeo=new THREE.ExtrudeGeometry(laminaShape,{depth:.022,steps:1,bevelEnabled:true,bevelThickness:.011,bevelSize:.009,
    bevelSegments:1,curveSegments:5});
  for(let i=0;i<5;i++){
    const pa=marcar(new THREE.Mesh(paGeo,materialTema('inox',0xb7c8bc)),'inox',0xb7c8bc);
    pa.rotation.z=i*2*Math.PI/5;rotor.add(pa);
  }
  for(const r of [.178,.277,.398,.49]){
    const grade=marcar(new THREE.Mesh(new THREE.TorusGeometry(r,.012,5,24),materialTema('inoxEscuro',pintura)),'inoxEscuro',pintura);
    add(montagemVent,grade,0,0,.275);
  }
  for(const ang of [0,Math.PI*.333,Math.PI*.667]){
    barra(montagemVent,[-Math.sin(ang)*.49,-Math.cos(ang)*.49,.275],[Math.sin(ang)*.49,Math.cos(ang)*.49,.275],.021,'inoxEscuro',ferro);
  }
  for(const x of [1.64,2.54]) {
    peca(clima,.111,1.24,.135,x,2.20,-3.855,'inoxEscuro',ferro);
    peca(clima,.167,.076,.268,x,1.647,-3.755,'inox',inox);
  }
  anelTecnico(montagemVent,.507,.036,0,0,.182,'inox',0xabc5b9,'z');
  linhaTecnica(clima,[[2.55,1.48,-3.61],[2.69,1.57,-3.68],[2.67,1.93,-3.69],[2.63,2.14,-3.71]],.019,'inoxEscuro',ferro);
  peca(clima,1.06,.327,.285,2.09,1.467,-3.761,'inox',inox);
  rotulo(clima,.766,.205,2.02,1.469,-3.604,'CLIMATIZAÇÃO','CIRCULAÇÃO DE AR');
  led(clima,'climatizador',2.528,1.478,-3.573);

  function mesa(p,d=3.79){
    for(const x of [-.572,.572])for(const z of [-d/2+.111,d/2-.111]) peca(p,.067,.788,.067,x,.394,z,'inoxEscuro',ferro,true);
    for(const z of [-d/2+.111,d/2-.111]) peca(p,1.209,.055,.064,0,.334,z,'inox',inox);
  }
  function folhagem(p,pontos,nome,estilo=0){
    const aberturas=[],interiores=[],caules=[];
    for(const [i,[x,y,z,escala=1]] of pontos.entries()){
      caules.push([x,y+.032,z,.027*escala,.105,.027*escala,0,0,0,verdes[(i+1)%verdes.length]]);
      for(let k=0;k<6;k++){
        const ang=k*2.399+i*.80;
        aberturas.push([x+Math.cos(ang)*.027,y+.047,z+Math.sin(ang)*.027,escala*(.86+((i*5+k*3)%5)*.055),escala*.87,escala*(.90+((i*7+k)%6)*.044),
          ang+.16*Math.cos(i+k*1.9),-.43-k*.039+(i%3-1)*.072,.18*Math.sin(k+i),verdes[(k+i+estilo)%verdes.length]]);
      }
      for(let k=0;k<4;k++){
        const ang=k*2.399+i*.80+.62;
        interiores.push([x,y+.072,z,escala*.82,escala*.77,escala*.79,ang,-.77-k*.053,0,verdes[(k+1+i+estilo)%verdes.length]]);
      }
    }
    inst(p,tuboGeo,raizMat,caules,nome+' · caules ancorados');
    const modelo=[folhaSolo,folhaGeo,folhaNFT,folhaAero][estilo]??folhaGeo;
    marcar(inst(p,modelo,folhaMat,aberturas,nome),'folhaOval',0xffffff);
    marcar(inst(p,folhaInterna,folhaMat,interiores,nome+' · folhas novas'),'folhaOval',0xffffff);
  }
  function bancadaSolo(p,dir){
    mesa(p,3.79);
    peca(p,1.218,.112,3.75,0,.772,0,'madeira',0x806446);
    peca(p,1.112,.088,3.655,0,.835,0,'solo',0x65533d);
    for(const x of [-.583,.583])peca(p,.041,.115,3.751,x,.868,0,'madeiraClara',0x9a815b);
    for(const z of [-1.85,1.85])peca(p,1.205,.112,.048,0,.868,z,'madeiraClara',0x9a815b);
    const mudas=[];
    for(const [i,x] of [-.34,.01,.34].entries())for(let j=0;j<7;j++){
      mudas.push([x,.875,-1.504+j*.496,.70+((i*3+j)%5)*.087]);
    }
    folhagem(p,mudas,'Verdes em canteiro',dir>0?1:0);
    rotulo(p,.925,.218,0,.675,1.916,'CULTIVO EM SOLO','CANTEIRO DEMONSTRATIVO');
  }
  bancadaSolo(soloEsq,-1); bancadaSolo(soloDir,1);
  obstaculo(colSolo,-2.74,-1.42,-2.25,1.62);obstaculo(colSolo,1.42,2.74,-2.25,1.62);

  function tanque(p,x,y,z,cor,nome) {
    const tanque=add(p,grupo(nome),x,y,z);
    const perfil=[[0,0],[.282,0],[.313,.038],[.313,.364],[.294,.407],[.276,.429],[.254,.434],[0,.434]];
    const obj=torno(perfil,'pintura',cor,22);obj.castShadow=true;tanque.add(obj);
    cilindro(tanque,.115,.123,.034,0,.437,0,'inoxEscuro',ferro);
    peca(tanque,.063,.289,.017,-.106,.224,.307,'vidroFosco',0x8cb9b6);
    peca(tanque,.035,.180,.012,-.106,.190,.319,'pintura',azul);
    for(const y of [.13,.24,.34]) peca(tanque,.040,.008,.008,-.106,y,.325,'papel',creme);
    const tipo=nome.includes('NFT')?'RESERVATÓRIO NFT':'RESERVATÓRIO AEROPÔNICO';
    const adesivo=etiquetaCurva({perfil,yMin:.152,yMax:.296,angulo:1.22,segmentos:22,centro:.44,
      titulo:'SOLUÇÃO NUTRITIVA',subtitulo:tipo,faixa:'#365c5b',fundo:'#ecf0dc',escalaTitulo:.38});
    tanque.add(adesivo);
    return tanque;
  }
  const pontosHidro=[], granulosNFT=[], juntasNFT=[];
  mesa(hidro,3.89);
  for(const [i,x] of [-.443,-.153,.135,.423].entries()){
    const cano=add(hidro,grupo('Calha de filme nutritivo '+(i+1)),x,.897,0);
    cano.rotation.x=.015;
    peca(cano,.193,.041,3.71,0,0,0,'pintura',0xd3d9cc);
    for(const a of [-.093,.093]) peca(cano,.027,.104,3.71,a,.056,0,'pintura',0xe2e3d1);
    peca(cano,.191,.040,3.58,0,.112,-.057,'pintura',0xedebdd);
    peca(cano,.119,.012,3.704,0,.037,0,'pintura',0x75b7ad);
    for(let j=0;j<6;j++){
      const z=-1.495+j*.584;
      cilindro(cano,.052,.048,.031,0,.134,z,'pintura',ferro,9);
      cilindro(cano,.039,.041,.015,0,.14,z,'solo',0x57443b,9);
      for(let k=0;k<7;k++){
        const ang=k*2.399+i*.52, r=.012+(k%3)*.008;
        granulosNFT.push([x+Math.cos(ang)*r,1.046-z*.015+.003*(k%2),z+Math.sin(ang)*r,.009,.007,.008,0,0,0,
          [0x8f5b3f,0xa66b44,0xc27f51][(i+j+k)%3]]);
      }
      pontosHidro.push([x,.897+.158-z*.015,z,.78+((i+j*2)%5)*.071]);
    }
    barra(hidro,[x,.853,1.852],[x,.443,1.865],.045,'pintura',azul);
    barra(hidro,[x,.950,-1.85],[x,1.119,-1.94],.025,'pintura',verde);
    juntasNFT.push([x,.847,1.851,.067,.041,.067],[x,.453,1.864,.066,.042,.066]);
  }
  barra(hidro,[-.589,.444,1.865],[.443,.444,1.865],.064,'pintura',azul);
  barra(hidro,[-.589,.444,1.865],[-.479,.331,1.084],.061,'pintura',azul);
  barra(hidro,[-.443,1.119,-1.94],[.422,1.119,-1.94],.046,'pintura',verde);
  loteInfra(hidro,new THREE.IcosahedronGeometry(1,0),'pintura',0xffffff,granulosNFT,'Argila expandida nas cestas NFT');
  loteInfra(hidro,new THREE.CylinderGeometry(.5,.5,1,8),'inox',inox,juntasNFT,'Unioes das calhas com o retorno de agua');
  folhagem(hidro,pontosHidro,'Folhas no sistema NFT',2);
  const reservatorioNFT=tanque(hidro,-.213,.037,.967,0x497f74,'Reservatório de solução — NFT');
  linhaTecnica(hidro,[[-.479,.331,1.084],[-.434,.289,1.036],[-.368,.255,1.013],[-.316,.252,1.011]],.030,'pintura',azul);
  anelTecnico(reservatorioNFT,.301,.014,0,.323,0,'inoxEscuro',ferro);
  linhaTecnica(hidro,[[-.443,1.119,-1.94],[-.646,1.089,-1.86],[-.656,.395,-1.68],[-.621,.351,.675],[-.501,.306,.847]],.024,'pintura',verde);
  rotulo(hidro,1.006,.25,0,.666,1.924,'HIDROPONIA NFT','CIRCULAÇÃO NAS CALHAS');
  led(hidro,'hidroponia',.605,.662,1.919);
  obstaculo(colEquip.hidroponia,-2.75,-1.41,-2.325,1.65);

  mesa(aero,3.74);
  const cBox=0x44564e, borda=0x667c71;
  peca(aero,1.205,.062,3.715,0,.356,0,'pintura',cBox);
  peca(aero,.055,.599,3.718,.575,.666,0,'pintura',cBox);
  for(const z of [-1.857,1.857]) peca(aero,1.208,.599,.058,0,.667,z,'pintura',cBox);
  peca(aero,1.211,.076,3.727,0,1.003,0,'pintura',0x788f7b);
  for(const y of [.433,.925]) peca(aero,.083,.105,3.73,-.589,y,0,'pintura',borda);
  for(const z of [-1.84,-.607,.607,1.84]) peca(aero,.087,.46,.075,-.59,.667,z,'pintura',borda);
  lamina(aero,3.707,.446,-.598,.673,0,vidroTecnico,-Math.PI/2).name='Corte didático da câmara opaca';
  const pontosAero=[], pontas=[];
  for(const [i,x] of [-.324,0,.324].entries()){
    for(let j=0;j<5;j++){
      const z=-1.436+j*.715, esc=.76+((i*4+j)%6)*.065;
      pontosAero.push([x,1.07,z,esc]);
      cilindro(aero,.058,.055,.033,x,1.064,z,'pintura',ferro,10);
      for(let k=0;k<5;k++) {
        const ang=k*2.399+i*.82+j, queda=.160+(k%3)*.079+(j%2)*.022;
        let p0=[x,1.002,z];
        for(let l=1;l<=3;l++){
          const f=l/3, p1=[x+f*.063*Math.cos(ang)+Math.sin(f*3.8+ang)*.017*f,
            1.002-queda*f,z+f*.053*Math.sin(ang)+Math.cos(f*3.7+ang)*.022*f];
          pontas.push([p0,p1,.012-(l-1)*.0021,k%2?0xe1dab6:0xcebc9a]);p0=p1;
        }
      }
    }
  }
  const raizes=new THREE.InstancedMesh(tuboGeo,raizMat,pontas.length);
  raizes.name='Raízes suspensas — vista interna';
  for(const [i,[p0,p1,r,cor]] of pontas.entries()){
    a.fromArray(p0);b.fromArray(p1).sub(a);peso.position.copy(a).addScaledVector(b,.5);
    peso.scale.set(r,b.length(),r);peso.quaternion.setFromUnitVectors(eixo,b.normalize());
    peso.updateMatrix();raizes.setMatrixAt(i,peso.matrix);raizes.setColorAt(i,corInst.setHex(cor));
  }
  raizes.computeBoundingSphere();aero.add(raizes);
  folhagem(aero,pontosAero,'Folhas em suporte aeropônico',3);
  barra(aero,[.11,.514,-1.743],[.11,.514,1.751],.044,'pintura',azul);
  for(const z of [-1.360,-.46,.47,1.31]){
    for(const x of [-.357,.357]){
      barra(aero,[.11,.514,z],[x,.514,z],.024,'pintura',azul);
      cilindro(aero,.026,.031,.034,x,.541,z,'inoxEscuro',ferro,9);
    }
  }
  const nevoa=new THREE.InstancedMesh(esfera,new THREE.MeshBasicMaterial({
    color:0xc9e8dd,transparent:true,opacity:.17,depthWrite:false,toneMapped:false,
  }),24);
  nevoa.name='Névoa visível no recorte didático';
  nevoa.frustumCulled=false;nevoa.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  aero.add(nevoa);
  tanque(aero,.026,.046,1.235,0x4c6867,'Reservatório de solução — Aeroponia').scale.setScalar(.77);
  linhaTecnica(aero,[[.026,.388,1.235],[.100,.427,1.35],[.110,.472,1.44],[.110,.514,1.60]],.027,'pintura',azul);
  rotulo(aero,1.084,.25,0,.67,1.917,'AEROPONIA','CÂMARA OPACA · CORTE DIDÁTICO');
  led(aero,'aeroponia',.608,.659,1.922);
  obstaculo(colEquip.aeroponia,1.41,2.75,-2.23,1.59);

  peca(preparo,2.12,.071,.988,0,.931,0,'inox',inox,true);
  for(const x of [-.94,.94])for(const z of [-.398,.398]) peca(preparo,.071,.896,.071,x,.45,z,'inoxEscuro',ferro,true);
  peca(preparo,1.94,.053,.936,0,.27,0,'madeiraClara',0x9b865d);
  peca(preparo,.723,.068,.47,.512,.988,.021,'inoxEscuro',ferro,true);
  peca(preparo,.541,.029,.333,.49,1.039,-.002,'inox',inox);
  rotulo(preparo,.369,.14,.524,1.117,.288,'BALANÇA','PREPARO');
  const mistura=add(preparo,grupo('Cuba aberta de preparo da solução'),-.562,.964,-.10);
  mistura.add(recipienteAberto(.224,.286,.385,.025,'inox',0xa2b2a4,22));
  anelTecnico(mistura,.275,.015,0,.365,0,'inox',0xb4c1af);
  for(const a of [-1,1])linhaTecnica(mistura,[[a*.263,.25,-.068],[a*.324,.278,-.051],[a*.331,.282,.051],[a*.255,.247,.068]],.014,'inoxEscuro',ferro);
  const solucaoVisivel=cilindro(mistura,.240,.231,.014,0,.259,0,'liquido',0x7dc0a7,20);
  linhaTecnica(mistura,[[-.167,.296,-.18],[.156,.296,-.18]],.012,'inox',inox).name='Suporte da sonda na cuba';
  for(const [i,x] of [-.104,.101,.29].entries()){
    const cores=[0xc8c9a2,0x8fb49a,0x99bcc0],cor=cores[i];
    const letra=['A','B','C'][i];
    const produto=add(preparo,grupo('Concentrado '+letra),x,.967,-.348);
    const perf=[[0,0],[.066,0],[.073,.086],[.060,.158],[.039,.183],[.038,.206],[0,.206]];
    add(produto,torno(perf,'pintura',cor,24),0,0,0);
    cilindro(produto,.041,.041,.023,0,.217,0,'pintura',ferro,14);
    produto.add(etiquetaCurva({perfil:perf,yMin:.036,yMax:.133,angulo:2.29,segmentos:24,
      titulo:'CONCENTRADO '+letra,subtitulo:'NUTRIENTES',faixa:['#745c37','#3e6551','#356477'][i],
      fundo:'#f3f4e9',escalaTitulo:.41}));
  }
  const sondaA=barra(preparo,[-.151,1.019,.306],[.087,1.019,.358],.022,'pintura',azul);
  sondaA.name='Sonda da solução';
  peca(preparo,.901,.287,.108,0,1.790,-.407,'inoxEscuro',ferro);
  for(const x of [-.400,.400]){
    peca(preparo,.035,.55,.041,x,1.431,-.447,'inox',inox);
    peca(preparo,.097,.035,.112,x,.989,-.433,'inoxEscuro',ferro);
  }
  let leituraNutrientes = {sistema:'SOLO',pronto:false,circulando:false};
  const visorPreparo = add(preparo,visorTexto({w:.813,h:.208,px:512,fundo:'#102820',linhas:()=>[
    {t:'SOLUÇÃO NUTRITIVA  ·  '+leituraNutrientes.sistema,bold:true},
    {t:leituraNutrientes.pronto?(leituraNutrientes.circulando?'CIRCULAÇÃO ATIVA':'SOLUÇÃO PREPARADA'):'AGUARDANDO PREPARO',
      big:true,cor:leituraNutrientes.pronto?'#b3f5cb':'#ffdda2'},
  ]}),0,1.790,-.348);
  visorPreparo.name='LCD da solução nutritiva';visorPreparo.userData.ignorarRaio=true;
  const refrescarLCD=visorPreparo.userData.atualizar?.[0];
  delete visorPreparo.userData.atualizar; // A textura só muda quando a operação muda, não por frame.

  led(preparo,'nutrientes',.506,1.798,-.323,0x93c79a);
  const comandoPreparo=peca(preparo,.16,.145,.07,.39,1.06,.463,'pintura',0x4c9f71);
  comandoPreparo.name='Painel clicável da solução nutritiva';
  obstaculo(fixos,-1.085,1.085,-3.535,-2.496);

  const equipamentos={cobertura,irrigador:irrigacao,climatizador:clima,hidroponia:hidro,aeroponia:aero};
  let ultima='', proximo=0, atuais={}, sistema='solo', solucaoPronta=false;
  function sincronizar() {
    const cfg=s.cultivoAvancado??{};
    const tem=id=>Array.isArray(cfg.equip)&&cfg.equip.includes(id);
    sistema=cfg.sistema??'solo';
    const nutrientes=cfg.nutrientes;
    const pronto=!!nutrientes&&nutrientes.sistema===sistema&&(nutrientes.validadeDia??0)>(s.dia??1);
    solucaoPronta=pronto;
    const chave=[...Object.keys(equipamentos).map(tem),sistema,pronto,nutrientes?.perfil].join(':');
    if(chave===ultima)return;
    ultima=chave;
    atuais=Object.fromEntries(Object.entries(equipamentos).map(([id,obj])=>{
      obj.visible=tem(id);return [id,obj.visible];
    }));
    soloEsq.visible=!atuais.hidroponia;
    soloDir.visible=!atuais.aeroponia;
    LEDs(pronto);
    preparo.userData.nutrientes=nutrientes?.perfil??null;
    preparo.userData.solucaoPronta=pronto;
    solucaoVisivel.visible=pronto;
    leituraNutrientes={sistema:({solo:'SOLO',hidroponia:'NFT',aeroponia:'AEROPONIA'})[sistema]??'SOLO',pronto,
      circulando:pronto&&((sistema==='hidroponia'&&atuais.hidroponia)||(sistema==='aeroponia'&&atuais.aeroponia))};
    visorPreparo.userData.leitura=leituraNutrientes;
    refrescarLCD?.();
    nevoa.visible=atuais.aeroponia&&sistema==='aeroponia'&&solucaoPronta;
    raiz.userData.sistema=sistema;
    colisoes.length=0;colisoes.push(...fixos,
      ...(atuais.hidroponia?colEquip.hidroponia:[colSolo[0]]),
      ...(atuais.aeroponia?colEquip.aeroponia:[colSolo[1]]));
  }
  function LEDs(nutrientes){
    leds.climatizador.visible=atuais.climatizador;
    leds.hidroponia.visible=atuais.hidroponia&&sistema==='hidroponia';
    leds.aeroponia.visible=atuais.aeroponia&&sistema==='aeroponia';
    leds.nutrientes.visible=nutrientes;
  }
  function tick(anim) {
    const c=anim.camera?.position;
    const perto=!c||(c.x-X)**2+(c.z-Z)**2<35**2;
    raiz.visible=perto;
    if(!perto)return;
    const t=Number(anim.t)||0;
    if(atuais.climatizador)rotor.rotation.z=-t*9.3;
    if(t<proximo && proximo-t<.14)return;
    proximo=t+.07;
    sincronizar();
    // Mecanismos de demonstração sem mudar o estado agrícola.
    const efeitoPerto=!c||(c.x-X)**2+(c.z-Z)**2<22**2;
    gotas.visible=!!atuais.irrigador&&efeitoPerto&&anim.irrigacaoLigada!==false;
    if(gotas.visible){
      let i=0;
      for(const [x,y,z] of emissores)for(let j=0;j<12;j++){
        const fracao=(t*1.13+j*.161)%1;
        const ang=j*2.399, r=.049+fracao*(.48+(j%4)*.055);
        peso.position.set(x+Math.cos(ang)*r,y+.062*fracao-1.39*fracao*fracao,z+Math.sin(ang)*r);
        peso.rotation.set(.34*Math.cos(ang),0,.4*Math.sin(ang));
        peso.scale.set(.009+.004*fracao,.025+.018*fracao,.009+.003*fracao);
        peso.updateMatrix();gotas.setMatrixAt(i++,peso.matrix);
      }
      for(const [j,[x,y,z]] of gotejadores.entries()){
        const f=(t*.73+j*.383)%1;
        peso.position.set(x,y-.178*f,z);peso.rotation.set(0,0,0);
        peso.scale.set(.006,.008+.007*f,.006);
        peso.updateMatrix();gotas.setMatrixAt(i++,peso.matrix);
      }
      gotas.instanceMatrix.needsUpdate=true;
    }
    nevoa.visible=!!atuais.aeroponia&&sistema==='aeroponia'&&efeitoPerto&&solucaoPronta;
    if(nevoa.visible){
      for(let i=0;i<24;i++){
        const f=(t*.89+i*.179)%1, z=(i%6-2.5)*.516+.047*Math.sin(i+t);
        peso.position.set(Math.sin(i*2.39+t)*.27,.563+.329*f,z);
        const r=.031+.035*f;
        peso.scale.set(r*.92,r*.55,r*1.33);peso.rotation.set(0,0,0);peso.updateMatrix();nevoa.setMatrixAt(i,peso.matrix);
      }
      nevoa.instanceMatrix.needsUpdate=true;
    }
  }
  function dispose(){
    const geos=new Set(),mats=new Set();
    raiz.traverse(o=>{
      if(o.isInstancedMesh)o.dispose();
      if(o.geometry)geos.add(o.geometry);
      if(o.material&&!o.userData.matKey)mats.add(o.material);
    });
    geos.forEach(g=>g.dispose());mats.forEach(m=>{m.map?.dispose();m.dispose();});
    raiz.removeFromParent();
  }

  sincronizar();
  return {raiz,colisoes,sincronizar,tick,dispose,botoes:[{obj:comandoPreparo,acao:'preparoEstufa'}],
    postos:{nutrientes:[X-2.18,0,Z],irrigador:[X-2.61,0,Z+2.7]}};
}
