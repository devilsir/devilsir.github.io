import {T,mesh,uniform,shader,S} from './base.js';

// Instantes de contato em segundos. A faixa negativa corresponde ao retorno à mesa.
const impacts=[-7.2,-3.35,.72,4.36,8.95];
function age(t){
 let d=t-impacts[0];
 for(const at of impacts)if(t>=at)d=t-at;
 return d;
}
export function fallingDrop(root,mat,level,milk){
 const profile=[[.001,-1],[.44,-.9],[.75,-.66],[.94,-.35],[1,0],[.91,.38],[.62,.9],[.32,1.47],[.085,2.07],[.001,2.42]];
 const drop=mesh(root,new T.LatheGeometry(profile.map(x=>new T.Vector2(...x)),40),mat);
 const bead=mesh(root,new T.SphereGeometry(1,18,12),mat);
 const r=milk?.089:.075;
 return t=>{
   const at=impacts.find(x=>x+.31>t);
   const dt=t-at;
   drop.visible=bead.visible=at!=null&&dt>-1.65;
   if(!drop.visible)return;
   const f=S(-1.65,-1.13,dt),squash=S(-.03,.18,dt);
   const h=(milk?1.42:2.22)*(1-(1+dt/1.55)**2);
   drop.position.set(.025*Math.sin(4*dt)*dt,level+r+h,0);
   const w=r*f*(1+.37*squash+.046*Math.sin(dt*8));
   drop.scale.set(w,r*f*(1.13-.58*squash),w);
   const k=.033*f*S(-1.23,-.69,dt);
   bead.scale.set(k,k*1.32,k);
   bead.position.set(-.023,level+r+h+.34+.061*Math.cos(dt*5),.01);
 };
}

const vertex=`
uniform float radius,dt,t,product;
varying vec3 p,n,v;
varying vec2 tex;
float bell(float x){return exp(-x*x);}
float height(float r){
  float m=.018*bell((radius-r)/.029);
  if(product==4.)return m+.005*sin(16.*r-t*1.6);
  if(product==1.)return m+.06*bell(r/.095)+.012*sin(23.*r-5.*t)*exp(-r*1.7);
  float wave=r-.55*dt;
  float hit=smoothstep(-.01,.12,dt);
  float center=.114*bell((dt-.38)/.149)-.093*bell((dt-.113)/.111);
  float swell=center*bell(r/.103)+.06*bell((r-.16)/.053)*bell((dt-.18)/.15);
  float train=.044*sin(wave*27.)*bell(wave/.283)*exp(-1.12*dt);
  return m+hit*(swell+train)*(1.-smoothstep(.8,1.,r/radius));
}
void main(){
  p=position;tex=uv;
  float r=length(p.xz);
  p.y=height(r);
  float slope=(height(r+.004)-height(max(0.,r-.004)))*125.;
  vec2 g=-slope*p.xz/max(r,.001);
  n=normalMatrix*vec3(g.x,1.,g.y);
  vec4 mv=modelViewMatrix*vec4(p,1.);
  v=-mv.xyz;gl_Position=projectionMatrix*mv;
}`;
export function surface(parent,base,product,radius,level){
 const dt=uniform(0);
 const geo=new T.RingGeometry(.00001,radius,80,58);geo.rotateX(-Math.PI/2);
 const m=shader({...base,radius:uniform(radius),dt},`
 uniform float product,radius;
 void main(){
   vec3 N=normalize(n),E=normalize(v),R=reflect(-E,N);
   float edge=1.-abs(dot(E,N)),r=length(p.xz)/radius;
   float a=atan(R.x,R.z);
   float key=bell(a-1.35,.25)*bell(R.y-.37,.56)+.54*bell(a+1.67,.24);
   float streak=bell(R.x+.31,.078)*bell(R.z-.38,.41)+bell(R.x-.26,.105)*bell(R.z-.49,.49);
   vec3 tone=product==3.?vec3(.98,.941,.823):product==1.?vec3(.94,.48,.038):product==2.?vec3(.79,.63,.36):vec3(.62,.21,.027);
   float foam=noise(p.xz*8.+.2*sin(t*.68));
   float l=.84+.14*N.y+.093*N.x+.06*foam-.18*r*r;
   vec3 c=tone*l+vec3(1.,.88,.63)*(.53*key+.38*streak+.37*edge+.23*bell(r-.95,.021));
   c*=1.-.18*bell(r-.995,.023);
   gl_FragColor=vec4(grain(c),1.);
 }`,{vertexShader:vertex,side:T.DoubleSide});
 m.userData.skin=true;
 const top=mesh(parent,geo,m,1);top.position.y=level;
 return t=>{dt.value=age(t)};
}
