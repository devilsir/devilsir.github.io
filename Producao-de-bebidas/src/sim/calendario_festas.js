// Calendário civil brasileiro, sem depender do avanço de dias na partida.
const calendario = new Intl.DateTimeFormat('en',{timeZone:'America/Sao_Paulo',year:'numeric',month:'numeric'});
export function pascoaGregoriana(ano) {
  // Algoritmo gregoriano publicado pelo U.S. Naval Observatory.
  let c=Math.floor(ano/100), n=ano-19*Math.floor(ano/19);
  let k=Math.floor((c-17)/25), i=c-Math.floor(c/4)-Math.floor((c-k)/3)+19*n+15;
  i-=30*Math.floor(i/30);
  i-=Math.floor(i/28)*(1-Math.floor(i/28)*Math.floor(29/(i+1))*Math.floor((21-n)/11));
  let j=ano+Math.floor(ano/4)+i+2-c+Math.floor(c/4); j-=7*Math.floor(j/7);
  const l=i-j, mes=3+Math.floor((l+40)/44), dia=l+28-31*Math.floor(mes/4);
  return new Date(Date.UTC(ano,mes-1,dia,12));
}
export function festaNoMes(data=new Date()) {
  if(!(data instanceof Date)||!Number.isFinite(data.getTime()))return null;
  const partes=calendario.formatToParts(data), ano=Number(partes.find(x=>x.type==='year')?.value);
  const mes=Number(partes.find(x=>x.type==='month')?.value);
  if(mes===1)return 'ano-novo';
  if(mes===10)return 'halloween';
  if(mes===12)return 'natal';
  const pascoa=pascoaGregoriana(ano), carnaval=new Date(pascoa.getTime()-47*86400000);
  return mes===pascoa.getUTCMonth()+1?'pascoa':mes===carnaval.getUTCMonth()+1?'carnaval':null;
}
export const FESTAS_CAMPUS={
  'ano-novo':{titulo:'FELIZ ANO NOVO',linha:'UM BRINDE À NOVA SAFRA',cores:[0xf6e8b4,0xeee8e2,0xd2a54d]},
  carnaval:{titulo:'CARNAVAL',linha:'BLOCO DA COLHEITA',cores:[0xb63973,0xdca746,0x41a7a3,0x8956a4]},
  pascoa:{titulo:'FELIZ PÁSCOA',linha:'CESTA DA COLHEITA',cores:[0xd997a0,0xc6b364,0x86b69f]},
  halloween:{titulo:'HALLOWEEN',linha:'COLHEITA DE OUTUBRO',cores:[0x8f496e,0xe38c3f,0x433049]},
  natal:{titulo:'FELIZ NATAL',linha:'BOAS FESTAS DA VINÍCOLA',cores:[0xaa413f,0x426d50,0xe4bc69]},
};
