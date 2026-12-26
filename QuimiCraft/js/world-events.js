"use strict";

// Eventos naturais do mundo: migração, caçada, meteorito, noite inquieta, fera alfa e enxame luminoso.
// Só cuida de quando, onde e como termina; criaturas, efeitos e recompensas vêm do jogo.
globalThis.QuimiCraftWorldEvents=(()=>{
  const TAU=Math.PI*2;
  const range=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  const pick=(list,random)=>list[Math.floor(random()*list.length)];
  const isNight=day=>day>.53&&day<.96;
  const isDay=day=>day>.02&&day<.44;

  const packs={wolf:3,lion:3,tiger:1,jaguar:1,lynx:1,maned_wolf:1};
  const catalog=Object.freeze({
    migracao:{name:"Migração",color:"#a9e6a0",when:"dia",weight:3,
      hint:"Chegue a menos de 10 m da manada, agachado ou andando, e observe por 6 segundos."},
    cacada:{name:"Caçada",color:"#ffb36b",when:"qualquer hora",weight:2.4,
      hint:"Afaste os predadores para salvar a manada, ou apenas assista."},
    meteorito:{name:"Queda de meteorito",color:"#ffd84f",when:"noite de céu aberto",weight:2.2,
      hint:"Siga o feixe de luz e recolha as amostras antes que esfriem."},
    noite:{name:"Noite inquieta",color:"#c79bff",when:"noite",weight:1.5,
      hint:"Resista às criaturas até o tempo acabar ou derrote todas."},
    alfa:{name:"Fera alfa",color:"#ff8a6b",when:"qualquer hora",weight:1.7,
      hint:"O líder é maior, mais forte e vale uma recompensa melhor."},
    enxame:{name:"Enxame luminoso",color:"#7ff0cf",when:"noite",weight:1.8,
      hint:"Aproxime-se sem correr para registrar as mariposas."}
  });

  function create(api){
    const {player,random=Math.random}=api;
    let active=null,clock=api.firstDelay??250,refresh=0,counter=0;
    const recent=[];

    const alive=side=>active?active.members.filter(e=>!e.dead&&api.exists(e)&&(!side||e.worldEvent?.side===side)):[];
    const direction=angle=>({x:Math.sin(angle),z:Math.cos(angle)});
    const offset=(center,angle,length,side=0)=>{
      const d=direction(angle);
      return {x:center.x+d.x*length+d.z*side,z:center.z+d.z*length-d.x*side};
    };

    function add(type,x,z,side,extra={}){
      const e=api.spawn(type,x,z,extra);
      if(!e)return null;
      e.worldEvent={id:active.id,side,slot:active.members.length};
      active.members.push(e);
      // Quem chega junto é do mesmo grupo: não disputa território entre si e reage em conjunto.
      if(side!=="noturno"&&side!=="guarda"){
        const group=(active.groups??={})[side]??={label:active.name,home:{x:e.x,y:e.y,z:e.z},members:[]};
        group.members.push(e);
        e.naturalGroup=group;
      }
      return e;
    }
    // Procura um ponto seco e livre à volta do jogador, testando vários rumos.
    function clearing(near,far){
      const start=random()*TAU;
      for(let i=0;i<20;i++){
        const angle=start+i*TAU/20,length=near+(far-near)*((i*7)%5)/4,at=offset(player.pos,angle,length);
        const spot=api.ground(at.x,at.z);
        if(spot)return {...spot,angle};
      }
      return null;
    }

    const starters={
      migracao(){
        const type=api.herd();
        if(!type)return "Não há manadas nesta região.";
        const start=clearing(30,42);
        if(!start)return "Falta terreno aberto para a manada passar.";
        // A rota passa ao lado do jogador, não por cima dele.
        const course=Math.atan2(player.pos.x-start.x,player.pos.z-start.z),side=random()<.5?-1:1;
        const middle=offset(player.pos,course+Math.PI/2*side,11),end=offset(middle,course,46);
        Object.assign(active,{type,x:start.x,z:start.z,route:[middle,end],step:0,course,limit:150,watch:0,goal:6});
        for(let i=0;i<8;i++){
          const at=offset(start,course,-(i>>1)*2.7,(i%2?1:-1)*(1.4+random()*1.1));
          add(type,at.x,at.z,"manada",{young:i>5});
        }
        if(alive().length<4)return "A manada não encontrou passagem.";
        active.title="Migração de "+api.nameOf(type);
        active.text="Uma manada está atravessando a região. Animais em grupo seguem o líder e se assustam juntos.";
      },
      cacada(){
        const pair=api.hunt();
        if(!pair)return "Não há caçadores nesta região.";
        const center=clearing(22,30);
        if(!center)return "Falta terreno aberto para a caçada.";
        const angle=random()*TAU,away=offset(center,angle,17);
        Object.assign(active,{x:center.x,z:center.z,limit:120,lost:0});
        for(let i=0;i<5;i++){const at=offset(center,i*TAU/5,2.2+random()*1.6);add(pair.prey,at.x,at.z,"presa")}
        for(let i=0;i<(packs[pair.hunter]??2);i++){
          const at=offset(away,angle+Math.PI/2,(i-1)*2.6),e=add(pair.hunter,at.x,at.z,"caçador");
          if(e){e.feedRest=0;const target=alive("presa")[i%Math.max(1,alive("presa").length)];if(target)api.engage(e,target)}
        }
        if(alive("presa").length<2||!alive("caçador").length)return "A caçada não encontrou espaço.";
        active.preyCount=alive("presa").length;
        active.title=api.nameOf(pair.hunter)+" à caça";
        active.text=api.nameOf(pair.hunter)+" cercando "+api.nameOf(pair.prey)+". Predadores controlam as populações de herbívoros.";
      },
      meteorito(){
        const spot=clearing(26,40);
        if(!spot)return "O meteorito caiu longe demais.";
        Object.assign(active,{x:spot.x,z:spot.z,limit:200,landed:false,spot});
        const {id}=active;
        active.fx=api.meteor(spot,()=>{
          if(active?.id!==id)return;
          active.landed=true;
          const guard=api.guardian();
          if(guard)for(let i=0;i<2;i++){const at=offset(spot,random()*TAU,5);const e=add(guard,at.x,at.z,"guarda");if(e)e.ai.home={...spot}}
        });
        active.title="Queda de meteorito";
        active.text="Um meteorito metálico caiu por perto. Eles são feitos sobretudo de liga de ferro com níquel.";
      },
      noite(){
        const types=api.nightTypes();
        if(!types.length)return "Nenhuma criatura noturna vive aqui.";
        Object.assign(active,{x:player.pos.x,z:player.pos.z,limit:135,warning:11,wave:0,waves:3,nextWave:0,defeated:0,types});
        active.title="Noite inquieta";
        active.text="Os animais silenciaram de repente. Algo se aproxima: procure luz ou prepare-se.";
      },
      alfa(){
        const type=api.alpha();
        if(!type)return "Nenhuma fera alfa vive nesta região.";
        const spot=clearing(26,36);
        if(!spot)return "Falta terreno aberto para a fera.";
        Object.assign(active,{x:spot.x,z:spot.z,limit:240});
        const leader=add(type,spot.x,spot.z,"alfa");
        if(!leader)return "A fera não encontrou espaço.";
        api.empower(leader);
        for(let i=0;i<Math.min(2,(packs[type]??2)-1);i++){const at=offset(spot,random()*TAU,3.4);add(type,at.x,at.z,"matilha")}
        active.title=leader.name;
        active.text=leader.name+" domina este território. Aproxime-se com cuidado.";
      },
      enxame(){
        const spot=clearing(12,20);
        if(!spot)return "Falta espaço para o enxame.";
        Object.assign(active,{x:spot.x,z:spot.z,limit:120,watch:0,goal:5});
        for(let i=0;i<7;i++){
          const at=offset(spot,i*TAU/7,1.6+random()*1.8),e=add("lumen_moth",at.x,at.z,"enxame");
          if(e)e.profile={...e.profile,temperament:"calm",sense:4};
        }
        if(alive().length<3)return "O enxame se dispersou.";
        active.title="Enxame luminoso";
        active.text="Mariposas-lúmen se reuniram. Na bioluminescência, uma reação química libera energia em forma de luz.";
      }
    };

    function start(id){
      if(active)return {ok:false,msg:"Já há um evento em andamento: "+active.title+"."};
      if(!catalog[id])return {ok:false,msg:"Evento desconhecido. Use: "+Object.keys(catalog).join(", ")+"."};
      const {color,name,hint}=catalog[id];
      active={id:"natural:"+(++counter),kind:id,name,color,hint,members:[],elapsed:0,limit:150,x:player.pos.x,z:player.pos.z};
      const problem=starters[id]();
      if(problem){
        for(const e of active.members)api.remove(e);
        dissolve();
        return {ok:false,msg:problem};
      }
      recent.push(id);
      if(recent.length>2)recent.shift();
      api.announce(active.title,active.text,color);
      api.changed();
      return {ok:true,msg:active.title+" · "+hint};
    }

    // O que sobrou vira fauna comum; nada some na frente do jogador.
    function dissolve(){
      if(!active)return;
      for(const e of active.members)if(e.worldEvent){e.worldEvent=null;if(e.ai)e.ai.home={x:e.x,y:e.y,z:e.z}}
      active.fx?.close();
      active=null;
      api.changed();
    }
    function finish(message,reward){
      const {title,color}=active;
      dissolve();
      const gained=reward?api.reward(reward):"";
      api.announce(title,message+(gained?" Você recebeu "+gained+".":""),color,true);
    }

    const updates={
      migracao(dt){
        const herd=alive();
        if(herd.length<2)return finish("A manada se dispersou.");
        const lead=herd[0],last=active.route.length-1;
        active.x=lead.x;active.z=lead.z;
        const arrived=range(lead,active.route[active.step])<7;
        if(arrived&&active.step<last)active.step++;
        const near=herd.some(e=>range(e,player.pos)<10.5),scared=herd.filter(e=>e.ai.mode==="flee").length>herd.length/2;
        if(near&&!scared)active.watch+=dt;
        if(active.watch>=active.goal)return finish("Você acompanhou a manada de perto sem assustá-la.",{kind:"observe",type:active.type});
        if(active.step===last&&range(lead,active.route[last])<7)finish("A manada seguiu viagem.");
      },
      cacada(){
        const hunters=alive("caçador"),prey=alive("presa");
        const focus=hunters[0]??prey[0];
        if(focus){active.x=focus.x;active.z=focus.z}
        if(!hunters.length)return finish(active.helped?"Você afastou os caçadores.":"Os caçadores desistiram.",active.helped?{kind:"rescue",saved:prey.length}:null);
        if(!prey.length)return finish("A caçada terminou e a manada se foi.");
        if(prey.length<active.preyCount&&hunters.every(e=>e.feedRest>0||!e.ai.engagement))finish("Os caçadores conseguiram a refeição e a manada escapou.");
      },
      meteorito(dt){
        active.fx?.update(dt);
        if(!active.landed)return;
        const gap=Math.hypot(player.pos.x-active.x,player.pos.z-active.z);
        if(gap<2.7&&Math.abs(player.pos.y-active.spot.y)<3)finish("Amostras do meteorito recolhidas.",{kind:"meteorite",spot:active.spot});
      },
      noite(dt){
        active.x=player.pos.x;active.z=player.pos.z;
        if(active.warning>0){active.warning-=dt;return}
        const foes=alive("noturno");
        active.nextWave-=dt;
        if(active.wave<active.waves&&(active.nextWave<=0||active.wave>0&&!foes.length)){
          active.wave++;active.nextWave=34;
          const start=random()*TAU,count=2+active.wave;
          for(let i=0;i<count;i++){
            const at=offset(player.pos,start+i*TAU/count,16+random()*5),e=add(pick(active.types,random),at.x,at.z,"noturno");
            if(e)api.engage(e,api.playerActor);
          }
          api.changed();
        }else if(active.wave>=active.waves&&!foes.length)
          finish("A noite voltou a ficar calma.",active.defeated>2?{kind:"survive",count:active.defeated}:null);
      },
      alfa(){
        const leader=alive("alfa")[0];
        if(!leader)return finish("A fera deixou a região.");
        active.x=leader.x;active.z=leader.z;
      },
      enxame(dt){
        const swarm=alive();
        if(!swarm.length)return finish("O enxame se dispersou.");
        const near=swarm.some(e=>range(e,player.pos)<6.5);
        if(near&&!player.sprint)active.watch+=dt;
        if(active.watch>=active.goal)finish("Você registrou o brilho das mariposas.",{kind:"observe",type:"lumen_moth"});
      }
    };

    function choose(){
      const day=api.day(),night=isNight(day),options=[];
      const allow=(id,ok)=>{if(ok&&!recent.includes(id))for(let i=0;i<catalog[id].weight*10;i++)options.push(id)};
      allow("migracao",isDay(day));
      allow("cacada",true);
      allow("meteorito",night&&api.clearSky());
      allow("noite",night&&api.sturdy());
      allow("alfa",api.sturdy());
      allow("enxame",night&&api.clearSky());
      return options.length?pick(options,random):null;
    }

    function tick(dt){
      if(active){
        active.elapsed+=dt;
        if(active.elapsed>=active.limit){
          if(active.kind==="noite")finish("Você resistiu até a noite se acalmar.",active.defeated>2?{kind:"survive",count:active.defeated}:null);
          else finish(active.kind==="meteorito"?"O meteorito esfriou e as amostras se perderam.":"O evento terminou.");
        }else if(Math.hypot(player.pos.x-active.x,player.pos.z-active.z)>110)finish("Você se afastou demais do evento.");
        else updates[active.kind](dt);
        if(active&&(refresh-=dt)<=0){refresh=.4;api.changed()}
        if(!active)clock=api.pause?.()??330+random()*230;
        return;
      }
      if((clock-=dt)>0)return;
      if(!api.ready()){clock=25;return}
      const id=choose(),result=id?start(id):null;
      clock=result?.ok?0:45;
    }

    // Conduz os participantes que não estão ocupados fugindo ou lutando.
    function behavior(e,current){
      const tag=e.worldEvent;
      if(!active||tag?.id!==active.id||e.ai.engagement||current.mode==="flee"||current.mode==="evade")return current;
      if(active.kind==="migracao"){
        const goal=active.route[active.step],d=direction(active.course),slot=tag.slot;
        const lead=active.members.find(other=>!other.dead&&api.exists(other)),row=Math.ceil(slot/2)*2.6,side=(slot%2?1:-1)*(slot?1.9:0);
        e.ai.home={x:e.x,y:e.y,z:e.z};
        const target=e===lead?goal:{x:lead.x-d.x*row+d.z*side,z:lead.z-d.z*row-d.x*side};
        const gap=range(e,target);
        if(e!==lead&&gap<1.1)return {mode:"follow",goal:{x:e.x+d.x*3,y:e.y,z:e.z+d.z*3},speed:e.profile.walk*1.05};
        return {mode:"follow",goal:{x:target.x,y:e.y,z:target.z},speed:Math.min(e.profile.run*.8,e.profile.walk*(e===lead?1.12:1.1+Math.min(1.1,gap*.16)))};
      }
      if(active.kind==="enxame"){
        const angle=active.elapsed*.55+tag.slot*TAU/7,length=1.7+(tag.slot%3)*.75;
        e.ai.home={x:active.x,y:e.y,z:active.z};
        return {mode:"follow",goal:{x:active.x+Math.sin(angle)*length,y:e.y,z:active.z+Math.cos(angle)*length},speed:e.profile.walk*1.15};
      }
      return current;
    }

    function defeated(e,byPlayer){
      if(!active||e.worldEvent?.id!==active.id)return;
      const {side}=e.worldEvent;
      if(!byPlayer)return;
      if(side==="caçador")active.helped=true;
      if(side==="noturno")active.defeated++;
      if(side==="alfa")finish(e.name+" foi derrotado.",{kind:"alpha",spot:{x:e.x,y:e.y,z:e.z}});
    }

    function status(){
      if(!active)return null;
      const left=Math.max(0,active.limit-active.elapsed),time=Math.floor(left/60)+":"+String(Math.floor(left%60)).padStart(2,"0");
      const gap=Math.round(Math.hypot(player.pos.x-active.x,player.pos.z-active.z));
      let count=gap+" m",progress=1-active.elapsed/active.limit;
      if(active.goal&&active.watch>0){count=Math.min(99,Math.round(active.watch/active.goal*100))+"%";progress=active.watch/active.goal}
      if(active.kind==="noite"){count=active.warning>0?"em "+Math.ceil(active.warning)+" s":"Onda "+active.wave+"/"+active.waves+" · "+alive("noturno").length}
      return {title:active.title,count,progress:Math.min(1,Math.max(.04,progress)),color:active.color,sub:active.hint+" · "+time};
    }
    // A noite inquieta acontece em volta do jogador, então não tem ponto no mapa.
    const marker=()=>active&&active.kind!=="noite"?{x:active.x,z:active.z,name:active.title,color:active.color}:null;

    return {tick,start,stop:dissolve,behavior,defeated,status,marker,current:()=>active,
      delay(seconds){clock=Math.max(clock,seconds)},until:()=>clock};
  }

  return {create,catalog,packs,isNight,isDay};
})();
