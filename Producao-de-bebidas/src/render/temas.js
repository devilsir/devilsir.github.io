// Materiais, luzes e câmeras substituíveis SEM alterar o processo simulado.
// Cada malha guarda userData.matKey (papel semântico) e opcionalmente userData.cor; o tema reconstrói o material.
import * as THREE from '../../vendor/three.module.js';
import { texturaCampo, variarMapaCampo } from './texturas_campo.js';

import { texturaBotanica } from './texturas_botanicas.js';
import { refinarGeometria, acabar, ehFolhagem } from './refino.js';

const texCache = new Map();
let acabamentoLeve = false, terrenoLeve = false, vernizCompleto = false;
/** O verniz é uma segunda camada de brilho calculada em cada ponto: fora da qualidade alta, só onde ele se nota. */
const VERNIZ_VISIVEL = new Set(['vidro','vidroAmbar','liquido','mel','ceramica','porcelana','cobreMartelado','cobrePolido','cristal']);
export function definirVernizCompleto(valor) {
  const mudou=vernizCompleto!==valor;
  vernizCompleto=valor;
  return mudou;
}
const TEXTURAS_MACRO = new Set(['soloCampo','gramaCampo','saibroCampo']);
export function definirTerrenoLeve(valor) {
  const mudou=terrenoLeve!==valor;
  terrenoLeve=valor;
  return mudou;
}
/** Na qualidade baixa, peças torneadas miúdas nascem com menos lados. */
export const geometriaLeve = () => terrenoLeve;
/** Escala das texturas de rótulo. No tamanho cheio, só os frascos do laboratório ocupavam 200 MB da placa de vídeo. */
export const nitidezRotulo = () => terrenoLeve ? .5 : vernizCompleto ? 1 : .75;
/** Refração de um material próprio: some na qualidade baixa, porque cada uma redesenha a cena toda. O motor a devolve se a qualidade subir. */
export const refracao = (valor) => ({ transmission: terrenoLeve ? 0 : valor, userData: { refracao: valor } });
const SO_DO_FISICO = ['clearcoat', 'clearcoatRoughness', 'ior', 'reflectivity', 'transmission', 'thickness', 'attenuationColor', 'attenuationDistance', 'sheen', 'sheenColor', 'sheenRoughness', 'iridescence', 'specularIntensity', 'specularColor'];
/**
 * Vidros, visores e botões próprios de um modelo. O material físico é o shader mais caro do three.js:
 * sem verniz nem refração ele dá a mesma imagem que o padrão, e na qualidade baixa o verniz fica de fora.
 */
export function materialFisico(p) {
  const usa = p.transmission > 0 || p.userData?.refracao > 0 || p.clearcoat > 0 || p.sheen > 0 || p.iridescence > 0;
  if (usa && !terrenoLeve) return new THREE.MeshPhysicalMaterial(p);
  const simples = { ...p };
  if (terrenoLeve && p.transparent) simples.forceSinglePass = true; // como em material(): um desenho por vidro, não dois
  for (const k of SO_DO_FISICO) delete simples[k];
  return new THREE.MeshStandardMaterial(simples);
}
export function definirAcabamentoLeve(valor) {
  const mudou = acabamentoLeve!==valor;
  acabamentoLeve=valor;
  return mudou;
}
function texCanvas(id, w, h, desenhar, repX = 1, repY = 1) {
  if (typeof document === 'undefined') return null;
  if (texCache.has(id)) return texCache.get(id);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  desenhar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repX, repY);
  t.anisotropy = 8;
  texCache.set(id, t);
  return t;
}

function texAzulejoLab() {
  return texCanvas('azulejoLab', 512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#dde5ec';
    ctx.fillRect(0, 0, w, h);
    const cols = 4, rows = 8;
    const cw = w / cols, ch = h / rows;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const x = c * cw + off;
        const y = r * ch;
        const v = 244 + ((r * 7 + c * 13) & 7);
        const grad = ctx.createLinearGradient(x, y, x, y + ch);
        grad.addColorStop(0, `rgb(${v},${v + 2},${v + 4})`);
        grad.addColorStop(1, `rgb(${v - 6},${v - 4},${v - 1})`);
        ctx.fillStyle = grad;
        ctx.fillRect(x + 2.5, y + 2.5, cw - 5, ch - 5);
        ctx.strokeStyle = 'rgba(255,255,255,0.65)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x + 3.5, y + 3.5, cw - 7, ch - 7);
      }
    }
  }, 8, 2);
}

