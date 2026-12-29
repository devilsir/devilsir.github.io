import {curvas,corrente,molhar} from './fluidos.js';
import {THREE as T} from './three-atlas.js';
import {V,pi,tau,s,mix,interp,grupo,col,curva,mat,malha,bola,tubo,ponte,canal,fuso,peleParam,lote,pin,aparecer} from './formas.js';

export function utero(g,sagital=false){
  const raiz=grupo(g,'Útero'),revestimento=[];
  const ext=[9,12,12,12,14,19,24,29,32,31,22,.25];
  const prof=[8,11,12,11,13,15,17,19,19,17,12,.25];
  const cav=[2.4,2,1.8,1.8,3.3,7.3,12.8,18.8,25.8,13,.2,.08];
  const fundo=[1.9,1.45,1.32,1.5,1.95,2.4,2.6,3.2,3.6,2.2,.15,.08];
  // perfis suaves, com o fundo do útero arredondado em cúpula
  const suaviza=arr=>{const c=curva(arr.map((h,i)=>[i,h,0]));return Array.from({length:166},(_,i)=>c.getPoint(i/165).y)};
  const liso=[ext,prof,cav,fundo].map(suaviza);
  const cupula=(l,u,de,ate)=>u<de?interp(l,u):interp(l,de)*Math.sqrt(Math.max(0,1-((u-de)/(ate-de))**2))+.12;
  function p(u,v,f=0){
    const r=cupula(liso[0],u,.755,1),q=cupula(liso[1],u,.755,1),a=pi*((sagital?1:.5)+v);
    const x=mix(cupula(liso[2],u,.715,.86),r,f)*Math.sin(a);
    const y=889+79*u+3*(x/30)**2*s(u,.65,.9);
    const z=1+28*u*u+mix(cupula(liso[3],u,.715,.86),q,f)*Math.cos(a);
    return [x,y,z];
  }
  peleParam(raiz,'Miométrio',77,50,(u,v)=>p(u,v,1),col.utero);
  peleParam(raiz,'Cavidade uterina',46,40,(u,v)=>p(.32+.68*u,v),col.canal);
  peleParam(raiz,'Canal cervical',22,22,(u,v)=>p(.32*u,v),0x86374b);
  for(const lado of [0,1]){
    for(const [nome,a,b,c] of [['Colo do útero',0,.32,0xdd8882],['Miométrio',.32,1,0xda7775]]){
      const parede=peleParam(raiz,nome,54,6,(u,v)=>p(mix(a,b,u),lado,.22+.78*v),c);
      if(nome==='Miométrio')revestimento.push(r=>{
        parede.userData.refaz((u,v)=>p(mix(a,b,u),lado,mix(.30*r,1,v)));
      });
    }
    const endo=peleParam(raiz,'Endométrio',54,6,(u,v)=>p(.32+u*.68,lado,.224*v),0xffb09c);
    revestimento.push(r=>{
      endo.userData.refaz((u,v)=>p(.32+u*.68,lado,.30*v*r));
      endo.material.color.setHex(0xd87974).lerp(new T.Color(0xffbb96),r);
    });
    peleParam(raiz,'Endocérvice',26,6,(u,v)=>p(.32*u,lado,.224*v),0xf4ad9c);
    for(let k=0;k<5;k++){
      const linha=Array.from({length:8},(_,i)=>p(.36+i*.077+.008*Math.sin(k+2*i),lado,.31+k*.108));
      tubo(raiz,'Fibras do miométrio',linha,.15,0xb9575f,1,20,6);
    }
  }
  peleParam(raiz,'Óstio externo do colo do útero',36,2,(u,v)=>p(0,u,v),0xef9c91);
  raiz.userData.parede=p;
  raiz.userData.espessura=r=>revestimento.forEach(f=>f(r));
  return raiz;
}

