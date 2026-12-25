import * as THREE from '../../vendor/three.module.js';
import { grupo } from '../render/kit.js';
import { material } from '../render/temas.js';
import { nivelExpansaoPlantacao } from '../sim/expansao_plantacao.js';
import { OPCOES_TALHAO_CAMPO,talhoesCampoAtivos } from '../sim/talhoes_plantacao.js';
import { UVAS } from '../sim/receitas_jogo.js';
import { geoFolhaOval3D,geoPetalaCurva,geoRamoAcicular } from './campo/comum.js';

import { bagaNatural } from './campo/detalhes_botanicos.js';
import { acaso, folhaLobada, laminaGraminea } from './campo/lotes_botanicos.js';

const rotas = {
  vinho:{rotulo:'VIDEIRAS',tipo:'vinha',folhagem:0x668344,fruto:0x62436d},
  cerveja:{rotulo:'CEVADA',tipo:'cereal',folhagem:0x849958,fruto:0xd8af59},
  cachaca:{rotulo:'CANA-DE-AÇÚCAR',tipo:'cana',folhagem:0x5f943e,fruto:0xafc76f},
  uisque:{rotulo:'CEVADA PARA MALTE',tipo:'cereal',folhagem:0x91a44c,fruto:0xc19a55},
  hidromel:{rotulo:'APIÁRIO E FLORES',tipo:'apiario',folhagem:0x68974c,fruto:0xe6b249},
  gim:{rotulo:'ZIMBRO E BOTÂNICOS',tipo:'arbustos',folhagem:0x4e7850,fruto:0x43577a},
};
const uvas = {
  merlot:{folhagem:0x50783c,fruto:0x503450,baga:.038,cacho:.91},
  cabernet:{folhagem:0x426639,fruto:0x3e3150,baga:.032,cacho:.94},
  chardonnay:{folhagem:0x6d8f45,fruto:0xb8c571,baga:.033,cacho:.92},
  moscatel:{folhagem:0x6b873e,fruto:0xc7bd75,baga:.043,cacho:1.03},
  pinot:{folhagem:0x67874b,fruto:0x673f59,baga:.035,cacho:.79},
};

