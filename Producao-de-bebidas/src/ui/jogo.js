import { movimentoReduzido } from '../render/movimento.js';
import {custoOperacionalSetor} from '../sim/verba_setores.js';
import { mudouHudVisita } from './hud_visita_cache.js';
import { h, limpar, toast } from './dom.js';
import { montarEmbalagensLoja } from './jogo_embalagens.js';
import { painelVinho } from './degustacao.js';
import { listarSafras, editarPerfilSafra } from '../sim/safras_programadas.js';
import { aplicarMiniaturasMenu } from './jogo_miniaturas_menu.js';
import { painelVerbas } from './jogo_verbas.js';
import { painelHigiene, ultimaVistoriaHigiene } from './jogo_higiene.js';
import { resumoHigiene } from '../sim/higiene_setores.js';
import { graficoGestao } from './jogo_gestao_rapida.js';
import { montarBuscaGerenciar } from './jogo_navegacao.js';
import { MENU_JOGO,capituloDa,montarTrilho,nomeDaAba,paginaCapitulo,paginaControles,paginaDoCapitulo } from './jogo_menu.js';
import { painelMapa } from './jogo_mapa.js';
import { cartela,corte,montarHud,NESTE_LUGAR } from './jogo_hud.js';
import { iconeTempo } from './jogo_tempo_visual.js';
import { climaDaFazenda } from '../sim/agro_vinicola.js';
import { painelFabrica,painelPraca,produtoDaEstacao } from './jogo_fermentados.js';
import { painelFarmacia } from './jogo_farmacia.js';
import {painelConcursos} from './jogo_concursos.js';
import {agendaConcursos} from '../sim/concursos.js';
import {DURACOES_DIA_MIN,duracaoDiaVinicola,configurarDuracaoDia,avancarVinicolaTempoReal,diariaFuncionario} from '../sim/vinicola.js';
import {painelSafras} from './jogo_safras.js';
import {painelInfraestrutura} from './jogo_infraestrutura.js';
import {alertasDeMosto} from './jogo_ajustes_lote.js';
import {painelSalao} from './jogo_salao.js';
import {atualizarSalaoFestas} from '../sim/salao_festas.js';
import {painelAgro} from './jogo_agro.js';
import {painelEventosGestao} from './jogo_eventos.js';
import {dispensarEventoGestao,eventoGestaoPendente} from '../sim/eventos_gestao.js';
import { painelCampanhas } from './jogo_campanhas.js';
import { painelEstruturaLoja } from './jogo_painel_loja.js';
import { estoqueLoja } from '../sim/progressao_loja.js';
import { PRODUTOS_FERMENTADOS,ultimaVendaPraca } from '../sim/fermentados.js';
import { configurarFuncionarioFabrica } from '../sim/equipe_setores_novos.js';
import { painelExpansaoPlantacao } from './jogo_plantacao.js';
import { previa3D } from './previa_3d.js';
import { miniaturaCompra,miniaturaFuncionario,miniaturasCompras } from './miniaturas_compras.js';
import { icone } from './icones.js';
import { EPIS,escalaAlturaPersonagem,normalizarPersonagem,OPCOES_PERSONAGEM } from '../sim/personagem.js';
import { controlesPrimeiraPessoa } from './controle_primeira_pessoa.js';
import { passoInicial } from './guia_jogo.js';
import { marcarPasso } from './tutorial.js';
import { chaveGarrafas, MODULOS_ADEGA, ocupacaoAdega, POSICOES_ADEGA } from '../sim/adega.js';
import { BARRIS_VINHO, GARRAFAS_VINHO } from '../sim/vinho_perfis.js';
import { AMPLIACOES_MERCADO, BEBIDAS, BEBIDAS_ATACADO, CAIXA_INICIAL, DECORACOES, efeitosDecoracao, EQUIPAMENTOS, GARRAFAS_INICIAIS,
  precoDecoracao, precoEquipamento, SUPRIMENTOS } from '../sim/catalogo_jogo.js';
import { POSICOES_MERCADO, posicaoDecoracao } from '../sim/layout_mercado.js';
import { SETORES_MAPA, TIPOS_CARGA } from '../sim/mapa_vinicola.js';
import {painelGraficos} from './jogo_graficos.js';
import { aceitaMadeira, BASES_MISTA, CULTURAS, LEVEDURAS, METODOS_CAFE, tituloReceita, usaCultura, UVAS } from '../sim/receitas_jogo.js';
import { atividadeFuncionario, ampliarMercado, capacidadeMistura, comprarBebidaAtacado, comprarDecoracao, comprarEquipamento, comprarInsumo, comprarMaterial, configurarReceita, condicoesAdega, contratar, cotarMercado, dispensar,
  ESTILOS_VINICOLA, gravarVinicola, lerVinicola, mercadoAberto, moverDecoracao, novaVinicola, opinarDemora, opinarEstoque, passarDia,
  instalarModuloAdega, MAX_TREINAMENTO, moverModuloAdega, pedirReinspecao, precoTreinamento, progressoValido, receitaAtiva,
  prepararAmostrasMesa, retirarAmostrasMesa, horaSolar, HORA_ABERTURA, SETORES, trabalhar, transferirSafra, treinar, vender } from '../sim/vinicola.js';

let criarExplorador; // corpo 3D do personagem: chega com a página dele
let painelBiblioteca; // os textos do acervo também
const dinheiro = new Intl.NumberFormat('pt-BR', { style:'currency', currency:'BRL', maximumFractionDigits:2 });
const decimal = new Intl.NumberFormat('pt-BR', { maximumFractionDigits:1 });
const dataSave = new Intl.DateTimeFormat('pt-BR',{dateStyle:'short',timeStyle:'short'});
const L = lotes => `${decimal.format(lotes.reduce((s,l) => s + l.litros, 0))} L`;
const CAMPOS_VISITA = ['lotes','estados','amostras','ensaios','decisoes','log','tSim','acel','processoAtivo','rota','rotaMod',
  'etapaIdx','lote','modo','local','localAnterior','desafio','estacao','estacaoFabrica','camFabrica'];
const ICONES = { estufa:'grape',pavilhao:'flag',salao:'flag',farmacia:'flask',fabrica:'factory',praca:'market',mercado:'market',adega:'barrel',campo:'grape',cantina:'factory',lab:'flask' };
const ABAS_COMPRAS = { equipamentos:'Equipamentos', insumos:'Insumos', atacado:'Atacado', decoracao:'Decoração',infraestrutura:'Instalações' };
/** Conteúdo de cada página. Quem monta o próprio bloco não devolve nada. */
const PAGINAS = {
  gestao:(j,s)=>j.hoje(s), relatorios:(j,s)=>j.relatorios(s), eventos:(j,s)=>j.eventos(s), concursos:(j,s)=>painelConcursos(j,s), salao:(j,s)=>painelSalao(j,s),
  safras:(j,s)=>painelSafras(j,s), receitas:(j,s)=>j.receitas(s), plantacao:(j,s)=>painelExpansaoPlantacao(j,s,'campo'), adega:(j,s)=>j.adega(s), fermentados:(j,s)=>painelFabrica(j,s),
  vinho:(j,s)=>j.configurarVinho(s), agro:(j,s)=>painelAgro(j,s),
  mercado:(j,s)=>j.mercado(s), estrutura:(j,s)=>h('div',{class:'jogo-pilha'},painelEstruturaLoja(j,s),j.ampliacao(s)), campanhas:(j,s)=>painelCampanhas(j,s), praca:(j,s)=>painelPraca(j,s),
  degustacao:(j,s)=>j.degustacao(s), embalagens:(j,s)=>j.carregarEmbalagens(s), terminal:(j,s)=>j.terminal(s),
  compras:(j,s)=>j.compras(s), equipe:(j,s)=>j.equipe(s), higiene:(j,s)=>painelHigiene(j,s), verbas:(j,s)=>painelVerbas(j,s),
  mapa:(j,s)=>painelMapa(j,s), farmacia:(j,s)=>painelFarmacia(j,s), biblioteca:j=>j.carregarBiblioteca(),
  saves:j=>j.partidas(), personagem:j=>j.personagem(), ritmo:(j,s)=>j.ritmoDia(s), graficos:j=>painelGraficos(j.app.motor), controles:()=>paginaControles(),
};
const EDITOR_PERSONAGEM = {
  'Rosto': { rosto:'Formato do rosto', olhos:'Formato dos olhos', iris:'Cor dos olhos', pele:'Tom de pele',
    sobrancelha:'Formato das sobrancelhas', nariz:'Formato do nariz', boca:'Expressão da boca', labios:'Formato dos lábios', marcas:'Marcas faciais' },
  'Cabelo e barba': { cabeloEstilo:'Penteado', cabelo:'Cor do cabelo e da barba', barba:'Estilo da barba' },
  'Corpo e idade': { silhueta:'Tipo de corpo', altura:'Altura', idade:'Faixa etária' },
  'Roupas': { roupa:'Traje', uniforme:'Cor do traje', detalheRoupa:'Cor dos detalhes',
    calca:'Cor da calça', calcado:'Calçado', corCalcado:'Cor do calçado' },
  'Acessórios': { acessorio:'Acessório facial', brincos:'Brincos', chapeu:'Chapéu ou boné', mochila:'Mochila' },
};
const VISTAS_PERSONAGEM = {
  rosto:{ alvo:1.77,distancia:1.59,elevacao:.023 },
  corpo:{ alvo:1.04,distancia:4.05,elevacao:.095 },
};
const reais = n => dinheiro.format(n);
const bt = (texto, onclick, { tipo = '', disabled = false, ...attrs } = {}) => h('button', { class:`bt ${tipo}`, type:'button', disabled, onclick, ...attrs }, texto);
const dado = (rotulo, valor, detalhe) => h('div',{class:'jogo-dado'}, h('span',{},rotulo),h('strong',{},valor),detalhe && h('small',{},detalhe));
const notaLoja = (reputacao,rotulo='Avaliação') => {
  const nota = Math.max(0,Math.min(5,(Number(reputacao)||0)/20));
  const visual=h('span',{class:'jogo-estrelas','aria-hidden':'true'},
    ...Array.from({length:5},(_,i)=>h('span',{class:'jogo-estrela',style:{'--cheia':(Math.max(0,Math.min(1,nota-i))*100)+'%'}},
      h('span',{class:'jogo-estrela-vazia'},'★'),h('span',{class:'jogo-estrela-cheia'},'★'))));
  return h('div',{class:'jogo-dado jogo-nota'},h('span',{},rotulo),visual,h('strong',{},decimal.format(nota)+' de 5'));
};
const valorMovimento = (v,tipo) => h('span',{class:'jogo-dinheiro '+(v===0?'':tipo==='ganho'?'jogo-ganho':'jogo-gasto')},
  v>0&&tipo==='ganho'?'+ '+reais(v):v>0&&tipo==='gasto'?'− '+reais(v):reais(v));
const section = (titulo,...conteudo) => h('section',{class:'jogo-card'},titulo && h('h3',{},titulo),...conteudo);
const texto = (valor) => h('p',{class:'jogo-texto'},valor);
const rotuloIcone=(nome,id,tam=16)=>[icone(id,tam),h('span',{},nome)];

export class Jogo {
  constructor(app, ui) {
    this.app = app;
    this.ui = ui;
    this.dados = lerVinicola();
    this.dados.personagem = normalizarPersonagem(this.dados.personagem);
    this.tab = 'saves';
    this.modos = { corrida:false,nado:'' };
    this.ativo = false;
    this.atualizarEm = null;
    this.ultimoSaveTempo = 0;
    this.modalJogo = document.getElementById('modal');
    this.menuPrincipal = document.getElementById('menuPrincipal');
    app.motor.pausaPorMenu = () => this.menuAberto;
    this.hud = montarHud(this,{dinheiro:reais});
    this.dicaControles = h('span',{class:'walk-instrucao walk-dica',hidden:true},'WASD anda · arraste para olhar · E interage · Esc abre o menu');
    this.controlesMercado = h('div',{class:'walk-controls',hidden:true},this.dicaControles,
      controlesPrimeiraPessoa(() => app.local === 'mercado' ? app.estacao.explorador : null,undefined,{corrida:true}));
    document.getElementById('cena').append(this.hud.raiz,this.controlesMercado);
    app.on((tipo) => { if (['local','etapa','reset','concluida'].includes(tipo)) this.renderVisita(); });
    const salvarTempo = () => { if (this.ativo && this.dados.atual) gravarVinicola(this.dados); };
    document.addEventListener('visibilitychange',() => {
      this.atualizarEm = null;
      if (document.hidden) salvarTempo();
    });
    window.addEventListener('pagehide',salvarTempo);
  }

  atualizarNadoHud(modo) {
    this.modos.nado = modo;
    this.hud.modo(this.modos);
  }

  atualizarCorridaHud(ativa) {
    this.modos.corrida = !!ativa;
    this.hud.modo(this.modos);
  }

  persistir(dados = this.dados, opcoes) {
    const gravou = gravarVinicola(dados,undefined,opcoes);
    if (!gravou) toast('O navegador não conseguiu gravar o progresso local.');
    return gravou;
  }

  get menuAberto() {
    return this.ativo && (!this.modalJogo.hidden || this.menuPrincipal.open);
  }

  ajustarPersonagem(mudancas) {
    this.dados.personagem = normalizarPersonagem({ ...this.dados.personagem, ...mudancas });
    this.persistir();
    if (this.previaPersonagem) {
      this.previaPersonagem.rig.aplicar(this.dados.personagem);
      this.previaPersonagem.vista.desenhar();
    }
  }

