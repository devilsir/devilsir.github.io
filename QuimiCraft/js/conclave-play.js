"use strict";

const conclave=(()=>{
  const rules=QuimiCraftConclave,progress=rules.create(),corpses=new Map(),recovering=new Map();
  const transientSpell="conclave_raise",corpseLimit=32;
  let cave=null,relic=null,remainsRoot=null,corpseNumber=0,tracking=false,rite="absorb",surge=0,syncClock=0,travelCooldown=0;
  let selectedPortal="",recruitTarget=null,legacyPortals=[];

  function prepareCave(){
    cave=rules.createCave({B:BLOCK,origin:VILLAGE,terrain:terrainHeight,seed:WORLD_SEED,water:WATER_LEVEL,
      blocked:(x,z)=>labBoundsContains(x,z,20)||inVillage(x,z,22)||!!remoteSiteAt(x,z)||
        !!factionWorld.at(x,z,15)||!!elementalWorld.at(x,z,15)||!!expeditions.column(x,z)});
  }

  const wearable=()=>equippedItemIds().some(id=>id.startsWith("necromancer_")&&!scienceSystem?.equipmentCondition(id)?.broken);
  const bladeReady=()=>progress.bladeFound&&selectedItem()===rules.sword&&!scienceSystem?.equipmentCondition(rules.sword)?.broken;
  const recruitReputation=order=>isFactionHostileToPlayer(order)?35:10;
  const actorName=member=>member.name+(member.kind==="recruit"?" · "+progress.clan:" · Conclave Morto");
  const notices=(text,category="discovery")=>{toast(text);chatMessage("CONCLAVE MORTO",text,{category})};
  const validType=(type,kind)=>kind==="recruit"?!!factions.creatures[type]:
    !!(factions.creatures[type]||regionalFauna[type]||FAUNA_VARIANTS[type])||
    QuimiCraftAI.types.includes(type);

  function load(data){
    legacyPortals=data?.portalVersion!==2&&Array.isArray(data?.portals)?data.portals:[];
    progress.load({...data,portals:legacyPortals.length?[]:data?.portals},validType);
    rite="absorb";surge=0;tracking=false;recovering.clear();
  }

  function syncRelic(){
    if(!cave)return;
    if(progress.bladeFound){if(relic){scene.remove(relic);relic=null}return}
    const distance=Math.hypot(player.pos.x-cave.altar.x,player.pos.z-cave.altar.z);
    if(relic&&distance>=48){scene.remove(relic);relic=null}
    if(!relic&&distance<42){
      relic=playerModels.item(rules.sword,"drop");
      const angle=Math.atan2(cave.mouth.x-cave.altar.x,cave.mouth.z-cave.altar.z);
      relic.position.set(cave.altar.x+.5,cave.altar.y+1.84,cave.altar.z+.5);
      relic.rotation.set(0,angle,Math.PI);relic.scale.setScalar(.93);scene.add(relic);
    }
    if(Math.hypot(player.pos.x-cave.mouth.x,player.pos.z-cave.mouth.z)<14&&!discoveredSites.has("conclave:cave")){
      discoveredSites.add("conclave:cave");
      notices(rules.caveName+" · os guardiões do Flagelo vigiam uma espada enterrada no gelo.");
      saveWorldState();
    }
    if(!settings.mobs||distance>34)return;
    for(const guard of cave.guards){
      if(defeatedSiteActors.has(guard.id)||entities.some(e=>e.siteActor===guard.id)||!loadedForRoutine(guard))continue;
      const body={type:guard.type,dimensions:factions.creatures[guard.type]};
      const spot=nearbyMobStandingSpot(body,guard.x+.5,guard.y,guard.z+.5);
      if(!spot)continue;
      const actor=createEntity(guard.type,spot.x,spot.z,false,{y:spot.y},false,false);
      actor.siteActor=guard.id;
    }
  }

  function claimBlade(){
    if(progress.bladeFound||!atRelic())return;
    if(settings.mobs&&!cave.guards.every(guard=>defeatedSiteActors.has(guard.id)))return toast("Derrote os dois guardiões da gruta.");
    const result=transactInventory([],[[rules.sword,1]]);
    if(!result.ok)return toast(result.message);
    progress.claimBlade();tracking=false;rite="raise";syncRelic();saveWorldState();
    notices("Limiar Polar desperta. Varkel, o Rei Lich, reivindica a espada. Abra o Conclave Morto para desafiá-lo.");
  }

  function atRelic(){
    if(!cave||progress.bladeFound)return false;
    const {x,y,z}=cave.altar,point=new THREE.Vector3(x+.5,y+.25,z+.5);
    return point.distanceTo(attackOrigin())<=3.2&&combatSegmentClear(attackOrigin(),point);
  }

  function teleportDestination(place){
    if(!cave)return null;
    const entrance=place==="conclave",point=entrance?cave.mouth:cave.approach;
    return {x:point.x+.5,y:point.y,z:point.z+.5,label:entrance?rules.caveName:itemName(rules.sword),look:cave.altar,pitch:entrance?-.12:.41};
  }

  function spawnCompanion(member,spot=summonPlacement(member.type)){
    if(!spot)return null;
    const actor=createEntity(member.type,spot.x,spot.z,false,{y:spot.y},false,false);
    actor.companionId=member.id;
    applyPlayerSummonProps(actor,{id:member.kind,hp:actor.maxHp,color:member.kind==="recruit"?"#f1ca81":"#83e9cf"});
    actor.name=actorName(member);actor.spawnKind=null;
    return actor;
  }

  function tick(dt){
    surge=Math.max(0,surge-dt);travelCooldown=Math.max(0,travelCooldown-dt);
    if((syncClock-=dt)>0)return;
    syncClock=.6;
    syncRelic();
    transformations.syncTemple();
    const now=performance.now();
    for(const corpse of corpses.values())if(corpse.until<=now)removeCorpse(corpse);
    if(labSafe())return;
    for(const member of progress.companions.values()){
      if((recovering.get(member.id)??0)>now||entities.some(e=>!e.dead&&e.companionId===member.id))continue;
      if(spawnCompanion(member))recovering.delete(member.id);
    }
  }

  function removeCorpse(corpse){
    corpses.delete(corpse.id);remainsRoot.remove(corpse.model);
    corpse.model.traverse(node=>{if(node.isMesh){node.geometry.dispose();node.material.dispose()}});
  }

  function recordDeath(e,attacker){
    if(e.companionId)recovering.set(e.companionId,performance.now()+30000);
    if(e.type==="lich_king"&&e.factionSquad?.eventId===factionWar.activeEvent?.id&&factionWar.activeEvent?.conclave&&
      (attacker===playerActor||attacker?.playerSummon||QuimiCraftAI.range(e,playerActor)<28)){
      progress.defeatLich();progress.absorb(35);saveWorldState();
      notices("Varkel caiu. O Conclave Morto conserva Limiar Polar e recolhe 35 de energia.");
    }
    if(attacker!==playerActor&&!attacker?.playerSummon||e.playerSummon||e.persistent||e.plant||e.young||e.bonded)return;
    if(!remainsRoot){remainsRoot=new THREE.Group();scene.add(remainsRoot)}
    if(corpses.size>=corpseLimit)removeCorpse(corpses.values().next().value);
    const model=new THREE.Group(),size=clamp(entityHeight(e)*.37,.35,1.1);
    const body=new THREE.Mesh(new THREE.BoxGeometry(size*1.5,.16,size*.66),new THREE.MeshLambertMaterial({color:0x3d535b}));
    const head=new THREE.Mesh(new THREE.BoxGeometry(size*.53,.25,size*.53),new THREE.MeshLambertMaterial({color:0x768f92}));
    const soul=new THREE.Mesh(new THREE.OctahedronGeometry(.14),new THREE.MeshBasicMaterial({color:0x9fffd9}));
    body.position.y=.12;head.position.set(size*.88,.15,0);soul.position.y=.60;
    model.add(body,head,soul);model.position.set(e.x,e.y,e.z);model.rotation.y=e.angle;
    remainsRoot.add(model);
    const id=++corpseNumber;
    corpses.set(id,{id,type:e.type,name:e.name,x:e.x,y:e.y,z:e.z,model,until:performance.now()+180000,
      energy:clamp(Math.round((e.maxHp??e.profile.hp??48)/8),6,25),raiseable:!!e.profile.strike&&!e.aquatic&&!e.spectral&&!e.flying&&!factionLeader(e)&&!e.ancient&&
        !DRAGONS[e.type]&&!folklore.creatures[e.type]&&validType(e.type,"thrall")});
  }

  function nearbyCorpses(radius){
    if(labSafe())return [];
    const eye=attackOrigin();
    return [...corpses.values()].map(corpse=>({corpse,distance:eye.distanceTo(corpse.model.position)}))
      .filter(hit=>hit.distance<radius).sort((a,b)=>a.distance-b.distance).map(hit=>hit.corpse)
      .filter(corpse=>combatSegmentClear(eye,new THREE.Vector3(corpse.x,corpse.y+.45,corpse.z)));
  }
  const nearbyCorpse=()=>nearbyCorpses(4.2)[0]??null;

  function absorbCorpse(corpse){
    const gained=progress.absorb(corpse.energy);
    if(!gained)return 0;
    transformations.absorb(new THREE.Vector3(corpse.x,corpse.y+.55,corpse.z));removeCorpse(corpse);
    return gained;
  }

  function devour(limit,radius){
    const amount=nearbyCorpses(radius).slice(0,limit).reduce((total,corpse)=>total+absorbCorpse(corpse),0);
    if(!amount){toast(progress.essence>=rules.limits.essence?"Sua reserva de energia está cheia.":"Nenhum cadáver ao alcance.");return 0}
    toast(`+${amount} de energia absorvida.`);saveWorldState();return amount;
  }

  function commandDead(target){
    const undead=entities.filter(e=>!e.dead&&e.playerSummon&&QuimiCraftAI.range(e,playerActor)<38&&
      (e.summonSpellId===transientSpell||e.summonSpellId==="conclave_command"||progress.companions.get(e.companionId)?.kind==="thrall"));
    if(!undead.length){
      const type="scourge_skeleton",first=summonPlacement(type);
      if(!first){toast("Abra espaço para convocar os esqueletos.");return false}
      const other=findSafeMobSpot(type,first.x+1.6,first.z,first.y,true,1);
      for(const spot of [first,other].filter(spot=>spot&&!labSafe(spot.x,spot.y,spot.z))){
        const actor=createEntity(type,spot.x,spot.z,false,{y:spot.y},false,false);
        applyPlayerSummonProps(actor,{id:"conclave_command",hp:62,color:"#a2f7d7"});
        actor.summonRemaining=38;undead.push(actor);
      }
    }
    const hostile=target&&!target.dead&&!target.bonded&&(target.hostile||target===state.combatTarget)&&
      (!target.faction||isFactionHostileToPlayer(target.faction.order)||target.provokedByPlayer);
    for(const actor of undead){
      QuimiCraftAI.disengage(actor);
      if(hostile&&summonCanFight(actor,target))QuimiCraftAI.engage(actor,target);
    }
    toast(hostile?`Os mortos avançam contra ${target.name}.`:`${undead.length} mortos reunidos ao seu lado.`);
    return undead.length>0;
  }

  function cast(action,corpse=nearbyCorpse()){
    if(labSafe()||riding||vehicles.current()||player.petrified>0||gasBlackout>0||sleeping)return toast("Faça o rito em terra firme, fora do laboratório.");
    if(action==="channel"){
      if(surge>0)return toast("A energia absorvida ainda está ativa.");
      if(!progress.spend(rules.rites.channel.essence))return toast("Você precisa de 18 de energia.");
      surge=25;player.health=Math.min(100,player.health+14);player.mana=Math.min(100,player.mana+20);
      transformations.riteFx("channel",player.pos.clone());
      toast("Energia canalizada · +15% de dano por 25 segundos");
    }else{
      if(!corpse||!corpses.has(corpse.id)||nearbyCorpse()!==corpse)return toast("Aproxime-se dos restos de uma criatura abatida.");
      if(action==="absorb"){
        const gained=absorbCorpse(corpse);
        if(!gained)return toast("Sua reserva de energia está cheia.");
        toast(`+${gained} de energia · ${corpse.name}`);
      }else{
        const spell=rules.rites[action],bind=action==="bind";
        if(!spell||!bladeReady())return toast("Segure Limiar Polar para usar este rito.");
        if(!corpse.raiseable)return toast("Estes restos só podem ser absorvidos.");
        if(bind&&!wearable())return toast("Equipe uma peça do Traje do Conclave.");
        if(bind&&progress.count("thrall")>=rules.limits.thralls)return toast("Libere um servo no painel do Conclave.");
        if(!bind&&entities.some(actor=>!actor.dead&&actor.summonSpellId===transientSpell))return toast("Já há um servo ressuscitado ao seu lado.");
        const mana=magicCost(spell.mana);
        if(progress.essence<spell.essence||player.mana<mana)return toast(`O rito exige ${spell.essence} de energia e ${mana} de mana.`);
        const spot=findSafeMobSpot(corpse.type,corpse.x,corpse.z,corpse.y,true,2)||summonPlacement(corpse.type);
        if(!spot||labSafe(spot.x,spot.y,spot.z))return toast("Abra espaço para a criatura se erguer.");
        if(bind){
          const member=progress.bind(corpse.type,corpse.name);
          if(!member)return;
          spawnCompanion(member,spot);
        }else{
          const actor=createEntity(corpse.type,spot.x,spot.z,false,{y:spot.y},false,false);
          applyPlayerSummonProps(actor,{id:transientSpell,hp:actor.maxHp,color:"#83e9cf"});
          actor.summonRemaining=100;actor.name=corpse.name+" · Ressuscitado";
        }
        progress.spend(spell.essence);player.mana-=mana;
        transformations.riteFx(action,new THREE.Vector3(corpse.x,corpse.y+.55,corpse.z));removeCorpse(corpse);
        toast(bind?corpse.name+" foi ligado ao Conclave.":corpse.name+" se ergueu por 100 segundos.");
      }
      combatParticles(new THREE.Vector3(corpse.x,corpse.y+.65,corpse.z),0x96ffe0,18,"vapor");
    }
    sound("magic",.55);updateVitals();saveWorldState();
    if(state.conclave)renderPanel();
  }

  function recruitCandidate(){
    const candidate=nearbyActor(playerActor,entities,4.5,e=>e.siteActor&&e.factionSite&&!e.dead&&!e.playerSummon&&
      !e.factionRetreat&&e.faction?.soldier&&!e.faction.anchored&&!factionLeader(e)&&!e.flying&&!e.provokedByPlayer&&
      !!e.profile.strike&&!!factions.creatures[e.type]&&!progress.companions.has(e.siteActor))?.actor;
    return candidate&&visibleActor(playerActor,candidate)?candidate:null;
  }

  function recruit(){
    const candidate=recruitTarget;
    if(!progress.clan||!candidate||!entities.includes(candidate)||candidate.dead||candidate.playerSummon||
      QuimiCraftAI.range(candidate,playerActor)>4.5||!visibleActor(playerActor,candidate))return toast("Aproxime-se novamente do recruta.");
    const {order}=candidate.faction,required=recruitReputation(order);
    if((playerFaction.rep[order]??0)<required)return toast(`São necessários ${required} pontos de reputação nesta facção.`);
    if(progress.count("recruit")>=rules.limits.recruits)return toast("O clã está com todas as vagas preenchidas.");
    const cost=isCreative()?[]:[["gold_nugget",3]];
    const result=transactInventory(cost,[]);
    if(!result.ok)return toast("O recruta pede 3 pepitas de ouro pelo contrato.");
    const member=progress.addCompanion({id:candidate.siteActor,type:candidate.type,name:candidate.name,kind:"recruit",order});
    QuimiCraftAI.disengage(candidate);
    candidate.siteActor=null;candidate.factionSite=null;candidate.routine=null;candidate.factionSquad=null;candidate.provokedByPlayer=false;
    candidate.companionId=member.id;
    applyPlayerSummonProps(candidate,{id:"recruit",hp:candidate.maxHp,color:"#f1ca81"});
    candidate.name=actorName(member);recruitTarget=null;saveWorldState();
    toast(`${member.name} entrou em ${progress.clan}.`);renderPanel();
  }

  function release(member){
    progress.companions.delete(member.id);recovering.delete(member.id);
    const actor=entities.find(e=>!e.dead&&e.companionId===member.id);
    if(actor)removeEntity(actor);
    saveWorldState();renderPanel();
  }

  function portalChanged(x,y,z,id){
    const key=rules.portalId({x,y,z});
    if(id===BLOCK.TELEPORT){
      progress.addPortal({x,y,z,name:`Teleporte · ${x}, ${y}, ${z}`});
    }else{
      progress.portals.delete(key);
      if(selectedPortal===key)selectedPortal="";
    }
  }

  function restorePortals(){
    const dirty=new Map();
    for(const portal of legacyPortals){
      if(!portal||![portal.x,portal.y,portal.z].every(Number.isSafeInteger)||portal.y<2||portal.y>90||
        Math.abs(portal.x)>=8e6||Math.abs(portal.z)>=8e6)continue;
      const {x,y,z}=portal;
      const old=[[x,y-1,z,BLOCK.ALCHEMY_BRICK],[x-1,y,z,BLOCK.MARBLE],[x+1,y,z,BLOCK.MARBLE],
        [x-1,y+1,z,BLOCK.CRYSTAL],[x+1,y+1,z,BLOCK.CRYSTAL],[x,y+2,z,BLOCK.SPECTRAL]];
      if(!old.every(([bx,by,bz,id])=>mods.get(key3(bx,by,bz))===id))continue;
      editVoxel(x,y-1,z,BLOCK.TELEPORT,dirty);
      for(const [bx,by,bz] of old.slice(1))editVoxel(bx,by,bz,BLOCK.AIR,dirty);
      const entry=progress.portals.get(key3(x,y-1,z));
      if(entry&&typeof portal.name==="string")entry.name=portal.name.trim().slice(0,40)||entry.name;
    }
    legacyPortals=[];
    for(const [key,block] of mods){
      if(block!==BLOCK.TELEPORT)continue;
      const [x,y,z]=key.split("|").map(Number);
      portalChanged(x,y,z,block);
    }
    for(const [key,p] of progress.portals)if(mods.get(key3(p.x,p.y,p.z))!==BLOCK.TELEPORT)progress.portals.delete(key);
    commitVoxelEdits(dirty);
  }

  function portalPosition(portal){
    const {x,y,z}=portal;
    if(getBlock(x,y,z)!==BLOCK.TELEPORT)return null;
    const arrival=new THREE.Vector3(x+.5,y+1.04,z+.5);
    if(collides(arrival,1.72)||[y+1,y+2].some(level=>{
      const block=getBlock(x,level,z);return isLiquid(block)||block===BLOCK.FIRE;
    }))return null;
    return arrival;
  }

  function sourcePortal(){
    let source=null,distance=5.5;
    for(const portal of progress.portals.values()){
      const gap=Math.hypot(player.pos.x-portal.x-.5,player.pos.z-portal.z-.5);
      if(gap>=distance||Math.abs(player.pos.y-portal.y-1)>2.6||getBlock(portal.x,portal.y,portal.z)!==BLOCK.TELEPORT)continue;
      source=portal;distance=gap;
    }
    return source;
  }

  function travel(){
    const target=progress.portals.get(selectedPortal),source=sourcePortal();
    if(!source||!target||source===target)return "Aproxime-se de um teleporte ativo e selecione outro destino.";
    if(travelCooldown>0||player.petrified>0||gasBlackout>0||riding||vehicles.current())return "Aguarde em terra firme antes de viajar.";
    const arrival=portalPosition(target);
    if(!arrival)return "O destino está quebrado ou com a área de chegada obstruída.";
    travelCooldown=2;movePlayerToTeleport(arrival);explorationSurvey.reveal(arrival.x,arrival.z);
    closeExplorationMap();sound("magic",.75);toast(`Chegada · ${target.name}`);saveWorldState();
    return "";
  }

  function renderTravel(message=""){
    const select=$("portalSelect"),source=sourcePortal(),target=progress.portals.get(selectedPortal);
    select.replaceChildren(new Option("Selecione o destino",""),...[...progress.portals.values()].map(portal=>
      new Option(portal.name+(portal===source?" · origem":""),portal.id)));
    select.value=target?.id??"";select.disabled=!progress.portals.size;
    $("portalTravel").disabled=!source||!target||source===target;
    $("portalCenter").disabled=!target;
    $("portalStatus").textContent=message||(source?`Origem ativa · ${source.name}`:"Aproxime-se de um bloco de teleporte para viajar.");
  }

  function selectPortal(id){selectedPortal=id;renderTravel()}

  function row(root,name,detail,action,label,disabled=false){
    const line=document.createElement("div"),heading=document.createElement("strong"),info=document.createElement("small");
    line.className="conclave-row";heading.textContent=name;info.textContent=detail;
    const body=document.createElement("div");body.append(heading,info);line.append(body);
    if(action){const button=document.createElement("button");button.type="button";button.className="secondary";
      button.textContent=label;button.disabled=disabled;button.onclick=action;line.append(button)}
    root.append(line);return line;
  }

  function renderPanel(){
    $("clanFounder").hidden=!!progress.clan;
    $("clanNameDisplay").textContent=progress.clan?`${progress.clan} · ${progress.count("recruit")}/${rules.limits.recruits} recrutas`:"Fundar um clã";
    $("clanRecruitList").replaceChildren();$("conclaveServants").replaceChildren();
    for(const member of progress.companions.values()){
      const isRecruit=member.kind==="recruit",origin=factions.orders[member.order]?.name??"Conclave Morto";
      row($(isRecruit?"clanRecruitList":"conclaveServants"),member.name,origin,()=>release(member),isRecruit?"Dispensar":"Libertar");
    }
    $("clanCandidate").replaceChildren();
    if(recruitTarget){
      const order=recruitTarget.faction.order,need=recruitReputation(order);
      row($("clanCandidate"),recruitTarget.name,`${factions.orders[order].name} · reputação ${playerFaction.rep[order]??0}/${need} · 3 pepitas de ouro`,
        recruit,"Recrutar",!progress.clan||(playerFaction.rep[order]??0)<need||progress.count("recruit")>=rules.limits.recruits);
    }else $("clanCandidate").textContent="Aproxime-se de um soldado numa sede de facção para oferecer um contrato.";
    transformations.panel(row);
    $("conclaveEnergy").textContent=`Energia ${progress.essence}/${rules.limits.essence} · ${progress.count("thrall")}/${rules.limits.thralls} servos permanentes`;
    $("conclaveStory").textContent=progress.lichDefeated?"Varkel foi derrotado. A espada pertence ao Conclave Morto.":progress.bladeFound?
      "Varkel exige a devolução de Limiar Polar. Desafie o Rei Lich em terra firme, fora da Vila e do Laboratório.":
      "Gael ouviu rumores de uma espada no gelo. Procure a Gruta do Silêncio e derrote os guardiões do Flagelo.";
    $("conclaveTrack").hidden=progress.bladeFound||!cave;
    $("conclaveChallenge").hidden=!progress.bladeFound||progress.lichDefeated;
    $("conclaveRites").replaceChildren();
    const available={absorb:{name:"Absorver energia",detail:"Recolha a energia de um cadáver próximo com Interagir (E)."},
      raise:{name:rules.rites.raise.name,detail:"12 de energia · 24 de mana · 100 segundos"},
      bind:{name:rules.rites.bind.name,detail:"24 de energia · 35 de mana · exige uma peça do Conclave"}};
    for(const [id,entry] of Object.entries(available)){
      const line=row($("conclaveRites"),entry.name,entry.detail,()=>{rite=id;renderPanel()},"Selecionar",id!=="absorb"&&!progress.bladeFound);
      line.lastElementChild.setAttribute("aria-pressed",String(rite===id));
    }
    row($("conclaveRites"),rules.rites.channel.name,"18 de energia · recupera PV e mana · +15% de dano por 25 segundos",()=>cast("channel"),"Canalizar",progress.essence<18||surge>0);
  }

  function openPanel(candidate=null){
    if(!state.started||state.paused||uiBlocking()||sleeping)return;
    recruitTarget=candidate??recruitCandidate();state.conclave=true;state.playing=false;clearInput();document.exitPointerLock?.();
    $("conclaveModal").classList.add("open");$("conclaveModal").setAttribute("aria-hidden","false");
    $("conclaveFeedback").textContent="";renderPanel();$("conclaveClose").focus();
  }
  function closePanel(resume=true){
    if(!state.conclave)return;
    state.conclave=false;recruitTarget=null;$("conclaveModal").classList.remove("open");$("conclaveModal").setAttribute("aria-hidden","true");
    if(resume)requestPointer();
  }
  function interaction(){
    if(atRelic())return {kind:"conclaveBlade",label:"Retirar Limiar Polar"};
    const corpse=corpses.size?nearbyCorpse():null;
    if(corpse)return {kind:"conclaveCorpse",value:corpse,label:`${rite==="absorb"?"Absorver energia":rules.rites[rite].name} · ${corpse.name}`};
    const candidate=progress.clan?recruitCandidate():null;
    if(candidate&&(playerFaction.rep[candidate.faction.order]??0)>=recruitReputation(candidate.faction.order))
      return {kind:"conclaveRecruit",value:candidate,label:"Oferecer contrato · "+candidate.name};
    return null;
  }

  function wire(){
    $("conclaveHudBtn").onclick=()=>openPanel();$("conclaveClose").onclick=()=>closePanel();
    $("conclaveModal").addEventListener("keydown",event=>{
      if(event.key!=="Tab")return;
      const focusable=[...$("conclaveModal").querySelectorAll("button,input")].filter(el=>!el.disabled&&!el.closest("[hidden]"));
      const first=focusable[0],last=focusable.at(-1);
      if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
      if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
    });
    $("clanFounder").onsubmit=event=>{
      event.preventDefault();const name=$("clanName").value.trim();
      if(!name||progress.clan)return;
      const cost=isCreative()?[]:[["gold_nugget",4],[BLOCK.PLANK,6]];
      const result=transactInventory(cost,[]);
      if(!result.ok){$("conclaveFeedback").textContent="A fundação exige 4 pepitas de ouro e 6 tábuas.";return}
      if(progress.found(name)){saveWorldState();renderPanel();$("conclaveFeedback").textContent=`${progress.clan} foi fundado.`}
    };
    $("conclaveTrack").onclick=()=>{tracking=true;transformations.stopTracking();explorationWaypoints.select(null);closePanel();toast("Siga a bússola até a "+rules.caveName+".")};
    $("conclaveChallenge").onclick=()=>{
      let result;
      if(playerFaction.ally==="scourge")result={msg:"Rompa a aliança com o Flagelo para desafiar Varkel."};
      else if(factionWar.activeEvent||factionWar.activeInvasion)result={msg:"Conclua o evento de facção atual."};
      else result=startFactionOwnEvent("scourge",true);
      if(result.ok)closePanel();else $("conclaveFeedback").textContent=result.msg;
    };
    $("portalSelect").onchange=event=>{selectPortal(event.target.value);explorationMapView.refresh()};
    $("portalTravel").onclick=()=>{if(state.map){const message=travel();if(message)renderTravel(message)}};
    $("portalCenter").onclick=()=>{
      const portal=progress.portals.get(selectedPortal);if(portal)explorationMapView.centerPoint(portal.x+.5,portal.z+.5);
    };

  }

  return {prepareCave,load,save:()=>({...progress.save(),portalVersion:2}),wire,tick,recordDeath,interaction,claimBlade,openPanel,closePanel,
    devour,commandDead,portalChanged,restorePortals,teleportDestination,bladeDiscovered:()=>progress.bladeFound,stopTracking:()=>{tracking=false},
    usesRite:()=>rite,cast,damage:()=>surge>0?1.15:1,
    recruited:id=>progress.companions.has(id),column:(x,z)=>cave?.column(x,z),
    landmark:()=>cave&&discoveredSites.has("conclave:cave")?{...cave.mouth,name:rules.caveName}:null,
    guide:()=>tracking&&cave?{...cave.mouth,name:rules.caveName}:null,
    mapPortals:()=>[...progress.portals.values()].map(p=>({...p,x:p.x+.5,z:p.z+.5,selected:p.id===selectedPortal})),selectPortal,renderTravel};
})();
