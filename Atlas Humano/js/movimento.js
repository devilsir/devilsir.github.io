import {curvas,visual,halo,hemacias,corrente,molhar} from './fluidos.js';
import {T,V,s,pi,tau,mix,curva,grupo,mat,malha,bola,tubo,peleParam,anel,camera,frontal,pin,lado,dir,fluxo,aula,janela,gauss} from './fluxos.js';
import {anatomia} from './camadas.js';
import {aparecer,soltar} from './formas.js';
import {materialAnatomia} from './vida.js';
import {prepararCorpo,vidro} from './corpos.js';

export async function respirar(g,fem){
  const peito=grupo(g),grade=grupo(peito),resp=grupo(peito),micro=grupo(g);
  await prepararCorpo();vidro(peito,fem,[960,1120,1640,1720],.5);
  const p=await anatomia(resp,'orgaos',fem,['pulmao_direito','pulmao_esquerdo','traqueia','diafragma']);
  await anatomia(grade,'esqueleto',fem,['costelas','cartilagens','esterno','coluna']);
  aparecer(grade,.24);
  for(const [k,o] of Object.entries(p)){
    if(k.startsWith('pulmao'))o.material=mat(k.endsWith('direito')?0xd77675:0xe08a7d,.33,2);
    if(k==='diafragma')o.material=mat(0xc24f4b,1,2);
    if(k==='traqueia')o.material=mat(0x82bba9,.48,2);
  }
  const ar=[],vento=[];
  const chegada=fluxo(micro,'Ventilação do alvéolo',[[0,45,3],[0,27,3],[0,7,8]],0x8cf3ff,2.75,5,2.7,true);
  for(const d of [-1,1]){
    const caminho=[[0,1482,76],[0,1447,59],[0,1400,30],[0,1345,20],[d*23,1324,19],[d*48,1311,21],[d*56,1267,24],[d*57,1226,29]];
    const principal=curva(caminho);
    vento.push(corrente(peito,'Ar nos brônquios',principal,5.81,0x61e9fb,.22,{vel:1.8,luz:.15,faixas:7,liquido:false}));
    ar.push(fluxo(peito,'Fluxo de ar',principal,0xb4ffff,5.94,9,2,true));
    for(let i=0;i<3;i++){
      const path=[[d*45,1315,22],[d*(58+i*1),1298+i*17,29],[d*(82-i*12),1235+i*51,38]];
      tubo(peito,'Ramo brônquico',path,3.5,0x80b6ad,.45);
      ar.push(fluxo(peito,'Fluxo de ar',path,0x93ffff,4.35,4,2,true));
    }
  }
  const flechas=[];
  for(let i=-2;i<=2;i++){
    const a=malha(peito,'Movimento do diafragma',new T.ConeGeometry(6,16,12),0xffce7a);
    a.position.set(i*38,1140,79);flechas.push(a);
  }
  const d=grupo(micro),bolsas=[];
  tubo(micro,'Bronquíolo',[[-2,47,0],[0,28,0],[0,10,0]],6.8,0xe49d7c);
  for(let i=0;i<8;i++){
    const a=tau*i/8;
    bolsas.push(bola(d,'Alvéolo pulmonar',[17*Math.cos(a),14*Math.sin(a),-13],[10,11,10],i%2?0xdf8173:0xea9c91,.67));
  }
  const bol=bola(d,'Alvéolo em destaque',[0,0,6],[16.2,16,15.5],0x9cdee4,.59);
  const env=anel(d,'Parede alveolar',[0,0,6],[0,0,1],16.2,.85,0xeeb4a1);
  const pontos=Array.from({length:55},(_,i)=>{const a=-.54+4.23*i/54;return [-24*Math.cos(a),-25*Math.sin(a),9+Math.cos(a*4)]});
  const cap=curva(pontos);
  for(let i=0;i<18;i++){
    const pts=[0,.33,.66,1].map(v=>cap.getPoint((i+v)/18));
    const c=new T.Color(0x4779bb).lerp(new T.Color(0xda4b4c),s(i,4,14));
    tubo(d,'Capilar pulmonar',pts,3.45,c,.48,8,10);
  }
  const sangue=hemacias(d,cap,2.54,9,1.38,u=>new T.Color(0x9a374e).lerp(new T.Color(0xff5146),s(u,.25,.74)),1);
  const plasma=corrente(d,'Plasma no capilar',cap,2.86,0xfb906f,.22,{luz:.3,vel:1.38});
  const revestir=molhar(bol,0x65d9ea,.18,.39);
  const frestas=[];
  for(let i=0;i<5;i++){
    const k=-1+i*.5;
    const ramo=curva([[0,20,0],[k*6,13,-2],[k*18,7,-5]]);
    frestas.push(fluxo(micro,'Ar alveolar',ramo,0xa6f4ff,1.32,3,3,true));
  }
  const gas=[];
  for(let i=0;i<4;i++){
    const a=.38+i*.68,b=a+.242;
    const xy=(a,r)=>[-r*Math.cos(a),-r*Math.sin(a),10];
    gas.push(fluxo(d,'Oxigênio',[xy(a,9),xy(a,16),xy(a,24)],0x6dffff,1.28,2,4,true));
    gas.push(fluxo(d,'Dióxido de carbono',[xy(b,24),xy(b,16),xy(b,8)],0xffcd74,1.28,2,4,true));
  }
  const tags=[lado('Traqueia',0,1423,50),dir('Brônquios',31,1318,18),lado('Pulmão direito',-85,1266,82),dir('Pulmão esquerdo',88,1240,70),lado('Diafragma',-17,1155,70)];
  const tc=[lado('Bronquíolo',0,34,0),dir('Alvéolo pulmonar',3,0,8),lado('Sangue que chega',-24,6,9),dir('Sangue que sai',24,7,9),lado('Capilar',-5,-25,7)];
  return aula([[peito,frontal([0,1300,22],443,504),tags],[peito,camera([0,1301,24],[.76,.13,1],489,487),[...tags,dir('Costelas',112,1300,62)]],[micro,frontal([0,6,3],101,147),tc]],(t,m)=>{
    grade.visible=m===1;
    const r=curvas.respirar[1](t),saindo=t>.5;
    const arAtivo=saindo?janela(t,.51,.59,.89,.98):janela(t,-.04,.04,.334,.427);
    for(const o of [p.pulmao_direito,p.pulmao_esquerdo]){
      o.scale.set(1+.05*r,1+.088*r,1+.11*r);o.position.set(0,1400*(1-o.scale.y),-7*r);
    }
    p.diafragma.scale.y=1-.36*r;p.diafragma.position.y=1166*(1-p.diafragma.scale.y)-17*r;
    grade.scale.set(1+.05*r,1+.018*r,1+.07*r);grade.position.y=-1120*.018*r;
    halo(p.diafragma,r,0xff6531,.63);
    for(const o of [p.pulmao_direito,p.pulmao_esquerdo]){
      o.material.color.setHex(0xc16a6b).lerp(new T.Color(0xf2a69b),r);
      o.material.opacity=.395-.116*r;
    }
    for(const f of [...ar,chegada,...frestas])f(saindo?t-.5:t,0,1,arAtivo,saindo);
    for(const f of vento)f(t,0,1,.96*arAtivo,saindo);
    flechas.forEach(a=>{a.position.y=1130-r*17;a.rotation.z=saindo?0:pi;a.scale.setScalar(visual.setas?arAtivo:0)});
    d.scale.setScalar(.86+.198*r);sangue(t);plasma(t);revestir(t,.19+.074*r);
    bolsas.forEach((o,i)=>{const volume=s(r,i*.02,1);o.scale.set(9+volume,9+2*volume,8+2*volume)});
    gas.forEach(fn=>fn(t,0,1,.46+.54*janela(t,0,.36,.62,1)));
  },m=>m===2?'Ciano · O₂ para o sangue    /    Dourado · CO₂ para o alvéolo':'Ciano · direção do ar    /    Dourado · deslocamento do diafragma');
}

