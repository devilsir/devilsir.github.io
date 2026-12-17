import * as THREE from '../../../vendor/three.module.js';
import { aoAtualizar, caixa, cilindro, grupo, tubo, V } from '../../render/kit.js';
import { malha } from '../../render/temas.js';
import { rotuloAdubo } from './rotulos_adubos.js';
import { tramaEmbalagem } from '../acabamento_embalagem.js';

const SEG=36, TAU=Math.PI*2;
function pontoSaco([rX,y,rZ],j) {
  const a=TAU*j/SEG, s=Math.sin(a), c=Math.cos(a);
  const arredondar=v=>Math.sign(v)*Math.pow(Math.abs(v),.66);
  const amassar=1+Math.sin(a*3+y*13)*.024+Math.cos(a*5-y*11)*.011;
  return [arredondar(s)*rX*amassar, y+(y>.62?(Math.sin(a*2)*.010+Math.cos(a*3)*.005):0), arredondar(c)*rZ*amassar];
}
function peleSaco(aneis, inicio=0, fim=SEG, etiqueta=false) {
  const pos=[],uv=[],idx=[],cols=fim-inicio+1, arco=[0];
  if(etiqueta){
    const ref=aneis[Math.floor(aneis.length/2)];
    for(let j=inicio+1;j<=fim;j++){
      const a=pontoSaco(ref,j-1),b=pontoSaco(ref,j);
      arco.push(arco.at(-1)+Math.hypot(b[0]-a[0],b[2]-a[2]));
    }
  }
  for(let i=0;i<aneis.length;i++) for(let j=inicio;j<=fim;j++){
    const p=pontoSaco(aneis[i],j);
    if(etiqueta) p[2]+=.00065;
    pos.push(...p);
    uv.push(etiqueta?arco[j-inicio]/arco.at(-1):j/SEG*2,
      etiqueta?(aneis[i][1]-aneis[0][1])/(aneis.at(-1)[1]-aneis[0][1]):aneis[i][1]*2);
    const k=i*cols+j-inicio;
    if(i+1<aneis.length&&j<fim)idx.push(k,k+1,k+cols,k+1,k+cols+1,k+cols);
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setIndex(idx);g.computeVertexNormals();
  if(!etiqueta) {
    const n=g.attributes.normal;
    for(let i=0;i<aneis.length;i++) {
      const a=i*cols,b=a+cols-1;
      const v=new THREE.Vector3(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();
      n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z);
    }
  }
  return g;
}

function corpoSaco({ aberto, cor, id, titulo, subtitulo, faixa }) {
  const saco = grupo(aberto ? 'Saco aberto de composto' : 'Saco costurado de NPK');
  const aneis=[[.001,.008,.001],[.204,.008,.106],[.251,.058,.123],[.265,.144,.125],
    [.266,.245,.124],[.255,.357,.125],[.249,.477,.119],[.240,.565,.114],
    [.229,.630,.106],[.226,.661,.105]];
  if(aberto) {
    // Vira a trama para formar uma borda espessa e a parede interna do saco.
    aneis.push([.233,.691,.111],[.219,.703,.098],[.205,.681,.089],[.194,.647,.082],[.173,.596,.070],[.001,.585,.001]);
  } else {
    aneis.push([.222,.684,.075],[.216,.699,.042],[.207,.702,.008],[.001,.701,.001]);
  }
  const trama=tramaEmbalagem(aberto?'juta':'kraft');
  const mat=new THREE.MeshStandardMaterial({color:cor,map:trama,roughness:.92});
  const casca=new THREE.Mesh(peleSaco(aneis),mat);
  casca.castShadow=casca.receiveShadow=true;
  saco.add(casca);
  const etiqueta=rotuloAdubo({id,titulo,subtitulo,faixa,geometria:peleSaco(aneis.slice(3,8),-4,4,true)});
  etiqueta.userData.rotuloCurvo=true;
  saco.add(etiqueta);
  const pontosLinha=(r, ini, fim)=>Array.from({length:fim-ini+1},(_,i)=>{
    const [x,y,z]=pontoSaco(r,i+ini);
    return V(x,y,z+.002);
  });
  for(const r of [aneis[2], aberto?aneis[10]:aneis[11]]) {
    const corLinha=aberto?0x8b6748:0x9d815e;
    saco.add(tubo(pontosLinha(r,-7,7),{raio:aberto?.0035:.003,chave:'tecido',cor:corLinha,flanges:false}));
  }
  const rCostura=aberto?aneis[10]:aneis[11];
  const pontos=pontosLinha(rCostura,-7,7);
  const costura=new THREE.InstancedMesh(new THREE.BoxGeometry(.014,.004,.004),new THREE.MeshStandardMaterial({color:aberto?0xe1ba88:0xcbb48b,roughness:.9}),pontos.length-1);
  const piv=new THREE.Object3D();
  for(let i=1;i<pontos.length;i++) {
    const p=pontos[i-1],q=pontos[i];
    piv.position.copy(p).lerp(q,.5);piv.position.z+=.003;
    piv.rotation.set(0,-Math.atan2(q.z-p.z,q.x-p.x),i%2?.36:-.27);
    piv.updateMatrix();costura.setMatrixAt(i-1,piv.matrix);
  }
  saco.add(costura);
  if (aberto) {
    const terra=malha(new THREE.IcosahedronGeometry(.187,2),'solo',0x48301f);
    terra.scale.set(1,.187,.435);terra.position.y=.655;saco.add(terra);
    const carga=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.011,0),new THREE.MeshStandardMaterial({roughness:1}),30);
    for(let i=0;i<30;i++){
      const a=i*2.39996,d=Math.sqrt((i+.5)/30)*.9;
      piv.position.set(Math.cos(a)*.174*d,.675+(1-d*d)*.017,Math.sin(a)*.072*d);
      piv.rotation.set(a*.25,a,a*.37);piv.scale.set(.7+(i%4)*.19,.56,1);piv.updateMatrix();
      carga.setMatrixAt(i,piv.matrix);carga.setColorAt(i,new THREE.Color([0x543625,0x765334,0x8f6946,0x3b2a20][i%4]));
    }
    saco.add(carga);
  }
  return saco;
}

