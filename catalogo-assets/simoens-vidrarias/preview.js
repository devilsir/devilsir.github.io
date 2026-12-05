(()=>{
 const N=window.SiMoEnsVidrarias, root=document.getElementById('root'), q=new URLSearchParams(location.search);
 const asset=q.get('asset'), poster=q.get('poster')==='1'||q.get('thumb')==='1', project='simoens-vidrarias';
 const item=N?.items.find(x=>x.id===asset&&x.pieceKey!=='criacao');
 const send=fields=>{if(poster&&parent!==window)parent.postMessage({type:'devilsir-procedural-poster',project,asset,...fields},location.origin)};
 const fail=()=>{document.body.dataset.preview='error';send({error:true})};
 if(!item){root.textContent='Vidraria não encontrada.';fail();return}
 const h=N.React.createElement, empty={}, no=()=>{};
 const originalClips=N.animations[item.id]||[], supportsBubbles=originalClips.some(c=>c.id==='liquid')&&!['t6-rota','t7-pisseta'].includes(item.id);
 const clips=[...originalClips,...(supportsBubbles?[{id:'bubbles',name:'Bolhas'}]:[])];
 const low=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const provides=id=>clips.some(c=>c.id===id);
 const isOven=item.id==='t6-estufa'||item.id==='t6-mufla';
 const phase2='rgba(234, 179, 8, 0.72)';
 const outlet={ 't2-b':-.90, 't2-n':-.70, 't3-n':-.80, 't4-n':-.50 }[item.id];
 const supportedFill=provides('liquid');
 const dependent=new Set(['drop','mix','heat','gas','spin','bubbles']);
 const modeFlags=(selected,enabled)=>{
   if(poster)return supportedFill?{main_liquid:true}:empty;
   if(!selected)return empty;
   const flags={};
   if(supportedFill&&(enabled&&selected==='liquid'||dependent.has(selected)))flags.main_liquid=true;
   if(enabled) {
     flags['main_'+selected]=true;
     if(isOven&&selected==='heat')flags.main_open=true;
   }
   return flags;
 };
 function resetVolume(){window.dispatchEvent(new CustomEvent('restart-volume',{detail:{instanceId:'all'}}))}
 function Framing({view}){
   const {camera,controls,scene,size,gl}=N.useThree(), captured=N.React.useRef(false), fitted=N.React.useRef({});
   N.React.useLayoutEffect(()=>{
     if(!controls||!size.width||!size.height)return;
     const sameSize=fitted.current.w===size.width&&fitted.current.h===size.height&&fitted.current.view===view;
     if(sameSize&&!poster)return;
     const subject=scene.getObjectByName('viewer-main-group');
     if(!subject)return;
     subject.updateWorldMatrix(true,true);
     const bounds=new N.Box3().setFromObject(subject);
     if(bounds.isEmpty())return;
     const center=bounds.getCenter(new N.Vector3()), extent=bounds.getSize(new N.Vector3());
     // Reserve the outlet's visible fall without letting a late stream reframe the camera.
     const floor=scene.getObjectByName('preview-grid');
     if(floor)floor.position.y=bounds.min.y-(provides('drop')?1.95:.04);
     if(provides('drop')) {center.y-=.83;extent.y+=1.66;}
     fitted.current={w:size.width,h:size.height,view};
     const framing=Math.max(extent.y,extent.x/Math.max(.36,camera.aspect));
     const width=extent.length();
     const d=Math.max(.25,(framing*(view==='mix'?.68:.53))/Math.tan(camera.fov*Math.PI/360)+extent.z*.45);
     controls.target.copy(center);
     camera.position.copy(center).add(new N.Vector3(d*.29,d*.23,d));
     camera.near=Math.max(.007,d/320);
     camera.far=Math.max(24,d+width*8);
     camera.updateProjectionMatrix();
     controls.minDistance=Math.max(.16,d*.28);
     controls.maxDistance=Math.max(8,d*4);
     controls.update();
     let a=0,b=0;
     a=requestAnimationFrame(()=>{b=requestAnimationFrame(()=>{
       if(!camera.parent&&scene.getObjectByName('viewer-main-group')!==subject)return;
       document.body.dataset.preview='ready';
       if(!poster||captured.current)return;
       try{
         if(!gl)throw Error();
         gl.render(scene,camera);
         const output=document.createElement('canvas');output.width=240;output.height=144;
         output.getContext('2d').drawImage(gl.domElement,0,0,240,144);
         captured.current=true;
         send({dataUrl:output.toDataURL('image/jpeg',.86)});
       }catch{fail()}
     })});
     return()=>{cancelAnimationFrame(a);cancelAnimationFrame(b)};
   },[camera,controls,scene,size.width,size.height,gl,view]);
   return null;
 }
 const cameraOptions={position:[0,2,8],fov:43};
 const glOptions={antialias:true,preserveDrawingBuffer:poster,powerPreference:'low-power'};
 function Stage(){
   const [grid,setGrid]=N.React.useState(true),[gain,setGain]=N.React.useState(1);
   const [clip,setClip]=N.React.useState(!poster&&!low?clips[0]?.id||'':'');
   const [running,setRunning]=N.React.useState(!poster&&!low);
   const [take,setTake]=N.React.useState(0),[speed,setSpeed]=N.React.useState(.2);
   const active=modeFlags(clip,running), view=active.main_mix?'mix':'base';
   function switchClip(id){resetVolume();setClip(id);setRunning(Boolean(id));}
   function reset(){resetVolume();setTake(x=>x+1);}
   return h('div',null,
    h('div',{className:'canvas-slot'},h(N.Canvas,{dpr:1,gl:glOptions,camera:cameraOptions},
      h('color',{attach:'background',args:['#313b4a']}),
      h('hemisphereLight',{args:['#fff3dd','#8f9abc',1.15*gain]}),
      h('directionalLight',{position:[4,7,4],intensity:2.35*gain}),
      h('directionalLight',{position:[-4,3,-4],intensity:1.55*gain}),
      !poster&&h('gridHelper',{name:'preview-grid',visible:grid,args:[16,24,'#788696','#465569']}),
      h(N.React.Suspense,{fallback:null},
        h(N.Model,{key:take+':'+view,themeId:item.themeId,pieceKey:item.pieceKey,isDarkMode:false,performanceMode:true,
          activeAnimations:active,liquidProps:{color:'rgba(59, 130, 246, 0.68)',phase2Color:phase2,outletY:outlet,catalogBubbles:Boolean(active.main_bubbles),targetColor:'',changeTime:5,dropSpeed:speed,evaporationSpeed:.026},
          animationConfigs:N.animations,toggleAnimation:no,currentAppItem:item,importedTransforms:empty,onExportReq:no}),
        h(Framing,{view})
      ),
      h(N.Controls,{makeDefault:true,minDistance:.15,maxDistance:40,maxPolarAngle:Math.PI*.63})
    )),
    !poster&&h('div',{className:'controls'},
      clips.length>0&&h('select',{name:'glassware-animation','aria-label':'Animação',value:clip,onChange:e=>switchClip(e.target.value)},h('option',{value:''},'Sem efeito'),...clips.map(c=>h('option',{key:c.id,value:c.id},c.name))),
      clips.length>0&&h('button',{type:'button',disabled:!clip,onClick:()=>setRunning(!running)},running&&clip?'Desativar efeito':'Ativar efeito'),
      clips.length>0&&h('button',{type:'button',disabled:!clip,onClick:reset},clip==='drop'?'Repor líquido':'Reiniciar'),
      clip==='drop'&&h('label',null,'Fluxo ',h('input',{name:'glassware-flow-speed',type:'range',min:.05,max:.4,step:.025,value:speed,'aria-label':'Velocidade do escoamento',onChange:e=>setSpeed(Number(e.target.value))})),
      h('label',null,h('input',{name:'glassware-grid',type:'checkbox',checked:grid,onChange:e=>setGrid(e.target.checked)}),'Grade de chão'),
      h('label',null,'Luz ',h('input',{name:'glassware-light',type:'range',min:0,max:2.5,step:.05,value:gain,'aria-label':'Intensidade da luz',onChange:e=>setGain(Number(e.target.value))}))
    )
   );
 }
 class Boundary extends N.React.Component{
   state={failed:false};static getDerivedStateFromError(){return {failed:true}}componentDidCatch(){fail()}
   render(){return this.state.failed?h('p',{className:'note'},'Prévia indisponível. Tente recarregar.'):this.props.children}
 }
 N.Dom.createRoot(root).render(h(Boundary,null,h(Stage)));
})();