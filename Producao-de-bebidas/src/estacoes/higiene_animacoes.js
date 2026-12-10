import * as T from '../../vendor/three.module.js';

// Linguagem visual de limpeza da simulação; sem procedimentos ou ajustes de
// equipamentos reais. A água quente e a névoa ficam numa câmara cenográfica.
export function faseHigieneVisual(progresso,ativo){
  if(!ativo)return 'espera';
  const p=T.MathUtils.clamp(Number(progresso)||0,0,1);
  return p<.18?'preparo':p<.80?'lavagem':'conferencia';
}

const C={metal:0x9bb2b6,claro:0xdae8e8,azul:0x296b79,escuro:0x233d43,
  vedacao:0x273839,cinza:0x687d80,boro:0x33464c,branco:0xf0f2e5,
  verde:0x71d8b3,ambar:0xf5b95c,agua:0x76c8e7,vidro:0xb6def0};
const eixoY=new T.Vector3(0,1,0), rumoSegmento=new T.Vector3();
const noRaycast=()=>{};
function kit(){
  const cubo=new T.BoxGeometry(1,1,1);
  const cilindro=new T.CylinderGeometry(1,1,1,13);
  const esfera=new T.SphereGeometry(1,9,7);
  const materiais=new Map();
  function mat(c,t){
    const k=c+':'+t;
    if(!materiais.has(k)){
      const p=t==='metal'?{roughness:.36,metalness:.44}:t==='vidro'?
        {transparent:true,opacity:.18,depthWrite:false,roughness:.20,side:T.DoubleSide}:
        t==='agua'?{transparent:true,opacity:.62,depthWrite:false,roughness:.28}:
        t==='nevoa'?{transparent:true,opacity:.32,depthWrite:false,roughness:.58}: {roughness:.68};
      materiais.set(k,new T.MeshStandardMaterial({color:c,...p}));
    }
    return materiais.get(k);
  }
  const por=(p,n,g,x,y,z,w,h,d,c,t='pintura')=>{
    const o=new T.Mesh(g,mat(c,t));o.name=n;o.position.set(x,y,z);o.scale.set(w,h,d);
    o.raycast=noRaycast;o.userData.ignorarRaio=true;
    if(t==='vidro')o.renderOrder=4;
    p.add(o);return o;
  };
  const caixa=(p,n,x,y,z,w,h,d,c,t)=>por(p,n,cubo,x,y,z,w,h,d,c,t);
  const cil=(p,n,x,y,z,r,h,c,t='metal')=>por(p,n,cilindro,x,y,z,r,h,r,c,t);
  const bola=(p,n,x,y,z,s,c,t)=>por(p,n,esfera,x,y,z,s,s,s,c,t);
  const disco=(p,n,x,y,z,r,h,c,t)=>{
    const m=cil(p,n,x,y,z,r,h,c,t);m.rotation.x=Math.PI*.5;return m;
  };
  function grupo(p,n,x=0,y=0,z=0){
    const o=new T.Group();o.name=n;o.position.set(x,y,z);p.add(o);return o;
  }
  function indicador(p,n,x,y,z){
    disco(p,'Aro preso à chapa',x,y,z,.030,.018,C.vedacao);
    const o=disco(p,n,x,y,z+.012,.021,.019,C.ambar);
    o.material=new T.MeshStandardMaterial({color:C.ambar,emissive:C.ambar,emissiveIntensity:.02,roughness:.42});
    return (cor,intensidade)=>{o.material.color.setHex(cor);o.material.emissive.setHex(cor);o.material.emissiveIntensity=intensidade;};
  }
  return {caixa,cil,bola,disco,grupo,indicador};
}
function segmento(o,a,b,r){
  const rumo=rumoSegmento.copy(b).sub(a);
  const l=rumo.length();
  o.position.copy(a).addScaledVector(rumo,.5);
  o.quaternion.setFromUnitVectors(eixoY,l>1e-5?rumo.multiplyScalar(1/l):eixoY);
  o.scale.set(r,Math.max(l,.001),r);
}
const vetor=(x,y,z)=>new T.Vector3(x,y,z);

