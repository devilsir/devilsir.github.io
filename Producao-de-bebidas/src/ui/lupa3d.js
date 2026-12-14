// Controlador compartilhado da Lupa Óptica 3D real (WebGL scissor macro viewport + moldura circular SVG + telemetria viva).
// Funciona tanto no Laboratório 3D quanto no Catálogo 3D usando o mesmo WebGLRenderer (zero contexto extra).
import { h } from './dom.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

function svgEl(tag, attrs = {}, children = []) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  for (const c of children) el.appendChild(c);
  return el;
}

export function criarControladorLupa3D(motor) {
  let estado = null;
  let onFecharCb = null;
  let theta = 0.28;
  let phi = 0.56;
  let zoom = 1.0;
  let arrastando = false;
  let px0 = 0, py0 = 0;

  const aplicarZoom = (novoZoom) => {
    zoom = Math.max(0.75, Math.min(2.6, novoZoom));
    btZoom.textContent = `${Math.round(zoom * 10)}×`;
  };

  const btZoomMenos = h('button', {
    type: 'button',
    class: 'bt mini sutil',
    'aria-label': 'Diminuir zoom da lupa',
    style: { padding: '2px 7px', fontSize: '13px', lineHeight: '1.1', minWidth: '28px' },
    onclick: () => aplicarZoom(zoom * 0.85),
  }, '−');

  const btZoom = h('button', {
    type: 'button',
    class: 'bt mini sutil',
    'aria-label': 'Alternar zoom 10x / 20x',
    style: { padding: '2px 7px', fontSize: '11px', lineHeight: '1.2' },
    onclick: () => aplicarZoom(zoom < 1.5 ? 1.85 : 1.0),
  }, '10×');

  const btZoomMais = h('button', {
    type: 'button',
    class: 'bt mini sutil',
    'aria-label': 'Aumentar zoom da lupa',
    style: { padding: '2px 7px', fontSize: '13px', lineHeight: '1.1', minWidth: '28px' },
    onclick: () => aplicarZoom(zoom * 1.18),
  }, '+');

  const btFechar = h('button', {
    type: 'button',
    class: 'lab-res3d-fechar',
    'aria-label': 'Fechar lupa 3D',
    onclick: () => fechar(),
  }, '×');

  const topo = h(
    'div',
    {
      style: {
        display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '4px',
        padding: '5px 7px', background: 'rgba(11,18,28,0.95)', borderBottom: '1px solid rgba(148,163,184,0.22)',
        color: '#e2e8f0', fontSize: '11.5px', fontWeight: 700, userSelect: 'none', flexWrap: 'wrap',
      },
    },
    h('span', {}, '🔍 Lupa 3D'),
    h('div', { style: { display: 'flex', alignItems: 'center', gap: '3px' } }, btZoomMenos, btZoom, btZoomMais, btFechar),
  );

  // Janela transparente 236×206 sobre o viewport macro WebGL 3D com recorte circular SVG e arco de fusão!
  const W = 236, H = 206, CX = W / 2, CY = H / 2, R = 92;
  const circPerim = 2 * Math.PI * (R + 4);
  const arcoProg = svgEl('circle', {
    cx: CX, cy: CY, r: R + 4, fill: 'none', stroke: '#f59e0b', 'stroke-width': 3.5,
    'stroke-dasharray': circPerim.toFixed(1), 'stroke-dashoffset': circPerim.toFixed(1),
    transform: `rotate(-90 ${CX} ${CY})`,
  });
  const aroRim = svgEl('circle', {
    cx: CX, cy: CY, r: R, fill: 'none', stroke: '#94a3b8', 'stroke-width': 2.2,
  });
  const maskPath = svgEl('path', {
    d: `M 0 0 H ${W} V ${H} H 0 Z M ${CX} ${CY - R} A ${R} ${R} 0 1 0 ${CX} ${CY + R} A ${R} ${R} 0 1 0 ${CX} ${CY - R} Z`,
    fill: 'rgba(11,18,28,0.94)',
    'fill-rule': 'evenodd',
  });
  const ret1 = svgEl('line', { x1: CX - R + 6, y1: CY, x2: CX - 24, y2: CY, stroke: 'rgba(255,255,255,0.26)', 'stroke-width': 1 });
  const ret2 = svgEl('line', { x1: CX + 24, y1: CY, x2: CX + R - 6, y2: CY, stroke: 'rgba(255,255,255,0.26)', 'stroke-width': 1 });
  const ret3 = svgEl('line', { x1: CX, y1: CY - R + 6, x2: CX, y2: CY - 24, stroke: 'rgba(255,255,255,0.26)', 'stroke-width': 1 });
  const ret4 = svgEl('line', { x1: CX, y1: CY + 24, x2: CX, y2: CY + R - 6, stroke: 'rgba(255,255,255,0.26)', 'stroke-width': 1 });
  const svgOverlay = svgEl('svg', {
    viewBox: `0 0 ${W} ${H}`,
    style: 'width:100%;height:100%;display:block;pointer-events:none;',
  }, [maskPath, ret1, ret2, ret3, ret4, aroRim, arcoProg]);

  const dica3d = h('div', {
    style: {
      position: 'absolute', bottom: '4px', left: '0', right: '0', textAlign: 'center',
      fontSize: '10px', color: 'rgba(203,213,225,0.8)', pointerEvents: 'none', userSelect: 'none',
    },
  }, 'Arraste na lente para girar em 3D');

  const lenteWrap = h(
    'div',
    {
      style: {
        position: 'relative', width: '100%', aspectRatio: `${W} / ${H}`,
        background: 'transparent', cursor: 'grab', touchAction: 'none',
      },
    },
    svgOverlay,
    dica3d,
  );

  // Arrastar sobre a lente orbita a câmera macro 3D ao redor dos cristais derretendo!
  lenteWrap.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    arrastando = true;
    px0 = e.clientX; py0 = e.clientY;
    lenteWrap.style.cursor = 'grabbing';
    try { lenteWrap.setPointerCapture?.(e.pointerId); } catch {}
  });
  lenteWrap.addEventListener('pointermove', (e) => {
    if (!arrastando) return;
    e.stopPropagation();
    theta -= (e.clientX - px0) * 0.014;
    phi = Math.max(0.14, Math.min(1.22, phi - (e.clientY - py0) * 0.011));
    px0 = e.clientX; py0 = e.clientY;
  });
  const soltar = (e) => {
    if (!arrastando) return;
    e.stopPropagation();
    arrastando = false;
    lenteWrap.style.cursor = 'grab';
  };
  lenteWrap.addEventListener('pointerup', soltar);
  lenteWrap.addEventListener('pointercancel', soltar);
  lenteWrap.addEventListener('lostpointercapture', soltar);
  lenteWrap.addEventListener('wheel', (e) => {
    e.preventDefault();
    e.stopPropagation();
    aplicarZoom(zoom * (e.deltaY > 0 ? 0.9 : 1.12));
  }, { passive: false });

  // Faixa inferior de telemetria em tempo real
  const elTemp = h('div', { style: { fontSize: '21px', fontWeight: 800, fontFamily: 'ui-monospace, Consolas, monospace', color: '#f87171', lineHeight: '1.1' } }, '24.5 °C');
  const elTaxa = h('div', { style: { fontSize: '11px', fontWeight: 700, fontFamily: 'ui-monospace, Consolas, monospace', color: '#fca5a5' } }, 'PAUSA');
  const elSub = h('div', { style: { fontSize: '11px', color: '#cbd5e1', marginTop: '3px' } }, '');
  const elFase = h('div', { style: { fontSize: '11px', fontWeight: 700, color: '#fde68a', marginTop: '2px' } }, '○ Sólido cristalino');
  const elAlarme = h('div', { style: { fontSize: '11px', fontWeight: 700, color: '#86efac', marginTop: '2px' } }, '');

  const rodape = h(
    'div',
    { style: { padding: '7px 10px 8px', background: 'rgba(11,18,28,0.96)', borderTop: '1px solid rgba(148,163,184,0.2)' } },
    h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '6px' } }, elTemp, elTaxa),
    elSub,
    elFase,
    elAlarme,
  );

  const card = h(
    'div',
    {
      id: 'lupaPf3d',
      hidden: true,
      style: {
        position: 'absolute',
        top: 'max(50px, calc(env(safe-area-inset-top, 0px) + 46px))',
        right: 'max(10px, env(safe-area-inset-right, 0px))',
        width: 'min(236px, 52vw)',
        maxWidth: 'calc(100% - 20px)',
        borderRadius: '13px', overflow: 'hidden',
        border: '1px solid rgba(148,163,184,0.38)', boxShadow: '0 12px 32px rgba(0,0,0,0.52)',
        zIndex: 26, pointerEvents: 'auto', background: 'transparent',
      },
    },
    topo,
    lenteWrap,
    rodape,
  );

  if (motor?.container) motor.container.append(card);

  const atualizarHud = () => {
    if (!estado || card.hidden) return;
    const T = estado.getTemp();
    const taxa = estado.getTaxa();
    const taxaEf = estado.getTaxaEfetiva ? estado.getTaxaEfetiva() : taxa;
    const alvo = estado.getAlvo();
    const sub = estado.getSubstancia();
    const f = estado.getMelt();
    const on = estado.getAtivo();
    const cool = estado.getResfriando();
    const flash = estado.getAlarmeFlash();

    elTemp.textContent = `${T.toFixed(1)} °C`;
    elTemp.style.color = flash ? '#facc15' : (on && cool) ? (taxaEf >= 0 ? '#fb923c' : '#38bdf8') : cool ? '#38bdf8' : on ? '#f87171' : '#e2e8f0';

    if (on && cool) {
      elTaxa.textContent = taxaEf > 0.05 ? `AQ+FR ▲ +${taxaEf.toFixed(1)}°/m` : taxaEf < -0.05 ? `AQ+FR ▼ ${taxaEf.toFixed(1)}°/m` : 'AQ+FR = 0.0°/m';
      elTaxa.style.color = taxaEf >= 0 ? '#fdba74' : '#7dd3fc';
    } else if (cool) {
      elTaxa.textContent = '▼ RESFRIANDO ❄';
      elTaxa.style.color = '#7dd3fc';
    } else if (on) {
      elTaxa.textContent = `▲ +${taxa.toFixed(1)} °C/min`;
      elTaxa.style.color = '#fca5a5';
    } else {
      elTaxa.textContent = `⏸ ${taxa.toFixed(1)} °C/min`;
      elTaxa.style.color = '#94a3b8';
    }

    elSub.textContent = `${sub.nome} · PF ${sub.tIni}–${sub.tFim} °C`;
    if (f >= 0.96) {
      elFase.textContent = '● Gota líquida límpida (100%)';
      elFase.style.color = '#7dd3fc';
      arcoProg.setAttribute('stroke', '#38bdf8');
    } else if (f > 0.04) {
      elFase.textContent = `◐ Fundindo: ${Math.round(f * 100)}% líquido`;
      elFase.style.color = '#fde68a';
      arcoProg.setAttribute('stroke', '#f59e0b');
    } else {
      elFase.textContent = '○ Sólido cristalino (3D)';
      elFase.style.color = '#e2e8f0';
      arcoProg.setAttribute('stroke', '#64748b');
    }
    arcoProg.setAttribute('stroke-dashoffset', (circPerim * (1 - f)).toFixed(1));
    aroRim.setAttribute('stroke', flash ? '#facc15' : (on && cool) ? '#fb923c' : cool ? '#38bdf8' : on ? '#ef4444' : '#94a3b8');

    const alOn = estado.getAlarme();
    elAlarme.textContent = flash ? `🔔 ALARME ${Math.round(alvo)} °C ATINGIDO!` : `${alOn ? '🔔' : '🔕'} Alarme: ${Math.round(alvo)} °C`;
    elAlarme.style.color = flash ? '#facc15' : alOn ? '#86efac' : '#64748b';
  };

  function abrir(estadoPF, onFechar = null) {
    if (!estadoPF?.amostraG || !motor) return;
    estado = estadoPF;
    onFecharCb = onFechar;
    card.hidden = false;
    motor.definirPip3D({
      alvoObj: estadoPF.amostraG,
      getRect: () => {
        if (card.hidden || !motor.renderer?.domElement) return null;
        const cR = motor.renderer.domElement.getBoundingClientRect();
        const lR = lenteWrap.getBoundingClientRect();
        if (!cR.width || !cR.height || !lR.width || !lR.height) return null;
        return {
          vx: Math.max(0, Math.round(lR.left - cR.left)),
          vy: Math.max(0, Math.round(cR.bottom - lR.bottom)),
          vw: Math.round(lR.width),
          vh: Math.round(lR.height),
        };
      },
      getAngulo: () => ({ theta, phi, zoom }),
      onHud: atualizarHud,
      onDesconectar: () => { card.hidden = true; estado = null; },
    });
    atualizarHud();
  }

  function fechar() {
    card.hidden = true;
    estado = null;
    motor?.definirPip3D?.(null);
    const cb = onFecharCb;
    onFecharCb = null;
    cb?.();
  }

  return { abrir, fechar, estaAberta: () => !card.hidden && !!estado, el: card };
}
