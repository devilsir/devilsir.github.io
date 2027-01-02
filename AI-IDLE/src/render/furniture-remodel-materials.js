const f=x=>x-Math.floor(x),clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x);},wave=(u,v,a,b)=>Math.sin(6.28318530718*(a*u+b*v)),grain=(u,v)=>.5+.23*wave(u,v,29,19)+.13*wave(u,v,47,-23)+.09*wave(u,v,73,43);
const out=(o,k,h,r)=>{o[0]=o[1]=o[2]=clamp(k);o[3]=r;o[4]=h;o[5]=0;};
export const REMODEL_SURFACES={
 furnitureKeyboard:{esc:.34,f:2.1,g(u,v,o){u=f(u);v=f(v);const row=Math.min(4,Math.floor(v*5)),cols=u<.76?12:4,xx=u<.76?u/.76:(u-.76)/.24;let a=f(xx*cols),b=f(v*5);if(row===0&&u>.20&&u<.55){a=f((u-.20)/.35);b=f(v*5);}const edge=Math.min(a,1-a,b,1-b),key=smooth((edge-.045)/.10),glyph=key>.8&&Math.abs(a-.5)<.12&&Math.abs(b-.58)<.045?1:0;out(o,.26+.46*key+.22*glyph,.62*key,.78);}},
 furniturePunched:{esc:.20,f:2.5,g(u,v,o){const a=f(u*12+Math.floor(v*12)%2*.5)-.5,b=f(v*12)-.5,h=smooth((Math.hypot(a,b)-.22)/.15),n=grain(u,v);out(o,.14+.73*h+.08*n,.68*h+.08*n,.70+.12*n);}},
 furnitureQuilt:{esc:.27,f:1.6,g(u,v,o){const a=f(u*4),b=f(v*4),s=smooth(Math.min(a,1-a,b,1-b)/.075),n=grain(u,v);out(o,.76+.15*s+.08*n,.36*s+.22*n,.92);}},
 furnitureCeramicGlaze:{esc:.32,f:.76,g(u,v,o){const n=grain(u,v),a=.5+.19*wave(u,v,5,7);out(o,.88+.09*a+.025*n,.21*a+.07*n,.55+.12*n);}},
 furnitureHeatsink:{esc:.14,f:2,g(u,v,o){const a=f(u*10),s=smooth(Math.min(a,1-a)/.11),n=grain(u,v);out(o,.52+.39*s+.08*n,.65*s+.13*n,.68+.12*n);}}
};
