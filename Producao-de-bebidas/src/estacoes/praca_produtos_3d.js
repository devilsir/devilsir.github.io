import * as T from '../../vendor/three.module.js';
import { geometriaEtiquetaCurva } from './etiqueta3d.js';

// Native lightweight presentation: one vertex-colored mesh and at most one
// printed label mesh per product. The case and stock policy live in the Praça.
const receitas={
  pao:['PÃO DA CASA','fermentação natural','bread',0xb86a30,0x80452c],
  baguete:['BAGUETE','crosta dourada','baguette',0xc78340,0x8d562c],
  pao_integral:['PÃO INTEGRAL','com cereais','whole',0x93603c,0x745030],
  queijo:['QUEIJO ARTESANAL','da casa','cheese',0xead892,0xc49752],
  queijo_fresco:['QUEIJO FRESCO','laticínios','fresh',0xfff0cb,0xe3c896],
  queijo_curado:['QUEIJO CURADO','laticínios','aged',0xe9c16e,0xa5653a],
  iogurte:['IOGURTE','natural','yogurt',0xf3e4d5,0x73644d],
  iogurte_morango:['IOGURTE','morango','yogurt',0xf1bac1,0x9d3e57],
  iogurte_amora:['IOGURTE','amora','yogurt',0xd5bfda,0x634872],
  leite_fermentado:['LEITE','fermentado','milk',0xe7eee9,0x407673],
  kefir:['KEFIR','da casa','kefir',0xefddbb,0x827048],
  picles:['PICLES','conserva','pickles',0x7e9254,0x456b54],
  chucrute:['CHUCRUTE','conserva','kraut',0xdaca8e,0x947241],
  sanduiche_queijo:['SANDUÍCHE','de queijo','sandwich',0xf7cf6b,0x9a6534],
  sanduiche_picles:['SANDUÍCHE','com picles','sandwich',0x769254,0x567144],
  licor_jabuticaba:['LICOR','jabuticaba','liqueur',0x78254f,0x74385d],
  licor_amora:['LICOR','amora','liqueur',0x9c304e,0x913f5a],
  licor_acerola:['LICOR','acerola','liqueur',0xe27942,0x9c4437],
  licor_jambu:['LICOR','jambu','liqueur',0x8da640,0x527849],
  refri_limao:['REFRIGERANTE','limão','soda',0xbecb62,0x4c7642],
  refri_guarana:['REFRIGERANTE','guaraná','soda',0xc78947,0x8d4d38],
};
const paletteHex=n=>'#'+n.toString(16).padStart(6,'0');
const unitBox=new T.BoxGeometry(1,1,1);
const unitSphere=new T.SphereGeometry(1,10,7);
const unitCylinder=new T.CylinderGeometry(1,1,1,16);
const bowl=(points,segments=16)=>new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),segments);
const samples=Object.entries(receitas);
const tagFont='system-ui, sans-serif';
const ys=(p,height)=>{
  for(let i=1;i<p.length;i++){
    const [r0,y0]=p[i-1], [r1,y1]=p[i];
    if(y1>y0 && y0<=height && height<=y1)return r0+(r1-r0)*(height-y0)/(y1-y0);
  }
  return 0;
};
// O vidro e o conteúdo são volumes separados: a transparência da parede
// não altera a cor do licor. Mantém um espaço de ar acima do menisco.
function adicionarLicor(extras,perfil,cor,base,altura,folga,sx=1,sy=1){
  const alturaMenisco=altura-.0015;
  const alturas=[base,...perfil.map(([,y])=>y).filter(y=>y>base&&y<alturaMenisco),alturaMenisco];
  const lateral=alturas.map(y=>[Math.max(.001,ys(perfil,y)-folga),y]);
  const r=lateral.at(-1)[0];
  const geo=bowl([[0,base],...lateral,[r*.94,altura],[r*.76,altura-.0008],[0,altura-.0008]],24);
  geo.scale(sx,sy,sx);
  const pos=geo.getAttribute('position'), cores=new Float32Array(pos.count*3);
  const fundo=new T.Color(cor).multiplyScalar(.80), topo=new T.Color(cor).multiplyScalar(1.05), c=new T.Color();
  for(let j=0;j<pos.count;j++)c.copy(fundo).lerp(topo,(pos.getY(j)/sy-base)/(altura-base)).toArray(cores,j*3);
  geo.setAttribute('color',new T.BufferAttribute(cores,3));
  extras.push(['liquidoLicor',geo]);
}
function rotulos(){
  if(typeof document==='undefined')return null;
  const c=document.createElement('canvas'); c.width=1024;c.height=1024;
  const x=c.getContext('2d'); if(!x)return null;
  for(let i=0;i<samples.length;i++){
    const [id,[nome,tipo,,fruta,tinta]]=samples[i], left=(i%4)*256, top=Math.floor(i/4)*160;
    x.fillStyle='#f2e7c9';x.fillRect(left,top,256,160);
    x.fillStyle=paletteHex(tinta);x.fillRect(left,top+5,256,14);x.fillRect(left,top+140,256,14);
    x.lineWidth=3;x.strokeStyle=paletteHex(tinta);x.strokeRect(left+12,top+24,232,110);
    x.fillStyle=paletteHex(fruta);x.beginPath();x.ellipse(left+40,top+78,13,20,.3,0,Math.PI*2);x.fill();
    x.strokeStyle=paletteHex(tinta);x.beginPath();x.moveTo(left+42,top+58);x.lineTo(left+49,top+45);x.stroke();
    x.fillStyle='#2a2018';x.textAlign='center';
    let size=30; do{x.font='800 '+size--+'px '+tagFont;}while(x.measureText(nome).width>168&&size>13);
    x.fillText(nome,left+148,top+71);x.font='600 21px '+tagFont;x.fillText(tipo,left+146,top+101);
    x.font='700 12px '+tagFont;x.fillText('PRODUÇÃO DA CASA',left+140,top+123);
  }
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex;
}
function merge(peças){
  const positions=[],normal=[],cores=[],uv=[];
  const obj=new T.Object3D(), nm=new T.Matrix3(),v=new T.Vector3(),n=new T.Vector3();
  for(const [g,pos,scale,rot,color] of peças){
    obj.position.set(...pos);obj.scale.set(...scale);obj.rotation.set(...rot);obj.updateMatrix();
    nm.getNormalMatrix(obj.matrix);
    const p=g.attributes.position, nn=g.attributes.normal, u=g.attributes.uv, idx=g.index;
    const c=new T.Color(color);
    for(let j=0;j<(idx?.count??p.count);j++){
      const i=idx?idx.getX(j):j;
      v.fromBufferAttribute(p,i).applyMatrix4(obj.matrix);
      n.fromBufferAttribute(nn,i).applyNormalMatrix(nm);
      positions.push(v.x,v.y,v.z);normal.push(n.x,n.y,n.z);cores.push(c.r,c.g,c.b);
      uv.push(u?.getX(i)??0,u?.getY(i)??0);
    }
  }
  const g=new T.BufferGeometry();
  for(const [k,a,n] of [['position',positions,3],['normal',normal,3],['color',cores,3],['uv',uv,2]])
    g.setAttribute(k,new T.Float32BufferAttribute(a,n));
  g.computeBoundingSphere();
  return g;
}
function faixa(perfil,i,yMin,yMax,segmentos=16){
  const g=geometriaEtiquetaCurva({perfil,yMin,yMax,segmentos,angulo:1.99,folga:.00036});
  const uv=g.attributes.uv;
  for(let j=0;j<uv.count;j++)uv.setXY(j,((i%4)*256+5+246*uv.getX(j))/1024,
    1-(Math.floor(i/4)*160+155-151*uv.getY(j))/1024);
  return g;
}
function etiquetaMesa(i,w=.105,depth=.067){
  const g=new T.PlaneGeometry(w,depth);
  const uv=g.attributes.uv;
  for(let j=0;j<uv.count;j++)uv.setXY(j,((i%4)*256+5+246*uv.getX(j))/1024,1-(Math.floor(i/4)*160+155-151*uv.getY(j))/1024);
  g.rotateX(-Math.PI/2);g.translate(0,.011,.081);
  return g;
}
const prensa=[[0,0],[.053,0],[.057,.009],[.057,.099],[.050,.119],[.045,.121],[.045,.137],[.038,.137],[.039,.115],[.051,.096],[.052,.012],[0,.009]];
const perfis={
  yogurt:[[0,0],[.031,0],[.035,.008],[.048,.089],[.052,.091],[.052,.098],[.046,.098],[.043,.086],[.030,.009],[0,.007]],
  milk:[[0,0],[.033,0],[.038,.008],[.037,.073],[.034,.094],[.023,.104],[.024,.126],[0,.126]],
  kefir:[[0,0],[.041,0],[.047,.011],[.047,.092],[.042,.111],[.026,.133],[.026,.151],[0,.151]],
  liqueur:[[0,0],[.041,0],[.047,.011],[.046,.114],[.042,.143],[.025,.161],[.017,.182],[.017,.209],[0,.210]],
  soda:[[0,0],[.040,0],[.049,.012],[.048,.069],[.041,.087],[.044,.101],[.047,.126],[.043,.153],[.025,.182],[.017,.199],[.018,.217],[0,.218]],
  pickles:prensa,kraut:prensa,
};
const massaFicha=[[0,0],[.083,0],[.104,.005],[.110,.012],[.108,.020],[.105,.023],[.077,.012],[0,.012]];
const roundCheese=[[0,0],[.074,0],[.082,.009],[.081,.050],[.075,.057],[0,.059]];

