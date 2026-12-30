import * as THREE from "three";
import { PointerLockControls } from "three/addons/controls/PointerLockControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { POND, pondDistance, gardenBark, makeTurf, createGardenScenery } from "./garden-detail.js?v=3";
import { materialDetail } from "./museum-materials.js?v=1";
import { createCatInteractions, pairOffset } from "./cat-interactions.js?v=3";
import { configureLilithBlink } from "./lilith-blink.js?v=1";
import { configurePetBlink } from "./pet-blink.js?v=1";
import { makeCatSocial, rubbingPosts } from "./garden-cat-social.js?v=3";
const museumData = window.museumData;
if (!museumData) throw new Error("Lilith museum data failed to load.");

const canvas = document.querySelector("#museum-canvas");
const intro = document.querySelector("#intro");
const enterButton = document.querySelector("#enter-button");
const hud = document.querySelector("#hud");
const reticle = document.querySelector("#reticle");
const roomCard = document.querySelector("#room-card");
const roomKicker = document.querySelector("#room-kicker");
const roomTitle = document.querySelector("#room-title");
const roomDescription = document.querySelector("#room-description");
const roomDate = document.querySelector("#room-date");
const artworkCard = document.querySelector("#artwork-card");
const artworkCardKicker = document.querySelector("#artwork-card-kicker");
const artworkCardTitle = document.querySelector("#artwork-card-title");
const artworkCardDate = document.querySelector("#artwork-card-date");
const starProgress = document.querySelector("#star-progress");
const starCount = document.querySelector("#star-count");
const interactionPrompt = document.querySelector("#interaction-prompt");
const interactionKeycap = document.querySelector("#interaction-keycap");
const interactionText = document.querySelector("#interaction-text");
const hudActions = document.querySelector(".hud-actions");
const imageLightbox = document.querySelector("#image-lightbox");
const lightboxImage = document.querySelector("#lightbox-image");
const closeLightboxButton = document.querySelector("#close-lightbox-button");
const memoryReveal = document.querySelector("#memory-reveal");
const memoryNumber = document.querySelector("#memory-number");
const memoryTitle = document.querySelector("#memory-title");
const memoryMessage = document.querySelector("#memory-message");
const artworkModal = document.querySelector("#artwork-modal");
const artworkImage = document.querySelector("#artwork-image");
const artworkVideo = document.querySelector("#artwork-video");
const artworkDate = document.querySelector("#artwork-date");
const artworkTitle = document.querySelector("#artwork-title");
const artworkCaption = document.querySelector("#artwork-caption");
const artworkMemory = document.querySelector("#artwork-memory");
const favoriteButton = document.querySelector("#favorite-button");
const audioButton = document.querySelector("#audio-button");
const fullscreenImageButton = document.querySelector("#fullscreen-image-button");
const archiveModal = document.querySelector("#archive-modal");
const archiveGrid = document.querySelector("#archive-grid");
const archiveCount = document.querySelector("#archive-count");
const letterModal = document.querySelector("#letter-modal");
const letterContent = document.querySelector("#letter-content");
const gardenModal = document.querySelector("#garden-modal");
const gardenForm = document.querySelector("#garden-form");
const gardenMessage = document.querySelector("#garden-message");
const gardenMessages = document.querySelector("#garden-messages");
const messageCount = document.querySelector("#message-count");
const helpModal = document.querySelector("#help-modal");
const helpButton = document.querySelector("#help-button");
const soundButton = document.querySelector("#sound-button");
const brightnessButton = document.querySelector("#brightness-button");
const toast = document.querySelector("#toast");
const finalOverlay = document.querySelector("#final-overlay");
const lookSkyButton = document.querySelector("#look-sky-button");
const skyMessage = document.querySelector("#sky-message");
const returnButton = document.querySelector("#return-button");
const mobileControls = document.querySelector("#mobile-controls");
const mobileInteract = document.querySelector("#mobile-interact");
const loadingScreen = document.querySelector("#loading-screen");
const loadingKicker = document.querySelector("#loading-kicker");
const loadingTitle = document.querySelector("#loading-title");
const loadingStatus = document.querySelector("#loading-status");
const loadingProgress = document.querySelector("#loading-progress");
const languageButton = document.querySelector("#language-button");
const worldLabelLayer = document.querySelector("#world-label-layer");

const STORAGE = {
  stars: "lilith-museum-stars-v1",
  favorites: "lilith-museum-favorites-v1",
  garden: "lilith-museum-garden-v1",
  language: "lilith-museum-language-v1"
};

const isTouch = window.matchMedia("(pointer: coarse)").matches || window.matchMedia("(hover: none)").matches;
let touchMode = isTouch;
if (touchMode) document.body.classList.add("touch-mode");
const worldLabelsHidden = !worldLabelLayer || window.getComputedStyle(worldLabelLayer).display === "none";
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1f1012);
scene.fog = new THREE.FogExp2(0x1f0f11, 0.011);

const camera = new THREE.PerspectiveCamera(68, innerWidth / innerHeight, 0.05, 160);
camera.position.set(0, 1.65, -4.2);
camera.rotation.order = "YXZ";
camera.rotation.y = Math.PI;

const lowPowerDevice = isTouch || /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)
  || (navigator.deviceMemory > 0 && navigator.deviceMemory <= 4)
  || (navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4);
const graphicProfiles = {
  low: { dpr: .72, minDpr: .56, fps: 30, grass: 240, fireflies: 10, petals: 13, water: .35 },
  balanced: { dpr: 1, minDpr: .72, fps: 45, grass: 560, fireflies: 22, petals: 38, water: .72 },
  high: { dpr: 1.28, minDpr: .82, fps: 60, grass: 980, fireflies: 36, petals: 74, water: 1 }
};
const graphicsKey = "lilith-museum-graphics";
const graphicsSelect = document.querySelector("#graphics-select");
let graphicsChoice = "auto";
try {
  const saved = localStorage.getItem(graphicsKey);
  if (Object.hasOwn(graphicProfiles, saved)) graphicsChoice = saved;
} catch {}
let autoLow = lowPowerDevice;
const activeGraphics = () => graphicProfiles[graphicsChoice === "auto" ? (autoLow ? "low" : "balanced") : graphicsChoice];
let pixelRatioCap = activeGraphics().dpr;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: lowPowerDevice ? "low-power" : "default", precision: "highp", stencil: false, alpha: false });
renderer.setPixelRatio(Math.min(devicePixelRatio, pixelRatioCap));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.35;
renderer.shadowMap.enabled = false;

const localizedCanvasBindings = [];
const worldLabels = [];
const tempProjectedLabelPosition = new THREE.Vector3();

function normalizeLabelLines(lines) {
  return (lines || []).map((entry) => typeof entry === "string" ? { text: entry } : entry);
}

function worldLabelLinesToHtml(lines) {
  return normalizeLabelLines(lines).map((cfg, index) => {
    const styleBits = [];
    if (cfg.color) styleBits.push(`color:${cfg.color}`);
    if (cfg.italic) styleBits.push('font-style:italic');
    if (cfg.weight) styleBits.push(`font-weight:${cfg.weight}`);
    return `<div class="world-label__line world-label__line--${index}" style="${styleBits.join(';')}">${cfg.text}</div>`;
  }).join('');
}

function registerWorldLabel({ kind = "scene", linesByLang, position = null, getPosition = null, maxDistance = 16, offsetY = 0, scaleNear = 1, scaleFar = .82 }) {
  if (!worldLabelLayer) return null;
  const el = document.createElement('div');
  el.className = `world-label world-label--${kind}`;
  worldLabelLayer.appendChild(el);
  const label = { el, kind, linesByLang, position, getPosition, maxDistance, offsetY, scaleNear, scaleFar };
  worldLabels.push(label);
  refreshWorldLabelContent(label);
  return label;
}

function refreshWorldLabelContent(label) {
  const lines = label.linesByLang?.[currentLang] || label.linesByLang?.en || [];
  label.el.innerHTML = worldLabelLinesToHtml(lines);
}

function refreshWorldLabels() {
  worldLabels.forEach(refreshWorldLabelContent);
}

