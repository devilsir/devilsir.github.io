import * as THREE from '../../../vendor/three.module.js';
import { criarExplorador, EPIS } from '../explorador_quimicraft.js';

const MOVIMENTO = { w: 'n', arrowup: 'n', s: 's', arrowdown: 's', a: 'o', arrowleft: 'o', d: 'l', arrowright: 'l' };
const MARGEM = .25;
const POSICAO_INICIAL = [2.68, 0, 3.23];

export class ExploracaoLab {
  constructor(app, cena, bloqueios) {
    this.app = app;
    this.cena = cena;
    this.bloqueios = bloqueios;
    this.ativo = false;
    this.comandos = new Set();
    this.pos = new THREE.Vector3(...POSICAO_INICIAL);
    this.alvo = new THREE.Vector3();
    this.aux = new THREE.Vector3();
    this.registros = [];
    this.ultimoAlvo = '';
    this.ultimoUso = -Infinity;

    window.addEventListener('keydown', (e) => {
      if (!this.emCena() || e.target?.closest?.('input, select, textarea, [contenteditable]') || document.querySelector('dialog[open], #modal:not([hidden])')) return;
      const tecla = e.key.toLowerCase();
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      if (MOVIMENTO[tecla]) {
        this.comandos.add(tecla);
      } else if (tecla === 'e' && !e.repeat) this.usar();
      else if (tecla === 'escape' && !this.app.lab3d?.st.segurando) this.alternar(false);
      else return;
      e.preventDefault();
      e.stopPropagation();
    }, true);
    window.addEventListener('keyup', e => this.comandos.delete(e.key.toLowerCase()));
    window.addEventListener('blur', () => this.comandos.clear());
    document.addEventListener('visibilitychange', () => this.comandos.clear());
  }

  emCena() { return this.ativo && this.app.local === 'lab'; }

  alternar(ativo = !this.ativo, { focar = true } = {}) {
    if (this.ativo === ativo) return;
    const { motor } = this.app;
    this.ativo = ativo;
    this.comandos.clear();
    this.ultimoAlvo = '';
    this.proximoAlvo = 0;
    if (ativo) {
      if (!this.rig) {
        this.rig = criarExplorador(this.app.jogo?.dados.personagem);
        this.rig.root.scale.setScalar(.85);
        this.rig.root.traverse(o => { if (o.isMesh) o.userData.ignorarRaio = true; });
        this.cena.add(this.rig.root);
      }
      this.rig.root.visible = true;
      this.rig.root.position.copy(this.pos);
      Object.assign(motor.desejo.orb, this.visao ?? { theta: 0, phi: 1.03, raio: 3.45 });
      this.rig.root.rotation.y = motor.desejo.orb.theta;
      this.reverAparencia();
      this.registrarAlvos();
      this.antesQuadro({ dt: 0, t: motor.anim.t });
      motor.irPara({ alvo: motor.desejo.alvo, ...motor.desejo.orb }, true);
      this.app.lab?.mudarExploracao();
      if (focar) motor.renderer.domElement.focus({ preventScroll: true });
    } else {
      this.visao = { ...motor.desejo.orb };
      if (this.rig) this.rig.root.visible = false;
      if (focar && this.app.local === 'lab') motor.irPara(this.app.lab3d.cameras.geral);
      this.app.lab?.mudarExploracao();
    }
    motor.renderer.domElement.setAttribute('aria-label', ativo ? 'Laboratório em terceira pessoa. WASD ou setas para andar. E para usar o objeto próximo.' : 'Cena 3D da estação. Use as setas para girar, + e − para aproximar.');
  }

  reverAparencia() { this.rig?.aplicar(this.app.jogo?.dados.personagem); }

  registrarAlvos() {
    const registros = [];
    this.cena.traverse(obj => {
      const inter = obj.userData.interacao;
      if (inter?.alvoDestaque === obj && inter.acao) registros.push({ obj, inter });
    });
    this.registros = registros;
  }

  moverToque(tecla, pressionado) {
    if (pressionado) this.comandos.add(tecla);
    else this.comandos.delete(tecla);
  }

