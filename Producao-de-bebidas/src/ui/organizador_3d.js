import * as THREE from '../../vendor/three.module.js';
import { areaOrganizada } from '../sim/organizacao_vinicola.js';
import { SETORES_MAPA } from '../sim/mapa_vinicola.js';
import { h } from './dom.js';

export const AREAS_ORGANIZACAO = ['mercado','lab','cantina','campo'];
const PASSO = .25;
const ajustar = n => Math.round(n/PASSO)*PASSO;
const botao = (nome,acao,attrs={}) => h('button',{type:'button',class:'bt',onclick:acao,...attrs},nome);

export function montarOrganizador3D({motor,estacao,area,aoSalvar,aoSair}) {
  const mercado = estacao.mercado, editor = mercado.organizacao, explorador = estacao.explorador;
  const eventos = new AbortController(), {signal} = eventos;
  const grupo = new THREE.Group();
  grupo.name = 'Guias de organização';
  motor.cena.add(grupo);
  const gradeMat = new THREE.LineBasicMaterial({color:0xd7f6ed,opacity:.22,transparent:true,depthWrite:false,toneMapped:false});
  const marcaMat = new THREE.MeshBasicMaterial({color:0x73e2b2,opacity:.29,transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false});
  const bordaMat = new THREE.LineBasicMaterial({color:0x73e2b2,toneMapped:false});
  const areaGeo = new THREE.PlaneGeometry(1,1);
  const marca = new THREE.Mesh(areaGeo,marcaMat);
  const borda = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-.5,0,-.5),new THREE.Vector3(.5,0,-.5),new THREE.Vector3(.5,0,.5),new THREE.Vector3(-.5,0,.5),
  ]),bordaMat);
  marca.rotation.x = -Math.PI/2;
  grupo.add(marca,borda);

  const raio = new THREE.Raycaster(), chao = new THREE.Plane(new THREE.Vector3(0,1,0),0);
  const ndc = new THREE.Vector2(), ponto = new THREE.Vector3(), alvo = new THREE.Vector3();
  let setor, itens = [], selecionado, previa, grade, restaurarCenario, ponteiro;
  let azimute, inclinacao, distancia, moldura, molduraAplicada;
  const superficie = h('div',{class:'jogo-editor-superficie',tabindex:0,role:'group','aria-label':'Cenário 3D para mover os móveis'});
  const status = h('p',{role:'status',class:'jogo-editor-status'});
  const seletorArea = h('select',{onchange:e => mostrarArea(e.target.value)},
    ...AREAS_ORGANIZACAO.map(id => h('option',{value:id},SETORES_MAPA[id].nome)));
  const seletorMovel = h('select',{onchange:e => selecionar(itens.find(i => i.chave === e.target.value))});
  const esquerdo = botao('Girar à esquerda',() => girar(-1));
  const direito = botao('Girar à direita',() => girar(1));
  const colocar = botao('Posicionar',() => gravar(false),{class:'bt destaque'});
  const guardar = botao('Guardar',() => gravar(true));
  const cancelar = botao('Cancelar seleção',() => selecionar());
  const faixa = h('section',{class:'jogo-editor-faixa','aria-label':'Organizar em 3D'},
    h('div',{class:'jogo-editor-topo'},h('strong',{},'Organizar em 3D'),h('span',{},'Jogo pausado'),
      botao('Voltar ao jogo',aoSair)),
    h('div',{class:'jogo-editor-filtros'},h('label',{},'Área',seletorArea),h('label',{},'Móvel',seletorMovel)),
    h('div',{class:'jogo-editor-acoes'},esquerdo,direito,colocar,guardar,cancelar),
    status);
  const camera = h('div',{class:'jogo-editor-camera','aria-label':'Câmera do editor'},
    botao('↶',() => { azimute += Math.PI/4; },{'aria-label':'Orbitar para a esquerda'}),
    botao('↷',() => { azimute -= Math.PI/4; },{'aria-label':'Orbitar para a direita'}),
    botao('−',() => zoom(1.2),{'aria-label':'Afastar câmera'}),botao('+',() => zoom(1/1.2),{'aria-label':'Aproximar câmera'}));
  const camada = h('div',{class:'jogo-editor-3d'},superficie,faixa,camera,
    h('p',{class:'jogo-editor-dicas'},'Clique para selecionar. Segure e arraste para mover. Q/E gira. Botão direito orbita.'));

  function medirMoldura() {
    const w = superficie.clientWidth, h = superficie.clientHeight;
    const margem = w <= 680 ? Math.min(h*.40,faixa.offsetHeight+16) : 0;
    moldura = {w,h,margem};
  }

  function enquadrar(cam) {
    if (cam.zoom !== 1 || cam.fov !== 45) { cam.zoom = 1; cam.fov = 45; cam.updateProjectionMatrix(); }
    const {w,h,margem} = moldura;
    if (molduraAplicada !== moldura && w && h) {
      if (margem) cam.setViewOffset(w,h,0,margem*.44,w,h);
      else cam.clearViewOffset();
      molduraAplicada = moldura;
    }
    const raioCamera = distancia/(1-.79*margem/Math.max(1,h));
    cam.position.set(alvo.x+raioCamera*Math.sin(inclinacao)*Math.sin(azimute),
      raioCamera*Math.cos(inclinacao),alvo.z+raioCamera*Math.sin(inclinacao)*Math.cos(azimute));
    cam.lookAt(alvo);
    cam.updateMatrixWorld();
  }

  function zoom(fator) { distancia = THREE.MathUtils.clamp(distancia*fator,6,57); }

  function moverCamera(dx,dz) {
    const cos = Math.cos(azimute), sin = Math.sin(azimute);
    const [a,b,c,d] = editor.limites[setor]();
    alvo.x = THREE.MathUtils.clamp(alvo.x+dx*cos+dz*sin,a-1,b+1);
    alvo.z = THREE.MathUtils.clamp(alvo.z+dz*cos-dx*sin,c-1,d+3.75);
  }

  function listar() {
    itens = editor.listar(setor);
    seletorMovel.replaceChildren(h('option',{value:''},'Escolha um móvel'),...itens.map(item =>
      h('option',{value:item.chave},`${item.nome}${item.pos.guardado ? ' (depósito)' : ''}`)));
  }

  function mostrarArea(id) {
    selecionar();
    restaurarCenario?.();
    setor = id;
    seletorArea.value = id;
    restaurarCenario = mercado.prepararOrganizacao(setor);
    const [a,b,c,d] = editor.limites[setor]();
    const fundo = setor === 'mercado' ? d+3.62 : d;
    alvo.set((a+b)/2,0,(c+fundo)/2);
    distancia = Math.min(53,Math.max(fundo-c,(b-a)/Math.min(1,Math.max(.65,motor.camera.aspect)))*1.38);
    azimute = id === 'lab' || id === 'cantina' ? Math.PI : .06;
    inclinacao = .39;
    if (grade) { grupo.remove(grade); grade.geometry.dispose(); }
    const linhas = [a,.034,c,b,.034,c,b,.034,c,b,.034,fundo,b,.034,fundo,a,.034,fundo,a,.034,fundo,a,.034,c];
    for (let x = Math.ceil(a); x < b; x++) linhas.push(x,.035,c,x,.035,fundo);
    for (let z = Math.ceil(c); z < fundo; z++) linhas.push(a,.035,z,b,.035,z);
    const geo = new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(linhas,3));
    grade = new THREE.LineSegments(geo,gradeMat);
    grupo.add(grade);
    listar();
    atualizar(null);
  }

  function atualizar(erro) {
    marca.visible = borda.visible = !!previa;
    for (const botao of [esquerdo,direito,cancelar]) botao.disabled = !selecionado;
    guardar.disabled = !selecionado || selecionado.pos.guardado;
    colocar.disabled = !previa || !!erro;
    colocar.textContent = selecionado?.pos.guardado ? 'Retirar do depósito' : 'Posicionar';
    const mensagem = erro ?? (selecionado ? `${selecionado.nome} · ${previa.giro*90}°` : 'Selecione um móvel no cenário.');
    if (status.textContent !== mensagem) status.textContent = mensagem;
    status.dataset.invalida = String(!!erro);
    if (!previa) return;
    const [x1,x2,z1,z2] = areaOrganizada(selecionado.medidas,previa);
    for (const obj of [marca,borda]) obj.position.set((x1+x2)/2,.053,(z1+z2)/2);
    marca.scale.set(x2-x1,z2-z1,1);
    borda.scale.set(x2-x1,1,z2-z1);
    const cor = erro ? 0xf68b80 : 0x73e2b2;
    marcaMat.color.setHex(cor); bordaMat.color.setHex(cor);
  }

  function selecionar(item) {
    if (selecionado) editor.prever(selecionado.chave,selecionado.pos);
    selecionado = item;
    previa = null;
    seletorMovel.value = item?.chave ?? '';
    if (item) prever({...item.pos,guardado:false});
    else atualizar(null);
  }

  function prever(pos) {
    previa = pos;
    const {erro} = editor.planejar(setor,selecionado.chave,pos,explorador.pos);
    editor.prever(selecionado.chave,pos);
    atualizar(erro);
  }

  function girar(direcao) {
    if (previa) prever({...previa,giro:(previa.giro+direcao+4)%4});
  }

  function gravar(deposito) {
    if (!selecionado) return;
    const nome = selecionado.nome;
    const erro = editor.editar(setor,selecionado.chave,deposito ? {guardado:true} : previa,explorador.pos);
    if (erro) { atualizar(erro); return erro; }
    selecionado = previa = null;
    aoSalvar();
    listar();
    atualizar(null);
    status.textContent = deposito ? `No depósito · ${nome}` : `Posição salva · ${nome}`;
  }

  function projetar(e) {
    const r = superficie.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    ndc.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);
    raio.setFromCamera(ndc,motor.camera);
    return raio.ray.intersectPlane(chao,ponto);
  }

  function escolher(e) {
    if (!projetar(e)) return null;
    const alvos = new Map(itens.filter(i => i.objeto && (!i.pos.guardado || i.chave === selecionado?.chave)).map(i => [i.objeto,i]));
    for (const hit of raio.intersectObjects([...alvos.keys()],true)) {
      if (!motor._visivelNaCena(hit.object)) continue;
      for (let obj = hit.object; obj; obj = obj.parent) if (alvos.has(obj)) return alvos.get(obj);
    }
    return null;
  }

  function arrastar(e,dx=0,dz=0) {
    if (!previa || !projetar(e)) return;
    const x = ajustar(ponto.x+dx), z = ajustar(ponto.z+dz);
    if (x !== previa.x || z !== previa.z) prever({...previa,x,z});
  }

  const toques = new Map();
  let gestoDois = null;
  superficie.addEventListener('contextmenu',e => e.preventDefault(),{signal});
  superficie.addEventListener('wheel',e => { e.preventDefault(); zoom(e.deltaY > 0 ? 1.1 : .91); },{passive:false,signal});
  superficie.addEventListener('pointerdown',e => {
    if (![0,1,2].includes(e.button)) return;
    superficie.focus({preventScroll:true});
    try { superficie.setPointerCapture(e.pointerId); } catch {}
    if (e.pointerType !== 'mouse') {
      toques.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if (toques.size >= 2) {
        if (ponteiro?.inicio && previa) prever(ponteiro.inicio);
        ponteiro = null;
        const [a,b] = [...toques.values()];
        gestoDois = {d:Math.hypot(a.x-b.x,a.y-b.y),cx:(a.x+b.x)*.5,cy:(a.y+b.y)*.5};
        return;
      }
    }
    if (ponteiro) return;
    const camera = e.button === 1 || e.button === 2 && e.shiftKey ? 'mover' : e.button === 2 ? 'orbitar' : null;
    const item = camera ? null : escolher(e);
    if (!camera && item?.chave !== selecionado?.chave) selecionar(item);
    const origem = item && projetar(e);
    ponteiro = {id:e.pointerId,x:e.clientX,y:e.clientY,camera,moveu:false,
      inicio:origem ? previa : null,dx:origem ? previa.x-origem.x : 0,dz:origem ? previa.z-origem.z : 0};
  },{signal});
  superficie.addEventListener('pointermove',e => {
    if (toques.has(e.pointerId)) {
      toques.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if (gestoDois && toques.size >= 2) {
        const [a,b] = [...toques.values()];
        const d = Math.hypot(a.x-b.x,a.y-b.y);
        const cx = (a.x+b.x)*.5, cy = (a.y+b.y)*.5;
        if (gestoDois.d > 1 && d > 1) zoom(gestoDois.d/d);
        moverCamera(-(cx-gestoDois.cx)*distancia*.0018,-(cy-gestoDois.cy)*distancia*.0018);
        gestoDois = {d,cx,cy};
        return;
      }
    }
    if (ponteiro?.id === e.pointerId) {
      if (!ponteiro.moveu && Math.hypot(e.clientX-ponteiro.x,e.clientY-ponteiro.y) > 5) ponteiro.moveu = true;
      if (ponteiro.camera) {
        const dx = e.clientX-ponteiro.x, dy = e.clientY-ponteiro.y;
        if (ponteiro.camera === 'mover') moverCamera(-dx*distancia*.0015,-dy*distancia*.0015);
        else {
          azimute -= dx*.009;
          inclinacao = THREE.MathUtils.clamp(inclinacao-dy*.006,.13,.64);
        }
        ponteiro.x = e.clientX; ponteiro.y = e.clientY;
      } else if (ponteiro.inicio && ponteiro.moveu) arrastar(e,ponteiro.dx,ponteiro.dz);
    }
  },{signal});
  superficie.addEventListener('pointerup',e => {
    if (toques.has(e.pointerId)) {
      toques.delete(e.pointerId);
      if (toques.size < 2) gestoDois = null;
    }
    if (ponteiro?.id !== e.pointerId) return;
    const {inicio,moveu,dx,dz} = ponteiro;
    ponteiro = null;
    if (!inicio || !moveu || !previa) return;
    arrastar(e,dx,dz);
    if (previa === inicio) return;
    const erro = gravar(false);
    if (erro) {
      prever(inicio);
      status.textContent = erro;
      status.dataset.invalida = 'true';
    }
  },{signal});
  const cancelarArraste = e => {
    if (toques.has(e.pointerId)) {
      toques.delete(e.pointerId);
      if (toques.size < 2) gestoDois = null;
    }
    if (ponteiro?.id !== e.pointerId) return;
    if (ponteiro.inicio && previa) prever(ponteiro.inicio);
    ponteiro = null;
  };
  superficie.addEventListener('pointercancel',cancelarArraste,{signal});
  superficie.addEventListener('lostpointercapture',cancelarArraste,{signal});
  window.addEventListener('keydown',e => {
    if (e.key === 'Escape') {
      e.preventDefault(); e.stopPropagation();
      if (ponteiro?.inicio) {
        prever(ponteiro.inicio);
        ponteiro = null;
      } else if (selecionado) selecionar(); else aoSair();
    } else if (!e.target?.closest?.('input,select,button') && !e.ctrlKey && !e.metaKey) {
      const tecla = e.key.toLowerCase();
      const eixo = {arrowup:[0,-1],arrowdown:[0,1],arrowleft:[-1,0],arrowright:[1,0]}[tecla];
      if (eixo && previa) prever({...previa,x:ajustar(previa.x+eixo[0]*PASSO),z:ajustar(previa.z+eixo[1]*PASSO)});
      else if (eixo) moverCamera(eixo[0]*.5,eixo[1]*.5);
      else if (previa && (tecla === 'q' || tecla === 'e')) girar(tecla === 'q' ? -1 : 1);
      else if (previa && tecla === 'enter') gravar(false);
      else return;
      e.preventDefault(); e.stopPropagation();
    }
  },{capture:true,signal});

  motor.container.append(camada);
  mostrarArea(area);
  medirMoldura();
  const observador = new ResizeObserver(medirMoldura);
  observador.observe(superficie);
  observador.observe(faixa);
  superficie.focus({preventScroll:true});
  return {enquadrar,desmontar() {
    selecionar();
    restaurarCenario?.();
    eventos.abort();
    observador.disconnect();
    motor.camera.clearViewOffset();
    camada.remove();
    grupo.removeFromParent();
    for (const obj of grupo.children) { obj.geometry.dispose(); obj.material.dispose(); }
  }};
}
