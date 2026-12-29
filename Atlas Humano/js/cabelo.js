// Cabelo, sobrancelhas e cílios da figura neutra. Os fios nascem da malha da cabeça e seguem curvas de quatro pontos (mm).
import {THREE as T} from './three-atlas.js';
import {campoFem} from './figura.js';

const sat=x=>Math.min(1,Math.max(0,x)),mix=(a,b,t)=>a+(b-a)*t;
const s=(x,a,b)=>{const f=sat((x-a)/(b-a));return f*f*(3-2*f)};
const V=(x,y,z)=>new T.Vector3(x,y,z);

// linha de implantação: altura mínima do cabelo para cada profundidade z
const linha=[[-60,1510],[-16,1512],[8,1519],[24,1536],[33,1574],[38,1592],[60,1594],[65,1568],[75,1566],[80,1606],[96,1630],[116,1645],[150,1650]];
function limite(z){
  for(let i=1;i<linha.length;i++)if(z<linha[i][0]){
    const [a,b]=linha[i-1],[c,d]=linha[i];return b+(d-b)*sat((z-a)/(c-a));
  }
  return linha.at(-1)[1];
}
export const couro=(x,y,z)=>y<1500?0:s(y-limite(z)+1.6*Math.sin(x*.9)*s(z,80,110),-3,13)*(1-s(Math.abs(x),68,72)*(1-s(y,1596,1604)));
// eixo e meia espessura da sobrancelha; a vai de 0 (perto do nariz) a 1 (cauda)
const eixoSob=(a,fem)=>1591.4+(fem?7:5.4)*s(a,-.05,.64)-(fem?5.4:5)*s(a,.60,1);
const meiaSob=(a,fem)=>(fem?.66:1)*(3.3-.4*s(a,.2,.6)-2.1*s(a,.55,1));
const sobrancelha=(x,y,z,fem)=>{
  const a=(Math.abs(x)-12.5)/37;
  if(a<-.02||a>1||z<82)return 0;
  const m=meiaSob(a,fem);
  return s(Math.abs(y-eixoSob(a,fem)),m*1.1,m*.35)*mix(.35,1,s(a,0,.24));
};

// Marca o couro cabeludo na malha para a pele escurecer sob os fios.
export function marcarCouro(geo,escala=1){
  const p=geo.attributes.position,a=new Float32Array(p.count);
  for(let i=0;i<p.count;i++)a[i]=couro(p.getX(i)*escala,p.getY(i)*escala,p.getZ(i)*escala);
  geo.setAttribute('couro',new T.BufferAttribute(a,1));return geo;
}

