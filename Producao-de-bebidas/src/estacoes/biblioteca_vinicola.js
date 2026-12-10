
import * as T from '../../vendor/three.module.js';
import { criarPinturaPlaca } from './placas_proporcionais.js';
import { criarVolumesInterativos,volumesDaPrateleira } from './biblioteca_livros_3d.js';

const X=13.35,Z=-9.15;
export const AREA_BIBLIOTECA=[9.15,17.55,-12.55,-5.35];
export const ENTRADA_BIBLIOTECA=[13.35,-5.45];
export const INICIO_BIBLIOTECA=[13.35,0,-4.72];

const TAGS={
  conceitos:{titulo:'Conceitos',nota:'Matérias-primas e processos',cor:0x648a79},
  tecnicas:{titulo:'Técnicas',nota:'Produção e boas práticas',cor:0xa36a50},
  laboratorio:{titulo:'Laboratório',nota:'Análises e instrumentação',cor:0x5f8598},
  documentos:{titulo:'Documentos',nota:'Referências e materiais',cor:0x9a7949},
};
const posicionar=(g,o,x,y,z)=>{o.position.set(x,y,z);g.add(o);return o;};

function blocoEstofado(){
  const s=new T.Shape(),r=.14;
  s.moveTo(-.42+r,-.42);s.lineTo(.42-r,-.42);s.quadraticCurveTo(.42,-.42,.42,-.42+r);
  s.lineTo(.42,.42-r);s.quadraticCurveTo(.42,.42,.42-r,.42);
  s.lineTo(-.42+r,.42);s.quadraticCurveTo(-.42,.42,-.42,.42-r);
  s.lineTo(-.42,-.42+r);s.quadraticCurveTo(-.42,-.42,-.42+r,-.42);
  const g=new T.ExtrudeGeometry(s,{depth:.74,steps:1,curveSegments:4,bevelEnabled:true,bevelSegments:3,bevelThickness:.11,bevelSize:.08});
  g.center();g.computeVertexNormals();return g;
}

