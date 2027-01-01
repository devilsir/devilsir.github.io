import {timeAt,calendarDuration} from '../sim/calendar.js';
// Mundo 3D: instalação atual (escritório ou datacenter) refletindo o estado da simulação.
// Tudo que não se mexe é fundido em um lote por instalação; só o que anima fica em malhas próprias.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { BUILD, P, dados, tinta, luz as lum } from './models3d.js';
import { Lote } from './lote.js';
import { recursos, ambiente, modoLeve, U, CAMADA } from './materiais.js';
import { montarCenario, assarLuz, letreiro, carro } from './cenario.js';
import { pessoa, animar, guardaChuva, agente, animarAgente } from './pessoas.js';
import { criarPos, criarReflexo } from './pos.js';
import { MODULES } from '../data/hardware.js';
import { fenceRotation, fencePlan, fenceLocalPlan, isFence } from '../data/fence-shapes.js';
import { ROLES, AGENT_ROLES, DEPTS } from '../data/people.js';
import { layout, dims, fits, center } from '../sim/infra.js';
import { ST, departmentActivity } from '../sim/work.js';
import { stationRoster } from '../sim/stations.js';
import { incoming, mailbox } from '../sim/deliveries.js';
import { createDeliveryProps, updateDeliveryProps } from './delivery-scene.js';
import { deliveryFrame, deliveryDelta } from './delivery-sequence.js';
import { monitorTask, monitorDepartment } from './workflow-screen.js';
import {desktopGroup,desktopFrame,desktopAnimationRate} from './desktop-screen.js';
import { meetingAccess,routeClear } from './seat-access.js';
import { createGlobe } from './globe.js';
import { Nav } from './nav.js';
import { createStreetLife,tickStreetLife } from './street-life.js';
import { corpo, subsolo, elevador, laje, ALT } from './blocos.js';
import { andares, niveisVisiveis, desloca, nivelDe, nomeNivel } from '../sim/niveis.js';
import { materialAgua, criarClima, caminhao, NIVEL } from './paisagem.js';
import { dayLight, weatherAt } from '../sim/daylight.js';
import { createSkyCycle } from './daylight-scene.js';
import { nivel as nivelAgua } from '../sim/agua.js';
import { on, emit, envelope } from '../sim/core.js';

// px densidade de pixels · sombra 1 = só o cenário (calculada uma vez), 2 = dinâmica · bloom = escala do brilho
// ao = amostras de oclusão · ref = escala do reflexo planar · fx = partículas
export const QUALITY = {
  baixo: { px: .74, sombra: 1, res: 1024, bloom: 0, ao: 0, ref: 0, fx: .4 }, medio: { px: 1, sombra: 1, res: 2048, bloom: .5, msaa: 2, ao: 0, ref: 0, fx: .75 },
  alto: { px: 1.5, sombra: 2, res: 2048, bloom: 1, msaa: 4, ao: 10, ref: .5, fx: 1 }, ultra: { px: 2, sombra: 2, res: 4096, bloom: 1, msaa: 4, ao: 18, ref: 1, fx: 1.4 },
};
const CEU = 0x141c30, V = (x, y, z) => new THREE.Vector3(x, y, z), EIXO_Y = V(0, 1, 0);

