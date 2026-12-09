import { climaDoDia } from './clima_cultivo.js';
import { registrarDespesa } from './relatorios_vinicola.js';

// Valores de equilíbrio do jogo. Nenhum preço, prazo ou efeito serve de receita de cultivo ou tratamento.
export const EQUIP_CULTIVO = {
  cobertura:{nome:'Cobertura da estufa',custo:520,descricao:'Reduz a exposição ao excesso de chuva e vento, mas não elimina pragas ou doenças.'},
  irrigador:{nome:'Irrigação com controle automático',custo:330,descricao:'Alivia o estresse hídrico no solo em dias secos.'},
  climatizador:{nome:'Controle de temperatura da estufa',custo:660,descricao:'Atenua o calor e o frio extremos no ambiente protegido.'},
  hidroponia:{nome:'Módulo hidropônico',custo:890,descricao:'Cultivo didático sem solo, com raízes em contato com uma solução nutritiva.'},
  aeroponia:{nome:'Módulo aeropônico',custo:1320,descricao:'Cultivo didático com raízes suspensas que recebem névoa nutritiva.'},
};
export const SISTEMAS_CULTIVO = {
  solo:{nome:'Cultivo no solo',descricao:'O clima e a água do solo influenciam o crescimento.'},
  hidroponia:{nome:'Hidroponia',equipamento:'hidroponia',descricao:'O módulo precisa de solução nutritiva preparada para manter o crescimento.'},
  aeroponia:{nome:'Aeroponia',equipamento:'aeroponia',descricao:'Raízes suspensas dependem do módulo e de uma solução nutritiva em dia.'},
};
export const MANEJOS_CULTIVO = {
  ecologico:{nome:'Manejo ecológico de insetos',custo:75,alvo:'insetos',reduz:23,impacto:0,
    descricao:'Monitoramento e barreiras reduzem a pressão de insetos sem o impacto do controle convencional no jogo.'},
  neem:{nome:'Óleo de neem (manejo simulado)',custo:84,alvo:'insetos',reduz:35,impacto:6,
    descricao:'Opção botânica no jogo. O efeito depende do inseto e não significa impacto zero.'},
  convencional:{nome:'Inseticida convencional (simulado)',custo:103,alvo:'insetos',reduz:51,impacto:23,
    descricao:'Reduz a pressão de insetos mais rapidamente, mas eleva o impacto ambiental. Não atua contra doenças fúngicas.'},
  ventilacao:{nome:'Ventilação e manejo preventivo',custo:59,alvo:'fungos',reduz:20,impacto:0,
    descricao:'Em condições de umidade alta, o manejo reduz a pressão de doenças fúngicas no jogo.'},
  bordalesa:{nome:'Calda bordalesa (fungicida simulado)',custo:86,alvo:'fungos',reduz:43,impacto:8,
    descricao:'Opção fungicida no jogo. Reduz fungos e tem impacto ambiental; não cura ataques de insetos.'},
};
export const PERFIS_NUTRIENTES = {
  equilibrado:{nome:'Solução equilibrada',custo:69,dias:3,descricao:'Perfil geral, reduz a carência de nutrientes no módulo.'},
  folhas:{nome:'Solução para crescimento vegetativo',custo:62,dias:2,descricao:'Prioriza o crescimento vegetativo na simulação.'},
  frutos:{nome:'Solução para floração e frutos',custo:81,dias:3,descricao:'Perfil de produção, apropriado para as culturas de frutos e botânicos do jogo.'},
};
export const CULTURAS_SEM_SOLO = ['jambu','repolho','pepino'];
const fruto = new Set(['vinho','gim','jabuticaba','amora','acerola','pepino']);
const vegetativo = new Set(['cachaca','trigo','cerveja','uisque','jambu','repolho']);
const naoEhCultivo = new Set(['refrigerante','vodca','kombucha','cafe','mista']);
const tem = (t,id) => typeof id==='string' && Object.hasOwn(t,id);
const clamp = (v,min,max) => Math.max(min,Math.min(max,v));
const numero = (v,fallback=0) => Number.isFinite(v) ? v : fallback;
const faixa = (v,min,max,fallback=min) => clamp(numero(v,fallback),min,max);
const arred = (v,casas=0) => { const m=10**casas; return Math.round(v*m)/m; };
const diaJogo = s => Math.max(1,Math.floor(numero(s.dia,1)));
export const OCORRENCIAS_CULTIVO={
  cochonilha:{nome:'Cochonilhas',alvo:'insetos',peso:24,texto:'Uma inspeção encontrou colônias nos brotos. A pressão sobre a planta sobe se o ataque continua.'},
  mosca:{nome:'Mosca-das-frutas',alvo:'insetos',peso:30,texto:'O monitoramento encontrou um aumento de moscas perto dos frutos. A perda na colheita pode subir.'},
  gafanhoto:{nome:'Gafanhotos',alvo:'insetos',peso:35,texto:'O tempo seco trouxe gafanhotos. O dano às folhas reduz o crescimento.'},
  fungos:{nome:'Doença fúngica',alvo:'fungos',peso:38,texto:'A umidade prolongada favoreceu manchas nas plantas. Ventilação e manejo específico mitigam o problema.'},
};
const mapaInicial = (dia) => ({equip:[],sistema:'solo',nutrientes:null,diaAtualizado:dia,
  insetos:13,fungos:10,impactoAmbiental:0,manejoDia:0,ultimoManejo:null,ocorrencia:null,manejos:{insetos:0,fungos:0}});

