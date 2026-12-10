import * as THREE from '../../vendor/three.module.js';
import { grupo } from '../render/kit.js';
import { material } from '../render/temas.js';
import { INGREDIENTES_FERMENTADOS } from '../sim/fermentados.js';
import { geoFolhaGraminea, geoFolhaOval3D, geoFolhaVideira, geoPetalaCurva } from './campo/comum.js';

export const ARVORES_HORTA=Object.freeze({jabuticaba:"Jabuticabeira",amora:"Amoreira",acerola:"Aceroleira"});

export function criarModeladorHorta(add) {
  const frutosGeo = new THREE.SphereGeometry(1,9,6);
  const galhoGeo = new THREE.CylinderGeometry(1,1.19,1,6);
  const folhaOval = geoFolhaOval3D(.057,.174,.032,5), folhaPepino = geoFolhaVideira(.152,3);
  const folhaTrigo = geoFolhaGraminea(.032,.36,.10,6), folhaRepolho = geoPetalaCurva(.14,.28,.095,6);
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
    const folhas = [], frutos = [], ramos = [], suporte = [];
    const tipoFolha = id === 'trigo' ? folhaTrigo : id === 'repolho' ? folhaRepolho : id === 'pepino' ? folhaPepino : folhaOval;
    const haste = (a,b,esp,cor=0x66884b,lista=ramos) => lista.push([a,b,[esp,cor]]);
    const folha = (x,y,z,a,k,cor,rx=0) => folhas.push([x,y,z,k,k,k,cor,a,rx]);
    if (id==='repolho') {
      for (let i=0;i<6;i++) {
        const cx=(i%3-1)*.61, cz=i<3 ? -.29 : .27;
        for (let j=0;j<13;j++) {
          const a = j*2.39+i*.88, interno=j>=7;
          const cor = [0x567954,0x63855e,0x7a9a77,0x9ab186][j%4];
          folha(cx,.026+(interno?.061:0),cz,a,interno?.67:.92,cor,interno ? -.69 : -.21);
        }
        frutos.push([cx,.107,cz,.134,.112,.128,0x9eae7c]);
        frutos.push([cx+.026,.189,cz+.015,.091,.052,.090,0xb6c598]);
      }
    } else if (id==='trigo') {
      for (let i=0;i<16;i++) {
        const cx=(i%8-3.5)*.242, cz=i<8 ? -.24 : .23;
        const altura=.40+(i%5)*.041, inclinacao=.026*Math.sin(i*2.62), topo=[cx+inclinacao,altura,cz];
        haste([cx,0,cz],topo,.007,0xa19a55);
        for (let j=0;j<3;j++) folha(cx+inclinacao*.5,.10+j*.078,cz,i*.8+j*2.08,.63,0x92934e,-.48-j*.18);
        for (let j=0;j<4;j++) for (const lado of [-1,1]) {
          const px=topo[0]+lado*(.014-j*.001);
          frutos.push([px,altura+.025+j*.021,cz,.010,.025,.014,j%2?0xdbb66c:0xcfa25a,0,0,lado*.35]);
        }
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
          frutos.push([x,y-.044,z,.035,.112-j*.014,.039,j?0x416835:0x527b3f,0,lado*.13,.23-(i%4)*.14]);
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
          frutos.push([x,y+.027,z,.032,.036,.031,0xe4bb3f]);
          frutos.push([x,y+.046,z,.015,.016,.015,0xc3a34a]);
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
      for(let i=0;i<3;i++)haste(tronco[i],tronco[i+1],raio*[1,.76,.55][i],casca);
      for(let i=0;i<5;i++){
        const a=i*2.399;
        haste([Math.cos(a)*raio*.45,.128,Math.sin(a)*raio*.45],[Math.cos(a)*raio*1.9,.016,Math.sin(a)*raio*1.9],raio*.32,casca);
      }
      for(let i=0;i<10;i++){
        const a=i*2.399, dx=Math.cos(a), dz=Math.sin(a), camada=i/9;
        const base=lerp(tronco[i<4?1:2],tronco[i<4?2:3],(i%4)*.23+.15);
        const r=copa*(.73+(i%3)*.13)*(1-camada*.30);
        const cotovelo=[base[0]+dx*r*.49,base[1]+.23,dz*r*.50];
        const ponta=[dx*r,topo-.10+camada*.57,dz*r];
        haste(base,cotovelo,raio*(.42-camada*.18),colorRamo);
        haste(cotovelo,ponta,raio*.20,colorRamo);
        for(let j=0;j<4;j++){
          const base2=lerp(cotovelo,ponta,(j+1)/5), ang=a+(j%2?.64:-.79)+j*.041;
          const ponta2=[base2[0]+Math.cos(ang)*.21,base2[1]+.18+(j%3)*.055,base2[2]+Math.sin(ang)*.23];
          haste(base2,ponta2,raio*.088,colorRamo);
          for(let k=0;k<6;k++){
            const f=(k+1)/6,pos=lerp(base2,ponta2,f);
            const verde= jab?[0x3e6645,0x558447,0x76974c]:amora?[0x3a6434,0x608d43,0x7ca454]:[0x43693e,0x67884c,0x829f55];
            const sf=(jab?.78:amora?1.39:1.03)*(1+(k%3)*.22);
            folha(...pos,ang+(k%2?1.15:-1.09),sf,verde[(i+j+k)%3],-(k%3)*.27-.22);
            if(k>=2){
              const d=.065+.035*(k%3),v=ang+(k%2?1.56:-1.51);
              folha(pos[0]+Math.cos(v)*d,pos[1]-.075+(k%2)*.113,pos[2]+Math.sin(v)*d,
                v, sf*.87,verde[(i+j+k+1)%3],-.25-(k%3)*.16);
            }
          }
          if(!jab&&j%2===0){
            const x=ponta2[0]-.034,y=ponta2[1]-.097,z=ponta2[2];
            haste(ponta2,[x,y,z],.005,0x567052);
            for(let k=0;k<(amora?9:3);k++){
              // Drupéolas da amora pendem em cachinho; acerolas ficam nos ramos finos.
              const b=k*2.399, r=amora?.016:.026;
              frutos.push([x+Math.sin(b)*r,y-(amora?(k%3)*.014:0),z+Math.cos(b)*r,
                amora?.013:.026,amora?.014:.028,amora?.012:.026,amora?[0x321931,0x47213a,0x692e48][k%3]:[0xe35a3c,0xc73f36,0xf07a42][k%3]]);
            }
          }
        }
      }
      if(jab) for(let i=0;i<42;i++){
        const a=i*2.399, y=.26+(i%21)*.057, baixo=y<tronco[1][1];
        const [x,,z]=lerp(tronco[baixo?0:1],tronco[baixo?1:2],baixo?y/.66:(y-.66)/.65);
        const r=(baixo?.094:.069)+(i%2)*.015;
        frutos.push([x+Math.cos(a)*r,y,z+Math.sin(a)*r,.029,.029,.028,[0x33172f,0x4c2850,0x3c2750][i%3]]);
      }
    }
    inst(tipoFolha,folhas,folhagem,'folha');
    inst(galhoGeo,ramos,folhagem,'folhaJovem');
    inst(galhoGeo,suporte,raizCultivo,'casca');
    inst(frutosGeo,frutos,colheita, id==='acerola'||id==='jabuticaba'||id==='amora' ? 'uvaTinta' : 'folhaJovem');
    return {raizCultivo,folhagem,colheita,arvore:!!ARVORES_HORTA[id]};
  }

  return { frutosGeo, inst, montarCultivo };
}

export function apresentarCrescimentoHorta({folhagem,colheita,arvore},proporcao,colhivel) {
  const p=THREE.MathUtils.clamp(proporcao,0,1);
  const lateral=arvore ? .38+.62*p : 1;
  folhagem.scale.set(lateral,arvore ? .27+.73*p : .49+.51*p,lateral);
  colheita.scale.copy(folhagem.scale);
  colheita.visible = !!colhivel;
}
