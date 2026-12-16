const W=384,H=192;
const TAU=Math.PI*2;
const mod=(x,n)=>(x%n+n)%n;
const mix=(a,b,t)=>a+(b-a)*t;
const clamp=x=>Math.max(0,Math.min(1,x));
const eased=x=>{x=clamp(x);return x*x*(3-2*x);};
function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
function oval(c,x,y,rx,ry,color){
  c.beginPath();c.fillStyle=color;c.ellipse(x,y,rx,ry,0,0,TAU);c.fill();
}
function poly(c,points,color){
  c.beginPath();c.fillStyle=color;points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();
}
function line(c,points,color,w=1){
  c.beginPath();c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();
}
function text(c,s,x,y,size=13,color='#fff',bold=false,align='left'){
  c.font=(bold?'700 ':'500 ')+size+'px system-ui,sans-serif';c.textAlign=align;c.fillStyle=color;c.fillText(s,x,y);
}
function gradient(c,top,bottom){
  const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,top);g.addColorStop(1,bottom);rect(c,0,0,W,H,g);
}
function cloud(c,x,y,s=1,colors=['#fff2df','#ffffff']){
  oval(c,x,y,32*s,7*s,colors[0]);oval(c,x-13*s,y-3*s,14*s,8*s,colors[1]);
  oval(c,x+6*s,y-7*s,20*s,12*s,colors[1]);
}
function tree(c,x,y,s=1,tone='#365d50',snow=false){
  rect(c,x-2*s,y-36*s,4*s,36*s,'#6f5949');
  for(let j=0;j<3;j++){
    const a=y-(12+j*12)*s,w=(14-j*2)*s;
    poly(c,[[x-w,a],[x,a-23*s],[x+w,a]],tone);
    if(snow)poly(c,[[x-w*.56,a-9*s],[x,a-23*s],[x+w*.61,a-8*s],[x,a-10*s]],'#dbe9ec');
  }
}
function hillside(c,y,color,t=0,rise=15){
  const pts=[[0,H]];
  for(let x=0;x<=W;x+=12)pts.push([x,y+Math.sin(x*.018+t)*rise+Math.cos(x*.034-t*.3)*rise*.34]);
  pts.push([W,H]);poly(c,pts,color);
}
function cat(c,x,y,s,fur,step=0,face=1){
  c.save();c.translate(x,y);c.scale(s*face,s);
  const swing=Math.sin(step);
  line(c,[[-9,-4],[-19,-12],[-21-swing*2,-16]],fur,3.8);
  oval(c,-4,-4,13,7,fur);
  for(let j=0;j<4;j++)line(c,[[-10+j*6,-2],[-10+j*6+swing*(j%2?2:-2),4]],fur,3.8);
  oval(c,10,-9,8,7,fur);
  poly(c,[[4,-12],[5,-22],[11,-15]],fur);poly(c,[[11,-16],[17,-21],[18,-12]],fur);
  oval(c,13,-10,1.5,1.2,'#ffe7a0');oval(c,17,-7,1.25,1.1,'#e7b897');
  c.restore();
}
function bug(c,x,y,t){
  const flap=1+Math.abs(Math.sin(t*13))*6;
  oval(c,x-4,y-2,5,flap,'#f6bb7e');oval(c,x+4,y-2,5,flap,'#eab891');
  oval(c,x,y,1.7,3.7,'#493c44');
}
function stamp(c,channel,title,sub){
  rect(c,9,9,17,17,'#f5bd79');text(c,channel,17.5,22,12,'#202b2e',true,'center');
  text(c,title,32,21,11,'#fff',true);
  if(sub){rect(c,0,H-28,W,28,'rgba(18,25,37,.75)');text(c,sub,12,181,12,'#fff4dd');}
}
function lanternFilm(c,t){
  const act=Math.min(2,Math.floor(t/6)),q=mod(t,6)/6;
  gradient(c,act===0?'#27344f':'#111c38','#be8676');
  oval(c,306,47,17,16,'#fff1bd');
  hillside(c,98,'#4e6377',.9);hillside(c,116,'#35495c',2.8);hillside(c,139,'#273b4a',1.9,6);
  for(let i=0;i<7;i++)tree(c,21+i*46,130+(i%2)*9,.60+(i%3)*.09,'#293b45');
  if(act===0){
    const x=mix(61,199,q);
    cat(c,x,149,1.11,'#d39870',t*7);oval(c,x+25,136,13,11,'rgba(255,208,118,.22)');
    rect(c,x+22,128,6,9,'#ffc774');line(c,[[x+23,130],[x+24,124],[x+28,130]],'#9f7356',1.4);
  }else if(act===1){
    for(let i=0;i<7;i++){
      const x=55+i*42,y=122-eased(q)*63+(i%3)*5+i*.6;
      oval(c,x,y,13,11,'rgba(255,198,98,.20)');rect(c,x-4,y-6,8,10,'#ffc868');
      rect(c,x-4,y+4,8,2,'#9f6758');
    }
    cat(c,148,148,1.12,'#d39870',0);
  }else{
    for(let i=0;i<12;i++){
      const x=25+i*30+Math.sin(t*.9+i)*7,y=mod(77+i*17-t*8,110)-12;
      oval(c,x,y,8,7,'rgba(255,189,86,.18)');rect(c,x-2,y-2,4,5,'#ffd88b');
    }
    cat(c,83,142,1.36,'#d39870',0);cat(c,109,145,1.05,'#baa0a2',0,-1);
    text(c,'A ÚLTIMA LANTERNA',235,141,15,'#ffe0a8',true,'center');
  }
  stamp(c,'1','CINE POCKET',['Uma luz perdida na trilha','Ela não era a única acesa','O caminho de volta enfim apareceu'][act]);
}
function waveFilm(c,t){
  const act=Math.min(2,Math.floor(t/5)),q=mod(t,5)/5;
  gradient(c,act===0?'#82bfc9':'#cda27f','#ffddaa');
  oval(c,302,67,17,16,'#ffebbd');
  hillside(c,107,'#679ba0',1.4,10);rect(c,0,107,W,H-107,'#528e99');
  for(let i=0;i<8;i++){
    const x=mod(i*61+Math.sin(t*1.9+i)*19,W+28)-14,y=116+(i%4)*11;
    line(c,[[x,y],[x+19,y]],i%2?'#8ec1bd':'#b2cdc4',1.15);
  }
  const wave=act===1?Math.sin(q*Math.PI)*32:3, bx=act===0?mix(76,170,q):act===1?mix(169,243,q):mix(244,296,q);
  c.save();c.translate(bx,122-wave);c.rotate(Math.sin(t*2.3)*.16);
  poly(c,[[-25,0],[25,0],[14,11],[-12,11]],'#855648');
  rect(c,-1,-36,2,36,'#e8c294');poly(c,[[2,-34],[20,-4],[2,-4]],'#ffe7b8');
  c.restore();
  if(act===2){rect(c,307,103,77,8,'#ad8062');rect(c,320,110,5,26,'#765844');rect(c,352,110,5,26,'#765844');}
  stamp(c,'2','CURTA • MARÉ DE PAPEL',['O barquinho partiu sozinho','O vento virou no meio da baía','Uma luz no cais mostrou onde parar'][act]);
}
function nature(c,t){
  gradient(c,'#80bdbc','#f8dda1');
  cloud(c,mod(33+t*10,W+75)-28,49,.9);
  hillside(c,116,'#9db987',1.3,13);hillside(c,136,'#668e69',2.7,8);
  for(let i=0;i<13;i++){
    const x=i*30+9,y=150+i%3*8;
    line(c,[[x,y],[x+Math.sin(t*2+i)*3,y-16]],'#446e57',2);
    oval(c,x+Math.sin(t*2+i)*3,y-17,5,4,i%2?'#edbd7e':'#ea9990');
  }
  for(let i=0;i<3;i++)bug(c,mod(33+i*106+t*(19+i*4),W),88+Math.sin(t*3+i)*18,t+i);
  stamp(c,'3','JANELA NATUREZA','Borboletas no jardim • câmera ao vivo');
}
function race(c,t){
  rect(c,0,0,W,H,'#bb9a80');rect(c,0,39,W,108,'#88a480');
  for(let i=0;i<4;i++){
    const y=60+i*29;
    rect(c,0,y-13,W,26,i%2?'#b87963':'#c8886a');
    line(c,[[0,y+13],[W,y+13]],'#f4ddb8',1.2);
    for(const x of [112,219])rect(c,x,y-4,6,9,'#f8db95');
    for(let j=0;j<4;j++)rect(c,333+(j%2)*5,y-10+j*5,5,5,'#fff2ce');
    const run=mod(t*(42+i*3),412)-30;
    const jump=Math.max(0,1-Math.abs(mod(run-114,109)-.2)*.33)*14;
    cat(c,run,y+2-jump,.66,['#f0b276','#674b4e','#ead6b8','#8a758b'][i],t*(9+i));
  }
  stamp(c,'4','ESPORTES • CORRIDA DE PATAS','Pista do bairro • quatro competidores');
}
function ad(c,t,second=false){
  const beat=Math.floor(t/2.7)%3,p=mod(t,2.7)/2.7;
  gradient(c,second?'#91aba7':'#cf8a83',second?'#e6d8ad':'#f6c894');
  for(let i=0;i<7;i++)oval(c,36+i*55,24+(i%3)*56+Math.sin(t*4+i)*7,12,12,'rgba(255,250,231,.19)');
  const y=107-12*Math.sin(eased(p)*Math.PI),x=105;
  if(second){
    oval(c,x,y+34,48,10,'#8faba0');oval(c,x,y+23,40,13,'#688d86');
    oval(c,x,y+16,40,10,'#badcce');oval(c,x,y+16,34,6,'#82bab8');
    oval(c,x,y+16,mod(t*18,24)+6,2,'#e6f3e4');
    text(c,['GOTA MANSINHA','ÁGUA FRESCA','ATÉ O ÚLTIMO GOLE'][beat],171,96,19,'#36534f',true);
    text(c,'Fonte para os amigos de quatro patas',172,120,10,'#445b52');
  }else{
    rect(c,x-32,y-40,64,74,'#a45e60');rect(c,x-29,y-38,58,66,'#df9a76');rect(c,x-28,y-17,56,29,'#f5dca9');
    cat(c,x-6,y-.5,.56,'#a7625d',0);
    text(c,['BISCOITOS PATINHA','CROC DE VERDADE','FEITOS PARA DIVIDIR'][beat],168,96,18,'#663d49',true);
    text(c,'O lanche oficial do recreio',169,120,11,'#653e4a');
  }
  stamp(c,'★','INTERVALO','Comercial fictício de Pocket Companions');
}
function chrome(c,t,label){
  rect(c,0,0,W,H,'#e9e7db');rect(c,0,0,W,21,'#48616a');
  ['#de8b7c','#efd18b','#a3c396'].forEach((color,i)=>oval(c,10+i*10,10,3,3,color));
  rect(c,51,3,151,17,'#749096');text(c,label,60,15,10,'#f7e4cb');
  rect(c,0,21,W,24,'#c8d6c9');text(c,'‹   ›   ↻',8,37,13,'#405d60');
  rect(c,60,25,302,15,'#f0ede2');text(c,'pocket.local/'+label.toLowerCase(),66,36,9,'#537171');
}
function pointer(c,x,y){
  poly(c,[[x,y],[x+1,y+13],[x+5,y+10],[x+9,y+15],[x+12,y+12],[x+8,y+8],[x+13,y+7]],'#263f48');
  poly(c,[[x+1,y+2],[x+2,y+10],[x+5,y+8],[x+10,y+6]],'#ffffed');
}
function browser(c,t){
  const stage=Math.min(2,Math.floor(t/4)),q=mod(t,4)/4;
  chrome(c,t,'PataBusca');
  if(stage===0){
    text(c,'PataBusca',192,86,29,'#416b72',true,'center');
    rect(c,66,98,251,27,'#faf8ed');
    const typed='parques perto de casa'.slice(0,Math.floor(q*28));text(c,typed,77,116,13,'#476464');
    if(mod(t,.9)<.55)rect(c,79+typed.length*7,104,1,13,'#5f7778');
    text(c,'Pesquisar',193,148,12,'#536e6b',true,'center');
  }else if(stage===1){
    for(let i=0;i<3;i++){
      const y=70+i*35;
      text(c,['Parque das Patas','Trilha do Lago','Praça da Feira'][i],41,y,14,'#326971',true);
      text(c,['Árvores, fontes e locais para brincar.','Uma caminhada à sombra.','Barracas e petiscos neste sábado.'][i],41,y+14,10,'#657369');
    }
    pointer(c,mix(242,148,eased(q)),mix(153,65,eased(q)));
  }else{
    rect(c,30,60,154,103,'#b4c7a4');for(let i=0;i<4;i++)tree(c,48+i*34,138,.66,'#668d69');
    text(c,'Parque das Patas',206,85,16,'#41676b',true);
    text(c,'Área verde • água • descanso',207,109,11,'#596e5d');
    text(c,'Aberto até o pôr do sol',207,132,11,'#596e5d');
  }
}
function map(c,t){
  chrome(c,t,'Mapa');
  rect(c,12,53,360,127,'#a8c1a2');
  for(let i=0;i<5;i++)rect(c,31+i*74,53,11,127,'#e9daba');
  for(let i=0;i<3;i++)rect(c,12,63+i*44,360,9,'#e9daba');
  const p=(Math.floor(t*5)%35)/35,x=mix(48,320,eased(p));
  line(c,[[48,158],[107,158],[107,112],[x,112],[x,73]],'#6a8997',4);
  oval(c,x,112,6,6,'#f4d396');oval(c,324,70,7,7,'#ba6d67');
  text(c,'Rota do lago',22,175,11,'#345a61',true);
  pointer(c, x+14,125);
}
// Every shot is derived from its timeline, so catalog seeking and autoplay agree.
const TRACK={left:18,right:366,top:54,bottom:171,floor:139,runner:98,speed:59};
const RUN_OBSTACLES=[{at:3.72,h:14,coin:true},{at:5.59,h:18,coin:true},
  {at:7.52,h:14,coin:true},{at:9.38,h:20,coin:true}];
