
import * as T from '../../vendor/three.module.js';

const across=14, along=15;

// Posição de cada vértice já com o esqueleto aplicado, calculada uma vez só. O raio comum
// refazia essa conta para cada um dos 27 mil triângulos, 480 vezes: eram 12 s de tela parada.
function posedTriangles(mesh){
  const {position,index}=mesh.geometry.attributes.position?{position:mesh.geometry.attributes.position,index:mesh.geometry.index}:{};
  const world=new Float32Array(position.count*3),v=new T.Vector3();
  for(let i=0;i<position.count;i++){mesh.getVertexPosition(i,v);mesh.localToWorld(v);v.toArray(world,i*3);}
  const count=index?index.count:position.count,list=new Uint32Array(count);
  for(let i=0;i<count;i++)list[i]=index?index.getX(i):i;
  return {mesh,world,list,cull:mesh.material.side===T.FrontSide};
}

function nearestTriangle(sets,o,d,near,far){
  let best=null,limit=far;
  for(const {mesh,world:p,list,cull} of sets)for(let i=0;i<list.length;i+=3){
    const a=list[i]*3,b=list[i+1]*3,c=list[i+2]*3;
    const e1x=p[b]-p[a],e1y=p[b+1]-p[a+1],e1z=p[b+2]-p[a+2],e2x=p[c]-p[a],e2y=p[c+1]-p[a+1],e2z=p[c+2]-p[a+2];
    const px=d.y*e2z-d.z*e2y,py=d.z*e2x-d.x*e2z,pz=d.x*e2y-d.y*e2x,det=e1x*px+e1y*py+e1z*pz;
    if(cull?det<1e-12:Math.abs(det)<1e-12)continue;
    const inv=1/det,tx=o.x-p[a],ty=o.y-p[a+1],tz=o.z-p[a+2],u=(tx*px+ty*py+tz*pz)*inv;
    if(u<0||u>1)continue;
    const qx=ty*e1z-tz*e1y,qy=tz*e1x-tx*e1z,qz=tx*e1y-ty*e1x,w=(d.x*qx+d.y*qy+d.z*qz)*inv;
    if(w<0||u+w>1)continue;
    const t=(e2x*qx+e2y*qy+e2z*qz)*inv;
    if(t>near&&t<limit){limit=t;best={mesh,ia:list[i],ib:list[i+1],ic:list[i+2],point:new T.Vector3(o.x+d.x*t,o.y+d.y*t,o.z+d.z*t)};}
  }
  return best;
}

// Measure the neutral body's outer surface, keeping triangle references rather than a rigid shell.
export function sampleApolloCape(model, holder, kind = "cape") {
  const meshes=[];
  model.traverse(o=>{if(o.isSkinnedMesh)meshes.push(posedTriangles(o));});
  if(!meshes.length)return null;
  const direction=new T.Vector3(), origin=new T.Vector3(), center=new T.Vector3();
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),weights=new T.Vector3();
  const samples=[];
  for(let j=0;j<=along;j++)for(let i=0;i<=across;i++){
    const v=j/along,u=i/across*2-1;
    const angle=u*(.89+.26*Math.sin(v*Math.PI*.62));
    const z=.208-v*.546 - .038*Math.pow(v,4)*(1-u*u) - .029*(1-v)**5*u*u;
    if(kind==='bandana'){
      const width=1-.88*v, a=u*width*1.48;
      center.set(.008,.741-.136*v+.026*u*u*(1-v),.124);
      direction.set(Math.sin(a),0,Math.cos(a));
    }else{
      center.set(.005,.644+.145*(1-v)**7,z);
      const drapeAngle=angle*1.16;
      direction.set(Math.sin(drapeAngle),Math.cos(drapeAngle),0);
    }
    origin.copy(center).addScaledVector(direction,.65);
    holder.localToWorld(origin);
    direction.transformDirection(holder.matrixWorld).negate();
    const hit=nearestTriangle(meshes,origin,direction,.25,.75);
    if(!hit){samples.push(null);continue;}
    const {mesh,ia,ib,ic}=hit;
    mesh.getVertexPosition(ia,a);mesh.getVertexPosition(ib,b);mesh.getVertexPosition(ic,c);
    T.Triangle.getBarycoord(mesh.worldToLocal(hit.point.clone()),a,b,c,weights);
    const normal=b.sub(a).cross(c.sub(a)).normalize().transformDirection(mesh.matrixWorld);
    samples.push({mesh,ia,ib,ic,weights:weights.clone(),flip:normal.dot(direction)>0?-1:1,u,v});
  }
  // A few mesh holes can be bridged from adjacent surface samples.
  if(samples.filter(Boolean).length<samples.length*.9)return null;
  for(let i=0;i<samples.length;i++)if(!samples[i]){
    const row=Math.floor(i/(across+1)),start=row*(across+1),end=start+across;
    let back=i-1,next=i+1;
    while(back>=start&&!samples[back])back--;
    while(next<=end&&!samples[next])next++;
    const from=back>=start?samples[back]:samples[next];
    if(!from)return null;
    samples[i]={...from,u:i%(across+1)/across*2-1,v:row/along,sideFlare:.021*(i>start+across/2?1:-1)};
  }
  return samples;
}

