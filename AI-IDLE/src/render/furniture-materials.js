const frac=x=>x-Math.floor(x);
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const wave=(u,v,a,b)=>Math.sin(2*Math.PI*(a*u+b*v));
const noise=(u,v)=>.5+.21*wave(u,v,27,19)+.15*wave(u,v,43,-31)+.09*wave(u,v,71,37);
const grain=(u,v)=>.5+.23*wave(u+.036*wave(u,v,2,3),v,1,17)+.15*wave(u,v,2,37)+.1*wave(u,v,7,67);
const out=(o,k,h,r,tint=[1,1,1])=>{for(let i=0;i<3;i++)o[i]=clamp(k*tint[i]);o[3]=r;o[4]=h;o[5]=0;};
const wrap=x=>frac(x+.5)-.5;
function wood(u,v){
 const x=wrap(u-.36),y=wrap(v-.67),k=Math.exp(-(x*x/.034+y*y/.008)),dx=wrap(u-.78),dy=wrap(v-.17),k2=Math.exp(-(dx*dx/.026+dy*dy/.0048));
 const warp=v+.044*wave(u,v,1,2)+.009*wave(u,v,3,-5)+.085*k*Math.tanh(y*20)+.059*k2*Math.tanh(dy*25);
 const rings=.5+.28*wave(u,warp,2,19)+.14*wave(u,warp,3,39)+.08*wave(u,warp,7,67),knots=.16*k**2+.12*k2**2;
 return [clamp(rings-knots),k+k2];
}
function pcb(u,v){
 u=frac(u);v=frac(v);let trace=0,pad=0,silk=0;const dist=(x,y,a,b,c,d)=>{const dx=c-a,dy=d-b,t=clamp(((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy));return Math.hypot(x-a-dx*t,y-b-dy*t);};
 for(let i=0;i<5;i++){const y=.16+i*.15,x=.56+i*.058,d=y-.052+i*.014;
  const l=Math.min(dist(u,v,.18,y,.39,y),dist(u,v,.39,y,.46,d),dist(u,v,.46,d,x,d));trace=Math.max(trace,1-clamp((l-.005)*120));
  pad=Math.max(pad,1-clamp((Math.hypot(u-x,v-d)-.020)*100));
  silk=Math.max(silk,1-clamp((Math.min(Math.abs(u-.12),Math.abs(u-.23))-.003)*170)*(Math.abs(v-y)<.044?1:0));
 }
 const chip=(u>.115&&u<.235&&v>.095&&v<.82)?1:0;
 return{trace,pad,silk,chip};
}
export const FURNITURE_SURFACES={
 furnitureVeneer:{esc:.72,f:1.45,g(u,v,o){const [n,knot]=wood(u,v),p=noise(u,v);out(o,.70+.27*n+.045*p,.27*n+.028*p,.61+.19*n+.03*knot,[1,.985,.95]);}},
 furnitureEnamel:{esc:.28,f:.92,g(u,v,o){const n=noise(u,v),b=.5+.23*wave(u,v,4,3);out(o,.84+.13*n+.025*b,.22*n+.075*b,.73+.12*n);}},
 furniturePolymer:{esc:.17,f:1.25,g(u,v,o){const n=noise(u,v);out(o,.86+.13*n,.40*n,.9+.08*n);}},
 furnitureSteel:{esc:.31,f:1.35,g(u,v,o){const n=.5+.26*wave(u,v,2,57)+.15*wave(u,v,7,79)+.07*noise(u,v);out(o,.76+.22*n,.35*n,.55+.28*n);}},
 furnitureGlaze:{esc:.18,f:.58,g(u,v,o){const n=noise(u,v),b=.5+.19*wave(u,v,3,2)+.11*wave(u,v,9,-7);out(o,.91+.06*b+.025*n,.16*b+.05*n,.48+.12*n);}},
 furnitureRubber:{esc:.13,f:1.17,g(u,v,o){const n=noise(u,v),p=.5+.2*wave(u,v,19,19)+.18*wave(u,v,19,-19);out(o,.76+.18*n+.06*p,.38*n+.12*p,.95+.10*n);}},
 furniturePaper:{esc:.20,f:.68,g(u,v,o){const n=noise(u,v),b=.5+.23*wave(u,v,47,17);out(o,.88+.09*n+.025*b,.17*n+.11*b,1.04);}},
 furnitureUpholstery:{esc:.16,f:1.55,g(u,v,o){const a=wave(u,v,22,0),b=wave(u,v,0,24),q=(Math.floor(frac(u)*22)+Math.floor(frac(v)*24))%2,n=.5+.28*(q?a:b)+.12*(q?b:a);out(o,.76+.20*n+.04*noise(u,v),.70*n,1.0);}},
 furnitureStone:{esc:.49,f:1.7,g(u,v,o){const n=noise(u,v),p=.5+.22*wave(u,v,5,7)+.17*wave(u,v,11,-9);out(o,.72+.20*n+.08*p,.37*n+.32*p,1.05);}},
 furnitureCopper:{esc:.25,f:.87,g(u,v,o){const n=.5+.28*wave(u,v,3,47)+.14*wave(u,v,8,71),p=noise(u,v);out(o,.82+.15*n+.03*p,.28*n,.61+.14*n,[1,.99,.96]);}},
 furniturePCB:{esc:.22,f:1.5,g(u,v,o){const {trace,pad,silk,chip}=pcb(u,v),k=.53+.28*trace+.34*pad+.17*silk-.22*chip+.04*noise(u,v);out(o,k,.24*trace+.26*pad+.12*silk+.28*chip,.74+.14*(1-trace)-.15*pad);}},
 furnitureWater:{esc:.43,f:.52,g(u,v,o){const n=.5+.28*wave(u,v,4,5)+.12*wave(u,v,7,-3)+.08*wave(u,v,13,11);out(o,.93+.07*n,.38*n,.40+.11*n);}}
};
