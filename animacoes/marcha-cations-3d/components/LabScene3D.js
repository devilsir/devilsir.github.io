import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { CATION_MARCH_STAGES, FLAME_TEST_ELEMENTS, FIRST_DROP_IMPACT_PROGRESS, GROUP5_TUBE_END_PROGRESS, getCueIndexForProgress, getFlameTestChoreography, getGroup5FlameTimelineState, getSceneLightingMood, getStageById, } from '../chemistry/marchaData.js';
import { POEM_REAGENT_SPECS, } from '../chemistry/poemaData.js';
import { getDatasheetForFreeStage, getDatasheetForPoemReagent, } from '../chemistry/reagentSpecs.js';
import { createExodoCapSealTexture, createPerforatedRackDeckGeometry, createSupplierBottleLabelTexture, } from './reagentBottleTextures.js';
import { CAMADA, LUZ_DIR, criarAmbiente, criarBancada, criarMadeira, criarPainel, criarParede, criarRuido3D } from './cena/estudio.js';
import { criarCobalto, criarComuns, criarTubos, criarVidroAmbar, criarVidroFino, ligarCamera } from './cena/vidro.js';
import { criarBolhas, criarChama, criarFaiscas, criarFlocos, criarManchas, criarVapor } from './cena/efeitos.js';
import { Filme } from './cena/filme.js';
import { criarLente } from './cena/lente.js';
import { labAudio } from '../utils/audioNarrator.js';
// Pre-allocated math helpers at module scope (Zero GC in render loop)
const _dummyObj = new THREE.Object3D();
const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _vec3C = new THREE.Vector3();
const _colorA = new THREE.Color();
const _colorB = new THREE.Color();
const _colorC = new THREE.Color();
const TUBE_X_POSITIONS = [-3.6, -1.8, 0.0, 1.8, 3.6];
const BOTTLE_Z = -1.78;
const SHELF_TOP_Y = 3.48; // Elevated iron mini-shelf cleanly above test tube rims (y=3.32)
const BUNSEN_X = 6.55; // Spaced generously to the right of the test tube rack
/** Cor da emissão na chama, em luz linear (a tela só recebe depois da revelação). */
const EMISSAO = {
    Na: [1.0, 0.56, 0.02], K: [0.30, 0.10, 0.62], Ca: [1.0, 0.23, 0.03], Ba: [0.3, 0.95, 0.08],
    Sr: [1.0, 0.045, 0.075], Cu: [0.03, 0.9, 0.5], Li: [1.0, 0.018, 0.035],
};
/** Como cada precipitado se comporta: quanto floculam os grãos, tamanho do grumo e brilho de cristal. */
const JEITO = [
    { floco: 0.92, escala: 1.0, grao: 0.0, dens: 15, pinta: 0.55, mistura: 0.4 }, // AgCl: coalhado
    { floco: 0.35, escala: 1.5, grao: 0.12, dens: 19, pinta: 0.66, mistura: 0.75 }, // CuS + CdS: pó fino e escuro
    { floco: 1.0, escala: 0.62, grao: 0.0, dens: 13, pinta: 0.5, mistura: 0.42 }, // Fe(OH)3: gelatinoso
    { floco: 0.22, escala: 1.25, grao: 0.35, dens: 13, pinta: 0.55, mistura: 0.7 }, // BaCO3: leitoso e cristalino
    { floco: 0.6, escala: 1.5, grao: 1.0, dens: 8, pinta: 0.55, mistura: 0.7 }, // MgNH4PO4: cristais
];
function createGraduationTexture(groupNum, maxAnisotropy) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');
    ctx.scale(2, 2);
    ctx.strokeStyle = ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
    ctx.lineWidth = 1.8;
    ctx.font = '600 19px "IBM Plex Mono", monospace';
    ctx.fillText(['I', 'II', 'III', 'IV', 'V'][groupNum - 1] || 'I', 107, 72);
    ctx.font = '500 13px "IBM Plex Mono", monospace';
    // a escala acompanha o nível real do líquido: 10 mL na superfície
    const mlMarks = [{ y: 107, label: '15' }, { y: 200, label: '10' }, { y: 293, label: '5' }, { y: 349, label: '2' }];
    for (let ml = 1; ml <= 17; ml++) {
        const y = 386 - ml * 18.6;
        const m = mlMarks.find((k) => Number(k.label) === ml);
        ctx.beginPath();
        ctx.moveTo(107, y);
        ctx.lineTo(m ? 146 : 126, y);
        ctx.stroke();
        if (m) ctx.fillText(`${m.label} mL`, 151, y + 4.5);
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.anisotropy = maxAnisotropy;
    return texture;
}
/** Plaqueta de latão gravada, no lugar do letreiro. */
function createSmallBenchPlaqueTexture(title, subtitle) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 160;
    const ctx = canvas.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 512, 160);
    [[0, '#8d6a35'], [0.35, '#d9b777'], [0.6, '#b08a4c'], [1, '#7d5c2c']].forEach(([p, c]) => g.addColorStop(p, c));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 160);
    ctx.globalAlpha = 0.07;
    for (let i = 0; i < 160; i += 2) {
        ctx.fillStyle = i % 4 ? '#000' : '#fff';
        ctx.fillRect(0, i, 512, 1);
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(40, 24, 6, 0.75)';
    ctx.lineWidth = 3;
    ctx.strokeRect(12, 12, 488, 136);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(255, 236, 190, 0.5)';
    ctx.font = '700 44px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(title, 257, 65.5, 460);
    ctx.fillStyle = '#23150a';
    ctx.fillText(title, 256, 64, 460);
    ctx.font = '600 25px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(subtitle, 256, 114, 460);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}
/** Nome do elemento ao lado da chama: só o texto, com sombra própria. */
function createFlameElementLabelTexture(elementName, symbol, wavelength, colorHex) {
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 200;
    const ctx = canvas.getContext('2d');
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(3, 6, 10, 0.95)';
    ctx.shadowBlur = 14;
    ctx.fillStyle = colorHex;
    ctx.font = '700 80px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(`${elementName} (${symbol})`, 26, 70, 600);
    ctx.fillStyle = '#F4EFE4';
    ctx.font = '600 38px "IBM Plex Mono", monospace';
    ctx.fillText(/^[\d~]/.test(wavelength) ? `λ = ${wavelength}` : wavelength, 28, 146, 590);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}
function createContactShadowTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
    grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.32)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}
