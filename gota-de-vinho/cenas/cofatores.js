import {T,mesh,shader,V,uniform,S,mix} from './base.js';
// Corpos luminosos que acompanham as reações: elétrons, NADH e ATP. Tudo é
// calculado a partir do instante do filme, então a busca repõe o mesmo estado.
const glow=`
 uniform vec3 hue;uniform float charge;
 void main(){
   vec3 N=normalize(n),E=normalize(v);
   float f=abs(dot(N,E));
   float key=max(0.,dot(N,normalize(vec3(.5,.82,.38))));
   float spark=bell(dot(reflect(-E,N),normalize(vec3(.5,.82,.38)))-1.,.05);
   vec3 idle=hue*.16+vec3(.12,.12,.13);
   vec3 c=mix(idle*(.55+.8*key),hue*(.62+.45*key+.28*f),charge);
   c+=mix(vec3(.4),hue,.4)*bell(f,.3)*(.35+.65*charge)+vec3(1.,.96,.85)*spark*.8;
   gl_FragColor=vec4(grain(c),1.);
 }`;
const aura=`
 uniform vec3 hue;uniform float charge;
 void main(){
   float f=abs(dot(normalize(n),normalize(v)));
   gl_FragColor=vec4(hue*charge*f*f*f*.62,1.);
 }`;
const core=new WeakMap();
function shapes(root){
 // As geometrias pertencem a cada cena, que as descarta ao trocar de filme.
 if(!core.has(root))core.set(root,{ball:new T.SphereGeometry(1,24,16),dot:new T.SphereGeometry(1,12,8),rod:new T.CylinderGeometry(1,1,1,10)});
 return core.get(root);
}
export function light(root,base,hue,charge=1){
 const u={...base,hue:uniform(V(...hue)),charge:uniform(charge)};
 return {u,body:shader(u,glow),halo:shader(u,aura,{transparent:true,depthWrite:false,blending:T.AdditiveBlending})};
}
// Elétrons aos pares. set() recebe origem, destino e avanço de 0 a 1.
export function electrons(root,base,count){
 const {ball,dot}=shapes(root),look=light(root,base,[1,.93,.6]);
 const items=Array.from({length:count},()=>{
   const g=new T.Group();root.add(g);
   mesh(g,dot,look.body,2).scale.setScalar(.055);
   mesh(g,ball,look.halo,6).scale.setScalar(.2);
   return g;
 });
 const lift=V();
 return {items,set(i,from,to,f,t,scale=1,bow=.7){
   const g=items[i],a=t*3.1+i*Math.PI;
   g.visible=scale>.01;if(!g.visible)return;
   g.position.lerpVectors(from,to,f);
   // O arco evita que os elétrons atravessem os átomos no caminho.
   lift.set(0,bow*Math.sin(Math.PI*f),.55*Math.sin(Math.PI*f));
   g.position.add(lift);
   const r=.15+.13*f;
   g.position.x+=r*Math.cos(a);g.position.y+=r*Math.sin(a)*.72;g.position.z+=r*Math.sin(a+.8)*.7+.12;
   g.scale.setScalar(scale);
 }};
}
// NAD⁺ apagado, NADH aceso. O corpo tem dois lóbulos porque é um dinucleotídeo.
export function carrier(root,base){
 const {ball}=shapes(root),look=light(root,base,[.36,.95,.3],0);
 const g=new T.Group();root.add(g);
 mesh(g,ball,look.body).scale.setScalar(.2);
 const second=mesh(g,ball,look.body);second.scale.setScalar(.145);second.position.set(.25,-.13,.03);
 const halo=mesh(g,ball,look.halo,6);halo.scale.setScalar(.52);halo.position.set(.08,-.04,0);
 return {g,set(charge,scale){look.u.charge.value=charge;g.visible=scale>.01;g.scale.setScalar(Math.max(.001,scale))}};
}
// ADP com dois fosfatos recebe o terceiro e se torna ATP.
export function currency(root,base){
 const {ball,rod}=shapes(root),look=light(root,base,[.94,.27,.76],0);
 const g=new T.Group();root.add(g);
 const adenosine=mesh(g,ball,look.body);adenosine.scale.set(.19,.15,.15);adenosine.position.x=-.3;
 const link=mesh(g,rod,look.body);link.rotation.z=Math.PI/2;link.scale.set(.026,.7,.026);link.position.x=.04;
 const beads=[0,1,2].map(i=>{const o=mesh(g,ball,look.body);o.scale.setScalar(.092);o.position.x=-.02+.2*i;return o});
 const halo=mesh(g,ball,look.halo,6);halo.scale.set(.66,.42,.42);
 return {g,set(join,scale,t){
   beads[2].position.set(mix(.95,.38,join),mix(.5,0,join),mix(.3,0,join));
   link.scale.y=mix(.5,.7,join);link.position.x=mix(-.06,.04,join);
   // Um clarão breve marca a formação da ligação.
   const flash=Math.sin(Math.PI*S(.72,1,join));
   look.u.charge.value=.25+.6*S(.8,1,join)+.5*flash;
   g.visible=scale>.01;g.scale.setScalar(Math.max(.001,scale*(1+.12*flash)));
   g.rotation.set(.2*Math.sin(t*.9),.35*Math.sin(t*.7),.16*Math.cos(t*.8));
 }};
}
