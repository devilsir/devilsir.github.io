import {prepararDescarte,alvoDescarte,soltarDescarte,animarDescarte,guardarDescarte} from './descarte_visitantes.js';
import * as THREE from '../../vendor/three.module.js';
import { caixa, cilindro, esfera, grupo, torno } from '../render/kit.js';
import { malha } from '../render/temas.js';
import { PRODUTOS_FERMENTADOS, estadoPraca, venderPraca } from '../sim/fermentados.js';
import { criarCaminhosArea, passoPessoa } from './caminhos_mercado.js';
import { pessoa3D } from './pessoas_vinicola.js';
import { ferramentasDoNPC } from './ferramentas_npc.js';
import { cancelarParadaCliente,clienteEmTransito,entrarCliente,novoClientePrevisto,pularNovoCliente,registrarCompraCliente,registrarIdentidadeCliente,terminarCliente } from './roteiros_clientes.js';
import { embalagemLojaParaVenda } from '../sim/embalagens_loja.js';
import { criarSacolaNPC,descartarSacolaNPC,posicionarSacolaNPC } from './sacolas_npc.js';
import { animarCompanhia,gestoConversaGrupo,montarCompanhia } from './convidados_mercado.js';

const saida = [0,8.48], pagamento = [1.47,2.49];
const cor = {pao:0xc58544,queijo:0xe6be6c,picles:0x738847,chucrute:0xd3c06a,
  iogurte:0xe9dcd2,leite_fermentado:0xd5ded8,kefir:0xeddba9,
  licor_jabuticaba:0x754769,licor_amora:0x843747,licor_acerola:0xd56d45,licor_jambu:0x86aa58};
const beber = id => id.startsWith('licor_') || ['iogurte','leite_fermentado','kefir'].includes(id);
const escolher = ['comparar','pensar','olharAoRedor','assentir'];
const parteEmPe = [[-.87,4.72],[.83,3.45],[-.76,2.44]];
const suave = THREE.MathUtils.smoothstep;
const vitrines={padaria:{rotulo:'Padaria',ponto:[1.34,1.78],angulo:-Math.PI/2},
  laticinios:{rotulo:'Laticínios',ponto:[1.34,2.68],angulo:-Math.PI/2},
  vegetais:{rotulo:'Conservas',ponto:[1.34,3.27],angulo:-Math.PI/2},
  macerador:{rotulo:'Licores',ponto:[-1.74,1.76],angulo:Math.PI/2}};
const vitrineProduto=id=>vitrines[PRODUTOS_FERMENTADOS[id]?.maquina]??vitrines.vegetais;
const statusInicial = new Set(['entrada','escolha','observando','balcao','pagando','retirando']);

