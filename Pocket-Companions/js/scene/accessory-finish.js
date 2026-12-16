import * as T from '../../vendor/three.module.js';
import { tailorAccessory } from './accessory-tailoring.js';

// The source GLBs remain unchanged. Retouch the imported cloth in one place so
// the fitting screen and the standalone catalogue never disagree about materials.
const FABRICS={
  bandana:[
    [0xa65f9f,0xf4c8dd,0x693e73,0xc58db4,0xca9a62],
    [0x508eae,0xf3e2cb,0x385b86,0x85b5c9,0xd6ae73],
    [0x668e56,0xf2dda6,0x496c49,0x7a6598,0xd4a84f],
  ],
  bow:[
    [0xc8738c,0xf5b5b0,0x995172,0xd496a3,0xdbaa69],
    [0x5c99bb,0xf5e8cf,0x466a91,0x89b7cd,0xdaad73],
    [0x72ae91,0xe1e1bd,0x4e7d6d,0x9bc4a1,0xd8aa60],
  ],
  hat:[
    [0x6b98b2,0xe7c7a0,0x466d8d,0xbd8c54,0xc8a876],
    [0x527e9a,0xe9d6af,0x3d5f78,0xc59c54,0xcead70],
    [0x81975e,0xe2d4a3,0x5e744a,0x8b729f,0xc8aa70],
  ],
  backpack:[
    [0xbc7183,0xead6ba,0x91566b,0xc7959b,0xc59a61],
    [0x6697b2,0xede0cd,0x467793,0x86afbd,0xd0ae71],
    [0x8a9f56,0xe0d6a9,0x52785b,0x806c9c,0xd1a858],
  ],
  cape:[
    [0xae5561,0xe2aea2,0x743744,0xc47777,0xcba663],
    [0x5887a9,0xe7e2d3,0x375c83,0x8cbed0,0xd0b17e],
    [0x5d8a59,0xe2d3a2,0x3e604a,0x81a363,0xc8a45a],
  ],
};
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const blend=(a,b,x)=>a+(b-a)*clamp(x);
const spread=(lo,hi,v)=>{const x=clamp((v-lo)/(hi-lo));return x*x*(3-2*x);};
const versionOf=id=>id.endsWith('-3')?2:id.endsWith('-2')?1:0;
function paintSpec(id){
  const family=id.replace(/-[23]$/,''),variant=versionOf(id),palette=FABRICS[family]?.[variant];
  return palette&&{family,variant,palette:palette.map(c=>new T.Color(c))};
}
function weaveMap(family){
  const size=64,pixels=new Uint8Array(size*size*4),felt=family==='hat';
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const hash=((Math.imul(x+37,416461)+(y+15)*68261)^Math.imul(x+y,33417))>>>0;
    const grain=(hash%17)-8;
    const braid=Math.sin(x*Math.PI/4)*Math.cos(y*Math.PI/4)+.57*Math.sin((x+y)*Math.PI/5);
    const t=clamp(239+grain+(felt?2.1:6.8)*braid,220,255),i=(x+y*size)*4;
    pixels.set([t,t,t,255],i);
  }
  const texture=new T.DataTexture(pixels,size,size,T.RGBAFormat);
  texture.colorSpace=T.SRGBColorSpace;texture.generateMipmaps=true;
  texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.minFilter=T.LinearMipmapLinearFilter;texture.magFilter=T.LinearFilter;
  texture.anisotropy=4;texture.needsUpdate=true;
  return texture;
}
function getSampler(map,cache){
  const img=map?.image;
  if(!img?.width||!img?.height)return null;
  if(cache.has(img))return cache.get(img);
  let record=null;
  try{
    const canvas=document.createElement('canvas');
    const w=128,h=128;canvas.width=w;canvas.height=h;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    ctx.drawImage(img,0,0,w,h);
    record={w,h,data:ctx.getImageData(0,0,w,h).data};
  }catch{}
  cache.set(img,record);
  return record;
}
function pickRGB(sample,u,v,flip,output){
  if(!sample){output[0]=188;output[1]=149;output[2]=142;return;}
  const {w,h,data}=sample;
  const x=clamp(u)*(w-1),y=clamp(flip?1-v:v)*(h-1),ix=Math.floor(x),iy=Math.floor(y);
  const xx=Math.min(w-1,ix+1),yy=Math.min(h-1,iy+1),a=x-ix,b=y-iy;
  for(let k=0;k<3;k++){
    const l=blend(data[4*(iy*w+ix)+k],data[4*(iy*w+xx)+k],a);
    const r=blend(data[4*(yy*w+ix)+k],data[4*(yy*w+xx)+k],a);
    output[k]=blend(l,r,b);
  }
}
function cleanColor(s,rgb,px,py,pz,out){
  const [r,g,b]=rgb;
  const v=Math.max(r,g,b),c=v-Math.min(r,g,b),sat=c/Math.max(1,v);
  let h=c<1?0:(v===r?(g-b)/c:v===g?2+(b-r)/c:4+(r-g)/c)*60;
  if(h<0)h+=360;
  const [base,cream,dark,trim,metal]=s.palette;
  const forest=s.variant===2, blue=s.variant===1;
  const navyCloth=blue||s.family==='hat'&&!forest;
  // Clamp highlights from the old baked lighting; normal maps are not baked into the new albedo.
  const lighting=.95+.085*spread(57,198,v);
  const gold=spread(.24,.47,sat)*spread(98,180,v)*spread(18,34,h)*(1-spread(61,84,h));
  const pale=spread(158,218,v)*(1-spread(.19,.36,sat));
  const purple=spread(228,258,h)*(1-spread(308,331,h))*spread(.24,.44,sat);
  const matching=navyCloth ? (h>163&&h<235):forest?(h>63&&h<170):(h>328||h<18||s.family==='bandana'&&h>268);
  const accent=(s.family==='hat'&&forest)||(s.family==='backpack'&&forest)||(s.family==='bandana'&&forest);
  const brass=(s.family==='hat'&&!forest||s.family==='bow'||s.family==='cape'&&!blue||s.family==='backpack'||s.family==='bandana'&&forest);
  out.copy(base);
  const fold=(1-spread(34,150,v))*(matching?.49:.16);
  out.lerp(dark,fold);
  const polka=blue&&(s.family==='bandana'||s.family==='bow'||s.family==='backpack');
  const p=polka?pale*(Math.abs(px)>.44&&s.family==='backpack'?.46:.13):
    (s.family==='hat'||s.family==='cape'&&!blue||s.family==='bandana'&&!blue)?pale*.39:pale*.93;
  out.lerp(cream,p);
  if(accent)out.lerp(trim,purple*.94);
  if(brass)out.lerp(metal,gold*(s.family==='hat'?.97:.91));
  if(s.family==='bow'){
    if(forest&&matching)out.lerp(base,.17);
    const knot=(1-spread(.097,.165,Math.abs(px)))*(1-spread(.15,.27,Math.abs(py-.034)));
    out.lerp(metal,knot*.91);
  }
  if(s.family==='cape'&&forest&&matching&&h<102)out.lerp(trim,.37*spread(126,210,v));
  // Continuous weave and restrained, broad colour variation unifies separated UV islands.
  const vignette=.97+.042*Math.cos(px*13+pz*8)+.020*Math.sin(py*19);
  out.multiplyScalar(lighting*vignette);
  return out;
}
const normalKey=(x,y,z)=>Math.round(x*7500)+','+Math.round(y*7500)+','+Math.round(z*7500);