// Cada receita tem seu próprio recipiente, tanto exposta quanto servida.
// A chave também permite que a interface escolha a legenda sem deduzir pela cor.
export const SERVICOS_3D_PRACA=Object.freeze({
  pao:['cesto oval com tecido','cesto de pão'],baguete:['luva de papel kraft','tábua comprida'],
  pao_integral:['bandeja de papel escuro','prato para fatias'],
  queijo:['tábua redonda com cabo','tábua de madeira'],queijo_fresco:['prato branco canelado','prato de porcelana'],
  queijo_curado:['tábua escura chanfrada','petisqueira de ardósia'],
  sanduiche_queijo:['bandeja de cerâmica clara','prato oval'],sanduiche_picles:['caixa de papel sálvia','prato verde com divisória'],
  picles:['frasco de vidro alto','tigela baixa de cerâmica'],chucrute:['pote de vidro abaulado','ramequim canelado'],
  iogurte:['pote tronco-cônico','taça baixa com colher'],
  iogurte_morango:['pote rosa com tampa de encaixe','tigela rosa com morangos'],
  iogurte_amora:['pote baixo com lacre roxo','tigela de borda roxa com amoras'],
  leite_fermentado:['frasco branco com tampa azul','copo branco estriado'],
  kefir:['garrafa leitosa com tampa dourada','copo baixo de vidro fosco'],
  licor_jabuticaba:['garrafa alta de ombros baixos','taça de haste'],
  licor_amora:['garrafa redonda de gargalo curto','taça bojuda'],
  licor_acerola:['garrafa longa com selo âmbar','cálice estreito'],
  licor_jambu:['garrafa baixa de ombros arredondados','copo baixo facetado'],
  refri_limao:['garrafa curva verde','copo alto de limão'],
  refri_guarana:['garrafa âmbar com frisos','copo alto de guaraná'],
});
const embalagemForma={
  iogurte_morango:[[0,0],[.032,0],[.040,.007],[.047,.019],[.050,.054],[.052,.075],[.047,.091],[.049,.099],[.043,.100],[.041,.081],[.042,.057],[.034,.012],[0,.009]],
  iogurte_amora:[[0,0],[.043,0],[.052,.009],[.053,.048],[.050,.069],[.045,.083],[.047,.091],[.040,.091],[.041,.077],[.046,.061],[.045,.016],[0,.009]],
  licor_amora:[[0,0],[.042,0],[.048,.009],[.056,.025],[.056,.076],[.052,.098],[.038,.123],[.020,.145],[.018,.177],[0,.177]],
  licor_acerola:[[0,0],[.034,0],[.039,.009],[.039,.134],[.037,.154],[.022,.174],[.017,.189],[.017,.224],[0,.224]],
  licor_jambu:[[0,0],[.049,0],[.054,.008],[.054,.069],[.052,.091],[.040,.118],[.022,.136],[.018,.162],[0,.162]],
  refri_limao:[[0,0],[.034,0],[.044,.009],[.045,.051],[.042,.076],[.045,.105],[.049,.129],[.043,.152],[.031,.164],[.017,.182],[.017,.206],[0,.206]],
  refri_guarana:[[0,0],[.040,0],[.046,.010],[.046,.031],[.041,.047],[.046,.066],[.046,.105],[.043,.140],[.030,.155],[.019,.168],[.018,.214],[0,.214]],
  picles:[[0,0],[.044,0],[.053,.005],[.055,.014],[.055,.108],[.049,.121],[.046,.134],[.038,.134],[.042,.121],[.047,.105],[.048,.015],[0,.009]],
  chucrute:[[0,0],[.046,0],[.056,.010],[.061,.023],[.061,.078],[.052,.098],[.048,.115],[.039,.115],[.043,.099],[.051,.078],[.052,.024],[.044,.009],[0,.008]],
};
const pratosCurvos={
  madeira:[[0,0],[.085,0],[.101,.004],[.104,.011],[.099,.017],[.087,.019],[.080,.012],[0,.012]],
  branco:[[0,0],[.074,0],[.091,.003],[.102,.009],[.104,.017],[.098,.024],[.092,.023],[.080,.013],[0,.013]],
  tigela:[[0,0],[.040,0],[.052,.006],[.061,.017],[.071,.037],[.080,.047],[.077,.053],[.070,.047],[.055,.026],[.042,.013],[0,.013]],
  ramequim:[[0,0],[.048,0],[.056,.008],[.061,.045],[.060,.055],[.052,.055],[.050,.023],[.041,.010],[0,.010]],
  bebida:[[0,0],[.039,0],[.044,.005],[.047,.038],[.052,.098],[.055,.148],[.049,.148],[.046,.096],[.043,.041],[.035,.011],[0,.011]],
  dose:[[0,0],[.033,0],[.038,.006],[.041,.044],[.043,.073],[.037,.073],[.035,.035],[.029,.009],[0,.009]],
  taca:[[0,0],[.044,0],[.047,.004],[.040,.009],[.011,.011],[.009,.033],[.010,.049],[.034,.064],[.047,.084],[.051,.109],[.046,.109],[.043,.088],[.031,.069],[.010,.055],[0,.053]],
  creme:[[0,0],[.037,0],[.044,.005],[.041,.020],[.060,.035],[.073,.055],[.071,.064],[.063,.058],[.048,.036],[.029,.025],[0,.024]],
};
function triangular(){
  const f=new T.Shape();f.moveTo(-.5,-.48);f.lineTo(.49,-.48);f.lineTo(-.08,.51);f.closePath();
  const g=new T.ExtrudeGeometry(f,{depth:1,bevelEnabled:true,bevelThickness:.1,bevelSize:.025,bevelSegments:1});
  g.rotateX(-Math.PI/2);g.translate(0,-.5,0);g.computeVertexNormals();return g;
}
const fatiaTri=triangular();
function bandejaForma(w=.186,d=.133){
  const pad=.013;
  const pt=new T.Shape();
  pt.moveTo(-w/2+pad,-d/2);pt.lineTo(w/2-pad,-d/2);pt.quadraticCurveTo(w/2,-d/2,w/2,-d/2+pad);
  pt.lineTo(w/2,d/2-pad);pt.quadraticCurveTo(w/2,d/2,w/2-pad,d/2);
  pt.lineTo(-w/2+pad,d/2);pt.quadraticCurveTo(-w/2,d/2,-w/2,d/2-pad);
  pt.lineTo(-w/2,-d/2+pad);pt.quadraticCurveTo(-w/2,-d/2,-w/2+pad,-d/2);pt.closePath();
  const geo=new T.ExtrudeGeometry(pt,{depth:.007,bevelThickness:.003,bevelSize:.003,bevelSegments:2,curveSegments:3});
  geo.rotateX(-Math.PI/2);geo.translate(0,.003,0);return geo;
}