  abrir(tab = 'gestao') {
    const s = this.dados.atual;
    this.ativo = true;
    // Quem ainda não tem partida vai direto criar a primeira.
    if (tab === 'saves' && !s && !this.temPartidas) { tab = 'novo'; this.slotNovo = 0; }
    this.tab = tab;
    const caixa = this.ui.modal(s ? s.nome : 'Sua vinícola',false,'',() => this.fecharGestao());
    caixa.classList.add('cine',s ? 'cine-jogo' : 'cine-entrada');
    caixa.parentElement.classList.add('modal-cine');
    const topo = caixa.querySelector('.modal-topo'), fechar = topo.querySelector('button');
    topo.classList.add('cine-topo');
    fechar.className = 'bt cine-fechar';
    fechar.setAttribute('aria-label',s ? 'Voltar ao jogo' : 'Voltar ao início');
    fechar.replaceChildren(...s ? [h('span',{},'Voltar ao jogo'),h('kbd',{},'Esc')] : [icone('chevLeft',15),h('span',{},'Início')]);
    this.dadosTopo = s && h('p',{class:'cine-dados'});
    if (s) fechar.before(this.dadosTopo);
    this.trilho = s ? montarTrilho(this) : null;
    this.corpo = h('div',{class:'jogo'});
    this.conteudo = h('div',{class:'cine-conteudo'},this.corpo);
    this.conteudo.addEventListener('keydown',e => {
      if (e.key !== '/' || !s || e.target.closest('input,select,textarea')) return;
      e.preventDefault();
      this.irTab('buscar');
    });
    caixa.append(...[this.trilho?.el,this.conteudo].filter(Boolean));
    this.abaDesenhada = null;
    this.render();
  }

  /** Esc durante a visita: o menu abre sobre a cena, e a visita continua onde estava. */
  abrirMenu() { this.abrir('gestao'); }

  /** Atalhos de teclado da visita; andar, usar e câmera ficam no explorador. */
  atalho(e) {
    if (this.menuAberto || this.editor3D || this.transicaoDia || this.entrando) return;
    const tecla = e.key.toLowerCase();
    if (tecla === 'm') this.abrir('mapa');
    else if (tecla === '/') this.abrir('buscar');
    else if (tecla === '?') this.abrir('controles');
    else if (tecla === 'h') { if (document.body.classList.toggle('sem-hud')) toast('Interface escondida. Pressione H para mostrar de novo.'); }
    else return;
    e.preventDefault();
    if (this.tab === 'buscar' && this.menuAberto) this.focar('nav-buscar');
  }

  get temPartidas() { return this.dados.slots.some(Boolean) || !!this.dados.legado; }

  /** Partida salva mais recente, para o botão Continuar da abertura. */
  ultimaPartida() {
    return this.dados.slots.map((slot,indice) => slot && {...slot,indice}).filter(Boolean)
      .sort((a,b) => (Date.parse(b.data) || 0)-(Date.parse(a.data) || 0))[0] ?? null;
  }

  continuar() {
    if (this.app.local === 'mercado' || this.campusPausado) this.app.motor.renderer.domElement.focus({preventScroll:true});
    else this.visitar('mercado');
  }

  sairParaInicio() {
    this.ui.fecharModal(true);
    this.sairModo();
    this.ui.abrirMenuPrincipal();
  }

  fecharGestao() {
    this.miniaturas?.limpar();
    const evento=this.eventoPausado;
    this.eventoPausado=null;
    if(evento&&evento===this.dados.atual&&dispensarEventoGestao(evento)){this.persistir();this.renderVisita();}
    if (!this.dados.atual) {
      this.ativo = false;
      this.ui.abrirMenuPrincipal();
      return;
    }
    if (this.origem) {
      this.app.motor.renderer.domElement.focus({ preventScroll:true });
      return;
    }
    this.visitar('mercado');
  }

  sairModo() {
    if (!this.ativo) return;
    this.miniaturas?.descartar();
    this.sairOrganizacao();
    this.app.motor.pausaCena = false;
    this.relatorioFechamento = null;
    document.body.classList.remove('sem-hud');
    if (this.dados.atual) this.persistir();
    this.ativo = false;
    this.atualizarEm = null;
    this.encerrarVisita(false);
    this.dados.atual = this.dados.slotAtual = null;
  }

  irTab(tab, foco) {
    if (tab === 'biblioteca'){this.fonteBiblioteca='computador';this.livroBiblioteca=null;}
    if (tab === 'organizar') { this.abrirOrganizacao(); return; }
    if (tab === 'equipe' && foco?.startsWith('contratar-')) this.filtroEquipe = foco.slice('contratar-'.length);
    this.tab = tab;
    this.render();
    if(!this.focar(foco ?? `nav-${tab}`)) this.focar(`nav-${tab}`);
  }

  irResultadoGestao(id,destino) {
    if(destino?.acao==='compras'){
      this.abrirCompras(destino.categoria,destino.setor??'todos',destino.foco);
      return;
    }
    if(id==='equipe'&&destino?.setor)this.filtroEquipe=destino.setor;
    if(id==='fermentados'&&destino?.painel)this.filtroFermentados=destino.painel;
    if(id==='farmacia'&&destino?.painel)this.abaFarmacia=destino.painel;
    if(id==='higiene'&&destino?.foco?.startsWith('higiene-robo-')){
      this.irTab('higiene',destino.foco);
      if(!this.focar(destino.foco))this.focar('higiene-robos');
      return;
    }
    this.irTab(id,destino?.foco);
  }

  focar(id,{preventScroll=false}={}) {
    const alvo = this.corpo?.querySelector(`[data-jogo-foco="${id}"]`);
    if (!alvo || alvo.disabled) return false;
    // O destino pode estar dentro de uma seção recolhida.
    for (let d = alvo.parentElement?.closest('details'); d; d = d.parentElement?.closest('details')) d.open = true;
    alvo.focus({preventScroll});
    return true;
  }

  abrirFabrica({maquina,canteiro}={}) {
    if (canteiro) { this.canteiroFermentado = canteiro; this.filtroFermentados = 'insumos'; }
    else if (maquina) {
      this.produtoFermentado = produtoDaEstacao(maquina,this.produtoFermentado);
      this.filtroFermentados = this.dados.atual.fermentados.maquinas[maquina] ? 'lotes' : 'maquinas';
    }
    this.abrir('fermentados');
    if (canteiro && !this.focar('colher-'+canteiro) && !this.focar('horta-cultura')) this.focar('canteiro-'+canteiro);
    if (maquina && this.filtroFermentados === 'maquinas') this.focar('maquina-'+maquina);
  }

  abrirCompras(categoria = 'equipamentos', setor = 'todos', item, naCena = false) {
    this.categoriaCompras = categoria;
    this.filtroCompras = setor;
    if (naCena) this.abrir('compras');
    else this.irTab('compras',item);
    if (naCena && item) this.focar(item);
  }

  acao(fn, falha, origem) {
    const s = this.dados.atual;
    const anterior = s?.tutorial === 'ativo' && passoInicial(s);
    const botao = origem ?? document.activeElement, foco = botao?.dataset?.jogoFoco;
    const altura = foco && this.corpo?.contains(botao) ? botao.getBoundingClientRect().top : null;
    if (fn() === false) { toast(falha || 'A ação não está disponível.'); return; }
    const gravou = this.persistir();
    this.renderVisita();
    this.render();
    if (!this.corpo?.isConnected) return gravou;
    if (anterior && anterior !== passoInicial(s)) { this.focar('tutorial'); return gravou; }
    // O botão usado continua no mesmo ponto da tela, mesmo que algo acima dele mude de altura.
    const novo = foco && this.corpo.querySelector(`[data-jogo-foco="${foco}"]`);
    if (novo && altura != null) this.conteudo.scrollTop += novo.getBoundingClientRect().top-altura;
    if (foco && !this.corpo.contains(document.activeElement) && !this.focar(foco,{preventScroll:true})) this.focar(`nav-${this.tab}`,{preventScroll:true});
    return gravou;
  }

  vendasNoLocal() {
    return this.app.local === 'mercado';
  }

  pracaComVisitantes() {
    // Enquanto o campus está em execução, só o caixa dos NPCs vende na Praça.
    return this.app.local === 'mercado' && !!this.app.estacao?.mercado;
  }

  avancarDia(s) {
    if (s.fechamentoPendente || this.transicaoDia) return;
    if(s.salaoFestas?.ativo){this.irTab('salao');toast('A festa precisa terminar para avançar o expediente.');return;}
    if(s.concursos?.ativo){this.irTab('concursos');toast('Conclua ou encerre o concurso para avançar o dia.');return;}
    if(this.mostrarEventoPausado(s)) return;
    // No salto de um dia os clientes 3D ficam parados: as vendas são simuladas, com a equipe que houver no balcão.
    // Antes, pular o dia a partir do campus não vendia nada e ainda cobrava as diárias.
    if (passarDia(s,{vendasNoLocal:false,pararNoFechamento:true,pausarEmEvento:true})) this.persistir();
    if(!this.mostrarEventoPausado(s))this.mostrarFechamento();
  }

  mostrarEventoPausado(s) {
    if(!eventoGestaoPendente(s))return false;
    this.atualizarEm=null;
    if(this.eventoPausado===s&&!this.modalJogo.hidden)return true;
    this.eventoPausado=s;
    this.app.estacao?.explorador?.limparMovimento?.();
    this.abrir('eventos');
    this.focar('andamento-gestao');
    return true;
  }

  encerrarPausaEvento() {
    if(!this.eventoPausado)return false;
    this.eventoPausado=null;
    this.atualizarEm=null;
    this.ui.fecharModal();
    return true;
  }

  render() {
    if (!this.corpo?.isConnected) return;
    const s = this.dados.atual, mesma = this.abaDesenhada === this.tab;
    const rolagem = mesma ? this.conteudo.scrollTop : 0;
    const abertos = mesma ? [...this.corpo.querySelectorAll('details[open][data-manter]')].map(d => d.dataset.manter) : [];
    this.abaDesenhada = this.tab;
    this.miniaturas?.limpar();
    this.dadosTopo?.replaceChildren(...[iconeTempo(climaDaFazenda(s),{compacto:true}),this.relogioJogo(),h('strong',{},reais(s.caixa))].filter(Boolean));
    this.trilho?.atualizar(this.tab);
    this.desenharPagina(s);
    for (const id of abertos) this.corpo.querySelector(`details[data-manter="${id}"]`)?.setAttribute('open','');
    aplicarMiniaturasMenu(this.corpo,{renderizar:false});
    if (this.corpo.querySelector('[data-miniatura-compra]')) {
      this.miniaturas ??= miniaturasCompras();
      this.miniaturas.observar(this.corpo);
    }
    if (s?.tutorial === 'ativo') marcarPasso(this.alvoGuia(s));
    this.conteudo.scrollTop = rolagem;
  }

  desenharPagina(s) {
    const {tab} = this, corpo = limpar(this.corpo);
    if (tab === 'novo') { corpo.append(this.inicio(this.slotNovo)); return; }
    const grupo = capituloDa(tab), raiz = !grupo || tab === paginaDoCapitulo(grupo);
    const voltar = !raiz && (s ? [grupo.nome,paginaDoCapitulo(grupo)] : tab !== 'saves' && ['Partidas','saves']);
    corpo.append(h('header',{class:'cine-pagina'},
      voltar && h('button',{type:'button',class:'cine-voltar',onclick:() => this.irTab(voltar[1],`abrir-${tab}`)},icone('chevLeft',15),voltar[0]),
      h('h3',{tabindex:-1,'data-jogo-foco':tab === 'buscar' ? null : `nav-${tab}`},tab === 'buscar' ? 'Buscar' : !s && tab === 'saves' ? 'Escolha uma partida' : nomeDaAba(tab)),
      s && tab === 'gestao' && bt([icone('fastForward',15),'Avançar 1 dia'],() => this.avancarDia(s),{'data-jogo-foco':'avancar-dia'})));
    if (s?.tutorial === 'ativo' && !['gestao','buscar'].includes(tab) && grupo?.id !== 'opcoes') corpo.append(this.faixaGuia(s));
    if (tab === 'buscar') {
      corpo.append(montarBuscaGerenciar(MENU_JOGO,(id,destino) => this.irResultadoGestao(id,destino)));
      return;
    }
    if (tab.startsWith('capitulo-')) { corpo.append(paginaCapitulo(this,s,grupo)); return; }
    const pagina = PAGINAS[!s && !['personagem','graficos'].includes(tab) ? 'saves' : tab](this,s);
    if (pagina) corpo.append(pagina);
  }

  ritmoDia(s) {
    const atual=duracaoDiaVinicola(s), desejado=s.duracaoDiaPendente??atual;
    const seletor=h('select',{id:'duracao-dia',name:'duracao-dia','data-jogo-foco':'duracao-dia',
      onchange:e=>this.acao(()=>configurarDuracaoDia(s,Number(e.target.value)),'Não foi possível alterar o horário.')},
      ...DURACOES_DIA_MIN.map(n=>h('option',{value:n,selected:n===desejado},n+' minutos')));
    return section('Horário da loja',
      h('div',{class:'jogo-indicadores'},dado('Abertura','08:00'),dado('Fechamento','22:00'),dado('Dia atual',atual+' min')),
      h('div',{class:'jogo-form'},h('label',{for:'duracao-dia'},'Duração do dia em tempo real',seletor)),
      texto(s.duracaoDiaPendente ? `O dia muda para ${s.duracaoDiaPendente} min na próxima abertura.` : 'Se o expediente já começou, o novo tempo vale na próxima abertura.'),
      texto('Um expediente mais longo aumenta a procura, as oportunidades de produção e o custo das diárias. Preços unitários, inscrições e compras únicas não mudam.'));
  }

  abrirFarmacia(equipamento='catalogo') {
    this.abaFarmacia=equipamento==='caixa'?'balcao':'acervo';
    this.abrir('farmacia');
    this.focar(this.abaFarmacia==='balcao'?'farmacia-leitor-item':'acervo-farmacia');
  }
  abrirBiblioteca(prateleira='computador',livro=null) {
    this.fonteBiblioteca=prateleira;
    this.livroBiblioteca=livro;
    this.abrir('biblioteca');
  }
  carregarEmbalagens(s) {
    const bloco=h('div',{class:'jogo-pilha'});
    this.corpo.append(bloco);
    montarEmbalagensLoja(bloco,s,()=>this.persistir());
  }
  carregarBiblioteca(){
    const prateleira=this.fonteBiblioteca??'computador', artigoId=this.livroBiblioteca;
    const noPredio=this.app.local==='mercado'&&this.app.estacao?.mercado?.setor()==='biblioteca';
    const holder=h('div',{class:'jogo-pilha'});
    if(!noPredio&&this.dados.atual)holder.append(h('div',{class:'jogo-acoes'},
      bt([icone('compass',15),'Visitar biblioteca 3D'],()=>this.visitar('biblioteca'),{tipo:'mini','data-jogo-foco':'ir-biblioteca'})));
    this.corpo.append(holder);
    if(painelBiblioteca){holder.append(painelBiblioteca(this,prateleira,{artigoId}));return;}
    const espera=h('p',{class:'jogo-texto',role:'status'},'Abrindo o acervo…');
    holder.append(espera);
    import('./jogo_biblioteca.js').then(m=>{
      painelBiblioteca=m.painelBiblioteca;
      if(holder.isConnected)espera.replaceWith(painelBiblioteca(this,prateleira,{artigoId}));
    }).catch(erro=>{console.error(erro);espera.textContent='O acervo não carregou. Feche e abra a biblioteca de novo.';});
  }

