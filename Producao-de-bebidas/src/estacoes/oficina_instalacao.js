import * as T from '../../vendor/three.module.js';
import { ORIGEM_OFICINA,ZONAS_OFICINA } from './oficina_predio.js';
import { grupo } from '../render/kit.js';

const [X,Z]=ORIGEM_OFICINA;
// [id, setor, centro x, centro z, direção da frente, largura x profundidade de segurança]
export const LINHA_OFICINA=Object.freeze([
  ['padaria-amassadeira','padaria',-4.025,1.61,Math.PI/2,1.20,.98],
  ['padaria-divisora','padaria',-4.025,3.08,Math.PI/2,1.16,.98],
  ['padaria-forno','padaria',-4.025,4.52,Math.PI/2,1.48,1.16],
  ['laticinios-pasteurizador','laticinios',4.025,1.70,-Math.PI/2,1.45,1.07],
  ['laticinios-cuba','laticinios',4.025,3.17,-Math.PI/2,1.39,1.09],
  ['laticinios-prensa','laticinios',4.025,4.60,-Math.PI/2,1.22,1.00],
  ['laticinios-maturacao','laticinios',2.01,1.37,0,.94,.94],
  ['laticinios-envase','laticinios',2.06,4.77,Math.PI,1.14,.92],
  ['lavadora-vegetais','vegetais',-4.03,8.67,Math.PI/2,1.42,1.12],
  ['envase-conservas','vegetais',-4.03,10.57,Math.PI/2,1.42,1.12],
  ['macerador-licores','macerador',4.03,8.67,-Math.PI/2,1.43,1.12],
  ['filtro-licores','macerador',4.03,10.57,-Math.PI/2,1.36,1.09],
  ['envase-licores','macerador',4.03,11.98,-Math.PI/2,.92,.83],
]);
// A sequência é só visual. Os lotes continuam no relógio da simulação.
const etapas={
  padaria:['padaria-amassadeira','padaria-divisora','padaria-forno'],
  laticinios:['laticinios-pasteurizador','laticinios-cuba','laticinios-envase'],
  queijo:['laticinios-pasteurizador','laticinios-cuba','laticinios-prensa','laticinios-maturacao'],
  vegetais:['lavadora-vegetais','envase-conservas'],
  macerador:['macerador-licores','filtro-licores','envase-licores'],
};
const etapaVisual=(area,produto,tempo)=>{
  if(produto?.startsWith('sanduiche_'))return 'padaria-montagem';
  const seq=etapas[area==='laticinios'&&produto?.startsWith('queijo')?'queijo':area];
  return seq?.[Math.floor(tempo/5.8)%seq.length];
};

