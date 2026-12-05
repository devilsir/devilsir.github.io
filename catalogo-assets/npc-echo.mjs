import '../Echobound%20the%20lost%20language/assets/js/runner-appearance.js';

const styles = ['Nova', 'Sol', 'Rin', 'Kai', 'Luna', 'Zion', 'Ayla', 'Theo', 'Jade'];
const { fields, defaultSignal, normalize, portraitLayers, portraitProperties } = globalThis.EchoRunnerAppearance;
const portraitFields = Object.fromEntries(Object.entries(fields).map(([key, field]) => [
 key, { ...field, swatches: field.choices.some(choice => choice.color) }
]));
const normalizeSignal = value => fields.signal.choices.some(choice => choice.value === value) ? value : defaultSignal;
const defaults = Object.fromEntries(Object.entries(fields).map(([key, field]) => [key, field.choices[0].value]));

const SVG='http://www.w3.org/2000/svg',HTML='http://www.w3.org/1999/xhtml';
// DOM layers from the game’s Echo Runner portrait. Only the portrait rules are reused.
const avatarClass=/^\.avatar-(?:portrait|scarf|arm(?:-left|-right)?|leg(?:-left|-right)?|body|face|hair(?:-back)?|visor|utility-belt|[0-8])(?=[\[.:\s>+~]|$)/;
function portraitRules(rules){
 return [...rules].map(rule=>{
  if(rule.type===CSSRule.STYLE_RULE){
   const selectors=rule.selectorText.split(',').map(s=>s.trim()).filter(s=>avatarClass.test(s));
   return selectors.length?selectors.map(s=>'.echo-export '+s).join(',')+'{'+rule.style.cssText+'}':'';
  }
  if(rule.type===CSSRule.SUPPORTS_RULE){
   const css=portraitRules(rule.cssRules);
   return css?'@supports '+rule.conditionText+'{'+css+'}':'';
  }
  return '';
 }).join('\n');
}
const s=(tag,attrs={})=>{const node=document.createElementNS(SVG,tag);for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);return node};
const e=(tag,className='')=>{const node=document.createElementNS(HTML,tag);if(className)node.setAttribute('class',className);return node};
function makePortrait(kind,value,css){
 const svg=s('svg',{viewBox:'0 0 360 550',width:360,height:550,role:'img','aria-label':styles[Number(kind)]+' · Echo Runner'});
 svg.classList.add('echo-runner-preview');
 const foreign=s('foreignObject',{width:360,height:550});
 const host=e('div','echo-export');
 const sheet=e('style');sheet.textContent=css+
 '.echo-export,.echo-export *,.echo-export *::before,.echo-export *::after{box-sizing:border-box}.echo-export{position:relative;width:360px;height:550px;overflow:hidden;font-family:system-ui,sans-serif}.echo-export .avatar-portrait{position:absolute;left:45px;top:20px;transform:none}';
 const {className,style,...attributes}=portraitProperties(kind,value.signal,value);
 const portrait=e('div',className);
 for(const [key,value] of Object.entries(style))portrait.style.setProperty(key,value);
 for(const [key,value] of Object.entries(attributes))portrait.setAttribute(key,value);
 for(const [tag,cl,children=0] of portraitLayers){
  const layer=e(tag,cl);for(let i=0;i<children;i++)layer.append(e('i'));portrait.append(layer);
 }
 host.append(sheet,portrait);foreign.append(host);svg.append(foreign);return svg;
}
async function png(svg){
 const url='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg));

 try{
  const img=new Image();img.src=url;await img.decode();
  const canvas=document.createElement('canvas');canvas.width=720;canvas.height=1100;
  canvas.getContext('2d').drawImage(img,0,0,720,1100);
  const data=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
  if(!data)throw Error('Não consegui renderizar o retrato.');
  return {data,mime:'image/png',ext:'png'};
 }catch(error){throw Error('Não consegui exportar a imagem do Echo Runner.',{cause:error})}
}
export async function createEchoNpc(){
 const cssFiles=['styles.css','runner-appearance.css'].map(file=>new URL('../Echobound%20the%20lost%20language/assets/css/'+file,import.meta.url));
 const sheets=await Promise.all(cssFiles.map(async url=>{
  const response=await fetch(url);
  if(!response.ok)throw Error('Não consegui carregar a arte do ECHOBOUND.');
  const sheet=new CSSStyleSheet();sheet.replaceSync(await response.text());
  return portraitRules(sheet.cssRules);
 }));
 const css=sheets.join('\n');
 if(!css.includes('.avatar-hair')||!css.includes('.avatar-8')||!css.includes('data-runner-outfit'))throw Error('O retrato do ECHOBOUND não está disponível.');
 return {
  mode:'Retrato 2D',source:'Estilos e detalhes nativos do Echo Runner.',
  types:Object.fromEntries(styles.map((name,i)=>[String(i),name])),
  fields:()=>portraitFields,
  defaults:()=>({...defaults}),
  normalize(_kind,value){return {...defaults,...normalize(value),signal:normalizeSignal(value?.signal)}},
  random(_kind,rng=Math.random){
   return Object.fromEntries(Object.entries(fields).map(([key,{choices}])=>[key,choices[Math.floor(rng()*choices.length)].value]));
  },
  preview(out,kind,value){
   const svg=makePortrait(kind,value,css);out.replaceChildren(svg);return {art:()=>png(svg)};
  }
 };
}