
"use strict";

globalThis.QuimiCraftBiomeFauna=(()=>{
  const strike=(kind,damage,range,windup,cooldown,effect="")=>({
    kind,damage,range,
    windup:kind==="gaze"?Math.max(.85,windup*.78):Math.max(.18,Number((windup*.58).toFixed(2))),
    cooldown:kind==="gaze"?cooldown:Math.max(.95,Number((cooldown*.68).toFixed(2))),
    effect
  });
  function animal(name,shape,coat,trim,pattern,width,height,scale,regions,temperament,hp,walk,run,sense,attack=null){
    return {name,shape,coat,trim,pattern,width,height,scale,regions,profile:{
      temperament,hp,walk,run,sense,roam:regions.length===0?5:shape==="bear"?17:15,strike:attack,loot:attack?[["hide",1,2]]:[]
    }};
  }
  function monster(name,model,tint,regions,hp,walk,run,width,height,attack,variant={}){
    return {name,model,tint,regions,width,height,scale:model==="golem"?.88:1,shape:"fantasy",...variant,profile:{
      temperament:"hostile",hp,walk,run,sense:12,roam:14,strike:attack,
      loot:variant.loot??(model==="wisp"?[["wind_essence",1,2],["crystal_shard",1,1,.28]]:[["OBSIDIAN",1,2],["crystal_shard",1,1,.24]])
    }};
  }
  function medusa(name,aspect,tint,glow,trim,regions,hp,windup,stoneSeconds,loot){
    const gaze={...strike("gaze",9,7.8,windup,7.8),color:glow,stoneSeconds};
    return monster(name,"medusa",tint,regions,hp,.95,3.18,.61,2.10,gaze,{aspect,glow,trim,loot:[["medusa_tear",1,2],...loot]});
  }
  const elementalKinds={
    fire:{name:"Fogo",tint:0x97443a,trim:0x471e2c,glow:0xffa343,loot:"SULFUR",walk:1.18,run:3.68,
      attack:{name:"Descarga de fogo",kind:"shot",damage:14,range:8.4,effect:"fire",speed:13},
      lordPower:{name:"Chuva de Meteoros Ígneos",pattern:"spores",range:15,damage:28,cooldown:8.2,effect:"fire",burst:"meteor",color:0xff7b28}},
    wind:{name:"Vento",tint:0x76a6ae,trim:0x324d66,glow:0xb5fff1,loot:"wind_essence",walk:1.54,run:4.62,
      attack:{name:"Rajada que empurra",kind:"shot",damage:12,range:9.6,effect:"sonic",speed:16,push:1.8},
      lordPower:{name:"Ciclone Cortante",pattern:"ring",range:14,damage:24,cooldown:7.6,effect:"sonic",push:5.6,fan:3,burst:"cyclone",color:0x9cfef0}},
    water:{name:"Água",tint:0x237fb1,trim:0x1c3a72,glow:0x81ecff,loot:"SALT",walk:1.28,run:3.94,
      attack:{name:"Projétil frio que desacelera",kind:"shot",damage:13,range:8.8,effect:"thermal",speed:12,slow:1.35},
      lordPower:{name:"Maremoto Abissal",pattern:"spores",range:14.5,damage:26,cooldown:7.8,effect:"thermal",slow:2.6,push:3.4,burst:"geyser",color:0x5cecff}},
    earth:{name:"Terra",tint:0x9d7550,trim:0x483933,glow:0xe4bd79,loot:"IRON",walk:.97,run:2.96,
      attack:{name:"Impacto sísmico",kind:"slam",damage:20,range:2.7,effect:"physical"},
      lordPower:{name:"Fissura Sísmica de Geodos",pattern:"line",range:15,damage:34,cooldown:8.4,effect:"physical",lift:5.2,burst:"quake",color:0xd89eff}},
    arcane:{name:"Arcano",tint:0x7946ab,trim:0x302043,glow:0xe2aaff,loot:"crystal_shard",walk:1.22,run:3.72,
      attack:{name:"Descarga prismática",kind:"shot",damage:17,range:10.2,effect:"electric",speed:15},
      lordPower:{name:"Singularidade Prismática",pattern:"disk",range:16,damage:32,cooldown:7.5,effect:"electric",nova:6,burst:"arcane",color:0xe58eff}},
    ice:{name:"Gelo",tint:0x5eaed8,trim:0x224a6e,glow:0xb8f6ff,loot:"ICE",walk:1.15,run:3.48,
      attack:{name:"Estilhaço glacial",kind:"shot",damage:14,range:9.0,effect:"thermal",speed:13,slow:1.8},
      lordPower:{name:"Nova da Catedral Glacial",pattern:"ring",range:14.5,damage:29,cooldown:8.0,effect:"thermal",slow:3.4,burst:"frost",color:0x96f0ff}},
    lightning:{name:"Raio",tint:0x4b5ca8,trim:0x212952,glow:0xfff078,loot:"voltaic_cell",walk:1.58,run:4.82,
      attack:{name:"Relâmpago arqueado",kind:"shot",damage:16,range:10.4,effect:"electric",speed:18},
      lordPower:{name:"Tempestade Voltaica",pattern:"spores",range:16.5,damage:31,cooldown:7.2,effect:"electric",burst:"lightning",color:0xfff06a}},
    nature:{name:"Natureza",tint:0x3f8c54,trim:0x264830,glow:0x8eff82,loot:"MOSS",walk:1.18,run:3.52,
      attack:{name:"Rajada de esporos vivos",kind:"shot",damage:13,range:8.8,effect:"biological",speed:13,slow:1.2},
      lordPower:{name:"Fúria das Raízes Vivas",pattern:"pulse",range:12.5,damage:25,cooldown:8.6,effect:"biological",slow:2.8,heal:28,burst:"nature",color:0x7eff8c}},
    convergence:{name:"Convergência",tint:0x424a78,trim:0x211e38,glow:0xa8f4ff,loot:"elemental_core",walk:1.15,run:3.45,
      attack:{name:"Descarga da Convergência",kind:"shot",damage:21,range:13.5,effect:"electric",speed:17},
      lordPower:{name:"Cataclismo dos Oito Planos",pattern:"ring",range:17.5,damage:38,cooldown:6.8,effect:"electric",nova:8,slow:2.2,push:4.4,burst:"convergence",color:0x9ef6ff}}
  };
  function elemental(name,element,regions,hp,variant="",ancestral=null){
    const base=elementalKinds[element];
    const {name:elementName,loot,walk,run,attack}=base;
    const {tint,trim,glow}={...base,...ancestral};
    const lord=variant==="lord",orb=variant==="orb",customForm=typeof variant==="string"&&variant&&!lord&&!orb?variant:ancestral?.variantForm||null;
    const scale=ancestral?.scale??(lord?(element==="convergence"?1.82:1.62):orb?.66:1);
    const combat=ancestral?.peaceful?null:{...attack,elemental:element,color:glow,windup:lord?.88:.60,cooldown:lord?3.1:2.25};
    if(combat&&lord){
      combat.damage=Math.round(combat.damage*2.2);
      combat.range+=combat.kind==="slam"?1.7:3.6;
      if(combat.kind==="slam")combat.vertical=3.1;
    }else if(combat&&orb)combat.damage=10;
    if(combat&&ancestral?.attack)Object.assign(combat,ancestral.attack);
    const lordPower=lord?{...base.lordPower,...(ancestral?.lordPower||{})}:null;
    const drops=ancestral?.loot??(lord?[[loot,4,7],["crystal_shard",2,4],["gold_nugget",1,2],["elemental_core",element==="convergence"?4:2,element==="convergence"?6:3]]:
      loot==="crystal_shard"?[[loot,1,2]]:[[loot,1,3],["crystal_shard",1,1,.28]]);
    const lordTitle=lord?(ancestral?.title??(ancestral?"Senhor elemental ancestral":"Senhor elemental")):null;
    const flying=ancestral?.flying??true;
    const hover=ancestral?.hover??(!flying?0:element==="earth"?.26:orb?.73:.48);
    const width=(ancestral?.width??(orb?.51:ancestral&&element==="earth"?.93:.76))*scale;
    const height=(ancestral?.height??(orb?1.91:2.64))*scale;
    const m=monster(name,"elemental",tint,regions,hp,ancestral?.walk??walk,ancestral?.run??run,width,height,
      combat,{element,elementName,trim,glow,accent:ancestral?.accent,lord,lordTitle,lordPower,orb,scale,variantForm:customForm,
        ancestral:!!(lord&&ancestral?.ancestral!==false&&ancestral&&element!=="convergence"&&!ancestral.standardLord),
        leader:!!ancestral?.leader,citizen:!!ancestral?.citizen,soldier:!!ancestral?.soldier,
        flying,hover,loot:drops});
    if(ancestral?.temperament)m.profile.temperament=ancestral.temperament;
    else if(ancestral?.peaceful)m.profile.temperament="calm";
    return m;
  }
  const exterminationTools={
    gauntlets_fire:{name:"Luvas de Fogo",color:"#ffc174",effect:"fire",targets:["glass_mycelium"],detail:"Queimam as hifas da Colônia Micelial Vítrea."},
    gauntlets_ice:{name:"Luvas de Gelo",color:"#aeeaff",effect:"ice",targets:["ember_salamander","furnace_weaver"],detail:"Resfriam a Salamandra de Brasa e a Tecelã de Fornalha."},
    gauntlets_water:{name:"Luvas de Água",color:"#72dbff",effect:"water",targets:["ember_salamander","soot_weaver"],detail:"Apagam as brasas da salamandra e lavam a fuligem da tecelã."},
    gauntlets_wind:{name:"Luvas de Vento",color:"#bef8d9",effect:"wind",targets:["soot_weaver","glass_mycelium"],detail:"Dispersam a fuligem da tecelã e os esporos da colônia."},
    gauntlets_magma:{name:"Luvas de Magma",color:"#ff724b",effect:"magma",targets:["fractured_sentinel","resonant_burrower"],detail:"Fragmentam a Sentinela de Travertino e a carapaça do Escavador Ressonante por choque térmico."},
    hunt_resonance_pick:{name:"Picareta de Ressonância",color:"#c697ff",effect:"lightning",targets:["echo_burrower","resonant_burrower"],miningLevel:3,miningSpeed:2.8,detail:"Perfura a carapaça dos escavadores no ponto de ressonância. Também minera pedra e minérios."},
    hunt_travertine_pick:{name:"Picareta de Travertino",color:"#e5cca1",effect:"stone",targets:["fractured_sentinel","furnace_weaver"],miningLevel:2,miningSpeed:2.25,detail:"Desmonta as placas da sentinela e as juntas da Tecelã de Fornalha. Também funciona como picareta."},
    hunt_brine_harpoon:{name:"Arpão de Salmoura",color:"#86e3f0",effect:"water",targets:["tide_ooze"],detail:"Injeta salmoura no núcleo da Gosma da Maré."},
    hunt_spore_lantern:{name:"Lanterna de Esporos",color:"#d0ff9f",effect:"vapor",targets:["glass_mycelium","soot_weaver"],detail:"Concentra luz para fechar o micélio vítreo e expõe as juntas da tecelã."},
    hunt_ceramic_wedge:{name:"Cunha Refratária",color:"#f7ae7d",effect:"stone",targets:["furnace_weaver"],detail:"Abre a armadura da Tecelã de Fornalha sem derreter."},
    fracture_hammer:{name:"Martelo de Fratura",color:"#8295a1",detail:"Rompe a placa carbonática da Sentinela de Travertino Fendido. O martelo é reutilizável."},
    osmotic_salt:{name:"Sachê Osmótico",color:"#e6dec3",consumable:true,detail:"Retira água do Limo de Maré por osmose. Consome um sachê por finalização."},
    brine_cold_pack:{name:"Bolsa de Gelo Salino",color:"#75c7e2",consumable:true,effect:"vapor",detail:"Resfria a Salamandra de Brasa. Consome uma bolsa por finalização."},
    copper_ampoule:{name:"Ampola Cúprica",color:"#54c3ad",consumable:true,effect:"vapor",detail:"Neutraliza o micélio do Fungo de Vidro. Consome uma ampola por finalização."},
    echo_fork:{name:"Diapasão de Ruptura",color:"#c2a4f1",detail:"Desfaz a carapaça do Escavador de Geodo e da variante Ressonante. O diapasão é reutilizável."},
    sealing_cartridge:{name:"Cartucho de Vedação",color:"#e5ac65",consumable:true,detail:"Veda os poros das tecelãs de Fuligem e da Fornalha. Consome um cartucho por finalização."}
  };
  function bird(name,shape,coat,trim,regions,hp,speed,width,height,flying=true,attack=null){
    return {...animal(name,shape,coat,trim,"",width,height,1,regions,"skittish",hp,.85,speed,9,attack),flying};
  }
  const finishFraction=.20;
  const species=Object.freeze({
    fractured_sentinel:monster("Sentinela de Travertino Fendido","fractured_sentinel",0xb39a78,
      ["cânion calcário","chapadas ocres","termas minerais"],78,.78,2.65,.70,1.99,strike("slam",17,2.38,.83,2.75),
      {finisher:"fracture_hammer",composition:"carbonato de cálcio (CaCO₃)",loot:[["sentinel_crust",1,2]]}),
    tide_ooze:monster("Limo de Maré","tide_ooze",0x627c43,
      ["manguezal","delta salobro","pântano"],41,.85,3.08,.56,.87,strike("lunge",8,1.76,.47,2.05),
      {finisher:"osmotic_salt",composition:"água e alginato de sódio",loot:[["tide_mucus",1,2],["SALT",1,2]]}),
    ember_salamander:monster("Salamandra de Brasa","ember_salamander",0x61403c,
      ["vulcânico","caldeira vítrea","badlands","deserto"],59,1.2,4.00,.58,.71,strike("lunge",13,2.12,.51,2.36,"fire"),
      {finisher:"brine_cold_pack",composition:"carbonato básico de cobre (Cu₂CO₃(OH)₂)",loot:[["ember_scale",1,2],["SCORIA",1,2]]}),
    glass_mycelium:monster("Fungo de Vidro","glass_mycelium",0x546d67,
      ["floresta","planície florida","bosque lilás","bosque de cristais","cânion calcário"],53,.84,2.79,.64,1.52,strike("shot",9,5.5,.71,2.80,"biological"),
      {finisher:"copper_ampoule",composition:"micélio luminescente e sílica",loot:[["GLOW_FUNGUS",1,2],["SILICA_SAND",1,2],["glass_myc_field_sample",1,2]]}),
    echo_burrower:monster("Escavador de Geodo","echo_burrower",0x57596c,
      ["montanha","cânion calcário","bosque de cristais","prado alpino","termas minerais"],72,1.12,3.67,.66,.91,strike("lunge",14,2.12,.46,2.32),
      {finisher:"echo_fork",composition:"carapaça de quartzo e ametista",loot:[["AMETHYST",1,2],["crystal_shard",1,2],["geode_carapace",1,2]]}),
    soot_weaver:monster("Tecelã de Fuligem","soot_weaver",0x38323e,
      ["vulcânico","caldeira vítrea","badlands","chapadas ocres","pântano"],65,1.08,3.40,.64,.88,strike("shot",12,6.2,.65,2.65,"smoke"),
      {finisher:"sealing_cartridge",composition:"seda com partículas de carbono e placas de quitina",loot:[["carbon_rod",1,2],["chitin",1,2],["soot_silk",1,2]]}),
    resonant_burrower:monster("Escavador de Geodo Ressonante","echo_burrower",0x615373,
      ["montanha","bosque de cristais","cânion calcário","termas minerais"],112,1.20,4.16,.80,1.16,strike("slam",23,2.70,.67,2.55),
      {finisher:"echo_fork",contractOnly:true,scale:1.25,glow:0xf09fea,composition:"quartzo, ametista e granada",
        loot:[["AMETHYST",2,3],["GARNET_ORE",1,2],["crystal_shard",2,3],["resonance_nodule",1,1]]}),
    furnace_weaver:monster("Tecelã da Fornalha","soot_weaver",0x5e413e,
      ["vulcânico","caldeira vítrea","badlands","pântano"],132,1.29,4.22,.83,1.13,strike("shot",23,8.3,.57,1.94,"fire"),
      {finisher:"sealing_cartridge",contractOnly:true,scale:1.26,glow:0xfeaf59,composition:"quitina, carbono e cerâmica aluminosa",
        loot:[["carbon_rod",2,4],["SCORIA",2,3],["chitin",2,3],["furnace_carapace",1,1]]}),
    grass_snake:monster("Serpente da Mata","serpent",0x59764c,["floresta","planície florida","bosque lilás","manguezal"],
      15,1.40,4.1,.38,.50,strike("lunge",5,1.41,.36,1.58),{glow:0xe5cb66,trim:0x99a663,loot:[["hide",1,1]]}),
    pit_viper:monster("Jararaca","serpent",0x996340,["selva tropical","floresta","pântano"],
      25,1.18,3.9,.42,.64,{...strike("lunge",8,1.65,.51,2.12,"toxicity"),venom:true},
      {glow:0xffd470,trim:0xe4a362,loot:[["venom",1,2],["hide",1,1]]}),
    cave_spider:monster("Aranha de Caverna","spider",0x58403d,["floresta","montanha","bosque de cristais","cânion calcário"],
      19,1.45,4.28,.47,.62,strike("lunge",7,1.56,.32,1.45),{glow:0xa4c8a1,trim:0x9f7560,loot:[["chitin",1,2]]}),
    venom_spider:monster("Aranha Venenosa","spider",0x3e354f,["selva tropical","pântano","caldeira vítrea","manguezal"],
      27,1.53,4.56,.48,.66,{...strike("lunge",8,1.72,.39,2.08,"toxicity"),venom:true},
      {glow:0xc5ed62,trim:0x9872a4,loot:[["venom",1,2],["chitin",1,1]]}),
    cat:animal("Gato","cat",0xc67842,0xf1d1a0,"tabby",.33,.91,.66,[], "calm",14,1.24,4.3,6),
    dog:animal("Cachorro","dog",0x9a663e,0xebd3a1,"saddle",.41,1.10,.82,[], "calm",22,1.36,4.7,7),
    jaguar:animal("Onça-pintada","cat",0xd79a39,0xf1d395,"rosette",.56,1.32,1.08,["selva tropical","pântano","manguezal"], "neutral",47,1.24,6.55,12,strike("lunge",13,2.18,.38,2.1)),
    tiger:animal("Tigre","cat",0xcb5921,0xf3d0a0,"tiger",.61,1.53,1.23,["taiga","bosque de cerejeiras"], "neutral",58,1.22,6.2,12,strike("lunge",16,2.25,.49,2.35)),
    lion:animal("Leão","cat",0xb78346,0xe4ba81,"mane",.60,1.62,1.22,["savana","chapadas ocres","badlands"], "neutral",53,1.16,6.35,11,strike("lunge",15,2.35,.48,2.45)),
    wolf:animal("Lobo","dog",0x677381,0xbfc4c1,"saddle",.47,1.24,1.03,["taiga","floresta","montanha","prado alpino"], "neutral",35,1.25,6.0,13,strike("lunge",10,2.03,.34,1.7)),
    opossum:animal("Saruê","opossum",0x635e62,0xe7dccc,"mask",.30,.70,1,["floresta","selva tropical","manguezal","pântano","bosque lilás"],
      "neutral",19,1.25,4.65,8,strike("lunge",7,1.62,.46,1.85)),
    anteater:animal("Tamanduá-bandeira","anteater",0x727477,0xc2bcb1,"saddle",.47,1.17,1,["selva tropical","chapadas ocres"],
      "neutral",46,.99,4.12,10,strike("slam",14,2.02,.65,2.45)),
    brown_bear:animal("Urso-pardo","bear",0x795039,0xc39269,"shoulder",.72,1.60,1.16,["taiga","montanha","floresta de sequoias"], "neutral",82,.84,4.5,11,strike("slam",19,2.3,.81,2.95)),
    polar_bear:animal("Urso-polar","bear",0xd5ded8,0xf5ead7,"snow",.75,1.68,1.24,["tundra","campina de aurora"], "neutral",89,.92,4.65,12,strike("slam",20,2.42,.77,2.85)),
    black_bear:animal("Urso-negro","bear",0x30313a,0x886344,"muzzle",.65,1.43,1.06,["floresta","bosque de cerejeiras","floresta de sequoias"], "neutral",66,.95,4.95,10,strike("slam",14,2.12,.65,2.66)),
    fennec:animal("Feneco","dog",0xd4a775,0xf5dcaa,"ears",.31,.98,.62,["deserto","salinas","cânion calcário"], "skittish",14,1.4,5.9,8),
    lynx:animal("Lince das Geadas","cat",0xaf8d6b,0xe7cfae,"tufts",.43,1.16,.87,["taiga","campina de aurora","prado alpino"], "skittish",27,1.39,5.6,9),
    maned_wolf:animal("Lobo-guará","dog",0xb45b31,0xe7c29a,"blacklegs",.40,1.51,1,
      ["savana","chapadas ocres","planície florida"],"skittish",33,1.20,5.62,10,strike("lunge",8,1.66,.43,2)),
    hoary_fox:animal("Raposa-do-campo","dog",0x978378,0xd7bf91,"saddle",.29,.69,.66,
      ["savana","chapadas ocres","planície"],"skittish",18,1.15,4.9,8),
    elephant:animal("Elefante-africano","elephant",0x797473,0x9a8581,"",1.32,3.57,1,
      ["savana"],"neutral",146,.85,4.4,13,strike("slam",26,3.25,.82,3.2)),
    rhinoceros:animal("Rinoceronte-branco","rhinoceros",0x827f75,0xa69c8d,"",.90,1.84,1,
      ["savana"],"neutral",119,.90,4.68,11,strike("lunge",24,2.7,.64,2.8)),
    hippopotamus:animal("Hipopótamo","hippopotamus",0x7c646e,0xb18b8f,"",.99,1.68,1,
      ["pântano","savana"],"neutral",112,.88,4.2,10,strike("lunge",22,2.55,.61,2.8)),
    golden_lion_tamarin:animal("Mico-leão-dourado","tamarin",0xbb5716,0xe48f38,"",.24,.61,1,
      ["selva tropical","floresta"],"skittish",15,1.04,4.12,7),
    green_iguana:animal("Iguana-verde","iguana",0x628044,0xb2ad62,"",.29,.46,1,
      ["selva tropical","manguezal","pântano"],"skittish",23,1.03,3.4,7),
    toco_toucan:bird("Tucano-toco","toucan",0x292e37,0xf0e5bf,["selva tropical","pântano","chapadas ocres"],22,3.1,.26,.72),
    hyacinth_macaw:bird("Arara-azul","macaw",0x2d54a0,0x508dcc,["pântano","savana","selva tropical"],24,3.55,.27,.75),
    harpy_eagle:bird("Harpia","harpy",0x424750,0xd5d1c1,["selva tropical"],43,4.1,.47,1.09,true,strike("melee",15,1.76,.50,2.1)),
    jabiru:bird("Tuiuiú","jabiru",0xeee7d5,0x3a3540,["pântano","delta salobro"],32,3.2,.36,1.43),
    rufous_bellied_thrush:bird("Sabiá-laranjeira","thrush",0x716354,0xbd632f,["floresta","selva tropical","planície florida"],11,2.7,.18,.39),
    three_banded_armadillo:animal("Tatu-bola","tatu",0x706359,0x997f66,"",.27,.49,1,
      ["savana","chapadas ocres","badlands"],"skittish",23,.81,2.95,7),
    pampas_deer:animal("Veado-campeiro","pampas_deer",0xa37545,0xe3c89d,"",.42,1.30,1,
      ["savana","chapadas ocres","planície florida"],"skittish",31,1.20,5.7,9),
    greater_rhea:bird("Ema","rhea",0x82796e,0xc2afa0,["savana","chapadas ocres","planície"],38,6.15,.49,1.85,false),
    coati:animal("Quati","coati",0x88603f,0xd2ba8c,"",.32,.70,1,
      ["floresta","selva tropical","pântano","chapadas ocres"],"skittish",21,1.18,4.1,8),
    lumen_deer:{...animal("Cervo Bioluminescente","lumen_deer",0x1c3f59,0x7bf8ff,"biolum",.46,1.42,1.04,
      ["floresta","bosque lilás","bosque de cristais","bosque de cerejeiras","campina de aurora","pântano"],"skittish",36,1.25,5.9,10),
      glow:0x5ef8ff,biolum:true},
    lumen_fox:{...animal("Raposa Bioluminescente","dog",0x242e5c,0x8dfcff,"biolum",.31,.76,.72,
      ["floresta","bosque lilás","bosque de cerejeiras","bosque de cristais","taiga","campina de aurora"],"skittish",22,1.32,5.6,9),
      glow:0x9c7cff,biolum:true},
    lumen_frog:{...animal("Sapo Bioluminescente","lumen_frog",0x154b52,0x72ffb8,"biolum",.25,.35,1,
      ["pântano","manguezal","selva tropical","delta salobro","floresta","bosque lilás"],"skittish",14,.95,3.8,7),
      glow:0x58ffa8,biolum:true},
    bison:animal("Bisão das Pradarias","bison",0x725144,0x9c783f,"shoulder",.73,1.89,1.12,["planície","planície florida","prado alpino","savana"],"neutral",70,.81,4.1,8,strike("slam",13,2.24,.7,2.8)),
    badger:animal("Texugo-das-Pedras","bear",0x697077,0xcfcdc3,"mask",.41,.86,.60,["bosque lilás","floresta","cânion calcário","termas minerais"],"skittish",19,1.2,3.9,7),
    cave_shade:monster("Sombra de Mina","wisp",0x51467a,[],27,1.21,3.9,.37,1.32,strike("shot",8,7.2,.54,2.4,"electric")),
    basalt_husk:monster("Carcaça Basáltica","golem",0x835b51,["vulcânico","caldeira vítrea","badlands","chapadas ocres"],49,.98,2.75,.57,2.02,strike("slam",13,2.05,.75,2.5,"fire")),
    bog_revenant:monster("Vulto do Brejo","ghost",0x6bc79d,["pântano","manguezal","delta salobro","bosque lilás"],38,1.10,2.94,.46,1.69,strike("melee",10,1.9,.51,1.95,"corrosion"),
      {hover:.77,glow:0xadffc7,loot:[["unknown_residue",1,2],["wind_essence",1,1,.25]]}),
    salt_specter:monster("Espectro da Salmoura","ghost",0x77a7ee,["salinas","delta salobro","fiordes glaciais"],42,1.13,3.28,.45,1.67,strike("shot",10,7.45,.61,2.29,"thermal"),
      {hover:.88,glow:0xd5dcff,loot:[["SALT",2,4],["wind_essence",1,2]]}),
    amethyst_golem:monster("Golem de Ametista","golem",0x4e3a66,["bosque de cristais","montanha","cânion calcário"],83,.74,2.33,.69,2.16,strike("slam",19,2.42,.84,2.7),
      {gem:0xbe82ff,scale:1.12,loot:[["AMETHYST",1,2],["crystal_shard",1,2]]}),
    garnet_golem:monster("Golem de Granada","golem",0x573644,["chapadas ocres","badlands","termas minerais"],76,.80,2.52,.65,2.11,strike("slam",17,2.38,.79,2.68),
      {gem:0xf06478,scale:1.08,loot:[["GARNET_ORE",1,2],["crystal_shard",1,1,.25]]}),
    copper_golem:monster("Golem de Cobre","golem",0x70463a,["cânion calcário","termas minerais","chapadas ocres"],72,.88,2.7,.67,2.09,strike("slam",16,2.40,.72,2.41),
      {alloy:0xb97449,glow:0x8ff7d2,scale:1.07,loot:[["copper_ingot",1,3]]}),
    iron_golem:monster("Golem de Ferro","golem",0x59646f,["montanha","taiga","prado alpino"],91,.74,2.35,.69,2.16,strike("slam",20,2.43,.83,2.88),
      {alloy:0x9daab6,glow:0xffbd74,scale:1.12,loot:[["iron_ingot",1,3]]}),
    cobalt_elemental:monster("Elemental de Escória Azul","magma",0x304356,["caldeira vítrea","bosque de cristais","vulcânico"],55,.90,3.02,.63,2.09,strike("slam",15,2.25,.67,2.29,"fire"),
      {glow:0x6fdbff,hot:0x6f9bff,loot:[["SCORIA",1,3],["crystal_shard",1,1,.47]]}),
    fire_elemental:elemental("Elemental do Fogo","fire",["vulcânico","caldeira vítrea","badlands"],76),
    wind_elemental:elemental("Elemental do Vento","wind",["prado alpino","montanha","deserto","chapadas ocres"],62),
    water_elemental:elemental("Elemental da Água","water",["delta salobro","manguezal","fiordes glaciais","termas minerais"],70),
    earth_elemental:elemental("Elemental da Terra","earth",["cânion calcário","badlands","montanha","chapadas ocres"],104),
    fire_lord:elemental("Auvrasa, Senhor das Brasas","fire",["vulcânico","caldeira vítrea"],580,"lord"),
    wind_lord:elemental("Cisalva, Senhor dos Vendavais","wind",["prado alpino","montanha"],520,"lord"),
    water_lord:elemental("Refluor, Senhor das Marés","water",["delta salobro","fiordes glaciais"],560,"lord"),
    earth_lord:elemental("Estratão, Senhor dos Estratos","earth",["cânion calcário","chapadas ocres"],640,"lord"),
    forge_lord:elemental("Vulcrisol, Regente da Fornalha","fire",["vulcânico","caldeira vítrea"],720,"lord",
      {tint:0x823321,trim:0x2d232b,glow:0xffbe51,attack:{name:"Martelada de escória",kind:"slam",damage:48,range:4.4,vertical:3.4,windup:1.02},
        lordPower:{name:"Erupção da Fornalha",pattern:"pulse",range:12.5,damage:46,cooldown:7.0,effect:"fire",burst:"meteor",color:0xffa832}}),
    current_lord:elemental("Talassar, Regente das Correntes","water",["delta salobro","termas minerais","fiordes glaciais"],660,"lord",
      {tint:0x266b88,trim:0x163c53,glow:0x68f3dd,attack:{name:"Corrente glacial que desacelera",damage:42,slow:2.4},
        lordPower:{name:"Vórtice das Marés Profundas",pattern:"ring",range:15,damage:42,cooldown:6.8,effect:"thermal",slow:3.2,push:4.4,burst:"geyser",color:0x68f3dd}}),
    geode_matriarch:elemental("Basalta, Matriarca das Geodas","earth",["cânion calcário","bosque de cristais"],760,"lord",
      {title:"Senhora elemental ancestral",tint:0x665268,trim:0x35323b,glow:0xe6acfc,attack:{name:"Abalo de geodas",damage:52,range:4.8,vertical:3.2,windup:1.00},
        lordPower:{name:"Ruptura Cristalina das Geodas",pattern:"ring",range:14.5,damage:48,cooldown:7.2,effect:"physical",lift:6.4,burst:"quake",color:0xe6acfc}}),
    storm_lord:elemental("Siroco, Regente da Tormenta","wind",["prado alpino","montanha","campina de aurora"],620,"lord",
      {tint:0x53659a,trim:0x263550,glow:0xf8df9e,attack:{name:"Rajada de tormenta que empurra",damage:40,push:4.4,speed:19.5},
        lordPower:{name:"Olho da Tormenta Elétrica",pattern:"spores",range:17,damage:42,cooldown:6.6,effect:"electric",push:5.2,burst:"lightning",color:0xf8df9e}}),
    arcane_wisp:elemental("Centelha Arcana","arcane",["bosque de cristais","campina de aurora","bosque lilás"],43,"orb"),
    arcane_sentinel:elemental("Sentinela Arcana do Prisma","arcane",["bosque de cristais","campina de aurora"],131),
    arcane_lord:elemental("Arcanor, Senhor do Prisma Arcano","arcane",["bosque de cristais","campina de aurora"],620,"lord",
      {standardLord:true,tint:0x7e42c4,trim:0x2b174a,glow:0xf09cff,title:"Senhor elemental"}),
    convergence_lord:elemental("Prismarion, Soberano da Convergência","convergence",["campina de aurora","bosque de cristais"],1250,"lord",
      {leader:true,title:"Soberano da Convergência Elemental",tint:0x3a4876,trim:0x1b1a33,glow:0x9ef6ff,width:.96,height:2.95,
        attack:{name:"Feixe dos Oito Elementos",kind:"shot",damage:52,range:18,effect:"electric",speed:19.5}}),
    elemental_vanguard:elemental("Guardião Primordial da Fissura","arcane",["bosque de cristais","campina de aurora","montanha"],148,"vanguard",
      {soldier:true,tint:0x3e6288,trim:0x202d45,glow:0x86f2ff,accent:0xffb85c,width:.68,height:2.45,flying:false,hover:0,
        attack:{name:"Lança da Convergência",kind:"slam",damage:22,range:3.1,effect:"electric"}}),
    elemental_tender:elemental("Zelador das Correntes","wind",["campina de aurora","bosque de cristais","planície florida"],78,"tender",
      {citizen:true,peaceful:true,tint:0x62a8b8,trim:0x2c4e66,glow:0xb8fff0,accent:0xffe48c,width:.54,height:2.05,hover:.36}),
    ice_elemental:elemental("Elemental do Gelo","ice",["fiordes glaciais","tundra","taiga"],74),
    ice_lord:elemental("Glacírius, Senhor do Gelo","ice",["fiordes glaciais","tundra"],600,"lord"),
    lightning_elemental:elemental("Elemental do Raio","lightning",["montanha","prado alpino","campina de aurora"],72),
    lightning_lord:elemental("Voltaris, Senhor dos Raios","lightning",["montanha","prado alpino"],610,"lord"),
    nature_elemental:elemental("Elemental da Natureza","nature",["floresta","planície florida","bosque de cerejeiras"],82),
    nature_lord:elemental("Sylvaron, Senhor da Natureza","nature",["floresta","planície florida"],640,"lord"),
    // === 23 NOVOS ELEMENTAIS (Fissuras Elementais & Biomas) ===
    sand_revenant:elemental("Espectro de Areia","earth",["deserto","badlands","salinas","chapadas ocres"],88,"sandRevenant",
      {tint:0xc8b89a,trim:0x4a4035,glow:0xffc458,accent:0xe5dcc8,width:.74,height:2.42,hover:.22,
        attack:{name:"Garra de Poeira do Deserto",kind:"slam",damage:18,range:2.75,effect:"physical",slow:1.2},loot:[["SAND",2,4],["elemental_core",1,1,.35]]}),
    jade_spirit:elemental("Espírito de Jade","nature",["floresta","bosque de cerejeiras","bosque lilás","planície florida"],76,"jadeSpirit",
      {tint:0x7eb844,trim:0x4a6b28,glow:0xffe65c,accent:0xf4f0d8,width:.58,height:2.05,hover:.48,
        attack:{name:"Selo Espiritual de Jade",kind:"shot",damage:14,range:9.8,effect:"biological",speed:14.5,slow:1.1},loot:[["MOSS",2,3],["crystal_shard",1,2,.45]]}),
    rune_rock_elemental:elemental("Elemental de Rocha Rúnica","earth",["badlands","vulcânico","chapadas ocres","cânion calcário"],118,"runeRock",
      {tint:0x4d3a32,trim:0x2b201d,glow:0xff6618,accent:0xffa630,width:.82,height:2.48,hover:.28,
        attack:{name:"Punho de Rocha Rúnica",kind:"slam",damage:23,range:2.95,effect:"fire"},loot:[["BASALT",2,4],["SULFUR",1,2,.5]]}),
    crystal_fury_amethyst:elemental("Fúria de Ametista","arcane",["bosque de cristais","cânion calcário","montanha"],126,"crystalFury",
      {tint:0x6e6058,trim:0x3c3430,glow:0xb85cff,accent:0xe29cff,width:.84,height:2.62,hover:.25,
        attack:{name:"Garra de Ametista",kind:"slam",damage:24,range:3.0,effect:"electric"},loot:[["AMETHYST",1,3],["crystal_shard",1,2]]}),
    crystal_fury_azure:elemental("Fúria de Safira","ice",["fiordes glaciais","tundra","bosque de cristais"],122,"crystalFury",
      {tint:0x7a6552,trim:0x3f3329,glow:0x3ce8ff,accent:0xa6f9ff,width:.84,height:2.62,hover:.25,
        attack:{name:"Garra de Safira Glacial",kind:"slam",damage:23,range:3.0,effect:"thermal",slow:1.9},loot:[["ICE",2,4],["crystal_shard",1,2]]}),
    crystal_fury_ruby:elemental("Fúria de Rubi","fire",["vulcânico","caldeira vítrea","badlands"],128,"crystalFury",
      {tint:0x584c4a,trim:0x322828,glow:0xff4428,accent:0xff8258,width:.84,height:2.62,hover:.25,
        attack:{name:"Garra de Rubi Incandescente",kind:"slam",damage:25,range:3.0,effect:"fire"},loot:[["SULFUR",2,3],["crystal_shard",1,2]]}),
    crystal_fury_amber:elemental("Fúria de Âmbar","lightning",["chapadas ocres","montanha","badlands"],124,"crystalFury",
      {tint:0x4a433d,trim:0x292522,glow:0xffb824,accent:0xffe46b,width:.84,height:2.62,hover:.25,
        attack:{name:"Garra de Âmbar Solar",kind:"slam",damage:24,range:3.0,effect:"electric"},loot:[["gold_nugget",1,3],["crystal_shard",1,2]]}),
    sand_golem_elemental:elemental("Elemental de Arenito","earth",["deserto","salinas","chapadas ocres","badlands"],112,"sandGolem",
      {tint:0xb8ae82,trim:0x3b6360,glow:0xe2c472,accent:0x548b84,width:.80,height:2.28,hover:.14,
        attack:{name:"Cascata de Arenito",kind:"slam",damage:21,range:2.85,effect:"physical",slow:1.3},loot:[["SAND",2,5],["BRONZE_BLOCK",1,1,.25]]}),
    slate_crystal_elemental:elemental("Elemental de Ardósia Cristalina","earth",["montanha","cânion calcário","bosque de cristais"],116,"slateCrystal",
      {tint:0x353c42,trim:0x22262b,glow:0x9ec8ff,accent:0xe6b84c,width:.78,height:2.44,hover:.30,
        attack:{name:"Pinça de Cristal de Ardósia",kind:"slam",damage:22,range:2.9,effect:"physical"},loot:[["SLATE",2,4],["crystal_shard",1,2]]}),
    obsidian_earth_fury:elemental("Colosso Telúrico de Rubi","earth",["vulcânico","montanha","caldeira vítrea","cânion calcário"],168,"obsidianFury",
      {tint:0x342824,trim:0x2a3646,glow:0xff6a1a,accent:0xd91c34,width:.96,height:2.55,flying:false,hover:0,walk:.90,run:2.72,
        attack:{name:"Esmagamento Telúrico de Rubi",kind:"slam",damage:28,range:3.15,effect:"fire"},loot:[["OBSIDIAN",2,4],["crystal_shard",2,3]]}),
    solar_flame_elemental:elemental("Elemental de Chama Brilhante","fire",["vulcânico","caldeira vítrea","deserto","badlands"],92,"classicFlame",
      {tint:0xff9a1a,trim:0x6b411e,glow:0xfff45c,accent:0xff4408,width:.76,height:2.52,hover:.34,
        attack:{name:"Rajada de Chama Solar",kind:"shot",damage:17,range:9.8,effect:"fire",speed:14.5},loot:[["SULFUR",2,3],["elemental_core",1,1,.38]]}),
    mana_arcane_elemental:elemental("Elemental de Mana Arcana","arcane",["bosque de cristais","campina de aurora","bosque lilás"],96,"classicArcane",
      {tint:0xc84ef2,trim:0x3b4844,glow:0xff9eff,accent:0x6ef0ff,width:.76,height:2.54,hover:.36,
        attack:{name:"Descarga de Mana Pura",kind:"shot",damage:18,range:10.8,effect:"electric",speed:16},loot:[["crystal_shard",2,3],["elemental_core",1,1,.40]]}),
    droplet_water_elemental:elemental("Espírito da Gota Pura","water",["delta salobro","manguezal","termas minerais","planície florida"],68,"dropletSpirit",
      {tint:0x1b8ce8,trim:0x14386e,glow:0x66f2ff,accent:0xb8fcff,width:.58,height:2.24,hover:.44,
        attack:{name:"Lâmina de Água Cristalina",kind:"shot",damage:14,range:9.4,effect:"thermal",speed:14.5,slow:1.4},loot:[["SALT",1,3],["crystal_shard",1,1,.35]]}),
    caldera_magma_elemental:elemental("Elemental de Caldeira Vulcânica","fire",["vulcânico","caldeira vítrea","badlands"],106,"calderaMagma",
      {tint:0x32262a,trim:0x8a2220,glow:0xffa420,accent:0xff3c18,width:.80,height:2.35,hover:.34,
        attack:{name:"Jato de Magma da Caldeira",kind:"shot",damage:19,range:9.2,effect:"fire",speed:13.2},loot:[["OBSIDIAN",1,3],["SULFUR",1,3]]}),
    glacial_shard_elemental:elemental("Espírito de Estilhaços Glaciais","ice",["fiordes glaciais","tundra","taiga","prado alpino"],82,"glacialShard",
      {tint:0x5ce0ff,trim:0x5d6cf0,glow:0xbefaff,accent:0x7c88ff,width:.70,height:2.38,hover:.36,
        attack:{name:"Salva de Estilhaços Glaciais",kind:"shot",damage:16,range:10.0,effect:"thermal",speed:15.5,slow:2.0},loot:[["ICE",2,4],["crystal_shard",1,2,.45]]}),
    geode_boulder_elemental:elemental("Golias de Geodo Arcano","earth",["cânion calcário","bosque de cristais","montanha"],144,"geodeBoulder",
      {tint:0x767478,trim:0x4c4850,glow:0xa87cff,accent:0xd8c4ff,width:.88,height:2.48,flying:false,hover:0,walk:.94,run:2.82,
        attack:{name:"Colisão de Geodo Arcano",kind:"slam",damage:25,range:3.0,effect:"physical"},loot:[["AMETHYST",1,3],["STONE",2,4]]}),
    mist_cyclone_elemental:elemental("Espírito de Ciclone Etéreo","wind",["prado alpino","campina de aurora","planície florida","montanha"],74,"mistCyclone",
      {tint:0xdbe4f0,trim:0x98b4d8,glow:0xa8f2ff,accent:0xf4b6c4,width:.66,height:2.32,hover:.46,
        attack:{name:"Vórtice de Névoa Rosada",kind:"shot",damage:14,range:10.2,effect:"sonic",speed:17,push:2.2},loot:[["wind_essence",2,3],["crystal_shard",1,1,.32]]}),
    armored_lava_elemental:elemental("Elemental de Lava Blindado","fire",["vulcânico","caldeira vítrea","badlands"],134,"armoredLava",
      {tint:0x322b36,trim:0x523632,glow:0xffb81c,accent:0xff4c08,width:.78,height:2.74,hover:.24,
        attack:{name:"Lança de Lava Blindada",kind:"shot",damage:20,range:10.2,effect:"fire",speed:14.8},loot:[["OBSIDIAN",2,3],["SULFUR",2,4]]}),
    glacier_frost_elemental:elemental("Elemental de Geleira","ice",["fiordes glaciais","tundra","taiga"],108,"glacierFrost",
      {tint:0x70d0f2,trim:0x3e7ca4,glow:0xd8faff,accent:0xf0f8ff,width:.78,height:2.44,hover:.34,
        attack:{name:"Impacto de Geleira",kind:"shot",damage:17,range:9.4,effect:"thermal",speed:13.2,slow:2.2},loot:[["ICE",3,5],["crystal_shard",1,2,.4]]}),
    armored_storm_elemental:elemental("Elemental de Aço-Trovão","lightning",["montanha","prado alpino","campina de aurora"],138,"armoredStorm",
      {tint:0x4a6484,trim:0x243448,glow:0x94ecff,accent:0xd8f8ff,width:.82,height:2.64,hover:.30,
        attack:{name:"Disco Voltaico de Aço",kind:"shot",damage:20,range:11.0,effect:"electric",speed:18.5,push:1.9},loot:[["voltaic_cell",1,2],["iron_ingot",1,2,.55]]}),
    bound_furnace_elemental:elemental("Elemental de Fornalha Acorrentada","fire",["vulcânico","caldeira vítrea","badlands"],122,"boundFurnace",
      {tint:0xb8582c,trim:0x2b2428,glow:0xffae28,accent:0xff3c08,width:.80,height:2.56,hover:.32,
        attack:{name:"Labareda da Fornalha",kind:"shot",damage:19,range:9.6,effect:"fire",speed:14.2},loot:[["SULFUR",2,4],["elemental_core",1,1,.42]]}),
    tidal_wave_elemental:elemental("Elemental de Maré Cristalina","water",["delta salobro","manguezal","fiordes glaciais","termas minerais"],96,"tidalWave",
      {tint:0x1b96d4,trim:0x134c8a,glow:0x72f6ff,accent:0xc8fbff,width:.78,height:2.48,hover:.28,
        attack:{name:"Crina de Maré Alta",kind:"shot",damage:16,range:9.6,effect:"thermal",speed:13.8,slow:1.7,push:1.6},loot:[["SALT",2,4],["elemental_core",1,1,.36]]}),
    cyclone_wind_elemental:elemental("Elemental de Ventania Espiral","wind",["prado alpino","montanha","planície","chapadas ocres"],88,"cycloneWind",
      {tint:0xa8c2dc,trim:0x526488,glow:0x78e8ff,accent:0xe4f0fc,width:.74,height:2.46,hover:.36,
        attack:{name:"Tornado Elétrico",kind:"shot",damage:15,range:10.6,effect:"sonic",speed:17.5,push:2.6},loot:[["wind_essence",2,4],["elemental_core",1,1,.35]]}),
    salt_crab:monster("Caranguejo de Sal","crab",0xa2988d,["salinas","delta salobro","cânion calcário"],32,1.25,4.20,.58,.75,strike("lunge",9,1.85,.43,1.67),
      {glow:0xcad8d4,loot:[["SALT",2,4],["chitin",1,2]]}),
    rust_crab:monster("Caranguejo Ferrugem","crab",0xb45f46,["manguezal","termas minerais","chapadas ocres"],39,1.24,4.45,.63,.81,strike("lunge",11,1.94,.52,1.73,"corrosion"),
      {glow:0xe4a463,scale:1.10,loot:[["rust_pigment",1,2],["chitin",1,2]]}),
    ruin_medusa:medusa("Medusa das Ruínas","ruin",0x416955,0xb8ff76,0xa3985e,
      ["cânion calcário","floresta","bosque de cristais"],56,1.30,3.2,[["LIMESTONE",1,3],["crystal_shard",1,2]]),
    salt_medusa:medusa("Medusa de Sal","salt",0x7e9faa,0xa9ecff,0xd6c697,
      ["salinas","delta salobro","deserto"],50,1.12,2.8,[["SALT",2,5],["silver_dust",1,2]]),
    obsidian_medusa:medusa("Medusa de Obsidiana","obsidian",0x553447,0xff987b,0xa66545,
      ["vulcânico","caldeira vítrea","badlands"],72,1.43,3.8,[["OBSIDIAN",1,3],["crystal_shard",1,2]]),
    aurora_phantom:monster("Espectro da Aurora","wisp",0x60aabc,["fiordes glaciais","tundra","taiga","campina de aurora"],33,1.22,4.1,.39,1.34,strike("shot",9,7.7,.6,2.35))
  });
  const entries=Object.entries(species);
  const pets=["cat","dog"];
  function ambient(biome){return entries.filter(([,p])=>p.shape!=="fantasy"&&p.regions.includes(biome)).map(([id])=>id)}
  function hostile(biome,underground){
    const local=entries.filter(([,p])=>p.shape==="fantasy"&&!p.contractOnly&&!p.lord&&!p.citizen&&p.profile.temperament==="hostile"&&p.regions.includes(biome)).map(([id])=>id);
    return underground?["cave_shade","cave_shade","slime","golem","cave_spider",...local]:["wisp","scorpion","slime",...local,...local];
  }
  function lords(biome){return entries.filter(([,p])=>p.lord&&!p.leader&&p.regions.includes(biome)).map(([id])=>id)}
  function gazeProtection(guard,remaining){
    if(guard?.mirrorGuard&&!guard.broken)return "reflect";
    return remaining>0?"stoned":"petrify";
  }
  return {species,elementalKinds,pets,ambient,hostile,lords,gazeProtection,exterminationTools,finishFraction};
})();

