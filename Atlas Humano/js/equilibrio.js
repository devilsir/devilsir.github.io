import {curvas,corrente,cores,molhar,hemacias,halo} from './fluidos.js';
import {T,V,s,pi,tau,mix,sat,curva,grupo,malha,mat,bola,tubo,lote,anel,peleParam,camera,frontal,pin,lado,dir,fluxo,aula,janela,fase,gauss,organo,ouro,aqua,ventre,bloco} from './fluxos.js';
import {anatomia} from './camadas.js';
import {prepararCorpo,vidro} from './corpos.js';
import {rins} from './excrecao.js';
import {aparecer} from './formas.js';

const caixa=bloco;
function cilindro(g,n,x,y,r,h,c,op=1){
  const o=malha(g,n,new T.CylinderGeometry(r,r,h,48,1),c,op);o.position.set(x,y,0);return o;
}

export function agua(g){
  const base=grupo(g);
  cilindro(base,'Lúmen do ducto coletor',-51,0,17,96,0xffbf63,.25);
  cilindro(base,'Capilar peritubular',56,0,10,96,0xdb5a68,.53);
  caixa(base,'Célula principal',[-5,0,0],[55,87,22],0xd57b70,.34);
  for(const x of [-32,22])caixa(base,x<0?'Membrana apical':'Membrana basolateral',[x,0,0],[2.9,90,24],0xffbe97,.80);
  bola(base,'Núcleo',[7,-1,4],[9,11,7],0x8f5171,.92);
  const canais=[],fluxos=[],filetes=[];
  const tuboL=corrente(base,'Líquido no coletor',[[-51,48,0],[-51,0,0],[-51,-48,0]],15.4,0xffce6a,.41,{luz:.36,pulso:.007,borda:0});
  const globulos=hemacias(base,[[56,-48,0],[54,-7,0],[58,48,0]],4.42,6,1.11,0xff746f,.79);
  for(const y of [-32,-19,19,32]){
    const a=grupo(base);
    for(let j of [-1,1]){
      caixa(a,'Aquaporina 2',[0,j*2.65,0],[9,2.9,6],0x49d4c6);
      caixa(base,'Aquaporinas basolaterais',[22,y+j*2.65,9],[8.6,2.9,6],0x7fccc2);
    }
    const v=bola(a,'Vesícula com aquaporinas',[0,0,0],[6.6,6.6,6.6],0x96ece1,.32);
    canais.push([a,y,v]);
    const traj=[[-49,y-1,8],[-32,y,10],[-2,y,10],[22,y,10],[50,y+1,7]];
    filetes.push(corrente(base,'Água pelas aquaporinas',traj,1.28,cores.agua,.64,{vel:2.96}));
    fluxos.push(fluxo(base,'Água reabsorvida',traj,0xaeffff,1.52,6,3.8,true));
  }
  const receptores=[];
  for(const y of [-8,8]){
    tubo(base,'Receptor V2',[[28,y+3,9],[23,y,9],[28,y-3,9]],1.5,0xa892e9);
    const h=bola(base,'Hormônio antidiurético',[51,y,8],2.78,0xcc92ff);receptores.push([h,y]);
  }
  const ur=fluxo(base,'Fluxo tubular',[[-51,48,6],[-51,0,6],[-51,-48,6]],0xffd57c,3.1,12,3.2,true);
  const sangue=fluxo(base,'Fluxo sanguíneo',[[56,-46,5],[56,0,5],[56,46,5]],0xff9996,3.1,9,2.8,true);
  const tags=[lado('Ducto coletor',-52,36),dir('Capilar',57,36),lado('Aquaporina 2',-32,19),dir('Receptor V2',25,8),dir('Interstício',36,-24),lado('Célula principal',-13,-12)];
  const membrana=[lado('Líquido tubular',-49,29),lado('Membrana apical',-32,4),dir('Aquaporina 2',-32,19),dir('Núcleo',5,-2,5)];
  return aula([[null,frontal([0,0,2],115,244),tags],[null,frontal([-24,14,6],71,144,[.1,.05,1]),membrana]],t=>{
    const h=janela(t,.15,.318,.79,.95),aq=curvas.agua[1](t);
    for(const [p,y] of receptores)p.position.set(54-27*h,y-20*(1-h),10);
    for(const [a,y,v] of canais){
      a.position.set(-13-19*aq,y,9);a.rotation.z=(1-aq)*pi*.45;v.visible=aq<.972;
    }
    tags[2].p=[-13-19*aq,19,9];membrana[2].p=tags[2].p;
    for(const f of fluxos)f(t,0,1,janela(t,.49,.58,.78,.871));
    const resgate=janela(t,.49,.58,.78,.871);
    for(const f of filetes)f(t,0,s(t,.49,.62),resgate);
    tuboL.cor.setHex(0xffdf85).lerp(new T.Color(0xff9d17),s(t,.51,.765)*(1-s(t,.836,1)));
    tuboL(t-.16*s(t,.52,.806));globulos(t);
    ur(t-.18*s(t,.52,.823),0,1,1-.49*aq);sangue(t);
  },'Lilás · ADH    /    Ciano · água    /    Amarelo · fluxo no coletor');
}

