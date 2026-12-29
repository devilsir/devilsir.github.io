import {curvas,liquido,corrente,halo} from './fluidos.js';
import {T,V,s,pi,tau,mix,sat,curva,grupo,malha,mat,bola,tubo,lote,anel,peleParam,camera,frontal,pin,lado,dir,fluxo,aula,janela,fase} from './fluxos.js';
import {pelve} from './pelve.js';
import {anatomiaMasculina} from './masculino.js';

export function menstrual(g){
  const base=grupo(g),micro=grupo(g),p=pelve(base,true);
  p.va.visible=true;
  const fluxoCiclo=[[0,944,19],[-.7,929,12],[0,897,5],[0,868,22],[0,820,39]];
  const saida=corrente(base,'Fluxo menstrual',fluxoCiclo,u=>u<.43?1.48:2.02,0xe6454d,.84,{div:110,faixas:9,vel:3.18});
  const descama=fluxo(base,'Fragmentos do endométrio',fluxoCiclo,0xff9280,1.16,15,5.7);
  const ramos=[-1,1].map(d=>corrente(base,'Descamação do endométrio',[[d*18,940,14],[d*9.5,933,13],[d*5,926,9],[0,917,7]],1.31,0xd4324d,.7,{vel:4}));
  const camada=(n,centro,alt,c)=>{
    const o=malha(micro,n,new T.BoxGeometry(124,alt,16),c);
    o.position.set(0,centro,-6);return o;
  };
  camada('Miométrio',-38,16,0xb95555);
  camada('Camada basal',-24,12,0xf39e7e);
  const funcional=camada('Camada funcional',0,1,0xdb7775);
  // epitélio que cobre a superfície e acompanha a espessura
  const topo=grupo(micro);lote(topo,'Epitélio do endométrio',Array.from({length:74},(_,i)=>[[-60.5+i*1.657,.5+.35*Math.sin(i*.9),1.4],[1.02,1.55,1.3],i%3?0xf4b79a:0xe99f86]),0xffffff,1,8);
  const gl=[],art=[],fragmentos=[];
  let altura=50,torcao=.2;
  for(let i=-3;i<=3;i++){
    const cor=i%2?0xffcc9a:0xffceb2;
    const forma=(u,v)=>[i*16+(.47+2.87*torcao)*Math.sin(u*18+i)+2.1*Math.sin(tau*v),-23+u*(altura+5),3.5+2.2*Math.cos(tau*v)];
    const o=peleParam(micro,'Glândula endometrial',43,11,forma,cor);
    gl.push([o,forma]);
    const ramo=(u,v)=>[i*16+7+(1.8+torcao)*Math.sin(u*24+i)+.86*Math.sin(tau*v),-32+u*(altura+10),3.5+1.1*Math.cos(tau*v)];
    art.push([peleParam(micro,'Artéria espiralada',50,8,ramo,0xb2384b),ramo]);
  }
  for(let i=0;i<25;i++){
    const o=bola(micro,'Fragmento da camada funcional',[0,0,0],[1,1,1],i%2?0xda635e:0xb3474a);fragmentos.push(o);
  }
  const h=curvas.menstrual[1];
  const endo=t=>dir('Endométrio',...p.ut.userData.parede(.55,0,.15*h(t)));
  const tags=t=>[lado('Útero',...p.ut.userData.parede(.67,1,.71)),endo(t),dir(t<.574?'Folículo':'Corpo lúteo',68,944,32),lado('Tuba uterina',-57,961,19),lado('Colo do útero',-6,902,4),dir('Vagina',3,852,22)];
  const zoom=t=>[lado('Camada funcional',-35,-18+altura*.51,1),lado('Camada basal',-33,-24),lado('Miométrio',-32,-38),dir('Glândula',32,-16+altura*.54,4),dir('Artéria espiralada',7,-18+altura*.28,4)];
  return aula([[base,frontal([0,895,14],185,315),tags],[base,frontal([0,937,15],86,153),t=>[lado('Miométrio',...p.ut.userData.parede(.65,1,.69)),endo(t),lado('Cavidade uterina',0,946,16),dir('Canal cervical',0,904,3)]],[micro,frontal([0,1,1],120,242,[.09,.11,1]),zoom]],(t,m)=>{
    const r=h(t);
    if(m<2){
      const q=t<.48?.36*t/.48:.36+.64*(t-.48)/.52;
      p.atualiza(q);p.ut.userData.espessura(r);p.ovo.visible=t<.553;
      p.luteo.scale.multiplyScalar(1-.82*s(t,.838,.995));
      const fluxoAtivo=1-s(t,.12,.165);
      saida(t,s(t,.093,.167),1,fluxoAtivo);descama(t,s(t,.094,.166),1,fluxoAtivo);
      ramos.forEach((f,i)=>f(t+i*.07,0,1,1-s(t,.065,.13)));
    }else{
      altura=r*53;torcao=1-s(t,0,.189)+s(t,.49,.754);
      topo.position.y=-18+altura;topo.scale.y=.4+.6*s(r,.2,.5);funcional.scale.y=altura;funcional.position.y=-18+altura/2;
      for(const [o,f] of [...gl,...art])o.userData.refaz(f);
      fragmentos.forEach((o,i)=>{
        const u=fase(t,i*.004,.13+i*.0036);
        o.visible=u>0&&u<1;
        o.position.set(-56+(i*43)%112,-18+altura+36*u,4);o.rotation.z=3*u+i;o.scale.set(4*Math.sin(pi*u),2.4*Math.sin(pi*u),2);
      });
    }
  },'Ciclo ilustrativo sem fecundação · o tempo de cada fase pode variar.');
}