function texVinicola(tipo) {
  return texCanvas(tipo,512,512,(ctx,w,h) => {
    const r = i => ((i*1741+97) % 9973)/9973;
    const graos = (n,cores,tamanho) => {
      for (let i=0;i<n;i++) {
        ctx.fillStyle = cores[i%cores.length];
        const x = r(i*7)*w, y = r(i*43)*h, d = 1+r(i*17)*tamanho;
        ctx.fillRect(x,y,d,d*(.35+r(i*83)*.6));
      }
    };
    if (tipo === 'pedraVinicola' || tipo === 'passeioVinicola') {
      const tijolo = tipo === 'passeioVinicola', largura = 128, altura = tijolo ? 64 : 74;
      ctx.fillStyle = tijolo ? '#655044' : '#6f685c'; ctx.fillRect(0,0,w,h);
      const tons = tijolo ? ['#a45b43','#b76b4e','#a85c45','#c3845d','#92503d','#b46d50'] : ['#b1a893','#ada18e','#9a9282','#beb4a0','#a49d90','#afa996'];
      for (let fila=0;fila<h/altura;fila++) for (let i=-1;i<w/largura;i++) {
        const x = i*largura+(fila%2)*largura/2, y = fila*altura;
        ctx.fillStyle = tons[(fila*5+i+12)%tons.length];
        ctx.beginPath(); ctx.roundRect(x+2,y+2,largura-4,altura-4,tijolo ? 5 : 2); ctx.fill();
        ctx.fillStyle = '#ffffff24'; ctx.fillRect(x+7,y+3,largura-14,2);
        ctx.fillStyle = '#322d252b'; ctx.fillRect(x+7,y+altura-5,largura-14,2);
      }
      graos(2600,['#332c251c','#fff9e918','#3c373218'],3);
    } else if (tipo === 'gramaVinicola') {
      ctx.fillStyle = '#687f47'; ctx.fillRect(0,0,w,h);
      for (let i=1;i<=38;i++) {
        const x = r(i*31)*w, y = r(i*61)*h, raio = 24+r(i*73)*70;
        const mancha = ctx.createRadialGradient(x,y,0,x,y,raio);
        mancha.addColorStop(0,i%2 ? '#aeb86a60' : '#35582d68');
        mancha.addColorStop(1,'#687f4700');
        ctx.fillStyle = mancha; ctx.fillRect(x-raio,y-raio,raio*2,raio*2);
      }
      graos(7400,['#9caa6f66','#3b542966','#b3ad6955','#708d4caa','#52663d88'],6);
      for (let i=0;i<1400;i++) {
        const x = r(i*93)*w, y = r(i*187)*h, comp = 2+r(i*31)*6;
        ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+comp*.38,y-comp);
        ctx.strokeStyle = i%3 ? '#94a76e66' : '#394f2d77'; ctx.stroke();
      }
    } else if (tipo === 'saibroVinicola') {
      ctx.fillStyle = '#b8a27c'; ctx.fillRect(0,0,w,h);
      graos(4800,['#76654c55','#eee0b177','#937f6255','#69584544'],4);
    } else {
      ctx.fillStyle = '#c2bcb1'; ctx.fillRect(0,0,w,h);
      graos(3600,['#eeeae02b','#5b574c22','#85807422'],6);
    }
  });
}

function texPisoLab() {
  return texCanvas('pisoLab', 512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#cfd7de';
    ctx.fillRect(0, 0, w, h);
    const n = 4, s = w / n;
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const shade = (r + c) % 2 === 0 ? '#dce3e9' : '#d5dde4';
        ctx.fillStyle = shade;
        ctx.fillRect(c * s + 2, r * s + 2, s - 4, s - 4);
      }
    }
    // Micro-granulação epóxi antiderrapante
    for (let i = 0; i < 650; i++) {
      const x = ((i * 73) % w);
      const y = ((i * 197 + Math.floor(i / 7) * 19) % h);
      ctx.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.35)' : 'rgba(90,105,120,0.16)';
      ctx.fillRect(x, y, 2, 2);
    }
  }, 10, 10);
}

function texBancadaEpoxi() {
  return texCanvas('bancadaEpoxi', 512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#1f2b34';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) {
      const x = (i * 97 + (i % 13) * 17) % w;
      const y = (i * 131 + (i % 19) * 23) % h;
      const lum = i % 5 === 0 ? 'rgba(180,205,220,0.09)' : i % 3 === 0 ? 'rgba(10,16,22,0.22)' : 'rgba(110,135,150,0.08)';
      ctx.fillStyle = lum;
      ctx.fillRect(x, y, 2.2, 2.2);
    }
  }, 6, 1.5);
}

function texMadeira(clara = false) {
  return texCanvas(clara ? 'madeiraClara' : 'madeira', 512, 512, (ctx, w, h) => {
    ctx.fillStyle = clara ? '#c9a374' : '#7f522e';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 3) {
      const n = Math.sin(y * 0.08) * 10 + Math.sin(y * 0.27) * 5;
      ctx.fillStyle = clara
        ? `rgba(${155 + n}, ${112 + n * 0.7}, ${68 + n * 0.4}, 0.24)`
        : `rgba(${85 + n}, ${48 + n * 0.5}, ${22 + n * 0.3}, 0.28)`;
      ctx.fillRect(0, y, w, 2.5);
    }
    for (let i = 0; i < 18; i++) {
      ctx.strokeStyle = clara ? 'rgba(120,78,38,0.16)' : 'rgba(42,22,8,0.22)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      const y0 = (i / 18) * h;
      ctx.moveTo(0, y0);
      ctx.bezierCurveTo(w * 0.33, y0 + Math.sin(i * 1.7) * 14, w * 0.66, y0 - Math.cos(i * 1.3) * 14, w, y0);
      ctx.stroke();
    }
  }, 2, 1);
}