export function pocketRunnerState(t){
  const elapsed=mod(t,11);
  let jump=0,points=0;
  const obstacles=RUN_OBSTACLES.map(o=>{
    const x=TRACK.runner+(o.at-elapsed)*TRACK.speed;
    const u=(elapsed-(o.at-.37))/.73;
    if(u>0&&u<1)jump=Math.max(jump,4*u*(1-u)*33);
    if(elapsed>=o.at+.18)points+=150;
    return {...o,x,passed:elapsed>=o.at+.18,coinCollected:elapsed>=o.at};
  });
  return {elapsed,jump,points,obstacles};
}
function runner(c,t){
  const {elapsed,jump,points,obstacles}=pocketRunnerState(t);
  chrome(c,t,'Patinha Run');
  rect(c,18,54,348,117,'#a6c5b9');
  c.save();c.beginPath();c.rect(18,54,348,117);c.clip();
  for(let i=0;i<5;i++){const x=mod(i*92-elapsed*11,462)-26;tree(c,x,138,.73,'#668c7b');}
  rect(c,18,139,348,32,'#9d755d');
  rect(c,18,139,348,5,'#d7ac74');
  for(let i=0;i<14;i++)rect(c,mod(i*29-elapsed*TRACK.speed,410)-19,151+i%3*5,7,1,'#ba8c64');
  for(const o of obstacles){
    if(o.x<0||o.x>W+16)continue;
    const y=TRACK.floor-o.h;
    rect(c,o.x-8,y,16,o.h,'#9c674d');
    rect(c,o.x-9,y,18,4,'#dfab6d');
    line(c,[[o.x-6,y+6],[o.x+5,TRACK.floor-2]],'#ba865b',1);
    if(!o.coinCollected){
      const pulse=.75+Math.sin(elapsed*7)*.17;
      oval(c,o.x,95,4*pulse,5,'#edb34c');oval(c,o.x,94,2*pulse,3,'#ffe5a0');
    }else if(elapsed-o.at<.27){
      const spread=(elapsed-o.at)*43;
      c.save();c.globalAlpha=1-clamp((elapsed-o.at)/.27);
      for(let j=0;j<4;j++)oval(c,TRACK.runner+Math.cos(j*TAU/4)*spread,95+Math.sin(j*TAU/4)*spread,2,2,'#ffe19d');
      c.restore();
    }
  }
  const cx=TRACK.runner;
  oval(c,cx,TRACK.floor+1,mix(15,8,jump/33),2.1,'rgba(80,61,54,.22)');
  cat(c,cx,TRACK.floor-3.4-jump,.85,'#a86854',jump>2?.20:elapsed*13);
  rect(c,257,58,101,20,'rgba(47,71,76,.83)');
  text(c,'PONTOS '+String(points).padStart(3,'0'),268,72,11,'#ffedc4',true);
  if(elapsed<.8||elapsed>10.60){
    const fade=elapsed<.8?1-eased(elapsed/.8):eased((elapsed-10.60)/.40);
    c.save();c.globalAlpha=fade;rect(c,18,54,348,117,'#354a4f');
    text(c,'PATINHA RUN',192,109,20,'#ffe5a4',true,'center');
    text(c,'CORRA • PULE • COLETE',192,132,10,'#d3eadb',true,'center');c.restore();
  }
  c.restore();
}

