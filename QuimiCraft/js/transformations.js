"use strict";

globalThis.QuimiCraftTransformations=(()=>{
  const relics=["arminoth_dawn","arminoth_dusk"],templeName="Templo de Arminoth";
  const forms={
    demon:{name:"Demon Stealer",color:0xb7fa58,skills:[
      ["wing","Asas da Fenda",7,1,"Voe com Espaço e desça com Shift. O voo consome mana."],
      ["glaive","Dança das Duas Glaives",19,4,"Ataque em dois arcos ao redor do jogador."],
      ["beam","Raio Vil",29,9,"Atravesse inimigos dentro de um feixe de energia vil."],
      ["dash","Investida da Fenda",17,5,"Avance na direção da mira e queime quem cruzar o trajeto."],
      ["devour","Devorar Essências",0,8,"Absorva até três cadáveres próximos e converta parte da energia em vida."]
    ]},
    frost:{name:"Cavaleiro do Conclave Morto",color:0x99eaff,skills:[
      ["path","Caminho Gelado",20,14,"Congele temporariamente a superfície da água por onde passar."],
      ["frost","Fratura Glacial",21,6,"Lance gelo num cone, imobilizando os inimigos atingidos."],
      ["blight","Solo Profano",28,12,"Profane o chão na mira. A área causa dano e desacelera por 7 segundos."],
      ["blood","Colheita Rubra",24,10,"Drene a vida dos inimigos ao redor e ganhe proteção por 6 segundos."],
      ["command","Chamado do Ossário",25,14,"Ordene que os mortos ataquem o alvo na mira. Erga dois esqueletos se estiver sem servos."]
    ]}
  };

  function desertSite({origin,seed,biome,terrain,blocked,water}){
    const step=64,rotation=seed%8,arid=new Set(["chapadas ocres","badlands","savana","salinas","cânion calcário"]);
    let dunes=null,fallback=null;
    for(let ring=3;ring<=32;ring++){
      const perimeter=[];
      for(let i=-ring;i<ring;i++)perimeter.push([i,-ring],[ring,i],[-i,ring],[-ring,-i]);
      const offset=(rotation*ring*7)%perimeter.length;
      for(let i=0;i<perimeter.length;i++){
        const [dx,dz]=perimeter[(i+offset)%perimeter.length];
        const x=Math.round(origin.x+dx*step),z=Math.round(origin.z+dz*step);
        const localBiome=biome(x,z),desert=localBiome==="deserto",dry=arid.has(localBiome);
        if(!desert&&(dry?dunes:fallback))continue;
        const y=terrain(x,z+11);
        if(y<=water+1||y>78||Math.abs(terrain(x,z)-y)>6||blocked(x,z))continue;
        if(desert)return {x,y,z};
        if(dry)dunes={x,y,z};else fallback={x,y,z};
      }
    }
    return dunes??fallback;
  }

  function temple({B,terrain,site}){
    if(!site)return null;
    const {x,y,z}=site,columns=new Map();
    const make=(dx,dz)=>({x:x+dx,z:z+dz});
    for(let dz=-9;dz<=13;dz++)for(let dx=-9;dx<=9;dx++){
      const walk=dz>9;
      if(walk&&Math.abs(dx)>2)continue;
      const spot=make(dx,dz),blocks=[],edge=Math.abs(dx)===9||Math.abs(dz)===9;
      const entry=dz===9&&Math.abs(dx)<=1,split=dx===0&&dz<=-1;
      const pillar=(Math.abs(dx)===4||Math.abs(dx)===7)&&[2,6,-3].includes(dz);
      const height=walk?Math.min(y,terrain(spot.x,spot.z)):y;
      const top=Math.min(94,Math.max(walk?y+2:y+9,terrain(spot.x,spot.z)+6));
      for(let h=Math.min(height-2,terrain(spot.x,spot.z)-1);h<=top;h++){
        const level=h-height;
        let block=B.AIR;
        if(level<=0)block=level===0&&((dx+dz)%4===0||walk)?B.MARBLE:B.LIMESTONE;
        else if(!walk){
          if((edge&&!entry||pillar||split)&&level<=5)block=level===2?B.BRONZE_BLOCK:B.LIMESTONE;
          if(level>=6&&level<=8&&Math.abs(dx)<=15-level&&Math.abs(dz)<=15-level)block=level===6?B.MARBLE:B.SAND;
          if(entry&&level===4)block=B.BRONZE_BLOCK;
          if(Math.abs(dx)===5&&dz===-6&&level===1)block=B.OBSIDIAN;
          if(pillar&&level===4)block=B.GLOWSTONE;
        }
        blocks[h]=block;
      }
      columns.set(`${spot.x},${spot.z}`,{blocks,top});
    }
    return {site,mouth:{...make(0,11),y:Math.min(y,terrain(x,z+11))+1},
      relics:relics.map((id,i)=>({id,index:i,...make(i?5:-5,-6),y:y+2})),
      guards:["fel_guard","fel_inquisitor"].map((type,i)=>({id:"arminoth:guard:"+i,type,...make(i?5:-5,-3),y:y+1})),
      column(px,pz){return Math.abs(px-x)<=9&&pz>=z-9&&pz<=z+13?columns.get(`${px},${pz}`):undefined}};
  }

  return {forms,relics,templeName,desertSite,temple};
})();
