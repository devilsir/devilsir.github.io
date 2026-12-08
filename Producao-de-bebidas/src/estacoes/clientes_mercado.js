import * as THREE from '../../vendor/three.module.js';
import { BEBIDAS } from '../sim/catalogo_jogo.js';
import { BALCAO_MERCADO, ENTRADA_MERCADO, pontoDecoracao, posicaoDecoracao, PRATELEIRAS_AMPLIACAO } from '../sim/layout_mercado.js';
import { cotarMercado, mercadoAberto, velocidadeFuncionario } from '../sim/vinicola.js';
import { grupo, torno } from '../render/kit.js';
import { pessoa3D } from './pessoas_vinicola.js';

const nomes = ['Marina','Ivo','Sara','João','Dandara','Miguel','Helena','Luan'];
const filaEmPe = [[2.78,.84],[2.05,1.15],[3.34,1.65],[2.07,2.43]];
const saida = [1.94,8.17];
const perfilTaca = [[0,0],[.041,0],[.041,.01],[.008,.013],[.008,.06],[.028,.073],[.048,.108],[.042,.163]];
const smooth = THREE.MathUtils.smoothstep;

export function criarClientesMercado({ s,jogo,cena,mercado,rotas,frasco }) {
  const pessoas = [], fila = [];
  let numero = 0, atendimento, proximaChegada, atividade = '';
  const pontoMao = new THREE.Vector3();

  function ir(c,fase,destino) {
    c.fase = fase;
    c.destino = destino;
    const pos = c.npc.raiz.position;
    const origem = rotas().origemLivre([pos.x,pos.z]);
    pos.set(origem[0],0,origem[1]);
    c.trajeto = rotas().buscar(origem,destino) ?? [];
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
    garrafa.position.set(.31,.98,-.36);
    garrafa.rotation.z = -.17;
    garrafa.visible = false;
    npc.raiz.add(garrafa);
    npc.raiz.position.set(lado*2.4,0,7.9);
    cena.add(npc.raiz);
    const c = { npc,nome,garrafa,bebida,envelhecido,numero:i,qtd:1+Number(i%3 === 1),mesa:null,banco:null };
    pessoas.push(c);
    ir(c,'entrando',[lado*.40,3.15]);
  }

  function irPrateleira(c) {
    c.mesa = null;
    if (c.taca) c.taca.visible = false;
    const visitarAla = c.numero%4 === 3 && s.ampliacaoMercado > 0;
    const sala = visitarAla ? c.envelhecido && c.bebida === 'vinho' ? 1 : s.ampliacaoMercado : 0;
    if (sala) {
      const [x,z] = PRATELEIRAS_AMPLIACAO[sala][Number(c.envelhecido)];
      c.frentePrateleira = 0;
      ir(c,'prateleira',[x,z+.88]);
    } else {
      const central = c.envelhecido || c.bebida !== 'vinho';
      c.frentePrateleira = central ? 0 : Math.PI/2;
      ir(c,'prateleira',central ? [-.14,-.12] : [-3.03,.11]);
    }
  }

  function reservarMesa(c) {
    if (!s.decoracoes.degustacao || !cotarMercado(s,c.bebida,c.envelhecido).estoque) return false;
    const pos = posicaoDecoracao(s,'degustacao');
    const lugares = s.decoracoes.degustacao >= 2 ? [-.42,.42] : [0];
    const indice = lugares.findIndex((_,i) => !pessoas.some(p => p.mesa === i));
    if (indice < 0) return false;
    c.mesa = indice;
    c.anguloMesa = pos.angulo;
    ir(c,'mesa',pontoDecoracao(pos,lugares[indice],.74));
    return true;
  }

  function iniciarProva(c,t) {
    if (!c.taca) {
      const taca = grupo('Taça do cliente');
      taca.add(torno(perfilTaca,'vidro',null,12),torno([[0,.08],[.025,.084],[.041,.113],[0,.113]],'liquido',BEBIDAS[c.bebida].cor,12));
      c.npc.raiz.add(taca);
      c.taca = taca;
    }
    c.taca.visible = true;
    c.npc.raiz.rotation.y = c.anguloMesa;
    c.inicio = t;
    c.fase = 'provando';
  }

  function mandarParaEspera(c) {
    const pos = posicaoDecoracao(s,'banco');
    const lugares = [-.42,.42];
    const indice = s.decoracoes.banco ? lugares.findIndex((_,i) => !pessoas.some(p => p.banco === i)) : -1;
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
    } else ir(c,'caixa',BALCAO_MERCADO);
  }

  function partir(c,comprou) {
    if (atendimento === c) atendimento = null;
    if (mercado.pedido === c) mercado.pedido = null;
    c.garrafa.visible = comprou;
    ir(c,'saindo',saida);
    jogo.renderVisita();
  }

  function avancar(c,t) {
    const pos = c.npc.raiz;
    switch (c.fase) {
      case 'entrando':
        if (!reservarMesa(c)) irPrateleira(c);
        break;
      case 'mesa':
        if (cotarMercado(s,c.bebida,c.envelhecido).estoque) iniciarProva(c,t);
        else irPrateleira(c);
        break;
      case 'provando':
        if (t - c.inicio >= 3.15) { c.degustou = true; irPrateleira(c); }
        break;
      case 'prateleira':
        pos.rotation.y = c.frentePrateleira;
        c.inicio = t;
        c.fase = 'escolhendo';
        break;
      case 'escolhendo':
        if (t - c.inicio < 1.2) break;
        if (!cotarMercado(s,c.bebida,c.envelhecido).qtd) { jogo.registrarFalta(c.bebida); partir(c,false); break; }
        c.garrafa.visible = true;
        fila.push(c);
        mandarParaEspera(c);
        break;
      case 'banco': sentar(c,t); break;
      case 'sentando':
        pos.rotation.y = c.anguloBanco;
        c.inicio = t;
        c.fase = 'sentado';
        break;
      case 'levantando':
        c.banco = null;
        ir(c,'caixa',BALCAO_MERCADO);
        break;
      case 'fila':
        c.inicio = t;
        c.fase = 'esperando';
        break;
      case 'caixa':
        pos.rotation.y = 0;
        c.fase = 'atendimento';
        c.inicio = t;
        break;
    }
  }

  function animar(c,anim,velocidade) {
    const provando = c.fase === 'provando';
    const t = anim.t-c.inicio;
    const gole = provando ? smooth(t,.28,1.08)*(1-smooth(t,1.93,2.78)) : undefined;
    const assento = c.fase === 'sentado' ? (s.decoracoes.banco >= 2 ? .553 : .475) : undefined;
    const mao = c.npc.animar(anim,velocidade,c.garrafa.visible && 'carregar',{ gole,assento });
    if (c.garrafa.visible) c.garrafa.position.y = assento ? .68 : .98;
    if (provando && mao) {
      mao.getWorldPosition(pontoMao);
      c.taca.position.copy(c.npc.raiz.worldToLocal(pontoMao)).addScaledVector(THREE.Object3D.DEFAULT_UP,.036);
      c.taca.position.z -= .046;
      c.taca.rotation.x = gole*.80;
    }
  }

  function atualizar(anim,beneficios,explorador) {
    const { t,dt } = anim;
    proximaChegada ??= t + .7;
    const aberto = mercadoAberto(s);
    if (aberto && t >= proximaChegada && pessoas.length < 3+s.ampliacaoMercado+Number(beneficios.atracao >= 12)) {
      chegar();
      proximaChegada = t + Math.max(2.7,9-s.reputacao*.05-s.equipamentos.vitrine*.45-s.equipamentos.caixa*.3-beneficios.atracao*.11);
    }
    for (let i=pessoas.length-1;i>=0;i--) {
      const c = pessoas[i], { raiz } = c.npc, pos = raiz.position;
      raiz.visible = explorador.pos.y < -.24 || Math.hypot(explorador.pos.x-pos.x,explorador.pos.z-pos.z) >= .36;
      const alvo = c.trajeto[0];
      let velocidade = 0;
      if (alvo) {
        const dx = alvo[0]-pos.x, dz = alvo[1]-pos.z, d = Math.hypot(dx,dz);
        const passo = (c.fase === 'sentando' || c.fase === 'levantando' ? .85 : 1.7)*dt;
        if (d <= passo+.015) { pos.set(alvo[0],0,alvo[1]); c.trajeto.shift(); }
        else { pos.x += dx/d*passo; pos.z += dz/d*passo; velocidade = passo/dt; }
        raiz.rotation.y = c.fase === 'sentando' ? c.anguloBanco : Math.atan2(-dx,-dz);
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
    const degustando = pessoas.filter(c => c.fase === 'provando').length;
    const noBanco = pessoas.filter(c => c.fase === 'sentado').length;
    const dentro = pessoas.filter(c => c.npc.raiz.position.z < ENTRADA_MERCADO).length;
    const resumo = [dentro && `${dentro} ${dentro === 1 ? 'cliente na loja' : 'clientes na loja'}`,
      degustando && `${degustando} ${degustando === 1 ? 'cliente degustando' : 'clientes degustando'}`,
      noBanco && `${noBanco} ${noBanco === 1 ? 'cliente aguardando no banco' : 'clientes aguardando no banco'}`].filter(Boolean).join(' · ');
    if (atividade !== resumo) { atividade = resumo; jogo.atualizarAtividadeMercado(resumo); }
  }

  function descartar(c) {
    c.taca?.traverse(obj => obj.geometry?.dispose());
    c.npc.dispose();
  }

  return {
    pessoas, atualizar,
    emAtendimento() { return atendimento?.fase === 'atendimento'; },
    concluir() { if (mercado.pedido) partir(mercado.pedido,!!jogo.venderPedido(mercado.pedido)); },
    reorganizar() {
      for (const c of pessoas) { c.mesa = null; c.banco = null; }
      for (const c of fila) mandarParaEspera(c);
      for (const c of pessoas) {
        if (fila.includes(c)) continue;
        if (['mesa','provando'].includes(c.fase)) irPrateleira(c);
        else if (c.fase === 'levantando') ir(c,'caixa',BALCAO_MERCADO);
        else if (c.trajeto.length) ir(c,c.fase,c.destino);
      }
    },
    dispose() { pessoas.forEach(descartar); },
  };
}
