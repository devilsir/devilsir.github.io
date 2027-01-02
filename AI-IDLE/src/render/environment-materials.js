const fract=x=>x-Math.floor(x),clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),soft=x=>{x=clamp(x);return x*x*(3-2*x);},edge=x=>Math.min(fract(x),1-fract(x));
const wave=(u,v,a,b)=>Math.sin(2*Math.PI*(u*a+v*b)),grain=(u,v)=>.5+.21*wave(u,v,27,19)+.16*wave(u,v,49,-21)+.09*wave(u,v,71,43);
const out=(o,k,h,r,t=[1,1,1])=>{for(let i=0;i<3;i++)o[i]=clamp(k*t[i]);o[3]=r;o[4]=h;o[5]=0;};
const tiles=(u,v,n,m)=>Math.min(edge(u*n),edge(v*m));
export const ENVIRONMENT_SURFACES={
 envPlaster:{esc:.84,f:1.2,g(u,v,o){const n=grain(u,v),b=.5+.26*wave(u,v,3,5)+.13*wave(u,v,9,-7);out(o,.91+.06*b+.03*n,.25*n+.17*b,.95+.08*n);}},
 envConcrete:{esc:1.7,f:1.8,g(u,v,o){const g=grain(u,v),b=.5+.27*wave(u,v,5,7)+.15*wave(u,v,11,-6),joint=soft(tiles(u,v,2,2)/.033);out(o,(.78+.14*g+.07*b)*(.68+.32*joint),.46*joint+.32*g+.18*b,.92+.15*g);}},
 envParquet:{esc:1.45,f:1.75,g(u,v,o){const row=Math.floor(fract(v)*8),shift=[0,.25,.62,.14,.5,.78,.37,.92][row],u2=fract(u+shift),board=Math.floor(u2*2),j=Math.min(edge(v*8),edge(u2*2)),gap=soft(j/.045),grain=.5+.25*wave(u+shift,v,2,67)+.15*wave(u,v,5,43)+.07*wave(u,v,9,23),b=.5+.15*wave(u,v,2,11)+.12*wave(u,v,4,7),tone=.86+.12*Math.sin(row*2.4+board*3.1)+.04*Math.cos(row*1.4+board);out(o,(.77+.18*grain+.08*b)*tone*(.58+.42*gap),.60*gap+.20*grain,.63+.22*grain,[1,.97,.91]);}},
 envRaisedFloor:{esc:1.2,f:2.1,g(u,v,o){const j=tiles(u,v,2,2),joint=soft(j/.035),a=fract(u*2),b=fract(v*2),g=grain(u,v),well=Math.min(Math.hypot(a-.07,b-.07),Math.hypot(a-.93,b-.07),Math.hypot(a-.07,b-.93),Math.hypot(a-.93,b-.93)),bolt=1-soft((well-.014)/.018);const vent=(fract(u)<.5&&fract(v)<.5&&a>.16&&a<.84&&b>.16&&b<.84)?1-soft((Math.hypot(fract(a*8)-.5,fract(b*8)-.5)-.11)/.23):0;out(o,(.82+.13*g)*(.32+.68*joint)-.17*bolt-.53*vent,.62*joint+.12*g-.22*bolt-.38*vent,.63+.26*g);}},
 envCladding:{esc:1.9,f:2.25,g(u,v,o){const j=soft(edge(u*5)/.064),h=soft(edge(v*2)/.031),n=grain(u,v);out(o,.66+.15*j+.10*h+.08*n,.65*j+.19*h+.10*n,.58+.20*n);}},
 envRoof:{esc:1.4,f:1.55,g(u,v,o){const j=soft(tiles(u,v,3,3)/.025),n=grain(u,v),b=.5+.20*wave(u,v,5,7);out(o,(.65+.22*n+.11*b)*(.62+.38*j),.47*j+.32*n,.96+.12*n);}},
 envAcoustic:{esc:.62,f:1.55,g(u,v,o){const n=grain(u,v),a=fract(u*18)-.5,b=fract(v*18)-.5,h=1-soft((Math.hypot(a,b)-.075)/.13),j=soft(tiles(u,v,1,1)/.022);out(o,.84+.10*n-.16*h+.05*j,.26*n-.5*h+.2*j,.97);}},
 envSoil:{esc:1.8,f:1.9,g(u,v,o){const n=grain(u,v),b=.5+.26*wave(u,v,5,7)+.13*wave(u,v,11,13);out(o,.65+.22*n+.12*b,.48*n+.39*b,1.0,[1,.97,.91]);}},
 envSand:{esc:1.5,f:1.2,g(u,v,o){const n=grain(u,v),b=.5+.28*wave(u+.05*wave(u,v,2,1),v,1,9);out(o,.81+.10*n+.08*b,.21*n+.47*b,1.06,[1,.985,.96]);}},
 envSnow:{esc:1.2,f:1.0,g(u,v,o){const n=grain(u,v),b=.5+.22*wave(u,v,5,7);out(o,.90+.06*n+.035*b,.20*n+.35*b,.85+.14*n,[.98,.995,1]);}}
};

export function architectureAtlasSize(preferred,layers,maxTextureSize,memoryGB=4){
 const budget=(memoryGB>=8?192:memoryGB>=4?112:72)*1024**2;
 const limit=Math.sqrt(budget/(layers*8*(4/3)));
 return [512,384,256,192,128,64].find(n=>n<=preferred&&n<=Math.max(64,maxTextureSize)&&n<=limit)||64;
}
