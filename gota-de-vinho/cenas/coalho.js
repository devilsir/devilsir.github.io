import {T,V,S,mix,rng} from './base.js';
// Coagulação pelo coalho. A quimosina percorre as micelas e solta a franja de
// κ-caseína. Sem a franja, elas se aproximam e dão lugar ao bloco de coalhada.
export function rennet(root,mat,moves){
 const rand=rng(4417),count=17,tufts=62,up=V(0,1,0);
 const group=new T.Group();root.add(group);
 const batch=(geo,m,n)=>{const o=new T.InstancedMesh(geo,m,n);o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);group.add(o);return o};
 const micelles=Array.from({length:count},(_,i)=>{
   const col=i%6,row=Math.floor(i/6);
   const home=V((col-2.5)*1.06+(row%2?.42:0)+(rand()-.5)*.26,(row-1)*1.02+(rand()-.5)*.24,-.45-1.05*rand()+(i%3===0?.6:0));
   // O destino cabe no volume do bloco de coalhada que aparece em seguida.
   const dest=V((col-2.5)*.56+(row%2?.12:0),(row-1)*.5,(i%3-1)*.34);
   return {home,dest,pos:V(),r:.265+.065*rand(),phase:rand()*6.28,cut:55.9+1.5*(i%7)/6+.25*rand()};
 });
 const bodies=batch(new T.SphereGeometry(1,28,20),mat([.99,.847,.629],9),count);
 const tuft=new T.ConeGeometry(.0145,.2,5);tuft.translate(0,.095,0);
 const fringe=batch(tuft,mat([.56,.84,1],13),count*tufts);
 const hairs=Array.from({length:count*tufts},(_,i)=>{
   const k=i%tufts,y=1-2*(k+.5)/tufts,a=k*2.39996,w=Math.sqrt(1-y*y);
   return {dir:V(w*Math.cos(a),y,w*Math.sin(a)),delay:.85*rand(),drift:.45+.6*rand(),spin:rand()*6.28};
 });
 const enzyme=batch(new T.SphereGeometry(1,18,14),mat([.16,.88,.68],13),12);
 const o=new T.Object3D(),dir=V(),turn=new T.Euler();
 moves.push((t,low)=>{
   group.visible=t<61.2;if(!group.visible)return;
   const melt=1-S(59.6,61.1,t),each=low?34:tufts;
   group.rotation.y=.12*Math.sin(t*.5);
   let n=0;
   micelles.forEach((m,i)=>{
     const f=S(57.8+.04*i,59.8+.03*i,t);
     m.pos.lerpVectors(m.home,m.dest,f);
     m.pos.x+=.09*(1-f)*Math.sin(t*1.1+m.phase);m.pos.y+=.1*(1-f)*Math.cos(t*.9+m.phase);
     o.position.copy(m.pos);turn.set(m.phase,.25*t,0);o.rotation.copy(turn);
     o.scale.setScalar(m.r*melt);o.updateMatrix();bodies.setMatrixAt(i,o.matrix);
     for(let k=0;k<each;k++){
       const h=hairs[i*tufts+k],away=S(m.cut+h.delay,m.cut+h.delay+1.7,t),size=(1-S(.55,1,away))*melt;
       dir.copy(h.dir).applyEuler(turn);
       o.position.copy(m.pos).addScaledVector(dir,m.r*.97+h.drift*away);o.position.y+=.25*away*away;
       o.quaternion.setFromUnitVectors(up,dir);
       if(away>0)o.rotateX(h.spin*away);
       o.scale.setScalar(Math.max(.0001,size));o.updateMatrix();fringe.setMatrixAt(n++,o.matrix);
     }
   });
   fringe.count=n;
   // Cada enzima visita uma micela durante o corte. Ela não é consumida na reação.
   for(let i=0;i<enzyme.count;i++){
     const m=micelles[i%count],come=S(m.cut-2.6,m.cut-.1,t),go=S(m.cut+1.3,m.cut+3.4,t),a=t*1.25+m.phase;
     const orbit=m.r+.17+2.1*(1-come)+1.5*go;
     o.position.copy(m.pos).add(dir.set(Math.cos(a)*orbit,Math.sin(a*.8)*orbit*.72,.5*m.r+Math.abs(Math.sin(a))*.18));
     o.rotation.set(0,0,a);const s=.098*S(m.cut-2.7,m.cut-1.6,t)*(1-S(.5,1,go));
     o.scale.set(s*1.25,s,s);o.updateMatrix();enzyme.setMatrixAt(i,o.matrix);
   }
   for(const b of [bodies,fringe,enzyme])b.instanceMatrix.needsUpdate=true;
 });
 const at=(m,x,y,z)=>group.localToWorld(m.pos.clone().add(V(x,y,z)));
 return t=>[['Micela',at(micelles[8],0,0,.3)],...(t<57.4?[['κ-Caseína',at(micelles[10],.25,.25,.1)]]:[]),...(t>54.5&&t<58.6?[['Quimosina',at(micelles[3],.3,-.2,.3)]]:[])];
}
