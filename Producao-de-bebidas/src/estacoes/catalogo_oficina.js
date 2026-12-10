import {criarBancadaMontagem} from './oficina_bancada.js';
import {aoAtualizar} from '../render/kit.js';
import {MAQUINAS_OFICINA_ALIMENTOS,criarMaquinaOficinaAlimentos} from './oficina_maquinas_alimentos.js';
import {MAQUINAS_OFICINA_CONSERVAS,criarMaquinaConservas} from './oficina_maquinas_conservas.js';

const fontes={
  padaria:['MIWE · Forno profissional de carrinho','https://www.miwe.de/us-en/produkte/produktion/backoefen/stikken-wagenbackoefen/miwe-roll-in-eplus-3-0.php'],
  laticinios:['Tetra Pak · Equipamentos para lácteos fermentados','https://dairyprocessinghandbook.tetrapak.com/chapter/fermented-milk-products'],
  conservas:['KRONEN · Linha de preparo de vegetais','https://www.kronen.eu/en/press-information/a-traditional-company-uses-kronen-machines-for-efficient-fresh-cut-processes'],
  licores:['Tenco · Envasadora de bebidas e licores','https://www.tenco.it/en/macchina/enolmatic_/'],
};
const fonte=(d)=>Array.isArray(d.referencia)?d.referencia:typeof d.referencia==='string'&&d.referencia.startsWith('https:')?['Referência do fabricante',d.referencia]:fontes[d.area];
function entrada(d,montar,alimentos){
  const porta=d.temPorta??d.porta??/forno|cuba|prensa|maturacao|envas|macerador|filtro|lavadora|amassadeira|divisora/.test(d.id);
  return {
    id:'jogo-oficina-'+d.id,nome:d.nome,categoria:'jogo-producao',
    tags:['oficina','fermentados',d.area,d.id].filter(Boolean),
    descricao:d.descricao??'Equipamento da linha de '+(d.area??'produção')+' na oficina de fermentados. A maquete demonstra o funcionamento; não ensina preparo real.',
    referenciaVisual:fonte(d),distanciaCamera:d.distanciaCamera??3.25,
    notaControle:'A demonstração é visual, independente da produção da sua partida.',
    padrao:{acao:false,porta:false},
    controles:[{id:'acao',tipo:'toggle',label:'Demonstrar funcionamento'},...(porta?[{id:'porta',tipo:'toggle',label:d.controle??'Abrir proteção'}]:[])],
    criar(st){
      const obj=montar(d.id);
      let p=0,inicio=0,rodando=false;
      const tick=a=>{
        const alvo=st.porta?1:0,dt=Number.isFinite(a.dt)?Math.min(.2,a.dt):0;
        p+=(alvo-p)*(1-Math.exp(-10*dt));
        if(Math.abs(p-alvo)<.003)p=alvo;
        const agora=a.t??0,efeitos=a.efeitos!=='baixo',ativo=!!st.acao&&!st.porta&&p<.014;
        if(ativo&&!rodando)inicio=agora;
        rodando=ativo;
        const t=ativo?agora-inicio:0;
        if(alimentos)obj.atualizar(p,t,ativo,{efeitos,abrindo:!!st.porta,dt});
        else obj.atualizar({aberta:p,t,ativo,efeitos,dt,abrindo:!!st.porta});
      };
      tick({t:0,dt:0});aoAtualizar(obj.g,tick);return obj.g;
    },
  };
}
const BANCADA_MONTAGEM={
  id:'jogo-oficina-padaria-montagem',nome:'Bancada fria de sanduíches',categoria:'jogo-producao',
  descricao:'Bancada refrigerada com cubas para queijo e picles, superfície de montagem e bandeja para o sanduíche pronto.',
  tags:['oficina','padaria','bancada','sanduíche'],distanciaCamera:2.65,padrao:{acao:false},
  controles:[{id:'acao',tipo:'toggle',label:'Demonstrar funcionamento'}],
  criar(st){
    const obj=criarBancadaMontagem();let inicio=0,antes=false;
    aoAtualizar(obj.g,a=>{
      const ativo=!!st.acao,t=a.t??0;
      if(ativo&&!antes)inicio=t;
      antes=ativo;obj.atualizar(t-inicio,ativo);
    });
    return obj.g;
  },
};
export const MODELOS_OFICINA=[
  ...MAQUINAS_OFICINA_ALIMENTOS.map(d=>entrada(d,criarMaquinaOficinaAlimentos,true)),
  ...MAQUINAS_OFICINA_CONSERVAS.map(d=>entrada(d,criarMaquinaConservas,false)),
  BANCADA_MONTAGEM,
];