function texCobreMartelado() {
  return texCanvas('cobreMartelado', 512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#cf6d34';
    ctx.fillRect(0, 0, w, h);
    // Padrão martelado artesanal de alambique de cobre
    const step = 32;
    for (let y = 0; y < h; y += step) {
      const off = ((y / step) % 2) * (step / 2);
      for (let x = -step; x < w + step; x += step) {
        const cx = x + off + (((x * 7 + y * 13) % 7) - 3);
        const cy = y + (((x * 11 + y * 5) % 7) - 3);
        const r = step * 0.62;
        const g = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.25, 2, cx, cy, r);
        g.addColorStop(0, 'rgba(255,214,172,0.52)');
        g.addColorStop(0.55, 'rgba(205,108,52,0.12)');
        g.addColorStop(1, 'rgba(92,38,14,0.42)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }, 3, 3);
}

function texTijolo() {
  return texCanvas('tijolo', 512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#bfb6a8';
    ctx.fillRect(0, 0, w, h);
    const cols = 4, rows = 8;
    const cw = w / cols, ch = h / rows;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const x = c * cw + off;
        const y = r * ch;
        const dr = ((r * 19 + c * 31) % 24) - 12;
        ctx.fillStyle = `rgb(${156 + dr},${72 + Math.round(dr * 0.5)},${46 + Math.round(dr * 0.35)})`;
        ctx.fillRect(x + 4, y + 4, cw - 8, ch - 8);
        ctx.fillStyle = 'rgba(0,0,0,0.12)';
        ctx.fillRect(x + 4, y + ch - 10, cw - 8, 6);
      }
    }
  }, 3, 2);
}

function texInoxEscovado() {
  return texCanvas('inoxEscovado', 512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#dce4ec';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) {
      const a = 0.04 + ((y * 17) % 10) * 0.008;
      ctx.fillStyle = y % 4 === 0 ? `rgba(255,255,255,${a})` : `rgba(80,96,112,${a})`;
      ctx.fillRect(0, y, w, 1.5);
    }
  }, 2, 2);
}

