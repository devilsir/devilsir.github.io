import * as THREE from '../../vendor/three.module.js';
import { App } from '../app/app.js';
import { atualizarArvore,cilindro,esfera,grupo } from '../render/kit.js';
import { ROTAS } from '../rotas/indice.js';
import { aplicarDemo } from '../rotas/demos.js';
import { Lot } from '../sim/lot.js';
import { aplicarTema,malha,temaAtual } from '../render/temas.js';
import { montarCeuEFloresta,plantarArvore } from './ambiente.js';
import { horaSolar } from '../sim/vinicola.js';
import { FUNDOS_MERCADO } from '../sim/layout_mercado.js';
import { posicaoEntrega,SETORES_MAPA,trajetoEntrega } from '../sim/mapa_vinicola.js';
import { criarCaminhosArea,dentroArea } from './caminhos_mercado.js';
import { equipe3D,frenteEquipamento,pessoa3D } from './pessoas_vinicola.js';
import { envasadora } from './maquinas/destilacao_envase.js';

const verde = 0x354e43, carvalho = 0x96704e;
const IDS = ['campo','cantina','lab'];
const ETAPA_PRODUCAO = { vinho:2,cerveja:4,cachaca:2,refrigerante:4,hidromel:2,uisque:7,vodca:1,gim:2 };

async function montarSetorDaRota({produto,tipo},id) {
  const vinho = ROTAS.find(r => r.id === 'vinho');
  const meta = ROTAS.find(r => r.id === produto) ?? vinho;
  let rota = (await meta.carregar()).default;
  if (id === 'campo' && !rota.etapas.some(etapa => etapa.local === 'campo')) rota = (await vinho.carregar()).default;
  const app = new App({});
  app.modo = 'livre';
  app.rotaMod = rota;
  app.etapaIdx = id === 'campo' ? rota.etapas.findIndex(etapa => etapa.local === 'campo') : ETAPA_PRODUCAO[rota.id];
  const opcoes = { ...rota.opcoesPadrao,...(rota.id === 'vinho' ? {tipo} : {}) };
  app.lote = new Lot({bebida:rota.id,prefixo:rota.prefixo,nome:rota.nome,props:rota.loteInicial(opcoes),t:0});
  app.estados.set(app.lote.id,{etapa:app.etapaIdx,concluidas:new Set(),opcoes,dados:{}});
  aplicarDemo(app,rota.id,app.etapa.id);
  const {default:montar} = await app.etapa.estacao();
  const estacao = await montar({...app.contexto(),mapa:true},app.etapa);
  app.estacao = estacao;
  return estacao;
}

function descartarSetor(estacao) {
  estacao.grupo.removeFromParent();
  estacao.grupo.traverse(o => {
    if (o.isInstancedMesh) o.dispose();
    o.geometry?.dispose();
    if (o.material?.map && !o.userData.matKey) {
      o.material.map.dispose();
      o.material.dispose();
    }
  });
  estacao.dispose?.();
}

const labLayout = SETORES_MAPA.lab;
const cantinaLayout = SETORES_MAPA.cantina;
const campoLayout = SETORES_MAPA.campo;