const BLOCK_FIELD={l:101,r:283,top:62,bottom:166,paddleY:154,half:16,radius:3.1};
const BLOCK_ROWS=4,BLOCK_COLS=9;
const BLOCK_GRID=Array.from({length:BLOCK_ROWS*BLOCK_COLS},(_,i)=>({
 x:111+(i%BLOCK_COLS)*18,y:67+Math.floor(i/BLOCK_COLS)*12,w:15,h:9,color:i%BLOCK_COLS
}));
let replay;
function buildBlockReplay(){
  const f=BLOCK_FIELD,table=[];
  let x=172,y=145,vx=73,vy=-110,paddle=174,score=0,blocks=Array(BLOCK_GRID.length).fill(true),flash=-1,flashTTL=0;
  for(let tick=0;tick<=9*120;tick++){
    table.push({x,y,paddle,score,blocks:[...blocks],flash:flashTTL>0?flash:-1});
    const ox=x,oy=y,r=f.radius;
    const target=vy>0?x+vx*(f.paddleY-y-r)/Math.max(1,vy):x;
    const span=f.r-f.l-2*r,bounced=mod(target-f.l-r,2*span);
    const finalX=f.l+r+(bounced<=span?bounced:2*span-bounced);
    const want=Math.max(f.l+f.half,Math.min(f.r-f.half,finalX+Math.sin(tick/117)*7));
    paddle+=Math.max(-1.65,Math.min(1.65,(want-paddle)*.21));
    x+=vx/120;y+=vy/120;
    if(x< f.l+r){x=f.l+r;vx=Math.abs(vx);}
    if(x> f.r-r){x=f.r-r;vx=-Math.abs(vx);}
    if(y< f.top+r){y=f.top+r;vy=Math.abs(vy);}
    if(vy>0 && oy+r<=f.paddleY && y+r>=f.paddleY && Math.abs(x-paddle)<=f.half+r){
      y=f.paddleY-r;vy=-Math.abs(vy);
      vx=Math.max(-105,Math.min(105,vx*.87+(x-paddle)*3.6));
      if(Math.abs(vx)<23)vx=23*(vx<0?-1:1);
    }
    for(const [i,b] of BLOCK_GRID.entries()){
      if(!blocks[i]||x+r<b.x||x-r>b.x+b.w||y+r<b.y||y-r>b.y+b.h)continue;
      const hitY=oy-r>=b.y+b.h||oy+r<=b.y;
      if(hitY){vy=-vy;y=oy;}
      else{vx=-vx;x=ox;}
      blocks[i]=false;score+=100;flash=i;flashTTL=17;break;
    }
    if(y>f.bottom+r){x=paddle;y=145;vx=63;vy=-110;}
    flashTTL--;
  }
  return table;
}
export function pocketBlocksState(t){
  const sample=mod(t,9)*120,frame=Math.floor(sample),p=sample-frame;
  const a=(replay??=buildBlockReplay())[frame],b=replay[frame+1];
  return {...a,x:mix(a.x,b.x,p),y:mix(a.y,b.y,p),paddle:mix(a.paddle,b.paddle,p)};
}
function blocks(c,t){
  const elapsed=mod(t,9),state=pocketBlocksState(elapsed),f=BLOCK_FIELD;
  chrome(c,t,'Gotas');
  rect(c,18,53,348,123,'#526a7b');
  rect(c,101,62,182,104,'#293f55');
  for(let y=73;y<166;y+=12)rect(c,101,y,182,1,'#324b60');
  for(const [i,b] of BLOCK_GRID.entries()){
    if(state.blocks[i]){
      const hue=['#efc87e','#dc8f7b','#8eb9a7','#aba2c2'][i%4];
      rect(c,b.x,b.y,b.w,b.h,hue);rect(c,b.x+1,b.y+1,b.w-2,1,'rgba(255,255,255,.35)');
    }else if(i===state.flash){
      oval(c,b.x+b.w/2,b.y+b.h/2,8,5,'rgba(250,222,159,.40)');
    }
  }
  oval(c,state.x,state.y,f.radius,f.radius,'#ffedb7');
  rect(c,state.paddle-f.half,f.paddleY,f.half*2,5,'#e0ad71');
  rect(c,state.paddle-f.half+2,f.paddleY+1,f.half*2-4,1,'#fee1a6');
  text(c,'PATA',35,78,12,'#ffebbf',true);text(c,'ARCADE',35,93,12,'#ffebbf',true);
  text(c,'PONTOS',295,78,10,'#f7d898',true);text(c,String(state.score).padStart(4,'0'),295,96,14,'#fdf5d4',true);
  text(c,'FASE 01',34,151,10,'#b5d5cc',true);
  if(elapsed<.5||elapsed>8.72){
    c.save();c.globalAlpha=elapsed<.5?1-eased(elapsed/.5):eased((elapsed-8.72)/.28);rect(c,101,62,182,104,'#263d51');
    text(c,'GOTAS',192,113,18,'#ffdf9a',true,'center');c.restore();
  }
}
function gallery(c,t){
  chrome(c,t,'Galeria');
  for(let i=0;i<4;i++){
    const x=13+i*92,y=i===Math.floor(t*.8)%4?55:65;
    rect(c,x,y,83,87,'#faf0d5');rect(c,x+5,y+5,73,59,['#9bc0b4','#d6a994','#98adc3','#b3a8bf'][i]);
    oval(c,x+59,y+19,9,8,'#ffe3aa');cat(c,x+30,y+52,.78,['#f1c187','#7c837b','#c88a72','#ece0bd'][i],0);
    text(c,['Jardim','Minha casa','Na chuva','Brincadeira'][i],x+6,y+79,9,'#5d6264');
  }
  const scale=.5+.5*Math.sin(t*2.3);
  pointer(c,22+Math.floor(t*.8)%4*92,153-scale*16);
}

