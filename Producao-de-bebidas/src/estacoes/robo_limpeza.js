import * as T from '../../vendor/three.module.js';
import { materialMaquina, caixaMaquina, cilindroMaquina } from './acabamento_maquinas.js';

// Tiny rigid, decorative cleaning vehicle. Position and navigation are owned
// by the caller, so these model updates only touch local pivots and light cues.
const CORES={
  branco:0xd6e2dc, aro:0x9bb5b5, petroleo:0x365a63, grafite:0x23383c,
  borracha:0x253033, inox:0xb2c0c3, cobre:0xd3a964, teal:0x51b69d,
  gelo:0x95e3e1, laranja:0xe6a24d, nylon:0x526f74,
};
const cube=new T.BoxGeometry(1,1,1);
const cyl=new T.CylinderGeometry(1,1,1,18);
const smallCyl=new T.CylinderGeometry(1,1,1,10);
const tyreTorus=new T.TorusGeometry(1,.08,6,18);
const ball=new T.SphereGeometry(1,14,10);
const pinTube=new T.CylinderGeometry(1,1,1,7);

function chapaArredondada(w,d,h,r,b=.006){
  const x=-w/2,y=-d/2;
  const s=new T.Shape();
  s.moveTo(x+r,y); s.lineTo(x+w-r,y); s.quadraticCurveTo(x+w,y,x+w,y+r);
  s.lineTo(x+w,y+d-r); s.quadraticCurveTo(x+w,y+d,x+w-r,y+d);
  s.lineTo(x+r,y+d); s.quadraticCurveTo(x,y+d,x,y+d-r);
  s.lineTo(x,y+r); s.quadraticCurveTo(x,y,x+r,y);
  const geo=new T.ExtrudeGeometry(s,{
    depth:h-b*2,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:b,bevelThickness:b,curveSegments:9,
  });
  geo.translate(0,0,-(h-b*2)/2);
  geo.rotateX(-Math.PI/2); // placa horizontal, altura no eixo y
  return geo;
}

