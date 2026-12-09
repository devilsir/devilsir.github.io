import * as THREE from '../../vendor/three.module.js';
import { BEBIDAS } from '../sim/catalogo_jogo.js';
import { chaveGarrafas } from '../sim/adega.js';
import { SABORES_AJUSTE } from '../sim/ajustes_lote.js';
import { caixa,esfera,grupo } from '../render/kit.js';
import { passoPessoa } from './caminhos_mercado.js';
import { pessoa3D } from './pessoas_vinicola.js';

const semAlcool=new Set(['refrigerante','cafe']);
export const PERFIS_VISITANTES = {
  vinhos:{nome:'Apreciador de vinhos',preferencias:['vinho','hidromel'],tolerancia:1.40,reserva:6,orcamento:105,prova:true,chegada:'agradecer',espera:'olharAoRedor'},
  economico:{nome:'À procura de uma oferta',preferencias:['cerveja','refrigerante','vinho'],tolerancia:.99,reserva:-4,orcamento:54,prova:false,chegada:'assentir',espera:'consultarHora'},
  semalcool:{nome:'Prefere bebida sem álcool',preferencias:['refrigerante','cafe'],tolerancia:1.27,reserva:0,orcamento:46,semAlcool:true,prova:false,chegada:'acenar',espera:'olharAoRedor'},
  curioso:{nome:'Gosta de experimentar',preferencias:['kombucha','mista','hidromel','gim','vinho'],tolerancia:1.27,reserva:1,orcamento:85,prova:true,chegada:'olharAoRedor',espera:'pensar'},
  envelhecido:{nome:'Procura bebidas envelhecidas',preferencias:['uisque','vinho','cachaca','gim'],tolerancia:1.51,reserva:8,orcamento:140,prova:true,chegada:'assentir',espera:'pensar'},
  habitual:{nome:'Cliente habitual',preferencias:['vinho','cerveja','cachaca','refrigerante'],tolerancia:1.21,reserva:-1,orcamento:82,prova:true,chegada:'acenar',espera:'assentir'},
};
const paladares = {
  vinhos:{favoritos:['frutas_vermelhas','tosta'],evita:['ervas'],acucar:0},
  economico:{favoritos:['citricos'],evita:['especiarias'],acucar:1},
  semalcool:{favoritos:['citricos','frutas_vermelhas'],evita:['tosta'],acucar:2},
  curioso:{favoritos:['especiarias','ervas'],evita:['mel'],acucar:1},
  envelhecido:{favoritos:['tosta','especiarias'],evita:['citricos'],acucar:0},
  habitual:{favoritos:['mel','frutas_vermelhas'],evita:['ervas'],acucar:2},
};
for(const [id,paladar] of Object.entries(paladares)) PERFIS_VISITANTES[id].paladar=paladar;

// Açúcar de mosto não indica doçura final; a tabela é só preferência do NPC no simulador.
export function afinidadeLote(perfil,lote) {
  const a=lote?.ajuste, p=perfil?.paladar;
  if(!a||!p)return {nivel:0,texto:'',recusa:false};
  const intensidade=Math.max(0,Math.min(3,Number(a.intensidade)||0));
  const sabor=intensidade ? SABORES_AJUSTE[a.sabor]?.nome?.toLowerCase() : '';
  if(sabor&&p.evita.includes(a.sabor)&&intensidade>=2)
    return {nivel:-2,texto:'O cliente prefere evitar notas de '+sabor+'.',recusa:true};
  const doçura=a.contexto==='final'?Math.max(0,Math.min(3,Number(a.acucar)||0)):null;
  const dist=doçura===null?0:Math.abs(doçura-p.acucar);
  const acerto=sabor&&p.favoritos.includes(a.sabor);
  let nivel=acerto?2:(sabor&&p.evita.includes(a.sabor)?-1:0);
  if(doçura!==null) nivel+=dist===0?1:dist>=2?-1:0;
  nivel=Math.max(-2,Math.min(2,nivel));
  const texto=nivel>0 ? (acerto?'O cliente gostou das notas de '+sabor+'.':'A doçura combinou com a preferência do cliente.') :
    nivel<0 ? (dist>=2?(doçura>p.acucar?'O cliente achou a bebida mais doce do que gostaria.':'O cliente teria preferido uma bebida mais doce.'):'O aroma não era o favorito do cliente.') : '';
  return {nivel,texto,recusa:false};
}
const party = [
  ['solo','vinhos','F'],['casal','habitual','M','F'],['família','semalcool','F','M','C'],['solo','economico','M'],
  ['casal','curioso','F','F'],['família','vinhos','M','M','C'],['solo','semalcool','F'],['casal','envelhecido','M','M'],
  ['família','habitual','F','C'],['amigos','economico','F','M'],['família','curioso','F','F','C'],['solo','habitual','M'],
];
const nomes={F:['Marina','Sara','Dandara','Helena','Bianca','Lia','Rute','Ana','Rafaela','Olívia','Iara'],
  M:['Ivo','João','Miguel','Luan','Bento','Renato','José','Rui','Caio','Rafael','Nilo'],C:['Luna','Tom','Pietro','Bia','Joana','Nina','Felipe','Duda']};