export function montarExpansaoCampo(pai,{s,add,bloco,placa}) {
  const raiz = add(pai,grupo('Ampliações da plantação'),0,0,0);
  const colisoes = [], parcelas = [], postos = {};
  const folhas = {vinha:folhaLobada(.125,5,'longe'),cana:laminaGraminea(.036,.98,.6,4),
    cereal:laminaGraminea(.0125,.3,.2,3),apiario:geoFolhaOval3D(.05,.19,.041,5),arbustos:geoRamoAcicular(.28,.058,4)};
  const leiraLote = new THREE.SphereGeometry(1,18,4,0,Math.PI*2,0,Math.PI/2);
  const vLeira=leiraLote.getAttribute('position');
  for(let i=0;i<vLeira.count;i++){
    const x=vLeira.getX(i),y=vLeira.getY(i),z=vLeira.getZ(i);
    vLeira.setXYZ(i,x,y*(.96+.065*Math.sin(x*14+z*5)),z*(.98+.05*Math.sin(x*11)));
    leiraLote.getAttribute('uv').setXY(i,x*2.7,z*.33);
  }
  leiraLote.computeVertexNormals();
  const solo = new THREE.IcosahedronGeometry(1,0), frutoGeo = bagaNatural(1,8,6),
    florGeo = geoPetalaCurva(.035,.087,.020,5), cilindro = new THREE.CylinderGeometry(1,1,1,7), caixas = new THREE.BoxGeometry(1,1,1);
  const pomo = new THREE.Object3D(), amostra = new THREE.Color();
  let exibida = '', colheitas = [], descartado = false;
  const montarInstancias = (p,geo,chave,dados) => {
    if (!dados.length) return null;
    const m = new THREE.InstancedMesh(geo,material(chave,undefined,0xffffff),dados.length);
    m.userData.matKey = chave;
    m.userData.cor = 0xffffff;
    m.castShadow = dados.length<85;
    m.receiveShadow = true;
    dados.forEach(([x,y,z,a,b,c,cor,ry=0,rz=0,rx=0],i)=>{
      pomo.position.set(x,y,z); pomo.scale.set(a,b,c); pomo.rotation.set(rx,ry,rz,'YXZ'); pomo.updateMatrix();
      m.setMatrixAt(i,pomo.matrix); m.setColorAt(i,amostra.setHex(cor));
    });
    m.computeBoundingSphere();
    p.add(m);
    return m;
  };

  function montarTalhao(id,numero,origem,medidas,rota,cultura) {
    const [x,z] = origem, [w,d] = medidas;
    const p = add(raiz,grupo('Talhão adicional '+numero),x,0,z);
    p.userData.cultivoManual = true;
    p.userData.cultura = cultura;
    postos[id] = [x,0,z+d/2+.52];
    const sombria = 0x66452e, madeira = 0x765236;
    bloco(p,w,.07,d,0,-.035,0,'saibroVinicola',0x947050).castShadow = false;
    bloco(p,.44,.026,d,0,.013,0,'passeioVinicola',0xbfa986).castShadow = false;
    bloco(p,w,.016,.38,0,.014,d/2-.19,'passeioVinicola',0xbfa986).castShadow = false;
    const ramos = [], lenho = [], folhasInst = [], produtos = [], madeiraInst = [], fios = [], pedrinhas = [], petalas = [], leiras=[], madeirasTopos=[];
    const filas = d > 5 ? 4 : d<3.4 ? 2 : 3;
    for (let fila=0;fila<filas;fila++) {
      const zz = (fila-(filas-1)/2)*1.08;
      for(const lado of [-1,1]){
        const fora=w/2-.15, dentro=.39;
        leiras.push([lado*(fora+dentro)*.5,.006,zz,(fora-dentro)*.5,.111,.178,fila%2?sombria:0x71503a]);
      }
      for (let i=0;i<14;i++) {
        const xx = (i/13-.5)*(w-.25)+.048*Math.sin(i*2.39+fila);
        if (Math.abs(xx)>.25) pedrinhas.push([xx,.103,zz+Math.sin(i*1.21)*.13,.057,.018,.040,i%3?0x78543a:0x9b7955,i*2.39]);
      }
      if (rota?.tipo === 'vinha') for (const lado of [-1,1]) {
        const fim = w/2-.21, inicio = .55;
        for (const xx of [inicio,fim]) {
          madeiraInst.push([lado*xx,.85,zz,.092,1.70,.11,madeira]);
          madeirasTopos.push([lado*xx,1.714,zz,.101,.029,.123,0xba956a]);
        }
        for (const y of [.78,1.16,1.57]) fios.push([lado*(inicio+fim)*.5,y,zz,fim-inicio,.008,.013,0x77795d]);
        fios.push([lado*fim,1.14,zz,.049,.036,.028,0x6d715f]);
      }
      const plantasPorFila = w<3.4 ? 6 : 10;
      for (let k=0;rota && k<plantasPorFila-Number(rota.tipo==='apiario');k++) {
        const xx = (k/(plantasPorFila-1)-.5)*(w-.60);
        if (Math.abs(xx)<.47) continue;
        const varZ = Math.sin(k*2.7+fila)*.075;
        const a = (fila+1)*2.3+k*1.7;
        const cor = new THREE.Color(rota.folhagem).multiplyScalar(.89+(k%5)*.045).getHex();
        if (rota.tipo === 'vinha') {
          lenho.push([xx,.53,zz,.042,1.04,.042,madeira,0,Math.sin(a)*.053]);
          lenho.push([xx,.128,zz,.069,.09,.068,0x8b6442,a]);
          for(const lado of [-1,1])lenho.push([xx+lado*.117,1.048,zz,.021,.26,.022,madeira,0,lado*1.51]);
          for (let j=0;j<3;j++) {
            const x=xx+(j-1)*.135, y=1.30+(j%2)*.071;
            ramos.push([x,y,zz,.011,.54,.011,cor,0,.09*Math.sin(a+j)]);
          }
          // Dossel dos dois lados do arame, com a ponta das folhas caída
          for (let j=0;j<30;j++) {
            const q=k*97+fila*31+j, lado=j%2?1:-1, h=acaso(q,1), prof=.05+.13*Math.sin((.2+h*.7)*Math.PI)*(.5+acaso(q,2)*.7);
            const tom=new THREE.Color(cor).multiplyScalar(.72+prof*1.9+acaso(q,3)*.16).getHex(), t=.86+acaso(q,4)*.45;
            folhasInst.push([xx+(acaso(q,5)-.5)*.62,1.05+h*.68,zz+lado*prof,t,t,t,tom,(lado>0?0:Math.PI)+(acaso(q,6)-.5)*1.5,(acaso(q,7)-.5)*.5,.95+acaso(q,8)*.35]);
          }
          const lado = k%3===0?-1:1, cauda = zz+lado*.07, cacho = rota.cacho??1, baga=rota.baga??.039;
          ramos.push([xx+.066,1.080,cauda,.010,.237,.010,0x808349,0,-.09]);
          ramos.push([xx+.058,.967,cauda,.008,.177*cacho,.008,0x93935a,0,.09]);
          for (const [n,raio,queda] of [[6,.060,0],[5,.050,.042],[4,.038,.080],[2,.019,.113],[1,0,.143]]) for(let j=0;j<n;j++){
            const v=j*Math.PI*2/n+a+queda*18;
            const tinta=new THREE.Color(rota.fruto).multiplyScalar(.80+(j%5)*.088).getHex();
            const r=baga*(1-queda*1.45+(j%3)*.032);
            produtos.push([xx+.066+Math.cos(v)*raio*cacho,.982-queda*cacho,cauda+Math.sin(v)*raio*cacho,r,r*1.10,r,tinta,v]);
          }
        } else if (rota.tipo === 'cana' || rota.tipo === 'cereal') {
          const alta = rota.tipo === 'cana';
          for (let j=-1;j<=1;j++) {
            const y = (alta ? 1.70 : .68)*(1+.13*Math.sin(a+j)), pos = xx+j*(alta?.09:.066);
            ramos.push([pos,y/2,zz+varZ,.022*(alta?1.18:.6),y,.023*(alta?1.18:.6),cor,0,j*.05]);
            if (alta) {
              for (const f of [.28,.44,.60,.77,.91]) ramos.push([pos,y*f,zz+varZ,.025,.026,.027,0x87a35f]);
              for (let f=0;f<8;f++) folhasInst.push([pos,y*(.62+f*.054),zz+varZ,1,1,.86+acaso(k*9+f,9)*.3,cor,a+(f%2)*Math.PI+acaso(k+f,10)*.9,0,-.5-f*.12]);
            } else {
              for (const f of [.44,.71]) folhasInst.push([pos,y*f,zz+varZ,.82,.70,.91,cor,a+f*5,0,-.51]);
              for (let g=0;g<5;g++) {
                const lado=g%2===0?-1:1;
                produtos.push([pos+lado*.015,y+.007+g*.021,zz+varZ,.014,.022,.014,rota.fruto,0,lado*.36]);
                ramos.push([pos+lado*.018,y+.065+g*.02,zz+varZ,.0024,.090,.0022,0xd3b775,0,lado*.33]);
              }
            }
          }
        } else if (rota.tipo === 'apiario') {
          if (k%4 === 0 && fila%2 === 0) {
            for (const y of [.20,.34,.49]) madeiraInst.push([xx,y,zz,.44,.13,.38,[0xc99263,0xb3764e,0xcbad77][(k+fila)%3]]);
            madeiraInst.push([xx,.58,zz,.52,.051,.46,0x7f6549]);
            fios.push([xx,.243,zz+.199,.085,.028,.010,0x4a3929]);
          } else {
            ramos.push([xx,.21,zz+varZ,.020,.34,.020,cor,0,Math.sin(a)*.12]);
            folhasInst.push([xx,.20,zz+varZ,1,.87,1,cor,a], [xx,.255,zz+varZ,.84,.82,.85,cor,a+Math.PI]);
            produtos.push([xx,.386,zz+varZ,.047,.025,.047,0xd3933f]);
            for (let pa=0;pa<6;pa++) petalas.push([xx,.38,zz+varZ,.72,.73,.83,k%3===0?0xc3a1d8:k%2===0?0xf4e3a8:0xe9ce62,pa*Math.PI/3,0,-.17]);
          }
        } else {
          lenho.push([xx,.26,zz,.044,.51,.044,madeira]);
          for(let j=0;j<5;j++){
            const ang=j*2.399+a,A=Math.sin(ang),B=Math.cos(ang),h=.24+j*.062,q=.20+(4-j)*.025;
            const rl=Math.hypot(q,.16);
            lenho.push([xx+A*q*.5,h+.08,zz+B*q*.5,.012,rl,.012,madeira,Math.atan2(-B,A),-Math.atan2(q,.16)]);
            for(let t=0;t<3;t++){
              const f=.40+t*.26;
              folhasInst.push([xx+A*q*f,h+.16*f,zz+B*q*f,1.14-t*.17,.98,1.07,cor,ang+(t%2?.73:-.63),0,-.44+t*.15]);
            }
            const px=xx+A*q*.78,pz=zz+B*q*.78,py=h+.102;
            produtos.push([px,py,pz,.025,.024,.025,[0x405b79,0x526783,0x415572][j%3]]);
            produtos.push([px+A*.027,py-.008,pz+B*.027,.021,.020,.021,0x485b76]);
          }
        }
      }
      // Duas faixas bloqueiam só os pés das plantas; o corredor central fica livre.
      for (const [a,b] of [[-w/2+.14,-.56],[.56,w/2-.14]]) colisoes.push([x+a,x+b,z+zz-.192,z+zz+.192]);
    }
    const soloLeiras=montarInstancias(p,leiraLote,'solo',leiras);
    if(soloLeiras)soloLeiras.castShadow=false;
    montarInstancias(p,caixas,'madeiraPoste',madeiraInst);
    montarInstancias(p,caixas,'madeiraTopoRural',madeirasTopos);
    montarInstancias(p,caixas,'inoxEscuro',fios);
    montarInstancias(p,solo,'solo',pedrinhas);
    if (rota) {
      const flora=add(p,grupo('Cultivo do talhão'),0,0,0);
      montarInstancias(flora,cilindro,rota.tipo==='cana'||rota.tipo==='cereal'?'colmo':'folhaJovem',ramos);
      montarInstancias(flora,cilindro,'casca',lenho);
      const matFolha={vinha:'folhaPalmada',cana:'folhaLonga',cereal:'folhaLonga',apiario:'folhaOval',arbustos:'folha'};
      montarInstancias(flora,folhas[rota.tipo],matFolha[rota.tipo],folhasInst);
      const forma = montarInstancias(flora,frutoGeo,rota.tipo==='vinha'?(rota.branca?'uvaBranca':'uvaTinta'):'folhaJovem',produtos);
      colheitas.push({id,flora,forma,flor:montarInstancias(flora,florGeo,'flor',petalas)});
    }
    const ladoPlaca = w/2-.48;
    bloco(p,.10,.84,.10,ladoPlaca,.42,d/2-.10,'madeira',madeira);
    placa(p,1.68,.40,ladoPlaca,.895,d/2-.022,`TALHÃO ADICIONAL ${numero}`,rota?.rotulo ?? 'LIVRE PARA PLANTAR');
    parcelas.push(p);
  }

  function descartarFilhos() {
    for (const filho of [...raiz.children]) {
      filho.traverse(o => {
        if (!o.isMesh) return;
        if (o.isInstancedMesh) o.dispose();
        else o.geometry?.dispose();
        if (!o.userData.matKey && o.material?.map) { o.material.map.dispose(); o.material.dispose(); }
      });
      filho.removeFromParent();
    }
  }
  function sincronizar() {
    if (descartado) return;
    const nivel = nivelExpansaoPlantacao(s,'campo');
    const ativos = talhoesCampoAtivos(s), talhoes = s.fermentados?.talhoes ?? {};
    const chave = JSON.stringify([nivel,s.tipo,...ativos.map(({id})=>[talhoes[id]?.cultura,talhoes[id]?.uva])]);
    if (chave !== exibida) {
      exibida = chave;
      descartarFilhos();
      colisoes.length = parcelas.length = colheitas.length = 0;
      for (const id of Object.keys(postos)) delete postos[id];
      if (nivel) bloco(raiz,2.55,.033,2.10,-28.18,-.0165,2.75,'passeioVinicola',0xbfab8c).castShadow = false;
      for (const {id,numero} of ativos) {
        const cultivo=talhoes[id], produto=cultivo?.cultura;
        let rota=rotas[produto];
        if (produto==='vinho') {
          const uva=Object.hasOwn(uvas,cultivo.uva)?cultivo.uva:s.tipo==='branco'?'chardonnay':'merlot';
          rota={...rota,...uvas[uva],branca:uva==='chardonnay'||uva==='moscatel',rotulo:UVAS[uva].toLocaleUpperCase('pt-BR')};
        }
        if (nivel>=3) {
          const p = [[-32.94,3.51],[-32.94,-3.12],[-29.98,3.51],[-29.98,-3.12],[-32.94,.19],[-29.98,.19]][numero-1];
          montarTalhao(id,numero,p,[2.58,2.66],rota,produto);
        } else if (numero===1) montarTalhao(id,numero,[-31.57,2.53],nivel>1?[6.12,5.15]:[4.90,4.68],rota,produto);
        else montarTalhao(id,numero,[-31.57,-2.76],[5.24,4.42],rota,produto);
      }
    }
    amadurecer();
  }
  function amadurecer() {
    const tempo=Number(s.tempo)||0;
    for (const {id,flora,forma,flor} of colheitas) {
      const cultivo=s.fermentados?.talhoes?.[id];
      if (!cultivo) continue;
      const pronto=cultivo.prontoEm<=tempo;
      const duracao=OPCOES_TALHAO_CAMPO[cultivo.cultura]?.duracao ?? 1;
      flora.scale.y=.58+.42*(1-THREE.MathUtils.clamp((cultivo.prontoEm-tempo)/duracao,0,1));
      if (forma) forma.visible=pronto;
      if (flor) flor.visible=pronto;
    }
  }
  sincronizar();
  return {raiz,colisoes,parcelas,postos,sincronizar,tick:amadurecer,dispose(){
    descartado = true;
    descartarFilhos();
    for (const geo of [...Object.values(folhas),leiraLote,solo,frutoGeo,florGeo,cilindro,caixas]) geo.dispose();
    raiz.removeFromParent();
  }};
}
