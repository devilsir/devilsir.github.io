import { h, limpar, toast } from './dom.js';
import { previa3D } from './previa_3d.js';
import { icone } from './icones.js';
import { criarExplorador, EPIS, normalizarPersonagem, OPCOES_PERSONAGEM } from '../estacoes/explorador_quimicraft.js';
import { mapaVinicola3D } from '../estacoes/vinicola_cenas.js';
import { equipe3D } from '../estacoes/pessoas_vinicola.js';
import { controlesPrimeiraPessoa } from './controle_primeira_pessoa.js';
import { passoInicial } from './guia_jogo.js';
import { marcarPasso } from './tutorial.js';
import { BARRIS_VINHO } from '../sim/vinho_perfis.js';
import { AMPLIACOES_MERCADO, BEBIDAS, CAIXA_INICIAL, DECORACOES, efeitosDecoracao, EQUIPAMENTOS, precoDecoracao, precoEquipamento, SUPRIMENTOS } from '../sim/catalogo_jogo.js';
import { ENTRADA_MERCADO, MOVEIS_MERCADO, POSICOES_MERCADO, posicaoDecoracao, posicaoDisponivel } from '../sim/layout_mercado.js';
import { atividadeFuncionario, avancarVinicola, ampliarMercado, comprarDecoracao, comprarEquipamento, comprarInsumo, comprarMaterial, condicoesAdega, contratar, cotarMercado, dispensar,
  ESTILOS_VINICOLA, gravarVinicola, higienizar, lerVinicola, mercadoAberto, moverDecoracao, novaVinicola, opinarDemora, opinarEstoque, passarDia,
  MAX_TREINAMENTO, pedirReinspecao, precoTreinamento, progressoValido, SEGUNDOS_DIA, SETORES, trabalhar, treinar, vender } from '../sim/vinicola.js';

const dinheiro = new Intl.NumberFormat('pt-BR', { style:'currency', currency:'BRL', maximumFractionDigits:2 });
const decimal = new Intl.NumberFormat('pt-BR', { maximumFractionDigits:1 });
const L = lotes => `${decimal.format(lotes.reduce((s,l) => s + l.litros, 0))} L`;
const CAMPOS_VISITA = ['lotes','estados','amostras','ensaios','decisoes','log','tSim','acel','processoAtivo','rota','rotaMod',
  'etapaIdx','lote','modo','local','localAnterior','desafio','estacao','estacaoFabrica','camFabrica'];
const ICONES = { gestao:'chart', compras:'cube', equipe:'people', mercado:'market', eventos:'flag', adega:'barrel', vinho:'bottle', personagem:'compass', saves:'clipboard', campo:'grape', cantina:'factory', lab:'flask' };
const ETAPA_PRODUCAO = { vinho:2, cerveja:4, cachaca:2, refrigerante:4, hidromel:2, uisque:7, vodca:1, gim:2 };
const NAVEGACAO = { gestao:'Visão geral', compras:'Compras', equipe:'Equipe', mercado:'Mercado', personagem:'Personagem',
  adega:'Adega', eventos:'Eventos', vinho:'Perfil do vinho', saves:'Partidas' };
