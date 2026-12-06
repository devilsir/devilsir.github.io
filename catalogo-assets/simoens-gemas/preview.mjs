import * as T from '../../Pocket-Companions/vendor/three.module.js';
import {geometryForCut, opalVertex, opalFragment} from './geometry.mjs';

const q=new URLSearchParams(location.search);
const stage=document.getElementById('stage'),status=document.getElementById('status');
const select=document.getElementById('variant'),swatch=document.getElementById('swatch');
const poster=q.get('poster')==='1', asset=q.get('asset')||'';
if(poster)document.body.classList.add('poster');
const emit=dataUrl=>{
  if(parent!==window)parent.postMessage({type:'devilsir-procedural-poster',project:'simoens-gemas',asset,dataUrl},location.origin);
};
try{
  const response=await fetch('./gemas.json');
  if(!response.ok)throw Error('Catálogo de gemas indisponível');
  const stones=await response.json();
  const gem=stones.find(item=>item.id===asset);
  if(!gem)throw Error('Gema não encontrada');
  const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:poster});
  renderer.setPixelRatio(poster?1:Math.min(devicePixelRatio,1.6));
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.15;
  const scene=new T.Scene();
  scene.background=new T.Color('#0d1726');
  const camera=new T.PerspectiveCamera(40,1,.1,45);
  camera.position.set(0,0,7);
  const root=new T.Group();
  root.rotation.set(.24,-.42,.04);
  scene.add(root);
  scene.add(new T.HemisphereLight('#d7efff','#132033',1.05),new T.AmbientLight('#eef6ff',.65));
  for(const [x,y,z,i,color] of [[8,12,10,1.75,'#ffffff'],[-10,8,-8,.95,'#8be9ff'],[0,6,-12,.62,'#d8b4fe']]){
    const light=new T.DirectionalLight(color,i);light.position.set(x,y,z);scene.add(light);
  }
  const tinted=new T.PointLight('#ffffff',2.65,9.5);tinted.position.set(0,0,4.6);scene.add(tinted);
  const studio=new T.Scene();studio.background=new T.Color('#53627a');
  for(const [at,sx,sy,color] of [[[4,3,2],3.2,4.2,'#ffffff'],[[-3,2,-2],2.4,4,'#8be9ff'],[[1,4,-4],5,2.3,'#e0b9ff']]){
    const board=new T.Mesh(new T.PlaneGeometry(sx,sy),new T.MeshBasicMaterial({color,side:T.DoubleSide}));
    board.position.set(...at);board.lookAt(0,0,0);studio.add(board);
  }
  const pmrem=new T.PMREMGenerator(renderer);
  const environment=pmrem.fromScene(studio,.09);
  scene.environment=environment.texture;
  pmrem.dispose();
  studio.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});
  let mesh=null, halo=null;
  function show(v){
    const cut=v.cut||gem.cut;
    if(mesh){root.remove(mesh,halo);mesh.geometry.dispose();mesh.material.dispose();halo.material.dispose()}
    const geometry=geometryForCut(cut);
    const material=gem.id==='opala'
      ? new T.ShaderMaterial({uniforms:{u_time:{value:0},u_variant:{value:v.id==='fire'?1:v.id==='black'?2:0}},vertexShader:opalVertex,fragmentShader:opalFragment,side:T.DoubleSide})
      : new T.MeshPhysicalMaterial({color:v.color,emissive:v.color,emissiveIntensity:.12,transmission:.92,opacity:.99,transparent:true,roughness:.016,metalness:0,ior:1.92,thickness:3.15,attenuationColor:v.color,attenuationDistance:2.15,clearcoat:.52,clearcoatRoughness:.045,envMapIntensity:.98,flatShading:cut!=='cabochon'});
    mesh=new T.Mesh(geometry,material);root.add(mesh);
    halo=new T.Mesh(geometry,new T.MeshBasicMaterial({color:v.color,transparent:true,opacity:.14,depthWrite:false}));
    halo.scale.setScalar(1.055);root.add(halo);
    tinted.color.set(v.color);
    swatch.style.backgroundColor=v.color;
    render();
  }
  function render(){
    renderer.render(scene,camera);
  }
  function resize(){
    const w=poster?340:Math.max(1,stage.clientWidth),h=poster?210:Math.max(1,stage.clientHeight);
    renderer.setSize(w,h,false);
    camera.aspect=w/h;
    const half=Math.atan(Math.tan(camera.fov*Math.PI/360)*Math.min(1,camera.aspect));
    camera.position.z=1.93/Math.sin(half);
    camera.updateProjectionMatrix();render();
  }
  for(const v of gem.colors)select.add(new Option(v.name,v.id));
  select.onchange=()=>show(gem.colors.find(v=>v.id===select.value)||gem.colors[0]);
  stage.replaceChildren(renderer.domElement);
  document.title=gem.name+' · SiMoEns';
  renderer.domElement.setAttribute('aria-label','Gema 3D: '+gem.name);
  document.getElementById('controls').hidden=poster;
  select.value=gem.preview||gem.colors[0].id;
  select.onchange();
  resize();
  if(poster)emit(renderer.domElement.toDataURL('image/webp',.85));
  else{
    let point=null;
    renderer.domElement.onpointerdown=e=>{point=[e.clientX,e.clientY];renderer.domElement.setPointerCapture(e.pointerId)};
    renderer.domElement.onpointermove=e=>{
      if(!point)return;
      root.rotation.y+=(e.clientX-point[0])*.01;
      root.rotation.x+=(e.clientY-point[1])*.01;
      point=[e.clientX,e.clientY];render();
    };
    renderer.domElement.onpointerup=renderer.domElement.onpointercancel=()=>{point=null};
    new ResizeObserver(resize).observe(stage);
    if(gem.id==='opala'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      let last=-100;
      renderer.setAnimationLoop(time=>{
        if(document.hidden||time-last<66||!mesh?.material.uniforms)return;
        last=time;
        mesh.material.uniforms.u_time.value=time/1000;
        render();
      });
    }
  }
  document.body.dataset.preview='ready';
}catch(error){
  stage.replaceChildren(status);
  status.textContent='Prévia indisponível: '+error.message;
  document.body.dataset.preview='error';
  if(poster)emit(null);
}
