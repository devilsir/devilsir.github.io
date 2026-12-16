
import * as THREE from "three";

const up = new THREE.Vector3(0,1,0);
const turn = (from,to) => Math.atan2(Math.sin(to-from),Math.cos(to-from));
export const rubbingPosts = [
  {x:4.35,z:-35.75,radius:.17},
  {x:-4.45,z:-36.5,radius:.17},
  {x:4.8,z:-44.95,radius:.17}
];

export function makeCatSocial({ actors, pointInside, staticObstacles, play, resume, pairOffset, audio, random = Math.random }) {
  let job = null, untilAttempt = 5.4, cursor = 0, giverCursor = 0;
  const kinds = ["play","groom_self","tail","rub_object","hiss","groom_other","scuffle","chase"];
  const sizes = [2,3,4];
  let sizeIndex = Math.floor(random()*3);
  const eligible = a => a.gestures && !a.social && !a.currentOnce && !(a.petCooldown > 0);
  const clip = (actor,name) => actor.gestures?.clips?.find(c=>c.name===name);
  const getPos = actor => actor.model.position;
  const distance = (a,b) => Math.hypot(a.x-b.x,a.z-b.z);
  const asSpot = (actor,x,z) => new THREE.Vector3(x,actor.baseY,z);
  const safe = (p, group, post) => {
    if (!pointInside(p.x,p.z,.65)) return false;
    for(const c of staticObstacles){
      if (c.tags && !c.tags.includes("companion")) continue;
      const rubbingPoint = post && c.x===post.x && c.z===post.z;
      if (distance(p,c) < c.radius + (rubbingPoint ? .05 : .48)) return false;
    }
    if(rubbingPosts.some(r => distance(p,r)<r.radius+(r===post ? .05 : .23))) return false;
    return actors.every(actor=>group.includes(actor) || distance(p,getPos(actor))>.93);
  };
  function canWalk(actor,to,group,post) {
    const from=getPos(actor), d=distance(from,to);
    const checks = Math.max(1,Math.ceil(d/.18));
    for(let i=1;i<=checks;i++){
      const t=i/checks;
      if(!safe({x:from.x+(to.x-from.x)*t,z:from.z+(to.z-from.z)*t},group,post)) return false;
    }
    return true;
  }
  function prepare(kind){
    const available=actors.filter(eligible);
    const ready=available.filter(a=>clip(a,kind));
    if (!ready.length) return null;
    const first=giverCursor++%ready.length;
    for(let i=0;i<ready.length;i++){
      const plans=planFor(ready[(first+i)%ready.length],kind,available);
      if(plans) return plans;
    }
    return null;
  }
  function planFor(a,kind,available){
    const here=getPos(a);
    if(kind==="groom_self"){
      if (!safe(here,[a],null)) return null;
      return [{actor:a,at:here.clone(),yaw:a.model.rotation.y,name:kind}];
    }
    if(kind==="rub_object"){
      let posts=[...rubbingPosts].sort((p,q)=>distance(p,here)-distance(q,here));
      for(const post of posts) for(const t of [0,Math.PI/2,Math.PI,Math.PI*1.5]) {
        const yaw=t-Math.PI;
        const nx=Math.cos(t), nz=-Math.sin(t);
        const touch = a.gestures.rubPoint;
        if (!touch?.clone) continue;
        const localOffset=touch.clone().multiplyScalar(a.model.scale.x).applyAxisAngle(up,yaw);
        const at=asSpot(a,post.x+nx*post.radius-localOffset.x,post.z+nz*post.radius-localOffset.z);
        if(distance(here,at)<11&&canWalk(a,at,[a],post)) return [{actor:a,at,yaw,name:kind,post}];
      }
      return null;
    }
    const recipients=available.filter(b=>b!==a&&clip(b,"receive_groom")).sort((b,c)=>distance(here,getPos(b))-distance(here,getPos(c)));
    for(const b of recipients){
      const there=getPos(b);
      if(distance(here,there)>8.8) continue;
      const center=here.clone().lerp(there,.51);
      const baseYaw=Math.atan2(there.x-here.x,there.z-here.z);
      for(const angle of [.8,1.1,.5,1.45,.2]){
        const yaw=baseYaw+angle;
        const offset=pairOffset(a.gestures,b.gestures,a.model.scale.x,b.model.scale.x)?.applyAxisAngle(up,yaw);
        if(!offset || !Number.isFinite(offset.x+offset.z) || Math.hypot(offset.x,offset.z)<.29 || Math.hypot(offset.x,offset.z)>1.9) continue;
        const ap=asSpot(a,center.x-offset.x*.5,center.z-offset.z*.5);
        const bp=asSpot(b,center.x+offset.x*.5,center.z+offset.z*.5);
        if(canWalk(a,ap,[a,b],null) && canWalk(b,bp,[a,b],null)
           && safe(ap.clone().addScaledVector(offset,-.66),[a,b])
           && safe(bp.clone().addScaledVector(offset,.66),[a,b])) return [
          {actor:a,at:ap,yaw,name:kind},{actor:b,at:bp,yaw:yaw+Math.PI/2,name:"receive_groom"}
        ];
      }
    }
    return null;
  }

  const facing = (a,b) => Math.atan2(b.x-a.x,b.z-a.z);
  const polar = (c,r,t) => new THREE.Vector3(c.x+r*Math.sin(t),0,c.z+r*Math.cos(t));
  const mix = (a,b,u) => a.clone().lerp(b,u);
  const smooth = t => t*t*(3-2*t);
  // Exact segment/circle clearance. The garden bounds are rectangular.
  function crosses(a,b,p,r) {
    const dx=b.x-a.x, dz=b.z-a.z;
    const t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1)));
    const x=p.x-a.x-t*dx, z=p.z-a.z-t*dz;
    return x*x+z*z<r*r;
  }
  function segment(a,b,group) {
    for(const c of staticObstacles) {
      if(c.tags && !c.tags.includes("companion")) continue;
      if(crosses(a,b,c,c.radius+.48)) return false;
    }
    for(const c of rubbingPosts) if(crosses(a,b,c,c.radius+.23)) return false;
    for(const other of actors) if(!group.includes(other) && crosses(a,b,getPos(other),.93)) return false;
    return true;
  }

  // Try a straight approach first, then skirt the tree, pond or garden furniture.
  function route(a,b,group) {
    if(segment(a,b,group)) return [a,b];
    const bends=[];
    for(const c of [...staticObstacles,...rubbingPosts]) {
      if(c.tags && !c.tags.includes("companion")) continue;
      if(!crosses(a,b,c,c.radius+1.2)) continue;
      if(distance(a,c)+distance(b,c)>distance(a,b)+2*c.radius+2) continue;
      for(let k=0;k<10;k++) {
        const p=polar(c,c.radius+.91,k*Math.PI/5);
        bends.push({p,cost:distance(a,p)+distance(b,p)});
      }
    }
    bends.sort((a,b)=>a.cost-b.cost);
    const first=[],last=[];
    for(const {p} of bends.slice(0,42)) {
      if(!safe(p,group)) continue;
      const from=segment(a,p,group), to=segment(p,b,group);
      if(from && to) return [a,p,b];
      if(from) first.push(p);
      if(to) last.push(p);
    }
    for(const p of first) for(const q of last) if(segment(p,q,group)) return [a,p,q,b];
    return null;
  }
  function path(points) {
    const lengths=points.slice(1).map((p,i)=>distance(points[i],p));
    const length=lengths.reduce((a,b)=>a+b,0);
    return {points,length,at(t){
      let d=length*t;
      for(let i=0;i<lengths.length;i++){
        if(d<=lengths[i]) return mix(points[i],points[i+1],d/(lengths[i]||1));
        d-=lengths[i];
      }
      return points.at(-1).clone();
    }};
  }
  function separated(spots,min) {
    return spots.every((p,i)=>spots.every((q,j)=>j>=i || distance(p,q)>=min));
  }

  function gather(kind) {
    const pool=actors.filter(a=>eligible(a)&&clip(a,"play_tap")&&a.actions.has("run"));
    if(pool.length<2) return null;
    const count=Math.min(pool.length,sizes[sizeIndex%3]);
    const lead=pool[giverCursor++%pool.length];
    pool.sort((a,b)=>distance(getPos(a),getPos(lead))-distance(getPos(b),getPos(lead)));
    const group=pool.slice(0,count);
    if(group.some(a=>!safe(getPos(a),group))) return null;
    const center=group.reduce((v,a)=>v.add(getPos(a)),new THREE.Vector3()).multiplyScalar(1/count);
    const spacing=Math.PI*2/count, radius=1.22;
    const seed=random()*Math.PI*2;
    let tries=0;
    for(let attempt=0;attempt<36 && tries<6;attempt++){
      const hub=polar(center,attempt ? 1.3+.15*attempt : 0,seed+2.4*attempt);
      if(!safe(hub,group)) continue;
      // Reserve the whole clearing, including the observers' retreat.
      if([...staticObstacles,...rubbingPosts].some(c=>
        (!c.tags || c.tags.includes("companion")) && distance(hub,c)<c.radius+2.05)) continue;
      if(!pointInside(hub.x,hub.z,2.24)) continue;
      if(actors.some(a=>!group.includes(a)&&distance(getPos(a),hub)<2.5)) continue;
      tries++;
      const base=facing(hub,getPos(lead))+.29*Math.sin(attempt);
      group.sort((a,b)=>((facing(hub,getPos(a))-base+spacing/2+Math.PI*4)%(Math.PI*2))-
                         ((facing(hub,getPos(b))-base+spacing/2+Math.PI*4)%(Math.PI*2)));
      const plans=[];
      for(let i=0;i<count;i++) {
        const actor=group[i], angle=base+i*spacing;
        const at=polar(hub,radius,angle);
        const points=route(getPos(actor).clone(),at,group);
        if(!points) break;
        plans.push({actor,at,yaw:angle+Math.PI,angle,route:path(points)});
      }
      if(plans.length!==count) continue;
      const longest=Math.max(...plans.map(p=>p.route.length));
      let valid=true;
      for(let i=0,n=Math.ceil(longest/.08);i<=n;i++){
        if(!separated(plans.map(p=>p.route.at(i/(n||1))),.81)){valid=false;break;}
      }
      if(valid) {
        sizeIndex++;
        return {kind,plans,hub,radius};
      }
    }
    return null;
  }

  function hiss() {
    const ctx=audio?.context;
    if(!audio?.enabled || !audio.master || ctx?.state!=="running") return;
    const src=ctx.createBufferSource(), filter=ctx.createBiquadFilter(), gain=ctx.createGain();
    const buffer=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.53),ctx.sampleRate);
    const samples=buffer.getChannelData(0);
    for(let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1;
    src.buffer=buffer;
    filter.type="bandpass";
    filter.frequency.value=4100;
    filter.Q.value=.82;
    const now=ctx.currentTime;
    gain.gain.setValueAtTime(0,now);
    gain.gain.linearRampToValueAtTime(.095,now+.055);
    gain.gain.exponentialRampToValueAtTime(.0001,now+.52);
    src.connect(filter).connect(gain).connect(audio.master);
    src.start(now);
    return src;
  }

  // Every phase owns all participants, including the cats waiting for their turn.
  function sequence({plans,kind,hub,radius}) {
    const stages=[];
    const n=plans.length;
    const paths=plans.map(p=>p.route||path([getPos(p.actor).clone(),p.at]));
    // Reserve initial routes only until the group gathers.
    const corridors=[];
    for(const route of paths) {
      route.points.slice(1).forEach((q,i)=>corridors.push([route.points[i],q]));
    }
    const approach=Math.max(.4,...paths.map((p,i)=>p.length/(hub?1.85:plans[i].actor.walkSpeed)));
    stages.push({seconds:approach,corridors, at:(i,t)=>paths[i].at(t),
      roles:paths.map(p=>p.length<.08?"idle":p.length/approach>1.06?"run":"walk")});
    const home=plans.map(p=>p.at);
    const yaw=plans.map(p=>p.yaw);
    stages.push({seconds:.38,roles:plans.map(()=>"idle"),yaw});
    if(!hub) {
      stages.push({seconds:Math.min(...plans.map(p=>clip(p.actor,p.name).duration))-.21,
                   roles:plans.map(p=>p.name),yaw});
      if(n===2) stages.push({seconds:.56,roles:["walk","walk"],yaw,
        at:(i,t)=>mix(home[i],home[1-i],-.66*smooth(t))});
      return stages;
    }

    let spots=home, angles=plans.map(p=>p.angle);
    const watch=plans.map(()=>"watch_play");
    function act(seconds,roles,targets,headings,sound=false) {
      const before=spots;
      stages.push({seconds,roles,yaw:headings,sound,
        at:targets ? (i,t)=>mix(before[i],targets[i],smooth(t)) : null});
      if(targets) spots=targets;
    }
    function race(direction) {
      const start=angles;
      const arc=direction*(n===2 ? Math.PI : 2*Math.PI/n);
      const runAt=(i,t)=>polar(hub,radius,start[i]+arc*t+.13*Math.sin(Math.PI*t)*(i%2?1:-1));
      act(.32,watch,null,start.map(a=>a+direction*Math.PI/2));
      stages.push({seconds:Math.abs(arc)*radius/2.35,roles:plans.map(()=>"run"),at:runAt});
      angles=start.map(a=>a+arc);
      spots=angles.map(a=>polar(hub,radius,a));
      act(.37,watch,null,angles.map(a=>a+Math.PI));
    }
    if(kind==="play" || kind==="chase") race(1);
    if(kind==="chase") race(-1);

    const ring=spots;
    const rounds=kind==="play" ? Math.ceil(n/2) : 1;
    for(let r=0;r<rounds;r++) {
      const a=(2*r)%n, b=(a+1)%n;
      const pair=(first,second,other="watch_play")=>plans.map((_,i)=>i===a?first:i===b?second:other);
      const axis=facing(ring[a],ring[b]);
      const tail=kind==="tail";
      const reach=plans[b].actor.gestures.tail;
      const gap=tail ? Math.max(.76,Math.min(1.12,.46-reach.z*plans[b].actor.model.scale.x)) :
        kind==="hiss" ? 1.22 : .93;
      const near=ring.map((p,i)=>i===a||i===b?polar(hub,gap/2,axis+(i===a?Math.PI:0)):polar(hub,1.43,angles[i]));
      const look=near.map((p,i)=>i===a?axis:i===b?(tail?axis+.36:axis+Math.PI):facing(p,hub));
      act(.72,plans.map(()=>"walk"),near);
      act(.32,watch,null,look);
      if(kind==="hiss") {
        act(.26,pair("hiss","watch_play"),null,look,true);
        const back=near.map((p,i)=>i===a?p:polar(hub,i===b?1.29:1.54,i===b?axis:angles[i]));
        act(.62,pair(null,"flinch","flinch"),back,look);
      } else if(tail) {
        act(.23,pair("watch_play","tail_tease"),null,look);
        act(.79,pair("play_tap",null),null,look);
        act(.54,pair("flinch","run","flinch"),near.map((p,i)=>i===b?polar(hub,1.48,axis):p),look);
      } else {
        const fight=kind==="scuffle";
        const hits=fight?3:1;
        for(let k=0;k<hits;k++){
          const strike=k%2 ? b : a;
          const lunge=near.map((p,i)=>i===a||i===b?polar(hub,i===strike ? .38 : .57,axis+(i===a?Math.PI:0)):p);
          act(fight ? .58 : .78,k%2?pair("flinch","play_tap"):pair("play_tap","flinch"),lunge,look);
        }
      }
      act(.72,pair("run","run","walk"),ring);
      act(.35,watch,null,angles.map(a=>a+Math.PI));
    }
    return stages;
  }

  function clear() {
    if(!job) return;
    const old=job;
    job=null;
    old.sound?.stop();
    for(const {actor} of old.plans) {
      actor.social=false;
      resume(actor,1.7+random()*1.2);
    }
    untilAttempt=2.1+random()*2.5;
  }
  function nextStage() {
    const stage=job.stages.shift();
    if(!stage) return clear();
    job.stage=stage;
    job.elapsed=0;
    for(const [i,{actor}] of job.plans.entries()) {
      const role=stage.roles[i];
      if(!role) continue; // Continue a reaction that began in the preceding phase.
      if(["run","walk","idle"].includes(role)) resume(actor,100,role);
      else {
        const c=clip(actor,role);
        if(!c || !play(actor,c)) return clear();
      }
    }
    if(stage.sound) job.sound=hiss();
  }
  function advance(delta) {
    if(!job) {
      untilAttempt-=delta;
      if(untilAttempt>0) return;
      untilAttempt=1.45;
      for(let pass=0;pass<kinds.length;pass++) {
        const kind=kinds[cursor++%kinds.length];
        const candidate=["groom_self","rub_object","groom_other"].includes(kind)
          ? {kind,plans:prepare(kind)} : gather(kind);
        if(!candidate?.plans) continue;
        job=candidate;
        job.group=job.plans.map(p=>p.actor);
        job.stages=sequence(job);
        for(const a of job.group) { a.social=true; a.target=null; }
        nextStage();
        break;
      }
      return;
    }
    const {stage,plans,group}=job;
    job.elapsed+=delta;
    const t=Math.min(1,job.elapsed/stage.seconds);
    const spots=plans.map(({actor},i)=>stage.at ? stage.at(i,t) : getPos(actor));
    if(!separated(spots,job.hub ? .76 : .41) ||
       spots.some((p,i)=>!safe(p,group,plans[i].post))) return clear();
    for(const [i,{actor}] of plans.entries()) {
      const p=getPos(actor), to=spots[i];
      const yaw=stage.yaw?.[i] ?? (distance(p,to)>.00001 ? facing(p,to) : actor.model.rotation.y);
      actor.model.rotation.y+=turn(actor.model.rotation.y,yaw)*(1-Math.exp(-14*delta));
      p.x=to.x; p.z=to.z;
      if(actor.currentOnce) {
        const action=actor.currentAction;
        if(!action?.isRunning() || action.time>=action.getClip().duration-.18) resume(actor,100);
      }
    }
    if(t>=1) nextStage();
  }
  return {
    advance,
    reserved(x,z) {
      if(!job) return false;
      if(job.hub && distance({x,z},job.hub)<2.5) return true;
      for(const [a,b] of job.stage.corridors || []) if(crosses(a,b,{x,z},.93)) return true;
      return false;
    },
    cancel(actor) {
      if(job?.group.includes(actor)) clear();
      actor.petCooldown=3;
    }
  };
}
