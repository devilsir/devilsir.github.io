import * as T from '../../vendor/three.module.js';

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
  licor_jabuticaba:['LICOR','jabuticaba','liqueur',0x692a4f,0x74385d],
  licor_amora:['LICOR','amora','liqueur',0x8b3249,0x913f5a],
  licor_acerola:['LICOR','acerola','liqueur',0xd9713f,0x9c4437],
  licor_jambu:['LICOR','jambu','liqueur',0x829b48,0x527849],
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
function faixa(perfil,i,y0,y1,span=1.99){
  const verts=[],uv=[],index=[],line=14;
  for(let j=0;j<=line;j++)for(const h of [0,1]){
    const y=h?y1:y0, theta=(j/line-.5)*span, r=(ys(perfil,y)+.0015);
    verts.push(r*Math.sin(theta),y,r*Math.cos(theta));
    uv.push(((i%4)*256+5+j/line*246)/1024,1-(Math.floor(i/4)*160+(h?4:155))/1024);
    if(h&&j){const k=j*2;index.push(k-2,k,k-1,k-1,k,k+1);}
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(index);g.computeVertexNormals();return g;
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

export const PRODUTOS_3D_PRACA=Object.freeze(Object.keys(receitas));
export function criarMostruarioPraca() {
  const textura=rotulos(), mats={
    corpo:new T.MeshStandardMaterial({vertexColors:true,roughness:.64}),
    embalagem:new T.MeshStandardMaterial({vertexColors:true,roughness:.28,metalness:.05}),
    vidro:new T.MeshStandardMaterial({color:0xcde4da,roughness:.24,transparent:true,opacity:.22,depthWrite:false,side:T.DoubleSide}),
    rotulo:new T.MeshStandardMaterial({map:textura,color:0xffffff,roughness:.82,polygonOffset:true,polygonOffsetFactor:-1,side:T.DoubleSide}),
  };
  const cache=new Map();
  function preparar(id){
    const row=receitas[id];if(!row)return [];
    const i=PRODUTOS_3D_PRACA.indexOf(id),[,,tipo,cor,escuro]=row;
    const peças=[],temps=[], extras=[];
    const post=(g,c,x,y,z,sx=1,sy=1,sz=1,rot=[0,0,0])=>peças.push([g,[x,y,z],[sx,sy,sz],rot,c]);
    const caixa=(c,x,y,z,w,h,d,r)=>post(unitBox,c,x,y,z,w,h,d,r);
    const ovo=(c,x,y,z,w,h,d,r)=>post(unitSphere,c,x,y,z,w,h,d,r);
    const cil=(c,x,y,z,r,h)=>post(unitCylinder,c,x,y,z,r,h,r);
    const volta=(pts,c,x=0,y=0,z=0)=>{const g=bowl(pts);temps.push(g);post(g,c,x,y,z);};
    const prato=tipo==='sandwich'||['cheese','fresh','aged'].includes(tipo);
    if(prato)volta(massaFicha,tipo==='sandwich'?0xe7e5d7:0xa97a52);
    if(['bread','whole','baguette'].includes(tipo)){
      const long=tipo==='baguette',integral=tipo==='whole',w=long?.048:integral?.091:.087,d=long?.126:.064;
      caixa(0xc6a16f,0,.005,0,.207,.010,long?.249:.156,[0,long?.39:-.05,0]);
      ovo(escuro,0,.039,0,w,.030,d,[0,long?.39:0,0]);
      ovo(cor,0,.055,0,w,.045,d,[0,long?.39:0,0]);
      for(let k=-2;k<=2;k++){
        const a=k/2, bz=long?a*.079:a*.033, bx=long?bz*.39:k*.024;
        ovo(0xe6b678,bx,.097-Math.abs(a)*.015,bz,.011,.003,long?.028:.019,[0,.66,.26*a]);
      }
      for(let k=0;k<11;k++){
        const a=k*2.399,r=.22+(k%4)*.15; const bx=Math.sin(a)*w*r,bz=Math.cos(a)*d*r;
        ovo(integral?0xe1c28a:0xc88d4e,bx,.055+.045*Math.sqrt(1-r*r),bz,.003,.0017,.005,[0,a,0]);
      }
    }else if(prato){
      if(tipo==='sandwich'){
        for(const [dy,c,w,d] of [[.018,0xb67844,.071,.050],[.024,0xf0cc87,.071,.049],[.033,0x497c43,.067,.047],[.042,cor,.068,.049],[.053,0xac6840,.072,.050],[.060,0xe2ac58,.071,.049]]){
          ovo(c,.004,.028+dy,-.013,w,.007,d,[0,.24,.12]);
          ovo(c,-.029,.028+dy,.024,w*.70,.007,d*.68,[0,-.66,-.15]);
        }
        for(let k=0;k<7;k++)ovo(0xf3cb8a,.046*Math.sin(k*2.4),.095,-.01+.032*Math.cos(k*2.4),.004,.0018,.002,[0,k,0]);
      }else{
        volta(roundCheese,cor,-.023,.013,-.019);
        cil(tipo==='aged'?escuro:0xe7d7a7,-.023,.031,-.019,.081,.020);
        // Three individually sliced portions rest on the wooden serving board.
        for(let j=0;j<3;j++)caixa(cor,.065-j*.012,.025+j*.002,.040+j*.011,.054,.014,.030,[0,-.68,.09]);
        if(tipo==='aged')for(let j=0;j<6;j++)ovo(0xc89955,-.023+.033*Math.sin(j*2.4),.073,-.019+.043*Math.cos(j*2.4),.004,.0012,.005);
      }
    }else{
      const profile=perfis[tipo];
      if(tipo==='pickles'||tipo==='kraut'){
        extras.push(['vidro',bowl(profile)]);
        for(let k=0;k<18;k++){
          const a=k*2.399,d=.018+(k%4)*.009, y=.026+.021*(k%4);
          ovo(k%3===0?escuro:cor,Math.sin(a)*d,y,Math.cos(a)*d,tipo==='pickles'?.011:.017,tipo==='pickles'?.026:.007,.010,[.39,a,.42]);
        }
        cil(0xbc9552,0,.138,0,.049,.014);
        cil(escuro,0,.147,0,.044,.004);
      } else {
        volta(profile,cor);
        const isPot=tipo==='yogurt',top=profile.at(-1)[1],r=isPot?.053:tipo==='milk'?.024:tipo==='kefir'?.026:.018;
        cil(escuro,0,top+.003,0,r*1.08,isPot?.009:.016);
        if(isPot)caixa(escuro,.051,top+.004,.005,.018,.004,.025,[0,.33,0]);
        else cil(tipo==='liqueur'?0xb89b70:0xe5d3a7,0,top+.013,0,r*.90,.006);
        cil(0xf1dbab,0,isPot?.101:Math.max(.107,top-.020),0,(isPot?.050:r)*1.014,.003);
      }
      const limits=tipo==='yogurt'?[.028,.079]:tipo==='soda'?[.030,.062]:tipo==='liqueur'?[.049,.105]:tipo==='milk'?[.029,.070]:[.043,.090];
      if(textura)extras.push(['rotulo',faixa(profile,i,...limits)]);
    }
    if(textura&&(prato||['bread','whole','baguette'].includes(tipo)))extras.push(['rotulo',etiquetaMesa(i)]);
    const g=merge(peças);
    temps.forEach(a=>a.dispose());
    extras.unshift([perfis[tipo]?'embalagem':'corpo',g]);
    cache.set(id,extras);
    return extras;
  }
  return {
    produto(id){
      const root=new T.Group();root.name='Produto da praça · '+(receitas[id]?.[0]??id);
      root.userData.produtoPraca=id;
      for(const [key,geo] of cache.get(id)??preparar(id)){
        const m=new T.Mesh(geo,mats[key]);m.name=key;
        m.receiveShadow=key==='corpo';if(key==='rotulo')m.renderOrder=2;
        root.add(m);
      }
      return root;
    },
  };
}
