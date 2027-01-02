const NS='http://www.w3.org/2000/svg';
export const E=(tag,attrs={},...children)=>{const n=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));children.forEach(c=>n.appendChild(typeof c==='string'?document.createTextNode(c):c));return n;};
const r=(x,y,width,height,fill,rx=0,attrs={})=>E('rect',{x,y,width,height,fill,rx,...attrs}),p=(d,fill='none',stroke='none',w=1,attrs={})=>E('path',{d,fill,stroke,'stroke-width':w,'stroke-linecap':'round','stroke-linejoin':'round',...attrs}),c=(cx,cy,r,fill,attrs={})=>E('circle',{cx,cy,r,fill,...attrs}),ell=(cx,cy,rx,ry,fill,attrs={})=>E('ellipse',{cx,cy,rx,ry,fill,...attrs}),g=(...nodes)=>E('g',{},...nodes),tx=(x,y,text,size=7,fill='#dceef4',attrs={})=>E('text',{x,y,fill,'font-size':size,'font-family':'system-ui,sans-serif','font-weight':650,...attrs},text);
const C={ink:'#0b223a',navy:'#15354d',blue:'#356781',cyan:'#6fd9db',gold:'#f4c77e',white:'#e3eff1',steel:'#7396a9',dark:'#112a43',purple:'#887fc1',green:'#7bc7a7',red:'#ed8a7c'};
const mod=(t,n)=>(t%n+n)%n,mix=(a,b,t)=>a+(b-a)*t,cycle=(t,d=4)=>mod(t,d)/d,osc=(t,s=1)=>Math.sin(t*s),ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
const set=(n,k,v)=>n.setAttribute(k,String(v)),move=(n,x,y)=>set(n,'transform',`translate(${x.toFixed(2)} ${y.toFixed(2)})`),rot=(n,a,x,y)=>set(n,'transform',`rotate(${a.toFixed(2)} ${x} ${y})`),fade=(n,v)=>set(n,'opacity',Math.max(0,Math.min(1,v)).toFixed(3));
const line=(d,stroke=C.cyan,w=1.4,attrs={})=>p(d,'none',stroke,w,attrs);
const dot=(x,y,fill=C.gold)=>c(x,y,2.5,fill);
const deck=(y=72)=>[p(`M0 ${y}H210V90H0Z`,'#1d4054'),line(`M0 ${y}H210`,'#5c8c9b',.7),...Array.from({length:9},(_,i)=>line(`M${i*30-20} 90l15 -18`,'#315667',.6))];
const panel=(x,y,w,h,fill=C.navy)=>g(r(x+2,y+3,w,h,'#0b2036',3),r(x,y,w,h,fill,3,{stroke:'#51788e','stroke-width':.7}),r(x+2,y+2,w-4,6,'#27516b',1),c(x+5,y+5,1.1,C.cyan),c(x+9,y+5,1.1,C.gold));
const building=(x,y,w,h,color=C.blue)=>g(p(`M${x} ${y}l8 -5h${w}l-8 5z`,'#85a7b8'),r(x,y,w,h,color),p(`M${x+w} ${y}l8 -5v${h}l-8 5z`,'#21465d'),...Array.from({length:Math.floor(h/9)},(_,i)=>r(x+4,y+5+i*9,w-8,3,'#a0cbd0',1)));
const human=(x,y,skin='#c58e70',coat=C.blue,scale=1)=>{
 const body=g(ell(0,15,13,3,'#091e34',{opacity:.35}),p('M-9 8Q-9 1 0 0Q9 1 9 8V15H-9Z',coat,'#203d54',.7),p('M-5 1L0 5l5-4','#d8e8e6'),r(-2.2,-3,4.4,5,skin,1),ell(0,-8,6,7,skin),p('M-6 -8q-1-8 6-8q7 0 6 8l-2-4q-5 3-9 1Z','#253241'),line('M-2 -8h.8m3.2 0h.8','#14293b',.8),line('M-1 -4q1 1 2 0','#854e41',.6));
 const arm=g(p('M-8 4q-4 4-6 9l3 2 7-8Z',coat),ell(-13,14,2.7,2,skin));body.appendChild(arm);const node=g(body);set(node,'transform',`translate(${x} ${y}) scale(${scale})`);return {node,arm,body};
};
const tick=(x,y)=>line(`M${x-4} ${y}l3 3 6-7`,C.green,2.2);
const paper=(x,y,w,h)=>g(r(x+2,y+3,w,h,'#0b2135',2),r(x,y,w,h,'#d6e5e8',2),p(`M${x+w-9} ${y}v9h9Z`,'#9dbcc6'),...Array.from({length:Math.floor((h-11)/8)},(_,i)=>line(`M${x+6} ${y+11+i*8}h${w-13-(i%3)*3}`,'#668c9a',1.15)));
const packet=(fill=C.gold)=>g(r(-6,-3.5,12,7,fill,1),line('M-6 0h12M0-3v6','#fff2c7',.65));
const pulsePath=(n,points,f)=>{const a=f*(points.length-1),i=Math.min(points.length-2,Math.floor(a)),q=a-i;move(n,mix(points[i][0],points[i+1][0],q),mix(points[i][1],points[i+1][1],q));};
const fan=(x,y,rad=9)=>{const blades=g(...Array.from({length:5},(_,i)=>p('M0 0Q-2 -3 0 -8Q5-9 5-4Z',C.steel,'#b9d8e2',.4,{transform:`rotate(${72*i})`})));set(blades,'transform',`translate(${x} ${y})`);const node=g(c(x,y,rad,'#0c2940',{stroke:'#7db9c5','stroke-width':1}),blades,c(x,y,2,C.cyan));return {node,spin:t=>set(blades,'transform',`translate(${x} ${y}) rotate(${mod(t*130,360)})`)};};
const phase=(t,items,d=3)=>items[Math.floor(mod(t,d*items.length)/d)];
const make=(name,labels,phases,build)=>{
 const art=build(),bg=g(r(0,0,210,90,'#112b43',3),r(0,0,210,24,'#193a53',3),...Array.from({length:7},(_,i)=>line(`M${i*35} 0v90`,'#27475c',.55,{opacity:.55})),...Array.from({length:4},(_,i)=>line(`M0 ${i*30}h210`,'#284b61',.55,{opacity:.5})),...art.nodes);
 set(bg,'class','tv-scene-'+name);return {name,nodes:[bg],labels,phases,animate(t){art.animate(t);return phase(t,phases);}};
};
const wave=(x,y,w)=>line(`M${x} ${y}q${w/4} -4 ${w/2} 0t${w/2} 0`,'#61abc1',1.1);
const rack=(x,y)=>{const leds=[],a=[p(`M${x} ${y}l8-5h39l-8 5Z`,'#7291a3'),r(x,y,39,54,'#244f69',2),p(`M${x+39} ${y}l8-5v54l-8 5Z`,'#142e46')];for(let i=0;i<6;i++){a.push(r(x+4,y+5+i*8,31,6,'#0e293f',1),line(`M${x+9} ${y+8+i*8}h16`,'#52798e',.8));const l=c(x+7,y+8+i*8,1.4,i%3?C.green:C.gold);a.push(l);leds.push(l);}return {node:g(...a),leds};};
const checkCard=(x,y,w,h,title)=>{const a=panel(x,y,w,h),checks=[];a.appendChild(tx(x+5,y+17,title,6.5));for(let i=0;i<3;i++){const q=tick(x+9,y+26+i*12);a.appendChild(q);a.appendChild(line(`M${x+17} ${y+26+i*12}h${w-23}`,'#8ab4c0',1.5));checks.push(q);}return {node:a,checks};};
const chart=(x,y,w,h,kind=0)=>{let a=panel(x,y,w,h),curve=line(`M${x+7} ${y+h-8}l8 -6 9 2 8 -16 9 7 8 -12 12 3`,C.gold,1.8);a.appendChild(line(`M${x+6} ${y+13}v${h-19}h${w-11}`,'#6b9baa',.7));a.appendChild(curve);return {node:a,curve};};
const secure=(x,y)=>g(p(`M${x} ${y}l18 6v14q0 14-18 23-18-9-18-23V${y+6}Z`,'#286c79','#7bd2d1',1.2),r(x-7,y+16,14,12,'#e1c17c',2),p(`M${x-4} ${y+16}v-4a4 4 0 0 1 8 0v4`,'none','#e1c17c',2),c(x,y+22,1.5,C.navy));
const flow=(x,y,fill=C.cyan)=>g(c(x,y,3,fill),c(x,y,6,'none',{stroke:fill,'stroke-width':.7,opacity:.45}));
export const SCENES={
 trade:()=>make('trade',['Portos','Rotas comerciais'],['Circulação marítima','Frete e abastecimento','Rotas de comércio'],()=>{
  const sea=g(r(0,31,210,59,'#225a77'),p('M0 45Q50 37 105 45T210 45V90H0Z','#286c85')),waves=Array.from({length:5},(_,i)=>wave(i*42-12,63+i%2*8,28));
  const ports=g(r(0,48,28,28,'#597889'),r(183,25,27,32,'#597889'),...Array.from({length:3},(_,i)=>r(4+i*7,44-i%2*5,6,7,[C.gold,C.blue,C.green][i])),...Array.from({length:3},(_,i)=>line(`M${190+i*6} 24v-15h-13l-5 7`,'#add3d9',1.3)));
  const boat=g(p('M-24 4h50l-8 8h-34Z','#182e44','#a1cad3',.7),r(-17,-6,13,8,C.gold,1),r(-3,-6,13,8,'#8eacbb',1),r(11,-6,11,8,C.green,1),r(-13,-14,12,8,C.red,1),r(15,-14,6,9,C.white,1),line('M19-14v-6','#cadfe3',1));
  const route=line('M24 61Q68 23 111 43T186 41',C.gold,1.5,{'stroke-dasharray':'4 3'}),wake=line('M-31 12q-4 4-12 2M-28 16q-9 3-14 0','#92cfd7');
  return {nodes:[sea,...waves,route,ports,g(boat,wake)],animate(t){const f=cycle(t,6);move(boat,27+156*f,60-23*Math.sin(f*Math.PI)-13*f);move(wake,27+156*f,60-23*Math.sin(f*Math.PI)-13*f);waves.forEach((n,i)=>move(n,osc(t*1.3+i,1)*5,0));set(route,'stroke-dashoffset',(-t*7).toFixed(2));}};
 }),
 water:()=>make('water',['Abastecimento','Refrigeração'],['Fluxo de água','Energia e calor','Circuito de reúso'],()=>{
  const tank=g(ell(30,22,19,6,'#a3cbd2'),r(11,22,38,45,'#477d94'),ell(30,67,19,6,'#37677d'),r(17,30,26,32,'#6eafb9',3),line('M17 47h26','#b8e9e5',1));
  const f=fan(145,45,13),f2=fan(178,45,13),pipe=line('M30 68v10h148V62M30 26h44v-9h87v15','#64b7d2',4),pump=g(c(78,78,8,C.blue),c(78,78,4,C.gold)),dots=[flow(0,0),flow(0,0,C.gold),flow(0,0)];
  return {nodes:[...deck(76),tank,building(106,19,89,49),pipe,pump,f.node,f2.node,...dots],animate(t){f.spin(t);f2.spin(t*.8);dots.forEach((n,i)=>pulsePath(n,[[30,67],[30,78],[178,78],[178,62]],cycle(t+i*1.2,4)));fade(pump,.7+.3*osc(t*4)**2);}};
 }),
 chip:()=>make('chip',['Projeto do chip','Fabricação e memória'],['Projeto eletrônico','Processamento','Integração de memória'],()=>{
  const wafer=g(c(46,45,33,'#6a95b6',{stroke:'#b9e0e1','stroke-width':1.6}),...Array.from({length:5},(_,i)=>line(`M${22+i*12} 18v54M20 ${24+i*11}h52`,'#a0cfca',.8)),c(46,45,26,'none',{stroke:'#d7b879','stroke-width':.8}));
  const pcb=g(r(102,18,99,57,'#285f64',6),r(129,30,38,31,'#16344b',3,{stroke:C.cyan,'stroke-width':1.2}),r(137,36,22,19,'#8dbdc1',2),...Array.from({length:5},(_,i)=>line(`M${132+i*8} 25v5m0 31v5M111 ${33+i*6}h18M167 ${33+i*6}h22`,'#cfbc8d',1.5)),r(174,28,17,35,'#a6c1c8',2),...Array.from({length:4},(_,i)=>r(177,32+i*7,10,4,'#2f566a',1)));
  const scan=r(17,16,3,57,'#e9e0a3',1,{opacity:.8}),sig=packet();return {nodes:[wafer,pcb,scan,sig],animate(t){rot(wafer,osc(t*.9)*9,46,45);move(scan,cycle(t,3)*55,0);pulsePath(sig,[[80,45],[102,45],[129,45],[167,45],[190,45]],cycle(t,.8+3));}};
 }),
 civil:()=>make('civil',['Infraestrutura civil','Serviços essenciais'],['Continuidade dos serviços','Conexões de infraestrutura','Proteção da população'],()=>{
  const city=g(...deck(70),building(10,35,30,35),building(48,24,36,46,'#577d91'),building(92,42,26,28),building(126,29,39,41,'#608f9d'),building(174,38,23,32));
  const hospital=g(r(52,30,24,13,'#dce6e4',2),r(62,32,4,9,C.red,1),r(59.5,34.5,9,4,C.red,1));
  const network=line('M20 74h165M66 74V42M144 74V42M103 74V56','#7bd4da',2),nodes=Array.from({length:4},(_,i)=>flow(0,0,i%2?C.gold:C.cyan));
  const persons=[human(104,69,'#c69377',C.blue,.55),human(120,69,'#8c6049',C.purple,.55)];
  return {nodes:[city,hospital,network,...persons.map(a=>a.node),...nodes],animate(t){nodes.forEach((n,i)=>pulsePath(n,[[20,74],[66,74],[103,74],[144,74],[185,74]],cycle(t+i,5)));persons.forEach((h,i)=>move(h.body,osc(t*1.2+i)*4,0));}};
 }),
 science:()=>make('science',['Experimento','Validação científica'],['Coleta de dados','Análise de hipótese','Revisão de resultado'],()=>{
  const points=[[23,49],[44,26],[70,46],[62,68],[94,59]],molecule=g(...[[0,1],[1,2],[2,3],[3,0],[2,4],[3,4]].map(([a,b])=>line(`M${points[a].join(' ')}L${points[b].join(' ')}`,'#8ec5d2',2.5)),...points.map(([x,y],i)=>g(c(x,y,i===2?9:7,[C.cyan,C.gold,C.purple,C.cyan,C.green][i]),c(x-2,y-2,2,'#e7f5ef',{opacity:.6}))));
  const result=chart(122,19,76,60),sample=flow(0,0);return {nodes:[molecule,result.node,sample,line('M104 47h16m-4-4 4 4-4 4',C.gold,1.5)],animate(t){rot(molecule,12*osc(t*.7),59,48);pulsePath(sample,points,cycle(t,4));set(result.curve,'stroke-dasharray',`${20+90*cycle(t,3)} 140`);}};
 }),
 medicine:()=>make('medicine',['Dados clínicos','Revisão humana'],['Leitura de exame','Apoio à avaliação','Supervisão profissional'],()=>{
  const scanner=g(r(15,24,67,52,'#79a1b4',16),c(49,50,21,'#173c56',{stroke:'#c2e7e8','stroke-width':3}),r(47,55,59,11,'#9dc2cb',3),r(52,47,43,8,'#c2d6d9',4),ell(61,47,5,5,'#d4a18b'),r(67,44,22,6,'#a2c4d2',2));
  const doc=human(169,42,'#bb846b','#dbe9e7',1.4),report=paper(137,54,41,30),scan=r(42,31,3,36,C.cyan,1,{opacity:.7}),mark=tick(171,75);
  return {nodes:[...deck(77),scanner,doc.node,report,scan,mark],animate(t){move(scan,cycle(t,3)*14,0);rot(doc.arm,18*osc(t*2),-8,5);fade(mark,.25+.75*ease(cycle(t,4)*2));}};
 }),
 math:()=>make('math',['Raciocínio','Demonstração'],['Problema e hipótese','Passos de dedução','Conferência da prova'],()=>{
  const board=g(r(10,11,190,66,'#23494f',5,{stroke:'#79a6a6','stroke-width':1}),r(13,14,184,59,'#18393e',3),line('M24 64L54 27 86 64Z','#b6e4d3',2),line('M54 27v37','#e7ce8d',1.5,{'stroke-dasharray':'3 3'}),tx(22,71,'A',7),tx(53,24,'B',7),tx(87,71,'C',7));
  const proof=[line('M104 23h75','#c9e2d7',2),line('M104 34h54m6 0h16','#bad7cc',2),line('M104 45h74','#e1c58a',2),line('M104 56h48','#c9e2d7',2),tick(177,59)];
  const chalk=packet('#e3e6cb');return {nodes:[board,...proof,chalk],animate(t){const f=cycle(t,5);proof.forEach((n,i)=>fade(n,.12+.88*ease((f*proof.length-i)*2)));move(chalk,105+70*cycle(t,.95),23+Math.floor(f*4)*11);}};
 }),
 privacy:()=>make('privacy',['Dados pessoais','Controle de acesso'],['Solicitação de acesso','Validação de permissões','Registro e proteção'],()=>{
  const files=[paper(13,25,32,42),paper(28,18,32,42),paper(45,25,32,42)],vault=secure(147,18),audit=panel(174,21,29,48),checks=[tick(187,40),tick(187,50),tick(187,60)],packets=[packet(C.cyan),packet()];
  return {nodes:[...files,line('M78 44h50M165 44h9','#86bccc',2),vault,audit,...checks,...packets],animate(t){packets.forEach((n,i)=>pulsePath(n,[[78,44],[110,44],[128,44]],cycle(t+i*1.1,3)));checks.forEach((n,i)=>fade(n,.2+.8*ease(cycle(t,4)*4-i)));}};
 }),
 law:()=>make('law',['Normas','Conformidade'],['Leitura da norma','Análise de obrigações','Acompanhamento'],()=>{
  const docs=g(paper(16,19,56,61),paper(27,12,56,61)),base=g(r(112,73,75,5,C.gold,1),p('M146 36h6v36h-6Z','#7197aa'),c(149,34,5,C.gold));
  const beam=g(line('M113 36h72',C.gold,3),line('M117 36l-12 25h24zM181 36l-12 25h24z','#a4d2d2',1.2),ell(117,61,12,3,C.blue),ell(181,61,12,3,C.blue)),check=tick(72,67);
  return {nodes:[docs,base,beam,check],animate(t){rot(beam,osc(t*1.6)*6,149,34);fade(check,.25+.75*ease(cycle(t,4)*2));}};
 }),
 media:()=>make('media',['Conteúdo','Autoria e proveniência'],['Produção de mídia','Revisão de conteúdo','Identificação e autoria'],()=>{
  const frames=Array.from({length:3},(_,i)=>g(r(10+i*64,14,58,49,'#24465c',4),r(14+i*64,18,50,35,['#527c88','#6d7699','#386777'][i],2),c(24+i*64,25,5,C.gold),p(`M${16+i*64} 49l12-14 8 8 10-11 15 17z`,'#9ac7c5'),...Array.from({length:4},(_,j)=>r(16+i*64+j*12,56,8,3,'#a9c9d5',1))));
  const cursor=r(10,13,58,51,'none',4,{stroke:C.gold,'stroke-width':2}),strip=line('M12 76h186','#7fb9c5',2),badge=g(c(190,76,9,'#267868'),tick(190,76));
  return {nodes:[...frames,cursor,strip,badge],animate(t){move(cursor,64*Math.floor(cycle(t,4.5)*3),0);set(strip,'stroke-dasharray',`${188*cycle(t,4.5)} 188`);fade(badge,.5+.5*osc(t*2)**2);}};
 }),
 people:()=>make('people',['Pessoas e trabalho','Formação'],['Transformação de tarefas','Capacitação','Organização do trabalho'],()=>{
  const desks=g(...deck(72),...Array.from({length:3},(_,i)=>g(r(17+i*63,57,48,7,'#7494a2'),r(20+i*63,64,3,16,C.steel),r(59+i*63,64,3,16,C.steel),r(26+i*63,32,30,20,'#152f49',2,{stroke:'#7cbdc7'}),r(38+i*63,52,6,5,C.steel),line(`M${30+i*63} 39h22m-22 6h17`,C.cyan,.8))));
  const actors=Array.from({length:3},(_,i)=>human(28+i*63,57,['#bb8066','#e1b691','#916046'][i],[C.purple,C.blue,C.green][i],.8)),walk=human(0,0,'#d39f78',C.gold,.6);
  return {nodes:[desks,...actors.map(a=>a.node),walk.node],animate(t){actors.forEach((a,i)=>rot(a.arm,osc(t*4+i)*13,-8,4));set(walk.node,'transform',`translate(${12+185*cycle(t,6)} 74) scale(.60)`);rot(walk.arm,osc(t*8)*21,-8,4);}};
 }),
 education:()=>make('education',['Aprendizagem','Supervisão'],['Explicação','Exercício','Revisão do professor'],()=>{
  const book=g(p('M12 26q30-9 61 4v43q-30-10-61-3Z','#c7d9da','#7eacb3',.9),p('M73 30q30-13 61-4v44q-31-7-61 3Z','#edf1e2','#7eacb3',.9),...Array.from({length:5},(_,i)=>line(`M21 ${35+i*6}h43m18 0h43`,'#7b9fa6',1.3))),page=p('M73 30q28-13 61-4v43q-31-7-61 4Z','#f0eee0','#8faab0',.8),teacher=human(168,37,'#b68062',C.purple,1.35),student=human(151,70,'#d1a58c',C.blue,.8),bubble=g(r(176,12,25,15,C.blue,3),line('M180 18h17m-17 4h10',C.white,.8));
  return {nodes:[book,page,teacher.node,student.node,bubble],animate(t){const f=cycle(t,5);set(page,'transform',`translate(73 0) scale(${Math.cos(f*Math.PI).toFixed(3)} 1) translate(-73 0)`);fade(page,.4+.6*osc(t*1.5)**2);rot(teacher.arm,15+25*osc(t*2),-8,5);move(bubble,0,osc(t*2)*2);}};
 }),
 summit:()=>make('summit',['Diálogo internacional','Compromissos'],['Apresentação de propostas','Debate e negociação','Acompanhamento de decisões'],()=>{
  const delegates=[human(47,35,'#9f6d55',C.blue,1.1),human(105,30,'#d5a583',C.purple,1.1),human(164,35,'#b98069',C.green,1.1)],desk=g(ell(105,71,92,15,'#102539'),ell(105,56,92,26,'#446e84',{stroke:'#9cc1cc','stroke-width':1}),ell(105,56,67,17,'#31576e')),papers=Array.from({length:3},(_,i)=>paper(38+i*53,50,27,14)),bubbles=delegates.map((_,i)=>g(r(33+i*58,9,28,13,'#587f95',3),line(`M${37+i*58} 15h20`,C.white,1)));
  return {nodes:[...delegates.map(a=>a.node),desk,...papers,...bubbles],animate(t){const active=Math.floor(cycle(t,6)*3);bubbles.forEach((n,i)=>fade(n,active===i?1:.16));delegates.forEach((h,i)=>rot(h.arm,active===i?osc(t*3)*20:0,-8,4));papers.forEach((n,i)=>move(n,active===i?osc(t*2)*2:0,0));}};
 }),
 weather:()=>make('weather',['Observação meteorológica','Previsão'],['Leituras atmosféricas','Meteorologia regional','Condições de operação'],()=>{
  const globe=g(c(54,45,35,'#275a7c',{stroke:'#91c3d2','stroke-width':1.5}),ell(54,45,15,35,'none',{stroke:'#6396ae','stroke-width':.8}),ell(54,45,35,13,'none',{stroke:'#6396ae','stroke-width':.8}),p('M28 22l16-7 12 11-8 9 13 9-10 8-3 18-16-8 4-19z','#70a59d'),p('M75 24l12 13-7 14-3 19-10-7 3-15-8-8Z','#8bb1a2'));
  const radar=g(c(160,45,35,'#163d55',{stroke:'#81cbd1'}),...Array.from({length:3},(_,i)=>c(160,45,12+i*9,'none',{stroke:'#467f93'})),line('M125 45h70m-35-35v70','#6c9fae',.8)),sweep=p('M160 45L160 10A35 35 0 0 1 185 20Z','#6de0cf','none',1,{opacity:.35}),cloud=g(p('M-20 2q-4-12 8-13q5-13 18-5q15-5 20 7q9 3 5 10Z','#b2d0dd','#7facc4',.7)),rain=Array.from({length:6},(_,i)=>line(`M${33+i*7} 47l-3 6`,C.cyan,1.5));
  return {nodes:[globe,radar,sweep,cloud,...rain],animate(t){rot(globe,osc(t*.7)*7,54,45);rot(sweep,mod(t*80,360),160,45);move(cloud,52+osc(t)*12,28+osc(t*1.4)*3);rain.forEach((q,i)=>{move(q,0,mod(t*10+i*4,16));fade(q,1-cycle(t+i*.36,1.6));});}};
 }),
 clinic:()=>make('clinic',['Exame e evidência','Revisão humana'],['Leitura de exame','Sinalização para revisão','Conferência profissional'],()=>{
  const monitor=panel(10,14,104,64),ecg=line('M19 46h17l6-15 9 31 11-23 8 7h22',C.green,2),scan=r(19,27,2,38,C.gold,1),doc=human(164,36,'#cf9b78','#d2e4e5',1.4),report=paper(135,53,48,31),mark=tick(174,76);
  return {nodes:[monitor,ecg,scan,doc.node,report,mark],animate(t){move(scan,cycle(t,3)*78,0);set(ecg,'stroke-dasharray',`${30+85*cycle(t,3)} 130`);rot(doc.arm,osc(t*2)*17,-8,5);fade(mark,.25+.75*ease(cycle(t,4)*3));}};
 }),
 factory:()=>make('factory',['Servidores','Capacidade de computação'],['Instalações de computação','Processamento em racks','Capacidade e refrigeração'],()=>{
  const a=[rack(20,20),rack(77,15),rack(135,20)],fans=[fan(54,17,6),fan(111,12,6),fan(169,17,6)],data=packet(),rail=line('M14 81h182','#75b9c4',2);
  return {nodes:[...deck(76),...a.map(q=>q.node),...fans.map(q=>q.node),rail,data],animate(t){a.forEach((q,i)=>q.leds.forEach((l,j)=>fade(l,.25+.75*osc(t*4+i+j*.6)**2)));fans.forEach((f,i)=>f.spin(t+i));move(data,16+178*cycle(t,4),81);}};
 }),
 connect:()=>make('connect',['Acesso digital','Conectividade'],['Conexão de rede','Circulação de dados','Acesso e inclusão'],()=>{
  const pt=[[31,23],[80,17],[108,48],[175,22],[181,70],[35,69]],edges=[[0,1],[1,2],[2,3],[2,4],[0,5],[5,2]],links=edges.map(([a,b])=>line(`M${pt[a].join(' ')}L${pt[b].join(' ')}`,'#79afc0',1.8)),nodes=pt.map(([x,y],i)=>g(c(x,y,10,'#2e627b',{stroke:i%2?C.gold:C.cyan}),c(x,y-2,2.8,C.white),p(`M${x-5} ${y+6}q5-9 10 0Z`,'#b4d3dc'))),data=flow(0,0,C.gold);
  return {nodes:[...links,...nodes,data],animate(t){const i=Math.floor(mod(t,edges.length*.8)/.8),[a,b]=edges[i].map(v=>pt[v]);pulsePath(data,[a,b],cycle(t,.8));links.forEach((n,j)=>fade(n,i===j?1:.5));}};
 }),
 audit:()=>make('audit',['Verificação','Proteção'],['Inspeção de controles','Análise de evidências','Verificação de proteção'],()=>{
  const a=checkCard(15,12,86,67,'CONTROLES'),shield=secure(157,18),scan=r(18,31,79,2,C.gold,1),pulse=c(157,42,28,'none',{stroke:C.cyan,'stroke-width':.7});
  return {nodes:[a.node,shield,scan,pulse],animate(t){const f=cycle(t,4);move(scan,0,f*40);a.checks.forEach((n,i)=>fade(n,.15+.85*ease(f*4-i)));set(pulse,'r',24+f*11);fade(pulse,1-f);}};
 }),
 document:()=>make('document',['Documento','Dados extraídos'],['Leitura de documento','Extração de campos','Estrutura e revisão'],()=>{
  const a=paper(14,12,67,66),b=panel(125,12,72,66),cells=Array.from({length:12},(_,i)=>r(131+i%3*20,29+Math.floor(i/3)*11,17,8,['#70abae','#6389a8','#d9c88f'][i%3],1)),scan=r(17,20,61,3,C.gold,1),arrow=line('M83 44h37m-7-6 7 6-7 6',C.cyan,2),box=packet();
  return {nodes:[a,b,...cells,scan,arrow,box],animate(t){const f=cycle(t,4.5);move(scan,0,f*54);cells.forEach((n,i)=>fade(n,f>(i+1)/13?1:.13));move(box,82+37*cycle(t,1.4),44);}};
 }),
 algorithm:()=>make('algorithm',['Proposta e teste','Validação'],['Proposta de solução','Teste e comparação','Validação de resultado'],()=>{
  const cards=[panel(9,18,60,56),panel(75,18,60,56),panel(141,18,60,56)],paths=[line('M16 56l10-15 11 9 11-17 14 23',C.cyan,2),line('M82 63v-28m0 28h43M88 58l9-8 7 3 13-16',C.gold,1.8),line('M151 35h39m-39 10h39m-39 10h30','#a8ccd3',1.8),tick(184,63)],ring=r(9,18,60,56,'none',4,{stroke:C.gold,'stroke-width':1.8}),dot=packet();
  return {nodes:[...cards,...paths,ring,dot],animate(t){const i=Math.floor(cycle(t,5.4)*3);move(ring,i*66,0);paths.forEach((n,j)=>fade(n,j===i||j===3&&i===2?1:.5));move(dot,16+178*cycle(t,5.4),80);}};
 }),
 minerals:()=>make('minerals',['Matérias-primas','Equipamentos'],['Extração e transporte','Processamento','Equipamentos e insumos'],()=>{
  const quarry=g(p('M0 68l16-30 18 6 19-21 18 12 20 33Z','#9e8d70','#c2b095',1.2),p('M9 63l15-18 15 11 14-20 13 13 15 14Z','#b4a07d'),line('M10 70h75','#d0bd94',2)),plant=g(building(108,26,39,44,'#598593'),r(114,13,9,14,C.steel),r(128,19,15,8,C.steel),building(166,36,28,34,'#51788c')),conveyor=line('M66 64l44-24','#86adb8',5),ore=[packet('#c3a67d'),packet('#d8bc8f')],truck=g(r(-10,-6,16,8,C.gold,1),p('M6-5h6l4 5v3H6Z','#b4cfd5'),c(-5,3,3,C.ink),c(11,3,3,C.ink));
  return {nodes:[...deck(75),quarry,plant,conveyor,...ore,truck],animate(t){ore.forEach((n,i)=>pulsePath(n,[[66,64],[108,40]],cycle(t+i*.9,2)));move(truck,17+174*cycle(t,5),76);}};
 }),
 world:()=>make('world',['Ambiente interativo','Interação'],['Geração de ambiente','Exploração','Interação e revisão'],()=>{
  const landscape=g(r(0,0,210,90,'#456c8a'),c(169,21,12,'#ead294'),p('M0 55l39-28 32 25 44-35 35 37 29-24 31 20v40H0Z','#4d7880'),p('M0 69l47-12 53 6 47-13 63 9v31H0Z','#7b9d87'),p('M75 90l31-32 17 0 33 32Z','#c3b89f'),...Array.from({length:4},(_,i)=>p(`M${17+i*55} 54l-8 16h16z`,'#386c67')));
  const cloud=g(ell(26,17,13,5,'#d4e3e9'),c(25,13,7,'#d4e3e9'),ell(37,18,10,4,'#d4e3e9')),avatar=human(0,0,'#c78b6d',C.red,.65),focus=g(line('M-15-10h-6v6m36-6h6v6m-42 14v6h6m30 0h6v-6',C.gold,1.8),c(0,0,1.8,C.gold));
  return {nodes:[landscape,cloud,avatar.node,focus],animate(t){move(cloud,25+osc(t*.6)*23,0);const x=104+osc(t*.9)*30,y=67+osc(t*.7)*5;set(avatar.node,'transform',`translate(${x} ${y}) scale(.65)`);rot(avatar.arm,osc(t*8)*20,-8,4);move(focus,x,y-2);}};
 }),
 chart:()=>make('chart',['Mercado','Indicadores'],['Variações de mercado','Ajustes de oferta e demanda','Impacto econômico'],()=>{
  const bg=panel(12,12,185,66),bars=Array.from({length:7},(_,i)=>r(26+i*24,66,13,0,i%2?C.cyan:C.blue,2)),curve=line('M25 61l24-10 24 4 24-22 24 8 24-15 24 7',C.gold,2);
  return {nodes:[bg,line('M20 66h168','#6da4ad'),...bars,curve],animate(t){bars.forEach((b,i)=>{const h=16+i*5+5*osc(t*1.2+i);set(b,'height',h.toFixed(2));set(b,'y',(66-h).toFixed(2));});set(curve,'stroke-dasharray',`${35+135*cycle(t,4)} 170`);}};
 }),
 energy:()=>make('energy',['Rede elétrica','Operação'],['Distribuição de energia','Carga e fornecimento','Estabilidade operacional'],()=>{
  const pylons=Array.from({length:3},(_,i)=>g(line(`M${23+i*75} 69l9-47 9 47M${20+i*75} 34h24m-22 10h20m-17 11h14`,'#a8c6cf',1.5),line(`M${32+i*75} 22v47`,'#6d9ba9',1)));
  const cables=line('M32 34q38 12 75 0t75 0','#92cbd0',2),charge=[dot(0,0),dot(0,0,C.cyan)];return {nodes:[...deck(71),...pylons,cables,...charge],animate(t){charge.forEach((n,i)=>{const f=cycle(t+i*1.5,3.5);move(n,32+150*f,34+6*osc(f*2*Math.PI));});set(cables,'stroke-dasharray','5 3');set(cables,'stroke-dashoffset',(-t*6).toFixed(2));}};
 })
};
export const sceneFor=(name)=> (SCENES[name]||SCENES.chip)();
export const allSceneNames=Object.keys(SCENES);
