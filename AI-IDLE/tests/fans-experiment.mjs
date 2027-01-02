import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {mkdirSync,writeFileSync} from 'node:fs';
registerHooks({resolve(s,c,n){if(s==='three')return {url:new URL('../vendor/three/three.module.js',import.meta.url).href,shortCircuit:true};if(s.startsWith('three/addons/'))return {url:new URL('../vendor/three/addons/'+s.slice(13),import.meta.url).href,shortCircuit:true};return n(s,c);}});
const THREE=await import('three');
const {Lote}=await import('../src/render/lote.js');
const {BUILD,dados}=await import('../src/render/models3d.js');
const {fanHousing,fanBlades,fanBaseMatrix,fanRotorMatrix,FAN_CLEARANCE}=await import('../src/render/fan-geometry.js');
const {experimentSnapshot,createExperimentRenderer,drawExperiment,EXPERIMENT_IDLE,EXPERIMENT_ACTIVE}=await import('../src/render/experiment-screen.js');
const {newGame,makePerson}=await import('../src/sim/state0.js');
const {TECHMAP}=await import('../src/data/research.js');
const {place}=await import('../src/sim/infra.js');
const {createRoutineEngine}=await import('../src/render/npc-routines.js');
const {startResearch}=await import('../src/sim/game.js');
const {MODULES}=await import('../src/data/hardware.js');
const {createWorld}=await import('../src/render/world.js');
assert.equal(typeof createWorld,'function');
const fans=['gerador','ac','crac','torre','freecool'];
const rotor=new Lote();fanBlades(rotor);const housing=new Lote();fanHousing(housing,1);
const rv=rotor.geometria('op').attributes.position,hv=housing.geometria('op').attributes.position;
const side=[],front=[],back=[];
for(let i=0;i<hv.count;i++){
 const r=Math.hypot(hv.getX(i),hv.getY(i)),z=hv.getZ(i);
 if(Math.abs(z)<.12&&r>.8)side.push(r);
 if(r<.84&&z>.1)front.push(z);
 if(r<.88&&r>.08&&z<-.1)back.push(z);
}
const minR=Math.min(FAN_CLEARANCE.innerRadius,...side),frontFace=Math.min(...front),backFace=Math.max(...back);
assert.ok(Number.isFinite(frontFace)&&Number.isFinite(backFace));assert.ok(frontFace>=FAN_CLEARANCE.front-.001);assert.ok(backFace<=FAN_CLEARANCE.back+.001);
const local=new THREE.Vector3(),mat=new THREE.Matrix4(),base=new THREE.Matrix4(),inv=new THREE.Matrix4();
let minRadial=Infinity,minAxial=Infinity,count=0,fanCount=0;
for(const type of fans){
 const d=dados(type),k=new Lote();d.dynamicMotion=true;BUILD[type](k,d);assert.ok(d.ventos.length>0);
 fanCount+=d.ventos.length;
 for(const [x,y,z,r,vert] of d.ventos)for(let rot=0;rot<4;rot++){
  base.makeRotationY(rot*Math.PI/2).multiply(fanBaseMatrix(x,y,z,vert));inv.copy(base).invert();
  for(let j=0;j<72;j++){
   fanRotorMatrix(mat,base,r,j*2*Math.PI/72);
   for(let i=0;i<rv.count;i++){
    local.fromBufferAttribute(rv,i).applyMatrix4(mat).applyMatrix4(inv);
    const radius=Math.hypot(local.x,local.y);
    minRadial=Math.min(minRadial,minR*r-radius);minAxial=Math.min(minAxial,frontFace*r-local.z,local.z-backFace*r);
    assert.ok(radius<minR*r-.005,type+' radial clearance');
    assert.ok(local.z<frontFace*r-.005&&local.z>backFace*r+.005,type+' axial clearance');
   }
   count++;
  }
 }
}
assert.ok(minRadial>.005&&minAxial>.005);assert.ok([...Array(rv.count).keys()].some(i=>Math.hypot(rv.getX(i),rv.getY(i))<.15));console.log('Fan clearance:',fanCount,'fans × 4 rotations × 72 angles;',count,'transforms; radial',minRadial.toFixed(4),'m; axial',minAxial.toFixed(4),'m');
const S=newGame({mode:'sandbox',startDate:'2025-02-01',cash:1e8,seed:42}),st=S.sites[0];
assert.ok(startResearch(S,'atencao').ok);S.research.active.pts=TECHMAP.atencao.pts*.38;S.research.active.setback=2;
S.trainings.push({id:'test',sp:{n:'Aurora'},status:'rodando',done:3,total:8});
S.hour=13;const researcher=makePerson(S,'pesquisador',2);researcher.energy=90;S.staff.push(researcher);
assert.ok(place(S,st,'simulador',3,5).ok);const routine=createRoutineEngine();routine.prepare(S);
for(let i=0;i<700;i++)routine.tick(S,.12);
assert.equal(S.visualRoutines[researcher.id].pose,'pesquisa');assert.equal(S.visualRoutines[researcher.id].phase,'seated');
const snapshot=experimentSnapshot(S,st);assert.equal(snapshot.progress,.38);assert.equal(snapshot.setbacks,2);assert.equal(snapshot.jobs[0].progress,.375);assert.equal(snapshot.jobs[0].name,'Aurora');assert.equal(snapshot.staff,1);assert.equal(snapshot.occupied,1);
const ops=[],ctx={fillRect(...x){ops.push(['rect',this.fillStyle,...x]);},fillText(...x){ops.push(['text',...x]);},beginPath(){ops.push(['begin']);},moveTo(...x){ops.push(['move',...x]);},lineTo(...x){ops.push(['line',...x]);},stroke(){ops.push(['stroke']);},arc(...x){ops.push(['arc',...x]);},fill(){ops.push(['fill']);},getImageData(){return {data:new Uint8Array(256*160*4)}}};
const layers=[],engine=createExperimentRenderer({canvas:{getContext:()=>ctx},upload:(i)=>layers.push(i)});
assert.equal(engine.render(0,{snapshot}),6);assert.deepEqual(layers,[36,37,38,39,40,41]);
assert.equal(engine.render(.05,{snapshot}),0);
const elapsed=engine.elapsed;assert.equal(engine.render(3,{snapshot,paused:true}),0);assert.equal(engine.elapsed,elapsed);
assert.ok(engine.render(.25,{snapshot})>0);assert.ok(ops.some(x=>x.includes('38%'))&&ops.some(x=>x.includes('Falhas experimentais: 2'))&&ops.some(x=>x.includes('Aurora')));
const idle=[];const proxy=new Proxy(ctx,{get(o,k){if(k==='fillText')return s=>idle.push(s);return o[k];}});drawExperiment(proxy,0,snapshot,1,false);assert.ok(idle.includes('EM ESPERA'));assert.ok(!idle.includes('EM ATIVIDADE'));
const d=dados('sim'),k=new Lote();BUILD.simulador(k,d);assert.ok(d.experimentScreens);assert.equal(k.buf.tl.p.length/3,12);assert.equal(d.assentos.length,2);
console.log('Experiment screens: real research data, job progress, distinct 3+3 layers, throttling/idle/pause and screen geometry passed');
const dir=process.env.FAN_PREVIEW_DIR;
if(dir){
 mkdirSync(dir,{recursive:true});
 const toBuf=(geometry,matrix)=>{
  const p=geometry.attributes.position,c=geometry.attributes.color,v=[],cs=[];
  for(let i=0;i<p.count;i++){const a=new THREE.Vector3().fromBufferAttribute(p,i).applyMatrix4(matrix);v.push(a.toArray());cs.push(c?[c.getX(i),c.getY(i),c.getZ(i)]:[.6,.6,.6]);}
  return {v,c:cs,i:Array.from(geometry.index.array)};
 };
 for(let f=0;f<16;f++){
  const panels=[];
  for(const type of [...fans,'simulador']){
   const d=dados(type),k=new Lote();d.dynamicMotion=true;BUILD[type](k,d);
   const meshes=[];for(const group of ['op','vd','tl']){const gg=k.geometria(group);if(gg)meshes.push(toBuf(gg,new THREE.Matrix4()));}
   for(const [x,y,z,r,vert] of d.ventos)meshes.push(toBuf(rotor.geometria('op'),fanRotorMatrix(new THREE.Matrix4(),fanBaseMatrix(x,y,z,vert),r,f*.38)));
   const fan=d.ventos[0];panels.push({id:type,label:MODULES[type].n,meshes,fan});
  }
  writeFileSync(dir+'/frame'+String(f).padStart(2,'0')+'.json',JSON.stringify(panels));
 }
 const xml=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
 for(let f=0;f<16;f++){
   const screens=[];
   for(let n=0;n<3;n++){
    let path=[],svg=[];const c={fillRect(x,y,w,h){svg.push('<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+this.fillStyle+'"/>');},fillText(text,x,y){const size=this.font.match(/(\d+)px/)?.[1]||10;svg.push('<text x="'+x+'" y="'+y+'" fill="'+this.fillStyle+'" font-family="sans-serif" font-weight="600" font-size="'+size+'">'+xml(text)+'</text>');},beginPath(){path=[];},moveTo(x,y){path.push('M'+x+' '+y);},lineTo(x,y){path.push('L'+x+' '+y);},stroke(){svg.push('<path d="'+path.join(' ')+'" fill="none" stroke="'+this.strokeStyle+'" stroke-width="'+this.lineWidth+'"/>');},arc(x,y,r){path=[{x,y,r}];},fill(){const q=path[0];svg.push('<circle cx="'+q.x+'" cy="'+q.y+'" r="'+q.r+'" fill="'+this.fillStyle+'"/>');}};
    drawExperiment(c,n,snapshot,f*.18,true);screens.push('<g transform="translate('+(n*266+5)+' 26)">'+svg.join('')+'</g>');
   }
   writeFileSync(dir+'/screen'+String(f).padStart(2,'0')+'.svg','<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 798 192"><rect width="798" height="192" fill="#09131e"/><text x="9" y="18" font-family="sans-serif" font-size="12" font-weight="bold" fill="#d9eef3">CENTRO DE EXPERIMENTOS • telas reais, dados da partida de teste</text>'+screens.join('')+'</svg>');
 }
}
