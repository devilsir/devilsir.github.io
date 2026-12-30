/*
 * Junta tudo: cena, enquadramento, laço de quadros, mouse, toque e botões.
 */
(function () {
  "use strict";

  const CFG = window.SOBRE_CONFIG;
  const raiz = document.documentElement;
  const $ = (id) => document.getElementById(id);
  const aviso = $("aviso"), progresso = $("progresso");
  const btEstrobo = $("btEstrobo"), btRitmo = $("btRitmo"), btConversar = $("btConversar");
  const balao = window.Balao.criar();

  // O balão funciona mesmo sem 3D: por isso é ligado antes de qualquer WebGL.
  let retrato = null, cena = null;
  btConversar.addEventListener("click", () => balao.abrir(btConversar));
  balao.aoMudar = (aberto) => {
    raiz.classList.toggle("conversando", aberto);
    if (!aberto && retrato) retrato.calar();
  };
  balao.aoFalar = (segundos) => { if (retrato) retrato.falar(segundos); };

  function semCena(motivo) {
    console.error(motivo);
    raiz.classList.add("sem-3d");
    aviso.hidden = true;
    btEstrobo.disabled = btRitmo.disabled = true;
  }

  if (!window.THREE) { semCena(new Error("three.js não carregou")); return; }

  /* -------------------------------------------------------------- preferência */

  const pedeCalma = matchMedia("(prefers-reduced-motion: reduce)");
  const CHAVE = "sobre.luzes.v1";
  const guardado = (() => { try { return localStorage.getItem(CHAVE); } catch (_) { return null; } })();
  let calmo = guardado ? guardado === "calmas" : pedeCalma.matches;

  function mostrarRitmo() {
    btRitmo.setAttribute("aria-pressed", String(!calmo));
    btRitmo.querySelector("b").textContent = calmo ? "Luz calma" : "Luz de festa";
    btRitmo.title = calmo ? "Acelerar o globo e soltar as animações" : "Deixar o globo devagar";
    raiz.classList.toggle("calmo", calmo);
  }
  btRitmo.addEventListener("click", () => {
    calmo = !calmo;
    try { localStorage.setItem(CHAVE, calmo ? "calmas" : "festa"); } catch (_) {}
    mostrarRitmo();
  });
  pedeCalma.addEventListener("change", (e) => {
    let tem = null;
    try { tem = localStorage.getItem(CHAVE); } catch (_) {}
    if (!tem) { calmo = e.matches; mostrarRitmo(); }
  });
  mostrarRitmo();

  try { cena = montarCena(); } catch (erro) { semCena(erro); return; }

  function montarCena() {
    const { MathUtils: M, Vector3 } = THREE;
    const L = window.Luzes, U = L.uniforms;
    const toque = matchMedia("(pointer: coarse)").matches;

    const renderer = new THREE.WebGLRenderer({ canvas: $("palco"), antialias: true, alpha: false, powerPreference: "high-performance" });
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.95;
    renderer.setClearColor(0x040807, 1);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.shadowMap.autoUpdate = false;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(26, 1, 0.5, 14);

    // só o metal do globo usa mapa de reflexo; no rosto ele custava um terço do quadro
    const pmrem = new THREE.PMREMGenerator(renderer);
    const sala = new THREE.Scene();
    for (const [hex, forca, w, h, x, y, z] of [[0xfff0dc, 5, 2.2, 3, -4, 3, 4], [0xff5f95, 3, 1, 4, -5, 0.5, -2.5], [0x7aa2ff, 3.4, 1, 4, 5, 1, -2.5], [0xdfeee8, 1.1, 5, 0.7, 1.5, 4.5, 2.5]]) {
      const painel = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(forca), side: THREE.DoubleSide }));
      painel.position.set(x, y, z); painel.lookAt(0, 0, 0); sala.add(painel);
    }
    sala.background = new THREE.Color(0x0a1512);
    const reflexoSala = pmrem.fromScene(sala, 0.03).texture;
    pmrem.dispose();
    const ambiente = new THREE.HemisphereLight(0xe9dccf, 0x33241d, 0.36);
    const principal = new THREE.DirectionalLight(0xffd9ba, 1.72);
    principal.position.set(-1.5, 2.3, 3.1);
    principal.target.position.set(0, 0.45, 0);
    principal.castShadow = true;
    principal.shadow.mapSize.set(toque ? 512 : 1024, toque ? 512 : 1024);
    Object.assign(principal.shadow.camera, { left: -0.85, right: 0.85, top: 0.8, bottom: -0.8, near: 1.5, far: 6 });
    principal.shadow.bias = -0.0012;
    principal.shadow.normalBias = 0.012;
    principal.shadow.radius = 2.2;
    const recorteRosa = new THREE.DirectionalLight(0xff5f95, 1.7);
    recorteRosa.position.set(-2.6, 0.9, -1.9);
    const recorteAzul = new THREE.DirectionalLight(0x7aa2ff, 2.1);
    recorteAzul.position.set(2.6, 1.3, -1.7);
    scene.add(ambiente, principal, principal.target, recorteRosa, recorteAzul);

    const globo = L.criarGlobo(reflexoSala);
    const poeira = L.criarPoeira(toque ? 46 : 90);
    scene.add(L.criarCortina(), globo.grupo, L.criarFachos(toque ? 10 : 15), poeira);

    /* ---------------------------------------------------------- enquadramento */

    const ALTURA_GLOBO = 1.315;
    const quadro = { d: 4.2, y: 0.6, dx: 0, dy: 0, globo: ALTURA_GLOBO };
    const alvo = Object.assign({}, quadro);
    let largura = 1, altura = 1, escala = 1, pronto = false;

    function enquadrar() {
      const a = largura / altura, aberto = balao.aberto, tan = Math.tan(M.degToRad(13));
      let meia, centro, dx = 0, dy = 0, alturaGlobo = ALTURA_GLOBO;
      if (a >= 1) {
        meia = Math.max(0.965, 0.74 / a * 1.25);
        centro = 0.615;
        if (aberto) dx = Math.min(0.235, 0.17 + 0.04 * a);
      } else {
        // retrato: globo e cabeça ocupam o que sobra acima do nome
        const livre = Math.max(220, $("cartaz").offsetTop + 8);
        meia = Math.max(1.5 / livre * altura / 2, 0.56 / a);
        centro = 1.53 - meia;
        if (aberto) {
          // cabeça e meio globo cabem no espaço que sobra acima do balão
          const livre = Math.max(170, altura - balao.altura - 46);
          meia = Math.max(1.26 / livre * altura / 2, 0.5 / a); centro = 1.25 - meia; alturaGlobo = 1.27;
        }
      }
      alvo.d = meia / tan; alvo.y = centro; alvo.dx = dx; alvo.dy = dy; alvo.globo = alturaGlobo;
    }

    function aplicarQuadro() {
      camera.position.set(0, quadro.y, quadro.d);
      camera.lookAt(0, quadro.y, 0);
      camera.setViewOffset(largura, altura, quadro.dx * largura, quadro.dy * altura, largura, altura);
    }

    function redimensionar() {
      largura = Math.max(1, innerWidth); altura = Math.max(1, innerHeight);
      const teto = toque ? CFG.resolucaoMaximaCelular : CFG.resolucaoMaxima;
      const razao = Math.min(devicePixelRatio || 1, teto) * escala;
      renderer.setPixelRatio(razao);
      renderer.setSize(largura, altura, false);
      camera.aspect = largura / altura;
      globo.centelhas.material.uniforms.uTamanho.value = altura * razao * 0.15;
      poeira.material.uniforms.uTamanho.value = Math.max(3, altura * razao * 0.0085);
      enquadrar();
      if (!pronto) { Object.assign(quadro, alvo); pronto = true; }
      camera.updateProjectionMatrix();
    }
    let agendado = 0;
    addEventListener("resize", () => { if (!agendado) agendado = requestAnimationFrame(() => { agendado = 0; redimensionar(); }); });

    /* --------------------------------------------------------- estroboscópio */

    const estrobo = L.criarEstrobo();
    let tempo = 0, angulo = 0.6, velocidade = 0.1, chegada = 0, balancoGlobo = 0, vBalanco = 0;

    function alternarEstrobo() {
      const ligado = estrobo.alternar(tempo);
      btEstrobo.setAttribute("aria-pressed", String(ligado));
      raiz.classList.toggle("estrobo", ligado);
      if (ligado) { vBalanco += 0.9; olharGloboAte = tempo + 1.1; }
    }
    btEstrobo.addEventListener("click", alternarEstrobo);

    /* ----------------------------------------------------------------- olhar */

    const ponteiro = new THREE.Vector2(), raio = new THREE.Raycaster();
    const alvoOlhar = new Vector3(0, 0.6, 4);
    let ultimoMovimento = -99, olharGloboAte = 0, proximoPasseio = 3, passeio = new Vector3(0, 0.6, 4);

    function apontar(x, y) {
      ponteiro.set((x / largura) * 2 - 1, 1 - (y / altura) * 2);
      raio.setFromCamera(ponteiro, camera);
    }
    function sob(x, y) {
      apontar(x, y);
      const c = globo.grupo.position, r = raio.ray;
      if (r.distanceToPoint(c) < L.RAIO * 1.08) return "globo";
      return retrato && retrato.acerta(r) ? "cabeca" : null;
    }
    function decidirOlhar() {
      if (tempo < olharGloboAte) return alvoOlhar.copy(globo.grupo.position).setZ(1.1);
      if (tempo - ultimoMovimento < 4) {
        // ponto no plano do vidro, na frente do rosto
        raio.setFromCamera(ponteiro, camera);
        const t = (1.5 - raio.ray.origin.z) / raio.ray.direction.z;
        return alvoOlhar.copy(raio.ray.origin).addScaledVector(raio.ray.direction, t);
      }
      if (tempo > proximoPasseio) {
        proximoPasseio = tempo + 2.2 + Math.random() * 3.6;
        const s = Math.random();
        if (balao.aberto && largura > altura) passeio.set(1.0 + Math.random() * 0.5, 0.5 + Math.random() * 0.3, 1.8);
        else if (s < 0.55) passeio.set(0, camera.position.y, quadro.d);
        else if (s < 0.75) passeio.copy(globo.grupo.position).setZ(1.2);
        else passeio.set((Math.random() - 0.5) * 2.2, 0.35 + Math.random() * 0.6, 2);
      }
      return alvoOlhar.copy(passeio);
    }

    /* -------------------------------------------------------- mouse e toque */

    const tela = renderer.domElement;
    let aperto = null, sobAtual = null, ultimoTeste = 0;

    addEventListener("pointermove", (e) => {
      ponteiro.set((e.clientX / largura) * 2 - 1, 1 - (e.clientY / altura) * 2);
      ultimoMovimento = tempo;
    }, { passive: true });
    document.documentElement.addEventListener("mouseleave", () => { ultimoMovimento = -99; proximoPasseio = 0; });

    tela.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || !e.isPrimary) return;
      const alvoClique = sob(e.clientX, e.clientY);
      if (!alvoClique) return;
      aperto = { id: e.pointerId, alvo: alvoClique, x: e.clientX, y: e.clientY, ux: e.clientX, uy: e.clientY, moveu: false };
      try { tela.setPointerCapture(e.pointerId); } catch (_) {}
      if (alvoClique === "cabeca") retrato.segurar();
    });
    tela.addEventListener("pointermove", (e) => {
      if (aperto && aperto.id === e.pointerId) {
        if (!aperto.moveu && Math.hypot(e.clientX - aperto.x, e.clientY - aperto.y) > 7) aperto.moveu = true;
        if (aperto.moveu && aperto.alvo === "cabeca") retrato.arrastar(e.clientX - aperto.ux, e.clientY - aperto.uy);
        if (aperto.moveu) tela.style.cursor = "grabbing";
        aperto.ux = e.clientX; aperto.uy = e.clientY;
        return;
      }
      if (e.pointerType === "mouse" && performance.now() - ultimoTeste > 40) {
        ultimoTeste = performance.now();
        sobAtual = sob(e.clientX, e.clientY);
        tela.style.cursor = sobAtual ? "pointer" : "";
      }
    });
    const largar = (e) => {
      if (!aperto || aperto.id !== e.pointerId) return;
      const { alvo: onde, moveu } = aperto;
      aperto = null;
      tela.style.cursor = sobAtual ? "pointer" : "";
      if (onde === "cabeca") retrato.soltar();
      if (moveu || e.type !== "pointerup") return;
      if (onde === "globo") alternarEstrobo();
      else if (!balao.aberto) balao.abrir(btConversar);
      else retrato.piscar();
    };
    for (const tipo of ["pointerup", "pointercancel", "lostpointercapture"]) tela.addEventListener(tipo, largar);

    /* ------------------------------------------------------------------ laço */

    let anterior = 0, pedido = 0, perdido = false, contador = 0;
    const medidas = [];
    let folga = 0, subidas = 0;

    // Se a placa não acompanha, a página baixa a resolução em vez de engasgar;
    // se era só um aperto passageiro, devolve a nitidez depois.
    function vigiarDesempenho(ms) {
      if (ms > 250 || !retrato || tempo < 3) return;
      medidas.push(ms);
      if (medidas.length < 45) return;
      const mediana = medidas.sort((a, b) => a - b)[22];
      medidas.length = 0;
      if (mediana > 30 && escala > 0.62) { escala = Math.max(0.62, escala * 0.84); folga = 0; redimensionar(); }
      else if (mediana < 19 && escala < 1 && subidas < 3 && ++folga > 5) { escala = Math.min(1, escala / 0.84); folga = 0; subidas++; redimensionar(); }
    }

    function quadroNovo(agora) {
      pedido = 0;
      if (document.hidden || perdido) return;
      const ms = anterior ? agora - anterior : 16;
      anterior = agora;
      vigiarDesempenho(ms);
      passo(Math.min(0.05, ms / 1000));
      // a sombra acompanha a cabeça em quadros alternados: ninguém nota, a placa agradece
      if (++contador % 2 === 0) renderer.shadowMap.needsUpdate = true;
      renderer.render(scene, camera);
      pedir();
    }
    function pedir() { if (!pedido && !document.hidden && !perdido) pedido = requestAnimationFrame(quadroNovo); }

    function passo(dt) {
      tempo += dt;
      const suave = calmo ? 1 - Math.exp(-dt * 14) : 1 - Math.exp(-dt * 4.2);
      for (const k in quadro) quadro[k] += (alvo[k] - quadro[k]) * suave;
      aplicarQuadro();

      // globo: desce no começo, gira sempre, balança quando é cutucado
      velocidade += ((estrobo.ligado ? 1.5 : calmo ? 0.13 : 0.36) - velocidade) * Math.min(1, dt * 1.6);
      angulo += velocidade * dt;
      const mostrado = estrobo.atualizar(tempo, dt, angulo);
      chegada = calmo ? 1 : Math.min(1, chegada + dt / 2.1);
      const desce = 1 - Math.exp(-chegada * 6.2) * Math.cos(chegada * 9.5);
      vBalanco += (-9 * balancoGlobo - 0.9 * vBalanco) * dt;
      balancoGlobo += vBalanco * dt;
      const pend = calmo ? 0 : balancoGlobo * 0.12 + Math.sin(tempo * 0.6) * 0.006;
      globo.grupo.position.set(Math.sin(pend) * 1.2, quadro.globo + (1 - desce) * 1.15, 0.16);
      globo.grupo.rotation.z = pend;
      globo.giro.rotation.y = mostrado;

      U.uTempo.value = tempo;
      U.uGiro.value = mostrado;
      U.uGlobo.value.copy(globo.grupo.position);
      const compasso = calmo ? 1 : 0.94 + 0.10 * Math.pow(0.5 + 0.5 * Math.cos(tempo * Math.PI * 2 * 0.9), 3);
      const pen = U.uPenumbra.value, flash = U.uFlash.value;
      U.uForca.value = Math.min(1, chegada * 1.6) * compasso * (0.35 + 0.65 * pen);
      principal.intensity = 1.72 * pen + flash * 3.9;
      ambiente.intensity = 0.36 * pen + flash * 0.7;
      recorteRosa.intensity = 1.7 * (0.4 + 0.6 * pen);
      recorteAzul.intensity = 2.1 * (0.4 + 0.6 * pen);

      if (retrato) {
        retrato.olharPara(decidirOlhar());
        const embalo = estrobo.ligado && !calmo ? Math.sin(tempo * Math.PI * 2 / (L.PERIODO * 2)) * 0.035 : 0;
        retrato.atualizar(tempo, dt, { calmo, estrobo: estrobo.ligado, balanco: embalo });
        if (balao.aberto) mirarRabicho();
      }
    }

    // o rabicho do balão aponta sempre para a boca
    const pBoca = new Vector3();
    function mirarRabicho() {
      pBoca.set(largura > altura ? 0.12 : 0.01, 0.245, 0.30);
      retrato.cabeca.localToWorld(pBoca.sub(retrato.cabeca.position));
      pBoca.project(camera);
      balao.mirar((pBoca.x + 1) / 2 * largura, (1 - pBoca.y) / 2 * altura);
    }

    document.addEventListener("visibilitychange", () => { anterior = 0; medidas.length = 0; pedir(); });
    tela.addEventListener("webglcontextlost", (e) => { e.preventDefault(); perdido = true; });
    tela.addEventListener("webglcontextrestored", () => { perdido = false; anterior = 0; pedir(); });
    const antesMudar = balao.aoMudar;
    balao.aoMudar = (aberto) => { antesMudar(aberto); enquadrar(); proximoPasseio = 0; };

    redimensionar();
    aplicarQuadro();
    pedir();

    window.Personagem.carregar(CFG, (f) => { progresso.style.transform = `scaleX(${f})`; }).then((r) => {
      retrato = r;
      r.grupo.traverse((o) => {
        if (!o.isMesh || o.material.isShaderMaterial) return;
        o.castShadow = o.receiveShadow = true;
        o.frustumCulled = false;
      });
      for (const o of r.olhos) o.globoOcular.children[0].castShadow = false;
      scene.add(r.grupo);
      renderer.shadowMap.needsUpdate = true;
      aviso.classList.add("saiu");
      setTimeout(() => { aviso.hidden = true; }, 700);
      raiz.classList.add("pronto");
      if (balao.aberto) r.falar(1.2);
    }).catch((erro) => {
      console.error(erro);
      raiz.classList.add("sem-retrato");
      aviso.classList.add("erro");
      aviso.querySelector("span").textContent = "O retrato 3D não abriu. Os projetos continuam no botão Conversar.";
    });

    return { renderer, scene, camera, globo, estrobo, quadro, alvo, principal, passo, get escala() { return escala; }, alternarEstrobo };
  }

  // porta de inspeção para testes; a página não depende dela
  window.Sobre = { get cena() { return cena; }, get retrato() { return retrato; }, balao, get calmo() { return calmo; } };
})();
