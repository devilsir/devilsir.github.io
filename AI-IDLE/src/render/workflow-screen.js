export const WORKFLOW_VARIANTS = [
  ['Cronograma', 'Kanban', 'Mapa mental', 'Agenda', 'Matriz de prioridades', 'Fluxo de tarefas'],
  ['Editor de código', 'Terminal', 'Protótipo de interface', 'Rede neural', 'Pipeline de API', 'Alterações de código'],
  ['Testes unitários', 'Cobertura', 'Progresso de validação', 'Busca de falhas', 'Teste de carga', 'Matriz de casos'],
  ['Comparação de código', 'Checklist', 'Comentários', 'Análise estática', 'Comparação de métricas', 'Aprovação'],
];
export function monitorTask(task) {
  if (!task || task.wait || task.end || !Number.isInteger(task.st) || task.st < 0 || task.st > 3) return { stage: 0, progress: 0 };
  const full = task.u?.[task.st], left = task.left?.[task.st];
  return { stage: task.st + 1, progress: full > 0 && Number.isFinite(left) ? Math.max(0, Math.min(1, 1 - left / full)) : 0 };
}
export const DEPARTMENT_SCREEN = {comercial:5,gestao:6,pesquisa:7,modelos:8,qualidade:9,infra:10,suporte:11};
export function monitorDepartment(dept,active,progress=0){return {stage:active?(DEPARTMENT_SCREEN[dept]||0):0,progress:Math.max(0,Math.min(1,progress))};}
export const workflowVariant = (seed, elapsed) => (Math.floor(Math.max(0, elapsed) / 8) + Math.floor(Math.min(.999999, Math.max(0, seed)) * 6)) % 6;
export const workflowScreenGLSL = `
float wfBox(vec2 p,vec2 a,vec2 b){vec2 d=min(p-a,b-p);return smoothstep(-.004,.004,min(d.x,d.y));}
float wfDot(vec2 p,vec2 a,float r){return 1.-smoothstep(r-.004,r+.004,length(p-a));}
float wfLine(vec2 p,vec2 a,vec2 b,float w){vec2 q=b-a;float h=clamp(dot(p-a,q)/max(dot(q,q),.00001),0.,1.);return 1.-smoothstep(w,w+.004,length(p-a-q*h));}
float wfHash(float n){return fract(sin(n*91.713+7.2)*43758.54);}
void wfPaint(inout vec3 c,vec3 ink,float a){c=mix(c,ink,clamp(a,0.,1.));}
void wfRect(inout vec3 c,vec2 p,vec2 a,vec2 b,vec3 ink){wfPaint(c,ink,wfBox(p,a,b));}
void wfTrack(inout vec3 c,vec2 p,vec2 a,vec2 b,vec3 ink,float v){
 wfRect(c,p,a,b,vec3(.15,.22,.32));wfRect(c,p,a,vec2(mix(a.x,b.x,clamp(v,0.,1.)),b.y),ink);
}
void wfRows(inout vec3 c,vec2 p,float t,vec3 ink,float x0,float x1,float y0,float dy,float count){
 for(int i=0;i<9;i++){float j=float(i);if(j>=count)break;float y=y0-j*dy;float l=.24+.70*wfHash(j+ floor(t*.38));wfRect(c,p,vec2(x0,y),vec2(mix(x0,x1,l),y+.013),ink*(.6+.4*wfHash(j+2.))); }
}
void wfSpark(inout vec3 c,vec2 p,vec2 a,vec2 b,vec3 ink,float t,float seed){
 for(int i=0;i<12;i++){float j=float(i);float v=j/12.;float x=mix(a.x,b.x,v);float y=mix(a.y,b.y,.5+.34*sin(v*12.+t*.8+seed)+.10*cos(v*32.-t));float z=(j+1.)/12.;float x2=mix(a.x,b.x,z);float y2=mix(a.y,b.y,.5+.34*sin(z*12.+t*.8+seed)+.10*cos(z*32.-t));wfPaint(c,ink,wfLine(p,vec2(x,y),vec2(x2,y2),.010));}
}
vec3 departmentScreen(vec2 p,float stage,float progress,float tm,float seed){
 vec3 bg=vec3(.035,.064,.11),panel=vec3(.075,.13,.2),blue=vec3(.22,.73,.97),green=vec3(.26,.9,.62),amber=vec3(.99,.68,.23),red=vec3(.99,.36,.36),violet=vec3(.62,.48,.98),faint=vec3(.16,.24,.35),white=vec3(.72,.85,.96),c=bg;
 float q=fract(tm*.20+seed);
 wfRect(c,p,vec2(.03,.84),vec2(.97,.97),panel);
 wfRect(c,p,vec2(.07,.89),vec2(.62,.93),stage<6.?green:stage<7.?amber:stage<9.?violet:stage<10.?blue:stage<11.?green:amber);
 if(stage<5.5){
  for(int i=0;i<6;i++){float j=float(i),x=.1+j*.13,v=.18+.46*wfHash(j+floor(tm*.25));wfRect(c,p,vec2(x,.18),vec2(x+.09,.18+v),mix(blue,green,j/5.));}
  wfSpark(c,p,vec2(.08,.25),vec2(.94,.77),green,tm,2.);
 }else if(stage<6.5){
  for(int i=0;i<7;i++){float y=.74-float(i)*.085;wfRect(c,p,vec2(.055,y),vec2(.94,y+.055),panel);wfRect(c,p,vec2(.08,y+.015),vec2(.42,y+.035),white);wfRect(c,p,vec2(.67,y+.013),vec2(.67+.2*wfHash(float(i)+floor(tm*.3)),y+.038),amber);}
 }else if(stage<7.5){
  for(int i=0;i<4;i++){float j=float(i);wfPaint(c,faint,wfLine(p,vec2(.1,.2+j*.15),vec2(.9,.2+j*.15),.005));}
  wfSpark(c,p,vec2(.08,.20),vec2(.94,.77),violet,tm,4.);wfSpark(c,p,vec2(.08,.22),vec2(.94,.58),blue,tm,1.);
 }else if(stage<8.5){
  for(int i=0;i<4;i++)for(int j=0;j<4;j++){vec2 a=vec2(.1+float(i)*.26,.19+float(j)*.18);wfPaint(c,violet,wfDot(p,a,.026));if(i<3){vec2 b=a+vec2(.26,.1*sin(float(j)*3.));wfPaint(c,faint,wfLine(p,a,b,.005));wfPaint(c,blue,wfDot(p,mix(a,b,fract(q+float(j)*.16)),.018));}}
 }else if(stage<9.5){
  for(int i=0;i<6;i++){float y=.74-float(i)*.09;wfPaint(c,float(i)<q*7.?green:faint,wfDot(p,vec2(.1,y),.025));wfRect(c,p,vec2(.2,y-.01),vec2(.83,y+.015),i==3?red:white*.55);}
 }else if(stage<10.5){
  for(int i=0;i<4;i++){float j=float(i);wfTrack(c,p,vec2(.08,.19+j*.15),vec2(.92,.27+j*.15),j==2.?amber:green,.35+.4*sin(tm*.6+j)*.5);wfPaint(c,green,wfDot(p,vec2(.09,.30+j*.15),.016));}
 }else{
  for(int i=0;i<5;i++){float j=float(i),y=.73-j*.12,x=mod(j,2.)<.5?.08:.37;wfRect(c,p,vec2(x,y-.04),vec2(x+.52,y+.037),mod(j,2.)<.5?blue*.4:amber*.42);wfRows(c,p,tm,white,x+.035,x+.45,y+.005,.012,2.);}
 }
 wfTrack(c,p,vec2(.06,.051),vec2(.94,.082),blue,progress);return c;
}
vec3 workflowScreen(vec2 p,float stage,float progress,float tm,float seed){
 if(stage>4.5)return departmentScreen(p,stage,progress,tm,seed);
 float variant=mod(floor(tm/8.)+floor(seed*6.),6.), t=mod(tm,8.), q=fract(t*.36+seed), cycle=fract(t*.19);
 vec3 bg=vec3(.035,.064,.11), panel=vec3(.075,.12,.19), faint=vec3(.16,.24,.35), white=vec3(.72,.85,.96), blue=vec3(.22,.73,.97), green=vec3(.26,.90,.62), amber=vec3(.99,.68,.23), red=vec3(.99,.36,.36), violet=vec3(.62,.48,.98);
 vec3 accent=stage<1.5?blue:stage<2.5?violet:stage<3.5?green:amber;
 vec3 c=bg;
 wfRect(c,p,vec2(.02,.84),vec2(.98,.98),panel);
 for(int i=0;i<4;i++){float j=float(i);wfRect(c,p,vec2(.055+j*.06,.89),vec2(.095+j*.06,.93),abs(j+1.-stage)<.4?accent:faint);}
 wfRect(c,p,vec2(.34,.90),vec2(.75,.925),accent*.65);
 wfRect(c,p,vec2(.04,.035),vec2(.96,.081),panel);wfTrack(c,p,vec2(.065,.049),vec2(.935,.068),accent,progress);
 if(stage<1.5){
  if(variant<.5){
   for(int i=0;i<5;i++){float j=float(i),y=.73-j*.12;wfRect(c,p,vec2(.07,y),vec2(.21,y+.035),white*.55);float start=.29+j*.095;wfTrack(c,p,vec2(start,y-.012),vec2(min(.94,start+.39),y+.047),mix(blue,green,j/5.),fract(q+j*.12));}
   wfRect(c,p,vec2(.26+q*.68,.16),vec2(.27+q*.68,.78),amber);
  }else if(variant<1.5){
   for(int i=0;i<3;i++){float j=float(i);float x=.055+j*.31;wfRect(c,p,vec2(x,.16),vec2(x+.27,.78),panel);wfRect(c,p,vec2(x+.025,.72),vec2(x+.22,.75),accent*(.6+j*.2));for(int k=0;k<3;k++){float z=float(k),y=.59-z*.15;wfRect(c,p,vec2(x+.02,y),vec2(x+.245,y+.10),faint);wfRect(c,p,vec2(x+.04,y+.06),vec2(x+.15,y+.077),white);}}
   wfRect(c,p,vec2(.08+.62*cycle,.29+.16*sin(cycle*3.14159)),vec2(.27+.62*cycle,.36+.16*sin(cycle*3.14159)),green);
  }else if(variant<2.5){
   vec2 mid=vec2(.50,.48);for(int i=0;i<6;i++){float j=float(i),a=j*1.047;vec2 end=mid+vec2(.31*cos(a),.25*sin(a));wfPaint(c,faint,wfLine(p,mid,end,.008));wfPaint(c,blue,wfDot(p,mix(mid,end,fract(q+j/6.)),.027));wfPaint(c,mix(blue,green,wfHash(j)),wfDot(p,end,.047));}wfPaint(c,white,wfDot(p,mid,.065));
  }else if(variant<3.5){
   for(int i=0;i<5;i++){float j=float(i),y=.71-j*.115;wfRect(c,p,vec2(.07,y-.015),vec2(.13,y+.045),faint);if(q*6.>j)wfPaint(c,green,wfLine(p,vec2(.075,y+.009),vec2(.098,y-.006),.012)+wfLine(p,vec2(.098,y-.006),vec2(.125,y+.034),.012));wfRect(c,p,vec2(.20,y+.014),vec2(.65+wfHash(j)*.22,y+.038),white*.65);}
  }else if(variant<4.5){
   for(int i=0;i<2;i++)for(int j=0;j<2;j++){vec2 a=vec2(.08+float(i)*.44,.18+float(j)*.29);wfRect(c,p,a,a+vec2(.40,.25),mix(panel,blue*.40,float(i+j)/2.));}wfRect(c,p,vec2(.49,.16),vec2(.505,.78),faint);wfRect(c,p,vec2(.07,.46),vec2(.94,.475),faint);wfPaint(c,amber,wfDot(p,vec2(.26+.48*q,.33+.29*fract(q+.42)),.045));wfPaint(c,white,wfDot(p,vec2(.73,.64),.027));
  }else{
   for(int i=0;i<4;i++){float j=float(i),x=.11+j*.235;vec2 a=vec2(x,.42+(mod(j,2.)-.5)*.2);wfRect(c,p,a-vec2(.08,.06),a+vec2(.08,.06),panel);wfRect(c,p,a-vec2(.055,.014),a+vec2(.055,.014),accent);if(i<3){vec2 b=a+vec2(.235,(1.-2.*mod(j,2.))*.2);wfPaint(c,faint,wfLine(p,a+vec2(.08,0.),b-vec2(.08,0.),.009));wfPaint(c,green,wfDot(p,mix(a,b,fract(q+j*.23)),.024));}}
  }
 }else if(stage<2.5){
  if(variant<.5){
   wfRect(c,p,vec2(.035,.14),vec2(.19,.79),panel);wfRows(c,p,tm,faint,.065,.16,.73,.064,8.);
   for(int i=0;i<8;i++){float j=float(i),y=.74-j*.071,x=.25+mod(j,3.)*.04;float limit=.34+wfHash(j+2.)*.40;float fill=clamp(q*9.-j,0.,1.);wfRect(c,p,vec2(x,y),vec2(x+limit*fill,y+.022),mix(blue,violet,mod(j,2.)));}wfRect(c,p,vec2(.26+.61*q,.15),vec2(.27+.61*q,.18),white);
  }else if(variant<1.5){
   for(int i=0;i<8;i++){float j=float(i),y=.74-j*.072;wfRect(c,p,vec2(.06,y),vec2(.09,y+.019),green);wfRect(c,p,vec2(.12,y),vec2(.15+.74*wfHash(j+floor(tm*2.)),y+.018),j<2.?amber:green*.7);}wfPaint(c,green,wfBox(p,vec2(.08+.70*q,.16),vec2(.10+.70*q,.19))*step(.5,fract(t*2.)));
  }else if(variant<2.5){
   wfRect(c,p,vec2(.05,.15),vec2(.32,.79),panel);wfRows(c,p,tm,white,.08,.28,.70,.085,6.);wfRect(c,p,vec2(.36,.15),vec2(.95,.79),white*.8);wfRect(c,p,vec2(.39,.63),vec2(.92,.75),violet);for(int i=0;i<3;i++){float j=float(i),x=.40+j*.176;wfRect(c,p,vec2(x,.22),vec2(x+.15,.56),mix(blue,violet,fract(q+j*.33)));wfRect(c,p,vec2(x+.02,.25),vec2(x+.13,.28),white);}
  }else if(variant<3.5){
   for(int i=0;i<3;i++)for(int j=0;j<4;j++){float k=float(j);vec2 a=vec2(.13+float(i)*.35,.22+k*.17);wfPaint(c,violet,wfDot(p,a,.025+.015*sin(tm*2.+k+float(i))));if(i<2){vec2 b=a+vec2(.35,.14*sin(k*3.));wfPaint(c,faint,wfLine(p,a,b,.006));wfPaint(c,blue,wfDot(p,mix(a,b,fract(q+k*.2)),.018));}}
  }else if(variant<4.5){
   for(int i=0;i<3;i++){float j=float(i),x=.07+j*.31;wfRect(c,p,vec2(x,.40),vec2(x+.23,.65),panel);wfTrack(c,p,vec2(x+.025,.45),vec2(x+.205,.48),violet,fract(q+j*.25));wfRect(c,p,vec2(x+.045,.56),vec2(x+.18,.59),white);}
   wfRect(c,p,vec2(.13,.30),vec2(.85,.314),faint);wfPaint(c,green,wfDot(p,vec2(.13+.72*q,.307),.028));wfRows(c,p,tm,blue,.09,.87,.22,.055,2.);
  }else{
   for(int i=0;i<7;i++){float j=float(i),y=.75-j*.083;float x=.09+mod(j,3.)*.045;vec3 ink=mod(j,3.)==0.?red:green;wfRect(c,p,vec2(.05,y-.015),vec2(.94,y+.042),ink*.22);wfRect(c,p,vec2(x,y),vec2(x+.65*wfHash(j+3.)*clamp(q*8.-j,0.,1.),y+.014),ink);}
  }
 }else if(stage<3.5){
  if(variant<.5){
   for(int i=0;i<6;i++){float j=float(i),y=.72-j*.092;vec3 ink=q*7.>j?green:faint;wfPaint(c,ink,wfDot(p,vec2(.10,y),.023));wfRect(c,p,vec2(.17,y-.008),vec2(.70+wfHash(j)*.18,y+.012),white*.65);}
  }else if(variant<1.5){
   for(int i=0;i<9;i++)for(int j=0;j<5;j++){float n=float(i*5+j);vec2 a=vec2(.075+float(i)*.098,.19+float(j)*.12);vec3 k=wfHash(n)<.18?red:green;wfRect(c,p,a,a+vec2(.078,.092),n<q*46.?k:panel);}
  }else if(variant<2.5){
   for(int i=0;i<4;i++){float j=float(i),y=.70-j*.145;wfRect(c,p,vec2(.075,y+.04),vec2(.28,y+.065),white);wfTrack(c,p,vec2(.08,y-.04),vec2(.91,y+.025),green,clamp(q*1.7-j*.18,0.,1.));}
  }else if(variant<3.5){
   for(int i=0;i<7;i++){float j=float(i),y=.74-j*.075;wfRect(c,p,vec2(.08,y),vec2(.22+.66*wfHash(j),y+.022),j==3.?red:white*.55);}
   wfRect(c,p,vec2(.05,.16+q*.63),vec2(.95,.176+q*.63),green);wfPaint(c,red,wfDot(p,vec2(.80,.74-3.*.075),.035)*step(.5,fract(tm*1.8)));
  }else if(variant<4.5){
   for(int i=0;i<4;i++){float j=float(i);wfRect(c,p,vec2(.08,.20+j*.15),vec2(.94,.206+j*.15),faint);}
   wfSpark(c,p,vec2(.10,.22),vec2(.91,.76),green,tm,1.);wfSpark(c,p,vec2(.10,.19),vec2(.91,.54),blue,tm,4.);
  }else{
   for(int i=0;i<5;i++)for(int j=0;j<4;j++){float n=float(i*4+j);vec2 a=vec2(.08+float(i)*.174,.20+float(j)*.135);wfRect(c,p,a,a+vec2(.14,.105),panel);wfPaint(c,n<q*21.?green:faint,wfDot(p,a+vec2(.07,.05),.027));}
  }
 }else{
  if(variant<.5){
   wfRect(c,p,vec2(.05,.16),vec2(.48,.79),panel);wfRect(c,p,vec2(.52,.16),vec2(.95,.79),panel);
   for(int i=0;i<7;i++){float j=float(i),y=.72-j*.074;wfRect(c,p,vec2(.075,y),vec2(.12+.33*wfHash(j),y+.02),mod(j,2.)==0.?red:white*.6);wfRect(c,p,vec2(.55,y),vec2(.61+.3*wfHash(j+floor(q*6.)),y+.02),mod(j,2.)==0.?green:white*.6);}
  }else if(variant<1.5){
   for(int i=0;i<5;i++){float j=float(i),y=.72-j*.118;wfRect(c,p,vec2(.08,y-.025),vec2(.14,y+.04),faint);if(q*6.>j)wfPaint(c,green,wfLine(p,vec2(.088,y),vec2(.107,y-.018),.01)+wfLine(p,vec2(.107,y-.018),vec2(.132,y+.03),.01));wfRect(c,p,vec2(.19,y),vec2(.76+wfHash(j)*.16,y+.026),white*.75);}
  }else if(variant<2.5){
   wfRows(c,p,tm,white,.06,.57,.74,.08,7.);for(int i=0;i<3;i++){float j=float(i),y=.62-j*.16;wfRect(c,p,vec2(.65,y),vec2(.94,y+.12),mix(panel,amber*.45,step(j,3.*q)));wfRect(c,p,vec2(.68,y+.07),vec2(.88,y+.09),white);wfPaint(c,amber,wfLine(p,vec2(.57,y+.06),vec2(.65,y+.06),.009));}
  }else if(variant<3.5){
   for(int i=0;i<4;i++){float j=float(i),y=.70-j*.145;vec3 ink=j==1.?red:j==2.?amber:green;wfPaint(c,ink,wfDot(p,vec2(.10,y),.025));wfTrack(c,p,vec2(.20,y-.023),vec2(.92,y+.032),ink,clamp(.25+.55*wfHash(j+floor(q*3.))+.15*sin(tm*1.8+j),.08,.98));} wfRect(c,p,vec2(.055,.17+q*.60),vec2(.95,.182+q*.60),amber);
  }else if(variant<4.5){
   for(int i=0;i<6;i++){float j=float(i),x=.10+j*.141;float v=.2+.65*wfHash(j+1.),u=.2+.65*wfHash(j+4.);wfRect(c,p,vec2(x,.20),vec2(x+.047,.20+.52*v*q),blue);wfRect(c,p,vec2(x+.052,.20),vec2(x+.10,.20+.52*u*q),amber);}wfRect(c,p,vec2(.09,.19),vec2(.94,.20),white);
  }else{
   for(int i=0;i<3;i++){float j=float(i),x=.15+j*.35;wfPaint(c,q*4.>j?green:faint,wfDot(p,vec2(x,.47),.075));wfRect(c,p,vec2(x-.047,.46),vec2(x+.047,.48),bg);if(i<2)wfRect(c,p,vec2(x+.08,.46),vec2(x+.27,.48),faint);}
   wfPaint(c,green,wfLine(p,vec2(.42,.28),vec2(.47,.22),.021)+wfLine(p,vec2(.47,.22),vec2(.60,.34),.021));wfTrack(c,p,vec2(.18,.13),vec2(.82,.16),amber,q);
  }
 }
 return c;
}
`;
