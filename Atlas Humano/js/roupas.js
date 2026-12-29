// Roupas modeladas a partir do próprio corpo: a pele é alisada, afastada e ganha caimento e dobras.
// Como nascem da mesma malha, não rasgam nem deixam a pele atravessar.
import {THREE as T} from './three-atlas.js';
import {respirar,ruido} from './vida.js';

const sat=x=>Math.min(1,Math.max(0,x)),mix=(a,b,t)=>a+(b-a)*t;
const s=(x,a,b)=>{const f=sat((x-a)/(b-a));return f*f*(3-2*f)};
const monte=(x,c,l)=>Math.exp(-(((x-c)/l)**2));
const linha=(tab,y)=>{for(let i=1;i<tab.length;i++)if(y>=tab[i][0])return mix(tab[i][1],tab[i-1][1],sat((y-tab[i][0])/(tab[i-1][0]-tab[i][0])));return tab.at(-1)[1]};
// meio do vão entre o tronco e o braço, e eixo do braço (mm)
const VAO=[[1290,150],[1200,156],[1120,161],[1040,164],[1000,169],[960,179],[920,191],[880,199],[800,199]];
const vao=y=>linha(VAO,y);
const eixoX=y=>200+(1200-y)*.2,eixoZ=y=>16+(1200-y)*.105;
const noBraco=(x,y)=>y<1290&&Math.abs(x)>vao(y);

const acaso=(x,y,z)=>{const h=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return h-Math.floor(h)};
function grao(x,y,z){
  const a=Math.floor(x),b=Math.floor(y),c=Math.floor(z),u=x-a,v=y-b,w=z-c,f=t=>t*t*(3-2*t),U=f(u),W=f(w),Q=f(v);
  const k=(i,j,l)=>acaso(a+i,b+j,c+l);
  return mix(mix(mix(k(0,0,0),k(1,0,0),U),mix(k(0,1,0),k(1,1,0),U),Q),mix(mix(k(0,0,1),k(1,0,1),U),mix(k(0,1,1),k(1,1,1),U),Q),W);
}
const prega=n=>{const d=1-Math.abs(2*n-1);return d*d*d};

function soldar(geos,escala,cabe){
  const mapa=new Map(),pos=[],ix=[];
  for(const geo of geos){
    const p=geo.attributes.position,i=geo.index.array,novo=new Int32Array(p.count).fill(-2);
    const pega=v=>{
      if(novo[v]!==-2)return novo[v];
      const x=p.getX(v)*escala,y=p.getY(v)*escala,z=p.getZ(v)*escala;
      if(!cabe(x,y,z))return novo[v]=-1;
      const k=(Math.round((x+400)*8)*16000+Math.round(y*8))*8000+Math.round((z+300)*8);
      if(!mapa.has(k)){mapa.set(k,pos.length/3);pos.push(x,y,z)}
      return novo[v]=mapa.get(k);
    };
    for(let t=0;t<i.length;t+=3){const a=pega(i[t]),b=pega(i[t+1]),c=pega(i[t+2]);if(a>=0&&b>=0&&c>=0&&a!==b&&b!==c&&a!==c)ix.push(a,b,c)}
  }
  return {pos:new Float32Array(pos),ix:new Uint32Array(ix)};
}
function alisar(pos,ix,vezes,forca){
  const n=pos.length/3,soma=new Float32Array(pos.length),conta=new Uint16Array(n);
  for(let k=0;k<ix.length;k+=3)for(let j=0;j<3;j++)conta[ix[k+j]]+=2;
  for(let v=0;v<vezes;v++){
    soma.fill(0);
    for(let k=0;k<ix.length;k+=3){
      const a=ix[k]*3,b=ix[k+1]*3,c=ix[k+2]*3;
      for(let e=0;e<3;e++){const A=pos[a+e],B=pos[b+e],C=pos[c+e];soma[a+e]+=B+C;soma[b+e]+=A+C;soma[c+e]+=A+B}
    }
    for(let i=0;i<n;i++)if(conta[i]){const f=forca(pos[3*i],pos[3*i+1]);for(let e=0;e<3;e++)pos[3*i+e]+=f*(soma[3*i+e]/conta[i]-pos[3*i+e])}
  }
}
function normais(pos,ix){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setIndex(new T.BufferAttribute(ix,1));g.computeVertexNormals();
  return g.attributes.normal.array;
}

