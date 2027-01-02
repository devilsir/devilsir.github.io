import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {mkdirSync,writeFileSync} from 'node:fs';
registerHooks({resolve(s,c,n){if(s==='three')return {url:new URL('../vendor/three/three.module.js',import.meta.url).href,shortCircuit:true};if(s.startsWith('three/addons/'))return {url:new URL('../vendor/three/addons/'+s.slice(13),import.meta.url).href,shortCircuit:true};return n(s,c);}});
const THREE=await import('three');
const {montarCenario}=await import('../src/render/cenario.js');
const {overlaps,footprint}=await import('../src/render/city-clearance.js');
const {newGame}=await import('../src/sim/state0.js');
const {PORTES}=await import('../src/data/geo.js');
const {limites}=await import('../src/sim/niveis.js');
const {SITE_TYPES}=await import('../src/data/hardware.js');
const {Lote}=await import('../src/render/lote.js');
const {Nav}=await import('../src/render/nav.js');
const {streetShop}=await import('../src/render/street-models.js');
const {shopRoute,shopRouteClear,onStreetPaving}=await import('../src/render/street-layout.js');
const mat=new THREE.MeshBasicMaterial(),R={op:mat,vd:mat,fo:mat,tl:mat,ext:mat,extFolha:mat,folha:mat,copa:mat,piso:mat};
const regions=process.env.CITY_REGION?[process.env.CITY_REGION]:['br','us','no','eu','in','gc','sg','cn','ke'];
const variants=[];
for(const [porte,T] of [['escritorio',SITE_TYPES.escritorio],...Object.entries(PORTES)]){
 let w=T.w,h=T.h;
 for(;;){variants.push({type:porte==='escritorio'?'escritorio':'datacenter',porte,w,h});if(w===T.max)break;const dw=Math.min(4,T.max-w);w+=dw;h+=Math.ceil(dw/2);}
}
let tested=0,plots=0,paths=0,roadVertices=0;
const sources=['rede','poco','reuso','dessal'],V=new THREE.Vector3();
for(const [r,region] of regions.entries()){
 const extra=[{...variants[0]},{...variants[0]},{...variants.at(-1)},{...variants.at(-1)}];
 for(const [i,spec] of [...variants,...extra].entries()){
  const seed=[17,42,9173,88881][(i+r)%4],S=newGame({mode:'sandbox',seed,cash:1e8,allTech:true}),st=S.sites[0];
  Object.assign(st,spec,{id:'fixture-'+seed,region,agua:{fonte:sources[(r+i)%4]}});const max=limites(st);st.patio=[0,Math.min(5,max.patio),max.patio][(i+r)%3];st.up=i%2?max.up:0;st.sub=i%2?max.sub:0;
  const cen=montarCenario(R,S,st),cl=cen.clearance,road=cl.surfaces.road,tag=region+' '+spec.porte+' '+spec.w+'×'+spec.h+' patio '+st.patio;
  assert.ok(cen.mountedPoles.length>=3,tag+' retained street lighting');
  for(const {x,z} of cen.mountedPoles){
   const box=[x-.1,z-.1,x+.1,z+.1],L=cen.lago;
   assert.ok(!overlaps(box,[L.x0,L.z0,L.x1,L.z1],.5),tag+' pole in lake or pier');
   assert.ok(!cl.records.some(q=>overlaps(box,q.box,.25)),tag+' pole in structure');
   assert.ok(!cl.paths.some(q=>overlaps(box,q,.15)),tag+' pole in footpath');
   assert.ok(!road.some(q=>overlaps(box,q,.05)),tag+' pole in road');
  }

  const buildings=cl.records.filter(r=>r.kind==='prédio'||r.kind==='galpão');
  assert.ok(buildings.length>=1,'No safe buildings: '+tag);
  for(const entry of cl.records){
   assert.ok(entry.box.every(Number.isFinite),tag+' finite footprint');
   assert.ok(!road.some(q=>overlaps(entry.box,q,.015)),tag+' '+entry.kind+' intersects asphalt');
   if(entry.kind==='prédio'||entry.kind==='galpão'){
    assert.ok(entry.route&&entry.apron,tag+' disconnected building');
    const end=entry.route.points.at(-1);
    assert.ok(cl.surfaces.walk.some(q=>end[0]>=q[0]&&end[0]<=q[2]&&end[1]>=q[1]&&end[1]<=q[3]),tag+' path terminates off sidewalk');
    for(const q of [entry.apron,...entry.route.segments]){
     assert.ok(!road.some(r=>overlaps(q,r,.005)),tag+' path crosses vehicles');
     assert.ok(!cl.records.some(r=>r!==entry&&overlaps(q,r.box,.005)),tag+' path hits neighboring solid '+JSON.stringify(q));
    }
    paths++;
   }
  }
  if(st.type==='datacenter')assert.ok(cl.records.some(r=>r.kind==='captação'),tag+' water facility removed');
  if(['campus','hiper'].includes(st.porte))assert.ok(cl.records.some(r=>r.kind==='guarita'),tag+' guard removed');
  for(const g of cen.lados.map(x=>x.userData.fora)){
   g.updateMatrixWorld(true);
   g.traverse(o=>{const p=o.geometry?.attributes.position;if(!p)return;for(let j=0;j<p.count;j++){
    V.fromBufferAttribute(p,j).applyMatrix4(o.matrixWorld);
    if(V.y>.5&&V.z>cen.rua.z+.025&&V.z<cen.rua.z+cen.rua.larg-.025&&Math.abs(V.x)<1000)roadVertices++;
   }});
  }
  assert.equal(roadVertices,0,tag+' elevated actual vertices in main road');
  if(i===0){
   const first=buildings.slice(0,3);
   for(const entry of first){
    const pts=entry.route.points,lo=[Math.min(...pts.map(p=>p[0]))-.8,Math.min(...pts.map(p=>p[1]))-.8],hi=[Math.max(...pts.map(p=>p[0]))+.8,Math.max(...pts.map(p=>p[1]))+.8],nav=new Nav(hi[0]-lo[0],hi[1]-lo[1],(lo[0]+hi[0])/2,(lo[1]+hi[1])/2);
    cen.raiz.updateMatrixWorld(true);
    cen.fora.traverse(o=>{const geo=o.geometry;if(!geo?.index||!geo.attributes.position)return;
      if(o.material===R.folha&&o.material!==R.op)return;
      const p=geo.attributes.position.array;if(o.matrixWorld.equals(new THREE.Matrix4()))nav.rasterizar({p,i:geo.index.array});
      else{const trans=[];for(let j=0;j<p.length;j+=3){V.fromArray(p,j).applyMatrix4(o.matrixWorld);trans.push(V.x,V.y,V.z);}nav.rasterizar({p:trans,i:geo.index.array});}
    });
    nav.folga();for(let j=1;j<pts.length;j++)assert.ok(nav.passoLivre(pts[j-1],pts[j]),tag+' actual geometry blocks access '+JSON.stringify(pts));
   }
  }
  for(const shop of cen.street.shop){const mesh=new Lote();streetShop(mesh,shop.type,shop);const box=footprint(mesh,new THREE.Matrix4().makeTranslation(shop.x,-.05,shop.z)).box;assert.ok(!road.some(q=>overlaps(box,q,.02)),tag+' store shape on road');const route=shopRoute(cen.street,shop);assert.ok(shopRouteClear(cen.street,shop,[...route.approach,...route.enter,...route.leave,...route.return]));}
  cen.raiz.traverse(o=>{if(o.geometry)o.geometry.dispose();});
  plots+=buildings.length;tested++;
 }
 console.log(region+': '+(variants.length+extra.length)+' actual scene layouts; no road intersection, all accepted structures and paths checked.');
}
console.log(tested+' scene layouts; '+plots+' safe buildings, '+paths+' connected entries, '+roadVertices+' elevated road vertices.');

