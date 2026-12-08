import * as THREE from '../../vendor/three.module.js';
import { caixa, cilindro, grupo, torno } from '../render/kit.js';
import { material } from '../render/temas.js';
import { condicoesAdega, mercadoAberto } from '../sim/vinicola.js';
import { efeitosDecoracao } from '../sim/catalogo_jogo.js';
import { BALCAO_MERCADO as BALCAO, ENTRADA_MERCADO as ENTRADA, FUNDOS_MERCADO, MOVEIS_MERCADO, obstaculosAmpliacao, obstaculosDecoracao } from '../sim/layout_mercado.js';
import { BARRIS_VINHO } from '../sim/vinho_perfis.js';
import { acabamentoAdega, acabamentoEscada, acabamentoLoja, montarAmpliacoes, OBSTACULOS_ADEGA } from './ambiente_mercado.js';
import { garrafasMercado } from './garrafas_mercado.js';
import { criarCaminhosMercado, dentroArea } from './caminhos_mercado.js';
import { criarClientesMercado } from './clientes_mercado.js';
import { montarDecoracoesMercado } from './decoracoes_mercado.js';
import { etiqueta3D } from './etiqueta3d.js';
import { ExploracaoLab } from './lab/exploracao.js';
import { equipe3D } from './pessoas_vinicola.js';

const PROFUNDIDADE = 2.82;
const ESCADA = { x:5.05, minX:4.27, maxX:5.83, inicio:3.7, fim:-1.92, degraus:15 };
const moveis = MOVEIS_MERCADO.filter(movel => movel.nome !== 'Escada');

const perto = (pos,x,z,dist) => (pos.x-x)**2 + (pos.z-z)**2 < dist**2;
const naEscada = (x,z) => x > ESCADA.minX && x < ESCADA.maxX && z > ESCADA.fim && z < ESCADA.inicio;

function piso(x,z,anterior) {
  if (naEscada(x,z)) return -PROFUNDIDADE * Math.ceil((ESCADA.inicio-z) / (ESCADA.inicio-ESCADA.fim) * ESCADA.degraus) / ESCADA.degraus;
  if (z >= ESCADA.inicio) return 0;
  return anterior < -.1 ? -PROFUNDIDADE : 0;
}

