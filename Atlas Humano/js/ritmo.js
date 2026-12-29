import {curvas,visual,corrente,molhar,liquido,hemacias,hemacia as globulo,halo,cores} from './fluidos.js';
import {T,V,s,pi,tau,mix,sat,curva,grupo,malha,mat,bola,tubo,lote,anel,peleParam,camera,frontal,pin,lado,dir,fluxo,aula,janela,fase,gauss,organo,ventre,lamina,bloco} from './fluxos.js';
import {aparecer,ponte} from './formas.js';
import {anatomia} from './camadas.js';
import {prepararCorpo,vidro} from './corpos.js';
import {materialVidro} from './figura.js';

const azul=0x5687c6,tinto=0xd34e58,salmao=0xf28f80,gelo=0x99ecff,ouro=0xffdc83;
function vaso(g,n,p,r,c){
  const a=tubo(g,n,p,r,c,.32,65,18);
  a.material.side=T.DoubleSide;return a;
}
function coracao(g){
  const org=grupo(g),entradas=[],saidas=[],enchimento=[],cavidades=[],folhas=[];
  const via=(conjunto,n,p,r,c,fluido)=>{
    vaso(org,n,p,r,c);
    const sangue=corrente(org,n,p,r*.81,c,.70,{vel:1.98,borda:.013,faixas:5,luz:.39});
    const f=fluxo(org,n,p,fluido,r*.57,Math.max(3,Math.round(curva(p).getLength()/15)),2.45,true);
    conjunto.push((t,a,b,v)=>{
      sangue(t,0,1,.89+.11*v);
      f(t,a,b,v);
    });
  };
  via(entradas,'Veia cava superior',[[-40,70,1],[-40,48,2],[-36,25,2]],5.6,azul,gelo);
  via(entradas,'Veia cava inferior',[[-51,-41,-5],[-49,-3,-4],[-43,10,0],[-32,17,2]],5.2,azul,gelo);
  for(const d of [-1,1]){
    via(entradas,'Veia pulmonar',[[d*66,37,-13],[d*47,36,-13],[30,28,-8],[26,20,0]],3.8,tinto,ouro);
    via(saidas,'Artéria pulmonar',[[-6,43,11],[0,49,2],[d*36,51,-6],[d*66,51,-11]],4.35,azul,gelo);
  }
  via(saidas,'Tronco pulmonar',[[-19,-26,4],[-8,-4,8],[-8,9,9],[-6,43,11]],5.2,azul,gelo);
  via(saidas,'Aorta',[[24,-28,2],[9,-6,2],[9,0,3],[9,41,-7],[10,62,-8],[23,70,-12],[40,59,-16],[46,24,-17],[48,-56,-17]],5.6,tinto,ouro);
  for(let k=0;k<3;k++){
    const x=14+k*8;
    tubo(org,'Ramo da aorta',[[x,67,-11],[x+1,74,-12],[x+3,82,-11]],2.55,tinto,.75);
  }
  // parede do coração: envolve os dois ventrículos e aperta com eles
  const parede=grupo(org),contorno=curva([[0,13,0],[1,6,0],[2,-14,0],[4,-40,0],[8,-62,0],[12,-79,0],[13,-83,0]]),meia=curva([40,48,48.5,43,29,12,.4].map(r=>[r,0,0]));
  const miocardio=peleParam(parede,'Miocárdio',46,56,(u,v)=>{
    const p=contorno.getPoint(u),r=meia.getPoint(u).x,a=tau*v;
    return [p.x+r*Math.cos(a),p.y,r*.56*Math.sin(a)+1.6*Math.cos(3*a)*Math.sin(pi*u)];
  },materialVidro(0xff8670,.7,0),1,true);
  miocardio.renderOrder=6;miocardio.userData.ignorar=true;
  const septo=bola(org,'Septo interventricular',[1,-29,2],[3,33,15],0xd7796c);septo.rotation.z=.1;
  for(const d of [-1,1]){
    const e=d>0,cor=e?tinto:azul,luz=e?ouro:gelo;
    const at=bola(org,e?'Átrio esquerdo':'Átrio direito',[26*d,21,0],[19,17,16],cor,.33);
    const sangueAtrio=bola(org,'Sangue no átrio',at.position,1,cor);
    const encher=molhar(sangueAtrio,e?cores.arterial:cores.venoso,.57,.37);
    const vent=grupo(org);vent.position.set(21*d,-1,0);
    const cam=peleParam(vent,e?'Ventrículo esquerdo':'Ventrículo direito',41,44,(u,v)=>{
      const f=.025+.975*Math.pow(Math.sin(pi*(.29+.71*u)),.66),a=tau*v;
      return [(e?-9:9)*u+f*(e?21:18)*Math.cos(a),5-(e?72:62)*u,f*19*Math.sin(a)];
    },cor,.36,true);
    cam.material.side=T.FrontSide;
    const cont=malha(vent,'Sangue no ventrículo',cam.geometry,liquido(e?cores.arterial:cores.venoso,.69,.42));
    cont.material.side=T.FrontSide;cont.renderOrder=2;
    cavidades.push({at,vent,cont,cam,sangueAtrio,encher});
    enchimento.push(fluxo(org,'Enchimento ventricular',[[d*29,25,4],[d*26,5,4],[d*25,-13,4],[d*21,-37,3]],luz,3.05,7,2.8,true));
    for(const av of [true,false]){
      const x=d*(av?26:8.6),y=av?5:3,z=av?9:e?7:12,r=av?9.6:5.8;
      const nome=av?(e?'Valva mitral':'Valva tricúspide'):(e?'Valva aórtica':'Valva pulmonar');
      for(const l of [-1,1]){
        const folha=grupo(org);folha.position.set(x+l*r,y,z);
        bola(folha,nome,[-l*r*.50,0,0],[r*.55,1.5,5.4],0xffe4b2);
        folhas.push([folha,av,l]);
      }
    }
  }
  return t=>{
    const bo=janela(t,.20,.305,.34,.488);
    const s1=janela(t,.348,.559,.743,.844);
    const ejeta=s(t,.43,.747);
    const carga=curvas.cardiaco[1](t);
    const av=1-janela(t,.305,.354,.804,.853),sl=janela(t,.405,.456,.703,.747);
    for(const {at,vent,cont,cam,sangueAtrio,encher} of cavidades){
      at.scale.set(19-3.4*bo,17-4.1*bo,16-2.8*bo);at.position.y=21-4*bo;
      halo(at,bo,0xff614d,.58);halo(cam,s1,0xff614d,.59);
      sangueAtrio.scale.copy(at.scale).multiplyScalar(.88-.071*bo);
      sangueAtrio.position.copy(at.position);encher(t);
      const r=1-carga;
      vent.scale.set(1-.177*r,1-.193*r,1-.135*r);
      cont.scale.set(.92-.276*r,.945-.139*r,.88-.162*r);cont.material.uniforms.fase.value=t*25;
    }
    for(const [o,v,d] of folhas)o.rotation.z=d*(v?1:-1)*1.21*(v?av:sl);
    parede.scale.set(1-.12*(1-carga),1-.15*(1-carga),1-.10*(1-carga));miocardio.material.uniforms.forca.value=.7+.6*s1;
    entradas.forEach(fn=>fn(t,0,1,.96-.48*bo));
    enchimento.forEach(fn=>fn(t+.14*s(t,.2,.34),0,1,av));
    saidas.forEach(fn=>fn(ejeta*.78,0,1,sl));
  };
}

