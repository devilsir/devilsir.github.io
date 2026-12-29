// A figura humana comum aos dois atlas: um só corpo para roupa, pele e todas as camadas.
import {THREE as T} from './three-atlas.js';
import {vida,parsRespiro,respirar,ruido} from './vida.js';

const sat=x=>Math.min(1,Math.max(0,x));
const s=(x,a,b)=>{const f=sat((x-a)/(b-a));return f*f*(3-2*f)};
const g=x=>Math.exp(-x*x);

// contorno da mama sobre o tórax (mm)
export const seio=(x,y)=>{
  const a=(Math.abs(x)-76)/66,b=(y-1210)/71;
  const r2=a*a+b*b;
  return 136-.0019*(Math.abs(x)-58)**2-.0015*(y-1217)**2+61*Math.pow(Math.max(0,1-r2),1.27)*(1-.14*b);
};

// Deforma o corpo-base para a silhueta feminina. Todas as camadas passam por aqui,
// para que osso, músculo, gordura, pele e roupa continuem encaixados.
//   'dentro' só muda proporções laterais · 'gordura' e 'pele' ganham volume · 'roupa' acompanha com caimento
export function campoFem(x,y,z,parte='pele'){
  const ax=Math.abs(x),tronco=1-s(ax,139,199);
  let X=x*(1+.123*g((y-904)/110)*tronco-.079*g((y-1064)/103)*tronco-.104*g((y-1346)/119)*s(ax,60,161)),Z=z;
  X+=Math.sign(X)*s(y,811,450)*s(ax,2,68)*9;
  if(parte!=='dentro'){
    X+=Math.tanh(X/12)*(16*s(y,640,770)*s(y,825,786)+5*g((y-813)/31))*g(ax/117)*(parte==='roupa'?0:1);
    const frente=s(z,50,106)*tronco;
    Z-=8*g((y-1093)/155)*frente;
    Z-=7*g((y-892)/105)*s(-z,0,44)*tronco;
    if(parte==='roupa'){
      // o tecido desce a partir do ponto mais alto em vez de marcar a dobra
      const yy=y<1204?1204+(y-1204)*.42:y,q=Math.hypot((ax-70)/88,(yy-1212)/84);
      const alvo=Math.max(Z,seio(Math.sign(x)*Math.max(ax,52),yy)+3);
      Z+=(alvo-Z)*s(q,1.18,.42)*s(z,42,104);
    }else{
      const q=Math.hypot((Math.abs(X)-76)/66,(y-1210)/71);
      Z+=(seio(X,y)-(parte==='gordura'?4:0)-Z)*s(q,1.12,.66)*s(Z,42,104);
    }
  }
  if(y>1420){
    const h=s(y,1420,1480);
    X*=1-h*(.04+.08*g((y-1505)/50));
    Z-=h*(3.6*g((y-1500)/35)+1.2*g((y-1598)/24))*s(Z,90,130);
  }
  return [X,y,Z];
}

// Aplica o campo e gira as normais junto. Recalcular pela malha abriria costuras nas junções.
export function feminizar(geo,parte='pele',escala=1){
  const p=geo.attributes.position,n=geo.attributes.normal,q=new Float32Array(p.count*3),m=new Float32Array(p.count*3);
  const N=new T.Vector3(),A=new T.Vector3(),B=new T.Vector3(),e=.6;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i)*escala,y=p.getY(i)*escala,z=p.getZ(i)*escala,c=campoFem(x,y,z,parte);
    N.set(n.getX(i),n.getY(i),n.getZ(i)).normalize();
    A.set(Math.abs(N.y)>.8?1:0,Math.abs(N.y)>.8?0:1,0).cross(N).normalize();B.crossVectors(N,A);
    const a=campoFem(x+A.x*e,y+A.y*e,z+A.z*e,parte),b=campoFem(x+B.x*e,y+B.y*e,z+B.z*e,parte);
    A.set(a[0]-c[0],a[1]-c[1],a[2]-c[2]);B.set(b[0]-c[0],b[1]-c[1],b[2]-c[2]);A.cross(B).normalize();
    for(let k=0;k<3;k++)q[3*i+k]=c[k]/escala;
    A.toArray(m,3*i);
  }
  geo.setAttribute('position',new T.BufferAttribute(q,3));geo.setAttribute('normal',new T.BufferAttribute(m,3));
  geo.computeBoundingSphere();geo.computeBoundingBox();return geo;
}