  async abrirOrganizacao(area = 'mercado') {
    if (this.entrando || this.editor3D || this.transicaoDia || this.dados.atual?.fechamentoPendente) return;
    const {motor} = this.app;
    const modulo = import('./organizador_3d.js');
    if (!this.app.estacao?.mercado) await this.visitar(area);
    const {montarOrganizador3D} = await modulo;
    const estacao = this.app.estacao;
    if (!estacao?.mercado || !this.ativo || this.editor3D || this.dados.atual?.fechamentoPendente) return;
    this.ui.fecharModal(true);
    this.ui.abaMovel('cena');
    this.atualizarEm = null;
    estacao.explorador.limparMovimento();
    motor.limparHover();
    this.hud.raiz.hidden = this.controlesMercado.hidden = true;
    document.body.classList.add('editando-vinicola');
    const rodape = document.querySelector('footer');
    if (rodape) rodape.inert = true;
    this.editor3D = motor.editorCena = montarOrganizador3D({motor,estacao,area,
      aoSalvar:() => { this.persistir(); },
      aoSair:() => this.sairOrganizacao(),
    });
  }

  sairOrganizacao() {
    if (!this.editor3D) return;
    const {motor,estacao} = this.app;
    this.editor3D.desmontar();
    motor.editorCena = this.editor3D = null;
    document.body.classList.remove('editando-vinicola');
    const rodape = document.querySelector('footer');
    if (rodape) rodape.inert = false;
    this.atualizarEm = null;
    estacao?.mercado?.sincronizar();
    this.renderVisita();
    motor.renderer.domElement.focus({preventScroll:true});
  }

  relogioJogo() {
    return h('span',{'data-relogio-jogo':true},this.horaJogo());
  }

  horaJogo() {
    const s = this.dados.atual;
    const minutos = Math.floor(horaSolar(s,!!s.fechamentoPendente)*60);
    const hora = String(Math.floor(minutos/60)).padStart(2,'0');
    return `Dia ${s.fechamentoPendente ?? s.dia} · ${hora}:${String(minutos%60).padStart(2,'0')}`;
  }

  atividadeEquipe(s,setor,pessoa) {
    return atividadeFuncionario(s,setor,pessoa,{vendasNoLocal:this.vendasNoLocal(),
      atendendo:this.app.estacao?.mercado?.emAtendimento?.()});
  }

  linhaAtividade(s,setor,pessoa) {
    const atual = this.atividadeEquipe(s,setor,pessoa);
    const rotulo = h('span',{class:'jogo-status-trabalho'},atual.texto);
    const barra = h('progress',{max:1,value:atual.progresso,hidden:atual.fase !== 'trabalho' || atual.acao === 'atender','aria-label':`Progresso de ${pessoa.nome}`});
    return h('div',{class:'jogo-atividade-equipe','data-fase':atual.fase},rotulo,barra);
  }

  atualizarRelogio() {
    const s = this.dados.atual;
    if (!this.ativo || !s || document.hidden) return;
    if (this.editor3D || this.transicaoDia || s.fechamentoPendente) {
      this.atualizarEm = null;
      if (s.fechamentoPendente && !this.transicaoDia) this.mostrarFechamento();
      return;
    }
    if (this.menuAberto) {
      this.atualizarEm = null;
      return;
    }
    if(this.mostrarEventoPausado(s)||s.concursos?.ativo){this.atualizarEm=null;return;}
    const agora = performance.now();
    this.atualizarEm ??= agora;
    const delta = (agora-this.atualizarEm)/1000;
    if (delta < .25) return;
    this.atualizarEm = agora;
    if(s.salaoFestas?.ativo){
      const acabou=atualizarSalaoFestas(s,Math.min(delta,2));
      if(acabou||agora-this.ultimoSaveTempo>=5000){
        this.ultimoSaveTempo=agora;gravarVinicola(this.dados);
      }
      if(acabou){this.renderVisita();toast('Festa concluída. Pagamento recebido; o expediente voltou.');return;}
      this.hud.legenda(this.textoFesta(s));
      return;
    }
    const evento = s.eventos[0];
    const mudou = avancarVinicolaTempoReal(s,Math.min(delta,2),{vendasNoLocal:this.vendasNoLocal(),pracaLocal:this.pracaComVisitantes(),pararNoFechamento:true});
    if (mudou || agora-this.ultimoSaveTempo >= 5000) {
      this.ultimoSaveTempo = agora;
      gravarVinicola(this.dados);
    }
    if (s.fechamentoPendente) { this.mostrarFechamento(); return; }
    if(this.mostrarEventoPausado(s))return;
    if (mudou) {
      if (this.vendasNoLocal()) this.renderVisita();
      if (s.eventos[0] !== evento && s.eventos[0]) toast(s.eventos[0].titulo);
    }
    this.hud.hora();
  }

  textoFesta(s) { return `Festa no salão. Faltam ${Math.ceil(s.salaoFestas.ativo.restante)} s.`; }

  mostrarFechamento() {
    const s = this.dados.atual;
    const fechamento = s?.relatorios.find(r => r.dia === s.fechamentoPendente);
    if (!fechamento || this.transicaoDia) return;
    const {motor,estacao} = this.app;
    if (!motor.pausaCena) {
      motor.pausaCena = true;
      estacao?.explorador?.limparMovimento?.();
      estacao?.mercado?.atualizarCeu();
      this.renderVisita();
    }
    if (document.querySelector('dialog[open]') || this.relatorioFechamento?.isConnected && !this.relatorioFechamento.closest('#modal').hidden) return;
    const caixa = this.ui.modal(`Fim do dia ${fechamento.dia}`,false,s.nome,() => this.abrirProximoDia(s));
    caixa.classList.add('cine','cine-cartaz');
    caixa.parentElement.classList.add('modal-cine');
    this.relatorioFechamento = h('div',{class:'jogo'},this.relatorios(s,fechamento));
    caixa.append(this.relatorioFechamento);
  }

  async abrirProximoDia(s) {
    if (this.transicaoDia || s !== this.dados.atual || !s.fechamentoPendente) return;
    const motor = this.app.motor;
    const camada = h('div',{class:'jogo-transicao-dia',tabindex:-1,role:'status','aria-label':'Preparando o próximo dia'});
    this.transicaoDia = camada;
    this.relatorioFechamento = null;
    document.body.append(camada);
    camada.focus({preventScroll:true});
    const duracao = movimentoReduzido() ? 180 : 850;
    try {
      await camada.animate([{opacity:0},{opacity:1}],{duration:duracao,easing:'ease-in-out',fill:'forwards'}).finished;
      if (!this.ativo || this.dados.atual !== s) return;
      if (this.app.local !== 'mercado') await this.visitar('mercado');
      if (!this.ativo || this.dados.atual !== s) return;
      delete s.fechamentoPendente;
      this.persistir();
      const estacao = this.app.local === 'mercado' && this.app.estacao;
      estacao?.mercado?.abrirDia();
      if (estacao?.explorador?.ativo) estacao.explorador.antesQuadro({dt:0,t:motor.anim.t},true);
      this.renderVisita();
      await camada.animate([{opacity:1},{opacity:1}],{duration:160,fill:'forwards'}).finished;
      await camada.animate([{opacity:1},{opacity:0}],{duration:duracao,easing:'ease-in-out',fill:'forwards'}).finished;
    } finally {
      camada.remove();
      this.transicaoDia = null;
      this.atualizarEm = null;
      motor.pausaCena = false;
      const explorador = this.app.estacao?.explorador;
      if (this.app.local === 'mercado' && explorador?.ativo) {
        explorador.antesQuadro({dt:0,t:motor.anim.t});
        motor.renderer.domElement.focus({preventScroll:true});
      }
    }
  }

  relatorios(s,fechamento) {
    const fechado = fechamento ?? s.relatorios.find(r => r.dia === this.diaRelatorio) ?? s.relatorios[0];
    const acumulado = !fechamento && h('details',{class:'jogo-card jogo-diario-card','data-manter':'acumulado'},h('summary',{},'Desde a abertura'),
      h('div',{class:'jogo-indicadores'},dado('Receita',valorMovimento(s.receita,'ganho')),dado('Despesa',valorMovimento(s.despesa,'gasto')),dado('Vendas',`${s.vendidas} garrafas`)));
    if (!fechado) return h('div',{class:'jogo-pilha'},graficoGestao(s),texto(`O primeiro relatório sai no fim do expediente. Cada dia dura ${duracaoDiaVinicola(s)} minutos.`),acumulado);
    const dias = h('select',{id:'jogo-relatorio-dia','data-jogo-foco':'relatorio-dia',onchange:e => { this.diaRelatorio = Number(e.target.value); this.render(); this.focar('relatorio-dia'); }},
      ...s.relatorios.map(r => h('option',{value:r.dia,selected:r === fechado},`Dia ${r.dia}`)));
    const despesa = fechado.saidas.reduce((n,l) => n+l.qtd,0), resultado = fechado.entradas-despesa;
    const lista = (titulo,itens,valor) => itens.length > 0 && h('details',{class:'jogo-card jogo-diario-card','data-manter':titulo},h('summary',{},titulo,h('span',{},itens.length)),
      h('ul',{class:'jogo-lista-valores'},...itens.map(l => h('li',{},h('span',{},l.nome),h('strong',{},valor(l))))));
    return h('div',{class:'jogo-pilha'},
      !fechamento && graficoGestao(s),
      section(null,
        !fechamento && h('div',{class:'jogo-form'},h('label',{for:dias.id},'Fechamento',dias)),
        h('p',{class:'resultado-dia'},h('span',{},'Resultado do dia'),valorMovimento(Math.abs(resultado),resultado >= 0 ? 'ganho' : 'gasto')),
        h('div',{class:'jogo-indicadores'},dado('Vendeu',`${fechado.vendidas} ${fechado.vendidas === 1 ? 'garrafa' : 'garrafas'}`),dado('Entrou',reais(fechado.entradas)),dado('Saiu',reais(despesa)),dado('Caixa',reais(fechado.saldoFinal))),
        fechamento && bt(`Abrir as portas às ${String(HORA_ABERTURA).padStart(2,'0')}:00`,() => this.ui.fecharModal(),{tipo:'jogo-principal','data-jogo-foco':'abrir-dia'})),
      lista('Compras',fechado.saidas.filter(l => l.categoria === 'Compras'),l => valorMovimento(l.qtd,'gasto')),
      lista('Outras despesas',fechado.saidas.filter(l => l.categoria !== 'Compras'),l => valorMovimento(l.qtd,'gasto')),
      lista('Produção',fechado.producao,l => `${decimal.format(l.qtd)} ${l.categoria}`),
      acumulado);
  }

  inicio(i) {
    const anterior = this.dados.slots[i];
    const nome = h('input',{id:'nome-vinicola',name:'nome',maxlength:48,placeholder:'Minha vinícola',autocomplete:'off','data-jogo-foco':'nome-vinicola'});
    const tutorial = h('input',{type:'checkbox',name:'tutorial',checked:true});
    const form = h('form',{class:'nova-vinicola'},
      h('label',{for:nome.id},'Nome da vinícola',nome),
      h('fieldset',{},h('legend',{},'Primeiro vinho'),...Object.entries(ESTILOS_VINICOLA).map(([id,d],k) => h('label',{class:'estilo-vinho'},
        h('input',{type:'radio',name:'estilo',value:id,checked:k === 0}),h('i',{style:{'--vinho':`#${d.cor.toString(16).padStart(6,'0')}`},'aria-hidden':'true'}),d.nome))),
      h('label',{class:'nova-tutorial'},tutorial,'Mostrar os primeiros passos'),
      h('p',{class:'jogo-texto'},`Você começa com ${reais(CAIXA_INICIAL)}, ${GARRAFAS_INICIAIS} garrafas na loja e 48 kg de uvas.`),
      anterior && h('p',{class:'nova-aviso',role:'note'},`Começar aqui apaga a partida ${anterior.jogo.nome}, no dia ${anterior.jogo.dia}.`),
      h('div',{class:'jogo-acoes'},h('button',{type:'submit',class:'bt jogo-principal','data-jogo-foco':'comecar-partida'},anterior ? 'Apagar e começar' : 'Abrir a vinícola'),
        this.temPartidas && bt('Ver partidas',() => this.irTab('saves',`novo-slot-${i}`))));
    form.onsubmit = event => {
      event.preventDefault();
      const jogo = novaVinicola(nome.value,new FormData(form).get('estilo'));
      if (!tutorial.checked) jogo.tutorial = 'ignorado';
      this.ativarSlot(i,jogo,this.dados.personagem);
    };
    return h('div',{},h('header',{class:'cine-pagina'},h('h3',{tabindex:-1,'data-jogo-foco':'nav-novo'},'Nova vinícola')),form);
  }

  alvoGuia(s) {
    const alvos = { caixa:'equip-caixa', atendente:'contratar-mercado', prensa:'equip-prensa',
      lote:!s.materia.vinho ? 'insumo-vinho' : s.turnos.cantina || s.equipe.cantina ? null : 'contratar-cantina' };
    const alvo = this.corpo.querySelector(`[data-jogo-foco="${alvos[passoInicial(s)]}"]`);
    return alvo && !alvo.disabled ? alvo : null;
  }

