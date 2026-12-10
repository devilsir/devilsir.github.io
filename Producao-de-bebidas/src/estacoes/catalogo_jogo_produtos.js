import { temPortaFarmacia, pausaAoAbrirFarmacia } from './farmacia_operacao.js';
import * as THREE from '../../vendor/three.module.js';
import { aoAtualizar, grupo } from '../render/kit.js';
import { BEBIDAS, BEBIDAS_ATACADO } from '../sim/catalogo_jogo.js';
import { PRODUTOS_FERMENTADOS } from '../sim/fermentados.js';
import { EMBALAGENS_LOJA } from '../sim/embalagens_loja.js';
import {
  BARRIS_VINHO, FECHAMENTOS_VINHO, GARRAFAS_VINHO, ROTULOS_VINHO,
  TACAS_VINHO, opcoesEmbalagem, perfilEmbalagem,
} from '../sim/vinho_perfis.js';
import { criarMostruarioPraca, PRODUTOS_3D_PRACA, SERVICOS_3D_PRACA } from './praca_produtos_3d.js';
import { criarPoteConserva } from './acabamento_fermentados.js';
import { criarModelosFarmacia, COLECAO_FARMACIA_3D } from './farmacia_modelos.js';
import { EQUIPAMENTOS_LINHA_FARMACIA, ZONAS_FARMACIA } from './farmacia_linha.js';
import { criarPurificadorFarmacia } from './purificador_farmacia.js';
import { MODELOS_HIGIENE } from './higiene_ambientes.js';
import { MODELO_CATALOGO_BIO } from './farmacia_area_biologica.js';
import { criarSacolaNPC } from './sacolas_npc.js';
import { garrafasMercado } from './garrafas_mercado.js';
import {
  COR_VINHO_ROSE, formasCopo, geometriaFechoVinho, mostruarioVinho, vidroEmbalagem,
} from './vinho_apresentacao.js';

// Cada catálogo contém a própria cena, sem carregar ou modificar a partida.
const PROD = 'jogo-produtos';
const FARM = 'jogo-farmacia';
const colocar = (raiz, ...objetos) => { raiz.add(...objetos); return raiz; };
const toggle = (id, label) => ({id, tipo:'toggle', label});
const escolha = (id, label, opcoes) => ({id, tipo:'escolha', label, opcoes});
const nomes = tabela => Object.entries(tabela).map(([id,{nome}]) => [id,nome]);
const estadoVidro = cor => vidroEmbalagem(cor, .31);
const origens = {mercado:'Loja',praca:'Praça de alimentação',farmacia:'Farmácia',feira:'Feira'};


function colocarFichaForaDoProduto(modelo) {
  // Ficha de vitrine é diferente de um rótulo colado na embalagem.
  const ficha=modelo.children.find(m=>m.name==='rotulo'&&!m.userData.rotuloCurvo);
  if(!ficha)return;
  const corpo=new THREE.Box3();
  for(const parte of modelo.children)if(parte!==ficha&&parte.isMesh)corpo.expandByObject(parte);
  if(corpo.isEmpty())return;
  const geo=ficha.geometry;
  geo.computeBoundingBox();
  const centro=geo.boundingBox.getCenter(new THREE.Vector3());
  const tamanho=geo.boundingBox.getSize(new THREE.Vector3());
  const angulo=.40, largura=tamanho.x, profundidade=tamanho.z;
  // Preserva a textura, mas deixa toda a placa à frente da silhueta do produto.
  ficha.geometry=geo.clone().translate(-centro.x,-centro.y,-centro.z);
  geo.dispose(); // esta geometria é exclusiva do mostruário da ficha do catálogo
  const x=(corpo.min.x+corpo.max.x)/2;
  const z=corpo.max.z+.012+profundidade*.5*Math.cos(angulo);
  const y=Math.max(0,corpo.min.y)+.007+profundidade*.5*Math.sin(angulo);
  ficha.name='Ficha expositora fora do produto';
  ficha.position.set(x,y,z);
  ficha.rotation.x=angulo;
  const suporte=new THREE.Mesh(new THREE.BoxGeometry(largura+.005,.004,profundidade+.006),
    new THREE.MeshStandardMaterial({color:0x4d3930,roughness:.73}));
  suporte.name='Suporte inclinado da ficha expositora';
  suporte.rotation.x=angulo;
  suporte.position.copy(ficha.position).add(new THREE.Vector3(0,-.0025,-.001));
  modelo.add(suporte);
  const pe=new THREE.Mesh(new THREE.BoxGeometry(largura+.012,.006,profundidade*.9),suporte.material);
  pe.name='Base apoiada da ficha expositora';
  pe.position.set(x,Math.max(0,corpo.min.y)+.003,z);
  modelo.add(pe);
  const altura=.018;
  const apoio=new THREE.Mesh(new THREE.BoxGeometry(largura*.76,altura,.010),suporte.material);
  apoio.name='Apoio traseiro da ficha expositora';
  apoio.position.set(x,Math.max(0,corpo.min.y)+.006+altura/2,z-profundidade*.39);
  modelo.add(apoio);
}