function updateWorldLabels() {
  if (worldLabelsHidden || !worldLabels.length || !started) return;
  const halfW = innerWidth * .5;
  const halfH = innerHeight * .5;
  worldLabels.forEach((label) => {
    const point = label.getPosition ? label.getPosition() : label.position;
    if (!point) { label.el.style.opacity = '0'; return; }
    tempProjectedLabelPosition.copy(point);
    tempProjectedLabelPosition.y += label.offsetY;
    const distance = camera.position.distanceTo(tempProjectedLabelPosition);
    if (distance > label.maxDistance) { label.el.style.opacity = '0'; return; }
    tempProjectedLabelPosition.project(camera);
    if (tempProjectedLabelPosition.z < -1 || tempProjectedLabelPosition.z > 1 || Math.abs(tempProjectedLabelPosition.x) > 1.18 || Math.abs(tempProjectedLabelPosition.y) > 1.18) {
      label.el.style.opacity = '0';
      return;
    }
    const x = tempProjectedLabelPosition.x * halfW + halfW;
    const y = -tempProjectedLabelPosition.y * halfH + halfH;
    const t = Math.min(1, distance / label.maxDistance);
    const scale = label.scaleNear + (label.scaleFar - label.scaleNear) * t;
    const opacity = Math.max(.2, 1 - t * .8);
    label.el.style.opacity = `${opacity}`;
    label.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -100%) scale(${scale.toFixed(3)})`;
  });
}
const ROOM_TEXTS = {
  en: museumData.roomTexts,
  pt: {
    entrance: { kicker: "Hall de Entrada", title: "O Pequeno Museu da Lilith", description: "Ela nasceu numa sexta-feira 13, como se o universo já soubesse que ela seria inesquecível." },
    beginnings: { kicker: "Sala dos Começos", title: "Sala dos Começos", description: "Uma data rara virou o início de algo extraordinariamente bonito." },
    everyday: { kicker: "Magia Cotidiana", title: "A Magia dos Dias Comuns", description: "Na época, pareciam momentos comuns. Agora são tesouros." },
    portraits: { kicker: "Galeria de Retratos", title: "Retratos da Lilith", description: "Uma coleção de olhares, silêncios e presenças que ainda brilham." },
    garden: { kicker: "Jardim das Memórias", title: "Jardim das Memórias", description: "Deixe uma luz para a Lilith. Cada mensagem vira uma nova estrela no céu." },
    final: { kicker: "Sala Final", title: "Amada para sempre. Esquecida jamais.", description: "A vida dela não foi só o tempo entre duas datas. Foi todo amor guardado entre elas." },
    thirteenth: { kicker: "Memorial Privado", title: "A Décima Terceira Sala", description: "Algumas vidas são medidas em anos. Outras, pela profundidade com que nos mudam." }
  }
};
const ROOM_DATES = {
  pt: {
    entrance: "13 de setembro de 2019 — 27 de maio de 2026",
    beginnings: "Começos • desde 13 de setembro de 2019",
    everyday: "Memórias de uma vida inteira",
    portraits: "Retratos e momentos preservados",
    garden: "Luzes deixadas em memória da Lilith",
    final: "13 de setembro de 2019 — 27 de maio de 2026",
    thirteenth: "13 de setembro de 2019 — 27 de maio de 2026"
  },
  en: {
    entrance: "September 13, 2019 — May 27, 2026",
    beginnings: "Beginnings • since September 13, 2019",
    everyday: "Memories from a whole life",
    portraits: "Portraits and moments preserved",
    garden: "Lights left in Lilith’s memory",
    final: "September 13, 2019 — May 27, 2026",
    thirteenth: "September 13, 2019 — May 27, 2026"
  }
};

const I18N = {
  pt: {
    loadingKicker: "Preparando o museu", loadingTitle: "Carregando memórias da Lilith", loadingStatus: "Organizando fotos, luzes e modelos…", loadingOptimizing: "Fixando luzes, sombras e reflexos…", loadingReady: "Tudo pronto.",
    introFor: "Para Lilith", introPoem: "Nascida sob um céu de sexta-feira.<br />Amada em todas as estações.<br />Lembrada para sempre.", introDates: "13 de setembro de 2019 — 27 de maio de 2026", introSubtitle: "Um pequeno lugar para um amor imenso.", introEnter: "Entrar no Museu da Lilith", introSignature: "Um pequeno museu para um amor grande demais para desaparecer.",
    hudTitle: "O Pequeno Museu da Lilith", hudDates: "13 de setembro de 2019 — 27 de maio de 2026", starProgressLabel: "memórias encontradas",
    controlsTitle: "Visite com calma o museu", controlsEyebrow: "Como visitar", controlsWalk: "Andar", controlsLook: "Olhar ao redor", controlsInteract: "Interagir", controlsRelease: "Soltar o cursor", controlsNote: "No celular, arraste para olhar e use os controles na tela.",
    brightnessTitles: ["Luz cinematográfica", "Luz equilibrada", "Luz intensa"], soundToggle: "Ativar ou desativar som", helpTitle: "Controles", languageLabel: "Idioma",
    interact: "Interagir", viewMemory: "Ver memória", discoverMemory: "Descobrir memória", rememberStar: "Relembrar esta estrela", leaveLight: "Deixar uma luz para Lilith", readLetter: "Ler a carta", openArchive: "Abrir o arquivo completo de fotos", petCat: (name) => `Fazer carinho em ${name}`, enterThirteenth: "Entrar na Décima Terceira Sala", starsRemaining: (n) => `Encontre ${n} ${n === 1 ? "estrela" : "estrelas"} ${n === 1 ? "a mais" : "a mais"}`,
    thirteenthOpen: "A Décima Terceira Sala foi aberta.", thirteenthAlreadyOpen: "A Décima Terceira Sala está aberta.", memoryRemainingToast: (n) => `Falta${n===1?'':'m'} ${n} ${n===1?'estrela de memória':'estrelas de memória'}.`, petToast: (name) => `Você fez carinho em ${name}.`,
    memoryNumber: (i) => `Memória ${String(i + 1).padStart(2, "0")} de 13`, keepExploring: "Continuar explorando",
    archiveEyebrow: "Coleção completa", archiveTitle: "Arquivo de Memórias da Lilith", archiveIntro: "As fotos e os vídeos da Lilith estão aqui. Selecione uma memória para abrir.", archiveCount: (n) => `${n} ${n === 1 ? "fotografia" : "fotografias"}`,
    viewHighRes: "Ver em alta resolução", addFavorite: "♡ Adicionar aos favoritos", favoriteSaved: "♥ Salvo nos favoritos", playAudio: "Tocar áudio da memória", stopAudio: "Parar áudio", audioError: "Não foi possível reproduzir o arquivo de áudio.",
    letterEyebrow: "A Décima Terceira Sala", letterTitle: "Uma carta para Lilith", letterContent: `Querida Lilith,
Ainda existem momentos em que eu espero te ver no seu lugar favorito. A casa mudou quando você partiu, mas o amor que você criou continua em todo canto. Obrigado por cada dia comum que virou especial simplesmente porque você estava ali.`,
    gardenEyebrow: "Jardim das Memórias", gardenTitle: "Deixe uma luz para Lilith", gardenIntro: "Cada mensagem vira uma nova estrela brilhante no céu do jardim. Ela fica salva neste dispositivo.", gardenLabel: "Sua mensagem", gardenPlaceholder: "Obrigada por ter me escolhido.", placeStar: "Colocar estrela", emptyGarden: "Nenhuma luz foi deixada ainda. A primeira pode ser a sua.", gardenToast: "Uma nova estrela colorida está pulsando no céu da Lilith.",
    finalName: "Lilith", finalDates: "13 de setembro de 2019 — 27 de maio de 2026", finalParagraph1: "Você esteve aqui.<br />Foi amada.<br />Mudou tudo.<br />E nada pode apagar isso.", finalParagraph2: "A vida dela não foi só o tempo entre duas datas.<br />Foi todo momento de amor guardado entre elas.", finalStrong: "Amada para sempre. Esquecida jamais.", lookSky: "Olhar para o céu", skyMessage: "Boa noite, Lilith.<br />A luz que você deixou ainda está aqui.", returnBeginning: "Voltar ao começo",
    sceneEntrancePhrase: "Um pequeno museu para um amor grande demais para desaparecer.", sceneBeginningsTitle: "Sala dos Começos", sceneBeginningsSubtitle: "Uma data rara virou o início de algo extraordinariamente bonito.", sceneEverydayTitle: "A Magia dos Dias Comuns", sceneEverydaySubtitle: "Na época, pareciam momentos comuns. Agora são tesouros.", scenePortraitsTitle: "Retratos da Lilith", scenePortraitsSubtitle: "Completamente ela.", sceneFinalName: "Lilith", sceneThirteenth1: "Algumas vidas são medidas em anos.", sceneThirteenth2: "Outras, pela profundidade com que nos mudam.", sceneThirteenth3: "Lilith  ·  13 de setembro de 2019 — 27 de maio de 2026", labelReadLetter: "Ler a carta", labelLeaveLight: "Deixar uma luz", labelArchive: "Arquivo completo de fotos"
  },
  en: {
    loadingKicker: "Preparing the museum", loadingTitle: "Loading Lilith’s memories", loadingStatus: "Arranging photos, lights, and models…", loadingOptimizing: "Locking lights, shadows, and reflections…", loadingReady: "Everything is ready.",
    introFor: "For Lilith", introPoem: "Born beneath a Friday night sky.<br />Loved through every season.<br />Remembered forever.", introDates: "September 13, 2019 — May 27, 2026", introSubtitle: "A small place for a very big love.", introEnter: "Enter Lilith’s Museum", introSignature: "A small museum for a love too large to disappear.",
    hudTitle: "The Little Museum of Lilith", hudDates: "September 13, 2019 — May 27, 2026", starProgressLabel: "memories found",
    controlsTitle: "Move gently through the museum", controlsEyebrow: "How to visit", controlsWalk: "Walk", controlsLook: "Look around", controlsInteract: "Interact", controlsRelease: "Release cursor", controlsNote: "On touch devices, drag to look and use the on-screen controls.",
    brightnessTitles: ["Cinematic light", "Balanced light", "Bright light"], soundToggle: "Toggle sound", helpTitle: "Controls", languageLabel: "Language",
    interact: "Interact", viewMemory: "View memory", discoverMemory: "Discover memory", rememberStar: "Remember this star", leaveLight: "Leave a light for Lilith", readLetter: "Read the letter", openArchive: "Open the complete photo archive", petCat: (name) => `Pet ${name}`, enterThirteenth: "Enter the Thirteenth Room", starsRemaining: (n) => `Find ${n} more ${n === 1 ? "star" : "stars"}`,
    thirteenthOpen: "The Thirteenth Room has opened.", thirteenthAlreadyOpen: "The Thirteenth Room is open.", memoryRemainingToast: (n) => `${n} memory ${n === 1 ? "star remains" : "stars remain"}.`, petToast: (name) => `You pet ${name}.`,
    memoryNumber: (i) => `Memory ${String(i + 1).padStart(2, "0")} of 13`, keepExploring: "Keep exploring",
    archiveEyebrow: "Complete Collection", archiveTitle: "Lilith’s Photo Archive", archiveIntro: "Lilith’s photos and videos are preserved here. Select a memory to open it.", archiveCount: (n) => `${n} ${n === 1 ? "photograph" : "photographs"}`,
    viewHighRes: "View high resolution", addFavorite: "♡ Add to favorites", favoriteSaved: "♥ Saved to favorites", playAudio: "Play memory audio", stopAudio: "Stop audio", audioError: "The audio file could not be played.",
    letterEyebrow: "The Thirteenth Room", letterTitle: "A letter for Lilith", letterContent: museumData.personalLetter,
    gardenEyebrow: "Garden of Memories", gardenTitle: "Leave a light for Lilith", gardenIntro: "Every message becomes a new glowing star in the garden sky. It stays on this device.", gardenLabel: "Your message", gardenPlaceholder: "Thank you for choosing me.", placeStar: "Place a star", emptyGarden: "No lights placed yet. The first one can be yours.", gardenToast: "A colorful new star is pulsing in Lilith’s sky.",
    finalName: "Lilith", finalDates: "September 13, 2019 — May 27, 2026", finalParagraph1: "You were here.<br />You were loved.<br />You changed everything.<br />And nothing can erase that.", finalParagraph2: "Your life was not only the time between two dates.<br />It was every moment of love held between them.", finalStrong: "Loved forever. Forgotten never.", lookSky: "Look at the Sky", skyMessage: "Goodnight, Lilith.<br />The light you left behind is still here.", returnBeginning: "Return to the Beginning",
    sceneEntrancePhrase: "A small museum for a love too large to disappear.", sceneBeginningsTitle: "Room of Beginnings", sceneBeginningsSubtitle: "A rare date became the beginning of something extraordinarily beautiful.", sceneEverydayTitle: "The Magic of Ordinary Days", sceneEverydaySubtitle: "At the time, they seemed like ordinary moments. Now they are treasures.", scenePortraitsTitle: "Portraits of Lilith", scenePortraitsSubtitle: "Completely herself.", sceneFinalName: "Lilith", sceneThirteenth1: "Some lives are measured in years.", sceneThirteenth2: "Others are measured by how deeply they change us.", sceneThirteenth3: `Lilith  ·  ${museumData.identity.dates}`, labelReadLetter: "Read the letter", labelLeaveLight: "Leave a light", labelArchive: "Complete photo archive"
  }
};
let currentLang = localStorage.getItem(STORAGE.language) || "pt";
function langPack() { return I18N[currentLang] || I18N.pt; }
function bindLocalizedCanvas(mesh, factory) { localizedCanvasBindings.push({ mesh, factory }); refreshLocalizedCanvasBinding({ mesh, factory }); return mesh; }
function refreshLocalizedCanvasBinding(binding) {
  const texture = textCanvasTexture(binding.factory(currentLang));
  if (binding.mesh.material.map) binding.mesh.material.map.dispose();
  binding.mesh.material.map = texture;
  binding.mesh.material.needsUpdate = true;
}
function refreshLocalizedCanvases() { localizedCanvasBindings.forEach(refreshLocalizedCanvasBinding); }
function setHTML(selector, value) { const el = document.querySelector(selector); if (el) el.innerHTML = value; }
function setText(selector, value) { const el = document.querySelector(selector); if (el) el.textContent = value; }
function setButtonText(selector, value) { const el = document.querySelector(selector); if (el) el.textContent = value; }
let bootReady = false;
let shadowMapsFrozen = false;
const loadingManager = new THREE.LoadingManager();
const textureLoader = new THREE.TextureLoader(loadingManager);
const gltfLoader = new GLTFLoader(loadingManager);
const controls = new PointerLockControls(camera, document.body);
// Pointer lock can be refused (page embedded in a frame, or a request made right
// after the visitor pressed Esc). We ask for it ourselves, handle the refusal, and
// fall back to "drag with the mouse to look" so the visit always keeps working.
document.removeEventListener("pointerlockerror", controls._onPointerlockError);
let mouseLookFallback = false;
let mouseLookHintShown = false;
function enableMouseLookFallback() {
  if (touchMode) return;
  mouseLookFallback = true;
  document.body.classList.add("mouse-look");
  reticle.classList.remove("is-hidden");
  if (!mouseLookHintShown && started) {
    mouseLookHintShown = true;
    showToastMessage(currentLang === "pt" ? "Arraste com o mouse para olhar ao redor." : "Drag with the mouse to look around.", 3600);
  }
}
function requestLook() {
  if (touchMode || controls.isLocked) return;
  const target = controls.domElement;
  if (!target?.requestPointerLock) {
    enableMouseLookFallback();
    return;
  }
  try {
    const request = target.requestPointerLock({ unadjustedMovement: false });
    if (request && typeof request.catch === "function") request.catch(enableMouseLookFallback);
  } catch (error) {
    enableMouseLookFallback();
  }
}
document.addEventListener("pointerlockerror", enableMouseLookFallback);
const clock = new THREE.Clock();
const raycaster = new THREE.Raycaster();
raycaster.far = 4.6;

const keys = { forward: false, backward: false, left: false, right: false };
const interactionMeshes = [];
const animatedStars = [];
const decorativeParticles = [];
const fireflies = [];
let fireflySystem = null;
let gardenGrass = null;
let gardenScenery = null;
const lightStripTransforms = [];
const flowerInstanceData = { stems: [], lightPetals: [], darkPetals: [], centers: [] };
let flowerMeshes = [];
let candleSystem = null;
let lightStripMesh = null;
let blobShadowTexture = null;
const butterflies = [];
const gardenCompanions = [];
let gardenSocial = null;
const gardenUserStars = [];
const ceilingMeshes = [];
const finalConstellationStars = [];
const favorites = new Set(JSON.parse(localStorage.getItem(STORAGE.favorites) || "[]"));
const foundStars = new Set(JSON.parse(localStorage.getItem(STORAGE.stars) || "[]"));
const gardenNotes = JSON.parse(localStorage.getItem(STORAGE.garden) || "[]");

let activeInteraction = null;
let currentArtwork = null;
let currentRoom = null;
let roomCardTimer = null;
let started = false;
let modalOpen = false;
let finalSequenceStarted = false;
let skySequenceStarted = false;
let secretDoor = null;
let secretDoorLight = null;
let finalPortrait = null;
let finalPortraitLight = null;
let finalCeiling = null;
let constellationLine = null;
let currentAudio = null;
let toastTimer = null;
let interactionCheckTimer = 0;
let roomCheckTimer = 0;
let performanceFrames = 0;
let performanceWindow = 0;
let archiveRendered = false;
const brightnessLevels = [1.08, 1.35, 1.70];
let brightnessLevel = Number(localStorage.getItem("lilith-museum-brightness") ?? 1);
if (!Number.isInteger(brightnessLevel) || brightnessLevel < 0 || brightnessLevel >= brightnessLevels.length) brightnessLevel = 1;
renderer.toneMappingExposure = brightnessLevels[brightnessLevel];

const walkableRects = [
  { id: "entrance", minX: -7, maxX: 7, minZ: -7, maxZ: 7 },
  { id: "beginnings", minX: -25, maxX: -9, minZ: -7, maxZ: 7 },
  { id: "left-corridor", minX: -9.2, maxX: -6.8, minZ: -2, maxZ: 2 },
  { id: "everyday", minX: 9, maxX: 25, minZ: -7, maxZ: 7 },
  { id: "right-corridor", minX: 6.8, maxX: 9.2, minZ: -2, maxZ: 2 },
  { id: "portraits", minX: -10, maxX: 10, minZ: -27, maxZ: -11 },
  { id: "portrait-corridor", minX: -2, maxX: 2, minZ: -11.2, maxZ: -6.8 },
  { id: "garden", minX: -13, maxX: 13, minZ: -49, maxZ: -31 },
  { id: "garden-corridor", minX: -2, maxX: 2, minZ: -31.2, maxZ: -26.8 },
  { id: "final", minX: -9, maxX: 9, minZ: -69, maxZ: -53 },
  { id: "final-corridor", minX: -2, maxX: 2, minZ: -53.2, maxZ: -48.8 }
];

const staticCollisionCircles = [];
const companionCollisionRadius = 0.48;
const gardenBounds = { minX: -13, maxX: 13, minZ: -49, maxZ: -31 };

const roomZones = [
  { id: "beginnings", minX: -25, maxX: -9, minZ: -7, maxZ: 7 },
  { id: "everyday", minX: 9, maxX: 25, minZ: -7, maxZ: 7 },
  { id: "portraits", minX: -10, maxX: 10, minZ: -27, maxZ: -11 },
  { id: "garden", minX: -13, maxX: 13, minZ: -49, maxZ: -31 },
  { id: "final", minX: -9, maxX: 9, minZ: -69, maxZ: -53 },
  { id: "thirteenth", minX: 31, maxX: 47, minZ: -7, maxZ: 7 },
  { id: "entrance", minX: -7, maxX: 7, minZ: -7, maxZ: 7 }
];

const palette = {
  gold: 0xd7b46a,
  goldSoft: 0xf1dc9d,
  violet: 0x681b25,
  violetDeep: 0x380f14,
  wall: 0x382426,
  wallWarm: 0x3d2829,
  floor: 0x1e1516,
  cream: 0xe9dfcf,
  black: 0x080304
};

function updateLoadingProgress(loaded = 0, total = 1, label = null) {
  const strings = langPack();
  if (loadingKicker) loadingKicker.textContent = strings.loadingKicker;
  if (loadingTitle) loadingTitle.textContent = strings.loadingTitle;
  if (loadingStatus) loadingStatus.textContent = label || strings.loadingStatus;
  const ratio = total > 0 ? Math.max(.06, Math.min(1, loaded / total)) : .06;
  if (loadingProgress) loadingProgress.style.width = `${Math.round(ratio * 100)}%`;
}

async function finalizeBootScene() {
  if (bootReady) return;
  updateLoadingProgress(1, 1, langPack().loadingOptimizing);
  try {
    if (renderer.compileAsync) {
      await Promise.race([
        renderer.compileAsync(scene, camera),
        new Promise((resolve) => setTimeout(resolve, 4500))
      ]);
    } else renderer.compile(scene, camera);
  } catch (error) {
    console.warn("Shader warmup was not available.", error);
  }
  renderer.render(scene, camera);
  renderer.render(scene, camera);
  bootReady = true;
  if (enterButton) enterButton.disabled = false;
  updateLoadingProgress(1, 1, langPack().loadingReady);
  setTimeout(() => loadingScreen?.classList.add("is-hidden"), 220);
}

loadingManager.onStart = () => {
  updateLoadingProgress(0, 1, langPack().loadingStatus);
};
loadingManager.onProgress = (_url, loaded, total) => {
  updateLoadingProgress(loaded, total, langPack().loadingStatus);
};
loadingManager.onLoad = () => {
  requestAnimationFrame(() => finalizeBootScene());
};

function syncGraphics() {
  const q = activeGraphics();
  pixelRatioCap = q.dpr;
  renderer.setPixelRatio(Math.min(devicePixelRatio, pixelRatioCap));
  renderer.setSize(innerWidth, innerHeight, false);
  if (gardenGrass) gardenGrass.count = q.grass;
  if (fireflySystem) fireflySystem.coreMesh.count = fireflySystem.glowMesh.count = q.fireflies;
  if (petalSystem) petalSystem.mesh.count = q.petals;
  if (skyStarMaterial) skyStarMaterial.uniforms.uPixelRatio.value = renderer.getPixelRatio();
  if (gardenScenery) gardenScenery.uniforms.detail.value = q.water;
  performanceFrames = 0;
  performanceWindow = 0;
}
function labelGraphics() {
  if (!graphicsSelect) return;
  const pt = currentLang === "pt";
  const label = pt ? "Qualidade gráfica" : "Graphics quality";
  graphicsSelect.title = label;
  graphicsSelect.setAttribute("aria-label", label);
  const names = pt ? ["Auto", "Baixo", "Médio", "Alto"] : ["Auto", "Low", "Medium", "High"];
  const effective = activeGraphics() === graphicProfiles.low ? names[1] : names[2];
  [...graphicsSelect.options].forEach((option, i) => { option.textContent = i ? names[i] : names[i] + " (" + effective + ")"; });
  graphicsSelect.value = graphicsChoice;
}
function applyLanguage() {
  labelGraphics();
  const strings = langPack();
  document.documentElement.lang = currentLang === "pt" ? "pt-BR" : "en";
  if (languageButton) { languageButton.textContent = currentLang.toUpperCase(); languageButton.title = strings.languageLabel; languageButton.setAttribute("aria-label", strings.languageLabel); }
  updateLoadingProgress(loadingProgress?.style.width ? parseFloat(loadingProgress.style.width) / 100 : 0, 1, bootReady ? strings.loadingReady : langPack().loadingStatus);
  setText('.intro-step.step-1', strings.introFor);
  setHTML('.intro-step.step-2', strings.introPoem);
  setText('.intro-step.step-3', strings.introDates);
  setText('.intro-step.step-4', strings.introSubtitle);
  setButtonText('#enter-button', strings.introEnter);
  setText('.intro-signature', strings.introSignature);
  setText('.hud-title', strings.hudTitle);
  setText('.hud-dates', strings.hudDates);
  const bp = document.querySelector('#brightness-button');
  if (bp) { bp.title = strings.brightnessTitles[brightnessLevel]; bp.setAttribute('aria-label', strings.brightnessTitles[brightnessLevel]); }
  if (soundButton) { soundButton.title = strings.soundToggle; soundButton.setAttribute('aria-label', strings.soundToggle); }
  if (helpButton) { helpButton.title = strings.helpTitle; helpButton.setAttribute('aria-label', strings.helpTitle); }
  const spl = document.querySelector('.star-progress-label'); if (spl) spl.textContent = strings.starProgressLabel;
  const roomTexts = ROOM_TEXTS[currentLang] || ROOM_TEXTS.en;
  if (currentRoom && roomTexts[currentRoom]) {
    roomKicker.textContent = roomTexts[currentRoom].kicker;
    roomTitle.textContent = roomTexts[currentRoom].title;
    roomDescription.textContent = roomTexts[currentRoom].description;
    roomDate.textContent = (ROOM_DATES[currentLang] || ROOM_DATES.pt)[currentRoom] || "";
  }
  setButtonText('#memory-reveal .secondary-button', strings.keepExploring);
  setText('#archive-modal .eyebrow', strings.archiveEyebrow);
  setText('#archive-title', strings.archiveTitle);
  setText('.archive-intro', strings.archiveIntro);
  setText('#letter-modal .eyebrow', strings.letterEyebrow);
  setText('#letter-title', strings.letterTitle);
  letterContent.textContent = strings.letterContent;
  setText('#garden-modal .eyebrow', strings.gardenEyebrow);
  setText('#garden-title', strings.gardenTitle);
  const gardenIntro = document.querySelector('#garden-modal h2 + p'); if (gardenIntro) gardenIntro.textContent = strings.gardenIntro;
  const gardenLabel = document.querySelector('label[for="garden-message"]'); if (gardenLabel) gardenLabel.textContent = strings.gardenLabel;
  if (gardenMessage) gardenMessage.placeholder = strings.gardenPlaceholder;
  setButtonText('#garden-form .primary-button', strings.placeStar);
  setText('#help-modal .eyebrow', strings.controlsEyebrow);
  setText('#help-title', strings.controlsTitle);
  const controlsText = document.querySelectorAll('.controls-grid p');
  if (controlsText[0]) controlsText[0].textContent = strings.controlsWalk;
  if (controlsText[1]) controlsText[1].textContent = strings.controlsLook;
  if (controlsText[2]) controlsText[2].textContent = strings.controlsInteract;
  if (controlsText[3]) controlsText[3].textContent = strings.controlsRelease;
  const note = document.querySelector('.small-note'); if (note) note.textContent = strings.controlsNote;
  setText('.final-name', strings.finalName);
  setText('.final-dates', strings.finalDates);
  const finalParas = document.querySelectorAll('.final-lines p');
  if (finalParas[0]) finalParas[0].innerHTML = strings.finalParagraph1;
  if (finalParas[1]) finalParas[1].innerHTML = strings.finalParagraph2;
  const finalStrong = document.querySelector('.final-lines strong'); if (finalStrong) finalStrong.textContent = strings.finalStrong;
  setButtonText('#look-sky-button', strings.lookSky);
  setHTML('#sky-message p', strings.skyMessage);
  setButtonText('#return-button', strings.returnBeginning);
  if (archiveRendered) {
    archiveRendered = false;
    archiveGrid.replaceChildren();
    renderPhotoArchive();
  }
  if (fullscreenImageButton) fullscreenImageButton.textContent = strings.viewHighRes;
  if (currentArtwork) populateArtworkModal(currentArtwork);
  renderGardenMessages();
  refreshLocalizedCanvases();
  refreshWorldLabels();
  updateTouchLabels();
  updateInteractionPrompt();
}

function updateTouchLabels() {
  if (interactionKeycap) {
    interactionKeycap.textContent = touchMode ? (currentLang === "pt" ? "Toque" : "Tap") : "E";
  }
  if (mobileInteract) {
    const label = currentLang === "pt" ? "Ver" : "View";
    mobileInteract.textContent = label;
    mobileInteract.setAttribute("aria-label", currentLang === "pt" ? "Interagir ou ver memória" : "Interact or view memory");
  }
}

function enableTouchMode() {
  if (touchMode) return;
  touchMode = true;
  document.body.classList.add("touch-mode");
  if (controls.isLocked) controls.unlock();
  if (started && mobileControls) mobileControls.setAttribute("aria-hidden", "false");
  reticle?.classList.remove("is-hidden");
  updateTouchLabels();
}


const PT_EXACT_TRANSLATIONS = new Map([
  ["A small museum for a love too large to disappear.", "Um pequeno museu para um amor grande demais para desaparecer."],
  ["She was born on a Friday the 13th, as if the universe already knew she would be unforgettable.", "Ela nasceu numa sexta-feira 13, como se o universo já soubesse que seria inesquecível."],
  ["This museum was created to preserve the life of Lilith — her expressions, her habits, her favorite places, the ordinary moments that became precious, and the love that remains after goodbye.", "Este museu foi criado para preservar a vida da Lilith — suas expressões, seus hábitos, seus lugares favoritos, os momentos comuns que se tornaram preciosos e o amor que permanece depois da despedida."],
  ["Loved forever. Forgotten never.", "Amada para sempre. Esquecida jamais."],
  ["Your life was not only the time between two dates. It was every moment of love held between them.", "Sua vida não foi apenas o tempo entre duas datas. Foi cada momento de amor guardado entre elas."],
  ["Some lives are measured in years. Others are measured by how deeply they change us.", "Algumas vidas são medidas em anos. Outras, pela profundidade com que nos mudam."],
  ["A quiet portrait for the most intimate room in the museum.", "Um retrato silencioso para a sala mais íntima do museu."],

  ["One of Her First Photographs", "Uma das primeiras fotos dela"],
  ["A glimpse of Lilith in her first months.", "Um registro dos primeiros meses da Lilith."],
  ["Early December 2019 (approximate)", "Início de dezembro de 2019 (data aproximada)"],
  ["Friday the Thirteenth", "Sexta-feira 13"],
  ["The Day Lilith Arrived", "O Dia em que Lilith Chegou"],
  ["Her First Home", "Seu Primeiro Lar"],
  ["The Beginning of Everything", "O Começo de Tudo"],
  ["Tiny Paws", "Patinhas Pequenas"],
  ["The First Photograph", "A Primeira Fotografia"],
  ["Her Favorite View", "Sua Vista Favorita"],
  ["Her Little Tower", "Sua Pequena Torre"],
  ["The Window Ritual", "O Ritual da Janela"],
  ["The Sound of Home", "O Som de Casa"],
  ["Her Chosen Place", "O Lugar Escolhido por Ela"],
  ["Dinner Negotiations", "Negociações do Jantar"],
  ["Her Eyes", "Seus Olhos"],
  ["Queen of the House", "Rainha da Casa"],
  ["Soft Paws", "Patinhas Macias"],
  ["The Night Cat", "A Gata da Noite"],
  ["A Quiet Afternoon", "Uma Tarde Tranquila"],
  ["Her Favorite Corner", "Seu Cantinho Favorito"],
  ["Lilith in the Light", "Lilith na Luz"],
  ["The Look", "O Olhar"],
  ["December Child", "Filha de Dezembro"],
  ["Completely Herself", "Completamente Ela"],

  ["A rare beginning beneath a Friday night sky.", "Um começo raro sob um céu de sexta-feira à noite."],
  ["One of Lilith’s earliest preserved photographs — the beginning of a life that would fill the home with presence.", "Uma das primeiras fotografias preservadas da Lilith — o início de uma vida que preencheria a casa com sua presença."],
  ["The first days before every corner became hers.", "Os primeiros dias, antes de cada canto se tornar dela."],
  ["A tiny black kitten, already carrying the gaze and confidence that would become unmistakably Lilith.", "Uma gatinha preta minúscula, já carregando o olhar e a confiança que se tornariam inconfundivelmente Lilith."],
  ["Small paws learning every corner.", "Patinhas pequenas conhecendo cada canto."],
  ["The rooms were still new to her, but she was already beginning to transform them into home.", "Os cômodos ainda eram novos para ela, mas ela já começava a transformá-los em lar."],
  ["Before the routines, before the favorite places — the beginning.", "Antes das rotinas, antes dos lugares favoritos — o começo."],
  ["An early memory of Lilith discovering comfort, company, and the places where she belonged.", "Uma memória antiga da Lilith descobrindo conforto, companhia e os lugares aos quais pertencia."],
  ["Proof that a small presence can fill an entire home.", "A prova de que uma pequena presença pode preencher uma casa inteira."],
  ["A young Lilith, curious and completely at ease in the ordinary spaces that became part of her story.", "Uma Lilith jovem, curiosa e totalmente à vontade nos espaços comuns que se tornaram parte de sua história."],
  ["The first preserved pieces of a life deeply loved.", "Os primeiros fragmentos preservados de uma vida profundamente amada."],
  ["The earliest chapter of the archive: small moments that now hold an entire world of affection.", "O capítulo mais antigo do arquivo: pequenos momentos que agora guardam um mundo inteiro de afeto."],

  ["A window could become a whole afternoon.", "Uma janela podia se transformar em uma tarde inteira."],
  ["Lilith watched the world with complete attention, turning a simple window into one of the home’s most important places.", "Lilith observava o mundo com atenção absoluta, transformando uma janela simples em um dos lugares mais importantes da casa."],
  ["A high place for observing everything.", "Um lugar alto para observar tudo."],
  ["She found comfort in being close and just above the room, quietly aware of every movement around her.", "Ela encontrava conforto ficando por perto e um pouco acima do cômodo, atenta em silêncio a cada movimento ao redor."],
  ["Outside was interesting. Her presence inside mattered more.", "Lá fora era interessante. A presença dela aqui dentro importava mais."],
  ["One of the many ordinary scenes that became part of the rhythm of home.", "Uma das muitas cenas comuns que passaram a fazer parte do ritmo da casa."],
  ["Rest, warmth, and the soft certainty that she was nearby.", "Descanso, aconchego e a doce certeza de que ela estava por perto."],
  ["The quiet moments — sleeping, breathing, purring — were part of the house’s everyday soundtrack.", "Os momentos silenciosos — dormindo, respirando, ronronando — faziam parte da trilha sonora cotidiana da casa."],
  ["Every soft surface eventually became hers.", "Toda superfície macia acabava se tornando dela."],
  ["Lilith had a talent for finding the exact place where comfort, warmth, and company met.", "Lilith tinha o talento de encontrar o ponto exato onde conforto, calor e companhia se encontravam."],
  ["She had a system. Everyone else had instructions.", "Ela tinha um sistema. Todo o resto recebia instruções."],
  ["The bowls, the look, and the unmistakable expectation that dinner should happen on Lilith’s schedule.", "Os potes, o olhar e a expectativa inconfundível de que o jantar deveria acontecer no horário da Lilith."],

  ["The look that seemed to contain an entire private world.", "O olhar que parecia conter um mundo particular inteiro."],
  ["A portrait centered on Lilith’s direct, luminous gaze — alert, elegant, and completely her own.", "Um retrato centrado no olhar direto e luminoso da Lilith — atento, elegante e inteiramente dela."],
  ["Not a title granted. A fact observed.", "Não era um título concedido. Era um fato observado."],
  ["Lilith sitting with the natural confidence of someone who never needed permission to belong.", "Lilith sentada com a confiança natural de quem nunca precisou de permissão para pertencer."],
  ["Peace could take the shape of a sleeping cat.", "A paz podia ter a forma de uma gata dormindo."],
  ["A close, quiet portrait preserving the softness of her paws, fur, and complete trust.", "Um retrato próximo e silencioso, preservando a maciez de suas patas, de seu pelo e de sua confiança completa."],
  ["At home beneath red light and quiet rooms.", "Em casa, sob a luz vermelha e entre cômodos silenciosos."],
  ["A mysterious little portrait that fits the rare Friday-night sky woven through Lilith’s story.", "Um pequeno retrato misterioso que combina com o raro céu de sexta-feira à noite entrelaçado à história da Lilith."],
  ["Nothing happened, and everything mattered.", "Nada aconteceu, e tudo importava."],
  ["One of the ordinary afternoons that now feels precious simply because Lilith was there.", "Uma das tardes comuns que agora parece preciosa simplesmente porque Lilith estava ali."],
  ["The geography of comfort.", "A geografia do conforto."],
  ["A familiar blanket, a familiar room, and Lilith making the place feel complete.", "Uma manta familiar, um cômodo familiar e Lilith fazendo o lugar parecer completo."],
  ["Warm light finding every detail.", "A luz quente encontrando cada detalhe."],
  ["A late portrait full of softness and presence, preserving the way she rested inside the life built around her.", "Um retrato tardio cheio de delicadeza e presença, preservando a maneira como ela descansava dentro da vida construída ao seu redor."],
  ["A complete sentence without a sound.", "Uma frase completa sem nenhum som."],
  ["Alert ears, bright eyes, and the unmistakable expression that made Lilith impossible to confuse with anyone else.", "Orelhas atentas, olhos brilhantes e a expressão inconfundível que tornava impossível confundir Lilith com qualquer outra gata."],
  ["Born beneath a rare Friday sky.", "Nascida sob um raro céu de sexta-feira."],
  ["A curled, peaceful Lilith — quiet, mysterious, and beautiful in the season that always belonged to her.", "Lilith encolhida e serena — silenciosa, misteriosa e linda na estação que sempre pertenceu a ela."],
  ["No performance. No explanation. Lilith.", "Sem atuação. Sem explicação. Lilith."],
  ["A final portrait in the gallery celebrating the companionship, routines, and home she shared with those around her.", "Um retrato final na galeria, celebrando a companhia, as rotinas e o lar que ela compartilhou com quem estava ao seu redor."],

  ["Early photograph · date not confirmed", "Fotografia antiga · data não confirmada"],
  ["A photograph preserved in Lilith’s complete collection.", "Uma fotografia preservada na coleção completa da Lilith."],
  ["One of the ordinary, affectionate moments carried into this museum so it can remain visible.", "Um dos momentos comuns e carinhosos trazidos para este museu para que permaneça visível."],
  ["Memory", "Memória"]
]);

const PT_MEMORY_STARS = [
  { title: "O dia em que ela chegou", message: "O início de uma nova forma de lar — uma que incluía seus passos, seu olhar e a certeza silenciosa de que ela pertencia àquele lugar." },
  { title: "Seu lugar favorito para dormir", message: "Um pequeno lugar se tornou importante simplesmente porque Lilith o escolheu repetidas vezes." },
  { title: "A expressão que fazia ao pedir comida", message: "Um olhar tão específico que não precisava de tradução, negociação e muito menos demora." },
  { title: "O som do seu ronronar", message: "Um pequeno motor de conforto — a prova de que a paz podia ter som." },
  { title: "Seu brinquedo favorito", message: "O objeto importava menos do que a seriedade com que ela transformava a brincadeira em um ritual particular." },
  { title: "A forma como olhava pela janela", message: "Observando um mundo que não podia explicar, enquanto tornava completo o cômodo atrás dela." },
  { title: "Seu hábito mais engraçado", message: "O pequeno ritual que não fazia sentido para mais ninguém e fazia todo sentido porque era dela." },
  { title: "O lugar onde se sentia mais segura", message: "Segurança não era apenas um lugar. Era a confiança que ela oferecia e o amor construído ao seu redor." },
  { title: "A forma como pedia carinho", message: "Nunca exatamente um pedido. Mais como um lembrete gentil de que o amor tinha hora marcada." },
  { title: "Uma fotografia que captura sua personalidade", message: "Um único quadro guardando confiança, ternura, curiosidade e o fato inconfundível de ser Lilith." },
  { title: "Um dia comum e silencioso", message: "Nada extraordinário aconteceu — e é por isso que a memória agora parece inestimável." },
  { title: "A última fotografia", message: "Não um fim, mas a última página visível de uma história que continua dentro de todos que a amaram." },
  { title: "O amor que nunca partiu", message: "O luto mudou os cômodos. O amor permaneceu em todos eles." }
];

const PT_MONTHS = {
  January: "janeiro", February: "fevereiro", March: "março", April: "abril", May: "maio", June: "junho",
  July: "julho", August: "agosto", September: "setembro", October: "outubro", November: "novembro", December: "dezembro"
};

function translateDateToPortuguese(value) {
  if (!value || currentLang !== "pt") return value || "";
  if (PT_EXACT_TRANSLATIONS.has(value)) return PT_EXACT_TRANSLATIONS.get(value);
  const full = value.match(/^(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{1,2}),\s+(\d{4})$/);
  if (full) return `${Number(full[2])} de ${PT_MONTHS[full[1]]} de ${full[3]}`;
  return value;
}

function translateMuseumText(value) {
  if (!value || currentLang !== "pt") return value || "";
  if (PT_EXACT_TRANSLATIONS.has(value)) return PT_EXACT_TRANSLATIONS.get(value);
  const videoMatch = value.match(/^Archive Video\s+(\d+)$/);
  if (videoMatch) return `Vídeo do Arquivo ${videoMatch[1]}`;
  const archiveMatch = value.match(/^Archive Memory\s+(\d+)$/);
  if (archiveMatch) return `Memória do Arquivo ${archiveMatch[1]}`;
  return value;
}

function localizedItem(item) {
  if (!item || currentLang !== "pt") return item;
  return {
    ...item,
    title: translateMuseumText(item.title),
    date: translateDateToPortuguese(item.date),
    caption: translateMuseumText(item.caption),
    memory: translateMuseumText(item.memory)
  };
}

function localizedMemoryStar(index) {
  return currentLang === "pt" ? PT_MEMORY_STARS[index] : museumData.memoryStars[index];
}

const CAT_MEOW_SOURCES = {
  Lilith: [
    "./audio/lilith-meow-1.mp3",
    "./audio/lilith-meow-2.mp3",
    "./audio/lilith-meow-3.mp3",
    "./audio/lilith-meow-4.mp3",
    "./audio/lilith-meow-5.mp3",
    "./audio/lilith-meow-6.mp3"
  ],
  Pietro: ["./audio/pietro-meow.mp3"],
  Apollo: []
};
const catMeowPlayers = new Map();
let activeRecordedMeow = null;

function prepareRecordedMeows() {
  Object.entries(CAT_MEOW_SOURCES).forEach(([name, sources]) => {
    catMeowPlayers.set(name, sources.map((source) => {
      const audio = new Audio(source);
      audio.preload = "auto";
      audio.volume = name === "Lilith" ? .95 : .9;
      return audio;
    }));
  });
}

function stopRecordedMeows() {
  if (activeRecordedMeow) {
    activeRecordedMeow.pause();
    activeRecordedMeow.currentTime = 0;
    activeRecordedMeow = null;
  }
}

function playRecordedCatMeow(name) {
  if (!ambientAudio.enabled) return false;
  const players = catMeowPlayers.get(name) || [];
  if (!players.length) return false;
  stopRecordedMeows();
  const selected = players[Math.floor(Math.random() * players.length)];
  selected.currentTime = 0;
  activeRecordedMeow = selected;
  selected.onended = () => { if (activeRecordedMeow === selected) activeRecordedMeow = null; };
  selected.play().catch(() => {
    if (activeRecordedMeow === selected) activeRecordedMeow = null;
    ambientAudio.playMeow(name.length);
  });
  return true;
}

class AmbientAudio {
  constructor() {
    this.context = null;
    this.master = null;
    this.purrGain = null;
    this.enabled = true;
  }

  start() {
    if (this.context) {
      this.context.resume();
      return;
    }
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    this.context = new AudioContext();
    this.master = this.context.createGain();
    this.master.gain.value = 0.18;
    this.master.connect(this.context.destination);

    const low = this.context.createOscillator();
    const lowGain = this.context.createGain();
    low.type = "sine";
    low.frequency.value = 54;
    lowGain.gain.value = 0.018;
    low.connect(lowGain).connect(this.master);
    low.start();

    const high = this.context.createOscillator();
    const highGain = this.context.createGain();
    high.type = "sine";
    high.frequency.value = 108.7;
    highGain.gain.value = 0.008;
    high.connect(highGain).connect(this.master);
    high.start();

    const noiseBuffer = this.context.createBuffer(1, this.context.sampleRate * 3, this.context.sampleRate);
    const channel = noiseBuffer.getChannelData(0);
    for (let i = 0; i < channel.length; i++) channel[i] = (Math.random() * 2 - 1) * 0.22;
    const noise = this.context.createBufferSource();
    const filter = this.context.createBiquadFilter();
    const noiseGain = this.context.createGain();
    noise.buffer = noiseBuffer;
    noise.loop = true;
    filter.type = "lowpass";
    filter.frequency.value = 520;
    noiseGain.gain.value = 0.015;
    noise.connect(filter).connect(noiseGain).connect(this.master);
    noise.start();

    const purrCarrier = this.context.createOscillator();
    const purrMod = this.context.createOscillator();
    const purrModGain = this.context.createGain();
    this.purrGain = this.context.createGain();
    purrCarrier.type = "sine";
    purrCarrier.frequency.value = 28;
    purrMod.type = "sine";
    purrMod.frequency.value = 3.2;
    purrModGain.gain.value = 0.02;
    this.purrGain.gain.value = 0;
    purrMod.connect(purrModGain).connect(this.purrGain.gain);
    purrCarrier.connect(this.purrGain).connect(this.master);
    purrCarrier.start();
    purrMod.start();
  }

  setPurr(active) {
    if (!this.context || !this.purrGain) return;
    this.purrGain.gain.cancelScheduledValues(this.context.currentTime);
    this.purrGain.gain.linearRampToValueAtTime(active ? 0.035 : 0, this.context.currentTime + 1.2);
  }

  playMeow(variation = 0) {
    if (!this.enabled) return;
    if (!this.context) this.start();
    if (!this.context || !this.master) return;
    const now = this.context.currentTime;

    const voice = this.context.createOscillator();
    const body = this.context.createOscillator();
    const tone = this.context.createBiquadFilter();
    const filter = this.context.createBiquadFilter();
    const gain = this.context.createGain();

    voice.type = variation % 2 === 0 ? "triangle" : "sine";
    body.type = "sine";
    tone.type = "bandpass";
    tone.Q.value = 0.8;
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(2200, now);
    filter.frequency.exponentialRampToValueAtTime(980, now + 0.26);

    const startPitch = 760 + Math.random() * 90;
    const middlePitch = 560 + Math.random() * 55;
    const endPitch = 430 + Math.random() * 30;

    voice.frequency.setValueAtTime(startPitch, now);
    voice.frequency.exponentialRampToValueAtTime(middlePitch, now + 0.08);
    voice.frequency.exponentialRampToValueAtTime(endPitch, now + 0.29);

    body.frequency.setValueAtTime(startPitch * 0.5, now);
    body.frequency.exponentialRampToValueAtTime(middlePitch * 0.52, now + 0.08);
    body.frequency.exponentialRampToValueAtTime(endPitch * 0.48, now + 0.29);

    tone.frequency.setValueAtTime(980, now);
    tone.frequency.exponentialRampToValueAtTime(760, now + 0.14);
    tone.frequency.exponentialRampToValueAtTime(620, now + 0.3);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.06, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.026, now + 0.17);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);

    voice.connect(tone);
    body.connect(tone);
    tone.connect(filter).connect(gain).connect(this.master);
    voice.start(now);
    body.start(now);
    voice.stop(now + 0.4);
    body.stop(now + 0.4);
  }

  playApolloMeow() {
    if (!this.enabled) return;
    if (!this.context) this.start();
    if (!this.context || !this.master) return;
    if (Math.random() < 0.5) this.playApolloSpectralMeow();
    else this.playApolloGlottalMeow();
  }

  playApolloSpectralMeow() {
    const audioCtx = this.context;
    const now = audioCtx.currentTime;
    const duration = 0.6;
    const sampleCount = Math.floor(audioCtx.sampleRate * duration);
    const buffer = audioCtx.createBuffer(1, sampleCount, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    const sampleRate = audioCtx.sampleRate;
    const pitchScale = 0.97 + Math.random() * 0.06;
    let phase = 0;

    const h1 = 1.0;
    const h2 = 0.75;
    const h3 = 0.45;
    const h4 = 0.28;
    const h5 = 0.15;

    for (let i = 0; i < sampleCount; i++) {
      const t = i / sampleRate;
      let f0 = 410;
      if (t < 0.12) {
        f0 = 410 + 110 * Math.sin((t / 0.12) * (Math.PI / 2));
      } else if (t < 0.35) {
        f0 = 520 - 20 * ((t - 0.12) / 0.23);
      } else {
        const decline = (t - 0.35) / (duration - 0.35);
        f0 = 500 - 210 * Math.pow(decline, 2);
      }

      const microTremor = Math.sin(2 * Math.PI * 65 * t) * (1 - t / duration);
      const chaoticNoise = (Math.random() * 2 - 1) * 0.4;
      f0 = (f0 + microTremor * 3.5 + chaoticNoise * 1.5) * pitchScale;
      phase += (2 * Math.PI * f0) / sampleRate;

      let vocal = Math.sin(phase) * h1
        + Math.sin(phase * 2) * h2
        + Math.sin(phase * 3) * h3
        + Math.sin(phase * 4) * h4
        + Math.sin(phase * 5) * h5;
      vocal = Math.tanh(vocal * 1.1);
      const nasalBreath = (Math.random() * 2 - 1) * 0.025 * Math.sin(phase * 0.5);

      let envelope = 0;
      if (t < 0.06) envelope = Math.pow(t / 0.06, 2);
      else if (t < 0.4) envelope = 0.85 + 0.15 * Math.sin((t - 0.06) * 4);
      else envelope = 0.85 * (1 - (t - 0.4) / (duration - 0.4));

      data[i] = Math.max(-1, Math.min(1, (vocal + nasalBreath) * envelope * 0.35));
    }

    const source = audioCtx.createBufferSource();
    source.buffer = buffer;
    const filter = audioCtx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(2400, now);
    filter.frequency.exponentialRampToValueAtTime(1100, now + duration);
    const output = audioCtx.createGain();
    output.gain.setValueAtTime(0.9, now);
    source.connect(filter).connect(output).connect(this.master);
    source.start(now);
  }

  playApolloGlottalMeow() {
    const audioCtx = this.context;
    const now = audioCtx.currentTime;
    const duration = 0.65;
    const sampleCount = Math.floor(audioCtx.sampleRate * duration);
    const buffer = audioCtx.createBuffer(1, sampleCount, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    const sampleRate = audioCtx.sampleRate;
    const pitchScale = 0.97 + Math.random() * 0.06;
    let phase = 0;

    for (let i = 0; i < sampleCount; i++) {
      const t = i / sampleRate;
      let f0 = 380;
      if (t < 0.15) f0 = 380 + 150 * (t / 0.15);
      else if (t < 0.35) f0 = 530;
      else {
        const fall = (t - 0.35) / (duration - 0.35);
        f0 = 530 - 270 * Math.pow(fall, 1.5);
      }
      f0 = (f0 + Math.sin(2 * Math.PI * 45 * t) * 1.5) * pitchScale;
      phase += (2 * Math.PI * f0) / sampleRate;

      const nasalResonance = Math.sin(phase) * Math.exp(-0.00035 * phase);
      const vocalPulse = Math.sin(phase) + 0.6 * Math.sin(2 * phase) + 0.3 * Math.sin(3 * phase);
      const breathNoise = (Math.random() * 2 - 1) * 0.015;
      const volume = t < 0.05 ? t / 0.05 : Math.exp(-4 * (t - 0.05));
      data[i] = Math.max(-1, Math.min(1, ((vocalPulse * 0.7 + nasalResonance * 0.3) + breathNoise) * volume * 0.62));
    }

    const source = audioCtx.createBufferSource();
    source.buffer = buffer;
    const filter = audioCtx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(3200, now);
    filter.frequency.exponentialRampToValueAtTime(1400, now + duration);
    const output = audioCtx.createGain();
    output.gain.setValueAtTime(0.72, now);
    source.connect(filter).connect(output).connect(this.master);
    source.start(now);
  }

  toggle() {
    this.enabled = !this.enabled;
    if (!this.enabled) stopRecordedMeows();
    if (this.master && this.context) {
      this.master.gain.cancelScheduledValues(this.context.currentTime);
      this.master.gain.linearRampToValueAtTime(this.enabled ? 0.18 : 0, this.context.currentTime + 0.25);
    }
    soundButton.textContent = this.enabled ? "♪" : "×";
    soundButton.title = this.enabled ? "Mute sound" : "Enable sound";
  }
}

const ambientAudio = new AmbientAudio();
prepareRecordedMeows();

function roundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
}

function createPlaceholderCanvas(title, subtitle = "The Little Museum of Lilith", landscape = false) {
  const canvasEl = document.createElement("canvas");
  canvasEl.width = landscape ? 800 : 600;
  canvasEl.height = landscape ? 520 : 750;
  const ctx = canvasEl.getContext("2d");
  const w = canvasEl.width;
  const h = canvasEl.height;

  const gradient = ctx.createLinearGradient(0, 0, w, h);
  gradient.addColorStop(0, "#141113");
  gradient.addColorStop(.55, "#080708");
  gradient.addColorStop(1, "#030303");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);

  const moonGradient = ctx.createRadialGradient(w * .65, h * .27, 4, w * .65, h * .27, w * .2);
  moonGradient.addColorStop(0, "rgba(246,229,183,.3)");
  moonGradient.addColorStop(1, "rgba(246,229,183,0)");
  ctx.fillStyle = moonGradient;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = "rgba(242,220,157,.9)";
  for (let i = 0; i < 13; i++) {
    const angle = i * 2.399;
    const radius = 70 + i * 18;
    const x = w * .65 + Math.cos(angle) * radius;
    const y = h * .27 + Math.sin(angle) * radius * .6;
    ctx.beginPath();
    ctx.arc(x, y, i % 3 === 0 ? 3 : 1.7, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.save();
  ctx.translate(w / 2, h * .49);
  ctx.strokeStyle = "rgba(242,220,157,.75)";
  ctx.fillStyle = "rgba(8,3,4,.78)";
  ctx.lineWidth = Math.max(5, w * .006);
  ctx.beginPath();
  ctx.moveTo(-w * .16, -h * .05);
  ctx.lineTo(-w * .11, -h * .18);
  ctx.lineTo(-w * .03, -h * .1);
  ctx.quadraticCurveTo(w * .08, -h * .13, w * .17, -h * .03);
  ctx.lineTo(w * .21, -h * .18);
  ctx.lineTo(w * .28, -h * .03);
  ctx.quadraticCurveTo(w * .31, h * .1, w * .22, h * .18);
  ctx.quadraticCurveTo(w * .1, h * .29, -w * .05, h * .24);
  ctx.quadraticCurveTo(-w * .21, h * .18, -w * .21, h * .03);
  ctx.quadraticCurveTo(-w * .21, -h * .01, -w * .16, -h * .05);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.textAlign = "center";
  ctx.fillStyle = "#f4ecdf";
  ctx.font = `500 ${Math.round(w * .07)}px Georgia`;
  const titleLines = wrapCanvasText(ctx, title, w * .78);
  const titleY = h * .77 - (titleLines.length - 1) * w * .04;
  titleLines.forEach((line, i) => ctx.fillText(line, w / 2, titleY + i * w * .08));

  ctx.fillStyle = "rgba(215,180,106,.85)";
  ctx.font = `500 ${Math.round(w * .019)}px Arial`;
  ctx.letterSpacing = "3px";
  ctx.fillText(subtitle.toUpperCase(), w / 2, h * .91);

  roundedRect(ctx, w * .07, h * .06, w * .86, h * .88, 18);
  ctx.strokeStyle = "rgba(215,180,106,.22)";
  ctx.lineWidth = 2;
  ctx.stroke();

  return canvasEl;
}

function wrapCanvasText(ctx, text, maxWidth) {
  const words = text.split(" ");
  const lines = [];
  let line = "";
  words.forEach((word) => {
    const test = `${line}${word} `;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line.trim());
      line = `${word} `;
    } else {
      line = test;
    }
  });
  if (line) lines.push(line.trim());
  return lines;
}

function canvasTexture(canvasEl) {
  const texture = new THREE.CanvasTexture(canvasEl);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), lowPowerDevice ? 2 : 4);
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  return texture;
}

function textCanvasTexture(canvasEl) {
  const texture = new THREE.CanvasTexture(canvasEl);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), lowPowerDevice ? 8 : 16);
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

const materialTextureCache = new Map();

function hexToRgb(hex) {
  return { r: (hex >> 16) & 255, g: (hex >> 8) & 255, b: hex & 255 };
}

function shiftHex(hex, amount = 0) {
  const { r, g, b } = hexToRgb(hex);
  const shift = (value) => Math.max(0, Math.min(255, Math.round(value + 255 * amount)));
  return `rgb(${shift(r)}, ${shift(g)}, ${shift(b)})`;
}

function proceduralTexture(key, width, height, repeatX, repeatY, draw) {
  if (materialTextureCache.has(key)) return materialTextureCache.get(key);
  const canvasEl = document.createElement("canvas");
  canvasEl.width = width;
  canvasEl.height = height;
  const ctx = canvasEl.getContext("2d");
  draw(ctx, width, height);
  const texture = canvasTexture(canvasEl);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  materialTextureCache.set(key, texture);
  return texture;
}

function createWallTexture(color) {
  return proceduralTexture(`wall-${color}`, 384, 384, 3, 2.2, (ctx, w, h) => {
    const gradient = ctx.createLinearGradient(0, 0, 0, h);
    gradient.addColorStop(0, shiftHex(color, .018));
    gradient.addColorStop(.28, shiftHex(color, .028));
    gradient.addColorStop(.72, shiftHex(color, -.014));
    gradient.addColorStop(1, shiftHex(color, .018));
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 2600; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const a = .02 + Math.random() * .05;
      ctx.fillStyle = `rgba(255,255,255,${a})`;
      ctx.fillRect(x, y, 1, 1);
    }

    for (let i = 0; i < 70; i++) {
      const x = Math.random() * w;
      const alpha = .02 + Math.random() * .03;
      ctx.fillStyle = `rgba(0,0,0,${alpha})`;
      ctx.fillRect(x, 0, 1 + Math.random() * 2, h);
    }

    // Soft woven damask, staggered so a repeated tile does not look like a grid.
    for (let row = -1; row <= 4; row++) {
      for (let col = -1; col <= 4; col++) {
        const cx = col*w/4 + (row%2)*w/8, cy = row*h/4;
        ctx.save(); ctx.translate(cx,cy);
        for(let leaf=0;leaf<4;leaf++) {
          ctx.rotate(Math.PI/2);
          ctx.beginPath();ctx.moveTo(0,0);
          ctx.bezierCurveTo(-12,-8,-10,-19,0,-27);
          ctx.bezierCurveTo(10,-19,12,-8,0,0);
          ctx.strokeStyle="rgba(243,217,201,.14)";ctx.lineWidth=1.0;ctx.stroke();
          ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(-2,-13,0,-21);
          ctx.strokeStyle="rgba(244,215,195,.10)";ctx.stroke();
        }
        ctx.restore();
      }
    }
    for (let y = 56; y < h; y += 86) {
      ctx.strokeStyle = 'rgba(255,255,255,0.035)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y + Math.random() * 2);
      ctx.stroke();
    }
  });
}

function createFloorTexture(color) {
  return proceduralTexture(`floor-${color}`, 512, 512, 2.2, 2.2, (ctx, w, h) => {
    ctx.fillStyle = shiftHex(color, -.02);
    ctx.fillRect(0, 0, w, h);

    const tileW = w / 4;
    const tileH = h / 4;
    for (let iy = 0; iy < 4; iy++) {
      for (let ix = 0; ix < 4; ix++) {
        const x = ix * tileW;
        const y = iy * tileH;
        ctx.fillStyle = shiftHex(color, ((ix + iy) % 2 === 0 ? .035 : -.025));
        ctx.fillRect(x, y, tileW, tileH);

        for (let s = 0; s < 140; s++) {
          ctx.fillStyle = `rgba(255,255,255,${0.01 + Math.random() * .02})`;
          ctx.fillRect(x + Math.random() * tileW, y + Math.random() * tileH, 1, 1);
        }

        ctx.strokeStyle = 'rgba(25,16,14,0.48)';
        ctx.lineWidth = 1.8;
        ctx.strokeRect(x + 1, y + 1, tileW - 2, tileH - 2);
        ctx.strokeStyle = 'rgba(236,209,176,0.17)';
        ctx.lineWidth = .8;
        ctx.strokeRect(x + .5, y + .5, tileW - 1, tileH - 1);
      }
    }

    // Marble veining: fine gold and pale threads drifting across the slabs.
    for (let v = 0; v < 7; v++) {
      let x = Math.random() * w;
      let y = Math.random() * h;
      const gold = v % 3 === 0;
      ctx.strokeStyle = gold ? "rgba(214,176,104,0.16)" : "rgba(255,240,236,0.07)";
      ctx.lineWidth = gold ? 1.2 : .8 + Math.random() * 1.4;
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let k = 0; k < 6; k++) {
        const nx = x + (Math.random() - .3) * 140;
        const ny = y + (Math.random() - .5) * 120;
        ctx.quadraticCurveTo(x + (Math.random() - .5) * 90, y + (Math.random() - .5) * 90, nx, ny);
        x = nx;
        y = ny;
      }
      ctx.stroke();
    }

    const shine = ctx.createLinearGradient(0, 0, w, h);
    shine.addColorStop(0, 'rgba(255,255,255,0.08)');
    shine.addColorStop(.25, 'rgba(255,255,255,0)');
    shine.addColorStop(.55, 'rgba(255,255,255,0.03)');
    shine.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = shine;
    ctx.fillRect(0, 0, w, h);
  });
}

function createCeilingTexture(color) {
  return proceduralTexture(`ceiling-${color}`, 256, 256, 2.5, 2.5, (ctx, w, h) => {
    ctx.fillStyle = shiftHex(color, 0);
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 1200; i++) {
      const alpha = .01 + Math.random() * .018;
      ctx.fillStyle = `rgba(255,255,255,${alpha})`;
      ctx.fillRect(Math.random() * w, Math.random() * h, 1, 1);
    }
  });
}

function createTextCanvas(lines, options = {}) {
  const logicalWidth = options.width || 1500;
  const logicalHeight = options.height || 520;
  const resolutionScale = options.resolutionScale || (lowPowerDevice ? 1.5 : 2.1);
  const canvasEl = document.createElement("canvas");
  canvasEl.width = Math.round(logicalWidth * resolutionScale);
  canvasEl.height = Math.round(logicalHeight * resolutionScale);
  const ctx = canvasEl.getContext("2d", { alpha: true });
  ctx.setTransform(resolutionScale, 0, 0, resolutionScale, 0, 0);
  ctx.clearRect(0, 0, logicalWidth, logicalHeight);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  let cursorY = options.startY || logicalHeight * .3;
  lines.forEach((entry) => {
    const cfg = typeof entry === "string" ? { text: entry } : entry;
    const effectiveSize = Math.round((cfg.size || 78) * (cfg.scale || 1.0));
    ctx.font = `${cfg.italic ? "italic " : ""}${cfg.weight || 500} ${effectiveSize}px Georgia`;
    ctx.fillStyle = cfg.color || "#f4ecdf";
    ctx.shadowColor = cfg.shadowColor || "rgba(0,0,0,.58)";
    ctx.shadowBlur = cfg.shadowBlur ?? 3.4;
    ctx.shadowOffsetY = cfg.shadowOffsetY ?? 1.0;
    const wrapped = wrapCanvasText(ctx, cfg.text, logicalWidth * (cfg.maxWidth || .86));
    wrapped.forEach((line) => {
      ctx.fillText(line, logicalWidth / 2, cursorY);
      cursorY += effectiveSize * (cfg.lineHeight || 1.08);
    });
    cursorY += cfg.gap ?? 16;
  });
  return canvasEl;
}

function makeMaterial(color, roughness = .72, metalness = .03) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

function richWallColor(color) {
  // Deepen the wine reds so the walls read as red velvet rather than black.
  const rich = new THREE.Color(color);
  const hsl = {};
  rich.getHSL(hsl);
  if (hsl.h > .9 || hsl.h < .06) rich.setHSL(hsl.h, Math.min(.62, hsl.s + .2), Math.min(.3, hsl.l * 1.3));
  return rich.getHex();
}

function makeWallMaterial(color) {
  const rich = richWallColor(color);
  return new THREE.MeshStandardMaterial({
    color: 0xc6b4b5,
    map: createWallTexture(rich),
    roughness: .88,
    metalness: .02,
    emissive: new THREE.Color(rich).multiplyScalar(.3),
    emissiveIntensity: .32
  });
}

function makeFloorMaterial(color) {
  return new THREE.MeshStandardMaterial({
    color: 0xbab0a9,
    map: createFloorTexture(color),
    roughness: .62,
    metalness: .05,
    emissive: new THREE.Color(color).multiplyScalar(.08),
    emissiveIntensity: .12
  });
}

function makeCeilingMaterial(color) {
  return new THREE.MeshStandardMaterial({
    color,
    map: createCeilingTexture(color),
    roughness: .95,
    metalness: .02,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 1
  });
}

function addBox(position, scale, material, { cast = false, receive = true, parent = scene } = {}) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(scale.x, scale.y, scale.z), material);
  mesh.position.copy(position);
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  parent.add(mesh);
  return mesh;
}

function getBlobShadowTexture() {
  if (blobShadowTexture) return blobShadowTexture;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(64, 64, 5, 64, 64, 62);
  g.addColorStop(0, "rgba(0,0,0,.55)");
  g.addColorStop(.45, "rgba(0,0,0,.26)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  blobShadowTexture = canvasTexture(c);
  blobShadowTexture.generateMipmaps = true;
  return blobShadowTexture;
}

function createBlobShadow(x, z, width = 1, depth = .7, opacity = .24) {
  const material = new THREE.MeshBasicMaterial({
    map: getBlobShadowTexture(), transparent: true, opacity, depthWrite: false,
    side: THREE.DoubleSide, toneMapped: false
  });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), material);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(x, .028, z);
  shadow.renderOrder = 1;
  scene.add(shadow);
  return shadow;
}

function finalizeLightStrips() {
  if (!lightStripTransforms.length || lightStripMesh) return;
  const geometry = new THREE.BoxGeometry(1, 1, 1);
  const material = new THREE.MeshBasicMaterial({ color: 0xc9a46a, toneMapped: false });
  lightStripMesh = new THREE.InstancedMesh(geometry, material, lightStripTransforms.length);
  lightStripMesh.frustumCulled = false;
  const dummy = new THREE.Object3D();
  lightStripTransforms.forEach((entry, i) => {
    dummy.position.set(...entry.pos);
    dummy.scale.set(...entry.scale);
    dummy.updateMatrix();
    lightStripMesh.setMatrixAt(i, dummy.matrix);
  });
  lightStripMesh.instanceMatrix.needsUpdate = true;
  scene.add(lightStripMesh);
}

function addPerimeterLightStrips({ x, z, w, d, height }) {
  const topY = height - .14;
  const bottomY = .06;
  const stripThickness = .045;
  const stripDepth = .08;
  [
    { pos: [x, topY, z - d / 2 + .06], scale: [w - .16, stripThickness, stripDepth] },
    { pos: [x, topY, z + d / 2 - .06], scale: [w - .16, stripThickness, stripDepth] },
    { pos: [x - w / 2 + .06, topY, z], scale: [stripDepth, stripThickness, d - .16] },
    { pos: [x + w / 2 - .06, topY, z], scale: [stripDepth, stripThickness, d - .16] },
    { pos: [x, bottomY, z - d / 2 + .06], scale: [w - .16, stripThickness, stripDepth] },
    { pos: [x, bottomY, z + d / 2 - .06], scale: [w - .16, stripThickness, stripDepth] },
    { pos: [x - w / 2 + .06, bottomY, z], scale: [stripDepth, stripThickness, d - .16] },
    { pos: [x + w / 2 - .06, bottomY, z], scale: [stripDepth, stripThickness, d - .16] }
  ].forEach((entry) => lightStripTransforms.push(entry));
}

function buildWallSegments(side, room, openings, material, height, wallColor = null) {
  const horizontal = side === "north" || side === "south";
  const length = horizontal ? room.w : room.d;
  const sorted = [...(openings || [])]
    .map((opening) => ({ start: opening.center - opening.width / 2, end: opening.center + opening.width / 2 }))
    .sort((a, b) => a.start - b.start);
  const intervals = [];
  let cursor = -length / 2;
  sorted.forEach((opening) => {
    if (opening.start > cursor) intervals.push([cursor, opening.start]);
    cursor = Math.max(cursor, opening.end);
  });
  if (cursor < length / 2) intervals.push([cursor, length / 2]);

  intervals.forEach(([start, end]) => {
    const segmentLength = end - start;
    if (segmentLength < .05) return;
    if (wallColor !== null) addWallTrims(side, room, start, end, height, wallColor);
    const center = (start + end) / 2;
    const pos = new THREE.Vector3(room.x, height / 2, room.z);
    const scale = new THREE.Vector3();
    if (horizontal) {
      pos.x += center;
      pos.z += side === "north" ? -room.d / 2 : room.d / 2;
      scale.set(segmentLength, height, .24);
    } else {
      pos.z += center;
      pos.x += side === "west" ? -room.w / 2 : room.w / 2;
      scale.set(.24, height, segmentLength);
    }
    addBox(pos, scale, material, { receive: true });
  });
}

function createRoomShell({ id, x, z, w, d, height = 8.2, wallColor = palette.wall, floorColor = palette.floor, ceiling = true, openings = {} }) {
  const wallMaterial = makeWallMaterial(wallColor);
  const floorMaterial = makeFloorMaterial(floorColor);
  // The garden builds its own continuous floor with an opening for the pond.
  const floor = id === "garden" ? null : addBox(new THREE.Vector3(x, -.08, z), new THREE.Vector3(w, .16, d), floorMaterial, { receive: true });
  if (floor) floor.userData.room = id;
  const roomRect = { x, z, w, d, id };
  ["north", "south", "east", "west"].forEach((side) => {
    buildWallSegments(side, roomRect, openings[side], wallMaterial, height, wallColor);
    (openings[side] || []).forEach((opening) => {
      // The secret door slides up into the everyday room's east wall, so it keeps a full-height opening.
      if (id === "everyday" && side === "east") return;
      addPortal(side, roomRect, opening, height, wallMaterial, wallColor);
    });
  });
  addCornerPilasters(roomRect, height, wallColor);
  if (ceiling && id !== "final" && id !== "thirteenth") addCofferedCeiling(roomRect, height, wallColor);

  let ceilingMesh = null;
  if (ceiling) {
    const ceilingMaterial = makeCeilingMaterial(0x301d20);
    ceilingMesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), ceilingMaterial);
    ceilingMesh.rotation.x = Math.PI / 2;
    ceilingMesh.position.set(x, height, z);
    ceilingMesh.receiveShadow = true;
    scene.add(ceilingMesh);
    ceilingMeshes.push(ceilingMesh);
  }
  if (id !== "garden") addPerimeterLightStrips({ x, z, w, d, height, includeCornerLights: true });
  return { floor, ceiling: ceilingMesh };
}

function createCorridor({ x, z, w, d, axis = "z", wallColor = palette.wall }) {
  addBox(new THREE.Vector3(x, -.08, z), new THREE.Vector3(w, .16, d), makeFloorMaterial(palette.floor), { receive: true });
  const material = makeWallMaterial(wallColor);
  if (axis === "z") {
    addBox(new THREE.Vector3(x - w / 2, 4.1, z), new THREE.Vector3(.24, 8.2, d), material);
    addBox(new THREE.Vector3(x + w / 2, 4.1, z), new THREE.Vector3(.24, 8.2, d), material);
  } else {
    addBox(new THREE.Vector3(x, 4.1, z - d / 2), new THREE.Vector3(w, 8.2, .24), material);
    addBox(new THREE.Vector3(x, 4.1, z + d / 2), new THREE.Vector3(w, 8.2, .24), material);
  }
  const ceilingMaterial = makeCeilingMaterial(0x2d1a1d);
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(w, d), ceilingMaterial);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(x, 8.2, z);
  scene.add(ceiling);
  ceilingMeshes.push(ceiling);
  addPerimeterLightStrips({ x, z, w, d, height: 8.2, includeCornerLights: false });
}

function addRoomLight(x, z, color = 0xffd9a4, intensity = 3.1, distance = 16, y = 6.9) {
  const fixture = new THREE.Mesh(
    new THREE.SphereGeometry(.09, 8, 8),
    new THREE.MeshBasicMaterial({ color, toneMapped: false })
  );
  fixture.position.set(x, y, z);
  scene.add(fixture);
  return fixture;
}

function addWallSconce(x, y, z, rotationY, color = 0xffd49a) {
  const group = new THREE.Group();
  const plate = addBox(new THREE.Vector3(0, 0, 0), new THREE.Vector3(.22, .48, .08), makeMaterial(0x6c5128, .42, .5), { parent: group });
  const arm = addBox(new THREE.Vector3(0, -.05, .1), new THREE.Vector3(.04, .04, .2), makeMaterial(0x6c5128, .42, .5), { parent: group });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(.07, 12, 12), new THREE.MeshBasicMaterial({ color: 0xfff1d6, toneMapped: false }));
  bulb.position.set(0, .04, .2);
  group.add(bulb);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(.13, .07, .18, 18, 1, true), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .55, side: THREE.DoubleSide, depthWrite: false }));
  shade.position.set(0, .08, .2);
  group.add(shade);
  const halo = makeGlowSprite(color, .59, .29);
  halo.position.set(0, .06, .24);
  group.add(halo);
  group.position.set(x, y, z);
  group.rotation.y = rotationY;
  scene.add(group);
}

function createTextPanel(lines, position, rotationY = 0, width = 5.8, height = 2.2, options = {}) {
  const texture = textCanvasTexture(createTextCanvas(lines, options.canvas || {}));
  const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(width, height), material);
  panel.position.copy(position);
  panel.rotation.y = rotationY;
  if (options.renderOrder !== undefined) panel.renderOrder = options.renderOrder;
  panel.visible = true;
  scene.add(panel);
  return panel;
}

function createLocalizedTextPanel(linesByLang, position, rotationY = 0, width = 5.8, height = 2.2, options = {}) {
  const panel = createTextPanel(linesByLang[currentLang] || linesByLang.en, position, rotationY, width, height, options);
  bindLocalizedCanvas(panel, (lang) => createTextCanvas(linesByLang[lang] || linesByLang.en, options.canvas || {}));
  return panel;
}

function registerInteraction(mesh, payload) {
  mesh.userData.interaction = payload;
  interactionMeshes.push(mesh);
}

function createArtwork(item, position, rotationY = 0, size = { w: 2.2, h: 2.8, hideLabel: false }, room = "portrait") {
  const group = new THREE.Group();
  group.position.copy(position);
  group.rotation.y = rotationY;
  scene.add(group);

  const frameOuter = addBox(new THREE.Vector3(0, 0, 0), new THREE.Vector3(size.w + .25, size.h + .25, .16), makeGiltMaterial(0xa8823d), { cast: true, parent: group });
  const matBoard = addBox(new THREE.Vector3(0, 0, .1), new THREE.Vector3(size.w + .06, size.h + .06, .08), new THREE.MeshBasicMaterial({color:0x080708,toneMapped:false}), { parent: group });
  const placeholder = createPlaceholderCanvas(item.title, room === "beginnings" ? "Room of Beginnings" : room === "everyday" ? "The Magic of Ordinary Days" : "Portraits of Lilith", size.w > size.h);
  const texture = canvasTexture(placeholder);
  const photoMaterial = new THREE.MeshBasicMaterial({ map: texture, color: 0xffffff, toneMapped: false });
  const photo = new THREE.Mesh(new THREE.PlaneGeometry(size.w, size.h), photoMaterial);
  photo.position.z = .15;
  photo.userData.isPhoto = true;
  group.add(photo);
  group.userData.wash = addPictureLight(group, size, { ownMaterial: room === "final" });
  const lipW = size.w + .06;
  const lipH = size.h + .06;
  pushArchLocal("gilt", group, 0, lipH / 2 + .02, .15, lipW + .08, .04, .05);
  pushArchLocal("gilt", group, 0, -lipH / 2 - .02, .15, lipW + .08, .04, .05);
  pushArchLocal("gilt", group, -lipW / 2 - .02, 0, .15, .04, lipH, .05);
  pushArchLocal("gilt", group, lipW / 2 + .02, 0, .15, .04, lipH, .05);

  const payload = {
    type: "artwork",
    item,
    previewSrc: placeholder.toDataURL("image/jpeg", .92)
  };
  [frameOuter, matBoard, photo].forEach((mesh) => registerInteraction(mesh, payload));

  if (item.image) {
    textureLoader.load(
      item.image,
      (loaded) => {
        loaded.colorSpace = THREE.SRGBColorSpace;
        const originalWidth = loaded.image.width;
        const originalHeight = loaded.image.height;
        const maxSide = lowPowerDevice ? 512 : 640;
        let displayTexture = loaded;
        if (Math.max(originalWidth, originalHeight) > maxSide) {
          const scale = maxSide / Math.max(originalWidth, originalHeight);
          const optimizedCanvas = document.createElement("canvas");
          optimizedCanvas.width = Math.max(1, Math.round(originalWidth * scale));
          optimizedCanvas.height = Math.max(1, Math.round(originalHeight * scale));
          optimizedCanvas.getContext("2d").drawImage(loaded.image, 0, 0, optimizedCanvas.width, optimizedCanvas.height);
          displayTexture = canvasTexture(optimizedCanvas);
          displayTexture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), lowPowerDevice ? 8 : 16);
          loaded.dispose();
        } else {
          loaded.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), lowPowerDevice ? 8 : 16);
        }
        photoMaterial.map?.dispose();
        photoMaterial.map = displayTexture;
        photoMaterial.needsUpdate = true;
        const imageAspect = originalWidth / originalHeight;
        const frameAspect = size.w / size.h;
        if (imageAspect > frameAspect) photo.scale.set(1, frameAspect / imageAspect, 1);
        else photo.scale.set(imageAspect / frameAspect, 1, 1);
        payload.previewSrc = item.image;
      },
      undefined,
      () => console.warn(`Could not load image: ${item.image}`)
    );
  }
  return group;
}

function createPedestal(position, label, payload) {
  const group = new THREE.Group();
  group.position.copy(position);
  scene.add(group);
  const base = addBox(new THREE.Vector3(0, .45, 0), new THREE.Vector3(1.2, .9, 1.2), makeMaterial(0x1f0f11, .84), { parent: group, cast: true });
  const top = addBox(new THREE.Vector3(0, .95, 0), new THREE.Vector3(1.35, .12, 1.35), makeMaterial(0x9c7737, .42, .45), { parent: group, cast: true });
  addBox(new THREE.Vector3(0, .07, 0), new THREE.Vector3(1.42, .14, 1.42), makeMaterial(0x120a0c, .7), { parent: group });
  addBox(new THREE.Vector3(0, .17, 0), new THREE.Vector3(1.28, .035, 1.28), makeGiltMaterial(), { parent: group });
  addBox(new THREE.Vector3(0, .84, 0), new THREE.Vector3(1.24, .03, 1.24), makeGiltMaterial(), { parent: group });
  const dish = new THREE.Mesh(new THREE.CylinderGeometry(.24, .12, .09, 24), makeGiltMaterial());
  dish.position.set(0, 1.06, 0);
  group.add(dish);
  const glow = new THREE.Mesh(new THREE.SphereGeometry(.16, 22, 16), new THREE.MeshStandardMaterial({ color:0xffd5ab, emissive:0xffbd7c, emissiveIntensity:.48, roughness:.46 }));
  glow.position.set(0, 1.254, 0);
  group.add(glow);
  const orbGlow = makeGlowSprite(0xffcf8a, 1.25, .55);
  orbGlow.position.copy(glow.position);
  group.add(orbGlow);
  [base, top, glow].forEach((mesh) => registerInteraction(mesh, payload));

  const labelText = typeof label === "object" ? (label[currentLang] || label.en || "") : label;
  const labelCanvas = createTextCanvas([{ text: labelText, size: 48, color: "#f4ecdf", shadowBlur: 2.4 }], { width: 1200, height: 220, startY: 102, resolutionScale: lowPowerDevice ? 2.0 : 3.0 });
  const labelMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.8, .36), new THREE.MeshBasicMaterial({ map: textCanvasTexture(labelCanvas), transparent: true, depthWrite: false, toneMapped: false }));
  labelMesh.position.set(0, .62, .611);
  group.add(labelMesh);
  if (typeof label === "object") bindLocalizedCanvas(labelMesh, (lang) => createTextCanvas([{ text: label[lang] || label.en || "", size: 48, color: "#f4ecdf", shadowBlur: 2.4 }], { width: 1200, height: 220, startY: 102, resolutionScale: lowPowerDevice ? 2.0 : 3.0 }));
  return group;
}

function createMemoryStar(index, position) {
  const group = new THREE.Group();
  group.position.copy(position);
  scene.add(group);
  const found = foundStars.has(index);
  const coreMaterial = new THREE.MeshStandardMaterial({ color: palette.goldSoft, emissive: 0xffcf7a, emissiveIntensity: .7, roughness: .26, metalness: .85, envMap: giltEnvMap, envMapIntensity: .9 });
  const core = new THREE.Mesh(getStarGeometry(5, .17, .075, .05), coreMaterial);
  group.add(core);
  const glow = makeGlowSprite(0xffd58f, 1, .4);
  const flare = makeGlowSprite(0xfff0d8, 1.5, 0, getFlareTexture());
  group.add(glow, flare);
  const haloMaterial = new THREE.MeshBasicMaterial({ color: 0xd8a35f, transparent: true, opacity: .3, depthWrite: false, blending: THREE.AdditiveBlending });
  const halo = new THREE.Mesh(new THREE.TorusGeometry(.3, .007, 6, 72), haloMaterial);
  halo.rotation.x = Math.PI / 2 - .35;
  const orbit = new THREE.Mesh(new THREE.TorusGeometry(.37, .005, 6, 72), haloMaterial);
  orbit.rotation.set(.6, .9, 0);
  group.add(halo, orbit);
  const hit = new THREE.Mesh(new THREE.SphereGeometry(.38, 10, 8), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false }));
  group.add(hit);
  const beam = position.y > .9
    ? createLightShaft(new THREE.Vector3(position.x, position.y - .18, position.z), new THREE.Vector3(position.x, 0, position.z), .025, .2, 0xffb37a, .085)
    : null;
  createLightPool(position.x, position.z, .55, 0xffb37a, .1, .025);
  const entry = { group, core, coreMaterial, glow, flare, halo, orbit, haloMaterial, beam, glowSize: 1, baseY: position.y, offset: index * .73, found, burst: 0 };
  applyMemoryStarState(entry, found);
  const payload = { type: "memory-star", index, group, coreMaterial, halo, entry };
  [core, halo, hit].forEach((mesh) => registerInteraction(mesh, payload));
  animatedStars.push(entry);
  return group;
}

function createPawPrint(x, z, rotation = 0, opacity = .28, parent = scene) {
  const group = new THREE.Group();
  const material = new THREE.MeshBasicMaterial({ color: 0xd8bd80, transparent: true, opacity, depthWrite: false });
  const pad = new THREE.Mesh(new THREE.CircleGeometry(.12, 18), material);
  pad.scale.set(1.25, .9, 1);
  pad.rotation.x = -Math.PI / 2;
  group.add(pad);
  const toePositions = [[-.12,.13],[-.04,.19],[.08,.18],[.15,.09]];
  toePositions.forEach(([tx,tz]) => {
    const toe = new THREE.Mesh(new THREE.CircleGeometry(.045, 14), material);
    toe.scale.set(.9, 1.15, 1);
    toe.rotation.x = -Math.PI / 2;
    toe.position.set(tx, .006, tz);
    group.add(toe);
  });
  group.position.set(x, .02, z);
  group.rotation.y = rotation;
  parent.add(group);
  return group;
}

function createFlower(x, z, dark = false, scale = 1) {
  flowerInstanceData.stems.push({ position: [x, .19 * scale, z], scale: [scale, scale, scale], rotationY: 0 });
  const target = dark ? flowerInstanceData.darkPetals : flowerInstanceData.lightPetals;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    target.push({
      position: [x + Math.cos(a) * .08 * scale, .40 * scale, z + Math.sin(a) * .08 * scale],
      scale: [1.5 * scale, .45 * scale, .75 * scale],
      rotationY: -a
    });
  }
  flowerInstanceData.centers.push({ position: [x, .41 * scale, z], scale: [scale, scale, scale], rotationY: 0 });
}

function buildInstancedMesh(geometry, material, entries) {
  if (!entries.length) return null;
  const mesh = new THREE.InstancedMesh(geometry, material, entries.length);
  const dummy = new THREE.Object3D();
  entries.forEach((entry, index) => {
    dummy.position.set(...entry.position);
    dummy.rotation.set(0, entry.rotationY || 0, 0);
    dummy.scale.set(...entry.scale);
    dummy.updateMatrix();
    mesh.setMatrixAt(index, dummy.matrix);
  });
  mesh.instanceMatrix.needsUpdate = true;
  mesh.computeBoundingSphere();
  scene.add(mesh);
  flowerMeshes.push(mesh);
  return mesh;
}

function finalizeFlowers() {
  if (flowerMeshes.length) return;
  buildInstancedMesh(
    new THREE.CylinderGeometry(.015, .02, .34, 6),
    new THREE.MeshStandardMaterial({ color: 0x244126, roughness: .9, emissive: 0x071108, emissiveIntensity: .12 }),
    flowerInstanceData.stems
  );
  const petalGeometry = new THREE.SphereGeometry(.07, 6, 5);
  buildInstancedMesh(
    petalGeometry,
    new THREE.MeshStandardMaterial({ color: 0xf4eee6, roughness: .78, emissive: 0x18130b, emissiveIntensity: .22 }),
    flowerInstanceData.lightPetals
  );
  buildInstancedMesh(
    petalGeometry,
    new THREE.MeshStandardMaterial({ color: 0x60121b, roughness: .78, emissive: 0x220004, emissiveIntensity: .25 }),
    flowerInstanceData.darkPetals
  );
  buildInstancedMesh(
    new THREE.SphereGeometry(.045, 6, 5),
    new THREE.MeshBasicMaterial({ color: palette.gold, toneMapped: false }),
    flowerInstanceData.centers
  );
}

function createGrassField(count = 980) {
  const positions = [];
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI * .65, dx = Math.cos(a) * .059, dz = Math.sin(a) * .059;
    const x = Math.sin(a) * .042, z = Math.cos(a) * .042, h = .19 + i * .052;
    const left = [x-dx,0,z-dz], right = [x+dx,0,z+dz];
    const midR = [x+dx*.40,.58*h,z+dz*.38], midL = [x-dx*.36,.58*h,z-dz*.36];
    const top = [x+Math.sin(a)*.084,h,z+Math.cos(a)*.084];
    positions.push(...left,...right,...midR,...left,...midR,...midL,...midL,...midR,...top);
  }
  const blade = new THREE.BufferGeometry();
  blade.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  blade.computeVertexNormals();
  const grass = new THREE.InstancedMesh(blade, new THREE.MeshStandardMaterial({
    color: 0xffffff, roughness: 1, side: THREE.DoubleSide, emissive: 0x172413, emissiveIntensity: .32
  }), count);
  const dummy = new THREE.Object3D(), tint = new THREE.Color();
  const tones = [0x5c834e,0x355f34,0x65853b,0x49693c,0x6c8a58,0x406245];
  let i = 0;
  while (i < count) {
    const x = (Math.random() - .5) * 24.8, z = -40 + (Math.random() - .5) * 16.8;
    const pathX = 2.48 * Math.exp(-Math.pow((z + 41) / 2.45, 4));
    if (pondDistance(x,z) < 2.86 || Math.abs(x-pathX) < 1.1
      || Math.hypot(x,z+41) < 1.35 || Math.hypot(x-8.2,z+43.5) < 1.38
      || Math.hypot(x-6.7,z+38.7) < 1.4) continue;
    const scale = .44 + Math.random() * .57;
    dummy.position.set(x, .006, z);
    dummy.rotation.set(0, Math.random() * Math.PI * 2, 0);
    dummy.scale.set(1, scale, 1);
    dummy.updateMatrix();
    grass.setMatrixAt(i, dummy.matrix);
    grass.setColorAt(i, tint.setHex(tones[i % tones.length]));
    i++;
  }
  grass.instanceMatrix.needsUpdate = true;
  grass.instanceColor.needsUpdate = true;
  grass.computeBoundingSphere();
  scene.add(grass);
  return grass;
}

function createGrassTuft(x, z, scale = 1) {
  const group = new THREE.Group();
  group.position.set(x, .018, z);
  group.rotation.y = Math.random() * Math.PI * 2;
  scene.add(group);
  const bladeMaterial = new THREE.MeshStandardMaterial({ color: 0x3f6a38, roughness: 1, metalness: 0, side: THREE.DoubleSide });
  for (let i = 0; i < 5; i++) {
    const blade = new THREE.Mesh(new THREE.PlaneGeometry(.08 + Math.random() * .03, .45 + Math.random() * .22), bladeMaterial);
    blade.position.set((Math.random() - .5) * .16, .22 + Math.random() * .08, (Math.random() - .5) * .16);
    blade.rotation.y = (i / 5) * Math.PI + Math.random() * .6;
    blade.rotation.x = -.18 - Math.random() * .2;
    group.add(blade);
  }
  group.scale.setScalar(scale);
  return group;
}

function createButterfly(position, color = 0xffc6cd) {
  const group = new THREE.Group();
  group.position.copy(position);
  scene.add(group);

  const body = new THREE.Mesh(new THREE.CylinderGeometry(.012, .018, .18, 8), makeMaterial(0x221314, .84));
  body.rotation.z = Math.PI / 2;
  group.add(body);

  const wingMaterial = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .88, side: THREE.DoubleSide, depthWrite: false });
  const leftWing = new THREE.Mesh(new THREE.PlaneGeometry(.28, .22), wingMaterial.clone());
  leftWing.position.set(-.08, 0, 0);
  const rightWing = new THREE.Mesh(new THREE.PlaneGeometry(.28, .22), wingMaterial.clone());
  rightWing.position.set(.08, 0, 0);
  group.add(leftWing, rightWing);

  butterflies.push({
    group,
    leftWing,
    rightWing,
    center: position.clone(),
    radius: .35 + Math.random() * .35,
    height: .22 + Math.random() * .22,
    speed: .35 + Math.random() * .35,
    drift: .16 + Math.random() * .2,
    phase: Math.random() * Math.PI * 2
  });
  return group;
}

function createFireflies(count, area) {
  const coreGeometry = new THREE.SphereGeometry(.025, 7, 5);
  const glowGeometry = new THREE.PlaneGeometry(.49, .49);
  const coreMaterial = new THREE.MeshBasicMaterial({ color: 0xffe38b, transparent: true, opacity: .9, depthWrite: false, toneMapped: false });
  const glowMaterial = new THREE.MeshBasicMaterial({ map: getPoolTexture(), color: 0xcfda75, transparent: true, opacity: .38, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  const coreMesh = new THREE.InstancedMesh(coreGeometry, coreMaterial, count);
  const glowMesh = new THREE.InstancedMesh(glowGeometry, glowMaterial, count);
  coreMesh.frustumCulled = false;
  glowMesh.frustumCulled = false;
  const items = [];
  for (let i = 0; i < count; i++) {
    items.push({
      x: area.x + (Math.random() - .5) * area.w,
      y: area.y + Math.random() * area.h,
      z: area.z + (Math.random() - .5) * area.d,
      vx: (Math.random() - .5) * .28,
      vy: .02 + Math.random() * .05,
      vz: (Math.random() - .5) * .28,
      phase: Math.random() * Math.PI * 2,
      speed: .65 + Math.random() * .7
    });
  }
  const dummy = new THREE.Object3D();
  items.forEach((entry, index) => {
    dummy.position.set(entry.x, entry.y, entry.z);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    coreMesh.setMatrixAt(index, dummy.matrix);
    glowMesh.setMatrixAt(index, dummy.matrix);
  });
  coreMesh.instanceMatrix.needsUpdate = true;
  glowMesh.instanceMatrix.needsUpdate = true;
  coreMesh.computeBoundingSphere();
  glowMesh.computeBoundingSphere();
  scene.add(glowMesh, coreMesh);
  fireflySystem = { coreMesh, glowMesh, items, area, dummy };
}

function chooseWeighted(options) {
  const total = options.reduce((sum, option) => sum + option.weight, 0);
  let cursor = Math.random() * total;
  for (const option of options) {
    cursor -= option.weight;
    if (cursor <= 0) return option.value;
  }
  return options[options.length - 1]?.value;
}

function normalizeClipName(clip) {
  return (clip?.name || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function categorizeCompanionClips(clips) {
  const groups = { idle: [], walk: [], run: [], sit: [], lie: [], groom: [], playful: [] };
  clips.forEach((clip) => {
    if (!clip.tracks?.length || !Number.isFinite(clip.duration) || clip.duration <= .12) return;
    const name = normalizeClipName(clip);
    if (/^idle$|^stand(?:ing)? idle/.test(name)) groups.idle.push(clip);
    else if (/^walk(?: |$)/.test(name)) groups.walk.push(clip);
    else if (name === "run") groups.run.push(clip);
    else if (/sitting idle|seated idle/.test(name)) groups.sit.push(clip);
    else if (/lying down idle|^sleep(?: idle)?$/.test(name)) groups.lie.push(clip);
    else if (/^groom|^lick|^clean/.test(name)) groups.groom.push(clip);
    else if (/^jump$|^give paw|^stretch|^meow|^tongue out|^paw attack$/.test(name)) groups.playful.push(clip);
    // Entry/exit transitions (jump_end, get_up, lie_down) are not idle loops.
  });
  return groups;
}

function getRandomClip(list) {
  return list?.[Math.floor(Math.random() * list.length)] || null;
}

function fadeToCompanionAction(actor, clip, fadeDuration = .27, once = false) {
  if (!clip || !actor.actions.has(clip.name)) return false;
  const next = actor.actions.get(clip.name);
  const prev = actor.currentAction;
  if (prev === next && next.isRunning() && !once) return true;
  next.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, once ? 1 : Infinity);
  next.clampWhenFinished = once;
  if (prev && prev !== next) {
    prev.stopFading().fadeOut(fadeDuration);
    actor.fadingActions.set(prev, actor.mixer.time + fadeDuration + .05);
    next.fadeIn(fadeDuration);
  }
  actor.fadingActions.delete(next);
  next.play();
  actor.currentAction = next;
  actor.currentOnce = once;
  return true;
}

function setCompanionState(actor, state) {
  actor.state = state;
  const chosen = getRandomClip(actor.groups[state]);
  const clip = chosen || getRandomClip(actor.groups.idle);
  const once = Boolean(chosen) && (state === "groom" || state === "playful");
  if (fadeToCompanionAction(actor,clip,.27,once) && once) {
    actor.stateTimer = Math.min(actor.stateTimer,clip.duration);
  }
}

function pickCompanionTarget(actor) {
  for (let attempt = 0; attempt < 30; attempt++) {
    let x;
    let z;
    if (actor.roamWholeGarden) {
      x = THREE.MathUtils.lerp(gardenBounds.minX + 1.1, gardenBounds.maxX - 1.1, Math.random());
      z = THREE.MathUtils.lerp(gardenBounds.minZ + 1.1, gardenBounds.maxZ - 1.1, Math.random());
    } else {
      const angle = Math.random() * Math.PI * 2;
      const radius = 0.6 + Math.random() * actor.wanderRadius;
      x = actor.home.x + Math.cos(angle) * radius;
      z = actor.home.z + Math.sin(angle) * radius;
    }
    if (isGardenNavigable(x, z, companionCollisionRadius, actor)) return new THREE.Vector3(x, actor.baseY, z);
  }
  return actor.home.clone();
}

function chooseNextCompanionBehavior(actor, immediate = false) {
  const choices = [
    { value: "idle", weight: 38 },
    { value: "walk", weight: actor.groups.walk.length ? 28 : 0 },
    { value: "sit", weight: actor.groups.sit.length ? 14 : 0 },
    { value: "groom", weight: actor.groups.groom.length ? 10 : 0 },
    { value: "playful", weight: actor.groups.playful.length ? 8 : 0 },
    { value: "lie", weight: actor.groups.lie.length ? 6 : 0 }
  ].filter((option) => option.weight > 0);
  const nextState = chooseWeighted(choices) || "idle";
  if (nextState === "walk") {
    actor.target = pickCompanionTarget(actor);
    actor.stateTimer = actor.model.position.distanceTo(actor.target) / actor.walkSpeed + 1.5 + Math.random() * 1.5;
  } else {
    actor.target = null;
    actor.stateTimer = nextState === "idle"
      ? 3.5 + Math.random() * 3.5
      : nextState === "lie"
        ? 6 + Math.random() * 4
        : 4 + Math.random() * 3;
  }
  setCompanionState(actor, nextState);
  if (immediate && nextState !== "walk") actor.stateTimer *= .75;
}

function gardenMetricAnimations(clips) {
  return clips.map(source => {
    const clip = source.clone();
    clip.tracks.forEach(track => {
      if (!track.name.endsWith(".position") || !/(^|[/.|:])(root|armature|hips|pelvis)([/.|:]|$)/i.test(track.name)) return;
      const { values } = track;
      if (values.length < 3 || values.length % 3) return;
      const x = values[0], z = values[2];
      for (let i = 0; i < values.length; i += 3) {
        values[i] = x;
        values[i + 2] = z;
      }
    });
    return clip;
  });
}

function loadGardenCompanion(config) {
  gltfLoader.load(
    config.url,
    (gltf) => {
      const model = gltf.scene;
      if (config.metricRig) gltf.animations = gardenMetricAnimations(gltf.animations);
      const faceBlink = config.blinkProfile ? configurePetBlink(model, config.blinkProfile) : null;
      let gestures = null;
      try { gestures = createCatInteractions(THREE,gltf,{ metricRig: Boolean(config.metricRig) }); }
      catch (error) { console.warn("Gestos indisponíveis para " + config.name,error); }
      model.position.copy(config.position);
      model.rotation.y = config.rotationY || 0;
      model.scale.setScalar(config.scale || 1);
      model.traverse((node) => {
        if (node.isMesh) {
          node.castShadow = false;
          node.receiveShadow = true;
          node.frustumCulled = config.metricRig && node.isSkinnedMesh ? false : true;
          if (node.material) {
            node.material.transparent = false;
            node.material.needsUpdate = true;
          }
        }
      });
      if (config.blinkCorrection) configureLilithBlink(model);
      scene.add(model);

      const mixer = new THREE.AnimationMixer(model);
      const actions = new Map();
      gltf.animations.forEach((clip) => actions.set(clip.name, mixer.clipAction(clip)));
      gestures?.clips.forEach(clip => actions.set(clip.name,mixer.clipAction(clip)));
      const actorShadow = createBlobShadow(config.position.x, config.position.z, .85, .55, .26);
      const actor = {
        name: config.name,
        model,
        mixer,
        actions,
        faceBlink,
        clips: gltf.animations,
        gestures,
        social: false,
        groups: categorizeCompanionClips(gltf.animations),
        currentAction: null,
        fadingActions: new Map(),
        currentOnce: false,
        home: config.position.clone(),
        baseY: config.position.y,
        phase: Math.random() * Math.PI * 2,
        wanderRadius: config.wanderRadius || 2.2,
        walkSpeed: config.walkSpeed || .72,
        turnSpeed: config.turnSpeed || 4.2,
        state: "idle",
        stateTimer: 0,
        target: null,
        bobAmount: config.bobAmount || .015,
        roamWholeGarden: config.roamWholeGarden !== false,
        shadow: actorShadow
      };
      const payload = { type: "companion", actor };
      model.traverse((node) => { if (node.isMesh) registerInteraction(node, payload); });
      gardenCompanions.push(actor);
      chooseNextCompanionBehavior(actor, true);
    },
    undefined,
    (error) => console.warn(`Could not load ${config.name} companion model.`, error)
  );
}

function createGardenCompanions() {
  const configs = [
    {
      name: "Lilith",
      url: "./models/lilith.glb?v=20261230-rig",
      position: new THREE.Vector3(-2.4, .01, -39.4),
      rotationY: Math.PI * .2,
      scale: .88,
      metricRig: true,
      blinkCorrection: true,
      wanderRadius: 2.1,
      walkSpeed: .68,
      bobAmount: .006,
      roamWholeGarden: true
    },
    {
      name: "Lilith",
      url: "./models/lilith_onix.glb?v=idle2",
      position: new THREE.Vector3(1.3, .46, -38.1),
      rotationY: Math.PI * -.2,
      scale: .0115,
      wanderRadius: 2.1,
      walkSpeed: .68,
      bobAmount: .006,
      roamWholeGarden: true
    },
    {
      name: "Apollo",
      url: "./models/apollo.glb?v=mel1",
      position: new THREE.Vector3(6.2, .42, -41.2),
      rotationY: -Math.PI * .58,
      scale: .012,
      wanderRadius: 1.9,
      walkSpeed: .74,
      bobAmount: .006,
      roamWholeGarden: true
    },
    {
      name: "Pietro",
      url: "./models/pietro.glb?v=20261230-rig",
      position: new THREE.Vector3(4.2, .01, -46.0),
      rotationY: Math.PI * .85,
      scale: .96,
      metricRig: true,
      blinkProfile: "pietro",
      wanderRadius: 1.8,
      walkSpeed: .7,
      bobAmount: .006,
      roamWholeGarden: true
    }
  ];
  configs.forEach(loadGardenCompanion);
}

function updateGardenCompanions(delta, time) {
  gardenSocial ??= makeCatSocial({
    actors:gardenCompanions,
    pointInside:pointInsideGarden,
    staticObstacles:staticCollisionCircles,
    audio:ambientAudio,
    pairOffset,
    resume(actor,seconds,state="idle"){
      actor.target=null;
      actor.stateTimer=seconds;
      setCompanionState(actor,state);
    },
    play(actor,clip){
      const played=fadeToCompanionAction(actor,clip,.21,true);
      if(played) {
        actor.state="gesture";
        actor.currentAction.clampWhenFinished=false;
      }
      return played;
    }
  });
  for (const actor of gardenCompanions) actor.petCooldown = Math.max(0,(actor.petCooldown || 0)-delta);
  gardenSocial.advance(delta);
  gardenCompanions.forEach((actor) => {
    actor.mixer.update(delta);
    actor.faceBlink?.step(delta, null, false);
    for (const [action,expires] of actor.fadingActions) {
      if (actor.mixer.time >= expires) { if (action !== actor.currentAction) action.stop(); actor.fadingActions.delete(action); }
    }
    actor.stateTimer -= delta;
    if (!actor.social && actor.currentAction && !actor.currentAction.isRunning()) {
      actor.target = null;
      actor.stateTimer = 1.8 + Math.random();
      setCompanionState(actor,"idle");
    }

    if (!actor.social && actor.state === "walk" && actor.target) {
      const dx = actor.target.x - actor.model.position.x;
      const dz = actor.target.z - actor.model.position.z;
      const distance = Math.hypot(dx, dz);
      const targetAngle = Math.atan2(dx, dz);
      const turn = Math.atan2(Math.sin(targetAngle-actor.model.rotation.y),Math.cos(targetAngle-actor.model.rotation.y));
      actor.model.rotation.y += turn * Math.min(1,delta*actor.turnSpeed);
      if (distance > .08) {
        const step = Math.min(distance, actor.walkSpeed * delta);
        const nextX = actor.model.position.x + Math.sin(targetAngle) * step;
        const nextZ = actor.model.position.z + Math.cos(targetAngle) * step;
        if (isGardenNavigable(nextX, nextZ, companionCollisionRadius, actor)) {
          actor.model.position.x = nextX;
          actor.model.position.z = nextZ;
        } else {
          actor.stateTimer = 0;
          actor.target = null;
        }
      } else {
        actor.target = null;
        actor.stateTimer = 0;
      }
    }

    actor.model.position.y = actor.baseY + (actor.social && actor.state==="gesture" ? 0 : Math.sin(time * 1.5 + actor.phase) * actor.bobAmount);
    if (actor.shadow) {
      actor.shadow.position.x = actor.model.position.x;
      actor.shadow.position.z = actor.model.position.z;
      actor.shadow.rotation.z = -actor.model.rotation.y;
    }

    if (!actor.social && actor.stateTimer <= 0) {
      if (actor.currentOnce) {
        actor.stateTimer = 1.8 + Math.random();
        setCompanionState(actor,"idle");
      } else chooseNextCompanionBehavior(actor);
    }
  });
}

function createBench(position, rotationY = 0, payload = null) {
  const group = new THREE.Group();
  group.position.copy(position);
  group.rotation.y = rotationY;
  scene.add(group);
  const wood = makeMaterial(0x2a1712, .55, .08);
  const velvet = new THREE.MeshStandardMaterial({ color: 0x6e1220, roughness: .95, metalness: 0, emissive: 0x1a0306, emissiveIntensity: .5 });
  const gilt = makeGiltMaterial();
  const seat = addBox(new THREE.Vector3(0, .5, 0), new THREE.Vector3(2.4, .1, .72), wood, { parent: group, cast: true });
  const cushion = new THREE.Mesh(new THREE.CapsuleGeometry(.1, 2.1, 4, 12), velvet);
  cushion.rotation.z = Math.PI / 2;
  cushion.scale.set(1, 1, 3.1);
  cushion.position.set(0, .6, -.02);
  group.add(cushion);
  const back = addBox(new THREE.Vector3(0, 1.05, .3), new THREE.Vector3(2.4, .72, .1), wood, { parent: group, cast: true });
  const backCushion = addBox(new THREE.Vector3(0, 1.03, .235), new THREE.Vector3(2.12, .5, .05), velvet, { parent: group });
  addBox(new THREE.Vector3(0, 1.42, .3), new THREE.Vector3(2.5, .05, .14), gilt, { parent: group });
  [-1.12, 1.12].forEach((x) => {
    addBox(new THREE.Vector3(x, .27, -.24), new THREE.Vector3(.09, .5, .09), wood, { parent: group, cast: true });
    addBox(new THREE.Vector3(x, .55, .3), new THREE.Vector3(.09, 1.1, .09), wood, { parent: group, cast: true });
    addBox(new THREE.Vector3(x, .75, 0), new THREE.Vector3(.1, .06, .66), gilt, { parent: group });
    addBox(new THREE.Vector3(x, .03, -.24), new THREE.Vector3(.14, .06, .14), gilt, { parent: group });
    addBox(new THREE.Vector3(x, .03, .3), new THREE.Vector3(.14, .06, .14), gilt, { parent: group });
  });
  if (payload) [cushion, backCushion].forEach((mesh) => registerInteraction(mesh, payload));
  if (payload) [seat, back].forEach((mesh) => registerInteraction(mesh, payload));
  return group;
}

function createParticles({ count, area, color = 0xd8c27c, size = .04, opacity = .65, id }) {
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const velocities = [];
  for (let i = 0; i < count; i++) {
    positions[i * 3] = area.x + (Math.random() - .5) * area.w;
    positions[i * 3 + 1] = area.y + Math.random() * area.h;
    positions[i * 3 + 2] = area.z + (Math.random() - .5) * area.d;
    velocities.push({ x: (Math.random() - .5) * .04, y: .03 + Math.random() * .035, z: (Math.random() - .5) * .04, phase: Math.random() * 10 });
  }
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const material = new THREE.PointsMaterial({ color, size, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending });
  const points = new THREE.Points(geometry, material);
  scene.add(points);
  decorativeParticles.push({ id, points, velocities, area });
  return points;
}

// ───────────────────────────────────────────────────────────────────────────
// Scenery: monumental architecture, gallery lighting and the emotional props
// of each room. Repeated pieces are batched into instanced meshes.
// ───────────────────────────────────────────────────────────────────────────
const archBatches = { stone: [], gilt: [], glow: [] };
const archMatrix = new THREE.Matrix4();
const archQuat = new THREE.Quaternion();
const archEuler = new THREE.Euler();
const archColor = new THREE.Color();
const gardenDetailMeshes = [];
let finalGlowRig = null;
let finalCandleSystem = null;
let washTexture = null;
let poolTexture = null;
let washMaterial = null;
let giltEnvMap = null;

function makeGiltMaterial(color = 0xc9a457) {
  return new THREE.MeshStandardMaterial({ color, roughness: .32, metalness: .8, emissive: 0x3a250b, emissiveIntensity: .5, envMap: giltEnvMap, envMapIntensity: .55 });
}

function pushArch(batch, x, y, z, sx, sy, sz, color = 0xffffff, rotY = 0) {
  archEuler.set(0, rotY, 0);
  archQuat.setFromEuler(archEuler);
  archMatrix.compose(new THREE.Vector3(x, y, z), archQuat, new THREE.Vector3(sx, sy, sz));
  archBatches[batch].push({ matrix: archMatrix.clone(), color });
}

function pushArchLocal(batch, parent, x, y, z, sx, sy, sz, color = 0xffffff) {
  parent.updateMatrixWorld(true);
  const local = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(), new THREE.Vector3(sx, sy, sz));
  archBatches[batch].push({ matrix: new THREE.Matrix4().multiplyMatrices(parent.matrixWorld, local), color });
}

function finalizeArchitecture() {
  const materials = {
    stone: new THREE.MeshStandardMaterial({ color: 0xffffff, map: materialDetail("stone"), roughness: .78, metalness: .03 }),
    gilt: makeGiltMaterial(),
    glow: new THREE.MeshBasicMaterial({ color: 0xffe3b0, toneMapped: false })
  };
  const geometry = new THREE.BoxGeometry(1, 1, 1);
  Object.entries(archBatches).forEach(([key, entries]) => {
    if (!entries.length) return;
    const mesh = new THREE.InstancedMesh(geometry, materials[key], entries.length);
    entries.forEach((entry, i) => {
      mesh.setMatrixAt(i, entry.matrix);
      if (key === "stone") mesh.setColorAt(i, archColor.setHex(entry.color));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
    mesh.frustumCulled = false;
    scene.add(mesh);
  });
}

function gradientCanvasTexture(size, paint) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  paint(c.getContext("2d"), size);
  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function getWashTexture() {
  if (washTexture) return washTexture;
  washTexture = gradientCanvasTexture(256, (ctx, s) => {
    const g = ctx.createRadialGradient(s / 2, s * .2, 0, s / 2, s / 2, s / 2);
    g.addColorStop(0, "rgba(255,226,170,.9)");
    g.addColorStop(.3, "rgba(255,206,140,.4)");
    g.addColorStop(.65, "rgba(255,190,120,.1)");
    g.addColorStop(1, "rgba(255,190,120,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  });
  return washTexture;
}

function getPoolTexture() {
  if (poolTexture) return poolTexture;
  poolTexture = gradientCanvasTexture(128, (ctx, s) => {
    const g = ctx.createRadialGradient(s / 2, s / 2, 2, s / 2, s / 2, s / 2);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(.45, "rgba(255,255,255,.4)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  });
  return poolTexture;
}

function createLightPool(x, z, radius, color = 0xffd9a0, opacity = .22, y = .02) {
  const material = new THREE.MeshBasicMaterial({ map: getPoolTexture(), color, transparent: true, opacity: opacity * .86, depthWrite: false, blending: THREE.AdditiveBlending });
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(radius * 1.64, radius * 1.64), material);
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(x, y, z);
  pool.renderOrder = 2;
  scene.add(pool);
  return pool;
}

function createLightShaft(top, bottom, radiusTop, radiusBottom, color = 0xffe2b0, opacity = .1) {
  const direction = new THREE.Vector3().subVectors(top, bottom);
  const length = direction.length();
  const geometry = new THREE.CylinderGeometry(radiusTop * .88, radiusBottom * .76, length, 32, 1, true);
  const material = new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(color) }, uOpacity: { value: opacity } },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormalV;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vViewPos = mv.xyz;
        vNormalV = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec2 vUv;
      varying vec3 vNormalV;
      varying vec3 vViewPos;
      void main() {
        float facing = abs(dot(normalize(vNormalV), normalize(-vViewPos)));
        float edge = pow(facing, 2.2);
        float fade = smoothstep(0.0, 0.85, vUv.y) * (0.55 + 0.45 * vUv.y);
        float a = uOpacity * edge * fade * .77;
        gl_FragColor = vec4(uColor * a, a);
      }`,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending
  });
  const shaft = new THREE.Mesh(geometry, material);
  shaft.position.copy(bottom).addScaledVector(direction, .5);
  shaft.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  shaft.renderOrder = 3;
  scene.add(shaft);
  return shaft;
}