const BASE = {
  // Metais industriais e de laboratório (calibrados para reflexos PMREM e DoubleSide sem falhas de ângulo)
  inox: { color: 0xe2e8ee, metalness: 0.84, roughness: 0.2, envMapIntensity: 1.25 },
  inoxEscovado: { color: 0xffffff, metalness: 0.84, roughness: 0.24, mapa: 'inoxEscovado', envMapIntensity: 1.25 },
  inoxEscuro: { color: 0x7a8592, metalness: 0.78, roughness: 0.34, envMapIntensity: 1.05 },
  aluminio: { color: 0xd0d9e2, metalness: 0.8, roughness: 0.26, envMapIntensity: 1.15 },
  cobre: { color: 0xd0713a, metalness: 0.86, roughness: 0.22, fisico: true, clearcoat: 0.3, envMapIntensity: 1.3 },
  cobrePolido: { color: 0xe68b50, metalness: 0.92, roughness: 0.14, fisico: true, clearcoat: 0.45, envMapIntensity: 1.4 },
  cobreMartelado: { color: 0xffffff, metalness: 0.88, roughness: 0.2, fisico: true, clearcoat: 0.4, mapa: 'cobreMartelado', envMapIntensity: 1.45 },
  latao: { color: 0xe2bd52, metalness: 0.88, roughness: 0.22, envMapIntensity: 1.3 },
  ouro: { color: 0xf0c24b, metalness: 0.92, roughness: 0.16, envMapIntensity: 1.4 },
  ferro: { color: 0x3a424c, metalness: 0.65, roughness: 0.48, envMapIntensity: 0.9 },

  // Pinturas, revestimentos e polímeros
  pintura: { color: 0x2a6696, metalness: 0.22, roughness: 0.38, fisico: true, clearcoat: 0.35 },
  pinturaVerde: { color: 0x1e824c, metalness: 0.18, roughness: 0.34, fisico: true, clearcoat: 0.45 },
  pinturaVermelha: { color: 0xc0322a, metalness: 0.18, roughness: 0.36, fisico: true, clearcoat: 0.4 },
  pinturaAmarela: { color: 0xf0be26, metalness: 0.14, roughness: 0.32, fisico: true, clearcoat: 0.45 },
  borracha: { color: 0x1b1e23, metalness: 0.02, roughness: 0.86 },
  borrachaVermelha: { color: 0xb8382e, metalness: 0.02, roughness: 0.82 },
  tecido: { color: 0xe7e7e0, metalness: 0, roughness: 0.92 },
  plastico: { color: 0xf1f4f8, metalness: 0.02, roughness: 0.34, fisico: true, clearcoat: 0.3 },
  plasticoEscuro: { color: 0x20262e, metalness: 0.08, roughness: 0.42, fisico: true, clearcoat: 0.2 },
  plasticoAzul: { color: 0x1d58c8, metalness: 0.05, roughness: 0.32, fisico: true, clearcoat: 0.4 },
  plasticoVermelho: { color: 0xd63228, metalness: 0.05, roughness: 0.34, fisico: true, clearcoat: 0.4 },
  plasticoAmarelo: { color: 0xebb41a, metalness: 0.05, roughness: 0.34, fisico: true, clearcoat: 0.4 },
  plasticoTranslucido: { color: 0xedf4fa, metalness: 0, roughness: 0.28, transparent: true, opacity: 0.78, fisico: true, clearcoat: 0.45 },
  ceramica: { color: 0xf7f9fc, metalness: 0, roughness: 0.14, fisico: true, clearcoat: 0.9, clearcoatRoughness: 0.1, envMapIntensity: 1.2 },
  porcelana: { color: 0xffffff, metalness: 0, roughness: 0.1, fisico: true, clearcoat: 1.0, clearcoatRoughness: 0.06, envMapIntensity: 1.3 },
  azulejoLab: { color: 0xffffff, metalness: 0.02, roughness: 0.18, fisico: true, clearcoat: 0.8, clearcoatRoughness: 0.12, mapa: 'azulejoLab', envMapIntensity: 1.1 },
  teflon: { color: 0xf8fafc, metalness: 0, roughness: 0.26 },
  cortica: { color: 0xb98752, metalness: 0, roughness: 0.92 },
  tijolo: { color: 0xffffff, metalness: 0, roughness: 0.88, mapa: 'tijolo' },
  cimento: { color: 0x8b9096, metalness: 0, roughness: 0.94 },

  // Vidraria borossilicato com brilho especular cristalino e reflexo ambiental
  vidro: {
    color: 0xe6f4ff,
    emissive: 0x7cb0e0,
    emissiveIntensity: 0.07,
    metalness: 0.05,
    roughness: 0.04,
    fisico: true,
    ior: 1.47,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    reflectivity: 1.0,
    envMapIntensity: 1.6,
    transparent: true,
    opacity: 0.31,
    depthWrite: false,
    side: THREE.DoubleSide,
  },
  vidroAmbar: {
    color: 0xb8560b,
    emissive: 0x6e3106,
    emissiveIntensity: 0.08,
    metalness: 0.05,
    roughness: 0.05,
    fisico: true,
    ior: 1.48,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    envMapIntensity: 1.45,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
    side: THREE.DoubleSide,
  },
  vidroFosco: {
    color: 0xdbe6ef,
    metalness: 0,
    roughness: 0.48,
    fisico: true,
    clearcoat: 0.25,
    transparent: true,
    opacity: 0.6,
    depthWrite: false,
    side: THREE.DoubleSide,
  },
  liquido: {
    color: 0xd9c27a,
    metalness: 0.02,
    roughness: 0.028,
    fisico: true,
    ior: 1.333,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    reflectivity: 1.0,
    envMapIntensity: 1.55,
    transparent: true,
    opacity: 0.84,
    side: THREE.DoubleSide,
  },
  mel: {
    color: 0xd9921e,
    metalness: 0.02,
    roughness: 0.08,
    fisico: true,
    ior: 1.49,
    clearcoat: 1.0,
    envMapIntensity: 1.35,
    transparent: true,
    opacity: 0.88,
  },

  // Madeiras, arquitetura e terreno com texturas procedurais
  madeira: { color: 0xffffff, metalness: 0, roughness: 0.68, mapa: 'madeira' },
  madeiraClara: { color: 0xffffff, metalness: 0, roughness: 0.62, mapa: 'madeiraClara' },
  casca: { color: 0x785839, metalness: 0, roughness: 0.95, mapa: 'cascaRugosa' },
  cascaLisa: { color: 0x937866, roughness: .94, mapa: 'cascaLisa' },
  piso: { color: 0x9aa3aa, metalness: 0.05, roughness: 0.86 },
  pisoLab: { color: 0xffffff, metalness: 0.04, roughness: 0.36, fisico: true, clearcoat: 0.35, clearcoatRoughness: 0.28, mapa: 'pisoLab', envMapIntensity: 0.9 },
  parede: { color: 0xedf1f4, metalness: 0, roughness: 0.9 },
  bancada: { color: 0xffffff, metalness: 0.08, roughness: 0.28, fisico: true, clearcoat: 0.55, clearcoatRoughness: 0.22, mapa: 'bancadaEpoxi', envMapIntensity: 1.1 },
  solo: { color: 0x725036, roughness: 1, mapa: 'soloCampo' },
  soloLeira: { color: 0x725036, roughness: 1, mapa: 'soloCampo', vertexColors: true },
  grama: { color: 0xf1efda, roughness: 0.96, mapa: 'gramaCampo' },
  gramaVinicola: { color:0xffffff, roughness:.96, mapa:'gramaCampo' },
  saibroVinicola: { color:0xffffff, roughness:1, mapa:'saibroCampo' },
  madeiraCerca: { color:0xffffff, roughness:.89, mapa:'madeiraCerca' },
  madeiraPoste: { color:0xffffff, roughness:.95, mapa:'madeiraPoste' },
  madeiraTopoRural: { color:0xffffff, roughness:.94, mapa:'madeiraTopoRural' },
  folhagemPaisagem: { color:0xa4b981, roughness:.93, mapa:'copaCampo' },
  pedraVinicola: { color:0xffffff, roughness:.88, mapa:'pedraVinicola' },
  passeioVinicola: { color:0xffffff, roughness:.91, mapa:'passeioVinicola' },
  rebocoVinicola: { color:0xffffff, roughness:.94, mapa:'rebocoVinicola' },

  // Salão de produção, adega e estúdio (src/estacoes/salao_producao.js)
  pisoSalao: { color: 0xffffff, metalness: 0, roughness: 0.5, envMapIntensity: 0.75 },
  paredeSalao: { color: 0x9c8a72, metalness: 0, roughness: 0.93, envMapIntensity: 0.7 },
  azulejoSalao: { color: 0x1f3b30, metalness: 0, roughness: 0.16, envMapIntensity: 1.2 },
  pedraSalao: { color: 0x97897a, metalness: 0, roughness: 0.86, envMapIntensity: 0.7 },

  // Botânica e culturas agrícolas
  folhaPalmada: { color: 0x4d9040, roughness: .68, side: THREE.DoubleSide, mapa: 'folhaPalmada' },
  folhaOval: { color: 0x549444, roughness: .67, side: THREE.DoubleSide, mapa: 'folhaOval' },
  folhaLonga: { color: 0x51943b, roughness: .67, side: THREE.DoubleSide, mapa: 'folhaLonga' },
  frutaCitrica: { color: 0xe48527, roughness: .66, mapa: 'frutaCitrica' },
  frutaMaca: { color: 0xc83832, roughness: .43, mapa: 'frutaMaca' },
  cascaJabuticaba:{color:0x402141,roughness:.33,mapa:'frutaJabuticaba'},
  cascaAmora:{color:0x47213a,roughness:.47,mapa:'frutaAmora'},
  cascaAcerola:{color:0xcb382a,roughness:.38,mapa:'frutaAcerola'},
  cascaPepino:{color:0x527539,roughness:.53,mapa:'frutaPepino'},
  frutaFresca: { color: 0xb02e38, roughness: .39, mapa: 'frutaFresca' },
  folha: { color: 0x3a8734, metalness: 0, roughness: 0.7, side: THREE.DoubleSide },
  folhaJovem: { color: 0x67b642, metalness: 0, roughness: 0.62, side: THREE.DoubleSide },
  folhaSeca: { color: 0xa68d54, metalness: 0, roughness: 0.92, side: THREE.DoubleSide },
  colmo: { color: 0x96ae46, metalness: 0, roughness: 0.56, mapa:'colmoFibra' },
  sarmento: { color: 0x7a8c46, metalness: 0, roughness: 0.7, mapa:'colmoFibra' },
  ceraCana: { color: 0xdfe3cf, metalness: 0, roughness: 0.72 },
  palha: { color: 0xd9bf72, metalness: 0, roughness: 0.86, mapa:'palhaFibra' },
  uvaTinta: { color: 0x3b184a, metalness: 0.02, roughness: 0.49, fisico: true, clearcoat: 0.20, mapa: 'frutaUva' },
  uvaBranca: { color: 0xb8c85e, metalness: 0.02, roughness: 0.42, fisico: true, clearcoat: 0.22, mapa: 'frutaUva' },
  podridao: { color: 0x7a766c, metalness: 0, roughness: 0.98 },
  flor: { color: 0xf4df4e, metalness: 0, roughness: 0.66, side: THREE.DoubleSide },
  zimbro: { color: 0x283254, metalness: 0.04, roughness: 0.46, fisico: true, clearcoat: 0.25 },

  // Reagentes sólidos, espumas, gases e emissivos
  poBranco: { color: 0xf6f7fa, metalness: 0, roughness: 0.94 },
  cristal: { color: 0xf2f8ff, metalness: 0.04, roughness: 0.08, fisico: true, ior: 1.55, clearcoat: 1.0, clearcoatRoughness: 0.05, envMapIntensity: 1.65 },
  carvao: { color: 0x1c1f24, metalness: 0.05, roughness: 0.94 },
  levedura: { color: 0xdcc696, metalness: 0, roughness: 0.88 },
  espuma: { color: 0xf8f5ec, metalness: 0, roughness: 0.72, transparent: true, opacity: 0.92 },
  painel: { color: 0x101418, metalness: 0.22, roughness: 0.34 },
  led: { color: 0x22dd66, emissive: 0x22dd66, emissiveIntensity: 1.4 },
  ledOff: { color: 0x224433, roughness: 0.45 },
  brasa: { color: 0xff5a1f, emissive: 0xff4500, emissiveIntensity: 1.8, roughness: 0.38 },
  vapor: { color: 0xffffff, transparent: true, opacity: 0.36, depthWrite: false },
  co2: { color: 0xeaf7ff, transparent: true, opacity: 0.72, depthWrite: false, fisico: true, clearcoat: 1.0, roughness: 0.05 },
  corte: { color: 0xff7a3d, metalness: 0, roughness: 0.6 },
  papel: { color: 0xf5f2ea, metalness: 0, roughness: 0.94 },
};