  equipar(id) {
    const p = this.app.jogo?.dados.personagem;
    if (!p || !EPIS[id]) return false;
    const vestir = !p.epis[id];
    const epis = { ...p.epis, [id]: vestir };
    if (vestir && id === 'pff') epis.mascara = false;
    if (vestir && id === 'mascara') epis.pff = false;
    this.app.jogo.ajustarPersonagem({ epis });
    this.app.lab?.avisar(`${EPIS[id]} ${vestir ? 'em uso' : 'guardado(a)'}.`);
    return vestir;
  }

  procurarAlvo() {
    const theta = this.rig.root.rotation.y;
    let melhor = null, pontuacao = 2.70;
    for (const { obj, inter } of this.registros) {
      if (!this.app.motor._visivelNaCena(obj)) continue;
      obj.getWorldPosition(this.aux);
      const dx = this.aux.x - this.pos.x;
      const dz = this.aux.z - this.pos.z;
      const distancia = Math.hypot(dx, dz);
      if (distancia > 1.55 || this.aux.y > 2.2 || this.aux.y < -.1) continue;
      const frente = -(dx * Math.sin(theta) + dz * Math.cos(theta));
      if (frente < -.31) continue;
      const custo = distancia + Math.abs(this.aux.y - 1.12) * .33 + Math.abs(dx * Math.cos(theta) - dz * Math.sin(theta)) * .4;
      if (custo >= pontuacao) continue;
      pontuacao = custo;
      melhor = { obj, inter };
    }
    return melhor;
  }

  usar() {
    const alvo = this.procurarAlvo();
    if (!alvo) { this.app.lab?.avisar('Aproxime-se do equipamento ou do EPI e olhe para ele.'); return; }
    this.ultimoUso = this.app.motor.anim.t;
    this.app.lab?.cliqueInstrumento({ interacao: alvo.inter }, alvo.obj, { button: 0 });
  }

  podeAndar(x, z) {
    return x > -8.48 && x < 8.48 && z > -3.87 && z < 6.22 && !this.bloqueios.some(([x0,x1,z0,z1]) =>
      x > x0 - MARGEM && x < x1 + MARGEM && z > z0 - MARGEM && z < z1 + MARGEM);
  }

  antesQuadro({ dt, t }) {
    if (!this.emCena() || !this.rig) return;
    const motor = this.app.motor;
    const orb = motor.desejo.orb;
    const theta = orb.theta;
    if (Math.abs(theta - (this.anguloCamera ?? theta)) > .003) this.rig.root.rotation.y = theta;
    this.anguloCamera = theta;
    const dir = new Set([...this.comandos].map(t => MOVIMENTO[t]));
    const lado = Number(dir.has('l')) - Number(dir.has('o'));
    const frente = Number(dir.has('n')) - Number(dir.has('s'));
    let velocidade = 0;
    if (lado || frente) {
      const escala = 1.72 * dt / Math.hypot(lado, frente);
      const dx = (lado * Math.cos(theta) - frente * Math.sin(theta)) * escala;
      const dz = (-lado * Math.sin(theta) - frente * Math.cos(theta)) * escala;
      if (this.podeAndar(this.pos.x + dx, this.pos.z)) { this.pos.x += dx; velocidade += Math.abs(dx); }
      if (this.podeAndar(this.pos.x, this.pos.z + dz)) { this.pos.z += dz; velocidade += Math.abs(dz); }
      if (velocidade > 0) this.rig.root.rotation.y = Math.atan2(-dx,-dz);
    }
    this.rig.root.position.copy(this.pos);
    this.rig.animar(dt, t, dt ? velocidade / dt : 0, t - this.ultimoUso < .26);
    this.alvo.set(this.pos.x - Math.sin(theta)*.47 + Math.cos(theta)*.37, 1.03, this.pos.z - Math.cos(theta)*.47 - Math.sin(theta)*.37);
    motor.desejo.alvo.copy(this.alvo);
    orb.raio = THREE.MathUtils.clamp(orb.raio, 1.52, 3.75);
    orb.phi = THREE.MathUtils.clamp(orb.phi, .78, 1.38);

    if (t < (this.proximoAlvo ?? 0)) return;
    this.proximoAlvo = t + .15;
    const perto = this.procurarAlvo();
    const titulo = typeof perto?.inter.titulo === 'function' ? perto.inter.titulo() : perto?.inter.titulo;
    if ((titulo || '') !== this.ultimoAlvo) {
      this.ultimoAlvo = titulo || '';
      this.app.lab?.atualizarAlvoExploracao(this.ultimoAlvo);
    }
  }
}