export function criarRoboLimpeza(){
  const g=new T.Group(),doca=new T.Group();
  g.name='Robô autônomo de limpeza';doca.name='Doca do robô de limpeza';
  g.userData.tipo='roboLimpeza';doca.userData.tipo='docaLimpeza';

  const materiais=new Map(), geometrias=new Set();
  function material(c,k='fosco'){
    const id=c+':'+k;
    if(!materiais.has(id))materiais.set(id,k==='lente'?new T.MeshStandardMaterial({color:c,roughness:.12,metalness:.1,envMapIntensity:.8}):materialMaquina(c,k==='metal'?'metal':c===CORES.borracha?'borracha':'pintado'));
    return materiais.get(id);
  }
  const parte=(p,n,geom,x,y,z,sx,sy,sz,m)=>{
    const o=new T.Mesh(geom,m);o.name=n;o.position.set(x,y,z);o.scale.set(sx,sy,sz);p.add(o);return o;
  };
  const caixa=(p,n,x,y,z,w,h,d,c,k)=>parte(p,n,caixaMaquina(w,h,d),x,y,z,w,h,d,material(c,k));
  const cily=(p,n,x,y,z,r,h,c,k,geo=cyl)=>parte(p,n,geo===cyl?cilindroMaquina(r,h):geo,x,y,z,r,h,r,material(c,k));
  const cilx=(p,n,x,y,z,r,w,c,k,geo=cyl)=>{
    const o=cily(p,n,x,y,z,r,w,c,k,geo);o.rotation.z=Math.PI/2;return o;
  };
  const placa=(p,n,x,y,z,w,d,h,r,c,k)=>{
    const geo=chapaArredondada(w,d,h,r);geometrias.add(geo);
    return parte(p,n,geo,x,y,z,1,1,1,material(c,k));
  };
  const grupo=(p,n,x=0,y=0,z=0)=>{const o=new T.Group();o.name=n;o.position.set(x,y,z);p.add(o);return o;};
  function suporteEntre(p,n,a,b,raio,c,k,geo=pinTube){
    const P=new T.Vector3(...a),Q=new T.Vector3(...b),D=Q.clone().sub(P);
    const o=parte(p,n,geo,(P.x+Q.x)/2,(P.y+Q.y)/2,(P.z+Q.z)/2,raio,D.length(),raio,material(c,k));
    o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),D.normalize());
    return o;
  }
  const lampada=(cor,intensidade)=>new T.MeshStandardMaterial({
    color:cor,emissive:cor,emissiveIntensity:intensidade,roughness:.34,
  });

  const C=CORES;
  placa(g,'Chassi inferior e cavidades das escovas',0,.078,-.015,.440,.433,.068,.076,C.grafite);
  placa(g,'Aro baixo de proteção contínua',0,.108,.004,.534,.475,.045,.097,C.borracha);
  placa(g,'Carcaça principal de cantos arredondados',0,.160,-.012,.506,.458,.073,.084,C.branco);
  placa(g,'Tampa superior de manutenção',0,.206,-.015,.436,.367,.027,.064,C.aro,'metal');
  placa(g,'Tampa dentada do cartucho',0,.225,-.103,.292,.139,.019,.039,C.branco);
  placa(g,'Fecho saliente da tampa',0,.237,-.044,.107,.022,.009,.010,C.petroleo);
  placa(g,'Friso perimetral colorido',0,.128,.001,.514,.466,.013,.087,C.petroleo);
  placa(g,'Anteparo frontal de borracha',0,.100,.228,.385,.069,.057,.024,C.borracha);
  for(const x of [-.206,.206]){
    placa(g,'Defletor dianteiro integrado à carcaça',x,.101,.168,.092,.126,.057,.028,C.borracha);
    caixa(g,'Apoio de suspensão dianteira',x*.83,.071,.114,.081,.043,.073,C.petroleo);
    suporteEntre(g,'Braço da suspensão frontal',[x*.83,.091,.133],[x*.60,.043,.174],.017,C.inox,'metal');
    caixa(g,'Batente inferior da suspensão',x*.60,.043,.174,.047,.025,.047,C.grafite);
  }

  const sensor=grupo(g,'Lidar de segurança no topo',0,.228,.047);
  cily(sensor,'Base presa à tampa',0,.006,0,.071,.027,C.petroleo,'metal');
  cily(sensor,'Corpo cilíndrico do Lidar',0,.029,0,.058,.029,C.grafite);
  cily(sensor,'Anel óptico escurecido',0,.045,0,.056,.011,C.petroleo,'lente');
  const cabeça=grupo(sensor,'Cabeça sensora que gira',0,.046,0);
  caixa(cabeça,'Abertura do emissor Lidar',0,0,.052,.041,.009,.010,C.gelo,'lente');
  cily(sensor,'Tampinha superior do Lidar',0,.056,0,.055,.010,C.inox,'metal');
  // Pontos de visão próximos ao para-choque. Não há holofotes livres da carcaça.
  for(const x of [-.127,.127]){
    caixa(g,'Moldura do sensor dianteiro',x,.128,.238,.093,.042,.033,C.petroleo);
    caixa(g,'Lente dianteira escurecida',x,.128,.257,.071,.027,.008,C.grafite,'lente');
    caixa(g,'Diodo interno do sensor',x,.128,.262,.035,.009,.004,C.gelo,'lente');
  }
  const indicador=lampada(C.teal,.16);
  placa(g,'Moldura do indicador de estado',0,.232,-.048,.133,.024,.007,.010,C.grafite);
  for(const x of [-.037,0,.037]){
    parte(g,'Indicador no encaixe da tampa',cube,x,.236,-.048,.024,.005,.013,indicador);
  }
  for(const x of [-.146,.146])for(const z of [-.168,.116])
    cily(g,'Fixação sextavada da tampa',x,.220,z,.010,.009,C.petroleo,'metal',smallCyl);

  const rodas=[];
  for(const lado of [-1,1]){
    const centro=lado*.217;
    const eixo=grupo(g,lado<0?'Roda esquerda com banda texturizada':'Roda direita com banda texturizada',
      centro,.050,-.054);
    cilx(eixo,'Pneu apoiado no piso',0,0,0,.050,.065,C.borracha);
    const banda=parte(eixo,'Borda da banda de rodagem',tyreTorus,lado*.033,0,0,.044,.044,.044,material(C.petroleo));
    banda.rotation.y=Math.PI/2;
    cilx(eixo,'Cubo metálico da roda',lado*.036,0,0,.031,.012,C.inox,'metal');
    cilx(eixo,'Fixação no centro do cubo',lado*.044,0,0,.012,.007,C.petroleo,'metal',smallCyl);
    for(let i=0;i<7;i++){
      const a=i*2*Math.PI/7;
      const marca=caixa(eixo,'Segmento da borracha de contato',0,Math.cos(a)*.046,Math.sin(a)*.046,.054,.009,.009,C.petroleo);
      marca.rotation.x=a;
    }
    rodas.push(eixo);
  }
  const rodaFrontal=grupo(g,'Rodízio dianteiro sob o braço',0,.027,.159);
  cilx(rodaFrontal,'Banda do rodízio central',0,0,0,.027,.039,C.borracha);
  cilx(rodaFrontal,'Eixo do rodízio central',.023,0,0,.012,.009,C.inox,'metal');
  caixa(g,'Garfo preso ao suporte do chassi',0,.067,.159,.036,.074,.042,C.petroleo);
  const escovas=[];
  for(const lado of [-1,1]){
    const x=lado*.147,z=.169;
    cily(g,'Carcaça encaixada do motor de escova',x,.043,z,.034,.043,C.grafite);
    const escova=grupo(g,lado<0?'Escova lateral esquerda':'Escova lateral direita',x,.013,z);
    cily(escova,'Cubo de fixação da escova',0,.007,0,.028,.027,C.teal);
    for(let i=0;i<3;i++){
      const a=2*Math.PI*i/3, braço=grupo(escova,'Braço com cerdas presas');
      braço.rotation.y=a;
      caixa(braço,'Suporte de nylon da escova',0,.001,.038,.020,.011,.043,C.nylon);
      for(const dx of [-.010,0,.010]){
        suporteEntre(braço,'Feixe de cerdas encosta no piso',[dx,.003,.050],[dx*1.6,-.007,.096],.0045,C.nylon);
      }
    }
    escovas.push(escova);
  }
  // Rolo entre as rodas, discreto de lado, bem visível na inspeção inferior.
  const rolo=grupo(g,'Rolo de limpeza no rasgo inferior',0,.043,.020);
  cilx(rolo,'Núcleo do rolo inferior',0,0,0,.023,.258,C.petroleo);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,o=caixa(rolo,'Lâmina de silicone radial',0,.022*Math.cos(a),.022*Math.sin(a),.231,.008,.009,C.teal);
    o.rotation.x=a;
  }
  caixa(g,'Guia traseira da rodo de silicone',0,.039,-.190,.307,.044,.022,C.petroleo);
  caixa(g,'Lâmina inferior traseira',0,.018,-.198,.282,.023,.010,C.borracha);
  for(const x of [-.052,.052]){
    caixa(g,'Rebaixo dos contatos elétricos traseiros',x,.093,-.237,.065,.047,.019,C.grafite);
    caixa(g,'Contato elétrico traseiro',x,.093,-.248,.039,.023,.008,C.cobre,'metal');
  }

  // Doca: contatos no rebaixo da parede, rampas à frente e pés no solo.
  placa(doca,'Base antiderrapante da doca',0,.013,0,.655,.568,.025,.049,C.borracha);
  placa(doca,'Base de aço da doca',0,.035,-.008,.636,.549,.023,.046,C.inox,'metal');
  placa(doca,'Trilho de apoio rebaixado',0,.053,.086,.551,.317,.012,.032,C.petroleo);
  const spline=new T.Shape();
  spline.moveTo(0,0);spline.lineTo(.148,0);spline.lineTo(.148,.031);spline.closePath();
  const rampa=new T.ExtrudeGeometry(spline,{depth:.49,bevelEnabled:false,steps:1}).translate(-.074,0,-.245);
  rampa.rotateY(Math.PI/2);geometrias.add(rampa);
  parte(doca,'Rampa frontal inclinada para dentro da doca',rampa,0,.025,.210,1,1,1,material(C.aro,'metal'));
  placa(doca,'Gabinete traseiro fixo',0,.204,-.195,.586,.155,.319,.033,C.petroleo);
  placa(doca,'Tampo do gabinete traseiro',0,.368,-.196,.600,.165,.024,.037,C.branco);
  caixa(doca,'Nicho aberto da conexão',0,.141,-.111,.338,.149,.026,C.grafite);
  for(const lado of [-1,1]){
    const x=lado*.288;
    placa(doca,'Guias laterais fixas à plataforma',x,.083,.036,.064,.391,.070,.015,C.grafite);
    caixa(doca,'Friso de aproximação preso à guia',x,.121,.053,.040,.009,.311,C.teal);
    caixa(doca,'Batente de aproximação em borracha',lado*.214,.100,-.108,.059,.095,.031,C.borracha);
  }
  for(const x of [-.052,.052]){
    caixa(doca,'Isolante do terminal da doca',x,.107,-.088,.060,.047,.025,C.petroleo);
    caixa(doca,'Terminal metálico da doca',x,.107,-.071,.036,.026,.015,C.cobre,'metal');
  }
  caixa(doca,'Moldura do status da doca',0,.295,-.108,.311,.079,.025,C.grafite);
  caixa(doca,'Placa de leitura da doca',0,.295,-.093,.288,.056,.009,C.petroleo);
  const sinalDoca=lampada(C.teal,.30);
  for(const x of [-.083,0,.083]){
    parte(doca,'LED no encaixe da doca',cube,x,.295,-.087,.035,.016,.005,sinalDoca);
  }
  for(const x of [-.210,.210]){
    for(let i=0;i<4;i++)caixa(doca,'Aberturas baixas de ventilação',x,.168+i*.025,-.113,.102,.010,.012,C.grafite);
    cily(doca,'Fixação do topo',x,.382,-.191,.010,.008,C.petroleo,'metal',smallCyl);
  }

  // Keep calls low without merging wheel/brush transforms into the main chassis.
  // The parents remain independently animated, and all contacts still use meshes.
  function compactarCaixas(p){
    const porMaterial=new Map();
    for(const o of p.children){
      if(!o.isMesh||o.geometry!==cube)continue;
      const lista=porMaterial.get(o.material)||[];
      lista.push(o);porMaterial.set(o.material,lista);
    }
    for(const [material,lista] of porMaterial){
      if(lista.length<3)continue;
      const lote=new T.InstancedMesh(cube,material,lista.length);
      lote.name='Detalhes repetidos presos a '+p.name;
      lista.forEach((o,i)=>{o.updateMatrix();lote.setMatrixAt(i,o.matrix);});
      lote.instanceMatrix.needsUpdate=true;
      lote.computeBoundingBox();lote.computeBoundingSphere();
      p.remove(...lista);p.add(lote);
    }
  }
  for(const p of [g,doca,rolo,...rodas])compactarCaixas(p);

  let fase=0, faseLimpeza=0;
  function atualizar({t=0,dt,ativo=false,efeitos=true,andando=false}={}){
    const emMovimento=!!ativo&&!!andando;
    if(emMovimento){
      if(Number.isFinite(dt)){
        const passo=T.MathUtils.clamp(dt,0,.12);
        fase=(fase+passo*8.6)%(Math.PI*2);
        faseLimpeza=(faseLimpeza+passo*13.0)%(Math.PI*2);
      }else{
        fase=(t*8.6)%(Math.PI*2);
        faseLimpeza=(t*13.0)%(Math.PI*2);
      }
      for(const roda of rodas)roda.rotation.x=-fase;
      rodaFrontal.rotation.x=-fase*1.6;
      escovas[0].rotation.y=faseLimpeza;
      escovas[1].rotation.y=-faseLimpeza;
      rolo.rotation.x=faseLimpeza;
      cabeça.rotation.y=fase*.5;
    }
    indicador.emissiveIntensity=emMovimento?(efeitos===false?.46:.46+.20*Math.sin(fase*1.2)):.14;
    // Quando parado, as peças ficam no último ângulo; a doca mantém sinal fixo.
  }
  function dispose(){
    for(const mesh of [g,doca]){
      mesh.traverse(m=>{if(m.isInstancedMesh)m.dispose();});
      mesh.removeFromParent();
    }
    for(const m of [...materiais.values(),indicador,sinalDoca])m.dispose();
    for(const geo of geometrias)geo.dispose();
  }
  return {g,doca,atualizar,dispose};
}

