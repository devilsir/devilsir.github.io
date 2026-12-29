import {curvas,corrente,liquido,molhar,cores,halo,hemacias} from './fluidos.js';
import {T,V,pi,tau,s,mix,sat,curva,grupo,mat,malha,bola,tubo,lote,canal,peleParam,pin,frontal,fluxo,via,pacote,organo,aula,lado,dir,janela,fase,anel,aqua,ouro,salvia,rosa,marrom} from './fluxos.js';

import {prepararCorpo,vidro} from './corpos.js';

// A mesma figura de vidro das camadas, de perfil ou de frente, no lugar certo em volta do trajeto.
async function silhueta(g,faixa,forca,arruma){
  await prepararCorpo();const o=grupo(g);vidro(o,false,faixa,forca);arruma(o);return o;
}
function aguaNoCopo(copo,g){
  let a=-.68,instante=0,altura=0;
  const amostras=[];
  const calcula=()=>{
    for(let i=0;i<=44;i++){
      const y=-40+i*40/44,r=12.84+.061*y;
      const c=Math.max(-1,Math.min(1,(12.76+(altura-y*Math.cos(a)+.21*Math.sin(4*i/44+instante*59))/Math.sin(a))/r));
      amostras[i]=[y,r,Math.acos(c),c];
    }
  };
  calcula();
  const lado=(u,v,i)=>{
    const [y,r,f]=amostras[i];
    return [-13+r*Math.cos(f*(2*v-1)),y,r*Math.sin(f*(2*v-1))];
  };
  const topo=(u,v,i)=>{
    const [y,r,f,c]=amostras[i];
    return [-13+r*c,y,r*Math.sin(f)*(2*v-1)];
  };
  const matAgua=liquido(0x26d2ee,.48,.69);
  const liq=peleParam(copo,'Água no copo',44,32,lado,matAgua);
  const sup=peleParam(copo,'Superfície da água',44,6,topo,liquido(0x85f5ff,.52,.94));
  liq.renderOrder=1;sup.renderOrder=2;
  anel(copo,'Base do copo',[-13,-40.5,0],[0,1,0],10.3,.64,0xb5e5f0);
  const entrada=corrente(g,'Água entrando na boca',[[-67,-4,3],[-60,-4.1,4],[-49,-3,5],[-34,-1.1,5],[-19,3,5]],u=>1.6+1.95*u,0x4edffd,.77,{div:70,vel:4.6,faixas:3,borda:.062});
  const gota=bola(g,'Gole de água',[-23,3,5],1,aqua),molha=molhar(gota,cores.agua,.62);
  return (t,inicio)=>{
    instante=t;
    const retirar=s(t,.246,.37);
    a=-.69-.66*s(t,0,.234)+.57*retirar;
    altura=0;
    if(retirar>0&&t<.37){
      const volume=(ang,h)=>{
        let soma=0;
        for(let i=0;i<42;i++){
          const y=-(i+.5)*40/42,r=12.84+.061*y;
          const c=Math.max(-1,Math.min(1,(12.76+(h-y*Math.cos(ang))/Math.sin(ang))/r));
          soma+=r*r*(Math.acos(c)-c*Math.sqrt(1-c*c));
        }
        return soma;
      };
      let min=-60,max=0;
      const alvo=volume(-1.35,0);
      for(let i=0;i<13;i++){
        altura=(min+max)*.5;
        if(volume(a,altura)>alvo)max=altura;else min=altura;
      }
    }
    copo.rotation.z=a;copo.position.x=-66-145*retirar;
    if(t<.37){calcula();liq.userData.refaz(lado);sup.userData.refaz(topo);matAgua.uniforms.fase.value=t*46}
    entrada(t,s(t,.215,.27),s(t,.007,.144),janela(t,.002,.043,.207,.265));
    const u=s(t,.084,.245)*(1-s(t,.26,.324));
    gota.visible=u>.001;gota.scale.set(13.5*u,4.2*u,6.1*u);
    gota.position.set(-35+14*inicio+16*s(t,.261,.31),-.55+2.66*u,5);
    molha(t);
  };
}

