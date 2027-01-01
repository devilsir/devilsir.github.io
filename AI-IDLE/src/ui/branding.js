import {BRAND_COLORS,BRAND_SYMBOLS,cleanBrand,validBrandColor} from '../data/branding.js';
import {modelBrand} from '../sim/branding.js';
import {h,fill} from './dom.js';
import {logo} from './icones.js';

export function brandBadge(S,m){const b=modelBrand(S,m);return h('span.brand-badge',logo(b.color,b.logo));}
export function brandPicker(value,onChange,{name='Identidade visual',previewName='Sua marca'}={}){
 let valueNow=cleanBrand(value);
 const preview=h('div.brand-preview'),colorInput=h('input',{type:'color',value:valueNow.color,'aria-label':'Escolher cor personalizada'});
 const hexInput=h('input',{type:'text',value:valueNow.color,maxLength:7,'aria-label':'Código hexadecimal da cor',placeholder:'#RRGGBB',pattern:'#[0-9a-fA-F]{6}'});
 const message=h('p.brand-message',{'aria-live':'polite'});
 const symbols=Object.entries(BRAND_SYMBOLS).map(([k,v])=>[k,h('button.brand-option',{type:'button','aria-label':v.name,title:v.name,onclick:()=>commit({...valueNow,logo:k})})]);
 const colors=BRAND_COLORS.map(([label,c])=>[c,h('button.brand-swatch',{type:'button','aria-label':label+' '+c,title:label+' '+c,style:{background:c},onclick:()=>commit({...valueNow,color:c})})]);
 function refresh(temporary=valueNow){
  fill(preview,logo(temporary.color,temporary.logo),h('div',h('b',previewName),h('small',BRAND_SYMBOLS[temporary.logo].name+' · '+temporary.color.toUpperCase())));
  for(const [k,b] of symbols){const selected=k===valueNow.logo;b.className='brand-option'+(selected?' on':'');b.setAttribute('aria-pressed',String(selected));fill(b,logo(temporary.color,k));}
  for(const [c,b] of colors){const selected=c===valueNow.color;b.className='brand-swatch'+(selected?' on':'');b.setAttribute('aria-pressed',String(selected));}
 }
 function commit(next){
  valueNow=cleanBrand(next);colorInput.value=valueNow.color;hexInput.value=valueNow.color;message.textContent='';refresh();onChange({...valueNow});
 }
 colorInput.addEventListener('input',()=>{if(validBrandColor(colorInput.value)){hexInput.value=colorInput.value;refresh({...valueNow,color:colorInput.value});}});
 colorInput.addEventListener('change',()=>{if(validBrandColor(colorInput.value))commit({...valueNow,color:colorInput.value});});
 const hexCommit=()=>{if(validBrandColor(hexInput.value))commit({...valueNow,color:hexInput.value});else message.textContent='Use um código de seis dígitos, como #29D8EF.';};
 hexInput.addEventListener('change',hexCommit);
 hexInput.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();hexCommit();}});
 refresh();
 return h('section.brand-picker',{'aria-label':name},preview,h('h4','Símbolo'),h('div.brand-symbols',{role:'group','aria-label':'Símbolos'},symbols.map(([,b])=>b)),h('h4','Cor'),h('div.brand-palette',{role:'group','aria-label':'Cores predefinidas'},colors.map(([,b])=>b)),
  h('div.brand-custom',h('label','Personalizada ',colorInput),hexInput),message);
}
