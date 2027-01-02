const wrap=x=>x-Math.floor(x);

const soft=(x)=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
const grain=(u,v)=>.5+.22*Math.sin(2*Math.PI*(37*u+23*v))+.18*Math.sin(2*Math.PI*(61*u-43*v))+.08*Math.cos(2*Math.PI*(89*u+71*v));
const write=(o,k,r,h)=>{o[0]=o[1]=o[2]=k;o[3]=r;o[4]=h;o[5]=0;};
const edge=t=>Math.min(wrap(t),1-wrap(t));
export const URBAN_SURFACES={
 masonry:{esc:1.5,f:2.1,g(u,v,o){const row=Math.floor(wrap(v)*8),j=Math.min(edge(u*4+(row%2)*.5)*.25,edge(v*8)*.125),bevel=soft((j-.003)/.009),n=grain(u,v);write(o,.53+.37*bevel+.08*n,.97,.72*bevel+.12*n);}},
 ceramic:{esc:1.2,f:1.25,g(u,v,o){const j=Math.min(edge(u*4),edge(v*4)),b=soft((j-.015)/.065),n=grain(u,v);write(o,.65+.29*b+.035*n,.46+(1-b)*.4,.65*b+.04*n);}},
 roofpanel:{esc:1.4,f:2.6,g(u,v,o){const x=edge(u*5),ridge=1-soft(x/.15),end=soft(edge(v*2)/.035),n=grain(u,v);write(o,.75+.12*ridge+.08*end+.025*n,.67,.65*ridge+.1*end+.04*n);}},
 glassframe:{esc:1.1,f:1.2,g(u,v,o){const j=Math.min(edge(u*3),edge(v*2)),b=soft(j/.05);write(o,.70+.25*b,.45,.35*b);}},
 rubberTread:{esc:.4,f:1.8,g(u,v,o){const zig=Math.sin(2*Math.PI*u*4)*.14,t=edge(v*8+zig),q=soft(t/.095),n=grain(u,v);write(o,.58+.32*q+.04*n,.98,.62*q+.07*n);}},
 carton:{esc:.27,f:.7,g(u,v,o){const j=edge(u*6),n=grain(u,v),q=soft(j/.07);write(o,.86+.1*q+.035*n,.88,.20*q+.08*n);}},
 brushedTrim:{esc:.38,f:1.7,g(u,v,o){const n=.5+.3*Math.sin(2*Math.PI*73*v)+.2*Math.sin(2*Math.PI*(v*37+u*2));write(o,.80+.17*n,.55+.13*n,.42*n);}}
};
export const urbanSurfaceSample=(name,u,v)=>{const x=[0,0,0,1,0,0];URBAN_SURFACES[name].g(wrap(u),wrap(v),x);return x;};
