import * as THREE from '../../../vendor/three.module.js';
import * as avatares from '../explorador_quimicraft.js';
import { NIVEL_PISCINA, poseNado } from '../piscina_exploracao.js';
const {criarExplorador,EPIS}=avatares;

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
    this.modoCorrida=false;
    this.toque = new THREE.Vector2();
    this.cancelarJoystick=null;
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
    this.mergulhando=false;
    this.poseAquatica={ativaD:true,ativaE:true};
    this.parametrosNado={npcSocial:this.poseAquatica};
    this.zoom = 1;
    window.addEventListener('keydown', (e) => {
      if (!this.emCena() || e.target?.closest?.('input, select, textarea, [contenteditable]') || document.querySelector('dialog[open], #modal:not([hidden])')) return;
      const tecla = e.key.toLowerCase();
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      if (tecla === ' ' && e.target?.closest?.('button')) return;
      if(tecla==='shift'&&this.corridaDisponivel){
        if(!e.repeat)this.alternarCorrida();
      } else if (MOVIMENTO.has(tecla)) {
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
    window.addEventListener('blur', () => this.limparMovimento(), { signal });
    document.addEventListener('visibilitychange', () => this.limparMovimento(), { signal });
  }

  emCena() {
    const {motor,local} = this.app;
    return this.ativo && local === (this.opcoes.local ?? 'lab') && !motor?.editorCena && !motor?.pausaCena && !motor?.pausaPorMenu?.();
  }

  descartar() {
    this.limparMovimento();
    this.eventos.abort();
    this.avatar?.root.removeFromParent();
    this.avatar?.dispose();
    this.app.jogo?.atualizarNadoHud?.('');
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
      ? `${this.nomeCamera}. WASD para andar, ${this.corridaDisponivel ? 'Shift alterna corrida, ' : ''}V para alternar câmera, E para usar, C para agachar, Espaço para ${this.modoNado ? (this.modoNado==='submerso'?'subir à superfície':'mergulhar') : 'pular'}, Z para aproximar.`
      : 'Cena 3D da estação. Use as setas para girar, + e − para aproximar.');
  }
  pular() {
    if(this.opcoes.agua?.(this.pos.x,this.pos.z)?.nado){this.mergulhando=!this.mergulhando;return;}
    if (this.salto === 0 && !this.agachado) this.velY = 3.25;
  }
  get corridaDisponivel() { return this.opcoes.local === 'mercado'; }
  get agachado() { return this.comandos.has('c') || (!this.corridaDisponivel && this.comandos.has('shift')); }
  get correndo() {
    return this.corridaDisponivel && !this.agachado &&
      (this.modoCorrida || this.comandos.has('corrida'));
  }
  alternarCorrida(ativa=!this.modoCorrida) {
    if(!this.corridaDisponivel)return;
    this.modoCorrida=!!ativa;
    this.app.jogo?.atualizarCorridaHud?.(this.modoCorrida);
  }

  alternar(ativo = !this.ativo, { focar = true } = {}) {
    if (this.ativo === ativo) return;
    const { motor } = this.app;
    this.ativo = ativo;
    this.limparMovimento();
    if(!ativo){this.alternarCorrida(false);this.mergulhando=false;if(this.opcoes.agua)this.app.jogo?.atualizarNadoHud?.('');}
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

  limparMovimento() {
    this.comandos.clear();this.toque.set(0,0);
    const cancelar=this.cancelarJoystick;this.cancelarJoystick=null;cancelar?.();
    const cancelarCorrida=this.cancelarCorridaToque;this.cancelarCorridaToque=null;cancelarCorrida?.();
  }

  moverJoystick(lado,frente) {
    if(!Number.isFinite(lado)||!Number.isFinite(frente)){this.toque.set(0,0);return;}
    if((lado||frente)&&!this.emCena())return;
    const m=Math.max(1,Math.hypot(lado,frente));
    this.toque.set(lado/m,frente/m);
  }

  moverToque(tecla, pressionado) {
    if (pressionado && this.emCena()) this.comandos.add(tecla);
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

  podeAndar(x, z, visada=false) {
    if (this.opcoes.podeAndar) return this.opcoes.podeAndar(x, z, visada);
    return x > -8.48 && x < 8.48 && z > -3.87 && z < 6.22 && !this.bloqueios.some(([x0,x1,z0,z1]) =>
      x > x0 - MARGEM && x < x1 + MARGEM && z > z0 - MARGEM && z < z1 + MARGEM);
  }

  antesQuadro({ dt, t }, forcar = false) {
    if (!forcar && !this.emCena()) return;
    const motor = this.app.motor;
    const orb = motor.desejo.orb;
    const theta = orb.theta;
    const tecladoX=Number(this.comandos.has('d')||this.comandos.has('arrowright'))-Number(this.comandos.has('a')||this.comandos.has('arrowleft'));
    const tecladoY=Number(this.comandos.has('w')||this.comandos.has('arrowup'))-Number(this.comandos.has('s')||this.comandos.has('arrowdown'));
    const lado=tecladoX||tecladoY?tecladoX:this.toque.x;
    const frente=tecladoX||tecladoY?tecladoY:this.toque.y;
    const forca=Math.min(1,Math.hypot(lado,frente));
    const nadoInicial=!!this.opcoes.agua?.(this.pos.x,this.pos.z)?.nado;
    const emCorrida=this.correndo&&!nadoInicial;
    let movido=0;
    if (forca && dt>0) {
      const escala=(nadoInicial ? (this.mergulhando?1.42:1.72) : this.agachado ? 1.05 : emCorrida ? 4.25 : 2.75)*dt/Math.max(1,Math.hypot(lado,frente));
      const dx=(lado*Math.cos(theta)-frente*Math.sin(theta))*escala;
      const dz=(-lado*Math.sin(theta)-frente*Math.cos(theta))*escala;
      const nx=this.pos.x,nz=this.pos.z;
      // Em corrida um quadro longo não pode pular paredes finas nem balcões.
      const passos=emCorrida||this.opcoes.agua?Math.max(1,Math.ceil(Math.hypot(dx,dz)/.125)):1;
      const sx=dx/passos,sz=dz/passos;
      for(let i=0;i<passos;i++){
        if(Math.abs(sx)>.00001&&this.podeAndar(this.pos.x+sx,this.pos.z))this.pos.x+=sx;
        if(Math.abs(sz)>.00001&&this.podeAndar(this.pos.x,this.pos.z+sz))this.pos.z+=sz;
      }
      movido=Math.min(1,Math.hypot(this.pos.x-nx,this.pos.z-nz)/(Math.hypot(dx,dz)||1));
    }
    const agua=this.opcoes.agua?.(this.pos.x,this.pos.z);
    const nadando=!!agua?.nado;
    if(!nadando)this.mergulhando=false;
    else this.salto=this.velY=0;
    const modoNado=nadando?(this.mergulhando?'submerso':'superficie'):'';
    if(this.opcoes.agua&&modoNado!==this.modoNado){
      this.modoNado=modoNado;this.app.jogo?.atualizarNadoHud?.(modoNado);this.rotularCamera();
    }
    if (this.velY || this.salto) {
      this.salto = Math.max(0, this.salto + this.velY * dt - 5 * dt * dt);
      this.velY = this.salto > 0 ? this.velY - 10 * dt : 0;
    }
    this.pos.y = this.opcoes.piso?.(this.pos.x,this.pos.z) ?? 0;
    const pisoVisual=nadando?NIVEL_PISCINA-(this.mergulhando ? .37 : 0):agua?.piso??this.pos.y;
    this.pisoCamera = this.opcoes.suavizarPiso && dt>0 ? THREE.MathUtils.damp(this.pisoCamera ?? pisoVisual,pisoVisual,8.5,dt) : pisoVisual;
    const escalaAvatar=avatares.escalaAlturaPersonagem?.(this.app.jogo?.dados?.personagem)??1;
    this.altura = THREE.MathUtils.damp(this.altura, (this.agachado ? .99 : 1.51)*escalaAvatar, 15, dt);
    const olhos=nadando?(this.mergulhando ? .09 : .21)+Math.sin(t*4.2)*.017:this.altura+this.salto;
    const yCamera=this.pisoCamera+olhos;
    this.olhosCamera=dt>0?THREE.MathUtils.damp(this.olhosCamera??yCamera,yCamera,8.6,dt):yCamera;
    motor.camera.position.set(this.pos.x,this.olhosCamera,this.pos.z);
    this.alvo.set(-Math.sin(orb.phi)*Math.sin(theta), -Math.cos(orb.phi), -Math.sin(orb.phi)*Math.cos(theta));
    if (this.terceiraPessoa && this.avatar) {
      const frontal = this.vista === 2;
      const ladoCamera = frontal ? -1 : 1;
      const dx = Math.sin(theta)*ladoCamera, dz = Math.cos(theta)*ladoCamera;
      let distancia = 0;
      for (let recuo=.17;recuo <= 2.72/Math.sqrt(this.zoom);recuo+=.17) {
        if (!this.podeAndar(this.pos.x+dx*recuo,this.pos.z+dz*recuo,true)) break;
        distancia = recuo;
      }
      const config = this.app.jogo?.dados.personagem;
      if (config && config !== this.aparencia) { this.avatar.aplicar(config); this.aparencia = config; }
      this.avatar.root.visible = distancia > .58;
      const batida=forca*movido;
      const raiz=this.avatar.root;
      raiz.rotation.set(nadando?-1.48:0,theta,0,'YXZ');
      raiz.scale.y=nadando?1:this.altura/(1.51*escalaAvatar);
      const recuo=nadando ? .96*escalaAvatar : 0;
      raiz.position.set(this.pos.x+Math.sin(theta)*recuo,nadando?this.pisoCamera-.12+Math.sin(t*4.2)*.023:this.pisoCamera+this.salto,this.pos.z+Math.cos(theta)*recuo);
      if(nadando){
        poseNado(t,batida,this.mergulhando,this.poseAquatica);
        this.avatar.animar(dt,t,batida*.65,false,this.parametrosNado);
      }else this.avatar.animar(dt,t,(this.agachado ? .9 : emCorrida ? 3.08 : 2.1)*batida);
      motor.camera.position.x += distancia*dx;
      motor.camera.position.z += distancia*dz;
      motor.camera.position.y += distancia*.25;
      this.aux.set(this.pos.x,nadando?this.pisoCamera+.11:this.pisoCamera+this.altura+this.salto-(frontal ? .30 : .54)*escalaAvatar,this.pos.z);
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
