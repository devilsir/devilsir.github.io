import { h, limpar, toast } from './dom.js';
import { previa3D } from './previa_3d.js';
import { icone } from './icones.js';
import { criarExplorador, EPIS, normalizarPersonagem, OPCOES_PERSONAGEM } from '../estacoes/explorador_quimicraft.js';
import { equipe3D, mapaVinicola3D, mercado3D } from '../estacoes/vinicola_cenas.js';
import { BARRIS_VINHO, FECHAMENTOS_VINHO, GARRAFAS_VINHO, perfilVinho } from '../sim/vinho_perfis.js';
import { contratar, cotarMercado, dispensar, ESTILOS_VINICOLA, gravarVinicola, lerVinicola, melhorar,
  MELHORIAS, novaVinicola, passarDia, progressoValido, SETORES, trabalhar, vender } from '../sim/vinicola.js';

const dinheiro = new Intl.NumberFormat('pt-BR', { style:'currency', currency:'BRL', maximumFractionDigits:2 });
const decimal = new Intl.NumberFormat('pt-BR', { maximumFractionDigits:1 });
const L = lotes => `${decimal.format(lotes.reduce((s,l) => s + l.litros, 0))} L`;
const CAMPOS_VISITA = ['lotes','estados','amostras','ensaios','decisoes','log','tSim','acel','processoAtivo','rota','rotaMod',
  'etapaIdx','lote','modo','local','localAnterior','desafio','estacao','estacaoFabrica','camFabrica'];