const pratos = PRODUTOS_3D_PRACA.map(id => {
  const def=PRODUTOS_FERMENTADOS[id];
  const [embalagem,servico]=SERVICOS_3D_PRACA[id];
  return {
    id:'jogo-praca-'+id,
    ...(id.startsWith('licor_') ? {
      macro:true,
      aliases:[id,'jogo-cena-'+id.replace('_','-')],
    } : {}),
    nome:def?.nome ?? id,
    categoria:PROD,
    tags:['praça', 'oficina de fermentados', 'vitrine', 'porção', embalagem, servico],
    descricao:'O mesmo modelo usado na praça: '+embalagem+' na vitrine e '+servico+' no serviço à mesa.',
    padrao:{servir:false},
    controles:[toggle('servir','Servir à mesa em vez de expor na vitrine')],
    criar(st){
      const kit=criarMostruarioPraca();
      const vitrine=kit.produto(id,{servir:false}), porcao=kit.produto(id,{servir:true});
      colocarFichaForaDoProduto(vitrine);
      const raiz=colocar(grupo(def?.nome ?? id),vitrine,porcao);
      function exibir(){
        vitrine.visible=!st.servir;
        porcao.visible=!!st.servir;
      }
      exibir();
      aoAtualizar(raiz,exibir);
      return raiz;
    },
  };
});

const LICOR_VARIANTES=[
  ['licor_jabuticaba','Jabuticaba'], ['licor_amora','Amora'],
  ['licor_acerola','Acerola'], ['licor_jambu','Jambu'],
];
const licores={
  id:'jogo-licor-frutas',
  aliases:['licor_frutas','jogo-praca-licor_frutas','jogo-cena-produto-da-praca-licor',
    'jogo-cena-licor-frutas','jogo-cena-vidrolicor','jogo-cena-liquidolicor'],
  nome:'Licor de frutas e jambu',
  categoria:PROD,
  tags:['licor_frutas','licor','jabuticaba','amora','acerola','jambu','praça'],
  descricao:'Veja o licor dentro da garrafa ou servido. Troque o ingrediente para comparar a cor, a embalagem e a forma de servir.',
  macro:true,
  padrao:{receita:'licor_jabuticaba',servir:false},
  controles:[escolha('receita','Ingrediente',LICOR_VARIANTES),toggle('servir','Mostrar a dose servida')],
  criar(st){
    const raiz=grupo('Licores da praça'),kit=criarMostruarioPraca();
    const modelos=LICOR_VARIANTES.flatMap(([id])=>[false,true].map(servir=>{
      const objeto=kit.produto(id,{servir});
      raiz.add(objeto);
      return {id,servir,objeto};
    }));
    function exibir(){
      for(const {id,servir,objeto} of modelos) objeto.visible=id===st.receita&&servir===!!st.servir;
    }
    exibir();
    aoAtualizar(raiz,exibir);
    return raiz;
  },
};

