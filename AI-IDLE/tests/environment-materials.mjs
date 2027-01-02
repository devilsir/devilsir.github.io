import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(s,c,n){if(s==='three')return {url:new URL('../vendor/three/three.module.js',import.meta.url).href,shortCircuit:true};return n(s,c);}});
const T=await import('three'),{Lote}=await import('../src/render/lote.js'),{dados}=await import('../src/render/models3d.js'),{corpo,laje,subsolo,patio,elevador,moveElevatorDoor,ALT}=await import('../src/render/blocos.js'),{paredeEscritorio,paredeDC}=await import('../src/render/cenario.js'),{ENVIRONMENT_SURFACES,architectureAtlasSize}=await import('../src/render/environment-materials.js'),{CAMADA,NOMES,criarTexturas}=await import('../src/render/texturas.js'),{AMBIENTE}=await import('../src/render/predios.js'),{patioDoorCenter}=await import('../src/render/patio-door.js'),{frameOpening}=await import('../src/render/architecture.js'),{newGame}=await import('../src/sim/state0.js'),{parse,serialize}=await import('../src/sim/save.js'),{dayLight,weatherAt}=await import('../src/sim/daylight.js'),{limites}=await import('../src/sim/niveis.js');
const mat=new T.MeshBasicMaterial({side:T.DoubleSide}),glass=new T.MeshBasicMaterial({transparent:true,side:T.DoubleSide}),R={op:mat,vd:glass,fo:mat,tl:mat,ext:mat,extFolha:mat,folha:mat,copa:mat,piso:mat,arch:mat};
const {bacia,areaLago}=await import('../src/render/paisagem.js');
for(const B of [{chao:0x99aa66},{chao:0xdde9ef,neve:1},{chao:0xbba174,areia:1}]){const k=new Lote();bacia(k,dados('lake'),areaLago(5,4),B);const a=k.buf.op.s,layer=CAMADA[B.neve?'envSnow':B.areia?'envSand':'envSoil'];for(let i=0;i<(35*33);i++)assert.equal(a[i*4+2],layer,'no interpolated atlas IDs across lake triangles');}
const size=128*128*4,atlas=criarTexturas(128,2);
for(const [name,def] of Object.entries(ENVIRONMENT_SURFACES)){
 const i=CAMADA[name],a=atlas.alb.image.data.slice(i*size,(i+1)*size),b=atlas.nor.image.data.slice(i*size,(i+1)*size),aa=new Set(),nn=new Set();
 for(let j=0;j<size;j+=4){aa.add(a[j]);nn.add(b[j]*256+b[j+1]);assert.equal(b[j+2],0);assert.ok((b[j]/127.5-1)**2+(b[j+1]/127.5-1)**2<1.015);}
 assert.ok(aa.size>5&&nn.size>10,name+' real texels and normal');
 const x=[0,0,0,0,0,0],y=x.slice();for(const [u,v] of [[.12,.16],[.29,.38],[.44,.49],[.61,.24]]){def.g(u,v,x);def.g(u+1,v+1,y);assert.ok(x.every((n,k)=>Math.abs(n-y[k])<1e-8),name+' seam');}
}
for(const mem of [2,4,8,16])for(const req of [256,512]){
 const v=architectureAtlasSize(req,NOMES.length,4096,mem);
 assert.ok(v<=req&&v>=64);assert.ok(v*v*NOMES.length*8*4/3<=(mem>=8?192:mem>=4?112:72)*1024**2);
}
const inspect=(g,label)=>{g.updateMatrixWorld(true);let num=0,seen=new Set(),box=new T.Box3();g.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.attributes.position,n=o.geometry.attributes.normal,uv=o.geometry.attributes.uv,s=o.geometry.attributes.aSurf;assert.ok(p.array.every(Number.isFinite)&&n.array.every(Number.isFinite)&&uv.array.every(Number.isFinite),label);for(let i=0;i<s.count;i++)seen.add(NOMES[Math.round(s.getZ(i))]);assert.ok(o.geometry.index.array.every(i=>i>=0&&i<p.count));num+=o.geometry.index.count/3;o.geometry.computeBoundingBox();box.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld));});assert.ok(num&&box.min.toArray().every(Number.isFinite),label);assert.ok([...seen].some(n=>n?.startsWith('env'))||label==='lift',label+' actual new maps');return {num,seen,box};};
const ray=(g,origin,dir,opaque=true)=>{g.updateMatrixWorld(true);const meshes=[];g.traverse(o=>{if(o.isMesh&&(!opaque||o.material!==glass)){o.raycast=T.Mesh.prototype.raycast;meshes.push(o);}});return new T.Raycaster(new T.Vector3(...origin),new T.Vector3(...dir)).intersectObjects(meshes,false)[0]?.point;};
const dispose=g=>g.traverse(o=>o.geometry?.dispose());let models=0,faces=0;
for(const region of Object.keys(AMBIENTE))for(const type of ['escritorio','datacenter'])for(const [w,h] of [[10,8],[22,16],[34,21]]){
 const S=newGame({mode:'sandbox',region,seed:85,allTech:true,cash:1e8}),st=S.sites[0];Object.assign(st,{region,type,w,h,up:2,sub:1,patio:4});
 const body=corpo(R,S,st,0,3,true),info=inspect(body,'body');faces+=info.num;
 assert.ok(info.box.max.x<=w/2+.40&&info.box.min.x>=-w/2-.40);assert.ok(info.box.max.z<h/2+1.2&&info.box.min.z>=-h/2-.40);
 assert.ok(info.box.min.y>=-.13&&info.box.max.y<=ALT*3+.50);
 // Main entrance actual open shell: front at h/2+.15, ray at center must enter beyond wall thickness.
 const entree=ray(body,[0,1.1,h/2+2],[0,0,-1]);assert.ok(!entree||entree.z<h/2-.10,region+' '+type+' blocked front entrance '+entree?.z);
 // upper-floor shell must have solid surfaces and no visual backing at the ground entrance
 const upper=corpo(R,S,st,-ALT*2,2,false);inspect(upper,'upper');assert.ok(new T.Box3().setFromObject(upper).max.y<=.01);
 const under=subsolo(R,st,0x9a9a88,true);inspect(under.g,'basement');assert.equal(under.lados.length,4);
 const roof=laje(R,st);assert.ok(inspect(roof.g,'roof').seen.has('envRoof'));
 const p=new Lote();patio(p,w/2,h/2,4,S.company.color,[]);const pg=new T.Group();p.malhas(R,pg);inspect(pg,'patio');
 for(const fn of [paredeEscritorio,paredeDC])for(let side=0;side<4;side++){
   const d=side===2?0:side===3?patioDoorCenter(h):null,L=side%2?h:w,k=new Lote(),li=[];
   fn(k,dados('fixture'),L,side,S.company.color,li,AMBIENTE[region],d);
   for(const b of Object.values(k.buf))for(let i=0;i<b.p.length;i+=3){if(d!=null)assert.ok(!(Math.abs(b.p[i]-d)<.595&&b.p[i+1]>.15&&b.p[i+1]<2.02),fn.name+' real opening');}
 }
 const lift=elevador(R,st,S.company.color),first=inspect(lift,'lift');assert.ok(first.num<1000);assert.equal(lift.userData.leaves.length,4);
 const initial=lift.userData.leaves.map(v=>v.g.position.x),scales=lift.userData.leaves.map(v=>v.g.scale.toArray());
 moveElevatorDoor(lift,true,0);assert.deepEqual(lift.userData.leaves.map(v=>v.g.position.x),initial);
 for(let i=0;i<20;i++)moveElevatorDoor(lift,true,.2);
 assert.ok(lift.userData.open>.99);
 const xx=lift.userData.x;
 for(const q of lift.userData.leaves){assert.ok(Math.abs(q.g.position.x-xx)>.62&&Math.abs(q.g.position.x-xx)<.66);}
 assert.deepEqual(lift.userData.leaves.map(v=>v.g.scale.toArray()),scales);
 moveElevatorDoor(lift,false,.2);assert.deepEqual(lift.userData.leaves.map(v=>v.g.position.x),initial);
 const night=dayLight(S,region,0),day=dayLight(S,region,48),weather=weatherAt(S,region,48);for(const n of [night.daylight,day.daylight,weather.rain,weather.cloud])assert.ok(Number.isFinite(n)&&n>=0&&n<=1);
 const restored=parse(serialize(S));assert.equal(restored.sites[0].patio,st.patio);assert.equal(restored.sites[0].up,st.up);
 for(const g of [body,upper,under.g,roof.g,pg,lift])dispose(g);models++;
}
// Open entrance panes remain outside central walking area.
const k=new Lote();frameOpening(k,0,0,1.3,2.14,0,{open:true});for(const b of [k.buf.op,k.buf.vd])for(let i=0;i<b.p.length;i+=3)assert.ok(!(Math.abs(b.p[i])<.36&&b.p[i+1]>.15&&b.p[i+1]<2.02),'open entrance pane intersects center');
console.log(models+' regional/type/size combinations, whole building shell and actual entrance rays, floors/roof/basement/patio/lift, all 10 maps; '+faces+' facade triangles; geometry, saves, lighting and texture memory verified.');