const ICONES = { gestao:'chart', equipe:'people', mercado:'market', vinho:'bottle', personagem:'compass', saves:'clipboard', campo:'grape', cantina:'factory', lab:'flask' };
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
    this.visitas = {};
    this.hud = h('aside',{class:'jogo-visita-hud',hidden:true,'aria-label':'Visita da vinícola'});
    document.getElementById('cena').append(this.hud);
    app.on((tipo) => { if (['local','etapa','reset','concluida'].includes(tipo)) this.renderVisita(); });
  }

  persistir() {
    const gravou = gravarVinicola(this.dados);
    if (!gravou) toast('O navegador não conseguiu gravar o progresso local.');
    return gravou;
  }

  ajustarPersonagem(mudancas) {
    this.dados.personagem = normalizarPersonagem({ ...this.dados.personagem, ...mudancas });
    this.persistir();
    this.app.lab3d?.explorador?.reverAparencia();
    if (this.previaPersonagem) {
      this.previaPersonagem.rig.aplicar(this.dados.personagem);
      this.previaPersonagem.vista.desenhar();
    }
  }

  abrir(tab = this.tab) {
    this.tab = tab;
    const caixa = this.ui.modal('Minha vinícola', true);
    caixa.classList.add('modal-vinicola');
    this.corpo = h('div', { class:'jogo' });
    caixa.append(this.corpo);
    this.render();
  }

  acao(fn, falha) {
    if (fn() === false) { toast(falha || 'A ação não está disponível.'); return; }
    const gravou = this.persistir();
    this.renderVisita();
    this.render();
    return gravou;
  }

  render() {
    if (!this.corpo?.isConnected) return;
    const s = this.dados.atual;
    const nav = h('nav', { class:'jogo-tabs', 'aria-label':'Áreas da vinícola' },
      ...[['gestao','Gestão'],['equipe','Equipe'],['mercado','Meu mercado'],['vinho','Vinho e aroma'],['personagem','Personagem'],['saves','Partidas']].map(([id,nome]) =>
        bt([icone(ICONES[id],16),nome], () => { this.tab = id; this.render(); }, { tipo:id === this.tab ? 'jogo-ativa' : '', 'aria-current':id === this.tab ? 'page' : null })));
    limpar(this.corpo).append(nav);
    if (this.tab === 'personagem') { this.corpo.append(this.personagem()); return; }
    if (this.tab === 'saves') { this.corpo.append(this.partidas()); return; }
    if (!s) { this.corpo.append(this.inicio()); return; }

    const balanco = h('div',{class:'jogo-balanco'},dado('Caixa',reais(s.caixa)),dado('Receita acumulada',reais(s.receita)),
      bt('Avançar 1 dia', () => this.acao(() => passarDia(s)), { tipo:'jogo-principal' }));
    this.corpo.append(h('div', { class:`jogo-faixa${this.tab === 'gestao' ? ' com-maquete' : ''}` },
      h('div', {class:'jogo-identidade'}, h('p',{},`Dia ${s.dia} · Vinho ${ESTILOS_VINICOLA[s.tipo].nome.toLowerCase()}`),h('h3',{},s.nome),balanco),
      this.tab === 'gestao' && this.maquete()));
    if (this.tab === 'equipe') this.corpo.append(this.equipe(s));
    else if (this.tab === 'mercado') this.corpo.append(this.mercado(s));
    else if (this.tab === 'vinho') this.configurarVinho(s);
    else this.corpo.append(this.gestao(s));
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
    const nome = h('input',{id:'nome-vinicola',name:'nome',maxlength:48,placeholder:'Ex.: Quinta das Flores',required:true});
    const tipo = h('select',{id:'estilo-vinicola',name:'estilo'},...Object.entries(ESTILOS_VINICOLA).map(([id,d]) => h('option',{value:id},d.nome)));
    form.append(h('h3',{},'Abra sua vinícola'),texto('Colha uvas, produza e analise o vinho, escolha a embalagem e venda as garrafas no seu mercado.'),
      h('div',{class:'jogo-form'},h('label',{for:nome.id},'Nome da vinícola',nome),h('label',{for:tipo.id},'Primeiro vinho',tipo)),
      h('button',{type:'submit',class:'bt jogo-principal'},'Começar a partida'));
    form.onsubmit = (event) => {
      event.preventDefault();
      this.dados.atual = novaVinicola(nome.value,tipo.value);
      this.tab = 'gestao';
      this.acao(() => true);
    };
    return h('div',{class:'jogo-boas-vindas'},form,this.maquete());
  }

  gestao(s) {
    const todosTurnos = Object.values(s.turnos).filter(Boolean).length >= 2;
    const mercado = cotarMercado(s);
    const proximos = [
      mercado.qtd ? 'Há garrafas prontas. Abra Meu mercado para vender.' : '',
      s.pronto.length ? 'Há vinho liberado. Reserve um turno na cantina para engarrafar.' : '',
      s.fermentando.some(l => l.dia <= s.dia + 1) ? 'Já há vinho para o laboratório analisar no próximo dia.' : '',
      s.uvas && !s.equipe.cantina && !s.turnos.cantina ? 'Contrate na cantina ou assuma um turno para processar as uvas.' : '',
      s.fermentando.length || s.liberando.length ? 'Avance um dia para continuar a produção e acompanhar o diário.' : '',
    ];
    const setores = Object.entries(SETORES).map(([id, setor]) => {
      const marcado = !!s.turnos[id];
      const agendar = () => this.acao(() => trabalhar(s,id),'Você já reservou este turno ou atingiu dois turnos no dia.');
      return h('article',{'data-setor':id},h('div',{class:'jogo-setor-topo'},icone(ICONES[id],22),h('strong',{},setor.nome)),
        h('div',{class:'jogo-equipe-nivel','aria-hidden':'true'},...Array.from({length:4},(_,i)=>h('i',{class:i < s.equipe[id] ? 'ocupada' : ''}))),
        h('span',{},`${s.equipe[id]} na equipe${marcado ? ' · Seu turno reservado' : ''}`),
        h('div',{class:'jogo-acoes'},bt(`Visitar ${setor.nome.toLowerCase()}`,() => this.visitar(id)),
          bt('Assumir turno',agendar,{ disabled:marcado || todosTurnos, tipo:'mini' })));
    });
    const fases = [['grape','Uvas',`${decimal.format(s.uvas)} kg`,s.uvas],['factory','Fermentação e análise',L(s.fermentando),s.fermentando.length],
      ['barrel','Adega',L(s.liberando),s.liberando.length],['bottle','Pronto para envase',L(s.pronto),s.pronto.length],['market','Mercado',`${mercado.estoque} garrafas`,mercado.estoque]];
    return h('div',{class:'jogo-pilha'},
      section('Produção',h('ol',{class:'jogo-fluxo'},...fases.map(([ic,titulo,quantidade,ativo]) => h('li',{class:ativo ? 'com-estoque' : ''},
        icone(ic,19),h('span',{},titulo),h('strong',{},quantidade)))),h('p',{class:'jogo-texto jogo-proximo',role:'status'},proximos.find(Boolean) || 'Organize a equipe, confira as uvas e avance um dia.')),
      section('Setores',texto('Contrate a equipe ou assuma até dois turnos por dia. O movimento de produção acontece ao avançar um dia.'),
        h('div',{class:'jogo-setores'},...setores)),
      section('Diário', h('ul',{class:'jogo-diario'},...s.diario.slice(0,8).map(x => h('li',{},x)))));
  }

  equipe(s) {
    return h('div',{class:'jogo-pilha'},section('Contratações',texto('As diárias são descontadas quando um dia avança. O caixa disponível determina quantas pessoas trabalham.'),
      ...Object.entries(SETORES).map(([id, setor]) => h('div',{class:'jogo-linha'},
        h('div',{},h('strong',{},setor.cargo),h('p',{},`${setor.nome} · ${s.equipe[id]} de 4 · ${reais(setor.diaria)}/dia por pessoa`)),
        h('div',{class:'jogo-acoes'},bt(`Contratar por ${reais(setor.entrada)}`,() => this.acao(() => contratar(s,id)),{disabled:s.equipe[id]>=4 || s.caixa < setor.entrada}),
          bt('Dispensar',() => this.acao(() => dispensar(s,id)),{disabled:s.equipe[id] === 0,'aria-label':`Dispensar em ${setor.nome.toLowerCase()}`}))))),
    section('Melhorias',...Object.entries(MELHORIAS).map(([id,m]) => h('div',{class:'jogo-linha'},
      h('div',{},h('strong',{},m.nome),h('p',{},m.nota)),
      bt(s.melhorias[id] ? 'Instalada' : `Comprar por ${reais(m.custo)}`,() => this.acao(() => melhorar(s,id)),{disabled:s.melhorias[id] || s.caixa < m.custo})))));
  }

  mercado(s) {
    const { estoque, qtd, disponivel, precoReferencia } = cotarMercado(s);
    const venda = bt(`Vender ${qtd} ${qtd === 1 ? 'garrafa' : 'garrafas'}`,() => this.acao(() => vender(s)),{disabled:!qtd,tipo:'jogo-principal'});
    const campo = h('input',{id:'preco-vinicola',name:'preco',type:'number',value:s.preco,min:12,max:120,step:1});
    const procura = dado('Procura restante hoje',`${disponivel} garrafas`);
    campo.onchange = () => {
      s.preco = Math.max(12, Math.min(120, Math.round(Number(campo.value) || s.preco)));
      campo.value = s.preco;
      const m = cotarMercado(s);
      procura.querySelector('strong').textContent = `${m.disponivel} garrafas`;
      venda.textContent = `Vender ${m.qtd} ${m.qtd === 1 ? 'garrafa' : 'garrafas'}`;
      venda.disabled = !m.qtd;
      this.persistir();
    };
    return h('div',{class:'jogo-pilha'},
      section('Balcão de vendas',h('div',{class:'jogo-indicadores'},dado('Estoque',`${estoque} garrafas`),procura,
        dado('Preço de referência',reais(precoReferencia)),dado('Reputação',`${s.reputacao}/100`)),
        h('div',{class:'jogo-cobranca'},h('label',{for:campo.id},'Preço por garrafa (R$)',campo),venda),
        texto(estoque ? 'O preço afeta a procura. A reputação cresce com as vendas de vinhos bem avaliados.' : 'As garrafas chegam aqui depois da fermentação, da análise e do envase na cantina.'),
        bt(this.mostrarLoja ? 'Recolher mercado em 3D' : 'Ver mercado em 3D',() => { this.mostrarLoja = !this.mostrarLoja; this.render(); }),
        this.mostrarLoja && this.previaMercado(s)),
      section('Garrafas em estoque',s.garrafas.length ? s.garrafas.map(g => h('div',{class:'jogo-linha'},
        h('div',{},h('strong',{},`${ESTILOS_VINICOLA[s.tipo].nome} · ${BARRIS_VINHO[g.barril].nome}`),h('p',{},`${GARRAFAS_VINHO[g.garrafa].nome} · ${FECHAMENTOS_VINHO[g.fecho].nome}`)), h('strong',{},`${g.qtd} un.`))) : texto('Ainda sem garrafas.')),
      section('Balanço',h('div',{class:'jogo-indicadores'},dado('Receita',reais(s.receita)),dado('Despesa',reais(s.despesa)),dado('Vendas acumuladas',`${s.vendidas} garrafas`))));
  }

  previaMercado(s) {
    this.vistaMercado ??= previa3D('Prateleiras do mercado da vinícola', { alvo:.65,distancia:3.45,theta:Math.PI+.18 });
    const anterior = this.mercadoModelo;
    this.mercadoModelo = mercado3D(s);
    this.vistaMercado.mostrar(this.mercadoModelo);
    const geometrias = new Set();
    anterior?.traverse(obj => { if (obj.isMesh) geometrias.add(obj.geometry); });
    for (const g of geometrias) g.dispose();
    return this.vistaMercado.el;
  }

  async configurarVinho(s) {
    const holder = h('div',{class:'jogo-pilha'},texto('Preparando a bancada de degustação…'));
    this.corpo.append(holder);
    const { painelVinho } = await import('./degustacao.js');
    if (!holder.isConnected) return;
    limpar(holder).append(painelVinho({ ler:() => s.perfil, salvar:perfil => { s.perfil = perfil; this.persistir(); }, estilo:s.tipo, jogo:true }));
  }

  personagem() {
    const p = this.dados.personagem;
    if (!this.previaPersonagem) {
      const vista = previa3D('Explorador do QuimiCraft. Arraste ou use as setas para girar.', { alvo:1.01,distancia:3.64,theta:Math.PI+.21 });
      const rig = criarExplorador(p);
      vista.mostrar(rig.root);
      this.previaPersonagem = { vista, rig };
    }
    const { vista } = this.previaPersonagem;
    vista.desenhar();
    const campos = { pele:'Pele', cabelo:'Cor do cabelo', uniforme:'Cor da roupa', calca:'Calça', cabeloEstilo:'Cabelo', silhueta:'Silhueta', roupa:'Traje', barba:'Barba', calcado:'Calçado' };
    const nome = h('input',{id:'nome-explorador',name:'nome',value:p.nome,maxlength:32,onchange:e => this.ajustarPersonagem({nome:e.target.value})});
    const opcoes = Object.entries(OPCOES_PERSONAGEM).map(([id,lista]) => {
      if (lista[0].startsWith('#')) return h('fieldset',{class:'jogo-paleta'},h('legend',{},campos[id]),
        ...lista.map((cor,i) => bt('', e => {
          this.ajustarPersonagem({[id]:i});
          for (const b of e.currentTarget.parentNode.querySelectorAll('button')) b.setAttribute('aria-pressed',String(b === e.currentTarget));
        }, {tipo:'jogo-cor',style:{'--amostra':cor},'aria-label':`${campos[id]} ${i+1}`,'aria-pressed':String(p[id] === i)})));
      const sel = h('select',{id:`avatar-${id}`,name:id,onchange:e => this.ajustarPersonagem({[id]:Number(e.target.value)})},
        ...lista.map((op,i) => h('option',{value:i,selected:i === p[id]},op)));
      return h('label',{for:sel.id},campos[id],sel);
    });
    return h('div',{class:'jogo-personagem'},section('Explorador do QuimiCraft',vista.el,texto('Arraste para girar. Os EPIs são vestidos no posto do laboratório.'),
      bt('Explorar laboratório',() => this.abrirExploracao(),{tipo:'jogo-principal'})),
    section('Aparência',h('div',{class:'jogo-form'},h('label',{for:nome.id},'Nome',nome),opcoes),
      h('h4',{},'Equipado'),texto(Object.keys(EPIS).filter(id => p.epis[id]).map(id => EPIS[id]).join(', ') || 'Sem EPIs vestidos.')));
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
    this.dados.atual = progressoValido(slot.jogo);
    this.ajustarPersonagem(normalizarPersonagem(slot.personagem));
    this.tab = 'gestao';
    this.acao(() => true);
    toast(`Partida do espaço ${i+1} carregada.`);
  }

  async abrirExploracao() {
    this.ui.fecharModal();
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
    this.ui.fecharModal();
    try {
      if (!this.origem) this.iniciarVisita();
      this.setorVisita = id;
      app.modo = 'livre';
      const demo = this.visitas[s.tipo];
      if (!demo) {
        await app.iniciarRota('vinho',{ opcoes:{tipo:s.tipo} });
        this.visitas[s.tipo] = app.lote.id;
      } else if (app.lote?.id !== demo) await app.trocarLote(demo);
      if (id === 'lab') await this.abrirExploracao();
      else {
        await app.irEtapa(id === 'campo' ? 0 : 2);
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
    const id = this.app.local === 'lab' ? 'lab' : this.app.etapa?.id === 'vinhedo' ? 'campo' : 'cantina';
    const visivel = !!s && !!this.setorVisita && Object.values(this.visitas).includes(this.app.lote?.id) && this.app.local !== 'catalogo';
    const estacao = this.app.estacao?.grupo;
    const chaveEquipes = visivel ? `${id}:${s.equipe[id]}` : '';
    if (this.chaveEquipe !== chaveEquipes || this.cenaEquipe !== estacao) {
      this.equipeVista?.raiz.removeFromParent();
      this.chaveEquipe = chaveEquipes;
      this.cenaEquipe = estacao;
      this.equipeVista = visivel && s.equipe[id] ? equipe3D(id,s.equipe[id]) : null;
      if (this.equipeVista) estacao?.add(this.equipeVista.raiz);
    }
    this.hud.hidden = !visivel;
    if (!visivel) return;
    const pronto = s.turnos[id] || Object.values(s.turnos).filter(Boolean).length >= 2;
    limpar(this.hud).append(h('strong',{},`${SETORES[id].nome} · Equipe ${s.equipe[id]}`),
      bt(pronto ? 'Turno indisponível' : 'Assumir turno aqui',() => { if (trabalhar(s,id)) { this.persistir(); this.renderVisita(); toast('Seu turno foi reservado para o próximo dia.'); } },{disabled:pronto,tipo:'mini'}),
      bt('Gestão',() => this.abrir('gestao'),{tipo:'mini'}),bt(this.origem?.app.lote ? 'Voltar ao lote' : 'Encerrar visita',() => this.encerrarVisita(),{tipo:'mini'}));
  }

  quadro(anim) { this.equipeVista?.animar(anim.t); }

  encerrarVisita(abrirGestao = true) {
    const origem = this.origem;
    if (!origem) return;
    this.app.estacaoLab?.explorador?.alternar(false,{focar:false});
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
  }
}
