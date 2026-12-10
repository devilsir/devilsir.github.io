import * as T from '../../vendor/three.module.js';

// Quantidades estáveis: abrir uma porta ou acender uma luminária não deve
// gerar uma nova variante de shader para todos os materiais do campus.
export function montarLuzesDeProximidade(cena) {
  const grupo=new T.Group();
  grupo.name='Luzes locais do mapa'; grupo.visible=false;
  const pontos=Array.from({length:4},()=>new T.PointLight(0,0,1,2));
  const focos=Array.from({length:1},()=>new T.SpotLight(0,0,1,.30,.6,2));
  grupo.add(...pontos,...focos,...focos.map(l=>l.target));
  cena.add(grupo);
  const fontes=[], estados=[], p=new T.Vector3();
  const candidatasP=[],candidatasS=[];
  let anterior, reavaliar=0;
  function usar(raiz,camera,t,render) {
    if (raiz!==anterior||t>=reavaliar||t<reavaliar-2) {
      fontes.length=0;
      raiz.traverse(o=>{if((o.isPointLight||o.isSpotLight)&&!o.castShadow)fontes.push(o);});
      anterior=raiz;reavaliar=t+1.6;
    }
    candidatasP.length=candidatasS.length=0;
    try {
      for(const luz of fontes) {
        if(!camera.layers.test(luz.layers))continue;
        let vis=true;
        for(let o=luz;o&&o!==cena;o=o.parent){if(!o.visible||!o.parent){vis=false;break;}}
        if(!vis)continue;
        estados.push([luz,luz.layers.mask]);luz.layers.mask=0;
        if(luz.intensity<=0)continue;
        luz.getWorldPosition(p);
        const d=p.distanceTo(camera.position), alcance=luz.distance||40;
        // Luzes adjacentes preservam o brilho pelas portas e janelas.
        if(d>alcance+10)continue;
        (luz.isSpotLight?candidatasS:candidatasP).push([d-alcance*.45,luz]);
      }
      for(const [slots,lista] of [[pontos,candidatasP],[focos,candidatasS]]) {
        lista.sort((a,b)=>a[0]-b[0]);
        slots.forEach((dest,i)=>{
          const orig=lista[i]?.[1];
          dest.layers.mask=camera.layers.mask;
          if(!orig){dest.intensity=0;return;}
          orig.getWorldPosition(dest.position);
          dest.color.copy(orig.color);dest.intensity=orig.intensity;
          dest.distance=orig.distance;dest.decay=orig.decay;
          if(dest.isSpotLight){dest.angle=orig.angle;dest.penumbra=orig.penumbra;orig.target.getWorldPosition(dest.target.position);}
        });
      }
      grupo.visible=true;render();
    } finally {
      grupo.visible=false;
      for(const [luz,mask] of estados)luz.layers.mask=mask;
      estados.length=0;
    }
  }
  return {usar};
}