const dir=process.env.CITY_PREVIEW_DIR;
if(dir){
 mkdirSync(dir,{recursive:true});
 const previous=(await import('../../ai-idle-fans-experiment/src/render/cenario.js')).montarCenario;
 const clip=[-37,1,39,23];
 for(const [label,build] of [['before',previous],['after',montarCenario]]){
  const S=newGame({mode:'sandbox',seed:42,cash:1e8,allTech:true}),st=S.sites[0];st.region='cn';const cen=build(R,S,st),meshes=[];cen.raiz.updateMatrixWorld(true);
  const add=(o)=>{const g=o.geometry,p=g?.attributes.position,c=g?.attributes.color;if(!p||!g.index)return;const v=[],cs=[],ix=[],lookup=new Map(),indices=g.index.array;
   const at=j=>{if(lookup.has(j))return lookup.get(j);V.fromBufferAttribute(p,j).applyMatrix4(o.matrixWorld);const n=v.length;v.push(V.toArray());cs.push(c?[c.getX(j),c.getY(j),c.getZ(j)]:[.6,.6,.6]);lookup.set(j,n);return n;};
   for(let i=0;i<indices.length;i+=3){const tri=[indices[i],indices[i+1],indices[i+2]].map(j=>new THREE.Vector3().fromBufferAttribute(p,j).applyMatrix4(o.matrixWorld));const b=[Math.min(...tri.map(a=>a.x)),Math.min(...tri.map(a=>a.z)),Math.max(...tri.map(a=>a.x)),Math.max(...tri.map(a=>a.z))];if(!overlaps(b,clip,.08))continue;ix.push(at(indices[i]),at(indices[i+1]),at(indices[i+2]));}
   if(ix.length)meshes.push({v,c:cs,i:ix});
  };
  cen.raiz.traverse(add);
  for(const shop of cen.street.shop){const k=new Lote(),g=new THREE.Group();streetShop(k,shop.type,shop);k.malhas(R,g);g.position.set(shop.x,-.05,shop.z);g.updateMatrixWorld(true);g.traverse(add);}
  writeFileSync(dir+'/'+label+'.json',JSON.stringify({meshes,road:cen.rua,clip,region:'China',label}));
 }
}
