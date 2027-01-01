import {WORKFLOW_VARIANTS} from './workflow-screen.js';

export const DESKTOP_W=256, DESKTOP_H=160, DESKTOP_GROUPS=3, DESKTOP_STAGES=12, DESKTOP_HZ=8;
export const DESKTOP_OS=['Janelas','Dock','Painel livre'];
const DEPT=['Comercial','Gestão','Pesquisa','Treinamento','Qualidade','Infraestrutura','Suporte'];
const deptTabs=[['Vendas','Clientes','Previsão'],['Agenda','Equipe','Orçamento'],['Experimentos','Dados','Gráficos'],['Treino','Avaliação','Métricas'],['Checklist','Falhas','Cobertura'],['Rede','Alertas','Servidores'],['Chamados','Mensagens','Histórico']];
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=t=>(t=clamp(t),t*t*(3-2*t));
export const desktopGroup=id=>Math.abs(Math.floor(id||0))%DESKTOP_GROUPS;
const codeLines=[
 'import { validate } from "./schema.js";','const queue = [];','export async function run(task) {','  const input = validate(task);','  const result = await compute(input);','  queue.push(result);','  return result;','}','// verify before deploying','await run(sample);'
];
const terminalLines=['$ npm run test','> running unit tests','✓ input schema','✓ queue and retry','✓ session recovery','✓ browser compatibility','✓ mobile layout','build complete in 1.8s'];
const menuNames=['Arquivo','Editar','Exibir','Executar'];
const modeFor=(stage,v)=>{
 if(stage===0)return 'lock';
 if(stage===1)return ['timeline','kanban','network','calendar','matrix','pipeline'][v];
 if(stage===2)return ['editor','terminal','design','network','pipeline','diff'][v];
 if(stage===3)return ['tests','matrix','validation','issues','chart','matrix'][v];
 if(stage===4)return ['diff','tests','chat','issues','chart','validation'][v];
 return ['sheet','calendar','chart','network','tests','alert','chat'][stage-5];
};
export function desktopFrame(stage,group,elapsed){
 stage=clamp(Math.floor(stage||0),0,11);group=desktopGroup(group);
 const clock=Math.max(0,elapsed)+group*2.13,t=clock%8,cycle=Math.floor(clock/8),targetVariant=(cycle+group*2)%6;
 const variant=t<.82?(targetVariant+5)%6:targetVariant,mode=modeFor(stage,variant);
 const tabs=stage<=4?(stage===0?['Sessão']:WORKFLOW_VARIANTS[stage-1]):deptTabs[stage-5];
 const targetTab=stage>4?cycle%3:targetVariant,tabIndex=stage>4?(t<.82?(targetTab+2)%3:targetTab):variant;
 const tabsX=(group===2?20:7)+18+(targetTab%3)*73;
 let cursor=[22,30],action='point',typing=0,dialog=false,menu=false,drag=0;
 if(stage!==0){
  if(t<1){const p=smooth(t/.82);cursor=[mix(226,tabsX,p),mix(128,36,p)];action=t>.82?'click':'point';}
  else if(t<4.9){const p=smooth((t-1)/.7);cursor=[mix(tabsX,100,p),mix(36,86,p)];action=['editor','terminal','diff','chat','sheet','issues','tests'].includes(mode)&&t>1.7?'type':'point';typing=clamp((t-1.68)/3.0);}
  else if(t<6.35){const p=smooth((t-4.9)/1.4),a=(group===2?20:7)+5,b=(group===1?13:14)+35,w=239-(group===2?20:7);
   action=mode==='kanban'||mode==='timeline'||mode==='design'?'drag':'point';drag=p;
   cursor=mode==='kanban'?[mix(a+18,a+w/3+22,p),b+42-12*Math.sin(p*Math.PI)]:mode==='timeline'?[a+48+p*80,b+49]:mode==='design'?[a+70+35*p,b+46]:[mix(100,169,p),mix(86,112,p)];
  }
  else if(t<7.2){const p=smooth((t-6.35)/.3);cursor=[mix(169,16,p),mix(112,23,p)];action=t>6.66?'click':'point';menu=t>6.66;}
  else{cursor=[184,111];dialog=true;action=t>7.8?'click':'point';}
 }
 return {stage,group,os:DESKTOP_OS[group],variant,t,mode,tabs,tabIndex,cursor,action,typing,dialog,menu,drag,elapsed:clock};
}
function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h);}
function text(c,s,x,y,col='#d9e5f0',size=9,mono=false){c.fillStyle=col;c.font=(mono?'':'500 ')+size+'px '+(mono?'monospace':'sans-serif');c.fillText(String(s),x,y);}
function line(c,pts,col='#56728c',w=1){c.strokeStyle=col;c.lineWidth=w;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}
function circle(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();}
const BG='#182938', PANEL='#243849', MUTED='#94abbd', WHITE='#e5eef5', BLUE='#65acd9', GREEN='#66d8aa', AMBER='#e8b772', PURPLE='#be9ce5', RED='#e87882';
function dock(c,f){
 const os=f.group;
 if(os===0){rect(c,0,0,256,160,'#244b80');rect(c,0,145,256,15,'#d2e0eb');for(let i=0;i<5;i++){const x=92+i*15;rect(c,x,149,9,8,['#4169a5','#46a2ca','#4da878','#bd9b58','#8295b4'][i]);}text(c,'14:30',229,155,'#28435b',7);}
 else if(os===1){rect(c,0,0,256,160,'#536a9e');rect(c,0,0,256,9,'#d9dbe6');text(c,'Área de trabalho  Arquivo  Editar',5,7,'#30364d',6.5);rect(c,78,145,100,13,'#c4c6db');for(let i=0;i<6;i++){rect(c,84+i*15,147,11,10,['#63a6d9','#80bd9a','#eaad65','#df8098','#9a95cf','#516682'][i]);}}
 else{rect(c,0,0,256,160,'#48536b');rect(c,0,0,256,11,'#232c38');text(c,'Atividades',5,8,WHITE,7);text(c,'14:30',116,8,WHITE,7);rect(c,3,35,14,90,'#25313e');for(let i=0;i<6;i++)rect(c,6,39+i*14,8,9,[BLUE,GREEN,AMBER,PURPLE,'#c7d5dd',RED][i]);}
}
const appTitle=f=>f.stage===0?'Sessão bloqueada':f.stage<=4?WORKFLOW_VARIANTS[f.stage-1][f.variant]:DEPT[f.stage-5]+' · '+f.tabs[f.tabIndex];
function shell(c,f){
 dock(c,f);
 const left=f.group===2?20:7,top=f.group===1?13:14;
 rect(c,left,top,249-left,143-top,'#122333');rect(c,left,top,249-left,17,f.group===0?'#dce7f0':f.group===1?'#d3d6df':'#384b60');
 if(f.group===1){[RED,AMBER,GREEN].forEach((v,i)=>circle(c,left+7+i*9,top+8,3,v));text(c,appTitle(f),left+35,top+11,'#26384a',8);}
 else{text(c,appTitle(f),left+5,top+11,f.group===0?'#26384a':WHITE,8);text(c,'−  □  ×',220,top+11,f.group===0?'#27394e':WHITE,8);}
 rect(c,left,top+17,249-left,14,PANEL);
 for(let i=0;i<3;i++){let n=(Math.floor(f.tabIndex/3)*3+i)%f.tabs.length,x=left+3+i*73;rect(c,x,top+18,71,12,i===f.tabIndex%3?'#4b718f':'#304354');text(c,f.tabs[n].slice(0,16),x+4,top+27,WHITE,7);}
 return [left+5,top+35,239-left,88];
}
function rows(c,f,a,b,w,h,entries,typed=false){
 rect(c,a,b,w,h,'#101f2c');let reveal=typed?Math.floor(f.typing*190):999;
 const n=Math.floor((h-6)/11),maxCol=Math.max(1,Math.floor((w-10)/4.9));let offset=0;
 for(let i=0;i<n;i++){
  const s=entries[i%entries.length].slice(0,maxCol),p=typed?Math.max(0,reveal-offset):s.length;offset+=s.length+1;
  if(p<=0)continue;const tx=s.slice(0,p),ink=s.includes('✓')||s.startsWith('$')?GREEN:s.includes('const')||s.includes('import')?PURPLE:i%3===1?BLUE:WHITE;
  text(c,tx,a+5,b+10+i*11,ink,8,true);
  if(typed&&p<s.length&&f.action==='type'&&Math.floor(f.elapsed*4)%2===0)rect(c,a+5+tx.length*4.8,b+3+i*11,1.5,9,WHITE);
 }
}
function chart(c,f,a,b,w,h,dual=false){
 rect(c,a,b,w,h,'#152636');for(let i=1;i<5;i++)line(c,[[a+7,b+i*h/5],[a+w-5,b+i*h/5]],'#344d60');
 const pts=Array.from({length:13},(_,i)=>[a+8+i*(w-16)/12,b+h-9-(.12+.65*(1-Math.exp(-i*.27))+.065*Math.sin(i*.9+f.elapsed*.9))*(h-12)]);
 line(c,pts,BLUE,2);if(dual)line(c,pts.map(([x,y],i)=>[x,b+13+(y-b)*.55+Math.cos(i)*5]),GREEN,1.5);
 circle(c,...pts.at(-1),3,AMBER);
 text(c,'Métrica',a+5,b+9,MUTED,7);
}
function cards(c,f,a,b,w,h,kind){
 for(let i=0;i<3;i++){const x=a+i*w/3;rect(c,x,b,w/3-3,h,PANEL);text(c,['A fazer','Em curso','Concluído'][i],x+3,b+10,WHITE,7);
  for(let j=0;j<3;j++){rect(c,x+4,b+16+j*20,w/3-10,15,'#38566b');text(c,['API','Dados','Teste'][(j+i)%3],x+7,b+26+j*20,MUTED,7);}}
 if(f.action==='drag'){const x=mix(a+6,a+w/3+10,f.drag),y=b+34-12*Math.sin(f.drag*Math.PI);rect(c,x,y,w/3-12,17,kind===1?PURPLE:GREEN);text(c,'Tarefa',x+4,y+11,BG,8);}
}
function content(c,f,a,b,w,h){
 const mode=f.mode;
 if(mode==='editor'||mode==='terminal'||mode==='diff'||mode==='issues'){
  if(mode==='diff'){const half=Math.floor(w/2)-3;rows(c,f,a,b,half,h,['- var result;','- start(task);','- return false;','- retry();'],false);rows(c,f,a+half+5,b,half,h,['+ const result','+ await run(task)','+ return result','+ verify(result)'],true);}
  else if(mode==='editor'){rect(c,a,b,37,h,PANEL);['SRC','app.js','model.js','test.js','README'].forEach((v,i)=>text(c,v,a+3,b+11+i*13,MUTED,7));rows(c,f,a+40,b,w-40,h,codeLines,true);}
  else rows(c,f,a,b,w,h,mode==='terminal'?terminalLines:['$ analyze source','01  schema valid','02  timeout warning','03  retry policy','04  issue resolved','✓ review complete'],true);
 }else if(mode==='chat'){
  rect(c,a,b,w,h,'#182b3a');for(let i=0;i<4;i++){const x=a+5+(i%2)*35;rect(c,x,b+4+i*17,w-49,14,i%2?'#385c73':'#293f50');text(c,['Novo chamado','Conferindo a conta','Envio atualizado','Obrigado!'][i],x+4,b+14+i*17,WHITE,8);}
  rect(c,a+3,b+h-14,w-6,13,'#526b7c');text(c,'Tudo certo, já verificamos.'.slice(0,Math.ceil(f.typing*26)),a+7,b+h-5,WHITE,8);
 }else if(mode==='sheet'||mode==='matrix'||mode==='calendar'){
  rect(c,a,b,w,h,'#c8d6df');const cols=mode==='calendar'?7:5,rs=6;for(let i=0;i<cols;i++)for(let j=0;j<rs;j++){const x=a+i*w/cols,y=b+j*h/rs,val=mode==='calendar'?j*7+i+1:mode==='matrix'?((i+j)%3===0?'OK':'•'):(j===0?['Item','Qtd','Valor','Meta','Saldo'][i]:Math.floor(18+(i+2)*(j+7)+3*Math.sin(f.elapsed+i)));rect(c,x+1,y+1,w/cols-2,h/rs-2,j===0?'#416b80':mode==='matrix'&&((i+j)%3===0)?'#a8d1b8':'#eef3f6');text(c,val,x+4,y+h/rs-4,j===0?WHITE:'#304b5d',7);}
  if(mode==='sheet'){const x=a+2*w/cols,y=b+3*h/rs;line(c,[[x,y],[x+w/cols,y],[x+w/cols,y+h/rs],[x,y+h/rs],[x,y]],'#2a9b72',2);}
 }else if(mode==='chart'){chart(c,f,a,b,w,h,true);}
 else if(mode==='network'||mode==='pipeline'){
  rect(c,a,b,w,h,PANEL);const n=mode==='network'?4:3;
  for(let i=0;i<n;i++)for(let j=0;j<3;j++){const x=a+20+i*(w-40)/(n-1),y=b+17+j*(h-34)/2;
   if(i<n-1)line(c,[[x,y],[x+(w-40)/(n-1),b+17+((j+1)%3)*(h-34)/2]],'#537388');
   if(mode==='network'){circle(c,x,y,6,j===1?PURPLE:BLUE);}else rect(c,x-9,y-6,18,12,BLUE);
   if(i<n-1){const t=(f.elapsed*.8+j*.17)%1;circle(c,x+t*(w-40)/(n-1),mix(y,b+17+((j+1)%3)*(h-34)/2,t),2.5,GREEN);}
  }
 }else if(mode==='tests'||mode==='validation'||mode==='alert'){
  rect(c,a,b,w,h,'#182b3a');const names=mode==='alert'?['Rede online','Temperatura','Energia','Armazenamento','Backup']:mode==='validation'?['Entrada','Dados','Modelo','Saída','Teste']:['Schema','Sessão','Layout','Navegador','Carga'];
  for(let i=0;i<5;i++){let y=b+3+i*16;rect(c,a+2,y,w-4,14,PANEL);text(c,names[i],a+6,y+10,WHITE,8);let n=clamp(f.typing*5-i);if(mode==='alert')n=.6+.25*Math.sin(f.elapsed+i);rect(c,a+w*.55,y+5,w*.39,5,'#30485b');rect(c,a+w*.55,y+5,w*.39*n,5,i===2&&mode==='alert'?AMBER:GREEN);}
 }else if(mode==='timeline'){rect(c,a,b,w,h,PANEL);for(let i=0;i<5;i++){text(c,['Projeto','Dados','Código','Teste','Revisão'][i],a+3,b+12+i*15,WHITE,8);const x=a+48+i*10,y=b+5+i*15;rect(c,x,y,w*.28,10,i<3?BLUE:GREEN);}const x=a+48+f.drag*80;line(c,[[x,b],[x,b+h]],AMBER,2);}
 else if(mode==='kanban')cards(c,f,a,b,w,h,0);
 else if(mode==='design'){rect(c,a,b,w,h,'#d6e0e8');rect(c,a+5,b+5,28,h-10,'#7d9aaf');for(let i=0;i<5;i++)rect(c,a+10,b+9+i*13,14,8,WHITE);rect(c,a+39,b+5,w-44,h-10,'#f0f5fa');rect(c,a+45,b+11,w-58,21,PURPLE);for(let i=0;i<3;i++)rect(c,a+45+i*(w-58)/3,b+39,(w-65)/3,26,i%2?BLUE:GREEN);if(f.action==='drag')rect(c,a+60+35*f.drag,b+38,20,17,AMBER);}
}
function pointer(c,f){
 if(f.stage===0)return;
 const [x,y]=f.cursor;
 if(f.action==='click'){circle(c,x+2,y+3,8,'#587f9c');circle(c,x+2,y+3,5,BLUE);}
 c.beginPath();for(const [i,[dx,dy]] of [[0,[0,0]],[1,[0,12]],[2,[4,8]],[3,[7,13]],[4,[9,11]],[5,[6,7]],[6,[11,7]]])i?c.lineTo(x+dx,y+dy):c.moveTo(x+dx,y+dy);
 c.closePath();c.lineWidth=1.3;c.strokeStyle='#162331';c.stroke();c.fillStyle='#f2f5f7';c.fill();
}
export function drawDesktop(c,f){
 if(f.stage===0){dock(c,f);rect(c,69,39,118,84,'#20364b');circle(c,128,62,12,'#9cb7c7');circle(c,128,59,4,'#274359');rect(c,121,65,14,6,'#274359');text(c,'Sessão bloqueada',89,88,WHITE,10);rect(c,87,99,82,15,'#43657d');text(c,'Aguardando retorno',90,109,WHITE,7);return;}
 const [a,b,w,h]=shell(c,f);content(c,f,a,b,w,h-3);
 if(f.menu){rect(c,16,31,92,57,'#365068');menuNames.forEach((v,i)=>text(c,v,22,43+i*13,WHITE,8));}
 if(f.dialog){rect(c,69,63,127,56,'#dce5ed');rect(c,69,63,127,13,'#55768e');text(c,'Operação concluída',75,73,WHITE,8);text(c,'Alterações verificadas.',75,89,'#294358',8);rect(c,155,99,34,13,'#487fa0');text(c,'OK',167,108,WHITE,8);}
 pointer(c,f);
}
export function desktopAnimationRate(speed){return speed>0?Math.min(3,Math.max(1,Math.sqrt(speed))):0;}
export function createDesktopRenderer({canvas,upload}){
 const c=canvas.getContext('2d',{willReadFrequently:true}),last=new Map();
 canvas.width=DESKTOP_W;canvas.height=DESKTOP_H;
 let clock=0,acc=1,initialized=false;
 function render(dt,{paused=false,reduce=false,speed=1,stages=[]}={}){
  if(paused&&initialized)return 0;
  if(!paused&&!reduce){clock+=Math.max(0,dt)*desktopAnimationRate(speed);acc+=Math.max(0,dt);}
  const frameTime=reduce?1.5:clock,frameKey=Math.floor(frameTime*DESKTOP_HZ);
  const wanted=new Set([0,...stages.map(n=>clamp(Math.floor(n||0),0,11))]);let n=0;
  for(const stage of wanted)for(let group=0;group<DESKTOP_GROUPS;group++){
   const layer=stage*DESKTOP_GROUPS+group,key=stage===0?0:frameKey;
   if(last.get(layer)===key)continue;
   if(initialized&&acc<1/DESKTOP_HZ&&last.has(layer)&&!reduce)continue;
   drawDesktop(c,desktopFrame(stage,group,frameTime));
   upload(layer,c.getImageData(0,0,DESKTOP_W,DESKTOP_H).data);last.set(layer,key);n++;
  }
  initialized=true;if(n)acc=0;return n;
 }
 return {render,get elapsed(){return clock;}};
}