function bombonaAdubo() {
  const obj = grupo('Bombona de adubo líquido');
  const s = new THREE.Shape();
  s.moveTo(-.218, .046); s.quadraticCurveTo(-.247, .046, -.247, .088);
  s.lineTo(-.247, .485); s.quadraticCurveTo(-.241, .553, -.173, .558);
  s.lineTo(.115, .558); s.quadraticCurveTo(.22, .558, .23, .478);
  s.lineTo(.23, .096); s.quadraticCurveTo(.225, .045, .185, .046); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: .209, bevelEnabled: true, bevelThickness: .038, bevelSize: .019, bevelSegments: 3, curveSegments: 10 });
  geo.translate(0, 0, -.105);
  obj.add(malha(geo, 'plastico', 0x1e6463));
  const gargalo = cilindro(.065,.076,.058,'plastico',0x185957,28);
  gargalo.position.set(-.142,.582,0);
  const tampa = cilindro(.079,.079,.049,'plasticoEscuro',0x263434,28);
  tampa.position.set(-.142,.623,0);
  obj.add(gargalo,tampa, tubo([V(.014,.54,-.005),V(.026,.666,-.005),V(.172,.666,-.005),V(.185,.544,-.005)],
    { raio: .024, chave: 'plastico', cor: 0x387f79, flanges: false }));
  for (let i = 0; i < 20; i++) {
    const a = i * Math.PI / 10;
    const dente = caixa(.009,.035,.006,'plasticoEscuro',0x435456);
    dente.position.set(-.142 + Math.sin(a) * .078,.623,Math.cos(a)*.078);
    dente.rotation.y = a;
    obj.add(dente);
  }
  // A tampa frontal extrudada inclui o avanço do bisel na profundidade.
  const visor = caixa(.035,.193,.009,'plastico',0x78a69a);
  visor.position.set(.168,.294,.147);obj.add(visor);
  const nivel = caixa(.026,.118,.006,'plastico',0x478d67);
  nivel.position.set(.168,.259,.154);obj.add(nivel);
  for(let i=0;i<5;i++){
    const risco=caixa(i%2?.010:.018,.0025,.003,'plasticoEscuro',0x32655c);
    risco.position.set(.170,.220+i*.04,.158);obj.add(risco);
  }
  for(const y of [.079,.114,.491]) {
    const friso=caixa(.337,.010,.009,'plastico',y>.4?0x438d83:0x275e58);
    friso.position.set(-.015,y,.143);obj.add(friso);
  }
  return obj;
}

function bandejaAmostra(){
  const g=grupo('Bandeja em inox com fundo e bordas elevadas');
  const base=caixa(.405,.012,.177,'inoxEscovado',0x65706b);base.position.y=.006;g.add(base);
  const contorno=new THREE.Shape();
  contorno.moveTo(-.215,-.100);contorno.lineTo(.215,-.100);contorno.lineTo(.215,.10);contorno.lineTo(-.215,.10);contorno.closePath();
  const vao=new THREE.Path();
  vao.moveTo(-.197,-.083);vao.lineTo(-.197,.083);vao.lineTo(.197,.083);vao.lineTo(.197,-.083);vao.closePath();contorno.holes.push(vao);
  const borda=new THREE.ExtrudeGeometry(contorno,{depth:.022,bevelThickness:.004,bevelSize:.004,bevelSegments:1,steps:1,curveSegments:1});
  borda.rotateX(-Math.PI*.5);g.add(malha(borda,'inoxEscovado',0x82968b));
  return g;
}

