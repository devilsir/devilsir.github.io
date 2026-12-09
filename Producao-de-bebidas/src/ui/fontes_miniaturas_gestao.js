import * as T from '../../vendor/three.module.js';
import { criarModelosFarmacia } from '../estacoes/farmacia_modelos.js';
import { pessoa3D } from '../estacoes/pessoas_vinicola.js';
import { CASOS_FARMACIA,EQUIPAMENTOS_FARMACIA } from '../sim/farmacia.js';

const aparenciaSetor={farmacia:'lab',estufa:'plantacao',pavilhao:'concurso',salao:'cantina',praca:'cantina',fabrica:'cantina'};
export const idFuncionarioMiniatura=(p,setor)=>'funcionario:'+setor+':'+(Number(p.semente)>>>0);
export const idFarmaciaMiniatura=(tipo,id)=>'farmacia:'+tipo+':'+id;
export const eMiniaturaEspecial=id=>/^(?:farmacia|funcionario):/.test(id);
const estilo={funcionario:[0x62786d,'<circle cx="36" cy="18" r="8"/><path d="M21 47v-9q0-12 15-12t15 12v9z"/>'],
  farmacia:[0x557970,'<path d="M14 44h44v4H14zm4-23h36v23H18zM25 9h22v13H25z"/><path d="M36 25v14M29 32h14" fill="none" stroke="#dbe8dd" stroke-width="3"/>']};