function encaixar(g,o,x,y,z) { o.position.set(x,y,z); g.add(o); return o; }
function adereco(id) {
  const g=grupo(PRODUTOS_FERMENTADOS[id]?.nome || 'Porção');
  if (beber(id)) {
    const licor=id.startsWith('licor_');
    const altura=licor ? .107 : id==='kefir' ? .119 : .105, r=licor ? .040 : id==='kefir' ? .052 : .049;
    const borda=[r,altura];
    const perfil=licor
      ? [[0,0],[.031,0],[.031,.007],[.010,.011],[.009,.038],[.022,.045],[r,.099],borda,[r-.004,altura],[r-.008,.083],[.020,.051],[0,.046]]
      : [[0,0],[r*.68,0],[r*.74,.010],[r*.91,.075],[r,.092],borda,[r-.004,altura],[r-.006,.079],[r*.60,.014],[0,.013]];
    const acabamento = id==='kefir' ? 0xe5d4b4 : id==='leite_fermentado' ? 0xddeae2 : 0xf6e8e1;
    encaixar(g,torno(perfil,licor?'vidro':'ceramica',licor?0xe8f3e4:acabamento,14),0,0,0);
    if(!licor){
      const marca=id==='kefir'?0x987447:id==='leite_fermentado'?0x4b8380:0xa45d72;
      encaixar(g,torno([[r*.835,.055],[r*.872,.076]],'pintura',marca,14),0,0,0);
      encaixar(g,caixa(.041,.020,.007,'papel',0xf1dec5),0,.058,r*.86);
      encaixar(g,caixa(.032,.005,.004,'pintura',marca),0,.059,r*.945);
    }
    const nivel=licor ? .080 : altura-.022;
    const liquido=encaixar(g,cilindro(r-.007,r*.72,.015,'liquido',cor[id],12),0,nivel,0);
    g.userData.liquido=liquido;
    g.userData.liquidoBase=nivel;
  } else if (id === 'pao') {
    encaixar(g,esfera(.070,'pintura',0x8d4e2f,10),0,.025,0).scale.set(1.20,.40,.69);
    encaixar(g,esfera(.073,'pintura',cor[id],12),0,.035,0).scale.set(1.19,.64,.72);
    const papel=encaixar(g,caixa(.127,.008,.093,'papel',0xe7c99e),0,.009,0);
    papel.rotation.z=.09;
    for(const [i,x] of [-.039,.008,.052].entries()){
      const corte=encaixar(g,esfera(.020,'pintura',i%2 ? 0xe6c092 : 0xeab780,8),x,.078-Math.abs(x)*.16,.006);
      corte.scale.set(.82,.14,1.46);corte.rotation.y=-.47;
    }
  } else if (id === 'queijo') {
    const forma=new THREE.Shape();
    forma.moveTo(-.005,-.056);forma.lineTo(.071,.039);
    forma.quadraticCurveTo(.009,.076,-.073,.040);forma.lineTo(-.005,-.056);
    const fatia=malha(new THREE.ExtrudeGeometry(forma,{depth:.034,steps:1,bevelEnabled:true,
      bevelThickness:.004,bevelSize:.006,bevelSegments:1,curveSegments:5}),'pintura',cor[id]);
    encaixar(g,fatia,0,.016,0).rotation.x=-Math.PI/2;
    const petiscos=[[.012,.018],[-.029,-.030],[.042,-.016]];
    for(const [x,z] of petiscos)encaixar(g,esfera(.007,'pintura',0xc59448,7),x,.056,z).scale.y=.23;
    encaixar(g,torno([[0,0],[.078,0],[.086,.013],[.082,.016],[.065,.008],[0,.008]],
      'madeiraClara',0xb18c66,13),0,.002,0);
  } else {
    const prato=torno([[0,0],[.051,0],[.059,.008],[.071,.024],[.067,.028],[.051,.019],[0,.013]],'ceramica',
      id==='picles'?0xf1e1bb:0x7c9d8d,14);
    encaixar(g,prato,0,.002,0);
    if(id==='picles'){
      for(let i=0;i<3;i++){
        const x=(i-1)*.033,z=i%2 ? .018 : -.011, inclina=(i-1)*.31;
        encaixar(g,cilindro(.027,.026,.013,'pintura',0x4d7044,9),x,.029+i*.004,z).rotation.z=inclina;
        encaixar(g,cilindro(.021,.021,.004,'pintura',cor[id],9),x,.038+i*.004,z).rotation.z=inclina;
        encaixar(g,esfera(.0041,'pintura',0xbec68a,6),x+.003,.042+i*.005,z).scale.y=.45;
      }
    }else{
      for(let i=0;i<8;i++){
        const a=i*2.399,raio=i%2 ? .032 : .022;
        const tira=encaixar(g,esfera(.025,'pintura',i%3===0?0xe5d082:0xd1b85c,8),
          Math.cos(a)*raio,.028+(i%3)*.009,Math.sin(a)*raio);
        tira.scale.set(1.16,.32,.25);tira.rotation.y=a;
      }
    }
  }
  g.traverse(o=>{o.castShadow=false;o.userData.ignorarRaio=true;});
  return g;
}
function cartao() {
  const g=grupo('Cartão de pagamento');
  encaixar(g,caixa(.086,.010,.048,'pintura',0x46667f),0,0,0);
  encaixar(g,caixa(.022,.003,.016,'latao',0xcfaf7a),-.015,.006,0);
  g.traverse(o=>{o.castShadow=false;o.userData.ignorarRaio=true;});
  return g;
}
function descartarAdereco(obj) {
  if(!obj)return;
  obj.traverse(o=>o.geometry?.dispose());
  obj.removeFromParent();
}