export function normalizarCultivoAvancado(s) {
  const dia=diaJogo(s), atual=s.cultivoAvancado ?? {}, inicial=mapaInicial(dia);
  const ids=Array.isArray(atual.equip) ? atual.equip : Object.keys(atual.equip??{}).filter(k=>atual.equip[k]===true);
  const equip=[...new Set(ids.filter(id=>tem(EQUIP_CULTIVO,id)))];
  const sistema=tem(SISTEMAS_CULTIVO,atual.sistema)&&
    (atual.sistema==='solo'||equip.includes(SISTEMAS_CULTIVO[atual.sistema].equipamento))?atual.sistema:'solo';
  const n=atual.nutrientes;
  const inicio=Math.floor(faixa(n?.dia,1,dia,1));
  const nutrientes=tem(PERFIS_NUTRIENTES,n?.perfil)&&sistema!=='solo'&&n.sistema===sistema&&Number.isFinite(n.dia) ?
    {perfil:n.perfil,sistema,dia:inicio,validadeDia:inicio+PERFIS_NUTRIENTES[n.perfil].dias}:null;
  s.cultivoAvancado={equip,sistema,nutrientes,diaAtualizado:Math.floor(faixa(atual.diaAtualizado,1,dia,dia)),
    insetos:arred(faixa(atual.insetos,0,100,inicial.insetos)),fungos:arred(faixa(atual.fungos,0,100,inicial.fungos)),
    impactoAmbiental:arred(faixa(atual.impactoAmbiental,0,100)),manejoDia:Math.floor(faixa(atual.manejoDia,0,dia)),
    ultimoManejo:tem(MANEJOS_CULTIVO,atual.ultimoManejo)?atual.ultimoManejo:null,
    ocorrencia:tem(OCORRENCIAS_CULTIVO,atual.ocorrencia?.id)&&atual.ocorrencia.ate>=dia
      ? {id:atual.ocorrencia.id,ate:Math.floor(faixa(atual.ocorrencia.ate,dia,dia+4)),dia:Math.floor(faixa(atual.ocorrencia.dia,1,dia,dia))}:null,
    manejos:Object.fromEntries(['insetos','fungos'].map(k=>[k,Math.floor(faixa(atual.manejos?.[k],0,dia))]))};
  return s.cultivoAvancado;
}

const dados = s => s.cultivoAvancado ?? normalizarCultivoAvancado(s);
function pagar(s,n,nome) {
  if (!Number.isFinite(s.caixa)||s.caixa<n) return false;
  s.caixa=arred(s.caixa-n,2);
  s.despesa=arred(numero(s.despesa)+n,2);
  if(Array.isArray(s.movimentoDia?.saidas)) registrarDespesa(s,'Cultivos',nome,n);
  return true;
}
function anotar(s,nome) {
  if(!Array.isArray(s.diario)) return;
  s.diario.unshift('Dia '+diaJogo(s)+' · '+nome);
  s.diario.length=Math.min(24,s.diario.length);
}
export function comprarEquipamentoCultivo(s,id) {
  if (!tem(EQUIP_CULTIVO,id)) return false;
  const f=dados(s), d=EQUIP_CULTIVO[id];
  if(f.equip.includes(id)||!pagar(s,d.custo,d.nome))return false;
  f.equip.push(id);
  anotar(s,d.nome+' instalado.');
  return true;
}
export function selecionarSistemaCultivo(s,id) {
  if(!tem(SISTEMAS_CULTIVO,id))return false;
  const f=dados(s), d=SISTEMAS_CULTIVO[id];
  if(id===f.sistema || d.equipamento&&!f.equip.includes(d.equipamento))return false;
  f.sistema=id;
  f.nutrientes=null;
  anotar(s,'Sistema de cultivo: '+d.nome+'.');
  return true;
}
export function prepararNutrientesCultivo(s,id) {
  if(!tem(PERFIS_NUTRIENTES,id))return false;
  const f=dados(s), d=PERFIS_NUTRIENTES[id], dia=diaJogo(s);
  if(f.sistema==='solo'||!f.equip.includes(f.sistema)||
    f.nutrientes?.perfil===id&&f.nutrientes?.dia===dia||!pagar(s,d.custo,d.nome))return false;
  f.nutrientes={perfil:id,sistema:f.sistema,dia,validadeDia:dia+d.dias};
  anotar(s,d.nome+' preparada para '+SISTEMAS_CULTIVO[f.sistema].nome.toLowerCase()+'.');
  return true;
}
export function aplicarManejoCultivo(s,id) {
  if(!tem(MANEJOS_CULTIVO,id))return false;
  const f=dados(s), d=MANEJOS_CULTIVO[id], dia=diaJogo(s);
  if(f.manejos[d.alvo]===dia||f[d.alvo]<5||!pagar(s,d.custo,d.nome))return false;
  const alvoAtual=OCORRENCIAS_CULTIVO[f.ocorrencia?.id];
  const eficacia=id==='neem'&&['gafanhoto','mosca'].includes(f.ocorrencia?.id)?.55:1;
  f[d.alvo]=Math.max(0,Math.round(f[d.alvo]-d.reduz*eficacia));
  if(alvoAtual?.alvo===d.alvo&&f[d.alvo]<16) f.ocorrencia=null;
  f.impactoAmbiental=clamp(f.impactoAmbiental+d.impacto,0,100);
  f.manejos[d.alvo]=dia;
  f.manejoDia=dia;
  f.ultimoManejo=id;
  anotar(s,d.nome+' aplicado no cenário do jogo.');
  return true;
}

