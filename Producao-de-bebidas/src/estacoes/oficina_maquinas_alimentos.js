import * as T from '../../vendor/three.module.js';

// Geometria original, interpretando as fotos indicadas nas fichas. Os ciclos são
// animações de jogo: os visores não representam um procedimento de produção.
export const MAQUINAS_OFICINA_ALIMENTOS = [
  ['padaria-amassadeira','Amassadeira espiral','padaria',true,'Levantar a grade da amassadeira','Acompanhar o giro da cuba e da espiral','A cuba de inox gira com a massa; a grade basculante pausa a demonstração ao abrir.',['Ferneto · amassadeira AEF','https://ferneto.com/en/equipments/spiral-mixer-aef/']],
  ['padaria-forno','Forno modular de lastro','padaria',true,'Abrir o forno e puxar a assadeira','Observar o aquecimento e o pão corando','Duas câmaras empilhadas, porta com janela encaixada, trilhos internos e painel independente.',['Salva · forno de pisos Modular','https://www.salva.es/es/hornos-de-panaderia/horno-de-pisos-electrico/horno-de-piso-modular']],
  ['padaria-divisora','Divisora de massa com alavanca','padaria',true,'Levantar o conjunto de inspeção','Observar a divisão da massa','A alavanca, o disco divisor e a bandeja de porções compartilham o mesmo eixo.',['Ferneto · divisora manual, catálogo','https://ferneto.com/wp-content/uploads/Pocket-Ferneto.pdf#page=31']],
  ['laticinios-pasteurizador','Pasteurizador de placas','laticinios',false,'','Ver fluxo nos trechos frio e quente','O skid reúne placas, tubulações conectadas, bomba, tanque de equilíbrio e painel. O fluxo é uma indicação gráfica.',['Tetra Pak · Pasteurizador Base D','https://www.tetrapak.com/pt-br/solutions/integrated-solutions-equipment/processing-equipment/pasteurization/tetra-pak-pasteurizer-d-base']],
  ['laticinios-cuba','Cuba de laticínios com pás','laticinios',true,'Abrir a tampa da cuba','Observar a movimentação das pás','A cuba oval tem bordas espessas, tampa de inox articulada e agitador horizontal. Representa a preparação de derivados na oficina.',['Tetra Pak · Fresh Cheese Vat Paddles','https://www.tetrapak.com/pt-br/solutions/integrated-solutions-equipment/processing-equipment/curd-making/Fresh-Cheese-Vat-Paddles']],
  ['laticinios-prensa','Prensa pneumática de queijos','laticinios',true,'Abrir a grade de proteção','Observar o curso dos pistões','Um quadro de inox sustenta pistões, moldes e bandeja com saída de soro.',['C. van ’t Riet · prensa pneumática','https://rietdairy.nl/en/products/cheese-press-pneumatic/']],
  ['laticinios-maturacao','Câmara de maturação de queijos','laticinios',true,'Abrir a porta e ver as prateleiras','Observar ventilação e progresso','Armário isolado inspirado numa câmara de maturação, com prateleiras gradeadas, queijos e monobloco superior.',['Plevnik · armário de maturação de queijos','https://www.plevnik.eu/product/cabinet-for-cheese-ripening-ozs-720-1420/']],
  ['laticinios-envase','Envasadora rotativa de laticínios','laticinios',true,'Abrir a proteção lateral','Observar o carrossel, o envase e a selagem','Copos e frascos cenográficos passam por um carrossel com suporte próprio, dosador e cabeçote.',['PackLine · envasadora e seladora rotativa','https://www.packline.com/machine.php?aType=2&cType=1&lang=EN&mID=11&sType=1']],
].map(([id,nome,area,temPorta,controle,animacao,descricao,referencia])=>Object.freeze({id,nome,area,temPorta,controle,animacao,descricao,referencia}));

const PI=Math.PI,TAU=PI*2;
const C={inox:0xb4c3c3,escovado:0x8d9c9e,claro:0xd9e3e1,branco:0xd7dedb,grafite:0x27363a,
  borracha:0x384649,verde:0x448879,gelo:0x9fd4d3,azul:0x538e9d,ambar:0xe6b163,laranja:0xd28752,
  cobre:0xba7d43,quente:0xffa354,frio:0x79d1ef,farinha:0xeac99c,leite:0xefe6cb};
const cxGeo=new T.BoxGeometry(1,1,1);
const cylGeo=new T.CylinderGeometry(1,1,1,28);
const esferaGeo=new T.SphereGeometry(1,22,14);
const anelGeo=new T.TorusGeometry(1,.064,7,36);
const arredondado=(w,h,r)=>{
  const a=new T.Shape(),x=-w/2,y=-h/2;
  a.moveTo(x+r,y);a.lineTo(-x-r,y);a.quadraticCurveTo(-x,y,-x,y+r);a.lineTo(-x,-y-r);
  a.quadraticCurveTo(-x,-y,-x-r,-y);a.lineTo(x+r,-y);a.quadraticCurveTo(x,-y,x,-y-r);
  a.lineTo(x,y+r);a.quadraticCurveTo(x,y,x+r,y);a.closePath();return a;
};
const cuboTampo=(w,h,d,r)=>new T.ExtrudeGeometry(arredondado(w,h,r),{depth:d,steps:1,bevelEnabled:false,curveSegments:5}).translate(0,0,-d/2);

