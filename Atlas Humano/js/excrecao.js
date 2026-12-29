import {curvas,corrente,molhar,cores,halo,hemacias,fibras} from './fluidos.js';
import {V,T,s,pi,tau,mix,gauss,curva,grupo,mat,malha,bola,tubo,canal,peleParam,anel,frontal,camera,pin,lado,dir,fluxo,via,pacote,organo,aula,janela,fase,ouro,aqua,marrom} from './fluxos.js';
import {corpo,prepararCorpo} from './corpos.js';
import {aparecer} from './formas.js';
import {eixoPeniano} from './masculino.js';

function rim(g,d){
  const a=grupo(g,'Rim');a.position.set(d*65,d===1?1101:1087,-8);a.scale.x=d;
  const nome=d===1?'Rim esquerdo':'Rim direito';
  const forma=(u,v,k)=>{
    const p=pi*u,ang=pi*v,r=Math.sin(p),y=50*Math.cos(p);
    return [k*(31*r*Math.cos(ang)+13*gauss(y/19)-6),k*y,k*-26*r*Math.sin(ang)];
  };
  peleParam(a,nome,36,36,(u,v)=>forma(u,v,1),0xb24848);
  peleParam(a,'Córtex renal',36,2,(u,v)=>forma(u,0,.84+.16*v),0xdc7660);
  peleParam(a,'Córtex renal',36,2,(u,v)=>forma(u,1,.84+.16*v),0xdc7660);
  peleParam(a,'Medula renal',36,12,(u,v)=>{
    const x=forma(u,0,.84),y=forma(u,1,.84);return [mix(x[0],y[0],v),x[1],-1];
  },0xe3967d);
  for(let i=0;i<7;i++){
    const a1=(i-3)*.55,p=V(21*Math.cos(a1)-2,34*Math.sin(a1),1);
    const q=V(4*Math.cos(a1),21*Math.sin(a1),2),delta=q.clone().sub(p);
    const cone=malha(a,'Pirâmide renal',new T.ConeGeometry(6,delta.length(),12),0xa34749);
    cone.position.copy(p).lerp(q,.5);cone.quaternion.setFromUnitVectors(V(0,1,0),delta.normalize());
    tubo(a,'Cálice renal',[q,[q.x-3,q.y*.88,3],[-10,0,4]],2,0xffdfaa);
  }
  bola(a,'Pelve renal',[-11,0,4],[7,10,5],0xffd699);
  tubo(a,'Artéria renal',[[-61,13,3],[-40,9,4],[-13,6,3]],3.7,0xd5474d);
  tubo(a,'Veia renal',[[-61,2,5],[-37,-1,6],[-13,-2,5]],4.2,0x557fbb);
}
export function rins(g){
  rim(g,-1);rim(g,1);
  tubo(g,'Aorta abdominal',[[5,1155,-21],[5,1087,-11],[5,1030,-9]],6.5,0xc6494b);
  tubo(g,'Veia cava inferior',[[-6,1155,-13],[-6,1087,-2],[-6,1030,-6]],7.1,0x517fb3);
}
export function filtracao(g){
  const a=grupo(g),macro=grupo(g);
  rins(macro);
  const af=[[-79,41,0],[-64,41,2],[-50,30,3]];
  const tufo=Array.from({length:85},(_,i)=>{
    const v=i/84,b=tau*v*7;
    return [-39+10*Math.cos(b)-4*Math.sin(3*b),26-11*Math.sin(b*.29)+4*Math.cos(b*2),3+5*Math.sin(b)];
  });
  tufo.unshift([-50,30,3]);tufo.push([-51,21,2]);
  const ef=[[-51,21,2],[-65,16,4],[-58,2,0],[-16,-5,-1],[18,0,-1],[20,-40,-1],[29,-48,-1],[37,-37,-1],[42,9,-1],[29,23,-2],[13,49,-1],[56,55,-1]];
  tubo(a,'Arteríola aferente',af,3.4,0xda3d3c,.48);
  tubo(a,'Glomérulo',tufo,1.55,0xd4474c,.55,300,9);
  tubo(a,'Arteríola eferente',ef.slice(0,3),2,0xb02f3f,.59);
  tubo(a,'Capilares peritubulares e vasos retos',ef.slice(2),1.54,0x687fc6,.55);
  const esp=bola(a,'Cápsula glomerular',[-38,26,0],[22,22,15],0x8ce0de,.24);esp.userData.ignorar=true;
  anel(a,'Cápsula de Bowman',[-38,26,0],[0,0,1],21.35,1.24,0x9ce6d7);
  const tp=[[-18,26,1],[-10,30,2],[-9,42,1],[3,45,2],[10,36,2],[-2,23,2],[-4,12,1],[7,9,1],
    [12,-8,1],[12,-41,1],[17,-55,1],[30,-57,1],[40,-46,1],[42,-15,1],[47,6,1],[44,19,1],
    [33,22,1],[25,16,1],[20,26,1],[28,37,1],[40,36,1],[46,44,1],[55,40,1],[61,33,1]];
  const cond=[[61,50,1],[61,25,1],[61,-17,1],[61,-57,1]];
  const tubulo=via(a,'Túbulo renal',tp,[4.7,4.8,3.8,3.2,3.1,3.5,4.2],0xe39a53,0xa66543,.42,[0,0,1],160);
  via(a,'Ducto coletor',cond,5,0xe5a971,0xae6743,.4);
  const entrada=[...af.slice(0,-1),...tufo];
  const sangue=hemacias(a,entrada,1.21,28,.84,0xff7169);
  const ret=hemacias(a,ef,1.16,25,.93,u=>new T.Color(0xff6863).lerp(new T.Color(0xaf485e),s(u,.28,.88)));
  const plasma=corrente(a,'Plasma',entrada,1.29,0xff9475,.38,{div:340,luz:.2});
  const retorno=corrente(a,'Plasma no capilar',ef,1.29,0xc34356,.52,{div:180,luz:.2});
  const filtram=[];
  for(let k=0;k<5;k++){
    const z=k*.55-1.1;
    filtram.push(fluxo(a,'Água e pequenos solutos',[[-35,26,5],[-38+19*Math.cos(z),26+19*Math.sin(z),8],[-18,26,4]],aqua,1,6,5.5));
  }
  const coluna=corrente(a,'Filtrado',tubulo.path,u=>2.78-.65*Math.sin(pi*u),0xffc551,.7,{div:290,faixas:15,vel:.54});
  const filtrado=fluxo(a,'Filtrado no néfron',tubulo.path,0xffefb7,1.32,20,1,true);
  const coleta=corrente(a,'Urina no coletor',[[61,33,1],[61,0,1],[61,-57,1]],3.35,cores.urina,.68);
  const fluido=molhar(esp,0x82d9e0,.14,.41);
  const coletor=fluxo(a,'Urina no ducto coletor',[[61,33,2],[61,-17,2],[61,-59,2]],0xffecad,1.87,7,3.3,true);
  const trocas=[];
  for(const [x,y,X,Y] of [[-3,12,-9,-4],[4,9,9,-2],[12,-19,20,-17],[12,-30,20,-30],[43,-23,37,-22],[44,-10,38,-10],[24,32,20,42],[49,41,49,55]]){
    const sal=x>40&&y<0;
    trocas.push(fluxo(a,sal?'Reabsorção de sais':'Reabsorção para o sangue',[[x,y,4],[(x+X)/2,(y+Y)/2,7],[X,Y,4]],sal?0x98ef8e:0x61f4ff,1.38,3,5,true));
  }
  const secreta=fluxo(a,'Secreção tubular',[[25,52,1],[34,46,4],[36,36,4]],0xe78bff,1.55,4,6,true);
  macro.traverse(o=>{if(o.isMesh&&/Artéria renal|Veia renal|cava inferior|Aorta/.test(o.name)){
    o.material.transparent=true;o.material.opacity=.42;o.material.depthWrite=false;
  }});
  const macroS=[];
  for(const d of [-1,1]){
    const y=d===1?1101:1087;
    macroS.push(fluxo(macro,'Entrada arterial',[[5,1155,-21],[5,y+13,-6],[d*22,y+11,-4],[d*52,y+6,-5]],0xffaf9b,3,8,3,true));
    macroS.push(fluxo(macro,'Retorno venoso',[[d*52,y-2,-3],[d*30,y-1,0],[-6,y+1,-3],[-6,1155,-13]],0xace0ff,3,9,3,true));
    const ure=[[d*54,y,-4],[d*37,y-19,3],[d*33,1021,11]];
    tubo(macro,'Ureter',ure,3.3,0xf5c887,.4);
    macroS.push(corrente(macro,'Urina',ure,2.5,ouro,.78));
  }
  const tags=[lado('Arteríola aferente',-66,41,0),lado('Glomérulo',-40,31,4),lado('Cápsula de Bowman',-40,5,2),lado('Túbulo proximal',1,13,2),dir('Túbulo distal',35,36,1),dir('Ducto coletor',61,-16,2),lado('Alça de Henle',21,-57,1),dir('Vasos retos',31,-47,1)];
  const mover=(t,m)=>{
    if(m===2){macroS.forEach((fn,i)=>fn(t,0,1,i%3===2?s(t,.66,.88):1));return}
    sangue(t);ret(t,s(t,.069,.16));plasma(t);retorno(t);
    fluido(t,.13+.12*s(t,.12,.25));
    filtram.forEach(f=>f(t,0,1,s(t,.11,.19)));
    const limite=.225*s(t,.19,.406)+.477*s(t,.39,.61)+.298*s(t,.603,.787);
    filtrado(.9*t,0,limite);coluna(t,0,limite);
    coleta(t,0,s(t,.783,.93));coletor(t,0,s(t,.786,.931));
    trocas.forEach((f,i)=>f(t,0,1,s(t,[.31,.36,.458,.48,.553,.57,.65,.737][i],[.35,.40,.49,.51,.58,.60,.68,.77][i])));secreta(t,0,1,s(t,.59,.7));
  };
  return aula([[a,frontal([0,-1,0],135,245),tags],[a,frontal([-42,26,0],67,116),[lado('Aferente',-65,40,0),lado('Eferente',-61,17,2),dir('Glomérulo',-39,26,3),dir('Cápsula',-29,7,0)]],[macro,frontal([0,1090,0],167,341),[lado('Rim direito',-80,1105,1),dir('Rim esquerdo',76,1121,2),dir('Pelve renal',54,1100,-1),lado('Ureter',-32,1038,11)]]],mover,m=>m===2?'Vermelho · artéria    /    Azul · veia    /    Amarelo · urina':'Ciano · água e solutos    /    Lilás · secreção    /    Amarelo · filtrado');
}

