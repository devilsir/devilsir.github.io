/* Hotel Alchy — motor de imagem (WebGL2 puro).
   Uma luz de sol com sombra, um mapa de luz visto de cima para as lâmpadas e o
   sombreado de contato, reflexo de estúdio para metal e louça, e vidro à parte. */
(function () {
  'use strict';
  const HA = window.HA, M = HA.M;
  const TAM_INST = 20; /* números por peça: matriz 3×4, cor+ligado, corte/realce/fase/alfa */

  const VERT = `#version 300 es
  precision highp float;
  layout(location=0) in vec3 a_p; layout(location=1) in vec4 a_n; layout(location=2) in vec4 a_c; layout(location=3) in vec4 a_q; layout(location=4) in vec2 a_u;
  layout(location=5) in vec4 i0; layout(location=6) in vec4 i1; layout(location=7) in vec4 i2; layout(location=8) in vec4 i3; layout(location=9) in vec4 i4;
  uniform mat4 u_vp; uniform vec4 u_corte; uniform float u_t, u_vento;
  #ifndef SOMBRA
  out vec3 v_p; out vec3 v_n; out vec3 v_c; out vec4 v_m; out vec2 v_u; flat out int v_x; out vec2 v_r;
  #endif
  void main(){
    float w=a_n.w, corte=i4.x, some=0.;
    if(w<-.003){ int b=int(-w*127.+.5); vec4 k=vec4((b&1)!=0,(b&2)!=0,(b&4)!=0,(b&8)!=0)*u_corte; corte=max(corte,max(max(k.x,k.y),max(k.z,k.w))); if((b&16)!=0) some=corte; w=0.; }
    vec4 q=vec4(a_p,1.); vec3 P=vec3(dot(i0,q),dot(i1,q),dot(i2,q));
    P.y=mix(P.y,some>0.?-.25:min(P.y,P.y>2.604?.40:.385),corte); /* enfeite some; o topo fica por cima do resto */
    if(w>0.){ float f=i4.z+P.x*.6+P.z*.4; P.x+=(sin(u_t*1.6+f)+.4*sin(u_t*3.7+f*2.))*w*u_vento*.09; P.z+=cos(u_t*1.25+f*1.3)*w*u_vento*.07; }
    #ifndef SOMBRA
    v_n=vec3(dot(i0.xyz,a_n.xyz),dot(i1.xyz,a_n.xyz),dot(i2.xyz,a_n.xyz));
    vec3 c=a_c.rgb*mix(vec3(1.),i3.rgb,a_q.z); v_c=c*c; v_p=P; v_u=a_u; v_m=vec4(a_q.x,a_q.y,a_c.a*i3.a,i4.w); v_x=int(a_q.w*255.+.5); v_r=vec2(i4.y,a_c.a);
    #endif
    gl_Position=u_vp*vec4(P,1.);
  }`;

  const LUZ = `
  uniform vec3 u_olho,u_solDir,u_solCor,u_ceu,u_chao; uniform sampler2D u_luz; uniform vec4 u_luzA; uniform float u_lamp,u_t; uniform vec4 u_neve;
  uniform mat4 u_solVP; uniform highp sampler2DShadow u_som; uniform vec2 u_somT;
  vec3 estudio(vec3 r,float a){ vec3 c=mix(u_chao*.7,u_ceu*1.15,smoothstep(-.3-a,.45+a,r.y));
    float cx=smoothstep(.80-a*.5,.93+a*.2,dot(r,vec3(.485,.728,.485)))+.6*smoothstep(.86-a*.5,.96+a*.2,dot(r,vec3(-.63,.55,.55)));
    return c+(u_ceu*1.6+u_solCor*.25)*cx*(1.-a*.7); }
  float sombra(vec3 p,vec3 n){ vec4 s=u_solVP*vec4(p+n*.035,1.); vec3 q=s.xyz*.5+.5; if(q.x<0.||q.y<0.||q.x>1.||q.y>1.||q.z>1.) return 1.; q.z-=.0009;
    #if TOQUES>1
    float v=0.; v+=texture(u_som,vec3(q.xy+u_somT*vec2(-.9,-.4),q.z)); v+=texture(u_som,vec3(q.xy+u_somT*vec2(.4,-.9),q.z)); v+=texture(u_som,vec3(q.xy+u_somT*vec2(.9,.4),q.z)); v+=texture(u_som,vec3(q.xy+u_somT*vec2(-.4,.9),q.z)); return v*.25;
    #else
    return texture(u_som,q);
    #endif
  }
  vec3 filme(vec3 c){ c*=.92; c=(c*(2.35*c+.06))/(c*(2.25*c+.62)+.12); return pow(clamp(c,0.,1.),vec3(1./2.2)); }`;

  const FRAG = `#version 300 es
  precision highp float; precision highp sampler2DArray;
  in vec3 v_p; in vec3 v_n; in vec3 v_c; in vec4 v_m; in vec2 v_u; flat in int v_x; in vec2 v_r; out vec4 cor;
  uniform sampler2DArray u_tex; uniform sampler2D u_atlas;
  ${LUZ}
  #ifdef CHAO
  void main(){
    vec3 N=normalize(v_n), V=normalize(u_olho-v_p), base=v_c; float asp=v_m.x; vec4 t=texture(u_tex,vec3(v_p.xz*.5,float(max(v_x-10,0))));
    if(v_x>=10){ base*=t.rgb*t.rgb*1.35; asp=clamp(asp+(t.a-.5)*.7,.06,1.); if(u_neve.x>0.&&v_x>=17&&N.y>.5){ float m=smoothstep(.05,.6,sin(v_p.x*1.7+sin(v_p.z*1.3))*.22+.5+u_neve.x*.3); base=mix(base,vec3(.60,.66,.74),m*u_neve.x); } }
    vec4 lm=texture(u_luz,(v_p.xz-u_luzA.xy)*u_luzA.zw); float ao=N.y>.5?lm.a:1., nl=max(dot(N,u_solDir),0.); if(nl>0.) nl*=sombra(v_p,N);
    vec3 lamp=lm.rgb*lm.rgb*u_lamp*(.62+.38*N.y)*1.15; vec3 dif=u_solCor*nl+mix(u_chao,u_ceu,N.y*.5+.5)*ao+lamp*mix(1.,ao,.5);
    float nv=max(dot(N,V),0.), b=1.-nv, fr=(1.-asp)*(.05+.7*b*b*b*b); cor=vec4(filme(base*dif+fr*(u_ceu*1.3*ao+lamp*.6+u_solCor*nl*.25)),1.);
  }
  #else
  void main(){
    #ifdef FANTASMA
    { ivec2 k=ivec2(gl_FragCoord.xy)&3; float d=float((k.x*2+k.y*3+(k.x^k.y)*5)%16)/16.; if(v_m.w<d+.03) discard; }
    #endif
    vec3 N=normalize(v_n), V=normalize(u_olho-v_p); if(!gl_FrontFacing) N=-N;
    vec3 base=v_c; float asp=v_m.x, met=v_m.y;
    vec2 at=v_p.xz; if(abs(N.x)>.6) at=v_p.zy; else if(abs(N.z)>.6) at=v_p.xy;
    vec2 gx=dFdx(at), gy=dFdy(at), ux=dFdx(v_u), uy=dFdy(v_u);
    if(v_x==1){ vec4 t=textureGrad(u_atlas,v_u,ux,uy); base*=t.rgb*t.rgb; }
    else if(v_x>=10){ vec4 t=textureGrad(u_tex,vec3(at*.5,float(v_x-10)),gx*.5,gy*.5); base*=t.rgb*t.rgb*1.35; asp=clamp(asp+(t.a-.5)*.7,.06,1.); }
    if(v_r.y>0.01) base*=.22+.78*v_m.z/v_r.y; /* tela ou lâmpada apagada escurece */
    if(u_neve.x>0.&&v_x>=17&&v_x<=20&&N.y>.5){ float m=smoothstep(.05,.6,sin(v_p.x*1.7+sin(v_p.z*1.3))*.22+.5+u_neve.x*.3); base=mix(base,vec3(.60,.66,.74),m*u_neve.x); }
    vec4 lm=texture(u_luz,(v_p.xz+N.xz*.34-u_luzA.xy)*u_luzA.zw);
    float perto=1.-smoothstep(.05,1.5,v_p.y), ao=mix(1.,lm.a,perto*(N.y>.5?1.:.8));
    float nl=max(dot(N,u_solDir),0.); if(nl>0.) nl*=sombra(v_p,N);
    vec3 amb=mix(u_chao,u_ceu,N.y*.5+.5)*ao;
    vec3 lamp=lm.rgb*lm.rgb*u_lamp*(.62+.38*N.y)*(1.15-.28*clamp(v_p.y-.6,0.,2.2));
    vec3 difusa=u_solCor*nl+amb+lamp*mix(1.,ao,.5);
    float nv=max(dot(N,V),0.); vec3 R=reflect(-V,N); float a2=asp*asp;
    vec3 F0=mix(vec3(.04),base,met), F=F0+(max(vec3(1.-asp),F0)-F0)*pow(1.-nv,5.);
    vec3 H=normalize(V+u_solDir); float nh=max(dot(N,H),0.), e=2./(a2*a2+.0015)-1.; float br=pow(nh,min(e,900.))*(min(e,900.)+8.)*.04;
    vec3 refl=estudio(R,asp)*(ao*.6+.4)+lamp*.7;
    vec3 c=base*(1.-met)*difusa+F*(refl*(1.-asp*.55)+u_solCor*min(br,14.)*nl);
    c+=base*v_m.z*5.5;
    if(v_r.x>0.){ c+=vec3(1.,.72,.30)*(pow(1.-nv,2.2)*.9+.10)*v_r.x*(.8+.2*sin(u_t*5.)); }
    cor=vec4(filme(c),1.);
  }
  #endif`;

  /* vidro, água e chama: mistura pré-multiplicada, sem escrever profundidade */
  const VIDRO = `#version 300 es
  precision highp float; precision highp sampler2DArray;
  in vec3 v_p; in vec3 v_n; in vec3 v_c; in vec4 v_m; in vec2 v_u; flat in int v_x; in vec2 v_r; out vec4 cor;
  ${LUZ}
  void main(){
    vec3 N=normalize(v_n), V=normalize(u_olho-v_p); if(!gl_FrontFacing) N=-N;
    vec4 lm=texture(u_luz,(v_p.xz-u_luzA.xy)*u_luzA.zw); vec3 amb=u_ceu*.8+lm.rgb*lm.rgb*u_lamp;
    if(v_x==3){ float n=pow(max(dot(N,V),0.),1.4); vec3 c=v_c*(n*2.4+.2); cor=vec4(filme(c)*n*v_m.w,0.); return; }
    if(v_x==2){ vec2 q=v_p.xz*7.; float t=u_t*1.4; N=normalize(vec3(sin(q.x+t)+sin(q.y*1.3-t*1.2)+.6*sin((q.x+q.y)*1.9+t*1.7),9.,cos(q.y+t*.9)+cos(q.x*1.2+t)+.6*cos((q.x-q.y)*2.1-t))); }
    float nv=max(dot(N,V),0.), fr=.05+.95*pow(1.-nv,4.); vec3 R=reflect(-V,N), H=normalize(V+u_solDir);
    float br=pow(max(dot(N,H),0.),220.)*9.;
    vec3 r=min(estudio(R,.05),vec3(1.1))*fr*.55+u_solCor*br*.35+amb*.02;
    vec3 c=v_c*(amb*.95+u_solCor*.30)+v_c*v_m.z*3.;
    if(v_r.x>0.) r+=vec3(1.,.72,.30)*pow(1.-nv,1.5)*.7*v_r.x;
    float corpo=clamp(v_m.x*(v_m.x<.2?.5:.92),0.,.94); cor=vec4(filme(c)*corpo+filme(r)*(1.-corpo*.5),clamp(corpo+fr*.18,0.,1.))*v_m.w;
  }`;

  const FUNDO_V = `#version 300 es
  out vec2 v; void main(){ v=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(v*2.-1.,1.,1.); }`;
  const FUNDO_F = `#version 300 es
  precision highp float; in vec2 v; out vec4 cor; uniform vec3 u_a,u_b,u_c; uniform vec4 u_astro; uniform float u_noite,u_t,u_asp;
  float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
  void main(){ vec3 c=mix(u_a,u_b,smoothstep(0.,.62,v.y)); c=mix(c,u_c,smoothstep(.5,1.05,v.y));
    vec2 q=(v-u_astro.xy)*vec2(u_asp,1.); float d=length(q); c+=mix(vec3(1.,.72,.42),vec3(.6,.72,1.),u_noite)*(exp(-d*5.)*.34)*u_astro.z;
    if(u_noite>.02){ vec2 g=v*vec2(u_asp,1.)*46.; vec2 i=floor(g); float r=h(i); vec2 o=fract(g)-vec2(h(i+3.),h(i+7.)); float s=step(.93,r)*smoothstep(.09,.0,length(o))*(.55+.45*sin(u_t*(1.+r*3.)+r*40.)); c+=s*u_noite*smoothstep(.25,.8,v.y); }
    c+=(h(gl_FragCoord.xy)-.5)/255.; cor=vec4(c,1.); }`;

  const PART_V = `#version 300 es
  layout(location=0) in vec4 a; layout(location=1) in vec4 b; layout(location=2) in vec4 c; uniform mat4 u_vp; uniform vec3 u_dx,u_dy; out vec2 v; out vec4 k; flat out vec2 m;
  void main(){ vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; float s=sin(c.y),o=cos(c.y); vec2 r=vec2(q.x*o-q.y*s,q.x*s+q.y*o); float t=abs(a.w); r.y*=c.w;
    vec3 p=a.xyz+(a.w<0.?vec3(r.x,0.,-r.y):u_dx*r.x+u_dy*r.y)*t; v=q; k=b; m=c.xz; gl_Position=u_vp*vec4(p,1.); }`;
  const PART_F = `#version 300 es
  precision highp float; in vec2 v; in vec4 k; flat in vec2 m; out vec4 cor;
  void main(){ float d=length(v), a=0.; int t=int(m.x+.5); vec3 c=k.rgb;
    if(t==0) a=pow(max(0.,1.-d),1.6);
    else if(t==1){ a=smoothstep(1.,.9,d)*smoothstep(.55,.95,d)*.8+smoothstep(.3,.0,length(v-vec2(-.35,.4)))*.9; }
    else if(t==2){ vec2 q=abs(v); a=max(0.,1.-(q.x*q.y*26.+d*1.05)); a=clamp(a*1.4,0.,1.); }
    else if(t==3){ a=smoothstep(1.,.1,d+.18*sin(v.x*4.+k.a*9.)*sin(v.y*5.))*.7; }
    else if(t==4) a=smoothstep(1.,.75,d);
    else if(t==5) a=smoothstep(1.,.0,abs(v.x))*smoothstep(1.,.3,abs(v.y));
    else if(t==6){ float w=.55*(1.-v.y*v.y); a=smoothstep(w,w-.12,abs(v.x)); c*=.8+.4*step(0.,v.x); }
    else if(t==7){ a=max(smoothstep(.34,.26,length((v-vec2(-.3,-.55))*vec2(.8,1.1))),step(abs(v.x-.02),.055)*step(abs(v.y-.05),.62)); a=max(a,smoothstep(.12,.05,abs(v.y-.55+v.x*.7))*step(.0,v.x)*step(v.x,.5)); }
    else if(t==8){ a=smoothstep(1.,.96,d)*smoothstep(.80,.86,d); a+=smoothstep(.86,.0,d)*.10; }
    else if(t==9){ vec2 q=abs(v); float e=max(q.x,q.y); a=smoothstep(1.,.97,e)*(smoothstep(.86,.90,e)+.22); }
    else if(t==10){ vec2 q=v; q.y=q.y*.95+.12-sqrt(abs(q.x))*.55; a=smoothstep(.72,.62,length(q)); }
    a*=k.a; if(a<.004) discard; cor=vec4(c*a,a*(1.-m.y)); }`;
  const SOMBRA_F = `#version 300 es
  precision mediump float; void main(){}`;

  class Motor {
    constructor(tela) {
      this.tela = tela; const gl = this.gl = tela.getContext('webgl2', { antialias: HA.antisserrilhado !== false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
      if (!gl) throw new Error('sem-webgl2');
      this.toques = 1; this.somTam = 1536; this.lotes = []; this.t = 0; this.prog = {};
      this.instante(); this.matLuz();
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.cullFace(gl.BACK);
      this.corte = [0, 0, 0, 0]; this.vento = .5; this.neve = 0;
      this.amb = { solDir: [.5, .8, .3], solCor: [1, 1, 1], ceu: [.5, .5, .5], chao: [.3, .3, .3], a: [.9, .8, .7], b: [.8, .7, .6], c: [.5, .5, .6], astro: [.7, .8, 1, 0], noite: 0, lamp: .4 };
      this.nPart = 0; this.maxPart = 900; this.part = new Float32Array(this.maxPart * 12); this.vPart = gl.createBuffer(); this.aPart = gl.createVertexArray(); gl.bindVertexArray(this.aPart); gl.bindBuffer(gl.ARRAY_BUFFER, this.vPart); gl.bufferData(gl.ARRAY_BUFFER, this.part.byteLength, gl.DYNAMIC_DRAW);
      for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, i * 16); gl.vertexAttribDivisor(i, 1); } gl.bindVertexArray(null);
      this.vazio = gl.createVertexArray();
    }
    instante() {
      const gl = this.gl, faz = (n, v, f, def) => {
        const d = '#version 300 es\n' + (def || ''), p = gl.createProgram();
        for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s.replace('#version 300 es', d)); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(n + ': ' + gl.getShaderInfoLog(o)); gl.attachShader(p, o); }
        gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(n + ': ' + gl.getProgramInfoLog(p));
        const u = {}, k = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < k; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
        if (this.prog[n]) gl.deleteProgram(this.prog[n].p); this.prog[n] = { p, u };
      };
      const T = `#define TOQUES ${this.toques}\n`;
      faz('solido', VERT, FRAG, T); faz('chao', VERT, FRAG, T + '#define CHAO\n'); faz('fantasma', VERT, FRAG, T + '#define FANTASMA\n'); faz('vidro', VERT, VIDRO, T); faz('sombra', VERT, SOMBRA_F, '#define SOMBRA\n');
      if (!this.prog.fundo) { faz('fundo', FUNDO_V, FUNDO_F); faz('part', PART_V, PART_F); }
      for (const n of ['solido', 'chao', 'fantasma', 'vidro']) { const { p, u } = this.prog[n]; gl.useProgram(p); for (const [k, i] of [['u_som', 0], ['u_luz', 1], ['u_tex', 2], ['u_atlas', 3]]) if (u[k]) gl.uniform1i(u[k], i); }
      this.fazSombra();
    }
    fazSombra() {
      const gl = this.gl, novo = () => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, this.somTam, this.somTam); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); return { t, f }; };
      if (this.somA) for (const s of [this.somA, this.somB]) { gl.deleteTexture(s.t); gl.deleteFramebuffer(s.f); }
      this.somA = novo(); this.somB = novo(); gl.bindFramebuffer(gl.FRAMEBUFFER, null); this.somVelha = true;
    }
    qualidade(toques, tam) { if (toques === this.toques && tam === this.somTam) return; this.toques = toques; this.somTam = tam; this.instante(); }

    /* textura do mapa de luz (rgb = lâmpadas, a = sombra de contato) */
    matLuz() { const gl = this.gl; this.tLuz = gl.createTexture(); this.luzA = [0, 0, 1, 1]; this.porLuz(new Uint8Array([0, 0, 0, 255]), 1, 1, 0, 0, 1, 1); }
    porLuz(px, w, h, x0, z0, lx, lz) { const gl = this.gl; gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.tLuz); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, px); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); this.luzA = [x0, z0, 1 / lx, 1 / lz]; }
    porTexturas(telas) {
      const gl = this.gl, n = telas.length, s = telas[0].width; const t = this.tTex = gl.createTexture(); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.log2(s) + 1, gl.RGBA8, s, s, n);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); telas.forEach((c, i) => gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, s, s, 1, gl.RGBA, gl.UNSIGNED_BYTE, c.dados));
      gl.generateMipmap(gl.TEXTURE_2D_ARRAY); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); this.aniso(gl.TEXTURE_2D_ARRAY, 2);
    }
    porAtlas(c) { const gl = this.gl; if (!this.tAtlas) this.tAtlas = gl.createTexture(); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, this.tAtlas); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); this.aniso(gl.TEXTURE_2D, 4); }
    aniso(alvo, n) { const gl = this.gl, e = gl.getExtension('EXT_texture_filter_anisotropic'); if (e) gl.texParameterf(alvo, e.TEXTURE_MAX_ANISOTROPY_EXT, n); }

    malha(pac) {
      const gl = this.gl, vb = gl.createBuffer(), ib = gl.createBuffer(); gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, pac.dados, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, pac.indices, gl.STATIC_DRAW);
      return { vb, ib, n: pac.n, tipo: pac.indices instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, limites: pac.limites };
    }
    soltaMalha(m) { if (m) { this.gl.deleteBuffer(m.vb); this.gl.deleteBuffer(m.ib); } }
    /* lote: todas as cópias de uma malha num desenho só */
    lote(malha, op) {
      const gl = this.gl, l = Object.assign({ malha, n: 0, cap: 0, dados: null, vidro: false, sombra: true, movel: false, fantasma: false, vivo: true }, op); l.vbo = gl.createBuffer(); l.vao = gl.createVertexArray(); gl.bindVertexArray(l.vao); gl.bindBuffer(gl.ARRAY_BUFFER, malha.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, malha.ib);
      const A = (i, n, t, norm, o) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, t, norm, 28, o); }; A(0, 3, gl.FLOAT, false, 0); A(1, 4, gl.BYTE, true, 12); A(2, 4, gl.UNSIGNED_BYTE, true, 16); A(3, 4, gl.UNSIGNED_BYTE, true, 20); A(4, 2, gl.UNSIGNED_SHORT, true, 24);
      gl.bindBuffer(gl.ARRAY_BUFFER, l.vbo); for (let i = 0; i < 5; i++) { gl.enableVertexAttribArray(5 + i); gl.vertexAttribPointer(5 + i, 4, gl.FLOAT, false, TAM_INST * 4, i * 16); gl.vertexAttribDivisor(5 + i, 1); } gl.bindVertexArray(null);
      if (!l.solto) this.lotes.push(l); return l;
    }
    soltaLote(l) { const i = this.lotes.indexOf(l); if (i >= 0) this.lotes.splice(i, 1); this.gl.deleteBuffer(l.vbo); this.gl.deleteVertexArray(l.vao); }
    zera(l) { l.n = 0; }
    poe(l, m, cor, liga, corte, realce, fase, alfa) {
      if (l.n >= l.cap) { const c = Math.max(4, l.cap * 2), d = new Float32Array(c * TAM_INST); if (l.dados) d.set(l.dados); l.dados = d; l.cap = c; l.cresceu = true; }
      const d = l.dados, o = l.n++ * TAM_INST; d[o] = m[0]; d[o + 1] = m[4]; d[o + 2] = m[8]; d[o + 3] = m[12]; d[o + 4] = m[1]; d[o + 5] = m[5]; d[o + 6] = m[9]; d[o + 7] = m[13]; d[o + 8] = m[2]; d[o + 9] = m[6]; d[o + 10] = m[10]; d[o + 11] = m[14];
      if (cor) { d[o + 12] = cor[0]; d[o + 13] = cor[1]; d[o + 14] = cor[2]; } else d[o + 12] = d[o + 13] = d[o + 14] = 1; d[o + 15] = liga === undefined ? 1 : liga; d[o + 16] = corte || 0; d[o + 17] = realce || 0; d[o + 18] = fase || 0; d[o + 19] = alfa === undefined ? 1 : alfa; l.sujo = true; return l.n - 1;
    }
    sobe(l) { if (!l.sujo) return; const gl = this.gl; gl.bindBuffer(gl.ARRAY_BUFFER, l.vbo); if (l.cresceu) { gl.bufferData(gl.ARRAY_BUFFER, l.dados.byteLength, l.movel ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); l.cresceu = false; } if (l.n) gl.bufferSubData(gl.ARRAY_BUFFER, 0, l.dados, 0, l.n * TAM_INST); l.sujo = false; }

    camera(olho, alvo, fov, asp, perto, longe) { this.olho = olho; this.ver = M.olhar(olho, alvo, [0, 1, 0]); this.proj = M.persp(fov, asp, perto || .5, longe || 120); this.vp = M.mul(this.proj, this.ver); this.dx = [this.ver[0], this.ver[4], this.ver[8]]; this.dy = [this.ver[1], this.ver[5], this.ver[9]]; this.asp = asp; }
    raio(x, y) { const i = M.inv(this.vp), f = (z) => { const w = i[3] * x + i[7] * y + i[11] * z + i[15]; return [0, 1, 2].map(k => (i[k] * x + i[4 + k] * y + i[8 + k] * z + i[12 + k]) / w); }; const a = f(-1), b = f(1), d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d); return { o: a, d: d.map(v => v / l) }; }
    naTela(p) { const m = this.vp, w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return [(m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w * .5 + .5, .5 - (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w * .5, w]; }

    solVP(centro, meio) { const d = this.amb.solDir, D = 40; const v = M.olhar([centro[0] + d[0] * D, centro[1] + d[1] * D, centro[2] + d[2] * D], centro, Math.abs(d[1]) > .97 ? [0, 0, 1] : [0, 1, 0]); return M.mul(M.orto(-meio, meio, -meio, meio, 5, 75), v); }
    comuns(pr) {
      const gl = this.gl, u = pr.u, a = this.amb; gl.useProgram(pr.p); gl.uniformMatrix4fv(u.u_vp, false, this.vp);
      if (u.u_corte) gl.uniform4fv(u.u_corte, this.corte); gl.uniform1f(u.u_t, this.t); if (u.u_vento) gl.uniform1f(u.u_vento, this.vento);
      gl.uniform3fv(u.u_olho, this.olho); gl.uniform3fv(u.u_solDir, a.solDir); gl.uniform3fv(u.u_solCor, a.solCor); gl.uniform3fv(u.u_ceu, a.ceu); gl.uniform3fv(u.u_chao, a.chao); gl.uniform4fv(u.u_luzA, this.luzA); gl.uniform1f(u.u_lamp, a.lamp);
      if (u.u_neve) gl.uniform4f(u.u_neve, this.neve, 0, 0, 0); if (u.u_solVP) gl.uniformMatrix4fv(u.u_solVP, false, this.mSol); if (u.u_somT) gl.uniform2f(u.u_somT, 1.6 / this.somTam, 1.6 / this.somTam);
    }
    texturas() { const gl = this.gl; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.somB.t); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.tLuz); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.tTex); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, this.tAtlas); }
    desenha(l) { const gl = this.gl; gl.bindVertexArray(l.vao); gl.drawElementsInstanced(gl.TRIANGLES, l.malha.n, l.malha.tipo, 0, l.n); this.chamadas++; }

    sombras(centro, meio) {
      const gl = this.gl, ch = this.amb.solDir.map(v => v.toFixed(3)).join() + this.corte.map(v => v.toFixed(2)).join() + centro + meio; if (ch !== this.somChave) { this.somChave = ch; this.somVelha = true; }
      this.mSol = this.solVP(centro, meio); const pr = this.prog.sombra; gl.useProgram(pr.p); gl.uniformMatrix4fv(pr.u.u_vp, false, this.mSol); gl.uniform4fv(pr.u.u_corte, this.corte); gl.uniform1f(pr.u.u_t, this.t); gl.uniform1f(pr.u.u_vento, 0);
      gl.viewport(0, 0, this.somTam, this.somTam); gl.disable(gl.BLEND); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.6, 3);
      const tudo = this.somVelha, n = this.somTam; let r = null; for (const [x, z, h] of this.focos || []) for (const y of [0, h || 1.9]) { const m = this.mSol, X = ((m[0] * x + m[4] * y + m[8] * z + m[12]) * .5 + .5) * n, Y = ((m[1] * x + m[5] * y + m[9] * z + m[13]) * .5 + .5) * n, k = .95 * n / (2 * meio); r = r ? [Math.min(r[0], X - k), Math.min(r[1], Y - k), Math.max(r[2], X + k), Math.max(r[3], Y + k)] : [X - k, Y - k, X + k, Y + k]; }
      if (r) r = [Math.max(0, r[0] | 0), Math.max(0, r[1] | 0), Math.min(n, Math.ceil(r[2])), Math.min(n, Math.ceil(r[3]))]; const a = this.somRet; let q = r && a ? [Math.min(r[0], a[0]), Math.min(r[1], a[1]), Math.max(r[2], a[2]), Math.max(r[3], a[3])] : r || a; this.somRet = r; if (tudo) q = [0, 0, n, n];
      if (this.somVelha) { gl.bindFramebuffer(gl.FRAMEBUFFER, this.somA.f); gl.clear(gl.DEPTH_BUFFER_BIT); for (const l of this.lotes) if (l.vivo && l.n && l.sombra && !l.movel && !l.vidro) this.desenha(l); this.somVelha = false; }
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.somA.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.somB.f); if (q && q[2] > q[0] && q[3] > q[1]) gl.blitFramebuffer(...q, ...q, gl.DEPTH_BUFFER_BIT, gl.NEAREST);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.somB.f); for (const l of this.lotes) if (l.vivo && l.n && l.sombra && l.movel && !l.vidro) this.desenha(l);
      gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    quadro(t, centro, meio) {
      const gl = this.gl; if (gl.isContextLost()) return; this.t = t; this.chamadas = 0; for (const l of this.lotes) this.sobe(l);
      gl.disable(gl.CULL_FACE); this.sombras(centro, meio);
      gl.viewport(0, 0, this.tela.width, this.tela.height); gl.clear(gl.DEPTH_BUFFER_BIT); this.texturas();
      gl.enable(gl.CULL_FACE); let pr = this.prog.solido; this.comuns(pr); /* o que cobre muita tela (piso) entra por último: o que está na frente já barrou o cálculo */
      for (const ult of [false, true]) { if (ult) this.comuns(this.prog.chao); for (const l of this.lotes) if (l.vivo && l.n && !l.vidro && !l.fantasma && !!l.fundo === ult) { if (l.duplo) gl.disable(gl.CULL_FACE); this.desenha(l); if (l.duplo) gl.enable(gl.CULL_FACE); } }
      gl.disable(gl.CULL_FACE); if (this.lotes.some(l => l.vivo && l.n && l.fantasma && !l.vidro)) { pr = this.prog.fantasma; this.comuns(pr); for (const l of this.lotes) if (l.vivo && l.n && l.fantasma && !l.vidro) this.desenha(l); }
      /* o fundo entra depois dos sólidos: só pinta o que sobrou */
      pr = this.prog.fundo; gl.useProgram(pr.p); const a = this.amb, u = pr.u; gl.uniform3fv(u.u_a, a.a); gl.uniform3fv(u.u_b, a.b); gl.uniform3fv(u.u_c, a.c); gl.uniform4fv(u.u_astro, a.astro); gl.uniform1f(u.u_noite, a.noite); gl.uniform1f(u.u_t, t); gl.uniform1f(u.u_asp, this.asp); gl.bindVertexArray(this.vazio); gl.depthMask(false); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      pr = this.prog.vidro; this.comuns(pr); for (const l of this.lotes) if (l.vivo && l.n && l.vidro) this.desenha(l);
      if (this.nPart) { pr = this.prog.part; gl.useProgram(pr.p); gl.uniformMatrix4fv(pr.u.u_vp, false, this.vp); gl.uniform3fv(pr.u.u_dx, this.dx); gl.uniform3fv(pr.u.u_dy, this.dy); gl.bindVertexArray(this.aPart); gl.bindBuffer(gl.ARRAY_BUFFER, this.vPart); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.part, 0, this.nPart * 12); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.nPart); this.chamadas++; }
      gl.disable(gl.BLEND); gl.depthMask(true); gl.bindVertexArray(null);
    }
    /* partícula: posição, tamanho (negativo = deitada no chão), cor, opacidade, tipo, giro, soma de luz, esticada */
    pinta(x, y, z, tam, r, g, b, a, tipo, giro, soma, estica) { if (this.nPart >= this.maxPart) return; const p = this.part, o = this.nPart++ * 12; p[o] = x; p[o + 1] = y; p[o + 2] = z; p[o + 3] = tam; p[o + 4] = r; p[o + 5] = g; p[o + 6] = b; p[o + 7] = a; p[o + 8] = tipo; p[o + 9] = giro || 0; p[o + 10] = soma || 0; p[o + 11] = estica || 1; }

    /* retrato de uma peça para os cartões da loja */
    retrato(lotes, lim, w, giro, alto) {
      const gl = this.gl; if (!this.fbo) { this.fbo = gl.createFramebuffer(); this.fb2 = gl.createFramebuffer(); this.rc = gl.createRenderbuffer(); this.rd = gl.createRenderbuffer(); this.r2 = gl.createRenderbuffer(); }
      if (this.fboW !== w) { this.fboW = w; const am = Math.min(4, gl.getParameter(gl.MAX_SAMPLES)); gl.bindRenderbuffer(gl.RENDERBUFFER, this.rc); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, am, gl.RGBA8, w, w); gl.bindRenderbuffer(gl.RENDERBUFFER, this.rd); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, am, gl.DEPTH_COMPONENT24, w, w); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, this.rc); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.rd); gl.bindRenderbuffer(gl.RENDERBUFFER, this.r2); gl.renderbufferStorage(gl.RENDERBUFFER, gl.RGBA8, w, w); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb2); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, this.r2); }
      const g = { amb: this.amb, olho: this.olho, ver: this.ver, proj: this.proj, vp: this.vp, luzA: this.luzA, corte: this.corte, mSol: this.mSol, asp: this.asp, neve: this.neve, dx: this.dx, dy: this.dy };
      const [a, b] = lim, c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], R = Math.max(.12, Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2), D = R / Math.sin(.2) * .93, y = giro === undefined ? .62 : giro;
      this.amb = { solDir: [.36, .74, .57], solCor: [1.75, 1.62, 1.45], ceu: [.46, .49, .55], chao: [.28, .235, .20], lamp: 0, a: [1, 1, 1], b: [1, 1, 1], c: [1, 1, 1], astro: [0, 0, 0, 0], noite: 0 }; this.corte = [0, 0, 0, 0]; this.neve = 0; this.mSol = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 9, 9, 9, 1];
      this.camera([c[0] + Math.sin(y) * D * .9, c[1] + D * (alto === undefined ? .42 : alto), c[2] + Math.cos(y) * D * .9], c, .4, 1, D * .2, D * 3); this.luzA = [1e4, 1e4, .001, .001];
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo); gl.viewport(0, 0, w, w); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); this.texturas(); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.depthMask(true); for (const l of lotes) this.sobe(l);
      this.comuns(this.prog.solido); for (const l of lotes) if (l.n && !l.vidro) this.desenha(l); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); this.comuns(this.prog.vidro); for (const l of lotes) if (l.n && l.vidro) this.desenha(l); gl.depthMask(true); gl.disable(gl.BLEND);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.fbo); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.fb2); gl.blitFramebuffer(0, 0, w, w, 0, 0, w, w, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb2); const px = new Uint8Array(w * w * 4); gl.readPixels(0, 0, w, w, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.bindFramebuffer(gl.FRAMEBUFFER, null); Object.assign(this, g);
      const cv = document.createElement('canvas'); cv.width = cv.height = w; const x = cv.getContext('2d'), im = x.createImageData(w, w); for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) { const o = ((w - 1 - j) * w + i) * 4, d = (j * w + i) * 4, al = px[o + 3] || 1; for (let k = 0; k < 3; k++) im.data[d + k] = Math.min(255, px[o + k] * 255 / al); im.data[d + 3] = px[o + 3]; } x.putImageData(im, 0, 0); return cv;
    }
  }
  HA.Motor = Motor;
})();
