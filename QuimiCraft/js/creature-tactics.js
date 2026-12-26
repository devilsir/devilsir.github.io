"use strict";

// Decisões de grupo e de terreno: cerco, vez de atacar, rota de fuga e passeio.
// O cérebro individual continua em entity-ai.js.
globalThis.QuimiCraftTactics=(()=>{
  const TAU=Math.PI*2;
  const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
  const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
  const range=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  const heading=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
  const fleeAngles=[0,.5,-.5,1,-1,1.55,-1.55,2.2,-2.2];

  // Quem pasta passa mais tempo parado; quem caça anda mais.
  const rules=Object.freeze({together:2,beat:.40,ring:8,refresh:.12});

  function create({isPlayer,playerSpeed,standing,limits,radius,solitary=()=>false,grazes=()=>false,zigzags=()=>false,random=Math.random}){
    const attackers=new Map();
    let clock=0,lastSwing=-10;

    // Uma passada por quadro monta a lista de quem está em cima de cada alvo.
    function refresh(actors,dt){
      clock+=dt;
      attackers.clear();
      for(const e of actors){
        const target=e.ai?.engagement?.target;
        if(!target||e.dead)continue;
        const list=attackers.get(target);
        if(list)list.push(e);else attackers.set(target,[e]);
      }
    }
    const crowd=target=>attackers.get(target)??[];

    // Contra o jogador, no máximo dois golpes corpo a corpo ao mesmo tempo e com um intervalo entre eles.
    // A vez é de quem está pronto há mais tempo.
    function mayStrike(e,target){
      if(!isPlayer(target)||solitary(e))return true;
      const a=e.ai;
      if(a.readyAt==null||clock-a.readySeen>.6)a.readyAt=clock;
      a.readySeen=clock;
      if(clock-lastSwing<rules.beat)return false;
      let swinging=0;
      for(const other of crowd(target)){
        if(other===e||solitary(other))continue;
        const b=other.ai;
        if(b.swing)swinging++;
        else if(b.readyAt!=null&&b.readyAt<a.readyAt&&clock-b.readySeen<.25)return false;
      }
      if(swinging>=rules.together)return false;
      lastSwing=clock;
      a.readyAt=null;
      return true;
    }

    function ringRadius(e,target,strike){
      const body=radius(e)+(isPlayer(target)?.36:radius(target))+.12;
      if(strike.kind==="shot"||strike.kind==="gaze")return clamp(range(e,target),Math.max(body,strike.range*.46),strike.range*.80);
      return clamp(strike.range*.76,body,Math.max(body,strike.range*.94));
    }

    // Lugar de cada atacante em volta do alvo: abre espaço para os vizinhos e, sozinho, anda de lado.
    function station(e,target,dt){
      const a=e.ai,strike=e.profile.strike;
      if(!strike||solitary(e))return null;
      const cached=a.station;
      if(cached&&cached.target===target&&clock-cached.at<rules.refresh)return cached.spot;
      const angle=heading(target,e),mine=ringRadius(e,target,strike);
      const near=crowd(target).filter(other=>other!==e&&range(other,target)<rules.ring);
      const spacing=Math.min(TAU/(near.length+1),1.75);
      let left=Infinity,right=Infinity;
      for(const other of near){
        let turn=wrap(heading(target,other)-angle);
        if(Math.abs(turn)<.02)turn=(other.phase<e.phase?-1:1)*.02;
        if(turn>0)left=Math.min(left,turn);else right=Math.min(right,-turn);
      }
      let shift=(right<spacing?(spacing-right)*.6:0)-(left<spacing?(spacing-left)*.6:0);
      const agile=e.profile.run>=(strike.kind==="shot"?2.5:3.35)&&radius(e)<.72;
      if(Math.abs(shift)<.14&&agile){
        a.strafeUntil??=0;
        if(clock>a.strafeUntil){
          a.strafeUntil=clock+.9+random()*1.5;
          a.strafe=random()<.24?0:a.strafe>0?-1:1;
        }
        shift+=(a.strafe||0)*.42;
      }
      shift=clamp(shift,-.95,.95);
      let spot=null;
      for(const turn of [shift,shift*.45,-shift*.6]){
        const x=target.x+Math.sin(angle+turn)*mine,z=target.z+Math.cos(angle+turn)*mine;
        if(e.flying){spot={x,y:e.y,z};break}
        const y=standing(e,x,z,e.y+1.15,e.y-1.4);
        if(y!==null){spot={x,y,z};break}
        a.strafe=-(a.strafe||1);
      }
      a.station={target,at:clock,spot};
      return spot;
    }

    // Aproximação: longe vai direto; perto, quem tem companhia já abre para o próprio lado.
    function approach(e,target,goal){
      if(!goal||e.flying||crowd(target).length<2)return goal;
      const gap=range(e,target);
      if(gap>6.5||gap<.4||Math.abs(goal.y-e.y)>1.4)return goal;
      return station(e,target,0)??goal;
    }

    function reachable(e,x,z,fromY){
      const {up,down}=limits(e);
      return standing(e,x,z,fromY+up+.1,fromY-down-.1);
    }

    // Foge para onde há chão livre, em vez de correr contra parede, água ou penhasco.
    function escape(e,panic,dt){
      const a=e.ai,cached=a.escape;
      const stuck=a.stalled>.16&&cached&&clock-cached.at>.24;
      if(cached&&clock<cached.until&&!stuck&&range(e,cached.goal)>1.1)return cached.goal;
      const away=heading(panic,e)+(zigzags(e)?Math.sin(clock*3.1+e.phase)*.62:0);
      let best=null,score=-Infinity;
      for(const turn of fleeAngles){
        const angle=away+turn,sin=Math.sin(angle),cos=Math.cos(angle);
        const near=e.flying?e.y:reachable(e,e.x+sin*2.2,e.z+cos*2.2,e.y);
        const far=near===null?null:e.flying?e.y:reachable(e,e.x+sin*4.6,e.z+cos*4.6,near);
        let value=Math.cos(turn)*1.15+(near===null?-2.4:0)+(far===null?-.9:0);
        // Subir degrau custa tempo: só compensa quando o terreno plano não serve.
        if(near!==null&&near>e.y+.3)value-=e.jumpCooldown>.1?.75:.34;
        if(cached)value-=Math.abs(wrap(angle-cached.angle))*.12;
        if(stuck&&Math.abs(wrap(angle-cached.angle))<.4)value-=1.3;
        if(value<=score)continue;
        score=value;
        const reach=far===null&&near!==null?2.4:5;
        best={angle,at:clock,until:clock+.34+random()*.14,goal:{x:e.x+sin*reach,y:far??near??e.y,z:e.z+cos*reach}};
      }
      a.escape=best;
      return best.goal;
    }

    // Passeio: destinos perto do rumo atual, com chão firme no caminho. undefined = usar a regra padrão.
    function roam(e){
      if(e.flying)return undefined;
      const {home}=e.ai,{roam:span}=e.profile;
      let best=null,score=-Infinity;
      for(let i=0;i<6;i++){
        const local=i<4,angle=local?e.angle+(random()-.5)*(1.2+i*.9):random()*TAU;
        const from=local?e:home,length=local?2.6+random()*Math.min(6.5,span*.55):span*(.2+random()*.6);
        const x=from.x+Math.sin(angle)*length,z=from.z+Math.cos(angle)*length;
        const stray=Math.hypot(x-home.x,z-home.z);
        if(stray>span)continue;
        const half=reachable(e,(e.x+x)/2,(e.z+z)/2,e.y);
        if(half===null)continue;
        const y=standing(e,x,z,half+2.1,half-3.1);
        if(y===null)continue;
        const value=random()*.7-Math.abs(wrap(heading(e,{x,z})-e.angle))*.42-stray/span*.35-Math.abs(y-e.y)*.12;
        if(value>score){score=value;best={x,y,z}}
      }
      return best;
    }
    const rest=e=>e.persistent?1:grazes(e)?2.6:1.7;

    // Barulho e proximidade: perde o alvo de vista, mas não some da memória se ele está logo ali.
    function hears(e,target){
      const gap=Math.hypot(range(e,target),(e.y-target.y)*.8);
      if(!isPlayer(target))return gap<3;
      const speed=playerSpeed();
      return gap<(speed.sprint?8.5:speed.crouch?1.7:speed.moving?4.6:2.6);
    }

    return {refresh,crowd,mayStrike,station,approach,escape,roam,rest,hears,time:()=>clock};
  }
  return {create,rules};
})();
