import * as T from '../vendor/three.module.min.js';
export {T};
export const clamp = (v,a=0,b=1)=>Math.min(b,Math.max(a,v));
export function S(a,b,x){const f=clamp((x-a)/(b-a));return f*f*(3-2*f)}
export const mix=(a,b,t)=>a+(b-a)*t;
export const V=(...args)=>new T.Vector3(...args);
export function rng(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
export const uniform=value=>({value});
export const vertex=`
varying vec3 p,n,v;
varying vec2 tex;
void main(){
  p=position;tex=uv;
  vec4 localPosition=vec4(position,1.);
  #ifdef USE_INSTANCING
    localPosition=instanceMatrix*localPosition;
  #endif
  vec4 mv=modelViewMatrix*localPosition;
  n=normalMatrix*normal;
  #ifdef USE_INSTANCING
    n=normalMatrix*mat3(instanceMatrix)*normal;
  #endif
  v=-mv.xyz;
  gl_Position=projectionMatrix*mv;
}`;
export const common=`
uniform float t,low,aspect;
uniform vec2 res;
varying vec3 p,n,v;
varying vec2 tex;
float sq(float x){return x*x;}
float bell(float x,float w){return exp(-sq(x/w));}
float sat(float x){return clamp(x,0.,1.);}
float hash(vec2 p){ vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
vec2 screenUV(){return gl_FragCoord.xy/res;}
vec3 grain(vec3 c){return c+(hash(gl_FragCoord.xy)-.5)*.016;}
`;
export function shader(u,frag,opts={}){
  return new T.ShaderMaterial({uniforms:u,vertexShader:vertex,fragmentShader:common+frag,...opts});
}
export function mesh(parent,geo,mat,order=0){
  const obj=new T.Mesh(geo,mat);obj.renderOrder=order;parent.add(obj);return obj;
}
export function plane(parent,u,frag,order=-100,alpha=false){
  const m=mesh(parent,new T.PlaneGeometry(2,2),shader(u,frag,{
    vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    transparent:alpha,depthWrite:false,depthTest:false}),order);
  m.frustumCulled=false;return m;
}
// Partículas em coordenadas espaciais. Cada fase depende apenas do tempo do filme.
export function dust(parent,u,count,range,inside=false){
  const rand=rng(8271);
  const g=new T.BufferGeometry(), points=[],seeds=[];
  for(let i=0;i<count;i++){
    points.push((rand()-.5)*range*1.7,(rand()-.5)*range,(rand()-.65)*range);
    seeds.push(rand(),rand(),rand());
  }
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.setAttribute('seed',new T.Float32BufferAttribute(seeds,3));
  const m=new T.ShaderMaterial({uniforms:{...u,span:uniform(range),micro:uniform(+inside)},transparent:true,
    depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
    uniform float t,span,micro,eyeD;
    uniform vec2 res;
    attribute vec3 seed;
    varying vec3 color;varying float blur;
    void main(){
      vec3 q=position;
      q.x+=sin(t*.53+seed.y*19.)*(.14+.24*micro);
      q.z+=micro*.69*sin(t*.39+seed.x*24.);
      q.y=mod(q.y+span*.5+t*(.018+.044*seed.x+micro*(.045+.12*seed.z)),span)-span*.5;
      vec4 mv=modelViewMatrix*vec4(q,1.);
      gl_Position=projectionMatrix*mv;
      float d=max(.02,-mv.z);
      blur=smoothstep(.25,3.0,abs(d-eyeD));
      float size=(.6+pow(seed.z,6.)*3.+blur*blur*10.*seed.y)*(1.+micro*.6);
      gl_PointSize=clamp(size*res.y/740.*clamp(5./d,.65,2.),1.,64.);
      color=vec3(1.,.6,.28)*(.18+.59*seed.y)*(1.-.84*blur)*smoothstep(.05,.8,d);
    }`,
    fragmentShader:`varying vec3 color;varying float blur;void main(){float d=length(gl_PointCoord-.5)*2.;
      float a=(1.-smoothstep(.25,1.,d))*(.65+.35*cos(d*6.28));
      gl_FragColor=vec4(color,a);}`});
  const obj=new T.Points(g,m);obj.frustumCulled=false;obj.renderOrder=8;parent.add(obj);
  return low=>g.setDrawRange(0,low?Math.round(count*.32):count);
}
