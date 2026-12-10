import * as T from '../../vendor/three.module.js';
import { geometriaEtiquetaCurva } from './etiqueta3d.js';

const C={inox:0xb9caca,luminoso:0xe2ece6,metal:0x86a4a2,escuro:0x46645f,
  borracha:0x3d5350,vidro:0xb1dbcf,amarelo:0xc1a76f,azul:0x537b82,verde:0x679583,
  laranja:0xc17d50,vermelho:0x8c4264};
const BOX=new T.BoxGeometry(1,1,1);
const CIL=new T.CylinderGeometry(1,1,1,21);
const HEX=new T.CylinderGeometry(1,1,1,6);
const TOR=new T.TorusGeometry(1,.07,6,24);
const REDONDA=new T.SphereGeometry(1,13,9);
const mass=(c,x)=>new T.Color(c).multiplyScalar(x).getHex();

function kit(){
  const cores=new Map();
  const mat=(cor,tipo='metal')=>{
    const id=cor+':'+tipo;
    if(!cores.has(id))cores.set(id,new T.MeshStandardMaterial({
      color:cor,
      metalness:tipo==='metal'?.43:.03,
      roughness:tipo==='metal'?.50:tipo==='vidro'?.19:.72,
      transparent:tipo==='vidro'||tipo==='calda',opacity:tipo==='vidro'?.21:tipo==='calda'?.27:1,
      depthWrite:tipo!=='vidro'&&tipo!=='calda',side:tipo==='vidro'||tipo==='fatia'?T.DoubleSide:T.FrontSide,
    }));
    return cores.get(id);
  };
  const g=(nome,p,x=0,y=0,z=0)=>{
    const o=new T.Group();o.name=nome;o.position.set(x,y,z);if(p)p.add(o);return o;
  };
  const m=(p,n,geo,x,y,z,sx,sy,sz,cor,tipo)=>{
    const o=new T.Mesh(geo,cor?.isMaterial?cor:mat(cor,tipo));o.name=n;
    o.position.set(x,y,z);o.scale.set(sx,sy,sz);p.add(o);return o;
  };
  const cx=(p,n,x,y,z,w,h,d,c,t)=>m(p,n,BOX,x,y,z,w,h,d,c,t);
  const cil=(p,n,x,y,z,r,h,c,t,geo=CIL)=>m(p,n,geo,x,y,z,r,h,r,c,t);
  const ring=(p,n,x,y,z,r,c,t)=>{const a=m(p,n,TOR,x,y,z,r,r,r,c,t);a.rotation.x=Math.PI/2;return a;};
  function tubo(p,n,pontos,raio,cor=C.inox){
    const curva=new T.CatmullRomCurve3(pontos.map(x=>new T.Vector3(...x)),false,'centripetal');
    return m(p,n,new T.TubeGeometry(curva,Math.max(10,pontos.length*5),raio,7,false),0,0,0,1,1,1,cor);
  }
  function lote(p,n,geometria,cor,tipo,instancias){
    const l=new T.InstancedMesh(geometria,mat(cor,tipo),instancias.length),o=new T.Object3D();
    l.name=n;
    instancias.forEach(([x,y,z,sx,sy,sz,giro=0],i)=>{
      o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.y=giro;o.updateMatrix();l.setMatrixAt(i,o.matrix);
    });
    l.instanceMatrix.needsUpdate=true;l.computeBoundingBox();l.computeBoundingSphere();p.add(l);return l;
  }
  return{mat,g,m,cx,cil,ring,tubo,lote};
}