function climaAtual(dia,clima,semente) {
  return clima && typeof clima==='object' ? clima : climaDoDia(dia,semente);
}
function leituras(clima) {
  return {temperatura:faixa(clima.tempMedia,-12,55,(numero(clima.minima,16)+numero(clima.maxima,27))/2),
    chuva:faixa(clima.chuvaMm,0,350),vento:faixa(clima.ventoKmh,0,160)};
}
const onda = (dia,n=0) => ((Math.imul(dia+n,2654435761)>>>0)%997)/997;
function pressaoAmanha(f,dia,clima) {
  const {temperatura,chuva,vento}=leituras(clima);
  const taxaInsetos=Math.max(0,(temperatura-18)*.92+8+onda(dia,31)*13-chuva*.11);
  const taxaFungos=9+Math.max(0,temperatura-16)*.30+Math.min(39,chuva*1.32)+onda(dia,11)*13-(vento>35?5:0);
  return {insetos:arred(clamp(f.insetos*.70+taxaInsetos*.54,0,100)),fungos:arred(clamp(f.fungos*.68+taxaFungos*.56,0,100))};
}
export function preverRiscoCultivo(s,{clima}={}) {
  const f=s.cultivoAvancado??mapaInicial(diaJogo(s)), dia=diaJogo(s)+1;
  const aman=climaAtual(dia,clima,s.nome), {temperatura,chuva}=leituras(aman);
  const razoes=[];
  if(chuva>=13)razoes.push('Chuva e umidade favorecem doenças fúngicas no campo exposto.');
  if(temperatura>=24&&chuva<13)razoes.push('Tempo quente e pouco chuvoso pode aumentar a pressão de insetos.');
  if(!razoes.length)razoes.push('Sem alerta climático forte. A pressão existente ainda merece acompanhamento.');
  return {...pressaoAmanha(f,dia,aman),razoes};
}
export function atualizarCultivoAvancado(s,{clima}={}) {
  const f=dados(s), dia=diaJogo(s);
  if(f.diaAtualizado>=dia)return false;
  const original=f.fungos, origInsetos=f.insetos;
  const seed=[...String(s.nome??'')].reduce((h,c)=>(Math.imul(h,31)+c.charCodeAt(0))|0,2909);
  for(let d=Math.max(f.diaAtualizado+1,dia-30);d<=dia;d++) {
    const c=climaAtual(d,d===dia?clima:null,s.nome);
    const pressao=pressaoAmanha(f,d,c);
    if(f.ocorrencia?.ate<d) f.ocorrencia=null;
    if(d>=3&&!f.ocorrencia) {
      const chave=onda(d,seed+21), r=onda(d,seed+113), umido=c.chuvaMm>=13;
      const id=umido?'fungos':c.diasSemChuva>=4&&chave>.43?'gafanhoto':chave>.50?'mosca':'cochonilha';
      const chance=umido?.29:c.diasSemChuva>=4?.26:.17;
      // Irrigação reduz o gatilho de estresse em tempo seco; não impede entrada de insetos.
      const protecao=id==='gafanhoto'&&f.equip.includes('irrigador')?.74:1;
      if(r<chance*protecao) {
        const evento=OCORRENCIAS_CULTIVO[id];
        f.ocorrencia={id,dia:d,ate:d+2};
        pressao[evento.alvo]=Math.min(100,pressao[evento.alvo]+evento.peso);
        if(d===dia) anotar(s,evento.nome+' no campo. Abra Clima e cultivo para decidir o manejo.');
      }
    }
    if(f.ocorrencia&&f.ocorrencia.dia<d) {
      const evento=OCORRENCIAS_CULTIVO[f.ocorrencia.id];
      pressao[evento.alvo]=Math.min(100,pressao[evento.alvo]+4);
    }
    f.insetos=pressao.insetos;
    f.fungos=pressao.fungos;
    f.impactoAmbiental=Math.max(0,f.impactoAmbiental-5);
  }
  f.diaAtualizado=dia;
  if ((original<55&&f.fungos>=55)||(origInsetos<55&&f.insetos>=55))
    anotar(s,'O campo mostrou pressão elevada. Confira o painel de pragas e doenças.');
  return true;
}

