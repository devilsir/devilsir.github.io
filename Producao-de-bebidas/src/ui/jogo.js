import { h, limpar, toast } from './dom.js';
import { previa3D } from './previa_3d.js';
import { miniaturaCompra,miniaturasCompras } from './miniaturas_compras.js';
import { icone } from './icones.js';
import { criarExplorador, EPIS, normalizarPersonagem, OPCOES_PERSONAGEM } from '../estacoes/explorador_quimicraft.js';
import { mapaVinicola3D } from '../estacoes/vinicola_cenas.js';
import { controlesPrimeiraPessoa } from './controle_primeira_pessoa.js';
import { passoInicial } from './guia_jogo.js';
import { marcarPasso } from './tutorial.js';
import { chaveGarrafas, MODULOS_ADEGA, ocupacaoAdega, POSICOES_ADEGA } from '../sim/adega.js';
import { BARRIS_VINHO, GARRAFAS_VINHO } from '../sim/vinho_perfis.js';
import { AMPLIACOES_MERCADO, BEBIDAS, BEBIDAS_ATACADO, CAIXA_INICIAL, DECORACOES, efeitosDecoracao, EQUIPAMENTOS, GARRAFAS_INICIAIS,
  precoDecoracao, precoEquipamento, SUPRIMENTOS } from '../sim/catalogo_jogo.js';
import { POSICOES_MERCADO, posicaoBalcao,posicaoDecoracao } from '../sim/layout_mercado.js';
import { SETORES_MAPA, TIPOS_CARGA } from '../sim/mapa_vinicola.js';
import { QUALIDADE } from '../render/motor.js';
import { AREAS_ORGANIZACAO,montarOrganizador3D } from './organizador_3d.js';
import { aceitaMadeira, BASES_MISTA, CULTURAS, LEVEDURAS, METODOS_CAFE, tituloReceita, usaCultura, UVAS } from '../sim/receitas_jogo.js';
import { atividadeFuncionario, avancarVinicola, ampliarMercado, capacidadeMistura, comprarBebidaAtacado, comprarDecoracao, comprarEquipamento, comprarInsumo, comprarMaterial, configurarReceita, condicoesAdega, contratar, cotarMercado, dispensar,
  ESTILOS_VINICOLA, gravarVinicola, higienizar, lerVinicola, mercadoAberto, moverDecoracao, novaVinicola, opinarDemora, opinarEstoque, passarDia,
  instalarModuloAdega, MAX_TREINAMENTO, moverModuloAdega, pedirReinspecao, precoTreinamento, progressoValido, receitaAtiva,
  prepararAmostrasMesa, retirarAmostrasMesa, horaSolar, HORA_ABERTURA, SETORES, trabalhar, transferirSafra, treinar, vender } from '../sim/vinicola.js';

const dinheiro = new Intl.NumberFormat('pt-BR', { style:'currency', currency:'BRL', maximumFractionDigits:2 });
const decimal = new Intl.NumberFormat('pt-BR', { maximumFractionDigits:1 });
const dataSave = new Intl.DateTimeFormat('pt-BR',{dateStyle:'short',timeStyle:'short'});
const L = lotes => `${decimal.format(lotes.reduce((s,l) => s + l.litros, 0))} L`;
const CAMPOS_VISITA = ['lotes','estados','amostras','ensaios','decisoes','log','tSim','acel','processoAtivo','rota','rotaMod',
  'etapaIdx','lote','modo','local','localAnterior','desafio','estacao','estacaoFabrica','camFabrica'];
const ICONES = { gestao:'chart', compras:'cube', receitas:'clipboard', equipe:'people', mercado:'market', eventos:'flag', adega:'barrel', vinho:'bottle', personagem:'compass', saves:'clipboard', campo:'grape', cantina:'factory', lab:'flask',relatorios:'chart',degustacao:'bottle',terminal:'market',graficos:'gear',organizar:'cube' };
const NAVEGACAO = { gestao:'Visão geral', compras:'Compras', equipe:'Equipe', mercado:'Mercado', personagem:'Personagem',
  receitas:'Receitas',adega:'Adega', eventos:'Eventos', vinho:'Perfil do vinho', saves:'Partidas',relatorios:'Relatórios',degustacao:'Degustação',terminal:'Computador do caixa',graficos:'Gráficos',organizar:'Organizar espaços' };