export function criarPiaApoioOficina(tipo='utensilios'){
  const utens=tipo!=='enxague',k=kit(),{mat,g,m,cx,cil,ring,tubo,lote}=k;
  const p=g(utens?'Pia de parede • lavar utensílios':'Pia de parede • enxágue e escorrer');
  const largura=utens?1.46:1.31,prof=.56,h=.960,cor=utens?C.verde:C.azul;
  const centro=utens?-.265:.236, cubaW=utens?.565:.423,cubaD=.357,cubaZ=.009,
    dreno=utens?.347:-.242;
  p.userData.apoioOficina=utens?'utensilios':'enxague';
  for(const x of [-largura*.395,largura*.395]){
    cil(p,'Sapata de borracha no piso',x,.019,.202,.031,.038,C.borracha,'fosco');
    cx(p,'Pé dianteiro em tubo quadrado',x,.467,.202,.042,.872,.041,C.metal);
    cx(p,'Ligação traseira presa à parede',x,.844,-.233,.077,.157,.104,C.escuro);
    cx(p,'Travessa entre os dois lados da pia',x,.300,.003,.042,.046,.423,C.metal);
    for(const y of [.790,.891])cil(p,'Fixação sextavada do suporte da pia',x,y,-.289,.015,.008,C.inox,'metal',HEX).rotation.x=Math.PI/2;
  }
  cx(p,'Travessa inferior de contraventamento',0,.300,-.210,largura*.81,.045,.042,C.escuro);
  cx(p,'Painel de parede lavável preso à pia',0,1.208,-.285,largura,.527,.028,C.luminoso);
  cx(p,'Perfil superior de acabamento do painel',0,1.475,-.283,largura+.009,.016,.042,cor,'fosco');
  cx(p,'Painel baixo sob o tampo',0,.884,.254,largura,.122,.020,C.inox);
  cx(p,'Reforço traseiro do tampo',0,.865,-.218,largura-.02,.157,.036,C.escuro);
  for(const x of [-largura/2+.012,largura/2-.012])cx(p,'Perfil de acabamento das laterais',x,.891,0,.024,.103,prof,C.metal);
  // Four pieces frame a real empty hole. They do not hide the basin behind a flat plane.
  const xI=centro-cubaW/2,xF=centro+cubaW/2,zI=cubaZ-cubaD/2,zF=cubaZ+cubaD/2;
  for(const [a,b] of [[-largura/2,xI],[xF,largura/2]])
    cx(p,'Aba plana do tampo de inox',(a+b)/2,h-.015,0,b-a,.032,prof,C.inox);
  for(const [a,b] of [[-prof/2,zI],[zF,prof/2]])
    cx(p,'Aba frontal e traseira contínua',centro,h-.015,(a+b)/2,cubaW,.032,b-a,C.inox);
  const fundo=.775, recW=cubaW*.79,recD=cubaD*.73;
  cx(p,'Fundo rebaixado e real da cuba',centro,fundo,cubaZ,recW,.025,recD,C.metal);
  const superior=[[xI,.947,zI],[xF,.947,zI],[xF,.947,zF],[xI,.947,zF]];
  const inferior=[
    [centro-recW/2,fundo+.012,cubaZ-recD/2],[centro+recW/2,fundo+.012,cubaZ-recD/2],
    [centro+recW/2,fundo+.012,cubaZ+recD/2],[centro-recW/2,fundo+.012,cubaZ+recD/2],
  ];
  const pts=[];
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    pts.push(...superior[i],...inferior[i],...superior[j],...superior[j],...inferior[i],...inferior[j]);
  }
  const parede=new T.BufferGeometry();
  parede.setAttribute('position',new T.Float32BufferAttribute(pts,3));parede.computeVertexNormals();
  const inoxInterno=mat(C.inox).clone();inoxInterno.side=T.DoubleSide;
  m(p,'Quatro faces inclinadas da cuba oca',parede,0,0,0,1,1,1,inoxInterno);
  const plug=cil(p,'Ralo assentado no fundo da cuba',centro,.790,cubaZ+.028,.037,.008,C.borracha,'fosco');
  ring(p,'Aro do ralo preso à cuba',plug.position.x,.794,plug.position.z,.036,C.inox);
  lote(p,'Ranhuras profundas no ralo da cuba',BOX,C.inox,'metal',Array.from({length:3},(_,i)=>[
    centro+(i-1)*.012,.795,cubaZ+.026,.004,.003,.038,
  ]));
  tubo(p,'Sifão oco aparente ligado ao ralo',[[centro,.765,cubaZ+.028],[centro,.679,cubaZ+.028],
    [centro,.629,cubaZ-.022],[centro,.628,cubaZ-.096],[centro,.661,cubaZ-.149],
    [centro,.659,-.258]],.027,C.escuro);
  cil(p,'Aro da base da torneira',centro,.982,-.210,.044,.035,C.escuro);
  tubo(p,'Torneira em arco presa à borda traseira da cuba',[[centro,.985,-.210],[centro,1.134,-.210],
    [centro,1.208,-.182],[centro,1.220,-.108],[centro,1.179,-.045],[centro,1.137,-.035]],.018,C.inox);
  cil(p,'Bocal de torneira sobre o vão da cuba',centro,1.131,-.035,.021,.033,C.escuro);
  const manopla=g('Alavanca apoiada na base da torneira',p,centro+.021,1.015,-.209);
  cx(manopla,'Empunhadura metálica da torneira',.037,.009,0,.087,.017,.026,cor,'fosco').rotation.z=.18;
  cil(manopla,'Pivô fixado ao corpo da torneira',0,0,0,.018,.037,C.inox);
  cx(p,'Escorredor baixo apoiado no tampo',dreno,.972,.014,.451,.019,.410,C.metal);
  lote(p,'Nervuras antiderrapantes para escorrer bandejas',BOX,C.inox,'metal',
    Array.from({length:8},(_,i)=>[dreno-.175+i*.050,.986,.017,.014,.011,.368]));
  if(utens){
    cx(p,'Berço do recipiente de utensílios',dreno+.089,.993,-.115,.126,.043,.132,C.escuro);
    cil(p,'Copo ventilado para escovas',dreno+.089,1.049,-.115,.048,.106,C.borracha,'fosco');
    for(let i=0;i<2;i++){
      const x=dreno+.072+i*.031,tool=cil(p,'Escova presa ao copo',x,1.108,-.120,.007,.142,i===0?C.azul:C.amarelo);
      tool.rotation.z=(i-.5)*.26;
      cx(p,'Cerdas no topo da escova',x,1.177,-.120,.021,.026,.028,C.luminoso,'fosco');
    }
  }else{
    for(const y of [1.001,1.034]){
      cx(p,'Bandeja virada sobre o escorredor',dreno,y,-.026,.274,.019,.236,C.luminoso);
      for(const z of [.083,-.137])cx(p,'Rim baixo da bandeja',dreno,y+.012,z,.271,.022,.015,C.inox);
    }
  }
  const agua=cil(p,'Fio de água que cai dentro da cuba',centro,.950,-.035,.006,.323,0x7dc7c6,'vidro');
  agua.visible=false;agua.renderOrder=3;
  const ondulação=ring(p,'Onda dentro da cuba quando a torneira é aberta',centro,.803,-.035,.036,0x61b5b4,'vidro');
  ondulação.visible=false;
  function atualizar({t=0,ativo=false,efeitos=true}={}){
    agua.visible=!!ativo;
    manopla.rotation.y=ativo?-.78:0;
    ondulação.visible=!!ativo&&efeitos!==false;
    if(agua.visible)agua.scale.x=agua.scale.z=efeitos===false?.006:.006+.0015*Math.sin(t*10);
    if(ondulação.visible)ondulação.scale.setScalar(.028+.036*((t*.9)%1));
  }
  return {g:p,torneira:manopla,atualizar,largura,profundidade:prof};
}