export function drawClinicDisplay(c,t,mode='monitor'){
  const w=c.canvas?.width||384,h=c.canvas?.height||192;
  c.save();c.scale(w/384,h/192);
  rect(c,0,0,384,192,'#182b31');
  if(mode==='scale'){
    rect(c,10,11,364,169,'#28464a');text(c,'BALANÇA • TESTE DO VISOR',192,54,22,'#a5cbc0',true,'center');
    const values=['--.--','0.00','0.90','1.75','2.10','2.40'];
    const frame=Math.min(values.length-1,Math.floor(t*3.1));
    text(c,values[frame],175,128,60,'#b5ebcc',true,'center');
    text(c,'kg',288,125,27,'#badbc9',true);
    text(c,t<1.55?'DEMONSTRAÇÃO':'LEITURA SIMULADA',192,160,17,'#96bea9',false,'center');
  }else{
    text(c,'MONITOR VET  •  DEMONSTRAÇÃO',16,21,13,'#ceedde',true);
    rect(c,9,31,259,140,'#203b40');rect(c,279,31,95,140,'#254851');
    for(let x=14;x<267;x+=19)line(c,[[x,33],[x,167]],'#335758',.85);
    for(let y=42;y<170;y+=16)line(c,[[12,y],[266,y]],'#335758',.85);
    const curve=[];
    for(let x=13;x<266;x+=2){
      const p=mod(x*.010-t*.88,1);
      const bump=.12*Math.exp(-Math.pow((p-.21)*19,2))+.36*Math.exp(-Math.pow((p-.36)*41,2))-.20*Math.exp(-Math.pow((p-.40)*37,2))+.16*Math.exp(-Math.pow((p-.64)*15,2));
      curve.push([x,84-bump*98]);
    }
    line(c,curve,'#9bdbaa',2.5);
    const resp=[];
    for(let x=13;x<266;x+=3)resp.push([x,133+Math.sin(x*.038-t*2.3)*16*(.72+.23*Math.sin(t))]);
    line(c,resp,'#9bc6d8',2.0);
    text(c,'SINAL',289,57,13,'#d0ece2',true);text(c,'OK',289,90,29,'#9cdbad',true);
    text(c,'MODO',289,117,13,'#d0ece2',true);text(c,'SIM',289,148,25,'#a9cdda',true);
    text(c,'Sem leitura de um paciente real',14,184,10,'#a8c7c4',false);
  }
  c.restore();
}

