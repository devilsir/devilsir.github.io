import * as T from '../../vendor/three.module.js';

const mats=new Map(), modelos=new Map();
const mat=(c,fosco=.86)=>{const k=c+':'+fosco;if(!mats.has(k))mats.set(k,new T.MeshStandardMaterial({color:c,roughness:fosco,side:T.DoubleSide}));return mats.get(k);};
const box=new T.BoxGeometry(1,1,1),esfera=new T.IcosahedronGeometry(1,1);
const disco=new T.CylinderGeometry(1,1,1,16);
function por(g,n,geo,c,x=0,y=0,z=0,sx=1,sy=1,sz=1,fosco=.86){
  const o=new T.Mesh(geo,mat(c,fosco));o.name=n;o.position.set(x,y,z);o.scale.set(sx,sy,sz);g.add(o);return o;
}
function perfil(g,n,p,seg,c,fosco){
  return por(g,n,new T.LatheGeometry(p.map(([x,y])=>new T.Vector2(x,y)),seg),c,0,0,0,1,1,1,fosco);
}
function linha(g,n,a,b,c,raio=.0008){
  const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),m=A.clone().addScaledVector(d,.5);
  const p=por(g,n,disco,c,...m,raio,d.length(),raio);
  p.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return p;
}
function painel(g,n,c,pts,inds){
  const m=new T.BufferGeometry();m.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3));m.setIndex(inds);m.computeVertexNormals();
  return por(g,n,m,c);
}
const amostra=(k)=>((Math.sin(k*41.733+3.3)*43758.5453)%1+1)%1;
function papel(g,amassado,recibo=false){
  const w=recibo?.058:.123,d=recibo?.15:.104,n=recibo?10:8,pos=[],ind=[],nx=8;
  for(let ix=0;ix<=nx;ix++)for(let iz=0;iz<=n;iz++){
    const x=(ix/nx-.5)*w,z=(iz/n-.5)*d;
    const dobra=recibo?.014*Math.cos(z*36)+.008*Math.sin(z*82)+.005*Math.sin(x*66):
      (.007+.005*Math.cos(x*44))*Math.sin(z*62)+.007*Math.cos(x*54-z*38)+(amassado?.019*amostra(ix*17+iz*83):0);
    pos.push([x+(ix&&ix!==nx?0:.006*(amostra(iz*2+ix)-.5)),.025+dobra,z+(iz&&iz!==n?0:.007*(amostra(ix*5+iz)-.5))]);
  }
  for(let ix=0;ix<nx;ix++)for(let iz=0;iz<n;iz++){
    const a=ix*(n+1)+iz,b=a+n+1;
    if((ix+iz)%2)ind.push(a,b,a+1,b,b+1,a+1);else ind.push(a,b,b+1,a,b+1,a+1);
  }
  painel(g,recibo?'Recibo ondulado de bobina':amassado?'Bola de papel com vincos':'Guardanapo de papel amarrotado',
    recibo?0xf2eddc:amassado?0xe4dcc1:0xf2e6cb,pos,ind);
  if(recibo)for(let j=1;j<n;j++){
    const x0=j===1?2:1,x1=j===1?5:4+(j%3);
    for(let i=x0;i<x1;i++){
      const s=pos[i*(n+1)+j],b=pos[(i+1)*(n+1)+j];
      linha(g,'Marca de impressão térmica',[s[0],s[1]+.001,s[2]],[b[0],b[1]+.001,b[2]],j===1?0x667074:0x9ca39e,j===1?.00115:.00058);
    }
  }
}
function folha(g){
  const half=[0,.016,.025,.028,.025,.017,.008,0],rib=half.map((_,i)=>[(i-3.5)*.001,.010+.007*Math.sin(i*.76),i*.017-.061]);
  const pos=[],is=[],id=[];
  for(let i=0;i<half.length;i++){
    const [x,y,z]=rib[i],h=half[i];
    pos.push([x-h,y-.006*(i>0&&i<7),z-.002],[x,y,z],[x+h,y-.004*(i>0&&i<7),z+.002]);
    if(i){const k=i*3;is.push(k-3,k,k+1,k-3,k+1,k-2);id.push(k-2,k+1,k+2,k-2,k+2,k-1);}
  }
  painel(g,'Lâmina da folha — metade verde',0x819345,pos,is);
  painel(g,'Lâmina da folha — metade amarelada',0x9ba25b,pos,id);
  linha(g,'Pecíolo',[-.006,.002,-.088],rib[1],0x7e7842,.0017);
  for(let i=1;i<rib.length;i++){
    linha(g,'Nervura principal',rib[i-1],rib[i],0xb2b274,.0009);
    if(i>1&&i<6)for(const s of [-1,1]){
      const p=pos[i*3+1+s];linha(g,'Nervura lateral',rib[i-1],[p[0]*.85,p[1]+.001,p[2]-.002],0xa3a961,.00055);
    }
  }
}
function copo(g){
  const t=new T.Group();t.rotation.set(0,0,Math.PI*.43);g.add(t);
  perfil(t,'Papel moldado oco com parede interna e base',[[0,0],[.027,0],[.029,.002],[.037,.092],[.039,.094],[.039,.097],[.033,.098],[.033,.091],[.024,.004],[0,.004]],18,0xece4ca);
  perfil(t,'Faixa envolvente verde no papel',[[.0328,.043],[.0345,.062]],18,0x64846d);
  perfil(t,'Aro de papel enrolado',[[.037,.091],[.04,.094],[.04,.097],[.036,.099],[.033,.098],[.033,.095]],18,0xf4ebd6);
}
function restos(g){
  const itens=[
    ['Miolo de pão',0xc89a5c,[-.026,.012,.011,.030,.014,.024]],
    ['Crosta de pão',0x9f693d,[-.044,.010,.011,.015,.012,.021]],
    ['Pedaço de tomate',0xba5943,[.028,.008,-.013,.027,.010,.020]],
    ['Folha de alface',0x71874a,[.014,.010,.023,.031,.010,.016]],
    ['Miolo de pão',0xe3be80,[-.006,.008,-.026,.011,.009,.012]],
    ['Folha de alface',0x8caa62,[.030,.004,.018,.022,.007,.008]]
  ];
  for(const [n,c,p] of itens)por(g,n,esfera,c,...p).rotation.y=p[0]*34;
  for(let i=0;i<5;i++)por(g,'Grãos e migalhas',esfera,i%2?0xbc8c4f:0xe8c890,.025+Math.sin(i*2)*.035,.003,.014+i*.007,.003,.003,.002);
}
function tampa(g){
  perfil(g,'Tampa aberta com paredes e vedação',[[0,.016],[.031,.016],[.034,.013],[.034,.002],[.029,0],[.028,.012],[0,.012]],20,0x697f61);
  perfil(g,'Vedação visível junto à abertura',[[.031,.001],[.028,.0005],[.027,.004],[.031,.005]],20,0xb7ba90);
  for(let i=0;i<20;i++){
    const a=i*Math.PI*.1;por(g,'Friso de pega',box,0x587455,.033*Math.cos(a),.008,.033*Math.sin(a),.004,.011,.004).rotation.y=-a;
  }
  g.rotation.z=Math.PI-.17;
}
function lata(g){
  const t=new T.Group();t.rotation.z=1.49;g.add(t);
  perfil(t,'Corpo de alumínio prensado',[[0,.004],[.024,0],[.029,.004],[.030,.011],[.024,.045],[.030,.095],[.029,.107],[.026,.111],[.025,.108],[0,.108]],18,0xa5afb0,.37);
  perfil(t,'Pintura azul que segue o vinco da lata',[[.0304,.011],[.0244,.045],[.0304,.095]],18,0x3d779f,.50);
  for(const y of [.004,.108])perfil(t,'Borda frisada de alumínio',[[.026,y-.002],[.030,y],[.029,y+.003],[.026,y+.002]],18,0xcdd4d3,.37);
  por(t,'Abertura da lata',disco,0x35444b,-.009,.109,0,.010,.002,.006);
  const p=por(t,'Anel puxador preso à tampa',new T.TorusGeometry(.008,.0022,5,12),0xd0d3ca,.006,.111,0,1.25,1,1,.35);p.rotation.x=-Math.PI*.5;
  por(t,'Pino rebitado',disco,0xbfc4bc,.004,.110,0,.003,.004,.003,.40);
}
function canudo(g){
  const a=[-.068,.006,-.013],b=[.021,.006,.011],c=[.066,.006,.041],n=12;
  const geo=new T.BufferGeometry(),pos=[],ind=[];
  const points=[a,b,c].map(v=>new T.Vector3(...v));
  for(const [j,p] of points.entries()){
    const q=points[Math.min(j+1,2)].clone().sub(points[Math.max(j-1,0)]).normalize(),
      lateral=new T.Vector3(-q.z,0,q.x);
    for(const r of [.005,.0033])for(let i=0;i<n;i++){
      const u=i*Math.PI*2/n;pos.push(...p.clone().addScaledVector(lateral,r*Math.cos(u)).add(new T.Vector3(0,r*Math.sin(u),0)));
    }
  }
  for(let j=0;j<3;j++)for(let i=0;i<n;i++){
    const a0=j*2*n+i,b0=j*2*n+(i+1)%n;
    if(j<2)for(const camada of [0,n]){const v=a0+camada,w=b0+camada;ind.push(v,w,v+2*n,w,w+2*n,v+2*n);}
    if(j!==1)ind.push(a0,a0+n,b0,b0,a0+n,b0+n);
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(ind);geo.computeVertexNormals();
  por(g,'Canudo dobrado e oco nas pontas',geo,0xad695f,0,0,0,1,1,1,.58);
  for(let i=0;i<4;i++){
    const x=.006+i*.008,z=.007+i*.004;
    const ring=por(g,'Anel do fole de dobra',new T.TorusGeometry(.00505,.00068,5,10),0xbb7d72,x,.006,z);ring.rotation.y=Math.PI*.37;
  }
}

export const RESIDUOS_HIGIENE_VARIADOS=Object.freeze([
  ['papel_amassado','Papel amassado','loja',g=>papel(g,true)],
  ['folha','Folha caída','praca',folha],
  ['copo_descartavel','Copo descartável vazio','praca',copo],
  ['restos_alimento','Restos de comida','praca',restos],
  ['tampa','Tampa descartada','loja',tampa],
  ['lata','Lata de bebida vazia','loja',lata],
  ['recibo','Recibo amassado','loja',g=>papel(g,false,true)],
  ['canudo','Canudo descartado','festas',canudo],
  ['guardanapo','Guardanapo usado','praca',g=>papel(g,false)],
]);
const criadores=new Map(RESIDUOS_HIGIENE_VARIADOS.map(([k,,,fn])=>[k,fn]));
// Agrupa detalhe estático por acabamento. Os resíduos ativos partilham a
// mesma geometria e o mesmo material, sem um draw call por nervura ou vinco.
function compactar(modelo){
  modelo.updateMatrixWorld(true);
  const grupos=new Map(),normal=new T.Matrix3(),v=new T.Vector3();
  modelo.traverse(o=>{
    if(!o.isMesh)return;
    const {position,normal:norm}=o.geometry.attributes;
    let s=grupos.get(o.material);
    if(!s){s={p:[],n:[],i:[],nome:o.name};grupos.set(o.material,s);}
    const base=s.p.length/3,idx=o.geometry.index;
    if(idx)for(let i=0;i<idx.count;i++)s.i.push(base+idx.getX(i));
    else for(let i=0;i<position.count;i++)s.i.push(base+i);
    normal.getNormalMatrix(o.matrixWorld);
    for(let i=0;i<position.count;i++){
      s.p.push(...v.fromBufferAttribute(position,i).applyMatrix4(o.matrixWorld));
      s.n.push(...v.fromBufferAttribute(norm,i).applyNormalMatrix(normal));
    }
  });
  const g=new T.Group();
  for(const [m,{p,n,i,nome}] of grupos){
    const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(p,3));
    b.setAttribute('normal',new T.Float32BufferAttribute(n,3));b.setIndex(i);
    const o=new T.Mesh(b,m);o.name=nome;g.add(o);
  }
  return g;
}
export function montarResiduoVariado(pai,k){
  const criar=criadores.get(k);if(!criar)return false;
  if(!modelos.has(k)){
    const inner=new T.Group();criar(inner);
    const h=compactar(inner),b=new T.Box3().setFromObject(h);
    h.position.y=.001-b.min.y;modelos.set(k,h);
    const compartilhadas=new Set([box,esfera,disco]);
    inner.traverse(o=>{if(o.isMesh&&!compartilhadas.has(o.geometry))o.geometry.dispose();});
  }
  pai.add(modelos.get(k).clone(true));return true;
}