const sacolas = [
  ...Object.entries(EMBALAGENS_LOJA).flatMap(([local,modelos])=>modelos.map(m=>[local,m])),
  ['farmacia',{id:'farmacia',nome:'Sacola da farmácia',resumo:'Sacola clara com o símbolo da farmácia.'}],
  ['feira',{id:'feira',nome:'Sacola retornável da feira',resumo:'Sacola utilizada pelos visitantes da feira.'}],
].map(([local,m])=>({
  id:'jogo-embalagem-'+local+'-'+m.id,
  nome:m.nome+' · '+origens[local],
  categoria:PROD,
  tags:['sacola','transporte','embalagem',origens[local]],
  descricao:m.resumo+' Esta é a própria embalagem carregada pelo visitante no jogo.',
  padrao:{tom:0, cheia:false},
  controles:[escolha('tom','Tom do material',[[0,'Tom 1'],[1,'Tom 2']]),toggle('cheia','Compra de duas unidades')],
  criar(st){
    const raiz=grupo(m.nome),variantes=[];
    for(const tom of [0,1])for(const cheia of [false,true]){
      const sacola=criarSacolaNPC(local,{modelo:m.id,semente:tom,qtd:cheia?2:1,produto:'vinho'});
      // A sacola compartilha geometria com os NPCs; a prévia possui a sua.
      const copias=new Map();
      sacola.traverse(o=>{
        if(!o.geometry)return;
        if(!copias.has(o.geometry))copias.set(o.geometry,o.geometry.clone());
        o.geometry=copias.get(o.geometry);
      });
      variantes.push({tom,cheia,sacola});
      raiz.add(sacola);
    }
    aoAtualizar(raiz,()=>{for(const x of variantes)x.sacola.visible=x.tom===Number(st.tom)&&x.cheia===!!st.cheia;});
    return raiz;
  },
}));

function frascoDaLoja(nome,bebida,lote,st){
  const mercado=garrafasMercado({nome:'Da Terra ao Copo'});
  const frasco=mercado.frasco({bebida,...lote});
  // Na mão do NPC há fator de escala e giro próprios. Aqui a câmera
  // mostra o mesmo objeto de frente, em escala do modelo.
  frasco.scale.setScalar(1);
  frasco.rotation.y=0;
  const [casco,tampa,liquido,rotulo]=frasco.children;
  casco.name='Garrafa';
  tampa.name='Fecho da garrafa';
  liquido.name='Bebida';
  if (rotulo)rotulo.name='Rótulo de safra';
  const raiz=colocar(grupo(nome),frasco);
  aoAtualizar(raiz,(anim)=>{
    liquido.visible=st.cheia!==false;
    if (rotulo)rotulo.visible=st.rotulo!==false;
    const aberto=st.aberta ? .085 : 0;
    const k=Math.min(1,(anim?.dt??.016)*11);
    tampa.position.x+=(aberto*.66-tampa.position.x)*k;
    tampa.position.y+=(aberto-tampa.position.y)*k;
  });
  return raiz;
}

function registroGarrafa({id,nome,bebida,lote={},tags=[],descricao}) {
  return {
    id,nome,categoria:PROD,tags:['garrafa','mercado','bebida','rótulo','embalagem',...tags],descricao,
    padrao:{cheia:true,rotulo:true,aberta:false},
    controles:[toggle('cheia','Mostrar bebida'),toggle('rotulo','Mostrar rótulo'),toggle('aberta','Levantar a tampa ou rolha')],
    criar:st=>frascoDaLoja(nome,bebida,lote,st),
  };
}
const bebidas = Object.entries(BEBIDAS).flatMap(([bebida,def])=>{
  const normal={
    id:'jogo-loja-bebida-'+bebida,
    nome:def.nome+' · garrafa de venda',bebida,
    lote:{safra:1,nomeSafra:'Safra da casa',dia:1,qualidade:85},
    tags:[def.nome],
    descricao:'A garrafa que a loja usa para vender '+def.nome.toLocaleLowerCase('pt-BR')+', com embalagem e rótulo nativos.',
  };
  const atacado=BEBIDAS_ATACADO[bebida];
  return [registroGarrafa(normal), ...(atacado ? [registroGarrafa({
    id:'jogo-loja-atacado-'+bebida,nome:def.nome+' · linha de atacado',bebida,tags:['atacado',def.nome],
    lote:{rotulo:'moderno',fecho:'rosca',qualidade:atacado.qualidade,safra:0,origem:'atacado',variante:'Linha de atacado'},
    descricao:'Garrafa da mesma linha de atacado oferecida no mercado do jogo.',
  })] : [])];
});

