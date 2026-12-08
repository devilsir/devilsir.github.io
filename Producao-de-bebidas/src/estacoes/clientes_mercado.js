import * as THREE from '../../vendor/three.module.js';
import { BEBIDAS } from '../sim/catalogo_jogo.js';
import { ENTRADA_MERCADO, pontoDecoracao,posicaoBalcao,posicaoDecoracao, PRATELEIRAS_AMPLIACAO } from '../sim/layout_mercado.js';
import { cotarMercado, mercadoAberto, servirAmostraMesa, velocidadeFuncionario } from '../sim/vinicola.js';
import { chaveGarrafas } from '../sim/adega.js';
import { caixa, grupo, torno } from '../render/kit.js';
import { pessoa3D } from './pessoas_vinicola.js';
import { passoPessoa } from './caminhos_mercado.js';

const nomes = ['Marina','Ivo','Sara','João','Dandara','Miguel','Helena','Luan'];
const filaEmPe = [[2.78,.84],[2.05,1.15],[3.34,1.65],[2.07,2.43],[3.35,2.60],[2.05,3.22]];
const saida = [1.94,8.17];
const perfilTaca = [[0,0],[.041,0],[.041,.01],[.008,.013],[.008,.06],[.028,.073],[.048,.108],[.042,.163]];
const smooth = THREE.MathUtils.smoothstep;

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
  return raiz;
}