export const TEMAS = {
  realista: { nome: 'Realista', fundo: 0xbfd3e0, neblina: [0xbfd3e0, 40, 120] },
  ilustrado: { nome: 'Ilustrado (toon)', fundo: 0xf3e9d2, neblina: [0xf3e9d2, 45, 130] },
  blueprint: { nome: 'Blueprint', fundo: 0x0d3b66, neblina: null },
  giz: { nome: 'Lousa', fundo: 0x24382c, neblina: null },
};

let gradTex = null;
function gradiente() {
  if (gradTex) return gradTex;
  const c = new Uint8Array([70, 140, 210, 255]);
  gradTex = new THREE.DataTexture(c, 4, 1, THREE.RedFormat);
  gradTex.minFilter = gradTex.magFilter = THREE.NearestFilter;
  gradTex.needsUpdate = true;
  return gradTex;
}

const COR_DA_TEXTURA = { cobreMartelado: 0xcf6d34, inoxEscovado: 0xd3dbe3, tijolo: 0xa8583c, madeira: 0x8a5a34, madeiraClara: 0xc9a374, azulejoLab: 0xdde5ec, pisoLab: 0xc6cfd6, bancada: 0x2a3640 };
const cache = new Map();
let TEMA = 'realista';
export const temaAtual = () => TEMA;
export const definirTema = (t) => { TEMA = TEMAS[t] ? t : 'realista'; return TEMA; };

