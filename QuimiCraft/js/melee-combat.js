"use strict";

// Regras do corpo a corpo: quem combina com quem, sequência de golpes, golpe forte e tempo da lâmina.
// Só calcula; aplicar dano, som e animação fica com o jogo.
globalThis.QuimiCraftMelee=(()=>{
  const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
  const smooth=t=>t*t*(3-2*t);
  const pairFamilies=new Set(["sword","mace"]);
  const comboWindow=.55,impact=.40;

  const isMelee=weapon=>Number.isFinite(weapon?.reach)&&weapon.family!=="staff";
  const pairs=weapon=>!!weapon&&!weapon.twoHanded&&pairFamilies.has(weapon.family);
  // A lâmina acompanha a recarga: adaga é um estalo, montante é um arco demorado.
  const swingTime=cooldown=>clamp(cooldown*.80,.17,.56);

  const heavies={
    thrust:{name:"Estocada",slash:"thrust",damage:1.55,reach:.65,arc:.86,targets:2,knockback:1.2,cooldown:2.1},
    crush:{name:"Esmagamento",slash:"over",damage:1.5,reach:0,arc:.34,targets:3,knockback:1.5,cooldown:2.1,slow:1.2},
    spin:{name:"Giro",slash:"spin",damage:.86,reach:0,arc:-1.01,targets:6,knockback:1.1,cooldown:1.5},
    crescent:{name:"Meia-lua",slash:"spin",damage:.96,reach:.1,arc:-.12,targets:4,knockback:1.15,cooldown:1.5},
    punch:{name:"Soco carregado",slash:null,damage:1.6,reach:.1,arc:.45,targets:1,knockback:1.6,cooldown:2.1}
  };
  function heavyFor(weapon){
    if(weapon.family==="gauntlet")return heavies.punch;
    if(weapon.twoHanded)return heavies.spin;
    if(weapon.glaive)return heavies.crescent;
    return weapon.family==="mace"?heavies.crush:heavies.thrust;
  }

  // Empurrão próprio de cada arma, igual ao que valia antes para as armas sem valor explícito.
  const pushOf=weapon=>weapon.knockback??(["stone","wind"].includes(weapon.element)?8:weapon.style==="obsidian"?5.5:4);
  const base=weapon=>({damage:weapon.damage,reach:weapon.reach,arc:weapon.arc??.48,targets:weapon.targets??1,
    knockback:pushOf(weapon),slow:weapon.slow??0,lifesteal:weapon.lifesteal??0,cooldown:weapon.cooldown});

  // Junta as duas armas num golpe só: vale o melhor de cada propriedade especial.
  function merged(main,off){
    return {...main,silver:!!(main.silver||off.silver),spectralWeapon:!!(main.spectralWeapon||off.spectralWeapon),
      corrupted:!!(main.corrupted||off.corrupted),element:main.element??off.element};
  }

  // step conta os golpes seguidos. hand: 1 direita, -1 esquerda, 0 as duas.
  function plan({main,off=null,step=0,heavy=false,demon=false}){
    const paired=!!off&&pairs(main)&&pairs(off),relics=paired&&!!main.glaive&&!!off.glaive;
    const bond=relics?(demon?1.16:1.08):1;
    let hit,hand=1,slash,name,weapon=main,next;
    if(paired&&heavy){
      const a=base(main),b=base(off);
      hand=0;slash="cross";name=relics?"Dança das Glaives":"Corte cruzado";weapon=merged(main,off);next=0;
      hit={damage:(a.damage+b.damage)*.85*bond,reach:Math.min(a.reach,b.reach)+.15,arc:relics?-1.01:.10,targets:relics?6:3,
        knockback:Math.max(a.knockback,b.knockback)*1.25,slow:Math.max(a.slow,b.slow),lifesteal:a.lifesteal+b.lifesteal,cooldown:a.cooldown+b.cooldown};
    }else if(paired){
      const order=step%4,both=order===3;
      if(both){
        const a=base(main),b=base(off);
        hand=0;slash="cross";weapon=merged(main,off);name="Golpe duplo";
        hit={damage:(a.damage+b.damage)*.72*bond,reach:Math.max(a.reach,b.reach),arc:.25,targets:Math.max(a.targets,b.targets)+1,
          knockback:Math.max(a.knockback,b.knockback)*1.2,slow:Math.max(a.slow,b.slow),lifesteal:Math.max(a.lifesteal,b.lifesteal),
          cooldown:Math.max(a.cooldown,b.cooldown)*1.05};
      }else{
        hand=order===1?-1:1;weapon=hand===1?main:off;slash="fore";name=weapon.name;
        hit=base(weapon);hit.damage*=.90*bond;hit.cooldown*=.74;
        if(relics){hit.targets=Math.max(2,hit.targets);hit.arc=Math.min(hit.arc,.25)}
      }
      next=step+1;
    }else if(heavy){
      const extra=heavyFor(main);
      hit=base(main);slash=extra.slash;name=extra.name;next=0;
      hit.damage*=extra.damage;hit.reach+=extra.reach;hit.arc=extra.arc;hit.targets=Math.max(hit.targets,extra.targets);
      hit.knockback*=extra.knockback;hit.cooldown*=extra.cooldown;if(extra.slow)hit.slow+=extra.slow;
    }else{
      const order=step%3;
      hit=base(main);name=main.name;next=step+1;
      slash=main.family==="gauntlet"?null:["fore","back","over"][order];
      // O terceiro golpe seguido fecha a sequência com mais peso.
      if(order===2){hit.damage*=1.25;hit.knockback*=1.3;hit.targets++;hit.cooldown*=1.15}
    }
    const time=swingTime(hit.cooldown/(heavy?1.35:1));
    return {...hit,weapon,hand,slash,name,paired,relics,heavy,next,time,delay:time*impact,
      finisher:!heavy&&(paired?step%4===3:step%3===2)};
  }

  // Curva do braço: recua, corta e volta. s vai de -1 (armado) a 1 (golpe completo).
  function curve(progress){
    const p=clamp(progress,0,1);
    if(p<.24){const t=smooth(p/.24);return {s:-t,env:t}}
    if(p<.58)return {s:-1+2*smooth((p-.24)/.34),env:1};
    const t=smooth((p-.58)/.42);
    return {s:1-t,env:1-t};
  }

  return {isMelee,pairs,plan,curve,swingTime,heavyFor,comboWindow,impact};
})();
