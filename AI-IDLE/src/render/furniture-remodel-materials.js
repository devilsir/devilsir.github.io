const f=x=>x-Math.floor(x),clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x);},wave=(u,v,a,b)=>Math.sin(6.28318530718*(a*u+b*v)),grain=(u,v)=>.5+.23*wave(u,v,29,19)+.13*wave(u,v,47,-23)+.09*wave(u,v,73,43);
const out=(o,k,h,r)=>{o[0]=o[1]=o[2]=clamp(k);o[3]=r;o[4]=h;o[5]=0;};
const keyRows=[
 [['CTRL',1],['ALT',1],[' ',4.0],['ALT',1],['CTRL',1],['<',.8],['>',.8]],
 [['SHIFT',1.7],...Array.from('ZXCVBNM,.').map(x=>[x,1]),['SHIFT',1.5]],
 [['CAPS',1.45],...Array.from('ASDFGHJKL').map(x=>[x,1]),['ENTER',2.3]],
 [['TAB',1.25],...Array.from('QWERTYUIOP').map(x=>[x,1]),['\\',1.4]],
 [...Array.from('1234567890').map(x=>[x,1]),['-',1],['+',1],['DEL',1.2]]
];
const glyphs={A:'010101111101101',B:'110101110101110',C:'011100100100011',D:'110101101101110',E:'111100110100111',F:'111100110100100',G:'011100101101011',H:'101101111101101',I:'111010010010111',J:'001001001101010',K:'101101110101101',L:'100100100100111',M:'101111111101101',N:'101111111111101',O:'010101101101010',P:'110101110100100',Q:'010101101111011',R:'110101110101101',S:'011100010001110',T:'111010010010010',U:'101101101101111',V:'101101101101010',W:'101101111111101',X:'101101010101101',Y:'101101010010010',Z:'111001010100111','0':'111101101101111','1':'010110010010111','2':'110001010100111','3':'110001010001110','4':'101101111001001','5':'111100110001110','6':'011100111101111','7':'111001010010010','8':'111101111101111','9':'111101111001110','-':'000000111000000','+':'000010111010000',',':'000000000010100','.':'000000000000010','<':'001010100010001','>':'100010001010100'};
function keyboard(u,v,o){
 u=f(u);v=f(v);const row=Math.min(4,Math.floor(v*5)),keys=u<.77?keyRows[row]:[[String((row*3+1)%10),1],[String((row*3+2)%10),1],[String((row*3+3)%10),1]],total=keys.reduce((a,x)=>a+x[1],0);
 const t=u<.77?u/.77:(u-.77)/.23,local=f(v*5);let k=t*total,cap=keys.at(-1);for(const item of keys){if(k<item[1]){cap=item;break;}k-=item[1];}
 const x=clamp(k/cap[1]),edge=Math.min(x,1-x,local,1-local),body=smooth((edge-.055)/.14),legend=cap[0].length===1?glyphs[cap[0]]:null;
 const ax=Math.floor((x-.25)*6),ay=Math.floor((.78-local)*8),ink=legend&&ax>=0&&ax<3&&ay>=0&&ay<5&&legend[ay*3+ax]==='1'?1:0,bar=cap[0].length>1&&Math.abs(local-.60)<.038&&Math.abs(x-.5)<.21?1:0;
 out(o,.18+.49*body+.29*body*Math.max(ink,bar),.64*body,.78+.1*(1-body));
}
export const REMODEL_SURFACES={
 furnitureKeyboard:{esc:.34,f:2.1,g:keyboard},
 furniturePunched:{esc:.20,f:2.5,g(u,v,o){const a=f(u*12+Math.floor(v*12)%2*.5)-.5,b=f(v*12)-.5,h=smooth((Math.hypot(a,b)-.22)/.15),n=grain(u,v);out(o,.14+.73*h+.08*n,.68*h+.08*n,.70+.12*n);}},
 furnitureQuilt:{esc:.27,f:1.6,g(u,v,o){const a=f(u*4),b=f(v*4),s=smooth(Math.min(a,1-a,b,1-b)/.075),n=grain(u,v);out(o,.76+.15*s+.08*n,.36*s+.22*n,.92);}},
 furnitureCeramicGlaze:{esc:.32,f:.76,g(u,v,o){const n=grain(u,v),a=.5+.19*wave(u,v,5,7);out(o,.88+.09*a+.025*n,.21*a+.07*n,.55+.12*n);}},
 furnitureHeatsink:{esc:.14,f:2,g(u,v,o){const a=f(u*10),s=smooth(Math.min(a,1-a)/.11),n=grain(u,v);out(o,.52+.39*s+.08*n,.65*s+.13*n,.68+.12*n);}}
};
