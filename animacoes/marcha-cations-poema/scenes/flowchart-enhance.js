(() => {
  'use strict';

  const perfilLeve = () => matchMedia('(max-width: 900px) and (any-pointer: coarse), (max-height: 480px) and (any-pointer: coarse)').matches;
  let activeFlow = window.parent === window;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const parentPost = (type, payload = {}) => window.parent.postMessage({ source: 'marcha-scene', type, sceneIndex: 4, ...payload }, '*');
  const header = document.querySelector('header');
  const side = document.getElementById('side');
  const canvasEl = document.getElementById('canvas');
  const presentationSequence = ['start', 'soluvel', 'hcl', 'h2s', 'nh4_2s', 'earth', 'alkali', 'fim'];
  // Cada degrau reúne os blocos que nascem dele, até o próximo degrau.
  const trunk = new Set([...presentationSequence, 'insol']);
  const familyOf = id => {
    const out = [id];
    for (const at of out) for (const edge of edges) if (edge.from === at && !trunk.has(edge.to) && !out.includes(edge.to)) out.push(edge.to);
    return out;
  };
  const parentOf = id => edges.find(edge => edge.to === id)?.from || null;
  const actSteps = [['soluvel', 'hcl'], ['h2s'], ['nh4_2s'], ['earth', 'alkali']];
  const sceneOf = id => actSteps.findIndex(steps => steps.some(step => familyOf(step).includes(id)));
  const discover = completed => {
    discoveredIds = new Set(['start']);
    completed.forEach(act => (act === 4 ? ['fim'] : (actSteps[act] || []).flatMap(familyOf)).forEach(id => discoveredIds.add(id)));
  };

  let flowMode = 'presentation';
  let showComplete = false;
  let currentPresentationIndex = 0;
  let activeNodeIds = new Set(['start']);
  let activeEdgeKeys = new Set();
  let familyIds = new Set();
  let discoveredIds = new Set(['start']);
  let animationOffset = 0;
  let animationFrame = null;
  let lastAnimationTime = 0;
  let history = [];
  let future = [];
  let historyLocked = false;
  let touchState = null;

  const nodeColor = node => node.customColor || groups[node.group]?.color || '#ffffff';
  const SERIF = '"Bodoni Moda", Didot, Georgia, serif', SANS = 'Jost, "Century Gothic", system-ui, sans-serif';

  // Cartão de vidro escuro com a cor do grupo na borda e no brilho.
  function originalDrawNode(node) {
    const { x, y } = worldToScreen(node.x, node.y), w = node.w * scale, h = node.h * scale, r = Math.max(8, node.r * scale), color = nodeColor(node);
    ctx.save(); ctx.translate(x, y);
    ctx.shadowColor = color; ctx.shadowBlur = hoveredNode === node ? 34 : 16;
    roundRect(ctx, 0, 0, w, h, r); ctx.fillStyle = '#140a36'; ctx.fill();
    ctx.shadowBlur = 0;
    const tint = ctx.createLinearGradient(0, 0, w, h), alpha = ctx.globalAlpha;
    tint.addColorStop(0, color); tint.addColorStop(1, 'rgba(20,10,54,0)');
    ctx.globalAlpha = alpha * .42; ctx.fillStyle = tint; ctx.fill(); ctx.globalAlpha = alpha;
    ctx.lineWidth = node.edit ? 2.5 : 1.5; ctx.strokeStyle = color;
    if (node.edit) ctx.setLineDash([6, 4]);
    ctx.stroke(); ctx.setLineDash([]);
    roundRect(ctx, 0, 0, w, h, r); ctx.clip();
    ctx.fillStyle = '#ffffff';
    if (scale < .5) { // de longe: só o nome, centralizado e no maior corpo que couber
      const words = node.title.split(' ');
      let size = Math.max(13, 40 * scale) + .5, lines, ok;
      do {
        size -= .5; ctx.font = `600 ${size}px ${SANS}`; lines = [''];
        words.forEach(word => {
          const last = lines.length - 1, joined = (lines[last] + ' ' + word).trim();
          if (ctx.measureText(joined).width <= w - 8) lines[last] = joined; else lines.push(word);
        });
        ok = lines.length * size * 1.08 <= h - 3 && words.every(word => ctx.measureText(word).width <= w - 8);
      } while (!ok && size > 8);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      lines.forEach((line, k) => ctx.fillText(line, w / 2, h / 2 + (k - (lines.length - 1) / 2) * size * 1.08 + 1));
    } else {
      const pad = Math.max(9, 15 * scale), size = Math.max(14, 21 * scale);
      ctx.textBaseline = 'top';
      ctx.font = scale < .7 ? `600 ${size}px ${SANS}` : `italic 600 ${size}px ${SERIF}`;
      let yy = drawWrappedEllipsis(ctx, node.title || '', pad, pad, w - pad * 2, size * 1.15, 2);
      const body = Math.max(12, 15 * scale), line = body * 1.32;
      yy += 4 * scale;
      const rows = Math.floor((h - yy - pad * .4) / line);
      ctx.font = `400 ${body}px ${SANS}`; ctx.fillStyle = '#efe9fb';
      if (rows > 0) drawWrappedEllipsis(ctx, node.detail || '', pad, yy, w - pad * 2, line, rows);
    }
    ctx.restore();
  }

  function originalDrawEdge(edge) {
    const { A, B, BgapY, ctrlY, handleX, handleY } = getEdgeGeom(edge);
    const from = nodes.find(n => n.id === edge.from), to = nodes.find(n => n.id === edge.to);
    ctx.save();
    const tint = ctx.createLinearGradient(A.x, A.y, B.x, BgapY + .1);
    tint.addColorStop(0, nodeColor(from)); tint.addColorStop(1, nodeColor(to));
    ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.bezierCurveTo(A.x, ctrlY, B.x, ctrlY, B.x, BgapY);
    ctx.lineWidth = 2; ctx.strokeStyle = tint; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(B.x, BgapY + 8); ctx.lineTo(B.x - 5, BgapY); ctx.lineTo(B.x + 5, BgapY); ctx.closePath();
    ctx.fillStyle = nodeColor(to); ctx.fill();
    if (edge.edit) {
      ctx.beginPath(); ctx.arc(handleX, handleY, matchMedia('(pointer: coarse)').matches ? 10 : 6, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(201,166,255,.35)'; ctx.fill(); ctx.strokeStyle = '#ffffff'; ctx.stroke();
    }
    ctx.restore();
  }

  // As legendas ficam por cima dos balões; de longe só aparecem as do caminho ativo.
  function drawEdgeLabels() {
    ctx.save(); ctx.font = `500 13px ${SANS}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const edge of edges) {
      if (!edge.label || (scale < .5 && !(activeEdgeKeys.has(edgeKey(edge)) && !showComplete))) continue;
      const { handleX, handleY } = getEdgeGeom(edge), w = ctx.measureText(edge.label).width + 20;
      roundRect(ctx, handleX - w / 2, handleY - 12, w, 24, 12);
      ctx.fillStyle = 'rgba(12,6,34,.88)'; ctx.fill();
      ctx.fillStyle = '#f1eafc'; ctx.fillText(edge.label, handleX, handleY + 1);
    }
    ctx.restore();
  }
  const originalSelectNode = window.selectNode;
  const originalSelectEdge = window.selectEdge;
  const originalClearSelection = window.clearSelection;
  const originalImportLayout = window.importLayout;
  let lastTouchTap = { time: 0, kind: null, key: null };

  function edgeKey(edge) { return `${edge.from}->${edge.to}`; }

  function readDiscovered() {
    try {
      const progress = JSON.parse(localStorage.getItem('marcha-cations-progress-v2') || '{}');
      discover(Array.isArray(progress.completed) ? progress.completed : []);
    } catch (_) {}
  }

  function buildPathTo(nodeId) {
    const ids = [];
    let current = nodeId;
    const guard = new Set();
    while (current && !guard.has(current)) {
      guard.add(current);
      ids.unshift(current);
      current = parentOf(current);
    }
    return ids;
  }

  function setActivePath(nodeId) {
    const path = showComplete ? nodes.map(node => node.id) : buildPathTo(nodeId);
    activeNodeIds = new Set(path);
    activeEdgeKeys = new Set();
    for (let index = 0; index < path.length - 1; index += 1) activeEdgeKeys.add(`${path[index]}->${path[index + 1]}`);
    familyIds = new Set(familyOf(nodeId));
    edges.forEach(edge => { if (familyIds.has(edge.from) && familyIds.has(edge.to)) activeEdgeKeys.add(edgeKey(edge)); });
    updatePathStatus(nodeId);
  }

  function updatePathStatus(nodeId) {
    const node = nodes.find(item => item.id === nodeId);
    const status = document.querySelector('.path-status');
    if (status) status.textContent = showComplete ? 'Caminho completo' : (node?.title || 'Etapa inicial');
  }

  function installDrawOverrides() {
    window.draw = function cinemaDraw() {
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.clearRect(0, 0, canvasEl.clientWidth, canvasEl.clientHeight);
      edges.forEach(edge => window.drawEdge(edge));
      nodes.forEach(node => window.drawNode(node));
      drawEdgeLabels();
    };
    window.drawNode = function enhancedDrawNode(node) {
      const relevant = flowMode === 'editing' || showComplete || activeNodeIds.has(node.id) || discoveredIds.has(node.id) || familyIds.has(node.id);
      ctx.save();
      if (flowMode === 'presentation' && !relevant) ctx.globalAlpha = .5;
      originalDrawNode(node);
      ctx.restore();

      const point = worldToScreen(node.x, node.y);
      const width = node.w * scale;
      const height = node.h * scale;
      const isCurrent = activeNodeIds.has(node.id) && [...activeNodeIds].at(-1) === node.id;

      if (discoveredIds.has(node.id) && scale >= .5) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(point.x + width - 10, point.y + 10, Math.max(5, 7 * Math.min(scale, 1)), 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(8,28,35,.9)';
        ctx.fill();
        ctx.strokeStyle = '#71e6ac';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = '#71e6ac';
        ctx.font = `${Math.max(8, 10 * Math.min(scale, 1))}px system-ui`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('✓', point.x + width - 10, point.y + 10.5);
        ctx.restore();
      }

      if (flowMode === 'presentation' && isCurrent) {
        ctx.save();
        roundRect(ctx, point.x - 4, point.y - 4, width + 8, height + 8, Math.max(10, node.r * scale + 4));
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.shadowColor = nodeColor(node);
        ctx.shadowBlur = 34;
        ctx.stroke();
        ctx.restore();
      }
    };

    window.drawEdge = function enhancedDrawEdge(edge) {
      const active = activeEdgeKeys.has(edgeKey(edge));
      const relevant = flowMode === 'editing' || showComplete || active || (discoveredIds.has(edge.from) && discoveredIds.has(edge.to));
      ctx.save();
      if (flowMode === 'presentation' && !relevant) ctx.globalAlpha = .48;
      originalDrawEdge(edge);
      ctx.restore();

      if (flowMode === 'presentation' && (active || (showComplete && relevant))) {
        const geometry = getEdgeGeom(edge);
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(geometry.A.x, geometry.A.y);
        ctx.bezierCurveTo(geometry.A.x, geometry.ctrlY, geometry.B.x, geometry.ctrlY, geometry.B.x, geometry.BgapY);
        ctx.strokeStyle = nodeColor(nodes.find(n => n.id === edge.to));
        ctx.lineWidth = active ? 3 : 2;
        ctx.setLineDash(active ? [9, 8] : [5, 10]);
        ctx.lineDashOffset = -animationOffset;
        ctx.shadowColor = active ? '#ffffff' : '#a78bfa';
        ctx.shadowBlur = active ? 10 : 5;
        ctx.stroke();
        ctx.restore();
      }
    };
  }

  function updateEditSelectionButtons() {
    const toggleBtn = document.getElementById('toggleEditSelectedBtn');
    const headerEditBtn = document.getElementById('editSelectedBtn');
    const target = selectedNode || selectedEdge;
    if (toggleBtn) {
      toggleBtn.style.display = (flowMode === 'editing' && target) ? 'inline-block' : 'none';
      if (selectedNode) {
        toggleBtn.textContent = selectedNode.edit ? '✓ Arrastar balão ativo' : '✎ Editar / Mover balão';
      } else if (selectedEdge) {
        toggleBtn.textContent = selectedEdge.edit ? '✓ Curva da seta ativa' : '✎ Editar curva da seta';
      }
    }
    if (headerEditBtn) {
      headerEditBtn.disabled = !target;
      headerEditBtn.textContent = target?.edit ? 'Concluir edição' : 'Editar';
    }
  }

  function toggleSelectedEditState(openPanel = false) {
    if (flowMode !== 'editing') return;
    if (selectedNode) {
      selectedNode.edit = !selectedNode.edit;
      if (openPanel) {
        document.body.classList.remove('side-collapsed');
        const nodeEd = document.getElementById('nodeEditor');
        if (nodeEd) nodeEd.open = true;
      }
      flowToast(selectedNode.edit ? 'Arraste o balão ou edite no painel.' : 'Arrasto do balão bloqueado.');
    } else if (selectedEdge) {
      selectedEdge.edit = !selectedEdge.edit;
      if (selectedEdge.edit) ensureEdgeCtrl(selectedEdge);
      if (openPanel) {
        document.body.classList.remove('side-collapsed');
        const edgeEd = document.getElementById('edgeEditor');
        if (edgeEd) edgeEd.open = true;
      }
      flowToast(selectedEdge.edit ? 'Arraste o ponto azul da seta para curvá-la.' : 'Edição da seta bloqueada.');
    } else {
      flowToast('Toque em um balão ou seta para editar.');
      return;
    }
    updateEditSelectionButtons();
    draw();
  }

  function installSelectionOverride() {
    window.selectNode = function enhancedSelectNode(node) {
      originalSelectNode(node);
      if (flowMode === 'presentation') {
        const sequenceIndex = presentationSequence.indexOf(node.id);
        if (sequenceIndex >= 0) currentPresentationIndex = sequenceIndex;
        setActivePath(node.id);
        addReplayButton(node);
        discoveredIds.add(node.id);
        setSide(true);
        parentPost('narrar', { versos: (node.versos || '').split('\n') });
        const versos = document.getElementById('versos');
        if (versos) versos.innerHTML = versos.innerHTML.replace(/\b(agaceele|agadoiesse)/gi, w => {
          const [f, n] = /agaceele/i.test(w) ? ['HCl', 'ácido clorídrico'] : ['H₂S', 'sulfeto de hidrogênio'];
          return `<span class="formula" tabindex="0">${w}<span class="dica" role="tooltip"><b>${f}</b><small>${n}</small></span></span>`;
        });
        draw();
      }
      updateEditSelectionButtons();
    };
    window.selectEdge = function enhancedSelectEdge(edge) {
      originalSelectEdge(edge);
      updateEditSelectionButtons();
    };
    window.clearSelection = function enhancedClearSelection() {
      originalClearSelection();
      updateEditSelectionButtons();
    };
  }

  function addReplayButton(node) {
    document.querySelector('.side-replay')?.remove();
    const sceneIndex = sceneOf(node.id);
    if (sceneIndex < 0) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn side-replay presentation-only';
    button.textContent = 'Ver esta cena no filme';
    button.addEventListener('click', () => parentPost('navigate', { index: sceneIndex }));
    const anchor = side.querySelector('.aside-buttons');
    side.insertBefore(button, anchor || side.children[4] || null);
  }

  function createToolbar() {
    const h1 = header.querySelector('h1');
    h1.textContent = 'Marcha dos Cátions — Fluxograma';

    const modeSwitch = document.createElement('div');
    modeSwitch.className = 'flow-mode-switch';
    modeSwitch.setAttribute('role', 'group');
    modeSwitch.setAttribute('aria-label', 'Modo do fluxograma');
    modeSwitch.innerHTML = `
      <button type="button" class="flow-mode-button is-active" data-flow-mode="presentation" aria-pressed="true">Apresentação</button>
      <button type="button" class="flow-mode-button" data-flow-mode="editing" aria-pressed="false">Edição</button>`;
    h1.after(modeSwitch);

    const separator = document.createElement('span');
    separator.className = 'flow-separator';
    modeSwitch.after(separator);

    const viewTools = document.createElement('div');
    viewTools.className = 'view-tools';
    viewTools.innerHTML = `
      <button type="button" class="btn" id="fitFlowBtn">Ajustar à tela</button>
      <button type="button" class="btn" id="readPositionsBtn">Ler posições</button>`;
    separator.after(viewTools);

    const editorTools = document.createElement('div');
    editorTools.className = 'editor-tools editor-only';
    ['exportPngBtn', 'exportLayoutBtn', 'showPositionsBtn', 'addNodeBtn', 'addEdgeBtn'].forEach(id => {
      const element = document.getElementById(id);
      if (element) editorTools.appendChild(element);
    });
    const undoButton = document.createElement('button');
    undoButton.type = 'button'; undoButton.className = 'btn'; undoButton.id = 'undoBtn'; undoButton.textContent = 'Desfazer';
    const redoButton = document.createElement('button');
    redoButton.type = 'button'; redoButton.className = 'btn'; redoButton.id = 'redoBtn'; redoButton.textContent = 'Refazer';
    const editSelectedBtn = document.createElement('button');
    editSelectedBtn.type = 'button'; editSelectedBtn.className = 'btn'; editSelectedBtn.id = 'editSelectedBtn'; editSelectedBtn.textContent = 'Editar'; editSelectedBtn.disabled = true;
    editorTools.prepend(editSelectedBtn);
    editorTools.prepend(redoButton); editorTools.prepend(undoButton);
    viewTools.after(editorTools);

    const asideBtns = side.querySelector('.aside-buttons');
    if (asideBtns) {
      const toggleEditBtn = document.createElement('button');
      toggleEditBtn.type = 'button';
      toggleEditBtn.className = 'btn editor-only';
      toggleEditBtn.id = 'toggleEditSelectedBtn';
      toggleEditBtn.style.display = 'none';
      toggleEditBtn.textContent = '✎ Editar / Mover';
      toggleEditBtn.addEventListener('click', () => toggleSelectedEditState(true));
      asideBtns.prepend(toggleEditBtn);
    }

    const importButton = document.getElementById('showPositionsBtn');
    if (importButton) importButton.textContent = 'Importar JSON';
    document.querySelector('.switch')?.classList.add('editor-only');
    document.getElementById('resetBtn')?.classList.add('editor-only');
    ['nodeEditor', 'edgeEditor', 'addEdgePanel', 'groupLegendPanel', 'posDetails'].forEach(id => document.getElementById(id)?.classList.add('editor-only'));
    side.querySelector('.aside-buttons')?.classList.add('editor-only');
    document.querySelector('footer')?.classList.add('editor-only');

    const sideToggle = document.createElement('button');
    sideToggle.type = 'button'; sideToggle.className = 'btn side-toggle'; sideToggle.setAttribute('aria-label', 'Recolher painel lateral'); sideToggle.textContent = '›';
    document.body.appendChild(sideToggle);

    const zoomBadge = document.createElement('div');
    zoomBadge.className = 'zoom-badge'; zoomBadge.textContent = 'Zoom 100%';
    document.body.appendChild(zoomBadge);

    const presentationControls = document.createElement('div');
    presentationControls.className = 'presentation-controls presentation-only';
    presentationControls.innerHTML = `
      <button type="button" class="btn" id="presentationPrev" aria-label="Etapa anterior">← Anterior</button>
      <span class="path-status" aria-live="polite">Etapa inicial</span>
      <button type="button" class="btn" id="presentationNext" aria-label="Próxima etapa">Próxima →</button>
      <button type="button" class="btn" id="showCompletePath">Mostrar caminho completo</button>`;
    document.body.appendChild(presentationControls);

    const modeNote = document.createElement('p');
    modeNote.className = 'mode-note presentation-only';
    modeNote.textContent = 'Cada degrau é um reagente. O que não precipita desce para o próximo. Escolha um bloco para ouvir e ler seus versos.';
    side.insertBefore(modeNote, side.firstChild);

    modeSwitch.querySelectorAll('button').forEach(button => button.addEventListener('click', () => setFlowMode(button.dataset.flowMode)));
    document.getElementById('fitFlowBtn').addEventListener('click', fitToScreen);
    document.getElementById('readPositionsBtn').addEventListener('click', () => { updatePositionsPanel(); document.body.classList.remove('side-collapsed'); });
    document.getElementById('undoBtn').addEventListener('click', undo);
    document.getElementById('redoBtn').addEventListener('click', redo);
    document.getElementById('editSelectedBtn').addEventListener('click', () => toggleSelectedEditState(true));
    document.getElementById('presentationPrev').addEventListener('click', () => movePresentation(-1));
    document.getElementById('presentationNext').addEventListener('click', () => movePresentation(1));
    document.getElementById('showCompletePath').addEventListener('click', toggleCompletePath);
    sideToggle.addEventListener('click', () => setSide(document.body.classList.contains('side-collapsed')));

    canvasEl.addEventListener('wheel', () => updateZoomBadge(), { passive: true });
  }

  function setSide(open) {
    document.body.classList.toggle('side-collapsed', !open);
    const toggle = document.querySelector('.side-toggle');
    toggle.textContent = open ? '›' : '‹';
    toggle.setAttribute('aria-label', open ? 'Recolher painel lateral' : 'Abrir painel lateral');
  }

  function setFlowMode(mode) {
    flowMode = mode === 'editing' ? 'editing' : 'presentation';
    document.body.dataset.flowMode = flowMode;
    document.querySelectorAll('.flow-mode-button').forEach(button => {
      const active = button.dataset.flowMode === flowMode;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    if (flowMode === 'presentation') {
      nodes.forEach(node => { node.edit = false; });
      edges.forEach(edge => { edge.edit = false; });
      clearSelection();
      focusPresentationNode(currentPresentationIndex, false);
      parentPost('toast', { message: 'Modo apresentação ativado.', level: 'info' });
    } else {
      showComplete = true;
      activeNodeIds = new Set(nodes.map(node => node.id));
      activeEdgeKeys = new Set(edges.map(edgeKey));
      parentPost('toast', { message: 'Modo edição ativado. Toque duplo ou use “Editar” para mover balões e curvar setas.', level: 'info' });
    }
    updateEditSelectionButtons();
    draw();
  }


  function getViewportMetrics() {
    const isBottomSheet = window.innerWidth <= 620;
    const collapsed = document.body.classList.contains('side-collapsed');
    if (isBottomSheet) {
      const sheetHeight = collapsed ? 0 : (side?.getBoundingClientRect().height || Math.min(window.innerHeight * 0.46, 420));
      const presEl = flowMode === 'presentation' ? document.querySelector('.presentation-controls') : null;
      const topBottom = Math.max(
        header?.getBoundingClientRect().bottom || 54,
        presEl?.getBoundingClientRect().bottom || 0
      );
      return {
        isBottomSheet: true,
        pad: 16,
        safeTop: Math.max(66, topBottom + 14),
        safeBottom: collapsed ? 18 : sheetHeight + 18,
        sidebarSpace: 0
      };
    }
    const compact = window.innerWidth < 720;
    return {
      isBottomSheet: false,
      pad: compact ? 40 : 48,
      safeTop: 150,
      safeBottom: compact ? 28 : 40,
      sidebarSpace: collapsed ? 0 : Math.min(compact ? 360 : 410, window.innerWidth * (compact ? .78 : .38))
    };
  }

  function fitToScreen() {
    if (!nodes.length) return;
    const minX = Math.min(...nodes.map(node => node.x));
    const minY = Math.min(...nodes.map(node => node.y));
    const maxX = Math.max(...nodes.map(node => node.x + node.w));
    const maxY = Math.max(...nodes.map(node => node.y + node.h));
    const { isBottomSheet, pad, safeTop, safeBottom, sidebarSpace } = getViewportMetrics();
    const availableWidth = Math.max(180, canvasEl.clientWidth - sidebarSpace - pad * 2 - (isBottomSheet || !sidebarSpace ? 0 : 120));
    const availableHeight = Math.max(150, canvasEl.clientHeight - safeTop - safeBottom);
    const targetScale = clamp(Math.min(availableWidth / (maxX - minX), availableHeight / (maxY - minY)), .16, 1.05);
    if (targetScale < .27) { // tela estreita: começa no alto da escada, em tamanho legível, e arrasta-se o resto
      animateCamera(.36, pad - minX * .36, safeTop + 10 - minY * .36);
      flowToast('Arraste para descer a escada');
      return;
    }
    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;
    const targetPanX = pad + availableWidth / 2 - centerX * targetScale;
    const targetPanY = safeTop + availableHeight / 2 - centerY * targetScale;
    animateCamera(targetScale, targetPanX, targetPanY);
  }

  function animateCamera(targetScale, targetPanX, targetPanY) {
    if (reduceMotion) {
      scale = targetScale; panX = targetPanX; panY = targetPanY; draw(); updateZoomBadge(); return;
    }
    const startScale = scale, startPanX = panX, startPanY = panY, start = performance.now(), duration = 1200;
    const step = now => {
      const t = Math.min(1, (now - start) / duration);
      const eased = t < .5 ? 4 * t ** 3 : 1 - Math.pow(-2 * t + 2, 3) / 2;
      scale = startScale + (targetScale - startScale) * eased;
      panX = startPanX + (targetPanX - startPanX) * eased;
      panY = startPanY + (targetPanY - startPanY) * eased;
      draw(); updateZoomBadge();
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function focusNode(node) {
    const { isBottomSheet, pad, safeTop, safeBottom, sidebarSpace } = getViewportMetrics();
    const availableWidth = Math.max(180, canvasEl.clientWidth - sidebarSpace - pad * 2 - (isBottomSheet ? 0 : 96));
    const availableHeight = Math.max(140, canvasEl.clientHeight - safeTop - safeBottom);
    const family = familyOf(node.id).map(id => nodes.find(item => item.id === id)).filter(Boolean);
    const x0 = Math.min(...family.map(n => n.x)), x1 = Math.max(...family.map(n => n.x + n.w));
    const y0 = Math.min(...family.map(n => n.y)), y1 = Math.max(...family.map(n => n.y + n.h));
    const fit = Math.min((availableWidth + (isBottomSheet ? 0 : 80)) / (x1 - x0), availableHeight / (y1 - y0));
    // em telas pequenas, melhor ler o degrau do que ver todos os cátions minúsculos
    const whole = fit >= .5, box = whole ? [x0, x1, y0, y1] : [node.x, node.x + node.w, node.y, node.y + node.h];
    const targetScale = whole ? Math.min(fit, 1) : clamp(availableWidth / (node.w + 40), .5, .8);
    const targetPanX = pad + availableWidth / 2 - (box[0] + box[1]) / 2 * targetScale;
    const targetPanY = safeTop + (whole ? availableHeight / 2 - (box[2] + box[3]) / 2 * targetScale : 10 - box[2] * targetScale);
    animateCamera(targetScale, targetPanX, targetPanY);
  }

  function focusPresentationNode(index, moveCamera = true) {
    currentPresentationIndex = Math.max(0, Math.min(presentationSequence.length - 1, index));
    const node = nodes.find(item => item.id === presentationSequence[currentPresentationIndex]);
    if (!node) return;
    showComplete = false;
    const completeButton = document.getElementById('showCompletePath');
    if (completeButton) completeButton.textContent = 'Mostrar caminho completo';
    selectNode(node);
    if (moveCamera) focusNode(node);
    if (currentPresentationIndex === presentationSequence.length - 1) parentPost('flowComplete');
  }

  function movePresentation(direction) {
    focusPresentationNode(currentPresentationIndex + direction, true);
  }

  function toggleCompletePath() {
    showComplete = !showComplete;
    const button = document.getElementById('showCompletePath');
    button.textContent = showComplete ? 'Voltar ao caminho atual' : 'Mostrar caminho completo';
    if (showComplete) {
      activeNodeIds = new Set(nodes.map(node => node.id));
      activeEdgeKeys = new Set(edges.map(edgeKey));
      updatePathStatus('');
      setSide(false); // o mapa inteiro pede a tela toda
      fitToScreen();
    } else { setSide(true); focusPresentationNode(currentPresentationIndex, true); }
    draw();
  }

  function snapshot() {
    return JSON.stringify(serializeLayout());
  }

  function pushHistory() {
    if (historyLocked) return;
    const current = snapshot();
    if (history[history.length - 1] !== current) history.push(current);
    if (history.length > 60) history.shift();
    future = [];
    updateHistoryButtons();
  }

  function undo() {
    if (!history.length) return flowToast('Nada para desfazer.');
    const current = snapshot();
    const previous = history.pop();
    future.push(current);
    const selectedId = selectedNode?.id || null;
    historyLocked = true;
    originalImportLayout(JSON.parse(previous));
    historyLocked = false;
    if (selectedId) {
      const restored = nodes.find(node => node.id === selectedId);
      if (restored) selectNode(restored);
    }
    updateHistoryButtons();
    flowToast('Alteração desfeita.');
  }

  function redo() {
    if (!future.length) return flowToast('Nada para refazer.');
    const current = snapshot();
    const next = future.pop();
    history.push(current);
    const selectedId = selectedNode?.id || null;
    historyLocked = true;
    originalImportLayout(JSON.parse(next));
    historyLocked = false;
    if (selectedId) {
      const restored = nodes.find(node => node.id === selectedId);
      if (restored) selectNode(restored);
    }
    updateHistoryButtons();
    flowToast('Alteração refeita.');
  }

  function updateHistoryButtons() {
    const undoButton = document.getElementById('undoBtn');
    const redoButton = document.getElementById('redoBtn');
    if (undoButton) undoButton.disabled = history.length === 0;
    if (redoButton) redoButton.disabled = future.length === 0;
  }

  function installHistoryCapture() {
    const mutationIds = new Set(['applyNodeBtn', 'applyEdgeBtn', 'addNodeBtn', 'createEdgeBtn', 'addGroupBtn']);
    document.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button || flowMode !== 'editing') return;
      if (mutationIds.has(button.id) || button.textContent.trim() === 'Remover') pushHistory();
    }, true);

    canvasEl.addEventListener('mousedown', event => {
      if (flowMode !== 'editing') return;
      const world = screenToWorld(event.clientX, event.clientY);
      const node = hitTestNode(world.x, world.y);
      const edge = hitTestEdgeHandle(event.clientX, event.clientY)?.edge;
      if ((node && node.edit) || (edge && edge.edit)) pushHistory();
    }, true);

    document.getElementById('fileLayoutIn')?.addEventListener('change', () => pushHistory(), true);
    window.addEventListener('keydown', event => {
      if (flowMode !== 'editing' || !(event.ctrlKey || event.metaKey)) return;
      if (event.key.toLowerCase() === 'z') { event.preventDefault(); event.shiftKey ? redo() : undo(); }
      if (event.key.toLowerCase() === 'y') { event.preventDefault(); redo(); }
    });
  }

  function installPresentationGuards() {
    canvasEl.addEventListener('dblclick', event => {
      if (flowMode === 'presentation') { event.preventDefault(); event.stopImmediatePropagation(); }
    }, true);
  }

  function installTouchSupport() {
    canvasEl.addEventListener('touchstart', event => {
      if (!event.touches.length) return;
      event.preventDefault();
      if (event.touches.length === 1) {
        const touch = event.touches[0];
        const world = screenToWorld(touch.clientX, touch.clientY);
        const node = hitTestNode(world.x, world.y);
        const edgeHandle = hitTestEdgeHandle(touch.clientX, touch.clientY, 30);
        const edgeCurve = !node && !edgeHandle && typeof hitTestEdgeCurve === 'function'
          ? hitTestEdgeCurve(touch.clientX, touch.clientY, 22)
          : null;

        if (flowMode === 'editing' && edgeHandle && (edgeHandle.edge.edit || selectedEdge === edgeHandle.edge)) {
          edgeHandle.edge.edit = true;
          ensureEdgeCtrl(edgeHandle.edge);
          touchState = {
            type: 'dragEdge',
            edge: edgeHandle.edge,
            x: touch.clientX, y: touch.clientY,
            startX: touch.clientX, startY: touch.clientY,
            historyPushed: false
          };
        } else if (flowMode === 'editing' && node && (node.edit || selectedNode === node)) {
          touchState = {
            type: 'dragNode',
            node,
            dx: world.x - node.x,
            dy: world.y - node.y,
            x: touch.clientX, y: touch.clientY,
            startX: touch.clientX, startY: touch.clientY,
            historyPushed: false
          };
        } else {
          touchState = {
            type: 'pan',
            x: touch.clientX, y: touch.clientY,
            startX: touch.clientX, startY: touch.clientY,
            node,
            edge: flowMode === 'editing' ? (edgeHandle?.edge || edgeCurve?.edge || null) : null
          };
        }
      } else if (event.touches.length === 2) {
        const [a, b] = event.touches;
        const distance = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
        const centerX = (a.clientX + b.clientX) / 2;
        const centerY = (a.clientY + b.clientY) / 2;
        touchState = { type: 'pinch', distance, scale, centerX, centerY, world: screenToWorld(centerX, centerY) };
      }
    }, { passive: false });

    canvasEl.addEventListener('touchmove', event => {
      if (!touchState) return;
      event.preventDefault();
      if (touchState.type === 'dragNode' && event.touches.length === 1) {
        const touch = event.touches[0];
        touchState.x = touch.clientX; touchState.y = touch.clientY;
        const moved = Math.hypot(touch.clientX - touchState.startX, touch.clientY - touchState.startY);
        if (moved > 4) {
          if (!touchState.historyPushed) { pushHistory(); touchState.historyPushed = true; }
          touchState.node.edit = true;
          const world = screenToWorld(touch.clientX, touch.clientY);
          touchState.node.x = world.x - touchState.dx;
          touchState.node.y = world.y - touchState.dy;
          draw();
        }
      } else if (touchState.type === 'dragEdge' && event.touches.length === 1) {
        const touch = event.touches[0];
        touchState.x = touch.clientX; touchState.y = touch.clientY;
        const moved = Math.hypot(touch.clientX - touchState.startX, touch.clientY - touchState.startY);
        if (moved > 4) {
          if (!touchState.historyPushed) { pushHistory(); touchState.historyPushed = true; }
          touchState.edge.ctrlYWorld = screenToWorld(0, touch.clientY).y;
          draw();
        }
      } else if (touchState.type === 'pan' && event.touches.length === 1) {
        const touch = event.touches[0];
        panX += touch.clientX - touchState.x;
        panY += touch.clientY - touchState.y;
        touchState.x = touch.clientX; touchState.y = touch.clientY;
        draw();
      } else if (touchState.type === 'pinch' && event.touches.length === 2) {
        const [a, b] = event.touches;
        const distance = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
        const midX = (a.clientX + b.clientX) / 2;
        const midY = (a.clientY + b.clientY) / 2;
        const ratio = distance / Math.max(1, touchState.distance);
        scale = clamp(touchState.scale * ratio, .25, 3);
        panX = midX - touchState.world.x * scale;
        panY = midY - touchState.world.y * scale;
        draw(); updateZoomBadge();
      }
    }, { passive: false });

    canvasEl.addEventListener('touchend', event => {
      if (touchState && event.touches.length === 0) {
        const moved = Math.hypot((touchState.x ?? touchState.startX) - touchState.startX, (touchState.y ?? touchState.startY) - touchState.startY);
        if (moved < 10 && touchState.type !== 'pinch') {
          const now = Date.now();
          const tappedNode = touchState.node || null;
          const tappedEdge = touchState.edge || null;
          if (tappedNode) {
            const isDouble = lastTouchTap.kind === 'node' && lastTouchTap.key === tappedNode.id && (now - lastTouchTap.time) < 340;
            lastTouchTap = { time: now, kind: 'node', key: tappedNode.id };
            if (flowMode === 'editing' && isDouble) {
              tappedNode.edit = !tappedNode.edit;
              selectNode(tappedNode);
              document.body.classList.remove('side-collapsed');
              const nodeEd = document.getElementById('nodeEditor');
              if (nodeEd) nodeEd.open = true;
              flowToast(tappedNode.edit ? 'Edição do balão ativada: arraste para mover.' : 'Edição do balão concluída.');
              draw();
            } else {
              selectNode(tappedNode);
            }
          } else if (tappedEdge && flowMode === 'editing') {
            const key = edgeKey(tappedEdge);
            const isDouble = lastTouchTap.kind === 'edge' && lastTouchTap.key === key && (now - lastTouchTap.time) < 340;
            lastTouchTap = { time: now, kind: 'edge', key };
            tappedEdge.edit = isDouble ? !tappedEdge.edit : true;
            if (tappedEdge.edit) ensureEdgeCtrl(tappedEdge);
            selectEdge(tappedEdge);
            if (isDouble) {
              document.body.classList.remove('side-collapsed');
              const edgeEd = document.getElementById('edgeEditor');
              if (edgeEd) edgeEd.open = true;
            }
            draw();
          } else if (!tappedNode && !tappedEdge) {
            lastTouchTap = { time: 0, kind: null, key: null };
            clearSelection();
            draw();
          }
        }
        touchState = null;
      } else if (event.touches.length === 1) {
        const touch = event.touches[0];
        touchState = { type: 'pan', x: touch.clientX, y: touch.clientY, startX: touch.clientX, startY: touch.clientY, node: null, edge: null };
      }
    }, { passive: true });

    canvasEl.addEventListener('touchcancel', () => {
      touchState = null;
    }, { passive: true });
  }

  function updateZoomBadge() {
    const badge = document.querySelector('.zoom-badge');
    if (badge) badge.textContent = `Zoom ${Math.round(scale * 100)}%`;
  }

  function flowToast(message) {
    document.querySelector('.flow-toast')?.remove();
    const toast = document.createElement('div');
    toast.className = 'flow-toast'; toast.setAttribute('role', 'status'); toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2600);
  }

  function animatePaths(time) {
    if (!document.hidden && flowMode === 'presentation' && !reduceMotion && time - lastAnimationTime > 45) {
      animationOffset = (animationOffset + 1.15) % 200;
      draw();
      lastAnimationTime = time;
    }
    animationFrame = null;
    updateFlowAnimation();
  }

  function updateFlowAnimation() {
    if (activeFlow && !document.hidden && !reduceMotion && !perfilLeve()) {
      if (animationFrame === null) animationFrame = requestAnimationFrame(animatePaths);
    } else if (animationFrame !== null) {
      cancelAnimationFrame(animationFrame);
      animationFrame = null;
    }
  }

  function handleParentMessage(event) {
    const data = event.data;
    if (event.source !== window.parent || !data || data.source !== 'marcha-shell') return;
    if (data.command === 'init') {
      activeFlow = data.active !== false;
      updateFlowAnimation();
      discover(data.completed || []);
      draw();
      parentPost('ready', { total: presentationSequence.length, current: currentPresentationIndex, text: 'Fluxograma pronto', height: document.documentElement.scrollHeight });
    } else if (data.command === 'progressReset') {
      discoveredIds = new Set(['start']); draw();
    } else if (data.command === 'visibility') {
      activeFlow = data.active !== false;
      updateFlowAnimation();
      if (data.active) {
        resizeCanvas();
        setTimeout(() => {
          if (flowMode === 'presentation') focusPresentationNode(currentPresentationIndex, true);
          else fitToScreen();
        }, 60);
      }
      // Continuous drawing is automatically throttled while the iframe is hidden.
    }
  }

  // Desenha o mapa inteiro no próprio canvas, em alta resolução, e depois devolve a câmera.
  function exportPng() {
    const before = { scale, panX, panY }, pad = 70, size = 1.6;
    const x0 = Math.min(...nodes.map(n => n.x)) - pad, y0 = Math.min(...nodes.map(n => n.y)) - pad;
    const w = Math.max(...nodes.map(n => n.x + n.w)) + pad - x0, h = Math.max(...nodes.map(n => n.y + n.h)) + pad - y0;
    canvasEl.width = w * size; canvasEl.height = h * size;
    scale = 1; panX = -x0; panY = -y0;
    ctx.setTransform(size, 0, 0, size, 0, 0);
    const sky = ctx.createLinearGradient(0, 0, w, h);
    sky.addColorStop(0, '#0b1f4a'); sky.addColorStop(.45, '#1c0b45'); sky.addColorStop(1, '#3d0c3a');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    edges.forEach(originalDrawEdge); nodes.forEach(originalDrawNode); drawEdgeLabels();
    const link = document.createElement('a');
    link.href = canvasEl.toDataURL('image/png'); link.download = 'mapa_marcha_dos_cations.png'; link.click();
    ({ scale, panX, panY } = before);
    resizeCanvas();
  }

  function installFeedback() {
    window.alert = message => parentPost('toast', { message: String(message), level: 'error' });
    document.getElementById('exportPngBtn')?.addEventListener('click', exportPng);
    document.getElementById('exportPngBtn')?.addEventListener('click', () => parentPost('toast', { message: 'PNG do fluxograma exportado.', level: 'success' }));
    document.getElementById('exportLayoutBtn')?.addEventListener('click', () => parentPost('toast', { message: 'Layout JSON exportado.', level: 'success' }));
    document.getElementById('fileLayoutIn')?.addEventListener('change', event => {
      if (event.target.files?.length) setTimeout(() => parentPost('toast', { message: 'Layout JSON importado.', level: 'success' }), 150);
    });
  }

  function initialize() {
    document.body.dataset.flowMode = flowMode;
    readDiscovered();
    createToolbar();
    installDrawOverrides();
    installSelectionOverride();
    installHistoryCapture();
    installPresentationGuards();
    installTouchSupport();
    installFeedback();
    setActivePath('start');
    fitToScreen();
    updateHistoryButtons();
    window.addEventListener('message', handleParentMessage);
    window.addEventListener('resize', updateZoomBadge, { passive: true });
    document.addEventListener('visibilitychange', updateFlowAnimation);
    matchMedia('(max-width: 900px) and (any-pointer: coarse), (max-height: 480px) and (any-pointer: coarse)').addEventListener?.('change', updateFlowAnimation);
    updateFlowAnimation();
    parentPost('ready', { total: presentationSequence.length, current: 0, text: 'Fluxograma pronto', height: document.documentElement.scrollHeight });
  }

  initialize();
})();
