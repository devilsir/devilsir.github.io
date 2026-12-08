// Controlador de interação 3D direta da bancada do laboratório:
// estado físico de objetos móveis (picnômetro, barquinha, portas da balança, item na mão),
// animações de botões/gotas/jatos/cristais/agitação, estabilização ao vivo de sensores e áudio tátil sutil.
import * as THREE from '../../../vendor/three.module.js';
import { material } from '../../render/temas.js';

const V3 = () => new THREE.Vector3();

/** Enquadramentos ideais de câmera para cada estação da bancada (frente ergonômica aos botões e visores). */
export function camerasLab(yb) {
  return {
    geral: { alvo: { x: 0.35, y: yb + 0.68, z: -1.1 }, raio: 7.4, theta: 0, phi: 1.2 },
    porta: { alvo: { x: 0.0, y: 1.35, z: 6.4 }, raio: 4.1, theta: Math.PI, phi: 1.42 },
    chuveiro: { alvo: { x: -7.65, y: 1.2, z: -1.48 }, raio: 3.6, theta: 0.52, phi: 1.3 },
    seguranca: { alvo: { x: 3.45, y: 1.46, z: 5.98 }, raio: 2.5, theta: Math.PI, phi: 1.43 },
    geladeira: { alvo: { x: 6.49, y: 1.02, z: 5.91 }, raio: 2.66, theta: Math.PI + .12, phi: 1.43 },
    pia: { alvo: { x: -3.85, y: yb + 0.18, z: -1.08 }, raio: 1.35, theta: 0.12, phi: 1.1 },
    iodo: { alvo: { x: -3.36, y: yb + 0.08, z: -0.38 }, raio: 0.58, theta: 0.06, phi: 0.96 },
    amostras: { alvo: { x: -2.9, y: yb + 0.12, z: -0.58 }, raio: 1.05, theta: 0.05, phi: 1.08 },
    refrat: { alvo: { x: -1.94, y: yb + 0.08, z: -0.66 }, raio: 0.62, theta: 0.04, phi: 0.98 },
    abbemat: { alvo: { x: -1.64, y: yb + 0.08, z: -0.71 }, raio: 0.58, theta: -0.12, phi: 0.99 },
    ph: { alvo: { x: -0.98, y: yb + 0.2, z: -0.88 }, raio: 0.95, theta: 0.05, phi: 1.14 },
    bureta: { alvo: { x: -0.15, y: yb + 0.29, z: -0.9 }, raio: 1.24, theta: 0.06, phi: 1.22 },
    at: { alvo: { x: -0.15, y: yb + 0.29, z: -0.9 }, raio: 1.24, theta: 0.06, phi: 1.22 },
    av: { alvo: { x: 1.18, y: yb + 0.34, z: -0.96 }, raio: 1.62, theta: 0.06, phi: 1.2 },
    co2: { alvo: { x: 1.62, y: yb + 0.2, z: -0.36 }, raio: 0.68, theta: 0.05, phi: 1.18 },
    picno: { alvo: { x: 2.42, y: yb + 0.16, z: -0.82 }, raio: 1.18, theta: 0.03, phi: 1.08 },
    abv: { alvo: { x: 3.24, y: yb + 0.24, z: -0.9 }, raio: 0.86, theta: 0.18, phi: 1.2 },
    dens: { alvo: { x: 4.12, y: yb + 0.24, z: -0.92 }, raio: 0.92, theta: -0.08, phi: 1.22 },
    reagentes: { alvo: { x: 0.0, y: yb + 1.22, z: -1.72 }, raio: 3.4, theta: 0, phi: 1.4 },
    armarios_inf: { alvo: { x: 0.0, y: 0.48, z: -0.55 }, raio: 4.9, theta: 0, phi: 1.44 },
    capela: { alvo: { x: 6.76, y: 1.46, z: -3.45 }, raio: 3.45, theta: -0.08, phi: 1.33 },
    capela2: { alvo: { x: 7.57, y: 1.44, z: -3.45 }, raio: 2.35, theta: -0.06, phi: 1.33 },
    descarte: { alvo: { x: -5.82, y: 0.55, z: -1.3 }, raio: 1.95, theta: 0.22, phi: 1.18 },
    armario: { alvo: { x: -7.95, y: 1.22, z: 1.42 }, raio: 3.3, theta: 1.45, phi: 1.26 },
    vacuo: { alvo: { x: 7.98, y: yb + 0.34, z: 1.35 }, raio: 3.15, theta: -1.48, phi: 1.24 },
    gcms: { alvo: { x: 3.22, y: yb + 0.36, z: -3.55 }, raio: 2.15, theta: 0.04, phi: 1.26 },
    micro: { alvo: { x: -2.92, y: yb + 0.24, z: -3.55 }, raio: 1.18, theta: 0.12, phi: 1.18 },
    espectro: { alvo: { x: -1.78, y: yb + 0.26, z: -3.55 }, raio: 1.48, theta: -0.08, phi: 1.22 },
    alambique_lab: { alvo: { x: -8.08, y: yb + 0.36, z: 2.92 }, raio: 1.22, theta: 1.38, phi: 1.2 },
  };
}

