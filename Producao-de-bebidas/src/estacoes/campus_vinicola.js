import { movimentoReduzido } from '../render/movimento.js';
import { montarEquipeCasaLimpeza } from './equipe_casa_limpeza.js';
import { montarHigieneVisual, marcarTampoHigiene } from './higiene_visual.js';
import { estadoHigieneSetor } from '../sim/higiene_setores.js';
import { roboLimpezaInstalado } from '../sim/robos_limpeza.js';
import { mudouProjecao,projetarOrganizacao } from '../sim/projecoes_cena.js';
import * as THREE from '../../vendor/three.module.js';
import { geoCopa } from './campo/lotes_botanicos.js';
import { App } from '../app/app.js';
import { atualizarArvore,cilindro,esfera,grupo } from '../render/kit.js';
import { ROTAS } from '../rotas/indice.js';
import { carregarDemo } from '../rotas/demos.js';
import { Lot } from '../sim/lot.js';
import { aplicarTema,malha,temaAtual } from '../render/temas.js';
import { montarCeuEFloresta,plantarArvore } from './ambiente.js';
import { arvoresDePomarDecorativas, uvChao } from './paisagem_campo.js';
import { horaSolar } from '../sim/vinicola.js';
import { FUNDOS_MERCADO } from '../sim/layout_mercado.js';
import { posicaoEntrega,SETORES_MAPA,trajetoEntrega } from '../sim/mapa_vinicola.js';
import { criarCaminhosArea,dentroArea } from './caminhos_mercado.js';
import { equipe3D,frenteEquipamento,pessoa3D } from './pessoas_vinicola.js';
import { montarEnvasadoraCantina } from './maquinas/destilacao_envase.js';
import { balanca } from './maquinas/recepcao_preparo.js';
import { montarFabricaFermentados } from './fabrica_fermentados.js';
import { PORTAS_OFICINA,POSICOES_OFICINA,ORIGEM_OFICINA,ZONAS_OFICINA } from './oficina_predio.js';
import { montarVisitantesFarmacia } from './visitantes_farmacia.js';
import { montarPracaFermentados } from './praca_fermentados.js';
import { montarFarmacia } from './farmacia.js';
import { visualFarmacia } from './farmacia_perfil_visual.js';
import {montarRobosCampus} from './robos_campus.js';
import { montarCasaLimpeza,PORTA_CASA_LIMPEZA } from './casa_limpeza.js';
import { montarHigiene } from './higiene_ambientes.js';
import { criarServicoRobo, RAIO_ROBO } from './robo_percurso.js';
import { montarExpansaoCampo } from './expansao_campo.js';
import { montarEquipesSetoresNovos } from './equipe_setores_novos.js';
import { PORTAS_CAMPUS, PORTAS_FARMACIA_INTERNA, portaDeCorrer } from './portas_campus.js';
import { montarDecoracaoCantina } from './decoracao_cantina.js';
import { criarPulsoVisual } from './pulso_visual.js';
import { criarVisibilidadeInteriores,pausarMatrizesOcultas } from './visibilidade_interiores.js';
import { criarOclusao } from './oclusao_campus.js';
import {montarSalaoFestas,AREA_SALAO,AREA_PISCINA_SALAO} from './salao_festas.js';
import {montarDecoracaoSazonal} from './decoracao_sazonal.js';
import {montarInvernoVisual} from './inverno_visual.js';
import {AREA_BIBLIOTECA,montarBibliotecaVinicola} from './biblioteca_vinicola.js';
import {montarPavilhaoConcurso,AREA_CONCURSO} from './pavilhao_concurso.js';
import {montarEstufaCultivo,AREA_ESTUFA} from './estufa_cultivo.js';
import { montarClimaCultivo3D } from './clima_cultivo_3d.js';

const verde = 0x354e43, carvalho = 0x96704e;
const IDS = ['campo','cantina','lab'];
const VISITAVEIS = [...IDS,'fabrica','praca','farmacia','estufa','concurso','salao','biblioteca','limpeza'];
const ETAPA_PRODUCAO = { vinho:2,cerveja:4,cachaca:2,refrigerante:4,hidromel:2,uisque:7,vodca:1,gim:2 };

