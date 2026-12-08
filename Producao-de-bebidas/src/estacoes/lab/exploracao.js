import * as THREE from '../../../vendor/three.module.js';
import { criarExplorador, EPIS } from '../explorador_quimicraft.js';

const MOVIMENTO = new Set(['w','arrowup','s','arrowdown','a','arrowleft','d','arrowright','c','shift']);
const MARGEM = .25;
const POSICAO_INICIAL = [2.68, 0, 3.23];
const VISTAS = ['Primeira pessoa', 'Terceira pessoa', 'Vista frontal'];

export class ExploracaoLab {
  constructor(app, cena, bloqueios, opcoes = {}) {
    this.app = app;
    this.cena = cena;
    this.bloqueios = bloqueios;
    this.ativo = false;
    this.comandos = new Set();
    this.opcoes = opcoes;
    this.pos = new THREE.Vector3(...(opcoes.inicio ?? POSICAO_INICIAL));
    this.alvo = new THREE.Vector3();
    this.aux = new THREE.Vector3();
    this.vista = 0;
    this.registros = [];
    this.ultimoAlvo = '';

    this.eventos = new AbortController();
    const { signal } = this.eventos;
    this.altura = 1.51;
    this.salto = 0;
    this.velY = 0;
    this.zoom = 1;
    window.addEventListener('keydown', (e) => {
      if (!this.emCena() || e.target?.closest?.('input, select, textarea, [contenteditable]') || document.querySelector('dialog[open], #modal:not([hidden])')) return;
      const tecla = e.key.toLowerCase();
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      if (tecla === ' ' && e.target?.closest?.('button')) return;
      if (MOVIMENTO.has(tecla)) {
        this.comandos.add(tecla);
      } else if (tecla === ' ' && !e.repeat) this.pular();
      else if (tecla === 'z' && !e.repeat) this.alternarZoom();
      else if (tecla === 'v' && !e.repeat) this.alternarCamera();
      else if (tecla === 'e' && !e.repeat) this.usar();
      else if (tecla === 'escape' && this.opcoes.sair) this.opcoes.sair();
      else if (tecla === 'escape' && !this.app.lab3d?.st.segurando) this.alternar(false);
      else return;
      e.preventDefault();
      e.stopPropagation();
    }, { capture:true, signal });
    window.addEventListener('keyup', e => this.comandos.delete(e.key.toLowerCase()), { signal });
    window.addEventListener('blur', () => this.comandos.clear(), { signal });
    document.addEventListener('visibilitychange', () => this.comandos.clear(), { signal });
  }

  emCena() {
    const {motor,local} = this.app;
    return this.ativo && local === (this.opcoes.local ?? 'lab') && !motor?.editorCena && !motor?.pausaCena && !motor?.pausaPorMenu?.();
  }

  descartar() {
    this.eventos.abort();
    this.avatar?.root.removeFromParent();
    this.avatar?.dispose();
  }

  olhar(dx, dy) {
    const orb = this.app.motor.desejo.orb;
    orb.theta -= dx * .004 / this.zoom;
    orb.phi = THREE.MathUtils.clamp(orb.phi - dy * .004 / this.zoom, .16, 2.95);
  }

  aproximar(fator) { this.zoom = THREE.MathUtils.clamp(this.zoom / fator, 1, 2.5); }
  alternarZoom() { this.zoom = this.zoom > 1.1 ? 1 : 1.8; }
  get terceiraPessoa() { return this.vista !== 0; }
  get nomeCamera() { return VISTAS[this.vista]; }
  alternarCamera() {
    if (!this.emCena()) return;
    this.vista = (this.vista + 1) % VISTAS.length;
    if (this.terceiraPessoa && !this.avatar) {
      this.avatar = criarExplorador(this.app.jogo?.dados.personagem);
      this.avatar.root.traverse(o => { o.userData.ignorarRaio = true; });
      this.cena.add(this.avatar.root);
    }
    if (this.avatar) this.avatar.root.visible = this.terceiraPessoa;
    this.rotularCamera();
    this.app.jogo?.renderVisita();
    this.app.motor.renderer.domElement.focus({preventScroll:true});
  }

  rotularCamera() {
    this.app.motor.renderer.domElement.setAttribute('aria-label',this.ativo
      ? `${this.nomeCamera}. WASD para andar, V para alternar câmera, E para usar, C para agachar, Espaço para pular, Z para aproximar.`
      : 'Cena 3D da estação. Use as setas para girar, + e − para aproximar.');
  }
  pular() { if (this.salto === 0 && !this.agachado) this.velY = 3.25; }
  get agachado() { return this.comandos.has('c') || this.comandos.has('shift'); }

  alternar(ativo = !this.ativo, { focar = true } = {}) {
    if (this.ativo === ativo) return;
    const { motor } = this.app;
    this.ativo = ativo;
    this.comandos.clear();
    this.ultimoAlvo = '';
    this.proximoAlvo = 0;
    if (ativo) {
      Object.assign(motor.desejo.orb, this.visao ?? this.opcoes.olharInicial ?? { theta:0, phi:1.61 });
      this.registrarAlvos();
      this.antesQuadro({ dt: 0, t: motor.anim.t });
      if (!this.opcoes.local) this.app.lab?.mudarExploracao();
      if (focar) motor.renderer.domElement.focus({ preventScroll: true });
    } else {
      this.visao = { ...motor.desejo.orb };
      if (this.avatar) this.avatar.root.visible = false;
      if (focar && this.app.local === 'lab') motor.irPara(this.app.lab3d.cameras.geral);
      if (!this.opcoes.local) this.app.lab?.mudarExploracao();
    }
    this.rotularCamera();
  }