export function efeitosCultivoAvancado(s,bebida=s.produto,{clima,sistema:preferido,exposto=false}={}) {
  const f=s.cultivoAvancado??mapaInicial(diaJogo(s));
  const {temperatura,chuva,vento}=leituras(climaAtual(diaJogo(s),clima,s.nome));
  const equip=f.equip??[], abrigo=!exposto&&equip.includes('cobertura'), irrigada=equip.includes('irrigador'), frio=!exposto&&equip.includes('climatizador');
  const pedido=tem(SISTEMAS_CULTIVO,preferido)?preferido:f.sistema??'solo';
  const sistema=exposto||!CULTURAS_SEM_SOLO.includes(bebida)||pedido==='solo'||!equip.includes(pedido)?'solo':pedido, solucao=f.nutrientes;
  const ativa=sistema!=='solo'&&solucao?.sistema===sistema&&(solucao.validadeDia??0)>diaJogo(s);
  const ajustada=ativa&&(solucao.perfil==='equilibrado'||solucao.perfil==='frutos'&&fruto.has(bebida)||solucao.perfil==='folhas'&&vegetativo.has(bebida));
  const insetos=numero(f.insetos,13),fungos=numero(f.fungos,10);
  const calor=Math.max(0,temperatura-27), frieza=Math.max(0,16-temperatura);
  const termico=(calor*2.8+frieza*2.1)*(frio ? .37 : 1);
  const hidrico=sistema==='solo'?(Math.max(0,6-chuva)*(irrigada ? .40 : 1.35)+Math.max(0,chuva-15)*(abrigo ? .23 : .80)+(climaAtual(diaJogo(s),clima,s.nome).condicao==='estiagem'?(irrigada?3:14):0)):0;
  const ventania=Math.max(0,vento-24)*(abrigo ? .12 : .46);
  const deficit=sistema==='solo'?0:!ativa?(sistema==='aeroponia'?38:28):ajustada?0:9;
  const pressao=Math.max(0,insetos-10)*(abrigo ? .25 : .34)+Math.max(0,fungos-8)*(abrigo ? .29 : .46);
  const polinizadores=bebida==='hidromel'?numero(f.impactoAmbiental)*.28:0;
  const estresse=naoEhCultivo.has(bebida)?0:arred(clamp(pressao+termico+hidrico+ventania+deficit+polinizadores,0,100));
  const fenomenos=[];
  if(insetos>=32)fenomenos.push('Pressão de insetos');
  if(fungos>=31)fenomenos.push('Risco de doenças fúngicas');
  if(termico>=7)fenomenos.push('Estresse de temperatura');
  if(hidrico>=7)fenomenos.push(chuva>15?'Excesso de chuva':'Falta de água');
  if(ventania>=7)fenomenos.push('Ventania');
  if(deficit)fenomenos.push(ativa?'Solução pouco ajustada à cultura':'Falta solução nutritiva em dia');
  if(polinizadores>=5)fenomenos.push('Impacto sobre polinizadores');
  const ganho=estresse<=24&&ajustada&&!naoEhCultivo.has(bebida) ? .055 : 0;
  const ritmoNutri=ajustada?(sistema==='aeroponia'?.88:.93):1;
  return {estresse,fenomenos,multiplicadorRendimento:arred(clamp(1-estresse*.0056+ganho,.44,1.06),3),
    multiplicadorTempo:arred((1+estresse*.005)*ritmoNutri,3),
    ajusteBrix: bebida==='vinho'||bebida==='cachaca'?arred(-Math.max(0,estresse-6)*.034,1):0,
    ajusteSensorial: -arred(Math.max(0,estresse-8)*.23),solucaoAtiva:ativa,sistema};
}
