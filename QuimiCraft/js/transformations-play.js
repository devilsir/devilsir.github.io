"use strict";

const transformations=(()=>{
  const rules=QuimiCraftTransformations;
  const relicModels=new Map(),cooldowns=new Map(),ice=new Map(),effects=[];
  let claimed=new Set(),temple=null,templeSite=null,tracking=false,form=null,wings=false,glide=false;
  let pathTime=0,iceClock=0,ward=0,blight=null,visuals=null,gesture=0,gestureDuration=1,gestureKind="",lastHud="";

  function prepare(){
    templeSite??=rules.desertSite({origin:VILLAGE,seed:WORLD_SEED,biome:baseBiomeAt,terrain:terrainHeight,water:WATER_LEVEL,
      blocked:(x,z)=>labBoundsContains(x,z,25)||inVillage(x,z,25)||remoteSiteAt(x,z)||
        factionWorld.at(x,z,24)||elementalWorld.at(x,z,24)||expeditions.column(x,z)});
    temple=rules.temple({B:BLOCK,terrain:terrainHeight,site:templeSite});
  }

  function load(data){
    const savedRelics=Array.isArray(data?.claimed)?data.claimed:[];
    claimed=new Set(rules.relics.filter(id=>savedRelics.includes(id)));
    const location=data?.temple;
    templeSite=location&&[location.x,location.y,location.z].every(Number.isSafeInteger)&&
      Math.abs(location.x)<8e6&&Math.abs(location.z)<8e6&&location.y>16&&location.y<=78?{...location}:null;
  }

  const owns=id=>(countItem(id)>0||isEquipped(id))&&!scienceSystem?.equipmentCondition(id)?.broken;
  const unlocked=id=>id==="demon"?rules.relics.every(relic=>claimed.has(relic)):conclave.bladeDiscovered();
  const equippedRelics=id=>id==="demon"?rules.relics.every(owns):owns(QuimiCraftConclave.sword);
  const canUse=()=>!labSafe()&&!riding&&!vehicles.current()&&!sleeping&&!gasBlackout&&!player.petrified&&player.health>0;
  const permission=()=>state.playing&&!uiBlocking()&&canUse();
  const reduction=()=>ward>0?.75:1;
  const position=()=>new THREE.Vector3(player.pos.x,player.pos.y,player.pos.z);
  const activeColor=()=>rules.forms[form]?.color??0x91ffce;

  function reset(){
    glide=glide||wings;wings=false;form=null;pathTime=0;ward=0;blight=null;
    if(visuals)visuals.root.visible=false;
    renderHud();refreshHeldItem();
  }

  function setForm(id){
    if(form===id){reset();conclave.closePanel();return}
    if(!unlocked(id)||!equippedRelics(id))return toast("Leve consigo os artefatos intactos da transformação.");
    if(!canUse())return toast("Você precisa estar fora do laboratório e sem montaria.");
    reset();form=id;startGesture("transform",.9);
    pulse(position(),activeColor(),2.8,.9);combatParticles(attackOrigin(),activeColor(),25,id==="demon"?"fire":"ice");
    sound("magic",.72);conclave.closePanel();refreshHeldItem();renderHud();toast(rules.forms[id].name);
  }

  function nearbyRelic(){
    if(!temple||claimed.size===rules.relics.length)return null;
    const eye=attackOrigin();
    return temple.relics.find(relic=>!claimed.has(relic.id)&&
      eye.distanceTo(new THREE.Vector3(relic.x+.5,relic.y+.35,relic.z+.5))<3.3&&
      combatSegmentClear(eye,new THREE.Vector3(relic.x+.5,relic.y+.35,relic.z+.5)));
  }

  function teleportDestination(place){
    if(!temple)return null;
    if(place==="glaives")return {...temple.mouth,x:temple.mouth.x+.5,z:temple.mouth.z+.5,label:rules.templeName,look:temple.site};
    const relic=temple.relics[place==="glaive_aurora"?0:1];
    return {x:relic.x+.5,y:relic.y-1,z:relic.z+2.5,label:itemName(relic.id),look:relic,pitch:.27};
  }

  function claimRelic(relic){
    if(!relic||nearbyRelic()?.id!==relic.id)return;
    if(settings.mobs&&!defeatedSiteActors.has(temple.guards[relic.index].id))return toast("Derrote o guardião desta câmara.");
    const result=transactInventory([],[[relic.id,1]]);
    if(!result.ok)return toast(result.message);
    claimed.add(relic.id);syncTemple();saveWorldState();
    const message=claimed.size===2?"As duas Glaives de Arminoth despertaram. Ative Demon Stealer no painel de Clã e Conclave.":`${itemName(relic.id)} recuperada. Explore a outra câmara do templo.`;
    chatMessage("ARMINOTH",message,{category:"discovery"});toast(message);
  }

  function syncTemple(){
    if(!temple)return;
    const {mouth,relics,guards,site}=temple,dist=Math.hypot(player.pos.x-site.x,player.pos.z-site.z);
    if(dist<24&&!discoveredSites.has("arminoth:temple")){
      discoveredSites.add("arminoth:temple");toast(rules.templeName);saveWorldState();
    }
    if(claimed.size===rules.relics.length)tracking=false;
    for(const relic of relics){
      const old=relicModels.get(relic.id);
      if(old&&(claimed.has(relic.id)||dist>=48)){scene.remove(old);relicModels.delete(relic.id)}
      if(dist>=48||claimed.has(relic.id)||relicModels.has(relic.id))continue;
      const model=playerModels.item(relic.id,"drop");model.scale.setScalar(.88);
      model.position.set(relic.x+.5,relic.y+1.37,relic.z+.5);scene.add(model);relicModels.set(relic.id,model);
    }
    if(!settings.mobs||dist>42||Math.abs(player.pos.y-mouth.y)>14)return;
    for(const guard of guards){
      if(defeatedSiteActors.has(guard.id)||entities.some(actor=>actor.siteActor===guard.id)||!loadedForRoutine(guard))continue;
      const spot=nearbyMobStandingSpot({type:guard.type,dimensions:factions.creatures[guard.type]},guard.x+.5,guard.y,guard.z+.5);
      if(!spot)continue;
      const actor=createEntity(guard.type,spot.x,spot.z,false,{y:spot.y},false,false);
      actor.siteActor=guard.id;actor.provokedByPlayer=true;actor.hostile=true;
    }
  }

  function enemy(e){
    return !e.dead&&!e.bonded&&!labSafe(e.x,e.y,e.z)&&(!e.faction||isFactionHostileToPlayer(e.faction.order)||e.provokedByPlayer||state.combatTarget===e);
  }

  function victimRange(center,radius,predicate=()=>true){
    return attackableActors().filter(e=>enemy(e)).map(e=>({e,point:entityAimPoint(e)}))
      .filter(({point})=>point.distanceToSquared(center)<=radius*radius&&predicate(point)&&combatSegmentClear(center,point));
  }

  function strike(hits,damage,name,school,effect,limit=8){
    let count=0;
    for(const {e,point} of hits.slice(0,limit)){
      const power=damage*(1+equipmentStat("magicPower"));
      if(!hitEntity(e,power,name,null,playerActor,{school,spectralWeapon:true}))continue;
      afflictCreature(e,effect);combatParticles(point,activeColor(),7,school==="fel"?"fire":"ice");count++;
    }
    return count;
  }

  function startGesture(kind,time=.55){gestureKind=kind;gesture=gestureDuration=time;swingArm(.30,null,0);state.offhandAnim=.4}

  function fxMesh(geo,color,position){
    const model=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color,transparent:true,opacity:.8,depthWrite:false,side:THREE.DoubleSide}));
    model.position.copy(position);scene.add(model);return model;
  }

  function disposeFx(model){scene.remove(model);model.geometry.dispose();model.material.dispose()}

  function pulse(pos,color,size,duration=.54,arc=false,yaw=0){
    if(!settings.particles)return;
    const model=fxMesh(new THREE.RingGeometry(arc?.78:.86,1,36,1,0,arc?Math.PI*1.23:Math.PI*2),color,pos.clone().add(new THREE.Vector3(0,.13,0)));
    model.rotation.set(-Math.PI/2,0,yaw);
    effects.push({model,left:duration,duration,update:t=>{model.scale.setScalar(Math.max(.12,size*t));model.material.opacity=(1-t)*.72}});
  }

  function ray(from,to,color,duration=.46,absorb=false){
    if(!settings.particles||from.distanceToSquared(to)<.02)return;
    const diff=to.clone().sub(from),length=diff.length();
    const model=fxMesh(new THREE.CylinderGeometry(absorb?.035:.16,absorb?.095:.30,length,8),color,from.clone().lerp(to,.5));
    model.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),diff.normalize());
    effects.push({model,left:duration,duration,update:t=>{model.material.opacity=.82*(1-t);model.scale.set(1+t*.75,absorb?Math.max(.1,1-t):1,1+t*.75);if(absorb)model.position.copy(from).lerp(to,.5+t*.42)}});
  }

  function absorb(from){
    startGesture("absorb",.72);ray(from,attackOrigin(),0xa8ff7a,.68,true);pulse(from,0x91ffbd,1.5,.58);
  }

  function riteFx(action,center){
    const color=action==="bind"?0xbfa3ff:0x82ffc4;
    startGesture(action,.72);pulse(center,color,action==="channel"?2.8:1.65,.72);
    if(action!=="channel")ray(attackOrigin(),center,color,.65);
    combatParticles(center.clone().add(new THREE.Vector3(0,.28,0)),color,15,"vapor");
  }

  function cast(index){
    const skill=rules.forms[form]?.skills[index];
    if(!skill||!permission())return false;
    const [id,name,baseMana,recharge]=skill,mana=magicCost(baseMana);
    if((cooldowns.get(id)??0)>0&&!(id==="wing"&&wings))return false;
    if(player.mana<mana&&!(id==="wing"&&wings)){toast("Mana insuficiente para "+name+".");return false}
    const dir=aimDirection(),eye=attackOrigin(),feet=position(),color=activeColor();
    const flat=new THREE.Vector3(dir.x,0,dir.z).normalize();
    const near=(radius,filter)=>victimRange(eye,radius,filter);
    const cone=(radius,angle)=>near(radius,point=>point.clone().sub(eye).normalize().dot(dir)>angle);
    const fel="fel",frost="scourge";
    switch(id){
      case "wing":
        if(wings){wings=false;glide=true;renderHud();return true}
        wings=true;glide=false;player.vel.y=0;pulse(feet,color,2.8);break;
      case "glaive":
        strike(near(4.7),39,name,fel,{burn:2.5});
        pulse(feet.clone().add(new THREE.Vector3(0,.85,0)),color,4.7,.46,true,player.yaw);
        pulse(feet.clone().add(new THREE.Vector3(0,.55,0)),0xffbf54,4.5,.65,true,player.yaw+Math.PI);break;
      case "beam":{
        let end=eye.clone().addScaledVector(dir,16);
        for(let dist=.55;dist<16;dist+=.35){const point=eye.clone().addScaledVector(dir,dist);if(combatPointBlocked(point.x,point.y,point.z)){end=point;break}}
        const range=end.distanceTo(eye);
        strike(near(range,point=>{const offset=point.clone().sub(eye),along=offset.dot(dir);return along>0&&along<=range&&offset.addScaledVector(dir,-along).length()<1.28}),52,name,fel,{burn:4.2});
        ray(eye,end,color,.70);pulse(end,color,2.1,.55);break;
      }
      case "dash":{
        if(flat.lengthSq()<.1)return false;
        for(let i=0;i<9;i++){
          const next=position().addScaledVector(flat,.65);
          if(collides(next)||labSafe(next.x,next.y,next.z)||!loadedForRoutine(next))break;
          player.pos.copy(next);
        }
        if(player.pos.distanceToSquared(feet)<.1){toast("O caminho da investida está bloqueado.");return false}
        const moved=position().sub(feet),length=moved.length(),axis=moved.clone().normalize();
        strike(victimRange(eye,length+1.4,point=>{const delta=point.clone().sub(eye);const along=clamp(delta.dot(axis),0,length);return delta.addScaledVector(axis,-along).length()<1.65}),32,name,fel,{burn:3.1});
        ray(eye,attackOrigin(),color,.48);pulse(position(),color,2);break;
      }
      case "devour":{
        const gained=conclave.devour(3,7);
        if(!gained)return false;
        player.health=Math.min(100,player.health+Math.min(20,gained*.65));
        player.mana=Math.min(100,player.mana+Math.min(12,gained*.4));pulse(feet,color,3.4,.7);break;
      }
      case "path":pathTime=10;iceClock=0;pulse(feet,0xa9f8ff,3.3,.75);break;
      case "frost":
        strike(cone(10.5,.68),43,name,frost,{slow:5,stun:1.45});
        for(let i=-2;i<=2;i++){
          const spread=dir.clone().applyAxisAngle(new THREE.Vector3(0,1,0),i*.16);
          let end=eye.clone();
          for(let distance=.5;distance<=9;distance+=.55){const point=eye.clone().addScaledVector(spread,distance);if(!combatSegmentClear(eye,point))break;end=point}
          ray(eye,end,0xa2edff,.55);combatParticles(end,0xb4edff,8,"ice");
        }break;
      case "blight":{
        const aimed=state.target;
        const center=aimed&&eye.distanceTo(new THREE.Vector3(aimed.x+.5,aimed.y+1,aimed.z+.5))<13?
          new THREE.Vector3(aimed.x+.5,aimed.y+1,aimed.z+.5):feet.clone();
        if(labSafe(center.x,center.y,center.z))return false;
        blight={center,left:7,pulse:0};break;
      }
      case "blood":{
        const hits=strike(near(5.2),37,name,"blood",{slow:2.4});ward=6;
        player.health=Math.min(100,player.health+Math.min(30,hits*7));
        pulse(feet,0xe84a7c,5.2,.75);combatParticles(eye,0xcd3058,18,"void");break;
      }
      case "command":
        if(!conclave.commandDead(aimedEntity()))return false;
        pulse(feet,0x91ffc4,4.2,.74);combatParticles(eye,0xc09bee,20,"vapor");break;
    }
    player.mana-=mana;cooldowns.set(id,recharge);
    if(id!=="devour")startGesture(id,id==="beam"?.75:.55);
    sound("magic",.7);updateVitals();renderHud();return true;
  }

  function layIce(){
    const px=Math.floor(player.pos.x),pz=Math.floor(player.pos.z);
    for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
      const x=px+dx,z=pz+dz,top=waterSurfaceAt(x+.5,z+.5),y=Math.ceil(top)-1;
      if(!Number.isFinite(top)||Math.abs(player.pos.y-(y+1))>1.25||getBlock(x,y,z)!==BLOCK.WATER||
        getBlock(x,y+1,z)!==BLOCK.AIR||isLabProtectedBlock(x,y,z))continue;
      const key=key3(x,y,z),existing=ice.get(key);
      if(existing){existing.left=3.4;continue}
      const model=fxMesh(new THREE.BoxGeometry(.99,.21,.99),0x88dfff,new THREE.Vector3(x+.5,y+.885,z+.5));
      ice.set(key,{model,left:3.4});combatParticles(model.position,0xbbf9ff,4,"ice");
    }
    const under=ice.get(key3(px,Math.floor(player.pos.y+.8)-1,pz));
    if(!under||player.pos.y>=under.model.position.y+.115)return;
    const elevated=position();elevated.y=under.model.position.y+.122;
    if(!collides(elevated,1.72)){player.pos.copy(elevated);player.vel.y=0;player.fallStart=elevated.y}
  }

  function movement(dt){
    if(!canUse()&&(wings||pathTime>0)){glide=glide||wings;wings=false;pathTime=0}
    if(wings){
      player.mana=Math.max(0,player.mana-17*dt);
      if(player.mana<=0){wings=false;glide=true;toast("Asas recolhidas · mana esgotada.")}
    }
    if(glide&&(player.onGround||player.inWater))glide=false;
    if(pathTime>0&&(iceClock-=dt)<=0){iceClock=.12;layIce()}
  }

  function tick(dt){
    if(form&&(!equippedRelics(form)||player.health<=0))reset();
    for(const [id,left] of cooldowns)if(left<=dt)cooldowns.delete(id);else cooldowns.set(id,left-dt);
    pathTime=Math.max(0,pathTime-dt);ward=Math.max(0,ward-dt);
    for(const [key,tile] of ice){
      tile.left-=dt;if(tile.left<=0){disposeFx(tile.model);ice.delete(key)}
      else tile.model.material.opacity=Math.min(.83,.35+tile.left*.31);
    }
    if(blight){
      blight.left-=dt;
      if(blight.left<=0||labSafe())blight=null;
      else if((blight.pulse-=dt)<=0){
        blight.pulse=1;pulse(blight.center,0x95ad68,4.4,.9);combatParticles(blight.center,0x738e46,9,"vapor");
        const center=blight.center.clone().add(new THREE.Vector3(0,.7,0));
        strike(victimRange(center,4.4),9,"Solo Profano","scourge",{slow:2.1});
      }
    }
    renderHud();
  }

  function skin(){
    const root=new THREE.Group(),demon=new THREE.Group(),frost=new THREE.Group();
    const make=(group,geo,color,x,y,z)=>{
      const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.25,roughness:.6}));
      mesh.position.set(x,y,z);group.add(mesh);return mesh;
    };
    const wingRigs=[];
    for(const side of [-1,1]){
      const wing=new THREE.Group();wing.position.set(side*.19,1.52,.16);wing.scale.x=side;demon.add(wing);wingRigs.push(wing);
      const geometry=new THREE.BufferGeometry();
      geometry.setAttribute("position",new THREE.Float32BufferAttribute([0,0,0,.65,.48,.21,1.32,.63,.50,1.16,.12,.67,.87,.16,.54,.68,-.32,.64,.42,-.03,.38,.11,-.26,.18],3));
      geometry.setIndex([0,1,6,0,6,7,1,2,4,1,4,6,2,3,4,4,5,6]);geometry.computeVertexNormals();
      const membrane=make(wing,geometry,0x3d6a23,0,0,0);membrane.material.side=THREE.DoubleSide;
      make(wing,new THREE.BoxGeometry(.94,.052,.075),0x9be25a,.50,.32,.25).rotation.z=.57;
      make(demon,new THREE.ConeGeometry(.085,.34,5),0x9ce954,side*.16,2.05,-.01).rotation.z=-side*.4;
      make(frost,new THREE.BoxGeometry(.31,.23,.36),0x436480,side*.28,1.53,.015).rotation.z=side*.22;
      make(frost,new THREE.ConeGeometry(.10,.26,5),0xa2eaff,side*.32,1.73,.06).rotation.z=side*.42;
      make(frost,new THREE.ConeGeometry(.085,.33,5),0x8adaff,side*.11,2.06,-.065).rotation.z=side*.16;
    }
    make(frost,new THREE.BoxGeometry(.34,.055,.33),0x7296b3,0,1.94,0);
    root.add(demon,frost);playerBody.add(root);return {root,demon,frost,wingRigs};
  }

  function animate(dt,now){
    gesture=Math.max(0,gesture-dt);
    for(let i=effects.length-1;i>=0;i--){
      const fx=effects[i];fx.left-=dt;
      if(fx.left<=0){disposeFx(fx.model);effects.splice(i,1)}else fx.update(1-fx.left/fx.duration);
    }
    for(const model of relicModels.values()){model.rotation.y=now*.00065;playerModels.animateItem(model,now,.12)}
    if(form&&!visuals)visuals=skin();
    if(!visuals)return;
    visuals.root.visible=!!form;visuals.demon.visible=form==="demon";visuals.frost.visible=form==="frost";
    const motion=document.documentElement.classList.contains("reduced-motion")?.2:1;
    visuals.wingRigs.forEach((wing,i)=>{const side=i?1:-1;wing.rotation.y=side*(wings?.17+Math.sin(now*.012)*.60*motion:.8+Math.sin(now*.004)*.09*motion);wing.rotation.z=side*(wings?.16: -.32)});
  }

  function renderHud(){
    const hud=$("formSkills"),skills=rules.forms[form]?.skills;
    const key=skills?`${form}|${wings}|${skills.map(([id])=>Math.ceil(cooldowns.get(id)??0)).join(",")}`:"none";
    if(lastHud===key)return;
    lastHud=key;hud.hidden=!skills;$("formDescend").hidden=!wings;
    if(!skills)return;
    $("formActiveName").textContent=rules.forms[form].name+(wings?" · Voo ativo":"");
    [...$("formSkillButtons").children].forEach((button,i)=>{
      const [id,name,mana,,detail]=skills[i],left=Math.ceil(cooldowns.get(id)??0);
      button.textContent=`${i+1} · ${id==="wing"&&wings?"Recolher asas":name}${left?` · ${left}s`:""}`;
      button.title=`Shift+${i+1} · ${detail} ${mana?`${mana} de mana.`:""}`;button.disabled=left>0&&!(id==="wing"&&wings);
    });
  }

  function panel(row){
    const list=$("formChoices");list.replaceChildren();
    for(const [id,entry] of Object.entries(rules.forms)){
      const ready=unlocked(id),requirement=id==="demon"?`${claimed.size}/2 Glaives de Arminoth` :"Limiar Polar na Gruta do Silêncio";
      row(list,entry.name,ready?entry.skills.map(skill=>skill[1]).join(" · "):requirement,()=>setForm(id),form===id?"Reverter":"Transformar",!ready);
    }
    $("arminothTrack").hidden=!temple||claimed.size===2;
  }

  function wire(){
    $("arminothTrack").onclick=()=>{
      tracking=true;conclave.stopTracking();explorationWaypoints.select(null);conclave.closePanel();toast("Siga a bússola até o "+rules.templeName+".");
    };
    [...$("formSkillButtons").children].forEach((button,i)=>button.onclick=()=>cast(i));
  }

  return {prepare,load,save:()=>({claimed:[...claimed],temple:templeSite}),wire,panel,cast,reset,tick,animate,movement,syncTemple,absorb,riteFx,claimRelic,teleportDestination,
    interaction:()=>{const relic=nearbyRelic();return relic?{kind:"arminothRelic",label:"Retirar "+itemName(relic.id),value:relic}:null},
    column:(x,z)=>temple?.column(x,z),desertAt:(x,z)=>!!templeSite&&Math.hypot(x-templeSite.x,z-templeSite.z)<=30,
    landmark:()=>temple&&discoveredSites.has("arminoth:temple")?{...temple.mouth,name:rules.templeName}:null,
    guide:()=>tracking&&temple?{...temple.mouth,name:rules.templeName}:null,stopTracking:()=>{tracking=false},
    flying:()=>form==="demon"&&wings,glide:()=>glide,reduction,active:()=>form,
    iceAt:(x,y,z)=>ice.has(key3(Math.floor(x),Math.floor(y),Math.floor(z))),
    offhand:id=>form==="demon"&&rules.relics.includes(id)?rules.relics.find(relic=>relic!==id):null,
    pose:()=>gesture>0?{kind:gestureKind,weight:Math.sin(Math.PI*gesture/gestureDuration)}:null};
})();