// Espermatozoides soltos no centro do túbulo. A cauda ondula no próprio sombreador.
function cardume(g,quantos){
  const pontos=[],normais=[],ix=[];
  const junta=(geo,arruma)=>{
    const b=pontos.length/3,p=geo.attributes.position,n=geo.attributes.normal;arruma?.(geo);
    for(let i=0;i<p.count;i++){pontos.push(p.getX(i),p.getY(i),p.getZ(i));normais.push(n.getX(i),n.getY(i),n.getZ(i))}
    for(const v of geo.index.array)ix.push(b+v);geo.dispose();
  };
  junta(new T.SphereGeometry(1,14,10),q=>q.scale(.72,1.12,.42));junta(new T.CylinderGeometry(.24,.16,1.5,8,1),q=>q.translate(0,-1.6,0));junta(new T.CylinderGeometry(.13,.03,8.5,7,22),q=>q.translate(0,-6.5,0));
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pontos,3));geo.setAttribute('normal',new T.Float32BufferAttribute(normais,3));geo.setIndex(ix);
  const m=mat(0xffdf9e),tempo={value:0},antes=m.onBeforeCompile;
  m.onBeforeCompile=h=>{antes(h);h.uniforms.nado=tempo;h.vertexShader='uniform float nado;\n'+h.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat solta=smoothstep(-1.2,-9.,position.y);transformed.x+=sin(position.y*.95+nado*9.+instanceMatrix[3].x*2.3)*1.15*solta;')};
  m.customProgramCacheKey=()=>'cardume';
  const o=new T.InstancedMesh(geo,m,quantos),tr=new T.Object3D();o.name='Espermatozoides';o.frustumCulled=false;g.add(o);
  return (t,quanto)=>{
    o.visible=quanto>.02;if(!o.visible)return;tempo.value=t*30;
    for(let i=0;i<quantos;i++){
      const a=i*2.39996+t*(1.6+.8*Math.sin(i)),r=5+21*Math.sqrt((i+.5)/quantos)+1.6*Math.sin(t*22+i*3),x=r*Math.cos(a),y=39+r*.52*Math.sin(a);
      tr.position.set(x,y,7+3*Math.sin(i*1.9));tr.rotation.set(0,0,a+(i%2?0:pi)+.3*Math.sin(t*26+i));tr.scale.setScalar(.92*quanto*(.8+.35*((i*.618)%1)));tr.updateMatrix();o.setMatrixAt(i,tr.matrix);
    }
    o.instanceMatrix.needsUpdate=true;
  };
}
function formacao(g){
  const base=grupo(g),matriz=grupo(base),celulas=[];
  const faixa=(a,b,c,n)=>peleParam(matriz,n,50,2,(u,v)=>{
    const x=(u-.5)*1.92,r=mix(a,b,v);
    return [Math.sin(x)*r,47-Math.cos(x)*r,0];
  },c);
  faixa(34,91,0x9d5867,'Epitélio seminífero');faixa(90,94,0xf7c199,'Membrana basal');
  for(let i=-5;i<=5;i++){
    const a=i*.174;
    const o=bola(base,'Célula de Sertoli',[63*Math.sin(a),47-63*Math.cos(a),2],[5.6,27,3],0x86b3a0);
    o.rotation.z=a;
    for(let j=0;j<3;j++){
      const r=85-16*j,b=a+.09;
      if(Math.abs(b)<.305)continue;
      const p=[r*Math.sin(b),47-r*Math.cos(b),4];
      bola(base,['Espermatogônia','Espermatócito','Espermátide'][j],p,[4.7,4.9,3],[0xe5a16e,0xefb27a,0xffdcc0][j]);
      bola(base,'Núcleo',[p[0],p[1],7],2,0x966888);
    }
  }
  for(let i=0;i<4;i++){
    const cel=grupo(base);
    const cab=bola(cel,'Célula germinativa',[0,0,0],[5,5,4],0xffd476);
    const nuc=bola(cel,'Núcleo',[0,0,3],2.87,0x985688);
    const cauda=grupo(cel);
    tubo(cauda,'Flagelo',[[0,-2,0],[1,-7,0],[-1,-12,0],[1,-20,0]],.56,0xffdfa0);
    celulas.push({cel,cab,nuc,cauda});
  }
  const soltos=cardume(base,26);
  return t=>{
    soltos(t,s(t,.03,.12));
    const um=s(t,.045,.091),dois=s(t,.10,.148),forma=s(t,.15,.212);
    for(let i=0;i<4;i++){
      const {cel,cab,nuc,cauda}=celulas[i];
      cel.visible=i===0||i===2&&um>.05||dois>.05;
      cel.position.set((i<2?-7:7)*um+(i%2?3.6:-3.6)*dois,-34+36*s(t,0,.16)+25*forma,10);
      cab.scale.set(7-2.4*um-2.4*dois,6+1.2*um-3.5*dois,4-2*forma);
      nuc.scale.set(3.3-1.93*dois,3.6-1.4*dois,1.1);nuc.position.z=3-1.65*dois;
      cauda.scale.setScalar(forma);cauda.rotation.z=.08*Math.sin(i+t*63);
      cab.name=forma>.98?'Espermatozoide':dois>.95?'Espermátide':um>.96?'Espermatócito secundário':'Espermatócito primário';
    }
  };
}

