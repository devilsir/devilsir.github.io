/* Shaders do Café Lab. O vidro é traçado de verdade: cada raio refrata nas paredes, atravessa o líquido,
   perde cor pela lei de Beer-Lambert e só então encontra a mesa. A mesma conta, feita a partir do sol, desenha a mancha de luz. */
window.Shaders = (function () {
  'use strict';

  const TOPO = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
`;

  const TOM = `vec3 tom(vec3 x){ vec3 a=x*(x*2.51+.03), b=x*(x*2.43+.59)+.14; return clamp(a/b,0.,1.); }
`;

  /* ---------- Vidros: sólidos de revolução com perfil guardado em textura ---------- */
  const VIDRO = `
#define NV 4
uniform sampler2D uPerf;
uniform int uNV;
uniform vec4 uVP[NV];  // x, y da base, z, perfil
uniform vec4 uVD[NV];  // altura, fundo, alcance do perfil, nível do líquido
uniform vec4 uVC[NV];  // absorção r,g,b por dm; ondulação
uniform vec4 uVE[NV];  // altura do açúcar, caneluras, giro, hora
const float E = 2e-4;
float gErro=0.;  // quanto a última busca de parede ainda andava: grande quer dizer que o raio passou por fora

/* Raiz de a·t² + 2b·t + c sem perder precisão quando a é quase zero (raio paralelo à parede, comum na vista de cima). */
float raiz(float a, float b, float c, float q, float lado){ float s=sqrt(max(q,0.)), w=b>0.?-b-s:-b+s; if(abs(w)<1e-7) w=1e-7; if(abs(a)<1e-7) a=1e-7; return (lado>0.)==(b>0.)?c/w:w/a; }

vec4 perfil(float y, float tp, float hm){ return textureLod(uPerf, vec2(clamp(y/hm,0.,1.)*(255./256.)+.5/256., (tp+.5)/8.), 0.); }

/* Encontra a parede aproximando o perfil por cones tangentes: exato em cilindros e cones, rápido no resto. */
float parede(vec3 o, vec3 d, float tp, float hm, bool dentro, float lado, float y, out vec2 rr){
  /* A inclinação do cone é limitada para ele nunca ficar mais aberto que o raio: o ponto encontrado é o mesmo, e a busca não foge. */
  float A=dot(d.xz,d.xz), B=dot(o.xz,d.xz), C=dot(o.xz,o.xz), t=-1., q=0., lim=.88*sqrt(A)/max(abs(d.y),1e-4), k;
  for(int i=0;i<4;i++){
    y=clamp(y,0.,hm);
    vec4 p=perfil(y,tp,hm); gErro=y; rr=dentro?p.zw:p.xy; k=clamp(rr.y,-lim,lim);
    float P=rr.x+k*(o.y-y), Q=k*d.y, a=A-Q*Q, b=B-P*Q, c=C-P*P;
    q=b*b-a*c; t=raiz(a,b,c,q,lado); y=o.y+d.y*t;
  }
  gErro=abs(y-gErro); return q<0.?-1.:t;
}

/* Entrada no vidro vindo de fora. tipo: 1 parede, 2 boca aberta, 3 borda. */
float entra(int k, vec3 o, vec3 d, out int tipo){
  vec4 P=uVP[k], D=uVD[k]; o-=P.xyz; tipo=0; float t=1e9; vec2 rr;
  float ap=-dot(o.xz,d.xz)/max(dot(d.xz,d.xz),1e-6);
  float r2=dot(o.xz+d.xz*ap,o.xz+d.xz*ap); if(r2>.36) return 1e9;
  float rm=perfil(D.x*.4,P.w,D.z).x, y=o.y+d.y*(ap-sqrt(max(rm*rm-r2,0.)/max(dot(d.xz,d.xz),1e-6)));  // começa onde o raio encosta num cilindro do mesmo porte
  float tl=parede(o,d,P.w,D.z,false,-1.,clamp(y,.03,D.x),rr); y=o.y+d.y*tl;
  if(tl>E && y>=0. && y<=D.x && gErro<.035){ t=tl; tipo=1; }
  if(d.y<-1e-4 && o.y>D.x){
    float tp=(D.x-o.y)/d.y; vec2 q=o.xz+d.xz*tp; vec4 p=perfil(D.x,P.w,D.z); float r=length(q);
    if(tp<t && r<p.x){ t=tp; tipo=r<p.z?2:3; }
  }
  return t;
}

/* O raio passa perto deste vidro, dentro da altura dele? Descarta barato quem vai errar, sem procurar a parede. */
bool perto(int k, vec3 o, vec3 d){
  vec4 P=uVP[k]; o-=P.xyz; float H=uVD[k].x, A=max(dot(d.xz,d.xz),1e-6), iy=1./(abs(d.y)<1e-4?1e-4:d.y), a=-o.y*iy, b=(H-o.y)*iy, t=clamp(-dot(o.xz,d.xz)/A,min(a,b),max(a,b)); vec2 q=o.xz+d.xz*t;
  float R=perfil(clamp(o.y+d.y*t,.07,H),P.w,uVD[k].z).x+(P.w>1.5&&P.w<2.5?.05:.012); return dot(q,q)<R*R;
}
float fresnel(float c, float n1, float n2){
  float r0=(n1-n2)/(n1+n2); r0*=r0;
  if(n1>n2){ float s=n1/n2; float s2=s*s*(1.-c*c); if(s2>1.) return 1.; c=sqrt(1.-s2); }
  float m=1.-c; return r0+(1.-r0)*m*m*m*m*m;
}
`;

  /* ---------- Percurso do raio dentro do vidro; REFLEXO e SOLIDO mudam conforme quem chama ---------- */
  const PERCURSO = `
bool atravessa(int k, inout vec3 o, inout vec3 d, inout vec3 tr, inout vec3 luz, float tIn, int tipo){
  vec4 VP=uVP[k], D=uVD[k], C=uVC[k], X=uVE[k];
  float tp=VP.w, H=D.x, yb=D.y, hm=D.z, L=D.w, S=X.x; vec2 rr; vec3 n; int est;
  o=o-VP.xyz+d*tIn;
  if(tipo==2) est=2;
  else {
    if(tipo==3) n=vec3(0,1,0);
    else {
      vec4 p=perfil(o.y,tp,hm); float r=max(length(o.xz),1e-4); n=normalize(vec3(o.x/r,-p.y,o.z/r));
      if(X.y>0.){ float a=atan(o.z,o.x), f=smoothstep(.03,.16,o.y)*smoothstep(H-.27,H-.34,o.y); n=normalize(n+vec3(-o.z,0,o.x)/r*sin(a*X.y)*.25*f); }
    }
    float c=max(-dot(n,d),0.), F=fresnel(c,1.,1.5);
    REFLEXO(o+VP.xyz, reflect(d,n), tr*F)
    MARCA(o, tipo)
    tr*=1.-F; vec3 q=refract(d,n,1./1.5); if(dot(q,q)>0.) d=q; est=1;
  }
  for(int i=0;i<8;i++){
    float t=1e9, y, u; int ev=0; vec2 r1;
    if(est==1){
      u=parede(o,d,tp,hm,false,1.,o.y,rr); y=o.y+d.y*u; if(u>E&&y>=0.&&y<=H){ t=u; ev=1; r1=rr; }
      if(d.y<0.){ u=-o.y/d.y; if(u>E&&u<t){ t=u; ev=2; } }
      else { u=(H-o.y)/d.y; if(u>E&&u<t){ t=u; ev=3; } }
      u=parede(o,d,tp,hm,true,-1.,o.y+d.y*.05,rr); y=o.y+d.y*u; if(u>E&&u<t&&y>=yb&&y<=H){ t=u; ev=4; r1=rr; }
      if(d.y>0.&&o.y<yb-E){ u=(yb-o.y)/d.y; if(u<t&&length(o.xz+d.xz*u)<perfil(yb,tp,hm).z){ t=u; ev=5; } }
    } else {
      u=parede(o,d,tp,hm,true,1.,o.y,rr); y=o.y+d.y*u; if(u>E&&y>=yb&&y<=H){ t=u; ev=6; r1=rr; }
      if(d.y<0.){ u=(yb-o.y)/d.y; if(u>E&&u<t){ t=u; ev=7; } }
      else { u=(H-o.y)/d.y; if(u>E&&u<t){ t=u; ev=8; } }
      if(L>yb+1e-3){ u=(L-o.y)/d.y; if(u>E&&u<t&&(est==2)==(d.y<0.)){ t=u; ev=9; } }
      if(S>yb+1e-3){ u=(S-o.y)/d.y; if(u>E&&u<t&&d.y<0.){ t=u; ev=10; } }
    }
    if(ev==0) return true;
    COLHER(o+VP.xyz, d, t, est)
    vec3 p=o+d*t;
    if(est==3) tr*=exp(-C.rgb*t); else if(est==1) tr*=exp(-vec3(.28,.14,.21)*t);
    float n1=est==1?1.5:est==3?1.333:1., n2; int prox;
    float r=max(length(p.xz),1e-4);
    if(ev==1||ev==4||ev==6) n=normalize(vec3(p.x/r,-r1.y,p.z/r)); else n=vec3(0,1,0);
    if(ev==1&&X.y>0.){ float a=atan(p.z,p.x), f=smoothstep(.03,.16,p.y)*smoothstep(H-.27,H-.34,p.y); n=normalize(n+vec3(-p.z,0,p.x)/r*sin(a*X.y)*.25*f); }
    if(ev<=3||ev==8){ n2=1.; prox=0; }
    else if(ev<=5){
      if(p.y<S){ SOLIDO(p+VP.xyz, ev==4?n:vec3(0,-1,0), tr, p.y<L) return false; }
      prox=p.y<L?3:2; n2=prox==3?1.333:1.;
    }
    else if(ev<=7){ n2=1.5; prox=1; }
    else if(ev==10){ SOLIDO(p+VP.xyz, vec3(0,1,0), tr, est==3) return false; }
    else {
      prox=est==3?2:3; n2=prox==3?1.333:1.;
      float amp=C.w, h=X.w;
      if(amp>.0005){ float f=r*46.-h*15.; vec2 g=p.xz/r*cos(f)*exp(-r*3.2)*amp; g+=vec2(cos(p.x*31.+h*5.),sin(p.z*27.-h*6.))*amp*.18; n=normalize(vec3(-g.x,1,-g.y)); }
      if(X.z>0.){ float a=atan(p.z,p.x)+h*7.; n=normalize(n+vec3(p.x,0,p.z)*(-1.1)*X.z*exp(-r*3.)+vec3(-p.z,0,p.x)/r*sin(a*2.+r*16.)*.09*X.z); }
      float m=smoothstep(.045,0.,perfil(p.y,tp,hm).z-r); n=normalize(n-vec3(p.x,0,p.z)/r*m*.85);
    }
    if(ev==8){ o=p; est=0; break; }
    if(dot(n,d)>0.) n=-n;
    float c=max(-dot(n,d),0.), F=fresnel(c,n1,n2);
    if(F>.999){ d=reflect(d,n); o=p+d*E; if(ev==9||est!=0) continue; }
    REFLEXO(p+VP.xyz, reflect(d,n), tr*F*(ev==9?1.:ev==6||ev==4?.7:0.))
    tr*=1.-F; vec3 q=refract(d,n,n1/n2); if(dot(q,q)<.5) q=reflect(d,n); else est=prox;
    d=q; o=p+d*E;
    if(est==0) break;
    if(max(tr.r,max(tr.g,tr.b))<.003) break;
  }
  o+=VP.xyz; return true;
}
`;

  /* ---------- Luz, mesa e parede ---------- */
  const MUNDO = `
uniform vec3 uS, uSol;       // direção até o sol, cor do sol
uniform sampler2D uLinho, uDobra, uRuido;
uniform highp sampler2DArray uLuz;
uniform vec4 uArea;          // meia largura, meia profundidade e deslocamento z da área com mancha de luz; passo entre bancadas
uniform int uNH; uniform vec4 uHs[3];  // hastes: x, z, altura, raio
uniform float uPx;           // tamanho de um pixel a 1 dm do olho
uniform vec3 uViva;          // bancada atual e a anterior: só elas têm vidro na mesa; e o x para onde a câmera olha
#define PAREDE 5.2

vec3 ceu(vec3 d){
  vec3 c=mix(vec3(.055,.075,.06),vec3(.018,.028,.024),clamp(d.y*1.4+.3,0.,1.));
  c+=vec3(.50,.40,.27)*smoothstep(.02,-.55,d.y)*.55;
  if(d.x<-.05){ vec2 q=d.yz/-d.x; float j=smoothstep(.10,.16,q.x)*smoothstep(1.55,1.45,q.x)*smoothstep(-1.15,-1.05,q.y)*smoothstep(.62,.54,q.y);
    j*=1.-.8*max(smoothstep(.05,.03,abs(q.x-.82)),smoothstep(.045,.028,abs(q.y+.26))); c+=vec3(.80,.93,1.)*j*3.4; }
  if(d.x>.3){ vec2 q=d.yz/d.x; c+=vec3(.95,.72,.46)*smoothstep(-.1,.05,q.x)*smoothstep(1.2,.3,q.x)*smoothstep(-.8,-.1,q.y)*smoothstep(.75,.05,q.y)*.30; }
  c+=uSol*.55*pow(max(dot(d,uS),0.),420.)*9.;
  return c;
}

/* Recorte de sol da janela na mesa, com penumbra que cresce para longe. */
float vidraca(vec2 p){
  vec2 f=normalize(-uS.xz), l=vec2(-f.y,f.x); float u=dot(p,l), v=dot(p,f), s=.10+.030*(v+3.);
  float j=smoothstep(-2.15-s,-2.15+s,u)*smoothstep(1.95+s,1.95-s,u)*smoothstep(-3.4,-2.5,v)*smoothstep(4.9,4.1,v);
  float g=smoothstep(.0,s*1.2,abs(u+1.18)-.02), g2=smoothstep(.0,s*1.2,abs(u-.98)-.02), g3=smoothstep(.0,s*1.3,abs(v-2.62)-.03);
  return j*mix(.36,1.,g)*mix(.36,1.,g2)*mix(.45,1.,g3);
}
float janela(vec2 p){ float b=floor(p.x/uArea.w); p.x-=b*uArea.w; return max(vidraca(p),vidraca(p-vec2(uArea.w,0.))); }

vec4 mancha(vec2 p){
  float b=floor(p.x/uArea.w+.5); vec2 q=vec2(p.x-b*uArea.w,p.y-uArea.z)/uArea.xy; if(max(abs(q.x),abs(q.y))>.995||(b!=uViva.x&&b!=uViva.y)) return vec4(0,0,0,1);
  vec4 c=textureLod(uLuz,vec3(q*.5+.5,b),0.); float m=smoothstep(.995,.9,max(abs(q.x),abs(q.y))); return mix(vec4(0,0,0,1),c,m);
}

vec3 mesa(vec3 p, float dist, float cosv){
  float lod=log2(max(uPx*dist/sqrt(max(cosv,.05))*512.,1.))+.25;
  vec4 w=textureLod(uLinho,p.xz*.5,lod), g=textureLod(uDobra,p.xz/uArea.w,0.);
  vec3 N=normalize(vec3((w.x-.5)*.80+(g.x-.5)*1.35,1.,(w.y-.5)*.80+(g.y-.5)*1.35));
  vec4 m=mancha(p.xz); float jan=janela(p.xz), ndl=max(dot(N,uS),0.);
  vec3 alb=vec3(.86,.80,.69)*(.66+.46*w.z)*(.93+.14*g.z);
  vec3 l=uSol*jan*ndl*(m.a+m.rgb);
  float ao=1.; for(int i=0;i<uNV;i++){ if(uVP[i].y<.1){ float r=length(p.xz-uVP[i].xz); ao*=1.-.55*exp(-max(r-.40,0.)*5.5); } }
  vec3 amb=vec3(.132,.158,.160)*(.8-.5*N.x)+vec3(.045,.032,.018);
  float fundo=smoothstep(-.4,-4.4,p.z); amb*=mix(1.,.22,fundo); l*=mix(1.,.10,smoothstep(-1.9,-4.0,p.z));
  return alb*(l+amb*ao);
}

vec3 muro(vec3 p){
  vec3 r=textureLod(uRuido,p.xy*.045,1.5).rgb, q=textureLod(uRuido,p.xy*.17+.3,2.).rgb;
  float x=.5+.5*cos((p.x+.9)*6.2832/uArea.w), luz=x*x*exp(-pow((p.y-1.9)*.34,2.));
  vec3 c=vec3(.0165,.0375,.0275)*(.45+1.9*luz)*(.76+.30*r.x+.22*q.y);
  return c+vec3(.060,.043,.021)*exp(-max(p.y,0.)*.80)*(.35+.65*x);
}
vec3 mundo(vec3 o, vec3 d){
  vec3 c=vec3(0), n=vec3(0), p=vec3(0), dn=d; float t=1e9; bool metal=false, ar=false;
  if(d.y<-1e-4){ float u=-o.y/d.y; p=o+d*u; if(p.z>-PAREDE) t=u; }
  /* Longe para os lados, a sala escurece: sem isso, a janela se repetiria até o horizonte na vista lateral. */
  if(t<1e8){ c=mesa(p,length(p-uOlho),-d.y); float f=smoothstep(-PAREDE+2.6,-PAREDE+.1,p.z); c=mix(c,muro(vec3(p.x,.02,0.))*1.05,f); }
  else if(d.z<-1e-3){ p=o+d*((-PAREDE-o.z)/d.z); c=muro(p); } else ar=true;
  if(!ar) c=mix(c,vec3(.0085,.0150,.0118),smoothstep(5.2,9.5,abs(p.x-uViva.z)));
  for(int i=0;i<uNH;i++){
    vec4 h=uHs[i]; vec2 q=o.xz-h.xy; float A=max(dot(d.xz,d.xz),1e-6), B=dot(q,d.xz), C=dot(q,q), D=B*B-A*(C-h.w*h.w);
    if(D>0.){ float u=(-B-sqrt(D))/A, y=o.y+d.y*u; if(u>E&&u<t&&y>0.&&y<h.z){ t=u; vec2 g=(q+d.xz*u)/h.w; n=vec3(g.x,0.,g.y); metal=true; } }
    { float u=(h.z-o.y)/min(d.y,-1e-5); vec2 g=q+d.xz*u; if(u>E&&u<t&&dot(g,g)<h.w*h.w){ t=u; n=vec3(0,1,0); metal=true; } }
    const float R=.27; float u=(.05-o.y)/min(d.y,-1e-5); vec2 g=q+d.xz*u; float r=length(g);
    if(u>E&&u<t&&r<R){ t=u; g*=smoothstep(R-.02,R,r)/R; n=normalize(vec3(g.x,1.,g.y)); metal=true; }
    D=B*B-A*(C-R*R); if(D>0.){ u=(-B-sqrt(D))/A; float y=o.y+d.y*u; if(u>E&&u<t&&y>0.&&y<.05){ t=u; g=(q+d.xz*u)/R; n=vec3(g.x,0.,g.y); metal=true; } }
  }
  if(metal||ar){ vec3 e=ceu(metal?reflect(d,n):d); c=metal?vec3(.016,.018,.018)*(1.+uSol*max(dot(n,uS),0.))+min(e,vec3(1.6))*vec3(.40,.45,.45)*.24:e; }
  return c;
}
`;

  /* ---------- Coador: aro de madeira, cone de vidro, filtro, pó e água. Cada parte é avaliada uma vez só. ---------- */
  const COADOR = `
uniform int uNC;
uniform vec4 uCP[2];  // x, y, z, tipo de filtro (0 papel, 1 pano, 2 duplo)
uniform vec4 uCN[2];  // altura do pó, altura da água, molhado, moagem
uniform vec4 uCA[2];  // espuma, hora, marca da água, onda
uniform highp sampler2DArray uPo;
const float CR0=.075, CK=.60, CH=.84, HP=.93, RP=.053, AY0=.215, AY1=.300, AR=.300;

float cone(vec3 o, vec3 d, float r0, float lado){
  float P=r0+CK*o.y, Q=CK*d.y, a=dot(d.xz,d.xz)-Q*Q, b=dot(o.xz,d.xz)-P*Q, c=dot(o.xz,o.xz)-P*P, q=b*b-a*c;
  return q<0.?-1.:raiz(a,b,c,q,lado);
}
/* Este coador tapa o raio? Basta para saber qual dos dois está na frente. */
bool cobre(vec4 P, vec3 o, vec3 d){
  o-=P.xyz; float u=cone(o,d,CR0,-1.), y=o.y+d.y*u; if(u>E&&y>0.&&y<HP) return true;
  u=(HP-o.y)/d.y; if(u>E&&length(o.xz+d.xz*u)<RP+CK*HP) return true;
  u=(AY1-.03-o.y)/d.y; return u>E&&length(o.xz+d.xz*u)<AR;
}
/* Só a geometria: distância, parte atingida (q) e normal do aro. A cor vem depois, só para o ponto visto. */
float coador(vec4 P, vec4 N, vec3 o, vec3 d, out int q, out vec3 na){
  o-=P.xyz; float t=1e9; q=0; na=vec3(0);
  float a2=dot(d.xz,d.xz), m=-dot(o.xz,d.xz)/a2; if(dot(o.xz+d.xz*m,o.xz+d.xz*m)>.44) return t;
  float u=cone(o,d,RP,-1.), y=o.y+d.y*u, a=atan(o.z+d.z*u,o.x+d.x*u);
  float ni=max(N.x,N.y); bool pano=P.w>.5&&P.w<1.5;
  if(u>E&&y>CH-.01&&y<HP+(pano?0.:.010*sin(a*3.+.8)+.003*sin(a*19.))){ q=1; t=u; }
  u=cone(o,d,CR0,-1.); y=o.y+d.y*u; if(u>E&&y>0.&&y<CH&&u<t){ q=2; t=u; }
  if(q==0&&d.y<0.){
    u=cone(o,d,RP,1.); y=o.y+d.y*u;
    if(u>E&&y>0.&&y<HP){ q=3; t=u; } else { u=-o.y/d.y; if(length(o.xz+d.xz*u)<RP){ q=3; t=u; } }
    if(q==3&&ni>.02){ u=(ni-o.y)/d.y; if(u<t&&length(o.xz+d.xz*u)<RP+CK*ni){ q=4; t=u; } }
  }
  float B=dot(o.xz,d.xz), D=B*B-a2*(dot(o.xz,o.xz)-AR*AR);
  if(D>0.){
    u=(-B-sqrt(D))/a2; y=o.y+d.y*u; vec3 w=o+d*u; if(u>E&&u<t&&y>AY0&&y<AY1){ q=5; t=u; float e=(y-(AY0+AY1)*.5)/(AY1-AY0)*2.; na=normalize(vec3(w.x/AR,e*e*e*.9,w.z/AR)); }
    u=(AY1-o.y)/min(d.y,-1e-5); w=o+d*u; float r=length(w.xz); if(u>E&&u<t&&r<AR&&r>CR0+CK*AY1-.004){ q=5; t=u; float e=smoothstep(AR-.03,AR,r); na=normalize(vec3(w.x/r*e,1.,w.z/r*e)); }
  }
  return t;
}
/* Quanto sol entra pela boca e chega ao ponto p, dentro do cone: a borda desenha uma meia-lua de sombra. */
float peloAlto(vec3 p){ vec2 w=p.xz+uS.xz*((HP-p.y)/uS.y); return smoothstep(.055,-.055,length(w)-(RP+CK*HP)); }
vec3 corCoador(vec4 P, vec4 N, vec4 A, vec3 o, vec3 d, float t, int q, vec3 na){
  o-=P.xyz; vec3 cor=vec3(0); float ni=max(N.x,N.y); bool pano=P.w>.5&&P.w<1.5;
  vec3 p=o+d*t, n, nr; float r=max(length(p.xz),1e-3), F=0., kr=1., a=atan(p.z,p.x);
  vec2 kn=vec2(1.,-CK)/sqrt(1.+CK*CK); vec3 lado=vec3(p.x/r*kn.x,kn.y,p.z/r*kn.x), tg=vec3(-p.z,0,p.x)/r;
  vec3 v=textureLod(uRuido,q==5?vec2(a*.35,p.y*2.6+r*1.1):q==4?p.xz*1.3+A.y*.05:vec2(a*.8,p.y*1.3),0.).rgb, amb=vec3(.15,.175,.165);
  if(q==5){
    float veio=.5+.5*sin((p.y*70.+r*60.)+v.r*9.+sin(a*2.)*2.); vec3 alb=mix(vec3(.13,.056,.024),vec3(.27,.128,.056),veio*.6+v.g*.4);
    n=nr=na; F=fresnel(max(-dot(n,d),0.),1.,1.45)*.75; cor=alb*(uSol*max(dot(n,uS),0.)*.8+amb+vec3(.22,.15,.08)*max(-n.y+.35,0.));
  } else if(q==4){
    float R=RP+CK*ni, h=A.y, lod=log2(uPx*t*512.)-.35*log2(max(-d.y,.12)); bool agua=N.y>N.x+.004; float umi=agua?1.:N.z, turva=N.w<.5?.16:1.;  // grão inteiro quase não tinge a água
    vec4 g=textureLod(uPo,vec3(p.xz*(N.w<.5?.62:.95)+.5,floor(N.w+.5)),max(lod-.2,0.));
    n=normalize(vec3((g.x-.5)*2.2-p.x/R*.42,1.,(g.y-.5)*2.2-p.z/R*.42));
    float luzd=peloAlto(vec3(p.x,ni,p.z)); vec3 sol=uSol*(.10+.90*luzd), papel=vec3(.34,.25,.15)*(1.-.5*luzd)*(.55+.45*r/R);  // na sombra, sobra a luz que o papel deixa passar
    vec3 alb=mix(vec3(.15,.074,.036),vec3(.29,.152,.074),g.z)*mix(1.,.36,umi), pc=alb*(sol*max(dot(n,uS),0.)*.95+amb+papel)*(.35+.65*g.w)*(1.-.35*smoothstep(R*.75,R,r));
    nr=n; F=umi*.05; cor=pc;
    if(agua){
      /* As ondas saem de onde o fio de água cai, que dá voltas com a chaleira. */
      float jat=clamp((A.w-.05)*10.,0.,1.); vec2 pj=vec2(cos(h*2.3),sin(h*2.3))*.13*jat, e=p.xz-pj; float rj=max(length(e),.01), f=rj*52.-h*18., fd=N.y-N.x;
      vec2 w=e/rj*cos(f)*exp(-rj*5.)*A.w*1.5+(v.xy-.5)*.10*(A.w*3.+.15); nr=normalize(vec3(-w.x,1.,-w.y)); F=fresnel(max(-dot(nr,d),0.),1.,1.333);
      vec3 clar=sol*(.34+.5*max(dot(nr,uS)-.51,-.3))+amb+papel*.6; cor=vec3(.118,.056,.026)*turva*exp(-fd*vec3(3.4,4.8,6.4)*turva)*clar+pc*exp(-fd*vec3(9.,13.,18.)*turva)*mix(1.1,.7,turva);
      /* Creme: espuma fina em placas que giram devagar, com algumas bolhas maiores por cima. */
      float gi=r*5.2-h*.16*exp(-r*2.); mat2 mg=mat2(cos(gi),-sin(gi),sin(gi),cos(gi)); vec2 pg=mg*p.xz, pf=p.xz+vec2(h*.006,-h*.004);  // as placas giram em espiral; as bolhas só derivam
      vec4 b=textureLod(uPo,vec3(pf*1.9+vec2(.21,.43),4.),max(lod+.9,0.)), c2=textureLod(uPo,vec3(pf*4.3,4.),max(lod+2.1,0.)), nv=textureLod(uRuido,pg*1.05+.3,0.), nw=textureLod(uRuido,pg*3.3+.7,0.);
      float cob=A.x*(.42+.52*smoothstep(.45,.95,r/R)+.22*exp(-rj*5.))-jat*.75*exp(-rj*rj*160.), es=smoothstep(.46,.70,cob+(nv.r-.5)*.52+(nw.g-.5)*.42+(c2.w-.5)*.20);
      vec3 ne=normalize(vec3((c2.x-.5)*.8+(b.x-.5)*.5,.8,(c2.y-.5)*.8+(b.y-.5)*.5)); vec3 creme=mix(vec3(.27,.140,.066),vec3(.62,.405,.225),clamp(.02+.42*c2.w+.55*nv.g*nw.r+.32*es,0.,1.))*(sol*(.10+max(dot(ne,uS),0.)*.62)+amb*1.1+papel);
      float bo=smoothstep(.30,.46,b.w)*step(.62,b.z)*es; creme=mix(creme,creme*vec3(.74,.62,.52),bo*smoothstep(.45,.85,b.w)); creme+=sol*bo*pow(max(dot(normalize(vec3((b.x-.5)*2.6,1.,(b.y-.5)*2.6)),normalize(uS-d)),0.),70.)*.30;
      cor=mix(cor,creme,es*.94); F*=1.-es*.92;
    }
  } else {
    bool dentro=q==3; n=dentro?-lado:lado; nr=n; vec3 alb=pano?vec3(.80,.72,.55):P.w>1.5?vec3(.88,.81,.68):vec3(.86,.77,.62);
    if(pano){ float w=sin(a*230.); alb*=.80+.14*w+.14*sin(p.y*330.+3.1416*step(0.,w)); if(p.y>HP-.055) alb*=.80+.2*step(.5,fract(a*9.)); }
    else alb*=.92+.14*v.r-(p.y>CH-.05?.05*smoothstep(.7,1.,sin(a*19.)):0.);
    if(q==2){ float x=a*20.+p.y*3.4, rib=pow(abs(sin(x)),8.); nr=normalize(n+tg*rib*sign(cos(x))*.6); alb*=(.90-.20*rib)*vec3(.94,.98,.95); cor+=uSol*.035*pow(rib,3.); }
    /* Papel é translúcido: o sol entra pela boca e pelo fundo e acende a folha; onde há pó, apaga. */
    float topo=smoothstep(N.x-.10,HP,p.y), nv=max(ni,A.z), umi=smoothstep(nv+.045,nv-.045,p.y+.035*(v.g-.5))*N.z, atras=smoothstep(N.x+.06,N.x-.05,p.y+.03*(v.b-.5));
    if(dentro){ float x=a*20.+p.y*3.4; alb*=1.-.07*pow(abs(sin(x)),10.); if(!pano){ float cx=(a+.85)*r, fx=smoothstep(.034,.028,abs(cx)); alb*=1.-fx*(.05+.07*smoothstep(.2,.9,sin(p.y*150.+cx*60.))); } alb*=1.+.10*smoothstep(HP-.014,HP-.004,p.y); }
    float sol=max(dot(n,uS),0.), tras=max(-dot(n,uS),0.), mia=dentro?peloAlto(p):0.; if(dentro) sol=smoothstep(-.10,.62,dot(n,uS))*.44;
    vec3 passa=vec3(1.,.77,.47)*(dentro?.10+.30*tras*tras:.055+.20*topo*topo*(.5+.8*tras))*(P.w>1.5?.6:1.)*(1.-.35*umi);
    cor+=alb*(uSol*(sol*(dentro?mia:.72)+passa*(1.-atras))+amb*(dentro?.75:1.)+vec3(.17,.12,.07)*max(-n.y,0.)*(1.-topo));
    vec3 v2=textureLod(uRuido,vec2(a*2.6,p.y*4.1),0.).rgb; float pinta=smoothstep(.60,.86,v2.g*.55+v2.b*.5)*umi*smoothstep(nv+.05,nv-.25,p.y); cor*=mix(vec3(1.),vec3(.54,.29,.125),umi*(.80+.2*v.r))*(1.-pinta*.45);
    cor*=mix(vec3(1.),vec3(.23,.135,.085),atras*(.72+.23*N.z));
    if(dentro) cor*=mix(.62,1.,smoothstep(ni-.05,HP-.1,p.y)); else F=0.;
    if(q==2){ F=fresnel(max(-dot(nr,d),0.),1.,1.5); float bo=smoothstep(CH-.045,CH-.012,p.y), bi=smoothstep(.075,.02,p.y); nr=normalize(nr+vec3(0,.5*bo,0)); F=max(F,bo*.55); kr=1.+.4*bi; cor*=1.-.5*bi; }
    else F=0.;
  }
  return mix(cor,ceu(reflect(d,nr))*kr,F);
}
`;

  const COLHER = `
uniform int uTemColher; uniform vec3 uKA, uKB;  // ponta e fim do cabo
vec3 corColher(vec3 n, vec3 d){ return ceu(reflect(d,n))*vec3(.92,.90,.86)*1.15+vec3(.035)+uSol*.10*max(dot(n,uS),0.); }
float colher(vec3 o, vec3 d, out vec3 n){
  vec3 ba=uKB-uKA, oa=o-uKA; float bb=dot(ba,ba), bd=dot(ba,d), bo=dot(ba,oa), rd=dot(d,oa), oo=dot(oa,oa), r=.021;
  float a=bb-bd*bd, b=bb*rd-bo*bd, c=bb*oo-bo*bo-r*r*bb, h=b*b-a*c, t=1e9;
  if(h>0.){ float u=(-b-sqrt(h))/a, y=bo+u*bd; if(u>E&&y>0.&&y<bb){ t=u; n=(oa+u*d-ba*y/bb)/r; } }
  { vec3 w=o-uKB; float B=dot(w,d), D=B*B-dot(w,w)+r*r; if(D>0.){ float u=-B-sqrt(D); if(u>E&&u<t){ t=u; n=(w+d*u)/r; } } }
  vec3 e=vec3(.115,.045,.075), q=(o-uKA-vec3(0,.02,0))/e, w=d/e; float A=dot(w,w), B=dot(q,w), D=B*B-A*(dot(q,q)-1.);
  if(D>0.){ float u=(-B-sqrt(D))/A; if(u>E&&u<t){ t=u; n=normalize((q+w*u)/e); } }
  return t;
}
`;

  /* ---------- Cena principal ---------- */
  const CENA_FS = TOPO + `
uniform vec3 uOlho, uFr, uDi, uCi; uniform vec4 uTela; uniform vec2 uJit, uZ;  // uTela: largura, altura, desvio x e y; uZ: distância para profundidade
uniform int uNG;  // quantos vidros um raio pode atravessar em seguida
out vec4 saida;
` + VIDRO + MUNDO + COADOR + COLHER + `
vec3 acucar(vec3 p, vec3 n, bool molhado){
  vec3 g=textureLod(uRuido,p.xz*3.1+p.y*vec2(2.7,1.9),0.).rgb, f=textureLod(uRuido,p.xz*9.7+p.yy*8.3,0.).rgb;
  vec3 m=normalize(n+(f-.5)*1.1+(g-.5)*.4); vec3 c=vec3(.93,.91,.87)*(uSol*(max(dot(m,uS),0.)*.7+.22)+vec3(.24,.26,.25))*(.7+.4*f.r);
  c+=uSol*pow(f.g,14.)*2.2; return molhado?c*vec3(.86,.82,.76):c;
}
uniform highp sampler2DArray uMarcas;
float impressa(vec3 p, float tp, float H){
  float larg=tp>2.5?2.2:tp>1.5?1.1:.95, a=atan(p.x,p.z)-(tp>2.5?0.:tp>1.5?.05:.34), x=a/larg+.5; if(x<0.||x>1.) return 0.;
  return textureLod(uMarcas,vec3(x,p.y/H,tp),max(log2(uPx*6.9*1024./H)-.6,0.)).r;
}
#define MARCA(P,TT) if(TT==1){ float mk=impressa(P,tp,H); luz+=tr*mk*(vec3(.30,.33,.31)+uSol*.17); tr*=1.-mk; }
#define REFLEXO(P,D,K) luz+=ceu(D)*(K);
#define SOLIDO(P,N,T,M) luz+=T*acucar(P,N,M);
#define COLHER(O,D,TT,EST) if(uTemColher==1&&EST!=1){ vec3 nk; float tk=colher(O,D,nk); if(tk<TT){ if(EST==3) tr*=exp(-C.rgb*tk); luz+=tr*corColher(nk,D); return false; } }
` + PERCURSO + `
/* Segundo vidro, visto através do primeiro: sem refração, só o brilho da parede e a cor do líquido no caminho reto. */
void aoFundo(int k, vec3 o, vec3 d, inout vec3 tr, inout vec3 luz){
  vec4 P=uVP[k], D=uVD[k]; o-=P.xyz; float a=perfil(.15*D.x,P.w,D.z).z, m=(perfil(.85*D.x,P.w,D.z).z-a)/(.7*D.x);
  float R=a+m*(o.y-.15*D.x), Q=m*d.y, A=dot(d.xz,d.xz)-Q*Q, B=dot(o.xz,d.xz)-R*Q, q=B*B-A*(dot(o.xz,o.xz)-R*R); if(q<0.||A<1e-4) return;
  float s=sqrt(q)/A, iy=1./min(d.y,-1e-4), e=max(max(-B/A-s,(D.x-o.y)*iy),0.), f=min(-B/A+s,(D.y-o.y)*iy); if(f<=e) return;
  vec3 p=o+d*e, n=normalize(vec3(p.x,0.,p.z)); float F=fresnel(abs(dot(n,d)),1.,1.5), li=max(e,(D.w-o.y)*iy); luz+=tr*ceu(reflect(d,n))*F; tr*=(1.-F)*(1.-F);
  if(D.w>D.y&&li<f) tr*=exp(-uVC[k].rgb*(f-li));
}
void main(){
  vec2 q=((gl_FragCoord.xy+uJit)/uTela.xy*2.-1.)-uTela.zw; vec3 d=normalize(uFr+uDi*q.x+uCi*q.y), o=uOlho, tr=vec3(1), luz=vec3(0), na=vec3(0), nb;
  float tc=1e9, z=dot(d,uFr), prox; int k=-1, tipo=0, kc=0, qc=0; bool segue=true, vidro=false;
  if(uNC>1){ int f=dot(uCP[0].xz-uCP[1].xz,d.xz)<0.?0:1; kc=cobre(uCP[f],o,d)?f:1-f; }
  if(uNC>0) tc=coador(uCP[kc],uCN[kc],o,d,qc,na);
  if(uTemColher==1){ float t=colher(o,d,nb); if(t<tc){ tc=t; qc=9; na=nb; } }
  prox=tc;
  /* Só o vidro da frente é traçado por inteiro. Com um coador só, nada fica na frente dele. */
  if(tc>1e8||uNC>1){
    float m=1e9; for(int i=0;i<uNV;i++) if(perto(i,o,d)){ float t=dot(uVP[i].xz-o.xz,d.xz); if(t<m){ m=t; k=i; } }
    if(k>=0){ float tv=entra(k,o,d,tipo); if(tv<tc){ prox=tv; vidro=true; segue=atravessa(k,o,d,tr,luz,tv,tipo); if(segue&&uNG>1) aoFundo(1-k,o,d,tr,luz); } }
  }
  bool opaco=!vidro&&tc<1e8;
  if(opaco) luz=qc==9?corColher(na,d):corCoador(uCP[kc],uCN[kc],uCA[kc],o,d,tc,qc,na); else if(segue) luz+=tr*mundo(o,d);
  if(!(luz.r+luz.g+luz.b<1e4)) luz=vec3(.05); saida=vec4(clamp(luz,0.,12.),opaco?tc:1e4);  // alfa: até onde a vista está livre, para jato, gotas e vapor
  gl_FragDepth=prox<1e8?clamp((uZ.x+uZ.y/(prox*z))*.5+.5,0.,1.):1.;
}`;

  const TELA_VS = TOPO + `out vec2 v; void main(){ v=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(v*2.-1.,0,1); }`;

  /* ---------- Mancha de luz: sombra dos objetos opacos e malha de raios que atravessa o vidro ---------- */
  const SOMBRA_FS = TOPO + `
in vec2 v; out vec4 saida; uniform vec3 uS; uniform vec4 uArea; uniform float uBanca; uniform int uNH; uniform vec4 uHs[3]; uniform int uNC; uniform vec4 uCP[2];
uniform int uNB; uniform vec4 uBs[14]; uniform int uTemColher; uniform vec3 uKA,uKB;
` + VIDRO + `
float eixo(vec2 p, vec4 h){ vec2 f=normalize(uS.xz), q=h.xy-p; float c=abs(q.x*f.y-q.y*f.x), t=dot(q,f); float y=t*uS.y/length(uS.xz); if(t<0.||y>h.z) return 1.; return smoothstep(h.w-.012,h.w+.012,c); }
void main(){
  vec3 p=vec3((v.x*2.-1.)*uArea.x+uBanca*uArea.w,0.,(v.y*2.-1.)*uArea.y+uArea.z); float a=1.;
  for(int i=0;i<uNH;i++){ a*=eixo(p.xz,uHs[i]); vec2 q=p.xz+uS.xz/uS.y*.05-uHs[i].xy; if(uHs[i].w<.05) a*=smoothstep(.27-.008,.27+.008,length(q)); }
  for(int i=0;i<uNV;i++){ int tt; if(entra(i,p+uS*.0005,uS,tt)<1e8) a=0.; vec2 q=p.xz-uVP[i].xz; if(uVP[i].y<.1&&length(q)<perfil(.02,uVP[i].w,uVD[i].z).x) a=0.; }
  for(int i=0;i<uNC;i++){
    vec3 o=p-uCP[i].xyz; float P=.075+.60*o.y, Q=.60*uS.y, A=dot(uS.xz,uS.xz)-Q*Q, B=dot(o.xz,uS.xz)-P*Q, C=dot(o.xz,o.xz)-P*P, D=B*B-A*C;
    if(D>0.){ float s=sqrt(D), t1=(-B-s)/A, t2=(-B+s)/A, y1=o.y+uS.y*t1, y2=o.y+uS.y*t2; if((y1>0.&&y1<.93)||(y2>0.&&y2<.93)) a*=.10; }
    B=dot(o.xz,uS.xz); float a2=dot(uS.xz,uS.xz); D=B*B-a2*(dot(o.xz,o.xz)-.09); if(D>0.){ float t=(-B-sqrt(D))/a2, y=o.y+uS.y*t; float u=(.26-o.y)/uS.y; if((y>.215&&y<.300)||length(o.xz+uS.xz*u)<.300) a*=.05; }
  }
  for(int i=0;i<uNB;i++){ vec3 q=(p-uBs[i].xyz)/vec3(uBs[i].w,uBs[i].w*.62,uBs[i].w), w=uS/vec3(1.,.62,1.); float B=dot(q,w), A=dot(w,w), D=B*B-A*(dot(q,q)-1.); if(D>0.) a*=1.-smoothstep(0.,.35,D); }
  if(uTemColher==1){ vec3 ba=uKB-uKA, w=p-uKA; float bb=dot(ba,ba), bd=dot(ba,uS), t=(dot(w,ba)-bd*dot(w,uS))/(bb-bd*bd); if(t>0.&&t<1.){ vec3 g=w-ba*t; g-=uS*dot(g,uS); a*=smoothstep(.016,.030,length(g)); } }
  saida=vec4(0,0,0,a);
}`;

  const RAIOS_VS = TOPO + `
uniform vec3 uS; uniform vec4 uArea; uniform float uBanca, uGrade; uniform int uK; uniform vec2 uTremor; uniform vec4 uCaixa; // meia largura, base, topo
uniform float uPonto, uCelula; out vec3 vT;
` + VIDRO + `
#define REFLEXO(P,D,K)
#define MARCA(P,TT)
#define SOLIDO(P,N,T,M) tr*=.05; o=p; d=vec3(0,-1,0); o+=VP.xyz; vSolido=1.;
#define COLHER(O,D,TT,EST)
float vSolido=0.;
` + PERCURSO + `
void main(){
  float i=float(gl_VertexID%int(uGrade)), j=float(gl_VertexID/int(uGrade)); vec2 z=fract(sin(vec2(dot(vec2(i,j),vec2(12.99,78.23)),dot(vec2(i,j),vec2(39.35,11.14))))*43758.55); vec2 g=(vec2(i,j)+fract(z+uTremor))/uGrade;
  vec3 U=normalize(cross(vec3(0,1,0),uS)), V=cross(uS,U); vec2 a=vec2((g.x*2.-1.)*uCaixa.x, mix(uCaixa.y,uCaixa.z,g.y));
  vec3 c=uVP[uK].xyz, o=c+U*a.x+V*a.y+uS*4., d=-uS, tr=vec3(1), luz=vec3(0); int tipo; float t=entra(uK,o,d,tipo);
  vT=vec3(0); gl_Position=vec4(3,3,0,1); gl_PointSize=uPonto;
  if(t<1e8){
    atravessa(uK,o,d,tr,luz,t,tipo);
    if(d.y<-.03&&tr.r+tr.g+tr.b<3.1){ vec3 p=o-d*(o.y/d.y); vec2 q=vec2(p.x-uBanca*uArea.w,p.z-uArea.z)/uArea.xy; gl_Position=vec4(clamp(q,-3.,3.),0,1); vT=min(tr,vec3(1.))*uCelula; }
  }
}`;
  const RAIOS_FS = TOPO + `
in vec3 vT; out vec4 saida;
void main(){ vec2 q=gl_PointCoord*2.-1.; float w=max(1.-dot(q,q),0.); saida=vec4(vT*w*w,0.); }`;

  const BORRA_FS = TOPO + `
in vec2 v; out vec4 saida; uniform sampler2D uT; uniform vec2 uPasso; uniform vec3 uUV;
#define v (min(v*uUV.x,uUV.yz))
void main(){ vec4 c=texture(uT,v)*.29; c+=(texture(uT,v+uPasso*1.38)+texture(uT,v-uPasso*1.38))*.25; c+=(texture(uT,v+uPasso*3.23)+texture(uT,v-uPasso*3.23))*.105; saida=c; }`;

  /* ---------- Malhas pequenas: bico da chaleira, grãos soltos, torneira ---------- */
  const MALHA_VS = TOPO + `
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec4 iP; layout(location=3) in vec4 iR;
uniform mat4 uVPm; uniform mat4 uM; uniform int uInst; uniform float uCresce; out vec3 vN, vP, vL; flat out float vS;
vec3 gira(vec3 p, vec4 q){ return p+2.*cross(q.xyz,cross(q.xyz,p)+q.w*p); }
void main(){ vec3 p=aP,n=aN; vL=aP; vS=.5;
  if(uInst==1){ float s=fract(sin(float(gl_InstanceID)*12.9898)*43758.5453), g=smoothstep(s*.45,s*.45+.55,uCresce); vS=s; p=gira(aP*iP.w*g,iR)+vec3(iP.x,iP.y*g,iP.z); n=gira(aN,iR); }
  p=(uM*vec4(p,1)).xyz; n=mat3(uM)*n; vN=n; vP=p; gl_Position=uVPm*vec4(p,1); }`;
  const MALHA_FS = TOPO + `
in vec3 vN,vP,vL; flat in float vS; out vec4 saida; uniform vec3 uOlho; uniform int uMat; uniform vec3 uCor; uniform float uMoagem; uniform highp sampler2DArray uPo;
` + VIDRO + MUNDO + TOM + `
void main(){
  vec3 n=normalize(vN), d=normalize(vP-uOlho); float c=max(-dot(n,d),0.), F=fresnel(c,1.,1.5); vec3 cor; float s=max(dot(n,uS),0.);
  if(uMat==0){ // grão torrado
    float fenda=smoothstep(.10,.02,abs(vL.x+.10*sin(vL.z*5.)))*step(.0,vL.y); vec3 r=textureLod(uRuido,vL.xz*.6+vL.y*.4,0.).rgb;
    vec3 alb=mix(vec3(.050,.021,.010),vec3(.098,.044,.020),r.r)*(1.-.72*fenda); cor=alb*(uSol*s+vec3(.16,.18,.17)+vec3(.30,.22,.14)*max(-n.y,0.)); cor+=(ceu(reflect(d,n))*.30+vec3(.05,.045,.035))*(F*.8+.03)*(1.-fenda)+uSol*pow(max(dot(normalize(uS-d),n),0.),22.)*.05*(1.-fenda); }
  else if(uMat==6) cor=vec3(.50,.47,.45);  // sombra no linho: multiplica o que já está pintado
  else if(uMat==4||uMat==5){ // pó moído: 4 é o montinho, 5 são os pedaços soltos
    float tom_=vS, vao=1.; if(uMat==4){ vec4 g=textureLod(uPo,vec3(vL.xz*.95+.5,uMoagem),max(log2(uPx*length(vP-uOlho)*486.),0.)); n=normalize(n+vec3((g.x-.5)*2.4,0.,(g.y-.5)*2.4)); s=max(dot(n,uS),0.); tom_=g.z; vao=.35+.65*g.w; }
    cor=mix(vec3(.108,.052,.026),vec3(.245,.128,.064),tom_)*vao*(uSol*s*.85+vec3(.15,.175,.165)+vec3(.20,.15,.09)*max(-n.y,0.)); cor+=ceu(reflect(d,n))*F*.10; }
  else if(uMat==1||uMat==3){ // esmalte
    vec3 r=reflect(d,n); cor=uCor*(uSol*s*.95+vec3(.16,.18,.17)+vec3(.34,.27,.18)*max(-n.y,0.)); cor+=(r.y<0.?mix(ceu(r),vec3(.40,.33,.24),.5):ceu(r))*(F*.95+.012); }
  else { cor=uCor*(uSol*s*.6+.12)+ceu(reflect(d,n))*mix(vec3(.55),vec3(1.),F)*uCor*2.; }
  float a=1.; if(uMat==3){ a=smoothstep(.02,.30,c); cor=pow(tom(cor*.92),vec3(1./2.2))*a; }
  saida=vec4(cor,a);
}`;

  /* ---------- Por cima da cena: jato, gotas, grãos caindo e vapor ---------- */
  const FIO_VS = TOPO + `
layout(location=0) in vec3 aP; layout(location=1) in vec4 aD; uniform mat4 uVPm; uniform vec3 uOlho; out vec2 vD; out float vA, vT;
void main(){ vT=length(aP-uOlho); vec3 lado=normalize(cross(normalize(uOlho-aP),vec3(0,1,0)+vec3(aD.z,0,0))); vec3 p=aP+lado*aD.x*aD.y; vD=vec2(aD.x,aP.y); vA=aD.w; gl_Position=uVPm*vec4(p,1); }`;
  const FIO_FS = TOPO + `
in vec2 vD; in float vA, vT; out vec4 saida; uniform vec3 uCor; uniform float uHora, uEsc; uniform sampler2D uFrente;
void main(){ if(texelFetch(uFrente,ivec2(gl_FragCoord.xy*uEsc),0).a<vT-.02) discard; float x=vD.x, b=sqrt(max(1.-x*x,0.)); float br=smoothstep(.55,.95,abs(x))*.7+pow(max(1.-abs(x+.45)*2.6,0.),2.)*1.3; br*=.8+.35*sin(vD.y*38.+uHora*42.);
  vec3 c=uCor*(.25+.55*b)+vec3(1.,.95,.86)*br; float a=vA*(.30+.62*max(1.-b,br))*smoothstep(1.,.9,abs(x)); saida=vec4(c*a,a); }`;
  const GOTA_VS = TOPO + `
layout(location=0) in vec4 aP; layout(location=1) in vec4 aC; uniform mat4 uVPm; uniform float uAlt; uniform vec3 uOlho; out vec4 vC; out float vT;
void main(){ vT=length(aP.xyz-uOlho); gl_Position=uVPm*vec4(aP.xyz,1); gl_PointSize=max(aP.w*uAlt/gl_Position.w,1.5); vC=aC; }`;
  const GOTA_FS = TOPO + `
in vec4 vC; in float vT; out vec4 saida; uniform sampler2D uFrente; uniform float uEsc;
void main(){ if(texelFetch(uFrente,ivec2(gl_FragCoord.xy*uEsc),0).a<vT-.02) discard; vec2 q=gl_PointCoord*2.-1.; float r=length(q*vec2(1.25,1.)); if(r>1.) discard; float a=smoothstep(1.,.75,r)*vC.a; float l=pow(max(1.-length(q-vec2(-.3,-.35))*1.9,0.),2.);
  saida=vec4((vC.rgb*(.55+.7*smoothstep(-.6,.9,q.y+q.x*.2))+vec3(1.,.95,.85)*l*.9)*a,a); }`;
  const VAPOR_VS = TOPO + `
uniform mat4 uVPm; uniform vec3 uDi, uSobe; uniform vec4 uBase; uniform vec2 uTam; out vec2 v;
void main(){ v=vec2(gl_VertexID&1,(gl_VertexID>>1)&1); vec3 p=uBase.xyz+normalize(uDi)*(v.x-.5)*uTam.x+uSobe*v.y*uTam.y; gl_Position=uVPm*vec4(p,1); }`;
  const VAPOR_FS = TOPO + `
in vec2 v; out vec4 saida; uniform sampler2D uRuido; uniform float uHora, uForca; uniform vec4 uBase;
void main(){
  float y=v.y, h=uHora, s=uBase.w; vec2 q=vec2((v.x-.5),y);
  vec2 w=texture(uRuido,vec2(q.x*.35+s,y*.42-h*.060)).xy-.5; q.x+=w.x*(.06+.62*y); vec2 w2=texture(uRuido,vec2(q.x*.8-s,y*.75-h*.115)).yz-.5; q.x+=w2.x*.13*y;
  float larg=.085+.24*y, c=exp(-q.x*q.x/(larg*larg)); float f=texture(uRuido,vec2(q.x*1.25+s*2.,y*.55-h*.13)).x, g=texture(uRuido,vec2(q.x*2.6-s,y*1.15-h*.20)).y;
  float fio=smoothstep(.30,1.02,f*.62+g*.44); float a=c*fio*smoothstep(0.,.10,y)*pow(max(1.-y,0.),1.15)*uForca;
  a*=smoothstep(.5,.40,abs(v.x-.5)); vec3 cor=mix(vec3(1.,.93,.82),vec3(.80,.90,.90),y*.7); a*=.60; saida=vec4(cor*a,a);
}`;

  /* ---------- Revelação: brilho, tom e grão fino contra faixas ---------- */
  const CLARO_FS = TOPO + `in vec2 v; out vec4 saida; uniform sampler2D uT; uniform vec2 uPasso; uniform vec3 uUV;
#define v (min(v*uUV.x,uUV.yz))
void main(){ vec3 c=vec3(0); for(int i=0;i<4;i++){ vec2 o=vec2(i&1,i>>1)*2.-1.; c+=max(texture(uT,v+o*uPasso).rgb-1.05,0.); } saida=vec4(min(c*.25,vec3(4.)),1.); }`;
  const FINAL_FS = TOPO + `
in vec2 v; out vec4 saida; uniform sampler2D uT, uB; uniform vec3 uUV; uniform vec4 uClima, uVao; uniform float uFoco;  // uClima: exposição, vinheta, apagar, hora; uVao: centro e meio tamanho da parte livre da tela
` + TOM + `void main(){
  vec3 c=texture(uT,min(v*uUV.x,uUV.yz)).rgb+texture(uB,v).rgb*.55; vec2 q=v-.5; c*=1.-uClima.y*dot(q,q)*1.25; c*=1.-uClima.z;
  vec2 e=max((v-uVao.xy)/uVao.zw,0.); e*=e*e;  // só para cima e para o lado do painel, onde há texto
  c*=mix(vec3(1.),vec3(.040,.052,.045),smoothstep(.66,1.11,pow(e.x+e.y,1./3.))*uFoco);
  c=pow(tom(c*uClima.x),vec3(1./2.2)); float r=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453); saida=vec4(c+(r-.5)/170.,1.);
}`;

  /* ---------- Texturas feitas uma vez ---------- */
  const RUIDO_G = `
uint hu(vec2 p){ uvec2 q=uvec2(ivec2(floor(p+.5))+4096); uint h=q.x*1597334677u^q.y*3812015801u; h^=h>>15; h*=2246822519u; h^=h>>13; h*=3266489917u; return h^(h>>16); }  // inteiro: igual em qualquer placa
float h1(vec2 p){ return float(hu(p)>>8)/16777216.; }
vec2 h2(vec2 p){ uint h=hu(p+vec2(53.,97.)); return vec2(h&65535u,h>>16)/65536.; }
vec2 volta(vec2 i, float n){ return floor(mod(i+.5,n)); }  // mod puro erra no múltiplo exato e deixa blocos no tecido
float ru(vec2 p, float n){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(volta(i,n)),h1(volta(i+vec2(1,0),n)),f.x),mix(h1(volta(i+vec2(0,1),n)),h1(volta(i+vec2(1,1),n)),f.x),f.y); }
float fb(vec2 p, float n){ float s=0.,a=.5; for(int i=0;i<5;i++){ s+=a*ru(p,n); p*=2.; n*=2.; a*=.5; } return s/.97; }
`;
  const T_RUIDO_FS = TOPO + `in vec2 v; out vec4 saida;` + RUIDO_G + `void main(){ saida=vec4(fb(v*8.,8.),fb(v*8.+31.7,8.),fb(v*16.+7.3,16.),1.); saida.rgb=clamp((saida.rgb-.5)*1.7+.5,0.,1.); }`;
  /* Linho de 2 × 2 dm: fios com espessura irregular, um por cima do outro. */
  const T_LINHO_FS = TOPO + `in vec2 v; out vec4 saida;` + RUIDO_G + `
