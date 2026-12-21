import {T,plane,mesh,shader,uniform,dust,rng} from './base.js';
// Iluminação do meio líquido, sempre no mesmo framebuffer da geometria.
export function medium(root,base,kind=0){
 const u={...base,kind:uniform(kind)};
 plane(root,u,`
 uniform float kind,product;
 void main(){
   vec2 uv=screenUV(),q=(uv-.5)*vec2(aspect,1.);
   float d=length(q-vec2(.35,.63));
   float k=q.x-q.y*.61;
   float rays=.5*noise(vec2(k*9.+.08*t,.3))+.25*noise(vec2(k*33.,t*.08));
   float m=noise(q*3.+vec2(t*.052,.0));
   float sun=exp(-d*1.73)*(.4+rays*1.28)+.25*bell(k,.42)*smoothstep(-.6,.52,q.y);
   vec3 c=vec3(.061,.008,.023)+vec3(.40,.009,.052)*(.21+m*.37+.24*cos(q.x*4.))*bell(q.y,.72);
   c+=vec3(.71,.19,.032)*sun+vec3(.53,.45,.17)*pow(max(sun-.53,0.),1.8);
   c+=vec3(.13,.004,.035)*noise(q*6.+t*.04);
   c*=1.-.54*smoothstep(.14,1.1,length(q));
   if(kind==1.)c=c*.42+vec3(.011,.026,.066);
   if(kind==2.)c*=vec3(1.32,1.05,.82);
   if(product>.5){
     float l=c.r; vec3 tint=product<1.5?vec3(1.,.50,.05):product<2.5?vec3(.50,.76,.26):product<3.5?vec3(.27,.73,.89):product<4.5?vec3(.13,.74,.62):product<5.5?vec3(.91,.67,.36):vec3(.93,.43,.18);
     c=l*tint+vec3(.013,.017,.034)+sun*vec3(.31,.25,.14);
   }
   gl_FragColor=vec4(grain(c),1.);
 }`);
 const rand=rng(939);
 const g=new T.BufferGeometry(),points=[],s=[];
 for(let i=0;i<95;i++){points.push((rand()-.5)*14,(rand()-.5)*10,-1.-rand()*6.5);s.push(rand(),rand(),rand())}
 g.setAttribute('position',new T.Float32BufferAttribute(points,3));
 g.setAttribute('seed',new T.Float32BufferAttribute(s,3));
 const lens=new T.Points(g,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`attribute vec3 seed;uniform float t,kind;uniform vec2 res;varying vec3 c;
 void main(){vec3 p=position;p.x+=sin(t*.18+seed.z*19.)*.3;
 p.y+=.6*cos(t*.25+seed.x*36.);
 vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
 gl_PointSize=clamp(res.y*seed.x*1.9/max(-mv.z,1.),1.,320.);
 c=vec3(.93,.48,.22)*(.025+seed.y*.115)*(kind==1.?.44:1.);}`,
 fragmentShader:`varying vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.;
 gl_FragColor=vec4(c,(1.-smoothstep(.56,1.,d))*(.64+.4*d));}`}));
 lens.frustumCulled=false;lens.renderOrder=-2;root.add(lens);
 const motes=dust(root,u,2400,9,true);
 return low=>{g.setDrawRange(0,low?32:95);motes(low)};
}