export async function montarCampus(raiz,{s,jogo,add,bloco,placa,laboratorio,organizacao}) {
  const chaveRota = () => s.produto+':'+s.tipo;
  const chaveInicial = chaveRota();
  const [campoInicial,cantinaInicial] = await Promise.all([montarSetorDaRota(s,'campo'),montarSetorDaRota(s,'cantina')]);
  const campus = grupo('Complexo da vinícola'), base = grupo('Terreno e caminhos');
  raiz.add(campus);
  campus.add(base);
  const paisagem = montarCeuEFloresta({raio:165,excluir:{xMin:-33,xMax:33,zMin:-19,zMax:34},incluirChao:false,haloSuave:true,ciclo:true});
  base.add(paisagem);
  let proximoCeu = 0;
  const colisoes = [];
  const piso = (w,d,x,z) => bloco(base,w,.018,d,x,-.038,z,'passeioVinicola',0xe9d9c5);
  for (const lado of [-1,1]) bloco(base,78,.14,113,lado*45,-.13,6,'gramaVinicola',0xf6eed2);
  bloco(base,12.06,.14,54,0,-.13,31.73,'gramaVinicola',0xe3e2c1);
  const terrenoFundo = bloco(base,12.06,.14,1,0,-.13,0,'gramaVinicola',0xe9e1c1);
  bloco(base,16,.14,43,0,-.14,-38.4,'gramaVinicola',0xe1e6c7);

  const pontos = [], uv = [], indices = [];
  for (let i=0;i<=30;i++) {
    const x = -28+i*1.85, centro = 10.22+.21*Math.sin(i*.34)+.12*Math.sin(i*.91);
    const meia = 2.03+.24*Math.cos(i*.44);
    for (const lado of [-1,1]) {
      const z = centro+lado*meia;
      pontos.push(x,-.023,z); uv.push(x*.65,z*.65);
    }
    if (i < 30) indices.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);
  }
  const caminho = new THREE.BufferGeometry();
  caminho.setAttribute('position',new THREE.Float32BufferAttribute(pontos,3));
  caminho.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  caminho.setIndex(indices);
  caminho.computeVertexNormals();
  const passeio = malha(caminho,'passeioVinicola',0xe4d4c3);
  passeio.castShadow = false;
  base.add(passeio);
  piso(3.75,3.75,0,7.95);
  piso(3.30,3.86,cantinaLayout.entrada[0],13.07);
  piso(3.30,3.86,labLayout.entrada[0],13.07);
  piso(3.1,3.2,-18,7.8);
  for (const x of [-22,-13,-4.6,4.6,13,22]) {
    bloco(base,.12,2.42,.12,x,1.21,12.86,'madeira',carvalho);
    bloco(base,.29,.15,.25,x,2.39,12.86,'papel',0xffe3a8);
    bloco(base,.34,.062,.29,x,2.51,12.86,'pintura',verde);
  }
  for (const [x,z,titulo,sub] of [[-16,8.1,'PLANTAÇÃO','CULTIVO E COLHEITA'],[-9.5,12.6,'CANTINA','PREPARO E ENVASE'],
    [13.45,12.6,'LABORATÓRIO','ANÁLISE E LIBERAÇÃO'],[2.6,7.15,'LOJA E ADEGA','VENDA E MATURAÇÃO']]) {
    const rot = z < 10 ? 0 : Math.PI;
    bloco(base,.12,1.85,.085,x,.93,z,'madeira',carvalho);
    bloco(base,1.85,.45,.075,x,1.74,z,'madeira',carvalho);
    placa(base,1.67,.35,x,1.74,z+(z < 10 ? .047 : -.047),titulo,sub,rot);
  }
  const construcoes = [[-6.35,6.35,-FUNDOS_MERCADO.at(-1)-.15,4.95],cantinaLayout.area,labLayout.area];
  const livreParaVegetacao = (x,z,raio) => !construcoes.some(area => dentroArea(x,z,area,raio));
  const arvores = [];
  for (const [x,z] of [[-29,1],[-25,13.7],[-24,23.6],[-11,-6],[22,6],[27,20],[27.8,15.3],[23,-2],[18,-9],[-21,-9]]) {
    if (!livreParaVegetacao(x,z,2.11) || !plantarArvore(arvores,x,z,2.08)) continue;
    add(base,cilindro(.12,.24,2.4,'casca',0x765d3e,8),x,1.18,z);
    for (const [a,y,b,cor] of [[-.58,2.14,.35,0x5d7841],[.49,2.64,-.27,0x638651],[.02,3.53,.16,0x708d4f],[.22,2.88,.72,0x465f36]]) {
      add(base,esfera(1.12,'folha',cor,10),x+a,y,z+b).scale.set(1.18,.91,1.17);
    }
    colisoes.push([x-.30,x+.30,z-.29,z+.29]);
  }

  for (const [x,z] of [[-7.7,5.7],[-6.9,6.9],[6.9,6.9],[7.7,5.7],[-24,8],[-21.5,7.9],[7.1,12.8],[21.4,12.8],[28,11.6]]) {
    if (!livreParaVegetacao(x,z,.8)) continue;
    for (const [dx,dz,escala] of [[-.34,.13,.74],[0,-.24,1.05],[.31,.25,.88]]) {
      const moita = add(base,esfera(.43,'folha',escala > 1 ? 0x627b48 : 0x526b40,8),x+dx,.22,z+dz);
      moita.scale.set(1.1*escala,.66*escala,escala);
    }
  }

  const locais = Object.fromEntries(IDS.map(id => {
    const config = SETORES_MAPA[id];
    const raiz = add(campus,grupo(config.nome),config.origem[0],0,config.origem[1]);
    if (id !== 'campo') raiz.rotation.y = Math.PI;
    return [id,raiz];
  }));
  const lab = locais.lab;
  const cantina = locais.cantina;
  const fabrica = {campo:campoInicial,cantina:cantinaInicial};
  // A rota da cantina mostra a etapa de preparo, nÃ£o a linha de envase.
  // Exibimos a envasadora instalada sem trocar a cena nem avanÃ§ar a simulaÃ§Ã£o.
  let envaseAtivo = false;
  const postoEnvase = envasadora({getLigada:() => envaseAtivo,getCor:() => 0x78394e,
    getContagem:() => s.garrafas.filter(l => l.bebida === s.produto).reduce((n,l) => n+l.qtd,0)});
  postoEnvase.name = 'Envasadora da cantina';
  postoEnvase.scale.setScalar(.59);
  add(cantina,postoEnvase,4.86,0,4.70);
  locais.campo.add(fabrica.campo.grupo);
  cantina.add(fabrica.cantina.grupo);
  let exibida = chaveInicial, carregando, descartado = false;
  let colisoesMoveis = [];
  const caminhosEquipes = new Map();
  const paraLocal = (id,x,z) => {
    const [ox,oz] = SETORES_MAPA[id].origem;
    const sinal = id === 'campo' ? 1 : -1;
    return [(x-ox)*sinal,(z-oz)*sinal];
  };
  function registrarSetor(id,estacao) {
    organizacao.remover(id);
    const prefixo = estacao.grupo.name.replace(/[^\w:-]/g,'');
    for (const [i,obj] of [...estacao.grupo.children].entries()) {
      if (obj.name.startsWith('ambiente:') || obj.isSprite) continue;
      const parcelas = obj.userData.parcelas;
      if (id === 'campo' && parcelas?.length) {
        parcelas.forEach((parcela,k) => {
          const x = campoLayout.origem[0]+parcela.position.x, z = campoLayout.origem[1]+parcela.position.z;
          const passagem = Array.from({length:4},(_,fila) => [-2.38,2.38,-2.38+fila*1.46,-2.02+fila*1.46]);
          organizacao.registrar(id,`${prefixo}-parcela-${k}`,parcela.name,parcela,{base:{x,z,giro:0},medidas:[-2.6,2.6,-3.1,3.1],passagem});
        });
        for (const [k,extra] of obj.children.filter(o => o.name === 'Fases fenológicas BBCH' || o === obj.userData.adubos).entries()) {
          organizacao.registrar(id,`${prefixo}-apoio-${k}`,extra.name || 'Insumos da plantação',extra);
        }
        continue;
      }
      if (!obj.isGroup && !obj.isMesh) continue;
      if (obj.isMesh && obj.geometry?.type === 'PlaneGeometry') continue;
      organizacao.registrar(id,`${prefixo}-${i}`,obj.name === 'célula' ? 'Máquinas interligadas' : obj.name || (id === 'campo' ? 'Canteiro' : 'Equipamento'),obj);
    }
    if (id === 'cantina') organizacao.registrar(id,'linha-envase','Envasadora da cantina',postoEnvase,
      {disponivel:() => !!s.equipamentos.envase});
    organizacao.aplicar(id);
  }
  registrarSetor('campo',fabrica.campo);
  registrarSetor('cantina',fabrica.cantina);

  function sincronizarRota() {
    const chave = chaveRota();
    if (chave === exibida || carregando) return;
    carregando = true;
    Promise.all([montarSetorDaRota(s,'campo'),montarSetorDaRota(s,'cantina')]).then(([campo,producao]) => {
      if (descartado || chave !== chaveRota()) {
        [campo,producao].forEach(descartarSetor);
        return;
      }
      for (const [id,estacao] of [['campo',campo],['cantina',producao]]) {
        descartarSetor(fabrica[id]);
        fabrica[id] = estacao;
        locais[id].add(estacao.grupo);
        aplicarTema(estacao.grupo,temaAtual());
        registrarSetor(id,estacao);
      }
      atualizarColisoes();
      if (jogo.tab === 'organizar') jogo.render();
      exibida = chave;
    }).catch(erro => {
      exibida = chave;
      console.error('Não foi possível carregar a cena da bebida.',erro);
    }).finally(() => {
      carregando = false;
      if (!descartado) sincronizarRota();
    });
  }

  // A fachada fecha os lados abertos da cena original e deixa livre a chegada do pátio.
  const [cx,cz] = cantinaLayout.origem;
  const altura = 5.2, fachada = cantinaLayout.entrada[1];
  bloco(base,.22,altura,12,cx-8,altura/2,cz,'rebocoVinicola',0x65726c);
  const tetoCantina = bloco(base,16.24,.16,12.25,cx,altura+.08,cz,'rebocoVinicola',0x434c47);
  for (const lado of [-1,1]) bloco(base,6.85,altura,.22,cx+lado*4.575,altura/2,fachada,'rebocoVinicola',0x65726c);
  bloco(base,2.30,2.12,.22,cx,4.14,fachada,'rebocoVinicola',0x65726c);
  for (const x of [cx-3.8,cx+3.8]) {
    bloco(base,1.75,.06,.18,x,4.81,20.6,'papel',0xffdeaa);
  }
  add(base,new THREE.PointLight(0xffe2bb,56,12,1.8),cx,4.2,20.6);
  add(base,new THREE.PointLight(0xffeddc,52,13,1.9),labLayout.origem[0],4.42,labLayout.origem[1]-.6);
  placa(base,2.08,.31,cx,3.35,fachada-.13,'CANTINA',null,Math.PI);
  placa(base,2.10,.31,labLayout.entrada[0],2.99,labLayout.entrada[1]-.13,'LABORATÓRIO',null,Math.PI);

  const [lx,lz] = labLayout.origem;
  const {sala,conteudo} = laboratorio;
  const limiteLab = [
    [lx-8.93,lx-8.65,14.67,25.66],[lx+8.65,lx+8.93,14.67,25.66],[lx-8.93,lx+8.93,25.46,25.68],
    [lx-8.93,lx-1.09,14.67,14.93],[lx+1.09,lx+8.93,14.67,14.93],
  ];
  const limiteCantina = [
    [cx-8.15,cx-7.85,14.66,26.90],[cx+7.85,cx+8.15,14.66,26.90],[cx-8.15,cx+8.15,26.68,26.92],
    [cx-8.15,cx-1.15,14.67,14.93],[cx+1.15,cx+8.15,14.67,14.93],
  ];
  const mundoLab = ([x1,x2,z1,z2]) => [lx-x2,lx-x1,lz-z2,lz-z1];
  const bloqueiosLab = () => laboratorio.explorador.bloqueios.filter((a,i) => i < 3 || a[0] === 5.15).map(mundoLab);
  laboratorio.atualizarEquipamentos(s.equipamentos);
  let colisoesLab = bloqueiosLab();
  colisoes.push(...limiteLab,...limiteCantina,[campoLayout.origem[0]-8.14,campoLayout.origem[0]+8.14,-5.27,-5.11]);
  organizacao.reservar('campo',() => [[-19.1,-16.9,6.32,8.42]]);
  organizacao.reservar('cantina',() => [[cx-1.16,cx+1.16,14.67,17.65]]);
  organizacao.reservar('lab',() => [...colisoesLab,[lx-1.10,lx+1.10,14.7,17.60]]);

  function naPortaDoLab(pos) {
    return pos && pos.y > -.12 && (pos.x-lx)**2+(pos.z-labLayout.entrada[1])**2 < 2.35**2;
  }
  function passagemLab() {
    if (naPortaDoLab(jogo.app.estacao?.explorador?.pos)) return true;
    for (const {npc,iniciada} of cargas.values()) if (iniciada && naPortaDoLab(npc.raiz.position)) return true;
    return false;
  }
  function recolocarLab() {
    lab.add(laboratorio.grupo);
    conteudo.visible = false;
    sala.userData.integrarAoMapa(passagemLab);
    if (bancoLab) bancoLab.visible = true;
    organizacao.aplicar('lab');
  }
  function separarLab() {
    if (laboratorio.grupo.parent !== lab) return;
    organizacao.repor('lab');
    laboratorio.grupo.removeFromParent();
    conteudo.visible = true;
    bancoLab.visible = false;
    sala.userData.integrarAoMapa(null);
  }

  const equipes = new Map(), cargas = new Map();
  const apoios = grupo('Entregas entre setores');
  let bancoLab;
  raiz.add(apoios);
  recolocarLab();
  const {geladeira,armario,bancAux,bancadaEq,gcms,microBench} = laboratorio.moveisMapa;
  for (const [id,obj,equip,limites] of [
    ['frio',geladeira,'labFrio',geladeira.userData.bloqueio],['armario',armario,'labPreparo',[-8.46,-7.93,-.30,1.73]],
    ['preparo',bancAux,'labPreparo',[-8.57,-7.55,1.90,3.58]],['equipamentos',bancadaEq,'labPreparo',[7.55,8.61,.09,2.6]],
    ['cromatografia',gcms,'labCromato',[1.96,4.45,-3.87,-3.13]],['optica',microBench,'labOptica',[-3.5,-1.18,-3.87,-3.13]],
  ]) {
    const [a,b,c,d] = mundoLab(limites), x = (a+b)/2, z = (c+d)/2;
    organizacao.registrar('lab',id,obj.name,obj,{base:{x,z,giro:0},medidas:[a-x,b-x,c-z,d-z],disponivel:() => !!s.equipamentos[equip]});
  }
  bancoLab = add(conteudo,grupo('Banqueta do laboratório'),lx-13,0,lz-20.15);
  bloco(bancoLab,.40,.078,.40,0,.62,0,'plasticoEscuro',0x3b5450);
  for (const x of [-.15,.15]) for (const z of [-.15,.15]) bloco(bancoLab,.032,.58,.032,x,.29,z,'inox',0xaebbb8);
  organizacao.registrar('lab','banqueta',bancoLab.name,bancoLab);
  function atualizarColisoes() {
    if (laboratorio.grupo.parent === lab) organizacao.aplicar('lab');
    colisoesMoveis = IDS.flatMap(organizacao.obstaculos);
    for (const id of IDS) {
      const local = ([a,b,c,d]) => {
        const p = paraLocal(id,a,c), q = paraLocal(id,b,d);
        return [Math.min(p[0],q[0]),Math.max(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[1],q[1])];
      };
      const areas = [...(id === 'lab' ? colisoesLab : []),...organizacao.obstaculos(id)].map(local);
      const chave = JSON.stringify(areas);
      if (caminhosEquipes.get(id)?.chave === chave) continue;
      const limite = local(SETORES_MAPA[id].area);
      caminhosEquipes.set(id,{chave,rota:criarCaminhosArea(areas,([x,z]) => dentroArea(x,z,limite,-.23))});
    }
  }
  atualizarColisoes();
  function atividade(id,acao,bebida,i,rotas) {
    const origem = locais[id];
    if (id === 'lab') {
      const f = laboratorio.focos;
      const instrumentos = [f.bureta,f.refrat,f.ph,f.dens,f.picno,f.abv].filter(obj => obj?.visible);
      for (let n=0;n<instrumentos.length;n++) {
        const alvo = frenteEquipamento(instrumentos[(i+n)%instrumentos.length],origem,i,rotas);
        if (alvo) return alvo;
      }
      return null;
    }
    if (acao === 'envasar') return frenteEquipamento(postoEnvase,origem,i,rotas);
    const estacao = fabrica[id];
    if (id === 'campo') {
      const parcelas = [];
      estacao.grupo.traverse(obj => { if (obj.userData.parcelas) parcelas.push(...obj.userData.parcelas); });
      for (let n=0;n<parcelas.length;n++) {
        const alvo = frenteEquipamento(parcelas[(i+n)%parcelas.length],origem,i,rotas);
        if (alvo) return alvo;
      }
    }
    const maquinas = estacao.maquinas.filter(m => m.obj && m.obj !== estacao.grupo && m.obj.visible);
    const prioridades = /prensa|moinh|moenda|mosto|tina|alambique|carbonat|ferment|desengac|extrat|mistur/i;
    maquinas.sort((a,b) => Number(prioridades.test(b.id+' '+b.nome))-Number(prioridades.test(a.id+' '+a.nome)));
    for (let n=0;n<maquinas.length;n++) {
      const alvo = frenteEquipamento(maquinas[(i+n)%maquinas.length].obj,origem,i,rotas);
      if (alvo) return alvo;
    }
    return null;
  }

  function sincronizar() {
    if (laboratorio.atualizarEquipamentos(s.equipamentos)) colisoesLab = bloqueiosLab();
    atualizarColisoes();
    const fundo = FUNDOS_MERCADO[s.ampliacaoMercado];
    terrenoFundo.scale.z = 17-fundo;
    terrenoFundo.position.z = -(17+fundo)/2;
    sincronizarRota();
    for (const id of IDS) {
      const chave = s.funcionarios[id].map(p => `${p.semente}:${p.treino}`).join('|');
      if (equipes.get(id)?.chave === chave) continue;
      equipes.get(id)?.modelo.dispose();
      const modelo = equipe3D(id,s.funcionarios[id],{rotas:() => caminhosEquipes.get(id)?.rota,
        atividade:(...args) => atividade(id,...args)});
      locais[id].add(modelo.raiz);
      equipes.set(id,{chave,modelo});
    }
    for (const [id,c] of cargas) {
      if (s.entregas.some(e => e.id === id)) continue;
      c.npc.dispose();
      c.caixa.traverse(o => o.geometry?.dispose());
      cargas.delete(id);
    }
    for (const entrega of s.entregas) {
      if (cargas.has(entrega.id)) continue;
      const npc = pessoa3D({nome:entrega.nome,semente:entrega.semente ?? 38017+entrega.id},entrega.origem);
      const volume = grupo('Carga da entrega');
      const garrafas = entrega.tipo === 'garrafas';
      bloco(volume,.49,.22,.38,0,.11,0,'madeiraClara',garrafas ? 0x687f64 : carvalho);
      for (const lado of [-1,1]) bloco(volume,.47,.042,.034,0,.231,lado*.177,'madeira',carvalho);
      for (const x of [-.15,0,.15]) {
        const item = garrafas ? cilindro(.031,.058,.23,'pintura',0x496449,8) : esfera(.084,'uvaTinta',entrega.tipo === 'insumo' ? 0x824655 : 0xa8bdb5,8);
        add(volume,item,x,.246,0);
      }
      npc.raiz.add(volume);
      volume.position.set(0,.88,-.41);
      apoios.add(npc.raiz);
      cargas.set(entrega.id,{npc,caixa:volume,trajeto:trajetoEntrega(entrega.origem,entrega.destino),iniciada:false});
    }
  }

  function atualizarCeu(anim,forcar = false) {
    if (!forcar && (!campus.visible || anim.t < proximoCeu)) return;
    proximoCeu = anim.t+.12;
    paisagem.userData.atualizarCeu(horaSolar(s,!!s.fechamentoPendente)/24,jogo.app.motor.cena.getObjectByName('luzes'));
    if (!forcar) for (const atualizar of paisagem.userData.atualizar) atualizar(anim);
  }

  function prepararOrganizacao(setor) {
    const tetoLab = sala.getObjectByName('Teto do Laboratório');
    const estado = [[campus,campus.visible],[conteudo,conteudo.visible],[tetoLab,tetoLab.visible],[tetoCantina,tetoCantina.visible],
      ...Object.values(fabrica).map(estacao => [estacao.grupo,estacao.grupo.visible])];
    campus.visible = true;
    conteudo.visible = true;
    if (setor === 'lab') tetoLab.visible = false;
    if (setor === 'cantina') tetoCantina.visible = false;
    for (const estacao of Object.values(fabrica)) estacao.grupo.visible = true;
    return () => { for (const [obj,visivel] of estado) obj.visible = visivel; };
  }

  return {
    sincronizar,
    prepararOrganizacao,atualizarCeu,
    recolocarLab,separarLab,
    atualizarLab:() => conteudo.visible,
    podeAndar(x,z) {
      if (x < -29.7 || x > 29.7 || z < -15.8 || z > 29.5) return false;
      if (Math.abs(x-lx) < 1.09 && Math.abs(z-labLayout.entrada[1]) < .24 && !sala.userData.portaLivre()) return false;
      return ![colisoes,colisoesLab,colisoesMoveis].some(areas => areas.some(a => dentroArea(x,z,a,.17)));
    },
    setor(x,z) { return IDS.find(id => dentroArea(x,z,SETORES_MAPA[id].area)); },
    tick(anim,mostrarPorao,noPorao) {
      const camera = anim.camera.position;
      campus.visible = !noPorao;
      atualizarCeu(anim);
      conteudo.visible = camera.y > -.05 && dentroArea(camera.x,camera.z,labLayout.area,2.4);
      if (!conteudo.visible) for (const atualizar of sala.userData.atualizar) atualizar(anim);
      for (const [id,estacao] of Object.entries(fabrica)) {
        const [x,z] = SETORES_MAPA[id].origem;
        const distancia = (camera.x-x)**2+(camera.z-z)**2;
        estacao.grupo.visible = distancia < 27**2;
        if (campus.visible && distancia < 17**2) atualizarArvore(estacao.grupo,anim);
      }
      const suporteEnvase = postoEnvase.parent;
      postoEnvase.visible = !!s.equipamentos.envase && (camera.x-cx)**2+(camera.z-cz)**2 < 27**2;
      const jogador = jogo.app.estacao?.explorador?.pos;
      for (const [id,{modelo}] of equipes) {
        const perto = jogador && dentroArea(jogador.x,jogador.z,SETORES_MAPA[id].area);
        const [x,z] = perto ? paraLocal(id,jogador.x,jogador.z) : [0,0];
        modelo.animar(anim,p => jogo.atividadeEquipe(s,id,p),perto ? [{x,y:jogador.y,z}] : []);
      }
      if (postoEnvase.visible && suporteEnvase.visible && (camera.x-cx)**2+(camera.z-cz)**2 < 17**2) {
        envaseAtivo = !!equipes.get('cantina')?.modelo.trabalhando('envasar');
        atualizarArvore(postoEnvase,anim);
      } else envaseAtivo = false;
      for (const e of s.entregas) {
        const c = cargas.get(e.id);
        if (!c) continue;
        const volta = s.tempo >= e.fim;
        const fracao = volta ? (e.retorno-s.tempo)/(e.retorno-e.fim) : (s.tempo-e.inicio)/(e.fim-e.inicio);
        let {x,y,z,angulo} = posicaoEntrega(c.trajeto,fracao);
        if (Math.abs(y) < .06 && Math.abs(z-10) < .04) {
          z += volta ? -.55 : .55;
        }
        const pos = c.npc.raiz.position;
        const passo = c.iniciada ? 1-Math.exp(-12*anim.dt) : 1;
        pos.set(pos.x+(x-pos.x)*passo,pos.y+(y-pos.y)*passo,pos.z+(z-pos.z)*passo);
        c.npc.raiz.visible = pos.y >= -.05 || mostrarPorao;
        c.iniciada = true;
        c.npc.raiz.rotation.y = angulo+(volta ? Math.PI : 0);
        c.caixa.visible = !volta;
        c.npc.animar(anim,1.4,!volta && 'carregar');
      }
    },
    pertoDaPorta(z) {
      for (const {npc,iniciada} of cargas.values()) {
        const pos = npc.raiz.position;
        if (iniciada && pos.y > -.12 && pos.x**2+(pos.z-z)**2 < 2.1**2) return true;
      }
      return false;
    },
    dispose() {
      descartado = true;
      separarLab();
      organizacao.remover('lab');
      bancoLab.removeFromParent();
      bancoLab.traverse(o => o.geometry?.dispose());
      Object.values(fabrica).forEach(estacao => estacao.dispose?.());
      postoEnvase.traverse(o => { o.geometry?.dispose(); if (o.material?.map && !o.userData.matKey) {
        o.material.map.dispose(); o.material.dispose();
      } });
      equipes.forEach(({modelo}) => modelo.dispose());
      cargas.forEach(c => {
        c.npc.dispose();
        c.caixa.traverse(o => o.geometry?.dispose());
      });
    },
  };
}
