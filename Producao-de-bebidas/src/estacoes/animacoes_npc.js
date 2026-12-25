import { passada } from './gestos_npc.js';

// Perfis por ação: identidade estável do NPC, sem variar a pose do jogador.
const andar=[
  {nome:'passada tranquila',cad:.94,quadril:.425,joelho:.52,braco:.43,cotovelo:.13,balanco:.020,inclinacao:-.026,onda:.045},
  {nome:'passada decidida',cad:1.091,quadril:.525,joelho:.67,braco:.58,cotovelo:.21,balanco:.035,inclinacao:-.067,onda:-.085},
  {nome:'passo curto e leve',cad:1.205,quadril:.352,joelho:.63,braco:.34,cotovelo:.25,balanco:.014,inclinacao:-.017,onda:.071},
  {nome:'passo firme e demorado',cad:.877,quadril:.572,joelho:.48,braco:.51,cotovelo:.105,balanco:.048,inclinacao:-.049,onda:-.15},
];
const correr=[
  {nome:'corrida de passadas longas',cad:1.02,quadril:.735,joelho:1.012,braco:.74,cotovelo:.70,balanco:.027,inclinacao:-.225,onda:-.071},
  {nome:'corrida de passada rápida',cad:1.18,quadril:.628,joelho:.813,braco:.58,cotovelo:1.03,balanco:.046,inclinacao:-.158,onda:.125},
  {nome:'corrida compacta',cad:1.113,quadril:.570,joelho:.922,braco:.39,cotovelo:.98,balanco:.016,inclinacao:-.207,onda:.046},
  {nome:'corrida de braços fortes',cad:.967,quadril:.752,joelho:1.18,braco:.96,cotovelo:.74,balanco:.062,inclinacao:-.269,onda:-.14},
];
const sentar=[
  {nome:'sentar ereto',vel:11.5,inclinacao:-.035,pendor:.012,coxa:1.28,joelho:-1.31,abertura:.035,braco:.30,cotovelo:.47},
  {nome:'sentar e apoiar-se',vel:8.9,inclinacao:-.141,pendor:-.060,coxa:1.19,joelho:-1.28,abertura:.119,braco:.51,cotovelo:.73},
  {nome:'sentar com mãos no colo',vel:10.2,inclinacao:-.085,pendor:.006,coxa:1.259,joelho:-1.30,abertura:.016,braco:.465,cotovelo:.57,maoCentro:.130},
  {nome:'sentar descansado de lado',vel:7.5,inclinacao:.112,pendor:.112,coxa:1.39,joelho:-1.43,abertura:.182,braco:.16,cotovelo:.34,maoCentro:-.105},
];
const comer=[
  {nome:'mordida curta',periodo:1.84,entrada:.17,elevacao:.51,sustenta:.68,termina:1.12,ombro:.59,
   ombroBoca:1.21,fecharLado:.94,cotoveloBoca:.83,cabeca:.124,segundo:false},
  {nome:'provar devagar',periodo:2.27,entrada:.28,elevacao:.78,sustenta:1.10,termina:1.63,ombro:.41,
   ombroBoca:1.27,fecharLado:.93,cotoveloBoca:.84,cabeca:.208,segundo:true},
  {nome:'duas mordidas leves',periodo:2.64,entrada:.12,elevacao:.37,sustenta:.49,termina:.80,ombro:.54,
   ombroBoca:1.24,fecharLado:.945,cotoveloBoca:.83,cabeca:.146,segundo:false,repetir:[.89,1.12,1.28,1.62]},
  {nome:'mordida com pausa longa',periodo:3.08,entrada:.48,elevacao:.93,sustenta:1.29,termina:1.91,ombro:.36,
   ombroBoca:1.26,fecharLado:.928,cotoveloBoca:.85,cabeca:.226,segundo:true,pausa:.39},
];
const mix=(a,b,t)=>a+(b-a)*t;
export function suaveNPC(v,a,b){
  const k=Math.max(0,Math.min(1,(v-a)/(b-a)));return k*k*(3-2*k);
}
function hash(v){
  let n=(v??0)|0;
  n=Math.imul(n^(n>>>16),0x7feb352d);
  n=Math.imul(n^(n>>>15),0x846ca68b);
  return (n^(n>>>16))>>>0;
}
export function perfilAnimacaoNPC(semente){
  // Avalanche do identificador inteiro: visitantes que correm não compartilham
  // a mesma variante só por terem o mesmo número módulo quatro.
  const h=hash(semente^0x69bb51ef);
  return {
    andar:andar[(h&1)|((h>>>3)&2)],correr:correr[((h>>>5)&1)|((h>>>6)&2)],
    sentar:sentar[((h>>>11)&1)|((h>>>14)&2)],comer:comer[((h>>>18)&1)|((h>>>21)&2)],
    conversar:(h>>>2)&1,escutar:(h>>>9)&1,rir:(h>>>20)&1,comprar:(h>>>27)&1,
    fase:(h>>>24)/64,
  };
}
/** Passada na velocidade dada. `distancia` é o que o personagem andou no quadro, na escala do próprio corpo. */
export function amostrarPassoNPC(perfil,velocidade,fase,saida,distancia=0,amplitude=1){
  const r=suaveNPC(velocidade,2.10,2.68), a=perfil.andar,b=perfil.correr;
  saida.corrida=r;
  saida.quadril=mix(a.quadril*1.28,b.quadril*.85,r);
  saida.joelhoMax=.62+.6*mix(a.joelho,b.joelho,r);
  saida.braco=mix(a.braco,b.braco,r);
  saida.cotovelo=mix(a.cotovelo,b.cotovelo,r);
  saida.balanco=mix(a.balanco,b.balanco,r);
  saida.inclinacao=mix(a.inclinacao,b.inclinacao,r);
  saida.fase=fase;
  return passada(saida,distancia,amplitude);
}
/** Abertura das pernas conforme a velocidade: quem anda devagar dá passos menores. */
export const amplitudePasso=velocidade=>.60+.40*Math.min(1,velocidade/1.65);
/** Passada do jogador, que não tem uma identidade sorteada. */
export const PERFIL_JOGADOR={andar:{...andar[1],quadril:.47,balanco:.026},correr:correr[0],sentar:{...sentar[0],vel:12}};
export function gestoComerNPC(tempo,perfil,saida){
  const t=(Math.max(0,tempo)+.08)%perfil.periodo;
  const primeira=suaveNPC(t,perfil.entrada,perfil.elevacao)*(1-suaveNPC(t,perfil.sustenta,perfil.termina));
  const dupla=perfil.repetir;
  const outra=dupla ? suaveNPC(t,dupla[0],dupla[1])*(1-suaveNPC(t,dupla[2],dupla[3]))*.92 : 0;
  saida.mordida=Math.max(primeira,outra);
  saida.mastigar=suaveNPC(t,perfil.elevacao,perfil.sustenta+.17)*(1-suaveNPC(t,perfil.termina+(perfil.pausa??0),perfil.periodo-.13))
    *(.72+.28*Math.sin(t*(perfil.segundo?16:22)));
  saida.perfil=perfil;return saida;
}

