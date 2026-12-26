"use strict";

// Passada das criaturas. A cadência sai do comprimento da perna e da velocidade real,
// então o pé de apoio acompanha o chão em vez de patinar.
globalThis.QuimiCraftGait=(()=>{
  const TAU=Math.PI*2;
  const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
  const mix=(a,b,t)=>a+(b-a)*t;
  const fract=x=>x-Math.floor(x);
  const ease=(rate,dt)=>1-Math.exp(-dt*rate);
  const smooth=t=>t*t*(3-2*t);

  // Momento de cada pata no ciclo: traseira esquerda, traseira direita, dianteira esquerda, dianteira direita.
  const patterns={
    walk:[0,.50,.25,.75],
    trot:[0,.50,.50,0],
    gallop:[0,.11,.48,.60],
    bound:[0,.04,.44,.53]
  };
  const bounders=new Set(["rabbit","flower_hare","snow_hare","salt_marsh_rabbit"]);
  const amblers=new Set(["elephant","hippopotamus","green_iguana","three_banded_armadillo","iron_armadillo","badger"]);
  const headbutters=new Set(["wild_boar","pig","bison","cow","mountain_goat","scoria_ram","sheep","deer","forest_deer",
    "pampas_deer","savanna_gazelle","rhinoceros","elephant","hippopotamus","cacao_tapir"]);

  function patternFor(type,stride,previous){
    if(bounders.has(type))return stride>.24?"bound":"walk";
    if(amblers.has(type))return "walk";
    // A folga entre os limites evita trocar de passada a cada quadro.
    const trot=previous==="walk"?.40:.33,gallop=previous==="gallop"?.64:.72;
    return stride>gallop?"gallop":stride>trot?"trot":"walk";
  }

  // Mede as pernas uma única vez, na pose de repouso, em unidades do próprio modelo.
  function measure(THREE,rig,group,crawler,phase=0){
    const legs=rig.legs,inverse=new THREE.Matrix4(),matrix=new THREE.Matrix4(),corner=new THREE.Vector3(),hip=new THREE.Vector3();
    const rest=legs.map(leg=>[leg.rotation.x,leg.rotation.y,leg.rotation.z,leg.userData.lower?.rotation.x]);
    for(const leg of legs){
      leg.rotation.set(0,0,0);
      if(leg.userData.lower)leg.userData.lower.rotation.x=0;
    }
    group.updateWorldMatrix(true,true);
    inverse.copy(group.matrixWorld).invert();
    const data=legs.map(leg=>{
      hip.setFromMatrixPosition(leg.matrixWorld).applyMatrix4(inverse);
      let low=hip.y,reach=0;
      leg.traverse(node=>{
        if(!node.isMesh||!node.geometry)return;
        if(!node.geometry.boundingBox)node.geometry.computeBoundingBox();
        const {min,max}=node.geometry.boundingBox;
        matrix.multiplyMatrices(inverse,node.matrixWorld);
        for(let i=0;i<8;i++){
          corner.set(i&1?max.x:min.x,i&2?max.y:min.y,i&4?max.z:min.z).applyMatrix4(matrix);
          low=Math.min(low,corner.y);
          reach=Math.max(reach,Math.hypot(corner.x-hip.x,corner.z-hip.z));
        }
      });
      return {x:hip.x,z:hip.z,length:Math.max(.08,crawler?reach*.72:hip.y-low)};
    });
    legs.forEach((leg,i)=>{
      const [x,y,z,lower]=rest[i];
      leg.rotation.set(x,y,z);
      if(leg.userData.lower)leg.userData.lower.rotation.x=lower;
    });
    const middle=data.reduce((sum,leg)=>sum+leg.z,0)/Math.max(1,data.length);
    const spread=Math.max(0,...data.map(leg=>Math.abs(leg.z-middle)));
    const quadruped=!crawler&&legs.length===4&&spread>.07;
    for(const [i,leg] of data.entries()){
      leg.front=quadruped&&leg.z<middle;
      leg.slot=(leg.front?2:0)+(leg.x>0?1:0);
      leg.offset=quadruped?patterns.walk[leg.slot]:fract((legs[i].userData.phase??i*Math.PI)/TAU);
    }
    return {legs:data,quadruped,crawler,cycle:fract(phase/TAU),amplitude:0,pattern:"walk",
      length:data.reduce((sum,leg)=>sum+leg.length,0)/Math.max(1,data.length)};
  }

  // Avança o ciclo e posiciona as pernas. Devolve o quanto o corpo sobe, inclina e balança.
  function step(THREE,rig,group,frame){
    const {type,pace,run,dt,motion=1,airborne=false,crawler=false,forward=1,lateral=0,flip=1,phase=0}=frame;
    const state=rig.gait??=measure(THREE,rig,group,crawler,phase);
    const stride=clamp(pace/Math.max(.1,run)),scale=Math.abs(group.scale.y)||1;
    const length=state.length*scale,moving=smooth(clamp((pace-.04)/.34));
    const maximum=crawler?.42:amblers.has(type)?.44:state.quadruped?.64:.60;
    const wanted=moving*mix(crawler?.24:.24,maximum,Math.pow(stride,.72));
    state.amplitude=mix(state.amplitude,wanted,ease(11,dt));
    const amplitude=Math.max(.015,state.amplitude),sweep=2*length*Math.sin(amplitude);
    if(state.quadruped)state.pattern=patternFor(type,stride,state.pattern);
    const {pattern}=state,leaping=pattern==="gallop"||pattern==="bound";
    // Fração do ciclo com o pé no chão. Perna curta em corrida ganha fase aérea em vez de cadência impossível.
    const duty=state.quadruped?(pattern==="walk"?.66:pattern==="trot"?.48:.34):mix(.62,.40,stride);
    const limit=clamp(2.35/Math.sqrt(length),1.15,crawler?6.5:4.6);
    const cadence=moving>.02?Math.min(limit,duty*pace/sweep):0;
    const contact=cadence>0?clamp(sweep*cadence/Math.max(.05,pace),.14,.68):duty;
    state.cycle=fract(state.cycle+cadence*dt);
    state.contact=contact;
    if(state.quadruped)for(const leg of state.legs){
      const target=patterns[pattern][leg.slot],turn=fract(target-leg.offset+.5)-.5;
      leg.offset=fract(leg.offset+turn*ease(5.5,dt));
    }
    const limb=Math.sin(amplitude);
    rig.legs.forEach((leg,index)=>{
      const data=state.legs[index],lower=leg.userData.lower;
      if(airborne&&!crawler){
        const w=ease(16,dt),tuck=state.quadruped?(data.front?.52:-.58):index%2?-.36:.26;
        leg.rotation.x=mix(leg.rotation.x,flip*tuck,w);
        leg.rotation.z=mix(leg.rotation.z,0,w);
        if(lower)lower.rotation.x=mix(lower.rotation.x,flip*(state.quadruped&&data.front?-.95:-.53),w);
        return;
      }
      const at=fract(state.cycle+data.offset);
      let angle,lift=0;
      if(at<contact)angle=Math.asin(clamp((1-2*at/contact)*limb,-1,1));
      else{
        const t=(at-contact)/(1-contact);
        angle=amplitude*(2*smooth(t)-1);
        lift=Math.pow(Math.sin(Math.PI*t),.72)*moving;
      }
      if(crawler){
        const side=leg.userData.side||Math.sign(data.x)||1;
        leg.rotation.y=side*angle*(forward<-.2?-1:1);
        leg.rotation.z=side*(.08+lift*mix(.17,.34,stride)*mix(.6,1,motion));
        return;
      }
      leg.rotation.x=flip*angle*forward;
      leg.rotation.z=flip*angle*lateral;
      if(lower)lower.rotation.x=-flip*lift*mix(.62,state.quadruped?1.12:1.22,stride);
    });
    const turn=state.cycle*TAU,sink=-length*(1-Math.cos(amplitude))*.55;
    let bob=sink,pitch=0;
    if(!airborne&&!crawler){
      if(leaping){
        const bounce=pattern==="bound"?.46:.17;
        bob+=length*bounce*Math.max(0,Math.sin(turn-1.15))*stride*motion;
        pitch=(pattern==="bound"?.17:.085)*Math.sin(turn-.35)*stride*motion;
      }else bob+=length*mix(.018,.055,stride)*Math.sin(turn*2)*moving*motion;
    }
    return {bob,pitch,cycle:state.cycle,stride,amplitude,contact,pattern,quadruped:state.quadruped};
  }

  // Preparação e golpe dos quadrúpedes: bote dos caçadores e cabeçada dos animais de chifre.
  function strike(rig,frame){
    const {type,load=0,release=0,flip=1,motion=1}=frame,state=rig.gait;
    if(!state?.quadruped||load<=.001&&release<=.001)return null;
    const wind=smooth(clamp(load)),leap=Math.sin(Math.PI*clamp(1-release))*(release>0?1:0);
    const length=state.length,butt=headbutters.has(type);
    rig.legs.forEach((leg,index)=>{
      const {front}=state.legs[index],lower=leg.userData.lower;
      const angle=butt?(front?.16:-.24)*wind+(front?-.30:-.42)*leap:(front?.22:-.30)*wind+(front?.98:-.66)*leap;
      const w=Math.max(wind,leap);
      leg.rotation.x=mix(leg.rotation.x,flip*angle,w*.88);
      if(lower)lower.rotation.x=mix(lower.rotation.x,-flip*(front?.42*wind+.10*leap:.36*wind),w*.88);
    });
    return butt?{bob:-length*.07*wind,pitch:(-.10*wind+.07*leap)*motion,head:-.52*wind+.42*leap}:
      {bob:length*(-.17*wind+.13*leap),pitch:(-.06*wind+.21*leap)*motion,head:.10*wind-.16*leap};
  }

  return {measure,step,strike,patternFor,patterns,bounders,amblers,headbutters};
})();
