import * as T from '../../vendor/three.module.js';
import {agruparMalhasEstaticas} from './lotes_campus.js';

import {pausarMatrizesOcultas} from './visibilidade_interiores.js';
import {montarBlocoCarnaval} from './bloco_carnaval.js';
import {montarMulaFestiva} from './mula_festiva.js';
import {refinarEnfeite} from './refino_festivo.js';

const LOCAIS=[[-27.7,12.88],[-17.15,12.9],[-2,12.92],[9.14,12.89],[25.45,12.91],[36.05,12.91]];
const CAMINHO_NPC={natal:[11.7,7.79,1.30],halloween:[9.15,7.03,1.10],pascoa:[-9.2,7.10,.86],
  carnaval:[22.25,11.41,0],'ano-novo':[32.35,9.02,.94]};
const NOMES={natal:'Papai Noel',halloween:'Mula sem Cabeça',pascoa:'Coelho da Páscoa',
  carnaval:'Bloco da Colheita','ano-novo':'Guardião da Virada'};
const TAU=Math.PI*2;

export function montarFestaNoMapa(pai,id){
  const raiz=new T.Group();raiz.name='Campus em festa · '+id;pai.add(raiz);
  const geo={bola:new T.SphereGeometry(1,10,8),cubo:new T.BoxGeometry(1,1,1),
    tubo:new T.CylinderGeometry(1,1,1,10),cone:new T.ConeGeometry(1,1,12),
    anel:new T.TorusGeometry(1,.091,6,24)};
  const mats=new Map(), extras=new Set(), colisoes=[], zonas=[], cintilam=[], enfeitesAnim=[];
  function mat(c,luz){
    const k=c+':'+luz;
    if(!mats.has(k))mats.set(k,luz?new T.MeshBasicMaterial({color:c,toneMapped:false}):
      new T.MeshStandardMaterial({color:c,roughness:.72}));
    return mats.get(k);
  }
  function p(g,t,c,x,y,z,w,h,d,rx=0,ry=0,rz=0,luz=false){
    const o=new T.Mesh(geo[t],mat(c,luz));o.position.set(x,y,z);o.scale.set(w,h,d);
    o.rotation.set(rx,ry,rz);o.userData.ignorarRaio=true;g.add(o);return o;
  }
  const ball=(...a)=>p(a[0],'bola',...a.slice(1));
  const box=(...a)=>p(a[0],'cubo',...a.slice(1));
  const tube=(...a)=>p(a[0],'tubo',...a.slice(1));
  const cone=(...a)=>p(a[0],'cone',...a.slice(1));
  const ring=(...a)=>p(a[0],'anel',...a.slice(1));
  const group=(pai,n,x=0,y=0,z=0)=>{const g=new T.Group();g.name=n;g.position.set(x,y,z);pai.add(g);return g;};
  function liga(g,a,b,r,c){
    const v=new T.Vector3(...a),w=new T.Vector3(...b);
    const len=v.distanceTo(w);const m=tube(g,c,...v.clone().lerp(w,.5).toArray(),r,len,r);
    m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),w.sub(v).normalize());return m;
  }
  function forma(g,cor,pontos,x,y,z,esc=1){
    const shape=new T.Shape();pontos.forEach(([a,b],i)=>i?shape.lineTo(a,b):shape.moveTo(a,b));shape.closePath();
    const geom=new T.ExtrudeGeometry(shape,{depth:.025,bevelEnabled:false});extras.add(geom);
    const o=new T.Mesh(geom,mat(cor));o.position.set(x,y,z);o.scale.setScalar(esc);
    o.userData.ignorarRaio=true;g.add(o);return o;
  }
  const estrela=Array.from({length:10},(_,i)=>{const a=i*Math.PI/5,r=i%2?.43:1;return [Math.sin(a)*r,Math.cos(a)*r]});
  function boiao(g,x,z,s,c1,c2){
    for(let i=0;i<8;i++){const a=i*TAU/8;ball(g,i%2?c1:c2,x+Math.cos(a)*s*.41,s*.70,z+Math.sin(a)*s*.41,s*.64,s*.70,s*.64);}
    tube(g,0x516132,x,s*1.47,z,.054,s*.33,.05,0,0,-.23);
    for(const j of [-1,1])cone(g,0xffcf73,x+j*s*.30,s*.83,z+s*.881,s*.21,s*.28,s*.115,0,0,j*.3,true);
    box(g,0x46201c,x,s*.53,z+s*.959,s*1.07,s*.145,s*.078);
    for(const j of [-1,0,1])box(g,0xffaa47,x+j*s*.30,s*.49,z+s*.995,s*.13,s*.09,s*.047,0,0,0,true);
  }
  function pacote(g,c,x,z,w,h,d){
    box(g,c,x,h/2,z,w,h,d);box(g,0xffde99,x,h/2+.002,z,w*.16,h+.005,d+.008);
    box(g,0xffde99,x,h/2+.003,z,w+.009,h+.008,d*.14);
    for(const s of [-1,1])ring(g,0xf8c774,x+s*w*.119,h+.055,z,w*.146,.074,w*.16, .12,0,s*.32);
  }
  function poste(g,x,z,h,col=0x594a3a){
    tube(g,0x7a6d60,x,.07,z,.175,.14,.175);
    tube(g,col,x,h/2,z,.045,h,.045);
    ball(g,0xd6aa65,x,h+.018,z,.069,.066,.069);
  }
  function lamp(g,x,y,z,c,h=.19){
    box(g,0x564432,x,y,z,.17,h,.17);
    box(g,c,x,y,z,.132,h*.79,.176,0,0,0,true);
    box(g,c,x,y,z,.176,h*.79,.132,0,0,0,true);
    cone(g,0x564432,x,y+h*.66,z,.14,h*.40,.14,0,Math.PI/4);
    box(g,0x564432,x,y-h*.49,z,.195,.037,.195);
  }
  function festao(g,cores,{luzes=false,h=1.66}={}){
    for(const s of [-1,1])poste(g,s*.86,0,h);
    let a=[-.86,h,0];
    for(let i=1;i<=12;i++){
      const f=i/12,b=[-.86+f*1.72,h-Math.sin(f*Math.PI)*.23,0];
      liga(g,a,b,.011,0x62653d);a=b;
      if(i===12)break;
      if(luzes){liga(g,b,[b[0],b[1]-.062,0],.016,0x574a3f);
        ball(g,cores[i%cores.length],b[0],b[1]-.085,0,.05,.064,.05,0,0,0,true);}
      else forma(g,cores[i%cores.length],[[-.50,0],[.50,0],[.5,-.8],[0,-.59],[-.5,-.8]],b[0],b[1],.012,.137).rotation.z=Math.cos(f*TAU)*.15;
    }
  }
  function flores(g,x,z,cor){
    liga(g,[x,0,z],[x+.032,.29,z],.012,0x4f713b);
    for(let j=0;j<5;j++)ball(g,cor,x+.032+Math.sin(j*TAU/5)*.049,.29,z+Math.cos(j*TAU/5)*.049,.035,.019,.035);
    ball(g,0xffcf67,x+.032,.311,z,.027,.022,.026);
    ball(g,0x668452,x-.04,.11,z,.072,.018,.03,0,0,.23);
  }
  function decorar(g,i){
    if(id==='natal'){
      if(i%2===0){
        festao(g,[0xffbd65,0xee5749,0xb0ffbe,0xe4e7fa],{luzes:true});
        for(const s of [-1,1])pacote(g,s===1?0xb03439:0x386746,s*.74,.21,.29,.26,.26);
      }else{
        for(const s of [-1,1]){
          poste(g,s*.53,0,.81,0x255742);lamp(g,s*.53,.89,0,0xffce83,.24);
          ring(g,0x2b674b,s*.53,.61,.12,.152,.152,.15);
          ball(g,0xbc303b,s*.53,.47,.14,.056,.04,.04);
        }
        pacote(g,0xae343e,0,.18,.36,.28,.29);
      }
    }else if(id==='halloween'){
      if(i%2===0){boiao(g,-.47,0,.31,0xe57028,0xeb8c30);boiao(g,.11,.21,.21,0xf39335,0xd76623);poste(g,.67,0,1.03,0x43304c);lamp(g,.67,1.12,0,0xd585ec,.24);}
      else{
        for(const s of [-1,1]){
          poste(g,s*.54,0,.81,0x453a52);lamp(g,s*.54,.90,0,0xff9155,.20);
        }
        boiao(g,0,.12,.25,0xe89125,0xc85826);
      }
    }else if(id==='pascoa'){
      if(i%2===0)festao(g,[0xe998ae,0x8bbf9c,0xffdf81,0xab9fd4]);
      for(let a=0;a<4;a++)flores(g,-.7+a*.23,-.01+(a%2)*.21,a%2?0xf5b7cb:0xfff2d4);
      const x=i%2===0?.53:.34;
      tube(g,0xac7650,x,.102,.15,.248,.203,.221);
      ring(g,0xdbac71,x,.201,.15,.24,.22,.18,Math.PI/2);
      ring(g,0xc2905d,x,.26,.154,.22,.215,.21);
      for(const j of [-1,0,1]){
        ball(g,[0xf6a9be,0xfad772,0x9dc8ab][j+1],x+j*.128,.253+(j===0?.035:0),.15,.072,.113,.072,0,0,j*-.18);
        ball(g,0xffefce,x+j*.128,.25+(j===0?.035:0),.15,.073,.023,.073,0,0,j*-.18);
      }
    }else if(id==='carnaval'){
      if(i%2===0)festao(g,[0xdb559c,0x31bfb2,0xf5bb49,0x9460c6]);
      for(let j=0;j<3;j++){
        const x=(j-1)*.40,h=.27+j*.09;
        tube(g,[0x2b9d93,0xb14483,0xe8a239][j],x,h/2,.20,.139,h,.139);
        for(const y of [.023,h-.019])tube(g,0xf7cf77,x,y,.20,.155,.03,.155);
        tube(g,0xfff3da,x,h+.009,.20,.138,.022,.138);
        for(let k=0;k<6;k++){const a=k*TAU/6,b=a+.25;
          liga(g,[x+Math.cos(a)*.143,.034,.20+Math.sin(a)*.143],[x+Math.cos(b)*.143,h-.02,.20+Math.sin(b)*.143],.009,0xf8d483);}
      }
    }else{
      if(i%2===0)festao(g,[0xffe4a9,0xfff1d5,0xfac06a],{luzes:true});
      for(let j=0;j<3;j++){
        const x=(j-1)*.46,h=[.63,.42,.67][j];
        poste(g,x,.18,h,0x836c42);lamp(g,x,h+.072,.18,0xffe3ac,.18);
        const o=forma(g,0xe4b955,estrela,x,h+.276,.18,.103);
        liga(g,[x,h+.18,.18],[x,h+.24,.18],.011,0xd7a94f);
        cintilam.push([o,i+j]);
      }
    }
  }
  const kit={T,group,ball,box,tube,cone,ring,liga,forma};
  for(const [i,[x,z]] of LOCAIS.entries()){
    const g=group(raiz,'Enfeites · trecho '+(i+1),x,-.06,z);
    g.rotation.y=Math.PI;decorar(g,i);
    const update=refinarEnfeite(g,id,i,kit);
    if(typeof update==='function')enfeitesAnim.push([g,update]);
    colisoes.push([x-.97,x+.97,z-.40,z+.28]);zonas.push(g);pausarMatrizesOcultas(g);
    const objetos=[];g.traverse(o=>{if(o.isMesh&&!cintilam.some(([c])=>c===o))objetos.push(o)});
    agruparMalhasEstaticas(objetos,{bloquearRaio:true});
  }

  const [nx,nz,raio]=CAMINHO_NPC[id],npc=group(raiz,NOMES[id],nx,-.055,nz);
  npc.userData.personagemSazonal=id;pausarMatrizesOcultas(npc);
  const bloco=id==='carnaval'?montarBlocoCarnaval(npc,kit):null;
  const mula=id==='halloween'?montarMulaFestiva(npc,kit):null;
  const corpo=bloco||mula?null:group(npc,'Corpo'), membros=[];
  let cesto=null, rosto=null, orelhas=[], saco=null, presente=null, ovoCesto=null, ovoMao=null, lanterna=null;
  const brilhoOlhos=[];

  // Perfis elípticos compartilham as normais da malha. Os cortes seguem
  // cintura, ombro e gola, sem depender de esferas sobrepostas.
  function perfil(g,nome,cor,aneis,n=24){
    const P=[],I=[];
    for(const [j,[y,rx,rz,x=0,z=0]] of aneis.entries())for(let k=0;k<n;k++){
      const ang=k*TAU/n;
      P.push(x+Math.sin(ang)*rx,y,z+Math.cos(ang)*rz);
      if(j){
        const b=j*n+k,a=b-n,d=j*n+(k+1)%n,c=d-n;
        I.push(a,c,b,c,d,b);
      }
    }
    for(let k=1;k<n-1;k++){I.push(0,k+1,k);const a=(aneis.length-1)*n;I.push(a,a+k,a+k+1);}
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setIndex(I);geo.computeVertexNormals();
    extras.add(geo);
    const m=new T.Mesh(geo,mat(cor));m.name=nome;m.userData.ignorarRaio=true;g.add(m);return m;
  }
  if(corpo){
    const natal=id==='natal',coelho=id==='pascoa';
    const veste=natal?0xa92731:coelho?0x5e937d:0xf1e7d4, claro=natal?0xffeddb:coelho?0xf4e2d2:0xe4b755,
      pele=coelho?0xf0ddcc:natal?0xe3a27c:0x724c3f, calca=natal?0x8c2432:coelho?0xd7bba7:0xd8cebb,
      sapato=coelho?0xf0dbd2:0x34303c;
    const w=natal?.33:coelho?.255:.258;
    if(natal){
      perfil(corpo,'Casaco de veludo encorpado',veste,[[.726,.217,.165],[.753,.239,.172],[.853,.260,.190],[.962,.315,.211],[1.076,.326,.212],[1.190,.294,.185],[1.293,.279,.146],[1.371,.192,.100],[1.405,.091,.086]]);
      perfil(corpo,'Barra felpuda',claro,[[.722,.215,.163],[.735,.230,.173],[.772,.243,.178],[.781,.239,.176]]);
    }else if(coelho){
      perfil(corpo,'Jardineira de sarja',veste,[[.735,.178,.138],[.786,.199,.158],[.911,.208,.175],[1.047,.217,.172],[1.187,.229,.147],[1.284,.211,.117],[1.375,.087,.078]]);
      perfil(corpo,'Quadril em sarja',0x4f816c,[[.695,.163,.113],[.720,.191,.135],[.769,.199,.147],[.795,.193,.143]]);
    }else{
      perfil(corpo,'Casaco de linho',veste,[[.724,.199,.135],[.756,.215,.148],[.865,.211,.155],[.990,.211,.165],[1.123,.234,.168],[1.267,.242,.145],[1.347,.178,.101],[1.391,.089,.075]]);
      perfil(corpo,'Barra do casaco',0xd7c3a6,[[.726,.199,.137],[.740,.210,.142],[.757,.216,.149]]);
    }
    tube(corpo,pele,0,1.428,0,.091,.19,.084);
    const cab=rosto=group(corpo,'Rosto',0,1.62,0);
    perfil(cab,natal?'Rosto com maxilar e maçãs':coelho?'Contorno do focinho':'Rosto com maxilar e têmporas',pele,[
      [-.203,.034,.055,0,-.006],[-.177,.108,.106,0,-.023],[-.116,.153,.137,0,-.022],
      [-.056,.177,.159,0,-.018],[.022,.183,.164,0,-.016],[.097,.178,.150,0,-.010],[.151,.145,.125,0,.001],[.191,.081,.087,0,.010],[.205,.019,.024,0,.010]]);
    if(natal)for(const s of [-1,1]){
      const bochecha=ball(cab,pele,s*.101,-.046,-.123,.063,.051,.044,0,-s*.34);
      bochecha.name='Volume da bochecha';
    }
    for(const s of [-1,1]){
      if(!coelho)ball(cab,pele,s*.188,-.018,0,.043,.059,.042);
      const olho=group(cab,'Olho',s*.064,.028,-.171);
      ball(olho,0x322b34,0,0,0,.021,.023,.015);
      ball(olho,0xfff5d9,-s*.003,.007,-.012,.006,.006,.005);
      brilhoOlhos.push(olho);
    }
    ball(cab,coelho?0xbb767d:pele,0,-.041,-.183,.043,.029,.037);
    if(natal){
      perfil(cab,'Barba esculpida',claro,[[-.311,.031,.025,0,-.104],[-.287,.074,.043,0,-.111],[-.237,.120,.064,0,-.122],[-.179,.151,.079,0,-.127],[-.110,.155,.077,0,-.121],[-.073,.134,.065,0,-.111]]);
      for(let j=0;j<7;j++){
        const x=(j-3)*.034,y=-.218+Math.abs(x)*.33;
        ball(cab,j%2?0xf6e3cb:claro,x,y,-.170+Math.abs(x)*.27,.029,.073-Math.abs(x)*.16,.024,.16,0,-x*2.2);
      }
      for(const s of [-1,1]){ball(cab,claro,s*.072,-.079,-.196,.079,.029,.032,0,0,s*.22);ball(cab,claro,s*.153,.039,.008,.058,.103,.092);}
      tube(cab,claro,0,.149,0,.205,.072,.181);
      const gorro=group(cab,'Gorro com dobra',0,.175,0);
      ball(gorro,veste,.017,.077,.009,.181,.106,.156);
      const ponta=ball(gorro,veste,.106,.116,.019,.139,.075,.090,0,0,-.48);
      ponta.name='Ponta dobrada do gorro';
      ball(gorro,claro,.222,.037,.018,.051,.050,.051);
      for(const s of [-1,1]){
        ball(cab,claro,s*.071,.073,-.171,.037,.012,.012,0,0,s*.10);
        ball(cab,pele,s*.107,-.026,-.143,.047,.034,.022);
      }
      perfil(corpo,'Cinto de couro',0x322d36,[[.928,.311,.207],[.940,.319,.214],[1.009,.325,.216],[1.016,.325,.214]]);
      for(const x of [-.060,.060])box(corpo,0xd4a854,x,.975,-.234,.024,.086,.024);
      for(const y of [.941,1.009])box(corpo,0xd4a854,0,y,-.234,.123,.020,.024);
      liga(corpo,[-.055,.974,-.249],[.025,.974,-.249],.009,0xe2bf72);
      for(const y of [1.075,1.18,1.27])ball(corpo,claro,0,y,-.194,.026,.026,.022);
      saco=group(corpo,'Saco de presentes',-.225,1.12,.226);saco.rotation.z=.29;
      liga(corpo,[-.181,1.342,-.094],[-.152,1.352,.153],.023,0x946542);
      liga(corpo,[-.181,1.342,-.094],[-.098,1.037,-.199],.024,0x946542);
      ball(saco,0x986744,0,0,.016,.201,.269,.166);
      ball(saco,0xa77953,.025,.222,.007,.107,.091,.106);
      ring(saco,0xd2ac74,.026,.211,.007,.087,.085,.086,Math.PI/2);
      liga(saco,[.013,.204,-.083],[-.06,.111,-.117],.011,0xd2ac74);
      liga(saco,[.042,.205,-.085],[.082,.139,-.122],.010,0xd2ac74);
      for(const y of [.808,.835,.863])box(corpo,0xc93d43,0,y,-.178-(y-.808)*.25,.036,.018,.012);
      for(const s of [-1,1]){
        const lap=liga(corpo,[s*.12,1.385,-.082],[s*.048,1.259,-.175],.033,claro);
        lap.name='Gola de pele';
      }
    }else if(coelho){
      for(const s of [-1,1]){
        const o=group(cab,'Orelha articulada',s*.081,.146,.014);
        perfil(o,'Orelha com borda',0xe6cbb6,[[-.038,.027,.025],[.014,.045,.033],[.101,.064,.041],[.171,.062,.036],[.233,.049,.027],[.273,.031,.021],[.289,.008,.007]],18);
        ball(o,0xe397a5,0,.141,-.031,.035,.123,.017);
        ball(o,0xf0b1bc,0,.185,-.043,.016,.071,.006);
        o.rotation.z=-s*.22;orelhas.push(o);
        ball(cab,0xffedd9,s*.064,-.065,-.157,.076,.061,.064);
      }
      ball(cab,0xbe7780,0,-.040,-.22,.033,.03,.021);
      box(cab,0xfff4df,0,-.126,-.179,.049,.043,.026);
      ball(corpo,claro,0,.86,.199,.102,.104,.078);
      const babador=forma(corpo,0x588772,[[-.097,.158],[.097,.158],[.083,-.079],[.048,-.112],[-.045,-.112],[-.082,-.079]],0,1.069,-.182);
      babador.rotateY(Math.PI);babador.position.z=-.170;
      for(const s of [-1,1]){
        liga(corpo,[s*.103,1.331,-.049],[s*.102,1.184,-.120],.017,0x416b5e);
        liga(corpo,[s*.102,1.184,-.120],[s*.080,1.133,-.175],.017,0x416b5e);
        tube(corpo,0xd9b07a,s*.080,1.151,-.188,.021,.015,.021,Math.PI/2);
      }
      for(let j=0;j<4;j++)box(corpo,0x8daf94,(j-1.5)*.032,.998,-.181,.018,.006,.008);
      const bolso=box(corpo,0x4c7667,.079,.959,-.181,.105,.093,.029);bolso.rotation.z=-.12;
      box(corpo,0xaeaf7e,.085,1.001,-.198,.106,.015,.013).rotation.z=-.12;
    }else{
      ball(cab,0x4e3836,0,.072,.036,.195,.156,.16);
      perfil(cab,'Barba curta',0xb29483,[[-.187,.063,.057,0,-.087],[-.155,.119,.075,0,-.101],[-.120,.139,.071,0,-.108],[-.098,.126,.059,0,-.106]]);
      ball(cab,pele,0,-.090,-.146,.076,.021,.019);
      ball(cab,0x603a34,0,-.106,-.164,.039,.006,.008);
      tube(cab,0xf3ebdb,0,.164,0,.226,.048,.179);
      tube(cab,0xf3ebdb,0,.223,0,.152,.11,.144);
      ball(cab,0xf3ebdb,0,.270,0,.151,.032,.145);
      tube(cab,claro,0,.178,0,.156,.029,.148);
      box(corpo,0xdac9b1,0,1.10,-.193,.025,.499,.016);
      for(const y of [1.04,1.14,1.24])ball(corpo,claro,.018,y,-.198,.014,.014,.009);
      const b=liga(corpo,[-.15,1.223,-.128],[-.081,1.106,-.184],.017,0xd0b78b);b.name='Lapela dourada';
      liga(corpo,[.14,1.23,-.132],[.076,1.112,-.187],.017,0xd0b78b);
      for(let j=0;j<7;j++){
        const x=.09+j*.012,y=1.031-Math.sin(j*Math.PI/6)*.031;
        ring(corpo,claro,x,y,-.170+j*.004,.009,.007,.010,0,0,j*.38);
      }
      for(const s of [-1,1]){
        const bolso=box(corpo,0xc7af8e,s*.128,.978,-.156,.087,.067,.012);bolso.rotateY(-s*.45);
        box(corpo,0xe5d0ad,s*.128,1.016,-.159,.089,.014,.017).rotateY(-s*.45);
        for(const y of [.793,.819,.845])box(corpo,0xd1b78e,s*.045,y,-.144,.008,.015,.010);
      }
    }
    for(const s of [-1,1]){
      const perna=group(npc,'Quadril',s*.122,.769,0),braco=group(corpo,'Ombro',s*(w-.038),1.299,.004);
      const joelho=group(perna,'Joelho',0,-.357,0),pe=group(joelho,'Tornozelo',0,-.363,0);
      perfil(perna,'Coxa afilada',calca,[[-.393,.068,.067],[-.352,.080,.077],[-.240,.090,.085],[-.090,.105,.103],[.020,.099,.098]],18);
      perfil(joelho,'Perna e costura',calca,[[-.355,.057,.061],[-.335,.066,.065],[-.202,.073,.077],[-.073,.081,.081],[.027,.076,.075]],18);
      if(!coelho)for(const y of [-.154,-.180])liga(joelho,[s*.070,y,.001],[s*.058,y-.018,-.037],.006,natal?0xa03840:0xc7b6a0);
      perfil(pe,coelho?'Pata e almofada':'Calçado com biqueira',sapato,[[-.050,.100,.132,0,-.057],[-.029,.106,.141,0,-.054],[.014,.104,.129,0,-.051],[.053,.083,.096,0,-.036],[.075,.055,.054,0,-.016]]);
      perfil(pe,'Sola moldada',natal?0x262429:coelho?0xddc9be:0x46414c,[[-.064,.092,.128,0,-.054],[-.051,.105,.138,0,-.057],[-.038,.105,.139,0,-.056]]);
      if(!coelho){
        for(let i=0;i<3;i++){
          const z=-.062-i*.027,y=.062-i*.011;
          let c=natal?0x91817b:0xd2bd8f;
          liga(pe,[-.043,y,z],[.043,y,-.014+z],.007,c);
        }
      }
      if(natal){
        ball(joelho,0x332e38,0,-.281,.009,.086,.101,.091);
        tube(joelho,0xffead8,0,-.205,0,.088,.040,.093);
      }
      if(coelho)for(let d=0;d<3;d++)ball(pe,0xfbe5dc,(d-1)*.046,-.012,-.146,.035,.033,.041);
      const ante=group(braco,'Cotovelo',0,-.223,0),mao=group(ante,'Punho',0,-.213,0);
      perfil(braco,'Manga e ombro',veste,[[-.247,.058,.058],[-.185,.065,.066],[-.100,.077,.081],[-.031,.082,.079],[.019,.074,.076],[.037,.048,.050]],18);
      perfil(ante,'Antebraço da manga',veste,[[-.202,.061,.067],[-.164,.067,.071],[-.076,.072,.073],[.012,.069,.070],[.038,.058,.060]],18);
      tube(ante,claro,0,-.163,0,.080,.060,.081);
      const luva=natal?0x30282b:pele;
      perfil(mao,natal?'Luva de inverno':'Palma',luva,[[-.054,.031,.034,0,-.012],[-.028,.051,.039,0,-.009],[.016,.053,.041,0,-.004],[.050,.039,.038],[.065,.035,.035]],16);
      ball(mao,luva,-s*.044,.007,-.027,.024,.045,.023,.28,0,-s*.31);
      if(!natal)for(let j=0;j<4;j++){
        const x=(j-1.5)*.021,compr=.027-.004*Math.abs(j-1.5);
        ball(mao,luva,x,-.046-.003*j,-.020,.013,compr,.020,.14,0,(j-1.5)*.10);
      }
      membros.push({lado:s,perna,joelho,pe,braco,ante,mao});
    }
    if(id==='ano-novo'){
      lanterna=group(membros[1].mao,'Lanterna de mão',.006,-.227,-.061);
      ring(lanterna,claro,0,.171,0,.068,.072,.068);
      liga(lanterna,[0,.15,0],[0,.04,0],.014,claro);
      lamp(lanterna,0,-.035,0,0xffd57c,.177);
      for(const s of [-1,1])for(const z of [-.083,.083]){
        liga(lanterna,[s*.081,-.113,z],[s*.080,.048,z],.009,0x77603c);
        ball(lanterna,0xd1a869,s*.084,-.116,z,.014,.012,.013);
      }
      for(const z of [-.091,.091]){
        liga(lanterna,[-.074,-.105,z],[.074,.037,z],.006,0x876840);
        liga(lanterna,[.074,-.105,z],[-.074,.037,z],.006,0x876840);
      }
      tube(lanterna,0xd6a751,0,-.157,0,.058,.019,.056);
      ring(lanterna,0xb9935b,0,.094,0,.074,.062,.073,Math.PI/2);
    }else if(coelho){
      cesto=group(membros[1].mao,'Cesta do coelho',.013,-.102,-.069);
      // A alça envolve a mão e encontra as duas bordas do recipiente.
      let a=[-.126,-.038,-.055];
      for(let k=1;k<=12;k++){
        const f=k/12,b=[-.126+f*.252,-.038+.156*Math.sin(f*Math.PI),-.055];
        liga(cesto,a,b,.013,0xc79563);a=b;
      }
      const palha=tornoCesta(cesto);
      palha.name='Cesto oco com paredes';
      for(const y of [-.149,-.118,-.086,-.058])ring(cesto,0xc69063,0,y,-.054,.130+(y+.15)*.09,.117,.115+(y+.15)*.07,Math.PI/2);
      ring(cesto,0xe1af74,0,-.033,-.054,.137,.119,.118,Math.PI/2);
      ring(cesto,0xc98d54,0,-.036,-.054,.117,.113,.112);
      for(let j=0;j<9;j++){
        const a=j*TAU/9;
        liga(cesto,[Math.sin(a)*.131,-.039,Math.cos(a)*.12-.054],[Math.sin(a+.15)*.121,-.169,Math.cos(a+.15)*.118-.054],.008,0xe0ac71);
      }
      for(const [j,x] of [-.071,0,.069].entries()){
        const o=ball(cesto,[0xf1a8b7,0xf7d070,0xa2bfdc][j],x,-.020,-.055,.043,.067,.036,0,0,x*5);
        if(j===0)ovoCesto=o;
      }
      ovoMao=group(membros[0].mao,'Ovo oferecido',0,.026,-.044);
      ball(ovoMao,0xf1a8b7,0,0,0,.047,.070,.043);
      ball(ovoMao,0xffeddc,0,-.012,0,.048,.013,.045);
      ovoMao.visible=false;
    }else{
      presente=group(membros[0].mao,'Presente nas mãos',-.010,.022,-.094);
      pacote(presente,0x426e54,0,0,.192,.149,.152);
    }
  }
  function tornoCesta(g){
    const perf=[[0,-.181],[.093,-.181],[.113,-.159],[.136,-.041],[.121,-.041],[.101,-.150],[.084,-.164],[0,-.164]];
    const forma=new T.LatheGeometry(perf.map(([x,y])=>new T.Vector2(x,y)),20);
    extras.add(forma);const o=new T.Mesh(forma,mat(0xb27c54));o.scale.z=.87;o.position.z=-.054;g.add(o);o.userData.ignorarRaio=true;
    return o;
  }

  const liso=(a,b,x)=>T.MathUtils.smoothstep(x,a,b);
  const antena=new T.Vector3(0,-1,0), eixo=new T.Vector3(), polo=new T.Vector3(),
    junta=new T.Vector3(), vetor=new T.Vector3(), qInv=new T.Quaternion();
  function alcancar(m,x,y,z){
    const {braco,ante,mao,lado}=m;
    eixo.set(x,y,z).sub(braco.position);
    const d=T.MathUtils.clamp(eixo.length(),.075,.435);eixo.normalize();
    const a=.223,b=.213, base=(a*a-b*b+d*d)/(2*d);
    polo.set(lado*.42,-1,.24).addScaledVector(eixo,-polo.dot(eixo)).normalize();
    junta.copy(eixo).multiplyScalar(base).addScaledVector(polo,Math.sqrt(Math.max(0,a*a-base*base)));
    braco.quaternion.setFromUnitVectors(antena,vetor.copy(junta).normalize());
    ante.quaternion.setFromUnitVectors(antena,vetor.copy(eixo).multiplyScalar(d).sub(junta)
      .normalize().applyQuaternion(qInv.copy(braco.quaternion).invert()));
    mao.quaternion.copy(corpo.quaternion).multiply(braco.quaternion).multiply(ante.quaternion).invert();
  }
  function percurso(t){
    const ciclo=23, dur=8.5, trecho=t%ciclo;
    const volta=Math.floor(t/ciclo), meia=trecho>=ciclo/2?1:0;
    const local=trecho-meia*ciclo/2, u=Math.min(1,local/dur);
    const av=u-Math.sin(u*TAU)/TAU, mov=(1-Math.cos(u*TAU))*.5;
    const ang=Math.PI*.5+Math.PI*(meia+av);
    const parada=liso(dur-.58,dur+.28,local)*(1-liso(ciclo/2-.48,ciclo/2,local));
    const voltaCabeça=Math.sin(Math.PI*T.MathUtils.clamp((local-dur)/(ciclo/2-dur),0,1));
    return {ang,mov,parada,local,fase:(volta*2+meia+av)*TAU*(id==='pascoa'?6:5),
      voltaCabeça};
  }

  let ultimo=-1;
  function tick(anim){
    const cam=anim.camera?.position,t=anim.t??0,baixo=anim.qualidade==='baixo'||anim.efeitos==='baixo';
    for(const g of zonas)g.visible=!cam||(cam.x-g.position.x)**2+(cam.z-g.position.z)**2<(baixo?34:53)**2;
    npc.visible=!cam||(cam.x-nx)**2+(cam.z-nz)**2<(baixo?28:43)**2;
    const quadro=Math.floor(t*(baixo?15:30));
    if(quadro===ultimo)return;
    ultimo=quadro;
    for(const [o,i] of cintilam)if(o.parent.visible)o.rotation.z=Math.sin(t*1.8+i)*.17;
    for(const [g,update] of enfeitesAnim)if(g.visible)update(t,baixo);
    if(!npc.visible)return;
    if(bloco){bloco.tick(t,baixo);return;}

    const faseTempo=t+(id==='natal'?0:id==='halloween'?2.40:id==='pascoa'?4.15:6.35);
    const {ang,mov,parada,local,fase,voltaCabeça}=percurso(faseTempo);
    const seg=Math.floor((faseTempo%23)/(23/2));
    const raioZ=id==='halloween'?.265:.285;
    const curva=Math.atan2(-Math.cos(ang)*raio,Math.sin(ang)*raioZ);
    // Ao parar, gira só o suficiente para olhar para o caminho principal.
    const frenteCaminho=nz<10.2?Math.PI:0;
    const delta=Math.atan2(Math.sin(frenteCaminho-curva),Math.cos(frenteCaminho-curva));
    npc.position.set(nx+Math.sin(ang)*raio,-.045,nz+raioZ*Math.cos(ang));
    npc.rotation.y=curva+delta*parada*.90;
    npc.userData.acaoSazonal=parada>.50?(id==='natal'?'entregar presente':id==='pascoa'?'mostrar ovo':id==='ano-novo'?'erguer lanterna':'bater casco'):'andar';
    if(mula){mula.tick(t,baixo,parada);return;}
    const onda=Math.sin(fase),acao=liso(8.9,9.64,local)*(1-liso(10.52,11.27,local)),
      inclinar=(id==='pascoa'?.108:id==='natal'?.036:-.037)*acao;
    corpo.position.y=Math.abs(onda)*mov*.025-acao*(id==='pascoa'?.038:.013);
    corpo.rotation.set(inclinar,0,onda*.024*mov);
    rosto.rotation.z=-onda*.033*mov+(seg===0?1:-1)*acao*.071;
    rosto.rotation.y=.057*Math.sin(fase*.17)+voltaCabeça*.088;
    rosto.rotation.x=id==='pascoa'?.15*acao:id==='ano-novo'?-.18*acao:.025*acao;
    const piscada=Math.max(0,1-Math.abs(((t+nx*.19)%4.1+4.1)%4.1-.23)/.105);
    for(const olho of brilhoOlhos)olho.scale.y=1-.92*piscada;
    for(const [i,{perna,joelho,pe}] of membros.entries()){
      const lado=i===0?1:-1, p=lado*onda, lift=mov*Math.max(0,p)*.058,z=mov*Math.cos(fase)*lado*.125;
      const dy=.709-lift,d=Math.hypot(dy,z);
      perna.rotation.x=Math.atan2(-z,dy)+Math.acos(T.MathUtils.clamp((.357**2+d*d-.363**2)/(.714*d),-1,1));
      joelho.rotation.x=-Math.acos(T.MathUtils.clamp((d*d-.357**2-.363**2)/(2*.357*.363),-1,1));
      pe.rotation.x=-perna.rotation.x-joelho.rotation.x-p*mov*.034;
    }
    const [esq,dir]=membros, swing=onda*mov;
    if(presente){
      alcancar(esq,-.24-.012*acao,.92+.26*acao,-.13-.21*acao);
      alcancar(dir,.29+.063*acao,.94+.40*acao,-.067+.08*swing-.153*acao);
      dir.mao.rotation.z+=Math.sin(t*7.8)*.35*acao;
    }else if(cesto){
      alcancar(dir,.23-.147*acao,1.03+.17*acao,-.179+.015*acao);
      // A mão cruza só no instante de escolher o ovo; depois o mostra à frente.
      const mostra=liso(9.43,9.91,local)*(1-liso(10.52,11.04,local));
      const pega=liso(8.84,9.34,local)*(1-liso(9.44,9.87,local));
      alcancar(esq,-.22+.250*pega+.06*mostra,.92+.17*pega+.26*mostra,-.075+.08*swing-.17*pega-.245*mostra);
      ovoMao.visible=local>9.42&&local<10.98;
      ovoCesto.visible=!ovoMao.visible;
    }else{
      alcancar(dir,.235+.076*acao,1.05+.36*acao,-.15-.20*acao);
      alcancar(esq,-.25,.92+.12*acao,-.076+.105*swing-.08*acao);
    }
    for(const [i,o] of orelhas.entries()){
      o.rotation.x=onda*mov*.064+Math.sin(fase*.44+i)*.050+.141*acao;
      o.rotation.z=(i===0?1:-1)*.22+.043*Math.sin(t*3+i)-.073*acao*(i?1:-1);
    }
    if(saco){saco.rotation.z=.29+Math.sin(fase-.52)*.048*mov;saco.rotation.x=.047*Math.cos(fase-1)*mov;}

  }
  return {raiz,npc,colisoes, tick, dispose(){
    bloco?.dispose();mula?.dispose();raiz.removeFromParent();raiz.traverse(o=>{if(o.isInstancedMesh)o.dispose();});
    Object.values(geo).forEach(g=>g.dispose());extras.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());
  }};
}

