"use strict";

globalThis.QuimiCraftConclave=(()=>{
  const caveName="Gruta do Silêncio",sword="limiar_polar";
  const limits={recruits:5,thralls:4,essence:100};
  const rites={raise:{name:"Ressurreição",essence:12,mana:24},bind:{name:"Domínio permanente",essence:24,mana:35},
    channel:{name:"Canalizar energia",essence:18,mana:0}};
  const guardians=[{type:"scourge_vanguard",u:-2,v:9},{type:"scourge_necromancer",u:2,v:13}];
  const coord=value=>Number.isSafeInteger(value)&&Math.abs(value)<8_000_000;
  const title=(value,fallback="")=>typeof value==="string"?value.trim().slice(0,40)||fallback:fallback;
  const portalId=({x,y,z})=>`${x}|${y}|${z}`;

  function create(){
    const portals=new Map(),companions=new Map();
    let clan="",essence=0,bladeFound=false,lichDefeated=false,nextThrall=1;
    const count=kind=>[...companions.values()].filter(member=>member.kind===kind).length;

    function addPortal(portal){
      const {x,y,z}=portal,id=portalId(portal);
      if(![x,y,z].every(coord)||y<1||y>=96||portals.has(id))return null;
      const entry={id,x,y,z,name:title(portal.name,"Teleporte")};
      portals.set(id,entry);
      return entry;
    }

    function addCompanion(member){
      const {id,kind,type}=member;
      if(typeof id!=="string"||id.length>160||companions.has(id)||typeof type!=="string"||
        !["recruit","thrall"].includes(kind)||count(kind)>=limits[kind==="recruit"?"recruits":"thralls"])return null;
      const entry={id,kind,type,name:title(member.name,type),order:typeof member.order==="string"?member.order:null};
      companions.set(id,entry);
      return entry;
    }

    function load(data,validType){
      portals.clear();companions.clear();
      clan=title(data?.clan);essence=Number.isSafeInteger(data?.essence)?Math.min(limits.essence,Math.max(0,data.essence)):0;
      bladeFound=data?.bladeFound===true;lichDefeated=data?.lichDefeated===true;nextThrall=1;
      if(Array.isArray(data?.portals))for(const portal of data.portals)if(portal)addPortal(portal);
      if(Array.isArray(data?.companions))for(const member of data.companions){
        if(!member||!validType(member.type,member.kind)||member.kind==="recruit"&&!clan||member.kind==="thrall"&&!bladeFound)continue;
        addCompanion(member);
      }
    }

    return {portals,companions,count,load,addPortal,addCompanion,
      bind(type,name){
        while(companions.has("cadaver:"+nextThrall))nextThrall++;
        return addCompanion({id:"cadaver:"+nextThrall++,kind:"thrall",type,name});
      },
      found(name){if(clan||!title(name))return false;clan=title(name);return true},
      get clan(){return clan},get essence(){return essence},get bladeFound(){return bladeFound},get lichDefeated(){return lichDefeated},
      absorb(amount){const gained=Math.max(0,Math.min(limits.essence-essence,amount));essence+=gained;return gained},
      spend(amount){if(essence<amount)return false;essence-=amount;return true},
      claimBlade(){bladeFound=true},defeatLich(){lichDefeated=true},
      save:()=>({clan,essence,bladeFound,lichDefeated,portals:[...portals.values()],companions:[...companions.values()]})
    };
  }

  function createCave({B,origin,terrain,blocked,seed,water}){
    const directions=[[0,1],[1,0],[0,-1],[-1,0]];
    let anchor;
    for(const distance of [82,110,144,184,232,290,365]){
      for(let i=0;i<16;i++){
        const angle=(i+seed%16)*Math.PI/8;
        const x=Math.round(origin.x+Math.sin(angle)*distance),z=Math.round(origin.z+Math.cos(angle)*distance);
        const [dx,dz]=directions[Math.round(angle/(Math.PI/2))%4];
        const y=Math.max(water+2,terrain(x,z));
        if(y>73||terrain(x,z)<water-2||blocked(x+dx*9,z+dz*9))continue;
        anchor={x,y,z,dx,dz};break;
      }
      if(anchor)break;
    }
    if(!anchor)return null;
    const {x,y,z,dx,dz}=anchor,columns=new Map();
    const world=(u,v,h)=>({x:x+u*dz+v*dx,y:h,z:z-u*dx+v*dz});
    const floor=v=>y-Math.min(4,Math.max(0,Math.floor((v-2)/2)));
    for(let v=-2;v<=17;v++){
      const inner=v<6?2:4,base=floor(v);
      for(let u=-inner-1;u<=inner+1;u++){
        const pos=world(u,v,base),blocks=[];
        const outside=Math.abs(u)>inner||v===17,roof=base+(v<0?0:Math.abs(u)===inner?4:6);
        const top=Math.max(terrain(pos.x,pos.z)+7,roof+1);
        for(let h=base-2;h<=top;h++){
          if(h<base)blocks[h]=B.DEEPSTONE;
          else if(h===base)blocks[h]=v<0?B.SNOW:B.FROSTED_SOIL;
          else if(h<=roof&&(outside||h>=roof-1&&v>=0))blocks[h]=(u+v+h)%5===0?B.DEEPSTONE:B.ICE;
          else blocks[h]=B.AIR;
        }
        if(v>=2&&v<17&&v%4===2&&Math.abs(u)===inner)blocks[base+1]=B.GLOWSTONE;
        if(u===0&&v===15)blocks[base+1]=B.OBSIDIAN;
        columns.set(pos.x+","+pos.z,{blocks,top});
      }
    }
    const mouth=world(0,-1,y+1),altar=world(0,15,floor(15)+2),approach=world(0,13,floor(13)+1);
    const guards=guardians.map(({u,v,type},index)=>({...world(u,v,floor(v)+1),type,id:"conclave:guard:"+index}));
    return {mouth,altar,approach,guards,column:(x,z)=>columns.get(x+","+z)};
  }

  return {create,createCave,caveName,sword,limits,rites,portalId};
})();
