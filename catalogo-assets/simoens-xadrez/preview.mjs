import React,{useState,useRef,useLayoutEffect} from './assets/vendor/esm/165657ceb040a70fb178.mjs';
import {createRoot} from './assets/vendor/esm/c2bf345ca787d044f7c8.mjs';
import {Canvas,useThree} from './assets/vendor/esm/a8accaddd22d9ad368dd.mjs';
import {OrbitControls} from './assets/vendor/esm/93921314bcf8d5e5d189.mjs';
import {Box3,Vector3} from './assets/vendor/esm/f81291fe84ec02e0ba5d.mjs';
import {ChessPiece} from './assets/js/pieces.mjs';
import {StudioEnvironment} from './assets/js/studio.mjs';

const h=React.createElement, params=new URLSearchParams(location.search);
const project=params.get('project')||'simoens-xadrez', asset=params.get('asset')||'jogo-1-p';
const poster=params.get('poster')==='1';
const root=createRoot(document.querySelector('#root'));
const origin=[0,0,0], target=[1,0,0];
const notify=dataUrl=>parent.postMessage({type:'devilsir-procedural-poster',project,asset,dataUrl},location.origin);

function Framing({model,controls,mode}){
  const {camera,size,gl,scene}=useThree();
  const fitted=useRef(false);
  useLayoutEffect(()=>{
    if(!model.current||(!poster&&fitted.current&&mode==='capture')||!size.width||!size.height)return;
    const bounds=new Box3().setFromObject(model.current);
    if(bounds.isEmpty())return;
    const extent=bounds.getSize(new Vector3());
    const focus=new Vector3(mode==='move'?.36:0,Math.max(.10,extent.y*.48),0);
    const ratio=size.width/size.height;
    const need=Math.max(extent.y*.83, .42, (extent.x*.70+(mode==='move'?.58:0))/ratio);
    const distance=(need/Math.tan(camera.fov*Math.PI/360))*1.10;
    camera.position.set(...focus.clone().add(new Vector3(.38,.25,1).normalize().multiplyScalar(distance)).toArray());
    camera.lookAt(focus);
    if(controls.current){controls.current.target.copy(focus);controls.current.update();}
    fitted.current=true;
    if(poster){
      const frame=requestAnimationFrame(()=>{
        gl.render(scene,camera);
        notify(gl.domElement.toDataURL('image/webp',.82));
      });
      return()=>cancelAnimationFrame(frame);
    }
  },[model,controls,camera,size.width,size.height,mode,gl,scene]);
  return null;
}

function Preview({item}){
  const [team,setTeam]=useState('w'),[mode,setMode]=useState('idle'),[run,setRun]=useState(0);
  const model=useRef(null), controls=useRef(null);
  const showMove=mode==='move', isBreaking=mode==='capture';
  return h('main',null,
    h('div',{className:'stage',style:poster?{height:'100vh'}:null},
      h(Canvas,{flat:true,dpr:1,gl:{antialias:true,preserveDrawingBuffer:poster},frameloop:poster?'demand':'always',camera:{position:[.7,.9,2.4],fov:38,near:.01,far:45},fallback:h('p',{className:'notice'},'WebGL indisponível.')},
        h('color',{attach:'background',args:['#183238']}),
        h(StudioEnvironment),
        h('ambientLight',{intensity:1.1,color:'#e9fff5'}),
        h('directionalLight',{position:[2.9,3.5,2.0],intensity:2.1,color:'#ffedcf'}),
        h('directionalLight',{position:[-3,1.6,-2.5],intensity:1.8,color:'#b9eaff'}),
        h('gridHelper',{args:[4,16,'#659389','#345c61'],position:[.25,-.014,0]}),
        h('group',{ref:model},h(ChessPiece,{key:team+':'+mode+':'+run,type:item.piece,themeId:item.theme,position:showMove?target:origin,origin,team,isHighlighted:false,isBreaking})),
        !poster&&h(OrbitControls,{ref:controls,makeDefault:true,enableDamping:true,dampingFactor:.18,minDistance:.24,maxDistance:12}),
        h(Framing,{model,controls,mode}))),
    !poster&&h('div',{className:'controls'},
      h('label',null,'Peça ',h('select',{name:'chess-liquid-team','aria-label':'Cor do líquido',value:team,onChange:e=>setTeam(e.target.value)},h('option',{value:'w'},'Verde'),h('option',{value:'b'},'Azul'))),
      h('label',null,'Animação ',h('select',{name:'chess-animation',value:mode,onChange:e=>setMode(e.target.value)},...['idle','move','capture'].map((id,i)=>h('option',{key:id,value:id},item.clips[i])))),
      h('button',{type:'button',onClick:()=>setRun(i=>i+1)},'Repetir'),
      h('a',{href:'./index.html',target:'_blank',rel:'noopener'},'Abrir jogo'),
      h('p',null,'Animações do jogo, não procedimentos de laboratório. Arraste para girar; role para aproximar.')));
}
try{
  const response=await fetch('./inventory.json');
  if(!response.ok)throw Error('Falha ao ler o inventário.');
  const item=(await response.json()).find(x=>x.id===asset);
  if(!item)throw Error('Peça não encontrada.');
  root.render(h(Preview,{item}));
}catch(err){root.render(h('p',{className:'notice',role:'alert'},err.message));if(poster) notify(null);}