export function vagina(g,sagital=false){
  const pts=[[0,815,37],[0,833,31],[0,856,22],[0,880,10],[0,897,1],[0,901,-4]];
  const parede=canal(g,'Canal vaginal',pts,[8.1,10.4,11.5,12.4,14.5,14],[6.6,7.6,8.7,9.6,12,11.6],0xd27b76,0xae4657,sagital?.5:.31,sagital?[1,0,0]:[0,0,1],56);
  const e=curva(pts);
  for(let k=1;k<=16;k++){
    const a=k/20,r=interp([6.6,7.6,8.7,9.6,12,11.6],a),p=e.getPoint(a);
    const tang=e.getTangent(a);
    const arco=Array.from({length:14},(_,j)=>{
      if(sagital){
        const t=pi*(.02+.96*j/13);
        return [p.x-r*.976*Math.sin(t),p.y+r*tang.z*Math.cos(t)*.976,p.z-r*tang.y*Math.cos(t)*.976];
      }
      const f=(.34+1.32*j/13)*pi;
      return [r*.96*Math.sin(f),p.y+r*.35*Math.cos(f)+.35*Math.cos(f*3+k),p.z+r*.88*Math.cos(f)];
    });
    tubo(parede,'Pregas vaginais',arco,.32,0xdf847f,1,23,6);
  }
  return parede;
}

function corteSagital(g){
  const corte=grupo(g,'Secção sagital');
  utero(corte,true);vagina(corte,true);
  const bex=(u,v,r)=>{
    const a=pi*(1+v),f=pi*u;
    return [29*Math.sin(f)*Math.sin(a)*r,882+23*Math.cos(f)*r,67+21*Math.sin(f)*Math.cos(a)*r];
  };
  for(const t of [0,1]){
    peleParam(corte,t?'Parede da bexiga':'Interior da bexiga',40,36,(u,v)=>bex(u,v,t?1:.91),t?0x58cbbd:0x266c73);
    peleParam(corte,'Parede da bexiga',40,3,(u,v)=>bex(u,t,.91+.09*v),0x88d8be);
  }
  canal(corte,'Uretra',[[0,862,65],[0,850,63],[0,833,62],[0,817,59]],[4,3.8,3.6,3],[2.2,1.75,1.6,1.6],0x53cbbb,0x266c73,.5,[1,0,0]);
  canal(corte,'Reto e canal anal',[[0,965,-20],[0,921,-36],[0,890,-31],[0,869,-20],[0,844,-41]],[13,15,15,10,7],[9,11,10,6,4],0xbd7662,0x95554d,.5,[1,0,0]);
  return corte;
}

export function pelveBaixa(g){
  const suporte=grupo(g,'Sistema urinário e reto');
  bola(suporte,'Bexiga urinária',[0,882,67],[29,23,21],0x52b9af,.62);
  canal(suporte,'Uretra',[[0,865,64],[0,850,63],[0,833,62],[0,817,59]],[4,3.8,3.6,3],[2.2,1.75,1.6,1.6],0x53cbbb,0x266c73,.24);
  for(const d of [-1,1]){
    tubo(suporte,'Ureter',[[d*13,876,53],[d*26,888,36],[d*37,917,15],[d*42,952,-2],[d*40,990,-10]],2.1,0x8edccc);
  }
  canal(suporte,'Reto e canal anal',[[0,965,-20],[0,921,-36],[0,890,-31],[0,869,-20],[0,844,-41]],[13,15,15,10,7],[9,11,10,6,4],0xbd7662,0x95554d,.13,[1,0,0]);
  const vul=grupo(g,'Estruturas internas da vulva');
  const ductos=grupo(g,'Glândulas e ductos da vulva');
  for(const d of [-1,1]){
    const sk=[d*5.6,828,60];
    bola(ductos,'Glândula parauretral (Skene)',sk,[2.4,3.6,2.35],0x68b6cc);
    tubo(ductos,'Ducto parauretral',[sk,[d*4.9,823,60.8],[d*2.9,817,59.6]],.68,0xb0e4ec);
    const ba=[d*16,824,24];
    bola(ductos,'Glândula vestibular maior (Bartholin)',ba,[4.8,3.7,5],0xd69e3b);
    tubo(ductos,'Ducto da glândula vestibular maior',[ba,[d*12.6,819.5,28],[d*7.2,814.5,29.2]],.94,0xffdb82);
    fuso(vul,'Bulbo do vestíbulo',[[d*6,828,67],[d*13,828,55],[d*16,830,39],[d*16,829,28]],[1,4.4,5,.6],[1,5.1,6.3,.4],0x9d526f,1,30,22,[0,1,0]);
    fuso(vul,'Ramo do clitóris',[[0,838,79],[d*8,845,71],[d*22,847,52],[d*36,839,31]],[2,4.3,4.2,.55],[2.3,4.3,4,.4],0xc95865,1,38,20,[0,1,0]);
  }
  tubo(vul,'Corpo do clitóris',[[0,838,79],[0,829,82],[0,818,78],[0,813,74.3]],3.3,0xd16a71);
  bola(vul,'Glande do clitóris',[0,812.8,74.3],[3.3,3.1,4.1],0xbb5154);
  return {suporte,vul,ductos};
}

