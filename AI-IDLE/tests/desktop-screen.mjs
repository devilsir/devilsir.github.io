import assert from 'node:assert/strict';
import {createRequire,registerHooks} from 'node:module';
import {desktopFrame,desktopGroup,desktopAnimationRate,createDesktopRenderer,drawDesktop,DESKTOP_W,DESKTOP_H,DESKTOP_GROUPS,DESKTOP_STAGES,DESKTOP_HZ} from '../src/render/desktop-screen.js';
import {monitorTask,monitorDepartment,WORKFLOW_VARIANTS,DEPARTMENT_SCREEN} from '../src/render/workflow-screen.js';
const require=createRequire(import.meta.url);
let realCanvas=null;if(process.env.AI_IDLE_REAL_CANVAS==='1')try{realCanvas=require('@napi-rs/canvas').createCanvas;}catch{}
assert.equal(DESKTOP_GROUPS,3);assert.equal(DESKTOP_STAGES,12);assert.equal(DESKTOP_HZ,8);
assert.equal(desktopAnimationRate(0),0);assert.equal(desktopAnimationRate(1),1);assert.equal(desktopAnimationRate(4),2);assert.equal(desktopAnimationRate(48),3);
for(let stage=1;stage<=11;stage++)for(let g=0;g<3;g++){
 const frames=Array.from({length:384},(_,i)=>desktopFrame(stage,g,i*.125));
 assert.ok(frames.every(f=>f.cursor[0]>=0&&f.cursor[0]<DESKTOP_W&&f.cursor[1]>=0&&f.cursor[1]<DESKTOP_H));
 assert.ok(new Set(frames.map(f=>f.cursor.join(','))).size>=10);
 assert.ok(frames.some(f=>f.dialog));assert.ok(frames.some(f=>f.menu));assert.ok(frames.some(f=>f.action==='click'));
 assert.equal(new Set(frames.map(f=>f.variant)).size,6);
 assert.equal(desktopGroup(g),g);
}
assert.notEqual(desktopFrame(2,0,.1).tabIndex,desktopFrame(2,0,.9).tabIndex);
assert.equal(desktopFrame(2,0,3).action,'type');assert.ok(desktopFrame(2,0,4).typing>desktopFrame(2,0,2).typing);
assert.ok(Array.from({length:48},(_,i)=>desktopFrame(1,0,i+.9)).some(f=>f.action==='drag'));
assert.equal(new Set(Array.from({length:3},(_,i)=>desktopFrame(2,i,2).os)).size,3);
assert.equal(new Set(Object.keys(DEPARTMENT_SCREEN).map(d=>desktopFrame(monitorDepartment(d,true).stage,0,2).mode)).size,7);
assert.equal(monitorTask({st:2,u:[1,1,1],left:[0,0,.5]}).stage,3);
assert.equal(desktopFrame(0,0,200).mode,'lock');
const makeMock=()=>{const ops=[];const ctx={ops,fillRect(...a){ops.push(['rect',this.fillStyle,...a])},fillText(...a){ops.push(['text',this.fillStyle,...a])},beginPath(){},moveTo(){},lineTo(){},arc(){},fill(){},stroke(){},closePath(){},getImageData(){return {data:new Uint8ClampedArray(DESKTOP_W*DESKTOP_H*4)}}};return {getContext(){return ctx},ctx};};
const mock=makeMock(),actions=[];
const atlas=createDesktopRenderer({canvas:mock,upload:(layer,data)=>{assert.equal(data.length,DESKTOP_W*DESKTOP_H*4);actions.push(layer);}});
assert.equal(atlas.render(0,{paused:true}),3);assert.equal(atlas.render(.5,{paused:true,stages:[2]}),0);assert.equal(atlas.elapsed,0);
assert.equal(atlas.render(.15,{stages:[2]}),3);assert.deepEqual(actions.slice(-3),[6,7,8]);assert.equal(atlas.render(.01,{stages:[2]}),0);
assert.equal(atlas.render(.2,{stages:[2,5]}),6);
const beforeTime=atlas.elapsed;atlas.render(10,{reduce:true,stages:[2,5]});assert.equal(atlas.elapsed,beforeTime);
assert.equal(atlas.render(1,{reduce:true,stages:[2,5]}),0);
assert.equal(atlas.render(.2,{stages:[2,5],speed:48}),6);assert.ok(Math.abs(atlas.elapsed-beforeTime-.6)<1e-9);
const textOps=(f)=>{const c=makeMock();drawDesktop(c.ctx,f);return c.ctx.ops.filter(o=>o[0]==='text').map(o=>o[2]);};
assert.ok(textOps(desktopFrame(2,0,4.5)).some(s=>s.includes('import')));
assert.ok(!textOps(desktopFrame(2,0,1)).some(s=>s.includes('import')));
assert.ok(textOps(desktopFrame(11,0,4.8)).some(s=>s.includes('verificamos')));
assert.ok(textOps(desktopFrame(5,0,2)).includes('Valor'));
for(let i=0;i<4;i++)assert.equal(WORKFLOW_VARIANTS[i].length,6);
if(realCanvas){
 const {createHash}=await import('node:crypto'),canvas=realCanvas(DESKTOP_W,DESKTOP_H),ctx=canvas.getContext('2d');
 const hashes=new Set();for(const stage of [0,1,2,3,4,5,6,7,8,9,10,11])for(let group=0;group<3;group++)for(const t of [1.1,3.2,5.4,7.7]){
  drawDesktop(ctx,desktopFrame(stage,group,t));
  const pixels=ctx.getImageData(0,0,DESKTOP_W,DESKTOP_H).data;assert.ok(pixels.some((x,i)=>i%4!==3&&x!==0));hashes.add(createHash('sha1').update(pixels).digest('hex'));
 }
 assert.ok(hashes.size>120,'real canvas distinct frames');
 console.log('Canvas real: '+hashes.size+' quadros pixel-distinct.');
}
console.log('Desktop role/stage/OS, cursor, click, drag, typing, menus, pause, low update cadence and speed: passed');
