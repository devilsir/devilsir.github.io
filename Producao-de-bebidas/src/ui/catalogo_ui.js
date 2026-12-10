// Interface do Catálogo de Modelos 3D: busca, filtros por categoria, controles vivos e ficha técnica.
import { h, limpar } from './dom.js';
import { abrirRotulador } from './rotulador.js';
import { icone } from './icones.js';
import { CATALOGO_MODELOS, CATEGORIAS_CATALOGO, completarCatalogoJogo } from '../estacoes/catalogo3d.js';
import { desenharVistaInstrumento } from './lab_vistas.js';
import { criarControladorLupa3D } from './lupa3d.js';
import { Microscopio, Espectrometro } from '../sim/instrumentos/microbiologia.js';

let catVistaRaf = 0;
let estadoCampus = 'pendente';
let promessaCampus;
let catLupa3d = null;

function normalizar(txt) {
  return String(txt || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

export function filtrarCatalogo(busca = '', categoria = 'todos') {
  const q = normalizar(busca);
  return CATALOGO_MODELOS.filter((item) => {
    if (categoria !== 'todos' && item.categoria !== categoria && !item.categoriasExtras?.includes(categoria)) return false;
    if (!q) return true;
    const alvo = normalizar(`${item.nome} ${item.id} ${(item.tags || []).join(' ')} ${item.descricao || ''}`);
    return q.split(/\s+/).every((tok) => alvo.includes(tok));
  });
}

/** Atualiza apenas o destaque do item selecionado na lista do catálogo SEM recriar o DOM nem resetar a rolagem. */
export function atualizarSelecaoCatalogoEsq(ui) {
  const root = ui.esq;
  const lista = root?.querySelector('.cat-lista');
  if (!lista) {
    renderCatalogoEsq(ui);
    return;
  }
  const atual = ui.app.catalogoEstado.modeloId;
  lista.querySelectorAll('.cat-item').forEach((btn) => {
    const ativo = btn.dataset.catId === atual;
    btn.classList.toggle('ativo', ativo);
    btn.setAttribute('aria-selected', String(ativo));
  });
}

/** Renderiza o painel esquerdo do catálogo (busca por nome, categorias e lista de modelos). */
export function renderCatalogoEsq(ui, { preservarRolagem = true } = {}) {
  const app = ui.app;
  const cat = app.catalogoEstado;
  const root = ui.esq;
  const prevRootScroll = preservarRolagem ? root.scrollTop : 0;
  const prevCorpoScroll = preservarRolagem ? (root.querySelector('.painel-corpo')?.scrollTop || 0) : 0;
  const prevListaScroll = preservarRolagem ? (root.querySelector('.cat-lista')?.scrollTop || 0) : 0;
  limpar(root);

  const btVoltar = h(
    'button',
    { type: 'button', class: 'bt mini sutil', onclick: () => app.voltarCatalogo() },
    icone('arrowLeft', 13),
    app.lote ? 'Simulação' : 'Rotas',
  );

  const inp = h('input', {
    id: 'buscaCatalogo',
    type: 'search',
    class: 'cat-busca',
    placeholder: 'Buscar modelo 3D…',
    value: cat.busca,
    autocomplete: 'off',
    'aria-label': 'Filtrar modelos 3D por nome',
  });

  const lupa = icone('search', 14);
  const busca = h('div', { class: 'cat-busca-wrap' }, inp, lupa);
  function destacarBusca(editando=false) {
    busca.classList.toggle('cat-busca-editando', editando || document.activeElement === inp || inp.value.length > 0);
  }
  inp.addEventListener('focus', () => destacarBusca(true));
  inp.addEventListener('pointerdown', () => destacarBusca(true));
  inp.addEventListener('blur', () => destacarBusca());
  inp.addEventListener('input', () => destacarBusca());
  inp.addEventListener('search', () => destacarBusca());
  destacarBusca();

  const contEl = h('div', { class: 'cat-cont' });
  const listaEl = h('div', { class: 'cat-lista', role: 'listbox', 'aria-label': 'Lista de modelos 3D' });

  const carregarCampus = () => {
    if (estadoCampus === 'carregado') return;
    if (!promessaCampus) {
      estadoCampus = 'carregando';
      promessaCampus = completarCatalogoJogo().then(() => {
        estadoCampus = 'carregado';
      }, erro => {
        console.error('Carregamento do catálogo 3D', erro);
        estadoCampus = 'erro';
        promessaCampus = null;
      });
    }
    atualizarFiltros();
    renderLista();
    promessaCampus.then(() => {
      if (root.contains(listaEl)) { atualizarFiltros(); renderLista(); }
    });
  };
  const renderLista = () => {
    const pendente=estadoCampus==='carregando';
    const definitivo=estadoCampus==='carregado';
    // Limpeza já nasce com todos os modelos locais; os demais resultados só
    // aparecem após a indexação para não reorganizar uma lista parcial.
    const itens=pendente && cat.categoria!=='limpeza' ? [] : filtrarCatalogo(cat.busca,cat.categoria);
    contEl.textContent=definitivo?`Exibindo ${itens.length} de ${CATALOGO_MODELOS.length} modelos 3D`:
      pendente?'Carregando catálogo 3D…':`Exibindo ${itens.length} modelos disponíveis`;
    contEl.setAttribute('role','status');
    listaEl.setAttribute('aria-busy',String(pendente && cat.categoria!=='limpeza'));
    const anterior=listaEl.scrollTop;
    limpar(listaEl);
    if(estadoCampus==='erro'){
      listaEl.append(h('button',{type:'button',class:'bt mini',onclick:carregarCampus},'Tentar carregar o catálogo novamente'));
    }
    if (!itens.length) {
      if (estadoCampus === 'carregando') return;
      listaEl.append(h('div', { class: 'vazio-box' }, 'Nenhum modelo encontrado para esse filtro.'));
      return;
    }
    const icPorCat = Object.fromEntries(CATEGORIAS_CATALOGO.map((c) => [c.id, c.icone]));
    for (const item of itens) {
      const ativo = item.id === cat.modeloId;
      listaEl.append(
        h(
          'button',
          {
            type: 'button',
            class: `cat-item ${ativo ? 'ativo' : ''}`,
            'data-cat-id': item.id,
            role: 'option',
            'aria-selected': String(ativo),
            onclick: () => app.selecionarModeloCatalogo(item.id),
          },
          h('span', { class: 'cat-ic', 'aria-hidden': 'true' }, icPorCat[cat.categoria==='todos'?item.categoria:cat.categoria] || '🧊'),
          h(
            'span',
            { class: 'cat-txt' },
            h('strong', {}, item.nome),
          ),
        ),
      );
    }
    listaEl.scrollTop=anterior;
  };

  inp.oninput = (e) => {
    cat.busca = e.target.value;
    renderLista();
    listaEl.scrollTop=0;
  };

  const botoesFiltros = new Map();
  const filtros = h('div', { class: 'cat-filtros', role: 'group', 'aria-label': 'Categorias do catálogo' });
  for (const c of CATEGORIAS_CATALOGO) {
    const botao = h('button', {
      type: 'button',
      class: 'bt mini',
      'data-cat-filtro': c.id,
      onclick: () => {
        cat.categoria = c.id;
        atualizarFiltros();
        renderLista();
        listaEl.scrollTop = 0;
        corpoEl.scrollTop = 0;
      },
    },`${c.icone} ${c.nome}`);
    botoesFiltros.set(c.id, botao);
    filtros.append(botao);
  }
  const atualizarFiltros = () => {
    for (const [id,botao] of botoesFiltros) {
      const ativo=cat.categoria===id;
      botao.classList.toggle('destaque',ativo);
      botao.setAttribute('aria-pressed',String(ativo));
    }
  };
  const corpoEl = h('div', { class: 'painel-corpo' }, contEl, listaEl);
  root.append(
    h(
      'div',
      { class: 'painel-topo' },
      h(
        'div',
        { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '4px' } },
        h('div', { class: 'eyebrow', style: { marginBottom: 0 } }, icone('cube', 12), 'Vitrine interativa'),
        btVoltar,
      ),
      h('h2', {}, 'Catálogo 3D'),
      busca,
      filtros,
    ),
    corpoEl,
  );
  if (estadoCampus === 'pendente' || estadoCampus === 'carregando') carregarCampus();
  else { atualizarFiltros(); renderLista(); }
  if (preservarRolagem) {
    root.scrollTop = prevRootScroll;
    corpoEl.scrollTop = prevCorpoScroll;
    listaEl.scrollTop = prevListaScroll;
  }
}

/** Renderiza o painel direito do catálogo com os controles e dimensões do modelo. */
export function renderCatalogoDir(ui, { preservarRolagem = true } = {}) {
  const app = ui.app;
  const cat = app.catalogoEstado;
  const item = CATALOGO_MODELOS.find((m) => m.id === cat.modeloId) || CATALOGO_MODELOS[0];
  const st = cat.valores;
  const root = ui.dir;
  const prevRootScroll = preservarRolagem ? root.scrollTop : 0;
  const prevCorpoScroll = preservarRolagem ? (root.querySelector('.painel-corpo')?.scrollTop || 0) : 0;
  limpar(root);

  const meta = app.estacao?.meta;

  const topo = h(
    'div',
    { class: 'painel-topo' },
    h('div', { class: 'eyebrow' }, icone('layers', 12), 'Inspeção do modelo'),
    h('h2', {}, item.nome),
    h('p', { class: 'objetivo', style: { marginBottom: 0 } }, item.descricao),
  );

  const secInfo = h(
    'section',
    { class: 'secao' },
    h('h3', {}, 'Câmera'),
    h(
      'div',
      { style: { display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '6px' } },
      h('button', {
        type: 'button',
        class: `bt mini ${cat.girar ? 'destaque' : ''}`,
        onclick: () => {
          cat.girar = !cat.girar;
          renderCatalogoDir(ui);
        },
      }, icone('rotate', 13), cat.girar ? 'Girando' : 'Girar'),
      h('button', {
        type: 'button',
        class: 'bt mini',
        onclick: () => {
          const cam = app.estacao?.reenquadrar?.();
          if (cam) app.motor.irPara(cam);
        },
      }, icone('focus', 13), 'Enquadrar'),
    ),
    meta
      ? h(
        'div',
        { class: 'cat-meta' },
        h('span', {}, item.unidadesPorMm
          ? `Dimensões: ${[meta.dim.x, meta.dim.y, meta.dim.z].map((valor) => (valor / item.unidadesPorMm).toLocaleString('pt-BR', { maximumFractionDigits: 1 })).join(' × ')} mm`
          : `Dimensões: ${meta.dim.x.toFixed(2)} × ${meta.dim.y.toFixed(2)} × ${meta.dim.z.toFixed(2)} m`),
        h('span', {}, `Malhas: ${meta.malhas} · ~${meta.triangulos.toLocaleString('pt-BR')} triângulos`),
      )
      : '',
  );

  const secCtrl = h('section', { class: 'secao' }, h('h3', {}, 'Controles de visualização'));
  if (!item.controles?.length) {
    secCtrl.append(h('p', { class: 'fonte', style: { margin: 0 } }, 'Modelo estático — arraste para orbitar ou ative Corte (C).'));
  } else {
    for (const c of item.controles) {
      if (c.tipo === 'toggle') {
        const bt = h(
          'button',
          {
            type: 'button',
            class: 'tg',
            'aria-label': c.label,
            'aria-pressed': String(!!st[c.id]),
            onclick: () => {
              st[c.id] = !st[c.id];
              renderCatalogoDir(ui);
            },
          },
          st[c.id] ? (c.rotuloLigado ?? 'Ligado') : (c.rotuloDesligado ?? 'Desligado'),
        );
        secCtrl.append(h('div', { class: 'ctl' }, h('span', {}, c.label), bt));
      } else if (c.tipo === 'escolha') {
        const wrap = h(
          'div',
          { class: 'cat-filtros', style: { marginTop: '4px' } },
          ...c.opcoes.map(([val, rot]) => h(
            'button',
            {
              type: 'button',
              class: `bt mini ${st[c.id] === val ? 'destaque' : ''}`,
              onclick: () => {
                st[c.id] = val;
                renderCatalogoDir(ui);
              },
            },
            rot,
          )),
        );
        secCtrl.append(h('div', { class: 'ctl', style: { display: 'block' } }, h('span', {}, c.label), wrap));
      } else if (c.tipo === 'slider') {
        const valSpan = h('span', { class: 'ctl-val' }, Number(st[c.id]).toFixed(c.passo < 0.1 ? 2 : 1));
        const sl = h('input', {
          type: 'range',
          name: c.id,
          'aria-label': c.label,
          min: c.min,
          max: c.max,
          step: c.passo,
          value: st[c.id],
          oninput: (e) => {
            st[c.id] = Number(e.target.value);
            valSpan.textContent = st[c.id].toFixed(c.passo < 0.1 ? 2 : 1);
          },
        });
        secCtrl.append(h('div', { class: 'ctl' }, h('span', {}, c.label), valSpan, sl));
      }
    }
  }

  if (item.notaControle) secCtrl.append(h('p', { class: 'fonte', style: { margin: '6px 0 0' } }, item.notaControle));

  if (item.rotulador) {
    secCtrl.append(h('button', { type: 'button', class: 'bt mini', onclick: () => abrirRotulador(ui, {
      nome: 'Da Terra ao Copo', volume: '750 mL',
      ler: () => st.rotulo, salvar: (rotulo) => { st.rotulo = rotulo; },
    }) }, 'Criar ou editar rótulo'));
  }

  const secTags = h(
    'section',
    { class: 'secao' },
    h('h3', {}, 'Tags'),
    h(
      'div',
      { class: 'cat-filtros' },
      ...(item.tags || []).map((t) => h('button', {
        type: 'button',
        class: 'bt mini',
        onclick: () => {
          cat.busca = t;
          cat.categoria = 'todos';
          renderCatalogoEsq(ui);
        },
      }, `#${t}`)),
    ),
  );

  if (catVistaRaf) { cancelAnimationFrame(catVistaRaf); catVistaRaf = 0; }
  catLupa3d?.fechar();

  // Visão da Lupa em 3D REAL (WebGL scissor macro) para Ponto de Fusão, e Visão Óptica da Ocular para Refratômetro Brix!
  let secVista = null;
  if (item.id === 'simoens-ponto-fusao') {
    const abrirLupaCat = () => {
      let pfObj = null;
      app.estacao?.grupo?.traverse((o) => { if (o.userData?.estadoPF && !pfObj) pfObj = o.userData.estadoPF; });
      if (!pfObj || !app.motor) return;
      if (!catLupa3d) catLupa3d = criarControladorLupa3D(app.motor);
      catLupa3d.abrir(pfObj);
    };
    const btLupaCat = h('button', {
      type: 'button',
      class: 'bt primario mini',
      onclick: () => {
        if (catLupa3d?.estaAberta()) catLupa3d.fechar();
        else abrirLupaCat();
      },
    }, '🔍 Abrir / Fechar Lupa 3D na Cena');
    secVista = h(
      'section',
      { class: 'secao' },
      h('h3', {}, '🔍 Visão da Lupa 3D (fusão ao vivo)'),
      h('p', { class: 'fonte', style: { margin: '0 0 8px' } }, 'A lupa renderiza a amostra em 3D real no canto da cena: arraste sobre a lente para girar e use a roda do mouse para dar zoom (10×–25×).'),
      btLupaCat,
    );
    if (st.lupa) requestAnimationFrame(abrirLupaCat);
  } else if (item.id === 'lab-refratometro') {
    const cv = h('canvas', {
      width: 320,
      height: 320,
      style: { width: '100%', height: 'auto', display: 'block', borderRadius: '10px', background: '#0b121c', border: '1px solid rgba(148,163,184,0.28)' },
    });
    const leg = h('div', { class: 'fonte', style: { marginTop: '6px' } }, '');
    secVista = h(
      'section',
      { class: 'secao' },
      h('h3', {}, '👁 Visão Óptica da Ocular (°Brix / SG)'),
      cv,
      leg,
    );
    const loopVista = () => {
      if (app.local !== 'catalogo' || app.catalogoEstado.modeloId !== item.id || !cv.isConnected) {
        catVistaRaf = 0;
        return;
      }
      const brixVal = Number(st.brix ?? 14.5);
      const focoVal = Number(st.foco ?? 0.8);
      const nit = Math.max(0, Math.min(1, 1 - Math.abs(focoVal - 0.8) * 3));
      const mockI = {
        refrat: {
          escala: st.escalaAlta ? [28, 62] : [0, 32],
          imagem: () => ({
            linha: (!st.tampaAberta && st.comGota) ? brixVal : null,
            nitidez: nit,
            sintomas: nit < 0.76 ? ['Ajuste o foco da ocular.'] : [],
          }),
        },
      };
      leg.textContent = desenharVistaInstrumento(cv, 'refrat', mockI) || '';
      catVistaRaf = requestAnimationFrame(loopVista);
    };
    catVistaRaf = requestAnimationFrame(loopVista);
  } else if (item.id === 'bio-microscopio-optico') {
    const cv = h('canvas', {
      width: 340,
      height: 310,
      style: { width: '100%', height: 'auto', display: 'block', borderRadius: '10px', background: '#0b121c', border: '1px solid rgba(148,163,184,0.28)' },
    });
    const leg = h('div', { class: 'fonte', style: { marginTop: '6px' } }, '');
    secVista = h('section', { class: 'secao' }, h('h3', {}, '🔬 Visão da Ocular (Neubauer + Morfologia)'), cv, leg);
    const microPrev = new Microscopio(99);
    const loopMicro = () => {
      if (app.local !== 'catalogo' || app.catalogoEstado.modeloId !== item.id || !cv.isConnected) {
        catVistaRaf = 0;
        return;
      }
      microPrev.objetivaIdx = Number(st.objetiva ?? 2);
      microPrev.macro = Number(st.foco ?? 0.5);
      microPrev.micro = 0.5;
      microPrev.luz = Number(st.luz ?? 0.85);
      microPrev.azulMetileno = !!st.azulMetileno;
      microPrev.oleoImersao = microPrev.objetivaIdx === 3;
      microPrev.cepaDemo = st.cepa || 'ca11';
      microPrev.contaminanteDemo = st.contaminante || 'nenhum';
      microPrev.contaminacaoDemo = microPrev.contaminanteDemo === 'nenhum' ? 0 : 0.42;
      microPrev.geracaoDemo = Number(st.geracao ?? 1);
      microPrev.viabDemo = Math.max(0.25, 0.95 - (microPrev.geracaoDemo - 1) * 0.06 - microPrev.contaminacaoDemo * 0.3);
      leg.textContent = desenharVistaInstrumento(cv, 'micro', { micro: microPrev }) || '';
      catVistaRaf = requestAnimationFrame(loopMicro);
    };
    catVistaRaf = requestAnimationFrame(loopMicro);
  } else if (item.id === 'bio-espectrometro-edx') {
    const cv = h('canvas', {
      width: 360,
      height: 250,
      style: { width: '100%', height: 'auto', display: 'block', borderRadius: '10px', background: '#0b1726', border: '1px solid rgba(148,163,184,0.28)' },
    });
    const leg = h('div', { class: 'fonte', style: { marginTop: '6px' } }, '');
    secVista = h('section', { class: 'secao' }, h('h3', {}, '📡 Espectro ao Vivo (Rayny EDX-720 / UV-Vis)'), cv, leg);
    const espPrev = new Espectrometro(99);
    const loopEsp = () => {
      if (app.local !== 'catalogo' || app.catalogoEstado.modeloId !== item.id || !cv.isConnected) {
        catVistaRaf = 0;
        return;
      }
      espPrev.modo = st.modo || 'edx';
      espPrev.camaraFechada = !!st.fechada;
      espPrev.bebidaDemo = st.amostra || 'cachaca';
      leg.textContent = desenharVistaInstrumento(cv, 'espectro', { espectro: espPrev }) || '';
      catVistaRaf = requestAnimationFrame(loopEsp);
    };
    catVistaRaf = requestAnimationFrame(loopEsp);
  }

  const secRef = item.referenciaVisual ? h('section', { class: 'secao' },
    h('h3', {}, 'Referência visual'),
    h('a', { class: 'bt mini', href: item.referenciaVisual[1], target: '_blank', rel: 'noopener noreferrer' },
      item.referenciaVisual[0])) : '';
  const corpoDir = h('div', { class: 'painel-corpo' }, secInfo, secVista || '', secCtrl, secRef, secTags);
  root.append(topo, corpoDir);
  if (preservarRolagem) {
    root.scrollTop = prevRootScroll;
    corpoDir.scrollTop = prevCorpoScroll;
  }
}