export async function espermatozoides(g){
  const org=grupo(g),micro=grupo(g),tec=grupo(org),crescer=formacao(micro);
  await anatomiaMasculina(tec);
  const partes=['Testículos','Epidídimo','Ductos deferentes','Vesículas seminais','Ductos ejaculatórios','Próstata','Uretra','Bexiga urinária','Túbulos seminíferos','Glândulas bulbouretrais'];
  tec.traverse(o=>{
    if(!o.isMesh)return;
    o.visible=partes.includes(o.name);
    if(o.visible){
      o.material=o.material.clone();o.material.transparent=true;o.material.depthWrite=false;
      o.material.opacity=/Bexiga|Testículos|Próstata/.test(o.name)?.36:.66;
    }
  });
  const vias=[
    [[18,816,86],[25,824,84],[16,836,82],[22,843,79],[26,847,76]],
    [[26,847,76],[28,830,69],[27,817,67],[23,805,71],[18,798,80]],
    [[18,798,80],[14,817,68],[17,845,78],[22,869,93],[30,896,99],[51,921,89],[61,939,68],[51,942,41],[28,933,23],[15,920,22],[8,905,27],[5,893,35]],
    [[5,893,35],[3,888,39],[1,882,44],[0,873,43]],
    [[0,873,43],[0,852,45],[0,836,54],[0,831,76],[0,844,100],[0,838,107],[0,815,108],[0,790,108]]
  ];
  const perc=vias.map(curva),a=[0,.214,.371,.64,.765,1];
  const secrecao=perc.map((v,i)=>corrente(org,i<3?'Fluido do trato reprodutor':'Sêmen',v,i===2?1.92:1.73,i>=3?0xffe6b1:0xf1cc6b,.69,{div:130,vel:3.42}));
  const guia=vias.map((v,i)=>fluxo(org,'Trajeto dos espermatozoides',v,0xffd74e,i===2?1.57:1.38,i===2?25:9,3.3));
  const ves=corrente(org,'Secreção das vesículas seminais',[[22,914,23],[13,900,26],[4,892,35]],1.79,0x85e2e8,.82,{vel:4});
  const pro=corrente(org,'Secreção prostática',[[12,882,41],[6,880,44],[0,878,44]],1.39,0x85e2e8,.85,{vel:4});
  const foco=bola(org,'Grupo de espermatozoides',[0,0,0],2.3,0xffe55c);
  const marca=anel(org,'Posição em destaque',[0,0,0],[0,0,1],4.2,.43,0xffdf90);
  const tags=[lado('Testículo',-20,822,88),dir('Epidídimo',26,828,68),dir('Ducto deferente',53,925,88),lado('Bexiga',-18,916,67),dir('Vesícula seminal',18,905,26),lado('Próstata',-7,881,44),dir('Uretra',0,817,108)];
  return aula([[org,frontal([0,868,63],193,247,[.34,.04,1]),tags],[org,camera([0,867,60],[1,.11,.17],185,201),[lado('Uretra',0,815,108),dir('Ducto ejaculatório',4,890,39),dir('Epidídimo',26,822,68),lado('Deferente',28,895,99),dir('Vesícula seminal',18,905,26)]],[micro,frontal([0,-5,3],115,248),[lado('Membrana basal',-24,-42),lado('Espermatogônia',-36,-30,4),dir('Espermatócito',29,-15,4),dir('Sertoli',45,4,4),lado('Lúmen do túbulo',-20,26)]]],(t,m)=>{
    if(m===2)return crescer(t);
    let k=0;while(k<4&&t>a[k+1])k++;
    const p=perc[k].getPointAt(fase(t,a[k],a[k+1]));
    foco.position.copy(p);marca.position.copy(p);marca.rotation.y=m===1?1.36:.29;
    guia.forEach((f,i)=>{
      const u=fase(t,a[i],a[i+1]),l=i<=k?1-s(t,a[i+1],a[i+1]+.071):0;
      const cauda=i===2?.24:i===4?.5:1;
      secrecao[i](t,Math.max(0,u-cauda),u,l);
      f(t,Math.max(0,u-cauda),u,l);
    });
    ves(t,0,s(t,.585,.666),janela(t,.57,.65,.7,.768));pro(t,0,s(t,.666,.729),janela(t,.666,.709,.756,.822));
  },m=>m===2?'Uma linhagem em destaque · formação ao longo de várias semanas.':'Dourado · trajeto ampliado de um lado    /    Ciano · secreções glandulares');
}
