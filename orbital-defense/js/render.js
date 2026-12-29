/* Desenho do campo e do menu. Lê o estado do jogo e nunca o modifica. */
const Field=(()=>{
 const ctx=canvas.getContext('2d'),skyCanvas=$('skyCanvas'),VIEW={x:0,w:W,y:52,h:616}
 const f={ctx,s:1,ox:0,oy:0,w:1,h:1,dpr:1,resize,toClient,fromClient,px:v=>v/f.s}
 // O campo ocupa o espaço que sobra entre o topo e o baralho, seja qual for a tela.
 function resize(){
  const w=innerWidth,h=innerHeight,hud=document.querySelector('.hud').getBoundingClientRect(),dock=document.querySelector('.dock').getBoundingClientRect()
  const side=dock.height>h*.7,top=hud.height?hud.bottom:0,right=side&&dock.width?dock.left:w,bottom=!side&&dock.height?dock.top:h
  f.dpr=Math.min(devicePixelRatio||1,1.5);f.w=w;f.h=h
  if(canvas.width!==Math.round(w*f.dpr)||canvas.height!==Math.round(h*f.dpr)){canvas.width=Math.round(w*f.dpr);canvas.height=Math.round(h*f.dpr)}
  f.s=Math.max(.2,Math.min(right/VIEW.w,(bottom-top)/VIEW.h));f.ox=(right-VIEW.w*f.s)/2;f.oy=top+((bottom-top)-VIEW.h*f.s)/2-VIEW.y*f.s
  document.documentElement.style.setProperty('--dock',(side?0:Math.round(dock.height))+'px');Render.invalidate()
 }
 function toClient(x,y){return {x:f.ox+x*f.s,y:f.oy+y*f.s}}
 function fromClient(x,y){return {x:(x-f.ox)/f.s,y:(y-f.oy)/f.s}}
 f.skyCanvas=skyCanvas;return f
})()

