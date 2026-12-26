
import * as THREE from '../../vendor/three.module.js';
import {caixa,grupo,cilindro} from '../render/kit.js';
import { fundirPorMaterial } from '../render/refino.js';

export const PORTAS_CAMPUS=Object.freeze([
  {id:'cantina',nome:'Porta da cantina',x:-11,z:14.82,largura:2.24,altura:3.04,cor:0x435b50},
  {id:'oficina',nome:'Porta da oficina',x:-24.2,z:16.21,largura:2.55,altura:3.07,cor:0x79583f},
  {id:'horta',nome:'Porta lateral da horta',x:-29.04,z:22.545,largura:2.07,altura:3.09,giro:Math.PI/2,cor:0x79583f},
  {id:'farmacia',nome:'Porta da farmácia',x:24.5,z:-7.90,largura:2.10,altura:2.58,tema:'pintura',cor:0x567769},
].map(Object.freeze));

export const PORTAS_FARMACIA_INTERNA=Object.freeze([
  {id:'farmacia-ala-esq',nome:'Porta esquerda da ala farmacêutica',x:23.02,z:-14.81,largura:1.94,altura:2.70,sentidoUnico:-1},
  {id:'farmacia-ala-dir',nome:'Porta direita da ala farmacêutica',x:25.98,z:-14.81,largura:1.94,altura:2.70,sentidoUnico:1},
  {id:'farmacia-purificacao',nome:'Porta do setor de purificação',x:24.5,z:-21.03,largura:2.36,altura:2.70},
  {id:'farmacia-utilidades',nome:'Porta do setor de utilidades',x:24.5,z:-26.55,largura:2.36,altura:2.70},
  {id:'farmacia-sala-biologica',nome:'Porta da sala de proteção biológica',x:24.5,z:-32.96,largura:2.36,altura:2.70},
].map(def=>Object.freeze({tema:'pintura',cor:0x59766e,vidro:0xc8e9e3,...def})));

export function portaDeCorrer(pai,{nome,x,z,largura,altura=2.92,giro=0,tema='madeira',cor=0x567064,vidro=0xc0ded6,sentidoUnico=0}) {
  const raiz=grupo(nome);raiz.position.set(x,0,z);raiz.rotation.y=giro;pai.add(raiz);
  const outraPorta=!!sentidoUnico;
  const folha=outraPorta?largura+.045:largura*.50;
  function box(p,w,h,d,x,y,z,k,c){
    const m=caixa(w,h,d,k,c);m.position.set(x,y,z);m.castShadow=false;p.add(m);return m;
  }
  const curso=outraPorta?largura*1.018:folha*.91;
  const trilho=outraPorta?largura+curso+.095:largura+.18;
  box(raiz,trilho,.118,.22,outraPorta?sentidoUnico*curso/2:0,altura+.038,0,'inoxEscuro',0x4b6055);
  if(outraPorta){
    box(raiz,trilho,.028,.098,sentidoUnico*curso/2,altura-.035,0,'inox',0x92a89d);
  }
  const paineis=(outraPorta?[sentidoUnico]:[-1,1]).map(sinal=>{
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
    return {p:fundirPorMaterial(p),sinal}; // a folha corre inteira: uma malha por material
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
    for(const {p,sinal} of paineis)p.position.x=sinal*((outraPorta?0:folha/2+.014)+aberto*curso);
  }
  set(0);
  return {
    raiz,
    get aberta() { return aberto > .03; },
    tick(dt,pessoas) {
      if(dt<=0)return;
      const meta=pessoas.some(p=>p&&perto(p))?1:0;
      if(Math.abs(aberto-meta)>.001)set(Math.abs(aberto-meta)<.007?meta:THREE.MathUtils.damp(aberto,meta,9,dt));
    },
    bloqueia(px,pz) {
      const [d,h]=local(px,pz),adx=Math.abs(d);
      if(Math.abs(h)>=.20||adx>=largura*.5+.065)return false;
      if(outraPorta)return d*sentidoUnico+.19>= -folha/2+aberto*curso;
      return adx<largura*.49&&adx+.20>aberto*curso;
    },
    dispose(){raiz.removeFromParent();raiz.traverse(o=>o.geometry?.dispose());},
  };
}

