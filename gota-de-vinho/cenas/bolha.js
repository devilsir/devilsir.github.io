import {T,mesh,shader,V,uniform,rng,S,mix} from './base.js';
import {medium} from './meio.js';
const film=`
uniform float ascent,product;
void main(){
 vec3 N=normalize(n),V=normalize(v);
 float lens=.5+.5*cos(5.*N.x+3.*N.y+t*.76);
 N=normalize(N+vec3(.017*sin(N.y*8.+t*4.),.014*cos(N.x*6.-t*3.),0.)*ascent);
 vec3 R=reflect(-V,N);
 float f=abs(dot(N,V)),h=R.y;
 vec3 L=normalize(vec3(.57+.27*sin(t*1.07),.71,.41+.24*cos(t*.78)));
 vec2 q=screenUV();float k=dot(R,L);
 vec3 gold=vec3(1.,.63,.28),cream=vec3(1.,.92,.71);
 vec3 c=vec3(.27,.005,.052)+vec3(.44,.058,.012)*(.54+.46*cos(3.9*N.y));
 if(product==1.)c=vec3(.54,.21,.028)+vec3(.38,.21,.04)*(.54+.46*cos(3.9*N.y));
 c+=gold*bell(N.y+.64,.18)*bell(N.x+.25,.56)*.82;
 c+=(product==1.?vec3(.35,.18,.008):vec3(.4,.046,.008))*smoothstep(.36,.83,f);
 c+=gold*(.49*bell(h-.79,.093)+.22*bell(h-.49,.2))*max(N.x+.25,0.);
 c+=cream*(1.43*bell(k-1.,.047)+.41*bell(k-1.,.21));
 c+=gold*.32*bell(R.x+.74,.03)*bell(N.y,.59);
 c+=cream*.68*bell(f-.28,.058)*(.64+.36*N.x)+gold*bell(f-.4,.134)*.5;
 c*=1.-.56*bell(f-.15,.063);
 c+=cream*bell(f-.046,.052);
 float arc=bell(R.y-.26-.11*cos(R.x*6.+1.4*t),.09);
 c+=gold*(.093+.18*ascent)*arc*(.39+.61*lens);
 c+=cream*bell(k-.83,.027)*.19*ascent;
 gl_FragColor=vec4(grain(c),.35+.64*(1.-smoothstep(.26,.7,f))+.41*bell(k-1.,.21));
}`;
export function create(root,base){
 const haze=medium(root,base,2);
 const u={...base,ascent:uniform(0)};
 const material=shader(u,film,{transparent:true,depthWrite:false});
 const bubble=mesh(root,new T.SphereGeometry(1,72,48),material,3);
 const rand=rng(278);
 const group=new T.InstancedMesh(new T.SphereGeometry(1,14,10),material,96);
 group.frustumCulled=false;root.add(group);
 const dummy=new T.Object3D();
 const others=Array.from({length:96},(_,i)=>({x:(i%2?1:-1)*(.82+rand()*2.79),y:rand()*9,z:-rand()*2.26,s:.018+rand()**3*.176,v:.71+rand()*.86}));
 const flecks=new T.InstancedMesh(new T.SphereGeometry(.017,8,6),new T.MeshBasicMaterial({color:0xffd996}),96);
 root.add(flecks);flecks.frustumCulled=false;
 const gas=others.map(()=>V(rand()-.5,rand()-.5,rand()-.5).normalize());
 const lid=mesh(root,new T.PlaneGeometry(35,29,1,1),shader(u,`
 void main(){
   vec2 q=p.xy;float r=length(q);
   float dt=max(0.,t-63.18);
   float shock=bell(r-1.11*dt,.087)*smoothstep(.0,.21,dt)*exp(-1.13*dt);
   float w=.5+.5*cos(r*10.-t*1.9+noise(q*5.));
   float a=noise(q*1.8+t*.17)+.38*w;
   vec3 c=mix(vec3(.47,.034,.024),vec3(1.,.69,.27),a);
   c+=vec3(1.,.92,.46)*shock;
   gl_FragColor=vec4(c,.92*(1.-smoothstep(2.,10.,r)));
 }`,{transparent:true,side:T.DoubleSide,depthWrite:false}));
 lid.rotation.x=Math.PI/2;
 return (t,aspect,low)=>{
   haze(low);
   const rise=S(51,63.5,t),inflate=S(51,59.65,t),reach=S(59.2,64.45,t);
   u.ascent.value=rise;
   const r=.166+.522*inflate-.19*reach;
   const pop=S(63.18,63.87,t),pulse=.032*Math.sin(t*4.3)*inflate;
   bubble.scale.set(r*(1+.37*pop+pulse),r*(1-.094*rise-1.4*pulse)*(1-.985*pop),r);
   bubble.rotation.z=.13*Math.sin(t*2.06);
   const top=2.99;
   const y=Math.min(-1.31+3.81*rise,top-r*(1-.094*rise));
   bubble.position.set((.21*Math.cos(t*1.63)+.134*Math.sin(t*.91))*(1-reach),mix(y,top,pop),0);
   bubble.visible=pop<.999;
   group.count=low?58:96;
   for(let i=0;i<group.count;i++){
     const {x,y,z,s,v}=others[i];
     const h=(y+t*v)%7.4-4.4;
     dummy.position.set(x+.097*Math.sin(t+i),h,z);
     dummy.scale.setScalar(s*(1-S(2.78,2.99,h))*S(-4.4,-4.17,h));dummy.updateMatrix();group.setMatrixAt(i,dummy.matrix);
   }
   group.instanceMatrix.needsUpdate=true;
   flecks.count=low?64:96;
   for(let i=0;i<flecks.count;i++){
     const f=(i/flecks.count+(t-52)*.34+2)%1;
     dummy.position.copy(bubble.position).addScaledVector(gas[i],r+(1-f)*2.77);
     dummy.scale.setScalar((1-S(59,61,t))*Math.sin(f*3.14));dummy.updateMatrix();flecks.setMatrixAt(i,dummy.matrix);
   }
   flecks.instanceMatrix.needsUpdate=true;flecks.visible=t<61;
   lid.position.y=2.99;
   const target=V(.066*Math.cos(t*1.57)*(1-reach),bubble.position.y+.09-.21*reach+.13*Math.cos(t*.94),.045*Math.sin(t));
   return {target,dist:(4.58-2.05*reach+.42*Math.sin(t*.85))*Math.max(1,.78/aspect),pitch:-.09-.44*reach+.08*Math.cos(t*1.12),yaw:.47*Math.sin(t*.6),
     points:[['Bolha',bubble.position],['CO₂ dissolvido',bubble.position.clone().add(V(r+.49,.41,0))]]};
 };
}
