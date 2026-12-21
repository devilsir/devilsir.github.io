import {T,mesh,shader,V,uniform,S,mix} from './base.js';
import {medium} from './meio.js';
// Mapa de grânulos em coordenadas da parede. Pré-calculado por semente fixa para evitar trabalho durante o filme.
async function granules(){
 const tex=await new T.TextureLoader().loadAsync(new URL('./granulos.png',import.meta.url).href);
 tex.wrapS=tex.wrapT=T.RepeatWrapping;
 return tex;
}
const cell=`
uniform sampler2D grainMap;
uniform float smallCell;
float ring(vec2 q,vec2 center,vec2 size){return length((q-center)/size);}
vec3 compartment(vec3 c,vec2 q,vec2 center,vec2 size,vec3 tint){
 vec2 w=(q-center)/size;float d=length(w);
 vec3 a=tint+vec3(.35,.177,.043)*(w.y*.27+.49-.3*w.x+.44*d*d);
 a+=vec3(.41,.25,.11)*bell(d-.93,.061)*(.64+.44*w.x);
 a+=vec3(.56,.39,.16)*bell(length(w-vec2(-.38,-.65)),.18);
 c=mix(c,a,1.-smoothstep(.89,1.04,d));
 c*=1.-.38*bell(d-1.07,.06);
 return c;
}
void main(){
 vec3 N=normalize(n),V=normalize(v),P=normalize(p);
 float f=abs(dot(N,V));
 vec2 q=P.xy+.15*P.z+vec2(.031*sin(P.y*8.),.036*cos(P.x*6.));
 q+=.023*vec2(sin(6.*q.y+t*.85),cos(5.*q.x-t*.72));
 float mottled=noise(q*8.)*.45+noise(q*17.)*.28+noise(q*37.)*.27;
 float grainA=texture2D(grainMap,q*.51).r;
 float grainB=texture2D(grainMap,P.zy*.67).r;
 float specks=mix(grainA,grainB,abs(P.x)*.77)-.45;
 float light=dot(N,normalize(vec3(.69,.81,-.27)));
 vec3 c=vec3(.71,.39,.18)*(.68+.53*mottled);
 c+=vec3(.25,.18,.076)*(noise(q*4.)-.24);
 c=compartment(c,q,vec2(-.214,.168),vec2(.39,.362),vec3(.43,.241,.135));
 c=compartment(c,q,vec2(.34,-.252),vec2(.235,.215),vec3(.49,.153,.065));
 c=compartment(c,q,vec2(.4,.34),vec2(.083,.091),vec3(.62,.32,.09));
 c=compartment(c,q,vec2(-.146,-.432),vec2(.078,.06),vec3(.48,.16,.08));
 c=compartment(c,q,vec2(.015,-.61),vec2(.11,.105),vec3(.65,.31,.09));
 float scar=ring(q,vec2(-.61,-.31),vec2(.128,.155));
 c+=vec3(.24,.16,.12)*bell(scar-1.,.16);
 c+=vec3(1.,.79,.47)*specks*.48;
 c*=.67+.42*light+.32*mottled;
 float e=f+.026*(mottled-.5)+.009*specks;
 c+=vec3(.42,.24,.082)*bell(f-.51,.17);
 c*=1.-.48*bell(e-.407,.025);
 c+=vec3(.84,.52,.25)*bell(e-.34,.045);
 c=mix(c,vec3(.86,.53,.235)*(.82+.47*light+specks*.26),1.-smoothstep(.29,.326,e));
 c+=vec3(1.,.88,.52)*(.38+.72*light)*bell(e-.19,.1);
 c+=vec3(.74,.59,.31)*bell(e-.08,.038);
 c+=vec3(.75,.51,.22)*pow(max(0.,light+.1),5.);
 c*=.96+.1*grainB;
 gl_FragColor=vec4(grain(c),1.);
}`;
export async function create(root,base,product){
 const bread=product==='pao',mead=product==='hidromel',cane=product==='cachaca';
 const reverse=mead||bread?-1:1,phase=bread?2.3:cane?4.4:mead?.9:0;
 // Grânulos de amido dispersos na massa, fora do plano da levedura.
 if(bread){
   const starch=shader(base,`void main(){
      vec3 N=normalize(n),E=normalize(v);
      float r=length(p.xy+.21*p.z);
      float layer=.02*cos(76.*r)+.065*noise(p.xy*10.);
      vec3 c=vec3(.83,.54,.24)*(.61+.29*N.y+layer+.24*bell(abs(dot(N,E)),.22));
      gl_FragColor=vec4(grain(c),.76);
   }`,{transparent:true});
   const granule=new T.SphereGeometry(1,28,16);
   for(let i=0;i<16;i++){
     const a=i*2.4,d=3.1+Math.sin(i*7.2);
     const o=mesh(root,granule,starch);o.position.set(d*Math.sin(a),d*Math.cos(a),-1.6-Math.cos(a*2));
     o.rotation.set(.43*i,.7*i,.15*i);o.scale.set(.64,.54,.31);
   }
 }
 const haze=medium(root,base), u={...base,grainMap:uniform(await granules())};
 const geo=new T.SphereGeometry(1,88,60);
 const pos=geo.attributes.position;
 for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
   const r=1+.012*Math.sin(x*9+y*5+z*4)+.009*Math.sin(y*13+z*8)+.004*Math.sin(z*27+x*24);
   pos.setXYZ(i,r*x,r*y,r*z);
 }
 geo.computeVertexNormals();
 const pair=new T.Group(); root.add(pair);
 const material=shader(u,cell);material.userData.skin=true;
 const mother=mesh(pair,geo,material);mother.scale.set(.814,1.006,.79);
 const bud=mesh(pair,geo,material);bud.rotation.set(.32,.54,.14);
 const surrounding=[];
 // Silhuetas de outras leveduras fora do plano de foco.
 const distant=shader(u,`
 void main(){
  vec2 q=tex*2.-1.;float d=length(q);
  float a=(1.-smoothstep(.68,1.,d));
  vec3 c=vec3(.49,.16,.063)+vec3(.47,.3,.12)*bell(d-.72,.13)*(.8+.51*q.y);
  c+=vec3(.25,.13,.03)*bell(length(q+.2),.25);
  gl_FragColor=vec4(c,.44*a);
 }`,{transparent:true,depthWrite:false,side:T.DoubleSide});
 for(const [x,y,z,k] of [[-2.65,.91,-2.4,.89],[-2.1,1.58,-2.4,.41],[2.9,-1.4,-1.5,.8],[-3.73,-1.62,-3.4,1.2],[1.38,2.4,-4.4,.86],[.82,-1.9,-4,.42],[3.5,1.4,-5,.39]]){
   const o=mesh(root,new T.PlaneGeometry(2,2),distant);
   o.position.set(x,y,z);o.scale.set(k*.86,k*1.09,k);o.rotation.z=x*.75;surrounding.push({o,y});
 }
 return (t,aspect,low)=>{
   haze(low);
   const enter=S(11.75,21.2,t),g=S(19.2,28.4,t),pass=S(27.6,33.38,t);
   const drift=t-20.5+phase;
   pair.position.set(-reverse*.265*g+.135*Math.sin(drift*.91),.065-.12*g+.086*Math.sin(drift*.75),.12*Math.sin(drift*.93));
   pair.rotation.set(.16*Math.sin(drift*.67),.31*Math.sin(drift*.63),reverse*((bread?-1.12:cane?-.36:-.65)+.195*Math.cos(drift*.55)));
   bud.rotation.set(.29+.14*Math.sin(drift*.8),.43+.24*Math.cos(drift*.75),.12+.12*g);
   const size=.005+.594*Math.pow(g,.74);
   bud.visible=g>.003;bud.scale.set(size*.9,size,size*.88);
   const release=product==='vinho'?S(26.85,29.7,t):0;
   bud.position.set(.042+.117*release, .91+size*.84+.44*release,.03-.19*release);
   // A filha se afasta apenas na narrativa em que se fala em separação.
   bud.rotation.z+=.27*release;
   surrounding.forEach(({o,y},i)=>{o.position.y=y+.37*Math.sin(t*.39+i);o.rotation.y=.21*Math.sin(.57*t+i);o.visible=!bread&&(!low||i<4)});
   const dist=mix(20.3,bread?8.36:cane?7.46:6.92,enter)*(1+.25*g+.088*release+.048*Math.sin(.79*drift))*Math.max(1,.72/aspect);
   return {target:V(-reverse*.09*g-.18*Math.sin(.69*drift),.14+.17*g+.138*release,.0).lerp(pair.position,pass),
     dist:.9+(dist-.9)*Math.pow(1-pass,1.65),yaw:-.47+.61*enter+.19*g+.245*Math.sin(drift*.45),pitch:.11-.18*enter+.25*pass+.12*Math.cos(drift*.72),
     points:[['Levedura',pair.localToWorld(V(-.38,0,.54))],g>.025?['Broto',bud.getWorldPosition(V())]:['Parede celular',pair.localToWorld(V(.62,.36,.24))]]};
 };
}