const ABAS_COMPRAS = { equipamentos:'Equipamentos', insumos:'Insumos', decoracao:'Decoração' };
const EDITOR_PERSONAGEM = {
  'Rosto': { rosto:'Formato do rosto', olhos:'Formato dos olhos', iris:'Cor dos olhos', pele:'Tom de pele',
    sobrancelha:'Formato das sobrancelhas', nariz:'Formato do nariz', boca:'Expressão da boca', labios:'Formato dos lábios', marcas:'Marcas faciais' },
  'Cabelo e barba': { cabeloEstilo:'Penteado', cabelo:'Cor do cabelo e da barba', barba:'Estilo da barba' },
  'Roupas': { roupa:'Traje', silhueta:'Silhueta', uniforme:'Cor do traje', detalheRoupa:'Cor dos detalhes',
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
const section = (titulo,...conteudo) => h('section',{class:'jogo-card'},h('h3',{},titulo),...conteudo);
const texto = (valor) => h('p',{class:'jogo-texto'},valor);

export class Jogo {
  constructor(app, ui) {
    this.app = app;
    this.ui = ui;
    this.dados = lerVinicola();
    this.dados.personagem = normalizarPersonagem(this.dados.personagem);
    this.tab = 'gestao';
    this.ativo = false;
    this.atualizarEm = null;
    this.ultimoSaveTempo = 0;
    this.visitas = {};
    this.hud = h('aside',{class:'jogo-visita-hud',hidden:true,'aria-label':'Visita da vinícola'});
    this.atividadeMercado = h('span',{class:'jogo-atividade-mercado',role:'status',hidden:true});
    this.controlesMercado = h('div',{class:'walk-controls',hidden:true},
      h('span',{class:'walk-instrucao'},'WASD · Arraste para olhar · E interagir · C agachar · Espaço pular · Z zoom'),
      controlesPrimeiraPessoa(() => app.local === 'mercado' ? app.estacao.explorador : null));
    document.getElementById('cena').append(this.hud,this.controlesMercado);
    app.on((tipo) => { if (['local','etapa','reset','concluida'].includes(tipo)) this.renderVisita(); });
    const salvarTempo = () => { if (this.ativo && this.dados.atual) gravarVinicola(this.dados); };
    document.addEventListener('visibilitychange',() => {
      this.atualizarEm = null;
      if (document.hidden) salvarTempo();
    });
    window.addEventListener('pagehide',salvarTempo);
  }

  persistir() {
    const gravou = gravarVinicola(this.dados);
    if (!gravou) toast('O navegador não conseguiu gravar o progresso local.');
    return gravou;
  }

  ajustarPersonagem(mudancas) {
    this.dados.personagem = normalizarPersonagem({ ...this.dados.personagem, ...mudancas });
    this.persistir();
    if (this.previaPersonagem) {
      this.previaPersonagem.rig.aplicar(this.dados.personagem);
      this.previaPersonagem.vista.desenhar();
    }
  }

  abrir(tab = this.tab) {
    this.ativo = true;
    this.tab = tab;
    const caixa = this.ui.modal('Minha vinícola',true,'',() => this.fecharGestao());
    caixa.classList.add('modal-vinicola');
    this.corpo = h('div', { class:'jogo' });
    caixa.append(this.corpo);
    this.render();
  }

  fecharGestao() {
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
    if (this.dados.atual) this.persistir();
    this.ativo = false;
    this.atualizarEm = null;
    this.encerrarVisita(false);
  }

  irTab(tab, foco) {
    this.tab = tab;
    this.render();
    this.focar(foco ?? `nav-${tab}`);
  }

  focar(id) {
    const alvo = this.corpo.querySelector(`[data-jogo-foco="${id}"]`);
    if (!alvo || alvo.disabled) return false;
    alvo.focus();
    return true;
  }

  abrirCompras(categoria = 'equipamentos', setor = 'todos', item, naCena = false) {
    this.categoriaCompras = categoria;
    this.filtroCompras = setor;
    if (naCena) this.abrir('compras');
    else this.irTab('compras',item);
    if (naCena && item) this.focar(item);
  }

  acao(fn, falha) {
    const s = this.dados.atual;
    const anterior = s?.tutorial === 'ativo' && passoInicial(s);
    const foco = document.activeElement?.dataset.jogoFoco;
    if (fn() === false) { toast(falha || 'A ação não está disponível.'); return; }
    const gravou = this.persistir();
    this.renderVisita();
    this.render();
    if (this.corpo?.contains(document.activeElement)) return gravou;
    if (anterior && anterior !== passoInicial(s)) this.focar('tutorial');
    else if (foco && !this.focar(foco) && anterior) this.focar('tutorial');
    return gravou;
  }

  vendasNoLocal() {
    return this.app.local === 'mercado';
  }

  avancarDia(s) {
    const evento = s.eventos[0];
    this.acao(() => passarDia(s,{vendasNoLocal:this.vendasNoLocal()}));
    if (s.eventos[0] && s.eventos[0] !== evento) toast(s.eventos[0].titulo);
  }

  render() {
    if (!this.corpo?.isConnected) return;
    this.linhasEquipe = [];
    const s = this.dados.atual;
    const principais = s ? ['gestao','compras','equipe','mercado','personagem'] : ['gestao','personagem','saves'];
    const outras = ['adega','eventos','vinho','saves'];
    const aba = (id,nome=NAVEGACAO[id]) => bt([icone(ICONES[id],16),nome], () => this.irTab(id), {
      tipo:id === this.tab ? 'jogo-ativa' : '', 'aria-current':id === this.tab ? 'page' : null, 'data-jogo-foco':`nav-${id}`,
    });
    const mais = s && h('details',{class:'jogo-mais'},h('summary',{class:'bt','data-jogo-foco':outras.includes(this.tab) ? `nav-${this.tab}` : null},
      outras.includes(this.tab) ? NAVEGACAO[this.tab] : 'Mais'),h('div',{class:'jogo-mais-opcoes'},...outras.map(id => aba(id))));
    limpar(this.corpo).append(h('nav',{class:'jogo-tabs','aria-label':'Áreas da vinícola'},
      ...principais.map(id => aba(id,!s && id === 'gestao' ? 'Início' : undefined)),mais));
    if (this.tab === 'personagem') { this.corpo.append(this.personagem()); return; }
    if (this.tab === 'saves') { this.corpo.append(this.partidas()); return; }
    if (!s) { this.corpo.append(this.inicio()); return; }

    this.corpo.append(h('section',{ class:'jogo-resumo','aria-label':'Resumo da vinícola' },
      h('div',{},h('h3',{},s.nome),h('p',{},this.relogioJogo(),` · ${BEBIDAS[s.produto].nome}`)),
      dado('Caixa',reais(s.caixa)),this.tab === 'gestao' && bt('Avançar 1 dia',() => this.avancarDia(s),{'data-jogo-foco':'avancar-dia'})));
    const exibirGuia = this.tab === 'gestao' || s.tutorial === 'ativo' && ['compras','equipe','mercado'].includes(this.tab);
    if (exibirGuia) this.corpo.append(this.guia(s));
    if (this.tab === 'equipe') this.corpo.append(this.equipe(s));
    else if (this.tab === 'compras') this.corpo.append(this.compras(s));
    else if (this.tab === 'eventos') this.corpo.append(this.eventos(s));
    else if (this.tab === 'mercado') this.corpo.append(this.mercado(s));
    else if (this.tab === 'adega') this.corpo.append(this.adega(s));
    else if (this.tab === 'vinho') this.configurarVinho(s);
    else this.corpo.append(this.gestao(s));
    if (s.tutorial === 'ativo' && exibirGuia) marcarPasso(this.alvoGuia(s));
  }

  relogioJogo() {
    return h('span',{'data-relogio-jogo':true},this.horaJogo());
  }

  horaJogo() {
    const s = this.dados.atual;
    const minutos = Math.floor(s.tempo%SEGUNDOS_DIA*(1440/SEGUNDOS_DIA));
    const hora = String(Math.floor(minutos/60)).padStart(2,'0');
    return `Dia ${s.dia} · ${hora}:${String(minutos%60).padStart(2,'0')}`;
  }

  atividadeEquipe(s,setor,pessoa) {
    return atividadeFuncionario(s,setor,pessoa,{vendasNoLocal:this.vendasNoLocal(),
      atendendo:this.app.estacao?.mercado?.emAtendimento?.()});
  }

  linhaAtividade(s,setor,pessoa) {
    const atual = this.atividadeEquipe(s,setor,pessoa);
    const rotulo = h('span',{class:'jogo-status-trabalho'},atual.texto);
    const barra = h('progress',{max:1,value:atual.progresso,hidden:atual.fase !== 'trabalho' || atual.acao === 'atender','aria-label':`Progresso de ${pessoa.nome}`});
    const el = h('div',{class:'jogo-atividade-equipe','data-fase':atual.fase},rotulo,barra);
    this.linhasEquipe.push({setor,pessoa,el,rotulo,barra});
    return el;
  }

  atualizarRelogio() {
    const s = this.dados.atual;
    if (!this.ativo || !s || document.hidden) return;
    const agora = performance.now();
    this.atualizarEm ??= agora;
    const delta = (agora-this.atualizarEm)/1000;
    if (delta < .25) return;
    this.atualizarEm = agora;
    const evento = s.eventos[0];
    const mudou = avancarVinicola(s,Math.min(delta,2),{vendasNoLocal:this.vendasNoLocal()});
    if (mudou || agora-this.ultimoSaveTempo >= 5000) {
      this.ultimoSaveTempo = agora;
      gravarVinicola(this.dados);
    }
    if (mudou) {
      this.painelDesatualizado = true;
      if (this.vendasNoLocal()) this.renderVisita();
      if (s.eventos[0] !== evento && s.eventos[0]) toast(s.eventos[0].titulo);
    }
    const modalVisivel = this.corpo?.isConnected && !this.corpo.closest('#modal')?.hidden;
    if (modalVisivel && this.painelDesatualizado && ['gestao','equipe','compras','adega','mercado','eventos'].includes(this.tab) &&
        !document.activeElement?.matches('input,select,textarea') && !this.corpo.querySelector('.jogo-mais[open]')) {
      const foco = this.corpo.contains(document.activeElement) && document.activeElement.dataset.jogoFoco;
      this.painelDesatualizado = false;
      this.render();
      if (foco) this.focar(foco);
    }
    const hora = this.horaJogo();
    for (const relogio of this.hud.querySelectorAll('[data-relogio-jogo]')) relogio.textContent = hora;
    if (!modalVisivel) return;
    for (const relogio of this.corpo.querySelectorAll('[data-relogio-jogo]')) relogio.textContent = hora;
    for (const { setor,pessoa,el,rotulo,barra } of this.linhasEquipe) {
      const atual = this.atividadeEquipe(s,setor,pessoa);
      if (rotulo.textContent !== atual.texto) rotulo.textContent = atual.texto;
      el.dataset.fase = atual.fase;
      barra.hidden = atual.fase !== 'trabalho' || atual.acao === 'atender';
      if (!barra.hidden) barra.value = atual.progresso;
    }
  }

  maquete() {
    if (!this.maqueteVista) {
      this.maqueteVista = previa3D('Maquete 3D da vinícola. Arraste ou use as setas para girar.', { alvo:.30, distancia:5.35, theta:.55, elevacao:.53 });
      this.maqueteVista.mostrar(mapaVinicola3D());
    }
    const leg = h('div',{class:'jogo-maquete-leg'},icone('rotate',13),'Gire a maquete');
    return h('figure',{class:'jogo-maquete'},this.maqueteVista.el,leg);
  }

  inicio() {
    const form = h('form',{class:'jogo-inicio'});
    const nome = h('input',{id:'nome-vinicola',name:'nome',maxlength:48,placeholder:'Minha vinícola'});
    const tipo = h('select',{id:'estilo-vinicola',name:'estilo'},...Object.entries(ESTILOS_VINICOLA).map(([id,d]) => h('option',{value:id},d.nome)));
    form.append(h('h3',{},'Abra sua vinícola'),texto('Abra a loja, venda seu estoque e produza o primeiro lote com ajuda do tutorial.'),
      h('div',{class:'jogo-estoque-inicial'},dado('Caixa',reais(CAIXA_INICIAL)),dado('Vinho','24 garrafas'),dado('Uvas','48 kg')),
      h('details',{class:'jogo-config-inicio'},h('summary',{},'Configurar partida'),
        h('div',{class:'jogo-form'},h('label',{for:nome.id},'Nome da vinícola',nome),h('label',{for:tipo.id},'Primeiro vinho',tipo))),
      h('div',{class:'jogo-acoes'},h('button',{type:'submit',class:'bt jogo-principal'},'Começar com tutorial'),
        h('button',{type:'submit',value:'sem-tutorial',class:'bt'},'Começar sem tutorial')));
    form.onsubmit = (event) => {
      event.preventDefault();
      this.encerrarVisita(false);
      this.dados.atual = novaVinicola(nome.value,tipo.value);
      this.atualizarEm = null;
      if (event.submitter?.value === 'sem-tutorial') this.dados.atual.tutorial = 'ignorado';
      this.tab = 'gestao';
      this.categoriaCompras = 'equipamentos';
      this.filtroCompras = 'todos';
      this.exibirGuiaCompleto = false;
      this.acao(() => true);
      this.focar(this.dados.atual.tutorial === 'ativo' ? 'tutorial' : 'nav-gestao');
    };
    return h('div',{class:'jogo-boas-vindas'},form,this.maquete());
  }

  alvoGuia(s) {
    const alvos = { caixa:'equip-caixa', atendente:'contratar-mercado', prensa:'equip-prensa',
      lote:!s.materia.vinho ? 'insumo-vinho' : s.turnos.cantina || s.equipe.cantina ? null : 'contratar-cantina' };
    const alvo = this.corpo.querySelector(`[data-jogo-foco="${alvos[passoInicial(s)]}"]`);
    return alvo && !alvo.disabled ? alvo : null;
  }

  guia(s) {
    const ids = ['caixa','atendente','venda','prensa','lote'];
    const passo = passoInicial(s);
    if (s.tutorial !== 'ativo' && !this.exibirGuiaCompleto) return h('div',{class:'jogo-guia-reabrir'},bt('Primeiros passos',() => {
      if (s.tutorial === 'concluido') { this.exibirGuiaCompleto = true; this.render(); }
      else this.acao(() => { s.tutorial = 'ativo'; });
      this.focar('tutorial');
    },{tipo:'mini','data-jogo-foco':'reabrir-guia'}));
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
      if (s.produto !== 'vinho') {
        this.acao(() => { s.produto = 'vinho'; });
        if (!cantinaPronta && !semTurnos) localizar('turno-cantina','gestao');
        return;
      }
      if (cantinaPronta) this.visitar('cantina');
      else localizar('contratar-cantina','equipe');
    };
    const passos = {
      caixa:['Equipe o caixa','Instale o caixa e leitor de códigos em Compras para abrir o mercado.','Localizar caixa',() => equipamento('caixa')],
      atendente:['Organize o atendimento','Contrate um atendente do mercado ou reserve seu próprio turno. Os funcionários iniciam o trabalho automaticamente.',
        'Ver equipe do mercado',() => localizar('contratar-mercado','equipe')],
      venda:['Faça a primeira venda',s.fiscal.suspenso ? 'O mercado está interditado. Solicite uma reinspeção para voltar a vender.' : naLoja
        ? 'Volte à cena e aguarde um cliente terminar a compra. Você também pode assumir o balcão.' : 'O atendente começa a vender assim que chega ao caixa. Você pode acompanhar a compra na loja.',
        s.fiscal.suspenso ? 'Ver inspeção' : naLoja ? 'Voltar à loja' : 'Visitar loja',() => {
          if (s.fiscal.suspenso) this.irTab('eventos');
          else if (naLoja) this.ui.fecharModal();
          else this.visitar('mercado');
        }],
      prensa:['Equipe a cantina','Compre a prensa e o tanque de vinho para transformar as uvas em um lote.','Localizar prensa',() => equipamento('prensa')],
      lote:['Prepare o primeiro lote',!s.materia.vinho ? 'Reponha as uvas. Para colher das mudas, você precisa de um kit de plantio e de um turno na plantação.'
        : s.produto !== 'vinho' ? 'Selecione Vinho para preparar o primeiro lote com as uvas disponíveis.'
          : cantinaPronta ? 'Acompanhe o preparo na cantina ou na seção Equipe em atividade. O relógio roda sozinho.'
            : semTurnos ? 'Seus dois turnos já estão reservados. Você ainda pode contratar um operador para a cantina.'
              : 'Contrate um operador na cantina ou reserve um turno na Visão geral.',
        !s.materia.vinho ? 'Ver insumos' : s.produto !== 'vinho' ? 'Selecionar vinho'
          : cantinaPronta ? 'Visitar cantina' : 'Ver equipe da cantina',proximoLote],
      feito:['Você iniciou sua vinícola','As primeiras garrafas foram vendidas e o lote está em andamento. Quando estiver pronto para análise, use vidraria, reagentes e um turno no laboratório. Depois, compre a envasadora e as embalagens para engarrafar.',
        'Concluir tutorial',() => { this.acao(() => { s.tutorial = 'concluido'; }); this.focar('reabrir-guia'); }],
      concluido:['Próximos passos','Acompanhe o lote na Visão geral. Use Compras para equipar as próximas etapas, Equipe para delegar turnos e Mercado para visitar a loja e ajustar os preços.',
        'Fechar guia',() => { this.exibirGuiaCompleto = false; this.render(); this.focar('reabrir-guia'); }],
    };
    const [titulo,instrucao,acao,clicar] = passos[passo];
    const turnoMercado = passo === 'atendente' && bt('Reservar meu turno',() => this.acao(() => trabalhar(s,'mercado')),
      {disabled:semTurnos});
    const etapa = ids.indexOf(passo);
    return h('section',{class:'jogo-guia','aria-labelledby':'jogo-guia-titulo'},
      h('div',{class:'jogo-guia-info'},h('span',{},etapa >= 0 ? `Primeiros passos · ${etapa+1} de ${ids.length}` : 'Primeiros passos'),
        etapa >= 0 && h('progress',{value:etapa,max:ids.length,'aria-label':`${etapa} de ${ids.length} passos concluídos`})),
      h('h4',{id:'jogo-guia-titulo',tabindex:-1,'data-jogo-foco':'tutorial'},titulo),texto(instrucao),
      h('div',{class:'jogo-acoes'},bt(acao,clicar,{tipo:'jogo-principal','data-jogo-foco':'tutorial-acao'}),turnoMercado,
        s.tutorial === 'ativo' && bt('Pular tutorial',() => { this.acao(() => { s.tutorial = 'ignorado'; }); this.focar(this.tab === 'gestao' ? 'reabrir-guia' : `nav-${this.tab}`); },{tipo:'jogo-guia-sair'})));
  }

  seletorProducao(s,id) {
    return h('label',{for:id},'Bebida em produção',h('select',{id,'data-jogo-foco':id,onchange:e => this.acao(() => { s.produto = e.target.value; })},
      ...Object.entries(BEBIDAS).map(([id,b]) => h('option',{value:id,selected:s.produto === id},b.nome))));
  }

  gestao(s) {
    const todosTurnos = Object.values(s.turnos).filter(Boolean).length >= 2;
    const receita = BEBIDAS[s.produto], eq = s.equipamentos;
    const mercado = cotarMercado(s);
    const comprar = id => () => this.abrirCompras('equipamentos',EQUIPAMENTOS[id].setor,`equip-${id}`);
    const repor = id => () => this.abrirCompras('insumos','todos',`insumo-${id}`);
    const proximos = [
      s.fiscal.suspenso && ['Mercado interditado','Ver inspeção',() => this.irTab('eventos')],
      !eq.caixa && ['Instale o caixa para vender o estoque inicial.','Comprar caixa',comprar('caixa')],
      s.paraAdega.length > 0 && (!eq.barris ? ['Há vinho esperando barris.','Ver barris',comprar('barris')]
        : ['Há vinho pronto para guardar na adega.','Ver adega',() => this.irTab('adega')]),
      s.pronto.length > 0 && (!eq.envase ? ['Há bebida pronta para engarrafar.','Ver envasadora',comprar('envase')]
        : !s.suprimentos.embalagens ? ['Reponha as embalagens para engarrafar.','Ver embalagens',repor('embalagens')]
          : ['Há bebida pronta para engarrafar.','Ver cantina',() => this.focar('setor-cantina')]),
      s.fermentando.some(l => l.dia <= s.dia + 1) && (!eq.vidraria ? ['Há lotes prontos para análise.','Ver vidraria',comprar('vidraria')]
        : !s.suprimentos.analises ? ['Reponha os reagentes para analisar os lotes.','Ver reagentes',repor('analises')]
          : ['Há lotes para o próximo turno do laboratório.','Ver laboratório',() => this.focar('setor-lab')]),
      !eq[receita.equipamento] && [`Equipe a cantina para produzir ${receita.nome.toLowerCase()}.`,'Ver equipamento',comprar(receita.equipamento)],
      !s.materia[s.produto] && [`Reponha ${receita.insumo.toLowerCase()} para produzir mais.`,'Ver insumos',repor(s.produto)],
    ];
    const proximo = proximos.find(Boolean);
    const setores = Object.entries(SETORES).map(([id, setor]) => {
      const marcado = !!s.turnos[id];
      const agendar = () => this.acao(() => trabalhar(s,id),'Você já reservou este turno ou atingiu dois turnos no dia.');
      return h('article',{'data-setor':id,tabindex:-1,'data-jogo-foco':`setor-${id}`},h('div',{class:'jogo-setor-topo'},icone(ICONES[id],16),h('strong',{},setor.nome)),
        h('span',{},`${s.equipe[id]} na equipe${marcado ? ' · Seu turno reservado' : ''}`),
        h('div',{class:'jogo-acoes'},bt('Visitar',() => this.visitar(id),{'aria-label':`Visitar ${setor.nome.toLowerCase()}`}),
          bt(marcado ? 'Reservado' : 'Assumir turno',agendar,{ disabled:marcado || todosTurnos, tipo:'mini',
            'aria-label':`Assumir turno em ${setor.nome.toLowerCase()}`,'data-jogo-foco':`turno-${id}` })));
    });
    const insumo = s.materia[s.produto];
    const fases = [['grape',receita.insumo,`${decimal.format(insumo)} un.`,insumo],['factory','Preparo e análise',L(s.fermentando),s.fermentando.length],
      ['barrel','Adega',L([...s.paraAdega,...s.liberando]),s.paraAdega.length+s.liberando.length],['bottle','Pronto para envase',L(s.pronto),s.pronto.length],['market','Mercado',`${mercado.estoque} garrafas`,mercado.estoque]];
    return h('div',{class:'jogo-pilha'},
      section('Estoque e produção',h('div',{class:'jogo-filtros'},this.seletorProducao(s,'jogo-produto')),
        h('ol',{class:'jogo-fluxo'},...fases.map(([ic,titulo,quantidade,ativo]) => h('li',{class:ativo ? 'com-estoque' : ''},
        icone(ic,19),h('span',{},titulo),h('strong',{},quantidade)))),
        proximo && s.tutorial !== 'ativo' && h('div',{class:'jogo-proximo'},texto(proximo[0]),bt(proximo[1],proximo[2],{tipo:'mini'}))),
      section('Turnos e visitas',texto(`${Object.values(s.turnos).filter(Boolean).length}/2 turnos pessoais reservados para o próximo dia.`),
        h('div',{class:'jogo-setores'},...setores)),
      Object.values(s.equipe).some(Boolean) && section('Equipe em atividade',h('div',{class:'jogo-equipe-ao-vivo'},
        ...Object.entries(s.funcionarios).flatMap(([id,pessoas]) => pessoas.map(pessoa => h('article',{},
          h('strong',{},pessoa.nome),h('small',{},SETORES[id].nome),this.linhaAtividade(s,id,pessoa)))))),
      h('details',{class:'jogo-card jogo-diario-card'},h('summary',{},'Diário da vinícola'),h('ul',{class:'jogo-diario'},...s.diario.map(x => h('li',{},x)))));
  }

  equipe(s) {
    return section('Equipe e treinamento',texto('A equipe usa os equipamentos e insumos disponíveis a cada dia. Cada nível de treinamento aumenta o ritmo de trabalho em 25%.'),
      ...Object.entries(SETORES).map(([id,setor]) => h('div',{class:'jogo-funcionarios'},h('div',{class:'jogo-linha'},
        h('div',{},h('strong',{},setor.nome),h('p',{},`${setor.cargo} · ${s.equipe[id]}/4 · ${reais(setor.diaria)}/dia por pessoa`)),
        bt(`Contratar · ${reais(setor.entrada)}`,() => this.acao(() => contratar(s,id)),{disabled:s.equipe[id]>=4 || s.caixa < setor.entrada,
          'aria-label':`Contratar em ${setor.nome.toLowerCase()}`,'data-jogo-foco':`contratar-${id}`})),
        s.ultimoTurno[id] && texto(`Último turno · ${s.ultimoTurno[id]}`),
        s.funcionarios[id].map((p,i) => h('div',{class:'jogo-funcionario'},
          h('div',{},h('strong',{},p.nome),h('span',{class:'jogo-treino-nivel'},`Nível ${p.treino}/${MAX_TREINAMENTO} · ${100+p.treino*25}% do ritmo-base`),this.linhaAtividade(s,id,p)),
          h('div',{class:'jogo-acoes'},bt(p.treino === MAX_TREINAMENTO ? 'Treinamento completo' : `Treinar · ${reais(precoTreinamento(id,p))}`,
            () => this.acao(() => treinar(s,id,i)),{tipo:'mini','aria-label':`Treinar ${p.nome}`,'data-jogo-foco':`treino-${id}-${i}`,
              disabled:p.treino >= MAX_TREINAMENTO || s.caixa < precoTreinamento(id,p)}),
          bt('Dispensar',() => this.acao(() => dispensar(s,id,i)),{tipo:'mini','aria-label':`Dispensar ${p.nome}` })))))));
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
    const linha = (nome,descricao,status,botao) => h('article',{class:'jogo-item-compra'},
      h('div',{},h('strong',{},nome),h('p',{},descricao)),h('small',{class:'jogo-compra-status'},status),botao);
    if (categoria === 'decoracao') return h('div',{class:'jogo-pilha'},categorias,this.decoracoes(s));
    if (categoria === 'insumos') {
      const receita = BEBIDAS[s.produto];
      const quantidade = receita.cultivo ? `${s.plantio[s.produto]} plantios disponíveis` : `${s.materia[s.produto]} em estoque`;
      return h('div',{class:'jogo-pilha'},categorias,section('Insumos e estoque',
        h('div',{class:'jogo-filtros'},this.seletorProducao(s,'jogo-produto-compra')),
        linha(receita.pacote,receita.cultivo ? '+2 plantios por pacote' : '+52 unidades por pacote',quantidade,
          bt(`Comprar · ${reais(receita.custo)}`,() => this.acao(() => comprarInsumo(s,s.produto)),{
            disabled:s.caixa < receita.custo,'aria-label':`Comprar ${receita.pacote}`,'data-jogo-foco':`insumo-${s.produto}`,
          })),
        ...Object.entries(SUPRIMENTOS).map(([id,p]) => linha(p.nome,`+${p.qtd} ${p.unidade} por pacote`,`${s.suprimentos[id]} em estoque`,
          bt(`Comprar · ${reais(p.custo)}`,() => this.acao(() => comprarMaterial(s,id)),{
            disabled:s.caixa < p.custo,'aria-label':`Comprar ${p.nome}`,'data-jogo-foco':`insumo-${id}`,
          })))));
    }
    const filtro = h('label',{for:'jogo-setor-compras'},'Área',h('select',{id:'jogo-setor-compras','data-jogo-foco':'filtro-compras',onchange:e => {
      this.filtroCompras = e.target.value;
      this.render();
      this.focar('filtro-compras');
    }},...Object.entries({ todos:{nome:'Todas as áreas'},...SETORES }).map(([id,def]) => h('option',{value:id,selected:setor === id},def.nome))));
    const equipamentos = Object.entries(EQUIPAMENTOS).filter(([,e]) => setor === 'todos' || setor === e.setor);
    return h('div',{class:'jogo-pilha'},categorias,section('Equipamentos',h('div',{class:'jogo-filtros'},filtro),
      ...equipamentos.map(([id,e]) => {
        const nivel = s.equipamentos[id], custo = precoEquipamento(s,id);
        const acao = nivel ? 'Melhorar' : 'Comprar';
        return linha(e.nome,e.efeito,nivel ? `Nível ${nivel}/3` : 'Disponível',
          bt(nivel >= 3 ? 'Nível máximo' : `${acao} · ${reais(custo)}`,() => this.acao(() => comprarEquipamento(s,id)),{
            disabled:nivel >= 3 || s.caixa < custo,'aria-label':`${acao} ${e.nome}`,'data-jogo-foco':`equip-${id}`,
          }));
      })));
  }

  decoracoes(s) {
    const { atracao, conforto, elogios } = efeitosDecoracao(s);
    return section('Decorações do mercado',
      h('div',{class:'jogo-indicadores'},dado('Procura por dia',`+${atracao} garrafas`),dado('Tolerância na fila',`+${conforto} s`),
        dado('Bônus por elogio',`+${Math.min(3,Math.floor(elogios/3))} pontos`)),
      this.plantaDecoracoes(s),
      h('div',{class:'jogo-catalogo-decor'},...Object.entries(DECORACOES).map(([id,decor]) => {
        const nivel = s.decoracoes[id], custo = precoDecoracao(s,id);
        const efeito = [decor.atracao && `+${decor.atracao} de procura`,decor.conforto && `+${decor.conforto} s de espera`,decor.elogios && 'Favorece elogios'].filter(Boolean).join(' · ');
        const acao = nivel ? 'Melhorar' : 'Comprar';
        return h('article',{class:'jogo-decor-item'},
          h('div',{class:'jogo-decor-item-topo'},h('strong',{},decor.nome),h('small',{},nivel ? `Nível ${nivel}/3` : 'Disponível')),
          texto(decor.efeito),h('span',{class:'jogo-decor-efeito'},efeito),
          nivel > 0 && h('small',{},`Local: ${posicaoDecoracao(s,id).nome}`),
          bt(nivel === 3 ? 'Nível máximo' : `${acao} por ${reais(custo)}`,() => this.acao(() => comprarDecoracao(s,id)),
            {disabled:nivel >= 3 || s.caixa < custo,'aria-label':`${acao} ${decor.nome}`}));
      })));
  }

  plantaDecoracoes(s) {
    const instaladas = Object.keys(DECORACOES).filter(id => s.decoracoes[id]);
    if (!instaladas.length) return texto('Compre uma decoração para escolher onde instalá-la.');
    const id = instaladas.includes(this.decoracaoSelecionada) ? this.decoracaoSelecionada : instaladas[0];
    const atual = s.posicoesDecoracao[id];
    const xMapa = x => `${(x+6.25)*8}%`;
    const zMapa = z => `${(z+5.85)/13.45*100}%`;
    const pos = (x,z) => ({ left:xMapa(x),top:zMapa(z) });
    const marcar = (i,origem) => {
      if (i === atual) return;
      this.acao(() => moverDecoracao(s,id,i),'Este local está ocupado.');
      this.corpo.querySelector(`[data-local-${origem}="${i}"]`)?.focus({ preventScroll:true });
    };
    const locais = POSICOES_MERCADO[id];
    const mapa = h('div',{class:'jogo-planta',role:'group','aria-label':'Planta da loja'},
      h('div',{class:'jogo-planta-sala','aria-hidden':'true',style:{ bottom:`${100-parseFloat(zMapa(ENTRADA_MERCADO))}%` }}),
      h('span',{class:'jogo-planta-entrada','aria-hidden':'true',style:pos(0,ENTRADA_MERCADO)},'Entrada'),
      ...MOVEIS_MERCADO.map(({area:[x0,x1,z0,z1],nome}) => h('span',{class:'jogo-planta-movel','aria-hidden':'true',
        style:{ ...pos(x0,z0),width:`${(x1-x0)*8}%`,height:`${(z1-z0)/13.45*100}%` }},nome)),
      ...locais.map((p,i) => bt(i+1,() => marcar(i,'mapa'),{ tipo:'jogo-planta-pino',disabled:!posicaoDisponivel(s,id,i),
        style:pos(p.x,p.z),'data-local-mapa':i,'aria-label':`Ponto ${i+1} · ${p.nome}`,'aria-pressed':String(i === atual) })));
    return h('section',{class:'jogo-organizar','aria-labelledby':'jogo-organizar-titulo'},
      h('h4',{id:'jogo-organizar-titulo'},'Organizar loja'),
      h('div',{class:'jogo-organizar-grid'},mapa,h('div',{class:'jogo-organizar-opcoes'},
        h('label',{for:'jogo-escolher-decoracao'},'Decoração a posicionar',h('select',{id:'jogo-escolher-decoracao',onchange:e => {
          this.decoracaoSelecionada = e.target.value;
          this.render();
          this.corpo.querySelector('#jogo-escolher-decoracao')?.focus({ preventScroll:true });
        }},...instaladas.map(item => h('option',{value:item,selected:item === id},DECORACOES[item].nome)))),
        texto('Escolha um local na planta ou na lista.'),
        ...locais.map((p,i) => {
          const livre = posicaoDisponivel(s,id,i);
          return bt(`${i+1}. ${p.nome}${i === atual ? ' · instalado aqui' : livre ? '' : ' · ocupado'}`,() => marcar(i,'lista'),
            {tipo:'jogo-planta-local',disabled:!livre,'data-local-lista':i,'aria-pressed':String(i === atual)});
        }))));
  }

  eventos(s) {
    const limpeza = s.suprimentos.limpeza;
    return h('div',{class:'jogo-pilha'},
      section('Vigilância sanitária',h('div',{class:'jogo-indicadores'},dado('Limpeza',`${s.higiene}%`,`${limpeza} kits disponíveis`),
        dado('Próxima inspeção',`Dia ${s.fiscal.proxima}`),dado('Operação',s.fiscal.suspenso ? 'Interditada' : 'Liberada')),
        h('p',{class:'jogo-texto'},'Mantenha a limpeza em pelo menos 72% para a fiscalização simulada. Uma reincidência ou falta grave pode gerar multa e interdição.'),
        h('div',{class:'jogo-acoes'},bt(limpeza ? 'Higienizar com kit' : 'Fazer limpeza básica',() => this.acao(() => higienizar(s)),{disabled:s.higiene >= (limpeza ? 100 : 78)}),
          s.fiscal.suspenso && bt('Solicitar reinspeção',() => this.acao(() => pedirReinspecao(s)),{disabled:s.higiene < 72,tipo:'jogo-principal'}))),
      section('Avaliações e ocorrências',dado('Avaliação da loja',`${decimal.format(s.reputacao/20)} de 5`,'A avaliação influencia a chegada de clientes e a procura.'),
        s.eventos.length ? h('ul',{class:'jogo-eventos'},...s.eventos.map(e => h('li',{class:'jogo-linha','data-evento':e.tipo},
          h('div',{},h('strong',{},e.titulo),h('p',{},e.nota)),h('span',{},`Dia ${e.dia} · ${e.variacao > 0 ? '+' : ''}${e.variacao} pontos`)))) : texto('As próximas inspeções e opiniões de clientes aparecem aqui.')));
  }

  mercado(s) {
    const { estoque, disponivel } = cotarMercado(s);
    const ala = AMPLIACOES_MERCADO[s.ampliacaoMercado];
    const proxima = AMPLIACOES_MERCADO[s.ampliacaoMercado+1];
    return h('div',{class:'jogo-pilha'},
      section('Balcão de vendas',h('div',{class:'jogo-indicadores'},dado('Estoque',`${estoque} garrafas`),
        dado('Procura restante',`${disponivel} garrafas`),dado('Avaliação',`${decimal.format(s.reputacao/20)} de 5`)),
        h('div',{class:'jogo-acoes jogo-acoes-adega'},bt('Entrar no mercado',() => this.visitar('mercado'),{tipo:'jogo-principal'}),
          bt('Decorar loja',() => this.abrirCompras('decoracao')),
          !s.equipamentos.caixa && bt('Comprar caixa',() => this.abrirCompras('equipamentos','mercado','equip-caixa')),
          s.fiscal.suspenso && bt('Ver interdição',() => this.irTab('eventos'))),
        texto(s.fiscal.suspenso ? 'As vendas estão suspensas até a reinspeção.' : mercadoAberto(s)
          ? 'Os clientes compram na loja ou são atendidos por funcionários ao avançar o dia.'
          : 'Compre o caixa e leitor de códigos para começar a vender.')),
      section('Ampliação da loja',h('div',{class:'jogo-linha'},
        h('div',{},h('strong',{},`${ala.nome} · ${ala.area} m²`),h('p',{},proxima
          ? `Próxima ampliação: ${proxima.nome}. Abre mais ${proxima.area-ala.area} m² e acrescenta prateleiras e espaço para clientes.`
          : 'O salão de vinhos e a galeria já estão abertos.')),
        proxima && bt(`Ampliar · ${reais(proxima.custo)}`,() => this.acao(() => ampliarMercado(s)),
          {tipo:'jogo-principal',disabled:s.caixa < proxima.custo,'aria-label':'Ampliar mercado','data-jogo-foco':'ampliar-mercado'}))),
      h('details',{class:'jogo-card jogo-diario-card'},h('summary',{},'Preços e estoque por bebida'),...Object.entries(BEBIDAS).map(([id,b]) => {
        const { estoque,precoReferencia } = cotarMercado(s,id);
        const campo = h('input',{id:`preco-${id}`,type:'number',value:s.precos[id],min:4,max:200,step:1});
        campo.onchange = () => {
          s.precos[id] = Math.max(4,Math.min(200,Math.round(Number(campo.value) || s.precos[id])));
          campo.value = s.precos[id];
          this.persistir();
        };
        return h('div',{class:'jogo-linha jogo-preco'},h('div',{},h('strong',{},b.nome),h('p',{},`${estoque} em estoque · Referência ${reais(precoReferencia)}`)),
          h('label',{for:campo.id},'Preço (R$)',campo));
      })),
      section('Balanço',h('div',{class:'jogo-indicadores'},dado('Receita',reais(s.receita)),dado('Despesa',reais(s.despesa)),dado('Vendas acumuladas',`${s.vendidas} garrafas`))));
  }

  adega(s) {
    const comuns = cotarMercado(s,'vinho',false).estoque;
    const { temperatura,umidade,bonus } = condicoesAdega(s);
    const lotes = [...s.paraAdega.map(lote => ({ lote, estado:'Aguardando turno' })),
      ...s.liberando.map(lote => ({ lote, estado:`Pronto no dia ${lote.dia}` }))];
    return h('div',{class:'jogo-pilha'},
      section('Adega do mercado',h('div',{class:'jogo-indicadores'},dado('Vinhos comuns',`${comuns} garrafas`),
        dado('Vinhos envelhecidos',`${cotarMercado(s,'vinho',true).estoque} garrafas`),dado('Em maturação',L(s.liberando))),
        h('div',{class:'jogo-acoes jogo-acoes-adega'},bt('Descer à adega',() => this.visitar('adega'),{tipo:'jogo-principal'}),
          bt(s.turnos.adega ? 'Turno reservado' : 'Assumir turno na adega',() => this.acao(() => trabalhar(s,'adega')),
            {disabled:!!s.turnos.adega || Object.values(s.turnos).filter(Boolean).length >= 2}))),
      section('Clima e manutenção',h('div',{class:'jogo-indicadores'},
        dado(s.equipamentos.higrometro ? 'Temperatura' : 'Temperatura estimada',`${temperatura} °C`),dado('Umidade',`${umidade}%`),
        dado('Bônus na maturação',`+${bonus} qualidade`)),
        h('div',{class:'jogo-acoes jogo-acoes-adega'},bt('Equipar adega',() => this.abrirCompras('equipamentos','adega')))),
      section('Lotes de maturação',lotes.length ? lotes.map(({lote,estado}) => h('div',{class:'jogo-linha'},
        h('strong',{},BARRIS_VINHO[lote.barril].nome),h('span',{},L([lote])),h('span',{},estado))) : texto('Os lotes escolhidos para amadurecer em madeira passam pela adega depois da análise.')));
  }

  venderPedido(pedido, automatico = false) {
    const s = this.dados.atual;
    const anterior = s.eventos[0];
    const qtd = vender(s,pedido.qtd,pedido.envelhecido,pedido.bebida,!automatico,pedido.degustou);
    if (qtd) { this.persistir(); this.painelDesatualizado = true; }
    if (!automatico) toast(qtd ? `${pedido.nome} comprou ${qtd} · ${BEBIDAS[pedido.bebida].nome} · ${reais(qtd*s.precos[pedido.bebida])}.` : 'Venda indisponível.');
    else if (anterior !== s.eventos[0]) toast(s.eventos[0].titulo);
    return qtd;
  }

  registrarFalta(bebida) {
    if (opinarEstoque(this.dados.atual,bebida)) {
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
    this.atividadeMercado.textContent = resumo;
    this.atividadeMercado.hidden = !resumo;
  }

  async configurarVinho(s) {
    const holder = h('div',{class:'jogo-pilha'},texto('Preparando a bancada de degustação…'));
    this.corpo.append(holder);
    const { painelVinho } = await import('./degustacao.js');
    if (!holder.isConnected) return;
    limpar(holder).append(painelVinho({ ler:() => s.perfil, salvar:perfil => { s.perfil = perfil; this.persistir(); }, estilo:s.tipo, jogo:true,marca:s.nome }));
  }

  personagem() {
    const p = this.dados.personagem;
    if (!this.previaPersonagem) {
      const vista = previa3D('Prévia do personagem. Arraste ou use as setas para girar.',{...VISTAS_PERSONAGEM.rosto,theta:Math.PI+.13});
      const rig = criarExplorador(p);
      vista.mostrar(rig.root);
      this.previaPersonagem = { vista, rig };
    }
    const { vista } = this.previaPersonagem;
    this.edicaoPersonagem ??= 'Rosto';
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
      vista.enquadrar({ ...VISTAS_PERSONAGEM[id],theta });
      vistaBt.forEach((b,i) => b.setAttribute('aria-pressed',String(i === Number(id === 'corpo'))));
    };
    const tabs = h('nav',{class:'avatar-alternar','aria-label':'Categorias de personalização'});
    Object.keys(EDITOR_PERSONAGEM).forEach(categoria => tabs.append(bt(categoria,e => {
      this.edicaoPersonagem = categoria;
      for (const b of tabs.querySelectorAll('button')) b.setAttribute('aria-pressed',String(b === e.currentTarget));
      mudarVista(categoria === 'Roupas' ? 'corpo' : 'rosto',Math.PI+.13);
      mostrarCampos();
    },{'aria-pressed':String(categoria === this.edicaoPersonagem)})));
    const mostrarCampos = () => limpar(opcoesEl).append(...Object.entries(EDITOR_PERSONAGEM[this.edicaoPersonagem]).map(([id,titulo]) =>
      campoAparencia(id,titulo,this.dados.personagem[id],valor => {
        this.ajustarPersonagem({[id]:valor});
        if (id === 'mochila') mudarVista('corpo',.44);
      })));
    const nome = h('input',{id:'nome-explorador',name:'nome',value:p.nome,maxlength:32,onchange:e => this.ajustarPersonagem({nome:e.target.value})});
    alternarVista.append(...vistaBt);
    mostrarCampos();
    mudarVista(this.vistaPersonagem);
    return h('div',{class:'jogo-personagem'},h('section',{class:'jogo-card avatar-previa'},h('h3',{},'Seu personagem'),vista.el,alternarVista,
      texto('Arraste para girar ou use as setas no teclado.'),bt('Explorar laboratório',() => this.abrirExploracao(),{tipo:'jogo-principal'})),
      section('Aparência',h('div',{class:'avatar-identidade'},h('label',{for:nome.id},'Nome',nome),
        bt('Sortear aparência',() => {
          this.ajustarPersonagem(Object.fromEntries(Object.entries(OPCOES_PERSONAGEM).map(([id,opcoes]) => [id,Math.floor(Math.random()*opcoes.length)])));
          mostrarCampos();
        })),tabs,opcoesEl,
      h('h4',{},'EPIs em uso'),texto(Object.keys(EPIS).filter(id => p.epis[id]).map(id => EPIS[id]).join(', ') || 'Equipe no laboratório.')));
  }

  partidas() {
    const s = this.dados.atual;
    return h('div',{class:'jogo-pilha'},section('Partidas salvas',texto('O progresso atual é salvo neste navegador. Use um dos três espaços para voltar a um ponto específico.'),
      ...this.dados.slots.map((slot,i) => h('div',{class:'jogo-linha'},
        h('div',{},h('strong',{},`Espaço ${i+1} · ${slot?.jogo.nome || 'Vazio'}`),slot && h('p',{},`Dia ${slot.jogo.dia} · ${reais(slot.jogo.caixa)}`)),
        h('div',{class:'jogo-acoes'},bt(slot ? 'Atualizar save' : 'Salvar partida',() => this.salvarSlot(i),{disabled:!s,'aria-label':`Salvar partida no espaço ${i+1}`}),
          bt('Carregar',() => this.carregarSlot(i),{disabled:!slot,'aria-label':`Carregar partida do espaço ${i+1}`}))))),
    section('Nova partida',texto('Guarde a partida atual em um espaço se quiser retomá-la depois.'),bt('Criar outra vinícola',() => {
      this.tab = 'gestao';
      limpar(this.corpo).append(this.inicio());
    },{disabled:!s}),!s && bt('Criar primeira partida',() => { this.tab = 'gestao'; this.render(); })));
  }

  salvarSlot(i) {
    if (!this.dados.atual) return;
    if (this.dados.slots[i] && !this.corpo.querySelector(`[data-confirmar-slot="${i}"]`)) {
      this.corpo.append(section(`Atualizar o espaço ${i+1}?`,texto('A versão deste espaço será substituída pelo progresso atual.'),
        bt('Atualizar espaço',() => this.salvarSlot(i),{'data-confirmar-slot':i}),bt('Cancelar',() => this.render())));
      this.corpo.querySelector(`[data-confirmar-slot="${i}"]`)?.focus();
      return;
    }
    this.dados.slots[i] = { jogo:structuredClone(this.dados.atual), personagem:structuredClone(this.dados.personagem), data:new Date().toISOString() };
    if (this.acao(() => true)) toast(`Partida salva no espaço ${i+1}.`);
  }

  carregarSlot(i) {
    const slot = this.dados.slots[i];
    if (!slot) return;
    this.encerrarVisita(false);
    this.dados.atual = progressoValido(slot.jogo);
    this.atualizarEm = null;
    this.ajustarPersonagem(normalizarPersonagem(slot.personagem));
    this.tab = 'gestao';
    this.acao(() => true);
    toast(`Partida do espaço ${i+1} carregada.`);
  }

  async abrirExploracao() {
    this.ui.fecharModal(true);
    await this.ui.abrirLab();
    if (this.app.local !== 'lab') return;
    this.ui.abaMovel('cena');
    this.app.lab3d?.explorador?.alternar(true);
  }

  async visitar(id) {
    if (this.entrando || !this.dados.atual || !SETORES[id]) return;
    this.entrando = true;
    const app = this.app;
    const s = this.dados.atual;
    this.ativo = true;
    this.ui.fecharModal(true);
    try {
      if (!this.origem) this.iniciarVisita();
      this.setorVisita = id;
      app.modo = 'livre';
      if (id === 'mercado' || id === 'adega') {
        const { montarMercado } = await import('../estacoes/mercado_vinicola.js');
        if (app.local === 'mercado') app.estacao.explorador.alternar(false,{focar:false});
        app.motor.montarEstacao(null,app.local !== 'lab');
        if (app.local === 'lab') app.estacaoLab.explorador?.alternar(false,{focar:false});
        app.local = 'mercado';
        app.estacaoFabrica = null;
        app.camFabrica = null;
        app.estacao = montarMercado(app,this,id === 'adega');
        app.motor.montarEstacao(app.estacao,false);
        app.emitir('local');
        app.estacao.explorador.alternar(true);
        this.ui.abaMovel('cena');
        return;
      }
      if (app.local === 'mercado') {
        app.estacao.explorador.alternar(false,{focar:false});
        app.motor.montarEstacao(null);
        app.local = 'fabrica';
        app.estacao = null;
      }
      const chave = s.produto === 'vinho' ? `vinho:${s.tipo}` : s.produto;
      const demo = this.visitas[chave];
      if (!demo) {
        await app.iniciarRota(s.produto,{ opcoes:s.produto === 'vinho' ? { tipo:s.tipo } : {} });
        this.visitas[chave] = app.lote.id;
      } else if (app.lote?.id !== demo) await app.trocarLote(demo);
      if (id === 'lab') await this.abrirExploracao();
      else {
        const etapa = id === 'campo' ? 0 : ETAPA_PRODUCAO[s.produto];
        if (app.etapaIdx !== etapa || !app.estacao) await app.irEtapa(etapa);
        else if (app.local === 'lab') await app.voltarFabrica();
        this.ui.abaMovel('cena');
      }
      this.renderVisita();
    } catch (erro) {
      console.error(erro);
      this.encerrarVisita(false);
      this.abrir('gestao');
      toast('Não foi possível abrir a visita 3D.');
    } finally { this.entrando = false; }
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
    this.visitas = {};
  }

  renderVisita() {
    const s = this.dados.atual;
    const mercado = this.app.local === 'mercado' && this.setorVisita && this.app.estacao?.mercado;
    this.hud.classList.toggle('jogo-hud-lab',this.app.local === 'lab');
    this.controlesMercado.hidden = !mercado;
    if (mercado) {
      this.hud.hidden = false;
      mercado.sincronizar();
      const id = mercado.naAdega() ? 'adega' : 'mercado';
      const turno = !!s.turnos[id];
      const { estoque } = cotarMercado(s);
      const acoes = [h('strong',{},id === 'adega' ? 'Adega' : s.fiscal.suspenso ? 'Mercado interditado' : `${s.nome} · ${estoque} garrafas`),
        this.relogioJogo(),
        id === 'mercado' && this.atividadeMercado,
        !s.equipamentos.caixa && id === 'mercado' && bt('Equipar caixa',() => this.abrirCompras('equipamentos','mercado','equip-caixa',true),{tipo:'mini'}),
        id === 'mercado' && bt('Decorar loja',() => this.abrirCompras('decoracao','todos',null,true),{tipo:'mini'}),
        id === 'mercado' && s.ampliacaoMercado < AMPLIACOES_MERCADO.length-1 && bt('Ampliar loja',() => this.abrir('mercado'),{tipo:'mini'}),
        s.fiscal.suspenso && id === 'mercado' && bt('Ver inspeção',() => this.abrir('eventos'),{tipo:'mini'}),
        mercado.proximoBalcao() && mercadoAberto(s) && bt(mercado.manual ? 'Deixar balcão' : 'Assumir balcão',() => mercado.manual ? mercado.liberarBalcao() : mercado.usar(),{tipo:'mini'}),
        mercado.manual && h('span',{class:'jogo-pedido',role:'status'},mercado.pedido
          ? `${mercado.pedido.nome} pediu ${mercado.pedido.qtd} · ${BEBIDAS[mercado.pedido.bebida].nome}${mercado.pedido.envelhecido ? ' envelhecido' : ''}` : 'Aguardando clientes'),
        mercado.pedido && bt('Concluir venda',() => mercado.concluir(),{tipo:'mini'}),
        id === 'adega' && bt(turno ? 'Turno reservado' : 'Assumir turno na adega',() => this.acao(() => trabalhar(s,'adega')),
          {disabled:turno || Object.values(s.turnos).filter(Boolean).length >= 2,tipo:'mini'}),
        id === 'adega' && bt('Equipar adega',() => this.abrirCompras('equipamentos','adega',null,true),{tipo:'mini'}),
        bt(id === 'adega' ? 'Gerir adega' : 'Gestão',() => this.abrir(id === 'adega' ? 'adega' : 'gestao'),{tipo:'mini'}),
        bt('Sair da visita',() => this.encerrarVisita(),{tipo:'mini'})];
      limpar(this.hud).append(...acoes.filter(Boolean));
      return;
    }
    this.atualizarAtividadeMercado('');
    const id = this.app.local === 'lab' ? 'lab' : this.app.etapaIdx === 0 ? 'campo' : 'cantina';
    const visivel = !!s && !!this.setorVisita && Object.values(this.visitas).includes(this.app.lote?.id) && ['fabrica','lab'].includes(this.app.local);
    const estacao = this.app.estacao?.grupo;
    const chaveEquipes = visivel ? `${id}:${s.funcionarios[id].map(p => `${p.semente}:${p.treino}`).join(',')}` : '';
    if (this.chaveEquipe !== chaveEquipes || this.cenaEquipe !== estacao) {
      this.equipeVista?.dispose();
      this.chaveEquipe = chaveEquipes;
      this.cenaEquipe = estacao;
      this.setorEquipe = id;
      this.equipeVista = visivel && s.equipe[id] ? equipe3D(id,s.funcionarios[id]) : null;
      if (this.equipeVista) estacao?.add(this.equipeVista.raiz);
    }
    this.hud.hidden = !visivel;
    if (!visivel) return;
    const pronto = s.turnos[id] || Object.values(s.turnos).filter(Boolean).length >= 2;
    limpar(this.hud).append(h('strong',{},`${SETORES[id].nome} · Equipe ${s.equipe[id]}`),
      this.relogioJogo(),
      bt(pronto ? 'Turno indisponível' : 'Assumir turno aqui',() => { if (trabalhar(s,id)) { this.persistir(); this.renderVisita(); toast('Seu turno foi reservado para o próximo dia.'); } },{disabled:pronto,tipo:'mini'}),
      bt('Gestão',() => this.abrir('gestao'),{tipo:'mini'}),bt(this.origem?.app.lote ? 'Voltar ao lote' : 'Encerrar visita',() => this.encerrarVisita(),{tipo:'mini'}));
  }

  quadro(anim) {
    if (anim.frameFixo == null) this.atualizarRelogio();
    const s = this.dados.atual;
    if (!this.equipeVista || !s) return;
    const id = this.setorEquipe;
    this.equipeVista.animar(anim,pessoa => this.atividadeEquipe(s,id,pessoa));
  }

  encerrarVisita(abrirGestao = true) {
    const origem = this.origem;
    if (!origem) return;
    this.app.estacao?.explorador?.alternar(false,{focar:false});
    this.origem = null;
    this.setorVisita = null;
    this.renderVisita();
    const app = this.app;
    app.motor.montarEstacao(null,app.local !== 'lab');
    Object.assign(app,origem.app);
    app.motor.montarEstacao(app.estacao,false);
    app.motor.irPara(origem.ponto,true);
    app.lab.instr = origem.instrumento;
    app.lab.selecionar(origem.amostra);
    app.lab.pendente = origem.leitura;
    this.visitas = {};
    app.emitir('local');
    if (origem.modoCaminhada) app.estacaoLab.explorador.alternar(true);
    if (abrirGestao && !app.lote) this.abrir('gestao');
    else if (abrirGestao) { this.ativo = false; this.atualizarEm = null; this.persistir(); }
  }
}
