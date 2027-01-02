import {P,tinta} from './models3d.js';
const paper={...P.papel,l:'carton'},metal={...P.aco,l:'brushedTrim'};
const sleeve=(k,r,h,m,x,y,z)=>k.loft([[0,r,r],[h,r,r]],m,x,y,z,8,{tampa:false});
const colors=[0xbd4841,0x5b9564,0xe6b34b,0x397db7,0x926bb2,0xe9d3a0];
export function shelfProduct(k,kind,x,y,z,i=0){
 const c=tinta(colors[i%colors.length],.52),label=tinta(colors[(i+2)%colors.length],.72);
 if(kind==='bottle'){
  k.loft([[0,.047,.047],[.009,.052,.052],[.145,.052,.052],[.185,.025,.025],[.214,.025,.025]],c,x,y,z,8);
  k.loft([[0,.029,.029],[.024,.029,.029]],metal,x,y+.214,z,8);
  sleeve(k,.053,.085,paper,x,y+.043,z);sleeve(k,.0538,.027,label,x,y+.071,z);
 }else if(kind==='can'){
  k.loft([[0,.050,.050],[.009,.052,.052],[.128,.052,.052],[.137,.050,.050]],c,x,y,z,8);
  for(const h of [0,.128])k.loft([[0,.054,.054],[.009,.054,.054]],metal,x,y+h,z,8);
  sleeve(k,.0527,.052,paper,x,y+.035,z);sleeve(k,.0533,.017,label,x,y+.05,z);k.caixa(.022,.009,.029,P.grafite,x,y+.137,z,{b:0});
 }else if(kind==='carton'){
  k.caixa(.112,.188,.088,{...c,l:'carton'},x,y,z,{b:0});k.caixa(.112,.028,.088,paper,x,y+.188,z,{b:0});k.caixa(.085,.065,.003,paper,x,y+.066,z-.045,{b:0});k.caixa(.05,.023,.004,label,x,y+.076,z-.047,{b:0});
 }else{
  const fruit=tinta([0xce4a38,0x85ae4d,0xeab65b][i%3],.78);
  for(const [dx,dz] of [[-.047,-.025],[.047,.025]]){k.esf(.045,fruit,x+dx,y+.045,z+dz,{seg:7,pil:4});k.caixa(.011,.018,.011,P.nogueira,x+dx,y+.085,z+dz,{b:0});}
 }
}
export function retailShelves(k,wall,trim){
 const wood={...P.carvalho,l:'carton'};
 k.caixa(2.12,1.34,.055,wall,0,.34,.955,{b:.006});
 for(const x of [-1.04,1.04])k.caixa(.045,1.39,.35,trim,x,.3,.79,{b:.004});
 for(const [row,y] of [.40,.78,1.16,1.53].entries()){
  k.caixa(2.1,.045,.35,wood,0,y,.79,{b:.004});
  k.caixa(2.1,.027,.025,metal,0,y+.014,.606,{b:0});
  for(let i=0;i<6;i++){
   const x=-.89+i*.356,kind=['fruit','carton','can','bottle'][row];
   if(row===0){k.caixa(.22,.043,.20,P.madeira,x,y+.045,.78,{b:0});shelfProduct(k,kind,x,y+.088,.78,i);}
   else shelfProduct(k,kind,x,y+.045,.76,i);
   k.caixa(.09,.017,.004,paper,x,y+.018,.591,{b:0});
  }
 }
}
