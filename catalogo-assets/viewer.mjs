import * as T from '../Pocket-Companions/vendor/three.module.js';
import { loadModel } from './model-loader.mjs';
export async function preview(host,url,signal){
    const result=await loadModel(url,signal);
  const disposeModel=()=>result.scene.traverse(x=>{
    x.geometry?.dispose(); for(const mat of Array.isArray(x.material)?x.material:[x.material]) if(mat){
      for(const tex of Object.values(mat)) if(tex?.isTexture)tex.dispose(); mat.dispose();
    }
  });
  if(signal.aborted){disposeModel();return}
  let rr;
  try{rr=new T.WebGLRenderer({antialias:true})}catch(e){disposeModel();throw e}
  const scene=new T.Scene();scene.background=new T.Color(0x222529);
  const fill=new T.HemisphereLight(0xfff3db,0x777e90,2.2);scene.add(result.scene,fill);
  const key=new T.DirectionalLight(0xffe2bd,2.4);key.position.set(3,5,4);scene.add(key);
  const box=new T.Box3().setFromObject(result.scene),target=box.getCenter(new T.Vector3()),rad=Math.max(.001,box.getBoundingSphere(new T.Sphere()).radius);
  if(box.isEmpty()||!Number.isFinite(rad)){rr.dispose();disposeModel();throw Error('modelo sem geometria visível')}
  const gridStep=10**Math.floor(Math.log10(rad));const grid=new T.GridHelper(gridStep*16,16,0x94805a,0x545960);
  grid.position.set(target.x,box.min.y-rad*.008,target.z);grid.name='Grade de chão';scene.add(grid);
  const camera=new T.PerspectiveCamera(38,1,rad/800,rad*100);
  let angle=.62,elev=.3,dist=4.1,down=null,raf=0,last=performance.now(),action=null,play=true,scrub=null;
  const mixer=new T.AnimationMixer(result.scene), canvas=rr.domElement;
  rr.setPixelRatio(Math.min(devicePixelRatio,1.5));
  host.replaceChildren(canvas);
  const hint=document.createElement('p');hint.textContent='Arraste para girar · Role para aproximar';host.append(hint);
  const stage=document.createElement('div');stage.className='stage-controls';
  const grade=document.createElement('label'), check=document.createElement('input');check.name='model-grid';check.type='checkbox';check.checked=true;
  check.onchange=()=>grid.visible=check.checked;grade.append(check,' Grade de chão');
  const light=document.createElement('label'), intensity=document.createElement('input');
  intensity.name='model-light';intensity.type='range';intensity.min='0';intensity.max='2.5';intensity.step='.05';intensity.value='1';intensity.setAttribute('aria-label','Intensidade da luz');
  intensity.oninput=()=>{const gain=Number(intensity.value);key.intensity=2.4*gain;fill.intensity=2.2*gain};
  light.append('Luz ',intensity);stage.append(grade,light);host.append(stage);
  if(result.animations.length){
    const select=document.createElement('select');select.name='model-animation';select.className='clip';select.setAttribute('aria-label','Animação do modelo');
    select.append(new Option('Pose parada',''),...result.animations.map((c,i)=>new Option(c.name||'Animação '+(i+1),i)));
    const controls=document.createElement('div');controls.className='motion-controls';
    const toggle=document.createElement('button');toggle.textContent='Pausar';
    scrub=document.createElement('input');scrub.name='model-animation-time';scrub.type='range';scrub.min='0';scrub.step='0.01';scrub.setAttribute('aria-label','Posição na animação');
    toggle.onclick=()=>{play=!play;toggle.textContent=play?'Pausar':'Reproduzir'};
    scrub.oninput=()=>{if(action){play=false;toggle.textContent='Reproduzir';action.time=Number(scrub.value);mixer.update(0)}};
    select.onchange=()=>{
      action?.stop();action=select.value===''?null:mixer.clipAction(result.animations[Number(select.value)]).reset().play();
      scrub.disabled=toggle.disabled=!action;play=!!action&&!matchMedia('(prefers-reduced-motion: reduce)').matches;toggle.textContent=play?'Pausar':'Reproduzir';
      scrub.max=String(action?.getClip().duration||0);scrub.value='0';mixer.update(0);
    };
    controls.append(select,toggle,scrub);host.append(controls);select.value='0';select.onchange();
  }
  canvas.onpointerdown=e=>{down=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)};
  canvas.onpointermove=e=>{if(down){angle-=(e.clientX-down[0])*.01;elev=Math.max(-1.5,Math.min(1.5,elev+(e.clientY-down[1])*.01));down=[e.clientX,e.clientY]}};
  canvas.onpointerup=canvas.onpointercancel=()=>down=null;
  canvas.addEventListener('wheel',e=>{e.preventDefault();dist=Math.max(1.2,Math.min(30,dist*Math.exp(e.deltaY*.001)))},{passive:false});
  const resize=()=>{const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();rr.setSize(w,h,false)};
  const observer=new ResizeObserver(resize);observer.observe(canvas);resize();
  const render=now=>{
    const d=dist*rad*Math.max(1,1/camera.aspect);
    camera.position.set(target.x+d*Math.sin(angle)*Math.cos(elev),target.y+d*Math.sin(elev),target.z+d*Math.cos(angle)*Math.cos(elev));
    camera.lookAt(target);if(play)mixer.update(Math.min(.05,(now-last)/1e3));if(play&&action&&scrub)scrub.value=String(action.time);last=now;
    rr.render(scene,camera);raf=requestAnimationFrame(render);
  };
  raf=requestAnimationFrame(render);
  signal.addEventListener('abort',()=>{cancelAnimationFrame(raf);observer.disconnect();mixer.stopAllAction();disposeModel();grid.geometry.dispose();grid.material.dispose();rr.dispose();rr.forceContextLoss()},{once:true});
}