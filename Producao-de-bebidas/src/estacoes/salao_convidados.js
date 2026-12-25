import {prepararDescarte,alvoDescarte,soltarDescarte,animarDescarte,guardarDescarte} from './descarte_visitantes.js';
import {criarCaminhosArea,passoPessoa} from './caminhos_mercado.js';
import * as THREE from '../../vendor/three.module.js';
import { grupo } from '../render/kit.js';
import { pessoa3D } from './pessoas_vinicola.js';
import { lotearVisitante } from './lotes_campus.js';

const PI=Math.PI, TAU=2*PI;
const assento=(x,z,i,j)=>{const a=i*PI*.5+.785+(j%2)*.19;return [x+Math.sin(a)*.85,0,z+Math.cos(a)*.85,a];};
// Coordenadas relativas à raiz de montarSalaoFestas, centrada no pátio.
export const POSTOS_CONVIDADOS_SALAO={
  violao:[-4,.36,5.91,0],teclado:[-2.82,.36,6.72,0],bateria:[-.92,.36,7.05,0],cantar:[-5.14,.36,5.91,0],
  danca1:[-1.11,.018,2.50,-.94],danca2:[.15,.018,3.26,2.1],
  churrasco:[5.57,0,4.52,PI],bar:[1.48,0,-.59,PI/2],
  repouso:[4.31,.30,-5.12,PI],nadar:[4.91,-.25,-.09,0],
  mesa1:assento(-5.71,-4.49,1,0),mesa2:assento(-5.71,-4.49,3,0),
  ouvir:[-.88,0,.63,PI],conversa:[-.05,0,.60,1.51],
};
const convidados=[
  ['violao','Rafael','tocar-violao'],['teclado','Joana','tocar-teclado'],['bateria','Caio','tocar-bateria'],
  ['cantar','Lia','cantar'],['danca1','Vinícius','dancar'],['danca2','Aline','dancar'],
  ['churrasco','Sérgio','churrasco'],['bar','Clara','beber'],['repouso','Maurício','deitar'],
  ['nadar','Jéssica','nadar'],['mesa1','Talita','comer'],['mesa2','Diego','comer'],
  ['ouvir','Elisa','ouvir-musica'],['conversa','Leandro','conversar'],
];
const coresBebida={vinho:0x994264,cerveja:0xd68924,refrigerante:0xa6472f,cafe:0x563728,kombucha:0xe08a54,
  cachaca:0xd4c899,gim:0xa2c8b5,hidromel:0xd7aa51,mista:0xd58060};
const coresComida={pao:0xb67b43,iogurte:0xe5d3cc,queijo:0xe0b96a,picles:0x849b55,chucrute:0xd3a861,
  leite_fermentado:0xe9d3bd,kefir:0xceae8e};
const fixo=(n,min,max)=>Math.max(min,Math.min(max,n));
const onda=(n,p=0)=>.5+.5*Math.sin(n+p);

