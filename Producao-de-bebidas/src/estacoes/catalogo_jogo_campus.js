import * as THREE from '../../vendor/three.module.js';
import { App } from '../app/app.js';
import { criarInstrumentos } from '../sim/instrumentos/indice.js';
import { novaVinicola, comprarDecoracao, instalarModuloAdega } from '../sim/vinicola.js';
import { EQUIPAMENTOS, DECORACOES, AMPLIACOES_MERCADO } from '../sim/catalogo_jogo.js';
import { MODULOS_ADEGA, POSICOES_ADEGA } from '../sim/adega.js';
import { INFRAESTRUTURA, comprarInfraestrutura } from '../sim/infraestrutura.js';
import { MAQUINAS_FERMENTADOS, DECORACOES_PRACA, comprarMaquinaFermentados, comprarDecoracaoPraca, ampliarPraca } from '../sim/fermentados.js';
import { EQUIPAMENTOS_FARMACIA, DECORACOES_FARMACIA, comprarFarmacia } from '../sim/farmacia.js';
import { EQUIP_CULTIVO, comprarEquipamentoCultivo } from '../sim/cultivo_avancado.js';
import { EXPANSOES_PLANTACAO, comprarExpansaoPlantacao } from '../sim/expansao_plantacao.js';
import { caixa, grupo, aoAtualizar } from '../render/kit.js';
import { montarMercado } from './mercado_vinicola.js';
import { montarSetorDaRota } from './campus_vinicola.js';
import { montarEstufaCultivo } from './estufa_cultivo.js';
import { montarPiaAdega } from './pia_adega.js';
import { modeloArmarioVinhos, montarDecoracoesAdega } from './moveis_vinho_decorativos.js';
import { montarDecoracaoSazonal } from './decoracao_sazonal.js';
import { montarVitrineFestiva } from './vitrine_festiva.js';
import { montarNatalCampus } from './natal_campus.js';
import { pascoaGregoriana } from '../sim/calendario_festas.js';
import { criarPlacaPlano } from './placas_proporcionais.js';

const noop=()=>{};
const add=(pai,o,x=0,y=0,z=0)=>{o.position.set(x,y,z);pai.add(o);return o;};
const bloco=(pai,w,h,d,x,y,z,chave='pintura',cor)=>add(pai,caixa(w,h,d,chave,cor),x,y,z);
const placa=(pai,w,h,x,y,z,titulo,subtitulo,rot=0)=>{
  const o=add(pai,criarPlacaPlano({largura:w,altura:h,titulo,subtitulo}),x,y,z);o.rotation.y=rot;return o;
};
const setor=(nome,fallback='jogo-cenario')=>{
  const n=nome.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
  if(/^(mercado e adega da vinicola|complexo da vinicola|terreno e caminhos)$/.test(n) || /ceu, nuvens|paisagem geral/.test(n))return 'jogo-cenario';
  if(/pavilhao|concurso/.test(n))return 'jogo-salao';
  if(/salao de vinhos|galeria de bebidas/.test(n))return 'jogo-loja';
  if(/adega|porao|vinhos da casa/.test(n))return 'jogo-adega';
  if(/laboratorio/.test(n))return 'jogo-lab';
  if(/farmac/.test(n))return 'jogo-farmacia';
  if(/biblioteca/.test(n))return 'jogo-biblioteca';
  if(/salao|piscina|festa/.test(n))return 'jogo-salao';
  if(/praca|alimentacao|padaria|fermentados/.test(n))return 'jogo-producao';
  if(/cantina/.test(n))return 'jogo-producao';
  if(/campo|estufa|vinhedo|plantacao|talhao|pomar|apiario|horta/.test(n))return 'jogo-cultivo';
  if(/loja|mercado|caixa|degustacao/.test(n))return 'jogo-loja';
  return fallback;
};