export function criarMaquinaOficinaAlimentos(id) {
  const ficha=MAQUINAS_OFICINA_ALIMENTOS.find(m=>m.id===id);
  if(!ficha)throw new RangeError('Equipamento da oficina não reconhecido: '+id);
  const g=new T.Group();g.name=ficha.nome;g.userData.maquinaOficina=id;
  const cache=new Map();
  const paineis=[];
  function mat(c,modo='inox'){
    const k=c+':'+modo;
    if(!cache.has(k)){
      const vidro=modo==='vidro';
      cache.set(k,new T.MeshStandardMaterial({color:c,roughness:vidro?.19:modo==='inox'?.34:.63,metalness:modo==='inox'?.44:.07,
        ...(vidro?{transparent:true,opacity:.22,depthWrite:false,side:T.DoubleSide}:modo==='luz'?{emissive:c,emissiveIntensity:.14}:modo==='parede'?{side:T.DoubleSide}:{})}));
    }
    return cache.get(k);
  }
  const grupo=(p,n,x=0,y=0,z=0)=>{
    const o=new T.Group();o.name=n;o.position.set(x,y,z);p.add(o);return o;
  };
  const malha=(p,n,geo,x,y,z,w,h,d,c,modo)=>{
    const o=new T.Mesh(geo,c?.isMaterial?c:mat(c,modo));
    o.name=n;o.position.set(x,y,z);o.scale.set(w,h,d);p.add(o);return o;
  };
  const cx=(p,n,x,y,z,w,h,d,c,modo)=>malha(p,n,cxGeo,x,y,z,w,h,d,c,modo);
  const cil=(p,n,x,y,z,r,h,c,modo)=>malha(p,n,cylGeo,x,y,z,r,h,r,c,modo);
  const esfera=(p,n,x,y,z,w,h,d,c,modo)=>malha(p,n,esferaGeo,x,y,z,w,h,d,c,modo);
  const inox=(p,n,x,y,z,w,h,d,c=C.inox,r=.034)=>malha(p,n,cuboTampo(w,h,d,r),x,y,z,1,1,1,c);
  function eixo(p,n,x,y,z,r,l,dir='x',c=C.claro){
    const o=cil(p,n,x,y,z,r,l,c);
    if(dir==='x')o.rotation.z=PI/2;
    if(dir==='z')o.rotation.x=PI/2;
    return o;
  }
  function anel(p,n,x,y,z,r,c,dir='y'){
    const o=malha(p,n,anelGeo,x,y,z,r,r,r,c);
    if(dir==='y')o.rotation.x=PI/2;
    if(dir==='x')o.rotation.y=PI/2;
    return o;
  }
  function caminho(p,n,pontos,r,c,modo='inox'){
    const v=pontos.map(a=>new T.Vector3(...a));
    const curve=new T.CatmullRomCurve3(v,false,'centripetal');
    return {o:malha(p,n,new T.TubeGeometry(curve,Math.max(10,v.length*6),r,7,false),0,0,0,1,1,1,c,modo),curve};
  }
  function parafuso(p,x,y,z,dir='z',r=.009){
    eixo(p,'Parafuso sextavado',x,y,z,r,.012,dir,C.escovado);
  }
  function base(w,d,altura=.080){
    inox(g,'Longarina da máquina',0,.037+altura/2,0,w,altura,d,C.grafite,.057);
    for(const x of [-w*.39,w*.39])for(const z of [-d*.35,d*.35]){
      cil(g,'Pé nivelador em borracha',x,.017,z,.055,.034,C.borracha,'fosco');
      cil(g,'Rosca de apoio',x,.040,z,.020,.020,C.inox);
    }
  }
  function puxador(p,x,y,z,w,vertical=false){
    for(const b of [-1,1])cx(p,'Apoio do puxador',x+(vertical?0:b*w*.43),y+(vertical?b*w*.43:0),z-.020,.036,.039,.063,C.escovado);
    inox(p,'Puxador fixo à porta',x,y,z,vertical?.036:w,vertical?w:.039,.037,C.grafite,.018);
  }
  function tampaAnel(p,n,x,y,z,r,esp,c=C.inox){
    const path=new T.Shape();path.absarc(0,0,r,0,TAU,false);
    const f=new T.Path();f.absarc(0,0,r-esp,0,TAU,true);path.holes.push(f);
    const o=malha(p,n,new T.ExtrudeGeometry(path,{depth:.015,steps:1,bevelEnabled:false,curveSegments:16}),x,y,z,1,1,1,c);
    o.rotation.x=-PI/2;
    return o;
  }
  function cubaRedonda(p,n,x,y,z,r,h,c=C.inox){
    const esp=Math.min(.021,r*.148);
    const pts=[[0,0],[r*.62,0],[r*.83,h*.093],[r*.94,h*.28],[r,h*.76],[r,h],[r-esp,h],[r-esp,h*.77],
      [r*.90-esp,h*.30],[r*.71,h*.12],[0,h*.10]].map(([x,y])=>new T.Vector2(x,y));
    const o=malha(p,n,new T.LatheGeometry(pts,40),x,y,z,1,1,1,c,'parede');
    anel(p,'Aro sanitário acabado',x,y+h,z,r-.008,C.claro);
    return o;
  }
  function molduraFrontal(p,n,x,y,z,w,h,janela=true){
    const a=grupo(p,n,x,y,z);
    for(const y of [-h/2,h/2])inox(a,'Perfil horizontal da porta',0,y,0,w,.067,.046,C.inox,.026);
    for(const x of [-w/2+.029,w/2-.029])inox(a,'Montante de retenção',x,0,0,.057,h,.045,C.escovado,.025);
    if(janela)cx(a,'Vidro integrado dentro da moldura',0,0,-.004,w-.102,h-.057,.012,C.gelo,'vidro');
    return a;
  }
  function painel(p,titulo,x,y,z,w=.268,h=.145){
    const b=grupo(p,'Console · '+titulo,x,y,z);
    inox(b,'Gabinete do console',0,0,-.012,w+.033,h+.048,.069,C.grafite,.024);
    inox(b,'Moldura do visor',0,.008,.029,w+.003,h*.80,.019,C.escovado,.022);
    const cv=globalThis.document?.createElement?.('canvas');
    if(cv){cv.width=320;cv.height=126;}
    const ctx=cv?.getContext('2d');
    const textura=ctx?new T.CanvasTexture(cv):null;
    if(textura)textura.colorSpace=T.SRGBColorSpace;
    const vis=malha(b,'Visor didático',new T.PlaneGeometry(w*.94,h*.73),0,.010,.041,1,1,1,new T.MeshBasicMaterial({color:textura?0xffffff:0x1e4244,map:textura}));
    const seg=[];
    for(let i=0;i<6;i++){
      const m=new T.MeshStandardMaterial({color:C.verde,emissive:C.verde,emissiveIntensity:0,roughness:.41});
      cx(b,'Segmento de andamento',w*(i-2.5)*.131,-h*.49,.034,w*.101,.011,.013,m);
      seg.push(m);
    }
    let anterior;
    paineis.push((t,e)=>{
      const estado=e.pausa?'PAUSA NA INSPEÇÃO':e.rodando?'DEMONSTRAÇÃO ATIVA':e.inspecao?'INSPEÇÃO ABERTA':'EM ESPERA';
      const k=((t*6|0)%6+6)%6;
      seg.forEach((m,i)=>{
        m.color.setHex(e.pausa?C.ambar:e.rodando?C.verde:C.escovado);
        m.emissive.setHex(e.pausa?C.ambar:C.verde);
        m.emissiveIntensity=e.rodando?(i===k?1.32:.20):e.pausa?.24:.03;
      });
      if(anterior===estado)return;
      anterior=estado;vis.userData.statusVisual=estado;
      if(!ctx)return;
      ctx.fillStyle='#142e30';ctx.fillRect(0,0,320,126);
      ctx.fillStyle= e.pausa?'#664e34':'#356b61';ctx.fillRect(0,0,320,36);
      ctx.fillStyle='#f1f7f0';ctx.font='bold 20px sans-serif';ctx.fillText(titulo,16,25,284);
      ctx.font='bold 17px sans-serif';ctx.fillStyle=e.pausa?'#ffce89':'#b3f0e0';ctx.fillText(estado,16,74,284);
      ctx.font='13px sans-serif';ctx.fillStyle='#a7bab8';ctx.fillText('OFICINA • SIMULAÇÃO',16,101);
      textura.needsUpdate=true;
    });
    return b;
  }
  function massa(p,n,x,y,z,w,h,d,c=C.farinha){
    return esfera(p,n,x,y,z,w,h,d,c,'fosco');
  }
  function pao(p,x,y,z,i){
    const o=grupo(p,'Pão cenográfico',x,y,z);
    const m=massa(o,'Casca do pão',0,0,0,.084,.057,.066,(i%2)?0xbb783e:0xc2894b);
    m.material=m.material.clone();
    const cortes=[];
    for(let n=0;n<3;n++){
      const a=esfera(o,'Corte superficial da massa',-.036+n*.032,.050-Math.abs(n-1)*.004,0,.021,.007,.035,0xe9b76f,'fosco');
      a.rotation.y=-.45;a.material=a.material.clone();cortes.push(a);
    }
    return {o,m,cortes};
  }
  function mostrador(p,n,x,y,z,r,cor=C.verde){
    const d=grupo(p,n,x,y,z);
    eixo(d,'Base espessa do mostrador',0,0,0,r,.034,'z',C.escovado);
    eixo(d,'Face fosca sem valores de processo',0,0,.022,r*.88,.007,'z',C.claro);
    anel(d,'Aro do mostrador',0,0,.023,r*.91,C.escovado,'z');
    for(let i=0;i<7;i++){
      const a=(i-3)*.59;
      const m=cx(d,'Traço sem unidade no mostrador',r*.70*Math.sin(a),r*.70*Math.cos(a),.028,.004,r*.15,.003,C.grafite,'fosco');
      m.rotation.z=-a;
    }
    const ponteiro=grupo(d,'Ponteiro decorativo',0,0,.030);
    cx(ponteiro,'Agulha contrastante do mostrador',0,r*.27,0,.006,r*.68,.009,cor,'fosco');
    eixo(ponteiro,'Rebite da agulha',0,0,.007,r*.12,.009,'z',C.grafite);
    return ponteiro;
  }
  function animacaoDeFluxo(p,n,pontos,r,cor){
    const {curve}=caminho(p,'Tubulação conectada · '+n,pontos,r,C.escovado);
    const m=new T.MeshBasicMaterial({color:cor,transparent:true,opacity:.78,depthWrite:false,toneMapped:false});
    const sinais=Array.from({length:6},(_,i)=>{
      const dot=esfera(p,'Marcador visual de fluxo · '+n,0,0,0,r*.56,r*.56,r*.56,m);
      curve.getPointAt(i/6,dot.position);dot.position.z+=r*.825;
      return dot;
    });
    return (t,visivel,efeitos)=>{
      for(const [i,s] of sinais.entries()){
        s.visible=visivel&&efeitos;
        if(s.visible){curve.getPointAt((t*.48+i/sinais.length)%1,s.position);s.position.z+=r*.825;}
      }
    };
  }

  let montar;
  if(id==='padaria-amassadeira'){
    base(.96,.81);
    inox(g,'Coluna traseira de chapa dobrada',.182,.618,-.195,.459,.945,.401,C.branco,.078);
    inox(g,'Faixa de acabamento da amassadeira',.182,.418,.013,.443,.093,.016,C.verde);
    inox(g,'Cabeçote arredondado',.060,1.030,-.149,.669,.222,.479,C.branco,.067);
    inox(g,'Borda inferior do cabeçote',.060,.925,-.126,.617,.027,.455,C.escovado);
    for(const x of [.235,.330])for(let i=0;i<7;i++)cx(g,'Ranhura de ventilação',x,.516+i*.024,.012,.063,.009,.013,C.grafite);
    painel(g,'AMASSADEIRA',.217,1.021,.103,.262,.102);
    const x=-.117,z=.106;
    cil(g,'Prato de apoio da cuba',x,.294,z,.282,.145,C.verde);
    cil(g,'Junta inferior do prato',x,.366,z,.282,.028,C.escovado);
    const b=grupo(g,'Cuba e massa giratórias',x,.368,z);
    cubaRedonda(b,'Cuba em inox com interior oco',0,0,0,.299,.363);
    const massaBruta=massa(b,'Massa sendo dobrada',.003,.155,.033,.171,.101,.156);
    const dobras=[];
    for(let i=0;i<6;i++){
      const a=i*TAU/6;
      const f=massa(b,'Dobra espessa da massa',Math.cos(a)*.103,.174,Math.sin(a)*.101,.068,.046,.051,i%2?0xe0b786:0xe9c394);
      f.rotation.y=-a+.63;dobras.push([f,a]);
    }
    const saia=anel(g,'Cinta de retenção do suporte da cuba',x,.339,z,.261,C.claro);
    saia.scale.y*=.76;
    for(let j=0;j<8;j++){
      const u=j*TAU/8;
      parafuso(g,x+.226*Math.cos(u),.360,z+.226*Math.sin(u),'y',.013);
    }
    const esp=grupo(g,'Espiral de amassar',x-.055,.742,z-.095);
    cil(esp,'Eixo sob o cabeçote',0,.110,0,.027,.231,C.escovado);
    const vertices=[];
    for(let i=0;i<=38;i++){
      const a=i/38*TAU*1.57,r=.047+.035*i/38;
      vertices.push([r*Math.cos(a),-.026-i/38*.24,r*Math.sin(a)]);
    }
    caminho(esp,'Espiral robusta de inox',vertices,.022,C.claro);
    const prot=grupo(g,'Grade móvel de segurança',x,.753,.119);
    const arco=[];
    for(let i=0;i<=18;i++){const a=i/18*PI;arco.push([.291*Math.cos(a),.034,.283*Math.sin(a)]);}
    caminho(prot,'Aro frontal semicircular da grade',arco,.012,C.escovado);
    cx(g,'Travessa de ancoragem ao cabeçote',x,.742,.069,.608,.051,.094,C.escovado);
    cx(prot,'Perfil de articulação da grade',0,.021,0,.581,.028,.034,C.escovado);
    for(let j=0;j<11;j++){
      const xx=(j-5)*.050,zz=Math.sqrt(1-(xx/.291)**2)*.282;
      const lam=cx(prot,'Barra de segurança',xx,.030,zz/2,.011,.012,zz,C.claro);lam.castShadow=false;
    }
    for(const a of [-.240,.240]){
      cx(g,'Chapa de apoio da grade',x+a,.749,.093,.068,.063,.072,C.grafite);
      eixo(prot,'Pino da dobradiça da grade',a,0,0,.018,.068);
    }
    puxador(prot,0,.035,.290,.114);
    montar=(v,t,e)=>{
      prot.rotation.x=-v*1.28;
      if(e.rodando){
        b.rotation.y=t*1.26;esp.rotation.y=-t*4.0;
        const f=t*4.1;
        massaBruta.scale.set(.171*(1+.15*Math.sin(f)),.101*(1-.17*Math.sin(f)),.156);
        massaBruta.position.x=.017*Math.sin(f);massaBruta.position.z=.033+.014*Math.cos(f);
        for(const [m,a] of dobras){
          const p=.5+.5*Math.sin(f-a*1.4);
          m.position.set((.112-.039*p)*Math.cos(a),.156+.053*p,(.107-.030*p)*Math.sin(a));
          m.scale.set(.064+.028*p,.027+.026*p,.050-.012*p);
          m.rotation.z=.34*(p-.5);
        }
      }
    };
  }else if(id==='padaria-forno'){
    base(1.34,.81);
    const corpo=grupo(g,'Gabinete modular de duas câmaras',-.102,0,-.022);
    for(const x of [-.470,.470])inox(corpo,'Laterais isoladas',x,.663,0,.107,1.135,.727,C.inox);
    inox(corpo,'Chapa traseira isolada',0,.675,-.342,.961,1.113,.077,C.escovado);
    inox(corpo,'Tampo superior',0,1.246,0,1.043,.064,.743,C.inox,.026);
    const conjuntos=[];
    for(const [i,y] of [.43,.94].entries()){
      inox(corpo,'Lastro mineral assentado',0,y-.203,.007,.848,.079,.616,0x887460,.024);
      inox(corpo,'Teto interno da câmara',0,y+.201,0,.882,.049,.655,C.grafite,.019);
      for(const x of [-.404,.404]){
        cx(corpo,'Trilho de apoio da bandeja',x,y-.100,.012,.037,.027,.627,C.claro);
        cx(corpo,'Luz rebaixada na câmara',x*.966,y+.132,.007,.019,.026,.431,0x9f8170,'fosco');
      }
      const lampadas=[];
      for(const x of [-.236,0,.236]){
        const l=mat(C.quente,'luz').clone();lampadas.push(l);
        cx(corpo,'Resistência cenográfica presa sob o teto',x,y+.168,-.023,.034,.027,.539,l);
      }
      const tab=grupo(corpo,'Assadeira apoiada nos trilhos',0,y-.083,-.035);
      inox(tab,'Bandeja de pão',0,0,0,.769,.023,.531,C.escovado,.021);
      for(const x of [-.381,.381])cx(tab,'Aba levantada da assadeira',x,.017,0,.018,.032,.531,C.inox);
      const paes=[];
      for(const [j,x] of [-.238,0,.238].entries())for(const z of [-.117,.104])paes.push(pao(tab,x,.052,z,j));
      const ame=mat(C.quente,'luz').clone();
      cx(corpo,'Reflexo térmico fixo no fundo da câmara',0,y-.129,-.296,.781,.021,.009,ame);
      const listras=[];
      for(let j=0;j<7;j++)cx(corpo,'Veio no lastro mineral',-.297+j*.099,y-.161,-.17,.008,.002,.385,0xaa937b,'fosco');
      for(let j=0;j<4;j++){
        const mr=new T.MeshBasicMaterial({color:0xffc77e,transparent:true,opacity:.0,depthWrite:false,side:T.DoubleSide});
        const l=caminho(corpo,'Reflexo térmico abstrato dentro da câmara',[[-.276+j*.159,y-.087,-.218],[-.261+j*.159,y-.025,-.219],[-.277+j*.159,y+.053,-.216],[-.259+j*.159,y+.116,-.218]],.008,mr).o;
        l.visible=false;listras.push(l);
      }
      const dobr=grupo(corpo,'Dobradiça inferior do módulo '+(i+1),0,y-.188,.362);
      const face=molduraFrontal(dobr,'Porta com vidro previsto na referência',0,.188,0,.929,.318,true);
      for(const x of [-.386,.386]){
        eixo(dobr,'Eixo de abertura preso à face',x,0,0,.023,.099);
        cx(corpo,'Berço da dobradiça',x,y-.186,.337,.108,.069,.092,C.escovado);
      }
      puxador(face,0,.168,.056,.565);
      conjuntos.push({dobr,tab,lampadas,paes,ame,listras});
    }
    inox(g,'Coluna dos controladores',.500,.669,-.041,.264,1.107,.672,C.grafite,.055);
    for(const y of [.492,.985]){
      painel(g,y>.7?'FORNO A':'FORNO B',.496,y,.304,.203,.119);
      for(let i=0;i<4;i++)cx(g,'Comando do módulo',.445+.038*i,y-.124,.309,.023,.027,.013,C.escovado);
    }
    montar=(v,t,e)=>{
      conjuntos[1].dobr.rotation.x=v*1.51;
      conjuntos[1].tab.position.z=-.035+Math.max(0,(v-.47)/.53)*.192;
      for(const [j,{lampadas,paes,ame,listras}] of conjuntos.entries()){
        ame.emissiveIntensity=e.rodando?.7+.3*Math.sin(t*3.2-j):.06;
        for(const m of lampadas)m.emissiveIntensity=e.rodando?1.12+.26*Math.sin(t*4):.14;
        for(const [i,d] of listras.entries()){
          d.visible=e.rodando&&e.efeitos;
          if(d.visible){d.position.y=.026*Math.sin(t*2.9+i);d.material.opacity=.12+.21*Math.sin(t*3.2+i)**2;}
        }
        if(e.rodando)paes.forEach(({o,m,cortes},i)=>{
          const f=T.MathUtils.smoothstep((t*.27+(i%3)*.09+j*.24)%1,.03,.89);
          o.position.y=.044+.012*f;
          o.scale.set(.86+.13*f,.75+.30*f,.88+.12*f);
          m.material.color.setRGB(.74-.22*f,.47-.26*f,.24-.16*f);
          for(const [k,c] of cortes.entries()){
            c.scale.y=.006+.005*f;c.rotation.y=-.45+.04*(k-1)*f;
          }
        });
      }
    };
  }else if(id==='padaria-divisora'){
    base(.87,.66);
    inox(g,'Pedestal fundido',-.035,.376,-.033,.657,.633,.472,C.branco,.064);
    inox(g,'Painel de acesso frontal',-.024,.426,.212,.455,.400,.037,C.escovado,.038);
    for(const x of [-.217,.172])for(const y of [.271,.573])parafuso(g,x,y,.236);
    const prato=grupo(g,'Prato e porções de massa',-.051,.637,.048);
    cil(prato,'Base circular da divisora',0,0,0,.259,.098,C.inox);
    tampaAnel(prato,'Anel de retenção integrado',0,.050,0,.254,.045,C.azul);
    const porcoes=[];
    const massaInteira=massa(prato,'Massa inteira antes da divisão',0,.064,0,.198,.041,.198,0xe4bf90);
    for(let i=0;i<7;i++){
      const a=i*TAU/7;
      const m=massa(prato,'Porção individual',Math.cos(a)*.143,.064,Math.sin(a)*.143,.055,.045,.054,0xe7bd8b);
      porcoes.push({m,a});
    }
    const centroPorcao=massa(prato,'Porção central',0,.064,0,.056,.046,.056,0xe7bd8b);
    porcoes.push({m:centroPorcao,a:null});
    for(const {m} of porcoes)m.visible=false;
    for(const x of [-.239,.174])inox(g,'Coluna traseira da prensa',x,.929,-.153,.092,.571,.117,C.escovado,.023);
    inox(g,'Travessa do mecanismo de alavanca',-.032,1.174,-.153,.505,.155,.187,C.branco);
    const cart=grupo(g,'Braço basculante do disco divisor',-.050,.997,-.092);
    inox(g,'Berço do eixo basculante do divisor',-.050,.997,-.141,.427,.053,.122,C.escovado);
    for(const x of [-.204,.204])eixo(cart,'Pino do conjunto basculante',x,0,0,.021,.092);
    const o=grupo(cart,'Cabeçote e disco divisor articulados',0,-.153,.140);
    cil(o,'Cilindro superior',0,.079,0,.153,.133,C.inox);
    cil(o,'Disco de divisão',0,-.043,0,.230,.090,C.azul);
    for(let i=0;i<14;i++){
      const a=i*TAU/14;
      const bar=cx(o,'Friso vertical do disco',Math.cos(a)*.227,-.042,Math.sin(a)*.227,.033,.067,.015,C.claro);
      bar.rotation.y=PI/2-a;
    }
    const alavanca=grupo(g,'Alavanca manual',.258,1.072,-.120);
    eixo(alavanca,'Eixo lateral ligado à travessa',0,0,0,.028,.136);
    caminho(alavanca,'Haste curvada da alavanca',[[.055,0,0],[.077,.10,0],[.074,.274,.065],[.069,.501,.125]],.018,C.inox);
    eixo(alavanca,'Manopla da alavanca',.069,.510,.128,.033,.117,'z',C.grafite);
    painel(g,'DIVISORA',.076,.478,.248,.222,.102);
    montar=(v,t,e)=>{
      cart.rotation.x=-v*1.26;
      if(e.rodando){
        const ciclo=(t*.71)%1;
        const fase=T.MathUtils.smoothstep(ciclo,.06,.42)*(1-T.MathUtils.smoothstep(ciclo,.52,.85));
        alavanca.rotation.x=-.52*fase;o.position.y=-.153-.093*fase;
        const cortada=ciclo>.47;
        massaInteira.visible=!cortada;
        massaInteira.scale.y=.042*(1-.24*fase);
        porcoes.forEach(({m,a},i)=>{
          m.visible=cortada;
          if(a!=null){
            const r=.126+.029*T.MathUtils.smoothstep(ciclo,.50,.95);
            m.position.x=r*Math.cos(a);m.position.z=r*Math.sin(a);
          }
          m.scale.y=.046*(1-.22*fase)+.001*Math.sin(i+ciclo*10);
        });
      }
    };
  }else if(id==='laticinios-pasteurizador'){
    base(1.45,.80);
    for(const x of [-.648,.648])for(const z of [-.300,.28])cx(g,'Montante inox do skid',x,.456,z,.050,.694,.053,C.escovado);
    for(const z of [-.300,.28])cx(g,'Travessa superior do skid',0,.812,z,1.34,.049,.050,C.inox);
    for(const x of [-.648,.648])cx(g,'Travessa lateral soldada',x,.812,0,.054,.049,.578,C.inox);
    const tx=-.156,ty=.491,tz=-.104;
    cx(g,'Apoio inferior do trocador',tx,.239,tz,.489,.079,.392,C.grafite);
    for(let i=0;i<13;i++)inox(g,'Placa ondulada do trocador',tx-.180+i*.028,ty,tz,.015,.461,.327,i%2?C.escovado:C.claro,.006);
    for(const x of [tx-.231,tx+.231]){
      inox(g,'Cabeceira reforçada das placas',x,ty,tz,.049,.509,.378,C.azul,.020);
      for(const y of [.286,.697])for(const z of [-.239,.063])parafuso(g,x,y,z,'x',.018);
    }
    for(const z of [-.253,.060])for(const y of [.287,.699])
      eixo(g,'Tirante preso às cabeceiras',tx,y,z,.013,.516);
    const x=-.518;
    cil(g,'Base da coluna de equilíbrio',x,.271,-.128,.116,.175,C.escovado);
    cubaRedonda(g,'Vaso de equilíbrio da exposição',x,.340,-.128,.128,.320,C.claro);
    cil(g,'Tampa do vaso apoiada no aro',x,.683,-.128,.135,.031,C.inox);
    const frio=animacaoDeFluxo(g,'lado frio',[[-.551,.351,-.128],[-.552,.307,.081],[-.523,.294,.242],[-.333,.286,.249],[-.280,.304,.097],[-.348,.361,.060]],.022,C.frio);
    const quente=animacaoDeFluxo(g,'lado quente',[[.080,.668,.060],[.188,.668,.060],[.247,.650,.116],[.247,.527,.224],[.247,.321,.226],[.358,.267,.221]],.022,C.quente);
    caminho(g,'Ligação da bomba ao módulo',[[.358,.267,.221],[.422,.263,.143],[.422,.232,-.039],[.227,.232,-.143]],.025,C.escovado);
    eixo(g,'Bomba sanitária aparafusada à base',.426,.241,-.159,.069,.338);
    for(let j=0;j<7;j++)eixo(g,'Aleta da bomba',.303+j*.039,.241,-.159,.072,.010,'x',C.escovado);
    const pontoFrio=mostrador(g,'Mostrador do lado frio',-.503,.755,.281,.046,C.azul);
    const pontoQuente=mostrador(g,'Mostrador do lado quente',.111,.755,.281,.046,C.laranja);
    for(const x of [-.503,.111]){
      cx(g,'Haste de apoio do mostrador',x,.761,.261,.023,.111,.035,C.escovado);
      cx(g,'Pé do mostrador sobre o perfil',x,.808,.273,.085,.024,.065,C.grafite);
    }
    const spans=[];
    for(let i=0;i<2;i++)for(let j=0;j<7;j++){
      const m=mat(i?C.quente:C.frio,'luz').clone();
      cx(g,'Trilha de fluxo didática',-.290+j*.046,.419+i*.130,.076,.024,.025,.009,m);
      spans.push([m,i,j]);
    }
    inox(g,'Suporte do console elevado',.488,.659,-.193,.126,.523,.100,C.escovado);
    painel(g,'TROCADOR',.479,.816,-.098,.269,.116);
    montar=(v,t,e)=>{
      frio(t,e.rodando,e.efeitos);quente(t,e.rodando,e.efeitos);
      pontoFrio.rotation.z=e.rodando?.37+.23*Math.sin(t*2.81):-.70;
      pontoQuente.rotation.z=e.rodando?-.42+.19*Math.sin(t*2.81-.80):-.70;
      for(const [m,i,j] of spans){
        const a=((Math.floor(t*8)+(i?j:-j))%7+7)%7;
        m.emissiveIntensity=e.rodando?(a<2?.94:.16):0;
      }
    };
  }else if(id==='laticinios-cuba'){
    base(1.39,.83);
    const x=-.067;
    for(const xx of [-.423,.291])for(const z of [-.226,.234]){
      inox(g,'Pé arredondado soldado à cuba',xx,.278,z,.116,.304,.124,C.escovado);
      cx(g,'Base da solda e apoio da cuba',xx,.399,z,.192,.054,.181,C.grafite);
    }
    const cuba=grupo(g,'Cuba oval de inox',x,.404,.017);cuba.scale.x=1.61;
    cubaRedonda(cuba,'Interior oco e camisa externa',0,0,0,.304,.436,C.inox);
    const fundo=grupo(cuba,'Superfície ilustrativa de creme',0,.191,0);
    cil(fundo,'Mistura opaca dentro da cuba',0,.010,0,.247,.072,C.leite,'fosco');
    const veios=[];
    for(let j=0;j<9;j++){
      const m=esfera(fundo,'Veio ilustrativo na superfície',.135*Math.sin(j),.047,.158*Math.cos(j),.048,.005,.012,j%2?0xe1cda1:0xf6ecd5,'fosco');
      m.rotation.y=j*.81;veios.push(m);
    }
    const graos=[];
    for(let j=0;j<14;j++){
      const aa=j*2.40,r=.059+(j%5)*.032;
      const m=massa(fundo,'Grão cenográfico suspenso na cuba',r*Math.sin(aa),.047,r*Math.cos(aa),.014,.007,.015,j%3?0xe7d7ac:0xe3cfa0);
      graos.push({m,aa,r});
    }
    const rotor=grupo(g,'Agitador de pás horizontal',x,.684,.015);
    eixo(rotor,'Eixo que cruza os dois mancais',0,0,0,.025,.911);
    for(const [j,xx] of [-.348,-.163,.027,.217,.337].entries()){
      const pa=grupo(rotor,'Pá presa ao eixo',xx,0,0);pa.rotation.x=j*.61;
      cx(pa,'Suporte da pá',0,-.041,0,.039,.120,.042,C.escovado);
      inox(pa,'Pá em inox',0,-.089,0,.121,.047,.087,C.ambar,.021);
    }
    for(const xx of [x-.473,x+.473])eixo(g,'Mancal sanitário na parede lateral',xx,.684,.015,.051,.050,'x',C.escovado);
    eixo(g,'Motorização lateral protegida',.464,.684,.015,.092,.166,'x',C.azul);
    const h=grupo(g,'Dobradiça traseira da tampa oval',x,.845,-.288);
    const tampo=cil(h,'Tampa oval de inox com vedação',0,.010,.305,.300,.047,C.claro);
    tampo.scale.x*=1.60;tampo.scale.z*=.982;
    for(const xx of [-.254,.254]){
      eixo(h,'Pino de articulação do tampo',xx,0,0,.017,.089);
      cx(g,'Base de dobradiça soldada ao aro',x+xx,.823,-.277,.123,.065,.097,C.escovado);
    }
    puxador(h,0,.034,.518,.217);
    caminho(g,'Saída inferior ligada ao dreno',[[x,.431,.196],[x,.367,.239],[x,.280,.311],[x+.100,.276,.351]],.028,C.escovado);
    eixo(g,'Válvula exterior do dreno',x+.108,.276,.351,.052,.061,'x',C.grafite);
    // O visor exterior não transforma a tampa opaca num vidro imaginário.
    inox(g,'Braço do comando',.455,.448,-.149,.088,.381,.110,C.escovado);
    painel(g,'CUBA DE LATICÍNIOS',.439,.705,-.068,.270,.137);
    const indicador=mostrador(g,'Indicador exterior da cuba',-.399,.796,.225,.052,C.verde);
    cx(g,'Pescoço do indicador preso ao vaso',-.399,.753,.221,.028,.077,.033,C.escovado);
    const indicadorMistura=[];
    for(let i=0;i<5;i++){
      const l=mat(C.verde,'luz').clone();indicadorMistura.push(l);
      const seg=cx(g,'Marca externa de andamento da cuba',-.267+i*.094,.590,.303,.061,.018,.014,l);
      seg.rotation.y=.06*(i-2);
    }
    cx(g,'Faixa de andamento aparafusada à travessa',-.079,.590,.289,.460,.038,.027,C.grafite);
    montar=(v,t,e)=>{
      h.rotation.x=-v*1.28;
      if(e.rodando){
        rotor.rotation.x=t*2.15;fundo.rotation.y=.16*Math.sin(t*3);
        for(const {m,aa,r} of graos){
          const a=aa+.14*Math.sin(t*2.2+aa), q=.84+.16*Math.sin(t*1.6-aa);
          m.position.set(r*q*Math.sin(a),.047+.004*Math.sin(t*3+aa),r*q*Math.cos(a));
        }
      }
      const fase=e.rodando?((t*5|0)%5+5)%5:-1;
      indicador.rotation.z=e.rodando?.13+.35*Math.sin(t*2.8):e.pausa?-.40:-.65;
      indicadorMistura.forEach((l,i)=>{l.emissiveIntensity=i===fase?1.34:e.rodando?.24:.05;});
      for(const m of veios)m.visible=e.rodando&&e.efeitos;
    };
  }else if(id==='laticinios-prensa'){
    base(1.10,.72);
    for(const x of [-.461,.461])for(const z of [-.265,.245]){
      inox(g,'Montante vertical do quadro',x,.650,z,.077,1.125,.076,C.inox,.019);
      cx(g,'Sapata de ancoragem',x,.123,z,.144,.028,.140,C.escovado);
    }
    inox(g,'Travessa superior dos cilindros',0,1.212,-.008,1.014,.111,.624,C.inox,.025);
    inox(g,'Berço para drenagem',0,.423,.005,.950,.081,.585,C.escovado,.031);
    for(const z of [-.276,.280])cx(g,'Aba da bacia de drenagem',0,.478,z,.919,.056,.021,C.claro);
    for(const x of [-.446,.446])cx(g,'Parede da bacia',x,.478,0,.017,.055,.588,C.inox);
    const heads=[],queijos=[],seguidores=[];
    for(const [i,x] of [-.271,0,.271].entries()){
      cil(g,'Cilindro preso ao quadro',x,1.130,-.007,.063,.154,i%2?C.azul:C.escovado);
      const e=grupo(g,'Pistão com pratos de apoio',x,.901,-.007);
      cil(e,'Haste do pistão',0,.101,0,.023,.305,C.claro);
      cil(e,'Prato que entra no molde',0,-.065,0,.080,.053,C.inox);
      heads.push(e);
      cubaRedonda(g,'Forma circular perfurada',x,.487,-.007,.100,.123,C.inox);
      queijos.push(cil(g,'Queijo em formação',x,.538,-.007,.079,.060,i===2?0xf3d99a:0xeacc8d,'fosco'));
      seguidores.push(cil(g,'Tampa seguidora apoiada na massa',x,.580,-.007,.080,.023,C.claro));
      for(const y of [.511,.544,.574])for(let j=0;j<7;j++){
        const a=(j-3)*.38;esfera(g,'Furo marcado na forma',x+.097*Math.sin(a),y,-.007+.097*Math.cos(a),.004,.004,.004,C.grafite,'fosco');
      }
    }
    caminho(g,'Saída de soro aparafusada na bacia',[[.365,.435,.019],[.477,.435,.019],[.514,.400,.029],[.514,.341,.058]],.024,C.escovado);
    const dreno=grupo(g,'Coletor apoiado sob a saída',.453,.126,.058);
    cubaRedonda(dreno,'Recipiente de drenagem fora do molde',0,0,0,.087,.141,C.escovado);
    const soro=cil(dreno,'Soro cenográfico no fundo',0,.041,0,.063,.045,0xcbb971,'fosco');
    const gota=esfera(g,'Gota demonstrativa da drenagem',.514,.318,.058,.008,.012,.008,0xe8d89d,'fosco');
    gota.visible=false;
    const agulha=mostrador(g,'Mostrador da prensa',-.350,1.207,.320,.046,C.ambar);
    const pivot=grupo(g,'Dobradiça superior da proteção da prensa',0,.991,.287);
    const gate=grupo(pivot,'Proteção frontal da prensa',-.446,-.251,0);
    for(const y of [-.254,.254])cx(gate,'Perfil horizontal da grade',.450,y,0,.897,.035,.034,C.azul);
    for(let j=0;j<11;j++)cx(gate,'Barra de proteção',j*.088,0,0,.012,.501,.013,C.escovado);
    puxador(gate,.846,.064,.038,.123,true);
    for(const x of [-.451,.451]){
      cx(g,'Fixação da proteção ao quadro',x,.991,.263,.071,.069,.086,C.grafite);
      eixo(pivot,'Pino horizontal da proteção',x,0,0,.014,.067);
    }
    painel(g,'PRENSA',.273,1.210,.318,.232,.110);
    montar=(v,t,e)=>{
      pivot.rotation.x=-v*.70;
      const a=(t*.63)%1;
      gota.visible=e.rodando&&e.efeitos&&a>.29&&a<.83;
      if(gota.visible)gota.position.y=.327-((t*2)%1)*.18;
      agulha.rotation.z=e.rodando?-.28+.52*Math.sin(t*2.4):-.60;
      if(e.rodando){
        heads.forEach((h,i)=>{
          const f=.5+.5*Math.sin(t*3-i*.28);
          h.position.y=.901-f*.230;
          queijos[i].position.y=.538-.006*f;queijos[i].scale.y=.060*(1-.24*f);
          seguidores[i].position.y=.580-.0132*f;
        });
        soro.scale.y=.045+.006*Math.sin(a*PI)**2;
      }
    };
  }else if(id==='laticinios-maturacao'){
    base(.89,.72);
    const y= .806;
    inox(g,'Costas isoladas da câmara',0,y,-.312,.843,1.428,.091,C.escovado);
    for(const x of [-.397,.397]){
      inox(g,'Paredes isoladas',x,y,-.024,.081,1.444,.627,C.inox);
      cx(g,'Guia vertical das prateleiras',x*.812,y,-.137,.018,1.266,.081,C.claro);
    }
    inox(g,'Travessa inferior da porta',0,.151,-.014,.858,.087,.634,C.escovado);
    inox(g,'Compartimento do monobloco',0,1.505,-.021,.867,.302,.641,C.inox);
    for(let i=0;i<9;i++)cx(g,'Grelha frontal da refrigeração',-.310+i*.036,1.497,.304,.019,.133,.012,C.grafite);
    const prateleiras=[],rodas=[],luzesPrateleira=[];
    for(const [i,h] of [.384,.612,.841,1.069,1.284].entries()){
      const p=grupo(g,'Prateleira perfurada '+(i+1),0,h,-.016);prateleiras.push(p);
      for(let j=0;j<11;j++)cx(p,'Arame inox da prateleira',(j-5)*.059,0,0,.007,.011,.520,C.escovado);
      for(const z of [-.236,.235])cx(p,'Aro da prateleira',0,0,z,.690,.023,.022,C.inox);
      for(const [j,x] of [-.207,0,.210].entries())for(const z of [-.111,.138]){
        const r=.070+(i+j)%3*.012;
        const q=cil(p,'Queijo de maturação cenográfico',x,.059,z,r,.096,(i+j)%3===0?0xdeb875:(i+j)%2?0xe9cf93:0xb68352,'fosco');
        q.scale.y*=.76;q.material=q.material.clone();
        const aro=anel(p,'Borda da casca do queijo',x,.081,z,r*.942,(i+j)%2?0xe1bc7a:0xb58347);
        aro.material=aro.material.clone();rodas.push({q,aro,i,j,original:q.material.color.clone(),baseAro:aro.material.color.clone()});
        const etiqueta=inox(p,'Identificação da prateleira',x,.011,z+.092,.059,.021,.012,0x7b9b95,.009);etiqueta.rotation.x=-.14;
      }
      {
        const luz=mat(C.frio,'luz').clone();
        cx(p,'Indicador de acompanhamento fixado ao aro',-.291,.013,.240,.081,.014,.011,luz);
        luzesPrateleira.push(luz);
      }
    }
    const folhas=[];
    for(const lado of [-1,1]){
      const d=grupo(g,'Dobradiça da câmara fria',lado*.401,.765,.301);
      const glass=molduraFrontal(d,'Folha envidraçada do gabinete',-lado*.198,0,0,.392,1.216,true);
      puxador(glass,-lado*.141,.064,.060,.261,true);
      for(const h of [-.466,.465]){
        cil(d,'Pino vertical da porta',0,h,.008,.021,.094,C.inox);
        cx(g,'Chapa de dobradiça presa ao gabinete',lado*.412,.765+h,.278,.081,.073,.099,C.escovado);
      }
      folhas.push([d,lado]);
    }
    const lamp=mat(C.frio,'luz').clone();
    for(const x of [-.331,.331])cx(g,'Iluminação da câmara presa ao perfil',x,.801,.204,.017,1.193,.018,lamp);
    const vent=grupo(g,'Ventilador protegido no monobloco',-.229,1.499,.288);
    eixo(vent,'Miolo do ventilador',0,0,0,.033,.034,'z',C.escovado);
    for(let i=0;i<6;i++){
      const a=i*TAU/6;
      const l=cx(vent,'Pá do ventilador no quadro protegido',Math.cos(a)*.052,Math.sin(a)*.052,-.004,.065,.029,.015,C.azul);
      l.rotation.z=a+.24;
    }
    painel(g,'MATURAÇÃO',.224,1.500,.318,.269,.120);
    const maturo=new T.Color(0xab6438);
    let ultimoTom=-1;
    montar=(v,t,e)=>{
      for(const [d,lado] of folhas)d.rotation.y=lado*v*.92;
      prateleiras[2].position.z=-.016+Math.max(0,(v-.58)/.42)*.105;
      if(e.rodando){
        vent.rotation.z=t*5.1;
        const tom=Math.floor(t*5);
        if(tom!==ultimoTom){
          ultimoTom=tom;
          for(const {q,aro,i,j,original,baseAro} of rodas){
            const f=((t*.114+i*.109+j*.07)%1);
            q.material.color.copy(original).lerp(maturo,T.MathUtils.smoothstep(f,.08,.96)*.58);
            aro.material.color.copy(baseAro).lerp(maturo,T.MathUtils.smoothstep(f,.31,.98)*.51);
          }
        }
      }
      const k=e.rodando?((t*3|0)%5+5)%5:-1;
      luzesPrateleira.forEach((l,i)=>{l.emissiveIntensity=i===k?1.26:e.rodando?.24:.05;});
      lamp.emissiveIntensity=e.rodando?.79:e.inspecao?.53:.10;
    };
  }else{
    base(1.13,.73);
    inox(g,'Gabinete sobre a bancada',0,.414,-.023,1.049,.598,.648,C.inox,.045);
    inox(g,'Tampo da envasadora',0,.729,-.017,1.071,.070,.658,C.claro,.028);
    inox(g,'Acesso frontal ao motor',-.223,.423,.310,.451,.374,.023,C.escovado,.038);
    for(let j=0;j<7;j++)cx(g,'Abertura da ventilação do gabinete',.230,.285+j*.034,.301,.244,.008,.013,C.grafite);
    for(const x of [-.473,.322])inox(g,'Coluna do cabeçote',x,1.023,-.236,.073,.557,.078,C.escovado,.020);
    inox(g,'Travessa sustentada pelas colunas',-.077,1.290,-.185,.858,.072,.140,C.inox,.034);
    const p=grupo(g,'Carrossel com copos e frascos',-.115,.779,.056);
    cil(p,'Mesa rotativa em inox',0,0,0,.281,.066,C.escovado);
    const copos=[];
    for(let i=0;i<8;i++){
      const a=i*TAU/8, x=Math.sin(a)*.211,z=Math.cos(a)*.211;
      cil(p,'Alojamento moldado do copo',x,.035,z,.050,.022,C.grafite);
      cubaRedonda(p,i%2===0?'Copo de iogurte cenográfico':'Copo de kefir cenográfico',x,.052,z,.041,.082,i%2===0?0xcd9f9b:0xc5ddcc);
      const recheio=cil(p,'Nível do recheio visível no copo',x,.063,z,.023,.015,i%2===0?0xf4d0c1:0xf3edd7,'fosco');
      const selo=cil(p,'Tampa lacrada do copo',x,.138,z,.039,.007,i%2===0?0xaa8381:0x87aea2,'fosco');
      recheio.visible=i>=3&&i<=5;selo.visible=i>=6;copos.push({recheio,selo});
    }
    const es=[];
    for(const [i,x] of [-.264,.035].entries()){
      const b=grupo(g,i===0?'Cabeçote de vedação':'Cabeçote de enchimento',x,1.113,-.093);
      cil(b,'Corpo do atuador',0,.035,0,.054,.162,C.azul);
      cil(b,i===0?'Prato da vedação':'Bocal alinhado ao copo',0,-.080,0,i===0?.047:.027,.056,C.claro);
      es.push(b);
      caminho(g,'Conduíte preso à travessa',[[x,1.277,-.178],[x,1.284,-.105],[x,1.223,-.093]],.017,C.escovado);
    }
    const fluxo=cil(g,'Coluna demonstrativa do recheio chegando ao copo',.035,.932,-.093,.009,.116,0xf2dfc8,'fosco');
    fluxo.visible=false;
    const d=grupo(g,'Proteção basculante da envasadora',-.438,1.184,.263);
    const porta=molduraFrontal(d,'Proteção articulada do carrossel',.403,-.188,0,.793,.338,true);
    puxador(porta,.306,-.046,.044,.137);
    for(const x of [0,.792]){
      eixo(d,'Pino horizontal da proteção do carrossel',x,-.015,.006,.018,.074);
      cx(g,'Batente preso ao montante',-.438+x,1.169,.229,.075,.076,.109,C.escovado);
    }
    painel(g,'ENVASE',.405,1.169,.038,.271,.127);
    inox(g,'Base da haste do console',.392,1.088,-.022,.098,.187,.159,C.escovado);
    montar=(v,t,e)=>{
      d.rotation.x=-v*.88;
      fluxo.visible=false;
      if(e.rodando){
        const a=t*1.21, i=Math.floor(a), frac=a-i;
        p.rotation.y=(i+T.MathUtils.smoothstep(frac,.03,.48))*TAU/8;
        const descer=T.MathUtils.smoothstep(frac,.49,.61)*(1-T.MathUtils.smoothstep(frac,.87,.99));
        es.forEach((b,j)=>{b.position.y=1.113-descer*(j===0?.054:.063);});
        const passo=i+(frac>=.48?1:0);
        for(const [j,{recheio,selo}] of copos.entries()){
          const posto=((j+passo)%8+8)%8;
          const enche=posto===3?T.MathUtils.smoothstep(frac,.63,.83):posto>3?1:0;
          recheio.visible=enche>.011;
          recheio.position.y=.059+.034*enche;
          recheio.scale.y=.008+.056*enche;
          selo.visible=posto>=6||(posto===5&&frac>.84);
        }
        fluxo.visible=e.efeitos&&frac>.63&&frac<.85;
        if(fluxo.visible){
          const h=es[1].position.y-.108-.900;
          fluxo.position.y=.900+h*.5;fluxo.scale.y=h;
        }
      }
    };
  }

  function atualizar(abertura=0,t=0,ativo=false,{efeitos=true,abrindo=false}={}){
    const v=ficha.temPorta?T.MathUtils.clamp(Number(abertura)||0,0,1):0;
    const inspecao=ficha.temPorta&&(abrindo||v>.014);
    const pausa=!!ativo&&inspecao;
    const e={efeitos:efeitos!==false,inspecao,pausa,rodando:!!ativo&&!pausa};
    g.userData.estadoOperacao=pausa?'pausada':e.rodando?'ligada':inspecao?'inspecao':'desligada';
    montar(v,Number.isFinite(t)?t:0,e);
    for(const desenhar of paineis)desenhar(t,e);
  }
  atualizar();
  return {g,atualizar};
}

