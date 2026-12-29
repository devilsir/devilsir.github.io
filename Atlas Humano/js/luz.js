// Estúdio do atlas: luzes que acompanham a câmera, reflexos de softbox e o palco sob os pés.
import {THREE as T} from './three-atlas.js';

const chave=new T.Vector3(-.62,.78,.66);
export const luzFios={direcao:{value:chave.clone().normalize()},naVista:true,altura:{value:800}};

function softboxes(){
  const c=new T.Scene(),caixa=(x,y,z,l,a,cor,f)=>{
    const o=new T.Mesh(new T.PlaneGeometry(l,a),new T.MeshBasicMaterial({color:new T.Color(cor).multiplyScalar(f),side:T.DoubleSide}));
    o.position.set(x,y,z);o.lookAt(0,0,0);c.add(o);
  };
  c.add(new T.Mesh(new T.SphereGeometry(20,24,16),new T.MeshBasicMaterial({color:0x14181d,side:T.BackSide})));
  caixa(-6,9,7,9,5,0xfff0dc,7.5);caixa(8,3,5,3,8,0xffe2c4,2.1);
  caixa(9,5,-8,3,11,0xaecbff,7);caixa(-10,4,-7,2.4,11,0xc4d8ff,4.6);caixa(0,-9,2,14,9,0x5b4638,.9);
  return c;
}
export function estudio(renderer,cena){
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
  const pm=new T.PMREMGenerator(renderer);
  cena.environment=pm.fromScene(softboxes(),.035).texture;cena.environmentIntensity=.62;pm.dispose();
  const rig=new T.Group();cena.add(rig);
  rig.add(new T.HemisphereLight(0xfff1e2,0x4a5468,.55));
  for(const [cor,forca,x,y,z] of [[0xfff0df,2.65,chave.x,chave.y,chave.z],[0xffdcc0,.62,.95,.05,.75],[0x9fc4ff,1.75,.85,.55,-1],[0xc9dcff,1.05,-.95,.35,-.9]]){
    const l=new T.DirectionalLight(cor,forca);l.position.set(x,y,z).multiplyScalar(1000);rig.add(l,l.target);
  }
  return {rig,seguir(cam){rig.quaternion.copy(cam.quaternion);rig.updateMatrixWorld(true)}};
}

