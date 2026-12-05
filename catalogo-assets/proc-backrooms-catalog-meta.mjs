import { CATALOG, SECTIONS } from '../BackRooms/game/catalog/data.js';
import { mulberry32 } from '../BackRooms/engine/textures/util.js';
import { AVATARS } from '../BackRooms/game/npc/data.js';
import { KINDS } from '../BackRooms/engine/entity/kinds.js';

const root='BackRooms/';
const paths={jerry:'arara_azul.glb',player:'etb_animated_use_animation_dropdown_to_see_all.glb',clark:'gmod_captain_clark_pill_pack_model.glb',moon:'that_isnt_the_moon_by_micheal_ramstead.glb',almond:'almond_water_from_backrooms.glb',rpm:'readyplayer_me.glb',michelle:'michelle.glb'};
const fallbacks={room:'game/level/build.js',build:'game/building/pieces.js',door:'game/level/doors.js',item:'game/items.js',furniture:'game/furniture/models.js',character:'game/npc/model.js',entity:'engine/entity/stalker.js'};
export const entries=CATALOG;
export const nativeId=e=>'br-native:'+e.type+':'+e.id;
export const nativeCategory=e=>SECTIONS.find(([key])=>key===e.type)?.[1]||e.type;
export function nativeModelKey(e){
 if(e.type==='entity')return e.id==='jerry'?'jerry':e.opts?.model||KINDS[e.opts?.kind]?.model||'xbot';
 if(e.type==='item'&&e.id==='almond_water')return 'almond';
 if(e.type!=='character')return '';
 if(!e.faction)return e.model||'';
 const kind=e.faction==='meg'?'guard':e.faction==='bntg'?'trader':'survivor';
 return AVATARS[kind][Math.floor(mulberry32(540)()*AVATARS[kind].length)];
}
export function nativeFile(e){
 const key=nativeModelKey(e);
 if(key.startsWith('rb:')){
  const name=key.slice(3);
  return root+'models/rocketbox/'+name+'/'+name+'.fbx';
 }
 return paths[key]?root+'models/'+paths[key]:'';
}
export function nativeManifest(e,labels=[],hasMotion=Boolean(labels.length)){
 return {id:nativeId(e),key:e.id,type:e.type,name:e.name,category:nativeCategory(e),source:nativeFile(e)||root+fallbacks[e.type],clips:labels,hasMotion,note:e.story||e.subtitle||''};
}