/** Junta as peças paradas de mesmo material numa malha só: menos chamadas de desenho. */
class Montador {
    constructor() { this.pecas = new Map(); }
    por(mat, geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
        const g = (geo.index ? geo.toNonIndexed() : geo.clone());
        for (const nome of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(nome)) g.deleteAttribute(nome);
        _dummyObj.position.set(x, y, z);
        _dummyObj.rotation.set(rx, ry, rz);
        _dummyObj.scale.set(1, 1, 1);
        _dummyObj.updateMatrix();
        g.applyMatrix4(_dummyObj.matrix);
        if (!this.pecas.has(mat)) this.pecas.set(mat, []);
        this.pecas.get(mat).push(g);
        return this;
    }
    montar(pai) {
        for (const [mat, lista] of this.pecas) {
            const malha = new THREE.Mesh(mergeGeometries(lista), mat);
            malha.castShadow = malha.receiveShadow = true;
            pai.add(malha);
            lista.forEach((g) => g.dispose());
        }
    }
}
/** Cor da solução → absorção por unidade de caminho (Beer-Lambert), para o diâmetro do tubo mostrar a cor certa. */
function absorcao(cor, forca, destino) {
    const k = (v) => (-Math.log(Math.max(v, 0.012)) / 0.79) * forca;
    return destino.set(k(cor.r), k(cor.g), k(cor.b));
}
function smoothstep01(t) {
    const c = Math.max(0, Math.min(1, t));
    return c * c * (3 - 2 * c);
}
export const LabScene3D = ({ appMode, poemDirectives, activeStageId, progress, isPlaying, playbackSpeed, cameraPreset, molecularLensOpen, cobaltFilterEnabled, cobaltFilterOverride, selectedFlameElement, dofEnabled, onSelectStage, onInjectReagentBoost, }) => {
    const canvasMountRef = useRef(null);
    const stateRef = useRef({
        appMode,
        poemDirectives,
        activeStageId,
        progress,
        isPlaying,
        playbackSpeed,
        cameraPreset,
        molecularLensOpen,
        cobaltFilterEnabled,
        cobaltFilterOverride,
        selectedFlameElement,
        dofEnabled,
        onSelectStage,
        onInjectReagentBoost,
        lastStageId: activeStageId,
        lastCameraPreset: cameraPreset,
        lastMolecularOpen: molecularLensOpen,
        lastPoemCueId: poemDirectives?.cue.id ?? '',
        userControllingCamera: false,
        lastDropCycle: -1,
        playedSuctionForStage: '',
    });
    useEffect(() => {
        const prev = stateRef.current;
        const stageChanged = prev.activeStageId !== activeStageId;
        const presetChanged = prev.cameraPreset !== cameraPreset;
        const lensChanged = prev.molecularLensOpen !== molecularLensOpen;
        const modeChanged = prev.appMode !== appMode;
        const poemCueId = poemDirectives?.cue.id ?? '';
        const poemCueChanged = prev.lastPoemCueId !== poemCueId;
        prev.appMode = appMode;
        prev.poemDirectives = poemDirectives;
        prev.activeStageId = activeStageId;
        prev.progress = progress;
        prev.isPlaying = isPlaying;
        prev.playbackSpeed = playbackSpeed;
        prev.cameraPreset = cameraPreset;
        prev.molecularLensOpen = molecularLensOpen;
        prev.cobaltFilterEnabled = cobaltFilterEnabled;
        prev.cobaltFilterOverride = cobaltFilterOverride;
        prev.selectedFlameElement = selectedFlameElement;
        prev.dofEnabled = dofEnabled;
        prev.onSelectStage = onSelectStage;
        prev.onInjectReagentBoost = onInjectReagentBoost;
        if (stageChanged || presetChanged || lensChanged || modeChanged || poemCueChanged) {
            prev.userControllingCamera = false;
            prev.lastStageId = activeStageId;
            prev.lastCameraPreset = cameraPreset;
            prev.lastMolecularOpen = molecularLensOpen;
            prev.lastPoemCueId = poemCueId;
        }
        if (stageChanged || modeChanged) {
            prev.playedSuctionForStage = '';
        }
    }, [
        appMode,
        poemDirectives,
        activeStageId,
        progress,
        isPlaying,
        playbackSpeed,
        cameraPreset,
        molecularLensOpen,
        cobaltFilterEnabled,
        cobaltFilterOverride,
        selectedFlameElement,
        dofEnabled,
        onSelectStage,
        onInjectReagentBoost,
    ]);
    useEffect(() => {
        const container = canvasMountRef.current;
        if (!container)
            return;
        const isSoftwareGl = (() => {
            const gl = document.createElement('canvas').getContext('webgl2');
            if (!gl)
                return true;
            const ext = gl.getExtension('WEBGL_debug_renderer_info');
            const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
            const gpu = String(gl.getParameter(param));
            gl.getExtension('WEBGL_lose_context')?.loseContext();
            return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
        })();
        const isMobileDevice = (() => {
            if (typeof window === 'undefined')
            return false;
            const coarse = Boolean(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
            const mobileUa = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '');
            return coarse || mobileUa || (navigator.maxTouchPoints > 0 && window.innerWidth <= 1024);
        })();
        const isLowEndMobile = isMobileDevice &&
            ((typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 4) ||
                (typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 4));
        const leve = isSoftwareGl || isLowEndMobile;
        const width = container.clientWidth || window.innerWidth;
        const height = container.clientHeight || window.innerHeight;
        // a imagem é montada em alvos próprios (ver cena/filme.js); a tela só recebe o resultado
        const renderer = new THREE.WebGLRenderer({ antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
        renderer.autoClear = false;
        renderer.setClearColor(0x000000, 1);
        renderer.toneMapping = THREE.NoToneMapping;
        const limitePixels = () => Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 1 : isMobileDevice ? 1.25 : 1.5);
        renderer.setPixelRatio(limitePixels());
        renderer.setSize(width, height);
        renderer.shadowMap.enabled = !leve;
        renderer.shadowMap.type = THREE.PCFShadowMap;
        renderer.shadowMap.autoUpdate = false;
        renderer.domElement.style.touchAction = 'none';
        renderer.domElement.style.opacity = '0';
        renderer.domElement.style.transition = 'opacity 0.9s ease';
        container.innerHTML = '';
        container.appendChild(renderer.domElement);
        const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
        const filme = new Filme(renderer, { reflexo: !leve, foco: !leve && !isMobileDevice, brilho: !isSoftwareGl, escala: leve ? 1 : Math.min(1.2, 1.8 / limitePixels()) });
        const ambiente = criarAmbiente(renderer, leve ? 128 : 256);
        const ruido = criarRuido3D();
        const comuns = criarComuns(ambiente, ruido);
        comuns.tFundo.value = filme.fundo.texture;
        comuns.uPainel.value.set(0, 0.6, BOTTLE_Z - 0.66, 4.9);
        const scene = new THREE.Scene();
        scene.environment = ambiente.filtrado;
        // Camera & OrbitControls
        const camera = new THREE.PerspectiveCamera(42, width / height, 0.3, 60);
        camera.position.set(0.78, 4.15, 13.7);
        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = !isSoftwareGl;
        controls.dampingFactor = 0.06;
        controls.maxPolarAngle = Math.PI * 0.49;
        controls.minDistance = 2.2;
        controls.maxDistance = 20;
        controls.target.set(0.78, 2.58, -0.45);
        const onControlStart = () => {
            stateRef.current.userControllingCamera = true;
        };
        controls.addEventListener('start', onControlStart);
        // =========================================================================
        // LUZ: principal com sombra, recorte atrás, facho que segue a cena e o clarão da chama.
        // O preenchimento vem do mapa de ambiente (janela, difusor e luminária do estúdio).
        // =========================================================================
        const keyLight = new THREE.DirectionalLight(0xfff0d1, 2.4);
        keyLight.position.copy(LUZ_DIR).multiplyScalar(16);
        keyLight.castShadow = !leve;
        keyLight.shadow.mapSize.setScalar(isMobileDevice ? 512 : 1024);
        Object.assign(keyLight.shadow.camera, { left: -8.5, right: 9.5, top: 8, bottom: -5.5, near: 4, far: 28 });
        keyLight.shadow.bias = -0.0006;
        keyLight.shadow.normalBias = 0.025;
        keyLight.shadow.radius = 3;
        const rimLight = new THREE.DirectionalLight(0xfef3c7, 1.48);
        rimLight.position.set(-3, 6.5, -7.5);
        const stropheSpotTarget = new THREE.Object3D();
        stropheSpotTarget.position.set(TUBE_X_POSITIONS[0], 4.2, BOTTLE_Z);
        const stropheSpotLight = new THREE.SpotLight(0xfef3c7, 60, 24, Math.PI / 6.2, 0.85, 1.4);
        stropheSpotLight.position.set(0, 9.8, 3.6);
        stropheSpotLight.target = stropheSpotTarget;
        const flameLight = new THREE.PointLight(0xf59e0b, 1.6, 12, 1.8);
        flameLight.position.set(BUNSEN_X, 3.1, 0.25);
        [keyLight, rimLight, stropheSpotLight, flameLight].forEach((l) => {
            l.layers.enableAll();
            scene.add(l);
        });
        scene.add(stropheSpotTarget);
        // =========================================================================
        // PALCO: parede, bancada polida, manchas de luz e sombras de contato
        // =========================================================================
        const parede = criarParede(ruido);
        scene.add(parede);
        const bancada = criarBancada(ruido);
        scene.add(bancada.malha);
        const manchas = criarManchas(TUBE_X_POSITIONS);
        scene.add(manchas.bancada, manchas.base);
        const shadowTex = createContactShadowTexture();
        const contactShadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
        const sombraDeContato = (w, h, x, z, pai = scene, y = 0.004) => {
            const s = new THREE.Mesh(new THREE.PlaneGeometry(w, h), contactShadowMat);
            s.rotation.x = -Math.PI / 2;
            s.position.set(x, y, z);
            s.layers.set(CAMADA.OPACO_SEM_REFLEXO);
            pai.add(s);
        };
        sombraDeContato(11.8, 3.5, 0, 0);
        sombraDeContato(11.6, 2.6, 0, BOTTLE_Z);
        sombraDeContato(2.5, 2.5, BUNSEN_X, 0);
        // =========================================================================
        // MATERIAIS
        // =========================================================================
        const latao = new THREE.MeshStandardMaterial({ color: 0xd9ab5c, metalness: 1, roughness: 0.24 });
        const aco = new THREE.MeshStandardMaterial({ color: 0xc9ccce, metalness: 1, roughness: 0.29 });
        const ferro = new THREE.MeshStandardMaterial({ color: 0x1b1d1e, metalness: 0.75, roughness: 0.46 });
        const borracha = new THREE.MeshStandardMaterial({ color: 0x0c0d0e, roughness: 0.8, metalness: 0 });
        const ceramica = new THREE.MeshStandardMaterial({ color: 0x16191a, roughness: 0.28, metalness: 0 });
        const madeira = criarMadeira(ruido);
        const vidroFino = criarVidroFino(comuns);
        const vidroAmbar = criarVidroAmbar(comuns);
        const plasticoBranco = new THREE.MeshStandardMaterial({ color: 0xdfe3e2, roughness: 0.42, metalness: 0 });
        const plasticoPreto = new THREE.MeshStandardMaterial({ color: 0x17181a, roughness: 0.42, metalness: 0 });
        const cil = (a, b, h, n = 24) => new THREE.CylinderGeometry(a, b, h, n);
        const caixa = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 3, r);
        const vidrar = (malha, ordem) => {
            malha.layers.set(CAMADA.VIDRO);
            malha.renderOrder = ordem;
            return malha;
        };
        // =========================================================================
        // 1. ESTANTE DE FERRO DOS REAGENTES
        // =========================================================================
        const fixo = new Montador();
        fixo.por(ferro, caixa(10.5, 0.14, 1.68, 0.035), 0, SHELF_TOP_Y - 0.07, BOTTLE_Z);
        fixo.por(latao, caixa(10.52, 0.03, 0.03, 0.01), 0, SHELF_TOP_Y - 0.035, BOTTLE_Z + 0.84);
        [-4.95, 4.95].forEach((lx) => {
            [-0.66, 0.66].forEach((lzOff) => {
                const lz = BOTTLE_Z + lzOff;
                fixo.por(ferro, cil(0.062, 0.07, SHELF_TOP_Y - 0.1, 20), lx, (SHELF_TOP_Y - 0.1) / 2 + 0.04, lz);
                fixo.por(ferro, cil(0.13, 0.18, 0.08), lx, 0.04, lz);
                fixo.por(latao, cil(0.09, 0.09, 0.07), lx, SHELF_TOP_Y - 0.18, lz);
            });
            fixo.por(ferro, caixa(0.05, 0.05, 1.34), lx, 1.75, BOTTLE_Z);
            fixo.por(ferro, caixa(0.05, 0.05, 1.34), lx, 0.45, BOTTLE_Z);
            fixo.por(latao, cil(0.02, 0.02, 1.48, 12), lx, SHELF_TOP_Y + 0.28, BOTTLE_Z, Math.PI / 2);
            [-0.72, 0.72].forEach((pz) => {
                fixo.por(latao, cil(0.024, 0.024, 0.3, 12), lx, SHELF_TOP_Y + 0.15, BOTTLE_Z + pz);
                fixo.por(latao, new THREE.SphereGeometry(0.042, 16, 12), lx, SHELF_TOP_Y + 0.31, BOTTLE_Z + pz);
            });
        });
        [0.48, 3.22].forEach((by) => fixo.por(ferro, caixa(9.9, 0.06, 0.06), 0, by, BOTTLE_Z - 0.66));
        const painel = criarPainel(9.8, 2.68);
        painel.position.set(0, 1.85, BOTTLE_Z - 0.66);
        scene.add(painel);
        fixo.por(latao, cil(0.02, 0.02, 9.9, 12), 0, SHELF_TOP_Y + 0.28, BOTTLE_Z - 0.76, 0, 0, Math.PI / 2);
        fixo.por(latao, cil(0.016, 0.016, 9.9, 12), 0, SHELF_TOP_Y + 0.12, BOTTLE_Z + 0.76, 0, 0, Math.PI / 2);
        // Exact 1000 mL Êxodo Científica Tall Conical Winchester Amber Glass Bottle LatheGeometry (matching image_587a7661.png!)
        const exodoHeelCurve = new THREE.SplineCurve([
            new THREE.Vector2(0.48, 0.0),
            new THREE.Vector2(0.555, 0.04),
            new THREE.Vector2(0.580, 0.14),
        ]);
        // Smooth rounded shoulder bend transitioning cleanly into the signature straight ~48° conical Winchester neck slope!
        const exodoShoulderBend = new THREE.SplineCurve([
            new THREE.Vector2(0.580, 1.56),
            new THREE.Vector2(0.576, 1.66),
            new THREE.Vector2(0.556, 1.75),
            new THREE.Vector2(0.520, 1.82),
        ]);
        const exodoConicalNeck = new THREE.SplineCurve([
            new THREE.Vector2(0.520, 1.82),
            new THREE.Vector2(0.415, 1.96),
            new THREE.Vector2(0.310, 2.10),
            new THREE.Vector2(0.232, 2.21),
            new THREE.Vector2(0.218, 2.27),
        ]);
        const exodoBottlePoints = [
            new THREE.Vector2(0.0, 0.0),
            ...exodoHeelCurve.getPoints(10),
            new THREE.Vector2(0.580, 0.88),
            ...exodoShoulderBend.getPoints(14),
            ...exodoConicalNeck.getPoints(16),
            new THREE.Vector2(0.218, 2.44),
            new THREE.Vector2(0.236, 2.47), // Smooth rolled pouring rim (visible when cap opens)
            new THREE.Vector2(0.222, 2.495),
            new THREE.Vector2(0.192, 2.475),
        ];
        const exodoBottleGeo = new THREE.LatheGeometry(exodoBottlePoints, 48);
        exodoBottleGeo.computeVertexNormals();
        // Authentic Wide-Mouth Cylindrical HDPE Plastic Jar/Bottle LatheGeometry (Dinâmica Química Contemporânea style, ZERO graduations!)
        const dinamicaHdpePoints = [
            new THREE.Vector2(0.0, 0.0),
            new THREE.Vector2(0.56, 0.0),
            new THREE.Vector2(0.63, 0.05),
            new THREE.Vector2(0.648, 0.14), // Molded rounded HDPE base
            new THREE.Vector2(0.648, 1.72), // Tall sturdy cylindrical HDPE barrel
            new THREE.Vector2(0.635, 1.84), // Softly domed shoulder curve (matches Dinâmica white & black photos)
            new THREE.Vector2(0.575, 1.94),
            new THREE.Vector2(0.475, 2.01),
            new THREE.Vector2(0.422, 2.05), // Wide-mouth HDPE neck base
            new THREE.Vector2(0.422, 2.34),
            new THREE.Vector2(0.435, 2.38),
        ];
        const dinamicaHdpeGeo = new THREE.LatheGeometry(dinamicaHdpePoints, 42);
        dinamicaHdpeGeo.computeVertexNormals();
        // Êxodo tall 2-tier white-and-navy tamper-evident shrink-seal cap (LatheGeometry with horizontal cap/skirt waist groove!)
        const exodoCapSealTex = createExodoCapSealTexture(maxAnisotropy);
        const exodoCapSideMat = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            map: exodoCapSealTex,
            emissive: new THREE.Color(0xffffff),
            emissiveMap: exodoCapSealTex,
            emissiveIntensity: 0.16,
            roughness: 0.30,
            metalness: 0.02,
        });
        const exodoCapTopMat = new THREE.MeshStandardMaterial({
            color: 0xf8fafc,
            emissive: new THREE.Color(0xffffff),
            emissiveIntensity: 0.12,
            roughness: 0.32,
            metalness: 0.02,
        });
        // Centered around y=0 in capGroup (capGroup.y = 2.48 -> spans y=2.24..2.72 cleanly over conical neck!)
        const exodoCapProfile = [
            new THREE.Vector2(0.236, -0.24), // Bottom shrink-seal skirt edge hugging glass neck
            new THREE.Vector2(0.244, -0.20),
            new THREE.Vector2(0.244, -0.04),
            new THREE.Vector2(0.233, 0.00), // Signature subtle horizontal shrink-film waist groove!
            new THREE.Vector2(0.248, 0.04), // Upper screw-cap section
            new THREE.Vector2(0.248, 0.21),
            new THREE.Vector2(0.238, 0.235),
            new THREE.Vector2(0.222, 0.242),
        ];
        const exodoCapGeo = new THREE.LatheGeometry(exodoCapProfile, 40);
        exodoCapGeo.computeVertexNormals();
        const exodoCapTopGeo = new THREE.CircleGeometry(0.226, 36);
        const dinamicaCapGeo = new THREE.CylinderGeometry(0.435, 0.448, 0.42, 32);
        const dinamicaCapTopRimGeo = new THREE.TorusGeometry(0.425, 0.024, 10, 32);
        const dinamicaCapFlangeGeo = new THREE.CylinderGeometry(0.495, 0.505, 0.075, 32);
        const dinamicaCapRibGeo = new THREE.BoxGeometry(0.046, 0.34, 0.042);
        // Full 360-degree wrap-around paper labels (u=0.25 -> front center +Z, u=0.75 -> back datasheet -Z!)
        // Exact vertical span y=0.44..1.40 (height 0.96, radius 0.586) matching image_587a7661.png!
        const exodoLabelWrapGeo = new THREE.CylinderGeometry(0.586, 0.586, 0.96, 48, 1, true, -Math.PI / 2, Math.PI * 2);
        const dinamicaLabelWrapGeo = new THREE.CylinderGeometry(0.654, 0.654, 1.14, 48, 1, true, -Math.PI / 2, Math.PI * 2);
        const bottleRigs = [];
        const interactableProxies = [];
        // Os rótulos dos 10 reagentes do poema nascem quando são pedidos (e adiantados nas folgas).
        const poemBottleLabelTextures = {};
        const rotuloDoPoema = (rId) => (poemBottleLabelTextures[rId] ??= createSupplierBottleLabelTexture(getDatasheetForPoemReagent(rId), maxAnisotropy));
        const DEFAULT_POEM_SLOT_BOTTLES = ['HCl', 'H2S', 'NH4_2S', 'NH4_2CO3', 'H2PtCl6'];
        CATION_MARCH_STAGES.forEach((stage, idx) => {
            const bx = TUBE_X_POSITIONS[idx];
            const freeSheet = getDatasheetForFreeStage(idx);
            const variant = freeSheet.vesselVariant;
            const isExodoGlass = variant === 'exodo-amber-glass';
            const isWhiteHdpe = variant === 'dinamica-hdpe-white';
            const bGroup = new THREE.Group();
            bGroup.position.set(bx, SHELF_TOP_Y, BOTTLE_Z);
            scene.add(bGroup);
            const corpo = new THREE.Mesh(isExodoGlass ? exodoBottleGeo : dinamicaHdpeGeo, isExodoGlass ? vidroAmbar : isWhiteHdpe ? plasticoBranco : plasticoPreto);
            corpo.castShadow = true;
            if (isExodoGlass) {
                vidrar(corpo, 1);
                ligarCamera(corpo, comuns, filme.camEspelho);
            }
            else {
                corpo.receiveShadow = true;
            }
            bGroup.add(corpo);
            const labelTex = createSupplierBottleLabelTexture(freeSheet, maxAnisotropy);
            const labelMat = new THREE.MeshStandardMaterial({ color: 0xc9c7c0, map: labelTex, roughness: 0.7, metalness: 0 });
            const labelMesh = new THREE.Mesh(isExodoGlass ? exodoLabelWrapGeo : dinamicaLabelWrapGeo, labelMat);
            labelMesh.position.y = isExodoGlass ? 0.92 : 1.04;
            labelMesh.receiveShadow = true;
            bGroup.add(labelMesh);
            // Authentic Cap Group: Tall 2-Tier Molded White/Navy Êxodo Tamper-Seal Cap (renderOrder=9) OR Dinâmica Cap
            const capGroup = new THREE.Group();
            capGroup.position.set(0, 2.48, 0);
            if (isExodoGlass) {
                const capSleeve = new THREE.Mesh(exodoCapGeo, exodoCapSideMat);
                capSleeve.renderOrder = 9;
                capGroup.add(capSleeve);
                const capTop = new THREE.Mesh(exodoCapTopGeo, exodoCapTopMat);
                capTop.rotation.x = -Math.PI / 2;
                capTop.position.y = 0.242;
                capTop.renderOrder = 9;
                capGroup.add(capTop);
            }
            else {
                const capMat = new THREE.MeshStandardMaterial({
                    color: new THREE.Color(freeSheet.capColorHex),
                    roughness: 0.36,
                    metalness: 0.06,
                });
                const capBody = new THREE.Mesh(dinamicaCapGeo, capMat);
                capGroup.add(capBody);
                const capTopRim = new THREE.Mesh(dinamicaCapTopRimGeo, capMat);
                capTopRim.rotation.x = Math.PI / 2;
                capTopRim.position.y = 0.20;
                capGroup.add(capTopRim);
                // Thick lower tamper-evident flange skirt (signature detail in both Dinâmica photos!)
                const capFlange = new THREE.Mesh(dinamicaCapFlangeGeo, capMat);
                capFlange.position.y = -0.18;
                capGroup.add(capFlange);
                // Wide chunky vertical molded grip ribs
                const ribCount = 14;
                for (let r = 0; r < ribCount; r++) {
                    const ang = (r / ribCount) * Math.PI * 2;
                    const rib = new THREE.Mesh(dinamicaCapRibGeo, capMat);
                    rib.position.set(Math.cos(ang) * 0.442, 0.02, Math.sin(ang) * 0.442);
                    rib.rotation.y = -ang;
                    capGroup.add(rib);
                }
            }
            bGroup.add(capGroup);
            // Click proxy on bottle selects that stage
            const bottleProxy = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 2.75, 12), new THREE.MeshBasicMaterial({ visible: false }));
            bottleProxy.position.y = 1.38;
            bottleProxy.userData = { stageId: stage.id };
            bGroup.add(bottleProxy);
            interactableProxies.push(bottleProxy);
            capGroup.traverse((o) => { o.castShadow = true; });
            bottleRigs.push({ group: bGroup, capGroup, labelMat, defaultLabelTex: labelTex, baseX: bx });
        });
        // =========================================================================
        // 2. SUPORTE DOS TUBOS: nogueira encerada, latão e aço
        // =========================================================================
        fixo.por(madeira, caixa(9.8, 0.22, 2.1, 0.045), 0, 0.16, 0);
        fixo.por(latao, caixa(9.5, 0.018, 0.016, 0.006), 0, 0.16, 1.046);
        [-4.5, 4.5].forEach((fx) => [-0.8, 0.8].forEach((fz) => fixo.por(borracha, cil(0.2, 0.23, 0.08, 20), fx, 0.03, fz)));
        [-4.4, 4.4].forEach((px) => {
            [-0.55, 0.55].forEach((pz) => {
                fixo.por(aco, cil(0.085, 0.085, 2.85), px, 1.65, pz);
                [[0.31, 0.15, 0.08], [1.25, 0.125, 0.07], [1.45, 0.125, 0.07], [2.74, 0.125, 0.07], [2.96, 0.125, 0.07]].forEach(([y, r, h]) => fixo.por(latao, cil(r, r, h), px, y, pz));
                fixo.por(latao, new THREE.SphereGeometry(0.105, 24, 16), px, 3.09, pz);
            });
        });
        fixo.por(madeira, createPerforatedRackDeckGeometry(9.4, 1.6, 0.11, TUBE_X_POSITIONS, 0.485), 0, 1.35, 0);
        fixo.por(madeira, createPerforatedRackDeckGeometry(9.4, 1.6, 0.13, TUBE_X_POSITIONS, 0.485), 0, 2.85, 0);
        const guideRingGeo = new THREE.TorusGeometry(0.487, 0.022, 14, 56);
        const tubeSelectorRings = [];
        TUBE_X_POSITIONS.forEach((tx) => {
            fixo.por(latao, guideRingGeo, tx, 2.932, 0, Math.PI / 2);
            fixo.por(latao, guideRingGeo, tx, 1.422, 0, Math.PI / 2);
            fixo.por(borracha, cil(0.40, 0.46, 0.07, 40), tx, 0.30, 0);
            fixo.por(latao, new THREE.TorusGeometry(0.47, 0.014, 10, 56), tx, 0.275, 0, Math.PI / 2);
            // filete de luz embutido na madeira: marca o tubo em uso
            const selectorRing = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.011, 8, 64), new THREE.MeshBasicMaterial({ color: 0xffc46b }));
            selectorRing.rotation.x = Math.PI / 2;
            selectorRing.position.set(tx, 0.274, 0);
            scene.add(selectorRing);
            tubeSelectorRings.push(selectorRing);
        });
        // =========================================================================
        // 3. CINCO TUBOS DE ENSAIO
        // =========================================================================
        const liqRadius = 0.395;
        const tubos = criarTubos(comuns, TUBE_X_POSITIONS, CATION_MARCH_STAGES.map((s) => createGraduationTexture(s.groupNumber, maxAnisotropy)), leve ? 5 : 8, filme.camEspelho);
        const labioGeo = new THREE.TorusGeometry(0.452, 0.030, 14, 56);
        const tubeRigs = CATION_MARCH_STAGES.map((stage, idx) => {
            const { grupo, u } = tubos[idx];
            scene.add(grupo);
            const labio = vidrar(new THREE.Mesh(labioGeo, vidroFino), 15);
            labio.rotation.x = Math.PI / 2;
            labio.position.y = 2.95;
            grupo.add(labio);
            const hitProxy = new THREE.Mesh(cil(0.55, 0.55, 3.3, 12), new THREE.MeshBasicMaterial({ visible: false }));
            hitProxy.position.y = 1.65;
            hitProxy.userData = { stageId: stage.id };
            grupo.add(hitProxy);
            interactableProxies.push(hitProxy);
            const j = JEITO[idx];
            u.uFloco.value = j.floco;
            u.uEscala.value = j.escala;
            u.uGrao.value = j.grao;
            u.uPinta.value = j.pinta;
            u.uMistura.value = j.mistura;
            return { grupo, u, impacto: -9 };
        });
        // =========================================================================
        // 4. PIPETA GRADUADA COM PERA DE TRÊS VÁLVULAS
        // =========================================================================
        const pipetteGroup = new THREE.Group();
        pipetteGroup.position.set(TUBE_X_POSITIONS[0], 4.2, BOTTLE_Z);
        scene.add(pipetteGroup);
        const pipetaGeo = new THREE.LatheGeometry([[0.020, -0.68], [0.026, -0.60], [0.046, -0.40], [0.084, -0.17], [0.098, -0.05], [0.100, 0.06], [0.100, 1.34]].map(([r, y]) => new THREE.Vector2(r, y)), 28);
        const barrelMesh = vidrar(new THREE.Mesh(pipetaGeo, criarVidroFino(comuns, { corpo: 0.10 })), 19);
        pipetteGroup.add(barrelMesh);
        const pipetteLiquidMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.05, transparent: true, opacity: 0.72, depthWrite: false });
        const uCheio = { value: 0.02 };
        pipetteLiquidMat.onBeforeCompile = (s) => {
            s.uniforms.uCheio = uCheio;
            s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uCheio;').replace('#include <begin_vertex>', `
        float yL = min(position.y, -0.66 + uCheio * 1.75);
        vec3 transformed = vec3(position.xz * (yL < -0.40 ? mix(0.012, 0.036, (yL + 0.66) / 0.26) : mix(0.036, 0.083, smoothstep(-0.42, -0.04, yL))), yL).xzy;`);
        };
        const pipetteLiquidGeo = new THREE.CylinderGeometry(1, 1, 1.9, 24, 24);
        pipetteLiquidGeo.translate(0, 0.29, 0);
        const pipetteLiquidMesh = vidrar(new THREE.Mesh(pipetteLiquidGeo, pipetteLiquidMat), 18);
        pipetteLiquidMesh.frustumCulled = false;
        pipetteGroup.add(pipetteLiquidMesh);
        const pipetteCollar = new THREE.Mesh(cil(0.135, 0.12, 0.14, 28), latao);
        pipetteCollar.position.y = 1.39;
        pipetteGroup.add(pipetteCollar);
        const bulbMat = new THREE.MeshStandardMaterial({ color: 0x8e1212, roughness: 0.38, metalness: 0 });
        const peraGroup = new THREE.Group();
        peraGroup.position.y = 1.92;
        pipetteGroup.add(peraGroup);
        const mainBulbMesh = new THREE.Mesh(new THREE.SphereGeometry(0.32, 40, 28), bulbMat);
        mainBulbMesh.scale.set(0.95, 1.18, 0.95);
        peraGroup.add(mainBulbMesh);
        const valvula = (alt) => new THREE.LatheGeometry([[0, 0], [0.085, 0], [0.066, 0.05], [0.055, alt * 0.35], [0.078, alt * 0.55], [0.086, alt * 0.68], [0.074, alt * 0.82], [0.05, alt * 0.94], [0.05, alt], [0, alt]].map(([r, y]) => new THREE.Vector2(r, y)), 24);
        const valveAMesh = new THREE.Mesh(valvula(0.36), bulbMat);
        valveAMesh.position.y = 0.33;
        const valveSMesh = new THREE.Mesh(valvula(0.30), bulbMat);
        valveSMesh.rotation.z = Math.PI;
        valveSMesh.position.y = -0.33;
        const valveEMesh = new THREE.Mesh(valvula(0.34), bulbMat);
        valveEMesh.rotation.z = -Math.PI * 0.62;
        valveEMesh.position.set(0.10, -0.29, 0);
        peraGroup.add(valveAMesh, valveSMesh, valveEMesh);
        pipetteGroup.traverse((o) => { if (o.layers.mask === 1) o.castShadow = true; });
        const fallingDropMat = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.02, metalness: 0, transparent: true, opacity: 0.82, envMapIntensity: 1.6 });
        const gotaGeo = new THREE.LatheGeometry(Array.from({ length: 19 }, (_, i) => {
            const a = (i / 18) * Math.PI;
            return new THREE.Vector2(Math.max(0, 0.062 * Math.sin(a) * (1 - 0.34 * smoothstep01((i / 18 - 0.45) / 0.55))), -0.062 * Math.cos(a) + (i > 9 ? 0.03 * ((i - 9) / 9) ** 2 : 0));
        }), 20);
        // a gota atravessa a boca do tubo: usa a profundidade da parede da frente para não sumir atrás do vidro
        fallingDropMat.onBeforeCompile = (s) => {
            s.vertexShader = s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvec4 frente = projectionMatrix * vec4(mvPosition.xy, mvPosition.z + 0.46, 1.0);\ngl_Position.z = frente.z / frente.w * gl_Position.w;');
        };
        const fallingDropMesh = vidrar(new THREE.Mesh(gotaGeo, fallingDropMat), 18);
        fallingDropMesh.visible = false;
        scene.add(fallingDropMesh);
        // =========================================================================
        // 5. BICO DE BUNSEN
        // =========================================================================
        const bunsenGroup = new THREE.Group();
        bunsenGroup.position.set(BUNSEN_X, 0, 0);
        scene.add(bunsenGroup);
        const bico = new Montador();
        const perfil = (pts, n = 48) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), n);
        bico.por(ferro, perfil([[0, 0], [0.82, 0], [0.84, 0.03], [0.82, 0.09], [0.70, 0.13], [0.42, 0.17], [0.32, 0.22], [0.30, 0.26], [0, 0.26]]));
        bico.por(latao, perfil([[0.30, 0.24], [0.31, 0.27], [0.27, 0.33], [0.22, 0.37], [0.22, 0.46], [0.25, 0.48], [0.25, 0.54], [0.20, 0.57], [0.155, 0.58]]));
        // anel de ar serrilhado
        bico.por(latao, cil(0.205, 0.205, 0.22, 36), 0, 0.76, 0);
        for (let i = 0; i < 24; i++) {
            const a = (i / 24) * Math.PI * 2;
            bico.por(latao, caixa(0.018, 0.2, 0.018, 0.006), Math.cos(a) * 0.207, 0.76, Math.sin(a) * 0.207, 0, -a, 0);
        }
        [0.35, 2.4, 4.5].forEach((a) => bico.por(borracha, cil(0.055, 0.055, 0.03, 20), Math.cos(a) * 0.205, 0.95, Math.sin(a) * 0.205, 0, Math.PI / 2 - a, 0));
        bico.por(aco, cil(0.148, 0.155, 1.55, 36), 0, 1.33, 0);
        bico.por(latao, perfil([[0.150, 2.03], [0.185, 2.05], [0.190, 2.12], [0.178, 2.17], [0.150, 2.175], [0.140, 2.12]]));
        bico.por(latao, cil(0.05, 0.05, 0.42, 18), 0.38, 0.42, 0, 0, 0, Math.PI / 2);
        [0.50, 0.55, 0.60].forEach((x) => bico.por(latao, cil(0.062, 0.052, 0.035, 18), x, 0.42, 0, 0, 0, Math.PI / 2));
        const mangueira = new THREE.CatmullRomCurve3([[0.52, 0.42, 0], [0.85, 0.40, -0.04], [1.25, 0.16, -0.4], [1.75, 0.075, -1.4], [1.6, 0.075, -2.9], [2.6, 0.075, -4.6], [4.2, 0.075, -5.4]].map((p) => new THREE.Vector3(...p)));
        bico.por(new THREE.MeshStandardMaterial({ color: 0x6b2413, roughness: 0.62, metalness: 0 }), new THREE.TubeGeometry(mangueira, 90, 0.072, 14));
        bico.montar(bunsenGroup);
        const chama = criarChama(comuns);
        chama.malha.position.y = 2.17;
        bunsenGroup.add(chama.malha);
        const flameLabelTextures = {};
        FLAME_TEST_ELEMENTS.forEach((el) => {
            flameLabelTextures[el.id] = createFlameElementLabelTexture(el.elementName, el.id === 'Na' || el.id === 'K' ? el.id : el.symbol, el.wavelength, el.colorHex);
        });
        const flameKCobaltLabelTex = createFlameElementLabelTexture('POTÁSSIO', 'K', '~404 nm · filtro de cobalto', '#C9A2FF');
        const flameAmmoniumLabelTex = createFlameElementLabelTexture('AMÔNIO', 'NH₄⁺', 'Sem emissão · chama azul', '#8FC0FF');
        const flameLabelSpriteMat = new THREE.SpriteMaterial({ map: flameLabelTextures.Na, transparent: true, opacity: 0, alphaTest: 0.02 });
        const flameLabelSprite = new THREE.Sprite(flameLabelSpriteMat);
        flameLabelSprite.position.set(2.32, 3.66, 0);
        flameLabelSprite.scale.set(3.0, 0.9375, 1);
        flameLabelSprite.visible = false;
        flameLabelSprite.renderOrder = 30;
        flameLabelSprite.layers.set(CAMADA.VIDRO_SEM_REFLEXO);
        bunsenGroup.add(flameLabelSprite);
        const SPARK_COUNT = 24;
        const faiscas = criarFaiscas(SPARK_COUNT);
        bunsenGroup.add(faiscas);
        const sparkSeeds = Array.from({ length: SPARK_COUNT }, (_, i) => ({
            angle: (i * 2.17) % (Math.PI * 2),
            radius: 0.02 + ((i * 19) % 24) / 160,
            speed: 0.55 + ((i * 23) % 70) / 100,
            phase: (i * 0.31) % 1.0,
            scale: 0.5 + ((i * 13) % 85) / 100,
        }));
        // =========================================================================
        // 5B. VIDRO DE RELÓGIO COM OS SAIS
        // =========================================================================
        const watchGlassGroup = new THREE.Group();
        watchGlassGroup.position.set(-1.12, 0.0, 1.12);
        bunsenGroup.add(watchGlassGroup);
        sombraDeContato(1.7, 1.7, 0, 0, watchGlassGroup);
        const relogio = new Montador();
        relogio.por(ceramica, perfil([[0, 0], [0.50, 0], [0.53, 0.03], [0.50, 0.08], [0.40, 0.16], [0.36, 0.40], [0.40, 0.62], [0.47, 0.69], [0.47, 0.725], [0.40, 0.735], [0, 0.735]]));
        relogio.por(latao, new THREE.TorusGeometry(0.47, 0.012, 10, 56), 0, 0.71, 0, Math.PI / 2);
        relogio.montar(watchGlassGroup);
        const watchDishMesh = vidrar(new THREE.Mesh(perfil(Array.from({ length: 15 }, (_, i) => [(i / 14) * 0.60, 0.745 + (i / 14) ** 2 * 0.15])), criarVidroFino(comuns, { dupla: true, corpo: 0.10 })), 15);
        const watchRim = vidrar(new THREE.Mesh(new THREE.TorusGeometry(0.60, 0.011, 10, 64), vidroFino), 15);
        watchRim.rotation.x = Math.PI / 2;
        watchRim.position.y = 0.896;
        watchGlassGroup.add(watchDishMesh, watchRim);
        const saltPileMat = new THREE.MeshStandardMaterial({ color: 0xe9e7e1, roughness: 0.78, metalness: 0 });
        const monte = new THREE.SphereGeometry(0.33, 72, 36, 0, Math.PI * 2, 0, Math.PI / 2);
        {
            // monte de sal com perfil de talude e superfície granulada
            const p = monte.attributes.position;
            for (let i = 0; i < p.count; i++) {
                const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z) / 0.33;
                const g = Math.sin(x * 61 + z * 23) * Math.cos(z * 57 - x * 31) * 0.5 + Math.sin(x * 143 + 1.7) * Math.sin(z * 151) * 0.5;
                p.setXYZ(i, x * (1 + g * 0.05), 0.78 + 0.185 * Math.max(0, 1 - r) ** 0.9 + 0.012 * g + 0.04 * r, z * (1 + g * 0.05));
            }
            monte.computeVertexNormals();
        }
        const saltPileMesh = new THREE.Mesh(monte, saltPileMat);
        saltPileMesh.castShadow = saltPileMesh.receiveShadow = true;
        watchGlassGroup.add(saltPileMesh);
        const graos = new Montador();
        const saltGrainMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2, metalness: 0 });
        for (let i = 0; i < 46; i++) {
            const ang = i * 2.39996, rad = 0.06 + (i / 46) * 0.34, r = Math.min(1, rad / 0.33);
            const t = 0.016 + (i % 5) * 0.004;
            graos.por(saltGrainMat, new THREE.BoxGeometry(t, t, t), Math.cos(ang) * rad, 0.785 + 0.185 * Math.max(0, 1 - r) ** 0.9 + 0.045 * r, Math.sin(ang) * rad, i * 0.7, i * 1.1, i * 0.4);
        }
        graos.montar(watchGlassGroup);
        const plaqueta = (tex, w, h) => new THREE.Mesh(new RoundedBoxGeometry(w, h, 0.02, 2, 0.008), [latao, latao, latao, latao, new THREE.MeshStandardMaterial({ map: tex, metalness: 0.35, roughness: 0.4 }), latao]);
        const watchPlaque = plaqueta(createSmallBenchPlaqueTexture('Vidro de Relógio', 'Sais de Na⁺ e K⁺'), 0.86, 0.27);
        watchPlaque.position.set(0, 0.135, 0.66);
        watchPlaque.rotation.x = -0.42;
        watchGlassGroup.add(watchPlaque);
        // =========================================================================
        // 5C. ALÇA DE PLATINA
        // =========================================================================
        const loopHolderGroup = new THREE.Group();
        loopHolderGroup.position.set(-1.18, 2.45, 0.42);
        bunsenGroup.add(loopHolderGroup);
        const alca = new Montador();
        alca.por(borracha, perfil([[0, 0], [0.040, 0.01], [0.048, 0.06], [0.044, 0.45], [0.050, 0.62], [0.044, 0.82], [0, 0.82]], 24), -0.80, 0, 0, 0, 0, -Math.PI / 2);
        alca.por(latao, cil(0.030, 0.052, 0.13, 24), 0.07, 0, 0, 0, 0, -Math.PI / 2);
        alca.por(aco, cil(0.008, 0.008, 0.38, 10), 0.31, 0, 0, 0, 0, Math.PI / 2);
        alca.montar(loopHolderGroup);
        const aroMat = new THREE.MeshStandardMaterial({ color: 0xd4d6d8, metalness: 1, roughness: 0.2, emissive: 0xff5a12, emissiveIntensity: 0 });
        const platinumLoop = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.008, 12, 36), aroMat);
        platinumLoop.position.x = 0.56;
        loopHolderGroup.add(platinumLoop);
        const saltOnLoopGroup = new THREE.Group();
        saltOnLoopGroup.position.set(0.56, 0, 0);
        saltOnLoopGroup.visible = false;
        loopHolderGroup.add(saltOnLoopGroup);
        const saltClumpMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x000000, emissiveIntensity: 0, roughness: 0.68, metalness: 0 });
        const torrao = new Montador();
        for (let i = 0; i < 26; i++) {
            const a = i * 2.39996, r = 0.052 * Math.sqrt((i + 0.5) / 26), t = 0.020 + (i % 4) * 0.004;
            torrao.por(saltClumpMat, new THREE.BoxGeometry(t, t, t), Math.cos(a) * r, Math.sin(a) * r, (((i * 7) % 5) - 2) * 0.008, i * 0.8, i * 1.2, i * 0.5);
        }
        torrao.montar(saltOnLoopGroup);
        // =========================================================================
        // 5D. VIDRO DE COBALTO
        // =========================================================================
        const COBALT_REST_X = 1.92;
        const COBALT_REST_Z = 0.62;
        const COBALT_REST_ROT_Y = -0.26;
        const cobaltPaneW = 1.44;
        const cobaltPaneH = 1.66;
        const frameThick = 0.045;
        const COBALT_REST_Y = 0.13 + cobaltPaneH / 2 + frameThick;
        const cobaltStandGroup = new THREE.Group();
        cobaltStandGroup.position.set(COBALT_REST_X, 0.0, COBALT_REST_Z);
        cobaltStandGroup.rotation.y = COBALT_REST_ROT_Y;
        bunsenGroup.add(cobaltStandGroup);
        sombraDeContato(2.2, 1.2, 0, 0, cobaltStandGroup);
        const berco = new Montador();
        berco.por(madeira, caixa(1.72, 0.13, 0.46, 0.035), 0, 0.065, 0);
        berco.por(latao, caixa(1.60, 0.05, 0.03, 0.008), 0, 0.15, 0.062);
        berco.por(latao, caixa(1.60, 0.05, 0.03, 0.008), 0, 0.15, -0.062);
        berco.montar(cobaltStandGroup);
        const cobaltPlaque = plaqueta(createSmallBenchPlaqueTexture('Vidro de Cobalto', 'Barra o amarelo · passa o violeta'), 0.92, 0.29);
        cobaltPlaque.position.set(0, 0.12, 0.40);
        cobaltPlaque.rotation.x = -0.9;
        cobaltStandGroup.add(cobaltPlaque);
        const cobaltGlassGroup = new THREE.Group();
        cobaltGlassGroup.position.set(COBALT_REST_X, COBALT_REST_Y, COBALT_REST_Z);
        cobaltGlassGroup.rotation.y = COBALT_REST_ROT_Y;
        bunsenGroup.add(cobaltGlassGroup);
        const cobalto = criarCobalto(comuns, cobaltPaneW, cobaltPaneH);
        cobaltGlassGroup.add(cobalto.grupo);
        const moldura = new Montador();
        [1, -1].forEach((s) => {
            moldura.por(latao, caixa(cobaltPaneW + frameThick * 2, frameThick, 0.07, 0.012), 0, s * (cobaltPaneH + frameThick) / 2, 0);
            moldura.por(latao, caixa(frameThick, cobaltPaneH, 0.07, 0.012), s * (cobaltPaneW + frameThick) / 2, 0, 0);
        });
        moldura.montar(cobaltGlassGroup);
        const bunsenProxy = new THREE.Mesh(cil(0.95, 0.95, 3.8, 12), new THREE.MeshBasicMaterial({ visible: false }));
        bunsenProxy.position.y = 1.9;
        bunsenProxy.userData = { stageId: 'grupo-5' };
        bunsenGroup.add(bunsenProxy);
        interactableProxies.push(bunsenProxy);
        fixo.montar(scene);
        // =========================================================================
        // 6. FLOCOS, BOLHAS E VAPOR
        // =========================================================================
        const CRYSTAL_COUNT = 130;
        const flocos = criarFlocos(comuns, CRYSTAL_COUNT);
        scene.add(flocos);
        const crystalSeeds = Array.from({ length: CRYSTAL_COUNT }, (_, i) => ({
            angle: (i * 2.39996) % (Math.PI * 2),
            radiusFactor: 0.12 + ((i * 17) % 86) / 100,
            speed: 0.32 + ((i * 31) % 58) / 100,
            phase: (i * 0.43) % 1.0,
            scale: 0.55 + ((i * 13) % 72) / 100,
            rotSpeed: (i % 2 === 0 ? 1 : -1) * (0.25 + (i % 5) * 0.10),
            semente: ((i * 37) % 101) / 101,
        }));
        const BUBBLE_COUNT = 120;
        const bolhas = criarBolhas(comuns, BUBBLE_COUNT);
        scene.add(bolhas);
        const bubbleSeeds = Array.from({ length: BUBBLE_COUNT }, (_, i) => ({
            angle: (i * 1.87) % (Math.PI * 2),
            radius: 0.04 + ((i * 23) % 30) / 100,
            speed: 0.55 + ((i * 19) % 75) / 100,
            phase: (i * 0.29) % 1.0,
            scale: 0.35 + (((i * 11) % 85) / 85) ** 2 * 1.15,
        }));
        const VAPOR_COUNT = 30;
        const vapor = criarVapor(comuns, VAPOR_COUNT);
        scene.add(vapor);
        const vaporSeeds = Array.from({ length: VAPOR_COUNT }, (_, i) => ({
            angle: (i * 2.13) % (Math.PI * 2),
            speed: 0.30 + ((i * 29) % 50) / 130,
            phase: (i * 0.37) % 1.0,
            scale: 0.75 + ((i * 19) % 88) / 130,
            semente: ((i * 41) % 97) / 97,
        }));
        // =========================================================================
        // 6B. MODO POEMA: ESPÁTULA E BORBULHADOR DE H₂S
        // =========================================================================
        const saltSpatulaGroup = new THREE.Group();
        saltSpatulaGroup.position.set(TUBE_X_POSITIONS[0] - 1.1, 3.42, 0.04);
        saltSpatulaGroup.visible = false;
        scene.add(saltSpatulaGroup);
        const espatula = new Montador();
        espatula.por(aco, cil(0.022, 0.018, 1.7, 16), -1.05, 0, 0, 0, 0, Math.PI / 2);
        espatula.por(latao, cil(0.034, 0.034, 0.55, 18), -1.75, 0, 0, 0, 0, Math.PI / 2);
        espatula.montar(saltSpatulaGroup);
        const conchaMat = new THREE.MeshStandardMaterial({ color: 0xc9ccce, metalness: 1, roughness: 0.2, side: THREE.DoubleSide });
        const spatulaScoop = new THREE.Mesh(new THREE.SphereGeometry(0.13, 32, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), conchaMat);
        spatulaScoop.scale.set(1.7, 0.5, 0.8);
        spatulaScoop.position.set(0, 0.02, 0);
        saltSpatulaGroup.add(spatulaScoop);
        const saltMoundMat = new THREE.MeshStandardMaterial({ color: 0xf1efe9, roughness: 0.6, metalness: 0 });
        const saltSpoonMound = new THREE.Mesh(new THREE.IcosahedronGeometry(0.095, 3), saltMoundMat);
        saltSpoonMound.scale.set(1.25, 0.72, 0.95);
        saltSpoonMound.position.set(0.0, 0.03, 0);
        saltSpatulaGroup.add(saltSpoonMound);
        const SALT_GRAIN_COUNT = 64;
        const graosSal = criarFlocos(comuns, SALT_GRAIN_COUNT);
        graosSal.material.uniforms.uCorA.value.set(0xf4f2ec);
        graosSal.material.uniforms.uCorB.value.set(0xffffff);
        graosSal.material.uniforms.uFaisca.value = 0.5;
        graosSal.renderOrder = 12;
        scene.add(graosSal);
        const saltGrainSeeds = Array.from({ length: SALT_GRAIN_COUNT }, (_, i) => ({
            delay: (i / SALT_GRAIN_COUNT) * 0.42,
            angle: ((i * 137.5) % 360) * (Math.PI / 180),
            radius: 0.05 + ((i * 23) % 100) / 360,
            speed: 0.72 + ((i * 17) % 45) / 100,
        }));
        // B) Borosilicate glass H₂S gas delivery bubbler tube (Estrofe III — "passar uma corrente de agadoisesse")
        // Routes cleanly through the open vertical gap between Bottle 2 and Bottle 3 so H₂S (g) label is 100% unobstructed!
        const gasBubblerGroup = new THREE.Group();
        gasBubblerGroup.position.set(TUBE_X_POSITIONS[1], 2.65, 0);
        gasBubblerGroup.visible = false;
        scene.add(gasBubblerGroup);
        const gasTubeGlassMat = criarVidroFino(comuns, { avanco: 0.42, corpo: 0.34, tinta: 0xfbf6dc });
        const gasDeliveryCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(0.0, 0.74, 0.0), // Submerged porous glass diffuser tip inside Tube 2 liquid
            new THREE.Vector3(0.0, 2.75, 0.0), // Vertical borosilicate dip stem inside Tube 2
            new THREE.Vector3(0.0, 3.44, 0.0), // Exits mouth of Tube 2 cleanly
            new THREE.Vector3(0.46, 3.62, -0.28), // Smooth swan-neck rightward toward gap between Bottle 2 & 3
            new THREE.Vector3(0.86, 4.55, -1.05), // Rises cleanly between Bottle 2 and Bottle 3 (clear of label!)
            new THREE.Vector3(0.76, 5.95, -1.58), // Arches above Bottle 2 shoulder
            new THREE.Vector3(0.0, 6.28, BOTTLE_Z), // Arch peak over open GL45 neck of H₂S (g) bottle
            new THREE.Vector3(0.0, 5.76, BOTTLE_Z), // Connects cleanly into H₂S (g) bottle mouth
        ]);
        gasBubblerGroup.add(vidrar(new THREE.Mesh(new THREE.TubeGeometry(gasDeliveryCurve, 72, 0.044, 16, false), gasTubeGlassMat), 13));
        const gasDiffuserTip = new THREE.Mesh(cil(0.074, 0.066, 0.18, 20), new THREE.MeshStandardMaterial({ color: 0xe8dcae, roughness: 0.75, metalness: 0 }));
        gasDiffuserTip.position.set(0, 0.72, 0);
        gasBubblerGroup.add(gasDiffuserTip);
        const gasValveCollar = new THREE.Mesh(cil(0.075, 0.075, 0.20, 20), latao);
        gasValveCollar.position.set(0.86, 4.55, -1.05);
        gasBubblerGroup.add(gasValveCollar);
        const lente = criarLente(comuns, latao, criarVidroFino(comuns, { corpo: 0.01 }));
        const molecularLensGroup = lente.grupo;
        molecularLensGroup.position.x = TUBE_X_POSITIONS[0];
        scene.add(molecularLensGroup);
        // Raycasting for Tube / Bottle / Bunsen selection (primary pointer only; never fire on 2-finger pinch)
        const raycaster = new THREE.Raycaster();
        const pointer = new THREE.Vector2();
        let pointerDownPos = { x: 0, y: 0 };
        let primaryPointerId = null;
        let hadMultiTouch = false;
        const activePointers = new Set();
        const onPointerDown = (e) => {
            activePointers.add(e.pointerId);
            if (activePointers.size > 1 || !e.isPrimary) {
                hadMultiTouch = true;
                return;
            }
            hadMultiTouch = false;
            primaryPointerId = e.pointerId;
            pointerDownPos = { x: e.clientX, y: e.clientY };
        };
        const onPointerUp = (e) => {
            activePointers.delete(e.pointerId);
            const wasPrimary = e.isPrimary && primaryPointerId === e.pointerId;
            if (activePointers.size === 0) {
                primaryPointerId = null;
            }
            if (!wasPrimary || hadMultiTouch) {
                if (activePointers.size === 0) {
                    hadMultiTouch = false;
                }
                return;
            }
            const dx = e.clientX - pointerDownPos.x;
            const dy = e.clientY - pointerDownPos.y;
            if (dx * dx + dy * dy > 36)
                return;
            const rect = renderer.domElement.getBoundingClientRect();
            pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
            raycaster.setFromCamera(pointer, camera);
            const hits = raycaster.intersectObjects(interactableProxies, false);
            if (hits.length > 0) {
                const hitStageId = hits[0].object.userData?.stageId;
                if (hitStageId) {
                    stateRef.current.onSelectStage(hitStageId);
                }
            }
        };
        const onPointerCancel = (e) => {
            activePointers.delete(e.pointerId);
            if (primaryPointerId === e.pointerId) {
                primaryPointerId = null;
            }
            if (activePointers.size === 0) {
                hadMultiTouch = false;
            }
        };
        renderer.domElement.addEventListener('pointerdown', onPointerDown);
        renderer.domElement.addEventListener('pointerup', onPointerUp);
        renderer.domElement.addEventListener('pointercancel', onPointerCancel);
        let orientationResizeTimer = null;
        const onResize = () => {
            if (!container)
                return;
            const w = container.clientWidth || window.innerWidth;
            const h = container.clientHeight || window.innerHeight;
            if (w <= 0 || h <= 0)
                return;
            renderer.setPixelRatio(limitePixels());
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
        };
        const onOrientationChange = () => {
            onResize();
            if (orientationResizeTimer !== null) {
                window.clearTimeout(orientationResizeTimer);
            }
            orientationResizeTimer = window.setTimeout(onResize, 160);
        };
        window.addEventListener('resize', onResize);
        window.addEventListener('orientationchange', onOrientationChange);
        // Frame-Paced Render Loop (pauses cleanly when tab/app is hidden)
        let frameId = 0;
        let isDisposed = false;
        let pronto = false;
        let isHiddenPaused = typeof document !== 'undefined' ? document.hidden : false;
        let lastTimeMs = performance.now();
        let elapsed = 0;
        const onVisibilityChange = () => {
            isHiddenPaused = document.hidden;
            if (isHiddenPaused) {
                cancelAnimationFrame(frameId);
                clearTimeout(frameId);
                frameId = 0;
            }
            else if (!isDisposed && !frameId && pronto) {
                lastTimeMs = performance.now();
                frameId = requestAnimationFrame(tick);
            }
        };
        document.addEventListener('visibilitychange', onVisibilityChange);
        function afterDraw(cb) {
            if (isDisposed || isHiddenPaused)
                return;
            const gl = renderer.getContext();
            const sync = gl && gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
            if (gl && gl.flush)
                gl.flush();
            const poll = () => {
                if (isDisposed || isHiddenPaused)
                    return;
                const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
                if (state === gl.UNSIGNALED) {
                    frameId = window.setTimeout(poll, 5);
                }
                else {
                    if (sync)
                        gl.deleteSync(sync);
                    frameId = window.setTimeout(cb, 80);
                }
            };
            frameId = window.setTimeout(poll, 5);
        }
        // A resolução da imagem 3D acompanha a placa: desce se o quadro atrasa, sobe se sobra tempo
        // (os textos da tela não mudam). Se subir atrasou, volta e não tenta de novo.
        const ritmo = { soma: 0, n: 0, calma: 0, teto: leve ? 1 : 1.5 / Math.max(1, limitePixels() / 1.2) };
        const cuidarDoRitmo = (seg) => {
            if (isSoftwareGl || seg > 0.25) return;
            ritmo.soma += seg;
            if (++ritmo.n < 40) return;
            const media = ritmo.soma / ritmo.n;
            ritmo.soma = ritmo.n = 0;
            renderer.domElement.dataset.escala = filme.escala.toFixed(2);
            if (media > 0.0285 && filme.escala > 0.75) {
                ritmo.teto = Math.min(ritmo.teto, filme.escala);
                filme.escala = Math.max(0.75, filme.escala * Math.max(0.85, Math.sqrt(0.025 / media)));
                ritmo.calma = 0;
            }
            else if (media < 0.0175 && filme.escala * 1.08 < ritmo.teto && ++ritmo.calma > 4) {
                filme.escala *= 1.08;
                ritmo.calma = 0;
            }
        };
        function tick() {
            if (isDisposed || isHiddenPaused)
                return;
            const nowMs = performance.now();
            const dt = Math.min((nowMs - lastTimeMs) / 1000, 0.1);
            lastTimeMs = nowMs;
            cuidarDoRitmo((nowMs - ritmo.antes || 0) / 1000);
            ritmo.antes = nowMs;
            const { appMode: curAppMode, poemDirectives: curPoem, activeStageId: curStageId, progress: curProgress, playbackSpeed: curSpeed, cameraPreset: curPreset, molecularLensOpen: curLensOpen, cobaltFilterEnabled: curCobaltFilter, cobaltFilterOverride: curCobaltOverride, selectedFlameElement: curSelectedFlame, dofEnabled: curDofEnabled, userControllingCamera, } = stateRef.current;
            elapsed += dt * curSpeed;
            const isPoemMode = curAppMode === 'poema' && curPoem !== null;
            const activeStage = getStageById(isPoemMode ? curPoem.mappedStageId : curStageId);
            const isGrupo5 = activeStage.groupNumber === 5;
            const activeTubeIdx = activeStage.tubeIndex;
            const activeTubeX = TUBE_X_POSITIONS[activeTubeIdx] ?? 0;
            const phaseIndex = isPoemMode
                ? Math.min(2, curPoem.cueIndex)
                : getCueIndexForProgress(activeStage, curProgress);
            const lightingMood = getSceneLightingMood(activeStage, phaseIndex);
            // STRICT SEQUENTIAL SEPARATION:
            // In Poem Mode, each verse dictates exact tubeProgress & parks pipette cleanly during flame verses.
            // In Free Mode (Grupo V), tube dripping/settling completes 100% within 0.00 -> 0.40 before flames.
            const tubeProgActive = isPoemMode
                ? curPoem.tubeProgress
                : isGrupo5
                    ? Math.min(1, curProgress / GROUP5_TUBE_END_PROGRESS)
                    : curProgress;
            const inFlamePhase = isPoemMode
                ? curPoem.isFlameCue
                : isGrupo5 && curProgress >= GROUP5_TUBE_END_PROGRESS;
            const parkPipetteNow = inFlamePhase || (isPoemMode && curPoem.parkPipette);
            const reactionFactor = tubeProgActive < FIRST_DROP_IMPACT_PROGRESS
                ? 0
                : Math.min(1, (tubeProgActive - FIRST_DROP_IMPACT_PROGRESS) / (1 - FIRST_DROP_IMPACT_PROGRESS));
            const smoothReaction = smoothstep01(reactionFactor);
            const settleFactor = tubeProgActive < 0.68 ? 0 : Math.min(1, (tubeProgActive - 0.68) / 0.32);
            const clarificationRatio = smoothstep01(settleFactor);
            comuns.uTempo.value = elapsed;
            // =======================================================================
            // LUZ DA CENA: cada fase tem a sua, com o facho seguindo a ação
            // =======================================================================
            let spotTargetX = activeTubeX;
            let spotTargetY = 1.9;
            let spotTargetZ = 0.0;
            if (inFlamePhase || lightingMood.focusTarget === 'bunsen' || curPreset === 'bunsen') {
                spotTargetX = BUNSEN_X;
                spotTargetY = 2.6;
                spotTargetZ = 0.35;
            }
            else if (lightingMood.focusTarget === 'bottle') {
                spotTargetX = activeTubeX;
                spotTargetY = SHELF_TOP_Y + 1.2;
                spotTargetZ = BOTTLE_Z;
            }
            else if (lightingMood.focusTarget === 'precipitate') {
                spotTargetX = activeTubeX;
                spotTargetY = 0.88;
                spotTargetZ = 0.0;
            }
            stropheSpotTarget.position.x = THREE.MathUtils.damp(stropheSpotTarget.position.x, spotTargetX, 4.5, dt);
            stropheSpotTarget.position.y = THREE.MathUtils.damp(stropheSpotTarget.position.y, spotTargetY, 4.5, dt);
            stropheSpotTarget.position.z = THREE.MathUtils.damp(stropheSpotTarget.position.z, spotTargetZ, 4.5, dt);
            stropheSpotLight.position.x = THREE.MathUtils.damp(stropheSpotLight.position.x, spotTargetX * 0.85, 3.2, dt);
            // o facho fica sempre em branco quente: luz colorida mentiria sobre a cor dos precipitados
            _colorA.set(lightingMood.spotColorHex).lerp(_colorB.set(0xfff1dc), 0.80);
            stropheSpotLight.color.lerp(_colorA, Math.min(1, dt * 4));
            stropheSpotLight.intensity = THREE.MathUtils.damp(stropheSpotLight.intensity, lightingMood.spotIntensity * 11, 4, dt);
            _colorA.set(lightingMood.keyColorHex).lerp(_colorB.set(0xffffff), 0.45);
            keyLight.color.lerp(_colorA, Math.min(1, dt * 3.5));
            keyLight.intensity = THREE.MathUtils.damp(keyLight.intensity, lightingMood.keyIntensity * 1.3, 4, dt);
            _colorA.set(lightingMood.rimColorHex).lerp(_colorB.set(0xffe2b4), 0.5);
            rimLight.color.lerp(_colorA, Math.min(1, dt * 3.5));
            rimLight.intensity = THREE.MathUtils.damp(rimLight.intensity, lightingMood.rimIntensity * 0.9, 4, dt);
            scene.environmentIntensity = THREE.MathUtils.damp(scene.environmentIntensity, 0.95 * lightingMood.ambientFactor, 4, dt);
            comuns.uLuzCor.value.copy(keyLight.color).multiplyScalar(keyLight.intensity * 0.42);
            comuns.uAmbiente.value.setRGB(0.23, 0.215, 0.20).multiplyScalar(scene.environmentIntensity);
            manchas.uniforms.uLuzCor.value.copy(keyLight.color).multiplyScalar(keyLight.intensity * 0.45);
            parede.material.uniforms.uFocoX.value = stropheSpotTarget.position.x;
            painel.material.uniforms.uFocoX.value = THREE.MathUtils.damp(painel.material.uniforms.uFocoX.value, inFlamePhase ? 3.6 : activeTubeX, 3.2, dt);
            painel.material.uniforms.uForca.value = THREE.MathUtils.damp(painel.material.uniforms.uForca.value, inFlamePhase ? 0.24 : 0.66, 3, dt);
            comuns.uPainel.value.x = painel.material.uniforms.uFocoX.value;
            comuns.uPainel.value.y = painel.material.uniforms.uForca.value;
            parede.material.uniforms.uForca.value = 0.45 + 0.6 * lightingMood.ambientFactor;
            // A. UPDATE MODE/VERSE BOTTLE LABELS & ANIMATE REAGENT CAPS ON IRON SHELF
            // =======================================================================
            const pipetteProg = isPoemMode && curPoem.pipetteDoseProgress !== null
                ? curPoem.pipetteDoseProgress
                : tubeProgActive;
            const activeDropColor = isPoemMode ? curPoem.activeDropColorHex : activeStage.dropColorHex;
            const gasBubblerDepth = isPoemMode ? curPoem.gasBubblerDepth : 0;
            bottleRigs.forEach((bRig, idx) => {
                const isTargetBottle = idx === activeTubeIdx;
                // Swap high-DPI bottle label cleanly for all 10 Poem reagents (zero runtime texture creation!)
                const desiredTex = isPoemMode
                    ? rotuloDoPoema(isTargetBottle ? curPoem.activeBottleId : DEFAULT_POEM_SLOT_BOTTLES[idx])
                    : bRig.defaultLabelTex;
                if (bRig.labelMat.map !== desiredTex) {
                    bRig.labelMat.map = desiredTex;
                }
                // Open cap when pipette aspirates OR when H₂S gas delivery tube connects to Bottle 1
                const gasOpen = isTargetBottle && gasBubblerDepth > 0.05 ? gasBubblerDepth : 0;
                const pipOpen = isTargetBottle && !parkPipetteNow && pipetteProg < 0.31
                    ? pipetteProg < 0.07
                        ? smoothstep01(pipetteProg / 0.07)
                        : pipetteProg > 0.25
                            ? 1 - smoothstep01((pipetteProg - 0.25) / 0.06)
                            : 1
                    : 0;
                const capOpenAmount = Math.max(gasOpen, pipOpen);
                bRig.capGroup.position.x = THREE.MathUtils.damp(bRig.capGroup.position.x, capOpenAmount * 0.64, 8, dt);
                bRig.capGroup.position.y = THREE.MathUtils.damp(bRig.capGroup.position.y, 2.48 + capOpenAmount * 0.44, 8, dt);
                bRig.capGroup.rotation.z = THREE.MathUtils.damp(bRig.capGroup.rotation.z, -capOpenAmount * 0.45, 8, dt);
            });
            // =======================================================================
            // B. CHOREOGRAPH PIPETTE + PERA FROM ELEVATED SHELF -> BRISK FIRST DROP -> DOSING
            // =======================================================================
            const bottleMouthY = SHELF_TOP_Y + 2.42; // 5.90 (matches larger GL45 bottles)
            let targetPipX = activeTubeX;
            let targetPipY = 4.12;
            let targetPipZ = 0.0;
            let targetPipLiquidFill = 0.02;
            let targetBulbSqueeze = 0.0;
            if (parkPipetteNow) {
                // Park pipette cleanly high & back out of frame during flames, gas bubbler, salt spatula, or quiet observation
                targetPipX = activeTubeX;
                targetPipZ = -1.65;
                targetPipY = 7.85;
                targetPipLiquidFill = 0.02;
            }
            else if (pipetteProg < 0.14) {
                // Approach elevated bottle on the iron shelf
                const t = smoothstep01(pipetteProg / 0.14);
                targetPipX = activeTubeX;
                targetPipZ = THREE.MathUtils.lerp(0.0, BOTTLE_Z, t);
                targetPipY = THREE.MathUtils.lerp(4.45, bottleMouthY + 0.95, t);
                targetPipLiquidFill = 0.02;
            }
            else if (pipetteProg < 0.24) {
                // Dip into elevated bottle & squeeze/release rubber bulb (pera) to aspirate reagent
                const t = (pipetteProg - 0.14) / 0.10;
                const dipCurve = Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.5);
                targetPipX = activeTubeX;
                targetPipZ = BOTTLE_Z;
                targetPipY = THREE.MathUtils.lerp(bottleMouthY + 0.9, bottleMouthY - 0.12, dipCurve);
                targetPipLiquidFill = 0.04 + smoothstep01(t) * 0.88;
                targetBulbSqueeze = t < 0.48 ? Math.sin((t / 0.48) * Math.PI) * 0.26 : 0.0;
                const suctionKey = isPoemMode ? curPoem.cue.id : curStageId;
                if (stateRef.current.isPlaying &&
                    stateRef.current.playedSuctionForStage !== suctionKey &&
                    t > 0.2) {
                    stateRef.current.playedSuctionForStage = suctionKey;
                    labAudio.playSuctionSound();
                }
            }
            else if (pipetteProg < 0.36) {
                // Lift cleanly out of elevated bottle neck and glide forward to hover right over test tube mouth
                const t = smoothstep01((pipetteProg - 0.24) / 0.12);
                targetPipX = activeTubeX;
                targetPipZ = THREE.MathUtils.lerp(BOTTLE_Z, 0.0, t);
                targetPipY = THREE.MathUtils.lerp(bottleMouthY - 0.05, 4.08, t) + Math.sin(t * Math.PI) * 1.05;
                targetPipLiquidFill = 0.92;
            }
            else if (pipetteProg < 0.68) {
                // Steady hover directly over test tube mouth for brisk first drop (0.36-0.405) & dosing (0.405-0.68)
                const dripProgress = (pipetteProg - 0.36) / 0.32;
                targetPipX = activeTubeX;
                targetPipZ = 0.0;
                targetPipY = 4.06 + Math.sin(elapsed * 2.0) * 0.018;
                targetPipLiquidFill = Math.max(0.05, 0.92 * (1 - dripProgress));
            }
            else {
                // Retract gently aside/up so settling & clarification take full spotlight
                const t = smoothstep01((pipetteProg - 0.68) / 0.14);
                targetPipX = activeTubeX;
                targetPipZ = THREE.MathUtils.lerp(0.0, -0.85, t);
                targetPipY = THREE.MathUtils.lerp(4.06, 5.75, t);
                targetPipLiquidFill = 0.03;
            }
            pipetteGroup.position.x = THREE.MathUtils.damp(pipetteGroup.position.x, targetPipX, 8.5, dt);
            pipetteGroup.position.y = THREE.MathUtils.damp(pipetteGroup.position.y, targetPipY, 8.5, dt);
            pipetteGroup.position.z = THREE.MathUtils.damp(pipetteGroup.position.z, targetPipZ, 8.5, dt);
            const velZ = targetPipZ - pipetteGroup.position.z;
            pipetteGroup.rotation.x = THREE.MathUtils.damp(pipetteGroup.rotation.x, THREE.MathUtils.clamp(velZ * 0.11, -0.16, 0.16), 8, dt);
            pipetteLiquidMat.color.set(activeDropColor);
            uCheio.value = THREE.MathUtils.damp(uCheio.value, targetPipLiquidFill, 8, dt);
            fallingDropMat.color.set(activeDropColor);
            // reagente incolor continua transparente na pipeta e na gota
            const c = fallingDropMat.color, intensidadeCor = Math.min(1, (Math.max(c.r, c.g, c.b) - Math.min(c.r, c.g, c.b)) * 1.3);
            pipetteLiquidMat.opacity = 0.20 + 0.62 * intensidadeCor;
            fallingDropMat.opacity = 0.42 + 0.48 * intensidadeCor;
            // BRISK NATURAL FIRST DROPLET (0.360 -> 0.405 in pipetteProg)
            const activeRig = tubeRigs[activeTubeIdx];
            const tipWorldY = pipetteGroup.position.y - 0.68;
            const meniscusWorldY = 0.34 + 1.88; // 2.22
            if (!parkPipetteNow && pipetteProg >= 0.36 && pipetteProg < FIRST_DROP_IMPACT_PROGRESS) {
                if (pipetteProg < 0.382) {
                    const formT = (pipetteProg - 0.36) / 0.022;
                    targetBulbSqueeze = Math.sin(formT * Math.PI) * 0.22;
                    fallingDropMesh.visible = true;
                    const swell = 0.32 + smoothstep01(formT) * 0.68;
                    fallingDropMesh.scale.set(0.75 * swell, 1.08 * swell, 0.75 * swell);
                    fallingDropMesh.position.set(pipetteGroup.position.x, tipWorldY - swell * 0.06, pipetteGroup.position.z);
                }
                else {
                    const fallT = (pipetteProg - 0.382) / (FIRST_DROP_IMPACT_PROGRESS - 0.382);
                    fallingDropMesh.visible = true;
                    fallingDropMesh.scale.set(0.78 - fallT * 0.1, 1.12 + fallT * 0.65, 0.78 - fallT * 0.1);
                    fallingDropMesh.position.set(pipetteGroup.position.x, THREE.MathUtils.lerp(tipWorldY - 0.06, meniscusWorldY, fallT * fallT), pipetteGroup.position.z);
                }
            }
            else if (!parkPipetteNow && pipetteProg >= FIRST_DROP_IMPACT_PROGRESS && pipetteProg <= 0.68) {
                const dropCycleProgress = (elapsed * 1.95) % 1.0;
                const dropCycleIndex = Math.floor(elapsed * 1.95);
                if (dropCycleProgress < 0.18) {
                    targetBulbSqueeze = Math.sin((dropCycleProgress / 0.18) * Math.PI) * 0.16;
                }
                if (dropCycleProgress < 0.38) {
                    const fallT = dropCycleProgress / 0.38;
                    fallingDropMesh.visible = true;
                    fallingDropMesh.scale.set(0.76 - fallT * 0.08, 1.15 + fallT * 0.58, 0.76 - fallT * 0.08);
                    fallingDropMesh.position.set(pipetteGroup.position.x, THREE.MathUtils.lerp(tipWorldY - 0.05, meniscusWorldY, fallT * fallT), pipetteGroup.position.z);
                }
                else {
                    fallingDropMesh.visible = false;
                    if (stateRef.current.lastDropCycle !== dropCycleIndex) {
                        stateRef.current.lastDropCycle = dropCycleIndex;
                        activeRig.impacto = elapsed;
                        if (stateRef.current.isPlaying) {
                            labAudio.playDropSound();
                        }
                    }
                }
            }
            else {
                fallingDropMesh.visible = false;
            }
            // Apply smooth rubber bulb squeeze deformation
            const bulbXZ = 0.95 - targetBulbSqueeze;
            const bulbY = 1.18 + targetBulbSqueeze * 0.55;
            mainBulbMesh.scale.x = THREE.MathUtils.damp(mainBulbMesh.scale.x, bulbXZ, 14, dt);
            mainBulbMesh.scale.y = THREE.MathUtils.damp(mainBulbMesh.scale.y, bulbY, 14, dt);
            mainBulbMesh.scale.z = THREE.MathUtils.damp(mainBulbMesh.scale.z, bulbXZ, 14, dt);
            // =======================================================================
            // B2. POEM-MODE APPARATUS: SALT DISSOLUTION SPATULA & H₂S GAS BUBBLER TUBE
            // =======================================================================
            const saltProg = isPoemMode ? curPoem.saltDissolveProgress : 0;
            const showSpatula = isPoemMode && curPoem.specialAction === 'salt-dissolve';
            saltSpatulaGroup.visible = showSpatula;
            graosSal.comecar();
            if (showSpatula) {
                const approachT = smoothstep01(Math.min(1, saltProg / 0.22));
                const pourT = smoothstep01(Math.max(0, Math.min(1, (saltProg - 0.18) / 0.46)));
                const retractT = smoothstep01(Math.max(0, (saltProg - 0.74) / 0.26));
                const spatX = THREE.MathUtils.lerp(TUBE_X_POSITIONS[0] - 1.35, TUBE_X_POSITIONS[0] - 0.02, approachT * (1 - retractT * 0.85));
                const spatY = THREE.MathUtils.lerp(3.68, 3.38, approachT) + retractT * 0.45;
                saltSpatulaGroup.position.set(spatX, spatY, 0.04);
                saltSpatulaGroup.rotation.x = Math.sin(pourT * Math.PI) * 1.12;
                saltSpatulaGroup.rotation.z = 0.10 + Math.sin(pourT * Math.PI) * 0.22;
                // Salt clump on scoop shrinks cleanly as grains pour into water
                const remainingMound = Math.max(0.01, 1 - pourT);
                saltSpoonMound.visible = remainingMound > 0.04;
                saltSpoonMound.scale.set(1.25 * remainingMound, 0.72 * remainingMound, 0.95 * remainingMound);
                // Pouring salt grains spiral downward from Tube 1 rim (3.34) into H₂O and completely dissolve!
                for (let i = 0; i < SALT_GRAIN_COUNT; i++) {
                    const seed = saltGrainSeeds[i];
                    const localGrainT = (saltProg - 0.16 - seed.delay) / 0.50;
                    if (localGrainT <= 0 || localGrainT >= 1.0) {
                        continue;
                    }
                    const y = THREE.MathUtils.lerp(3.34, 0.74, Math.pow(localGrainT, 0.88));
                    const inWater = y < meniscusWorldY;
                    const swirl = inWater ? (meniscusWorldY - y) * 1.9 : 0;
                    const rad = inWater ? seed.radius * (0.65 + localGrainT * 0.95) : seed.radius * 0.30;
                    const some = localGrainT > 0.58 ? Math.max(0, 1 - (localGrainT - 0.58) / 0.42) : 1.0;
                    graosSal.por(TUBE_X_POSITIONS[0] + Math.cos(seed.angle + swirl + elapsed * 2.2) * rad, y, Math.sin(seed.angle + swirl + elapsed * 2.2) * rad, some * (0.050 + (i % 4) * 0.010), Math.min(1, some * 1.6), (i * 0.37) % 1);
                }
            }
            graosSal.terminar();
            graosSal.material.uniforms.uEixo.value.set(TUBE_X_POSITIONS[0], 0);
            // Borosilicate H₂S gas delivery bubbler tube (Estrofe III)
            const showGasBubbler = gasBubblerDepth > 0.01;
            gasBubblerGroup.visible = showGasBubbler;
            if (showGasBubbler) {
                const targetGasY = THREE.MathUtils.lerp(2.65, 0.0, smoothstep01(gasBubblerDepth));
                gasBubblerGroup.position.x = TUBE_X_POSITIONS[1];
                gasBubblerGroup.position.y = THREE.MathUtils.damp(gasBubblerGroup.position.y, targetGasY, 15, dt);
            }
            // =======================================================================
            // C. OS CINCO TUBOS: cor da solução, nuvem, decantação e leito
            // =======================================================================
            CATION_MARCH_STAGES.forEach((stage, idx) => {
                const rig = tubeRigs[idx], u = rig.u;
                const isCurrent = idx === activeTubeIdx;
                const isCompleted = idx < activeTubeIdx;
                const tubeProg = isCurrent ? tubeProgActive : isCompleted ? 1.0 : 0.0;
                const tTurbidSurge = smoothstep01(tubeProg < FIRST_DROP_IMPACT_PROGRESS ? 0 : (tubeProg - FIRST_DROP_IMPACT_PROGRESS) / 0.175);
                const tClarify = smoothstep01(tubeProg < 0.64 ? 0 : (tubeProg - 0.64) / 0.36);
                const anel = tubeSelectorRings[idx].material.color;
                anel.setRGB(1.0, 0.52, 0.14).multiplyScalar(isCurrent ? 1.15 + Math.sin(elapsed * 3.2) * 0.25 : 0.04);
                // cor da solução, em absorção
                const poem = isCurrent && isPoemMode ? curPoem : null;
                _colorA.set(stage.solutionInitialColorHex);
                _colorB.set(poem?.solutionTintHex ?? stage.solutionMidReactionColorHex);
                _colorC.set(poem?.solutionTintHex ?? stage.solutionClarifiedColorHex);
                if (idx === 1) _vec3A.set(3.3, 0.95, 0.10);
                else absorcao(_colorA, idx === 2 ? 0.85 : 0.22, _vec3A);
                absorcao(_colorB, idx === 2 ? 1.0 : 0.35, _vec3B);
                absorcao(_colorC, idx === 2 ? 0.8 : 0.28, _vec3C);
                _vec3A.lerp(_vec3B, tTurbidSurge).lerp(_vec3C, tClarify);
                u.uAbs.value.lerp(_vec3A, Math.min(1, dt * 10));
                // cor do precipitado (o poema troca de metal; o calomelano enegrece com a amônia)
                const isBlackening = poem?.specialAction === 'blacken-react';
                if (isBlackening) {
                    _colorA.set('#F8FAFC').lerp(_colorC.set('#0A0D14'), curPoem.blackenBlend);
                    _colorB.set('#CBD5E1').lerp(_colorC.set('#232A36'), curPoem.blackenBlend);
                }
                else {
                    _colorA.set(poem?.precipitatePrimaryHex ?? stage.precipitateColorHex);
                    _colorB.set(poem?.precipitateSecondaryHex ?? stage.precipitateSecondaryColorHex);
                }
                // precipitado escuro é preto neutro (o tom azulado era da interface)
                for (const c of [_colorA, _colorB]) {
                    const l = c.r * 0.3 + c.g * 0.59 + c.b * 0.11;
                    if (l < 0.03) c.setScalar(l * 0.75);
                }
                u.uCorA.value.lerp(_colorA, Math.min(1, dt * 14));
                u.uCorB.value.lerp(_colorB, Math.min(1, dt * 14));
                const pulso = isBlackening ? Math.sin(curPoem.blackenBlend * Math.PI) * 0.72 : 0;
                const nuvem = tubeProg < FIRST_DROP_IMPACT_PROGRESS ? pulso : Math.max(tTurbidSurge, pulso);
                const clarear = isBlackening ? Math.max(0.25, tClarify - pulso * 0.65) : tClarify;
                const densidade = poem?.precipitatePrimaryHex ? Math.max(stage.precipitateDensity, 0.92) : stage.precipitateDensity;
                u.uTurvo.value = clarear > 0.995 ? 0 : nuvem;
                u.uClarear.value = clarear;
                u.uDens.value = densidade * JEITO[idx].dens;
                const bedMult = poem ? curPoem.bedScaleMultiplier : 1.0;
                const bedGrowth = smoothstep01(tubeProg < 0.56 ? 0 : (tubeProg - 0.56) / 0.40) * bedMult;
                u.uLeito.value = bedGrowth > 0.012 ? 0.06 + bedGrowth * 0.44 * densidade : 0;
                u.uOndaT.value = Math.max(0, elapsed - rig.impacto);
                u.uOndaF.value = isCurrent ? 1 : 0;
                // mancha de luz na bancada: mesma absorção do líquido
                const a = u.uAbs.value;
                manchas.uniforms.uCor.value[idx].set(Math.exp(-a.x * 0.79), Math.exp(-a.y * 0.79), Math.exp(-a.z * 0.79));
                manchas.uniforms.uTurvo.value[idx] = u.uTurvo.value * (1 - clarear);
                manchas.uniforms.uLeito.value[idx] = u.uLeito.value;
            });
            // =======================================================================
            // D. FLOCOS EM QUEDA
            // =======================================================================
            const ativo = tubeRigs[activeTubeIdx].u;
            const topoLeito = 0.34 + Math.max(0.06, ativo.uLeito.value);
            const crystalMult = isPoemMode ? curPoem.bedScaleMultiplier : 1.0;
            const nFlocos = Math.floor(CRYSTAL_COUNT * Math.min(1, smoothReaction * 2.2) * crystalMult * (1 - clarificationRatio * 0.55) * (inFlamePhase ? 0 : 1));
            flocos.comecar();
            for (let i = 0; i < nFlocos; i++) {
                const seed = crystalSeeds[i];
                const queda = (elapsed * seed.speed * 0.20 + seed.phase) % 1.0;
                const teto = THREE.MathUtils.lerp(2.16, topoLeito + 0.25, clarificationRatio ** 1.6);
                const y = THREE.MathUtils.lerp(teto, topoLeito, queda);
                const ang = seed.angle + elapsed * seed.rotSpeed * (1 - clarificationRatio * 0.6);
                const localY = Math.max(0.05, y - 0.34);
                const rParede = localY < 0.44 ? Math.sqrt(Math.max(0.01, liqRadius * liqRadius - (0.44 - localY) * (0.44 - localY))) : liqRadius;
                const r = rParede * 0.92 * Math.sqrt(seed.radiusFactor);
                const vida = Math.min(1, queda * 8, (1 - queda) * 10);
                flocos.por(activeTubeX + Math.cos(ang) * r, y, Math.sin(ang) * r, seed.scale * (0.020 + 0.026 * JEITO[activeTubeIdx].floco), vida * 0.85, seed.semente);
            }
            flocos.terminar();
            flocos.material.uniforms.uEixo.value.set(activeTubeX, 0);
            flocos.material.uniforms.uCorA.value.copy(ativo.uCorA.value);
            flocos.material.uniforms.uCorB.value.copy(ativo.uCorB.value);
            flocos.material.uniforms.uFaisca.value = JEITO[activeTubeIdx].grao;
            // =======================================================================
            // E. BOLHAS E VAPOR
            // =======================================================================
            bolhas.material.uniforms.uCor.value.set(activeStage.gasColorHex).lerp(_colorC.set(0xffffff), 0.5);
            const effectiveBubbleIntensity = isPoemMode && curPoem.bubbleBoost !== null
                ? curPoem.bubbleBoost
                : activeStage.bubbleIntensity;
            const bubbleActivity = gasBubblerDepth > 0.25
                ? effectiveBubbleIntensity * gasBubblerDepth
                : !inFlamePhase && tubeProgActive >= FIRST_DROP_IMPACT_PROGRESS
                    ? effectiveBubbleIntensity *
                        Math.sin(Math.min(1, (tubeProgActive - FIRST_DROP_IMPACT_PROGRESS) / (1 - FIRST_DROP_IMPACT_PROGRESS)) *
                            Math.PI *
                            0.92 +
                            0.08)
                    : 0;
            const activeBubbleCount = Math.floor(BUBBLE_COUNT * bubbleActivity);
            const comGas = gasBubblerDepth > 0.25;
            const nasce = comGas ? 1.06 : topoLeito;
            bolhas.comecar();
            for (let i = 0; i < activeBubbleCount; i++) {
                const seed = bubbleSeeds[i];
                const riseT = (elapsed * seed.speed * (comGas ? 1.1 : 0.62) * (0.7 + seed.scale * 0.5) + seed.phase) % 1.0;
                const y = nasce + riseT * (2.20 - nasce);
                const abre = comGas ? 0.18 + riseT * 0.95 : 1.0;
                const balanco = Math.sin(elapsed * 5.2 + i * 1.7) * 0.020 * (0.4 + seed.scale);
                const raio = Math.min(0.33, seed.radius) * abre;
                const some = Math.min(1, riseT * 12, (1 - riseT) * 22);
                bolhas.por(activeTubeX + Math.cos(seed.angle + elapsed * 0.35) * raio + balanco, y, Math.sin(seed.angle + elapsed * 0.35) * raio, seed.scale * (0.034 + riseT * 0.026), some, seed.phase);
            }
            bolhas.terminar();
            bolhas.material.uniforms.uEixo.value.set(activeTubeX, 0);
            ativo.uAgita.value = THREE.MathUtils.damp(ativo.uAgita.value, bubbleActivity, 4, dt);
            const ammoniumVapor = isPoemMode ? curPoem.ammoniumVaporIntensity : 0;
            const showAmmoniumVapor = ammoniumVapor > 0.04;
            vapor.material.uniforms.uCor.value.set(showAmmoniumVapor ? '#F8FAFC' : activeStage.gasColorHex).lerp(_colorC.set(0xffffff), 0.55);
            const activeVaporCount = showAmmoniumVapor
                ? Math.floor(VAPOR_COUNT * Math.min(1, ammoniumVapor * 1.15))
                : activeStage.gasFormula ? Math.floor(VAPOR_COUNT * Math.min(1, bubbleActivity * 1.1)) : 0;
            vapor.comecar();
            for (let i = 0; i < activeVaporCount; i++) {
                const seed = vaporSeeds[i];
                const t = (elapsed * seed.speed * 0.30 + seed.phase) % 1.0;
                const ox = showAmmoniumVapor ? BUNSEN_X : activeTubeX;
                const y = (showAmmoniumVapor ? 3.3 : 3.12) + t * (showAmmoniumVapor ? 2.3 : 1.7);
                const abre = 0.05 + t * 0.34;
                const x = ox + Math.cos(seed.angle + elapsed * 0.25) * abre + Math.sin(y * 1.9 - elapsed * 0.7) * 0.16 * t;
                vapor.por(x, y, 0.02 + Math.sin(seed.angle + elapsed * 0.25) * abre, seed.scale * (0.34 + t * 0.95), Math.sin(t * Math.PI) ** 1.2 * (showAmmoniumVapor ? 0.34 : 0.13), seed.semente);
            }
            vapor.terminar();
            // =======================================================================
            // F. SEQUENTIAL WATCH GLASS SALT PICKUP -> FLAME COLOR BURN-OFF -> COBALT GLASS STAGE
            //    NEVER runs simultaneously with tube dripping!
            // =======================================================================
            const group5Flame = !isPoemMode && isGrupo5
                ? getGroup5FlameTimelineState(curProgress, curCobaltOverride, curSelectedFlame)
                : null;
            const flameChoreo = isPoemMode
                ? curPoem.flameChoreo
                : group5Flame
                    ? group5Flame
                    : getFlameTestChoreography(elapsed, curPreset === 'bunsen' ? 1.0 : 0, curCobaltFilter, curSelectedFlame);
            const cobaltInPlace = isPoemMode
                ? curPoem.cobaltGlassInPlace
                : group5Flame
                    ? group5Flame.cobaltGlassInPlace
                    : curCobaltFilter;
            // Choreograph platinum wire rod: scoop salt from elevated watch glass -> lift -> burn until gone -> retract
            let targetLoopX = -1.24;
            let targetLoopY = 2.42;
            let targetLoopZ = 0.48;
            let targetLoopRotZ = -0.22;
            let targetLoopRotY = -0.18;
            if (flameChoreo.phase === 'dip') {
                const t = smoothstep01(flameChoreo.phaseT);
                const dipCurve = Math.sin(t * Math.PI);
                targetLoopX = THREE.MathUtils.lerp(-1.24, -1.52, Math.min(1, t * 1.4));
                targetLoopY = THREE.MathUtils.lerp(1.95, 1.18, dipCurve);
                targetLoopZ = THREE.MathUtils.lerp(0.62, 0.96, Math.min(1, t * 1.4));
                targetLoopRotZ = THREE.MathUtils.lerp(-0.22, -0.58, dipCurve);
                targetLoopRotY = THREE.MathUtils.lerp(-0.18, -0.34, Math.min(1, t * 1.4));
            }
            else if (flameChoreo.phase === 'lift') {
                const t = smoothstep01(flameChoreo.phaseT);
                targetLoopX = THREE.MathUtils.lerp(-1.48, -0.56, t);
                targetLoopY = THREE.MathUtils.lerp(1.45, 2.94, t) + Math.sin(t * Math.PI) * 0.25;
                targetLoopZ = THREE.MathUtils.lerp(0.94, 0.02, t);
                targetLoopRotZ = THREE.MathUtils.lerp(-0.44, -0.04, t);
                targetLoopRotY = THREE.MathUtils.lerp(-0.30, 0.0, t);
            }
            else if (flameChoreo.phase === 'burn' || flameChoreo.phase === 'extinguish') {
                targetLoopX = -0.56 + Math.sin(elapsed * 3.1) * 0.015;
                targetLoopY = 2.94 + Math.cos(elapsed * 2.5) * 0.018;
                targetLoopZ = 0.02;
                targetLoopRotZ = -0.04;
                targetLoopRotY = 0.0;
            }
            else if (flameChoreo.phase === 'retract') {
                const t = smoothstep01(flameChoreo.phaseT);
                targetLoopX = THREE.MathUtils.lerp(-0.56, -1.24, t);
                targetLoopY = THREE.MathUtils.lerp(2.94, 2.25, t);
                targetLoopZ = THREE.MathUtils.lerp(0.02, 0.62, t);
                targetLoopRotZ = THREE.MathUtils.lerp(-0.04, -0.24, t);
                targetLoopRotY = THREE.MathUtils.lerp(0.0, -0.2, t);
            }
            loopHolderGroup.position.x = THREE.MathUtils.damp(loopHolderGroup.position.x, targetLoopX, 6.5, dt);
            loopHolderGroup.position.y = THREE.MathUtils.damp(loopHolderGroup.position.y, targetLoopY, 6.5, dt);
            loopHolderGroup.position.z = THREE.MathUtils.damp(loopHolderGroup.position.z, targetLoopZ, 6.5, dt);
            loopHolderGroup.rotation.z = THREE.MathUtils.damp(loopHolderGroup.rotation.z, targetLoopRotZ, 6.5, dt);
            loopHolderGroup.rotation.y = THREE.MathUtils.damp(loopHolderGroup.rotation.y, targetLoopRotY, 6.5, dt);
            // Visible salt clump on platinum loop shrinks & turns incandescent as it burns away!
            const showSaltClump = flameChoreo.saltOnLoop > 0.02;
            saltOnLoopGroup.visible = showSaltClump;
            if (showSaltClump) {
                saltOnLoopGroup.scale.setScalar(0.3 + flameChoreo.saltOnLoop * 0.8);
                if (flameChoreo.phase === 'burn') {
                    saltClumpMat.emissive.set(flameChoreo.colorHex);
                    saltClumpMat.emissiveIntensity = 0.6 + flameChoreo.emissionIntensity * 3.2;
                }
                else {
                    saltClumpMat.emissiveIntensity = 0;
                }
            }
            const naChama = flameChoreo.phase === 'burn' ? 1 : 0;
            aroMat.emissiveIntensity = THREE.MathUtils.damp(aroMat.emissiveIntensity, naChama * 2.4, naChama ? 3 : 5, dt);
            // Smoothly glide Cobalt-Blue Optical Filter Glass from its centered base stand directly in front of the flame
            const targetCobaltX = cobaltInPlace ? -0.04 : COBALT_REST_X;
            const targetCobaltY = cobaltInPlace ? 3.02 : COBALT_REST_Y;
            const targetCobaltZ = cobaltInPlace ? 1.44 : COBALT_REST_Z;
            const targetCobaltRotY = cobaltInPlace ? 0.0 : COBALT_REST_ROT_Y;
            cobaltGlassGroup.position.x = THREE.MathUtils.damp(cobaltGlassGroup.position.x, targetCobaltX, 6, dt);
            cobaltGlassGroup.position.y = THREE.MathUtils.damp(cobaltGlassGroup.position.y, targetCobaltY, 6, dt);
            cobaltGlassGroup.position.z = THREE.MathUtils.damp(cobaltGlassGroup.position.z, targetCobaltZ, 6, dt);
            cobaltGlassGroup.rotation.y = THREE.MathUtils.damp(cobaltGlassGroup.rotation.y, targetCobaltRotY, 6, dt);
            cobalto.uBrilho.value = THREE.MathUtils.damp(cobalto.uBrilho.value, cobaltInPlace ? 0.5 : 0, 6, dt);
            // Com o vidro de cobalto na frente, a chama continua amarela de sódio com violeta de potássio:
            // quem separa as duas cores é o filtro, não a chama.
            const liveEmission = flameChoreo.emissionIntensity;
            const cu = chama.uniforms;
            const cor = EMISSAO[flameChoreo.visibleElementId] ?? EMISSAO.Na;
            const filtrado = flameChoreo.filteredByCobalt;
            cu.uSal.value = liveEmission;
            if (liveEmission > 0.04) cu.uCorSal.value.setRGB(cor[0], cor[1], cor[2]).multiplyScalar(filtrado ? 0.32 : 1);
            cu.uSodio.value = filtrado ? liveEmission * 1.15 : 0;
            cu.uAlcaY.value = loopHolderGroup.position.y - chama.malha.position.y;
            cu.uAlcaX.value = THREE.MathUtils.clamp(loopHolderGroup.position.x + 0.56, -0.2, 0.2);
            const organicPulse = 1 + Math.sin(elapsed * 14) * 0.05 + Math.cos(elapsed * 21) * 0.035;
            _colorA.setRGB(0.16, 0.42, 1.0).lerp(_colorB.setRGB(cor[0] * 0.8 + cu.uSodio.value, cor[1] * 0.8 + cu.uSodio.value * 0.5, cor[2] * 0.8), liveEmission);
            flameLight.color.lerp(_colorA, Math.min(1, dt * 9));
            flameLight.intensity = THREE.MathUtils.lerp(1.6, 17, liveEmission) * organicPulse;
            parede.material.uniforms.uChama.value.copy(flameLight.color).multiplyScalar(flameLight.intensity * 0.034);
            faiscas.material.uniforms.uCor.value.setRGB(cor[0], cor[1], cor[2]);
            if (flameChoreo.labelAlpha > 0.03 && (flameChoreo.visibleElementId !== 'none' || flameChoreo.symbol === 'NH₄⁺')) {
                const nextTex = flameChoreo.symbol === 'NH₄⁺'
                    ? flameAmmoniumLabelTex
                    : flameChoreo.visibleElementId === 'K' && filtrado
                        ? flameKCobaltLabelTex
                        : flameLabelTextures[flameChoreo.visibleElementId];
                flameLabelSpriteMat.map = nextTex;
                flameLabelSprite.visible = true;
                // em tela estreita o nome encolhe para caber ao lado da chama
                const s = camera.aspect < 1 ? 0.58 : 1;
                flameLabelSprite.scale.set(3.0 * s, 0.9375 * s, 1);
                flameLabelSprite.position.set(0.82 * (s < 1 ? 0.5 : 1) + 1.5 * s, s < 1 ? 2.95 : 3.66, 0);
                flameLabelSpriteMat.opacity = flameChoreo.labelAlpha;
            }
            else {
                flameLabelSprite.visible = false;
            }
            faiscas.comecar();
            const activeSparkCount = Math.floor(SPARK_COUNT * liveEmission);
            for (let i = 0; i < activeSparkCount; i++) {
                const seed = sparkSeeds[i];
                const t = (elapsed * seed.speed + seed.phase) % 1.0;
                const r = seed.radius * (0.3 + t * 0.9);
                faiscas.por(Math.cos(seed.angle + elapsed * 1.6) * r + Math.sin(elapsed * 6 + i) * 0.03 * t, 2.98 + t * 1.9, Math.sin(seed.angle + elapsed * 1.6) * r, seed.scale * 0.022, Math.sin(t * Math.PI) * liveEmission);
            }
            faiscas.terminar();
            const showLens = curLensOpen || curPreset === 'molecular';
            molecularLensGroup.visible = showLens;
            if (showLens) {
                molecularLensGroup.position.x = THREE.MathUtils.damp(molecularLensGroup.position.x, activeTubeX, 7, dt);
                lente.atualizar(elapsed, activeStage, smoothReaction);
            }
            // =======================================================================
            // H. SMOOTH CINEMATIC CAMERA CHOREOGRAPHY (FRAMES LARGER GL45 BOTTLES + WATCH GLASS + COBALT GLASS)
            // =======================================================================
            if (!userControllingCamera) {
                let desiredCamPos = _vec3A.set(0.92, 4.45, 14.55);
                let desiredLookAt = _vec3B.set(0.86, 2.82, -0.45);
                if (curPreset === 'molecular' || curLensOpen) {
                    // Frame the darkfield 3D optical loupe cleanly in the open middle-left zone with generous clearance from top title & right drawer
                    desiredCamPos.set(activeTubeX + 0.88, 2.34, 5.45);
                    desiredLookAt.set(activeTubeX + 0.74, 2.18, 0.85);
                }
                else if (curPreset === 'bunsen' || (curPreset === 'cinema' && inFlamePhase)) {
                    // Smoothly frame Watch Glass + Bunsen Burner + Flame Label + Repositioned Cobalt Blue Glass clearly above bottom HUD
                    desiredCamPos.set(BUNSEN_X + 0.35, 3.05, 11.15);
                    desiredLookAt.set(BUNSEN_X + 0.25, 1.68, 0.30);
                }
                else if (curPreset === 'macro') {
                    const pipAspirating = !parkPipetteNow && pipetteProg < 0.30;
                    desiredCamPos.set(activeTubeX + 1.05, pipAspirating ? 4.85 : 3.05, pipAspirating ? 6.85 : 6.75);
                    desiredLookAt.set(activeTubeX, pipAspirating ? 4.25 : 2.55, pipAspirating ? -1.25 : -0.35);
                }
                else if (curPreset === 'precipitate') {
                    desiredCamPos.set(activeTubeX + 0.45, 1.25, 3.35);
                    desiredLookAt.set(activeTubeX, 0.85, 0);
                }
                else if (curPreset === 'dropper') {
                    desiredCamPos.set(activeTubeX + 1.45, 4.35, 6.85);
                    desiredLookAt.set(activeTubeX, 3.20, pipetteProg < 0.31 ? -1.1 : -0.15);
                }
                else {
                    // tela em pé não mostra os cinco tubos: a câmera acompanha o que está em uso
                    const telaEstreita = THREE.MathUtils.clamp((1.15 - camera.aspect) / 0.5, 0, 1);
                    desiredCamPos.set(THREE.MathUtils.lerp(1.15 + activeTubeX * 0.15, activeTubeX + 0.2, telaEstreita) + Math.sin(elapsed * 0.16) * 0.22, 4.55, 15.05);
                    desiredLookAt.set(THREE.MathUtils.lerp(1.05 + activeTubeX * 0.16, activeTubeX + 0.15, telaEstreita), 2.84, -0.45);
                }
                camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredCamPos.x, 3.8, dt);
                camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredCamPos.y, 3.8, dt);
                camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredCamPos.z, 3.8, dt);
                controls.target.x = THREE.MathUtils.damp(controls.target.x, desiredLookAt.x, 4.4, dt);
                controls.target.y = THREE.MathUtils.damp(controls.target.y, desiredLookAt.y, 4.4, dt);
                controls.target.z = THREE.MathUtils.damp(controls.target.z, desiredLookAt.z, 4.4, dt);
            }
            controls.update();
            // foco no ponto da ação; o fundo e o primeiro plano amaciam
            if (curDofEnabled) {
                const focusDist = camera.position.distanceTo(showLens ? molecularLensGroup.position : stropheSpotTarget.position);
                const f = filme.uFoco.value;
                f.x = THREE.MathUtils.damp(f.x, focusDist, 5, dt);
                f.y = THREE.MathUtils.damp(f.y, focusDist * focusDist * 0.055 * (showLens ? 1.3 : 0.7 + lightingMood.dofAperture * 900), 4, dt);
            }
            filme.exposicao = 1.12;
            filme.desenhar(scene, camera, bancada, curDofEnabled);
            if (isSoftwareGl) {
                afterDraw(tick);
            }
            else {
                frameId = requestAnimationFrame(tick);
            }
        }
        // Compila os materiais antes do primeiro quadro e abre a cena já pronta.
        let folga = 0;
        const adiantarRotulos = () => {
            const falta = Object.keys(POEM_REAGENT_SPECS).find((id) => !poemBottleLabelTextures[id]);
            if (isDisposed || !falta) return;
            rotuloDoPoema(falta);
            folga = window.setTimeout(adiantarRotulos, 900);
        };
        camera.layers.enableAll();
        filme.ajustar();
        renderer.setRenderTarget(filme.cena);
        const preparo = renderer.compileAsync(scene, camera).catch(() => { });
        // placa ocupada não segura a abertura: depois de 6 s a cena começa e termina de compilar desenhando
        Promise.race([preparo, new Promise((r) => window.setTimeout(r, 6000))]).then(() => {
            if (isDisposed) return;
            pronto = true;
            lastTimeMs = performance.now();
            if (!isHiddenPaused) tick();
            renderer.domElement.style.opacity = '1';
            if (!isMobileDevice) folga = window.setTimeout(adiantarRotulos, 4000);
        });
        renderer.setRenderTarget(null);
        return () => {
            isDisposed = true;
            window.clearTimeout(folga);
            cancelAnimationFrame(frameId);
            clearTimeout(frameId);
            if (orientationResizeTimer !== null) {
                window.clearTimeout(orientationResizeTimer);
            }
            controls.removeEventListener('start', onControlStart);
            controls.dispose();
            window.removeEventListener('resize', onResize);
            window.removeEventListener('orientationchange', onOrientationChange);
            document.removeEventListener('visibilitychange', onVisibilityChange);
            renderer.domElement.removeEventListener('pointerdown', onPointerDown);
            renderer.domElement.removeEventListener('pointerup', onPointerUp);
            renderer.domElement.removeEventListener('pointercancel', onPointerCancel);
            filme.descartar();
            ambiente.descartar();
            renderer.dispose();
        };
    }, []);
    return (React.createElement("div", { ref: canvasMountRef, "data-testid": "lab-webgl-canvas", className: "fixed inset-0 w-full h-full z-0", "aria-label": "Cena 3D interativa do laborat\u00F3rio da Marcha Anal\u00EDtica dos C\u00E1tions" }));
};