export async function boca(g,tipo){
  await silhueta(g,[1010,1150,9998,9999],.62,o=>{o.rotation.y=-pi/2;o.position.set(94,-1512,0)});
  const agua=tipo==='beber',engole=tipo==='deglutir',cor=agua?aqua:ouro;
  const max=grupo(g);
  const mov=grupo(g);mov.position.set(25,4,0);
  const queixo=grupo(mov);queixo.position.set(-25,-4,0);
  const labio=(a,y)=>bola(a,'Lábio',[-60,y*.86,0],[3.9,3.5,15],0xc9685f);
  labio(max,7);labio(queixo,-6);
  const dente=0xffedcf;
  for(let lado of [-1,1]){
    const a=lado===1?max:queixo;
    const arco=curva([[-55,lado*13,1],[-52,lado*13,-11],[-44,lado*13,-19],[-30,lado*13,-22],[-12,lado*13,-24],[4,lado*13,-25]]);
    tubo(a,'Gengiva',arco,6.3,0xb85454);
    for(let i=0;i<8;i++){
      const p=arco.getPointAt(i/7);p.y=lado*5.5;
      const r=i<3?4:5;
      bola(a,i<2?'Incisivos':i<3?'Canino':i<5?'Pré-molares':'Molares',p,[r,5,4.1],dente);
      for(let k of [-1,1])bola(a,'Coroa dentária',[p.x+r*.44*k,p.y-lado*2.5,p.z],[r*.55,2.6,3.7],dente);
    }
  }
  tubo(queixo,'Mandíbula',[[-59,-12,-8],[-51,-23,-10],[-14,-29,-15],[10,-25,-21],[23,-8,-21],[25,6,-21]],5.7,0xe3bd94);
  tubo(max,'Maxila',[[-56,15,-14],[-34,20,-19],[-7,19,-22]],6.8,0xdda77a);
  canal(g,'Cavidade nasal',[[-64,24,0],[-40,32,0],[-6,34,0],[26,32,0],[43,24,0],[45,14,0]],[6,11,13,12,10,11],[4,9,11,10,8,8],0xbb7167,0x603c47,.46);
  tubo(g,'Palato duro',[[-56,12,0],[-42,17,0],[-17,18,0],[6,16,0]],3,0xe19e8a);
  const pal=grupo(g);pal.position.set(6,16,0);
  tubo(pal,'Palato mole',[[0,0,0],[16,-1,0],[26,-7,0],[31,-10,0]],3.2,0xce7b77);
  bola(pal,'Úvula',[31,-10,0],[2.8,5,3],0xe28875);
  canal(g,'Faringe',[[45,15,0],[46,0,0],[46,-22,0],[43,-43,0]],[11,13,12,10],[9,11,10,8],0xb35c60,0x773d4b,.48);
  const lingua=grupo(queixo);
  bola(lingua,'Língua',[-17,-13,1],[34,12,15.5],0xd76772);
  bola(lingua,'Raiz da língua',[11,-19,1],[16,14.5,15],0xb84d5b);
  const tra=grupo(g);
  canal(tra,'Laringe e traqueia',[[21,-38,-1],[17,-56,-1],[15,-99,-1],[16,-174,-1]],[11,9,9,9],[8,7,7,7],0x439da3,0x255663,.39);
  for(let i=0;i<16;i++)anel(tra,'Cartilagem traqueal',[15.5,-59-i*7.2,-1],[0,1,0],9.4,.68,0x91d8d8);
  const ep=grupo(tra);ep.position.set(13,-37,11);
  bola(ep,'Epiglote',[0,10,1],[2.9,11.5,6.5],0xe99268);
  const pregas=bola(tra,'Pregas vocais',[21,-43,0],[8,1.8,6.7],0xede2b2);
  const esof=via(g,'Esôfago',[[43,-42,0],[41,-64,0],[38,-140,-4],[36,-230,-3],[36,-279,0],[30,-306,0]],9.8,0xd97a71,0x8e4656,.43);
  const superior=anel(g,'Esfíncter esofágico superior',[43,-45,0],[0,1,0],8,2.2,0xe2a076);
  const cardia=anel(g,'Esfíncter esofágico inferior',[30,-304,0],[0,1,0],8,2.6,0xe89978);
  organo(g,'Estômago',[[15,-292,0,.1,.1],[14,-302,0,19,14],[14,-330,0,43,27],[22,-358,0,42,24],[42,-381,0,29,15],[48,-389,0,1,1]],0xd57267,.55);
  let encher;
  const copo=grupo(g);copo.position.set(-67,-5,3);copo.visible=agua;
  if(agua){
    const v=malha(copo,'Copo',new T.CylinderGeometry(13,10.5,41,36,1,true),mat(0xbfefff,.185,2));
    v.position.set(-13,-20,0);anel(copo,'Borda do copo',[-13,0,0],[0,1,0],13,.85,0xdbf6ff);
    encher=aguaNoCopo(copo,g);
  }
  const mast=grupo(g),partes=[];
  for(let j=0;j<(agua?0:18);j++){
    const a=2.4*j;
    const p=bola(mast,agua?'Água':engole?'Bolo alimentar':'Alimento',[0,0,0],1,j%2||agua?cor:0xe89749);
    partes.push([p,Math.cos(a),Math.sin(a)]);
  }
  const saliva=corrente(g,'Saliva',[[-35,-17,7],[-35,-8,9],[-31,0,9],[-23,3,8]],1.29,0x95ece7,.64,{vel:8});
  const camada=bola(mast,'Bolo umedecido com saliva',[0,0,0],1,0x89e2de);
  const umedecer=molhar(camada,0xb0f7ef,.18,.68);
  camada.visible=!agua;
  const inicial=engole?.02:agua?.27:.345;
  const caminho=curva([[-23,3,5],[-2,6,5],[22,5,4],[39,0,2],[46,-14,1],[44,-40,0]]);
  const trajeto=curva([...caminho.points,...esof.path.points.slice(1),V(20,-326,2),V(15,-347,3)]);
  const gole=agua?corrente(g,'Água deglutida',trajeto,u=>4.94+.48*Math.sin(20*u),cores.agua,.86,{div:225,vel:1.47,faixas:12,borda:.022}):null;
  const aguaEst=bola(g,'Água no estômago',[30,-364,1],1,cores.agua);aguaEst.visible=false;
  const armazenar=molhar(aguaEst,0x41e2f7,.61,.39);
  const alimento=agua?'Líquido':'Bolo alimentar';
  const pass=()=>frontal([agua?-17:0,-10,0],142,agua?265:231,[.055,.06,1]);
  const alvo=t=>{
    if(t<.56)return pass();
    const u=s(t,.56,.936),z=s(t,.55,.68),q=s(t,.83,.97);
    return frontal([mix(agua?-17:0,31,z)-12*q,-10-327*u,0],142+99*z-40*q,231+90*z-53*q+(agua?34*(1-z):0),[.08,.045,1]);
  };
  const marcar=t=>[
    lado('Palato duro',-26,18),dir('Palato mole',21,15+8*s(t,inicial,.47)),pin('Língua',lingua.localToWorld(V(-17,-13,12)),-1),dir('Faringe',46,-8),
    lado('Traqueia',16,-64),dir('Esôfago',42,-57),pin('Epiglote',ep.localToWorld(V(0,11,1)),-1),...(t>.47?[dir('Esfíncter superior',43,-45)]:[])
  ];
  const caminhoTags=t=>[dir('Esôfago',37,-156),lado('Traqueia',16,-118),lado('Estômago',-5,-350),dir('Esfíncter inferior',30,-304),pin(alimento,mast.position,1)];
  function mover(t){
    const mastiga=agua||engole?0:janela(t,.045,.10,.324,.393);
    const f=janela(t,.34,.441,.535,.625);
    const inicio=engole?1:s(t,.013,agua?.232:.118);
    const abertura=agua?.09*(1-s(t,.28,.4)):.22*(1-inicio)+mastiga*(.14+.11*Math.cos(31*pi*t));
    mov.rotation.z=abertura;
    lingua.position.y=-1+6*janela(t,inicial,.436,.466,.54)+3.4*mastiga*Math.sin(t*31*pi);
    lingua.position.x=11*janela(t,inicial,.46,.49,.56);
    lingua.rotation.z=-.16*janela(t,inicial,.42,.49,.54);
    pal.rotation.z=.42*f;
    const protecao=janela(t,.397,.47,.547,.603);
    tra.position.y=8*protecao;ep.rotation.z=-.18-1.45*protecao;
    pregas.scale.x=2+6*protecao;
    copo.visible=agua&&t<.37;
    if(agua)encher(t,inicio);
    saliva(t,0,1,mastiga);
    const deglute=t<.43?.585*fase(t,inicial,.43):.585+.415*fase(t,.43,.57),desce=fase(t,.57,.918);
    superior.scale.setScalar(.47+.72*janela(t,.49,.531,.589,.639));
    if(t<inicial)mast.position.set(mix(agua?-76:-81,-23,inicio),3-(agua?3*(1-inicio):23*abertura),5);
    else if(t<.57)mast.position.copy(caminho.getPointAt(deglute));
    else if(t<.918)mast.position.copy(esof.path.getPointAt(desce));
    else mast.position.set(30-18*s(t,.918,1),-306-35*s(t,.918,1),5);
    if(agua){
      const dist=t<.57?deglute*caminho.getLength():caminho.getLength()+desce*esof.path.getLength()+40*s(t,.918,.994);
      const pos=dist/trajeto.getLength(),h=.039+.013*s(t,.43,.51);
      gole(t,pos-h,pos+h,janela(t,.265,.317,.937,.994));
      const k=s(t,.922,.994);aguaEst.visible=k>.001;
      aguaEst.scale.set(27*k,8*k,12*k);aguaEst.position.y=-376+9*k;armazenar(t);
    }
    halo(superior,1-janela(t,.488,.531,.589,.645),0xff6743,.38);
    halo(cardia,1-janela(t,.67,.82,.938,.996),0xff6743,.4);
    halo(lingua.children[0],janela(t,inicial,.43,.45,.54),0xfd6b52,.45);
    const forma=engole?1:s(t,.12,inicial+.02);
    for(let i=0;i<partes.length;i++){
      const [p,x,y]=partes[i];
      const gira=s(t,.444,.515),k=agua?1:1-.3*forma,h=i/partes.length-.5;
      p.position.set(3*x+h*(1-gira)*12*k,2.2*y+h*gira*14,2.5*Math.sin(i*3.3));
      const k1=(3.8-1.35*forma)*(.90+.10*Math.cos(i));
      const aperto=mastiga*(1-Math.min(1,abertura/.22));
      p.scale.set(k1*(1+.33*aperto),k1*(1-.5*aperto),k1*(1+.22*aperto));
      p.rotation.z=mastiga*(2*i+21*t);
    }
    if(!agua){
      const troca=s(t,.437,.511);
      camada.visible=forma>.06;
      camada.scale.set(forma*(9-4*troca),forma*(5+6*troca),5.4*forma);
      umedecer(t,.24*forma);
    }
    esof.onda(t<.57?-.16:t>.918?1+3*(t-.918):desce,.039,.60,.20);
    cardia.scale.setScalar(.45+.72*janela(t,.67,.82,.938,.996));
  }
  return aula([[null,alvo,t=>t<.56?marcar(t):[pin(alimento,mast.position,-1),dir('Esôfago',38,-116-158*s(t,.56,.91)),lado('Estômago',0,-342)]],[null,pass,marcar],[null,frontal([0,-172,0],490,375),caminhoTags]],mover,'Azul-esverdeado · via respiratória   /   Rosa · via digestória',true);
}

