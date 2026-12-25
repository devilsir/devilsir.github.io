import {motor} from './gl.mjs'
import {rede} from './minerais.mjs'
import {obra,sorte} from './pintura.mjs'

// O corte de um afresco: película de pigmento presa na cal, intonaco de areia
// fina e arriccio de areia grossa. O desenho é ilustrativo e feito uma só vez.
export const LARG=720,ALTO=410,K=2
const fonte=`
precision highp float;
uniform vec2 tam;
vec2 h2(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ruido(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+1.),f.x),f.y);
}
float fb(vec2 p){
  p=mat2(.857,.515,-.515,.857)*p;
  return ruido(p)*.5+ruido(mat2(.62,.785,-.785,.62)*p*1.93+3.7)*.31+ruido(mat2(.951,-.309,.309,.951)*p*3.7+9.1)*.19;
}
vec3 celula(vec2 p){
  vec2 g=floor(p),f=p-g;float a=9.,b=9.,id=0.;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
    vec2 o=vec2(float(i),float(j)),s=o+.5+.86*(h2(g+o)-.5)-f;
    float d=dot(s,s);
    if(d<a){b=a;a=d;id=h1(g+o+.7);}else if(d<b)b=d;
  }
  return vec3(sqrt(a),sqrt(b),id);
}
float face(float x){return 94.+2.6*sin(x/35.)+1.4*sin(x/11.);}
// x: altura do grão acima do poro. y: sorteio do grão. z: camada.
vec3 pedra(vec2 P){
  vec2 q=P+vec2(5.*sin(P.y/19.+P.x/26.)+2.*sin(P.x/5.-P.y/9.),4.*sin(P.x/22.-P.y/29.)+2.*cos(P.x/9.+P.y/6.));
  float divisa=212.+9.*sin(P.x/61.)+5.*sin(P.x/23.+2.),cam=step(divisa,P.y),t=mix(29.,61.,cam);
  vec3 c=celula(q/t+cam*17.);
  float poro=mix(1.1,2.2,cam)+1.9*(ruido(P/33.+cam*9.)-.25);
  float h=(c.y-c.x)*t*.5-poro;
  h=min(h,abs(P.y-divisa)*.85-.5);
  h=min(h,P.y-face(P.x));
  return vec3(h,c.z,cam);
}
// A cal une os grãos e deixa canais abertos entre eles.
float cal(vec2 P,float h){return min((fb(P/17.+4.)-.47)*21.+h*1.1,P.y-face(P.x)-1.);}
float domo(vec2 P){
  float h=pedra(P).x;
  if(h<=0.)return min(2.4,max(0.,cal(P,h))*.8)+.9*fb(P/2.3);
  return 2.4+9.*(1.-exp(-h/6.5))+2.1*fb(P/8.);
}
void main(){
  vec2 P=vec2(gl_FragCoord.x,tam.y-gl_FragCoord.y)/tam*vec2(720.,410.);
  vec3 g=pedra(P);
  float liga=cal(P,g.x),alfa=max(smoothstep(-.1,.6,g.x),smoothstep(0.,1.1,liga));
  if(alfa<=0.){gl_FragColor=vec4(0.);return;}
  float id=g.y,quartzo=0.;
  vec3 cor=vec3(.88,.80,.65);
  if(id>.44)cor=vec3(.80,.62,.41);
  if(id>.60)cor=vec3(.70,.40,.27);
  if(id>.72){cor=vec3(.66,.71,.70);quartzo=1.;}
  if(id>.91){cor=vec3(.33,.30,.31);quartzo=.4;}
  cor=mix(cor,vec3(.90,.82,.67),.36*(1.-g.z));
  cor*=.80+.38*fb(P/6.+id*50.);
  cor*=1.+(1.-quartzo)*.10*sin((P.y+9.*ruido(P/21.))*.8+id*40.+P.x*.12);
  cor*=1.-.3*smoothstep(.70,.82,fb(P/1.9+id*30.));
  cor=mix(vec3(.80,.72,.58)*(.62+.6*fb(P/2.1)),cor,smoothstep(-.2,.7,g.x));
  float fundura=P.y-face(P.x),tinta=1.-smoothstep(5.5,8.5,fundura+3.*ruido(P/5.));
  vec3 azul=mix(vec3(.05,.22,.62),vec3(.10,.56,.66),ruido(P/vec2(26.,4.)));
  azul*=.75+.6*ruido(P/1.6);
  cor=mix(cor,azul,tinta*.94);
  float e=.8;
  vec2 d=vec2(domo(P+vec2(e,0.))-domo(P-vec2(e,0.)),domo(P+vec2(0.,e))-domo(P-vec2(0.,e)))/(2.*e);
  vec3 n=normalize(vec3(-d*.95,1.)),l=normalize(vec3(-.46,-.70,.55));
  float lam=max(dot(n,l),0.);
  vec3 luz=cor*(vec3(.24,.29,.34)+vec3(1.22,1.06,.84)*lam)*mix(.46,1.,smoothstep(-2.5,7.,g.x));
  luz+=vec3(.02,.24,.27)*exp(-max(max(g.x,liga),0.)/1.7)*.5;
  luz+=vec3(1.,.96,.86)*pow(max(dot(n,normalize(l+vec3(0.,0.,1.))),0.),34.)*(.08+.34*quartzo);
  luz*=mix(1.05,.55,smoothstep(130.,410.,P.y));
  gl_FragColor=vec4(luz*alfa,alfa);
}`