const falas={
  vinhos:['Olá! Vou levar essa seleção da casa.','Oi! Gostei da seleção de hoje.'],
  economico:['Oi! Essa ficou certinha no meu orçamento.','Boa! Vou levar essa opção mais em conta.'],
  semalcool:['Oi! Bom encontrar uma opção sem álcool.','Olá! Achei o que eu queria levar pra casa.'],
  curioso:['Oi! Hoje eu vim experimentar algo diferente.','Olá! Quero levar essa pra descobrir como é.'],
  envelhecido:['Boa! Essa chamou minha atenção na prateleira.','Oi! A seleção de hoje me surpreendeu.'],
  habitual:['Oi, tudo bem? Voltei pra levar mais uma.','Opa! Vou ficar com essa hoje.'],
};
const sementePara=(i,j)=>((Math.imul(i+8953,1274126177)^Math.imul(j+53,2246822519))>>>0);
export function grupoVisitante(i) {
  const [tipo,perfil,...generos]=party[i%party.length];
  const pessoas=generos.map((genero,n)=>({genero,semente:sementePara(i,n),crianca:genero==='C',nome:nomes[genero][(i+n*5)%nomes[genero].length],
    aparencia:{semBarba:genero==='F'||genero==='M'&&(i+n)%3===0}}));
  return {tipo,perfil:PERFIS_VISITANTES[perfil],idPerfil:perfil,lider:pessoas[0],companhia:pessoas.slice(1),saudacao:falas[perfil][sementePara(i,96)%2]};
}
export const perfilAceitaBebida=(perfil,id)=>!!BEBIDAS[id]&&(!perfil.semAlcool||semAlcool.has(id));
export function toleraPreco(s,perfil,bebida,reserva,cotar,i=0,afinidade=null) {
  const comerc=BEBIDAS[bebida];
  if(!comerc)return false;
  const preco=Number(s.precos?.[bebida]??comerc.preco),ref=cotar(s,bebida,reserva)?.precoReferencia??comerc.preco;
  const oscila=(sementePara(i,8)%11-5)*.007, reputacao=Math.max(-.045,Math.min(.07,((s.reputacao??50)-50)/600));
  return preco>0&&preco<=perfil.orcamento&&preco<=ref*(perfil.tolerancia+oscila+reputacao+(afinidade?.nivel??0)*.035);
}
export function pedidoVisitante(s,perfil,cotar,i=0) {
  const disponiveis=new Map(), ajustesPorCategoria=new Set();
  for(const g of s.garrafas??[]) {
    if(!g.qtd||!perfilAceitaBebida(perfil,g.bebida))continue;
    const idade=g.barril!=='inox',categoria=g.bebida+':'+idade,key=g.ajuste?chaveGarrafas(g):categoria;
    if(g.ajuste)ajustesPorCategoria.add(categoria);
    const melhor=disponiveis.get(key);
    if(!melhor||g.qtd>melhor.qtd)disponiveis.set(key,g);
  }
  const opcoes=[...disponiveis.values()].map(lote=>{
    const bebida=lote.bebida,envelhecido=lote.barril!=='inox',ind=perfil.preferencias.indexOf(bebida);
    const preco=Number(s.precos?.[bebida]??BEBIDAS[bebida].preco);
    const peso=(ind<0?0:17-ind*3)+(envelhecido?perfil.reserva:0)+(sementePara(i,bebida.length)%9)*.25-
      (perfil.tolerancia<1.1 ? preco*.12 : preco*.035);
    const afinidade=afinidadeLote(perfil,lote);
    return {lote,bebida,envelhecido,preco,peso:peso+afinidade.nivel*3.8,afinidade,
      chaveLote:ajustesPorCategoria.has(bebida+':'+envelhecido)?chaveGarrafas(lote):null,
      aceita:!afinidade.recusa&&toleraPreco(s,perfil,bebida,envelhecido,cotar,i,afinidade)};
  }).sort((a,b)=>b.peso-a.peso||a.preco-b.preco);
  const escolhido=opcoes.find(o=>o.aceita);
  if(!escolhido){
    const base=opcoes[0];
    return base?{...base,qtd:0,recusa:opcoes.every(o=>o.afinidade.recusa)?'paladar':'preço'}:{bebida:perfil.preferencias[0],envelhecido:false,qtd:0,recusa:'estoque',lote:null};
  }
  return {...escolhido,qtd:1+Number(i%3===1&&escolhido.preco*2<=perfil.orcamento&&escolhido.lote.qtd>=2),recusa:null};
}

