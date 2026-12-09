
import * as THREE from '../../vendor/three.module.js';
import {grupo} from '../render/kit.js';
import {material} from '../render/temas.js';
import {etiquetaCurva} from './etiqueta3d.js';

const aco=0x9eada5, escuro=0x353e3b, cobre=0x986647, crema=0xe6d4ac;
const spec={
  padaria:{titulo:'FORNO ELÉTRICO',x:-.247,y:2.123,z:.774,w:.555,h:.164,cor:'#ffd19a',
    botoes:[['painel',.134,2.121,.785],['iniciar',.311,2.121,.785],['tampa',.487,2.121,.785]]},
  laticinios:{titulo:'CUBA DE LATICÍNIOS',x:-.147,y:2.093,z:.709,w:.524,h:.164,cor:'#a9f5d4',
    botoes:[['painel',.22,2.09,.704],['iniciar',.385,2.09,.704]]},
  vegetais:{titulo:'CONSERVAS VEGETAIS',x:-.924,y:1.381,z:.767,w:.724,h:.194,cor:'#e0f3ac',
    botoes:[['painel',-.439,1.378,.774],['iniciar',-.252,1.378,.774],['tampa',-.066,1.378,.774]]},
  macerador:{titulo:'MACERAÇÃO · LICORES',x:-.159,y:0,z:.074,w:.476,h:.182,cor:'#ffc9ac',
    botoes:[['painel',.157,0,.070],['iniciar',.313,0,.070]]},
};
const icones={painel:['i',0x376658,'Abrir painel'],iniciar:['▶',0x48805c,'Escolher lote'],tampa:['↕',0x956241,'Abrir ou fechar']};

function tela(p,id) {
  const d=spec[id];
  const cv=document.createElement('canvas');cv.width=768;cv.height=320;
  const ctx=cv.getContext('2d');
  const mapa=new THREE.CanvasTexture(cv);mapa.colorSpace=THREE.SRGBColorSpace;
  mapa.anisotropy=6;
  // LCD retroiluminado apoiado em uma única moldura sólida. Não depende de luz para ler.
  const moldura=new THREE.Mesh(new THREE.BoxGeometry(d.w+.018,d.h+.014,.012),material('inoxEscuro',undefined,0x394845));
  moldura.position.set(d.x,d.y,d.z-.007);
  moldura.name='Moldura enviesada do visor';moldura.castShadow=false;
  moldura.userData.matKey='inoxEscuro';moldura.userData.cor=0x394845;
  moldura.userData.ignorarRaio=true;p.add(moldura);
  const mat=new THREE.MeshBasicMaterial({map:mapa,toneMapped:false});
  const display=new THREE.Mesh(new THREE.PlaneGeometry(d.w,d.h),mat);
  display.position.set(d.x,d.y,d.z);
  display.name='Visor 3D — '+d.titulo;
  display.userData.ignorarRaio=true;
  p.add(display);
  let chave;
  const desenhar=(ativo,fracao=0,opcoes={})=>{
    const n=Math.round(Math.max(0,Math.min(fracao,1))*20)*5;
    const {rotulo='',comprado=true,aberto=false}=opcoes;
    const k=[ativo,n,rotulo,comprado,aberto].join('|');
    if(k===chave)return; chave=k;
    const status=ativo?'PROCESSANDO':aberto?'ABERTO PARA INSPEÇÃO':comprado?'PRONTO PARA USO':'DISPONÍVEL PARA COMPRA';
    display.userData.estado=status;
    display.userData.progresso=ativo?n:0;
    const lcd=ctx.createLinearGradient(0,0,0,320);
    lcd.addColorStop(0,comprado?'#233f34':'#243230');lcd.addColorStop(1,'#0c1714');
    ctx.fillStyle=lcd;ctx.fillRect(0,0,768,320);
    ctx.fillStyle='#294039';ctx.fillRect(7,7,754,52);
    ctx.fillStyle=ativo?'#a4f1b2':aberto?'#ffc37b':comprado?'#75bdb0':'#829491';
    ctx.fillRect(716,22,23,22);
    ctx.fillStyle=d.cor;ctx.font='800 31px system-ui';ctx.textBaseline='middle';ctx.textAlign='left';ctx.fillText(d.titulo,24,34);
    ctx.font='900 57px system-ui';ctx.fillText(status,24,119,696);
    ctx.font='600 36px system-ui';ctx.fillStyle='#edf6e9';ctx.fillText(rotulo||'CONTROLE DA ESTAÇÃO',24,190,605);
    ctx.fillStyle='#2d5142';ctx.fillRect(24,246,655,26);
    if(ativo){
      ctx.fillStyle=d.cor;ctx.fillRect(24,246,Math.max(10,655*n/100),26);
      ctx.font='800 33px system-ui';ctx.textAlign='right';ctx.fillText(n+'%',737,292);
    }
    mapa.needsUpdate=true;
  };
  desenhar(false,0,{comprado:false});
  return desenhar;
}