const Render=(()=>{
 let g=Field.ctx;const TAU=Math.PI*2,{sin,cos,min,max,abs}=Math
 const born=new Map(),reduced=()=>Progress.data.settings.reduced
 let clock=0,real=0,skyKey='',skyBase=null,skyBaseKey='',flyers=[],orrery=0,wedges=[],sunHealth=1
 const easeOut=t=>1-Math.pow(1-t,3),back=t=>{const c=1.9,u=t-1;return 1+(c+1)*u*u*u+c*u*u}
 const blit=(img,x,y,w,h=w)=>{if(img)g.drawImage(img,x-w/2,y-h/2,w,h)}
 const add=()=>{g.globalCompositeOperation='lighter'},normal=()=>{g.globalCompositeOperation='source-over';g.globalAlpha=1}
 const glow=(color,x,y,size,a)=>{g.globalAlpha=a;blit(Art.glow(color),x,y,size)}
 const age=id=>{if(!born.has(id))born.set(id,real);return real-born.get(id)}

 /* ---------- fundo: nebulosa e rotas, pintadas só quando mudam ---------- */
 function sky(){
  const menu=Session.visible,w=Math.round(Field.w),h=Math.round(Field.h),base=`${menu?0:waveIndex}|${w}|${h}`,key=menu?base+'|menu':`${base}|${openLanes()}|${orbitConfig.e}|${Field.s}|${Field.ox}|${Field.oy}`
  if(key===skyKey)return;skyKey=key
  if(base!==skyBaseKey){skyBaseKey=base;skyBase=Art.sky(w,h,menu?0:waveIndex)}
  const c=Field.skyCanvas;c.width=w;c.height=h;const p=c.getContext('2d');p.drawImage(skyBase,0,0);if(menu)return
  p.setTransform(Field.s,0,0,Field.s,Field.ox,Field.oy)
  const open=openLanes(),end=(w-Field.ox)/Field.s+20
  for(let lane=0;lane<5;lane++){
   const on=open.includes(lane),fade=p.createLinearGradient(170,0,end,0);fade.addColorStop(0,'rgba(233,211,160,0)');fade.addColorStop(.08,`rgba(233,211,160,${on?.42:.08})`);fade.addColorStop(.7,`rgba(200,205,235,${on?.26:.05})`);fade.addColorStop(1,'rgba(200,205,235,.04)')
   p.strokeStyle=fade;p.lineWidth=on?1.3:.8;p.setLineDash(on?[]:[3,9]);p.beginPath();for(let x=170;x<=end;x+=8)p.lineTo(x,curveY(lane,x));p.stroke();p.setLineDash([]);if(!on)continue
   // Graduação de instrumento: um traço a cada 22, um maior a cada 110.
   p.lineWidth=.9;for(let x=212;x<end;x+=22){const y=curveY(lane,x),k=(x-300+1100)%110===0?6:2.6;p.globalAlpha=k>3?.75:.4;p.beginPath();p.moveTo(x,y-k);p.lineTo(x,y+k);p.stroke()}
   p.globalAlpha=1;p.lineWidth=11;p.globalCompositeOperation='lighter';p.strokeStyle='rgba(150,160,230,.035)';p.beginPath();for(let x=190;x<=end;x+=16)p.lineTo(x,curveY(lane,x));p.stroke();p.globalCompositeOperation='source-over'
  }
 }

 /* ---------- Sol ---------- */
 const ember=(x,y,r)=>{g.globalAlpha=1;g.fillStyle='#ffb43a';g.beginPath();g.arc(x,y,r,0,TAU);g.fill()} // enquanto a textura não fica pronta
 function drawSun(){
  const life=initialHealth?max(0,health)/initialHealth:1;sunHealth+=(life-sunHealth)*.05
  const wake=gameStarted?easeOut(min(1,sunAppear)):.0,beat=reduced()?1:1+sin(clock*1.7)*.018,{x,y,r}=sun,size=r*2*beat,dim=FX.dark
  add();glow(sunHealth<.35?'#ff5a2a':'#ff9a3c',x,y,640,(.2+.5*wake)*(1-dim*.6));glow('#ffd27a',x,y,330,.3+.45*wake)
  const k=.86+.16*wake;g.save();g.translate(x,y);g.globalAlpha=(.25+.75*wake)*(1-dim*.4)
  g.rotate(reduced()?0:clock*.02);blit(Art.corona(1),0,0,r*4.5*k*beat);g.rotate(reduced()?0:-clock*.055);g.globalAlpha*=.8;blit(Art.corona(2,'#ffe0a0','#ff7a1a'),0,0,r*3.9*k*(2-beat));g.restore();normal()
  const body=Art.globe('sun',size*Field.s*Field.dpr);if(!body)ember(x,y,size/2);else{g.globalAlpha=1;blit(body,x,y,size*1.03);if(wake<1){g.globalAlpha=(1-wake)*.62;g.fillStyle='#1a0905';g.beginPath();g.arc(x,y,size/2,0,TAU);g.fill()}}
  if(dim){g.globalAlpha=dim;g.fillStyle='#05060c';g.beginPath();g.arc(x+4,y,r*1.02,0,TAU);g.fill();g.globalAlpha=1}
  // Vida do núcleo em volta do Sol.
  const n=max(1,initialHealth),gap=.07,R=r+27;g.lineWidth=3.2;g.lineCap='round'
  for(let i=0;i<n;i++){const a=-Math.PI/2+i/n*TAU+gap,b=-Math.PI/2+(i+1)/n*TAU-gap;g.strokeStyle=i<health?(sunHealth<.35?'#ff8a6a':'#ffe2a6'):'rgba(255,255,255,.13)';g.globalAlpha=i<health?.9:1;g.beginPath();g.arc(x,y,R,a,b);g.stroke()}
  g.lineCap='butt';g.globalAlpha=1
 }

 /* ---------- corpos compostos ---------- */
 function planet(id,x,y,size,alpha=1){const s=Art.globe(id,size*Field.s*Field.dpr);g.globalAlpha=alpha;if(s)blit(s,x,y,size*1.03);else blit(Art.sprite(id)||Art.sprite('enemy_'+id),x,y,size);g.globalAlpha=1}
 function saturn(x,y,size,alpha,spin){
  const R=Art.rings(),w=size*1.72;const half=(front)=>{g.save();g.globalAlpha=alpha;g.translate(x,y);g.rotate(-.3);g.scale(1,.32);g.beginPath();g.rect(-w,front?0:-w,w*2,w);g.clip();g.rotate(spin*.12);g.drawImage(R,-w/2,-w/2,w,w);g.restore()}
  half(false);planet('saturn',x,y,size*.86,alpha);half(true)
 }
 function hole(x,y,size,inner,outer,color,alpha,speed=1){
  const d=Art.disk(inner,outer),spin=reduced()?0:clock*.9*speed,w=size*1.5;add();glow(color,x,y,size*2.1,.34*alpha);normal()
  const sheet=front=>{g.save();g.translate(x,y);g.rotate(-.2);if(front){g.beginPath();g.rect(-w,0,w*2,w);g.clip()}g.scale(1,.4);g.rotate(spin);g.globalAlpha=alpha;g.drawImage(d,-w/2,-w/2,w,w);g.rotate(-spin*.35);g.globalCompositeOperation='lighter';g.globalAlpha=alpha*.5;g.drawImage(d,-w*.38,-w*.38,w*.76,w*.76);g.restore()}
  sheet(false);g.globalAlpha=alpha;blit(Art.horizon(color),x,y,size*1.12);sheet(true);g.globalAlpha=1
 }
 function belt(x,y,size,alpha,id=0){
  const spin=reduced()?0:clock*.35,n=17,part=front=>{for(let i=0;i<n;i++){const a=i/n*TAU+spin+id,z=sin(a);if((z>=0)!==front)continue;const q=(i%5)/5,rx=size*(.42+q*.1),k=size*(.13+((i*7)%4)*.028)*(1+z*.18);g.save();g.globalAlpha=alpha*(front?1:.62);g.translate(x+cos(a)*rx,y+z*size*.2+sin(i*4)*3);g.rotate(i+spin*(i%2?2:-2));blit(Art.rock(i%6),0,0,k);g.restore()}}
  part(false);add();glow('#c9b49f',x,y,size*1.1,.1*alpha);normal();part(true)
 }
 function unitArt(type,x,y,size,alpha=1,d=null){
  const spin=reduced()?0:clock
  if(type==='saturn')saturn(x,y,size,alpha,spin)
  else if(type==='gravity')hole(x,y,size*.92,'#f2c8ff','#6a34d8','#a86bff',alpha,1.2)
  else if(type==='collector')hole(x,y,size*.98,'#ffe2b0','#c2542a','#ff9d4d',alpha,.8)
  else if(type==='belt')belt(x,y,size,alpha,d?.id||0)
  else if(type==='miniSun'){add();g.save();g.translate(x,y);g.globalAlpha=alpha*.95;g.rotate(spin*.16);blit(Art.corona(1),0,0,size*1.75);g.restore();normal();planet('miniSun',x,y,size*.76,alpha)}
  else if(type==='neutron'){add();glow('#6fb4ff',x,y,size*1.9,.5*alpha);g.save();g.translate(x,y);g.rotate(spin*2.1);g.globalAlpha=.75*alpha;for(const s of [0,Math.PI]){g.save();g.rotate(s);g.drawImage(Art.streak('#8fc8ff'),-size*.05-size*.92,-size*.11,size*.95,size*.22);g.restore()}g.restore();g.globalAlpha=.6*alpha;g.strokeStyle='#9fd0ff';g.lineWidth=1.3;for(const [w,a] of [[.5,.3],[.36,.5],[.22,.75]]){g.globalAlpha=a*alpha;g.beginPath();g.ellipse(x-size*w*.55,y,size*w*.55,size*w*.85,0,0,TAU);g.ellipse(x+size*w*.55,y,size*w*.55,size*w*.85,0,0,TAU);g.stroke()}normal();planet('neutron',x,y,size*.42,alpha)}
  else if(type==='pulsar'){add();glow('#7fb0ff',x,y,size*1.5,.4*alpha);normal();g.save();g.translate(x,y);g.rotate(spin*1.15);g.globalAlpha=alpha;blit(Art.sprite('pulsar'),0,0,size*1.1*.894,size*1.1);g.restore()}
  else if(type==='probe'){const s=Art.sprite('probe'),y2=y+sin(spin*1.3)*2.5;g.save();g.translate(x,y2);g.rotate(sin(spin*.5)*.08);g.globalAlpha=alpha;blit(s,0,0,size*.98,size);g.restore();if(!reduced()){const t=(spin*.45)%1;g.globalAlpha=(1-t)*.4*alpha;g.strokeStyle='#9bf2e5';g.lineWidth=1.4;g.beginPath();g.ellipse(x,y,size*(.4+t*.9),size*(.2+t*.42),0,0,TAU);g.stroke();g.globalAlpha=1}}
  else if(type==='janus'){add();glow('#ffd98a',x-size*.2,y,size*1.2,.3*alpha);glow('#5f9bff',x+size*.2,y,size*1.3,.36*alpha);normal();g.globalAlpha=alpha;blit(Art.sprite('janus'),x,y,size);g.globalAlpha=1}
  else planet(type,x,y,size,alpha)
 }
 const SIZE={jupiter:108,saturn:84,gravity:88,collector:88,miniSun:76,belt:100,moon:56,venus:84,earth:84,uranus:86,neptune:84,mars:78,mercury:74,janus:80,pulsar:92,probe:84,neutron:88}

 /* ---------- casas, alcance e fantasma da construção ---------- */
 function range(d,stats){
  if(!stats.range)return
  const u=unitDefs[d.type]
  if(u.kind==='well'||u.kind==='probe'||u.kind==='collector'){g.strokeStyle=u.color;g.globalAlpha=.5;g.lineWidth=1.4;g.setLineDash([5,7]);g.beginPath();g.arc(d.x,d.y,stats.range,0,TAU);g.stroke();g.setLineDash([]);g.globalAlpha=.05;g.fillStyle=u.color;g.fill();g.globalAlpha=1;return}
  const from=d.type==='janus'?max(180,d.x-stats.range):d.x,to=min(W+40,d.x+stats.range),grad=g.createLinearGradient(from,0,to,0);grad.addColorStop(0,Art.rgba(u.color,d.type==='janus'?0:.34));grad.addColorStop(d.type==='janus'?.5:.3,Art.rgba(u.color,.26));grad.addColorStop(1,Art.rgba(u.color,0))
  g.fillStyle=grad;g.beginPath();for(let x=from;x<=to;x+=20)g.lineTo(x,curveY(d.lane,x)-26);for(let x=to;x>=from;x-=20)g.lineTo(x,curveY(d.lane,x)+26);g.closePath();g.fill()
 }
 function slots(){
  const lanes=openLanes(),u=unitDefs[selected],can=u&&canPlace(selected)&&energy>=u.cost,inviting=!gameOver&&(!running||paused||hoverCell),moving=powerMode?.id==='shift'&&powerMode.tower,a=moving?1:inviting?(can?.85:.4):.22
  for(const lane of lanes)for(let col=0;col<gridX.length;col++){
   const cell={lane,col,x:gridX[col],y:0};cell.y=curveY(lane,cell.x);if(towerAt(cell))continue
   if(slotBlocked(cell)){g.globalAlpha=.8;g.strokeStyle='#ff7f8f';g.lineWidth=1.6;g.beginPath();g.ellipse(cell.x,cell.y,30,17,0,0,TAU);g.moveTo(cell.x-7,cell.y-7);g.lineTo(cell.x+7,cell.y+7);g.moveTo(cell.x+7,cell.y-7);g.lineTo(cell.x-7,cell.y+7);g.stroke();continue}
   g.globalAlpha=a*.55;g.strokeStyle=can||moving?'#ffe2a6':'#aeb4cc';g.lineWidth=1.2;g.beginPath();for(let i=0;i<4;i++){const s=i*TAU/4+.25;g.moveTo(cell.x+cos(s)*30,cell.y+sin(s)*17);g.ellipse(cell.x,cell.y,30,17,0,s,s+TAU/4-.5)}g.stroke();g.globalAlpha=a;g.fillStyle='#ffe9bd';g.beginPath();g.arc(cell.x,cell.y,1.8,0,TAU);g.fill()
  }
  g.globalAlpha=1
  if(!hoverCell||gameOver||towerAt(hoverCell)||!lanes.includes(hoverCell.lane)||!u||!canPlace(selected)||powerMode||selectedTower)return
  const ok=energy>=u.cost&&!slotBlocked(hoverCell)&&selected!=='moon',c={...hoverCell,type:selected,level:1,id:-1};if(ok&&u.range)range(c,getTowerStats(c))
  g.globalAlpha=.95;g.strokeStyle=ok?'#ffe2a6':'#ff8f86';g.lineWidth=2;g.beginPath();g.ellipse(c.x,c.y,40,23,0,0,TAU);g.stroke();unitArt(selected,c.x,c.y-4,SIZE[selected],ok?.55:.25)
 }

 /* ---------- defensores ---------- */
 function bar(x,y,w,ratio,color,h=4){g.globalAlpha=.75;g.fillStyle='#04060d';g.beginPath();g.roundRect(x-w/2-1,y-1,w+2,h+2,h);g.fill();g.globalAlpha=1;if(ratio<=0)return;g.fillStyle=color;g.beginPath();g.roundRect(x-w/2,y,max(h,w*min(1,ratio)),h,h/2);g.fill()}
 function drawDefenders(){
  for(const d of defenders){
   const u=unitDefs[d.type],stats=statsOf(d),t=min(1,age('d'+d.id)/.42),bob=reduced()?0:sin(clock*1.1+d.id*1.7)*1.6,kick=(d.recoil||0)*34*-(d.aim||1),x=d.x+kick,y=d.y-4+bob,size=SIZE[d.type]*(t<1?back(t):1),off=d.disabled>0
   add();glow(u.color,x,y,size*1.9,.16+(d.level-1)*.045);normal()
   if(d.level>=2){// Anel de nível: um brilho em órbita para cada melhoria.
    const rx=size*.64,ry=size*.27,tilt=-.24;g.save();g.translate(x,y);g.rotate(tilt);g.strokeStyle=d.branch==='b'?'#8fd6ff':'#ffdf9c';g.globalAlpha=.34;g.lineWidth=1.1;g.beginPath();g.ellipse(0,0,rx,ry,0,0,Math.PI);g.stroke();g.restore()
   }
   if(d.moon){const a=(reduced()?0:clock*1.1)+d.id;if(sin(a)<0)planet('moon',x+cos(a)*size*.62,y+sin(a)*size*.27,24)}
   unitArt(d.type,x,y,size,off?.4:min(1,t*1.4),d)
   if(d.moon){const a=(reduced()?0:clock*1.1)+d.id;if(sin(a)>=0)planet('moon',x+cos(a)*size*.62,y+sin(a)*size*.27,27)}
   if(d.level>=2){const n=d.level-1+(d.branch?d.branchLevel||1:0);add();for(let i=0;i<n;i++){const a=(reduced()?0:clock*.8)+i/n*TAU,cx=cos(a)*size*.64,cy=sin(a)*size*.27,X=x+cx*cos(-.24)-cy*sin(-.24),Y=y+cx*sin(-.24)+cy*cos(-.24);if(sin(a)<-.1)continue;g.globalAlpha=1;blit(Art.spark(d.branch==='b'?'#8fd6ff':'#ffd37a'),X,Y,i>=d.level-1?17:12)}normal()}
   if(d.type==='miniSun'&&running){const ready=1-max(0,d.cooldown)/stats.rate;g.beginPath();g.arc(x,y,size*.53,-Math.PI/2,-Math.PI/2+TAU*ready);g.strokeStyle='#ffe2a6';g.globalAlpha=.75;g.lineWidth=2;g.stroke();g.globalAlpha=1}
   if(d.type==='saturn'&&d.pulse>0){d.pulse-=.016;add();glow('#ffe7b8',x+size*.5,y,70,.6);normal()}
   if(off){add();g.strokeStyle='#ff9fb0';g.lineWidth=1.6;g.globalAlpha=.5+.4*sin(clock*18);g.beginPath();g.ellipse(x,y,size*.55,size*.55,0,clock*4,clock*4+4);g.stroke();normal()}
   if(d.hitTimer>2.35&&!reduced()){add();glow('#ff8a6a',x+size*.3,y,size*1.2,.3);normal()}
   const ratio=d.hp/stats.maxHp;if(ratio<.995||selectedTower===d)bar(d.x,d.y+size*.5+4,u.kind==='barrier'?70:52,ratio,ratio>.5?'#a9e6c4':ratio>.25?'#ffd27a':'#ff8a72')
   if(d.moon&&d.moon.hp<d.moon.maxHp*.99)bar(d.x,d.y+size*.5+11,40,d.moon.hp/d.moon.maxHp,'#dfe6f5',2.5)
   if(selectedTower===d||powerMode?.tower===d){g.strokeStyle='#ffe2a6';g.lineWidth=1.8;const R=size*.66;g.beginPath();for(let i=0;i<4;i++){const s=i*TAU/4+clock*.3;g.moveTo(x+cos(s)*R,y+sin(s)*R);g.arc(x,y,R,s,s+.9)}g.stroke()}
   if(debugState.hitboxes){g.strokeStyle='#f7e37c';g.strokeRect(d.x-44,d.y-44,88,88)}
  }
 }

 /* ---------- inimigos ---------- */
 // Rochas giram; cometas e meteoros apontam a cauda para longe do Sol.
 const COMETS={ice:.66,fire:.68,runner:.72,bossComet:.78,cometBoss:.78},SPIN={asteroid:.35,armored:.18,iron:.14,crystal:.22,shield:.2,magnetic:.2,swarm:.5,binaryObject:.24,dark:.3,parasite:.12,jumper:0,phase:0}
 function enemyArt(e,x,y,size){
  const id=e.img.replace('enemy_',''),type=e.type==='superboss'?id:e.type,still=reduced()
  if(COMETS[id]){
   const hot=id==='fire',color=hot?'#ff7a35':id==='bossComet'?'#ffdf9c':'#8fdcff';add();g.globalAlpha=.75;g.drawImage(Art.streak(color),x+size*1.35,y-size*.3,-size*1.75,size*.6);normal()
   g.save();g.translate(x+size*.1,y);g.rotate(COMETS[id]+(still?0:sin(clock*3+e.id)*.03));blit(Art.sprite(e.img),0,0,size*1.12,size*1.12*(imgs[e.img].naturalHeight/imgs[e.img].naturalWidth));g.restore()
   if(!paused&&Math.random()<(hot?.5:.34))FX.ember(x+size*.2+Math.random()*size*.3,y+(Math.random()-.5)*size*.3,hot?'#ff8a3d':'#a8e8ff',hot?6:4,70,0,.7);return
  }
  if(id==='rogueMoon'||id==='boss'){if(id==='boss'){add();glow('#ff6a2a',x,y,size*2.1,.36);normal()}planet(id,x,y,size);return}
  if(id==='blackhole'){hole(x,y,size,'#fff0cf','#d0501c','#ff9a4d',1,1);return}
  if(id==='leech'){hole(x,y,size*.9,'#e6c8ff','#5a2ac8','#9a62ff',.92,1.8);return}
  const s=Art.sprite(e.img);if(!s)return
  const k=size*1.12/max(s.width,s.height);if(['bossSolar','neutronBoss','bossSerpent','binary','binarySuper','phase','dark','crystal','jumper'].includes(id)){add();glow({bossSolar:'#ffa02e',neutronBoss:'#6fb4ff',phase:'#c0a0ff',crystal:'#a07aff',jumper:'#7a9cff'}[id]||'#9a5cff',x,y,size*1.8,.3);normal()}
  g.save();g.translate(x,y);g.rotate(still?0:id==='neutronBoss'?clock*1.4:SPIN[type]!==undefined?e.phase*.5*SPIN[type]+e.id:sin(clock*.8+e.id)*.07);if(e.behavior==='phase')g.globalAlpha=.55+.4*(sin(e.phaseClock*2.4)>.55?0:1);g.drawImage(s,-s.width*k/2,-s.height*k/2,s.width*k,s.height*k)
  const white=e.flash>0&&Art.tint(e.img,'#ffffff');if(white){g.globalAlpha=e.flash*5;g.drawImage(white,-s.width*k/2,-s.height*k/2,s.width*k,s.height*k)}
  const ice=(e.freeze>0||e.cryoTimer>0||globalFreeze>0)&&Art.tint(e.img,'#9fe4ff');if(ice){g.globalAlpha=e.freeze>0||globalFreeze>0?.42:.2;g.drawImage(ice,-s.width*k/2,-s.height*k/2,s.width*k,s.height*k)}
  g.restore();g.globalAlpha=1
 }
 function drawEnemies(){
  // Elo visível entre os pares binários.
  add();for(const e of enemies)if(e.link>e.id){const p=enemies.find(n=>n.id===e.link);if(p){g.globalAlpha=.4;g.strokeStyle='#c9b0ff';g.lineWidth=2;g.beginPath();g.moveTo(e.x,e.y);g.quadraticCurveTo((e.x+p.x)/2,(e.y+p.y)/2+sin(clock*3)*10,p.x,p.y);g.stroke()}}normal()
  for(const e of enemies){
   const boss=isBoss(e),t=min(1,age('e'+e.id)/.35),size=e.size*(.4+.6*easeOut(t)),x=e.x,y=e.y+(reduced()?0:sin(e.phase)*2.4)
   if(boss||e.enraged){add();glow(e.enraged?'#ff5a4a':'#ff7a4a',x,y,size*2.3,.22);normal()}
   if(e.windup>0){g.strokeStyle='#ffd0a0';g.globalAlpha=e.windup;g.lineWidth=2.5;g.beginPath();g.arc(x,y,size*(1.7-e.windup*1.05),0,TAU);g.stroke();g.globalAlpha=1}
   if(e.vulnerableTimer>0){g.strokeStyle='#c9a6ff';g.globalAlpha=.6;g.lineWidth=1.3;g.setLineDash([3,6]);g.beginPath();g.arc(x,y,size*.62,-clock,-clock+TAU);g.stroke();g.setLineDash([]);g.globalAlpha=1}
   enemyArt(e,x,y,size)
   if(e.burnTimer>0&&!paused&&Math.random()<.4)FX.ember(x+(Math.random()-.5)*size*.6,y-size*.1,'#ff7a33',7,20,-40,.6)
   if(e.shield>0&&e.maxShield>0){const k=e.shield/e.maxShield;add();g.globalAlpha=.32+.3*k+(e.shieldFlash||0)*2;blit(Art.bubble('#7fd8ff'),x,y,size*1.42);normal()}
   if(hoverEnemy===e){g.strokeStyle='#ffe2a6';g.lineWidth=1.6;g.beginPath();g.arc(x,y,size*.68,0,TAU);g.stroke()}
   if(!boss&&(e.hp<e.maxHp||e.shield<e.maxShield)){const w=max(38,e.size*.62),top=e.y-e.size*.56-8;bar(e.x,top,w,e.hp/e.maxHp,e.hp/e.maxHp>.5?'#ffb49c':'#ff7a66',3.5);if(e.shield>0)bar(e.x,top-6,w,e.shield/e.maxShield,'#8fdcff',2.5)}
   if(debugState.hitboxes){g.strokeStyle='#ee668a';g.beginPath();g.arc(e.x,e.y,e.size*.42,0,TAU);g.stroke()}
  }
 }

 /* ---------- projéteis e energia ---------- */
 function drawProjectiles(){
  add()
  for(const p of projectiles){
   const L={neutron:150,pierce:190,solarburst:80,cryo:88,chain:54}[p.type]||74,T={neutron:34,pierce:13,solarburst:26,cryo:15,chain:18}[p.type]||14
   g.save();g.translate(p.x,p.y);g.rotate(p.angle);g.globalAlpha=1;g.drawImage(Art.streak(p.color),-L*min(1,.3+p.age*6)+8,-T/2,L*min(1,.3+p.age*6),T)
   if(p.damageType==='gravity'){g.strokeStyle=p.color;for(let i=0;i<2;i++){const t=(p.age*3+i*.5)%1;g.globalAlpha=1-t;g.lineWidth=2;g.beginPath();g.ellipse(-t*26,0,3+t*5,7+t*9,0,0,TAU);g.stroke()}}
   g.restore();const s={neutron:70,solarburst:58,pierce:26,cryo:30}[p.type]||34;glow(p.color,p.x,p.y,s*1.5,.8);g.globalAlpha=1;blit(Art.spark(p.color),p.x,p.y,s*.62)
   if(p.type==='chain'){g.strokeStyle='#dff5ff';g.lineWidth=1.2;g.beginPath();for(let k=0;k<3;k++){const a=Math.random()*TAU;g.moveTo(p.x,p.y);g.lineTo(p.x+cos(a)*9+Math.random()*4,p.y+sin(a)*9);g.lineTo(p.x+cos(a+.4)*17,p.y+sin(a+.4)*17)}g.stroke()}
   if(!paused&&(p.type==='burn'||p.type==='solarburst')&&Math.random()<.6)FX.ember(p.x,p.y,p.color,5,0,0,.4)
   if(!paused&&p.type==='cryo'&&Math.random()<.5)FX.ember(p.x,p.y,'#cdf4ff',3,0,12,.5)
  }
  normal()
 }
 function drawOrbs(){
  for(const o of energyOrbs){
   const last=o.life<5,a=last?.55+.45*sin(clock*9):1,s=24+sin(clock*3+o.phase)*2;add();glow('#ffc24a',o.x,o.y,s*3.6,.75*a);normal();planet('miniSun',o.x,o.y,s,a)
   g.strokeStyle=last?'#ff9a86':'#ffe9bd';g.globalAlpha=.85;g.lineWidth=2;g.beginPath();g.arc(o.x,o.y,s*.5+6,-Math.PI/2,-Math.PI/2+TAU*o.life/ORB_LIFE);g.stroke();g.globalAlpha=1
  }
  add();for(const f of flyers){const t=f.t,e=t*t,x=f.x+(f.tx-f.x)*e,y=f.y+(f.ty-f.y)*e-sin(t*Math.PI)*40;glow('#ffd36b',x,y,58*(1-t*.5),.9);blit(Art.spark('#ffd36b'),x,y,18)}normal()
 }
 function fly(x,y){const r=$('energyValue').getBoundingClientRect(),to=Field.fromClient(r.left,r.top+r.height/2);flyers.push({x,y,tx:to.x,ty:to.y,t:0})}

 function lanePulse(){
  if(!running||reduced())return
  add();for(const lane of openLanes())for(let k=0;k<3;k++){const x=210+((simTime*46*laneSpeed[lane]+k*360+lane*130)%1080);glow('#ffe2a6',x,curveY(lane,x),18,.5)}
  const ev=Expansion.current();if(ev&&!ev.warning){g.strokeStyle=ev.color;g.lineWidth=1.4;for(const lane of openLanes()){g.globalAlpha=.3+.15*sin(clock*3+lane);g.beginPath();for(let x=200;x<W+80;x+=22)g.lineTo(x,curveY(lane,x)+sin(clock*2.4+x*.018+lane)*13);g.stroke()}}normal()
 }

 /* ---------- menu: um planetário que obedece a Kepler ---------- */
 const system=[['mercury',.30,.21,20],['venus',.45,.05,32],['earth',.62,.03,34],['mars',.80,.10,26],['jupiter',1.12,.05,76],['saturn',1.48,.06,58]]
 function drawOrrery(dt){
  const w=Field.w,h=Field.h,wide=w>h*1.15,cx=wide?w*.70:w*.5,cy=wide?h*.52:h*.30,U=min(wide?w*.30:w*.36,h*.52)*(wide?.92:.8),tilt=-.2,flat=.36,rate=reduced()?0:.34;orrery+=dt*rate
  const at=(a,e,M)=>{const p=Physics.orbit(M,a,e),X=p.x*U,Y=p.y*U*flat;return {x:cx+X*cos(tilt)-Y*sin(tilt),y:cy+X*sin(tilt)+Y*cos(tilt),z:p.y}}
  g.setTransform(Field.dpr,0,0,Field.dpr,0,0)
  const k=min(1.15,U/330),bodies=system.map(([id,a,e,size],i)=>{const M=orrery/Math.pow(a,1.5)+i*2.1;return {id,a,e,size:size*k,M,...at(a,e,M)}})
  g.lineWidth=1
  for(const b of bodies){
   g.globalAlpha=.2;g.strokeStyle='#e9d3a0';g.beginPath();for(let i=0;i<=90;i++){const p=at(b.a,b.e,i/90*TAU);g.lineTo(p.x,p.y)}g.closePath();g.stroke()
   // Rastro: brilha mais perto do planeta.
   for(let i=0;i<26;i++){const p=at(b.a,b.e,b.M-i*.035),q=at(b.a,b.e,b.M-(i+1)*.035);g.globalAlpha=.55*(1-i/26);g.beginPath();g.moveTo(p.x,p.y);g.lineTo(q.x,q.y);g.stroke()}
  }
  // Segunda lei: setores varridos por Marte em tempos iguais.
  const mars=bodies[3],step=TAU/12,now=Math.floor(mars.M/step);if(wedges[0]!==now)wedges=[now]
  for(let i=0;i<4;i++){const from=(now-i)*step,to=i?from+step:mars.M;g.globalAlpha=.11*(1-i/4.5);g.fillStyle='#ffd890';g.beginPath();g.moveTo(cx,cy);for(let q=0;q<=10;q++){const p=at(mars.a,mars.e,from+(to-from)*q/10);g.lineTo(p.x,p.y)}g.closePath();g.fill()}
  g.globalAlpha=1
  const S=66*k,star=()=>{add();glow('#ff9a3c',cx,cy,S*9,.62);glow('#ffd27a',cx,cy,S*4.4,.7);g.save();g.translate(cx,cy);g.globalAlpha=.95;g.rotate(clock*.02);blit(Art.corona(1),0,0,S*4.3);g.rotate(-clock*.055);blit(Art.corona(2,'#ffe0a0','#ff7a1a'),0,0,S*3.7);g.restore();normal();const s=Art.globe('sun',S*2*Field.dpr);if(s)blit(s,cx,cy,S*2);else ember(cx,cy,S)}
  const body=b=>{const near=1+b.z*.12,s=b.size*near;if(b.id==='saturn')saturn(b.x,b.y,s,1,clock);else planet(b.id,b.x,b.y,s)},keep=Field.s;Field.s=1
  bodies.filter(b=>b.z<0).sort((a,b)=>a.z-b.z).forEach(body);star();bodies.filter(b=>b.z>=0).sort((a,b)=>a.z-b.z).forEach(body);Field.s=keep
 }

 /* ---------- ensaio ---------- */
 // Na primeira vez que um efeito aparece, a placa de vídeo para e compila o desenho dele.
 // Fazemos isso no menu e na preparação, um de cada vez e quase transparente, para a batalha não engasgar.
 const foe=type=>({...createEnemy(type,2,{x:320}),y:180,id:type.length,enraged:true})
 const effects=run=>()=>{run();FX.update(.03);FX.draw(g);FX.drawTexts(g,v=>v);FX.overlay(g,640,360);FX.clear()}
 const rehearsal=[
  effects(()=>{FX.ring(320,180,'#ffd890',300,1,4);FX.light(320,180,'#ffc46a',900,1)}),effects(()=>FX.ring(320,180,'#c8d4ff',52,1,2,.9)),effects(()=>FX.burst(320,180,'#ffd890',12)),effects(()=>FX.spray(320,180,0,'#ffd890',9)),
  effects(()=>FX.bolt(60,60,560,300)),effects(()=>{FX.text(320,180,'42','#ffd98a');FX.text(320,200,'Combo','#ffd98a',true)}),effects(()=>FX.power('flare',[])),effects(()=>FX.power('freeze',[])),effects(()=>FX.explode(foe('iron'),false)),
  ...['gravity','saturn','neutron','pulsar','probe','belt','miniSun','janus','earth'].map(id=>()=>unitArt(id,320,180,SIZE[id])),
  ...['ice','fire','iron','magnetic','blackhole','leech','boss','phase'].map(id=>()=>{const e=foe(id);e.flash=.1;e.freeze=1;enemyArt(e,320,180,e.size)}),
  ()=>drawSun(),()=>slots(),()=>{const keep=energyOrbs;energyOrbs=[{x:320,y:180,life:20,phase:0}];drawOrbs();energyOrbs=keep},
  effects(()=>{for(const type of ['shot','solarburst','cryo','slow'])FX.impact({x:300,y:180,type,damageType:type==='slow'?'gravity':type,color:'#ffd98a'},{x:330,y:180})}),
  ()=>{bar(320,180,60,.6,'#ffb49c');blit(Art.bubble('#7fd8ff'),320,180,120)},()=>range({type:'mercury',lane:2,x:200,y:360},{range:400}),()=>range({type:'gravity',lane:2,x:320,y:180},{range:200}),
  ()=>{const p={x:320,y:180,angle:0,age:1};const keep=projectiles;projectiles=['shot','solarburst','cryo','slow','chain','pierce','neutron'].map((type,i)=>({...p,x:80+i*70,type,damageType:type==='slow'?'gravity':type,color:'#ffd98a'}));drawProjectiles();projectiles=keep}
 ]
 let rehearsed=0,backstage=null
 function rehearse(){
  if(rehearsed>=rehearsal.length||real<1.2+rehearsed*.09)return
  backstage||=Art.make(640,360);on(backstage.g,()=>{g.clearRect(0,0,640,360);rehearsal[rehearsed++]()});g.globalAlpha=.004;g.drawImage(backstage,0,0,640,360);g.globalAlpha=1;if(rehearsed===rehearsal.length)backstage=null
 }

 /* ---------- quadro ---------- */
 let fresh=true
 function draw(dt){
  if(document.hidden)return
  real+=dt
  if(!paused||!running||Session.visible)clock+=dt
  Art.tick(dt,reduced()&&!fresh);sky();g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.clearRect(0,0,canvas.width,canvas.height)
  if(Session.visible){drawOrrery(dt);rehearse();return}
  for(const f of flyers)f.t+=dt/.42;if(flyers.some(f=>f.t>=1)){flyers=flyers.filter(f=>f.t<1);Interface.pulseEnergy()}
  const q=FX.shaking,k=Field.s*Field.dpr,sx=q?(Math.random()-.5)*min(1,q)*13:0,sy=q?(Math.random()-.5)*min(1,q)*10:0
  g.setTransform(k,0,0,k,(Field.ox+sx)*Field.dpr,(Field.oy+sy)*Field.dpr)
  lanePulse();slots();drawSun();if(selectedTower)range(selectedTower,statsOf(selectedTower));drawDefenders();drawProjectiles();drawEnemies();drawOrbs();FX.draw(g);FX.drawTexts(g,Field.px)
  if(debugState.fps){g.fillStyle='#bcffbe';g.font=`${Field.px(13)}px monospace`;g.fillText(`${Math.round(fps)} FPS · ${enemies.length} alvos · ${FX.count} partículas`,20,90)}
  g.setTransform(Field.dpr,0,0,Field.dpr,0,0);FX.overlay(g,Field.w,Field.h)
  if(!running)rehearse()
  if(paused&&running){g.fillStyle='rgba(5,7,15,.34)';g.fillRect(0,0,Field.w,Field.h)}
  g.globalAlpha=1
 }
 // Desenha com a mesma arte em outra tela (usado no Observatório).
 function on(ctx,run){const keep=[g,Field.s,Field.dpr];g=ctx;Field.s=Field.dpr=1;try{run()}finally{[g,Field.s,Field.dpr]=keep}}
 return {draw,on,fly,invalidate:()=>{skyKey=''},reset:()=>{born.clear();flyers=[]},unitArt,SIZE}
})()
