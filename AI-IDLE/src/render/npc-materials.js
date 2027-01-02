const fract=x=>x-Math.floor(x),clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=(x)=>{x=clamp(x);return x*x*(3-2*x);};
const wave=(u,v,a,b)=>Math.sin(2*Math.PI*(u*a+v*b));
const grain=(u,v)=>.5+.23*wave(u,v,31,17)+.16*wave(u,v,19,-37)+.09*wave(u,v,47,43);
const edge=x=>Math.min(fract(x),1-fract(x));
const out=(o,r,g,b,rough,h)=>{o[0]=clamp(r);o[1]=clamp(g);o[2]=clamp(b);o[3]=rough;o[4]=h;o[5]=0;};
const fabric=(u,v,n,m)=>{const a=wave(u,v,n,0),b=wave(u,v,0,m),q=(Math.floor(fract(u)*n)+Math.floor(fract(v)*m))%2;return .5+.23*(q?a:b)+.13*(q?b:a);};
export const NPC_SURFACES={
 npcSkin:{esc:.075,f:.92,g(u,v,o){const n=grain(u,v),b=.5+.21*wave(u,v,3,4)+.12*wave(u,v,7,-2),p=.5+.27*wave(u+.013*wave(u,v,3,7),v,37,31)+.15*wave(u,v,47,-29),fine=Math.pow(clamp(p),3),k=.954+.034*b+.010*n;out(o,k,k*(.985+.012*b),k*(.970+.020*b),.67+.17*b+.05*fine,.035*b+.052*n-.055*fine);}},
 npcNail:{esc:.025,f:1.3,g(u,v,o){const n=.5+.25*wave(u,v,12,1)+.17*wave(u,v,19,0),k=.96+.035*n;out(o,k,k*.994,k*.985,.46+.10*n,.34*n);}},
 npcLips:{esc:.035,f:1.25,g(u,v,o){const flow=u+.022*wave(u,v,1,3),n=.5+.27*wave(flow,v,15,2)+.14*wave(flow,v,28,-1),k=.90+.09*n;out(o,k,k*.975,k*.965,.57+.17*n,.19*n);}},
 npcHair:{esc:.125,f:1.55,g(u,v,o){const flow=u+.028*wave(u,v,0,3)+.010*wave(u,v,3,5)+.004*wave(u,v,5,-9),bundle=.5+.28*wave(flow,v,7,1)+.13*wave(flow,v,13,-2),ridges=.5+.24*wave(flow,v,28,0)+.13*wave(flow,v,51,1)+.06*wave(flow,v,79,-2),shine=Math.pow(clamp(.5+.42*wave(flow,v,7,1)),2),k=.68+.20*ridges+.105*bundle+.06*shine;out(o,k,k*.988,k*.978,.82-.14*ridges-.17*shine,.34*ridges+.24*bundle);}},

 npcFacialHair:{esc:.027,f:.66,g(u,v,o){const flow=u+.009*wave(u,v,1,3)+.005*wave(u,v,4,7),strand=.5+.26*wave(flow,v,28,5)+.11*wave(flow,v,43,-7),n=grain(u,v),k=.80+.14*strand+.04*n;out(o,k,k*.992,k*.981,.71+.12*n-.08*strand,.13*strand+.045*n);}},

 npcCotton:{esc:.085,f:1.4,g(u,v,o){const n=fabric(u,v,22,22),b=grain(u,v),k=.82+.12*n+.06*b;out(o,k,k,k,.88+.18*n,.56*n+.12*b);}},
 npcDenim:{esc:.11,f:1.5,g(u,v,o){const n=.5+.29*wave(u,v,18,-12)+.14*wave(u,v,34,4),b=grain(u,v),k=.78+.15*n+.07*b;out(o,k,k*.99,k,.90+.12*n,.62*n+.11*b);}},
 npcKnit:{esc:.10,f:1.65,g(u,v,o){const s=fract(v*12),u2=u+.013*wave(u,v,0,12),a=wave(u2,v,18,0),n=.5+.26*a+.18*Math.cos(s*2*Math.PI),k=.80+.15*n+.05*grain(u,v);out(o,k,k,k,1.0,.63*n);}},
 npcTwill:{esc:.09,f:1.05,g(u,v,o){const n=.5+.24*wave(u,v,18,-20)+.13*wave(u,v,38,4),b=grain(u,v),k=.88+.075*n+.045*b;out(o,k,k,k,.84+.16*n,.43*n+.10*b);}},
 npcLeather:{esc:.08,f:.9,g(u,v,o){const n=grain(u,v),b=.5+.18*wave(u,v,4,3),k=.86+.10*n+.04*b;out(o,k,k*.985,k*.98,.66+.15*n,.22*n+.08*b);}},
 npcSole:{esc:.12,f:1.5,g(u,v,o){const z=edge(v*8+.15*wave(u,v,4,0)),n=smooth(z/.10),k=.75+.21*n+.04*grain(u,v);out(o,k,k,k,.98,.60*n);}},
 npcNylon:{esc:.07,f:1.05,g(u,v,o){const n=fabric(u,v,24,16),b=grain(u,v),k=.83+.12*n+.05*b;out(o,k,k,k,.80+.12*n,.43*n+.10*b);}},
 npcPlastic:{esc:.10,f:.6,g(u,v,o){const n=grain(u,v),k=.94+.06*n;out(o,k,k,k,.63+.12*n,.12*n);}}
};
export const npcSurfaceSample=(name,u,v)=>{const result=[0,0,0,1,0,0];NPC_SURFACES[name].g(fract(u),fract(v),result);return result;};
