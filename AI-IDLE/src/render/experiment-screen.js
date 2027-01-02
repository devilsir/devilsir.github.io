import {TECHMAP} from '../data/research.js';
import {DESKTOP_W,DESKTOP_H,DESKTOP_GROUPS,DESKTOP_STAGES,desktopAnimationRate} from './desktop-screen.js';
export const EXPERIMENT_ACTIVE=DESKTOP_STAGES,EXPERIMENT_IDLE=DESKTOP_STAGES+1,EXPERIMENT_LAYERS=6;
const clamp=x=>Math.max(0,Math.min(1,Number.isFinite(x)?x:0));
export function experimentSnapshot(S,st){
 const a=S.research?.active,T=a&&TECHMAP[a.id],tr=(S.trainings||[]).filter(t=>t.status==='rodando'||t.status==='pausado');
 const jobs=tr.map(t=>({name:t.sp?.n||'Treinamento',progress:t.total>0?clamp(t.done/t.total):0,state:t.status}));
 const staff=(S.staff||[]).filter(p=>p.dept==='pesquisa'&&!p.off).length;
 const occupied=Object.values(S.visualRoutines||{}).filter(r=>r.site===st.id&&r.phase==='seated'&&r.pose==='pesquisa').length;
 return {name:T?.n||'Sem pesquisa ativa',active:!!T,pts:T?Math.max(0,a.pts||0):0,total:T?.pts||0,progress:T?clamp((a.pts||0)/T.pts):0,setbacks:T?Math.max(0,a.setback||0):0,staff,occupied,completed:S.research?.done?.length||0,jobs,powered:st.live?.powered!==false,temp:st.live?.room,servers:st.servers?.length||0};
}
const C={bg:'#0d1e2c',panel:'#183447',line:'#2d5268',text:'#d9eef3',muted:'#8eb4c1',teal:'#5fdfd3',blue:'#78a7ec',gold:'#f2c882',red:'#ee8c7f'};
const rect=(c,x,y,w,h,fill)=>{c.fillStyle=fill;c.fillRect(x,y,w,h);};
const txt=(c,s,x,y,sz=10,fill=C.text)=>{c.fillStyle=fill;c.font='600 '+sz+'px sans-serif';c.fillText(String(s),x,y);};
const line=(c,pts,col=C.line,w=1)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();};
const dot=(c,x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();};
const bar=(c,x,y,w,h,v,color=C.teal)=>{rect(c,x,y,w,h,C.line);rect(c,x,y,w*clamp(v),h,color);};
const pct=x=>Math.round(clamp(x)*100)+'%';
const shorten=(x,n)=>String(x).length>n?String(x).slice(0,n-1)+'…':String(x);
export function drawExperiment(c,screen,data,time,active){
 const work=active&&data.active&&data.powered,phase=work?(time*.65)%1:0;
 rect(c,0,0,DESKTOP_W,DESKTOP_H,C.bg);
 rect(c,0,0,DESKTOP_W,24,C.panel);
 txt(c,['PESQUISA ATUAL','FLUXO DO EXPERIMENTO','TREINO E RECURSOS'][screen],9,16,11,C.text);
 rect(c,0,24,DESKTOP_W,2,C.teal);
 const state=!data.powered?'SEM ENERGIA':work?'EM ATIVIDADE':'EM ESPERA';
 dot(c,12,35,3,work?C.teal:C.gold);txt(c,state,20,39,9,work?C.teal:C.gold);
 if(screen===0){
  txt(c,shorten(data.name,33),9,55,11);
  rect(c,9,62,238,52,C.panel);
  for(let i=0;i<5;i++)line(c,[[15+i*56,69],[15+i*56,104]],C.line,.7);
  bar(c,15,81,226,10,data.progress);
  txt(c,pct(data.progress),15,105,12,C.teal);
  txt(c,Math.round(data.pts)+' / '+Math.round(data.total)+' pts',91,104,10);
  txt(c,'Falhas experimentais: '+data.setbacks,9,130,10,C.gold);txt(c,'Pesquisas concluídas: '+data.completed,9,146,9,C.muted);
 }else if(screen===1){
  const nodes=[[35,79],[98,64],[162,91],[222,69]];
  const labels=['Dados','Teste','Avaliação','Registro'];
  for(let i=0;i<nodes.length-1;i++){line(c,[nodes[i],nodes[i+1]],C.line,2);if(work){const t=(phase+i*.28)%1;dot(c,nodes[i][0]+(nodes[i+1][0]-nodes[i][0])*t,nodes[i][1]+(nodes[i+1][1]-nodes[i][1])*t,3,C.teal);}}
  for(let i=0;i<nodes.length;i++){const [x,y]=nodes[i];dot(c,x,y,14,C.panel);dot(c,x,y,work&&Math.floor(phase*4)===i?9:6,work?C.blue:C.line);txt(c,labels[i],x-17,y+24,8);}
  txt(c,'Pesquisadores na instalação: '+data.occupied,9,130,9,C.text);
  txt(c,'Equipe de pesquisa: '+data.staff,9,146,9,C.muted);
 }else{
  const jobs=data.jobs.slice(0,2);
  if(!jobs.length){rect(c,9,51,238,67,C.panel);txt(c,'Nenhum treino em andamento',15,80,10,C.muted);}
  for(const [i,j] of jobs.entries()){const y=55+i*32;txt(c,shorten(j.name,25),9,y,10);txt(c,pct(j.progress),218,y,9,C.teal);bar(c,9,y+5,238,7,j.progress,j.state==='pausado'?C.gold:C.blue);txt(c,j.state==='pausado'?'Pausado':'Treinando',9,y+22,8,C.muted);}
  txt(c,'Servidores: '+data.servers,9,132,9);txt(c,'Sala: '+(Number.isFinite(data.temp)?Math.round(data.temp)+' °C':'—'),134,132,9);
  txt(c,'Treinos ativos ou pausados: '+data.jobs.length,9,147,9,C.muted);
 }
}
export function createExperimentRenderer({canvas,upload}){
 canvas.width=DESKTOP_W;canvas.height=DESKTOP_H;
 const c=canvas.getContext('2d',{willReadFrequently:true}),last=new Map();let clock=0,acc=.25,hasData=false;
 function render(dt,{snapshot,paused=false,reduce=false,speed=1}={}){
   if(!snapshot)return 0;
   if(!paused&&!reduce)clock+=Math.max(0,dt)*desktopAnimationRate(speed??1);
   acc+=Math.max(0,dt);if(hasData&&dt>0&&!paused&&acc<.25)return 0;
   const frame=reduce?0:Math.floor(clock*4),dataKey=JSON.stringify(snapshot);let n=0;
   for(const mode of [EXPERIMENT_ACTIVE,EXPERIMENT_IDLE])for(let screen=0;screen<DESKTOP_GROUPS;screen++){
    const layer=mode*DESKTOP_GROUPS+screen,key=dataKey+'|'+(mode===EXPERIMENT_ACTIVE&&screen===1&&snapshot.active&&snapshot.powered?frame:0);
    if(last.get(layer)===key)continue;
    drawExperiment(c,screen,snapshot,frame/4,mode===EXPERIMENT_ACTIVE);
    upload(layer,c.getImageData(0,0,DESKTOP_W,DESKTOP_H).data);last.set(layer,key);n++;
   }
   hasData=true;acc=0;return n;
 }
 return {render,get elapsed(){return clock;},get initialized(){return hasData;}};
}