export const CATEGORIAS_JOGO=[
  ['jogo-loja','Loja','🛍'],['jogo-adega','Adega','🍇'],
  ['jogo-lab','Laboratório','🔬'],['jogo-producao','Produção e praça','🍞'],
  ['jogo-produtos','Produtos e embalagens','📦'],['jogo-farmacia','Farmácia','🧴'],
  ['jogo-biblioteca','Biblioteca','📚'],['jogo-salao','Salão e eventos','🎵'],
  ['jogo-cultivo','Campo e estufa','🌱'],['jogo-cenario','Ambientes e cenário','🏡'],
  ['jogo-personagens','Personagens','👤'],
].map(([id,nome,icone])=>({id,nome,icone}));

const modelo=(id,nome,categoria,descricao,criar,padrao={},controles=[])=>({id,nome,categoria,descricao,criar,padrao,controles,tags:['modo jogo',CATEGORIAS_JOGO.find(c=>c.id===categoria)?.nome??'cenário']});

// O calendário do jogo continua real. As vitrines têm uma data isolada
// para cada festa e não dependem do mês atual nem da partida.
const pascoaPreview=pascoaGregoriana(2026);
const enfeites=[
  ['ano-novo','Ano Novo',new Date(Date.UTC(2026,0,2,12)),'Estrado da virada com taças, garrafa, lanternas acesas e fogos cenográficos animados.'],
  ['carnaval','Carnaval',new Date(pascoaPreview.getTime()-47*86400000),'Bloco da colheita com tablado, máscara vazada de plumas, tambores, bandeirolas e confetes animados.'],
  ['pascoa','Páscoa',pascoaPreview,'Jardim da colheita com coelho decorativo, cesta de vime, ovos pintados e flores que balançam.'],
  ['halloween','Halloween',new Date(Date.UTC(2026,9,31,12)),'Pátio das abóboras com portal iluminado, caminho de pedras, morcegos e abóboras esculpidas.'],
  ['natal','Natal',new Date(Date.UTC(2026,11,25,12)),'Placa de boas festas da vinícola. A árvore, o trenó e as renas estão na ficha Vila de Natal.'],
];
const animacaoFestiva=[{id:'animar',tipo:'toggle',label:'Animação da decoração'}];
export const MODELOS_FESTAS_SAZONAIS=[
  ...enfeites.map(([id,nome,data,descricao])=>{
    const ficha=modelo('jogo-cena-decoracao-de-'+id+'-'+id,'Decoração de '+nome,'jogo-salao',descricao,st=>{
      if(id!=='natal')return montarVitrineFestiva(id,st);
      const g=grupo('Expositor · '+nome);
      const festa=montarDecoracaoSazonal(g,{add,bloco,placa,agora:()=>data,incluirVilaNatal:false});
      // As coordenadas da vinícola só dizem onde o cenário vai no jogo.
      // Na vitrine ele é centralizado e jamais ocultado pela câmera da partida.
      festa.raiz.position.set(0,0,0);
      aoAtualizar(g,a=>festa.tick({...a,t:st.animar===false?0:a.t,camera:null}));
      g.userData.descartarCatalogo=()=>festa.dispose();
      return g;
    },id==='natal'?{}:{animar:true},id==='natal'?[]:animacaoFestiva);
    ficha.tags.push('decoração sazonal',nome);
    ficha.categoriasExtras=['jogo-cenario'];
    ficha.distanciaCamera=id==='natal'?1.15:1.13;
    if(id!=='natal')ficha.anguloCamera={theta:.24,phi:1.15};
    return ficha;
  }),
  {
    ...modelo('jogo-cena-vila-de-natal-arvore-treno-e-renas','Vila de Natal · árvore, trenó e renas','jogo-salao',
      'A vila natalina do jogo, com árvore, laços, presentes, trenó, renas de LED, neve e bengalas. As bengalas foram reunidas na vitrine para não deixar o conjunto minúsculo.',
      st=>{
        const g=grupo('Expositor · Vila de Natal'), vila=montarNatalCampus(g,{expositor:true});
        aoAtualizar(g,a=>vila.tick({...a,t:st.animar===false?0:a.t,camera:null}));
        g.userData.descartarCatalogo=()=>vila.dispose();
        return g;
      },{animar:true},animacaoFestiva),
    tags:['modo jogo','decoração sazonal','Natal','árvore','presentes','trenó','renas','neve','pisca-pisca'],
    categoriasExtras:['jogo-cenario'],
    distanciaCamera:1.23,
    anguloCamera:{theta:-.24,phi:1.22},
  },
];

