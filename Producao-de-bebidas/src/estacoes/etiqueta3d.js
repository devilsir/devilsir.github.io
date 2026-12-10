import * as THREE from '../../vendor/three.module.js';

export function etiqueta3D({ largura, altura, titulo, subtitulo, faixa = '#225e59', fundo = '#f8f4e8', texto = '#192c2e', escalaTitulo = .34 }) {
  const canvas = document.createElement('canvas');
  canvas.width = largura < .36 ? 512 : 640;
  canvas.height = Math.round(THREE.MathUtils.clamp(canvas.width * altura / largura,104,1024));
  const ctx = canvas.getContext('2d');
  const { width: w, height: h } = canvas;
  ctx.fillStyle = fundo;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = faixa;
  ctx.fillRect(0, 0, w, h * .15);
  ctx.strokeStyle = faixa;
  ctx.lineWidth = Math.max(2, h * .012);
  const moldura=Math.max(4,Math.min(w,h)*.025);
  ctx.strokeRect(moldura,moldura,w-2*moldura,h-2*moldura);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = texto;

  const nome=String(titulo??'').trim();
  const complemento=String(subtitulo??'').trim();
  const larguraUtil=w*.88;
  const fonte=(peso,tam)=>{ctx.font=`${peso} ${Math.max(1,Math.floor(tam))}px system-ui, sans-serif`;};
  const dividir=(str,peso,tam,maxW,maxLinhas)=>{
    fonte(peso,tam);
    const palavras=str.split(/\s+/u);
    const ls=[];
    for (const palavra of palavras){
      const i=ls.length-1,proposta=i>=0?`${ls[i]} ${palavra}`:palavra;
      if(i<0||ctx.measureText(proposta).width>maxW) ls.push(palavra);
      else ls[i]=proposta;
    }
    return ls.length>maxLinhas||ls.some(t=>ctx.measureText(t).width>maxW) ? null : ls;
  };
  function compor(str,peso,maxSize,y0,y1,maxLinhas){
    if(!str)return;
    let ls=null, tam=Math.floor(maxSize);
    for(;tam>=4;tam--){
      ls=dividir(str,peso,tam,larguraUtil,maxLinhas);
      if(ls&&ls.length*tam*1.13<y1-y0)break;
    }
    fonte(peso,tam);
    ls??=[str];
    const dy=tam*1.13, meio=(y0+y1)/2;
    ls.forEach((line,i)=>ctx.fillText(line,w/2,meio+(i-(ls.length-1)/2)*dy,larguraUtil));
  }
  compor(nome,850,Math.min(w*.20,h*escalaTitulo),h*.217,h*(complemento ? .645 : .884),2);
  compor(complemento,650,Math.min(w*.11,h*.181),h*.676,h*.930,2);

  const textura = new THREE.CanvasTexture(canvas);
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.anisotropy = 8;
  const placa = new THREE.Mesh(new THREE.PlaneGeometry(largura, altura), new THREE.MeshBasicMaterial({ map: textura, toneMapped: false }));
  placa.name=`Rótulo: ${nome}`;
  placa.userData.ignorarRaio = true;
  placa.userData.rotulo = { titulo:nome,subtitulo:complemento };
  return placa;
}

// Projeta o adesivo nas mesmas faces do corpo, não numa casca lisa afastada.
// Segmentos e fase precisam ser os do corpo. O plano frontal permanece disponível
// em etiqueta3D para caixas, placas e outras superfícies realmente planas.
export function geometriaEtiquetaCurva({
  perfil, yMin, yMax, segmentos=32, fase=0, escalaX=1, escalaZ=1,
  angulo=2.2, centro=0, folga=.00034,
}) {
  const passo=2*Math.PI/Math.max(3,Math.floor(segmentos)),
    inicio=centro-angulo*.5, fim=centro+angulo*.5;
  const eps=1e-8;
  const angs=[inicio];
  for(let j=Math.floor((inicio-fase)/passo)+1, a=fase+j*passo;a<fim-eps;j++,a=fase+j*passo)
    if(a>inicio+eps)angs.push(a);
  angs.push(fim);
  const ys=[...new Set([yMin,yMax,...perfil.map(v=>v[1]).filter(y=>y>yMin+eps&&y<yMax-eps)])].sort((a,b)=>a-b);
  function raioExterno(y){
    let raio=-Infinity;
    for(let i=1;i<perfil.length;i++){
      const [r0,a]=perfil[i-1],[r1,b]=perfil[i];
      if(y<Math.min(a,b)-eps||y>Math.max(a,b)+eps)continue;
      raio=Math.max(raio,a===b?Math.max(r0,r1):THREE.MathUtils.lerp(r0,r1,THREE.MathUtils.clamp((y-a)/(b-a),0,1)));
    }
    if(!Number.isFinite(raio))raio=perfil.reduce((mais,q)=>Math.abs(q[1]-y)<Math.abs(mais[1]-y)?q:mais)[0];
    return raio;
  }
  function ponto(a,raio){
    const i=Math.floor((a-fase+eps)/passo);
    // A distância do eixo até a face é a apótema; as pontas da faixa
    // também precisam cair nessa face se terminarem no meio da faceta.
    const meio=fase+(i+.5)*passo;
    const r=raio*Math.cos(passo*.5)/Math.cos(a-meio);
    return [(r+folga)*Math.sin(a)*escalaX,(r+folga)*Math.cos(a)*escalaZ];
  }
  const mascara=angs.map(a=>ponto(a,raioExterno((yMin+yMax)*.5)));
  const arco=[0];
  for(let i=1;i<mascara.length;i++){
    const [x1,z1]=mascara[i-1],[x2,z2]=mascara[i];
    arco.push(arco.at(-1)+Math.hypot(x2-x1,z2-z1));
  }
  const pts=[],uv=[],faces=[],nx=angs.length;
  for(const [iy,y] of ys.entries()){
    const r=raioExterno(y);
    for(const [ix,a] of angs.entries()){
      const [x,z]=ponto(a,r),i=iy*nx+ix;
      pts.push(x,y,z);
      uv.push(arco[ix]/Math.max(eps,arco.at(-1)),(y-yMin)/(yMax-yMin));
      if(ix<nx-1&&iy<ys.length-1)faces.push(i,i+1,i+nx,i+1,i+nx+1,i+nx);
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.setIndex(faces);geo.computeVertexNormals();
  geo.userData.etiquetaCurva={segmentos,largura:arco.at(-1),altura:yMax-yMin,folga};
  return geo;
}

export function etiquetaCurva(config) {
  const {perfil,yMin,yMax,segmentos=32,fase=0,escalaX=1,escalaZ=1,angulo=2.2,centro=0,folga=.00034,...arte}=config;
  const geometria=geometriaEtiquetaCurva({perfil,yMin,yMax,segmentos,fase,escalaX,escalaZ,angulo,centro,folga});
  const {largura,altura}=geometria.userData.etiquetaCurva;
  const placa=etiqueta3D({largura,altura,...arte});
  placa.geometry.dispose();
  placa.geometry=geometria;
  placa.userData.rotuloCurvo=true;
  return placa;
}