// Gallery picture light (brass bar, warm strip) and a soft wash on the wall.
function addPictureLight(group, size, options = {}) {
  const barWidth = Math.max(.7, size.w * .5);
  const topY = size.h / 2 + .125;
  pushArchLocal("stone", group, 0, topY + .3, -.02, .06, .06, .34, 0x1c1313);
  pushArchLocal("gilt", group, 0, topY + .3, .17, barWidth, .075, .13);
  pushArchLocal("glow", group, 0, topY + .255, .19, barWidth * .9, .018, .05);
  if (!washMaterial) {
    washMaterial = new THREE.MeshBasicMaterial({ map: getWashTexture(), transparent: true, opacity: .5, depthWrite: false, blending: THREE.AdditiveBlending });
  }
  const material = options.ownMaterial ? washMaterial.clone() : washMaterial;
  const wash = new THREE.Mesh(new THREE.PlaneGeometry(size.w + .82, size.h + 1.28), material);
  wash.position.set(0, .56, -.185);
  wash.renderOrder = 1;
  group.add(wash);
  return wash;
}

// Trim along each solid wall segment: baseboard, gilt chair rail and cornice.
function addWallTrims(side, room, start, end, height, wallColor) {
  const horizontal = side === "north" || side === "south";
  const length = end - start;
  const center = (start + end) / 2;
  const inward = side === "north" || side === "west" ? 1 : -1;
  const dark = new THREE.Color(wallColor).multiplyScalar(.55).getHex();
  const deep = new THREE.Color(wallColor).multiplyScalar(.75).getHex();
  const place = (batch, depth, y, h, color) => {
    const offset = inward * (.12 + depth / 2);
    if (horizontal) pushArch(batch, room.x + center, y, room.z + (side === "north" ? -room.d / 2 : room.d / 2) + offset, length, h, depth, color);
    else pushArch(batch, room.x + (side === "west" ? -room.w / 2 : room.w / 2) + offset, y, room.z + center, depth, h, length, color);
  };
  place("stone", .06, .16, .32, dark);
  place("gilt", .02, .335, .03);
  if (room.id !== "garden") place("gilt", .035, 1.04, .035);
  place("stone", .24, height - .2, .4, deep);
  place("gilt", .27, height - .42, .045);
}

