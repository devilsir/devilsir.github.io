import * as T from '../../vendor/three.module.js';
import { etiquetaCurva, geometriaEtiquetaCurva } from './etiqueta3d.js';

// Original low-poly props informed by the cited machine photos. Motion and
// visible labels are illustrations only, not a production or safety protocol.
export const MAQUINAS_OFICINA_CONSERVAS=[
  {id:'lavadora-vegetais',nome:'Lavadora de vegetais com cesto',area:'conservas',
    controle:'Mostrar a cuba e o cesto',
    descricao:'Cuba de lavagem com vegetais inteiros, circuito de retorno visível e cesto que sobe para a inspeção. A bandeja ao lado distingue o preparo dos pedaços da lavagem.',
    referencia:['Sormac · lavadora espiral SW-50','https://sormac.com/en-int/machines/spiral-washer-sw50']},
  {id:'envase-conservas',nome:'Envasadora de conservas em potes',area:'conservas',
    controle:'Ver cabeçote, esteira e potes',
    descricao:'Esteira de frascos, tolva com pedaços de vegetais e cabeçote móvel. Os potes param sob o bico na demonstração.',
    referencia:['Bajaj Processpack · Pickle/Paste Filler, p. 7','https://www.bajajmachines.com/wp-content/uploads/2024/02/Semi-Automatic-Packaging-brochure-100MD-April-2022.pdf#page=7']},
  {id:'macerador-licores',nome:'Macerador de frutas para licores',area:'licores',
    controle:'Abrir a tampa de inspeção',
    descricao:'Tanque de inox para ilustrar a infusão de frutas. A tampa articulada revela frutas e líquido no interior, sem reproduzir um processo real.',
    referencia:['Artinox · tanques de maceração','https://artinox.md/en/industries/winemaking/maceration-tanks']},
  {id:'filtro-licores',nome:'Filtro de placas para licores',area:'licores',
    controle:'Ver abertura e fecho das placas',
    descricao:'Filtro de placas em trilhos, manivela e bandeja coletora. Os visores em linha deixam ver a diferença de aspecto entre duas amostras ilustrativas.',
    referencia:['Padovan · filtro de placas Master','https://www.padovan.com/en/prodotto/master-filtro-a-piastre-per-vino/']},
  {id:'envase-licores',nome:'Envasadora de bancada para licores',area:'licores',
    controle:'Mover o bico e encher a garrafa',
    descricao:'Máquina compacta de enchimento, com bico em braço articulado, recipiente de recuperação e garrafas em vidro. A amostra colorida sobe na garrafa durante a animação.',
    referencia:['Tenco · Enolmatic','https://www.tenco.it/en/macchina/enolmatic_/']},
];
const C={inox:0xb5c4c7,claro:0xdce5e3,escuro:0x40575d,carvao:0x263a3d,
  cobre:0xc59c60,verde:0x467563,agua:0x66b9bb,amostra:0x8b305b,fruta:0x563566,
  revest:0x707b77,nylon:0x93a18d,lima:0x9cb65a,cenoura:0xcf7433,led:0x65ba88};
const boxGeo=new T.BoxGeometry(1,1,1);
const cylinder=new T.CylinderGeometry(1,1,1,20);
const openCyl=new T.CylinderGeometry(1,1,1,26,1,true);
const bead=new T.IcosahedronGeometry(1,0);
const torus=new T.TorusGeometry(1,.067,7,28);
const sphere=new T.SphereGeometry(1,12,9);
const halfDome=new T.SphereGeometry(1,28,10,0,Math.PI*2,0,Math.PI*.5);
const mod=(x,m)=>((x%m)+m)%m;
const sm=(x,a,b)=>T.MathUtils.smoothstep(x,a,b);

