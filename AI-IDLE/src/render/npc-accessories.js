import * as THREE from 'three';
export function accessoriesFor(look,role,v,opt){
 const h=(look[0]*11+look[1]*17+look[2]*23+v*13+(role?.length||0)*7)%30,formal=['comercial','financeiro','juridico','rh','fundador','professor'].includes(role);
 return {ear:opt.capacete?null:h%5===0?'hoop':h%5===1?'stud':null,earSide:h%2?1:-1,watch:formal||h%4===0,watchSide:h%2?1:-1,ring:h%4===1?{side:look[2]%2?1:-1,finger:look[2]%2?2:1,gold:h%3===0}:null,necklace:!opt.capacete&&!opt.frio&&h%9===2,glasses:role==='professor'||(look[0]+look[1])%3===0||h%7===1,frame:h%2?'round':'softSquare',gold:h%3===0,cap:v===7&&!opt.capacete&&!opt.frio};
}
const metal=gold=>({c:gold?0xd8b469:0xbec7ce,m:.82,r:.23,l:'brushedTrim'});
export function wristWatch(k,s,formal,gold){
 const x=s*.186,band={c:formal?0x362d27:0x252b32,r:.64,l:formal?'npcLeather':'npcNylon'},m=metal(gold),start=k.buf.op.p.length/3;
 k.loft([[.670,.027,.027],[.670,.030,.032],[.686,.030,.032],[.686,.027,.027],[.670,.027,.027]],band,x,0,.003,12,{tampa:false});
 k.caixa(.029,.030,.011,m,x,.663,-.034,{b:.005});k.caixa(.024,.024,.006,{c:0x242d37,r:.22,l:'npcPlastic'},x,.666,-.040,{b:.004});
 k.caixa(.002,.014,.002,{c:0xe1e5e5,r:.25},x,.671,-.044,{b:0,rz:.25});
 k.caixa(.012,.002,.002,{c:0xd8b469,r:.24},x+.003,.677,-.044,{b:0,rz:.22});
 k.caixa(.012,.014,.006,m,x,.670,.035,{b:.002});
 return {name:'watch',side:s,start,count:k.buf.op.p.length/3-start};
}
export function earrings(k,style,s,gold){
 const start=k.buf.op.p.length/3,m=metal(gold),sides=style==='stud'?[-1,1]:[s];
 for(const side of sides){
  k.esf(.0062,m,side*.131,1.298,.003,{seg:7,pil:5});
  if(style==='hoop')k.toro(.014,.0027,m,side*.136,1.284,.003,{ry:Math.PI/2,s1:5,s2:12});
  else k.esf(.0046,{c:0xc0e0e9,m:.24,r:.23},side*.134,1.298,.006,{seg:6,pil:4});
 }
 return {name:'earring',start,count:k.buf.op.p.length/3-start,sides};
}
export function necklace(k,gold){
 const start=k.buf.op.p.length/3,m=metal(gold);
 k.tubo([[-.047,1.17,.04],[-.07,1.14,.067],[-.057,1.105,.10],[0,1.082,.114],[.057,1.105,.10],[.07,1.14,.067],[.047,1.17,.04]],.0028,m,{n:12,seg:5});
 k.esf(.008,m,0,1.074,.114,{sx:.78,sy:1.15,sz:.49,seg:7,pil:5});
 return {name:'necklace',start,count:k.buf.op.p.length/3-start};
}
export function eyeFrames(k,style,gold){
 const start=k.buf.op.p.length/3,glassStart=k.buf.vd.p.length/3,frame=gold?metal(true):{c:style==='round'?0x252e37:0x4a3835,r:.36,l:'npcPlastic'},lens={c:0xa6c8d6,r:.08,m:.05,q:'vd'},count=16;
 for(const s of [-1,1]){
  const cx=s*.046,cy=1.336,map=(a,r=1)=>{const signed=(v,p)=>Math.sign(v)*Math.pow(Math.abs(v),p),p=style==='round'?1:.67;return [cx+.029*r*signed(Math.cos(a),p),cy+.023*r*signed(Math.sin(a),p),.148-.005*Math.abs(Math.cos(a))];};
  const points=Array.from({length:count+1},(_,i)=>map(i/count*Math.PI*2));k.tubo(points,.0029,frame,{n:count,seg:4,tensao:0});
  const positions=[cx,cy,.147],normals=[0,0,1],uv=[.5,.5],ix=[];
  for(let i=0;i<=count;i++){const a=i/count*Math.PI*2;positions.push(...map(a,.94));normals.push(0,0,1);uv.push(.5+.5*Math.cos(a),.5+.5*Math.sin(a));if(i<count)ix.push(0,i+1,i+2);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);k.geo(g,lens,0,0,0,{uv:.07});
  k.esf(.005,frame,s*.076,1.336,.143,{seg:6,pil:4});
  k.tubo([[s*.076,1.336,.143],[s*.105,1.344,.105],[s*.123,1.343,.035],[s*.128,1.324,-.007]],.0031,frame,{n:8,seg:5});
  k.esf(.0043,{c:0xd5b192,r:.61,l:'npcPlastic'},s*.021,1.332,.141,{sx:.7,sy:1.3,sz:.65,seg:6,pil:4});
 }
 k.tubo([[-.018,1.343,.147],[-.010,1.349,.152],[0,1.350,.154],[.010,1.349,.152],[.018,1.343,.147]],.0029,frame,{n:7,seg:5});
 return {name:'glasses',start,count:k.buf.op.p.length/3-start,glassStart,glassCount:k.buf.vd.p.length/3-glassStart};
}
export function capDetails(k,top){
 const start=k.buf.op.p.length/3,m={...top,l:'npcTwill'},trim={...m,k:.75};
 k.loft([[1.393,.144,.13],[1.420,.145,.132],[1.466,.118,.112],[1.498,.066,.069],[1.505,.014,.018]],m,0,0,-.007,18);
 k.loft([[1.389,.144,.132],[1.405,.147,.135]],trim,0,0,-.007,18,{tampa:false});
 const shape=new THREE.Shape();shape.moveTo(-.112,-.065);shape.quadraticCurveTo(-.124,-.153,-.063,-.224);shape.quadraticCurveTo(0,-.247,.063,-.224);shape.quadraticCurveTo(.124,-.153,.112,-.065);shape.quadraticCurveTo(0,-.117,-.112,-.065);
 const bill=new THREE.ExtrudeGeometry(shape,{steps:1,depth:.008,bevelEnabled:true,bevelThickness:.002,bevelSize:.003,bevelSegments:1,curveSegments:4});bill.rotateX(-Math.PI/2);k.geo(bill,trim,0,1.388,0,{uv:.17});
 for(const s of [-1,1])k.tubo([[s*.115,1.420,.065],[s*.088,1.463,.073],[s*.045,1.492,.040],[0,1.506,0]],.0018,trim,{n:7,seg:4});
 k.esf(.006,trim,0,1.506,0,{sx:1.2,sy:.56,sz:1.2,seg:6,pil:4});
 return {name:'cap',start,count:k.buf.op.p.length/3-start};
}
export function gripAmount(state,t,opts={}){
 if(opts.guarda)return 1;
 if(state==='digita'){
  const a=opts.desktopAction?.action;
  return a==='click'?.50:a==='drag'?.56:a==='type'?.27+.10*Math.sin(t*12):a==='move'?.48:.28+.06*Math.sin(t*8);
 }
 if(['motorista','pedala','rema'].includes(state))return 1;
 if(state==='bebe')return 1;
 if(state==='telefone')return .86;
 if(state==='leitura')return .56;
 if(state==='pesquisa'||state==='compra'||state==='sorvete'||state==='conserta')return .62+.07*Math.sin(t*3);
 if(state==='joga')return .68;
 if(state==='acena')return .04;
 if(state==='andar')return .19+.04*Math.sin(t*4);
 if(state==='conversa'||state==='reuniao')return .18+.16*Math.max(0,Math.sin(t*3));
 return .13;
}