// Monumental doorway: lowered header, pilasters, gilt capitals and lintel.
function addPortal(side, room, opening, height, wallMaterial, wallColor) {
  const horizontal = side === "north" || side === "south";
  const doorHeight = 5.4;
  const stoneColor = new THREE.Color(wallColor).lerp(new THREE.Color(0x8f797b), .22).getHex();
  const baseColor = new THREE.Color(wallColor).multiplyScalar(.5).getHex();
  const wallX = horizontal ? null : room.x + (side === "west" ? -room.w / 2 : room.w / 2);
  const wallZ = horizontal ? room.z + (side === "north" ? -room.d / 2 : room.d / 2) : null;
  const at = (along, y, sAlong, sy, sDepth, batch, color) => {
    if (horizontal) pushArch(batch, room.x + opening.center + along, y, wallZ, sAlong, sy, sDepth, color);
    else pushArch(batch, wallX, y, room.z + opening.center + along, sDepth, sy, sAlong, color);
  };
  const headerHeight = height - doorHeight;
  const headerPos = horizontal
    ? new THREE.Vector3(room.x + opening.center, doorHeight + headerHeight / 2, wallZ)
    : new THREE.Vector3(wallX, doorHeight + headerHeight / 2, room.z + opening.center);
  const headerScale = horizontal ? new THREE.Vector3(opening.width, headerHeight, .24) : new THREE.Vector3(.24, headerHeight, opening.width);
  addBox(headerPos, headerScale, wallMaterial);
  const half = opening.width / 2 + .27;
  [-half, half].forEach((along) => {
    at(along, .2, .72, .4, .72, "stone", baseColor);
    at(along, doorHeight / 2, .54, doorHeight, .54, "stone", stoneColor);
    at(along, doorHeight - .1, .68, .12, .68, "gilt");
    at(along, .42, .64, .05, .64, "gilt");
  });
  at(0, doorHeight + .3, opening.width + 1.4, .5, .5, "stone", stoneColor);
  at(0, doorHeight + .03, opening.width + 1.3, .05, .56, "gilt");
  at(0, doorHeight + .58, opening.width + 1.55, .07, .58, "gilt");
}

function addCornerPilasters(room, height, wallColor) {
  const color = new THREE.Color(wallColor).lerp(new THREE.Color(0x8f797b), .18).getHex();
  const inset = .12 + .28;
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
    const x = room.x + sx * (room.w / 2 - inset);
    const z = room.z + sz * (room.d / 2 - inset);
    pushArch("stone", x, height / 2, z, .56, height, .56, color);
    pushArch("gilt", x, height - .62, z, .64, .1, .64);
    pushArch("gilt", x, .42, z, .62, .05, .62);
  });
}

function addCofferedCeiling(room, height, wallColor) {
  const color = new THREE.Color(wallColor).multiplyScalar(.62).getHex();
  const y = height - .17;
  const spacing = 3.4;
  const countX = Math.max(1, Math.round(room.w / spacing));
  const countZ = Math.max(1, Math.round(room.d / spacing));
  for (let i = 1; i < countX; i++) {
    const x = room.x - room.w / 2 + (room.w / countX) * i;
    pushArch("stone", x, y, room.z, .28, .34, room.d - .3, color);
  }
  for (let i = 1; i < countZ; i++) {
    const z = room.z - room.d / 2 + (room.d / countZ) * i;
    pushArch("stone", room.x, y, z, room.w - .3, .34, .28, color);
  }
}

function addCandle(list, x, y, z, height = .34) {
  list.push({ x, y, z, height, phase: Math.random() * 10 });
}

function buildCandleSystem(entries, { stand = true } = {}) {
  const count = entries.length;
  const dummy = new THREE.Object3D();
  const standMesh = stand ? new THREE.InstancedMesh(new THREE.LatheGeometry([
    [.12,-.5],[.12,-.482],[.082,-.464],[.051,-.402],[.037,-.35],[.029,.32],[.045,.4],[.069,.464],[.064,.5]
  ].map(([r,y])=>new THREE.Vector2(r,y)),12), makeGiltMaterial(0x755335), count) : null;
  const dishMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(.13, .09, .04, 14), makeGiltMaterial(), count);
  const waxMesh = new THREE.InstancedMesh(new THREE.LatheGeometry([
    [0,-.5],[.059,-.5],[.06,-.43],[.054,.37],[.052,.46],[.043,.5],[.026,.445],[0,.426]
  ].map(([r,y])=>new THREE.Vector2(r,y)),16), new THREE.MeshStandardMaterial({
    color:0xecd2a9,roughness:.76,emissive:0x583014,emissiveIntensity:.21
  }), count);
  const flameGeometry = new THREE.LatheGeometry([[0,0],[.014,.004],[.029,.024],[.031,.043],[.022,.068],[.008,.113],[0,.144]]
    .map(([r,y])=>new THREE.Vector2(r,y)),12);
  const fp=flameGeometry.attributes.position;
  for(let i=0;i<fp.count;i++) fp.setX(i,fp.getX(i)+.024*Math.pow(fp.getY(i)/.144,2));
  flameGeometry.computeVertexNormals();
  const flameMaterial = new THREE.ShaderMaterial({
    vertexShader: 'varying vec3 flame; void main(){flame=position;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 flame; void main(){float y=flame.y/.144; vec3 outer=mix(vec3(.28,.36,.91),vec3(1.,.27,.035),smoothstep(.01,.22,y)); vec3 inner=vec3(1.,.87,.50);float core=(1.-smoothstep(.006,.031,length(flame.xz-vec2(.013*y,0.))))*(1.-smoothstep(.28,.84,y))*smoothstep(.03,.19,y);gl_FragColor=vec4(mix(outer,inner,core),.95);}'
  });
  const flameMesh = new THREE.InstancedMesh(flameGeometry,flameMaterial,count);
  const glowMesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: getPoolTexture(), color: 0xffa553, transparent: true, opacity: .37, depthWrite: false, blending: THREE.AdditiveBlending }), count);
  entries.forEach((entry, i) => {
    if (standMesh) {
      dummy.position.set(entry.x, entry.y / 2, entry.z);
      dummy.scale.set(1, entry.y, 1);
      dummy.updateMatrix();
      standMesh.setMatrixAt(i, dummy.matrix);
    }
    dummy.position.set(entry.x, entry.y + .02, entry.z);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    dishMesh.setMatrixAt(i, dummy.matrix);
    dummy.position.set(entry.x, entry.y + .04 + entry.height / 2, entry.z);
    dummy.scale.set(1, entry.height, 1);
    dummy.updateMatrix();
    waxMesh.setMatrixAt(i, dummy.matrix);
  });
  const wickMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(.009, .012, .027, 6), new THREE.MeshStandardMaterial({color:0x4a291d,roughness:1}), count);
  entries.forEach((entry,i) => {
    dummy.position.set(entry.x, entry.y+.046+entry.height, entry.z);
    dummy.scale.set(1,1,1);
    dummy.updateMatrix();
    wickMesh.setMatrixAt(i,dummy.matrix);
  });
  const meshes = [standMesh, dishMesh, waxMesh, flameMesh, glowMesh, wickMesh].filter(Boolean);
  meshes.forEach((mesh) => {
    mesh.instanceMatrix.needsUpdate = true;
    mesh.frustumCulled = false;
    scene.add(mesh);
  });
  return { entries, flameMesh, glowMesh, meshes, dummy };
}

