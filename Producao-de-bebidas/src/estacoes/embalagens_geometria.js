import * as THREE from '../../vendor/three.module.js';
import {GARRAFAS_VINHO,TACAS_VINHO} from '../sim/vinho_perfis.js';
const samples={
 bordalesa:[[.87,0],[.98,.012],[1,.04],[1,.57],[.99,.61],[.95,.655],[.69,.704],[.30,.763]],
 borgonha:[[.87,0],[.98,.014],[1,.04],[1,.49],[.96,.562],[.86,.631],[.70,.682],[.51,.735],[.31,.78]],
 renana:[[.89,0],[.97,.012],[1,.04],[.98,.397],[.93,.474],[.80,.588],[.62,.687],[.39,.795]],
 espumante:[[.79,0],[.92,.014],[1,.04],[1,.465],[.98,.51],[.90,.586],[.74,.658],[.54,.72],[.29,.79]],
 flet:[[.70,0],[.86,.015],[.96,.087],[1,.28],[.99,.49],[.92,.61],[.69,.70],[.43,.785]],
 licor:[[.82,0],[.98,.014],[1,.06],[1,.535],[.98,.601],[.88,.666],[.44,.73]],
 imperial:[[.88,0],[.98,.013],[1,.04],[1,.51],[.94,.60],[.73,.672],[.49,.737],[.31,.785]],
 longneck:[[.90,0],[.99,.017],[1,.05],[1,.49],[.98,.54],[.88,.585],[.57,.652],[.29,.735]],
 stubby:[[.88,0],[.97,.019],[1,.073],[1,.57],[.97,.64],[.83,.708],[.61,.765],[.32,.823]],
 pet:[[.81,0],[.95,.01],[.96,.031],[.93,.055],[1,.075],[1,.13],[.97,.143],[1,.153],[.98,.192],[.95,.215],[.98,.226],[.96,.274],[.91,.322],[.84,.421],[.87,.473],[.92,.50],[.98,.557],[1,.612],[.93,.661],[.78,.727],[.47,.808],[.31,.873]],
 retro:[[.87,0],[.97,.014],[1,.075],[.99,.25],[.89,.34],[.86,.428],[.91,.502],[1,.571],[.95,.642],[.74,.716],[.46,.785],[.30,.84]],
 reta:[[.87,0],[.99,.014],[1,.047],[1,.647],[.98,.69],[.92,.714],[.60,.739],[.31,.774]],
 esguia:[[.87,0],[.98,.013],[1,.039],[.99,.457],[.93,.543],[.78,.625],[.57,.719],[.31,.795]],
 quadrada:[[.87,0],[.96,.018],[1,.055],[1,.639],[.98,.665],[.87,.712],[.53,.746],[.34,.758]],
 botanica:[[.87,0],[.97,.022],[1,.05],[1,.562],[.97,.62],[.92,.681],[.68,.747],[.38,.801]],
};
function forma(id){
 const g=GARRAFAS_VINHO[id] ?? GARRAFAS_VINHO.bordalesa;
 const nome=g.forma ?? (samples[id]?id:'bordalesa');
 const h=.555*(g.altura ?? 1), r=.083*g.largura, mouth=g.bocal ?? .028;
 const rows=samples[nome].map(([x,y])=>[x*r,y*h]);
 const bulge=nome==='pet'?1.16:1.095;
 // Boca de vidro inclui borda de reforço. PET conserva a garganta e dois anéis de rosca.
 rows.push([mouth*.96,h*.893],[mouth*.92,h*.927],[mouth*.94,h*.948],
   [mouth*bulge,h*.952],[mouth*bulge,h*.969],[mouth*.99,h*.976],[mouth*1.105,h*.994],[mouth*1.075,h]);
 const thick=g.material==='pet'?.0013:.0031;
 const baseThickness=nome==='quadrada'?.021:nome==='espumante'?.015:nome==='pet'?.007:.010;
 const rowsInner=rows.filter(([,y])=>y>baseThickness*1.25);
 rowsInner.unshift([raioNosPontos(rows,baseThickness*1.25),baseThickness*1.25]);
 return {g,nome,rows,inner:rowsInner.map(([r,y])=>[Math.max(.004,r-thick),y]),h,r,thick,baseThickness,mouth,
   depth:g.lateral ?? (nome==='quadrada'?.92:nome==='botanica'?.69:1)};
}
function raioNosPontos(rows,y){
 for(let i=1;i<rows.length;i++)if(y<=rows[i][1]){
   const [r0,y0]=rows[i-1],[r1,y1]=rows[i];
   return THREE.MathUtils.lerp(r0,r1,THREE.MathUtils.clamp((y-y0)/(y1-y0),0,1));
 }
 return rows.at(-1)[0];
}
function fator(f,ang,y){
 const p=f.nome==='quadrada'?6.0:f.nome==='botanica'?3.4:2;
 const deforma=1-THREE.MathUtils.smoothstep(y/f.h,.62,.82);
 return 1+deforma*(Math.pow(Math.pow(Math.abs(Math.sin(ang)),p)+Math.pow(Math.abs(Math.cos(ang)),p),-1/p)-1);
}
function deformar(geom,f){
 const pos=geom.getAttribute('position');
 for(let i=0;i<pos.count;i++){
   const y=pos.getY(i), x=pos.getX(i), z=pos.getZ(i);
   const ang=Math.atan2(x,z), q=fator(f,ang,y);
   const d=THREE.MathUtils.lerp(f.depth,1,THREE.MathUtils.smoothstep(y/f.h,.67,.88));
   pos.setXYZ(i,x*q,y,z*q*d);
 }
 pos.needsUpdate=true;
 geom.computeVertexNormals();
 return geom;
}
const torno=(pontos,seg=36)=>new THREE.LatheGeometry(pontos.map(([r,y])=>new THREE.Vector2(r,y)),seg);
export function alturaBoca(id){return forma(id).h;}
export function raioBoca(id){return forma(id).mouth;}
export function garrafaOca(id,seg=36){
 const f=forma(id);
 const sobe=f.nome==='espumante'?.011:f.nome==='quadrada'?.006:.004;
 // Caminho vai da concavidade inferior à parede externa, cruza a boca, volta pela parede interna e sela o fundo.
 const base=[[0,sobe],[f.r*.45,sobe],[f.r*.68,.002],[f.r*.76,0]];
 return deformar(torno([...base,...f.rows,...f.inner.toReversed(),[0,f.baseThickness]],seg),f);
}
export function liquidoGarrafa(id,seg=32){
 const f=forma(id), yMax=(f.nome==='longneck'?.73:.72)*f.h;
 const pts=f.inner.filter(([,y])=>y<yMax).map(([r,y])=>[r-.0008,y]);
 const rTop=raioNosPontos(f.inner,yMax)-.0008;
 const yBase=f.inner[0][1];
 return deformar(torno([[0,yBase],...pts,[rTop,yMax-.004],[rTop-.001,yMax],[0,yMax]],seg),f);
}
export function rotuloGarrafa(id,seg=36){
 const f=forma(id), wrap=f.nome==='pet'?2.75:(f.nome==='quadrada'||f.nome==='botanica'?1.46:2.16);
 const lo=-wrap/2,hi=wrap/2;
 const [fr0,fr1]=f.nome==='pet'?[.239,.463]:f.nome==='longneck'?[.225,.49]:[.185,.493];
 const y0=fr0*f.h,y1=fr1*f.h, passo=2*Math.PI/seg;
 // Match the bottle surface's actual tessellation, including PET pleats. A paper
 // thickness offset is preferable to a floating panel, even on faceted bottles.
 const angs=[lo,...Array.from({length:seg},(_,i)=>(i-Math.floor(seg/2))*passo).filter(a=>a>lo&&a<hi),hi];
 const ys=[y0,...f.rows.map(([,y])=>y).filter(y=>y>y0&&y<y1),y1];
 function quina(a,r,y){
   const q=fator(f,a,y);
   return new THREE.Vector2(Math.sin(a)*r*q,Math.cos(a)*r*q*f.depth);
 }
 const strip=angs.map(a=>{
   const esq=Math.floor((a+1e-9)/passo)*passo;
   return quina(esq,1,y0).lerp(quina(esq+passo,1,y0),(a-esq)/passo);
 });
 const uvX=[0];
 for(let i=1;i<strip.length;i++)uvX.push(uvX.at(-1)+strip[i].distanceTo(strip[i-1]));
 const pts=[],uv=[],idx=[], nx=angs.length-1,ny=ys.length-1;
 for(let iy=0;iy<=ny;iy++){
   const y=ys[iy],v=(y-y0)/(y1-y0);
   for(let ix=0;ix<=nx;ix++){
     const a=angs[ix],step=Math.floor((a+1e-9)/passo)*passo,r=raioNosPontos(f.rows,y);
     const xy=quina(step,r,y).lerp(quina(step+passo,r,y),(a-step)/passo);
     pts.push(xy.x+Math.sin(a)*.00047,y,xy.y+Math.cos(a)*.00047);
     uv.push(uvX[ix]/uvX.at(-1),v);
     const i=iy*(nx+1)+ix;
     if(ix<nx&&iy<ny) idx.push(i,i+1,i+nx+1,i+1,i+nx+2,i+nx+1);
   }
 }
 const g=new THREE.BufferGeometry();
 g.setAttribute('position', new THREE.Float32BufferAttribute(pts,3));
 g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 g.setIndex(idx);g.computeVertexNormals();return g;
}
const vasos={
 tulipa_cerveja:{p:[[0,0],[.052,0],[.057,.010],[.009,.021],[.008,.058],[.031,.069],[.075,.106],[.089,.165],[.077,.239],[.081,.265]],a:.071,liquido:.213},
 pint:{p:[[0,0],[.052,0],[.060,.010],[.062,.040],[.082,.204],[.087,.222],[.088,.244],[.085,.268],[.092,.305]],a:.017,liquido:.243},
 alto:{p:[[0,0],[.056,0],[.066,.009],[.07,.032],[.072,.303]],a:.025,liquido:.236},
 dose:{p:[[0,0],[.035,0],[.041,.009],[.042,.031],[.051,.135]],a:.026,liquido:.092},
 tumbler:{p:[[0,0],[.069,0],[.078,.01],[.081,.035],[.088,.16],[.085,.185]],a:.034,liquido:.131},
 sem_haste:{p:[[0,0],[.048,0],[.061,.008],[.073,.025],[.086,.058],[.091,.097],[.088,.135],[.081,.166],[.077,.179]],a:.014,liquido:.092},
 copa:{p:[[0,0],[.069,0],[.075,.007],[.012,.024],[.008,.151],[.036,.166],[.087,.19],[.109,.248],[.106,.298],[.092,.345]],a:.162,liquido:.25},
 calice:{p:[[0,0],[.048,0],[.052,.009],[.009,.018],[.008,.075],[.030,.087],[.061,.118],[.068,.162],[.063,.218]],a:.084,liquido:.169},
};
export function formasCopo(id){
 const t=TACAS_VINHO[id] ?? TACAS_VINHO.bordalesa;
 let v=vasos[t.tipo];
 if(!v){
   const r=.111*t.bojo, s=t.haste ?? 1, a=t.altura ?? 1, y0=.147*s;
   v={p:[[0,0],[.069,0],[.075,.008],[.013,.021],[.007,.037],[.007,y0],[.030,y0+.008*a],
      [r*.84,y0+.046*a],[r,y0+.100*a],[r*.965,y0+.143*a],[r*t.boca,y0+.23*a]],a:y0+.011*a,liquido:y0+.071*a};
 }
 const inner = v.p.filter(([,y])=>y>v.a).map(([r,y])=>[r-.0033,y]);
 const rBase=Math.min(.025,raioNosPontos(v.p,v.a)*.76);
 inner.unshift([rBase,v.a]);
 const open=inner.at(-1);
 const fluidInner=inner.filter(([,y])=>y<v.liquido).map(([r,y])=>[Math.max(.005,r-.001),y+.001]);
 const fluidRadius=raioNosPontos(inner,v.liquido)-.0012;
 return {
   vidro:torno([...v.p,...inner.toReversed(),[0,v.a]],48),
   liquido:torno([[0,v.a+.001],...fluidInner,[fluidRadius,v.liquido],[fluidRadius-.001,v.liquido+.001],[0,v.liquido+.001]],40),
   borda:{r:open[0]+.0016,y:open[1]},
 };
}
