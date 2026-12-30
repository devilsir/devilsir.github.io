/* Shaders da cena. Tudo usa a mesma função de fundo (sala + bancada), por isso
   o que se vê refratado no líquido e refletido no vidro é a própria cena. */
(function () {
  'use strict';

  /* Direção do sol: baixo, da esquerda e um pouco de trás. */
  const bruto = [-0.80, 0.50, -0.33], tam = Math.hypot(...bruto);
  const SOL = bruto.map(x => x / tam);
  const n = x => { const s = x.toFixed(6); return s.includes('.') ? s : s + '.'; };
  const v3 = a => `vec3(${a.map(n).join(',')})`;

  /* Área da bancada coberta pelos mapas de luz: x0, z0, largura, fundo (cm). */
  const MAPA = [-30, -26, 64, 48];
  const CAUS = [-5, -9, 24, 24];

  const PRECISAO = '#version 300 es\nprecision highp float;\nprecision highp int;\n';

  const REVELAR = `
  float chiado(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
  vec3 revelar(vec3 c){
    c=1.-exp(-c*1.28);
    c=mix(c,c*c*(3.-2.*c),.22);
    return pow(max(c,0.),vec3(1./2.2))+(chiado(gl_FragCoord.xy)-.5)/255.;
  }`;

  const FUNDO = `
  uniform sampler2D uAmb,uLuz,uCaus,uPedra;
  uniform vec3 uOlho,uSigma;
  uniform float uTempo,uAgito;
  const vec3 L=${v3(SOL)};
  const vec3 SOL=vec3(3.05,2.78,2.36);
  const vec3 CEU=vec3(.40,.45,.52);

  vec3 ambiente(vec3 d,float lod){
    float s=d.z<0.?0.:1.;
    vec2 p=d.xy/(1.+abs(d.z));
    vec3 c=textureLod(uAmb,vec2((p.x*.485+.5+s)*.5,p.y*.485+.5),lod).rgb;
    return c*c*6.;
  }
  /* Sol recortado pelos vidros da janela. */
  float janela(vec2 p){
    float t=30.+p.y;
    vec2 q=vec2(p.x-2.4242*t+74.6,1.5152*t-49.5)/vec2(33.,34.)+.5;
    vec2 f=abs(fract(q)-.5);
    vec2 b=smoothstep(vec2(.485,.48),vec2(.44,.42),f);
    vec2 lim=smoothstep(vec2(-1.04,-.12),vec2(-.94,.0),q)*smoothstep(vec2(2.04,2.04),vec2(1.94,1.9),q);
    return b.x*b.y*lim.x*lim.y;
  }
  vec2 pe(vec3 p){return p.xz-L.xz/L.y*p.y;}
  vec3 caustica(vec2 p,out float mascara){
    p+=.05*uAgito*vec2(sin(p.y*4.3+uTempo*5.),cos(p.x*4.9+uTempo*4.3));
    vec2 u=(p-vec2(${n(CAUS[0])},${n(CAUS[1])}))/vec2(${n(CAUS[2])},${n(CAUS[3])});
    vec3 c=textureLod(uCaus,u,0.).rgb;
    mascara=c.b;
    return c.r*c.r*7.*exp(-uSigma*c.g*12.);
  }
  vec3 luzMapa(vec2 p){return textureLod(uLuz,(p-vec2(${n(MAPA[0])},${n(MAPA[1])}))/vec2(${n(MAPA[2])},${n(MAPA[3])}),0.).rgb;}
  vec3 bancada(vec2 p,float lod,out float ceu){
    vec3 alb=textureLod(uPedra,p/46.,lod).rgb;alb*=alb;
    vec3 m=luzMapa(p);ceu=m.b;
    float k;vec3 c=caustica(p,k);
    vec3 sol=SOL*L.y*janela(p)*(m.r*m.g*(1.-k)+c*mix(1.,m.r,.4)*m.g);
    return alb*(sol+CEU*(.12+.88*m.b*m.b));
  }
  /* Tampo do agitador: recebe as mesmas sombras, projetadas na sua altura. */
  vec3 prato(vec3 pos){
    vec2 p=pe(pos);float k;vec3 c=caustica(p,k);
    float r=length(pos.xz);
    float ao=.60+.40*smoothstep(2.4,4.6,r);
    float aro=smoothstep(.07,.03,abs(r-4.55));
    vec3 alb=mix(vec3(.86,.865,.86),vec3(.50,.55,.57),aro*.7);
    return alb*(SOL*L.y*janela(p)*(luzMapa(p).r*(1.-k)+c)+CEU*1.05*ao);
  }
  vec3 fundo(vec3 ro,vec3 rd){
    vec3 c=ambiente(rd,0.);
    if(rd.y<-.004){
      if(ro.y>1.3){vec3 a=ro+rd*((1.3-ro.y)/rd.y);if(dot(a.xz,a.xz)<26.)return prato(a);}
      float t=-ro.y/rd.y;vec2 p=ro.xz+rd.xz*t;
      float b=smoothstep(-27.2,-24.8,p.y);
      if(b>.001){float ce;c=mix(c,bancada(p,1.5,ce),b);}
    }
    return c;
  }
  float schlick(float c,float f0){return f0+(1.-f0)*pow(clamp(1.-c,0.,1.),5.);}`;

  const S = {};

  /* ---------- sala desfocada (assada uma vez) ---------- */
  S.quarto = {
    vs: PRECISAO + `in vec2 a;out vec2 vU;void main(){vU=a*.5+.5;gl_Position=vec4(a,0.,1.);}`,
    fs: PRECISAO + `in vec2 vU;out vec4 o;
    float cx(vec2 p,vec2 a,vec2 b,float s){vec2 q=smoothstep(a-s,a+s,p)*smoothstep(b+s,b-s,p);return q.x*q.y;}
    float bola(vec2 p,vec2 c,float r,float s){return smoothstep(r+s,r-s,length(p-c));}
    vec3 atras(vec2 p){
      vec3 c=mix(vec3(.40,.46,.49),vec3(.62,.67,.69),smoothstep(.1,.75,p.x));
      c*=mix(1.08,.72,smoothstep(-.3,1.3,p.y));
      c+=vec3(.30,.29,.25)*exp(-max(p.x-.2,0.)*4.5)*.8;
      float s=.026;
      vec3 f=mix(vec3(1.35,1.52,1.30),vec3(2.35,2.55,2.75),smoothstep(-.22,.42,p.y));
      // arvores la fora
      f=mix(f,vec3(.36,.62,.36),.62*bola(p,vec2(-.62,-.20),.17,.09));
      f=mix(f,vec3(.24,.46,.30),.55*bola(p,vec2(-.48,-.26),.10,.06));
      f=mix(f,vec3(.32,.60,.42),.60*bola(p,vec2(-.27,-.23),.12,.07));
      f=mix(f,vec3(.42,.68,.38),.60*bola(p,vec2(-.95,-.14),.22,.11));
      f=mix(f,vec3(.62,.90,.56),.55*bola(p,vec2(.04,-.22),.10,.06));
      f+=vec3(1.0,.92,.62)*.42*bola(p,vec2(-.50,-.06),.036,.012);
      f+=vec3(1.0,.95,.70)*.34*bola(p,vec2(-.36,-.12),.030,.010);
      f+=vec3(.9,.95,.62)*.30*bola(p,vec2(-.70,-.10),.042,.012);
      f+=vec3(1.0,.95,.70)*.30*bola(p,vec2(-.18,-.14),.026,.010);
      f+=vec3(.95,1.0,.75)*.28*bola(p,vec2(-.02,-.15),.032,.010);
      vec2 g=(p-vec2(-1.27,-.245))/vec2(.285,.27);
      vec2 d=abs(fract(g+.5)-.5)*vec2(.285,.27);
      float barra=smoothstep(.007-s*.6,.007+s*.75,d.x)*smoothstep(.007-s*.6,.007+s*.75,d.y);
      f=mix(vec3(.24,.30,.33),f,barra);
      c=mix(c,f,cx(p,vec2(-1.27,-.245),vec2(.155,1.6),s));
      return c;
    }
    vec3 frente(vec2 p){
      vec3 c=mix(vec3(.50,.53,.55),vec3(.78,.81,.82),smoothstep(-.4,1.0,p.y));
      c=mix(c,vec3(.20,.23,.25),cx(p,vec2(-.62,-.5),vec2(-.44,1.6),.04)+cx(p,vec2(.52,-.5),vec2(.70,1.6),.04));
      c=mix(c,vec3(3.4,3.4,3.3),cx(p,vec2(-1.55,-.05),vec2(-.95,1.25),.03));
      c=mix(c,vec3(.2),cx(p,vec2(-1.27,-.1),vec2(-1.23,1.3),.012));
      c=mix(c,vec3(1.5,1.55,1.6),cx(p,vec2(.95,-.15),vec2(1.13,1.5),.03));
      c=mix(c,vec3(1.2),cx(p,vec2(-.6,1.5),vec2(.6,1.75),.05));
      return c;
    }
    void main(){
      float lado=step(.5,vU.x);
      vec2 u=vec2(fract(vU.x*2.),vU.y);
      u=(u-.5)/.485;
      float r=dot(u,u);
      vec3 d=vec3(2.*u,1.-r)/(1.+r);
      float zs=lado<.5?-d.z:d.z;                       // z real
      float zn=max(abs(zs),.02);
      vec2 p=d.xy/zn;
      vec3 c=zs<0.?atras(p):frente(p);
      vec3 cl=mix(vec3(.42,.46,.49),vec3(1.5,1.6,1.65),smoothstep(.2,.95,-d.x));
      c=mix(cl,c,smoothstep(.10,.34,abs(zs)));
      c=mix(c,vec3(.74,.77,.79),smoothstep(.72,.92,d.y));
      c=mix(c,vec3(.80,.76,.70),smoothstep(-.36,-.55,d.y));
      o=vec4(sqrt(c/6.),1.);
    }` };

  /* ---------- pedra da bancada (assada uma vez, sem emenda) ---------- */
  S.pedra = {
    vs: S.quarto.vs,
    fs: PRECISAO + `in vec2 vU;out vec4 o;
    vec2 h2(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}
    float ru(vec2 p,float per){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      float a=h2(mod(i,per)).x,b=h2(mod(i+vec2(1,0),per)).x,c=h2(mod(i+vec2(0,1),per)).x,d=h2(mod(i+1.,per)).x;
      return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
    float fbm(vec2 p,float per){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*ru(p,per);p=p*2.+7.;per*=2.;a*=.5;}return s;}
    void main(){
      vec2 p=vU;
      vec2 w=vec2(fbm(p*3.,3.),fbm(p*3.+11.,3.))-.5;
      float nuvem=fbm(p*4.+w*2.,4.);
      float veio=abs(fbm(p*3.+w*2.6+3.,3.)-.5);
      float fino=abs(fbm(p*6.+w*4.+5.,6.)-.5);
      vec3 c=mix(vec3(.80,.79,.765),vec3(.90,.895,.88),smoothstep(.3,.7,nuvem));
      c=mix(c,vec3(.60,.61,.61),.42*smoothstep(.035,.0,veio)*smoothstep(.35,.65,nuvem));
      c=mix(c,vec3(.68,.66,.62),.30*smoothstep(.02,.0,fino));
      c*=.985+.03*h2(floor(p*1024.)).x;
      o=vec4(sqrt(c),1.);
    }` };

  /* ---------- sombras macias (assadas somando muitas direções de luz) ---------- */
  S.sombra = {
    vs: PRECISAO + `in vec3 aP,aN;uniform vec3 uL;out vec3 vN;
    void main(){vN=aN;vec2 p=aP.xz-uL.xz/uL.y*aP.y;
      gl_Position=vec4((p-vec2(${n(MAPA[0])},${n(MAPA[1])}))/vec2(${n(MAPA[2])},${n(MAPA[3])})*2.-1.,0.,1.);}`,
    fs: PRECISAO + `in vec3 vN;out vec4 o;uniform vec3 uL;uniform float uModo;
    void main(){
      if(uModo<.5)o=vec4(1.,0.,1.,1.);
      else if(uModo<1.5)o=vec4(0.,1.,1.,1.);
      else{float c=abs(dot(normalize(vN),uL));o=vec4(mix(.40,.965,pow(c,.42)),1.,1.,1.);}
    }` };
  S.soma = {
    vs: S.quarto.vs,
    fs: PRECISAO + `in vec2 vU;out vec4 o;uniform sampler2D uT;uniform float uModo;
    void main(){vec3 t=texture(uT,vU).rgb;o=(uModo<.5?vec4(t.r,t.g,0.,0.):vec4(0.,0.,t.r*t.g,0.))*(5./255.);}` };

  /* ---------- parede, janela e bancada ---------- */
  S.cenario = {
    vs: PRECISAO + `in vec2 a;uniform vec3 uDir,uCima,uFrente;uniform vec4 uLente;out vec3 vR;out vec2 vU;
    void main(){vU=a;vec2 q=(a-uLente.zw)/uLente.xy;vR=uFrente+uDir*q.x+uCima*q.y;gl_Position=vec4(a,.99999,1.);}`,
    fs: PRECISAO + FUNDO + REVELAR + `in vec3 vR;in vec2 vU;out vec4 o;
    void main(){
      vec3 rd=normalize(vR);
      vec3 c=ambiente(rd,0.);
      if(rd.y<-.004){
        float t=-uOlho.y/rd.y;vec2 p=uOlho.xz+rd.xz*t;
        float fora=smoothstep(-4.,-26.,p.y)*2.6+smoothstep(14.,40.,p.y)*2.;
        float lod=max(0.,log2(t*.0062/pow(-rd.y,.6)))+fora;
        float b=smoothstep(-27.6,-24.4,p.y);
        if(b>.001){
          float ce;vec3 s=bancada(p,lod,ce);
          vec3 r=vec3(rd.x,-rd.y,rd.z);
          float F=.028+.42*pow(1.+rd.y,5.);
          s+=ambiente(r,2.6)*F*ce*ce;
          c=mix(c,s,b);
        }
      }
      float vin=1.-.16*smoothstep(.55,1.55,length(vU*vec2(.92,1.)));
      o=vec4(revelar(c*vin),1.);
    }` };

  /* ---------- metal, borracha, plástico ---------- */
  S.solido = {
    vs: PRECISAO + `in vec3 aP,aN,aC,aM;uniform mat4 uVP,uM;out vec3 vP,vN,vC,vM;
    void main(){vec4 p=uM*vec4(aP,1.);vP=p.xyz;vN=mat3(uM)*aN;vC=aC;vM=aM;gl_Position=uVP*p;}`,
    fs: PRECISAO + FUNDO + REVELAR + `in vec3 vP,vN,vC,vM;out vec4 o;
    void main(){
      vec3 V=normalize(uOlho-vP),N=normalize(vN),R=reflect(-V,N);
      float nv=max(dot(N,V),0.);vec3 c;
      if(vM.z>.5&&vM.z<1.5){
        c=prato(vP)+ambiente(R,1.2)*schlick(nv,.035)*(.35+.65*smoothstep(2.6,4.8,length(vP.xz)));
      }else if(vM.z>1.5){
        c=vC*2.6;
      }else{
        float ru=vM.x,me=vM.y;
        vec3 F0=mix(vec3(.04),vC,me);
        float nl=max(dot(N,L),0.)*janela(pe(vP));
        vec3 irr=mix(vec3(.46,.43,.39),vec3(.50,.55,.61),N.y*.5+.5);
        float jz=max(dot(N,vec3(-.36,.24,-.90))*.5+.5,0.);irr+=vec3(.62,.64,.62)*jz*jz;
        irr*=.5+.5*smoothstep(0.,3.2,vP.y);
        vec3 F=F0+(max(vec3(1.-ru),F0)-F0)*pow(1.-nv,5.);
        vec3 H=normalize(L+V);float a=max(ru*ru,.004);float nh=max(dot(N,H),0.);
        float dd=nh*nh*(a*a-1.)+1.;float D=a*a/(3.1416*dd*dd);
        c=vC*(1.-me)*(SOL*nl*.55+irr)+ambiente(R,ru*6.5)*F*(.45+.55*smoothstep(0.,2.5,vP.y))+SOL*nl*F0*min(D*.25,9.);
      }
      o=vec4(revelar(c),1.);
    }` };

  /* ---------- superfície do líquido: redemoinho e anéis das gotas ---------- */
  const ONDAS = `
  uniform vec4 uOnda[4];uniform float uGiro;
  float altura(vec2 p){
    float h=-uGiro*.24*exp(-dot(p,p)*1.3);
    for(int i=0;i<4;i++){
      float d=length(p-uOnda[i].xy),a=uOnda[i].z;
      h+=uOnda[i].w*exp(-a*2.6-d*.45)*sin(d*8.5-a*21.)*smoothstep(a*6.+.5,a*6.,d);
    }
    return h;
  }`;

  /* ---------- líquido: refração com caminho interno e lei de Beer ---------- */
  S.liquido = {
    vs: PRECISAO + ONDAS + `in vec3 a;uniform mat4 uVP;uniform vec4 uCorpo;uniform vec3 uForma;out vec3 vP;out float vTopo;
    float raio(float y){float h=y-uCorpo.x,r=uCorpo.z-uCorpo.w*h,c=uForma.x;
      if(h<c)r-=c-sqrt(max(0.,c*c-(c-h)*(c-h)));return r;}
    void main(){
      float y,r;vec2 d=vec2(cos(a.x),sin(a.x));
      if(a.z<.5){y=mix(uCorpo.x,uCorpo.y+uForma.y,a.y);r=raio(y);}
      else{r=a.y*raio(uCorpo.y+uForma.y);float m=max(0.,(r-(raio(uCorpo.y)-uForma.z))/uForma.z);
        y=uCorpo.y+uForma.y*m*m*step(.0001,a.y);if(uForma.x>0.)y+=altura(d*r)*smoothstep(1.,.8,a.y);}
      vP=vec3(d.x*r,y,d.y*r);vTopo=a.z;gl_Position=uVP*vec4(vP,1.);
    }`,
    fs: PRECISAO + FUNDO + REVELAR + ONDAS + `in vec3 vP;in float vTopo;out vec4 o;
    uniform vec4 uCorpo;uniform vec3 uForma,uSigmaG;
    uniform vec4 uBarra;            // x,z da direção, altura, raio
    uniform vec4 uGota[6];uniform float uForca[6];
    uniform float uEspuma,uFaixa;
    float lado(vec3 p,vec3 d){
      float k=uCorpo.w,R=uCorpo.z-k*(p.y-uCorpo.x);
      float A=dot(d.xz,d.xz)-k*k*d.y*d.y,B=dot(p.xz,d.xz)+k*R*d.y,C=dot(p.xz,p.xz)-R*R;
      float q=-(B+(B<0.?-1.:1.)*sqrt(max(B*B-A*C,0.)));
      float a=q/(abs(A)<1e-5?1e-5:A),b=C/(abs(q)<1e-6?1e-6:q);
      a=a>.002?a:1e5;b=b>.002?b:1e5;return min(a,b);
    }
    float barra(vec3 ro,vec3 rd,out vec3 nn){
      vec3 e=vec3(uBarra.x,0.,uBarra.y),pa=vec3(0.,uBarra.z,0.)-e,ba=2.*e,oa=ro-pa;
      float r=uBarra.w,baba=dot(ba,ba),bard=dot(ba,rd),baoa=dot(ba,oa),rdoa=dot(rd,oa),oaoa=dot(oa,oa);
      float a=baba-bard*bard,b=baba*rdoa-baoa*bard,c=baba*oaoa-baoa*baoa-r*r*baba,h=b*b-a*c;
      if(h<0.)return -1.;
      float t=(-b-sqrt(h))/a,y=baoa+t*bard;
      if(y<0.||y>baba){vec3 oc=y<=0.?oa:ro-pa-ba;b=dot(rd,oc);c=dot(oc,oc)-r*r;h=b*b-c;if(h<0.)return -1.;t=-b-sqrt(h);}
      vec3 p=ro+rd*t;nn=normalize(p-pa-ba*clamp(dot(p-pa,ba)/baba,0.,1.));
      return t;
    }
    float pluma(vec3 p){
      float s=0.,g=uTempo*2.2+length(p.xz)*1.6;
      vec2 q=mat2(cos(g),-sin(g),sin(g),cos(g))*p.xz;
      float fio=.55+.45*sin(q.x*4.2+p.y*3.1+sin(q.y*3.7+p.y*2.2)*1.4);
      for(int i=0;i<6;i++){vec3 d=p-uGota[i].xyz;d.y*=.72;s+=uForca[i]*exp(-dot(d,d)/(uGota[i].w*uGota[i].w));}
      return min(s*(.35+1.1*fio),1.);
    }
    void main(){
      vec3 rd=normalize(vP-uOlho),N;
      float k=uCorpo.w;
      if(vTopo>.5){
        float e=.035;vec2 g=vec2(0.);
        if(uForma.x>0.){float h=altura(vP.xz);g=vec2(altura(vP.xz+vec2(e,0.))-h,altura(vP.xz+vec2(0.,e))-h)/e;}
        float r=length(vP.xz),R=uCorpo.z-k*(uCorpo.y-uCorpo.x);
        float m=max(0.,(r-(R-uForma.z))/uForma.z);
        g+=vP.xz/max(r,1e-3)*m*uForma.y*2./uForma.z;
        N=normalize(vec3(-g.x,1.,-g.y));
      }else{
        N=normalize(vec3(vP.x,k*length(vP.xz),vP.z));
        float h=vP.y-uCorpo.x;
        if(h<uForma.x)N=normalize(N-vec3(0.,(uForma.x-h)/uForma.x*1.1,0.));
      }
      if(dot(N,rd)>-.02)N=normalize(N-rd*(dot(N,rd)+.02));
      vec3 d=refract(rd,N,.7502),p=vP+d*.004;
      vec3 c=vec3(.5);float len=0.,lp=0.;bool feito=false;
      for(int i=0;i<4;i++){
        float ts=lado(p,d),tp=(d.y<0.?uCorpo.x-p.y:uCorpo.y-p.y)/(abs(d.y)<1e-5?-1e-5:d.y);
        if(tp<0.)tp=1e5;
        float t=min(min(ts,tp),30.);
        if(i==0&&uBarra.w>0.){
          vec3 bn;float tb=barra(p,d,bn);
          vec3 q0=p,st=d*min(t,tb>0.?tb:t)*.2;q0+=st*(.3+.4*chiado(gl_FragCoord.xy));
          float s=0.;for(int j=0;j<5;j++){s+=pluma(q0);q0+=st;}
          lp=s*length(st);
          if(tb>0.&&tb<t){len+=tb;c=vec3(.90)*(.42+.42*max(bn.y,0.)+1.1*max(dot(bn,L),0.));feito=true;break;}
        }
        len+=t;p+=d*t;
        if(tp<ts){
          if(d.y<0.){c=uFaixa>0.?vec3(.55,.58,.58):prato(p);feito=true;break;}
          N=vec3(0.,-1.,0.);
        }else{
          N=-normalize(vec3(p.x,k*length(p.xz),p.z));
          if(uFaixa>0.&&p.z<0.&&abs(p.x)<.24){c=mix(vec3(.05,.17,.42),vec3(.93,.95,.95),smoothstep(.022,.034,abs(p.x)));feito=true;break;}
        }
        vec3 r=refract(d,N,1.333);
        if(dot(r,r)>.01){c=fundo(p,r);feito=true;break;}
        d=reflect(d,N);p+=d*.004;
      }
      if(!feito)c=ambiente(d,3.);
      len=min(len,9.);lp=min(lp,len);
      vec3 sig=uSigma*(uFaixa>0.?0.:1.);
      len=len>3.6?3.6+(len-3.6)*.42:len;lp=min(lp,len);
      c*=exp(-sig*(len-lp)-uSigmaG*lp);
      // um pouco de luz do sol espalhada dentro do líquido
      vec3 tom=exp(-mix(sig,uSigmaG,clamp(lp/len,0.,1.))*2.2);
      c+=tom*(1.-exp(-(sig.r+sig.g+sig.b)*.6))*.17;
      if(vTopo>.5){
        float F=schlick(-dot(rd,N),.02);
        vec3 R=reflect(rd,N);
        c=mix(c,ambiente(R,.5),F)+SOL*2.*pow(max(dot(R,L),0.),500.);
        float r=length(vP.xz),RR=uCorpo.z-k*(uCorpo.y-uCorpo.x);
        c*=1.-.25*smoothstep(RR-.12,RR,r);
        if(uEspuma>.01){
          vec2 q=vP.xz*5.5;vec2 id=floor(q),f=fract(q)-.5;
          vec2 rn=fract(sin(vec2(dot(id,vec2(12.9,78.2)),dot(id,vec2(39.3,11.1))))*43758.5)-.5;
          float vida=fract(rn.x*7.+uTempo*(.7+rn.y));
          float bl=length(f-rn*.4),ra=.34*sin(vida*3.14);
          float borda=smoothstep(.55,1.,r/RR)*.9+.18;
          float an=smoothstep(ra,ra-.07,bl)*(.35+.65*smoothstep(ra-.16,ra-.03,bl));
          c=mix(c,mix(vec3(1.05),c*1.25+.12,.35),an*clamp(uEspuma*borda,0.,1.));
        }
      }else{
        float topo=uCorpo.y+uForma.y-vP.y;
        c*=1.-.30*smoothstep(.12,.0,topo);
      }
      o=vec4(revelar(c),1.);
    }` };

  /* ---------- vidro fino: reflexo + borda escura ---------- */
  S.vidro = {
    vs: PRECISAO + `in vec3 aP,aN;uniform mat4 uVP;out vec3 vP,vN;void main(){vP=aP;vN=aN;gl_Position=uVP*vec4(aP,1.);}`,
    fs: PRECISAO + FUNDO + REVELAR + `in vec3 vP,vN;out vec4 o;uniform float uPeso;
    void main(){
      vec3 V=normalize(uOlho-vP),N=normalize(vN);
      float s=dot(N,V)<0.?-1.:1.;N*=s;
      float nv=max(dot(N,V),0.);
      vec3 R=reflect(-V,N);
      float F=schlick(nv,.045)*uPeso;
      vec3 r=ambiente(R,.6);
      float sol=pow(max(dot(R,L),0.),700.)*6.*janela(pe(vP));
      float b=1.-nv;float e=(.05*b+.92*pow(b,2.9))*uPeso;
      vec3 tinta=vec3(.17,.25,.27)*e;
      float a=clamp(F*.85+e,0.,1.);
      vec3 c=revelar((r*F*1.1+tinta*.9)/max(a,.001));
      o=vec4(c*a+vec3(sol),a);
    }` };

  /* ---------- vidro cheio: gota, fio e frasco âmbar ---------- */
  S.lente = {
    vs: PRECISAO + `in vec3 aP,aN;uniform mat4 uVP,uM;uniform float uTempo,uOscila;out vec3 vP,vN;
    void main(){vec4 p=uM*vec4(aP,1.);
      if(uOscila>0.){float f=(1.-aP.y);p.x+=sin(aP.y*9.+uTempo*31.)*.018*f;p.z+=cos(aP.y*7.+uTempo*27.)*.018*f;}
      vP=p.xyz;vN=normalize(mat3(uM)*(aN/max(vec3(dot(uM[0],uM[0]),dot(uM[1],uM[1]),dot(uM[2],uM[2])),1e-6)));gl_Position=uVP*p;}`,
    fs: PRECISAO + FUNDO + REVELAR + `in vec3 vP,vN;out vec4 o;uniform vec3 uTinta;
    void main(){
      vec3 V=normalize(uOlho-vP),N=normalize(vN),R=reflect(-V,N);
      float nv=max(dot(N,V),0.);
      vec3 d=refract(-V,N,.72);
      d=normalize(d-N*.55*(1.-nv*.4));
      float F=schlick(nv,.045);
      float grosso=.35+1.3*nv;
      vec3 c=fundo(vP,d)*exp(-uTinta*grosso)*(.55+.45*nv);
      c=mix(c,ambiente(R,.4),F)+SOL*1.6*pow(max(dot(R,L),0.),400.);
      o=vec4(revelar(c),1.);
    }` };

  /* ---------- gravações e rótulos ---------- */
  S.rotulo = {
    vs: PRECISAO + `in vec3 aP,aN;in vec2 aU;uniform mat4 uVP;out vec3 vP,vN;out vec2 vU;void main(){vP=aP;vN=aN;vU=aU;gl_Position=uVP*vec4(aP,1.);}`,
    fs: PRECISAO + FUNDO + REVELAR + `in vec3 vP,vN;in vec2 vU;out vec4 o;uniform sampler2D uT;
    void main(){
      vec4 t=texture(uT,vU);if(t.a<.004)discard;
      vec3 N=normalize(vN),c=t.rgb/max(t.a,.001);c=pow(c,vec3(2.2));
      vec3 luz=vec3(.62,.66,.70)+SOL*.4*max(dot(N,L),0.)*janela(pe(vP));
      o=vec4(revelar(c*luz)*t.a,t.a);
    }` };

  /* ---------- bolhas de CO2 ---------- */
  S.bolha = {
    vs: PRECISAO + `in vec2 a;in vec4 aB;uniform mat4 uVP;uniform vec3 uDir,uCima;out vec2 vU;out float vA;
    void main(){vU=a;vA=aB.w<0.?0.:1.;vec3 p=aB.xyz+(uDir*a.x+uCima*a.y)*abs(aB.w);gl_Position=uVP*vec4(p,1.);}`,
    fs: PRECISAO + `in vec2 vU;in float vA;out vec4 o;
    void main(){
      float r=length(vU);if(r>1.||vA<.5)discard;
      float aro=smoothstep(.55,.92,r)*smoothstep(1.,.9,r);
      float br=smoothstep(.34,.0,length(vU-vec2(-.34,.38)))+.45*smoothstep(.3,.0,length(vU-vec2(.36,-.42)));
      float a=clamp(aro*.55+br*.95+.10,0.,1.)*smoothstep(1.,.9,r);
      o=vec4(mix(vec3(.62,.68,.70),vec3(1.),clamp(br+.25,0.,1.))*a,a);
    }` };

  window.CenaShaders = { S, SOL, MAPA, CAUS };
})();