export function createWorld(el, getS, opts) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12; renderer.shadowMap.type = THREE.PCFShadowMap; el.appendChild(renderer.domElement);
  const R = recursos(/alto|ultra/.test(opts.quality) ? 512 : 256, Math.min(opts.quality === 'baixo' ? 2 : 8, renderer.capabilities.getMaxAnisotropy()));
  const scene = new THREE.Scene(); scene.background = new THREE.Color(CEU); scene.fog = new THREE.Fog(CEU, 40, 90); const envs = {}; scene.environmentIntensity = .4;
  const skyCycle = createSkyCycle(); scene.add(skyCycle.mesh,skyCycle.bolt);
  const camera = new THREE.PerspectiveCamera(32, 1, .5, 420); camera.position.set(18, 20, 18);
  const ctl = new OrbitControls(camera, renderer.domElement); ctl.enableDamping = true; ctl.maxPolarAngle = 1.25; ctl.minPolarAngle = .35; ctl.minDistance = 4; ctl.maxDistance = 70; ctl.screenSpacePanning = false;
  ctl.mouseButtons = { LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN };
  const hemi = new THREE.HemisphereLight(0xb4c8f5, 0x4a3a2c, .5), sun = new THREE.DirectionalLight(0xffcf9e, 4.6); sun.shadow.bias = -.0005; sun.shadow.normalBias = .02; scene.add(hemi, sun, sun.target);
  let pos = null, reflexo = null, Q = QUALITY[opts.quality] || QUALITY.medio;
  function setQuality(q) {
    Q = QUALITY[q] || Q; renderer.setPixelRatio(Math.min(devicePixelRatio, Q.px)); renderer.shadowMap.enabled = sun.castShadow = true; renderer.shadowMap.autoUpdate = Q.sombra > 1; if (sun.shadow.mapSize.x !== Q.res) { sun.shadow.mapSize.set(Q.res, Q.res); sun.shadow.map?.dispose(); sun.shadow.map = null; } sun.shadow.radius = Q.res > 1024 ? 2.4 : 1.3; renderer.shadowMap.needsUpdate = true;
    modoLeve(!Q.bloom); pos?.dispose(); reflexo?.dispose(); renderer.setSize(el.clientWidth, el.clientHeight, false); pos = criarPos(renderer, scene, camera, Q); reflexo = Q.ref ? criarReflexo(renderer, scene) : null; U.uRef.value = Q.ref ? 1 : 0; sombrear(); resize();
  }
  /** Com sombra estática, só o cenário projeta; pessoas usam a mancha de contato */
  function sombrear() { for (const w of [...walkers.values(), ...crowd, ...(cen?.peds || []), ...(cen?.quietos || [])]) w.g.traverse(o => { if (o.isMesh && !o.material.transparent) o.castShadow = Q.sombra > 1; }); if (helices) helices.castShadow = false; renderer.shadowMap.needsUpdate = true; }
  function resize() { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (Math.abs(desl) > .5) camera.setViewOffset(w, h, -desl, 0, w, h); const px = renderer.getPixelRatio(); pos?.tamanho(w, h, px); reflexo?.tamanho(w * px * Q.ref, h * px * Q.ref); globe.resize(w, h); }
  const globe = createGlobe(renderer, getS);
  addEventListener('resize', resize);

  // ---------- estado da cena
  let nivel = 0, bloco = null, blocoCh = '', siteId = null, root = null, cen = null, cenCh = '', placa = null, W = 0, H = 0, modG = new Map(), leds = null, ledInfo = [], helices = null, ventos = [], links = [], tubos = {}, packets = null, mist = null, smoke = null, holos = [], brilhos = null, brilhoInfo = [], spins = [], tanques = [], gates = [], mapa = null, overlay = 'normal', walkers = new Map(), crowd = [], crowdCh = '', manchas = null, nav = null, nPosto = 1, ghost = null, build = null, labels = [], pickables = [], obra = null, assentos = { desk: [], rest: [], meet: [] };
  const deliveryQueue = new Map(); let deliveryLabel = null;
  const labelsEl = document.getElementById('labels'), ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  const lbl = (txt, cls) => { const d = document.createElement('div'); d.className = 'lbl ' + (cls || ''); d.textContent = txt; labelsEl.appendChild(d); return d; };
  const cell2w = (x, y) => V(x - W / 2, 0, y - H / 2), hash = s => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const soltar = o => { o.traverse(q => { if (q.geometry && !q.geometry.userData.keep) q.geometry.dispose(); if (q.isSkinnedMesh) q.skeleton.dispose(); if (q.isInstancedMesh) q.dispose(); if (q.material?.userData.solto) { q.material.map?.dispose(); q.material.dispose(); } }); };
  const solto = m => { m.userData.solto = 1; return m; };

  function clear() { if (root) { scene.remove(root); soltar(root); } labelsEl.innerHTML = ''; labels = []; deliveryLabel = null; alertEls = []; walkers.clear(); crowd = []; crowdCh = ''; ghost = null; }
  let nivelAnt = 0; /** Módulos do nível em vista; o pátio aparece junto com o térreo */
  const emVista = st => st.mods.filter(m => m.f==='r' ? ['r','f','p'].includes(nivel) : m.f==='p' ? [0,'f','p'].includes(nivel) : nivelDe(m)===nivel);
  function rebuild() {
    const S = getS(), st = S.sites.find(s => s.id === siteId) || S.sites[0]; if (!st) return; if (nivel !== 'f' && !niveisVisiveis(st).includes(nivel)) nivel = 0; const mudou = nivelAnt !== nivel; nivelAnt = nivel; const antes = new Map(st.id === siteId && !mudou ? [...walkers].map(([id, w]) => [id, w.g.position.clone()]) : []);
    const havia = st.id === siteId && !mudou && modG.size ? new Set(modG.keys()) : null; clear(); siteId = st.id; W = st.w; H = st.h; root = new THREE.Group(); scene.add(root); modG = new Map(); ledInfo = []; ventos = []; links = []; holos = []; brilhoInfo = []; spins = []; tanques = []; gates = []; pickables = []; obra = null; assentos = { desk: [], rest: [], meet: [] };
    const dc = st.type === 'datacenter'; scene.environment = envs[st.type] ||= ambiente(renderer, dc); hemi.intensity = dc ? .7 : .5; sun.color.set(dc ? 0xffeedd : 0xffcf9e); sun.intensity = dc ? 3.6 : 4.6;
    // cenário: refeito apenas quando muda o terreno, a região ou a marca
    const ch = [st.id, W, H, st.type, st.porte, st.patio || 0, st.agua?.fonte, st.region, S.company.color,S.company.logo, S.company.name].join('|');
    if (ch !== cenCh) { if (cen) { if(cen.caminhao?.activeIds?.length)deliveryQueue.set(st.id,[...(deliveryQueue.get(st.id)||[]),...cen.caminhao.activeIds]); scene.remove(cen.raiz); soltar(cen.raiz); } cen = montarCenario(R, S, st); placa = letreiro(S.company.name, S.company.color, dc,S.company.logo); solto(placa.material); cen.lados[0].add(placa); placa.position.x = -W * .02; placa.position.z = -H / 2 + (dc ? .13 : .08); scene.add(cen.raiz); povoar(st); manancial(S, st); cen.delivery = createDeliveryProps(st, cen, S.company.color); cenCh = ch; ctl.maxDistance = Math.max(70, Math.max(W+(st.patio||0),H)*3.2); }
    montarBloco(S, st); U.uRoof.value = nivel==='r' ? 1 : 0; if (nivel !== -1 && cen.delivery) { pickables.push(cen.delivery.g); deliveryLabel = lbl('Entregas', 'sign'); } if (nivel==='r' && bloco?.piso) { bloco.piso.userData.pick={kind:'floor'}; pickables.push(bloco.piso); } else if(nivel!== 'f' && nivel!=='p') { pickables.push(cen.piso); cen.piso.userData.pick = { kind: 'floor' }; } U.uPiso.value.set(-W / 2, -H / 2, 1 / W, 1 / H);
    const alc = Math.max(W, H) * .5 + 7; const fs = Math.max(1, W / 24); sun.position.set((W * .55 + 10), 16 * fs, H * .1 + 2.5); Object.assign(sun.shadow.camera, { left: -alc, right: alc, top: alc * .8, bottom: -alc * .8, near: 1, far: 70 * fs }); sun.shadow.camera.updateProjectionMatrix();
    if (st.building) { const k = new Lote(); andaimes(k); obra = new THREE.Group(); k.malhas(R, obra); root.add(obra); labels.push({ el: lbl('Em obra', 'alert'), pos: V(0, 4, 0) }); }
    // módulos: um lote para os prontos, outro (holográfico) para os que aguardam entrega
    const lote = new Lote(), espera = new Lote(), caixas = [], luzes = [...cen.luzes], L = layout(S, st);
    nPosto = 1; const ext = (nivel === 0 || nivel==='p' || nivel==='f') && st.patio ? st.patio + 1 : 0; nav = new Nav(W + ext, H, ext / 2); if (ext) { const zd = H * .175; for (const [z0, z1] of [[-H / 2, zd - .6], [zd + .6, H / 2]]) nav.caixa(W / 2 + .2, (z0 + z1) / 2, .18, (z1 - z0) / 2); } for (const m of emVista(st)) {
      const ini = [lote.buf.op.i.length, lote.buf.vd.i.length, lote.buf.tl.p.length / 3], [w, h] = dims(m.t, m.r), c = cell2w(m.x + desloca(st, m.f) + w / 2, m.y + h / 2), ry = -m.r * Math.PI / 2, k = m.wait > 0 ? espera : lote, d = dados(m.id), M = MODULES[m.t]; if(isFence(m.t))d.fencePaths=fenceLocalPlan(m,st.mods);if(m.f==='r')c.y=(nivel==='r'?0:ALT*((st.up||0)+1))+.037; k.reset(); k.em(c.x, c.y, c.z, ry, 0, 0, k => (BUILD[m.t] || (k => k.caixa(.8, .8, .8, P.cinza)))(k, d));
      const g = new THREE.Group(); g.position.copy(c); g.rotation.y = ry; g.updateMatrixWorld(true); g.userData = { pick: { kind: 'mod', id: m.id }, mod: m, d, topo: k.max.y }; root.add(g); modG.set(m.id, g); pickables.push(g); const t = k.max.clone().sub(k.min), alvo = new THREE.Mesh(new THREE.BoxGeometry(Math.max(.2, t.x), Math.max(.2, t.y), Math.max(.2, t.z)), INVIS); alvo.position.copy(k.min).add(k.max).multiplyScalar(.5).sub(c).applyAxisAngle(EIXO_Y, -ry); alvo.rotation.y = -ry; alvo.visible = false; g.add(alvo);
      if (m.wait > 0) { labels.push({ el: lbl('', ''), pos: c.clone().setY(k.max.y + .35), mod: m }); continue; }
      const postos = postosDe(lote.buf.tl, ini[2], d.assentos.map(a => V(a[0], 0, a[1]).applyMatrix4(g.matrixWorld)),desktopGroup(hash(m.id)));
      nav.rasterizar(lote.buf.op, ini[0]); nav.rasterizar(lote.buf.vd, ini[1]);
      if(d.fence&&(m.f!=='r'||nivel==='r'))nav.barreira(c.x,c.z,m.r,m.t,fencePlan(m,st.mods));
      if(d.gate){
        nav.catraca(c.x,c.z,m.r);
        const leaves=[],glass=new THREE.MeshStandardMaterial({color:0x78cce8,transparent:true,opacity:.55,metalness:.18,roughness:.22,depthWrite:false});
        for(const side of [-1,1]){
          const leaf=new THREE.Mesh(CUBO,glass);
          leaf.position.set(side*.165,.46,0);leaf.scale.set(.31,.44,.035);g.add(leaf);leaves.push({leaf,side});
        }
        gates.push({g,leaves,open:0});
      }
      const loc = (x, y, z) => V(x, y, z).applyMatrix4(g.matrixWorld); if (!['arte', 'solar', 'subest', 'sofa', 'reuniao'].includes(m.t)) caixas.push([k.min.x, k.min.z, k.max.x, k.max.z]);
      for (const [x, z, r, cor, f] of d.luzes) { const p = loc(x, 0, z); luzes.push([p.x, p.z, r, cor, f]); }
      d.slots.forEach((s, i) => ledInfo.push({ m, s, i, M: g.matrixWorld })); for (const [x, y, z, r, vert] of d.ventos) ventos.push({ m, a: Math.random() * 6, r, M: new THREE.Matrix4().multiplyMatrices(g.matrixWorld, new THREE.Matrix4().makeRotationX(vert ? 0 : -Math.PI / 2).setPosition(x, y, z)) });
      for (const b of d.brilhos || (d.brilho ? [d.brilho] : [])) brilhoInfo.push({ m, p: loc(...b) }); if (d.nivel) { const [x, y, z, w, h, e] = d.nivel, q = new THREE.Mesh(CUBO, TANQUE); q.position.copy(loc(x, y, z)); q.rotation.y = ry; q.scale.set(w, .01, e); q.raycast = () => {}; root.add(q); tanques.push({ q, h, y }); } if (d.holo) { const h = holograma(); h.g.position.copy(loc(...d.holo)); root.add(h.g); h.grupo = postos[0]; holos.push(h); }
      if (d.gira) { const q = new THREE.Mesh(new THREE.TorusKnotGeometry(.24, .068, 120, 14), OURO); q.position.copy(loc(...d.gira)); q.castShadow = true; q.raycast = () => {}; root.add(q); spins.push(q); }
      const tipo = M.desk || M.lab || M.data || M.noc || M.secmon ? 'desk' : M.rest ? 'rest' : M.meet ? 'meet' : null; if (tipo) for (const [i, [x, z, r, q, pose]] of d.assentos.entries()) { const p = loc(x, 0, z), posto = postos[i + 1], grupo = postos[0]; assentos[tipo].push({ posto, grupo, p, ry: ry + r, h: q, pose, m, g, pr: M.desk ? 0 : 1 }); if (M.holo) assentos.meet.push({ posto, grupo, p, ry: ry + r, h: q, pose, m, g }); }
    }
    const initPosto=U.tPosto.value.image.data;initPosto.fill(0);for(let i=1;i<Math.min(1024,nPosto);i++)initPosto[i*4]=.20;U.tPosto.value.needsUpdate=true;
    assentos.desk.sort((a, b) => a.pr - b.pr); lote.malhas(R, root); for (const k of ['op', 'fo', 'vd']) { const g = espera.geometria(k); if (g) { const m = new THREE.Mesh(g, PROJETO); m.raycast = () => {}; root.add(m); } }
    for (const g of modG.values()) for (const c of g.children) c.raycast = THREE.Mesh.prototype.raycast;
    // frentes com LEDs (servidores, switches, visores)
    leds = new THREE.InstancedMesh(frenteLed(), R.leds, Math.max(1, ledInfo.length)); leds.count = ledInfo.length; leds.raycast = () => {}; leds.receiveShadow = true; leds.frustumCulled = false; const o = new THREE.Object3D(), al = new Float32Array(leds.instanceMatrix.count * 2);
    ledInfo.forEach((q, i) => { const [x, y, z, w, h, e, c] = q.s; o.position.set(x, y + h / 2, z); o.scale.set(w, h, e); o.updateMatrix(); leds.setMatrixAt(i, o.matrix.clone().premultiply(q.M)); al[i * 2] = CAMADA[c]; al[i * 2 + 1] = i * 7; leds.setColorAt(i, col.set(0x203040)); }); leds.geometry.setAttribute('aLed', new THREE.InstancedBufferAttribute(al, 2)); root.add(leds);
    helices = new THREE.InstancedMesh(PAS, PASMAT, Math.max(1, ventos.length)); helices.count = ventos.length; helices.raycast = () => {}; helices.frustumCulled = false; root.add(helices);
    brilhos = new THREE.InstancedMesh(PLANO, BRILHO, Math.max(1, brilhoInfo.length)); brilhos.count = brilhoInfo.length; brilhos.raycast = () => {}; brilhos.frustumCulled = false; brilhos.renderOrder = 4; brilhoInfo.forEach((b, i) => { o.position.copy(b.p); o.rotation.set(-Math.PI / 2, 0, 0); o.scale.setScalar(1.7); o.updateMatrix(); brilhos.setMatrixAt(i, o.matrix); brilhos.setColorAt(i, col.set(0)); }); root.add(brilhos);
    ligar(L); packets = new THREE.InstancedMesh(ESFERA, PACOTE, 240); packets.count = 0; packets.raycast = () => {}; packets.frustumCulled = false; root.add(packets);
    manchas = new THREE.InstancedMesh(PLANO, MANCHA, 96); manchas.count = 0; manchas.raycast = () => {}; manchas.frustumCulled = false; manchas.renderOrder = 1; root.add(manchas);
    mist = particles(0xdcebfa, 260, 1.1, .16); smoke = particles(0x6b7078, 90, .8, .3); root.add(mist.pts, smoke.pts);
    const lz = assarLuz(W, H, dc, [...caixas, ...cen.sombras], luzes, cen.longas); U.tLuz.value.dispose(); U.tLuz.value = lz.t; U.uLuz.value.set(lz.x0, lz.z0, lz.w, lz.h); pintarMapa(st);
    nav.folga();
    syncActors(); for (const [id, p] of antes) { const w = walkers.get(id); if (!w) continue; w.g.position.copy(p); if (w.kind !== 'a' && nav.custo(p.x, p.z) > 6 && ![...assentos.desk, ...assentos.rest, ...assentos.meet].some(a => a.p.distanceTo(p) < .3)) { const q = nav.perto(p.x, p.z); w.g.position.set(q[0], 0, q[1]); } } if (build) setBuild(build.t, build.move); renderer.shadowMap.needsUpdate = true;
    if (havia) for (const [id, g] of modG) if (!havia.has(id)) assentar(g);
  }
  /** Andares abaixo ou o prédio inteiro, e o subsolo; refeito só quando o nível ou a planta mudam */
  function montarBloco(S, st) {
    const ch = [st.id, nivel, st.up || 0, W, H, st.region, S.company.color, cenCh].join('|'); if (ch !== blocoCh) { blocoCh = ch; if (bloco) { scene.remove(bloco.g); soltar(bloco.g); bloco = null; }
      const floors=(st.up||0)+1;
      if(nivel==='f'||nivel==='p'){
        bloco={g:corpo(R,S,st,0,floors,true)};
        const l=letreiro(S.company.name,S.company.color,0,S.company.logo);solto(l.material);l.scale.setScalar(1.9);l.position.set(0,floors*ALT-.75,H/2+.36);bloco.g.add(l);
      } else if(nivel==='r'){
        bloco={g:corpo(R,S,st,-ALT*floors,floors,true)};
        const roof=laje(R,st);bloco.g.add(roof.g);bloco.piso=roof.piso;
      } else if(nivel>0)bloco={g:corpo(R,S,st,-ALT*nivel,nivel)};
      else if(nivel<0)bloco=subsolo(R,st,cen.bioma.chao,!cen.bioma.neve&&!cen.bioma.areia);
      if(!['f','p','r'].includes(nivel)&&andares(st).length>1){bloco||={g:new THREE.Group()};bloco.porta=elevador(R,st,S.company.color);bloco.g.add(bloco.porta);}
      if(bloco)scene.add(bloco.g);ladoAtual=-1;
    }
    cen.entrada.visible = nivel === 0; cen.rodape.visible = nivel !== -1;
    cen.fora.visible = nivel !== -1; cen.fora.position.y = nivel==='r' ? -ALT*((st.up||0)+1) : nivel > 0 ? -ALT * nivel : 0; cen.dentro.visible = !['f','p','r'].includes(nivel); cen.piso.visible = nivel!==-1&&!['f','p','r'].includes(nivel);
  }
  /** Tubulações de água (CDU → racks) e cabos de rede (switch → racks), pelo alto, em uma malha por tipo */
  function ligar(L) {
    tubos = {}; const pr = { agua: [], net: [] };
    L.links.forEach((lk, i) => {
      const a = modG.get(lk.a), b = modG.get(lk.b); if (!a || !b || a.userData.mod.wait > 0 || b.userData.mod.wait > 0) return; const agua = lk.k === 'agua', n = pr[agua ? 'agua' : 'net'].length, de = ((n % 5) - 2) * .055, y = (agua ? 2.5 : 2.78) + (n % 3) * .05, z = agua ? 0 : -.25, p0 = V(agua ? .18 : de, a.userData.topo - .02, z).applyMatrix4(a.matrixWorld).setY(a.userData.topo - .02), p3 = V(agua ? .28 : de, 0, agua ? -.42 : -.25).applyMatrix4(b.matrixWorld).setY(b.userData.topo - .06);
      const pts = [p0, V(p0.x, y, p0.z + de), V(p3.x, y, p0.z + de), V(p3.x, y, p3.z), p3].filter((p, i, l) => !i || p.distanceTo(l[i - 1]) > .02), r = .14, out = [pts[0]]; for (let j = 1; j < pts.length - 1; j++) { const A = pts[j - 1], B = pts[j], C = pts[j + 1], q = Math.min(r, A.distanceTo(B) / 2.1, B.distanceTo(C) / 2.1), u = B.clone().add(A.clone().sub(B).setLength(q)), v = B.clone().add(C.clone().sub(B).setLength(q)); for (const t of [0, .35, .65, 1]) out.push(u.clone().multiplyScalar((1 - t) ** 2).addScaledVector(B, 2 * t * (1 - t)).addScaledVector(v, t * t)); } out.push(pts.at(-1));
      const curve = new THREE.CatmullRomCurve3(out, false, 'centripetal'), len = curve.getLength(), g = new THREE.TubeGeometry(curve, Math.max(12, Math.ceil(len * 7)), agua ? .034 : .013, agua ? 8 : 5); pr[agua ? 'agua' : 'net'].push({ g, len, i: links.length }); links.push({ curve, a: lk.a, b: lk.b, agua, fase: Math.random(), id: n % 64, len });
    });
    for (const k in pr) { if (!pr[k].length) continue; const p = [], n = [], u = [], ix = []; pr[k].forEach(({ g, len }, i) => { const b = p.length / 3; p.push(...g.attributes.position.array); n.push(...g.attributes.normal.array); for (let j = 0; j < g.attributes.uv.count; j++) u.push(g.attributes.uv.getX(j) * len, i % 64); for (const q of g.index.array) ix.push(q + b); g.dispose(); });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); const m = new THREE.Mesh(g, FLUXO[k]); m.raycast = () => {}; m.castShadow = true; m.frustumCulled = false; root.add(m); tubos[k] = m; }
  }
  /** Dá a cada tela o número do assento à sua frente; painéis altos seguem o grupo do móvel; sem assento, ficam apagadas */
  function postosDe(B, ini, seats,group) {
    const g = Math.min(1023, nPosto++), ids = [g, ...seats.map(() => Math.min(1023, nPosto++))]; for (let v = ini; v < B.p.length / 3; v += 4) { let x = 0, y = 0, z = 0; for (let i = 0; i < 4; i++) { x += B.p[(v + i) * 3] / 4; y += B.p[(v + i) * 3 + 1] / 4; z += B.p[(v + i) * 3 + 2] / 4; } let id = 0, md = 1.35; if (y > 1.05) id = g; else seats.forEach((s, i) => { const dx = s.x - x, dz = s.z - z, nx = B.n[v * 3], nz = B.n[v * 3 + 2], fr = dx * nx + dz * nz, d = Math.hypot(dx, dz); if (fr > .08 && Math.abs(dx * nz - dz * nx) < .82 && d < md) { md = d; id = ids[i + 1]; } }); for (let i = 0; i < 4; i++) {B.s[(v + i) * 4] = id;B.s[(v+i)*4+1]=group;} } return ids;
  }
  const emUso = new Set(), stageByScreen = new Map();
  function animarTelas(S, dt) {
    emUso.clear(); stageByScreen.clear();
    const tasks = new Map(S.tasks.map(t => [t.id, t])), people = new Map(S.staff.map(p => [p.id, p])), agents = new Map(S.agents.map(a => [a.id, a]));
    const acender = (seat, info, priority) => {
      if (!seat) return;
      for (const id of [seat.posto, seat.grupo]) {
        if (!id) continue; emUso.add(id);
        if (info.stage && (!stageByScreen.has(id) || stageByScreen.get(id).priority < priority)) stageByScreen.set(id, { ...info, priority });
      }
    };
    for (const w of walkers.values()) {
      if (w.kind === 'a') {
        const a = agents.get(w.id); if (a?.task && a.st === 'trabalhando') acender(w.station, monitorTask(tasks.get(a.task)), 1); else if(a?.role==='suporte'&&S.products.some(p=>p.state==='ativo'))acender(w.station,monitorDepartment('suporte',true,(((timeAt(S)-S.start)/36e5)%24)/24),1);else if(a?.role==='infra'&&S.sites.some(s=>s.servers.length))acender(w.station,monitorDepartment('infra',true,(((timeAt(S)-S.start)/36e5)%24)/24),1);
      } else {
        const p = people.get(w.id);
        if (w.lugar && !w.path.length && !w.trans) { const task=monitorTask(p && !p.off && !S.strike ? tasks.get(p.task) : null), dept=p&&!p.task?departmentActivity(S,p):null;acender(w.lugar,task.stage?task:dept?monitorDepartment(p.dept,true,(((timeAt(S)-S.start)/36e5)%24)/24):task,2); }
      }
    }
    const D = U.tPosto.value.image.data;
    for (let i = 1; i < Math.min(1024, nPosto); i++) {
      const on = emUso.has(i), info = stageByScreen.get(i);
      D[i * 4] = Math.max(.20, Math.min(1, D[i * 4] + (on ? 2.5 : -.9) * dt));
      if (on&&!opts.reduce) D[i * 4 + 1] += dt*desktopAnimationRate(opts.simulationSpeed);
      if (on) { D[i * 4 + 2] = info?.stage || 0; D[i * 4 + 3] = info?.progress || 0; }
      else if (D[i * 4]<=.20) { D[i * 4 + 2] = 0; D[i * 4 + 3] = 0; }
    }
    U.tPosto.value.needsUpdate = true;
    R.desktop.render(dt,{speed:opts.simulationSpeed,reduce:opts.reduce,paused:false,stages:[...new Set(Array.from(stageByScreen.values(),s=>s.stage))]});
  }
  /** Rua: pedestres na calçada oposta, alguém no ponto e na mesa da praça, e carros com farol */
  function povoar(st) {
    const { z, larg } = cen.rua, cheio = Q.fx > .7, cores = [0xc8553a, 0x4d9a62, 0x4470c8, 0xd2a93f, 0x8a6ab8, 0xe3ded2], gente = (i, x, zz, extra) => { const g = pessoa(R, cores[i % 6], [i * 5 % 6, i * 2 % 6, i * 3 % 5], ['', 'professor', 'dev', '', 'comercial', 'designer'][i % 6], { v: (i * 5 + st.region.charCodeAt(0) + st.region.charCodeAt(1) * 3) % 12, roupa: ['listrada', '', '', 'camiseta', '', 'jaqueta'][i % 6], frio: st.region === 'no' || (st.region === 'eu' && i % 2) ? 1 : 0, shorts: ['br', 'sg', 'ke', 'in'].includes(st.region) && i % 3 === 0 ? 1 : 0, mochila: i % 3 === 2 ? 1 : 0 }); g.position.set(x, -.06, zz); cen.fora.add(g); const gc = guardaChuva(R, cores[(i * 2 + 1) % 6]); g.add(gc); return { g, gc, ...extra }; };
    const fx = [cen.calcada.faixa(z + larg + .42), cen.calcada.faixa(z + larg + 1.08)];
    cen.peds = Array.from({ length: cheio ? 5 : 3 }, (_, i) => gente(i, (i - 2) * 8 + (i % 2) * 3, z + larg + (i % 2 ? .42 : 1.08), { fx: fx[i % 2 ? 0 : 1], dir: i % 2 ? 1 : -1, vel: 1.05 + (i % 3) * .16 })); for (const p of cen.peds) { p.g.rotation.y = p.dir * Math.PI / 2; p.g.position.z = p.fx(p.g.position.x); } cen.quietos = [gente(3, W * .5 * .62 - .4, z - .93, { pose: 'relaxa', q: .44 })]; if (st.type !== 'datacenter') { const p = gente(4, -W * .26 + Math.cos(.5) * .58, H / 2 + 2.1 + Math.sin(.5) * .58, { pose: 'bebe', q: .42, mesa: 1 }); p.g.rotation.y = Math.atan2(-Math.cos(.5), -Math.sin(.5)); cen.quietos.push(p); }
    cen.carros = Array.from({ length: cheio ? 3 : 2 }, (_, i) => { const k = new Lote(), g = new THREE.Group(), dir = i % 2 ? -1 : 1; carro(k, 0, 0, 0, [0x2f8f8a, 0xe8e4da, 0x7a3f8f][i], i === 1); k.malhas(R, g, 0, 2); const f = new THREE.Mesh(PLANO, FAROL); f.rotation.x = -Math.PI / 2; f.scale.set(3.6, 1.5, 1); f.position.set(2.5, -.085, 0); f.raycast = () => {}; f.renderOrder = 3; g.add(f); g.rotation.y = dir > 0 ? 0 : Math.PI; g.position.set(-30 + i * 23, 0, z + larg / 2 + dir * -.52); cen.fora.add(g); return { g, dir, vel: 4.2 + i * .7, v: 4, headlight:f }; });
    cen.streetLife=createStreetLife(R,cen,st,gente);
  }
  /** Água do manancial regional: o nível visto é o da simulação */
  function manancial(S, st) {
    const L = cen.lago, m = new THREE.Mesh(new THREE.PlaneGeometry(L.x1 - L.x0 - .2, L.z1 - L.z0 - .2), solto(materialAgua())); m.rotation.x = -Math.PI / 2; m.position.set(L.cx, NIVEL(nivelAgua(S, st.region)), L.cz); m.raycast = () => {}; m.renderOrder = 2; cen.fora.add(m); cen.agua = m;
    const k = new Lote(), b = { c: 0xb5532f, r: .5 }; k.loft([[0, .5, .16], [.12, .72, .26], [.2, .78, .29], [.2, .7, .22], [.07, .6, .18]], b, 0, 0, 0, 14); k.caixa(.1, .03, .46, P.madeira, .1, .14, 0); k.caixa(.1, .03, .4, P.madeira, -.35, .14, 0); cen.barco = new THREE.Group(); k.malhas(R, cen.barco, 0, 2); cen.barco.position.set(L.barco[0], 0, L.barco[1]); cen.fora.add(cen.barco);
    const ch = new THREE.Mesh(new THREE.PlaneGeometry(W + 90, H + 90), solto(materialAgua())); ch.rotation.x = -Math.PI / 2; ch.raycast = () => {}; ch.renderOrder = 2; ch.visible = false; { const u = ch.material.uniforms; u.turva.value = .12; u.raso.value.set(0x7a6240); u.fundo.value.set(0x42341f); u.ceu.value.set(0x8795a6); u.sol.value.set(0, -1, 0); } cen.fora.add(ch); cen.cheia = ch;
    const c = new Lote(), g = new THREE.Group(); caminhao(c, S.company.color); c.malhas(R, g, 0, 2); g.visible = false; g.rotation.y = 0; cen.fora.add(g); cen.caminhao = { g, dir: 1, vel: 4.4, v: 0, parar: null, espera: 0, fora: true }; 
  }
  const canWatchDelivery=()=>view==='site'&&!noMenu&&[0,'f','p'].includes(nivel);
  on('delivery', ({site,ids})=>{ if(site===siteId&&canWatchDelivery()&&!opts.reduce)deliveryQueue.set(site,[...(deliveryQueue.get(site)||[]),...ids]); });
  function abandonDelivery() {
    if(siteId)deliveryQueue.delete(siteId);const c=cen?.caminhao,d=cen?.delivery;
    if(c){c.fora=true;c.g.visible=false;c.parar=null;c.deliveryPhase=null;c.activeIds=[];c.unloadProgress=0;}
    if(d){d.inFlight=0;d.moving.visible=false;if(d.cart)d.cart.visible=false;}
  }
  function deliveryLocked(site,id) {
    return site===siteId&&canWatchDelivery()&&!opts.reduce&&((deliveryQueue.get(site)||[]).includes(id)||(cen?.caminhao?.activeIds||[]).includes(id));
  }
  function presentDeliveries(dt) {
    const st=st0(),d=cen?.delivery,c=cen?.caminhao;if(!st||!d||!c)return;
    const S=getS(),n=mailbox(st).length;
    if(d.lastHour!==S.hour||d.lastOrders!==S.orders.length){d.lastHour=S.hour;d.lastOrders=S.orders.length;d.incoming=incoming(S,st).length;}
    const pending=d.incoming||0;
    if(!canWatchDelivery()||opts.reduce)abandonDelivery();
    const queued=(deliveryQueue.get(st.id)||[]).filter(id=>mailbox(st).some(o=>o.id===id));
    if(c.fora&&queued.length&&dt>0&&canWatchDelivery()&&!opts.reduce&&!cen.streetLife?.crossing&&cen.streetLife?.bus.phase!=='boarding'){
      d.inFlight=queued.length;deliveryQueue.delete(st.id);
      c.fora=false;c.g.visible=true;c.activeIds=queued;c.elapsed=0;c.startX=d.x-Math.max(9,Math.min(W*.75,20));c.stopX=d.x+1.5;c.endX=d.x+Math.max(13,Math.min(W*.75,24));c.g.position.set(c.startX,0,cen.street?.serviceZ??cen.rua.z+.58);
    }
    if(!c.fora){
      c.elapsed+=dt;const frame=deliveryFrame(c.elapsed,c.startX,c.stopX,c.endX);c.deliveryPhase=frame.phase;c.unloadProgress=frame.unloading;c.parar=frame.phase==='unload'?c.stopX:null;
      c.g.position.x=frame.x;c.g.position.y=0;
      if(frame.drop){c.activeIds=[];d.inFlight=0;}
      if(frame.finished){c.fora=true;c.g.visible=false;c.deliveryPhase=null;c.parar=null;c.activeIds=[];d.inFlight=0;}
    }
    updateDeliveryProps(d,n,pending,c,opts.reduce,dt);
    if(deliveryLabel){
      const title=!c.fora&&c.deliveryPhase==='approach'?'Caminhão chegando…':!c.fora&&c.deliveryPhase==='unload'&&c.activeIds?.length?'Descarregando…':n?`Entregas · ${n} para retirar`:pending?`Entregas · ${pending} a caminho`:'Entregas';
      if(deliveryLabel.textContent!==title)deliveryLabel.textContent=title;
      project(deliveryLabel,v2.copy(d.g.position).add(cen.fora.position).add(V(0,1.52,0)));
    }
  }
  const lightningQueue = new Map(); on('lightning', e => lightningQueue.set(e.site,e.hour));
  let lightView = null, weatherView = null, visualLight = null, visualCloud = 0, lastLightHour = -1, lastLightRegion = null, shadowClock = 0, lastShadowDir = V(0,0,0);
  const ceu0 = new THREE.Color(CEU), corTempo = new THREE.Color(), clima = criarClima(); scene.add(clima.g); const est = { seca: 0, calor: 0, chuva: 0, vento: 0, neve: 0, areia: 0, fumaca: 0, cheia: 0, raio: 0 }, APARENCIA = { seca: { seca: 1 }, calor: { calor: 1 }, chuva: { chuva: 1, vento: .25 }, tempestade: { chuva: 1, vento: 1, raio: 1 }, enchente: { chuva: .7, vento: .3, cheia: 1 }, neve: { neve: 1, vento: .45 }, areia: { areia: 1, vento: .9 }, fumaca: { fumaca: 1, vento: .1 } }; let salto = true, clarao = 0, proxRaio = 3, baseHemi = .5;
  /** Tempo e energia: acontecimentos da região mudam céu, chão, água, luzes e vento */
  function animarAmbiente(S, st, dt) {
    const init=salto, k = init ? 1 : 1 - Math.exp(-dt * .9), res = nivelAgua(S, st.region), q = st.live;
    if (lastLightHour !== S.hour || lastLightRegion !== st.region || salto || !lightView) {
      lastLightHour=S.hour; lastLightRegion=st.region; lightView=dayLight(S,st.region); weatherView=weatherAt(S,st.region);
    }
    const blend=init||!visualLight?1:1-Math.exp(-dt*2);
    if(!visualLight||init){visualLight={...lightView,direction:[...lightView.direction]};visualCloud=weatherView.cloud;}
    else { for(const key of ['daylight','night','twilight','sun'])visualLight[key]+=(lightView[key]-visualLight[key])*blend; visualLight.direction=V(...visualLight.direction).lerp(V(...lightView.direction),blend).normalize().toArray(); visualCloud+=(weatherView.cloud-visualCloud)*blend; }
    const w={...weatherView,cloud:visualCloud}, l=visualLight, alvo={seca:w.dry,calor:w.heat,chuva:w.rain,vento:w.wind,neve:w.snow,areia:w.dust,fumaca:w.smoke,cheia:w.flood,raio:w.storm};
    alvo.seca = Math.max(alvo.seca * .8, Math.max(0, (42 - res) / 34)) * (1 - alvo.chuva); for (const c in est) est[c] += (Math.min(1, alvo[c]) - est[c]) * k;
    const nevoa = st.region === 'no' ? .55 : 0, L = cen.lago; U.uSeca.value = nevoa ? 0 : est.seca; U.uMolhado.value = est.chuva; U.uVento.value = est.vento * (opts.reduce ? .3 : 1); U.uPo.value = est.areia; U.uNeve.value += (est.neve - U.uNeve.value) * (salto ? 1 : Math.min(1, dt * .5)); salto = false; U.uRuaOff.value += ((q.out > 0 ? 1 : 0) - U.uRuaOff.value) * Math.min(1, dt * 6); U.uApagao.value += ((q.powered === false ? 1 : 0) - U.uApagao.value) * Math.min(1, dt * 7);
    clima.ajustar(opts.reduce ? { ...est, chuva: est.chuva * .5 } : est, nevoa, ctl.target, Math.max(W, H) * 1.5 + 14, W, H);
    const hit=lightningQueue.get(st.id);
    const impact=dt>0&&hit!=null&&S.hour-hit<=5&&nivel!==-1;
    if(hit!=null&&S.hour-hit>5)lightningQueue.delete(st.id);
    if(impact){lightningQueue.delete(st.id);if(!opts.reduce){clarao=1;skyCycle.strike(W*.15,H*.15,(nivel==='f'?(st.up||0)+1:(st.up||0)+1-Math.max(0,nivel))*ALT,hit);emit('sfx','trovao');}}
    else if(dt>0&&est.raio>.5&&!opts.reduce&&(proxRaio-=dt)<=0){proxRaio=6+Math.random()*9;clarao=.65;skyCycle.strike((W+10)*(Math.random()>.5?1:-1),-H/2-13,0,Math.round(tempo*100));if(running&&view==='site')setTimeout(()=>{if(!opts.paused)emit('sfx','trovao');},400+Math.random()*900);}
    clarao=Math.max(0,clarao-dt*2.6);const luz=clarao*clarao*.8;
    const dc=st.type==='datacenter',veu=Math.max(est.areia,est.fumaca),fecha=Math.min(1,w.cloud*.38+est.chuva*.48+veu*.5+est.neve*.45);
    const target=V(...l.direction);if(l.sun<.02)target.multiplyScalar(-1);target.y=Math.max(.07,target.y);target.normalize();
    const distance=Math.max(W,H)+25, nowDir=target.clone().multiplyScalar(distance);
    sun.position.lerp(nowDir,init?1:Math.min(1,dt*3+.08));
    shadowClock+=dt; if((init||shadowClock>.7)&&lastShadowDir.distanceTo(target)>.11){renderer.shadowMap.needsUpdate=true;lastShadowDir.copy(target);shadowClock=0;}
    const daylight=l.daylight, night=Math.max(l.night,w.cloud*.23);
    U.uNight.value+= (night-U.uNight.value)*(init?1:Math.min(1,dt*2+.07));
    sun.intensity=(dc?3.6:4.6)*(.035+.965*Math.pow(l.sun,.52))*(1-Math.min(.85,fecha))*(1+est.calor*.18)+luz*.4;
    scene.environmentIntensity=.14+.26*daylight;
    baseHemi=(dc?.7:.5)*(.32+.68*daylight);
    hemi.intensity=baseHemi*(1+est.neve*.25)+luz*2.2;
    sun.color.set(0x8daaff).lerp(corTempo.set(dc?0xffeedd:0xffe0bb),daylight).lerp(corTempo.set(0xff924c),l.twilight*.75).lerp(corTempo.set(0xdfe9ff),est.neve*.7);
    skyCycle.set(l,w,tempo,luz,camera,nivel!==-1);skyCycle.fade(clarao,nivel!==-1&&!opts.reduce);
    scene.fog.color.copy(skyCycle.uniforms.horizon.value).lerp(corTempo.set(0x3a4454),est.chuva*.45).lerp(corTempo.set(0x6a4526),Math.max(est.calor,est.seca*.5)*.3).lerp(corTempo.set(0x9aa7b8),est.neve*.45).lerp(corTempo.set(0x8a6238),est.areia*.65).lerp(corTempo.set(0x7d6a5a),est.fumaca*.65).lerp(corTempo.set(0xc9d6f0),luz*.5);
    if(nivel===-1){scene.fog.color.set(0x17110c);sun.intensity*=.25;hemi.intensity=q.powered===false?.12:.65;}
    clima.g.visible=nivel!==-1;scene.background.copy(scene.fog.color);nevoeiro=nivel===-1?0:Math.max(veu,est.neve*.5,est.chuva*.25);
    if (cen.cheia) { const c = cen.cheia, y = -.16 + est.cheia * .125; c.visible = est.cheia > .04; c.position.y = y; c.material.uniforms.t.value = U.uTempo.value; }
    if (placa) placa.material.opacity = 1 - .94 * U.uApagao.value;
    if (cen.agua) { const y = NIVEL(res); cen.agua.position.y += (y - cen.agua.position.y) * k; cen.agua.visible = res > 2; const u = cen.agua.material.uniforms; u.t.value = U.uTempo.value; u.turva.value = Math.max(0, Math.min(1, (40 - res) / 32)); const b = cen.barco, seco = cen.agua.position.y < -1.35; b.position.y = Math.max(-1.42, cen.agua.position.y - .08 + Math.sin(tempo * 1.3) * .02); b.rotation.set(seco ? .22 : Math.sin(tempo) * .03, .5, seco ? .16 : Math.cos(tempo * .8) * .04); }
    const cap = layout(S, st).tank; for (const n of tanques) { const f = cap ? Math.max(.012, (q.tank || 0) / cap) : .012; n.q.scale.y += (n.h * f - n.q.scale.y) * k; n.q.position.y = n.y + n.q.scale.y / 2; }
  }
  function animarRua(dt, t, sombra0) {
    if (!cen?.peds || nivel === -1) return; const oy = cen.fora.position.y, sombra = (p, r, y) => sombra0(p, r, y + oy); const lim = W / 2 + 30, molha = est.chuva > .22, pressa = 1 + Math.max(est.chuva, est.areia, est.vento * .5) * .35; for (const [i,p] of cen.peds.entries()) { p.g.visible = !visualLight || visualLight.daylight>.28 || i===0; if (!p.g.visible) continue; p.gc.visible = molha && est.vento < .8; let v = p.vel; for (const o of cen.peds) if (o !== p && o.dir === p.dir) { const d = (o.g.position.x - p.g.position.x) * p.dir; if (d > 0 && d < 1.5) v = Math.min(v, o.vel * (d < 1.1 ? .8 : 1)); } p.v = (p.v ?? v) + (v - (p.v ?? v)) * Math.min(1, dt * 3); p.g.position.x += p.dir * p.v * pressa * dt; const dz = p.fx(p.g.position.x + p.dir * .35) - p.g.position.z, pz = Math.max(-1, Math.min(1, dz * 4)) * Math.min(Math.abs(dz), .9 * dt); p.g.position.z += pz; if (p.g.position.x * p.dir > lim) p.g.position.x = -lim * p.dir; vira(p.g, Math.atan2(p.dir * p.v, dt ? pz / dt : 0), dt, 7); animar(p.g, 'andar', t, dt, { vel: p.v * pressa, guarda: p.gc.visible }); sombra(p.g.position, .62, -.04); } for (const p of cen.quietos) { if (p.mesa) { p.g.visible = (!visualLight || visualLight.daylight>.22) && Math.max(est.chuva, est.areia, est.neve, est.cheia) < .35; if (!p.g.visible) continue; } animar(p.g, p.pose, t, dt, { quadril: p.q }); sombra(p.g.position, .62, -.03); }
    tickStreetLife(cen.streetLife,cen.carros,dt,t,est,visualLight?.daylight,sombra,Q.fx,!!cen.caminhao&&!cen.caminhao.fora);
  }
  /** Efeito de instalação: moldura que se expande e um sopro de poeira */
  function assentar(g) { const [w, h] = dims(g.userData.mod.t, g.userData.mod.r), m = new THREE.Mesh(PLANO, solto(moldura())); m.rotation.x = -Math.PI / 2; m.position.copy(g.position).setY(.03); m.raycast = () => {}; m.renderOrder = 4; root.add(m); pulsos.push({ m, w, h, t: 0 }); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; emitP(mist, g.position.x + Math.cos(a) * w * .5, .08, g.position.z + Math.sin(a) * h * .5, .15); } }
  /** Moldura arredondada; r grande vira círculo tracejado (pessoas) */
  const moldura = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: { tam: { value: new THREE.Vector2(1, 1) }, c: { value: new THREE.Color(0xffffff) }, o: { value: 1 }, r: { value: .16 }, e: { value: .05 }, t: U.uTempo }, vertexShader: 'uniform vec2 tam; varying vec2 p; void main(){ p = position.xy * (tam + .5); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 0., 1.); }', fragmentShader: 'uniform vec2 tam; uniform vec3 c; uniform float o, r, t, e; varying vec2 p; void main(){ vec2 q = abs(p) - tam * .5 + r; float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r, l = 1. - smoothstep(e * .55, e, abs(d)), h = 1. - smoothstep(e, e * 2.6, abs(d)), canto = r > .3 ? step(.3, fract(atan(p.y, p.x) * .9549 + t * .25)) : smoothstep(.0, .06, max(min(abs(p.x) - tam.x * .5 + .42, abs(p.y) - tam.y * .5 + .42), 0.) * 4.); gl_FragColor = vec4(mix(vec3(0.), mix(c, vec3(1.), .8), l), o * max(max(l, h * .34) * canto, step(d, 0.) * .08));\n#include <colorspace_fragment>\n }' });
  function animarMarcas(dt) {
    for (let i = pulsos.length - 1; i >= 0; i--) { const p = pulsos[i]; p.t += dt / .75; if (p.t >= 1 || !p.m.parent) { p.m.parent?.remove(p.m); p.m.material.dispose(); pulsos.splice(i, 1); continue; } const e = 1 - Math.pow(1 - p.t, 3), u = p.m.material.uniforms; u.tam.value.set(p.w + e * .7, p.h + e * .7); u.e.value = camera.position.distanceTo(p.m.position) * .0028; u.o.value = 1 - p.t; }
    const g = sel && (sel.kind === 'mod' ? modG.get(sel.id) : walkers.get(sel.id)?.g); if (!g) { if (marcador) marcador.visible = false; return; } if (!marcador) { marcador = new THREE.Mesh(PLANO, moldura()); marcador.rotation.x = -Math.PI / 2; marcador.raycast = () => {}; marcador.renderOrder = 4; marcador.frustumCulled = false; scene.add(marcador); }
    sel.t = Math.min(1, sel.t + dt * 3.2); const s = 1 + Math.pow(1 - sel.t, 3) * .5, u = marcador.material.uniforms, m = g.userData.mod, [w, h] = m ? dims(m.t, m.r) : [.95, .95]; marcador.visible = true; marcador.position.copy(g.position).setY(.028); u.tam.value.set(w * s + .06, h * s + .06); u.e.value = camera.position.distanceTo(g.position) * .0024; u.r.value = m ? .14 : w * s / 2; u.o.value = sel.t; u.c.value.set(getS().company.color);
  }
  function andaimes(k) {
    for (let i = 0; i < 6; i++) { const x = (i % 3 - 1) * W / 3.4, z = i < 3 ? -H / 4 : H / 4, n = 2 + (i % 2); for (const a of [-.9, .9]) for (const b of [-.45, .45]) k.cil(.03, .03, n * 1.3 + .5, P.aco, x + a, 0, z + b, 7); for (let j = 1; j <= n; j++) { k.caixa(1.9, .05, .9, P.madeira, x, j * 1.3, z); for (const b of [-.45, .45]) { k.cil(.02, .02, 1.85, P.amarelo, x, j * 1.3 + .45 - .925, z + b, 6, { rz: Math.PI / 2 }); k.cil(.016, .016, 2.2, P.aco, x, j * 1.3 - 1.75, z + b, 6, { rz: j % 2 ? .95 : -.95 }); } } }
    for (let i = 0; i < 5; i++) { k.caixa(1.1, .13, .8, i % 2 ? P.madeira : P.concreto, -W * .1, i * .13, 0, { ry: i * .05 }); k.cil(.02, .15, .42, tinta(0xff6a1a, .6), W * .12 + i * .7, .03, H * .36, 12); k.caixa(.32, .03, .32, P.preto, W * .12 + i * .7, 0, H * .36); k.cil(.093, .108, .07, P.branco, W * .12 + i * .7, .16, H * .36, 12, { b: 0 }); } for (let i = 0; i < 9; i++) k.cil(.05, .05, 2.2, P.aco, W * .1 + (i % 3) * .11, .05 + Math.floor(i / 3) * .1 - 1.05, 0, 8, { rx: Math.PI / 2 });
  }
  function particles(color, n, size, op) { const g = new THREE.BufferGeometry(), p = new Float32Array(n * 3).fill(-999); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const m = solto(new THREE.PointsMaterial({ color, size, transparent: true, opacity: op, depthWrite: false })); m.alphaMap = R.mancha; m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <alphamap_particle_fragment>', '').replace('#include <map_particle_fragment>', 'float mq = length(gl_PointCoord - .5) * 2.; diffuseColor.a *= pow(max(0., 1. - mq), 1.6);'); }; const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.raycast = () => {}; pts.renderOrder = 5; return { pts, p, v: new Float32Array(n), life: new Float32Array(n), n, i: 0 }; }
  function emitP(Q, x, y, z, spread = .3) { const k = Q.i++ % Q.n; Q.p[k * 3] = x + (Math.random() - .5) * spread; Q.p[k * 3 + 1] = y; Q.p[k * 3 + 2] = z + (Math.random() - .5) * spread; Q.life[k] = 1; Q.v[k] = .6 + Math.random() * .6; }
  function tickP(Q, dt, drift = 0) { let vivo = 0; for (let k = 0; k < Q.n; k++) { if (Q.life[k] <= 0) continue; vivo = 1; Q.life[k] -= dt * .38; Q.p[k * 3 + 1] += Q.v[k] * dt; Q.p[k * 3] += drift * dt * (1.6 - Q.life[k]); if (Q.life[k] <= 0) Q.p[k * 3 + 1] = -999; } if (Q.pts.visible = !!vivo) Q.pts.geometry.attributes.position.needsUpdate = true; }

  /** Camadas de calor, energia, rede e água sobre o piso, uma amostra por célula com interpolação */
  function pintarMapa(st) {
    if (!mapa || mapa.image.width !== W || mapa.image.height !== H) { mapa?.dispose(); mapa = new THREE.DataTexture(new Uint8Array(W * H * 4), W, H); mapa.minFilter = mapa.magFilter = THREE.LinearFilter; mapa.colorSpace = THREE.SRGBColorSpace; U.tMapa.value = mapa; }
    const D = mapa.image.data.fill(0), L = layout(getS(), st);
    if (overlay !== 'normal') {
      const campo = new Float32Array(W * H);
      for (const m of emVista(st)) { const [a0, b] = center(m), a = a0 + desloca(st, m.f), M = MODULES[m.t], kw = () => st.servers.reduce((t, q) => t + (q.mod === m.id ? q.kw || 0 : 0), 0); let v = 0;
        if (overlay === 'calor') v = kw() - (M.cool ? Math.min(40, M.cool / 12) : 0); if (overlay === 'energia') v = kw() + (M.kwCap ? -M.kwCap * .01 : 0);
        if (overlay === 'rede') v = L.byMod[m.id] ? (L.byMod[m.id].net ? (L.byMod[m.id].fast ? 3 : 1.5) : -3) : M.ports ? 4 : 0; if (overlay === 'agua') v = M.evap ? 5 : M.liq ? 2 : M.dry ? -2 : 0;
        if (!v) continue; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const d = Math.hypot(i + .5 - a, j + .5 - b); campo[j * W + i] += v / (1 + d * d * .35); } }
      let mx = .5; for (const v of campo) mx = Math.max(mx, Math.abs(v)); campo.forEach((v, i) => { const t = Math.max(-1, Math.min(1, v / mx)), k = Math.abs(t); if (t > 0) { D[i * 4] = 255; D[i * 4 + 1] = 190 - t * 160; D[i * 4 + 2] = 50; } else { D[i * 4] = 70; D[i * 4 + 1] = 165; D[i * 4 + 2] = 255; } D[i * 4 + 3] = 225 * Math.min(1, .12 + k * .85); });
    }
    mapa.needsUpdate = true;
  }

  // ---------- atores (pessoas, agentes, técnicos, manifestantes)
  const ocupado = (x, z, eu, r = .5) => { for (const w of walkers.values()) if (w !== eu && w.kind !== 'a' && Math.hypot(w.g.position.x - x, w.g.position.z - z) < r) return true; return false; };
  const lugarLivre = (x, z, eu) => nav.perto(x, z, (a, b) => ocupado(a, b, eu) || [...walkers.values()].some(w => w !== eu && w.fim && Math.hypot(w.fim[0] - a, w.fim[1] - b) < .5));
  const tira = w => { root.remove(w.g); soltar(w.g); w.lbl?.remove(); w.deptLabel?.remove(); const i = pickables.indexOf(w.g); if (i >= 0) pickables.splice(i, 1); };
  function syncActors() {
    const S = getS(), st = S.sites.find(s => s.id === siteId); if (!st || st.building) return; const home = st.id === S.sites[0].id, ids = new Set(); let novo = false;
    const entra = (id, mk, kind, rid, pick, extra) => { ids.add(id); let w = walkers.get(id); if (!w) { const g = mk(); if (pick) { g.userData.pick = pick; pickables.push(g); } root.add(g); w = { g, kind, id: rid, path: [], st: 'parado', t: Math.random() * .6, h: hash(rid) }; walkers.set(id, w); novo = true; if (kind !== 'a') { const [x, z] = nivel === 0 ? lugarLivre((w.h % 5) * .7 - 1.4, H / 2 - .5, w) : lugarLivre(W / 2 - 1, -H / 2 + .8, w); g.position.set(x, 0, z); g.rotation.y = Math.PI; } } Object.assign(w, extra); if (kind === 'a' && !w.pos && w.station) { const d = w.station, p = V(w.lane ? .63 : -.63, 1.90, -.72).applyAxisAngle(EIXO_Y, d.ry + Math.PI).add(d.p); p.x = Math.max(-W/2+.36,Math.min(W/2-.36,p.x)); p.z = Math.max(-H/2+.36,Math.min(H/2-.36,p.z)); w.g.position.copy(p); w.g.rotation.y = d.ry + Math.PI; w.pos = 1; } };
    if (!['f','p','r'].includes(nivel)) {
      const roster = stationRoster(S), seats = new Map(assentos.desk.filter(a => MODULES[a.m.t]?.desk).map(a => [a.m.id, a]));
      const personAt = (p, seat, i) => entra(p.id, () => pessoa(R, ROLES[p.role].c, p.look, p.role, { v: hash(p.id) % 12 }), 'p', p.id, { kind: 'person', id: p.id }, { mesa: seat || null, ordem: i });
      for (const [i, station] of roster.stations.entries()) {
        if (station.siteId !== siteId || station.floor !== nivel) continue;
        const seat = seats.get(station.moduleId); if (!seat) continue;
        if (station.person) personAt(station.person, seat, i);
        station.agents.forEach((a, lane) => entra(a.id, () => agente(R, AGENT_ROLES[a.role].c), 'a', a.id, { kind: 'agent', id: a.id }, { station: seat, lane, ordem: i * 2 + lane }));
      }
      if (home && nivel === 0) roster.extraPeople.forEach((p, i) => personAt(p, null, i + roster.stations.length));
      if (st.type === 'datacenter') for (const p of S.staff.filter(p => p.dept === 'infra' && !ids.has(p.id)).slice(0, 4)) entra('t' + p.id, () => pessoa(R, ROLES[p.role].c, p.look, p.role, { capacete: 1, v: hash(p.id) % 12 }), 't', p.id);
    }
    for (const [id, w] of walkers) if (!ids.has(id)) { tira(w); walkers.delete(id); }
    // manifestantes do lado de fora, se houver protesto na região (refeitos só quando o protesto muda)
    const pr = nivel === 0 || nivel === 'f' ? S.society[st.region]?.protests || [] : [], ch = pr.map(p => p.g + Math.min(16, 4 + Math.round(p.size / 25))).join(); if (ch !== crowdCh) {
      crowd.forEach(tira); crowd = []; crowdCh = ch; let n = 0; novo = true; const pos = []; { const C = cen.praca, q = cen.quietos.map(p => [p.g.position.x, p.g.position.z]), cand = []; for (let i = 0; i < C.c.length; i++) if (C.c[i] === 1) { const [x, z] = C.centro(i); if (z > H / 2 + .9 && Math.abs(x) < W / 2 + 1) cand.push([x, z, Math.abs(x + W * .18) * .55 + (z - H / 2) * 1.3]); } cand.sort((a, b) => a[2] - b[2]); for (const c of cand) { if (pos.length >= 28) break; if ([...pos, ...q].every(o => Math.hypot(o[0] - c[0], o[1] - c[1]) > .66)) pos.push(c); } }
      const SIGNS = { comunidade: ['Água para quem vive aqui', 'Diálogo antes da obra'], ambientalistas: ['Transparência climática', 'Energia limpa já'], trabalhadores: ['Requalificação para todos', 'Automação com proteção'], artistas: ['Consentimento e remuneração', 'Nossa obra, nossa escolha'] };
      for (const p of pr) { const k = Math.min(16, 4 + Math.round(p.size / 25)); for (let i = 0; i < k && n < pos.length; i++, n++) { const cz = i % 3 === 0, g = pessoa(R, [0xc8553a, 0x4d9a62, 0x4470c8, 0xd2a93f][n % 4], [n % 6, (n * 3) % 6, n % 5], '', { v: n * 7 % 12, roupa: ['camiseta', 'jaqueta', 'listrada', 'moletom'][(n * 3 + (n >> 2)) % 4], frio: st.region === 'no' ? 1 : 0, cartaz: cz ? 1 : 0 }); g.position.set(pos[n][0], -.045, pos[n][1]); g.rotation.y = Math.PI + (Math.random() - .5) * .5 + Math.max(-.5, Math.min(.5, pos[n][0] * .05)); root.add(g); crowd.push({ g, cz, lbl: cz ? lbl(SIGNS[p.g][n % 2], 'sign') : null }); } }
    }
    if (novo) sombrear();
  }
  /** Como chegar a um assento: p = onde se para em pé, q = ponto entre o assento e a saída em que o corpo sobe ou desce */
  function acesso(a) {
    if (a.ac) return a.ac; if(a.pose==='reuniao'){const m=meetingAccess(nav,a);if(m)return a.ac=m;} const fx = Math.sin(a.ry), fz = Math.cos(a.ry), macio = a.pose === 'relaxa', k = macio ? .38 : a.pose === 'bebe' ? -.3 : .14, q = [a.p.x + fx * k, a.p.z + fz * k]; let m = null, mn = 1e9;
    for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) { const x = a.p.x + i * .25, z = a.p.z + j * .25, n = nav.i(x, z); if (n < 0 || nav.c[n] === 90) continue; const c = nav.centro(n), f = (c[0] - a.p.x) * fx + (c[1] - a.p.z) * fz, d = Math.hypot(c[0] - q[0], c[1] - q[1]), v = d + (nav.c[n] > 1 ? .12 : 0) + (macio ? (f < .25 ? 1.5 : 0) : f > .3 ? 1.5 : f < -.55 ? .25 : 0); if (v < mn) { mn = v; m = c; } }
    return a.ac = { p: m || nav.perto(a.p.x, a.p.z), q };
  }
  function decidir(w, p, S, st) { // próxima ação a partir do estado real da simulação: [x, z, pose, assento?]
    const vago = l => { const u = new Set([...walkers.values()].filter(q => q !== w).map(q => q.lugar)); return l.filter(a => !u.has(a) && (a.pose!=='reuniao'||(meetingAccess(nav,a)&&routeClear(nav,antes?acesso(antes).p:[w.g.position.x,w.g.position.z],acesso(a).p)))); }, vai = a => { w.lugar = a; return [a.p.x, a.p.z, a.pose, 1]; }, em = (x, z, pose) => [...lugarLivre(x, z, w), pose], antes = w.lugar; w.lugar = null; w.olha = null;
    if (w.kind === 't') { const racks = [...new Set(st.servers.filter(v => v.state === 'falha').map(v => v.mod))], n = [...walkers.values()].filter(q => q.kind === 't').indexOf(w), bad = racks[n] ? modG.get(racks[n]) : null, noc = !bad && n < 1 ? vago(assentos.desk.filter(a => ![...walkers.values()].some(q => q.kind === 'p' && q.mesa === a))) : []; if (noc.length) return vai(noc.includes(antes) ? antes : noc[0]); const g = bad || [...modG.values()][Math.floor(Math.random() * modG.size)]; if (!g) return null; const [, h] = dims(g.userData.mod.t, 0), f = V(0, 0, h / 2 + .4).applyMatrix4(g.matrixWorld); w.olha = bad ? g.position : Math.random() < .5 ? g.position : null; return em(f.x, f.z, bad ? 'conserta' : 'parado'); }
    if (p.off || S.strike) return em((w.h % 7 - 3) * .7, H / 2 - .6, S.strike ? 'protesta' : 'parado');
    const hour=((timeAt(S)-S.start)/36e5)%24, coffee=hour>=10+w.h%2&&hour<12+w.h%2,breakTime=hour>=15+w.h%2&&hour<17+w.h%2;
    if(p.energy<35||coffee||breakTime){const l=vago(assentos.rest),preferred=l.filter(a=>coffee?a.pose==='bebe':a.pose==='relaxa'),choices=preferred.length?preferred:l;if(choices.length)return vai(choices.includes(antes)?antes:choices[w.h%choices.length]);}
    const task = S.tasks.find(x => x.id === p.task); if ((task && (task.st === 0 || task.st === 3)) || (!task&&['gestao','comercial','pesquisa'].includes(p.dept)&&departmentActivity(S,p)&&hour>=9&&hour<11)) { const l = vago(assentos.meet); if (l.length) return vai(l.includes(antes) ? antes : l[w.h % l.length]); }
    if (w.mesa) return vai(w.mesa); const l = assentos.desk; if (l.length) { const a = l[w.ordem % l.length]; w.olha = a.p; return em(a.p.x + (w.h % 2 ? .8 : -.8), a.p.z + .5, 'observa'); } return em((w.h % Math.max(1, W - 3)) + 1.5 - W / 2, ((w.h >> 3) % Math.max(1, H - 3)) + 1.5 - H / 2, 'parado');
  }
  const vira = (g, alvo, dt, k = 8) => { let d = alvo - g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); g.rotation.y += d * Math.min(1, dt * k); };
  function updateActors(dt, t) {
    const S = getS(), st = S.sites.find(s => s.id === siteId); if (!st || !root) return; let nm = 0; const o = tmpO, sombra = (p, r, y = .02) => { if (nm < 96) { o.position.set(p.x, y, p.z); o.rotation.set(-Math.PI / 2, 0, 0); o.scale.setScalar(r); o.updateMatrix(); manchas.setMatrixAt(nm++, o.matrix); } };
    for (const w of walkers.values()) {
      if (w.kind === 'a') { // agentes flutuam sobre as estações
        const a = S.agents.find(x => x.id === w.id); if (!a) continue; const d = w.station; if (!d) continue; const base = V(w.lane ? .63 : -.63, 1.90, -.72).applyAxisAngle(EIXO_Y, d.ry + Math.PI).add(d.p); base.x = Math.max(-W / 2 + .36, Math.min(W / 2 - .36, base.x)); base.z = Math.max(-H / 2 + .36, Math.min(H / 2 - .36, base.z));
        base.y += Math.sin(t * 1.6 + w.ordem) * .05; if (!w.pos) { w.pos = 1; w.g.position.copy(base); } else w.g.position.lerp(base, Math.min(1, dt * 3)); w.g.rotation.y = d ? d.ry + Math.PI : 0;
        const busy = a.st === 'trabalhando' && a.task, err = a.st === 'sem modelo', task = busy ? S.tasks.find(x => x.id === a.task) : null; animarAgente(w.g, w.ordem, err ? 'erro' : busy ? 'ocupado' : 'ocioso', t, dt); sombra(w.g.position, .5, .03);
        if (task && Math.random() < dt * 2 && packets.count < 240) pacote({ a: w.g.position.clone(), b: cell2w(W / 2, 1).setY(2.6), t: 0, c: new THREE.Color(task.st === 2 || task.st === 3 ? 0xff9a7a : 0x9ad8ff) });
        if (!w.lbl && (busy || err)) w.lbl = lbl('', 'bub'); if (w.lbl) { const tx = err ? '⚠ sem modelo' : task ? `${ST[task.st] === 'plano' ? 'planejando' : ST[task.st] === 'fazer' ? 'implementando' : ST[task.st] === 'testar' ? 'testando' : 'revisando'}…` : ''; if (w.lbl.textContent !== tx) w.lbl.textContent = tx; w.lbl.style.display = (busy || err) && opts.bubbles ? '' : 'none'; project(w.lbl, v2.copy(w.g.position).setY(w.g.position.y + .42)); }
        continue;
      }
      const p = S.staff.find(x => x.id === w.id); if (!p) continue; w.t -= dt; const g = w.g, P0 = g.position;
      if (w.t <= 0 && !w.path.length && !w.trans) {
        const de = w.sentado && w.lugar, r = decidir(w, p, S, st); if (r) { const a = r[3] && w.lugar?.h > .1 ? w.lugar : null, fim = a ? acesso(a).p : r; w.fim = [fim[0], fim[1]];
          if (de !== a && Math.hypot(r[0] - P0.x, r[1] - P0.z) > .12) { const ini = de ? acesso(de).p : [P0.x, P0.z], route=nav.rota(ini[0],ini[1],fim[0],fim[1]); if(route.blocked){w.path=[];w.entra=null;w.lugar=de||null;w.fim=null;w.st=de?.pose||'parado';w.t=2+Math.random()*2;continue;} w.path = route.pts; w.entra = a; if (de) w.trans = { tipo: 'levantar', de: [P0.x, P0.z], q: acesso(de).q, para: ini, h: de.h, t: 0, d: 1.5 }; w.sentado = false; } w.st = r[2]; } w.t = 4 + Math.random() * 6;
      }
      if (w.trans) { // sentar e levantar: passa por um ponto em pé junto ao assento, para as pernas não cruzarem o móvel
        const T = w.trans, sm = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, vai = (a, b, k) => { P0.x = a[0] + (b[0] - a[0]) * k; P0.z = a[1] + (b[1] - a[1]) * k; }; T.t = Math.min(1, T.t + dt / T.d);
        if (T.tipo === 'levantar') {
          if (T.t < .52) { vai(T.de, T.q, sm((T.t - .1) / .36)); animar(g, T.t < .2 ? 'inclina' : 'parado', t, dt, { quadril: T.h }); }
          else { vai(T.q, T.para, sm((T.t - .52) / .48)); if (Math.hypot(T.para[0] - T.q[0], T.para[1] - T.q[1]) > .1) vira(g, Math.atan2(T.para[0] - T.q[0], T.para[1] - T.q[1]), dt, 7); animar(g, 'andar', t, dt, { vel: .55 }); }
        } else if (T.t < .5) { vai(T.de, T.q, sm(T.t / .5)); vira(g, T.t < .2 ? Math.atan2(T.q[0] - T.de[0], T.q[1] - T.de[1]) : T.ry, dt, 7); animar(g, 'andar', t, dt, { vel: .55 }); }
        else { vai(T.q, T.para, sm((T.t - .5) / .4)); vira(g, T.ry, dt, 9); animar(g, T.t < .78 ? 'inclina' : w.st, t, dt, { quadril: w.lugar?.h || undefined }); }
        if (T.t >= 1) { w.trans = null; if (T.tipo === 'sentar') w.sentado = true; else w.v = .4; }
      } else if (w.path.length) {
        const [x, z] = w.path[0], dx = x - P0.x, dz = z - P0.z, L = Math.hypot(dx, dz); let falta = L; for (let i = 1; i < w.path.length; i++) falta += Math.hypot(w.path[i][0] - w.path[i - 1][0], w.path[i][1] - w.path[i - 1][1]);
        const mx = (w.kind === 't' ? 1.6 : 1.2 + (w.h % 5) * .06) * (opts.reduce ? .8 : 1); w.v = Math.min((w.v || 0) + dt * 2.6, mx, Math.sqrt(3.4 * falta) + .12);
        if (L < (w.path.length > 1 ? .14 : .05)) { w.path.shift(); if (!w.path.length) { w.v = 0; const a = w.entra; if (a) w.trans = { tipo: 'sentar', de: [P0.x, P0.z], q: acesso(a).q, para: [a.p.x, a.p.z], t: 0, d: 1.5, ry: a.ry }; } }
        else {
          let dif = Math.atan2(dx, dz) - g.rotation.y; dif = Math.abs(Math.atan2(Math.sin(dif), Math.cos(dif))); vira(g, Math.atan2(dx, dz), dt, 8); let passo = w.v * (dif > 1.2 ? .12 : 1 - dif * .45) * dt, vx = dx / L * Math.min(L, passo), vz = dz / L * Math.min(L, passo);
          // desvio entre pessoas: cada uma cede para a própria direita, sem entrar em objetos
          for (const o of walkers.values()) { if (o === w || o.kind === 'a') continue; const ex = P0.x - o.g.position.x, ez = P0.z - o.g.position.z, e = Math.hypot(ex, ez); if (e < .01 || e > .75) continue; const frente = -(ex * dx + ez * dz) / (e * L), q = (.75 - e) * dt * (o.path.length ? 1.5 : 2.1); if (e < .46) { vx += ex / e * q; vz += ez / e * q; } if (frente > .3) { vx += -dz / L * q; vz += dx / L * q; if (e < .5) { vx *= .55; vz *= .55; } } }
          const c0=nav.custo(P0.x,P0.z),ok=(a,b)=>nav.custo(a,b)<255&&nav.custo(a,b)<=Math.max(6,c0); if (ok(P0.x + vx, P0.z + vz)) { P0.x += vx; P0.z += vz; } else if (ok(P0.x + dx / L * passo, P0.z + dz / L * passo) || (c0 === 90 && nav.custo(P0.x+dx/L*passo,P0.z+dz/L*passo)<255)) { P0.x += dx / L * passo; P0.z += dz / L * passo; } else if (ok(P0.x + vx, P0.z)) P0.x += vx; else if (ok(P0.x, P0.z + vz)) P0.z += vz;
          w.preso = (w.preso || 0) + (Math.hypot(P0.x - (w.ux ?? 1e9), P0.z - (w.uz ?? 1e9)) < passo * .2 ? dt : -dt); w.preso = Math.max(0, w.preso); w.ux = P0.x; w.uz = P0.z; if (w.preso > 1.4) { w.preso = 0; const f = w.path.at(-1), q = nav.rota(P0.x, P0.z, f[0], f[1]); w.path=q.pts;if(q.blocked){w.lugar=null;w.entra=null;w.fim=null;w.st='parado';w.v=0;} }
        }
        animar(g, 'andar', t, dt, { vel: Math.max(.3, w.v || 0) });
      } else { const a = w.lugar; let pose = w.st; if (a) { P0.x += (a.p.x - P0.x) * Math.min(1, dt * 5); P0.z += (a.p.z - P0.z) * Math.min(1, dt * 5); w.sentado = a.h > .1; vira(g, a.ry, dt, 6); } else if (w.olha) vira(g, Math.atan2(w.olha.x - P0.x, w.olha.z - P0.z), dt, 5); else if (w.st === 'protesta' || p.off) vira(g, 0, dt, 3);
        if (w.aceno > 0) { w.aceno -= dt; pose = 'acena'; if (!a) vira(g, Math.atan2(camera.position.x - P0.x, camera.position.z - P0.z), dt, 9); } else if (pose === 'parado') { const q = Math.sin(t * .17 + w.h); pose = q > .55 ? 'telefone' : q < -.35 ? 'cruzado' : pose; } const activeScreen=a&&stageByScreen.get(a.posto||a.grupo),action=pose==='digita'&&activeScreen?.stage?desktopFrame(activeScreen.stage,desktopGroup(hash(a.m.id)),R.desktop.elapsed):null;
        animar(g,pose,t,dt,{quadril:a?.h||undefined,sentado:a?.h>.1,desktopAction:opts.reduce?null:action}); }
      sombra(g.position, w.lugar && !w.path.length ? .8 : .66);
    }
    for(const gate of gates){
      const nearby=[...walkers.values()].some(w=>{if(w.kind==='a')return false;const q=w.g.position.clone().sub(gate.g.position).applyAxisAngle(EIXO_Y,-gate.g.rotation.y);return Math.abs(q.x)<.58&&Math.abs(q.z)<1.25;});
      gate.open+=(Number(nearby)-gate.open)*Math.min(1,dt*10);
      for(const {leaf,side} of gate.leaves){leaf.scale.x=Math.max(.018,.31*(1-gate.open));leaf.position.x=side*(.165+.253*gate.open);}
    }
    for (const c of crowd) { animar(c.g, 'protesta', t, dt, { cartaz: c.cz }); sombra(c.g.position, .66, -.03); if (c.lbl) project(c.lbl, v2.copy(c.g.position).setY(2.15)); }
    animarRua(dt, t, sombra); manchas.count = nm; manchas.instanceMatrix.needsUpdate = true;
  }
  function departmentLabels(S) {
    const staff=new Map(S.staff.map(p=>[p.id,p]));
    for(const w of walkers.values()){
      if(w.kind==='a')continue;
      const p=staff.get(w.id),show=!!opts.departments&&!!p;
      if(!show){if(w.deptLabel)w.deptLabel.style.display='none';continue;}
      const label=DEPTS[p.dept]?.n||'Equipe',active=!!departmentActivity(S,p);
      if(!w.deptLabel)w.deptLabel=lbl(label,'dept-label');
      if(w.deptLabel.textContent!==label)w.deptLabel.textContent=label;
      w.deptLabel.dataset.active=String(active);w.deptLabel.style.display='';
      project(w.deptLabel,v2.copy(w.g.position).setY(w.sentado?1.75:2.12));
    }
  }
  function pacote(p) { const i = packets.count++; (packets.userData.list ||= [])[i] = p; }

  // ---------- animação contínua refletindo o estado
  const tmpO = new THREE.Object3D(), tmpM = new THREE.Matrix4(), rotM = new THREE.Matrix4(), v2 = V(0, 0, 0), col = new THREE.Color(), cor = h => new THREE.Color(h), cIdle = cor(0x1d3a5a), cOk = cor(0x35f0b8), cHot = cor(0xff6a1c), cFail = cor(0xff2030), cOff = cor(0x05070a), cLink = cor(0x7ec8ff);
  const PAS = (() => { const k = new Lote(); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; k.caixa(.6, .24, .02, { c: 0x4a525e, m: .3, r: .4 }, Math.cos(a) * .52, Math.sin(a) * .52 - .12, 0, { rz: a, rx: .5, b: .006 }); } const g = k.geometria('op'); g.userData.keep = 1; return g; })(), PASMAT = R.op;
  const CUBO = new THREE.BoxGeometry(1, 1, 1), TANQUE = new THREE.MeshBasicMaterial({ color: 0x3fb4ff, toneMapped: false }), PLANO = new THREE.PlaneGeometry(1, 1), ESFERA = new THREE.SphereGeometry(.036, 8, 6), INVIS = new THREE.MeshBasicMaterial(), BRILHO = new THREE.MeshBasicMaterial({ map: R.mancha, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), MANCHA = new THREE.MeshBasicMaterial({ color: 0x05060a, map: R.manchaDura, transparent: true, opacity: .62, depthWrite: false, fog: false }), PACOTE = new THREE.MeshBasicMaterial({ toneMapped: false }), OURO = new THREE.MeshStandardMaterial({ color: 0xf2b35d, metalness: 1, roughness: .16, emissive: 0x7a3f08, emissiveIntensity: .5 }); PLANO.userData.keep = ESFERA.userData.keep = CUBO.userData.keep = 1;
  const holoMat = (c, op) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { c: { value: new THREE.Color(c) }, o: { value: op }, t: U.uTempo }, vertexShader: 'varying vec3 n, v; varying float y; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.); n = normalMatrix * normal; v = -p.xyz; y = (modelMatrix * vec4(position, 1.)).y; gl_Position = projectionMatrix * p; }', fragmentShader: 'uniform vec3 c; uniform float o, t; varying vec3 n, v; varying float y; void main(){ float f = pow(clamp(1. - abs(dot(normalize(n), normalize(v))), 0., 1.), 1.6), l = .82 + .18 * sin(y * 70. - t * 4.); gl_FragColor = vec4(c * (.7 + f), o * (.35 + f) * l); }' }), PROJETO = holoMat(0x5aa8ff, .5), FANTASMA = holoMat(0x59d39a, .8);
  const fluxo = (a, b, k, br, w0 = br > 1 ? '.6' : '.1') => new THREE.ShaderMaterial({ uniforms: { a: { value: cor(a) }, b: { value: cor(b) }, f: { value: new Float32Array(64) } }, vertexShader: 'varying vec2 u; varying vec3 n; void main(){ u = uv; n = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `uniform vec3 a, b; uniform float f[64]; varying vec2 u; varying vec3 n; void main(){ float p = fract(u.x * ${k} - f[int(u.y + .5)]), w = smoothstep(${w0}, .9, p) * smoothstep(1., .94, p), l = .35 + .65 * max(0., dot(normalize(n), normalize(vec3(.4, .8, .45)))); gl_FragColor = vec4(b * l + a * w * ${br}, 1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` }), FLUXO = { agua: fluxo(0x3aa0ff, 0x2a5684, '1.1', '.5'), net: fluxo(0xffa928, 0x4a4436, '.9', '1.3') };
  function frenteLed() { const g = new THREE.BoxGeometry(1, 1, 1), n = 24, f = new Float32Array(n), s = new Float32Array(n * 4), c = new Float32Array(n * 3).fill(1); for (let i = 0; i < n; i++) { f[i] = i >= 16 && i < 20 ? 1 : 0; s[i * 4] = .3; s[i * 4 + 1] = .62; } g.setAttribute('aFrente', new THREE.BufferAttribute(f, 1)); g.setAttribute('aSurf', new THREE.BufferAttribute(s, 4)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; }
  /** Rede neural tridimensional da mesa holográfica: camadas em anel, ligações e pulso de treinamento */
  function holograma() {
    const g = new THREE.Group(), nos = []; [6, 10, 10, 6].forEach((n, c) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + c * .3, r = c % 3 ? .44 : .28; nos.push({ c, p: V((c - 1.5) * .4, Math.cos(a) * r, Math.sin(a) * r) }); } }); const pts = [], cs = []; for (const a of nos) for (const b of nos) if (b.c === a.c + 1 && (hash(a.p.y.toFixed(2) + b.p.z.toFixed(2)) % 3)) { pts.push(a.p, b.p); cs.push(a.c, b.c); }
    const lg = new THREE.BufferGeometry().setFromPoints(pts); lg.setAttribute('k', new THREE.Float32BufferAttribute(cs, 1)); const mt = solto(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, f: { value: 0 } }, vertexShader: 'attribute float k; varying float q; void main(){ q = k; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform float t, f; varying float q; void main(){ float p = pow(max(0., sin(t * 5. - q * 1.9)), 6.) * f; gl_FragColor = vec4(mix(vec3(.25, .6, 1.), vec3(1., .75, .35), p), .13 + .1 * f + p * .6); }' }));
    const ln = new THREE.LineSegments(lg, mt), im = new THREE.InstancedMesh(ESFERA, PACOTE, nos.length); ln.raycast = im.raycast = () => {}; im.frustumCulled = false; nos.forEach((n, i) => im.setColorAt(i, col.set(0x7ec8ff))); const cone = new THREE.Mesh(new THREE.CylinderGeometry(.82, .5, 1.45, 40, 1, true), solto(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying float y; void main(){ y = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying float y; void main(){ gl_FragColor = vec4(.25, .6, 1., .2 * pow(clamp(1. - y, 0., 1.), 2.2)); }' }))); cone.position.y = -.07; cone.raycast = () => {}; const rot = new THREE.Group(); rot.add(ln, im); g.add(rot, cone); for (const q of [ln, im, cone]) q.renderOrder = 4; return { g, rot, nos, im, mt };
  }
  function holoTick(h, t, tr) { h.rot.rotation.y = t * .3; h.mt.uniforms.t.value = t; h.mt.uniforms.f.value = tr ? 1 : 0; h.nos.forEach((n, i) => { const w = tr ? Math.max(0, Math.sin(t * 5 - n.c * 1.9)) : .15 + .1 * Math.sin(t * 1.3 + i); tmpM.makeScale(.7 + w * .7, .7 + w * .7, .7 + w * .7).setPosition(n.p); h.im.setMatrixAt(i, tmpM); h.im.setColorAt(i, col.setHSL(.57 - w * .46, .9, .5 + w * .2)); }); h.im.instanceMatrix.needsUpdate = h.im.instanceColor.needsUpdate = true; }

  const pulsos = []; let marcador = null; const FAROL = new THREE.MeshBasicMaterial({ map: R.mancha, color: 0xffdca0, transparent: true, opacity: .34, blending: THREE.AdditiveBlending, depthWrite: false });
  let floorT = 0, syncT = 0, maxGap = 0, lastFrame = performance.now(), fpsAcc = 0, fpsN = 0, lowFps = 0, ladoAtual = -1;
  function animate(t, dt) {
    const S = getS(), st = S.sites.find(s => s.id === siteId); if (!st || !root) return; const L = layout(S, st), q = st.live, fx = Q.fx * (opts.reduce ? .3 : 1), porMod = new Map(); for (const s of st.servers) { const l = porMod.get(s.mod); l ? l.push(s) : porMod.set(s.mod, [s]); }
    U.uTempo.value += dt * (opts.reduce ? .3 : 1); if ((syncT -= dt) <= 0) { syncT = .8; syncActors(); } animarAmbiente(S, st, dt);
    // LEDs: atividade, calor, falha, desligado (o piscar de cada LED é feito no shader)
    ledInfo.forEach((li, i) => { const M = MODULES[li.m.t];
      if (M.slots) { const v = porMod.get(li.m.id)?.[li.i]; if (!v) col.copy(cOff); else if (v.state === 'falha') col.copy(Math.sin(t * 8) > 0 ? cFail : cOff).multiplyScalar(1.6); else if (!v.on || v.off || !q.powered || q.hot) col.copy(cIdle).multiplyScalar(.25); else col.copy(cIdle).lerp(v.temp > 70 ? cHot : cOk, .35 + v.util * .65).multiplyScalar(.6 + v.util * .7); }
      else if (M.ups) col.set(q.out ? (Math.sin(t * 6) > 0 ? 0xffb020 : 0x201000) : 0x40ff80); else if (M.cool) col.set(0x40a0ff).multiplyScalar(.6 + (li.m.use || 0) * .6); else if (M.kwCap || M.gen) col.set(q.over ? 0xff5030 : 0x59d39a); else col.copy(cLink); leds.setColorAt(i, col); });
    if (leds.instanceColor) leds.instanceColor.needsUpdate = true;
    // calor sobre os racks
    brilhoInfo.forEach((g, i) => { let temp = 0; for (const s of porMod.get(g.m.id) || []) if (s.state === 'ok' && !s.off) temp = Math.max(temp, s.temp); const k = Math.max(0, Math.min(.8, ((temp || q.room) - 48) / 45)) * (.85 + Math.sin(t * 3 + i) * .15); brilhos.setColorAt(i, col.set(temp > 80 ? 0xff2a0c : 0xff7a26).multiplyScalar(k * .36)); }); if (brilhos.instanceColor) brilhos.instanceColor.needsUpdate = true;
    // ventoinhas: velocidade conforme o uso de refrigeração
    const cl = new Map([...L.air, ...L.liq].map(c => [c.m.id, c.use || 0])); ventos.forEach((f, i) => { f.a += dt * (2 + 24 * (cl.get(f.m.id) ?? .2)) * (q.powered ? 1 : 0) * (opts.reduce ? .25 : 1) * Math.min(1, .5 / f.r); tmpM.multiplyMatrices(f.M, rotM.makeRotationZ(f.a)).scale(v2.set(f.r * 1.05, f.r * 1.05, 1)); helices.setMatrixAt(i, tmpM); }); if (ventos.length) helices.instanceMatrix.needsUpdate = true;
    // água e dados circulando, conforme calor removido e uso dos servidores
    for (const n of links) { let u = 0; if (n.agua) u = .3 + (cl.get(n.a) ?? 0) * 2.2; else { const sv = porMod.get(n.b); if (sv) { for (const s of sv) u += s.util; u /= sv.length; } if (Math.random() < u * dt * 3 * fx && packets.count < 240) pacote({ curve: n.curve, v: 1.9 / Math.max(1, n.len), t: 0, c: new THREE.Color(0xffd27a) }); u *= 2.4; } n.fase = (n.fase + dt * u) % 1; FLUXO[n.agua ? 'agua' : 'net'].uniforms.f.value[n.id] = n.fase; }
    // pacotes
    const list = packets.userData.list || []; let k = 0; for (let i = 0; i < packets.count; i++) { const p = list[i]; p.t += dt * (p.v || .8); if (p.t >= 1) continue; if (p.curve) p.curve.getPointAt(p.t, tmpO.position); else tmpO.position.lerpVectors(p.a, p.b, p.t).setY(p.a.y + Math.sin(p.t * Math.PI) * .8); tmpO.rotation.set(0, 0, 0); tmpO.scale.setScalar(1); tmpO.updateMatrix(); packets.setMatrixAt(k, tmpO.matrix); packets.setColorAt(k, p.c); list[k++] = p; } packets.count = k; packets.instanceMatrix.needsUpdate = true; if (packets.instanceColor) packets.instanceColor.needsUpdate = true;
    // vapor das torres (água evaporada) e fumaça dos geradores
    for (const g of modG.values()) { const d = g.userData.d, m = g.userData.mod; if (m.wait > 0) continue; if (d.nevoa && Math.random() < (cl.get(m.id) || 0) * dt * 30 * fx) { v2.set(...d.nevoa).applyMatrix4(g.matrixWorld); emitP(mist, v2.x, v2.y, v2.z, 1); } if (d.fumaca && q.out > 0 && L.gen && Math.random() < dt * 20 * fx) { v2.set(...d.fumaca).applyMatrix4(g.matrixWorld); emitP(smoke, v2.x, v2.y, v2.z, .1); } }
    tickP(mist, dt, .35); tickP(smoke, dt, .5);
    // telas: acesas e em movimento só com alguém trabalhando nelas
    animarTelas(S, dt);
    const tr = S.trainings.find(x => x.status === 'rodando'); for (const h of holos) if (tr || emUso.has(h.grupo) || !h.tt) { h.tt = (h.tt || 0) + dt; holoTick(h, h.tt, tr); } for (const s of spins) s.rotation.y += dt * .5;
    for (const l of labels) { if (l.mod) { const tx = `${MODULES[l.mod.t].n}: ${calendarDuration(l.mod.wait||0)}`; if (l.el.textContent !== tx) l.el.textContent = tx; } project(l.el, l.pos); }
    if ((floorT -= dt) <= 0) { floorT = overlay === 'normal' ? 99 : 1.5; pintarMapa(st); }
    alertLabels(S, st);
  }
  let alertEls = []; function alertLabels(S, st) {
    const want = []; if (st.live.hot) want.push(['Desligamento térmico', 0, 3.6, 0]); else if (st.live.room > 34) want.push([`${Math.round(st.live.room)} °C`, 0, 3.6, 0]); if (st.live.out) want.push(['Queda de energia', 2, 3.6, 0]); if (st.live.over) want.push(['Potência insuficiente', -2, 3.6, 0]);
    const security=(S.securityLog||[]).find(e=>e.site===st.id&&e.kind&&e.kind!=='digital'&&S.hour-e.hour<6);
    if(security){const g=gates[0]?.g;want.push(['Incidente de segurança',g?.position.x??0,2.6,g?.position.z??(H/2-.7)]);}
    if(st.live.secUntil>S.hour)want.push(['Interrupção digital',-2,3.3,1]);
    for (const v of st.servers) if (v.state === 'falha') { const g = modG.get(v.mod); if (g) want.push([`${v.name} em falha`, g.position.x, 2.9, g.position.z]); }
    while (alertEls.length < want.length) alertEls.push(lbl('', 'alert')); alertEls.forEach((e, i) => { const w = want[i]; e.style.display = w ? '' : 'none'; if (w) { const tx = '⚠ ' + w[0]; if (e.textContent !== tx) e.textContent = tx; project(e, v2.set(w[1], w[2], w[3])); } });
  }
  const v3 = V(0, 0, 0); function project(el, pos) { v3.copy(pos).project(camera); const on = v3.z < 1 && Math.abs(v3.x) < 1.1 && Math.abs(v3.y) < 1.1 && view === 'site'; el.style.visibility = on ? 'visible' : 'hidden'; if (on) { el.style.left = ((v3.x + 1) / 2 * innerWidth) + 'px'; el.style.top = ((1 - v3.y) / 2 * innerHeight) + 'px'; } }

  // ---------- seleção e construção
  const mira = e => { const r = renderer.domElement.getBoundingClientRect(); ptr.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); };
  function pick(e) {
    mira(e); if (view === 'globe') return globe.pick(ptr); ray.setFromCamera(ptr, camera); const hit = ray.intersectObjects(pickables, true)[0]; if (!hit) return null;
    let o = hit.object; while (o && !o.userData.pick) o = o.parent; return o ? { ...o.userData.pick, point: hit.point } : null;
  }
  function floorCell(e) { mira(e); ray.setFromCamera(ptr, camera); const p = V(0, 0, 0); if (!ray.ray.intersectPlane(new THREE.Plane(EIXO_Y, 0), p)) return null; return [p.x + W / 2, p.z + H / 2]; }
  function setBuild(t, move) {
    if (ghost) { root?.remove(ghost); soltar(ghost); ghost = null; }
    const same=build?.t===t&&build?.move===move, existing=move?st0()?.mods.find(m=>m.id===move):null;
    build=t?(same?build:{t,r:existing?.r??0,move,cell:null,manualCell:null,manualNext:false}):null; U.uGrade.value = build ? .8 : 0; if (!t || !root) return;
    ghost = new THREE.Group(); const k = new Lote(); BUILD[t]?.(k, dados('fantasma')); for (const q of ['op', 'fo', 'vd', 'tl']) { const g = k.geometria(q); if (g) ghost.add(new THREE.Mesh(g, FANTASMA)); } const [w, h] = dims(t, 0);
    const pad = new THREE.Mesh(new THREE.PlaneGeometry(w, h), solto(new THREE.MeshBasicMaterial({ color: 0x59d39a, transparent: true, opacity: .3, depthWrite: false }))); pad.rotation.x = -Math.PI / 2; pad.position.y = .025; ghost.add(pad); ghost.userData.pad = pad; root.add(ghost); ghost.rotation.y = -build.r * Math.PI / 2; if (build.cell) updateGhost(build.cell);
  }
  function ghostAt(e) {
    if (!build || !ghost) return null; const c = floorCell(e); if (!c) return null; build.cell = c; return updateGhost(c);
  }
  function updateGhost(c) {
    if (!build || !ghost) return null;
    const S=getS(),st=S.sites.find(s=>s.id===siteId),fp=(nivel===0&&st.patio&&c[0]>W+.5)||nivel==='p'?'p':nivel,dx=desloca(st,fp);
    const [w,h]=dims(build.t,build.r),x=Math.round(c[0]-w/2),y=Math.round(c[1]-h/2);
    const key=[fp,x-dx,y].join(':');
    if(build.manualNext){build.manualCell=key;build.manualNext=false;}
    if(build.manualCell!==key&&(MODULES[build.t]?.fence||build.t==='seguranca'))build.r=fenceRotation(build.t,build.r,st.mods,x-dx,y,fp,build.move);
    build.key=key;
    if(isFence(build.t)){
      const candidate={id:build.move||'preview',t:build.t,r:build.r,x:x-dx,y,f:fp};
      const paths=fenceLocalPlan(candidate,st.mods.filter(m=>m.id!==build.move)),shape=JSON.stringify(paths);
      if(ghost.userData.fenceKey!==shape){
        for(const child of [...ghost.children])if(child!==ghost.userData.pad){ghost.remove(child);child.geometry?.dispose();}
        const k=new Lote(),d=dados('fantasma');d.fencePaths=paths;BUILD[build.t](k,d);
        for(const q of ['op','fo','vd','tl']){const g=k.geometria(q);if(g)ghost.add(new THREE.Mesh(g,FANTASMA));}
        ghost.userData.fenceKey=shape;
      }
    }
    const ok=nivel!=='f'&&fits(st,build.t,x-dx,y,build.r,build.move,fp),k=ok?0x59d39a:0xff5050;
    ghost.position.copy(cell2w(x+w/2,y+h/2));ghost.rotation.y=-build.r*Math.PI/2;FANTASMA.uniforms.c.value.set(k);ghost.userData.pad.material.color.set(k);
    return {x:x-dx,y,r:build.r,f:fp,ok};
  }

  // ---------- laço
  let nevoeiro = 0, view = 'site', running = true, focus = null, tempo = 0, desl = 0, deslA = 0, noMenu = false, voo = null, sel = null;
  /** Avança a animação em dt segundos e desenha um quadro */
  function passo(dt) {
    const activeDt = opts.paused ? 0 : dt; tempo += activeDt; if (view === 'globe') { globe.frame(activeDt, tempo); return; }
    if (Math.abs(deslA - desl) > .3) { desl += (deslA - desl) * (1 - Math.exp(-dt * 7)); enquadrar(); }
    if (voo) { voo.t = Math.min(1, voo.t + dt / voo.d); const k = 1 - Math.pow(1 - voo.t, 4); camera.position.lerpVectors(voo.de, voo.para, k).applyAxisAngle(EIXO_Y, (1 - k) * voo.giro); if (voo.t >= 1) voo = null; }
    if (noMenu && !opts.reduce) camera.position.applyAxisAngle(EIXO_Y, dt * .035);
    if (focus) { v2.copy(focus).sub(ctl.target).multiplyScalar(Math.min(1, dt * 5)); ctl.target.add(v2); camera.position.add(v2); if (ctl.target.distanceTo(focus) < .05) focus = null; } ctl.update();
    const dist = camera.position.distanceTo(ctl.target), tam = Math.max(W, H); scene.fog.near = dist + tam * (.55 - nevoeiro * 1.05); scene.fog.far = dist + tam * .9 + 42 - nevoeiro * (31 + tam * .25);
    // paredes e prédios só do lado oposto à câmera
    const lado = (camera.position.x > 0 ? 1 : 0) + (camera.position.z > 0 ? 2 : 0); if (cen) cen.lados.forEach((g, i) => { const v = i === 0 ? camera.position.z > 0 : i === 1 ? camera.position.x > 0 : i === 2 ? camera.position.z <= 0 : camera.position.x <= 0; g.visible = v && nivel !== -1 && !['r','p','f'].includes(nivel); g.userData.fora.visible = v; if (bloco?.lados) bloco.lados[i].visible = v; if (i === 0 && bloco?.porta) bloco.porta.visible = v; });
    if (lado !== ladoAtual && placa) { ladoAtual = lado; const f = camera.position.z > 0 ? 0 : 2; cen.lados[f].add(placa); const z = H / 2 - (st0()?.type === 'datacenter' ? .13 : .08); placa.position.z = f ? z : -z; placa.rotation.y = f ? Math.PI : 0; }
    if (activeDt > 0) { animate(tempo, activeDt); updateActors(activeDt, tempo); }
    else {
      const st = st0();
      if (st && (lastLightRegion!==st.region || lastLightHour!==getS().hour || salto)) animarAmbiente(getS(),st,0);
      if (st) alertLabels(getS(), st);
      for (const l of labels) project(l.el, l.pos);
      for (const w of walkers.values()) if (w.lbl) project(w.lbl, v2.copy(w.g.position).setY(w.g.position.y + .42));
      for (const c of crowd) if (c.lbl) project(c.lbl, v2.copy(c.g.position).setY(2.15));
    }
    if(!noMenu) departmentLabels(getS());
    if (!noMenu) presentDeliveries(deliveryDelta(activeDt,opts.simulationSpeed??1)); animarMarcas(activeDt);
    skyCycle.mesh.position.copy(camera.position);
    if (reflexo && cen && root) reflexo.render(camera, [cen.piso, bloco?.piso, manchas].filter(Boolean)); if (pos) pos.render(); else renderer.render(scene, camera);
  }
  const enquadrar = () => { const w = el.clientWidth, h = el.clientHeight; if (Math.abs(desl) < .5) camera.clearViewOffset(); else camera.setViewOffset(w, h, -desl, 0, w, h); };
  const soltaVoo = () => { voo = null; }; renderer.domElement.addEventListener('pointerdown', soltaVoo); renderer.domElement.addEventListener('wheel', soltaVoo, { passive: true });
  const st0 = () => getS().sites.find(s => s.id === siteId);
  function frame() {
    if (!running) return; requestAnimationFrame(frame); const now = performance.now(), fdt = now - lastFrame; lastFrame = now; fpsAcc += fdt; fpsN++; maxGap = Math.max(maxGap, fdt);
    if (fpsAcc > 2000) { const fps = 1000 * fpsN / fpsAcc, throttled = maxGap > 250 || document.hidden; maxGap = 0; world.fps = fps; if (throttled) lowFps = 0; else if (opts.auto && fps < 26 && ++lowFps > 2) { lowFps = 0; const ks = Object.keys(QUALITY), i = ks.indexOf(opts.quality); if (i > 0) { opts.quality = ks[i - 1]; setQuality(opts.quality); opts.onQuality?.(opts.quality); } } else if (fps >= 26) lowFps = 0; fpsAcc = fpsN = 0; }
    passo(Math.min(.1, fdt / 1000));
  }
  const world = {
    renderer, camera, scene, controls: ctl, fps: 60, setQuality, resize, rebuild, passo, syncActors, deliveryLocked, resetDeliveries() { deliveryQueue.clear(); lightningQueue.clear(); lastLightHour=-1; salto=true; abandonDelivery(); }, pick, floorCell, setBuild, ghostAt, get build() { return build; }, rotateBuild() { if (!build) return; if(build.key)build.manualCell=build.key;else build.manualNext=true; build.r = (build.r + 1) % 4; if (ghost) { if (build.cell) updateGhost(build.cell); else ghost.rotation.y = -build.r * Math.PI / 2; } },
    show(id) { if (id !== siteId) { abandonDelivery(); siteId = id; nivel = 0; salto = true; rebuild(); this.frameSite(); } else rebuild(); }, get site() { return siteId; },
    frameSite() { const ex = nivel!=='r'&&st0()?.patio ? st0().patio + 1 : 0, d = Math.max(W + ex * .7, H) * (camera.aspect < 1.2 ? Math.min(1.9, 1.2 / camera.aspect) : 1), p = V(d * .98 + ex * .35, d * .98, d * 1.02); ctl.target.set(nivel==='p' ? W/2+1+(ex-1)/2 : nivel==='r'?0:ex*.35, 0, 0); if(nivel==='p')p.x+=W/2+1+(ex-1)/2; focus = null; if (opts.reduce) camera.position.copy(p); else { voo = { t: 0, d: 1.7, de: p.clone().multiplyScalar(1.32).setY(p.y * 1.75), para: p, giro: -.3 }; camera.position.copy(voo.de); } ctl.update(); },
    /** Centraliza a cena px à direita (ou à esquerda, se negativo) do meio da tela */
    deslocar(px, ja) { deslA = px; if (ja) { desl = px; enquadrar(); } }, menu(on) { noMenu = on; ctl.enabled = !on; },
    selecionar(p) { sel = p && (p.kind === 'mod' || p.kind === 'person' || p.kind === 'agent') ? { ...p, t: 0 } : null; if (sel?.kind === 'person') { const w = walkers.get(sel.id); if (w) w.aceno = 2.2; } },
    focusOn(kind, id) { const g = kind === 'mod' ? modG.get(id) : walkers.get(id)?.g; if (g) focus = g.position.clone().setY(0); },
    setView(v) { if(v==='globe')abandonDelivery(); view = v; labelsEl.style.display = v === 'site' ? '' : 'none'; ctl.enabled = v === 'site'; if (v === 'globe') globe.refresh(); else globe.hide(); }, get view() { return view; },
    /** Apoio a testes: quem está com o corpo dentro de um objeto sem estar sentando, sentado ou levantando */
    colisoes() { const r = []; for (const [id, w] of walkers) if (w.kind !== 'a' && !w.trans && !(w.lugar && !w.path.length) && nav.custo(w.g.position.x, w.g.position.z) >= 90) r.push(id); const l = [...walkers.values()].filter(w => w.kind !== 'a'); let pares = 0; for (let i = 0; i < l.length; i++) for (let j = 0; j < i; j++) if (l[i].g.position.distanceTo(l[j].g.position) < .24) pares++; return { dentro: r, pares, andando: l.filter(w => w.path.length).length, sentados: l.filter(w => w.sentado).length, rua: cen.peds.filter(p => cen.calcada.custo(p.g.position.x, p.g.position.z) === 90).length, praca: crowd.filter(c => cen.praca.custo(c.g.position.x, c.g.position.z) === 90).length }; },
    /** Nível em vista: -1, 0, 1.. ou 'f' (prédio inteiro por fora) */
    get nivel() { return nivel; }, setNivel(n) { if (n === nivel) return; const old=nivel; if(![0,'p','f'].includes(n))abandonDelivery(); nivel=n; if(build?.move){build.cell=null;}else if(build){build=null;ghost=null;U.uGrade.value=0;} rebuild(); if(['p','r','f'].includes(n)||['p','r','f'].includes(old))this.frameSite(); },
    /** Aparência do tempo agora, para o som e os testes */
    get tempo() { return est; }, get nav() { return nav; }, get atores() { return walkers; },
    setOverlay(o) { overlay = o; floorT = 0; }, get overlay() { return overlay; }, globe,
    stop() { running = false; }, start() { if (!running) { running = true; lastFrame = performance.now(); frame(); } },
  };
  setQuality(opts.quality); frame();
  return world;
}

