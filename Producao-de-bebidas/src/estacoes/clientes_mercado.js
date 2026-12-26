import {prepararDescarte,alvoDescarte,soltarDescarte,animarDescarte,guardarDescarte} from './descarte_visitantes.js';
import * as THREE from '../../vendor/three.module.js';
import { ENTRADA_MERCADO, pontoDecoracao,posicaoBalcao,posicaoDecoracao, PRATELEIRAS_AMPLIACAO } from '../sim/layout_mercado.js';
import { cotarMercado, mercadoAberto, servirAmostraMesa, velocidadeFuncionario } from '../sim/vinicola.js';
import { chaveGarrafas } from '../sim/adega.js';
import { caixa, grupo, torno } from '../render/kit.js';
import { fundirPorMaterial } from '../render/refino.js';
import { pessoa3D } from './pessoas_vinicola.js';
import { passoPessoa } from './caminhos_mercado.js';
import { campanhaLoja } from '../sim/progressao_loja.js';
import { clienteEmTransito,entrarCliente,novoClientePrevisto,registrarCompraCliente,registrarIdentidadeCliente,terminarCliente } from './roteiros_clientes.js';
import { embalagemLojaParaVenda } from '../sim/embalagens_loja.js';
import { materialLiquidoApresentacao,COR_VINHO_ROSE,vinhoRosado } from './vinho_apresentacao.js';
import { criarSacolaNPC,descartarSacolaNPC,posicionarSacolaNPC } from './sacolas_npc.js';
import { afinidadeLote,animarCompanhia,gestoConversaGrupo,montarCompanhia,pedidoVisitante,perfilAceitaBebida,toleraPreco } from './convidados_mercado.js';

const filaEmPe = [[2.78,.84],[2.05,1.15],[3.34,1.65],[2.07,2.43],[3.35,2.60],[2.05,3.22]];
const filaLivre = [[-1.24,.75],[-1.95,1.20],[-1.28,1.93],[-1.98,2.46],[-1.27,2.94],[-2.10,3.36]];
const saida = [1.94,8.17];
const perfilTaca = [[0,0],[.041,0],[.041,.01],[.008,.013],[.008,.06],[.028,.073],[.048,.108],[.042,.163]];
const smooth = THREE.MathUtils.smoothstep;
const perfis = [
  { chegada:'acenar',prateleira:'comparar',despedida:'agradecer',ritmo:.96,pesquisa:1.45,espera:'olharAoRedor' },
  { chegada:'assentir',prateleira:'olharAoRedor',despedida:'assentir',ritmo:1.12,pesquisa:.86,espera:'consultarHora' },
  { chegada:'olharAoRedor',prateleira:'pensar',despedida:'acenar',ritmo:.88,pesquisa:1.28,espera:'pensar' },
  { chegada:'agradecer',prateleira:'comparar',despedida:'mostrar',ritmo:1.04,pesquisa:1.05,espera:'assentir' },
];

function cestaCompras() {
  const raiz = grupo('Cesta de compras');
  const peca = (w,h,d,x,y,z,cor=0x5d6c61) => {
    const obj = caixa(w,h,d,'pintura',cor);
    obj.position.set(x,y,z); raiz.add(obj);
  };
  peca(.39,.027,.27,0,0,0);
  for (const z of [-.133,.133]) {
    peca(.39,.028,.022,0,.196,z);
    for (let i=0;i<7;i++) peca(.027,.181,.015,(i-3)*.052,.101,z);
  }
  for (const x of [-.188,.188]) {
    peca(.024,.028,.27,x,.196,0);
    for (const z of [-.10,-.035,.035,.10]) peca(.016,.177,.024,x,.104,z);
    peca(.024,.15,.024,x,.272,0,0x353e37);
  }
  peca(.397,.023,.023,0,.344,0,0x353e37);
  return fundirPorMaterial(raiz);
}