export function criarClientesMercado({ s,jogo,cena,mercado,rotas,frasco,atualizarMesa }) {
  const pessoas = [], fila = [];
  let numero = 0, atendimento, proximaChegada, atividade = '',tempoAtual = 0;
  const pontoMao = new THREE.Vector3();
  const destinoCaixa = () => pontoDecoracao(posicaoBalcao(s),0,1.22);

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

  function chegar() {
    const i = numero++, lado = i%2 ? -1 : 1;
    const nome = nomes[i%nomes.length];
    const npc = pessoa3D({ nome,semente:Math.floor(Math.random()*0x7fffffff) },'cliente');
    const opcoes = [...new Set(s.garrafas.map(g => g.bebida))];
    const bebida = i%6 === 5 || !opcoes.length ? s.produto : opcoes[i%opcoes.length];
    const estoque = s.garrafas.filter(g => g.bebida === bebida);
    const envelhecido = estoque.some(g => g.barril !== 'inox') && (i%2 === 1 || !estoque.some(g => g.barril === 'inox'));
    const garrafa = frasco(estoque.find(g => (g.barril !== 'inox') === envelhecido) ?? {bebida});
    const cesto = cestaCompras();
    garrafa.visible = false;
    npc.raiz.add(cesto,garrafa);
    npc.raiz.position.set(lado*2.4,0,7.9);
    cena.add(npc.raiz);
    const c = { npc,nome,garrafa,cesto,bebida,envelhecido,numero:i,qtd:1+Number(i%3 === 1),mesa:null,banco:null };
    pessoas.push(c);
    ir(c,'entrando',[lado*.40,3.15]);
  }

  function irPrateleira(c) {
    c.mesa = null;
    if (c.taca) c.taca.visible = false;
    c.provaGarrafa?.removeFromParent();
    c.provaGarrafa = null;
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
    if (!s.decoracoes.degustacao || !s.amostrasMesa.length || c.numero%5 === 4) return false;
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
    if (s.garrafas.some(g => chaveGarrafas(g) === chaveGarrafas(lote))) {
      c.bebida = lote.bebida;
      c.envelhecido = lote.barril !== 'inox';
      c.garrafa.removeFromParent();
      c.garrafa = frasco(lote);
      c.garrafa.visible = false;
      c.npc.raiz.add(c.garrafa);
    }
    const taca = grupo('Taça do cliente');
    const liquido = torno([[0,.08],[.025,.084],[.041,.113],[0,.113]],'liquido',0x913d56,12);
    taca.add(torno(perfilTaca,'vidro',null,12),liquido);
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
      ir(c,'fila',filaEmPe[Math.max(0,fila.indexOf(c))%filaEmPe.length]);
    }
  }

  function sentar(c,t) {
    // Aproximação final, de frente para o corredor, até alinhar com o assento.
    c.fase = 'sentando';
    c.trajeto = [c.assento];
    c.inicio = t;
  }

  function chamar(c) {
    fila.shift();
    atendimento = c;
    if (c.fase === 'sentado') {
      c.fase = 'levantando';
      c.trajeto = [c.frenteBanco];
    } else ir(c,'caixa',destinoCaixa());
  }

  function partir(c,comprou) {
    if (atendimento === c) atendimento = null;
    if (mercado.pedido === c) mercado.pedido = null;
    c.garrafa.visible = comprou;
    c.emocao = comprou ? 'feliz' : 'triste';
    c.inicio = tempoAtual;
    if (comprou) c.fase = 'despedida';
    else ir(c,'saindo',saida);
    jogo.renderVisita();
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
        if (t-c.inicio < 1.10) break;
        c.inicio = t;
        if (!cotarMercado(s,c.bebida,c.envelhecido).qtd) {
          jogo.registrarFalta(c.bebida);
          c.fase = 'confuso';
        } else c.fase = 'pegando';
        break;
      case 'confuso':
        if (t-c.inicio >= 1.12) partir(c,false);
        break;
      case 'pegando':
        if (t-c.inicio > .39) c.garrafa.visible = true;
        if (t-c.inicio < 1.02) break;
        c.cesto.add(c.garrafa);
        c.garrafa.position.set(.04,.025,.022);
        c.garrafa.rotation.set(0,0,-.17);
        fila.push(c);
        mandarParaEspera(c);
        break;
      case 'despedida':
        if (t-c.inicio >= .94) ir(c,'saindo',saida);
        break;
      case 'banco': sentar(c,t); break;
      case 'sentando':
        pos.rotation.y = c.anguloBanco;
        c.inicio = t;
        c.fase = 'sentado';
        break;
      case 'levantando':
        c.banco = null;
        ir(c,'caixa',destinoCaixa());
        break;
      case 'fila':
        c.inicio = t;
        c.fase = 'esperando';
        break;
      case 'caixa':
        pos.rotation.y = posicaoBalcao(s).angulo;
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
    const gesto = ({cumprimento:'acenar',despedida:'acenar',escolhendo:'pensar',confuso:'confuso',pegando:'pegar',abrindo:'abrir',servindo:'servir'})[c.fase];
    const provando = c.fase === 'provando';
    const gole = provando ? smooth(t,.24,.98)*(1-smooth(t,1.77,2.62)) : undefined;
    const assento = c.fase === 'sentado' ? (s.decoracoes.banco >= 2 ? .553 : .475) : undefined;
    const mao = c.npc.animar(anim,velocidade,false,{gesto,emocao:c.emocao,gole,assento,cesto:!c.provaGarrafa,acaoProgresso:smooth(t,0,1.02)});
    const esquerda = c.npc.maoEsquerda;
    c.cesto.visible = !c.provaGarrafa;
    segurar(c,c.cesto,esquerda,[-.36,assento ? .40 : .61,-.046],-.32);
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
      segurar(c,c.taca,mao,[.31,1.13+gole*.29,-.36],.033);
      c.taca.rotation.x = gole*.67;
      if (t > 1.62) c.liquido.visible = false;
    }
  }

  function atualizar(anim,beneficios,explorador,funcionarios=[]) {
    const { t,dt } = anim;
    tempoAtual = t;
    proximaChegada ??= t + .7;
    const aberto = mercadoAberto(s);
    if (aberto && t >= proximaChegada && pessoas.length < 3+s.ampliacaoMercado+Number(beneficios.atracao >= 12)) {
      chegar();
      const vitrine = s.organizacao?.['mercado:vitrine']?.guardado ? 0 : s.equipamentos.vitrine;
      proximaChegada = t + Math.max(2.7,9-s.reputacao*.05-vitrine*.45-s.equipamentos.caixa*.3-beneficios.atracao*.11);
    }
    const ocupantes = [explorador.pos,...funcionarios,...pessoas.map(c => c.npc.raiz.position)];
    for (let i=pessoas.length-1;i>=0;i--) {
      const c = pessoas[i], { raiz } = c.npc, pos = raiz.position;
      if (!c.trajeto && t >= c.reverCaminho) ir(c,c.fase,c.destino);
      if (!c.trajeto) { animar(c,anim,0); continue; }
      const alvo = c.trajeto[0];
      let velocidade = 0;
      if (alvo) {
        const dx = alvo[0]-pos.x, dz = alvo[1]-pos.z, d = Math.hypot(dx,dz);
        const corrida = pos.z > 5.5 && (c.fase === 'entrando' && c.numero%4 === 2 || c.fase === 'saindo' && c.emocao === 'triste');
        const passo = (c.fase === 'sentando' || c.fase === 'levantando' ? .85 : corrida ? 3.05 : 1.65)*dt;
        const x = pos.x, z = pos.z;
        const acessoAssento = c.fase === 'sentando' || c.fase === 'levantando';
        if (d <= .016) { c.trajeto.shift(); c.paradoDesde = null; }
        else if (passoPessoa(pos,alvo,passo,ocupantes,acessoAssento ? null : rotas()) && dt) {
          c.paradoDesde = null;
          velocidade = Math.hypot(pos.x-x,pos.z-z)/dt;
          raiz.rotation.y = c.fase === 'sentando' ? c.anguloBanco : Math.atan2(x-pos.x,z-pos.z);
        } else if (!acessoAssento && t-(c.paradoDesde ??= t) > 2) { c.paradoDesde = null; ir(c,c.fase,c.destino); }
      } else if (c.fase === 'saindo') {
        descartar(c); pessoas.splice(i,1); continue;
      } else avancar(c,t);
      animar(c,anim,velocidade);
    }
    if (!atendimento && fila.length) {
      const c = fila[0];
      if (c.fase === 'sentado' && t-c.inicio >= 3 || c.fase === 'esperando' && t-c.inicio >= .45) chamar(c);
    }
    if (atendimento?.fase === 'atendimento') {
      const c = atendimento;
      if (!aberto) partir(c,false);
      else if (mercado.manual) {
        if (t-c.inicio >= 18+beneficios.conforto) { jogo.registrarDemora(); partir(c,false); }
        else if (mercado.pedido !== c) { mercado.pedido = c; jogo.renderVisita(); }
      } else if (t-c.inicio >= Math.max(.65,2-s.equipamentos.caixa*.36)/Math.max(1,...s.funcionarios.mercado.map(velocidadeFuncionario))) {
        partir(c,!!jogo.venderPedido(c,true));
      }
    }
    const degustando = pessoas.filter(c => ['abrindo','servindo','provando'].includes(c.fase)).length;
    const noBanco = pessoas.filter(c => c.fase === 'sentado').length;
    const dentro = pessoas.filter(c => c.npc.raiz.position.z < ENTRADA_MERCADO).length;
    const resumo = [dentro && `${dentro} ${dentro === 1 ? 'cliente na loja' : 'clientes na loja'}`,
      degustando && `${degustando} ${degustando === 1 ? 'cliente degustando' : 'clientes degustando'}`,
      noBanco && `${noBanco} ${noBanco === 1 ? 'cliente aguardando no banco' : 'clientes aguardando no banco'}`].filter(Boolean).join(' · ');
    if (atividade !== resumo) { atividade = resumo; jogo.atualizarAtividadeMercado(resumo); }
  }

  function descartar(c) {
    c.taca?.traverse(obj => obj.geometry?.dispose());
    c.cesto.traverse(obj => obj.geometry?.dispose());
    c.npc.dispose();
  }

  return {
    pessoas, atualizar,
    reiniciarDia() {
      for (const c of pessoas) descartar(c);
      pessoas.length = fila.length = 0;
      atendimento = proximaChegada = null;
      atividade = '';
      jogo.atualizarAtividadeMercado('');
    },
    emAtendimento() { return atendimento?.fase === 'atendimento'; },
    concluir() { if (mercado.pedido) partir(mercado.pedido,!!jogo.venderPedido(mercado.pedido)); },
    reorganizar() {
      if (posicaoBalcao(s).guardado) {
        atendimento = null; mercado.pedido = null; fila.length = 0;
        for (const c of pessoas) { c.mesa = c.banco = null; ir(c,'saindo',saida); }
        return;
      }
      for (const c of pessoas) { c.mesa = null; c.banco = null; }
      for (const c of fila) mandarParaEspera(c);
      const destino = destinoCaixa();
      for (const c of pessoas) {
        if (fila.includes(c)) continue;
        if (['mesa','abrindo','servindo','provando','prateleira','escolhendo'].includes(c.fase)) irPrateleira(c);
        else if (['caixa','levantando'].includes(c.fase) || c.fase === 'atendimento' &&
          Math.hypot(c.npc.raiz.position.x-destino[0],c.npc.raiz.position.z-destino[1]) > .18) {
          if (mercado.pedido === c) mercado.pedido = null;
          ir(c,'caixa',destino);
        }
        else if (c.trajeto?.length || !c.trajeto) ir(c,c.fase,c.destino);
      }
    },
    dispose() { pessoas.forEach(descartar); },
  };
}
