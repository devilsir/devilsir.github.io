import { recipienteAberto, anelTecnico, linhaTecnica, infraestruturaVisual } from './acabamento_infra.js';
import * as THREE from '../../vendor/three.module.js';
import { cilindro, esfera, grupo } from '../render/kit.js';
import { malha, material } from '../render/temas.js';
import { CANTEIROS_HORTA, INGREDIENTES_FERMENTADOS, PRODUTOS_FERMENTADOS } from '../sim/fermentados.js';
import { nivelExpansaoPlantacao } from '../sim/expansao_plantacao.js';
import { criarPoteConserva, polirEquipamentoFermentados } from './acabamento_fermentados.js';
import { etiquetaCurva } from './etiqueta3d.js';
import { geoFolhaGraminea, geoFolhaOval3D, geoFolhaVideira, geoPetalaCurva } from './campo/comum.js';

const X = -24.2, Z = 16;
const ouro = 0xc29352, cobre = 0xaa6947, verde = 0x26483c, madeira = 0x81583e, inox = 0xaebdb4;
const lotesPorMaquina = Object.groupBy(Object.keys(PRODUTOS_FERMENTADOS),id=>PRODUTOS_FERMENTADOS[id].maquina);

export function montarFabricaFermentados(pai,{s,add,bloco,placa}) {
  const raiz = add(pai,grupo('Oficina de fermentados e pomar'),X,0,Z);
  const predio = add(raiz,grupo('Oficina de fermentados'),0,0,0);
  const jardim = add(raiz,grupo('Horta e pomar'),0,0,0);
  const ventilacao=infraestruturaVisual(predio,{add,bloco,placa},'ventilacaoOficina',.08,3.73,12.58,Math.PI);
  const colisoes = [], postos = {}, locais = {}, canteiros = {}, canteirosExtras = [], bancadas = [], culturas = [];
  const botoes = [], acoesTampa = new Map();
  const luzInterior = add(predio,new THREE.PointLight(0xffe7ca,39,12,1.75),0,3.8,6.4);
  luzInterior.visible = false;
  const col = (x0,x1,z0,z1) => colisoes.push([X+x0,X+x1,Z+z0,Z+z1]);
  const b = (w,h,d,x,y,z,chave='pintura',cor=verde,p=predio) => bloco(p,w,h,d,x,y,z,chave,cor);
  function nervuras(p,n,x,y,z,w,passo,h,d,cor,nome='Aletas de ventilação embutidas'){
    const chave='inoxEscuro', g=new THREE.BoxGeometry(w,h,d);
    const grade=new THREE.InstancedMesh(g,material(chave,undefined,cor),n);
    const pose=new THREE.Object3D();
    for(let i=0;i<n;i++){
      pose.position.set(x,y+i*passo,z);pose.rotation.x=.20;pose.updateMatrix();
      grade.setMatrixAt(i,pose.matrix);
    }
    grade.computeBoundingSphere();
    grade.name=nome;grade.castShadow=false;
    grade.userData.matKey=chave;grade.userData.cor=cor;grade.userData.ignorarRaio=true;
    p.add(grade);return grade;
  }
  const c = (p,rt,rb,h,x,y,z,chave,cor,n=14) => add(p,cilindro(rt,rb,h,chave,cor,n),x,y,z);
  const e = (p,r,x,y,z,chave,cor) => add(p,esfera(r,chave,cor,9),x,y,z);
  const chapa = (p,w,h,x,y,z,titulo,sub='',rot=0) => {
    const borda = b(w+.13,h+.095,.055,x,y,z,'pintura',verde,p);
    borda.rotation.y = rot;
    placa(p,w,h,x+.039*Math.sin(rot),y,z+.039*Math.cos(rot),titulo,sub,rot);
  };
  const lampadas = [];
  const lampada = (p,x,y,z,w) => {
    b(w,.11,.315,x,y,z,'pintura',verde,p);
    b(w*.92,.025,.21,x,y-.064,z,'led',0xffdca3,p).castShadow = false;
  };

  b(9.70,.12,12.9,0,-.06,6.4,'pedraVinicola',0xc4bfa5);
  b(2.92,.045,4.68,0,-.021,-2.32,'passeioVinicola',0xe6d4b3);
  b(2.72,.026,12.08,0,.014,6.42,'pedraVinicola',0xdfd0a4).castShadow = false;
  for (const x of [-1.42,1.42]) b(.044,.015,11.86,x,.03,6.42,'pintura',ouro).castShadow = false;
  b(6.50,.15,1.83,0,2.77,-.86,'madeira',madeira);
  b(6.70,.095,1.94,0,2.89,-.86,'pintura',verde);
  for (const x of [-2.92,2.92]) {
    b(.145,2.74,.145,x,1.37,-1.65,'madeira',madeira);
    col(x-.12,x+.12,-1.77,-1.53);
  }
  chapa(predio,4.37,.67,0,3.60,-.127,'OFICINA DE FERMENTADOS','PADARIA E CULTURAS   /   HORTA E POMAR',Math.PI);

  const teto = add(predio,grupo('Telhado da oficina'),0,0,0);
  // Duas águas baixas: fachada rural sem esconder as bancadas do chão.
  for (const lado of [-1,1]) {
    const agua = b(4.92,.15,13.36,lado*2.45,5.026,6.35,'pintura',0x4b685a,teto);
    agua.userData.neveSuperficie='telhado';
    agua.rotation.z = -lado*.135;
    for (let i=1;i<7;i++) {
      const x = (i+.35)*.72;
      b(.034,.049,13.36,lado*x,5.462-x*.135,6.35,'inoxEscuro',0x627c66,teto).castShadow = false;
    }
  }
  b(.32,.18,13.48,0,5.477,6.35,'pintura',0x3e5549,teto);
  for (const z of [-.061,12.73]) {
    const empena = new THREE.Shape();
    empena.moveTo(-4.78,4.62); empena.lineTo(4.78,4.62); empena.lineTo(4.78,4.72);
    empena.lineTo(0,5.37); empena.lineTo(-4.78,4.72); empena.closePath();
    add(teto,malha(new THREE.ExtrudeGeometry(empena,{depth:.138,bevelEnabled:false}),'rebocoVinicola',0xbeb18f),0,0,z);
  }
  b(9.56,.44,.16,0,4.56,.015,'rebocoVinicola',0xbeb18f);
  b(9.56,.44,.16,0,4.56,12.79,'rebocoVinicola',0xbeb18f);
  b(9.58,4.47,.18,0,2.235,12.78,'rebocoVinicola',0xcfc5a6);
  b(9.52,.53,.125,0,.27,12.66,'pintura',verde);
  col(-4.84,4.84,12.68,12.88);
  for (const lado of [-1,1]) {
    const x = lado*3.05;
    b(3.43,.98,.19,x,.49,0,'pedraVinicola',0xb0a78b);
    b(3.43,1.26,.18,x,3.81,0,'rebocoVinicola',0xc9bd9e);
    b(3.30,.095,.27,x,1.02,-.015,'madeira',madeira);
    b(3.30,.095,.25,x,3.145,-.015,'madeira',madeira);
    for (const dx of [-1.60,0,1.60]) b(.105,2.14,.193,x+dx,2.08,0,'pintura',verde);
    b(3.16,2.07,.041,x,2.08,.035,'vidro',0xbddecd).castShadow = false;
    b(.13,3.20,.25,lado*1.32,1.60,-.025,'madeira',madeira);
    col(lado < 0 ? -4.83 : 1.26,lado < 0 ? -1.26 : 4.83,-.126,.126);
  }
  b(2.74,.11,.27,0,3.19,0,'madeira',madeira);
  b(2.63,.025,.49,0,.012,-.055,'pintura',ouro).castShadow = false;

  function paredeLateral(x,z0,z1) {
    const d = z1-z0, z = (z0+z1)/2;
    b(.19,1.06,d,x,.53,z,'pedraVinicola',0xb0a78b);
    b(.19,1.34,d,x,3.785,z,'rebocoVinicola',0xc9bd9e);
    b(.21,.078,d,x,1.08,z,'madeira',madeira);
    b(.21,.078,d,x,3.07,z,'madeira',madeira);
    for (let p=z0+.09;p<z1;p+=Math.min(2.08,d-.18)) b(.20,2.03,.08,x,2.075,p,'pintura',verde);
    b(.035,1.91,d-.20,x,2.09,z,'vidro',0xb6dace).castShadow = false;
    col(x-.102,x+.102,z0,z1);
  }
  paredeLateral(4.78,.06,12.70);
  paredeLateral(-4.78,.06,5.47);
  paredeLateral(-4.78,7.62,12.70);
  b(.26,.98,2.15,-4.78,3.96,6.545,'rebocoVinicola',0xb9ab88);
  for (const z of [5.51,7.58]) b(.28,3.49,.12,-4.78,1.745,z,'madeira',madeira);
  b(.55,.033,2.15,-4.77,.018,6.545,'pintura',ouro).castShadow = false;
  chapa(predio,1.70,.36,-4.93,3.76,6.545,'HORTA E POMAR','',-Math.PI/2);
  for (const z of [2.64,6.50,10.55]) {
    b(9.38,.18,.22,0,4.44,z,'madeira',madeira);
    for (const x of [-2.53,2.53]) {
      b(.045,.32,.045,x,4.21,z,'inoxEscuro',0x45594e);
      lampada(predio,x,4.01,z,1.33);
    }
  }
  chapa(predio,4.80,.45,0,2.93,12.655,'Da terra à bancada','PÃO   •   LATICÍNIOS   •   CONSERVAS   •   MACERAÇÃO',Math.PI);
  for (const x of [-1.4,1.4]) {
    b(.260,.08,.54,x,.055,12.29,'inoxEscuro',0x7d8c7c);
    for (let i=0;i<6;i++) b(.115,.012,.026,x,.101,12.10+i*.073,'painel',0x26322c).castShadow = false;
  }

  function baseMaquina(id,titulo,sub,x,z,lado) {
    const p = add(predio,grupo(titulo),x,0,z);
    p.rotation.y = lado*Math.PI/2;
    const w = 3.33, d = 1.77;
    b(w,.115,d,0,1.03,0,'inox',inox,p);
    for (const dx of [-1.53,1.53]) for (const dz of [-.73,.73]) b(.11,1.01,.11,dx,.508,dz,'inoxEscuro',0x4e5b50,p);
    b(w-.08,.075,d-.16,0,.29,0,'madeiraClara',madeira,p);
    const cabecalho=add(p,grupo('Cabeçalho apoiado da estação'),0,0,0);
    const corpoCabecalho=b(w,.47,.13,0,2.95,-.77,'pintura',verde,cabecalho);
    corpoCabecalho.name='Corpo do cabeçalho';
    for(const x of [-1.55,1.55]){
      const coluna=b(.085,1.67,.094,x,1.91,-.762,'inoxEscuro',0x4e5b50,cabecalho);
      coluna.name='Montante apoiado na bancada';
      const base=b(.156,.018,.153,x,1.091,-.756,'inox',inox,cabecalho);
      base.name='Base do montante';
    }
    chapa(cabecalho,3.02,.35,0,2.95,-.678,titulo,sub);
    // O indicador fica encaixado no cabeçalho, em vez de ser um cubo no ar.
    const luzStatus=add(cabecalho,grupo('Indicador encaixado no cabeçalho'),1.603,3.063,-.704);
    const aro=c(luzStatus,.038,.040,.041,0,0,.004,'inoxEscuro',0x3f564d,16);
    aro.name='Aro fixado ao cabeçalho';aro.rotation.x=Math.PI/2;aro.castShadow=false;
    const off=c(luzStatus,.024,.024,.015,0,0,.024,'ledOff',0x9d8148,16);
    const on=c(luzStatus,.024,.024,.015,0,0,.024,'led',0x59e998,16);
    off.name='Indicador apagado';on.name='Indicador aceso';
    off.rotation.x=on.rotation.x=Math.PI/2;
    off.castShadow=on.castShadow=false;on.visible=false;
    lampadas.push({id,on,off});
    col(x-1.18,x+1.18,z-w/2,z+w/2);
    postos[id] = [X+x+lado*1.76,0,Z+z];
    locais[id] = p;
    p.userData.fermentados = id;
    return p;
  }

  const padaria = baseMaquina('padaria','PADARIA','AMASSAMENTO  /  FERMENTAÇÃO  /  FORNO',-3.48,2.85,1);
  const forno = add(padaria,grupo('Forno elétrico'),.62,0,0);
  // A frente abre num pivô; o interior tem paredes, não um bloco sólido.
  for(const x of [-.737,.737]) b(.106,1.136,1.37,x,1.686,-.041,'inoxEscuro',0x536456,forno);
  b(1.55,.135,1.37,0,1.177,-.041,'inoxEscuro',0x536456,forno);
  b(1.55,.232,1.37,0,2.165,-.041,'inoxEscuro',0x536456,forno);
  b(1.44,1.060,.10,0,1.670,-.695,'inoxEscuro',0x566054,forno);
  b(1.46,.242,.076,0,2.123,.701,'painel',0x253531,forno);
  const dobradicaForno=add(forno,grupo('Porta articulada do forno'),0,1.332,.776);
  for(const x of [-.614,.614])b(.093,.682,.060,x,.33,0,'inoxEscuro',0x4e5c53,dobradicaForno);
  for(const y of [.037,.645])b(1.32,.092,.061,0,y,0,'inoxEscuro',0x4e5c53,dobradicaForno);
  const vidroForno = new THREE.Mesh(new THREE.BoxGeometry(1.128,.528,.013),
    new THREE.MeshPhysicalMaterial({color:0xb5cabc,transparent:true,opacity:.20,depthWrite:false,roughness:.21}));
  vidroForno.userData.descartarMaterial=true;add(dobradicaForno,vidroForno,0,.338,.012);
  for (const x of [-.325,.325]) b(.055,.046,.094,x,.625,.059,'inoxEscuro',0x303e35,dobradicaForno);
  b(.736,.049,.052,0,.627,.100,'inoxEscuro',0x303e35,dobradicaForno);
  for(const x of [-.62,.62])c(forno,.036,.036,.123,x,1.332,.793,'inox',inox).rotation.z=Math.PI/2;
  const bandejaQuente=add(forno,grupo('Assadeira deslizante do forno'),0,1.449,.118);
  b(1.231,.033,.972,0,0,0,'inoxEscuro',0x364139,bandejaQuente);
  for(const x of [-.575,.575]) b(.040,.094,.94,x,.041,0,'inox',inox,bandejaQuente);
  const paesQuentes=[];
  for(const x of [-.343,0,.343]){
    const p=add(bandejaQuente,grupo('Pão dentro do forno'),x,.073,0);
    e(p,.166,0,0,0,'palha',0xc48d55).scale.set(.86,.56,1.07);
    for(const z of [-.062,.008,.079]){
      const corte=e(p,.045,0,.087,z,'papel',0xe9c791);
      corte.scale.set(.96,.09,.35);corte.rotation.y=.60;
    }
    paesQuentes.push(p);
  }
  const brilhoForno=add(forno,grupo('Resistências acesas'),0,0,0);
  for(const x of [-.47,0,.47]) b(.064,.049,1.028,x,1.295,-.112,'brasa',0xe67135,brilhoForno);
  for(const x of [-.605,.605]) b(.009,.022,.998,x,1.574,-.112,'led',0xa7653e,brilhoForno);
  const luzCavidade = add(forno,new THREE.Mesh(new THREE.BoxGeometry(.181,.038,.019),
    new THREE.MeshBasicMaterial({color:0xffc398,toneMapped:false})),.444,1.930,-.633);
  luzCavidade.userData.descartarMaterial=true;luzCavidade.userData.ignorarRaio=true;
  luzCavidade.name='Lâmpada embutida da câmara do forno';luzCavidade.visible=false;
  b(.215,.089,.028,.444,1.923,-.652,'inox',inox,forno);
  brilhoForno.visible=false;
  let fornoAberto=false, anteriorForno=null;
  acoesTampa.set('padaria',()=>{fornoAberto=!fornoAberto;forno.userData.aberto=fornoAberto;});
  const amassadeira = add(padaria,grupo('Amassadeira com cuba'),-1.0,0,0);
  b(.58,.86,.56,0,1.48,-.27,'pintura',0x8c5b3f,amassadeira);
  b(.59,.22,.88,0,1.97,-.044,'pintura',cobre,amassadeira);
  b(.63,.073,.86,0,1.866,-.038,'inoxEscuro',0x54483e,amassadeira);
  b(.46,.148,.032,0,1.972,.408,'painel',0x413a36,amassadeira);
  for(const [acao,x,cor,nome] of [['iniciar',-.115,0x83af8a,'Escolher lote'],['painel',.115,0xa75b47,'Abrir painel']]){
    const obj=c(amassadeira,.041,.041,.042,x,1.979,.439,'pintura',cor);
    obj.rotation.x=Math.PI/2;obj.name='Amassadeira — '+nome;
    obj.userData.maquina='padaria';obj.userData.acao=acao;
    botoes.push({obj,maquina:'padaria',acao});
  }
  c(amassadeira,.378,.377,.027,0,1.398,.296,'inoxEscuro',0x53675a,24);
  for (const x of [-.31,.31]) b(.12,.059,.082,x,1.345,.296,'inox',inox,amassadeira);
  add(amassadeira,recipienteAberto(.276,.375,.333,.033,'inox',inox,24),0,1.086,.296);
  anelTecnico(amassadeira,.364,.014,0,1.407,.296,'inox',0xbfc5bc);
  const massa=e(amassadeira,.278,0,1.260,.296,'poBranco',0xe9d2a6);massa.scale.y=.24;
  linhaTecnica(amassadeira,[[-.278,1.158,.298],[-.423,1.221,.292],[-.418,1.376,.293],[-.348,1.399,.297]],.025,'inoxEscuro',0x53675a);
  linhaTecnica(amassadeira,[[.278,1.158,.298],[.423,1.221,.292],[.418,1.376,.293],[.348,1.399,.297]],.025,'inoxEscuro',0x53675a);
  const gancho = add(amassadeira,grupo('Braço amassador'),0,1.72,.296);
  c(gancho,.032,.032,.43,0,-.075,0,'inoxEscuro',0x66776d);
  b(.43,.051,.057,0,-.247,0,'inox',inox,gancho);
  b(.13,.045,.49,-1.16,.337,-.21,'madeiraClara',0xbb8a55,padaria);
  b(1.11,.035,.56,0,.348,.37,'inoxEscuro',0x616963,padaria);
  for (const x of [-.33,.01,.34]) {
    const pao = add(padaria,grupo('Pão sobre assadeira'),x,.425,.37);
    e(pao,.141,0,0,0,'palha',0xc39057).scale.set(.65,.55,1.39);
    for (const z of [-.071,0,.071]) {
      const corte = e(pao,.048,0,.069,z,'papel',0xead1a4);
      corte.scale.set(1.15,.085,.32);
      corte.rotation.y = .42;
    }
  }
  const painelForno = polirEquipamentoFermentados('padaria',forno,forno,botoes);
  bancadas.push({id:'padaria',animar(t,on,progresso,produto,estado) {
    painelForno(on,progresso,{rotulo:PRODUTOS_FERMENTADOS[produto]?.nome,comprado:estado.comprado,aberto:fornoAberto});
    const dt=anteriorForno==null ? .016 : THREE.MathUtils.clamp(t-anteriorForno,0,.08);anteriorForno=t;
    dobradicaForno.rotation.x=THREE.MathUtils.damp(dobradicaForno.rotation.x,fornoAberto ? 1.39 : 0,10,dt);
    bandejaQuente.position.z=.118+.230*dobradicaForno.rotation.x/1.39;
    brilhoForno.visible = on && progresso > .32;
    luzCavidade.visible = on || fornoAberto;
    for(const p of paesQuentes) p.scale.setScalar(on ? .79+.21*progresso : 1);
    gancho.rotation.y = on && progresso <= .52 ? t*5.8 : 0;
    gancho.position.y = 1.70 + (on && progresso <= .52 ? .028*Math.sin(t*6) : 0);
  }});

  const leite = baseMaquina('laticinios','LATICÍNIOS','CUBA DE CULTURA E INCUBAÇÃO',3.48,2.85,-1);
  const tanque = add(leite,grupo('Cuba encamisada'),-.53,0,.032);
  c(tanque,.67,.60,.75,0,1.52,0,'inox',inox,24);
  c(tanque,.70,.69,.061,0,1.914,0,'inoxEscuro',0x536f61,24);
  c(tanque,.61,.605,.081,0,1.984,0,'vidroFosco',0xd2e2bb,24);
  c(tanque,.22,.23,.19,0,2.13,0,'pintura',0x4e7363);
  c(tanque,.037,.037,.42,0,2.033,0,'inoxEscuro',inox);
  const pa = add(tanque,grupo('Agitação da cuba'),0,2.249,0);
  b(.42,.033,.095,0,0,0,'pintura',ouro,pa);
  c(tanque,.062,.062,.22,0,1.37,.68,'inoxEscuro',0x658070).rotation.x = Math.PI/2;
  c(tanque,.115,.115,.037,0,1.37,.808,'pintura',cobre).rotation.x = Math.PI/2;
  for(const x of [-.46,.46])for(const z of [-.32,.32]){
    c(tanque,.037,.055,.23,x,1.117,z,'inoxEscuro',0x65776a,10);
    c(tanque,.068,.068,.023,x,1.014,z,'inox',inox,10);
  }
  const retorno=linhaTecnica(tanque,[[0,1.37,.795],[.012,1.275,.85],[.189,1.154,.756],[.333,1.104,.545]],.031,'inox',inox);
  retorno.name='Joelho de transferência da cuba';
  anelTecnico(tanque,.072,.012,0,1.37,.731,'inoxEscuro',verde,'z');
  const caixaBomba=add(tanque,grupo('Bomba com caixa e fixação da cuba'),.320,0,.460);
  b(.24,.055,.265,0,1.079,0,'inoxEscuro',verde,caixaBomba);
  b(.194,.113,.206,0,1.152,0,'pintura',0x668a78,caixaBomba);
  b(.174,.025,.181,0,1.218,0,'inox',inox,caixaBomba);
  const entradaBomba=c(caixaBomba,.043,.045,.058,.012,1.111,.096,'inox',inox,10);entradaBomba.rotation.x=Math.PI/2;
  for(const x of [-.076,.076]) for(const z of [-.085,.085]) c(caixaBomba,.014,.014,.009,x,1.112,z,'inoxEscuro',verde,8);
  nervuras(caixaBomba,4,0,1.117,-.102,.139,.019,.005,.014,0x425b50,'Aletas de resfriamento da bomba');
  const incubadora = add(leite,grupo('Incubadora de laticínios fermentados'),.95,0,0);
  // Câmara da incubadora com estantes visíveis por trás da face de vidro.
  for(const x of [-.502,.502]) b(.076,1.16,1.22,x,1.668,-.01,'inoxEscuro',0x697871,incubadora);
  b(1.06,.18,1.22,0,2.158,-.01,'inoxEscuro',0x697871,incubadora);
  b(1.06,.141,1.22,0,1.16,-.01,'inoxEscuro',0x697871,incubadora);
  b(.93,1.01,.10,0,1.68,-.603,'inoxEscuro',0x526359,incubadora);
  b(1.02,.219,.09,0,2.094,.646,'painel',0x2b3b34,incubadora);
  for(const x of [-.461,.461]) b(.064,.812,.083,x,1.598,.664,'painel',0x344742,incubadora);
  for(const y of [1.196,1.997]) b(.97,.064,.083,0,y,.664,'painel',0x344742,incubadora);
  const vidroLeite=new THREE.Mesh(new THREE.BoxGeometry(.842,.736,.015),
    new THREE.MeshPhysicalMaterial({color:0xd8ebdf,transparent:true,opacity:.17,depthWrite:false,roughness:.20}));
  vidroLeite.userData.descartarMaterial=true;add(incubadora,vidroLeite,0,1.60,.677);
  nervuras(incubadora,6,0,2.070,-.526,.69,.011,.006,.070,0x465d51);
  for(const y of [1.311,1.648]){
    b(.866,.023,.024,0,y+.009,.501,'inoxEscuro',0x527163,incubadora);
    for(const x of [-.414,.414]) b(.028,.037,.973,x,y-.020,-.017,'inoxEscuro',verde,incubadora);
  }
  for (const y of [1.369,1.831]){
    const dobr=c(incubadora,.030,.030,.104,-.475,y,.706,'inox',inox,10);
    dobr.name='Dobradiça da incubadora';dobr.castShadow=false;
  }
  const luzLeite=b(.82,.037,.049,0,1.957,.544,'led',0xb1d9b2,incubadora);
  luzLeite.visible=false;
  const potesIncubados=[];
  for(const [i,y] of [1.308,1.648].entries()){
    b(.92,.030,1.04,0,y,-.011,'inox',0x98ae9f,incubadora);
    const fila=add(incubadora,grupo('Fileira da incubadora '+(i+1)),0,y+.02,.187);
    for(const [j,x] of [-.285,0,.285].entries()){
      const amostra=add(fila,grupo('Frasco de incubação '+(i*3+j+1)),x,0,0);
      c(amostra,.088,.078,.168,0,.086,0,'ceramica',0xe4d7bd,22);
      c(amostra,.094,.094,.022,0,.183,0,'pintura',i ? 0x5d7e69 : 0x89715d,18);
      amostra.add(etiquetaCurva({perfil:[[.078,.002],[.088,.170]],yMin:.047,yMax:.119,angulo:2.16,
        titulo:'AMOSTRA '+(i*3+j+1),subtitulo:'INCUBAÇÃO',faixa:i?'#486f60':'#775537',escalaTitulo:.37}));
    }
    potesIncubados.push(fila);
  }
  const bebidasLeite = {};
  for (const [id,x,cor,nome] of [
    ['leite_fermentado',.59,0x697dab,'Frasco de leite fermentado'],
    ['kefir',1.27,0x6b9461,'Garrafa de kefir'],
  ]) {
    const frasco = add(leite,grupo(nome),x,2.27,.07);
    c(frasco,.099,.106,.24,0,.12,0,'papel',0xf5f1dc,12);
    c(frasco,.05,.096,.085,0,.276,0,'papel',0xf5f1dc,12);
    c(frasco,.053,.053,.042,0,.337,0,'pintura',cor,12);
    frasco.add(etiquetaCurva({perfil:[[.106,0],[.099,.240]],yMin:.083,yMax:.174,angulo:2.28,
      titulo:id==='kefir'?'KEFIR DE LEITE':'LEITE FERMENTADO',subtitulo:'LATICÍNIOS',
      faixa:id==='kefir'?'#45644b':'#3f5487',escalaTitulo:.38}));
    bebidasLeite[id] = frasco;
  }
  const painelLeite = polirEquipamentoFermentados('laticinios',leite,incubadora,botoes);
  bancadas.push({id:'laticinios',animar(t,on,progresso,produto,estado) {
    painelLeite(on,progresso,{rotulo:PRODUTOS_FERMENTADOS[produto]?.nome,comprado:estado.comprado});
    luzLeite.visible = on;
    pa.rotation.y = on ? t*3.2 : 0;
    for(const [i,fila] of potesIncubados.entries()) fila.position.z=.187+(on ? .020*Math.sin(t*1.53+i) : 0);
    for (const [id,frasco] of Object.entries(bebidasLeite)) {
      const ativo = on && produto === id;
      frasco.rotation.y = ativo ? Math.sin(t*2)*.26 : 0;
      frasco.position.y = 2.27;
    }
  }});

  function pote(p,x,y,z,titulo,cor,faixa,r=.17,h=.39) {
    const g = add(p,grupo('Amostra de '+titulo),x,y,z);
    c(g,r,r,h,0,h/2,0,'vidro',0xc6e3cd,28);
    c(g,r*.90,r*.90,h*.69,0,h*.385,0,'liquido',cor,22);
    c(g,r*1.02,r*1.02,.052,0,h+.025,0,'inoxEscuro',0x647a65,20);
    g.add(etiquetaCurva({perfil:[[r,0],[r,h]],yMin:h*.30,yMax:h*.62,angulo:2.30,
      titulo,subtitulo:'INFUSÃO',faixa,escalaTitulo:.41}));
    return g;
  }
  const vegetais = baseMaquina('vegetais','CONSERVAS','POTES, SALMOURA E FERMENTAÇÃO',-3.48,10.18,1);
  b(3.20,.081,.61,0,1.91,-.458,'madeiraClara',0x9e774c,vegetais);
  for(const x of [-1.54,1.54]){
    for(const z of [-.733,-.172]) b(.054,.99,.059,x,1.46,z,'inoxEscuro',0x4b6a54,vegetais);
    for(const y of [1.435,1.585,1.735,1.885]) b(.037,.032,.571,x,y,-.448,'inoxEscuro',0x65766b,vegetais);
  }
  // Uma única grade traseira e frisos curtos, sem sobrepor a face dos vidros.
  for(let i=0;i<8;i++) b(.035,.679,.038,-1.34+i*.382,1.592,-.720,'inoxEscuro',0x596f60,vegetais);
  for(const y of [1.385,1.648,1.898]) b(3.115,.043,.049,0,y,-.744,'inoxEscuro',0x65786b,vegetais);
  for(let i=0;i<6;i++){
    const p=criarPoteConserva(i%2?'chucrute':'picles',.130,.265);
    add(vegetais,p.raiz,-1.24+i*.493,1.955,-.440);
  }
  const potesAtivos={};
  for(const [tipo,x,legenda] of [['picles',.411,'PICLES'],['chucrute',1.006,'REPOLHO']]){
    const p=criarPoteConserva(tipo,.256,.597);
    add(vegetais,p.raiz,x,1.092,.239);
    potesAtivos[tipo]=p;
    b(.498,.043,.104,x,1.098,.560,'inoxEscuro',0x496255,vegetais);
    placa(vegetais,.390,.084,x,1.162,.559,legenda);
    botoes.push({obj:p.tampa,maquina:'vegetais',acao:'tampa',alvo:tipo});
    p.tampa.userData.maquina='vegetais';p.tampa.userData.acao='tampa';
  }
  acoesTampa.set('vegetais',alvo=>{
    if(potesAtivos[alvo])potesAtivos[alvo].alternar();
    else {
      const abrir=!Object.values(potesAtivos).some(p=>p.aberto);
      for(const p of Object.values(potesAtivos))if(p.aberto!==abrir)p.alternar();
    }
  });
  const balde=add(vegetais,grupo('Recipiente de salmoura vazado'),-.775,1.09,-.041);
  const perfilBalde=[[0,0],[.239,0],[.255,.020],[.303,.407],[.318,.411],[.318,.429],
    [.288,.429],[.281,.406],[.235,.035],[0,.033]];
  add(balde,malha(new THREE.LatheGeometry(perfilBalde.map(v=>new THREE.Vector2(...v)),22),'inox',inox),0,0,0);
  c(balde,.272,.269,.018,0,.369,0,'liquido',0xc3d1af,20);
  anelTecnico(balde,.306,.012,0,.417,0,'inox',0xc4cdc3);
  linhaTecnica(balde,[[-.301,.319,0],[-.341,.254,.014],[-.294,.125,.183],[0,.063,.299],[.294,.125,.183],[.341,.254,.014],[.301,.319,0]],.014,'inoxEscuro',0x647c6b);
  for(const [i,x] of [-.132,-.059,.015,.084,.151].entries()){
    const recorte=e(balde,.039,x,.367,Math.sin(i*2.3)*.119,'pintura',i%2?0x778651:0xa3af71);recorte.scale.set(1.36,.18,.87);recorte.rotation.y=i*.71;
  }
  for (const k of [-1,0,1]) b(.084,.039,.463,1.415+k*.059,1.11,.276,'folhaJovem',0x9db45e,vegetais).rotation.y = k*.21;
  const painelVegetais = polirEquipamentoFermentados('vegetais',vegetais,vegetais,botoes);
  bancadas.push({id:'vegetais',animar(t,on,progresso,produto,estado) {
    const aberto=Object.values(potesAtivos).some(p=>p.aberto);
    painelVegetais(on,progresso,{rotulo:PRODUTOS_FERMENTADOS[produto]?.nome,comprado:estado.comprado,aberto});
    for(const [tipo,p] of Object.entries(potesAtivos)) p.animar(t,on&&produto===tipo);
  }});

  const macerador = baseMaquina('macerador','MACERAÇÃO','FRUTAS E ERVAS EM INFUSÃO',3.48,10.18,-1);
  const tanqueM = add(macerador,grupo('Macerador de licores'),-.29,0,.025);
  c(tanqueM,.70,.69,.12,0,1.146,0,'inoxEscuro',0x516354,24);
  const visorCuba=add(tanqueM,recipienteAberto(.63,.65,.685,.028,'vidro',0xe2ead9,24),0,1.204,0);
  visorCuba.name='Parede de vidro da cuba de infusão';
  anelTecnico(tanqueM,.646,.019,0,1.865,0,'inoxEscuro',0x4d6353);
  anelTecnico(tanqueM,.628,.018,0,1.235,0,'inoxEscuro',0x516354);
  for(const x of [-.55,.55]) for(const z of [-.34,.34]) {
    b(.033,.646,.033,x,1.539,z,'inox',inox,tanqueM);
    c(tanqueM,.043,.043,.039,x,1.853,z,'inoxEscuro',verde,8);
  }
  const seletorM=add(tanqueM,grupo('Registro de saída do macerador'),0,1.296,.760);
  const corpoRegistro=c(seletorM,.072,.064,.055,0,0,0,'latao',cobre,12);corpoRegistro.rotation.x=Math.PI/2;
  const volante=c(seletorM,.019,.019,.084,0,.052,0,'inoxEscuro',verde,10);
  volante.name='Eixo do registro';
  b(.198,.029,.037,.041,.101,0,'pintura',0x7d6144,seletorM).name='Manete presa ao eixo';
  linhaTecnica(seletorM,[[0,-.016,.009],[0,-.052,.017],[0,-.111,.022]],.023,'inox',inox).name='Saída do registro';
  const infusao = c(tanqueM,.59,.58,.416,0,1.472,0,'liquido',0x86436e,24);
  c(tanqueM,.70,.67,.14,0,1.958,0,'inox',cobre,24);
  c(tanqueM,.11,.12,.285,0,2.119,0,'inoxEscuro',0x66806a);
  c(tanqueM,.065,.065,.20,0,1.296,.672,'inox',cobre).rotation.x = Math.PI/2;
  const visorM = add(tanqueM,grupo('Visor de infusão'),0,1.622,.659);
  b(.839,.236,.095,-.020,0,.021,'inoxEscuro',0x42594d,visorM);
  b(.496,.194,.040,-.159,0,.048,'painel',0x333f36,visorM);
  const infusaoMovel = add(tanqueM,grupo('Frutas em infusão'),0,1.683,0);
  for (let i=0;i<11;i++) e(infusaoMovel,.052+.009*(i%3),Math.cos(i*1.7)*(.15+i*.034),Math.sin(i*4)*.068,Math.sin(i*1.7)*(.15+i*.034),'uvaTinta',i%3 ? 0x72475f : 0xab4f63);
  for (const [x,titulo,cor,faixa] of [[.67,'JABUTICABA',0x81425e,'#603c5d'],
    [.99,'ACEROLA',0xa93d36,'#9a433a'],[1.30,'JAMBU',0x668729,'#476946']])
    pote(macerador,x,1.092,.238,titulo,cor,faixa,.108,.33);
  const painelMacerador = polirEquipamentoFermentados('macerador',tanqueM,visorM,botoes);
  bancadas.push({id:'macerador',animar(t,on,progresso,produto,estado) {
    painelMacerador(on,progresso,{rotulo:PRODUTOS_FERMENTADOS[produto]?.nome,comprado:estado.comprado});
    infusaoMovel.rotation.y = on ? t*.44+Math.sin(t*.75)*.10 : 0;
    infusaoMovel.position.y = 1.622+(on ? Math.sin(t*1.4)*.016 : 0);
    infusao.scale.y = on ? 1+.012*Math.sin(t*.85) : 1;
  }});

  // Plantas instanciadas por canteiro: frutos amadurecem sem centenas de draw calls.
  const frutosGeo = new THREE.SphereGeometry(1,9,6);
  const galhoGeo = new THREE.CylinderGeometry(1,1.19,1,6);
  const folhaOval = geoFolhaOval3D(.057,.174,.032,5), folhaPepino = geoFolhaVideira(.152,3);
  const folhaTrigo = geoFolhaGraminea(.032,.36,.10,6), folhaRepolho = geoPetalaCurva(.14,.28,.095,6);
  const molde = new THREE.Object3D(), corInstancia = new THREE.Color();
  const entreExtremos = new THREE.Vector3(), eixoVertical = new THREE.Vector3(0,1,0);
  const distribuicao = [[-6.16,2.05],[-8.95,2.05],[-6.16,4.37],[-8.95,4.37],[-6.16,8.72],[-8.95,8.72],[-7.56,11.01],
    [-5.83,13.89],[-7.70,13.89],[-9.56,13.89],[-5.83,16.20],[-7.70,16.20],[-9.56,16.20]];
  b(5.67,.022,11.0,-7.59,-.031,6.62,'saibroVinicola',0xbea383,jardim).castShadow = false;
  const chaoExtra = [b(5.67,.019,3.47,-7.59,-.017,13.43,'saibroVinicola',0xbea383,jardim),
    b(5.67,.019,2.57,-7.59,-.017,16.45,'saibroVinicola',0xbea383,jardim)];
  for (const piso of chaoExtra) piso.castShadow = false;
  b(5.67,.03,1.72,-7.59,-.016,6.55,'passeioVinicola',0xcbbb9b,jardim).castShadow = false;
  b(1.31,.022,3.24,-7.55,-.018,.42,'passeioVinicola',0xcbbb9b,jardim).castShadow = false;
  chapa(jardim,3.03,.39,-7.57,1.32,1.02,'HORTA E POMAR','CULTIVO E COLHEITA',Math.PI);
  function inst(geometria,pontos,p,chave) {
    if (!pontos.length) return;
    const obj = new THREE.InstancedMesh(geometria,material(chave,undefined,0xffffff),pontos.length);
    obj.userData.matKey = chave; obj.userData.cor = 0xffffff;
    obj.receiveShadow = true;
    obj.userData.ignorarRaio = true;
    pontos.forEach((pt,i) => {
      if (pt.length === 3 && Array.isArray(pt[0])) {
        const [a,b,rc] = pt;
        entreExtremos.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
        molde.position.set((a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5);
        molde.scale.set(rc[0],entreExtremos.length(),rc[0]);
        molde.quaternion.setFromUnitVectors(eixoVertical,entreExtremos.normalize());
        corInstancia.setHex(rc[1]);
      } else {
        const [x,y,z,sx,sy,sz,cor,rot=0,rx=0,rz=0] = pt;
        molde.position.set(x,y,z); molde.scale.set(sx,sy,sz); molde.rotation.set(rx,rot,rz,'YXZ');
        corInstancia.setHex(cor);
      }
      molde.updateMatrix();
      obj.setMatrixAt(i,molde.matrix); obj.setColorAt(i,corInstancia);
    });
    obj.computeBoundingSphere(); p.add(obj);
    return obj;
  }
  for (const [indice,[x,z]] of distribuicao.entries()) {
    const {id,numero,nivel} = CANTEIROS_HORTA[indice];
    const p = add(jardim,grupo('Canteiro '+numero),x,0,z);
    const posicao = [X+x,0,Z+z+1.12];
    p.userData.canteiro = id;
    b(2.15,.23,1.27,0,.105,0,'solo',0x69462d,p);
    for (const dz of [-.667,.667]) b(2.25,.23,.085,0,.109,dz,'madeira',madeira,p);
    for (const dx of [-1.09,1.09]) b(.084,.23,1.25,dx,.109,0,'madeira',madeira,p);
    b(.08,.56,.075,-.85,.31,.51,'madeira',madeira,p);
    chapa(p,.98,.21,-.85,.55,.572,'CANTEIRO '+numero);
    const terra = [];
    for (let i=0;i<25;i++) {
      const f=i*2.399;
      terra.push([Math.sin(f)*(.23+(i%6)*.151),.222,Math.cos(f*1.3)*.54,.021+i%3*.008,.010,.026,i%3 ? 0x806044 : 0x60432f]);
    }

    inst(frutosGeo,terra,p,'solo');
    culturas.push({id,p,x,z,nivel,posicao,culturaAtual:null,cultivo3D:null});
  }
  function montarCultivo(p,id) {
    const raizCultivo=add(p,grupo(INGREDIENTES_FERMENTADOS[id].nome),0,0,0);
    const folhagem = add(raizCultivo,grupo('Caule e folhas'),0,.217,0), colheita = add(raizCultivo,grupo('Partes maduras'),0,.217,0);
    const folhas = [], frutos = [], ramos = [], suporte = [];
    const tipoFolha = id === 'trigo' ? folhaTrigo : id === 'repolho' ? folhaRepolho : id === 'pepino' ? folhaPepino : folhaOval;
    const haste = (a,b,esp,cor=0x66884b,lista=ramos) => lista.push([a,b,[esp,cor]]);
    const folha = (x,y,z,a,k,cor,rx=0) => folhas.push([x,y,z,k,k,k,cor,a,rx]);
    if (id==='repolho') {
      for (let i=0;i<6;i++) {
        const cx=(i%3-1)*.61, cz=i<3 ? -.29 : .27;
        for (let j=0;j<13;j++) {
          const a = j*2.39+i*.88, interno=j>=7;
          const cor = [0x567954,0x63855e,0x7a9a77,0x9ab186][j%4];
          folha(cx,.026+(interno?.061:0),cz,a,interno?.67:.92,cor,interno ? -.69 : -.21);
        }
        frutos.push([cx,.107,cz,.134,.112,.128,0x9eae7c]);
        frutos.push([cx+.026,.189,cz+.015,.091,.052,.090,0xb6c598]);
      }
    } else if (id==='trigo') {
      for (let i=0;i<16;i++) {
        const cx=(i%8-3.5)*.242, cz=i<8 ? -.24 : .23;
        const altura=.40+(i%5)*.041, inclinacao=.026*Math.sin(i*2.62), topo=[cx+inclinacao,altura,cz];
        haste([cx,0,cz],topo,.007,0xa19a55);
        for (let j=0;j<3;j++) folha(cx+inclinacao*.5,.10+j*.078,cz,i*.8+j*2.08,.63,0x92934e,-.48-j*.18);
        for (let j=0;j<4;j++) for (const lado of [-1,1]) {
          const px=topo[0]+lado*(.014-j*.001);
          frutos.push([px,altura+.025+j*.021,cz,.010,.025,.014,j%2?0xdbb66c:0xcfa25a,0,0,lado*.35]);
        }
      }
    } else if (id==='pepino') {
      for (const x of [-.89,0,.89]) haste([x,0,0],[x,.81,0],.029,0xa18151,suporte);
      for (const y of [.31,.56,.76]) haste([-.89,y,0],[.89,y,0],.009,0x8d815b,suporte);
      for (let i=0;i<6;i++) {
        const cx=(i%3-1)*.58, cz=i<3 ? -.25 : .25, lado=Math.sign(cz);
        const topo=[cx+.125*Math.sin(i),.727,cz*.24];
        haste([cx,0,cz],[cx,.31,cz*.43],.012,0x56863b);
        haste([cx,.31,cz*.43],topo,.010,0x5e863e);
        for (let j=0;j<6;j++) {
          const y=.19+j*.099, a=i*.73+j*1.61;
          folha(cx+(topo[0]-cx)*j/6,y,cz*(.64-j*.079),a,1+(j%2)*.22,[0x4b843f,0x699b4d,0x7ca554][j%3],-.45+(j%3)*.26);
        }
        for (let j=0;j<2;j++) {
          const x=cx+(j-.5)*.12,y=.52+j*.128,z=cz*.41+lado*.13;
          haste([cx,y+.059,cz*.42],[x,y+.043,z],.007,0x678d43);
          frutos.push([x,y-.044,z,.035,.112-j*.014,.039,j?0x416835:0x527b3f,0,lado*.13,.23-(i%4)*.14]);
        }
      }
    } else if (id==='jambu') {
      for (let i=0;i<10;i++) {
        const cx=(i%5-2)*.35, cz=i<5 ? -.28 : .28;
        for (let j=0;j<3;j++) {
          const a=i*4.3+j*2.39, x=cx+Math.sin(a)*.082, z=cz+Math.cos(a)*.082, y=.22+(j%2)*.071+(i%3)*.024;
          haste([cx,.004,cz],[x,y,z],.008,0x74844a);
          folha(x*.75+cx*.25,y*.65,z*.75+cz*.25,a+.65,.85,0x497c36);
          folha(x*.75+cx*.25,y*.65,z*.75+cz*.25,a-2.31,.79,0x649245);
          frutos.push([x,y+.027,z,.032,.036,.031,0xe4bb3f]);
          frutos.push([x,y+.046,z,.015,.016,.015,0xc3a34a]);
        }
      }
    } else {
      const n=id==='amora'?3:2;
      for (let i=0;i<n;i++) {
        const cx=(i/(n-1)-.5)*1.38, cz=Math.sin(i*2.63)*.11;
        const jab=id==='jabuticaba', amora=id==='amora';
        const y=amora?.41:.56, tronco=[cx+.035,y,cz];
        haste([cx,0,cz],tronco,jab?.043:.031,jab?0x8b7562:0x876647);
        for (let j=0;j<5;j++) {
          const a=i*2.2+j*2.399, dx=Math.sin(a), dz=Math.cos(a), alt=y+(amora?.16:.28)+(j%2)*.084;
          const ramo=[cx+dx*.25,alt,cz+dz*.25];
          const base=[cx+.027,y-.15+(j%3)*.057,cz];
          haste(base,ramo,amora?.012:.019,jab?0x99836a:0x826348);
          for (let k=0;k<5;k++) {
            const r=k/5;
            folha(base[0]+(ramo[0]-base[0])*r,base[1]+(ramo[1]-base[1])*r,base[2]+(ramo[2]-base[2])*r,
              a+(k%2===0?-.8:.86),jab?1.26:amora?.96:1.27,[0x42643b,0x598747,0x719950][k%3],-(k%3)*.39);
          }
          if (!jab) {
            const x=ramo[0]-dx*.051, z=ramo[2]-dz*.051, fy=alt-.092;
            haste([x,fy+.075,z],[x,fy,z],.005,0x608044);
            const N=amora?9:3;
            for (let k=0;k<N;k++) {
              const v=k*2.399, r=amora?.021:.019;
              frutos.push([x+Math.sin(v)*r,fy-(amora?(k%3)*.016:0),z+Math.cos(v)*r,
                amora?.016:.032,amora?.017:.037,amora?.015:.030,amora?[0x392039,0x54213f,0x74374f][k%3]:[0xe96a4c,0xe35a43,0xc74531][k%3]]);
            }
          }
        }
        if (jab) for (let j=0;j<21;j++) {
          const a=j*2.399, r=.041+(j%2)*.014, by=.19+j*.015;
          frutos.push([cx+by*.05+Math.sin(a)*r,by,cz+Math.cos(a)*r,.034,.033,.034,[0x321e38,0x3e2747,0x51405a][j%3]]);
        }
      }
    }
    inst(tipoFolha,folhas,folhagem,'folha');
    inst(galhoGeo,ramos,folhagem,'folhaJovem');
    inst(galhoGeo,suporte,raizCultivo,'casca');
    inst(frutosGeo,frutos,colheita, id==='acerola'||id==='jabuticaba'||id==='amora' ? 'uvaTinta' : 'folhaJovem');
    return {raizCultivo,folhagem,colheita};
  }

  const tamanhoFixoColisoes = colisoes.length;
  let nivelHortaVisto = -1;
  function ampliarHorta3D(nivel) {
    if (nivel === nivelHortaVisto) return;
    nivelHortaVisto = nivel;
    colisoes.length = tamanhoFixoColisoes;
    canteirosExtras.length = 0;
    for (const id of Object.keys(canteiros)) delete canteiros[id];
    chaoExtra.forEach((p,i) => { p.visible = nivel>i; });
    for (const {id,p,x,z,nivel:limite,posicao} of culturas) {
      p.visible = nivel>=limite;
      if (!p.visible) continue;
      p.scale.x = (limite ? .67 : 1)*(1+nivel*.075);
      const largura = 1.14*p.scale.x;
      col(x-largura,x+largura,z-.71,z+.71);
      canteiros[id] = posicao;
      if (limite) canteirosExtras.push({id,posicao});
    }
  }

  let marcadores = {}, tempoVisto = -1, corInfusao = 0x86436e;
  function sincronizar() {
    ventilacao.sincronizar(s.infraestrutura?.ventilacaoOficina);
    const f = s.fermentados;
    const agora = Math.max(0,Number(s.tempo)||0);
    tempoVisto = Math.floor(agora);
    ampliarHorta3D(nivelExpansaoPlantacao(s,'horta'));
    for (const [id,obj] of Object.entries(locais)) {
      obj.userData.comprado = !!f?.maquinas?.[id];
    }
    for (const c of culturas) {
      const cultivo = c.p.visible ? f?.cultivos?.[c.id] : null;
      const id = cultivo?.cultura;
      if ((id ?? null) !== c.culturaAtual) {
        const antiga = c.cultivo3D?.raizCultivo;
        if (antiga) { antiga.traverse(o=>{if(o.isInstancedMesh)o.dispose();}); antiga.removeFromParent(); }
        c.cultivo3D = INGREDIENTES_FERMENTADOS[id]?.cultivo ? montarCultivo(c.p,id) : null;
        c.p.userData.cultivo = id ?? null;
        c.culturaAtual = id ?? null;
      }
      if (!c.cultivo3D) continue;
      const {folhagem,colheita} = c.cultivo3D;
      const fim = cultivo.prontoEm, duracao = INGREDIENTES_FERMENTADOS[id].cultivo.duracao;
      const proporcao = 1-THREE.MathUtils.clamp((fim-agora)/duracao,0,1);
      folhagem.scale.y = .49 + proporcao*.51;
      colheita.scale.y = folhagem.scale.y;
      colheita.visible = fim <= agora;
    }
    marcadores = Object.fromEntries(Object.entries(lotesPorMaquina).map(([id,prods]) => {
      const produto = prods.find(p=>f?.lotes?.[p]?.prontoEm>agora);
      const atual = f?.lotes?.[produto];
      const pronto = prods.some(p=>f?.lotes?.[p]?.prontoEm<=agora);
      return [id,{ativo:!!atual,pronto,comprado:!!f?.maquinas?.[id],fim:atual?.prontoEm,produto}];
    }));
    const novaCor = PRODUTOS_FERMENTADOS[marcadores.macerador?.produto]?.cor ?? 0x86436e;
    if (novaCor !== corInfusao) {
      corInfusao = novaCor;
      infusao.userData.cor = novaCor;
      infusao.material = material('liquido',undefined,novaCor);
    }
  }
  function tick(anim,mostrarInterior=true) {
    const tempo = anim.t ?? 0;
    const perto = mostrarInterior && (!anim.camera || Math.hypot(anim.camera.position.x-X,anim.camera.position.z-Z-5)<22);
    luzInterior.visible = perto;
    const agora = Math.max(0,Number(s.tempo)||0);
    if (Math.floor(agora) !== tempoVisto) sincronizar();
    if (!perto) return;
    for (const {id,on,off} of lampadas) {
      const estado = marcadores[id];
      on.visible = !!(estado?.ativo || estado?.pronto || estado?.comprado);
      off.visible = !on.visible;
      if (estado?.pronto && perto) on.visible = Math.sin(tempo*6)>.05;
    }
    for (const {id,animar} of bancadas) {
      const estado = marcadores[id];
      const progresso = estado?.ativo ? 1-THREE.MathUtils.clamp((estado.fim-agora)/PRODUTOS_FERMENTADOS[estado.produto].duracao,0,1) : 0;
      animar(tempo,!!estado?.ativo,progresso,estado?.produto,estado??{});
    }
  }
  function dispose() {
    raiz.removeFromParent();
    const geometrias = new Set(), materiaisLocais = new Set();
    raiz.traverse(o => {
      if (!o.isMesh) return;
      if (o.isInstancedMesh) o.dispose();
      if (o.geometry) geometrias.add(o.geometry);
      if (!o.userData.matKey && !o.isInstancedMesh && (o.material?.map || o.userData.descartarMaterial)) materiaisLocais.add(o.material);
    });
    for(const mat of materiaisLocais){mat.map?.dispose();mat.dispose();}
    for (const geo of geometrias) geo.dispose();
  }
  sincronizar();
  function acionarBotao(item) {
    if(item?.acao!=='tampa')return false;
    const acao=acoesTampa.get(item.maquina);
    if(!acao)return false;
    acao(item.alvo);
    return true;
  }
  return {raiz,colisoes,postos,canteiros,locais,canteirosExtras,botoes,acionarBotao,sincronizar,tick,dispose};
}
