const params=new URLSearchParams(location.search);
const project=params.get('project'), asset=params.get('asset');
const poster=params.get('poster')==='1'||params.get('thumb')==='1';
document.body.classList.toggle('poster',poster);
const stage=document.querySelector('#stage');
const media=matchMedia('(prefers-reduced-motion:reduce)');
const appRoot=stage;
let stop=()=>{};
const loader=(url,verify)=>new Promise((resolve,reject)=>{
  if(verify())return resolve();
  const script=document.createElement('script');let timer;
  function error(){clearTimeout(timer);script.remove();reject(Error('Biblioteca do projeto indisponível.'))}
  script.onload=()=>{clearTimeout(timer);verify()?resolve():error()};
  script.onerror=error;
  timer=setTimeout(error,13000);
  script.src=url;document.head.append(script);
});
const ready=()=>{ document.body.dataset.preview='ready'; };
function sendPoster(canvas){
  const out=document.createElement('canvas');out.width=192;out.height=132;
  const ctx=out.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(canvas,0,0,out.width,out.height);
  const pixels=ctx.getImageData(0,0,out.width,out.height).data;
  let colorDiff=0, brighter=0;
  for(let i=0;i<pixels.length;i+=16){
    const r=pixels[i],g=pixels[i+1],b=pixels[i+2];
    if(Math.abs(r-pixels[0])+Math.abs(g-pixels[1])+Math.abs(b-pixels[2])>18)colorDiff++;
    if(Math.max(r,g,b)>28&&pixels[i+3]>120)brighter++;
  }
  if(colorDiff<18||brighter<40) return false;
  if(parent!==window)parent.postMessage({type:'devilsir-procedural-poster',project,asset,dataUrl:out.toDataURL('image/jpeg',.84)},location.origin);
  return true;
}
function unavailable(error){
  const p=document.createElement('p');p.setAttribute('role','status');
  p.textContent='Prévia indisponível. '+error.message;
  document.body.dataset.preview='error';
  if(poster&&parent!==window)parent.postMessage({type:'devilsir-procedural-poster',project,asset,error:true},location.origin);
  stage.replaceChildren(p);
}
function addStageControls(host,onLight,onGrid) {
  const lightTitle=document.createElement('label');lightTitle.textContent='Iluminação ';
  const out=document.createElement('output');out.textContent='100%';
  const slider=document.createElement('input');
  slider.name='procedural-light';slider.type='range';slider.min='10';slider.max='200';slider.step='5';slider.value='100';
  slider.oninput=()=>{onLight(Number(slider.value)/100);out.textContent=slider.value+'%'};
  lightTitle.append(slider,out);
  const gridTitle=document.createElement('label');
  const grid=document.createElement('input');grid.name='procedural-grid';grid.type='checkbox';grid.checked=true;
  grid.onchange=()=>onGrid(grid.checked);gridTitle.append(grid,' Grade');
  host.append(lightTitle,gridTitle);
}
async function wonder(){
  await loader('https://cdn.jsdelivr.net/npm/babylonjs@9.15.0/babylon.js',()=>!!globalThis.BABYLON);
  const [{AssetCatalog},{assets},{GRAPHICS_QUALITY}]=await Promise.all([
    import('../Wonder%20World/src/ui/AssetCatalog.js'),
    import('../Wonder%20World/src/ui/CatalogModels.js'),
    import('../Wonder%20World/src/systems/Settings.js')
  ]);
  const item=assets.find(obj=>obj.id===asset);
  if(!item)throw Error('Este ID não existe no catálogo atual de Wonder World.');
  stage.replaceChildren();
  const ui=new AssetCatalog(stage,{value:{performancePreset:'lite'}},false,()=>{});
  ui.quality=GRAPHICS_QUALITY.lite;
  ui.reduceMotion=media.matches;
  ui.playing=!(poster||media.matches);
  ui.active=true;
  ui.root.classList.remove('hidden');
  ui.engine=new BABYLON.Engine(ui.canvas,false,{antialias:false,preserveDrawingBuffer:poster,powerPreference:'low-power'});
  stop=()=>{ui.resize.disconnect();ui.close()};
  if(poster) {ui.canvas.width=192;ui.canvas.height=132;}
  else ui.resize.observe(ui.canvas);
  ui.resizePreview();
  ui.select(item);
  if(!ui.rig) {stop();throw Error('O modelo original recusou a prévia.')}
  if(!poster){
    const B=globalThis.BABYLON;
    const center=ui.camera.target, spacing=Math.max(item.height/7,.09), size=spacing*14;
    const y=-item.height*.073, basex=Math.round(center.x/spacing)*spacing, basez=Math.round(center.z/spacing)*spacing;
    const lines=[];
    for(let i=-14;i<=14;i++){
      const d=i*spacing;
      lines.push([new B.Vector3(basex+d,y,basez-size),new B.Vector3(basex+d,y,basez+size)],
        [new B.Vector3(basex-size,y,basez+d),new B.Vector3(basex+size,y,basez+d)]);
    }
    const grid=B.MeshBuilder.CreateLineSystem('catalog-grid',{lines},ui.scene);
    grid.color=new B.Color3(.35,.40,.48);grid.alpha=.58;grid.isPickable=false;
    const lights=ui.scene.lights.filter(l=>l.name.startsWith('catalog-')).map(l=>[l,l.intensity]);
    addStageControls(ui.root.querySelector('.catalog-controls'),
      factor=>lights.forEach(([light,base])=>light.intensity=base*factor),
      visible=>grid.setEnabled(visible));
  }
  if(poster){
    const B=globalThis.BABYLON;
    ui.scene.clearColor=new B.Color4(.22,.27,.34,1);
    const fill=new B.HemisphericLight('poster-fill',new B.Vector3(0,1,-.5),ui.scene);
    fill.intensity=.95;fill.groundColor=new B.Color3(.50,.54,.61);
    const rim=new B.DirectionalLight('poster-rim',new B.Vector3(-.3,-.55,.6),ui.scene);
    rim.intensity=1.18;
    const visiblePose=(item.clips||[]).find(c=>/^(Chama acesa|Acesa|Faróis)$/i.test(c));
    if(visiblePose)ui.motion.value=visiblePose;
    ui.rig.pose?.(visiblePose?0:.32,ui.motion.value);
    // Rendering once starts shader/texture initialization. Do not copy that incomplete buffer.
    ui.render(0);
    const delay=ms=>new Promise(r=>setTimeout(r,ms));
    await Promise.race([ui.scene.whenReadyAsync().catch(()=>{}),delay(4300)]);
    for(let pass=0;pass<3;pass++){
      ui.scene.render();
      if(sendPoster(ui.canvas)){ready();stop();return}
      await delay(150*(pass+1));
    }
    stop();throw Error('Não apareceu geometria visível na miniatura.');
  }
  ui.render(0);
  ready();
  let last=performance.now();
  ui.engine.runRenderLoop(()=>{
    const now=performance.now(),dt=Math.min(.075,(now-last)/1000);last=now;
    if(!document.hidden)ui.render(dt);
  });
}
function quimiClips(kind,rig,motor=false){
  if(rig.boat)return ['idle','marinePedal','turn','sail','cargo',...(QuimiCraftVehicles.types[kind]?.wheels?['tractorWheels']:[])];
  if(kind==='glider')return ['idle',...(motor?['pedal']:[]),'takeoff','soar','land'];
  return ['idle','drive','turn','hop','nitro',...(kind==='drill'?['drill']:kind==='bucket'?['dig']:[])];
}
const label={idle:'Repouso',drive:'Dirigir',turn:'Virar',hop:'Pular',nitro:'Impulso',drill:'Broca',dig:'Caçamba',pedal:'Pedalar',takeoff:'Decolar',soar:'Voar',land:'Pousar',marinePedal:'Navegar',sail:'Vela aberta',cargo:'Abrir compartimento',tractorWheels:'Rodas de trator',walk:'Caminhar',hunt:'Perseguir'};
async function quimi(){
  await loader('../QuimiCraft/assets/three.min.js',()=>!!globalThis.THREE);
  await loader('../QuimiCraft/js/vehicles.js',()=>!!globalThis.QuimiCraftVehicles);
  const THREE=globalThis.THREE;
  if(asset==='pedal_drive'){
    await loader('../QuimiCraft/js/player-models.js',()=>!!globalThis.QuimiCraftModels);
    const native=QuimiCraftModels.create(THREE,{atlas:{texture:null},blocks:{},itemColor:id=>QuimiCraftVehicles.itemData[id]?.[1]||'#cccccc',shadows:()=>false});
    const subject=native.item('pedal_drive','catalog');
    return drawThree(THREE,subject,[],()=>{});
  }
  const motor=asset==='glider_motor';
  const kind=motor?'glider':asset;
  if(!Object.hasOwn(QuimiCraftVehicles.types,kind))throw Error('Veículo não cadastrado.');
  await loader('../QuimiCraft/js/vehicle-models.js',()=>!!globalThis.QuimiCraftVehicleModels);
  const model=QuimiCraftVehicleModels.create(THREE);
  const rig=model.build(kind);
  if(rig.drive)rig.drive.visible=motor;
  const clips=quimiClips(kind,rig,motor);
  return drawThree(THREE,rig.root,clips,(clip,t,dt,reset)=>model.preview(rig,motor,clip,t,dt,reset));
}
async function backrooms(){
  if(asset!=='stalker-fallback')throw Error('Entidade não cadastrada.');
  const [THREE,{StalkerBody},{StalkerAnimation}]=await Promise.all([
    import('three'),import('../BackRooms/engine/entity/body.js'),import('../BackRooms/engine/entity/animation.js')
  ]);
  const body=new THREE.Group();
  const state={body,disposables:[],o:{eyes:true,freezeWhenSeen:false},walkPhase:0};
  const mat=new THREE.MeshStandardMaterial({color:0x303034,roughness:.86});
  const eyeMat=new THREE.MeshStandardMaterial({color:0xffa52f,emissive:0xff7b1d,emissiveIntensity:1.6});
  const eyeGeo=new THREE.SphereGeometry(.021,9,6);
  StalkerBody.prototype._buildProcedural.call(state,mat,()=>new THREE.Mesh(eyeGeo,eyeMat));
  return drawThree(THREE,body,['idle','walk','hunt'],(clip,t,dt)=>{
    state.walkPhase=clip==='idle'?0:t*(clip==='hunt'?10.3:5.5);
    StalkerAnimation.prototype._animateProcedural.call(state,dt,10,clip==='hunt',t);
  });
}
function drawThree(THREE,root,clips,pose){
  const renderer=new THREE.WebGLRenderer({antialias:!poster,preserveDrawingBuffer:poster,powerPreference:'low-power'});
  const scene=new THREE.Scene();scene.background=new THREE.Color(0x23262d);
  const fill=new THREE.HemisphereLight(0xfff3df,0x737b8f,1.15);
  const key=new THREE.DirectionalLight(0xffe4ba,1.65);key.position.set(4,7,5);
  const rim=new THREE.DirectionalLight(0xa5bfff,.72);rim.position.set(-3,2,-6);
  scene.add(root,fill,key,rim);
  const bounds=new THREE.Box3().setFromObject(root);
  const center=bounds.getCenter(new THREE.Vector3()),rad=Math.max(.05,bounds.getBoundingSphere(new THREE.Sphere()).radius);
  const camera=new THREE.PerspectiveCamera(38,1,rad/500,rad*80);
  const canvas=renderer.domElement;canvas.setAttribute('aria-label','Prévia 3D de '+asset);
  const group=document.createElement('div');group.className='proc-controls';
  const select=document.createElement('select');select.name='procedural-animation';select.setAttribute('aria-label','Animação');
  select.append(...clips.map(id=>new Option(label[id]??id,id)));
  let angle=.64,elev=.34,distance=4.1,frame=0,t=0,reset=true,last=performance.now(),playing=!(poster||media.matches),drag=null;
  const button=document.createElement('button');
  button.onclick=()=>{playing=!playing;sync()};
  const sync=()=>button.textContent=playing?'Pausar':'Reproduzir';sync();
  const restart=document.createElement('button');restart.textContent='Reiniciar';
  restart.onclick=select.onchange=()=>{t=0;reset=true};
  const turn=document.createElement('button');turn.textContent='Girar';turn.onclick=()=>{angle+=Math.PI/6};
  group.append(select,button,restart,turn);
  if(!poster){
    const grid=new THREE.GridHelper(rad*6,24,0x707989,0x48515e);
    grid.position.set(center.x,bounds.min.y-rad*.035,center.z);
    scene.add(grid);
    addStageControls(group,(factor)=>{
      fill.intensity=1.15*factor;key.intensity=1.65*factor;rim.intensity=.72*factor;
    },visible=>grid.visible=visible);
    const cleanupRenderer=renderer.dispose.bind(renderer);
    renderer.dispose=()=>{
      grid.geometry.dispose();grid.material.dispose();cleanupRenderer();
    };
  }
  stage.replaceChildren(canvas,group);
  if(!poster)renderer.setPixelRatio(Math.min(1.25,devicePixelRatio));
  function resize(){
    const w=poster?192:canvas.clientWidth,h=poster?132:canvas.clientHeight;
    if(!w||!h)return;
    camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);
  }
  const observer=new ResizeObserver(resize);
  if(!poster)observer.observe(canvas);
  resize();
  canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)};
  canvas.onpointermove=e=>{if(!drag)return;angle-=(e.clientX-drag[0])*.012;elev=Math.max(-1.3,Math.min(1.4,elev+(e.clientY-drag[1])*.009));drag=[e.clientX,e.clientY]};
  canvas.onpointerleave=canvas.onpointerup=canvas.onpointercancel=()=>{drag=null};
  canvas.addEventListener('wheel',e=>{e.preventDefault();distance=Math.max(1.25,Math.min(14,distance*Math.exp(e.deltaY*.001)));},{passive:false});
  function render(dt){
    if(playing||reset){t+=dt;pose(select.value,t,dt,reset);reset=false}
    const d=distance*rad*Math.max(1,1/camera.aspect);
    camera.position.set(center.x+d*Math.sin(angle)*Math.cos(elev),center.y+d*Math.sin(elev),center.z+d*Math.cos(angle)*Math.cos(elev));
    camera.lookAt(center);renderer.render(scene,camera);
  }
  renderer.setClearColor(0x23262d);
  render(0);ready();
  stop=()=>{
    cancelAnimationFrame(frame);observer.disconnect();
    root.traverse(x=>{x.geometry?.dispose();for(const mat of Array.isArray(x.material)?x.material:[x.material])mat?.dispose()});
    renderer.dispose();renderer.forceContextLoss();
  };
  if(poster){const ok=sendPoster(canvas);stop();if(!ok)throw Error('Não apareceu geometria visível na miniatura.');return}
  function update(now){const dt=Math.min(.075,(now-last)/1000);last=now;if(!document.hidden)render(dt);frame=requestAnimationFrame(update)}
  frame=requestAnimationFrame(update);
}
const providers=new Map([['Wonder World',wonder],['QuimiCraft',quimi],['BackRooms',backrooms]]);
addEventListener('pagehide',()=>stop(),{once:true});
try{
  if(!asset||!providers.has(project))throw Error('Projeto ou modelo ainda sem adaptador.');
  await providers.get(project)();
}catch(error){unavailable(error)}
