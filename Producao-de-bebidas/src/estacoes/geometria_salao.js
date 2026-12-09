import { grupo } from '../render/kit.js';

export const BASE_PALCO_SALAO=Object.freeze({
  y:.36,x0:25.81,x1:32.93,z0:26.16,z1:28.76,
  escadas:Object.freeze([26.54,32.20]),meiaEscada:.38,inicioEscada:25.707,
});
export const PORTAS_SALAO=Object.freeze([
  {nome:'Entrada principal do salão',x:32,z:14.63,largura:2.76,eixo:'x'},
  {nome:'Porta norte da piscina',x:34.28,z:17.285,largura:2.83,eixo:'z'},
  {nome:'Porta sul da piscina',x:34.28,z:25.055,largura:2.47,eixo:'z'},
]);

export function pisoPalco(x,z){
  const {x0,x1,z0,z1,y,escadas,meiaEscada,inicioEscada}=BASE_PALCO_SALAO;
  if(x>=x0&&x<=x1&&z>=z0&&z<=z1)return y;
  if(z>=inicioEscada&&z<z0&&escadas.some(v=>Math.abs(x-v)<=meiaEscada)){
    // A altura acompanha de fato os dois pisos horizontais dos degraus.
    return z<25.848?.121:.242;
  }
  return null;
}
export function colisoesPalco(){
  const {x0,x1,z0,z1,meiaEscada,escadas}=BASE_PALCO_SALAO;
  const [a,b]=escadas;
  return [
    [x0,x0+.045,z0,z1],[x1-.045,x1,z0,z1],[x0,x1,z1-.05,z1],
    [x0,a-meiaEscada,z0,z0+.047],[a+meiaEscada,b-meiaEscada,z0,z0+.047],
    [b+meiaEscada,x1,z0,z0+.047],
  ];
}

export function montarPortasSalao(pai,{add,caixa,mMadeira,mFerro,mCobre,mVidro,mLuz,x0,z0}){
  const portas=PORTAS_SALAO.map(def=>{
    const {nome,x,z,largura,eixo}=def,meia=largura*.5,folhaW=meia-.031;
    const g=add(pai,grupo(nome),x-x0,0,z-z0);
    // O eixo local X sempre atravessa o vão, e Z cruza a parede.
    g.rotation.y=eixo==='x'?0:Math.PI/2;
    caixa(g,mFerro,0,.009,0,largura+.08,.018,.25).name='Soleira nivelada';
    caixa(g,mMadeira,0,2.56,0,largura+.14,.184,.136).name='Verga de madeira';
    caixa(g,mFerro,0,2.463,.072,largura+.063,.044,.077);
    caixa(g,mCobre,0,2.43,.095,largura+.08,.026,.034);
    for(const lado of [-1,1]){
      caixa(g,mMadeira,lado*(meia+.025),1.285,0,.102,2.57,.164);
      caixa(g,mFerro,lado*(meia+.029),.088,0,.107,.166,.173);
      caixa(g,mCobre,lado*(meia+.026),2.284,.096,.071,.103,.019).name='Sensor de presença';
      if(mLuz)caixa(g,mLuz,lado*(meia+.026),2.297,.111,.044,.041,.014);
    }
    const folhas=[-1,1].map(s=>{
      const p=add(g,grupo(s<0?'Folha de correr esquerda':'Folha de correr direita'),s*(meia*.5),0,.037);
      caixa(p,mVidro,0,1.344,0,folhaW-.116,1.972,.031);
      for(const u of [-1,1]){
        caixa(p,mMadeira,u*(folhaW*.5-.032),1.219,0,.064,2.388,.073);
        caixa(p,mCobre,u*(folhaW*.5-.029),1.226,.040,.014,2.328,.011);
      }
      caixa(p,mMadeira,0,.203,0,folhaW,.325,.079);
      caixa(p,mMadeira,0,2.386,0,folhaW,.073,.073);
      caixa(p,mMadeira,0,1.222,0,folhaW,.078,.073);
      for(const y of [.114,.177,.240,.303])caixa(p,mFerro,0,y,.042,folhaW-.147,.021,.013);
      for(const u of [-1,1]){
        const px=-s*(folhaW*.5-.157),zs=u*.075;
        caixa(p,mCobre,px,1.136,zs,.034,.30,.034);
        for(const y of [1.014,1.256])caixa(p,mFerro,px,y,u*.058,.045,.043,.083);
      }
      return {p,s};
    });
    return {...def,meia,g,folhaW,folhas,abertura:0,tempoLivre:0};
  });
  const local=(d,x,z)=>d.eixo==='x'?[x-d.x,z-d.z]:[-(z-d.z),x-d.x];
  function tick(anim,posicoes){
    const dt=Math.min(.085,Math.max(0,Number(anim?.dt)||0));
    if(!dt)return;
    const agentes=posicoes?.length?posicoes:[anim?.camera?.position];
    for(const d of portas){
      let quer=false;
      for(const p of agentes){
        const x=Array.isArray(p)?p[0]:p?.x,z=Array.isArray(p)?p[1]:p?.z;
        if(!Number.isFinite(x)||!Number.isFinite(z))continue;
        const [u,v]=local(d,x,z);
        if(Math.abs(u)<d.meia+.40&&Math.abs(v)<1.53){quer=true;break;}
      }
      if(quer)d.tempoLivre=.55;else d.tempoLivre=Math.max(0,d.tempoLivre-dt);
      const alvo=d.tempoLivre>0?1:0;
      const antes=d.abertura;
      d.abertura += (alvo-d.abertura)*Math.min(1,dt*(alvo?5.6:3.4));
      if(Math.abs(alvo-d.abertura)<.001)d.abertura=alvo;
      if(antes===d.abertura)continue;
      for(const {p,s} of d.folhas)p.position.x=s*(d.meia*.5+(d.meia+.075)*d.abertura);
    }
  }
  function bloqueia(x,z,raio=.20){
    for(const d of portas){
      const [u,v]=local(d,x,z);
      if(Math.abs(u)>d.meia+.09||Math.abs(v-.037)>.053+raio)continue;
      for(const {p} of d.folhas){
        if(Math.abs(u-p.position.x)<=d.folhaW/2+raio)return true;
      }
    }
    return false;
  }
  return {portas,tick,bloqueia};
}
