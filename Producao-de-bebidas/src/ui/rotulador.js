import { h, limpar, toast } from './dom.js';

const LARGURA = 480;
const ALTURA = 440;
const MODELOS = {
  classico: { nome: 'Clássico', fundo: '#f4e8ce', tinta: '#432b2c', acento: '#963e4c' },
  botânico: { nome: 'Botânico', fundo: '#e4efe2', tinta: '#173d33', acento: '#4b7e65' },
  contraste: { nome: 'Alto contraste', fundo: '#162a43', tinta: '#f8f2df', acento: '#e7ad67' },
  livre: { nome: 'Em branco', fundo: '#ffffff', tinta: '#232a32', acento: '#386c80' },
};

function criarTela() {
  return h('canvas', { width: LARGURA, height: ALTURA });
}

function enquadrar(ctx, foto, ajuste) {
  const escala = (ajuste === 'inteira' ? Math.min : Math.max)(LARGURA / foto.width, ALTURA / foto.height);
  const w = foto.width * escala, h = foto.height * escala;
  ctx.drawImage(foto, (LARGURA - w) / 2, (ALTURA - h) / 2, w, h);
}

function desenharModelo(ctx, d) {
  ctx.fillStyle = d.fundo;
  ctx.fillRect(0, 0, LARGURA, ALTURA);
  if (d.foto) enquadrar(ctx, d.foto, d.ajuste);
  if (!d.texto) return;

  if (d.foto) {
    ctx.fillStyle = d.fundo + 'e8';
    ctx.fillRect(30, 126, LARGURA - 60, 204);
  } else if (d.modelo === 'classico') {
    ctx.strokeStyle = d.acento;
    ctx.lineWidth = 3;
    ctx.strokeRect(26, 26, LARGURA - 52, ALTURA - 52);
    ctx.strokeRect(34, 34, LARGURA - 68, ALTURA - 68);
  } else if (d.modelo === 'botânico') {
    ctx.strokeStyle = d.acento;
    ctx.lineWidth = 3;
    for (const espelho of [1, -1]) {
      ctx.save();
      ctx.translate(LARGURA / 2, 0);
      ctx.scale(espelho, 1);
      ctx.beginPath();
      ctx.moveTo(70, 110);
      ctx.quadraticCurveTo(146, 106, 182, 50);
      for (const x of [112, 140, 158]) {
        ctx.moveTo(x, 93 - (x - 112) / 2);
        ctx.quadraticCurveTo(x + 20, 101, x + 36, 75 - (x - 112) / 2);
      }
      ctx.stroke();
      ctx.restore();
    }
  } else if (d.modelo === 'contraste') {
    ctx.fillStyle = d.acento;
    ctx.fillRect(0, 0, LARGURA, 38);
    ctx.fillRect(30, ALTURA - 47, LARGURA - 60, 3);
  }

  ctx.fillStyle = d.tinta;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = d.modelo === 'classico' ? '700 66px Georgia, serif' : '800 64px system-ui, sans-serif';
  ctx.fillText(d.nome, LARGURA / 2, 195, LARGURA - 92);
  ctx.font = '600 27px system-ui, sans-serif';
  ctx.fillText(d.descricao, LARGURA / 2, 259, LARGURA - 88);
  ctx.font = '600 21px system-ui, sans-serif';
  ctx.fillText(d.rodape, LARGURA / 2, d.foto ? 303 : 361, LARGURA - 88);
}

