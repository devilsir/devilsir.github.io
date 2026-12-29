/*
 * As luzes do palco: globo de espelhos, reflexos, fachos e estroboscópio.
 *
 * O globo é uma esfera de verdade, com um espelhinho plano por ladrilho. Os
 * reflexos que correm pela cortina e pelo rosto saem da mesma conta (a direção
 * que vai do globo até cada ponto), então giram junto com ele.
 */
(function () {
  "use strict";

  const RAIO = 0.17;
  const cor = (hex) => new THREE.Color(hex).convertSRGBToLinear();

  // Compartilhados por todos os materiais que recebem a luz do globo.
  const uniforms = {
    uGlobo: { value: new THREE.Vector3(0, 1.3, 0.2) },
    uGiro: { value: 0 },
    uForca: { value: 1 },
    uFlash: { value: 0 },
    uPenumbra: { value: 1 },
    uTempo: { value: 0 },
    uCores: { value: [cor("#ffb066"), cor("#ff5f95"), cor("#7aa2ff")] }
  };

  const GLSL = `
    uniform vec3 uGlobo; uniform float uGiro; uniform float uForca; uniform float uFlash; uniform float uPenumbra; uniform float uTempo; uniform vec3 uCores[3];
    float acaso(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
    float espelhinhos(float th,float phi,float semente){
      const float FILEIRA=.142;
      float l=phi/FILEIRA, i=floor(l), cp=cos((i+.5)*FILEIRA);
      float n=max(5.,floor(6.2831853*cp/.165));
      float c=th/6.2831853*n, j=mod(floor(c),n);
      float h=acaso(vec2(i+semente*17.,j+semente*3.)), g=acaso(vec2(j+semente,i-semente*5.));
      vec2 q=vec2((fract(c)-.5)*6.2831853/n*cp,(fract(l)-.5)*FILEIRA)+(vec2(g,h)-.5)*.055;
      float s=.010+.015*g*g; vec2 a=abs(q); float borda=.55+.55*h;
      float m=mix(max(a.x,a.y),length(q)*.82,.55)/s;
      return ((1.-smoothstep(.45,1.55,m*borda+.12))+.10*max(0.,1.-m*.28))*step(.40,h)*(.12+.88*h*h);
    }
    vec3 luzDoGlobo(vec3 p){
      vec3 d=p-uGlobo; float r=length(d); d/=r;
      float th=atan(d.x,-d.z)+uGiro, phi=asin(clamp(d.y,-1.,1.));
      vec3 c=uCores[0]*espelhinhos(th,phi,1.)+uCores[1]*espelhinhos(th+2.1,phi+.05,2.)+uCores[2]*espelhinhos(th+4.2,phi-.04,3.);
      return c*uForca/(.45+r*r*.22);
    }`;

  /* ------------------------------------------------------------------ cortina */

  function criarCortina() {
    const material = new THREE.ShaderMaterial({
      uniforms,
      depthWrite: false,
      vertexShader: `varying vec3 vP; void main(){ vec4 m=modelMatrix*vec4(position,1.); vP=m.xyz; gl_Position=projectionMatrix*viewMatrix*m; }`,
      fragmentShader: `
        precision highp float; varying vec3 vP; ${GLSL}
        void main(){
          float x=vP.x, y=vP.y;
          // pregas do veludo: largura irregular e leve ondulação na altura
          float onda=x*17.+1.7*sin(x*2.9+.6)+.8*sin(x*6.7+1.9)+.32*sin(y*1.3+x*2.1);
          float dx=17.+4.93*cos(x*2.9+.6)+5.36*cos(x*6.7+1.9);
          float prega=sin(onda), inclina=cos(onda)*dx/17.+.28*cos(onda*2.3+1.)*.6;
          vec3 N=normalize(vec3(-inclina*.95,.05*sin(y*2.+x*5.),1.));
          float funda=.22+.78*smoothstep(-1.05,.75,prega);
          float pelo=pow(1.-N.z,1.6);
          vec3 veludo=mix(vec3(.004,.030,.027),vec3(.018,.105,.088),funda);

          // poça de luz atrás do retrato e dois banhos laterais
          vec3 L=normalize(vec3(-.55,1.9,1.5)-vec3(x*.6,y,0.));
          float poca=exp(-(x*x*.36+(y-.75)*(y-.75)*.52));
          float bate=max(dot(N,L),0.);
          vec3 c=veludo*(.07+1.55*poca*bate)*funda;
          c+=vec3(.05,.21,.17)*pelo*poca*.5;
          float esq=exp(-pow(length(vec2(x+2.5,(y+.35)*.8)),2.)*.55), dir=exp(-pow(length(vec2(x-2.5,(y+.35)*.8)),2.)*.55);
          c+=uCores[1]*esq*(.028+.055*max(-N.x,0.)+.03*pelo)*funda;
          c+=uCores[2]*dir*(.034+.065*max(N.x,0.)+.03*pelo)*funda;
          c*=uPenumbra;

          // reflexos do globo dobram com o tecido
          vec3 ponto=vec3(x,y,vP.z+prega*.07);
          float roca=.35+.65*max(dot(N,normalize(uGlobo-ponto)),0.);
          c+=luzDoGlobo(ponto)*(veludo*1.1+.150)*roca*(.35+.65*funda)*1.75;

          c+=uFlash*(veludo*8.+.03)*(.22+poca)*bate*funda*1.5;
          c*=1.-.55*smoothstep(1.4,4.4,length(vec2(x*.8,y-.6)));
          c+=(acaso(gl_FragCoord.xy+fract(uTempo))-.5)*.0035;
          gl_FragColor=vec4(max(c,0.),1.);
          #include <tonemapping_fragment>
          #include <encodings_fragment>
        }`
    });
    const malha = new THREE.Mesh(new THREE.PlaneGeometry(18, 11), material);
    malha.position.set(0, 0.5, -2.1);
    malha.renderOrder = -10;
    return malha;
  }

  /* -------------------------------------------------------------------- globo */

  const REFLEXO = `
    vec3 lampada(int i){ return i==0?vec3(-.50,.42,.757):i==1?vec3(.60,.33,.728):i==2?vec3(-.66,-.34,.67):vec3(.18,-.06,.982); }
    vec3 tom(int i){ return i==0?uCores[0]:i==1?uCores[2]:i==2?uCores[1]:vec3(1.); }`;

  function criarEspelhos() {
    const P = [], N = [], M = [], A = [], I = [];
    const centros = [], normais = [];
    const fileiras = 21, passo = Math.PI / fileiras;
    const v = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
    let semente = 7;
    const sorte = () => { semente = (semente * 16807) % 2147483647; return semente / 2147483647; };
    for (let i = 0; i < fileiras; i++) {
      const phi = -Math.PI / 2 + (i + 0.5) * passo;
      const total = Math.max(4, Math.round((Math.PI * 2 * Math.cos(phi)) / passo));
      const larg = (Math.PI * 2) / total;
      for (let j = 0; j < total; j++) {
        const th = j * larg + (i % 2 ? larg / 2 : 0);
        c.set(Math.sin(th) * Math.cos(phi), Math.sin(phi), Math.cos(th) * Math.cos(phi));
        // cada espelho sai da cola com uma inclinação mínima, como num globo real
        n.copy(c).add(v.set(sorte() - 0.5, sorte() - 0.5, sorte() - 0.5).multiplyScalar(0.075)).normalize();
        const leste = new THREE.Vector3(Math.cos(th), 0, -Math.sin(th));
        const norte = new THREE.Vector3().crossVectors(c, leste).normalize();
        const la = Math.sin(larg / 2) * Math.cos(phi) * 0.93, al = Math.sin(passo / 2) * 0.93;
        const base = P.length / 3, acaso = sorte();
        [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => {
          const topo = Math.cos(phi + b * passo / 2) / Math.max(0.05, Math.cos(phi));
          v.copy(c).addScaledVector(leste, a * la * Math.min(1.25, topo)).addScaledVector(norte, b * al).multiplyScalar(RAIO);
          P.push(v.x, v.y, v.z); N.push(n.x, n.y, n.z); M.push(a, b); A.push(acaso);
        });
        I.push(base, base + 1, base + 2, base, base + 2, base + 3);
        centros.push(c.x * RAIO * 1.004, c.y * RAIO * 1.004, c.z * RAIO * 1.004);
        normais.push(n.x, n.y, n.z);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3));
    g.setAttribute("aCanto", new THREE.Float32BufferAttribute(M, 2));
    g.setAttribute("aAcaso", new THREE.Float32BufferAttribute(A, 1));
    g.setIndex(I);
    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: `attribute vec2 aCanto; attribute float aAcaso; varying vec3 vN; varying vec3 vP; varying vec2 vC; varying float vA;
        void main(){ vec4 m=modelMatrix*vec4(position,1.); vP=m.xyz; vN=mat3(modelMatrix)*normal; vC=aCanto; vA=aAcaso; gl_Position=projectionMatrix*viewMatrix*m; }`,
      fragmentShader: `
        precision highp float; varying vec3 vN; varying vec3 vP; varying vec2 vC; varying float vA; ${GLSL} ${REFLEXO}
        void main(){
          vec3 V=normalize(cameraPosition-vP), N=normalize(vN);
          // o espelho é plano, mas a borda chanfrada pega outra parte da sala
          vec2 b=smoothstep(.72,1.,abs(vC))*sign(vC);
          vec3 R=reflect(-V,normalize(N+vec3(b.x,b.y,0.)*.10));
          vec3 c=mix(vec3(.020,.030,.032),vec3(.085,.150,.142),smoothstep(-.7,.8,R.y));
          float paineis=sin(R.x*8.+R.y*3.7+1.)*sin(R.y*9.-R.z*5.+vA*1.4);
          c*=.45+1.7*smoothstep(-.15,.95,paineis);
          c+=vec3(.20,.21,.22)*vA*vA*.8;
          for(int i=0;i<4;i++){
            float k=max(dot(R,lampada(i)),0.);
            c+=tom(i)*(pow(k,5.)*.17+pow(k,34.)*.95+pow(k,420.)*7.)*(.45+.55*uForca);
          }
          c+=vec3(1.)*uFlash*(.35+pow(max(dot(R,vec3(.0,.1,.995)),0.),3.)*2.2);
          float quina=max(abs(vC.x),abs(vC.y));
          c*=1.-.5*smoothstep(.86,1.,quina);
          c*=.55+.45*max(dot(N,V),0.);
          gl_FragColor=vec4(c,1.);
          #include <tonemapping_fragment>
          #include <encodings_fragment>
        }`
    });

    // centelhas: só acendem no instante em que um espelho aponta a lâmpada para a câmera
    const gc = new THREE.BufferGeometry();
    gc.setAttribute("position", new THREE.Float32BufferAttribute(centros, 3));
    gc.setAttribute("normal", new THREE.Float32BufferAttribute(normais, 3));
    const centelhas = new THREE.Points(gc, new THREE.ShaderMaterial({
      uniforms: Object.assign({ uTamanho: { value: 100 } }, uniforms),
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `uniform float uTamanho; varying vec4 vCor; ${GLSL} ${REFLEXO}
        void main(){
          vec4 m=modelMatrix*vec4(position,1.); vec3 N=normalize(mat3(modelMatrix)*normal), V=normalize(cameraPosition-m.xyz), R=reflect(-V,N);
          vec3 c=vec3(0.); float s=0.;
          for(int i=0;i<4;i++){ float k=pow(max(dot(R,lampada(i)),0.),520.); c+=tom(i)*k; s+=k; }
          s*=.45+.55*uForca; s+=uFlash*pow(max(dot(N,V),0.),40.)*.8; c+=vec3(uFlash);
          vCor=vec4(c/max(.001,max(c.r,max(c.g,c.b))),min(1.,s));
          gl_Position=projectionMatrix*viewMatrix*m; gl_PointSize=uTamanho*(.25+.75*min(1.,s));
          if(s<.05||dot(N,V)<.05) gl_Position=vec4(2.,2.,2.,1.);
        }`,
      fragmentShader: `precision mediump float; varying vec4 vCor;
        void main(){ vec2 p=gl_PointCoord*2.-1.; vec2 a=abs(p); float d=length(p);
          float e=exp(-d*d*46.)*1.3+exp(-a.y*44.)*pow(max(0.,1.-a.x),4.)*.85+exp(-a.x*44.)*pow(max(0.,1.-a.y),4.)*.85+exp(-d*d*7.)*.13;
          gl_FragColor=vec4(mix(vCor.rgb,vec3(1.),exp(-d*d*30.))*e*vCor.a,1.); }`
    }));
    centelhas.renderOrder = 20;

    const giro = new THREE.Group();
    const miolo = new THREE.Mesh(new THREE.SphereGeometry(RAIO * 0.985, 40, 28), new THREE.MeshBasicMaterial({ color: 0x020404 }));
    giro.add(miolo, new THREE.Mesh(g, material), centelhas);
    return { giro, centelhas };
  }

  function criarGlobo(reflexo) {
    const grupo = new THREE.Group();
    const { giro, centelhas } = criarEspelhos();
    const metal = new THREE.MeshStandardMaterial({ color: 0x4b4f50, metalness: 1, roughness: 0.3, envMap: reflexo, envMapIntensity: 0.5 });
    const perfil = [[0.0, 0.052], [0.012, 0.052], [0.014, 0.036], [0.034, 0.032], [0.04, 0.014], [0.056, 0.008], [0.058, -0.004]]
      .map(([r, y]) => new THREE.Vector2(r, y));
    const tampa = new THREE.Mesh(new THREE.LatheGeometry(perfil, 36), metal);
    tampa.position.y = RAIO - 0.006;
    const argola = new THREE.Mesh(new THREE.TorusGeometry(0.013, 0.0032, 10, 24), metal);
    argola.position.y = RAIO + 0.056;
    const cabo = new THREE.Mesh(new THREE.CylinderGeometry(0.0028, 0.0028, 4, 8), metal);
    cabo.position.y = RAIO + 0.068 + 2;
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.ShaderMaterial({
      uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `varying vec2 vU; void main(){ vU=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `precision mediump float; varying vec2 vU; uniform float uFlash; uniform float uForca;
        void main(){ float d=length(vU); float a=exp(-d*d*9.)*max(0.,1.-d); gl_FragColor=vec4((vec3(.20,.25,.27)*uForca+vec3(1.)*uFlash*.9)*a*.55,1.); }`
    }));
    halo.position.z = -0.25;
    halo.renderOrder = -5;
    grupo.add(giro, tampa, argola, cabo, halo);
    return { grupo, giro, centelhas, halo };
  }

  /* ------------------------------------------------------------------- fachos */

  function criarFachos(quantos) {
    const D = [], L = [], C = [], F = [], I = [];
    const paleta = uniforms.uCores.value;
    let s = 11;
    const sorte = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    const facho = (x, y, z, fixo, c, larg) => {
      const b = D.length / 3;
      [[-1, 0], [1, 0], [1, 1], [-1, 1]].forEach(([l, t]) => { D.push(x, y, z); L.push(l, t); C.push(c.r, c.g, c.b); F.push(fixo, larg); });
      I.push(b, b + 1, b + 2, b, b + 2, b + 3);
    };
    for (let i = 0; i < quantos; i++) {
      const th = (i + sorte() * 0.7) / quantos * Math.PI * 2;
      const phi = [-0.62, -0.28, 0.1, -0.92, 0.42][i % 5] + (sorte() - 0.5) * 0.2;
      facho(th, phi, 0, 0, paleta[i % 3], 0.05 + sorte() * 0.05);
    }
    // os dois canhões que iluminam o globo, fora de quadro
    facho(-2.9, 2.35, 1.2, 1, paleta[0], 0.17);
    facho(2.9, 2.2, 1.2, 1, paleta[2], 0.17);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(D, 3));
    g.setAttribute("aLado", new THREE.Float32BufferAttribute(L, 2));
    g.setAttribute("aCor", new THREE.Float32BufferAttribute(C, 3));
    g.setAttribute("aTipo", new THREE.Float32BufferAttribute(F, 2));
    g.setIndex(I);
    const malha = new THREE.Mesh(g, new THREE.ShaderMaterial({
      uniforms, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      vertexShader: `attribute vec2 aLado; attribute vec3 aCor; attribute vec2 aTipo; varying vec2 vU; varying vec3 vCor; varying float vFixo; varying float vLonge;
        uniform vec3 uGlobo; uniform float uGiro;
        void main(){
          float th=position.x-uGiro, cp=cos(position.y); vec3 dir=vec3(sin(th)*cp,sin(position.y),-cos(th)*cp);
          float t=aLado.y; vec3 p; float w;
          if(aTipo.x>.5){ p=mix(uGlobo,position,t); dir=normalize(position-uGlobo); w=mix(aTipo.y,.035,t); }
          else { p=uGlobo+dir*(.165+t*3.1); w=.012+t*aTipo.y*2.4; }
          vec3 lado=normalize(cross(dir,cameraPosition-p)); p+=lado*aLado.x*w;
          vLonge=aTipo.x>.5?1.:1.-smoothstep(.15,.7,dir.z); vU=aLado; vCor=aCor; vFixo=aTipo.x; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
        }`,
      fragmentShader: `precision mediump float; varying vec2 vU; varying vec3 vCor; varying float vFixo; varying float vLonge; uniform float uForca; uniform float uFlash; uniform float uTempo;
        void main(){
          float m=1.-abs(vU.x); m=m*m*(3.-2.*m); float t=vU.y;
          float a=vFixo>.5? m*.10*smoothstep(0.,.05,t)*(.35+.65*(1.-t)) : m*exp(-t*2.7)*smoothstep(0.,.03,t)*.24;
          a*=vLonge; a*=.82+.18*sin(t*13.-uTempo*.9+vCor.r*7.);
          gl_FragColor=vec4((vCor*uForca+vec3(uFlash)*.8)*a,1.);
        }`
    }));
    malha.frustumCulled = false;
    malha.renderOrder = 12;
    return malha;
  }

  /* ------------------------------------------------------------ poeira no ar */

  function criarPoeira(quantos) {
    const P = [];
    for (let i = 0; i < quantos; i++) P.push(Math.random() * 5 - 2.5, Math.random() * 2.6 - 0.7, Math.random() * 2.2 - 1.4);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
    const pontos = new THREE.Points(g, new THREE.ShaderMaterial({
      uniforms: Object.assign({ uTamanho: { value: 6 } }, uniforms),
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `uniform float uTempo; uniform float uTamanho; uniform float uForca; uniform float uFlash; varying float vA;
        void main(){ vec3 p=position; float f=position.x*17.+position.y*31.;
          p.y=mod(p.y+.7+uTempo*.018,2.6)-.7; p.x+=sin(uTempo*.21+f)*.07; p.z+=cos(uTempo*.17+f)*.06;
          float b=.5+.5*sin(uTempo*.8+f*3.); vA=(.10+.5*b*b*b)*uForca+uFlash*.7;
          vec4 m=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; gl_PointSize=uTamanho*(.5+fract(f)*.9); }`,
      fragmentShader: `precision mediump float; varying float vA; void main(){ float d=length(gl_PointCoord*2.-1.); gl_FragColor=vec4(vec3(1.,.93,.82)*exp(-d*d*5.)*max(0.,1.-d)*vA*.42,1.); }`
    }));
    pontos.frustumCulled = false;
    pontos.renderOrder = 13;
    return pontos;
  }

  /* ----------------------------------------------------------- estroboscópio */

  // 2,5 disparos por segundo. A recomendação de acessibilidade é nunca passar de 3.
  const PERIODO = 0.4;

  function criarEstrobo() {
    let ligado = false, desde = 0, intensidade = 0, congelado = 0, ultimo = -1;
    return {
      get ligado() { return ligado; },
      alternar(tempo) { ligado = !ligado; desde = tempo; ultimo = -1; return ligado; },
      // devolve o ângulo que o globo deve mostrar: com o estrobo, ele só anda a cada disparo
      atualizar(tempo, dt, angulo) {
        intensidade += ((ligado ? 1 : 0) - intensidade) * Math.min(1, dt * 9);
        if (!ligado) {
          uniforms.uFlash.value *= Math.exp(-dt * 12);
          uniforms.uPenumbra.value = 1 - 0.72 * intensidade;
          return angulo;
        }
        const t = tempo - desde, n = Math.floor(t / PERIODO), fase = t - n * PERIODO;
        if (n !== ultimo) { ultimo = n; congelado = angulo; }
        uniforms.uFlash.value = Math.exp(-fase * 13);
        uniforms.uPenumbra.value = 1 - 0.72 * intensidade;
        return congelado;
      }
    };
  }

  window.Luzes = { RAIO, GLSL, uniforms, cor, criarCortina, criarGlobo, criarFachos, criarPoeira, criarEstrobo, PERIODO };
})();
