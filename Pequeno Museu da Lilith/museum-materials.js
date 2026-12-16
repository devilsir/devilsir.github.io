
import * as THREE from "three";

const maps = new Map();
export function materialDetail(kind) {
  if (maps.has(kind)) return maps.get(kind);
  const c = document.createElement("canvas");
  const w = c.width = 256, h = c.height = 256;
  const ctx = c.getContext("2d");
  let seed = 193414;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  function curve(x, y, dx, dy, stroke, line = 1) {
    ctx.strokeStyle = stroke; ctx.lineWidth = line;
    ctx.beginPath(); ctx.moveTo(x,y);
    ctx.bezierCurveTo(x+dx*.45,y+dy*.12,x+dx*.74,y+dy*.87,x+dx,y+dy);
    ctx.stroke();
  }
  ctx.fillStyle = {stone:"#bdb2b3", carpet:"#6d1e2b", leaves:"#8a9f73", velvet:"#b18a8d", moon:"#cbbca8"}[kind] || "#b2a1a0";
  ctx.fillRect(0,0,w,h);
  if (kind === "moon") {
    for (let i=0;i<110;i++) {
      const x = random()*w, y=random()*h, radius=1.5+random()**2*25;
      for (const u of [x-w,x,x+w]) {
        const g = ctx.createRadialGradient(u,y,0,u,y,radius);
        g.addColorStop(0,i%3?"rgba(62,65,69,.34)":"rgba(242,228,195,.34)");
        g.addColorStop(.8,"rgba(138,126,108,.18)"); g.addColorStop(1,"rgba(127,116,104,0)");
        ctx.fillStyle = g; ctx.fillRect(u-radius,y-radius,radius*2,radius*2);
      }
    }
  } else if (kind === "leaves") {
    for (let i=0;i<730;i++) {
      const x=random()*w,y=random()*h,size=2+random()*8;
      const angle=random()*Math.PI*2;
      const color=["#6d8553","#aabd85","#4d693d","#c5d098","#829868"][i%5];
      ctx.save(); ctx.translate(x,y);ctx.rotate(angle);
      ctx.fillStyle=color;ctx.globalAlpha=.62;
      ctx.beginPath();ctx.moveTo(-size,0);ctx.quadraticCurveTo(0,-size*.9,size,0);ctx.quadraticCurveTo(0,size*.78,-size,0);ctx.fill();
      ctx.strokeStyle="#b1c187";ctx.lineWidth=.48;ctx.beginPath();ctx.moveTo(-size,0);ctx.lineTo(size,0);ctx.stroke();
      ctx.restore();
    }
  } else if (kind === "carpet") {
    for (let q=0;q<2;q++) {
      const inset = 8+q*12;
      ctx.strokeStyle=q?"#a56b53":"#c79b64";ctx.lineWidth=q?1.3:2;
      ctx.strokeRect(inset,inset,w-2*inset,h-2*inset);
    }
    for (let y=34;y<h-25;y+=31) for(let x=37;x<w-25;x+=36) {
      const k=7+((x+y)%3);
      ctx.save();ctx.translate(x,y);
      for(let a=0;a<4;a++){
        ctx.rotate(Math.PI/2);
        curve(0,0,0,-k,"rgba(232,181,113,.58)",.83);
        curve(0,-k*.45,k*.6,-k*.48,"rgba(222,178,120,.57)",1);
        curve(0,-k*.45,-k*.6,-k*.48,"rgba(222,178,120,.57)",1);
      }
      ctx.restore();
    }
  } else if(kind === "stone"){
    for(let i=0;i<170;i++){
      const x=random()*w,y=random()*h,d=4+random()*48;
      const grad=ctx.createRadialGradient(x,y,0,x,y,d);
      grad.addColorStop(0,i%3?"rgba(77,61,67,.10)":"rgba(255,234,217,.18)");
      grad.addColorStop(1,"rgba(127,118,112,0)");ctx.fillStyle=grad;ctx.fillRect(x-d,y-d,d*2,d*2);
    }
    for(let i=0;i<36;i++){
      const x=random()*w,y=random()*h,len=10+random()*52;
      curve(x,y,len,len*.54,i%3?"rgba(247,219,197,.42)":"rgba(76,63,74,.26)",.45+random()*.95);
    }
  } else {
    for(let i=0;i<140;i++) {
      const x=random()*w,y=random()*h;
      curve(x,y,(random()-.5)*3,15+random()*28,i%2?"rgba(63,21,34,.12)":"rgba(246,213,207,.17)",.6+random());
    }
  }
  if(kind!=="moon"&&kind!=="leaves") for(let i=0;i<3800;i++){
    ctx.fillStyle=i%2?"rgba(28,18,14,.09)":"rgba(255,242,222,.10)";
    ctx.fillRect(random()*w,random()*h,1,1);
  }
  const map=new THREE.CanvasTexture(c);
  map.colorSpace=THREE.SRGBColorSpace;
  map.wrapS=kind==="carpet"?THREE.ClampToEdgeWrapping:THREE.RepeatWrapping;
  map.wrapT=kind==="carpet"?THREE.ClampToEdgeWrapping:THREE.RepeatWrapping;
  maps.set(kind,map);
  return map;
}

