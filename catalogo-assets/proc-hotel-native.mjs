const SOURCE='/animacoes/hotel-alchy/script.js';
const nativeMount = 'kA.createRoot(document.getElementById("root")).render(o.jsx(Ke.StrictMode,{children:o.jsx(ZO,{})}));';
const stageProps = '({entry:entry,animId:animId,previewActive:previewActive,pulseTick:pulseTick})=>{';
const stageCanvas = 'shadows:!0,dpr:[1,1.5],camera:{position:cam.pos,fov:36},children:[';

function exposeNative(source) {
  if (!source.trimEnd().endsWith(nativeMount) || !source.includes(stageProps) || !source.includes(stageCanvas)) {
    throw new Error('A estrutura do Hotel Alchy mudou. A prévia não foi iniciada.');
  }
  const patchStage = source
    .replace(stageProps, '({entry:entry,animId:animId,previewActive:previewActive,pulseTick:pulseTick,previewPoster:previewPoster,previewLight:previewLight,previewGrid:previewGrid})=>{')
    .replace(stageCanvas, 'shadows:!1,dpr:1,frameloop:previewPoster?"demand":"always",gl:{powerPreference:"low-power",preserveDrawingBuffer:!!previewPoster},camera:{position:cam.pos,fov:36},children:[o.jsx("color",{attach:"background",args:["#26334a"]}),')
    .replace(/o\.jsx\("ambientLight",\{intensity:\.58\}\),\s*o\.jsx\("hemisphereLight",\{args:\["#e0f2fe","#1e293b",\.75\]\}\)/, 'o.jsx("ambientLight",{intensity:.58*(previewLight??1)}),\n    o.jsx("hemisphereLight",{args:["#e0f2fe","#1e293b",.75*(previewLight??1)]})')
    .replace('o.jsx("directionalLight",{position:[4,7,5],intensity:1.5,castShadow:!0})', 'o.jsx("directionalLight",{position:[4,7,5],intensity:1.5*(previewLight??1),castShadow:!1})')
    .replace('o.jsx("gridHelper",{args:[4,8,"#334155","#1e293b"],position:[0,-.015,0]})', 'previewGrid!==!1&&o.jsx("gridHelper",{args:[4,8,"#475569","#334155"],position:[0,-.015,0]})');
  if (!patchStage.includes('previewLight??1') || !patchStage.includes('previewGrid!==!1')) {
    throw new Error('A iluminação do Hotel Alchy mudou. A prévia não foi iniciada.');
  }
  // The game's save manager operates on an isolated in-memory store even in a same-origin preview iframe.
  // No gameplay root, interfaces, mission loop, or real saved profile is mounted.
  const start = '(()=>{const __catalogPreviewStore=new Map;const localStorage=Object.freeze({getItem:k=>__catalogPreviewStore.get(String(k))??null,setItem:(k,v)=>{__catalogPreviewStore.set(String(k),String(v))},removeItem:k=>{__catalogPreviewStore.delete(String(k))}});\n';
  const end = '\nwindow.__catalogHotel={blueprints:Cn,models:QT,animationInfo:__haAnimInfo,stage:HaCatalogStage,character:Ov,react:Ke,jsx:o,canvas:TT,controls:PT,defaultCharacter:Ve.getState().character,characterChoices:al,characterLabels:y0,characterColors:Xa,characterAnimations:__haCharAnims,root:kA};})();';
  return start + patchStage.slice(0, patchStage.trimEnd().length-nativeMount.length) + end;
}


let flight;
export function loadHotelNative() {
  if(window.__catalogHotel) return Promise.resolve(window.__catalogHotel);
  return flight ||= (async () => {
    const source = await fetch(SOURCE, {credentials:'same-origin'});
    if (!source.ok) throw new Error('O código do Hotel Alchy não está disponível.');
    const script = document.createElement('script');
    const blobURL = URL.createObjectURL(new Blob([exposeNative(await source.text())],{type:'text/javascript'}));
    try {
      await new Promise((resolve,reject) => {
        script.onload = resolve;
        script.onerror = () => reject(new Error('Falha ao iniciar o motor do Hotel Alchy.'));
        script.src = blobURL;
        document.head.append(script);
      });
    } finally { URL.revokeObjectURL(blobURL); }
    const native = window.__catalogHotel;
    if (!native) throw new Error('O modelo do Hotel Alchy não pôde ser inicializado.');
    return native;
  })().catch(error => {flight=null;throw error;});
}
