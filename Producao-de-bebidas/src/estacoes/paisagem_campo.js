import * as THREE from '../../vendor/three.module.js';
import { geoCopa } from './campo/lotes_botanicos.js';
import { material, malha } from '../render/temas.js';

// Mantém o tamanho dos grãos e das folhas de grama constante em placas de qualquer dimensão.
export function uvChao(mesh,{x=0,z=0,escalaZ=1,metros=2.25,plano=false}={}) {
  const geo=mesh.geometry,pos=geo.getAttribute('position'),uv=geo.getAttribute('uv'),norm=geo.getAttribute('normal');
  for(let i=0;i<pos.count;i++){
    if (!plano && norm && norm.getY(i)<.15) continue;
    const u=(pos.getX(i)+x)/metros, v=((plano?-pos.getY(i):pos.getZ(i))*escalaZ+z)/metros;
    uv.setXY(i,u,v);
  }
  uv.needsUpdate=true;
  return mesh;
}

function lotear(g,nome,geo,chave,dados,{sombra=true}={}) {
  if (!dados.length) { geo.dispose(); return; }
  const m=new THREE.InstancedMesh(geo,material(chave,undefined,0xffffff),dados.length);
  m.name=nome;
  m.userData.matKey=chave; m.userData.cor=0xffffff; m.userData.ignorarRaio=true;
  m.castShadow=sombra; m.receiveShadow=true;
  const obj=new THREE.Object3D(), cor=new THREE.Color();
  for(let i=0;i<dados.length;i++){
    const [x,y,z,sx,sy,sz,tinta,rx=0,ry=0,rz=0]=dados[i];
    obj.position.set(x,y,z);obj.scale.set(sx,sy,sz);obj.rotation.set(rx,ry,rz);obj.updateMatrix();
    m.setMatrixAt(i,obj.matrix);m.setColorAt(i,cor.setHex(tinta));
  }
  m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;
  m.computeBoundingSphere();
  g.add(m);
  return m;
}

/** Cerca rural de tábuas segmentadas, com travessas apoiadas nos mourões. */
export function cercaRural(fim,vao,z,{integrado=false}={}) {
  const g=new THREE.Group();g.name='Cerca rural · mourões, travessas e ferragens';
  const postes=[],topos=[],cortes=[],tabuas=[],pregos=[],pedras=[],erva=[];
  const barro=[0x776857,0x8d8271,0xa0957b,0x6a685e];
  const verdes=[0x627747,0x738653,0x92945c,0x647a56];
  const tons=[0xe2c19d,0xe9cda9,0xcead8d,0xebcfae];
  for(let i=-fim;i<=fim;i++){
    const n=i+fim,x=i*vao,t=tons[n%tons.length],h=1.11+.046*Math.sin(n*2.47);
    postes.push([x,h*.49,z,.135,h+.035,.165,t,0,.035*Math.cos(n*2)]);
    const giro=.035*Math.cos(n*2);
    topos.push([x,h+.004,z,.103,.04,.131,t,0,giro]);
    cortes.push([x,h+.0243,z,.103,1,.131,t,0,giro]);
    for(const y of [.42,.85]) for(const dx of [-.035,.035]) {
      // Fixação de frente fica sobre a tábua, e não sobre o mourão vazio.
      const xx=x+dx;
      if((i===-fim&&dx<0)||(i===fim&&dx>0)) continue;
      pregos.push([xx,y,z+.136,.010,.008,.010,0x8d8171,Math.PI/2]);
    }
    for(let j=0;j<5;j++){
      const a=j*2.399+n*.81,r=.13+j*.031;
      pedras.push([THREE.MathUtils.clamp(x+Math.cos(a)*r,-fim*vao+.045,fim*vao-.045),.012+(j%2)*.009,z-.21+Math.sin(a)*r,.062+(j%3)*.017,.038,.052,barro[(j+n)%4],j*.4,a]);
    }
    if(i===fim) continue;
    for(let j=0;j<9;j++){
      const k=(j+.3+.12*Math.sin(n+j))/9, t=.65+.35*Math.sin(j*2.4+n);
      const y0=integrado?-.020:.002, zz=z-.26-.21*(.5+Math.sin(j*1.66+n)*.5);
      erva.push([x+vao*k,y0,zz,.16+t*.13,.09+t*.13,.15+t*.108,verdes[(j+n)%4],0,j*2.4+n]);
    }
    if(i===-fim || i===fim-1){
      // Vao final travado em diagonal: ambas as pontas se sobrepoem as travessas.
      const desce=i===-fim, dx=vao*.83,dy=(desce?-1:1)*.43;
      const a=Math.atan2(dy,dx);
      tabuas.push([x+vao*.5,.635,z+.052,Math.hypot(dx,dy),.083,.063,tons[(n+2)%tons.length],0,0,a]);
    }
    for(const y of [.42,.85]) tabuas.push([x+vao*.5,y,z+.092,vao-.011,.102,.084,tons[(n+(y>.5?2:1))%tons.length]]);
  }
  lotear(g,'Mourões de madeira',new THREE.BoxGeometry(1,1,1),'madeiraPoste',postes);
  lotear(g,'Topos chanfrados dos mourões',new THREE.CylinderGeometry(.58,.72,1,4,1,false,Math.PI/4),'madeiraPoste',topos);
  lotear(g,'Aneis no topo da madeira',new THREE.CircleGeometry(.574,4,Math.PI/4).rotateX(-Math.PI/2),'madeiraTopoRural',cortes,{sombra:false});
  lotear(g,'Travessas com veios horizontais',new THREE.BoxGeometry(1,1,1),'madeiraCerca',tabuas);
  lotear(g,'Cabeças dos pregos',new THREE.CylinderGeometry(1,.81,1,8),'ferro',pregos,{sombra:false});
  lotear(g,'Pedrinhas no pe dos mouroes',new THREE.DodecahedronGeometry(1,0),'saibroVinicola',pedras,{sombra:false});
  lotear(g,'Capim rasteiro protegido pela cerca',geometriaCapimCerca(),'folhagemPaisagem',erva,{sombra:false});
  if(!integrado) adicionarCaixotesDeCampo(g,fim*vao,z);
  return g;
}