export function montarBibliotecaVinicola(pai,{s,add=posicionar}={}){
  const raiz=add(pai,new T.Group(),X,0,Z);
  raiz.name='Biblioteca da vinícola';
  const interior=add(raiz,new T.Group(),0,0,0);interior.name='Interior da biblioteca';
  let destino=raiz;
  const colisoes=[],botoes=[],recursos=new Set(),cam=new T.Vector3(),olhar=new T.Vector3();
  const sinais=new Map(),mesasLivro=[],volumes=criarVolumesInterativos(interior,botoes,recursos);
  const lotes=new Map(),m=new T.Matrix4(),p=new T.Vector3(),q=new T.Quaternion(),sc=new T.Vector3(),e=new T.Euler(),c=new T.Color();
  const geos={
    cx:new T.BoxGeometry(1,1,1), cil:new T.CylinderGeometry(1,1,1,14),
    sph:new T.SphereGeometry(1,12,8), folha:new T.SphereGeometry(1,10,6), aro:new T.TorusGeometry(1,.047,7,22),
    estofado:blocoEstofado(),
    vaso:new T.LatheGeometry([[0,0],[.120,0],[.150,.016],[.181,.075],[.195,.149],[.190,.224],[.184,.268],
      [.179,.274],[.166,.274],[.164,.250],[.174,.175],[.161,.085],[.129,.030],[0,.025]].map(([r,y])=>new T.Vector2(r,y)),28),
    xicara:new T.LatheGeometry([[0,0],[.028,0],[.035,.008],[.047,.033],[.052,.063],[.053,.075],[.049,.077],
      [.042,.076],[.041,.058],[.035,.033],[.021,.018],[0,.016]].map(([r,y])=>new T.Vector2(r,y)),26),
    canecaAro:new T.TorusGeometry(1,.166,8,26),
    cúpula:new T.CylinderGeometry(.065,.124,.135,28,1,true),
  };
  Object.values(geos).forEach(g=>recursos.add(g));
  const material=(o={})=>{const mat=new T.MeshStandardMaterial({roughness:.76,...o});recursos.add(mat);return mat;};
  const mParede=material(),madeira=material({roughness:.63}),latão=material({roughness:.40,metalness:.52}),
    papel=material({roughness:.94}),ceramica=material({roughness:.34}),mTecido=material({roughness:.95}),
    mVidro=material({roughness:.27,color:0xb9d7cf,transparent:true,opacity:.18,depthWrite:false}),
    mLuz=material({color:0xffe4bd,emissive:0xf0ac57,emissiveIntensity:.45}),
    mTelha=material({roughness:.88});
  const B=0x775747,E=0x4a3b35,C=0xb2835b,J=0xcfbb93,TETO=0x815746, VERDE=0x4c6c60;
  function parte(tipo,mat,x,y,z,w,h,d,cor,rx=0,ry=0,rz=0){
    const id=mat.id+':'+tipo+':'+destino.id;
    if(!lotes.has(id))lotes.set(id,{tipo,mat,destino,parcelas:[]});
    m.compose(p.set(x,y,z),q.setFromEuler(e.set(rx,ry,rz)),sc.set(w,h,d));
    lotes.get(id).parcelas.push([m.clone(),cor]);
  }
  const cx=(mat,...args)=>parte('cx',mat,...args);
  function peçaMóvel(g,mat,x,y,z,w,h,d,rx=0,ry=0,rz=0,geo=geos.cx){
    const mesh=add(g,new T.Mesh(geo,mat),x,y,z);
    mesh.scale.set(w,h,d);mesh.rotation.set(rx,ry,rz);return mesh;
  }
  const cil=(mat,...args)=>parte('cil',mat,...args);
  const sf=(mat,...args)=>parte('sph',mat,...args);
  const col=(x0,x1,z0,z1)=>colisoes.push([X+x0,X+x1,Z+z0,Z+z1]);
  function pr(x,z,y0=0,paleta=0){
    const tom=paleta===0?0xab7958:0x79958b;
    parte('vaso',ceramica,x,y0,z,1,1,1,tom);
    cil(ceramica,x,y0+.012,z,.161,.024,.161,paleta===0?0xb78863:0x68877a);
    parte('aro',ceramica,x,y0+.254,z,.183,.183,.074,paleta===0?0xc69a78:0xa1b3a1,Math.PI/2);
    cil(mParede,x,y0+.246,z,.166,.009,.166,0x534332);
    for(let i=0;i<7;i++){
      const a=i*2.399,xx=Math.cos(a),zz=Math.sin(a),h=.29+(i%3)*.102;
      const curva=new T.CatmullRomCurve3([
        new T.Vector3(x+xx*.022,y0+.25,z+zz*.022),
        new T.Vector3(x+xx*.073,y0+.25+h*.49,z+zz*.072),
        new T.Vector3(x+xx*.134,y0+.25+h,z+zz*.132),
      ]);
      const caule=new T.TubeGeometry(curva,10,.0065,5,false);recursos.add(caule);
      interior.add(new T.Mesh(caule,material({color:i%2?0x687956:0x547055,roughness:.88})));
      const folha=i%2?.147:.173;
      parte('folha',mParede,x+xx*.167,y0+.25+h+.051,z+zz*.169,.074,folha,.030,
        [0x587652,0x8a9a67,0x497355][i%3],zz*.77,a,-xx*.69);
    }
  }
  function cafe(x,sup,z,cor=0xd5c7ac,giro=.3){
    cil(ceramica,x,sup+.007,z,.100,.014,.100,0xb5a283);
    parte('aro',ceramica,x,sup+.012,z,.082,.082,.024,cor,Math.PI/2);
    parte('xicara',ceramica,x,sup+.015,z,1,1,1,cor);
    cil(ceramica,x,sup+.077,z,.038,.004,.038,0x58443b);
    const dx=Math.cos(giro)*.053,dz=-Math.sin(giro)*.053;
    parte('canecaAro',ceramica,x+dx,sup+.054,z+dz,.026,.031,.025,cor,0,giro,0);
    // Small spoon rests on the saucer, not on the floating top surface.
    sf(latão,x-.061,sup+.021,z+.034,.032,.009,.023,0xbcaf99);
    cx(latão,x-.052,sup+.020,z+.070,.009,.006,.061,0xb5a594,0,.18,0);
  }

  // Slab, walnut floor with alternating planks, and flush entry threshold.
  cx(mParede,0,-.041,.135,8.21,.144,7.12,0x897e6b);
  for(let i=0;i<24;i++)cx(madeira,(-11.5+i)*.337,.027,.14,.332,.028,6.92,[0x846951,0x8b6f56,0x96765b,0x8d6c51,0x9b795f][i%5]);
  cx(mParede,0,.020,3.665,2.18,.040,.34,0xb8ab8e);
  cx(mParede,0,.013,3.782,2.38,.025,.175,0x9e927e);
  cx(mTecido,0,.045,1.04,1.47,.008,3.46,0x557567);
  for(const x of [-.680,.680])cx(mTecido,x,.051,1.04,.031,.003,3.39,0xd1b68b);
  for(let i=0;i<8;i++){
    const z=-.453+i*.46;
    cx(mTecido,0,.052,z,.117,.003,.117,0x8b9a7b,0,Math.PI/4,0);
  }
  // The portal remains an actual gap; all collision walls follow the pillars.
  const frente=3.56,fundo=-3.31,lado=3.994,H=2.84;
  const janelaFrente={travessa:2.152,espessura:.118};
  const janelaLado={travessa:2.143,espessura:.084};
  // A verga entra um pouco no caixilho para vedar o vão também em ângulo oblíquo.
  const inicioVerga=({travessa,espessura})=>travessa+espessura/2-.022;
  const vergaLateral=inicioVerga(janelaLado),vergaFrontal=inicioVerga(janelaFrente);
  const pano=(x,y,z,w,h,d)=>cx(mParede,x,y,z,w,h,d,0xc8b79b);
  pano(0,H/2,fundo,8.12,H,.158);
  for(const k of [-1,1]){
    const x=k*lado;
    pano(x,H*.5,-1.14,.167,H,4.33);
    pano(x,.456,2.298,.167,.912,2.55);
    pano(x,(H+vergaLateral)/2,2.298,.167,H-vergaLateral,2.55);
    const topoOmbreira=vergaLateral+.022,baseOmbreira=.804;
    for(const z of [1.01,3.52])pano(x,(topoOmbreira+baseOmbreira)/2,z,.165,topoOmbreira-baseOmbreira,.143);
    pano(k*2.58,.450,frente,3.04,.90,.170);
    pano(k*2.58,(H+vergaFrontal)/2,frente,3.04,H-vergaFrontal,.170);
    for(const xx of [1.11,3.98])pano(k*xx,1.46,frente,.172,1.48,.179);
    cx(madeira,k*2.49,.100,frente+.10,2.92,.145,.060,E);
    cx(madeira,x,.109,.130,.064,.135,6.78,E);
    cx(madeira,x,2.741,.12,.211,.187,6.94,E);
    // Low masonry planted frame, ending before the walkable doorway.
    col(k<0?-4.088:3.90,k<0?-3.90:4.088,-3.394,3.65);
    col(k<0?-4.07:1.04,k<0?-1.04:4.07,3.454,3.656);
  }
  pano(0,2.643,frente,2.275,.393,.225);
  col(-4.09,4.09,-3.43,-3.198);
  cx(madeira,0,.135,fundo+.10,7.99,.15,.073,E);
  for(const x of [-1.095,1.095]){
    cx(madeira,x,1.16,frente+.045,.156,2.325,.328,B);
    cx(madeira,x,1.22,frente+.219,.087,2.419,.063,C);
    cx(mParede,x,.155,frente+.071,.234,.31,.342,0xa09079);
    cx(latão,x,2.324,frente+.24,.141,.077,.064,0xad884d);
  }
  cx(madeira,0,2.454,frente+.058,2.394,.184,.326,B);
  cx(madeira,0,2.554,frente+.190,2.508,.055,.191,C);
  // Windows have actual openings and subtle reflection instead of opaque panes.
  for(const k of [-1,1]){
    const xx=k*2.55,x=k*3.99;
    cx(mVidro,xx,1.526,frente,2.73,1.21,.030,0xc3e4da);
    for(const y of [.923,janelaFrente.travessa])cx(madeira,xx,y,frente,2.76,janelaFrente.espessura,.285,C);
    for(const m of [-1,0,1])cx(madeira,xx+m*1.342,1.532,frente,.082,1.20,.211,E);
    cx(madeira,xx,1.538,frente,2.69,.052,.178,B);
    cx(mVidro,x,1.542,2.296,.032,1.196,2.36,0xc3e4da);
    for(const y of [.935,janelaLado.travessa])cx(madeira,x,y,2.296,.26,janelaLado.espessura,2.43,C);
    for(const z of [1.114,2.295,3.477])cx(madeira,x,1.541,z,.202,1.21,.086,B);
    cx(madeira,x,1.547,2.296,.170,.052,2.39,E);
    // External supports, brass lantern visible from the central path.
    const fx=k*1.435;
    cx(madeira,fx,2.10,frente+.122,.098,.256,.11,E);
    cx(latão,fx,2.155,frente+.239,.038,.038,.251,0xb09057);
    cx(latão,fx,2.092,frente+.34,.185,.039,.177,0xb09057);
    cx(mLuz,fx,1.963,frente+.34,.123,.218,.132,0xffe6b3);
    cx(latão,fx,1.841,frente+.34,.163,.034,.161,0x9d7948);
    for(const a of [-1,1])for(const b of [-1,1])
      cx(latão,fx+a*.069,1.965,frente+.34+b*.073,.016,.213,.016,0x846449);
  }

  // Two eaves and gables stay above sight line and keep weather out.
  const largura=4.47,subida=.93,diagonal=Math.hypot(largura,subida);
  for(const k of [-1,1]){
    cx(mTelha,k*largura/2,3.314,.139,diagonal,.135,7.48,TETO,0,0,-k*Math.atan(subida/largura));
    cx(madeira,k*4.417,2.853,.139,.144,.114,7.48,E);
    for(let i=0;i<25;i++){
      const z=-3.46+i*.302;
      cx(mTelha,k*largura/2,3.395,z,diagonal,.031,.034,i%3===0?0xaa7657:0x97684e,0,0,-k*Math.atan(subida/largura));
    }
  }
  cx(mTelha,0,3.817,.139,.153,.151,7.50,0x936446);
  function empena(z){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute([-4.095,2.800,z,4.095,2.800,z,0,3.713,z],3));
    g.computeVertexNormals();
    const mat=material({color:0xe0c8a3,side:T.DoubleSide});recursos.add(g);
    const mesh=new T.Mesh(g,mat);raiz.add(mesh);
    cx(madeira,0,2.832,z,.115,.171,8.23,E,0,Math.PI/2,0);
    for(const x of [-2.42,-1.21,0,1.21,2.42]){
      const h=.826*(1-Math.abs(x)/4.07);
      cx(madeira,x,2.87+h*.5,z+.014,.075,h,.073,B);
    }
  }
  empena(frente+.033);empena(fundo-.05);
  destino=interior;
  cx(madeira,0,2.693,.16,7.92,.107,.127,E);
  cx(madeira,0,2.662,-2.27,7.92,.084,.123,E);
  function luminaria(x,z){
    cil(latão,x,2.556,z,.078,.049,.078,0x967950);
    cil(latão,x,2.380,z,.014,.329,.014,0x6d5b49);
    const g=new T.CylinderGeometry(.099,.208,.137,28,1,true);recursos.add(g);
    const a=new T.Mesh(g,ceramica);a.material=material({color:0x856446,side:T.DoubleSide});add(interior,a,x,2.173,z);
    sf(mLuz,x,2.109,z,.110,.055,.110,0xffdc95);
  }
  for(const [x,z] of [[-2.35,.92],[2.35,.92],[0,-1.45]])luminaria(x,z);

  function quadro({x,y,z,w,h,titulo,nota='',tom=0x536e62,ry=0,botao='',px=x,pz=z,mapa=false}){
    const arte=criarPinturaPlaca(w,h,mapa?'visor':'biblioteca');
    const textura=arte?.textura??null;
    if(arte){arte.desenhar(titulo,nota);recursos.add(textura);}
    const mPainel=material({color:textura?0xffffff:tom,map:textura,emissive:mapa?0x3b9776:0x534126,emissiveIntensity:mapa?.28:.14,roughness:mapa?.38:.70});
    const g=new T.PlaneGeometry(w,h);recursos.add(g);
    const painel=add(destino,new T.Mesh(g,mPainel),x,y,z);painel.rotation.y=ry;
    painel.name=botao?'Biblioteca · '+titulo:titulo;
    if(botao){
      painel.userData.acao='abrirBiblioteca';painel.userData.prateleira=botao;
      botoes.push({obj:painel,acao:'abrirBiblioteca',prateleira:botao,posicao:[X+px,0,Z+pz]});
    }
    return painel;
  }

  destino=raiz;
  cx(madeira,0,2.635,frente+.184,2.362,.456,.112,E);
  quadro({x:0,y:2.635,z:frente+.247,w:2.243,h:.390,titulo:'Biblioteca',nota:'Da Terra ao Copo',tom:VERDE});
  destino=interior;
  let rng=726372;
  function rnd(){rng=(Math.imul(1664525,rng)+1013904223)|0;return (rng>>>0)/4294967296;}
  const mioloLivro=material({color:0xe3cfaa,roughness:.94}), bronzeLivro=material({color:0xd9b577,metalness:.30,roughness:.59});
  const vidroExpositor=material({color:0xcbe4da,transparent:true,opacity:.39,depthWrite:false,roughness:.18});
  const geoCopo=new T.LatheGeometry([[0,0],[.065,0],[.070,.014],[.076,.143],[.073,.153],[.064,.153],
    [.059,.140],[.052,.020],[0,.018]].map(([a,b])=>new T.Vector2(a,b)),24);
  recursos.add(geoCopo);
  function miniaturaEstante(id,ponto,peca,y){
    const [x,z]=ponto(.275,.139);
    peca(madeira,.275,y+.013,.143,.252,.025,.216,0x926a4d);
    if(id==='conceitos'){
      cil(ceramica,x,y+.058,z,.093,.060,.093,0x9e7055);
      for(const [dx,dy,dz] of [[-.043,.108,0],[.018,.108,-.031],[.048,.104,.022],[-.010,.104,.049],[.006,.145,.013]])
        sf(mParede,x+dx,y+dy,z+dz,.044,.044,.043,0x5c3d67);
      parte('folha',mParede,x+.027,y+.166,z+.005,.064,.016,.055,0x84955a,0,.44,.34);
    }else if(id==='tecnicas'){
      const tonel=new T.LatheGeometry([[0,0],[.070,0],[.079,.017],[.092,.078],[.079,.145],[.070,.154],[0,.154]]
        .map(([r,h])=>new T.Vector2(r,h)),19);recursos.add(tonel);
      const [a,b]=ponto(-.025,0), ang=Math.atan2(x-a,z-b);
      const f=add(interior,new T.Mesh(tonel,material({color:0xa27954})),x,y+.115,z);
      const eixo=new T.Vector3(Math.cos(ang),0,-Math.sin(ang)).normalize();
      f.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),eixo);
      f.position.addScaledVector(eixo,-.077);
      for(const d of [-.052,.057]){
        const aro=add(interior,new T.Mesh(geos.aro,bronzeLivro),x+eixo.x*d,y+.115,z+eixo.z*d);
        aro.scale.setScalar(.084);aro.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),eixo);
      }
    }else if(id==='laboratorio'){
      add(interior,new T.Mesh(geoCopo,vidroExpositor),x,y+.025,z);
      cil(ceramica,x,y+.073,z,.056,.062,.056,0x8ba170);
      for(const [i,h] of [.079,.109,.138].entries())peca(papel,.272,y+h,.209,.042-i*.005,.004,.009,0xf5e0b6);
    }else{
      for(let j=0;j<3;j++){
        peca(papel,.275+(j%2)*.020,y+.043+j*.029,.126,.207-j*.022,.026,.175,0xc2a77b+j*0x050802);
        peca(madeira,.275+(j%2)*.020,y+.053+j*.029,.215,.061,.008,.010,0x947257);
      }
      peca(latão,.283,y+.142,.136,.142,.012,.122,0xb19a68);
    }
  }
  function estante(id,x,z,ry){
    const info=TAGS[id],sn=Math.sin(ry),cs=Math.cos(ry);
    function ponto(u,v){return [x+cs*u+sn*v,z-sn*u+cs*v];}
    function peca(mat,u,y,v,w,h,d,cor,ang=0){
      const [xx,zz]=ponto(u,v);cx(mat,xx,y,zz,w,h,d,cor,0,ry,ang);
    }
    peca(madeira,0,.099,0,1.70,.124,.627,E);
    for(const k of [-1,1])peca(madeira,k*.797,1.114,0,.095,2.000,.560,B);
    peca(madeira,0,1.127,-.243,1.552,1.923,.075,E);
    for(const y of [.203,.686,1.164,1.640,2.054]){
      peca(madeira,0,y,.014,1.631,.046,.576,B);
      peca(madeira,0,y,.300,1.65,.027,.055,C);
    }
    peca(madeira,0,2.155,0,1.728,.164,.648,E);
    peca(latão,0,2.244,.315,1.69,.024,.052,info.cor);
    const [a,b]=ponto(0,.329),[ax,bz]=ponto(0,1.014);
    const etiqueta=quadro({x:a,y:2.153,z:b,w:1.581,h:.152,titulo:info.titulo,nota:info.nota,tom:info.cor,ry,botao:id,px:ax,pz:bz});
    sinais.set(id,{etiqueta,inicio:.14,aberto:0,impulso:0});
    const [clickX,clickZ]=ponto(0,.244);
    // A tall picking face makes the whole shelf usable while the clear label is kept above the book rows.
    const clickGeo=new T.PlaneGeometry(1.60,2.052);
    recursos.add(clickGeo);
    const hit=add(interior,new T.Mesh(clickGeo,new T.MeshBasicMaterial({visible:false})),clickX,1.207,clickZ);
    recursos.add(hit.material);hit.name='Estante interativa · '+info.titulo;hit.rotation.y=ry;
    hit.userData.acao='abrirBiblioteca';hit.userData.prateleira=id;
    botoes.at(-1).obj=hit;
    const xx=.36,zz=.866;
    col(x-xx,x+xx,z-zz,z+zz);
    const docs=volumesDaPrateleira(id);
    const primeiro=Math.ceil(docs.length*.30),segundo=Math.ceil(docs.length*.29),
      terceiro=Math.min(4,Math.floor(docs.length*.15)),quarto=docs.length-primeiro-segundo-terceiro;
    const linhas=[primeiro,segundo,terceiro,quarto];
    let j=0;
    for(const [row,y] of [.226,.709,1.187,1.663].entries()){
      const comEspaco=row===2,qtd=linhas[row],direita=comEspaco?.121:.737;
      const larguraTotal=direita+.727;
      const passo=Math.min(.239,larguraTotal/Math.max(1,qtd));
      for(let i=0;i<qtd;i++){
        const doc=docs[j], w=Math.min(passo-.017,.127+rnd()*.108);
        const h=.244+rnd()*.118,d=.178+rnd()*.064;
        const u=-.727+passo*(i+.5)+Math.sin(j*1.1)*.006;
        const v=.257-d*.45+(i%3)*.012;
        const [xx,zz]=ponto(u,v),[px,pz]=ponto(u,.946);
        volumes.incluir(doc,{cat:id,numero:j+1,x:xx,y:y+h/2,z:zz,ry,w,h,d,rz:(rnd()-.50)*.050,posicao:[X+px,0,Z+pz]});
        j++;
      }
      if(comEspaco)miniaturaEstante(id,ponto,peca,y);
    }
  }
  estante('conceitos',-3.55,.89,Math.PI/2);
  estante('tecnicas',-3.55,-1.19,Math.PI/2);
  estante('laboratorio',3.55,.89,-Math.PI/2);
  estante('documentos',3.55,-1.19,-Math.PI/2);
  volumes.finalizar();

  // Reference station: a real desk, glass screen facing the approach, keyboard and fixed lamp.
  const D=-2.645;
  cx(madeira,0,.824,D,1.916,.096,.807,C);
  cx(madeira,0,.741,D+.349,1.75,.129,.079,E);
  for(const x of [-.813,.813])for(const z of [D-.291,D+.285])
    cx(madeira,x,.430,z,.122,.777,.128,E);
  cx(madeira,.668,.533,D-.031,.485,.334,.586,B);
  for(const y of [.463,.609])cx(latão,.670,y,D+.274,.175,.024,.029,0xa48652);
  parte('estofado',latão,0,.889,D-.183,.502,.039,.300,0x777a75);
  cx(madeira,0,1.011,D-.223,.095,.233,.109,0x545c58);
  parte('estofado',madeira,0,1.304,D-.272,.876,.492,.147,0x384644);
  cx(latão,0,1.319,D-.211,.831,.452,.049,0x70817a);
  cx(mVidro,0,1.313,D-.178,.765,.398,.012,0xcce0ce);
  const tela=quadro({x:0,y:1.313,z:D-.169,w:.754,h:.389,titulo:'Acervo digital',nota:'Selecionar · abrir a biblioteca',botao:'computador',px:0,pz:D+.93,mapa:true});
  const ledPC=material({color:0xb7dbad,emissive:0x70bf78,emissiveIntensity:.62});
  peçaMóvel(interior,ledPC,.354,1.095,D-.184,.014,.013,.014,0,0,0,geos.sph);
  for(const x of [-.347,-.305,-.266])cx(latão,x,1.094,D-.185,.018,.009,.010,0x849590);
  const tecla=peçaMóvel(interior,mioloLivro,.208,.895,D+.183,.118,.011,.046);
  sinais.set('computador',{etiqueta:tela,tecla,ledPC,inicio:.23,aberto:0,impulso:0});
  parte('estofado',madeira,-.041,.884,D+.122,.761,.024,.259,0x4e5b58,-.051);
  for(let a=0;a<13;a++)for(let b=0;b<4;b++){
    if(b===3&&(a>=9||a<3))continue;
    const key=0xa3a795+(a%4===0?0x080807:0);
    parte('estofado',papel,-.041+(a-6)*.053,.905-b*.002,D+.031+b*.057,.042,.014,.041,key);
    if(b<3)cx(papel,-.040+(a-6)*.053,.914-b*.002,D+.031+b*.057,.013,.0015,.008,0x66685b);
  }
  cx(madeira,.566,.874,D+.165,.255,.010,.267,0x83866e,0,.11,0);
  sf(madeira,.566,.902,D+.149,.056,.030,.089,0x5e6b65);
  cx(latão,.565,.927,D+.165,.010,.007,.054,0x323739,0,0,.001);
  cil(latão,.566,.940,D+.145,.015,.021,.015,0xb0ab93);
  const linhaRato=new T.CatmullRomCurve3([new T.Vector3(.566,.903,D+.063),new T.Vector3(.611,.881,D-.113),
     new T.Vector3(.602,.889,D-.283),new T.Vector3(.316,.884,D-.303)]);
  const fio=new T.TubeGeometry(linhaRato,12,.006,5,false);recursos.add(fio);
  interior.add(new T.Mesh(fio,material({color:0x4d5a55})));
  parte('estofado',latão,-.760,.890,D-.162,.230,.039,.183,0x8c764e);
  const juntaX=-.736,juntaZ=D-.171;
  cx(latão,juntaX,1.075,juntaZ,.024,.342,.025,0xb19461,0,0,-.055);
  sf(latão,-.719,1.242,juntaZ,.034,.032,.032,0x9b8158);
  cx(latão,-.657,1.286,juntaZ,.165,.021,.024,0xb89f71,0,0,.548);
  peçaMóvel(interior,material({color:0xbea375,side:T.DoubleSide,roughness:.48}),-.572,1.262,juntaZ,1,1,1,.13,0,-.19,geos.cúpula);
  sf(mLuz,-.577,1.192,juntaZ,.056,.031,.052,0xffe3a6);
  cafe(.703,.873,D-.118,0xc1a691,.67);
  col(-.970,.970,D-.437,D+.435);

  const acabamentoPagina=material({color:0xe5d1a7,roughness:.87,side:T.DoubleSide});
  if(typeof document!=='undefined'){
    const canvas=document.createElement('canvas');canvas.width=192;canvas.height=256;const ctx=canvas.getContext('2d');
    if(ctx){
      ctx.fillStyle='#e8d2a4';ctx.fillRect(0,0,192,256);
      ctx.strokeStyle='#b39a68';ctx.lineWidth=1.5;ctx.strokeRect(7,8,178,240);
      ctx.fillStyle='#94754b';ctx.fillRect(22,27,100,6);
      ctx.fillStyle='#ac8c5b';for(let i=0;i<18;i++)ctx.fillRect(22,46+i*9,123-(i%5)*5,2.2);
      ctx.fillRect(87,233,19,2.6);
      const textura=new T.CanvasTexture(canvas);textura.colorSpace=T.SRGBColorSpace;recursos.add(textura);
      acabamentoPagina.color.setHex(0xffffff);acabamentoPagina.map=textura;
    }
  }
  const geoPagina=new T.PlaneGeometry(.148,.213,10,1);recursos.add(geoPagina);
  // Cross-section arches towards the spine; this is a real leaf, no billboard.
  geoPagina.rotateX(-Math.PI/2);geoPagina.translate(.074,0,0);
  const posPag=geoPagina.getAttribute('position');
  for(let i=0;i<posPag.count;i++){const x=posPag.getX(i);posPag.setY(i,.014*Math.sin(Math.PI*x/.148));}
  geoPagina.computeVertexNormals();
  function mesaLeitura(x,z){
    cil(madeira,x,.752,z,.432,.070,.432,C);
    cil(madeira,x,.380,z,.067,.712,.067,E);
    cil(madeira,x,.069,z,.307,.073,.307,E);
    const livro=add(interior,new T.Group(),x-.060,.789,z-.021);livro.name='Livro aberto de consulta';
    livro.rotation.y=x<0?-.22:.31;
    const capa=material({color:x<0?0x815248:0x49675e});
    peçaMóvel(livro,capa,0,.006,0,.321,.018,.230);
    for(const k of [-1,1])peçaMóvel(livro,mioloLivro,k*.076,.018,0,.147,.021,.215);
    const dir=add(livro,new T.Mesh(geoPagina,acabamentoPagina),0,.030,0);
    const esq=add(livro,new T.Mesh(geoPagina,acabamentoPagina),0,.029,0);esq.rotation.y=Math.PI;
    const folha=add(livro,new T.Mesh(geoPagina,acabamentoPagina),0,.032,0);
    folha.name='Página que vira';mesasLivro.push({folha,x,z,aproximou:false,instante:-2});
    const o=x<0?.231:-.244;
    cafe(x+o,.787,z+.124,x<0?0xc4ac92:0xbfc0a7,x<0?.38:2.41);
    for(let k=0;k<2;k++)cx(papel,x+o*.87,.793+k*.006,z-.149,.114,.006,.081,0xccb38e,0,.17+k*.14,0);
    for(const lado of [-1,1]){
      const zz=z+lado*.593;
      cil(madeira,x,.432,zz,.201,.063,.201,B);
      parte('estofado',mTecido,x,.472,zz,.385,.070,.360,VERDE);
      parte('aro',latão,x,.250,zz,.124,.124,.124,0x887355,Math.PI/2);
      for(const a of [-1,1])for(const b of [-1,1])
        cx(madeira,x+a*.086,.221,zz+b*.086,.050,.415,.052,E);
      col(x-.216,x+.216,zz-.215,zz+.215);
    }
    col(x-.440,x+.440,z-.440,z+.440);
  }
  mesaLeitura(-2.21,-2.34);mesaLeitura(2.21,-2.34);

  // Keep the actual doorway open. Seat pockets live away from the entrance ramp.
  function poltrona(x,z,ry,cor){
    const sn=Math.sin(ry),cs=Math.cos(ry);
    function peca(t,m,u,y,v,w,h,d,k,rx=0,rz=0){
      parte(t,m,x+cs*u+sn*v,y,z-sn*u+cs*v,w,h,d,k,rx,ry,rz);
    }
    for(const k of [-1,1])for(const j of [-1,1])
      peca('estofado',madeira,k*.344,.126,j*.317,.081,.181,.090,E,.10*j,-.055*k);
    peca('estofado',madeira,0,.252,0,.820,.151,.788,B);
    peca('estofado',mTecido,0,.388,.029,.649,.162,.686,cor,-.075);
    peca('estofado',mTecido,0,.669,-.308,.699,.619,.216,cor,-.205);
    peca('estofado',mTecido,0,.671,-.184,.568,.466,.128,0x8c9c83,-.210);
    for(const k of [-1,1])peca('estofado',mTecido,k*.374,.536,.060,.181,.212,.726,cor,-.070);
    // A soft square throw and brass feet make the armchair read differently from the stools.
    peca('estofado',mTecido,-.132,.583,-.101,.268,.292,.111,0xb19a79,-.206,.130);
    for(const k of [-1,1])peca('cx',latão,k*.346,.057,.316,.077,.036,.077,0xb79b6d);
    col(x-.511,x+.511,z-.516,z+.493);
  }
  function puff(x,z,cor){
    parte('estofado',madeira,x,.111,z,.530,.084,.496,B);
    parte('estofado',mTecido,x,.251,z,.554,.279,.530,cor,0,.27,0);
    parte('estofado',mTecido,x,.398,z,.567,.081,.544,0xa99a81,0,.27,0);
    for(const i of [-.117,0,.117])
      sf(mTecido,x+i,.438,z-.038,.012,.009,.013,0x8d7962);
    col(x-.351,x+.351,z-.351,z+.351);
  }
  poltrona(-2.56,2.23,.45,0x758b79);
  puff(2.14,2.27,0x8e7864);
  pr(-3.395,3.050,.041,0);col(-3.60,-3.17,2.835,3.265);
  pr(3.361,2.765,.041,1);col(3.15,3.58,2.548,2.982);

  for(const {tipo,mat,destino,parcelas} of lotes.values()){
    const inst=new T.InstancedMesh(geos[tipo],mat,parcelas.length);
    inst.name='Biblioteca / peças agrupadas';
    for(const [i,[mx,cor]] of parcelas.entries()){inst.setMatrixAt(i,mx);inst.setColorAt(i,c.setHex(cor));}
    if(mat===mTelha){inst.userData.neveSuperficie='telhado';inst.name='Telhado da biblioteca';}
    inst.computeBoundingSphere();inst.receiveShadow=mat!==mVidro;destino.add(inst);
  }
  const pontosFixos=botoes.filter(b=>b.acao==='abrirBiblioteca');
  let tAnterior=null;
  function exibirSinal(id,sinal){
    const nivel=T.MathUtils.clamp(sinal.aberto+sinal.impulso*.65,0,1);
    sinal.etiqueta.material.emissiveIntensity=sinal.inicio+nivel*.31;
    if(id==='computador'){
      sinal.tecla.position.y=.895-.006*sinal.impulso;
      sinal.ledPC.emissiveIntensity=.54+nivel*1.48;
    }
  }
  return {raiz,interior,colisoes,botoes,
    detalhes(visivel){interior.visible=!!visivel;if(!visivel)volumes.destacar(null);},
    destacarLivro(id){return volumes.destacar(id);},
    ativarLivro(id){return volumes.ativar(id);},
    ativar(id){
      const sinal=sinais.get(id);if(!sinal)return false;
      sinal.impulso=1;exibirSinal(id,sinal);return true;
    },
    tick(anim){
      const camera=anim?.camera;
      if(camera){
        camera.getWorldPosition(cam);
        raiz.visible=Math.hypot(cam.x-X,cam.z-Z)<61;
      }
      const t=anim?.t??0;
      const dt=T.MathUtils.clamp(anim?.dt??(tAnterior===null?1/60:t-tAnterior),0,.12);
      tAnterior=t;
      if(!raiz.visible||!interior.visible)return;
      const perto=!!camera&&Math.hypot(cam.x-X,cam.z-Z)<7.3;
      if(perto)camera.getWorldDirection(olhar);
      volumes.tick(dt);
      for(const b of pontosFixos){
        const sinal=sinais.get(b.prateleira),px=b.obj.position.x+X,pz=b.obj.position.z+Z;
        const dx=px-cam.x,dz=pz-cam.z,d=Math.hypot(dx,dz);
        const meta=perto&&d<2.02&&d>.001&&(dx*olhar.x+dz*olhar.z)/d>.48?.86:0;
        const ultimo=sinal.aberto;
        sinal.aberto=T.MathUtils.lerp(sinal.aberto,meta,1-Math.exp(-7*dt));
        if(Math.abs(sinal.aberto-meta)<.008)sinal.aberto=meta;
        const impulso=sinal.impulso;
        sinal.impulso=Math.max(0,sinal.impulso-dt*1.54);
        if(Math.abs(sinal.aberto-ultimo)>.001||impulso!==sinal.impulso)exibirSinal(b.prateleira,sinal);
      }
      for(const mesa of mesasLivro){
        const prox=perto&&Math.hypot(cam.x-X-mesa.x,cam.z-Z-mesa.z)<1.53;
        if(prox&&!mesa.aproximou){mesa.aproximou=true;mesa.instante=t;}
        if(!prox&&Math.hypot(cam.x-X-mesa.x,cam.z-Z-mesa.z)>1.92)mesa.aproximou=false;
        mesa.folha.rotation.z=Math.PI*T.MathUtils.smoothstep(t-mesa.instante,.17,1.09);
        mesa.folha.visible=mesa.folha.rotation.z<Math.PI-.006;
      }
  }, dispose(){
    raiz.traverse(o=>{if(o.isInstancedMesh)o.dispose();});
    for(const a of recursos)a.dispose();
    raiz.removeFromParent();
  }};
}