export function material(chave, tema = TEMA, cor = null) {
  const texturaSimples=terrenoLeve && TEXTURAS_MACRO.has(BASE[chave]?.mapa);
  const id = `${tema}|${chave}|${cor ?? ''}` + (acabamentoLeve ? ":leve" : "") + (texturaSimples ? ":terreno" : "") + (terrenoLeve ? ":simples" : vernizCompleto ? ":verniz" : "");
  if (cache.has(id)) return cache.get(id);
  const b = { ...(BASE[chave] || BASE.plastico) };
  const usarFisico = !!b.fisico && (!acabamentoLeve || !!b.transmission) && (vernizCompleto || !terrenoLeve && VERNIZ_VISIVEL.has(chave));
  if(!usarFisico && b.fisico) {
    for(const k of ['clearcoat','clearcoatRoughness','ior','reflectivity']) delete b[k];
  }
  const mapaChave = b.mapa;
  delete b.fisico;
  delete b.mapa;
  if (cor != null) b.color = cor;
  // Plástico branco puro estoura na luz do estúdio e some com o volume; um tom abaixo devolve as sombras.
  if (tema === 'realista' && chave === 'plastico' && !acabamentoLeve) b.color = new THREE.Color(b.color).multiplyScalar(.8);
  // Sem a textura, estes materiais ficariam brancos no tema ilustrado.
  else if (tema !== 'realista' && b.color === 0xffffff && COR_DA_TEXTURA[chave]) b.color = COR_DA_TEXTURA[chave];
  if(tema==='realista' && /^(folhaPalmada|folhaOval|folhaLonga|folhaJovem|folha)$/.test(chave)) {
    // Small transmitted-light floor for the back of very thin leaves.
    b.emissive=new THREE.Color(b.color===0xffffff ? BASE[chave].color : b.color);
    b.emissiveIntensity=.16;
  }
  if (tema === 'realista' && mapaChave) {
    const map = mapaChave === 'azulejoLab' ? texAzulejoLab()
      : mapaChave === 'pisoLab' ? texPisoLab()
      : mapaChave === 'bancadaEpoxi' ? texBancadaEpoxi()
      : mapaChave === 'madeira' ? texMadeira(false)
      : mapaChave === 'madeiraClara' ? texMadeira(true)
      : mapaChave === 'cobreMartelado' ? texCobreMartelado()
      : mapaChave === 'tijolo' ? texTijolo()
      : mapaChave === 'inoxEscovado' ? texInoxEscovado()
      : mapaChave.endsWith('Vinicola') ? texVinicola(mapaChave) : (texturaCampo(mapaChave) ?? texturaBotanica(mapaChave, texCanvas));
    if (map) b.map = map;
  }
  // Garante DoubleSide em todos os sólidos/cascas/tornos para NENHUMA peça ficar transparente dependendo do ângulo!
  if (b.side == null) b.side = THREE.DoubleSide;
  // Vidro dos dois lados sai em dois desenhos. Na qualidade baixa, um só: a vidraria do laboratório cai pela metade.
  if (terrenoLeve && b.transparent) b.forceSinglePass = true;
  let m;
  if (tema === 'ilustrado') {
    m = new THREE.MeshToonMaterial({
      color: b.color,
      gradientMap: gradiente(),
      vertexColors: !!b.vertexColors,
      transparent: !!b.transparent,
      opacity: b.opacity ?? 1,
      depthWrite: b.depthWrite ?? true,
      emissive: b.emissive ?? 0x000000,
      side: b.side ?? THREE.FrontSide,
    });
  } else if (tema === 'blueprint' || tema === 'giz') {
    const linha = tema === 'blueprint' ? 0xbfe3ff : 0xf2f2e6;
    const liquido = chave === 'liquido' || chave === 'mel' || chave === 'vapor' || chave === 'co2' || chave === 'espuma';
    const vidro = chave === 'vidro' || chave === 'vidroAmbar' || chave === 'vidroFosco';
    m = new THREE.MeshBasicMaterial({
      color: liquido ? (tema === 'blueprint' ? 0x58c4ff : 0xffe28a) : chave === 'led' || chave === 'brasa' ? 0xffffff : linha,
      wireframe: !liquido && !vidro && !['led', 'papel', 'brasa'].includes(chave),
      transparent: true,
      opacity: liquido ? 0.55 : vidro ? 0.25 : 0.78,
      depthWrite: !liquido && !vidro,
      side: b.side ?? THREE.FrontSide,
    });
  } else if (usarFisico) {
    m = new THREE.MeshPhysicalMaterial(b);
  } else {
    m = new THREE.MeshStandardMaterial(b);
  }
  if(tema==='realista' && !acabamentoLeve && !texturaSimples) variarMapaCampo(m,mapaChave);
  // No campus, com a qualidade baixa, cada ponto da tela conta: lá o relevo fica só em líquidos, cobre e tijolo.
  if(tema==='realista') {
    const leve=acabamentoLeve && terrenoLeve && !/^(liquido|mel|cobre|tijolo|tecido)/.test(chave);
    if(!leve || ehFolhagem(chave)) acabar(m,chave,leve);
  }
  m.userData.chave = chave;
  cache.set(id, m);
  return m;
}

