
import * as THREE from "three";

export const POND = Object.freeze({ x: -7, z: -43.5, rim: 2.62, water: 2.46, waterY: -.15 });
export const pondDistance = (x, z) => Math.hypot(x - POND.x, z - POND.z);

function randomSequence(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function gardenTexture(bark = false) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext("2d");
  const rand = randomSequence(bark ? 213 : 431);
  ctx.fillStyle = bark ? "#63473b" : "#465e36";
  ctx.fillRect(0, 0, 256, 256);
  if (!bark) {
    for(let i=0;i<85;i++) {
      const x=rand()*256,y=rand()*256,r=7+rand()*31;
      for(const u of [x-256,x,x+256]) for(const v of [y-256,y,y+256]) {
        const g=ctx.createRadialGradient(u,v,0,u,v,r);
        g.addColorStop(0,i%3===0?"rgba(32,33,18,.27)":"rgba(124,142,66,.21)");
        g.addColorStop(1,"rgba(71,84,39,0)");
        ctx.fillStyle=g;ctx.fillRect(u-r,v-r,r*2,r*2);
      }
    }
  }
  for (let i = 0; i < (bark ? 830 : 2600); i++) {
    const x = rand() * 256, y = rand() * 256;
    const colors = bark ? ["#31251f", "#875e45", "#503726", "#b38b60"] : ["#708a47", "#324a28", "#879b56", "#2c3825", "#596c36"];
    ctx.strokeStyle = colors[Math.floor(rand() * colors.length)];
    ctx.globalAlpha = .12 + rand() * .42;
    ctx.lineWidth = bark ? .7 + rand() * 2.1 : .5 + rand() * 1.05;
    ctx.beginPath();
    ctx.moveTo(x, y);
    const dx = (rand() - .5) * (bark ? 7 : 11);
    const dy = (bark ? 14 : 2) + rand() * (bark ? 38 : 8);
    ctx.quadraticCurveTo(x + dx * .1, y - dy * .52, x + dx, y - dy);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  if (bark) tex.repeat.set(2, 3);
  return tex;
}

export function gardenBark() {
  return new THREE.MeshStandardMaterial({ color: 0x927672, map: gardenTexture(true), roughness: .94 });
}

export function makeTurf() {
  const shape = new THREE.Shape();
  shape.moveTo(-13, 31); shape.lineTo(13, 31); shape.lineTo(13, 49); shape.lineTo(-13, 49); shape.closePath();
  const hole = new THREE.Path();
  hole.absarc(POND.x, -POND.z, POND.rim + .04, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  const geometry = new THREE.ShapeGeometry(shape, 28);
  const p = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 2.7, p.getY(i) / 2.7);
  const grass = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({map: gardenTexture(), color: 0xa5bf9b, roughness: .95, emissive: 0x121c11, emissiveIntensity: .38 }));
  grass.rotation.x = -Math.PI / 2;
  grass.position.y = .002;
  return grass;
}

function makeBatch(group, geometry, material, entries) {
  const mesh = new THREE.InstancedMesh(geometry, material, entries.length);
  const dummy = new THREE.Object3D();
  const tint = new THREE.Color();
  entries.forEach(([x, y, z, sx, sy, sz, yaw, color, tilt = 0], i) => {
    dummy.position.set(x, y, z);
    dummy.rotation.set(0, yaw, tilt);
    dummy.scale.set(sx, sy, sz);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    mesh.setColorAt(i, tint.setHex(color));
  });
  mesh.instanceMatrix.needsUpdate = true;
  mesh.instanceColor.needsUpdate = true;
  mesh.computeBoundingSphere();
  group.add(mesh);
  return mesh;
}

