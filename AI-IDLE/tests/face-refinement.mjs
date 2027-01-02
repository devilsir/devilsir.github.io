import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(id,c,n){if(id==='three')return{url:new URL('../vendor/three/three.module.js',import.meta.url).href,shortCircuit:true};return n(id,c);}});
const T=await import('three'),{pessoa,animar}=await import('../src/render/pessoas.js'),{faceProfile,faceSurface,sampledFaceSurface,headWidth,lipAnchor}=await import('../src/render/face-refinement.js'),{NPC_SURFACES}=await import('../src/render/npc-materials.js'),{createDrinkMug,DRINK_CYCLE}=await import('../src/render/drink-cycle.js');
const mat=new T.MeshBasicMaterial(),R={op:mat,vd:mat,fo:mat,tl:mat,ext:mat,extFolha:mat,folha:mat,copa:mat};
const V=(...p)=>new T.Vector3(...p),states=['parado','conversa','reuniao','telefone','protesta','digita','pesquisa','acena','bebe','andar'];
function pos(g,i,weights){const p=g.attributes.position,v=[p.getX(i),p.getY(i),p.getZ(i)];for(let j=0;j<weights.length;j++){const d=g.morphAttributes.position[j],w=weights[j];if(w)for(let k=0;k<3;k++)v[k]+=d.array[i*3+k]*w;}return v;}
function depth(p,tri){const [a,b,c]=tri,den=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);if(Math.abs(den)<1e-12)return -Infinity;const u=((b[1]-c[1])*(p[0]-c[0])+(c[0]-b[0])*(p[1]-c[1]))/den,v=((c[1]-a[1])*(p[0]-c[0])+(a[0]-c[0])*(p[1]-c[1]))/den,w=1-u-v;return u>=-1e-6&&v>=-1e-6&&w>=-1e-6?u*a[2]+v*b[2]+w*c[2]:-Infinity;}
function triangles(g,parts,w){const q=[];for(let i=0;i<g.index.count;i+=3){const ids=[g.index.array[i],g.index.array[i+1],g.index.array[i+2]];if(parts.some(p=>ids.every(j=>j>=p.start&&j<p.start+p.count)))q.push(ids.map(j=>pos(g,j,w)));}return q;}
const center=t=>t.reduce((a,v)=>a.map((x,j)=>x+v[j]/3),[0,0,0]);
const partsBy=(g,ns)=>g.userData.faceParts.filter(p=>ns.includes(p.name)),positions=(g,p,w)=>Array.from({length:p.count},(_,i)=>pos(g,p.start+i,w)),N=[0,0,0,0],O=[1,0,0,0],B=[0,1,0,0],S=[0,0,0,1],BS=[0,1,0,1];
const variants=Array.from({length:36},(_,i)=>({look:[i%6,(i*3+1)%6,(i*7)%5],role:['dev','pesquisador','comercial','tecnico','suporte','professor',''][i%7],v:i%12,capacete:i===3,frio:i===8}));
for(const age of [0,1,2,3]){outer:for(let i=0;i<6;i++)for(let j=0;j<5;j++)for(let v=0;v<12;v++){const look=[i,(i+j)%6,j];if(faceProfile(look,v).age===age){variants.push({look,role:'dev',v});break outer;}}}
const shapes=new Set(),ages=new Set(),beards=new Set(),seen=new Set(),widths=new Set();let count=0,coverage=0,minCover=Infinity,maxTri=0,maxAttach=0,minGap=Infinity,maxFaceBoundary=0,morphChecks=0;
for(const a of variants){
 const actor=pessoa(R,0x527591,a.look,a.role,{...a,workProps:true}),m=actor.userData.malha,g=m.geometry,p=g.userData.faceProfile,parts=g.userData.faceParts,head=partsBy(g,['head'])[0];
 shapes.add(p.id);ages.add(p.age);beards.add(p.beard);widths.add(headWidth(1.233,p).toFixed(4));maxTri=Math.max(maxTri,g.index.count/3);assert.ok(g.index.count/3<10500);
 assert.equal(actor.userData.ossos.length,12);assert.equal(g.morphAttributes.position.length,4);assert.equal(g.morphAttributes.normal.length,4);
 for(const part of parts){seen.add(part.name);assert.ok(part.count>0);for(let i=part.start;i<part.start+part.count;i++){assert.equal(g.attributes.skinIndex.getX(i),2,part.name);assert.ok(pos(g,i,N).every(Number.isFinite));for(const morph of g.morphAttributes.normal)assert.ok(Number.isFinite(morph.getX(i)+morph.getY(i)+morph.getZ(i)));}}
 // No head face crosses the true mouth opening.
 for(const tri of triangles(g,[head],N)){const q=center(tri);assert.ok(!(Math.abs(q[0])<.038&&q[1]>1.236&&q[1]<1.272&&q[2]>.045),'head shell mouth aperture');}
 // Boundary of the mouth skin is coincident with the continuous head and has matching normals.
 const skin=partsBy(g,['mouth-skin'])[0],hP=positions(g,head,N);
 for(const q of positions(g,skin,N).slice(0,skin.count/2)){const d=Math.min(...hP.map(x=>Math.hypot(x[0]-q[0],x[1]-q[1],x[2]-q[2])));maxFaceBoundary=Math.max(maxFaceBoundary,d);assert.ok(d<.00005);}
 // The open mouth is a real cavity behind the lips, not a dark decal.
 const lip=partsBy(g,['lip']).at(-1),inner=w=>positions(g,lip,w).slice(lip.count/2),gap=w=>{const q=inner(w).filter(v=>Math.abs(v[0])<.002);return Math.max(...q.map(v=>v[1]))-Math.min(...q.map(v=>v[1]));};
 assert.ok(gap(N)<.003);const op=gap(O);minGap=Math.min(minGap,op);assert.ok(op>.011,'open lip aperture');
 const corner=w=>inner(w).reduce((a,b)=>Math.abs(b[0])>Math.abs(a[0])?b:a);
 assert.ok(corner(S)[1]-corner(N)[1]>.005,'smile raises lip corner');
 const cavity=triangles(g,partsBy(g,['mouth-cavity']),O),q=[0,1.249];assert.ok(Math.max(...cavity.map(t=>depth(q,t)))<sampledFaceSurface(0,q[1],p)-.003);
 // Each actual triangle sample of both iris, sclera and highlight must be behind a closed lid.
 for(const w of [B,BS]){const eyes=triangles(g,partsBy(g,['sclera','iris-pupil','catchlight']),w),lids=triangles(g,partsBy(g,['upper-lid','lower-lid']),w);
  for(const t of eyes){const pt=center(t),d=Math.max(...lids.map(v=>depth(pt,v)))-pt[2];assert.ok(d>.00015,'fully closed eyelid covers the actual eyeball and iris '+a.v+' '+d);coverage++;minCover=Math.min(minCover,d);}
 }
 const iris=triangles(g,partsBy(g,['iris-pupil']),N),lids=triangles(g,partsBy(g,['upper-lid','lower-lid']),N),visible=iris.filter(t=>{const q=center(t);return Math.max(...lids.map(v=>depth(q,v)))<q[2];}).length;assert.ok(visible/iris.length>.68,'open iris is visible');
 for(const part of partsBy(g,['brow','nostril','beard','moustache','wrinkle','expression-line']))for(const q of positions(g,part,N)){const surface=sampledFaceSurface(q[0],q[1],p);if(Number.isFinite(surface)){const d=q[2]-surface;maxAttach=Math.max(maxAttach,Math.abs(d));assert.ok(d>-.0005&&d<.005,part.name+' follows skin '+d);}}
 for(const side of [-1,1]){const ear=partsBy(g,['ear']).find(q=>q.side===side),ep=positions(g,ear,N);assert.ok(Math.max(...ep.map(q=>q[0]*side))-Math.min(...ep.map(q=>q[0]*side))>.019,'actual convex helix and recessed concha');const lash=partsBy(g,['lashes']).find(q=>q.side===side),lid=partsBy(g,['upper-lid']).find(q=>q.side===side);for(const w of [N,B,BS]){const a=positions(g,lash,w).slice(0,lash.count/2),b=positions(g,lid,w);assert.ok(a.every(q=>b.some(r=>Math.hypot(...q.map((x,i)=>x-r[i]))<.00005)),'eyelashes stay attached to lid');}}
 const lens=g.userData.glasses;if(lens){const zz=lens.attributes.position.array.filter((_,i)=>i%3===2),eye=partsBy(g,['iris-pupil']).flatMap(q=>positions(g,q,N));assert.ok(Math.min(...zz)-Math.max(...eye.map(q=>q[2]))>.003,'lenses clear the iris');}
 for(const part of partsBy(g,['lash-strand'])){const lid=partsBy(g,['upper-lid']).find(q=>q.side===part.side);for(const w of [N,B,BS]){const a=positions(g,part,w).slice(0,2),b=positions(g,lid,w);assert.ok(a.every(q=>b.some(r=>Math.hypot(...q.map((x,i)=>x-r[i]))<.001)),'individual lashes remain attached');}}
 const earAccessory=g.userData.accessories.find(p=>p.name==='earring');if(earAccessory){const a=positions(g,earAccessory,N),b=partsBy(g,['ear']).flatMap(q=>positions(g,q,N));assert.ok(Math.min(...a.map(q=>Math.min(...b.map(r=>Math.hypot(...q.map((x,i)=>x-r[i]))))))<.005,'earring follows lobe');}
 assert.ok(faceSurface(0,1.303,p)-faceSurface(.033,1.303,p)>.016,'nose projects from facial surface');
 for(let r=0;r<4;r++){actor.rotation.y=r*Math.PI/2;for(const state of states){animar(actor,state,.34,.12,{quadril:.47,expression:state==='conversa'?1:0});actor.updateMatrixWorld(true);m.skeleton.update();for(const q of parts){const v=m.getVertexPosition(q.start,V());assert.ok(v.toArray().every(Number.isFinite)&&v.length()<3.2);}morphChecks++;}}
 const prev=[...m.morphTargetInfluences];animar(actor,'conversa',99,0,{expression:1});assert.deepEqual(m.morphTargetInfluences,prev);count++;
}
assert.equal(shapes.size,6);assert.equal(ages.size,4);assert.equal(widths.size,6);assert.ok(beards.size>=4);for(const name of ['head','nostril','ear','iris-pupil','upper-lid','lower-lid','lashes','lash-strand','brow','mouth-skin','lip','mouth-cavity','teeth','beard','wrinkle'])assert.ok(seen.has(name),name);
for(const [u,v] of [[.12,.25],[.47,.64],[.93,.09]]){const a=[],b=[];NPC_SURFACES.npcSkin.g(u,v,a);NPC_SURFACES.npcSkin.g(u+1,v+1,b);assert.ok(a.every((x,i)=>Math.abs(x-b[i])<1e-8));}
console.log(count+' avatar variants; '+shapes.size+' head shapes, '+ages.size+' age levels, '+beards.size+' beard styles; '+morphChecks+' poses/orientations. '+coverage+' actual eye triangle samples fully covered; min lid clearance '+minCover.toFixed(5)+' m; mouth gap '+minGap.toFixed(5)+' m, skin attachments '+maxAttach.toFixed(5)+' m, matched mouth boundary '+maxFaceBoundary.toFixed(6)+' m; max '+maxTri+' triangles.');