const PERFIL_POTE=[[.073,.000],[.077,.014],[.077,.180],[.073,.195],[.069,.204],
  [.066,.214],[.067,.229],[.064,.233],[.058,.233],[.058,.218]];
const VIDRO_POTE=new T.LatheGeometry(PERFIL_POTE.map(x=>new T.Vector2(...x)),26);
const ROTULO=geometriaEtiquetaCurva({perfil:PERFIL_POTE,yMin:.0685,yMax:.1235,segmentos:26,angulo:2.1});
const FRUTAS=[
  ['ACEROLA',0xbd3d42],['JABUTICABA',0x603a61],['AMORA',0x583450],
];
const CONSERVAS=[
  ['PEPINO',0x668b53,0xa4ad56,0x8ea967,'pepino'],
  ['CENOURA',0xc78449,0xd59b57,0xd87b43,'cenoura'],
  ['REPOLHO ROXO',0xb67a94,0x9a4f79,0xb26391,'repolho'],
  ['PICLES MISTOS',0x9ba477,0xb9a569,0xb6aa61,'mix'],
  ['PIMENTÃO',0xb4714e,0xc38150,0xb76c4c,'pimentao'],
  ['JABUTICABA',0xa26a83,0x944569,0x6a4064,'jabuticaba'],
];
function texturaEtiqueta(texto,faixa){
  const canvas=globalThis.document?.createElement?.('canvas'),ctx=canvas?.getContext?.('2d');
  if(!ctx)return null;
  canvas.width=300;canvas.height=111;
  ctx.fillStyle='#f3ebd5';ctx.fillRect(0,0,300,111);
  ctx.fillStyle='#'+faixa.toString(16).padStart(6,'0');ctx.fillRect(0,0,300,19);ctx.fillRect(0,96,300,15);
  ctx.fillStyle='#283e33';ctx.font='700 36px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText(texto,150,58,277);
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  return tex;
}