function copoAmostra(){
  const g=grupo('Copo graduado com adubo liquido');
  const perfil=[[0,0],[.055,0],[.059,.006],[.072,.078],[.073,.103],[.067,.104],[.062,.077],[.051,.013],[0,.013]];
  const parede = new THREE.LatheGeometry(perfil.map(([x,y])=>new THREE.Vector2(x,y)),24);
  g.add(malha(parede,'vidro',0xc9ece4));
  const nivel=cilindro(.064,.052,.060,'liquido',0x94cf76,22);nivel.position.y=.042;
  g.add(nivel);
  for(let i=0;i<4;i++){
    const y=.027+i*.017, marca=caixa(i%2?.025:.018,.002,.001,'plasticoEscuro',0x36594d);
    marca.position.set(-.009,y,.058+y*.14);g.add(marca);
  }
  return g;
}

export function adubosVinhedo(getAdubo) {
  const estacao = grupo('Adubos do vinhedo');
  estacao.position.set(5.04, 0, 3.79);
  for(let i=0;i<6;i++){
    const lado=-1.185+i*.474;
    const tabua=caixa(.444,.048,1.06,'madeiraCerca',[0xa87d57,0x9d724e,0xad845c][i%3]);
    tabua.position.set(lado,.084,0);
    estacao.add(tabua);
  }
  for (const z of [-.38, 0, .38]) {
    const longarina = caixa(2.83,.055,.106,'madeira',0x69503c);
    longarina.position.set(0,.032,z);
    estacao.add(longarina);
  }
  const itens = [
    ['granulado', 'NPK', 'GRANULADO', 0xddd1a8, '#8b521a'],
    ['natural', 'COMPOSTO', 'ORGÂNICO', 0x9f754b, '#5e482b'],
    ['liquido', 'NPK', 'LÍQUIDO', 0x1e6463, '#125a54'],
  ];
  for (const [i,[id,titulo,subtitulo,cor,faixa]] of itens.entries()) {
    const unidade = grupo(titulo);
    unidade.position.set((i - 1) * .92, .108, -.1);
    const info={id,titulo,subtitulo,faixa};
    const obj = id === 'liquido' ? bombonaAdubo() : corpoSaco({ aberto: id === 'natural', cor, ...info });
    if(id === 'liquido'){
      const etiqueta=rotuloAdubo({...info,geometria:new THREE.PlaneGeometry(.298,.232)});
      // The front of the extruded panel lies at local z=.142.
      etiqueta.position.set(-.027,.354,.14265);
      obj.position.y=-.027;
      obj.add(etiqueta);
    }
    unidade.add(obj);

    const bandeja=bandejaAmostra();
    bandeja.position.set(0,.006,.382);
    unidade.add(bandeja);
    if (id === 'liquido') {
      const visor=copoAmostra();
      visor.position.set(0,.018,.38);
      unidade.add(visor);
    } else {
      const n = id === 'natural' ? 28 : 38;
      const grao = new THREE.IcosahedronGeometry(id === 'natural' ? .027 : .013,0);
      const mat = new THREE.MeshStandardMaterial({ roughness: .84 });
      const conjunto = new THREE.InstancedMesh(grao,mat,n);
      const pos = new THREE.Object3D();
      for (let j = 0; j < n; j++) {
        pos.position.set(-.17 + ((j * 59) % 100) * .0034,.036 + (j % 3) * .003,.31 + ((j * 43) % 100) * .0014);
        pos.rotation.set(j * 1.78, j * .43, j * 2.19);
        pos.scale.setScalar(.75 + (j % 5) * .10);
        pos.updateMatrix();
        conjunto.setMatrixAt(j,pos.matrix);
        conjunto.setColorAt(j, new THREE.Color(id === 'natural' ? [0x654128,0x926641,0x563b29][j % 3] : [0xebe4d0,0xcaaf82,0xb98a60][j % 3]));
      }
      unidade.add(conjunto);
    }
    const marca = caixa(.37,.014,.032,'pinturaVerde',0x58d2a0);
    marca.position.set(0,.012,.54);
    unidade.add(marca);
    aoAtualizar(unidade, () => { marca.visible = getAdubo() === id; });
    estacao.add(unidade);
  }
  return estacao;
}
