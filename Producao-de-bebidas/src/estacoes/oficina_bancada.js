import * as T from '../../vendor/three.module.js';
import { refinarGeometria } from '../render/refino.js';
import { malha } from '../render/temas.js';
import { materialMaquina } from './acabamento_maquinas.js';
import { refinarModelo } from './detalhes_maquinas.js';

const mat=(color,metalness=0,roughness=.6)=>new T.MeshStandardMaterial({color,metalness,roughness});
const ease=(p,a,b)=>T.MathUtils.smoothstep(p,a,b);

export function criarBancadaMontagem(){
  const g=new T.Group();g.name='Bancada fria de sanduíches';
  const m=(cor,tipo)=>materialMaquina(cor,tipo),inox=m(0xc6d4d6,'metal'),cinza=m(0x3a5457,'pintado'),preto=m(0x273536,'borracha'),
    papel=m(0xebd3a2,'alimento'),madeira=malha(new T.BoxGeometry(.01,.01,.01),'madeiraClara').material,pao=m(0xc5864a,'alimento'),miolo=m(0xe9c588,'alimento'),
    queijo=m(0xeebd56,'alimento'),folha=m(0x649447,'alimento'),picles=m(0x98b65c,'alimento'),azul=m(0x537a83,'pintado');
  const b=(pai,n,w,h,d,x,y,z,m)=>{
    const o=new T.Mesh(refinarGeometria(new T.BoxGeometry(w,h,d),m===madeira?'madeiraClara':'inox'),m); o.name=n;o.position.set(x,y,z);
    if(m!==madeira)o.userData.descartarMaterial=true;pai.add(o);return o;
  };
  const disco=(pai,n,r,h,x,y,z,m,nseg=16)=>{
    const o=new T.Mesh(refinarGeometria(new T.CylinderGeometry(r,r,h,Math.max(nseg,20)),'inox'),m);o.name=n;o.position.set(x,y,z);
    o.userData.descartarMaterial=true;pai.add(o);return o;
  };
  const grupo=(n,x,y,z)=>{const p=new T.Group();p.name=n;p.position.set(x,y,z);g.add(p);return p;};
  b(g,'Corpo refrigerado',1.16,.60,.49,0,.455,0,cinza);
  b(g,'Bandeja superior rebatida',1.28,.065,.61,0,.81,0,inox);
  b(g,'Rodapé traseiro',1.26,.058,.025,0,.868,-.291,inox);
  for(const x of [-.5,.5])for(const z of [-.185,.185]){
    b(g,'Pé com nivelador',.049,.147,.048,x,.0735,z,inox);
    b(g,'Sapata no piso',.081,.020,.080,x,.010,z,preto);
  }
  for(const x of [-.282,.282]){
    b(g,'Porta inferior com junta',.555,.471,.028,x,.478,.253,preto);
    b(g,'Frente escovada',.532,.446,.026,x,.480,.275,inox);
    b(g,'Puxador embutido',.174,.035,.025,x,.644,.291,cinza);
  }
  const fendas=new T.InstancedMesh(new T.BoxGeometry(.035,.011,.005),preto,12);
  const pose=new T.Matrix4();
  for(let i=0;i<12;i++)fendas.setMatrixAt(i,pose.makeTranslation(-.48+(i%6)*.048,.307+Math.floor(i/6)*.028,.291));
  fendas.userData.descartarMaterial=true;g.add(fendas);
  b(g,'Junta frontal da bancada',1.23,.029,.019,0,.789,.314,cinza);
  b(g,'Tábua com bordas laváveis',.620,.038,.369,-.165,.862,.032,madeira);
  b(g,'Manta lavável',.593,.007,.345,-.165,.883,.032,papel);
  const y=.887;
  b(g,'Base rebaixada da bandeja fria',.255,.022,.349,.439,.855,.013,inox);
  for(const dx of [-.124,.124])b(g,'Aro e parede lateral',.020,.049,.353,.439+dx,.879,.013,inox);
  for(const z of [-.161,.010,.186])b(g,'Divisória rebitada da bandeja',.255,.049,.016,.439,.879,z,inox);
  for(const x of [.382,.466])for(const z of [-.119,-.071])disco(g,'Picles na cuba',.037,.010,x,.871,z,picles,12);
  for(const x of [.393,.475])b(g,'Fatias de queijo na cuba',.067,.020,.079,x,.875,.100,queijo);
  b(g,'Bandeja de saída',.229,.018,.261,-.524,.867,.005,inox);
  b(g,'Papel sobre bandeja',.211,.006,.245,-.524,.878,.005,papel);
  const porcao=grupo('Sanduíche e camadas de recheio',.033,y,.069);
  // Perfis arredondados e base apoiada mesmo com a demonstração parada.
  const fatia=(n,altura)=>{
    const p=new T.Group();p.name=n;porcao.add(p);
    const o=disco(p,'Casca arredondada',.112,altura,0,altura*.5,0,pao,20);o.scale.z=.70;
    disco(p,'Miolo da fatia',.098,.003,0,altura+.001,0,miolo,20).scale.z=.68;
    for(let i=0;i<7;i++){
      const s=disco(p,'Textura do miolo',.003+(i%2)*.001,.001,Math.sin(i*2.4)*.070,altura+.003,Math.cos(i*2.4)*.045,pao,7);
      s.scale.x=1.55;
    }
    return p;
  };
  fatia('Fatia inferior',.023);
  const verduras=b(porcao,'Folhas de recheio',.184,.009,.115,0,.031,0,folha);verduras.rotation.y=.09;
  const q=b(porcao,'Fatia de queijo',.160,.009,.097,.014,.041,0,queijo);q.rotation.y=-.14;
  const rodela=[];
  for(const x of [-.053,.016,.066])rodela.push(disco(porcao,'Rodela de picles',.026,.008,x,.050,.007,picles,13));
  const superior=fatia('Fatia superior',.025);superior.position.set(-.345,0,-.119);
  const botao=b(g,'Demonstrar montagem',.115,.055,.026,.460,.719,.319,azul);
  const luz=b(g,'LED da bancada em ciclo',.036,.014,.008,.460,.720,.336,mat(0x8ee9ad));
  luz.material.emissive.setHex(0x57efad);luz.material.emissiveIntensity=1.4;luz.visible=false;
  botao.userData.acao='controleOficina';botao.userData.comando='ciclo';botao.userData.equipamento='padaria-montagem';
  function atualizar(t,ativo,produto){
    const fase=ativo?((t%5.8)+5.8)%5.8:0;
    const a=ease(fase,3.75,4.85);
    porcao.position.x=.033-.532*a;
    const piclesNoLote=!produto||produto==='sanduiche_picles';
    const etapa=(o,m,x,z,h,y,xFinal=0,zFinal=0)=>{
      o.position.set(T.MathUtils.lerp(x,xFinal,m),T.MathUtils.lerp(h,y,m)+.058*Math.sin(Math.PI*m),T.MathUtils.lerp(z,zFinal,m));
    };
    verduras.visible=piclesNoLote;
    etapa(verduras,ease(fase,.34,1.05),-.356,.067,.005,.031);
    etapa(q,ease(fase,1.13,1.84),-.147,.076,.005,.041,.014);
    for(let i=0;i<rodela.length;i++){
      rodela[i].visible=piclesNoLote;
      etapa(rodela[i],ease(fase,1.87+i*.15,2.33+i*.15),-.064+i*.061,-.146,.005,.050,[-.053,.016,.066][i],.007);
    }
    const mover=ease(fase,2.56,3.62);
    superior.position.set(-.345*(1-mover),.057*mover+.074*Math.sin(Math.PI*mover),-.119*(1-mover));
    luz.visible=ativo;
  }
  atualizar(0,false);
  refinarModelo('bancada-sanduiche',g,(_v,t,ativo)=>atualizar(t,ativo),[botao]);
  return {g,botao,atualizar};
}