bebidas.push(registroGarrafa({
  id:'jogo-loja-bebida-vinho-rose',nome:'Vinho rosé • garrafa de venda',bebida:'vinho',
  lote:{garrafa:'transparente',estilo:'rose',safra:1,variante:'Vinho rosé',qualidade:85},
  tags:['vinho','rosé','translúcido','degustação'],
  descricao:'Garrafa e rótulo nativos da loja, com rosé translúcido no vidro claro.',
}));

const garrafas = Object.entries(GARRAFAS_VINHO).map(([garrafa,def])=>{
  const bebida=Object.keys(BEBIDAS).find(b=>Object.hasOwn(opcoesEmbalagem(b).garrafa,garrafa)) ?? 'vinho';
  return registroGarrafa({
    id:'jogo-perfil-garrafa-'+garrafa,nome:def.nome,bebida,lote:{garrafa,safra:1,qualidade:85},
    descricao:def.nota??'Modelo original de envase do jogo.',tags:[BEBIDAS[bebida].nome,'envase'],
  });
});

const rotulos = Object.entries(ROTULOS_VINHO).filter(([id])=>id!=='sem_rotulo').map(([rotulo,def])=>registroGarrafa({
  id:'jogo-perfil-rotulo-'+rotulo,nome:'Rótulo · '+def.nome,bebida:'vinho',
  lote:{garrafa:'bordalesa',rotulo,safra:1,nomeSafra:'Safra da casa',qualidade:85},tags:['impressão','safra'],
  descricao:def.nota+' Aplicado sobre a garrafa com o mesmo encaixe usado no jogo.',
}));

const fechos = Object.entries(FECHAMENTOS_VINHO).map(([fecho,def])=>{
  const garrafa=Object.keys(GARRAFAS_VINHO).find(g=>
    Object.keys(BEBIDAS).some(b=>Object.hasOwn(opcoesEmbalagem(b).garrafa,g)&&Object.hasOwn(opcoesEmbalagem(b,{garrafa:g}).fecho,fecho))
  ) ?? 'bordalesa';
  return {
    id:'jogo-perfil-fecho-'+fecho,
    nome:def.nome,
    categoria:PROD,
    tags:['fecho','vedação','envase','rolha','tampa','garrafa'],
    descricao:def.nota,
    padrao:{},controles:[],
    distanciaCamera:1.30,
    criar(){
      const met=['rosca','coroa'].includes(def.tipo);
      const mat=def.tipo==='vidro'?vidroEmbalagem(def.cor,.79,.19)
        :new THREE.MeshStandardMaterial({color:def.cor,roughness:met?.30:.81,metalness:met?.45:0});
      const geo=geometriaFechoVinho(fecho,28,garrafa);
      // A câmera de catálogo possui distância mínima de .65 m.
      // Ampliação para leitura do objeto de poucos centímetros.
      const obj=new THREE.Mesh(geo,mat);obj.scale.setScalar(4.7);
      obj.name='Vedação nativa · '+def.nome;
      return colocar(grupo(def.nome),obj);
    },
  };
});