  passoDoGuia(s) {
    const ids = ['caixa','atendente','venda','prensa','lote'];
    const passo = passoInicial(s);
    const localizar = (id, tab = this.tab) => this.irTab(tab,id);
    const equipamento = (id) => this.abrirCompras('equipamentos',EQUIPAMENTOS[id].setor,`equip-${id}`);
    const naLoja = this.vendasNoLocal();
    const cantinaPronta = s.turnos.cantina || s.equipe.cantina > 0;
    const semTurnos = Object.values(s.turnos).filter(Boolean).length >= 2;
    const proximoLote = () => {
      if (!s.materia.vinho) {
        if (s.produto !== 'vinho') this.acao(() => { s.produto = 'vinho'; });
        return this.abrirCompras('insumos','todos','insumo-vinho');
      }
      if (s.produto !== 'vinho') { this.acao(() => { s.produto = 'vinho'; }); return; }
      if (cantinaPronta) this.visitar('cantina');
      else localizar('contratar-cantina','equipe');
    };
    const passos = {
      caixa:['Instale um caixa','Sem caixa a loja não abre. Compre o básico para começar a vender.','Ver o caixa',() => equipamento('caixa')],
      atendente:['Contrate um atendente','Ele cuida do balcão sozinho. Se preferir economizar, reserve o seu próprio turno.','Escolher atendente',() => localizar('contratar-mercado','equipe')],
      venda:['Faça a primeira venda',s.fiscal.suspenso ? 'O mercado está interditado. Peça uma reinspeção para voltar a vender.' : 'Volte à loja e espere um cliente chegar ao balcão.',
        s.fiscal.suspenso ? 'Ver a inspeção' : 'Ir para a loja',() => {
          if (s.fiscal.suspenso) this.irTab('eventos');
          else if (naLoja) this.ui.fecharModal();
          else this.visitar('mercado');
        }],
      prensa:['Compre a prensa','Com ela, a cantina transforma as uvas em vinho.','Ver a prensa',() => equipamento('prensa')],
      lote:['Prepare o primeiro lote',!s.materia.vinho ? 'As uvas acabaram. Reponha para produzir.'
        : s.produto !== 'vinho' ? 'Escolha Vinho para usar as uvas que você já tem.'
          : cantinaPronta ? 'A cantina já tem quem trabalhe. Vá até lá acompanhar o preparo.' : 'Falta alguém na cantina. Contrate um operador ou reserve o seu turno na página Hoje.',
        !s.materia.vinho ? 'Comprar uvas' : s.produto !== 'vinho' ? 'Escolher vinho' : cantinaPronta ? 'Ir para a cantina' : 'Escolher operador',proximoLote],
      feito:['Sua vinícola está de pé','As primeiras garrafas saíram e o lote está em andamento. Quando ele fermentar, o laboratório analisa e a cantina engarrafa.',
        'Concluir',() => { this.acao(() => { s.tutorial = 'concluido'; }); this.focar('nav-gestao'); }],
    };
    const [titulo,instrucao,acao,ir] = passos[passo] ?? passos.feito, etapa = ids.indexOf(passo);
    return {passo,titulo,instrucao,acao,ir,semTurnos,rotulo:etapa >= 0 ? `Primeiros passos, ${etapa+1} de ${ids.length}` : 'Primeiros passos',feitos:etapa >= 0 ? etapa : ids.length,total:ids.length};
  }

  pularTutorial(s) { this.acao(() => { s.tutorial = 'ignorado'; }); this.focar(`nav-${this.tab}`); }

  /** O próximo passo em destaque: o tutorial, quando ativo, ou o que mais destrava a produção agora. */
  destaque(s) {
    if (s.tutorial === 'ativo') {
      const g = this.passoDoGuia(s);
      return h('section',{class:'hoje-passo','aria-labelledby':'destaque-titulo'},
        h('p',{class:'hoje-passo-rotulo'},g.rotulo,h('span',{class:'hoje-passo-contas','aria-hidden':'true'},...Array.from({length:g.total},(_,i) => h('i',{'data-feito':String(i < g.feitos)})))),
        h('h4',{id:'destaque-titulo',tabindex:-1,'data-jogo-foco':'tutorial'},g.titulo),h('p',{},g.instrucao),
        h('div',{class:'jogo-acoes'},bt(g.acao,g.ir,{tipo:'jogo-principal','data-jogo-foco':'tutorial-acao'}),
          g.passo === 'atendente' && bt('Eu atendo hoje',() => this.acao(() => trabalhar(s,'mercado')),{disabled:g.semTurnos}),
          g.passo !== 'feito' && h('button',{type:'button',class:'elo',onclick:() => this.pularTutorial(s)},'Pular tutorial')));
    }
    const p = this.proximoPasso(s);
    return h('section',{class:'hoje-passo','aria-labelledby':'destaque-titulo'},h('p',{class:'hoje-passo-rotulo'},p ? 'Próximo passo' : 'Tudo em ordem'),
      h('h4',{id:'destaque-titulo'},p ? p.texto : 'A vinícola está andando sozinha.'),
      h('div',{class:'jogo-acoes'},p ? bt(p.acao,p.ir,{tipo:'jogo-principal','data-jogo-foco':'proximo-passo'}) : bt('Voltar ao jogo',() => this.ui.fecharModal(),{tipo:'jogo-principal'}),
        s.tutorial === 'ignorado' && h('button',{type:'button',class:'elo','data-jogo-foco':'reabrir-guia',onclick:() => { this.acao(() => { s.tutorial = 'ativo'; }); this.focar('tutorial'); }},'Ver primeiros passos')));
  }

  /** Nas outras páginas, o tutorial vira uma linha no topo. */
  faixaGuia(s) {
    const g = this.passoDoGuia(s), aqui = !!{caixa:this.tab === 'compras',atendente:this.tab === 'equipe',prensa:this.tab === 'compras'}[g.passo];
    return h('section',{class:'faixa-guia','aria-label':g.rotulo},h('p',{tabindex:-1,'data-jogo-foco':'tutorial'},h('span',{},g.rotulo),h('strong',{},g.titulo)),
      !aqui && bt(g.acao,g.ir,{tipo:'mini','data-jogo-foco':'tutorial-acao'}),
      g.passo !== 'feito' && h('button',{type:'button',class:'elo',onclick:() => this.pularTutorial(s)},'Pular tutorial'));
  }

  proximoPasso(s) {
    const receita = BEBIDAS[s.produto], eq = s.equipamentos;
    const comprar = id => ['Comprar',() => this.abrirCompras('equipamentos',EQUIPAMENTOS[id].setor,`equip-${id}`)];
    const repor = id => ['Repor',() => this.abrirCompras('insumos','todos',`insumo-${id}`)];
    const parado = id => !s.equipe[id] && !s.turnos[id];
    const cobrir = id => Object.values(s.turnos).filter(Boolean).length < 2 ? ['Assumir o turno',() => this.acao(() => trabalhar(s,id))]
      : ['Contratar',() => this.irTab('equipe',`contratar-${id}`)];
    const analise = s.fermentando.some(l => l.dia <= s.dia+1);
    const [frase,[acao,ir] = []] = [
      s.fiscal.suspenso && ['O mercado está interditado.',['Ver a inspeção',() => this.irTab('eventos')]],
      !eq.caixa && ['Instale um caixa para vender o estoque.',comprar('caixa')],
      s.paraAdega.length > 0 && !eq.barris && ['Há vinho esperando barris.',comprar('barris')],
      s.paraAdega.length > 0 && parado('adega') && ['Há vinho para guardar, mas ninguém na adega.',cobrir('adega')],
      s.pronto.length > 0 && !eq.envase && ['Há bebida pronta. Falta a envasadora.',comprar('envase')],
      s.pronto.length > 0 && !s.suprimentos.embalagens && ['Há bebida pronta. Faltam embalagens.',repor('embalagens')],
      s.pronto.length > 0 && parado('cantina') && ['Há bebida para engarrafar, mas ninguém na cantina.',cobrir('cantina')],
      analise && !eq.vidraria && ['Um lote precisa de análise. Falta a vidraria.',comprar('vidraria')],
      analise && !s.suprimentos.analises && ['Um lote precisa de análise. Faltam reagentes.',repor('analises')],
      analise && parado('lab') && ['Um lote espera análise, mas ninguém está no laboratório.',cobrir('lab')],
      !eq[receita.equipamento] && [`Equipe a cantina para produzir ${receita.nome.toLowerCase()}.`,comprar(receita.equipamento)],
      s.produto === 'mista' && !capacidadeMistura(s) && ['Libere duas bebidas-base para fazer a mistura.',['Ver a receita',() => this.irTab('receitas')]],
      s.produto !== 'mista' && !s.materia[s.produto] && [`Reponha ${receita.insumo.toLowerCase()} para produzir mais.`,repor(s.produto)],
      !s.garrafas.some(g => g.qtd > 0) && ['As prateleiras estão vazias.',['Comprar no atacado',() => this.abrirCompras('atacado')]],
      parado('mercado') && ['Ninguém está no balcão.',cobrir('mercado')],
    ].find(Boolean) ?? [];
    return frase ? {texto:frase,acao,ir} : null;
  }

  seletorProducao(s,id) {
    return h('label',{for:id},'Bebida em produção',h('select',{id,'data-jogo-foco':id,onchange:e => this.acao(() => { s.produto = e.target.value; })},
      ...Object.entries(BEBIDAS).map(([id,b]) => h('option',{value:id,selected:s.produto === id},b.nome))));
  }

  hoje(s) {
    const usados = Object.values(s.turnos).filter(Boolean).length;
    const receita = BEBIDAS[s.produto], mercado = cotarMercado(s), estoque = estoqueLoja(s);
    const saldo = s.movimentoDia.entradas-s.movimentoDia.saidas.reduce((n,l) => n+l.qtd,0);
    const lotes = s.fermentando.length+s.paraAdega.length+s.liberando.length+s.pronto.length;
    const pendente = eventoGestaoPendente(s), inscricoes = agendaConcursos(s).filter(a => a.disponivel);
    const aviso = (tom,frase,ir) => h('button',{type:'button',class:'aviso-linha',onclick:ir},icone(tom,17),h('span',{},frase),icone('chevRight',15));
    const avisos = [
      pendente && aviso('alert',`Decisão pendente: ${pendente.titulo}`,() => this.irTab('eventos')),
      alertasDeMosto(s).length > 0 && aviso('flask','Um lote de vinho está com o mosto abaixo da faixa.',() => this.irTab('safras','alerta-mosto')),
      inscricoes.length > 0 && aviso('award',`Inscrições abertas: ${inscricoes.map(a => a.nome).join(', ')}`,() => this.irTab('concursos')),
    ].filter(Boolean);
    const numero = (rotulo,valor,detalhe,ir) => h('button',{type:'button',class:'numero',onclick:ir},h('span',{},rotulo),h('strong',{},valor),h('small',{},detalhe));
    const aqui = this.app.local === 'mercado' ? this.app.estacao?.mercado.setor() : null, lugar = NESTE_LUGAR[aqui];
    const insumo = s.produto === 'mista' ? capacidadeMistura(s) : s.materia[s.produto];
    const fases = [[receita.insumo,`${decimal.format(insumo)} ${s.produto === 'mista' ? 'L' : 'un.'}`,insumo],['Preparo e análise',L(s.fermentando),s.fermentando.length],
      ['Adega',L([...s.paraAdega,...s.liberando]),s.paraAdega.length+s.liberando.length],['Para engarrafar',L(s.pronto),s.pronto.length],['Na loja',`${mercado.estoque} garrafas`,mercado.estoque]];
    const entregas = s.entregas.filter(e => !e.entregue), pessoas = Object.entries(s.funcionarios).flatMap(([id,lista]) => lista.map(p => [id,p]));
    const agenda = [['relatorios','Relatórios',s.relatorios.length ? `Último fechamento no dia ${s.relatorios[0].dia}` : 'O primeiro sai no fim do dia'],
      ['eventos','Avaliações e inspeções',`Próxima inspeção no dia ${s.fiscal.proxima}`],
      ['concursos','Concursos',inscricoes.length ? 'Inscrições abertas' : 'Ver a agenda'],['salao','Salão de festas',s.salaoFestas?.ativo ? 'Festa em andamento' : 'Alugue para uma festa']];
    return h('div',{class:'hoje'},
      this.destaque(s),
      avisos.length > 0 && h('div',{class:'avisos'},...avisos),
      h('div',{class:'numeros'},
        numero('Saldo de hoje',reais(saldo),saldo > 0 ? 'entrou mais do que saiu' : saldo < 0 ? 'saiu mais do que entrou' : 'nada de mais até agora',() => this.irTab('relatorios')),
        numero('Estoque da loja',decimal.format(estoque.estoque),`de ${decimal.format(estoque.capacidade)} garrafas`,() => this.irTab('estrutura')),
        numero('Produção',decimal.format(lotes),lotes === 1 ? 'lote em andamento' : 'lotes em andamento',() => this.irTab('safras')),
        numero('Reputação',decimal.format(Math.max(0,Math.min(5,s.reputacao/20))),'de 5 estrelas',() => this.irTab('eventos'))),
      lugar && h('p',{class:'capitulo-extras'},`Você está em ${SETORES_MAPA[aqui].nome}: `,...lugar.atalhos.map(([nome,tab,categoria,setor]) =>
        h('button',{type:'button',class:'elo',onclick:() => tab === 'compras' ? this.abrirCompras(categoria,setor) : this.irTab(tab)},nome))),
      h('section',{class:'hoje-bloco'},h('div',{class:'hoje-topo'},h('h4',{},'Da terra ao copo'),this.seletorProducao(s,'jogo-produto')),
        h('ol',{class:'jogo-fluxo'},...fases.map(([titulo,quantidade,ativo]) => h('li',{class:ativo ? 'com-estoque' : ''},h('span',{},titulo),h('strong',{},quantidade))))),
      h('section',{class:'hoje-bloco'},h('div',{class:'hoje-topo'},h('h4',{},'Onde você trabalha hoje'),h('p',{},`${usados} de 2 turnos`)),
        h('div',{class:'turnos'},...Object.entries(SETORES).filter(([,setor]) => !setor.novo).map(([id,setor]) => {
          const meu = !!s.turnos[id], n = s.equipe[id];
          return h('button',{type:'button',class:'turno','aria-pressed':String(meu),disabled:!meu && usados >= 2,'data-jogo-foco':`turno-${id}`,
            onclick:() => meu ? toast('Este turno já está reservado para hoje.') : this.acao(() => trabalhar(s,id),'Você já reservou dois turnos hoje.')},
          icone(meu ? 'check' : ICONES[id],17),h('span',{},setor.nome),h('small',{},meu ? 'Seu turno' : n ? `${n} na equipe` : 'Sem equipe'));
        }))),
      h('section',{class:'hoje-bloco'},h('h4',{},'Agenda'),h('ul',{class:'agenda'},...agenda.map(([id,nome,situacao]) => h('li',{},
        h('button',{type:'button','data-jogo-foco':`abrir-${id}`,onclick:() => this.irTab(id)},h('strong',{},nome),h('span',{},situacao)))))),
      entregas.length > 0 && h('details',{class:'jogo-card jogo-diario-card','data-manter':'entregas'},h('summary',{},'Entregas a caminho',h('span',{},entregas.length)),
        h('ul',{class:'jogo-diario'},...entregas.map(e => h('li',{},`${e.nome}: ${TIPOS_CARGA[e.tipo]}, de ${SETORES_MAPA[e.origem].nome} para ${SETORES_MAPA[e.destino].nome}`)))),
      pessoas.length > 0 && h('details',{class:'jogo-card jogo-diario-card','data-manter':'atividade'},h('summary',{},'O que a equipe está fazendo',h('span',{},pessoas.length)),
        h('div',{class:'jogo-equipe-ao-vivo'},...pessoas.map(([id,pessoa]) => h('article',{},
          miniaturaFuncionario(pessoa,id),h('strong',{},pessoa.nome),h('small',{},SETORES[id].nome),this.linhaAtividade(s,id,pessoa))))),
      h('details',{class:'jogo-card jogo-diario-card','data-manter':'diario'},h('summary',{},'Diário da vinícola'),h('ul',{class:'jogo-diario'},...s.diario.map(x => h('li',{},x)))));
  }

