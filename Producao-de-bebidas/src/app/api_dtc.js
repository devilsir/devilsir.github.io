// API de automação, gravação e integração com Remotion (window.DTC + ponte postMessage para <iframe>).
export function instalarApiDTC(app, motor, ui) {
  const api = {
    app,
    motor,
    ui,
    /** Carrega rota e etapa (índice). */
    async carregar(rota, etapa = 0, { livre = true } = {}) {
      if (livre) app.modo = 'livre';
      await app.iniciarRota(rota, livre ? { etapa } : {});
      if (etapa && !livre) await app.irEtapa(etapa);
      return true;
    },
    /** Abre o catálogo interativo de modelos 3D (opcionalmente já selecionando um modelo). */
    async catalogo(modeloId = null) {
      await app.abrirCatalogo(modeloId);
      return true;
    },
    /** Abre o laboratório 3D (carrega cerveja antes se não houver lote). */
    async lab(foco = null) {
      if (!app.lote) await api.carregar('cerveja', 0, { livre: true });
      await app.abrirLab();
      if (foco) {
        if (ui?.lab && ['refrat', 'ph', 'at', 'av', 'picno', 'abv', 'dens', 'iodo', 'co2'].includes(foco)) {
          ui.lab.instr = foco;
          ui.lab.render();
        }
        if (app.estacao?.cameras?.[foco]) motor.irPara(app.estacao.cameras[foco], true);
        else if (app.estacao?.focos?.[foco]) motor.focarObjeto(app.estacao.focos[foco], 1.1);
      }
      return true;
    },
    apresentacao(on = true) {
      document.body.classList.toggle('apresentacao', on);
      motor.redimensionar();
    },
    /** Renderiza exatamente o quadro pedido (relógio de animação congelado). */
    quadro(frame, fps = 30) {
      motor.definirQuadro(frame, fps);
      return true;
    },
    liberarQuadro() { motor.liberarQuadro(); },
    tema(t) { motor.definirTema(t); },
    luzes(n) { motor.definirLuzes(n); },
    qualidade(qq) { motor.definirQualidade(qq); },
    camera(c) { motor.irPara(c, true); },
    corte(v) { return motor.alternarCorte(v); },
    /** Opera um controle de máquina pelo id (para roteiros de animação e testes). */
    operar(maquinaId, controleId, valor) {
      const m = app.estacao?.maquinas.find((x) => x.id === maquinaId);
      if (!m) return false;
      const c = m.controles().find((x) => x.id === controleId);
      if (!c) return false;
      c.acao(valor);
      return true;
    },
    avancar(h) { app.avancarTempo(h); },
    capturar() {
      motor.renderizar();
      return motor.renderer.domElement.toDataURL('image/png');
    },
    estado() {
      return {
        rota: app.rotaMod?.id,
        etapa: app.etapa?.id,
        lote: app.lote?.id,
        tSim: app.tSim,
        amostras: app.amostras.length,
        ensaios: app.ensaios.length,
        local: app.local,
      };
    },
  };

  window.DTC = api;

  // Mensagens de um <iframe> (ex.: composição Remotion): { tipo: 'dtc', metodo: 'quadro', args: [120, 30] }
  window.addEventListener('message', async (e) => {
    const d = e.data;
    if (!d || d.tipo !== 'dtc' || typeof window.DTC[d.metodo] !== 'function') return;
    const r = await window.DTC[d.metodo](...(d.args || []));
    e.source?.postMessage({ tipo: 'dtc:ok', id: d.id, r: typeof r === 'object' ? JSON.parse(JSON.stringify(r)) : r }, '*');
  });

  return api;
}

/** Aplica parâmetros de URL (?rota=...&etapa=...&tema=...&luzes=...&apresentacao=1&quadro=...). */
export async function aplicarParametrosURL(api, app, ui) {
  const q = new URLSearchParams(location.search);
  if (q.get('tema')) api.tema(q.get('tema'));
  if (q.get('luzes')) api.luzes(q.get('luzes'));
  if (q.get('rota')) await api.carregar(q.get('rota'), Number(q.get('etapa') || 0), { livre: q.get('modo') !== 'guiado' });
  if (q.get('lab') === '1') await api.lab(q.get('foco') || null);
  if (q.get('catalogo') === '1') await api.catalogo(q.get('modelo') || null);
  if (q.get('apresentacao') === '1') api.apresentacao(true);
  if (q.get('quadro') != null) api.quadro(Number(q.get('quadro')), Number(q.get('fps') || 30));
  if (q.get('modo') === 'jogo') app.jogo.abrir('saves');
  else if (!q.get('rota') && q.get('catalogo') !== '1' && q.get('lab') !== '1' && q.get('apresentacao') !== '1') ui.abrirMenuPrincipal();
}