function anexo(g,d,animado){
  const raiz=grupo(g);
  raiz.scale.x=d;
  const ov=grupo(raiz);
  const lado=d>0?'esquerdo':'direito';
  const sec=animado&&d>0;
  if(sec){
    peleParam(ov,'Ovário '+lado,32,50,(u,v)=>[63+17*Math.sin(pi*u)*Math.cos(pi*v),942+11.5*Math.cos(pi*u),26-10.7*Math.sin(pi*u)*Math.sin(pi*v)],0xea9c83);
    peleParam(ov,'Córtex ovariano',16,62,(u,v)=>[63+17*u*Math.cos(tau*v),942+11.5*u*Math.sin(tau*v),26+.5*(1-u)],0xf6b296,1,true);
  }else bola(ov,'Ovário '+lado,[63,942,26],[17,11.5,10.7],0xecaa88);
  const fols=[[52,941,2],[56,936,2.2],[61,939,1.5],[54,947,1.8],[62,934.5,1.6],[67,935,1.35],[73,938,1.9],[61,949,1.6]];
  const menores=[];
  fols.forEach(([x,y,r],i)=>{
    const z=sec?26.5:26+10*Math.sqrt(Math.max(0,1-((x-63)/17)**2-((y-942)/11.5)**2));
    menores.push([bola(ov,'Folículo ovariano',[x,y,z],[r,r,r*.67],i%3?0xc9685e:0xf5cb7e),r]);
    if(sec)bola(ov,'Ovócito imaturo',[x,y,z+r*.56],r*.34,0xffdb8e);
  });
  tubo(raiz,'Ligamento próprio do ovário',[[20,943,17],[32,941,17],[48,939,25]],2.15,0xd3847d);
  tubo(raiz,'Ligamento suspensor do ovário',[[78,942,24],[89,941,19],[99,948,13]],2.45,0xeabc9a);
  tubo(raiz,'Ligamento redondo do útero',[[27,947,24],[41,939,25],[49,929,33],[54,917,43]],1.85,0xe49a88);
  const via=curva([[23,949.5,17.6],[29.8,951.5,19.4],[38,954,20],[48,960,22],[55,961,20],[64,965,19],[74,966,20.5],[84,962,23],[85,955,26],[82,951,28]]);
  for(const [nome,a,b,r1,r2,t] of [
    ['Porção intramural da tuba',0,1,2.6,2.3,1.1],['Istmo da tuba uterina',1,4,2.4,3.1,1.35],
    ['Ampola da tuba uterina',4,8,3.1,4.7,1.25],['Infundíbulo',8,9,4.7,6.7,1.25]]){
    const pontos=Array.from({length:1+(b-a)*7},(_,i)=>via.getPoint((a+i/7)/9));
    canal(raiz,nome,pontos,[r1,r2],[r1-t,r2-t],0xd65e64,0xa93853,.33,[0,0,1],(b-a)*9);
  }
  const fim=grupo(raiz);
  fim.position.set(82,951,28);
  for(let i=0;i<13;i++){
    const a=tau*i/13,b=Math.sin(a),c=Math.cos(a);
    const path=[[3.6*c,-3*c,5*b],[3.9*c-2.5,-4-4*c,6*b],[-4+5*c,-8.2-3.5*c,6.5*b],[-7+7*c+Math.sin(i*3),-11-2*c+1.5*Math.sin(a*3),6*b+1.6*Math.cos(i*6)]];
    fuso(fim,'Fímbrias da tuba uterina',path,[1.36,1.15,.88,.18],[1.2,1,.85,.22],i%2?0xe47779:0xe58b80,1,14,8);
  }
  return {ov,via,fim,menores};
}

