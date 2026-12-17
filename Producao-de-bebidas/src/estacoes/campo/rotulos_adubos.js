import * as THREE from '../../../vendor/three.module.js';

const estilos = {
  granulado:{codigo:'01',categoria:'MINERAL',arte:'granulos',fundo:'#f6ecdb',final:'#eaddc1'},
  natural:{codigo:'02',categoria:'ORG\u00C2NICO',arte:'folha',fundo:'#f1edda',final:'#e2d5b1'},
  liquido:{codigo:'03',categoria:'MINERAL',arte:'gota',fundo:'#e9f3e8',final:'#cadfd2'},
};
const cache=new Map();
function desenhar({id,titulo,subtitulo,faixa}){
  const key=[id,titulo,subtitulo,faixa].join('|');
  if(cache.has(key)) return cache.get(key);
  const k=estilos[id];
  const c=document.createElement('canvas');
  const w=c.width=768,h=c.height=576;
  const x=c.getContext('2d');
  const borda=(a,b,d,e,r)=>{
    x.beginPath();x.roundRect(a,b,d,e,r);
  };
  const tinta='#20302d';
  const grad=x.createLinearGradient(0,0,w*.3,h);
  grad.addColorStop(0,k.fundo);grad.addColorStop(1,k.final);
  borda(2,2,w-4,h-4,21);x.fillStyle=grad;x.fill();
  x.save();x.clip();
  for(let i=0;i<370;i++){
    const px=((i*109+19)%769),py=((i*67+19)%577);
    x.fillStyle=i%3?'#33382712':'#ffffff77';
    x.fillRect(px,py,1+i%4,1);
  }
  x.fillStyle=faixa;x.fillRect(0,0,w,106);
  x.fillStyle='#ffffff22';x.fillRect(0,103,w,3);
  const texto=(v,y,px,peso=700,a=44,l=w-88,cor=tinta,horizontal='left')=>{
    x.font=String(peso)+' '+px+'px system-ui,sans-serif';x.textAlign=horizontal;x.textBaseline='middle';
    x.fillStyle=cor;x.fillText(v,a,y,l);
  };
  texto('INSUMOS  /  VINHEDO',56,34,750,42,600,'#ffffff');
  texto(k.codigo,55,35,800,w-43,81,'#ffffff','right');
  const recuo=49;
  texto('ADUBO '+k.categoria,155,35,720,recuo,530,faixa);
  texto(titulo,258,titulo.length>4?96:129,890,recuo,titulo.length>4?655:485);
  texto(subtitulo,388,73,850,recuo,675,faixa);
  x.strokeStyle=faixa;x.lineWidth=2;x.beginPath();x.moveTo(49,452);x.lineTo(719,452);x.stroke();
  texto(id==='natural'?'MAT\u00C9RIA ORG\u00C2NICA': 'N  \u00B7  P  \u00B7  K',508,34,720,recuo,520);
  // A distinct pictogram makes each pack readable before the small type can be read.
  const bx=655,by=id==='natural'?151:247,br=id==='natural'?35:62;
  x.globalAlpha=.84;x.strokeStyle=faixa;x.fillStyle=faixa;x.lineWidth=4;
  x.beginPath();x.arc(bx,by,br,0,Math.PI*2);x.stroke();
  if(k.arte==='granulos'){
    for(let i=0;i<6;i++){
      x.beginPath();x.arc(bx+(i%3-1)*24+(i>2?8:0),by+(i>2?13:-12),6+i%3*2,0,Math.PI*2);x.fill();
    }
  }else if(k.arte==='folha'){
    x.beginPath();x.moveTo(bx-14,by+15);x.quadraticCurveTo(bx-16,by-6,bx+15,by-17);x.quadraticCurveTo(bx+20,by+4,bx-14,by+15);x.stroke();
    x.beginPath();x.moveTo(bx-17,by+19);x.lineTo(bx+9,by-10);x.stroke();
  }else{
    x.beginPath();x.moveTo(bx,by-35);x.bezierCurveTo(bx+17,by-11,bx+28,by+3,bx+24,by+20);
    x.bezierCurveTo(bx+19,by+38,bx-20,by+38,bx-24,by+19);x.bezierCurveTo(bx-29,by+3,bx-13,by-16,bx,by-35);x.stroke();
  }
  x.restore();
  borda(9,9,w-18,h-18,16);x.strokeStyle=faixa;x.lineWidth=3;x.stroke();
  const tex=new THREE.CanvasTexture(c);
  tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
  cache.set(key,tex);return tex;
}
export function rotuloAdubo({id,titulo,subtitulo,faixa,geometria}){
  const map=typeof document!=='undefined'?desenhar({id,titulo,subtitulo,faixa}):null;
  const mesh=new THREE.Mesh(geometria,new THREE.MeshBasicMaterial({
    map,color:map?0xffffff:0xf6ecdb,alphaTest:.33,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
  }));
  mesh.name='R\u00F3tulo de adubo: '+titulo+' '+subtitulo;
  mesh.userData.rotulo={titulo,subtitulo};
  mesh.userData.ignorarRaio=true;return mesh;
}
