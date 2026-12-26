// Renderizador, câmera orbital com foco animado, seleção por clique/toque, qualidade gráfica,
// pausa com aba oculta e modo de quadro fixo (para gravação/Remotion).
import * as THREE from '../../vendor/three.module.js';
import { atualizarArvore } from './kit/base.js';
import { montarLuzesDeProximidade } from './luzes_proximidade.js';
import { criarLotesLab } from './lotes_lab.js';
import { RELOGIO } from './refino.js';
import { SinalGuia } from './sinal_guia.js';
import { DetalheCena } from './detalhe.js';
import { compilaEmParalelo, enviarTexturas, esperarProgramas, pecasMontadas, pedirCompilacao, separarPorVista, texturasPendentes } from './aquecimento.js';
import {adaptarResolucao,desempenhoEfetivo,gravarDesempenho,lerDesempenho,normalizarDesempenho,proximoQuadro,qualidadeInicial} from './desempenho.js';
import { montarLuzes, gerarAmbienteReflexo, TEMAS, aplicarTema, definirTema, temaAtual, aplicarCorte, definirAcabamentoLeve, definirTerrenoLeve, definirVernizCompleto } from './temas.js';

export const QUALIDADE = {
  baixa: { nome: 'Baixa', px: 0.75, sombras: true, aa: true },
  media: { nome: 'Média', px: 1, sombras: true, aa: true },
  alta: { nome: 'Alta', px: 2, sombras: true, aa: true },
};

