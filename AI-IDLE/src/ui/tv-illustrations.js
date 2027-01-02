import {sceneFor} from './tv-scenes.js';
const names=['education','summit','weather','clinic','factory','connect','audit','document','algorithm','minerals','world'];
export const VISUALS=Object.fromEntries(names.map(name=>[name,()=>sceneFor(name)]));
export const newsIllustration=name=>VISUALS[name]?.()||null;