export const MODELOS_FIXOS_JOGO=[
  ...MODELOS_FESTAS_SAZONAIS,
  modelo('jogo-estufa-operavel','Estufa de cultivo · irrigação, hidroponia e aeroponia','jogo-cultivo',
    'Demonstração isolada da estufa original: compare os sistemas e ligue a circulação visual.',
    st=>{
      const g=grupo('Estufa de demonstração'),s=novaVinicola('Estufa · prévia');
      s.cultivoAvancado.equip=Object.keys(EQUIP_CULTIVO);
      const estufa=montarEstufaCultivo(g,{s,add,bloco,placa});
      aoAtualizar(g,a=>{
        s.cultivoAvancado.sistema=st.sistema;
        s.cultivoAvancado.nutrientes=st.solucao&&st.sistema!=='solo'?{perfil:'equilibrado',sistema:st.sistema,validadeDia:4}:null;
        estufa.tick({...a,camera:null});
      });
      return g;
    },{sistema:'aeroponia',solucao:true},[
      {id:'sistema',tipo:'escolha',label:'Cultivo',opcoes:[['solo','Solo'],['hidroponia','Hidroponia'],['aeroponia','Aeroponia']]},
      {id:'solucao',tipo:'toggle',label:'Circulação da solução'},
    ]),
  modelo('jogo-pia-adega','Estação de lavagem · pia da adega','jogo-adega',
    'A pia do jogo, com cuba oca, ralo, torneira e água animada.',
    st=>{const p=montarPiaAdega({add,placa}); let abriu=false;aoAtualizar(p.raiz,a=>{
      if(abriu!==!!st.agua){p.acionar();abriu=!!st.agua;}p.animar(a.dt,true,false);
    });return p.raiz;},{agua:false},[{id:'agua',tipo:'toggle',label:'Abrir torneira'}]),
  ...[1,2,3].map(n=>modelo('jogo-cristaleira-'+n,`Cristaleira de vinhos · nível ${n}`,'jogo-loja',
    'Cristaleira original da decoração da loja.',()=>modeloArmarioVinhos(n))),
  ...['Parede de safras · adega','Aparador com porta-vinhos inclinado'].map((nome,i)=>modelo('jogo-movel-adega-'+i,nome,'jogo-adega',
    'Modelo nativo usado na decoração do porão.',()=>{const g=grupo(nome);montarDecoracoesAdega(g);const o=g.getObjectByName(nome);o.removeFromParent();return o;})),
];

function estadoDemonstracao(){
  const s=novaVinicola('Da Terra ao Copo · prévia');
  s.caixa=1e7;
  s.ampliacaoMercado=AMPLIACOES_MERCADO.length-1;
  Object.entries(EQUIPAMENTOS).forEach(([k,v])=>s.equipamentos[k]=v.max??3);
  for(const k of Object.keys(DECORACOES))for(let n=s.decoracoes[k];n<3;n++)comprarDecoracao(s,k);
  for(const [i,k] of Object.keys(POSICOES_ADEGA).entries())if(!s.modulosAdega[k])instalarModuloAdega(s,k,Object.keys(MODULOS_ADEGA)[i%3]);
  for(const k of Object.keys(INFRAESTRUTURA))comprarInfraestrutura(s,k);
  for(const k of Object.keys(EXPANSOES_PLANTACAO))for(let i=0;i<5;i++)if(!comprarExpansaoPlantacao(s,k))break;
  for(const k of Object.keys(EQUIP_CULTIVO))comprarEquipamentoCultivo(s,k);
  s.progressaoLoja={...s.progressaoLoja,prateleiras:3,caixas:2};
  for(const k of Object.keys(MAQUINAS_FERMENTADOS))comprarMaquinaFermentados(s,k);
  for(const k of Object.keys(DECORACOES_PRACA))comprarDecoracaoPraca(s,k);
  for(let i=0;i<4;i++)ampliarPraca(s);
  for(const k of Object.keys(EQUIPAMENTOS_FARMACIA))comprarFarmacia(s,'equipamentos',k);
  for(const k of Object.keys(DECORACOES_FARMACIA))comprarFarmacia(s,'decoracoes',k);
  return s;
}