export function fallbackMiniaturaEspecial(id){
  const [c,arte]=estilo[id.split(':')[0]]??estilo.farmacia;
  const cor='#'+c.toString(16);
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 56"><g fill="'+cor+'" opacity=".66">'+arte+'</g></svg>');
}
function descartarGrupo(g){
  const geo=new Set(),mat=new Set(),tex=new Set();
  g.traverse(o=>{
    if(o.isInstancedMesh)o.dispose();
    if(o.geometry)geo.add(o.geometry);
    for(const m of (Array.isArray(o.material)?o.material:[o.material]))if(m)mat.add(m);
  });
  for(const m of mat){for(const v of Object.values(m))if(v?.isTexture)tex.add(v);m.dispose();}
  for(const v of tex)v.dispose();
  for(const v of geo)v.dispose();
}
export function modeloMiniaturaEspecial(chave){
  const [grupo,tipo,id]=chave.split(':');
  if(grupo==='funcionario'){
    const p=pessoa3D({nome:'Prévia do funcionário',semente:(Number(id)>>>0)},aparenciaSetor[tipo]??tipo);
    const camera={position:new T.Vector3(.8,1.2,-3.75)};
    p.animar({camera,dt:.016,t:0,raioDetalheNPC:12},0,false,{olhar:.08,emocao:'calmo'});
    return {objeto:p.raiz,funcionario:true,descartar:()=>p.dispose()};
  }
  if(grupo!=='farmacia')return null;
  const k=criarModelosFarmacia(),g=new T.Group();
  g.name='Prévia 3D da farmácia · '+id;
  const {COL,cx,cil,por}=k;
  if(tipo==='equipamentos'&&Object.hasOwn(EQUIPAMENTOS_FARMACIA,id)){
    const modelo=k.dispositivo(g,id);
    cx(g,0,.266,-.04,1.155,.519,.619,COL.madeira);
    cx(g,0,.052,.271,1.12,.053,.035,COL.escuro,'metal');
    cx(g,0,.513,0,1.196,.045,.671,COL.aluminio,'metal');
    modelo.atualizar(.38,0,true);
  }else if(tipo==='decoracoes'&&id==='vitrine'){
    cx(g,0,.365,0,1.21,.73,.52,COL.madeira);
    cx(g,0,.531,.267,.939,.160,.014,COL.verde);
    cx(g,0,.737,0,1.20,.034,.536,COL.aluminio,'metal');
    cx(g,0,1.130,0,1.24,.034,.53,COL.madeira);
    cx(g,0,.932,.270,1.19,.386,.028,0xb4cdd2,'vidro');
    cx(g,0,.932,-.258,1.19,.386,.032,COL.salvia);
    for(const x of [-.565,.565])cx(g,x,.932,0,.035,.385,.53,0xb4cdd2,'vidro');
    k.produtos(g,[[-.401,.752,.023,.834,0],[-.165,.752,.035,.891,2],[.078,.752,.031,.905,6],[.330,.752,.019,.819,3]],'Amostras inertes da vitrine');
  }else if(tipo==='decoracoes'&&id==='plantas'){
    for(const [x,z,s] of [[-.23,.076,1],[.247,-.103,.75]]){
      por(g,'bisel',x,.165*s,z,.345*s,.33*s,.345*s,COL.madeira);
      cil(g,x,.314*s,z,.352*s,.037*s,.352*s,COL.cobre);
      cil(g,x,.330*s,z,.291*s,.021*s,.291*s,0x584438);
      for(let j=0;j<9;j++){
        const a=j*2.399,f=(.112+.024*(j%3))*s;
        por(g,'esfera',x+f*Math.cos(a),(.45+j%4*.057)*s,z+Math.sin(a)*f,.102*s,.334*s,.071*s,[0x557a53,0x69855a,0x3c6548][j%3],'fosco',Math.sin(a)*.42,a,Math.cos(a)*.54);
      }
    }
  }else if(tipo==='decoracoes'&&id==='paineis'){
    for(const [i,[x,z]] of [[-.355,0],[.336,-.045]].entries()){
      const n=new T.Group();n.position.set(x,0,z);n.rotation.y=i?-.12:.1;g.add(n);
      k.painel(n,0,.574,0,.59,.76,i?'Controle de qualidade':'Acervo de microbiologia');
      for(const h of [-.254,.255])cx(n,h,.203,-.032,.048,.406,.086,COL.madeira);
      for(let j=0;j<4;j++)por(n,'esfera',-.186+j*.122,.460,.042,.075,.044,.029,[COL.violaceo,COL.cobre,COL.salvia][j%3]);
    }
  }else if(tipo==='balcao'){
    k.caixaFarmacia(g);
  }else if(tipo==='caso'&&Object.hasOwn(CASOS_FARMACIA,id)){
    const i=Object.keys(CASOS_FARMACIA).indexOf(id);
    cx(g,0,.037,0,.74,.070,.424,COL.madeira);
    k.produtos(g,[[-.135,.075,.007,1.40,i%8],[.17,.075,.027,1.06,(i+3)%8]],'Embalagens da demonstração');
  }else if(tipo==='insumos'){
    cx(g,0,.03,0,.85,.06,.50,COL.madeira);
    if(id==='amostras')k.produtos(g,[[-.27,.066,-.02,1.05,2],[-.075,.066,.046,.98,5],[.134,.066,-.054,1.08,7],[.29,.066,.026,1,0]],'Amostras cenográficas lacradas');
    else if(id==='fichas'){
      for(let i=0;i<6;i++)cx(g,-.035+.006*i,.071+i*.016,0,.57,.016,.355,i%3===0?COL.salvia:COL.marfim,'fosco',0,.036*i);
      cx(g,-.048,.175,-.109,.371,.017,.033,COL.verde);
      for(let i=0;i<3;i++)cx(g,-.048,.174,-.033+i*.052,.366,.016,.009,COL.salvia);
      cx(g,.085,.210,.094,.245,.018,.018,COL.cobre,'metal',0,.61);
    }else{
      cx(g,0,.092,0,.543,.070,.320,COL.marfim);
      for(let i=0;i<4;i++)for(let j=0;j<2;j++){
        cx(g,-.184+i*.121,.132,-.059+j*.117,.105,.011,.083,i%2?COL.salvia:COL.aluminio);
        for(let l=0;l<4;l++)cx(g,-.215+i*.121+l*.012,.140,-.057+j*.117,.003,.004,.049,COL.escuro);
      }
    }
  }else return null;
  return {objeto:g,descartar:()=>descartarGrupo(g)};
}