function animateCandleSystem(system, time) {
  const { entries, flameMesh, glowMesh, dummy } = system;
  entries.forEach((entry, i) => {
    const t = time + entry.phase;
    const flicker = 1 + Math.sin(t*8.3)*.114 + Math.sin(t*13.9)*.074 + Math.sin(t*21.4)*.033;
    const top = entry.y + .046 + entry.height;
    const sway = Math.sin(t*4.9)*.135 + Math.sin(t*9.6)*.042;
    dummy.rotation.set(Math.sin(t*3.3)*.09,t*.08,sway);
    dummy.position.set(entry.x,top+.007,entry.z);
    const width = .87 + .13*Math.sin(t*7.7+.7);
    dummy.scale.set(width, flicker * (entry.height < .12 ? .56 : .95), width);
    dummy.updateMatrix();
    flameMesh.setMatrixAt(i, dummy.matrix);
    dummy.position.set(entry.x, top + .08, entry.z);
    dummy.quaternion.copy(camera.quaternion);
    dummy.scale.setScalar((entry.height < .12 ? .23 : .34) * flicker);
    dummy.updateMatrix();
    glowMesh.setMatrixAt(i, dummy.matrix);
    dummy.quaternion.identity();
  });
  flameMesh.instanceMatrix.needsUpdate = true;
  glowMesh.instanceMatrix.needsUpdate = true;
}

function setFinalGlow(level) {
  if (!finalGlowRig) return;
  const l = THREE.MathUtils.clamp(level, 0, 1);
  finalGlowRig.wash.material.opacity = .07 + l * .43;
  finalGlowRig.shaft.material.uniforms.uOpacity.value = .03 + l * .15;
  finalGlowRig.pool.material.opacity = .04 + l * .16;
}

function setupEnvironmentLighting() {
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    // Reflections only on gilt and metal, so floors and walls keep their dark, warm tone.
    giltEnvMap = pmrem.fromScene(new RoomEnvironment(), .04).texture;
    pmrem.dispose();
  } catch (error) {
    console.warn("Environment reflections unavailable.", error);
  }
}

function buildSceneryDetails() {
  // ── Entrance: a floor medallion, flanking plinths and a shaft of light on Lilith
  const medallionGilt = makeGiltMaterial();
  [[2.05, 2.16], [3.3, 3.36], [3.48, 3.51]].forEach(([inner, outer]) => {
    const ring = new THREE.Mesh(new THREE.RingGeometry(inner, outer, 96), medallionGilt);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(0, .011, 0);
    scene.add(ring);
  });
  const inlay = new THREE.Mesh(new THREE.CircleGeometry(2.05, 96), new THREE.MeshStandardMaterial({ color: 0x261215, roughness: .5, metalness: .05 }));
  inlay.rotation.x = -Math.PI / 2;
  inlay.position.set(0, .004, 0);
  scene.add(inlay);
  for (let i = 0; i < 13; i++) {
    const angle = (i / 13) * Math.PI * 2;
    pushArch("gilt", Math.cos(angle) * 2.72, .014, Math.sin(angle) * 2.72, .09, .012, .09, 0xffffff, angle + Math.PI / 4);
  }
  [-3.75, 3.75].forEach((x) => {
    pushArch("stone", x, .1, 6.15, .9, .2, .9, 0x1f1113);
    pushArch("stone", x, .7, 6.15, .66, 1.0, .66, 0x432d2f);
    pushArch("gilt", x, 1.23, 6.15, .78, .06, .78);
    const brass = makeGiltMaterial(0xc29755);
    const cradle = new THREE.Mesh(new THREE.LatheGeometry([
      [0,0],[.21,0],[.217,.045],[.162,.055],[.135,.13],[.194,.16],[.186,.192],[.155,.175],[.11,.092],[0,.088]
    ].map(([r,y]) => new THREE.Vector2(r,y)), 24), brass);
    cradle.position.set(x, 1.253, 6.15);
    const orb = new THREE.Mesh(new THREE.SphereGeometry(.207, 24, 16), new THREE.MeshStandardMaterial({
      color:0xffdbb2, emissive:0xffc78b, emissiveIntensity:.55, roughness:.41
    }));
    orb.position.set(x, 1.562, 6.15);
    const aura = makeGlowSprite(0xffbd7c, .89, .23);
    aura.position.copy(orb.position);
    for(const dx of [-.193,.193]) {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(.019,.024,.31,8),brass);
      strut.position.set(x+dx,1.43,6.15);
      strut.rotation.z=dx<0?-.26:.26;
      scene.add(strut);
    }
    scene.add(cradle,orb,aura);
    createLightPool(x, 6.15, 1.5, 0xffc985, .11);
    registerCollisionCircle(x, 6.15, .62, { tags: ["indoor"] });
  });
  createLightShaft(new THREE.Vector3(0, 8.1, 5.2), new THREE.Vector3(0, 0, 6.1), .45, 2.1, 0xffe0aa, .09);
  createLightPool(0, 5.6, 2.6, 0xffd9a0, .121);
  createParticles({ count: lowPowerDevice ? 26 : 44, area: { x: 0, y: .2, z: 4.4, w: 5.5, h: 6.5, d: 4.5 }, color: 0xf3d79a, size: .035, opacity: .5, id: "entrance-dust" });

  // ── Beginnings (dawn, joy): rose-gold light, a bench to sit and remember
  createBench(new THREE.Vector3(-19.6, 0, 0), Math.PI / 2);
  createBlobShadow(-19.6, 0, 1.4, 2.8, .26);
  registerCollisionCircle(-19.6, 0, 1.3, { tags: ["indoor"] });
  createLightPool(-17, 0, 4.2, 0xffb98f, .088, .055);
  createLightPool(-23.4, 0, 3, 0xffcf9a, .077);
  createParticles({ count: lowPowerDevice ? 22 : 36, area: { x: -17, y: .3, z: 0, w: 14, h: 5.5, d: 12 }, color: 0xffd7a8, size: .032, opacity: .45, id: "beginnings-dust" });

  // ── Everyday magic: warm amber, a bench beside the path to the secret door
  createBench(new THREE.Vector3(17, 0, 2.6), Math.PI);
  createBlobShadow(17, 2.6, 2.8, 1.35, .26);
  registerCollisionCircle(17, 2.6, 1.3, { tags: ["indoor"] });
  createLightPool(17, 0, 4.4, 0xffc58e, .083);
  createParticles({ count: lowPowerDevice ? 22 : 36, area: { x: 17, y: .3, z: 0, w: 14, h: 5.5, d: 12 }, color: 0xffd9a0, size: .032, opacity: .45, id: "everyday-dust" });

  // ── Portrait gallery (remembrance): a pale shaft over the archive, quiet benches
  createLightShaft(new THREE.Vector3(0, 8.0, -19), new THREE.Vector3(0, 0, -19), .5, 1.7, 0xffccd3, .08);
  createLightPool(0, -19, 2.2, 0xffd0d7, .11);
  [[-5.6, Math.PI / 2], [5.6, -Math.PI / 2]].forEach(([x, rot]) => {
    createBench(new THREE.Vector3(x, 0, -19), rot);
    createBlobShadow(x, -19, 1.4, 2.8, .26);
    registerCollisionCircle(x, -19, 1.3, { tags: ["indoor"] });
  });
  createParticles({ count: lowPowerDevice ? 22 : 34, area: { x: 0, y: .3, z: -19, w: 18, h: 6, d: 14 }, color: 0xffccd4, size: .03, opacity: .4, id: "portraits-dust" });

  // ── Garden (joy of life): stone path, lanterns and a tree of life in bloom
  const dummy = new THREE.Object3D();
  const lanternSpots = [[-1.7,-32.4], [1.7,-32.4], [-1.7,-35.4], [1.7,-35.4], [-4.03,-42.5], [-10.22,-44.7]];
  const iron = new THREE.MeshStandardMaterial({ color: 0x302725, roughness: .52, metalness: .38 });
  const bronze = new THREE.MeshStandardMaterial({ color: 0x9c7449, roughness: .57, metalness: .52 });
  const lightGlass = new THREE.MeshStandardMaterial({ color:0xffd79b, roughness:.36, emissive:0xffb354, emissiveIntensity:.62 });
  const lanternBatch = (geometry, material, transforms) => {
    const mesh = new THREE.InstancedMesh(geometry, material, lanternSpots.length * transforms.length);
    lanternSpots.forEach(([x,z],i) => transforms.forEach(([dx,y,dz,sx,sy,sz,ry=0],j) => {
      dummy.position.set(x+dx,y,z+dz);
      dummy.scale.set(sx,sy,sz);
      dummy.rotation.set(0,ry,0);
      dummy.updateMatrix();
      mesh.setMatrixAt(i*transforms.length+j,dummy.matrix);
    }));
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
    scene.add(mesh);
    gardenDetailMeshes.push(mesh);
  };
  const lanternY = 1.13;
  lanternBatch(new THREE.CylinderGeometry(1,1,1,12), iron,
    [[0,.048,0,.148,.096,.148],[0,.171,0,.075,.205,.075],[0,.555,0,.039,.914,.039],[0,.958,0,.058,.118,.058]]);
  lanternBatch(new THREE.BoxGeometry(1,1,1), bronze,
    [[0,.99,0,.26,.055,.26],[0,1.287,0,.266,.047,.266],
      [-.107,lanternY,-.107,.025,.29,.025],[.107,lanternY,-.107,.025,.29,.025],
      [-.107,lanternY,.107,.025,.29,.025],[.107,lanternY,.107,.025,.29,.025]]);
  lanternBatch(new THREE.BoxGeometry(1,1,1), lightGlass, [[0,1.141,0,.203,.274,.203]]);
  lanternBatch(new THREE.ConeGeometry(1,1,4), iron, [[0,1.365,0,.197,.174,.197,Math.PI/4]]);
  lanternBatch(new THREE.SphereGeometry(1,8,6), bronze, [[0,1.425,0,.022,.067,.022],[0,1.471,0,.035,.036,.035]]);
  lanternSpots.forEach(([x,z]) => {
    gardenDetailMeshes.push(createLightPool(x,z,1.16,0xffc070,.112,.027));
    registerCollisionCircle(x,z,.25);
  });

  const blossomCount = lowPowerDevice ? 90 : 150;
  const blossoms = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.075, 0), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), blossomCount);
  const blossomColors = [0xffc6c8, 0xffe2a6, 0xffd0d5, 0xfff2d6];
  for (let i = 0; i < blossomCount; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = Math.sqrt(Math.random()) * 2.7;
    dummy.position.set(Math.cos(a) * r, 4.4 + Math.random() * 3.1, -41 + Math.sin(a) * r * .85);
    dummy.rotation.set(Math.random() * 3, Math.random() * 3, 0);
    dummy.scale.setScalar(.6 + Math.random() * .9);
    dummy.updateMatrix();
    blossoms.setMatrixAt(i, dummy.matrix);
    blossoms.setColorAt(i, archColor.setHex(blossomColors[i % blossomColors.length]));
  }
  blossoms.instanceMatrix.needsUpdate = true;
  blossoms.instanceColor.needsUpdate = true;
  scene.add(blossoms);
  gardenDetailMeshes.push(blossoms);
  gardenDetailMeshes.push(createLightPool(0, -41, 4.4, 0xffd6d8, .072, .03));

  // ── Final room (mourning): a runner aisle between candles, monumental columns,
  //    a memorial ledge and a shaft of light that wakes as you approach.
  const runner = addBox(new THREE.Vector3(0, .012, -60.6), new THREE.Vector3(2.3, .024, 14.6), new THREE.MeshStandardMaterial({ color: 0xffdad1, map: materialDetail("carpet"), roughness: .96, metalness: 0 }));
  runner.receiveShadow = true;
  [-3.3, 3.3].forEach((x) => {
    const column = new THREE.Mesh(new THREE.CylinderGeometry(.4, .44, 7.4, 28), new THREE.MeshStandardMaterial({ color: 0x776265, map: materialDetail("stone"), roughness: .62, metalness: .05 }));
    column.position.set(x, 3.7 + .4, -67.9);
    scene.add(column);
    pushArch("stone", x, .2, -67.9, 1.0, .4, 1.0, 0x201315);
    pushArch("gilt", x, .44, -67.9, 1.02, .06, 1.02);
    pushArch("stone", x, 7.85, -67.9, 1.05, .5, 1.05, 0x342124);
    pushArch("gilt", x, 7.56, -67.9, 1.12, .08, 1.12);
    registerCollisionCircle(x, -67.9, .72, { tags: ["indoor"] });
  });
  pushArch("stone", 0, .3, -68.5, 4.6, .6, .55, 0x291a1c);
  pushArch("gilt", 0, .615, -68.5, 4.7, .03, .6);
  registerCollisionCircle(-1.6, -68.4, .55, { tags: ["indoor"] });
  registerCollisionCircle(0, -68.4, .55, { tags: ["indoor"] });
  registerCollisionCircle(1.6, -68.4, .55, { tags: ["indoor"] });

  const candles = [];
  [-56.2, -58.6, -61, -63.4, -65.8].forEach((z) => {
    addCandle(candles, -1.85, 1.05, z, .3 + Math.random() * .08);
    addCandle(candles, 1.85, 1.05, z, .3 + Math.random() * .08);
    registerCollisionCircle(-1.85, z, .22, { tags: ["indoor"] });
    registerCollisionCircle(1.85, z, .22, { tags: ["indoor"] });
  });
  const standCount = candles.length;
  [-1.12, 0, 1.12].forEach((x) => addCandle(candles, x, .632, -68.37, x === 0 ? .43 : .28));
  finalCandleSystem = buildCandleSystem(candles, { stand: true });
  // Candles on the ledge have no stand: collapse their stand instances.
  for (let i = standCount; i < candles.length; i++) {
    finalCandleSystem.dummy.position.set(0, -10, 0);
    finalCandleSystem.dummy.scale.setScalar(.0001);
    finalCandleSystem.dummy.updateMatrix();
    finalCandleSystem.meshes[0].setMatrixAt(i, finalCandleSystem.dummy.matrix);
  }
  finalCandleSystem.meshes[0].instanceMatrix.needsUpdate = true;
  candles.slice(0, standCount).forEach((c) => createLightPool(c.x, c.z, .9, 0xffb468, .099, .03));
  createParticles({ count: lowPowerDevice ? 24 : 40, area: { x: 0, y: .3, z: -63, w: 8, h: 6.5, d: 9 }, color: 0xf0d6a8, size: .03, opacity: .42, id: "final-dust" });

  // ── Thirteenth room: moonlight falling through the skylight onto the candles
  createLightShaft(new THREE.Vector3(39, 8.0, 0), new THREE.Vector3(39, 0, 0), 2.05, 2.75, 0xffc3cd, .07);
  createLightPool(39, 0, 3.4, 0xffb0bc, .066);
}
// ───────────────────────────────────────────────────────────────────────────
// Stars and lights: faceted gilt stars, soft glows, lens flares, the lights
// visitors leave for Lilith, a living night sky and the rose garden.
// ───────────────────────────────────────────────────────────────────────────
const starGeometryCache = new Map();
const entranceStars = [];
const sparkBursts = [];
const gardenLightOrigin = new THREE.Vector3(8.2, 1.42, -43.5);
let flareTexture = null;
let skyStarMaterial = null;
let petalSystem = null;
let poolCandleSystem = null;

function getStarGeometry(points = 5, outer = .16, inner = .07, depth = .045) {
  const key = `${points}-${outer}-${inner}-${depth}`;
  if (starGeometryCache.has(key)) return starGeometryCache.get(key);
  const shape = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i / (points * 2)) * Math.PI * 2 + Math.PI / 2;
    if (i === 0) shape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else shape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: depth * .7, bevelSize: inner * .3, bevelSegments: 2, curveSegments: 1 });
  geometry.center();
  geometry.computeVertexNormals();
  starGeometryCache.set(key, geometry);
  return geometry;
}

function getFlareTexture() {
  if (flareTexture) return flareTexture;
  flareTexture = gradientCanvasTexture(256, (ctx, s) => {
    const c = s / 2;
    const core = ctx.createRadialGradient(c, c, 0, c, c, c * .5);
    core.addColorStop(0, "rgba(255,255,255,1)");
    core.addColorStop(.18, "rgba(255,255,255,.55)");
    core.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = core;
    ctx.fillRect(0, 0, s, s);
    ctx.globalCompositeOperation = "lighter";
    const ray = (angle, length, width, alpha) => {
      ctx.save();
      ctx.translate(c, c);
      ctx.rotate(angle);
      const g = ctx.createLinearGradient(-length, 0, length, 0);
      g.addColorStop(0, "rgba(255,255,255,0)");
      g.addColorStop(.5, `rgba(255,255,255,${alpha})`);
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(0, 0, length, width, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
    ray(0, c * .98, 2.6, .9);
    ray(Math.PI / 2, c * .98, 2.6, .9);
    ray(Math.PI / 4, c * .55, 1.6, .45);
    ray(-Math.PI / 4, c * .55, 1.6, .45);
  });
  return flareTexture;
}

function makeGlowSprite(color, size, opacity, map = getPoolTexture()) {
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  sprite.scale.setScalar(size);
  return sprite;
}

function applyMemoryStarState(entry, found) {
  entry.found = found;
  if (found) {
    entry.coreMaterial.color.setHex(palette.goldSoft);
    entry.coreMaterial.emissive.setHex(0xffcf7a);
    entry.coreMaterial.emissiveIntensity = 1.6;
    entry.glow.material.color.setHex(0xffd58f);
    entry.glow.material.opacity = .62;
    entry.glowSize = 1.45;
    entry.flare.material.opacity = .5;
    entry.haloMaterial.color.setHex(0xffe2a6);
    entry.haloMaterial.opacity = .55;
    if (entry.beam) entry.beam.material.uniforms.uOpacity.value = 0;
  } else {
    entry.coreMaterial.color.setHex(0xa57a4c);
    entry.coreMaterial.emissive.setHex(0x6a1c14);
    entry.coreMaterial.emissiveIntensity = .7;
    entry.glow.material.color.setHex(0xff7a5c);
    entry.glow.material.opacity = .3;
    entry.glowSize = .95;
    entry.flare.material.opacity = 0;
    entry.haloMaterial.color.setHex(0xc0604c);
    entry.haloMaterial.opacity = .24;
    if (entry.beam) entry.beam.material.uniforms.uOpacity.value = .085;
  }
}

function spawnSparkBurst(position, color = 0xffd993, count = 46) {
  const positions = new Float32Array(count * 3);
  const velocities = [];
  for (let i = 0; i < count; i++) {
    positions.set([position.x, position.y, position.z], i * 3);
    const dir = new THREE.Vector3(Math.random() - .5, Math.random() - .3, Math.random() - .5).normalize();
    velocities.push(dir.multiplyScalar(.8 + Math.random() * 1.6));
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const points = new THREE.Points(geometry, new THREE.PointsMaterial({ color, size: .07, map: getPoolTexture(), transparent: true, opacity: 1, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(points);
  const ring = makeGlowSprite(color, .2, .9, getFlareTexture());
  ring.position.copy(position);
  scene.add(ring);
  sparkBursts.push({ points, velocities, ring, age: 0 });
}

function updateSparkBursts(delta) {
  for (let b = sparkBursts.length - 1; b >= 0; b--) {
    const burst = sparkBursts[b];
    burst.age += delta;
    const life = burst.age / 1.8;
    const arr = burst.points.geometry.attributes.position.array;
    burst.velocities.forEach((v, i) => {
      v.y -= delta * .9;
      v.multiplyScalar(1 - delta * 1.4);
      arr[i * 3] += v.x * delta;
      arr[i * 3 + 1] += v.y * delta;
      arr[i * 3 + 2] += v.z * delta;
    });
    burst.points.geometry.attributes.position.needsUpdate = true;
    burst.points.material.opacity = Math.max(0, 1 - life);
    burst.ring.scale.setScalar(.2 + easeOutCubic(Math.min(1, life * 1.6)) * 3.2);
    burst.ring.material.opacity = Math.max(0, .9 - life * 1.2);
    if (life >= 1) {
      scene.remove(burst.points, burst.ring);
      burst.points.geometry.dispose();
      burst.points.material.dispose();
      burst.ring.material.dispose();
      sparkBursts.splice(b, 1);
    }
  }
}

function createSkyDome() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTop: { value: new THREE.Color(0x040205) },
      uMid: { value: new THREE.Color(0x14060b) },
      uHorizon: { value: new THREE.Color(0x4a1a1c) },
      uGlow: { value: new THREE.Color(0x7a3524) },
      uMoonDir: { value: new THREE.Vector3(9, 12, -8).normalize() }
    },
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform vec3 uTop;
      uniform vec3 uMid;
      uniform vec3 uHorizon;
      uniform vec3 uGlow;
      uniform vec3 uMoonDir;
      varying vec3 vDir;
      void main() {
        float h = vDir.y;
        vec3 color = mix(uHorizon, uMid, smoothstep(-0.05, 0.28, h));
        color = mix(color, uTop, smoothstep(0.28, 0.9, h));
        color += uGlow * pow(max(1.0 - abs(h), 0.0), 9.0) * 0.35;
        float moon = max(dot(normalize(vDir), uMoonDir), 0.0);
        color += vec3(1.0, 0.86, 0.78) * (pow(moon, 60.0) * 0.35 + pow(moon, 8.0) * 0.06);
        gl_FragColor = vec4(color, 1.0);
      }`,
    side: THREE.BackSide,
    depthWrite: false
  });
}

function createSkyStars(count) {
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);
  const tints = new Float32Array(count * 3);
  const palettes = [[1, .95, .9], [1, .86, .78], [1, .78, .8], [.92, .93, 1]];
  for (let i = 0; i < count; i++) {
    const u = Math.random();
    const theta = Math.random() * Math.PI * 2;
    const y = .08 + u * .92;
    const r = Math.sqrt(1 - y * y);
    const radius = 58 + Math.random() * 12;
    positions.set([Math.cos(theta) * r * radius, y * radius, -40 + Math.sin(theta) * r * radius], i * 3);
    sizes[i] = Math.pow(Math.random(), 3) * 3.2 + .7;
    phases[i] = Math.random() * 100;
    tints.set(palettes[i % palettes.length], i * 3);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
  geometry.setAttribute("aTint", new THREE.BufferAttribute(tints, 3));
  skyStarMaterial = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uPixelRatio: { value: renderer.getPixelRatio() } },
    vertexShader: `
      attribute float aSize;
      attribute float aPhase;
      attribute vec3 aTint;
      uniform float uTime;
      uniform float uPixelRatio;
      varying float vTwinkle;
      varying vec3 vTint;
      void main() {
        vTwinkle = 0.55 + 0.45 * sin(uTime * (0.6 + fract(aPhase) * 1.8) + aPhase);
        vTint = aTint;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * uPixelRatio * (0.75 + 0.35 * vTwinkle) * 2.2;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      varying float vTwinkle;
      varying vec3 vTint;
      void main() {
        vec2 p = gl_PointCoord - 0.5;
        float d = length(p);
        float core = smoothstep(0.5, 0.0, d);
        float a = core * core * vTwinkle;
        gl_FragColor = vec4(vTint * a, a);
      }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const points = new THREE.Points(geometry, skyStarMaterial);
  points.frustumCulled = false;
  scene.add(points);
  return points;
}

function buildRoseHedges() {
  const spots = [];
  const inset = .75;
  const add = (x, z) => spots.push([x, z]);
  for (let x = -12.2; x <= 12.2; x += 1.05) {
    if (Math.abs(x) > 2.6) { add(x, -31 - inset); add(x, -49 + inset); }
  }
  for (let z = -32.6; z >= -47.4; z -= 1.05) { add(-13 + inset, z); add(13 - inset, z); }
  const bushMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, map:materialDetail("leaves"), roughness: .92, metalness: 0, emissive:0x24311c,emissiveIntensity:.3 });
  const bushGeometry = new THREE.IcosahedronGeometry(.62, 2);
  const bp = bushGeometry.attributes.position;
  for(let i=0; i<bp.count; i++) {
    const x=bp.getX(i), y=bp.getY(i), z=bp.getZ(i);
    const f=1+.073*Math.sin(x*23+z*12)*Math.sin(y*25-z*18);
    bp.setXYZ(i,x*f,y*f,z*f);
  }
  bushGeometry.computeVertexNormals();
  const bushes = new THREE.InstancedMesh(bushGeometry, bushMaterial, spots.length);
  const shoots = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),bushMaterial,spots.length*3);
  const roseCount = spots.length * 4;
  const roses = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.085, 1), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .6, emissive: 0x3a0508, emissiveIntensity: .6, flatShading: true }), roseCount);
  const greens = [0x173a20, 0x1d4426, 0x14301b, 0x22492a];
  const reds = [0xb3122a, 0x8e0c20, 0xd0283c, 0xe9a2aa];
  const dummy = new THREE.Object3D();
  let r = 0;
  spots.forEach(([x, z], i) => {
    const s = .85 + Math.random() * .45;
    dummy.position.set(x + (Math.random() - .5) * .2, .45 * s, z + (Math.random() - .5) * .2);
    dummy.rotation.set(Math.random(), Math.random() * 3, 0);
    dummy.scale.set(s, s * (.9 + Math.random() * .35), s);
    dummy.updateMatrix();
    bushes.setMatrixAt(i, dummy.matrix);
    bushes.setColorAt(i, archColor.setHex(greens[i % greens.length]));
    for(let k=0;k<3;k++){
      const a=i*2.39+k*2.094;
      dummy.position.set(x+Math.cos(a)*.33*s,(.46+k*.12)*s,z+Math.sin(a)*.33*s);
      dummy.rotation.set(.1,a,.13*k);
      dummy.scale.set(.32*s,.28*s,.37*s);
      dummy.updateMatrix();
      shoots.setMatrixAt(i*3+k,dummy.matrix);
      shoots.setColorAt(i*3+k,archColor.setHex(greens[(i+k+1)%greens.length]));
    }
    for (let k = 0; k < 4; k++) {
      const a = Math.random() * Math.PI * 2;
      const up = .25 + Math.random() * .7;
      const rad = .62 * s * Math.sqrt(1 - up * up * .5);
      dummy.position.set(x + Math.cos(a) * rad, .45 * s + up * .5 * s, z + Math.sin(a) * rad);
      dummy.rotation.set(Math.random() * 3, Math.random() * 3, 0);
      dummy.scale.setScalar(.8 + Math.random() * .6);
      dummy.updateMatrix();
      roses.setMatrixAt(r, dummy.matrix);
      roses.setColorAt(r, archColor.setHex(reds[(r * 7 + i) % reds.length]));
      r++;
    }
    registerCollisionCircle(x, z, .62 * s);
  });
  [bushes, shoots, roses].forEach((mesh) => {
    mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor.needsUpdate = true;
    scene.add(mesh);
    gardenDetailMeshes.push(mesh);
  });
}

function buildRosePetals(count) {
  const petals = new THREE.InstancedMesh(new THREE.PlaneGeometry(.075, .055), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: .9, depthWrite: false }), count);
  const items = [];
  const tones = [0xc8263a, 0xe14b5c, 0xf2a3ad, 0x9e1628];
  for (let i = 0; i < count; i++) {
    items.push({ x: (Math.random() - .5) * 24, y: Math.random() * 7.5, z: -40 + (Math.random() - .5) * 16, speed: .22 + Math.random() * .25, sway: .4 + Math.random() * .8, phase: Math.random() * 10, spin: .6 + Math.random() * 1.6 });
    petals.setColorAt(i, archColor.setHex(tones[i % tones.length]));
  }
  petals.instanceColor.needsUpdate = true;
  petals.frustumCulled = false;
  scene.add(petals);
  gardenDetailMeshes.push(petals);
  petalSystem = { mesh: petals, items, dummy: new THREE.Object3D() };
}

function updateRosePetals(time, delta) {
  if (!petalSystem) return;
  const { mesh, items, dummy } = petalSystem;
  for (let i = 0; i < mesh.count; i++) {
    const p = items[i];
    p.y -= p.speed * delta;
    if (p.y < .03) { p.y = 6.5 + Math.random() * 1.5; p.x = (Math.random() - .5) * 24; p.z = -40 + (Math.random() - .5) * 16; }
    dummy.position.set(p.x + Math.sin(time * p.sway + p.phase) * .35, p.y, p.z + Math.cos(time * p.sway * .8 + p.phase) * .25);
    dummy.rotation.set(time * p.spin + p.phase, time * p.spin * .7, Math.sin(time + p.phase) * .8);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
}

function buildGardenEnhancements() {
  createSkyStars(lowPowerDevice ? 420 : 720);
  const moonHalo = makeGlowSprite(0xcad9ef, 5.8, .105);
  const moonAura = makeGlowSprite(0x9aaec7, 11.5, .035);
  [moonHalo, moonAura].forEach((sprite) => {
    sprite.position.set(9, 12, -48.65);
    scene.add(sprite);
    gardenDetailMeshes.push(sprite);
  });
  buildRoseHedges();
  buildRosePetals(graphicProfiles.high.petals);
  const floating = [];
  [[-7.9, -42.6], [-6.1, -44.4], [-7.4, -44.9], [-5.9, -42.9], [-8.4, -43.9]].forEach(([x, z]) => addCandle(floating, x, POND.waterY + .012, z, .075));
  poolCandleSystem = buildCandleSystem(floating, { stand: false });
  poolCandleSystem.meshes.forEach((mesh) => gardenDetailMeshes.push(mesh));
}

// ───────────────────────────────────────────────────────────────────────────
// Grand pieces: golden LED ribbons, crystal chandeliers, velvet drapes and
// festoon lights. Joy and mourning share the same golden light.
// ───────────────────────────────────────────────────────────────────────────
const ledMaterials = [];
const chandeliers = [];
let festoonGlow = null;

// A golden LED ribbon. A soft pulse runs along it in the direction of `flow`.
function createLedStrip(start, end, { color = 0xffc65a, width = .05, glowWidth = .85, speed = 2.2, y = .034 } = {}) {
  const dir = new THREE.Vector3().subVectors(end, start);
  const length = dir.length();
  const angle = Math.atan2(dir.x, dir.z);
  const uniforms = { uTime: { value: 0 }, uColor: { value: new THREE.Color(color) }, uLength: { value: length }, uSpeed: { value: speed } };
  const common = `
    uniform float uTime;
    uniform vec3 uColor;
    uniform float uLength;
    uniform float uSpeed;
    varying vec2 vUv;
    float pulse() {
      float along = vUv.y * uLength;
      float wave = pow(0.5 + 0.5 * sin(along * 1.1 - uTime * uSpeed), 8.0);
      float shimmer = 0.92 + 0.08 * sin(along * 13.0 - uTime * 3.0);
      return (0.78 + wave * 0.9) * shimmer;
    }`;
  const vertexShader = `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
  const stripMaterial = new THREE.ShaderMaterial({
    uniforms, vertexShader,
    fragmentShader: `${common}
      void main() {
        float core = 1.0 - smoothstep(0.25, 0.5, abs(vUv.x - 0.5));
        vec3 c = mix(uColor, vec3(1.0, 0.96, 0.86), core * 0.55) * pulse() * 1.35;
        gl_FragColor = vec4(c, 1.0);
      }`
  });
  const glowMaterial = new THREE.ShaderMaterial({
    uniforms, vertexShader,
    fragmentShader: `${common}
      void main() {
        float d = abs(vUv.x - 0.5) * 2.0;
        float a = (pow(1.0 - clamp(d, 0.0, 1.0), 2.2) * 0.7 + pow(1.0 - clamp(d, 0.0, 1.0), 8.0) * 0.6) * pulse();
        float ends = smoothstep(0.0, 0.03, vUv.y) * smoothstep(1.0, 0.97, vUv.y);
        a *= ends;
        gl_FragColor = vec4(uColor * a, a);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  });
  ledMaterials.push(stripMaterial);
  const center = new THREE.Vector3().addVectors(start, end).multiplyScalar(.5);
  const strip = new THREE.Mesh(new THREE.PlaneGeometry(width, length), stripMaterial);
  strip.rotation.set(-Math.PI / 2, 0, angle + Math.PI);
  strip.position.set(center.x, y, center.z);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(glowWidth, length), glowMaterial);
  glow.rotation.copy(strip.rotation);
  glow.position.set(center.x, y - .003, center.z);
  glow.renderOrder = 2;
  scene.add(strip, glow);
  return { strip, glow };
}