// Partes da pele que a roupa deixa à mostra: cabeça, pescoço, decote e mãos (e os braços, na manga curta).
export function peleExposta(geo,escala=1,curta=false){
  const p=geo.attributes.position,ix=geo.index.array,fora=[];
  const ve=i=>{
    const x=Math.abs(p.getX(i))*escala,y=p.getY(i)*escala,z=p.getZ(i)*escala;
    if(y>1432)return true;
    if(y>1345&&Math.hypot(x/82,(z-26)/84)<1)return true;
    if(curta&&y>1296&&z>34&&y>1296+1.05*x&&x<84)return true;
    return y<(curta?1212:912)&&y>640&&x>(y>1040?152+(1210-y)*.1:175);
  };  for(let k=0;k<ix.length;k+=3)if(ve(ix[k])||ve(ix[k+1])||ve(ix[k+2]))fora.push(ix[k],ix[k+1],ix[k+2]);
  const n=new T.BufferGeometry();
  for(const a of Object.keys(geo.attributes))n.setAttribute(a,geo.attributes[a]);
  n.setIndex(fora);n.computeBoundingSphere();return n;
}

// Pele: a luz atravessa um pouco a borda da sombra, o tom varia por região e há poros de perto.
export function materialPele(escala=1,extras={},fem=false){
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.53,side:T.FrontSide,...extras});
  m.onBeforeCompile=h=>{
    respirar(h);
    h.uniforms.escalaPele={value:escala};h.uniforms.dama={value:fem?1:0};
    h.vertexShader='attribute float couro;varying float vCouro;varying vec3 vCorpo;uniform float escalaPele;\n'+h.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvCorpo=position*escalaPele;vCouro=couro;');
    h.fragmentShader='varying vec3 vCorpo;varying float vCouro;uniform float dama;\n'+ruido+h.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
        float larga=vn(vCorpo*.021),media=vn(vCorpo*.12+7.),perto=1.-smoothstep(.25,1.6,length(fwidth(vCorpo)));
        float ax=abs(vCorpo.x);
        diffuseColor.rgb*=vec3(.93,.95,1.02)*(.93+.13*larga);
        diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.08,.87,.80),.42*smoothstep(.42,.86,media));
        float extremo=smoothstep(840.,745.,vCorpo.y)*step(205.,ax)+.7*smoothstep(75.,20.,vCorpo.y);
        // sangue mais perto da superfície: maçãs do rosto, nariz, orelhas e cotovelos
        float face=step(1440.,vCorpo.y);
        float rubor=face*(exp(-pow(length(vec2(ax-41.,vCorpo.y-1546.)/vec2(19.,15.)),2.))*step(70.,vCorpo.z)
          +.8*exp(-pow(length(vec2(ax,vCorpo.y-1540.)/vec2(12.,13.)),2.))*smoothstep(140.,160.,vCorpo.z)
          +.9*smoothstep(66.,75.,ax)*step(vCorpo.y,1600.));
        rubor+=.5*exp(-pow(length(vec3(ax-206.,vCorpo.y-1100.,vCorpo.z+26.)/vec3(34.,30.,26.)),2.));
        diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.05,.80,.74),clamp(.6*extremo+.62*rubor,0.,1.));
        // sombra da sobrancelha sob os fios
        float sa=(ax-12.5)/37.,se=1591.4+mix(5.4,7.,dama)*smoothstep(-.05,.64,sa)-5.2*smoothstep(.60,1.,sa),sm=mix(1.,.66,dama)*(3.3-.4*smoothstep(.2,.6,sa)-2.1*smoothstep(.55,1.,sa));
        float sobra=face*step(82.,vCorpo.z)*smoothstep(-.02,.26,sa)*(1.-smoothstep(.92,1.02,sa))*(1.-smoothstep(sm*.55,sm*1.35,abs(vCorpo.y-se)));
        diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.34,.27,.24),.62*sobra);
        float bx=vCorpo.x/24.,arco=vCorpo.y-1512.1;
        float cima=9.2*(1.-bx*bx)*(1.-.14*exp(-pow(vCorpo.x/3.6,2.))),baixo=12.4*(1.-bx*bx);
        float labio=face*step(110.,vCorpo.z)*step(abs(bx),1.)*(arco>0.?1.-smoothstep(cima*.62,cima+1.3,arco):1.-smoothstep(baixo*.66,baixo+1.4,-arco));
        diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*mix(vec3(.88,.55,.52),vec3(.90,.44,.44),dama),mix(.70,.82,dama)*labio);
        diffuseColor.rgb*=1.-.40*labio*exp(-pow(arco/1.1,2.));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.030,.019,.013)*(.7+.6*media),.86*smoothstep(.12,.85,vCouro));`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        normal=normalize(normal+(vec3(vn(vCorpo*1.7),vn(vCorpo*1.7+19.),vn(vCorpo*1.7+41.))-.5)*.15*perto);`)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+(media-.5)*.18-.13*labio+.3*vCouro,.2,1.);')
      .replace('#include <lights_physical_pars_fragment>',`#include <lights_physical_pars_fragment>
        void RE_Direct_Pele(const in IncidentLight L,const in vec3 P,const in vec3 N,const in vec3 V,const in vec3 cN,const in PhysicalMaterial M,inout ReflectedLight r){
          RE_Direct_Physical(L,P,N,V,cN,M,r);float d=dot(N,L.direction);vec3 w=vec3(.30,.12,.07);
          vec3 e=clamp((d+w)/((1.+w)*(1.+w)),0.,1.)-clamp(d,0.,1.);r.directDiffuse+=max(e,0.)*L.color*BRDF_Lambert(M.diffuseColor);}
        #undef RE_Direct
        #define RE_Direct RE_Direct_Pele`)
      .replace('#include <opaque_fragment>',`
        float beira=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.2);
        outgoingLight+=(diffuseColor.rgb*vec3(.62,.50,.50)*.42+vec3(.020,.025,.034))*beira;
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey=()=>'pele-atlas';
  return m;
}
// Olhos: íris, pupila e esclera pintadas pela direção guardada em cada vértice.
export function prepararOlho(geo,lado,escala=1){
  const p=geo.attributes.position,d=new Float32Array(p.count*3),v=new T.Vector3();
  for(let i=0;i<p.count;i++)v.set(p.getX(i)*escala-lado*26.85,p.getY(i)*escala-1581,p.getZ(i)*escala-126).normalize().toArray(d,3*i);
  geo.setAttribute('direcao',new T.BufferAttribute(d,3));return geo;
}
export function materialOlho(){
  const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.09});
  m.onBeforeCompile=h=>{
    h.vertexShader='attribute vec3 direcao;varying vec3 vDir;\n'+h.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvDir=direcao;');
    h.fragmentShader='varying vec3 vDir;\n'+ruido+h.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec3 d=normalize(vDir);float r=length(d.xy),a=atan(d.y,d.x);
      vec3 branco=mix(vec3(.62,.57,.53),vec3(.46,.26,.22),smoothstep(.5,1.,r));
      branco*=1.-.45*smoothstep(.0,.42,d.y);
      vec3 iris=mix(vec3(.030,.012,.006),vec3(.125,.052,.020),smoothstep(.12,.36,r)*(.55+.45*vn(vec3(a*9.,r*7.,1.))));
      iris*=1.-.75*smoothstep(.36,.44,r);iris*=smoothstep(.135,.165,r);
      diffuseColor.rgb=d.z>0.?mix(iris,branco,smoothstep(.425,.455,r)):branco;`);
  };
  m.customProgramCacheKey=()=>'olho-atlas';
  return m;
}

