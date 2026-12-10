import * as T from '../../vendor/three.module.js';
import { estadoOperacaoFarmacia } from './farmacia_operacao.js';

// Exposições cenográficas: indicadores e movimentos ilustram a função visual,
// sem simular operação, fabricar produtos ou fornecer ajustes de equipamentos.
// Referências visuais: GEA (CIP farmacêutico), Syntegon (WFI, isolador,
// liofilizador) e Camfil (carcaça CleanSeal HEPA). Nenhuma imagem incorporada.
const TITULOS = Object.freeze({
  'cip-sip': 'Módulo de higienização CIP/SIP',
  'agua-wfi': 'Módulo demonstrativo de água farmacêutica WFI',
  'hvac-hepa': 'Unidade de tratamento de ar HVAC / HEPA',
  'envase-asseptico': 'Isolador de envase asséptico',
  'liofilizador-industrial': 'Liofilizador industrial de exposição',
});
const C = { aço:0xa7b8ba, borda:0x587277, gelo:0xe4efea, azul:0x368292, transluz:0xb7e1ea, base:0x263c41, inox:0x829c9f, menta:0x68cbb3, cobre:0xb68044, cinza:0x718888, preto:0x101f23, branco:0xedeee3, âmbar:0xf5b960 };
const Y=new T.Vector3(0,1,0);