const TV=[
  {name:'Curta • A Última Lanterna',duration:18,draw:lanternFilm},
  {name:'Curta • Maré de Papel',duration:15,draw:waveFilm},
  {name:'Natureza • Borboletas',duration:9,draw:nature},
  {name:'Esportes • Corrida de Patas',duration:10,draw:race},
  {name:'Comercial • Biscoitos Patinha',duration:8.1,draw:(c,t)=>ad(c,t,false)},
  {name:'Comercial • Fonte Gota Mansinha',duration:8.1,draw:(c,t)=>ad(c,t,true)},
];
const PC=[
  {name:'Navegador • Busca e resultados',duration:12,draw:browser},
  {name:'Navegador • Mapa do bairro',duration:8,draw:map},
  {name:'Jogo simulado • Patinha Run',duration:11,draw:runner},
  {name:'Jogo simulado • Gotas',duration:9,draw:blocks},
  {name:'Navegador • Galeria dos pets',duration:8,draw:gallery},
];
export function screenPrograms(type){return type==='tv'?TV:PC;}
export function drawScreenProgram(c,type,t,selection=-1){
  const clips=screenPrograms(type);
  if(selection>=0 && clips[selection]){
    const clip=clips[selection];clip.draw(c,mod(t,clip.duration));return clip.name;
  }
  let tick=mod(t,clips.reduce((s,x)=>s+x.duration,0));
  for(const clip of clips){
    if(tick<clip.duration){clip.draw(c,tick);return clip.name;}
    tick-=clip.duration;
  }
  clips[0].draw(c,0);return clips[0].name;
}

