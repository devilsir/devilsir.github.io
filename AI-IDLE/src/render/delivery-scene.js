import * as THREE from 'three';

const box = (parent, size, at, color, metalness = 0, emissive = 0) => {
  const mat = new THREE.MeshStandardMaterial({ color, metalness, roughness: .65, emissive, emissiveIntensity: emissive ? .8 : 0 });
  mat.userData.solto = 1;
  const m = new THREE.Mesh(new THREE.BoxGeometry(...size), mat);
  m.position.set(...at); m.castShadow = false; m.receiveShadow = true; parent.add(m); return m;
};
function parcel(parent, x, y, z, size = .39) {
  const g = new THREE.Group(); g.position.set(x,y,z); parent.add(g);
  box(g, [size,size*.78,size*.83], [0,0,0], 0xc28e56);
  box(g, [size*.19,.012,size*.85], [0,size*.39+.005,0], 0xe8cf9b);
  box(g, [size*.19,size*.78,.012], [0,0,size*.42], 0xe8cf9b);
  box(g, [size*.31,.012,size*.24], [size*.2,size*.39+.008,-size*.18], 0xf2eee3);
  return g;
}
export function deliveryPosition(st, nav) {
  const targetX = Math.min(2, st.w*.19), targetZ = st.h/2+1.6;
  const fits = (x,z) => {
    if (z < st.h/2+.8 || z > st.h/2+4.2 || Math.abs(x)>st.w/2-.95) return false;
    for (let a=-.88;a<=.88;a+=.22) for (let b=-.42;b<=.42;b+=.21) if (nav.custo(x+a,z+b)>1) return false;
    return true;
  };
  return nav.perto(targetX,targetZ,(x,z)=>!fits(x,z));
}
export function createDeliveryProps(st, cen, brand) {
  const [x,z] = deliveryPosition(st,cen.praca), g = new THREE.Group();
  g.position.set(x,-.035,z); g.userData.pick = {kind:'mailbox',id:st.id};
  cen.fora.add(g);
  box(g,[1.78,.09,.72],[0,.045,0],0x666d77);
  box(g,[.83,1.12,.64],[-.42,.65,0],0x334250,.45);
  box(g,[.88,.07,.69],[-.42,1.24,0],brand,.35);
  box(g,[.72,.71,.055],[-.42,.73,.342],0x556b7b,.32);
  box(g,[.17,.035,.065],[-.14,.73,.388],0xd2dcdf,.7);
  box(g,[.55,.125,.065],[-.42,1.02,.35],0x15232e);
  box(g,[.56,.028,.08],[-.42,.963,.36],0x91a6b0,.55);
  box(g,[.67,.075,.59],[.48,.13,0],0x8d6542);
  for (const k of [-.2,0,.2]) box(g,[.65,.055,.045],[.48,.08,k],0x674728);
  const light=box(g,[.085,.085,.055],[-.72,1.14,.36],0x607080,0,0x273846);
  const parcels = Array.from({length:6},(_,i)=>parcel(g,.32+(i%2)*.29,.33+Math.floor(i/2)*.30,0,.29));
  const moving=parcel(cen.fora,0,0,0,.40); moving.visible=false; moving.traverse(o=>{if(o.isMesh)o.raycast=()=>{}});
  const cart=new THREE.Group();cen.fora.add(cart);cart.visible=false;
  box(cart,[.56,.07,.52],[0,.16,0],0x4b5964,.45);
  box(cart,[.44,.08,.40],[0,.23,0],0xf1b34a,.25);
  for(const dx of [-.22,.22])for(const dz of [-.18,.18]) {
    const m=new THREE.Mesh(new THREE.CylinderGeometry(.082,.082,.07,12),new THREE.MeshStandardMaterial({color:0x161a21,roughness:.82}));m.material.userData.solto=1;m.rotation.z=Math.PI/2;m.position.set(dx,.07,dz);cart.add(m);
  }
  cart.traverse(o=>{if(o.isMesh)o.raycast=()=>{}});
  cen.praca.caixa(x,z,.88,.42).folga();
  return {g,light,parcels,moving,cart,x,z,inFlight:0,unloading:0};
}
export function parcelPose(q, from, to) {
  const t=Math.max(0,Math.min(1,q)), ease=t*t*(3-2*t);
  return [from[0]+(to[0]-from[0])*ease,from[1]+(to[1]-from[1])*ease+Math.sin(Math.PI*t)*.32,from[2]+(to[2]-from[2])*ease];
}
export function updateDeliveryProps(props, count, incomingCount, truck, reduced, dt) {
  const scripted=truck.deliveryPhase!=null;
  const active=scripted?truck.deliveryPhase==='unload':!truck.fora&&truck.parar!=null&&Math.abs(truck.g.position.x-truck.parar)<.32;
  if(scripted)props.unloading=truck.unloadProgress||0;
  else {
    if(active&&dt>0&&props.unloading===0)props.unloading=.001;
    if(active&&dt>0)props.unloading=Math.min(4.5,props.unloading+dt);
    if(!active&&props.unloading>0)props.unloading=0;
  }
  if (truck.fora || (props.unloading>=3.8)) props.inFlight=0;
  const delivering=!reduced&&active&&props.unloading>=.28&&props.unloading<3.8&&count>0;
  props.moving.visible=delivering;
  if (props.cart) props.cart.visible=delivering;
  if(delivering) {
    const p=truck.g.position,sec=(props.unloading-.28)*3.8/(3.8-.28);
    const scale=truck.g.scale?.x||1,from=[p.x-1.43*scale,p.y+.68*scale,p.z],rear=[p.x-1.96*scale,p.y+.68*scale,p.z],cartStart=[rear[0],.44,rear[2]-.62*scale],end=[props.x+.48,.34,props.z];
    let cargo, trolley;
    if(sec<.31){cargo=parcelPose(sec/.31,from,rear);trolley=cartStart;}else if(sec<.65){cargo=parcelPose((sec-.31)/.34,rear,cartStart);trolley=cartStart;}
    else if(sec<3.25) { trolley=parcelPose((sec-.65)/2.6,[cartStart[0],.44,cartStart[2]],[end[0],.44,end[2]+.44]); trolley[1]=.44; cargo=trolley; }
    else { trolley=[end[0],.44,end[2]+.44]; cargo=parcelPose((sec-3.25)/.55,trolley,end); }
    if(props.cart) props.cart.position.set(trolley[0],-.045,trolley[2]);
    props.moving.position.set(...cargo); props.moving.rotation.y=0;
  }
  const hidden = !reduced && !truck.fora ? props.inFlight || 0 : 0;
  const shown=Math.min(6,Math.max(0,count-hidden));
  props.parcels.forEach((p,i)=>{p.visible=i<shown});
  props.light.material.color.set(count?0x56e7ac:incomingCount?0xffc46a:0x647586);
  props.light.material.emissive.set(count?0x23aa6a:incomingCount?0xbb6e16:0x263847);
}