function instalarBotoes(alvo,id,botoes) {
  const d=spec[id], faceGeo=new THREE.CylinderGeometry(.054,.058,.025,14),
    aroGeo=new THREE.CylinderGeometry(.069,.069,.021,16);
  for(const [acao,x,y,z] of d.botoes){
    const [icone,cor,nome]=icones[acao], cv=document.createElement('canvas');
    cv.width=cv.height=96;const ctx=cv.getContext('2d');
    ctx.clearRect(0,0,96,96);ctx.fillStyle='#fff4da';ctx.font='900 72px Arial';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText(icone,48,48);
    const txt=new THREE.CanvasTexture(cv);txt.colorSpace=THREE.SRGBColorSpace;
    const indicacao=new THREE.Mesh(new THREE.PlaneGeometry(.075,.075),
      new THREE.MeshBasicMaterial({map:txt,transparent:true,depthWrite:false,toneMapped:false}));
    indicacao.userData.ignorarRaio=true;
    indicacao.position.set(x,y,z+.021);
    const aro=new THREE.Mesh(aroGeo,material('inoxEscuro',undefined,0x49574d));
    aro.rotation.x=Math.PI/2;aro.position.set(x,y,z-.013);
    aro.userData.matKey='inoxEscuro';aro.userData.cor=0x49574d;aro.userData.ignorarRaio=true;
    const obj=new THREE.Mesh(faceGeo,material('pintura',undefined,cor));
    obj.rotation.x=Math.PI/2;obj.position.set(x,y,z+.002);
    obj.name='Botão — '+nome;
    obj.userData.matKey='pintura';obj.userData.cor=cor;
    obj.userData.maquina=id;obj.userData.acao=acao;
    alvo.add(aro,obj,indicacao);
    botoes.push({obj,maquina:id,acao});
  }
}