// Peça de cima. 'sueter': manga longa e punho; 'scrub': decote em V, manga curta e solta.
// menor contorno convexo de uma fatia: o tecido passa reto sobre os vãos do peito e das costas
function esticar(r){
  const n=r.length,ang=k=>k/n*2*Math.PI,pt=Array.from(r,(d,k)=>[d*Math.cos(ang(k)),d*Math.sin(ang(k))]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  const vira=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),meia=l=>{const h=[];for(const p of l){while(h.length>1&&vira(h.at(-2),h.at(-1),p)<=0)h.pop();h.push(p)}h.pop();return h};
  const c=[...meia(pt),...meia([...pt].reverse())];
  return r.map((d,k)=>{
    const x=Math.cos(ang(k)),y=Math.sin(ang(k));let maior=d;
    for(let i=0;i<c.length;i++){
      const [ax,ay]=c[i],[bx,by]=c[(i+1)%c.length],ex=bx-ax,ey=by-ay,q=x*ey-y*ex;if(Math.abs(q)<1e-9)continue;
      const t=(ax*ey-ay*ex)/q,u=(ax*y-ay*x)/q;if(t>0&&u>=-1e-6&&u<=1+1e-6&&t>maior)maior=t;
    }
    return maior;
  });
}
export function pecaDeCima(geos,escala,tipo,fem=false,porBaixo=null){
  const curta=tipo==='scrub',pe=curta?878:884,EZ=25;
  const cabe=(x,y,z)=>y>pe-22&&y<1478&&!(noBraco(x,y)&&y<(curta?1120:858));
  const {pos,ix}=soldar(geos,escala,cabe),n=pos.length/3;
  alisar(pos,ix,curta?12:9,(x,y)=>noBraco(x,y)?.30:.55*s(y,1470,1400)+.06);
  let N=normais(pos,ix);
  for(let i=0;i<n;i++){
    const x=pos[3*i],y=pos[3*i+1],br=noBraco(x,y);
    const f=br?(curta?7+13*s(y,1290,1160):8.5-3.8*s(y,958,900)):mix(curta?6:8,curta?4.5:6,s(y,1330,1420));
    for(let e=0;e<3;e++)pos[3*i+e]+=N[3*i+e]*f;
  }
  // caimento: do peito para baixo o tecido desce do ponto mais saliente em cada direção
  const NA=168,TOPO=1300,DY=5,NY=Math.ceil((TOPO-pe+30)/DY),R=Array.from({length:NY+1},()=>new Float32Array(NA));
  const setor=(x,z)=>((Math.atan2(z-EZ,x)/(2*Math.PI)+1)%1)*NA;
  for(let i=0;i<n;i++){
    const x=pos[3*i],y=pos[3*i+1],z=pos[3*i+2];
    if(y>TOPO+DY||noBraco(x,Math.min(y,1289)))continue;
    const j=Math.round((TOPO-y)/DY),k=Math.floor(setor(x,z)),r=Math.hypot(x,z-EZ);
    if(j<0||j>NY)continue;
    for(const q of [k-1,k,k+1]){const m=(q+NA)%NA;if(r>R[j][m])R[j][m]=r}
  }
  if(porBaixo){
    const p=porBaixo.attributes.position,e=1000;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i)*e,y=p.getY(i)*e,z=p.getZ(i)*e;if(y<pe-14||y>1000||Math.abs(x)>vao(y))continue;
      const j=Math.round((TOPO-y)/DY),k=Math.floor(setor(x,z)),r=Math.hypot(x,z-EZ)+8;if(j>NY)continue;
      for(const q of [k-1,k,k+1]){const m=(q+NA)%NA;if(r>R[j][m])R[j][m]=r}
    }
  }
  for(let j=0;j<=NY;j++)for(let k=0;k<NA;k++)if(!R[j][k])R[j][k]=j?R[j-1][k]:R[j][(k+NA-1)%NA]||110;
  for(let j=1;j<=NY;j++)for(let k=0;k<NA;k++)R[j][k]=Math.max(R[j][k],R[j-1][k]-DY*(curta?.14:.13));
  for(let j=0;j<=NY;j++){const c=esticar(R[j]);R[j]=R[j].map((r,k)=>mix(r,c[k],.86))}
  for(let j=NY-1;j>1;j--)for(let k=0;k<NA;k++)R[j][k]=Math.max(R[j][k],R[j+1][k]-DY*.26);
  for(let v=0;v<16;v++)for(let j=1;j<=NY;j++){
    const a=R[j],b=R[j-1],c=R[Math.min(NY,j+1)];
    R[j]=a.map((r,k)=>.32*r+.18*(a[(k+1)%NA]+a[(k+NA-1)%NA])+.16*(b[k]+c[k]));
  }
  const raio=(x,y,z)=>{
    const j=Math.max(0,Math.min(NY-1e-3,(TOPO-y)/DY)),a=setor(x,z),k=Math.floor(a),u=a-k,l=Math.floor(j),v=j-l,m=(k+1)%NA;
    return mix(mix(R[l][k%NA],R[l][m],u),mix(R[l+1][k%NA],R[l+1][m],u),v);
  };
  for(let i=0;i<n;i++){
    const x=pos[3*i],y=pos[3*i+1],z=pos[3*i+2],r=Math.hypot(x,z-EZ);
    if(y>1296||r<1)continue;
    const w=s(y,1296,1222)*(1-s(Math.abs(x),vao(y)-3,vao(y)+5));
    if(w<=0)continue;
    // no suéter a barra canelada recolhe o tecido e cria um leve bojo acima dela
    const barra=curta?0:s(y,944,912),alvo=raio(x,y,z)*(1-.035*barra)+(curta?0:3.2*monte(y,962,24)),q=mix(r,alvo,w)/r;
    pos[3*i]=x*q;pos[3*i+2]=EZ+(z-EZ)*q;
  }
  N=normais(pos,ix);
  const vinco=new Float32Array(n);
  for(let i=0;i<n;i++){
    const x=pos[3*i],y=pos[3*i+1],z=pos[3*i+2],l=Math.sign(x);let h,f;
    if(noBraco(x,y)){
      const a=Math.atan2(z-eixoZ(y),(x-l*eixoX(y))*l);
      h=prega(grao(y*.052+1.2*Math.cos(a)+7*l,Math.cos(a)*1.4+3,Math.sin(a)*1.4));
      f=curta?2.4*s(y,1290,1200):1+3.1*monte(y,1108,46)+2.9*monte(y,948,38);
      if(!curta)f*=s(y,898,930);
    }else{
      const a=Math.atan2(x,z-EZ),baixo=s(y,1230,1000);
      const reto=prega(grao(a*3.6+9,y*.0062+2,l)),puxa=prega(grao((y+.55*Math.abs(x))*.034,a*1.1+4,l*2));
      h=mix(puxa,reto,curta?baixo:.55*baixo);
      f=(1+2.1*baixo)*s(y,1400,1290)+(curta?0:1.8*monte(y,972,26));
      if(!curta)f*=s(y,916,950);
    }
    vinco[i]=h*sat(f/2.4);
    for(let e=0;e<3;e++)pos[3*i+e]+=N[3*i+e]*(h-.32)*f;
  }
  N=normais(pos,ix);
  const g=new T.BufferGeometry(),fim=escala===1?pos:pos.map(v=>v/escala);
  g.setAttribute('position',new T.BufferAttribute(fim,3));g.setAttribute('normal',new T.BufferAttribute(N,3));
  g.setAttribute('vinco',new T.BufferAttribute(vinco,1));g.setIndex(new T.BufferAttribute(ix,1));
  g.computeBoundingSphere();return g;
}