float alt(vec2 p){ float n=96.; vec2 q=p*n; q+=(vec2(ru(vec2(q.y*.5,q.x*.06),n*.5),ru(vec2(q.x*.5,q.y*.06)+9.,n*.5))-.5)*.55; vec2 i=floor(q), f=fract(q)-.5; float x=mod(i.x+i.y,2.);
  float ex=.40+.12*ru(vec2(i.x*.5+.25,q.y*.10),n), ey=.40+.12*ru(vec2(q.x*.10,i.y*.5+.25)+5.,n);
  float a=sqrt(max(1.-pow(f.x/ex,2.),0.))*(.62+.38*(x>.5?1.:-1.)*cos(f.y*3.1416)), b=sqrt(max(1.-pow(f.y/ey,2.),0.))*(.62+.38*(x>.5?-1.:1.)*cos(f.x*3.1416)); return max(a,b); }
void main(){ float a=alt(v), dx=dFdx(a), dy=dFdy(a); float t=fb(v*vec2(48.,6.),48.)*.5+fb(v.yx*vec2(48.,6.)+3.,48.)*.5; saida=vec4(clamp(.5-dx*.9,0.,1.),clamp(.5-dy*.9,0.,1.),clamp(a*.75+.25*t,0.,1.),1.); }`;
  /* Vincos de pano passado e ondas largas. */
  const T_DOBRA_FS = TOPO + `in vec2 v; out vec4 saida;` + RUIDO_G + `