export function montarBaiaLavagem(pai,{x=0,y=0,z=0,giro=0}={}){
  const k=kit(),{caixa,cil,bola,disco,grupo,indicador}=k;
  const raiz=grupo(pai,'Baia protegida de lavagem para utensílios',x,y,z);
  raiz.rotation.y=giro;
  for(const xx of [-.409,.409])for(const zz of [-.216,.216]){
    cil(raiz,'Pé da baia',xx,.024,zz,.050,.048,C.vedacao,'pintura');
    caixa(raiz,'Coluna apoiada no piso',xx,.341,zz,.052,.615,.054,C.azul,'metal');
  }
  caixa(raiz,'Tapete de recolha na área molhada isolada',0,.014,.497,.967,.027,.462,C.escuro);
  caixa(raiz,'Travessa inferior da bancada',0,.234,-.196,.823,.057,.052,C.azul,'metal');
  caixa(raiz,'Apoio sob a cuba',0,.621,0,.935,.063,.566,C.azul,'metal');
  caixa(raiz,'Fundo da cuba de recolha',0,.674,0,.886,.042,.532,C.metal,'metal');
  for(const xx of [-.442,.442])caixa(raiz,'Parede lateral elevada de contenção',xx,.808,0,.057,.313,.554,C.claro,'metal');
  caixa(raiz,'Anteparo traseiro e parede molhada',0,.892,-.263,.935,.512,.054,C.claro,'metal');
  caixa(raiz,'Aba de contenção dianteira',0,.757,.266,.934,.138,.055,C.metal,'metal');
  caixa(raiz,'Aro da aba dianteira',0,.833,.278,.940,.030,.068,C.azul,'metal');
  caixa(raiz,'Proteção de borda da parede traseira',0,1.150,-.267,.951,.031,.063,C.azul,'metal');
  const dreno=cil(raiz,'Ralo interior fixo na cuba',-.168,.698,-.110,.069,.016,C.vedacao);
  for(let i=0;i<4;i++)caixa(dreno,'Fenda realçada do ralo',-.41+i*.26,.48,0,.111,.165,1.06,C.metal);
  const saida=vetor(.366,.915,-.205);
  disco(raiz,'Engate da mangueira ancorado no anteparo',saida.x,saida.y,-.238,.038,.063,C.metal);
  const suporte=vetor(.354,.912,.118);
  caixa(raiz,'Braçadeira hospedeira da pistola',suporte.x,.803,suporte.z,.104,.039,.086,C.azul,'metal');
  caixa(raiz,'Suporte da braçadeira',.431,.803,.102,.045,.155,.035,C.metal,'metal');
  const mang=grupo(raiz,'Mangueira com engate fixo');
  const tramos=Array.from({length:8},(_,i)=>cil(mang,'Parte flexível · '+(i+1),saida.x,saida.y,saida.z,.017,.022,C.boro,'pintura'));
  const juntas=Array.from({length:7},(_,i)=>bola(mang,'Junção flexível · '+(i+1),saida.x,saida.y,saida.z,.017,C.boro));
  const cabeca=grupo(raiz,'Cabeça da mangueira');
  caixa(cabeca,'Empunhadura da mangueira',0,-.048,-.038,.041,.102,.049,C.vedacao);
  caixa(cabeca,'Gatilho moldado',0,-.053,.006,.021,.061,.031,C.ambar);
  caixa(cabeca,'Carcaça do bico',0,.012,.019,.065,.055,.130,C.azul);
  disco(cabeca,'Anel do bico',0,.012,.086,.038,.030,C.metal);
  disco(cabeca,'Saída do bico sem emissão ociosa',0,.012,.103,.022,.008,C.vedacao);
  const jato=cil(raiz,'Jato de água recolhido na cuba',0,.68,0,.010,.001,C.agua,'agua');
  jato.visible=false;
  const espuma=grupo(raiz,'Pingos opcionais recolhidos na cuba');
  espuma.userData.efeitoOpcional=true;
  espuma.visible=false;
  const gotas=Array.from({length:5},(_v,i)=>bola(espuma,'Pingo contido · '+(i+1),0,.70,0,.008,C.agua,'agua'));
  const luz=indicador(raiz,'Indicador da baia de lavagem',.329,1.039,-.223);
  const clin=vetor(.093,.705,-.104);
  const maoLocal=new T.Vector3(), rum=new T.Vector3(),bico=new T.Vector3();
  const ponta=vetor(0,.012,.107),frente=vetor(0,0,1);
  const curva=new T.CatmullRomCurve3([saida,vetor(.426,.723,-.083),vetor(.384,.711,.223),suporte.clone()]);
  const pontos=Array.from({length:9},()=>new T.Vector3());
  let repousoPronto=false;
  const ordem=[
    {nome:'preparo',cor:C.ambar,forca:.24},
    {nome:'lavagem',cor:C.agua,forca:.59},
    {nome:'conferencia',cor:C.verde,forca:.25}
  ];
  function atualizar({mao,t=0,ativo=false,fase='espera',efeitos=true}={}){
    const ouv=!!mao?.isObject3D&&!!ativo&&fase==='lavagem';
    if(ouv){
      mao.getWorldPosition(maoLocal);
      raiz.worldToLocal(maoLocal);
      // Fora do alcance, estaciona sem jato. O bico não pode atravessar a baia
      // nem mudar o alvo para fora da cuba em função da pose do ator.
      if(maoLocal.x<-.62||maoLocal.x>.62||maoLocal.y<.64||maoLocal.y>1.44||maoLocal.z<.13||maoLocal.z>.75){
        maoLocal.copy(suporte);
      }
    } else maoLocal.copy(suporte);
    const naMao=ouv&&maoLocal.distanceToSquared(suporte)>.0005;
    const alvo=naMao?vetor(clin.x+.102*Math.sin(t*5.2),clin.y,clin.z+.075*Math.cos(t*3.4)):clin;
    cabeca.position.copy(maoLocal);
    cabeca.quaternion.setFromUnitVectors(frente,rum.copy(alvo).sub(maoLocal).normalize());
    bico.copy(ponta).applyQuaternion(cabeca.quaternion).add(cabeca.position);
    jato.visible=naMao;
    if(naMao)segmento(jato,bico,alvo,.012+.002*Math.sin(t*10));
    espuma.visible=naMao&&efeitos!==false;
    if(espuma.visible){
      gotas.forEach((o,i)=>{
        const s=((t*2.5+i*.19)%1+1)%1,a=i*2.39;
        o.position.set(alvo.x+Math.cos(a)*s*.091,.712+Math.sin(s*Math.PI)*.066,alvo.z+Math.sin(a)*s*.069);
      });
    }
    if(naMao||!repousoPronto){
      curva.points[3].copy(maoLocal);
      for(let i=0;i<9;i++)curva.getPoint(i/8,pontos[i]);
      tramos.forEach((o,i)=>segmento(o,pontos[i],pontos[i+1],.015));
      juntas.forEach((o,i)=>o.position.copy(pontos[i+1]));
      repousoPronto=!naMao;
    }
    const co=ordem.find(o=>o.nome===fase);
    luz(co?.cor??C.cinza,co?.forca??0);
    raiz.userData.etapaLimpeza=fase;
    raiz.userData.jatoContido=naMao;
  }
  atualizar();
  return {raiz,atualizar};
}

