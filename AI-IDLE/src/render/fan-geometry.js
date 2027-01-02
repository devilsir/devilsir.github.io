import * as THREE from 'three';
export const FAN_CLEARANCE={innerRadius:.86,back:-.136,front:.121};
const metal={c:0x85939f,m:.65,r:.33,l:"furnitureSteel"},caseMat={c:0x262d37,m:.45,r:.48,l:"furnitureEnamel"},dark={c:0x141b24,m:.15,r:.62,l:"furniturePolymer"};
export function fanBlades(k){
  const blade={c:0x667781,m:.36,r:.44,l:"furnitureEnamel"};
  for(let i=0;i<7;i++){
    const a=i*Math.PI*2/7;
    k.em(0,0,0,0,0,a,k=>{
      k.caixa(.62,.19,.032,blade,.43,-.095,0,{rz:.19,rx:.10,b:.012});
    });
  }
  k.cil(.163,.163,.07,{c:0x394451,m:.5,r:.42,l:"furnitureSteel"},0,-.035,0,18,{rx:Math.PI/2,b:.009});
}
export function fanHousing(k,r){
  const q=(x)=>x*r;
  k.loft([[-.16,1,1], [.16,1,1], [.16,.86,.86], [-.16,.86,.86],[-.16,1,1]].map(([y,a,b])=>[q(y),q(a),q(b)]),caseMat,0,0,0,28,{rx:Math.PI/2,tampa:false});
  k.cil(q(.864),q(.864),q(.024),dark,0,q(-.012),q(-.148),28,{rx:Math.PI/2,b:0});
  k.cil(q(.062),q(.062),q(.110),metal,0,q(-.055),q(-.085),12,{rx:Math.PI/2,b:q(.004)});
  k.toro(q(.93),q(.035),metal,0,0,q(.155),{s1:6,s2:28});
  for(const v of [.23,.48,.72])k.toro(q(v),q(.015),metal,0,0,q(.14),{s1:5,s2:28});
  for(let i=0;i<8;i++)k.em(0,0,0,0,0,i*Math.PI/4,k=>k.caixa(q(.70),q(.026),q(.026),metal,q(.52),q(-.013),q(.14),{b:0}));
  k.cil(q(.17),q(.17),q(.028),caseMat,0,q(-.014),q(.143),18,{rx:Math.PI/2,b:q(.004)});
  for(let i=0;i<4;i++){const a=(i+.5)*Math.PI/2;k.cil(q(.036),q(.036),q(.018),metal,Math.cos(a)*q(.94),Math.sin(a)*q(.94)-q(.009),q(.174),8,{rx:Math.PI/2,b:0});}
}
export const fanBaseMatrix=(x,y,z,vertical)=>new THREE.Matrix4().makeRotationX(vertical?0:-Math.PI/2).setPosition(x,y,z);
const rotorScale=new THREE.Vector3();
export function fanRotorMatrix(out,base,r,angle){return out.makeRotationZ(angle).premultiply(base).scale(rotorScale.setScalar(r));}