export class Motor {
  constructor(container) {
    this.container = container;
    this.cena = new THREE.Scene();
    this.luzesLocais = montarLuzesDeProximidade(this.cena);
    this.camera = new THREE.PerspectiveCamera(45, 1, 0.05, 300);
    this.alvo = new THREE.Vector3(0, 1, 0);
    this.orb = { raio: 9, theta: 0.6, phi: 1.05 };
    this.desejo = { alvo: this.alvo.clone(), orb: { ...this.orb } };
    this.anim = { t: 0, dt: 0.016, frameFixo: null };
    const qualidade = localStorage.getItem('dtc.qualidade');
    this.qualidade = qualidadeInicial(qualidade);
    this.definirRaioDetalheNPC(localStorage.getItem('dtc.raioDetalheNPC') ?? (this.qualidade==='baixa'?4.5:8),false);
    this.desempenho=lerDesempenho();
    this._escala3d=null;
    this._amostra3d={n:0,dt:0,cpu:0,desde:0};
    this._rendAtual=null;
    this._ultimoSombra=-Infinity;
    this.luzes = 'estudio';
    this.labEscuro = localStorage.getItem('dtc.labTema') !== 'claro';
    this.corte = false;
    this.estacao = null;
    this.rodando = false;
    this.aoClicar = null;
    this.aoHover = null;
    this.aoSegurar = null;
    this.aoQuadro = null;
    this._hoverAlvo = null;
    this._hoverMats = new Map();
    this._hoverInfo = null;
    this._ultimoHoverMs = 0;
    this._posRotulo = new THREE.Vector3();
    this._limitesGuia = new THREE.Box3();
    this._caixaPecaGuia = new THREE.Box3();
    this._centroGuia = new THREE.Vector3();
    this._tamanhoGuia = new THREE.Vector3();
    this.sinal = new SinalGuia(this.cena);
    this._visivelNaCena = this._visivelNaCena.bind(this);
    this._holdTimer = null;
    this._holdInt = null;
    this._holdDisparou = false;
    this._envRT = null;
    this._pip3d = null;
    this._pipCam = new THREE.PerspectiveCamera(22, 1, 0.002, 6);
    this._pipCam.layers.set(1);
    this._pipFundo = new THREE.Color(0x14262e);
    this._pipV = { pos: new THREE.Vector3(), quat: new THREE.Quaternion(), scl: new THREE.Vector3(), off: new THREE.Vector3() };
    this.criarRenderer();
    this.cena.background = new THREE.Color(TEMAS[temaAtual()].fundo);
    this.configurarVisual();
    this.atualizarReflexos();
    this.raio = new THREE.Raycaster();
    this.ligarEntrada();
    new ResizeObserver(() => this.redimensionar()).observe(container);
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.parar(); else this.iniciar(); });
  }
  criarRenderer() {
    const q = QUALIDADE[this.qualidade];
    if (this.renderer) {
      this.renderer.dispose();
      this.renderer.forceContextLoss();
      this.renderer.domElement.remove();
    }
    this.renderer = new THREE.WebGLRenderer({ antialias: q.aa, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    this._escala3d=null;this._tamanhoRender='';
    this.aplicarResolucao(this.visualEfetivo().resolucao);
    this.renderer.shadowMap.enabled = q.sombras;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;
    // A conferência de erros espera cada shader terminar, um a um. Para depurar um material novo, abra com ?shaders=1.
    this.renderer.debug.checkShaderErrors = new URLSearchParams(globalThis.location?.search).has('shaders');
    this.renderer.domElement.setAttribute('aria-label', 'Cena 3D da estação. Use as setas para girar, + e − para aproximar.');
    this.renderer.domElement.tabIndex = 0;
    this.container.prepend(this.renderer.domElement);
    this.redimensionar();
  }
  atualizarReflexos() {
    if (this._envRT) { this._envRT.dispose(); this._envRT = null; }
    if (temaAtual() === 'realista' && this.visualEfetivo().reflexos) {
      this._envRT = gerarAmbienteReflexo(this.renderer, this.luzes);
      this.cena.environment = this._envRT?.texture || null;
    } else {
      this.cena.environment = null;
    }
  }
  visualEfetivo() {
    return desempenhoEfetivo(this.qualidade,this.desempenho,{lab:!!this.estacao?.lab3d,
      jogo:!!this.estacao?.mercado,orbital:!this.estacao?.explorador?.ativo,pip:!!this._pip3d,dpr:window.devicePixelRatio||1});
  }
  aplicarResolucao(valor) {
    if(this._escala3d===valor)return;
    this._escala3d=valor;
    this.renderer.setPixelRatio(valor);
    this.invalidarQuadroMenu();
  }
  redefinirMedicao() {
    this._escalaPendente=null;
    this._amostra3d={n:0,dt:0,cpu:0,desde:performance.now()};
    this._rendAtual=null;
  }
  definirQualidade(q) {
    if(!Object.hasOwn(QUALIDADE,q)||q===this.qualidade)return;
    // Não recria o canvas: interação, captura e joystick permanecem conectados.
    // Antialias nativo é próprio do contexto e segue o perfil na próxima abertura.
    this.qualidade=q;localStorage.setItem('dtc.qualidade',q);
    if(localStorage.getItem('dtc.raioDetalheNPC')==null)this.definirRaioDetalheNPC(q==='baixa'?4.5:8,false);
    this.descartarLotesLab();
    this.aplicarResolucao(this.visualEfetivo().resolucao);
    this.configurarVisual();
    this.redefinirMedicao();
  }
  definirDesempenho(opcoes) {
    const anterior=this.desempenho;
    this.desempenho=normalizarDesempenho(opcoes==null?null:{...anterior,...opcoes});
    gravarDesempenho(this.desempenho);
    const antigo=desempenhoEfetivo(this.qualidade,anterior,{dpr:window.devicePixelRatio||1});
    const visual=this.visualEfetivo();
    this.aplicarResolucao(visual.resolucao);
    this.configurarVisual();
    if(antigo.reflexos!==visual.reflexos)this.atualizarReflexos();
    this.redefinirMedicao();
  }
  diagnostico3D() {
    return this._rendAtual?{...this._rendAtual}:null;
  }
  medirRender(tempo,visual) {
    const a=this.anim,m=this._amostra3d;
    if(a.frameFixo!=null||a.dt<=0)return;
    m.n++;m.dt+=Math.max(a.dt,this._dtQuadroReal||0);m.cpu+=tempo;
    const agora=performance.now();
    if(!m.desde)m.desde=agora;
    if(agora-m.desde<1250||m.n<4)return;
    const {render,memory}=this.renderer.info,canvas=this.renderer.domElement;
    this._rendAtual={fps:m.n/m.dt,submissaoMs:m.cpu/m.n,desenhos:render.calls,triangulos:render.triangles,
      texturas:memory.textures,geometrias:memory.geometries,largura:canvas.width,altura:canvas.height,
      escala:this._escala3d,sombras:visual.sombras};
    if(visual.adaptavel){
      const alvo=visual.resolucao,meta=1000/(visual.fps||60);
      const proxima=adaptarResolucao(this._escala3d,alvo,m.dt*1000/m.n,meta);
      if(proxima!==this._escala3d)this._escalaPendente=proxima;
    }
    this._amostra3d={n:0,dt:0,cpu:0,desde:agora};
  }
  definirRaioDetalheNPC(valor,gravar=true) {
    const raio = Number(valor);
    this.raioDetalheNPC = Number.isFinite(raio) ? Math.max(0,Math.min(45,Math.round(raio))) : 8;
    if(gravar)localStorage.setItem('dtc.raioDetalheNPC',String(this.raioDetalheNPC));
  }
  definirTema(t) {
    this.descartarLotesLab();
    this.limparHover();
    definirTema(t);
    this.configurarVisual();
    aplicarTema(this.cena, t, this.labEscuroAtivo);
    this.estacao?.mercado?.recarregarInverno();
    this.atualizarReflexos();
    if (this.corte) aplicarCorte(this.cena, true);
  }
  definirLuzes(n) {
    this.luzes = n;
    this.configurarVisual(true);
    this.atualizarReflexos();
  }
  get labEscuroAtivo() {
    return !!this.estacao?.lab3d && this.labEscuro && temaAtual() === 'realista';
  }
  definirTemaLab(escuro) {
    this.descartarLotesLab();
    this.labEscuro = escuro;
    localStorage.setItem('dtc.labTema', escuro ? 'escuro' : 'claro');
    if (!this.estacao?.lab3d) return;
    this.limparHover();
    this.configurarVisual();
    aplicarTema(this.estacao.grupo, temaAtual(), this.labEscuroAtivo);
  }
  configurarVisual(forcarLuzes = false) {
    this.invalidarQuadroMenu();
    const escuro = this.labEscuroAtivo;
    const acabamentoMudou=definirAcabamentoLeve(!!this.estacao?.mercado && this.qualidade!=='alta');
    const terrenoMudou=definirTerrenoLeve(this.qualidade==='baixa');
    const vernizMudou=definirVernizCompleto(this.qualidade==='alta');
    if(acabamentoMudou || terrenoMudou || vernizMudou) {
      this.descartarLotesLab();
      if(this.estacao?.grupo)aplicarTema(this.estacao.grupo,temaAtual(),escuro);
      this.estacao?.mercado?.recarregarInverno();
    }
    // Um vidro com refração, por menor que seja, obriga a desenhar a cena toda outra vez.
    // Na qualidade baixa ele vira vidro comum; nas outras, volta ao original.
    this.estacao?.grupo?.traverse(o=>{
      const m=o.material;
      if(!m?.isMeshPhysicalMaterial||!(m.userData.refracao??=m.transmission))return;
      const alvo=this.qualidade==='baixa'?0:m.userData.refracao;
      if(m.transmission!==alvo){m.transmission=alvo;m.needsUpdate=true;}
    });
    const luz = this.estacao?.mercado ? 'vinicola' : escuro ? 'laboratorio' : this.estacao?.campo && this.luzes==='estudio' ? 'campo' : this.luzes;
    const vis=this.visualEfetivo(),sombras=vis.sombras!=='off';
    const assinatura=luz+':'+vis.sombras;
    if (forcarLuzes || this._perfilLuz !== assinatura) {
      this.grupoLuzes=montarLuzes(this.cena, luz, sombras);
      this._perfilLuz=assinatura;
      const mapa=vis.sombras==='leve'?1024:2048;
      this.cena.getObjectByName('luzes')?.traverse(o=>{if(o.castShadow&&o.shadow)o.shadow.mapSize.set(mapa,mapa);});
      this._ultimoSombra=-Infinity;
      this.renderer.shadowMap.needsUpdate=true;
    }
    // Névoa dourada só no campo: apaga a borda do gramado e dá distância à mata.
    this.cena.fog = this.estacao?.campo && temaAtual()==='realista' ? new THREE.Fog(0xe9dfc2, 24, 118) : null;
    this.renderer.shadowMap.enabled=sombras;
    this.renderer.shadowMap.autoUpdate=vis.sombras==='detalhe';
    this.renderer.toneMappingExposure = escuro ? 0.77 : 1.06;
    this.renderer.transmissionResolutionScale=vis.vidro;
    this.cena.environmentIntensity = escuro ? 0.42 : 1;
    this.cena.background = new THREE.Color(escuro ? 0x132531 : temaAtual()==='realista' && this.estacao?.fundo || TEMAS[temaAtual()].fundo);
  }
  alternarCorte(v = !this.corte) { this.corte = v; aplicarCorte(this.cena, v); return v; }
  redimensionar() {
    this.invalidarQuadroMenu();
    const w = this.container.clientWidth || 800, h = this.container.clientHeight || 600;
    const tamanho=w+'x'+h,dpr=window.devicePixelRatio||1;
    if(this._ultimoDpr!==dpr){this._ultimoDpr=dpr;this.aplicarResolucao(this.visualEfetivo().resolucao);}
    if(tamanho!==this._tamanhoRender){
      this._tamanhoRender=tamanho;this.renderer.setSize(w,h,false);
      this.camera.aspect=w/h;
      if(this.estacao?.ajustarEnquadramento){
        const anterior=this.estacao.camera.raio;
        this.estacao.ajustarEnquadramento(this.camera.aspect);
        const fator=this.estacao.camera.raio/anterior;
        const ajustar=r=>THREE.MathUtils.clamp(r*fator,this.estacao.raioMinimo,this.estacao.raioMaximo);
        this.desejo.orb.raio=ajustar(this.desejo.orb.raio);
        this.orb.raio=ajustar(this.orb.raio);
        this.camera.far=this.estacao.alcanceCamera;
      }
      this.camera.updateProjectionMatrix();
    }
  }
  /** Define ou remove uma janela 3D macro (picture-in-picture real renderizada pelo mesmo WebGLRenderer). */
  definirPip3D(cfg) {
    if (this._pip3d && this._pip3d !== cfg) this._pip3d.onDesconectar?.();
    this._pip3d = cfg || null;
    cfg?.alvoObj.traverse((o) => o.layers.enable(1));
  }
  /** Libera a memória de uma estação, montada ou guardada. */
  descartarEstacao(est) {
    if (!est) return;
    this.cena.remove(est.grupo);
    est.grupo.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material?.map) o.material.map.dispose(); });
    est.dispose?.();
  }
  /** troca a estação ativa (carregada sob demanda) */
  montarEstacao(est, descartar = true) {
    this.definirPip3D(null);
    this.destacarGuia(null);
    this.limparHover();
    this._cancelarSegurar();
    if (this.estacao && !descartar) this.cena.remove(this.estacao.grupo);
    else if (this.estacao) this.descartarEstacao(this.estacao);
    this.estacao = est;
    this._porAquecer = !!est;
    this._texturasResto = null;
    this._vezAquecer = (this._vezAquecer ?? 0) + 1; // desiste do aquecimento da estação anterior
    this._aquecendo = null;
    est?.ajustarEnquadramento?.(this.camera.aspect);
    const alcance=est?.alcanceCamera??300;
    if(this.camera.far!==alcance){this.camera.far=alcance;this.camera.updateProjectionMatrix();}
    if(this._lotesLab && this._lotesLab.raiz!==(est?.raizLab??(est?.lab3d?est.grupo:null)))this.descartarLotesLab();
    this.redefinirMedicao();
    if (!est) { this.configurarVisual(); return; }
    this.cena.add(est.grupo);
    est.grupo.updateMatrixWorld(true);
    this.configurarVisual();
    aplicarTema(est.grupo, temaAtual(), this.labEscuroAtivo);
    if ((est.lab3d || est.raizLab) && !est.cacheRenderLab) {
      est.cacheRenderLab = { animacoes:[], rotulos:[], rotulosProximos:[], selecionaveis:[], interacoes:new Map(), registrados:new WeakSet(), detalhe:new DetalheCena(), proximoRotulo:0 };
      this.registrarSubcenaLab(est.raizLab ?? est.grupo);
    }
    if (this.corte) aplicarCorte(est.grupo, true);
    if (est.camera) this.irPara(est.camera, true);
  }
  registrarSubcenaLab(raiz) {
    const cache = this.estacao?.cacheRenderLab;
    if (!cache) return;
    cache.detalhe.registrar(raiz);
    raiz.traverse(obj => {
      if (cache.registrados.has(obj)) return;
      cache.registrados.add(obj);
      const interacao = obj.userData.interacao;
      if (interacao?.alvoDestaque === obj) cache.interacoes.set(interacao.id,obj);
      if (obj.userData.atualizar?.length) cache.animacoes.push({ obj, funcoes:obj.userData.atualizar, intervalo:obj.userData.intervaloLab ?? 0, proximo:0 });
      if (obj.userData.distanciaRotulo) cache.rotulosProximos.push(obj);
      else if (obj.userData.rotulo && obj.userData.escalaRotulo >= .05) cache.rotulos.push(obj);
      if (!obj.isMesh || obj.userData.ignorarRaio || obj.userData.rotulo) return;
      for (let o = obj; o; o = o.parent) {
        if (!o.userData.interacao && !o.userData.clique && !o.userData.maquina) continue;
        cache.selecionaveis.push(obj);
        break;
      }
    });
    if (this.estacao.explorador?.ativo) this.estacao.explorador.registrarAlvos();
  }
  irPara({ alvo, raio, theta, phi }, instantaneo = false) {
    if (alvo) this.desejo.alvo.copy(alvo);
    if (raio != null) this.desejo.orb.raio = raio;
    if (theta != null) this.desejo.orb.theta = theta;
    if (phi != null) this.desejo.orb.phi = phi;
    if (instantaneo) { this.alvo.copy(this.desejo.alvo); Object.assign(this.orb, this.desejo.orb); }
  }
  focarObjeto(obj, raio = 2.5) {
    const b = new THREE.Box3().setFromObject(obj);
    const c = b.getCenter(new THREE.Vector3());
    const s = b.getSize(new THREE.Vector3()).length();
    this.irPara({ alvo: c, raio: Math.max(raio, s * 1.3) });
  }
  objetoInterativo(id) {
    const alvos = this.estacao?.cacheRenderLab?.interacoes;
    const obj = alvos?.get(id);
    return obj && this._visivelNaCena(obj) ? obj : null;
  }
  get temDestaqueGuia() { return this.sinal.visible; }
  /** Remede a peça sinalizada: ela pode ter se movido ou sumido. */
  atualizarMarcaGuia() {
    const alvo = this._objGuia;
    this._limitesGuia.makeEmpty();
    if (alvo && this._visivelNaCena(alvo)) {
      alvo.updateWorldMatrix(true,true);
      alvo.traverseVisible(obj => {
        if (!obj.isMesh || obj.userData.rotulo || obj.userData.sinal || obj.isInstancedMesh) return;
        const geo = obj.geometry;
        if (!geo.boundingBox) geo.computeBoundingBox();
        this._limitesGuia.union(this._caixaPecaGuia.copy(geo.boundingBox).applyMatrix4(obj.matrixWorld));
      });
    }
    this.sinal.posicionar(this._limitesGuia);
  }
  destacarGuia(obj, { camera, forcar = false } = {}) {
    if (obj === this._objGuia && !forcar) return;
    const tinhaPeca = !!this._objGuia;
    if (obj !== this._objGuia) this.sinal.definir(obj ?? null, this.anim.t);
    this._objGuia = obj;
    // O passo não aponta para nenhuma peça: a câmera volta a mostrar a estação inteira.
    if (!obj && tinhaPeca && this.estacao?.camera && !this.estacao.lab3d && !this.estacao.explorador && !this.estacao.mercado) this.irPara(this.estacao.camera);
    this.atualizarMarcaGuia();
    this._camGuia = camera;
    if (!this.sinal.visible || this.estacao?.explorador?.ativo) return;
    this.reenquadrarGuia();
  }
  /** Traz a câmera para a peça do passo, mostrando também o que há em volta: sem contexto, não dá para saber onde se está. */
  reenquadrarGuia() {
    if (!this.sinal.visible) return;
    this._limitesGuia.getCenter(this._centroGuia);
    const tamanho = this._limitesGuia.getSize(this._tamanhoGuia).length(), lab = this.estacao.lab3d;
    const enquadramento = Math.max(1, 1 / this.camera.aspect);
    const { theta, phi } = this._camGuia ?? this.estacao.camera ?? {};
    this.irPara({ alvo:this._centroGuia, raio:Math.max(lab ? .88 : 2.9,tamanho*enquadramento*(lab ? 1.46 : 1.75)),theta,phi });
  }
  _visivelNaCena(o) {
    let cur = o;
    while (cur) {
      if (!cur.visible) return false;
      if (cur === this.estacao?.grupo) return true;
      cur = cur.parent;
    }
    return false;
  }
  escolherAlvo(clientX, clientY) {
    if (!this.estacao?.grupo || this.estacao.mercado && this.estacao.mercado.setor() !== 'lab') return null;
    const r = this.renderer.domElement.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    const m = new THREE.Vector2(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    this.raio.setFromCamera(m, this.camera);
    const explorador = this.estacao.explorador;
    const personagem = explorador?.ativo && explorador.terceiraPessoa ? explorador.pos : null;
    this.raio.far = explorador?.ativo ? personagem ? 5.4 : 2.25 : Infinity;
    const alvos = this.estacao.cacheRenderLab?.selecionaveis;
    const hits = alvos ? this.raio.intersectObjects(alvos.filter(this._visivelNaCena), false) : this.raio.intersectObject(this.estacao.grupo, true);
    let fallback = null;
    for (const h of hits) {
      const mesh = h.object;
      if (personagem && Math.hypot(h.point.x-personagem.x,h.point.z-personagem.z) > 2.25) continue;
      if (mesh.userData.rotulo || mesh.userData.ignorarRaio || !this._visivelNaCena(mesh)) continue;
      let o = mesh;
      while (o && !o.userData.interacao && !o.userData.clique && !o.userData.maquina) o = o.parent;
      if (!o) continue;
      if (o.userData.interacao) {
        if (mesh.userData.atravessavelSeAlvo) {
          if (!fallback) fallback = { info: { interacao: o.userData.interacao, maquina: o.userData.clique?.maquina || o.userData.maquina }, obj: o, interacao: o.userData.interacao };
          continue;
        }
        return { info: { interacao: o.userData.interacao, maquina: o.userData.clique?.maquina || o.userData.maquina }, obj: o, interacao: o.userData.interacao };
      }
      if (!fallback) {
        fallback = { info: o.userData.clique || { maquina: o.userData.maquina }, obj: o, interacao: null };
      }
      // Se bateu numa parede transparente atravessável, continua procurando sub-peças interativas atrás dela.
      if (!mesh.userData.atravessavelSeAlvo) return fallback;
    }
    return fallback;
  }
  limparHover() {
    for (const [mesh, matAnt] of this._hoverMats) {
      if (mesh.material && mesh.material !== matAnt) mesh.material.dispose?.();
      mesh.material = matAnt;
    }
    this._hoverMats.clear();
    this._hoverAlvo = null;
    this._hoverInfo = null;
    if (this.renderer?.domElement) this.renderer.domElement.style.cursor = 'grab';
    this.aoHover?.(null, null, null);
  }
  definirHover(res, ev) {
    const inter = res?.interacao || null;
    const alvoDest = inter ? (inter.alvoDestaque || res.obj) : null;
    if (alvoDest !== this._hoverAlvo) {
      for (const [mesh, matAnt] of this._hoverMats) {
        if (mesh.material && mesh.material !== matAnt) mesh.material.dispose?.();
        mesh.material = matAnt;
      }
      this._hoverMats.clear();
      this._hoverAlvo = alvoDest;
      if (alvoDest) {
        alvoDest.traverse((o) => {
          if (!o.isMesh || o.userData.rotulo || o.userData.visor || o.userData.ignorarRaio || !o.material) return;
          if (Array.isArray(o.material)) return;
          const orig = o.material;
          if (!orig.emissive) return;
          const cl = orig.clone();
          cl.emissive = new THREE.Color(inter.corDestaque ?? 0x168078);
          cl.emissiveIntensity = Math.max(orig.emissiveIntensity || 0, 0.42);
          this._hoverMats.set(o, orig);
          o.material = cl;
        });
      }
    }
    this._hoverInfo = res;
    if (this.renderer?.domElement) {
      this.renderer.domElement.style.cursor = res ? 'pointer' : 'grab';
    }
    this.aoHover?.(res?.info || null, res?.obj || null, ev);
  }
  _cancelarSegurar() {
    if (this._holdTimer) { clearTimeout(this._holdTimer); this._holdTimer = null; }
    if (this._holdInt) { clearInterval(this._holdInt); this._holdInt = null; }
  }
  ligarEntrada() {
    const el = this.renderer.domElement;
    el.style.cursor = 'grab';
    const ptrs = new Map();
    let arrastou = false, ultimoPinch = 0, ultimoCentro = null;
    el.addEventListener('pointerdown', (e) => {
      try { el.setPointerCapture(e.pointerId); } catch { /* ponteiro sintético */ }
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, button: e.button });
      if (ptrs.size === 1) {
        arrastou = false;
      } else {
        arrastou = true;
        this._cancelarSegurar();
        if (ptrs.size === 2) {
          const [a, b] = [...ptrs.values()];
          ultimoPinch = Math.hypot(a.x - b.x, a.y - b.y);
          ultimoCentro = { x: (a.x + b.x) * 0.5, y: (a.y + b.y) * 0.5 };
        }
      }
      this._holdDisparou = false;
      this._cancelarSegurar();
      if (ptrs.size === 1 && e.button === 0 && this.aoSegurar) {
        const alvo = this.escolherAlvo(e.clientX, e.clientY);
        if (alvo?.interacao?.segurar) {
          this._holdTimer = setTimeout(() => {
            if (arrastou || ptrs.size !== 1) return;
            this._holdDisparou = true;
            this.aoSegurar?.(alvo.info, alvo.obj, { clientX: e.clientX, clientY: e.clientY });
            this._holdInt = setInterval(() => {
              if (arrastou || ptrs.size !== 1) { this._cancelarSegurar(); return; }
              this.aoSegurar?.(alvo.info, alvo.obj, { clientX: e.clientX, clientY: e.clientY });
            }, alvo.interacao.intervaloSegurar || 220);
          }, 300);
        }
      }
    });
    el.addEventListener('pointermove', (e) => {
      const p = ptrs.get(e.pointerId);
      if (!p) {
        if (ptrs.size === 0 && this.aoHover && this.estacao && !this.estacao.explorador?.ativo) {
          const agora = performance.now();
          if (agora - this._ultimoHoverMs >= 28) {
            this._ultimoHoverMs = agora;
            this.definirHover(this.escolherAlvo(e.clientX, e.clientY), e);
          } else if (this._hoverInfo) {
            this.aoHover(this._hoverInfo.info, this._hoverInfo.obj, e);
          }
        }
        return;
      }
      const dx = e.clientX - p.x, dy = e.clientY - p.y;
      p.x = e.clientX; p.y = e.clientY;
      if (Math.abs(e.clientX - p.x0) + Math.abs(e.clientY - p.y0) > 6) {
        arrastou = true;
        this._cancelarSegurar();
        el.style.cursor = 'grabbing';
        if (this._hoverAlvo || this._hoverInfo) this.limparHover();
      }
      if (ptrs.size === 1 && !this._holdDisparou) {
        if (this.estacao?.explorador?.ativo) this.estacao.explorador.olhar(dx,dy);
        else if (e.buttons === 2 || e.shiftKey) this.panar(dx, dy);
        else { this.desejo.orb.theta -= dx * 0.006; this.desejo.orb.phi = Math.min(1.5, Math.max(0.15, this.desejo.orb.phi - dy * 0.005)); }
      } else if (ptrs.size === 2) {
        const [a, b] = [...ptrs.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        const cx = (a.x + b.x) * 0.5, cy = (a.y + b.y) * 0.5;
        if (ultimoPinch && d > 1) this.zoom(ultimoPinch / d);
        if (ultimoCentro && !this.estacao?.explorador?.ativo) {
          this.panar(cx - ultimoCentro.x, cy - ultimoCentro.y);
        }
        ultimoPinch = d;
        ultimoCentro = { x: cx, y: cy };
      }
    });
    const fim = (e) => {
      const p = ptrs.get(e.pointerId);
      const segurou = this._holdDisparou;
      this._cancelarSegurar();
      this._holdDisparou = false;
      ptrs.delete(e.pointerId);
      if (ptrs.size < 2) { ultimoPinch = 0; ultimoCentro = null; }
      if (p && !arrastou && !segurou && e.type === 'pointerup') this.clique(e);
      if (ptrs.size === 0) el.style.cursor = this._hoverInfo ? 'pointer' : 'grab';
    };
    el.addEventListener('pointerup', fim); el.addEventListener('pointercancel', fim);
    el.addEventListener('lostpointercapture',e=>{if(ptrs.has(e.pointerId))fim(e);});
    el.addEventListener('pointerleave', () => { if (ptrs.size === 0) this.limparHover(); });
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('wheel', (e) => { e.preventDefault(); this.zoom(e.deltaY > 0 ? 1.1 : 0.9); }, { passive: false });
    el.addEventListener('keydown', (e) => {
      const k = e.key;
      if (k === 'ArrowLeft') this.desejo.orb.theta += 0.12;
      else if (k === 'ArrowRight') this.desejo.orb.theta -= 0.12;
      else if (k === 'ArrowUp') this.desejo.orb.phi = Math.max(0.15, this.desejo.orb.phi - 0.08);
      else if (k === 'ArrowDown') this.desejo.orb.phi = Math.min(1.5, this.desejo.orb.phi + 0.08);
      else if (k === '+' || k === '=') this.zoom(0.88);
      else if (k === '-' || k === '_') this.zoom(1.12);
      else return;
      e.preventDefault();
    });
  }
  zoom(f) {
    if (this.estacao?.explorador?.ativo) this.estacao.explorador.aproximar(f);
    else this.desejo.orb.raio = Math.min(this.estacao?.raioMaximo ?? 60, Math.max(this.estacao?.raioMinimo ?? .35, this.desejo.orb.raio * f));
  }
  panar(dx, dy) {
    const s = this.orb.raio * 0.0015;
    const dir = new THREE.Vector3(); this.camera.getWorldDirection(dir);
    const dir2 = new THREE.Vector3(-dir.z, 0, dir.x).normalize();
    this.desejo.alvo.addScaledVector(dir2, -dx * s);
    this.desejo.alvo.y += dy * s;
  }
  clique(e) {
    if (!this.estacao || !this.aoClicar) return;
    const alvo = this.escolherAlvo(e.clientX, e.clientY);
    if (alvo) {
      this.aoClicar(alvo.info, alvo.obj, { button: e.button, shiftKey: e.shiftKey, clientX: e.clientX, clientY: e.clientY, pointerType: e.pointerType });
    } else if (this._hoverInfo || this._hoverAlvo) {
      this.limparHover();
    }
  }
  atualizarCamera(dt) {
    if (this.estacao?.explorador?.ativo) return;
    if (this.camera.zoom !== 1 || this.camera.fov !== 45) {
      this.camera.zoom = 1;
      this.camera.fov = 45;
      this.camera.updateProjectionMatrix();
    }
    const k = this.anim.frameFixo != null ? 1 : Math.min(1, dt * 6);
    this.alvo.lerp(this.desejo.alvo, k);
    for (const c of ['raio', 'theta', 'phi']) this.orb[c] += (this.desejo.orb[c] - this.orb[c]) * k;
    const { raio, theta, phi } = this.orb;
    this.camera.position.set(this.alvo.x + raio * Math.sin(phi) * Math.sin(theta), this.alvo.y + raio * Math.cos(phi), this.alvo.z + raio * Math.sin(phi) * Math.cos(theta));
    this.camera.lookAt(this.alvo);
    this.camera.updateMatrixWorld();
  }
  invalidarQuadroMenu() { this._quadroMenuPendente = true; }
  descartarLotesLab(){this._lotesLab?.dispose();this._lotesLab=null;}
  /**
   * No lugar do primeiro desenho de uma estação, pede a compilação de todos os materiais dela e deixa a página viva enquanto isso.
   * O quadro anterior continua na tela. O que está fora da vista também entra, para não travar quando a câmera virar.
   */
  aquecer(camera) {
    const vez = this._vezAquecer, valendo = () => vez === this._vezAquecer && !this.renderer.getContext().isContextLost();
    const { renderer, cena } = this;
    // Os lotes do laboratório só nasceriam quando ele entrasse na vista, com shaders próprios.
    const est = this.estacao, raiz = est?.raizLab ?? (est?.lab3d || est?.campo ? est.grupo : null);
    if (raiz && !this._lotesLab && this.podeAgrupar(est)) this._lotesLab = criarLotesLab(raiz, est.cacheRenderLab?.detalhe);
    const { agora, depois } = separarPorVista(cena, camera), pedidas = new Map();
    for (const lote of this._lotesLab?.lotes ?? []) if (!agora.includes(lote) && !depois.includes(lote)) depois.push(lote);
    const naVista = pedirCompilacao(renderer, cena, camera, agora, pedidas), resto = pedirCompilacao(renderer, cena, camera, depois, pedidas);
    this._aquecendo = (async () => {
      try {
        const todos = new Set([...naVista, ...resto]), total = todos.size;
        await esperarProgramas(naVista, { continuar: valendo, aoProgredir: () => this.aoAquecer?.(1 - [...todos].filter(p => !p.isReady()).length / Math.max(1, total)) });
        await enviarTexturas(renderer, agora, { continuar: valendo });
        // Enquanto os últimos shaders compilam, a página está livre: vai uma parte das outras texturas.
        const fim = performance.now() + 300;
        await Promise.all([
          esperarProgramas(resto, { continuar: valendo, limite: 8000, aoProgredir: () => this.aoAquecer?.(1 - resto.size / Math.max(1, total)) }),
          enviarTexturas(renderer, depois, { continuar: () => valendo() && (resto.size > 0 || performance.now() < fim) }),
        ]);
      } catch (erro) { console.error(erro); }
      if (!valendo()) return;
      this._aquecendo = this._molde = null;
      this._texturasResto = [...texturasPendentes(renderer, depois)];
    })();
  }
  /**
   * Texturas do que ainda não apareceu: um pouco por quadro, em vez de tudo na primeira vista de cada sala.
   * O limite é em pixels porque o custo está na placa de vídeo, onde o relógio do JavaScript não o vê.
   */
  enviarResto(pixels = 80000) {
    const fila = this._texturasResto;
    this._saldoTexturas = (this._saldoTexturas ?? 0) + pixels;
    while (fila.length && this._saldoTexturas > 0) {
      const t = fila.pop();
      this._saldoTexturas -= t.image.width * t.image.height;
      this.renderer.initTexture(t);
    }
    if (!fila.length) this._texturasResto = this._saldoTexturas = null;
  }
  /**
   * O campus leva segundos para ser montado, e as luzes dele já são conhecidas. Numa cena de rascunho com as mesmas luzes,
   * cada parte pronta manda compilar os seus materiais: a placa trabalha enquanto o resto é montado.
   */
  anteciparCampus() {
    definirAcabamentoLeve(this.qualidade !== 'alta'); // os materiais já nascem na versão do campus
    this._molde = null;
    if (this.qualidade === 'alta' || !compilaEmParalelo(this.renderer)) return; // na alta, as luzes variam com o lugar
    const cena = new THREE.Scene();
    cena.environment = this.cena.environment;
    montarLuzesDeProximidade(cena);
    cena.children[0].visible = true;
    montarLuzes(cena, 'vinicola', desempenhoEfetivo(this.qualidade, this.desempenho, { jogo: true }).sombras !== 'off');
    this._molde = { cena, pedidas: new Map() };
  }
  adiantar(raiz) {
    if (!this._molde) return;
    pedirCompilacao(this.renderer, this._molde.cena, this.camera, pecasMontadas(raiz), this._molde.pedidas);
  }
  /** O desenho em lotes vale para o laboratório e o campo, fora da qualidade alta. */
  podeAgrupar(est) {
    return (this.qualidade!=='alta'||est.campo) && !this._pip3d && this.anim.frameFixo==null && !this.editorCena && this.renderer.extensions.has('WEBGL_multi_draw');
  }
  /**
   * Com a tela de carregamento ainda na frente, desenha uma vez o que está às costas da pessoa. O driver de vídeo só termina de preparar
   * um shader e de receber uma malha quando os usa: sem isto, a primeira virada de câmera dava uma travada.
   */
  async ensaiarVoltas(lados = 2) {
    const { orb } = this.desejo, vez = this._vezAquecer;
    for (let k = 1; k < lados && vez === this._vezAquecer && !document.hidden; k++) {
      const { theta } = orb;
      orb.theta = theta + k * Math.PI * 2 / lados;
      try { this.quadro(0); } finally { orb.theta = theta; }
      await new Promise(ok => setTimeout(ok, 0));
    }
  }
  /** Espera a estação atual poder ser mostrada. Com a aba oculta não há quadro para esperar. */
  async pronto() {
    while ((this._porAquecer || this._aquecendo) && this.rodando && this.anim.frameFixo == null) {
      if (this._aquecendo) await this._aquecendo;
      else await new Promise(ok => setTimeout(ok, 16));
    }
  }
  renderizar(camera = this.camera) {
    const direto = () => {
      if (this._quadroVivo && this._porAquecer && camera === this.camera) {
        this._porAquecer = false;
        if (compilaEmParalelo(this.renderer)) { this.aquecer(camera); return; }
      }
      this.renderer.render(this.cena,camera);
    };
    const est=this.estacao, raiz=est?.raizLab??(est?.lab3d||est?.campo?est.grupo:null);
    // Plantas são refeitas quando o tempo avança: confere de vez em quando se os lotes ainda valem.
    if(est?.campo&&this._lotesLab&&this.anim.t>(this._reverLotes??0)){
      this._reverLotes=this.anim.t+1.5;
      let n=0;est.grupo.traverse(o=>{if(o.isMesh&&!o.isBatchedMesh&&!o.userData.sinal)n++;});
      if(this._lotesLab.malhas!==undefined&&this._lotesLab.malhas!==n)this.descartarLotesLab();
      if(this._lotesLab)this._lotesLab.malhas=n;
    }
    const usarLotes = raiz && camera===this.camera && (est.atualizarLab?.()??true) && this.podeAgrupar(est);
    const desenhar = usarLotes ? () => {
      if(this._lotesLab?.raiz!==raiz){this.descartarLotesLab();this._lotesLab=criarLotesLab(raiz,est.cacheRenderLab?.detalhe);}
      this._lotesLab.desenhar(camera,direto);
    } : direto;
    const render = this.estacao?.mercado && camera===this.camera && this.qualidade!=='alta'
      ? () => this.luzesLocais.usar(this.estacao.grupo,camera,this.anim.t,desenhar) : desenhar;
    if (this.estacao?.renderizarVisiveis) this.estacao.renderizarVisiveis(render,camera);
    else render();
  }
  /** Tela de abertura: enquanto existir, ela é desenhada no lugar da estação e o processo fica parado. */
  definirAbertura(cena) {
    if (this.abertura === cena) return;
    this.abertura = cena ?? null;
    this.limparHover();
    this.redefinirMedicao();
    this.invalidarQuadroMenu();
  }
  quadro(dtReal) {
    const a = this.anim;
    if (this._aquecendo && a.frameFixo == null && !this.abertura) return;
    if (this.abertura && a.frameFixo == null) {
      if (this.coberto) return; // a tela de carregamento tapa tudo
      this.abertura.quadro(this.renderer, dtReal, this.container.clientWidth || 800, this.container.clientHeight || 600);
      return;
    }
    const menuAberto = this.pausaPorMenu?.();
    if (menuAberto && !this._menuPausado) {
      this.estacao?.explorador?.limparMovimento?.();
      this._cancelarSegurar();
      this.invalidarQuadroMenu();
    }
    this._menuPausado = menuAberto;
    if (this.editorCena || this.pausaCena || menuAberto) {
      a.dt = 0;
      if (this.editorCena) this.editorCena.enquadrar(this.camera);
      else this.aoQuadro?.(a);
      if (menuAberto && this._texturasResto) this.enviarResto(240000); // com o menu aberto a cena está parada: sobra tempo
      if (this.editorCena || this.pausaCena || this._quadroMenuPendente) {
        this._quadroMenuPendente = false;
        this.renderizar();
      }
      return;
    }
    if (a.frameFixo == null) { a.dt = Math.min(0.1, dtReal); a.t += a.dt; }
    RELOGIO.value = a.t;
    this.estacao?.explorador?.antesQuadro(a);
    this.atualizarCamera(a.dt);
    a.camera = this.camera;
    const visual=this.visualEfetivo();
    a.raioDetalheNPC=this.raioDetalheNPC;
    a.efeitos=visual.efeitos;
    a.qualidade=this.qualidade;
    this._dtQuadroReal=dtReal;
    this.aoQuadro?.(a);
    if (this.pausaCena) { this.renderizar(); return; }
    if (this.estacao) {
      this.estacao.tick?.(a);
      const cacheLab = this.estacao.cacheRenderLab;
      if (cacheLab && (this.estacao.atualizarLab?.() ?? true)) {
        const fixo = a.frameFixo != null;
        const primeiraPessoa = !!this.estacao.explorador?.ativo;
        const detalhe = cacheLab.detalhe;
        detalhe.prepararCamera(this.camera);
        detalhe.atualizar(this.camera, a.t, this.qualidade, this._visivelNaCena, !!this._pip3d, fixo, !!this.estacao.mercado);
        for (const entrada of cacheLab.animacoes) {
          if (!fixo && a.t < entrada.proximo) continue;
          const { obj, intervalo } = entrada;
          if (!this._visivelNaCena(obj.parent) || obj.userData.visor && (!obj.visible || !this._pip3d && !detalhe.frustum.intersectsObject(obj))) {
            entrada.proximo = a.t + .2;
            continue;
          }
          const d2 = this._posRotulo.setFromMatrixPosition(obj.matrixWorld).distanceToSquared(this.camera.position);
          const min = obj.userData.atualizarCameraLab ? 0 : d2 > 64 ? .15 : d2 > 25 ? .067 : 0;
          entrada.proximo = a.t + Math.max(intervalo,min);
          const dt = fixo || entrada.ultimo == null ? a.dt : Math.min(.28, a.t - entrada.ultimo);
          entrada.ultimo = a.t;
          const passo = dt === a.dt ? a : { ...a, dt };
          for (const atualizar of entrada.funcoes) atualizar(passo);
        }
        const mostrar = !primeiraPessoa && this.orb.raio > 2.1;
        if (cacheLab.mostrarTitulos !== mostrar) {
          cacheLab.mostrarTitulos = mostrar;
          for (const rotulo of cacheLab.rotulos) rotulo.visible = mostrar;
        }
        if (fixo || a.t >= cacheLab.proximoRotulo) {
          cacheLab.proximoRotulo = a.t + .12;
          for (const rotulo of cacheLab.rotulosProximos) {
            if (!this._visivelNaCena(rotulo.parent)) continue;
            rotulo.getWorldPosition(this._posRotulo);
            rotulo.visible = this._posRotulo.distanceToSquared(this.camera.position) <= rotulo.userData.distanciaRotulo ** 2;
          }
        }
      } else if (!this.estacao.explorador?.ativo) atualizarArvore(this.estacao.grupo, a);
      this.estacao.posTick?.(a);
    }
    if (this._objGuia && (a.frameFixo != null || a.t >= (this._proximaMarcaGuia ?? 0))) {
      this._proximaMarcaGuia = a.t + .16;
      this.atualizarMarcaGuia();
    }
    this.sinal.quadro(a.t, this.camera);
    if(this._escalaPendente!=null){
      if(a.frameFixo==null&&visual.adaptavel)this.aplicarResolucao(this._escalaPendente);
      this._escalaPendente=null;
    }
    // A sombra do campus inteiro é um segundo passe. No perfil leve ela
    // acompanha o sol sem redesenhar a mesma área quase a cada quadro.
    const intervaloSombra = this.estacao?.campo ? 2.5 : this.estacao?.mercado ? .24 : this.qualidade==='baixa' ? .2 : .05;
    if(visual.sombras==='leve'&&(a.frameFixo!=null||a.t-this._ultimoSombra>=intervaloSombra)){
      this.renderer.shadowMap.needsUpdate=true;
      this._ultimoSombra=a.t;
    }
    const medir=performance.now();
    this._quadroVivo=a.frameFixo==null;
    try { this.renderizar(); } finally { this._quadroVivo=false; }
    if(this._aquecendo)return;
    if(this._texturasResto)this.enviarResto();
    this.medirRender(performance.now()-medir,visual);
    this._renderPip3D();
  }
  _renderPip3D() {
    const pip = this._pip3d;
    if (!pip?.alvoObj || !this.renderer) return;
    // Verifica se o alvo 3D ainda pertence à cena ativa
    let cur = pip.alvoObj, naCena = false;
    while (cur) { if (cur === this.cena) { naCena = true; break; } cur = cur.parent; }
    if (!naCena) { this._pip3d = null; return; }
    const rect = pip.getRect?.();
    const W = this.container.clientWidth || 800, H = this.container.clientHeight || 600;
    if (!rect || rect.vw < 12 || rect.vh < 12) return;

    const { pos, quat, scl, off } = this._pipV;
    pip.alvoObj.matrixWorld.decompose(pos, quat, scl);
    const ws = Math.max(0.05, (scl.x + scl.y + scl.z) / 3);
    const ang = pip.getAngulo?.() || {};
    const theta = ang.theta ?? 0.25;
    const phi = ang.phi ?? 0.56;
    const zoom = Math.max(0.5, ang.zoom ?? 1);
    const dist = (0.095 * ws) / zoom;
    off.set(
      dist * Math.sin(phi) * Math.sin(theta),
      dist * Math.cos(phi),
      dist * Math.sin(phi) * Math.cos(theta),
    ).applyQuaternion(quat);

    this._pipCam.aspect = rect.vw / rect.vh;
    this._pipCam.near = Math.max(0.001, dist * 0.08);
    this._pipCam.far = Math.max(2, dist * 25);
    this._pipCam.position.copy(pos).add(off);
    this._pipCam.up.set(0, 1, 0);
    this._pipCam.lookAt(pos);
    this._pipCam.updateProjectionMatrix();

    const fundo = this.cena.background;
    const atualizarCena = this.cena.matrixWorldAutoUpdate;
    const sombras = this.renderer.shadowMap;
    const sombrasAuto = sombras.autoUpdate, sombrasPendentes = sombras.needsUpdate;
    // A vista principal já atualizou as matrizes e sombras. A macro só muda
    // de câmera/layers; não precisa repetir a preparação da cena inteira.
    try {
      this.cena.background = this._pipFundo;
      this.cena.matrixWorldAutoUpdate = false;
      sombras.autoUpdate = sombras.needsUpdate = false;
      this.renderer.setScissorTest(true);
      this.renderer.setScissor(rect.vx, rect.vy, rect.vw, rect.vh);
      this.renderer.setViewport(rect.vx, rect.vy, rect.vw, rect.vh);
      this.renderizar(this._pipCam);
    } finally {
      this.cena.background = fundo;
      this.cena.matrixWorldAutoUpdate = atualizarCena;
      sombras.autoUpdate = sombrasAuto;
      sombras.needsUpdate = sombrasPendentes;
      this.renderer.setScissorTest(false);
      this.renderer.setViewport(0, 0, W, H);
    }
    pip.onHud?.();
  }
  iniciar() {
    if (this.rodando || document.hidden || this.anim.frameFixo != null) return;
    this.rodando = true;
    let ant=performance.now(),prazo=ant,modo=-1;
    const loop=(agora)=>{
      if(!this.rodando)return;
      const visual=this.visualEfetivo();
      const menu=this.pausaPorMenu?.()&&!this.editorCena;
      const novo=this.abertura?(this.qualidade==='alta'?60:30):menu?20:visual.fps;
      if(novo!==modo){modo=novo;prazo=agora;}
      const gatilho=proximoQuadro(novo,agora,prazo);
      prazo=gatilho.prazo;
      if(gatilho.rodar){this.quadro(Math.max(0,agora-ant)/1000);ant=agora;}
      this.raf=requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }
  parar() { this.rodando = false; cancelAnimationFrame(this.raf); }
  /** controle por quadro: congela o relógio de animação e renderiza exatamente o quadro pedido */
  definirQuadro(frame, fps = 30) {
    this.parar();
    const a = this.anim;
    const tNovo = frame / fps;
    a.dt = a.frameFixo == null ? 1 / fps : Math.max(0, tNovo - a.t);
    a.frameFixo = frame; a.t = tNovo;
    this.aplicarResolucao(this.visualEfetivo().resolucao);
    this.quadro(0);
  }
  liberarQuadro() { this.anim.frameFixo = null; this.iniciar(); }
}