export async function ureia(g,fem){
  const tronco=grupo(g),corte=grupo(g);
  await prepararCorpo();vidro(tronco,fem,[720,850,1400,1500],.5);
  const o=await anatomia(tronco,'orgaos',fem,['figado','coracao','pulmao_direito','pulmao_esquerdo']);
  rins(tronco);
  for(const [k,m] of Object.entries(o)){
    m.material=mat(k==='figado'?0xaf524c:k==='coracao'?0xe15656:0xcb857d,k.startsWith('pulm')?.20:.56,2);
  }
  const y=fem?862:892,z=fem?66:53;
  bola(tronco,'Bexiga',[0,y+24,z],[33,25,24],0xeab574,.45);
  const rede=[
    [[-66,1143,75],[-29,1154,37],[-6,1155,-13],[-8,1166,-7],[-8,1215,20],[-12,1260,71]],
    [[-12,1260,71],[-10,1231,69],[-13,1288,72],[-66,1288,40],[-79,1260,51]],
    [[-79,1260,51],[-66,1249,53],[-36,1268,45],[25,1272,47],[26,1236,75]],
    [[26,1236,75],[24,1285,49],[11,1307,4],[6,1238,-9],[5,1155,-21],[5,1114,-12],[25,1110,-4],[52,1107,-5],[65,1101,6]],
    [[65,1101,6],[73,1117,6],[79,1108,8],[72,1094,8],[54,1101,-4],[46,1069,7],[40,1014,13],[30,958,17],[13,y+20,z-4]]
  ];
  const nomes=['Veia hepática e veia cava','Circulação pulmonar','Retorno ao coração','Aorta e artéria renal','Néfron, pelve renal e ureter'];
  const limites=[.152,.292,.392,.469,.605,.929];
  const ramos=rede.map((p,i)=>{
    const cor=i<2?0x6093ce:i<4?0xd75451:0xefba69;
    tubo(tronco,nomes[i],i===3?p.slice(0,5):p,i===4?3.3:5.4,cor,.44);
    return fluxo(tronco,'Ureia em trânsito',p,ouro,i===4?2.3:3.3,10,2.8);
  });
  tubo(tronco,'Ureter direito',[[-54,1087,-4],[-40,1030,12],[-29,962,17],[-12,y+23,z-6]],3.2,0xe6aa61,.56);
  const bol=bola(tronco,'Urina',[0,y+21,z],[1,1,1],0xf6be52,.73);
  const liquidoBol=molhar(bol,cores.urina,.64);
  const ureter=corrente(tronco,'Urina no ureter',rede[4].slice(4),2.78,cores.urina,.72,{vel:2.1});
  const p=rede.map(curva),ponto=bola(tronco,'Ureia em destaque',p[0].getPoint(0),5.9,0xffda65);
  ponto.material.emissive.setHex(0xcf8320);
  const pesquisa=anel(tronco,'Percurso da ureia',[0,0,0],[0,0,1],10,1.21,0xffe59e);
  for(const alvo of [ponto,pesquisa]){
    alvo.material.transparent=true;alvo.material.depthTest=false;alvo.material.depthWrite=false;
    alvo.renderOrder=10;alvo.userData.ignorar=true;
  }
  const entrada=fluxo(tronco,'Nitrogênio dos aminoácidos',[[0,1096,67],[-33,1117,72],[-65,1143,75]],0xaeedc9,3.9,7,3,true);
  const nefron=[[-21,25,4],[-13,33,2],[-6,25,1],[-17,14,0],[-19,-31,1],[-9,-42,2],[2,-36,2],[3,18,2],[13,34,2],[22,25,2],[33,25,2]];
  const tufo=Array.from({length:44},(_,i)=>[-38+10*Math.cos(.8*i),24+10*Math.sin(i*.51),2+3*Math.cos(i*.4)]);
  tubo(corte,'Arteríola aferente',[[-75,31,0],[-57,31,1],tufo[0]],3.7,0xd84b52);
  tubo(corte,'Glomérulo',tufo,1.62,0xd75a5a,1,180);
  tubo(corte,'Arteríola eferente',[tufo.at(-1),[-54,19,-3],[-68,16,0]],2.5,0xbc5054);
  anel(corte,'Cápsula glomerular',[-38,24,0],[0,0,1],17,1.33,0x87cfca);
  tubo(corte,'Túbulo renal',nefron,4,0xf4ae6b,.46,112);
  tubo(corte,'Ducto coletor',[[33,40,0],[33,0,0],[33,-44,0]],6.5,0xdd965e,.51);
  const cap=[[0,45,-2],[10,40,-1],[12,-29,-1],[17,-41,-1],[24,-28,-1],[22,47,0]];
  tubo(corte,'Capilar peritubular',cap,2.1,0x6088c5,.57);
  const amostra=corrente(corte,'Filtrado tubular',[...nefron,[33,-44,5]],3.09,0xf1b44c,.5,{div:140,faixas:10});
  const celulas=hemacias(corte,tufo,1.39,22,.97,0xf77972);
  const filtrado=fluxo(corte,'Ureia no filtrado',[[-45,23,6],[-30,24,6],...nefron,[33,-44,5]],ouro,1.75,28,1.3);
  const reabsorve=fluxo(corte,'Reabsorção de parte da ureia',[[1,1,4],[7,2,4],[12,2,4]],ouro,1.38,3,6,true);
  const tags=[lado('Fígado',-75,1144,65),dir('Coração',21,1254,61),lado('Pulmão direito',-79,1253,56),dir('Artéria renal',37,1109,-4),lado('Rim direito',-68,1085,2),dir('Ureter',39,1023,12),lado('Bexiga',0,y+25,z)];
  return aula([[tronco,frontal([0,1119,32],603,542),tags],[tronco,frontal([0,1087,30],246,426),tags.filter((_,i)=>[0,3,4,5].includes(i))],[corte,frontal([-9,0,0],112,233),[lado('Glomérulo',-43,21),lado('Túbulo',-18,0),dir('Capilar',20,-29),dir('Coletor',33,11)]]],(t,m)=>{
    if(m===2){
      amostra(t,0,s(t,.55,.82));celulas(t);
      filtrado(t,0,s(t,.51,.82));reabsorve(t,0,1,janela(t,.65,.7,.87,.97));return;
    }
    entrada(t,0,1,1-s(t,.125,.19));
    let i=0;while(i<4&&t>limites[i+1])i++;
    const v=p[i].getPointAt(fase(t,limites[i],limites[i+1]));
    ponto.position.copy(v);pesquisa.position.copy(v);ponto.visible=pesquisa.visible=t>.095&&t<.94;
    ramos.forEach((f,k)=>f(t,0,s(t,limites[k],limites[k+1]),1-s(t,limites[k+1],limites[k+1]+.14)));
    const r=s(t,.83,.96);
    ureter(t,0,s(t,.706,.933),.89);liquidoBol(t);bol.scale.set(12+16*r,6+14*r,10+9*r);bol.position.y=y+8+14*r;
  },m=>m===2?'Parte da ureia retorna ao sangue. O restante segue na urina.':'Dourado · ureia    /    O círculo indica uma rota possível pelo rim esquerdo.');
}

