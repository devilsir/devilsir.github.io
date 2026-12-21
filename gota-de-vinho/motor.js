import {T,S,clamp,uniform} from './cenas/base.js';
const wine=[
 ()=>import('./cenas/taca.js'),()=>import('./cenas/levedura.js'),
 ()=>import('./cenas/fermentacao.js'),()=>import('./cenas/bolha.js')
];
function modules(film){
 if(film==='vinho')return wine;
 const milk=['leite','queijo'].includes(film);
 return [()=>import('./cenas/mesa.js'),
  milk||film==='kombucha'?()=>import('./cenas/cultura.js'):wine[1],
  film==='kombucha'?()=>import('./cenas/oxidacao.js'):wine[2],
  film==='hidromel'?wine[3]:()=>import('./cenas/desfecho.js')];
}
// Faixas nas quais os dois espaços coexistem. Fora delas há só um grupo visível.
const passages=[
 {from:0,to:1,a:11.55,b:15.35},
 {from:1,to:2,a:30.05,b:33.45},
 {from:2,to:3,a:49.95,b:53.85},
 {from:3,to:0,a:62.7,b:65.55}
];
const blend=`
void main(){
  picture();
  if(travel>0.){
    vec2 q=(gl_FragCoord.xy/frameSize-.5)*vec2(frameSize.x/frameSize.y,1.);
    float r=length(q);
    float front;
    if(passage<.5){
      // Uma frente ondulada atravessa a lente no mergulho.
      front=.5-.37*q.y+.07*sin(6.*q.x+travel*5.)+.04*sin(13.*r-travel*9.);
    }else if(passage<1.5){
      // A parede celular sai pelas bordas, revelando o citoplasma.
      front=.19+.6*min(1.,length(q*vec2(.86,1.1)))+.03*sin(16.*q.y+travel*6.);
    }else if(passage<2.5){
      front=.56-.39*q.y+.09*sin(q.x*4.+travel*8.);
    }else{
      front=.47+.46*q.y+.045*sin(8.*q.x-travel*6.);
    }
    // A mesma frente atravessa vidro, superfície e fundo, sem um corte no centro.
    float d=front-mix(-.46,1.46,travel);
    float wet=smoothstep(-.44,.44,d);
    gl_FragColor.a*=wet;
    if(gl_FragColor.a<.001)discard;
    if(filmSurface>.5){
      float glint=exp(-abs(d)*13.);
      gl_FragColor.rgb+=vec3(.45,.242,.087)*glint*(.74+.26*sin(45.*r-travel*24.));
    }
  }
}`;
function prepareLayer(obj,u){
 const materials=new Set(),groups=[];
 obj.traverse(node=>{
   if(node.isGroup)groups.push(node);
   const m=node.material;
   if(!m||materials.has(m))return;
   materials.add(m);
   const background=node.renderOrder===-100;
   if(background)node.onBeforeRender=renderer=>{if(u.travel.value>0){renderer.state.buffers.depth.setMask(true);renderer.clearDepth()}};
   // Mantém as superfícies, reflexos e partículas no mesmo passe e framebuffer.
   m.transparent=true;
   m.onBeforeCompile=program=>{
     Object.assign(program.uniforms,{travel:u.travel,passage:u.passage,frameSize:u.res,
       filmSurface:uniform(background||m.userData.skin?1:0)});
     program.fragmentShader='uniform float travel,passage,filmSurface;uniform vec2 frameSize;\n'+
       program.fragmentShader.replace(/void\s+main\s*\(\s*(?:void)?\s*\)/,'void picture()')+blend;
   };
 });
 return order=>{for(const group of groups)group.renderOrder=order};
}
export function engine(canvas,context,film='vinho'){
 let builders=modules(film),generation=0;
 const renderer=new T.WebGLRenderer({canvas,context,alpha:false,antialias:true,powerPreference:'high-performance'});
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(34,1,.009,78),relative=cam.clone();
 const common={aspect:uniform(1),res:uniform(new T.Vector2()),low:uniform(0)};
 const layers=[],loading=[];
 function dispose(group){
   const done=new Set();
   group.traverse(o=>{
     for(const resource of [o.geometry,o.material,...Object.values(o.material?.uniforms||{}).map(x=>x.value).filter(x=>x?.isTexture)]){
       if(resource&&!done.has(resource)){resource.dispose();done.add(resource)}
     }
     if(o.isInstancedMesh)o.dispose();
   });
 }
 function change(next){
   generation++;film=next;builders=modules(next);
   for(const layer of layers)if(layer){scene.remove(layer.space);dispose(layer.space)}
   layers.length=loading.length=0;
 }
 function load(id){
   const ticket=generation,product=film;
   if(!loading[id])loading[id]=builders[id]().then(async module=>{
     if(ticket!==generation)return;
     const obj=new T.Group(),space=new T.Group();
     space.matrixAutoUpdate=false;space.visible=false;space.add(obj);
     const u={...common,product:uniform(['vinho','hidromel','cachaca','leite','kombucha','queijo','pao'].indexOf(product)),t:uniform(0),travel:uniform(0),passage:uniform(0),eyeD:uniform(1)};
     const update=await module.create(obj,u,product),order=prepareLayer(space,u);
     if(ticket===generation)await renderer.compileAsync(obj,cam,scene);
     if(ticket!==generation){dispose(space);return}
     scene.add(space);layers[id]={space,u,update,order};
   });
   return loading[id];
 }
 function resize(low){
   const w=innerWidth,h=innerHeight;
   const ratio=Math.min(low?1:1.65,devicePixelRatio,Math.sqrt((low?575000:2450000)/(w*h)));
   renderer.setSize(Math.floor(w*ratio),Math.floor(h*ratio),false);
   renderer.getDrawingBufferSize(common.res.value);
   common.aspect.value=cam.aspect=relative.aspect=w/h;common.low.value=+low;
 }
 function place(id,t,orbit,camera,fade,pass){
   const {space,u,update,order}=layers[id];
   space.visible=true;space.matrix.identity();space.matrixWorldNeedsUpdate=true;
   order(fade>0?1:0);
   u.travel.value=fade;u.passage.value=pass;
   const local=id===0&&t>50?12.48*(1-S(62.7,72,t)):t;
   // Em Explorar o tempo narrativo não anda. A luz e o líquido continuam vivos.
   const air=orbit.ambient||0;
   // O recuo da câmera reaproveita o caminho da entrada. O movimento no mundo
   // continua para a frente e encontra a fase inicial na última imagem.
   const visualTime=id===0&&t>50?t-72:local;
   u.t.value=visualTime+orbit.inspect*.81*Math.sin(.61*air);
   const {target,dist,pitch,yaw,shift=0,lift=0,tableY,after,points}=update(local,cam.aspect,common.low.value,orbit,t);
   // Ao inspecionar um mergulho, mantém a câmera fora da geometria.
   const framing=orbit.inspect;
   const sceneStart=id===0 ? 1-S(0,6,local):0;
   const framingDist=[film==='vinho'?5.5:5.9,film==='queijo'?7.7:6.3,0,film==='cachaca'?8.8:4.4][id];
   const smallPortrait=(1-S(570,735,innerHeight))*(1-S(.89,1.01,cam.aspect))*sceneStart*(1-framing);
   const radius=(dist+framing*Math.max(0,framingDist-dist))*orbit.z*(1+.22*smallPortrait);
   target.y-=.168*smallPortrait;
   const theta=yaw+orbit.x;
   if(sceneStart>0&&film!=='vinho')target.y+=framing*sceneStart*1.18*(1-S(.92,1.14,cam.aspect));
   const floor=id===0?Math.asin(clamp(((tableY==null?-1.31:tableY+.85)-target.y)/radius,-.96,0)):-1.31;
   const phi=clamp(pitch+orbit.y,floor,1.42);
   camera.position.setFromSphericalCoords(radius,Math.PI/2-phi,theta).add(target);
   camera.lookAt(target);camera.clearViewOffset();
   if(shift||lift)camera.setViewOffset(innerWidth,innerHeight,-shift*(1-framing)*innerWidth,lift*(1-framing)*innerHeight,innerWidth,innerHeight);
   camera.updateMatrixWorld();after?.(camera);u.eyeD.value=camera.position.length();
   if(camera===relative){
     // Alinha os dois referenciais em coordenadas da câmera, sem congelar o plano de saída.
     space.matrix.multiplyMatrices(cam.matrixWorld,relative.matrixWorldInverse);
     space.matrixWorldNeedsUpdate=true;
   }
   return points;
 }
 function render(t,orbit){
   if(t===72)t=0;
   const id=t<13.45||t>=64.125?0:t<31.75?1:t<51.9?2:3;
   const pass=passages.findIndex(x=>t>x.a&&t<x.b);
   const x=passages[pass];
   const progress=x ? .63*(t-x.a)/(x.b-x.a)+.37*S(x.a,x.b,t):0;
   const fade=x?progress+orbit.inspect*((id===x.to?1:0)-progress):0;
   const need=x&&fade>0&&fade<1?[x.from,x.to]:[id];
   if(need.some(i=>!layers[i]))return Promise.all(need.map(load));
   for(const next of passages)if(t>next.a-5.5&&t<next.a)load(next.to).catch(()=>{});
   for(const layer of layers)if(layer)layer.space.visible=false;
   const points=place(id,t,orbit,cam,x&&id===x.from?fade:0,pass);
   if(need.length===2){
     const other=id===x.from?x.to:x.from;
     place(other,t,orbit,relative,other===x.from?fade:0,pass);
   }
   renderer.render(scene,cam);
   return points.map(([title,p])=>{const q=p.clone().project(cam);return {title,x:.5+q.x*.5,y:.5-q.y*.5,z:q.z}});
 }
 return {render,resize,change,prepare:()=>load(0)};
}