const ABAS_COMPRAS = { equipamentos:'Equipamentos', insumos:'Insumos', atacado:'Atacado', decoracao:'Decoração' };
const MENU_GESTAO = [
  {id:'gestao',nome:'Visão geral',abas:[['gestao','Resumo'],['relatorios','Relatórios'],['eventos','Inspeções e avaliações']]},
  {id:'receitas',nome:'Produção',abas:[['receitas','Receitas'],['adega','Adega'],['vinho','Perfil do vinho']]},
  {id:'compras',nome:'Compras',abas:[['compras','Compras']]},
  {id:'equipe',nome:'Equipe',abas:[['equipe','Equipe']]},
  {id:'mercado',nome:'Loja',abas:[['mercado','Vendas e preços'],['degustacao','Degustação'],['terminal','Caixa'],['organizar','Organizar em 3D']]},
  {id:'saves',nome:'Opções',abas:[['saves','Partidas'],['personagem','Personagem'],['graficos','Gráficos']]},
];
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
    this.tab = 'saves';
    this.ativo = false;
    this.atualizarEm = null;
    this.ultimoSaveTempo = 0;
    this.modalJogo = document.getElementById('modal');
    this.menuPrincipal = document.getElementById('menuPrincipal');
    app.motor.pausaPorMenu = () => this.menuAberto;
    this.hud = h('aside',{class:'jogo-visita-hud',hidden:true,'aria-label':'Visita da vinícola'});
    this.atividadeMercado = h('span',{class:'jogo-atividade-mercado',role:'status',hidden:true});
    this.controlesMercado = h('div',{class:'walk-controls',hidden:true},
      h('span',{class:'walk-instrucao'},'WASD · Arraste para olhar · E interagir · C agachar · Espaço pular · Z zoom · V câmera'),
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

  abrir(tab = this.tab) {
    this.ativo = true;
    this.tab = tab;
    const titulo = !this.dados.atual && tab === 'saves' ? 'Partidas da vinícola' : 'Minha vinícola';
    const caixa = this.ui.modal(titulo,true,this.dados.atual ? 'Jogo pausado' : '',() => this.fecharGestao());
    caixa.classList.add('modal-vinicola');
    this.corpo = h('div', { class:'jogo' });
    caixa.append(this.corpo);
    this.render();
  }

  fecharGestao() {
    this.miniaturas?.limpar();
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
    if (this.dados.atual) this.persistir();
    this.ativo = false;
    this.atualizarEm = null;
    this.encerrarVisita(false);
    this.dados.atual = this.dados.slotAtual = null;
  }

  irTab(tab, foco) {
    if (tab === 'organizar') { this.abrirOrganizacao(); return; }
    if (tab === 'equipe' && foco?.startsWith('contratar-')) this.filtroEquipe = foco.slice('contratar-'.length);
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
    if (s.fechamentoPendente || this.transicaoDia) return;
    if (passarDia(s,{vendasNoLocal:this.vendasNoLocal(),pararNoFechamento:true})) this.persistir();
    this.mostrarFechamento();
  }

  render() {
    if (!this.corpo?.isConnected) return;
    this.miniaturas?.limpar();
    const diarioAberto = !!this.corpo.querySelector('.jogo-diario-card[open]');
    const s = this.dados.atual;
    if (this.tab === 'novo') { limpar(this.corpo).append(this.inicio(this.slotNovo)); return; }
    const grupo = MENU_GESTAO.find(g => g.abas.some(([id]) => id === this.tab));
    const aba = (id,nome,ativo,principal=false) => bt([principal && icone(id === 'saves' && s ? 'gear' : ICONES[id],16),nome],
      () => this.irTab(id),{tipo:ativo ? 'jogo-ativa' : '', 'aria-current':ativo ? (principal && id !== this.tab ? 'true' : 'page') : null,
        'data-jogo-foco':principal && s && grupo?.id === id && grupo.abas.length > 1 ? null : `nav-${id}`});
    const topo = s ? MENU_GESTAO.map(({id,nome}) => aba(id,nome,id === grupo?.id,true)) :
      ['saves','personagem'].map(id => aba(id,NAVEGACAO[id],this.tab === id,true));
    limpar(this.corpo).append(h('div',{class:'jogo-navegacao'},h('nav',{class:'jogo-tabs','aria-label':'Áreas da vinícola'},...topo),
      s && grupo?.abas.length > 1 && h('nav',{class:'jogo-subnav','aria-label':grupo.nome},
        ...grupo.abas.map(([id,nome]) => aba(id,nome,this.tab === id)))));
    if (this.tab === 'personagem') { this.corpo.append(this.personagem()); return; }
    if (this.tab === 'saves') { this.corpo.append(this.partidas()); return; }
    if (this.tab === 'graficos') { this.corpo.append(this.graficos()); return; }
    if (!s) { this.corpo.append(this.partidas()); return; }

    this.corpo.append(h('section',{ class:'jogo-resumo','aria-label':'Resumo da vinícola' },
      h('div',{},h('h3',{},s.nome),h('p',{},this.relogioJogo(),` · ${BEBIDAS[s.produto].nome}`)),
      dado('Caixa',reais(s.caixa)),this.tab === 'gestao' && bt('Avançar 1 dia',() => this.avancarDia(s),{tipo:'mini','data-jogo-foco':'avancar-dia'})));
    const exibirGuia = this.tab === 'gestao' || s.tutorial === 'ativo' && ['compras','equipe','mercado'].includes(this.tab);
    if (exibirGuia) this.corpo.append(this.guia(s));
    if (this.tab === 'equipe') this.corpo.append(this.equipe(s));
    else if (this.tab === 'receitas') this.corpo.append(this.receitas(s));
    else if (this.tab === 'compras') {
      this.corpo.append(this.compras(s));
      this.miniaturas ??= miniaturasCompras();
      this.miniaturas.observar(this.corpo);
    }
    else if (this.tab === 'eventos') this.corpo.append(this.eventos(s));
    else if (this.tab === 'mercado') this.corpo.append(this.mercado(s));
    else if (this.tab === 'adega') this.corpo.append(this.adega(s));
    else if (this.tab === 'relatorios') this.corpo.append(this.relatorios(s));
    else if (this.tab === 'degustacao') this.corpo.append(this.degustacao(s));
    else if (this.tab === 'terminal') this.corpo.append(this.terminal(s));
    else if (this.tab === 'vinho') this.configurarVinho(s);
    else this.corpo.append(this.gestao(s,diarioAberto));
    if (s.tutorial === 'ativo' && exibirGuia) marcarPasso(this.alvoGuia(s));
  }

  graficos() {
    const motor = this.app.motor;
    const valor = h('output',{for:'jogo-raio-npc'},`${motor.raioDetalheNPC} m`);
    const qualidade = h('select',{id:'jogo-qualidade',onchange:e => motor.definirQualidade(e.target.value)},
      ...Object.entries(QUALIDADE).map(([id,q]) => h('option',{value:id,selected:id === motor.qualidade},q.nome)));
    const raio = h('input',{id:'jogo-raio-npc',type:'range',min:0,max:45,step:1,value:motor.raioDetalheNPC,
      oninput:e => { motor.definirRaioDetalheNPC(e.target.value); valor.value = `${motor.raioDetalheNPC} m`; }});
    return section('Configurações gráficas',h('div',{class:'jogo-form jogo-config-grafica'},
      h('label',{},'Qualidade gráfica',qualidade),h('label',{},'Alcance de detalhe máximo dos NPCs',raio,valor)),
    texto('NPCs além dessa distância usam modelos simplificados. Em 0 m, todos usam os modelos simplificados.'));
  }

  async abrirOrganizacao(area = 'mercado') {
    if (this.entrando || this.editor3D || this.transicaoDia || this.dados.atual?.fechamentoPendente) return;
    const {motor} = this.app;
    if (!this.app.estacao?.mercado) await this.visitar(area);
    const estacao = this.app.estacao;
    if (!estacao?.mercado || !this.ativo || this.dados.atual?.fechamentoPendente) return;
    this.ui.fecharModal(true);
    this.ui.abaMovel('cena');
    this.atualizarEm = null;
    estacao.explorador.comandos.clear();
    motor.limparHover();
    this.hud.hidden = this.controlesMercado.hidden = true;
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
    const agora = performance.now();
    this.atualizarEm ??= agora;
    const delta = (agora-this.atualizarEm)/1000;
    if (delta < .25) return;
    this.atualizarEm = agora;
    const evento = s.eventos[0];
    const mudou = avancarVinicola(s,Math.min(delta,2),{vendasNoLocal:this.vendasNoLocal(),pararNoFechamento:true});
    if (mudou || agora-this.ultimoSaveTempo >= 5000) {
      this.ultimoSaveTempo = agora;
      gravarVinicola(this.dados);
    }
    if (s.fechamentoPendente) { this.mostrarFechamento(); return; }
    if (mudou) {
      if (this.vendasNoLocal()) this.renderVisita();
      if (s.eventos[0] !== evento && s.eventos[0]) toast(s.eventos[0].titulo);
    }
    const hora = this.horaJogo();
    for (const relogio of this.hud.querySelectorAll('[data-relogio-jogo]')) relogio.textContent = hora;
  }

  mostrarFechamento() {
    const s = this.dados.atual;
    const fechamento = s?.relatorios.find(r => r.dia === s.fechamentoPendente);
    if (!fechamento || this.transicaoDia) return;
    const {motor,estacao} = this.app;
    if (!motor.pausaCena) {
      motor.pausaCena = true;
      estacao?.explorador?.comandos.clear();
      estacao?.mercado?.atualizarCeu();
      this.renderVisita();
    }
    if (document.querySelector('dialog[open]') || this.relatorioFechamento?.isConnected && !this.relatorioFechamento.closest('#modal').hidden) return;
    const caixa = this.ui.modal(`Fechamento do dia ${fechamento.dia}`,true,'',() => this.abrirProximoDia(s));
    caixa.classList.add('modal-vinicola');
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
    const duracao = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 180 : 850;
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
    if (!fechado) return section('Relatórios da vinícola',texto('O primeiro relatório aparece ao fim do dia. Cada dia dura cinco minutos de jogo.'));
    const dias = h('select',{id:'jogo-relatorio-dia',onchange:e => { this.diaRelatorio = Number(e.target.value); this.render(); }},
      ...s.relatorios.map(r => h('option',{value:r.dia,selected:r === fechado},`Dia ${r.dia}`)));
    const despesa = fechado.saidas.reduce((n,l) => n+l.qtd,0);
    const linhas = (lista,valor) => lista.map(l => h('li',{class:'jogo-linha'},h('span',{},l.nome),h('strong',{},valor(l))));
    const compras = fechado.saidas.filter(l => l.categoria === 'Compras');
    const despesas = fechado.saidas.filter(l => l.categoria !== 'Compras');
    return h('div',{class:'jogo-pilha'},
      section(fechamento ? 'Resumo do turno' : `Fechamento do dia ${fechado.dia}`,
        !fechamento && h('div',{class:'jogo-form'},h('label',{for:dias.id},'Dia do relatório',dias)),
        h('div',{class:'jogo-indicadores'},dado('Caixa inicial',reais(fechado.saldoInicial)),dado('Ganhos',reais(fechado.entradas)),
          dado('Despesas totais',reais(despesa)),dado('Resultado do dia',reais(fechado.entradas-despesa)),dado('Caixa final',reais(fechado.saldoFinal))),
        bt(fechamento ? `Abrir às ${String(HORA_ABERTURA).padStart(2,'0')}:00` : 'Continuar jogo',() => this.ui.fecharModal(),
          {tipo:'jogo-principal','data-jogo-foco':'nav-relatorios'})),
      section('Compras',compras.length ? h('ul',{class:'jogo-diario'},...linhas(compras,l => reais(l.qtd))) : texto('Nenhuma compra.')),
      section('Outras despesas',despesas.length ? h('ul',{class:'jogo-diario'},...linhas(despesas,l => reais(l.qtd))) : texto('Nenhuma outra despesa.')),
      section('Fabricação e atendimento',h('div',{class:'jogo-indicadores'},dado('Garrafas vendidas',fechado.vendidas),dado('Amostras degustadas',fechado.degustadas)),
        fechado.producao.length ? h('ul',{class:'jogo-diario'},...linhas(fechado.producao,l => `${decimal.format(l.qtd)} ${l.categoria}`)) : texto('Nenhuma fabricação registrada.')));
  }

  maquete() {
    if (!this.maqueteVista) {
      this.maqueteVista = previa3D('Maquete 3D da vinícola. Arraste ou use as setas para girar.', { alvo:.30, distancia:5.35, theta:.55, elevacao:.53 });
      this.maqueteVista.mostrar(mapaVinicola3D());
    }
    const leg = h('div',{class:'jogo-maquete-leg'},icone('rotate',13),'Gire a maquete');
    return h('figure',{class:'jogo-maquete'},this.maqueteVista.el,leg);
  }

  inicio(i) {
    const anterior = this.dados.slots[i];
    const form = h('form',{class:'jogo-inicio'});
    const nome = h('input',{id:'nome-vinicola',name:'nome',maxlength:48,placeholder:'Minha vinícola'});
    const tipo = h('select',{id:'estilo-vinicola',name:'estilo'},...Object.entries(ESTILOS_VINICOLA).map(([id,d]) => h('option',{value:id},d.nome)));
    form.append(h('p',{class:'jogo-espaco-label'},`Espaço ${i+1}`),h('h3',{},'Abra sua vinícola'),
      anterior ? texto(`Ao começar, você substitui a partida ${anterior.jogo.nome} neste espaço.`) :
        texto('O caixa básico já está instalado. Comece vendendo o vinho da casa e produza o primeiro lote com ajuda do tutorial.'),
      h('div',{class:'jogo-estoque-inicial'},dado('Caixa',reais(CAIXA_INICIAL)),dado('Vinho',`${GARRAFAS_INICIAIS} garrafas`),dado('Uvas','48 kg')),
      h('details',{class:'jogo-config-inicio'},h('summary',{},'Configurar partida'),
        h('div',{class:'jogo-form'},h('label',{for:nome.id},'Nome da vinícola',nome),h('label',{for:tipo.id},'Primeiro vinho',tipo))),
      h('div',{class:'jogo-acoes'},h('button',{type:'submit',class:'bt jogo-principal','data-jogo-foco':'comecar-partida'},
        anterior ? 'Substituir e começar com tutorial' : 'Começar com tutorial'),
        h('button',{type:'submit',value:'sem-tutorial',class:'bt'},anterior ? 'Substituir e começar sem tutorial' : 'Começar sem tutorial'),
        bt('Voltar às partidas',() => this.irTab('saves',`novo-slot-${i}`))));
    form.onsubmit = (event) => {
      event.preventDefault();
      const jogo = novaVinicola(nome.value,tipo.value);
      if (event.submitter?.value === 'sem-tutorial') jogo.tutorial = 'ignorado';
      if (this.ativarSlot(i,jogo,this.dados.personagem)) this.focar(jogo.tutorial === 'ativo' ? 'tutorial' : 'nav-gestao');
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
      concluido:['Próximos passos','Acompanhe o lote na Visão geral. Use Compras para equipar as próximas etapas, Equipe para delegar turnos e Loja para ajustar os preços.',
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

  gestao(s,diarioAberto) {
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
      s.produto === 'mista' && !capacidadeMistura(s) && ['Libere na cantina as duas bebidas-base para misturar.','Ver mistura',() => this.irTab('receitas')],
      s.produto !== 'mista' && !s.materia[s.produto] && [`Reponha ${receita.insumo.toLowerCase()} para produzir mais.`,'Ver insumos',repor(s.produto)],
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
    const insumo = s.produto === 'mista' ? capacidadeMistura(s) : s.materia[s.produto];
    const fases = [['grape',receita.insumo,`${decimal.format(insumo)} ${s.produto === 'mista' ? 'L' : 'un.'}`,insumo],['factory','Preparo e análise',L(s.fermentando),s.fermentando.length],
      ['barrel','Adega',L([...s.paraAdega,...s.liberando]),s.paraAdega.length+s.liberando.length],['bottle','Pronto para envase',L(s.pronto),s.pronto.length],['market','Mercado',`${mercado.estoque} garrafas`,mercado.estoque]];
    return h('div',{class:'jogo-pilha'},
      section('Estoque e produção',h('div',{class:'jogo-filtros'},this.seletorProducao(s,'jogo-produto'),bt('Editar receita',() => this.irTab('receitas'))),
        h('ol',{class:'jogo-fluxo'},...fases.map(([ic,titulo,quantidade,ativo]) => h('li',{class:ativo ? 'com-estoque' : ''},
        icone(ic,19),h('span',{},titulo),h('strong',{},quantidade)))),
        proximo && s.tutorial !== 'ativo' && h('div',{class:'jogo-proximo'},texto(proximo[0]),bt(proximo[1],proximo[2],{tipo:'mini'}))),
      section('Visitas e turnos',
        h('div',{class:'jogo-setores'},...setores)),
      s.entregas.some(e => !e.entregue) && section('Entregas em trânsito',h('ul',{class:'jogo-diario'},...s.entregas.filter(e => !e.entregue).map(e =>
        h('li',{},`${e.nome} · ${TIPOS_CARGA[e.tipo]} · ${SETORES_MAPA[e.origem].nome} → ${SETORES_MAPA[e.destino].nome}`)))),
      Object.values(s.equipe).some(Boolean) && h('details',{class:'jogo-card jogo-diario-card'},h('summary',{},'Equipe em atividade'),h('div',{class:'jogo-equipe-ao-vivo'},
        ...Object.entries(s.funcionarios).flatMap(([id,pessoas]) => pessoas.map(pessoa => h('article',{},
          h('strong',{},pessoa.nome),h('small',{},SETORES[id].nome),this.linhaAtividade(s,id,pessoa)))))),
      h('details',{class:'jogo-card jogo-diario-card',open:diarioAberto},h('summary',{},'Diário da vinícola'),h('ul',{class:'jogo-diario'},...s.diario.map(x => h('li',{},x)))));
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
        h('div',{},h('strong',{},setor.nome),h('p',{},`${setor.cargo} · ${s.equipe[id]}/4 · ${reais(setor.diaria)}/dia por pessoa`)),
        bt(`Contratar · ${reais(setor.entrada)}`,() => this.acao(() => contratar(s,id)),{disabled:s.equipe[id]>=4 || s.caixa < setor.entrada,
          'aria-label':`Contratar em ${setor.nome.toLowerCase()}`,'data-jogo-foco':`contratar-${id}`})),
        s.ultimoTurno[id] && texto(`Último turno · ${s.ultimoTurno[id]}`),
        s.funcionarios[id].map((p,i) => h('div',{class:'jogo-funcionario'},
          h('div',{},h('strong',{},p.nome),h('span',{class:'jogo-treino-nivel'},`Nível ${p.treino}/${MAX_TREINAMENTO} · ${100+p.treino*25}% do ritmo-base`),this.linhaAtividade(s,id,p)),
          h('div',{class:'jogo-acoes'},bt(p.treino === MAX_TREINAMENTO ? 'Treinamento completo' : `Treinar · ${reais(precoTreinamento(id,p))}`,
            () => this.acao(() => treinar(s,id,i)),{tipo:'mini','aria-label':`Treinar ${p.nome}`,'data-jogo-foco':`treino-${id}-${i}`,
              disabled:p.treino >= MAX_TREINAMENTO || s.caixa < precoTreinamento(id,p)}),
          h('details',{class:'jogo-acoes-funcionario'},h('summary',{},'Mais ações'),
            bt('Dispensar',() => this.acao(() => dispensar(s,id,i)),{tipo:'mini','aria-label':`Dispensar ${p.nome}`}))))))));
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
    if (categoria === 'decoracao') return h('div',{class:'jogo-pilha'},categorias,this.decoracoes(s));
    if (categoria === 'atacado') {
      return h('div',{class:'jogo-pilha'},categorias,section('Bebidas de atacado',
        texto('Compre caixas prontas para repor a loja sem produzir. Elas custam menos por garrafa, mas têm menos procura e agradam menos que as bebidas da casa. O preço de venda é ajustado em Loja → Vendas e preços.'),
        h('div',{class:'jogo-catalogo-compras'},...Object.entries(BEBIDAS_ATACADO).map(([id,p]) => {
          const nome = BEBIDAS[id].nome, {estoqueAtacado} = cotarMercado(s,id);
          return item(null,nome,`Caixa de ${p.qtd} garrafas · ${reais(p.custo/p.qtd)} por unidade`,`${estoqueAtacado} de atacado à venda`,
            bt(`Comprar caixa · ${reais(p.custo)}`,() => {
              if (this.acao(() => comprarBebidaAtacado(s,id))) toast(`${p.qtd} garrafas de ${nome.toLowerCase()} adicionadas à loja.`);
              this.focar(`atacado-${id}`);
            },{disabled:s.caixa < p.custo,'aria-label':`Comprar caixa de ${nome}`,'data-jogo-foco':`atacado-${id}`}));
        }))));
    }
    if (categoria === 'insumos') {
      const receita = BEBIDAS[s.produto];
      const quantidade = receita.cultivo ? `${s.plantio[s.produto]} plantios disponíveis` : `${s.materia[s.produto]} em estoque`;
      return h('div',{class:'jogo-pilha'},categorias,section('Insumos e estoque',
        h('div',{class:'jogo-filtros'},this.seletorProducao(s,'jogo-produto-compra')),
        !receita.pacote && texto('A bebida mista usa lotes líquidos liberados das duas bases escolhidas em Receitas.'),
        h('div',{class:'jogo-catalogo-compras'},
        receita.pacote && item(s.produto,receita.pacote,receita.cultivo ? '+2 plantios por pacote' : '+52 unidades por pacote',quantidade,
          bt(`Comprar · ${reais(receita.custo)}`,() => this.acao(() => comprarInsumo(s,s.produto)),{
            disabled:s.caixa < receita.custo,'aria-label':`Comprar ${receita.pacote}`,'data-jogo-foco':`insumo-${s.produto}`,
          })),
        ...Object.entries(SUPRIMENTOS).map(([id,p]) => item(id,p.nome,`+${p.qtd} ${p.unidade} por pacote`,`${s.suprimentos[id]} em estoque`,
          bt(`Comprar · ${reais(p.custo)}`,() => this.acao(() => comprarMaterial(s,id)),{
            disabled:s.caixa < p.custo,'aria-label':`Comprar ${p.nome}`,'data-jogo-foco':`insumo-${id}`,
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
      ...['quadros','pendentes','fachada'].filter(id => s.decoracoes[id]).map(id =>
        h('label',{class:'jogo-fixacao-decoracao'},DECORACOES[id].nome,
          h('select',{onchange:e => this.acao(() => moverDecoracao(s,id,Number(e.target.value)))},
            ...POSICOES_MERCADO[id].map((pos,i) => h('option',{value:i,selected:s.posicoesDecoracao[id] === i},pos.nome))))));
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
        s.fiscal.suspenso && texto('As vendas estão suspensas até a reinspeção.')),
      this.precosMercado(s),
      section('Ampliação da loja',h('div',{class:'jogo-linha'},
        h('div',{},h('strong',{},`${ala.nome} · ${ala.area} m²`),h('p',{},proxima
          ? `Próxima ampliação: ${proxima.nome}. Abre mais ${proxima.area-ala.area} m² e acrescenta prateleiras e espaço para clientes.`
          : 'O salão de vinhos e a galeria já estão abertos.')),
        proxima && bt(`Ampliar · ${reais(proxima.custo)}`,() => this.acao(() => ampliarMercado(s)),
          {tipo:'jogo-principal',disabled:s.caixa < proxima.custo,'aria-label':'Ampliar mercado','data-jogo-foco':'ampliar-mercado'}))),
      h('details',{class:'jogo-card jogo-diario-card'},h('summary',{},'Balanço acumulado'),
        h('div',{class:'jogo-indicadores'},dado('Receita',reais(s.receita)),dado('Despesa',reais(s.despesa)),dado('Vendas',`${s.vendidas} garrafas`))));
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
    }},h('label',{for:bebida.id},'Bebida',bebida),h('label',{for:preco.id},'Preço (R$)',preco),
    h('button',{type:'submit',class:'bt jogo-principal','data-jogo-foco':'salvar-preco'},'Salvar preço'));
    return section('Preços de venda',form,texto(`${estoque} garrafas em estoque${estoqueAtacado ? ` (${estoqueAtacado} de atacado)` : ''} · Preço de referência ${reais(precoReferencia)}`));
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
        h('div',{class:'jogo-acoes jogo-acoes-adega'},bt('Equipar adega',() => this.abrirCompras('equipamentos','adega')))),
      painel === 'armazenamento' && this.organizarAdega(s),
      painel === 'lotes' && section('Lotes de maturação',lotes.length ? lotes.map(({lote,estado}) => h('div',{class:'jogo-linha'},
        h('strong',{},BARRIS_VINHO[lote.barril].nome),h('span',{},lote.safra ? `Safra do dia ${lote.safra} · ${L([lote])}` : L([lote])),h('span',{},estado)))
        : texto('Os lotes escolhidos para amadurecer em madeira passam pela adega depois da análise.')));
  }

  organizarAdega(s) {
    const livres = Object.entries(POSICOES_ADEGA).filter(([id]) => !s.modulosAdega[id]);
    const vinhos = s.garrafas.filter(l => l.bebida === 'vinho');
    const rotulo = l => `${l.safra ? `Safra do dia ${l.safra}` : 'Safra sem registro'} · ${l.variante || BARRIS_VINHO[l.barril].nome} · ${GARRAFAS_VINHO[l.garrafa].nome} · ${l.qtd} un.`;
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
    const nome = lote => `${lote.variante || GARRAFAS_VINHO[lote.garrafa].nome}${lote.safra ? ` · Safra do dia ${lote.safra}` : ''}`;
    const vinhos = s.garrafas.filter(l => l.bebida === 'vinho');
    const selecao = h('select',{id:'jogo-safra-degustacao'},...vinhos.map(l => h('option',{value:chaveGarrafas(l)},`${nome(l)} · ${l.qtd} un.`)));
    return h('div',{class:'jogo-pilha'},section('Mesa de degustação',texto('Separe uma garrafa do estoque para servir oito amostras. A mesa comporta até três vinhos.'),
      vinhos.length ? h('div',{class:'jogo-form'},h('label',{for:selecao.id},'Vinho para degustação',selecao),
        bt('Colocar amostras',() => this.acao(() => prepararAmostrasMesa(s,selecao.value),'Confira as garrafas de vinho e o espaço disponível na mesa.')))
        : texto('Nenhum vinho disponível no estoque da loja.')),
      section('Vinhos na mesa',s.amostrasMesa.length ? s.amostrasMesa.map(a => h('div',{class:'jogo-linha'},h('strong',{},nome(a.lote)),
        h('span',{},`${a.porcoes} ${a.porcoes === 1 ? 'amostra' : 'amostras'}`),
        bt('Descartar sobras',() => this.acao(() => retirarAmostrasMesa(s,chaveGarrafas(a.lote))),{tipo:'mini',title:'Retira as amostras restantes deste vinho'})))
        : texto('Escolha um vinho para começar a servir.')));
  }

  terminal(s) {
    const mercado = this.app.estacao?.mercado;
    return h('div',{class:'jogo-pilha'},section('Computador do caixa',
      h('div',{class:'jogo-indicadores'},dado('Vendas hoje',s.movimentoDia.vendidas),dado('Ganhos hoje',reais(s.movimentoDia.entradas)),
        dado('Estoque à venda',`${cotarMercado(s).estoque} garrafas`)),
      texto(mercadoAberto(s) ? mercado?.manual ? 'Balcão sob sua responsabilidade.' : 'Atendimento automático.' : 'Mercado fechado.'),
      mercado && mercadoAberto(s) && bt(mercado.manual ? 'Deixar balcão' : 'Assumir balcão',() => {
        if (mercado.manual) mercado.liberarBalcao();
        else mercado.usar();
        this.ui.fecharModal();
      }),bt('Histórico diário',() => this.irTab('relatorios'))));
  }

  venderPedido(pedido, automatico = false) {
    const s = this.dados.atual;
    const anterior = s.eventos[0];
    const qtd = vender(s,pedido.qtd,pedido.envelhecido,pedido.bebida,!automatico,pedido.degustou);
    if (qtd) this.persistir();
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
    limpar(holder).append(painelVinho({ ler:() => s.perfil, salvar:perfil => { s.perfil = perfil; if (s.receitas.vinho) s.receitas.vinho.barril = perfil.barril; this.persistir(); }, estilo:s.tipo, jogo:true,marca:s.nome }));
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
    const {atual,slotAtual,slots,legado} = this.dados;
    const espacos = slots.map((slot,i) => {
      const emJogo = i === slotAtual;
      const data = slot?.data && new Date(slot.data);
      return h('article',{class:'jogo-espaco-save'},
        h('header',{},h('span',{class:'jogo-espaco-label'},`Espaço ${i+1}`),emJogo && h('small',{},'Partida atual')),
        h('h4',{},slot?.jogo.nome ?? 'Vazio'),
        slot && h('p',{},`Dia ${slot.jogo.dia} · ${reais(slot.jogo.caixa)}`),
        data && Number.isFinite(data.getTime()) && h('time',{datetime:data.toISOString()},`Salvo em ${dataSave.format(data)}`),
        h('div',{class:'jogo-acoes'},
          slot && bt(emJogo ? 'Continuar' : 'Carregar',() => emJogo ? this.ui.fecharModal() : this.carregarSlot(i),
            {tipo:'jogo-principal','aria-label':`${emJogo ? 'Continuar' : 'Carregar'} partida do espaço ${i+1}`}),
          bt('Novo jogo',() => { this.slotNovo = i; this.irTab('novo','comecar-partida'); },
            {tipo:slot ? '' : 'jogo-principal','data-jogo-foco':`novo-slot-${i}`,'aria-label':`Novo jogo no espaço ${i+1}`}),
          atual && !emJogo && bt('Salvar cópia',() => this.salvarSlot(i),{'aria-label':`Salvar cópia no espaço ${i+1}`})));
    });
    return h('div',{class:'jogo-pilha'},section('Escolha uma partida',
      texto('Carregue uma partida ou comece um novo jogo. O progresso é salvo automaticamente no espaço escolhido.'),
      h('div',{class:'jogo-espacos-save'},...espacos)),
    legado && section('Salvamento automático anterior',texto(`Recupere ${legado.jogo.nome} substituindo um dos espaços.`),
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
    if (slot && this.ativarSlot(i,progressoValido(slot.jogo),slot.personagem)) toast(`Partida do espaço ${i+1} carregada.`);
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
    this.exibirGuiaCompleto = false;
    this.diaRelatorio = null;
    this.abrir('gestao');
    return true;
  }

  async abrirExploracao() {
    this.ui.fecharModal(true);
    await this.ui.abrirLab();
    if (this.app.local !== 'lab') return;
    this.ui.abaMovel('cena');
    this.app.lab3d?.explorador?.alternar(true);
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
        app.emitir('carregandoLab',{texto:'Montando o mapa da vinícola…'});
        const [{montarMercado},laboratorio] = await Promise.all([import('../estacoes/mercado_vinicola.js'),app.prepararLab()]);
        if (!this.ativo) return;
        if (!this.origem) this.iniciarVisita();
        const cena = await montarMercado(app,this,id,laboratorio);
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
      } else app.estacao.mercado.irPara(id);
      this.ui.abaMovel('cena');
      this.renderVisita();
    } catch (erro) {
      console.error(erro);
      this.encerrarVisita(false);
      this.abrir('gestao');
      toast('Não foi possível abrir o mapa da vinícola.');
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

  renderVisita() {
    this.app.motor.invalidarQuadroMenu();
    const s = this.dados.atual;
    const mercado = this.app.local === 'mercado' && this.app.estacao?.mercado;
    this.hud.classList.toggle('jogo-hud-lab',this.app.local === 'lab');
    this.controlesMercado.hidden = !mercado;
    if (mercado) {
      this.hud.hidden = false;
      mercado.sincronizar();
      const id = mercado.setor();
      const turno = !!s.turnos[id];
      const { estoque } = cotarMercado(s);
      const acoes = [h('strong',{},id === 'mercado' ? s.fiscal.suspenso ? 'Mercado interditado' : posicaoBalcao(s).guardado ? 'Balcão no depósito' : `${s.nome} · ${estoque} garrafas` : SETORES_MAPA[id]?.nome ?? 'Pátio da vinícola'),
        this.relogioJogo(),
        id === 'mercado' && this.atividadeMercado,
        id === 'cantina' && bt('Receitas',() => this.abrir('receitas'),{tipo:'mini'}),
        id === 'lab' && bt('Bancada interativa',() => this.abrirBancadaCompleta(),{tipo:'mini'}),
        id === 'lab' && bt('Equipar laboratório',() => this.abrirCompras('equipamentos','lab',null,true),{tipo:'mini'}),
        id === 'campo' && bt('Equipe',() => this.abrir('equipe'),{tipo:'mini'}),
        !s.equipamentos.caixa && id === 'mercado' && bt('Equipar caixa',() => this.abrirCompras('equipamentos','mercado','equip-caixa',true),{tipo:'mini'}),
        id === 'mercado' && bt('Decorar loja',() => this.abrirCompras('decoracao','todos',null,true),{tipo:'mini'}),
        id === 'mercado' && s.ampliacaoMercado < AMPLIACOES_MERCADO.length-1 && bt('Ampliar loja',() => this.abrir('mercado'),{tipo:'mini'}),
        id === 'mercado' && s.decoracoes.degustacao > 0 && bt('Degustação',() => this.abrir('degustacao'),{tipo:'mini'}),
        id === 'mercado' && mercado.proximoBalcao() && s.equipamentos.caixa > 0 && bt('Computador',() => this.abrir('terminal'),{tipo:'mini'}),
        s.fiscal.suspenso && id === 'mercado' && bt('Ver inspeção',() => this.abrir('eventos'),{tipo:'mini'}),
        mercado.proximoBalcao() && mercadoAberto(s) && bt(mercado.manual ? 'Deixar balcão' : 'Assumir balcão',() => mercado.manual ? mercado.liberarBalcao() : mercado.usar(),{tipo:'mini'}),
        mercado.manual && h('span',{class:'jogo-pedido',role:'status'},mercado.pedido
          ? `${mercado.pedido.nome} pediu ${mercado.pedido.qtd} · ${BEBIDAS[mercado.pedido.bebida].nome}${mercado.pedido.envelhecido ? ' envelhecido' : ''}` : 'Aguardando clientes'),
        mercado.pedido && bt('Concluir venda',() => mercado.concluir(),{tipo:'mini'}),
        id === 'adega' && bt(turno ? 'Turno reservado' : 'Assumir turno na adega',() => this.acao(() => trabalhar(s,'adega')),
          {disabled:turno || Object.values(s.turnos).filter(Boolean).length >= 2,tipo:'mini'}),
        id === 'adega' && bt('Equipar adega',() => this.abrirCompras('equipamentos','adega',null,true),{tipo:'mini'}),
        id !== 'adega' && bt('Organizar',() => this.abrirOrganizacao(AREAS_ORGANIZACAO.includes(id) ? id : undefined),{tipo:'mini'}),
        bt(`${this.app.estacao.explorador.nomeCamera} (V)`,() => this.app.estacao.explorador.alternarCamera(),{tipo:'mini',title:'Alternar câmera'}),
        bt(icone('gear',17),() => this.abrir('graficos'),{tipo:'mini','aria-label':'Configurações gráficas',title:'Configurações gráficas'}),
        bt(id === 'adega' ? 'Gerir adega' : 'Gestão',() => this.abrir(id === 'adega' ? 'adega' : 'gestao'),{tipo:'mini'}),
        bt('Sair da visita',() => this.encerrarVisita(),{tipo:'mini'})];
      limpar(this.hud).append(...acoes.filter(Boolean));
      return;
    }
    this.atualizarAtividadeMercado('');
    this.hud.hidden = !this.campusPausado || this.app.local !== 'lab';
    if (!this.hud.hidden) limpar(this.hud).append(h('strong',{},'Bancada interativa'),this.relogioJogo(),
      bt('Voltar ao mapa',() => this.voltarCampus(),{tipo:'mini'}));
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
