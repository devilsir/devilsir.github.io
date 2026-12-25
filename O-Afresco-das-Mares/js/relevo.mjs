import {motor} from './gl.mjs'
import {obra,graos,temObra} from './pintura.mjs'

// Mapa de altura do veio. Cada grão é um pequeno bloco facetado, para que a
// sombra dependa da posição da luz em vez de vir pintada na imagem.
// R e G: inclinação. B: altura. A: fração de sal em que o ponto aparece.
const D=4,X=990,Y=460,LW=250,LH=260
function mapaDeSal(){
  const w=LW*D,h=LH*D
  const altura=new Float32Array(w*h),inicio=new Float32Array(w*h).fill(1)
  for(const [x,y,r,n,t] of graos()){
    const cx=(x-X)*D,cy=(y-Y)*D,R=Math.max(.8,r*1.2*D),giro=n*11
    const co=Math.cos(giro),se=Math.sin(giro),largura=.7+.5*((n*37)%1)
    const pico=Math.max(r,.12)*(1.15+((n*91)%1)*.8),tx=((n*53)%1-.5)*.7,ty=((n*29)%1-.5)*.7
    const L=Math.ceil(R*1.5)
    for(let j=Math.max(0,Math.floor(cy-L));j<=Math.min(h-1,cy+L);j++){
      for(let i=Math.max(0,Math.floor(cx-L));i<=Math.min(w-1,cx+L);i++){
        const dx=i-cx,dy=j-cy
        const u=(dx*co+dy*se)/R,v=(dy*co-dx*se)/(R*largura)
        const m=Math.max(Math.abs(u),Math.abs(v))
        if(m>=1)continue
        const rel=Math.min(1,(1-m)*2.4),z=pico*rel*(1+u*tx+v*ty),k=j*w+i
        if(z>altura[k])altura[k]=z
        const nasce=t+.16*(1-rel)
        if(nasce<inicio[k])inicio[k]=nasce
      }
    }
  }
  const b=new Uint8Array(w*h*4)
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const k=j*w+i
    const sx=(altura[j*w+Math.min(w-1,i+1)]-altura[j*w+Math.max(0,i-1)])*D/2
    const sy=(altura[Math.min(h-1,j+1)*w+i]-altura[Math.max(0,j-1)*w+i])*D/2
    const n=1/Math.hypot(sx,sy,1)
    b[k*4]=127.5-sx*n*127;b[k*4+1]=127.5-sy*n*127
    b[k*4+2]=Math.min(255,altura[k]/6*255);b[k*4+3]=inicio[k]*255
  }
  return [b,w,h]
}