export async function cardiaco(g,fem){
  const corte=grupo(g),torax=grupo(g),batida=coracao(corte);
  await prepararCorpo();vidro(torax,fem,[960,1110,1560,1680],.5);
  const org=await anatomia(torax,'orgaos',fem,['coracao','pulmao_esquerdo','pulmao_direito','traqueia']);
  const grade=grupo(torax);
  await anatomia(grade,'esqueleto',fem,['costelas','esterno','cartilagens']);aparecer(grade,.12);
  for(const [n,o] of Object.entries(org)){
    o.material=n==='coracao'?mat(0xc45253,1,2):mat(0xdc9287,.28,2);
  }
  const tags=[lado('Veia cava',-40,54),dir('Aorta',22,69),lado('Átrio direito',-35,22),dir('Átrio esquerdo',29,21),lado('Ventrículo direito',-24,-25),dir('Ventrículo esquerdo',25,-29),dir('Artéria pulmonar',54,51)];
  const val=[lado('Pulmonar',-8,3,12),dir('Aórtica',9,3,7),lado('Tricúspide',-27,4,9),dir('Mitral',27,5,9)];
  return aula([[corte,frontal([0,7,0],174,270),tags],[corte,frontal([0,1,0],86,186,[.04,.28,1]),val],[torax,frontal([0,1264,42],380,524),[lado('Pulmão direito',-77,1296,83),dir('Coração',26,1259,84),dir('Pulmão esquerdo',89,1320,52),lado('Costelas',-103,1195,57)]]],(t,m)=>{
    if(m!==2)return batida(t);
    const v=.062*(1-s(t,0,.348))+.137*s(t,.43,.747)-.075*s(t,.844,1);
    halo(org.coracao,janela(t,.349,.546,.734,.85),0xfe664b,.46);
    org.coracao.scale.set(1-v,1-.56*v,1-v);org.coracao.position.set(11*v,1268*.56*v,61*v);
  },m=>m===2?'Batimento em câmera lenta · vista anterior':m===1?'As diferenças de pressão abrem e fecham as valvas.':'Azul · sangue menos oxigenado    /    Vermelho · mais oxigenado');
}