/** cria malha com papel semântico e ordenação correta de transparência (líquidos antes do vidro) */
export function malha(geo, chave, cor = null, tema = TEMA) {
  const m = new THREE.Mesh(refinarGeometria(geo, chave), material(chave, tema, cor));
  m.userData.matKey = chave;
  if (cor != null) m.userData.cor = cor;
  const transparente = BASE[chave]?.transparent;
  m.castShadow = !transparente;
  m.receiveShadow = true;
  if (chave === 'liquido' || chave === 'mel') m.renderOrder = 1;
  else if (chave === 'vidro' || chave === 'vidroAmbar' || chave === 'vidroFosco') m.renderOrder = 2;
  else if (chave === 'vapor' || chave === 'co2' || chave === 'espuma') m.renderOrder = 3;
  return m;
}

/** reaplica tema em toda a cena (não toca no estado do processo) */
const CORES_LAB_ESCURAS = {
  parede: 0x263844,
  azulejoLab: 0x526978,
  pisoLab: 0x61727c,
  bancada: 0x566571,
  madeiraClara: 0x64727b,
};

export function aplicarTema(raiz, tema, labEscuro = false) {
  raiz.traverse((o) => {
    if (o.userData.soPintado) o.visible = tema === 'realista' || tema === 'ilustrado';
    if (o.userData.papel) {
      o.userData.matProprio ??= o.material;
      o.material = tema === 'realista' ? o.userData.matProprio : material(o.userData.papel, tema);
    }
    if (o.isMesh && o.userData.matKey) {
      const corte = o.userData.cutaway;
      const chave = o.userData.matKey;
      const cor = labEscuro ? CORES_LAB_ESCURAS[chave] ?? o.userData.cor : o.userData.cor;
      const novo = material(chave, tema, cor ?? null);
      o.material = novo;
      o.userData.matOriginal = novo;
      if (corte) aplicarCorteMesh(o, true);
    }
  });
}

// ---- cortes e transparências: carcaças marcadas com userData.casca = true ----
export function aplicarCorteMesh(o, ligado) {
  o.userData.cutaway = ligado;
  if (!o.userData.matOriginal) o.userData.matOriginal = o.material;
  if (ligado) {
    const m = o.userData.matOriginal.clone();
    m.transparent = true; m.opacity = 0.16; m.depthWrite = false;
    o.material = m;
  } else o.material = o.userData.matOriginal;
}
export function aplicarCorte(raiz, ligado) {
  raiz.traverse((o) => { if (o.isMesh && o.userData.casca) aplicarCorteMesh(o, ligado); });
}

// ---- conjuntos de luzes substituíveis ----
export const LUZES = {
  estudio: { nome: 'Estúdio' },
  sol: { nome: 'Sol da manhã' },
  noite: { nome: 'Noite / turno' },
};
export function montarLuzes(cena, nome = 'estudio', sombras = true) {
  const g = new THREE.Group(); g.name = 'luzes';
  if (nome === 'laboratorio') {
    g.add(new THREE.HemisphereLight(0xc7deec, 0x303d46, 0.74));
    const frente = new THREE.DirectionalLight(0xfff2dc, 1.48);
    frente.position.set(2, 8, 5);
    frente.castShadow = sombras;
    if (sombras) ajustarSombra(frente);
    g.add(frente);
    const lateral = new THREE.DirectionalLight(0x9bc3ed, 0.57);
    lateral.position.set(-7, 5, -5);
    g.add(lateral);
  } else if (nome === 'noite') {
    g.add(new THREE.HemisphereLight(0x6389c2, 0x161822, 0.72));
    const s = new THREE.SpotLight(0xfff0d0, 145, 42, Math.PI / 3.4, 0.45); s.position.set(4, 10, 6); s.castShadow = sombras; g.add(s, s.target);
    const r = new THREE.DirectionalLight(0x8bb0e8, 0.55); r.position.set(-8, 6, -6); g.add(r);
  } else if (nome === 'vinicola') {
    const ambiente = new THREE.HemisphereLight(0xfff1db,0x84806c,1.32);
    ambiente.name = 'Luz ambiente da vinícola';
    g.add(ambiente);
    const sol = new THREE.DirectionalLight(0xffe1af,2.25);
    sol.name = 'Sol da vinícola';
    sol.position.set(-37,35,-48);
    sol.target.position.set(0,0,8);
    sol.castShadow = sombras;
    if (sombras) {
      ajustarSombra(sol);
      const cam = sol.shadow.camera;
      Object.assign(cam,{left:-39,right:39,top:38,bottom:-38,far:185});
      cam.updateProjectionMatrix();
      sol.shadow.normalBias = .035;
      sol.shadow.radius = 2;
      sol.shadow.autoUpdate = false;
      sol.shadow.needsUpdate = true;
    }
    g.add(sol,sol.target);
  } else if (nome === 'campo') {
    // Fim de tarde: sol baixo e quente, céu devolvendo azul, sombras compridas.
    g.add(new THREE.HemisphereLight(0xcfe0f4, 0x7a6a3f, 1.05));
    const d = new THREE.DirectionalLight(0xffd694, 3); d.position.set(-13, 9.5, 7); d.castShadow = sombras; ajustarSombra(d);
    Object.assign(d.shadow.camera, { left: -15, right: 15, top: 11, bottom: -11 }); d.shadow.camera.updateProjectionMatrix(); g.add(d);
    const r = new THREE.DirectionalLight(0xbcd4ff, 0.5); r.position.set(9, 6, -8); g.add(r);
  } else if (nome === 'sol') {
    g.add(new THREE.HemisphereLight(0xd8eeff, 0x6f5d42, 0.95));
    const d = new THREE.DirectionalLight(0xffe6bd, 2.35); d.position.set(-12, 16, 8); d.castShadow = sombras; ajustarSombra(d); g.add(d);
    const r = new THREE.DirectionalLight(0xa8c8ff, 0.55); r.position.set(10, 5, -8); g.add(r);
  } else {
    // Chave quente alta (com sombra), preenchimento frio do lado da janela e contraluz que solta a peça do fundo.
    g.add(new THREE.HemisphereLight(0xfff3dd, 0x4b4038, 0.62));
    const d = new THREE.DirectionalLight(0xffecc9, 2.6); d.position.set(-7.5, 11, 5); d.castShadow = sombras; ajustarSombra(d); g.add(d);
    const f = new THREE.DirectionalLight(0xc9d8ee, 0.7); f.position.set(9, 5, 7); g.add(f);
    const rim = new THREE.DirectionalLight(0xffdca6, 0.95); rim.position.set(-3, 7, -10); g.add(rim);
  }
  for (const luz of g.children) if (luz.isLight) luz.layers.enable(1);
  const velho = cena.getObjectByName('luzes');
  if (velho) {
    velho.traverse(obj=>obj.shadow?.dispose());
    cena.remove(velho);
  }
  cena.add(g);
  return g;
}