const est=[[56,148,0,.1,.1],[54,143,0,21,16],[55,125,0,34,23],[58,97,0,36,26],[48,75,0,37,18],[33,64,0,23,12],[22,61,0,1,1]];
const duodeno=[[14,76,3],[-5,78,3],[-31,73,1],[-43,57,0],[-42,27,0],[-27,18,0],[6,18,0],[20,32,0],[35,25,0]];
const fino=[[35,25,0],[66,13,0],[56,-5,0],[14,-6,0],[-34,0,0],[-67,-3,0],[-65,-22,0],[-34,-23,0],[6,-26,0],[51,-23,0],[75,-29,0],[69,-47,0],[17,-48,0],[-19,-42,0],[-62,-51,0],[-59,-69,0],[-7,-64,0],[32,-70,0],[71,-67,0],[68,-90,0],[13,-89,0],[-29,-84,0],[-71,-95,0],[-94,-93,0]];
const colon=[[-97,-106,1],[-100,-72,-1],[-104,-6,-1],[-98,42,-2],[-79,55,-5],[-27,49,-8],[30,40,-10],[78,57,-6],[102,62,0],[107,20,0],[103,-44,0],[100,-97,0],[72,-116,1],[29,-110,1],[1,-124,1],[0,-155,1]];
const col=curva(colon);
function abdomen(g){
  const figado=organo(g,'Fígado',[[-55,171,-16,1,1],[-55,165,-16,40,32],[-42,146,-16,67,41],[-43,119,-16,72,45],[-61,94,-16,49,40],[-82,76,-16,23,25],[-96,69,-16,1,1]],0x974143,.47);
  figado.material.side=T.FrontSide;
  const stomach=organo(g,'Estômago',est,0xe18878,.34);
  const borda=curva(est.map(([x,y,z])=>[x,y,z]));
  const dimensao=curva(est.map(([x,y,z,r,p])=>[r,p,0]));
  const sopa=bola(g,'Mistura gástrica',[49,92,1],1,cores.quimo);
  const mistura=molhar(sopa,0xffb13d,.7,.5);
  const pedacos=Array.from({length:18},(_,i)=>bola(g,'Partícula de alimento',[0,0,0],1,i%3?0xffce80:0xca7238));
  const macerar=(t,u,q)=>{
    const energia=janela(u,.12,.32,1,1.15)*(1-s(q,.12,.49)),enchimento=s(u,.19,.77)*(1-s(q,.01,.48));
    const pulso=(u*2.24+.46*q)%1;
    stomach.userData.refaz((f,v)=>{
      const p=borda.getPoint(f),b=dimensao.getPoint(f);
      const h=1-.29*energia*Math.exp(-((f-pulso)**2)/.0073);
      return [p.x+h*b.x*Math.cos(tau*v),p.y,p.z+h*b.y*Math.sin(tau*v)];
    });
    sopa.visible=enchimento>.01;
    sopa.position.set(48+3.7*Math.sin(u*11),87+3*Math.cos(u*14),3);
    sopa.scale.set(29*enchimento,17*enchimento,13*enchimento);sopa.rotation.z=.23+.16*Math.sin(u*16);
    mistura(t);
    for(let i=0;i<pedacos.length;i++){
      const p=pedacos[i],a=i*2.4+u*13+q*3;
      const r=(1.9+1.1*Math.cos(i*13))*s(u,.205,.48)*(1-s(u,.6,1))*(1-s(q,.03,.22));
      p.visible=r>.01;p.scale.set(r*1.4,r,r);
      p.position.set(52+19*Math.cos(a),95+12*Math.sin(a)+6*Math.cos(i*5),9+4*Math.cos(i*3));
    }
  };
  canal(g,'Esôfago',[[31,187,1],[31,155,1],[36,135,0]],[7,7,8],[5,5,6],0xcf7066,0x973943,.39);
  const p=curva([[-26,53,-11],[-15,61,-10],[8,56,-12],[38,63,-15],[67,77,-16]]);
  for(let i=0;i<28;i++){
    const u=i/27,v=p.getPoint(u);v.y+=2*Math.sin(i*4.83);
    bola(g,'Pâncreas',v,[5.7,11-6*u,8-4*u],i%2?0xefab5c:0xf6bc72);
  }
  const duo=via(g,'Duodeno',duodeno,9,0xd77f70,0x914345,.44);
  const ves=grupo(g);ves.position.set(-59,94,28);
  const fundo=organo(ves,'Vesícula biliar',[[6,10,0,.8,1],[2,4,0,6,6],[0,-4,0,9,8],[-2,-16,0,10,9],[-3,-24,0,5,5],[-3,-26,0,.1,.1]],0x84b94b);
  fundo.material.transparent=true;fundo.material.opacity=.29;fundo.material.depthWrite=false;
  const bileV=organo(ves,'Bile armazenada',[[6,9,0,.2,.2],[2,4,0,5,5],[0,-4,0,8,7],[-2,-16,0,9,8],[-3,-23,0,4,4],[-3,-25,0,.1,.1]],liquido(0x9acf38,.69));
  bileV.renderOrder=2;
  const hep=[[-65,146,31],[-51,136,33],[-38,126,34],[-34,109,32],[-34,96,30]];
  const esq=[[-10,143,28],[-25,136,32],[-38,126,34]];
  const cis=[[-53,103,28],[-45,102,30],[-43,98,31],[-34,96,30]];
  const coledo=[[-34,96,30],[-33,85,22],[-31,70,15],[-30,56,10],[-35,45,7],[-43,41,5]];
  const pan=[[65,77,-9],[34,64,-4],[0,57,0],[-19,54,3],[-35,45,7],[-43,41,5]];
  for(const [pts,n,r,c] of [[hep,'Ductos hepáticos',2.75,0x5fa55a],[esq,'Ducto hepático esquerdo',2.2,0x5fa55a],[cis,'Ducto cístico',2.32,0x549a50],[coledo,'Ducto colédoco',2.73,0x5d9652],[pan,'Ducto pancreático',1.87,0xf0d395]])tubo(g,n,pts,r,c,.46);
  const leg=anel(g,'Esfíncter da ampola hepatopancreática',[-40,42,6],[1,.4,0],3.3,1.1,0xeca05a);
  return {ves,fundo,leg,hep,esq,cis,coledo,pan,duo,macerar,bileV};
}