function desenharTraco(ctx, { pontos, cor, largura, borracha }) {
  if (!pontos.length) return;
  ctx.globalCompositeOperation = borracha ? 'destination-out' : 'source-over';
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.fillStyle = ctx.strokeStyle = cor;
  ctx.lineWidth = largura;
  ctx.beginPath();
  const [primeiro, ...resto] = pontos;
  if (!resto.length) {
    ctx.arc(primeiro.x, primeiro.y, largura / 2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.moveTo(primeiro.x, primeiro.y);
    for (const p of resto) ctx.lineTo(p.x, p.y);
    ctx.stroke();
  }
  ctx.globalCompositeOperation = 'source-over';
}

export function abrirRotulador(ui, rotulador) {
  const anterior = rotulador.ler();
  const dados = anterior ? { ...anterior.dados, tracos: [...anterior.dados.tracos] } : {
    modelo: 'classico', ...MODELOS.classico,
    nome: rotulador.nome, descricao: '', rodape: rotulador.volume,
    texto: true, foto: null, ajuste: 'cobrir', tracos: [],
  };
  const modal = ui.modal('Rotulador', true);
  const tela = criarTela();
  tela.setAttribute('aria-label', 'Prévia do rótulo');
  const ctx = tela.getContext('2d');
  const desenho = criarTela();
  const camada = desenho.getContext('2d');
  const aviso = h('p', { class: 'rotulo-status', role: 'status' });
  let traco = null;
  let ponteiro = null;
  let borracha = false;
  let frame = 0;
  let arquivoVersao = 0;

  const atualizar = () => {
    frame = 0;
    desenharModelo(ctx, dados);
    camada.clearRect(0, 0, LARGURA, ALTURA);
    for (const t of dados.tracos) desenharTraco(camada, t);
    if (traco) desenharTraco(camada, traco);
    ctx.drawImage(desenho, 0, 0);
  };
  const agendar = () => { if (!frame) frame = requestAnimationFrame(atualizar); };
  const aba = h('div', { class: 'rotulo-abas', role: 'group', 'aria-label': 'Ferramentas do rótulo' });
  const painel = h('div', { class: 'rotulo-painel' });
  const texto = h('input', { type: 'checkbox', name: 'texto-rotulo', checked: dados.texto, onchange: (e) => { dados.texto = e.target.checked; agendar(); } });
  const campo = (titulo, chave, tipo = 'text') => h('label', {}, titulo, h('input', {
    name: `rotulo-${chave}`, type: tipo, value: dados[chave], maxlength: tipo === 'text' ? 48 : null,
    oninput: (e) => { dados[chave] = e.target.value; agendar(); },
  }));
  const caixaModelo = () => {
    limpar(painel);
    const modelos = h('select', { name: 'modelo-rotulo', onchange: (e) => {
      const { fundo, tinta, acento } = MODELOS[e.target.value];
      Object.assign(dados, { modelo: e.target.value, fundo, tinta, acento, texto: e.target.value !== 'livre' });
      caixaModelo();
      painel.querySelector('select').focus();
      agendar();
    } }, ...Object.entries(MODELOS).map(([id, m]) => h('option', { value: id, selected: dados.modelo === id }, m.nome)));
    texto.checked = dados.texto;
    painel.append(h('label', {}, 'Modelo', modelos), h('label', { class: 'rotulo-check' }, texto, 'Mostrar textos'),
      campo('Nome do produto', 'nome'), campo('Linha complementar', 'descricao'), campo('Rodapé', 'rodape'),
      h('div', { class: 'rotulo-cores' }, campo('Fundo', 'fundo', 'color'), campo('Texto', 'tinta', 'color'), campo('Detalhe', 'acento', 'color')));
  };
  const carregarImagem = async (e) => {
    const arquivo = e.target.files[0];
    if (!arquivo) return;
    const versao = ++arquivoVersao;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(arquivo.type) || arquivo.size > 12 * 1024 ** 2) {
      aviso.textContent = 'Escolha uma imagem PNG, JPEG ou WebP de até 12 MB.';
      aplicar.disabled = false;
      e.target.value = '';
      return;
    }
    const url = URL.createObjectURL(arquivo);
    aplicar.disabled = true;
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      if (versao !== arquivoVersao || !modal.contains(tela) || modal.closest('.modal').hidden) return;
      const foto = criarTela();
      const fator = Math.min(1, 960 / Math.max(img.naturalWidth, img.naturalHeight));
      foto.width = Math.max(1, Math.round(img.naturalWidth * fator));
      foto.height = Math.max(1, Math.round(img.naturalHeight * fator));
      foto.getContext('2d').drawImage(img, 0, 0, foto.width, foto.height);
      Object.assign(dados, { foto, texto: false });
      aviso.textContent = 'Imagem aplicada ao rótulo.';
      atualizar();
    } catch {
      if (versao === arquivoVersao) aviso.textContent = 'Não foi possível abrir essa imagem.';
    } finally {
      URL.revokeObjectURL(url);
      if (versao === arquivoVersao) aplicar.disabled = false;
      e.target.value = '';
    }
  };
  const caixaImagem = () => {
    painel.append(h('label', {}, 'Imagem do rótulo', h('input', { type: 'file', name: 'imagem-rotulo', accept: 'image/png,image/jpeg,image/webp', onchange: carregarImagem })),
      h('label', {}, 'Encaixe', h('select', { name: 'encaixe-rotulo', onchange: (e) => { dados.ajuste = e.target.value; agendar(); } },
        h('option', { value: 'cobrir', selected: dados.ajuste === 'cobrir' }, 'Preencher rótulo'),
        h('option', { value: 'inteira', selected: dados.ajuste === 'inteira' }, 'Mostrar imagem inteira'))),
      h('button', { type: 'button', class: 'bt mini', onclick: () => {
        ++arquivoVersao;
        aplicar.disabled = false;
        dados.foto = null;
        aviso.textContent = 'Imagem retirada.';
        agendar();
      } }, 'Retirar imagem'));
  };
  const corPincel = h('input', { type: 'color', name: 'pincel-cor', value: '#273848' });
  const espessura = h('input', { type: 'range', name: 'pincel-tamanho', min: 2, max: 40, value: 6 });
  const undo = h('button', { type: 'button', class: 'bt mini', onclick: () => { dados.tracos.pop(); undo.disabled = !dados.tracos.length; agendar(); } }, 'Desfazer traço');
  const caixaDesenho = () => {
    const ferramenta = (label, apagar) => h('button', { type: 'button', class: 'bt mini', 'aria-pressed': String(borracha === apagar), onclick: () => { borracha = apagar; montarFerramenta('desenho'); painel.querySelector(`button[aria-pressed="true"]`).focus(); } }, label);
    undo.disabled = !dados.tracos.length;
    painel.append(h('p', {}, 'Arraste sobre a prévia para desenhar.'), h('div', { class: 'rotulo-ferramentas' },
      ferramenta('Pincel', false), ferramenta('Borracha', true)),
    h('label', {}, 'Cor do pincel', corPincel), h('label', {}, 'Espessura', espessura), undo);
  };
  const botoes = [['modelo', 'Modelo'], ['imagem', 'Imagem'], ['desenho', 'Desenho']].map(([id, nome]) => {
    const botao = h('button', { type: 'button', class: 'bt mini', onclick: () => montarFerramenta(id) }, nome);
    aba.append(botao);
    return [id, botao];
  });
  let ativa;
  function montarFerramenta(id) {
    ativa = id;
    for (const [chave, botao] of botoes) botao.setAttribute('aria-pressed', String(chave === id));
    tela.classList.toggle('rotulo-pintura', id === 'desenho');
    limpar(painel);
    if (id === 'modelo') caixaModelo();
    else if (id === 'imagem') caixaImagem();
    else caixaDesenho();
  }

  const posicao = (e) => {
    const r = tela.getBoundingClientRect();
    return { x: (e.clientX - r.left) * LARGURA / r.width, y: (e.clientY - r.top) * ALTURA / r.height };
  };
  tela.addEventListener('pointerdown', (e) => {
    if (ativa !== 'desenho' || ponteiro != null || e.button !== 0) return;
    ponteiro = e.pointerId;
    tela.setPointerCapture(ponteiro);
    traco = { pontos: [posicao(e)], cor: corPincel.value, largura: Number(espessura.value), borracha };
    agendar();
  });
  tela.addEventListener('pointermove', (e) => {
    if (e.pointerId !== ponteiro || !traco) return;
    const p = posicao(e);
    const ultimo = traco.pontos.at(-1);
    if (Math.hypot(p.x - ultimo.x, p.y - ultimo.y) >= 2) traco.pontos.push(p);
    agendar();
  });
  for (const tipo of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    tela.addEventListener(tipo, (e) => {
      if (e.pointerId !== ponteiro || !traco) return;
      dados.tracos.push(traco);
      traco = null;
      ponteiro = null;
      undo.disabled = false;
      agendar();
    });
  }

  const aplicar = h('button', { type: 'button', class: 'bt destaque', onclick: () => {
    ++arquivoVersao;
    if (frame) cancelAnimationFrame(frame);
    atualizar();
    const arte = criarTela();
    arte.getContext('2d').drawImage(tela, 0, 0);
    rotulador.salvar({ dados, arte });
    ui.fecharModal();
    toast('Rótulo aplicado às garrafas.');
  } }, 'Aplicar rótulo');
  modal.append(h('div', { class: 'rotulo-editor' },
    h('div', { class: 'rotulo-previa' }, tela),
    h('div', { class: 'rotulo-opcoes' }, aba, painel, aviso)),
  h('div', { class: 'rotulo-rodape' },
    anterior ? h('button', { type: 'button', class: 'bt sutil', onclick: () => {
      rotulador.salvar(null); ui.fecharModal(); toast('Rótulo retirado.');
    } }, 'Retirar rótulo') : null, aplicar));
  montarFerramenta('modelo');
  atualizar();
}