async function montarDemonstracao(){
  const cena=new THREE.Scene(), camera=new THREE.PerspectiveCamera(), canvas=document.createElement('canvas');
  const motor={cena,camera,renderer:{domElement:canvas},desejo:{orb:{theta:0,phi:1.2}},anim:{t:0,dt:.016,camera},registrarSubcenaLab:noop};
  const app=new App(motor);app.inst=criarInstrumentos();
  app.lab={avisar:noop,amostra:()=>null};
  const s=estadoDemonstracao(),jogo={app,dados:{atual:s},renderVisita:noop,persistir:noop,atividadeEquipe:()=>null};
  app.jogo=jogo;
  const lab=await app.prepararLab();lab.lab3d.som.ativo=false;
  const e=await montarMercado(app,jogo,'mercado',lab);
  // Sol ao meio-dia para as vitrines; a Lua não fica no centro antes do primeiro tick da partida.
  e.grupo.getObjectByName('Céu, Nuvens e Floresta')?.userData.atualizarCeu?.(.50);
  // As portas criam o conteúdo sob demanda. Só as cópias da demonstração
  // são acionadas aqui; nenhum objeto, áudio ou save da partida real é usado.
  const portas=[];
  lab.grupo.traverse(o=>{const q=o.userData.interacao;
    if(q?.alvoDestaque===o && /^(bancada:armario:\d+|armario:porta:esq|capela[12]:armario:porta:esq|geladeira:porta)$/.test(q.id))portas.push(q);
  });
  for(const p of portas)p.acao({button:0});
  const unicos=new Set();
  lab.grupo.traverse(o=>{for(const f of o.userData.atualizar??[])unicos.add(f);});
  for(const f of unicos){try{f({t:.25,dt:.25,camera,qualidade:'media'});}catch{}}
  e.explorador.eventos.abort();lab.explorador.eventos.abort();
  e.grupo.updateWorldMatrix(true,true);
  return e.grupo;
}