export function montarMercado(app, jogo, diretoAdega) {
  const s = jogo.dados.atual;
  const g = grupo('Mercado e adega da vinícola');
  const loja = grupo('Loja');
  const porao = grupo('Porão');
  porao.position.y = -PROFUNDIDADE;
  g.add(loja,porao);
  const madeira = 0x7e5238, dourado = 0xcbbb8e, parede = 0xe7decb, verde = 0x29493e, ferro = 0x2b3934;
  const add = (pai,obj,x,y,z) => { obj.position.set(x,y,z); pai.add(obj); return obj; };
  const bloco = (pai,w,h,d,x,y,z,chave='pintura',cor=parede) => add(pai,caixa(w,h,d,chave,cor),x,y,z);
  const matVidro = new THREE.MeshStandardMaterial({ color:0xc1e1d5,roughness:.13,metalness:.08,transparent:true,opacity:.18,depthWrite:false });
  const vidro = (pai,w,h,x,y,z) => add(pai,new THREE.Mesh(new THREE.BoxGeometry(w,h,.035),matVidro),x,y,z);
  const placa = (pai,w,h,x,y,z,titulo,subtitulo,rot=0) => {
    const obj = add(pai,etiqueta3D({ largura:w,altura:h,titulo,subtitulo,faixa:'#31594c' }),x,y,z);
    obj.rotation.y = rot;
    return obj;
  };

  // A laje ao redor da escada deixa a abertura livre entre os dois níveis.
  bloco(loja,10.43,.16,10.3,-.945,-.08,-.45,'cimento',0xbdb39d);
  bloco(loja,1.78,.16,3.68,5.16,-.08,-3.76,'cimento',0xbdb39d);
  bloco(loja,1.78,.16,1,5.16,-.08,4.2,'cimento',0xbdb39d);
  bloco(loja,12.25,.16,3.7,0,-.082,6.55,'cimento',0xc4b6a1);
  // O terreno externo termina nas paredes e deixa a caixa da escada livre.
  bloco(loja,19,.1,6.18,0,-.23,7.80,'solo',0x68836c);
  for (const x of [-7.82,7.82]) bloco(loja,3.36,.1,10.21,x,-.23,-.39,'solo',0x68836c);
  bloco(loja,.10,2.66,ESCADA.inicio-ESCADA.fim,ESCADA.minX-.065,-1.45,(ESCADA.inicio+ESCADA.fim)/2,'pintura',parede);
  bloco(loja,12.4,.20,10.64,0,3.25,-.46,'pintura',verde);
  const paredeFundos = bloco(loja,12.37,3.2,.18,0,1.6,-FUNDOS_MERCADO[0],'pintura',parede);
  bloco(loja,12.37,.52,.18,0,2.96,ENTRADA,'pintura',verde);
  for (const x of [-6.05,6.05]) bloco(loja,.18,3.2,10.15,x,1.6,-.45,'pintura',parede);
  for (const x of [-5.92,5.92]) {
    bloco(loja,.081,.68,9.98,x,.342,-.47,'pintura',verde);
    bloco(loja,.094,.055,9.98,x,.69,-.47,'madeiraClara',madeira);
  }
  bloco(loja,11.87,.68,.076,0,.34,-5.37,'pintura',verde);
  bloco(loja,11.87,.06,.098,0,.699,-5.36,'madeiraClara',madeira);
  bloco(loja,5.18,.04,9.72,-.37,.009,-.33,'cimento',0xa99d89);
  for (const x of [-2.96,2.22]) bloco(loja,.035,.012,9.72,x,.033,-.33,'pintura',0xa88957);
  for (const x of [-5.94,-1.27,1.27,5.94]) bloco(loja,.105,2.68,.105,x,1.34,ENTRADA,'pintura',ferro);
  for (const x of [-3.62,3.62]) {
    vidro(loja,4.62,2.61,x,1.32,ENTRADA);
    for (const y of [.12,1.00,2.59]) bloco(loja,4.62,.045,.055,x,y,ENTRADA+.025,'pintura',ferro);
  }
  const letreiro = placa(loja,3.7,.44,0,2.97,ENTRADA+.097,s.nome,'MERCADO DA VINÍCOLA');
  bloco(loja,1.60,.30,.09,ESCADA.x,2.58,3.73,'madeiraClara',madeira);
  placa(loja,1.32,.20,ESCADA.x,2.58,3.781,'ADEGA ↓');

  const portas = [-1,1].map(lado => {
    const folha = add(loja,grupo('Porta automática de vidro'),lado*.62,0,ENTRADA-.07);
    vidro(folha,1.23,2.53,0,1.28,0);
    for (const y of [.04,1.05,2.54]) bloco(folha,1.23,.045,.064,0,y,0,'pintura',ferro);
    for (const x of [-.59,.59]) bloco(folha,.045,2.53,.063,x,1.29,0,'pintura',ferro);
    return folha;
  });
  bloco(loja,2.62,.066,.14,0,2.60,ENTRADA-.067,'pintura',ferro);
  const atualizarDecoracoes = montarDecoracoesMercado(loja,{ add,bloco,placa,entrada:ENTRADA,letreiro });
  acabamentoLoja(loja,{add,bloco,placa,entrada:ENTRADA});
  placa(loja,2.65,.33,-3.03,2.74,-5.39,'SELEÇÃO DA CASA','BEBIDAS DA VINÍCOLA');

  const prateleiras = [];
  function estante(pai,x,z,angulo,l,cor) {
    const movel = add(pai,grupo('Prateleira de vinhos'),x,0,z);
    movel.rotation.y = angulo;
    movel.userData.largura = l;
    bloco(movel,l,1.61,.063,0,.813,-.265,'madeiraClara',cor);
    for (const lado of [-1,1]) {
      bloco(movel,.062,1.62,.54,l*.49*lado,.81,0,'madeiraClara',cor);
      bloco(movel,.061,1.64,.047,l*.487*lado,.82,.277,'madeiraClara',0xd1ae82);
    }
    bloco(movel,l,.121,.551,0,.070,0,'madeira',0x66472f);
    bloco(movel,l+.055,.091,.59,0,1.65,0,'madeiraClara',0xc59c6e);
    for (const y of [.14,.60,1.06,1.60]) {
      bloco(movel,l,.055,.55,0,y,0,'madeiraClara',cor);
      bloco(movel,l-.12,.028,.017,0,y+.013,.278,'pintura',bronzeEscuro);
    }
    for (const y of [.15,.61,1.07]) for (const x of [-l*.26,0,l*.26])
      bloco(movel,.105,.034,.013,x,y,.291,'papel',0xe9dab0);
    return movel;
  }
  const bronzeEscuro = 0x9d794c;
  prateleiras.push(estante(loja,-3.90,-.38,Math.PI/2,3.5,madeira), estante(loja,-.14,-.96,0,2.26,madeira));
  placa(prateleiras[0],2.20,.235,0,1.92,.25,'VINHOS DA CASA','TINTOS, ROSÉS E BRANCOS');
  placa(prateleiras[1],1.78,.235,0,1.92,.25,'SELEÇÃO DA LOJA','BEBIDAS ARTESANAIS');
  const ampliacoes = montarAmpliacoes(loja,{ add,bloco,placa,estante });
  bloco(loja,3.00,.92,.83,3.19,.46,-1.77,'madeiraClara',madeira);
  bloco(loja,3.10,.073,.95,3.19,.99,-1.77,'madeiraClara',0xd3bc93);
  bloco(loja,2.83,.05,.055,3.19,.75,-1.34,'pintura',dourado);
  bloco(loja,2.80,.50,.048,3.19,.42,-1.339,'pintura',verde);
  for (const x of [1.86,2.05,2.24,4.09,4.28,4.47]) bloco(loja,.038,.47,.018,x,.42,-1.307,'madeiraClara',0xa98a62);
  placa(loja,1.40,.30,3.16,.42,-1.30,'BALCÃO');
  const caixaLoja = grupo('Terminal de pagamento');
  bloco(caixaLoja,.25,.23,.12,4.19,1.14,-1.64,'pintura',ferro);
  bloco(caixaLoja,.21,.144,.018,4.19,1.158,-1.572,'pintura',0x739b81);
  const leitor = bloco(caixaLoja,.24,.065,.20,3.78,1.055,-1.62,'pintura',0x355755);
  const tela = bloco(caixaLoja,.34,.29,.055,3.08,1.20,-1.86,'pintura',0x557c67);
  loja.add(caixaLoja);
  for (const x of [2.65,3.67]) bloco(loja,.026,.92,.029,x,2.69,-2.00,'inoxEscuro',ferro);
  bloco(loja,1.23,.28,.05,3.16,2.22,-2.00,'madeiraClara',madeira);
  placa(loja,1.14,.22,3.16,2.22,-1.969,'PAGAMENTO');
  placa(loja,.76,.17,4.18,.84,-1.332,'AUTOATENDIMENTO');
  const vitrine = grupo('Vitrine climatizada');
  bloco(vitrine,1.94,.91,.62,-2.4,.56,-4.94,'pintura',ferro);
  vidro(vitrine,1.89,.65,-2.40,.72,-4.61);
  for (const y of [.45,.73,1.01]) bloco(vitrine,1.82,.048,.54,-2.4,y,-4.92,'pintura',0x9cbca5);
  placa(vitrine,1.65,.23,-2.4,1.22,-4.59,'VITRINE CLIMATIZADA');
  loja.add(vitrine);

  acabamentoEscada(g,ESCADA,PROFUNDIDADE,{ add,bloco });
  bloco(loja,.05,.075,5.63,ESCADA.minX,1.02,(ESCADA.inicio+ESCADA.fim)/2,'madeira',madeira);
  for (const z of [3.65,2.20,.80,-.52,-1.87]) bloco(loja,.064,1,.064,ESCADA.minX,.50,z,'pintura',ferro);
  bloco(loja,1.77,1.03,.08,5.14,.51,-1.92,'pintura',ferro);

  bloco(porao,12.25,.15,10.26,0,-.076,-.44,'cimento',0xa58a6c);
  const paredesAdega = [
    ...[-6,6].map(x => bloco(porao,.18,2.74,10.27,x,1.36,-.44,'cimento',0xb49678)),
    ...[-5.55,4.68].map(z => bloco(porao,12.0,2.74,.17,0,1.36,z,'cimento',0xb49678)),
    bloco(porao,10.3,2.72,.13,-.91,1.36,1.28,'cimento',0xb49678),
  ];
  const equipamentosAdega = acabamentoAdega(porao,{ add,bloco,placa,paredes:paredesAdega,medir:() => condicoesAdega(s) });
  const adegas = [estante(porao,-3.52,-.75,Math.PI,3.44,madeira), estante(porao,-3.52,-4.83,0,3.44,madeira)];
  placa(porao,2.62,.35,-3.52,1.97,-1.06,'GARRAFAS COMUNS',null,Math.PI);
  placa(porao,2.62,.35,-3.52,1.97,-4.51,'GARRAFAS ENVELHECIDAS');
  placa(porao,2.06,.35,1.5,2.03,-5.34,'BARRIS EM MATURAÇÃO');
  bloco(porao,.044,.29,.93,5.875,1.71,-1.76,'madeiraClara',madeira);
  placa(porao,.85,.22,5.847,1.71,-1.76,'SAÍDA ↑',null,-Math.PI/2);

  const barris = [];
  for (const y of [.022,.85]) bloco(porao,4.02,.08,1.04,1.51,y,-4.78,'madeira',madeira);
  for (const x of [-.50,.86,2.15,3.52]) for (const z of [-5.23,-4.32]) {
    bloco(porao,.09,1.79,.09,x,.895,z,'madeira',0x5f4837);
  }
  for (const x of [.22,1.51,2.80]) for (const y of [.49,1.32]) {
    const tonel = add(porao,grupo('Barril de envelhecimento'),x,y,-4.76);
    const corpo = add(tonel,torno([[0,-.45],[.34,-.45],[.405,-.24],[.427,0],[.405,.24],[.34,.45],[0,.45]],'madeira',0xb38155,14),0,0,0);
    corpo.rotation.x = Math.PI / 2;
    for (const z of [-.30,.30]) add(tonel,cilindro(.395,.395,.045,'inoxEscuro',ferro,14),0,0,z).rotation.x = Math.PI / 2;
    bloco(tonel,.047,.025,.11,0,.414,-.065,'cortica',0x9b724a);
    barris.push({ corpo,selo:bloco(tonel,.14,.092,.018,0,.11,.456,'pintura',0xd5ba73) });
  }
  for (const z of [-3.8,-.25,3.15]) for (const x of [-3.7,2.1]) bloco(loja,1.60,.04,.20,x,3.12,z,'papel',0xffebc2);
  for (const x of [-3.6,1.2]) {
    bloco(porao,.53,.048,.20,x,2.67,-3.20,'papel',0xffd894);
    add(porao,new THREE.PointLight(0xffc886,8,7,1.65),x,2.48,-3.2);
  }

  const garrafas = garrafasMercado(s);
  const volumes = [...prateleiras,...adegas].map((prateleira,i) => garrafas.estante(prateleira,i >= 2));
  const estoquesAmpliacao = ampliacoes.map(({estantes}) => estantes.map(prateleira => garrafas.estante(prateleira)));
  let tempoMercado = 0, abertura = 0, chaveEquipe = '', chaveEstoque, equipes = [];
  let layout, beneficios, caminhos, obstaculos = [], alas = [];
  const mercado = { manual:false, pedido:null };
  const clientes = criarClientesMercado({ s,jogo,cena:g,mercado,rotas:() => caminhos,frasco:lote => garrafas.frasco(lote) });
  const explorador = new ExploracaoLab(app,g,[],{
    local:'mercado', inicio:diretoAdega ? [4.68,-PROFUNDIDADE,-2.25] : [0,0,7.73],
    olharInicial:diretoAdega ? {theta:1.21,phi:1.45} : {theta:0,phi:1.65},
    podeAndar(x,z) {
      const pos = explorador.pos;
      if (x <= -5.81 || x >= 5.85 || z <= -FUNDOS_MERCADO[s.ampliacaoMercado]+.19 || z >= 8.2) return false;
      if (pos.y < -.12 && !naEscada(pos.x,pos.z)) {
        if (x > -.71 && x < 3.73 && z < -4.08 || x < -1.61 && z < -4.36 || x < -1.61 && z > -1.18) return false;
        const bloqueado = z < -5.30 || OBSTACULOS_ADEGA.some((area,i) => s.equipamentos[i === 0 ? 'lavagem' : 'climatizador'] && dentroArea(x,z,area,.12));
        return !bloqueado && z < -.57 && (!naEscada(x,z) || pos.z <= ESCADA.fim);
      }
      if (naEscada(pos.x,pos.z) && pos.y < 0 || naEscada(x,z)) {
        if (naEscada(x,z)) return naEscada(pos.x,pos.z) || pos.z >= ESCADA.inicio || pos.y < -.12;
        return z <= ESCADA.fim || z >= ESCADA.inicio;
      }
      if (z > 4.43 && z < 4.92 && Math.abs(x) >= Math.max(.14, abertura*1.08)) return false;
      return !obstaculos.some(area => dentroArea(x,z,area,.13)) && !alas.some(area => dentroArea(x,z,area,.13)) &&
        !moveis.some(movel => dentroArea(x,z,movel.area,.13));
    },
    piso:(x,z) => piso(x,z,explorador.pos.y), suavizarPiso:true, usar:pos => usar(pos), sair:() => jogo.encerrarVisita(),
  });

  function usar(pos) {
    if (pos.y < -2.4) { jogo.abrir('adega'); return; }
    if (!perto(pos,...BALCAO,1.8)) return;
    if (!mercadoAberto(s)) { jogo.abrir(s.fiscal.suspenso ? 'eventos' : 'compras'); return; }
    if (!mercado.manual) mercado.manual = true;
    else if (mercado.pedido) mercado.concluir();
    jogo.renderVisita();
  }

  function sincronizar() {
    const chave = [s.ampliacaoMercado,...Object.entries(s.decoracoes).map(([id,nivel]) => `${nivel}:${s.posicoesDecoracao[id]}`)].join('|');
    if (chave !== layout) {
      layout = chave;
      atualizarDecoracoes(s);
      beneficios = efeitosDecoracao(s);
      obstaculos = obstaculosDecoracao(s);
      alas = obstaculosAmpliacao(s.ampliacaoMercado);
      paredeFundos.visible = !s.ampliacaoMercado;
      ampliacoes.forEach(({sala,parede},i) => {
        sala.visible = s.ampliacaoMercado > i;
        parede.visible = s.ampliacaoMercado === i+1;
      });
      caminhos = criarCaminhosMercado(obstaculos,s.ampliacaoMercado);
      clientes.reorganizar();
      const { x,y,z } = explorador.pos;
      if (y > -.12 && obstaculos.some(area => dentroArea(x,z,area,.13))) {
        const [livreX,livreZ] = caminhos.origemLivre([x,z]);
        explorador.pos.set(livreX,y,livreZ);
      }
    }
    equipamentosAdega.atualizar(s.equipamentos);
    vitrine.visible = !!s.equipamentos.vitrine;
    caixaLoja.visible = !!s.equipamentos.caixa;
    leitor.visible = s.equipamentos.caixa >= 2;
    tela.visible = s.equipamentos.caixa >= 3;
    const estoque = [s.ampliacaoMercado,...s.garrafas.map(g => `${g.bebida}:${g.barril}:${g.garrafa}:${g.fecho}:${g.rotulo}:${g.qtd}`)].join('|');
    if (estoque !== chaveEstoque) {
      chaveEstoque = estoque;
      const comuns = s.garrafas.filter(g => g.bebida === 'vinho' && g.barril === 'inox');
      const especiais = s.garrafas.filter(g => g.bebida === 'vinho' && g.barril !== 'inox');
      const outros = s.garrafas.filter(g => g.bebida !== 'vinho');
      [comuns,[...outros,...especiais,...comuns],comuns,especiais].forEach((lotes,i) => volumes[i](lotes));
      if (s.ampliacaoMercado >= 1) {
        estoquesAmpliacao[0][0](comuns);
        estoquesAmpliacao[0][1](especiais);
      }
      if (s.ampliacaoMercado >= 2) {
        estoquesAmpliacao[1][0](outros.length ? outros : comuns);
        estoquesAmpliacao[1][1]([...especiais,...outros,...comuns]);
      }
    }
    barris.forEach(({corpo,selo},i) => {
      const lote = s.liberando[i];
      selo.visible = !!lote;
      const cor = lote ? BARRIS_VINHO[lote.barril].cor : 0xb38155;
      corpo.userData.cor = cor;
      corpo.material = material('madeira',undefined,cor);
    });
    const funcionarios = [...s.funcionarios.mercado,...s.funcionarios.adega];
    const chaveFuncionarios = `${s.equipe.mercado}|${funcionarios.map(p => `${p.semente}:${p.treino}`).join(',')}`;
    if (chaveEquipe === chaveFuncionarios) return;
    chaveEquipe = chaveFuncionarios;
    equipes.forEach(equipe => equipe.dispose());
    equipes = ['mercado','adega'].map(id => equipe3D(id,s.funcionarios[id]));
    g.add(...equipes.map(equipe => equipe.raiz));
  }

  mercado.concluir = clientes.concluir;
  mercado.emAtendimento = () => !mercado.manual && clientes.emAtendimento();
  mercado.liberarBalcao = () => { mercado.manual = false; mercado.pedido = null; jogo.renderVisita(); };
  mercado.usar = () => usar(explorador.pos);
  mercado.proximoBalcao = () => explorador.pos.y > -.12 && perto(explorador.pos,...BALCAO,1.8);
  mercado.naAdega = () => explorador.pos.y < -2.4 && !naEscada(explorador.pos.x,explorador.pos.z);
  mercado.sincronizar = sincronizar;
  sincronizar();

  return {
    grupo:g, maquinas:[], pontos:[], explorador, mercado,
    tick(anim) {
      const { dt } = anim;
      if (!explorador.emCena() || mercado.manual && (!document.getElementById('modal').hidden || document.getElementById('menuPrincipal').open)) return;
      tempoMercado += dt;
      const { x,y } = explorador.pos;
      porao.visible = y < -.02 || x > ESCADA.minX-.7;
      equipamentosAdega.animar(dt,s.equipamentos,y < -.70);
      const portaAberta = [explorador.pos,...clientes.pessoas.map(c => c.npc.raiz.position)].some(pos => pos.y > -.12 && perto(pos,0,ENTRADA,2.1));
      abertura = THREE.MathUtils.damp(abertura,Number(portaAberta),7,dt);
      portas.forEach((folha,i) => { folha.position.x = (i*2-1)*(.62 + abertura*1.33); });
      if (mercado.manual && (!mercado.proximoBalcao() || !mercadoAberto(s))) mercado.liberarBalcao();
      clientes.atualizar({ ...anim,t:tempoMercado },beneficios,explorador);
      equipes[0].animar(anim,pessoa => jogo.atividadeEquipe(s,'mercado',pessoa));
      if (porao.visible) equipes[1].animar(anim,pessoa => jogo.atividadeEquipe(s,'adega',pessoa));
      const area = mercado.naAdega() ? 'adega' : mercado.proximoBalcao() ? 'balcao' : '';
      if (mercado.area !== area) { mercado.area = area; jogo.renderVisita(); }
    },
    dispose() {
      explorador.descartar();
      equipes.forEach(equipe => equipe.dispose());
      clientes.dispose();
      matVidro.dispose();
      garrafas.dispose();
      const materiaisLocais = new Set();
      g.traverse(obj => {
        if (obj.isInstancedMesh) obj.dispose();
        else if (obj.material?.map && !obj.userData.matKey) materiaisLocais.add(obj.material);
      });
      for (const mat of materiaisLocais) { mat.map.dispose(); mat.dispose(); }
    },
  };
}