export function polirEquipamentoFermentados(id,p,telaEm=p,botoes=[]) {
  const vista=grupo('Detalhes industriais · '+id);
  p.add(vista);
  const matriz=new THREE.Object3D();
  const mapas=new Map();
  const geo={
    caixa:new THREE.BoxGeometry(1,1,1),
    cilindro:new THREE.CylinderGeometry(.5,.5,1,12),
    sextavado:new THREE.CylinderGeometry(.5,.5,1,6),
    aro:new THREE.TorusGeometry(.5,.067,5,20),
  };
  function peca(tipo,chave,cor,x,y,z,w,h,d,rx=0,ry=0,rz=0) {
    const a=tipo+'|'+chave+'|'+cor;
    if(!mapas.has(a))mapas.set(a,{tipo,chave,cor,pecas:[]});
    mapas.get(a).pecas.push([x,y,z,w,h,d,rx,ry,rz]);
  }
  const b=(x,y,z,w,h,d,cor=aco,chave='inox')=>peca('caixa',chave,cor,x,y,z,w,h,d);
  const c=(x,y,z,larg,comp,cor=aco,rx=0,rz=0)=>peca('cilindro','inox',cor,x,y,z,larg,comp,larg,rx,0,rz);
  const porca=(x,y,z,larg=.032)=>peca('sextavado','inoxEscuro',escuro,x,y,z,larg,.023,larg,Math.PI/2);
  const aro=(x,y,z,diam,cor=aco,rot=0)=>peca('aro','inox',cor,x,y,z,diam,diam,diam,rot);
  if(id==='padaria'){
    // Puxador com pés e pega escura ligada à porta, sem invadir o vidro.

    for(const x of [-.655,.655])for(const y of [2.012,1.335])porca(x,y,.798);
    for(let k=0;k<7;k++) b(-.58+k*.09,1.236,.646,.055,.014,.013,escuro,'painel');
    for(const x of [-.58,.58]) for(const z of [-.48,.48]) b(x,1.105,z,.116,.045,.098,escuro,'inoxEscuro');
  }
  if(id==='laticinios'){
    b(1.349,1.59,.749,.052,.34,.063,escuro,'inoxEscuro');
    for(const y of [1.455,1.725])b(1.349,y,.71,.071,.051,.075);
    for(const x of [.52,1.38])for(const y of [1.20,2.014])porca(x,y,.705);
    for(let k=0;k<6;k++)b(.56+k*.085,1.174,.646,.054,.016,.012,escuro,'painel');
    // Abraçadeiras, visor circular e joelho da tubulação da cuba, todos junto ao chassi.
    aro(-1.06,1.58,.061,.052,aco,Math.PI/2);
    c(-1.24,1.50,.12,.057,.47);
    c(-1.05,1.72,.12,.056,.36,aco,0,Math.PI/2);
    c(-1.24,1.72,.12,.095,.085);
    c(-1.24,1.29,.12,.089,.06,escuro);
    aro(-.56,1.68,.69,.215,aco);
    c(-.56,1.68,.694,.174,.025,escuro,Math.PI/2);
    c(-.56,1.68,.713,.128,.019,0xa7c0ae,Math.PI/2);
    b(-.56,1.696,.732,.008,.074,.007,escuro,'painel');
  }
  if(id==='vegetais'){
    b(-.699,1.379,.699,1.489,.248,.12,escuro,'inoxEscuro');
    for(const x of [-1.39,-.016])porca(x,1.466,.760);
    for(const x of [-1.298,-.070]) b(x,1.276,.677,.045,.322,.175,aco,'inox');
    // O rótulo agora pertence ao corpo do pote; sem cartelas soltas pela prateleira.

    for(const x of [-1.54,1.54])for(const y of [1.45,1.88])porca(x,y,-.682);
  }
  if(id==='macerador'){
    // Aros de aperto moldados e travas ligadas ao tanque.
    for(const x of [-.33,.33])b(x,1.628,.563,.072,.112,.25,aco,'inox');
    aro(0,1.255,0,1.27,cobre,Math.PI/2);
    aro(0,1.849,0,1.31,cobre,Math.PI/2);
    for(const x of [-.62,.62]){
      b(x,1.893,.244,.094,.225,.088,cobre,'inox');
      b(x,1.775,.265,.067,.058,.041,escuro,'inoxEscuro');
    }
    c(0,1.296,.769,.125,.055,cobre,Math.PI/2);
    c(0,1.369,.814,.041,.148,aco);
    b(0,1.442,.814,.198,.046,.046,cobre,'pintura');
    // A identidade das infusões é impressa nas próprias amostras de vidro.
    for(const x of [-.16,.16])porca(x,1.623,.696,.024);
  }
  for(const {tipo,chave,cor,pecas} of mapas.values()){
    const mesh=new THREE.InstancedMesh(geo[tipo],material(chave,undefined,cor),pecas.length);
    pecas.forEach(([x,y,z,w,h,d,rx,ry,rz],i)=>{
      matriz.position.set(x,y,z);matriz.rotation.set(rx,ry,rz);matriz.scale.set(w,h,d);
      matriz.updateMatrix();mesh.setMatrixAt(i,matriz.matrix);
    });
    mesh.userData.matKey=chave;mesh.userData.cor=cor;mesh.userData.ignorarRaio=true;
    mesh.computeBoundingSphere();vista.add(mesh);
  }
  for(const [tipo,g] of Object.entries(geo))if(![...mapas.values()].some(m=>m.tipo===tipo))g.dispose();
  instalarBotoes(telaEm,id,botoes);
  return tela(telaEm,id);
}



