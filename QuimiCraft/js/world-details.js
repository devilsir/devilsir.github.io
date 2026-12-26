"use strict";

// Detalhes naturais do terreno: rochas, troncos caídos, rodas de cogumelos, círculos de pedra,
// campos floridos e acampamentos abandonados. Um por região de 36×36, sempre iguais na mesma semente.
globalThis.QuimiCraftWorldDetails=(()=>{
  const size=36,reach=6;
  const names={circle:"Círculo de pedras",camp:"Acampamento abandonado"};
  const forests=new Set(["floresta","taiga","floresta de sequoias","bosque de cerejeiras","bosque lilás","selva tropical","pântano","manguezal"]);
  const fields=new Set(["planície","planície florida","prado alpino","campina de aurora","bosque de cerejeiras","bosque lilás"]);
  const open=new Set(["planície","planície florida","prado alpino","campina de aurora","savana","tundra","chapadas ocres","taiga","floresta"]);
  const damp=new Set(["floresta","pântano","manguezal","selva tropical","bosque lilás","floresta de sequoias","bosque de cerejeiras","delta salobro"]);

  function create({B,hash,seed,terrain,biome,water,maxY,blocked,edited,trunkNear}){
    const salt=seed%947,cells=new Map(),kept=new Map();
    let ready=false,checked=-1;
    const roll=(cx,cz,n)=>hash(cx*3+n,cz*5-n,salt+n*7);
    const rockFor=land=>({"cânion calcário":B.LIMESTONE,"vulcânico":B.BASALT,"caldeira vítrea":B.BASALT,"chapadas ocres":B.OCHRE_STONE,
      "termas minerais":B.TRAVERTINE,tundra:B.SLATE,"fiordes glaciais":B.SLATE,montanha:B.GRANITE,taiga:B.GRANITE,badlands:B.OCHRE_STONE}[land]??B.STONE);
    const trunkFor=land=>({taiga:B.PINE_LOG,"floresta de sequoias":B.REDWOOD_LOG,manguezal:B.MANGROVE_LOG,"bosque de cerejeiras":B.CHERRY_LOG,
      "bosque lilás":B.JACARANDA_LOG,"selva tropical":B.PALM_LOG,savana:B.ACACIA_LOG}[land]??B.WOOD);
    const area=(x,z,pad)=>({left:x-pad,right:x+pad,front:z-pad,rear:z+pad});

    function level(x,z,radius,tolerance){
      const base=terrain(x,z);
      for(const [dx,dz] of [[radius,0],[-radius,0],[0,radius],[0,-radius],[radius,radius],[-radius,-radius],[radius,-radius],[-radius,radius]])
        if(Math.abs(terrain(x+dx,z+dz)-base)>tolerance)return false;
      return true;
    }

    const builders={
      boulder(site,put){
        const {x,z,h,land,r}=site,rock=rockFor(land),wide=1.5+r(1)*1.4,deep=1.4+r(2)*1.3,tall=1.2+r(3)*1.5,center=h+.4+r(4)*.5;
        for(let dx=-3;dx<=3;dx++)for(let dz=-3;dz<=3;dz++){
          const ground=terrain(x+dx,z+dz);
          let top=0;
          for(let y=Math.floor(center+tall);y>ground;y--){
            const d=(dx/wide)**2+(dz/deep)**2+((y-center)/tall)**2+(hash(x+dx,z+dz,y+salt)-.5)*.34;
            if(d<1){top=y;break}
          }
          // Preenche até o chão para a rocha nunca ficar suspensa.
          for(let y=ground+1;y<=top;y++)put(dx,dz,y,y===top&&damp.has(land)&&hash(x+dx,z+dz,salt+31)>.42?B.MOSS:rock);
        }
      },
      log(site,put){
        const {x,z,h,land,r}=site,along=r(1)>.5,length=4+Math.floor(r(2)*3),start=-Math.floor(length/2),trunk=trunkFor(land);
        for(let i=start;i<start+length;i++)if(terrain(x+(along?i:0),z+(along?0:i))!==h)return false;
        for(let i=start;i<start+length;i++){
          const dx=along?i:0,dz=along?0:i;
          put(dx,dz,h+1,trunk);
          if(hash(x+dx,z+dz,salt+13)>.70)put(dx,dz,h+2,land==="bosque lilás"?B.STAR_SHROOM:B.BLUE_MUSHROOM);
          const side=r(3)>.5?1:-1,fx=along?i:side,fz=along?side:i;
          if(hash(x+dx,z+dz,salt+17)>.62&&terrain(x+fx,z+fz)===h)put(fx,fz,h+1,B.FERN);
        }
      },
      ring(site,put){
        const {x,z,h,land}=site,glow=land==="bosque lilás"||land==="floresta de sequoias";
        for(let i=0;i<14;i++){
          const a=i*Math.PI/7,dx=Math.round(Math.cos(a)*3.3),dz=Math.round(Math.sin(a)*3.3),ground=terrain(x+dx,z+dz);
          if(Math.abs(ground-h)<=1)put(dx,dz,ground+1,glow&&i%2?B.STAR_SHROOM:B.BLUE_MUSHROOM);
        }
        put(0,0,h+1,B.LUMEN_FLOWER);
      },
      circle(site,put){
        const {x,z,h,land}=site,rock=rockFor(land)===B.STONE?B.SLATE:rockFor(land),count=8;
        for(let i=0;i<count;i++){
          const a=i*Math.PI*2/count,dx=Math.round(Math.cos(a)*4.6),dz=Math.round(Math.sin(a)*4.6),ground=terrain(x+dx,z+dz);
          const tall=hash(x+dx,z+dz,salt+3)>.22?2+Math.floor(hash(x+dx,z+dz,salt+5)*2):1;
          for(let y=ground+1;y<=ground+tall;y++)put(dx,dz,y,y===ground+tall&&hash(x+dx,z+dz,salt+7)>.6?B.MOSS:rock);
        }
        put(0,0,h+1,B.FIELDSTONE);put(0,0,h+2,B.AMETHYST);
      },
      meadow(site,put){
        const {x,z,h,land}=site,mix=land==="bosque lilás"?[B.LAVENDER,B.LAVENDER,B.WHITE_FLOWER]:land==="prado alpino"?[B.WHITE_FLOWER,B.BLUE_FLOWER,B.WHITE_FLOWER]:
          [B.POPPY,B.BLUE_FLOWER,B.WHITE_FLOWER,B.ORCHID];
        for(let dx=-reach;dx<=reach;dx++)for(let dz=-reach;dz<=reach;dz++){
          const gap=Math.hypot(dx,dz),chance=hash(x+dx,z+dz,salt+23);
          if(gap>reach||chance<.30+gap*.085)continue;
          const ground=terrain(x+dx,z+dz);
          // Manchas de cor: flores vizinhas tendem a ser da mesma espécie.
          if(Math.abs(ground-h)<=2)put(dx,dz,ground+1,mix[Math.floor(hash((x+dx)>>1,(z+dz)>>1,salt+29)*mix.length)]);
        }
      },
      camp(site,put){
        const {h,land,r}=site,trunk=trunkFor(land),flip=r(1)>.5?1:-1;
        for(const side of [-2,2])for(let y=1;y<=2;y++)put(side,-2*flip,h+y,trunk);
        for(let dx=-2;dx<=2;dx++)for(const dz of [-2,-1])put(dx,dz*flip,h+3,B.PLANK);
        put(0,-2*flip,h+1,B.CHEST);
        site.chest={x:site.x,y:h+1,z:site.z-2*flip};
        put(-1,2*flip,h+1,B.FURNACE);
        put(1,2*flip,h+1,trunk);put(2,2*flip,h+1,trunk);
        put(1,2*flip,h+2,B.TORCH);
      }
    };

    function choose(land,value){
      const options=[["boulder",2.6]];
      if(forests.has(land))options.push(["log",3.6],["ring",1.6]);
      if(fields.has(land))options.push(["meadow",2.8]);
      if(open.has(land))options.push(["circle",.9],["camp",1.2]);
      const total=options.reduce((sum,[,weight])=>sum+weight,0);
      let left=value*total;
      return options.find(([,weight])=>(left-=weight)<=0)?.[0]??"boulder";
    }
    const needs={boulder:[2,3],log:[1,0],ring:[3,1],circle:[5,2],meadow:[4,2],camp:[2,0]};

    function plan(cx,cz){
      if(roll(cx,cz,1)<.34)return null;
      // Testa alguns pontos da região; se o detalhe sorteado não couber em nenhum, tenta uma rocha.
      const span=size-2*reach-2,pinned=kept.get(cx+","+cz);
      for(let i=0;i<9;i++){
        if(pinned!==undefined&&pinned!==i)continue;
        const x=cx*size+reach+1+Math.floor(roll(cx,cz,20+i*2)*span),z=cz*size+reach+1+Math.floor(roll(cx,cz,21+i*2)*span),h=terrain(x,z);
        if(h<water+2||h>maxY-14)continue;
        const land=biome(x,z),kind=i<7?choose(land,roll(cx,cz,4)):"boulder",[radius,tolerance]=needs[kind];
        if(!level(x,z,radius,tolerance)||kind!=="meadow"&&trunkNear(x,z,kind==="boulder"||kind==="log"?2:4)||blocked(x,z,reach+3))continue;
        const site=place(cx,cz,x,z,h,land,kind,pinned===i);
        if(site)return Object.assign(site,{index:i});
      }
      return null;
    }
    function place(cx,cz,x,z,h,land,kind,pinned){
      const key=cx+","+cz;
      // Quem já construiu aqui não ganha uma rocha no meio da sala. Detalhes que já existiam antes da obra permanecem.
      if(!pinned&&edited(area(x,z,reach+5)))return null;
      const columns=new Map(),site={key,kind,x,z,h,land,name:names[kind]??null,columns,r:n=>roll(cx,cz,10+n)};
      const put=(dx,dz,y,id)=>{
        if(id===undefined||y<1||y>h+14||Math.abs(dx)>reach||Math.abs(dz)>reach)return;
        const at=(x+dx)+","+(z+dz);
        if(!columns.has(at))columns.set(at,{});
        columns.get(at)[y]=id;
      };
      return builders[kind](site,put)===false||!columns.size?null:site;
    }
    function cell(cx,cz){
      const key=cx+","+cz;
      if(!cells.has(key))cells.set(key,plan(cx,cz));
      return cells.get(key);
    }
    const column=(x,z)=>ready?cell(Math.floor(x/size),Math.floor(z/size))?.columns.get(x+","+z)??null:null;

    function near(x,z,distance){
      if(!ready)return [];
      const list=[];
      for(let cx=Math.floor((x-distance)/size);cx<=Math.floor((x+distance)/size);cx++)
        for(let cz=Math.floor((z-distance)/size);cz<=Math.floor((z+distance)/size);cz++){
          const site=cell(cx,cz);
          if(site&&Math.hypot(site.x-x,site.z-z)<=distance)list.push(site);
        }
      return list;
    }
    function find(key){
      if(!ready||!/^-?\d+,-?\d+$/.test(key))return null;
      return cell(...key.split(",").map(Number));
    }
    function chestAt(x,y,z){
      const site=ready?cell(Math.floor(x/size),Math.floor(z/size)):null,chest=site?.chest;
      return chest&&chest.x===x&&chest.y===y&&chest.z===z?site:null;
    }
    // Guarda só os detalhes que ganharam alguma obra por perto, com o ponto exato, para não sumirem nem
    // mudarem de lugar no próximo carregamento.
    const list=()=>[...kept].map(([key,index])=>key+","+index);
    function save(edits){
      if(edits===checked)return list();
      checked=edits;
      for(const [key,site] of cells)if(site&&!kept.has(key)&&edited(area(site.x,site.z,reach+5)))kept.set(key,site.index);
      return list();
    }
    return {column,near,find,chestAt,save,
      start(saved){
        cells.clear();kept.clear();checked=-1;
        for(const row of Array.isArray(saved)?saved:[]){
          const at=typeof row==="string"?/^(-?\d+,-?\d+),([0-8])$/.exec(row):null;
          if(at)kept.set(at[1],Number(at[2]));
        }
        ready=true;
      }};
  }
  return {create,names};
})();
