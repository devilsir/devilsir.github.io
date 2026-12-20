// Os quadros vivos, pintados na placa de vídeo. Nenhum deles é dado nem modelo: são o
// cenário de cada sala. Cordas de luz (Partitura), véus que se trançam (Dança), calor que
// se dissolve no frio (Testemunhas), e o veludo e os fachos do foyer.
// R: tamanho; T: tempo; P: abertura da cortina; E: energia (a cena pulsa junto);
// M: o ponteiro (x, y, força). As cordas tremem, a seda se afasta, o calor segue a mão.

const BASE = `precision highp float;
uniform vec2 R;uniform float T,P,E;uniform vec3 M;
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ru(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
vec3 filme(vec3 c){c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}
// uma faixa de seda: quanto a cobre (x) e quanto brilha (y)
vec2 seda(vec2 q,float eixo,float l,float s){
 float a=(q.y-eixo)/l+.1*sin(q.x*3.+T*.4+s),b=abs(a),d=smoothstep(.5,.485,b);
 float o=ru(vec2(q.x*1.6+s,a*2.+T*.12))*5.;
 float g=.5+.5*sin(a*17.+q.x*2.6+o+T*.35),n=.5+.5*sin(a*47.-q.x*4.+o*2.);
 float z=.05+.62*g*g*g+.16*g*n+1.25*exp(-max(0.,.5-b)*26.);
 return vec2(d,d*z*.42/(l+.3)+.016/(max(0.,b-.5)*l+.05)*(1.-d));}
float grao(){return (h2(gl_FragCoord.xy+fract(T)*61.)-.5)*.028;}
`;
const CENTRO = "vec2 uv=gl_FragCoord.xy/R;vec2 p=(2.*gl_FragCoord.xy-R)/min(R.x,R.y);";
const fim = (exposicao) => `vec2 v=uv-.5;c*=${exposicao.toFixed(2)}*(1.-1.1*dot(v,v));gl_FragColor=vec4(filme(c)+grao(),1.);}`;

export const CORDAS = {
  instante: 21.4,
  fonte: `${BASE}
float corda(float x,float k){float s=smoothstep(-2.,1.9,x);
 return k*mix(.03,.19,s)-.16+.2*sin(x*.95+.5)+sin(x*(3.+k*.4)-T*(.9+.14*k)+k*2.)*.04*(.45+E)*(.25+s)
  +M.z*.085*exp(-pow((x-M.x)*2.4,2.))*sin(T*13.-abs(x-M.x)*11.+k*.7);}
void main(){${CENTRO}
 float nev=fbm(p*1.5+vec2(T*.035,-T*.02));
 vec2 sol=vec2(.42,.2);vec2 d=p-sol;float r=length(d);
 vec3 c=vec3(.022,.008,.004);
 c+=vec3(1.,.34,.07)*exp(-r*1.55)*(.35+1.05*nev)*(.8+.35*E);
 c+=vec3(1.,.7,.3)*exp(-r*r*16.)*.75;
 float an=atan(d.y,d.x);
 c+=vec3(1.,.55,.18)*ru(vec2(an*4.+20.,T*.09))*ru(vec2(an*10.+9.,-T*.06))*exp(-r*.95)*.5;
 for(int i=0;i<11;i++){float f=float(i);vec2 o=vec2(h1(f+.3)*4.4-2.2+.1*sin(T*.1+f),h1(f+9.1)*2.8-1.4+.08*sin(T*.13+f*2.));
  float q=.05+.14*h1(f+4.7);float l=length(p-o);
  c+=vec3(1.,.46,.13)*smoothstep(q,q-.018,l)*(.35+.65*smoothstep(q*.5,q,l))*.075;}
 for(int i=0;i<5;i++){float k=float(i)-2.;float l=abs(p.y-corda(p.x,k));
  float s=.22+.78*smoothstep(-1.8,1.2,p.x);
  c+=vec3(1.,.66,.28)*(.0042/(l+.0028))*s*(.7+.6*E);}
 for(int i=0;i<9;i++){float f=float(i);float k=mod(f*2.,5.)-2.;
  float x=mod(h1(f+2.)*4.4+T*(.1+.07*h1(f+7.)),4.4)-2.2;
  float l=length((p-vec2(x,corda(x,k)))*vec2(1.,1.2));
  c+=vec3(1.,.82,.52)*.0021/(l*l+.0009);
  float a=fract(T*.22+h1(f+5.));
  c+=vec3(1.,.5,.18)*smoothstep(.014,0.,abs(l-a*.34))*(1.-a)*(1.-a)*.4;}
 ${fim(0.42)}`,
};