export function createGardenScenery() {
  const group = new THREE.Group();
  const rand = randomSequence(196);
  const rings = [[0,-1.17],[.72,-1.17],[1.44,-.95],[1.93,-.61],[2.35,-.27],[2.46,POND.waterY],[POND.rim+.05,.012]];
  const basin = new THREE.Mesh(new THREE.LatheGeometry(rings.map(([r,y]) => new THREE.Vector2(r,y)), 56), new THREE.MeshStandardMaterial({color:0x526964,roughness:.89,side:THREE.DoubleSide,vertexColors:true,emissive:0x1f3732,emissiveIntensity:.36}));
  const col = [], p = basin.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const t = THREE.MathUtils.clamp((p.getY(i) + 1.17) / 1.19, 0, 1);
    col.push(.29 + .65*t, .52 + .45*t, .61 + .27*t);
  }
  basin.geometry.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  basin.position.set(POND.x,0,POND.z);
  group.add(basin);

  const uniforms = { time: { value: 0 }, detail: { value: 1 } };
  const surfaceMat = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: 'varying vec2 p; varying vec3 world; void main(){p=position.xy; world=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}',
    fragmentShader: [
      'varying vec2 p; varying vec3 world; uniform float time; uniform float detail;',
      'void main(){',
      'float r=length(p)/2.46;',
      'float v=sin(p.x*7.1+p.y*3.8-time*1.6)*sin(p.y*9.3-p.x*2.0+time*1.4);',
      'float glint=pow(max(0.,v),11.)*.13*detail;',
      'float moon=exp(-length((p-vec2(.64,.45))*vec2(2.,.9))*1.3);',
      'float fres=pow(1.-abs(normalize(cameraPosition-world).y),4.);',
      'vec3 c=mix(vec3(.016,.058,.092),vec3(.047,.19,.18),smoothstep(.45,1.,r));',
      'c+=vec3(.26,.37,.48)*(glint+moon*(.25+.11*v)+.15*fres);',
      'gl_FragColor=vec4(c,mix(.74,.30,smoothstep(.5,1.,r))+.16*fres);',
      '#include <tonemapping_fragment>',
      '#include <colorspace_fragment>',
      '}'
    ].join('\n')
  });
  const water = new THREE.Mesh(new THREE.CircleGeometry(POND.water, 56), surfaceMat);
  water.rotation.x = -Math.PI/2;
  water.position.set(POND.x,POND.waterY,POND.z);
  group.add(water);

  const stones=[], path=[], reeds=[], pads=[], blooms=[], bulbs=[];
  const stoneColors=[0x777469,0x555c56,0x869081,0x6f725e,0x8e8179,0x646963];
  for(let i=0;i<54;i++){
    const a=i/54*2*Math.PI, r=POND.rim+.04+(rand()-.5)*.12;
    stones.push([POND.x+Math.cos(a)*r,.013+rand()*.035,POND.z+Math.sin(a)*r,.22+rand()*.11,.105+rand()*.12,.17+rand()*.13,-a,stoneColors[i%6]]);
  }
  for(let i=0;i<24;i++){
    const a=rand()*Math.PI*2, r=.52+rand()*1.88;
    stones.push([POND.x+Math.cos(a)*r,-1.14+Math.max(0,r-1.1)*.68,POND.z+Math.sin(a)*r,.07+rand()*.15,.047+rand()*.105,.07+rand()*.13,a,stoneColors[i%6]]);
  }
  for(let i=0;i<38;i++){
    const a=[.31,1.95,3.81,5.12][i%4]+(rand()-.5)*.32;
    const r=2.83+rand()*.37, x=POND.x+Math.cos(a)*r,z=POND.z+Math.sin(a)*r;
    const h=.27+rand()*.38;
    reeds.push([x,h*.5,z,1,h,1,a,i%2 ? 0x738758 : 0x86a570,(rand()-.5)*.27]);
    if(i%4===0) bulbs.push([x,h+.014,z,.035,.071,.035,a,0x9c7954]);
  }
  for(const [dx,dz,r] of [[1.75,.49,.3],[1.34,.94,.25],[1.74,-.32,.2],[-1.65,.5,.3],[-1.82,.96,.22],[-1.4,1.16,.24],[-.46,-1.85,.21],[.08,-1.77,.25]]){
    pads.push([POND.x+dx,POND.waterY+.015,POND.z+dz,r,.023,r,rand()*6.28,0x538049]);
    if(r>=.24) for(let i=0;i<6;i++){
      const a=i*Math.PI/3;
      blooms.push([POND.x+dx+Math.cos(a)*.059,POND.waterY+.071,POND.z+dz+Math.sin(a)*.059,.097,.047,.037,-a,i%2?0xf2c4cd:0xffe3d9,a*.045]);
    }
  }
  for(let i=0;i<24;i++){
    const z=-31.5-i*.73;
    const offset=2.48 * Math.exp(-Math.pow((z + 41) / 2.45, 4));
    for(let j=-1;j<=1;j++) path.push([j*.57+offset+(rand()-.5)*.14,.012,z,.28+rand()*.08,.046,.29+rand()*.07,(rand()-.5)*.35,stoneColors[(i+2*j+6)%6]]);
  }
  const mat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.88});
  makeBatch(group,new THREE.DodecahedronGeometry(1,0),mat,[...stones,...path]);
  makeBatch(group,new THREE.CylinderGeometry(.009,.024,1,5),mat,reeds);
  makeBatch(group,new THREE.SphereGeometry(1,7,5),mat,[...bulbs,...blooms]);
  makeBatch(group,new THREE.CylinderGeometry(1,1,1,15,1,false,.22,Math.PI*2-.46),mat,pads);
  return {group,uniforms};
}

