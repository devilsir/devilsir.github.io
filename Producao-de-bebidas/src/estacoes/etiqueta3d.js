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

export function etiquetaCurva({ perfil,yMin,yMax,escalaZ=1,angulo=2.2,folga=.00125,...arte }) {
  // Usa o raio mais externo de cada faixa (o perfil pode voltar pelo lado interno).
  // Inclui as alturas de cada mudança, evitando que o adesivo atravesse o ombro.
  const amostras=[yMin,yMax,...Array.from({length:7},(_,i)=>THREE.MathUtils.lerp(yMin,yMax,(i+1)/8)),
    ...perfil.map(v=>v[1]).filter(y=>y>yMin&&y<yMax)];
  const pontos=[...new Set(amostras)].sort((a,b)=>a-b).map(y=>{
    let raio=-Infinity;
    for(let i=1;i<perfil.length;i++){
      const [r0,a]=perfil[i-1],[r1,b]=perfil[i];
      if(y<Math.min(a,b)-1e-8||y>Math.max(a,b)+1e-8)continue;
      raio=Math.max(raio,a===b?Math.max(r0,r1):THREE.MathUtils.lerp(r0,r1,THREE.MathUtils.clamp((y-a)/(b-a),0,1)));
    }
    if(!Number.isFinite(raio))raio=perfil.reduce((mais,q)=>Math.abs(q[1]-y)<Math.abs(mais[1]-y)?q:mais)[0];
    return new THREE.Vector2(raio+folga,y);
  });
  const altura=yMax-yMin;
  const raioMedio=pontos[Math.floor(pontos.length/2)].x;
  const placa=etiqueta3D({ largura:raioMedio*angulo,altura,...arte });
  placa.geometry.dispose();
  placa.geometry = new THREE.LatheGeometry(pontos,32,-angulo/2,angulo).scale(1,1,escalaZ);
  placa.userData.rotuloCurvo=true;
  return placa;
}