function finishFabric(root,spec){
  root.updateMatrixWorld(true);
  const bounds=new T.Box3().setFromObject(root),size=bounds.getSize(new T.Vector3());
  const objectCenter=bounds.getCenter(new T.Vector3());
  const samplerCache=new WeakMap(),previous=new Set(),texOld=new Set(),meshes=[];
  const smoothNormals=new Map(),seenFaces=new Set();
  const vec=new T.Vector3(),normal=new T.Vector3(),ca=new T.Vector3(),cb=new T.Vector3(),cc=new T.Vector3(),tmp=new T.Vector3();
  root.traverse(mesh=>{
    if(!mesh.isMesh||!mesh.geometry?.attributes.position||Array.isArray(mesh.material))return;
    const geometry=mesh.geometry.clone(),pos=geometry.attributes.position,uv=geometry.attributes.uv;
    const matrix=mesh.matrixWorld,normalMatrix=new T.Matrix3().getNormalMatrix(matrix);
    const positions=[],keys=[],ids=[];
    for(let i=0;i<pos.count;i++){
      const p=new T.Vector3().fromBufferAttribute(pos,i).applyMatrix4(matrix);
      positions.push(p);keys.push(normalKey(p.x,p.y,p.z));
    }
    const index=geometry.index,count=index?.count??pos.count;
    let changed=false;
    for(let i=0;i+2<count;i+=3){
      const ia=index?index.getX(i):i,ib=index?index.getX(i+1):i+1,ic=index?index.getX(i+2):i+2;
      const face=[keys[ia],keys[ib],keys[ic]].sort().join('|');
      ca.copy(positions[ia]);cb.copy(positions[ib]);cc.copy(positions[ic]);
      normal.subVectors(cb,ca).cross(tmp.subVectors(cc,ca));
      if(normal.lengthSq()<1e-22||seenFaces.has(face)){changed=true;continue;}
      seenFaces.add(face);ids.push(ia,ib,ic);
      for(const j of [ia,ib,ic]){
        const n=smoothNormals.get(keys[j]);
        if(n)n.add(normal);else smoothNormals.set(keys[j],normal.clone());
      }
    }
    if(changed)geometry.setIndex(ids);
    geometry.computeVertexNormals();
    meshes.push({mesh,geometry,pos,uv,positions,keys,normalMatrix,material:mesh.material});
  });
  const weave=weaveMap(spec.family);
  const material=new T.MeshStandardMaterial({map:weave,vertexColors:true,roughness:spec.family==='hat'?.82:.76,metalness:0,side:T.DoubleSide});
  material.name='Pocket • tecido e acabamento restaurados';
  if(spec.variant===1&&['bandana','bow','backpack'].includes(spec.family)){
    material.customProgramCacheKey=()=> 'pocket-polka-weave-v1';
    material.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',
        `#include <color_fragment>
        vec2 clothUv=vMapUv;
        vec2 clothDot=fract(vec2(clothUv.x+0.5*mod(floor(clothUv.y),2.0),clothUv.y))-vec2(0.5);
        float dotDistance=length(clothDot);
        float dotAA=max(fwidth(dotDistance),0.004);
        float dotShape=1.0-smoothstep(0.167-dotAA,0.167+dotAA,dotDistance);
        float isBlue=1.0-smoothstep(0.70,1.04,diffuseColor.r/max(diffuseColor.b,0.001));
        diffuseColor.rgb=mix(diffuseColor.rgb, vec3(0.83,0.77,0.63), dotShape*isBlue*0.92);`);
    };
  }
  const rgb=[0,0,0],color=new T.Color();
  for(const {mesh,geometry,pos,uv,positions,keys,normalMatrix,material:old} of meshes){
    const normals=geometry.attributes.normal;
    const verts=new Float32Array(pos.count*3),texCoords=new Float32Array(pos.count*2);
    const orig=old?.map,data=getSampler(orig,samplerCache),inPlace=normalMatrix.clone().invert();
    for(let i=0;i<pos.count;i++){
      const p=positions[i];
      if(uv)pickRGB(data,uv.getX(i),uv.getY(i),orig?.flipY,rgb);
      else rgb.fill(191);
      const px=(p.x-objectCenter.x)/Math.max(.0001,size.x),py=(p.y-objectCenter.y)/Math.max(.0001,size.y),pz=(p.z-objectCenter.z)/Math.max(.0001,size.z);
      cleanColor(spec,rgb,px,py,pz,color).toArray(verts,i*3);
      texCoords[i*2]=(px+pz*.72)*4.5;texCoords[i*2+1]=(py+pz*.42)*4.5;
      const average=smoothNormals.get(keys[i]);
      normal.fromBufferAttribute(normals,i);
      if(average?.lengthSq()>1e-19){
        vec.copy(average).normalize().applyMatrix3(inPlace).normalize();
        if(normal.dot(vec)>.06)normal.lerp(vec,.79).normalize();
      }
      if(normal.lengthSq()>.05)normals.setXYZ(i,normal.x,normal.y,normal.z);
    }
    geometry.setAttribute('uv',new T.BufferAttribute(texCoords,2));
    geometry.setAttribute('color',new T.BufferAttribute(verts,3));
    geometry.computeBoundingBox();geometry.computeBoundingSphere();
    mesh.geometry.dispose();mesh.geometry=geometry;mesh.material=material;
    previous.add(old);if(orig)texOld.add(orig);
  }
  previous.forEach(m=>m?.dispose());texOld.forEach(m=>m.dispose());
  if(!meshes.length){material.dispose();weave.dispose();}
  if(meshes.length===0)return root;
  // Every accessory here is static; batch the restored pieces without changing their visual bounds.
  const pbuf=[],nbuf=[],uvbuf=[],cbuf=[],ibuf=[];
  const inverse=root.matrixWorld.clone().invert();
  const transform=new T.Matrix4(),nm=new T.Matrix3();
  for(const {mesh,geometry} of meshes){
    const {position,normal:fullNormals,uv:fullUV,color:fullColor}=geometry.attributes;
    transform.multiplyMatrices(inverse,mesh.matrixWorld);nm.getNormalMatrix(transform);
    const offset=pbuf.length/3;
    for(let i=0;i<position.count;i++){
      vec.fromBufferAttribute(position,i).applyMatrix4(transform);pbuf.push(vec.x,vec.y,vec.z);
      normal.fromBufferAttribute(fullNormals,i).applyMatrix3(nm).normalize();nbuf.push(normal.x,normal.y,normal.z);
      uvbuf.push(fullUV.getX(i),fullUV.getY(i));cbuf.push(fullColor.getX(i),fullColor.getY(i),fullColor.getZ(i));
    }
    if(geometry.index){for(let i=0;i<geometry.index.count;i++)ibuf.push(offset+geometry.index.getX(i));}
    else for(let i=0;i<position.count;i++)ibuf.push(offset+i);
    geometry.dispose();
  }
  const merged=new T.BufferGeometry();
  merged.setAttribute('position',new T.Float32BufferAttribute(pbuf,3));
  merged.setAttribute('normal',new T.Float32BufferAttribute(nbuf,3));
  merged.setAttribute('uv',new T.Float32BufferAttribute(uvbuf,2));
  merged.setAttribute('color',new T.Float32BufferAttribute(cbuf,3));
  merged.setIndex(ibuf);merged.computeBoundingBox();merged.computeBoundingSphere();
  const mesh=new T.Mesh(merged,material);mesh.name='restored-assembly';
  root.clear();root.add(mesh);
  return root;
}