export function circuito(g){
  const centro=grupo(g),bombas=[];
  for(const d of [-1,1]){
    const nome=d>0?'Pulmão esquerdo':'Pulmão direito';
    organo(centro,nome,[[d*17,103,-8,.3,.3],[d*19,99,-8,8,7],[d*24,87,-8,14.5,11],[d*30,72,-8,20,13],[d*34,57,-8,21,12.5],[d*35,49,-8,18,9],[d*35,46,-8,.3,.3]],0xd88b83,.40);
    lote(centro,'Alvéolos pulmonares',Array.from({length:46},(_,i)=>{const a=i*2.4,r=Math.sqrt(i/46);return [[d*(30+15*r*Math.cos(a)),70+19*r*Math.sin(a),-9+5*Math.sin(i*1.7)],3.1+1.2*Math.sin(i*5.1),i%2?0xe7a096:0xd98279]}),0xffffff,.42,10);
    tubo(centro,'Brônquio',[[0,105,-4],[0,91,-4],[d*24,76,-5]],3.4,0x8ab6ab);
    for(let j=0;j<3;j++)tubo(centro,'Ramo brônquico',[[d*19,79,-5],[d*(25+j*8),75,-5],[d*(28+j*9),67+j*4,-5]],1.7,0x71afa0);
    for(const y of [-1,1]){
      const q=bola(centro,y>0?d<0?'Átrio direito':'Átrio esquerdo':d<0?'Ventrículo direito':'Ventrículo esquerdo',[d*16,y*14,-3],[14,y>0?12:15,11],d<0?azul:tinto,.72);
      q.rotation.z=d*y*-.22;bombas.push([q,y]);
    }
  }
  // contorno do coração em volta das quatro câmaras
  const eixo=curva([[0,33,-3],[0,20,-3],[1,0,-3],[4,-20,-3],[8,-36,-3],[9,-40,-3]]),raio=curva([12,35,37,28,9,.4].map(r=>[r,0,0]));
  const parede=peleParam(centro,'Contorno do coração',40,52,(u,v)=>{const p=eixo.getPoint(u),r=raio.getPoint(u).x;return [p.x+r*Math.cos(tau*v),p.y,p.z+r*.5*Math.sin(tau*v)]},materialVidro(0xff8670,.6,0),1,true);
  parede.renderOrder=6;parede.userData.ignorar=true;
  ventre(centro,'Fibras musculares',[0,-75,-10],46,21,13);
  const pontos=[[-16,15,5],[-16,-13,5],[-33,-19,6],[-47,-2,6],[-48,46,6],[-40,65,6],[-30,70,6],[-23,63,6],[-12,65,6],[0,73,7],[13,62,6],[25,70,6],[38,64,6],[47,53,6],[43,27,6],[16,14,5],[16,-14,5],[41,-31,6],[66,-15,6],[70,-48,6],[50,-73,6],[33,-69,6],[22,-74,6],[10,-68,6],[-4,-72,6],[-19,-68,6],[-32,-75,6],[-49,-70,6],[-66,-46,6],[-68,1,6],[-56,17,6],[-16,15,5]];
  const a=curva(pontos),segmentos=[];
  const cor=u=>s(u,5,12)*(1-s(u,20,27));
  const tom=u=>new T.Color(azul).lerp(new T.Color(tinto),cor(u));
  for(let i=0;i<31;i++){
    const p=Array.from({length:7},(_,j)=>a.getPoint((i+j/6)/31));
    vaso(centro,'Circuito do sangue',p,(i>=5&&i<12||i>=20&&i<27)?2.5:4.3,tom(i+.5));
    if([0,3,7,11,14,15,18,21,25,28,30].includes(i))segmentos.push(fluxo(centro,'Sentido do sangue',p,0xfff7d3,1.74,2,6,true));
  }
  const hemacia=globulo(centro,'Hemácia em destaque',5.42,tinto);
  const outras=hemacias(centro,a,2.13,38,.77,u=>tom(31*a.getUtoTmapping(u)),.95);
  const plasma=corrente(centro,'Plasma',a,u=>{
    const i=31*a.getUtoTmapping(u);
    return i>=5&&i<12||i>=20&&i<27?1.9:3.26;
  },0xf2b752,.20,{luz:.18,div:384,faixas:20,vel:.77});
  const aro=anel(centro,'Trajeto em destaque',[0,0,0],[0,0,1],7.2,.85,0xffdc83);
  const gases=[];
  for(const y of [1,-1])for(let i=0;i<4;i++){
    const x=-36+i*22;
    for(const k of [-1,1]){
      const Y=y===1?68:-71;
      const ar=[[x+k*5,Y,9],[x+k*5,Y+9*y,10],[x+k*5,Y+17*y,12]];
      gases.push([fluxo(centro,k>0?'Oxigênio':'Dióxido de carbono',ar,k>0?0x68eced:ouro,1.44,3,7,true),y,k]);
    }
  }
  const tags=[lado('Artéria pulmonar',-48,41),dir('Veia pulmonar',44,39),lado('Coração direito',-17,0),dir('Coração esquerdo',16,0),lado('Veias cavas',-68,-32),dir('Aorta',66,-32),lado('Pulmões',-21,86),dir('Tecidos',32,-76)];
  return aula([[null,frontal([0,4,0],225,307),tags],[null,frontal([0,55,0],122,234),[lado('Capilares',-21,64),dir('Veia pulmonar',45,39),lado('Artéria pulmonar',-46,43)]],[null,frontal([0,-55,0],119,245),[lado('Retorno venoso',-65,-38),dir('Sangue arterial',69,-38),dir('Capilares',23,-74),lado('Músculo',-32,-85)]]],t=>{
    const u=t*31,p=a.getPoint(t);p.z+=6;
    outras(t);plasma(t);
    for(const [q,y] of bombas){
      const batida=janela(t*4%1,y>0?.016:.21,y>0?.165:.486,y>0?.241:.699,y>0?.44:.944);
      q.scale.set(14-1.98*batida,(y>0?12:15)-3*batida,11-batida);halo(q,batida,0xff8656,.26);
    }
    hemacia.rotation.x=.48*Math.sin(t*42);hemacia.position.copy(p);aro.position.copy(p);hemacia.material.color.copy(tom(u));
    aro.scale.setScalar(1+.07*Math.sin(t*65));
    segmentos.forEach(f=>f(t));
    for(const [f,y,k] of gases)f(t,0,1,y>0?janela(t,.14,.174,.388,.444):janela(t,.625,.67,.865,.91),k*y>0);
  },'Acompanhe a hemácia no círculo dourado · ciano O₂ · dourado CO₂');
}