/** Sintetizador WebAudio leve para feedback tátil de laboratório (cliques, gotas, vidro, bipes). */
class SomLab {
  constructor() {
    this.ativo = true;
    this.ctx = null;
  }
  _ctx() {
    if (!this.ativo || typeof window === 'undefined') return null;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!this.ctx) {
      try { this.ctx = new AC(); } catch { return null; }
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    return this.ctx;
  }
  tocar(tipo) {
    const c = this._ctx();
    if (!c) return;
    try {
      const t0 = c.currentTime;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.connect(gain);
      gain.connect(c.destination);

      if (tipo === 'clique') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(760, t0);
        osc.frequency.exponentialRampToValueAtTime(340, t0 + 0.035);
        gain.gain.setValueAtTime(0.06, t0);
        gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.04);
        osc.start(t0); osc.stop(t0 + 0.045);
      } else if (tipo === 'gota') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, t0);
        osc.frequency.exponentialRampToValueAtTime(1080, t0 + 0.065);
        gain.gain.setValueAtTime(0.055, t0);
        gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.075);
        osc.start(t0); osc.stop(t0 + 0.08);
      } else if (tipo === 'vidro') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1850, t0);
        osc.frequency.exponentialRampToValueAtTime(1420, t0 + 0.09);
        gain.gain.setValueAtTime(0.045, t0);
        gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.1);
        osc.start(t0); osc.stop(t0 + 0.11);
      } else if (tipo === 'bipe') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1320, t0);
        gain.gain.setValueAtTime(0.05, t0);
        gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.13);
        osc.start(t0); osc.stop(t0 + 0.14);
      } else if (tipo === 'jato') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(360, t0);
        osc.frequency.exponentialRampToValueAtTime(640, t0 + 0.16);
        gain.gain.setValueAtTime(0.04, t0);
        gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.18);
        osc.start(t0); osc.stop(t0 + 0.19);
      } else if (tipo === 'po') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(980, t0);
        osc.frequency.exponentialRampToValueAtTime(620, t0 + 0.07);
        gain.gain.setValueAtTime(0.035, t0);
        gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.08);
        osc.start(t0); osc.stop(t0 + 0.085);
      } else if (tipo === 'erro') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(210, t0);
        osc.frequency.linearRampToValueAtTime(160, t0 + 0.14);
        gain.gain.setValueAtTime(0.04, t0);
        gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.16);
        osc.start(t0); osc.stop(t0 + 0.17);
      }
    } catch { /* áudio indisponível */ }
  }
}