// A calça vem da malha do jeans, cortada na cintura e recolhida para dentro da peça de cima.
export function calca(geo,escala=1000,ate=1017){
  const g=geo.clone(),p=g.attributes.position,ix=geo.index.array,fica=[];
  for(let i=0;i<ix.length;i+=3)if(Math.max(p.getY(ix[i]),p.getY(ix[i+1]),p.getY(ix[i+2]))*escala<ate)fica.push(ix[i],ix[i+1],ix[i+2]);
  for(let i=0;i<p.count;i++){
    const y=p.getY(i)*escala,k=1-.13*s(y,884,926);
    if(k<1)p.setXYZ(i,p.getX(i)*k,p.getY(i),(22+(p.getZ(i)*escala-22)*k)/escala);
  }
  g.setIndex(fica);g.deleteAttribute('color');g.computeBoundingSphere();return g;
}

const relevo=`
vec3 comRelevo(vec3 N,float h){
  vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition),r1=cross(dy,N),r2=cross(N,dx);
  float d=dot(dx,r1);return normalize(abs(d)*N-sign(d)*(dFdx(h)*r1+dFdy(h)*r2));
}
vec2 emVolta(vec3 p){
  float ax=abs(p.x),lim=150.+14.*(1.-smoothstep(1060.,1290.,p.y))+36.*(1.-smoothstep(870.,1030.,p.y));
  if(p.y<1290.&&ax>lim)return vec2(atan(p.z-(16.+(1200.-p.y)*.105),ax-(200.+(1200.-p.y)*.2))*40.,1.);
  return vec2(atan(p.x,p.z-25.)*132.,0.);
}
float ponto(vec2 q,float l,float a){float c=abs(fract(q.x/l)-.5)*2.,r=fract(q.y/a+c*.62);return sin(3.14159*r)*(1.-.75*c*c);}
float canelado(float u,float l){return smoothstep(-.35,.5,sin(u*6.283185/l));}
// altura do decote redondo: mais baixo na frente, subindo para os ombros e a nuca
float decote(vec3 p){return p.y-mix(1425.,1388.,smoothstep(-20.,60.,p.z))-34.*pow(p.x/70.,2.);}
float traco(float d,float l){return 1.-smoothstep(l,l+max(fwidth(d),.25),abs(d));}
`;
const desenho={
  sueter:{corte:`
      float gola=decote(vCorpo);
      if(gola>0.&&abs(vCorpo.x)<104.||vCorpo.y<886.)discard;
      vec2 vo=emVolta(vCorpo);if(vo.y>.5&&vCorpo.y<889.)discard;`,
    cor:`
      float faixaGola=step(-17.,gola)*step(abs(vCorpo.x),104.);
      float punho=vo.y*(1.-smoothstep(921.,923.,vCorpo.y)),barra=(1.-vo.y)*(1.-smoothstep(930.,932.,vCorpo.y)),rib=max(faixaGola,max(punho,barra));
      float volta=faixaGola>.5?atan(vCorpo.x,vCorpo.z-26.)*78.:vo.x;
      float perto=1.-smoothstep(.5,2.6,length(fwidth(vCorpo)));
      float fio=ponto(vec2(vo.x,vCorpo.y),5.2,4.2),nerv=canelado(volta,6.4);
      alturaTecido=mix(fio*.75*perto,nerv*1.5*(1.-smoothstep(1.4,4.,length(fwidth(vCorpo)))),rib);
      float mescla=vn(vCorpo*vec3(.9,.35,.9)),borda=traco(gola+17.,.5)*step(abs(vCorpo.x),104.)+vo.y*traco(vCorpo.y-922.,.5)+(1.-vo.y)*traco(vCorpo.y-931.,.5);
      diffuseColor.rgb*=(.86+.26*mescla)*mix(1.,mix(.72,1.06,nerv),rib)*mix(1.,.80+.24*fio,perto*(1.-rib))*(1.-.35*min(borda,1.));`},
  scrub:{corte:`
      float ax=abs(vCorpo.x),gola=decote(vCorpo),ve=vCorpo.y-1312.-1.55*ax;
      vec2 vo=emVolta(vCorpo);float manga=vCorpo.y-1166.-.22*(ax-200.);
      if(gola>0.&&ax<104.||ve>0.&&vCorpo.z>38.&&ax<76.||vCorpo.y<886.||vo.y>.5&&manga<0.)discard;`,
    cor:`
      float frente=step(38.,vCorpo.z)*step(ax,82.),viesV=frente*(1.-smoothstep(9.,9.6,-ve)),viesG=step(-9.,gola)*step(ax,104.);
      float viva=max(frente*traco(ve+10.6,1.1),vo.y*traco(manga-34.,1.3)),punho=vo.y*(1.-smoothstep(32.,33.,manga));
      float escuro=max(max(viesV,viesG),punho);
      diffuseColor.rgb=mix(diffuseColor.rgb,corDois,escuro);diffuseColor.rgb=mix(diffuseColor.rgb,corTres,viva);
      vec2 bolso=abs(vec2(ax-74.,vCorpo.y-968.+.16*(ax-74.)))-vec2(33.,38.);float cx=max(bolso.x,bolso.y)*step(45.,vCorpo.z)+999.*(1.-step(45.,vCorpo.z));
      float boca=traco(vCorpo.y-1003.+.16*(ax-74.),1.4)*step(bolso.x,0.)*step(45.,vCorpo.z);
      float costura=max(max(traco(cx,.6),traco(cx+3.,.3)),(1.-vo.y)*max(traco(vCorpo.y-905.,.45),traco(vCorpo.y-908.,.3)));
      costura=max(costura,step(1300.,vCorpo.y)*traco(ax-139.-.10*(1400.-vCorpo.y),.6));
      costura=max(costura,(1.-vo.y)*step(vCorpo.y,1200.)*traco(vCorpo.z-14.,.6)*step(90.,ax));
      float perto=1.-smoothstep(.22,1.1,length(fwidth(vCorpo)));
      float trama=sin((vo.x+vCorpo.y)*2.6)*sin((vo.x-vCorpo.y)*2.6);
      alturaTecido=trama*.10*perto-costura*.55+boca*.6;
      diffuseColor.rgb=mix(diffuseColor.rgb,corTres,boca*.9);
      diffuseColor.rgb*=(.95+.09*vn(vCorpo*.05))*(1.-.30*costura)*(1.+.05*trama*perto);`},
  sarja:{corte:'',cor:`
      vec2 vo=vec2(atan(abs(vCorpo.x)-96.,vCorpo.z-28.)*92.,0.);
      float perto=1.-smoothstep(.22,1.1,length(fwidth(vCorpo)));
      float trama=sin(vo.x*1.7+vCorpo.y*2.9);
      float costura=traco(vCorpo.z-22.,.55)*step(60.,abs(vCorpo.x))+traco(vCorpo.z-25.5,.25)*step(60.,abs(vCorpo.x));
      alturaTecido=trama*.10*perto-costura*.5;
      diffuseColor.rgb*=(.90+.18*vn(vCorpo*.035))*(1.+.10*trama*perto)*(1.-.32*min(costura,1.));`}
};
export function materialRoupa(tipo,{cor,dois=0x0f3a4a,tres=0x9fe0cd,escala=1,...extras}){
  const m=new T.MeshStandardMaterial({color:cor,roughness:tipo==='sueter'?.94:.84,side:T.DoubleSide,...extras}),d=desenho[tipo];
  m.onBeforeCompile=h=>{
    respirar(h);
    h.uniforms.escalaRoupa={value:escala};h.uniforms.corDois={value:new T.Color(dois)};h.uniforms.corTres={value:new T.Color(tres)};
    h.vertexShader='attribute float vinco;varying float vVinco;varying vec3 vCorpo;uniform float escalaRoupa;\n'+h.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvCorpo=position*escalaRoupa;vVinco=vinco;');
    h.fragmentShader='varying float vVinco;varying vec3 vCorpo;uniform vec3 corDois,corTres;uniform float escalaRoupa;\n'+ruido+h.fragmentShader
      .replace('#include <common>','#include <common>\nfloat alturaTecido=0.;')
      .replace('#include <normal_pars_fragment>','#include <normal_pars_fragment>\n'+relevo)
      .replace('#include <color_fragment>','#include <color_fragment>\n'+d.corte+d.cor+'\ndiffuseColor.rgb*=1.-.30*vVinco;')
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=comRelevo(normal,alturaTecido/escalaRoupa);')
      // fibras de pano clareiam na borda em vez de brilhar
      .replace('#include <opaque_fragment>','float beira=pow(1.-saturate(abs(dot(normal,normalize(vViewPosition)))),2.6);outgoingLight+=diffuseColor.rgb*beira*'+(tipo==='sueter'?'.55':'.26')+';\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey=()=>'roupa-'+tipo;
  return m;
}
export const PARTES_DO_TRONCO=['Pele','Região glútea direita','Região glútea esquerda','Sulco interglúteo','Períneo'];
export const paleta={
  masculino:{tipo:'sueter',cima:{cor:0xb7a283},baixo:{cor:0x2a2c31},tenis:0xe3ddd0,sola:0xf2ede2},
  feminino:{tipo:'scrub',cima:{cor:0x1c8187,dois:0x0d3b4a,tres:0xa9e6d4},baixo:{cor:0x24395a},tenis:0xe4f2ef,sola:0xbad5d3}
};