function createChandelier(x, z, { ceilingY = 8.2, drop = 2.5, scale = 1 } = {}) {
  const group = new THREE.Group();
  group.position.set(x, ceilingY - drop * scale, z);
  group.scale.setScalar(scale);
  const gilt = makeGiltMaterial();
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(.022, .022, drop - .9, 6), gilt);
  chain.position.y = .9 + (drop - .9) / 2;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(.05, .1, 1.1, 12), gilt);
  stem.position.y = .35;
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(.24, 20, 14), gilt);
  bowl.scale.y = .7;
  bowl.position.y = -.18;
  const finial = new THREE.Mesh(new THREE.ConeGeometry(.08, .34, 12), gilt);
  finial.rotation.x = Math.PI;
  finial.position.y = -.48;
  const crown = new THREE.Mesh(new THREE.TorusGeometry(.22, .025, 8, 32), gilt);
  crown.rotation.x = Math.PI / 2;
  crown.position.y = .9;
  group.add(chain, stem, bowl, finial, crown);

  const tiers = [{ r: 1.05, y: 0, n: 12 }, { r: .62, y: .55, n: 8 }];
  const lights = [];
  tiers.forEach((tier) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(tier.r, .032, 8, 64), gilt);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = tier.y;
    group.add(ring);
    for (let i = 0; i < tier.n; i++) {
      const a = (i / tier.n) * Math.PI * 2;
      lights.push({ x: Math.cos(a) * tier.r, y: tier.y, z: Math.sin(a) * tier.r, a, r: tier.r });
    }
  });
  const dummy = new THREE.Object3D();
  const cups = new THREE.InstancedMesh(new THREE.CylinderGeometry(.075, .045, .07, 12), gilt, lights.length);
  const wax = new THREE.InstancedMesh(new THREE.CylinderGeometry(.03, .032, .18, 10), new THREE.MeshStandardMaterial({ color: 0xf6ecdc, roughness: .6, emissive: 0x4a2a12, emissiveIntensity: .45 }), lights.length);
  const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(.045, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfff0cf, toneMapped: false }), lights.length);
  const glowPositions = new Float32Array(lights.length * 3);
  lights.forEach((l, i) => {
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.position.set(l.x, l.y + .05, l.z);
    dummy.updateMatrix();
    cups.setMatrixAt(i, dummy.matrix);
    dummy.position.set(l.x, l.y + .17, l.z);
    dummy.updateMatrix();
    wax.setMatrixAt(i, dummy.matrix);
    dummy.position.set(l.x, l.y + .3, l.z);
    dummy.scale.set(1, 1.5, 1);
    dummy.updateMatrix();
    bulbs.setMatrixAt(i, dummy.matrix);
    glowPositions.set([l.x, l.y + .3, l.z], i * 3);
  });

  const crystalSpots = [];
  tiers.forEach((tier) => {
    const n = tier.n * 3;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + .1;
      crystalSpots.push([Math.cos(a) * tier.r, tier.y - .14 - (i % 3) * .05, Math.sin(a) * tier.r, i % 3 === 0 ? 1.25 : .9]);
    }
  });
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const r = .25 + (i % 2) * .12;
    crystalSpots.push([Math.cos(a) * r, -.45 - (i % 3) * .12, Math.sin(a) * r, 1.1]);
  }
  const crystals = new THREE.InstancedMesh(
    new THREE.OctahedronGeometry(.045, 0),
    new THREE.MeshStandardMaterial({ color: 0xfff6ee, roughness: .04, metalness: .1, envMap: giltEnvMap, envMapIntensity: 1.8, emissive: 0x5a3020, emissiveIntensity: .5, transparent: true, opacity: .9 }),
    crystalSpots.length
  );
  crystalSpots.forEach(([cx, cy, cz, s], i) => {
    dummy.position.set(cx, cy, cz);
    dummy.rotation.set(0, i * .7, 0);
    dummy.scale.set(s * .8, s * 2.1, s * .8);
    dummy.updateMatrix();
    crystals.setMatrixAt(i, dummy.matrix);
  });
  [cups, wax, bulbs, crystals].forEach((mesh) => {
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
    group.add(mesh);
  });
  const glowGeometry = new THREE.BufferGeometry();
  glowGeometry.setAttribute("position", new THREE.BufferAttribute(glowPositions, 3));
  const glows = new THREE.Points(glowGeometry, new THREE.PointsMaterial({ color: 0xffcf8a, size: .55, map: getPoolTexture(), transparent: true, opacity: .75, depthWrite: false, blending: THREE.AdditiveBlending }));
  group.add(glows);
  const heart = makeGlowSprite(0xffd9a0, 3.6, .22);
  heart.position.y = .2;
  group.add(heart);
  scene.add(group);
  createLightPool(x, z, 3.2 * scale, 0xffcf96, .1, .03);
  chandeliers.push({ group, glows, phase: Math.random() * 10 });
  return group;
}

// Red velvet drape with gathered folds, tied back with a gilt cord.
function createDrape(outerX, innerX, z, { top = 7.75, tieY = 2.1, color = 0x6a0f1c } = {}) {
  const width = Math.abs(innerX - outerX);
  const height = top;
  const geometry = new THREE.PlaneGeometry(width, height, 36, 48);
  const pos = geometry.attributes.position;
  const side = Math.sign(innerX - outerX);
  for (let i = 0; i < pos.count; i++) {
    const lx = pos.getX(i);
    const ly = pos.getY(i);
    const y = ly + height / 2;
    const u = (lx + width / 2) / width;
    const pinch = Math.exp(-Math.pow((y - tieY) / 1.6, 2)) * .7 + (y < tieY ? .25 : 0);
    const fromOuter = u * width;
    const gathered = fromOuter * (1 - pinch * .62);
    const folds = Math.sin(u * Math.PI * 9 * (1 + pinch * .4)) * (.07 + pinch * .07);
    pos.setX(i, outerX + side * gathered);
    pos.setY(i, y);
    pos.setZ(i, folds + (1 - u) * .04);
  }
  geometry.computeVertexNormals();
  const material = new THREE.MeshStandardMaterial({ color, map:materialDetail("velvet"), roughness: .82, metalness: 0, side: THREE.DoubleSide, emissive: 0x1c0306, emissiveIntensity: .55 });
  const drape = new THREE.Mesh(geometry, material);
  drape.position.set(0, 0, z);
  scene.add(drape);
  const gatheredWidth = width * (1 - .7 * .62);
  const tieX = outerX + side * gatheredWidth * .5;
  const gold = makeGiltMaterial(0xd9ab58);
  const braidShade = makeGiltMaterial(0xaf7d33);
  for (let twist=0;twist<2;twist++){
    const pts=[];
    for(let j=0;j<=64;j++){
      const a=j*Math.PI*2/64, w=12*a+twist*Math.PI;
      pts.push(new THREE.Vector3(tieX+Math.cos(a)*(gatheredWidth*.52+.012*Math.cos(w)),
        tieY+Math.cos(a)*.042+.017*Math.sin(w),z+Math.sin(a)*(.154+.013*Math.cos(w))+.032));
    }
    scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.slice(0,-1),true),64,.019,5,true),twist?braidShade:gold));
  }
  const knot = new THREE.Mesh(new THREE.SphereGeometry(.068,12,8),gold);
  knot.position.set(tieX+side*.115,tieY,z+.182);
  knot.scale.set(1.26,.82,.78);
  scene.add(knot);
  for(let i=0;i<2;i++){
    const end=knot.position.clone().add(new THREE.Vector3(side*(.13+i*.21),-.25-i*.09,.015+i*.026));
    const cordCurve=new THREE.CubicBezierCurve3(knot.position.clone(),
      knot.position.clone().add(new THREE.Vector3(side*.22,.05,.046)),
      end.clone().add(new THREE.Vector3(side*.02,.145,.025)),end);
    scene.add(new THREE.Mesh(new THREE.TubeGeometry(cordCurve,16,.023,7,false),gold));
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(.046,.065,.055,10),braidShade);
    collar.position.copy(end);
    const tassel = new THREE.Mesh(new THREE.CylinderGeometry(.035,.10,.19,12), gold);
    tassel.position.copy(end).add(new THREE.Vector3(0,-.101,0));
    const fringe = [];
    for(let j=0;j<12;j++){
      const a=j*Math.PI*2/12;
      fringe.push(new THREE.Vector3(end.x+Math.cos(a)*.056,end.y-.04,end.z+Math.sin(a)*.056));
      fringe.push(new THREE.Vector3(end.x+Math.cos(a)*.101,end.y-.198,end.z+Math.sin(a)*.101));
    }
    scene.add(collar,tassel,new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(fringe),new THREE.LineBasicMaterial({color:0x8a602d})));
  }
  return drape;
}

function buildFestoonLights() {
  const anchors = [[-12.6, 4.7, -32.4], [12.6, 4.7, -32.4], [-12.6, 4.7, -47.6], [12.6, 4.7, -47.6], [-4.2, 5.6, -31.3], [4.2, 5.6, -31.3], [0, 5.6, -48.7]];
  const from = new THREE.Vector3(0, 4.4, -41);
  const bulbs = [];
  const wire = [];
  const supports = new THREE.Group();
  const supportMetal = makeGiltMaterial(0x806541);
  anchors.forEach(([x,y,z]) => {
    const dir = Math.abs(x)>12 ? new THREE.Vector3(Math.sign(x),0,0) : new THREE.Vector3(0,0,z < -40 ? -1 : 1);
    const a = new THREE.Vector3(x,y,z), b = a.clone().addScaledVector(dir,.54);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(.023,.029,a.distanceTo(b),8),supportMetal);
    arm.position.copy(a).lerp(b,.5);
    arm.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir);
    supports.add(arm);
  });
  scene.add(supports);
  gardenDetailMeshes.push(supports);
  anchors.forEach(([ax, ay, az]) => {
    const to = new THREE.Vector3(ax, ay, az);
    const length = from.distanceTo(to);
    const sag = .5 + length * .045;
    const steps = Math.max(8, Math.round(length / .62));
    let previous = null;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const p = new THREE.Vector3().lerpVectors(from, to, t);
      p.y -= sag * 4 * t * (1 - t);
      if (previous) wire.push(previous, p);
      previous = p;
      if (i > 1 && i < steps) bulbs.push(p.clone());
    }
  });
  const wireGeometry = new THREE.BufferGeometry().setFromPoints(wire);
  const wireLines = new THREE.LineSegments(wireGeometry, new THREE.LineBasicMaterial({ color: 0x241a14, transparent: true, opacity: .8 }));
  scene.add(wireLines);
  gardenDetailMeshes.push(wireLines);
  const tones = [0xfff0cf, 0xffc76a, 0xff8f86, 0xffe0a8];
  const bulbMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(.05, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), bulbs.length);
  const dummy = new THREE.Object3D();
  const sockets = new THREE.InstancedMesh(new THREE.CylinderGeometry(.021,.029,.056,7), supportMetal, bulbs.length);
  const glowPositions = new Float32Array(bulbs.length * 3);
  const glowColors = new Float32Array(bulbs.length * 3);
  bulbs.forEach((p, i) => {
    dummy.position.copy(p); dummy.position.y -= .023;
    dummy.scale.setScalar(1); dummy.updateMatrix();
    sockets.setMatrixAt(i,dummy.matrix);
    dummy.position.y -= .054;
    dummy.scale.set(.86,1.05,.86);
    dummy.updateMatrix();
    bulbMesh.setMatrixAt(i, dummy.matrix);
    archColor.setHex(tones[i % tones.length]);
    bulbMesh.setColorAt(i, archColor);
    glowPositions.set([p.x, p.y - .06, p.z], i * 3);
    glowColors.set([archColor.r, archColor.g, archColor.b], i * 3);
  });
  bulbMesh.instanceMatrix.needsUpdate = true;
  bulbMesh.instanceColor.needsUpdate = true;
  sockets.instanceMatrix.needsUpdate = true;
  sockets.computeBoundingSphere();
  scene.add(bulbMesh,sockets);
  gardenDetailMeshes.push(bulbMesh,sockets);
  const glowGeometry = new THREE.BufferGeometry();
  glowGeometry.setAttribute("position", new THREE.BufferAttribute(glowPositions, 3));
  glowGeometry.setAttribute("color", new THREE.BufferAttribute(glowColors, 3));
  festoonGlow = new THREE.Points(glowGeometry, new THREE.PointsMaterial({ size: .7, map: getPoolTexture(), vertexColors: true, transparent: true, opacity: .7, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(festoonGlow);
  gardenDetailMeshes.push(festoonGlow);
}

function updateGrandPieces(time, delta) {
  ledMaterials.forEach((material) => { material.uniforms.uTime.value = time; });
  chandeliers.forEach((c) => {
    c.group.rotation.y += delta * .015;
    c.group.rotation.z = Math.sin(time * .35 + c.phase) * .004;
    c.glows.material.opacity = .68 + Math.sin(time * 5.3 + c.phase) * .04 + Math.sin(time * 11.7 + c.phase) * .03;
  });
  if (festoonGlow?.visible) festoonGlow.material.opacity = .62 + Math.sin(time * 1.3) * .1;
}

function buildGrandPieces() {
  // Joy: crystal chandeliers over the hall and the two warm rooms.
  createChandelier(0, 0, { drop: 2.6, scale: 1.05 });
  createChandelier(-17, 0, { drop: 2.3, scale: .9 });
  createChandelier(17, 0, { drop: 2.3, scale: .9 });

  // Mourning: golden LED ribbons guide the way to Lilith, velvet drapes frame her.
  createLedStrip(new THREE.Vector3(-1.2, 0, -53.3), new THREE.Vector3(-1.2, 0, -67.9), { speed: 2.0 });
  createLedStrip(new THREE.Vector3(1.2, 0, -53.3), new THREE.Vector3(1.2, 0, -67.9), { speed: 2.0 });
  createLedStrip(new THREE.Vector3(-2.3, 0, -68.2), new THREE.Vector3(2.3, 0, -68.2), { speed: 1.4, glowWidth: .4 });
  createDrape(-4.2, -2.62, -68.70);
  createDrape(4.2, 2.62, -68.70);
  const pelmet = addBox(new THREE.Vector3(0, 7.82, -68.62), new THREE.Vector3(8.6, .62, .18), new THREE.MeshStandardMaterial({ color: 0x6a0f1c, roughness: .82, emissive: 0x1c0306, emissiveIntensity: .55 }));
  pelmet.receiveShadow = true;
  pushArch("gilt", 0, 7.5, -68.45, 8.65, .05, .06);
  pushArch("gilt", 0, 8.12, -68.45, 8.65, .05, .06);

  // Joy in the garden: festoon lights strung from the tree of life.
  buildFestoonLights();
}

function buildMuseum() {
  setupEnvironmentLighting();
  scene.add(new THREE.HemisphereLight(0xe8b1b8, 0x3f2427, .81));
  scene.add(new THREE.AmbientLight(0xfff3e8, .18));

  const museumFill = new THREE.DirectionalLight(0xf7dfc5, .33);
  museumFill.position.set(10, 13, 7);
  scene.add(museumFill);

  const museumCoolLift = new THREE.DirectionalLight(0x8ca8d6, .115);
  museumCoolLift.position.set(-8, 9, -12);
  scene.add(museumCoolLift);

  const entrance = createRoomShell({
    id: "entrance", x: 0, z: 0, w: 14, d: 14, wallColor: 0x3a2325, floorColor: 0x201416,
    openings: { north: [{ center: 0, width: 4 }], east: [{ center: 0, width: 4 }], west: [{ center: 0, width: 4 }] }
  });
  const beginnings = createRoomShell({
    id: "beginnings", x: -17, z: 0, w: 16, d: 14, wallColor: 0x4a3537, floorColor: 0x2a211f,
    openings: { east: [{ center: 0, width: 4 }] }
  });
  const everyday = createRoomShell({
    id: "everyday", x: 17, z: 0, w: 16, d: 14, wallColor: 0x453031, floorColor: 0x281b1c,
    openings: { west: [{ center: 0, width: 4 }], east: [{ center: 0, width: 4 }] }
  });
  const portraits = createRoomShell({
    id: "portraits", x: 0, z: -19, w: 20, d: 16, wallColor: 0x352123, floorColor: 0x1f1315,
    openings: { south: [{ center: 0, width: 4 }], north: [{ center: 0, width: 4 }] }
  });
  createRoomShell({
    id: "garden", x: 0, z: -40, w: 26, d: 18, wallColor: 0x2e1317, floorColor: 0x1c281d, ceiling: false,
    openings: { south: [{ center: 0, width: 4 }], north: [{ center: 0, width: 4 }] }
  });
  const finalRoom = createRoomShell({
    id: "final", x: 0, z: -61, w: 18, d: 16, wallColor: 0x2b1d1f, floorColor: 0x1a1213,
    openings: { south: [{ center: 0, width: 4 }] }
  });
  finalCeiling = finalRoom.ceiling;
  createRoomShell({
    id: "thirteenth", x: 39, z: 0, w: 16, d: 14, wallColor: palette.violet, floorColor: 0x3c1217,
    openings: { west: [{ center: 0, width: 4 }] }
  });

  createCorridor({ x: -8, z: 0, w: 2, d: 4, axis: "x", wallColor: 0x1e1213 });
  createCorridor({ x: 8, z: 0, w: 2, d: 4, axis: "x", wallColor: 0x1e1213 });
  createCorridor({ x: 0, z: -9, w: 4, d: 4, axis: "z", wallColor: 0x1a0e10 });
  createCorridor({ x: 0, z: -29, w: 4, d: 4, axis: "z", wallColor: 0x160a0c });
  createCorridor({ x: 0, z: -51, w: 4, d: 4, axis: "z", wallColor: 0x11090a });
  createCorridor({ x: 28, z: 0, w: 6, d: 4, axis: "x", wallColor: 0x350b10 });

  addRoomLight(0, 0, 0xffe4bd, 3.3, 16);
  addRoomLight(-17, 0, 0xffd2a0, 3.45, 17);
  addRoomLight(17, 0, 0xffd1ae, 3.25, 17);
  addRoomLight(0, -19, 0xffd2d8, 2.75, 18);
  addRoomLight(0, -61, 0xffddae, .72, 14, 4.2);
  addRoomLight(39, 0, 0xffdcaa, 3.05, 17);

  for (let x = -5; x <= 5; x += 2.5) {
    // Keep all five sconces, but the middle one belongs above the brass picture light.
    addWallSconce(x, x === 0 ? 5.20 : 2.55, 6.78, Math.PI, 0xffd6a0);
  }
  addWallSconce(-24.78, 2.6, -3.8, Math.PI / 2, 0xffc48b);
  addWallSconce(-24.78, 2.6, 3.8, Math.PI / 2, 0xffc48b);
  addWallSconce(24.78, 2.6, -3.8, -Math.PI / 2, 0xffcca1);
  addWallSconce(24.78, 2.6, 3.8, -Math.PI / 2, 0xffcca1);

  buildEntrance(entrance);
  buildBeginnings();
  buildEveryday();
  buildPortraitGallery();
  buildGarden();
  finalizeFlowers();
  buildFinalRoom();
  buildThirteenthRoom();
  buildMemoryStars();
  buildSecretDoor();
  buildConstellation();
  buildSceneryDetails();
  buildGrandPieces();
  finalizeArchitecture();
  finalizeLightStrips();
  updateSecretRoomState(false);
}

function buildEntrance() {
  const portrait = createArtwork(museumData.entrancePortrait, new THREE.Vector3(0, 2.72, 6.68), Math.PI, { w: 2.85, h: 3.25, hideLabel: true }, "entrance");
  portrait.children.forEach((child) => {
    if (child.userData.interaction) child.userData.interaction.item = museumData.entrancePortrait;
  });

  for (let i = 0; i < 13; i++) {
    const angle = (i / 13) * Math.PI * 2;
    const radius = 2.5 + (i % 3) * .55;
    const star = new THREE.Mesh(getStarGeometry(5, .075 + (i % 3) * .018, .032 + (i % 3) * .008, .018), makeGiltMaterial(i % 4 === 0 ? palette.goldSoft : palette.gold));
    star.material.emissiveIntensity = 1.1;
    const starGlow = makeGlowSprite(0xffd9a0, .55 + (i % 3) * .12, .35);
    starGlow.position.set(Math.cos(angle) * radius, 5.28, Math.sin(angle) * radius);
    scene.add(starGlow);
    entranceStars.push(star);
    star.position.set(Math.cos(angle) * radius, 5.28, Math.sin(angle) * radius);
    star.rotation.set(0, angle, 0);
    scene.add(star);
  }

  for (let i = 0; i < 6; i++) createPawPrint(-.28 + (i % 2) * .46, -5.8 + i * .55, i % 2 ? -.12 : .1, .23);
}

function buildBeginnings() {
  // In-scene heading removed here to avoid overlapping artwork and to improve performance.

  const positions = [
    { p: [-24.66, 2.65, -3.7], r: Math.PI / 2 },
    { p: [-24.66, 2.65, 0], r: Math.PI / 2 },
    { p: [-24.66, 2.65, 3.7], r: Math.PI / 2 },
    { p: [-17, 2.65, -6.68], r: 0 },
    { p: [-13.2, 2.65, 6.68], r: Math.PI },
    { p: [-20.8, 2.65, 6.68], r: Math.PI }
  ];
  museumData.beginnings.forEach((item, i) => createArtwork(item, new THREE.Vector3(...positions[i].p), positions[i].r, { w: 1.9, h: 2.45 }, "beginnings"));

  const rug = addBox(new THREE.Vector3(-17, .03, 0), new THREE.Vector3(6.8, .03, 4.1), makeMaterial(0x552224, .96, 0), { receive: true });
  rug.material.emissive = new THREE.Color(0x150505);
  rug.material.emissiveIntensity = .2;
}

function buildEveryday() {
  // In-scene heading removed here to avoid overlapping artwork and to improve performance.

  // Keep the west doorway completely clear. Two works sit on each solid wall.
  const positions = [
    { p: [9.34, 2.55, -4.15], r: Math.PI / 2 },
    { p: [9.34, 2.55, 4.15], r: Math.PI / 2 },
    { p: [13.25, 2.55, -6.68], r: 0 },
    { p: [20.75, 2.55, -6.68], r: 0 },
    { p: [13.25, 2.55, 6.68], r: Math.PI },
    { p: [20.75, 2.55, 6.68], r: Math.PI }
  ];
  museumData.everyday.forEach((item, i) => createArtwork(item, new THREE.Vector3(...positions[i].p), positions[i].r, { w: 1.95, h: 2.38 }, "everyday"));
}

function buildPortraitGallery() {
  // In-scene heading removed here to avoid overlapping artwork and to improve performance.

  // Door openings occupy the center of the north and south walls. The former
  // x=0 frames were floating inside those openings, so the collection now
  // wraps around both doors and continues onto the side walls.
  const portraitPositions = [
    { p: [-7.7, 2.65, -26.68], r: 0 },
    { p: [-4.25, 2.65, -26.68], r: 0 },
    { p: [4.25, 2.65, -26.68], r: 0 },
    { p: [7.7, 2.65, -26.68], r: 0 },
    { p: [-7.7, 2.65, -11.32], r: Math.PI },
    { p: [-4.25, 2.65, -11.32], r: Math.PI },
    { p: [4.25, 2.65, -11.32], r: Math.PI },
    { p: [7.7, 2.65, -11.32], r: Math.PI },
    { p: [-9.84, 2.65, -19], r: Math.PI / 2 },
    { p: [9.84, 2.65, -19], r: -Math.PI / 2 }
  ];
  museumData.portraits.forEach((item, i) => createArtwork(item, new THREE.Vector3(...portraitPositions[i].p), portraitPositions[i].r, { w: 1.82, h: 2.5 }, "portraits"));

  createPedestal(new THREE.Vector3(0, 0, -19), { pt: I18N.pt.labelArchive, en: I18N.en.labelArchive }, { type: "archive" });

}

function buildGarden() {
  scene.fog = new THREE.FogExp2(0x1f0f11, .011);
  const turf = makeTurf();
  scene.add(turf);
  gardenDetailMeshes.push(turf);

  const sky = new THREE.Mesh(new THREE.SphereGeometry(75, 32, 24), createSkyDome());
  sky.renderOrder = -1;
  sky.position.set(0, 0, -40);
  scene.add(sky);

  const moon = new THREE.Mesh(new THREE.SphereGeometry(1.20, 28, 20), new THREE.MeshBasicMaterial({ color: 0xdacdbb, map: materialDetail("moon"), fog: false, toneMapped: false }));
  moon.position.set(9, 12, -48);
  scene.add(moon);
  const moonGlow = new THREE.DirectionalLight(0xd4def4, .79);
  moonGlow.position.copy(moon.position);
  moonGlow.target.position.set(0, 0, -40);
  scene.add(moonGlow.target);
  scene.add(moonGlow);


  // The night sky stars are created in buildGardenEnhancements().

  const barkMaterial = gardenBark();
  const postMat = new THREE.MeshStandardMaterial({ color:0x9c7c52, map:barkMaterial.map, roughness:.92 });
  const postBand = makeGiltMaterial(0x8d693c);
  const postGeo = new THREE.LatheGeometry([
    [0,0],[.235,0],[.235,.037],[.203,.069],[.168,.112],[.17,.94],[.192,.983],[.168,1.025],[.07,1.065],[0,1.068]
  ].map(([r,y])=>new THREE.Vector2(r,y)),18);
  const collarGeo = new THREE.TorusGeometry(.168,.015,6,18);
  for(const {x,z,radius} of rubbingPosts) {
    const post = new THREE.Mesh(postGeo,postMat);
    post.position.set(x,.003,z);
    scene.add(post); gardenDetailMeshes.push(post);
    for (const y of [.133,.932]) {
      const collar=new THREE.Mesh(collarGeo,postBand);
      collar.rotation.x=-Math.PI/2;
      collar.position.set(x,y,z);scene.add(collar);gardenDetailMeshes.push(collar);
    }
    registerCollisionCircle(x,z,radius,{ tags:["player"] });
  }
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.42, .78, 5.3, 14, 4), barkMaterial);
  [[.9, 4.6, .3, -.7], [-.8, 4.9, -.2, .65], [.2, 5.2, .7, .15], [-.3, 4.4, -.6, -.3]].forEach(([dx, y, dz, tilt]) => {
    const branch = new THREE.Mesh(new THREE.CylinderGeometry(.09, .2, 2.2, 8), barkMaterial);
    branch.position.set(dx * .55, y, -41 + dz * .55);
    branch.rotation.set(dz * .5, 0, tilt);
    scene.add(branch);
  });
  [0, 1.6, 3.2, 4.6].forEach((a) => {
    const root = new THREE.Mesh(new THREE.ConeGeometry(.32, 1.3, 6), barkMaterial);
    root.position.set(Math.cos(a) * .7, .22, -41 + Math.sin(a) * .7);
    root.rotation.set(Math.sin(a) * 1.25, 0, -Math.cos(a) * 1.25);
    scene.add(root);
  });
  trunk.position.set(0, 2.65, -41);
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  scene.add(trunk);
  registerCollisionCircle(0, -41, 1.55);
  createBlobShadow(0, -41, 4.6, 3.6, .3);
  const foliageMap = materialDetail("leaves");
  for (let i = 0; i < 9; i++) {
    const canopy = new THREE.Mesh(new THREE.IcosahedronGeometry(1.3 + Math.random() * .55, 2), new THREE.MeshStandardMaterial({ color: [0x375a36, 0x476741, 0x3f613c, 0x527349][i % 4], map:foliageMap, roughness: .91, emissive: 0x192918, emissiveIntensity: .42 }));
    canopy.position.set((Math.random() - .5) * 3.8, 5 + Math.random() * 2.2, -41 + (Math.random() - .5) * 3.3);
    canopy.scale.y = .8;
    canopy.castShadow = true;
    canopy.receiveShadow = true;
    scene.add(canopy);
  }

  // Flowers in beds flank the walk, keeping both entrances and the water clear.
  for (let i = 0; i < 74; i++) {
    const z = -33.1 - Math.floor(i / 2) * .414 + (Math.random() - .5) * .32;
    const x = (i % 2 ? -1 : 1) * (3.2 + Math.sin(i * .48) * .8 + Math.random() * .32);
    if (pondDistance(x, z) > 3.16 && Math.hypot(x, z + 41) > 1.62) createFlower(x,z,i % 3 === 0,.68 + Math.random() * .47);
  }

  gardenScenery = createGardenScenery();
  scene.add(gardenScenery.group);
  gardenDetailMeshes.push(gardenScenery.group);
  registerCollisionCircle(POND.x, POND.z, POND.rim + .04);

  createBench(new THREE.Vector3(6.7, 0, -38.7), -Math.PI / 2, { type: "garden" });
  createBlobShadow(6.7, -38.7, 2.8, 1.35, .24);
  registerCollisionCircle(6.7, -38.7, 1.45);
  createPedestal(new THREE.Vector3(8.2, 0, -43.5), { pt: I18N.pt.labelLeaveLight, en: I18N.en.labelLeaveLight }, { type: "garden" });
  createBlobShadow(8.2, -43.5, 1.6, 1.25, .2);
  registerCollisionCircle(8.2, -43.5, 1.08);

  for (let i = 0; i < 8; i++) createPawPrint(-1 + (i % 2) * .42, -33.3 - i * .72, i % 2 ? .12 : -.08, .22);

  gardenGrass = createGrassField(graphicProfiles.high.grass);

  createFireflies(graphicProfiles.high.fireflies, { x: 0, y: .45, z: -40, w: 23, h: 4.1, d: 15 });
  createGardenCompanions();
  buildGardenEnhancements();
  gardenNotes.forEach((note, index) => createGardenStar(note, index, false));
}

function buildFinalRoom() {
  const finalItem = museumData.finalPortrait || {
    title: "Lilith",
    date: museumData.identity.dates,
    caption: "Loved forever. Forgotten never.",
    memory: "Your life was not only the time between two dates. It was every moment of love held between them.",
    image: museumData.entrancePortrait.image
  };
  const group = createArtwork(finalItem, new THREE.Vector3(0, 2.85, -68.68), 0, { w: 3.7, h: 4.35 }, "final");
  finalPortrait = group;
  group.traverse((child) => {
    if (child.isMesh && child.userData.isPhoto) {
      child.material.transparent = true;
      child.material.opacity = .08;
      child.material.emissiveIntensity = 0;
      finalPortrait.userData.photoMaterial = child.material;
    }
  });
  finalPortraitLight = { intensity: 0 };
  finalGlowRig = {
    level: 0,
    wash: group.userData.wash,
    shaft: createLightShaft(new THREE.Vector3(0, 8.1, -66.2), new THREE.Vector3(0, 0, -67.9), .5, 2.4, 0xffe6bb, .03),
    pool: createLightPool(0, -66.6, 2.8, 0xffd9a0, .033)
  };
  setFinalGlow(0);

}