export function suor(g){
  const corte=grupo(g),gotas=[];
  // a derme sobe em papilas sob a epiderme; a superfície tem sulcos finos
  const papila=x=>20.6+2.5*Math.sin(x*.33+.6)+.9*Math.sin(x*.81),pele=x=>33.4+.55*Math.sin(x*.52)+.3*Math.sin(x*1.3),fundoD=x=>-36.5+1.3*Math.sin(x*.12+1);
  const camadaPele=(n,baixo,alto,c)=>{
    peleParam(corte,n,120,6,(u,v)=>{const x=-71+142*u;return [x,mix(baixo(x),alto(x),v),6]},c);
    peleParam(corte,n,120,5,(u,v)=>{const x=-71+142*u;return [x,alto(x),6-24*v]},c);
    for(const l of [-71,71])peleParam(corte,n,6,5,(u,v)=>[l,mix(baixo(l),alto(l),u),6-24*v],c);
  };
  camadaPele('Hipoderme',()=>-49.5,fundoD,0xd79e53);
  camadaPele('Derme',fundoD,papila,0xbd6e64);
  camadaPele('Epiderme',papila,x=>pele(x)-2.4,0xe49270);
  camadaPele('Estrato córneo',x=>pele(x)-2.4,pele,0xfac092);
  lote(corte,'Células basais da epiderme',Array.from({length:86},(_,i)=>{const x=-69.5+i*1.635;return [[x,papila(x)+.9,6.2],[.86,1.15,.55],i%3?0xb9664f:0xa65745]}),0xffffff,1,8);
  for(let i=0;i<13;i++)tubo(corte,'Fibras de colágeno',Array.from({length:5},(_,k)=>[-68+i*9.6+k*4.5,-29+((i*17)%43)+2.4*Math.sin(k*1.8+i),6.1]),.32,0xd99185,.8,14,6);
  for(let i=0;i<16;i++)bola(corte,'Adipócito',[-65+i*8.8,-43+2*Math.sin(i*3),5],[5.4,5,4.4],i%2?0xeba847:0xf6c668);
  const gland=Array.from({length:124},(_,i)=>{
    const a=i/123*12*pi;return [7+13*Math.cos(a)+3*Math.sin(a*.44),-21+9*Math.sin(a*.69),13+6*Math.sin(a)];
  });
  const duct=[gland.at(-1),[6,-7,11],[6,16,11],...Array.from({length:21},(_,j)=>[6+1.6*Math.sin(j*.82),18+j*.79,11+1.7*Math.cos(j*.82)])];
  tubo(corte,'Glândula sudorípara écrina',gland,2.36,0xffbf84,.74,322);
  tubo(corte,'Ducto sudoríparo',duct,2.8,0xf4b886,.63,90);
  const inicio=corrente(corte,'Suor primário',gland,1.89,0x72edff,.75,{div:340,faixas:17,vel:.75});
  const saida=corrente(corte,'Suor',duct,2.29,0x60f0fc,.8,{div:113,vel:2.47});
  const sais=[];
  for(const d of [-1,1])for(const y of [1,12])sais.push(fluxo(corte,'Reabsorção de sais',[[6,y,12],[6+d*6,y,13],[6+d*12,y+2,13]],ouro,1.16,3,3,true));
  const cap=[[-67,-31,11],[-35,-31,11],[-24,-7,11],[-24,11,11],[-14,11,11],[-14,-18,12],[-4,-35,13],[25,-31,11],[28,8,10],[36,13,10],[42,-26,10],[68,-27,11]];
  tubo(corte,'Vasos da derme',cap,2.4,0xa5334e,.73,130);
  const sangue=hemacias(corte,cap,1.94,21,1.53,0xff8271);
  const plasma=corrente(corte,'Circulação da derme',cap,1.84,0xc94350,.42);
  const nervo=[[-68,-17,15],[-52,-19,15],[-37,-10,15],[-16,-12,15],[-5,-18,15]];
  tubo(corte,'Fibra simpática',nervo,1,0xe2ac44);
  const estimulo=fluxo(corte,'Sinal nervoso',nervo,ouro,1.63,7,3.6,true);
  const gota=bola(corte,'Gota de suor',[6,34,11],[1,1,1],0x5dd6e8,.82);
  const filme=molhar(gota,cores.agua,.58,.99);
  for(let i=0;i<15;i++)gotas.push(bola(corte,'Vapor de água',[0,0,0],.85,0xa7f4ff,.79));
  const tags=[lado('Epiderme',-54,26,9),dir('Poro',6,33,11),dir('Ducto',6,8,11),lado('Derme',-50,1,6),lado('Nervo',-48,-17,15),dir('Glândula écrina',14,-23,17),lado('Capilar',-38,-31,11)];
  return aula([[null,frontal([0,5,2],130,259,[.14,.10,1]),tags],[null,frontal([6,5,11],103,159,[.33,.09,1]),[dir('Poro',6,33,11),lado('Ducto',6,9,11),dir('Capilar',29,1,10),lado('Porção secretora',-4,-17,12)]]],t=>{
    estimulo(t,0,s(t,0,.19),1-s(t,.23,.4));sangue(t,.63+.38*s(t,.035,.25));plasma(t);filme(t);
    inicio(t,0,s(t,.135,.391),1-s(t,.82,.955));saida(t,0,s(t,.37,.615),1-s(t,.83,.978));sais.forEach(f=>f(t,0,1,janela(t,.38,.48,.80,.94)));
    const r=curvas.suor[1](t);
    gota.scale.set(.05+10*r,.05+6*r,.05+8*r);gota.position.y=33+3*r;
    gotas.forEach((o,i)=>{
      const u=fase(t,.721+i*.009,.907+i*.006);o.position.set(6+Math.sin(i*5)*(4+17*u),38+u*24,11+Math.cos(i)*4);o.material.opacity=.84*(1-u);o.scale.setScalar(1.8*Math.sin(pi*u));
    });
  },'Ciano · água    /    Dourado · sinais nervosos e saída de sais do ducto');
}