  equipe(s) {
    const area = this.filtroEquipe ?? 'todos';
    const seletor = h('select',{id:'jogo-filtro-equipe','data-jogo-foco':'filtro-equipe',onchange:e => {
      this.filtroEquipe = e.target.value;
      this.render(); this.focar('filtro-equipe');
    }},h('option',{value:'todos',selected:area === 'todos'},'Todas as áreas'),
    ...Object.entries(SETORES).map(([id,setor]) => h('option',{value:id,selected:area === id},setor.nome)));
    return section('Equipe e treinamento',h('div',{class:'jogo-filtros'},h('label',{for:seletor.id},'Área',seletor)),
      ...Object.entries(SETORES).filter(([id]) => area === 'todos' || area === id).map(([id,setor]) => h('div',{class:'jogo-funcionarios'},h('div',{class:'jogo-linha'},
        h('div',{},h('strong',{class:'menu-rotulo-icone'},rotuloIcone(setor.nome,ICONES[id]??'people')),h('p',{},`${setor.cargo} · ${s.equipe[id]}/4 · ${reais(diariaFuncionario(s,id))}/dia por pessoa`)),
        bt(rotuloIcone(`Contratar · ${reais(setor.entrada)}`,'people'),ev => this.acao(() => contratar(s,id),'Saldo ou vagas insuficientes.',ev.currentTarget),{disabled:s.equipe[id]>=4 || s.caixa < setor.entrada,
          'aria-label':`Contratar em ${setor.nome.toLowerCase()}`,'data-jogo-foco':`contratar-${id}`})),
        s.ultimoTurno[id] && texto(`Último turno · ${s.ultimoTurno[id]}`),
        s.funcionarios[id].map((p,i) => h('div',{class:'jogo-funcionario'},
          h('div',{class:'jogo-funcionario-identidade'},miniaturaFuncionario(p,id),h('div',{},h('strong',{},p.nome),h('span',{class:'jogo-treino-nivel'},`Nível ${p.treino}/${MAX_TREINAMENTO} · ${100+p.treino*25}% do ritmo-base`),this.linhaAtividade(s,id,p),
            id === 'fabrica' && this.atribuicaoFabrica(s,p))),
          h('div',{class:'jogo-acoes'},bt(p.treino === MAX_TREINAMENTO ? 'Treinamento completo' : `Treinar · ${reais(precoTreinamento(id,p))}`,
            () => this.acao(() => treinar(s,id,i)),{tipo:'mini','aria-label':`Treinar ${p.nome}`,'data-jogo-foco':`treino-${id}-${i}`,
              disabled:p.treino >= MAX_TREINAMENTO || s.caixa < precoTreinamento(id,p)}),
          h('details',{class:'jogo-acoes-funcionario'},h('summary',{},'Mais ações'),
            bt('Dispensar',() => this.acao(() => dispensar(s,id,i)),{tipo:'mini','aria-label':`Dispensar ${p.nome}`}))))))));
  }

  atribuicaoFabrica(s,p) {
    const foco = 'tarefa-fabrica-'+p.semente;
    const atual = s.operacaoNovos?.fila?.[p.semente] ?? '';
    return h('label',{for:foco},'Produção automática',h('select',{id:foco,name:foco,autocomplete:'off','data-jogo-foco':foco,
      onchange:e=>this.acao(()=>configurarFuncionarioFabrica(s,p.semente,e.target.value),'Não foi possível atribuir o trabalho.')},
      h('option',{value:'',selected:!atual},'Sem tarefa automática'),
      ...Object.entries(PRODUTOS_FERMENTADOS).filter(([,produto])=>!!produto.maquina).map(([id,d])=>h('option',{value:id,selected:id===atual},d.nome))));
  }

  receitas(s) {
    const id = s.produto, r = receitaAtiva(s,id);
    const campo = (id,nome,entrada) => h('label',{for:`receita-${id}`},nome,entrada);
    const selecionar = (chave,nome,opcoes) => campo(chave,nome,h('select',{id:`receita-${chave}`,name:chave},
      ...Object.entries(opcoes).map(([val,op]) => h('option',{value:val,selected:r[chave] === val},typeof op === 'string' ? op : op.nome))));
    const numero = (chave,nome,min,max,step) => campo(chave,nome,h('input',{id:`receita-${chave}`,name:chave,type:'number',min,max,step,value:r[chave],required:true}));
    const idade = aceitaMadeira(id), mista = id === 'mista';
    const campos = [id === 'vinho' && selecionar('uva','Variedade de uva',UVAS),
      usaCultura(id) && selecionar('levedura',id === 'kombucha' ? 'Cultura de kombucha' : 'Levedura',id === 'kombucha' ? CULTURAS : LEVEDURAS),
      id === 'cafe' && selecionar('metodo','Método de preparo',METODOS_CAFE),
      mista && selecionar('baseA','Primeira bebida-base',BASES_MISTA),mista && selecionar('baseB','Segunda bebida-base',BASES_MISTA),
      mista && numero('proporcao','Percentual da primeira bebida-base',10,90,1),
      (usaCultura(id) || mista) && numero('dias',mista ? 'Descanso antes da análise (dias do jogo)' : 'Fermentação (dias do jogo)',id === 'kombucha' ? 1 : 0,5,1),
      idade && selecionar('barril','Recipiente de maturação',BARRIS_VINHO),idade && numero('idade','Envelhecimento em madeira (dias do jogo)',1,5,1)];
    const form = h('form',{onsubmit:e => {
      e.preventDefault();
      const valores = new FormData(e.currentTarget);
      const novo = {...r,...Object.fromEntries(valores)};
      for (const chave of ['dias','idade','proporcao']) novo[chave] = Number(novo[chave]);
      if (mista && novo.baseA === novo.baseB) { toast('Escolha duas bebidas-base diferentes.'); return; }
      this.acao(() => {
        if (!configurarReceita(s,id,novo)) return false;
        if (mista) s.reservarBases = valores.has('reservar');
      });
      toast('Receita salva para os próximos lotes.');
    }},h('div',{class:'jogo-form'},campos),mista && h('label',{class:'jogo-reservar-bases'},
      h('input',{type:'checkbox',name:'reservar',checked:s.reservarBases}),'Reservar as bases durante a produção de outras bebidas'),
      h('button',{type:'submit',class:'bt jogo-principal'},'Salvar receita'));
    const resumo = tituloReceita(id,r);
    return section('Receita de produção',this.seletorProducao(s,'jogo-produto-receita'),
      resumo && texto(`Em uso · ${resumo}`),
      mista && h('p',{},'Use bebidas já liberadas pelo laboratório, antes do envase. Volume possível com a receita atual: ',
        h('strong',{},`${capacidadeMistura(s,r)} L`),'.'),
      idade && texto('O inox segue direto ao envase. As madeiras acrescentam uma etapa na adega.'),
      campos.some(Boolean) ? form : texto('A bebida usa o preparo padrão.'));
  }

  compras(s) {
    const categoria = this.categoriaCompras ?? 'equipamentos';
    const setor = this.filtroCompras ?? 'todos';
    const categorias = h('div',{class:'jogo-compras-tabs',role:'group','aria-label':'Categorias de compra'},
      ...Object.entries(ABAS_COMPRAS).map(([id,nome]) => bt(nome,() => {
        this.categoriaCompras = id;
        this.render();
        this.focar(`categoria-${id}`);
      },{ 'aria-pressed':String(categoria === id),'data-jogo-foco':`categoria-${id}` })));
    const item = (id,nome,descricao,status,botao) => h('article',{class:'jogo-item-compra'},id ? miniaturaCompra(id) :
      h('div',{class:'jogo-miniatura-compra','aria-hidden':'true',style:'display:grid;place-items:center'},icone('bottle',40)),
      h('div',{class:'jogo-compra-info'},h('h4',{},nome),h('p',{},descricao)),
      h('small',{class:'jogo-compra-status'},status),botao);
    if (categoria === 'infraestrutura') return h('div',{class:'jogo-pilha'},categorias,painelInfraestrutura(this,s));
    if (categoria === 'decoracao') return h('div',{class:'jogo-pilha'},categorias,this.decoracoes(s));
    if (categoria === 'atacado') {
      return h('div',{class:'jogo-pilha'},categorias,section('Bebidas de atacado',
        texto('Compre caixas prontas para repor a loja sem produzir. Elas custam menos por garrafa, mas têm menos procura e agradam menos que as bebidas da casa. O preço de venda é ajustado em Loja → Vendas e preços.'),
        h('div',{class:'jogo-catalogo-compras'},...Object.entries(BEBIDAS_ATACADO).map(([id,p]) => {
          const nome = BEBIDAS[id].nome, {estoqueAtacado} = cotarMercado(s,id), custo = custoOperacionalSetor(s,'mercado',p.custo);
          return item(null,nome,`Caixa de ${p.qtd} garrafas · ${reais(custo/p.qtd)} por unidade`,`${estoqueAtacado} de atacado à venda`,
            bt(`Comprar caixa · ${reais(custo)}`,() => {
              if (this.acao(() => comprarBebidaAtacado(s,id))) toast(`${p.qtd} garrafas de ${nome.toLowerCase()} adicionadas à loja.`);
              this.focar(`atacado-${id}`);
            },{disabled:s.caixa < custo,'aria-label':`Comprar caixa de ${nome}`,'data-jogo-foco':`atacado-${id}`}));
        }))));
    }
    if (categoria === 'insumos') {
      const receita = BEBIDAS[s.produto];
      const custoReceita = custoOperacionalSetor(s,receita.cultivo?'campo':'cantina',receita.custo);
      const custoMaterial = (id,p)=>custoOperacionalSetor(s,{analises:'lab',embalagens:'cantina',limpeza:'adega'}[id],p.custo);
      const quantidade = receita.cultivo ? `${s.plantio[s.produto]} plantios disponíveis` : `${s.materia[s.produto]} em estoque`;
      return h('div',{class:'jogo-pilha'},categorias,section('Insumos e estoque',
        h('div',{class:'jogo-filtros'},this.seletorProducao(s,'jogo-produto-compra')),
        !receita.pacote && texto('A bebida mista usa lotes líquidos liberados das duas bases escolhidas em Receitas.'),
        h('div',{class:'jogo-catalogo-compras'},
        receita.pacote && item(s.produto,receita.pacote,receita.cultivo ? '+2 plantios por pacote' : '+52 unidades por pacote',quantidade,
          bt(`Comprar · ${reais(custoReceita)}`,() => this.acao(() => comprarInsumo(s,s.produto)),{
            disabled:s.caixa < custoReceita,'aria-label':`Comprar ${receita.pacote}`,'data-jogo-foco':`insumo-${s.produto}`,
          })),
        ...Object.entries(SUPRIMENTOS).map(([id,p]) => item(id,p.nome,`+${p.qtd} ${p.unidade} por pacote`,`${s.suprimentos[id]} em estoque`,
          bt(`Comprar · ${reais(custoMaterial(id,p))}`,() => this.acao(() => comprarMaterial(s,id)),{
            disabled:s.caixa < custoMaterial(id,p),'aria-label':`Comprar ${p.nome}`,'data-jogo-foco':`insumo-${id}`,
          }))))));
    }
    const filtro = h('label',{for:'jogo-setor-compras'},'Área',h('select',{id:'jogo-setor-compras','data-jogo-foco':'filtro-compras',onchange:e => {
      this.filtroCompras = e.target.value;
      this.render();
      this.focar('filtro-compras');
    }},...Object.entries({ todos:{nome:'Todas as áreas'},...SETORES }).map(([id,def]) => h('option',{value:id,selected:setor === id},def.nome))));
    const equipamentos = Object.entries(EQUIPAMENTOS).filter(([,e]) => setor === 'todos' || setor === e.setor);
    return h('div',{class:'jogo-pilha'},categorias,section('Equipamentos',h('div',{class:'jogo-filtros'},filtro),
      h('div',{class:'jogo-catalogo-compras'},...equipamentos.map(([id,e]) => {
        const nivel = s.equipamentos[id], custo = precoEquipamento(s,id);
        const acao = nivel ? 'Melhorar' : 'Comprar';
        const max = e.max ?? 3;
        return item(id,e.nome,e.efeito,nivel ? max === 1 ? 'Instalado' : `Nível ${nivel}/${max}` : 'Disponível',
          bt(nivel >= max ? max === 1 ? 'Instalado' : 'Nível máximo' : `${acao} · ${reais(custo)}`,() => this.acao(() => comprarEquipamento(s,id)),{
            disabled:nivel >= max || s.caixa < custo,'aria-label':`${acao} ${e.nome}`,'data-jogo-foco':`equip-${id}`,
          }));
      }))));
  }

