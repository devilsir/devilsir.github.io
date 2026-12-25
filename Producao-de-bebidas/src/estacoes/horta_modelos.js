import * as THREE from '../../vendor/three.module.js';
import { grupo } from '../render/kit.js';
import { material, malha } from '../render/temas.js';
import { INGREDIENTES_FERMENTADOS } from '../sim/fermentados.js';
import { geoFolhaOval3D, geoPetalaCurva } from './campo/comum.js';

import { bagaNatural, troncoAfila } from './campo/detalhes_botanicos.js';
import { acaso, folhaCrespa, folhaLobada, laminaGraminea } from './campo/lotes_botanicos.js';
import { MODELOS_CAMPO } from './campo/cevada.js';

export const ARVORES_HORTA=Object.freeze({jabuticaba:"Jabuticabeira",amora:"Amoreira",acerola:"Aceroleira"});

export function criarModeladorHorta(add) {
  const frutosGeo = bagaNatural(1,10,7);
  const jabGeo=bagaNatural(1,10,7,{umbigo:.082,ombro:.06});
  const amoraGeo=bagaNatural(1,8,6,{ombro:.11});
  const graoJambu=new THREE.IcosahedronGeometry(1,0);
  const pepinoGeo=new THREE.LatheGeometry([[0,-1],[.49,-.97],[.82,-.83],[1,-.52],[.94,.12],[.85,.67],[.51,.93],[0,1]].map(([r,y])=>new THREE.Vector2(r,y)),9);
  const vpPepino=pepinoGeo.getAttribute('position');
  for(let i=0;i<vpPepino.count;i++){
    const y=vpPepino.getY(i), a=Math.atan2(vpPepino.getZ(i),vpPepino.getX(i));
    vpPepino.setX(i,vpPepino.getX(i)*(1+.05*Math.cos(a*6))-.29*y*y+.12*y);
  }
  pepinoGeo.computeVertexNormals();
  const acerolaGeo = bagaNatural(1,12,8,{lobos:3,achatamento:.10,umbigo:.11,ombro:.09});
  const folhaJab = geoFolhaOval3D(.041,.159,.034,6), folhaAmora = folhaLobada(.112,3,'meio'), folhaAcerola = geoFolhaOval3D(.040,.137,.022,6);
  const galhoGeo = new THREE.CylinderGeometry(.79,1.21,1,6);
  const petalaPomar = geoPetalaCurva(.014,.036,.007,3);
  const folhaOval = geoFolhaOval3D(.057,.174,.032,5), folhaPepino = folhaLobada(.15,5,'meio');
  const folhaTrigo = laminaGraminea(.0125,.36,.26,5), folhaRepolho = folhaCrespa(.125,.29,1,6,6);
  const espigaTrigo = MODELOS_CAMPO.trigo.corpo.clone(), aristasTrigo = MODELOS_CAMPO.trigo.aristas.clone();
  const molde = new THREE.Object3D(), corInstancia = new THREE.Color();
  const entreExtremos = new THREE.Vector3(), eixoVertical = new THREE.Vector3(0,1,0);
  function inst(geometria,pontos,p,chave) {
    if (!pontos.length) return;
    const obj = new THREE.InstancedMesh(geometria,material(chave,undefined,0xffffff),pontos.length);
    obj.userData.matKey = chave; obj.userData.cor = 0xffffff;
    obj.receiveShadow = true;
    obj.userData.ignorarRaio = true;
    pontos.forEach((pt,i) => {
      if (pt.length === 3 && Array.isArray(pt[0])) {
        const [a,b,rc] = pt;
        entreExtremos.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
        molde.position.set((a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5);
        molde.scale.set(rc[0],entreExtremos.length(),rc[0]);
        molde.quaternion.setFromUnitVectors(eixoVertical,entreExtremos.normalize());
        corInstancia.setHex(rc[1]);
      } else {
        const [x,y,z,sx,sy,sz,cor,rot=0,rx=0,rz=0] = pt;
        molde.position.set(x,y,z); molde.scale.set(sx,sy,sz); molde.rotation.set(rx,rot,rz,'YXZ');
        corInstancia.setHex(cor);
      }
      molde.updateMatrix();
      obj.setMatrixAt(i,molde.matrix); obj.setColorAt(i,corInstancia);
    });
    obj.computeBoundingSphere(); p.add(obj);
    return obj;
  }
  function montarCultivo(p,id) {
    const raizCultivo=add(p,grupo(INGREDIENTES_FERMENTADOS[id].nome),0,0,0);
    const folhagem = add(raizCultivo,grupo('Caule e folhas'),0,.217,0), colheita = add(raizCultivo,grupo('Partes maduras'),0,.217,0);
    const folhas = [], frutos = [], ramos = [], troncos = [], suporte = [];
    const petalasFlor = [], centrosFlor = [], pedicelos = [], cabecaRepolho = [], granulosJambu = [];
    function flor(p,ang,cor,k=1){
      for(let i=0;i<5;i++)petalasFlor.push([...p,k,k,k,cor,ang+i*Math.PI*.4,-.16]);
      centrosFlor.push([p[0],p[1]+.003,p[2],.008*k,.006*k,.008*k,0xe2bd64]);
    }
    const tipoFolha = id==='jabuticaba'?folhaJab:id==='amora'?folhaAmora:id==='acerola'?folhaAcerola:id === 'trigo' ? folhaTrigo : id === 'repolho' ? folhaRepolho : id === 'pepino' ? folhaPepino : folhaOval;
    const haste = (a,b,esp,cor=0x66884b,lista=ramos) => lista.push([a,b,[esp,cor]]);
    const folha = (x,y,z,a,k,cor,rx=0) => folhas.push([x,y,z,k,k,k,cor,a,rx]);
    if (id==='repolho') {
      for (let i=0;i<6;i++) {
        const cx=(i%3-1)*.61, cz=i<3 ? -.29 : .27;
        for (let j=0;j<17;j++) {
          const a = j*2.39996+i*.88, u=j/16;
          const cor = [0x5b8262,0x6b9270,0x7ea37c,0x95b588][Math.min(3,Math.floor(u*4))];
          folha(cx+Math.sin(a)*.02,.02+u*.05,cz+Math.cos(a)*.02,a,(1.02-u*.4)*(.94+acaso(i*20+j,9)*.12),cor,-.12-u*.92);
        }
        frutos.push([cx,.098,cz,.135,.103,.132,0x9fae78]);
        // Camadas claras fecham o miolo em vez de sobrepor duas esferas.
        for(let t=0;t<12;t++){
          const externo=t<7, a=t*2.39996+i*.8, r=externo?.064:.026;
          cabecaRepolho.push([cx-Math.sin(a)*r,.134+(externo?0:.042),cz-Math.cos(a)*r,
            externo?.61:.40,externo?.58:.38,externo?.51:.35,
            [0x9aa77b,0xb3bf92,0x9daa81,0xc4cda1][(t+i)%4],a,externo?-.53:-.86]);
        }
      }
    } else if (id==='trigo') {
      for (let i=0;i<78;i++) {
        const linha=i%3, cx=-.93+(Math.floor(i/3)+acaso(i,1)*.8)*.0725, cz=(linha-1)*.27+(acaso(i,2)-.5)*.12;
        const altura=.42+acaso(i,3)*.13, a=acaso(i,4)*6.283, abre=.02+acaso(i,5)*.045, topo=[cx+Math.sin(a)*abre,altura,cz+Math.cos(a)*abre];
        const tom=[0xb5a65a,0xc4ab58,0xa89c52,0xcdb063][i%4];
        haste([cx,0,cz],topo,.0042,tom);
        for (let j=0;j<2;j++) folha(cx+Math.sin(a)*abre*.4,.08+j*.13+acaso(i+j,6)*.05,cz+Math.cos(a)*abre*.4,a+j*2.7+.8,.72+acaso(i+j,7)*.3,[0xb2ab5c,0x9da356,0xc2b468][(i+j)%3],-.95+j*.12);
        frutos.push([...topo,1.25,1.25,1.25,[0xe0bd72,0xd3aa5e,0xe8c980][i%3],a-Math.PI/2,0,-.22-acaso(i,8)*.2]);
      }
    } else if (id==='pepino') {
      for (const x of [-.89,0,.89]) haste([x,0,0],[x,.81,0],.029,0xa18151,suporte);
      for (const y of [.31,.56,.76]) haste([-.89,y,0],[.89,y,0],.009,0x8d815b,suporte);
      for (let i=0;i<6;i++) {
        const cx=(i%3-1)*.58, cz=i<3 ? -.25 : .25, lado=Math.sign(cz);
        const topo=[cx+.125*Math.sin(i),.727,cz*.24];
        haste([cx,0,cz],[cx,.31,cz*.43],.012,0x56863b);
        haste([cx,.31,cz*.43],topo,.010,0x5e863e);
        for (let j=0;j<6;j++) {
          const y=.19+j*.099, a=i*.73+j*1.61;
          folha(cx+(topo[0]-cx)*j/6,y,cz*(.64-j*.079),a,1+(j%2)*.22,[0x4b843f,0x699b4d,0x7ca554][j%3],-.45+(j%3)*.26);
        }
        for (let j=0;j<2;j++) {
          const x=cx+(j-.5)*.12,y=.52+j*.128,z=cz*.41+lado*.13;
          haste([cx,y+.059,cz*.42],[x,y+.043,z],.007,0x678d43);
          const h=.094+(i%3)*.015-j*.012, ang=.10-(i%4)*.064, k=.032+(i%3)*.003;
          frutos.push([x,y+.047-h*.94,z,k,h,k*.94,[0x527539,0x406436,0x6b863d][(i+j)%3],i*.70,lado*.045,ang]);
          flor([x,y+.045,z],i+2*j,[0xe8bb32,0xf8d34f,0xf7d758][i%3],.84+j*.11);
        }
      }
    } else if (id==='jambu') {
      for (let i=0;i<10;i++) {
        const cx=(i%5-2)*.35, cz=i<5 ? -.28 : .28;
        for (let j=0;j<3;j++) {
          const a=i*4.3+j*2.39, x=cx+Math.sin(a)*.082, z=cz+Math.cos(a)*.082, y=.22+(j%2)*.071+(i%3)*.024;
          haste([cx,.004,cz],[x,y,z],.008,0x74844a);
          folha(x*.75+cx*.25,y*.65,z*.75+cz*.25,a+.65,.85,0x497c36);
          folha(x*.75+cx*.25,y*.65,z*.75+cz*.25,a-2.31,.79,0x649245);
          frutos.push([x,y+.021,z,.028,.030,.027,0xb8932e]);
          for(let u=0;u<13;u++){
            const k=u/12, r=.024*Math.sin(Math.PI*(.18+.82*k)), a=u*2.39996+i*.75;
            granulosJambu.push([x+Math.cos(a)*r,y+.012+k*.043,z+Math.sin(a)*r,.0064,.006,.0064,
              [0xc99325,0xe0ae2c,0xe9c243,0xf3c73f][Math.min(3,Math.floor(k*4))],a]);
          }
        }
      }
    } else if (ARVORES_HORTA[id]) {
      const jab=id==='jabuticaba', amora=id==='amora';
      const tronco=jab?[[0,0,0],[.035,.66,.012],[.017,1.31,.038],[-.050,1.88,.020]]
        :amora?[[0,0,0],[-.025,.55,.008],[.028,1.09,.046],[.105,1.50,.012]]
        :[[0,0,0],[-.050,.34,-.021],[.012,.78,.028],[.071,1.16,.030]];
      const casca=jab?0x916b55:amora?0x896045:0x835640, colorRamo=jab?0x9c826a:0x765c42;
      const lerp=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
      const topo=tronco[3][1],copa=jab?.76:amora?.84:.72, raio=jab?.11:amora?.089:.075;
      // A single curved trunk avoids the seams between the former segments.
      const curva=new THREE.CatmullRomCurve3(tronco.map(p=>new THREE.Vector3(...p)));
      const troncoMalha=malha(troncoAfila(curva,12,raio,9,jab?.44:amora?.48:.43),jab?'cascaLisa':'casca',casca);
      troncoMalha.name='Tronco continuo com base alargada';
      troncoMalha.castShadow=troncoMalha.receiveShadow=true;
      troncoMalha.userData.ignorarRaio=true;folhagem.add(troncoMalha);
      for(let i=0;i<5;i++){
        const a=i*2.399;
        haste([Math.cos(a)*raio*.45,.128,Math.sin(a)*raio*.45],[Math.cos(a)*raio*1.9,.016,Math.sin(a)*raio*1.9],raio*.32,casca,troncos);
      }
      for(let i=0;i<10;i++){
        const a=i*2.399, dx=Math.cos(a), dz=Math.sin(a), camada=i/9;
        const onda=Math.sin(i*3.15+.87);
        const base=lerp(tronco[i<4?1:2],tronco[i<4?2:3],(i%4)*.23+.15);
        const r=copa*(.72+(i%3)*.14)*(1-camada*(jab?.42:amora?.24:.32));
        const cotovelo=[base[0]+dx*r*.49,base[1]+.23,dz*r*.50];
        const ponta=[dx*r,topo-.14+camada*(jab?.63:amora?.39:.35)+onda*.096,dz*r*(jab?.85:1)];
        haste(base,cotovelo,raio*(.42-camada*.18),colorRamo,troncos);
        haste(cotovelo,ponta,raio*.20,colorRamo,troncos);
        for(let j=0;j<4;j++){
          const base2=lerp(cotovelo,ponta,(j+1)/5), ang=a+(j%2?.64:-.79)+j*.041;
          const compr= amora?.25:jab?.18:.23;
          const ponta2=[base2[0]+Math.cos(ang)*compr,base2[1]+(jab?.21:amora?.08:.11)+(j%3)*.064+onda*.074,base2[2]+Math.sin(ang)*compr];
          haste(base2,ponta2,raio*.088,colorRamo,troncos);
          for(let k=0;k<9;k++){
            const f=(k+1)/9,pos=lerp(base2,ponta2,f);
            const verde= jab?[0x3e6645,0x558447,0x76974c]:amora?[0x3a6434,0x608d43,0x7ca454]:[0x43693e,0x67884c,0x829f55];
            const sf=(jab?.74:amora?.92:1.0)*(1+(k%3)*.2);
            const trem=Math.sin((i+1)*9.3+j*2.71+k*1.89);
            const verdeLocal=verde[(i+j+k)%3];
            folha(...pos,ang+(k%2?1.15:-1.09)+trem*.27,sf*(1+trem*.17),verdeLocal,-(k%3)*.27-.22+trem*.23);
            if(k>=1){
              const d=.055+.035*(k%3),v=ang+(k%2?1.56:-1.51);
              const baseFolha=[pos[0]+Math.cos(v)*d,pos[1]-.061+(k%2)*.097,pos[2]+Math.sin(v)*d];
              haste(pos,baseFolha,.0027,colorRamo,troncos);
              folha(...baseFolha,v,sf*.87,verde[(i+j+k+1)%3],-.25-(k%3)*.16);
            }
          }
          if(!jab&&j%2===0){
            if(amora){
              const amento=[ponta2[0],ponta2[1]-.028,ponta2[2]];
              centrosFlor.push([...amento,.016,.039,.016,0xc1c588,0,0,.24]);
            }else{
              flor(ponta2,ang,0xffbbce,1.12);
              flor(lerp(base2,ponta2,.74),ang+1.36,0xf7a1ba,.82);
            }
            // The mulberries hang outside/below the leaf cluster, still attached by the same stalk.
            const extra=amora?(j===0?.105:.065):0;
            const x=ponta2[0]+Math.cos(ang)*extra-.034,
              y=ponta2[1]-(amora?.162:.097),z=ponta2[2]+Math.sin(ang)*extra;
            haste(ponta2,[x,y,z],.005,0x567052);
            for(let k=0;k<(amora?9:3);k++){
              // Drupéolas da amora pendem em cachinho; acerolas ficam nos ramos finos.
              const b=k*2.399, r=amora?.012:.040;
              frutos.push([x+Math.sin(b)*r,y-(amora?(k%3)*.012:(k%2)*.018),z+Math.cos(b)*r,
                amora?.013:.027,amora?.014:.032,amora?.012:.027,amora?[0x321931,0x47213a,0x692e48][k%3]:[0xe35a3c,0xc73f36,0xf07a42][k%3]]);
            }
          }
        }
      }
      if(jab) for(let i=0;i<42;i++){
        const a=i*2.399, y=.26+(i%21)*.057, baixo=y<tronco[1][1];
        const [x,,z]=lerp(tronco[baixo?0:1],tronco[baixo?1:2],baixo?y/.66:(y-.66)/.65);
        const r=(baixo?.094:.069)+(i%2)*.015;
        const p=[x+Math.cos(a)*r,y,z+Math.sin(a)*r];
        frutos.push([...p,.028+(i%3)*.002,.029+(i%2)*.004,.028,[0x33172f,0x4c2850,0x3c2750,0x573948][i%4]]);
        const troncoNaBaga=[x+Math.cos(a)*r*.70,y,z+Math.sin(a)*r*.70];
        haste(troncoNaBaga,p,.004,0x809456,pedicelos);
        if(i%2===0) flor(p,a,0xfff1d3,.76);
      }
    }
    const matFolha=id==='trigo'?'folhaLonga':['pepino','amora'].includes(id)?'folhaPalmada':'folhaOval';
    inst(tipoFolha,folhas,folhagem,matFolha);
    inst(galhoGeo,troncos,folhagem,id==='jabuticaba'?'cascaLisa':'casca');
    inst(galhoGeo,ramos,folhagem,id==='trigo'?'colmo':'folhaJovem');
    inst(galhoGeo,suporte,raizCultivo,'casca');
    let muda=null;
    if(ARVORES_HORTA[id]){
      muda=add(raizCultivo,grupo('Muda tutorada'),0,.217,0);
      const ramosMuda=[], folhasMuda=[], tutor=[];
      const ferida=id==='jabuticaba'?0x91705a:id==='amora'?0x826047:0x935e42;
      const tronco=[0,.52,.026];
      haste([0,0,0],[.017,.24,.004],.025,ferida,ramosMuda);
      haste([.017,.24,.004],tronco,.016,ferida,ramosMuda);
      haste([-.076,0,0],[-.076,.61,0],.016,0xab8d5a,tutor);
      for(const y of [.18,.34])haste([-.076,y,0],[.013,y,.012],.012,0x72895e,ramosMuda);
      for(let i=0;i<7;i++){
        const y=.22+i*.062,a=i*2.399;
        const base=[.013,y,Math.min(.025,i*.004)], x=Math.cos(a)*(.07+(i%3)*.018),z=Math.sin(a)*(.07+(i%3)*.014);
        const suporte=[x,y+.036,z];
        haste(base,suporte,.005,0x6b944a,ramosMuda);
        const k=(.57+(i%3)*.10)*(id==='amora'?1.12:1);
        folhasMuda.push([...suporte,k,k,k,[0x87ad60,0x75a149,0x92ba68][i%3],Math.atan2(x,z),-.21]);
      }
      inst(galhoGeo,tutor,muda,'casca');
      inst(galhoGeo,ramosMuda,muda,'cascaLisa');
      inst(tipoFolha,folhasMuda,muda,matFolha);
      muda.visible=false;
    }
    inst(folhaRepolho,cabecaRepolho,colheita,'folhaOval');
    inst(graoJambu,granulosJambu,colheita,'flor');
    const formato=id==='trigo'?espigaTrigo:id==='acerola'?acerolaGeo:id==='pepino'?pepinoGeo:id==='jabuticaba'?jabGeo:id==='amora'?amoraGeo:frutosGeo;
    const pele={jabuticaba:'cascaJabuticaba',amora:'cascaAmora',acerola:'cascaAcerola',pepino:'cascaPepino',trigo:'palha'}[id]??'folhaJovem';
    inst(formato,frutos,colheita,pele);
    if(id==='trigo') inst(aristasTrigo,frutos,colheita,'palha').castShadow=false;
    let floracao=null;
    if(centrosFlor.length){
      floracao=add(raizCultivo,grupo('Floracao'),0,.217,0);
      inst(petalaPomar,petalasFlor,floracao,'flor');
      inst(frutosGeo,centrosFlor,floracao,'flor');
      floracao.visible=false;
    }
    inst(galhoGeo,pedicelos,colheita,'colmo');
    return {raizCultivo,folhagem,colheita,muda,floracao,arvore:!!ARVORES_HORTA[id]};
  }

  return { frutosGeo, inst, montarCultivo };
}

export function apresentarCrescimentoHorta({folhagem,colheita,arvore,muda,floracao},proporcao,colhivel) {
  const p=THREE.MathUtils.clamp(proporcao,0,1);
  if(muda){
    muda.visible=p<.22;
    muda.scale.setScalar(.87+Math.min(.22,p)*1.4);
    folhagem.visible=!muda.visible;
  }
  const lateral=arvore ? .38+.62*p : 1;
  folhagem.scale.set(lateral,arvore ? .27+.73*p : .49+.51*p,lateral);
  colheita.scale.copy(folhagem.scale);
  colheita.visible = !!colhivel && !muda?.visible;
  if(floracao){
    floracao.scale.copy(folhagem.scale);
    floracao.rotation.copy(folhagem.rotation);
    floracao.visible=p>=.44&&p<.72&&!colhivel;
  }
}
