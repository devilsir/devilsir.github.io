import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
import {inflateSync} from 'node:zlib';
registerHooks({resolve(id,c,n){if(id==='three')return{url:new URL('../vendor/three/three.module.js',import.meta.url).href,shortCircuit:true};if(id.startsWith('three/addons/'))return{url:new URL('../vendor/three/addons/'+id.slice(13),import.meta.url).href,shortCircuit:true};return n(id,c);}});
const THREE=await import('three');
const {ll2v,ll2uv,globePixelRatio,globeMapDetail,mapLoader,mapFiles,SurfaceCurve,visibleGlobePoint,placeGlobeLabels}=await import('../src/render/globe-map.js');
const sphere=new THREE.SphereGeometry(1,160,96),p=sphere.attributes.position,u=sphere.attributes.uv,v=new THREE.Vector3();
for(let i=0;i<p.count;i++){const f=u.getY(i),s=u.getX(i);if(f===0||f===1)continue;v.fromBufferAttribute(p,i);assert.ok(v.distanceTo(ll2v(f*180-90,s*360-180))<1e-5);}
assert.ok(ll2v(0,180).distanceTo(ll2v(0,-180))<1e-8);
assert.deepEqual(ll2uv(90,0),[.5,1]);assert.deepEqual(ll2uv(-90,0),[.5,0]);
assert.ok(ll2v(90,100).distanceTo(ll2v(90,-130))<1e-8);
const dateline=new SurfaceCurve([[32,148],[36,175],[33,-155]].map(([a,b])=>ll2v(a,b,1.006)));
for(let i=0;i<=100;i++)assert.ok(Math.abs(dateline.getPointAt(i/100).length()-1.006)<1e-8);
assert.ok(dateline.getLength()<1.1);assert.ok(visibleGlobePoint(ll2v(0,0,1.003),ll2v(0,0,1.6)));assert.ok(!visibleGlobePoint(ll2v(0,180,1.003),ll2v(0,0,1.6)));assert.ok(!visibleGlobePoint(ll2v(0,80,1.003),ll2v(0,0,1.6)));
assert.equal(globeMapDetail(1920,1080,1.4,'alto',8192,8),4096);assert.equal(globeMapDetail(390,844,3,'alto',8192,8),2048);assert.equal(globeMapDetail(2560,1440,2,'ultra',1024,8),1024);assert.equal(globeMapDetail(1920,1080,2,'alto',8192,2),2048);
for(const [w,h,d] of [[390,844,3],[1920,1080,2],[3840,2160,2]])for(const quality of ['baixo','medio','alto','ultra']){const px=globePixelRatio(w,h,d,quality,4096);assert.ok(w*h*px**2<=5.5e6+1&&Math.max(w,h)*px<=4096&&px<=d);}
assert.ok(globePixelRatio(1280,720,1,'baixo')>=1);
const labels=placeGlobeLabels(Array.from({length:8},(_,i)=>({id:i,x:110+i*5,y:130,w:95,h:24,priority:i})),320,240);
assert.ok(labels.some(l=>l.id===7));assert.ok(labels.length>1&&labels.length<8);
for(const a of labels)for(const b of labels)if(a!==b)assert.ok(a.box[2]+3<=b.box[0]||b.box[2]+3<=a.box[0]||a.box[3]+3<=b.box[1]||b.box[3]+3<=a.box[1]);
const disposals=[],applied=[],failed=[],texture=name=>({image:{width:name.includes('4096')?4096:name.includes('2048')?2048:1024,height:512},dispose(){disposals.push(name);}});
let errors=new Set(['earth-4096.jpg']),manager=mapLoader({load:async url=>{const name=url.split('/').at(-1);if(errors.has(name))throw Error('absent');return texture(name);},apply:(a,b,w)=>applied.push(w),fail:has=>failed.push(has),anisotropy:16});
await manager.select(4096);assert.deepEqual(applied,[2048]);assert.ok(disposals.includes('earth-mask-2048.png'));
await manager.select(4096);assert.equal(applied.length,1);
errors.clear();await manager.select(2048);await manager.select(4096);assert.deepEqual(applied,[2048,2048,4096]);assert.ok(disposals.includes('earth-2048.jpg'));
errors=new Set(['earth-2048.jpg']);await manager.select(2048);assert.deepEqual(failed,[true]);assert.ok(manager.loaded);
const slow=[];const asyncManager=mapLoader({load:url=>new Promise(resolve=>slow.push(()=>resolve(texture(url.split('/').at(-1))))),apply:(a,b,w)=>applied.push(w)});
const first=asyncManager.select(4096),second=asyncManager.select(2048);slow[2]();slow[3]();await second;slow[0]();slow[1]();await first;assert.equal(applied.at(-1),2048);assert.ok(disposals.includes('earth-4096.jpg'));
function jpegDims(buf){let i=2;while(i<buf.length){if(buf[i++]!==255)throw Error('JPEG marker');let m=buf[i++];while(m===255)m=buf[i++];if(m===0xc0||m===0xc2)return [buf.readUInt16BE(i+5),buf.readUInt16BE(i+3)];i+=buf.readUInt16BE(i);}throw Error('JPEG size');}
function pngRgb(buf){
 const w=buf.readUInt32BE(16),h=buf.readUInt32BE(20);assert.equal(buf[24],8);assert.equal(buf[25],2);let i=8,parts=[];
 while(i<buf.length){const n=buf.readUInt32BE(i),t=buf.toString('ascii',i+4,i+8);if(t==='IDAT')parts.push(buf.subarray(i+8,i+8+n));i+=n+12;}
 const raw=inflateSync(Buffer.concat(parts)),stride=w*3,out=Buffer.alloc(w*h*3);
 const paeth=(a,b,c)=>{const p=a+b-c,aa=Math.abs(p-a),bb=Math.abs(p-b),cc=Math.abs(p-c);return aa<=bb&&aa<=cc?a:bb<=cc?b:c;};
 for(let y=0;y<h;y++){const f=raw[y*(stride+1)];for(let x=0;x<stride;x++){const k=y*stride+x,a=x>=3?out[k-3]:0,b=y?out[k-stride]:0,c=y&&x>=3?out[k-stride-3]:0;out[k]=(raw[y*(stride+1)+x+1]+(f===1?a:f===2?b:f===3?Math.floor((a+b)/2):f===4?paeth(a,b,c):0))&255;}}
 return {w,h,out,sample(lat,lon){const u=ll2uv(lat,lon);return out[(Math.min(h-1,Math.floor((1-u[1])*h))*w+Math.min(w-1,Math.floor(u[0]*w)))*3];}};
}
let size=0;
for(const width of [2048,4096]){const files=mapFiles(width),a=readFileSync(new URL(files.color)),b=readFileSync(new URL(files.mask));size+=a.length+b.length;assert.deepEqual(jpegDims(a),[width,width/2]);const mask=pngRgb(b);assert.deepEqual([mask.w,mask.h],[width/2,width/4]);
 for(const [lat,lon] of [[-15,-48],[40,-76],[60,10],[30,31],[22,77],[32,105],[-24,135],[-85,0]])assert.ok(mask.sample(lat,lon)<55,`land ${lat},${lon}`);
 for(const [lat,lon] of [[0,-140],[0,0],[85,0],[41,51],[-30,-130],[65,-170]])assert.ok(mask.sample(lat,lon)>200,`water ${lat},${lon}`);
 let seam=0;for(let y=0;y<mask.h;y++)seam+=Math.abs(mask.out[y*mask.w*3]-mask.out[(y*mask.w+mask.w-1)*3]);assert.ok(seam/mask.h<10);
}
assert.ok(size<2.5e6);assert.ok(sphere.index.count/3<32000);
console.log('Natural Earth: verified dimensions, coastline/land/lake coordinates, dateline and poles, 3D UV alignment, adaptive DPR and map resolution, budget, visible marker geometry, route radius, label collision, loader fallback and race safety.');