const tacas = Object.entries(TACAS_VINHO).map(([taca,def])=>({
  id:'jogo-perfil-copo-'+taca,
  nome:def.nome,
  categoria:PROD,
  tags:['taça','copo','degustação','serviço','vidro'],
  descricao:def.nota,
  padrao:{cheia:true,girar:false},
  controles:[toggle('cheia','Mostrar amostra'),toggle('girar','Girar a taça como na degustação')],
  criar(st){
    const forma=formasCopo(taca),raiz=grupo(def.nome),pos=grupo('Taça em prova');
    const cor={
      pint:0xd7aa52,tulipa_cerveja:0xd7aa52,copo_alto:0xe1a861,dose:0xd7dbcd,tumbler:0xab642c,copa_balao:0xc4e5da,calice:0xe3a056,
    }[taca]??0x983653;
    const fluido=new THREE.Mesh(forma.liquido,new THREE.MeshStandardMaterial({color:cor,roughness:.24,metalness:.07}));
    const aro=new THREE.Mesh(new THREE.TorusGeometry(forma.borda.r,.00145,7,48),vidroEmbalagem(0xf0faf1,.65,.14));
    aro.position.y=forma.borda.y;aro.rotation.x=Math.PI/2;
    raiz.add(colocar(pos,new THREE.Mesh(forma.vidro,estadoVidro(0xe0f0ee)),fluido,aro));
    aoAtualizar(raiz,(a)=>{
      fluido.visible=st.cheia!==false;
      const fase=st.girar?(a?.t??0)*2.3:0;
      pos.rotation.set(st.girar?Math.cos(fase)*.035:0,fase,st.girar?-Math.sin(fase)*.035:0,'YXZ');
    });
    return raiz;
  },
}));

const toneis = [{
  id:'jogo-kit-degustacao',
  nome:'Mostruário completo de degustação',
  categoria:PROD,
  tags:['mercado','degustação','barril','tonel','vinho','garrafa','taça'],
  descricao:'Mostruário nativo do jogo com tonel, garrafa, rótulo e taça. Troque a madeira, o formato da taça e o rótulo, ou gire a bebida.',
  padrao:{barril:'inox',taca:'bordalesa',rotulo:'casa',girar:false,estilo:'tinto'},
  controles:[escolha('estilo','Vinho',[['tinto','Tinto'],['rose','Rosé']]),escolha('barril','Material do tonel',nomes(BARRIS_VINHO)),escolha('taca','Taça',nomes(opcoesEmbalagem('vinho').taca)),escolha('rotulo','Rótulo',nomes(ROTULOS_VINHO)),toggle('girar','Girar a taça')],
  criar(st){
    const raiz=grupo('Bancada de degustação');
    let kit,chaveAnterior;
    aoAtualizar(raiz,(a)=>{
      const estilo=st.estilo==='rose'?'rose':'tinto';
      const perfil=perfilEmbalagem('vinho',estilo==='rose'?{...st,garrafa:'transparente'}:st),chave=JSON.stringify([perfil,estilo]);
      if(chave!==chaveAnterior){
        if(kit){
          raiz.remove(kit);
          const geo=new Set(),mats=new Set();
          kit.traverse(o=>{if(o.geometry)geo.add(o.geometry);if(o.material)mats.add(o.material);});
          geo.forEach(x=>x.dispose());mats.forEach(x=>{x.map?.dispose();x.dispose();});
        }
        kit=mostruarioVinho(perfil,estilo==='rose'?COR_VINHO_ROSE:BEBIDAS.vinho.cor,'Da Terra ao Copo','vinho',{bebida:'vinho',safra:1,qualidade:85,estilo});
        raiz.add(kit);chaveAnterior=chave;
      }
      kit.userData.girarTaca(st.girar?(a?.t??0)*2.4:null);
    });
    return raiz;
  },
}];