export const VEUS = {
  instante: 14.2,
  fonte: `${BASE}
void main(){${CENTRO}
 float nev=fbm(p*1.3+vec2(-T*.03,T*.015));
 vec3 c=vec3(.016,.004,.022)+vec3(.3,.03,.22)*exp(-length(p*vec2(.75,1.))*1.35)*(.2+nev)*(.9+.5*E);
 float lua=length(p-vec2(.0,.16));
 c+=mix(vec3(.9,.14,.34),vec3(.36,.5,.9),smoothstep(-.35,.35,p.x))*(smoothstep(.62,.6,lua)*.2+smoothstep(.035,0.,abs(lua-.61))*.1)*(.6+nev);
 float g=R.y>R.x?1.12:.1;vec2 dm=p-M.xy;vec2 q=mat2(cos(g),-sin(g),sin(g),cos(g))*(p-M.z*dm*.75*exp(-dot(dm,dm)*3.2));
 for(int f=0;f<2;f++){float s=float(f)*3.14159;
  float gira=sin(q.x*1.25-T*.26+s*1.3);
  vec2 z=seda(q,.37*sin(q.x*1.45+T*.2+s)+.03*sin(q.x*4.1-T*.5+s),.07+.52*gira*gira,s);
  c*=1.-.35*z.x;
  c+=(f==0?vec3(1.,.11,.27):vec3(.74,.8,1.))*z.y*(.85+.7*E);}
 ${fim(0.58)}`,
};

export const CALOR = {
  instante: 33.,
  fonte: `${BASE}
void main(){${CENTRO}
 vec2 w=p*.95;
 vec2 q=vec2(fbm(w+vec2(0.,T*.045)),fbm(w+vec2(5.2,1.3-T*.03)));
 vec2 r=vec2(fbm(w+2.3*q+vec2(1.7,9.2)+T*.035),fbm(w+2.3*q+vec2(8.3,2.8)-T*.028));
 float f=fbm(w+2.6*r);
 float m=p.x*.62-p.y*.12+(f-.5)*2.6+(r.x-.5)*.9+.28-M.z*1.25*exp(-dot(p-M.xy,p-M.xy)*5.);
 float quente=smoothstep(.42,-.5,m);
 vec3 frio=vec3(.003,.014,.026)+vec3(.05,.34,.52)*f*f*f*4.2;
 frio+=vec3(.5,.86,1.)*pow(clamp(1.-abs(2.*r.y-1.),0.,1.),9.)*.34;
 vec3 calor=vec3(.05,.006,.003)+mix(vec3(.75,.1,.02),vec3(1.,.52,.14),f*1.2)*f*f*3.4*(1.+.6*E);
 vec3 c=mix(frio,calor,quente);
 c+=vec3(1.,.62,.3)*exp(-abs(m)*9.)*f*.7*(1.+E);
 c*=.5+.75*smoothstep(0.,.5,q.y);
 ${fim(0.42)}`,
};

export const ENCONTRO = {
  instante: 9.6,
  fonte: `${BASE}
void main(){${CENTRO}
 float nev=fbm(p*1.4+vec2(T*.03,0.));
 vec3 c=vec3(.016,.006,.012)+vec3(.2,.05,.05)*exp(-length(p)*1.5)*(.2+nev);
 vec2 dm=p-M.xy;p-=M.z*dm*.6*exp(-dot(dm,dm)*4.);
 float ab=smoothstep(0.,1.9,abs(p.x));
 for(int f=0;f<3;f++){float s=float(f)*2.0944;
  float gira=sin(p.x*1.3-T*.2+s);
  vec2 z=seda(p,(.03+.55*ab)*sin(p.x*1.6+T*.2+s),.02+ab*(.07+.4*gira*gira),s);
  c*=1.-.35*z.x;
  c+=(f==0?vec3(1.,.5,.12):f==1?vec3(1.,.13,.3):vec3(.2,.62,1.))*z.y*.95;}
 c+=vec3(1.,.8,.55)*(.006/(dot(p,p)+.006))*.9;
 c+=vec3(1.,.75,.5)*.0035/(abs(p.y)+.006)*exp(-abs(p.x)*1.6);
 ${fim(0.55)}`,
};