const normalizar=n=>n.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const slug=n=>normalizar(n).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const fixos=new Set(['estacao-de-lavagem','cristaleira-de-vinhos','parede-de-safras-adega','aparador-com-porta-vinhos-inclinado','envasadora-da-cantina','balcao-de-atendimento-da-farmacia','caixa-cenografico-e-dispensador-de-comprovante']);
// Curadoria por conjunto funcional. Nada abaixo remove malhas do jogo ou da prévia:
// ela recebe a subárvore completa do objeto escolhido.
const completos=new Set(`
mercado-e-adega-da-vinicola complexo-da-vinicola terreno-e-caminhos ceu-nuvens-e-floresta vila-de-natal-arvore-treno-e-renas
loja plantas tapete quadros pendentes banco degustacao fachada arandelas-da-loja vitrine-historica-da-uva-a-garrafa salao-de-vinhos galeria-de-bebidas caixas-e-prateleiras-adicionais balcao-de-atendimento prateleira-de-vinhos vitrine-climatizada
porao circulador-de-ar climatizador-de-adega termo-higrometro porta-vinhos-de-tres-niveis estante-de-safras nichos-de-colmeia suporte-de-barris
biblioteca-da-vinicola interior-da-biblioteca estante-interativa-conceitos estante-interativa-tecnicas estante-interativa-laboratorio estante-interativa-documentos biblioteca-acervo-digital
pavilhao-da-colheita-e-concursos palco-de-julgamento montagem-concurso-de-vinhos montagem-concurso-de-iogurtes montagem-concurso-de-conservas montagem-festival-da-colheita gerador-de-apoio-do-pavilhao bancada-de-concorrente taca-da-vinicola salao-de-festas-salao-e-patio pista-de-danca recepcao-do-salao-de-festas tabuas-e-pratos-do-bufe bolo-com-velas-da-festa mesa-profissional-de-dj espreguicadeira-de-frente-para-a-piscina cerca-viva-continua-do-patio-da-piscina
oficina-de-fermentados-e-pomar oficina-de-fermentados exaustao-da-oficina despensa-de-insumos horta-e-pomar praca-de-alimentacao praca-ampliada-terraco praca-ampliada-pergola decoracao-da-praca-floreiras decoracao-da-praca-cordao-de-luzes quiosque-da-praca mesa-1 balcao-dos-fermentados estante-das-bebidas-da-praca cantina decoracao-e-armario-da-cantina expositor-de-insumos armario-de-utensilios pipa-didatica-de-fermentacao-fechada estacao-desengace cuba-de-fermentacao-mosto-bagaco balanca-de-recebimento
tina-de-mostura-fundo-falso moenda-de-3-rolos xarope-composto agua-desaerada misturador dosadora-de-xarope dosadora-de-agua panela-com-chiller alambique-selecionavel agua-potavel tanque-de-padronizacao coluna-de-retificacao
farmacia-e-galeria-farmaceutica interior-detalhado-da-farmacia purificador-de-ar-da-farmacia estante-colecao-de-embalagens decoracao-da-farmacia-vitrine decoracao-da-farmacia-paineis decoracao-da-farmacia-plantas
laboratorio ambiente-lab escorredor-de-vidrarias chuveiro-e-lava-olhos-de-emergencia equipamentos-de-protecao-e-higiene jaleco-de-laboratorio caixa-de-luvas-nitrilicas oculos-de-protecao viseira-facial-de-acrilico mascara-respiratoria mascara-simples touca-de-protecao borrifador-com-alcool agua-sanitaria sabao-liquido bancada armarios-sob-a-bancada pisseta-agua-destilada pisseta-alcool escova-de-limpeza filtro-de-papel dessecador cristalizador vidro-de-relogio tubo-de-nessler tubo-de-cultura vial-de-amostra tubo-de-ensaio bequer erlenmeyer proveta-graduada pipeta-volumetrica pipeta-graduada pipeta-pasteur kitasato funil-de-buchner borracha-de-filtracao-guko funil-de-separacao borbulhador-drechsel-cazenave-ferre funil-de-vidro balao-de-fundo-redondo balao-volumetrico condensador-liebig condensador-allihn-bolas coluna-de-vigreux manta-aquecedora agitador-magnetico-ika-c-mag-hs-7 tripe-com-tela-refrataria bico-de-bunsen cadinho-de-porcelana pinca-metalica-para-cadinho pinca-de-madeira espatula-de-laboratorio aparelho-de-ponto-de-fusao cuba-cromatografica-ccd bomba-a-vacuo condutivimetro centrifuga-de-bancada estufa-de-secagem pia-de-lavagem estante-de-amostras refratometro phmetro bureta-e-erlenmeyer destilador-de-acidez-volatil picnometria abvaluer densimetro placa-de-iodo teste-de-co2 expansao-do-laboratorio capela-1-analise-organica capela-2-destilacao-e-solventes evaporador-rotativo-rotaevaporador estacao-de-descarte-quimico armario-de-vidrarias bancada-auxiliar-alambique alambique-piloto-de-bancada bancada-de-equipamentos-simoens forno-mufla estacao-de-cromatografia-gc-ms bancada-microbiologia-espectrometria microscopio-optico-binocular camara-de-neubauer estacao-de-leveduras-ativacao-lama cone-imhoff espectrometro-shimadzu-rayny-edx-720 geladeira-de-reagentes banqueta-do-laboratorio
ampliacoes-da-plantacao talhao-adicional-1 climatizador-e-ventilacao hidroponia-calhas-nft aeroponia-camara-de-raizes bancada-de-cultivo-em-solo-oeste bancada-de-preparo-de-nutrientes plantacao estacao-vinhedo vinhedo fases-fenologicas-bbch adubos-do-vinhedo npk composto bombona-de-adubo-liquido campo-de-cevada escala-zadoks-cevada canavial viveiro-de-fases-fenologicas apiario colmeia-1 flor-melifera zimbro
`.trim().split(/\s+/));
const destinoEspecial=new Map(Object.entries({
  'purificador-de-ar-da-farmacia':'jogo-farmacia-purificador-ar',
  'balcao-de-atendimento-da-farmacia':'jogo-farmacia-caixa',
  'caixa-cenografico-e-dispensador-de-comprovante':'jogo-farmacia-caixa',
  'estufa-e-cultivo-de-precisao':'jogo-estufa-operavel',
  'irrigacao-com-aspersores-e-gotejamento':'jogo-cena-aspersores-e-gotejadores-gotas-animadas',
  'estacao-de-lavagem':'jogo-pia-adega','envasadora-da-cantina':'envasadora','cristaleira-de-vinhos':'jogo-cristaleira-1','parede-de-safras-adega':'jogo-movel-adega-0','aparador-com-porta-vinhos-inclinado':'jogo-movel-adega-1',
  'padaria':'jogo-anim-padaria','laticinios':'jogo-anim-laticinios','conservas':'jogo-anim-conservas','maceracao':'jogo-anim-macerador',
  'piscina-encaixada-no-patio':'jogo-anim-piscina','palco-com-som-e-plantas':'jogo-anim-palco',
  'churrasqueira-e-bancada-externa':'jogo-anim-churrasqueira',
  'entrada-principal-do-salao':'jogo-anim-porta-salao-0','porta-norte-da-piscina':'jogo-anim-porta-salao-1','porta-sul-da-piscina':'jogo-anim-porta-salao-2',
}));
const ehCompleto=(chave,raiz)=>raiz||completos.has(chave)
  || /^(cantina-|campo-|decoracao-de-)|^(amostra-de-(jabuticaba|acerola|jambu|amora))$/.test(chave);
