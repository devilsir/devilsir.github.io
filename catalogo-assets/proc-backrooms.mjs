import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { loadCatalogRig } from './proc-backrooms-native.mjs';

const params=new URLSearchParams(location.search);
const project='BackRooms',asset=params.get('asset'),poster=params.get('poster')==='1';
const stage=document.getElementById('stage'),controlsBar=document.getElementById('controls'),info=document.getElementById('info');
const node=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text||''});
const send=(result)=>{if(poster&&parent!==window)parent.postMessage({type:'devilsir-procedural-poster',project,asset,...result},location.origin)};
const localLabels={idle:'Em pé / repouso',walk:'Caminhar',walk2:'Caminhar 2',run:'Correr',crouch:'Agachar',crouchWalk:'Andar agachado',sneak:'Esgueirar',sneak_pose:'Esgueirar',sad:'Triste',agree:'Concordar',no:'Negar',kill:'Golpe',crawl:'Rastejar',crawlIdle:'Parado no chão',dance:'Dança',squawk:'Gritar e bater asas',flight:'Voar',glide:'Planar',eat:'Comer',grab:'Alcançar com as garras',talk:'Falar',attack:'Ataque',mindControl:'Controle mental',swoop:'Mergulho de ataque',groundIdle:'Repouso no chão',sit:'Sentar',talk2:'Falar 2',look:'Olhar ao redor',laugh:'Rir',cheer:'Comemorar',clap:'Aplaudir',wave:'Acenar',sitThink:'Pensar sentado',sitShrug:'Dar de ombros sentado',sitRelax:'Relaxar sentado',sitTalk:'Falar sentado',sitTalk2:'Falar sentado 2',sitLaugh:'Rir sentado',sitCheer:'Comemorar sentado',sitClap:'Aplaudir sentado',sitWave:'Acenar sentado',sitLook:'Olhar sentado'};
if(poster)document.body.classList.add('poster');
try{
  const list=await (await fetch('./proc-backrooms.json',{cache:'no-cache'})).json();
  const entry=list.find(x=>x.id===asset);
  if(!entry)throw Error('Modelo não encontrado no catálogo do BackRooms.');
  const {rig,box,bounds,notes}=await loadCatalogRig(asset,{poster});
  if(box.isEmpty())throw Error('O modelo não trouxe geometria visível.');
  const scene=new THREE.Scene();scene.background=new THREE.Color(0x323a45);
  const hemi=new THREE.HemisphereLight(0xfff1da,0x8a9eba,2);
  const key=new THREE.DirectionalLight(0xfff3eb,2.35);key.position.set(5,6,7);
  const rim=new THREE.DirectionalLight(0xc9dfff,1.0);rim.position.set(-3,6,-6);
  scene.add(hemi,key,rim,rig.root);
  const radius=Math.max(.01,box.getBoundingSphere(new THREE.Sphere()).radius);
  const center=box.getCenter(new THREE.Vector3());
  let viewRadius=radius;
  const grid=new THREE.GridHelper(radius*7,22,0x7b91a9,0x4d5c6c);
  grid.position.set(center.x,box.min.y-radius*.013,center.z);grid.visible=!poster;scene.add(grid);
  const renderer=new THREE.WebGLRenderer({alpha:false,antialias:true,preserveDrawingBuffer:poster,powerPreference:'low-power'});
  renderer.setPixelRatio(poster?1:Math.min(devicePixelRatio||1,1.4));
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.13;
  const camera=new THREE.PerspectiveCamera(39,1,radius/1200,radius*100);
  const canvas=renderer.domElement;stage.prepend(canvas);
  const orbit=new OrbitControls(camera,canvas);orbit.enableDamping=true;
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const opts=Object.keys(rig.actions);
  const pick=(opts.includes('idle')?'idle':opts[0])||'';
  let selected=pick,playing=!poster&&!media.matches,frame=0,stop=false,last=performance.now(),setView=true,dirty=true;
  orbit.addEventListener("change",()=>{dirty=true});
  const button=node('button','Pausar'),selector=node('select'),seek=node('input');
  selector.name='backrooms-animation';selector.setAttribute('aria-label','Animação');
  seek.name='backrooms-animation-time';seek.type='range';seek.min='0';seek.step='.015';seek.setAttribute('aria-label','Posição na animação');
  function fit(force=false){
    const w=poster?256:Math.max(stage.clientWidth,1),h=poster?160:Math.max(stage.clientHeight,1);
    renderer.setSize(w,h,false);dirty=true;
    camera.aspect=w/h;
    camera.updateProjectionMatrix();
    if(setView||force){
      const d=viewRadius*(asset==='jerry'?3:2.75)*Math.max(1,1/(1.15*camera.aspect));
      orbit.target.copy(center);camera.position.copy(center).add(new THREE.Vector3(.48,.30,1).normalize().multiplyScalar(d));
      orbit.minDistance=viewRadius*.30;orbit.maxDistance=viewRadius*35;orbit.update();setView=false;
    }
  }
  function choose(name){
    const changed=name!==selected;dirty=true;
    rig.mixer.stopAllAction();rig.current=null;selected=name;
    if(name){rig.play(name,{fade:0});rig.update(0);}
    if(!poster&&changed&&asset==='jerry'){
      const a=rig.current,t=a?.time||0,animBounds=new THREE.Box3();
      if(a){
        for(let i=0;i<=7;i++){a.time=a.getClip().duration*.999*i/7;rig.update(0);animBounds.union(bounds())}
        a.time=t;rig.update(0);
      } else animBounds.copy(box);
      if(!animBounds.isEmpty()){
        animBounds.getCenter(center);viewRadius=Math.max(.01,animBounds.getBoundingSphere(new THREE.Sphere()).radius);
        camera.far=Math.max(radius,viewRadius)*100;setView=true;fit();
      }
    }
    if(rig.current){seek.max=String(rig.current.getClip().duration);seek.value=String(rig.current.time);}
    else{seek.max='0';seek.value='0'}
    button.disabled=seek.disabled=!rig.current;
    button.textContent=playing&&rig.current?'Pausar':'Reproduzir';
  }
  choose(pick);
  if(opts.length){
    selector.append(new Option('Pose parada',''),...opts.map(name=>new Option(localLabels[name]||name,name)));
    selector.value=selected;selector.onchange=()=>{playing=!!selector.value;choose(selector.value)};
    seek.oninput=()=>{if(!rig.current)return;playing=false;rig.current.time=Number(seek.value);rig.update(0);dirty=true;button.textContent='Reproduzir'};
    button.onclick=()=>{playing=!playing;button.textContent=playing?'Pausar':'Reproduzir'};
    controlsBar.append(selector,button,seek);
  }
  const reset=node('button','Centralizar');reset.onclick=()=>fit(true);controlsBar.append(reset);
  const gl=node('label','Grade '),gs=node('input');gs.name='backrooms-grid';gs.type='checkbox';gs.checked=true;gs.onchange=()=>{grid.visible=gs.checked;dirty=true};gl.append(gs);
  const lighting=node('label','Luz '),strength=node('input');strength.name='backrooms-light';strength.type='range';strength.min='.05';strength.max='2.3';strength.step='.05';strength.value='1';strength.setAttribute('aria-label','Intensidade da luz');
  strength.oninput=()=>{const s=Number(strength.value);hemi.intensity=2*s;key.intensity=2.35*s;rim.intensity=s;dirty=true};
  lighting.append(strength);
  const credits=node('a','Créditos dos modelos');credits.href='../BackRooms/models/CREDITS.md';credits.target='_blank';credits.rel='noopener';
  controlsBar.append(gl,lighting,credits);
  if(notes.length){const warning=node('span',notes.join(' '));warning.className='warn';controlsBar.append(warning)}
  controlsBar.hidden=poster;
  info.hidden=true;fit();
  let textures=0;
  rig.root.traverse(o=>{if(o.isMesh)for(const m of Array.isArray(o.material)?o.material:[o.material])if(m?.map?.image?.width>1)textures++});
  document.body.dataset.preview='ready';document.body.dataset.textureMaps=String(textures);document.body.dataset.animationClips=String(opts.length);
  if(poster){
    renderer.render(scene,camera);
    send({dataUrl:canvas.toDataURL('image/jpeg',.85)});
    cleanup();
  }else{
    const observer=new ResizeObserver(()=>fit());observer.observe(stage);
    const draw=now=>{
      if(stop)return;
      const dt=Math.min(.08,(now-last)/1000);last=now;
      if(!document.hidden){if(playing&&rig.current){rig.update(dt);seek.value=String(rig.current.time);dirty=true}orbit.update();if(dirty){renderer.render(scene,camera);dirty=false}}
      frame=requestAnimationFrame(draw);
    };
    frame=requestAnimationFrame(draw);
    addEventListener('pagehide',()=>{observer.disconnect();cleanup()},{once:true});
  }
  function cleanup(){stop=true;cancelAnimationFrame(frame);orbit.dispose();rig.dispose();grid.geometry.dispose();grid.material.dispose();renderer.dispose();renderer.forceContextLoss();}
}catch(err){
  console.warn('[catálogo BackRooms]',err);
  info.hidden=false;info.classList.remove('busy');info.textContent='Prévia indisponível. '+String(err.message||err);
  document.body.dataset.preview='error';send({error:true});
}