export async function digestao(g,biliar=false){
  const tudo=grupo(g),micro=grupo(g);
  await silhueta(tudo,[720,850,1290,1420],.46,o=>{o.scale.setScalar(1.12);o.position.set(0,-1010*1.12,-30)});
  const {ves,leg,hep,esq,cis,coledo,pan,duo,macerar,fundo,bileV}=abdomen(tudo);
  const verde=0xd3fb51;
  const canalBile=(n,path,r)=>corrente(tudo,n,path,r,verde,.85,{vel:1.77,borda:.021});
  const a=canalBile('Bile hepática',hep,2.12),b=canalBile('Bile hepática',esq,1.65);
  const c=canalBile('Bile no ducto cístico',cis,1.78),d=canalBile('Bile no colédoco',coledo,2.1);
  const sentido=fluxo(tudo,'Sentido da bile',cis,0xfcffbf,1.43,2,4,true);
  const suco=corrente(tudo,'Suco pancreático',pan,1.48,0xffe7a7,.78);
  const bolo=bola(tudo,'Bolo alimentar',[30,171,6],6.8,ouro);
  const estomago=curva([[31,182,3],[31,151,4],[48,127,4],[69,105,4],[47,83,4],[14,76,3]]);
  const piloro=anel(tudo,'Piloro',[13,76,3],[1,0,0],9,1.84,0xef957f);
  const gross=grupo(tudo);
  const jejuno=via(gross,'Jejuno e íleo',fino,8.8,0xe99580,0xa05053,.39,[0,0,1],240);
  const intestino=via(gross,'Intestino grosso',col,13.6,0xba6b63,0x8f4444,.36,[0,0,1],151);
  for(let i=0;i<48;i++){
    const u=(i+.5)/48;
    const p=col.getPointAt(u);const z=col.getTangentAt(u);
    const x=V().crossVectors(z,V(0,0,1)).normalize();
    for(const k of [-1,1])bola(gross,'Haustros do cólon',p.clone().addScaledVector(x,k*10).add(V(0,0,-4)),[6.2,6.2,5.5],0xc57968);
  }
  tubo(gross,'Apêndice',[[-99,-109,0],[-89,-122,0],[-79,-125,0],[-80,-133,0]],3.3,0xb85d56);
  bola(gross,'Ceco',[-97,-101,-3],[15,16,12],0xbc7062,.68);
  const quimo=pacote(tudo,'Quimo',duo.path,0xffc85a,5.5,15,.18);
  const comida=pacote(gross,'Conteúdo intestinal',jejuno.path,0xe9ab52,4.7,20,.083);
  const fezes=pacote(gross,'Resíduos em compactação',intestino.path,0xa15a36,7.9,17,.087);
  const abs=[],aguaColon=[];
  for(let j=0;j<7;j++){
    const u=.09+j*.117,p=col.getPointAt(u),v=col.getTangentAt(u),a=V().crossVectors(v,V(0,0,1)).normalize();
    aguaColon.push(fluxo(gross,'Reabsorção de água no cólon',[p,p.clone().addScaledVector(a,-10).add(V(0,0,8)),p.clone().addScaledVector(a,-24).add(V(0,0,11))],0x7af6ff,2.31,3,8,true));
  }
  for(let k=0;k<5;k++){
    const p=jejuno.path.getPointAt(.08+k*.19);
    abs.push(fluxo(gross,'Nutrientes absorvidos',[p,p.clone().add(V(5,6,7)),p.clone().add(V(9,12,16))],0xadead5,1.58,5,6));
  }
  const saida=corrente(tudo,'Bile liberada no duodeno',[[-43,42,5],[-41,26,5],[-33,21,4],[-16,18,5],[8,21,3]],2.58,verde,.68,{vel:3.3});
  const tags=[lado('Fígado',-75,137,32),lado('Vesícula biliar',-60,83,17),dir('Estômago',53,99,13),dir('Pâncreas',18,57,4),lado('Duodeno',-42,33,4)];
  const intest=[lado('Cólon ascendente',-104,-18,6),dir('Jejuno',54,-6,4),lado('Íleo',-37,-86,6),dir('Cólon descendente',102,-62,6),lado('Ceco',-95,-94,5),dir('Reto',0,-144,4)];
  const bil=[lado('Fígado',-74,145,26),dir('Ducto hepático comum',-34,110,23),lado('Vesícula biliar',-61,81,14),lado('Ducto cístico',-45,101,18),dir('Colédoco',-32,79,22),dir('Ducto pancreático',9,59,3),lado('Duodeno',-42,33,1)];
  const detalhe=biliar?emulsao(micro):vilosidades(micro);
  const geral=frontal([0,14,0],385,430);
  const sup=frontal([-14,92,10],183,338);
  const inf=frontal([0,-48,0],251,426);
  function atualizar(t,m){
    const bile=janela(t,biliar?.34:.175,biliar?.50:.232,biliar?.90:.376,biliar?.99:.43);
    const libera=biliar?janela(t,.36,.48,.76,.91):bile;
    const cheia=biliar?curvas.bile[1](t):1-.45*s(t,.19,.31);
    ves.scale.set(cheia,.58+.42*cheia,cheia);
    ves.position.set(-53-6*cheia,104-10*ves.scale.y,28);
    leg.scale.setScalar(.50+.7*libera);
    const armazenando=biliar?1-s(t,.32,.37):1-s(t,.115,.163);
    const volta=armazenando>.001,k=volta?armazenando:libera;
    a(t,0,biliar?s(t,-.045,.135):1);b(t,0,biliar?s(t,-.041,.105):1);
    c(t,volta&&biliar?1-s(t,.122,.209):0,1,k,volta);sentido(t,0,1,k*(biliar?s(t,.159,.198):1),volta);
    d(t,0,biliar?s(t,.409,.504):s(t,.192,.236),bile);
    suco(t,0,biliar?s(t,.39,.513):s(t,.186,.235),bile);
    saida(t,0,biliar?s(t,.49,.613):s(t,.228,.282),bile);
    halo(fundo,libera);halo(leg,1-libera);
    bileV.material.uniforms.fase.value=t*35;
    bileV.material.uniforms.tom.value.set(0xc2eb52).lerp(new T.Color(0x78a11b),s(t,.13,.32));
    const q=biliar?fase(t,.333,.76):fase(t,.19,.35);
    const est=biliar?fase(t,.16,.333):fase(t,0,.19);
    macerar(t,est,q);
    bolo.visible=est<.88;bolo.position.copy(estomago.getPointAt(est));
    const tam=1-s(est,.38,.88);
    bolo.scale.set(7*tam,9*tam,6*tam);bolo.rotation.z=2.8*est;
    halo(piloro,1-janela(est,.75,.91,1.1,1.35)+s(q,.12,.43));
    piloro.scale.setScalar(.45+.64*janela(est,.73,.96,1.05,1.35)-.49*s(q,.21,.48));
    quimo(q,s(est,.935,1)*(1-s(q,.966,1)));duo.onda(est<1?-.24:q>=1?2:q-.016,.053,.49,.18);
    gross.visible=!biliar;
    if(!biliar){
      const y=fase(t,.35,.744),z=fase(t,.744,1);
      // a contração vem logo atrás do conteúdo e o empurra
      jejuno.onda(t<.333?-.20:y>=1?2:y-.0265,.013,.55,.17);intestino.onda(t<.731?-.2:z>=1?2:z-.017,.021,.40,.12);
      aguaColon.forEach((f,i)=>f(t,0,1,janela(z,.117*i,.117*i+.078,.117*i+.16,.117*i+.235)));
      comida(y,s(t,.336,.355)*(1-s(t,.728,.75)));
      fezes(z,s(t,.737,.76)*(.66+.45*z));
      abs.forEach((fn,k)=>fn(t,0,1,janela(y,k*.19,k*.19+.07,k*.19+.15,k*.19+.25)));
    }
    if(m===2)detalhe.mover(t);
  }
  return aula([[tudo,biliar?sup:geral,biliar?bil:t=>t<.34?tags:intest],[tudo,biliar?frontal([-27,78,12],156,239):inf,biliar?bil.slice(1):intest],[micro,detalhe.cam,detalhe.tags]],atualizar,m=>m===2?detalhe.nota:biliar?'Verde · bile    /    Creme · suco pancreático':'Dourado · quimo    /    Verde · bile    /    Marrom · resíduos');
}

