/* Efeitos visuais. Nada aqui altera regras: só recebe acontecimentos e desenha. */
const FX=(()=>{
 const TAU=Math.PI*2,MAX=420
 let sparks=[],rings=[],bolts=[],debris=[],flashes=[],texts=[],lights=[],meteors=[],shakeT=0,wave=null,veil=null
 const reduced=()=>Progress.data.settings.reduced
 const rand=(a,b)=>a+Math.random()*(b-a)
 function add(o){if(sparks.length<MAX)sparks.push(o)}
 function burst(x,y,color,count=10,speed=1){
  const n=reduced()?Math.min(3,count):count
  for(let i=0;i<n;i++){const a=Math.random()*TAU,s=rand(24,170)*speed;add({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:rand(.3,.95),max:.95,color,r:rand(2.5,6.5),drag:.25})}
 }
 // Faíscas em leque, na direção contrária à do impacto.
 function spray(x,y,angle,color,count=8,spread=.9){
  if(reduced())count=Math.min(3,count)
  for(let i=0;i<count;i++){const a=angle+rand(-spread,spread),s=rand(70,300);add({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:rand(.18,.5),max:.5,color,r:rand(2,5),drag:.08,line:true})}
 }
 function ember(x,y,color,size=5,vx=0,vy=0,life=.6){if(!reduced())add({x,y,vx:vx+rand(-14,14),vy:vy+rand(-14,14),life:life*rand(.6,1.1),max:life,color,r:size*rand(.6,1.2),drag:.5,fade:true})}
 function ring(x,y,color,r1,life=.5,width=3,flat=1){if(rings.length<60)rings.push({x,y,color,r1,life,max:life,width,flat})}
 function light(x,y,color,size,life=.25,alpha=1){if(lights.length<60)lights.push({x,y,color,size,life,max:life,alpha})}
 function bolt(x1,y1,x2,y2,color='#8fdcff',life=.26,width=2.4){
  if(bolts.length>26)return
  const d=Math.hypot(x2-x1,y2-y1),n=Math.max(4,Math.min(22,Math.round(d/26))),nx=-(y2-y1)/(d||1),ny=(x2-x1)/(d||1),pts=[]
  for(let i=0;i<=n;i++){const t=i/n,j=i===0||i===n?0:rand(-1,1)*Math.min(20,d*.08);pts.push(x1+(x2-x1)*t+nx*j,y1+(y2-y1)*t+ny*j)}
  bolts.push({pts,color,life,max:life,width})
 }
 function screen(color,alpha=.5,life=.35){flashes.push({color,alpha:reduced()?alpha*.35:alpha,life,max:life})}
 function shake(v){if(Progress.data.settings.shake&&!reduced())shakeT=Math.max(shakeT,v)}
 function text(x,y,value,color,big=false){
  if(!Progress.data.settings.numbers&&!big)return
  if(texts.length>44)texts.shift()
  texts.push({x:x+rand(-8,8),y,value,color,life:big?1.5:.9,max:big?1.5:.9,big})
 }
 // Impacto: cada tipo de dano tem sua assinatura.
 function impact(p,target){
  const a=Math.atan2(p.y-target.y,p.x-target.x),x=p.x,y=p.y,c=p.color
  light(x,y,c,p.type==='neutron'?300:p.type==='solarburst'?210:96,p.type==='neutron'?.42:.22)
  if(p.type==='neutron'){ring(x,y,'#ffffff',170,.55,5);ring(x,y,c,215,.75,2);spray(x,y,a,c,24,3);shake(.22);screen('#bfe6ff',.13,.22)}
  else if(p.type==='solarburst'){ring(x,y,'#ffcf6b',145,.48,5);burst(x,y,'#ffb648',16,1.25);burst(x,y,'#fff1bd',6,.7)}
  else if(p.damageType==='cryo'){ring(x,y,c,58,.4,2);spray(x,y,a,'#dff8ff',10,2.6)}
  else if(p.damageType==='gravity'){ring(x,y,c,66,.5,3);ring(x,y,'#e6d8ff',36,.36,1.5)}
  else if(p.damageType==='plasma'){spray(x,y,a,'#ff9a55',9,1.5);for(let i=0;i<5;i++)ember(x,y,'#ff6a33',10,0,-30,.7)}
  else spray(x,y,a,c,p.damageType==='pierce'?10:7)
 }
 function explode(e,big=false){
  const color=e.type==='ice'||e.type==='runner'||e.type==='cometBoss'?'#9fe6ff':['phase','dark','leech','jumper','crystal','vortex'].some(k=>k===e.type||k===e.behavior)?'#b79bff':'#ffb46b'
  const s=e.size
  light(e.x,e.y,'#fff2d6',s*3.4,.2);light(e.x,e.y,color,s*4.4,.5,.8);ring(e.x,e.y,color,s*1.15,.5,4)
  burst(e.x,e.y,color,big?46:15,big?1.9:1.15);burst(e.x,e.y,'#fff3df',big?20:6,.8)
  const pieces=Art.shards(e.img)
  if(pieces&&!reduced())for(const img of pieces){const a=Math.random()*TAU,v=rand(30,120)*(big?1.7:1);if(debris.length<90)debris.push({x:e.x,y:e.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,spin:rand(-4,4),rot:0,img,k:s*1.1/200,life:rand(.7,1.3)*(big?1.6:1),max:1.3})}
  if(big){ring(e.x,e.y,'#ffffff',s*2.4,.8,6);ring(e.x,e.y,color,s*3.6,1.25,3);screen('#fff0d8',.5,.5);shake(.8)}
 }
 // Poderes: uma encenação para cada um.
 function power(id,targets){
  const hurt=targets.map(e=>[e.x,e.y])
  if(id==='flare'){wave={r:0,color:'#ffb347',speed:1500};screen('#ffb54d',.3,.5);shake(.35)}
  if(id==='supernova'){wave={r:0,color:'#eaf6ff',speed:1900,wide:true};screen('#ffffff',.92,.95);shake(1)}
  if(id==='freeze'){veil={color:'#9fe4ff',life:6,max:6};screen('#c9f1ff',.4,.6);for(const [x,y] of hurt)ring(x,y,'#cdf4ff',60,.6,2)}
  if(id==='eclipse'){veil={color:'#05060d',life:4,max:4,dark:true}}
  if(id==='storm'){let from=[640,-60];screen('#9fdcff',.3,.25);for(const p of hurt){bolt(from[0],from[1],p[0],p[1],'#a5e3ff',.42,3);light(p[0],p[1],'#8fdcff',150,.35);from=p}shake(.3)}
  if(id==='meteor')hurt.forEach(([x,y],i)=>{for(let k=0;k<2;k++)meteors.push({x:x+260+rand(-30,30),y:y-420,tx:x+rand(-16,16),ty:y+rand(-12,12),t:-(i*.05+k*.16),life:.42})})
  if(id==='repair')for(const d of defenders){ring(d.x,d.y,'#9af0c8',58,.7,2);for(let i=0;i<5;i++)ember(d.x+rand(-26,26),d.y+20,'#9af0c8',5,0,-46,.9)}
  if(id==='surge'){light(sun.x,sun.y,'#ffd36b',520,.6);for(let i=0;i<22;i++)ember(sun.x+rand(-50,50),sun.y+rand(-50,50),'#ffd36b',7,rand(20,90),rand(-50,50),1)}
  if(id==='guard'){ring(sun.x,sun.y,'#ffe3a0',150,.9,5);ring(sun.x,sun.y,'#ffffff',116,.6,2)}
 }
 function warp(x,y,big){light(x-30,y,big?'#ff9a7a':'#b9c8ff',big?320:130,.45,.8);ring(x-30,y,big?'#ffb59a':'#c8d4ff',big?150:52,.5,big?4:2,.9)}
 function update(dt){
  shakeT=Math.max(0,shakeT-dt)
  for(const p of sparks){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const k=Math.pow(p.drag,dt);p.vx*=k;p.vy*=k}
  for(const p of debris){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.spin*dt;p.vx*=Math.pow(.6,dt);p.vy*=Math.pow(.6,dt)}
  for(const m of meteors){m.t+=dt;if(m.t>=m.life&&!m.done){m.done=true;light(m.tx,m.ty,'#ffbe7a',150,.3);ring(m.tx,m.ty,'#ffcf99',62,.36,3);spray(m.tx,m.ty,-Math.PI/2,'#ffb066',7,1.6);shake(.12)}}
  for(const list of [rings,bolts,flashes,lights])for(const o of list)o.life-=dt
  for(const t of texts){t.life-=dt;t.y-=(t.big?15:30)*dt}
  if(veil&&(veil.life-=dt)<=0)veil=null
  if(wave&&(wave.r+=wave.speed*dt)>1700)wave=null
  const live=o=>o.life>0
  sparks=sparks.filter(live);debris=debris.filter(live);rings=rings.filter(live);bolts=bolts.filter(live);flashes=flashes.filter(live);lights=lights.filter(live);texts=texts.filter(live);meteors=meteors.filter(m=>!m.done)
 }
 const blit=(g,img,x,y,s)=>g.drawImage(img,x-s/2,y-s/2,s,s)
 function draw(g){
  for(const p of debris){g.save();g.globalAlpha=Math.min(1,p.life*1.6);g.translate(p.x,p.y);g.rotate(p.rot);g.scale(p.k,p.k);g.drawImage(p.img,-p.img.width/2,-p.img.height/2);g.restore()}
  g.globalCompositeOperation='lighter'
  for(const l of lights){const t=l.life/l.max;g.globalAlpha=t*t*l.alpha;blit(g,Art.glow(l.color),l.x,l.y,l.size*(1.25-.25*t))}
  for(const r of rings){const t=1-r.life/r.max,e=1-Math.pow(1-t,3);g.globalAlpha=(1-t)*.85;g.strokeStyle=r.color;g.lineWidth=r.width*(1-t*.75);g.beginPath();g.ellipse(r.x,r.y,r.r1*e+2,(r.r1*e+2)*r.flat,0,0,TAU);g.stroke()}
  if(wave){g.globalAlpha=Math.max(0,1-wave.r/1700)*.9;g.strokeStyle=wave.color;for(const [w,o] of wave.wide?[[70,.25],[26,.5],[8,1]]:[[44,.22],[14,.5],[4,1]]){g.globalAlpha=Math.max(0,1-wave.r/1700)*o;g.lineWidth=w;g.beginPath();g.arc(sun.x,sun.y,Math.max(1,wave.r-w/2),-1.4,1.4);g.stroke()}}
  for(const m of meteors)if(m.t>0){const t=m.t/m.life,x=m.x+(m.tx-m.x)*t,y=m.y+(m.ty-m.y)*t;g.save();g.globalAlpha=1;g.translate(x,y);g.rotate(Math.atan2(m.ty-m.y,m.tx-m.x));g.drawImage(Art.streak('#ff9a4d'),-170,-14,190,28);g.restore()}
  for(const p of sparks){
   const t=Math.max(0,p.life/p.max);g.globalAlpha=p.fade?t*.75:Math.min(1,t*1.5)
   if(p.line){g.strokeStyle=p.color;g.lineWidth=p.r*.45*t+.4;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x-p.vx*.055,p.y-p.vy*.055);g.stroke()}
   else blit(g,Art.spark(p.color),p.x,p.y,p.r*(p.fade?2.6+(1-t)*2:2.4))
  }
  g.lineJoin='round';g.lineCap='round'
  for(const b of bolts){const t=b.life/b.max;for(const [w,a,c] of [[b.width*5,.2,b.color],[b.width*2,.55,b.color],[b.width*.8,1,'#ffffff']]){g.globalAlpha=a*t;g.strokeStyle=c;g.lineWidth=w;g.beginPath();for(let i=0;i<b.pts.length;i+=2)g.lineTo(b.pts[i],b.pts[i+1]);g.stroke()}}
  g.lineCap='butt';g.lineJoin='miter';g.globalCompositeOperation='source-over';g.globalAlpha=1
 }
 function drawTexts(g,px){
  g.textAlign='center'
  for(const t of texts){const k=t.life/t.max,pop=k>.86?1+(k-.86)*2.4:1;g.globalAlpha=Math.min(1,k*2.4);g.font=`${t.big?600:700} ${px((t.big?17:13)*pop)}px Manrope,sans-serif`;g.lineWidth=px(3);g.strokeStyle='rgba(5,7,15,.75)';g.strokeText(t.value,t.x,t.y);g.fillStyle=t.color;g.fillText(t.value,t.x,t.y)}
  g.globalAlpha=1;g.textAlign='left'
 }
 // Camadas de tela cheia, em coordenadas de tela.
 function overlay(g,w,h){
  if(veil){const t=veil.life/veil.max,a=Math.min(1,(1-t)*8,t*5);if(veil.dark){g.globalAlpha=a*.56;g.fillStyle=veil.color;g.fillRect(0,0,w,h)}else{g.globalAlpha=a;g.drawImage(Art.vignette(veil.color),0,0,w,h)}}
  for(const f of flashes){g.globalAlpha=f.alpha*Math.pow(f.life/f.max,1.6);g.fillStyle=f.color;g.fillRect(0,0,w,h)}
  g.globalAlpha=1
 }
 function clear(){sparks=[];rings=[];bolts=[];debris=[];flashes=[];texts=[];lights=[];meteors=[];shakeT=0;wave=null;veil=null}
 return {burst,spray,ember,ring,light,bolt,screen,shake,text,impact,explode,power,warp,update,draw,drawTexts,overlay,clear,get shaking(){return shakeT},get dark(){return veil?.dark?Math.min(1,veil.life):0},get count(){return sparks.length+debris.length}}
})()