function sorteio(semente){let a=semente>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function semear(geo,escala,quantos,densidade,rnd){
  const p=geo.attributes.position,n=geo.attributes.normal,ix=geo.index.array,soma=[],tri=[];
  const A=V(),B=V(),C=V(),D=V();let total=0;
  for(let k=0;k<ix.length;k+=3){
    if(p.getY(ix[k])*escala<1490)continue;
    A.fromBufferAttribute(p,ix[k]).multiplyScalar(escala);B.fromBufferAttribute(p,ix[k+1]).multiplyScalar(escala);C.fromBufferAttribute(p,ix[k+2]).multiplyScalar(escala);
    const area=D.copy(B).sub(A).cross(C.clone().sub(A)).length();
    const f=densidade((A.x+B.x+C.x)/3,(A.y+B.y+C.y)/3,(A.z+B.z+C.z)/3);
    if(f<=0)continue;
    total+=area*f;soma.push(total);tri.push(k);
  }
  const pontos=[];
  for(let i=0;i<quantos&&total;i++){
    const alvo=rnd()*total;let a=0,b=soma.length-1;
    while(a<b){const m=a+b>>1;if(soma[m]<alvo)a=m+1;else b=m}
    let u=rnd(),v=rnd();if(u+v>1){u=1-u;v=1-v}
    const k=tri[a],P=V(),N=V();
    for(const [j,w] of [[0,1-u-v],[1,u],[2,v]]){
      const id=ix[k+j];P.add(A.fromBufferAttribute(p,id).multiplyScalar(w*escala));N.add(B.set(n.getX(id),n.getY(id),n.getZ(id)).multiplyScalar(w));
    }
    pontos.push([P,N.normalize()]);
  }
  return pontos;
}

// cada fio: quatro pontos de controle, largura e tom
function fita(lista,seg){
  const v=[],ix=[],g=new T.InstancedBufferGeometry(),a=new Float32Array(lista.length*14);
  for(let i=0;i<=seg;i++){v.push(-1,i/seg,0,1,i/seg,0);if(i<seg){const k=2*i;ix.push(k,k+1,k+2,k+1,k+3,k+2)}}
  lista.forEach(([p,q,r,t,largura,tom],i)=>a.set([p.x,p.y,p.z,q.x,q.y,q.z,r.x,r.y,r.z,t.x,t.y,t.z,largura,tom],14*i));
  g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);
  const b=new T.InstancedInterleavedBuffer(a,14);
  for(const [nome,t,o] of [['p0',3,0],['p1',3,3],['p2',3,6],['p3',3,9],['par',2,12]])g.setAttribute(nome,new T.InterleavedBufferAttribute(b,t,o));
  g.instanceCount=lista.length;g.userData.total=lista.length;return g;
}
function materialFios(cor,luz){
  const m=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:true,
    uniforms:{cor:{value:new T.Color(cor)},luz:luz.direcao,naVista:{value:luz.naVista?1:0},altura:luz.altura,engrossa:{value:1}},
    vertexShader:`
      attribute vec3 p0,p1,p2,p3;attribute vec2 par;uniform float altura,engrossa;
      varying vec3 vT,vV,vN;varying float vt,tom,cobre;
      void main(){
        float t=position.y,u=1.-t;
        vec3 c=u*u*u*p0+3.*u*u*t*p1+3.*u*t*t*p2+t*t*t*p3;
        vec3 tg=3.*u*u*(p1-p0)+6.*u*t*(p2-p1)+3.*t*t*(p3-p2)+vec3(1e-4);
        vec4 mv=modelViewMatrix*vec4(c,1.);
        float esc=length(modelViewMatrix[0].xyz);
        vec3 Tv=normalize(mat3(modelViewMatrix)*tg),S=normalize(cross(Tv,-normalize(mv.xyz)));
        float larg=par.x*esc*engrossa*mix(1.,.16,t*t*t),px=-mv.z*2./(projectionMatrix[1][1]*altura),w=max(larg,px*1.02);
        cobre=clamp(larg/w,0.,1.);
        mv.xyz+=S*position.x*w*.5;
        vT=Tv;vV=-normalize(mv.xyz);vN=normalize(mat3(modelViewMatrix)*(c-vec3(0.,1600.,42.)));vt=t;tom=par.y;
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader:`uniform vec3 cor,luz;uniform float naVista;varying vec3 vT,vV,vN;varying float vt,tom,cobre;
      // dois reflexos: um neutro, junto da raiz, e outro na cor do fio, mais aberto
      float brilho(vec3 T,vec3 L,float e){vec3 h=normalize(L+vV);float d=dot(T,h);return pow(max(1.-d*d,0.),e);}
      void main(){
        vec3 L=normalize(naVista>.5?luz:(viewMatrix*vec4(luz,0.)).xyz),R=normalize(vec3(.75,.35,-.62));
        float lado=.26+.74*smoothstep(-.30,.75,dot(vN,L)),a=sqrt(max(1.-pow(dot(vT,L),2.),0.));
        vec3 c=cor*tom,T1=normalize(vT+vN*.10),T2=normalize(vT-vN*.16);
        vec3 o=c*(.24+1.15*a*lado)*mix(.42,1.16,smoothstep(0.,.75,vt));
        o+=vec3(.062,.054,.046)*brilho(T1,L,70.)*lado*tom+c*2.6*brilho(T2,L,14.)*lado;
        o+=vec3(.026,.032,.042)*brilho(vT,R,20.)*smoothstep(0.,.85,1.-dot(vN,vV));
        gl_FragColor=vec4(o,clamp(cobre*1.3,0.,1.));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`});
  m.userData.fios=true;return m;
}

// Junta os fios em mechas: a ponta de cada um se aproxima da ponta do guia mais próximo.
function emMechas(raizes,guias,forma,junta,rnd){
  const lados=new Map(),casa=v=>Math.round(v/14)+64,chave=(a,b,c)=>(a*512+b)*512+c,prontos=guias.map(([p,n])=>({p,f:forma(p,n,.5),tom:.72+.62*rnd()}));
  for(const g of prontos){const k=chave(casa(g.p.x),casa(g.p.y),casa(g.p.z));if(!lados.has(k))lados.set(k,[]);lados.get(k).push(g)}
  return raizes.map(([p,n])=>{
    const f=forma(p,n,rnd());let melhor=null,d=1e9;
    const a=casa(p.x),b=casa(p.y),c=casa(p.z);
    for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(let k=-1;k<2;k++)for(const g of lados.get(chave(a+i,b+j,c+k))||[]){const q=g.p.distanceToSquared(p);if(q<d){d=q;melhor=g}}
    let tom=.62+.7*rnd();
    if(melhor){
      const k=junta(p),dif=p.clone().sub(melhor.p);
      f[2].lerp(melhor.f[2].clone().addScaledVector(dif,.55),k*.7);f[3].lerp(melhor.f[3].clone().addScaledVector(dif,.22),k);
      tom=mix(tom,melhor.tom,.62);
    }
    f[5]=tom;return f;
  });
}

const guardados=new Map(),COR=0x1f150f,CASTANHO=0x35210f;
function cabeloCurto(geo,escala,rnd){
  const um=()=>2*rnd()-1;
  const forma=(p,n,r)=>{
    const topo=s(p.y,1618,1662)*(1-.55*s(Math.abs(p.x),40,62)),frente=s(p.z,70,122)*topo;
    // no alto o cabelo vai para trás e para o lado; nas laterais desce bem curto, em degradê
    const rumo=V(.34+.25*um(),-.95*(1-topo),-1*topo-.36*(1-topo)).add(V(0,.55*frente,0));
    rumo.addScaledVector(n,-rumo.dot(n)*(1-.55*frente)).normalize();
    const lado=mix(1.6,8.5,s(p.y,1536,1632)),L=mix(lado,31+7*frente,topo)*(.72+.42*r);
    const alto=mix(.30,.46,topo)+.26*frente,volta=L*L/165;
    const solto=V(um(),um(),um()).multiplyScalar(L*.05);
    return [p.clone().addScaledVector(n,-.4),
      p.clone().addScaledVector(rumo,L*.20).addScaledVector(n,L*alto),
      p.clone().addScaledVector(rumo,L*.62).addScaledVector(n,L*alto*1.12-volta*.35).add(solto),
      p.clone().addScaledVector(rumo,L).addScaledVector(n,L*(.13+.16*topo)-volta*.55).add(solto.clone().multiplyScalar(1.6)),.34,1];
  };
  const guias=semear(geo,escala,620,couro,rnd),raizes=semear(geo,escala,19000,couro,rnd);
  return {fios:fita(emMechas(raizes,guias,forma,p=>.62*s(p.y,1610,1655),rnd),6)};
}
// Chanel na altura do queixo, repartido de lado. Abaixo da raiz o fio contorna a cabeça e cai solto.
function cabeloSolto(geo,escala,rnd){
  const um=()=>2*rnd()-1,RISCA=15,EZ=34;
  // mais raízes junto à risca e na linha da testa, onde a falha apareceria
  const densidade=(x,y,z)=>couro(x,y,z)*(.32+.68*s(y,1540,1600))*(1+1.5*s(y,1640,1660)*(1-s(Math.abs(x-RISCA),4,22))+1.1*s(z,88,118));
  const largo=(ang,raio)=>V(Math.sin(ang)*raio*(1+.03*Math.cos(ang*2)),0,EZ+Math.cos(ang)*raio*(Math.cos(ang)>0?.80:.93));
  const forma=(p,n,r)=>{
    const l=p.x>RISCA+2.6*um()?1:-1,testa=s(p.z,84,124),junto=1-s(Math.abs(p.x-RISCA),3,30);
    // ângulo em volta do pescoço (0 = frente); a mecha da frente é levada para o lado do rosto
    const a=Math.atan2(p.x-(p.y>1655?RISCA*.6:0),p.z-EZ),aberto=.93+.16*r;
    const fim=Math.abs(a)<aberto?l*mix(aberto,aberto+.12,s(Math.abs(a),0,aberto)):a,nuca=s(Math.abs(fim),2.0,2.9);
    const fundo=77+13*r,alto=s(p.y,1560,1668);
    const q1=p.clone().addScaledVector(n,6+6*alto+8*testa).add(V(l*(mix(11,5,junto)*alto+25*testa),2*testa-4*(1-alto),-1*testa));
    const q2=largo(mix(fim,a,.26),fundo+13+10*testa+3*um()+2.5*Math.sin(fim*9));q2.y=mix(1512,1604,alto)-12*testa+8*um();
    const q3=largo(fim+.05*Math.sin(p.y*.3),fundo-9-6*nuca+3*um());q3.y=mix(1462,1480,nuca)+10*um()+4*Math.sin(fim*7);
    return [p.clone().addScaledVector(n,-.4),q1,q2,q3,.36,1];
  };
  const guias=semear(geo,escala,520,densidade,rnd),raizes=semear(geo,escala,15000,densidade,rnd);
  const fios=emMechas(raizes,guias,forma,()=>.46,rnd);
  // camada de dentro: fios largos e escuros fecham os vãos sem deixar borda
  const dentro=semear(geo,escala,2600,densidade,rnd).map(([p,n])=>{
    const f=forma(p,n,rnd()*.4);
    for(const q of [2,3]){f[q].x*=.93;f[q].z=EZ+(f[q].z-EZ)*.93}
    f[3].y+=6+8*rnd();f[4]=2.3;f[5]=.34+.14*rnd();return f;
  });
  return {fios:fita(fios,10),dentro:fita(dentro,9)};
}function rosto(geo,escala,fem,rnd){
  const um=()=>2*rnd()-1,lista=[];
  for(const [p,n] of semear(geo,escala,fem?900:1250,(x,y,z)=>sobrancelha(x,y,z,fem),rnd)){
    const l=Math.sign(p.x),a=sat((Math.abs(p.x)-12.5)/37),v=(p.y-eixoSob(a,fem))/meiaSob(a,fem);
    // nascem para cima junto ao nariz, deitam no meio e descem na cauda; as bordas convergem para o centro
    const d=V(l*mix(.30,1,s(a,0,.34)),mix(1,-.42,s(a,.02,.9))-.52*v*s(a,.12,.4),0).add(V(um()*.14,um()*.14,0));
    d.addScaledVector(n,-d.dot(n)).normalize();
    const L=(fem?5.4:6.6)*(1-.28*s(a,.6,1))*(.72+.42*rnd());
    lista.push([p.clone().addScaledVector(n,-.25),p.clone().addScaledVector(d,L*.3).addScaledVector(n,.75),p.clone().addScaledVector(d,L*.68).addScaledVector(n,.95),p.clone().addScaledVector(d,L).addScaledVector(n,.35),.25,.7+.45*rnd()]);
  }
  for(const l of [-1,1])for(const baixo of [0,1])for(let i=0,k=baixo?(fem?34:22):(fem?84:58);i<k;i++){
    const u=(i+.7*rnd())/k,x=-11.6+23.2*u,y=baixo?-4.6*Math.sin(Math.PI*(.05+.9*u))-.5:4.5*Math.sin(Math.PI*(.06+.88*u))-.2,z=Math.sqrt(Math.max(0,14.4*14.4-x*x-y*y));
    const L=(baixo?2.6:fem?8:5)*(.78+.3*rnd())*(.62+.5*u),c=baixo?-1:1,abre=l*(u-.42)*.62;
    let q=[l*26.85+l*x,1581+y,126+z*.97];if(fem)q=campoFem(...q);
    const p=V(...q),d=(h,f)=>p.clone().add(V(abre*L*f,c*h*L,f*L));
    lista.push([p,d(-.05,.36),d(.10,.74),d(.52,.96),.27,.42]);
  }
  return fita(lista,5);
}
function moldar(geo,escala,fem){
  const rnd=sorteio(fem?71:29),partes=fem?cabeloSolto(geo,escala,rnd):cabeloCurto(geo,escala,rnd);
  partes.rosto=rosto(geo,escala,fem,rnd);return partes;
}
const lugar=new T.Vector3(),cabeca=new T.Vector3();
// luz: {direcao:{value:Vector3}, naVista:bool, altura:{value:px}}
export function cabeleira(pai,geo,fem,luz,escala=1){
  if(!guardados.has(fem))guardados.set(fem,moldar(geo,escala,fem));
  const partes=guardados.get(fem),g=new T.Group();
  g.name='Cabelo';g.scale.setScalar(1/escala);pai.add(g);
  for(const [nome,forma] of Object.entries(partes)){
    const m=materialFios(fem&&nome!=='rosto'?CASTANHO:COR,luz),o=new T.Mesh(forma,m);
    o.frustumCulled=false;o.userData.base=o.userData.ignorar=true;o.userData.cabelo=true;o.renderOrder=nome==='dentro'?2:3;o.raycast=()=>{};
    // de longe desenha menos fios, um pouco mais grossos
    if(nome==='fios')o.onBeforeRender=(r,c,cam)=>{
      const longe=lugar.setFromMatrixPosition(cam.matrixWorld).distanceTo(cabeca.set(0,1600,40).applyMatrix4(o.matrixWorld))*escala;
      const f=Math.min(1,Math.max(fem?.55:.34,luz.altura.value*cam.projectionMatrix.elements[5]*170/longe/620));
      forma.instanceCount=Math.round(forma.userData.total*f);m.uniforms.engrossa.value=1/Math.sqrt(f);
    };
    g.add(o);
  }
  return g;
}
