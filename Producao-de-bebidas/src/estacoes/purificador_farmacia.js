import * as T from '../../vendor/three.module.js';
import { criarModelosFarmacia } from './farmacia_modelos.js';

// Cenografia interativa de uma unidade mural: nenhum parâmetro de operação real.
export function criarPurificadorFarmacia(pai){
  const k=criarModelosFarmacia(),{cx,cil,anel,por,inst,painel}=k;
  const raiz=new T.Group();raiz.name='Purificador de ar da farmácia';pai.add(raiz);
  const item=new T.Group();item.name='Unidade mural instalada';raiz.add(item);
  const fixo=(p,n,x,y,z)=>{const g=new T.Group();g.name=n;g.position.set(x,y,z);p.add(g);return g;};
  const grafite=0x243c38,verde=0x4d786a,claro=0xcad7cb,metal=0x9bb2a5, fundo=0x263831;
  // Placa mural à vista mesmo sem o equipamento comprado.
  cx(raiz,0,0,-.140,.718,.487,.042,grafite,'metal').name='Placa de fixação mural do purificador';
  cx(raiz,0,-.248,-.110,.673,.045,.111,verde,'metal').name='Trilho que recebe a unidade mural';
  for(const x of [-.298,.298])for(const y of [-.195,.195])
    cil(raiz,x,y,-.104,.030,.028,.030,metal,'metal',Math.PI/2);
  // O corpo deixa a frente livre para as aberturas; não há um cubo opaco atrás das grelhas.
  cx(item,0,0,-.085,.803,.631,.114,verde,'metal');
  cx(item,0,.303,.016,.868,.045,.315,claro,'metal');
  cx(item,0,-.305,.009,.870,.038,.298,claro,'metal');
  for(const x of [-.411,.411])cx(item,x,0,.011,.052,.564,.306,claro,'metal');
  cx(item,-.109,-.012,.133,.568,.053,.050,claro,'metal').name='Friso entre entrada e saída';
  cx(item,.180,0,.135,.037,.554,.048,claro,'metal');
  cx(item,.302,0,.067,.204,.553,.205,verde,'metal').name='Console fixado na lateral';
  for(const y of [-.263,.257])cx(item,-.110,y,.127,.568,.028,.059,metal,'metal');

  const entrada=fixo(item,'Entrada de ar · filtro plissado',-.104,-.170,.044);
  cx(entrada,0,0,-.060,.520,.200,.036,fundo,'metal');
  inst(entrada,'cubo',Array.from({length:18},(_,i)=>[(i-8.5)*.026,0,-.028,.012,.148,.048,i%2?0xaebf95:0xd1d9a8]),'Dobras do filtro de entrada');
  for(const y of [-.080,.080])cx(entrada,0,y,-.023,.511,.023,.059,verde,'metal');
  inst(entrada,'cubo',Array.from({length:5},(_,i)=>[0,(i-2)*.034,.076,.503,.008,.018,metal]),'Grelha dianteira de entrada');
  for(const x of [-.253,.253])cx(entrada,x,0,.076,.015,.176,.021,metal,'metal');

  const saida=fixo(item,'Saída de ar · ventilador e grelha',-.105,.135,.047);
  cx(saida,0,0,-.082,.532,.211,.036,fundo,'metal');
  anel(saida,-.077,0,-.001,.207,.207,.140,metal,'metal');
  const rotor=fixo(saida,'Ventilador animado',-.077,0,-.030);
  cil(rotor,0,0,.001,.057,.031,.057,metal,'metal',Math.PI/2).name='Cubo central do ventilador';
  const helice=new T.Shape();
  helice.moveTo(.022,-.009);helice.quadraticCurveTo(.045,-.041,.088,-.022);helice.quadraticCurveTo(.103,-.012,.095,.003);
  helice.quadraticCurveTo(.057,.029,.020,.009);helice.closePath();
  const lamina=new T.ShapeGeometry(helice,6);
  const matHelice=new T.MeshStandardMaterial({color:0xa6bcaf,roughness:.56,metalness:.22,side:T.DoubleSide});
  for(let i=0;i<5;i++){
    por(rotor,lamina,0,0,0,1,1,1,matHelice,'metal',0,0,Math.PI*2*i/5);
  }
  const direcao=fixo(saida,'Aletas de saída',.155,0,-.020);
  inst(direcao,'cubo',Array.from({length:5},(_,i)=>[0,(i-2)*.039,.021,.124,.015,.034,0x85a295]),'Aletas direcionais de saída');
  inst(saida,'cubo',Array.from({length:7},(_,i)=>[0,(i-3)*.027,.068,.517,.005,.011,metal]),'Proteção fina do ventilador');
  for(const x of [-.258,.258])cx(saida,x,0,.068,.013,.183,.016,metal,'metal');

  const visor=painel(item,.292,.151,.176,.161,.122,'AR DA SALA');
  const lblMaterial=new T.MeshBasicMaterial({color:0xf4f1dc});
  const ponteiros=new T.InstancedMesh(new T.BoxGeometry(.008,.039,.006),lblMaterial,4);
  ponteiros.name='Entalhes do estado no console';
  const pos=new T.Object3D();
  for(let i=0;i<4;i++){
    pos.position.set(.251+i*.027,-.043+(i%2)*.004,.173);pos.scale.y=.48+i*.15;pos.updateMatrix();ponteiros.setMatrixAt(i,pos.matrix);
  }
  item.add(ponteiros);
  const botao=k.botao(item,.293,-.156,.167,0x73af94,'Ligar ou pausar purificador',.104);
  botao.userData.acao='demonstrarPurificador';
  const lampada=new T.MeshStandardMaterial({color:0x6e7e75,emissive:0x365044,emissiveIntensity:.1,roughness:.45});
  cx(item,.342,-.231,.175,.028,.018,.015,lampada).name='Indicador do purificador';

  const fx=fixo(item,'Trajetórias didáticas do ar',0,0,0);
  // Trilhas contínuas com pulsos cônicos: o movimento diferencia captação e descarga.
  fx.userData.efeitoOpcional=true;
  const eixo=new T.Vector3(0,1,0), pontoFx=new T.Vector3(), rumo=new T.Vector3();
  const corpoPulso=new T.CylinderGeometry(.0042,.0018,1,7);
  const pontaPulso=new T.ConeGeometry(.011,.022,10);
  const trilhas=[
    {nome:'Ar de entrada (âmbar)',cor:0xd17c26,tracos:0xad550e,curvas:[]},
    {nome:'Ar de saída (turquesa)',cor:0x11a996,tracos:0x087b77,curvas:[]},
  ];
  for(const [lado,trilha] of trilhas.entries()){
    trilha.linhas=fixo(fx,'Traçado do '+trilha.nome,0,0,0);
    const rastroMat=new T.MeshBasicMaterial({
      color:trilha.tracos,transparent:true,opacity:lado?.38:.34,depthWrite:false,toneMapped:false,
    });
    for(let f=-1;f<=1;f++){
      const pontos=lado
        ? [[-.10+f*.148,.135,.124],[-.08+f*.154,.165,.31],[.11+f*.198,.39,.54],[.24+f*.23,.50,.71]]
        : [[-.31+f*.176,-.41,.66],[-.30+f*.172,-.39,.51],[-.12+f*.150,-.184,.26],[-.11+f*.147,-.166,.130]];
      const curva=new T.CubicBezierCurve3(...pontos.map(p=>new T.Vector3(...p)));
      trilha.curvas.push(curva);
      trilha.linhas.add(new T.Mesh(new T.TubeGeometry(curva,20,lado?.0036:.0032,5),rastroMat));
    }
    const mat=new T.MeshBasicMaterial({color:trilha.cor,transparent:true,opacity:.89,depthWrite:false,toneMapped:false});
    trilha.corpo=new T.InstancedMesh(corpoPulso,mat,12);
    trilha.ponta=new T.InstancedMesh(pontaPulso,mat,12);
    trilha.corpo.name=trilha.nome;
    trilha.ponta.name='Pontas dos pulsos: '+trilha.nome;
    for(const m of [trilha.corpo,trilha.ponta]){
      m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;fx.add(m);
    }
  }
  raiz.traverse(o=>{o.userData.ignorarRaio=o!==botao;});
  let instalado=false,ligado=true,fluxo=true,visAnt=null,fase=0,vez=0,passoFx=-1;
  function refletir(){
    const on=instalado&&ligado;
    const atual=instalado?(on?'ligado':'pausado'):'indisponível';
    item.userData.instalado=instalado;item.userData.estadoVisual=atual;
    botao.userData.ativo=on;
    if(visAnt!==atual){
      visAnt=atual;
      visor.exibir(on?'Ligado':'Pausado',on?'Captação / saída':'Toque para ligar',on?'ativo':'normal');
      lampada.color.set(on?0x74d8b1:0x87968b);lampada.emissive.set(on?0x65d7ac:0x475f53);
      lampada.emissiveIntensity=on?.72:.12;
      lblMaterial.color.setHex(on?0xa9ffde:0x89968d);
    }
    item.visible=instalado;
    fx.visible=false;
  }
  function animar(anim){
    if(!item.visible||!ligado){fx.visible=false;return;}
    const dt=T.MathUtils.clamp(anim?.dt??.016,0,.10);
    const t=anim?.t??0, fixo=anim?.frameFixo!=null;
    rotor.rotation.z=fixo?-t*5.4:(rotor.rotation.z-dt*5.4)%(Math.PI*2);
    lampada.emissiveIntensity=.79+.12*Math.sin(t*3.2);
    lblMaterial.color.setHex(Math.sin(t*3.2)>=0?0xa9ffde:0x68c9b1);
    const cam=anim?.camera;
    const perto=!cam||raiz.getWorldPosition(mundo).distanceToSquared(cam.position)<8**2;
    const enxuto=anim?.nivel==='baixo';
    const eraVisivel=fx.visible;
    fx.visible=fluxo&&perto&&(anim?.efeitos!==false||enxuto);
    if(!fx.visible)return;
    vez+=dt;
    const amostra=Math.floor(t*(enxuto?16:28));
    if(eraVisivel&&(fixo?amostra===passoFx:vez<(enxuto?.060:.031)))return;
    passoFx=amostra;
    fase=fixo?(t*.91)%25:(fase+vez*.91)%25;vez=0;
    for(const [lado,trilha] of trilhas.entries()){
      const pistas=enxuto?2:3, pulsos=enxuto?2:3;
      trilha.linhas.visible=!enxuto;
      trilha.corpo.count=trilha.ponta.count=pistas*pulsos;
      for(let q=0;q<trilha.corpo.count;q++){
        const faixa=q%pistas;
        const curva=trilha.curvas[enxuto?faixa*2:faixa];
        const a=(fase*(lado?1.12:1)+Math.floor(q/pistas)/pulsos+faixa*.061)%1;
        curva.getPoint(a,pontoFx);curva.getTangent(a,rumo);
        const pulso=.19+.81*Math.sin(Math.PI*a)**.48;
        const largura=pulso*(lado?1.32:1);
        const comprimento=(lado?.092:.078)*pulso;
        pos.quaternion.setFromUnitVectors(eixo,rumo);
        pos.position.copy(pontoFx).addScaledVector(rumo,-comprimento*.45);
        pos.scale.set(largura,comprimento,largura);
        pos.updateMatrix();trilha.corpo.setMatrixAt(q,pos.matrix);
        pos.position.copy(pontoFx);
        pos.scale.set(largura,largura,largura);
        pos.updateMatrix();trilha.ponta.setMatrixAt(q,pos.matrix);
      }
      trilha.corpo.instanceMatrix.needsUpdate=trilha.ponta.instanceMatrix.needsUpdate=true;
    }
  }
  const mundo=new T.Vector3();
  refletir();
  return {
    raiz,item,botao,
    sincronizar(on){const novo=!!on;if(novo!==instalado){instalado=novo;refletir();}},
    configurar(st={}){const anterior=ligado;if('ligado' in st)ligado=!!st.ligado;if('fluxo' in st){fluxo=!!st.fluxo;if(!fluxo)fx.visible=false;}if(ligado!==anterior)refletir();},
    alternar(){if(!instalado)return false;ligado=!ligado;refletir();return true;},
    tick:animar,
  };
}