function crianca3D(pessoa) {
  const raiz=grupo(pessoa.nome);
  const seed=pessoa.semente, pele=[0xeac1a3,0xbf8260,0x895a47,0x694132][seed%4],
    cabelo=[0x2e241f,0x483024,0xa06736,0x372b2a][seed%4], camiseta=[0xd7876a,0x6395b4,0xc5a55d,0x7faa85,0xa281a7][seed%5];
  function add(p,m,x,y,z){m.position.set(x,y,z);p.add(m);m.castShadow=false;m.userData.ignorarRaio=true;return m;}
  const tronco=grupo('Corpo infantil');raiz.add(tronco);
  add(tronco,caixa(.314,.304,.195,'tecido',camiseta),0,.514,0);
  add(tronco,caixa(.265,.14,.170,'tecido',0x466578),0,.341,0);
  const cabeca=add(tronco,grupo('Cabeça'),0,.83,-.014);
  add(cabeca,esfera(.159,'pintura',pele,13),0,0,0).scale.set(.98,1.04,.94);
  add(cabeca,esfera(.163,'pintura',cabelo,12),0,.073,.027).scale.set(1,.61,.95);
  if(seed%3===0){
    for(const lado of [-1,1]) add(cabeca,esfera(.057,'pintura',cabelo,9),lado*.139,.06,.071).scale.set(.96,1.13,.85);
  }else if(seed%3===1){
    for(let i=0;i<5;i++)add(cabeca,esfera(.044,'pintura',cabelo,8),(i-2)*.054,.091,-.097).scale.set(.88,1.0,.91);
  }
  for(const x of [-.065,.065]) {
    add(cabeca,esfera(.015,'pintura',0x332827,7),x,.005,-.140).scale.set(.93,1.16,.56);
    add(cabeca,esfera(.006,'papel',0xffeee0,6),x-.004,.010,-.147);
  }
  add(cabeca,esfera(.017,'pintura',pele,7),0,-.021,-.146).scale.set(.78,.67,1);
  add(cabeca,esfera(.022,'pintura',0x955c52,7),0,-.062,-.139).scale.set(1.0,.28,.32);
  const pernas=[],bracos=[];
  for(const lado of [-1,1]){
    const br=add(tronco,grupo('Braço'),lado*.177,.615,0), per=add(tronco,grupo('Perna'),lado*.071,.339,0);
    add(br,caixa(.091,.105,.094,'tecido',camiseta),0,-.045,0);
    add(br,caixa(.068,.151,.069,'pintura',pele),0,-.158,0);
    add(br,esfera(.034,'pintura',pele,8),0,-.236,0);
    add(per,caixa(.101,.249,.108,'tecido',0x3d596a),0,-.117,0);
    add(per,caixa(.112,.074,.158,'pintura',0xe2d5bc),0,-.260,-.028);
    pernas.push(per);bracos.push(br);
  }
  raiz.scale.setScalar(.98+(seed%4)*.045);
  let fase=0;
  return {raiz,animar({t,dt},v,gesto){
    fase+=dt*v*8;const p=Math.sin(fase)*Math.min(.65,v*.37), acel=1-Math.exp(-dt*9);
    for(let i=0;i<2;i++){
      pernas[i].rotation.x+=(p*(i?1:-1)-pernas[i].rotation.x)*acel;
      bracos[i].rotation.x+=(-p*(i?1:-1)-bracos[i].rotation.x)*acel;
      const acena=i===1&&gesto==='acenar'?1.62+Math.sin(t*11)*.25:gesto==='rir'?.35+Math.sin(t*15+i)*.06:0;
      bracos[i].rotation.z+=(acena-bracos[i].rotation.z)*acel;
    }
    cabeca.rotation.y=gesto==='olharAoRedor'?Math.sin(t*1.8)*.27:Math.sin(t*.85)*.09;
    cabeca.rotation.x=gesto==='rir'?-.12+Math.sin(t*13)*.07:0;
    tronco.position.y=Math.abs(p)*.034+(gesto==='rir'?Math.max(0,Math.sin(t*13))*.03:0);
  },dispose(){raiz.removeFromParent();raiz.traverse(o=>o.geometry?.dispose());}};
}