function capeCloth(variant, kind){
  const canvas=document.createElement('canvas');canvas.width=384;canvas.height=512;
  const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  const [top,deep,hem,stitch,emblem]= (kind==='bandana'? [
    ['#ac6da8','#6b3d74','#e5aed4','#eed8e5','#eeb8d2'],
    ['#5087b0','#315b84','#b9d8ea','#f3e7d4','#fff0d4'],
    ['#6e8d5b','#3c5c46','#ae8fb2','#e3d2dd','#d9b969'],
  ] : [
    ['#ba5462','#793146','#edb28a','#f5c9a3','#efb789'],
    ['#518ba9','#244d74','#ece0c6','#f2e6ce','#e1d5ab'],
    ['#678b62','#284e3c','#bfca8a','#dbe1a5','#d3d98f'],
  ])[variant];
  const g=c.createLinearGradient(0,h,0,0);g.addColorStop(0,top);g.addColorStop(1,deep);
  c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let x=0;x<w;x+=4){c.fillStyle=x%12===0?'#ffffff14':'#0000000c';c.fillRect(x,0,1,h);}
  for(let y=0;y<h;y+=4){c.fillStyle=y%8===0?'#ffffff13':'#0000000c';c.fillRect(0,y,w,1);}
  if(kind==='bandana'&&variant===1){
    c.fillStyle='#dbe9ecad';
    for(let y=28;y<h;y+=55)for(let x=26+(Math.floor(y/55)%2)*22;x<w;x+=52){
      c.beginPath();c.arc(x,y,5.5,0,Math.PI*2);c.fill();
    }
  }
  c.strokeStyle=hem;c.lineWidth=7;c.strokeRect(8,8,w-16,h-16);
  c.lineWidth=2;c.strokeStyle=stitch;c.setLineDash([5,4]);c.strokeRect(18,18,w-36,h-36);c.setLineDash([]);
  c.save();c.translate(w/2,kind==='bandana'?h*.49:h*.44);c.strokeStyle=emblem;c.fillStyle=emblem;c.lineWidth=4;
  if(kind==='cape'){c.beginPath();c.moveTo(0,-44);c.quadraticCurveTo(23,-26,41,-27);c.quadraticCurveTo(40,22,0,48);c.quadraticCurveTo(-40,22,-41,-27);c.quadraticCurveTo(-23,-26,0,-44);c.closePath();c.stroke();}
  c.beginPath();
  if(kind==='bandana'&&variant===0){c.moveTo(0,22);c.bezierCurveTo(-63,-18,-29,-44,0,-18);c.bezierCurveTo(29,-44,63,-18,0,22);c.closePath();}
  else if(variant===0){for(let i=0;i<8;i++){const l=i%2?9:23,t=i*Math.PI/4-Math.PI/2;i?c.lineTo(Math.cos(t)*l,Math.sin(t)*l):c.moveTo(Math.cos(t)*l,Math.sin(t)*l);}c.closePath();}
  if(variant===1){c.arc(2,0,20,-1.16,1.16,true);c.quadraticCurveTo(-12,7,10,-18);}
  if(variant===2){c.moveTo(0,24);c.quadraticCurveTo(-27,-3,0,-25);c.quadraticCurveTo(27,-3,0,24);}
  c.fill();c.restore();
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  return new T.MeshStandardMaterial({map:tex,side:T.DoubleSide,roughness:.91});
}