function extrairBraco(pai,obj){
  const geo=obj.geometry,src=geo.attributes.position,ix=geo.index.array,indices=[],mapa=new Map();
  const pos=[],nor=[],cor=[];
  let principal=null;
  if(obj.userData.id==='musculos_bracos'){
    const pai=new Int32Array(src.count).fill(-1);
    const raiz=v=>{
      if(pai[v]<0)pai[v]=v;
      while(pai[v]!==v){pai[v]=pai[pai[v]];v=pai[v]}
      return v;
    };
    let ancora=-1;
    for(let k=0;k<ix.length;k+=3){
      const v=ix[k],q=raiz(v);
      pai[raiz(ix[k+1])]=q;pai[raiz(ix[k+2])]=q;
      if(src.getX(v)>195&&src.getY(v)<1060)ancora=v;
    }
    if(ancora>=0){
      const base=raiz(ancora);
      principal=v=>raiz(v)===base;
    }
  }
  for(let k=0;k<ix.length;k+=3){
    const x=src.getX(ix[k]),y=src.getY(ix[k]);
    if(principal&&!principal(ix[k]))continue;
    if(x<92||y<644||y>1420||(y<984&&x<203)||(obj.userData.id==='tendoes'&&x<163))continue;
    for(let j=0;j<3;j++){
      const i=ix[k+j];
      if(!mapa.has(i)){
        mapa.set(i,pos.length/3);
        for(const [nome,d] of [['position',pos],['color',cor],['normal',nor]]){
          const a=geo.attributes[nome];d.push(a.getX(i),a.getY(i),a.getZ(i));
        }
      }
      indices.push(mapa.get(i));
    }
  }
  const ng=new T.BufferGeometry();
  for(const [k,arr] of [['position',pos],['color',cor],['normal',nor]])ng.setAttribute(k,new T.Float32BufferAttribute(arr,3));
  ng.setIndex(indices);
  const m=materialAnatomia(obj.material.userData.anatomia||'musculos');
  const o=malha(pai,obj.name,ng,m);o.frustumCulled=false;
  const a=ng.attributes.position,b=ng.attributes.normal,carne=obj.userData.id==='musculos_bracos';
  const pigmento=ng.attributes.color;
  const pesos=pos.map((v,i)=>i%3===1?s(v,1131,1081):0);
  return (angulo,f)=>{
    for(let i=0;i<pos.length;i+=3){
      const x=pos[i],y=pos[i+1],z=pos[i+2],t=angulo*pesos[i+1],C=Math.cos(t),S=Math.sin(t);
      const br=carne?gauss((y-1222)/79)*s(y,1117,1150)*s(y,1343,1307):0;
      const frente=s(z,20,56),tras=s(z,17,-11);
      const h=(f*frente+(1-f)*tras*.54)*br;
      if(carne){
        const k=visual.realce?h:0;
        pigmento.setXYZ(i/3,cor[i]+k*.44,cor[i+1]+k*.069,cor[i+2]+k*.016);
      }
      a.setXYZ(i/3,x+(x-201)*h*.2,1105+C*(y-1105)-S*(z-9),9+S*(y-1105)+C*(z-9)+(frente-tras)*h*14);
      b.setXYZ(i/3,nor[i],C*nor[i+1]-S*nor[i+2],S*nor[i+1]+C*nor[i+2]);
    }
    if(carne)pigmento.needsUpdate=true;
    a.needsUpdate=b.needsUpdate=true;
  };
}
export async function movimento(g,fem){
  const tmp=grupo(null),braco=grupo(g),ossos=grupo(braco),mus=grupo(braco),micro=grupo(g);
  const bones=await anatomia(tmp,'esqueleto',fem,['ossos_bracos','ossos_maos']);
  const muscles=await anatomia(tmp,'musculos',fem,['musculos_bracos','musculos_mp','tendoes']);
  const deform=[...Object.values(bones).map(o=>extrairBraco(ossos,o)),...Object.values(muscles).map(o=>extrairBraco(mus,o))];
  soltar(tmp);
  // ombro e tronco parados dão apoio ao braço que se move
  await prepararCorpo();vidro(braco,fem,[560,760,9998,9999],.55,[128,172]);
  const ombro=await anatomia(mus,'musculos',fem,['musculos_tronco']);
  for(const o of Object.values(ombro)){o.material=materialAnatomia('musculos',1,[140,170,1190,1290]);o.userData.ignorar=true}
  const cintura=await anatomia(ossos,'esqueleto',fem,['cintura_escapular']);
  for(const o of Object.values(cintura))o.material=materialAnatomia('esqueleto',1,[70,120]);
  const linha=grupo(micro);
  // fileiras de trás e da frente dão espessura ao sarcômero
  const fundos=[];
  for(const [z,o] of [[-17,.42],[-34,.20]]){
    const f=grupo(micro);f.position.set(0,z===-17?8.5:0,z);
    for(const y of [-25.5,-8.5,8.5])tubo(f,'Filamento espesso de miosina',[[-30,y,0],[30,y,0]],2.7,0xe27862,o);
    for(const d of [-1,1]){
      const g1=grupo(f);
      for(const y of [-34,-17,0,17])tubo(g1,'Filamento fino de actina',[[0,y,0],[-d*44,y,0]],1.5,0x64dace,o);
      tubo(g1,'Disco Z',[[0,-38,0],[0,24,0]],2,0xf9cc7d,o);fundos.push([g1,d]);
    }
    f.traverse(m=>{if(m.isMesh)m.userData.ignorar=true});
  }
  for(let y of [-17,17]){
    tubo(linha,'Filamento espesso de miosina',[[-30,y,0],[30,y,0]],2.7,0xe27862);
  }
  const disc=[];
  for(let d of [-1,1]){
    const z=grupo(linha);disc.push([z,d]);
    tubo(z,'Disco Z',[[0,-35,0],[0,35,0]],2.1,0xf9cc7d);
    for(let y of [-29,-5,5,29]){
      tubo(z,'Filamento fino de actina',[[0,y,0],[-d*44,y,0]],1.3,0x64dace);
      for(let k=0;k<21;k++)bola(z,'Actina',[-d*(k*2+2),y,0],1.64,0x83e5d7);
    }
  }
  const pontes=[];
  for(let d of [-1,1])for(let y of [-17,17])for(let k=1;k<=5;k++)for(let l of [-1,1]){
    const br=grupo(linha);br.position.set(5.1*k*d,y,0);
    tubo(br,'Cabeça de miosina',[[0,0,0],[0,l*6,0],[-d*2,l*9.6,0]],.78,0xf59c76);
    bola(br,'Ponte cruzada',[-d*2,l*9.6,0],1.53,0xffb179);
    pontes.push([br,d,l,k]);
  }
  const pulso=fluxo(braco,'Ativação nervosa',[[163,1362,41],[194,1292,57],[203,1242,70]],0xffe479,5,4,7,true);
  const retorno=fluxo(braco,'Ativação do tríceps',[[154,1350,-12],[182,1290,-31],[197,1221,-39]],0xffe479,5,4,7,true);
  const flex=curvas.movimento[1];
  const mao=t=>{
    const ang=-1.88*flex(t);return V(268,1105-205*Math.cos(ang)-38*Math.sin(ang),9-205*Math.sin(ang)+38*Math.cos(ang));
  };
  const tags=t=>[lado('Bíceps braquial',200,1225,47+flex(t)*12),dir('Tríceps braquial',193,1238,-17),dir('Cotovelo',227,1105,8),pin('Antebraço',mao(t),-1)];
  return aula([[braco,t=>camera([221,1026+186*flex(t),138+38*flex(t)],[1,.015,.16],797-264*flex(t),806-93*flex(t)),tags],[braco,t=>camera([218,1096+81*flex(t),148],[1,.02,.21],645-151*flex(t),746-113*flex(t)),t=>[dir('Úmero',196,1204,20),lado('Cotovelo',227,1105,8),pin('Rádio e ulna',mao(t))]],[micro,frontal([0,0,-8],116,250,[.24,.16,1]),t=>[lado('Disco Z',-74+23*flex(t),25),dir('Actina',37,29),lado('Miosina',-10,-17),dir('Pontes cruzadas',21,-10)]]],(t,m)=>{
    const f=flex(t);
    if(m===2){
      for(const [z,d] of [...disc,...fundos])z.position.x=d*(74-23*f);
      for(const [p,d,l,k] of pontes){
        const contato=5.1*k>29-23*f;
        p.rotation.z=l*d*(contato?.36*Math.sin(t*58+k):-.52);
        p.scale.y=contato?1:.76;
        halo(p.children[1],contato?f:0,0xffcd60,.86);
      }
    }else{
      for(const fn of deform)fn(-1.88*f,f);
      aparecer(mus,m===1?.145:1);retorno(t,0,1,janela(t,.555,.61,.866,.967));pulso(t,0,1,janela(t,0,.052,.37,.48));
    }
  },m=>m===2?'Sarcômero do bíceps · filamentos em deslizamento':'Flexão e extensão ativas do cotovelo · exemplo com o braço esquerdo',true);
}