export function criarClientesMercado({ s,jogo,cena,mercado,rotas,frasco,atualizarMesa }) {
  const pessoas = [], fila = [], atendimentos = new Map();
  let numero = 0, proximaChegada, atividade = '',tempoAtual = 0;
  const pontoMao = new THREE.Vector3();
  let materialProvaRose;
  const principal = () => ({...posicaoBalcao(s),id:'principal',operador:mercado.manual?-1:0,distanciaCliente:1.22,distanciaOperador:-1.02,lateralOperador:.51});
  const posExtra = () => mercado.postosExtras?.() ?? [];
  // O fechamento suspende vendas, mas não muda onde os funcionários ficam.
  const postosComEquipe = () => {
    if(!s.equipamentos.caixa)return [];
    const base = principal();
    const inicio = mercado.manual || base.guardado ? 0 : 1;
    const n = Math.max(0,s.funcionarios.mercado.length-inicio);
    return [...(base.guardado?[]:[base]),...posExtra().slice(0,n).map((posto,i)=>({...posto,operador:inicio+i}))];
  };
  const postosAbertos = () => mercadoAberto(s) ? postosComEquipe() : [];
  const postoDe = c => posExtra().find(p=>p.id===c?.posto) ?? principal();
  const destinoCaixa = c => {
    const posto=postoDe(c);
    return pontoDecoracao(posto,0,posto.distanciaCliente);
  };

  function ir(c,fase,destino) {
    c.fase = fase;
    const caminhos = rotas();
    c.destino = caminhos.origemLivre(destino);
    const pos = c.npc.raiz.position;
    const origem = caminhos.origemLivre([pos.x,pos.z]);
    pos.set(origem[0],0,origem[1]);
    c.trajeto = caminhos.buscar(origem,c.destino);
    c.reverCaminho = tempoAtual+1;
  }

  function chegar(rota) {
    const visita=rota.visita, anterior=rota.compras[0];
    const i = numero++, lado = i%2 ? -1 : 1;
    const {nome,semente,genero} = visita.lider;
    const npc = pessoa3D(visita.lider,'cliente');
    const pedido = pedidoVisitante(s,visita.perfil,cotarMercado,i);
    const {bebida,envelhecido,recusa,qtd} = pedido;
    const garrafa = frasco(pedido.lote ?? {bebida});
    const cesto = cestaCompras();
    garrafa.visible = false;
    npc.raiz.add(cesto,garrafa);
    npc.raiz.position.set(lado*2.4,0,7.9);
    npc.raiz.userData.papel='cliente';
    npc.raiz.userData.generoVisitante=genero;
    npc.raiz.userData.grupoVisitante=visita.tipo;
    npc.raiz.userData.preferencia=visita.idPerfil;
    registrarIdentidadeCliente(npc,rota);
    cena.add(npc.raiz);
    const c = { npc,nome,garrafa,cesto,bebida,envelhecido,recusa,numero:i,qtd,mesa:null,banco:null,visita,rota,saudacao:visita.saudacao,
      companhia:montarCompanhia(visita,npc,cena),preferencia:visita.perfil,chaveLote:pedido.chaveLote??null,afinidade:pedido.afinidade??null,
      perfil:{...perfis[i%perfis.length],chegada:visita.perfil.chegada,espera:visita.perfil.espera},maneira:(semente%997)/997 };
    if(anterior)c.sacolaAnterior=criarSacolaNPC(anterior.local,anterior);
    pessoas.push(c);
    ir(c,'entrando',[lado*.40,3.15]);
  }

  function irPrateleira(c) {
    c.mesa = null;
    if (c.taca) c.taca.visible = false;
    c.provaGarrafa?.removeFromParent();
    c.provaGarrafa = null;
    if (c.numero%3===2) {
      const extra=(mercado.prateleirasExtras?.()??[]).find(p=>p.lotes.some(l=>l.bebida===c.bebida&&(l.barril!=='inox')===c.envelhecido));
      if (extra) {
        c.frentePrateleira=extra.posicao.angulo;
        ir(c,'prateleira',pontoDecoracao(extra.posicao,0,.87));
        return;
      }
    }
    const visitarAla = c.numero%4 === 3 && s.ampliacaoMercado > 0;
    const sala = visitarAla ? c.envelhecido && c.bebida === 'vinho' ? 1 : s.ampliacaoMercado : 0;
    const central = c.envelhecido || c.bebida !== 'vinho';
    const [x,z] = sala ? PRATELEIRAS_AMPLIACAO[sala][Number(c.envelhecido)] : central ? [-.14,-.96] : [-3.90,-.38];
    const estante = mercado.pontoEstante(sala,sala ? Number(c.envelhecido) : Number(central),x,z);
    if (!estante) { c.frentePrateleira = posicaoBalcao(s).angulo; ir(c,'prateleira',destinoCaixa()); return; }
    c.frentePrateleira = estante.angulo;
    ir(c,'prateleira',pontoDecoracao(estante,(c.numero%3-1)*.52,.88));
  }

  function reservarMesa(c) {
    if (!s.decoracoes.degustacao || !s.amostrasMesa.length || !c.preferencia.prova || c.numero%5 === 4 ||
      c.companhia.some(f=>f.p.crianca)) return false;
    const pos = posicaoDecoracao(s,'degustacao');
    if (pos.guardado) return false;
    const lugares = s.decoracoes.degustacao >= 2 ? [-.42,.42] : [0];
    const indice = lugares.findIndex((_,i) => !pessoas.some(p => p.mesa === i));
    if (indice < 0) return false;
    c.mesa = indice;
    c.anguloMesa = pos.angulo;
    ir(c,'mesa',pontoDecoracao(pos,lugares[indice],.78));
    return true;
  }

  function iniciarProva(c,t) {
    const amostras = s.amostrasMesa;
    if (!amostras.length) { irPrateleira(c); return; }
    const amostra = amostras[c.numero%amostras.length];
    const lote = servirAmostraMesa(s,chaveGarrafas(amostra.lote));
    if (!lote) { irPrateleira(c); return; }
    atualizarMesa();
    const afinidade=afinidadeLote(c.preferencia,lote);
    if (!afinidade.recusa && s.garrafas.some(g => g.qtd>0&&chaveGarrafas(g) === chaveGarrafas(lote)) && perfilAceitaBebida(c.preferencia,lote.bebida) &&
      toleraPreco(s,c.preferencia,lote.bebida,lote.barril!=='inox',cotarMercado,c.numero,afinidade)) {
      c.afinidade=afinidade;
      c.chaveLote=chaveGarrafas(lote);
      c.bebida = lote.bebida;
      c.envelhecido = lote.barril !== 'inox';
      c.recusa=null;c.qtd=Math.max(1,c.qtd);
      c.garrafa.removeFromParent();
      c.garrafa = frasco(lote);
      c.garrafa.visible = false;
      c.npc.raiz.add(c.garrafa);
    }
    const taca = grupo('Taça do cliente');
    const liquido = torno([[0,.08],[.025,.084],[.041,.113],[0,.113]],'liquido',0x913d56,12);
    const vidro=torno(perfilTaca,'vidro',null,12);
    if(vinhoRosado(lote.bebida,lote)){
      materialProvaRose??=materialLiquidoApresentacao(COR_VINHO_ROSE,{rose:true});
      liquido.material=materialProvaRose;
      delete liquido.userData.matKey;
      vidro.renderOrder=1;
    }
    taca.add(vidro,liquido);
    liquido.visible = false;
    c.npc.raiz.add(taca);
    c.taca = taca;
    c.liquido = liquido;
    c.provaGarrafa = frasco(lote);
    c.npc.raiz.add(c.provaGarrafa);
    c.npc.raiz.rotation.y = c.anguloMesa;
    c.inicio = t;
    c.fase = 'abrindo';
  }

  function mandarParaEspera(c) {
    const pos = posicaoDecoracao(s,'banco');
    const lugares = [-.42,.42];
    const indice = s.decoracoes.banco && !pos.guardado ? lugares.findIndex((_,i) => !pessoas.some(p => p.banco === i)) : -1;
    if (indice >= 0) {
      c.banco = indice;
      c.assento = pontoDecoracao(pos,0,lugares[indice]);
      c.frenteBanco = pontoDecoracao(pos,.66,lugares[indice]);
      c.anguloBanco = pos.angulo-Math.PI/2;
      ir(c,'banco',c.frenteBanco);
    } else {
      const locais=posExtra().some(p=>p.x>1 && p.z>-.75)?filaLivre:filaEmPe;
      ir(c,'fila',locais[Math.max(0,fila.indexOf(c))%locais.length]);
    }
  }

  function sentar(c,t) {
    // Aproximação final, de frente para o corredor, até alinhar com o assento.
    c.fase = 'sentando';
    c.trajeto = [c.assento];
    c.inicio = t;
  }

  function chamar(c,posto) {
    fila.splice(fila.indexOf(c),1);
    c.posto = posto.id;
    c.chamadoEm = tempoAtual;
    atendimentos.set(posto.id,c);
    if (c.fase === 'sentado') {
      c.fase = 'levantando';
      c.trajeto = [c.frenteBanco];
    } else ir(c,'caixa',destinoCaixa(c));
  }

  function partir(c,qtdVendida=0) {
    const comprou = Number(qtdVendida)>0;
    if (atendimentos.get(c.posto) === c) atendimentos.delete(c.posto);
    if (mercado.pedido === c) mercado.pedido = null;
    c.garrafa.visible = false;
    c.cesto.visible = false;
    if (comprou) {
      const registro=registrarCompraCliente(s,c.rota,'mercado',{produto:c.bebida,qtd:Number(qtdVendida),
        modelo:embalagemLojaParaVenda(s,'mercado',c.visita.lider.semente).id});
      if(registro) {
        c.sacola=criarSacolaNPC(registro.local,registro);
        registrarIdentidadeCliente(c.npc,c.rota);
        posicionarSacolaNPC(c.npc,c.sacola,{t:tempoAtual},0,c.sacolaAnterior?'direita':'esquerda');
      }
    }
    c.emocao = comprou ? 'feliz' : 'triste';
    c.inicio = tempoAtual;
    if (comprou) c.fase = 'despedida';
    else if(c.degustou) iniciarDescarte(c,tempoAtual);
    else ir(c,'saindo',saida);
    jogo.renderVisita();
  }

  function iniciarDescarte(c,t) {
    c.descarte=prepararDescarte(s,'loja',c.npc,{
      chance:c.degustou?.74:.49,tipos:c.degustou ? c.bebida==='vinho' ? ['garrafa_vinho'] : ['copo','guardanapo'] : ['papel','embalagem'],
      semente:c.visita.lider.semente,mapa:rotas(),
    });
    if(!c.descarte){ir(c,'saindo',saida);return;}
    c.descarteInicio=t;
    if(c.descarte.lixeira)ir(c,'lixeira',c.descarte.lixeira.alvo);
    else {c.fase='descartando';c.inicio=t;}
  }

  function avancar(c,t) {
    const pos = c.npc.raiz;
    switch (c.fase) {
      case 'entrando':
        c.fase = 'cumprimento';
        c.inicio = t;
        break;
      case 'cumprimento':
        if (t-c.inicio > .72 && !reservarMesa(c)) irPrateleira(c);
        break;
      case 'mesa': iniciarProva(c,t); break;
      case 'abrindo':
        if (t-c.inicio >= 1.15) {
          c.provaGarrafa.userData.tampa.visible = false;
          c.fase = 'servindo'; c.inicio = t;
        }
        break;
      case 'servindo':
        if (t-c.inicio >= 1.15) {
          c.provaGarrafa.removeFromParent();
          c.provaGarrafa = null;
          c.fase = 'provando'; c.inicio = t;
        }
        break;
      case 'provando':
        if (t-c.inicio >= 2.75) { c.degustou = true; irPrateleira(c); }
        break;
      case 'prateleira':
        pos.rotation.y = c.frentePrateleira;
        c.inicio = t;
        c.fase = 'escolhendo';
        break;
      case 'escolhendo':
        if (t-c.inicio < c.perfil.pesquisa) break;
        c.inicio = t;
        if (!c.recusa && !toleraPreco(s,c.preferencia,c.bebida,c.envelhecido,cotarMercado,c.numero,c.afinidade)) c.recusa='preço';
        if (c.recusa || !temLotePedido(c) || !cotarMercado(s,c.bebida,c.envelhecido).qtd) {
          if(c.recusa!=='paladar') jogo.registrarFalta(c.bebida,!temLotePedido(c)?'lote':c.recusa||'estoque');
          c.fase = 'confuso';
        } else c.fase = 'pegando';
        break;
      case 'confuso':
        if (t-c.inicio >= 1.12) partir(c,false);
        break;
      case 'pegando':
        if (t-c.inicio > .39) c.garrafa.visible = true;
        if (t-c.inicio < (c.perfil.prateleira === 'olharAoRedor' ? .92 : 1.42)) break;
        c.cesto.add(c.garrafa);
        c.garrafa.position.set(.04,.025,.022);
        c.garrafa.rotation.set(0,0,-.17);
        c.naFilaDesde=t;
        fila.push(c);
        mandarParaEspera(c);
        break;
      case 'despedida':
        if (t-c.inicio >= .94) iniciarDescarte(c,t);
        break;
      case 'lixeira': c.fase='descartando';c.inicio=t;break;
      case 'descartando': {
        const giro=alvoDescarte(c.descarte);
        if(giro!=null)pos.rotation.y=giro;
        if(t-c.inicio>=.63)soltarDescarte(c.descarte);
        if(t-c.inicio>=1.02){guardarDescarte(c.descarte);ir(c,'saindo',saida);}
        break;
      }
      case 'banco': sentar(c,t); break;
      case 'sentando':
        pos.rotation.y = c.anguloBanco;
        c.inicio = t;
        c.fase = 'sentado';
        break;
      case 'levantando':
        c.banco = null;
        ir(c,'caixa',destinoCaixa(c));
        break;
      case 'fila':
        c.inicio = t;
        c.fase = 'esperando';
        break;
      case 'caixa':
        pos.rotation.y = postoDe(c).angulo;
        c.fase = 'atendimento';
        c.inicio = t;
        break;
    }
  }

  function segurar(c,obj,mao,alternativa,abaixo=0) {
    if (mao) {
      mao.getWorldPosition(pontoMao);
      obj.position.copy(c.npc.raiz.worldToLocal(pontoMao));
      obj.position.y += abaixo;
      obj.position.z -= .034;
    } else obj.position.set(...alternativa);
  }

  function animar(c,anim,velocidade) {
    const t = anim.t-(c.inicio ?? anim.t);
    let gesto, andamento = t/2.4%1;
    if (c.fase === 'cumprimento') { gesto = c.perfil.chegada; andamento = t/.9; }
    else if (c.fase === 'despedida') { gesto = c.perfil.despedida; andamento = t/.94; }
    else if (c.fase === 'escolhendo') gesto = c.perfil.prateleira;
    else if (c.fase === 'confuso') gesto = c.numero%2 === 0 ? 'confuso' : 'comparar';
    else if (c.fase === 'pegando') {
      const lendo = c.perfil.prateleira !== 'olharAoRedor' && t > .68;
      gesto = lendo ? 'lerRotulo' : 'pegar'; andamento = lendo ? .2+(t-.68)*.85 : t/.92;
    }
    else if (c.fase === 'abrindo') { gesto = 'abrir'; andamento = Math.min(.86,t/1.15); }
    else if (c.fase === 'servindo') { gesto = 'servir'; andamento = .12+t/1.15*.74; }
    else if (c.fase === 'atendimento') { const espera = t%(3.4+c.maneira); gesto = t < .76 ? 'comprar' : espera < 2 ? c.perfil.espera : undefined; andamento = t < .76 ? t/.76 : espera/2; }
    else if (c.fase === 'sentado' || c.fase === 'esperando') {
      const janela = (t+c.maneira*.5)%(3.9+c.maneira);
      if (janela >= .38 && janela < 2.58) { gesto = c.perfil.espera; andamento = (janela-.38)/2.2; }
    }
    const provando = c.fase === 'provando';
    const gole = provando && t < 2.1 ? smooth(t,.24,.98)*(1-smooth(t,1.62,2.11)) : undefined;
    if (provando && t >= 2.1) { gesto = c.numero%3 === 1 ? 'pensar' : 'assentir'; andamento = (t-2.1)/.65; }
    const assento = c.fase === 'sentado' ? (s.decoracoes.banco >= 2 ? .553 : .475) : undefined;
    const olhando = velocidade > .05 ? Math.sin(anim.t*.86+c.maneira*6.28)*.17 : undefined;
    const descartando=c.fase==='descartando';
    if(descartando){gesto=c.descarte?.lixeira?'comprar':'pegar';andamento=t/1.02;}
    const conversa = !descartando && velocidade < .05 && gesto!=='comprar' ? gestoConversaGrupo(c,anim.t) : null;
    const cesto = !c.sacola&&!c.sacolaAnterior&&!c.provaGarrafa && c.fase !== 'saindo';
    const mao = c.npc.animar(anim,velocidade,false,{gesto:conversa?.gesto??gesto,emocao:c.emocao,gole,assento,cesto,
      maoOcupada:!descartando&&c.sacola&&c.sacolaAnterior?'ambas':cesto||c.sacola||c.sacolaAnterior?'esquerda':undefined,
      acaoProgresso:conversa?.acaoProgresso??Math.min(1,andamento),
      maneira:c.maneira,versao:c.numero%2,cadencia:.93+c.maneira*.15,olhar:conversa?.olhar??olhando});
    if(descartando)animarDescarte(c.descarte,t);
    const esquerda = c.npc.maoEsquerda;
    c.cesto.visible = cesto;
    if (cesto) segurar(c,c.cesto,c.npc.ancoraMaoEsquerda??esquerda,[-.36,assento ? .40 : .61,-.046],-.32);
    if(c.sacolaAnterior)posicionarSacolaNPC(c.npc,c.sacolaAnterior,anim,velocidade,'esquerda');
    if(c.sacola)posicionarSacolaNPC(c.npc,c.sacola,anim,velocidade,c.sacolaAnterior?'direita':'esquerda');
    if (c.fase === 'pegando') {
      segurar(c,c.garrafa,mao,[.33,.91,-.37],-.039);
      c.garrafa.rotation.z = -.20;
    }
    if (c.provaGarrafa) {
      const servindo = c.fase === 'servindo';
      segurar(c,c.provaGarrafa,servindo ? esquerda : mao,[servindo ? -.32 : .32,1.01,-.33],-.077);
      c.provaGarrafa.rotation.z = servindo ? -smooth(t,.04,.49)*1.18 : -.12;
      c.provaGarrafa.userData.tampa.position.y = c.fase === 'abrindo' ? smooth(t,.44,1)*.20 : 0;
      c.taca.visible = servindo;
      if (servindo) {
        segurar(c,c.taca,mao,[.25,1.03,-.29],.025);
        c.liquido.visible = t > .52;
        c.liquido.scale.y = Math.max(.12,smooth(t,.51,1.02));
      }
    }
    if (provando) {
      c.taca.visible = true;
      const inclinacaoTaca = gole ?? 0;
      segurar(c,c.taca,mao,[.31,1.13+inclinacaoTaca*.29,-.36],.033);
      c.taca.rotation.x = inclinacaoTaca*.67;
      if (t > 1.62) c.liquido.visible = false;
    }
  }

  function atualizar(anim,beneficios,explorador,funcionarios=[]) {
    const { t,dt } = anim;
    tempoAtual = t;
    proximaChegada ??= t + .7;
    const postos = postosAbertos();
    const aberto = postos.length>0;
    const ativos = new Set(postos.map(p=>p.id));
    for (const [id,c] of atendimentos) if (!ativos.has(id)) {
      if (!aberto) { partir(c,false); continue; }
      atendimentos.delete(id); c.posto=null; c.banco=null;
      fila.unshift(c); mandarParaEspera(c);
    }
    const adicionais = Math.max(0,postos.length-1);
    const acompanhantes = pessoas.flatMap(c=>c.companhia);
    const podeChegar=aberto&&t>=proximaChegada&&pessoas.length<3+adicionais+s.ampliacaoMercado+Number(beneficios.atracao>=12);
    const chegada=podeChegar?clienteEmTransito(s,'mercado'):null;
    const visita=podeChegar?(chegada?.visita??novoClientePrevisto(s,'mercado')):null;
    const rota=visita&&acompanhantes.length+visita.companhia.length<=6?entrarCliente(s,'mercado',chegada):null;
    if(rota) {
      chegar(rota);
      const vitrine = s.organizacao?.['mercado:vitrine']?.guardado ? 0 : s.equipamentos.vitrine;
      const bonus=campanhaLoja(s)?.bonus??0;
      proximaChegada = t + Math.max(bonus?2.3:2.7,(9-s.reputacao*.05-vitrine*.45-s.equipamentos.caixa*.3-beneficios.atracao*.11)/(1+bonus));
    }
    const ocupantes = [explorador.pos,...funcionarios,...pessoas.map(c => c.npc.raiz.position)];
    for (let i=pessoas.length-1;i>=0;i--) {
      const c = pessoas[i], { raiz } = c.npc, pos = raiz.position;
      const cam=anim.camera?.position;
      raiz.visible=!cam||(cam.x-pos.x)**2+(cam.z-pos.z)**2+(cam.y-pos.y)**2<36**2;
      if(c.fase==='lixeira'&&t-c.descarteInicio>9){c.descarte.lixeira=null;c.fase='descartando';c.inicio=t;c.trajeto=[];}
      if (!c.trajeto && t >= c.reverCaminho) ir(c,c.fase,c.destino);
      if (!c.trajeto) { if(raiz.visible)animar(c,anim,0); continue; }
      const alvo = c.trajeto[0];
      let velocidade = 0;
      if (alvo) {
        const dx = alvo[0]-pos.x, dz = alvo[1]-pos.z, d = Math.hypot(dx,dz);
        const corrida = !c.companhia.length && pos.z > 5.5 && (c.fase === 'entrando' && c.numero%4 === 2 || c.fase === 'saindo' && c.emocao === 'triste');
        const passo = (c.fase === 'sentando' || c.fase === 'levantando' ? .85 : corrida ? 3.05 : 1.65*c.perfil.ritmo)*dt;
        const x = pos.x, z = pos.z;
        const acessoAssento = c.fase === 'sentando' || c.fase === 'levantando';
        if (d <= .016) { c.trajeto.shift(); c.paradoDesde = null; }
        else if (passoPessoa(pos,alvo,passo,ocupantes,acessoAssento ? null : rotas()) && dt) {
          c.paradoDesde = null;
          velocidade = Math.hypot(pos.x-x,pos.z-z)/dt;
          const destino = c.fase === 'sentando' ? c.anguloBanco : Math.atan2(x-pos.x,z-pos.z);
          const delta = destino-raiz.rotation.y;
          raiz.rotation.y += Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-13*dt));
        } else if (!acessoAssento && t-(c.paradoDesde ??= t) > 2) { c.paradoDesde = null; ir(c,c.fase,c.destino); }
      } else if (c.fase === 'saindo') {
        descartar(c); pessoas.splice(i,1); continue;
      } else avancar(c,t);
      if(raiz.visible)animar(c,anim,velocidade);
    }
    const ocupantesCompanhia=[...ocupantes,...pessoas.flatMap(c=>c.companhia.map(a=>a.modelo.raiz.position))];
    if (pessoas.some(c=>c.companhia.length)) for(const c of pessoas)animarCompanhia(c,anim,rotas(),ocupantesCompanhia);
    for (const posto of postos) {
      if (!atendimentos.has(posto.id)) {
        const livre=fila.find(c=>(!c.somentePrincipal||posto.id==='principal')&&(c.fase==='sentado'&&t-c.inicio>=3 || c.fase==='esperando'&&t-c.inicio>=.45));
        if (livre) chamar(livre,posto);
      }
      const c = atendimentos.get(posto.id);
      if (c&&posto.id!=='principal'&&t-c.chamadoEm>15&&(c.fase!=='atendimento'||mercado.caixaPronto?.(posto)===false)) {
        atendimentos.delete(posto.id);c.posto=null;c.banco=null;c.somentePrincipal=true;
        fila.unshift(c);mandarParaEspera(c);continue;
      }
      if (c?.fase !== 'atendimento') continue;
      if (posto.id==='principal'&&mercado.manual) {
        if (t-c.inicio >= 18+beneficios.conforto) { jogo.registrarDemora(); partir(c,false); }
        else if (mercado.pedido !== c) { mercado.pedido = c; jogo.renderVisita(); }
      } else if (t-c.inicio >= Math.max(.65,2-s.equipamentos.caixa*.36)/velocidadeFuncionario(s.funcionarios.mercado[posto.operador]??{}) &&
        (posto.id==='principal'||mercado.caixaPronto?.(posto)!==false)) {
        concluirVenda(c,true);
      }
    }
    const degustando = pessoas.filter(c => ['abrindo','servindo','provando'].includes(c.fase)).length;
    const noBanco = pessoas.filter(c => c.fase === 'sentado').length;
    const dentro = pessoas.filter(c => c.npc.raiz.position.z < ENTRADA_MERCADO).length;
    const acompanhando = pessoas.flatMap(c=>c.companhia).filter(a=>a.modelo.raiz.position.z<ENTRADA_MERCADO).length;
    const resumo = [(dentro+acompanhando) && `${dentro+acompanhando} ${(dentro+acompanhando)===1 ? 'visitante na loja' : 'visitantes na loja'}`,
      degustando && `${degustando} ${degustando === 1 ? 'cliente degustando' : 'clientes degustando'}`,
      noBanco && `${noBanco} ${noBanco === 1 ? 'cliente aguardando no banco' : 'clientes aguardando no banco'}`].filter(Boolean).join(' · ');
    if (atividade !== resumo) { atividade = resumo; jogo.atualizarAtividadeMercado(resumo); }
  }

  const temLotePedido=c=>!c.chaveLote||s.garrafas.some(l=>l.qtd>0&&chaveGarrafas(l)===c.chaveLote);
  function concluirVenda(c,automatico=false) {
    if(!c||c.vendaResolvida)return;
    c.vendaResolvida=true;
    const loteDisponivel=temLotePedido(c);
    if(!loteDisponivel||!toleraPreco(s,c.preferencia,c.bebida,c.envelhecido,cotarMercado,c.numero,c.afinidade)) {
      jogo.registrarFalta(c.bebida,loteDisponivel?'preço':'lote');
      partir(c,false);
      return;
    }
    c.avaliacaoVisita={espera:Math.max(0,tempoAtual-(c.naFilaDesde??tempoAtual))};
    partir(c,jogo.venderPedido(c,automatico));
  }

  function descartar(c) {
    terminarCliente(s,c.rota,'mercado');
    descartarSacolaNPC(c.sacola);
    descartarSacolaNPC(c.sacolaAnterior);
    c.taca?.traverse(obj => obj.geometry?.dispose());
    c.cesto.traverse(obj => obj.geometry?.dispose());
    c.companhia.forEach(f=>f.modelo.dispose());
    guardarDescarte(c.descarte);
    c.npc.dispose();
  }

  return {
    pessoas, atualizar, postosAbertos, postosComEquipe, atendimentos,
    reiniciarDia() {
      for (const c of pessoas) descartar(c);
      pessoas.length = fila.length = 0;
      atendimentos.clear(); proximaChegada = null;
      atividade = '';
      jogo.atualizarAtividadeMercado('');
    },
    emAtendimento() { return [...atendimentos.values()].some(c=>c.fase==='atendimento'); },
    concluir() { concluirVenda(mercado.pedido); },
    reorganizar() {
      if (!postosAbertos().length && posicaoBalcao(s).guardado) {
        atendimentos.clear(); mercado.pedido = null; fila.length = 0;
        for (const c of pessoas) { c.mesa = c.banco = null; ir(c,'saindo',saida); }
        return;
      }
      for (const c of pessoas) { c.mesa = null; c.banco = null; }
      for (const c of fila) mandarParaEspera(c);
      for (const c of pessoas) {
        if (fila.includes(c)) continue;
        if (['mesa','abrindo','servindo','provando','prateleira','escolhendo'].includes(c.fase)) irPrateleira(c);
        else if (['caixa','levantando'].includes(c.fase) || c.fase === 'atendimento' &&
          Math.hypot(c.npc.raiz.position.x-destinoCaixa(c)[0],c.npc.raiz.position.z-destinoCaixa(c)[1]) > .18) {
          if (mercado.pedido === c) mercado.pedido = null;
          ir(c,'caixa',destinoCaixa(c));
        }
        else if (c.trajeto?.length || !c.trajeto) ir(c,c.fase,c.destino);
      }
    },
    dispose() { pessoas.forEach(descartar);materialProvaRose?.dispose(); },
  };
}