  decoracoes(s) {
    const { atracao, conforto, elogios } = efeitosDecoracao(s);
    return section('Decorações do mercado',
      h('div',{class:'jogo-indicadores'},dado('Procura por dia',`+${atracao} garrafas`),dado('Tolerância na fila',`+${conforto} s`),
        dado('Bônus por elogio',`+${Math.min(3,Math.floor(elogios/3))} pontos`)),
      this.organizarDecoracoes(s),
      h('div',{class:'jogo-catalogo-compras'},...Object.entries(DECORACOES).map(([id,decor]) => {
        const nivel = s.decoracoes[id], custo = precoDecoracao(s,id);
        const efeito = [decor.atracao && `+${decor.atracao} de procura`,decor.conforto && `+${decor.conforto} s de espera`,decor.elogios && 'Favorece elogios'].filter(Boolean).join(' · ');
        const acao = nivel ? 'Melhorar' : 'Comprar';
        return h('article',{class:'jogo-item-compra'},miniaturaCompra(id),
          h('div',{class:'jogo-compra-info'},h('h4',{},decor.nome),texto(decor.efeito),h('span',{class:'jogo-decor-efeito'},efeito),
            nivel > 0 && h('small',{},` · ${posicaoDecoracao(s,id).nome}`)),
          h('small',{class:'jogo-compra-status'},nivel ? `Nível ${nivel}/3` : 'Disponível'),
          bt(nivel === 3 ? 'Nível máximo' : `${acao} por ${reais(custo)}`,() => this.acao(() => comprarDecoracao(s,id)),
            {disabled:nivel >= 3 || s.caixa < custo,'aria-label':`${acao} ${decor.nome}`,'data-jogo-foco':`decoracao-${id}`}));
      })));
  }

  organizarDecoracoes(s) {
    return h('div',{class:'jogo-acoes'},
      bt('Organizar loja em 3D',() => this.abrirOrganizacao('mercado'),{tipo:'jogo-principal'}),
      ...['quadros','pendentes','fachada','cristaleira'].filter(id => s.decoracoes[id]).map(id =>
        h('label',{class:'jogo-fixacao-decoracao'},DECORACOES[id].nome,
          h('select',{onchange:e => this.acao(() => moverDecoracao(s,id,Number(e.target.value)))},
            ...POSICOES_MERCADO[id].map((pos,i) => h('option',{value:i,selected:s.posicoesDecoracao[id] === i},pos.nome))))));
  }

  eventos(s) {
    return h('div',{class:'jogo-pilha'},
      painelEventosGestao(this,s),
      section('Vigilância sanitária',h('div',{class:'jogo-indicadores'},dado('Nota sanitária',`${resumoHigiene(s).notaVistoria}%`, 'Menor nota entre os setores'),
        dado('Próxima inspeção',`Dia ${s.fiscal.proxima}`),dado('Operação',s.fiscal.suspenso ? 'Interditada' : 'Liberada')),
        texto('A vistoria é fictícia e considera as condições dos setores. Reincidências ou faltas graves podem gerar multa e interdição dentro do jogo.'),
        ultimaVistoriaHigiene(s),
        h('div',{class:'jogo-acoes'},bt('Gerenciar limpeza e manutenção',() => this.irTab('higiene'),{tipo:'jogo-principal'}),
          s.fiscal.suspenso && bt('Solicitar reinspeção',() => this.acao(() => pedirReinspecao(s)),{disabled:resumoHigiene(s).notaVistoria < 72,tipo:'jogo-principal'}))),
      section('Avaliações e ocorrências',notaLoja(s.reputacao,'Reputação do negócio'),texto('Loja e praça avaliam qualidade, limpeza e demora. Na loja, preço, paladar e produtos em falta também contam. A reputação influencia a procura.'),
        s.eventos.length ? h('ul',{class:'jogo-eventos'},...s.eventos.map(e => h('li',{class:'jogo-linha','data-evento':e.tipo},
          h('div',{},h('strong',{},e.titulo),h('p',{},e.nota)),h('span',{},`Dia ${e.dia} · ${e.variacao > 0 ? '+' : ''}${e.variacao} pontos`)))) : texto('As próximas inspeções e opiniões de clientes aparecem aqui.')));
  }

  mercado(s) {
    const {disponivel} = cotarMercado(s), capacidade = estoqueLoja(s);
    return h('div',{class:'jogo-pilha'},
      (s.fiscal.suspenso || !s.equipamentos.caixa) && section(s.fiscal.suspenso ? 'As vendas estão suspensas' : 'A loja está sem caixa',
        texto(s.fiscal.suspenso ? 'O mercado só reabre depois de uma reinspeção.' : 'Instale um caixa para abrir as portas.'),
        s.fiscal.suspenso ? bt('Ver a inspeção',() => this.irTab('eventos'),{tipo:'jogo-principal'}) : bt('Comprar caixa',() => this.abrirCompras('equipamentos','mercado','equip-caixa'),{tipo:'jogo-principal'})),
      this.precosMercado(s),
      section('Movimento',h('div',{class:'jogo-indicadores'},dado('Procura restante hoje',disponivel+' garrafas'),dado('Em exposição',capacidade.emExposicao+' de '+capacidade.exposicao),
        dado('Estoque total',capacidade.estoque+' de '+capacidade.capacidade),notaLoja(s.reputacao))));
  }

  ampliacao(s) {
    const ala = AMPLIACOES_MERCADO[s.ampliacaoMercado], proxima = AMPLIACOES_MERCADO[s.ampliacaoMercado+1];
    return section('Tamanho da loja',h('div',{class:'jogo-linha'},
      h('div',{},h('strong',{},`${ala.nome}, ${ala.area} m²`),h('p',{},proxima
        ? `A próxima ala é ${proxima.nome}: mais ${proxima.area-ala.area} m² de prateleiras e espaço para clientes.` : 'Todas as alas já estão abertas.')),
      proxima && bt(`Ampliar · ${reais(proxima.custo)}`,() => this.acao(() => ampliarMercado(s)),
        {tipo:'jogo-principal',disabled:s.caixa < proxima.custo,'aria-label':'Ampliar mercado','data-jogo-foco':'ampliar-mercado'})));
  }

  precosMercado(s) {
    const id = this.bebidaPreco ?? s.produto;
    const {estoque,estoqueAtacado,precoReferencia} = cotarMercado(s,id);
    const bebida = h('select',{id:'jogo-bebida-preco','data-jogo-foco':'bebida-preco',onchange:e => {
      this.bebidaPreco = e.target.value;
      this.render(); this.focar('bebida-preco');
    }},...Object.entries(BEBIDAS).map(([val,b]) => h('option',{value:val,selected:id === val},b.nome)));
    const preco = h('input',{id:'jogo-preco-venda',type:'number',value:s.precos[id],min:4,max:200,step:1,required:true});
    const form = h('form',{class:'jogo-form jogo-form-preco',onsubmit:e => {
      e.preventDefault();
      if (this.acao(() => { s.precos[id] = preco.valueAsNumber; })) toast('Preço atualizado.');
    }},h('label',{for:bebida.id},h('span',{class:'menu-rotulo-icone'},rotuloIcone('Bebida',id==='cafe'?'cup':id==='vinho'?'wineGlass':'bottle')),bebida),h('label',{for:preco.id},h('span',{class:'menu-rotulo-icone'},rotuloIcone('Preço (R$)','tag')),preco),
    h('button',{type:'submit',class:'bt jogo-principal','data-jogo-foco':'salvar-preco'},rotuloIcone('Salvar preço','check')));
    return section(h('span',{class:'menu-rotulo-icone'},rotuloIcone('Preços de venda','tag',19)),form,texto(`${estoque} garrafas em estoque${estoqueAtacado ? ` (${estoqueAtacado} de atacado)` : ''} · Preço de referência ${reais(precoReferencia)}`));
  }

  adega(s) {
    const comuns = cotarMercado(s,'vinho',false).estoque;
    const { temperatura,umidade,bonus } = condicoesAdega(s);
    const lotes = [...s.paraAdega.map(lote => ({ lote, estado:'Aguardando turno' })),
      ...s.liberando.map(lote => ({ lote, estado:`${POSICOES_ADEGA[lote.modulo]?.nome ?? 'Barris'} · pronto no dia ${lote.dia}` }))];
    const guardadas = Object.values(s.modulosAdega).reduce((n,m) => n+m.estoque.reduce((q,l) => q+l.qtd,0),0);
    const painel = this.painelAdega ?? 'lotes';
    const abas = h('div',{class:'jogo-compras-tabs',role:'group','aria-label':'Gestão da adega'},
      ...[['lotes','Maturação'],['armazenamento','Armazenamento'],['clima','Clima e manutenção']].map(([id,rotulo]) =>
        bt(rotulo,() => { this.painelAdega = id; this.render(); this.focar(`adega-${id}`); },
          {'aria-pressed':String(painel === id),'data-jogo-foco':`adega-${id}`})));
    return h('div',{class:'jogo-pilha'},
      section('Adega do mercado',h('div',{class:'jogo-indicadores'},dado('Vinhos comuns',`${comuns} garrafas`),
        dado('Em maturação',L(s.liberando)),dado('Safras guardadas',`${guardadas} garrafas`)),
        h('div',{class:'jogo-acoes jogo-acoes-adega'},bt('Descer à adega',() => this.visitar('adega'),{tipo:'jogo-principal'}),
          bt(s.turnos.adega ? 'Turno reservado' : 'Assumir turno na adega',() => this.acao(() => trabalhar(s,'adega')),
            {disabled:!!s.turnos.adega || Object.values(s.turnos).filter(Boolean).length >= 2}))),
      abas,
      painel === 'clima' && section('Clima e manutenção',h('div',{class:'jogo-indicadores'},
        dado(s.equipamentos.higrometro ? 'Temperatura' : 'Temperatura estimada',`${temperatura} °C`),dado('Umidade',`${umidade}%`),
        dado('Bônus na maturação',`+${bonus} qualidade`)),
        h('div',{class:'jogo-acoes jogo-acoes-adega'},bt('Equipar adega',() => this.abrirCompras('equipamentos','adega')),bt('Limpeza e manutenção',()=>this.irTab('higiene')))),
      painel === 'armazenamento' && this.organizarAdega(s),
      painel === 'lotes' && section('Lotes de maturação',lotes.length ? lotes.map(({lote,estado}) => h('div',{class:'jogo-linha'},
        h('strong',{},BARRIS_VINHO[lote.barril].nome),h('span',{},lote.safra ? `Safra do dia ${lote.safra} · ${L([lote])}` : L([lote])),h('span',{},estado)))
        : texto('Os lotes escolhidos para amadurecer em madeira passam pela adega depois da análise.')));
  }

  organizarAdega(s) {
    const livres = Object.entries(POSICOES_ADEGA).filter(([id]) => !s.modulosAdega[id]);
    const vinhos = s.garrafas.filter(l => l.bebida === 'vinho');
    const rotulo = l => `${l.safra ? `Safra do dia ${l.safra}` : 'Safra sem registro'} · ${l.nomeSafra || l.variante || BARRIS_VINHO[l.barril]?.nome} · ${GARRAFAS_VINHO[l.garrafa].nome} · ${l.qtd} un.`;
    const transferir = (local,lista,guardar,limite) => {
      const acao = guardar ? 'Guardar' : 'Repor na loja';
      const id = `safras-${local}-${guardar ? 'guardar' : 'repor'}`;
      const lote = h('select',{id,required:true},...lista.map(l => h('option',{value:chaveGarrafas(l)},rotulo(l))));
      const qtd = h('input',{id:`${id}-qtd`,type:'number',min:1,value:1,step:1,required:true});
      const ajustar = () => { qtd.max = Math.min(limite,lista[lote.selectedIndex].qtd); qtd.value = Math.min(Number(qtd.value) || 1,Number(qtd.max)); };
      lote.onchange = ajustar;
      ajustar();
      return h('form',{class:'jogo-form jogo-safras',onsubmit:e => {
        e.preventDefault();
        this.acao(() => transferirSafra(s,local,lote.value,Number(qtd.value),guardar),'Confira o estoque e o espaço disponível.');
      }},h('label',{for:id},guardar ? 'Safra da loja' : 'Safra guardada',lote),h('label',{for:qtd.id},'Quantidade',qtd),
      h('button',{type:'submit',class:'bt mini'},acao));
    };
    const posicoes = Object.entries(POSICOES_ADEGA).map(([local,pos]) => {
      const modulo = s.modulosAdega[local];
      if (!modulo) {
        const tipos = h('select',{id:`modulo-${local}`},...Object.entries(MODULOS_ADEGA).map(([id,d]) =>
          h('option',{value:id,disabled:s.caixa < d.custo},`${d.nome} · ${dinheiro.format(d.custo)}`)));
        return h('article',{class:'jogo-decor-item'},h('strong',{},pos.nome),h('label',{for:tipos.id},'Instalar módulo',tipos),
          bt('Comprar e instalar',() => this.acao(() => instalarModuloAdega(s,local,tipos.value)),
            {disabled:!Object.values(MODULOS_ADEGA).some(d => s.caixa >= d.custo),'aria-label':`Instalar módulo em ${pos.nome.toLowerCase()}`}));
      }
      const def = MODULOS_ADEGA[modulo.tipo];
      const ocupado = ocupacaoAdega(s,local), espaco = def.capacidade-ocupado;
      return h('article',{class:'jogo-decor-item'},h('strong',{},pos.nome),texto(`${def.nome} · ${decimal.format(ocupado)} de ${def.capacidade} ${def.unidade}`),
        modulo.tipo !== 'barris' && espaco > 0 && vinhos.length > 0 && transferir(local,vinhos,true,espaco),
        modulo.estoque.length > 0 && transferir(local,modulo.estoque,false,Infinity),
        livres.length > 0 && h('details',{},h('summary',{},'Mover módulo'),
          ...livres.map(([id,destino]) => bt(destino.nome,() => this.acao(() => moverModuloAdega(s,local,id)),{tipo:'mini','aria-label':`Mover módulo de ${pos.nome.toLowerCase()} para ${destino.nome.toLowerCase()}`}))));
    });
    return section('Armazenamento da adega',texto('Os barris recebem lotes para maturação. Use as estantes ou a colmeia para guardar garrafas por safra e repô-las na loja.'),
      h('div',{class:'jogo-decor-grid'},...posicoes));
  }