function buildThirteenthRoom() {
  const skylightFrame = new THREE.Mesh(new THREE.TorusGeometry(2.3, .18, 16, 48), makeMaterial(0x8f6b2f, .32, .6));
  skylightFrame.rotation.x = Math.PI / 2;
  skylightFrame.position.set(39, 8.05, 0);
  scene.add(skylightFrame);
  const skylight = new THREE.Mesh(new THREE.CircleGeometry(2.2, 48), new THREE.MeshBasicMaterial({ color: 0x1e0307, side: THREE.DoubleSide }));
  skylight.rotation.x = Math.PI / 2;
  skylight.position.set(39, 8.06, 0);
  scene.add(skylight);

  const central = createArtwork({
    ...(museumData.thirteenthPortrait || museumData.entrancePortrait),
    title: "Lilith",
    caption: "Some lives are measured in years. Others are measured by how deeply they change us."
  }, new THREE.Vector3(46.68, 2.85, 0), -Math.PI / 2, { w: 3.15, h: 3.75 }, "thirteenth");
  central.scale.setScalar(1.02);

  const candles = [];
  for (let i = 0; i < 13; i++) {
    const angle = i / 13 * Math.PI * 2;
    addCandle(candles,39+Math.cos(angle)*3.35,0,Math.sin(angle)*3.35,.31+(i%4)*.043);
  }
  candleSystem = buildCandleSystem(candles,{stand:false});

  createPedestal(new THREE.Vector3(35.3, 0, -3.7), { pt: I18N.pt.labelReadLetter, en: I18N.en.labelReadLetter }, { type: "letter" });
  createParticles({ count: 46, area: { x: 39, y: .2, z: 0, w: 13, h: 4.6, d: 11 }, color: 0xe6c474, size: .045, opacity: .52, id: "thirteenth" });
}

function buildMemoryStars() {
  const positions = [
    [4.8, 4.65, 3.9], [-13.7, .75, 4.8], [-23.8, 4.2, -4.7], [-18.5, 1.15, -1.7],
    [10.2, 4.15, 4.8], [23.7, 1.05, -4.7], [18.4, 4.55, -1.2],
    [-8.8, 1.0, -22.7], [8.9, 4.6, -15.2], [0, .75, -24.6],
    [-10.7, .72, -46.5], [10.8, 3.7, -35], [0, 4.55, -57]
  ];
  positions.forEach((position, index) => createMemoryStar(index, new THREE.Vector3(...position)));
  updateStarUI();
}

function buildSecretDoor() {
  const group = new THREE.Group();
  group.position.set(25.05, 0, 0);
  scene.add(group);
  const doorMaterial = new THREE.MeshStandardMaterial({ color: 0x450f16, roughness: .72, metalness: .08, emissive: 0x180205, emissiveIntensity: .25 });
  const door = addBox(new THREE.Vector3(0, 2.35, 0), new THREE.Vector3(.32, 4.7, 3.7), doorMaterial, { parent: group, cast: true });
  const emblem = new THREE.Mesh(new THREE.TorusGeometry(.44, .05, 14, 32), new THREE.MeshStandardMaterial({ color: palette.gold, emissive: 0x55350e, emissiveIntensity: .5, metalness: .7, roughness: .28 }));
  emblem.rotation.y = Math.PI / 2;
  emblem.position.set(-.18, 2.6, 0);
  group.add(emblem);
  const number = createTextCanvas([{ text: "13", size: 138, color: "#d7b46a" }], { width: 500, height: 400, startY: 205 });
  const numberPlane = new THREE.Mesh(new THREE.PlaneGeometry(.72, .6), new THREE.MeshBasicMaterial({ map: textCanvasTexture(number), transparent: true, side: THREE.DoubleSide, toneMapped: false }));
  numberPlane.rotation.y = -Math.PI / 2;
  numberPlane.position.set(-.17, 2.58, 0);
  group.add(numberPlane);
  secretDoor = group;
  secretDoor.userData.closedY = 0;
  secretDoor.userData.openY = 5.1;
  secretDoorLight = { intensity: 0 };
  [door, emblem, numberPlane].forEach((mesh) => registerInteraction(mesh, { type: "secret-door" }));
}

function buildConstellation() {
  const shape = [
    [-1.8, .7], [-1.25, 2.2], [-.3, 1.45], [.6, 2.2], [1.42, .78], [1.25, -.35],
    [.55, -1.0], [-.2, -1.18], [-.92, -.72], [-1.35, -1.55], [-.55, -2.12], [.45, -2.0], [1.65, -1.25]
  ];
  const points = [];
  shape.forEach(([x, y], index) => {
    const star = makeGlowSprite(index % 3 === 0 ? 0xffe5a9 : 0xffe7eb, 1, 0, getFlareTexture());
    star.userData.size = index % 3 === 0 ? 1.35 : 1;
    star.position.set(x * 1.35, 10.1 + y * 1.1, -64.5);
    star.scale.setScalar(.001);
    scene.add(star);
    finalConstellationStars.push(star);
    points.push(star.position.clone());
  });
  const lineGeometry = new THREE.BufferGeometry().setFromPoints(points);
  constellationLine = new THREE.Line(lineGeometry, new THREE.LineBasicMaterial({ color: 0xd9adb4, transparent: true, opacity: 0 }));
  scene.add(constellationLine);
}

function createGardenStar(note, index, animate = true) {
  const goldenAngle = 2.399963;
  const radius = 5 + (index % 8) * 1.25;
  const angle = index * goldenAngle;
  const colors = [0xffd166, 0xff8f9a, 0xffe7c4, 0xff6f7d, 0xffc98a, 0xffb3bb];
  const color = colors[index % colors.length];
  const target = new THREE.Vector3(Math.cos(angle) * radius, 8 + (index % 5) * .75, -40 + Math.sin(angle) * radius * .72);

  const group = new THREE.Group();
  group.position.copy(animate ? gardenLightOrigin : target);
  group.userData.note = note;
  const core = new THREE.Mesh(getStarGeometry(5, .11 + (index % 3) * .015, .048, .03), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: animate ? 0 : 1, toneMapped: false }));
  const glow = makeGlowSprite(color, 1.15, animate ? 0 : .45);
  const flare = makeGlowSprite(0xffffff, 1.7, animate ? 0 : .3, getFlareTexture());
  flare.material.color.setHex(color).lerp(new THREE.Color(0xffffff), .55);
  group.add(core, glow, flare);
  scene.add(group);
  const baseScale = 1.25 + (index % 3) * .12;
  group.scale.setScalar(animate ? baseScale * .55 : baseScale);
  const entry = { group, core, glow, flare, born: animate ? performance.now() : 0, index, baseScale, pulseOffset: Math.random() * Math.PI * 2, flash: 0, trail: [] };
  if (animate) {
    entry.from = gardenLightOrigin.clone();
    entry.to = target;
    entry.via = new THREE.Vector3().addVectors(entry.from, target).multiplyScalar(.5).add(new THREE.Vector3(0, 3.4, 0));
    for (let i = 0; i < 14; i++) {
      const sprite = makeGlowSprite(color, .5 - i * .025, 0);
      scene.add(sprite);
      entry.trail.push(sprite);
    }
    spawnSparkBurst(gardenLightOrigin, color, 26);
    ambientAudio.chime?.(659.25);
  }
  gardenUserStars.push(entry);
}

function gardenLightPoint(entry, t, out) {
  const a = 1 - t;
  return out.set(0, 0, 0).addScaledVector(entry.from, a * a).addScaledVector(entry.via, 2 * a * t).addScaledVector(entry.to, t * t);
}

function updateSecretRoomState(showToast = true) {
  const unlocked = foundStars.size >= 13;
  if (unlocked && !walkableRects.some((rect) => rect.id === "secret-corridor")) {
    walkableRects.push({ id: "secret-corridor", minX: 24.8, maxX: 31.2, minZ: -2, maxZ: 2 });
    walkableRects.push({ id: "thirteenth", minX: 31, maxX: 47, minZ: -7, maxZ: 7 });
  }
  if (secretDoor) {
    secretDoor.userData.unlocked = unlocked;
    secretDoorLight.intensity = unlocked ? 1.35 : 0;
    secretDoor.children.forEach((child) => {
      if (child.material?.emissive) child.material.emissiveIntensity = unlocked ? 1.2 : .25;
    });
  }
  if (unlocked && showToast) showToastMessage(langPack().thirteenthOpen, 4300);
}

function registerCollisionCircle(x, z, radius, options = {}) {
  staticCollisionCircles.push({ x, z, radius, room: options.room || null, tags: options.tags || ["player", "companion"] });
}

function pointInsideGarden(x, z, padding = 0) {
  return x > gardenBounds.minX + padding && x < gardenBounds.maxX - padding && z > gardenBounds.minZ + padding && z < gardenBounds.maxZ - padding;
}

function collidesWithStaticCircles(x, z, radius = 0, tag = "player") {
  return staticCollisionCircles.some((circle) => {
    if (circle.tags && !circle.tags.includes(tag)) return false;
    return Math.hypot(x - circle.x, z - circle.z) < circle.radius + radius;
  });
}

function collidesWithCompanions(x, z, radius = 0, self = null) {
  return gardenCompanions.some((actor) => {
    if (actor === self || !actor.model) return false;
    const p = actor.model.position;
    const d = Math.hypot(x-p.x,z-p.z);
    // After grooming or petting, allow an overlapping pair to move apart.
    return d < companionCollisionRadius + radius &&
      (!self || d <= Math.hypot(self.model.position.x-p.x,self.model.position.z-p.z));
  });
}

function isGardenNavigable(x, z, radius = 0, self = null) {
  if (!pointInsideGarden(x, z, radius + .08)) return false;
  if (rubbingPosts.some(post => Math.hypot(x-post.x,z-post.z) < post.radius+.055)) return false;
  if (collidesWithStaticCircles(x, z, radius, "companion")) return false;
  if (gardenSocial?.reserved(x,z)) return false;
  if (collidesWithCompanions(x, z, radius, self)) return false;
  return true;
}

function isWalkable(x, z) {
  const margin = .05;
  const insideWalkable = walkableRects.some((rect) => x > rect.minX + margin && x < rect.maxX - margin && z > rect.minZ + margin && z < rect.maxZ - margin);
  if (!insideWalkable) return false;
  if (pointInsideGarden(x, z)) {
    if (collidesWithStaticCircles(x, z, .26, "player")) return false;
    // Visitors walk freely past Lilith, Apollo and Pietro: no collision with the pets.
  } else if (collidesWithStaticCircles(x, z, .26, "indoor")) return false;
  return true;
}

function showRoom(id, force = false) {
  if (!museumData.roomTexts[id]) return;
  if (!force && currentRoom === id && roomCard.classList.contains("is-visible")) return;
  const previousRoom = currentRoom;
  currentRoom = id;
  const roomTexts = ROOM_TEXTS[currentLang] || ROOM_TEXTS.en;
  const data = roomTexts[id] || museumData.roomTexts[id];
  roomKicker.textContent = data.kicker;
  roomTitle.textContent = data.title;
  roomDescription.textContent = data.description;
  const dates = ROOM_DATES[currentLang] || ROOM_DATES.pt;
  roomDate.textContent = dates[id] || "";
  roomDate.style.display = roomDate.textContent ? "block" : "none";
  const chapterShown = previousRoom !== id ? onRoomChanged(id) : false;
  roomCard.classList.add("is-visible");
  clearTimeout(roomCardTimer);
  if (touchMode) {
    roomCardTimer = setTimeout(() => {
      roomCard.classList.remove("is-visible");
    }, 4800 + (chapterShown ? 5200 : 0));
  }
  ambientAudio.setPurr(id === "thirteenth");
}

function detectRoom() {
  const position = camera.position;
  const zone = roomZones.find((room) => position.x >= room.minX && position.x <= room.maxX && position.z >= room.minZ && position.z <= room.maxZ);
  if (zone) showRoom(zone.id);
}

function findInteractionAt(ndcX, ndcY, maxDistance = 6.2) {
  if (modalOpen || finalSequenceStarted) return null;
  const prevFar = raycaster.far;
  raycaster.far = maxDistance;
  try {
    raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), camera);
    const intersections = raycaster.intersectObjects(interactionMeshes, false);
    const visibleHit = intersections.find((hit) => hit.object.visible && hit.object.userData.interaction);
    return visibleHit ? visibleHit.object.userData.interaction : null;
  } finally {
    raycaster.far = prevFar;
  }
}

function handleCanvasTapInspect(clientX, clientY) {
  if (!started || modalOpen || finalSequenceStarted) return;
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const ndcX = ((clientX - rect.left) / rect.width) * 2 - 1;
  const ndcY = -((clientY - rect.top) / rect.height) * 2 + 1;
  const tapped = findInteractionAt(ndcX, ndcY, 6.2);
  if (tapped) handleInteraction(tapped);
}

function findInteraction() {
  if (modalOpen || finalSequenceStarted) return null;
  raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
  const intersections = raycaster.intersectObjects(interactionMeshes, false);
  const visibleHit = intersections.find((hit) => hit.object.visible && hit.object.userData.interaction);
  if (visibleHit) return visibleHit.object.userData.interaction;

  let nearest = null;
  let nearestDistance = Infinity;
  interactionMeshes.forEach((mesh) => {
    if (!mesh.visible || !mesh.userData.interaction) return;
    const worldPos = new THREE.Vector3();
    mesh.getWorldPosition(worldPos);
    const distance = worldPos.distanceTo(camera.position);
    if (distance < 1.2 && distance < nearestDistance) {
      nearestDistance = distance;
      nearest = mesh.userData.interaction;
    }
  });
  return nearest;
}

function clearArtworkPromptOffset() {
  interactionPrompt?.style.removeProperty("bottom");
}

function placeInteractionPromptAboveArtwork() {
  if (!artworkCard?.classList.contains("is-visible") || !interactionPrompt) {
    clearArtworkPromptOffset();
    return;
  }
  const cardRect = artworkCard.getBoundingClientRect();
  const gap = window.innerHeight <= 500 ? 10 : 18;
  const vh = window.visualViewport?.height || window.innerHeight;
  const bottom = Math.ceil(vh - cardRect.top + gap);
  interactionPrompt.style.bottom = `${bottom}px`;
}

function updateArtworkCard() {
  if (!artworkCard) return;
  const found = activeInteraction;
  if (!found || found.type !== "artwork" || modalOpen) {
    artworkCard.classList.remove("is-visible");
    clearArtworkPromptOffset();
    return;
  }
  const item = localizedItem(found.item);
  artworkCardKicker.textContent = currentLang === "pt" ? "FOTOGRAFIA" : "PHOTOGRAPH";
  artworkCardTitle.textContent = item.title || "";
  artworkCardDate.textContent = item.date || "";
  artworkCard.classList.add("is-visible");
  placeInteractionPromptAboveArtwork();
}

function updateInteractionPrompt() {
  const found = findInteraction();
  activeInteraction = found;
  mobileInteract?.classList.toggle("is-ready", Boolean(found));
  if (!found) {
    interactionPrompt.classList.remove("is-visible", "over-artwork");
    updateArtworkCard();
    clearArtworkPromptOffset();
    return;
  }
  const strings = langPack();
  const labels = {
    "artwork": strings.viewMemory,
    "memory-star": foundStars.has(found.index) ? strings.rememberStar : strings.discoverMemory,
    "garden": strings.leaveLight,
    "letter": strings.readLetter,
    "archive": strings.openArchive,
    "companion": strings.petCat(found.actor?.name || "cat"),
    "secret-door": foundStars.size >= 13 ? strings.enterThirteenth : strings.starsRemaining(13 - foundStars.size)
  };
  interactionText.textContent = labels[found.type] || strings.interact;
  interactionPrompt.classList.toggle("over-artwork", found.type === "artwork");
  interactionPrompt.classList.add("is-visible");
  updateArtworkCard();
  if (found.type === "artwork") placeInteractionPromptAboveArtwork();
  else clearArtworkPromptOffset();
}

function handleInteraction(overrideInteraction = null) {
  if (modalOpen || cinematic.active) return;
  const interaction = overrideInteraction || activeInteraction || findInteraction();
  if (!interaction) return;
  if (interaction.type === "artwork") openArtwork(interaction);
  if (interaction.type === "memory-star") discoverStar(interaction);
  if (interaction.type === "garden") openModal(gardenModal);
  if (interaction.type === "letter") openModal(letterModal);
  if (interaction.type === "archive") {
    renderPhotoArchive();
    openModal(archiveModal);
  }
  if (interaction.type === "companion") petCompanion(interaction);
  if (interaction.type === "secret-door") {
    if (foundStars.size >= 13) showToastMessage(langPack().thirteenthAlreadyOpen);
    else showToastMessage(langPack().memoryRemainingToast(13 - foundStars.size));
  }
}

function petCompanion(interaction) {
  const actor = interaction.actor;
  if (!actor) return;
  gardenSocial?.cancel(actor);
  if (!playRecordedCatMeow(actor.name)) {
    if (actor.name === "Apollo") ambientAudio.playApolloMeow();
    else ambientAudio.playMeow(actor.name.length);
  }
  actor.target = null;
  actor.stateTimer = 2.8 + Math.random() * 2;
  const responseState = actor.groups.playful.length ? "playful" : actor.groups.sit.length ? "sit" : "idle";
  setCompanionState(actor, responseState);
  showToastMessage(langPack().petToast(actor.name), 1800);
}

function discoverStar(interaction) {
  const index = interaction.index;
  const data = localizedMemoryStar(index);
  if (!foundStars.has(index)) {
    foundStars.add(index);
    localStorage.setItem(STORAGE.stars, JSON.stringify([...foundStars]));
    if (interaction.entry) {
      applyMemoryStarState(interaction.entry, true);
      interaction.entry.burst = 1;
      spawnSparkBurst(interaction.group.getWorldPosition(new THREE.Vector3()));
      ambientAudio.chime?.(783.99);
    }
    updateStarUI();
    updateSecretRoomState(true);
  }
  memoryNumber.textContent = langPack().memoryNumber(index);
  memoryTitle.textContent = data.title;
  memoryMessage.textContent = data.message;
  openStandalone(memoryReveal);
}

function updateStarUI() {
  starCount.textContent = foundStars.size;
}

function renderPhotoArchive() {
  if (archiveRendered || !archiveGrid) return;
  const items = museumData.photoArchive || [];
  const videos = items.filter((item) => item.video).length;
  archiveCount.textContent = langPack().archiveCount(items.length - videos) + (videos ? ` · ${videos} ${currentLang === "pt" ? "vídeos" : "videos"}` : "");
  const fragment = document.createDocumentFragment();
  items.forEach((item, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "archive-card";
    button.setAttribute("aria-label", `${currentLang === "pt" ? "Abrir" : "Open"} ${localizedItem(item).title}`);

    const image = document.createElement("img");
    image.src = item.image;
    image.alt = `${localizedItem(item).title} — Lilith`;
    image.loading = "lazy";
    image.decoding = "async";

    const copy = document.createElement("span");
    copy.className = "archive-card-copy";
    const number = document.createElement("small");
    number.textContent = item.video ? (currentLang === "pt" ? "▶ Vídeo" : "▶ Video") : String(index + 1).padStart(2, "0");
    const date = document.createElement("strong");
    date.textContent = localizedItem(item).date || langPack().memoryNumber(index).replace(/\s+\d+.*$/, "");
    copy.append(number, date);
    button.append(image, copy);
    button.addEventListener("click", () => {
      archiveModal.classList.remove("is-visible");
      openArtwork({ type: "artwork", item, previewSrc: item.image });
    });
    fragment.appendChild(button);
  });
  archiveGrid.appendChild(fragment);
  archiveRendered = true;
}

function populateArtworkModal(interaction) {
  if (!interaction) return;
  const { item, previewSrc } = interaction;
  const displayItem = localizedItem(item);
  const isVideo = Boolean(item.video);
  artworkImage.hidden = isVideo;
  fullscreenImageButton.hidden = isVideo;
  artworkVideo.hidden = !isVideo;
  if (isVideo) {
    artworkVideo.setAttribute("aria-label", displayItem.title);
    if (artworkVideo.getAttribute("src") !== item.video) {
      artworkVideo.poster = previewSrc;
      artworkVideo.src = item.video;
    }
  } else {
    releaseArtworkVideo();
    artworkImage.src = previewSrc;
    artworkImage.alt = `${displayItem.title} — Lilith`;
  }
  artworkDate.textContent = displayItem.date || "";
  artworkTitle.textContent = displayItem.title;
  artworkCaption.textContent = displayItem.caption || "";
  artworkMemory.textContent = displayItem.memory || "";
  const key = item.title;
  favoriteButton.textContent = favorites.has(key) ? langPack().favoriteSaved : langPack().addFavorite;
  audioButton.classList.toggle("is-hidden", !item.audio);
  audioButton.textContent = langPack().playAudio;
}

function releaseArtworkVideo() {
  if (!artworkVideo?.hasAttribute("src")) return;
  artworkVideo.pause();
  artworkVideo.removeAttribute("src");
  artworkVideo.load();
}

function openArtwork(interaction) {
  currentArtwork = interaction;
  if (interaction.item?.video) stopRecordedMeows();
  artworkCard?.classList.remove("is-visible");
  clearArtworkPromptOffset();
  populateArtworkModal(interaction);
  openModal(artworkModal);
}

function openModal(element) {
  modalOpen = true;
  document.body.classList.add("modal-open");
  clearTouchInputs();
  controls.unlock();
  element.classList.add("is-visible");
}

function openStandalone(element) {
  modalOpen = true;
  document.body.classList.add("modal-open");
  clearTouchInputs();
  controls.unlock();
  element.classList.add("is-visible");
}

function closeElement(element) {
  if (element === artworkModal) releaseArtworkVideo();
  element.classList.remove("is-visible");
  closeImageLightbox();
  modalOpen = false;
  document.body.classList.remove("modal-open");
  stopCurrentAudio();
  if (started && !touchMode && !finalSequenceStarted) requestLook();
}

function openImageLightbox(src, alt = "") {
  if (!imageLightbox || !lightboxImage || !src) return;
  lightboxImage.src = src;
  lightboxImage.alt = alt || "Lilith portrait";
  imageLightbox.classList.add("is-visible");
}

function closeImageLightbox() {
  imageLightbox?.classList.remove("is-visible");
}

function stopCurrentAudio() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
}

function showToastMessage(message, duration = 2600) {
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add("is-visible");
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), duration);
}

function saveGardenMessage(message) {
  const clean = message.trim();
  if (!clean) return;
  gardenNotes.push(clean);
  localStorage.setItem(STORAGE.garden, JSON.stringify(gardenNotes));
  createGardenStar(clean, gardenNotes.length - 1, true);
  renderGardenMessages();
  gardenMessage.value = "";
  messageCount.textContent = "0 / 220";
  closeElement(gardenModal);
  showToastMessage(langPack().gardenToast, 3800);
}

function renderGardenMessages() {
  gardenMessages.innerHTML = "";
  if (!gardenNotes.length) {
    const empty = document.createElement("div");
    empty.className = "garden-message";
    empty.textContent = langPack().emptyGarden;
    gardenMessages.appendChild(empty);
    return;
  }
  [...gardenNotes].reverse().slice(0, 8).forEach((message) => {
    const item = document.createElement("div");
    item.className = "garden-message";
    item.textContent = message;
    gardenMessages.appendChild(item);
  });
}

function animateSecretDoor(delta) {
  if (!secretDoor) return;
  const targetY = secretDoor.userData.unlocked ? secretDoor.userData.openY : secretDoor.userData.closedY;
  secretDoor.position.y = THREE.MathUtils.damp(secretDoor.position.y, targetY, 2.2, delta);
}

function animateFinalReveal(delta) {
  if (!finalPortrait || finalSequenceStarted) return;
  const distance = camera.position.distanceTo(new THREE.Vector3(0, 1.65, -65.8));
  const reveal = THREE.MathUtils.clamp(1 - (distance - 2.2) / 8, 0, 1);
  if (finalPortrait.userData.photoMaterial) {
    finalPortrait.userData.photoMaterial.opacity = THREE.MathUtils.damp(finalPortrait.userData.photoMaterial.opacity, .08 + reveal * .92, 3, delta);
    
  }
  finalPortraitLight.intensity = THREE.MathUtils.damp(finalPortraitLight.intensity, .05 + reveal * 3.6, 2.4, delta);
  if (finalGlowRig) {
    finalGlowRig.level = (finalPortraitLight.intensity - .05) / 3.6;
    setFinalGlow(finalGlowRig.level);
  }
  if (camera.position.z < -63.2 && Math.abs(camera.position.x) < 4.5 && reveal > .63) startFinalSequence();
}

function startFinalSequence() {
  if (finalSequenceStarted) return;
  finalSequenceStarted = true;
  document.body.classList.add("final-active", "cinema-active");
  clearTouchInputs();
  controls.unlock();
  interactionPrompt.classList.remove("is-visible");
  hideChapterCard(true);
  setLetterbox(true);
  ambientAudio.swell?.(.07, 5);
  cinematic.exposureBoost = .92;
  const photo = finalPortrait?.userData.photoMaterial;
  const startOpacity = photo?.opacity ?? 1;
  const toPos = new THREE.Vector3(0, 1.8, Math.min(camera.position.z, -63.9));
  const rig = new THREE.PerspectiveCamera();
  rig.position.copy(toPos);
  rig.lookAt(0, 2.85, -68.68);
  const showOverlay = () => finalOverlay.classList.add("is-visible");
  playCameraPath({
    fromPos: camera.position.clone(),
    toPos,
    fromQuat: camera.quaternion.clone(),
    toQuat: rig.quaternion,
    fromFov: camera.fov,
    toFov: 54,
    duration: prefersReducedMotion ? 1 : 5200,
    onUpdate: (t) => {
      if (photo) photo.opacity = THREE.MathUtils.lerp(startOpacity, 1, easeOutCubic(t));
      if (finalGlowRig) setFinalGlow(THREE.MathUtils.lerp(finalGlowRig.level, 1, easeOutCubic(t)));
    },
    onDone: () => setTimeout(showOverlay, prefersReducedMotion ? 0 : 500)
  });
}

function lookAtSky() {
  if (skySequenceStarted) return;
  skySequenceStarted = true;
  finalOverlay.classList.remove("is-visible");
  ambientAudio.setMood?.("sky");
  ambientAudio.swell?.(.075, 6);
  ambientAudio.chime?.(523.25);
  cinematic.exposureBoost = 1.14;
  const startFov = camera.fov;
  const startRotation = camera.rotation.clone();
  const dummy = camera.clone();
  dummy.lookAt(new THREE.Vector3(0, 10.2, -64.5));
  const endQuaternion = dummy.quaternion.clone();
  const startQuaternion = camera.quaternion.clone();
  const startTime = performance.now();
  const duration = prefersReducedMotion ? 2600 : 9000;

  function sequence(now) {
    const t = THREE.MathUtils.clamp((now - startTime) / duration, 0, 1);
    const eased = easeInOutCubic(t);
    camera.quaternion.slerpQuaternions(startQuaternion, endQuaternion, eased);
    camera.fov = THREE.MathUtils.lerp(startFov, 76, easeInOutCubic(THREE.MathUtils.clamp((t - .15) / .85, 0, 1)));
    camera.updateProjectionMatrix();
    if (finalCeiling) {
      finalCeiling.material.opacity = 1 - eased;
      finalCeiling.visible = finalCeiling.material.opacity > .01;
    }
    finalConstellationStars.forEach((star, index) => {
      const localT = THREE.MathUtils.clamp((t - index * .045) / .3, 0, 1);
      const smooth = localT * localT * (3 - 2 * localT);
      star.scale.setScalar(Math.max(.001, smooth) * (star.userData.size || 1));
      star.material.rotation = now * .00008 + index;
      star.material.opacity = smooth;
    });
    if (constellationLine) constellationLine.material.opacity = Math.max(0, (t - .62) * 1.4) * .22;
    if (t < 1) requestAnimationFrame(sequence);
    else setTimeout(() => skyMessage.classList.add("is-visible"), 1100);
  }
  requestAnimationFrame(sequence);
}

function updateMovement(delta) {
  cinematic.moving = false;
  if (!started || modalOpen || finalSequenceStarted || cinematic.active) return;
  if (!touchMode && !controls.isLocked && !mouseLookFallback) return;
  const speed = touchMode ? 3.0 : 3.65;
  const forward = new THREE.Vector3();
  camera.getWorldDirection(forward);
  forward.y = 0;
  forward.normalize();
  const right = new THREE.Vector3().crossVectors(forward, camera.up).normalize();
  const move = new THREE.Vector3();
  if (keys.forward) move.add(forward);
  if (keys.backward) move.sub(forward);
  if (keys.right) move.add(right);
  if (keys.left) move.sub(right);
  if (move.lengthSq() === 0) return;
  cinematic.moving = true;
  move.normalize().multiplyScalar(speed * delta);
  const next = camera.position.clone().add(move);
  if (isWalkable(next.x, camera.position.z)) camera.position.x = next.x;
  if (isWalkable(camera.position.x, next.z)) camera.position.z = next.z;
}