export const PRODUTOS_3D_PRACA=Object.freeze(Object.keys(receitas));
export function criarMostruarioPraca() {
  const textura=rotulos(), mats={
    corpo:new T.MeshStandardMaterial({vertexColors:true,roughness:.64}),
    embalagem:new T.MeshStandardMaterial({vertexColors:true,roughness:.28,metalness:.05}),
    vidro:new T.MeshStandardMaterial({color:0xcde4da,roughness:.24,transparent:true,opacity:.22,depthWrite:false,side:T.DoubleSide}),
    vidroClaro:new T.MeshStandardMaterial({color:0xe5eede,roughness:.12,transparent:true,opacity:.32,depthWrite:false,side:T.DoubleSide}),
    vidroLicor:new T.MeshStandardMaterial({color:0x8ea9a7,roughness:.24,transparent:true,opacity:.48,depthWrite:false}),
    liquidoLicor:new T.MeshStandardMaterial({vertexColors:true,roughness:.34}),
    rotulo:new T.MeshStandardMaterial({map:textura,color:0xffffff,roughness:.82,polygonOffset:true,polygonOffsetFactor:-1,side:T.DoubleSide}),
  };
  const cache=new Map();
  function preparar(id,servir){
    const row=receitas[id];if(!row)return [];
    const i=PRODUTOS_3D_PRACA.indexOf(id),[,,tipo,cor,escuro]=row;
    const peças=[],temps=[], extras=[];
    const post=(g,c,x,y,z,sx=1,sy=1,sz=1,rot=[0,0,0])=>peças.push([g,[x,y,z],[sx,sy,sz],rot,c]);
    const caixa=(c,x,y,z,w,h,d,r)=>post(unitBox,c,x,y,z,w,h,d,r);
    const ovo=(c,x,y,z,w,h,d,r)=>post(unitSphere,c,x,y,z,w,h,d,r);
    const cil=(c,x,y,z,r,h)=>post(unitCylinder,c,x,y,z,r,h,r);
    const volta=(pts,c,x=0,y=0,z=0,sx=1,sy=1,sz=1)=>{const g=bowl(pts);temps.push(g);post(g,c,x,y,z,sx,sy,sz);};
    const madeira=0x9c6f45, marfim=0xf4ecd9, louca=0xf5ede3, verde=0x779383;
    const pao=['bread','whole','baguette'].includes(tipo);
    const queijo=['cheese','fresh','aged'].includes(tipo);
    const conserva=tipo==='pickles'||tipo==='kraut';
    const vegetal=tipo==='pickles';
    const prato=tipo==='sandwich'||queijo;
    function bandeja(c,w,d,x=0,z=0){const geo=bandejaForma(w,d);temps.push(geo);post(geo,c,x,0,z);}
    function bordasRamequim(c,r,y){for(let j=0;j<14;j++){
      const a=j*Math.PI/7;ovo(c,Math.sin(a)*r,y,Math.cos(a)*r,.0038,.018,.005,[0,a,0]);
    }}
    function colher(x,y,z,a,carvalho=0x9a8066){
      caixa(carvalho,x,y,z,.008,.004,.075,[0,a,0]);ovo(0xc8c4b4,x+.036*Math.sin(a),y-.004,z+.036*Math.cos(a),.016,.004,.020,[0,a,0]);
    }
    if(pao){
      const long=tipo==='baguette', integral=tipo==='whole';
      if(!long&&!integral){
        volta([[0,0],[.067,0],[.088,.011],[.099,.024],[.104,.034],[.096,.037],[.087,.024],[.076,.014],[0,.013]],0xb88950,0,0,0,1.12,1,.72);
        ovo(0xe7cf9c,0,.019,0,.101,.006,.061);
        for(let j=0;j<12;j++){const a=j*Math.PI/6;ovo(0xe0b478,Math.sin(a)*.111,.028,Math.cos(a)*.073,.004,.011,.004,[.28,a,0]);}
      }else if(long&&servir){
        bandeja(madeira,.110,.218);
        caixa(0x634a32,0,.012,-.085,.070,.004,.014);
      }else if(long){
        bandeja(0xc29a61,.119,.217);
        caixa(0xd6b480,-.050,.018,.019,.010,.022,.153);
        caixa(0xd6b480,.050,.018,.019,.010,.022,.153);
        caixa(0xe0c294,0,.021,.094,.104,.023,.017,[.23,0,0]);
        caixa(0xa96546,0,.016,.068,.113,.006,.012);
      }else{
        if(servir)volta(pratosCurvos.branco,0xdcd8c9,0,0,0,1.09,1,.76);
        else bandeja(0x9c7953,.218,.144);
        for(let j=0;j<3;j++){
          ovo(0x6a472e,.049+j*.015,.025,.038,.023,.018,.040,[.04,-.17,-.22]);
          ovo(0xcf9f61,.066+j*.015,.029,.040,.018,.003,.035,[-.10,-.17,-1.12]);
        }
      }
      const w=long?.042:integral?.066:.085,d=long?.106:.058;
      const ang=long?.22:0,bx=integral?-.027:0;
      ovo(escuro,bx,.051,0,w,.028,d,[0,ang,0]);
      ovo(cor,bx,.064,0,w,.039,d,[0,ang,0]);
      for(let k=-2;k<=2;k++){
        const a=k/2,bz=long?a*.068:a*.031,xx=long?bz*.22:k*.021;
        ovo(0xe6b678,bx+xx,.100-Math.abs(a)*.016,bz,.008,.0028,long?.028:.019,[0,.57,.22*a]);
      }
      for(let k=0;k<12;k++){
        const a=k*2.399,r=.20+(k%4)*.15;
        ovo(integral?0xe5c090:0xcc9750,bx+Math.sin(a)*w*r,.064+.039*Math.sqrt(1-r*r),Math.cos(a)*d*r,.003,.0016,.0045,[0,a,0]);
      }
    }else if(queijo){
      if(tipo==='cheese'){
        volta(pratosCurvos.madeira,madeira);
        caixa(madeira,0,.008,-.095,.060,.013,.045);
        caixa(0x5f4b39,0,.016,-.112,.024,.003,.006);
        volta(roundCheese,cor,-.019,.013,-.021,.89,1,.89);
        cil(0xc39c64,-.019,.041,-.021,.074,.035);
        cil(0xeed49c,-.019,.060,-.021,.072,.009);
      }else if(tipo==='fresh'){
        volta(pratosCurvos.branco,louca);
        volta([[.080,.018],[.083,.017],[.086,.018]],0x699483);
        post(fatiaTri,cor,-.022,.040,-.028,.131,.054,.115,[0,.31,.02]);
        post(fatiaTri,0xf2d49e,-.022,.065,-.028,.129,.006,.113,[0,.31,.02]);
      }else{
        bandeja(0x504341,.194,.157);
        for(let j=0;j<3;j++){
          const a=j*.16-.4;
          caixa(escuro,-.052+.043*j,.035,-.025,.046,.047,.064,[0,a,.05]);
          caixa(cor,-.052+.043*j,.060,-.025,.044,.010,.060,[0,a,.05]);
          for(let k=0;k<2;k++)ovo(0xb88747,-.052+.043*j+.012*k,.066,-.035+.026*k,.005,.0014,.005);
        }
      }
      for(let j=0;j<3;j++)caixa(cor,.044+.010*j,.025,.034+.012*j,.052,.014,.023,[0,-.59,.075]);
      if(servir){
        ovo(0x678056,-.053,.020,.060,.023,.004,.012,[0,.5,.10]);
        ovo(0x829362,-.042,.024,.055,.018,.004,.009,[0,-.5,.20]);
      }
    }else if(tipo==='sandwich'){
      const picles=id==='sanduiche_picles';
      if(picles){
        if(servir)volta(pratosCurvos.branco,verde,0,0,0,1.03,1,.82);
        else {
          bandeja(0xb1a585,.206,.158);
          for(const x of [-.096,.096])caixa(0xb6c39c,x,.020,0,.010,.025,.154);
          caixa(0xb6c39c,0,.021,-.074,.195,.023,.010);
        }
      }else volta(pratosCurvos.branco,marfim,0,0,0,1.07,1,.78);
      if(servir){
        const a=picles?0x6c8b4d:0xe6d090;
        for(let j=0;j<4;j++)ovo(a,.057+.007*(j%2),.026,.039+.012*j,.014,.007,.012,[.06,j,.27]);
      }
      for(const [part,ang] of [[[-.043,.029],.33],[[.026,-.032],-.48]]){
        for(const [y,cc,sc] of [[.026,0xb57843,1],[.039,0xe5b868,.96],[.047,0x568148,.96],[.056,cor,.97],[.065,0xb17647,1],[.077,0xe6b577,.98]]){
          post(fatiaTri,cc,part[0],y,part[1],.106*sc,.011,.085*sc,[0,ang,.085]);
        }
        for(let j=0;j<6;j++)ovo(0xd8a05f,part[0]+.024*Math.sin(j*2.4),.085,part[1]-.005+.022*Math.cos(j*2.4),.0032,.0019,.005,[0,j,0]);
      }
    }else if(conserva&&servir){
      volta(vegetal?pratosCurvos.tigela:pratosCurvos.ramequim,vegetal?0x6d8c87:0xc7935f);
      if(!vegetal)bordasRamequim(0xe5ab78,.060,.029);
      for(let k=0;k<18;k++){
        const a=k*2.399,d=.012+(k%5)*.007,y=.028+.007*(k%4);
        ovo(k%3===0?escuro:cor,Math.sin(a)*d,y,Math.cos(a)*d,vegetal?.014:.018,vegetal?.006:.003,.009,[.14,a,.26]);
      }
      colher(.051,.031,-.047,.46);
    }else if(servir){
      const liqueur=tipo==='liqueur',yog=tipo==='yogurt',soft=tipo==='soda';
      const yHaste=id==='licor_acerola'||id==='licor_jabuticaba';
      const yPote=id==='iogurte_morango';
      const taza=liqueur?(yHaste||id==='licor_amora'?pratosCurvos.taca:pratosCurvos.dose):yog?(yPote?pratosCurvos.ramequim:pratosCurvos.creme):tipo==='kefir'?pratosCurvos.dose:pratosCurvos.bebida;
      const tonal=yog?id==='iogurte_amora'?0x9b7ca4:yPote?0xcd8093:0xf1ebd7:tipo==='milk'?0xb4c8c0:soft?0xadc3b4:0xe1eddd;
      const sx=id==='licor_amora'?1.13:id==='licor_acerola'?.80:1, sy=id==='licor_acerola'?1.17:id==='licor_amora'?.89:1;
      if(liqueur||soft||tipo==='kefir'){
        const geo=bowl(taza);geo.scale(sx,sy,sx);extras.push([liqueur?'vidroLicor':'vidroClaro',geo]);
      }else volta(taza,tonal,0,0,0,sx,sy,sx);
      if(yog){
        cil(cor,0,.045,0,.049,.015);
        for(let j=0;j<6;j++){
          const a=j*2.4;
          ovo(id==='iogurte'?0xf9f1d9:escuro,.032*Math.sin(a),.053,.029*Math.cos(a),.008,.005,.008,[0,a,.16]);
        }
        colher(.048,.062,-.027,.64);
      }else if(liqueur){
        const haste=taza===pratosCurvos.taca;
        adicionarLicor(extras,haste?[[.010,.055],[.031,.069],[.043,.088],[.046,.109]]:
          [[.029,.009],[.035,.035],[.037,.073]],cor,haste?.059:.013,haste?.091:.053,.0018,sx,sy);
      }else{
        const h=(tipo==='kefir'?.052:.105)*sy;
        const r=(taza===pratosCurvos.taca?.039:taza===pratosCurvos.dose?.036:.046)*sx;
        const base=taza===pratosCurvos.taca?.055*sy:.012;
        const boca=taza===pratosCurvos.taca?Math.min(r,(.014+((h-base)/sy)*.82)*sx):r;
        const corpo=taza===pratosCurvos.taca?.009*sx:Math.max(.022,r-.010);
        volta([[0,base],[corpo,base],[Math.max(corpo,boca-.005),h-.005],[boca,h],[0,h]],cor);
        cil(tipo==='milk'||tipo==='kefir'?0xe9dec5:cor,0,h,0,boca,.004);
        if(soft){
          for(let j=0;j<7;j++)ovo(0xf3d9b1,.025*Math.sin(j*2.399),h+.004,.032*Math.cos(j*2.399),.004,.0018,.004);
          if(id==='refri_limao'){ovo(0xccd582,.040,.122,.021,.026,.006,.023,[.49,0,-.38]);ovo(0xdce6a9,.042,.127,.022,.021,.002,.018,[.49,0,-.38]);}
          else caixa(0xcfa26e,-.012,.133,-.008,.005,.083,.005,[.19,0,.16]);
        }else if(tipo==='milk')for(let j=0;j<9;j++){
          const a=j*Math.PI*2/9;ovo(0xb1c8b8,Math.sin(a)*.044,.060,Math.cos(a)*.044,.0025,.037,.0025);
        }
      }
    }else{
      const profile=embalagemForma[id]??perfis[tipo];
      if(conserva){
        extras.push(['vidro',bowl(profile)]);
        const top=vegetal?.135:.114;
        for(let k=0;k<21;k++){
          const a=k*2.399,d=.019+(k%4)*.009,y=.022+.017*(k%5);
          ovo(k%3===0?escuro:cor,Math.sin(a)*d,y,Math.cos(a)*d,vegetal?.011:.018,vegetal?.025:.007,.009,[.39,a,.42]);
        }
        cil(vegetal?0xc4a364:0xad6a47,0,top+.005,0,vegetal?.050:.053,.013);
        cil(escuro,0,top+.013,0,vegetal?.044:.049,.005);
        for(let j=0;j<12;j++){
          const a=j*Math.PI/6,r=vegetal?.050:.053;ovo(vegetal?0xe0c284:0xcd9270,Math.sin(a)*r,top+.005,Math.cos(a)*r,.0023,.005,.0023);
        }
      }else{
        if(tipo==='liqueur'){
          extras.push(['vidroLicor',bowl(profile,24)]);
          const alturas={licor_jabuticaba:.150,licor_amora:.125,licor_acerola:.161,licor_jambu:.112};
          adicionarLicor(extras,profile,cor,.014,alturas[id],.0032);
        }else volta(profile,cor);
        const pot=tipo==='yogurt', top=profile.at(-1)[1];
        const r=pot?(id==='iogurte_amora'?.049:.053):tipo==='milk'?.024:tipo==='kefir'?.026:.018;
        cil(escuro,0,top+.003,0,r*1.08,pot?.008:.016);
        if(pot){
          if(id==='iogurte_amora')cil(0xaa8aa5,0,top+.008,0,r*.93,.004);
          else caixa(id==='iogurte_morango'?0xe9c0be:0xe9d7b5,r*.94,top+.004,.005,.018,.004,.022,[0,.33,0]);
        }else{
          cil(tipo==='liqueur'?0xcfaa77:0xe4d7aa,0,top+.013,0,r*.90,.006);
          for(let j=0;j<8;j++){
            const a=j*Math.PI*.25;ovo(escuro,r*Math.sin(a)*1.11,top+.005,r*Math.cos(a)*1.11,.0018,.005,.0018);
          }
          if(tipo==='liqueur')cil(id==='licor_acerola'?0xd48350:0xcfb279,0,top-.015,0,r*1.055,.004);
        }
      }
      const limits=tipo==='yogurt'?[.025,.071]:id==='refri_guarana'?[.070,.102]:tipo==='soda'?[.031,.062]:
        id==='licor_jambu'?[.035,.080]:tipo==='liqueur'?[.046,.102]:tipo==='milk'?[.029,.070]:[.041,.087];
      if(textura)extras.push(['rotulo',faixa(profile,i,...limits,tipo==='liqueur'?24:16)]);
    }
    if(textura&&(prato||pao)&&!servir)extras.push(['rotulo',etiquetaMesa(i)]);
    const g=merge(peças);
    temps.forEach(a=>a.dispose());
    extras.unshift([!servir&&perfis[tipo]?'embalagem':'corpo',g]);
    return extras;
  }
  return {
    produto(id,{servir=false}={}){
      const modo=Boolean(servir),chave=id+(modo?":servir":":expor");
      const root=new T.Group();root.name='Produto da praça · '+(receitas[id]?.[0]??id);
      root.userData.produtoPraca=id;
      root.userData.embalagemPraca=SERVICOS_3D_PRACA[id]?.[modo?1:0];
      if(!cache.has(chave))cache.set(chave,preparar(id,modo));
      for(const [key,geo] of cache.get(chave)){
        const m=new T.Mesh(geo,mats[key]);m.name=key;
        m.receiveShadow=key==='corpo';
        if(key==='rotulo'){m.renderOrder=2;if(geo.userData.etiquetaCurva)m.userData.rotuloCurvo=true;}
        root.add(m);
      }
      return root;
    },
  };
}