export class Lab3D {
  constructor(app, yb = 0.92) {
    this.app = app;
    this.yb = yb;
    this.som = new SomLab();
    this.cameras = camerasLab(yb);
    this.ouvintes = new Set();
    this.circuitos = new Map();

    // Estado interativo da bancada 3D
    this.st = {
      segurando: null, // { tipo, label, cor, amostraId?, reagente?, formula?, valor? }
      // Balança analítica e picnômetro
      balPortaEsq: false,
      balPortaDir: false,
      balPortaTopo: false,
      balNoPrato: null, // 'picnometro' | 'barquinha' | null
      picnoLocal: 'bancada', // 'bancada' | 'balanca' | 'banho'
      balTara: 0,
      balPes: { fl: 0.5, fr: 0.5, rl: 0.5, rr: 0.5 },
      balInstab: 0, // 0..1 decai até estabilizar
      balMassaMostrada: 0,
      balUltimoRegistro: null, // texto curto da última pesagem
      barquinhaVidro: 1.842,
      barquinhaSolido: null, // { reagente, nome, formula, cor, massaG }
      // Timers de animações físicas
      piaJatoT: 0,
      phJatoT: 0,
      refratPipT: 0,
      refratChaveT: 0,
      fenolGotaT: 0,
      buretaEncheT: 0,
      avGotasT: 0,
      mdFervendoT: 0,
      abvBatfoamT: 0,
      abvPinoIdx: -1,
      abvPinoT: 0,
      densQuedaT: 0,
      densAgitaT: 0,
      densTermT: 0,
      iodoGotaT: 0,
      co2AgitaT: 0,
      // Última ação para feedback curto
      ultimoAviso: '',
    };

    // Botões animados em recuo
    this._botoes = new Map();

    // Pool leve de partículas/gotas/cristais 3D + ondas de respingo + física de colisão na mesa
    this.efeitosGrupo = new THREE.Group();
    this.efeitosGrupo.name = 'Efeitos3DLab';
    this._particulas = [];
    this._respingos = [];
    this._corposMesa = [];
    this._criarPoolParticulas();

    // Anel luminoso de alvo válido quando o usuário segura um reagente/amostra
    this._aneis = [];
  }

  on(fn) { this.ouvintes.add(fn); return () => this.ouvintes.delete(fn); }
  notificar() { for (const f of this.ouvintes) f(this); }

  registrarCircuito(id, titulo, tensao) {
    if (!this.circuitos.has(id)) this.circuitos.set(id, { titulo, tensao, ligado: true, aoCortar: [] });
  }

  temEnergia(id) { return this.circuitos.get(id)?.ligado ?? true; }

  alimentar(id, objeto, aoCortar) {
    if (objeto) objeto.userData.circuito = id;
    if (aoCortar) this.circuitos.get(id).aoCortar.push(aoCortar);
  }

  circuitoDoObjeto(objeto) {
    for (let o = objeto; o; o = o.parent) {
      if (o.userData.circuito) return o.userData.circuito;
    }
    return null;
  }

  alternarCircuito(id) {
    const c = this.circuitos.get(id);
    if (!c) return;
    c.ligado = !c.ligado;
    if (!c.ligado) for (const desligar of c.aoCortar) desligar();
    this.app.lab?.atualizarEnergia?.();
    this.som.tocar('clique');
    this.app.lab?.avisar(`${c.titulo} (${c.tensao}) ${c.ligado ? 'energizada' : 'desligada'}.`);
  }