const conservas = ['picles','chucrute'].map(id=>({
  id:'jogo-oficina-conserva-'+id,
  nome:'Pote de produção · '+PRODUTOS_FERMENTADOS[id].nome,
  categoria:PROD,tags:['oficina de fermentados','salmoura','pote','tampa','conserva',id],
  descricao:'Pote de trabalho da oficina, com a tampa articulada e as bolhas animadas do modelo original.',
  padrao:{aberta:false,bolhas:false},
  controles:[toggle('aberta','Abrir a tampa'),toggle('bolhas','Mostrar bolhas')],
  criar(st){
    const pote=criarPoteConserva(id,.256,.597);
    aoAtualizar(pote.raiz,(a)=>{
      if(pote.aberto!==!!st.aberta)pote.alternar();
      pote.animar(a?.t??0,!!st.bolhas);
    });
    return pote.raiz;
  },
}));

const embalagensFarmacia=COLECAO_FARMACIA_3D.map(({nome,linha},i)=>({
  id:'jogo-farmacia-embalagem-'+i,
  nome:nome+' · embalagem fictícia',
  categoria:FARM,
  tags:['farmácia','vitrine','rótulo','caixa','frasco','embalagem'],
  descricao:linha+'. É o mesmo objeto cenográfico exposto no jogo, sem substância ou finalidade terapêutica.',
  padrao:{},controles:[],
  criar(){
    const raiz=grupo(nome),kit=criarModelosFarmacia();
    kit.produtos(raiz,[[0,0,0,1,i]]);
    return raiz;
  },
}));

const maquinasFarmacia=[
  ['biorreator','Biorreator de exposição','Tampa inferior de inspeção'],
  ['purificacao','Vitrine de filtração','Grade de retenção'],
  ['liofilizador','Liofilizador de exposição','Porta circular'],
  ['controle','Estação de controle de qualidade','Bandeja de amostras'],
  ['frio','Vitrine de cadeia fria','Porta envidraçada'],
].map(([id,nome,porta])=>({
  id:'jogo-farmacia-maquina-'+id,nome,
  distanciaCamera:id==='purificacao'?2.0:id==='liofilizador'?1.85:id==='frio'?1.78:1.55,
  categoria:FARM,
  tags:['farmácia','galeria','equipamento','visor','cenográfico',id,porta],
  descricao:'Equipamento ilustrativo da galeria farmacêutica. A prévia reproduz o movimento da vitrine, sem operação real.',
  notaControle:pausaAoAbrirFarmacia(id)
    ?'A animação roda com a porta fechada e pausa durante a inspeção.'
    :'A animação e a inspeção podem ser usadas separadamente.',
  padrao:{aberta:false,ligada:true},
  controles:[toggle('ligada','Demonstração visual'),{...toggle('aberta',porta),rotuloLigado:'Aberto',rotuloDesligado:'Fechado'}],
  criar(st){
    const raiz=grupo(nome), kit=criarModelosFarmacia();
    const objeto=kit.dispositivo(raiz,id);objeto.g.position.y=0;
    let curso=st.aberta?1:0;
    aoAtualizar(raiz,a=>{
      const alvo=st.aberta?1:0;
      curso+=(alvo-curso)*(1-Math.exp(-7.5*Math.max(0,a?.dt??.016)));
      objeto.atualizar(curso,a?.t??0,!!st.ligada,{abrindo:!!st.aberta});
    });
    return raiz;
  },
}));

