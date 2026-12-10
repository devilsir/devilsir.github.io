import * as THREE from '../../vendor/three.module.js';
import { grupo,caixa,aoAtualizar } from '../render/kit.js';
import { INGREDIENTES_FERMENTADOS } from '../sim/fermentados.js';
import { novaVinicola } from '../sim/vinicola.js';
import { criarModeladorHorta, apresentarCrescimentoHorta, ARVORES_HORTA } from './horta_modelos.js';
import { montarEstufaCultivo } from './estufa_cultivo.js';
import { criarPlacaPlano } from './placas_proporcionais.js';

const categoria='jogo-cultivo';
const add=(pai,o,x=0,y=0,z=0)=>{o.position.set(x,y,z);pai.add(o);return o;};
const bloco=(pai,w,h,d,x,y,z,chave,cor)=>add(pai,caixa(w,h,d,chave,cor),x,y,z);
const placa=(pai,w,h,x,y,z,titulo,subtitulo,rot=0)=>{
  const o=add(pai,criarPlacaPlano({largura:w,altura:h,titulo,subtitulo}),x,y,z);o.rotation.y=rot;return o;
};
const aviso='Modelo usado na horta da Oficina de Fermentados. A demonstração não adianta o relógio da partida.';
const fases=[['muda','Muda'],['crescimento','Crescimento'],['colheita','Pronta para colher']];
const tempos={muda:0,crescimento:.58,colheita:1};
const amostras={
  jabuticaba:['Jabuticaba · fruto',1],amora:['Amora · fruto',9],acerola:['Acerola · frutos',3],
  jambu:['Jambu · inflorescência',2],
};
const catalogar=(id,nome,descricao,criar,padrao={},controles=[],extra={})=>({
  id,nome,descricao,categoria,criar,padrao,controles,tags:['modo jogo','horta','pomar','estufa'],...extra,
});
function descartarInstancias(raiz){
  raiz.traverse(o=>{if(o.isInstancedMesh)o.dispose();});
}
function cultivar(id,st) {
  const raiz=grupo('Solo e cultivo');
  const {montarCultivo}=criarModeladorHorta(add);
  const planta=montarCultivo(raiz,id);
  bloco(raiz,2.08,.10,.94,0,.167,0,'solo',0x795438);
  let antes=st.etapa,animava=!!st.animar,inicio=0;
  aoAtualizar(raiz,a=>{
    const t=a.t??0;
    if(antes!==st.etapa || animava!==!!st.animar){antes=st.etapa;animava=!!st.animar;inicio=t;}
    // Em vez de trocar por um modelo genérico, a prévia avança a altura
    // e a colheita do próprio canteiro em uma linha de tempo curta.
    const p=st.animar?Math.min(1,((Math.max(0,t-inicio)%9)/7.2)):tempos[st.etapa];
    apresentarCrescimentoHorta(planta,p,p>=1);
    planta.folhagem.rotation.z=st.animar?Math.sin(t*2.1)*.018:0;
    planta.colheita.rotation.z=planta.folhagem.rotation.z;
  });
  raiz.userData.descartarCatalogo=()=>descartarInstancias(raiz);
  return raiz;
}
function colher(id,n){
  const raiz=grupo('Amostra da colheita');
  const {montarCultivo}=criarModeladorHorta(add);
  const temporario=grupo('Canteiro fonte'),{colheita}=montarCultivo(temporario,id);
  const fonte=colheita.children[0],m=new THREE.Matrix4(),c=new THREE.Color();
  const mesh=new THREE.InstancedMesh(fonte.geometry,fonte.material,n);
  fonte.getMatrixAt(0,m);
  const origem=new THREE.Vector3().setFromMatrixPosition(m);
  for(let i=0;i<n;i++){
    fonte.getMatrixAt(i,m);m.elements[12]-=origem.x;m.elements[13]-=origem.y;m.elements[14]-=origem.z;
    mesh.setMatrixAt(i,m);fonte.getColorAt(i,c);mesh.setColorAt(i,c);
  }
  mesh.computeBoundingSphere();mesh.name=amostras[id][0];raiz.add(mesh);
  descartarInstancias(temporario);
  const geometrias=new Set();temporario.traverse(o=>{if(o.geometry&&o.geometry!==fonte.geometry)geometrias.add(o.geometry);});
  for(const geo of geometrias)geo.dispose();
  raiz.userData.descartarCatalogo=()=>mesh.dispose();
  return raiz;
}
export const MODELOS_HORTA_JOGO=[
  ...Object.entries(INGREDIENTES_FERMENTADOS).filter(([,p])=>p.cultivo).map(([id,p])=>
    catalogar('jogo-cultivo-'+id,(ARVORES_HORTA[id]??p.nome)+' · estágios de crescimento', (id==='amora'?'Amoreira arbórea do gênero Morus. ':id==='jabuticaba'?'Frutos nascem junto ao tronco. ':id==='acerola'?'Árvore de pequeno porte, com copa mais baixa. ':'')+aviso,st=>cultivar(id,st),
      {etapa:'colheita',animar:false},[
        {id:'etapa',tipo:'escolha',label:'Estágio da planta',opcoes:fases},
        {id:'animar',tipo:'toggle',label:'Animar crescimento até a colheita'},
      ])),
  ...Object.entries(amostras).map(([id,[nome,n]])=>catalogar('jogo-colheita-'+id,nome,
    id==='jambu'?'Mostra a inflorescência amarela colhida no jogo, separada da planta.':'Fruto do modelo original, separado para inspeção.',
    ()=>colher(id,n),{},[],{macro:true,distanciaCamera:1.70})),
  catalogar('jogo-cena-aspersores-e-gotejadores-gotas-animadas','Aspersores e gotejadores · irrigação animada',
    'Rede original da estufa com tubulação, aspersores e gotejadores. A água pode ser ligada ou desligada na prévia.',
    st=>{
      const g=grupo('Demonstração de irrigação'),s=novaVinicola('Prévia de irrigação');
      s.cultivoAvancado.equip=['irrigador'];
      const estufa=montarEstufaCultivo(g,{s,add,bloco,placa});
      const rede=estufa.raiz.getObjectByName('Irrigação com aspersores e gotejamento');
      rede.removeFromParent();estufa.raiz.removeFromParent();
      g.add(rede);
      aoAtualizar(g,a=>estufa.tick({...a,camera:null,irrigacaoLigada:st.agua}));
      g.userData.descartarCatalogo=()=>{estufa.raiz.add(rede);estufa.dispose();};
      return g;
    },{agua:true},[{id:'agua',tipo:'toggle',label:'Ligar água'}],{distanciaCamera:1.30,anguloCamera:{theta:.42,phi:1.24}}),
];