export function pelve(g,ovulacao=false){
  const raiz=grupo(g);
  const ut=utero(raiz),va=vagina(raiz);
  const dir=anexo(raiz,-1,ovulacao),esq=anexo(raiz,1,ovulacao);
  const baixo=pelveBaixa(raiz);
  const rep=grupo(raiz);
  const fol=grupo(rep);fol.position.set(69,946,29);
  const antro=bola(fol,'Antro folicular',[0,0,0],[1,1,.86],0xb45557,.69);
  const parede=peleParam(fol,'Folículo dominante',18,34,(u,v)=>{
    const f=pi*(.33+.67*u);
    return [Math.sin(f)*Math.cos(tau*v),Math.cos(f),Math.sin(f)*Math.sin(tau*v)];
  },0xe09448,1,true);
  // células da granulosa forram o folículo; um pequeno monte delas segura o ovócito
  if(ovulacao){
    const cel=[];
    for(let i=0;i<150;i++){const h=1-1.62*i/150,a=2.39996*i,r=Math.sqrt(1-h*h),z=r*Math.sin(a);if(z<.62)cel.push([[r*Math.cos(a)*.93,h*.93,z*.93],.085+.02*Math.sin(i*7),i%3?0xf2b98a:0xe79d74])}
    for(let i=0;i<22;i++)cel.push([[.30+.24*Math.sin(i*2.3),.44+.20*Math.cos(i*1.7),.30+.10*Math.sin(i*4)],.075,0xf7c99c]);
    lote(fol,'Células da granulosa',cel,0xffffff,1,8);
  }
  const luteo=grupo(rep);luteo.position.copy(fol.position);
  for(let k=0;k<12;k++){
    const a=k*tau/12;
    bola(luteo,'Corpo lúteo',[4.7*Math.cos(a),4.7*Math.sin(a),0],[3.4,3.6,4.5+Math.cos(3*a)],k%2?0xe7a82f:0xf6bc40);
  }
  bola(luteo,'Corpo lúteo',[0,0,0],4.8,0xd99a32);
  const ovo=grupo(rep);
  bola(ovo,'Ovócito secundário',[0,0,0],1.75,0xffde53);
  bola(ovo,'Zona pelúcida',[0,0,0],2.15,0xffefc0,.38);
  lote(ovo,'Corona radiata',Array.from({length:24},(_,i)=>[[2.26*Math.cos(tau*i/24),2.26*Math.sin(tau*i/24),.17*Math.sin(i*3)],.34]),0xffc65b);
  const brilho=malha(ovo,'Ovócito secundário',new T.TorusGeometry(3.14,.14,6,40),new T.MeshBasicMaterial({color:0xfff8b0}));
  const capt=curva([[70.3,950,33],[72,954,34],[76,954,34],[79,951.5,32.6],[82,951,28]]);
  const liquidoFol=ovulacao?molhar(antro,0x52cbd8,.53,.69):null;
  const extravasa=ovulacao?corrente(rep,'Líquido folicular',[[70,950,32],[73,954,34],[77,954,33],[79,950,36]],.83,0x69e6e6,.68,{vel:4}):null;
  const tubario=ovulacao?corrente(rep,'Fluido tubário',esq.via,1.06,0x81eae4,.44,{vel:1.41,faixas:7}):null;
  let sagital;
  function mostra(m){
    const geral=m==='completo',duct=m==='ductos',baixoFoco=m==='glandulas'||duct,can=m==='canais';
    if(can&&!sagital)sagital=corteSagital(raiz);
    if(sagital)sagital.visible=can;
    baixo.suporte.visible=geral||baixoFoco;
    baixo.vul.visible=geral||m==='glandulas';baixo.ductos.visible=geral||baixoFoco;
    aparecer(va,duct?.48:1);
    if(baixo.suporte.visible){
      baixo.suporte.children[0].visible=!baixoFoco;
      baixo.suporte.children[2].visible=baixo.suporte.children[3].visible=geral;
      baixo.suporte.children[4].visible=!baixoFoco;
    }
    ut.visible=!baixoFoco&&!can;va.visible=(!ovulacao||geral)&&!can;
    esq.ov.parent.visible=dir.ov.parent.visible=!baixoFoco&&!can;
    rep.visible=ovulacao;
  }
  function atualiza(t){
    const sai=s(t,.34,.48),forma=s(t,.47,.75);
    fol.scale.setScalar(8.3*curvas.ovulacao[1](t));
    if(ovulacao){
      liquidoFol(t,.60-.55*sai);
      antro.scale.set(1-.37*sai,1-.55*sai,.86-.31*sai);
      extravasa(t,s(t,.411,.534),s(t,.355,.458),1-s(t,.459,.543));
      tubario(t,.23,1,.48+.52*s(t,.52,.67),true);
    }else antro.material.opacity=.63-.54*sai;
    parede.rotation.z=-.31*sai;
    parede.scale.y=1-.55*sai;
    // enquanto um folículo domina, os demais param de crescer e regridem
    const recua=s(t,.10,.34)*(1-.6*s(t,.86,1));
    for(const l of [esq,dir])l.menores.forEach(([o,r],i)=>{const k=1+.22*s(t,0,.1)*(i%2)-.44*recua;o.scale.set(r*k,r*k,r*.67*k)});
    fol.visible=t<.67;
    luteo.scale.setScalar(Math.max(.001,forma));
    luteo.visible=t>.47;
    esq.fim.rotation.z=.09*Math.sin(t*39)*s(t,.16,.32)*(1-s(t,.69,.9));
    if(t<.34)ovo.position.set(70.3,946+4*s(t,.02,.33),33);
    else if(t<.61)ovo.position.copy(capt.getPoint(s(t,.34,.61)));
    else ovo.position.copy(esq.via.getPoint(1-.377*s(t,.61,.98)));
    brilho.scale.setScalar(1+.08*Math.sin(52*t));
    ovo.scale.setScalar(1-.31*s(t,.51,.75));
  }
  mostra('reprodutor');atualiza(0);
  return {raiz,atualiza,mostra,ovo,ut,va,luteo};
}