export async function cilios(g,fem){
  const micro=grupo(g),vias=grupo(g);
  await prepararCorpo();vidro(vias,fem,[1040,1190,9998,9999],.6);
  const anat=await anatomia(vias,'orgaos',fem,['faringe','cavidade_nasal','traqueia','laringe','pulmao_direito','pulmao_esquerdo']);
  for(const [k,o] of Object.entries(anat))o.material=mat(k.startsWith('pulm')?0xda8173:0x6fbab2,k.startsWith('pulm')?.20:.42,2);
  const cel=grupo(micro),pincel=[],po=[];
  bola(cel,'Membrana basal',[0,-23,-3],[80,2,13],0xc06f62);
  for(let i=-7;i<=7;i++){
    const x=i*10,calice=i===-3||i===4;
    const c=calice?0x9fe2c4:i%2?0xed9b80:0xcc796d;
    peleParam(cel,calice?'Célula caliciforme':'Célula ciliada',13,16,(u,v)=>{
      const r=calice?2.7+2.5*s(u,.14,.69):4.9;
      return [x+r*Math.cos(tau*v),-23+29*u,7.5*Math.sin(tau*v)];
    },c,.87,true);
    bola(cel,'Núcleo',[x,-14+3*Math.sin(i*5),4.9],[2.7,4.5,2.1],0x844b6c);
    if(calice){
      for(let j=0;j<8;j++)bola(cel,'Grânulos de mucina',[x-2+4*(j%2),-4+j*1.2,6.7],1.4,0xc2f1cb);
    }else for(let k=0;k<5;k++){
      const p=grupo(cel);p.position.set(x-4+2*k,6,3+k%2);
      const a=grupo(p);a.position.y=4.4;
      tubo(p,'Cílio',[[0,0,0],[0,4.5,0]],.46,0xffdea3,1,3,6);
      tubo(a,'Cílio',[[0,0,0],[0,4,0]],.41,0xffe2b4,1,3,6);pincel.push([p,a,x+k*2]);
    }
  }
  for(const x of [-30,40])for(const d of [-1,1]){
    const a=grupo(cel);a.position.set(x+d,6,4);
    tubo(a,'Secreção de mucina',[[0,-3,0],[0,5,0],[d*6,10,0]],1.05,0x93e8cb,.75);
  }
  const camada=peleParam(cel,'Camada de muco',110,20,(u,v)=>[u,v,0],liquido(0x3ddbcc,.48,.36),1,true);
  camada.renderOrder=2;
  for(let i=0;i<18;i++){
    const x=-67+41*((i*7.181)%1),p=malha(cel,'Partícula de poeira',new T.IcosahedronGeometry(1.4+.79*Math.sin(i),0),i%2?ouro:0xfc9961);
    po.push([p,x,i]);
  }
  const conduzir=fluxo(cel,'Sentido da remoção',[[-64,26,1],[0,26,2],[69,26,2]],0x91f5e8,1.88,7,2.3,true);
  const ondas=[];
  for(const d of [-1,1])ondas.push(fluxo(vias,'Muco rumo à faringe',[[d*52,1268,26],[d*48,1310,20],[0,1340,22],[0,1426,43],[0,1461,75],[0,1486,58]],0xfad27e,6,13,1.7,true));
  const marcas=[lado('Muco',-52,17,4),dir('Cílios',19,10,4),lado('Célula caliciforme',-30,-3,7),dir('Epitélio ciliado',29,-9,6),lado('Membrana basal',-41,-23,5)];
  return aula([[micro,frontal([0,5,0],99,263,[.035,.13,1]),marcas],[micro,frontal([-17,7,4],67,120,[.41,.1,1]),marcas.slice(0,4)],[vias,frontal([0,1391,37],378,425,[.6,.07,1]),[dir('Faringe',0,1491,55),lado('Traqueia',0,1382,23),dir('Brônquio',47,1308,22),lado('Pulmão',-72,1256,46)]]],t=>{
    const u=s(t,.21,.92);
    for(const [p,q,x] of pincel){
      const a=2*pi*(t*12-x*.014);
      p.rotation.z=-.70*Math.sin(a);q.rotation.z=-.53*Math.sin(a-.84)-.14;
    }
    camada.material.uniforms.fase.value=t*24;
    camada.userData.refaz((u,v)=>{
      const x=-75+150*u,z=tau*v;
      const onda=Math.sin(tau*(12*t-.014*x)),altura=3.34+1.45*s(t,.02,.29);
      return [x,16+.89*onda+1.12*Math.cos(x*.14-t*28)+altura*Math.cos(z),2+11*Math.sin(z)];
    });
    for(const [p,x,i] of po){
      const entra=s(t,.007+i*.004,.174+i*.004);
      const percorre=s(t,.24+i*.005,.913+i*.003);
      p.position.set(x+145*percorre,17.8+(36+i%3*3)*(1-entra)+Math.cos(i+t*12),6+Math.sin(i)*3);
      p.rotation.set(t*6,i+t*11,0);p.visible=p.position.x<74;
    }
    conduzir(t,0,1,janela(t,.24,.31,.90,1));ondas.forEach(f=>f(t,0,u,.92));
  },m=>m===2?'As setas sobem em direção à faringe.':'O muco retém partículas. O movimento dos cílios o leva à faringe.');
}