// Palco: sombra de contato, poça de luz e anéis finos que se perdem no escuro.
export function palcoChao(pai,altura=0){
  const o=new T.Mesh(new T.CircleGeometry(1500,96),new T.ShaderMaterial({transparent:true,depthWrite:false,
    vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 p;
      float anel(float r,float a,float e){float d=fwidth(r);return 1.-smoothstep(e,e+d*1.4,abs(r-a));}
      void main(){
        float r=length(p);vec2 q=p-vec2(0.,-30.);
        float pe=exp(-pow(length((q-vec2(100.,-8.))/vec2(92.,150.)),2.))+exp(-pow(length((q-vec2(-100.,-8.))/vec2(92.,150.)),2.))+.55*exp(-pow(length(q/vec2(270.,210.)),2.));
        float luz=exp(-pow(r/760.,2.))*.17;
        float g=atan(p.y,p.x)*57.29578,risco=(1.-smoothstep(.10,.34,abs(fract(g/5.+.5)-.5)*5.))*step(566.,r)*step(r,584.);
        float fio=anel(r,560.,1.1)*.42+anel(r,590.,.6)*.24+risco*.30+anel(r,900.,.6)*.10;
        vec3 cor=vec3(.93,.80,.63)*luz+vec3(.86,.70,.47)*fio*exp(-pow(r/1050.,4.));
        float sombra=clamp(pe*.78,0.,.86);
        gl_FragColor=vec4(cor*(1.-sombra),clamp(luz+fio*.8+sombra,0.,1.)*(1.-smoothstep(900.,1480.,r)));
        #include <colorspace_fragment>
      }`}));
  o.rotation.x=-Math.PI/2;o.position.y=altura;o.renderOrder=-5;o.userData.ignorar=true;o.raycast=()=>{};pai.add(o);
  return o;
}

// Fundo de microscópio: células fora de foco atrás das vistas ampliadas, na cor do sistema.
export function desfoque(pai,n=54){
  const p=new Float32Array(n*3),q=new Float32Array(n);let k=4021;const r=()=>(k=(k*16807)%2147483647)/2147483647;
  for(let i=0;i<n;i++){p.set([(r()-.5)*3.4,(r()-.5)*1.7,-.55-1.1*r()],3*i);q[i]=r()}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('sorte',new T.BufferAttribute(q,1));
  const u={tempo:{value:0},pixels:{value:700},forca:{value:0},cor:{value:new T.Color(0x9c4a44)}};
  const o=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,premultipliedAlpha:true,uniforms:u,
    vertexShader:`attribute float sorte;uniform float tempo,pixels;varying float f;varying vec2 giro;
      void main(){vec3 p=position;p.x+=.05*sin(tempo*.13+sorte*50.);p.y+=.05*cos(tempo*.11+sorte*37.);f=sorte;giro=vec2(cos(sorte*20.),sin(sorte*20.));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=min(260.,pixels*(.045+.17*sorte*sorte));}`,
    fragmentShader:`uniform vec3 cor;uniform float forca;varying float f;varying vec2 giro;
      void main(){vec2 q=(gl_PointCoord-.5)*2.;q=vec2(dot(q,giro),dot(q,vec2(-giro.y,giro.x)));q.y*=1.12;float d=length(q);
        float disco=1.-smoothstep(.62,1.,d),aro=smoothstep(.45,.80,d)*(1.-smoothstep(.80,1.,d)),nucleo=1.-smoothstep(.05,.42,length(q-vec2(.18,.08)));
        gl_FragColor=vec4(cor*(disco*.55+aro*.55+nucleo*.35)*forca*(.35+.65*f),0.);
        #include <colorspace_fragment>
      }`}));
  o.frustumCulled=false;o.renderOrder=-12;o.userData.ignorar=true;o.raycast=()=>{};o.visible=false;pai.add(o);
  return {objeto:o,uniformes:u,situar(v,alto){o.position.copy(v.alvo);o.up.copy(v.up);o.lookAt(v.alvo.clone().add(v.dir));o.scale.setScalar(alto)}};
}

// Poeira iluminada: dá profundidade ao fundo quando a câmera se move.
export function poeira(pai,n=150){
  const p=new Float32Array(n*3),a=new Float32Array(n);let k=9301;const r=()=>(k=(k*16807)%2147483647)/2147483647;
  for(let i=0;i<n;i++){p.set([(r()-.5)*2200,r()*1950,(r()-.5)*1500],3*i);a[i]=r()}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('sorte',new T.BufferAttribute(a,1));
  const u={tempo:{value:0},escala:{value:1}};
  const o=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,premultipliedAlpha:true,uniforms:u,
    vertexShader:`attribute float sorte;uniform float tempo,escala;varying float f;
      void main(){vec3 p=position;p.y=mod(p.y+tempo*(6.+9.*sorte),1950.);p.x+=26.*sin(tempo*.21+sorte*40.);p.z+=22.*cos(tempo*.17+sorte*61.);
        vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;f=(.25+.75*sorte)*(.6+.4*sin(tempo*.9+sorte*90.))*smoothstep(0.,160.,p.y)*(1.-smoothstep(1750.,1950.,p.y));
        gl_PointSize=clamp((2.4+4.6*sorte*sorte)*escala/-v.z,1.,9.);}`,
    fragmentShader:`varying float f;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.86,.66)*f*.30*smoothstep(.5,.05,d),0.);
      #include <colorspace_fragment>
    }`}));
  o.frustumCulled=false;o.userData.ignorar=true;o.raycast=()=>{};pai.add(o);
  return {objeto:o,mover(t,alturaPx){u.tempo.value=t;u.escala.value=alturaPx*2.35}};
}
