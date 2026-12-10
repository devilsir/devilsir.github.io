import * as THREE from '../../vendor/three.module.js';
import { modeloEmbalagemLoja,perfilSilhuetaEmbalagem } from '../sim/embalagens_loja.js';
import { garrafaOca } from './embalagens_geometria.js';

// Reuse geometry/materials between NPCs; only the transforms are instance-local.
const bases=new Map(), ponto=new THREE.Vector3();
const caixa=new THREE.BoxGeometry(1,1,1);
const tampa=new THREE.CylinderGeometry(1,1,1,12);
const garrafas=new Map();
const lugares={
  mercado:{nome:'Sacola da adega',w:.235,h:.35,d:.115,cor:[0xb18455,0x95633e],marca:0x652434,alca:0x5a3927},
  praca:{nome:'Sacola da praça',w:.274,h:.217,d:.170,cor:[0xf2cc88,0xebae66],marca:0x9b4429,alca:0x976337},
  farmacia:{nome:'Sacola da farmácia',w:.164,h:.20,d:.083,cor:[0xeaefdd,0xe9e5cc],marca:0x2b7169,alca:0x5f9f8d},
  feira:{nome:'Sacola retornável da feira',w:.226,h:.278,d:.115,cor:[0x9aab62,0xa6ac6e],marca:0x425632,alca:0x4f6341}
};
const aliases={loja:'mercado',adega:'mercado'};
const mats=new Map();
function mat(cor) {
  if (!mats.has(cor)) mats.set(cor,new THREE.MeshStandardMaterial({color:cor,roughness:.91}));
  return mats.get(cor);
}
function bl(g,x,y,z,w,h,d,cor,ang=0) {
  const m=new THREE.Mesh(caixa,mat(cor));
  m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.z=ang;g.add(m);return m;
}
function forma2D(pontos) {
  const s=new THREE.Shape();
  pontos.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));
  s.closePath();return s;
}
function quad(dst,a,b,c,d){dst.push(...a,...b,...c,...a,...c,...d);}
function malha(g,pontos,cor){
  if(!pontos.length)return;
  const geo=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(pontos,3));
  geo.computeVertexNormals();
  g.add(new THREE.Mesh(geo,mat(cor)));
}
function impresso(g,pontos,z,lado,cor){
  const mesh=new THREE.Mesh(new THREE.ShapeGeometry(forma2D(pontos),4),mat(cor));
  mesh.position.z=lado*z;
  if(lado<0)mesh.rotation.y=Math.PI;
  g.add(mesh);
}
function recortarPerfil(pts,y,cima){
  const saida=[], dentro=([,v])=>cima?v>=y:v<=y;
  pts.forEach((a,i)=>{
    const b=pts[(i+1)%pts.length];
    if(dentro(a))saida.push(a);
    if(dentro(a)!==dentro(b)&&a[1]!==y&&b[1]!==y)saida.push([THREE.MathUtils.lerp(a[0],b[0],(y-a[1])/(b[1]-a[1])),y]);
  });
  return saida;
}
function corpo(g,pts,{topo,fundo,d,aberta,gusset,papel,interno,borda,rasgo,quebra,tampo}){
  const esp=Math.min(.005,d*.07), z=d/2, zi=z-esp;
  const dentro=pts.map(([x,y])=>[x-Math.sign(x)*esp,topo-(topo-y)*(1-esp/(topo-fundo))-(aberta?0:esp*.35)]);
  function molde(anel,recorte) {
    const s=forma2D(anel);
    if(recorte)s.holes.push(recorte);
    return new THREE.ShapeGeometry(s,5);
  }
  const placas=quebra==null?[[molde(pts,rasgo),molde(dentro,rasgo),papel]]:
    [[molde(recortarPerfil(pts,quebra,false)),molde(recortarPerfil(dentro,quebra,false)),papel],
     [molde(recortarPerfil(pts,quebra,true),rasgo),molde(recortarPerfil(dentro,quebra,true),rasgo),tampo]];
  for(const lado of [-1,1]){
    for(const [face,faceInterior,cor] of placas){
      const externa=new THREE.Mesh(face,mat(cor));
      externa.position.z=lado*z;
      if(lado<0)externa.rotation.y=Math.PI;
      const interna=new THREE.Mesh(faceInterior,mat(interno));
      interna.position.z=lado*zi;
      if(lado>0)interna.rotation.y=Math.PI;
      g.add(externa,interna);
    }
  }
  const paredes=[],forro=[],arremates=[];
  for(let i=0;i<pts.length;i++){
    const j=(i+1)%pts.length, a=pts[i], b=pts[j], c=dentro[i], e=dentro[j];
    const naBoca=aberta&&a[1]===topo&&b[1]===topo;
    if(naBoca){
      quad(arremates,[...b,z],[...a,z],[...c,zi],[...e,zi]);
      quad(arremates,[...a,-z],[...b,-z],[...e,-zi],[...c,-zi]);
    }else if(gusset&&Math.abs(a[1]-b[1])>.005){
      // A sanfona dobra para dentro no centro da profundidade. Sua parte baixo
      // termina na própria linha do fundo, sem perder a junção com a sola.
      const vinco=([x,y])=>[x-Math.sign(x)*.012*(y-fundo)/(topo-fundo),y,0];
      quad(paredes,[...a,z],vinco(a),vinco(b),[...b,z]);
      quad(paredes,vinco(a),[...a,-z],[...b,-z],vinco(b));
      const vci=([x,y])=>[x-Math.sign(x)*.012*(y-fundo-esp)/(topo-fundo-esp),y,0];
      quad(forro,[...e,zi],vci(e),vci(c),[...c,zi]);
      quad(forro,vci(e),[...e,-zi],[...c,-zi],vci(c));
      if(b[1]===topo){
        quad(arremates,[...b,z],vinco(b),vci(e),[...e,zi]);
        quad(arremates,vinco(b),[...b,-z],[...e,-zi],vci(e));
      }
      if(a[1]===topo){
        quad(arremates,vinco(a),[...a,z],[...c,zi],vci(c));
        quad(arremates,[...a,-z],vinco(a),vci(c),[...c,-zi]);
      }
    }else{
      const dividir=(u,v)=>{
        if(quebra==null||(u[1]-quebra)*(v[1]-quebra)>=0)return [u,v];
        return [u,[THREE.MathUtils.lerp(u[0],v[0],(quebra-u[1])/(v[1]-u[1])),quebra],v];
      };
      const out=dividir(a,b), inn=dividir(c,e);
      for(let k=1;k<out.length;k++)quad(paredes,[...out[k-1],z],[...out[k-1],-z],[...out[k],-z],[...out[k],z]);
      for(let k=1;k<inn.length;k++)quad(forro,[...inn[k],zi],[...inn[k],-zi],[...inn[k-1],-zi],[...inn[k-1],zi]);
    }
  }
  if(rasgo){
    // O dedo pode cruzar de um lado ao outro do recorte, não há tampa ali.
    const recorte=rasgo.getPoints(5);
    const ordem=THREE.ShapeUtils.isClockWise(recorte)?recorte:recorte.slice().reverse();
    for(let i=1;i<ordem.length;i++){
      const a=ordem[i-1],b=ordem[i];
      quad(arremates,[a.x,a.y,z],[a.x,a.y,-z],[b.x,b.y,-z],[b.x,b.y,z]);
    }
  }
  malha(g,paredes,borda);malha(g,forro,interno);malha(g,arremates,borda);
}
function tubo(g,pontos,raio,cor,perfil=1){
  const curva=new THREE.CatmullRomCurve3(pontos.map(p=>new THREE.Vector3(...p)));
  const linha=new THREE.TubeGeometry(curva,16,raio,6,false);
  if(perfil!==1){
    const a=linha.attributes.position, p=new THREE.Vector3();
    for(let i=0;i<=16;i++){
      curva.getPointAt(i/16,p);
      for(let j=0;j<=6;j++){
        const k=7*i+j;
        a.setZ(k,p.z+(a.getZ(k)-p.z)*perfil);
      }
    }
    linha.computeVertexNormals();
  }
  g.add(new THREE.Mesh(linha,mat(cor)));
}
function selo(g,x,y,z,w,h,cor,lado){
  const a=w/2,b=h/2,c=Math.min(.010,b*.30);
  impresso(g,[[x-a+c,y-b],[x+a-c,y-b],[x+a,y-b+c],[x+a,y+b-c],
    [x+a-c,y+b],[x-a+c,y+b],[x-a,y+b-c],[x-a,y-b+c]],z,lado,cor);
}
function engarrafar(g,produto,x,y,h,vidro,marca){
  const perfil=produto==='cerveja'?'longneck':produto==='refrigerante'?'pet':produto==='hidromel'?'renana':
    ['uisque','vodca','gim'].includes(produto)?'quadrada':'bordalesa';
  if(!garrafas.has(perfil)){
    const geo=garrafaOca(perfil,12);
    geo.computeBoundingBox();
    const s=geo.boundingBox.getSize(new THREE.Vector3());
    geo.scale(1/s.x,1/s.y,1/s.z);
    garrafas.set(perfil,geo);
  }
  const corpo=new THREE.Mesh(garrafas.get(perfil),mat(vidro));
  corpo.position.set(x,y,0);corpo.scale.set(.065,h,.065);g.add(corpo);
  const rolha=new THREE.Mesh(tampa,mat(marca));
  rolha.position.set(x,y+h-.002,0);rolha.scale.set(.015,.016,.015);g.add(rolha);
}
function molduraDaAlca(g,rasgo,w,topo,z,lado,cor){
  const a=w*.230;
  const reforco=forma2D([[-a+.009,topo-.056],[a-.009,topo-.056],[a,topo-.047],[a,topo-.016],
    [a-.009,topo-.005],[-a+.009,topo-.005],[-a,topo-.016],[-a,topo-.047]]);
  reforco.holes.push(rasgo);
  const face=new THREE.Mesh(new THREE.ShapeGeometry(reforco,5),mat(cor));
  face.position.z=z*lado;
  if(lado<0)face.rotation.y=Math.PI;
  g.add(face);
}
function marcaDaCaixa(g,w,y,z,lado,adesivo,tinta,maleta){
  const x=-w*.104;
  if(maleta){
    impresso(g,[[x-.012,y-.025],[x+.012,y-.025],[x+.014,y-.004],[x+.006,y+.006],
      [x+.004,y+.024],[x-.004,y+.024],[x-.006,y+.006],[x-.014,y-.004]],z,lado,tinta);
    selo(g,x,y-.014,z+.00015,.018,.008,adesivo,lado);
  }else{
    impresso(g,[[x-.022,y+.003],[x-.014,y+.016],[x-.005,y+.020],[x+.010,y+.017],
      [x+.019,y+.009],[x+.022,y+.003]],z,lado,tinta);
    selo(g,x,y-.003,z,.044,.004,tinta,lado);
    impresso(g,[[x-.022,y-.009],[x+.022,y-.009],[x+.015,y-.019],[x-.014,y-.019]],z,lado,tinta);
  }
  for(let i=0;i<3;i++)selo(g,w*.073-i*.009,y+.012-i*.012,z,w*(.16-i*.05),.004,tinta,lado);
}
function consolidar(g,dobrar){
  // Um lote por cor evita uma chamada de desenho para cada costura ou friso.
  const lotes=new Map(), temporarias=new Set();
  const p=new THREE.Vector3(), n=new THREE.Vector3(), nm=new THREE.Matrix3();
  for(const o of g.children){
    o.updateMatrix();nm.getNormalMatrix(o.matrix);
    const lote=lotes.get(o.material)??{pos:[],norm:[]};
    lotes.set(o.material,lote);
    const a=o.geometry.attributes,b=o.geometry.index;
    for(let k=0;k<(b?.count??a.position.count);k++){
      const j=b?b.getX(k):k;
      p.fromBufferAttribute(a.position,j).applyMatrix4(o.matrix);
      n.fromBufferAttribute(a.normal,j).applyNormalMatrix(nm);
      dobrar?.(p,n);
      lote.pos.push(p.x,p.y,p.z);lote.norm.push(n.x,n.y,n.z);
    }
    if(o.geometry!==caixa&&o.geometry!==tampa&&![...garrafas.values()].includes(o.geometry))temporarias.add(o.geometry);
  }
  g.clear();
  for(const geo of temporarias)geo.dispose();
  for(const [m,{pos,norm}] of lotes){
    const geo=new THREE.BufferGeometry()
      .setAttribute('position',new THREE.Float32BufferAttribute(pos,3))
      .setAttribute('normal',new THREE.Float32BufferAttribute(norm,3));
    g.add(new THREE.Mesh(geo,m));
  }
}
function sacolaBase(tipo,variante,carga,produto,modelo) {
  const {nome,w:largura,h,d,cor,marca,alca,forma='sacola',pegador='corda'}=modelo??lugares[tipo];
  const w=largura*(carga===2?1.23:1), topo=pegador==='rasgo'?.027:pegador==='arco'?-.146:-.09;
  const fundo=topo-h, meio=(topo+fundo)/2;
  const pts=perfilSilhuetaEmbalagem(forma).map(([x,v])=>[x*w,topo-v*h]);
  const g=new THREE.Group();g.name=nome;
  const papel=cor[variante], interno=new THREE.Color(papel).multiplyScalar(.67).getHex();
  const lateral=new THREE.Color(papel).multiplyScalar(.83).getHex();
  const debrum=new THREE.Color(papel).lerp(new THREE.Color(alca),.29).getHex();
  const maleta=forma==='triangular'&&tipo==='mercado';
  const quebra=forma==='triangular'?topo-h*(maleta?.32:.40):null;
  const tampo=new THREE.Color(papel).lerp(new THREE.Color(0xfff3d3),maleta?.10:.25).getHex();
  const pente=quebra==null?null:(1-(maleta?.38:.20))/(topo-quebra);
  const dobrar=quebra==null?null:(p,n)=>{
    if(p.y<=quebra)return;
    const f=1-(p.y-quebra)*pente;
    n.set(n.x,n.y+p.z*pente*n.z/f,n.z/f).normalize();
    p.z*=f;
  };
  let mao;
  if(pegador==='rasgo'){
    const t=topo-.013,b=topo-.047,a=w*.179,r=.007;
    mao=new THREE.Path();
    mao.moveTo(-a+r,t);mao.quadraticCurveTo(-a,t,-a,t-r);mao.lineTo(-a,b+r);mao.quadraticCurveTo(-a,b,-a+r,b);
    mao.lineTo(a-r,b);mao.quadraticCurveTo(a,b,a,b+r);mao.lineTo(a,t-r);mao.quadraticCurveTo(a,t,a-r,t);mao.closePath();
  }
  corpo(g,pts,{topo,fundo,d,aberta:['sacola','cesta','tecido'].includes(forma),
    gusset:forma==='sacola',papel,interno,borda:lateral,rasgo:mao,quebra,tampo});
  const larguraEm=y=>Math.max(...pts.flatMap(([x,a],i)=>{
    const [xx,b]=pts[(i+1)%pts.length];
    return a===b?(y===a?[x,xx]:[]):y>=Math.min(a,b)&&y<=Math.max(a,b)?[THREE.MathUtils.lerp(x,xx,(y-a)/(b-a))]:[];
  }));
  const faceZ=d/2+.00045;
  for(const lado of [-1,1]) {
    const z=lado*(d/2+.001);
    if(forma==='estojo'){
      const emenda=topo-.073, rodape=fundo+.018;
      bl(g,0,emenda,z,w*.999,.006,.006,interno);
      bl(g,0,rodape,z,w*.999,.020,.006,lateral);
      for(const s of [-1,1]){
        bl(g,s*w*.26,meio-.015,z,.018,h*.89,.004,marca);
        bl(g,s*w*.26,meio-.015,z,.002,h*.86,.004,alca);
      }
      selo(g,0,meio-.035,faceZ,w*.352,.074,interno,lado);
      selo(g,0,meio-.035,faceZ+.00035,w*.245,.009,marca,lado);
      if(lado>0){
        bl(g,0,emenda,z,.038,.038,.009,alca);
        bl(g,0,emenda+.005,z+.004,.022,.018,.005,marca);
        bl(g,0,emenda-.005,z+.004,.010,.004,.005,interno);
      }else for(const s of [-1,1]){
        bl(g,s*w*.33,emenda,z,.026,.025,.008,alca);
        bl(g,s*w*.33,emenda,z-.003,.028,.008,.006,marca);
      }
    }else if(forma==='triangular'){
      const y=quebra-(quebra-fundo)*.52, adesivo=maleta?marca:0xf7eddb, tinta=maleta?interno:marca;
      selo(g,0,y,faceZ,w*.55,maleta?.081:.062,adesivo,lado);
      marcaDaCaixa(g,w,y,faceZ+.0004,lado,adesivo,tinta,maleta);
      const ombro=larguraEm(quebra-.004);
      bl(g,0,quebra-.004,z,ombro*1.98,.007,.005,debrum);
      molduraDaAlca(g,mao,w,topo,faceZ,lado,maleta?alca:debrum);
      for(const s of [-1,1]){
        const x=s*ombro*.66,a=s*ombro*.89;
        impresso(g,[[Math.min(x,a),quebra-.020],[Math.max(x,a),quebra-.020],
          [Math.max(x,a),quebra-.005],[Math.min(x,a),quebra-.005]],faceZ+.0002,lado,tampo);
        bl(g,(x+a)/2,quebra-.018,z,Math.abs(x-a)*.76,.004,.004,alca);
        if(maleta)bl(g,s*.39*w,fundo+.016,z,.009,.023,.005,alca);
      }
      if(maleta)bl(g,0,fundo+.010,z,w*.983,.012,.005,debrum);
    }else if(forma==='tecido'){
      const y=fundo+h*.17;
      selo(g,0,y,faceZ,larguraEm(y)*1.76,h*.19,interno,lado);
      selo(g,0,meio-.007,faceZ,w*.44,h*.29,debrum,lado);
      selo(g,0,meio-.007,faceZ+.0006,w*.36,h*.21,marca,lado);
      bl(g,0,topo-.015,z,w*.64,.009,.004,debrum);
      for(const s of [-1,1])for(let i=0;i<4;i++)bl(g,s*.035+i*.009-.013,meio-.023,z,.004,.0016,.003,interno);
    }else if(forma==='cesta'){
      for(let fila=0;fila<7;fila++){
        const yy=fundo+h*(.10+fila*.125), meia=larguraEm(yy)-.004;
        for(let k=-4;k<=4;k++){
          const x=meia*k/4.65;
          bl(g,x,yy,z+k%2*lado*.0003,meia*.217,.007,.004,(k+fila)%2===0?debrum:marca,((k+fila)%2===0?1:-1)*.08);
        }
      }
      bl(g,0,topo-.006,z,w*.934,.012,.006,alca);
    }else if(tipo==='farmacia'){
      selo(g,0,meio+.015,faceZ,w*.59,.089,0xf7f1df,lado);
      bl(g,0,meio+.015,z,.049,.015,.004,marca);bl(g,0,meio+.015,z,.015,.049,.004,marca);
      bl(g,0,fundo+h*.17,z,w*.79,.010,.004,marca);
    }else if(tipo==='mercado'){
      selo(g,0,meio,faceZ,w*.50,.113,0xf6d497,lado);
      selo(g,0,meio,faceZ+.0006,w*.44,.102,marca,lado);
      bl(g,0,meio+.018,z,w*.25,.008,.004,0xf6d497);
      bl(g,0,meio-.012,z,w*.17,.006,.004,0xf6d497);
    }else if(tipo==='praca'){
      for(const x of [-.049,0,.049])bl(g,x,meio+.011,z,.036,.031,.004,marca,Math.PI/4);
      bl(g,0,meio-.037,z,w*.80,.012,.004,0xd16839);
    }else{
      impresso(g,[[0,meio-.035],[-.006,meio+.005],[-.045,meio+.034],[-.049,meio+.062],[-.021,meio+.053],
        [0,meio+.019],[.022,meio+.053],[.049,meio+.062],[.045,meio+.034],[.006,meio+.005],[.006,meio-.035]],faceZ,lado,marca);
    }
    if(pegador==='rasgo'||pegador==='arco')continue;
    const baseX=w*.238, baseY=topo-.026, baseZ=lado*d/2;
    const tecida=pegador==='dupla'||pegador==='fita';
    for(const s of [-1,1]){
      selo(g,s*baseX,baseY,faceZ,tecida?.033:.022,.028,debrum,lado);
      if(tecida)for(const dx of [-.007,.007])bl(g,s*baseX+dx,baseY,z,.0014,.018,.003,alca);
    }
    tubo(g,[[-baseX,baseY-.007,baseZ],[-baseX,topo-.005,baseZ+lado*.003],
      [-baseX*.87,topo*.40,baseZ*.57],[-.026,0,baseZ*.18],[.026,0,baseZ*.18],
      [baseX*.87,topo*.40,baseZ*.57],[baseX,topo-.005,baseZ+lado*.003],[baseX,baseY-.007,baseZ]],tecida?.011:.0068,alca,tecida?.55:1);
  }
  if(forma==='estojo')for(const s of [-1,1]){
    bl(g,s*w/2,topo-.073,0,.006,.006,d,interno);
    bl(g,s*w/2,fundo+.018,0,.006,.020,d,lateral);
  }
  if(pegador==='arco'){
    const y=topo-.024,x=larguraEm(y)-.004;
    tubo(g,[[-x,y,0],[-x,topo+.014,0],[-w*.326,topo*.58,0],[-.034,-.005,0],
      [.034,-.005,0],[w*.326,topo*.58,0],[x,topo+.014,0],[x,y,0]],.010,alca);
    for(const s of [-1,1])bl(g,s*x,y+.006,0,.019,.034,.050,debrum,s*.23);
  }
  if(tipo==='mercado'&&forma==='sacola'){
    const tons={vinho:0x67333e,cerveja:0x67442f,cachaca:0xd8dcad,refrigerante:0xe39948,hidromel:0xd9aa4f,
      uisque:0xc88a4a,vodca:0xbfc9c1,gim:0xafb98f,kombucha:0xcd954d,cafe:0x70503b,mista:0xe87973};
    const vidro=tons[produto]??0x555d3b;
    for(let i=0;i<carga;i++){
      const x=carga===2?(i===0?-.054:.054):0;
      engarrafar(g,produto,x,fundo+.005,h+(i===1?.036:.063),vidro,marca);
    }
  }
  consolidar(g,dobrar);
  g.traverse(obj=>{obj.userData.ignorarRaio=true;obj.castShadow=false;obj.receiveShadow=false;});
  return g;
}
export function criarSacolaNPC(local,{produto='',qtd=1,semente=0,modelo}={}){
  const entrada=aliases[local]??local;
  const tipo=Object.hasOwn(lugares,entrada)?entrada:'feira';
  const variante=Math.abs(Math.trunc(Number(semente)||0))%2;
  const carga=Number(qtd)>1?2:1;
  const embalagem=modeloEmbalagemLoja(tipo,modelo);
  const bebida=tipo==='mercado'&&embalagem?.id==='kraft'&&['vinho','cerveja','cachaca','refrigerante','hidromel','uisque','vodca','gim','kombucha','cafe','mista'].includes(produto)?produto:'';
  const chave=[tipo,embalagem?.id,variante,carga,bebida].join(':');
  if(!bases.has(chave))bases.set(chave,sacolaBase(tipo,variante,carga,bebida,embalagem));
  const sacola=bases.get(chave).clone(true);
  Object.assign(sacola.userData,{tipoSacola:tipo,modelo:embalagem?.id,produto,qtd,semente});
  return sacola;
}
export function posicionarSacolaNPC(npc,sacola,anim={},velocidade=0,lado='esquerda') {
  const raiz=npc?.raiz;
  if(!raiz||!sacola)return;
  if(sacola.parent!==raiz)raiz.add(sacola);
  const direita=lado==='direita', sinal=direita?1:-1;
  const pulso=direita?(npc.ancoraMaoDireita??npc.maoDireita):(npc.ancoraMaoEsquerda??npc.maoEsquerda);
  const t=anim?.t??0, f=t*5.7+(Number(sacola.userData.semente)||0)%13+(direita?Math.PI:0);
  const vai=Math.min(1,Math.max(0,velocidade)/1.75);
  if(pulso){
    pulso.getWorldPosition(ponto);
    sacola.position.copy(raiz.worldToLocal(ponto));
    sacola.position.z-=.025;
  }else sacola.position.set(sinal*.355,.81+Math.abs(Math.sin(f))*.022*vai,-.053+Math.sin(f)*.078*vai);
  sacola.rotation.set(Math.sin(f)*.22*vai,sinal*Math.PI*.15,Math.sin(f*.72)*.075*vai+sinal*.03);
}
export function descartarSacolaNPC(sacola){
  sacola?.removeFromParent();
}