// Output is reused per NPC. Values describe local joint adjustments, not objects or route state.
export function gestoSocialNPC(gesto,perfil,t,progresso,saida,maoOcupada,simplificar=false){
  if(gesto!=='conversar'&&gesto!=='escutar'&&gesto!=='rir'&&gesto!=='comprar')return null;
  const versao=perfil[gesto],comTempo=Number.isFinite(progresso);
  const p=comTempo?Math.max(0,Math.min(1,progresso)):0;
  const fase=t+perfil.fase;
  const habilitarR=maoOcupada!=='direita'&&maoOcupada!=='ambas';
  const habilitarL=maoOcupada!=='esquerda'&&maoOcupada!=='ambas';
  const entra=comTempo?suaveNPC(p,0,.13)*(1-suaveNPC(p,.89,1)):1;
  saida.ativaD=false;saida.ativaE=false;saida.boca=false;
  saida.inclinar=0;saida.pender=0;saida.assentir=0;saida.inclinarCabeca=0;saida.sorrir=false;
  if(gesto==='conversar'){
    const onda=.5+.5*Math.sin(fase*(versao?4.8:6.3));
    const marcar=entra*(.51+.49*onda);
    saida.inclinar=-.043*marcar;saida.assentir=(onda-.54)*.077*entra;
    saida.inclinarCabeca=(versao?-.063:.056)*marcar;
    saida.boca=marcar>.33;saida.sorrir=versao===1;
    if(habilitarR){
      saida.ativaD=true;saida.dx=.37+marcar*(versao?.45:.38);
      saida.dz=.11+marcar*(versao?.27:.13);saida.de=.40+marcar*(versao?.25:.52);saida.dg=.20;
    }
    if(habilitarL&&versao){
      saida.ativaE=true;saida.ex=.34+(1-onda)*.39*entra;
      saida.ez=-.10-marcar*.29;saida.ee=.55+(1-onda)*.25;saida.eg=.13;
    }
    if(!habilitarR&&habilitarL&&!versao){
      saida.ativaE=true;saida.ex=.37+marcar*.38;saida.ez=-.11-marcar*.13;saida.ee=.40+marcar*.52;saida.eg=.20;
    }
  }else if(gesto==='escutar'){
    const u=comTempo?p:((fase*.49)%1+1)%1;
    const aceno=versao===0?suaveNPC(u,.26,.40)*(1-suaveNPC(u,.46,.62)):
      suaveNPC(u,.49,.57)*(1-suaveNPC(u,.68,.79));
    saida.inclinar=versao?-.062*entra:-.024*entra;
    saida.assentir=aceno*(versao?.166:.216)*entra;
    saida.inclinarCabeca=(versao?.112:-.048)*entra;
    saida.sorrir=versao===0&&aceno>.38;
    if(versao&&habilitarR&&!simplificar){
      saida.ativaD=true;saida.dx=.33+.19*entra;saida.dz=-.16*entra;saida.de=.67+.24*entra;saida.dg=.20;
    }
  }else if(gesto==='rir'){
    const risada=entra*(.52+.48*Math.sin(fase*(versao?11.9:9.8))**2);
    saida.inclinar=(versao?-.123:.096)*risada;saida.pender=(versao?-.056:.036)*risada;
    saida.assentir=(versao?.162:-.194)*risada;
    saida.inclinarCabeca=(versao?.022:-.077)*risada;
    saida.boca=risada>.25;saida.sorrir=risada>.14;
    if(habilitarR){
      saida.ativaD=true;saida.dx=(versao?.51:.40)+risada*.24;
      saida.dz=(versao?-.22:.17)+risada*(versao?-.19:.23);saida.de=(versao?1.09:.56)+risada*.14;saida.dg=.23;
    }
    if(habilitarL&&versao){
      saida.ativaE=true;saida.ex=.35+risada*.19;saida.ez=.15+risada*.10;saida.ee=.75+risada*.24;saida.eg=.17;
    }
  }else{
    // Contact depends on caller's normalized transaction, not on rendering FPS.
    const u=comTempo?p:((fase*.56)%1+1)%1;
    const chegar=suaveNPC(u,versao?.26:.17,.58)*(1-suaveNPC(u,.72,.95));
    const recolher=versao?suaveNPC(u,.69,.83)*(1-suaveNPC(u,.91,1)):0;
    saida.inclinar=-.045*chegar;saida.assentir=.064*chegar-.048*recolher;
    saida.sorrir=u>.74&&u<.95;
    if(habilitarR){
      saida.ativaD=true;saida.dx=.24+(versao?.83:1.12)*chegar+.23*recolher;
      saida.dz=.088-(versao?.16:.05)*chegar;saida.de=.36+(.17-chegar*.30)*chegar+.44*recolher;
      saida.dg=.30+.55*suaveNPC(u,.53,.66)*(1-suaveNPC(u,.91,1));
    }
  }
  return saida;
}