export function montarConvidadosSalao(pai,{s,postos=POSTOS_CONVIDADOS_SALAO,visivel=null,colisoes=[]}={}){
  const pontos={...POSTOS_CONVIDADOS_SALAO,...postos};
  const raiz=grupo('Convidados e músicos animados do salão');
  raiz.visible=false;pai.add(raiz);
  const tabela=[],geos=[],materiais=[],pos=new THREE.Vector3(),dist=new THREE.Vector3();
  let chave=null,tempoEvento=null,mapaDescarte=null;
  const geo={box:new THREE.BoxGeometry(1,1,1),bola:new THREE.SphereGeometry(1,10,7),cil:new THREE.CylinderGeometry(1,1,1,12)};
  geos.push(...Object.values(geo));
  const mat=(cor,op={})=>{const x=new THREE.MeshStandardMaterial({color:cor,roughness:.64,...op});materiais.push(x);return x;};
  const madeira=mat(0x75523b),verniz=mat(0xba7947,{roughness:.34}),marfim=mat(0xeee0bf),escuro=mat(0x392d29);
  const metal=mat(0xc7cbc4,{metalness:.42}),borracha=mat(0x34524f),prato=mat(0xd9dcca);
  const vidro=mat(0xcbe6e6,{transparent:true,opacity:.35,depthWrite:false,roughness:.18});
  const bebida=mat(coresBebida.vinho),comida=mat(coresComida.pao);
  const espuma=mat(0xd0f1ee,{transparent:true,opacity:.19,depthWrite:false,side:THREE.DoubleSide});
  const pulsoGeo=new THREE.RingGeometry(.11,.143,14);geos.push(pulsoGeo);
  function p(pai,tipo,material,x,y,z,w,h,d,rz=0,rx=0){
    const m=new THREE.Mesh(geo[tipo],material);
    m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.set(rx,0,rz);
    m.userData.ignorarRaio=true;m.castShadow=false;m.receiveShadow=false;pai.add(m);return m;
  }
  function violao(){
    const g=grupo('Violão acústico em uso');
    p(g,'bola',verniz,.18,0,0,.212,.255,.050,-.35);
    p(g,'bola',verniz,.02,.13,.001,.185,.19,.049,-.35);
    p(g,'cil',escuro,.025,.105,-.055,.062,.013,.063,0,PI/2);
    p(g,'cil',marfim,.025,.105,-.050,.069,.005,.069,0,PI/2);
    p(g,'box',escuro,-.23,.25,-.012,.52,.093,.071,-.54);
    p(g,'box',madeira,-.467,.395,-.024,.14,.116,.070,-.55);
    for(let k=0;k<4;k++)p(g,'box',metal,-.07,.16+k*.015,-.064,.71,.004,.004,-.54);
    for(let k=0;k<3;k++)p(g,'bola',metal,-.49+k*.04,.43-k*.023,-.027,.023,.023,.028);
    g.position.set(-.05,.97,-.24);return g;
  }
  function baqueta(){
    const g=grupo('Baqueta da bateria');
    p(g,'cil',marfim,0,-.006,-.11,.011,.335,.011,0,PI/2);
    p(g,'bola',madeira,0,-.005,-.276,.015,.015,.021);
    return g;
  }
  function microfone(){
    const g=grupo('Microfone na mão');
    p(g,'cil',borracha,0,.044,-.025,.035,.165,.035,0,.20);
    p(g,'bola',metal,0,.127,-.015,.052,.056,.049);
    return g;
  }
  function pegador(){
    const g=grupo('Pegador da churrasqueira');
    for(const sinal of [-1,1]){
      p(g,'box',metal,sinal*.019,0,-.126,.014,.016,.31,sinal*.023);
      p(g,'box',metal,sinal*.022,.006,-.281,.033,.022,.047);
    }
    p(g,'box',borracha,0,0,.001,.072,.031,.073);return g;
  }
  function copo(){
    const g=grupo('Copo do pedido do bar');
    p(g,'cil',vidro,0,.016,0,.090,.218,.090);
    p(g,'cil',bebida,0,-.013,0,.071,.136,.071);
    p(g,'cil',prato,0,.118,0,.092,.012,.092);
    p(g,'box',marfim,.023,.137,0,.012,.238,.012,-.19);return g;
  }
  function garfoComPorcao(){
    const g=grupo('Talher e pequena porção');
    p(g,'box',metal,0,0,-.067,.015,.016,.188);
    p(g,'box',comida,0,.025,-.164,.066,.050,.064,.23);return g;
  }
  function nivelAtivo(ator,posicao,angulo){
    const n=ator.pivo;n.position.set(posicao[0],posicao[1],posicao[2]);n.rotation.set(0,angulo,0,'YXZ');
  }
  const hash=(texto,i)=>{let n=73861+i*71983;for(const c of texto)n=Math.imul(n^c.charCodeAt(),16777619);return n>>>0;};
  function recriar(res,assinatura){
    limpar();
    for(const [i,[id,nome,acao]] of convidados.entries()){
      const ponto=pontos[id];if(!Array.isArray(ponto)||ponto.length<4)continue;
      const seed=hash(assinatura,i);
      const atorPessoa={nome,semente:seed,aparencia:acao==='nadar'?{idade:0,silhueta:1}:undefined};
      const npc=pessoa3D(atorPessoa,'convidado'),pivo=grupo(nome+' · '+acao);
      pivo.add(npc.raiz);raiz.add(pivo);pivo.rotation.order='YXZ';
      npc.raiz.userData.papel='convidado-salao';
      npc.raiz.userData.acaoSalao=acao;
      npc.raiz.userData.reservaSalao=res.id;
      const ator={id,npc,pivo,lote:lotearVisitante(npc.raiz),acao,i,ponto,fase:(seed%4096)*.00153,ritmo:.91+(seed%19)*.010,pose:{},mao:null,esquerda:null};
      nivelAtivo(ator,ponto,ponto[3]);
      if(acao==='beber')ator.mao=copo();
      if(acao==='comer')ator.mao=garfoComPorcao();
      if(acao==='churrasco')ator.mao=pegador();
      if(acao==='cantar')ator.mao=microfone();
      if(acao==='tocar-bateria'){ator.mao=baqueta();ator.esquerda=baqueta();}
      if(ator.mao)npc.raiz.add(ator.mao);
      if(ator.esquerda)npc.raiz.add(ator.esquerda);
      if(acao==='tocar-violao'){ator.instrumento=violao();npc.raiz.add(ator.instrumento);}
      if(acao==='nadar'){
        ator.marola=[];
        for(let j=0;j<2;j++){
          const r=new THREE.Mesh(pulsoGeo,espuma);r.rotation.x=-PI/2;
          r.userData.ignorarRaio=true;raiz.add(r);ator.marola.push(r);
        }
      }
      tabela.push(ator);
    }
    chave=assinatura;
    bebida.color.setHex(coresBebida[res.bebida]??0xa56b45);
    comida.color.setHex(coresComida[res.comida]??0xa97250);
  }
  function sincronizar(){
    const res=s?.salaoFestas?.ativo;
    if(!res){if(tabela.length)limpar();chave=null;tempoEvento=null;raiz.visible=false;return null;}
    const assinatura=(res.dia??s.dia)+':'+res.id;
    if(chave!==assinatura){recriar(res,assinatura);tempoEvento=null;}
    return res;
  }
  function limpar(){
    for(const a of tabela){
      guardarDescarte(a.descarte);
      a.mao?.removeFromParent();a.esquerda?.removeFromParent();a.instrumento?.removeFromParent();
      a.marola?.forEach(r=>r.removeFromParent());a.lote.descartar();a.npc.dispose();a.pivo.removeFromParent();
    }
    tabela.length=0;
  }
  function segurar(ator,obj,direita,ang=0){
    const pulso=direita?ator.npc.ancoraMaoDireita:ator.npc.ancoraMaoEsquerda;
    if(!pulso){obj.visible=false;return;}
    obj.visible=true;
    pulso.localToWorld(pos.set(0,-.041,-.035));
    ator.npc.raiz.worldToLocal(pos);obj.position.copy(pos);
    obj.rotation.set(ang,0,direita?-.21:.25);
  }
  const alvoD=new THREE.Vector3(),alvoE=new THREE.Vector3();
  const DEDILHAR={rolo:1.0,punho:-.25,fechar:.34},ACORDE={rolo:.5,punho:.2,fechar:.62},TECLAS={rolo:2.9,punho:-.18,fechar:.22},BAQUETA={rolo:2.3,punho:-.1,fechar:.8},MICROFONE={rolo:.9,punho:0,fechar:.82};
  function atuar(a,anim,t){
    const {ponto,npc,pivo,acao,ritmo,fase,pose,i}=a;
    let maos=null;
    // Pontos em metros a partir dos pés do músico (o palco e os instrumentos têm lugar fixo).
    const naMao=(v,x,y,z)=>pivo.localToWorld(v.set(x,y,z));
    const [x,y,z,yaw]=ponto,q=t*ritmo+fase;
    const direita=(ax,az,co,de=0.26)=>{pose.ativaD=true;pose.dx=ax;pose.dz=az;pose.de=co;pose.dg=de;};
    const esquerda=(ax,az,co,de=0.26)=>{pose.ativaE=true;pose.ex=ax;pose.ez=az;pose.ee=co;pose.eg=de;};
    pose.ativaD=pose.ativaE=pose.sorrir=pose.boca=false;
    pose.inclinar=pose.pender=pose.assentir=pose.inclinarCabeca=0;
    pivo.position.set(x,y,z);pivo.rotation.set(0,yaw,0,'YXZ');
    let velocidade=0,gesto=null,gole,assento,comer,maoAng=0,olhar=0,personalizada=true;
    switch(acao){
    case 'tocar-violao': {
      // A mão direita sobe e desce pelas cordas; a esquerda muda de casa no braço a cada dois tempos.
      const levada=Math.sin(q*8),casa=[.25,.62,.44,.8][Math.floor(q*.9)%4];
      a.casa=(a.casa??casa)+(casa-(a.casa??casa))*(1-Math.exp(-12*anim.dt));
      npc.raiz.updateWorldMatrix(true,false);
      npc.raiz.localToWorld(alvoD.set(.10-levada*.018,1.095+levada*.062,-.335));
      npc.raiz.localToWorld(alvoE.set(-.17-.30*a.casa,1.155+.18*a.casa,-.285));
      maos={alvoD,alvoE,jeitoD:DEDILHAR,jeitoE:ACORDE};
      pose.boca=false;pose.sorrir=onda(q*.4)>.5;
      pose.pender=Math.sin(q*2.7)*.051;pose.assentir=onda(q*4)*.11;
      a.instrumento.rotation.z=Math.sin(q*2.7)*.037;
      break;
    }
    case 'tocar-teclado': {
      // Cada mão passeia pelo seu lado do teclado e aperta no tempo.
      pivo.updateWorldMatrix(true,false);
      naMao(alvoD,.20+Math.sin(q*1.1)*.11,.845+onda(q*9)**3*.035,-.285);naMao(alvoE,-.19+Math.sin(q*.7+2)*.08,.845+onda(q*4.5,1)**3*.035,-.285);
      maos={alvoD,alvoE,jeito:TECLAS};
      pose.inclinar=-.10;pose.assentir=.041*Math.sin(q*4);
      break;
    }
    case 'tocar-bateria': {
      // Esquerda na caixa, direita no surdo; a cada frase, um ataque no prato.
      const d=onda(q*8.6)**2,e=onda(q*4.3,2.9)**2,frase=(q*8.6/(Math.PI*2))%8,prato=frase>6&&frase<8?Math.sin((frase-6)*Math.PI/2)**2:0;
      a.prato=(a.prato??0)+(prato-(a.prato??0))*(1-Math.exp(-14*anim.dt));
      pivo.updateWorldMatrix(true,false);
      naMao(alvoD,.38+.06*a.prato,.60+d*.13+.30*a.prato,-.235-.10*a.prato);naMao(alvoE,-.06,.60+e*.15,-.225);
      maos={alvoD,alvoE,jeito:BAQUETA};
      assento=.49;pose.assentir=.09*Math.sin(q*4.3);pose.inclinar=-.05;maoAng=-.10+.62*d;a.angE=-.10+.62*e;
      break;
    }
    case 'cantar': {
      npc.raiz.updateWorldMatrix(true,false);
      npc.raiz.localToWorld(alvoD.set(.055,1.43+Math.sin(q*1.3)*.012,-.30));maos={alvoD,jeitoD:MICROFONE};
      const f=onda(q*3.2);
      esquerda(.23+.59*f,-.20-.23*f,.62+.30*f,.13);
      pose.boca=Math.sin(q*15)>.0;pose.assentir=Math.sin(q*2.1)*.07;pose.sorrir=true;
      maoAng=-.22;break;
    }
    case 'dancar': {
      const f=q*3.6,op=onda(q*6.2),cx=Math.sin(f)*.21,cz=Math.cos(f)*.14;
      pivo.position.set(x+cx,y+Math.abs(Math.sin(f*1.8))*.025,z+cz);
      pivo.rotation.y=yaw+Math.sin(f*.52)*.37;
      velocidade=(.42+op*.35);
      direita(.39+.67*onda(f),.32+.22*onda(f,1),.55+.35*op);
      esquerda(.38+.71*onda(f,2.9),-.36-.24*onda(f,1.9),.52+.34*(1-op));
      pose.pender=Math.sin(f)*.08;pose.assentir=Math.sin(f*2)*.105;pose.sorrir=true;break;
    }
    case 'churrasco': {
      const f=onda(q*1.7),virar=onda(q*2.9)**4;
      direita(.78+f*.28,-.13+virar*.22,.38+f*.48,.77);
      esquerda(.26+.13*f,-.20,.46,.34);
      pose.assentir=.22-.13*f;pose.inclinar=.062+.045*f;maoAng=.13+virar*.73;
      break;
    }
    case 'beber': {
      const ciclo=(q+360)%4.6;
      if(ciclo<2.6){
        gole=THREE.MathUtils.smoothstep(ciclo,.10,.90)*(1-THREE.MathUtils.smoothstep(ciclo,1.54,2.22));
        maoAng=(gole??0)*.42;
      } else gesto=ciclo<3.5?'escutar':'conversar';
      olhar=Math.sin(q*.92)*.23;
      personalizada=false;break;
    }
    case 'deitar':
      pivo.rotation.x=PI/2-.095;
      npc.raiz.position.y=-.78;
      direita(.09,.32,.26);esquerda(.26,-.22,.52);
      pose.assentir=-.076+.044*Math.sin(q*.91);pose.inclinarCabeca=.07;
      break;
    case 'nadar': {
      const f=q*.67,bracadas=q*4.2;
      const vx=Math.cos(f)*.53,vz=-Math.sin(f)*1.78;
      pivo.position.set(x+Math.sin(f)*.53,y+.08+Math.sin(bracadas*2)*.028,z+Math.cos(f)*1.78);
      pivo.rotation.set(-PI/2+.06*Math.sin(bracadas),Math.atan2(-vx,-vz),.08*Math.sin(bracadas),'YXZ');
      npc.raiz.position.y=-.78;velocidade=.78;
      const d=onda(bracadas),e=onda(bracadas,PI);
      direita(.10+2.21*d,.31+.19*(1-d),.34+.65*(1-d));
      esquerda(.10+2.24*e,-.31-.16*(1-e),.31+.66*(1-e));
      pose.inclinarCabeca=Math.sin(bracadas)*.13;
      for(let j=0;j<a.marola.length;j++){
        const r=a.marola[j];
        r.position.set(pivo.position.x+(j?-1:1)*.265,y+.057,z+Math.cos(f)*1.78+.26*(j?Math.sin(bracadas):-Math.sin(bracadas)));
        r.scale.setScalar(.85+onda(bracadas,j*PI)*1.15);
      }
      break;
    }
    case 'comer': {
      assento=.443;
      const etapa=(q+390)%6.2;
      if(etapa<4.40){comer=npc.gestoComer(etapa);maoAng=-(comer?.mordida??0)*.22;}
      else gesto=(i+(Math.floor(q/6.2)))%2===0?'conversar':'escutar';
      personalizada=false;olhar=Math.sin(q*.72)*.16;
      break;
    }
    case 'ouvir-musica':
      olhar=Math.sin(q*.48)*.20;
      pose.assentir=.08+Math.sin(q*3.8)*.095;
      pose.pender=Math.sin(q*2.2)*.043;pose.inclinarCabeca=.07*Math.sin(q*.66);pose.sorrir=true;
      if(onda(q*.55)>.66){direita(.45,.33,.60);}
      break;
    case 'conversar': {
      const faseSocial=(t+1.2)%8.3;
      gesto=faseSocial<3.5?'conversar':faseSocial<5?'rir':'escutar';
      olhar=.25+Math.sin(q*.72)*.12;personalizada=false;break;
    }}
    const raio=Math.min(9,anim.raioDetalheNPC??8);
    npc.animar({...anim,raioDetalheNPC:raio,t:q},velocidade,false,
      {gesto,gole,assento,comer,olhar,animacaoFesta:personalizada?pose:null,...maos,emocao:pose.sorrir?'feliz':undefined,cadencia:ritmo});
    if(a.mao){
      a.mao.visible=acao!=='comer'||!!comer;
      if(a.mao.visible)segurar(a,a.mao,true,maoAng);
    }
    if(a.esquerda)segurar(a,a.esquerda,false,a.angE??0);
    // O rig muda de ordem ao trocar o LOD, mas o lote só pode preparar a malha do
    // humanoide; instrumentos e copos seguem separados no pulso.
    const filhos=npc.raiz.children;
    const modelo=filhos.findIndex(o=>o!==a.mao&&o!==a.esquerda&&o!==a.instrumento&&o.name!=='Malhas reunidas do convidado');
    if(modelo>0)[filhos[0],filhos[modelo]]=[filhos[modelo],filhos[0]];
    a.lote.aplicar();
  }
  function circularDescarte(a,anim,t,res){
    // Só o convidado que já tomou sua bebida: os demais mantêm os papéis originais.
    if(a.acao!=='beber'||a.descarteFeito||t<14+a.i*.21)return false;
    if(!mapaDescarte){
      const o=raiz.getWorldPosition(dist);
      const locais=colisoes.map(([x1,x2,z1,z2])=>[x1-o.x,x2-o.x,z1-o.z,z2-o.z]);
      mapaDescarte=criarCaminhosArea(locais,([x,z])=>x>-6.8&&x<3.0&&z>-5.65&&z<4.30,.19);
    }
    const {pivo,npc}=a,p=pivo.position;
    if(!a.descarte){
      a.descarte=prepararDescarte(s,'festas',npc,{tipos:['copo'],semente:hash(chave,92+a.i),
        mapa:mapaDescarte,chave:'festa:'+chave+':'+a.id,base:raiz,posicao:p,orientacao:pivo.rotation});
      if(!a.descarte){a.descarteFeito=true;return false;}
      a.descarteDesde=t;
      a.caminho=a.descarte.lixeira?.trajeto??[];
      a.parteDescarte=a.caminho.length?'ir':'descartar';
    }
    let vel=0,gesto=null,progresso=0;
    if(a.parteDescarte==='ir'&&t-a.descarteDesde>5){
      a.descarte.lixeira=null;a.caminho=[];a.parteDescarte='descartar';
    }
    if(a.parteDescarte==='ir'||a.parteDescarte==='voltar'){
      const destino=a.caminho?.[0],x=p.x,z=p.z;
      if(destino&&Math.hypot(destino[0]-x,destino[1]-z)<.075)a.caminho.shift();
      else if(destino){
        passoPessoa(p,destino,Math.min(anim.dt,.08)*1.37,tabela.map(g=>g.pivo.position),mapaDescarte);
        const dx=p.x-x,dz=p.z-z;vel=Math.hypot(dx,dz)/Math.max(.001,anim.dt);
        if(vel>.05)pivo.rotation.y=Math.atan2(-dx,-dz);
      }else if(a.parteDescarte==='voltar'){a.descarteFeito=true;return false;}
      else{a.parteDescarte='descartar';a.soltarDesde=t;}
    }
    if(a.parteDescarte==='descartar'){
      const ciclo=t-(a.soltarDesde??=t);
      const yaw=alvoDescarte(a.descarte);
      if(yaw!=null)pivo.rotation.y=yaw;
      gesto=a.descarte.lixeira?'comprar':'pegar';progresso=fixo(ciclo/.96,0,1);
      if(ciclo>=.63)soltarDescarte(a.descarte);
      if(ciclo>=1.03){
        guardarDescarte(a.descarte);
        a.caminho=mapaDescarte.buscar([p.x,p.z],[a.ponto[0],a.ponto[2]])??[];
        a.parteDescarte='voltar';a.voltaDesde=t;
      }
    }
    if(a.parteDescarte==='voltar'&&t-a.voltaDesde>5){a.descarteFeito=true;return false;}
    if(a.mao)a.mao.visible=false;
    npc.animar(anim,vel,false,{gesto,acaoProgresso:progresso});
    if(a.parteDescarte==='descartar')animarDescarte(a.descarte,progresso);
    const filhos=npc.raiz.children,modelo=filhos.findIndex(o=>o!==a.mao&&o.name!=='Resíduo sendo descartado'&&o.name!=='Malhas reunidas do convidado');
    if(modelo>0)[filhos[0],filhos[modelo]]=[filhos[modelo],filhos[0]];
    a.lote.aplicar();
    return true;
  }
  function tick(anim){
    const res=sincronizar();
    if(!res||!anim?.camera?.position)return;
    const d2=raiz.getWorldPosition(dist).distanceToSquared(anim.camera.position);
    const noCampo=d2<24**2&&(visivel==null||visivel(anim,res));
    raiz.visible=noCampo;
    if(!noCampo||!(anim.dt>0))return;
    if(tempoEvento===null)tempoEvento=anim.t;
    const t=anim.t-tempoEvento;
    for(const a of tabela)if(!circularDescarte(a,anim,t,res))atuar(a,anim,t);
  }
  return {raiz,sincronizar,tick,dispose(){
    limpar();
    geos.forEach(g=>g.dispose());materiais.forEach(m=>m.dispose());raiz.removeFromParent();
  }};
}