float al(vec2 p){ float a=fb(p*6.,6.)*.036; a+=fb(p*14.+3.,14.)*.010; float x=abs(p.x-.80+.004*(fb(p.yx*8.,8.)-.5)), y=abs(p.y-.115+.004*(fb(p*8.,8.)-.5)); a+=.0050*exp(-x*190.)+.0042*exp(-y*190.); return a; }
void main(){ float a=al(v); vec2 g=vec2(dFdx(a),dFdy(a))*512.; saida=vec4(clamp(.5-g*.55,0.,1.),fb(v*10.+2.,10.),1.); }`;
  /* Pó: 0 grãos, 1 grosso, 2 médio, 3 fino, 4 espuma. xy inclinação, z tom, w altura. */
  const T_PO_FS = TOPO + `in vec2 v; out vec4 saida; uniform float uTipo;` + RUIDO_G + `
vec4 cel(vec2 p, float n, float al, float fr){ vec2 q=p*n, i=floor(q); vec4 m=vec4(0,0,0,-1.);
  for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=i+vec2(x,y), k=volta(g,n), r=h2(k+uTipo*17.); vec2 d=q-g-.5-(r-.5)*.8; float an=h1(k+71.+uTipo)*6.283; d=mat2(cos(an),-sin(an),sin(an),cos(an))*d; d.y*=al;
    float s=.62+.30*h1(k+9.), l=length(d)/s; if(fr>.5){ vec2 u=abs(d)/s; l=max(max(u.x,u.y),(u.x+u.y)*.72); } float a=(1.-l*l)*(.5+.7*h1(k+33.));
    if(a>m.w){ float f=uTipo<.5?smoothstep(.10,.02,abs(d.y+.05*sin(d.x*7.)))*smoothstep(1.,.8,l):0.; m=vec4(d,h1(k+5.)-f*.9,a-f*.10); } } return m; }
