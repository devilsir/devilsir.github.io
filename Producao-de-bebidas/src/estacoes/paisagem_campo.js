import * as THREE from '../../vendor/three.module.js';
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
export function cercaRural(fim,vao,z) {
  const g=new THREE.Group();g.name='Cerca rural · mourões, travessas e ferragens';
  const postes=[],topos=[],tabuas=[],pregos=[];
  const tons=[0xf4dbbc,0xf0d6b2,0xd9c4ac,0xf7ddbf];
  for(let i=-fim;i<=fim;i++){
    const n=i+fim,x=i*vao,t=tons[n%tons.length],h=1.11+.046*Math.sin(n*2.47);
    postes.push([x,h*.49,z,.135,h+.035,.165,t,0,.035*Math.cos(n*2)]);
    topos.push([x,h+.004,z,.103,.04,.131,t,0,.035*Math.cos(n*2)]);
    for(const y of [.42,.85]) for(const dx of [-.035,.035]) {
      // Fixação de frente fica sobre a tábua, e não sobre o mourão vazio.
      const xx=x+dx;
      if((i===-fim&&dx<0)||(i===fim&&dx>0)) continue;
      pregos.push([xx,y,z+.141,.008,.006,.008,0xa2a29a,Math.PI/2]);
    }
    if(i===fim) continue;
    for(const y of [.42,.85]) tabuas.push([x+vao*.5,y,z+.092,vao-.011,.102,.084,tons[(n+(y>.5?2:1))%tons.length]]);
  }
  lotear(g,'Mourões de madeira',new THREE.BoxGeometry(1,1,1),'madeiraPoste',postes);
  lotear(g,'Topos chanfrados dos mourões',new THREE.CylinderGeometry(.58,.72,1,4,1,false,Math.PI/4),'madeiraPoste',topos);
  lotear(g,'Travessas com veios horizontais',new THREE.BoxGeometry(1,1,1),'madeiraCerca',tabuas);
  lotear(g,'Cabeças dos pregos',new THREE.CylinderGeometry(1,.81,1,8),'ferro',pregos,{sombra:false});
  return g;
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
  const cop=lotear(g,'Copas irregulares',new THREE.IcosahedronGeometry(1,1),'folhagemPaisagem',folhas);
  const bro=lotear(g,'Pontas da folhagem',new THREE.IcosahedronGeometry(1,0),'folhagemPaisagem',brotos,{sombra:false});
  for(const m of [cop,bro]) if(m) m.userData.neveSuperficie='copa';
  return g;
}

