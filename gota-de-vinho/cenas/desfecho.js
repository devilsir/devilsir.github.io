import {pelicula} from './pelicula.js';
import {network} from './gel.js';
import {T,V,S,mix,rng} from './base.js';
import {studio} from './atelier.js';
import {medium} from './meio.js';
import {rennet} from './coalho.js';
export function create(root,base,product){
 const haze=medium(root,base),{material:mat,add,ball,tube,cyl,rim,lathe}=studio(root,base);
 const gold=mat([1,.69,.31],4),light=mat([1,.94,.74],9),cream=mat([1,.83,.52],7);
 const rand=rng(259),moves=[];
 let center=V(),size=7,pins=[],turn=.43,track=null;
 if(product==='cachaca'){
   const copper=mat([.83,.37,.12],4),clear=mat([.84,.94,.87],2);
   lathe(root,copper,[[.01,-1.22],[1.15,-1.22],[1.16,-.21],[1.09,-.11],[.77,.06],[.61,.31],[.63,.42],[.72,.55],[.78,.74],[.74,.91],[.52,1.15],[.32,1.38],[.19,1.64],[.19,1.92]]).position.x=-1.17;
   for(const [r,y] of [[1.15,-1.17],[1.16,-.21],[.66,.38],[.76,.84],[.21,1.81]])rim(root,gold,r,.041,-1.17,y,0);
   const path=[[-1.17,1.92,0],[-1.08,2.18,0],[-.57,2.23,0],[.84,1.76,0],[1.4,1.51,0],[1.42,1.18,0]];
   for(let i=1;i<=76;i++){
     const k=i/76,a=k*Math.PI*7.5;
     path.push([1.42+.54*Math.sin(a),1.18-1.68*k,.54*(Math.cos(a)-1)]);
   }
   const last=path.at(-1);path.push([last[0],-.76,last[2]],[last[0],-.86,.58]);
   const curve=new T.CatmullRomCurve3(path.map(p=>V(...p)));
   add(root,new T.TubeGeometry(curve,242,.085,12),copper);
   const flow=mat([1,.72,.25],9),steam=mat([.36,.7,1],9);
   const spout=add(root,new T.TorusGeometry(.086,.014,9,28),gold,...path.at(-1));
   spout.quaternion.setFromUnitVectors(V(0,0,1),curve.getTangentAt(1));
   const bore=add(root,new T.CircleGeometry(.078,24),mat([.065,.024,.008]),...path.at(-1));
   bore.quaternion.copy(spout.quaternion);
   for(let i=0;i<15;i++){
     // Uma conta dourada em cada cinco: a proporção de etanol no primeiro vapor.
     const bead=ball(root,i%5===2?flow:steam,0,0,0,.111);
     moves.push(t=>{const f=(i/15+(t-49)*.126)%1;
       bead.position.copy(curve.getPointAt(f));
       bead.scale.setScalar(.115*S(51.2,52.9,t)*S(.0,.04,f)*(1-S(.93,.999,f)));
       bead.visible=bead.scale.x>.07});
   }
   const drop=ball(root,clear,.88,-1,.58,.11,.16,.11);
   moves.push(t=>{
     const a=((t-49)*.88)%1;
     drop.visible=t>54;
     drop.position.y=-.89-.74*S(.36,1.23,a)**1.47;
     const r=.105*S(54,55,t)*S(0,.35,a)*(1-S(.86,1,a));
     drop.scale.set(r,r*(1+.63*Math.sin(a*Math.PI)),r);
   });
   // Três recipientes passam sob a saída: cabeça, coração e cauda.
   const glass=mat([.8,.93,1],1),wine=[mat([.72,.9,1],9),mat([1,.8,.42],9),mat([.7,.72,.66],9)];
   const rack=new T.Group();root.add(rack);
   const cuts=[[54.2,56,.13],[56.5,60.7,.46],[61.2,62.9,.2]].map(([a,b,h],i)=>{
     const g=new T.Group();rack.add(g);g.position.x=i*.66;
     lathe(g,glass,[[.02,0],[.25,0],[.27,.03],[.27,.62],[.29,.66]],4);
     rim(g,glass,.285,.012,0,.655,0);
     return {a,b,h,liquid:cyl(g,wine[i],.235,1)};
   });
   rack.position.set(.88,-2.12,.58);
   moves.push(t=>{
     rack.position.x=.88-.66*(S(56,56.5,t)+S(60.7,61.2,t));
     for(const {a,b,h,liquid} of cuts){const y=h*S(a,b,t);liquid.visible=y>.004;liquid.scale.y=Math.max(.001,y);liquid.position.y=.02+y/2}
   });
   track=()=>[['Alambique',V(-1.24,.55,.61)],['Condensação',V(1.36,.65,.09)],['Cabeça, coração e cauda',V(rack.position.x+.66,-1.86,.8)]];
   center=V(0,-.04,0);size=10.5;turn=.27;
   pins=[['Alambique',V(-1.24,.55,.61)],['Condensação',V(1.36,.65,.09)]];
 }else if(product==='kombucha'){
   track=pelicula(root,base,{material:mat},moves);
   size=7.54;
 }else if(product==='pao'){
   const crust=mat([.87,.49,.24],7),wet=mat([.98,.79,.55],1);
   for(let i=0;i<23;i++){
     const net=new T.Group();root.add(net);
     const pts=[];
     for(let j=0;j<=72;j++){const a=j*Math.PI/36;pts.push([Math.cos(a),Math.sin(a),.134*Math.sin(5*a+i)])}
     // A bolha e a malha se expandem no mesmo referencial.
     const rot=new T.Euler(i*2.399,i*1.05,i*.69);
     const knots=pts.slice(0,-1).map(a=>V(...a).normalize().applyEuler(rot));
     const path=new T.CatmullRomCurve3(knots,true);
     add(net,new T.TubeGeometry(path,72,.012+rand()*.014,6,true),i%5?crust:cream);
     
     
     moves.push((t,low)=>{const r=.413+1.01*S(50,63,t)+.012*Math.cos(i+t*1.33);net.scale.set(r*1.08,r*.89,r);net.rotation.y=.23*Math.sin(t*.46+i);net.visible=!low||i<15});
   }
   const gas=ball(root,wet,0,0,0,1);gas.renderOrder=3;
   moves.push(t=>{const r=.38+S(50,63,t);gas.scale.set(r*1.06,r*.87,r)});
   for(let i=0;i<29;i++){
     const a=rand()*6.283,d=1.9+rand()*2.6;
     const o=ball(root,wet,Math.cos(a)*d,Math.sin(a)*d,-rand()*2,.08);
     moves.push((t,low)=>{o.visible=!low||i<13;o.scale.setScalar(.29+.56*S(51+i*.12,63,t));o.position.x=Math.cos(a)*(d-.42+.48*S(51,63,t));o.position.y=Math.sin(a)*d+.19*Math.sin(a+t*.62)});
   }
   pins=[['Glúten',V(-.82,.51,.6)],['Gás na massa',V(.34,-.28,.54)]];
 }else if(product==='leite'){
   track=network(root,mat,moves);
   size=7.75;
 }else{
   const coagulation=rennet(root,mat,moves);
   const whey=mat([.99,.66,.127],2),count=96;
   const curd=new T.BoxGeometry(.43,.43,.43,5,5,5),p=curd.attributes.position;
   for(let i=0;i<p.count;i++){
     const a=V().fromBufferAttribute(p,i);
     const b=a.clone().normalize().multiplyScalar(.248+.011*Math.sin(a.x*24+a.z*14)*Math.cos(a.y*34));
     a.lerp(b,.39);p.setXYZ(i,a.x,a.y,a.z);
   }
   curd.computeVertexNormals();
   // O corte percorre um bloco contínuo. A superfície cede à medida que
   // os grãos ganham liberdade de movimento e o soro aparece.
   const curds=mat([1,.84,.57],12);
   const slab=new T.BoxGeometry(1,1.70,1.29,24,12,10),pos=slab.attributes.position;
   for(let i=0;i<pos.count;i++){
     const v=V().fromBufferAttribute(pos,i);
     const core=V(Math.max(-.43,Math.min(.43,v.x)),Math.max(-.73,Math.min(.73,v.y)),Math.max(-.53,Math.min(.53,v.z)));
     const d=v.clone().sub(core).normalize();
     const bumps=.013*Math.cos(v.x*27+v.y*13)*Math.sin(v.z*16-v.x*21);
     core.addScaledVector(d,.105+bumps);
     pos.setXYZ(i,core.x*.945,core.y,core.z);
   }
   slab.computeVertexNormals();
   const block=add(root,slab,curds);
   const batch=new T.InstancedMesh(curd,curds,count);
   batch.frustumCulled=false;root.add(batch);
   const temp=new T.Object3D();
   const grains=Array.from({length:count},(_,i)=>{
     const x=(i%8-3.5)*.423,y=(Math.floor(i/8)%4-1.5)*.421,z=(Math.floor(i/32)-1)*.427;
     const seed=rand(),phase=rand()*6.28;
     return {x,y,z,seed,phase};
   });
   moves.push(t=>{
     const front=8*S(61.48,63.27,t);
     block.scale.x=Math.max(.0001,(8-front)*.423);
     block.position.x=.2115*front;
     block.visible=front<7.999&&t>58.2;
     const growth=S(58.2,61,t);
     block.scale.y=.72+.28*growth;block.scale.z=.88+.12*growth;
     let active=0;
     for(let i=0;i<count;i++){
       if(i%8>front||front===0)continue;
       const {x,y,z,seed,phase}=grains[i];
       const cut=S(0,2.43,front-i%8),settle=S(62.88,64.94,t);
       const k=1+.35*cut-.22*settle;
       temp.position.set(x*k+.149*cut*Math.cos(phase+t*.76),
        y*(1+.47*cut-.35*settle)+.15*cut*Math.sin(t+phase)-.47*settle,
        z*k+.23*cut*Math.sin(phase+t*.89));
       temp.rotation.set(.7*cut*Math.sin(phase+t*.61),.88*cut*Math.cos(phase+t*.57),cut*(seed-.5)*1.42);
       temp.scale.setScalar((1.057-(.081+.143*seed)*cut)*(.87+.13*S(0,.52,front-i%8)));
       temp.updateMatrix();batch.setMatrixAt(active++,temp.matrix);
     }
     batch.count=active;batch.instanceMatrix.needsUpdate=true;
   });
   for(let i=0;i<45;i++){
     const x=rand()*3.3-1.65,y=rand()-.5,z=rand()*1.4-.5;
     const phase=rand()*1.82,r=.038+rand()*.053;
     const o=ball(root,whey,x,y,z,r);
     moves.push(t=>{
       const rise=S(61.85+x*.45+phase*.33,63.94+phase*.4,t);
       o.position.set(x+.16*Math.sin(t+i),y+rise*(1.26+.31*Math.cos(i)),z+.28*Math.sin(t*.94+i));
       o.scale.setScalar(r*S(61.8+x*.45,62.68+x*.45,t));o.visible=t>60.9;
     });
   }
   track=t=>t<60?coagulation(t):t<61.8?[['Coalhada',V(-.69,-.21,.57)]]:[['Coalhada',V(-.69,-.51,.57)],['Soro',V(.64,.94,.71)]];
 }
 return(t,aspect,low)=>{
   haze(low);moves.forEach(fn=>fn(t,low));
   const f=S(50.25,56.3,t),end=product==='queijo'?S(63.45,66.85,t):S(61.8,66.35,t);
   const fit=1+S(.65,1.03,aspect)*(product==='cachaca'?.28:product==='pao'?.17:.24);
   return {target:center,dist:size*fit*(1.58-.6*f-.62*end+.052*Math.cos(t*.72))*Math.max(1,.94/aspect),
      pitch:(product==='kombucha'?.297+.67*S(52,64.8,t):.17)+.14*Math.cos(t*.58),yaw:turn*Math.sin((t-56)*.53),points:track?track(t):pins};
 };
}