const linhaFarmacia=EQUIPAMENTOS_LINHA_FARMACIA.map((item)=>({
  id:'jogo-farmacia-maquina-'+item.id, nome:item.nome, categoria:FARM,
  tags:['farmácia','linha farmacêutica',item.zona,item.id,ZONAS_FARMACIA.find(z=>z.id===item.zona)?.sub??''],
  descricao:item.descricao, referenciaVisual:item.referencia,
  notaControle:['centrifuga-discos','homogeneizador','cristalizador'].includes(item.id)
    ?'Com a proteção fechada, o visor mostra a atividade. Abra para examinar o mecanismo parado.'
    :temPortaFarmacia(item.id)
      ?(pausaAoAbrirFarmacia(item.id)?'A demonstração funciona com a porta fechada. A inspeção pausa o ciclo.':'A demonstração também funciona com a porta fechada.')
      :'Este modelo não tem porta móvel. O botão controla a animação.',
  distanciaCamera:item.id==='filtracao-tff'?2.31:item.id==='liofilizador-industrial'?2.06:1.90,
  padrao:{aberta:false,ligada:true},
  controles:[toggle('ligada',item.animacao),...(temPortaFarmacia(item.id)
    ?[{...toggle('aberta',item.controle),rotuloLigado:'Aberto',rotuloDesligado:'Fechado'}]:[])],
  criar(st){
    const o=item.criar();
    let curso=st.aberta?1:0;
    o.atualizar(curso,0,!!st.ligada,{abrindo:!!st.aberta});
    aoAtualizar(o.g,a=>{
      const alvo=st.aberta?1:0;
      curso+=(alvo-curso)*(1-Math.exp(-7.5*Math.max(0,a?.dt??.016)));
      const nivel=a?.efeitos??'normal';
      o.atualizar(curso,a?.t??0,!!st.ligada,{nivel,efeitos:nivel!=='baixo',abrindo:!!st.aberta});
    });
    return o.g;
  },
}));

const purificadorFarmacia={
  id:'jogo-farmacia-purificador-ar',
  nome:'Purificador de ar da farmácia',
  aliases:['jogo-cena-purificador-de-ar-da-farmacia'],
  categoria:FARM, tags:['farmácia','ar','purificador','filtro','ventilação'],
  descricao:'Unidade mural de recirculação usada na farmácia. Setas âmbar mostram o ar entrando pela grelha inferior; setas turquesa mostram a descarga pela grelha superior. As setas são ilustrativas.',
  padrao:{ligado:true,fluxo:true},
  controles:[toggle('ligado','Ligar purificador'),toggle('fluxo','Mostrar setas do ar')],
  criar(st){
    const raiz=grupo('Unidade mural de recirculação'),
      modelo=criarPurificadorFarmacia(raiz);
    modelo.sincronizar(true);
    modelo.configurar({ligado:!!st.ligado,fluxo:!!st.fluxo});
    aoAtualizar(raiz,a=>{
      const nivel=a?.efeitos??'normal';
      modelo.configurar({ligado:!!st.ligado,fluxo:!!st.fluxo});
      modelo.tick({...a,nivel,efeitos:nivel!=='baixo'});
    });
    return raiz;
  },
};

const caixaFarmacia={
  id:'jogo-farmacia-caixa',
  aliases:['jogo-cena-balcao-de-atendimento-da-farmacia','jogo-cena-caixa-cenografico-e-dispensador-de-comprovante'],
  nome:'Caixa digital da farmácia',
  categoria:FARM,
  tags:['farmácia','atendimento','balcão','scanner','comprovante'],
  descricao:'Balcão completo da farmácia do jogo, com gavetas, visor, maquininha, leitor e impressora com saída aberta. Acione a prévia para ver o visor, o comprovante e o leitor.',
  padrao:{atendimento:false},
  controles:[toggle('atendimento','Simular atendimento')],
  criar(st){
    const raiz=grupo('Caixa da farmácia'),kit=criarModelosFarmacia();
    const caixa=kit.balcaoFarmacia(raiz);
    let pos=st.atendimento?1:0;
    aoAtualizar(raiz,a=>{
      pos+=((st.atendimento?1:0)-pos)*Math.min(1,(a?.dt??.016)*9);
      caixa.atualizar(pos,a?.t??0);
      caixa.tela.exibir(st.atendimento?'Consulta solicitada':'Atendimento da galeria','Demonstração de vitrine',st.atendimento?'ativo':'normal');
    });
    return raiz;
  },
};

export const MODELOS_PRODUTOS_JOGO=[
  licores,...pratos,...bebidas,...garrafas,...rotulos,...fechos,...tacas,...sacolas,...toneis,...conservas,
  ...embalagensFarmacia,...maquinasFarmacia,...linhaFarmacia,purificadorFarmacia,caixaFarmacia,...MODELOS_HIGIENE,MODELO_CATALOGO_BIO,
];