export function reflexo(g){
  const base=grupo(g);
  // corte da medula: fissura anterior funda, sulco posterior raso e o H da substância cinzenta
  const graus=pi/180,polar=(a,c,l)=>{let q=Math.atan2(Math.sin(a-c*graus),Math.cos(a-c*graus))/graus;return gauss(q/l)};
  const branca=lamina(base,'Substância branca da medula',Array.from({length:120},(_,i)=>{const a=tau*i/120,r=35*(1-.40*polar(a,-90,4.5)-.10*polar(a,90,4));return [r*Math.cos(a),r*1.02*Math.sin(a)]}),9,0xf0c79c,1,2.2);
  branca.position.set(39,5,-5);
  const meioH=[[0,3.2],[5,3.6],[8,7],[10.5,15],[13,23],[16,26.5],[18.6,25.5],[17.8,17],[14.6,8],[13.6,2],[17.5,-4],[20,-11],[18.4,-18],[13,-20.5],[8,-17.5],[6.4,-10],[4.2,-4.5],[0,-3.4]];
  const contornoH=new T.CatmullRomCurve3([...meioH.slice(1,-1).map(([x,y])=>V(x,y,0)),V(0,-3.6,0),...meioH.slice(1,-1).reverse().map(([x,y])=>V(-x,y,0)),V(0,3.2,0)],true).getPoints(180).slice(0,-1).map(p=>[p.x,p.y]);
  lamina(base,'Substância cinzenta',contornoH,3.4,0xb8686a,1,1.2).position.set(39,5,2.4);
  bola(base,'Canal central',[39,5,6],[1.7,1.7,.9],0xffe2ba);
  const celula=(n,v,c)=>{
    const a=bola(base,n,v,[3.2,2.7,2.1],c);
    for(let k=0;k<6;k++){
      const ang=k*tau/6;
      const q=r=>[v[0]+r*Math.cos(ang),v[1]+r*Math.sin(ang),v[2]];
      tubo(base,'Dendrito',[q(1),q(3.4),q(5.5)],.46,c);
    }
    return a;
  };
  const meca=grupo(base);
  bloco(meca,'Epiderme',[-65,42.6,0],[46,3.6,15],0xf3b98a,1,1.4);bloco(meca,'Derme',[-65,36.6,0],[46,8,15],0xd27f69,1,1.6);bloco(meca,'Hipoderme',[-65,30.4,0],[46,4.2,15],0xe5b25f,1,1.6);
  const calor=grupo(base);
  for(const x of [-72,-65,-58])tubo(calor,'Estímulo térmico',[[x,47,1],[x-1.8,51,1],[x+1,55,1],[x,59,1]],1.1,0xff9a51);
  const ganglio=bola(base,'Gânglio da raiz dorsal',[-7,29,6],[7,4,4],0x61d4c5);
  const trilhas=[];
  const ligar=(n,p,c,t0,t1)=>{
    const via=curva(p);
    tubo(base,n,via,1.28,c,.94);
    const pulso=bola(base,'Potencial de ação',p[0],2.6,0xfff1b3);
    const rastro=corrente(base,'Despolarização',via,1.79,0xffdb77,.78,{luz:.66,borda:.037,liquido:false});
    const f=fluxo(base,'Sentido da condução',via,0xfff7c5,1.3,6,1.4,true);
    trilhas.push(t=>{
      const q=fase(t,t0,t1);pulso.visible=t>=t0&&t<t1;pulso.position.copy(via.getPointAt(q)).z+=1.7;
      rastro(t,q-.19,q,1-s(t,t1,t1+.06));
      f(t,0,q,janela(t,t0,t0+.026,t1,t1+.078));
    });
  };
  ligar('Neurônio sensitivo',[[-65,38,9.5],[-65,24,10],[-43,21,9],[-7,29,10],[6,26,10],[22,19,10]],0x58d9c8,.09,.335);
  for(let k=-2;k<=2;k++)tubo(meca,'Terminação nervosa livre',[[-65,31,9],[-65+2*k,36,9],[-65+4.6*k,42,8.4]],.66,0x45958e);
  ligar('Interneurônio excitatório',[[22,19,10],[27,11,12],[31,3,12],[24,-9,10]],ouro,.325,.525);
  ligar('Interneurônio inibitório',[[22,19,10],[35,16,12],[42,7,12],[32,-15,11]],0xbb94f7,.325,.525);
  ligar('Via ascendente',[[22,19,10],[31,29,9],[36,41,8],[37,59,8]],0x86bffc,.36,.86);
  ligar('Neurônio motor do flexor',[[24,-9,10],[9,-14,11],[-11,-16,10],[-26,-20,8],[-43,-25,7]],0xff9169,.51,.737);
  tubo(base,'Via motora do extensor',[[32,-15,11],[13,-24,10],[-9,-26,10],[-23,-40,9],[-43,-47,9]],1.1,0x967896);
  const c1=celula('Interneurônio excitatório',[27,11,12],ouro),c2=celula('Interneurônio inibitório',[42,7,12],0xbb94f7);
  celula('Neurônio motor',[24,-9,11],0xff936e);celula('Neurônio motor',[32,-15,11],0xb393b4);
  const fibras=[];
  for(let k=0;k<2;k++){
    fibras.push(ventre(base,k?'Músculo extensor':'Músculo flexor',[-57,-25-k*22,7],23,7.6,9,k?[0x96504f,0xa75f5b,0x8a4648]:undefined));
  }
  const tags=[lado('Receptor na pele',-66,38,8),lado('Via sensitiva',-41,21,8),dir('Gânglio dorsal',-7,29,8),dir('Medula espinhal',61,14,9),dir('Via ao encéfalo',37,50,8),lado('Flexor',-60,-25,9),lado('Extensor',-53,-47,9),dir('Via motora',-7,-16,10)];
  const syn=[lado('Raiz dorsal',5,26,10),lado('Excitação',27,11,11),dir('Inibição',42,7,11),dir('Substância branca',62,13,4),lado('Raiz ventral',11,-15,10),dir('Neurônio motor',32,-15,11)];
  return aula([[null,frontal([-6,3,2],130,282),tags],[null,frontal([38,5,8],94,160),syn]],t=>{
    trilhas.forEach(f=>f(t));
    const k=curvas.reflexo[1](t);
    calor.visible=t<.82;calor.position.y=6*(1-s(t,0,.12));
    meca.position.y=-3.1*k;
    for(const o of fibras[0].children)if(!o.userData.tendao)halo(o,k);
    fibras[0].scale.set(1-.30*k,1+.39*k,1);fibras[1].scale.set(1+.2*k,1-.17*k,1);
    c1.material.emissive.setScalar(.38*janela(t,.33,.4,.51,.56));c2.material.emissive.copy(c1.material.emissive);
    ganglio.material.emissive.setScalar(.17*janela(t,.18,.26,.28,.34));
  },'Verde · via sensitiva    /    Coral · via motora    /    Lilás · inibição');
}
