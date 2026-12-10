import * as T from '../../vendor/three.module.js';
import { estadoOperacaoFarmacia } from './farmacia_operacao.js';

// Expositores 3D de upstream. Espécimes inertes, sem parâmetros ou comandos de processo.
const AZUL=0x538a9a, GELO=0x9db7bf, INOX=0xc1d3d3, BRILHO=0xe4ecec;
const BASE=0x365653, QUADRO=0x263c40, CINZA=0x647b80, FOSCO=0x567477;
const VIDRO=0x93d7e0, AMBAR=0xe6ae57, AGUA=0x3d9ba7, LED=0x55ab98;
const INOX_FOSCO=0xa7b0b0, GRAFITE=0x1b2225, ROSETA=0xc8d3d3;
const TAU=2*Math.PI;

export function criarModeloUpstream(id) {
  const nomes = {
    'biorreator-industrial':'Biorreator industrial em corte',
    'biorreator-uso-unico':'Biorreator de uso único',
    'seed-train':'Propagação em série • conjuntos demonstrativos',
    'preparo-meio':'Tanque misturador para preparo de meio',
    'esterilizacao':'Estação de esterilização • autoclave e trocador',
    'scada':'Console SCADA e expositor de sondas',
  };
  const g = new T.Group(); g.name = nomes[id] || 'Expositor upstream';
  const mats = new Map();
  const cx = new T.BoxGeometry(1,1,1);
  let mover = () => {};
  const pilotos = [], barrasVisor=[];
  function mat(cor,tipo='metal') {
    const k=tipo+cor;
    if(!mats.has(k)){
      mats.set(k,new T.MeshStandardMaterial({color:cor,
        ...(tipo==='vidro' ? {side:T.DoubleSide, transparent:true, opacity:.33, roughness:.27,depthWrite:false}
          :tipo==='luz'? {emissive:cor, emissiveIntensity:.21,roughness:.45}
          :tipo==='metal'? {metalness:.43,roughness:.32}
          :{roughness:.68}),
      }));
    }
    return mats.get(k);
  }
  function inserir(p,geo,n,x,y,z,c,tipo){
    const o = new T.Mesh(geo,c?.isMaterial?c:mat(c,tipo));o.name=n;o.position.set(x,y,z);p.add(o);return o;
  }
  function box(p,n,x,y,z,w,h,d,c,tipo){
    const o=inserir(p,cx,n,x,y,z,c,tipo);o.scale.set(w,h,d);return o;
  }
  function cyl(p,n,x,y,z,r,h,c,tipo,base=r,ini=0,arco=TAU){
    return inserir(p,new T.CylinderGeometry(r,base,h,22,1,arco<TAU,ini,arco),n,x,y,z,c,tipo);
  }
  function anel(p,n,x,y,z,r,esp,c,arco=TAU){
    return inserir(p,new T.TorusGeometry(r,esp,7,arco===TAU?28:22,arco),n,x,y,z,c);
  }
  function junta(p,n,x,y,z,r,esp,c,t0=0,arco=TAU){
    const o=anel(p,n,x,y,z,r,esp,c,arco);o.rotation.set(Math.PI/2,0,t0);return o;
  }
  function grupo(p,n,x=0,y=0,z=0){
    const o=new T.Group();o.name=n;o.position.set(x,y,z);p.add(o);return o;
  }
  function tubo(p,n,pontos,r,c){
    const vertices=pontos.map(a=>new T.Vector3(...a));
    const curva=new T.CurvePath();
    for(let i=1;i<vertices.length;i++)curva.add(new T.LineCurve3(vertices[i-1],vertices[i]));
    for(let i=0;i<curva.curves.length;i++)
      inserir(p,new T.TubeGeometry(curva.curves[i],1,r,7,false),n,0,0,0,c);
    for(const [x,y,z] of pontos.slice(1,-1))
      inserir(p,new T.SphereGeometry(r,8,5),n,x,y,z,c);
  }
  function parafusos(p,x,y,z,w,h,r=.012){
    for(const sx of [-1,1])for(const sy of [-1,1]){
      const o=cyl(p,'Parafuso de fixação',x+sx*w/2,y+sy*h/2,z,r,.013,CINZA);
      o.rotation.x=Math.PI/2;
    }
  }
  // Recortes arredondados em vez de decalques sobre chapas fechadas.
  function retangulo(path, w, h, r){
    const l=-w/2,b=-h/2,f=w/2,t=h/2;
    path.moveTo(l+r,b);path.lineTo(f-r,b);path.quadraticCurveTo(f,b,f,b+r);
    path.lineTo(f,t-r);path.quadraticCurveTo(f,t,f-r,t);path.lineTo(l+r,t);
    path.quadraticCurveTo(l,t,l,t-r);path.lineTo(l,b+r);path.quadraticCurveTo(l,b,l+r,b);
    return path;
  }
  function placa(p,n,x,y,z,w,h,d,r,cor,janela=null,tipo){
    const sh=retangulo(new T.Shape(),w,h,r);
    if(janela) sh.holes.push(retangulo(new T.Path(),...janela));
    return inserir(p,new T.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false,curveSegments:5}),n,x,y,z-d/2,cor,tipo);
  }
  // Ondas abstratas limitadas ao trocador em exposição. Não há vapor saindo da autoclave.
  // Cada onda reaproveita a mesma malha pequena e nunca é atualizada com efeitos desativados.
  function calorVisual(p,x,y,z){
    const faixas=[];
    for(let i=0;i<4;i++){
      const geo=new T.BufferGeometry(), pos=new Float32Array(14*2*3), indices=[];
      geo.setAttribute('position',new T.BufferAttribute(pos,3));
      for(let j=0;j<13;j++){const k=j*2;indices.push(k,k+1,k+2,k+1,k+3,k+2);}
      geo.setIndex(indices);
      const m=new T.MeshBasicMaterial({color:i%2?0xffbc76:0xffdf9e,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide});
      const o=inserir(p,geo,'Onda térmica de demonstração',x+(i-1.5)*.085,y,z+i*.017,m);
      o.frustumCulled=false;o.visible=false;faixas.push({o,geo,pos,m});
    }
    return (visivel,t)=>{
      faixas.forEach(({o,geo,pos,m},i)=>{
        o.visible=visivel;if(!visivel)return;
        const fase=(t*.79+i*.25)%1;
        m.opacity=.12+.42*Math.sin(Math.PI*fase);
        for(let j=0;j<14;j++){
          const u=j/13, w=.007+.012*Math.sin(Math.PI*u);
          const xx=.025*Math.sin(u*8+t*4+i*.96)+.028*u;
          const yy=fase*.16+u*.20;
          const k=j*6;
          pos.set([xx-w,yy,u*.019,xx+w,yy,u*.019],k);
        }
        geo.attributes.position.needsUpdate=true;
      });
    };
  }
  function faceTela(p,n,x,y,z,w,h){
    if(!globalThis.document)return ()=>{};
    const cv=document.createElement('canvas');cv.width=512;cv.height=280;
    const ctx=cv.getContext('2d');if(!ctx)return ()=>{};
    const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;
    inserir(p,new T.PlaneGeometry(w,h),n,x,y,z,new T.MeshBasicMaterial({map:tex}));
    let ultimo='';
    return (aberto,on,t,efeitos=true)=>{
      // Um único redraw limitado para a tela, sem refazer texturas e sem valores operacionais.
      const tick=on&&efeitos?Math.floor(t*10):0;
      const assinatura=[aberto,on,tick,efeitos].join('|');if(assinatura===ultimo)return;ultimo=assinatura;
      ctx.fillStyle=on?'#122f35':'#172629';ctx.fillRect(0,0,512,280);
      ctx.fillStyle=on?'#286769':'#263e3f';ctx.fillRect(0,0,512,55);
      ctx.font='bold 30px sans-serif';ctx.fillStyle='#e7fffc';
      ctx.fillText(on?'SUPERVISÃO ATIVA':'SUPERVISÃO EM ESPERA',19,38);
      ctx.font='bold 15px sans-serif';ctx.fillStyle=aberto?'#ffe0a7':'#c1dcda';
      ctx.fillText(aberto?'GABINETE ABERTO':'EXPOSITOR DIDÁTICO',20,77);
      ctx.strokeStyle='#365b62';ctx.lineWidth=1;
      for(let k=0;k<6;k++){ctx.beginPath();ctx.moveTo(20,93+k*27);ctx.lineTo(325,93+k*27);ctx.stroke();}
      for(let k=0;k<7;k++){ctx.beginPath();ctx.moveTo(23+k*50,91);ctx.lineTo(23+k*50,230);ctx.stroke();}
      ctx.strokeStyle=on?'#81f4db':'#759b96';ctx.lineWidth=on?4:2;
      ctx.beginPath();
      const relogio=efeitos?t:0;
      for(let i=0;i<24;i++){
        const xx=20+i*13.2;
        const yy=on?163+(Math.sin(i*.63-relogio*4)*.57+Math.sin(i*1.23+relogio*.61)*.38)*48:179;
        if(i)ctx.lineTo(xx,yy);else ctx.moveTo(xx,yy);
      }
      ctx.stroke();
      if(on&&efeitos){
        const xx=24+(tick*12)%300;
        ctx.fillStyle='#62ffe82c';ctx.fillRect(xx-6,91,12,140);
        ctx.fillStyle='#8ffff3';ctx.fillRect(xx-1,91,2,140);
      }
      for(const [i,k] of ['SONDAS','SINAL','DEMONSTRAÇÃO'].entries()){
        const yy=93+i*52,aceso=on&&(tick+i*3)%22<14;
        ctx.fillStyle=aceso?'#357f75':'#2d494e';ctx.fillRect(345,yy,147,39);
        ctx.fillStyle=aceso?'#c2ffdd':'#789e9b';ctx.fillRect(353,yy+8,6,24);
        ctx.fillStyle='#edf6f4';ctx.font='bold 13px sans-serif';ctx.fillText(k,367,yy+25);
      }
      ctx.fillStyle='#b3cfcd';ctx.font='14px sans-serif';ctx.fillText('GRÁFICO ILUSTRATIVO · SEM ESCALA',20,258);
      tex.needsUpdate=true;
    };
  }
  function fundacao(w,d) {
    box(g,'Estrado estrutural',0,.045,0,w,.09,d,BASE);
    for(const x of [-1,1])for(const z of [-1,1])
      box(g,'Pé integrado à base',x*(w/2-.063),.017,z*(d/2-.063),.105,.034,.102,QUADRO,'fosco');
  }
  function visor(p,n,x,y,z,w,h) {
    box(p,'Carcaça do visor',x,y,z,w,h,.057,QUADRO,'fosco');
    box(p,'Moldura do visor',x,y+.01,z+.03,w*.88,h*.70,.013,FOSCO);
    box(p,n,x,y+.01,z+.04,w*.82,h*.59,.012,0x183331,'fosco');
    const faixa=box(p,'Linha de identificação do display',x-w*.16,y+h*.14,z+.048,w*.40,h*.08,.007,LED,'luz');
    const pt=box(p,'Luz de demonstração',x+w*.33,y-h*.29,z+.035,w*.083,h*.10,.013,AMBAR,
      'luz');
    pt.material=pt.material.clone();pilotos.push(pt);
    const trilhas=[];
    for(let i=0;i<5;i++){
      trilhas.push(box(p,'Barra gráfica sem escala',x+(i-2)*w*.13,y-h*.04,z+.05,w*.061,h*(.12+.021*i),.009,i%2?GELO:AGUA,'luz'));
    }
    barrasVisor.push({trilhas,h});
    return {trilhas,faixa};
  }
  function flange(p,n,x,y,z,r,cor=FOSCO){
    const o=cyl(p,n,x,y,z,r,.043,cor);return o;
  }
  function motor(p,x,y,z,r){
    cyl(p,'Flange do motor',x,y-.036,z,r*1.18,.052,CINZA);
    cyl(p,'Motor blindado',x,y+.034,z,r,.112,QUADRO);
    cyl(p,'Capa do motor',x,y+.106,z,r*.91,.032,AZUL);
    for(let i=0;i<8;i++){
      const a=i*TAU/8;
      const v=box(p,'Aleta do motor',x+Math.cos(a)*r,y+.034,z+Math.sin(a)*r,.029,.095,.013,FOSCO);
      v.rotation.y=-a;
    }
  }
  function perna(p,x,z,y,cor=CINZA){
    box(p,'Coluna de apoio',x,y/2+.084,z,.044,y,.048,cor);
    box(p,'Sapata aparafusada',x,.102,z,.073,.026,.072,QUADRO);
  }
  function tanque(p,x,z,r,h,{corte=false,alto=false}={}){
    const o=grupo(p,'Conjunto do vaso',x,0,z);
    const b=.29*r/.32+.20;
    const c=b+h/2;
    const topo=b+h;
    const arco=TAU-1.43, inicio=.715;
    for(const v of [[-.68,.55],[.68,.55],[-.64,-.64],[.64,-.64]])perna(o,v[0]*r,v[1]*r,b-.085);
    cyl(o,'Fundo abaulado',0,b-.05,0,r,.125,GELO,'metal',r*.63);
    cyl(o,'Corpo de inox',0,c,0,r,h,INOX,'metal',r,corte?inicio:0,corte?arco:TAU);
    cyl(o,'Camisa térmica externa',0,c-.02,0,r+.027,h*.72,AZUL,'metal',r+.027,corte?inicio:0,corte?arco:TAU);
    if(corte){
      for(const a of [inicio,TAU-inicio])for(const k of [-1,1]){
        const y = c+k*h*.35;
        flange(o,'União entre casco e camisa',Math.sin(a)*(r+.013),y,Math.cos(a)*(r+.013),.025);
      }
      for(const y of [c-h*.355,c+h*.32])for(const a of [1.62,3.14,4.63]){
        const trim=box(o,'Cinta de união da camisa',Math.sin(a)*(r+.012),y,Math.cos(a)*(r+.012),.079,.028,.036,CINZA);
        trim.rotation.y=a;
      }
    }else{
      junta(o,'Solda de acabamento',0,c+h*.36,0,r+.016,.013,GELO);
      junta(o,'Solda de acabamento',0,c-h*.38,0,r+.016,.013,GELO);
    }
    cyl(o,'Tampa sanitária abaulada',0,topo+.036,0,r*.74,.088,BRILHO,'metal',r);
    junta(o,'Flange superior',0,topo+.001,0,r*.975,.015,CINZA);
    motor(o,0,topo+.145,0,r*.29);
    if(alto){
      const visorO=visor(o,'Visor em caixa solidária',r+.15,c+.11,.08,.24,.148);
      tubo(o,'Braço do visor',[[r*.86,c+.09,.11],[r+.06,c+.09,.11],[r+.15,c+.09,.11]],.014,CINZA);
      tubo(o,'Sonda expositiva',[[r+.05,c-.20,.1],[r+.08,topo+.09,.1],[r*.32,topo+.09,.1],[r*.32,topo+.03,.1]],.017,INOX);
      if(corte){
        const eixo=grupo(o,'Eixo e impelidores');
        cyl(eixo,'Eixo do agitador',0,c+.012,0,.019,h+.06,CINZA);
        for(const y of [b+h*.26,b+h*.56]){
          cyl(eixo,'Cubo do impelidor',0,y,0,.057,.043,GELO);
          for(let i=0;i<4;i++){
            const a=i*TAU/4, o=box(eixo,'Pá do impelidor',Math.cos(a)*r*.40,y,Math.sin(a)*r*.40,r*.63,.039,.041,INOX);
            o.rotation.set(.19,-a,.10);
          }
        }
        junta(o,'Difusor anelar',0,b+.035,0,r*.69,.017,CINZA);
        for(let i=0;i<10;i++){
          const a=i*TAU/10;
          cyl(o,'Orifício ilustrativo do difusor',Math.sin(a)*r*.69,b+.057,Math.cos(a)*r*.69,.012,.02,BRILHO);
        }
        const escudo=grupo(o,'Proteção articulada',-.228,0,r*.77);
        box(escudo,'Acrílico preso à moldura de segurança da maquete',.228,c,0,.456,h*.84,.018,VIDRO,'vidro');
        for(const yy of [c-h*.43,c+h*.43])box(escudo,'Moldura da proteção',.228,yy,0,.475,.023,.025,CINZA);
        for(const xx of [0,.456])box(escudo,'Montante da proteção',xx,c,0,.024,h*.86,.025,CINZA);
        box(escudo,'Puxador de inspeção',.429,c-.088,.025,.045,.10,.023,AMBAR);
        for(const yy of [c-h*.30,c+h*.30])box(o,'Suporte de dobradiça',-.229,yy,r*.70,.074,.050,.093,QUADRO);
        mover=(v,t,on)=>{
          escudo.rotation.y=-v*1.14; if(on)eixo.rotation.y=t*1.31;
          visorO.trilhas.forEach((b,i)=>b.scale.y=.018+.014*(on ? (1+Math.sin(t*2+i))/2 : .4));
        };
      }
    }
    return {o,topo,b,r,c};
  }
  if(id==='biorreator-industrial'){
    fundacao(1.18,.83);
    const v=tanque(g,-.105,-.026,.328,.69,{corte:true,alto:true});
    // Silhueta do vaso num skid e torre de instrumentos separada, como nas fotos de referência.
    box(g,'Coluna traseira do skid',.430,.490,-.236,.155,.806,.121,INOX_FOSCO);
    box(g,'Base dobrada da coluna',.430,.107,-.236,.217,.049,.176,QUADRO);
    box(g,'Gabinete técnico independente',.430,.520,-.184,.177,.414,.135,INOX_FOSCO);
    placa(g,'Tampa de acesso ao gabinete',.430,.518,-.111,.152,.367,.021,.012,BRILHO);
    parafusos(g,.430,.518,-.093,.123,.319,.008);
    for(const y of [.33,.37,.41])box(g,'Fenda escura no painel metálico',.432,y,-.094,.100,.009,.006,GRAFITE);
    tubo(g,'Conduíte visível até a torre',[[.390,.718,-.165],[.390,v.topo+.064,-.165],[v.o.position.x+.188,v.topo+.064,-.165],[v.o.position.x+.188,v.topo+.033,-.111]],.011,ROSETA);
    for(const y of [.434,.544,.654]){
      const p=cyl(g,'Tampa facetada de ligação lateral',v.o.position.x-.307,y,-.104,.033,.053,CINZA);
      p.rotation.z=Math.PI/2;
    }
  }else if(id==='biorreator-uso-unico'){
    fundacao(1.03,.75);
    const estrutura=grupo(g,'Rack com bolsa e selo');
    for(const x of [-.326,.326])for(const z of [-.254,.254])perna(estrutura,x,z,1.078,AZUL);
    for(const y of [.234,1.167])for(const z of [-.254,.254])box(estrutura,'Travessa do rack',0,y,z,.69,.053,.044,CINZA);
    for(const y of [.234,1.167])for(const x of [-.326,.326])box(estrutura,'Travessa lateral',x,y,0,.05,.046,.51,CINZA);
    box(estrutura,'Bandeja de apoio sanitário',0,.270,0,.66,.079,.55,GELO);
    const suporte=cyl(estrutura,'Carcaça inox do suporte curvo da bolsa',0,.732,-.037,.329,.807,INOX_FOSCO,'metal',.329,.715,TAU-1.43);
    suporte.material=suporte.material.clone();suporte.material.side=T.DoubleSide;
    junta(estrutura,'Aro inferior da carcaça',0,.331,-.037,.325,.010,GELO);
    junta(estrutura,'Aro superior da carcaça',0,1.118,-.037,.325,.010,ROSETA);
    // Visor alto com raios arredondados, mantendo a bolsa e suas costuras visíveis.
    const portinhola=grupo(estrutura,'Conjunto articulado do visor da bolsa',-.181,0,.239);
    placa(portinhola,'Portinhola inox com recorte arredondado',.181,.723,0,.397,.749,.025,.054,ROSETA,[.286,.630,.044]);
    placa(portinhola,'Vedação escura do visor vertical',.181,.723,.016,.320,.659,.014,.047,GRAFITE,[.282,.622,.039]);
    placa(portinhola,'Visor vertical translúcido',.181,.723,.024,.295,.633,.007,.040,VIDRO,null,'vidro');
    parafusos(portinhola,.181,.724,.023,.353,.681,.008);
    box(portinhola,'Apoio do fecho do visor',.366,.744,.030,.039,.085,.031,CINZA);
    for(const y of [.491,.960]){
      box(estrutura,'Suporte fixo da dobradiça',-.245,y,.221,.139,.046,.058,CINZA);
      cyl(portinhola,'Pino aparente da dobradiça',-.001,y,0,.019,.062,ROSETA);
    }
    const b=grupo(estrutura,'Bolsa flexível de uso único',0,.715,0);
    const f=new T.Shape();
    f.moveTo(-.238,-.34); f.quadraticCurveTo(-.267,-.321,-.26,-.225);
    f.lineTo(-.255,.271);f.quadraticCurveTo(-.235,.357,-.169,.365);
    f.lineTo(.171,.365); f.quadraticCurveTo(.235,.357,.255,.271);
    f.lineTo(.260,-.225);f.quadraticCurveTo(.267,-.321,.238,-.34); f.closePath();
    inserir(b,new T.ExtrudeGeometry(f,{depth:.145,bevelEnabled:true,bevelThickness:.055,bevelSize:.029,bevelSegments:3,curveSegments:6,steps:1}),'Corpo flexível translúcido',0,0,-.072,VIDRO,'vidro');
    for(const x of [-.197,0,.197]){
      box(b,'Selo superior da bolsa',x,.346,.004,.110,.043,.172,BRILHO,'fosco');
      flange(b,'Porta da bolsa',x,.388,.004,.024,INOX);
      tubo(estrutura,'Mangueira ilustrativa',[[x,1.101,.004],[x,1.23,.004],[x*.87,1.23,-.254],[x*.87,1.178,-.254]],.009,BRILHO);
    }
    box(b,'Reforço inferior da bolsa',0,-.333,0,.47,.033,.172,BRILHO,'fosco');
    for(const x of [-.23,.23])box(b,'Costura lateral',x,.014,.16,.018,.60,.010,BRILHO,'fosco');
    placa(estrutura,'Painel técnico inferior do suporte',0,.170,.271,.521,.188,.032,.025,INOX_FOSCO);
    visor(estrutura,'Leitura ilustrativa',0,.172,.289,.27,.094);
    mover=(v,t,on)=>{
      portinhola.rotation.y=-v*1.10;
      b.rotation.y=on?Math.sin(t*2)*.018:0;
      b.rotation.z=on?Math.sin(t*1.7)*.012:0;
      b.scale.x=on?1+.038*Math.sin(t*2.9):1;
      b.scale.z=on?1+.085*Math.sin(t*2.9):1;
    };
  }else if(id==='seed-train'){
    fundacao(1.64,.72);
    const a=[tanque(g,-.555,-.091,.139,.277),tanque(g,-.152,-.091,.177,.40),tanque(g,.396,-.091,.247,.56)];
    a.forEach((v,i)=>{
      box(v.o,'Suporte de identificação da etapa',0,.213,v.r+.06,.197,.091,.064,QUADRO);
      const p=box(v.o,'Identificador luminoso de estágio',0,.214,v.r+.097,.10+.023*i,.027,.01,LED,'luz');
      p.material=p.material.clone();pilotos.push(p);
    });
    for(let i=0;i<2;i++){
      const v=a[i], n=a[i+1], y=n.topo+.15;
      const x=v.o.position.x,nx=n.o.position.x;
      tubo(g,'Interligação visual entre os vasos',[[x+.055,v.topo+.05,-.155],[x+.055,y,-.155],[nx-.092,y,-.155],[nx-.092,n.topo+.04,-.155]],.014,CINZA);
      const u=flange(g,'União da tubulação', (x+nx)/2, y,-.155,.028,AZUL);u.rotation.z=Math.PI/2;
    }
    box(g,'Base da canaleta de observação',0,.128,.238,1.38,.076,.103,INOX_FOSCO);
    box(g,'Canaleta fechada atrás do visor',0,.177,.194,1.38,.107,.038,QUADRO);
    tubo(g,'Barra visual sob o visor da série',[[-.618,.189,.242],[.618,.189,.242]],.011,GELO);
    for(const x of [-.555,-.152,.396])flange(g,'Conector visível na barra',x,.189,.243,.025,CINZA);
    const escotilha=grupo(g,'Escotilha comum de inspeção',0,.233,.287);
    placa(escotilha,'Quadro da escotilha',0,-.047,0,1.36,.112,.022,.018,ROSETA,[1.285,.072,.014]);
    placa(escotilha,'Faixa transparente da escotilha',0,-.047,.002,1.295,.077,.012,.014,VIDRO,null,'vidro');
    box(escotilha,'Pega da escotilha',0,-.088,.027,.108,.033,.031,CINZA);
    for(const x of [-.576,.576]){
      box(g,'Chapinha de fixação da dobradiça',x,.225,.243,.068,.030,.076,QUADRO);
      const o=cyl(escotilha,'Pino da escotilha',x,0,0,.013,.084,GELO);o.rotation.z=Math.PI/2;
    }
    const sinais=[];
    for(let i=0;i<12;i++){
      const o=box(g,'Segmento luminoso preso à canaleta',-.57+i*.104,.189,.254,.061,.017,.009,LED,'luz');
      o.material=o.material.clone(); sinais.push(o);
    }
    mover=(v,t,on,efeitos)=>{
      escotilha.rotation.x=-v*1.43;
      pilotos.forEach((p,i)=>p.visible=!on||Math.sin(t*2.2-i*.9)>-.6);
      sinais.forEach((o,i)=>{
        const estaNoFluxo=((Math.floor(t*7)-i)%12+12)%12<3;
        o.material.emissiveIntensity=on?(efeitos?(estaNoFluxo?1.2:.21):.55):.12;
      });
    };
  }else if(id==='preparo-meio'){
    fundacao(1.24,.87);
    const v=grupo(g,'Tanque de preparo de meio em corte',-.112,0,-.052);
    const r=.322, baixo=.371, alto=.885, meio=(baixo+alto)/2;
    const abertura=.92, face=.27, inicio=face+abertura/2, arco=TAU-abertura;
    for(const [x,z] of [[-.268,-.172],[.268,-.172],[-.201,.194],[.205,.205]])perna(v,x,z,.299);
    cyl(v,'Fundo inclinado do vaso',0,.342,0,r,.091,INOX,'metal',.180);
    const corpo=cyl(v,'Parede interna de inox em corte',0,meio,0,r,alto-baixo,INOX,'metal',r,inicio,arco);
    corpo.material=corpo.material.clone();corpo.material.side=T.DoubleSide;
    const camisa=cyl(v,'Camisa externa de inox escovado',0,.619,0,r+.028,.363,INOX_FOSCO,'metal',r+.028,inicio,arco);
    camisa.material=camisa.material.clone();camisa.material.side=T.DoubleSide;
    for(const a of [inicio,inicio+arco]){
      const borda=box(v,'Borda protegida da vista em corte',Math.sin(a)*(r+.011),meio,Math.cos(a)*(r+.011),.047,alto-baixo+.006,.022,AZUL);
      borda.rotation.y=a+Math.PI/2;
    }
    // O fundo da cuba, a placa superior e o bocal não tampam a passagem.
    const furo=grupo(v,'Colar e tampa da boca de carga',0,0,.060);
    const anular=(p,n,y,ra,ri,d,cor)=>{
      const f=new T.Shape();f.absarc(0,0,ra,0,TAU,false);
      const vazio=new T.Path();vazio.absarc(0,0,ri,0,TAU,true);f.holes.push(vazio);
      const placa=inserir(p,new T.ExtrudeGeometry(f,{depth:d,bevelEnabled:false,curveSegments:15}),n,0,y,0,cor);
      placa.rotation.x=-Math.PI/2;return placa;
    };
    // Colar superior maior deslocado apenas no furo, mantendo o centro da carcaça.
    const conv=new T.Shape();conv.absarc(0,0,r+.014,0,TAU,false);
    const espaco=new T.Path();espaco.absarc(0,-.060,.163,0,TAU,true);conv.holes.push(espaco);
    const sup=inserir(v,new T.ExtrudeGeometry(conv,{depth:.047,bevelEnabled:false,curveSegments:17}),'Placa superior com abertura vazada',0,.878,0,BRILHO);
    sup.rotation.x=-Math.PI/2;
    anular(furo,'Parede interna da boca de carga',.925,.182,.163,.038,INOX_FOSCO);
    const parede=cyl(furo,'Garganta vazada até o interior do tanque',0,.870,0,.163,.110,QUADRO,'metal',.163,.001,TAU-.002);
    parede.material=parede.material.clone();parede.material.side=T.DoubleSide;
    junta(furo,'Aro inferior escovado da garganta',0,.818,0,.163,.006,GELO);
    anular(furo,'Flange superior da boca de carga',.955,.203,.166,.021,GELO);
    junta(furo,'Junta de vedação',0,.977,0,.183,.009,QUADRO);
    for(let i=0;i<8;i++){
      const a=i*TAU/8;cyl(furo,'Fixação do flange',.191*Math.sin(a),.977,.191*Math.cos(a),.008,.014,CINZA);
    }
    for(const x of [-.084,.084])box(furo,'Berço fixo da dobradiça',x,.962,-.212,.068,.058,.074,CINZA);
    const tampa=grupo(furo,'Tampa da boca de inspeção',0,.994,-.204);
    cyl(tampa,'Tampa de inox com lábio de vedação',0,.021,.204,.198,.035,BRILHO,'metal',.200);
    junta(tampa,'Guarnição de aço da tampa',0,.043,.204,.174,.010,ROSETA);
    for(const x of [-.086,.086]){
      box(tampa,'Orelha da dobradiça soldada à tampa',x,.011,.029,.058,.030,.072,GELO);
      const pino=cyl(tampa,'Pino transversal da dobradiça',x,0,0,.019,.089,CINZA);
      pino.rotation.z=Math.PI/2;
    }
    for(const x of [-.055,.055])box(tampa,'Base do puxador',x,.060,.314,.023,.038,.025,CINZA);
    box(tampa,'Puxador saliente de inspeção',0,.083,.314,.135,.033,.027,AMBAR);
    // Motor inferior e conjunto de mistura observável pela abertura frontal.
    motor(v,0,.214,0,.092);
    const eixo=grupo(v,'Eixo do misturador');
    cyl(eixo,'Eixo acoplado pela base',0,.520,0,.022,.371,CINZA);
    for(const y of [.491,.637]){
      cyl(eixo,'Cubo do rotor',0,y,0,.053,.058,GELO);
      for(let i=0;i<4;i++){
        const a=i*TAU/4;
        const p=box(eixo,'Pá larga do misturador demonstrativo',Math.cos(a)*.139,y,Math.sin(a)*.139,.173,.052,.074,i%2?BRILHO:AMBAR);
        p.rotation.set(.33,-a,.15);
        const ponta=box(eixo,'Marca de inspeção na ponta da pá',Math.cos(a)*.212,y,Math.sin(a)*.212,.040,.057,.079,AMBAR,'luz');
        ponta.rotation.y=-a;
      }
    }
    const amostra=grupo(v,'Superfície ilustrativa da mistura');
    cyl(amostra,'Líquido cenográfico de fundo',0,.388,0,r*.90,.051,0x478f85,'vidro');
    const faixas=[];
    for(let i=0;i<5;i++){
      const f=anel(amostra,'Traço animado de circulação',0,.425+i*.020,0,.075+i*.038,.008,i%2?LED:AZUL,Math.PI*.65);
      f.rotation.set(-Math.PI/2,0,i*1.08);faixas.push(f);
    }
    perna(g,.410,.164,.33);box(g,'Pedestal do comando',.410,.229,.164,.191,.279,.161,AZUL);
    const dash=visor(g,'Painel do tanque',.410,.458,.199,.321,.174);
    tubo(g,'Conduíte do comando',[[.403,.392,.174],[.403,.223,.174],[.187,.223,.174],[.187,.403,.174]],.015,CINZA);
    mover=(v,t,on,efeitos)=>{
      tampa.rotation.x=-v*1.64;
      if(on)eixo.rotation.y=t*3.4;
      amostra.rotation.y=on&&efeitos?-t*2.26:0;
      faixas.forEach((f,i)=>{f.visible=on&&efeitos;if(f.visible)f.position.y=.425+i*.020+.010*Math.sin(t*4+i);});
      dash.trilhas.forEach((b,i)=>{b.scale.y=.016+(on?.044:.005)*(1+Math.sin(t*5-i))/2;});
    };
  }else if(id==='esterilizacao'){
    fundacao(1.65,.92);
    const a=grupo(g,'Autoclave de exposição',-.352,0,-.065);
    box(a,'Gabinete industrial de chapas inox',0,.245,-.019,.747,.342,.606,INOX_FOSCO);
    placa(a,'Chapa frontal inferior removível',-.098,.245,.286,.483,.282,.019,.027,INOX);
    for(const x of [-.315,.133,.303])box(a,'Junção vertical de painéis',x,.238,.297,.005,.288,.006,GRAFITE);
    // Contorno frontal alto, dividido em módulos, sem bloquear a câmara demonstrativa.
    for(const x of [-.344,.344])box(a,'Montante da fachada da esterilizadora',x,.715,.073,.063,.615,.412,INOX_FOSCO);
    box(a,'Testeira inox da fachada',0,1.021,.067,.746,.084,.443,INOX);
    placa(a,'Acesso vertical do módulo de controle',.340,.750,.286,.100,.442,.016,.012,ROSETA);
    const painel=visor(a,'HMI no alto da fachada',.200,1.074,.267,.281,.137);
    const farol=box(a,'Sinal luminoso dominante na fachada',-.175,1.028,.295,.126,.036,.015,AMBAR,'luz');
    farol.material=farol.material.clone();
    for(const y of [.846,.900]){const bot=cyl(a,'Comando protegido da fachada',.344,y,.302,.022,.021,QUADRO);bot.rotation.x=Math.PI/2;}
    const flangeEmerg=cyl(a,'Roseta âmbar de comando',.344,.791,.310,.031,.015,AMBAR);flangeEmerg.rotation.x=Math.PI/2;
    const botEmerg=cyl(a,'Botão cenográfico vermelho',.344,.791,.322,.019,.023,0xb3493d);botEmerg.rotation.x=Math.PI/2;
    box(a,'Tampo do móvel',0,.399,0,.705,.038,.615,GELO);
    const c=cyl(a,'Câmara interna oca',0,.699,0,.275,.483,INOX,'metal',.275,0,TAU-.0001);
    c.rotation.x=Math.PI/2; c.material=c.material.clone();c.material.side=T.DoubleSide;
    const fundo=cyl(a,'Fundo fechado da câmara',0,.699,-.225,.273,.043,GELO);fundo.rotation.x=Math.PI/2;
    for(const y of [.576,.674]){
      box(a,'Prateleira mesh da autoclave',0,y,.002,.34,.021,.431,CINZA);
      for(const x of [-.158,.158])
        box(a,'Trilho interno',x,y+.019,0,.021,.028,.438,BRILHO);
    }
    const bandeja=grupo(a,'Bandeja que avança sobre guias',0,.611,.021);
    box(bandeja,'Estrado da bandeja deslizante',0,0,0,.274,.027,.344,BRILHO);
    for(const z of [-.165,.165])box(bandeja,'Rebordo da bandeja',0,.014,z,.274,.045,.019,GELO);
    for(const x of [-.127,.127])box(bandeja,'Guias laterais da bandeja',x,.006,0,.018,.029,.349,AZUL);
    for(const x of [-.080,0,.080]){
      cyl(bandeja,'Ampola de exposição selada',x,.056,-.025,.017,.074,VIDRO,'vidro');
      cyl(bandeja,'Tampa visual da ampola',x,.102,-.025,.017,.020,AMBAR);
    }
    const luzInterior=box(a,'Faixa iluminada no teto da câmara',0,.902,.008,.188,.018,.247,AMBAR,'luz');
    luzInterior.material=luzInterior.material.clone();
    const saude=anel(a,'Fita de estado na gola da câmara',0,.699,.265,.269,.012,FOSCO);
    saude.material=saude.material.clone();
    anel(a,'Vedação da boca',0,.699,.249,.253,.03,FOSCO);
    const d=grupo(a,'Porta circular articulada',-.258,.699,.252);
    for(const y of [-.132,.132]){
      box(a,'Orelha de dobradiça fixada à fachada',-.290,.699+y,.241,.085,.051,.076,QUADRO);
      cyl(d,'Pino vertical com batentes',0,y,.009,.017,.071,CINZA);
      box(d,'Braço da dobradiça fixado à porta',.071,y,.005,.130,.039,.032,GELO);
    }
    const portaIsolada=cyl(d,'Porta metálica opaca da câmara industrial',.258,0,0,.263,.064,INOX);
    portaIsolada.rotation.x=Math.PI/2;
    const reforco=cyl(d,'Reforço em inox da porta',.258,0,.035,.216,.022,BRILHO);
    reforco.rotation.x=Math.PI/2;
    anel(d,'Guarnição de vedação do lado interno',.258,0,-.036,.233,.010,FOSCO);
    for(const y of [-.094,.094]){
      anel(d,'Puxador circular rebaixado',.420,y,.046,.029,.008,GRAFITE);
      box(d,'Montagem cromada do puxador',.420,y,.054,.056,.015,.02,GELO);
    }
    parafusos(a,0,.260,.294,.55,.135);
    for(const x of [-.26,-.186,-.112])
      box(a,'Entrada de ventilação inferior',x,.234,.301,.055,.008,.009,GRAFITE);
    const tr=grupo(g,'Trocador de calor de placas',.432,0,.045);
    for(const x of [-.21,.21])for(const z of [-.183,.183])perna(tr,x,z,.21);
    box(tr,'Base do trocador',0,.306,0,.525,.078,.412,BASE);
    for(let i=0;i<9;i++){
      box(tr,'Placa estampada do trocador',-.155+i*.039,.535,0,.022,.406,.283,i%2?INOX:GELO);
    }
    for(const x of [-.196,.196]) box(tr,'Placa terminal',x,.543,0,.043,.439,.326,AZUL);
    for(const z of [-.137,.137])for(const y of [.339,.741]){
      const r=cyl(tr,'Tirante da pilha',0,y,z,.010,.479,QUADRO);r.rotation.z=Math.PI/2;
    }
    for(const y of [.448,.642]){
      tubo(tr,'Curva externa do trocador',[[.196,y,.077],[.272,y,.077],[.272,y,.238],[.196,y,.238]],.017,GELO);
      const o=flange(tr,'Flange de conexão',.198,y,.241,.028);o.rotation.z=Math.PI/2;
    }
    // Filete funcional apenas como trilha óptica da demonstração, ligado ao chassi.
    const linhas=[];
    for(const [i,y] of [.414,.653].entries()){
      tubo(tr,'Passagem ilustrativa no painel frontal',[[-.20,y,.171],[.20,y,.171],[.20,y,.225]],.017,GELO);
      for(let k=0;k<8;k++){
        const j=k*.046-.156;
        const ponto=box(tr,'Segmento indicador de circulação',j,y+.001,.186,.035,.019,.015,i?AMBAR:LED,'luz');
        ponto.material=ponto.material.clone();linhas.push([ponto,i,k]);
      }
    }
    const animarCalor=calorVisual(tr,0,.755,.108);
    const quentes=[];
    for(const [z,y] of [[.149,.745],[-.149,.745]]){
      const r=box(tr,'Indicador térmico fixado ao topo',0,y,z,.404,.022,.023,AMBAR,'luz');
      r.material=r.material.clone();quentes.push(r);
    }
    mover=(v,t,on,efeitos,estado)=>{
      d.rotation.y=-v*1.72;
      const camaraAtiva=on&&!estado.inspecao;
      animarCalor(on&&efeitos,t);
      quentes.forEach((o,i)=>{
        o.material.color.setHex(on?0xf6c077:CINZA);
        o.material.emissiveIntensity=on?.9+(efeitos?.32*Math.sin(t*4+i):0):.03;
      });
      const puxar=Math.max(0,Math.min(1,(v-.49)/.51));
      bandeja.position.z=.021+.164*puxar;
      farol.material.emissiveIntensity=camaraAtiva?.95+.39*Math.sin(t*5):estado.inspecao?.36:.08;
      luzInterior.material.emissiveIntensity=camaraAtiva?.92+.43*Math.sin(t*3):v>.15?.38:.07;
      saude.material.color.setHex(camaraAtiva?0xd7a95a:FOSCO);
      saude.material.emissive.setHex(camaraAtiva?0xa35f20:0x000000);
      saude.material.emissiveIntensity=camaraAtiva?(.8+.34*Math.sin(t*5)):0;
      painel.trilhas.forEach((b,i)=>{b.scale.y=.011+(on?.045:.006)*(1+Math.sin(t*5+i))/2;});
      for(const [p,i,k] of linhas){
        const fase=Math.floor(t*8)+(i?k:-k);
        p.material.emissiveIntensity=on?([0,1,2].includes((fase%8+8)%8)?1.4:.18):.08;
      }
    };
  }else if(id==='scada'){
    fundacao(1.57,.71);
    const c=grupo(g,'Console SCADA',-.25,0,-.068);
    box(c,'Painel traseiro do gabinete',0,.482,-.283,.68,.794,.053,BASE);
    for(const x of [-.318,.318])box(c,'Lateral dobrada do gabinete',x,.482,-.110,.050,.794,.376,BASE);
    box(c,'Fundo do armário do controlador',0,.112,-.107,.68,.074,.376,BASE);
    box(c,'Tampo do armário do controlador',0,.853,-.107,.68,.060,.376,BASE);
    box(c,'Módulo fechado acima do CLP',0,.741,-.105,.586,.196,.349,INOX_FOSCO);
    box(c,'Painel fixo lateral direito',.162,.380,.070,.289,.480,.044,BASE);
    const luzesClp=[];
    for(const y of [.258,.415]){
      box(c,'Trilho interno de demonstração',-.152,y,-.118,.284,.038,.023,CINZA);
      for(let i=0;i<3;i++){
        const x=-.242+i*.090;
        box(c,'Módulo cenográfico do CLP',x,y,-.094,.074,.081,.044,0x51626a,'fosco');
        box(c,'Friso de identificação do módulo',x,y+.019,-.067,.065,.013,.013,GELO);
        const l=box(c,'Status no módulo cenográfico',x,y-.008,-.062,.041,.017,.013,LED,'luz');
        l.material=l.material.clone();luzesClp.push(l);
      }
    }
    const porta=grupo(c,'Porta de inspeção do gabinete CLP',-.311,0,.087);
    placa(porta,'Chapa de acesso do CLP',.155,.377,.003,.315,.487,.030,.018,INOX_FOSCO);
    box(porta,'Puxador de inspeção do CLP',.279,.432,.027,.028,.063,.035,CINZA);
    for(const y of [.230,.545])cyl(porta,'Dobradiça dianteira do gabinete',0,y,.008,.013,.059,QUADRO);
    for(const x of [-.325,.325])box(c,'Perfil de acabamento',x,.488,.089,.034,.786,.065,INOX);
    box(c,'Mesa de supervisão',0,.617,.022,.738,.047,.548,INOX);
    box(c,'Coluna de suporte da tela',0,.738,-.191,.089,.239,.071,CINZA);
    // Frente contínua de vidro e moldura fina de alumínio, com suporte e carcaça separados.
    placa(c,'Moldura fina de alumínio do HMI',0,1.032,-.139,.733,.377,.049,.029,ROSETA);
    placa(c,'Frente de vidro escurecida',0,1.032,-.111,.711,.354,.014,.027,GRAFITE);
    const mostrarTela=faceTela(c,'Interface gráfica da exposição (ilustrativa)',0,1.035,-.101,.663,.307);
    const leituras=[];
    for(let i=0;i<5;i++){
      const l=box(c,'Indicador inferior da tela',-.287+i*.081,.867,-.102,.055,.011,.012,GELO,'luz');
      l.material=l.material.clone();leituras.push(l);
    }
    box(c,'Traseira do alojamento do visor',0,1.029,-.184,.626,.306,.077,INOX_FOSCO);
    for(const x of [-.220,.220])box(c,'Pontos de fixação da tela no braço',x,1.030,-.224,.061,.111,.009,QUADRO);
    for(let i=0;i<5;i++){
      box(porta,'Ranhura na porta',.095,.182+i*.031,.021,.100,.012,.007,GRAFITE);
      box(c,'Ranhura do módulo lateral',.248,.182+i*.031,.094,.077,.012,.007,GRAFITE);
    }
    for(let i=0;i<8;i++)box(c,'Tecla didática',-.233+i*.064,.647,.18,.043,.018,.042,QUADRO,'fosco');
    for(let i=0;i<4;i++)box(c,'Tecla de navegação',-.086+i*.064,.647,.239,.042,.018,.032,AZUL,'fosco');
    const s=grupo(g,'Painel de sondas em exposição',.464,0,0);
    for(const x of [-.206,.206])perna(s,x,-.189,.862);
    box(s,'Painel de montagem',0,.661,-.174,.486,.611,.062,FOSCO);
    box(s,'Bandeja inferior das sondas',0,.397,.027,.49,.043,.402,GELO);
    const luzesSondas=[];
    ['pH','Oxigênio dissolvido','Temperatura','Pressão','Espuma','Densidade óptica'].forEach((n,i)=>{
      const x=-.157+(i%3)*.153, y=.51+(i<3?.230:0);
      box(s,'Presilha da sonda '+n,x,y+.081,-.12,.043,.062,.062,CINZA);
      cyl(s,'Corpo da sonda '+n,x,y,-.094,.021,.138,i%2?BRILHO:INOX);
      cyl(s,'Cabeça da sonda '+n,x,y+.079,-.094,.028,.028,[AZUL,LED,AMBAR][i%3]);
      const l=box(s,'Status da sonda '+n,x,y+.080,-.055,.045,.013,.013,[AZUL,LED,AMBAR][i%3],'luz');
      l.material=l.material.clone();luzesSondas.push(l);
      const o=cyl(s,'Ponta demonstrativa '+n,x,y-.091,-.094,.009,.052,BRILHO);
      if(i===5)o.rotation.z=.13;
    });
    mover=(v,t,on,efeitos)=>{
      porta.rotation.y=-v*1.49;
      mostrarTela(v>.48,on,t,efeitos);
      leituras.forEach((b,i)=>{
        b.material.emissiveIntensity=on?.74+.33*Math.sin(t*4.2+i*.79):.15;
      });
      luzesClp.forEach((b,i)=>{b.material.emissiveIntensity=on?.79+.35*Math.sin(t*3.5+i*.79):v*.30;});
      luzesSondas.forEach((b,i)=>{b.material.emissiveIntensity=on?.78+.48*Math.sin(t*4.2-i*.85):.11;});
    };
  }else{
    throw new RangeError('Identificador de upstream desconhecido: '+id);
  }
  const atualizar=(abertura=0,t=0,ativo=false,{efeitos=true,abrindo=false}={})=>{
    const v=T.MathUtils.clamp(Number(abertura)||0,0,1);
    const estado=estadoOperacaoFarmacia(id,v,ativo,abrindo);
    const {rodando,bloqueio}=estado;
    g.userData.estadoOperacao=bloqueio?'pausada':rodando?'ligada':estado.inspecao?'inspecao':'desligada';
    mover(v,t,rodando,efeitos!==false,estado);
    pilotos.forEach((luz,i)=>{
      luz.material.emissiveIntensity=bloqueio?.39:rodando?.72+.24*Math.sin(t*3.6-i*.77):.13;
    });
    for(const {trilhas,h} of barrasVisor)trilhas.forEach((b,i)=>{
      const altura=h*(rodando?.16+.37*(.5+.5*Math.sin(t*4-i*.68)):(bloqueio?.23:.12));
      b.scale.y=altura;
    });
  };
  atualizar();
  return {g,atualizar};
}