export function montarLavadoraHigiene(pai,{x=0,y=0,z=0,giro=0,nome='Lavadora de câmara fechada'}={}){
  const k=kit(),{caixa,cil,bola,disco,grupo,indicador}=k;
  const raiz=grupo(pai,nome,x,y,z);raiz.rotation.y=giro;
  for(const xx of [-.225,.225])for(const zz of [-.176,.176])cil(raiz,'Sapata do gabinete',xx,.027,zz,.042,.054,C.vedacao,'pintura');
  caixa(raiz,'Chassi inferior da lavadora',0,.083,0,.558,.087,.462,C.azul,'metal');
  for(const xx of [-.265,.265])caixa(raiz,'Painel lateral fechado',xx,.423,0,.043,.638,.460,C.claro,'metal');
  caixa(raiz,'Fecho traseiro',0,.420,-.219,.553,.641,.036,C.claro,'metal');
  caixa(raiz,'Tampa superior vedada',0,.752,0,.575,.049,.471,C.claro,'metal');
  caixa(raiz,'Chapa fixa abaixo da vigia',0,.156,.216,.558,.073,.049,C.azul,'metal');
  caixa(raiz,'Chapa fixa acima da vigia',0,.681,.216,.558,.065,.049,C.azul,'metal');
  caixa(raiz,'Berço e rebaixo da câmara',0,.201,-.009,.464,.055,.424,C.metal,'metal');
  const c=grupo(raiz,'Câmara selada — demonstração visual',0,.426,.030);
  disco(c,'Parede de fundo do tambor',0,0,-.157,.198,.027,C.escuro);
  const moldura=new T.Shape(),r=.251;
  moldura.moveTo(-r,-r);moldura.lineTo(r,-r);moldura.lineTo(r,r);moldura.lineTo(-r,r);moldura.closePath();
  const furo=new T.Path();furo.absarc(0,0,.197,0,Math.PI*2,true);moldura.holes.push(furo);
  const face=new T.Mesh(new T.ExtrudeGeometry(moldura,{depth:.041,bevelEnabled:false,curveSegments:16}),
    new T.MeshStandardMaterial({color:C.azul,metalness:.35,roughness:.37}));
  face.name='Porta opaca vedada da câmara';face.position.set(0,.426,.186);face.raycast=noRaycast;raiz.add(face);
  const aro=new T.Mesh(new T.TorusGeometry(.198,.014,8,26),
    new T.MeshStandardMaterial({color:C.vedacao,roughness:.69}));
  aro.name='Guarnição da vigia vedada';aro.position.set(0,.426,.231);aro.raycast=noRaycast;raiz.add(aro);
  disco(raiz,'Vigia circular vedada',0,.426,.221,.189,.012,C.vidro,'vidro');
  for(const yy of [.399,.459])caixa(raiz,'Suporte do puxador fechado',.220,yy,.238,.026,.023,.032,C.metal,'metal');
  caixa(raiz,'Puxador da porta fixa neste ciclo',.224,.430,.261,.029,.097,.028,C.escuro);
  const rotor=grupo(c,'Tambor interno da lavagem fechada',0,0,-.026);
  disco(rotor,'Centro preso ao eixo do tambor',0,0,.028,.056,.085,C.cinza);
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3;
    const o=caixa(rotor,'Nervura interna de lavagem',Math.sin(a)*.112,Math.cos(a)*.112,-.015,.018,.128,.119,C.metal,'metal');
    o.rotation.z=-a;
  }
  const arco=new T.Mesh(new T.TorusGeometry(.174,.007,6,28),
    new T.MeshStandardMaterial({color:C.agua,emissive:C.agua,emissiveIntensity:.03,roughness:.45}));
  arco.name='Anel de água contido atrás da vigia';arco.position.z=.044;arco.raycast=noRaycast;c.add(arco);
  const dentro=grupo(c,'Vapor contido atrás da vigia',0,0,.073);
  dentro.userData.efeitoOpcional=true;
  const vapor=Array.from({length:5},(_v,i)=>bola(dentro,'Névoa local contida · '+(i+1),0,0,0,.026,C.branco,'nevoa'));
  const status=indicador(raiz,'Indicador da lavagem fechada',-.170,.688,.249);
  let faseTambor=0;
  function atualizar({t=0,dt,ativo=false,fase='espera',efeitos=true}={}){
    const ligado=!!ativo&&fase==='lavagem';
    if(ligado)faseTambor=(faseTambor+Math.max(0,Math.min(.12,dt??.016))*4.7)%(2*Math.PI);
    rotor.rotation.z=-faseTambor;
    arco.visible=ligado;
    arco.material.emissiveIntensity=ligado?.39+.22*Math.sin(t*5)**2:0;
    dentro.visible=ligado&&efeitos!==false;
    if(dentro.visible){
      vapor.forEach((o,i)=>{
        const f=((t*.64+i*.19)%1+1)%1;
        o.position.set(Math.sin(i*2.39+t)*.110,(f-.5)*.205,Math.cos(i)*.022);
        o.scale.setScalar(.013+.017*Math.sin(Math.PI*f));
      });
    }
    status(ligado?C.ambar:fase==='conferencia'?C.verde:fase==='preparo'?C.cinza:C.escuro,
      ligado?.78:fase==='conferencia'?.40:0);
    raiz.userData.etapaLimpeza=fase;
    raiz.userData.cicloFechado=ligado;
  }
  atualizar();
  return {raiz,atualizar};
}