export function criarEstanteConservasOficina(){
  const {m,g,cx,cil,ring,lote}=kit(),raiz=g('Estante de conservas e frutas');
  const w=1.321,d=.422,corEstrutura=C.escuro;
  for(const x of [-.610,.610])for(const z of [-.163,.163]){
    cil(raiz,'Sapata da estante apoia no piso',x,.021,z,.025,.042,C.borracha,'fosco');
    cx(raiz,'Montante em inox com acabamento fosco',x,.934,z,.038,1.798,.038,corEstrutura);
    for(const y of [.29,.79,1.255,1.707])cil(raiz,'Parafuso que prende a prateleira',x,y,z,.012,.011,C.inox,'metal',HEX);
  }
  for(const y of [.28,.777,1.234,1.687]){
    cx(raiz,'Prateleira sólida para os frascos',0,y,0,w,.037,d,C.inox);
    cx(raiz,'Friso frontal da prateleira',0,y+.004,.215,w-.021,.045,.017,corEstrutura);
    cx(raiz,'Aparo baixo para não deslizar atrás',0,y+.039,-.185,w-.09,.056,.019,C.metal);
  }
  const tampo=1.252;
  for(let i=0;i<6;i++){
    const [nome,tampa,calda,cor,tipo]=CONSERVAS[i];
    const x=((i%3)-1)*.347, y=i<3?tampo:.796;
    const f=g('Pote rotulado • '+nome,raiz,x,y,.064);
    f.userData.produto=nome;
    m(f,'Vidro transparente com ombro e fundo espessos',VIDRO_POTE,0,0,0,1,1,1,C.vidro,'vidro').renderOrder=5;
    cil(f,'Fundo cilíndrico de vidro',0,.007,0,.072,.014,C.vidro,'vidro').renderOrder=5;
    cil(f,'Líquido colorido contido sob a tampa',0,.098,0,.072,.173,calda,'calda').renderOrder=3;
    ring(f,'Linha fina do líquido sob o ombro do pote',0,.184,0,.068,calda,'calda').renderOrder=4;
    cil(f,'Tampa opaca com rebaixo metálico',0,.230,0,.073,.027,tampa);
    ring(f,'Rosca que une a tampa ao vidro',0,.220,0,.070,mass(tampa,.87));
    const riscas=[];
    for(let j=0;j<10;j++){
      const a=j*Math.PI*2/10;
      riscas.push([.071*Math.sin(a),.231,.071*Math.cos(a),.007,.016,.004,a]);
    }
    lote(f,'Frisos da tampa encaixada',BOX,mass(tampa,.79),'metal',riscas);
    for(let j=0;j<7;j++){
      const a=j*2.39996,rr=.022+(j%3)*.015;
      const xx=rr*Math.cos(a),z=rr*Math.sin(a),yy=.044+j*.020;
      if(tipo==='pepino'){
        const o=cil(f,'Rodela de pepino com borda de casca',xx,yy,z,.023,.009,mass(cor,.77),'fosco');
        const polpa=cil(f,'Centro claro da rodela',xx,yy+.006,z,.016,.005,0xc4cb86,'fosco');
        o.rotation.set(.25*Math.sin(a),0,.23*Math.cos(a));polpa.rotation.copy(o.rotation);
      }else if(tipo==='jabuticaba'){
        m(f,'Jabuticaba inteira na calda',REDONDA,xx,yy,z,.016,.014,.016,
          j%2?cor:mass(cor,.78),'fosco');
      }else{
        const vegetal=cx(f,tipo==='repolho'?'Tira de repolho entre as camadas':'Pedaço de vegetal na conserva',xx,yy,z,
          tipo==='repolho'?.027:.022,tipo==='repolho'?.009:.028,tipo==='repolho'?.042:.023,
          tipo==='mix'&&j%2?0xc77d47:cor,'fosco');
        vegetal.rotation.set(.25*Math.sin(a),a,.24*Math.cos(a));
      }
    }
    const textura=texturaEtiqueta(nome,tampa);
    const rotulo=new T.MeshBasicMaterial({color:textura?0xffffff:0xf0e9cd,map:textura,side:T.FrontSide});
    const etiqueta=m(f,'Rótulo curvo aderido à superfície do frasco',ROTULO,0,0,0,1,1,1,rotulo);
    etiqueta.renderOrder=7;etiqueta.userData.rotuloCurvo=true;etiqueta.userData.ignorarRaio=true;
  }
  for(const [i,[nome,cor]] of FRUTAS.entries()){
    const x=(i-1)*.379,y=.298,z=.035;
    const cesto=g('Caixa aberta de '+nome.toLowerCase(),raiz,x,y,z);
    cx(cesto,'Fundo firme da caixa de fruta',0,.015,0,.305,.030,.286,0xb9ab7a,'fosco');
    for(const sx of [-1,1])for(const sz of [-1,1])
      cx(cesto,'Coluna que une as ripas do cesto',sx*.137,.085,sz*.127,.026,.145,.025,0xa99969,'fosco');
    for(const h of [.057,.104,.147]){
      for(const sx of [-1,1])cx(cesto,'Ripa lateral da caixa vazada',sx*.144,h,0,.020,.028,.284,0xc3b687,'fosco');
      for(const sz of [-1,1])cx(cesto,'Ripa frontal da caixa vazada',0,h,sz*.139,.291,.028,.020,0xc3b687,'fosco');
    }
    // Stacked fruit follows the crate bottom and the fruit underneath.
    // Each layer touches its support; there are no fruit pieces over empty air.
    const maisVivas=[],maisEscuras=[],cabos=[];
    const camadas=[
      {y:.056,xx:[-.092,-.046,0,.046,.092],zz:[-.071,-.023,.025,.073]},
      {y:.094,xx:[-.069,-.023,.023,.069],zz:[-.047,.001,.049]},
      {y:.129,xx:[-.046,0,.046],zz:[-.023,.025]},
      {y:.164,xx:[-.023,.023],zz:[.001]},
    ];
    let j=0;
    for(const {y,xx,zz} of camadas)for(const zfr of zz)for(const xfr of xx){
      (j%4?maisVivas:maisEscuras).push([xfr,zfr%2===0?y:y+.0008,zfr,.025,.026,.024,j*.44]);
      if(i===0&&y>.12&&j%2===1)cabos.push([xfr,y+.026,zfr,.005,.014,.005]);
      j++;
    }
    lote(cesto,'Frutas empilhadas sobre o fundo da caixa',REDONDA,cor,'fosco',maisVivas);
    lote(cesto,'Frutas escurecidas entre as camadas',REDONDA,mass(cor,.75),'fosco',maisEscuras);
    lote(cesto,'Cabinhos ligados às acerolas acima da caixa',BOX,C.verde,'fosco',cabos);
    const etiqueta=texturaEtiqueta(nome,cor);
    const ficha=new T.Mesh(new T.PlaneGeometry(.201,.065),
      new T.MeshBasicMaterial({color:etiqueta?0xffffff:0xf0e9cd,map:etiqueta}));
    ficha.name='Etiqueta frontal da caixa • '+nome;ficha.position.set(0,.103,.151);cesto.add(ficha);
  }
  return raiz;
}

