import {loadHotelNative} from './proc-hotel-native.mjs';
const PROJECT = 'animacoes/hotel-alchy';
const SOURCE = '/' + PROJECT + '/script.js';
const url = new URL(location.href);
const asset = url.searchParams.get('asset');
const poster = url.searchParams.get('poster') === '1';
const status = document.querySelector('#msg');
const mount = document.querySelector('#root');
const panel = document.querySelector('#panel');

const category = entry => ({
  character:'npc', pet:'pet', equipment:'equipment', glassware:'glassware',
  ingredient:'ingredient', wall:'assets', floor:'assets', furniture:'furniture'
})[entry.type] || 'furniture';

function entries(native) {
  const avatar = {id:'player_character',name:'Seu Cientista (Avatar)',type:'character',cat:'npc',shape:'player_character'};
  return [avatar,...Object.values(native.blueprints)
    .filter(item => (!item.hidden || item.type !== 'pet') && Object.hasOwn(native.models,item.shape))
    .map(item => ({...item,cat:category(item)}))];
}

function clipsFor(info) {
  if (Array.isArray(info.anims)) return info.anims.map(clip => clip.lb);
  if (info.mode==='both') return ['Alternar mecanismo','Ativar efeito'];
  if (info.mode==='toggle') return ['Alternar mecanismo'];
  if (info.mode==='active') return ['Ativar efeito'];
  if (info.mode==='ambient') return ['Movimento ambiente'];
  return [];
}

function signal(data) {
  parent.postMessage({type:'devilsir-procedural-poster',project:PROJECT,asset,...data},location.origin);
}
function fail(message) {
  status.textContent = message;
  status.hidden = false;
  document.documentElement.dataset.error = message;
  if (poster) signal({dataUrl:''});
}
function nativeFrame() {
  const canvas = mount.querySelector('canvas');
  return canvas && canvas.width > 0 && canvas.height > 0 ? canvas : null;
}
const delay = ms => new Promise(resolve => setTimeout(resolve,ms));
async function waitForCanvas() {
  for (let i = 0; i < 60; i++) {
    const canvas = nativeFrame();
    if (canvas) return canvas;
    await delay(100);
  }
  throw new Error('O modelo não conseguiu carregar neste navegador.');
}
async function load() {
  if (url.searchParams.get('project') !== PROJECT || !/^[a-z0-9_]{1,65}$/.test(asset || '')) {
    throw new Error('Modelo do Hotel Alchy não selecionado.');
  }
  const native=await loadHotelNative();
  const all = entries(native);
  window.__catalogHotelRows = all.map(entry => ({
    id:entry.id, name:entry.name, source:SOURCE.slice(1), clips:clipsFor(native.animationInfo(entry))
  }));
  const entry = all.find(row => row.id === asset);
  if (!entry) throw new Error('Modelo ausente no catálogo original do Hotel Alchy.');
  document.title = entry.name + ' — Hotel Alchy';
  const info = native.animationInfo(entry);
  const app = native.root.createRoot(mount);
  let animId = 'idle', active = false, pulse = 0, light = 1, grid = true;
  function draw() {
    app.render(native.jsx.jsx(native.stage,{
      entry, animId, previewActive:active, pulseTick:pulse, previewPoster:poster, previewLight:light, previewGrid:grid
    }));
  }
  function control(tag,text,listener) {
    const element = document.createElement(tag);
    if (text) element.textContent = text;
    if (listener) element.addEventListener('click',listener);
    panel.append(element);
    return element;
  }
  if (!poster) {
    if (info.anims?.length) {
      const select = control('select');
      select.setAttribute('aria-label','Animação');
      for (const clip of info.anims) select.add(new Option(clip.lb,clip.id));
      animId = select.value;
      select.onchange = () => {animId=select.value;draw();};
    }
    if (info.mode==='active'||info.mode==='both') {
      const btn=control('button','Ativar efeito',() => {active=!active;btn.textContent=active?'Parar efeito':'Ativar efeito';draw();});
    }
    if (info.mode==='toggle'||info.mode==='both') control('button','Alternar mecanismo',() => {pulse++;draw();});
    const gridLabel = control('label','Grade');
    const gridControl = Object.assign(document.createElement('input'),{name:'hotel-preview-grid',type:'checkbox',checked:true});
    gridLabel.append(gridControl);
    gridControl.onchange=()=>{grid=gridControl.checked;draw();};
    const lightLabel=control('label','Luz');
    const lightControl=Object.assign(document.createElement('input'),{name:'hotel-preview-light',type:'range',min:.25,max:2.25,step:.1,value:1});
    lightLabel.append(lightControl);
    lightControl.oninput=()=>{light=Number(lightControl.value);draw();};
    panel.hidden=false;
  }
  draw();
  const canvas=await waitForCanvas();
  await delay(poster?500:200);
  status.hidden=true;
  document.documentElement.dataset.ready='1';
  if (poster) {
    const thumbnail = document.createElement('canvas');
    thumbnail.width=320;
    thumbnail.height=208;
    const context=thumbnail.getContext('2d');
    context.fillStyle='#26334a';
    context.fillRect(0,0,320,208);
    const scale=Math.min(320/canvas.width,208/canvas.height);
    const w=canvas.width*scale,h=canvas.height*scale;
    context.drawImage(canvas,(320-w)/2,(208-h)/2,w,h);
    signal({dataUrl:thumbnail.toDataURL('image/jpeg',.84)});
  }
}
load().catch(error => fail(error?.message || 'Não foi possível abrir a prévia.'));