const fonte=`
precision highp float;
uniform sampler2D obra,sal;
uniform vec2 tam,alvo;
uniform vec4 quadro,lente,vela;
uniform float corte,elev,ang,frac,molhado;
const vec2 T=vec2(1859.,846.);
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ruido(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+1.),f.x),f.y);
}
float brilho(vec2 P){return dot(texture2D(obra,P/T).rgb,vec3(.3,.59,.11));}
// Ondulação da colher do pedreiro, grão da areia e trama fina do reboco.
float reboco(vec2 P){return ruido(P/41.)*3.4+ruido(P/12.+7.)*.7+ruido(P*.55)*.24;}
vec4 grao(vec2 P){
  vec2 q=(P-vec2(990.,460.))/vec2(250.,260.);
  if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return vec4(.5,.5,0.,1.);
  return texture2D(sal,q);
}
float nasceu(vec4 t){return frac<=0.?0.:smoothstep(t.a-.02,t.a+.05,frac*1.08);}
float altura(vec2 P){vec4 t=grao(P);return t.b*6.*nasceu(t);}
void main(){
  vec2 p=vec2(gl_FragCoord.x,tam.y-gl_FragCoord.y),q=p;
  float z=1.,d=9.;
  if(lente.z>0.){
    d=length(p-lente.xy)/lente.z;
    // O vidro curva a imagem perto do aro.
    if(d<1.){z=lente.w;q=alvo+(p-lente.xy)/z*(1.+.2*pow(d,7.));}
  }
  vec2 P=(q-quadro.xy)/quadro.zw*T;
  float s=T.x/quadro.z/z;
  float e=corte<0.?elev:(p.x<corte?1.:0.),r=1.-e;
  vec3 L=vec3(cos(ang),sin(ang),mix(.27,3.2,e*e));
  float chama=0.;
  if(vela.w>0.){
    vec2 v=vela.xy-P;float dv=length(v);
    L=vec3(v/max(dv,1.),max(.24,vela.z/max(dv,1.)));
    chama=vela.w/(1.+dv*dv/(vela.z*vela.z*7.));
  }
  vec3 cor=texture2D(obra,P/T).rgb;
  float perto=smoothstep(.62,.22,s);
  if(perto>0.)cor*=1.+perto*(.2*(ruido(P*2.4)-.5)+.14*(ruido(P*5.7)-.5));
  float a=max(s,1.1);
  vec2 ex=vec2(a,0.),ey=vec2(0.,a);
  float b0=brilho(P),m0=reboco(P);
  vec2 incl=vec2(brilho(P+ex)-b0,brilho(P+ey)-b0)/a*1.24;
  incl+=vec2(reboco(P+ex)-m0,reboco(P+ey)-m0)/a*.72;
  float rel=clamp(1.-dot(incl,L.xy)/L.z,.1,2.5);

  vec4 t=grao(P);
  float cristal=smoothstep(.0,.045,t.b)*nasceu(t),h0=t.b*6.*nasceu(t),sombra=0.;
  if(frac>0.&&P.x>955.&&P.x<1275.&&P.y>425.&&P.y<755.){
    for(int i=1;i<=16;i++){
      float k=float(i)*(.4+.06*float(i));
      sombra=max(sombra,smoothstep(0.,1.5,altura(P+L.xy*k)-h0-k*L.z*1.25));
    }
  }
  vec3 amb=mix(vec3(.55),vec3(.27,.30,.45),r),dir=mix(vec3(.45),vec3(1.,.82,.54),r);
  if(vela.w>0.){amb=vec3(.80,.77,.80);dir=vec3(.86,.60,.33)*chama;}
  else{
    float foco=mix(1.,.86+.62*dot(L.xy,(P/T-.5)*vec2(1.,.62)),r);
    amb*=mix(1.,foco,.5);dir*=foco;
  }
  vec3 luz=cor*(amb+dir*rel*(1.-sombra*.94));
  if(cristal>0.){
    vec3 n=vec3(t.rg*2.-1.,0.);n.z=sqrt(max(.02,1.-dot(n.xy,n.xy)));n=normalize(n);
    vec3 l=normalize(L);
    float lam=max(dot(n,l),0.);
    vec3 pedra=mix(vec3(.80,.86,.88),vec3(1.,.985,.93),smoothstep(.02,.35,t.b))*(.9+.2*ruido(P*1.7));
    vec3 sal=pedra*(mix(amb*.98,vec3(.37,.36,.40),vela.w>0.?0.:r)+dir*mix(.10+.74*lam,.24+1.35*lam,r)*(1.-.75*sombra));
    sal+=vec3(1.,.95,.82)*pow(max(dot(n,normalize(l+vec3(0.,0.,1.))),0.),42.)*.55*(1.-sombra);
    luz=mix(luz,sal,cristal);
  }
  if(molhado>0.){
    luz*=mix(vec3(1.),vec3(.66,.76,.84),molhado*(1.-.5*cristal));
    float onda=ruido(P/vec2(90.,26.)+vec2(molhado*9.,0.));
    luz+=vec3(.55,.8,.86)*smoothstep(.72,.95,onda)*.16*molhado;
  }
  if(lente.z>0.){
    if(d>=1.)luz*=mix(.9,.4,smoothstep(1.,3.6,d))*(1.-.5*exp(-(d-1.)*7.));
    else{
      luz*=1.-.5*smoothstep(.84,1.,d);
      vec2 u=(p-lente.xy)/lente.z;
      luz+=vec3(1.,.95,.8)*pow(smoothstep(.5,1.,d)*max(0.,dot(normalize(u+1e-4),vec2(-.6,-.8))),3.)*.2;
    }
  }
  gl_FragColor=vec4(luz,1.);
}`

let prog,dono
// Devolve a função de pintura ou null, caso em que a cena usa o Canvas 2D.
export function relevo(){
  const m=motor()
  if(!m||!temObra())return null
  if(dono!==m){
    try{
      prog=m.programa(fonte)
      m.textura(0,obra)
      m.textura(1,...mapaDeSal())
      dono=m
    }catch(e){console.warn(e);prog=null;dono=m}
  }
  if(!prog)return null
  return (c,w,h,{quadro,lente,alvo=[0,0],corte=-1,elev=0,ang=-2.67,frac=1,molhado=0,vela}={})=>
    m.pintar(prog,c,w,h,{obra:{unidade:0},sal:{unidade:1},tam:[Math.round(w),Math.round(h)],
      quadro,lente:lente??[0,0,0,1],alvo,corte,elev,ang,frac,molhado,vela:vela??[0,0,1,0]})
}
