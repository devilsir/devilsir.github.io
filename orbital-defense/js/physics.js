/* Física de verdade: órbitas de Kepler, desafios interativos e o laboratório. */
const Physics=(()=>{
 const tau=Math.PI*2,INK='#070b16',LINE='#e9d3a0',SOFT='rgba(233,211,160,.28)',TEXT='#d9d5c8',PLANET='#8fc2ff',SUN='#ffcf70',FONT='600 14px Manrope,sans-serif'
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),br=(n,d=2)=>Number(n).toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d})
 // Equação de Kepler: anomalia média M → anomalia excêntrica E.
 function eccentric(M,e){let E=M;for(let i=0;i<12;i++)E-=(E-e*Math.sin(E)-M)/(1-e*Math.cos(E));return E}
 function orbit(M,a=1,e=.45,mass=1){const E=eccentric(M,e),r=a*(1-e*Math.cos(E));return {E,r,x:a*(Math.cos(E)-e),y:a*Math.sqrt(1-e*e)*Math.sin(E),velocity:Math.sqrt(mass*(2/r-1/a)),period:tau*Math.sqrt(a*a*a/mass)}}
 function swept(M1,M2,a=1,e=.45){const E1=eccentric(M1,e),E2=eccentric(M2,e);return .5*a*a*Math.sqrt(1-e*e)*((E2-E1)-e*(Math.sin(E2)-Math.sin(E1)))}

 /* ---------- desenho ---------- */
 function clear(c){const g=c.getContext('2d'),w=c.width,h=c.height;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.fillStyle=INK;g.fillRect(0,0,w,h);g.fillStyle='#fff';for(let i=0;i<46;i++){g.globalAlpha=.1+((i*37)%10)/28;g.fillRect((i*137.5)%w,(i*71.3)%h,1.2,1.2)}g.globalAlpha=1;g.font=FONT;g.textAlign='center';return g}
 function sunAt(g,x,y,r=12){g.globalCompositeOperation='lighter';g.drawImage(Art.glow('#ffb347'),x-r*4.5,y-r*4.5,r*9,r*9);g.globalCompositeOperation='source-over';const s=Art.globe('miniSun',r*2.4);if(s)g.drawImage(s,x-r*1.15,y-r*1.15,r*2.3,r*2.3);else{g.fillStyle=SUN;g.beginPath();g.arc(x,y,r,0,tau);g.fill()}}
 function bodyAt(g,x,y,r=8,id='earth'){const s=Art.globe(id,r*2.4);if(s)g.drawImage(s,x-r*1.15,y-r*1.15,r*2.3,r*2.3);else{g.fillStyle=PLANET;g.beginPath();g.arc(x,y,r,0,tau);g.fill()}}
 function dashed(g,draw){g.setLineDash([4,7]);g.strokeStyle=SOFT;g.lineWidth=1;g.beginPath();draw();g.stroke();g.setLineDash([])}
 function ellipse(c,e=.5,phase=0,o={}){
  const g=clear(c),cx=c.width*.5,cy=c.height*.48,a=Math.min(c.width*.31,c.height*.4),b=a*Math.sqrt(1-e*e),fx=cx+a*e
  dashed(g,()=>{g.moveTo(cx-a-15,cy);g.lineTo(cx+a+15,cy)})
  if(o.sectors)for(const [start,color] of [[-.24,'rgba(255,200,100,.38)'],[Math.PI-.24,'rgba(130,190,255,.32)']]){g.fillStyle=color;g.beginPath();g.moveTo(fx,cy);for(let i=0;i<=40;i++){const E=eccentric(start+i*.012,e);g.lineTo(cx+a*Math.cos(E),cy+b*Math.sin(E))}g.closePath();g.fill()}
  g.lineWidth=1.8;g.strokeStyle=LINE;g.beginPath();g.ellipse(cx,cy,a,b,0,0,tau);g.stroke()
  g.fillStyle=TEXT;if(!o.plain){g.fillText('Afélio',cx-a,cy+b+30);g.fillText('Periélio',cx+a,cy+b+30)}
  for(const x of [cx-a*e,fx]){g.fillStyle=LINE;g.beginPath();g.arc(x,cy,3,0,tau);g.fill()}
  sunAt(g,o.sunX??fx,o.sunY??cy)
  if(!o.hidePlanet){const E=eccentric(phase,e),x=cx+a*Math.cos(E),y=cy+b*Math.sin(E);g.strokeStyle=SOFT;g.lineWidth=1.4;g.beginPath();g.moveTo(fx,cy);g.lineTo(x,y);g.stroke();bodyAt(g,x,y,10)}
  if(o.mark!==undefined){g.strokeStyle='#a8f0c8';g.lineWidth=2.5;g.beginPath();g.arc(o.mark,cy,18,0,tau);g.stroke()}
  g.textAlign='left';return {cx,cy,a,b,fx}
 }
 // Trajetória de um corpo lançado na horizontal a r = 1; v em unidades da velocidade circular.
 function launchPath(g,cx,cy,scale,v){
  const ratio=v*v,bound=ratio<2-1e-9,limit=bound?Math.PI:Math.acos(-1/(ratio-1))-.03
  g.strokeStyle=bound?PLANET:SUN;g.lineWidth=2.2;g.beginPath()
  for(let i=0;i<=400;i++){const t=-limit+2*limit*i/400,r=ratio/(1+(ratio-1)*Math.cos(t));g.lineTo(cx+scale*r*Math.cos(t),cy+scale*r*Math.sin(t))}
  g.stroke();return bound
 }

 /* ---------- desafios das descobertas ---------- */
 const CY=163.2,FOCI=[320-136*.55,320+136*.55],period=a=>Math.pow(a,1.5)
 const kinds={
  focus:{hint:'Arraste o Sol até um dos pontos dourados.',ok:s=>FOCI.some(x=>Math.hypot(s.sunX-x,s.sunY-CY)<20),fix:s=>{s.sunX=FOCI[1];s.sunY=CY},label:s=>`Sol em x=${Math.round(s.sunX)}, y=${Math.round(s.sunY)}`},
  eccentricity:{slider:['Excentricidade',0,.85,.2,.01],read:s=>`e = ${br(s.value)}`,ok:(s,q)=>Math.abs(s.value-q.target)<.025,fix:(s,q)=>{s.value=q.target},draw:(c,s)=>ellipse(c,s.value,Math.PI/3)},
  speed:{choices:['Periélio','Afélio'],hint:'Clique no periélio ou no afélio.',draw:(c,s)=>ellipse(c,.55,Math.PI/3,{mark:s.choice===null?undefined:s.choice===0?456:184})},
  areas:{choices:['Áreas iguais','Distâncias iguais'],hint:'Os setores dourado e azul foram percorridos no mesmo tempo.',draw:c=>ellipse(c,.55,Math.PI/3,{sectors:true})},
  gravity:{slider:['Distância',1,4,1,.1],read:s=>`r / r₀ = ${br(s.value,1)}     F / F₀ = ${br(1/s.value**2,3)}`,ok:(s,q)=>Math.abs(1/s.value**2-q.target)<.018,fix:(s,q)=>{s.value=Math.round(10/Math.sqrt(q.target))/10},draw:(c,s)=>pair(c,1,s.value)},
  mass:{slider:['Massa',1,4,1,.1],read:s=>`M / M₀ = ${br(s.value,1)}     F / F₀ = ${br(s.value,1)}`,ok:(s,q)=>Math.abs(s.value-q.target)<.06,fix:(s,q)=>{s.value=q.target},draw:(c,s)=>pair(c,s.value,1)},
  period:{slider:['Semieixo maior (UA)',1,6,1,.1],read:s=>`a = ${br(s.value,1)} UA     T = ${br(period(s.value))} anos`,ok:(s,q)=>Math.abs(period(s.value)-q.target)<.15,fix:(s,q)=>{s.value=Math.round(Math.cbrt(q.target**2)*10)/10},draw(c,s){const g=clear(c),r=s.value*23;dashed(g,()=>g.arc(320,162,23,0,tau));g.strokeStyle=LINE;g.lineWidth=1.8;g.beginPath();g.arc(320,162,r,0,tau);g.stroke();sunAt(g,320,162,9);bodyAt(g,320+r,162,9)}},
  escape:{slider:['Velocidade inicial',.5,2.5,1,.01],read:s=>`v = ${br(s.value)}     ${s.value**2<2-1e-9?'ainda preso ao planeta':'escapou'}`,ok:(s,q)=>Math.abs(s.value-q.target)<.035,fix:(s,q)=>{s.value=Math.ceil(q.target*100)/100},draw(c,s){const g=clear(c);launchPath(g,265,168,46,s.value);bodyAt(g,265,168,15);bodyAt(g,311,168,5,'moon')}},
  order:{hint:'Clique em uma órbita para trocá-la com a seguinte.',ok:s=>s.order.join()==='1,2,3',fix:s=>{s.order=[1,2,3]},label:s=>`Ordem: ${s.order.join(' → ')} UA`,draw(c,s){const g=clear(c);s.order.forEach((a,i)=>{const x=125+i*195;g.strokeStyle=LINE;g.lineWidth=1.6;g.beginPath();g.arc(x,150,22+a*20,0,tau);g.stroke();sunAt(g,x,150,8);bodyAt(g,x+22+a*20,150,8);g.fillStyle=TEXT;g.fillText(`${a} UA`,x,272);if(i<2)g.fillText('→',x+98,155)});g.textAlign='left'}}
 }
 kinds.focus.draw=(c,s)=>ellipse(c,.55,0,{sunX:s.sunX,sunY:s.sunY,hidePlanet:true,plain:true})
 function pair(c,mass,r){const g=clear(c),sx=98,px=200+r*85,cy=150,F=mass/(r*r);g.strokeStyle=SUN;g.lineWidth=Math.max(1,F*6);g.globalAlpha=Math.min(1,.3+F*.4);g.beginPath();g.moveTo(sx+30,cy);g.lineTo(px-20,cy);g.stroke();g.globalAlpha=1;bodyAt(g,sx,cy,24*Math.cbrt(mass),'jupiter');bodyAt(g,px,cy,13,'moon');g.fillStyle=TEXT;g.textAlign='center';g.fillText(`massa × ${br(mass,1)}`,sx,cy+72);g.fillText(`distância × ${br(r,1)}`,(sx+px)/2,cy-52);g.font='600 20px Manrope,sans-serif';g.fillStyle=LINE;g.fillText(`força × ${br(F,3)}`,320,284);g.textAlign='left'}
 function renderChallenge(q,box,submit,reveal=false){
  const kind=kinds[q.kind],s={value:1,choice:null,order:[3,1,2],sunX:320,sunY:CY};let done=false,slider=null
  const el=(tag,cls,text='')=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n}
  const c=el('canvas','physics-canvas');c.width=640;c.height=320;c.setAttribute('role','img');c.setAttribute('aria-label','Simulação interativa')
  const controls=el('div','challenge-controls'),readout=el('p','simulation-readout'),check=el('button','primary wide','Confirmar');check.type='button';box.replaceChildren(c,controls,readout,check)
  const draw=()=>{kind.draw(c,s);readout.textContent=kind.read?.(s)||kind.hint}
  const button=(text,fn)=>{const b=el('button','ghost',text);b.type='button';b.onclick=()=>{if(!done){fn(b);draw()}};controls.appendChild(b);return b}
  if(kind.slider){const [name,min,max,value,step]=kind.slider,label=el('label','',name);slider=el('input');Object.assign(slider,{type:'range',min,max,step,value});s.value=value;slider.oninput=()=>{s.value=Number(slider.value);draw()};label.appendChild(slider);controls.appendChild(label)}
  if(kind.choices)kind.choices.forEach((text,i)=>button(text,b=>{s.choice=i;for(const n of controls.children)n.classList.toggle('on',n===b)}))
  if(q.kind==='speed')c.onclick=e=>{const r=c.getBoundingClientRect();controls.children[(e.clientX-r.left)/r.width>.5?0:1].click()}
  if(q.kind==='focus'){
   const move=e=>{const r=c.getBoundingClientRect();s.sunX=clamp((e.clientX-r.left)*640/r.width,80,560);s.sunY=clamp((e.clientY-r.top)*320/r.height,25,295);draw()};let drag=false
   c.onpointerdown=e=>{if(!done){drag=true;c.setPointerCapture(e.pointerId);move(e)}};c.onpointermove=e=>{if(drag&&!done)move(e)};c.onpointerup=c.onpointercancel=()=>{drag=false}
   button('Foco esquerdo',()=>{s.sunX=FOCI[0];s.sunY=CY});button('Centro',()=>{s.sunX=320;s.sunY=CY});button('Foco direito',()=>{s.sunX=FOCI[1];s.sunY=CY})
  }
  if(q.kind==='order'){const names=()=>pieces.forEach((b,i)=>{b.textContent=s.order[i]+' UA'}),pieces=[0,1,2].map(i=>button('',()=>{const n=(i+1)%3;[s.order[i],s.order[n]]=[s.order[n],s.order[i]];names()}));names()}
  check.onclick=()=>{
   if(done)return
   if(kind.choices&&s.choice===null){readout.textContent='Escolha uma opção antes de confirmar.';return}
   const correct=kind.choices?s.choice===0:kind.ok(s,q),label=kind.label?.(s)||(kind.choices?kind.choices[s.choice]:kind.read(s).replace(/\s{2,}/g,' · '))
   done=true;for(const n of controls.querySelectorAll('button,input'))n.disabled=true;check.classList.add('hidden')
   // A configuração certa só aparece depois da última tentativa.
   if(!correct&&reveal){if(kind.choices)s.choice=0;else kind.fix(s,q);if(slider)slider.value=s.value;draw();readout.textContent='Correto: '+(kind.read?.(s)||kind.label?.(s)||kind.choices[0])}
   submit(correct,{kind:q.kind,label})
  }
  draw()
 }

 /* ---------- laboratório ---------- */
 const tabs={ellipse:['Elipse',['ecc','axis','mass']],areas:['Áreas',['ecc']],periods:['Períodos',['mass']],force:['Força',['m','r']],escape:['Escape',['v']]}
 const sliders={axis:['Semieixo maior','UA',.5,4,.1,1.5],ecc:['Excentricidade','',0,.85,.01,.5],mass:['Massa da estrela','M☉',.5,4,.1,1],m:['Massa','×',1,4,.1,1],r:['Distância','×',1,4,.1,1],v:['Velocidade inicial','× circular',.5,1.8,.01,1]}
 const missions={
  ellipse:['ellipse','Deixe a excentricidade entre 0,50 e 0,70.',()=>lab.ecc>=.5&&lab.ecc<=.7],speed:['ellipse','Deixe a excentricidade entre 0,60 e 0,80.',()=>lab.ecc>=.6&&lab.ecc<=.8],
  gravity:['force','Dobre a distância sem mudar a massa.',()=>Math.abs(lab.r-2)<.01&&lab.m===1],escape:['escape','Encontre a velocidade mínima de escape.',()=>lab.v>=1.41&&lab.v<=1.45],stable:['ellipse','Faça uma órbita quase circular: e até 0,15.',()=>lab.ecc<=.15]
 }
 const lab=Object.fromEntries(Object.entries(sliders).map(([k,s])=>[k,s[5]]));let mode='ellipse',time=0,labCanvas=null
 function labMount(box){
  const mission=missions[waves[waveIndex].puzzle];mode=mission?mission[0]:mode
  box.innerHTML='<div class="tabs small" role="tablist"></div><canvas class="physics-canvas" width="640" height="380" role="img" aria-label="Simulação das leis orbitais"></canvas><div class="lab-side"><p class="simulation-readout"></p><div class="lab-sliders"></div><div class="lab-mission"></div></div>'
  labCanvas=box.querySelector('canvas')
  const paint=()=>{
   box.querySelector('.tabs').replaceChildren(...Object.entries(tabs).map(([id,[name]])=>{const b=document.createElement('button');b.type='button';b.textContent=name;b.setAttribute('role','tab');b.setAttribute('aria-selected',id===mode);b.onclick=()=>{mode=id;paint()};return b}))
   box.querySelector('.lab-sliders').replaceChildren(...tabs[mode][1].map(id=>{const [name,unit,min,max,step]=sliders[id],l=document.createElement('label'),out=document.createElement('output'),input=document.createElement('input'),show=()=>out.textContent=`${br(lab[id],step<.1?2:1)} ${unit}`;Object.assign(input,{type:'range',min,max,step,value:lab[id]});input.oninput=()=>{lab[id]=Number(input.value);show()};show();l.append(name,out,input);return l}))
  }
  paint()
  const m=box.querySelector('.lab-mission');if(!mission){m.remove();return}
  m.innerHTML='<div><strong>Desafio do capítulo</strong><span></span></div><button type="button" class="primary">Aplicar à batalha</button>';const text=m.querySelector('span'),b=m.querySelector('button');text.textContent=mission[1]
  if(orbitConfig.bonus){text.textContent='Resolvido: +10% de dano nesta missão.';b.remove();return}
  if(running){text.textContent=mission[1]+' Só pode ser aplicado antes da batalha.';b.remove();return}
  b.onclick=()=>{
   if(!mission[2]()){text.textContent='Ainda não. '+mission[1];AudioSystem.play('deny');return}
   const key='orbit-'+waveIndex;orbitConfig={e:mode==='ellipse'?lab.ecc:orbitConfig.e,v:lab.v,bonus:true};for(const d of defenders)d.y=curveY(d.lane,d.x)
   if(!Progress.data.achievements.includes(key)){Progress.data.achievements.push(key);Progress.earn(3)}
   text.textContent='Resolvido: +10% de dano nesta missão.';b.remove();AudioSystem.play('correct');saveRun()
  }
 }
 function labUnmount(){labCanvas=null}
 function tick(dt){
  if(!labCanvas?.isConnected)return;time+=dt
  const c=labCanvas,out=c.nextElementSibling.firstChild,{axis:a,ecc:e,mass:M}=lab
  if(mode==='ellipse'){const n=Math.sqrt(M/a**3),p=orbit(time*n,a,e,M);ellipse(c,e,time*n);out.textContent=`T = ${br(Math.sqrt(a**3/M))} anos\nr = ${br(p.r)} UA\nvelocidade = ${br(p.velocity)}`}
  if(mode==='areas'){ellipse(c,e,time*.8,{sectors:true});out.textContent='Arcos diferentes, mesma área, mesmo tempo.'}
  if(mode==='periods'){const g=clear(c);[1,2,3].forEach((R,i)=>{const x=112+i*208,y=165,k=30+R*17,w=time*Math.sqrt(M/R**3)*1.6;g.strokeStyle=LINE;g.lineWidth=1.6;g.beginPath();g.arc(x,y,k,0,tau);g.stroke();sunAt(g,x,y,9);bodyAt(g,x+k*Math.cos(w),y+k*Math.sin(w),8);g.fillStyle=TEXT;g.textAlign='center';g.fillText(`${R} UA · ${br(Math.sqrt(R**3/M))} anos`,x,300)});g.textAlign='left';out.textContent='T² / a³ tem o mesmo valor nas três órbitas.'}
  if(mode==='force'){pair(c,lab.m,lab.r);out.textContent='F = G · M · m / r²'}
  if(mode==='escape'){const g=clear(c),bound=launchPath(g,250,190,52,lab.v);bodyAt(g,250,190,17);bodyAt(g,302,190,5,'moon');out.textContent=bound?'O corpo continua preso, em uma elipse.':'O corpo escapou. O limite é √2 ≈ 1,41 vez a velocidade circular.'}
 }
 return {orbit,eccentric,swept,ellipse,renderChallenge,labMount,labUnmount,tick}
})()