export function makeApolloCape(id,samples,root, kind = "cape"){
  const variant=id.endsWith('-3')?2:id.endsWith('-2')?1:0;
  const group=new T.Group();group.name='draped-'+id;
  const geometry=new T.BufferGeometry(),positions=new T.BufferAttribute(new Float32Array(samples.length*3),3);
  positions.setUsage(T.DynamicDrawUsage);geometry.setAttribute('position',positions);
  const isPack=kind==='backpack';
  const uv=[],faces=[];
  for(let j=0;j<=along;j++)for(let i=0;i<=across;i++){
    uv.push(i/across,j/along);
    const onHarness = j>=4 && j<11 && (j===4 || j===9 || j===10 || (i>=4 && i<10));
    if(j<along&&i<across&&(!isPack||onHarness)){
      const a=j*(across+1)+i,b=a+across+1;faces.push(a,a+1,b,a+1,b+1,b);
    }
  }
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geometry.setIndex(faces);
  const fabric=new T.Mesh(geometry,capeCloth(variant,kind));fabric.name='surface-following-cloth';fabric.frustumCulled=false;group.add(fabric);
  const inv=new T.Matrix4(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),point=new T.Vector3(),
    ab=new T.Vector3(),ac=new T.Vector3(),normal=new T.Vector3();
  const lastPose=new Float64Array(samples[0].mesh.skeleton.bones.length*12+16).fill(NaN);
  const meshes=[...new Set(samples.map(s=>s.mesh))];
  group.userData.updateDrape=()=>{
    // Cache the skinned pose, not the clock: idle-paused and fixed-pose previews stay inexpensive.
    const skin=root.parent;
    if(!skin)return;
    root.updateWorldMatrix(true,false);
    const first=meshes[0].skeleton;
    let index=0, changed=false;
    for(const bone of first.bones){
      const e=bone.matrixWorld.elements;
      for(let column=0;column<4;column++)for(let row=0;row<3;row++){
        const value=e[column*4+row];
        if(Math.abs(value-lastPose[index])>1e-6||!Number.isFinite(lastPose[index]))changed=true;
        lastPose[index++]=value;
      }
    }
    for(const value of root.matrixWorld.elements){
      if(Math.abs(value-lastPose[index])>1e-6||!Number.isFinite(lastPose[index]))changed=true;
      lastPose[index++]=value;
    }
    if(!changed)return;
    inv.copy(root.matrixWorld).invert();
    for(let i=0;i<samples.length;i++){
      const {mesh,ia,ib,ic,weights,flip,u,v,sideFlare}=samples[i];
      mesh.getVertexPosition(ia,a);mesh.getVertexPosition(ib,b);mesh.getVertexPosition(ic,c);
      point.copy(a).multiplyScalar(weights.x).addScaledVector(b,weights.y).addScaledVector(c,weights.z).applyMatrix4(mesh.matrixWorld);
      normal.copy(ab.subVectors(b,a).cross(ac.subVectors(c,a))).transformDirection(mesh.matrixWorld).multiplyScalar(flip);
      const edge=Math.abs(u)**5, fall=v**4;
      const clearance=kind==='bandana'
        ? .035+.012*edge+.011*fall
        : isPack ? .017+.047*Math.pow(1-Math.min(1,Math.abs(u)*1.5),1.2)
        : .025+.014*edge+.013*fall+.004*Math.cos(u*9+v*4)*v;
      point.addScaledVector(normal,clearance).applyMatrix4(inv);
      point.x+=sideFlare||0;
      if(kind==='bandana') point.z+=.068*v**3;
      positions.setXYZ(i,point.x,point.y,point.z);
    }
    positions.needsUpdate=true;geometry.computeVertexNormals();geometry.computeBoundingSphere();
  };
  return group;
}