export const WINDOW_PREVIEWS=[
 {name:'Manhã clara',phase:'morning',weather:'clear',season:'spring'},
 {name:'Dia de sol',phase:'day',weather:'sunshine',season:'summer'},
 {name:'Fim de tarde com chuva',phase:'sunset',weather:'rain',season:'autumn'},
 {name:'Noite com neve',phase:'night',weather:'snow',season:'winter'},
 {name:'Neblina de manhã',phase:'morning',weather:'fog',season:'autumn'},
 {name:'Temporal',phase:'day',weather:'thunderstorm',season:'summer'},
];
function viewDetails(c,place,t,{night,snow,fall,fog,rain}){
  const colors=night?{grass:'#354858',light:'#81939a',path:'#7e6b62',wood:'#5c4c51',leaf:'#526a68',wall:'#6c7784',roof:'#49475f',water:'#475b76',lamp:'#f5d58f'}:
    snow?{grass:'#d2e0dc',light:'#f4ebd7',path:'#c2bbb0',wood:'#7e6c62',leaf:'#9dbab3',wall:'#dbc7ab',roof:'#8f7275',water:'#96b2c3',lamp:'#f5d58f'}:
    fall?{grass:'#aa9f78',light:'#f9e4af',path:'#d9ba90',wood:'#986f5c',leaf:'#ac9270',wall:'#dfb9a1',roof:'#a16b62',water:'#85adac',lamp:'#f3cd8b'}:
    {grass:'#8eaf80',light:'#f7e0ac',path:'#d7bd98',wood:'#997b61',leaf:'#77a07a',wall:'#dfcbb1',roof:'#aa7668',water:'#81b7c2',lamp:'#f5d58f'};
  const gate=(x,y,s=1)=>{
    for(const sign of [-1,1]){
      rect(c,x+sign*13*s,y-28*s,3*s,27*s,colors.wood);
      oval(c,x+sign*13*s+1.5*s,y-29*s,2.7*s,2*s,colors.light);
    }
    for(let i=-2;i<=2;i++)rect(c,x+i*4*s,y-20*s,2*s,19*s,colors.wood);
    line(c,[[x-13*s,y-15*s],[x+13*s,y-15*s]],colors.wood,2.5*s);
  };
  const bench=(x,y,s=1)=>{
    rect(c,x-11*s,y-8*s,22*s,3*s,colors.light);rect(c,x-11*s,y-13*s,22*s,3*s,colors.wood);
    rect(c,x-8*s,y-6*s,2*s,7*s,colors.wood);rect(c,x+7*s,y-6*s,2*s,7*s,colors.wood);
  };
  const flower=(x,y,color)=>{
    line(c,[[x,y+7],[x-1,y]],colors.leaf,1.2);oval(c,x-1,y,2.0,1.6,color);
  };
  const lamp=(x,y,s=1)=>{
    if(night){const halo=c.createRadialGradient(x,y-24*s,1,x,y-24*s,16*s);halo.addColorStop(0,'rgba(255,214,136,.46)');halo.addColorStop(1,'rgba(255,212,133,0)');oval(c,x,y-24*s,16*s,16*s,halo);}
    rect(c,x-1.35*s,y-22*s,2.7*s,22*s,colors.wood);
    rect(c,x-3.7*s,y-29*s,7.4*s,7*s,colors.lamp);
    poly(c,[[x-5*s,y-29*s],[x,y-33*s],[x+5*s,y-29*s]],colors.roof);
  };
  const path=(x,w)=>{
    poly(c,[[x-6,127],[x+10,128],[x+w,192],[x-w,192]],colors.path);
    for(let i=0;i<5;i++){
      const v=i/5;
      line(c,[[x-mix(5,w,v),136+v*v*58],[x+mix(8,w,v),136+v*v*58]],'rgba(255,238,199,.31)',.85);
    }
  };
  if(place==='kitchen'||place==='clinic'){
    poly(c,[[0,151],[384,151],[384,169],[0,176]],night?'#52606f':'#a5aaa7');
    for(let i=0;i<8;i++)line(c,[[i*51,161],[i*51+19,161]],colors.light,1.1);
    rect(c,0,171,384,4,colors.path);
    for(const [x,s] of [[96,.84],[266,.92]])lamp(x,163,s);
    for(let i=0;i<7;i++)flower(15+i*20,181+(i%2)*4,i%3?'#e9bd9c':'#e6ca83');
    if(place==='clinic'){
      rect(c,261,115,29,18,colors.wall);
      rect(c,270,119,11,10,night?'#6fa39e':'#7da99b');
      for(const [x,y] of [[273,122],[277,122],[275,120],[279,124],[276,127]])oval(c,x,y,1.5,1.5,colors.light);
      for(const x of [208,227,246])line(c,[[x,169],[x+2,177]],colors.light,2);
    }
  }else if(place==='bathroom'){
    oval(c,225,162,65,16,colors.wood);oval(c,225,160,61,13,colors.water);
    for(let i=0;i<8;i++){
      const x=180+i*12,y=159+(i%2)*6;
      oval(c,x,y,3.7,1.3,colors.leaf);if(i%2===0)oval(c,x,y-.6,1.6,1.1,'#dcadba');
    }
    for(const [x,s] of [[83,.79],[311,.74]])gate(x,162,s);
    for(let i=0;i<11;i++)flower(54+mod(i*20+t*.28,91),174+Math.sin(i)*4,i%2?'#ddd0a2':'#e5acac');
  }else if(place==='playroom'){
    path(181,38);bench(119,156,1.0);bench(269,150,.82);
    const kx=244+Math.sin(t*1.3)*(rain?3:13),ky=71+Math.cos(t*1.4)*7;
    if(!rain&&!fog){
      line(c,[[kx,ky+10],[kx-2,ky+27],[kx-12,ky+44]],colors.light,.9);
      poly(c,[[kx,ky-12],[kx-10,ky],[kx,ky+13],[kx+11,ky]],'#db9f8e');
      line(c,[[kx-9,ky],[kx+10,ky]],colors.light,1);
    }
    gate(178,131,.78);
    for(let i=0;i<6;i++)flower(235+i*8,178+i%2*6,'#eac98b');
  }else if(place==='bedroom'){
    oval(c,270,166,67,10,colors.water);
    for(let i=0;i<5;i++){const x=223+i*20+Math.sin(t+i)*4;line(c,[[x,163+i%2*2],[x+11,163+i%2*2]],colors.light,.7);}
    path(107,30);bench(168,149,.78);
    for(let i=0;i<7;i++)flower(18+i*14,174+i%2*5,'#e0afb2');
    const cottageX=263;
    rect(c,cottageX,118,45,26,colors.wall);poly(c,[[cottageX-5,119],[cottageX+21,100],[cottageX+50,119]],colors.roof);
    rect(c,cottageX+13,126,7,7,night?colors.lamp:colors.water);rect(c,cottageX+29,122,7,20,colors.wood);
  }else{
    path(198,54);
    gate(198,130,1.02);bench(141,152,.92);lamp(286,153,.91);
    for(let i=0;i<8;i++){
      const x=46+i*31;if(x>163&&x<247)continue;
      flower(x,173+Math.sin(i+t*.8)*3,i%3?'#ebc89c':'#dfa69e');
      flower(x+6,180+Math.cos(i)*3,'#eedb92');
    }
  }
  c.save();c.globalAlpha=.36;
  for(let i=0;i<14;i++){
    const x=13+i*27,y=183+Math.sin(i*2.71)*6;
    line(c,[[x,y],[x+Math.sin(t+i)*1.2,y-3]],colors.leaf,.9);
  }
  c.restore();
}

