import * as T from '../../vendor/three.module.js';

const TAU=Math.PI*2;
const noise=(x,y)=>{
  let n=Math.imul(x+17681,1140671485)^Math.imul(y+6227,1597334677);
  n=Math.imul(n^(n>>>14),1274126177);return ((n^(n>>>15))>>>0)/4294967295;
};
const clamp=x=>Math.max(0,Math.min(255,Math.round(x)));
const cache=new Map();
function textureData(type){
  if(cache.has(type))return cache.get(type);
  const w=128,h=128,rgba=new Uint8Array(w*h*4),height=new Uint8Array(w*h*4);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const u=x/w,v=y/h,n=noise(x,y);
    let tone,relief;
    if(type==='bark'){
      const warp=2.1*Math.sin(v*TAU)*.72+1.12*Math.cos(v*TAU*2+u*TAU);
      const groove=Math.pow(Math.max(0,Math.sin(u*TAU*18+warp)),3.2);
      const fine=.53*Math.sin(u*TAU*43+v*TAU*3)+.26*Math.cos(u*TAU*59+v*TAU*2);
      const knotX=Math.sin((u-.34)*TAU)*.159,knotY=v-.56,knot=Math.hypot(knotX*2.6,knotY*.68);
      const knotWave=(1-Math.min(1,knot*11))*Math.sin(knot*165);
      tone=216-47*groove+10*fine+15*knotWave+(n-.5)*20;
      relief=169-85*groove+13*fine+23*knotWave+(n-.5)*12;
    } else{
      const patches=Math.cos(u*TAU*7+Math.sin(v*TAU*5)*.33)*Math.sin(v*TAU*6-u*TAU*.81);
      const row=Math.floor(y/13),dx=(x+(row%2)*9)%19-9,dy=y%13-6;
      const curled=Math.hypot((dx+dy*.42)/6.6,dy/3.6);
      const small=Math.max(0,1-curled);
      tone=232+11*patches+14*small+(n-.5)*11-(curled>1&&curled<1.16?10:0);
      relief=165+25*patches+53*small;
    }
    const i=(y*w+x)*4;
    rgba[i]=clamp(tone+(type==='bark'?6:0));rgba[i+1]=clamp(tone);rgba[i+2]=clamp(tone-(type==='bark'?11:3));rgba[i+3]=255;
    height[i]=height[i+1]=height[i+2]=clamp(relief);height[i+3]=255;
  }
  const data={w,h,rgba,height};cache.set(type,data);return data;
}
function createTexture(type,relief=false){
  const {w,h,rgba,height}=textureData(type);
  const tex=new T.DataTexture(relief?height:rgba,w,h,T.RGBAFormat);
  if(!relief)tex.colorSpace=T.SRGBColorSpace;
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;
  tex.generateMipmaps=true;tex.anisotropy=4;tex.needsUpdate=true;return tex;
}
export function barkMaterial(color){
  const map=createTexture('bark'),bump=createTexture('bark',true);
  map.repeat.set(1,1.24);bump.repeat.copy(map.repeat);
  return new T.MeshStandardMaterial({color,map,bumpMap:bump,bumpScale:.036,roughness:.96});
}
export function leafClusterMaterial(color){
  const map=createTexture('foliage'),bump=createTexture('foliage',true);
  map.repeat.set(.82,.83);bump.repeat.copy(map.repeat);
  return new T.MeshStandardMaterial({color,map,bumpMap:bump,bumpScale:.031,roughness:.89});
}
function meshData(g,deform){
  const p=g.attributes.position,n=g.attributes.normal;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x);
    const f=deform(x,y,z,a);
    p.setXYZ(i,x*f,y*f,z*f);
    if(n){const m=Math.hypot(x,y,z)||1;n.setXYZ(i,x/m,y/m,z/m);}
  }
  g.computeBoundingSphere();g.computeBoundingBox();return g;
}
export function lobedCrown(detail=2){
  return meshData(new T.IcosahedronGeometry(1,detail),(x,y,z,a)=>
    1+.087*Math.sin(a*5.02+y*13.6)+.055*Math.cos(a*9.0-y*6.7)+.031*Math.sin((x+z)*12+y*21));
}
export function barkCylinder(ratio,sides=13){
  const g=new T.CylinderGeometry(ratio,1,1,Math.max(sides,12),6);
  const p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x);
    const wider=.087*Math.sin(a*4+y*4.5)+.059*Math.cos(a*7-y*9)+.041*Math.sin(a*3)*Math.max(0,-y);
    p.setXYZ(i,x*(1+wider),y,z*(1+wider));
  }
  g.computeVertexNormals();g.computeBoundingSphere();g.computeBoundingBox();return g;
}
function leafGeometry(pine){
  const geometry=new T.BufferGeometry();
  const pos=pine?[
    0,0,0, -.070,.06,.04, -.036,.31,.078, -.110,.46,.03, -.029,.62,.011,
    0,.91,.035, .039,.58,.018, .102,.40,.061, .041,.24,.079, .061,.097,.044,
    0,.41,.097
  ]:[
    0,0,0, -.15,.13,.050, -.243,.33,.078, -.195,.50,.112, -.15,.67,.094,
    0,.87,.042, .135,.68,.102, .213,.51,.126, .242,.31,.080, .152,.12,.040,
    0,.40,.184
  ];
  const faces=[],colors=[],uv=[];
  for(let i=0;i<10;i++){
    faces.push(i,(i+1)%10,10);
    const y=pos[i*3+1],border=(i%2?.80:.91)+y*.16;
    colors.push(border*.99,border,border*.91);uv.push(.5+pos[i*3]/.55,y);
  }
  colors.push(1,.98,.75);uv.push(.5,.42);
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.setIndex(faces);geometry.computeVertexNormals();return geometry;
}
const up=new T.Vector3(0,1,0);
export function decorateLeafShell(group,clusters,{seed=17,tint=0x8bb16c,density=11,height=1,pine=false,snow=false,sizeFactor=1}={}){
  if(!clusters.length)return;
  const geometry=leafGeometry(pine);
  const material=new T.MeshStandardMaterial({color:0xffffff,side:T.DoubleSide,vertexColors:true,roughness:.84});
  const batch=new T.InstancedMesh(geometry,material,clusters.length*density);
  const mark=new T.Color(tint),pos=new T.Vector3(),dir=new T.Vector3(),q=new T.Quaternion(),size=new T.Vector3(),mat=new T.Matrix4();
  for(let cell=0;cell<clusters.length;cell++){
    const [x,y,z,rx,ry,rz]=clusters[cell];
    for(let index=0;index<density;index++){
      const slot=cell*density+index,rnd=noise(slot,seed),a=index*2.399963+cell*.742+rnd*.31;
      const elevation=-.67+1.57*(index+.34)/density,flat=Math.sqrt(Math.max(0,1-elevation*elevation));
      const dx=flat*Math.cos(a),dz=flat*Math.sin(a);
      const s=(.082+noise(slot,seed+6)*.106)*height*sizeFactor;
      pos.set(x+dx*rx*.88,y+elevation*ry*.88,z+dz*rz*.89);
      dir.set(dx*.63,(pine?-.26:.31)+elevation*.58,dz*.67).normalize();
      q.setFromUnitVectors(up,dir);
      q.multiply(new T.Quaternion().setFromAxisAngle(up,(noise(slot,seed+8)-.5)*2.1));
      size.set(s*(pine?.80:1.20),s,s);
      batch.setMatrixAt(slot,mat.compose(pos,q,size));
      const c=mark.clone().lerp(new T.Color(snow?0xdbe8df:0xbecd95),Math.max(0,elevation+.16)*(snow?.87:.40));
      c.multiplyScalar(.71+noise(slot,seed+14)*.48);
      batch.setColorAt(slot,c);
    }
  }
  batch.name=pine?'needle-clusters':'individual-leaf-shapes';
  batch.computeBoundingBox();batch.computeBoundingSphere();batch.receiveShadow=true;
  batch.castShadow=false;group.add(batch);return batch;
}