function cleanGlasses(root,id,petId){
  const index=versionOf(id),spec=[
    {base:0xbc6b8c, lining:0xf4afbe, glass:0xe1a8be, tip:0x8e5776, charm:0xd77e9b},
    {base:0x5c96b3, lining:0x9ac8d6, glass:0x96cad9, tip:0x436d96, charm:0x7eaec7},
    {base:0x806bb1, lining:0xa8b968, glass:0x80b9c3, tip:0x655493, charm:0xe9be66},
  ][index];
  root.updateMatrixWorld(true);
  const target=new T.Box3().setFromObject(root),targetSize=target.getSize(new T.Vector3()),targetCenter=target.getCenter(new T.Vector3());
  const model=new T.Group(),styled=new T.Group();styled.name='glasses-restored';model.add(styled);
  const make=(color,roughness=.38,metalness=.06)=>new T.MeshStandardMaterial({color,roughness,metalness});
  const frame=make(spec.base),trim=make(spec.lining,.44),tip=make(spec.tip,.69),accent=make(spec.charm,.45);
  const glass=new T.MeshPhysicalMaterial({color:spec.glass,roughness:.20,metalness:0,transparent:true,opacity:index===2?.47:.34,
    depthWrite:false,side:T.DoubleSide,clearcoat:.66,clearcoatRoughness:.24});
  const glint=new T.MeshBasicMaterial({color:0xfff8ed,transparent:true,opacity:.34,depthWrite:false,side:T.DoubleSide});
  const tube=(points,r,m,closed=false)=>{
    const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),closed);
    const mesh=new T.Mesh(new T.TubeGeometry(path,closed?64:30,r,8,closed),m);styled.add(mesh);return mesh;
  };
  const bead=(x,y,z,sx,sy,sz,m)=>{
    const mesh=new T.Mesh(new T.SphereGeometry(1,14,10),m);mesh.scale.set(sx,sy,sz);mesh.position.set(x,y,z);styled.add(mesh);return mesh;
  };
  const extrude=(points,depth,m,z)=>{
    const s=new T.Shape();points.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();
    const mesh=new T.Mesh(new T.ExtrudeGeometry(s,{steps:1,depth,bevelEnabled:true,bevelSize:.011,bevelSegments:2,bevelThickness:.012}),m);
    mesh.position.z=z;styled.add(mesh);return mesh;
  };
  const lens=(curves,cx=0,cy=0)=>{
    const path=new T.CatmullRomCurve3(curves.map(p=>new T.Vector3(...p)),true);
    const amount=64,vertices=[cx,cy,.338],faces=[];
    for(let i=0;i<amount;i++){
      const p=path.getPoint(i/amount);vertices.push(p.x,p.y,p.z-.018);
      faces.push(0,1+i,1+(i+1)%amount);
    }
    const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geometry.setIndex(faces);geometry.computeVertexNormals();
    const mesh=new T.Mesh(geometry,glass);mesh.name='clear-lens';mesh.renderOrder=5;styled.add(mesh);
  };
  const sweep=(cx,cy,rx,ry,z)=>Array.from({length:20},(_,i)=>{
    const a=i/20*Math.PI*2;return [cx+Math.cos(a)*rx,cy+Math.sin(a)*ry,z+Math.cos(a)*.014];
  });
  if(index<2){
    const w=index===0?.214:.224;
    for(const cx of [-.255,.255]){
      const points=sweep(cx,0,w,.232,.307);
      tube(points,.044,frame,true);
      const line=sweep(cx,0,w-.031,.199,.330);
      tube(line,.010,trim,true);lens(line,cx,0);
      tube([[cx-.10,.114,.344],[cx-.057,.153,.346],[cx+.035,.176,.344]],.009,glint);
    }
    tube([[-.052,.014,.317],[-.026,.036,.314],[0,.041,.308],[.026,.036,.314],[.052,.014,.317]],.032,frame);
    for(const sx of [-1,1]){
      tube([[sx*.46,.058,.302],[sx*.48,.067,.207],[sx*.476,.074,-.066],[sx*.468,.054,-.267],[sx*.449,-.013,-.333]],.033,frame);
      tube([[sx*.471,.06,-.230],[sx*.462,.043,-.283],[sx*.449,-.012,-.333]],.037,tip);
      bead(sx*.470,.06,.233,.033,.035,.035,trim);
    }
    if(index===0){
      const x=-.372,y=.207;
      const coords=Array.from({length:32},(_,i)=>{const a=i/32*Math.PI*2;return [
        x+Math.sin(a)**3*.082,y+(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*.0046];});
      extrude(coords,.043,accent,.327);
    }else{
      for(const x of [-.328,.332]){
        bead(x,.198,.346,.066,.045,.035,accent);
        for(let j=0;j<3;j++)bead(x+(j-1)*.049,.259+(.034*(j===1)),.336,.025,.032,.026,trim);
      }
    }
  }else{
    const points=[[-.45,.084,.235],[-.35,.164,.300],[-.15,.145,.337],[0,.154,.352],[.17,.145,.337],[.36,.164,.299],[.45,.084,.235],[.41,-.090,.252],[.25,-.171,.314],[.086,-.145,.335],[0,-.081,.343],[-.084,-.145,.335],[-.25,-.171,.314],[-.41,-.090,.252]];
    lens(points,0,.008);
    tube(points,.031,frame,true);
    tube([[-.45,.123,.229],[-.30,.194,.300],[0,.182,.354],[.30,.194,.300],[.45,.123,.229]],.028,trim);
    if(petId==='apollo'){
      // Separate temples hug the outside; the stock strap crosses the back of Apollo's skull.
      for(const side of [-1,1]){
        tube([[side*.457,.049,.206],[side*.495,.053,.068],[side*.513,.057,-.120],[side*.510,.042,-.335]],.033,tip);
        bead(side*.51,.042,-.335,.029,.028,.035,tip);
      }
    }else{
    tube([[-.457,.049,.206],[-.478,.042,-.010],[-.450,.045,-.225],[-.314,.048,-.323],[0,.053,-.35],[.314,.048,-.323],[.450,.045,-.225],[.478,.042,-.01],[.457,.049,.206]],.037,tip);
    }
    for(const sx of [-1,1])bead(.462*sx,.049,.084,.033,.061,.047,trim);
    const star=Array.from({length:10},(_,i)=>{const a=i*Math.PI/5+Math.PI/2,r=i%2?.037:.079;return [.383+Math.cos(a)*r,-.039+Math.sin(a)*r];});
    extrude(star,.037,accent,.297);
    tube([[-.37,.088,.298],[-.26,.106,.333],[-.16,.114,.350]],.009,glint);
  }
  styled.updateMatrixWorld(true);
  const box=new T.Box3().setFromObject(styled),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());
  const resize=targetSize.clone().divide(size);
  styled.scale.copy(resize);styled.position.copy(targetCenter).sub(center.multiply(resize));
  const resources=new Set();
  root.traverse(obj=>{
    if(obj.geometry)resources.add(obj.geometry);
    for(const m of [].concat(obj.material||[])){resources.add(m);for(const x of Object.values(m))if(x?.isTexture)resources.add(x);}
  });
  resources.forEach(r=>r.dispose?.());
  return model;
}

export function refineAccessorySurface(root,id,{petId}={}){
  if(!root||root.userData.pocketAccessoryFinish===id)return root;
  const spec=paintSpec(id);
  const output=/^glasses(?:-[23])?$/.test(id)?cleanGlasses(root,id,petId):tailorAccessory(root,id)||(spec?finishFabric(root,spec):root);
  output.userData.pocketAccessoryFinish=id;
  return output;
}
