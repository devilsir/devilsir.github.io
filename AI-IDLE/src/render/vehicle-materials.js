const fract=x=>x-Math.floor(x),wave=(u,v,a,b)=>Math.sin(2*Math.PI*(a*u+b*v)),edge=x=>Math.min(fract(x),1-fract(x));
const clamp=x=>Math.max(0,Math.min(1,x)),soft=x=>{x=clamp(x);return x*x*(3-2*x);},g=(u,v)=>.5+.24*wave(u,v,43,29)+.14*wave(u,v,71,-37)+.08*wave(u,v,89,67);
const out=(o,k,h,r)=>{o[0]=o[1]=o[2]=clamp(k);o[3]=r;o[4]=h;o[5]=0;};
export const VEHICLE_SURFACES={
 vehiclePaint:{esc:.32,f:.6,g(u,v,o){const n=g(u,v);out(o,.91+.085*n,.17*n,.52+.14*n);}},
 vehicleCargo:{esc:.67,f:2.25,g(u,v,o){const s=soft(edge(u*6)/.12),r=soft(edge(v*2)/.025),n=g(u,v);out(o,.74+.13*s+.07*r+.055*n,.57*s+.2*r+.08*n,.78+.16*n);}},
 vehicleComposite:{esc:.24,f:1.10,g(u,v,o){const n=g(u,v),q=.5+.24*wave(u,v,18,18)+.13*wave(u,v,21,-21);out(o,.82+.11*n+.06*q,.42*n+.18*q,.68+.16*n);}},
 shopAwning:{esc:.63,f:1.07,g(u,v,o){const n=g(u,v),s=soft(edge(u*7)/.05);out(o,.78+.15*s+.07*n,.40*s+.20*n,.98);}},
 shopCeramic:{esc:.6,f:1.7,g(u,v,o){const s=soft(Math.min(edge(u*3),edge(v*3))/.05),n=g(u,v);out(o,.68+.27*s+.045*n,.72*s+.12*n,.55+.27*(1-s));}},
 shopRoof:{esc:1.3,f:2.2,g(u,v,o){const a=soft(edge(u*7)/.18),b=soft(edge(v*3)/.055),n=g(u,v);out(o,.70+.19*a+.07*b+.035*n,.66*a+.19*b+.06*n,.85);}}
};