export const tagsPelve=[
  pin('Ovário',[-62,942,34],-1),pin('Tuba uterina',[-56,961,22],-1),pin('Fímbrias',[83,947,34]),
  pin('Endométrio',[16.6,939,12]),pin('Miométrio',[12,958,23]),pin('Colo do útero',[-8,902,8],-1),pin('Canal cervical',[0,898,2]),pin('Vagina',[0,854,20],-1)
];
export const tagsBaixo=[
  pin('Corpo do clitóris',[0,832,81],-1),pin('Ramo do clitóris',[22,847,52]),
  pin('Bulbo do vestíbulo',[15,828,49]),pin('Glândula de Skene',[-6,828,60],-1),pin('Glândula de Bartholin',[16,824,24]),pin('Canal vaginal',[0,833,31])
];
export const tagsCanais=[pin('Útero',[0,948,16],-1),pin('Colo do útero',[0,902,7]),pin('Bexiga',[0,888,69],-1),pin('Reto',[0,879,-27]),pin('Uretra',[0,846,62],-1),pin('Vagina',[0,851,25])];

export const tagsDuctos=[
  pin('Glândula de Skene',[-5.6,828,60],-1),pin('Óstio da uretra',[0,817,59]),pin('Ducto parauretral',[4.7,823,60.8]),
  pin('Canal vaginal',[0,816,37],-1),pin('Glândula de Bartholin',[-16,824,24],-1),pin('Ducto vestibular',[12.6,819.5,28])
];