vec4 esc(vec2 p){ if(uTipo<.5) return cel(p,7.,1.45,0.); if(uTipo<1.5) return cel(p,30.,1.2,1.); if(uTipo<2.5){ vec4 a=cel(p,58.,1.15,1.), b=cel(p+.37,96.,1.1,1.); return b.w*.7>a.w?b*vec4(1,1,1,.7):a; } if(uTipo<3.5){ vec4 a=cel(p,104.,1.1,1.), b=cel(p+.31,150.,1.,0.); return b.w*.8>a.w?b*vec4(1,1,1,.8):a; } vec4 a=cel(p,16.,1.,0.), b=cel(p+.43,34.,1.,0.), c=cel(p+.21,70.,1.,0.); vec4 m=a.w*1.25>b.w?a*vec4(1,1,1,1.25):b; return c.w>m.w?c:m; }
void main(){ vec4 a=esc(v); float dx=dFdx(a.w), dy=dFdy(a.w); float k=uTipo<.5?5.:uTipo>3.5?5.:2.2; saida=vec4(clamp(.5-dx*k,0.,1.),clamp(.5-dy*k,0.,1.),clamp(a.z,0.,1.),clamp(a.w*.9+.1,0.,1.)); }`;

  return { TELA_VS, CENA_FS, SOMBRA_FS, RAIOS_VS, RAIOS_FS, BORRA_FS, MALHA_VS, MALHA_FS, FIO_VS, FIO_FS, GOTA_VS, GOTA_FS, VAPOR_VS, VAPOR_FS, CLARO_FS, FINAL_FS, T_RUIDO_FS, T_LINHO_FS, T_DOBRA_FS, T_PO_FS };
})();