export function drawDoorView(c,t,{phase='day',weather='clear',season='spring',place='living'}={}){
  const width=c.canvas?.width||216,height=c.canvas?.height||384;
  c.save();c.scale(width/216,height/384);
  const night=phase==='night',wet=weather==='rain'||weather==='thunderstorm'||weather==='fog',snow=weather==='snow'||season==='winter';
  const sky=night?['#172942','#526978']:wet?['#718597','#c1c9c8']:phase==='sunset'?['#ab8c9f','#efc3a1']:['#7ab4c7','#edf0d2'];
  const skyPaint=c.createLinearGradient(0,0,0,268);skyPaint.addColorStop(0,sky[0]);skyPaint.addColorStop(1,sky[1]);rect(c,0,0,216,384,skyPaint);
  if(!wet){
    oval(c,158,72,19,18,night?'#fff0c2':'#ffe1a6');
    if(night)oval(c,165,66,16,14,sky[0]);
  }
  for(let i=0;i<3;i++)cloud(c,mod(26+i*77+t*4,280)-23,66+i*14,.54,night?['#4a5e73','#5d7182']:wet?['#a3abad','#b5baba']:['#e2e8d7','#fcf3dd']);
  const ground=night?'#39596a':snow?'#d1dfdc':season==='autumn'?'#b9a677':'#9bbd8c';
  const treeColor=night?'#304b5b':snow?'#96b4ac':'#6b9a79';
  const walkway=night?'#8c817e':snow?'#c3bdae':wet?'#9da6a5':'#d6bc97';
  poly(c,[[0,184],[24,159],[49,179],[76,152],[104,184],[139,161],[169,181],[199,149],[217,161],[216,384],[0,384]],ground);
  for(const [x,y,s] of [[20,227,1.09],[193,214,1.28],[66,205,.80],[150,207,.84],[177,260,1.56],[24,268,1.67]]){
    tree(c,x,y,s,treeColor,snow);
  }
  const destination=place==='clinic'||place==='kitchen';
  if(destination){
    const wall=night?'#6a7783':'#e5d2b8';
    rect(c,70,165,82,76,wall);poly(c,[[63,165],[109,137],[158,165]],night?'#554965':'#a07770');
    rect(c,100,192,24,49,night?'#506979':'#7a9fa3');
    for(const x of [80,131]){rect(c,x,178,16,20,night?'#e7c67f':'#a3c8c7');line(c,[[x+8,179],[x+8,197]],'#f1ddba',1.4);}
    if(place==='clinic'){
      rect(c,96,173,32,14,'#729d96');
      for(const [dx,dy] of [[6,7],[11,5],[16,4],[21,8],[15,11]])oval(c,96+dx,173+dy,2.7,2.3,'#e8ead8');
    }
  }else{
    rect(c,74,210,69,18,night?'#536674':'#b49d80');
    for(const side of [-1,1]){
      rect(c,108+side*36,195,5,43,night?'#766762':'#9e795c');
      oval(c,110+side*36,194,4,3,'#efca86');
    }
    line(c,[[75,208],[104,202],[137,207]],night?'#687b87':'#d7bc96',2.3);
    for(const x of [23,171]){
      rect(c,x,258,32,5,night?'#7a7776':'#c6a780');
      rect(c,x+3,264,4,11,night?'#63545b':'#92775e');
      rect(c,x+26,264,4,11,night?'#63545b':'#92775e');
    }
  }
  poly(c,[[96,226],[119,226],[132,277],[175,344],[197,384],[20,384],[46,337],[86,268]],walkway);
  for(let i=0;i<7;i++){
    const k=i/6,y=241+k*k*146,drift=Math.sin(i*.68)*5;
    line(c,[[97-k*76+drift,y],[121+k*73+drift,y]],night?'rgba(211,202,183,.26)':'rgba(253,235,199,.64)',1.5);
    line(c,[[108+drift,y],[104+drift,y+11+k*11]],night?'rgba(211,202,183,.24)':'rgba(253,235,199,.48)',1.1);
  }
  for(let i=0;i<20;i++){
    const side=i%2?-1:1,x=108+side*(58+(i*13)%46),y=273+(i*19)%96;
    oval(c,x,y,2.3,3.1,snow?'#e3ebdf':night?'#536b67':i%2?'#cb9da6':'#e6ce8e');
    line(c,[[x,y+5],[x+Math.sin(t+i)*1.2,y+1]],treeColor,1);
  }
  if(weather==='rain'||weather==='thunderstorm'||weather==='snow'){
    const rain=weather!=='snow';
    for(let i=0;i<(rain?62:34);i++){
      const x=mod(i*24.7+t*(rain?36:7),224)-4,y=mod(i*27+t*(rain?143:26),398)-7;
      if(rain)line(c,[[x,y],[x+3,y+14]],'rgba(225,238,235,.42)',.7);
      else oval(c,x,y,1.4+(i%3)*.33,1.3,'rgba(250,247,236,.88)');
    }
  }
  if(weather==='fog')rect(c,0,77,216,222,'rgba(220,229,223,.37)');
  c.restore();
}