export async function miccao(g,fem){
  const sistema=grupo(g),suporte=grupo(g),interno=grupo(g);
  await prepararCorpo();
  corpo(suporte,fem);aparecer(suporte,.105);
  rins(sistema);
  const saidas=[];
  const y=fem?862:892,z=fem?66:53;
  for(const d of [-1,1]){
    const a=d===1?1101:1087;
    const pts=[[d*54,a,-4],[d*37,a-19,3],[d*33,1021,11],[d*28,965,20],[d*19,y+28,z-16],[d*9,y+15,z-6]];
    const viaU=via(sistema,'Ureter',pts,3.75,0xe9ba90,0xac6b45,.42);
    const onda=corrente(sistema,'Urina no ureter',viaU.path,2.72,cores.urina,.87,{div:148,vel:2.65,borda:.036});
    saidas.push([onda,viaU]);
  }
  const be=grupo(sistema);be.position.set(0,y,z);
  const det=bola(be,'Músculo detrusor',[0,1,0],[1,1,1],0xe19686,.26);
  const ur=bola(be,'Urina armazenada',[0,1,0],[.9,.9,.9],0xe9a636,.82);
  const liquidoBexiga=molhar(ur,cores.urina,.69,.54);
  const parede=fibras(be,'Fibras do detrusor',[0,1,0],[1.01,1.01,1.01],0xfa946d,14,.62);
  const pts=fem?[[0,862,66],[0,846,63],[0,827,61],[0,817,59]]:[[0,892,53],[0,881,45],[0,863,43],[0,845,50],[0,844,85],[0,848,104],[0,839,115],[0,817,115],[0,792,114]];
  const fim=V(...pts.at(-1));
  if(!fem){
    bola(interno,'Próstata',[0,881,45],[16,11,13],0xc87667,.44);
    const p=eixoPeniano(interno);p.anima(0,'superficie');aparecer(p.raiz,.22);
  }else{
    canal(interno,'Vagina',[[0,815,37],[0,855,23],[0,890,5]],[9,12,14],[6,9,11],0xe28b8e,0xa05860,.42,[1,0,0]);
  }
  const ure=via(sistema,'Uretra',pts,3.7,0xe5a17d,0x91452f,.47,[1,0,0]);
  const esf=anel(sistema,'Esfíncter externo da uretra',fem?[0,842,62]:[0,862,43],[0,1,0],5.3,1.9,0xb04d56);
  const colo=anel(sistema,'Colo vesical',[0,y+1,z],[0,1,0],6.2,2,0xb96059);
  const jato=corrente(sistema,'Urina na uretra',ure.path,2.49,cores.urina,.88,{vel:3.42,faixas:6,div:160});
  const fora=[fim,fim.clone().add(V(0,-12,1.4)),fim.clone().add(V(0,-33,2.15))];
  const fluxoFora=corrente(sistema,'Micção',fora,u=>2.26-.59*u,0xffc754,.66,{vel:5.73,borda:.09,pulso:.095});
  const gotas=Array.from({length:5},(_,i)=>{
    const o=bola(sistema,'Urina',[0,0,0],1,ouro);
    const anima=molhar(o,0xffd466,.59);return {o,anima};
  });
  const geral=frontal([0,959,26],451,356,[.16,.05,1]);
  const corte=camera([0,fem?872:860,58],[1,.12,.10],fem?196:253,256);
  const foco=t=>[lado('Bexiga',0,y+21+17*janela(t,0,.5,.64,.93),z+11),dir('Colo vesical',0,y,z),lado('Esfíncter externo',0,fem?842:862,fem?62:43),dir(fem?'Vagina':'Próstata',0,fem?838:882,fem?29:42),lado('Uretra',0,fem?825:828,fem?61:114),dir('Meato uretral',0,fim.y,fim.z)];
  const tags=[lado('Rim direito',-79,1108,0),dir('Rim esquerdo',73,1120,3),lado('Ureter',-33,1022,10),dir('Bexiga',0,y+25,z),lado('Uretra',0,fem?838:855,fem?62:50)];
  const v=aula([[null,geral,tags],[null,corte,foco],[null,frontal([0,980,48],596,530,[.25,.07,1]),tags]],(t,m)=>{
    suporte.visible=m===2;interno.visible=m===1;
    const q=curvas.urina[1](t),solta=janela(t,.514,.627,.928,.977);
    be.scale.set(21+21*q,14+23*q,17+18*q);
    det.material.opacity=.225+.13*solta;halo(det,solta,0xff623d,.51);
    parede(t,solta);liquidoBexiga(t,.65+.08*q);
    ur.scale.set(.894+.042*q,.88+.055*q,.89+.045*q);ur.position.y=ur.scale.y+.055;
    esf.scale.setScalar(.53+.65*solta);colo.scale.setScalar(.56+.8*solta);
    for(const o of [esf,colo])halo(o,1-solta);
    for(let i=0;i<saidas.length;i++){
      const [liquido,tb]=saidas[i],u=(t*3.46+i*.32)%1.34-.16;
      liquido(t,u-.105,u+.105);tb.onda(u,.079,.54,.23);
    }
    ure.onda(.48,1.7,0,-.53+.55*solta);
    const k=janela(t,.598,.645,.891,.953);
    jato(t,s(t,.89,.951),s(t,.598,.71),k);
    fluxoFora(t,s(t,.935,.972),s(t,.71,.755),janela(t,.698,.763,.884,.964));
    gotas.forEach(({o,anima},i)=>{
      const u=fase(t,.913+.009*i,.959+.009*i),r=1.29*Math.sin(pi*u)**.44;
      o.visible=r>.04;
      o.position.copy(fim).add(V(.48*Math.sin(i*23)*u,-33*u*u,2.1*u));
      o.scale.set(r*.81,r*(1.8-.65*u),r*.84);anima(t+i);
    });
  },'Amarelo · percurso da urina desde a pelve renal até o exterior');
  return v;
}