  degustacao(s) {
    if (posicaoDecoracao(s,'degustacao').guardado) return section('Mesa de degustação',texto('Retire a mesa do depósito para servir amostras.'),
      bt('Organizar loja',() => this.abrirOrganizacao('mercado')));
    if (!s.decoracoes.degustacao) return section('Mesa de degustação',texto('Instale a mesa para servir amostras.'),
      bt('Ver decorações',() => this.abrirCompras('decoracao','todos','decor-degustacao')));
    const nome = lote => `${lote.nomeSafra || lote.variante || GARRAFAS_VINHO[lote.garrafa]?.nome}${lote.safra ? ` · Safra do dia ${lote.safra}` : ''}`;
    const vinhos = s.garrafas.filter(l => l.bebida === 'vinho');
    const selecao = h('select',{id:'jogo-safra-degustacao'},...vinhos.map(l => h('option',{value:chaveGarrafas(l)},`${nome(l)} · ${l.qtd} un.`)));
    return h('div',{class:'jogo-pilha'},section('Mesa de degustação',texto('Separe uma garrafa do estoque para servir oito amostras. A mesa comporta até três vinhos.'),
      vinhos.length ? h('div',{class:'jogo-form'},h('label',{for:selecao.id},'Vinho para degustação',selecao),
        bt(rotuloIcone('Colocar amostras','wineGlass'),() => this.acao(() => prepararAmostrasMesa(s,selecao.value),'Confira as garrafas de vinho e o espaço disponível na mesa.')))
        : texto('Nenhum vinho disponível no estoque da loja.')),
      section(h('span',{class:'menu-rotulo-icone'},rotuloIcone('Vinhos na mesa','bottle',19)),s.amostrasMesa.length ? s.amostrasMesa.map(a => h('div',{class:'jogo-linha'},h('strong',{},nome(a.lote)),
        h('span',{},`${a.porcoes} ${a.porcoes === 1 ? 'amostra' : 'amostras'}`),
        bt('Descartar sobras',() => this.acao(() => retirarAmostrasMesa(s,chaveGarrafas(a.lote))),{tipo:'mini',title:'Retira as amostras restantes deste vinho'})))
        : texto('Escolha um vinho para começar a servir.')));
  }

  terminal(s) {
    const mercado = this.app.estacao?.mercado;
    return h('div',{class:'jogo-pilha'},section('Computador do caixa',
      h('div',{class:'jogo-indicadores'},dado('Vendas hoje',s.movimentoDia.vendidas),dado('Ganhos hoje',valorMovimento(s.movimentoDia.entradas,'ganho')),
        dado('Estoque à venda',`${cotarMercado(s).estoque} garrafas`)),
      texto(mercadoAberto(s) ? mercado?.manual ? 'Balcão sob sua responsabilidade.' : 'Atendimento automático.' : 'Mercado fechado.'),
      mercado && mercadoAberto(s) && bt(mercado.manual ? 'Deixar balcão' : 'Assumir balcão',() => {
        if (mercado.manual) mercado.liberarBalcao();
        else mercado.usar();
        this.ui.fecharModal();
      }),bt(rotuloIcone('Histórico diário','chart'),() => this.irTab('relatorios'))));
  }

  venderPedido(pedido, automatico = false) {
    const s = this.dados.atual;
    const anterior = s.eventos[0];
    const qtd = vender(s,pedido.qtd,pedido.envelhecido,pedido.bebida,!automatico,pedido.degustou,pedido.chaveLote??null,pedido.afinidade??null,pedido.avaliacaoVisita??null);
    if (qtd) this.persistir();
    if (!automatico) toast(qtd ? `${pedido.nome} comprou ${qtd} · ${BEBIDAS[pedido.bebida].nome} · ${reais(qtd*s.precos[pedido.bebida])}.` : 'Venda indisponível.');
    else if (anterior !== s.eventos[0]) toast(s.eventos[0].titulo);
    return qtd;
  }

  registrarFalta(bebida,motivo) {
    if (opinarEstoque(this.dados.atual,bebida,motivo)) {
      this.persistir();
      toast(this.dados.atual.eventos[0].nota);
    }
  }

  registrarDemora() {
    if (opinarDemora(this.dados.atual)) {
      this.persistir();
      toast(this.dados.atual.eventos[0].nota);
    }
  }

  atualizarAtividadeMercado(resumo) {
    if (this.atividade === resumo) return;
    this.atividade = resumo;
    const mercado = this.app.local === 'mercado' && this.app.estacao?.mercado;
    if (mercado && !mercado.manual && !this.dados.atual?.salaoFestas?.ativo && mercado.setor() === 'mercado') this.hud.legenda(resumo);
  }

  configurarVinho(s) {
    const holder=h('div',{class:'jogo-pilha'});
    this.corpo.append(holder);
    const corpo = h('div',{});
    const escolha = h('select',{id:'vinho-safra-perfil',name:'vinho-safra-perfil',onchange:mostrar});
    const nota = h('p',{class:'jogo-texto'});
    const safraId = this.vinhoPerfilSafra ?? '';
    const lista = listarSafras(s).filter(l=>l.bebida==='vinho');
    escolha.append(h('option',{value:''},'Padrão da vinícola'),
      ...lista.map(l=>h('option',{value:String(l.id),selected:String(l.id)===safraId},l.nome+' · #'+l.id+' · dia '+l.dia)));
    function mostrar() {
      const l = listarSafras(s).find(o=>o.bebida==='vinho'&&String(o.id)===escolha.value);
      if(l) jogo.vinhoPerfilSafra=String(l.id); else jogo.vinhoPerfilSafra='';
      const editavel=!l||l.etapa==='fila';
      nota.textContent=l?(editavel?'Só esta safra muda. A receita geral e os outros lotes ficam como estão.':'Este é o perfil registrado da safra. Depois que o preparo começa, o perfil fica somente para consulta.'):'Use como ponto de partida para novos lotes. Alterar o padrão não muda safras já cadastradas.';
      limpar(corpo).append(painelVinho({ler:()=>l?.perfil??s.perfil,estilo:l?.estilo??s.tipo,
        lote:l?{nomeSafra:l.nome,safra:l.dia,loteId:l.id}:undefined,idade:l?.idade??(!l?s.receitas.vinho?.idade:undefined),
        jogo:true,marca:s.nome,escolherAmostra:!l,somenteLeitura:!editavel,tituloBotao:l?'Salvar perfil desta safra':'Salvar padrão da vinícola',
        salvar:perfil=>{
          if(l){if(!editarPerfilSafra(s,l.id,perfil))return false;}
          else {s.perfil=perfil;if(s.receitas.vinho)s.receitas.vinho.barril=perfil.barril;}
          jogo.persistir();return true;
        }}));
    }
    const jogo=this;
    limpar(holder).append(h('div',{class:'jogo-card'},h('div',{class:'jogo-form'},h('label',{for:escolha.id},'Perfil de vinho',escolha)),nota),corpo);
    mostrar();
  }

  personagem() {
    const p = this.dados.personagem;
    if (!criarExplorador) {
      import('../estacoes/explorador_quimicraft.js').then(m => {
        criarExplorador = m.criarExplorador;
        if (this.tab === 'personagem') this.render();
      }).catch(erro => { console.error(erro); toast('O personagem não carregou. Tente abrir a página de novo.'); });
      return h('p',{class:'jogo-texto',role:'status'},'Preparando o personagem…');
    }
    if (!this.previaPersonagem) {
      const vista = previa3D('Prévia do personagem. Arraste ou use as setas para girar.',{...VISTAS_PERSONAGEM.rosto,theta:Math.PI+.13});
      const rig = criarExplorador(p);
      vista.mostrar(rig.root);
      this.previaPersonagem = { vista, rig };
    }
    const { vista } = this.previaPersonagem;
    if(!EDITOR_PERSONAGEM[this.edicaoPersonagem])this.edicaoPersonagem='Rosto';
    this.vistaPersonagem ??= 'rosto';
    const opcoesEl = h('div',{class:'avatar-campos'});
    const alternarVista = h('div',{class:'avatar-alternar',role:'group','aria-label':'Enquadramento do personagem'});
    const vistaBt = Object.entries({rosto:'Aproximar rosto',corpo:'Corpo inteiro'}).map(([id,nome]) =>
      bt(nome, () => mudarVista(id),{'aria-pressed':String(id === this.vistaPersonagem)}));
    function campoAparencia(id,titulo,valor,alterar) {
      const lista = OPCOES_PERSONAGEM[id];
      if (lista[0].startsWith('#')) return h('fieldset',{class:'jogo-paleta'},h('legend',{},titulo),
        h('div',{class:'avatar-amostras'},...lista.map((cor,i) => bt('',e => {
          alterar(i);
          for (const b of e.currentTarget.parentNode.querySelectorAll('button')) b.setAttribute('aria-pressed',String(b === e.currentTarget));
        }, {tipo:'jogo-cor',style:{'--amostra':cor},title:`${titulo} ${i+1}`,'aria-label':`${titulo} ${i+1}`,'aria-pressed':String(valor === i)}))));
      const sel = h('select',{id:`avatar-${id}`,name:id,onchange:e => alterar(Number(e.target.value))},
        ...lista.map((op,i) => h('option',{value:i,selected:valor === i},op)));
      return h('label',{for:sel.id},titulo,sel);
    }
    const mudarVista = (id,theta) => {
      this.vistaPersonagem = id;
      const base=VISTAS_PERSONAGEM[id],escala=escalaAlturaPersonagem(this.dados.personagem);
      vista.enquadrar({ ...base,alvo:base.alvo*escala,distancia:base.distancia*escala,theta });
      vistaBt.forEach((b,i) => b.setAttribute('aria-pressed',String(i === Number(id === 'corpo'))));
    };
    const tabs = h('nav',{class:'avatar-alternar','aria-label':'Categorias de personalização'});
    Object.keys(EDITOR_PERSONAGEM).forEach(categoria => tabs.append(bt(categoria,e => {
      this.edicaoPersonagem = categoria;
      for (const b of tabs.querySelectorAll('button')) b.setAttribute('aria-pressed',String(b === e.currentTarget));
      mudarVista(categoria === 'Roupas'||categoria==='Corpo e idade' ? 'corpo' : 'rosto',Math.PI+.13);
      mostrarCampos();
    },{'aria-pressed':String(categoria === this.edicaoPersonagem)})));
    const mostrarCampos = () => limpar(opcoesEl).append(...Object.entries(EDITOR_PERSONAGEM[this.edicaoPersonagem]).filter(([id])=>OPCOES_PERSONAGEM[id]?.length).map(([id,titulo]) =>
      campoAparencia(id,titulo,this.dados.personagem[id],valor => {
        this.ajustarPersonagem({[id]:valor});
        if (id === 'mochila') mudarVista('corpo',.44);
        else if(id==='altura'||id==='silhueta'||id==='idade')mudarVista(this.vistaPersonagem);
      })));
    const nome = h('input',{id:'nome-explorador',name:'nome',value:p.nome,maxlength:32,onchange:e => this.ajustarPersonagem({nome:e.target.value})});
    alternarVista.append(...vistaBt);
    mostrarCampos();
    mudarVista(this.vistaPersonagem);
    return h('div',{class:'jogo-personagem'},h('section',{class:'jogo-card avatar-previa'},h('h3',{},'Seu personagem'),vista.el,alternarVista,
      texto('Arraste para girar ou use as setas no teclado.')),
      section('Aparência',h('div',{class:'avatar-identidade'},h('label',{for:nome.id},'Nome',nome),
        bt('Sortear aparência',() => {
          this.ajustarPersonagem(Object.fromEntries(Object.entries(OPCOES_PERSONAGEM).map(([id,opcoes]) => [id,Math.floor(Math.random()*opcoes.length)])));
          mostrarCampos();mudarVista(this.vistaPersonagem);
        })),tabs,opcoesEl,
      h('h4',{},'EPIs em uso'),texto(Object.keys(EPIS).filter(id => p.epis[id]).map(id => EPIS[id]).join(', ') || 'Equipe no laboratório.')));
  }

  partidas() {
    const {atual,slotAtual,slots,legado} = this.dados;
    const novo = i => { this.slotNovo = i; this.irTab('novo','nome-vinicola'); };
    const livre = slots.findIndex(slot => !slot);
    const linhas = slots.map((slot,i) => {
      if (!slot && i !== livre) return null; // um espaço livre por vez basta
      const emJogo = !!atual && i === slotAtual, data = slot?.data && new Date(slot.data), jogo = emJogo ? atual : slot?.jogo;
      if (!slot) return h('li',{class:'partida vazia'},
        h('button',{type:'button',class:'partida-abrir','data-jogo-foco':`novo-slot-${i}`,onclick:() => novo(i)},h('strong',{},'Nova vinícola'),h('span',{},'Comece do zero')),
        atual && bt('Copiar a partida atual para cá',() => this.salvarSlot(i),{tipo:'mini'}));
      return h('li',{class:'partida'},
        h('button',{type:'button',class:'partida-abrir',onclick:() => emJogo ? this.ui.fecharModal() : this.carregarSlot(i),'aria-label':`${emJogo ? 'Continuar' : 'Carregar'} ${jogo.nome}, dia ${jogo.dia}`},
          h('strong',{},jogo.nome),h('span',{},`Dia ${jogo.dia} · ${reais(jogo.caixa)}`),
          h('small',{},emJogo ? 'Partida atual' : data && Number.isFinite(data.getTime()) ? h('time',{datetime:data.toISOString()},`Salva em ${dataSave.format(data)}`) : '')),
        h('div',{class:'jogo-acoes'},bt('Recomeçar',() => novo(i),{tipo:'mini','data-jogo-foco':`novo-slot-${i}`,'aria-label':`Recomeçar no lugar de ${jogo.nome}`}),
          atual && !emJogo && bt('Copiar para cá',() => this.salvarSlot(i),{tipo:'mini','aria-label':`Copiar a partida atual por cima de ${jogo.nome}`})));
    });
    return h('div',{},h('ul',{class:'partidas'},...linhas.filter(Boolean)),
      h('p',{class:'capitulo-extras'},'O jogo salva sozinho. ',!atual && h('button',{type:'button',class:'elo','data-jogo-foco':'abrir-personagem',onclick:() => this.irTab('personagem')},'Personalizar personagem')),
      legado && section('Partida antiga encontrada',texto(`Recupere ${legado.jogo.nome} em um dos espaços.`),
        h('div',{class:'jogo-acoes'},...slots.map((_,i) => bt(`Recuperar no espaço ${i+1}`,() => this.recuperarSlot(i))))));
  }

