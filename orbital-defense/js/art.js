/* Arte gerada: globos que giram iluminados pelo Sol, coroa solar, anéis,
   discos de acreção, nebulosas e brilhos. Tudo é preparado uma vez e só copiado
   a cada quadro — nada de shadowBlur, que derruba placas de vídeo fracas. */
const Art=(()=>{
 const TAU=Math.PI*2,{sin,cos,sqrt,asin,atan2,min,max,floor,abs,pow,exp}=Math
 const clamp=(v,a,b)=>v<a?a:v>b?b:v
 const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)}
 const make=(w,h=w,read=false)=>{const c=document.createElement('canvas');c.width=max(1,Math.round(w));c.height=max(1,Math.round(h));c.g=c.getContext('2d',{willReadFrequently:read});return c}
 const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))
 const rgba=(hex,a)=>`rgba(${rgb(hex).join(',')},${a})`

 /* ---------- ruído ---------- */
 const perm=new Uint8Array(512);{let s=20267;const p=[...Array(256).keys()];for(let i=255;i>0;i--){s=(s*16807)%2147483647;const j=s%(i+1);[p[i],p[j]]=[p[j],p[i]]}for(let i=0;i<512;i++)perm[i]=p[i&255]}
 const fade=t=>t*t*(3-2*t)
 function noise(x,y,z=0){
  const X=floor(x),Y=floor(y),Z=floor(z),u=fade(x-X),v=fade(y-Y),w=fade(z-Z),a=X&255,b=Y&255,c=Z&255
  const h=(i,j,k)=>perm[perm[perm[(a+i)&255]+((b+j)&255)]+((c+k)&255)]
  const x00=h(0,0,0)+(h(1,0,0)-h(0,0,0))*u,x10=h(0,1,0)+(h(1,1,0)-h(0,1,0))*u,y0=x00+(x10-x00)*v
  if(w===0)return y0/255
  const x01=h(0,0,1)+(h(1,0,1)-h(0,0,1))*u,x11=h(0,1,1)+(h(1,1,1)-h(0,1,1))*u,y1=x01+(x11-x01)*v
  return (y0+(y1-y0)*w)/255
 }
 function fbm(x,y,z,octaves){let v=0,a=.5,t=0;for(let i=0;i<octaves;i++){v+=a*noise(x,y,z);t+=a;a*=.5;x=x*2.03+17.1;y=y*2.03+9.2;z=z&&z*2.03+4.7}return v/t}
 const seeded=seed=>()=>{seed=(seed*16807)%2147483647;return seed/2147483647}

 /* ---------- texturas esféricas (equirretangulares) ---------- */
 const TW=512,TH=256
 function texture(paint){
  const t=new Uint8ClampedArray(TW*TH*4)
  for(let j=0;j<TH;j++){const lat=Math.PI*(.5-(j+.5)/TH),cl=cos(lat),y=sin(lat);for(let i=0;i<TW;i++){const lon=TAU*(i+.5)/TW-Math.PI,c=paint(lon,lat,cl*cos(lon),y,cl*sin(lon));const k=(j*TW+i)*4;t[k]=c[0];t[k+1]=c[1];t[k+2]=c[2];t[k+3]=c[3]||0}}
  return t
 }
 const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
 const ramp=stops=>{const s=stops.map(([p,c])=>[p,rgb(c)]);return v=>{if(v<=s[0][0])return s[0][1];for(let i=1;i<s.length;i++)if(v<=s[i][0])return mix(s[i-1][1],s[i][1],(v-s[i-1][0])/(s[i][0]-s[i-1][0]));return s[s.length-1][1]}}

 // Desenrola a face fotografada do planeta e a espelha para fechar os 360°.
 function unwrap(img,tilt=0){
  const w=img.naturalWidth,h=img.naturalHeight,c=make(w,h,true);c.g.drawImage(img,0,0)
  const p=c.g.getImageData(0,0,w,h).data
  let x0=w,x1=0,y0=h,y1=0
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(p[(y*w+x)*4+3]>200){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  const cx=(x0+x1)/2,cy=(y0+y1)/2,R=min(x1-x0,y1-y0)/2-1
  // Média de brilho por distância ao centro: serve para retirar a sombra da borda.
  const sum=new Float64Array(33),n=new Float64Array(33)
  for(let y=y0;y<=y1;y+=2)for(let x=x0;x<=x1;x+=2){const r=Math.hypot(x-cx,y-cy)/R;if(r>=1)continue;const k=(y*w+x)*4,b=floor(r*32);sum[b]+=p[k]+p[k+1]+p[k+2];n[b]++}
  const ref=(sum[4]+sum[8]+sum[12])/max(1,n[4]+n[8]+n[12]),gain=[...sum].map((s,i)=>clamp(ref/max(1,s/max(1,n[i])),.75,1.45))
  const ct=cos(tilt),st=sin(tilt)
  return texture((lon,lat)=>{
   let l=lon;if(l>Math.PI/2)l=Math.PI-l;else if(l<-Math.PI/2)l=-Math.PI-l
   l*=.84;const b=lat*.88,X=cos(b)*sin(l),Y=-sin(b),x=X*ct-Y*st,y=X*st+Y*ct
   const px=clamp(cx+x*R,0,w-2),py=clamp(cy+y*R,0,h-2),ix=floor(px),iy=floor(py),fx=px-ix,fy=py-iy,k=(iy*w+ix)*4,g=gain[floor(min(.999,Math.hypot(x,y))*32)],o=[0,0,0]
   for(let q=0;q<3;q++){const a=p[k+q]+(p[k+4+q]-p[k+q])*fx,d=p[k+w*4+q]+(p[k+w*4+4+q]-p[k+w*4+q])*fx;o[q]=(a+(d-a)*fy)*g}
   return o
  })
 }

 /* A Terra é desenhada a partir de contornos simplificados dos continentes:
    espelhar uma foto criaria duas Américas. O canal alfa guarda as luzes das cidades. */
 const continents=[
  [-168,66,-156,71,-128,70,-110,73,-95,72,-82,70,-78,62,-92,58,-82,52,-79,55,-65,60,-56,52,-66,45,-70,42,-76,35,-81,31,-80,25,-83,29,-90,30,-97,27,-97,20,-91,18,-87,21,-88,16,-83,10,-79,9,-85,11,-95,16,-105,20,-110,24,-114,31,-118,34,-124,40,-124,48,-132,55,-145,60,-158,57,-165,60],
  [-55,60,-43,60,-22,70,-20,80,-40,83,-60,81,-68,77,-54,70],
  [-78,8,-72,12,-60,9,-50,1,-35,-6,-39,-17,-48,-27,-57,-36,-65,-42,-68,-52,-74,-52,-73,-38,-70,-20,-76,-14,-81,-5,-79,1],
  [-17,15,-13,26,-6,35,10,37,20,32,32,31,37,21,43,12,51,12,41,-2,40,-15,35,-24,28,-33,18,-34,12,-17,9,-1,9,4,-4,5,-12,8],
  [44,-16,50,-14,47,-25,44,-23],
  [-9,43,-9,37,-2,36,3,42,12,44,16,40,18,40,13,45,20,41,23,36,27,41,36,36,34,31,43,13,52,17,59,23,50,30,57,27,66,25,72,20,77,8,80,15,88,22,95,16,99,9,103,1,100,13,106,10,109,15,107,21,117,24,122,30,120,38,127,35,129,38,135,44,141,53,137,55,155,59,156,51,163,60,179,66,179,69,160,70,140,73,113,74,100,78,80,73,68,69,45,67,40,66,28,71,14,67,5,61,8,58,12,56,18,60,22,60,20,55,10,54,2,50,-4,48,-1,44],
  [-5,50,1,52,-3,58,-6,57],[130,32,140,35,142,41,145,44,140,42,136,36],[95,5,106,-6,103,-4],[109,1,117,7,118,1,115,-4,110,-3],[131,-1,141,-3,150,-10,142,-9,133,-4],
  [114,-22,122,-18,130,-12,136,-12,140,-17,142,-11,146,-19,153,-26,150,-37,144,-38,136,-35,130,-32,116,-35],[173,-35,178,-38,172,-44,167,-46]
 ]
 function earth(){
  const m=make(TW,TH,true),g=m.g;g.fillStyle='#fff'
  for(const c of continents){g.beginPath();for(let i=0;i<c.length;i+=2)g.lineTo((c[i]+180)/360*TW,(90-c[i+1])/180*TH);g.fill()}
  const land=g.getImageData(0,0,TW,TH).data
  const ocean=ramp([[0,'#0a2a5e'],[.6,'#114a8c'],[1,'#1d6fae']])
  return texture((lon,lat,x,y,z)=>{
   const dx=(fbm(x*7+3,y*7,z*7+9,3)-.5)*16,dy=(fbm(x*7+31,y*7+5,z*7,3)-.5)*12
   const u=((floor((lon+Math.PI)/TAU*TW+dx)%TW)+TW)%TW,v=clamp(floor((.5-lat/Math.PI)*TH+dy),0,TH-1)
   const deg=abs(lat)*57.3,rough=fbm(x*9,y*9+40,z*9+2,4),ice=deg+rough*16>84||(lat<0&&deg+rough*14>76)
   const isLand=land[(v*TW+u)*4]>127;let c,lights=0
   if(ice)c=[232,240,248]
   else if(isLand){
    const dry=smooth(10,24,deg)*(1-smooth(30,42,deg))+(rough-.5)*1.1
    c=mix([44,104,52],[196,164,104],clamp(dry,0,1));if(deg>50)c=mix(c,[112,122,104],smooth(50,68,deg));c=mix(c,[90,74,54],clamp((rough-.62)*3,0,.6))
    if(deg<58&&noise(x*46,y*46,z*46)>.66&&fbm(x*5+8,y*5,z*5,2)>.47)lights=230
   }else c=ocean(fbm(x*4,y*4+7,z*4,3))
   const q=fbm(x*3+fbm(x*4,y*4,z*4,2)*2.2,y*5,z*3+5,5),cloud=smooth(.53,.7,q)
   c=mix(c,[250,252,255],cloud*.92);return [c[0],c[1],c[2],lights*(1-cloud)]
  })
 }
 const bands=(stops,turb,freq)=>{const col=ramp(stops);return texture((lon,lat,x,y,z)=>{const w=(fbm(x*3,y*freq,z*3,4)-.5)*turb;return col(clamp((lat/Math.PI+.5)+w,0,1))})}
 // Estrelas: grãos finos e claros, filamentos quentes e poucas manchas, sem contraste de rocha.
 const star=(stops,f=6)=>{const col=ramp(stops);return texture((lon,lat,x,y,z)=>{
  const wx=fbm(x*3,y*3,z*3+9,3)*2,grain=1-abs(fbm(x*f*2.4+wx,y*f*2.4+wx,z*f*2.4,3)*2-1),flow=fbm(x*f*.55+wx,y*f*.55,z*f*.55+wx,4),spot=smooth(.33,.24,fbm(x*2+5,y*2,z*2,3))
  return col(clamp(.2+flow*.62+(grain-.72)*.75-spot*.3,0,1))
 })}
 // Rocha escura com fendas de lava, para o planeta errante.
 const lava=()=>texture((lon,lat,x,y,z)=>{const r=fbm(x*5,y*5,z*5,5),w=fbm(x*3+9,y*3,z*3,3),crack=1-abs(fbm(x*2.6+w,y*2.6+w,z*2.6+7,4)*2-1),hot=smooth(.93,.995,crack),base=34+r*70;return [base*1.02+hot*225,base*.86+hot*120,base*.8+hot*20,hot*255]})

 const globes={
  mercury:{img:'mercury',tilt:0,period:46},
  venus:{img:'venus',src:-.2,tilt:.05,period:-60,air:'#ffe2ac'},
  earth:{build:earth,tilt:.41,period:34,air:'#7fb8ff',night:true},
  mars:{img:'mars',tilt:.44,period:36,air:'#ffa87a'},
  jupiter:{img:'jupiter',tilt:.05,period:22,air:'#ffdcb4'},
  saturn:{build:()=>bands([[0,'#8d7a58'],[.14,'#b79c6c'],[.3,'#e3cd9c'],[.42,'#cfb27c'],[.5,'#f2e2b8'],[.6,'#d5b984'],[.72,'#ecd9aa'],[.86,'#bda274'],[1,'#8f805f']],.035,16),tilt:.3,period:22,air:'#ffeec6'},
  uranus:{build:()=>bands([[0,'#5fb3c4'],[.18,'#86d0da'],[.4,'#9fe0e6'],[.55,'#8fd6df'],[.75,'#aae8ea'],[.9,'#c9f4f2'],[1,'#dcfaf6']],.03,7),tilt:1.5,period:30,air:'#c5fbff'},
  neptune:{img:'neptune',src:.2,tilt:.49,period:28,air:'#7fb2ff'},
  moon:{img:'moon',tilt:.1,period:52},
  rogueMoon:{img:'enemy_rogueMoon',tilt:.2,period:26},
  boss:{build:lava,tilt:.25,period:30,air:'#ff7d3c',glow:true},
  sun:{build:()=>star([[0,'#b03a05'],[.28,'#e8700f'],[.5,'#ff9d22'],[.72,'#ffc64a'],[1,'#fff0b8']],9),tilt:.12,period:70,emit:true},
  miniSun:{build:()=>star([[0,'#c04a08'],[.28,'#f07f14'],[.5,'#ffad30'],[.75,'#ffd45e'],[1,'#fff6cc']],5),tilt:.12,period:30,emit:true},
  neutron:{build:()=>star([[0,'#1b55c8'],[.4,'#4f9cff'],[.7,'#a8dcff'],[1,'#ffffff']],4),tilt:.3,period:6,emit:true}
 }
 // Luz vinda da esquerda, onde fica o Sol do campo.
 const L=[-.80,-.26,.54]
 function globeTable(def,D){
  const R=D/2-1.5,c=D/2-.5,ct=cos(def.tilt),st=sin(def.tilt),list=[],air=def.air?rgb(def.air):null
  for(let py=0;py<D;py++)for(let px=0;px<D;px++){
   const x=(px-c)/R,y=(py-c)/R,d=x*x+y*y,r=sqrt(d);if(r>1+1/R)continue
   const z=sqrt(max(0,1-d)),X=x*ct+y*st,Y=-x*st+y*ct,lat=asin(clamp(-Y,-1,1)),lon=atan2(X,z)
   const row=clamp(floor((.5-lat/Math.PI)*TH),0,TH-1)*TW,col=(lon+Math.PI)/TAU*TW
   let shade,rim=0,dark=0
   if(def.emit)shade=.5+.6*pow(z,.5)
   else{const n=x*L[0]+y*L[1]+z*L[2],lit=smooth(-.18,.62,n);shade=.11+.95*lit*(.74+.26*z);dark=1-smooth(-.1,.2,n);rim=pow(1-z,2.6)*(.12+.88*smooth(-.35,.5,n))}
   list.push(py*D+px,row,col,shade,clamp((1-r)*R+.5,0,1)*255,rim,dark)
  }
  return {D,air,data:new Float32Array(list),canvas:make(D,D,true),pixels:null}
 }
 const textures={},ready={}
 function globeTexture(id){
  if(textures[id])return textures[id]
  const def=globes[id]
  if(def.img){const img=imgs[def.img];if(!img?.complete||!img.naturalWidth)return null;try{return textures[id]=unwrap(img,def.src||0)}catch{return textures[id]='foto'}}
  return textures[id]=def.build()
 }
 function paintGlobe(id,spin){
  const def=globes[id],g=ready[id],t=textures[id],a=g.data,D=g.D
  g.pixels||=g.canvas.g.createImageData(D,D)
  const o=g.pixels.data,shift=((spin%1)+1)%1*TW,air=g.air,night=def.night,glow=def.glow
  for(let i=0;i<a.length;i+=7){
   const k=a[i]*4,u=a[i+2]+shift,iu=u|0,f=u-iu,p=(a[i+1]+(iu&(TW-1)))*4,q=(a[i+1]+((iu+1)&(TW-1)))*4,s=a[i+3],rim=a[i+5]*205
   let r=(t[p]+(t[q]-t[p])*f)*s,gg=(t[p+1]+(t[q+1]-t[p+1])*f)*s,b=(t[p+2]+(t[q+2]-t[p+2])*f)*s
   if(night){const w=t[p+3]*a[i+6];r+=w;gg+=w*.76;b+=w*.38}
   else if(glow){const w=t[p+3]*(1-s*.5);r+=w;gg+=w*.42;b+=w*.08}
   if(air){r+=air[0]/255*rim;gg+=air[1]/255*rim;b+=air[2]/255*rim}
   o[k]=r;o[k+1]=gg;o[k+2]=b;o[k+3]=a[i+4]
  }
  g.canvas.g.putImageData(g.pixels,0,0)
 }
 // Aberto direto do disco (file://), o navegador não deixa ler a imagem:
 // o planeta fica parado, mas com a mesma luz vinda do Sol.
 function photo(id,D){
  const c=make(D),s=sprite(globes[id].img),g=c.g;if(s)g.drawImage(s,1,1,D-2,D-2);g.globalCompositeOperation='source-atop'
  const l=g.createLinearGradient(0,D*.3,D,D*.7);l.addColorStop(0,'rgba(4,6,14,0)');l.addColorStop(.48,'rgba(4,6,14,.1)');l.addColorStop(1,'rgba(4,6,14,.88)');g.fillStyle=l;g.fillRect(0,0,D,D);return {D,canvas:c,still:true}
 }
 const wanted=new Map();let cursor=0,built=0
 /* Devolve o globo pedido. Os quadros são repintados em rodízio por tick(),
    então dezenas de planetas custam o mesmo que três ou quatro. */
 function globe(id,size){
  const D=clamp(Math.ceil(size/16)*16,48,224)
  if(!ready[id]||ready[id].D<D){if(!textures[id]){if(built>=1||!globeTexture(id))return null;built++}if(textures[id]==='foto')ready[id]=photo(id,D);else{ready[id]=globeTable(globes[id],D);paintGlobe(id,0)}}
  if(!ready[id].still)wanted.set(id,clock);return ready[id].canvas
 }
 let clock=0,warmAt=.8
 function tick(dt,still){
  clock+=dt;built=0
  // Prepara as texturas aos poucos, ainda no menu: a batalha começa sem engasgo.
  if(clock>warmAt){const next=Object.keys(globes).find(id=>!textures[id]);if(next&&globeTexture(next)){built=1;warmAt=clock+.22}}
  const live=[...wanted].filter(([,t])=>clock-t<.5).map(([id])=>id);if(still||!live.length)return
  let budget=26000
  for(let i=0;i<live.length&&budget>0;i++){const id=live[cursor++%live.length];paintGlobe(id,clock/globes[id].period);budget-=ready[id].D**2*.8}
 }
 const isGlobe=id=>!!globes[id]

 /* ---------- brilhos e formas ---------- */
 const cache=new Map()
 const once=(key,build)=>{let v=cache.get(key);if(!v){v=build();if(v)cache.set(key,v)}return v}
 const glow=color=>once('g'+color,()=>{const c=make(128),g=c.g.createRadialGradient(64,64,0,64,64,64);for(const [p,a] of [[0,.95],[.12,.62],[.3,.27],[.55,.09],[.8,.02],[1,0]])g.addColorStop(p,rgba(color,a));c.g.fillStyle=g;c.g.fillRect(0,0,128,128);return c})
 const spark=color=>once('s'+color,()=>{const c=make(32),g=c.g.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'#fff');g.addColorStop(.28,rgba(color,.95));g.addColorStop(.6,rgba(color,.25));g.addColorStop(1,rgba(color,0));c.g.fillStyle=g;c.g.fillRect(0,0,32,32);return c})
 // Rastro: cabeça à direita, cauda à esquerda.
 const streak=color=>once('t'+color,()=>{const c=make(160,32);for(let i=0;i<16;i++){const w=16-i,a=.02+i*i*.0042,g=c.g.createLinearGradient(0,0,150,0);g.addColorStop(0,rgba(color,0));g.addColorStop(.7,rgba(color,a*.5));g.addColorStop(1,i>11?`rgba(255,255,255,${a})`:rgba(color,a));c.g.fillStyle=g;c.g.beginPath();c.g.moveTo(i*3,16);c.g.quadraticCurveTo(110,16-w*.8,148,16-w*.5);c.g.arc(148,16,max(.5,w*.5),-Math.PI/2,Math.PI/2);c.g.quadraticCurveTo(110,16+w*.8,i*3,16);c.g.fill()}return c})
 const tint=(id,color)=>once('i'+id+color,()=>{const s=sprite(id);if(!s)return null;const c=make(s.width,s.height);c.g.drawImage(s,0,0);c.g.globalCompositeOperation='source-in';c.g.fillStyle=color;c.g.fillRect(0,0,c.width,c.height);return c})
 // Cópia reduzida da imagem original: desenha mais nítida e bem mais barata.
 const sprite=id=>once('p'+id,()=>{const img=imgs[id];if(!img?.complete||!img.naturalWidth)return null;const k=min(1,200/max(img.naturalWidth,img.naturalHeight)),c=make(img.naturalWidth*k,img.naturalHeight*k);c.g.imageSmoothingQuality='high';c.g.drawImage(img,0,0,c.width,c.height);return c})
 // Estilhaços recortados do próprio inimigo.
 const shards=id=>once('h'+id,()=>{const s=isGlobe(id.replace('enemy_',''))?globe(id.replace('enemy_',''),128):sprite(id);if(!s)return null;const r=seeded(97+id.length*13),out=[],n=7,cx=s.width/2,cy=s.height/2;for(let i=0;i<n;i++){const c=make(s.width*.5,s.height*.5),a=i/n*TAU,b=a+TAU/n*(1+r()*.3),R=min(cx,cy)*(.72+r()*.3),mx=cos((a+b)/2)*R*.5,my=sin((a+b)/2)*R*.5;c.g.translate(c.width/2-cx-mx,c.height/2-cy-my);c.g.beginPath();c.g.moveTo(cx+cos((a+b)/2)*R*.1*r(),cy+sin((a+b)/2)*R*.1);c.g.lineTo(cx+cos(a)*R,cy+sin(a)*R);c.g.lineTo(cx+cos((a+b)/2)*R*1.1,cy+sin((a+b)/2)*R*1.1);c.g.lineTo(cx+cos(b)*R*.9,cy+sin(b)*R*.9);c.g.closePath();c.g.clip();c.g.drawImage(s,0,0);out.push(c)}return out})
 const bubble=color=>once('b'+color,()=>{const c=make(160),g=c.g.createRadialGradient(80,80,30,80,80,78);g.addColorStop(0,rgba(color,.02));g.addColorStop(.72,rgba(color,.1));g.addColorStop(.93,rgba(color,.5));g.addColorStop(1,rgba(color,0));c.g.fillStyle=g;c.g.fillRect(0,0,160,160);c.g.globalCompositeOperation='source-atop';c.g.strokeStyle=rgba(color,.3);c.g.lineWidth=1;for(let y=-1;y<9;y++)for(let x=-1;x<8;x++){const X=x*24+(y%2)*12,Y=y*20.8;c.g.beginPath();for(let k=0;k<7;k++)c.g.lineTo(X+13.4*sin(k*TAU/6),Y+13.4*cos(k*TAU/6));c.g.stroke()}const h=c.g.createRadialGradient(48,44,2,48,44,40);h.addColorStop(0,'rgba(255,255,255,.4)');h.addColorStop(1,'rgba(255,255,255,0)');c.g.fillStyle=h;c.g.fillRect(0,0,160,160);return c})

 // Coroa solar: línguas de fogo em duas camadas que giram em sentidos opostos.
 const corona=(layer,hot='#ffb24a',edge='#ff5a14')=>once('c'+layer+hot,()=>{
  const S=360,c=make(S,S,true),d=c.g.createImageData(S,S),o=d.data,a=rgb(hot),b=rgb(edge)
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){
   const X=(x-S/2)/(S/2),Y=(y-S/2)/(S/2),r=sqrt(X*X+Y*Y);if(r<.42||r>1)continue
   const ang=atan2(Y,X),q=(r-.5)/.5,n=fbm(cos(ang)*3.4+layer*20,sin(ang)*3.4,r*3+layer,4),f=fbm(cos(ang)*11+layer*7,sin(ang)*11,r*2.2,3)
   const v=clamp(pow(1-clamp(q,0,1),2.7)*(.32+1.5*pow(n,1.6)*(.5+f)),0,1)*(1-smooth(.86,1,r)),k=(y*S+x)*4,m=clamp(v*1.4,0,1)
   for(let i=0;i<3;i++)o[k+i]=b[i]+(a[i]-b[i])*m
   o[k+3]=v*255
  }
  c.g.putImageData(d,0,0);return c
 })
 // Anéis de Saturno vistos de cima; o desenho achata e gira.
 const rings=()=>once('rings',()=>{
  const S=320,c=make(S,S,true),d=c.g.createImageData(S,S),o=d.data
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){
   const r=Math.hypot(x-S/2,y-S/2)/(S/2);if(r<.55||r>1)continue
   const n=noise(r*70,3)*.5+noise(r*180,9)*.5,gap=1-smooth(.012,.0,abs(r-.855))*.95,inner=smooth(.55,.64,r),v=inner*gap*(1-smooth(.97,1,r))*(.4+.62*n)*(r<.7?.55:1),k=(y*S+x)*4
   o[k]=236;o[k+1]=212-r*14;o[k+2]=164-r*20;o[k+3]=clamp(v,0,1)*245
  }
  c.g.putImageData(d,0,0);return c
 })
 // Disco de acreção com braços espirais.
 const disk=(inner,outer)=>once('d'+inner+outer,()=>{
  const S=300,c=make(S,S,true),d=c.g.createImageData(S,S),o=d.data,a=rgb(inner),b=rgb(outer)
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){
   const X=(x-S/2)/(S/2),Y=(y-S/2)/(S/2),r=sqrt(X*X+Y*Y);if(r<.24||r>1)continue
   const ang=atan2(Y,X)+Math.log(r)*3.6,n=fbm(cos(ang)*2.6+4,sin(ang)*2.6,r*7,4),f=fbm(cos(ang)*7,sin(ang)*7+3,r*16,3)
   const v=clamp(pow(1-r,1.15)*smooth(.24,.34,r)*pow(n*1.35,2.4)*(.55+f)*2.5,0,1),k=(y*S+x)*4,m=clamp((r-.26)/.45,0,1)
   const w=clamp(v*1.5-.55,0,1)*(1-m)
   for(let i=0;i<3;i++){const base=a[i]+(b[i]-a[i])*m;o[k+i]=base+(255-base)*w}
   o[k+3]=v*255
  }
  c.g.putImageData(d,0,0);return c
 })
 // Véu de borda para congelamento e outros estados de tela inteira.
 const vignette=color=>once('v'+color,()=>{const c=make(320,180),g=c.g.createRadialGradient(160,90,62,160,90,190);g.addColorStop(0,rgba(color,0));g.addColorStop(1,rgba(color,.5));c.g.fillStyle=g;c.g.fillRect(0,0,320,180);return c})
 const horizon=color=>once('o'+color,()=>{const c=make(200),g=c.g.createRadialGradient(100,100,40,100,100,100);g.addColorStop(0,'#000');g.addColorStop(.12,'#000');g.addColorStop(.16,rgba(color,.95));g.addColorStop(.2,'rgba(255,255,255,.95)');g.addColorStop(.27,rgba(color,.55));g.addColorStop(.6,rgba(color,.08));g.addColorStop(1,rgba(color,0));c.g.fillStyle=g;c.g.fillRect(0,0,200,200);return c})
 const rock=i=>once('r'+i,()=>{const s=sprite('enemy_asteroid');if(!s)return null;const c=make(40),r=seeded(31+i*77);c.g.translate(20,20);c.g.rotate(r()*TAU);c.g.scale(1,.72+r()*.28);if('filter' in c.g)c.g.filter='brightness(1.7)';c.g.drawImage(s,-17,-17,34,34);return c})

 /* ---------- céu ---------- */
 const skies=[
  ['#2b3f86','#7a4fa8','#c98a5a',11],['#234a8f','#4d58c0','#b06fb0',29],['#155a82','#2f8fae','#8fd0d8',47],['#3b2f7c','#8a4c9e','#d99a72',61],
  ['#4a3418','#8f5a2c','#d8a860',83],['#4c2430','#a5523c','#e0a070',101],['#123f5c','#2b7f8c','#6f7fd0',131],['#3a1a4a','#93306a','#e0607a',163]
 ]
 function sky(w,h,index){
  const [c1,c2,c3,seed]=skies[index%skies.length],A=rgb(c1),B=rgb(c2),C=rgb(c3),nw=min(320,Math.ceil(w/4)),nh=Math.ceil(nw*h/w),n=make(nw,nh,true),d=n.g.createImageData(nw,nh),o=d.data,s=3.1/nw
  for(let y=0;y<nh;y++)for(let x=0;x<nw;x++){
   const X=x*s+seed,Y=y*s+seed*.7,qx=fbm(X*1.3,Y*1.3,0,3),qy=fbm(X*1.3+5.2,Y*1.3+1.3,0,3),v=fbm(X*1.5+qx*2.4,Y*1.5+qy*2.4,0,5),dust=smooth(.42,.68,fbm(X*2.6+qy*2+40,Y*2.6+qx*2,0,4))
   const band=exp(-pow((y/nh-.5-(x/nw-.5)*.34)*2.5,2)),e=smooth(.4,.86,v)*(.28+.85*band)*(1-dust*.72),hue=smooth(.3,.72,qx),core=smooth(.6,.82,v)*band,k=(y*nw+x)*4
   for(let i=0;i<3;i++)o[k+i]=[6,8,16][i]+(A[i]*(1-hue)+B[i]*hue)*e*.98+C[i]*core*(1-dust)*.34
   o[k+3]=255
  }
  n.g.putImageData(d,0,0)
  const c=make(w,h),g=c.g;g.imageSmoothingQuality='high';g.drawImage(n,0,0,w,h)
  const r=seeded(seed*991+7),area=w*h/1e6
  g.globalCompositeOperation='lighter'
  for(let i=0;i<area*620;i++){const x=r()*w,y=r()*h,m=pow(r(),7),t=r();g.fillStyle=t<.22?'#ffd9b0':t<.5?'#cfe0ff':'#fff';g.globalAlpha=.16+m*.8;const q=.45+m*1.25;g.beginPath();g.arc(x,y,q,0,TAU);g.fill()}
  for(let i=0;i<area*13;i++){const x=r()*w,y=r()*h,q=7+r()*17,t=r();g.globalAlpha=.4+r()*.4;g.drawImage(glow(t<.35?'#ffd2a0':'#bcd2ff'),x-q,y-q,q*2,q*2);if(q>18){g.strokeStyle='#ffffff';g.globalAlpha=.16;g.lineWidth=.8;g.beginPath();g.moveTo(x-q,y);g.lineTo(x+q,y);g.moveTo(x,y-q);g.lineTo(x,y+q);g.stroke()}}
  // Uma galáxia distante, em posição diferente a cada capítulo.
  g.save();g.globalAlpha=.42;g.translate(w*(.42+r()*.4),h*(.14+r()*.14));g.rotate(-.5+r());g.scale(.34,.12);g.drawImage(disk('#fff1d8',c2),-150,-150);g.globalAlpha=.8;g.drawImage(glow('#ffe9c8'),-75,-75,150,150);g.restore()
  g.globalCompositeOperation='source-over';g.globalAlpha=1
  const v=g.createRadialGradient(w*.5,h*.46,min(w,h)*.3,w*.5,h*.5,max(w,h)*.68);v.addColorStop(0,'rgba(3,4,10,0)');v.addColorStop(1,'rgba(3,4,10,.72)');g.fillStyle=v;g.fillRect(0,0,w,h)
  return c
 }
 return {TAU,make,rgba,noise,fbm,seeded,smooth,clamp,globe,isGlobe,tick,glow,spark,streak,tint,sprite,shards,bubble,corona,rings,disk,horizon,vignette,rock,sky,forget:()=>{for(const k of [...cache.keys()])if(k[0]==='h')cache.delete(k)}}
})()