export function montarCompanhia(visita, lider, cena) {
  return visita.companhia.map((p,i)=>{
    const modelo=p.crianca?crianca3D(p):pessoa3D(p,'cliente');
    const pos=lider.raiz.position;
    modelo.raiz.position.set(pos.x+(i%2?-.60:.60),pos.y,pos.z+.42+i*.28);
    modelo.raiz.userData.papel=p.crianca?'criança':'acompanhante';
    modelo.raiz.userData.grupoVisitante=visita.tipo;
    modelo.raiz.userData.generoVisitante=p.genero;
    cena.add(modelo.raiz);
    return {modelo,p,i,par:visita.tipo==='casal'||visita.tipo==='família',trajeto:[]};
  });
}


// Só conversam quando estão juntos e não estão pagando ou andando entre postos.
// Identificador -1 representa o visitante que fez o pedido; os demais nunca pagam.
const fasesConversa=new Set(['cumprimento','escolhendo','esperando','sentado','observando','consumindo']);
export function gestoConversaGrupo(c,t,interlocutor=-1) {
  const grupo=c.companhia??[];
  if(!grupo.length||!Number.isFinite(t)||!fasesConversa.has(c.fase)) {
    if(c.conversaDesde!=null)c.conversaDesde=null;
    return null;
  }
  const org=c.npc.raiz.position;
  const perto=grupo.filter(f=>Math.hypot(org.x-f.modelo.raiz.position.x,org.z-f.modelo.raiz.position.z)<1.82);
  if(!perto.length)return null;
  const seed=c.visita.lider.semente;
  const segundos=t-(c.conversaDesde??=t);
  const fase=segundos+((seed%97)/97)*.50;
  const intervalo=3.4+(seed%5)*.17;
  const rodada=Math.floor(fase/intervalo);
  const pulso=(fase%intervalo)/intervalo;
  if(pulso>.90)return null;
  const adultos=perto.filter(f=>!f.p.crianca);
  const alvoAdulto=adultos.length?adultos[rodada%adultos.length]:null;
  const falando=rodada%2===0||!alvoAdulto?-1:alvoAdulto.i;
  const ator=interlocutor<0?c.npc.raiz:grupo.find(f=>f.i===interlocutor)?.modelo.raiz;
  const atual=interlocutor<0?null:perto.find(f=>f.i===interlocutor);
  if(!ator||(interlocutor>=0&&!atual))return null;
  const ouvinte=alvoAdulto??perto[0];
  const destino=interlocutor===falando?(falando<0?ouvinte.modelo.raiz:c.npc.raiz):
    falando<0?c.npc.raiz:alvoAdulto.modelo.raiz;
  if(destino===ator)return null;
  const rumo=Math.atan2(ator.position.x-destino.position.x,ator.position.z-destino.position.z)-ator.rotation.y;
  const olhar=Math.atan2(Math.sin(rumo),Math.cos(rumo));
  const riso=(seed+rodada)%3!==0&&pulso>.67;
  const gesto=riso?'rir':interlocutor===falando&&pulso<.67?'conversar':'escutar';
  return {gesto,olhar,acaoProgresso:riso?(pulso-.67)/.23:Math.min(1,pulso/.67)};
}