// Corpo de vidro: só a borda da silhueta acende, para situar os órgãos no corpo.
export function materialVidro(cor=0x9fd4d6,forca=.62,miolo=.022){
  return new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,premultipliedAlpha:true,side:T.FrontSide,
    uniforms:{miolo:{value:miolo},folego:vida.folego,metro:vida.metro,cor:{value:new T.Color(cor)},forca:{value:forca},faixa:{value:new T.Vector4(-9999,-9998,9998,9999)},ate:{value:new T.Vector2(9998,9999)}},
    vertexShader:parsRespiro+`varying vec3 vN,vV;varying float vY,vX;
      void main(){vec4 p=modelViewMatrix*vec4(position,1.);p.xyz+=mat3(viewMatrix)*folegoEm((modelMatrix*vec4(position,1.)).xyz);vN=normalMatrix*normal;vV=-p.xyz;vY=position.y;vX=position.x;gl_Position=projectionMatrix*p;}`,
    fragmentShader:`uniform vec3 cor;uniform float forca,miolo;uniform vec4 faixa;uniform vec2 ate;varying vec3 vN,vV;varying float vY,vX;
      void main(){float f=1.-abs(dot(normalize(vN),normalize(vV)));
        float corte=smoothstep(faixa.x,faixa.y,vY)*(1.-smoothstep(faixa.z,faixa.w,vY))*(1.-smoothstep(ate.x,ate.y,vX));
        gl_FragColor=vec4(cor*(pow(f,2.6)*.95+miolo)*forca*corte,0.);
        #include <colorspace_fragment>
      }`});
}