export function drawWindowView(c,t,{phase='day',weather='clear',season='spring',place='living'}={}){
  const night=phase==='night',rain=weather==='rain'||weather==='thunderstorm',snow=weather==='snow'||season==='winter',fog=weather==='fog';
  const sky=night?['#142747','#415773']:phase==='sunset'?['#a786a0','#efb491']:phase==='morning'?['#a4c8d4','#f1d7b4']:['#78b7d1','#e7ead8'];
  if(rain||fog){
    sky[0]=night?'#25344d':weather==='thunderstorm'?'#536072':'#78939f';sky[1]=night?'#556678':'#c1c4bc';
  }
  gradient(c,...sky);
  if(night&&!rain&&!fog){
    for(let i=0;i<22;i++)oval(c,mod(37+i*47,381),9+(i*13)%56,.6+i%3*.21,.7,'#f5e2bb');
    oval(c,299,43,15,15,'#f9e3a9');oval(c,305,38,13,13,sky[0]);
  }else if(!rain&&!fog){
    oval(c,300,phase==='sunset'?83:43,phase==='sunset'?19:14,phase==='sunset'?17:14,'#ffe4a4');
  }
  const opacity=rain||fog?.58:.83;
  c.save();c.globalAlpha=opacity;
  for(let i=0;i<3;i++)cloud(c,mod(43+i*120+t*(weather==='wind'?12:3),W+100)-35,27+i*15,.84,night?['#465a70','#526580']:rain?['#86939c','#a4a9aa']:['#e2e7dc','#fcf2d8']);
  c.restore();
  const fall=season==='autumn',greens=night?['#364d61','#354b54','#2d4348']:snow?['#a4bcc5','#b4cdd1','#dce7e7']:fall?['#b9a68d','#9b9474','#9e7657']:['#8fbba8','#729d83','#659473'];
  hillside(c,105,greens[0],1.4,9);hillside(c,123,greens[1],3.12,10);hillside(c,145,greens[2],.65,9);
  if(place==='kitchen'||place==='clinic'){
    for(let i=0;i<4;i++){
      const x=33+i*95,y=134+(i%2)*9;
      rect(c,x,y-22,37,23,night?'#455163':i%2?'#c29a80':'#dec4a0');
      poly(c,[[x-4,y-21],[x+18,y-36],[x+42,y-21]],night?'#2d3549':'#8e6764');
      rect(c,x+8,y-16,8,8,night?'#ffd790':'#769f9f');
      rect(c,x+26,y-16,7,8,night?'#e6a76f':'#769f9f');
    }
  }else{
    for(let i=0;i<8;i++){
      const x=17+i*51,y=151+i%3*8;
      if(place==='bathroom'||place==='bedroom'){
        tree(c,x,y,.66+i%4*.15,night?'#263b4a':fall?'#987950':'#527964',snow);
      }else{
        rect(c,x-3,y-28,6,28,night?'#333945':'#886d55');
        for(let j=0;j<3;j++)oval(c,x+(j-1)*7,y-27-j*5,13,10,night?'#354653':snow?'#bfced0':fall?['#b89b64','#ba8156','#d1ac74'][j]:'#709a72');
      }
    }
  }
  hillside(c,171,night?'#29404a':snow?'#ebf0e9':fall?'#b0936f':'#8caf79',1.9,8);
  viewDetails(c,place,t,{night,snow,fall,fog,rain});
  if(fog)rect(c,0,55,W,109,'rgba(219,227,224,.51)');
  if(rain||weather==='snow'){
    const drops=rain?50:36,wind=rain?36:8;
    for(let i=0;i<drops;i++){
      const y=mod(i*27.7+t*(rain?116:26),H+13)-8,x=mod(i*57.3+t*wind+Math.sin(i+t)*6,W+10)-5;
      if(rain)line(c,[[x,y],[x+4,y+13]],'rgba(217,237,246,.43)',.8);
      else oval(c,x,y,1+i%3*.46,1+i%3*.37,'rgba(250,251,247,.80)');
    }
  }
  if(weather==='rainbow'&&!night){
    for(const [i,color] of ['#d99091','#eecf90','#9fbd95','#92afc2'].entries()){
      c.beginPath();c.arc(206,143,77-i*3,Math.PI,TAU);c.strokeStyle=color;c.lineWidth=2.3;c.stroke();
    }
  }
}
