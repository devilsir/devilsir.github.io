
import * as THREE from '../../vendor/three.module.js';
import {caixa,grupo,cilindro} from '../render/kit.js';

export function portaDeCorrer(pai,{nome,x,z,largura,altura=2.92,giro=0,tema='madeira',cor=0x567064,vidro=0xc0ded6}) {
  const raiz=grupo(nome);raiz.position.set(x,0,z);raiz.rotation.y=giro;pai.add(raiz);
  const folha=largura*.50;
  function box(p,w,h,d,x,y,z,k,c){
    const m=caixa(w,h,d,k,c);m.position.set(x,y,z);m.castShadow=false;p.add(m);return m;
  }
  box(raiz,largura+.18,.118,.22,0,altura+.038,0,'inoxEscuro',0x4b6055);
  const paineis=[-1,1].map(sinal=>{
    const p=grupo(sinal<0?'Folha esquerda':'Folha direita');
    raiz.add(p);
    const pe=.08;
    for(const x of [-folha/2+.039,folha/2-.039])box(p,pe,altura,.10,x,altura/2,0,tema,cor);
    for(const y of [.049,altura-.042,altura*.38])box(p,folha,.083,.115,0,y,0,tema,cor);
    box(p,folha-.139,altura*.34,.065,0,altura*.19,0,tema,cor);
    box(p,folha-.154,altura*.58,.026,0,altura*.683,0,'vidro',vidro);
    for(const d of [-1,1]){
      const pux=cilindro(.018,.018,.34,'inox',0xbdc2ac,10);
      pux.position.set(-sinal*(folha/2-.115),1.09,d*.097);p.add(pux);
      for(const y of [.945,1.236])box(p,.042,.033,.073,-sinal*(folha/2-.115),y,d*.069,'inox',0xaeb7a7);
    }
    return {p,sinal};
  });
  const cos=Math.cos(giro),sin=Math.sin(giro);
  let aberto=0;
  const local=(px,pz)=>{const dx=px-x,dz=pz-z;return [cos*dx-sin*dz,sin*dx+cos*dz];};
  function perto({x:px,y=0,z:pz}) {
    const [d,h]=local(px,pz);
    return Math.abs(d)<largura*.5+.46&&Math.abs(h)<2.12&&y>-.19&&y<.9;
  }
  function set(n){
    aberto=n;
    for(const {p,sinal} of paineis)p.position.x=sinal*(folha/2+.014+aberto*folha*.91);
  }
  set(0);
  return {
    raiz,
    tick(dt,pessoas) {
      if(dt<=0)return;
      const meta=pessoas.some(p=>p&&perto(p))?1:0;
      if(Math.abs(aberto-meta)>.001)set(Math.abs(aberto-meta)<.007?meta:THREE.MathUtils.damp(aberto,meta,9,dt));
    },
    bloqueia(px,pz) {
      const [d,h]=local(px,pz),adx=Math.abs(d);
      return Math.abs(h)<.20&&adx<largura*.49&&adx+.20>aberto*folha*.91;
    },
    dispose(){raiz.removeFromParent();raiz.traverse(o=>o.geometry?.dispose());},
  };
}