// Perfil único, com lado interno e fundo real. O líquido é só uma superfície
// separada, ligeiramente menor que o raio interno, para evitar cascas coincidentes.
export function criarPoteConserva(tipo,r,h) {
  const raiz=grupo(tipo==='picles'?'Pote de picles':'Pote de repolho fermentado');
  const picles=tipo==='picles', t=Math.max(.007,r*.052), rb=r*.88;
  const r0=r*.90;
  const perfil=[[0,0],[rb,0],[r*.96,.018],[r,.035],[r,h*.77],[r*.94,h*.86],[r0,h*.90],
    [r0,h-.011],[r0+.008,h-.009],[r0+.008,h],[r0-t,h],[r0-t,h*.90],
    [r*.94-t,h*.84],[r-t,h*.77],[r-t,.042],[rb-t,.035],[0,.034]];
  const vidro=new THREE.MeshPhysicalMaterial({
    color:0xe1f1e6,transparent:true,opacity:.21,depthWrite:false,roughness:.17,metalness:0,side:THREE.FrontSide,
  });
  const parede=new THREE.Mesh(new THREE.LatheGeometry(perfil.map(v=>new THREE.Vector2(...v)),24),vidro);
  parede.name='Vidro oco — parede interna e externa';parede.userData.descartarMaterial=true;
  parede.renderOrder=3;raiz.add(parede);
  const rotulo=etiquetaCurva({perfil,yMin:h*.30,yMax:h*.625,angulo:2.30,folga:Math.max(.0015,r*.007),
    titulo:picles?'PICLES':'CHUCRUTE',subtitulo:picles?'PEPINO EM SALMOURA':'REPOLHO FERMENTADO',
    faixa:picles?'#43664a':'#815433',fundo:picles?'#eef2d9':'#fbf0d7',escalaTitulo:.38});
  raiz.add(rotulo); // Sempre no corpo, nunca na dobradiça/tampa.
  const aguaMat=new THREE.MeshPhysicalMaterial({
    color:picles?0xbdce8b:0xd7cfa1,transparent:true,opacity:.44,depthWrite:false,
    side:THREE.DoubleSide,roughness:.25,clearcoat:.21,
  });
  const agua=new THREE.Mesh(new THREE.CircleGeometry((r-t)*.992,24),aguaMat);
  agua.name='Superfície da salmoura';
  agua.position.y=h*.675;agua.rotation.x=-Math.PI/2;agua.renderOrder=2;agua.userData.descartarMaterial=true;
  raiz.add(agua);

  const solidos=grupo(picles?'Pepinos e fatias':'Tiras de repolho');
  raiz.add(solidos);
  function cilind(ro,ri,comp,chave,cor,x,y,z,n=10,parent=solidos){
    const m=new THREE.Mesh(new THREE.CylinderGeometry(ro,ri,comp,n),material(chave,undefined,cor));
    m.userData.matKey=chave;m.userData.cor=cor;m.position.set(x,y,z);parent.add(m);return m;
  }
  // Instanciamento de sólidos e bolhas: seis potes pequenos, dois maiores.
  function inst(geo,chave,cor,poses,grupoPai=solidos) {
    const obj=new THREE.InstancedMesh(geo,material(chave,undefined,cor),poses.length);
    obj.userData.matKey=chave;obj.userData.cor=cor;
    const o=new THREE.Object3D();
    for(const [i,[x,y,z,sx,sy,sz,rx=0,ry=0,rz=0,tom=0xffffff]] of poses.entries()){
      o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.set(rx,ry,rz);o.updateMatrix();
      obj.setMatrixAt(i,o.matrix);obj.setColorAt(i,new THREE.Color(tom));
    }
    obj.computeBoundingSphere();grupoPai.add(obj);return obj;
  }
  if(picles){
    const pepinos=[], rodelas=[], miolos=[], sementes=[];
    for(let i=0;i<9;i++){
      const a=i*2.399, d=r*(.30+(i%3)*.18), y=h*(.205+(i%4)*.096);
      pepinos.push([Math.cos(a)*d,y,Math.sin(a)*d,r*.128,h*.134,r*.121,.40,a,.59,
        i%2?0x82985d:0xafbb81]);
    }
    for(let i=0;i<5;i++){
      const a=i*2.399,d=r*(.26+(i%3)*.17),y=h*(.202+(i%4)*.104),x=Math.sin(a)*d,z=Math.cos(a)*d;
      rodelas.push([x,y,z,r*.204,h*.033,r*.204,.16,a,.14,0x689448]);
      miolos.push([x,y+h*.02,z,r*.167,h*.016,r*.164,.16,a,.14,0xbcc789]);
      sementes.push([x+r*.035,y+h*.03,z,r*.028,h*.011,r*.023,.10,0,.10,0xe3d099]);
    }
    inst(new THREE.SphereGeometry(1,9,6),'pintura',0xffffff,pepinos);
    inst(new THREE.CylinderGeometry(1,1,1,12),'pintura',0xffffff,rodelas);
    inst(new THREE.CylinderGeometry(1,1,1,12),'pintura',0xffffff,miolos);
    inst(new THREE.SphereGeometry(1,7,5),'pintura',0xffffff,sementes);
  }else{
    const folhas=[];
    for (let i=0;i<26;i++){
      const a=i*2.399,d=r*(.18+(i%4)*.17), y=h*(.14+(i%9)*.051);
      folhas.push([Math.sin(a)*d,y,Math.cos(a)*d,r*.23,h*.012,r*.088,.22,a,.36,
        [0xc0b96f,0xd4cc8c,0xe4d5a3][i%3]]);
    }
    inst(new THREE.SphereGeometry(1,8,5),'pintura',0xffffff,folhas);
  }
  const metal=0x929f82, cobreTampa=0xa78055;
  const eixoTampa=grupo('Tampa articulada da conserva');raiz.add(eixoTampa);
  eixoTampa.position.set(-r0,h+.016,0);
  const tampa=cilind(r0*1.037,r0*1.045,.039,'inox',cobreTampa,r0,.008,0,18,eixoTampa);
  tampa.name='Tampa clicável da conserva';
  cilind(r0*.91,r0*.96,.021,'inoxEscuro',metal,r0,.032,0,17,eixoTampa);
  cilind(r0*.20,r0*.23,.018,'inox',cobreTampa,r0,.048,0,12,eixoTampa);
  const baseDobr=cilind(.018,.018,.085,'inoxEscuro',escuro,-r0,h-.001,0,10,raiz);
  baseDobr.rotation.x=Math.PI/2;

  let emAberto=false, ultimo=null;
  const qtdBolhas=h>.46?8:0;
  const geoBolha=qtdBolhas?new THREE.SphereGeometry(1,8,5):null;
  const bolhas=qtdBolhas?new THREE.InstancedMesh(geoBolha,material('espuma',undefined,0xe2e9c2),qtdBolhas):null;
  const passoBolha=bolhas?new THREE.Object3D():null;
  if(bolhas){
    bolhas.name='Bolhas dentro da salmoura';bolhas.userData.matKey='espuma';bolhas.userData.cor=0xe2e9c2;
    bolhas.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    bolhas.frustumCulled=false;bolhas.visible=false;raiz.add(bolhas);
  }
  return {
    raiz,tampa, get aberto(){return emAberto;},
    alternar(){emAberto=!emAberto;raiz.userData.aberto=emAberto;},
    animar(tempo,ativo){
      const dt=ultimo==null ? .016 : THREE.MathUtils.clamp(tempo-ultimo,0,.08);ultimo=tempo;
      eixoTampa.rotation.z=THREE.MathUtils.damp(eixoTampa.rotation.z,emAberto ? 1.48 : 0,10,dt);
      agua.position.y=h*.675+(ativo ? .003*Math.sin(tempo*2.1) : 0);
      solidos.rotation.y=ativo ? .018*Math.sin(tempo*1.5) : 0;
      if(bolhas){
        bolhas.visible=ativo;
        if(ativo){
          for(let i=0;i<qtdBolhas;i++){
            const a=i*2.399+tempo*.11+Math.sin(tempo*.31+i)*.17,d=r*(.22+(i%4)*.13);
            const progresso=(tempo*.29+i*.261)%1, yy=h*(.11+progresso*.546);
            const tam=r*(.020+(i%3)*.011)*(1-.5*Math.max(0,progresso*3-2));
            passoBolha.position.set(Math.sin(a)*d,yy,Math.cos(a)*d);passoBolha.scale.set(tam,tam*1.32,tam);
            passoBolha.updateMatrix();bolhas.setMatrixAt(i,passoBolha.matrix);
          }
          bolhas.instanceMatrix.needsUpdate=true;
        }
      }
    },
  };
}