const {createGlobe}=await import('../src/render/globe.js');
const {newGame}=await import('../src/sim/state0.js');
class Element {
 constructor(kind){this.kind=kind;this.style={};this.children=[];this.width=0;this.height=0;this.clientWidth=1280;this.clientHeight=720;this.ownerDocument=this;this.classList={add(){}};this.offsetWidth=100;this.offsetHeight=22;}
 addEventListener(){} removeEventListener(){} appendChild(el){this.children.push(el);return el;} append(){} set innerHTML(v){this.children=[];} set textContent(v){this._text=v;} get textContent(){return this._text||'';}
 getBoundingClientRect(){return {left:0,top:0,width:1280,height:720};}
 getContext(){return {beginPath(){},lineTo(){},moveTo(){},closePath(){},fill(){},drawImage(){},getImageData:(x,y,w,h)=>({data:new Uint8Array(w*h*4)})};}
}
globalThis.document={body:new Element('body'),createElement:k=>new Element(k)};
const orig=THREE.TextureLoader.prototype.loadAsync;THREE.TextureLoader.prototype.loadAsync=async url=>{const n=url.includes('4096')?4096:url.includes('2048')?2048:1024;return new THREE.Texture({width:n,height:n/2});};
const S=newGame({mode:'sandbox',seed:7}),renders=[],renderer={domElement:new Element('canvas'),capabilities:{maxTextureSize:4096,getMaxAnisotropy:()=>8},render(scene,cam){scene.updateMatrixWorld(true);cam.updateMatrixWorld(true);renders.push(scene);}};
const globe=createGlobe(renderer,()=>S);
globe.resize(1920,1080,'alto',1.5);globe.refresh();await new Promise(r=>setTimeout(r,0));globe.frame(0,0);
assert.ok(renders.length);const scene=renders[0],planet=scene.children[0].children[0];assert.equal(planet.material.uniforms.hd.value,1);assert.equal(planet.material.uniforms.tA.value.image.width,4096);
assert.ok(document.body.children[0].children[0].textContent.includes('Natural Earth'));
const camera=globe.camera;camera.position.copy(ll2v(-23,-47,3.6));camera.lookAt(0,0,0);camera.updateMatrixWorld(true);globe.frame(0,0);
const pick=globe.pick(new THREE.Vector2(0,0));assert.ok(pick?.kind==='region'||pick?.kind==='site');
const saved=camera.position.clone();globe.frame(0,0);assert.ok(camera.position.distanceTo(saved)<1e-8);
globe.hide();assert.equal(document.body.children[0].style.display,'none');
globe.resize(390,844,'baixo',1.1);globe.refresh();await new Promise(r=>setTimeout(r,0));globe.frame(0,0);assert.equal(planet.material.uniforms.tA.value.image.width,2048);
THREE.TextureLoader.prototype.loadAsync=orig;
console.log('Actual createGlobe/OrbitControls scene: HD texture applied, region picked, pause preserved, hide/reopen and mobile downgrade exercised.');
