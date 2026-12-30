/* Shaders da cena. A luz vem sempre do alto, à esquerda da tela, mesmo com a mesa girada no celular. */
(function (raiz) {
  'use strict';

  const V = `#version 300 es
precision highp float;
uniform vec4 u_v; uniform vec2 u_r;
vec2 px(vec2 p){ return vec2(u_v.x*p.x-u_v.y*p.y+u_v.z, u_v.y*p.x+u_v.x*p.y+u_v.w); }
vec2 gira(vec2 d){ return vec2(u_v.x*d.x-u_v.y*d.y, u_v.y*d.x+u_v.x*d.y); }
float esc(){ return length(u_v.xy); }
vec4 tela(vec2 s){ return vec4(s.x/u_r.x*2.-1., 1.-s.y/u_r.y*2., 0., 1.); }
`;
  const F = `#version 300 es
precision highp float;
out vec4 o;
`;
  const RUIDO = `
float h1(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float h3(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float vn(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f);
  return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ return vn(p)*.55+vn(p*2.03+7.1)*.28+vn(p*4.1+3.7)*.17; }
`;

  const CHEIO_V = `#version 300 es
in vec2 a; void main(){ gl_Position=vec4(a,0.,1.); }`;

  /* Mesa, borda e laca: pesado, mas pintado só quando a janela muda de tamanho. */
  const LACA_F = F + RUIDO + `
uniform vec4 u_v; uniform vec2 u_r;
float caixa(vec2 p, vec2 m, float r){ vec2 q=abs(p)-m+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
void main(){
  vec2 s=vec2(gl_FragCoord.x,u_r.y-gl_FragCoord.y), d=s-u_v.zw;
  float e2=dot(u_v.xy,u_v.xy);
  vec2 p=vec2(u_v.x*d.x+u_v.y*d.y, -u_v.y*d.x+u_v.x*d.y)/e2;
  vec2 c=p-vec2(50.,30.); float px1=1./sqrt(e2);
  vec2 uv=s/u_r;
  // mesa em volta
  float luz=exp(-dot((uv-vec2(.2,.02))*vec2(1.,1.25),(uv-vec2(.2,.02))*vec2(1.,1.25))*2.2);
  float fibra=fbm(vec3(s.x*.006,s.y*.09,1.))*.6+fbm(vec3(s.x*.02,s.y*.35,4.))*.4;
  vec3 col=mix(vec3(.052,.034,.046),vec3(.175,.112,.135),luz)*(.86+.28*fibra);
  // eixos de tela para a luz não girar com a mesa
  vec2 lz=vec2(u_v.x*-.62+u_v.y*-.78, -u_v.y*-.62+u_v.x*-.78)/sqrt(e2);
  float fora=caixa(c,vec2(51.7,31.7),4.2), dentro=caixa(c,vec2(50.,30.),2.6);
  float som=caixa(c+lz*2.6,vec2(51.2,31.2),5.);
  col*=1.-.72*exp(-max(som,0.)*.42)*step(0.,fora);
  // laca
  vec2 q=c/vec2(50.,30.);
  vec3 laca=mix(vec3(.245,.083,.128),vec3(.105,.040,.070),smoothstep(.1,1.35,length(q+lz*.38)));
  laca+=vec3(.030,.010,.014)*(fbm(vec3(p*.10,2.))-.5);
  // janela refletida no verniz
  vec2 w=mat2(.94,.34,-.34,.94)*(c+vec2(20.,8.));
  float jan=smoothstep(3.6,0.,caixa(w,vec2(17.,12.),2.))*(1.-.75*smoothstep(1.6,.4,abs(w.x)))*(1.-.75*smoothstep(1.6,.4,abs(w.y+1.)));
  laca+=vec3(.060,.040,.046)*jan;
  // pó de ouro
  vec2 g=p*3.1, gi=floor(g); float hh=h1(gi); vec2 gp=vec2(h1(gi+7.),h1(gi+19.))*.7+.15;
  float po=step(.80,hh)*smoothstep(.16,.02,length(fract(g)-gp));
  laca+=vec3(.95,.70,.36)*po*(.10+.34*h1(gi+3.));
  // sombra da borda sobre a laca, do lado da luz
  float sb=caixa(c+lz*1.5,vec2(50.,30.),2.6);
  laca*=1.-.55*smoothstep(-3.2,.4,sb);
  // filete de ouro
  float fio=smoothstep(.16+px1,.16-px1,abs(dentro+1.05));
  vec2 nrm=normalize(vec2(caixa(c+vec2(.05,0.),vec2(50.,30.),2.6)-caixa(c-vec2(.05,0.),vec2(50.,30.),2.6),caixa(c+vec2(0.,.05),vec2(50.,30.),2.6)-caixa(c-vec2(0.,.05),vec2(50.,30.),2.6))+1e-6);
  vec3 ouro=mix(vec3(.48,.30,.13),vec3(1.,.82,.50),.5+.5*dot(nrm,lz)*(.7+.3*fbm(vec3(p*.7,1.))));
  laca=mix(laca,ouro,fio*.85);
  // borda abaulada
  float t=clamp((dentro)/1.7,0.,1.), inc=(t*2.-1.);
  vec3 n=normalize(vec3(nrm*inc*1.25,.75)), Ld=normalize(vec3(lz,.72));
  float dif=max(dot(n,Ld),0.), esp=pow(max(dot(reflect(-Ld,n),vec3(0,0,1)),0.),26.);
  vec3 aro=vec3(.21,.070,.105)*(.35+.95*dif)+vec3(1.,.82,.72)*esp*.75;
  aro+=vec3(.9,.62,.34)*.16*smoothstep(.10,.0,abs(t-.5));
  float a1=smoothstep(px1,-px1,fora), a2=smoothstep(px1,-px1,dentro);
  col=mix(col,aro,a1); col=mix(col,laca,a2);
  col+=(h1(s)-.5)/255.*1.6;
  o=vec4(col,1.);
}`;

  /* Tinta do potencial, equipotenciais e a faixa onde se pode pôr peças. */
  const TOM_F = F + `
uniform vec4 u_v; uniform vec2 u_r; uniform sampler2D u_t; uniform vec4 u_q[28]; uniform int u_n; uniform vec4 u_g; uniform float u_gv,u_pot,u_ti; uniform vec4 u_a; uniform float u_aa;
float caixa(vec2 p, vec2 m, float r){ vec2 q=abs(p)-m+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
void main(){
  vec3 col=texelFetch(u_t,ivec2(gl_FragCoord.xy),0).rgb;
  vec2 d=vec2(gl_FragCoord.x,u_r.y-gl_FragCoord.y)-u_v.zw; float e2=dot(u_v.xy,u_v.xy), px1=1./sqrt(e2);
  vec2 p=vec2(u_v.x*d.x+u_v.y*d.y, -u_v.y*d.x+u_v.x*d.y)/e2;
  float b=caixa(p-vec2(50.,30.),vec2(50.,30.),2.6);
  if(b<.2){
    float v=0.; vec2 g=vec2(0.);
    for(int i=0;i<28;i++){ if(i>=u_n) break; vec2 k=p-u_q[i].xy; float r=inversesqrt(max(dot(k,k),u_q[i].w)); float f=u_q[i].z*r; v+=f; g-=f*r*r*k; }
    if(u_g.z>0. && length(p-u_g.xy)<u_g.z){ v=u_gv; g=vec2(0.); }
    float m=smoothstep(.2,-.6,b), a=abs(v), t=a/(a+.115);
    vec3 cor=v>0.?vec3(1.,.30,.17):vec3(.20,.50,1.);
    col+=cor*m*(pow(t,2.2)*mix(.34,.52,u_pot)+t*t*.05);
    col=mix(col,cor*.42+col*.35,m*u_pot*t*.42);
    if(u_pot>.01){
      float w=sign(v)*log(1.+a*22.)*2.6, dw=length(g)*22./(1.+a*22.)*2.6;   // derivada exata: nada de dFdx
      float k=abs(fract(w+.5)-.5)/max(dw,1e-5)/px1;
      float vis=smoothstep(.62,.30,dw*px1);
      col+=mix(cor,vec3(1.,.93,.86),.45)*m*u_pot*.55*smoothstep(1.35,.25,k)*vis;
    }
    if(u_aa>.01){
      vec2 h=u_a.zw*.5, c=p-u_a.xy-h; float s=caixa(c,h,1.6);
      float per=abs(c.x)/h.x>abs(c.y)/h.y?p.y:p.x;
      col+=vec3(.95,.72,.40)*u_aa*m*(.045*smoothstep(px1,-px1,s)+.62*smoothstep(.13+px1,.13,abs(s))*smoothstep(.30,.38,abs(fract(per*.42-u_ti*.12)-.5)));
    }
  }
  o=vec4(col,1.);
}`;

  /* Filamentos dourados: brilham conforme o ângulo com a luz, como fio de metal. */
  const FIO_V = V + `
/* Sem instâncias: em placas antigas, milhares de instâncias de 4 vértices custam 4× mais que índices. */
uniform highp sampler2D u_d,u_f;
uniform float u_ti,u_so; uniform float u_ap;
out vec2 v_l; out vec4 v_c; flat out vec2 v_m;
void main(){
  int id=gl_VertexID/4, c4=gl_VertexID-id*4; vec2 a=vec2((c4&1)==0?-1.:1.,c4<2?-1.:1.);
  ivec2 tc=ivec2(id&127,id>>7); vec4 i_d=texelFetch(u_d,tc,0), f0=texelFetch(u_f,tc,0);
  vec2 i_p=f0.xy; vec3 i_j=vec3(f0.zw,fract(f0.x*7.31+f0.y*3.17));
  float e=i_d.z, k=esc();
  vec2 t=normalize(gira(i_d.xy)), n=vec2(-t.y,t.x);
  float comp=i_j.x*(.62+.55*e)*k*.5, larg=max(i_j.y*k*(.75+.45*e),.62);
  vec2 s=px(i_p)+t*a.x*(comp+1.)+n*a.y*(larg+1.);
  gl_Position=tela(s);
  v_l=a*vec2(comp+1.,larg+1.); v_m=vec2(comp,larg);
  vec3 T=normalize(vec3(t,.10+.16*i_j.z)), L=normalize(vec3(-.60+u_so,-.70,.62)), H=normalize(L+vec3(0,0,1));
  float th=dot(T,H), tl=dot(T,L);
  float esp=pow(max(1.-th*th,0.),16.), dif=sqrt(max(1.-tl*tl,0.));
  vec3 ouro=mix(vec3(.50,.29,.13),vec3(.86,.59,.29),i_j.z);
  float vv=clamp(i_d.w,-1.,1.);
  ouro=mix(ouro,vv>0.?vec3(1.,.42,.26):vec3(.42,.63,1.),abs(vv)*.62);
  vec3 c=ouro*(.22+.72*dif*dif)+mix(vec3(1.,.88,.66),ouro,.25)*esp*(.25+.85*e);
  float al=(.20+.74*e)*u_ap;
  v_c=vec4(c,al);
}`;
  const FIO_F = F + `
in vec2 v_l; in vec4 v_c; flat in vec2 v_m;
void main(){
  float x=clamp(abs(v_l.x)/v_m.x,0.,1.), w=v_m.y*sqrt(max(1.-x*x*.92,0.));
  float a=smoothstep(w+.75,w-.55,abs(v_l.y))*smoothstep(v_m.x+.8,v_m.x-.6,abs(v_l.x))*v_c.a;
  if(a<.004) discard;
  float br=1.+.35*smoothstep(1.,0.,abs(v_l.y)/v_m.y);
  o=vec4(v_c.rgb*br*a,a);
}`;

  /* Sombra macia, com luz colorida quando o corpo é translúcido. */
  const SOMBRA_V = V + `
in vec2 a; in vec4 i_c; in vec4 i_e; out vec2 u; flat out vec4 v_e;
void main(){ float k=esc(), alt=i_e.y; vec2 s=px(i_c.xy)+vec2(.34,.44)*i_c.z*k*(1.+alt*1.5)+a*i_c.z*k*(1.75+alt*.5); gl_Position=tela(s); u=a*(1.75+alt*.5); v_e=vec4(i_c.w,i_e.xyz); }`;
  const SOMBRA_F = F + `
in vec2 u; flat in vec4 v_e;
void main(){
  float d=length(u), m=v_e.x, alt=v_e.z, a=smoothstep(1.55+alt*.3,.45-alt*.25,d)*(.72-alt*.22)*v_e.y;
  vec3 c=vec3(0.);
  float f=smoothstep(.75,.0,length(u-vec2(.22,.28)))*v_e.y;
  if(abs(m-3.)<.5){ a*=.45; c=vec3(.50,.72,.66)*f*.55; }
  if(abs(m-8.)<.5){ a*=.55; c=vec3(1.,.50,.10)*f*.60; }
  o=vec4(c*a,a);
}`;

  /* Corpos: esferas falsas (um quadrado cada), com textura que rola junto. */
  const CORPO_V = V + `
in vec2 a; in vec4 i_c; in vec4 i_e; in vec4 i_q; out vec2 u; flat out vec4 v_e; flat out vec4 v_q; flat out float v_p;
void main(){ float k=esc(), r=i_c.z*(1.+.07*i_e.y)*1.22; gl_Position=tela(px(i_c.xy)+a*r*k); u=a*1.22; v_e=vec4(i_c.w,i_e.x,i_e.z,i_e.w); v_q=i_q; v_p=1./(i_c.z*(1.+.07*i_e.y)*k); }`;
  const CORPO_F = F + RUIDO + `
in vec2 u; flat in vec4 v_e; flat in vec4 v_q; flat in float v_p; uniform float u_ti;
const vec3 L=vec3(-.485,-.565,.667);
vec3 rot(vec4 q, vec3 v){ return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v); }
float janela(vec3 r){ vec2 w=(r.xy-vec2(-.60,-.62))*mat2(.95,.31,-.31,.95); float b=max(abs(w.x)-.235,abs(w.y)-.20);
  return smoothstep(.045,-.02,b)*(1.-.8*smoothstep(.035,.012,abs(w.x-.02)))*(1.-.8*smoothstep(.035,.012,abs(w.y+.01)))*smoothstep(-.35,.05,r.z); }
vec3 ceu(vec3 r){ vec3 c=mix(vec3(.095,.045,.062),vec3(.34,.245,.275),smoothstep(.75,-.95,r.y+.35*r.x));
  c+=vec3(1.,.70,.38)*.30*smoothstep(.45,1.,r.y)*smoothstep(.1,-.5,r.z);
  c+=vec3(1.,.93,.86)*.16*smoothstep(.35,-.9,dot(r,vec3(.6,.7,-.3))); return c; }
float mais(vec2 p, float s){ float l=.42, w=.105; float h=max(abs(p.x)-l,abs(p.y)-w), v=max(abs(p.x)-w,abs(p.y)-l); return s>0.?min(h,v):h; }
void main(){
  float m=v_e.x, al=v_e.y, sel=v_e.w, d=length(u), borda=1.;
  float ang=atan(u.y,u.x);
  if(m>3.5&&m<4.5) borda=.93+.15*vn(vec3(cos(ang)*9.,sin(ang)*9.,v_q.x*3.+v_q.y*3.))*1.15*vn(vec3(cos(ang)*26.,sin(ang)*26.,3.));
  if(m>4.5&&m<5.5) borda=.97+.05*vn(vec3(cos(ang)*14.,sin(ang)*14.,v_q.z*4.));
  float cob=smoothstep(borda+v_p*.9,borda-v_p*.9,d);
  // anel de seleção
  float anel=sel>0.?sel*smoothstep(v_p*1.7,v_p*.5,abs(d-1.115))*.95:0.;
  if(cob<.003){ o=vec4(vec3(1.,.90,.70)*anel,anel)*al; return; }
  float z=sqrt(max(1.-d*d/(borda*borda),0.)); vec3 n=normalize(vec3(u/borda,z)), p=rot(v_q,n);
  float nl=dot(n,L), dif=max(nl,0.), fr=pow(1.-max(n.z,0.),4.), rim=1.-n.z; vec3 r=vec3(2.*n.z*n.xy,2.*n.z*n.z-1.);
  vec3 c=vec3(0.); float a=1.;
  if(m<.5){                                       // esmalte
    float s=v_e.z; vec3 b=s>0.?vec3(.92,.215,.125):vec3(.105,.36,.90), f=s>0.?vec3(.40,.030,.045):vec3(.018,.075,.36);
    c=mix(f,b,.18+.92*smoothstep(-.55,.95,nl)); c+=b*.42*smoothstep(.15,1.,dot(n,vec3(.52,.60,.42)))*rim;
    c+=ceu(r)*(.10+.75*fr)+vec3(1.,.96,.92)*janela(r)*.95;
    vec2 e=u/(.62+.38*z); float g=mais(e,s), gx=v_p*1.3; float mk=smoothstep(gx,-gx,g);
    float lu=mais(e+vec2(.028,.032),s)-g; vec3 ou=mix(vec3(.62,.38,.15),vec3(1.,.86,.58),clamp(.52+nl*.42+lu*9.,0.,1.))+vec3(1.,.9,.7)*pow(max(dot(n,normalize(L+vec3(0,0,1))),0.),18.)*.45;
    c=mix(c*(1.-.45*smoothstep(.075,.0,g)),ou,mk);
  } else if(m<2.5){                               // alumínio e cobre
    vec3 t=m<1.5?vec3(.86,.88,.91):vec3(.98,.58,.38);
    float ri=vn(vec3(length(u+vec2(.10,.14))*58.,2.,m))*.10-.05; vec3 nn=normalize(n+vec3(u*ri,0.)); vec3 rr=vec3(2.*nn.z*nn.xy,2.*nn.z*nn.z-1.);
    float h=rr.y*.8+rr.x*.45; vec3 e=mix(vec3(.98,.95,.93),vec3(.20,.135,.165),smoothstep(-.55,.42,h)); e=mix(e,vec3(.52,.36,.36),smoothstep(.45,.98,h));
    e=mix(e,vec3(.07,.04,.06),smoothstep(.16,.0,abs(h-.30))*.55);
    c=t*e*(.55+.55*smoothstep(-.6,.9,nl))+vec3(1.)*janela(rr)*.75+t*fr*.28;
  } else if(m<3.5){                               // vidro
    float bo=smoothstep(.55,1.,d); vec3 v=vec3(.60,.86,.80);
    c=v*(.10+.62*bo*bo)+vec3(.85,1.,.95)*pow(max(dot(n,vec3(.52,.60,.61)),0.),7.)*.55; c+=ceu(r)*(.12+.9*fr)+vec3(1.)*janela(r)*1.05;
    c+=vec3(.8,1.,.95)*smoothstep(.02,.0,abs(length(p.xz-vec2(.2,.1))-.35))*.05; a=.30+.62*bo;  c*=1.;
  } else if(m<4.5){                               // pele
    vec2 fl=vec2(atan(p.y,p.x)*6.,p.z*3.); float t=vn(vec3(fl.x*7.,fl.y*1.6,1.))*.6+vn(vec3(u*mat2(.8,.6,-.6,.8)*vec2(9.,46.),2.))*.6;
    float tufo=fbm(p*3.2); vec3 b=mix(vec3(.30,.20,.145),vec3(.78,.64,.50),t*.75+tufo*.35-.1);
    c=b*(.30+.85*smoothstep(-.7,1.,nl))*(.72+.45*t); c+=vec3(1.,.86,.68)*rim*rim*.28*(.5+t);
  } else if(m<5.5){                               // lã
    float ce=floor(vn(p*2.6+4.)*3.999); vec3 ax=ce<1.?normalize(vec3(1.,.35,.2)):ce<2.?normalize(vec3(-.3,1.,.4)):ce<3.?normalize(vec3(.25,-.3,1.)):normalize(vec3(.8,-.7,.3));
    float f=dot(p,ax)*13.+vn(p*4.)*1.2, w=abs(fract(f)-.5)*2., tr=sin(dot(p,cross(ax,vec3(.3,.8,.5)))*44.+f*3.)*.5+.5;
    float al2=sqrt(max(1.-w*w,0.)); vec3 b=mix(vec3(.50,.30,.055),vec3(.93,.70,.26),al2*.8+tr*.2);
    c=b*(.24+.92*smoothstep(-.6,1.,nl))*(.42+.62*al2)*(.86+.2*tr)+vec3(1.,.85,.5)*rim*rim*.14;
  } else if(m<6.5){                               // seda
    vec3 qd=p*2.1; float do1=sin(qd.x*5.5+fbm(qd*1.4)*6.5+qd.y*2.2), do2=cos(qd.x*5.5+fbm(qd*1.4)*6.5+qd.y*2.2);
    vec3 nn=normalize(n+vec3(.42*do2,.20*do2,0.)); float k=max(dot(nn,L),0.), hh=max(dot(nn,normalize(L+vec3(0,0,1))),0.);
    vec3 b=mix(vec3(.46,.27,.36),vec3(.93,.76,.78),.5+.5*do1); c=b*(.26+.72*k)+vec3(1.,.90,.88)*pow(hh,22.)*.75+vec3(.95,.72,.85)*pow(1.-max(nn.z,0.),2.)*.35;
  } else if(m<7.5){                               // madeira
    vec3 w=p*vec3(1.,1.,.32); float an=length(w.xy+vec2(.35,.2)+.10*fbm(p*2.2))*13.+fbm(p*3.)*1.3, an2=fract(an), ve=smoothstep(0.,.75,an2)*smoothstep(1.,.86,an2);
    float po=vn(vec3(p.xy*46.,p.z*5.)); vec3 b=mix(vec3(.235,.105,.050),vec3(.62,.345,.165),.25+.65*ve+.18*po-.09);
    c=b*(.26+.95*smoothstep(-.5,1.,nl))+ceu(r)*fr*.55+vec3(1.,.9,.78)*pow(max(dot(n,normalize(L+vec3(0,0,1))),0.),46.)*.42;
  } else if(m<8.5){                               // âmbar
    float tr=smoothstep(-.6,1.,dot(n,vec3(.50,.58,.64))), nu=fbm(p*2.7); c=mix(vec3(.40,.105,.006),vec3(1.,.60,.085),tr*.85+nu*.28-.05);
    vec3 bq=p*4.2+vec3(3.); vec3 bi=floor(bq); float bb=0.; if(h3(bi)>.72){ vec3 bf=fract(bq)-.5; bb=smoothstep(.30,.20,length(bf)); } c+=vec3(1.,.80,.42)*bb*.32;
    c*=.70+.42*smoothstep(-.6,.8,nl); c+=vec3(1.,.55,.10)*pow(tr,6.)*.40+ceu(r)*(.06+.7*fr)+vec3(1.,.97,.88)*janela(r)*.95;
  } else if(m<9.5){                               // isopor
    vec3 g=p*4.6, gi=floor(g-.5), gf=g-gi; float d1=9.,d2=9.; for(int i=0;i<8;i++){ vec3 k=vec3(i&1,(i>>1)&1,i>>2); vec3 b=k+vec3(h3(gi+k),h3(gi+k+11.),h3(gi+k+23.))*.62+.19-gf; float q=dot(b,b); if(q<d1){d2=d1;d1=q;}else if(q<d2)d2=q; }
    float cel=smoothstep(.0,.20,sqrt(d2)-sqrt(d1)); c=mix(vec3(.70,.67,.69),vec3(.96,.945,.93),cel*.8+.2*vn(g*3.))*(.34+.74*smoothstep(-.7,1.,nl)); c+=vec3(1.)*pow(max(dot(n,normalize(L+vec3(0,0,1))),0.),12.)*.10;
  } else if(m<10.5){                              // teflon
    float to=.5+.5*sin(acos(clamp(p.z,-1.,1.))*62.); c=mix(vec3(.50,.53,.60),vec3(.90,.92,.95),.20+.80*smoothstep(-.7,1.,nl))*(.95+.05*to); c+=vec3(.75,.85,1.)*rim*rim*.18+vec3(1.)*pow(max(dot(n,normalize(L+vec3(0,0,1))),0.),20.)*.32;
  } else {                                        // q, a partícula
    float s=v_e.z; vec3 nu=s>0.?vec3(1.,.40,.24):vec3(.28,.56,1.); vec3 ir=.5+.5*cos(6.28*(rim*.75+vec3(.0,.33,.62))+1.2);
    c=mix(vec3(1.,.95,.88),ir,.16+.18*rim)*(.42+.62*smoothstep(-.7,1.,nl)); c=mix(c,nu,smoothstep(.95,.30,d)*.16+rim*rim*.42);
    c+=vec3(1.)*janela(r)*.75; vec2 e=u*.92; float g=mais(e,s); c=mix(c,nu*.60,smoothstep(v_p*1.3,-v_p*1.3,g)); c+=nu*(.10+.05*sin(u_ti*3.));
  }
  c*=1.-.16*smoothstep(.80,1.,d);
  a*=cob; vec4 f=vec4(c*a,a); f+=vec4(vec3(1.,.90,.70)*anel,anel)*(1.-f.a);
  o=f*al;
}`;

  /* Sinais que andam pelo metal, dipolos do isolante, pontos da prévia e a sonda. */
  const MARCA_V = V + `
in vec2 a; in vec4 i_c; in vec4 i_e; out vec2 u; flat out vec4 v_e; flat out float v_p;
void main(){ float k=esc()*i_c.z; vec2 t=normalize(gira(i_e.xy)+1e-6); bool g=i_c.w>1.5&&i_c.w<2.5; vec2 e=g?mat2(t,vec2(-t.y,t.x))*a:a; gl_Position=tela(px(i_c.xy)+e*(k+1.5)); u=a*(k+1.5)/k; v_e=vec4(i_c.w,i_e.zw,0.); v_p=1./k; }`;
  const MARCA_F = F + `
in vec2 u; flat in vec4 v_e; flat in float v_p;
const vec3 P=vec3(.93,.23,.13), N=vec3(.12,.40,.95);
void main(){
  float m=v_e.x, al=v_e.y, d=length(u), g=v_p*1.1; vec3 c; float a;
  if(m<1.5){ c=m<.5?P:N; a=smoothstep(1.+g,1.-g,d); c+=vec3(.20)*smoothstep(.2,-.9,u.x+u.y);
    float s=max(abs(u.x)-.52,abs(u.y)-.14); if(m<.5) s=min(s,max(abs(u.y)-.52,abs(u.x)-.14)); c=mix(c,vec3(1.,.97,.92),smoothstep(g,-g,s)); c=mix(c,vec3(.10,.03,.05),smoothstep(.80,.98,d)*.5); }
  else if(m<2.5){ vec2 q=vec2(max(abs(u.x)-.62,0.),u.y); float s=length(q)-.34; a=smoothstep(g,-g,s); c=mix(N,P,smoothstep(-g*1.5,g*1.5,u.x)); c+=.16*smoothstep(.1,-.3,u.y); }
  else if(m<3.5){ a=smoothstep(1.+g,1.-g,d); c=vec3(1.,.90,.72); }
  else if(m>4.5){ float an=atan(u.y,u.x); a=smoothstep(g*1.5,0.,abs(d-.90)-.03)*smoothstep(.16,.24,abs(fract(an/6.2832*10.)-.5)); o=vec4(vec3(1.,.95,.84)*a,a)*al; return; }
  else { float r1=smoothstep(g*1.6,0.,abs(d-.86)-.035), r2=smoothstep(g*1.4,0.,abs(d-.18)-.03), z=smoothstep(g*1.4,0.,min(abs(u.x),abs(u.y))-.012)*step(.30,d)*step(d,.72); a=max(max(r1,r2),z); c=vec3(1.,.94,.82); float so=smoothstep(1.,.80,d)*.34; o=vec4(c*a,max(a,so))*al; return; }
  o=vec4(c*a,a)*al;
}`;

  /* Setas de força. */
  const SETA_V = V + `
in vec2 a; in vec4 i_c; in vec4 i_e; in vec4 i_q; out vec2 u; flat out vec4 v_e; flat out vec3 v_k;
void main(){ float k=esc(), l=length(i_c.zw)*k, w=i_e.w*k; vec2 t=normalize(gira(i_c.zw)+1e-6), n=vec2(-t.y,t.x); float m=w*3.4+3.;
  vec2 q=vec2(mix(-m,l+m,a.x*.5+.5),a.y*m); gl_Position=tela(px(i_c.xy)+t*q.x+n*q.y); u=q; v_e=vec4(l,w,i_q.x,i_q.y); v_k=i_e.xyz; }`;
  const SETA_F = F + `
in vec2 u; flat in vec4 v_e; flat in vec3 v_k;
void main(){
  float l=v_e.x,w=v_e.y, h=min(w*4.6,l*.62), y=abs(u.y), b=l-h;
  float s=length(vec2(u.x-clamp(u.x,0.,max(b,0.)),u.y))-w*(v_e.w>.5?.80:mix(.42,1.,clamp(u.x/max(l,1.),0.,1.))*.72);
  if(v_e.w>.5) s=max(s,(abs(fract(u.x/(w*5.4))-.5)-.29)*w*5.4);
  float t=max((u.x-b)*.42+y-h*.42, b-u.x); s=min(s,t);
  float a=smoothstep(.8,-.5,s), f=smoothstep(w*1.5+1.5,0.,s)*.55;
  vec3 c=v_k*(v_e.w>.5?1.:(.80+.28*smoothstep(w,-w,u.y))*mix(.78,1.08,clamp(u.x/max(l,1.),0.,1.)));
  o=vec4(c*a,max(a,f))*v_e.z;
}`;

  /* Fitas: linhas de campo, rastros, raios e o fio terra. */
  const FITA_V = V + `
in vec4 i_a; in vec4 i_b; out vec4 v; out vec4 c;
void main(){ float k=esc(); vec2 d=gira(i_a.zw); vec2 n=normalize(vec2(-d.y,d.x)+1e-6); float w=i_b.y*k+1.2; gl_Position=tela(px(i_a.xy)+n*i_b.x*w); v=vec4(i_b.x*w,i_b.y*k,i_b.z,0.); c=vec4(floor(i_b.w),fract(i_b.w),0.,0.); }`;
  const FITA_F = F + `
in vec4 v; in vec4 c; uniform float u_ti; uniform float u_tp;
void main(){
  float al=c.y*1.0101, id=floor(c.x+.5), y=abs(v.x), w=v.y;
  if(u_tp<.5){ float f=fract(v.z*.085-u_ti*.55), pu=smoothstep(.0,.22,f)*smoothstep(1.,.35,f); float a=smoothstep(w+.8,w-.5,y)*al*(.34+.62*pu); o=vec4(vec3(1.,.90,.74)*a,a*.8); }
  else if(u_tp<1.5){ vec3 k=id<.5?vec3(1.,.45,.28):id<1.5?vec3(.40,.64,1.):vec3(1.,.80,.48); float g=exp(-y*y/(w*w)*3.2)*al; o=vec4(k*g*.85,g*.25); }
  else if(u_tp<2.5){ float n=smoothstep(w*.30+.7,w*.30-.4,y), g=exp(-y*y/(w*w)*2.6); o=vec4((vec3(1.)*n+vec3(.55,.66,1.)*g*.65)*al,n*al*.6); }
  else { float a=smoothstep(w+.7,w-.6,y); float z=1.-v.x/w; vec3 k=mix(vec3(.38,.15,.07),vec3(1.,.66,.42),smoothstep(-.1,1.35,z)*smoothstep(2.1,1.2,z)); float fio=.86+.14*sin(v.z*9.+v.x*1.6); o=vec4(k*fio*a,a)*al; }
}`;

  /* Luz solta: faíscas, elétrons, brilho do alvo. */
  const LUZ_V = V + `
in vec2 a; in vec4 i_c; in vec4 i_e; out vec2 u; flat out vec4 v_e;
void main(){ gl_Position=tela(px(i_c.xy)+a*i_c.z*esc()); u=a; v_e=vec4(i_e.xyz,i_c.w); }`;
  const LUZ_F = F + `
in vec2 u; flat in vec4 v_e;
void main(){ float d=length(u); float g=exp(-d*d*5.)-.0067, n=smoothstep(.20,.10,d); o=vec4(v_e.rgb*max(g,0.)*.8+mix(v_e.rgb,vec3(1.),.65)*n,n*.5)*v_e.w; }`;

  /* Peças únicas: vidro, alvo, centelha, gaiola, borne do fio terra. */
  const PECA_V = V + `
in vec2 a; uniform vec4 u_c; out vec2 u; out vec2 v_s;
void main(){ vec2 s=px(u_c.xy+a*u_c.zw); gl_Position=tela(s); u=a*u_c.zw; v_s=s; }`;
  const PECA_F = F + RUIDO + `
in vec2 u; in vec2 v_s; uniform vec4 u_c; uniform vec4 u_p; uniform float u_tp,u_ti; uniform vec4 u_v; uniform vec2 u_r;
float caixa(vec2 p, vec2 m, float r){ vec2 q=abs(p)-m+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
void main(){
  float k=1./length(u_v.xy); vec2 lz=normalize(vec2(u_v.x*-.62+u_v.y*-.78, -u_v.y*-.62+u_v.x*-.78)); float ro=atan(u_v.y,u_v.x);
  if(u_tp<.5){                                    // vidro
    vec2 m=u_c.zw-2.; float s=caixa(u,m,1.1), sm=caixa(u+lz*1.3,m,1.4);
    float so=.50*smoothstep(1.5,-1.5,sm)*step(0.,s), a=smoothstep(k,-k,s);
    vec2 g=normalize(vec2(caixa(u+vec2(.04,0.),m,1.1)-caixa(u-vec2(.04,0.),m,1.1),caixa(u+vec2(0.,.04),m,1.1)-caixa(u-vec2(0.,.04),m,1.1))+1e-6);
    float bi=smoothstep(-.95,-.05,s), li=dot(g,lz);
    float re=smoothstep(.10,.0,abs(fract((v_s.x+v_s.y*.55)*.0032+.1)-.5)-.10)*.5+smoothstep(.02,.0,abs(fract((v_s.x+v_s.y*.55)*.0032+.33)-.5)-.01)*.35;
    vec3 c=vec3(.54,.72,.78)*.20+vec3(.80,.95,1.)*re*.16; float al=.52;
    c+=mix(vec3(.05,.10,.12),vec3(.92,1.,1.),smoothstep(-.7,.9,li))*bi*.72; al=mix(al,.88,bi);
    c+=vec3(1.)*smoothstep(k*1.5,0.,abs(s+.09))*(.25+.65*max(li,0.));
    o=vec4(c*a,max(al*a,so)); return;
  }
  if(u_tp<1.5){                                   // alvo
    float R=u_p.x, cap=u_p.y, d=length(u), an=atan(u.y,u.x), t=u_ti; vec3 ou=vec3(1.,.78,.44); float a=0.;
    float poco=smoothstep(R,R*.2,d);
    a+=smoothstep(.17+k,.17-k,abs(d-R))*(.82+.18*sin(an*3.-t));
    a+=smoothstep(.09+k,.09-k,abs(d-R*.70))*.55*smoothstep(.20,.30,abs(fract(an/6.2832*12.+t*.10)-.5));
    a+=smoothstep(.09+k,.09-k,abs(d-R*.42))*.75*smoothstep(.12,.22,abs(fract(an/6.2832*3.-t*.16)-.5));
    float on=fract(t*.32), rr=R*(1.55-on*.95); a+=smoothstep(.13+k,.0,abs(d-rr))*on*(1.-on)*1.5;
    a+=cap*smoothstep(1.,0.,abs(d-R*(1.+cap*1.6)))*(1.-cap)*1.6;
    float br=exp(-d*d/(R*R)*1.6)*(.34+.05*sin(t*2.)); a=min(a,1.);
    o=vec4(ou*a+vec3(1.,.55,.22)*br*.55,a*.9+poco*.34); return;
  }
  if(u_tp<2.5){                                   // centelha
    float t=u_ti, s=u_p.x; vec2 q=u*mat2(cos(t*.5-ro),sin(t*.5-ro),-sin(t*.5-ro),cos(t*.5-ro)); vec2 b=abs(q);
    float est=pow(pow(b.x+.0001,.52)+pow(b.y+.0001,.52),1./.52), a=smoothstep(1.55+k*2.,1.55-k*2.,est); q=abs(u*mat2(.7071,.7071,-.7071,.7071)*mat2(cos(t*.5-ro),sin(t*.5-ro),-sin(t*.5-ro),cos(t*.5-ro))); float es2=pow(pow(q.x+.0001,.5)+pow(q.y+.0001,.5),2.); a=max(a,smoothstep(.95+k*2.,.95-k*2.,es2)*.8);
    float d=length(u), g=exp(-d*d*.42)*(.55+.18*sin(t*3.1)); o=vec4(vec3(1.,.95,.78)*a+vec3(1.,.72,.30)*g*.7,a*.9)*s; return;
  }
  if(u_tp<3.5){                                   // gaiola
    float R=u_p.x, d=length(u), an=atan(u.y,u.x); vec2 g=u/max(d,.001); float a=0.; vec3 c=vec3(0.);
    float e=abs(d-R), w=.62; float aro=smoothstep(w+k,w-k,e); float pr=sqrt(max(1.-(e/w)*(e/w),0.)); float ld=(d-R)/w; vec3 n=normalize(vec3(g*ld,pr+.05)); float li=max(dot(n,normalize(vec3(lz,.8))),0.);
    float bar=smoothstep(.34,.40,abs(fract(an/6.2832*36.)-.5));
    c=vec3(.86,.44,.26)*(.16+.92*li)+vec3(1.,.86,.72)*pow(li,18.)*.7; c*=.66+.34*bar; c+=vec3(1.,.7,.5)*bar*.10*pr;
    float so=smoothstep(1.6,0.,abs(length(u+lz*.9)-R))*.42*(1.-aro);
    float fu=smoothstep(R,R-.4,d)*.20; float tr=smoothstep(k*1.2,0.,abs(fract((u.x+u.y)*.30)-.5)*3.2-.03)+smoothstep(k*1.2,0.,abs(fract((u.x-u.y)*.30)-.5)*3.2-.03);
    vec3 ma=vec3(.95,.56,.36)*min(tr,1.)*.16*step(d,R); o=vec4(c*aro+ma,max(max(aro,so),fu)); return;
  }
  // borne do fio terra
  float d=length(u), a=smoothstep(1.25+k,1.25-k,d); vec3 c=mix(vec3(.30,.13,.07),vec3(.98,.64,.40),smoothstep(1.3,-1.3,dot(u,-lz)))*(.75+.25*smoothstep(.2,.35,abs(d-.7))); c=mix(c,vec3(.10,.04,.05),smoothstep(.40+k,.40-k,d)); o=vec4(c*a,a)*u_p.x;
}`;

  raiz.Shaders = {
    laca: [CHEIO_V, LACA_F], tom: [CHEIO_V, TOM_F], fio: [FIO_V, FIO_F], sombra: [SOMBRA_V, SOMBRA_F], corpo: [CORPO_V, CORPO_F],
    marca: [MARCA_V, MARCA_F], seta: [SETA_V, SETA_F], fita: [FITA_V, FITA_F], luz: [LUZ_V, LUZ_F], peca: [PECA_V, PECA_F]
  };
})(window);