const tituloPadrao={
  'padaria-amassadeira':'Amassadeira','padaria-divisora':'Divisora','padaria-forno':'Forno da padaria',
  'laticinios-pasteurizador':'Pasteurizador','laticinios-cuba':'Cuba de laticínios','laticinios-prensa':'Prensa de queijo',
  'laticinios-maturacao':'Câmara de maturação','laticinios-envase':'Envasadora de laticínios',
  'lavadora-vegetais':'Lavadora de vegetais','envase-conservas':'Envase de conservas','macerador-licores':'Macerador de licores','filtro-licores':'Filtro de licores','envase-licores':'Envase de licores',
};
const modeloAlternativo=(id,base,b,w,d)=>{
  const g=grupo(tituloPadrao[id]);
  b(g,w*.72,.72,d*.62,0,.40,.01,'inox',0xaabeb4);
  b(g,w*.67,.285,.043,0,.52,d*.319,'painel',0x486563);
  return {g,atualizar(){}};
};
export function prepararLinhaOficina({add,bloco,placa,col,interiores,botoes,postos,locais,montagem}){
  const itens=new Map(),eixo=new T.Vector3(0,1,0);
  const b=(p,w,h,d,x,y,z,k,cor)=>{const o=bloco(p,w,h,d,x,y,z,k,cor);o.castShadow=false;return o;};
  let ultimoT=0;
  const linhasAtivas=new Map();
  for(const [id,area,x,z,a,w,d] of LINHA_OFICINA){
    const pai=interiores.get(area);
    const g=add(pai,grupo(tituloPadrao[id]),x,0,z);g.rotation.y=a;
    const o0=modeloAlternativo(id,g,b,w,d);g.add(o0.g);
    const e={id,area,x,z,g,o:o0,aberto:false,ativo:false,k:0,ultimo:0,fx:null,doador:null,demonstrarAte:-Infinity};
    g.userData.id=id;g.userData.areaOficina=area;
    itens.set(id,e);
    const cor=ZONAS_OFICINA[area].cor;
    const r=Math.abs(Math.sin(a))>.5;
    const reservaW=(r?d:w)/2,reservaD=(r?w:d)/2;
    col(x-reservaW,x+reservaW,z-reservaD,z+reservaD);
    const cmd=add(g,grupo('Comandos • '+tituloPadrao[id]),0,0,0);
    // Interface de parede suspensa, fora do curso de bandejas/portas.
    const placaComando=b(cmd,Math.min(w,.93),.21,.096,0,1.994,.018,'inoxEscuro',0x426156);
    placaComando.name='Placa do equipamento • '+tituloPadrao[id];
    placa(cmd,Math.min(w,.88),.166,0,1.994,.070,tituloPadrao[id],null,0);
    const y=1.735,semPorta=id==='laticinios-pasteurizador';
    for(const [key,n,sx] of [['ver','Abrir/fechar a inspeção',-.17],['ciclo','Demonstrar ciclo visual',semPorta?0:.17]]){
      if(key==='ver'&&semPorta)continue;
      b(cmd,.255,.126,.106,sx,y,.028,'inoxEscuro',0x314e49);
      const bot=b(cmd,.195,.089,.068,sx,y,.104,'pintura',key==='ver'?0x83b9b3:cor);
      bot.name=n+' • '+tituloPadrao[id];
      Object.assign(bot.userData,{acao:'controleOficina',comando:key,equipamento:id});
      botoes.push({obj:bot,acao:'controleOficina',comando:key,equipamento:id,posicao:[X+x+Math.sin(a)*1.0,0,Z+z+Math.cos(a)*1.0],rotulo:n+' — '+tituloPadrao[id]});
      placa(cmd,.170,.066,sx,y,.141,key==='ver'?'INSPEÇÃO':'CICLO',null,0);
      if(key==='ciclo'){
        e.luzes=['ledOff','led','led'].map((tema,i)=>{
          const l=b(cmd,.027,.027,.027,sx+.127,y,.105,tema,[0x6d7777,0x62e8a8,0xffbd67][i]);
          l.visible=i===0;return l;
        });
      }
    }
    cmd.position.z=-.24;
    const suporte=add(cmd,grupo('Suporte fixo do painel'),0,0,-.19);
    b(suporte,.058,1.98,.075,0,.988,0,'inoxEscuro',0x43655c);
    b(suporte,.119,.031,.159,0,.016,0,'inox',0xb3beb5);
    b(suporte,.059,.049,.232,0,1.737,.12,'inoxEscuro',0x43655c);
    b(suporte,.059,.049,.232,0,1.981,.12,'inoxEscuro',0x43655c);
  }
  const postosNovos={padaria:[-2.70,3.08],laticinios:[2.70,3.17],vegetais:[-2.72,10.57],macerador:[2.70,10.57]};
  for(const [id,p] of Object.entries(postosNovos)){
    postos[id]=[X+p[0],0,Z+p[1]];
    locais[id]=interiores.get(id);
    locais[id].userData.fermentados=id;
  }
  function receberColecao(mod,colecao,nome,convert){
    if(!mod?.[nome])return;
    for(const meta of mod[colecao]??[]){
      const e=itens.get(meta.id);if(!e)continue;
      try{
        const modelo=mod[nome](e.id);
        if(!modelo?.g?.isObject3D)continue;
        e.o.g.removeFromParent();
        e.g.add(modelo.g);
        e.o={g:modelo.g,atualizar:(v,t,a,fx)=>convert(modelo,v,t,a,fx)};
        e.o.atualizar(0,0,false,false);
        if(meta.controle)e.g.userData.controleInspecao=meta.controle;
        e.g.name=meta.nome??e.g.name;
        e.g.userData.modeloReal=true;
      }catch(err){console.warn('Não foi possível montar '+e.id,err);}
    }
  }
  const carregar=Promise.allSettled([
    import('./oficina_maquinas_alimentos.js').then(mod=>receberColecao(mod,'MAQUINAS_OFICINA_ALIMENTOS','criarMaquinaOficinaAlimentos',(m,v,t,a,fx)=>m.atualizar(v,t,a,{efeitos:fx,abrindo:v>0,nivel:fx?'normal':'baixo'}))),
    import('./oficina_maquinas_conservas.js').then(mod=>receberColecao(mod,'MAQUINAS_OFICINA_CONSERVAS','criarMaquinaConservas',(m,v,t,a,fx)=>m.atualizar({aberta:v,t,ativo:a,efeitos:fx}))),
  ]);
  function acionar(item){
    const e=itens.get(item?.equipamento);
    if(item?.acao!=='controleOficina'||!e||!e.g.userData.modeloReal)return false;
    if(item.comando==='ver'){
      e.aberto=!e.aberto;
      e.demonstrarAte=-Infinity;
    }else if(item.comando==='ciclo'){
      if(e.demonstrarAte>ultimoT)e.demonstrarAte=-Infinity;
      else {e.aberto=false;e.demonstrarAte=ultimoT+5.8;}
    }else return false;
    e.ultimo=-Infinity;
    return true;
  }
  if(montagem){
    const {g,atualizar,botao}=montagem;
    const id='padaria-montagem';
    itens.set(id,{id,area:'padaria',x:-2.05,z:4.81,g,o:{atualizar:(_v,t,ativo,_fx,produto)=>atualizar(t,ativo,produto)},
      aberto:false,ativo:false,k:0,ultimo:0,fx:null,demonstrarAte:-Infinity});
    Object.assign(g.userData,{id,areaOficina:'padaria',modeloReal:true});
    const chegada=[X-2.05,0,Z+3.97];
    botoes.push({obj:botao,acao:'controleOficina',comando:'ciclo',equipamento:id,posicao:chegada,rotulo:'Demonstrar montagem do sanduíche'});
  }
  function tick(a,estado,visiveis,funcionarios=[]){
    const t=a.t??0;ultimoT=t;
    const c=a.camera?.position,baixo=a.efeitos==='baixo'||a.efeitos===false;
    const hz=baixo?12:24;
    for(const e of itens.values()){
      if(!visiveis.get(e.area)||!e.g.userData.modeloReal)continue;
      const st=estado[e.area],d2=c?(c.x-X-e.x)**2+(c.z-Z-e.z)**2:0;
      let linha=linhasAtivas.get(e.area);
      if(!linha){linha={produto:null,inicio:t,visitado:-Infinity,funcionando:false};linhasAtivas.set(e.area,linha);}
      if(t-linha.visitado>=.15||t<linha.visitado||linha.produto!==st?.produto){
        const posto=postos[e.area];
        const presente=!!st?.ativo&&funcionarios.some(p=>Math.abs(p.y)<.2&&(p.x-posto[0])**2+(p.z-posto[2])**2<.83**2);
        if(!linha.funcionando||linha.produto!==st?.produto||t<linha.visitado)linha.inicio=t;
        linha.funcionando=presente;linha.visitado=t;linha.produto=st?.produto;
      }
      const fase=Math.max(0,t-linha.inicio);
      const demo=t<e.demonstrarAte;
      const movendo=(demo||(linha.funcionando&&etapaVisual(e.area,linha.produto,fase)===e.id))&&!e.aberto&&e.k<.014;
      if(movendo&&!e.ativo)e.inicio=t;
      const alvo=e.aberto?1:0,fx=!baixo&&d2<9**2;
      if(e.ativo===movendo&&e.fx===fx&&Math.abs(e.k-alvo)<.0005&&!movendo)continue;
      if(t-e.ultimo<1/hz&&e.ativo===movendo)continue;
      const dt=Math.max(.016,Math.min(.20,t-e.ultimo));e.ultimo=t;
      e.k=T.MathUtils.damp(e.k,alvo,8,dt);
      if(Math.abs(e.k-alvo)<.003)e.k=alvo;
      e.ativo=movendo;e.fx=fx;
      e.o.atualizar(e.k,movendo?Math.max(0,t-e.inicio):0,movendo,fx,demo?undefined:linha.produto);
      if(e.luzes)for(let i=0;i<3;i++)e.luzes[i].visible=i===(movendo?1:e.k>.015?2:0);
      e.g.userData.abertura=e.k;
      e.g.userData.movendo=movendo;
      e.g.userData.efeitos=fx;
    }
  }
  return {itens,carregar,tick,acionar};
}