  confirmarSlot(i,descricao,confirmar) {
    const anterior = this.dados.slots[i];
    if (!anterior) { confirmar(); return; }
    this.render();
    const botao = bt('Substituir partida',confirmar,{tipo:'jogo-principal'});
    this.corpo.append(section(`Substituir o espaço ${i+1}?`,texto(`${anterior.jogo.nome} será substituída ${descricao}.`),
      h('div',{class:'jogo-acoes'},botao,bt('Cancelar',() => this.irTab('saves')))));
    botao.focus();
  }

  salvarSlot(i) {
    const {atual,slotAtual,personagem} = this.dados;
    if (!atual || i === slotAtual) return;
    this.confirmarSlot(i,'por uma cópia da partida atual',() => {
      const partida = {jogo:structuredClone(atual),personagem:structuredClone(personagem),data:new Date().toISOString()};
      if (!this.persistir(this.dados,{copia:{i,partida}})) return;
      this.render();
      toast(`Cópia salva no espaço ${i+1}.`);
    });
  }

  carregarSlot(i) {
    const slot = this.dados.slots[i];
    if (slot && !this.ativarSlot(i,progressoValido(slot.jogo),slot.personagem)) toast('Não foi possível abrir esta partida.');
  }

  recuperarSlot(i) {
    const slot = this.dados.legado;
    if (!slot) return;
    this.confirmarSlot(i,'pelo salvamento automático anterior',() => {
      if (this.ativarSlot(i,progressoValido(slot.jogo),slot.personagem,true)) toast(`Partida recuperada no espaço ${i+1}.`);
    });
  }

  ativarSlot(i,jogo,personagem,recuperarLegado = false) {
    if (!jogo || !Number.isInteger(i) || i < 0 || i >= this.dados.slots.length) return false;
    const dados = {...this.dados,atual:jogo,slotAtual:i,personagem:normalizarPersonagem(personagem)};
    if (!this.persistir(dados,{recuperarLegado})) return false;
    this.encerrarVisita(false);
    this.dados = dados;
    this.atualizarEm = null;
    this.categoriaCompras = 'equipamentos';
    this.filtroCompras = 'todos';
    this.filtroEquipe = 'todos';
    this.bebidaPreco = null;
    this.painelAdega = 'lotes';
    this.diaRelatorio = null;
    this.feedbackConcurso=null;
    this.eventoPausado=null;
    this.ultimoHudVisita=null;
    this.hud.reiniciar();
    this.ativo=true;
    this.visitar('mercado');
    return true;
  }

  async visitar(id) {
    if (this.entrando || !this.dados.atual || !SETORES_MAPA[id]) return;
    this.entrando = true;
    const app = this.app;
    this.ativo = true;
    this.ui.fecharModal(true);
    try {
      if (this.campusPausado) this.voltarCampus();
      if (app.local !== 'mercado') {
        const s = this.dados.atual;
        const andamento = (texto,progresso) => app.emitir('carregandoLab',{titulo:s.nome,texto,progresso,dica:'E interage com o que está à sua frente. M abre o mapa. Esc abre o menu.'});
        andamento('Abrindo as portas da vinícola…',.03);
        // Deixa a cartela ser pintada antes do trabalho pesado.
        await new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(ok)));
        if (!this.ativo) return;
        app.motor.anteciparCampus();
        const [{montarMercado},laboratorio] = await Promise.all([import('../estacoes/mercado_vinicola.js'),app.prepararLab(() => new Promise(ok => setTimeout(ok,0)))]);
        if (!this.ativo) return;
        app.motor.adiantar(laboratorio.grupo);
        andamento('Montando os prédios…',.25);
        if (!this.origem) this.iniciarVisita();
        const cena = await montarMercado(app,this,id,laboratorio,f => andamento('Montando os prédios…',.25+f*.4));
        if (!this.ativo || s !== this.dados.atual) {
          cena.mercado.separarLab();
          app.motor.montarEstacao(cena,false);
          app.motor.montarEstacao(app.estacao,true);
          return;
        }
        app.local = 'mercado';
        app.estacao = cena;
        app.motor.montarEstacao(app.estacao,false);
        app.emitir('local');
        app.estacao.explorador.alternar(true);
        this.ui.abaMovel('cena');
        this.renderVisita();
        app.motor.aoAquecer = f => andamento('Acendendo as luzes…',.65+f*.35);
        try { await app.motor.pronto(); } finally { app.motor.aoAquecer = null; }
        if (!this.ativo || app.estacao !== cena) return;
        await app.motor.ensaiarVoltas();
        if (!this.ativo || app.estacao !== cena) return;
        if (!this.viuControles) {
          this.viuControles = true;
          setTimeout(() => { this.dicaControles.hidden = false; },3700);
          setTimeout(() => { this.dicaControles.hidden = true; },14000);
        }
        cartela(s.nome,this.horaJogo());
      } else {
        await corte(() => {
          app.estacao.mercado.irPara(id);
          this.ui.abaMovel('cena');
          this.renderVisita();
        });
        cartela(SETORES_MAPA[id].nome,this.horaJogo());
      }
    } catch (erro) {
      console.error(erro);
      this.encerrarVisita(false);
      this.abrir('gestao');
      toast('Não foi possível abrir a vinícola em 3D. O menu continua funcionando.');
    } finally {
      app.emitir('carregandoLab');
      this.entrando = false;
    }
  }

  async abrirBancadaCompleta() {
    const app = this.app;
    if (this.entrando || app.local !== 'mercado') return;
    this.entrando = true;
    this.campusPausado = app.estacao;
    app.estacao.explorador.alternar(false,{focar:false});
    app.estacao.mercado.separarLab();
    try {
      await app.abrirLab();
      if (app.local === 'lab') this.ui.abaMovel('cena');
      else this.voltarCampus();
    } finally { this.entrando = false; }
  }

  voltarCampus() {
    if (!this.campusPausado) return;
    const app = this.app;
    app.estacaoLab?.explorador?.alternar(false,{focar:false});
    app.motor.montarEstacao(null,false);
    app.local = 'mercado';
    app.estacao = this.campusPausado;
    this.campusPausado = null;
    app.estacao.mercado.recolocarLab();
    app.motor.montarEstacao(app.estacao,false);
    app.emitir('local');
    app.estacao.explorador.alternar(true);
    this.ui.abaMovel('cena');
  }

  iniciarVisita() {
    const app = this.app;
    const modoCaminhada = app.local === 'lab' && !!app.estacaoLab?.explorador?.ativo;
    const ponto = { alvo:app.motor.desejo.alvo.clone(),...app.motor.desejo.orb };
    if (modoCaminhada) app.estacaoLab.explorador.alternar(false,{focar:false});
    this.origem = {
      app:Object.fromEntries(CAMPOS_VISITA.map(id => [id,app[id]])), ponto, modoCaminhada,
      amostra:app.lab.amostraId, instrumento:app.lab.instr, leitura:app.lab.pendente,
    };
    app.motor.montarEstacao(null,false);
    Object.assign(app,{ lotes:new Map(),estados:new Map(),amostras:[],ensaios:[],decisoes:[],log:[],tSim:0,acel:60,processoAtivo:false,
      rota:null,rotaMod:null,etapaIdx:0,lote:null,modo:'livre',local:'fabrica',localAnterior:'fabrica',desafio:null,estacao:null,estacaoFabrica:null,camFabrica:null });
    app.lab.selecionar(null);
  }

  /** O que a tecla E faz aqui e o que mais cabe na tela. */
  acaoDoLugar(s,mercado,id) {
    const parado = !!s.concursos?.ativo || !!s.salaoFestas?.ativo, usar = nome => [nome,() => mercado.usar()];
    if (s.salaoFestas?.ativo) return {legenda:this.textoFesta(s)};
    if (id === 'mercado' && mercado.manual) {
      const p = mercado.pedido, grupo = p?.visita?.companhia?.length;
      return {
        legenda:p ? [`${p.nome} pediu ${p.qtd} de ${BEBIDAS[p.bebida].nome.toLowerCase()}${p.envelhecido ? ' envelhecido' : ''}.`,p.saudacao,p.afinidade?.texto,grupo > 0 && `Grupo de ${grupo+1} pessoas.`].filter(Boolean).join(' ') : 'Esperando o próximo cliente.',
        usar:p && !parado && ['Concluir a venda',() => mercado.concluir()],outros:[['Deixar o balcão',() => mercado.liberarBalcao()]],
      };
    }
    if (id === 'mercado') {
      const balcao = mercado.proximoBalcao();
      return {legenda:this.atividade,
        usar:balcao && usar(mercadoAberto(s) ? 'Atender no balcão' : s.fiscal.suspenso ? 'Ver a inspeção' : 'Fazer compras'),
        outros:balcao && s.equipamentos.caixa > 0 ? [['Computador do caixa',() => this.abrir('terminal')]] : []};
    }
    if (id === 'praca') {
      const venda = ultimaVendaPraca(s);
      return {usar:usar(NESTE_LUGAR.praca.usar),legenda:venda && s.tempo-venda.tempo < 25 ? `Última compra: ${PRODUTOS_FERMENTADOS[venda.produto].nome}.` : ''};
    }
    const outros = [];
    if (id === 'lab') outros.push(['Bancada completa',() => this.abrirBancadaCompleta()]);
    if (id === 'adega' && !s.turnos.adega) outros.push(['Assumir o turno',() => this.acao(() => trabalhar(s,'adega')),Object.values(s.turnos).filter(Boolean).length >= 2]);
    return {usar:NESTE_LUGAR[id]?.usar && usar(NESTE_LUGAR[id].usar),outros};
  }

  objetivo(s) {
    const noMenu = ir => () => { this.abrir('gestao'); ir(); };
    const pendente = eventoGestaoPendente(s);
    if (pendente) return {aviso:true,rotulo:'Decisão pendente',texto:pendente.titulo,ir:() => this.abrir('eventos')};
    if (s.concursos?.ativo) return {aviso:true,rotulo:'Concurso em andamento',texto:'O relógio espera a prova terminar.',ir:() => this.abrir('concursos')};
    if (s.tutorial === 'ativo') {
      const g = this.passoDoGuia(s);
      return {rotulo:g.rotulo,texto:g.titulo,ir:['venda','feito'].includes(g.passo) ? () => this.abrir('gestao') : noMenu(g.ir)};
    }
    const p = this.proximoPasso(s);
    return p && {aviso:s.fiscal.suspenso,rotulo:'Próximo passo',texto:p.texto,ir:noMenu(p.ir)};
  }

  renderVisita() {
    // A bancada tem seus próprios controles; não redesenhe o pavilhão 3D atrás dela a cada entrega.
    if (!(this.menuAberto&&this.tab==='concursos')) this.app.motor.invalidarQuadroMenu();
    const s = this.dados.atual, {hud} = this;
    const mercado = this.app.local === 'mercado' && this.app.estacao?.mercado;
    this.controlesMercado.hidden = !mercado;
    hud.raiz.hidden = !mercado || !!this.editor3D;
    if (!mercado || !s) {
      this.ultimoHudVisita = null;
      this.atividade = '';
      return;
    }
    mercado.sincronizar();
    const id = mercado.setor(), lugar = this.acaoDoLugar(s,mercado,id), objetivo = this.objetivo(s);
    const estado = [id,s.caixa,objetivo?.rotulo,objetivo?.texto,lugar.legenda,lugar.usar?.[0],...(lugar.outros ?? []).flatMap(o => [o[0],!!o[2]])];
    if (!mudouHudVisita(this.ultimoHudVisita,estado)) { hud.hora(); return; }
    this.ultimoHudVisita = estado;
    hud.atualizar({nome:id === 'mercado' ? s.nome : SETORES_MAPA[id]?.nome ?? 'Pátio da vinícola',valor:s.caixa,objetivo,aviso:objetivo?.aviso,...lugar});
  }

  quadro(anim) {
    if (anim.frameFixo == null) this.atualizarRelogio();
  }

  encerrarVisita(abrirGestao = true) {
    this.sairOrganizacao();
    const origem = this.origem;
    if (!origem) return;
    if (this.campusPausado) this.voltarCampus();
    this.app.estacao?.explorador?.alternar(false,{focar:false});
    this.app.estacao?.mercado?.separarLab();
    this.app.estacaoLab?.atualizarEquipamentos(null);
    this.origem = null;
    this.renderVisita();
    const app = this.app;
    app.motor.montarEstacao(null,app.local !== 'lab');
    Object.assign(app,origem.app);
    app.motor.montarEstacao(app.estacao,false);
    app.motor.irPara(origem.ponto,true);
    app.lab.instr = origem.instrumento;
    app.lab.selecionar(origem.amostra);
    app.lab.pendente = origem.leitura;
    app.emitir('local');
    if (origem.modoCaminhada) app.estacaoLab.explorador.alternar(true);
    if (abrirGestao && !app.lote) this.abrir('gestao');
    else if (abrirGestao) {
      this.ativo = false;
      this.atualizarEm = null;
      this.persistir();
      this.dados.atual = this.dados.slotAtual = null;
    }
  }
}