// Um tufo tem somente seis folhas de perfil triangular e e repetido em lote.
function geometriaCapimCerca(){
  const vert=[], uv=[];
  for(let j=0;j<6;j++){
    const a=j*2.399, dx=Math.cos(a),dz=Math.sin(a),larg=.10+j*.006;
    const px=dx*(j%2?.2:.04),pz=dz*(j%2?.2:.04),h=.55+(j%3)*.179;
    vert.push(px+dz*larg,0,pz-dx*larg,px-dz*larg,0,pz+dx*larg,px+dx*.53,h,pz+dz*.53);
    uv.push(.1,0,.9,0,.5,1);
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(vert,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.computeVertexNormals();
  return geo;
}

function adicionarCaixotesDeCampo(g,borda,z){
  const dados=[];
  // Atrás da cerca, na margem do guia, sem ocupar os caminhos entre talhoes.
  function caixote(x,zz,a,altura,lado){
    const c=Math.cos(a),s=Math.sin(a),y=.021;
    const base=0xcca777,tabua=0xe6be8e,friso=0xc2a886;
    const t=(u,v,w,sx,sy,sz,cor)=>dados.push([x+u*c+w*s,y+v,zz-u*s+w*c,sx,sy,sz,cor,0,a]);
    const hl=lado*.5, hd=lado*.38;
    for(const w of [-hd+.044,hd-.044]) t(0,.027,w,lado,.054,.074,base);
    for(let n=-2;n<=2;n++) t(0,.072,n*hd*.37,lado-.052,.037,hd*.34,n%2?friso:tabua);
    for(const u of [-hl+.030,hl-.030]) for(const w of [-hd+.029,hd-.029]) t(u,altura*.54,w,.054,altura,.054,base);
    for(const h of [.125,.215,altura-.039]){
      for(const w of [-hd,hd])t(0,h,w,lado+.002,.062,.030,tabua);
      for(const u of [-hl,hl])t(u,h,0,.028,.062,lado*.76,friso);
    }
    for(const u of [-hl,hl]) t(u,altura-.005,0,.037,.032,lado*.79,base);
    for(const w of [-hd,hd]) t(0,altura-.005,w,lado+.063,.032,.039,base);
  }
  caixote(borda-.72,z-.91,-.16,.36,.88);
  caixote(borda-1.66,z-1.16,.13,.32,.74);
  lotear(g,'Caixotes ripados de colheita no apoio',new THREE.BoxGeometry(1,1,1),'madeiraCerca',dados);
}

const copas = [[-.58,2.52,.31,1.27,.88,1.10], [.55,2.70,-.27,1.29,.99,1.12], [.04,3.50,.12,1.23,1.07,1.18], [.32,2.88,.71,1.18,.86,1.11],[-.60,3.35,-.38,.99,.81,1.06]];
export function arvoresDePomarDecorativas(pontos) {
  const g=new THREE.Group();g.name='Pomar de entorno · raízes, galhos e copas';
  const troncos=[],galhos=[],folhas=[],brotos=[];
  const tintas=[0x6e843d,0x708e4f,0x839957,0x536d3f,0x66834b], obj=new THREE.Vector3();
  const eixo=new THREE.Vector3(0,1,0), q=new THREE.Quaternion(), ang=new THREE.Euler();
  const galho=(ax,ay,az,bx,by,bz,r,tinta)=>{
    obj.set(bx-ax,by-ay,bz-az);const len=obj.length();
    ang.setFromQuaternion(q.setFromUnitVectors(eixo,obj.multiplyScalar(1/len)));
    galhos.push([(ax+bx)/2,(ay+by)/2,(az+bz)/2,r,len,r,tinta,ang.x,ang.y,ang.z]);
  };
  for(let i=0;i<pontos.length;i++){
    const [x,z]=pontos[i], a=i*2.39996;
    const sc=.85+.18*(.5+.5*Math.sin(a));
    const c=Math.cos(a),s=Math.sin(a);
    const offset=(dx,dz)=>[dx*c-dz*s,dx*s+dz*c];
    troncos.push([x,1.09*sc,z,.24*sc,2.24*sc,.23*sc,0xa2896e,0,a,.028*Math.sin(a)]);
    for(let k=0;k<4;k++){
      const b=k*Math.PI/2+a; const dx=Math.cos(b), dz=Math.sin(b);
      galho(x,.36*sc,z,x+dx*.39*sc,.009,z+dz*.39*sc,.093*sc,0x806e56);
    }
    for(let k=0;k<copas.length;k++){
      const [dx,y,dz,sx,sy,sz]=copas[k], [u,v]=offset(dx,dz);
      galho(x,1.18*sc+k*.106,z,x+u*sc,(y-.19)*sc,z+v*sc,(.125-k*.011)*sc,0xa18a68);
      folhas.push([x+u*sc,y*sc,z+v*sc,sx*sc,sy*sc,sz*sc,tintas[(k+i)%5],.21*k,a,.09*k]);
      for(let j=0;j<3;j++){
        const b=j*2.094+a+k*.83;
        brotos.push([x+(u+Math.cos(b)*sx*.63)*sc,(y+(.27+.13*Math.sin(b))*sy)*sc,z+(v+Math.sin(b)*sz*.66)*sc,
          (.40+.13*(j%2))*sc,.39*sc,.51*sc,tintas[(k+i+j+2)%5],.2,b,-.18]);
      }
    }
  }
  // Lotes estáticos: um draw call por família, não por árvore nem por galho.
  lotear(g,'Troncos alargados na base',new THREE.CylinderGeometry(.49,1,1,9),'madeiraPoste',troncos);
  lotear(g,'Raízes e galhos de apoio',new THREE.CylinderGeometry(.44,1,1,7),'madeiraPoste',galhos);
  const cop=lotear(g,'Copas irregulares',geoCopa(58,2,.36,8),'folhagemPaisagem',folhas);
  const bro=lotear(g,'Pontas da folhagem',geoCopa(16,5,.6,8,0),'folhagemPaisagem',brotos,{sombra:false});
  for(const m of [cop,bro]) if(m) m.userData.neveSuperficie='copa';
  return g;
}

