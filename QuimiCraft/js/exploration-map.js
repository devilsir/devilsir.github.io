"use strict";

globalThis.QuimiCraftExplorationMap=(()=>{
  const cellSize=8,revealRadius=3.4,limit=1_000_000;
  const cellAt=value=>Math.floor(value/cellSize);
  const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));

  function createSurvey(){
    const rows=new Map();
    let previousX,previousZ,total=0;

    function mark(z,first,last){
      const ranges=rows.get(z)??[];
      let index=0;
      while(index<ranges.length&&ranges[index][1]<first-1)index++;
      let end=index;
      while(end<ranges.length&&ranges[end][0]<=last+1){
        const [left,right]=ranges[end++];
        first=Math.min(first,left);
        last=Math.max(last,right);
        total-=right-left+1;
      }
      ranges.splice(index,end-index,[first,last]);
      rows.set(z,ranges);
      total+=last-first+1;
    }

    function reveal(x,z){
      if(!Number.isFinite(x)||!Number.isFinite(z))return;
      const cx=cellAt(x),cz=cellAt(z);
      if(Math.abs(cx)>limit-4||Math.abs(cz)>limit-4||cx===previousX&&cz===previousZ)return;
      previousX=cx;previousZ=cz;
      for(let dz=-3;dz<=3;dz++){
        const span=Math.floor(Math.sqrt(revealRadius**2-dz**2));
        mark(cz+dz,cx-span,cx+span);
      }
    }

    function known(x,z){
      return rows.get(z)?.some(([first,last])=>x>=first&&x<=last)??false;
    }

    function save(){
      return [...rows.entries()].sort(([a],[b])=>a-b).flatMap(([z,ranges])=>ranges.map(([first,last])=>[z,first,last]));
    }

    function load(records){
      rows.clear();total=0;previousX=previousZ=undefined;
      if(!Array.isArray(records))return;
      for(const row of records){
        if(!Array.isArray(row)||row.length!==3||!row.every(value=>Number.isSafeInteger(value)&&Math.abs(value)<=limit))continue;
        const [z,first,last]=row;
        if(last>=first)mark(z,first,last);
      }
    }

    return {reveal,known,save,load,count:()=>total};
  }

  function createWaypoints(survey){
    const points=new Map();
    let active=null,nextId=1;
    const validPoint=(x,z)=>Number.isFinite(x)&&Number.isFinite(z)&&survey.known(cellAt(x),cellAt(z));
    const title=(name,id)=>(typeof name==="string"?name.trim().slice(0,48):"")||"Marcador "+id;

    function create({x,z},name){
      if(!validPoint(x,z))return null;
      if(nextId===Number.MAX_SAFE_INTEGER)nextId=1;
      while(points.has(nextId))nextId++;
      const id=nextId++;
      const point={id,x,z,name:title(name,id)};
      points.set(id,point);
      active=id;
      return point;
    }

    function load(data){
      points.clear();active=null;nextId=1;
      if(!Array.isArray(data?.points))return;
      for(const point of data.points){
        if(!Number.isSafeInteger(point?.id)||point.id<1||point.id>=Number.MAX_SAFE_INTEGER||
          !validPoint(point.x,point.z)||points.has(point.id))continue;
        points.set(point.id,{id:point.id,x:point.x,z:point.z,name:title(point.name,point.id)});
        nextId=Math.max(nextId,point.id+1);
      }
      if(points.has(data.active))active=data.active;
    }

    return {
      create,load,validPoint,
      list:()=>[...points.values()],
      current:()=>points.get(active)??null,
      select(id){active=points.has(id)?id:null},
      remove(id){
        points.delete(id);
        if(active===id)active=null;
      },
      save:()=>({points:[...points.values()],active})
    };
  }

  function guideTo(point,position){
    const dx=point.x-position.x,dz=point.z-position.z;
    const bearing=Math.atan2(dx,-dz),turn=bearing+(position.yaw??0);
    const headings=["N","NE","L","SE","S","SO","O","NO"];
    const heading=headings[(Math.round(bearing/(Math.PI/4))+8)%8];
    return {angle:Math.atan2(Math.sin(turn),Math.cos(turn)),distance:Math.hypot(dx,dz),heading};
  }

  // Terreno desenhado em blocos de 16×16 células, 4×4 pontos por célula (um ponto a cada 2 blocos).
  // O mesmo desenho serve ao mapa e ao minimapa e é refinado aos poucos para não travar o jogo.
  function createAtlas(survey,{surface,height,water=0}){
    const span=16,detail=4,size=span*detail,pitch=cellSize/detail,limitTiles=360;
    const tiles=new Map();
    let wanted=[],cursor=0,uses=0,version=0;
    const grain=(x,z)=>{const n=Math.sin(x*127.1+z*311.7)*43758.5453;return n-Math.floor(n)};

    function tileAt(tx,tz,make){
      const key=tx+","+tz;
      let tile=tiles.get(key);
      if(!tile&&make){
        if(tiles.size>=limitTiles){
          const old=[...tiles.entries()].sort((a,b)=>a[1].used-b[1].used).slice(0,60);
          for(const [id] of old)tiles.delete(id);
        }
        const canvas=document.createElement("canvas");
        canvas.width=canvas.height=size;
        tile={canvas,context:canvas.getContext("2d"),level:new Uint8Array(span*span),edges:new Uint8Array(span*span),used:0};
        tiles.set(key,tile);
      }
      if(tile)tile.used=++uses;
      return tile;
    }
    const slot=(cx,cz)=>(cz-Math.floor(cz/span)*span)*span+(cx-Math.floor(cx/span)*span);
    const edgesOf=(cx,cz)=>(survey.known(cx-1,cz)?0:1)|(survey.known(cx+1,cz)?0:2)|(survey.known(cx,cz-1)?0:4)|(survey.known(cx,cz+1)?0:8);

    function paint(cx,cz,fine){
      const tile=tileAt(Math.floor(cx/span),Math.floor(cz/span),true),index=slot(cx,cz);
      const edges=edgesOf(cx,cz),image=tile.context.createImageData(detail,detail),data=image.data;
      const flat=fine?null:surface((cx+.5)*cellSize,(cz+.5)*cellSize);
      for(let j=0;j<detail;j++)for(let i=0;i<detail;i++){
        const x=(cx*detail+i+.5)*pitch,z=(cz*detail+j+.5)*pitch,point=flat??surface(x,z);
        let light=0;
        if(fine){
          light=(grain(Math.floor(x),Math.floor(z))-.5)*7;
          const west=height(x-pitch,z),north=height(x,z-pitch);
          if(point.wet){
            if(west>=water||north>=water||height(x+pitch,z)>=water||height(x,z+pitch)>=water)light+=30;
          }else{
            const here=point.height;
            light+=clamp((here-west)*.55+(here-north)*.8,-4,4)*8.5+clamp((here-34)*.8,-8,22);
            // Curva de nível a cada 8 blocos.
            if(Math.floor(here/8)!==Math.floor(west/8)||Math.floor(here/8)!==Math.floor(north/8))light-=17;
          }
        }
        let alpha=255;
        if(edges&1&&i===0||edges&2&&i===detail-1||edges&4&&j===0||edges&8&&j===detail-1)alpha=grain(x*3,z*5)>.42?120:58;
        else if(edges&1&&i===1||edges&2&&i===detail-2||edges&4&&j===1||edges&8&&j===detail-2)alpha=205;
        const at=(j*detail+i)*4;
        for(let k=0;k<3;k++)data[at+k]=clamp(point.color[k]+light,0,255);
        data[at+3]=alpha;
      }
      const lx=index%span,lz=(index-lx)/span;
      tile.context.putImageData(image,lx*detail,lz*detail);
      tile.level[index]=fine?2:1;tile.edges[index]=edges;
      version++;
    }

    // Lista o que falta na área visível, do centro para fora.
    function request(x,z,halfX,halfZ){
      const list=[],x0=Math.floor(x-halfX),x1=Math.ceil(x+halfX),z0=Math.floor(z-halfZ),z1=Math.ceil(z+halfZ);
      for(let cz=z0;cz<z1;cz++)for(let cx=x0;cx<x1;cx++){
        if(!survey.known(cx,cz))continue;
        const tile=tileAt(Math.floor(cx/span),Math.floor(cz/span),false),index=slot(cx,cz),level=tile?.level[index]??0;
        if(level===2&&tile.edges[index]===edgesOf(cx,cz))continue;
        list.push({cx,cz,level,gap:(cx-x)**2+(cz-z)**2});
      }
      wanted=list.sort((a,b)=>Math.min(a.level,1)-Math.min(b.level,1)||a.gap-b.gap);
      cursor=0;
      return list.length;
    }
    function work(budget){
      const start=performance.now();
      let done=0;
      while(cursor<wanted.length&&(done===0||performance.now()-start<budget)){
        const cell=wanted[cursor++];
        paint(cell.cx,cell.cz,cell.level>0);
        if(!cell.level)wanted.push({...cell,level:1});
        done++;
      }
      return done;
    }
    function draw(context,{x,z,zoom,width,height:tall}){
      const left=x-width/(2*zoom),top=z-tall/(2*zoom);
      context.imageSmoothingEnabled=zoom<detail*1.6;
      for(let tz=Math.floor(top/span);tz<=Math.floor((top+tall/zoom)/span);tz++)
        for(let tx=Math.floor(left/span);tx<=Math.floor((left+width/zoom)/span);tx++){
          const tile=tileAt(tx,tz,false);
          if(!tile)continue;
          const px=Math.round((tx*span-left)*zoom),py=Math.round((tz*span-top)*zoom);
          context.drawImage(tile.canvas,px,py,Math.round(((tx+1)*span-left)*zoom)-px,Math.round(((tz+1)*span-top)*zoom)-py);
        }
    }
    return {request,work,draw,pending:()=>wanted.length-cursor,version:()=>version,
      stale(){for(const tile of tiles.values())for(let i=0;i<tile.level.length;i++)if(tile.level[i]===2)tile.level[i]=1},
      clear(){tiles.clear();wanted=[];cursor=0}};
  }

  const iconColors={lab:"#7fe0d0",village:"#f0c987",cave:"#c79bff",fortress:"#ff9d76",lair:"#ff7d6b",rift:"#86c8ff",
    camp:"#f4b877",circle:"#b9cfd6",temple:"#f2dc8d",bed:"#ffb3c1",death:"#e6edf0",event:"#ffd84f",mount:"#a9e6a0"};
  // Símbolos desenhados à mão, em uma caixa de 14 pontos.
  const iconShapes={
    lab:c=>{c.moveTo(-1.6,-5);c.lineTo(-1.6,-1.4);c.lineTo(-4.8,4.6);c.lineTo(4.8,4.6);c.lineTo(1.6,-1.4);c.lineTo(1.6,-5);c.closePath()},
    village:c=>{c.moveTo(0,-5);c.lineTo(5,-.6);c.lineTo(3.6,-.6);c.lineTo(3.6,4.6);c.lineTo(-3.6,4.6);c.lineTo(-3.6,-.6);c.lineTo(-5,-.6);c.closePath()},
    cave:c=>{c.moveTo(-5,4.6);c.lineTo(-5,0);c.arc(0,0,5,Math.PI,0);c.lineTo(5,4.6);c.lineTo(2.4,4.6);c.lineTo(2.4,1.4);c.arc(0,1.4,2.4,0,Math.PI,true);c.lineTo(-2.4,4.6);c.closePath()},
    fortress:c=>{for(const [x,y] of [[-5,4.6],[-5,-4.6],[-2.8,-4.6],[-2.8,-2.4],[-1.1,-2.4],[-1.1,-4.6],[1.1,-4.6],[1.1,-2.4],[2.8,-2.4],[2.8,-4.6],[5,-4.6],[5,4.6]])c.lineTo(x,y);c.closePath()},
    lair:c=>{c.moveTo(-5,-4.6);c.lineTo(-1.7,-1.6);c.lineTo(1.7,-1.6);c.lineTo(5,-4.6);c.lineTo(3.4,2);c.lineTo(0,5);c.lineTo(-3.4,2);c.closePath()},
    rift:c=>{c.moveTo(0,-5.6);c.lineTo(3.6,0);c.lineTo(0,5.6);c.lineTo(-3.6,0);c.closePath()},
    camp:c=>{c.moveTo(0,-4.8);c.lineTo(5.6,4.4);c.lineTo(1.7,4.4);c.lineTo(0,.4);c.lineTo(-1.7,4.4);c.lineTo(-5.6,4.4);c.closePath()},
    circle:c=>{for(let i=0;i<6;i++){const a=i*Math.PI/3,x=Math.cos(a)*4.3,y=Math.sin(a)*4.3;c.moveTo(x+1.35,y);c.arc(x,y,1.35,0,Math.PI*2)}},
    temple:c=>{c.moveTo(0,-5);c.lineTo(5.2,4.6);c.lineTo(-5.2,4.6);c.closePath()},
    bed:c=>{c.rect(-5,-1.4,10,3.6);c.rect(-5,-4,1.7,8);c.rect(3.3,1.6,1.7,2.4)},
    death:c=>{for(const [x,y] of [[-5,-3.4],[-3.4,-5],[0,-1.6],[3.4,-5],[5,-3.4],[1.6,0],[5,3.4],[3.4,5],[0,1.6],[-3.4,5],[-5,3.4],[-1.6,0]])c.lineTo(x,y);c.closePath()},
    event:c=>{for(let i=0;i<10;i++){const r=i%2?2.4:5.8,a=i*Math.PI/5-Math.PI/2;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.closePath()},
    mount:c=>{c.arc(0,1.8,2.7,0,Math.PI*2);for(const [x,y] of [[-3.9,-1.7],[-1.4,-3.9],[1.4,-3.9],[3.9,-1.7]]){c.moveTo(x+1.35,y);c.arc(x,y,1.35,0,Math.PI*2)}}
  };
  function drawIcon(context,kind,px,py,scale=1){
    const shape=iconShapes[kind];
    context.save();
    context.translate(px,py);context.scale(scale,scale);
    context.beginPath();context.arc(0,0,8.6,0,Math.PI*2);
    context.fillStyle="#0d2028e8";context.fill();
    context.lineWidth=1.3;context.strokeStyle=iconColors[kind]??"#eac781";context.stroke();
    context.scale(.82,.82);context.beginPath();
    if(shape)shape(context);else context.rect(-3,-3,6,6);
    context.fillStyle=iconColors[kind]??"#eac781";context.fill("evenodd");
    context.restore();
  }
  function drawArrow(context,px,py,yaw,scale=1){
    context.save();
    context.translate(px,py);context.rotate(-yaw);context.scale(scale,scale);
    context.beginPath();context.moveTo(0,-9);context.lineTo(6,6);context.lineTo(0,3);context.lineTo(-6,6);context.closePath();
    context.lineWidth=2.4;context.strokeStyle="#10232b";context.stroke();
    context.fillStyle="#fff0b6";context.fill();
    context.restore();
  }
  function drawPulse(context,px,py,time,color,reach=26){
    const t=time*.00055%1;
    context.beginPath();context.arc(px,py,8+t*reach,0,Math.PI*2);
    context.globalAlpha=(1-t)*.75;context.lineWidth=2;context.strokeStyle=color;context.stroke();
    context.globalAlpha=1;
  }

  // Últimos passos do jogador nesta sessão.
  function createTrail(step=5,limitPoints=420){
    const points=[];
    return {
      add(x,z){
        const last=points.at(-1),gap=last?Math.hypot(x-last.x,z-last.z):Infinity;
        if(gap<step)return;
        points.push({x,z,jump:gap>60});
        if(points.length>limitPoints)points.shift();
      },
      list:()=>points,
      clear(){points.length=0}
    };
  }

  function createView(root,survey,{position,atlas,trail,landmarks,waypoints,onWaypointChange,portals=()=>[],onPortalSelect=()=>{},
    describe=()=>"",event=()=>null,options={},onOptionsChange=()=>{}}){
    const canvas=root.querySelector("canvas"),context=canvas.getContext("2d"),frame=canvas.parentElement;
    const location=root.querySelector("#mapLocation"),extent=root.querySelector("#mapExtent"),scale=root.querySelector("#mapScale");
    const waypointSelect=root.querySelector("#mapWaypointSelect"),newWaypoint=root.querySelector("#mapWaypointNew");
    const waypointCenter=root.querySelector("#mapWaypointCenter"),waypointRemove=root.querySelector("#mapWaypointRemove");
    const waypointStatus=root.querySelector("#mapWaypointStatus"),waypointActions=root.querySelector("#mapWaypointActions");
    const waypointForm=root.querySelector("#mapWaypointForm"),waypointName=root.querySelector("#mapWaypointName");
    const readout=root.querySelector("#mapReadout"),help=readout?.textContent??"";
    const calm=()=>document.documentElement.classList.contains("reduced-motion");
    let x=0,z=0,zoom=18,drag=null,pinch=null,open=false,width=0,height=0,placing=false,draft=null,displayedPoints=[],displayedPortals=[];
    let frameId=0,lastDraw=0,shownVersion=-1,fogPattern=null,hover=null;
    const activePointers=new Map();

    function syncWaypoints(){
      const current=waypoints.current();
      const list=waypoints.list().map(point=>new Option(point.name,String(point.id)));
      waypointSelect.replaceChildren(new Option("Sem destino",""),...list);
      waypointSelect.value=current?String(current.id):"";
      waypointSelect.disabled=list.length===0;
      waypointCenter.disabled=waypointRemove.disabled=!current;
      const here=position();
      waypointStatus.textContent=current?"Destino em X "+Math.floor(current.x)+" · Z "+Math.floor(current.z)+" · "+
        Math.round(Math.hypot(current.x-here.x,current.z-here.z))+" m daqui":
        list.length?"Selecione um marcador para guiar a viagem.":"Nenhum marcador salvo.";
    }

    function cancelPlacement(){
      if(!placing&&!draft)return false;
      placing=false;draft=null;
      waypointForm.hidden=true;waypointActions.hidden=false;
      newWaypoint.hidden=false;
      newWaypoint.textContent="Novo marcador";
      canvas.classList.remove("map-placing");
      syncWaypoints();draw();
      return true;
    }

    function changeDestination(id){
      waypoints.select(id);
      syncWaypoints();draw();onWaypointChange();
    }
    const toWorld=(px,py)=>({x:(x+(px-width/2)/zoom)*cellSize,z:(z+(py-height/2)/zoom)*cellSize});

    function markHere(px,py){
      if(draft)return;
      if(!placing){
        const portal=displayedPortals.find(point=>Math.hypot(px-point.px,py-point.py)<11);
        if(portal){onPortalSelect(portal.id);draw();return}
        const hit=displayedPoints.find(point=>Math.hypot(px-point.px,py-point.py)<15);
        if(hit)changeDestination(hit.id);
        return;
      }
      const at=toWorld(px,py),spot={x:Math.floor(at.x)+.5,z:Math.floor(at.z)+.5};
      if(!waypoints.validPoint(spot.x,spot.z)){
        waypointStatus.textContent="Escolha um ponto numa área explorada.";
        return;
      }
      draft=spot;placing=false;
      canvas.classList.remove("map-placing");
      newWaypoint.hidden=true;
      waypointActions.hidden=true;waypointForm.hidden=false;
      waypointStatus.textContent="Novo marcador em X "+Math.floor(spot.x)+" · Z "+Math.floor(spot.z);
      waypointName.value="";waypointName.focus();draw();
    }

    function drawFog(){
      if(!fogPattern){
        const tile=document.createElement("canvas");tile.width=tile.height=14;
        const c=tile.getContext("2d");
        c.fillStyle="#182c35";c.fillRect(0,0,14,14);
        c.strokeStyle="#20383f";c.lineWidth=1;c.beginPath();c.moveTo(-2,16);c.lineTo(16,-2);c.stroke();
        fogPattern=context.createPattern(tile,"repeat");
      }
      context.fillStyle=fogPattern;context.fillRect(0,0,width,height);
    }

    function draw(request=true){
      if(!open||!context)return;
      const box=frame.getBoundingClientRect();
      width=Math.floor(box.width);height=Math.floor(box.height);
      if(!width||!height)return;
      const density=Math.min(2,window.devicePixelRatio||1),w=Math.round(width*density),h=Math.round(height*density);
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;fogPattern=null}
      context.setTransform(density,0,0,density,0,0);
      if(request)atlas.request(x,z,width/(2*zoom)+1,height/(2*zoom)+1);
      lastDraw=performance.now();shownVersion=atlas.version();
      drawFog();
      atlas.draw(context,{x,z,zoom,width,height});
      const left=x-width/(2*zoom),top=z-height/(2*zoom),lastX=Math.ceil(left+width/zoom),lastZ=Math.ceil(top+height/zoom);
      const toScreen=point=>[(point.x/cellSize-left)*zoom,(point.z/cellSize-top)*zoom];
      if(options.grid!==false){
        context.strokeStyle="#d5e6df1f";context.lineWidth=1;
        context.beginPath();
        const step=zoom<5?16:8;
        for(let i=Math.ceil(left/step)*step;i<lastX;i+=step){
          const px=Math.round((i-left)*zoom)+.5;context.moveTo(px,0);context.lineTo(px,height);
        }
        for(let i=Math.ceil(top/step)*step;i<lastZ;i+=step){
          const py=Math.round((i-top)*zoom)+.5;context.moveTo(0,py);context.lineTo(width,py);
        }
        context.stroke();
      }
      if(options.trail!==false&&trail){
        context.beginPath();
        for(const point of trail.list()){
          const [px,py]=toScreen(point);
          if(point.jump)context.moveTo(px,py);else context.lineTo(px,py);
        }
        context.setLineDash([2,5]);context.lineCap="round";context.lineWidth=2.4;
        context.strokeStyle="#fff3c7b8";context.stroke();context.setLineDash([]);
      }
      context.font="600 12px system-ui";
      context.textBaseline="middle";
      const player=position(),[playerX,playerY]=toScreen(player);
      // Áreas já ocupadas: o jogador e os botões do canto.
      const taken=[[playerX-9,playerY-9,18,18],[width-236,height-58,236,58]],active=event();
      for(const spot of active?[{...active,kind:"event",always:true},...landmarks()]:landmarks()){
        if(!spot.always&&(options.places===false||!survey.known(cellAt(spot.x),cellAt(spot.z))))continue;
        const [px,py]=toScreen(spot);
        if(px<-9||px>width+9||py<-9||py>height+9)continue;
        if(spot.kind==="event"&&!calm())drawPulse(context,px,py,performance.now(),spot.color??iconColors.event);
        drawIcon(context,spot.kind,px,py,spot.kind==="event"?1.1:zoom<5?.8:1);
        if(zoom<5)continue;
        // O nome vai para o primeiro lado livre; se todos estiverem ocupados, só o ícone aparece.
        const size=Math.min(context.measureText(spot.name).width,width-12);
        const place=[[px+12,py],[px-12-size,py],[px-size/2,py+17],[px-size/2,py-17]].map(([tx,ty])=>[clamp(tx,6,Math.max(6,width-6-size)),ty])
          .find(([tx,ty])=>ty>8&&ty<height-8&&!taken.some(([bx,by,bw,bh])=>tx<bx+bw&&tx+size>bx&&ty-8<by+bh&&ty+8>by));
        if(!place)continue;
        taken.push([place[0],place[1]-8,size,16]);
        context.textAlign="left";
        context.lineWidth=3;context.strokeStyle="#172b30";context.strokeText(spot.name,place[0],place[1],width-12);
        context.fillStyle="#fff4db";context.fillText(spot.name,place[0],place[1],width-12);
      }
      context.textAlign="left";
      const current=waypoints.current();
      const points=waypoints.list().sort((a,b)=>Number(b.id===current?.id)-Number(a.id===current?.id));
      displayedPoints=[];
      if(current){
        const [px,py]=toScreen(current);
        context.beginPath();context.moveTo(playerX,playerY);context.lineTo(px,py);
        context.setLineDash([7,6]);context.lineWidth=1.6;context.strokeStyle="#f7c76799";context.stroke();context.setLineDash([]);
      }
      for(const point of points){
        const [px,py]=toScreen(point);
        if(px<-15||py<-15||px>width+15||py>height+15)continue;
        displayedPoints.push({id:point.id,px,py:py-6});
      }
      for(const point of [...displayedPoints].reverse())drawPin(point.px,point.py+6,point.id===current?.id);
      if(draft)drawPin(...toScreen(draft),true);
      displayedPortals=[];
      for(const portal of portals()){
        const [px,py]=toScreen(portal);
        if(px<-12||py<-12||px>width+12||py>height+12)continue;
        displayedPortals.push({id:portal.id,px,py});
        context.beginPath();context.moveTo(px,py-9);context.lineTo(px+8,py);context.lineTo(px,py+9);context.lineTo(px-8,py);context.closePath();
        context.fillStyle=portal.selected?"#fff4c2":"#9f92ff";context.fill();
        context.lineWidth=2;context.strokeStyle="#251d49";context.stroke();
      }
      drawArrow(context,playerX,playerY,player.yaw);
      const meters=zoom<4?256:zoom<8?128:zoom<15?64:32;
      scale.textContent=meters+" m";
      scale.style.width=Math.round(meters/cellSize*zoom)+"px";
    }

    function drawPin(px,py,active){
      context.beginPath();
      context.moveTo(px,py+1);
      context.lineTo(px-7,py-7);
      context.arc(px,py-9,7,Math.PI*.91,Math.PI*.09);
      context.closePath();
      context.lineWidth=active?2:1.35;context.strokeStyle="#10242c";
      context.fillStyle=active?"#f7c767":"#73dad0";context.fill();context.stroke();
      context.beginPath();context.arc(px,py-9,2.15,0,Math.PI*2);
      context.fillStyle="#183539";context.fill();
    }

    // Enquanto o mapa está aberto, refina o terreno em fatias curtas e redesenha só quando algo mudou.
    function loop(now){
      if(!open)return;
      frameId=requestAnimationFrame(loop);
      if(atlas.pending())atlas.work(7);
      const changed=atlas.version()!==shownVersion,pulsing=!calm()&&!!event();
      if(changed&&now-lastDraw>70||pulsing&&now-lastDraw>50)draw(false);
    }

    function center(){
      const player=position();x=player.x/cellSize;z=player.z/cellSize;draw();
    }

    function magnify(factor,px=width/2,py=height/2){
      const next=clamp(zoom*factor,2.25,34);
      x+=(px-width/2)*(1/zoom-1/next);
      z+=(py-height/2)*(1/zoom-1/next);
      zoom=next;draw();
    }

    function updateReadout(px,py){
      if(!readout)return;
      if(px===undefined){hover=null;readout.textContent=help;return}
      const at=toWorld(px,py),cx=cellAt(at.x),cz=cellAt(at.z),key=Math.floor(at.x)+","+Math.floor(at.z);
      if(hover===key)return;
      hover=key;
      const known=survey.known(cx,cz),here=position(),gap=Math.round(Math.hypot(at.x-here.x,at.z-here.z));
      readout.textContent="X "+Math.floor(at.x)+" · Z "+Math.floor(at.z)+" · "+gap+" m · "+(known?describe(at.x,at.z):"Inexplorado");
    }

    new ResizeObserver(()=>draw()).observe(frame);
    root.querySelector("#mapZoomIn").onclick=()=>magnify(1.4);
    root.querySelector("#mapZoomOut").onclick=()=>magnify(1/1.4);
    root.querySelector("#mapCenter").onclick=center;
    for(const input of root.querySelectorAll("[data-map-option]")){
      const key=input.dataset.mapOption;
      input.checked=options[key]!==false;
      input.onchange=()=>{options[key]=input.checked;onOptionsChange(options);draw()};
    }
    newWaypoint.onclick=()=>{
      if(cancelPlacement())return;
      placing=true;newWaypoint.textContent="Cancelar";
      canvas.classList.add("map-placing");canvas.focus();
      waypointStatus.textContent="Clique ou toque numa área explorada. No teclado, mova o mapa e pressione Enter para marcar o centro.";
    };
    waypointSelect.onchange=()=>changeDestination(Number(waypointSelect.value)||null);
    waypointCenter.onclick=()=>{
      const point=waypoints.current();
      if(point){x=point.x/cellSize;z=point.z/cellSize;draw()}
    };
    waypointRemove.onclick=()=>{
      const point=waypoints.current();
      if(!point)return;
      waypoints.remove(point.id);
      syncWaypoints();draw();onWaypointChange();
      waypointStatus.textContent="Marcador removido.";
    };
    root.querySelector("#mapWaypointCancel").onclick=()=>{cancelPlacement();newWaypoint.focus()};
    waypointForm.onsubmit=submit=>{
      submit.preventDefault();
      if(!draft||!waypoints.create(draft,waypointName.value))return;
      cancelPlacement();
      onWaypointChange();waypointSelect.focus();
    };
    function pinchState(){
      const pts=[...activePointers.values()];
      if(pts.length<2)return null;
      const [a,b]=pts;
      return {dist:Math.hypot(b.x-a.x,b.y-a.y),midX:(a.x+b.x)/2,midY:(a.y+b.y)/2};
    }
    canvas.addEventListener("pointerdown",event=>{
      if(event.button!==0&&event.pointerType==="mouse")return;
      canvas.focus();canvas.setPointerCapture?.(event.pointerId);
      activePointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
      if(activePointers.size===2){
        drag=null;
        pinch=pinchState();
      }else if(activePointers.size===1){
        pinch=null;
        drag={id:event.pointerId,x:event.clientX,z:event.clientY,moved:false};
      }
    });
    canvas.addEventListener("pointermove",event=>{
      if(event.pointerType==="mouse"&&!drag?.moved)updateReadout(event.offsetX,event.offsetY);
      if(activePointers.has(event.pointerId)){
        activePointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
      }
      if(activePointers.size>=2){
        const next=pinchState();
        if(pinch&&next&&pinch.dist>8&&next.dist>8){
          const rect=canvas.getBoundingClientRect();
          const factor=next.dist/pinch.dist;
          x+=(pinch.midX-next.midX)/zoom;
          z+=(pinch.midY-next.midY)/zoom;
          if(Math.abs(factor-1)>.005)magnify(factor,next.midX-rect.left,next.midY-rect.top);
          else draw();
        }
        pinch=next;
        return;
      }
      if(drag?.id!==event.pointerId)return;
      if(!drag.moved&&Math.hypot(drag.x-event.clientX,drag.z-event.clientY)<5)return;
      drag.moved=true;
      x+=(drag.x-event.clientX)/zoom;z+=(drag.z-event.clientY)/zoom;
      drag.x=event.clientX;drag.z=event.clientY;draw();
    });
    function releasePointer(event,allowTap){
      activePointers.delete(event.pointerId);
      if(activePointers.size<2)pinch=null;
      if(allowTap&&drag?.id===event.pointerId&&!drag.moved&&activePointers.size===0){
        const rect=canvas.getBoundingClientRect();
        markHere(event.clientX-rect.left,event.clientY-rect.top);
      }
      if(drag?.id===event.pointerId)drag=null;
    }
    canvas.addEventListener("pointerup",event=>releasePointer(event,true));
    canvas.addEventListener("pointercancel",event=>releasePointer(event,false));
    canvas.addEventListener("lostpointercapture",event=>releasePointer(event,false));
    canvas.addEventListener("pointerleave",()=>updateReadout());
    canvas.addEventListener("wheel",event=>{
      event.preventDefault();magnify(event.deltaY<0?1.19:1/1.19,event.offsetX,event.offsetY);
    },{passive:false});
    canvas.addEventListener("keydown",event=>{
      const arrows={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]},offset=arrows[event.key];
      if(offset){event.preventDefault();x+=offset[0]*28/zoom;z+=offset[1]*28/zoom;draw()}
      else if(["+","=","-"].includes(event.key)){event.preventDefault();magnify(event.key==="-"?1/1.4:1.4)}
      else if(placing&&event.key==="Enter"){event.preventDefault();markHere(width/2,height/2)}
    });
    root.addEventListener("keydown",event=>{
      if(event.key!=="Tab")return;
      const controls=[...root.querySelectorAll("button, canvas, input, select")].filter(control=>!control.disabled&&!control.closest("[hidden]"));
      const first=controls[0],last=controls.at(-1);
      if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
      else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
    });

    return {
      open(){
        open=true;atlas.stale();
        const player=position();
        location.textContent=player.biome+" · X "+Math.floor(player.x)+" · Z "+Math.floor(player.z);
        extent.textContent=new Intl.NumberFormat("pt-BR").format(survey.count()*cellSize**2)+" m² mapeados";
        syncWaypoints();center();canvas.focus();
        cancelAnimationFrame(frameId);frameId=requestAnimationFrame(loop);
      },
      cancelPlacement,
      refresh(){atlas.stale();draw()},
      centerPoint(px,pz){x=px/cellSize;z=pz/cellSize;draw()},
      close(){open=false;cancelAnimationFrame(frameId);drag=null;pinch=null;activePointers.clear();cancelPlacement();updateReadout()}
    };
  }

  // Minimapa redondo do canto da tela, sempre com o norte para cima.
  function createMinimap(canvas,{atlas,position,landmarks,waypoints,creatures,event,zoom=9}){
    const context=canvas.getContext("2d");
    let next=0,shown=false;
    function draw(now){
      const size=canvas.clientWidth||132,density=Math.min(2,window.devicePixelRatio||1),pixels=Math.round(size*density);
      if(canvas.width!==pixels)canvas.width=canvas.height=pixels;
      const player=position(),x=player.x/cellSize,z=player.z/cellSize,half=size/2,rim=half-9;
      atlas.request(x,z,half/zoom+1,half/zoom+1);
      atlas.work(1.6);
      context.setTransform(density,0,0,density,0,0);
      context.clearRect(0,0,size,size);
      context.save();
      context.beginPath();context.arc(half,half,half-2,0,Math.PI*2);context.clip();
      context.fillStyle="#182c35";context.fillRect(0,0,size,size);
      atlas.draw(context,{x,z,zoom,width:size,height:size});
      const place=(point,stick)=>{
        let dx=(point.x/cellSize-x)*zoom,dz=(point.z/cellSize-z)*zoom;
        const gap=Math.hypot(dx,dz);
        if(gap>rim){if(!stick)return null;dx*=rim/gap;dz*=rim/gap}
        return [half+dx,half+dz];
      };
      for(const {x:px,z:pz,color,size:dot=2.2} of creatures()){
        const at=place({x:px,z:pz},false);
        if(!at)continue;
        context.beginPath();context.arc(at[0],at[1],dot,0,Math.PI*2);
        context.fillStyle=color;context.fill();context.lineWidth=1;context.strokeStyle="#0b1b22c0";context.stroke();
      }
      for(const spot of landmarks()){
        const at=place(spot,false);
        if(at)drawIcon(context,spot.kind,at[0],at[1],.68);
      }
      const current=waypoints.current(),active=event();
      if(current){
        const [px,py]=place(current,true);
        context.beginPath();context.arc(px,py,4.4,0,Math.PI*2);context.fillStyle="#f7c767";context.fill();
        context.lineWidth=1.6;context.strokeStyle="#10242c";context.stroke();
      }
      if(active){const [px,py]=place(active,true);drawIcon(context,"event",px,py,.8)}
      context.restore();
      drawArrow(context,half,half,player.yaw,.72);
      context.beginPath();context.arc(half,half,half-1.5,0,Math.PI*2);
      context.lineWidth=2.5;context.strokeStyle="#0c2028";context.stroke();
      context.lineWidth=1;context.strokeStyle="#9fc4bd8c";context.stroke();
      context.font="700 10px system-ui";context.textAlign="center";context.textBaseline="middle";
      context.lineWidth=3;context.strokeStyle="#10232b";context.strokeText("N",half,9);
      context.fillStyle="#ffe7ac";context.fillText("N",half,9);
    }
    return {
      tick(now,visible){
        if(shown!==visible){shown=visible;canvas.parentElement.hidden=!visible;next=0}
        if(!visible||now<next)return;
        next=now+190;
        draw(now);
      }
    };
  }

  return {createSurvey,createWaypoints,guideTo,createAtlas,createTrail,createView,createMinimap,iconColors};
})();