/** A parede do foyer: três refletores cortando a fumaça. No celular, um só. */
export const FACHOS = {
  instante: 12.,
  fonte: `${BASE}
float facho(vec2 p,float x0,float x1,float ab){
 vec2 o=vec2(x0,R.y/min(R.x,R.y)+.5);vec2 d=p-o;float y=-d.y;
 float c=x0+(x1-x0)*y/2.;float l=abs(p.x-c)/(.012+ab*y);
 return exp(-l*l*1.7)*step(0.,y)/(.7+.5*y);}
void main(){${CENTRO}
 float f1=fbm(p*vec2(1.3,1.)+vec2(T*.05,-T*.03)),f2=fbm(p*2.6+vec2(-T*.07,T*.02)+f1*1.4);
 float nev=.3+1.25*f1*f2*2.1;
 float w=R.x/min(R.x,R.y);
 vec3 c=vec3(.022,.006,.011)+vec3(.2,.02,.05)*exp(-length(p*vec2(.55,1.)-vec2(0.,.1))*1.5)*(.4+f1);
 c+=vec3(1.,.74,.42)*M.z*exp(-dot(p-M.xy,p-M.xy)*7.)*nev*.42;
 float b=.03*sin(T*.17);
 if(R.x>R.y*.9){
  c+=vec3(1.,.5,.14)*facho(p,-w*.36,-w*.6+b,.17)*nev*.62;
  c+=vec3(1.,.2,.38)*facho(p,0.,b*.6,.16)*nev*.5;
  c+=vec3(.24,.66,1.)*facho(p,w*.36,w*.6-b,.17)*nev*.52;
 }else c+=vec3(1.,.48,.16)*facho(p,-.5,.25+b,.3)*nev*.6;
 ${fim(0.42)}`,
};

/** Veludo: pregas com volume, brilho rasante, barra de ouro e laço. Fundo transparente. */
export const VELUDO = {
  instante: 3.,
  fonte: `${BASE}
vec3 pano(float f,float y,float luz){
 float h=sin(f)+.34*sin(f*2.31+1.7+y*1.3);
 float dh=cos(f)+.34*2.31*cos(f*2.31+1.7+y*1.3);
 float nx=-dh*.95,nz=1./sqrt(1.+nx*nx);nx*=nz;
 float lam=max(0.,nx*.62+nz*.6);
 vec3 c=vec3(.36,.008,.03)*(.05+1.35*lam*lam);
 c+=vec3(.95,.12,.17)*pow(1.-nz,3.)*lam*1.1;
 c*=mix(.16,1.,smoothstep(-1.25,.85,h));
 return c*luz*(.86+.28*ru(vec2(f*9.,y*70.)));}
void main(){vec2 uv=gl_FragCoord.xy/R;float asp=R.x/R.y,y=uv.y;
 float x=min(uv.x,1.-uv.x)*asp;float lado=uv.x<.5?0.:7.;
 float laco=.4;
 float junta=1.-.56*exp(-pow(abs(y-laco)*(y>laco?2.5:1.35),1.6));
 float w=mix(asp*.5+.012,min(.2,asp*.118),P)*mix(1.,junta,smoothstep(.35,1.,P));
 w+=P*(1.-P)*.16*sin(y*5.-P*6.+lado)+.0022*sin(y*9.+T*.6+lado);
 float u=x/max(w,.001);
 float f=u*(asp>1.?9.:5.)*6.2832+lado+.8*sin(y*3.1+u*4.+lado)+.25*sin(y*7.+T*.35);
 vec2 m=vec2((uv.x-.5)*asp,y-.6);
 float spot=mix(1.6*exp(-dot(m,m)*4.2)+.1,.28+.85*smoothstep(.1,1.,u)*smoothstep(.0,.45,y),smoothstep(.1,.9,P));
 vec3 c=pano(f,y,spot);
 float borda=smoothstep(1.-.0062/w,1.-.0046/w,u);
 c=mix(c,vec3(.62,.34,.08)*(.6+.4*sin(y*R.y*.9))*spot*1.2,borda*.85);
 float yl=laco+.018*sin(u*3.1416);
 float fita=smoothstep(.0085,.006,abs(y-yl))*smoothstep(.82,1.,P);
 c=mix(c,vec3(.9,.52,.15)*(.3+.9*pow(.5+.5*cos(f),2.))*(.3+spot),fita);
 float a=1.-smoothstep(1.-.002/w,1.+.001/w,u);
 c*=mix(1.,.3,smoothstep(.72,.98,y));
 float alto=(asp>1.?.072:.055),yt=1.-alto;
 if(y>yt){float g=(y-yt)/alto;c=pano(uv.x*asp*62.+.5*sin(uv.x*asp*9.),y,.55*(1.-g*.75));
  c=mix(c,vec3(.7,.4,.11)*.6*(.6+.4*sin(uv.x*R.x*1.4)),smoothstep(.1,.06,g));a=1.;}
 else{float s=.62*smoothstep(yt-.1,yt,y);c*=1.-s;a=a+s*(1.-a);if(u>1.)c=vec3(0.);}
 gl_FragColor=vec4(clamp(filme(c)+grao(),0.,1.)*a,a);
 if(u>1.&&y<=yt)gl_FragColor=vec4(0.,0.,0.,a);}`,
};

export const QUADRO_DA_ROTA = { partitura: CORDAS, danca: VEUS, teatro: CALOR, epilogo: ENCONTRO };
