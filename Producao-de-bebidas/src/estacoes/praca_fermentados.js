import * as THREE from '../../vendor/three.module.js';
import { cilindro, esfera, grupo, torno } from '../render/kit.js';
import { criarVisitantesPraca } from './visitantes_praca.js';
import { criarMostruarioPraca } from './praca_produtos_3d.js';

const centro = 25.4;
const carvalho = 0x8d6446, escuro = 0x4b3829, ferro = 0x273d35;
const marmore = 0xe4d5b5, telha = 0x9a5d45, salvia = 0x526c52;
export function montarPracaFermentados(pai,{s,add,bloco,placa,podeVenderPraca,aoVenderPraca,jogadorPraca}) {
  const praca = add(pai,grupo('Praça de alimentação'),centro,0,0);
  const colisoes = [], principais = [], expansao1 = [], expansao2 = [], assentos = [], detalhesMesas = [];
  const grupos = [praca,
    add(praca,grupo('Praça ampliada · Terraço'),0,0,0),
    add(praca,grupo('Praça ampliada · Pérgola'),0,0,0)];
  const floreiras = add(praca,grupo('Decoração da praça · Floreiras'),0,0,0);
  const cordao = add(praca,grupo('Decoração da praça · Cordão de luzes'),0,0,0);
  const quiosque = add(praca,grupo('Decoração da praça · Quiosque'),0,0,0);
  const bloqueiosQuiosque = [], bloqueiosFloreiras = [];
  const materialGlobo = new THREE.MeshBasicMaterial({color:0xffce88,toneMapped:false});
  const globoExterno = new THREE.MeshStandardMaterial({
    color:0xffdfa8, transparent:true, opacity:.32, depthWrite:false, roughness:.22, metalness:.04,
  });
  const bronzeInst = new THREE.MeshStandardMaterial({color:0xa57644,roughness:.53,metalness:.42});
  const folhaInst = new THREE.MeshStandardMaterial({color:0xffffff,roughness:.82});
  const faixaMarfim=0xf4e7c8, bronze=0xa77646, turquesa=0x437369;
  const materialVidro = new THREE.MeshStandardMaterial({
    color:0xdeead9,transparent:true,opacity:.12,depthWrite:false,roughness:.19,metalness:.04,side:THREE.DoubleSide,
  });

  function peca(g,w,h,d,x,y,z,mat,cor,sombra = false) {
    const m = bloco(g,w,h,d,x,y,z,mat,cor);
    m.castShadow = sombra;
    return m;
  }
  function instancias(g,geometria,material,poses){
    const m=new THREE.InstancedMesh(geometria,material,poses.length), dummy=new THREE.Object3D();
    for(const [i,[pos,escala,rot,cor]] of poses.entries()){
      dummy.position.set(...pos);dummy.rotation.set(...(rot??[0,0,0]));dummy.scale.set(...(escala??[1,1,1]));
      dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);
      if(cor!=null)m.setColorAt(i,new THREE.Color(cor));
    }
    m.computeBoundingSphere();m.castShadow=false;m.receiveShadow=true;g.add(m);return m;
  }
  function friso(g,a,b,largura,cor){
    const v=new THREE.Vector3(...a),w=new THREE.Vector3(...b),passo=w.clone().sub(v),meio=v.lerp(w,.5);
    const obj=peca(g,largura,passo.length(),largura,meio.x,meio.y,meio.z,'madeiraClara',cor);
    obj.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),passo.normalize());
    return obj;
  }
  function obstaculo(lista,x,z,w,d) {
    lista.push([centro+x-w/2,centro+x+w/2,z-d/2,z+d/2]);
  }
  function piso(g,ini,fim,cor) {
    const c = (ini+fim)/2, d = fim-ini;
    peca(g,7.32,.125,d,0,-.052,c,'pedraVinicola',cor);
    for (const x of [-3.56,3.56]) {
      peca(g,.125,.045,d,x,.009,c,'pintura',telha);
      peca(g,.035,.007,d,x-Math.sign(x)*.15,.016,c,'pintura',carvalho);
    }
    // Ladrilhos embutidos no piso, agrupados para não custar por ladrilho.
    for (const x of [-.89,.89]) peca(g,.026,.007,d,x,.017,c,'pintura',0xbda57b);
    const desenhos=[];
    for(const x of [-1.04,1.04]) for(let z=ini+.21;z<fim-.15;z+=.35){
      desenhos.push([[x,.015,z],[.124,.011,.124],[0,Math.PI/4,0],desenhos.length%3===0?0x7b8677:0x9e5e4c]);
    }
    instancias(g,new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.75}),desenhos);
  }
  function cobertura(g,ini,fim,lista,cor,tecido = false) {
    const d = fim-ini, c = (ini+fim)/2;
    for (const x of [-3.23,3.23]) {
      peca(g,.14,.23,d+.13,x,3.13,c,'madeira',escuro,true);
      for (const z of [ini+.22,fim-.22]) {
        peca(g,.34,.20,.34,x,.105,z,'pedraVinicola',0x83877a,true);
        peca(g,.16,3.02,.16,x,1.61,z,'madeiraClara',carvalho,true);
        peca(g,.26,.064,.26,x,2.92,z,'madeira',escuro);
        friso(g,[x,2.55,z],[x,3.11,z+(z<c ? .48 : -.48)],.070,carvalho);
        friso(g,[x,2.55,z],[x-Math.sign(x)*.46,3.11,z],.065,carvalho);
        obstaculo(lista,x,z,.36,.36);
      }
    }
    for (const z of [ini+.21,fim-.21]) peca(g,6.72,.24,.15,0,3.13,z,'madeira',escuro,true);
    const ripas = Math.max(5,Math.round(d/.45));
    for (let i=1;i<ripas;i++) {
      const z = ini+i*d/ripas;
      peca(g,6.87,.075,.095,0,3.29,z,'madeiraClara',carvalho,i%2===0).userData.neveSuperficie='telhado';
      if (tecido && i%2===1) peca(g,6.76,.024,d/ripas*.80,0,3.27,z+d/ripas*.49,'tecido',cor).userData.neveSuperficie='telhado';
    }
  }
  function banco(g,x,z,largura=.88) {
    for (const a of [-1,1]) peca(g,.072,.38,.29,x+a*largura*.38,.205,z,'inoxEscuro',ferro);
    peca(g,largura,.06,.33,x,.415,z,'madeiraClara',carvalho,true);
    peca(g,largura*.91,.018,.269,x,.448,z,'tecido',z>3.3?salvia:telha);
    peca(g,largura*.88,.045,.055,x,.133,z,'inoxEscuro',ferro);
  }
  let numeroMesa=0;
  function mesa(paiMesa,x,z,lista,redonda = false,nivel = 0) {
    const numero=++numeroMesa;
    const id='Mesa '+numero;
    const g=add(paiMesa,grupo(id),0,0,0);
    g.userData.mesaPraca={id,numero,x,z,nivel};
    const r = redonda ? .51 : .59;
    if (redonda) {
      add(g,torno([[0,0],[r-.025,0],[r,.02],[r,.049],[r-.020,.069],[0,.069]],'madeiraClara',carvalho,20),x,.712,z);
      add(g,cilindro(.469,.469,.008,'pedraVinicola',0xc0ac86,20),x,.782,z).castShadow=false;
      add(g,torno([[0,0],[.25,0],[.257,.025],[.141,.052],[.07,.111],[.050,.141],[.047,.632],[.069,.673],[0,.673]],'inoxEscuro',ferro,12),x,.035,z);
      add(g,cilindro(.054,.054,.031,'latao',bronze,12),x,.583,z).castShadow=false;
      for (const a of [-1,1]) {
        add(g,torno([[0,0],[.161,0],[.192,.024],[.196,.040],[.169,.071],[0,.071]],'tecido',salvia,14),x,.372,z+a*.73);
        add(g,torno([[0,0],[.123,0],[.13,.026],[.068,.057],[.041,.137],[.035,.365],[0,.365]],'inoxEscuro',ferro,10),x,.018,z+a*.73);
      }
    } else {
      peca(g,1.15,.061,.85,x,.74,z,'madeiraClara',carvalho,true);
      for (const a of [-1,1]) for (const b of [-1,1])
        peca(g,.068,.70,.068,x+a*.48,.36,z+b*.34,'inoxEscuro',ferro);
      for (const a of [-1,1]) banco(g,x,z+a*.69,1.03);
    }
    const superficie=redonda ? .788 : .772;
    if(!redonda){
      peca(g,.37,.009,.727,x,superficie+.002,z,'tecido',nivel===2?turquesa:telha);
      for(const dx of [-.143,.143]) peca(g,.017,.006,.692,x+dx,superficie+.008,z,'tecido',faixaMarfim);
    }
    const detalhe=add(g,grupo('Detalhes da mesa '+numero),0,0,0);
    detalhesMesas.push({g:detalhe,x,z});
    const marcador=placa(g,.142,.087,x-Math.sign(x)*.27,superficie+.013,z,String(numero).padStart(2,'0'));
    marcador.rotation.x=-Math.PI/2;
    const pratoPerfil=[[0,0],[.065,0],[.092,.007],[.099,.020],[.095,.023],[.066,.012],[0,.012]];
    for(const lado of [-1,1]){
      const bz=z+lado*(redonda ? .281 : .289), bx=x+lado*.136;
      add(detalhe,torno(pratoPerfil,'ceramica',faixaMarfim,14),bx,superficie,bz).castShadow=false;
      peca(detalhe,.065,.008,.082,bx+.130*lado,superficie+.007,bz,'tecido',nivel===2?turquesa:salvia).rotation.y=lado*.24;
    }
    const jarra=add(detalhe,torno([[0,0],[.041,0],[.060,.028],[.047,.077],[.028,.105],[.035,.119],[.026,.124],[.023,.088],[0,.088]],
      'ceramica',nivel===2?turquesa:telha,12),x,superficie,z);
    jarra.castShadow=false;
    const verduras=[];
    for(let i=0;i<5;i++){
      const a=i*2.399,y=superficie+.141+(i%2)*.034;
      friso(detalhe,[x,superficie+.107,z],[x+Math.sin(a)*.067,y,z+Math.cos(a)*.069],.006,0x7e9973);
      verduras.push([[x+Math.sin(a)*.062,y,z+Math.cos(a)*.067],[.036,.013,.062],[0,a,.42],i%2?0x758764:0x4c704f]);
    }
    instancias(detalhe,new THREE.SphereGeometry(1,7,5),folhaInst,verduras);
    obstaculo(lista,x,z,r*2,1.82);
    for(const lado of [-1,1]){
      const bancoZ=z+lado*(redonda ? .73 : .69);
      assentos.push({idMesa:id,nivel,lugar:[x,bancoZ],aproximar:[x-Math.sign(x)*(r+.31),bancoZ],
        mesa:[x,z],altura:redonda?.443:.457});
    }
  }

  // Plaza aberta: a rota central de pedestres e a saída ao pátio ficam sempre livres.
  piso(praca,1,8,0xcab896);
  cobertura(praca,1,8,principais,marmore,true);
  peca(praca,3.61,.43,.095,0,2.858,7.825,'madeira',escuro);
  for (const x of [-1.52,1.52]){
    peca(praca,.051,.37,.054,x,3.067,7.83,'inoxEscuro',ferro);
    add(praca,cilindro(.064,.064,.012,'latao',bronze,8),x,2.86,7.88).rotation.x=Math.PI/2;
  }
  placa(praca,3.42,.365,0,2.865,7.881,'PRAÇA DE ALIMENTAÇÃO','FERMENTADOS E PRODUTOS DA CASA');
  peca(praca,1.83,.087,.82,0,-.045,8.35,'pedraVinicola',0xb7ab91);
  // Cinco mesas reais, sempre nas laterais, deixando fluxo entre a entrada, o balcão e a expansão.
  mesa(praca,-1.76,2.42,principais,true);
  mesa(praca,-1.89,4.57,principais);
  mesa(praca,-1.83,6.81,principais,true);
  mesa(praca,2.05,4.93,principais);
  mesa(praca,2.02,7.03,principais,true);

  piso(grupos[1],-2.52,1,0xd3bb98);
  cobertura(grupos[1],-2.52,1,expansao1,0xdabf94,true);
  mesa(grupos[1],-2.05,-.78,expansao1,true,1);
  mesa(grupos[1],2.05,-.78,expansao1,true,1);
  placa(grupos[1],1.66,.28,0,2.825,.89,'TERRAÇO','MESAS EXTRAS');

  piso(grupos[2],-6.04,-2.52,0xc6b4a0);
  cobertura(grupos[2],-6.04,-2.52,expansao2,0xdbab81,true);
  mesa(grupos[2],-2.04,-4.28,expansao2,false,2);
  mesa(grupos[2],2.03,-4.28,expansao2,false,2);
  placa(grupos[2],1.72,.28,0,2.825,-2.64,'PÉRGOLA','MAIS LUGARES À MESA');

  // Balcão de cerâmica e bronze, com duas prateleiras reais atrás de uma vitrine inclinada.
  const balcao=add(praca,grupo('Balcão dos fermentados'),2.36,0,2.50);
  balcao.rotation.y=-Math.PI/2;
  peca(balcao,2.44,.83,.73,0,.463,0,'madeiraClara',carvalho,true);
  peca(balcao,2.52,.076,.83,0,.914,0,'pedraVinicola',marmore,true);
  peca(balcao,2.46,.116,.074,0,.108,.379,'inoxEscuro',ferro);
  const marcenaria=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.69});
  instancias(balcao,new THREE.BoxGeometry(1,1,1),marcenaria,Array.from({length:21},(_,n)=>
    [[(n-10)*.112,.443,.380],[.071,.622,.033],null,n%3?0xa7734e:0x6e4936]));
  for(const y of [.148,.766]){
    peca(balcao,2.42,.022,.045,0,y,.402,'latao',bronze);
    for(const x of [-1.111,1.111])peca(balcao,.046,.037,.024,x,y,.434,'latao',0xd8b47a);
  }
  peca(balcao,2.25,.034,.521,0,1.529,-.010,'madeira',escuro);
  peca(balcao,2.19,.027,.465,0,1.202,-.078,'pedraVinicola',0xeadebe);
  peca(balcao,2.25,.032,.037,0,1.209,.154,'latao',0xcaa26c);
  peca(balcao,2.20,.541,.022,0,1.229,-.328,'madeiraClara',0xb38b63);
  const vidroVitrine=new THREE.Mesh(new THREE.PlaneGeometry(2.19,Math.hypot(.567,.115)),materialVidro);
  add(balcao,vidroVitrine,0,1.236,.270);vidroVitrine.rotation.x=-Math.atan(.115/.567);
  for(const y of [.957,1.516]){
    peca(balcao,2.25,.026,.036,0,y,y>1.1?.214:.325,'latao',0xcaa26c);
  }
  for(const x of [-1.108,1.108]){
    friso(balcao,[x,.943,.330],[x,1.529,.211],.024,bronze);
    peca(balcao,.030,.561,.030,x,1.241,-.328,'latao',bronze);
    const lateral=new THREE.Shape();
    lateral.moveTo(-.326,.951);lateral.lineTo(.327,.951);lateral.lineTo(.212,1.520);lateral.lineTo(-.326,1.520);lateral.closePath();
    const g=new THREE.ShapeGeometry(lateral);g.rotateY(-Math.PI/2);
    add(balcao,new THREE.Mesh(g,materialVidro),x,0,0);
  }
  const luzVitrine=new THREE.MeshBasicMaterial({color:0xffdfaa,toneMapped:false});
  for(const y of [1.184,1.505])add(balcao,new THREE.Mesh(new THREE.BoxGeometry(2.104,.008,.012),luzVitrine),0,y,.126);
  placa(balcao,1.63,.275,0,1.72,.207,'BALCÃO DOS FERMENTADOS','PADARIA • LATICÍNIOS • CONSERVAS');
  placa(balcao,.67,.124,-.72,.693,.423,'PADARIA');
  placa(balcao,.67,.124,0,.693,.423,'LATICÍNIOS');
  placa(balcao,.67,.124,.72,.693,.423,'CONSERVAS');
  obstaculo(principais,2.36,2.50,.84,2.53);
  const terminal=add(praca,grupo('Terminal de pagamento'),2.04,1.545,2.49);
  terminal.rotation.y=-Math.PI/2;
  peca(terminal,.194,.042,.129,0,.021,0,'inoxEscuro',ferro);
  const telaCaixa=peca(terminal,.135,.015,.078,0,.042,-.008,'pintura',0x8cad9e);
  telaCaixa.rotation.x=.12;
  for(const x of [-.044,-.014,.016,.046])
    peca(terminal,.018,.008,.014,x,.045,.041,'pintura',x>.018?0xe6ce89:0x58675c);

  const amostras=new Map(),mostruario=criarMostruarioPraca();
  const trayRows=[], arosBandejas=[];
  function expor(pai,id,x,y,z,{largura=.217,depth=.29,duplo=true,giro=0}={}){
    const grupoItens=add(pai,grupo(id),x,y,z);
    grupoItens.rotation.y=giro;
    const itens=[];
    for(let n=0;n<(duplo?2:1);n++){
      const item=mostruario.produto(id);
      add(grupoItens,item,n===0?0:.040,0,n===0?.025:-.118);
      item.rotation.y=n===0?-.075:.17;
      if(n>0&&['pao','pao_integral'].includes(id)){
        const ficha=item.getObjectByName('rotulo');if(ficha)ficha.visible=false;
      }
      itens.push(item);
    }
    amostras.set(id,itens);
    if(pai===balcao){
      for(const lado of [-1,1])arosBandejas.push([[x+lado*(largura*.5-.008),y+.001,z-.061],[.014,.016,depth],null,0xbea984]);
      arosBandejas.push([[x,y+.001,z-.061-depth*.5+.009],[largura,.016,.015],null,0xbea984]);
    }
    return [[x,y-.007,z-.061],[largura,.014,depth],null,0x91765c];
  }
  for(const [fila,ids] of [
    [0,['pao','baguete','pao_integral','sanduiche_queijo','sanduiche_picles','picles','chucrute']],
    [1,['queijo','queijo_fresco','queijo_curado','iogurte','iogurte_morango','iogurte_amora','leite_fermentado','kefir']],
  ]){
    const dx=.263;
    for(const [n,id] of ids.entries()){
      trayRows.push(expor(balcao,id,(n-(ids.length-1)/2)*dx,fila?1.229:.966,fila?.065:.146,
        {largura:.246,depth:.325,duplo:!(id==='baguete'||id.startsWith('sanduiche_')||id.startsWith('queijo'))}));
    }
  }
  instancias(balcao,new THREE.BoxGeometry(1,1,1),marcenaria,trayRows);
  instancias(balcao,new THREE.BoxGeometry(1,1,1),marcenaria,arosBandejas);
  const bebidas=add(praca,grupo('Estante das bebidas da praça'),-2.79,0,1.75);
  bebidas.rotation.y=Math.PI/2;
  for(const y of [.13,.64,1.099]){
    peca(bebidas,1.22,.055,.383,0,y,0,'madeiraClara',carvalho,true);
    peca(bebidas,1.19,.017,.023,0,y+.035,.190,'latao',bronze);
  }
  for(const x of [-.59,.59]){
    peca(bebidas,.062,1.34,.383,x,.72,0,'madeira',escuro,true);
    peca(bebidas,.025,1.266,.030,x,.74,.190,'latao',bronze);
  }
  peca(bebidas,1.18,1.17,.035,0,.69,-.187,'pintura',ferro);
  const fitas=new THREE.MeshBasicMaterial({color:0xf3d9a5,toneMapped:false});
  for(const y of [.606,1.071])add(bebidas,new THREE.Mesh(new THREE.BoxGeometry(1.077,.008,.012),fitas),0,y,.127);
  placa(bebidas,1.13,.221,0,1.398,.174,'BEBIDAS DA CASA','LICORES & REFRIGERANTES');
  for(const [i,id] of ['licor_jabuticaba','licor_amora','licor_acerola','licor_jambu','refri_limao','refri_guarana'].entries()){
    const col=(i%2)*2-1;
    expor(bebidas,id,col*.294,i<2?.16:i<4?.669:1.13,.040,{largura:.197,depth:.24});
  }
  obstaculo(principais,-2.79,1.75,.45,1.25);

  const brotos=[];
  function floreira(x,z){
    const vaso = add(floreiras,torno([[0,0],[.216,0],[.216,.034],[.231,.050],[.278,.179],[.325,.421],
      [.349,.436],[.349,.472],[.302,.472],[.300,.432],[.272,.097],[0,.085]],'ceramica',telha,14),x,.026,z);
    vaso.castShadow=true;
    add(floreiras,cilindro(.306,.308,.022,'pintura',escuro,14),x,.480,z).castShadow=false;
    for(const [y,r] of [[.119,.239],[.445,.342]])add(floreiras,cilindro(r,r,.021,'pintura',0xc38c62,14),x,y,z).castShadow=false;
    for(let i=0;i<11;i++){
      const a=i*2.399,d=.069+(i%4)*.037,y=.566+(i%4)*.081;
      const px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d;
      brotos.push([[px,y,pz],[.065,.046,.161],[Math.sin(a)*.59,a,.38],i%3===0?0x6e8b58:0x46664c]);
      if(i%2===0){
        const flor=[0xe29a8b,0xd6af79,0xf1d9b1][i%3];
        for(let j=0;j<4;j++){
          const b=j*Math.PI*.5;
          brotos.push([[px+Math.cos(b)*.031,y+.066,pz+Math.sin(b)*.031],[.026,.018,.043],[.2,b,.22],flor]);
        }
        brotos.push([[px,y+.078,pz],[.027,.018,.028],null,0xf3c675]);
      }
    }
    obstaculo(bloqueiosFloreiras,x,z,.80,.69);
  }
  floreira(-3.11,7.11); floreira(3.11,7.11);
  instancias(floreiras,new THREE.SphereGeometry(1,7,5),folhaInst,brotos);

  const fios=new THREE.MeshBasicMaterial({color:0x263830});
  const luzes=[],globos=[],bocais=[];
  for (const z of [1.82,3.80,5.78,7.66]) {
    const pontos = Array.from({length:12},(_,i)=>{
      const f=i/11;
      return new THREE.Vector3(-3.18+6.36*f,2.93-.39*Math.sin(Math.PI*f),z);
    });
    const cabo = new THREE.CatmullRomCurve3(pontos);
    cordao.add(new THREE.Mesh(new THREE.TubeGeometry(cabo,13,.012,4,false),fios));
    for (const f of [.09,.23,.36,.50,.64,.77,.91]) {
      const p = cabo.getPoint(f);
      luzes.push([[p.x,p.y-.083,z],[.028,.047,.028]]);
      globos.push([[p.x,p.y-.082,z],[.052,.065,.052]]);
      bocais.push([[p.x,p.y-.024,z],[.047,.048,.047]]);
    }
  }
  instancias(cordao,new THREE.SphereGeometry(1,8,6),materialGlobo,luzes);
  instancias(cordao,new THREE.SphereGeometry(1,8,6),globoExterno,globos);
  instancias(cordao,new THREE.CylinderGeometry(.5,.42,1,9),bronzeInst,bocais);

  // Quiosque lateral, separado da fila principal e sem bloquear o núcleo da praça.
  const loja = add(quiosque,grupo('Quiosque da praça'),-3.15,0,5.64);
  loja.rotation.y=Math.PI/2;
  peca(loja,1.46,.90,.64,0,.46,0,'madeiraClara',carvalho,true);
  peca(loja,1.52,.069,.72,0,.921,0,'pedraVinicola',marmore);
  peca(loja,1.40,.19,.065,0,.621,.335,'pintura',salvia);
  peca(loja,1.43,.101,.050,0,.114,.339,'inoxEscuro',ferro);
  for (const x of [-.70,.70]){
    peca(loja,.063,1.34,.057,x,1.505,-.31,'madeira',escuro);
    friso(loja,[x,1.92,-.31],[x,2.152,.344],.045,escuro);
    peca(loja,.062,.05,.060,x,2.20,-.31,'madeiraClara',0xb99666);
  }
  const lona=[telha,marmore].map(color=>new THREE.MeshStandardMaterial({
    color,roughness:.86,side:THREE.DoubleSide,
  }));
  const perfilCanopia=[[-.402,2.261],[-.231,2.248],[-.03,2.202],[.165,2.123],[.402,2.066]];
  for (let i=0;i<7;i++) {
    const x0=(i-3.5)*.223,x1=x0+.223, c=i%2===0?telha:marmore;
    const pts=[], inds=[];
    for(const [j,[z,y]] of perfilCanopia.entries()){
      pts.push(x0,y,z,x1,y,z);
      if(j>0)inds.push(j*2-2,j*2,j*2-1,j*2-1,j*2,j*2+1);
    }
    const forma = new THREE.BufferGeometry();
    forma.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
    forma.setAttribute('uv',new THREE.Float32BufferAttribute(perfilCanopia.flatMap((_,j)=>[0,j/4,1,j/4]),2));
    forma.setIndex(inds);forma.computeVertexNormals();
    const toldo=new THREE.Mesh(forma,lona[i%2]);
    // A faixa curva cede nas bordas e desce numa pequena aba dobrada.
    loja.add(toldo); toldo.castShadow = i%2===0;
    const aba=add(loja,grupo('Aba do toldo'),(x0+x1)/2,2.048,.40);
    peca(aba,.221,.051,.027,0,0,0,'tecido',c);
    const meia = add(aba,esfera(.074,'tecido',c,9),0,-.018,.001);
    meia.scale.set(1.48,.43,.18);meia.castShadow=false;
  }
  placa(loja,1.24,.215,0,1.950,.431,'QUIOSQUE','ATENDIMENTO EXTRA');
  obstaculo(bloqueiosQuiosque,-3.15,5.64,.83,1.55);

  const serviçoQuiosque=add(loja,grupo('Sugestões servidas no quiosque'),0,.959,.005);
  const peçasServiço=new Map();
  const escolhasQuiosque=[
    ['sanduiche_queijo','sanduiche_picles','pao_integral','baguete','pao'],
    ['queijo_fresco','queijo_curado','queijo','picles','chucrute'],
    ['iogurte_morango','iogurte_amora','iogurte','kefir','leite_fermentado','refri_limao','refri_guarana',
      'licor_jabuticaba','licor_amora','licor_acerola','licor_jambu'],
  ];
  for(const x of [-.41,0,.41]){
    peca(serviçoQuiosque,.265,.005,.270,x,.0025,0,'tecido',0xccc0a0,false);
  }
  let serviçoAnterior='';
  function destacarServiço(prateleira,ativo){
    serviçoQuiosque.visible=ativo;
    if(!ativo)return;
    const ids=escolhasQuiosque.map(grupo=>grupo.find(id=>Number(prateleira?.[id])>0));
    const chave=ids.join(':');if(chave===serviçoAnterior)return;serviçoAnterior=chave;
    for(const obj of peçasServiço.values())obj.visible=false;
    for(const [i,id] of ids.entries()){
      if(!id)continue;
      let obj=peçasServiço.get(id);
      if(!obj) {
        obj=mostruario.produto(id,{servir:true});
        add(serviçoQuiosque,obj,0,.005,0);
        peçasServiço.set(id,obj);
      }
      obj.position.x=(i-1)*.41;obj.rotation.y=(i-1)*.10;obj.visible=true;
    }
  }

  // Lanternas de baixo custo. Instâncias emissivas sem sombra e sem luzes extras por pixel.
  function lanternas(g,listaZ) {
    const ferragens=[],vidros=[],nucleos=[];
    for(const z of listaZ)for(const x of [-1.86,1.86]) {
      ferragens.push([[x,2.969,z],[.018,.41,.018]],[[x,2.738,z],[.19,.018,.19]],[[x,2.533,z],[.16,.018,.16]]);
      for(const dx of [-.071,.071])for(const dz of [-.071,.071])
        ferragens.push([[x+dx,2.633,z+dz],[.013,.196,.013]]);
      vidros.push([[x,2.64,z],[.147,.183,.147]]);
      nucleos.push([[x,2.64,z],[.052,.081,.052]]);
    }
    const cubo=new THREE.BoxGeometry(1,1,1);
    const ferragem=new THREE.MeshStandardMaterial({color:0x533b29,roughness:.62,metalness:.35});
    instancias(g,cubo,ferragem,ferragens);
    instancias(g,cubo,globoExterno,vidros);
    instancias(g,new THREE.SphereGeometry(1,8,6),materialGlobo,nucleos);
  }
  lanternas(praca,[2.55,5.32,7.32]);
  lanternas(grupos[1],[-.80]);
  lanternas(grupos[2],[-4.2]);

  const visitantes=criarVisitantesPraca(praca,{s,centro,colisoes,assentos,podeVender:podeVenderPraca,
    aoVender:produto=>{sincronizar();aoVenderPraca?.(produto);}});
  let arranjoAnterior = '';
  function sincronizar() {
    const f = s.fermentados;
    const estado = f?.praca ?? {};
    const dec = estado.decoracoes ?? {};
    const nivel = Math.max(0,Math.min(2,Math.trunc(estado.nivel)||0));
    const chave = [nivel,Boolean(dec.floreiras),Boolean(dec.cordao_luzes),Boolean(dec.quiosque)].join(':');
    if (chave !== arranjoAnterior) {
      arranjoAnterior = chave;
      grupos[1].visible = nivel>=1;
      grupos[2].visible = nivel>=2;
      floreiras.visible = Boolean(dec.floreiras);
      cordao.visible = Boolean(dec.cordao_luzes);
      quiosque.visible = Boolean(dec.quiosque);
      colisoes.length = 0;
      colisoes.push(...principais);
      if (nivel>=1) colisoes.push(...expansao1);
      if (nivel>=2) colisoes.push(...expansao2);
      if (dec.floreiras) colisoes.push(...bloqueiosFloreiras);
      if (dec.quiosque) colisoes.push(...bloqueiosQuiosque);
    }
    for (const [id,itens] of amostras) {
      const qtd = Number(f?.vitrine?.[id])||0;
      for (const [i,item] of itens.entries()) item.visible=qtd>i;
    }
    destacarServiço(f?.vitrine,Boolean(dec.quiosque));
    visitantes.sincronizarEquipe();
  }

  sincronizar();
  return {
    raiz:praca,colisoes,assentos,sincronizar,
    tick(anim,campusVisivel=true) {
      if (!anim?.camera) return;
      const p=anim.camera.position;
      praca.visible=campusVisivel&&(p.x-centro)**2+(p.z-1)**2<36**2;
      if(praca.visible)for(const m of detalhesMesas)m.g.visible=(p.x-centro-m.x)**2+(p.z-m.z)**2<15**2;
      visitantes.tick({...anim,jogador:jogadorPraca?.()},praca.visible);
    },
    dispose() {
      visitantes.dispose();
      const geo=new Set(), mat=new Set();
      praca.traverse(o=>{
        if(o.isInstancedMesh) o.dispose();
        if(o.geometry) geo.add(o.geometry);
        if(o.material && !o.userData.matKey) mat.add(o.material);
      });
      geo.forEach(g=>g.dispose());
      mat.forEach(m=>{m.map?.dispose();m.dispose();});
      praca.removeFromParent();
    },
  };
}