let base
export function parede(){
  if(base)return base
  const nova=(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a}
  const pedra=nova(LARG*K,ALTO*K),m=motor()
  let feito=false
  if(m)try{
    m.pintar(m.programa(fonte),pedra.getContext('2d'),pedra.width,pedra.height,{tam:[pedra.width,pedra.height]})
    feito=true
  }catch(e){console.warn(e)}
  if(!feito){
    const menor=nova(LARG,ALTO)
    rede(menor.getContext('2d'),LARG,ALTO)
    pedra.getContext('2d').drawImage(menor,0,0,pedra.width,pedra.height)
  }
  const amostra=nova(LARG,ALTO),ac=amostra.getContext('2d',{willReadFrequently:true})
  ac.drawImage(pedra,0,0,LARG,ALTO)
  const dados=ac.getImageData(0,0,LARG,ALTO).data
  const tela=nova(LARG*K,ALTO*K),c=tela.getContext('2d'),rand=sorte(12342)
  c.scale(K,K)
  // A face pintada vista de raspão, comprimida ao longe.
  if(obra.naturalWidth)for(let y=52;y<98;y+=.5){
    const t=(y-52)/46
    c.drawImage(obra,790+60*t,430+150*t**1.7,900-120*t,2.4,0,y,LARG,.75)
  }
  const bruma=c.createLinearGradient(0,51,0,98)
  bruma.addColorStop(0,'#e69a5fd0');bruma.addColorStop(.3,'#b7675a5c');bruma.addColorStop(.75,'#0a1c3a12');bruma.addColorStop(1,'#04102a70')
  c.fillStyle=bruma;c.fillRect(0,52,LARG,46)
  c.fillStyle='#fff0c06e'
  for(let i=0;i<170;i++){
    const y=54+rand()*36,x=LARG*.72+(rand()-.5)*(60+(y-50)*5)
    c.fillRect(x,y,2+rand()*9*(y-46)/40,.5+rand()*.7)
  }
  c.save()
  c.shadowColor='#0a0608e0';c.shadowBlur=7*K;c.shadowOffsetY=2*K
  c.drawImage(pedra,0,0,LARG,ALTO)
  c.restore()
  return base={tela,solido:(x,y)=>dados[(y*LARG+x)*4+3]}
}