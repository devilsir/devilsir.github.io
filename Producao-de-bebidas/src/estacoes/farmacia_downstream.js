import * as T from '../../vendor/three.module.js';
import { estadoOperacaoFarmacia } from './farmacia_operacao.js';

// Sculptural cross-sections. The animated parts explain what the objects look
// like; they are not a model of production parameters or process controls.
// Visual silhouettes drawn from Alfa Laval Culturefuge, GEA Ariete / COMPAcryst,
 // and Cytiva ÄKTA readyflux / AxiChrom product photography. No brand assets.
const C={ink:0x294247, paint:0x66818b, frost:0xb3c3c9, white:0xe1e7e6,
  trim:0x52616a, bronze:0xd1ac6f, blue:0x79afc4, jade:0x63b3a2, seal:0x334245,
  purple:0x5f5d7c, safety:0xeac259};
const LABEL={
  'centrifuga-discos':['CENTRÍFUGA DE DISCOS','ROTOR EM CORTE'],
  'homogeneizador':['HOMOGENEIZADOR','BLOCO MECÂNICO'],
  'filtracao-tff':['FILTRAÇÃO TANGENCIAL','MÓDULOS TFF'],
  'cromatografia-industrial':['CROMATOGRAFIA','COLUNAS E SKID'],
  'cristalizador':['CRISTALIZADOR','CÂMARA EM CORTE'],
};
const boxGeo=new T.BoxGeometry(1,1,1);
const cylGeo=new T.CylinderGeometry(1,1,1,22);
const circleGeo=new T.TorusGeometry(1,.075,7,28);
const hexGeo=new T.CylinderGeometry(1,1,1,6);
const domeGeo=new T.SphereGeometry(1,32,12,0,Math.PI*2,0,Math.PI/2);
function caixaDobras(w,h,d,r=.022){
  const x=-w/2,y=-h/2,shape=new T.Shape();
  shape.moveTo(x+r,y);shape.lineTo(x+w-r,y);shape.quadraticCurveTo(x+w,y,x+w,y+r);
  shape.lineTo(x+w,y+h-r);shape.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
  shape.lineTo(x+r,y+h);shape.quadraticCurveTo(x,y+h,x,y+h-r);
  shape.lineTo(x,y+r);shape.quadraticCurveTo(x,y,x+r,y);
  return new T.ExtrudeGeometry(shape,{depth:d-.012,bevelEnabled:true,bevelSize:.006,
    bevelThickness:.006,bevelSegments:2,curveSegments:4,steps:1}).translate(0,0,-(d-.012)/2);
}
const vista=(r,h,a,l)=>new T.CylinderGeometry(r,r,h,28,1,true,a,l);