export function criarModeloUtilidades(id) {
  if (!Object.hasOwn(TITULOS,id)) return null;
  const g=new T.Group();
  g.name=TITULOS[id];g.userData.estacaoUtilidade=id;
  const mat=new Map();
  const caixaGeo=new T.BoxGeometry(1,1,1);
  const cilindroGeo=new T.CylinderGeometry(1,1,1,20);
  const esferaGeo=new T.SphereGeometry(1,16,10);
  const anelGeo=new T.TorusGeometry(1,.12,7,22);
  const grupo=(pai,n,x=0,y=0,z=0)=>{
    const o=new T.Group();o.position.set(x,y,z);o.name=n;pai.add(o);return o;
  };
  function material(c,modo='opaco'){
    const k=modo+':'+c;
    if(!mat.has(k)){
      const opts=modo==='vidro'?{color:c,transparent:true,opacity:.18,depthWrite:false,roughness:.22,side:T.DoubleSide}
        :{color:c,roughness:modo==='metal'?.36:.61,metalness:modo==='metal'?.42:.07};
      mat.set(k,new T.MeshStandardMaterial(opts));
    }
    return mat.get(k);
  }
  function malha(p,n,geo,w,h,d,x,y,z,c,modo){
    const m=new T.Mesh(geo,material(c,modo));m.name=n;
    m.position.set(x,y,z);m.scale.set(w,h,d);if(modo==='vidro')m.renderOrder=3;
    p.add(m);return m;
  }
  const cx=(p,n,w,h,d,x,y,z,c=C.aço,modo='opaco')=>malha(p,n,caixaGeo,w,h,d,x,y,z,c,modo);
  const cil=(p,n,r,h,x,y,z,c=C.aço,modo='metal')=>malha(p,n,cilindroGeo,r,h,r,x,y,z,c,modo);
  const disco=(p,n,r,h,x,y,z,c=C.aço)=>{
    const m=cil(p,n,r,h,x,y,z,c);m.rotation.x=Math.PI/2;return m;
  };
  const tor=(p,n,r,x,y,z,c=C.aço)=>{
    return malha(p,n,anelGeo,r,r,r,x,y,z,c,'metal');
  };
  const globo=(p,n,rx,ry,rz,x,y,z,c=C.aço)=>malha(p,n,esferaGeo,rx,ry,rz,x,y,z,c,'metal');
  function barra(p,n,xa,ya,za,xb,yb,zb,r,c=C.inox){
    const a=new T.Vector3(xa,ya,za),b=new T.Vector3(xb,yb,zb),v=b.clone().sub(a);
    const m=cil(p,n,r,v.length(),(xa+xb)/2,(ya+yb)/2,(za+zb)/2,c);
    m.quaternion.setFromUnitVectors(Y,v.normalize());return m;
  }
  function caminho(p,n,pontos,r,c){
    for(let i=1;i<pontos.length;i++){
      barra(p,n,...pontos[i-1],...pontos[i],r,c);
      if(i<pontos.length-1)globo(p,'União arredondada',r*1.04,r*1.04,r*1.04,...pontos[i],c);
    }
  }
  function parafuso(p,x,y,z){
    return disco(p,'Fixação metálica',.016,.012,x,y,z,C.cinza);
  }
  function base(p,w,d){
    for(const x of [-w/2+.11,w/2-.11])for(const z of [-d/2+.10,d/2-.10]){
      cil(p,'Sapata niveladora',.062,.037,x,.0185,z,C.preto);
      cil(p,'Pé do chassi',.028,.050,x,.045,z,C.inox);
    }
    cx(p,'Chassi inferior',w,.068,d,0,.091,0,C.base);
    cx(p,'Bandeja de apoio',w-.045,.028,d-.036,0,.137,0,C.borda,'metal');
    cx(p,'Friso inferior',w-.055,.025,.014,0,.085,d/2+.003,C.menta);
  }
  function leds(p,x,y,z){
    for(let i=0;i<3;i++)disco(p,'Moldura de indicador',.022,.013,x+i*.063,y,z,C.preto);
    const lamps=[C.âmbar,C.menta,C.azul].map((cor,i)=>{
      const o=disco(p,'Indicador do expositor',.013,.015,x+i*.063,y,z+.010,cor);
      o.material=new T.MeshStandardMaterial({color:cor,emissive:cor,emissiveIntensity:.04,roughness:.44});
      return o.material;
    });
    return (a,t,ativo)=>{
      lamps[0].emissiveIntensity=a>.035?.87:.055;
      lamps[1].emissiveIntensity=ativo?.82+.17*Math.sin(t*4):.12;
      lamps[2].emissiveIntensity=.09;
    };
  }
  function painel(p,x,y,z,w=.28,h=.165,titulo='EXPOSIÇÃO'){
    const suporte=grupo(p,'Painel e suporte',x,y,z);
    cx(suporte,'Gabinete do painel',w+.035,h+.040,.076,0,0,0,C.base);
    cx(suporte,'Moldura frontal',w+.018,h+.020,.017,0,0,.039,C.inox,'metal');
    const frente=cx(suporte,'Tela do painel',w,h,.013,0,0,.050,C.preto);
    let ctx,tex,estadoAnterior=-1;
    if(typeof document!=='undefined'){
      const canvas=document.createElement('canvas');canvas.width=384;canvas.height=192;
      ctx=canvas.getContext('2d');
      if(ctx){
        tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
        const lcd=new T.Mesh(new T.PlaneGeometry(w*.98,h*.98), new T.MeshBasicMaterial({map:tex}));
        lcd.name='Imagem no vidro do visor';
        lcd.position.z=.057;
        suporte.add(lcd);
      }
    }
    cx(suporte,'Alojamento dos indicadores',w*.82,.069,.065,0,-h*.69,.008,C.base);
    const lamp=leds(suporte,-w*.28,-h*.75,.043);
    function mostrar(a,t,ativo,pausado=false){
      lamp(a,t,ativo);
      const estado=pausado?3:ativo?1:a>.05?2:0;
      if(estado===estadoAnterior)return;
      estadoAnterior=estado;
      const texto=['Em exposição','Demonstração ativa','Inspeção aberta','Pausa na inspeção'][estado];
      frente.userData.statusVisual=texto;
      if(ctx&&tex){
        ctx.fillStyle='#132c32';ctx.fillRect(0,0,384,192);
        ctx.fillStyle='#27505a';ctx.fillRect(0,0,384,43);
        ctx.font='bold 24px Arial';ctx.fillStyle='#e0eeec';ctx.fillText(titulo,23,30,335);
        ctx.fillStyle=estado>=2?'#f4cc89':'#83e0cb';ctx.font='bold 29px Arial';ctx.fillText(texto,24,92,334);
        ctx.fillStyle='#99b4bb';ctx.font='19px Arial';ctx.fillText('Modelo didático',24,127);
        ctx.fillStyle=estado===0?'#436e73':'#589a93';ctx.fillRect(24,153,estado===0?115:estado===1?287:220,10);
        tex.needsUpdate=true;
      }
    }
    return mostrar;
  }
  function janela(p,w,h,x,y,z,movel=false,tipo='vidro'){
    const j=grupo(p,movel?'Folha móvel de inspeção':'Painel fixo',x,y,z);
    const f=movel?.040:.026;
    const borda=movel?C.borda:C.inox;
    const iw=w-2*f,ih=h-2*f;
    if(tipo==='vidro'){
      cx(j,movel?'Vidro vedado da folha móvel':'Vidro fixo selado da cabine',iw,ih,.012,0,0,0,C.transluz,'vidro');
    } else if(tipo==='visor'){
      const vw=iw*.66,vh=ih*.67;
      const margemX=(iw-vw)/2,margemY=(ih-vh)/2;
      for(const sinal of [-1,1]){
        cx(j,'Chapa da porta',iw,margemY,.031,0,sinal*(vh+margemY)/2,0,C.aço,'metal');
        cx(j,'Chapa lateral da porta',margemX,vh,.031,sinal*(vw+margemX)/2,0,0,C.aço,'metal');
        cx(j,'Junta de vedação da vigia',vw+.021,.018,.024,0,sinal*vh/2,.018,C.preto);
        cx(j,'Junta lateral da vigia',.018,vh,.024,sinal*vw/2,0,.018,C.preto);
      }
      cx(j,'Visor rebaixado e vedado',vw,vh,.010,0,0,-.004,C.transluz,'vidro');
    } else if(tipo==='grelha-horizontal'||tipo==='grelha-vertical'){
      const horizontal=tipo==='grelha-horizontal',n=horizontal?7:6;
      for(let i=0;i<n;i++){
        const frac=(i+1)/(n+1)-.5;
        const grade=cx(j,'Aleta presa à moldura',horizontal?iw:.016,horizontal?.018:ih,.031,
          horizontal?0:iw*frac,horizontal?ih*frac:0,0,C.inox,'metal');
        if(horizontal)grade.rotation.x=.34;
      }
    } else {
      cx(j,'Chapa opaca de acesso ao circuito',iw,ih,.028,0,0,0,C.gelo,'metal');
      for(const sinal of [-1,1])cx(j,'Dobra de reforço',iw*.82,.021,.015,0,sinal*ih*.34,.019,C.aço,'metal');
    }
    for(const lado of [-1,1]){
      cx(j,'Travessa da moldura',w,f,.041,0,lado*(h-f)/2,0,borda);
      cx(j,'Perfil vertical',f,h-2*f,.041,lado*(w-f)/2,0,0,borda);
      const v=movel?C.menta:C.preto;
      cx(j,'Junta da travessa',w-2*f,.011,.013,0,lado*(h/2-f-.003),.018,v);
      cx(j,'Junta lateral',.011,h-2*f-.012,.013,lado*(w/2-f-.003),0,.018,v);
    }
    return j;
  }
  function porta(p,w,h,x,y,z,tipo='vidro'){
    const pivot=grupo(p,'Dobradiça da porta',x,y,z);
    const folha=janela(pivot,w,h,w/2,0,0,true,tipo);
    const px=w/2-.069;
    for(const py of [-.068,.068])cx(folha,'Suporte de puxador',.043,.039,.063,px,py,.043,C.cobre,'metal');
    cx(folha,'Puxador contrastante',.042,.179,.043,px,0,.076,C.âmbar);
    for(const lado of [-1,1]){
      const py=lado*(h*.32);
      cx(p,'Suporte fixo de dobradiça',.053,.075,.048,x-.012,y+py,z-.012,C.cinza);
      cil(pivot,'Eixo de dobradiça',.018,.084,0,py,.008,C.inox);
    }
    return pivot;
  }
  // Sinalização de maquete presa à superfície de cada módulo.
  function faixaVisual(p,x,y,z,w,h,vertical=false){
    const raiz=grupo(p,'Faixa da demonstração, com alojamento',x,y,z);
    cx(raiz,'Alojamento',w,h,.030,0,0,0,C.preto);
    const compr=vertical?h:w;
    const esp=compr/5;
    const segmentos=[];
    for(let i=0;i<5;i++){
      const q=(i-2)*esp;
      const m=cx(raiz,'Segmento de sinalização',vertical?w*.62:esp*.71,vertical?esp*.66:h*.59,.009,
          vertical?0:q,vertical?q:0,.020,C.borda);
      m.material=new T.MeshStandardMaterial({color:C.borda,emissive:C.menta,emissiveIntensity:0});
      segmentos.push(m.material);
    }
    return (t,ativo)=>{
      const k=(Math.floor(t*5)%5+5)%5;
      segmentos.forEach((m,i)=>{
        m.color.setHex(ativo?(i===k?0xdbffdb:0x39bba8):C.borda);
        m.emissiveIntensity=ativo?(i===k?1.27:.37):0;
      });
    };
  }
  function efeitoPercurso(p,n,pontos,cor,r=.025){
    const raiz=grupo(p,n);
    raiz.userData.efeitoOpcional=true;
    let comprimento=0;
    const trechos=[];
    for(let i=1;i<pontos.length;i++){
      const a=new T.Vector3(...pontos[i-1]),b=new T.Vector3(...pontos[i]);
      const l=a.distanceTo(b),inicio=comprimento;
      comprimento+=l;trechos.push({a,b,l,inicio,fim:comprimento});
    }
    function posicionar(q,destino){
      const d=q*comprimento;
      let i=0;
      while(i<trechos.length-1&&d>trechos[i].fim)i++;
      const {a,b,l,inicio}=trechos[i];
      destino.copy(a).lerp(b,(d-inicio)/l);
    }
    const matEfeito=new T.MeshBasicMaterial({color:cor,transparent:true,opacity:.80,depthWrite:false});
    const geo=new T.SphereGeometry(1,8,6);
    const ponto=new T.Vector3();
    const sinais=Array.from({length:9},(_,i)=>{
      const m=new T.Mesh(geo,matEfeito);m.name=n+' · '+(i+1);
      m.scale.setScalar(r);
      posicionar(i/9,m.position);
      raiz.add(m);return m;
    });
    raiz.visible=false;
    return (t,ativo,opt)=>{
      raiz.visible=ativo&&opt.efeitos;
      if(!raiz.visible)return;
      const total=opt.baixo?3:opt.medio?6:9;
      for(let i=0;i<sinais.length;i++){
        const m=sinais[i];
        m.visible=i<total;
        if(m.visible){
          const q=((t*.62+i/total)%1+1)%1;
          posicionar(q,ponto);m.position.copy(ponto);
          m.scale.setScalar(r*(.73+.27*Math.sin(Math.PI*q)));
        }
      }
    };
  }
  function tuboHorizontal(p,n,r,len,x,y,z,c=C.aço){
    const m=cil(p,n,r,len,x,y,z,c);
    m.rotation.z=Math.PI/2;return m;
  }
  function tanque(p,n,x,y,z,r,h,c=C.aço){
    const o=grupo(p,n,x,y,z);
    cil(o,'Corpo metálico',r,h,0,0,0,c);
    for(const s of [-1,1]){
      globo(o,'Fecho abaulado',r,.093,r,0,s*h/2,0,c);
      cil(o,'Anel de junção',r+.007,.021,0,s*(h/2-.016),0,C.borda);
    }
    for(const xx of [-1,1])for(const zz of [-1,1]){
      cx(o,'Pedestal de tanque',.036,y-h/2-.142,.036,xx*r*.59,-(y+h/2-.142)/2,zz*r*.59,C.borda,'metal');
    }
    return o;
  }
  function gabinete(p,w,h,d,x,y,z){
    cx(p,'Painel traseiro',w,.99*h,.038,x,y,z-d/2,C.gelo);
    for(const lado of [-1,1]){
      cx(p,'Laterais estruturais',.036,h,d,x+lado*w/2,y,z,C.aço,'metal');
      cx(p,'Travessas do gabinete',w,.036,d,x,y+lado*h/2,z,C.aço,'metal');
    }
  }
  function kitFrasco(p,x,y,z){
    const f=grupo(p,'Frasco cenográfico',x,y,z);
    cil(f,'Corpo translúcido',.043,.090,0,.051,0,C.transluz,'vidro');
    cil(f,'Marcador interno cenográfico',.028,.045,0,.023,0,C.azul,'opaco');
    cil(f,'Anel de vidro',.043,.013,0,.007,0,C.gelo);
    cil(f,'Gargalo',.025,.023,0,.103,0,C.inox,'vidro');
    cil(f,'Tampa',.032,.014,0,.124,0,C.aço);
    return f;
  }
  function loteDeFrascos(p,locais,escala) {
    const camadas=[
      ['Corpos de vidro',.043,.090,.051,C.transluz,'vidro'],
      ['Enchimento cenográfico',.028,.045,.023,C.azul,'opaco'],
      ['Anéis de base',.043,.013,.007,C.gelo,'metal'],
      ['Gargalos',.025,.023,.103,C.inox,'vidro'],
      ['Tampas',.032,.014,.124,C.aço,'metal'],
    ];
    const pos=new T.Object3D();
    for(const [nome,raio,h,y,cor,modo] of camadas){
      const m=new T.InstancedMesh(cilindroGeo,material(cor,modo),locais.length);
      m.name=nome;if(modo==='vidro')m.renderOrder=3;
      pos.scale.set(raio*escala,h*escala,raio*escala);
      locais.forEach(([x,z],i)=>{
        pos.position.set(x,.016+y*escala,z);
        pos.updateMatrix();m.setMatrixAt(i,pos.matrix);
      });
      m.computeBoundingBox();m.computeBoundingSphere();p.add(m);
    }
  }
  function expoCIP(){
    base(g,1.50,.75);
    const a=tanque(g,'Vaso alto de enxágue, representação',-.45,.640,-.072,.192,.652);
    const b=tanque(g,'Vaso de serviço, representação',.010,.562,-.072,.191,.49,C.gelo);
    for(const o of [a,b]){
      const topo=o===a?.417:.322;
      cil(o,'Bocal fechado',.064,.045,0,topo,0,C.borda);
      cil(o,'Anel do bocal',.087,.017,0,topo+.026,0,C.inox);
      tor(o,'Aro da placa de identificação',.046,0,.050,o===a?.195:.194,C.borda);
      disco(o,'Sinalização do vaso',.035,.012,0,.050,o===a?.199:.198,o===a?C.azul:C.menta);
    }
    caminho(g,'Conexão cenográfica superior',[[-.450,1.074,-.072],[-.45,1.162,-.072],[.01,1.162,-.072],[.01,.906,-.072]],.020,C.azul);
    caminho(g,'Tubulação cenográfica do chassi',[[.01,.312,-.072],[.01,.244,-.072],[.320,.244,-.072],[.320,.244,.220],[.525,.244,.220]],.025,C.inox);
    cx(g,'Suporte do quadro',.29,.66,.061,.542,.513,-.144,C.borda,'metal');
    cx(g,'Coluna de apoio',.073,.64,.073,.525,.485,-.195,C.base);
    const sinal=painel(g,.514,.794,-.086,.288,.152,'CIP / SIP');
    const caixa=grupo(g,'Módulo de inspeção',.521,.341,.206);
    cx(caixa,'Plataforma de serviço',.37,.054,.225,0,-.160,0,C.borda,'metal');
    disco(caixa,'Carcaça de bomba demonstrativa',.122,.099,0,-.010,.011,C.azul);
    disco(caixa,'Tampa circular',.093,.022,0,-.010,.067,C.inox);
    const rotor=grupo(caixa,'Disco de demonstração',0,-.010,.090);
    for(let j=0;j<4;j++){
      const a=j*Math.PI/2;
      const blade=cx(rotor,'Nervura radial',.085,.019,.020,Math.cos(a)*.043,Math.sin(a)*.043,0,C.menta);
      blade.rotation.z=a;
    }
    disco(rotor,'Miolo do disco',.029,.025,0,0,.008,C.preto);
    // Plataforma de serviço e guarda-corpo, referência visual do skid GEA.
    cx(g,'Plataforma de serviço',.635,.037,.153,-.392,.273,.248,C.inox,'metal');
    for(const x of [-.678,-.106]){
      cx(g,'Pé da plataforma',.039,.105,.046,x,.203,.250,C.borda,'metal');
      cx(g,'Montante do guarda-corpo',.023,.201,.024,x,.393,.314,C.inox,'metal');
    }
    for(const y of [.391,.489])barra(g,'Travessa do guarda-corpo',-.681,y,.315,-.106,y,.315,.012,C.aço);
    cx(g,'Coluna do batente de inspeção',.037,.364,.046,.315,.325,.336,C.borda,'metal');
    const inspeção=porta(g,.400,.362,.319,.357,.366,'grelha-vertical');
    const pulso=faixaVisual(g,-.289,.103,.392,.624,.058);
    const discoVivo=rotor.children[0];
    discoVivo.material=new T.MeshStandardMaterial({color:C.âmbar,emissive:C.âmbar,emissiveIntensity:0});
    // O traço âmbar segue o tubo existente; é uma indicação visual de calor, não um ciclo.
    const calor=efeitoPercurso(g,'Calor no tubo da maquete',[
      [-.450,1.075,-.055],[-.450,1.164,-.051],[.010,1.164,-.051],[.010,.909,-.055]
    ],0xffb350,.032);
    return (a,t,ativo,opt)=>{
      inspeção.rotation.y=-a*1.66;
      if(ativo)rotor.rotation.z=t*4.0;
      discoVivo.material.emissiveIntensity=ativo?.32:0;
      pulso(t,ativo);calor(t,ativo,opt);
      sinal(a,t,ativo,opt.bloqueio);
    };
  }
  function expoWFI(){
    base(g,1.47,.76);
    const torre=tanque(g,'Vaso vertical externo do módulo WFI',-.425,.697,-.005,.202,.784);
    cil(torre,'Tampão superior',.050,.037,0,.483,0,C.borda);
    const corpo=.68,d=.55,y=.603;
    gabinete(g,corpo,.876,d,.366,y,-.061);
    for(let i=0;i<3;i++){
      const yy=.340+i*.166;
      tuboHorizontal(g,'Cartucho cilíndrico cenográfico',.048,.500,.361,yy,-.020,i%2?C.azul:C.inox);
      for(const x of [.096,.626]){
        tuboHorizontal(g,'Anel de retenção',.062,.036,x,yy,-.020,C.borda);
        cx(g,'Apoio do cartucho',.024,.124,.14,x,yy-.007,-.104,C.cinza,'metal');
      }
    }
    // Foto Syntegon: armação de perfis, conjunto exposto e gabinete branco.
    for(const x of [-.709,-.154])for(const z of [-.339,.220])
      cx(g,'Perfil externo da armação',.027,1.042,.027,x,.669,z,C.inox,'metal');
    for(const z of [-.339,.220])cx(g,'Perfil superior da armação',.571,.025,.026,-.431,1.180,z,C.inox,'metal');
    for(const x of [-.709,-.154])cx(g,'Travessa superior lateral',.025,.025,.572,x,1.179,-.061,C.inox,'metal');
    for(const x of [-.645,-.215]){
      cil(g,'Coluna auxiliar excêntrica',.038,.471,x,.398,-.267,C.inox);
      cil(g,'Suporte inferior da coluna',.066,.029,x,.162,-.267,C.borda);
    }
    const visor=painel(g,.367,1.124,-.027,.446,.129,'ÁGUA FARMACÊUTICA');
    cx(g,'Suporte do visor',.457,.071,.146,.366,1.058,-.107,C.borda);
    caminho(g,'Conexão cenográfica da torre',[[-.425,1.172,-.005],[-.425,1.265,-.005],[.078,1.265,-.005],[.078,.939,-.005]],.022,C.azul);
    const portaWFI=porta(g,.684,.865,.022,.602,.222,'chapa');
    for(const y of [-.339,.339])for(const x of [.092,.591])parafuso(portaWFI,x,y,.034);
    const canais=faixaVisual(g,-.425,.654,.201,.088,.529,true);
    const agua=efeitoPercurso(g,'Percurso ilustrado da água',[
      [-.425,1.175,.015],[-.425,1.264,.015],[.078,1.264,.015],[.078,.947,.015]
    ],0x53d9ff,.032);
    return (a,t,ativo,opt)=>{
      portaWFI.rotation.y=-a*1.60;
      visor(a,t,ativo);canais(t,ativo);agua(t,ativo,opt);
    };
  }
  function expoHVAC(){
    base(g,1.49,.77);
    gabinete(g,1.386,.90,.656,0,.604,-.008);
    for(const lado of [-1,1])cx(g,'Montante frontal',.057,.915,.059,lado*.683,.599,.319,C.borda,'metal');
    const grade=grupo(g,'Módulo HEPA ilustrado',-.401,.603,.115);
    cx(grade,'Caixa do filtro',.437,.735,.165,0,0,-.048,C.azul);
    cx(grade,'Quadro de vedação',.439,.712,.053,0,0,.032,C.base);
    cx(grade,'Fundo do elemento',.392,.622,.034,0,0,.055,C.branco);
    for(let i=0;i<12;i++)cx(grade,'Dobra de filtro',.012,.599,.054,-.179+i*.0323,0,.079,i%2?C.gelo:C.cinza);
    const painelGrade=janela(g,.490,.783,-.397,.598,.331,false,'grelha-vertical');
    painelGrade.name='Grade fixa de proteção HEPA';
    const fan=grupo(g,'Rotor ilustrativo do ventilador',.280,.637,.214);
    tor(g,'Aro metálico do ventilador',.234,.28,.637,.209,C.borda);
    disco(g,'Proteção e fundo do rotor',.236,.026,.28,.637,.167,C.preto);
    for(let i=0;i<7;i++){
      const a=i*Math.PI*2/7;
      const m=cx(fan,'Pá do ventilador',.139,.071,.023,Math.cos(a)*.116,Math.sin(a)*.116,0,C.azul);
      m.rotation.z=a+.17;
      if(i===0||i===3){m.material=new T.MeshStandardMaterial({color:C.menta,emissive:C.menta,emissiveIntensity:.07});}
    }
    disco(fan,'Fixação do rotor',.058,.045,0,0,.016,C.inox);
    const janelaVent=porta(g,.665,.783,.005,.598,.331,'grelha-horizontal');
    const alto=grupo(g,'Conjunto de condutas',0,1.056,-.052);
    cx(alto,'Duto horizontal',1.31,.120,.454,0,.061,0,C.aço,'metal');
    for(const x of [-.420,.320]){
      cx(alto,'Flange de duto',.332,.028,.352,x,.135,0,C.borda,'metal');
      if(x>0){
        cx(alto,'Saída de duto',.274,.091,.295,x,.184,0,C.inox,'metal');
        cx(alto,'Fecho cenográfico de duto',.269,.015,.289,x,.229,0,C.base);
      }
    }
    cx(g,'Travessa frontal da unidade',.047,.808,.052,.005,.594,.308,C.borda,'metal');
    cx(g,'Suporte do painel da unidade',.358,.065,.159,.355,1.028,.278,C.borda,'metal');
    // Recorte inspirado no terminal HEPA Camfil: retenções visíveis e plenum.
    for(const y of [.382,.824])for(const x of [-.580,-.224]){
      cx(g,'Fixador frontal da moldura filtrante',.026,.025,.037,x,y,.282,C.menta);
      cx(g,'Lingueta de retenção',.063,.018,.028,x+.018,y+.019,.289,C.menta);
    }
    const curva=new T.Shape();curva.moveTo(-.15,0);curva.lineTo(.15,0);
    curva.lineTo(.11,.125);curva.lineTo(-.07,.125);curva.closePath();
    const plenum=malha(g,'Plenum de transição',new T.ExtrudeGeometry(curva,{depth:.270,bevelEnabled:false}),1,1,1,-.394,1.152,-.347,C.aço,'metal');
    plenum.position.y=1.156;
    cil(g,'Bocal circular de plenum',.105,.067,-.371,1.304,-.216,C.inox);
    const aro=tor(g,'Aro externo do bocal',.114,-.371,1.339,-.216,C.borda);aro.rotation.x=Math.PI/2;
    const sinal=painel(g,.355,1.078,.350,.267,.120,'HVAC / HEPA');
    const ar=faixaVisual(g,.337,.297,.320,.529,.080);
    const corrente=efeitoPercurso(g,'Traçadores de ar junto ao filtro',[
      [-.553,.381,.353],[-.553,.677,.353],[-.476,.872,.353],[-.373,.955,.284]
    ],0x99e4f5,.027);
    return (a,t,ativo,opt)=>{
      janelaVent.rotation.y=-a*1.65;
      if(ativo)fan.rotation.z=-t*5.1;
      ar(t,ativo);sinal(a,t,ativo,opt.bloqueio);corrente(t,ativo,opt);
    };
  }
  function expoEnvase(){
    base(g,1.515,.78);
    const cabine=grupo(g,'Cabine de inspeção asséptica');
    gabinete(cabine,1.404,.806,.696,0,.572,-.015);
    cx(cabine,'Rodapé da cabine',1.435,.115,.695,0,.211,-.012,C.gelo);
    const lampBancada=cx(cabine,'Barra luminosa de bancada',1.17,.024,.036,0,.959,.201,C.gelo);
    lampBancada.material=new T.MeshStandardMaterial({color:C.gelo,emissive:0xc4f5ee,emissiveIntensity:0});
    for(const x of [-.699,.699])cx(cabine,'Perfil frontal',.058,.799,.063,x,.575,.346,C.borda,'metal');
    const face=janela(cabine,1.073,.718,-.187,.589,.363);
    face.name='Vitrine do isolador, janela com porta-luvas';
    for(const x of [-.253,.160]){
      tor(face,'Aro de compressão do porta-luvas',.098,x,-.063,.027,C.inox);
      tor(face,'Vedação clara da luva',.086,x,-.063,.029,C.gelo);
      disco(face,'Membrana de suporte',.074,.009,x,-.063,.009,C.borda);
      const manga=globo(face,'Manga clara de demonstração recolhida',.058,.066,.099,x,-.096,-.063,C.branco);
      manga.rotation.x=-.23;
    }
    const bandeja=grupo(cabine,'Carro de amostras',0,.283,.056);
    cx(bandeja,'Bandeja com borda',.879,.032,.250,-.070,0,0,C.inox,'metal');
    for(const lado of [-1,1])
      cx(bandeja,'Aba da bandeja',.879,.039,.020,-.070,.022,lado*.121,C.borda);
    for(let i=0;i<5;i++)kitFrasco(bandeja,-.414+i*.161,.019,0);
    for(const zz of [-.077,.163])cx(cabine,'Guia fixa da bandeja',1.098,.037,.034,-.014,.259,zz,C.borda,'metal');
    const car=grupo(cabine,'Cabeçote cenográfico',-.080,.730,.010);
    for(const xx of [-.454,.303]){
      cx(cabine,'Montante posterior',.043,.609,.043,xx,.614,-.204,C.inox,'metal');
      cx(cabine,'Travessa para o trilho',.045,.045,.235,xx,.790,-.088,C.aço,'metal');
    }
    cx(cabine,'Trilho superior interno',.806,.043,.044,-.080,.786,.018,C.inox,'metal');
    cx(car,'Bloco de inspeção',.272,.101,.109,0,0,0,C.azul);
    const luzCar=cx(car,'Sinal de inspeção no cabeçote',.197,.019,.012,0,-.013,.060,C.menta);
    luzCar.material=new T.MeshStandardMaterial({color:C.menta,emissive:C.menta,emissiveIntensity:0});
    for(const xx of [-.079,0,.079]){
      cil(car,'Haste sem passagem',.017,.093,xx,-.088,0,C.inox);
      cil(car,'Anel de identificação',.027,.018,xx,-.054,0,C.menta);
    }
    const sinal=painel(g,.470,1.045,.340,.308,.119,'ISOLADOR');
    cx(g,'Suporte estrutural do painel',.342,.068,.157,.473,.995,.289,C.borda,'metal');
    cx(cabine,'Costura da chapa inferior',1.245,.012,.010,0,.214,.343,C.inox,'metal');
    for(const x of [-.463,.031]){cx(cabine,'Painel removível do pedestal',.463,.092,.013,x,.205,.343,C.gelo);cx(cabine,'Fecho do pedestal',.038,.025,.019,x+.161,.205,.355,C.borda,'metal');}
    for(const x of [-.696,.329])for(const y of [.276,.887])parafuso(cabine,x,y,.396);
    cx(g,'Montante da seção lateral',.033,.705,.046,.348,.583,.346,C.borda,'metal');
    const lateral=porta(g,.339,.617,.348,.584,.370);
    const sinalBandeja=faixaVisual(cabine,-.120,.210,.372,.744,.059);
    // Painel lateral estreito: o puxador abre a seção de inspeção, o vidro
    // com porta-luvas à esquerda permanece no lugar.
    return (a,t,ativo,opt)=>{
      lateral.rotation.y=-a*1.72;
      lampBancada.material.emissiveIntensity=ativo&&opt.efeitos?.85:0;
      luzCar.material.emissiveIntensity=ativo&&opt.efeitos?.45+.46*Math.sin(t*4)**2:0;
      // Intertravamento: desliga a automação antes da porta sair do assento.
      // A bandeja ainda pode ser puxada no modo exclusivamente de inspeção.
      if(ativo){
        bandeja.position.x=.111*Math.sin(t*2.55);
        car.position.y=.730-.104*((Math.sin(t*2.55-.6)+1)/2);
        car.position.x=-.080+.135*Math.sin(t*2.55-.6);
      }
      bandeja.position.z=.056+Math.max(0,a-.40)*.165;
      sinalBandeja(t,ativo);sinal(a,t,ativo,opt.bloqueio);
    };
  }

  function expoLio(){
    base(g,1.500,.766);
    const corpo=grupo(g,'Carcaça industrial e câmara de exposição');
    gabinete(corpo,.899,.874,.673,-.224,.603,-.003);
    const moldura=new T.Shape();
    moldura.moveTo(-.443,-.421);moldura.lineTo(.443,-.421);
    moldura.lineTo(.443,.421);moldura.lineTo(-.443,.421);moldura.closePath();

    const furo=new T.Path();
    furo.moveTo(-.337,-.318);furo.lineTo(-.337,.320);
    furo.quadraticCurveTo(-.337,.362,-.295,.362);furo.lineTo(.295,.362);
    furo.quadraticCurveTo(.337,.362,.337,.320);furo.lineTo(.337,-.318);
    furo.quadraticCurveTo(.337,-.360,.295,-.360);furo.lineTo(-.295,-.360);
    furo.quadraticCurveTo(-.337,-.360,-.337,-.318);moldura.holes.push(furo);
    malha(corpo,'Chapa externa da boca retangular',
      new T.ExtrudeGeometry(moldura,{depth:.040,bevelEnabled:false,curveSegments:7}),
      1,1,1,-.223,.603,.306,C.aço,'metal');
    gabinete(corpo,.651,.704,.563,-.223,.603,.031);
    cx(corpo,'Moldura interna inferior',.689,.025,.051,-.223,.256,.311,C.borda,'metal');
    const fecho=grupo(corpo,'Dobradiça da porta',-.566,.603,.380);
    const folha=janela(fecho,.690,.726,.345,0,0,true,'visor');
    folha.name='Porta retangular do liofilizador industrial';
    // O visor retangular revela estantes cheias de frascos, traço visual
    // da referência industrial, em vez de repetir o liofilizador da vitrine.
    for(const lado of [-1,1]){
      for(const y of [-.282,.282])parafuso(folha,lado*.270,y,.037);
    }
    for(const y of [-.216,.216]){
      cil(fecho,'Eixo de dobradiça',.026,.102,0,y,.003,C.cinza);
      cx(corpo,'Braço fixo da dobradiça',.073,.085,.060,-.560,.630+y,.329,C.borda,'metal');
    }
    for(const y of [-.069,.069])cx(folha,'Apoio do puxador',.046,.025,.064,.272,y,.030,C.cinza,'metal');
    cx(folha,'Puxador vertical contrastante',.042,.191,.040,.272,0,.066,C.âmbar);
    const bandejas=[];
    for(let i=0;i<5;i++){
      const y=.327+i*.122;
      const w=.548;
      for(const x of [-.223-w/2,-.223+w/2])
        cx(corpo,'Suporte da bandeja no gabinete',.026,.043,.403,x,y-.014,-.045,C.borda,'metal');
      const o=grupo(corpo,'Bandeja interna',-.223,y,-.025);bandejas.push(o);
      cx(o,'Bandeja de exposição interna',w,.027,.390,0,0,0,C.gelo,'metal');
      cx(o,'Lábio frontal',w,.037,.021,0,.015,.188,C.inox,'metal');
      loteDeFrascos(o,[-.061,.051,.126].flatMap(z=>[-.200,-.100,0,.100,.200].map(x=>[x,z])),.52);
    }
    cx(corpo,'Coluna do painel',.441,.869,.570,.467,.601,-.043,C.base);
    cx(corpo,'Topo da coluna',.448,.038,.582,.467,1.036,-.042,C.inox,'metal');
    for(let i=0;i<6;i++)cx(corpo,'Fenda de ventilação',.286,.016,.024,.466,.378+i*.037,.247,C.cinza);
    const sinal=painel(corpo,.467,.799,.260,.295,.159,'CÂMARA DE EXPOSIÇÃO');
    const fila=faixaVisual(corpo,.467,.588,.248,.291,.060);
    const luzes=bandejas.map(b=>{
      const o=cx(b,'Sinalizador da bandeja',.257,.021,.010,0,.019,.199,C.cinza);
      o.material=new T.MeshStandardMaterial({color:C.cinza,emissive:C.menta,emissiveIntensity:0});
      return o.material;
    });
    const crosta=bandejas.map((b)=>{
      const frio=grupo(b,'Sinal visual de frio no bordo');
      frio.userData.efeitoOpcional=true;
      const matFrio=new T.MeshBasicMaterial({color:0xbbf0ff,transparent:true,opacity:.0,depthWrite:false});
      for(let i=0;i<7;i++){
        const pedaco=cx(frio,'Textura geométrica de geada',.016+i%3*.014,.009+i%2*.008,.007,(i-3)*.060,.034,.199,C.gelo);
        pedaco.material=matFrio;
        pedaco.rotation.z=i%2===0?.19:-.22;
      }
      frio.visible=false;
      return {frio,matFrio};
    });
    return (a,t,ativo,opt)=>{
      fecho.rotation.y=-a*1.68;
      bandejas[2].position.z=-.025+Math.max(0,a-.33)*.25;
      fila(t,ativo);
      crosta.forEach(({frio,matFrio},i)=>{
        frio.visible=ativo&&opt.efeitos&&(!opt.baixo||i===2);
        if(frio.visible)matFrio.opacity=.37+.50*Math.sin(t*2.7-i*.71)**2;
      });
      const passo=(Math.floor(t*5)%5+5)%5;
      luzes.forEach((m,i)=>{
        m.color.setHex(ativo&&i===passo?C.menta:C.cinza);
        m.emissiveIntensity=ativo&&i===passo?.80:0;
      });
      sinal(a,t,ativo,opt.bloqueio);
    };
  }
  const fn={'cip-sip':expoCIP,'agua-wfi':expoWFI,'hvac-hepa':expoHVAC,'envase-asseptico':expoEnvase,'liofilizador-industrial':expoLio}[id]();
  function atualizar(abertura=0,t=0,ativo=false,{efeitos=true,nivel,abrindo=false}={}){
    const a=T.MathUtils.clamp(Number(abertura)||0,0,1);
    const classe=String(nivel??'').toLowerCase();
    const baixo=classe==='baixo';
    const medio=classe!=='alto'&&!baixo;
    const {rodando,inspecao,bloqueio}=estadoOperacaoFarmacia(id,a,ativo,abrindo);
    g.userData.estadoOperacao=bloqueio?'pausada':rodando?'ligada':inspecao?'inspecao':'desligada';
    fn(a,Number.isFinite(t)?t:0,rodando,{efeitos:efeitos!==false&&!baixo,baixo,medio,bloqueio});
  }
  atualizar();
  return {g,atualizar};
}