function emulsao(g){
  canal(g,'Luz do duodeno',[[-52,0,0],[0,1,0],[52,0,0]],[24,24,24],[20,20,20],0xcc7a66,0x9e5050,.5);
  const gordura=bola(g,'Gota de gordura',[-24,0,3],13,0xf6b842);
  const gotas=[],sais=[];
  const lipidios=molhar(gordura,0xffb13a,.88,.69);
  for(let i=0;i<18;i++){
    const p=V(-10+11*(i%6),10-10*Math.floor(i/6)+Math.cos(i*8),4+Math.sin(i*6));
    const gr=grupo(g);
    molhar(bola(gr,'Gotícula de gordura',[0,0,0],3.44,0xf9bd52),0xffbf48,.87,.75);
    for(let k=0;k<10;k++)bola(gr,'Sais biliares',[3.76*Math.cos(k*tau/10),3.76*Math.sin(k*tau/10),0],.74,salvia);
    gotas.push([gr,p]);sais.push(bola(g,'Sal biliar',[0,0,1],1.4,salvia));
  }
  const lip=fluxo(g,'Lipase pancreática',[[50,16,5],[39,7,5],[17,2,6],[8,-8,4]],0xa9e5ff,1.46,9,3);
  const mover=t=>{
    const k=s(t,.54,.79);lipidios(t);gordura.scale.set(13*(1-k)*(1+.084*Math.sin(45*t)),13*(1-k)*(1-.084*Math.sin(45*t)),13*(1-k));gordura.visible=k<.999;
    gotas.forEach(([a,p],i)=>{a.visible=k>.002;a.position.copy(gordura.position).lerp(p,k);a.position.x+=1.81*k*Math.cos(t*24+i*18);a.position.y+=1.72*k*Math.sin(t*33+i*6.88);a.rotation.z=i+t*8;a.scale.setScalar(k*(1-.45*s(t,.78,1)))});
    sais.forEach((a,i)=>{a.visible=t>.39&&t<.71;a.position.set(-24+14*Math.cos(tau*i/18),14*Math.sin(tau*i/18)+42*(1-s(t,.4,.57)),5)});
    lip(t,0,1,s(t,.62,.78));
  };
  return {mover,cam:frontal([0,0,4],86,186),tags:t=>[lado('Duodeno',-41,-15,2),dir('Sais biliares',t>.73?25:-24,13,4),t>.71?lado('Gotículas',-10,1,5):lado('Gordura',-24,0,5),...(t>.66?[dir('Lipase',37,6,6)]:[])],nota:'Ampliação · A bile dispersa a gordura. A lipase digere os lipídios.'};
}
function vilosidades(g){
  const absorve=[],globulos=[];
  for(let i=-2;i<=2;i++){
    const x=17*i,y=17+6*Math.cos(3*i);
    organo(g,'Vilosidade intestinal',[[x,y+7,0,.1,.1],[x,y+4,0,5.8,4.9],[x,y-2,0,6.7,5.8],[x,-12,0,7,6],[x,-19,0,8.5,6.5]],0xef9b7e,.49);
    const cap=[[x-5,-21,2],[x-4,y-1,2],[x,y+3,2],[x+4,y-1,2],[x+5,-21,2]];
    tubo(g,'Capilares sanguíneos',cap,1.35,0xaf4852,.45);
    globulos.push(hemacias(g,cap,1.01,9,1.73,0xff7269));
    tubo(g,'Vaso quilífero',[[x,y-2,1],[x,0,1],[x,-23,1]],1.6,0x9dc674);
    for(let j=-3;j<=3;j++)tubo(g,'Borda em escova',[[x+1.5*j,y+7-.25*j*j,1],[x+1.7*j,y+9-.25*j*j,1]],.52,0xffca97);
    absorve.push(fluxo(g,'Açúcares simples e aminoácidos',[[x+3,38,4],[x+4,y+5,3],[x+4,y-1,3],[x+5,-23,3]],ouro,.94,6,4));
    absorve.push(fluxo(g,'Transporte de lipídios',[[x-1,38,4],[x-2,y+4,3],[x,y-2,3],[x,-21,3]],0xdaf3ac,1.1,6,3.3));
  }
  tubo(g,'Veia da submucosa',[[-44,-22,2],[0,-23,2],[44,-22,2]],2,0x586c96);
  tubo(g,'Vaso linfático',[[-44,-27,1],[0,-27,1],[44,-27,1]],1.9,0x90c66f);
  return {cam:frontal([0,6,1],88,155),tags:[lado('Vilosidade',-17,5,2),dir('Capilares',21,1,2),dir('Borda em escova',4,31,2),lado('Vaso quilífero',-17,-11,2),dir('Vaso linfático',32,-27,1)],mover:t=>{globulos.forEach(f=>f(t));absorve.forEach(fn=>fn(t,0,1,janela(t,.283,.41,.722,.83)))},nota:'Dourado · absorção para o sangue    /    Verde · transporte pela linfa'};
}