export async function montarSetorDaRota({produto,tipo},id,{motorDesengace} = {}) {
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
  await carregarDemo(app);
  const {default:montar} = await app.etapa.estacao();
  const estacao = await montar({...app.contexto(),mapa:true,motorDesengace:produto === 'vinho' ? motorDesengace : null},app.etapa);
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

/** Devolve a vez ao navegador, para a tela de carregamento andar, e adianta os shaders do que acabou de ser montado. */
const respiro = () => new Promise(ok => setTimeout(ok,0));

export async function montarCampus(raiz,{s,jogo,add,bloco,placa,laboratorio,organizacao,progresso=()=>{}}) {
  const {motor} = jogo.app, total = 11;
  let prontas = 0;
  const pronto = async (parte) => {
    if (parte) motor.adiantar?.(parte); // o catálogo monta o campus com um motor simulado
    progresso(++prontas/total);
    await respiro();
  };
  const chaveRota = () => s.produto+':'+s.tipo;
  const chaveInicial = chaveRota();
  let desengaceAtivo = false;
  const automacaoCantina = {motorDesengace:() => desengaceAtivo};
  const [campoInicial,cantinaInicial] = await Promise.all([montarSetorDaRota(s,'campo'),montarSetorDaRota(s,'cantina',automacaoCantina)]);
  await pronto(campoInicial.grupo);
  await pronto(cantinaInicial.grupo);
  const campus = grupo('Complexo da vinícola'), base = grupo('Terreno e caminhos');
  raiz.add(campus);
  pausarMatrizesOcultas(campus);
  const interiores=criarVisibilidadeInteriores();
  let organizacaoEmVista=null;
  campus.add(base);
  const paisagem = montarCeuEFloresta({raio:165,excluir:{xMin:-38,xMax:42,zMin:-38.2,zMax:37},incluirChao:false,haloSuave:true,ciclo:true,recuarRelevo:true});
  base.add(paisagem);
  const inverno=montarInvernoVisual(raiz,paisagem);
  const chuvaAmbiente = montarClimaCultivo3D(campus,paisagem,{s,coberto:({x,y,z}) => y < -.1 ||
    [cantinaLayout.area,labLayout.area,SETORES_MAPA.limpeza.area,SETORES_MAPA.fabrica.area,SETORES_MAPA.farmacia.area,AREA_BIBLIOTECA,AREA_CONCURSO,[24.82,34.34,14.57,27.43],
      [-6.35,6.35,-FUNDOS_MERCADO.at(-1)-.15,4.95]].some(area=>dentroArea(x,z,area,-.08)) ||
    (s.cultivoAvancado?.equip?.includes('cobertura')&&dentroArea(x,z,AREA_ESTUFA,-.08))
  });
  let proximoCeu = 0;
  const contextoSetor = {s,add,bloco,placa,
    podeVenderPraca:() => jogo.pracaComVisitantes() && !jogo.menuAberto&&!s.concursos?.ativo&&!s.salaoFestas?.ativo,
    jogadorPraca:() => jogo.app.estacao?.explorador?.pos,
    aoVenderPraca:() => { jogo.persistir(); jogo.renderVisita(); },
  };
  const campoExtra = montarExpansaoCampo(campus,contextoSetor);
  const estufaCultivo=montarEstufaCultivo(campus,contextoSetor);
  await pronto(estufaCultivo.raiz);
  const pavilhaoConcurso=montarPavilhaoConcurso(campus,contextoSetor);
  await pronto(pavilhaoConcurso.raiz);
  const festasCampus=montarDecoracaoSazonal(base,{...contextoSetor,ampliarMapa:true,
    habilitada:()=>jogo.app.motor.desempenho?.decoracoesSazonais!=='off',
    coberturas:[cantinaLayout.area,labLayout.area,SETORES_MAPA.limpeza.area,SETORES_MAPA.fabrica.area,SETORES_MAPA.farmacia.area,AREA_BIBLIOTECA,
      AREA_CONCURSO,[24.82,34.34,14.57,27.43],[-6.35,6.35,-FUNDOS_MERCADO.at(-1)-.15,4.95],AREA_ESTUFA]});
  const salaoFestas=montarSalaoFestas(campus,contextoSetor);
  await pronto(salaoFestas.raiz);
  const biblioteca=montarBibliotecaVinicola(campus,contextoSetor);
  await pronto(biblioteca.raiz);
  let aberturaBiblioteca=0;
  const fabricaNova = montarFabricaFermentados(campus,contextoSetor);
  await pronto(fabricaNova.raiz);
  const casaLimpeza=montarCasaLimpeza(campus,contextoSetor);
  const equipeLimpeza=montarEquipeCasaLimpeza(campus,s,(tipo,progresso)=>casaLimpeza.acionarLogistica?.(tipo,progresso));
  const portasRobosFarmacia=[];
  const roboAtivo=()=>!jogo.menuAberto&&!s.concursos?.ativo&&!s.salaoFestas?.ativo;
  const farmaciaNova = montarFarmacia(campus,{...contextoSetor,portasParaRobo:portasRobosFarmacia,roboAtivo});
  await pronto(farmaciaNova.raiz);
  const equipesNovas = montarEquipesSetoresNovos(campus,{s,fabrica:fabricaNova,farmacia:farmaciaNova,estufa:estufaCultivo,pavilhao:pavilhaoConcurso,
    jogador:() => jogo.app.estacao?.explorador?.pos});
  const pracaNova=montarPracaFermentados(campus,contextoSetor);
  await pronto(pracaNova.raiz);
  const novosSetores = [fabricaNova,pracaNova,farmaciaNova,campoExtra,equipesNovas,estufaCultivo,pavilhaoConcurso,festasCampus,salaoFestas,biblioteca,casaLimpeza];
  const colisoes = [];
  for(const setor of novosSetores)pausarMatrizesOcultas(setor.raiz);
  if(biblioteca.interior)pausarMatrizesOcultas(biblioteca.interior);
  const {raiz:raizFarmacia}=farmaciaNova;
  const interiorFarmacia=raizFarmacia?.children.find(o=>o.name.startsWith('Interior detalhado'));
  pausarMatrizesOcultas(interiorFarmacia);
  const pulsoVisual = criarPulsoVisual();
  const mascaras = new WeakMap(), ocultosNoRender = new Set(), restaurarVisibilidade = [];
  function detalhe(obj,mostrar) {
    let d = mascaras.get(obj);
    if (!d) {
      if (mostrar) return;
      const lista=[];
      obj.traverse(o=>{if((o.isMesh||o.isSprite||o.isLine)&&o.layers)lista.push([o,o.layers.mask]);});
      d={lista,mostrar:true};
      mascaras.set(obj,d);
      pausarMatrizesOcultas(obj,()=>d.mostrar);
    }
    if (d.mostrar === mostrar) return;
    d.mostrar = mostrar;
    if (mostrar) ocultosNoRender.delete(obj); else ocultosNoRender.add(obj);
    for(const [o,mask] of d.lista)o.layers.mask=mostrar ? mask : (1<<29);
  }
  const portas=[...PORTAS_CAMPUS,...PORTAS_FARMACIA_INTERNA,...PORTAS_OFICINA].map(def=>portaDeCorrer(campus,def));
  const portaCasaLimpeza=portaDeCorrer(campus,PORTA_CASA_LIMPEZA);
  const portasOficina=portas.slice(PORTAS_CAMPUS.length+PORTAS_FARMACIA_INTERNA.length);
  const portaisRobosTecnicos=portas.slice(PORTAS_CAMPUS.length+2,PORTAS_CAMPUS.length+4);
  portasRobosFarmacia.push(...portaisRobosTecnicos);
  portas.push(portaCasaLimpeza);
  const superficial=(o,t)=>{o.userData.neveSuperficie=t;return o;};
  const piso = (w,d,x,z) => superficial(bloco(base,w,.018,d,x,-.038,z,'passeioVinicola',0xe9d9c5),'passagem');
  const grama = (w,d,x,y,z,cor) => uvChao(superficial(bloco(base,w,.14,d,x,y,z,'gramaVinicola',cor),'terreno'),{x,z});
  grama(78,113,-45,-.13,6,0xf6eed2);
  // A grama termina na borda do tanque para não cobrir a lâmina de água.
  const [px1,px2,pz1,pz2]=AREA_PISCINA_SALAO;
  for(const [x1,x2,z1,z2] of [[6,px1,-50.5,62.5],[px2,84,-50.5,62.5],[px1,px2,-50.5,pz1],[px1,px2,pz2,62.5]])
    grama(x2-x1,z2-z1,(x1+x2)/2,-.13,(z1+z2)/2,0xf6eed2);
  grama(12.06,54,0,-.13,31.73,0xe3e2c1);
  const terrenoFundo = grama(12.06,1,0,-.13,0,0xe9e1c1);
  grama(16,43,0,-.14,-38.4,0xe1e6c7);

  const pontos = [], uv = [], indices = [];
  for (let i=0;i<=34;i++) {
    const x = -28+i*1.85, centro = 10.22+.21*Math.sin(i*.34)+.12*Math.sin(i*.91);
    const meia = 2.03+.24*Math.cos(i*.44);
    for (const lado of [-1,1]) {
      const z = centro+lado*meia;
      pontos.push(x,-.023,z); uv.push(x*.65,z*.65);
    }
    if (i < 34) indices.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);
  }
  const caminho = new THREE.BufferGeometry();
  caminho.setAttribute('position',new THREE.Float32BufferAttribute(pontos,3));
  caminho.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  caminho.setIndex(indices);
  caminho.computeVertexNormals();
  const passeio = malha(caminho,'passeioVinicola',0xe4d4c3);
  passeio.castShadow = false;
  base.add(superficial(passeio,'passagem'));
  piso(3.75,3.75,0,7.95);
  piso(2.55,4.15,32,12.59);
  piso(2.85,4.1,1.87,13.05);
  piso(3.30,3.86,cantinaLayout.entrada[0],13.07);
  piso(3.30,3.86,labLayout.entrada[0],13.07);
  piso(2.63,5.24,-24.2,13.5);
  piso(2.68,2.04,25.4,8.96);
  piso(2.26,17.35,19.55,1.10);
  piso(5.45,1.66,22.45,-6.90);
  piso(6.25,1.46,16.52,-4.37);
  piso(2.12,1.28,13.35,-4.92);
  piso(3.1,3.2,-18,7.8);
  // Acesso pelo lado leste do pátio, distinto do caminho da Oficina.
  const [casaX,casaZ]=SETORES_MAPA.limpeza.entrada;
  piso(2.10,3.28,casaX,casaZ+1.49);
  piso(1.22,18.65,-7.67,-.52);
  piso(.70,1.95,-8.52,-9.55);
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
  const construcoes = [[-6.35,6.35,-FUNDOS_MERCADO.at(-1)-.15,4.95],cantinaLayout.area,labLayout.area,SETORES_MAPA.limpeza.area,SETORES_MAPA.fabrica.area,SETORES_MAPA.praca.area,SETORES_MAPA.farmacia.area,AREA_BIBLIOTECA,[-35.6,-28,-5.2,8.4]];
  const livreParaVegetacao = (x,z,raio) => !construcoes.some(area => dentroArea(x,z,area,raio));
  const arvores = [], pontosPomar = [];
  for (const [x,z] of [[-29,1],[-29.4,13.1],[-11,-6],[22,6],[27,20],[27.8,15.3],[23,-2],[18,-9],[-21,-9]]) {
    if ((dentroArea(x,z,AREA_ESTUFA,2.30)||dentroArea(x,z,AREA_SALAO,2.30)) || !livreParaVegetacao(x,z,2.11) || !plantarArvore(arvores,x,z,2.08)) continue;

    pontosPomar.push([x,z]);
    colisoes.push([x-.30,x+.30,z-.29,z+.29]);
  }
  base.add(arvoresDePomarDecorativas(pontosPomar));

  for (const [x,z] of [[-7.7,5.7],[-6.9,6.9],[6.9,6.9],[7.7,5.7],[-24,8],[-21.5,7.9],[7.1,12.8],[21.4,12.8],[28,11.6]]) {
    if (!livreParaVegetacao(x,z,.8)) continue;
    for (const [dx,dz,escala] of [[-.34,.13,.74],[0,-.24,1.05],[.31,.25,.88]]) {
      const geo = geoCopa(26,1+x+dx*9,.46,8,0).scale(.47,.47,.47);
      const moita = add(base,malha(geo,'folhagemPaisagem',escala > 1 ? 0xc0ca9c : 0xa4b58c),x+dx,.18,z+dz);
      moita.rotation.y = dx*3.16 + dz*4.4;
      superficial(moita,'copa').scale.set(1.1*escala,.66*escala,escala);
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
  const decorCantina = montarDecoracaoCantina(cantina,{placa,s});
  const [xCantina,zCantina] = cantinaLayout.origem;
  const pipaX=xCantina-6.58,pipaZ=zCantina+3.43;
  const bloqueioPipa=[pipaX-.64,pipaX+.64,pipaZ-.64,pipaZ+.64];
  colisoes.push(bloqueioPipa);
  const fabrica = {campo:campoInicial,cantina:cantinaInicial};
  // A rota da cantina mostra a etapa de preparo, nÃ£o a linha de envase.
  // Exibimos a envasadora instalada sem trocar a cena nem avanÃ§ar a simulaÃ§Ã£o.
  let envaseAtivo = false;
  const postoEnvase = montarEnvasadoraCantina({getLigada:() => envaseAtivo,
    getRose:() => {
      const proximo=s.pronto.find(l=>l.litros>0);
      return proximo ? proximo.bebida==='vinho'&&proximo.estilo==='rose' : s.produto==='vinho'&&s.tipo==='rose';
    },
    getContagem:() => s.garrafas.filter(l => l.bebida === s.produto).reduce((n,l) => n+l.qtd,0)});
  add(cantina,postoEnvase,5.05,0,4.55);
  const cargasBalanca = {vinho:'uvas',cachaca:'cana',gim:'sacos',cerveja:'sacos',uisque:'sacos',vodca:'sacos',cafe:'sacos',refrigerante:'sacos',kombucha:'sacos'};
  // Só conta a matéria-prima já recebida, não entregas ainda em trânsito.
  const postoPesagem = balanca({getKg:() => Object.hasOwn(cargasBalanca,s.produto) ? s.materia[s.produto] ?? 0 : 0,
    getCarga:() => s.produto === 'vinho' && s.tipo === 'branco' ? 'uvas_brancas' : cargasBalanca[s.produto] ?? 'sacos'});
  postoPesagem.name = 'Balança de recebimento';
  postoPesagem.rotation.y = Math.PI;
  add(cantina,postoPesagem,-5.8,0,4.05);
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
  // Quem está num destes prédios só vê a casca dos vizinhos: o miolo deles e o viveiro do vinhedo ficam fora do desenho.
  const PREDIOS_FECHADOS = ['fabrica','farmacia','lab'];
  let recolhido = false, apoiosCampo = [], etiquetasCampo = [], parcelasCampo = [];
  const posApoio = new THREE.Vector3();
  function registrarSetor(id,estacao) {
    if (id === 'campo') {
      apoiosCampo = []; etiquetasCampo = []; parcelasCampo = [];
      estacao.grupo.traverse(o => { if (o.isSprite) etiquetasCampo.push(o); });
      // As plantas só eram preenchidas quando alguém chegava perto: de longe e no organizador, sobravam os postes.
      atualizarArvore(estacao.grupo,{...motor.anim,dt:0,camera:motor.camera});
    }
    pausarMatrizesOcultas(estacao.grupo);
    organizacao.remover(id);
    const prefixo = estacao.grupo.name.replace(/[^\w:-]/g,'');
    for (const [i,obj] of [...estacao.grupo.children].entries()) {
      if (obj.name.startsWith('ambiente:') || obj.isSprite) continue;
      const parcelas = obj.userData.parcelas;
      if (id === 'campo' && parcelas?.length) {
        parcelasCampo.push(...parcelas);
        parcelas.forEach((parcela,k) => {
          const x = campoLayout.origem[0]+parcela.position.x, z = campoLayout.origem[1]+parcela.position.z;
          const passagem = Array.from({length:4},(_,fila) => [-2.38,2.38,-2.38+fila*1.46,-2.02+fila*1.46]);
          organizacao.registrar(id,`${prefixo}-parcela-${k}`,parcela.name,parcela,{base:{x,z,giro:0},medidas:[-2.6,2.6,-3.1,3.1],passagem});
        });
        for (const [k,extra] of obj.children.filter(o => o.name === 'Fases fenológicas BBCH' || o === obj.userData.adubos).entries()) {
          organizacao.registrar(id,`${prefixo}-apoio-${k}`,extra.name || 'Insumos da plantação',extra);
          apoiosCampo.push(extra);
        }
        continue;
      }
      if (!obj.isGroup && !obj.isMesh) continue;
      if (obj.isMesh && obj.geometry?.type === 'PlaneGeometry') continue;
      organizacao.registrar(id,`${prefixo}-${i}`,obj.name === 'célula' ? 'Máquinas interligadas' : obj.name || (id === 'campo' ? 'Canteiro' : 'Equipamento'),obj);
    }
    if (id === 'cantina') {
      organizacao.registrar(id,'linha-envase','Envasadora da cantina',postoEnvase,{disponivel:() => !!s.equipamentos.envase});
      organizacao.registrar(id,'balanca-recebimento',postoPesagem.name,postoPesagem);
    }
    organizacao.aplicar(id);
  }
  registrarSetor('campo',fabrica.campo);
  registrarSetor('cantina',fabrica.cantina);

  function sincronizarRota() {
    const chave = chaveRota();
    if (chave === exibida || carregando) return;
    carregando = true;
    desengaceAtivo = false;
    Promise.all([montarSetorDaRota(s,'campo'),montarSetorDaRota(s,'cantina',automacaoCantina)]).then(([campo,producao]) => {
      if (descartado || chave !== chaveRota()) {
        [campo,producao].forEach(descartarSetor);
        return;
      }
      for (const [id,estacao] of [['campo',campo],['cantina',producao]]) {
        fabrica[id].grupo.traverse(obj => ocultosNoRender.delete(obj));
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
  const tetoCantina = superficial(bloco(base,16.24,.16,12.25,cx,altura+.08,cz,'rebocoVinicola',0x434c47),'telhado');
  for (const lado of [-1,1]) bloco(base,6.85,altura,.22,cx+lado*4.575,altura/2,fachada,'rebocoVinicola',0x65726c);
  bloco(base,2.30,2.12,.22,cx,4.14,fachada,'rebocoVinicola',0x65726c);
  // Instalações e sinalização da sala, sem obstáculos novos no corredor.
  for (const x of [cx-4.1,cx,cx+4.1]) for (const z of [18.3,23.4]) {
    bloco(base,.18,.38,.13,x,5.01,z,'inoxEscuro',0x46524e);
    bloco(base,2.18,.12,.30,x,4.77,z,'inoxEscuro',0x46524e);
    bloco(base,2.02,.023,.20,x,4.699,z,'papel',0xffebc5);
  }
  for (const [x,texto,sub] of [[-5.8,'RECEBIMENTO','TRIAGEM E PESAGEM'],[5.05,'ENVASE','GARRAFAS E EMBALAGENS']]) {
    bloco(cantina,3.55,.46,.075,x,2.95,5.83,'inoxEscuro',0x2c4338);
    placa(cantina,3.35,.37,x,2.95,5.775,texto,sub,Math.PI);
  }
  for (const x of [-1.25,1.25]) for (let i=0;i<8;i++) {
    const marca = bloco(cantina,.035,.006,.42,x,.008,1.1+i*.56,'pintura',0xd8aa57);
    marca.castShadow = false;
  }
  add(base,new THREE.PointLight(0xffe2bb,56,12,1.8),cx,4.2,20.6);
  add(base,new THREE.PointLight(0xffeddc,52,13,1.9),labLayout.origem[0],4.42,labLayout.origem[1]-.6);
  placa(base,2.08,.31,cx,3.35,fachada-.13,'CANTINA',null,Math.PI);
  placa(base,2.10,.31,labLayout.entrada[0],2.99,labLayout.entrada[1]-.13,'LABORATÓRIO',null,Math.PI);

  const [lx,lz] = labLayout.origem;
  const {sala,conteudo} = laboratorio;
  pausarMatrizesOcultas(conteudo);
  pausarMatrizesOcultas(decorCantina.raiz);
  pausarMatrizesOcultas(postoEnvase);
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
  let colisoesLab = bloqueiosLab(), obstaculosMoveisRoboLab=[];
  const higieneLab=montarHigiene(campus,{nome:'Higienização do laboratório',
    pontos:[{id:'filtro-hepa',pos:[13.2,4.776,18.35]}],
    patrulhas:[{idRobo:'lab',instalado:()=>roboLimpezaInstalado(s,'lab'),nome:'Robô do laboratório de bebidas',aoPassar:criarServicoRobo(s,'lab',{ativo:roboAtivo}),grade:{
      limites:[6.65,23.38,15.25,25.16],base:[17.18,15.79],livre(x,z){
        const perto=([a,b,c,d])=>x>a-RAIO_ROBO&&x<b+RAIO_ROBO&&z>c-RAIO_ROBO&&z<d+RAIO_ROBO;
        return !limiteLab.some(perto)&&!colisoesLab.some(perto)&&!obstaculosMoveisRoboLab.some(perto);
      },
    }}],
  });
  const acoesHigieneOficina=[];
  const areaLavagemOficina=[[-28.42,-27.29,30.31,30.92],[-28.30,-27.26,31.04,32.12],[-27.14,-26.23,31.84,32.33],[-27.20,-26.52,33.14,33.72]];
  const higieneOficina=montarHigiene(campus,{nome:'Higienização da oficina de fermentados',
    pontos:[{id:'posto-higiene',pos:POSICOES_OFICINA.higienizacao}],
    patrulhas:[{idRobo:'oficina',instalado:()=>roboLimpezaInstalado(s,'oficina'),nome:'Robô do anexo de apoio da oficina',aoPassar:criarServicoRobo(s,'oficina',{ativo:roboAtivo}),
      grade:{limites:[-28.55,-19.86,29.28,33.70],base:POSICOES_OFICINA.robot,livre(x,z){
        const em=([a,b,c,d])=>x>a-RAIO_ROBO&&x<b+RAIO_ROBO&&z>c-RAIO_ROBO&&z<d+RAIO_ROBO;
        return !fabricaNova.colisoes.some(em)&&!areaLavagemOficina.some(em);
      }},
    }],
    registrar(obj,cfg,acionar){
      obj.userData.acao='usarPiaHigiene';
      acoesHigieneOficina.push({obj,acao:'usarPiaHigiene',posicao:[cfg.pos[0],0,cfg.pos[2]+.78],
        rotulo:'Usar posto de higienização',executar:acionar});
    },
  });
  colisoes.push(...areaLavagemOficina);
  colisoes.push(...limiteLab,...limiteCantina,[campoLayout.origem[0]-8.14,campoLayout.origem[0]+8.14,-5.27,-5.11]);
  organizacao.reservar('campo',() => [[-19.1,-16.9,6.32,8.42]]);
  organizacao.reservar('cantina',() => [[cx-1.16,cx+1.16,14.67,17.65],bloqueioPipa]);
  organizacao.reservar('lab',() => [...colisoesLab,[lx-1.10,lx+1.10,14.7,17.60]]);

  function naPortaDoLab(pos) {
    return pos && pos.y > -.12 && (pos.x-lx)**2+(pos.z-labLayout.entrada[1])**2 < 2.35**2;
  }
  function passagemLab() {
    if (naPortaDoLab(jogo.app.estacao?.explorador?.pos)||equipeLimpeza.posicoes.some(naPortaDoLab)) return true;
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
  let ultimaProjecaoColisoes;
  let movelCantinaRobo=[];
  function atualizarColisoes(forcar=true) {
    const valores=[laboratorio.grupo.parent,fabrica.campo,fabrica.cantina,colisoesLab,
      s.equipamentos.labFrio,s.equipamentos.labPreparo,s.equipamentos.labCromato,s.equipamentos.labOptica];
    for(const a of campoExtra.colisoes??[])valores.push(...a);
    projetarOrganizacao(s.organizacao,IDS,valores);
    if(!forcar&&!mudouProjecao(ultimaProjecaoColisoes,valores))return;
    ultimaProjecaoColisoes=valores;
    if (laboratorio.grupo.parent === lab) organizacao.aplicar('lab');
    const moveis=Object.fromEntries(IDS.map(id=>[id,organizacao.obstaculos(id)]));
    colisoesMoveis=IDS.flatMap(id=>moveis[id]);
    obstaculosMoveisRoboLab=moveis.lab;
    movelCantinaRobo=moveis.cantina;
    for (const id of IDS) {
      const local = ([a,b,c,d]) => {
        const p = paraLocal(id,a,c), q = paraLocal(id,b,d);
        return [Math.min(p[0],q[0]),Math.max(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[1],q[1])];
      };
      const extras = id === 'lab' ? colisoesLab : id === 'campo' ? campoExtra.colisoes ?? [] : id === 'cantina' ? [bloqueioPipa] : [];
      const areas = [...extras,...moveis[id]].map(local);
      const chave = areas.flat();
      if (!mudouProjecao(caminhosEquipes.get(id)?.chave,chave)) continue;
      const limite = local(SETORES_MAPA[id].area);
      caminhosEquipes.set(id,{chave,rota:criarCaminhosArea(areas,([x,z]) => dentroArea(x,z,limite,-.23))});
    }
  }
  atualizarColisoes();
  await respiro();
  const robosCampus=montarRobosCampus(campus,{s,biblioteca,pavilhaoConcurso,estufaCultivo,salaoFestas,casaLimpeza,
    cantina:()=>[...limiteCantina,bloqueioPipa,...movelCantinaRobo]});
  // Manchas em superfícies reais, desacopladas de colisão e dos modelos de higiene existentes.
  const tampaFarmacia=raizFarmacia?.getObjectByName('Tampo do caixa');
  if(tampaFarmacia)marcarTampoHigiene(tampaFarmacia,'farmacia',{margem:.83});
  const balcaoPracaHigiene=pracaNova.raiz.getObjectByName('Balcão dos fermentados');
  if(fabricaNova.interior?.tampo)marcarTampoHigiene(fabricaNova.interior.tampo,'oficina',{margem:.86});
  const higieneOperacional=montarHigieneVisual(campus,{simulacao:s,locais:[
    {setor:'cantina',ancora:postoPesagem,superficies:[
      {x:-.38,y:.145,z:.28,largura:.53,profundidade:.63},
    ]},
    {setor:'cantina',superficies:[
      {x:-10.22,y:.020,z:16.55,largura:1.50,profundidade:1.11,tipo:'piso'},
    ],apoio:{x:-8.84,y:.010,z:16.56,tipo:'carrinho',funcionario:{x:-.56,z:.33,giro:-Math.PI/2},
      lavagem:{x:.99,z:.18,funcionario:{x:1.03,z:.88,giro:0}},
      lavadora:{x:-.67,z:-.21,nome:'Lavadora fechada da cantina'},
    }},
    {setor:'oficina',superficies:[
      {x:-25.83,y:.034,z:32.15,largura:1.48,profundidade:1.09,tipo:'piso'},
    ],apoio:{x:-26.70,y:.020,z:32.11,tipo:'carrinho',estacionado:true,funcionario:{x:1.05,y:.020,z:.27,giro:0},
      lavagem:{x:-1.09,z:-.74,funcionario:{x:-1.05,z:-.04,giro:0}},
      lavadora:{x:-.16,z:1.29,nome:'Lavadora fechada do anexo da oficina'},
    }},
    {setor:'farmacia',superficies:[
      {x:24.02,y:.026,z:-9.08,largura:1.39,profundidade:1.34,tipo:'piso'},
    ],apoio:{x:23.25,y:.011,z:-9.07,tipo:'carrinho',funcionario:{x:.55,z:-.37,giro:Math.PI}}},
    // A bancada fixa usa a referência local do mapa, sem inserir etiquetas
    // no laboratório portátil que sai desta cena ao trocar de modo.
    {setor:'lab',ancora:lab,superficies:[
      {x:.56,y:.92,z:-1.0,largura:7.32,profundidade:1.31},
    ]},
    {setor:'lab',superficies:[
      {x:19.92,y:.020,z:18.38,largura:1.37,profundidade:1.10,tipo:'piso'},
    ],apoio:{x:20.34,y:.008,z:18.18,tipo:'carrinho',funcionario:{x:-.65,z:.62,giro:Math.PI}}},
    {setor:'praca',ancora:balcaoPracaHigiene||campus,superficies:balcaoPracaHigiene?[
      {x:-.77,y:.952,z:.365,largura:.72,profundidade:.089},
      {x:.69,y:1.547,z:-.07,largura:.70,profundidade:.207},
    ]:[]},
    {setor:'praca',superficies:[
      {x:24.75,y:.032,z:6.00,largura:1.22,profundidade:1.46,tipo:'piso'},
    ],apoio:{x:23.82,y:.013,z:6.60,tipo:'carrinho',funcionario:{x:.57,z:-.28,giro:Math.PI}}},
    {setor:'festas',ancora:salaoFestas.raiz,superficies:[
      {x:-5.71,y:.796,z:-4.49,largura:.68,profundidade:.68},
      {x:-3.15,y:.796,z:-2.60,largura:.68,profundidade:.68},
      {x:-2.78,y:.041,z:-4.40,largura:1.60,profundidade:1.31,tipo:'piso'},
    ],apoio:{x:-2.75,y:.024,z:-4.42,tipo:'carrinho',funcionario:{x:-.56,z:.21,giro:0}}},
  ]});
  const visitantesFarmacia=montarVisitantesFarmacia(campus,{s,farmacia:farmaciaNova,
    jogador:()=>jogo.app.estacao?.explorador?.pos,podeVisitar:()=>!jogo.menuAberto});
  await respiro();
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
    if (id === 'cantina' && acao === 'desengacar') {
      if (exibida !== chaveRota()) return null;
      const maquina = estacao.maquinas.find(m => m.id === 'desengacadeira');
      return frenteEquipamento(maquina?.obj,origem,i,rotas);
    }
    if (id === 'campo') {
      const parcelas = [];
      estacao.grupo.traverse(obj => { if (obj.userData.parcelas) parcelas.push(...obj.userData.parcelas); });
      for (const parcela of campoExtra.parcelas ?? []) if (!parcela.userData.cultivoManual && parcela.parent?.visible && parcela.visible) parcelas.push(parcela);
      for (let n=0;n<parcelas.length;n++) {
        const alvo = frenteEquipamento(parcelas[(i+n+s.dia-1)%parcelas.length],origem,i,rotas);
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
    for (const setor of novosSetores) setor.sincronizar?.();
    if (laboratorio.atualizarEquipamentos(s.equipamentos)) colisoesLab = bloqueiosLab();
    atualizarColisoes(false);
    const fundo = FUNDOS_MERCADO[s.ampliacaoMercado];
    if (terrenoFundo.scale.z !== 17-fundo) {
      terrenoFundo.scale.z = 17-fundo;
      terrenoFundo.position.z = -(17+fundo)/2;
      uvChao(terrenoFundo,{z:terrenoFundo.position.z,escalaZ:terrenoFundo.scale.z});
    }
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

  // As etiquetas da cantina passam por cima de tudo: do lado de fora, atravessavam a parede.
  let etiquetasCantina = [], estacaoEtiquetada = null;
  function esconderEtiquetasCantina(dentroDela) {
    if (estacaoEtiquetada !== fabrica.cantina) {
      estacaoEtiquetada = fabrica.cantina;
      etiquetasCantina = [];
      estacaoEtiquetada.grupo.traverse(o => { if (o.isSprite && o.material.depthTest === false) etiquetasCantina.push(o); });
    }
    for (const o of etiquetasCantina) detalhe(o,dentroDela);
  }
  const portaCantina = portas[PORTAS_CAMPUS.findIndex(p => p.id === 'cantina')];
  const oclusao = criarOclusao({
    // Os enfeites se espalham pelo campus inteiro: cada trecho conta como um setor.
    setores:() => [locais.campo,...novosSetores.filter(x => x !== equipesNovas && x !== festasCampus).map(x => x.raiz),...festasCampus.raiz?.children ?? []].filter(o => o?.isObject3D),
    loja:() => ({nivel:s.ampliacaoMercado,mobilia:mobiliaDaLoja}),
  });
  let mobiliaDaLoja = () => [];

  function atualizarCeu(anim,forcar = false) {
    if (!forcar && (!campus.visible || anim.t < proximoCeu)) return;
    proximoCeu = anim.t+.12;
    const luzes = motor.grupoLuzes ?? motor.cena?.getObjectByName('luzes');
    paisagem.userData.atualizarCeu(horaSolar(s,!!s.fechamentoPendente)/24,luzes);
    festasCampus.sincronizar(forcar);
    inverno.sincronizar(festasCampus.natal,festasCampus.vila);
    if(festasCampus.natal)inverno.sombrear(luzes);else chuvaAmbiente.sombrear(luzes);
    if (!forcar) for (const atualizar of paisagem.userData.atualizar) atualizar(anim);
  }

  function prepararOrganizacao(setor) {
    const vistaAnterior=organizacaoEmVista;
    organizacaoEmVista=setor;
    const tetoLab = sala.getObjectByName('Teto do Laboratório');
    const estado = [[campus,campus.visible],[conteudo,conteudo.visible],[tetoLab,tetoLab.visible],[tetoCantina,tetoCantina.visible],
      ...Object.values(fabrica).map(estacao => [estacao.grupo,estacao.grupo.visible])];
    campus.visible = true;
    conteudo.visible = true;
    if (setor === 'lab') tetoLab.visible = false;
    if (setor === 'cantina') {
      tetoCantina.visible = false;
      for (const o of [...fabrica.cantina.grupo.children.filter(o => !o.name.startsWith('ambiente:')),postoEnvase,postoPesagem]) detalhe(o,true);
      decorCantina.raiz.visible = true;
    }
    for (const estacao of Object.values(fabrica)) estacao.grupo.visible = true;
    return () => {
      organizacaoEmVista=vistaAnterior;
      for (const [obj,visivel] of estado) obj.visible = visivel;
    };
  }

  return {
    sincronizar,
    prepararOrganizacao,atualizarCeu,recarregarInverno:inverno.recarregar,
    /** Verdadeiro quando a câmera está dentro da oficina, da farmácia ou do laboratório. */
    recolhido:() => recolhido,
    /** `mobilia` devolve o que só existe dentro da loja. */
    definirMobiliaDaLoja(fn) { mobiliaDaLoja = fn; },
    renderizarVisiveis(render,camera) {
      // Poda a subárvore também na coleta de materiais do Three. A lógica
      // e a seleção continuam vendo exatamente os estados anteriores.
      try {
        for (const obj of ocultosNoRender) {
          if (!obj.parent) { ocultosNoRender.delete(obj); continue; }
          if (!obj.visible) continue;
          obj.visible = false;
          obj.userData.recortado = true;
          restaurarVisibilidade.push(obj);
        }
        if (camera && organizacaoEmVista == null && camera === jogo.app.motor.camera) oclusao.desenhar(render,camera);
        else render();
      } finally {
        for (const obj of restaurarVisibilidade) { obj.visible = true; obj.userData.recortado = false; }
        restaurarVisibilidade.length = 0;
      }
    },
    audioSalao:{ativo:()=>salaoFestas.audioAtivo?.()??false,
      ligar:()=>salaoFestas.liberarAudio?.()??false,desligar:()=>salaoFestas.pausarAudio?.()},
    recolocarLab,separarLab,
    postoFermentados(pos) {
      const [fabrica] = novosSetores;
      const perto = coords => Math.hypot(pos.x-coords[0],pos.z-coords[2]) < 1.65;
      const canteiros = Object.entries(fabrica.canteiros ?? {});
      const horta = canteiros.filter(([,p])=>perto(p)).sort(([,a],[,b])=>
        Math.hypot(pos.x-a[0],pos.z-a[2])-Math.hypot(pos.x-b[0],pos.z-b[2]))[0];
      if (horta) return {canteiro:horta[0]};
      const estacao = Object.entries(fabrica.postos ?? {}).find(([id,p])=>{
        const area=ZONAS_OFICINA[id]?.area;
        return perto(p)&&(!area||dentroArea(pos.x-ORIGEM_OFICINA[0],pos.z-ORIGEM_OFICINA[1],area,.04));
      });
      return estacao ? {maquina:estacao[0]} : {};
    },
    talhaoPerto(pos) {
      return Object.entries(campoExtra.postos ?? {}).find(([,p])=>Math.hypot(pos.x-p[0],pos.z-p[2])<1.85)?.[0] ?? null;
    },
    alvos(id) { return id === 'limpeza' ? casaLimpeza.botoes : id === 'farmacia' ? farmaciaNova.botoes??[] : id === 'biblioteca' ? biblioteca.botoes??[] : id === 'fabrica' ? [...(fabricaNova.botoes??[]),...acoesHigieneOficina] : id === 'cantina' ? decorCantina.botoes : id==='estufa'?estufaCultivo.botoes:id==='concurso'&&pavilhaoConcurso.posto?[pavilhaoConcurso.posto]:id==='salao'&&salaoFestas.posto?[salaoFestas.posto]:[]; },
    destacarLivro(id){biblioteca.destacarLivro?.(id);},
    acionar(item) {
      if(item.acao==='abrirCasaLimpeza'){jogo.abrir('higiene');return true;}
      if(item.acao==='abrirArmarioLimpeza')return item.executar?.()??false;
      if(item.acao==='abrirEstoqueLimpeza'){jogo.abrir('higiene');jogo.focar('higiene-estoque-casa');return true;}
      if(item.acao==='usarPiaHigiene')return item.executar?.()??false;
      if (item.acao === 'abrirFarmacia') {
        jogo.abrirFarmacia(item.equipamento);
        return true;
      }
      if (item.acao === 'demonstrarFarmacia') {
        return !!farmaciaNova.acionar && farmaciaNova.acionar(item)!==false;
      }
      const abrirAcervo=item.acao??item.obj?.userData.acao;
      if (abrirAcervo==='abrirBiblioteca'||abrirAcervo==='abrirLivroBiblioteca') {
        const prateleira=item.prateleira??item.obj?.userData.prateleira??'computador';
        const livro=item.livro??item.obj?.userData.livro??null;
        const pedido=++aberturaBiblioteca;
        if (movimentoReduzido()) {
          jogo.abrirBiblioteca(prateleira,livro);
        } else {
          if(livro)biblioteca.ativarLivro?.(livro);
          else biblioteca.ativar?.(prateleira);
          // Deixa o livro deslizar para fora antes de abrir a ficha.
          setTimeout(()=>{
            if (pedido===aberturaBiblioteca&&app.local==='mercado'&&!jogo.menuAberto&&
                app.estacao?.mercado?.setor()==='biblioteca') jogo.abrirBiblioteca(prateleira,livro);
          },livro?230:180);
        }
        return true;
      }
      if (item.acao === 'abrirSalaoFestas') { jogo.abrir('salao'); return true; }
      if (item.acao === 'abrirConcurso') { jogo.abrir('concursos'); return true; }
      if (item.acao === 'preparoEstufa') { jogo.abrir('agro'); jogo.focar('preparo-estufa'); return true; }
      if (item.acao === 'armario') return decorCantina.acionar();
      if (['tampa','controleOficina'].includes(item.acao) && fabricaNova.acionarBotao?.(item)) return true;
      if (item.maquina) { jogo.abrirFabrica({maquina:item.maquina}); return true; }
      return false;
    },
    atualizarLab:() => conteudo.visible,
    pisoSalao:(x,z)=>salaoFestas.pisoPalco?.(x,z)??null,
    podeAndar(x,z,{ignorarPiscina=false}={}) {
      const oeste = z > 15.65 || z >= -5.35 && z <= 8.65;
      const fundoHorta = x < -19.4 && z > 28;
      const limiteLeste=z>=1.74&&z<=11.2?42.0:z>=8.84&&z<=AREA_SALAO[3]+.08?39.65:29.7;
      if (x < (oeste ? -35.6 : -29.7) || x > limiteLeste || (z < -15.8 && !dentroArea(x,z,SETORES_MAPA.farmacia.area)) || z > (fundoHorta ? 34.4 : 29.5)) return false;
      if (Math.abs(x-lx) < 1.09 && Math.abs(z-labLayout.entrada[1]) < .24 && !sala.userData.portaLivre()) return false;
      if (portas.some(p=>p.bloqueia(x,z))||salaoFestas.portaBloqueia?.(x,z,.17)) return false;
      return ![colisoes,colisoesLab,colisoesMoveis,...novosSetores.map(setor => setor.colisoes ?? [])].some(areas => areas.some(a => !(ignorarPiscina&&a[0]===px1&&a[1]===px2&&a[2]===pz1&&a[3]===pz2)&&dentroArea(x,z,a,.17)));
    },
    setor(x,z) {
      return VISITAVEIS.find(id => {
        const area = SETORES_MAPA[id].area;
        const limites = id === 'praca' ? [area[0],area[1],1-3.52*(s.fermentados?.praca.nivel ?? 0),area[3]]
          : id === 'campo' && !(campoExtra.colisoes?.length) ? [-28,...area.slice(1)] : area;
        return dentroArea(x,z,limites);
      });
    },
    tick(anim,mostrarPorao,noPorao) {
      const camera = anim.camera.position;
      interiores.preparar(anim.camera);
      if (!noPorao) oclusao.remedir(anim.t);
      campus.visible = !noPorao;
      recolhido = campus.visible && organizacaoEmVista == null && camera.y > -.2 && camera.y < 3.4 && PREDIOS_FECHADOS.some(id => dentroArea(camera.x,camera.z,SETORES_MAPA[id].area));
      for (const o of apoiosCampo) if (o.parent) detalhe(o,!recolhido && o.getWorldPosition(posApoio).distanceTo(camera) < (anim.qualidade === 'baixa' ? 14 : 34));
      // As etiquetas dos talhões passam por cima de tudo: só valem para quem está no campo.
      const noCampo = !recolhido && dentroArea(camera.x,camera.z,SETORES_MAPA.campo.area,4);
      for (const o of etiquetasCampo) detalhe(o,noCampo);
      const fundoDaOficina = recolhido && anim.qualidade === 'baixa' && camera.z > 24;
      for (const o of parcelasCampo) if (o.parent) detalhe(o,!fundoDaOficina);
      if (festasCampus.vila?.isObject3D) detalhe(festasCampus.vila,!recolhido || festasCampus.vila.getWorldPosition(posApoio).distanceTo(camera) < 13);
      const jogador = jogo.app.estacao?.explorador?.pos;
      const agentesPorta = jogador ? [jogador,...visitantesFarmacia.posicoes()] : visitantesFarmacia.posicoes();
      const mostrarCasaLimpeza=campus.visible&&interiores.ver(SETORES_MAPA.limpeza.area,{proximo:3.35,remoto:anim.qualidade==='baixa'?15:25,alto:4.9});
      equipeLimpeza.tick(anim,campus.visible,mostrarCasaLimpeza);
      agentesPorta.push(...equipesNovas.posicoes('farmacia'),...equipeLimpeza.posicoes);
      const tecnicoRobo=farmaciaNova.roboHigiene?.('farmacia-tecnica')?.agente;
      for (const {npc,iniciada} of cargas.values()) if (iniciada) agentesPorta.push(npc.raiz.position);
      const sensoresTecnicos=tecnicoRobo&&roboAtivo()?[...agentesPorta,tecnicoRobo]:agentesPorta;
      const sensoresOficina=[...agentesPorta,...equipesNovas.posicoes('fabrica')];
      if (campus.visible) for(const p of portas)p.tick(anim.dt,portaisRobosTecnicos.includes(p)?sensoresTecnicos:portasOficina.includes(p)?sensoresOficina:agentesPorta);
      atualizarCeu(anim);
      if(festasCampus.natal)chuvaAmbiente.chuva.visible=false;else chuvaAmbiente.tick(anim);
      const mostrarFabrica=campus.visible&&interiores.ver(SETORES_MAPA.fabrica.area,{proximo:3.35,remoto:27,alto:5.5});
      const perfilFarmacia=visualFarmacia(anim);
      const dentroFarmacia=!!jogador&&dentroArea(jogador.x,jogador.z,SETORES_MAPA.farmacia.area,.36);
      const mostrarFarmacia=campus.visible&&interiores.ver(SETORES_MAPA.farmacia.area,{proximo:2.85,
        remoto:perfilFarmacia.perfil.visaoInterna,alto:4,sempre:dentroFarmacia});
      fabricaNova.tick(anim,mostrarFabrica,[...equipesNovas.posicoes('fabrica'),...equipeLimpeza.posicoes]);
      farmaciaNova.detalhes?.(mostrarFarmacia);
      const mostrarBiblioteca=campus.visible&&interiores.ver(AREA_BIBLIOTECA,{proximo:3,remoto:23,alto:4.5});
      if(biblioteca.detalhes)biblioteca.detalhes(mostrarBiblioteca);
      else if(biblioteca.interior)biblioteca.interior.visible=mostrarBiblioteca;
      pracaNova.tick(anim,campus.visible);
      visitantesFarmacia.tick(anim,campus.visible);
      const mostrarApoioOficina=mostrarFabrica&&fabricaNova.interior.interiores.get('apoio').visible;
      higieneOficina.raiz.visible=mostrarApoioOficina;
      if(campus.visible)higieneOficina.tickRobos(anim,jogador,roboAtivo());
      if(mostrarApoioOficina)higieneOficina.tick(anim,jogador,{atualizarRobos:false});
      if(campus.visible)farmaciaNova.tick(anim,perfilFarmacia,jogador);
      robosCampus.tick(anim,{jogador,ativo:roboAtivo(),mostrar:campus.visible});
      casaLimpeza.tick(anim,mostrarCasaLimpeza,jogador);
      if (campus.visible) for (const setor of novosSetores) {
        if(setor!==pracaNova&&setor!==farmaciaNova&&setor!==fabricaNova&&setor!==casaLimpeza)setor.tick?.(anim,setor===estufaCultivo ? dentroArea(camera.x,camera.z,AREA_ESTUFA,12) : setor===biblioteca ? mostrarBiblioteca : true,setor===salaoFestas?agentesPorta:undefined);
      }
      const dentroDoLab=organizacaoEmVista==='lab'||!!jogador&&jogador.y>-.15&&dentroArea(jogador.x,jogador.z,labLayout.area,.10);
      conteudo.visible=campus.visible&&(dentroDoLab||interiores.ver(labLayout.area,{proximo:2.4,remoto:recolhido?3:30})
        &&oclusao.labAparece(anim.camera,anim.qualidade,!!sala.userData.portaAberta?.()));
      higieneLab.raiz.visible=conteudo.visible&&laboratorio.grupo.parent===lab;
      if(campus.visible)higieneLab.tickRobos(anim,jogador,roboAtivo());
      if(higieneLab.raiz.visible)higieneLab.tick(anim,jogador,{atualizarRobos:false});
      if (!conteudo.visible) for (const atualizar of sala.userData.atualizar) atualizar(anim);
      const pertoEquipCantina=campus.visible&&!recolhido&&(organizacaoEmVista==='cantina'||interiores.ver(cantinaLayout.area,{proximo:3,remoto:27,alto:5.3})
        &&oclusao.cantinaAparece(anim.camera,anim.qualidade,!!portaCantina?.aberta));
      esconderEtiquetasCantina(organizacaoEmVista==='cantina'||dentroArea(camera.x,camera.z,cantinaLayout.area));
      for (const [id,estacao] of Object.entries(fabrica)) {
        const [x,z] = SETORES_MAPA[id].origem;
        const distancia = (camera.x-x)**2+(camera.z-z)**2;
        estacao.grupo.userData.visualDormindo = id==="cantina" ? !campus.visible : distancia >= 27**2;
        estacao.grupo.visible = !estacao.grupo.userData.visualDormindo;
        if (id !== 'cantina') pulsoVisual(estacao.grupo,anim,{ativo:campus.visible&&distancia<17**2,hz:distancia>11**2?15:0});
        else for(const o of estacao.grupo.children) {
          if(o.name.startsWith('ambiente:')) continue;
          detalhe(o,pertoEquipCantina);
        }
      }
      const suporteEnvase = postoEnvase.parent;
      postoEnvase.visible = !!s.equipamentos.envase;
      // O recinto e o piso da cantina nunca ficam atrás do culling de equipamentos.
      detalhe(postoEnvase,pertoEquipCantina);
      detalhe(postoPesagem,pertoEquipCantina);
      decorCantina.raiz.visible = pertoEquipCantina;
      if(pertoEquipCantina)decorCantina.tick(anim);
      pulsoVisual(decorCantina.marcadorFermentacao,anim,{ativo:pertoEquipCantina,hz:24});
      for (const [id,{modelo}] of equipes) {
        const perto = jogador && dentroArea(jogador.x,jogador.z,SETORES_MAPA[id].area);
        const [x,z] = perto ? paraLocal(id,jogador.x,jogador.z) : [0,0];
        modelo.animar(anim,p => jogo.atividadeEquipe(s,id,p),perto ? [{x,y:jogador.y,z}] : []);
      }
      const verHigiene={
        cantina:pertoEquipCantina,lab:conteudo.visible&&laboratorio.grupo.parent===lab,
        oficina:mostrarApoioOficina,farmacia:mostrarFarmacia,
        praca:campus.visible&&interiores.ver(SETORES_MAPA.praca.area,{proximo:3,remoto:22,alto:4.3}),
        festas:campus.visible&&interiores.ver(AREA_SALAO,{proximo:3,remoto:21,alto:4.7}),
      };
      const estadoVisualHigiene={};
      for(const setor of higieneOperacional.setores){
        if(!verHigiene[setor])estadoVisualHigiene[setor]={visivel:false};
        else estadoVisualHigiene[setor]=estadoHigieneSetor(s,setor);
      }
      higieneOperacional.atualizar(anim,estadoVisualHigiene);
      const pertoCantina = pertoEquipCantina && (camera.x-cx)**2+(camera.z-cz)**2 < 17**2;
      const equipeCantina = equipes.get('cantina')?.modelo;
      const desengacadeira = fabrica.cantina.maquinas.find(m => m.id === 'desengacadeira')?.obj;
      desengaceAtivo = s.produto === 'vinho' && exibida === chaveRota() &&
        !!desengacadeira?.parent?.visible && !!equipeCantina?.trabalhando('desengacar');
      envaseAtivo = !!(postoEnvase.visible && suporteEnvase.visible && equipeCantina?.trabalhando('envasar'));
      const frequencia = (camera.x-cx)**2+(camera.z-cz)**2>9**2?24:0;
      pulsoVisual(fabrica.cantina.grupo,anim,{ativo:pertoCantina,hz:frequencia});
      pulsoVisual(postoPesagem,anim,{ativo:pertoCantina&&postoPesagem.parent.visible,hz:frequencia||30});
      pulsoVisual(postoEnvase,anim,{ativo:pertoCantina&&suporteEnvase.visible,hz:frequencia});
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
        const passo = c.iniciada ? 1-Math.exp(-12*anim.dt) : 1, xa = pos.x, za = pos.z;
        pos.set(pos.x+(x-pos.x)*passo,pos.y+(y-pos.y)*passo,pos.z+(z-pos.z)*passo);
        c.npc.raiz.visible = pos.y >= -.05 || mostrarPorao;
        c.iniciada = true;
        c.npc.raiz.rotation.y = angulo+(volta ? Math.PI : 0);
        c.caixa.visible = !volta;
        const andou = c.vel == null || !anim.dt ? 1.4 : Math.min(3.4,Math.hypot(pos.x-xa,pos.z-za)/anim.dt);
        c.vel = (c.vel ?? 1.4)+(andou-(c.vel ?? 1.4))*(1-Math.exp(-8*anim.dt));
        c.npc.animar(anim,c.vel,!volta && 'carregar');
      }
    },
    pertoDaPorta(z) {
      if(equipeLimpeza.posicoes.some(p=>p.y>-.12&&p.x**2+(p.z-z)**2<2.1**2))return true;
      for (const {npc,iniciada} of cargas.values()) {
        const pos = npc.raiz.position;
        if (iniciada && pos.y > -.12 && pos.x**2+(pos.z-z)**2 < 2.1**2) return true;
      }
      return false;
    },
    dispose() {
      descartado = true;
      for(const p of portas)p.dispose();
      decorCantina.dispose();
      inverno.dispose();
      chuvaAmbiente.dispose();
      visitantesFarmacia.dispose();
      equipeLimpeza.dispose();higieneLab.dispose();higieneOficina.dispose();robosCampus.dispose();
      for (const setor of novosSetores) setor.dispose?.();
      separarLab();
      organizacao.remover('lab');
      bancoLab.removeFromParent();
      bancoLab.traverse(o => o.geometry?.dispose());
      Object.values(fabrica).forEach(estacao => estacao.dispose?.());
      for (const posto of [postoEnvase,postoPesagem]) posto.traverse(o => {
        if (o.isInstancedMesh) o.dispose();
        o.geometry?.dispose();
        if (o.material?.map && !o.userData.matKey) { o.material.map.dispose(); o.material.dispose(); }
      });
      equipes.forEach(({modelo}) => modelo.dispose());
      cargas.forEach(c => {
        c.npc.dispose();
        c.caixa.traverse(o => o.geometry?.dispose());
      });
    },
  };
}
