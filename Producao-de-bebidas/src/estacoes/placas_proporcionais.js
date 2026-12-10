
import * as THREE from '../../vendor/three.module.js';

const CORES={
  biblioteca:{fundo:'#342b26',borda:'#bd9f73',titulo:'#fbedd0',sub:'#d5c19b',ponto:'#a78a5b'},
  visor:{fundo:'#1d3a32',borda:'#7e9f8d',titulo:'#e5ebd7',sub:'#bad3b7',ponto:'#9aa47a'},
  pavilhao:{fundo:'#273b34',borda:'#ac8359',titulo:'#f4e2ba',sub:'#d4c1a4',ponto:'#ac8359'},
  campus:{fundo:'#f7f0dd',borda:'#31594c',titulo:'#1b332c',sub:'#3a5249',ponto:'#9c7648'},
  informacao:{fundo:'#fffbe8',borda:'#7a5a1a',titulo:'#2a2210',sub:'#554629',ponto:'#92703c'},
  festa:{fundo:'#251e24',borda:'#e6b977',titulo:'#fff5dd',sub:'#eed2a2',ponto:'#e6b977'},
  evento:{fundo:'#f4e8c6',borda:'#50614d',titulo:'#284238',sub:'#63513c',ponto:'#9e744c'},
};

export function dimensoesPlacaProporcional(largura,altura){
  const proporcao=largura/altura;
  if(!Number.isFinite(proporcao)||proporcao<=0)return [320,96];
  const LADO_MAX=1024, hMax=Math.max(1,Math.min(LADO_MAX,Math.floor(LADO_MAX/proporcao)));
  const base=Math.max(1,Math.min(hMax,Math.max(64,Math.min(224,Math.round(altura*412)))));
  let h=base,w=Math.max(1,Math.round(h*proporcao)),erro=Math.abs(w/(h*proporcao)-1);
  // Escolhe dimensões inteiras próximas; nem os painéis extremos alocam mapas enormes.
  for(let candidato=Math.max(1,base-5);candidato<=Math.min(hMax,base+8)&&erro>.0005;candidato++){
    const px=Math.max(1,Math.round(candidato*proporcao));
    const desvio=Math.abs(px/(candidato*proporcao)-1);
    if(desvio<erro){h=candidato;w=px;erro=desvio;}
  }
  return [Math.min(LADO_MAX,w),h];
}

export function criarPinturaPlaca(largura,altura,estilo='biblioteca'){
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');
  [canvas.width,canvas.height]=dimensoesPlacaProporcional(largura,altura);
  const ctx=canvas.getContext('2d');
  if(!ctx)return null;
  const textura=new THREE.CanvasTexture(canvas);
  textura.colorSpace=THREE.SRGBColorSpace;
  textura.anisotropy=4;
  const c=CORES[estilo]??CORES.biblioteca,W=canvas.width,H=canvas.height;
  const borda=Math.max(1,H*.023),inset=Math.min(W*.089,H*.063),pad=Math.min(W*.106,H*.258),larguraTexto=W-2*pad;
  let ultima=null;
  const configurar=(tamanho,peso,familia)=>{ctx.font=peso+' '+Math.max(.15,tamanho).toFixed(2)+'px '+familia;};
  function medir(txt,tamanho,peso,familia){
    configurar(tamanho,peso,familia);
    return ctx.measureText(txt).width;
  }
  function linha(texto,alturaAlvo,peso,familia,y,cor,quebrar=false){
    if(!texto)return;
    let tamanho=alturaAlvo, textos=[texto];
    let largura=medir(texto,tamanho,peso,familia);
    if(quebrar && largura>larguraTexto){
      const palavras=texto.split(/\s+/u);
      let dupla=null, menor=Infinity;
      for(let i=1;i<palavras.length;i++){
        const antes=palavras.slice(0,i).join(' '),depois=palavras.slice(i).join(' ');
        const max=Math.max(medir(antes,tamanho,peso,familia),medir(depois,tamanho,peso,familia));
        if(max<menor){menor=max;dupla=[antes,depois];}
      }
      // Em uma placa quase quadrada, duas linhas podem manter as letras maiores.
      const tamDupla=Math.min(alturaAlvo*.64,alturaAlvo*larguraTexto/menor*.972);
      if(dupla && tamDupla>alturaAlvo*larguraTexto/largura*1.18){tamanho=tamDupla;textos=dupla;largura=0;}
    }
    if(largura>larguraTexto)tamanho*=larguraTexto/largura*.972;
    configurar(tamanho,peso,familia);
    ctx.fillStyle=cor;
    const passo=tamanho*1.12;
    for(const [i,txt] of textos.entries()){
      const m=ctx.measureText(txt);
      const centro=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2||tamanho*.25;
      // A fonte diminui por igual nos dois eixos; maxWidth achataria apenas a largura.
      ctx.fillText(txt,W/2,y+(i-(textos.length-1)/2)*passo+centro);
    }
  }
  function desenhar(titulo,subtitulo=''){
    const t=String(titulo??'').trim(),s=String(subtitulo??'').trim();
    const k=t+'\n'+s;
    if(k===ultima)return;
    ultima=k;
    ctx.fillStyle=c.fundo;ctx.fillRect(0,0,W,H);
    ctx.strokeStyle=c.borda;ctx.lineWidth=borda;
    ctx.strokeRect(inset,inset,W-2*inset,H-2*inset);
    ctx.textAlign='center';ctx.textBaseline='alphabetic';
    if(s){
      linha(t,H*.367,'750','Georgia,serif',H*.361,c.titulo,true);
      linha(s,H*.215,'650','system-ui,sans-serif',H*.739,c.sub,true);
    }else linha(t,H*.496,'750','Georgia,serif',H*.519,c.titulo,true);
    if(W/H>4&&s){
      const med=Math.min(H*.240,W*.055);
      ctx.fillStyle=c.ponto;
      ctx.fillRect(pad,H*.587,med,borda*.64);
      ctx.fillRect(W-pad-med,H*.587,med,borda*.64);
    }
    textura.needsUpdate=true;
  }
  return {textura,desenhar,canvas};
}


export function criarPlacaPlano({largura,altura,titulo,subtitulo,estilo='campus',faceDupla=false}){
  const nome=String(titulo??'').trim(), complemento=String(subtitulo??'').trim();
  const arte=criarPinturaPlaca(largura,altura,estilo);
  arte?.desenhar(nome,complemento);
  const obj=new THREE.Mesh(new THREE.PlaneGeometry(largura,altura),new THREE.MeshBasicMaterial({
    ...(arte?{map:arte.textura}:{color:0xf7f0dd}),toneMapped:false,
    side:faceDupla?THREE.DoubleSide:THREE.FrontSide,
  }));
  obj.name='Placa: '+nome;
  obj.userData.ignorarRaio=true;
  obj.userData.rotulo={titulo:nome,subtitulo:complemento};
  return obj;
}