const pontoCompanhiaLod=new THREE.Vector3();
export function animarCompanhia(c,anim,caminhos,ocupantes) {
  const lider=c.npc.raiz, q=lider.position;
  for(const f of c.companhia??[]) {
    const {p,modelo,i}=f, pos=modelo.raiz.position, lado=i%2===0?-1:1;
    const a=lider.rotation.y, pertoBalcao=['caixa','atendimento','balcao','pagando','retirando','consumindo','levantando','sentando','sentado'].includes(c.fase);
    const lateral=lado*(p.crianca?.47:.57)+(pertoBalcao?lado*.15:0);
    const tr=pertoBalcao?1.10+(i%2)*.47:.72+(i%2)*.55;
    const alvo=caminhos.origemLivre([q.x+lateral*Math.cos(a)+tr*Math.sin(a),q.z-lateral*Math.sin(a)+tr*Math.cos(a)]);
    if(!f.destino || anim.t>=(f.rever??0)&&Math.hypot(alvo[0]-f.destino[0],alvo[1]-f.destino[1])>.27 || caminhos!==f.rotas || !f.trajeto&&anim.t>=(f.rever??0)){
      f.rotas=caminhos;f.destino=alvo;f.rever=anim.t+.41+(p.semente%4)*.052;
      f.trajeto=caminhos.buscar([pos.x,pos.z],alvo);
    }
    const ax=pos.x,az=pos.z;
    let passo=f.trajeto?.[0];
    if(passo&&Math.hypot(passo[0]-ax,passo[1]-az)<.083){f.trajeto.shift();passo=f.trajeto[0];}
    if(passo)passoPessoa(pos,passo,anim.dt*(p.crianca?1.76:1.83),ocupantes,caminhos);
    const dx=pos.x-ax,dz=pos.z-az,v=anim.dt?Math.hypot(dx,dz)/anim.dt:0;
    const olhando=v>.06?Math.atan2(-dx,-dz):f.par&&!pertoBalcao?Math.atan2(pos.x-q.x,pos.z-q.z):a+lado*.31;
    const delta=olhando-modelo.raiz.rotation.y;
    modelo.raiz.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-anim.dt*9));
    const posCamera=anim.camera?.position;
    const mostra=anim.visualNPC!==false&&(!posCamera||modelo.raiz.getWorldPosition(pontoCompanhiaLod).distanceToSquared(posCamera)<36**2);
    modelo.raiz.visible=mostra;
    if(!mostra)continue;
    const repouso=(anim.t+(p.semente%20)*.31)%5.2;
    const gesto=v>.10?false:(c.fase==='cumprimento'||c.fase==='observando')&&(i===0||p.crianca)&&repouso<2.0?'acenar':repouso<1.2?'olharAoRedor':repouso<1.7&&f.par?'assentir':false;
    const conversa=v<.10?gestoConversaGrupo(c,anim.t,i):null;
    modelo.raiz.userData.gestoSocial=conversa?.gesto??null;
    modelo.animar({...anim,t:anim.t+(p.semente%49)*.12,raioDetalheNPC:Math.min(anim.raioDetalheNPC??8,4.8)},
      v,p.crianca?(conversa?.gesto??gesto):conversa?false:gesto,{...conversa,maneira:(p.semente%990)/990});
  }
}