export function criarMaquinaConservas(id){
  const item=MAQUINAS_OFICINA_CONSERVAS.find(o=>o.id===id);
  if(!item)throw new RangeError('Máquina da oficina desconhecida: '+id);
  const g=new T.Group();g.name=item.nome;g.userData.maquinaOficina=id;
  const materiais=new Map();
  const mat=(cor,kind='metal')=>{
    const k=cor+kind;
    if(!materiais.has(k))materiais.set(k,new T.MeshStandardMaterial({
      color:cor,metalness:kind==='metal'?.38:.03,roughness:kind==='metal'?.39:kind==='vidro'?.17:kind==='liquido'?.24:.67,
      transparent:['vidro','liquido'].includes(kind),opacity:kind==='vidro'?.28:kind==='liquido'?.66:1,
      depthWrite:!['vidro','liquido'].includes(kind),side:kind==='vidro'||kind==='parede'?T.DoubleSide:T.FrontSide,
    }));
    return materiais.get(k);
  };
  function add(p,n,geo,x,y,z,sx,sy,sz,m){
    const o=new T.Mesh(geo,m);o.name=n;o.position.set(x,y,z);o.scale.set(sx,sy,sz);p.add(o);return o;
  }
  function grupo(p,n,x=0,y=0,z=0){const o=new T.Group();o.name=n;o.position.set(x,y,z);p.add(o);return o;}
  const cx=(p,n,x,y,z,w,h,d,c,kind)=>add(p,n,boxGeo,x,y,z,w,h,d,mat(c,kind));
  const cil=(p,n,x,y,z,r,h,c,kind,geo=cylinder)=>add(p,n,geo,x,y,z,r,h,r,mat(c,kind));
  const eixo=(p,n,x,y,z,r,h,c,axis='x',kind='metal',geo=cylinder)=>{
    const o=cil(p,n,x,y,z,r,h,c,kind,geo);o.rotation[axis==='x'?'z':'x']=Math.PI/2;return o;
  };
  const aro=(p,n,x,y,z,r,c,axis='y')=>{
    const o=add(p,n,torus,x,y,z,r,r,r,mat(c));
    if(axis==='y')o.rotation.x=Math.PI/2;
    if(axis==='x')o.rotation.y=Math.PI/2;
    return o;
  };
  const tubo=(p,n,points,r,c=C.inox)=>{
    const curva=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)),false,'centripetal');
    return add(p,n,new T.TubeGeometry(curva,Math.min(28,points.length*5),r,7,false),0,0,0,1,1,1,mat(c));
  };
  function cubeta(p,w,d,x,y,z,wall=.038,cor=C.inox){
    cx(p,'Fundo contínuo da bandeja',x,y+.011,z,w,.022,d,cor);
    for(const lado of [-1,1]){
      cx(p,'Lábio horizontal da bandeja',x+lado*(w/2-.009),y+wall/2,z,.018,wall,d,cor);
      cx(p,'Lábio horizontal da bandeja',x,y+wall/2,z+lado*(d/2-.009),w-.030,wall,.018,cor);
    }
  }
  function estrutura(w,d,h){
    for(const x of [-w*.42,w*.42])for(const z of [-d*.39,d*.39]){
      cil(g,'Pé nivelador no piso',x,.016,z,.045,.032,C.carvao,'borracha');
      cx(g,'Montante inox da máquina',x,(h+.026)*.5,z,.055,h-.026,.055,C.inox);
    }
    for(const z of [-d*.39,d*.39]){
      cx(g,'Travessa horizontal de reforço',0,h*.31,z,w*.89,.047,.047,C.inox);
      cx(g,'Longarina sob a máquina',0,h-.021,z,w*.95,.052,.055,C.escuro);
    }
  }
  function painel(x,y,z,rotulo,w=.247){
    const o=grupo(g,'Comandos simulados de '+rotulo,x,y,z);
    cx(o,'Gabinete inclinado em inox',0,0,0,w,.149,.104,C.escuro);
    cx(o,'Bisel do visor',0,.021,.054,w*.83,.069,.013,C.inox);
    const cv=globalThis.document?.createElement?.('canvas'),ctx=cv?.getContext?.('2d');
    if(cv){cv.width=384;cv.height=132;}
    const tex=ctx?new T.CanvasTexture(cv):null;
    if(tex)tex.colorSpace=T.SRGBColorSpace;
    const t=add(o,'Tela vinculada ao estado da máquina',new T.PlaneGeometry(w*.79,.058),
      0,.021,.062,1,1,1,new T.MeshBasicMaterial({color:tex?0xffffff:0x133731,map:tex}));
    const led=new T.MeshStandardMaterial({color:C.led,emissive:C.led,emissiveIntensity:.10,roughness:.44});
    for(const [j,xp] of [-.23,0,.23].entries()){
      eixo(o,'Tecla presa ao painel',xp*w,-.042,.055,.011,.008,j===2?C.cobre:C.claro,'z');
    }
    add(o,'Piloto de estado no painel',sphere,.42*w,-.040,.056,.010,.010,.010,led);
    let prev='';
    return (v,a,tick,fx)=>{
      const texto=a?'EM DEMONSTRAÇÃO':v>.24?'INSPEÇÃO':'EM ESPERA';
      t.userData.estado=texto;led.emissiveIntensity=a?(fx?.63+.22*Math.sin(tick*3.7):.63):.08;
      if(!ctx||prev===texto)return;
      prev=texto;ctx.fillStyle='#152d30';ctx.fillRect(0,0,384,132);
      ctx.fillStyle='#82cec0';ctx.font='bold 25px sans-serif';ctx.fillText(rotulo,16,39,350);
      ctx.strokeStyle='#538882';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(16,60);ctx.lineTo(368,60);ctx.stroke();
      ctx.fillStyle=a?'#e3f8ca':'#ebf4f2';ctx.font='bold 22px sans-serif';ctx.fillText(texto,16,99,350);
      tex.needsUpdate=true;
    };
  }
  function hog(p,n,x,y,z,c,sl=.049,corpo=1){
    const gg=grupo(p,n,x,y,z);
    gg.rotation.z=Math.PI/2;
    add(gg,'Casca do vegetal inteiro',sphere,0,0,0,sl*.45,sl*corpo,sl*.43,mat(c,'alimento'));
    for(let j=0;j<4;j++){
      const a=j*Math.PI/2;
      add(gg,'Detalhe baixo da casca',sphere,Math.cos(a)*sl*.44,sl*.13,Math.sin(a)*sl*.42,
        sl*.08,sl*.13,sl*.08,mat(C.lima,'alimento'));
    }
    return gg;
  }
  let animar,painelEstado;
  if(id==='lavadora-vegetais'){
    estrutura(1.38,.76,.477);
    const x=-.129,w=.932,d=.525,base=.486,borda=.734;
    cx(g,'Fundo da cuba oca',x,base+.025,0,w,.050,d,C.inox);
    for(const lado of [-1,1]){
      cx(g,'Parede da cuba com canto dobrado',x+lado*(w/2-.012),.627,0,.024,.224,d,C.inox);
      cx(g,'Frente e traseira do reservatório',x,.626,lado*(d/2-.013),w-.035,.228,.026,C.inox);
      cx(g,'Aba de inox sobre parede',x,borda,lado*(d/2-.013),w,.027,.062,C.claro);
    }
    cx(g,'Superfície do líquido dentro da cuba',x,.654,0,w-.064,.010,d-.064,C.agua,'liquido').renderOrder=2;
    const zRegistro=-.234;
    for(const xx of [-.490,.231]){
      cx(g,'Abraçadeira no aro da cuba',xx,.749,zRegistro,.063,.030,.057,C.escuro);
      cil(g,'Montante do enxágue sobre a cuba',xx,.788,zRegistro,.014,.081,C.inox);
    }
    eixo(g,'Barra de enxágue apoiada nos montantes',-.130,.827,zRegistro,.018,.752,C.inox);
    const filetes=[];
    for(let i=0;i<6;i++){
      const xx=-.433+i*.117,n=grupo(g,'Bocal inclinado preso à barra de enxágue',xx,.808,zRegistro+.003);
      n.rotation.x=-.58;
      cil(n,'Espiga do bocal',0,0,0,.013,.038,C.escuro);
      cil(n,'Borda do bocal em inox',0,-.017,0,.019,.014,C.claro);
      const linha=cil(n,'Filete que termina na cuba',0,-.107,0,.007,.152,0xa6ddd5,'vidro');
      linha.renderOrder=4;linha.visible=false;filetes.push(linha);
    }
    const ondas=[];
    for(let i=0;i<4;i++){
      const ob=add(g,'Onda curta dentro da cuba',new T.TorusGeometry(1,.045,5,21),
        -.413+i*.173,.663,-.122,.052,.032,.052,mat(0xb9eae1,'vidro'));
      ob.rotation.x=-Math.PI/2;ob.renderOrder=4;ob.visible=false;ondas.push(ob);
    }
    tubo(g,'Retorno preso ao corpo da lavadora',[[-.485,.556,-.25],[-.485,.489,-.322],[-.485,.354,-.322],
      [-.235,.321,-.321],[-.112,.321,-.35],[-.082,.401,-.347]],.029);
    eixo(g,'Cabeça da bomba de retorno',-.204,.314,-.325,.064,.151,C.escuro);
    for(let i=0;i<6;i++)eixo(g,'Friso do motor',-.262+i*.019,.314,-.325,.069,.006,C.inox);
    const cubo=grupo(g,'Cesto interno de inspeção',x,.576,0);
    cubeta(cubo,w-.103,d-.110,0,.018,0,.071,C.escuro);
    for(let i=0;i<13;i++)cx(cubo,'Barra do cesto encaixado',-.364+i*.060,.066,0,.012,.011,d-.126,C.claro);
    for(const xs of [-.328,.328]){
      tubo(cubo,'Pega do cesto encaixada no aro',[[xs,.050,-.171],[xs,.100,-.171],[xs,.106,0],[xs,.100,.171],[xs,.050,.171]],.012,C.cobre);
    }
    const vegetais=[];
    for(let i=0;i<7;i++){
      const xxx=-.320+(i%4)*.198,zz=i<4?-.093:.098;
      const o=hog(cubo,'Vegetal inteiro de exemplo',xxx,.103,zz,i%3===2?C.cenoura:C.verde,.053,1.02);
      o.rotation.y=i*.82;vegetais.push([o,xxx,zz,o.rotation.y]);
    }
    const lado=grupo(g,'Bandeja separada para vegetais já cortados',.470,.620,0);
    cx(lado,'Mesa de transição presa à lavadora',0,.031,0,.355,.034,.47,C.escuro);
    cx(lado,'Prancha de preparo em polímero',0,.058,0,.321,.027,.40,C.claro,'fosco');
    cubeta(lado,.261,.322,0,.074,0,.033,C.nylon);
    for(let j=0;j<11;j++){
      const cor=j%3===0?C.cenoura:C.lima,xx=(j%4-1.5)*.048,yy=.114,z0=(Math.floor(j/4)-1)*.084;
      const p=cx(lado,'Pedaço cortado na bandeja seca',xx,yy,z0,.034,.034,.058,cor,'alimento');p.rotation.y=j*.33;
    }
    for(const xx of [.35,.576])cx(g,'Cantiléver da bandeja de preparo',xx,.519,.149,.049,.202,.046,C.escuro);
    cx(g,'Coluna do painel',.520,.777,-.268,.052,.465,.061,C.escuro);
    painelEstado=painel(.520,.998,-.204,'LAVAGEM',.230);
    const espuma=[];
    for(let i=0;i<8;i++){
      const p=add(g,'Bolha superficial',sphere,0,.662,0,.013,.009,.013,mat(0xc0eee3,'vidro'));p.visible=false;espuma.push(p);
    }
    animar=(v,a,t,fx)=>{
      cubo.position.y=.576+.131*v;
      cubo.rotation.x=.13*sm(v,.62,.99);
      for(const [i,[o,xx,zz,rr]] of vegetais.entries()){
        const molhado=a&&v<.46;
        o.position.x=xx+(molhado?.039*Math.sin(t*2.26+i):0);
        o.position.z=zz+(molhado?.033*Math.sin(t*1.67+i):0);
        o.position.y=.103+(molhado?.013*Math.sin(t*3.3+i*.5):0);
        o.rotation.y=rr+(molhado?.50*Math.sin(t*1.55+i):0);
        o.rotation.z=Math.PI/2+(molhado?.19*Math.sin(t*2.3+i):0);
      }
      for(const [i,jato] of filetes.entries()){
        jato.visible=fx&&a&&v<.22;
        if(jato.visible)jato.scale.x=jato.scale.z=.006+.002*Math.sin(t*6+i*.73);
      }
      for(const [i,onda] of ondas.entries()){
        const p=mod(t*.78+i*.24,1);
        onda.visible=fx&&a&&v<.24&&p<.79;
        if(onda.visible)onda.scale.set(.027+p*.046,.020+p*.033,.040);
      }
      for(const [i,p] of espuma.entries()){
        p.visible=fx&&a&&v<.5;
        if(p.visible){const k=mod(t*.62+i*.137,1);p.position.set(x+(k-.5)*.76,.659+.011*Math.sin(k*Math.PI),Math.sin(i*8.25)*.172);}
      }
    };
  }else if(id==='envase-conservas'){
    estrutura(1.394,.768,.654);
    const beltY=.657;
    cx(g,'Chassi da correia',0,beltY-.042,.085,1.318,.076,.404,C.inox);
    cx(g,'Correia central do transportador',0,beltY,.085,1.324,.022,.334,C.verde,'borracha');
    const frisos=[];
    for(let i=0;i<17;i++){
      const o=cx(g,'Friso baixo na correia',0,beltY+.012,.084,.011,.003,.315,C.escuro,'fosco');
      frisos.push(o);
    }
    for(const z of [-.079,.249]){
      cx(g,'Guia sustentando os potes',0,.726,z,1.285,.021,.016,C.claro);
      for(const x of [-.535,0,.535])cx(g,'Coluna curta da guia',x,.688,z,.017,.074,.017,C.inox);
    }
    for(const x of [-.652,.652])eixo(g,'Rolo de acionamento',x,.616,.085,.044,.376,C.escuro,'z');
    for(const x of [-.214,.214])cx(g,'Pórtico aparafusado atrás da esteira',x,.815,-.272,.071,1.071,.064,C.escuro);
    cx(g,'Travessa superior de apoio da tolva',0,1.278,-.244,.535,.057,.075,C.inox);
    const funil=new T.CylinderGeometry(.208,.064,.212,24,1,true);
    add(g,'Tolva aberta e oca dos vegetais',funil,0,1.248,.085,1,1,1,mat(C.inox,'parede'));
    aro(g,'Borda superior enrolada em inox',0,1.354,.085,.205,C.claro);
    cil(g,'Colo fechado da tolva',0,1.125,.085,.064,.041,C.escuro);
    cx(g,'Braço ancorado à tolva e ao pórtico',0,1.253,-.139,.10,.039,.229,C.inox);
    for(let i=0;i<12;i++){
      const angle=i*2.3999,r=.031+((i*17)%9)*.0065;
      const o=cx(g,'Pedaços visíveis na parte baixa da tolva',Math.cos(angle)*r,1.194+(i%3)*.012,.085+Math.sin(angle)*r,.036,.038,.046,
        i%3?C.lima:C.cenoura,'alimento');o.rotation.y=angle;
    }
    const bico=grupo(g,'Cabeçote retrátil de dosagem',0,1.041,.085);
    cil(bico,'Barra do atuador ligada à tolva',0,.033,0,.038,.204,C.inox);
    cil(bico,'Aro de ligação do bico',0,-.041,0,.054,.021,C.escuro);
    cil(bico,'Ponta em inox do bico',0,-.094,0,.030,.093,C.claro);
    const hJS=.161, baseJ=.669,potes=[];
    for(let i=0;i<4;i++){
      const p=grupo(g,'Pote de conserva em vidro',0,baseJ,.085);
      cil(p,'Parede do frasco oco',0,hJS*.51,0,.064,hJS,C.agua,'vidro',openCyl).renderOrder=5;
      cil(p,'Fundo grosso do frasco',0,.010,0,.062,.020,0xaac7bd,'vidro').renderOrder=5;
      aro(p,'Rosca do pote',0,.162,0,.059,C.inox);
      aro(p,'Borda do vidro',0,.153,0,.061,0xaac2b6);
      const anterior=grupo(p,'Conteúdo que sobe dentro do pote',0,.014,0);
      cil(anterior,'Líquido colorido dentro do recipiente',0,.059,0,.054,.118,0xc3bc63,'liquido').renderOrder=3;
      const linha=aro(anterior,'Menisco da superfície da conserva',0,.117,0,.053,0xcfba65);
      linha.material=mat(0xcfba65,'liquido');linha.renderOrder=4;
      const sólidos=[];
      for(let j=0;j<7;j++){
        const a=j*1.256, y0=.039+(j%3)*.024;
        const o=cx(p,'Pedaço da conserva dentro do vidro',.029*Math.cos(a),y0,.030*Math.sin(a),.019,.059,.022,
          j%2?C.cenoura:C.verde,'alimento');
        o.rotation.y=a;o.rotation.z=(j%3-1)*.25;sólidos.push(o);
      }
      potes.push([p,anterior,sólidos]);
    }
    const jato=cil(g,'Filete visível sob o bico de demonstração',0,.858,.085,.015,.065,0xd1b952,'liquido');jato.visible=false;
    const queda=[];
    for(let i=0;i<5;i++){
      const p=cx(g,'Pedaço que cai do bico no pote',0,.863,.085,.014,.023,.016,i%2?C.cenoura:C.lima,'alimento');
      p.visible=false;queda.push(p);
    }
    for(const x of [-.119,.119])cx(g,'Sapata baixa que delimita a boca do pote',x,.797,-.014,.078,.018,.043,C.nylon);
    cx(g,'Suporte do quadro de comando',.403,1.034,-.247,.064,.662,.058,C.escuro);
    painelEstado=painel(.407,1.294,-.163,'ENVASE',.256);
    animar=(v,a,t,fx)=>{
      const passo=.307,phase=a?mod(t*.69,1):0,ix=sm(phase,.00,.36);
      for(let i=0;i<frisos.length;i++)frisos[i].position.x=-.632+mod(i*.078+ix*passo,1.248);
      const curso=a?Math.max(0,sm(phase,.43,.59)-sm(phase,.79,.97)):.41*v;
      bico.position.y=1.041-.067*curso;
      for(const [i,[p,conteudo,sólidos]] of potes.entries()){
        const pX=-.616+mod(i*passo+ix*passo+.002,1.230);
        p.position.x=pX;p.visible=Math.abs(pX)<.599;
        const central=Math.abs(pX)<.09;
        const cheio=pX>.146?1:pX<-.132?.03:a?sm(phase,.62,.83):.40+.35*v;
        const recip=central&&a?sm(phase,.47,.64):cheio;
        conteudo.visible=cheio>.035;conteudo.scale.y=Math.max(.025,cheio);
        for(const [i,vegetal] of sólidos.entries())vegetal.visible=recip>(i+1)*.128;
      }
      jato.visible=fx&&a&&phase>.60&&phase<.82;
      if(jato.visible){jato.position.y=.869-.019*curso;jato.scale.y=.059+.037*curso;}
      for(const [i,p] of queda.entries()){
        const f=(phase-.473-i*.024)/.085;
        p.visible=fx&&a&&f>0&&f<1;
        if(p.visible){
          p.position.set(.009*Math.sin(i*5),.883-f*.122,.085+.009*Math.cos(i*3));
          p.rotation.set(f*5.7+i,i*.68,-f*4.2);
        }
      }
    };
  }else if(id==='macerador-licores'){
    const cxV=-.085,r=.357;
    for(const x of [cxV-.249,cxV+.249])for(const z of [-.237,.237]){
      cil(g,'Sapatas do tanque no piso',x,.022,z,.047,.044,C.carvao,'borracha');
      cx(g,'Pé do tanque encamisado',x,.245,z,.057,.406,.057,C.inox);
      cx(g,'Aba travando o pé ao vaso',x,.405,z,.114,.095,.094,C.escuro);
    }
    add(g,'Fundo arredondado do tanque',new T.CylinderGeometry(r,.192,.206,28),cxV,.372,0,1,1,1,mat(C.inox));
    cil(g,'Parede curva de inox encamisado',cxV,.730,0,r,.515,C.inox,'parede',openCyl);
    cil(g,'Revestimento interno do tanque',cxV,.747,0,r-.014,.485,C.escuro,'parede',openCyl);
    for(const yy of [.472,.990])aro(g,'Cinta de inox soldada ao corpo',cxV,yy,0,r+.003,C.claro);
    cil(g,'Volume de líquido de cor vínica',cxV,.790,0,.331,.066,C.amostra,'liquido').renderOrder=3;
    aro(g,'Filete do líquido ao longo da parede interior',cxV,.822,0,.327,0xb05c78);
    const ondulação=grupo(g,'Reflexos curvos unidos à superfície do líquido',cxV,.826,0);
    const espirais=[];
    for(const [i,rr] of [.109,.177,.251].entries()){
      const curva=add(ondulação,'Arco fino de ondulação na superfície',
        new T.TorusGeometry(rr,.0035,5,24,.87+i*.14),0,0,0,1,1,1,mat(0xcc7396,'liquido'));
      curva.rotation.set(-Math.PI/2,0,i*2.31);curva.renderOrder=4;espirais.push(curva);
    }
    const frutas=grupo(g,'Frutas de demonstração no líquido',cxV,.821,0),pontosFrutas=[];
    for(let i=0;i<16;i++){
      const ang=i*2.39996,rr=.061+((i*17)%10)*.023,y0=.010+(i%3)*.013;
      const c=i%4===2?0x9d395e:i%4===3?0xb05940:C.fruta;
      const p=grupo(frutas,'Fruta inteira boiando no líquido',rr*Math.cos(ang),y0,rr*Math.sin(ang));
      p.rotation.y=ang;
      add(p,'Casca com volume da fruta',sphere,0,0,0,.033,.029,.031,mat(c,'alimento'));
      if(i%3===2)cx(p,'Cabinho encostado na fruta',0,.031,0,.007,.022,.008,C.verde,'alimento');
      pontosFrutas.push({p,ang,rr,y0});
    }
    for(const ang of [.81,2.73,4.76]){
      const peça=cx(g,'Defletor interno soldado à parede do tanque',cxV+.316*Math.cos(ang),.769,.316*Math.sin(ang),
        .056,.314,.015,C.inox);peça.rotation.y=-ang;
    }
    const remo=grupo(g,'Pá cenográfica de inspeção',cxV,.825,0);
    cil(remo,'Eixo preso à demonstração',0,.015,0,.021,.252,C.inox);
    cx(remo,'Travessa da pá no líquido',0,.013,0,.404,.021,.028,C.cobre);
    for(const x of [-.184,.184])cx(remo,'Lâmina vertical do agitador',x,-.033,0,.041,.095,.073,C.inox);
    const piv=grupo(g,'Tampa de inspeção articulada no tanque',cxV,.998,-.312);
    add(piv,'Calota abaulada em inox',halfDome,0,0,.312,r,.076,r,mat(C.claro));
    cil(piv,'Aro da tampa opaca',0,.004,.312,r,.019,C.inox);
    aro(piv,'Aro de vedação dentro da calota',0,-.006,.312,r*.955,C.carvao);
    tubo(piv,'Alça metálica presa à tampa',[[-.092,.057,.494],[-.092,.113,.494],[0,.120,.494],[.092,.113,.494],[.092,.057,.494]],.018,C.cobre);
    for(const x of [-.117,.117]){
      cx(g,'Base da dobradiça fixa no tanque',cxV+x,.982,-.342,.079,.045,.060,C.escuro);
      eixo(piv,'Eixo unido ao aro da tampa',x,-.017,-.015,.024,.063,C.inox);
    }
    tubo(g,'Saída inferior aparente no tanque',[[cxV,.277,0],[cxV,.195,0],[cxV,.156,.114],[cxV,.157,.263],
      [cxV,.153,.349],[cxV,.104,.349]],.031);
    eixo(g,'Corpo de válvula junto à saída',cxV,.157,.263,.045,.057,C.escuro,'z');
    cx(g,'Manopla curta acima da saída',cxV+.018,.209,.263,.112,.023,.023,C.cobre);
    cx(g,'Suporte independente do painel',.435,.406,-.136,.078,.784,.079,C.escuro);
    cil(g,'Pé do suporte do painel',.435,.026,-.136,.083,.052,C.inox);
    painelEstado=painel(.435,.805,-.066,'MACERAÇÃO',.242);
    animar=(v,a,t,fx)=>{
      piv.rotation.x=-1.75*v;
      if(a){remo.rotation.y=.92*t;frutas.rotation.y=.58*t;}
      const visual=v>.087;frutas.visible=visual;remo.visible=visual;
      ondulação.visible=fx&&a&&visual;
      if(ondulação.visible){
        ondulação.rotation.y=t*1.10;
        for(const [i,o] of espirais.entries()){const s=.94+.065*Math.sin(t*2.5+i);o.scale.set(s,s,1);}
      }
      for(const [i,{p,ang,rr,y0}] of pontosFrutas.entries()){
        const bob=fx&&a&&visual;
        const off=bob?.012*Math.sin(t*2.2+i*.71):0;
        p.position.set((rr+off)*Math.cos(ang),y0+(bob?.009*Math.sin(t*2.8+i):0),(rr+off)*Math.sin(ang));
        p.rotation.z=bob?.19*Math.sin(t*2.3+i):0;
      }
    };
  }else if(id==='envase-licores'){
    estrutura(.760,.464,.727);
    cx(g,'Tampo de inox da bancada',0,.737,0,.778,.033,.486,C.inox);
    cubeta(g,.704,.351,0,.754,.049,.037,C.escuro);
    const b=.779;
    cx(g,'Gabinete da envasadora compacta',-.17,.843,-.088,.330,.126,.240,C.claro);
    cx(g,'Painel frontal embutido',-.170,.849,.041,.290,.073,.028,C.carvao);
    for(let i=0;i<5;i++)cx(g,'Rasgo frontal do gabinete',-.224+i*.016,.866,.059,.006,.032,.004,C.escuro);
    eixo(g,'Botão de demonstração no gabinete',-.105,.859,.067,.020,.018,C.cobre,'z');
    eixo(g,'Seletor cenográfico no gabinete',-.050,.856,.064,.018,.012,C.verde,'z');
    const xR=-.177,zR=-.091;
    cil(g,'Aro inferior do recipiente encaixado',xR,.909,zR,.112,.020,C.escuro);
    cil(g,'Parede do recipiente preso no próprio aro',xR,.994,zR,.104,.155,C.agua,'vidro',openCyl).renderOrder=5;
    cil(g,'Amostra no recipiente de recolhimento',xR,.938,zR,.096,.050,C.amostra,'liquido').renderOrder=3;
    cil(g,'Tampa opaca do recipiente da máquina',xR,1.075,zR,.111,.028,C.claro);
    for(const x of [xR-.101,xR+.101])cx(g,'Presilha do vaso presa à base e à tampa',x,1.005,zR-.013,.016,.148,.033,C.escuro);
    cil(g,'Eixo de apoio para o braço do bico',.066,.959,.020,.035,.367,C.escuro);
    const braco=grupo(g,'Braço móvel de encaixe do bico',.068,1.142,.033);
    tubo(braco,'Forquilha do bico presa ao eixo',[[0,0,0],[.039,.021,.027],[.072,.019,.076],[.095,.005,.096]],.021,C.escuro);
    cil(braco,'Aro do bico fixo ao braço',.095,.004,.096,.039,.021,C.escuro);
    cil(braco,'Bico curto que se aproxima do gargalo',.095,-.032,.096,.014,.077,C.claro);
    const garfos=[];
    for(const s of [-1,1]){
      const p=grupo(braco,'Meio garfo que fecha no gargalo',.095+s*.038,-.021,.062);
      cx(p,'Placa do parafuso que segura o meio garfo',0,0,0,.027,.025,.032,C.inox);
      cx(p,'Dente curvo de apoio do gargalo',s*.005,-.028,.041,.017,.021,.081,C.carvao);
      cx(p,'Sapato de borracha no apoio do gargalo',-s*.011,-.030,.073,.014,.028,.025,C.verde,'borracha');
      garfos.push([p,s]);
    }
    tubo(g,'Ligação flexível ao suporte superior',[[xR+.039,1.089,zR],[xR+.073,1.128,zR],[.014,1.152,-.052],[.059,1.152,-.008],
      [.068,1.148,.027]],.012,C.agua);
    const perfil=[[.044,.004],[.052,.014],[.054,.035],[.054,.165],[.051,.181],[.045,.196],[.027,.218],
      [.022,.234],[.022,.262],[.024,.265],[.024,.269],[.016,.269]];
    const vidro=new T.LatheGeometry(perfil.map(v=>new T.Vector2(...v)),20);
    const tamanhoRotulo={perfil,yMin:.051,yMax:.108,segmentos:20,angulo:2.60};
    const rotulo=typeof document==='undefined'
      ? new T.Mesh(geometriaEtiquetaCurva(tamanhoRotulo),mat(0xc5d7c4,'parede'))
      : etiquetaCurva({...tamanhoRotulo,titulo:'LICOR',subtitulo:'Amostra',faixa:'#733b50',fundo:'#f0e6cf'});
    rotulo.name='Rótulo Licor — Amostra';
    function garrafa(x,z,cheia=false){
      const p=grupo(g,cheia?'Garrafa de amostra fechada':'Garrafa aberta sob o bico',x,b,z);
      add(p,'Parede e ombro em vidro moldado',vidro,0,0,0,1,1,1,mat(0xa4c3b8,'vidro')).renderOrder=5;
      cil(p,'Base arredondada de vidro',0,.008,0,.043,.016,0xa4c3b8,'vidro').renderOrder=5;
      aro(p,'Lábio da boca de vidro',0,.269,0,.022,C.inox);
      const conteudo=grupo(p,'Coluna de licor colorido dentro da garrafa',0,.017,0);
      cil(conteudo,'Amostra colorida dentro do corpo da garrafa',0,.076,0,.048,.152,C.amostra,'liquido').renderOrder=3;
      if(cheia){
        cil(p,'Tampa curta e opaca',0,.274,0,.024,.026,C.cobre);
        p.add(rotulo.clone());
      }
      return [p,conteudo];
    }
    const [gar,conteudo]=garrafa(.163,.129);
    garrafa(.309,.109,true);garrafa(.311,-.040,true);
    const contato=cil(g,'Borda interna do encaixe de borracha',.164,1.051,.129,.025,.008,C.carvao);contato.visible=false;
    const patim=grupo(g,'Berço móvel da garrafa sobre a bandeja',.163,b-.007,.129);
    cil(patim,'Assento circular do fundo da garrafa',0,0,0,.073,.013,C.escuro);
    aro(patim,'Borda de silicone no assento',0,.005,0,.064,C.verde);
    const brilho=aro(conteudo,'Menisco na boca do volume de amostra',0,.151,0,.047,0xbe6b92);
    brilho.material=mat(0xbe6b92,'liquido');brilho.renderOrder=4;
    painelEstado=painel(-.235,.897,.085,'LICOR EM GARRAFA',.179);
    animar=(v,a,t,fx)=>{
      const p=a?mod(t*.53,1):0,av=a?sm(p,.10,.23)-sm(p,.80,.93):.70*v;
      braco.rotation.x=.32*Math.max(0,av);
      const trava=sm(av,.28,.80);
      for(const [g,s] of garfos)g.rotation.y=s*(.29-.38*trava);
      const cheio=a?sm(p,.24,.77):.13+.63*v;
      conteudo.scale.y=Math.max(.015,cheio);conteudo.visible=cheio>.027;
      brilho.scale.z=.046+(fx?.004*Math.sin(t*5.8)*trava:0);
      contato.visible=fx&&a&&av>.66;
      const encaixando=a?(1-sm(p,.04,.18))*.022*Math.sin(p*11):0;
      gar.position.x=patim.position.x=.163+encaixando;
    };
  }else{
    estrutura(1.386,.744,.541);
    cubeta(g,1.23,.533,-.032,.530,0,.062,C.inox);
    for(const z of [-.176,.176])eixo(g,'Trilho fixo de sustentação das placas',-.034,.760,z,.022,1.076,C.inox);
    cx(g,'Cabeçote fixo do filtro',-.525,.766,0,.094,.430,.453,C.escuro);
    cx(g,'Montante de apoio da rosca',.568,.762,0,.100,.438,.461,C.inox);
    const placas=[];
    for(let i=0;i<9;i++){
      const p=grupo(g,'Placa deslizante e lençol do filtro',0,.763,0);
      cx(p,'Armação rígida da placa',0,0,0,.025,.310,.326,i%2?C.claro:C.inox,'fosco');
      cx(p,'Face de filtração visível somente com placas abertas',-.016,0,0,.006,.248,.259,C.nylon,'fosco');
      for(const z of [-.179,.179])cx(p,'Orelha em contato com o trilho metálico',0,-.007,z,.025,.045,.059,C.escuro,'fosco');
      placas.push(p);
    }
    const fecha=grupo(g,'Cabeçote móvel do filtro',0,.769,0);
    cx(fecha,'Placa móvel de compressão',0,0,0,.067,.356,.392,C.escuro);
    const rosca=eixo(g,'Eixo ligado da manivela à placa móvel',.410,.769,0,.031,.473,C.inox);
    const roda=grupo(g,'Volante da manivela',.635,.769,0);
    aro(roda,'Aro de inox da manivela',0,0,0,.141,C.cobre,'x');
    eixo(roda,'Cubo fixo da manivela',0,0,0,.036,.046,C.inox);
    for(let i=0;i<3;i++){
      const br=grupo(roda,'Raio preso entre cuba e aro');br.rotation.x=i*Math.PI*2/3;
      cx(br,'Braço da manivela',0,.065,0,.018,.123,.021,C.inox);
    }
    eixo(roda,'Pega externa do volante',.027,.135,0,.020,.070,C.carvao,'x','fosco');
    tubo(g,'Ligação baixa do cabeçote esquerdo',[[-.529,.641,.074],[-.528,.570,.148],[-.506,.538,.219],
      [-.428,.472,.243],[-.356,.460,.259]],.024);
    tubo(g,'Ligação de saída sob o filtro',[[.560,.641,.065],[.554,.539,.156],[.510,.464,.222],
      [.425,.454,.240],[.346,.454,.259]],.024);
    cx(g,'Grade baixa dos visores no circuito',0,.462,.255,.750,.102,.049,C.escuro);
    const visores=[],sinaisAmostra=[];
    for(const [x,cor] of [[-.286,0x825370],[.276,0xb74d5d]]){
      eixo(g,'Vidro curto montado em linha',x,.461,.283,.036,.117,0xc6dde0,'x','vidro',openCyl).renderOrder=4;
      for(const xx of [x-.066,x+.066])eixo(g,'Flange que prende o visor à grade',xx,.461,.283,.043,.023,C.inox);
      const o=eixo(g,'Amostra sob o visor do circuito',x,.461,.283,.029,.107,cor,'x','liquido');o.renderOrder=3;
      visores.push(o);
      for(let i=0;i<3;i++){
        const p=add(g,'Marcador físico de visualização da amostra',sphere,x,.470,.305,.006,.007,.003,
          mat(x>0?0xd4938b:0xb49ba8,'liquido'));
        p.visible=false;p.renderOrder=3;sinaisAmostra.push([p,x,i]);
      }
    }
    const xa=.487,ya=.971,za=.083;
    cx(g,'Ponte metálica liga o mostrador ao montante',.524,.881,za,.114,.037,.040,C.inox);
    cil(g,'Base do mostrador sobre a junção da estrutura',xa,.995-.074,za,.017,.105,C.inox);
    eixo(g,'Corpo redondo do mostrador',xa,ya,za,.060,.022,C.escuro,'z');
    eixo(g,'Face clara gravada do mostrador',xa,ya,za+.014,.051,.007,C.claro,'z','fosco');
    for(let i=0;i<7;i++){
      const aa=(i-3)*.51,br=cx(g,'Traço sem valor no mostrador',xa+.036*Math.sin(aa),ya+.036*Math.cos(aa),
        za+.018,.003,.009,.005,C.escuro,'fosco');br.rotation.z=-aa;
    }
    const agulha=grupo(g,'Ponteiro ligado ao centro do mostrador',xa,ya,za+.021);
    cx(agulha,'Ponteiro âmbar no painel analógico',0,.015,0,.005,.034,.006,C.cobre,'fosco');
    const roletesFiltracao=[];
    for(let i=0;i<6;i++){
      const disco=aro(g,'Guia helicoidal aparente da rosca',.451+i*.020,.769,0,.035,C.escuro,'x');
      roletesFiltracao.push(disco);
    }
    painelEstado=painel(-.506,.951,-.165,'FILTRAÇÃO',.248);
    animar=(v,a,t,fx)=>{
      const esp=.035+.044*v;
      for(const [i,p] of placas.entries()){
        const folga=.003*Math.sin(i*1.3)*v;
        p.position.x=-.462+i*esp+folga;
      }
      fecha.position.x=-.409+8*esp;
      const aX=fecha.position.x+.03,bX=.633;
      rosca.position.x=(aX+bX)*.5;rosca.scale.y=Math.max(.045,bX-aX);
      roda.rotation.x=v*Math.PI*3.4+(a?.14*Math.sin(t*2):0);
      for(const [i,s] of roletesFiltracao.entries())s.position.x=aX+(bX-aX)*(.31+i*.092);
      agulha.rotation.z=a?-.38-.37*Math.sin(t*2.2):-1.02+.51*v;
      for(const [i,o] of visores.entries()){
        o.scale.x=.029*(fx&&a?1+.055*Math.sin(t*2.9+i):1);
        o.scale.z=o.scale.x;
      }
      for(const [i,[p,x,j]] of sinaisAmostra.entries()){
        const f=mod(t*(x>0?.91:.66)+j*.317,1);
        p.visible=fx&&a;
        if(p.visible){p.position.x=x-.042+f*.084;p.position.y=.469+.008*Math.sin(f*Math.PI+i);}
      }
    };
  }
  function atualizar({aberta=0,ativo=false,t=0,efeitos=true}={}){
    const v=T.MathUtils.clamp(Number(aberta)||0,0,1),a=!!ativo,tempo=Number(t)||0,fx=efeitos!==false;
    animar(v,a,tempo,fx);painelEstado(v,a,tempo,fx);
  }
  atualizar();return {g,atualizar};
}