  registrarAlvos() {
    const raiz = this.opcoes.alvos ?? (this.opcoes.usar ? null : this.cena);
    if (!raiz) return;
    const registros = [];
    raiz.traverse(obj => {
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
    const theta = this.app.motor.desejo.orb.theta;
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
    if (this.opcoes.usar) return this.opcoes.usar(this.pos);
    const motor = this.app.motor;
    const r = motor.renderer.domElement.getBoundingClientRect();
    const centro = motor.escolherAlvo(r.left + r.width / 2, r.top + r.height / 2);
    if (this.vista !== 2 && centro?.interacao) {
      this.app.lab?.cliqueInstrumento(centro.info, centro.obj, { button:0 });
      return;
    }
    const alvo = this.procurarAlvo();
    if (!alvo) { this.app.lab?.avisar('Aproxime-se do equipamento ou do EPI e olhe para ele.'); return; }
    this.app.lab?.cliqueInstrumento({ interacao: alvo.inter }, alvo.obj, { button: 0 });
  }

  podeAndar(x, z) {
    if (this.opcoes.podeAndar) return this.opcoes.podeAndar(x, z);
    return x > -8.48 && x < 8.48 && z > -3.87 && z < 6.22 && !this.bloqueios.some(([x0,x1,z0,z1]) =>
      x > x0 - MARGEM && x < x1 + MARGEM && z > z0 - MARGEM && z < z1 + MARGEM);
  }

  antesQuadro({ dt, t }, forcar = false) {
    if (!forcar && !this.emCena()) return;
    const motor = this.app.motor;
    const orb = motor.desejo.orb;
    const theta = orb.theta;
    const lado = Number(this.comandos.has('d') || this.comandos.has('arrowright')) - Number(this.comandos.has('a') || this.comandos.has('arrowleft'));
    const frente = Number(this.comandos.has('w') || this.comandos.has('arrowup')) - Number(this.comandos.has('s') || this.comandos.has('arrowdown'));
    let andando = false;
    if (lado || frente) {
      const escala = (this.agachado ? 1.05 : 2.75) * dt / Math.hypot(lado, frente);
      const dx = (lado * Math.cos(theta) - frente * Math.sin(theta)) * escala;
      const dz = (-lado * Math.sin(theta) - frente * Math.cos(theta)) * escala;
      if (Math.abs(dx) > .00001 && this.podeAndar(this.pos.x + dx, this.pos.z)) { this.pos.x += dx; andando = true; }
      if (Math.abs(dz) > .00001 && this.podeAndar(this.pos.x, this.pos.z + dz)) { this.pos.z += dz; andando = true; }
    }
    if (this.velY || this.salto) {
      this.salto = Math.max(0, this.salto + this.velY * dt - 5 * dt * dt);
      this.velY = this.salto > 0 ? this.velY - 10 * dt : 0;
    }
    this.pos.y = this.opcoes.piso?.(this.pos.x,this.pos.z) ?? 0;
    this.pisoCamera = this.opcoes.suavizarPiso ? THREE.MathUtils.damp(this.pisoCamera ?? this.pos.y,this.pos.y,15,dt) : this.pos.y;
    this.altura = THREE.MathUtils.damp(this.altura, this.agachado ? .99 : 1.51, 15, dt);
    motor.camera.position.set(this.pos.x, this.pisoCamera + this.altura + this.salto, this.pos.z);
    this.alvo.set(-Math.sin(orb.phi)*Math.sin(theta), -Math.cos(orb.phi), -Math.sin(orb.phi)*Math.cos(theta));
    if (this.terceiraPessoa && this.avatar) {
      const frontal = this.vista === 2;
      const ladoCamera = frontal ? -1 : 1;
      const dx = Math.sin(theta)*ladoCamera, dz = Math.cos(theta)*ladoCamera;
      let distancia = 0;
      for (let recuo=.17;recuo <= 2.72/Math.sqrt(this.zoom);recuo+=.17) {
        if (!this.podeAndar(this.pos.x+dx*recuo,this.pos.z+dz*recuo)) break;
        distancia = recuo;
      }
      const config = this.app.jogo?.dados.personagem;
      if (config && config !== this.aparencia) { this.avatar.aplicar(config); this.aparencia = config; }
      this.avatar.root.visible = distancia > .58;
      this.avatar.root.position.set(this.pos.x,this.pisoCamera+this.salto,this.pos.z);
      this.avatar.root.rotation.y = theta;
      this.avatar.root.scale.y = this.altura/1.51;
      this.avatar.animar(dt,t,andando ? (this.agachado ? .9 : 2.1) : 0);
      motor.camera.position.x += distancia*dx;
      motor.camera.position.z += distancia*dz;
      motor.camera.position.y += distancia*.25;
      this.aux.set(this.pos.x,this.pisoCamera+this.altura+this.salto-(frontal ? .30 : .54),this.pos.z);
      if (frontal && distancia > .58) motor.camera.lookAt(this.aux);
      else if (frontal) motor.camera.lookAt(this.alvo.add(motor.camera.position));
      else motor.camera.lookAt(this.alvo.multiplyScalar(2.6).add(this.aux));
    } else motor.camera.lookAt(this.alvo.add(motor.camera.position));
    motor.camera.updateMatrixWorld();
    const fov = this.terceiraPessoa ? 57 : 60;
    if (motor.camera.zoom !== this.zoom || motor.camera.fov !== fov) {
      motor.camera.fov = fov;
      motor.camera.zoom = this.zoom;
      motor.camera.updateProjectionMatrix();
    }

    if (this.opcoes.usar) return;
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