export function criarModeloDownstream(id) {
  const label=LABEL[id];
  if(!label) throw new RangeError('Modelo downstream desconhecido: '+id);
  const g=new T.Group();g.name='Modelo didático · '+label[0];g.userData.equipamentoDidatico=id;
  const table=new Map();
  const mat=(cor,kind='metal')=>{
    const k=cor+kind;
    if(!table.has(k))table.set(k,new T.MeshStandardMaterial({
      color:cor, metalness:kind==='metal'?.43:.07,roughness:kind==='vidro'?.16:.46,
      side:kind==='vidro'||kind==='corte'?T.DoubleSide:T.FrontSide,
      transparent:kind==='vidro',opacity:kind==='vidro'?.24:1,depthWrite:kind!=='vidro',
    }));
    return table.get(k);
  };
  const obj=(p,n,x,y,z)=>{const o=new T.Group();o.name=n;o.position.set(x,y,z);p.add(o);return o;};
  const mesh=(p,n,geo,x,y,z,sx,sy,sz,m)=>{
    const o=new T.Mesh(geo,m);o.name=n;o.position.set(x,y,z);o.scale.set(sx,sy,sz);p.add(o);return o;
  };
  const box=(p,n,x,y,z,w,h,d,c,kind)=>mesh(p,n,boxGeo,x,y,z,w,h,d,mat(c,kind));
  const cyl=(p,n,x,y,z,r,h,c,kind)=>mesh(p,n,cylGeo,x,y,z,r,h,r,mat(c,kind));
  const steel=(p,n,x,y,z,w,h,d,c=C.frost)=>mesh(p,n,caixaDobras(w,h,d),x,y,z,1,1,1,mat(c));
  const bolt=(p,n,x,y,z,r=.012,h=.015,c=C.trim,frente=false)=>{
    const m=mesh(p,n,hexGeo,x,y,z,r,h,r,mat(c));if(frente)m.rotation.x=Math.PI/2;return m;
  };
  const dome=(p,n,x,y,z,r,h,c)=>mesh(p,n,domeGeo,x,y,z,r,h,r,mat(c));
  const curva=(p,n,r,points,c=C.frost)=>pipe(p,n,points,r,c);
  function manometro(p,x,y,z,r){
    horizontal(p,'Aro do mostrador analógico',x,y,z,r,.035,C.trim,'z');
    horizontal(p,'Face clara do mostrador analógico',x,y,z+.020,r*.84,.006,C.white,'z','fosco');
    const aros=obj(p,'Marcas do mostrador',x,y,z+.024);
    for(let i=0;i<7;i++){
      const ang=(i-3)*.53, mark=box(aros,'Traço de escala cenográfica',r*.67*Math.sin(ang),r*.67*Math.cos(ang),0,.003,.013,.005,C.ink);
      mark.rotation.z=-ang;
    }
    const ponteiro=obj(p,'Ponteiro',x,y,z+.031);
    box(ponteiro,'Agulha do mostrador',0,r*.27,0,.004,r*.62,.004,C.bronze);
    horizontal(p,'Eixo da agulha',x,y,z+.035,r*.09,.006,C.trim,'z');return ponteiro;
  }
  const ring=(p,n,x,y,z,r,c)=>{
    const o=mesh(p,n,circleGeo,x,y,z,r,r,r,mat(c));return o;
  };
  const pipe=(p,n,points,r,c=C.frost)=>{
    const v=points.map(pos=>new T.Vector3(...pos));
    const curve=new T.CatmullRomCurve3(v,false,'centripetal');
    return mesh(p,n,new T.TubeGeometry(curve,Math.max(9,v.length*4),r,6,false),0,0,0,1,1,1,mat(c));
  };
  const horizontal=(p,n,x,y,z,r,len,c,axis='x',kind)=>{
    const o=cyl(p,n,x,y,z,r,len,c,kind);o.rotation[axis==='x'?'z':'x']=Math.PI/2;return o;
  };
  const base=(w,d)=>{
    steel(g,'Chassi de aço com cantos dobrados',0,.074,0,w-.012,.076,d-.012,C.ink);
    steel(g,'Tampo de inox da base',0,.119,0,w*.99-.012,.025,d*.98-.012,C.frost);
    for(const x of [-w*.22,w*.22])box(g,'Rebaixo na longarina',x,.068,d*.500,.113,.024,.007,C.seal);
    for(const x of [-w*.38,w*.38])for(const z of [-d*.33,d*.33])
      cyl(g,'Coluna roscada do pé',x,.043,z,.022,.047,C.trim);
    for(const x of [-w*.38,w*.38])for(const z of [-d*.33,d*.33])
      cyl(g,'Pé nivelador',x,.018,z,.050,.036,C.seal,'fosco');
    for(const x of [-w*.43,w*.43])for(const z of [-d*.394,d*.394])
      cyl(g,'Parafuso de fixação',x,.139,z,.019,.014,C.trim);
  };
  const painel=(x,y,z,w=.30,h=.15,temTampa=true)=>{
    const p=obj(g,'Painel cenográfico',x,y,z);
    box(p,'Gabinete do painel',0,0,0,w+.02,h+.032,.050,C.ink);
    box(p,'Moldura do visor',0,.010,.027,w,h,.010,C.frost);
    const canvas=globalThis.document?.createElement?.('canvas');
    const ctx=canvas?.getContext?.('2d');
    if(canvas){canvas.width=384;canvas.height=176;}
    const textura=ctx ? new T.CanvasTexture(canvas) : null;
    if(textura) textura.colorSpace=T.SRGBColorSpace;
    const screen=mesh(p,'Visor · '+label[0],new T.PlaneGeometry(w*.93,h*.87),
      0,.011,.033,1,1,1,new T.MeshBasicMaterial({color:textura?0xffffff:0x214847,map:textura}));
    const ledMat=new T.MeshStandardMaterial({color:C.jade,emissive:C.jade,emissiveIntensity:.08});
    mesh(p,'Indicador visual',cylGeo,w*.39,-h*.56,.029,.016,.012,.016,ledMat).rotation.x=Math.PI/2;
    for(const px of [-.31,-.14,.03])box(p,'Tecla da demonstração',w*px,-h*.55,.029,.024,.015,.012,C.white);
    const progresso=[];
    for(let i=0;i<6;i++){
      const cor=new T.MeshStandardMaterial({color:C.jade,emissive:C.jade,emissiveIntensity:0});
      mesh(p,'Segmento de progresso visual',boxGeo,w*(i-2.5)*.121,-h*.289,.040,w*.093,.009,.009,cor);
      progresso.push(cor);
    }
    let last;
    return (open,t,active,efeitos,bloqueio=false)=>{
      const mode=bloqueio?'PAUSA · PROTEÇÃO ABERTA':active?'DEMONSTRAÇÃO ATIVA':open&&temTampa?'INSPEÇÃO ABERTA':'EM EXPOSIÇÃO';
      const etapa=((Math.floor(t*5)%6)+6)%6;
      progresso.forEach((m,i)=>{
        m.color.setHex(bloqueio?C.safety:active?C.jade:C.trim);
        m.emissive.setHex(bloqueio?C.safety:C.jade);
        m.emissiveIntensity=active?(i===etapa?1.12:.25):bloqueio?.16:0;
      });
      screen.userData.statusVisual=mode;
      ledMat.emissiveIntensity=open?.85:active?.48+(efeitos?.17*Math.sin(t*3):0):.08;
      if(!ctx||last===mode)return;
      last=mode;
      ctx.fillStyle='#102c2b';ctx.fillRect(0,0,384,176);
      ctx.fillStyle='#58b7a1';ctx.fillRect(14,17,4,139);
      ctx.fillStyle='#dbf3eb';ctx.font='bold 22px sans-serif';ctx.fillText(label[0],29,47);
      ctx.fillStyle='#9dc5be';ctx.font='14px sans-serif';ctx.fillText(label[1],29,76);
      ctx.strokeStyle='#436d68';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(29,99);ctx.lineTo(355,99);ctx.stroke();
      ctx.fillStyle=open?'#efc78b':'#8fdacc';ctx.font='bold 18px sans-serif';ctx.fillText(mode,29,132);
      textura.needsUpdate=true;
    };
  };
  // Pivot origin is the left edge of the protected opening.
  const guarda=(x,y,z,w,h,lado=1,revestimento='chapa')=>{
    const piv=obj(g,'Proteção com dobradiça',x,y,z);
    piv.userData.tipoProtecao='Tampa opaca de proteção';
    const perfil=.033;
    for(const yy of [-h/2,h/2])box(piv,'Perfil horizontal',lado*w/2,yy,0,w,perfil,.027,C.trim);
    for(const xx of [0,lado*w])box(piv,'Montante da proteção',xx,0,0,perfil,h,.027,C.trim);
    if(revestimento==='chapa'){
      steel(piv,'Chapa opaca da proteção dos pistões',lado*w/2,0,.001,w-.029,h-.024,.033,C.frost);
      const reforco=box(piv,'Faixa fosca em alto contraste',lado*w/2,0,.022,w-.100,h*.34,.008,C.ink);
      reforco.userData.tipo='Proteção opaca, sem visor';
      for(let i=0;i<5;i++){
        const faixa=box(piv,'Marca âmbar da proteção',lado*w*(.32+i*.067),0,.029,.023,h*.25,.006,C.safety);
        faixa.rotation.z=-.44;
      }
    }
    for(const yy of [-h*.28,h*.28]){
      box(g,'Placa da dobradiça fixa',x-lado*.027,y+yy,z-.032,.075,.073,.089,C.trim);
      cyl(g,'Eixo da dobradiça fixa',x,y+yy,z,.022,.083,C.frost);
      box(piv,'Aba móvel presa ao montante',lado*.045,yy,-.011,.094,.050,.040,C.trim);
    }
    const corPuxador=0xebad31;
    for(const yy of [-.053,.053])box(piv,'Apoio do puxador',lado*(w-.048),yy,.036,.043,.031,.068,corPuxador);
    box(piv,'Puxador da proteção',lado*(w-.051),0,.068,.029,.157,.034,corPuxador);
    return piv;
  };
  let demonstrar, atualizarPainel;
  if(id==='centrifuga-discos'){
    base(1.28,.72);
    const x=-.254,z=-.06;
    steel(g,'Pedestal fundido do conjunto rotor',x,.265,z,.60,.266,.455,C.paint);
    cyl(g,'Coluna do eixo',x,.396,z,.164,.23,C.trim);
    const rotor=obj(g,'Rotor de discos sobre o eixo',x,.501,z);
    cyl(rotor,'Eixo do rotor',0,.238,0,.031,.464,0x4495b3);
    for(let i=0;i<9;i++){
      const y=.042+i*.044, r=.249-i*.005, disco=new T.CylinderGeometry(r-.029,r,.023,30);
      mesh(rotor,'Disco cônico',disco,0,y,0,1,1,1,mat(i%2?C.frost:C.white));
      const ang=i*.29, marca=obj(rotor,'Aba de cor na borda do disco',Math.sin(ang)*(r-.015),y+.004,Math.cos(ang)*(r-.015));
      marca.rotation.y=ang;
      box(marca,'Marcador para enxergar a rotação',0,0,0,.057,.027,.036,i%2?0x28768d:0xe5a434,'fosco');
    }
    const aro=ring(rotor,'Anel giratório na base do rotor',0,.044,0,.242,0x447f94);
    aro.rotation.x=Math.PI/2;
    for(let i=0;i<6;i++){
      const ang=i*Math.PI/3, xP=.209*Math.sin(ang),zP=.209*Math.cos(ang);
      bolt(rotor,'Encaixe rígido da base giratória',xP,.031,zP,.025,.022,i%2?C.trim:C.white);
    }
    box(rotor,'Braço âmbar sobre a pilha de discos',.108,.409,0,.234,.026,.041,0xe5a434,'fosco');
    mesh(g,'Meia-carcaça fixa',vista(.322,.505,Math.PI/2,Math.PI),x,.699,z,1,1,1,mat(C.frost,'corte'));
    for(const y of [.450,.952])ring(g,'Flange da carcaça',x,y,z,.327,C.trim).rotation.x=Math.PI/2;
    dome(g,'Campânula arredondada em inox',x,.950,z,.314,.137,C.frost);
    cyl(g,'Gargalo sanitário superior',x,1.080,z,.074,.057,C.trim);
    curva(g,'Arco de tubulação no skid',.034,[[x,1.104,z],[x,1.158,z],[x+.075,1.175,-.181],
      [x+.285,1.092,-.267],[x+.355,.949,-.303],[x+.355,.677,-.303],[x+.43,.481,-.278]]);
    cyl(g,'Abraçadeira na subida em inox',x+.355,.769,-.303,.048,.028,C.trim);
    box(g,'Escora presa ao console',x+.37,.769,-.236,.034,.029,.184,C.trim);
    horizontal(g,'Motor fixo no pedestal',x-.008,.327,-.268,.093,.283,C.ink,'x');
    for(let i=0;i<7;i++)horizontal(g,'Aleta de refrigeração do motor',x-.122+i*.036,.327,-.268,.100,.010,C.paint);
    for(const y of [.457,.953])for(let i=1;i<8;i++){
      const ang=Math.PI*.5+Math.PI*i/8;
      bolt(g,'Fixação da campânula',x+Math.sin(ang)*.307,y,z+Math.cos(ang)*.307);
    }
    const porta=guarda(x-.328,.696,.269,.653,.459,1,'tampa-curva');
    const cap=mesh(porta,'Tampa curva opaca da centrífuga',
      vista(.323,.431,-Math.PI/2,Math.PI),.328,0,-.323,1,1,1,mat(C.frost,'corte'));
    cap.userData.tipo='Sem janela: tampa curva inteira';
    for(const yy of [-.222,.222]){
      // Faixa curva ligada à chapa; não é um segundo painel à frente.
      mesh(porta,'Perfil curvo dobrado da tampa',vista(.325,.021,-Math.PI/2,Math.PI),.328,yy,-.323,1,1,1,mat(C.trim,'corte'));
      for(const xx of [.033,.617])box(porta,'Travessa do perfil curvo',xx,yy,-.149,.039,.028,.343,C.trim);
    }
    const emblema=steel(porta,'Plaqueta de advertência fixada na tampa',.328,0,.014,.137,.089,.015,C.ink);
    for(let i=0;i<3;i++){
      const listra=box(porta,'Marca âmbar da tampa',emblema.position.x+(i-1)*.032,0,.029,.017,.060,.007,C.safety);
      listra.rotation.z=-.34;
    }
    steel(g,'Console em inox com porta embutida',.405,.393,-.065,.35,.522,.404,C.paint);
    for(let i=0;i<7;i++)box(g,'Respirador do console',.408,.229+i*.021,.141,.230,.009,.008,C.ink);
    atualizarPainel=painel(.405,.557,.147,.30,.136);
    pipe(g,'Ligação do coletor à base',[[x,.316,-.29],[x,.316,-.355],[.376,.315,-.355],[.376,.315,-.265]],.023);
    demonstrar=(v,t,a)=>{
      porta.rotation.y=-1.76*v;
      if(a)rotor.rotation.y=(t*3.3)%(Math.PI*2);
    };
  }else if(id==='homogeneizador'){
    base(1.43,.76);
    steel(g,'Gabinete autônomo de inox',-.365,.423,-.09,.63,.574,.54,C.frost);
    steel(g,'Porta frontal do gabinete',-.365,.422,.188,.582,.519,.039,C.white);
    box(g,'Rebaixo onde assenta a grelha',-.365,.337,.213,.438,.212,.012,C.ink);
    for(const x of [-.627,-.102])for(const y of [.180,.652])bolt(g,'Fixação da porta',x,y,.212,.011,.012,C.trim,true);
    box(g,'Fecho da porta técnica',-.122,.423,.218,.038,.100,.026,C.trim);
    steel(g,'Faixa colorida de junção',-.365,.704,-.087,.598,.022,.513,C.paint);
    for(let i=0;i<7;i++)box(g,'Saída de ventilação',-.365,.254+i*.027,.222,.401,.010,.012,C.trim);
    atualizarPainel=painel(-.365,.595,.239,.349,.128);
    const corpo=steel(g,'Bloco metálico triplex',.367,.555,-.095,.59,.385,.34);
    steel(g,'Frente aparafusada do cabeçote',.367,.544,.068,.574,.227,.042,C.white);
    const gauge=manometro(g,.363,.778,.218,.052);
    cyl(g,'Pescoço do mostrador apoiado na travessa',.363,.738,.211,.016,.040,C.frost);
    box(g,'Apoio do bloco',.367,.286,-.096,.57,.282,.41,C.ink);
    for(const x of [.169,.369,.569]){
      horizontal(g,'Camisa de pistão',x,.542,.149,.064,.202,C.trim,'z');
      horizontal(g,'Flange usinada do pistão',x,.542,.184,.086,.025,C.frost,'z');
      horizontal(g,'Bucha sextavada alojada',x,.542,.249,.071,.044,C.trim,'z');
      for(let j=0;j<6;j++)bolt(g,'Parafuso da flange do pistão',
        x+Math.cos(j*Math.PI/3)*.069,.542+Math.sin(j*Math.PI/3)*.069,.201,.010,.014,C.trim,true);
      pipe(g,'Ligação do cabeçote',[[x,.711,-.092],[x,.781,-.092],[.365+(x-.367)*.45,.803,-.235],[.365+(x-.367)*.45,.680,-.286]],.019,C.frost);
    }
    const cursor=obj(g,'Conjunto móvel de inspeção',0,0,0);
    const pilotos=[];
    const régua=steel(g,'Borneira dos indicadores de demonstração',.367,.375,.126,.523,.049,.035,C.ink);
    for(const x of [.169,.369,.569]){
      const ponto=new T.MeshStandardMaterial({color:0xdbac77,emissive:C.safety,emissiveIntensity:.04,roughness:.39});
      mesh(g,'Indicador de posição do pistão',domeGeo,x,régua.position.y,.147,.012,.021,.012,ponto).rotation.x=Math.PI/2;
      pilotos.push(ponto);
    }
    const hastes=[.169,.369,.569].map((x,i)=>{
      const haste=obj(cursor,'Pistão '+(i+1)+' com curso visível',x,.542,.205);
      horizontal(haste,'Haste do pistão',0,0,.045,.030,.131,i===1?C.blue:C.bronze,'z');
      horizontal(haste,'Ponta contrastante do pistão',0,0,.110,.048,.031,i===1?0x36849b:0xdaa447,'z','fosco');
      for(let n=0;n<3;n++)horizontal(haste,'Anel indicador de curso',0,0,.041+n*.017,.034,.005,C.trim,'z');
      return haste;
    });
    // A tampa ocupa apenas o cabeçote, sem invadir o gabinete lateral.
    for(const x of [.070,.665]){
      steel(g,'Ombreira presa ao cabeçote',x,.536,.220,.052,.372,.294,C.trim);
    }
    for(const y of [.360,.712]){
      steel(g,'Travessa fixa da proteção dos pistões',.367,y,.269,.600,.037,.200,C.trim);
    }
    box(g,'Contrafecho da tampa',.093,.539,.370,.046,.082,.030,C.ink);
    const porta=obj(g,'Tampa frontal do homogeneizador',.655,.536,.391);
    porta.userData.tipoProtecao='Tampa metálica articulada à direita';
    steel(porta,'Chapa inteiriça rebatida',-.287,0,-.004,.567,.327,.036,C.frost);
    for(const y of [-.153,.153]){
      box(porta,'Dobra da chapa junto ao batente',-.284,y,-.020,.550,.016,.027,C.trim);
    }
    for(const y of [-.109,.109]){
      box(g,'Aba fixa da dobradiça no cabeçote',.669,.536+y,.356,.075,.057,.059,C.trim);
      cyl(g,'Pino vertical da dobradiça da tampa',.655,.536+y,.391,.019,.069,C.frost);
      box(porta,'Aba móvel aparafusada na tampa',-.037,y,.013,.075,.044,.022,C.trim);
      bolt(porta,'Parafuso da aba móvel',-.053,y,.027,.009,.009,C.white,true);
    }
    steel(porta,'Plaqueta de segurança rente à chapa',-.285,0,.019,.166,.077,.009,C.ink);
    for(let i=0;i<4;i++){
      const faixa=box(porta,'Marca âmbar da tampa',-.285+(i-1.5)*.031,0,.026,.014,.051,.003,C.safety);
      faixa.rotation.z=-.38;
    }
    for(const y of [-.047,.047])box(porta,'Base do puxador embutida na chapa',-.510,y,.022,.047,.029,.022,C.trim);
    box(porta,'Puxador da tampa',-.510,0,.047,.025,.123,.024,C.bronze);
    corpo.userData.rotuloDidatico='Bloco mecânico em vista de inspeção';
    horizontal(g,'Corpo da bomba auxiliar',.360,.230,-.251,.068,.350,C.trim);
    for(let i=0;i<4;i++)horizontal(g,'Nervura da bomba auxiliar',.244+i*.047,.230,-.251,.073,.012,C.frost);
    curva(g,'Curva integrada do skid',.022,[[.535,.230,-.251],[.599,.233,-.251],[.632,.299,-.206],[.632,.397,-.143]]);
    demonstrar=(v,t,a,efeitos)=>{
      porta.rotation.y=1.64*v;
      for(const [i,haste] of hastes.entries()){
        const fase=.5+.5*Math.sin(t*5.2+i*2.09);
        if(a)haste.position.z=.193+.012*fase;
        pilotos[i].emissiveIntensity=a?.18+fase*.70:.06;
      }
      gauge.rotation.z=a?.29+.22*Math.sin(t*2.1):.12;
    };
  }else if(id==='filtracao-tff'){
    base(1.42,.82);
    steel(g,'Painel branco da bancada móvel',0,.556,-.333,1.29,.852,.041,C.white);
    for(const x of [-.62,.62])box(g,'Montante do skid',x,.595,-.265,.078,.92,.131,C.ink);
    box(g,'Travessa de suporte superior',0,1.057,-.277,1.36,.083,.143,C.ink);
    steel(g,'Console inclinado com moldura inox',-.323,.941,-.117,.48,.194,.201,C.frost);
    atualizarPainel=painel(-.323,.939,-.003,.401,.148);
    const roletes=[];
    for(const x of [.139,.422]){
      horizontal(g,'Cabeçote em painel',x,.937,-.185,.116,.119,C.trim,'z');
      horizontal(g,'Janela circular fixa do cabeçote',x,.937,-.101,.098,.010,C.blue,'z','vidro');
      const o=obj(g,'Rotor com roletes visíveis sob a janela fixa',x,.937,-.125);
      horizontal(o,'Núcleo dos roletes',0,0,0,.078,.029,C.ink,'z');
      for(let i=0;i<3;i++){
        const ang=i*2*Math.PI/3;
        horizontal(o,'Roletes de inspeção em contraste',.058*Math.cos(ang),.058*Math.sin(ang),.013,.021,.019,i===0?C.safety:C.white,'z','fosco');
      }
      roletes.push(o);
      ring(g,'Retentor do cabeçote',x,.937,-.095,.104,C.trim);
      // As curvas chegam aos coletores de exposição; não deixam pontas suspensas.
      const lado=x<.2?-1:1, saída=lado*.51;
      curva(g,'Mangueira conectada ao coletor superior',.017,[[x+.042,.851,-.121],
        [x+.049,.815,-.109],[x+lado*.068,.798,-.155],[saída-lado*.101,.777,-.154],
        [saída,.772,-.135],[saída,.745,-.065]],C.jade);
      curva(g,'Mangueira conectada à derivação inferior',.018,[[x-.047,.850,-.120],
        [x-.066,.798,-.136],[x+lado*.048,.728,-.193],[saída-lado*.084,.644,-.159],
        [saída,.607,-.134],[saída,.583,-.065]],C.blue);
      for(const y of [.745,.583])horizontal(g,'Abraçadeira da conexão da mangueira',saída,y,-.084,.027,.026,C.frost,'z');
    }
    for(const [i,y] of [.294,.489,.687].entries()){
      for(const x of [-.275,.275])box(g,'Berço da membrana',x,y,-.105,.062,.077,.340,C.trim);
      horizontal(g,'Módulo tubular de membrana',0,y,.069,.064,.727,i%2?C.frost:C.white);
      for(const x of [-.398,.398]){
        horizontal(g,'Abraçadeira sanitária do módulo',x,y,.069,.078,.062,C.frost);
        box(g,'Fecho da abraçadeira',x,y+.079,.069,.056,.031,.035,C.trim);
        bolt(g,'Parafuso de assento',x,y+.098,.069,.013,.016,C.frost);
      }
      box(g,'Faixa de identificação sem marca',-.106,y,.134,.137,.053,.005,i===1?C.trim:C.paint);
      for(const x of [-.454,.454])pipe(g,'Ligação curva de um módulo',[[x*.94,y,.069],[x,y,.068],[x*1.12,y,.021],[x*1.12,y,-.061]],.026,x<0?C.blue:C.jade);
    }
    for(const x of [-.51,.51])cyl(g,'Coletor vertical',x,.505,-.065,.036,.512,x<0?C.blue:C.jade);
    // Caixa cenográfica de vidro, com os painéis fora do volume das mangueiras.
    const vidroCaixa=mat(0xb9e4e8,'vidro').clone();
    vidroCaixa.opacity=.14;
    const painelVidro=(p,n,x,y,z,w,h,d)=>{
      const painel=mesh(p,n,boxGeo,x,y,z,w,h,d,vidroCaixa);
      painel.renderOrder=4;return painel;
    };
    const lateral=.636,frente=.271,fundo=-.312,alto=1.107,baixo=.146,meio=(alto+baixo)/2;
    for(const x of [-lateral,lateral]){
      box(g,'Montante frontal da caixa',x,meio,frente,.037,alto-baixo,.042,C.ink);
      for(const y of [baixo,alto])box(g,'Travessa lateral da caixa',x,y,(fundo+frente)/2,.038,.031,.610,C.trim);
      painelVidro(g,'Vidro lateral fixo',x,meio,(fundo+frente)/2,.011,alto-baixo-.029,.577);
    }
    for(const y of [baixo,alto])box(g,'Travessa frontal da caixa',0,y,frente,1.28,.030,.039,C.ink);
    box(g,'Travessa traseira do teto',0,alto,fundo,1.28,.030,.039,C.ink);
    painelVidro(g,'Vidro superior fixo',0,alto,(fundo+frente)/2,1.250,.011,.575);
    const porta=obj(g,'Portinha envidraçada da TFF',-.620,meio,frente+.012);
    porta.userData.tipoProtecao='Porta frontal de vidro articulada';
    const w=1.240,h=alto-baixo-.041;
    for(const y of [-h/2,h/2])box(porta,'Travessa da portinha',w/2,y,0,w,.024,.025,C.trim);
    for(const x of [.009,w-.009])box(porta,'Montante da portinha',x,0,0,.024,h,.025,C.trim);
    painelVidro(porta,'Vidro frontal da portinha',w/2,0,0,w-.026,h-.023,.010).renderOrder=5;
    for(const y of [-.285,.285]){
      box(g,'Aba fixa da portinha',-.650,meio+y,frente+.016,.049,.060,.036,C.trim);
      cyl(g,'Pino vertical da portinha da TFF',-.620,meio+y,frente+.012,.016,.071,C.frost);
      box(porta,'Aba móvel presa à moldura',.030,y,.009,.062,.043,.030,C.trim);
    }
    for(const y of [-.048,.048])box(porta,'Apoio do puxador da TFF',w-.041,y,.018,.065,.023,.031,C.trim);
    box(porta,'Puxador da portinha da TFF',w-.041,0,.044,.022,.122,.025,C.bronze);
    const ledsMembranas=[];
    for(const [i,y] of [.294,.489,.687].entries()){
      const c=[C.blue,C.jade,C.safety][i];
      const chassi=steel(g,'Porta-indicador preso à braçadeira',.360,y,.129,.098,.044,.039,C.ink);
      for(let j=0;j<3;j++){
        const luz=new T.MeshStandardMaterial({color:c,roughness:.39,emissive:c,emissiveIntensity:0});
        mesh(g,'Indicador visual da membrana',boxGeo,chassi.position.x+(j-1)*.022,
          y,chassi.position.z+.024,.016,.014,.009,luz);
        ledsMembranas.push(luz);
      }
    }
    demonstrar=(v,t,a,efeitos)=>{
      porta.rotation.y=-1.56*v;
      const emVisualizacao=a;
      if(emVisualizacao)for(const [i,o] of roletes.entries())o.rotation.z=t*(i===0?2.8:-2.25);
      for(const [i,led] of ledsMembranas.entries()){
        led.emissiveIntensity=emVisualizacao?.19+(efeitos?.80:.42)*Math.pow(.5+.5*Math.sin(t*4-i*.63),3):0;
      }
    };
  }else if(id==='cromatografia-industrial'){
    base(1.47,.73);
    for(const x of [-.62,.30])box(g,'Estrutura do skid',x,.595,-.256,.084,.933,.108,C.ink);
    box(g,'Travessa que sustenta as colunas',-.158,1.024,-.223,1.02,.081,.137,C.trim);
    steel(g,'Console lateral sobre rodízios',.489,.429,-.062,.331,.591,.475,C.white);
    for(const x of [.382,.590])for(const z of [-.199,.099]){
      box(g,'Suporte do rodízio preso sob o console',x,.163,z,.038,.050,.044,C.trim);
      horizontal(g,'Roda com banda emborrachada',x,.135,z,.043,.035,C.ink,'x');
    }
    atualizarPainel=painel(.489,.589,.187,.295,.146,false);
    for(let i=0;i<5;i++)box(g,'Grelha lateral do console',.489,.243+i*.026,.179,.210,.008,.020,C.ink);
    const comprimentos=[.551,.653,.475];const beads=[],atuadores=[];
    horizontal(g,'Coletor preso ao skid',-.165,.867,-.210,.027,.881,C.frost);
    for (const x of [-.605,.274]) box(g,'Suporte do coletor',x,.867,-.237,.052,.080,.121,C.trim);
    for(const [i,x] of [-.450,-.173,.108].entries()){
      const h=comprimentos[i], z=.08,b=.240;
      box(g,'Berço preso ao chassi',x,.180,z,.204,.096,.208,C.trim);
      const r=[.093,.074,.060][i],lateral=r+.021;
      cyl(g,'Flange inferior da coluna',x,b,z,r+.019,.051,C.frost);
      cyl(g,'Coluna transparente graduada',x,b+h/2,z,r,h,C.blue,'vidro').renderOrder=3;
      cyl(g,'Flange superior da coluna',x,b+h,z,r+.019,.051,C.frost);
      cyl(g,'Cabeça do atuador superior',x,b+h+.032,z,r*.62,.052,C.white);
      for(const sx of [-1,1]){
        cyl(g,'Tirante em inox ligando as flanges',x+sx*lateral,b+h/2,z-.029,.013,h+.037,C.frost);
        for(const y of [b-.019,b+h+.026])
          bolt(g,'Porca de aperto do tirante',x+sx*lateral,y,z-.029,.022,.023,C.trim);
      }
      const escala=obj(g,'Graduações sem unidades na janela da coluna',x-r*.34,b+.080,z+r*.98);
      for(let j=0;j<8;j++) box(escala,'Traço de visualização do leito',.007,j*h*.098,0,j%3===0?.030:.018,.004,.003,C.trim);
      const preenchimento=cyl(g,'Leito demonstrativo',x,b+.09,z,r*.80,.139,[0xb59a69,0x7ab4a6,0xb2bfc8][i],'fosco');
      beads.push(preenchimento);
      const anel=cyl(g,'Cabeça móvel do atuador dentro da coluna',x,b+h*.79,z,r*.89,.028,
        [0xd9a437,0x43a7ae,0xddb76a][i],'fosco');
      const haste=cyl(g,'Haste ligada à cabeça móvel do atuador',x,b+h*.9,z,r*.18,h*.21,C.frost);
      const junta=cyl(g,'Vedação aparente da cabeça móvel',x,b+h*.79+.017,z,r*.87,.009,C.trim);
      atuadores.push({anel,haste,junta,b,h});
      box(g,'Braçadeira da coluna',x,b+h*.74,-.087,.150,.046,.203,C.trim);
      pipe(g,'Ligação superior ao skid',[[x,b+h+.022,z],[x,b+h+.084,z],[x,(b+h+.893)/2,-.09],[x,.867,-.211]],.021);
      cyl(g,'Abraçadeira no coletor',x,.872,-.211,.031,.035,C.trim);
    }
    // O acrílico é a própria coluna graduada; não há porta de vidro extra.
    demonstrar=(v,t,a,efeitos)=>{
      const aceso=a;
      for(const [i,o] of beads.entries()){
        o.material.emissive.setHex(efeitos&&aceso?0x385d54:0x000000);
        o.material.emissiveIntensity=efeitos&&aceso?.17+.08*Math.sin(t*2+i):0;
      }
      for(const [i,{anel,haste,junta,b,h}] of atuadores.entries()){
        const topo=b+h+.021,y=b+h*(aceso?.68+.15*Math.sin(t*1.9-i*.63):.86);
        anel.position.y=y;junta.position.y=y+.017;
        haste.position.y=(topo+y)/2;haste.scale.y=topo-y;
      }
    };
  }else{
    base(1.35,.77);
    const x=-.23,z=-.051;
    for(const xx of [-.463,.001])for(const zz of [-.244,.158]){
      steel(g,'Berço estruturado do vaso',xx,.231,zz,.075,.201,.077,C.purple);
      for(const off of [-.022,.022])bolt(g,'Ancoragem do berço',xx+off,.144,zz,.012,.013);
    }
    const cone=new T.CylinderGeometry(.287,.124,.203,28,1);
    mesh(g,'Fundo cônico encamisado',cone,x,.260,z,1,1,1,mat(C.frost));
    cyl(g,'Flange de assento do cone',x,.363,z,.286,.033,C.trim);
    box(g,'Travessa entre os suportes',x,.269,-.246,.484,.049,.051,C.purple);
    mesh(g,'Câmara em corte',vista(.290,.468,Math.PI/2,Math.PI),x,.578,z,1,1,1,mat(C.frost,'corte'));
    for(const y of [.337,.819])ring(g,'Anel flangeado',x,y,z,.294,C.trim).rotation.x=Math.PI/2;
    dome(g,'Tampo abaulado da câmara',x,.818,z,.293,.136,C.frost);
    cyl(g,'Flange do bocal de inspeção',x,.953,z,.106,.062,C.trim);
    cyl(g,'Tampa do bocal',x,.990,z,.116,.022,C.frost);
    for(let i=0;i<8;i++){
      const ang=i*Math.PI/4;
      bolt(g,'Parafuso do bocal',x+.090*Math.cos(ang),1.006,z+.090*Math.sin(ang),.012,.016,C.trim);
    }
    const ex=.286,ez=-.239;
    for(const y of [.235,.668]){
      cyl(g,'Flange do trocador lateral',ex,y,ez,.111,.037,C.trim);
      for(let i=0;i<6;i++)bolt(g,'Parafuso do trocador',ex+.085*Math.cos(i*Math.PI/3),y+.024,ez+.085*Math.sin(i*Math.PI/3),.011,.011);
    }
    cyl(g,'Corpo vertical do trocador lateral',ex,.450,ez,.098,.419,C.frost);
    box(g,'Base que sustenta o trocador',ex,.174,ez,.228,.091,.226,C.purple);
    for(const y of [.322,.569]) {
      ring(g,'Abraçadeira do trocador',ex,y,ez,.103,C.trim).rotation.x=Math.PI/2;
      box(g,'Chapa de ancoragem ao vaso',.096,y,-.226,.205,.041,.064,C.purple);
    }
    curva(g,'Retorno de grande seção',.047,[[ex,.681,ez],[ex,.761,ez],[.224,.799,ez],
      [.131,.804,-.202],[.073,.765,-.139],[.063,.684,-.120]]);
    curva(g,'Curva inferior de ligação',.034,[[x,.154,z],[x,.146,-.123],[-.135,.145,-.228],
      [.098,.151,-.238],[ex,.182,ez],[ex,.234,ez]]);
    for (const xpost of [-.503,-.157])cyl(g,'Pilar de proteção fixo na base',xpost,.220,-.335,.014,.181,C.safety);
    horizontal(g,'Travessão da proteção elevada',-.330,.312,-.335,.016,.360,C.safety);
    const interno=obj(g,'Conjunto interno decorativo',x,.346,z);
    cyl(interno,'Haste de exposição',0,.277,0,.025,.392,C.trim);
    box(interno,'Braço azul da maquete em corte',0,.255,0,.410,.035,.046,0x367c93,'fosco');
    box(interno,'Braço inferior em contraste',0,.121,0,.329,.030,.041,0xc79144,'fosco').rotation.y=Math.PI/3;
    for(const dx of [-.188,.188]){
      box(interno,'Palheta de inspeção',dx,.224,0,.029,.098,.099,0x60b5c3,'fosco');
      bolt(interno,'Fixação da palheta',dx,.279,0,.016,.016,C.frost);
    }
    const cristais=new T.OctahedronGeometry(.056,0),pequenos=[];
    for(let i=0;i<15;i++){
      const th=i*2.39996, rr=.063+((i*19)%9)*.016;
      const c=mesh(g,'Cristal cenográfico',cristais,x+Math.cos(th)*rr,.381+(i%3)*.021,z+Math.sin(th)*rr,1,1.06+(i%5)*.20,.69,mat(i%3?0xc1dfda:0xafd2c8,'fosco'));
      c.rotation.set(i*.48,th,i*.22);
      if(i%2===0)pequenos.push({c,th,rr,y:c.position.y});
    }
    steel(g,'Gabinete estreito de comando',.478,.312,.079,.281,.357,.313,C.frost);
    atualizarPainel=painel(.478,.414,.241,.253,.116);
    pipe(g,'Coletor inferior',[[x+.25,.356,-.182],[.221,.356,-.182],[.221,.244,-.182],[.324,.244,-.182]],.025,C.frost);
    const porta=guarda(x-.291,.577,.250,.583,.456,1,'tampa-curva');
    const chapa=mesh(porta,'Tampa curva de metal da maquete',vista(.293,.446,-Math.PI/2,Math.PI),
      .291,0,-.301,1,1,1,mat(C.frost,'corte'));
    chapa.userData.tipo='Corte da maquete, sem vidro plano';
    for (const yy of [-.214,.214]){
      mesh(porta,'Acabamento curvo ligado à borda da tampa',vista(.295,.019,-Math.PI/2,Math.PI),
        .291,yy,-.301,1,1,1,mat(C.trim,'corte'));
      for (const xx of [.019,.569])box(porta,'Apoio de canto ligado à armação e à chapa',
        xx,yy,-.143,.038,.028,.322,C.trim);
    }
    steel(porta,'Placa de inspeção na chapa de metal',.291,.015,.004,.183,.076,.030,C.purple);
    demonstrar=(v,t,a,efeitos,nivel)=>{
      porta.rotation.y=-1.58*v;
      if(a)interno.rotation.y=(t*2.4)%(Math.PI*2);
      const completo=efeitos&&a;
      for(const [i,{c,th,rr,y}] of pequenos.entries()){
        const gira=completo&&(nivel!=='baixo'||i%2===0);
        const ang=th+(gira?.17*Math.sin(t*1.45+i*.40):0);
        c.position.set(x+Math.cos(ang)*rr,y+(gira?.015*(.5+.5*Math.sin(t*3+i*.44)):0),z+Math.sin(ang)*rr);
        c.rotation.y=ang;
      }
    };
  }
  function atualizar(abertura=0,t=0,ativo=false,opcoes={}){
    const v=T.MathUtils.clamp(Number(abertura)||0,0,1);
    const efeitos=opcoes?.efeitos!==false,nivel=opcoes?.nivel;
    const {rodando,inspecao,bloqueio}=estadoOperacaoFarmacia(id,v,ativo,opcoes.abrindo);
    g.userData.estadoOperacao=bloqueio?'pausada':rodando?'ligada':inspecao?'inspecao':'desligada';
    demonstrar(v,t,rodando,efeitos,nivel);
    atualizarPainel(inspecao,t,rodando,efeitos,bloqueio);
  }
  atualizar();return {g,atualizar};
}

