
import * as THREE from '../../vendor/three.module.js';

const CORES={
  biblioteca:{fundo:'#342b26',borda:'#bd9f73',titulo:'#fbedd0',sub:'#d5c19b',ponto:'#a78a5b'},
  visor:{fundo:'#1d3a32',borda:'#7e9f8d',titulo:'#e5ebd7',sub:'#bad3b7',ponto:'#9aa47a'},
  pavilhao:{fundo:'#273b34',borda:'#ac8359',titulo:'#f4e2ba',sub:'#d4c1a4',ponto:'#ac8359'},
  evento:{fundo:'#f4e8c6',borda:'#50614d',titulo:'#284238',sub:'#63513c',ponto:'#9e744c'},
};

export function dimensoesPlacaProporcional(largura,altura){
  const proporcao=largura/altura;
  if(!Number.isFinite(proporcao)||proporcao<=0)return [320,96];
  const base=Math.max(64,Math.min(168,Math.round(1024/proporcao),Math.round(altura*360)));
  let h=base,w=Math.round(h*proporcao),erro=Math.abs(w/(h*proporcao)-1);
  // Favor a nearby integer pixel pair when rounding would skew a very small plaque.
  for(let candidato=base+1;candidato<=base+7&&erro>.0008;candidato++){
    const largura=Math.round(candidato*proporcao);
    const desvio=Math.abs(largura/(candidato*proporcao)-1);
    if(desvio<erro){h=candidato;w=largura;erro=desvio;}
  }
  return [w,h];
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
  const borda=Math.max(1.25,H*.024),inset=H*.058,pad=Math.min(W*.084,H*.306),larguraTexto=W-2*pad;
  let ultima='';
  function linha(texto,alturaAlvo,peso,familia,y,cor){
    let tamanho=alturaAlvo;
    ctx.font=peso+' '+tamanho.toFixed(2)+'px '+familia;
    const medido=ctx.measureText?.(texto)?.width??texto.length*tamanho*.62;
    if(medido>larguraTexto){
      tamanho*=larguraTexto/medido*.985;
      ctx.font=peso+' '+tamanho.toFixed(2)+'px '+familia;
    }
    ctx.fillStyle=cor;
    // A fonte diminui por igual nos dois eixos; maxWidth achataria apenas a largura.
    ctx.fillText(texto,W/2,y);
  }
  function desenhar(titulo,subtitulo=''){
    const t=String(titulo??'').trim(),s=String(subtitulo??'').trim();
    const k=t+'\n'+s;
    if(k===ultima)return;
    ultima=k;
    ctx.fillStyle=c.fundo;ctx.fillRect(0,0,W,H);
    ctx.strokeStyle=c.borda;ctx.lineWidth=borda;
    ctx.strokeRect(inset,inset,W-2*inset,H-2*inset);
    ctx.textAlign='center';ctx.textBaseline='middle';
    if(s){
      linha(t,H*.356,'700','Georgia,serif',H*.405,c.titulo);
      linha(s,H*.205,'600','system-ui,sans-serif',H*.736,c.sub);
    }else linha(t,H*.481,'700','Georgia,serif',H*.519,c.titulo);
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