export const LINKS_CAMPUS=new Map();
const detalhe=/^(perspectiva|linha|peça|alvo|objeto|grupo|malha|origem-da-decoracao|pá|segmento|glifo|cor|folha-\d+|assistente)$/i;
const malhaVisivel=n=>{const materiais=Array.isArray(n.material)?n.material:[n.material];return materiais.some(m=>m&&m.visible!==false);};
const preservar=n=>!n.isLight&&!n.isCamera&&n.userData.acao!=='abrirLivroBiblioteca'&&(!n.isMesh||malhaVisivel(n))&&!(n.userData.rotulo===true&&!n.userData.rotuloCurvo)&&!/^(Desenho agrupado|Limites do|Foco de livro)/.test(n.name);
function copiarVisual(origem,st,animado){
  const copias=[],geos=new Map(),mats=new Map(),texturas=new Map();
  const mat=m=>{
    if(!mats.has(m)){
      const c=m.clone();
      for(const k of Object.keys(m))if(m[k]?.isTexture){
        const t=m[k];if(!texturas.has(t)){const ct=t.clone();ct.needsUpdate=true;texturas.set(t,ct);}
        c[k]=texturas.get(t);
      }
      mats.set(m,c);
    }
    return mats.get(m);
  };
  function copiar(o){
    const dados=o.userData;let c;
    // userData do jogo tem funções e referências a outros objetos; nunca
    // serialize esse grafo nem reaproveite os botões que alteram simulação.
    o.userData={};
    try {c=o.clone(false);} finally{o.userData=dados;}
    c.visible=o===origem||o.visible; c.layers.set(0);
    c.castShadow=false;
    if(o.geometry){if(!geos.has(o.geometry))geos.set(o.geometry,o.geometry.clone());c.geometry=geos.get(o.geometry);}
    if(o.material)c.material=Array.isArray(o.material)?o.material.map(mat):mat(o.material);
    copias.push([o,c,dados.atualizar??[]]);
    for(const f of o.children)if(preservar(f))c.add(copiar(f));
    return c;
  }
  const raiz=copiar(origem);
  const funcoes=[...new Set(copias.flatMap(([, ,fns])=>fns))];
  const versoes=new Map([...texturas].map(([t])=>[t,t.version]));
  if(animado)aoAtualizar(raiz,a=>{
    if(st.animar===false)return;
    // Aplica as animações nativas antes de copiar as peças do quadro.
    for(const fn of funcoes){try{fn(a);}catch{}}
    for(const [o,c] of copias){
      if(o!==origem){c.position.copy(o.position);c.quaternion.copy(o.quaternion);c.scale.copy(o.scale);c.visible=o.visible;}
      if(c.isInstancedMesh){
        c.instanceMatrix.array.set(o.instanceMatrix.array);c.instanceMatrix.needsUpdate=true;c.count=o.count;
        if(o.instanceColor&&c.instanceColor&&c.instanceColor.version!==o.instanceColor.version){c.instanceColor.array.set(o.instanceColor.array);c.instanceColor.version=o.instanceColor.version;}
      }
      if(o.geometry) for(const [nome,j] of Object.entries(o.geometry.attributes)){
        const k=c.geometry.attributes[nome];if(!k||k.version===j.version||k.array.length!==j.array.length)continue;
        k.array.set(j.array);k.version=j.version;
      }
    }
    for(const [t,c] of texturas)if(t.version!==versoes.get(t)){c.needsUpdate=true;versoes.set(t,t.version);}
  });
  raiz.userData.descartarModeloCatalogo=()=>{
    for(const [,c] of copias)if(c.isInstancedMesh)c.dispose();
    for(const m of mats.values())m.dispose();
    for(const t of texturas.values())t.dispose();
  };
  return raiz;
}
const medir=o=>{
  let n=0,visiveis=0,animado=false;
  function visitar(q,aceso){
    if(!preservar(q))return;
    if(q.isMesh||q.isPoints||q.isLine){n++;if(aceso)visiveis++;}
    if(q.userData.atualizar?.length)animado=true;
    for(const f of q.children)visitar(f,aceso&&f.visible);
  }
  visitar(o,true);return {n,visiveis,animado};
};
// Recortes em coordenadas do jogo. O domo e o terreno de fundo continuam
// visíveis, mas não entram no cálculo do enquadramento dessas fichas.
const PERFIS_CENARIO={
  'mercado-e-adega-da-vinicola':{limites:[[-7.15,-2.98,-14.15],[7.15,3.55,8.62]],theta:.37,phi:1.01,raioMinimo:3},
  'complexo-da-vinicola':{limites:[[-36,-.22,-37.2],[42.2,7.4,34.7]],theta:.35,phi:.83,raioMinimo:13},
  'terreno-e-caminhos':{limites:[[-32,-.15,-9.6],[39,4.5,18.5]],theta:.22,phi:.79,raioMinimo:8},
  'ceu-nuvens-e-floresta':{olhar:[0,8,-26],raio:43,theta:.22,phi:1.53,raioMinimo:5,raioMaximo:104},
};
function indexar(root,filtro='jogo-cenario',sufixo=''){
  const entries=[], vistos=new Set(), counts=new Map();
  function visita(o,cat,pais,nivel,dono=null){
    if(!preservar(o))return;
    // O grupo de prateleira recebe o ID da receita; seus frascos só existem visualmente quando há estoque.
    // Nem o invólucro nem suas peças devem virar uma ficha avulsa no catálogo.
    if(/^licor_(jabuticaba|amora|acerola|jambu|frutas)$/.test(o.userData.produtoPraca??o.name.trim()))return;
    const nome=o.name.trim()||o.userData.interacao?.id&&typeof o.userData.interacao.titulo==='string'&&o.userData.interacao.titulo||'';
    // Setores principais estabelecem o filtro. Nomes de subpeças não
    // sequestram a categoria (por exemplo, "caixa" no interior da farmácia).
    const c=nivel<=2?setor(nome,cat):cat;
    const chaveNome=slug(nome);
    // Os temas sazonais têm vitrines próprias em Salão e eventos. A cena
    // completa do campus preserva a decoração do mês na subárvore visual.
    if(chaveNome==='decoracao-sazonal-da-vinicola'||chaveNome==='vila-de-natal-arvore-treno-e-renas')return;
    const idProduto=o.userData.produtoPraca??(o.children.find(f=>f.userData.produtoPraca)?.userData.produtoPraca);
    const especial=destinoEspecial.get(chaveNome)??(idProduto?'jogo-praca-'+idProduto:null);
    const manter=!especial&&ehCompleto(chaveNome,nivel===0);
    let proximo=especial??dono;
    if(especial&&chaveNome) LINKS_CAMPUS.set('jogo-cena-'+chaveNome+(sufixo?'-'+slug(sufixo):''),especial);
    const authored=nome && !/^(aspersores e gotejadores.*gotas animadas|irrigação com aspersores e gotejamento)$/i.test(nome) && !detalhe.test(nome) && !fixos.has(slug(nome)) && !/^(origem da decoração|suporte ·|lote estático|lote óptico|neve compactada|garrafas cenográficas agrupadas|cristaleira$)/i.test(nome);
    if(authored){
      const {n,visiveis,animado}=medir(o);
      const chave=c+'/'+slug(nome)+'/'+n;
      if(n && !vistos.has(chave)) {
        vistos.add(chave);
        const base='jogo-cena-'+slug(nome)+(sufixo?'-'+slug(sufixo):'');
        const count=(counts.get(base)??0)+1;counts.set(base,count);
        const id=base+(count>1?'-'+count:'');
        if(!manter||(!visiveis&&!animado)){
          if(proximo) LINKS_CAMPUS.set(id,proximo);
        }else{
        proximo=id;
        const entry=modelo(id,nome+(sufixo?' · '+sufixo:'')+(count>1?' '+count:''),c,
          'Modelo original do modo jogo'+(pais?' · '+pais:'')+'. A prévia não altera a partida.',
          st=>copiarVisual(o,st,animado),animado?{animar:true}:{},
          animado?[{id:'animar',tipo:'toggle',label:'Animação do jogo'}]:[]);
        entry.tags.push(pais);
        if(animado) entry.tags.push('animação');
        if(/^amostra de (jabuticaba|acerola|jambu|amora)$/i.test(nome)) entry.macro=true;
        if(c==='jogo-cenario'&&PERFIS_CENARIO[chaveNome])entry.perfilCenario=PERFIS_CENARIO[chaveNome];
        entries.push(entry);
        }
      }
    }
    for(const f of o.children)visita(f,c,nome||pais,nivel+1,proximo);
  }
  visita(root,filtro,'',0);
  return entries;
}

let aguardando;
export function carregarModelosDoCampus(){
  return aguardando??=(async()=>{
    const root=await montarDemonstracao();
    const entries=indexar(root);
    for(const [produto,nome] of [['cerveja','Cerveja'],['cachaca','Cachaça'],['refrigerante','Refrigerante'],['hidromel','Hidromel'],['uisque','Uísque'],['vodca','Vodca'],['gim','Gim']]){
      const est=await montarSetorDaRota({produto,tipo:'tinto'},'cantina');
      est.grupo.name='Cantina · '+nome;
      entries.push(...indexar(est.grupo,'jogo-producao',nome));
      if(['cerveja','cachaca','hidromel','uisque','gim'].includes(produto)){
        const campo=await montarSetorDaRota({produto,tipo:'tinto'},'campo');
        campo.grupo.name='Campo · '+nome;
        entries.push(...indexar(campo.grupo,'jogo-cultivo',nome));
      }
    }
    return entries;
  })().catch(e=>{aguardando=null;throw e;});
}