/** Gera mapa de ambiente procedural (PMREM) com softboxes de laboratório para reflexos realistas em vidro, inox e líquidos. */
export function gerarAmbienteReflexo(renderer, nome = 'estudio') {
  if (!renderer) return null;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envCena = new THREE.Scene();

  const noite = nome === 'noite', sol = nome === 'sol' || nome === 'vinicola';
  // Degradê vertical: chão escuro, faixa do horizonte e teto claro. Sem contraste no entorno, o inox vira plástico cinza.
  const cupula = new THREE.SphereGeometry(14, 32, 24), cores = [], cor = new THREE.Color(), pos = cupula.attributes.position;
  const paleta = (noite ? [0x05070b, 0x0d1420, 0x2a3a54, 0x141d2c] : sol ? [0x2c281f, 0x6f6656, 0xf3e6cc, 0x8fb4d8] : [0x17191c, 0x4a4743, 0xcfc6b8, 0x8b8a88]).map((c) => new THREE.Color(c));
  for (let k = 0; k < pos.count; k++) {
    const y = pos.getY(k) / 14;
    if (y < -.12) cor.copy(paleta[0]).lerp(paleta[1], THREE.MathUtils.smoothstep(y, -1, -.12));
    else if (y < .1) cor.copy(paleta[1]).lerp(paleta[2], THREE.MathUtils.smoothstep(y, -.12, .1));
    else cor.copy(paleta[2]).lerp(paleta[3], THREE.MathUtils.smoothstep(y, .1, .8));
    cores.push(cor.r, cor.g, cor.b);
  }
  cupula.setAttribute('color', new THREE.Float32BufferAttribute(cores, 3));
  envCena.add(new THREE.Mesh(cupula, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const painel = (hex, forca, [w, h, d], [x, y, z], ry = 0) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(forca) }));
    m.position.set(x, y, z); m.rotation.y = ry; envCena.add(m);
  };
  const quente = noite ? 0xc8ddff : 0xfff0d2;
  for (const x of [-4.4, 0, 4.4]) painel(quente, noite ? 3 : 7, [2.6, .1, .8], [x, 5.2, -.8]);
  // Janela alta em quatro folhas: o caixilho aparece refletido nas curvas de inox e vidro.
  for (const y of [1.15, 3.05]) for (const z of [-1.25, 1.25]) painel(sol ? 0xffe2b0 : 0xf4f1e8, noite ? .8 : 5.2, [.1, 1.7, 2.2], [8, y, z]);
  painel(noite ? 0x86a8dc : 0xffdfae, noite ? 1.4 : 2.6, [7, 1.1, .1], [-1.5, 3, 8]);
  painel(0xbfd6f0, noite ? .8 : 1.5, [.1, 3.2, 3.4], [-8.5, 2.2, -2]);
  // Bandeiras pretas: a faixa escura ao lado da luz é o que desenha o contorno dos metais polidos.
  painel(0x08090b, 1, [.1, 4.6, .9], [7.6, 2, -3.4]); painel(0x08090b, 1, [2.2, 3.6, .1], [5, 1.6, 7.4]);

  const geometrias=new Set(),materiais=new Set();
  envCena.traverse(o=>{if(o.isMesh){geometrias.add(o.geometry);materiais.add(o.material);}});
  let rt;
  try {rt=pmrem.fromScene(envCena,0.035);}
  finally {
    pmrem.dispose();
    for(const g of geometrias)g.dispose();
    for(const m of materiais)m.dispose();
  }
  return rt;
}

function ajustarSombra(d) {
  d.shadow.mapSize.set(2048, 2048);
  const c = d.shadow.camera; c.left = -12; c.right = 12; c.top = 12; c.bottom = -12; c.near = 1; c.far = 45;
  d.shadow.bias = -0.0003;
  d.shadow.normalBias = 0.015;
}
