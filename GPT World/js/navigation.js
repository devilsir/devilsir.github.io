// A rota do clique e a da bússola usam a mesma malha de colisão.
// Guardamos apenas as células do mapa atual. Os destinos podem se mover.
export class RouteGuide {
  constructor(world, step, canStand) {
    this.step = step;
    this.cols = Math.ceil(world.w / step);
    this.rows = Math.ceil(world.h / step);
    this.canStand = canStand;
    this.cells = new Int8Array(this.cols * this.rows);
    this.parent = new Int32Array(this.cells.length);
    this.queue = new Int32Array(this.cells.length);
  }

  clearLine(a, b) {
    const n = Math.ceil(Math.hypot(a.x-b.x, a.y-b.y) / 5);
    for (let i=1; i<=n; i++) {
      if (!this.canStand(a.x+(b.x-a.x)*i/n, a.y+(b.y-a.y)*i/n)) return false;
    }
    return true;
  }

  route(start, goal, frontier = null) {
    if (goal && this.clearLine(start, goal)) return [{x:goal.x,y:goal.y}];
    const {step, cols, rows, cells, queue, parent} = this;
    const point = k => ({x:(k%cols+.5)*step, y:(Math.floor(k/cols)+.5)*step});
    const valid = k => {
      if (!cells[k]) {
        const p = point(k);
        cells[k] = this.canStand(p.x,p.y) ? 1 : -1;
      }
      return cells[k] > 0;
    };
    parent.fill(-1);
    let head=0, tail=0, best=-1, minD=Infinity;
    const sx=Math.floor(start.x/step), sy=Math.floor(start.y/step);
    for (let y=sy-1;y<=sy+1;y++) for (let x=sx-1;x<=sx+1;x++) {
      const k=y*cols+x;
      if (x>=0 && y>=0 && x<cols && y<rows && valid(k) && this.clearLine(start,point(k))) {
        parent[k]=k;
        queue[tail++]=k;
      }
    }
    while (head<tail) {
      const k=queue[head++], p=point(k);
      if (frontier) {
        if (frontier(p)) { best=k; break; }
      } else {
        const d=(p.x-goal.x)**2+(p.y-goal.y)**2;
        if (d<minD) { best=k; minD=d; }
        if (d<=step*step*.51) break;
      }
      for (const delta of [1,-1,cols,-cols]) {
        const next=k+delta;
        if (next<0 || next>=cells.length || parent[next]!==-1 ||
            (Math.abs(delta)===1 && Math.abs(next%cols-k%cols)>1) || !valid(next)) continue;
        // Grades mais largas podem conter um obstáculo entre os centros.
        if (step>16 && !this.clearLine(p,point(next))) continue;
        parent[next]=k;
        queue[tail++]=next;
      }
    }
    if (best<0 || (!frontier && minD>96**2)) return [];
    const raw=[];
    for (let k=best;;k=parent[k]) {
      raw.push(point(k));
      if (parent[k]===k) break;
    }
    raw.reverse();
    if (goal && this.clearLine(raw.at(-1),goal)) raw.push({x:goal.x,y:goal.y});
    const path=[];
    let anchor=start;
    for (let i=0;i<raw.length;) {
      let end=Math.min(i+16,raw.length-1);
      while (end>i && !this.clearLine(anchor,raw[end])) end--;
      if (end===i && !this.clearLine(anchor,raw[i])) return [];
      path.push(anchor=raw[end]);
      i=end+1;
    }
    return path;
  }

  direction(start, goal, frontier=null) {
    const previous=this.previous;
    if (previous && previous.goal===goal && previous.path.length && 
        (!goal || Math.hypot(goal.x-previous.gx,goal.y-previous.gy)<48) &&
        Math.hypot(start.x-previous.x,start.y-previous.y)>40) {
      // Reuse the route while the next turn is still in sight.
      const next=previous.path[0];
      if (this.clearLine(start,next) && Math.hypot(start.x-next.x,start.y-next.y) <
          Math.hypot(previous.x-next.x,previous.y-next.y)) {
        previous.x=start.x;previous.y=start.y;
      }
    }
    if (!previous || previous.goal!==goal ||
        Math.hypot(start.x-previous.x,start.y-previous.y)>64 ||
        (goal && Math.hypot(goal.x-previous.gx,goal.y-previous.gy)>48)) {
      this.previous={...start,goal,gx:goal?.x,gy:goal?.y,path:this.route(start,goal,frontier)};
    }
    const path=this.previous.path;
    while (path.length>1 && Math.hypot(start.x-path[0].x,start.y-path[0].y)<16) path.shift();
    return path[0];
  }
}

export function drawGuideArrow(ctx, camera, player, next, color) {
  if (!next) return;
  const angle=Math.atan2(next.y-player.y,next.x-player.x);
  const dx=Math.cos(angle), dy=Math.sin(angle);
  // Keep the tip outside the body even when heading straight up.
  const r=58 + Math.max(0,-dy)*10;
  const x=player.x-camera.x+r*dx, y=player.y-camera.y-32+r*dy;
  ctx.save();
  ctx.translate(Math.max(16,Math.min(ctx.canvas.width-16,x)),Math.max(16,Math.min(ctx.canvas.height-16,y)));
  ctx.rotate(angle);
  ctx.fillStyle=color;
  ctx.strokeStyle="#170e24";
  ctx.lineJoin="round";
  ctx.lineWidth=3;
  ctx.beginPath();
  ctx.moveTo(13,0); ctx.lineTo(-8,-9); ctx.lineTo(-4,0); ctx.lineTo(-8,9);
  ctx.closePath(); ctx.stroke(); ctx.fill();
  ctx.restore();
}