  _criarPoolParticulas() {
    const geoGota = new THREE.SphereGeometry(0.006, 10, 8);
    const geoCristal = new THREE.OctahedronGeometry(0.0046, 0);
    for (let i = 0; i < 40; i++) {
      const m = new THREE.Mesh(i < 26 ? geoGota : geoCristal, material(i < 26 ? 'liquido' : 'cristal', undefined, 0x99dcff));
      m.visible = false;
      m.castShadow = false;
      m.userData.ignorarRaio = true;
      this.efeitosGrupo.add(m);
      this._particulas.push({
        mesh: m,
        tipo: i < 26 ? 'gota' : 'cristal',
        ativo: false,
        t: 0,
        dur: 0.48,
        p0: V3(),
        p1: V3(),
        v0: V3(),
        cor: 0x99dcff,
      });
    }
    // Pool de anéis translúcidos de respingo quando gotas atingem líquidos ou superfícies
    const geoOnda = new THREE.TorusGeometry(0.018, 0.0018, 6, 20);
    for (let i = 0; i < 10; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: 0xd8f3ff, transparent: true, opacity: 0, depthWrite: false });
      const m = new THREE.Mesh(geoOnda, mat);
      m.rotation.x = Math.PI / 2;
      m.visible = false;
      m.userData.ignorarRaio = true;
      this.efeitosGrupo.add(m);
      this._respingos.push({ mesh: m, ativo: false, t: 0, dur: 0.42 });
    }
  }

  /** Registra um objeto móvel na física de superfície da bancada para nunca atravessar o tampo (y >= yMin). */
  registrarCorpoMesa(obj, { getYMin = null, margem = 0.001 } = {}) {
    this._corposMesa.push({ obj, getYMin, margem, box: new THREE.Box3() });
    return obj;
  }

  /** Dispara um respingo concêntrico num ponto 3D. */
  emitirRespingo(pos, cor = 0xd8f3ff) {
    for (const r of this._respingos) {
      if (r.ativo) continue;
      r.ativo = true;
      r.t = 0;
      r.mesh.position.set(pos.x, Math.max(this.yb + 0.004, pos.y), pos.z);
      r.mesh.material.color.setHex(cor);
      r.mesh.scale.setScalar(0.25);
      r.mesh.visible = true;
      return;
    }
  }

  /** Dispara gotas ou cristais com trajetória balística sob gravidade real (g = -9,8 m/s²) e colisão de superfície. */
  emitirParticulas(p0, p1, { tipo = 'gota', cor = 0x99dcff, n = 8, arco = 0.09, dur = 0.44, espalho = 0.014 } = {}) {
    const g = 9.8;
    let lancadas = 0;
    for (const p of this._particulas) {
      if (p.ativo || p.tipo !== tipo) continue;
      p.ativo = true;
      p.t = -lancadas * 0.042;
      p.dur = dur + (lancadas % 3) * 0.04;
      p.cor = cor;
      p.p0.set(
        p0.x + ((lancadas % 3) - 1) * espalho * 0.45,
        Math.max(this.yb + 0.02, p0.y),
        p0.z + (((lancadas * 7) % 3) - 1) * espalho * 0.45,
      );
      p.p1.set(
        p1.x + ((lancadas % 5) - 2) * espalho * 0.5,
        Math.max(this.yb + 0.005, p1.y),
        p1.z + (((lancadas * 3) % 5) - 2) * espalho * 0.5,
      );
      // Velocidade inicial exata para atingir p1 em p.dur sob gravidade real + arco
      const T = p.dur;
      p.v0.set(
        (p.p1.x - p.p0.x) / T,
        (p.p1.y - p.p0.y + 0.5 * g * T * T) / T + arco * 1.4,
        (p.p1.z - p.p0.z) / T,
      );
      p.mesh.material = material(tipo === 'cristal' ? 'cristal' : 'liquido', undefined, cor);
      p.mesh.userData.cor = cor;
      p.mesh.visible = false;
      if (++lancadas >= n) break;
    }
  }

  /** Registra um anel visual sutil num equipamento para indicar onde o item segurado pode ser aplicado. */
  registrarAlvo(obj, { raio = 0.08, y = 0.02, aceita = () => false } = {}) {
    const anel = new THREE.Mesh(
      new THREE.RingGeometry(raio * 0.78, raio, 28),
      new THREE.MeshBasicMaterial({ color: 0x2dd4bf, transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false }),
    );
    anel.rotation.x = -Math.PI / 2;
    anel.position.y = y;
    anel.visible = false;
    anel.userData.ignorarRaio = true;
    obj.add(anel);
    this._aneis.push({ anel, aceita });
    return anel;
  }

  /** Anima o recuo físico de um botão 3D pressionado. */
  pressionarBotao(obj, eixo = 'y', delta = -0.005) {
    this.som.tocar('clique');
    if (!obj) return;
    if (!this._botoes.has(obj)) {
      this._botoes.set(obj, { base: obj.position[eixo], eixo, delta, t: 1 });
    } else {
      const b = this._botoes.get(obj);
      b.t = 1;
    }
  }

  /** Segura um item/reagente/amostra na mão virtual. */
  segurar(item) {
    this.st.segurando = item;
    if (item) this.som.tocar('vidro');
    this.notificar();
  }

  soltar() {
    if (!this.st.segurando) return;
    this.st.segurando = null;
    this.som.tocar('clique');
    this.notificar();
  }

  // ---------------- Dinâmica real da balança analítica 0,0001 g ----------------

  massaRealNoPrato() {
    const I = this.app.inst;
    const s = this.st;
    if (s.balNoPrato === 'picnometro') {
      const P = I.picno;
      if (!P.s.conteudo) return P.massaVidro;
      let m = P.massaVidro + P.vol * P.rhoConteudo();
      if (P.s.bolha) m -= 0.015;
      return m;
    }
    if (s.balNoPrato === 'barquinha') {
      return s.barquinhaVidro + (s.barquinhaSolido?.massaG || 0);
    }
    return 0;
  }

  agitarBalanca(intensidade = 1) {
    this.st.balInstab = Math.min(1.4, Math.max(this.st.balInstab, intensidade));
  }

  tararBalanca() {
    const real = this.massaRealNoPrato();
    this.st.balTara = real;
    this.agitarBalanca(0.55);
    this.som.tocar('bipe');
    this.notificar();
    return real;
  }

  /** Retorna erro angular de nivelamento dos 4 pés reguláveis da balança analítica. */
  desnivelBalanca() {
    const p = this.st.balPes || { fl: 0.5, fr: 0.5, rl: 0.5, rr: 0.5 };
    const dx = ((p.fr + p.rr) - (p.fl + p.rl)) * 0.5;
    const dz = ((p.rl + p.rr) - (p.fl + p.fr)) * 0.5;
    return { dx, dz, mag: Math.hypot(dx, dz), desnivelada: Math.hypot(dx, dz) > 0.14 };
  }

  /** Gira um pé regulável da balança (sobe/desce rosca) e atualiza a inclinação + bolha traseira. */
  ajustarPeBalanca(chave, delta) {
    const p = (this.st.balPes ||= { fl: 0.5, fr: 0.5, rl: 0.5, rr: 0.5 });
    p[chave] = Math.max(0, Math.min(1, (p[chave] ?? 0.5) + delta));
    this.agitarBalanca(0.35);
    this.som.tocar('clique');
    this.notificar();
    return p[chave];
  }

  /** Nivela automaticamente os 4 pés reguláveis centralizando a bolha no nível traseiro. */
  nivelarBalanca() {
    this.st.balPes = { fl: 0.5, fr: 0.5, rl: 0.5, rr: 0.5 };
    this.agitarBalanca(0.45);
    this.som.tocar('bipe');
    this.notificar();
  }

  /** Retorna leitura atual do visor LCD 3D da balança (com oscilação de estabilização, desnível dos pés e corrente de ar). */
  leituraBalanca(t = 0) {
    const s = this.st;
    const portaAberta = s.balPortaEsq || s.balPortaDir || s.balPortaTopo;
    const niv = this.desnivelBalanca();
    const realLiquida = this.massaRealNoPrato() - s.balTara;
    let osc = 0;
    if (s.balInstab > 0.02) {
      osc += Math.sin(t * 27) * 0.014 * s.balInstab + Math.cos(t * 17) * 0.008 * s.balInstab;
    }
    if (portaAberta && s.balNoPrato) {
      osc += Math.sin(t * 7.3) * 0.0018 + Math.cos(t * 11.1) * 0.0011;
    }
    const erroNivel = niv.desnivelada ? (niv.dx - niv.dz) * 0.018 * (1 + Math.abs(realLiquida) * 0.02) : 0;
    const valor = realLiquida + osc + erroNivel;
    const estavel = s.balInstab <= 0.05 && !(portaAberta && s.balNoPrato) && !niv.desnivelada;
    return {
      valor,
      texto: `${valor >= 0 ? '' : '-'}${Math.abs(valor).toFixed(4)} g`,
      estavel,
      portaAberta,
      desnivelada: niv.desnivelada,
      tarada: Math.abs(s.balTara) > 0.0001,
    };
  }

  /** Coloca ou retira o picnômetro na balança / banho / bancada. */
  moverPicnometro(destino) {
    const s = this.st;
    if (destino === 'balanca') {
      if (s.balNoPrato !== 'picnometro') s.balTara = 0;
      s.balNoPrato = 'picnometro';
      s.picnoLocal = 'balanca';
      this.agitarBalanca(1.0);
      this.som.tocar('vidro');
    } else if (destino === 'banho') {
      if (s.balNoPrato === 'picnometro') { s.balNoPrato = null; s.balTara = 0; this.agitarBalanca(0.6); }
      s.picnoLocal = 'banho';
      this.som.tocar('jato');
    } else {
      if (s.balNoPrato === 'picnometro') { s.balNoPrato = null; s.balTara = 0; this.agitarBalanca(0.6); }
      s.picnoLocal = 'bancada';
      this.som.tocar('vidro');
    }
    this.notificar();
  }

  /** Coloca ou retira a barquinha de pesagem de reagentes sólidos na balança. */
  alternarBarquinhaNaBalanca() {
    const s = this.st;
    if (s.balNoPrato === 'barquinha') {
      s.balNoPrato = null;
      s.balTara = 0;
      this.agitarBalanca(0.6);
      this.som.tocar('vidro');
    } else {
      if (s.balNoPrato === 'picnometro') s.picnoLocal = 'bancada';
      s.balNoPrato = 'barquinha';
      s.balTara = 0;
      this.agitarBalanca(0.85);
      this.som.tocar('vidro');
    }
    this.notificar();
  }

  /** Adiciona uma espátula (~0,50 g) do reagente sólido segurado na barquinha. */
  adicionarSolidoBarquinha(reagenteInfo, posOrigem, posDestino) {
    const s = this.st;
    const porcao = 0.48 + ((Math.sin(performance.now() * 0.013) + 1) * 0.022);
    if (!s.barquinhaSolido || s.barquinhaSolido.reagente !== reagenteInfo.reagente) {
      s.barquinhaSolido = { ...reagenteInfo, massaG: porcao };
    } else {
      s.barquinhaSolido.massaG = Math.min(12, s.barquinhaSolido.massaG + porcao);
    }
    if (s.balNoPrato === 'barquinha') this.agitarBalanca(0.95);
    this.som.tocar('po');
    if (posOrigem && posDestino) {
      this.emitirParticulas(posOrigem, posDestino, { tipo: 'cristal', cor: reagenteInfo.cor || 0xf4f8ff, n: 10, arco: 0.08, dur: 0.42 });
    }
    this.notificar();
    return s.barquinhaSolido.massaG;
  }

  limparBarquinha() {
    this.st.barquinhaSolido = null;
    if (this.st.balNoPrato === 'barquinha') this.agitarBalanca(0.7);
    this.st.piaJatoT = 1.1;
    this.som.tocar('jato');
    this.notificar();
  }

  // ---------------- Tick por quadro (física visual + sensores ao vivo) ----------------

  tick(anim) {
    const dt = anim?.dt ?? 0.016;
    const t = anim?.t ?? 0;
    const s = this.st;
    const I = this.app.inst;

    // 1) Decaimento dos temporizadores visuais
    const timers = ['piaJatoT', 'phJatoT', 'refratPipT', 'refratChaveT', 'fenolGotaT', 'buretaEncheT', 'avGotasT', 'mdFervendoT', 'abvBatfoamT', 'abvPinoT', 'densQuedaT', 'densAgitaT', 'densTermT', 'iodoGotaT', 'co2AgitaT'];
    for (const k of timers) {
      if (s[k] > 0) s[k] = Math.max(0, s[k] - dt);
    }
    if (s.balInstab > 0) s.balInstab = Math.max(0, s.balInstab - dt * 1.45);

    // 2) Recuo dos botões 3D
    for (const [obj, b] of this._botoes) {
      b.t = Math.max(0, b.t - dt * 6.5);
      obj.position[b.eixo] = b.base + Math.sin(b.t * Math.PI) * b.delta;
      if (!b.t) this._botoes.delete(obj);
    }

    // 3) Partículas sob gravidade real com colisão rígida no tampo da mesa e respingo ao atingir alvo
    const gGrav = 9.8;
    for (const p of this._particulas) {
      if (!p.ativo) continue;
      p.t += dt;
      if (p.t < 0) { p.mesh.visible = false; continue; }
      const u = p.t / p.dur;
      const yFis = p.p0.y + p.v0.y * p.t - 0.5 * gGrav * p.t * p.t;
      const yChao = Math.max(this.yb + 0.004, p.p1.y);
      if (u >= 1 || (p.t > p.dur * 0.45 && yFis <= yChao)) {
        if (p.tipo === 'gota') this.emitirRespingo(p.p1, p.cor);
        p.ativo = false;
        p.mesh.visible = false;
        continue;
      }
      p.mesh.visible = true;
      p.mesh.position.set(
        p.p0.x + p.v0.x * p.t,
        Math.max(this.yb + 0.005, yFis),
        p.p0.z + p.v0.z * p.t,
      );
      if (p.tipo === 'cristal') {
        p.mesh.rotation.set(t * 9, t * 6.5, 0);
      } else {
        const vy = p.v0.y - gGrav * p.t;
        p.mesh.scale.set(0.85, 1 + Math.min(0.9, Math.abs(vy) * 0.35), 0.85);
      }
    }

    // 3b) Ondas concêntricas de respingo líquido
    for (const r of this._respingos) {
      if (!r.ativo) continue;
      r.t += dt;
      const u = r.t / r.dur;
      if (u >= 1) { r.ativo = false; r.mesh.visible = false; continue; }
      r.mesh.scale.setScalar(0.3 + u * 2.1);
      r.mesh.material.opacity = (1 - u) * 0.65;
    }

    // 4) Anéis pulsantes nos alvos compatíveis com o item segurado
    for (const item of this._aneis) {
      const ok = !!s.segurando && item.aceita(s.segurando);
      item.anel.visible = ok;
      if (ok) {
        const pulso = 0.55 + 0.35 * Math.sin(t * 5.2);
        item.anel.material.opacity = pulso;
        const sc = 0.96 + 0.08 * Math.sin(t * 5.2);
        item.anel.scale.set(sc, sc, 1);
      }
    }

    // 5) Dinâmica ao vivo de sensores (somente em tempo real; não altera quadros congelados do Remotion)
    if (anim?.frameFixo == null && dt > 0) {
      // pHmetro estabiliza naturalmente enquanto o eletrodo está imerso
      if (I.ph.ligado && I.ph.imerso && I.ph.t < 30) {
        I.ph.t = Math.min(30, I.ph.t + dt * 4.5);
      }
      // Banho termostático 20 °C resfria o picnômetro suavemente enquanto mergulhado
      if (s.picnoLocal === 'banho' && I.picno.s.T > 20.0) {
        I.picno.s.T = Math.max(20.0, I.picno.s.T - dt * 2.2);
      }
      // ABValuer: aquecimento e bomba de ar progridem ao vivo
      if (I.abv.ligado && I.abv.aquecimentoMin < 5) {
        I.abv.aquecimentoMin = Math.min(5, I.abv.aquecimentoMin + dt * 0.95);
      }
      if (I.abv.ligado && I.abv.ar && I.abv.acoplado && I.abv.tAr < 65) {
        const ant = I.abv.tAr;
        I.abv.tAr = Math.min(65, I.abv.tAr + dt * 11.0);
        if (I.abv.frasco?.tipo === 'agua') {
          I.abv.residuo = Math.max(0, I.abv.residuo * Math.pow(0.45, (I.abv.tAr - ant) / 15));
        }
        if (I.abv.frasco && !I.abv.frasco.antiespuma && I.abv.frasco.espuma && ant < 30 && I.abv.tAr >= 30) {
          I.abv.inundado = true;
          I.abv.nota('Espuma subiu pelo canal de medição: sensor molhado!');
          this.som.tocar('erro');
        }
      }
    }
  }

  /** Pós-atualização: impõe colisão física da mesa após todas as animações para nenhum objeto penetrar no tampo. */
  posTick(anim) {
    if (anim?.frameFixo == null && anim?.t < this._proximaColisao) return;
    this._proximaColisao = (anim?.t ?? 0) + .042;
    for (const c of this._corposMesa) {
      if (!c.obj.visible) continue;
      const pisoY = c.getYMin ? c.getYMin() : this.yb;
      c.obj.updateWorldMatrix(true, true);
      c.box.setFromObject(c.obj);
      if (!c.box.isEmpty() && c.box.min.y < pisoY + c.margem) {
        c.obj.position.y += (pisoY + c.margem) - c.box.min.y;
      }
    }
  }
}
