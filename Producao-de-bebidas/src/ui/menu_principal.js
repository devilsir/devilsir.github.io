// Tela de abertura: lista de modos sobre a cena 3D da vinícola.
// A mesma cena serve de fundo sempre que não há nenhuma estação montada (escolha de rota, partidas, ajuda).
import { h, limpar } from './dom.js';
import { adiantarJogo } from '../app/precarga.js';

export class MenuPrincipal {
  constructor(ui) {
    this.ui = ui;
    this.app = ui.app;
    this.dialogo = document.getElementById('menuPrincipal');
    this.lista = document.getElementById('aberturaMenu');
    this.extras = document.getElementById('aberturaExtras');
    this.gatilho = document.getElementById('btMenuPrincipal');
    this.gatilho.onclick = () => this.abrir();
    this.dialogo.addEventListener('close', () => {
      this.gatilho.setAttribute('aria-expanded', 'false');
      this.atualizarFundo();
    });
    // Sem nada aberto atrás, Esc não pode deixar a pessoa numa tela vazia.
    this.dialogo.addEventListener('cancel', (e) => { if (!this.temAtras) e.preventDefault(); });
    this.dialogo.addEventListener('keydown', (e) => this.navegar(e));
  }

  get aberto() { return this.dialogo.open; }
  get temAtras() { return !!this.app.estacao || !!this.app.jogo?.dados.atual; }

  abrir() {
    this.montar();
    if (!this.dialogo.open) this.dialogo.showModal();
    this.gatilho.setAttribute('aria-expanded', 'true');
    this.atualizarFundo();
    const primeiro = this.lista.querySelector('button');
    primeiro?.focus({ preventScroll: true });
    // Ao abrir, a câmera mostra o quadro inteiro; ela só se aproxima quando a pessoa percorre a lista.
    this.destacar(primeiro, 'inicio');
  }

  destacar(botao, pose) {
    for (const b of this.lista.querySelectorAll('[data-ativo]')) b.removeAttribute('data-ativo');
    botao?.setAttribute('data-ativo', '');
    this.cena?.focar(pose);
  }

  fechar() { if (this.dialogo.open) this.dialogo.close(); }

  /** Fecha a abertura e segue; ao cancelar a próxima janela, a pessoa volta para cá. */
  seguir(fn) {
    this.fechar();
    return fn(() => this.abrir());
  }

  itens() {
    const { app, ui } = this, { jogo } = app, itens = [];
    const partida = jogo?.dados.atual;
    if (partida) {
      itens.push({ pose: 'jogo', nome: 'Voltar à vinícola', texto: `${partida.nome} · dia ${partida.dia}`, acao: () => { this.fechar(); jogo.continuar(); } });
    } else {
      if (app.lote && app.estacao) {
        itens.push({ pose: 'guiado', nome: 'Voltar ao lote', texto: `${app.lote.id} · ${app.rotaMod?.nome ?? app.lote.nome}`, acao: () => this.fechar() });
      }
      const ultima = jogo?.ultimaPartida();
      if (ultima) {
        itens.push({ pose: 'jogo', nome: 'Continuar', texto: `${ultima.jogo.nome} · dia ${ultima.jogo.dia}`, acao: () => { this.fechar(); jogo.carregarSlot(ultima.indice); } });
      }
      const aula = !app.lote && app.aulaSalva;
      if (aula) itens.push({ pose: 'guiado', nome: 'Continuar a aula', texto: `${aula.nome}, etapa ${aula.etapa + 1} de ${aula.total}: ${aula.titulo}`, acao: () => { this.fechar(); app.jogo?.sairModo(); app.continuarAula(); } });
      itens.push({ pose: 'jogo', nome: ultima ? 'Partidas' : 'Minha vinícola', texto: ultima ? 'Abra outra vinícola ou comece uma nova.' : 'Produza, contrate e venda no seu próprio negócio.',
        acao: () => { this.fechar(); jogo.abrir('saves'); } });
    }
    itens.push(
      { pose: 'guiado', nome: 'Aula guiada', texto: 'Um lote do campo ao envase, passo a passo.', acao: () => this.seguir((voltar) => ui.escolherRota('guiado', voltar)) },
      { pose: 'livre', nome: 'Exploração livre', texto: 'Qualquer etapa e qualquer máquina, sem ordem.', acao: () => this.seguir((voltar) => ui.escolherRota('livre', voltar)) },
      { pose: 'desafio', nome: 'Desafios', texto: 'Investigue amostras e descubra o que deu errado.', acao: () => this.seguir((voltar) => ui.listaDesafios(voltar)) },
    );
    return itens;
  }

  montar() {
    const { app, ui } = this;
    limpar(this.lista).append(...this.itens().map(({ nome, texto, pose, acao }, i) => {
      const id = `abertura-item-${i}`;
      return h('button', { type: 'button', class: 'abertura-item', style: { '--i': i }, 'aria-describedby': id, onclick: acao, onfocus: (e) => this.destacar(e.currentTarget, pose),
        onmouseenter: (e) => { this.destacar(e.currentTarget, pose); e.currentTarget.focus({ preventScroll: true }); } },
        h('span', { class: 'abertura-item-nome' }, nome), h('span', { class: 'abertura-item-texto', id }, texto));
    }));
    const extra = (nome, acao) => h('button', { type: 'button', onclick: acao, onfocus: () => this.cena?.focar('inicio') }, nome);
    limpar(this.extras).append(
      extra('Catálogo 3D', () => { this.fechar(); app.jogo?.sairModo(); app.abrirCatalogo(); }),
      extra('Opções', () => this.seguir((voltar) => ui.opcoes(voltar))),
      extra('Ajuda', () => this.seguir((voltar) => ui.ajuda(voltar))),
      this.temAtras && extra('Fechar', () => this.fechar()) || '',
    );
  }

  navegar(e) {
    const passo = { ArrowDown: 1, ArrowUp: -1, Home: -Infinity, End: Infinity }[e.key];
    if (!passo) return;
    const botoes = [...this.lista.querySelectorAll('button')], i = botoes.indexOf(document.activeElement);
    const alvo = passo === -Infinity ? 0 : passo === Infinity ? botoes.length - 1 : (i + passo + botoes.length) % botoes.length;
    e.preventDefault();
    botoes[i < 0 ? 0 : alvo]?.focus();
  }

  atualizarFundo() {
    const { motor } = this.app;
    const ativa = this.dialogo.open || !this.app.estacao;
    document.body.classList.toggle('em-abertura', ativa);
    if (!ativa) { motor.definirAbertura(null); return; }
    if (this.cena) { motor.definirAbertura(this.cena); return; }
    this._carregando ??= import('../render/cena_abertura.js').then(async ({ montarCenaAbertura }) => {
      const cena = montarCenaAbertura(motor.renderer, { enfeites: motor.desempenho.decoracoesSazonais !== 'off' });
      await cena.preparar();
      this.cena = cena;
      document.body.classList.add('abertura-pronta');
      this.atualizarFundo();
    }).catch((erro) => console.error(erro)) // sem a cena, o menu continua sobre o fundo escuro
      .then(adiantarJogo);
  }
}