export function criarVisitantesPraca(raiz,{s,centro,colisoes,assentos,podeVender,aoVender}){
  const cena=grupo('Clientes da praça');
  raiz.add(cena);
  const pessoas=[], equipe=[];
  let id=0, tempo=0, proximaChegada=.55, mapa, chaveMapa=-1, ultimaEquipe='', dia=s.dia;
  const maoMundo = new THREE.Vector3();
  // The character model faces local -Z; each seat faces its own tabletop.
  const rumoAssento = ({lugar,mesa}) => Math.atan2(lugar[0]-mesa[0],lugar[1]-mesa[1]);

  function rotas(){
    const atual=s.fermentados?.praca;
    const dec=atual?.decoracoes??{};
    const nivel=atual?.nivel||0;
    const chave=nivel*8+Number(Boolean(dec.floreiras))+2*Number(Boolean(dec.cordao_luzes))+4*Number(Boolean(dec.quiosque));
    if(chaveMapa===chave&&mapa)return mapa;
    const caixas=colisoes.map(([a,b,c,d])=>[a-centro,b-centro,c,d]);
    mapa=criarCaminhosArea(caixas,([x,z])=>Math.abs(x)<3.61&&z<8.85&&z>1-3.53*nivel-.20,.19);
    chaveMapa=chave;
    return mapa;
  }
  function orientar(c,a,dt=0){
    const p=c.npc.raiz.rotation,d=a-p.y;
    p.y+=Math.atan2(Math.sin(d),Math.cos(d))*(dt?1-Math.exp(-13*dt):1);
  }
  function fase(c,nome) {
    c.fase=nome;c.inicio=tempo;
    c.npc.raiz.userData.fase=nome;
  }
  function ir(c,nome,alvo,direto=false){
    const caminhos=rotas(), pos=c.npc.raiz.position;
    c.alvo=direto?alvo:caminhos.origemLivre(alvo);
    c.trajeto=direto?[c.alvo]:caminhos.buscar([pos.x,pos.z],c.alvo);
    c.direto=direto;c.recalcular=tempo+1.4;
    fase(c,nome);
  }
  function descartar(c){
    terminarCliente(s,c.rota,'praca');
    descartarSacolaNPC(c.sacolaAnterior);
    c.companhia.forEach(a=>a.modelo.dispose());
    if(c.sacola)descartarSacolaNPC(c.sacola);
    guardarDescarte(c.descarte);
    descartarAdereco(c.prop);descartarAdereco(c.cartao);c.npc.dispose();
  }
  function limpar(){
    for(const c of pessoas)descartar(c);
    pessoas.length=0;proximaChegada=tempo+.55;
  }
  function ofertas(){
    const estoque=s.fermentados?.vitrine;
    if(!estoque) return [];
    const emCompra=new Set(pessoas.filter(p=>statusInicial.has(p.fase)&&!p.comprou).map(p=>p.produto));
    return Object.keys(PRODUTOS_FERMENTADOS).filter(x=>estoque[x]>(emCompra.has(x)?1:0));
  }
  function chegar(produto,rota){
    const visita=rota.visita,anterior=rota.compras[0];
    const n=id++, npc=pessoa3D(visita.lider,'cliente');
    const prop=adereco(produto), cart=cartao();
    const viagem=n%4===0||n%7===3;
    const c={npc,produto,prop,cartao:cart,n,viagem,comprou:false,rota};
    npc.raiz.userData.produto=produto;
    npc.raiz.userData.vitrinePraca=vitrineProduto(produto).rotulo;
    npc.raiz.userData.papel='cliente';
    npc.raiz.userData.generoVisitante=visita.lider.genero;
    npc.raiz.userData.grupoVisitante=visita.tipo;
    npc.raiz.add(prop,cart);prop.visible=cart.visible=false;
    npc.raiz.position.set(n%2 ? -.30 : .25,0,8.48);
    cena.add(npc.raiz);
    c.companhia=montarCompanhia(visita,npc,cena);
    c.visita=visita;
    registrarIdentidadeCliente(npc,rota);
    if(anterior)c.sacolaAnterior=criarSacolaNPC(anterior.local,anterior);
    pessoas.push(c);
    ir(c,'entrada',[.10,5.96]);
  }
  function reservarAssento(c) {
    if(c.n%4===2) return null;
    const nivel=s.fermentados?.praca?.nivel||0;
    const ocupados=new Set(pessoas.map(p=>p.assento));
    const opcoes=assentos.filter(b=>b.nivel<=nivel&&!ocupados.has(b));
    if(!opcoes.length)return null;
    const ordem=opcoes.map((b,i)=>({b,i,d:Math.hypot(b.aproximar[0]-c.npc.raiz.position.x,b.aproximar[1]-c.npc.raiz.position.z)})).sort((a,b)=>a.d-b.d);
    for(const {b} of ordem) if(rotas().buscar([c.npc.raiz.position.x,c.npc.raiz.position.z],b.aproximar))return b;
    return null;
  }
  function levarMesa(c) {
    c.assento=reservarAssento(c);
    if(c.assento) ir(c,'mesa',c.assento.aproximar);
    else ir(c,'consumoEmPe',parteEmPe[c.n%parteEmPe.length]);
  }
  function iniciarDescarte(c) {
    const tipos=c.viagem?['papel','guardanapo']:c.produto.startsWith('licor_')?['copo','guardanapo']:['prato_restos','prato_restos','guardanapo','embalagem'];
    c.descarte=prepararDescarte(s,'praca',c.npc,{chance:c.viagem?.26:.85,tipos,semente:c.visita.lider.semente,mapa:rotas()});
    if(!c.descarte){ir(c,'saindo',saida);return;}
    c.descarteInicio=tempo;
    if(c.descarte.lixeira)ir(c,'lixeira',c.descarte.lixeira.alvo);
    else {c.trajeto=[];fase(c,'descartando');}
  }
  function avancar(c,atendimentoAberto) {
    const dura=tempo-c.inicio;
    switch(c.fase){
      case 'entrada':
        ir(c,'escolha',vitrineProduto(c.produto).ponto); break;
      case 'escolha': orientar(c,vitrineProduto(c.produto).angulo);fase(c,'observando'); break;
      case 'observando':
        if(dura>1.05+(c.n%3)*.24){
          if(atendimentoAberto){c.esperaDesde=tempo;ir(c,'balcao',pagamento);}
          else ir(c,'saindo',saida);
        }
        break;
      case 'balcao': fase(c,'pagando'); break;
      case 'pagando':
        if(dura>=.92){
          if(!c.comprou&&atendimentoAberto&&venderPraca(s,c.produto,{espera:Math.max(0,tempo-(c.esperaDesde??tempo)),familia:c.visita.tipo==='família',perfil:c.visita.idPerfil})){
            c.comprou=true; c.npc.raiz.userData.comprou=true;
            c.npc.raiz.userData.pedidoPraca=c.viagem?'para viagem':'para consumir';
            const registro=registrarCompraCliente(s,c.rota,'praca',{produto:c.produto,qtd:1,
              modelo:embalagemLojaParaVenda(s,'praca',c.visita.lider.semente).id});
            if(registro){
              c.sacola=criarSacolaNPC(registro.local,registro);
              c.sacola.visible=false;
              registrarIdentidadeCliente(c.npc,c.rota);
            }
            fase(c,'retirando');aoVender?.(c.produto);
          } else fase(c,'indisponivel');
        }
        break;
      case 'indisponivel':
        if(dura>1.15)ir(c,'saindo',saida);
        break;
      case 'retirando':
        if(dura>=.76){
          if(c.viagem)iniciarDescarte(c);
          else levarMesa(c);
        }
        break;
      case 'mesa': ir(c,'encaixando',c.assento.lugar,true);break;
      case 'encaixando': fase(c,'alinhando');break;
      case 'alinhando':
        if(dura>=.34)fase(c,'sentando');
        break;
      case 'sentando':
        if(dura>=.55)fase(c,'consumindo');
        break;
      case 'consumoEmPe': fase(c,'consumindo');break;
      case 'consumindo':
        if(dura>6.1+(c.n%3)*.58){
          if(c.assento)fase(c,'levantando');
          else iniciarDescarte(c);
        }
        break;
      case 'levantando':
        if(dura>=.55)ir(c,'saindoMesa',c.assento.aproximar,true);
        break;
      case 'saindoMesa': c.assento=null;iniciarDescarte(c);break;
      case 'lixeira': fase(c,'descartando');break;
      case 'descartando': {
        const giro=alvoDescarte(c.descarte);
        if(giro!=null)orientar(c,giro);
        if(dura>=.63)soltarDescarte(c.descarte);
        if(dura>=1.02){guardarDescarte(c.descarte);ir(c,'saindo',saida);}
        break;
      }
    }
  }
  function segurar(c,obj,mao,abaixo,inclinacao=0) {
    if(mao){
      mao.getWorldPosition(maoMundo);
      obj.position.copy(c.npc.raiz.worldToLocal(maoMundo)); obj.position.y+=abaixo; obj.position.z-=.037;
    } else obj.position.set(.30,c.fase==='consumindo'&&c.assento?.lugar ? .83 : 1.05,-.33);
    obj.rotation.set(inclinacao,0,0);
  }
  function animar(c,anim,vel){
    const t=tempo-c.inicio;
    let gesto,gole,assento,emocao,comer,andamento=t/2.4%1;
    const bebendo=beber(c.produto);
    if(c.fase==='observando'){gesto=t<.65?c.visita.perfil.chegada:escolher[c.n%escolher.length];andamento=t<.65?t/.9:(t-.65)/1.5%1;}
    if(c.fase==='pagando'){gesto='pagar';andamento=t/.95;}
    if(c.fase==='retirando'){gesto='comprar';andamento=t/.75;}
    if(c.fase==='indisponivel')gesto='confuso';
    if(['mesa','encaixando','alinhando','consumoEmPe'].includes(c.fase))gole=0;
    if(c.fase==='sentando'||c.fase==='consumindo'){
      assento=c.assento?.altura;
      if(c.fase==='consumindo'){
        if(bebendo){
          const ciclo=(t+.18)%2.08;
          gole=suave(ciclo,.25,.69)*(1-suave(ciclo,1.04,1.48));
        }else{
          comer=c.npc.gestoComer(t);
        }
        if(t>4.74){gesto=c.n%2?'assentir':'agradecer';andamento=(t-4.74)/1.5;}
        if(t>3.7)emocao='feliz';
      } else gole=0;
    }
    if(c.fase==='levantando' && t<.10)gole=0;
    const conversaPossivel=gestoConversaGrupo(c,anim.t);
    const conversa=vel<.05 && (c.fase==='observando'&&t>.58||c.fase==='consumindo'&&t>4.60)?conversaPossivel:null;
    if(conversa&&c.fase==='consumindo'){comer=undefined;gole=0;}
    c.npc.raiz.userData.gestoSocial=conversa?.gesto??null;
    const descartando=c.fase==='descartando';
    if(descartando){gesto=c.descarte?.lixeira?'comprar':'pegar';andamento=t/1.02;}
    const levaSacola=!!c.sacola&&(['lixeira','descartando','saindo'].includes(c.fase)||c.viagem&&c.fase==='retirando'&&t>.42);
    const levaAnterior=!!c.sacolaAnterior&&!['alinhando','sentando','consumindo','levantando'].includes(c.fase);
    const pulso=c.npc.animar(anim,vel,false,{gesto,gole,assento,emocao,comer,
      acaoProgresso:Math.min(1,andamento),versao:c.n%2,maneira:(c.n*149%1000)/1000,cadencia:.94+(c.n%3)*.08,
      ...conversa,maoOcupada:!descartando&&levaSacola&&levaAnterior?'ambas':levaSacola||levaAnterior?'esquerda':undefined});
    if(c.sacolaAnterior){
      c.sacolaAnterior.visible=levaAnterior;
      if(levaAnterior)posicionarSacolaNPC(c.npc,c.sacolaAnterior,anim,vel,'esquerda');
    }
    if(c.sacola){
      c.sacola.visible=levaSacola;
      if(levaSacola)posicionarSacolaNPC(c.npc,c.sacola,anim,vel,levaAnterior?'direita':'esquerda');
    }
    if(descartando)animarDescarte(c.descarte,t);
    c.cartao.visible=c.fase==='pagando';
    if(c.cartao.visible)segurar(c,c.cartao,pulso,.014,.1);
    c.prop.visible=c.comprou&&!c.viagem&&['retirando','mesa','encaixando','alinhando','sentando','consumoEmPe','consumindo'].includes(c.fase);
    if(c.prop.visible){
      const grau=bebendo?gole??0:comer?.mordida??0;
      if(bebendo||!pulso)segurar(c,c.prop,pulso,bebendo?.028:.016,bebendo?grau*.72:-grau*.34);
      else {
        // Grip is local to the wrist, not the old fixed offset in front of the character.
        pulso.localToWorld(maoMundo.set(0,-.064,-.074));
        c.prop.position.copy(c.npc.raiz.worldToLocal(maoMundo));
        c.prop.rotation.set(-grau*(comer?.perfil.segundo?.19:.35),0,grau*(comer?.perfil.segundo?-.12:.04));
      }
      if(c.fase==='consumindo'){
        if(!bebendo)c.prop.scale.setScalar(t>4.7?.60:t>2.55?.81:1);
        if(c.prop.userData.liquido){
          const liq=c.prop.userData.liquido;
          liq.visible=t<4.92;
          liq.position.y=c.prop.userData.liquidoBase-(t>2.6 ? .024 : 0);
        }
      }
    }
  }
  function orientarCliente(c,dt,vel,antX,antZ){
    const pos=c.npc.raiz.position;
    if (c.assento&&['alinhando','sentando','consumindo','levantando'].includes(c.fase)) return orientar(c,rumoAssento(c.assento),dt);
    if (vel>.04) return orientar(c,Math.atan2(antX-pos.x,antZ-pos.z),dt);
    if(c.fase==='observando')orientar(c,c.produto.startsWith('licor_')?Math.PI/2:-Math.PI/2,dt);
    if(['pagando','retirando','indisponivel'].includes(c.fase))orientar(c,-Math.PI/2,dt);
    if(!c.assento&&c.fase==='consumindo')orientar(c,c.n%2?.36:-.38,dt);
  }

  function sincronizarEquipe() {
    const pessoasEquipe=(s.funcionarios?.praca??[]).slice(0,3);
    const chave=pessoasEquipe.map(p=>p.semente+':'+p.nome).join('|');
    if(chave===ultimaEquipe)return;
    ultimaEquipe=chave;
    equipe.forEach(c=>{c.ferramentas.dispose();c.npc.dispose();});equipe.length=0;
    for(const [i,pessoa] of pessoasEquipe.entries()){
      const npc=pessoa3D(pessoa,'praca');
      npc.raiz.position.set(i===0?3.26:i===1?3.15:-2.86,0,i===0?2.51:i===1?3.49:2.71);
      cena.add(npc.raiz);equipe.push({npc,pessoa,i,ferramentas:ferramentasDoNPC(npc)});
    }
  }
  function animarEquipe(anim,visual){
    const comprador=pessoas.find(c=>['pagando','retirando'].includes(c.fase));
    for(const c of equipe){
      const pos=c.npc.raiz.position;
      const t=tempo+c.i*.95;
      // O atendente acompanha o caixa; colegas conferem estoque e arrumam o balcão.
      const z=c.i===0?(comprador?2.50:2.76+.15*Math.sin(t*.53)):c.i===1?3.57+.14*Math.sin(t*.71):2.71+.10*Math.sin(t*.49);
      const dz=z-pos.z;
      const passo=Math.max(-anim.dt*.58,Math.min(anim.dt*.58,dz));
      pos.z+=passo;
      const velocidade=anim.dt?Math.abs(passo)/anim.dt:0;
      const age=comprador?tempo-comprador.inicio:0;
      const vez=t%8.4, servindo=c.i===0&&comprador;
      const gesto=servindo ? comprador.fase==='pagando' ? 'atender' : 'mostrar'
        : (vez<2.3 ? (c.i===0?'checarPainel':'alinharFrasco') : vez<4.9?'conferir':undefined);
      const andamento=servindo?.08+age*.9:vez<2.3?vez/2.3:(vez-2.3)/2.6;
      orientar(c,Math.PI/2,anim.dt);
      if(visual){
        c.npc.animar(anim,velocidade>.25?velocidade:0,false,{gesto,acaoProgresso:Math.min(1,andamento),maneira:.21+c.i*.25,versao:c.i%2});
        c.ferramentas.atualizar(anim.dt,gesto,'praca',andamento);
      }
    }
  }

  function tick(anim,visual=true) {
    const dt=Math.min(.12,Math.max(0,Number(anim.dt)||0));
    const nivel=s.fermentados?.praca?.nivel||0;
    const aberto=!s.fechamentoPendente&&(podeVender?.()??true);
    if(s.dia!==dia){dia=s.dia;limpar();}
    if(dt<=0){sincronizarEquipe();return;}
    tempo+=dt;
    sincronizarEquipe();
    if(aberto&&tempo>=proximaChegada&&pessoas.length<Math.min(4,2+nivel)&&!pessoas.some(p=>statusInicial.has(p.fase))){
      const disponiveis=ofertas();
      const resumo=estadoPraca(s);
      if(disponiveis.length&&resumo.atendidos<resumo.limiteDiario){
        const chegada=clienteEmTransito(s,'praca');
        const visita=chegada?.visita??novoClientePrevisto(s,'praca');
        const opcoes=disponiveis.filter(x=>!visita.perfil.semAlcool||!x.startsWith('licor_'));
        const p=visita.perfil,res=visita.tipo==='família';
        const pesos=x=>{
          const def=PRODUTOS_FERMENTADOS[x],licor=x.startsWith('licor_');
          const lanche=['pao','queijo','iogurte','leite_fermentado','kefir'].includes(x);
          const comum=['pao','queijo','iogurte'].includes(x);
          const codigo=[...x].reduce((n,l)=>Math.imul(n,31)+l.charCodeAt(0)|0,7);
          const varia=(Math.imul(visita.lider.semente^codigo,2654435761)>>>0)%101/10;
          const popular=p.tolerancia<1.10?.30:def.preco<=12?.13:.23;
          return varia-def.preco*popular+(res?(lanche?7:licor?-6:1):0)+
            (p.reserva>=6&&licor?4:0)+(visita.idPerfil==='curioso'&&!comum?4:0)+
            (visita.idPerfil==='habitual'&&comum?2:0);
        };
        const ordem=opcoes.map(id=>[id,pesos(id)]).sort((a,b)=>b[1]-a[1]).map(([id])=>id);
        const visitasComCompanhia=pessoas.reduce((n,c)=>n+c.companhia.length,0);
        if(!ordem.length){if(chegada)cancelarParadaCliente(s,chegada);else pularNovoCliente(s);id++;proximaChegada=tempo+1.3;}
        else if(visitasComCompanhia+visita.companhia.length<=4){
          const produto=ordem[0];
          const rota=entrarCliente(s,'praca',chegada);
          if(rota)chegar(produto,rota);
          proximaChegada=tempo+3.2;
        }
      } else proximaChegada=tempo+.58;
    }
    const ocupantes=[...pessoas.map(c=>c.npc.raiz.position),...equipe.map(c=>c.npc.raiz.position)];
    const avatar=anim.jogador;
    if(avatar)ocupantes.push({x:avatar.x-centro,y:avatar.y,z:avatar.z});
    for(let i=pessoas.length-1;i>=0;i--){
      const c=pessoas[i], pos=c.npc.raiz.position;
      if(!aberto&&statusInicial.has(c.fase)&&!c.comprou)ir(c,'saindo',saida);
      if(c.fase==='lixeira'&&tempo-c.descarteInicio>9){c.descarte.lixeira=null;c.trajeto=[];fase(c,'descartando');}
      if(!c.trajeto&&tempo>=c.recalcular){
        c.trajeto=rotas().buscar([pos.x,pos.z],c.alvo); c.recalcular=tempo+1.4;
      }
      const antX=pos.x, antZ=pos.z, ponto=c.trajeto?.[0];
      if(ponto){
        const d=Math.hypot(ponto[0]-pos.x,ponto[1]-pos.z);
        if(d<=.035){pos.x=ponto[0];pos.z=ponto[1];c.trajeto.shift();c.parado=null;}
        else{
          const caminha=(c.direto ? .73 : 1.50+(c.n%4)*.11)*dt;
          if(c.direto){
            pos.x+=(ponto[0]-pos.x)*Math.min(1,caminha/d);
            pos.z+=(ponto[1]-pos.z)*Math.min(1,caminha/d);
          } else if(passoPessoa(pos,ponto,caminha,ocupantes,rotas())){
            c.parado=null;
          } else if(tempo-(c.parado??=tempo)>2.2){
            c.trajeto=rotas().buscar([pos.x,pos.z],c.alvo);c.parado=tempo;
          }
        }
      } else if(c.trajeto){
        if(c.fase==='saindo'){descartar(c);pessoas.splice(i,1);continue;}
        avancar(c,aberto);
      }
      // Se o jogador bloqueia uma mesa por muito tempo, o cliente consome em pé.
      if(c.comprou&&['mesa','consumoEmPe'].includes(c.fase)&&tempo-c.inicio>12){
        c.assento=null; c.trajeto=[]; fase(c,'consumindo');
      }
      // Sem teleporte durante compra: abandona rota encurralada após espera.
      if((!c.comprou&&tempo-c.inicio>20)||(c.fase==='saindo'&&tempo-c.inicio>16)){
        descartar(c);pessoas.splice(i,1);continue;
      }
      const vel=Math.hypot(pos.x-antX,pos.z-antZ)/dt;
      orientarCliente(c,dt,vel,antX,antZ);
      const camera=anim.camera?.position;
      const visivel=visual&&(!camera||(camera.x-centro-pos.x)**2+(camera.z-pos.z)**2<36**2);
      c.npc.raiz.visible=visivel;
      if(visivel)animar(c,anim,vel);
    }
    const comCompanhia=[...ocupantes,...pessoas.flatMap(c=>c.companhia.map(a=>a.modelo.raiz.position))];
    const passoCompanhia={...anim,dt,t:tempo,visualNPC:visual};
    for(const c of pessoas)if(c.companhia.length)animarCompanhia(c,passoCompanhia,rotas(),comCompanhia);
    animarEquipe(anim,visual);
  }
  return {tick,sincronizarEquipe,dispose(){limpar();equipe.forEach(c=>{c.ferramentas.dispose();c.npc.dispose();});cena.removeFromParent();}};
}