export function glicemia(g){
  const todo=grupo(g);
  const vaso=[[-79,0,0],[-33,0,0],[15,0,0],[79,0,0]];
  tubo(todo,'Circulação sanguínea',vaso,7.4,0xcc5454,.41,40,26);
  const ilhota=grupo(todo);ilhota.position.set(-48,35,1);
  for(let j=0;j<20;j++){
    const a=tau*j/20;
    bola(ilhota,'Tecido exócrino do pâncreas',[23*Math.sin(a),18*Math.cos(a),-7],[5.8,5.3,5.3],j%2?0xe19c60:0xf5ad69);
  }
  const ilhas=[];
  for(let j=0;j<32;j++){
    const a=j*2.39,r=3.3*Math.sqrt(j),beta=j%4!==1;
    const p=bola(ilhota,beta?'Célula beta':'Célula alfa',[r*Math.cos(a),r*.8*Math.sin(a),5-j*.12],[3.5,3.4,3.3],beta?0x3badab:0xe892bf);ilhas.push([p,beta]);
  }
  organo(todo,'Fígado',[[37,57,-5,1,1],[36,55,-5,18,11],[38,45,-5,30,18],[34,32,-5,27,17],[20,19,-5,8,4],[16,18,-5,.5,.5]],0xa44947);
  ventre(todo,'Músculo esquelético',[27,-38,-1],38,15,11);
  const plasma=corrente(todo,'Plasma sanguíneo',vaso,6.33,0xce5052,.38,{luz:.18,vel:1.2,faixas:8});
  const hem=hemacias(todo,[[-79,-3,-2],[-44,3,-2],[-7,-3,-2],[28,0,-2],[49,3,-2],[79,-2,-2]],2.11,10,1.13,0xf58878);
  const acucar=fluxo(todo,'Glicose circulante',vaso,ouro,2.3,19,2.27);
  const ins1=fluxo(todo,'Insulina',[[-45,27,7],[-42,4,6],[-7,0,5],[25,-3,5],[32,-22,8]],0x6bf8ef,1.7,15,2.9,true);
  const ins2=fluxo(todo,'Insulina',[[-45,27,7],[-42,4,6],[-7,0,5],[25,3,5],[26,26,9]],0x6bf8ef,1.7,14,2.9,true);
  const glc=fluxo(todo,'Glucagon',[[-55,21,5],[-50,2,6],[-23,-2,5],[13,1,5],[31,24,13]],0xffa6d6,1.7,14,2.9,true);
  const func=fluxo(todo,'Glicose para o músculo',[[9,0,6],[8,-14,7],[15,-29,10]],ouro,1.71,7,4.6);
  const fig=fluxo(todo,'Troca de glicose com o fígado',[[46,1,6],[47,19,11],[47,36,14]],ouro,1.75,7,4.2);
  const reserva=[];
  for(let i=0;i<28;i++){
    const a=i*2.4,r=2.54*Math.sqrt(i);
    reserva.push(bola(todo,'Grânulo de glicogênio hepático',[37+r*Math.cos(a),40+.7*r*Math.sin(a),15],1.81,0xffce64));
  }
  const tags=[lado('Ilhota pancreática',-46,38,4),lado('Sangue',-44,0,2),dir('Fígado',53,46,7),dir('Glicogênio',37,39,14),dir('Músculo',31,-34,3)];
  const secrecao=[lado('Célula alfa',-50.4,36.8,6),dir('Célula beta',-48,35,6),lado('Pâncreas',-72,31,-5),dir('Sangue',-47,0,5)];
  return aula([[null,frontal([0,3,3],131,273),tags],[null,frontal([-48,26,3],85,123),secrecao]],t=>{
    const ins=janela(t,.14,.223,.413,.54),jejum=janela(t,.618,.72,.883,.997);
    plasma(t);hem(t);acucar(t,0,1,.74+.5*janela(t,0,.125,.237,.462)-.31*janela(t,.47,.62,.71,.933));
    ins1(t,0,1,ins);ins2(t,0,1,ins);glc(t,0,1,jejum);func(t,0,1,janela(t,.243,.31,.425,.52));
    fig(t,0,1,janela(t,.23,.324,.419,.512)+janela(t,.715,.79,.9,.991),t>.60);
    for(const [o,beta] of ilhas)o.material.emissive.copy(o.material.color).multiplyScalar(.75*(beta?ins:jejum));
    const n=27*curvas.glicemia[1](t);
    reserva.forEach((o,i)=>o.scale.setScalar(1.85*s(n,i,i+.76)));
  },'Ciano · insulina    /    Rosa · glucagon    /    Dourado · glicose ou glicogênio');
}