export async function evacuacao(g,fem){
  const a=grupo(g),base=grupo(g);await prepararCorpo();corpo(base,fem);aparecer(base,.12);
  const pontos=[[72,966,10],[54,945,11],[26,947,11],[1,932,0],[0,910,-19],[0,890,-24],[0,869,-20],[0,841,-41],[0,821,-56]];
  const p=curva(pontos);
  const reto=via(a,'Cólon sigmoide e reto',pontos.slice(0,7),[11,13,13,14,16,18,13],0xc37469,0x8a414d,.42,[.83,0,.56]);
  const anal=via(a,'Canal anal',pontos.slice(6,8),[10,9],0xd78779,0x964647,.50,[1,0,0]);
  const an1=anel(a,'Esfíncter anal interno',[0,857,-30],[0,25,21],8.9,2.9,0xd67872);
  const an2=anel(a,'Esfíncter anal externo',[0,849,-37],[0,25,21],10.1,3.35,0xa54c56);
  const pub=tubo(a,'Músculo puborretal',[[-16,881,27],[-14,874,-19],[0,870,-35],[14,874,-19],[16,881,27]],4.67,0xbf525b);
  const massa=pacote(a,'Fezes',p,0x9b603d,8,24,.195);
  const conteudo=fluxo(a,'Movimento de massa',pontos.slice(0,4),0xffc37a,2.9,6,2.5,true);
  const amp=bola(a,'Ampola retal',[0,890,-23],[16,22,16],0xe4826d,.17);
  const pel=grupo(a);
  bola(pel,'Bexiga urinária',[0,fem?889:919,fem?67:55],[27,21,20],0x5ab7bd,.48);
  if(fem)canal(pel,'Vagina',[[0,815,37],[0,855,22],[0,892,3]],[10,11,13],[7,8,10],0xcd7a85,0xa04b56,.4,[1,0,0]);
  else bola(pel,'Próstata',[0,882,43],[13,12,13],0xd37870,.75);
  const tags=[dir('Sigmoide',36,947,10),dir('Reto',0,900,-22),lado('Puborretal',11,875,-9),lado('Esfíncter interno',8,857,-30),dir('Esfíncter externo',10,849,-37),dir('Ânus',0,841,-41)];
  return aula([[null,camera([9,895,-10],[.93,.18,.64],193,270),tags],[null,camera([0,865,-20],[1,.07,.13],114,153),tags.slice(2)],[null,camera([0,891,16],[1,.12,.44],316,347),tags]],(t,m)=>{
    base.visible=m===2;pel.visible=m===2;
    const solta=curvas.evacuar[1](t),int=janela(t,.31,.42,.9,.985);
    const passa=.043+.57*s(t,.01,.35)+.525*s(t,.552,.927);
    p.points[6].z=-20-10*solta;p.updateArcLengths();
    massa(passa,(1+.26*janela(t,.27,.36,.56,.76))*(1-s(t,.9,.962)));
    conteudo(t,0,1,1-s(t,.22,.36));
    amp.scale.set(14+6*janela(t,.19,.35,.54,.77),22,15+4*janela(t,.21,.35,.54,.74));
    reto.onda(passa*1.28,.091,.30,.25,u=>-10*solta*s(u,.76,1));
    anal.onda(.5,2,0,-.64+.94*solta,u=>-10*solta*(1-u));
    const eixo=V(0,28,21-10*solta).normalize();
    for(const esf of [an1,an2])esf.quaternion.setFromUnitVectors(V(0,0,1),eixo);
    an1.position.z=-29-5.7*solta;an2.position.z=-35-2.85*solta;
    halo(an1,1-int);halo(an2,1-solta);halo(pub,1-solta);
    pub.position.z=-10*solta;pub.position.y=-3*solta;pub.scale.x=1+.19*solta;
    an1.scale.setScalar(.63+.73*int);an2.scale.setScalar(.59+.72*solta);
  },'O corte destaca o reto, o canal anal e os dois esfíncteres.');
}