function updateAnimations(time, delta) {
  animatedStars.forEach((entry) => {
    entry.group.position.y = entry.baseY + Math.sin(time * 1.5 + entry.offset) * .045;
    entry.core.rotation.y += delta * (entry.found ? .9 : .45);
    entry.core.rotation.z = Math.sin(time * .7 + entry.offset) * .12;
    entry.halo.rotation.z += delta * .4;
    entry.orbit.rotation.z -= delta * .6;
    const pulse = entry.found ? .92 + Math.sin(time * 2.2 + entry.offset) * .1 : .72 + Math.sin(time * 1.6 + entry.offset) * .28;
    if (entry.burst > 0) entry.burst = Math.max(0, entry.burst - delta * .55);
    const burst = easeOutCubic(entry.burst);
    entry.glow.scale.setScalar(entry.glowSize * pulse * (1 + burst * 1.6));
    entry.flare.scale.setScalar(1.5 * (1 + burst * 2.2) * (.9 + pulse * .1));
    entry.flare.material.rotation = time * .12 + entry.offset;
  });
  entranceStars.forEach((star, i) => {
    star.rotation.y += delta * (.5 + (i % 3) * .15);
  });
  updateSparkBursts(delta);
  updateGrandPieces(time, delta);
  if (skyStarMaterial) skyStarMaterial.uniforms.uTime.value = time;

  const thirteenthActiveGlobal = camera.position.x > 29 && Math.abs(camera.position.z) < 9;
  if (candleSystem) {
    candleSystem.meshes.forEach(mesh => { mesh.visible = thirteenthActiveGlobal; });
    if (thirteenthActiveGlobal) animateCandleSystem(candleSystem,time);
  }

  decorativeParticles.forEach((entry) => {
    if (entry.id === "thirteenth") {
      entry.points.visible = thirteenthActiveGlobal;
      if (!thirteenthActiveGlobal) return;
    }
    if (entry.id.endsWith("-dust")) {
      const near = Math.abs(camera.position.x - entry.area.x) < entry.area.w / 2 + 7 && Math.abs(camera.position.z - entry.area.z) < entry.area.d / 2 + 7;
      entry.points.visible = near;
      if (!near) return;
    }
    const positions = entry.points.geometry.attributes.position.array;
    for (let i = 0; i < entry.velocities.length; i++) {
      const v = entry.velocities[i];
      positions[i * 3] += v.x * delta + Math.sin(time + v.phase) * .0005;
      positions[i * 3 + 1] += v.y * delta;
      positions[i * 3 + 2] += v.z * delta;
      if (positions[i * 3 + 1] > entry.area.y + entry.area.h) positions[i * 3 + 1] = entry.area.y;
    }
    entry.points.geometry.attributes.position.needsUpdate = true;
    entry.points.material.opacity = .52 + Math.sin(time * 1.4) * .16;
  });

  const gardenActive = camera.position.z < -27 && camera.position.z > -52 && Math.abs(camera.position.x) < 15;
  gardenDetailMeshes.forEach((mesh) => { mesh.visible = gardenActive; });
  const finalActive = camera.position.z < -47 && Math.abs(camera.position.x) < 12;
  if (finalCandleSystem) {
    finalCandleSystem.meshes.forEach((mesh) => { mesh.visible = finalActive; });
    if (finalActive) animateCandleSystem(finalCandleSystem, time);
  }
  if (gardenGrass) gardenGrass.visible = gardenActive;
  flowerMeshes.forEach((mesh) => { mesh.visible = gardenActive; });
  if (fireflySystem) {
    fireflySystem.coreMesh.visible = gardenActive;
    fireflySystem.glowMesh.visible = gardenActive;
  }
  gardenCompanions.forEach((actor) => {
    actor.model.visible = gardenActive;
    if (actor.shadow) actor.shadow.visible = gardenActive;
  });
  gardenUserStars.forEach((entry) => { entry.group.visible = gardenActive; });
  if (gardenActive && fireflySystem) {
    const { coreMesh, glowMesh, items, area, dummy } = fireflySystem;
    for (let index = 0; index < coreMesh.count; index++) {
      const entry = items[index];
      entry.x += (entry.vx + Math.sin(time * entry.speed + entry.phase) * .14) * delta;
      entry.y += (entry.vy * .18 + Math.sin(time * entry.speed * 1.6 + entry.phase) * .115) * delta;
      entry.z += (entry.vz + Math.cos(time * entry.speed + entry.phase) * .14) * delta;
      if (entry.x < area.x - area.w / 2) entry.x = area.x + area.w / 2;
      if (entry.x > area.x + area.w / 2) entry.x = area.x - area.w / 2;
      if (entry.z < area.z - area.d / 2) entry.z = area.z + area.d / 2;
      if (entry.z > area.z + area.d / 2) entry.z = area.z - area.d / 2;
      if (entry.y < area.y) entry.y = area.y + area.h;
      if (entry.y > area.y + area.h) entry.y = area.y;
      const pulse = .5 + .5 * Math.sin(time * (1.7 + entry.speed * .7) + entry.phase);
      const blink = Math.pow(pulse, 4);
      dummy.position.set(entry.x, entry.y, entry.z);
      dummy.quaternion.copy(camera.quaternion);
      dummy.scale.setScalar(.15 + blink * 1.02);
      dummy.updateMatrix();
      coreMesh.setMatrixAt(index, dummy.matrix);
      dummy.scale.setScalar(.055 + blink * .9);
      dummy.updateMatrix();
      glowMesh.setMatrixAt(index, dummy.matrix);
    }
    coreMesh.instanceMatrix.needsUpdate = true;
    glowMesh.instanceMatrix.needsUpdate = true;
  }

  butterflies.forEach((entry) => {
    const t = time * entry.speed + entry.phase;
    entry.group.position.x = entry.center.x + Math.cos(t) * entry.radius;
    entry.group.position.z = entry.center.z + Math.sin(t * .85) * entry.radius * .6;
    entry.group.position.y = entry.center.y + Math.sin(t * 1.7) * entry.height;
    entry.group.rotation.y = Math.atan2(Math.cos(t * .85) * entry.radius * .6, -Math.sin(t) * entry.radius) + Math.PI / 2;
    const flap = Math.sin(time * 12 + entry.phase) * .85;
    entry.leftWing.rotation.y = flap;
    entry.rightWing.rotation.y = -flap;
  });

  if (gardenActive) updateGardenCompanions(delta, time);

  if (gardenActive) {
    if (gardenScenery) gardenScenery.uniforms.time.value = time;
    updateRosePetals(time, delta);
    if (poolCandleSystem) animateCandleSystem(poolCandleSystem, time);
  }
  if (gardenActive) gardenUserStars.forEach((entry) => {
    entry.core.rotation.y += delta * .8;
    const twinkle = Math.sin(time * 2.35 + entry.index + entry.pulseOffset);
    if (entry.born) {
      const t = THREE.MathUtils.clamp((performance.now() - entry.born) / 2600, 0, 1);
      const e = easeInOutCubic(t);
      gardenLightPoint(entry, e, entry.group.position);
      entry.group.scale.setScalar(entry.baseScale * (.55 + .45 * e));
      entry.core.material.opacity = Math.min(1, t * 5);
      entry.glow.material.opacity = Math.min(.6, t * 3);
      entry.flare.material.opacity = Math.min(.5, t * 3);
      entry.trail.forEach((sprite, i) => {
        gardenLightPoint(entry, Math.max(0, e - (i + 1) * .028), sprite.position);
        sprite.material.opacity = (1 - i / entry.trail.length) * .5 * (1 - Math.max(0, t - .75) * 4);
      });
      if (t >= 1) {
        entry.born = 0;
        entry.flash = 1;
        entry.trail.forEach((sprite) => { scene.remove(sprite); sprite.material.dispose(); });
        entry.trail = [];
      }
    } else {
      entry.group.scale.setScalar(entry.baseScale * (.95 + twinkle * .06));
      entry.glow.material.opacity = .38 + twinkle * .14;
      entry.flare.material.opacity = .22 + Math.sin(time * 1.7 + entry.pulseOffset) * .16;
    }
    if (entry.flash > 0) entry.flash = Math.max(0, entry.flash - delta * .7);
    entry.flare.scale.setScalar(1.7 * (1 + easeOutCubic(entry.flash) * 2.4));
    entry.flare.material.rotation = time * .1 + entry.pulseOffset;
  });
}

function applyBrightness() {
  renderer.toneMappingExposure = brightnessLevels[brightnessLevel] * cinematic.exposure;
  if (brightnessButton) {
    brightnessButton.textContent = brightnessLevel === 0 ? "◐" : brightnessLevel === 1 ? "☀" : "☼";
    brightnessButton.title = langPack().brightnessTitles[brightnessLevel];
    brightnessButton.setAttribute("aria-label", brightnessButton.title);
  }
}

function monitorPerformance(delta) {
  performanceFrames += 1;
  performanceWindow += delta;
  if (performanceWindow < 3) return;
  const fps = performanceFrames / performanceWindow;
  const q = activeGraphics();
  if (document.hidden) return;
  if (graphicsChoice === "auto" && !autoLow && fps < 28) {
    autoLow = true;
    syncGraphics();
    labelGraphics();
    return;
  }
  const minimumPixelRatio = q.minDpr;
  if (fps < q.fps * .77 && pixelRatioCap > minimumPixelRatio) {
    pixelRatioCap = Math.max(minimumPixelRatio, pixelRatioCap - .05);
    renderer.setPixelRatio(Math.min(devicePixelRatio, pixelRatioCap));
    renderer.setSize(innerWidth, innerHeight, false);
  }
  performanceFrames = 0;
  performanceWindow = 0;
}

let lastRenderedAt = 0;
function animate(timestamp = 0) {
  requestAnimationFrame(animate);
  if (document.hidden) return;
  const frameMs = 1000 / activeGraphics().fps;
  const since = timestamp - lastRenderedAt;
  if (since < frameMs - 1.15) return;
  lastRenderedAt = since > 250 ? timestamp : timestamp - Math.max(0, since - frameMs);
  const rawDelta = clock.getDelta();
  const delta = Math.min(rawDelta, .065);
  const time = clock.elapsedTime;
  updateCameraTweens(performance.now());
  updateMovement(delta);
  updateCameraLife(delta, time);
  updateAtmosphere(delta);
  updateAnimations(time, delta);
  animateSecretDoor(delta);
  animateFinalReveal(delta);

  roomCheckTimer += delta;
  interactionCheckTimer += delta;
  if (roomCheckTimer >= .16) {
    detectRoom();
    roomCheckTimer = 0;
  }
  if (interactionCheckTimer >= .075) {
    updateInteractionPrompt();
    interactionCheckTimer = 0;
  }

  if (started && !cinematic.skip && rawDelta < .60) monitorPerformance(rawDelta);
  updateWorldLabels();
  renderer.render(scene, camera);
}

// ───────────────────────────────────────────────────────────────────────────
// Cinematic direction: atmosphere per room (grief ↔ joy), living camera,
// chapter title cards, opening crane shot and a richer score.
// ───────────────────────────────────────────────────────────────────────────
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const EYE_HEIGHT = 1.65;
const BASE_FOV = 68;
const ROOM_CHAPTERS = { beginnings: "I", everyday: "II", portraits: "III", garden: "IV", final: "V", thirteenth: "XIII" };
// Warm rooms lean towards joy, the portrait gallery and the final room towards mourning.
const ROOM_MOODS = {
  entrance: { fog: 0x1f0f11, density: .011, exposure: 1 },
  beginnings: { fog: 0x1f1213, density: .0105, exposure: 1.05 },
  everyday: { fog: 0x1e1612, density: .0098, exposure: 1.07 },
  portraits: { fog: 0x1e0b0e, density: .0125, exposure: .97 },
  garden: { fog: 0x0f1428, density: .0082, exposure: 1.06 },
  final: { fog: 0x110507, density: .0165, exposure: .9 },
  thirteenth: { fog: 0x1c0c0d, density: .012, exposure: .98 }
};
const MOOD_CHORDS = {
  entrance: [130.81, 196.0, 246.94, 329.63],
  beginnings: [146.83, 220.0, 277.18, 369.99],
  everyday: [174.61, 261.63, 329.63, 440.0],
  portraits: [110.0, 164.81, 261.63, 329.63],
  garden: [196.0, 293.66, 369.99, 493.88],
  final: [110.0, 164.81, 196.0, 261.63],
  thirteenth: [123.47, 185.0, 246.94, 293.66],
  sky: [130.81, 196.0, 293.66, 329.63]
};
const cinematic = {
  active: false,
  skip: null,
  exposure: 1,
  exposureBoost: 1,
  walkBlend: 0,
  bobPhase: 0,
  moving: false,
  visited: new Set(),
  chapterTimer: null,
  chapterLeaveTimer: null
};
const moodColor = new THREE.Color();
const chapterCard = document.querySelector("#chapter-card");
const chapterNumeral = document.querySelector("#chapter-numeral");
const chapterTitle = document.querySelector("#chapter-title");
const chapterDate = document.querySelector("#chapter-date");
const cinemaSkip = document.querySelector("#cinema-skip");

function easeInOutCubic(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
function easeInOutSine(t) { return -(Math.cos(Math.PI * t) - 1) / 2; }

// ── Atmosphere: fog, colour and exposure drift towards each room's mood ──
function updateAtmosphere(delta) {
  const mood = ROOM_MOODS[currentRoom] || ROOM_MOODS.entrance;
  moodColor.setHex(mood.fog);
  const k = 1 - Math.exp(-1.1 * delta);
  if (scene.fog) {
    scene.fog.color.lerp(moodColor, k);
    scene.fog.density = THREE.MathUtils.damp(scene.fog.density, mood.density, 1.1, delta);
  }
  if (scene.background?.isColor) scene.background.lerp(moodColor, k);
  cinematic.exposure = THREE.MathUtils.damp(cinematic.exposure, mood.exposure * cinematic.exposureBoost, 1.2, delta);
  renderer.toneMappingExposure = brightnessLevels[brightnessLevel] * cinematic.exposure;
}

// ── Living camera: gentle footsteps while walking, breathing while still ──
function updateCameraLife(delta, time) {
  if (!started || cinematic.active || finalSequenceStarted) return;
  const motion = prefersReducedMotion ? 0 : 1;
  cinematic.walkBlend = THREE.MathUtils.damp(cinematic.walkBlend, cinematic.moving ? 1 : 0, 6, delta);
  cinematic.bobPhase += delta * 7.2 * cinematic.walkBlend;
  const step = Math.sin(cinematic.bobPhase) * .024 * cinematic.walkBlend;
  const breath = Math.sin(time * 1.1) * .007 * (1 - cinematic.walkBlend);
  camera.position.y = EYE_HEIGHT + (step + breath) * motion;
  const targetFov = BASE_FOV + cinematic.walkBlend * 1.8 * motion;
  if (Math.abs(camera.fov - targetFov) > .004) {
    camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 4, delta);
    camera.updateProjectionMatrix();
  }
}

// ── Camera paths (optionally curved through a control point) ──
function playCameraPath({ fromPos, toPos, via = null, fromQuat, toQuat, fromFov = camera.fov, toFov = camera.fov, duration = 4000, ease = easeInOutCubic, rotEase = ease, onUpdate = null, onDone = null }) {
  const start = performance.now();
  const point = new THREE.Vector3();
  let finished = false;
  const apply = (t) => {
    const e = ease(t);
    if (via) {
      const a = 1 - e;
      point.set(0, 0, 0)
        .addScaledVector(fromPos, a * a)
        .addScaledVector(via, 2 * a * e)
        .addScaledVector(toPos, e * e);
      camera.position.copy(point);
    } else camera.position.lerpVectors(fromPos, toPos, e);
    camera.quaternion.slerpQuaternions(fromQuat, toQuat, rotEase(t));
    camera.fov = THREE.MathUtils.lerp(fromFov, toFov, e);
    camera.updateProjectionMatrix();
    onUpdate?.(t);
  };
  const finish = () => {
    if (finished) return;
    finished = true;
    apply(1);
    onDone?.();
  };
  apply(0);
  const tween = (now) => {
    if (finished) return true;
    const t = THREE.MathUtils.clamp((now - start) / duration, 0, 1);
    if (t >= 1) { finish(); return true; }
    apply(t);
    return false;
  };
  cameraTweens.add(tween);
  return () => { cameraTweens.delete(tween); finish(); };
}

// Tweens run inside the render loop, right before rendering, so mouse input
// can never sneak a frame in between.
const cameraTweens = new Set();
function updateCameraTweens(now) {
  cameraTweens.forEach((tween) => { if (tween(now)) cameraTweens.delete(tween); });
}

function setLetterbox(on) { document.body.classList.toggle("letterboxed", on); }

// ── Chapter title cards ──
function hideChapterCard(immediate = false) {
  clearTimeout(cinematic.chapterTimer);
  clearTimeout(cinematic.chapterLeaveTimer);
  document.body.classList.remove("chapter-active");
  if (!chapterCard) return;
  const done = () => {
    chapterCard.classList.remove("is-visible", "is-leaving");
    if (!cinematic.active && !finalSequenceStarted) setLetterbox(false);
  };
  if (immediate) { done(); return; }
  chapterCard.classList.add("is-leaving");
  cinematic.chapterLeaveTimer = setTimeout(done, 1700);
}

function showChapterCard(id, { numeral = null, duration = 5200 } = {}) {
  if (!chapterCard) return;
  const roomTexts = ROOM_TEXTS[currentLang] || ROOM_TEXTS.en;
  const data = roomTexts[id] || museumData.roomTexts[id];
  if (!data) return;
  const dates = ROOM_DATES[currentLang] || ROOM_DATES.pt;
  const chapterWord = currentLang === "pt" ? "Capítulo" : "Chapter";
  chapterNumeral.textContent = numeral ?? (ROOM_CHAPTERS[id] ? `${chapterWord} ${ROOM_CHAPTERS[id]}` : "✦");
  chapterTitle.textContent = data.title;
  chapterDate.textContent = dates[id] || data.kicker || "";
  clearTimeout(cinematic.chapterTimer);
  clearTimeout(cinematic.chapterLeaveTimer);
  chapterCard.classList.remove("is-visible", "is-leaving");
  void chapterCard.offsetWidth;
  chapterCard.classList.add("is-visible");
  document.body.classList.add("chapter-active");
  setLetterbox(true);
  const chord = MOOD_CHORDS[id] || MOOD_CHORDS.entrance;
  ambientAudio.chime?.(chord[0] * 4);
  cinematic.chapterTimer = setTimeout(() => hideChapterCard(), duration);
}

function onRoomChanged(id) {
  ambientAudio.setMood?.(id);
  const firstVisit = !cinematic.visited.has(id);
  cinematic.visited.add(id);
  if (!started || cinematic.active || finalSequenceStarted || id === "entrance" || !firstVisit) return false;
  showChapterCard(id);
  return true;
}

// ── Opening shot: a slow crane down from the vaulted hall to eye level ──
function endOpeningShot() {
  cinematic.active = false;
  cinematic.skip = null;
  document.body.classList.remove("cinema-active", "cinema-skippable");
  if (!document.body.classList.contains("chapter-active")) setLetterbox(false);
}

function playOpeningShot() {
  const toPos = new THREE.Vector3(0, EYE_HEIGHT, -4.2);
  const toQuat = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI, 0, "YXZ"));
  if (prefersReducedMotion) {
    camera.position.copy(toPos);
    camera.quaternion.copy(toQuat);
    showChapterCard("entrance", { numeral: "✦", duration: 4200 });
    return;
  }
  cinematic.active = true;
  document.body.classList.add("cinema-active");
  setLetterbox(true);
  if (cinemaSkip) cinemaSkip.textContent = currentLang === "pt"
    ? (touchMode ? "Toque para pular" : "Espaço para pular")
    : (touchMode ? "Tap to skip" : "Space to skip");
  setTimeout(() => { if (cinematic.active) document.body.classList.add("cinema-skippable"); }, 1800);
  const fromPos = new THREE.Vector3(3.4, 6.6, -6.4);
  const rig = new THREE.PerspectiveCamera();
  rig.position.copy(fromPos);
  rig.lookAt(0, 1.6, 6.68);
  const titleTimer = setTimeout(() => {
    if (cinematic.active) showChapterCard("entrance", { numeral: "✦", duration: 5600 });
  }, 1400);
  const finish = playCameraPath({
    fromPos,
    via: new THREE.Vector3(2.4, 2.8, -6.1),
    toPos,
    fromQuat: rig.quaternion.clone(),
    toQuat,
    fromFov: 50,
    toFov: BASE_FOV,
    duration: 9000,
    ease: easeInOutCubic,
    rotEase: easeInOutSine,
    onDone: endOpeningShot
  });
  cinematic.skip = () => {
    clearTimeout(titleTimer);
    finish();
  };
}

window.addEventListener("mousedown", () => { if (cinematic.skip && started) cinematic.skip(); });

// ── Score: a slow pad with reverb that changes chord with each room ──
AmbientAudio.prototype.ensurePad = function ensurePad() {
  if (this.pad) return this.pad;
  if (!this.context || !this.master) return null;
  const ctx = this.context;
  const convolver = ctx.createConvolver();
  const length = Math.floor(ctx.sampleRate * 4.4);
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const data = impulse.getChannelData(c);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2.8);
  }
  convolver.buffer = impulse;
  const wet = ctx.createGain();
  wet.gain.value = .6;
  convolver.connect(wet).connect(this.master);

  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 1050;
  filter.Q.value = .5;
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  lfo.frequency.value = .06;
  lfoGain.gain.value = 360;
  lfo.connect(lfoGain).connect(filter.frequency);
  lfo.start();

  const gain = ctx.createGain();
  gain.gain.value = 0;
  filter.connect(gain);
  gain.connect(this.master);
  gain.connect(convolver);

  const voices = [];
  for (let i = 0; i < 4; i++) {
    const a = ctx.createOscillator();
    const b = ctx.createOscillator();
    const voiceGain = ctx.createGain();
    a.type = "triangle";
    b.type = "sine";
    a.detune.value = -5;
    b.detune.value = 6 + i * 2;
    voiceGain.gain.value = .26 / (1 + i * .45);
    a.connect(voiceGain);
    b.connect(voiceGain);
    voiceGain.connect(filter);
    a.start();
    b.start();
    voices.push({ a, b });
  }
  this.pad = { gain, voices, convolver, level: .045, chordId: null };
  return this.pad;
};

AmbientAudio.prototype.setMood = function setMood(id) {
  const pad = this.ensurePad();
  if (!pad || pad.chordId === id) return;
  const chord = MOOD_CHORDS[id] || MOOD_CHORDS.entrance;
  const now = this.context.currentTime;
  const first = !pad.chordId;
  pad.chordId = id;
  const g = pad.gain.gain;
  g.cancelScheduledValues(now);
  g.setValueAtTime(Math.max(.0001, g.value), now);
  const switchAt = first ? now + .05 : now + 1.6;
  if (!first) g.linearRampToValueAtTime(.0001, switchAt);
  pad.voices.forEach(({ a, b }, i) => {
    a.frequency.setValueAtTime(chord[i], switchAt);
    b.frequency.setValueAtTime(chord[i], switchAt);
  });
  g.linearRampToValueAtTime(pad.level, switchAt + (first ? 5 : 3.4));
};

AmbientAudio.prototype.swell = function swell(level, seconds = 4) {
  const pad = this.ensurePad();
  if (!pad) return;
  pad.level = level;
  const now = this.context.currentTime;
  const g = pad.gain.gain;
  g.cancelScheduledValues(now);
  g.setValueAtTime(Math.max(.0001, g.value), now);
  g.linearRampToValueAtTime(level, now + seconds);
};

AmbientAudio.prototype.chime = function chime(root = 523.25) {
  const pad = this.ensurePad();
  if (!pad || !this.enabled) return;
  const ctx = this.context;
  const now = ctx.currentTime;
  [1, 2.01, 3.02, 4.17].forEach((ratio, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = root * ratio;
    const peak = .05 / (1 + i * 1.5);
    gain.gain.setValueAtTime(.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + .015);
    gain.gain.exponentialRampToValueAtTime(.0001, now + 5.4 - i * .9);
    osc.connect(gain);
    gain.connect(this.master);
    gain.connect(pad.convolver);
    osc.start(now);
    osc.stop(now + 5.6);
  });
};

function startExperience() {
  if (started) return;
  if (!bootReady) {
    updateLoadingProgress(0, 1, langPack().loadingOptimizing);
    return;
  }
  started = true;
  document.body.classList.add("museum-started");
  if (languageButton && hudActions && languageButton.parentElement !== hudActions) {
    hudActions.prepend(languageButton);
  }
  ambientAudio.start();
  ambientAudio.setMood?.(currentRoom || "entrance");
  intro.classList.add("is-leaving");
  hud.classList.remove("is-hidden");
  starProgress.classList.remove("is-hidden");
  reticle.classList.remove("is-hidden");
  setTimeout(() => {
    intro.classList.remove("is-visible");
    intro.classList.remove("is-leaving");
  }, 2600);
  showRoom("entrance", true);
  cinematic.visited.add("entrance");
  updateTouchLabels();
  if (!touchMode) requestLook();
  else mobileControls.setAttribute("aria-hidden", "false");
  playOpeningShot();
}

function setKey(event, pressed) {
  const mapping = {
    KeyW: "forward", ArrowUp: "forward",
    KeyS: "backward", ArrowDown: "backward",
    KeyA: "left", ArrowLeft: "left",
    KeyD: "right", ArrowRight: "right"
  };
  if (mapping[event.code]) keys[mapping[event.code]] = pressed;
  if (pressed && event.code === "KeyE") handleInteraction();
}

enterButton.addEventListener("click", startExperience);
canvas.addEventListener("click", () => {
  if (started && !modalOpen && !finalSequenceStarted && !touchMode && !controls.isLocked) requestLook();
});
controls.addEventListener("lock", () => reticle.classList.remove("is-hidden"));
controls.addEventListener("unlock", () => { if (!touchMode && !mouseLookFallback) reticle.classList.add("is-hidden"); });

// Mouse drag-to-look, used only when pointer lock is unavailable.
let mouseLook = null;
canvas.addEventListener("pointerdown", (event) => {
  if (event.pointerType !== "mouse" || !mouseLookFallback || touchMode || controls.isLocked) return;
  if (!started || modalOpen || finalSequenceStarted || cinematic.active) return;
  mouseLook = { x: event.clientX, y: event.clientY, startX: event.clientX, startY: event.clientY, moved: false, startTime: performance.now() };
  canvas.classList.add("is-dragging");
});
window.addEventListener("pointermove", (event) => {
  if (!mouseLook || event.pointerType !== "mouse") return;
  const dx = event.clientX - mouseLook.x;
  const dy = event.clientY - mouseLook.y;
  mouseLook.x = event.clientX;
  mouseLook.y = event.clientY;
  if (!mouseLook.moved && Math.hypot(event.clientX - mouseLook.startX, event.clientY - mouseLook.startY) > 4) mouseLook.moved = true;
  if (!mouseLook.moved || modalOpen || finalSequenceStarted) return;
  camera.rotation.order = "YXZ";
  camera.rotation.y -= dx * .0034;
  camera.rotation.x = THREE.MathUtils.clamp(camera.rotation.x - dy * .0028, -1.25, 1.25);
});
window.addEventListener("pointerup", (event) => {
  if (!mouseLook || event.pointerType !== "mouse") return;
  const info = mouseLook;
  mouseLook = null;
  canvas.classList.remove("is-dragging");
  if (!info.moved && performance.now() - info.startTime < 450 && started && !modalOpen && !finalSequenceStarted) {
    handleCanvasTapInspect(info.x, info.y);
  }
});
window.addEventListener("keydown", (event) => {
  if (cinematic.skip && ["Space", "Enter", "KeyE", "Escape"].includes(event.code)) {
    event.preventDefault();
    cinematic.skip();
    return;
  }
  if (event.code === "Escape" && imageLightbox?.classList.contains("is-visible")) {
    closeImageLightbox();
    return;
  }
  setKey(event, true);
});
window.addEventListener("keyup", (event) => setKey(event, false));

soundButton.addEventListener("click", () => ambientAudio.toggle());
languageButton?.addEventListener("click", () => { currentLang = currentLang === "pt" ? "en" : "pt"; localStorage.setItem(STORAGE.language, currentLang); applyLanguage(); });
brightnessButton?.addEventListener("click", () => {
  brightnessLevel = (brightnessLevel + 1) % brightnessLevels.length;
  localStorage.setItem("lilith-museum-brightness", String(brightnessLevel));
  applyBrightness();
});
graphicsSelect?.addEventListener("change", () => {
  const value = graphicsSelect.value;
  graphicsChoice = Object.hasOwn(graphicProfiles, value) ? value : "auto";
  try { localStorage.setItem(graphicsKey, graphicsChoice); } catch {}
  syncGraphics();
  labelGraphics();
});
helpButton.addEventListener("click", () => openModal(helpModal));
mobileInteract.addEventListener("click", () => handleInteraction());
interactionPrompt?.addEventListener("click", () => { if (touchMode) handleInteraction(); });

favoriteButton.addEventListener("click", () => {
  if (!currentArtwork) return;
  const key = currentArtwork.item.title;
  if (favorites.has(key)) favorites.delete(key);
  else favorites.add(key);
  localStorage.setItem(STORAGE.favorites, JSON.stringify([...favorites]));
  favoriteButton.textContent = favorites.has(key) ? langPack().favoriteSaved : langPack().addFavorite;
});

fullscreenImageButton.addEventListener("click", async () => {
  const canNativeFs = !touchMode && Boolean(document.fullscreenEnabled) && typeof artworkImage?.requestFullscreen === "function";
  if (canNativeFs) {
    try {
      await artworkImage.requestFullscreen();
      return;
    } catch (error) {
      console.warn("Fullscreen mode was not available, opening lightbox fallback.", error);
    }
  }
  openImageLightbox(artworkImage?.src, artworkImage?.alt);
});
closeLightboxButton?.addEventListener("click", closeImageLightbox);
imageLightbox?.addEventListener("click", (event) => {
  if (event.target === imageLightbox) closeImageLightbox();
});

audioButton.addEventListener("click", () => {
  const source = currentArtwork?.item?.audio;
  if (!source) return;
  if (currentAudio) {
    stopCurrentAudio();
    audioButton.textContent = langPack().playAudio;
    return;
  }
  currentAudio = new Audio(source);
  currentAudio.addEventListener("ended", () => {
    currentAudio = null;
    audioButton.textContent = langPack().playAudio;
  });
  currentAudio.play().catch(() => showToastMessage(langPack().audioError));
  audioButton.textContent = langPack().stopAudio;
});

document.querySelectorAll("[data-close]").forEach((button) => {
  button.addEventListener("click", () => {
    const target = document.querySelector(`#${button.dataset.close}`);
    if (target) closeElement(target);
  });
});

gardenMessage.addEventListener("input", () => {
  messageCount.textContent = `${gardenMessage.value.length} / 220`;
});
gardenForm.addEventListener("submit", (event) => {
  event.preventDefault();
  saveGardenMessage(gardenMessage.value);
});
lookSkyButton.addEventListener("click", lookAtSky);
returnButton.addEventListener("click", () => window.location.reload());

letterContent.textContent = langPack().letterContent;
renderGardenMessages();
applyLanguage();

const moveButtons = document.querySelectorAll("[data-move]");
const movePointers = new Map();
let touchLook = null;

function clearTouchInputs() {
  movePointers.clear();
  keys.forward = false;
  keys.backward = false;
  keys.left = false;
  keys.right = false;
  moveButtons.forEach((btn) => btn.classList.remove("is-active"));
  touchLook = null;
}

moveButtons.forEach((button) => {
  const direction = button.dataset.move;
  const release = (event) => {
    const pid = event?.pointerId;
    if (pid != null) movePointers.delete(pid);
    let stillHeld = false;
    for (const entry of movePointers.values()) {
      if (entry.direction === direction) { stillHeld = true; break; }
    }
    if (!stillHeld) {
      keys[direction] = false;
      button.classList.remove("is-active");
    }
  };
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (event.pointerType === "touch") enableTouchMode();
    try { button.setPointerCapture(event.pointerId); } catch {}
    movePointers.set(event.pointerId, { direction, button });
    keys[direction] = true;
    button.classList.add("is-active");
  });
  button.addEventListener("pointerup", (event) => { event.preventDefault(); release(event); });
  button.addEventListener("pointercancel", (event) => { event.preventDefault(); release(event); });
  button.addEventListener("lostpointercapture", (event) => release(event));
  button.addEventListener("contextmenu", (event) => event.preventDefault());
});

canvas.addEventListener("pointerdown", (event) => {
  if (event.pointerType === "touch") enableTouchMode();
  if (cinematic.skip) { cinematic.skip(); return; }
  if (!touchMode || !started || modalOpen || finalSequenceStarted || cinematic.active) return;
  if (touchLook !== null) return;
  event.preventDefault();
  try { canvas.setPointerCapture(event.pointerId); } catch {}
  touchLook = {
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    x: event.clientX,
    y: event.clientY,
    moved: false,
    startTime: performance.now()
  };
});
canvas.addEventListener("pointermove", (event) => {
  if (!touchMode || !touchLook || event.pointerId !== touchLook.pointerId || modalOpen || finalSequenceStarted || cinematic.active) return;
  event.preventDefault();
  const dx = event.clientX - touchLook.x;
  const dy = event.clientY - touchLook.y;
  if (!touchLook.moved && Math.hypot(event.clientX - touchLook.startX, event.clientY - touchLook.startY) > 10) {
    touchLook.moved = true;
  }
  touchLook.x = event.clientX;
  touchLook.y = event.clientY;
  if (touchLook.moved) {
    camera.rotation.y -= dx * .0042;
    camera.rotation.x = THREE.MathUtils.clamp(camera.rotation.x - dy * .0032, -1.25, 1.25);
  }
});
function endTouchLook(event, allowTap) {
  if (!touchLook || event.pointerId !== touchLook.pointerId) return;
  const tapInfo = touchLook;
  touchLook = null;
  try { canvas.releasePointerCapture(event.pointerId); } catch {}
  if (allowTap && !tapInfo.moved && performance.now() - tapInfo.startTime < 450 && started && !modalOpen && !finalSequenceStarted) {
    handleCanvasTapInspect(tapInfo.x, tapInfo.y);
  }
}
canvas.addEventListener("pointerup", (event) => endTouchLook(event, true));
canvas.addEventListener("pointercancel", (event) => endTouchLook(event, false));
canvas.addEventListener("lostpointercapture", (event) => endTouchLook(event, false));
window.addEventListener("blur", clearTouchInputs);

function handleViewportResize() {
  const vv = window.visualViewport;
  const w = Math.max(1, Math.round(vv?.width || innerWidth));
  const h = Math.max(1, Math.round(vv?.height || innerHeight));
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio, pixelRatioCap));
  renderer.setSize(w, h);
  if (artworkCard?.classList.contains("is-visible")) requestAnimationFrame(placeInteractionPromptAboveArtwork);
}

window.addEventListener("resize", handleViewportResize);
window.addEventListener("orientationchange", () => {
  handleViewportResize();
  setTimeout(handleViewportResize, 160);
});
window.visualViewport?.addEventListener("resize", handleViewportResize);

applyBrightness();
buildMuseum();
syncGraphics();
animate();
