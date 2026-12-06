/* Registered module: personalized-avatar-art
 * Sprite compositor and pose data adapted from Provador da Nia.
 */
(function(initialize) {
  if (window.VoicesModules) window.VoicesModules.define("personalized-avatar-art", initialize);
  else if (window.VOICES_MODULE_MODE) throw new Error("Module loader is missing");
  else initialize();
})(function() {
"use strict";
const localArt="assets/characters/renewed/nia-base.webp";
const localHeadArt="assets/salon/personalizado/cabelos-e-acessorios.webp";
const localHairDesign="assets/salon/personalizado/penteados.webp";
const localReferenceHeadwear="assets/salon/personalizado/aderecos-referencias.webp";
const localTextiles="assets/salon/personalizado/tecidos.webp";
const localReferenceTextiles="assets/salon/personalizado/tecidos-referencias.webp";


const wardrobeTops={
 tee:{color:[100,143,116],neck:"crew",sleeve:.40},
 oxford:{color:[116,154,176],neck:"collar",sleeve:.47},
 tank:{color:[71,103,152],neck:"scoop",sleeve:.05},
 crop:{color:[183,105,131],neck:"square",sleeve:.37,crop:true},
 workout:{color:[77,145,139],neck:"sport",sleeve:.07,crop:true},
 ankaraShirt:{color:[33,94,103],neck:"collar",sleeve:.49,print:0},
 wovenTunic:{color:[124,65,54],neck:"tunic",sleeve:.61},
 floralBodice:{color:[42,100,100],neck:"square",sleeve:.05,print:3},
 wrapBodice:{color:[139,68,94],neck:"wrap",sleeve:.43},
 ankaraBodice:{color:[29,91,101],neck:"square",sleeve:.36,print:0},
 longBodice:{color:[130,59,84],neck:"scoop",sleeve:.06,print:1},
 refBlackTunic:{color:[38,35,42],neck:"crew",sleeve:.85,panel:4,cuff:4},
 refCape:{color:[34,31,38],neck:"scoop",sleeve:.63,panel:4,armShape:"cape"},
 refOchreTail:{color:[161,86,29],neck:"stand",sleeve:.85,tailored:true,cuff:5},
 refGoldBodice:{color:[177,95,30],neck:"wideSquare",sleeve:.85,armShape:"structured",chestTrim:5,cuff:5},
 refRedTunic:{color:[156,24,31],neck:"stand",sleeve:.85,panel:9},
 refShellBodice:{color:[28,54,47],neck:"crew",sleeve:.05,print:6},
 refPrintTop:{color:[105,57,52],neck:"off",sleeve:.45,crop:true,print:7},
 refCubeBodice:{color:[170,100,39],neck:"off",sleeve:.83,armShape:"bell",print:8}
};

const wardrobeBottoms={
 leggings:{color:[57,59,85],sport:true},
 cycleShort:{color:[69,63,91],hem:99,sport:true},
 ankaraSkirt:{color:[103,57,74],hem:105,skirt:true,wrap:true,print:1,spread:1.02,band:true},
 refBlackPants:{color:[32,29,35],formal:true},
 refOchrePants:{color:[155,79,22],formal:true},
 refRedPants:{color:[147,24,32],formal:true}
};

const wardrobeLooks={
 training:{top:"workout",bottom:"leggings"},
 wovenSet:{top:"wovenTunic",bottom:"chino"},
 sundress:{top:"floralBodice",skirt:{hem:103,spread:1.10,print:3,band:true}},
 wrapDress:{top:"wrapBodice",skirt:{hem:105,spread:.99,wrap:true,band:true}},
 ankaraMidi:{top:"ankaraBodice",skirt:{hem:107,spread:1.15,print:0,band:true}},
 ankaraMaxi:{top:"longBodice",skirt:{hem:113,spread:1.22,print:1,band:true}},
 refBlackSet:{top:"refBlackTunic",bottom:"refBlackPants",drape:{hem:99,spread:.78,start:83,shape:"tunic",panel:4}},
 refBlackDress:{top:"refCape",skirt:{hem:116,spread:1.06,start:81,shape:"column"}},
 refOchreSet:{top:"refOchreTail",bottom:"refOchrePants",drape:{hem:101,spread:.75,start:83,shape:"tailored"}},
 refGoldDress:{top:"refGoldBodice",skirt:{hem:117,spread:.72,start:82,shape:"fitted",trim:5}},
 refRedSet:{top:"refRedTunic",bottom:"refRedPants",drape:{hem:98,spread:.80,start:83,shape:"tunic",panel:9}},
 refShellDress:{top:"refShellBodice",skirt:{hem:114,spread:1.02,start:83,shape:"column",print:6}},
 refPrintSet:{top:"refPrintTop",skirt:{hem:115,spread:1.17,start:86,print:7,band:true}},
 refCubeDress:{top:"refCubeBodice",skirt:{hem:118,spread:1.30,start:81,print:8,shape:"gathered",band:true,sash:true}}
};

// Shoulder and hand centres in the source atlas. The hand centre tracks the
// bent and lifted sleeves during the walk, reading and celebration poses.
const wardrobeHands=[
 [[45,94,83,94],[50,84,83,92],[51,83,84,92],[47,92,84,93]],
 [[46,89,74,90],[44,86,76,90],[45,85,80,89],[46,89,73,92]],
 [[50,91,79,90],[49,89,82,85],[50,89,81,89],[51,92,79,89]],
 [[43,93,82,93],[44,92,83,90],[45,90,83,91],[44,92,83,93]],
 [[47,86,81,86],[49,76,78,86],[50,78,79,83],[43,93,83,93]],
 [[48,75,81,75],[31,48,82,75],[30,53,99,53],[35,58,98,55]]
];

const wardrobeElbows=[
 [[46,81,81,82],[43,80,81,81],[43,79,82,81],[44,81,82,82]],
 [[49,80,71,79],[48,78,71,79],[49,78,75,79],[49,80,70,81]],
 [[53,81,76,80],[53,79,78,78],[54,80,77,80],[55,81,76,80]],
 [[46,81,81,81],[46,82,81,80],[46,80,81,82],[46,81,81,82]],
 [[42,80,85,80],[43,82,85,82],[43,83,85,80],[46,82,82,82]],
 [[43,81,85,81],[39,59,86,82],[41,66,89,66],[42,69,90,67]]
];

function skinAxis(x,y,toX,toY,startWidth,endWidth,curve=0){
 const dx=toX-x,dy=toY-y,length=Math.hypot(dx,dy);
 return {x,y,ux:dx/length,uy:dy/length,length,startWidth,endWidth,curve};
}

function sampleWrist(px,x,y){
 let r=0,k=0,b=0,count=0;
 for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){
   const i=((y+dy)*N+x+dx)*4,red=px[i],green=px[i+1],blue=px[i+2];
   if(px[i+3]<210||red-green<23||green-blue<12||red<85||red>220)continue;
   r+=red;k+=green;b+=blue;count++;
 }
 return count?[r/count,k/count,b/count]:[163,103,66];
}

function wristContact(px,axis){
 for(let distance=axis.length*.18;distance<=axis.length;distance+=.65){
   let count=0;
   for(let across=-1;across<=1;across++){
     const x=Math.round(axis.x+axis.ux*distance-axis.uy*across);
     const y=Math.round(axis.y+axis.uy*distance+axis.ux*across);
     const i=(y*N+x)*4,r=px[i],k=px[i+1],b=px[i+2];
     if(px[i+3]>160&&r>85&&r-k>21&&k-b>10)count++;
   }
   if(count>=2)return distance;
 }
 return axis.length*.68;
}

const wardrobeTextiles=[];
async function textileTiles(src,columns,rows,sizes){
 const image=new Image();
 image.src=src;
 await image.decode();
 const width=image.width/columns,height=image.height/rows;
 return sizes.map((size,i)=>{
   const tile=Object.assign(document.createElement("canvas"),{width:size,height:size});
   const g=tile.getContext("2d");
   g.imageSmoothingQuality="high";
   g.drawImage(image,i%columns*width,Math.floor(i/columns)*height,width,height,0,0,size,size);
   return {tile,size,pixels:g.getImageData(0,0,size,size).data};
 });
}
async function loadWardrobeTextiles(){
 const groups=await Promise.all([
   textileTiles(typeof localTextiles==="undefined"?"assets/tecidos.webp":localTextiles,2,2,[32,32,24,32]),
   textileTiles(typeof localReferenceTextiles==="undefined"?"assets/tecidos-referencias.webp":localReferenceTextiles,3,2,[38,36,29,26,25,34])
 ]);
 wardrobeTextiles.splice(0,wardrobeTextiles.length,...groups.flat());
}

function wardrobeFit(top,look,cut,d,f,row,fabric,px){
 const side=d===1||d===2, turn=d===1?-1:d===2?1:0, back=d===3;
 const center=d===1?59:d===2?69:64;
 const rise=row===5?[0,0,4,1][f]:row===4&&f===2?1:0;
 const shoulderY=70+rise;
 const waist=jacketHem[d][f]+(row===4&&f===0?1:0)+(row===5&&f===2?2:0);
 const hand=wardrobeHands[row][f],elbows=wardrobeElbows[row][f];
 const shoulders=d===1?[52,66]:d===2?[62,76]:[49,79];
 const arms=shoulders.map((x,i)=>{
   const y=shoulderY-(side&&i===(d===1?1:0)?1:0);
   const hx=hand[2*i],hy=hand[2*i+1],ex=elbows[2*i],ey=elbows[2*i+1];
   const dx=hx-x,dy=hy-y;
   const far=side&&i!==(d===1?1:0),width=side?(far?4.50:7.15):6.1;
   const shoulderWidth=side?(far?4.10:5.85):width*.98;
   const elbowWidth=side?(far?3.58:4.68):width*.82;
   const wristWidth=side?(far?3.00:3.46):Math.max(3.2,width*.65);
   const upper=skinAxis(x,y,ex,ey,shoulderWidth,elbowWidth,side?(far ? .25 : .51):0);
   const lower=skinAxis(ex,ey,hx,hy,elbowWidth+.12,wristWidth,side?(far ? .27 : .51):0);
   const wrist=side||top.sleeve<.70?wristContact(px,lower):null;
   return {x,y,dx,dy,width,length:dx*dx+dy*dy,hx,hy,ex,ey,upper,lower,wrist,far,tone:sampleWrist(px,hx,hy)};
 });
 return {top,side,turn,back,center,shoulderY,waist,arms,gesture:row>=4,
   color:fabric||top.color,tint:fabric,highWaist:top.crop&&cut?.sport?cut.color:null,
   bodice:Boolean(look?.skirt||look?.drape),marks:new Uint8Array(N*N)};
}

function wardrobeArm(fit,x,y){
 let segment=null,lowest=Infinity;
 for(const arm of fit.arms){
   const t=((x-arm.x)*arm.dx+(y-arm.y)*arm.dy)/arm.length;
   if(t<-.31||t>1.04)continue;
   const p=clamp(t,0,1);
   const distance=Math.hypot(x-arm.x-p*arm.dx,y-arm.y-p*arm.dy);
   const radius=arm.width-(t>0.56?1.25:0);
   if(distance<=radius&&distance<lowest){
     lowest=distance;segment={t,edge:distance/radius,arm};
   }
 }
 // In the reading and celebration poses the bent elbow can project past
 // the straight shoulder-to-hand line. Use the two skin axes for that area.
 if(!segment&&fit.gesture){
   for(const arm of fit.arms){
     const upper=armSurface(arm.upper,x,y),lower=armSurface(arm.lower,x,y);
     const forearm=lower.distance<upper.distance, surface=forearm?lower:upper;
     const t=forearm ? .54+surface.t*.46 : surface.t*.54;
     const exposedOutline=fit.top.sleeve<.10&&Math.abs(x-fit.center)>14;
     const reach=exposedOutline?2.45:.92;
     if(surface.distance<reach&&surface.distance<lowest&&t>fit.top.sleeve+.08){
       lowest=surface.distance;
       segment={t,edge:Math.abs(surface.edge),arm};
     }
   }
 }
 return segment;
}

function armSurface(segment,x,y){
 const dx=x-segment.x,dy=y-segment.y;
 const p=(dx*segment.ux+dy*segment.uy)/segment.length,t=clamp(p,0,1);
 const across=dy*segment.ux-dx*segment.uy;
 const radius=segment.startWidth+(segment.endWidth-segment.startWidth)*t+segment.curve*Math.sin(Math.PI*t);
 const edge=across/radius;
 const distance=Math.hypot(edge,(p-t)*segment.length/radius);
 return {t,edge,distance,lightSide:segment.uy*.37};
}

function profileSkinArm(fit,x,y){
 const facing=(x-fit.center)*fit.turn;
 let result=null, nearest=Infinity;
 for(const arm of fit.arms){
   if(arm.far?facing<4.8:facing>2.0)continue;
   if(y<arm.y-5.2||y>arm.hy+1.2)continue;
   const upper=armSurface(arm.upper,x,y),lower=armSurface(arm.lower,x,y);
   const belowElbow=lower.distance<upper.distance;
   const surface=belowElbow?lower:upper;
   const t=belowElbow ? .53+surface.t*.47 : surface.t*.53;
   const outsideTorso=facing < -10.5||facing>10.5;
   const reach=outsideTorso?2.15:1.13;
   const score=surface.distance+(arm.far ? .10 : 0);
   if(surface.distance<reach&&score<nearest){
     const wristDistance=lower.t*arm.lower.length-arm.wrist;
     const wristJoin=wristDistance>-2.85&&wristDistance<1.45&&Math.abs(lower.edge)<.95&&lower.distance<1.02;
     nearest=score;result={arm,surface,t,outsideTorso,wristJoin,wristEdge:lower.edge};
   }
 }
 return result;
}

function finishExposedWrists(body,px,fit,reading){
 if(fit.top.sleeve>=.70)return;
 const bits=body.data;
 for(const arm of fit.arms){
   const axis=arm.lower,wx=axis.x+axis.ux*arm.wrist,wy=axis.y+axis.uy*arm.wrist;
   const sleeveEnd=fit.top.sleeve*Math.hypot(arm.dx,arm.dy);
   const bareBefore=fit.gesture?3.7:clamp(Math.hypot(wx-arm.x,wy-arm.y)-sleeveEnd-.3,2.9,5.4);
   for(let y=Math.floor(wy)-9;y<=Math.ceil(wy)+9;y++)for(let x=Math.floor(wx)-9;x<=Math.ceil(wx)+9;x++){
     const dx=x-wx,dy=y-wy;
     const along=dx*axis.ux+dy*axis.uy,radiusOffset=dy*axis.ux-dx*axis.uy;
     if(along < -bareBefore||along>4.6)continue;
     const width=axis.endWidth+.45+clamp(-along-1,0,4)*.32+clamp(along-.4,0,4)*.31;
     const edge=Math.abs(radiusOffset)/width;
     if(edge>1.32)continue;
     const i=(y*N+x)*4,nr=px[i],ng=px[i+1],nb=px[i+2],nativeAlpha=px[i+3];
     if(nativeAlpha<36||reading&&nb>ng+4&&ng>nr+4&&ng>48)continue;
     const r=bits[i],k=bits[i+1],b=bits[i+2];
     const skin=r-k>18&&k-b>9&&r>69;
     const nativeSkin=nr-ng>18&&ng-nb>9&&nr>69;
     // The lower sleeve and skin share some dark pixels in the source art.
     // When a sleeve is still visible, only bridge the former seam at the wrist.
     const seam=ng<106&&along>=-2.6&&along<=2.25;
     if(!skin&&!nativeSkin&&!seam)continue;
     const silhouette=px[i-1]<100||px[i+7]<100||px[i-4*N+3]<100||px[i+4*N+3]<100;
     const outward=(x-fit.center)*(x-wx)>0;
     if(edge>1.07&&!(skin&&silhouette&&outward))continue;
     const grade=clamp((along+bareBefore)/1.45,0,1)*clamp((4.6-along)/2.1,0,1);
     const shade=9*Math.exp(-((radiusOffset/width-.14)**2/.36))-
       6-Math.max(0,edge-.30)*36-(arm.far?5:0);
     const tone=fashionTone(arm.tone,shade);
     const fade=grade*clamp((1.13-edge)*4,0,1);
     const mix=skin?fade*(.52+.48*clamp((arm.tone[0]-r-10)/42,0,1)):fade;
     for(let c=0;c<3;c++)bits[i+c]+=(tone[c]-bits[i+c])*mix;
     if(outward&&silhouette){
       // Round the outer wrist before the palm widens, without cutting a
       // dark stripe through the join or removing its original contour ink.
       const cover=clamp((1.31-edge)*3.55,0,1);
       bits[i+3]+=(nativeAlpha*cover-bits[i+3])*grade*.83;
     }else if(edge<.82&&seam){
       bits[i+3]+=(nativeAlpha-bits[i+3])*fade;
     }
   }
 }
}

function wardrobeArmSkin(arm,x,y,sourceLight,alpha,silhouette,sleeveless,shapeOutline,profileOutline){
 const upper=armSurface(arm.upper,x,y),lower=armSurface(arm.lower,x,y);
 const forearm=lower.distance<upper.distance;
 const surface=forearm?lower:upper, u=surface.edge;
 const elbowD=(x-arm.ex)**2+(y-arm.ey)**2;
 const elbow=Math.exp(-elbowD/10);
 const highlight=22*Math.exp(-((u-surface.lightSide)**2/.32));
 const shoulder=sleeveless&&!forearm?10*Math.exp(-((surface.t-.24)**2/.065+u*u*.8)):0;
 const ridge=forearm?6*Math.sin(Math.PI*surface.t):0;
 const flex=clamp(1-(arm.upper.ux*arm.lower.ux+arm.upper.uy*arm.lower.uy),0,1);
 const foldSide=arm.upper.ux*arm.lower.uy-arm.upper.uy*arm.lower.ux<0?-1:1;
 const crease=forearm?7*flex*Math.exp(-((surface.t-.13)**2/.018+(u-foldSide*.32)**2/.20)):0;
 const elbowFold=elbow*(forearm?-9:-4)-crease;
 const outline=Math.max(0,Math.abs(u)-.50)*26+(silhouette?8:0);
 const underSleeve=sleeveless?0:!forearm?7*clamp(1-surface.t*.90,0,1):0;
 const sourceShade=clamp((sourceLight-71)*(profileOutline ? .09 : .20),-13,9);
 const wristBlend=forearm?clamp((surface.t-.50)*1.72,0,.82):0;
 const shade=(highlight+shoulder+ridge+elbowFold-outline-underSleeve+sourceShade)*(1-wristBlend*.62)-
    (arm.far?8:0);
 const base=[158,99,62].map((v,i)=>v+(arm.tone[i]-v)*(.48+wristBlend*.5));
 const [r,k,b]=fashionTone(base,shade);
 const warmth=elbow*3.5+Math.max(0,highlight-12)*.11;
 // Reduce the former sleeve's bulge only along the external contour.
 const trim=silhouette?clamp((surface.distance-(forearm ? .93 : 1.02))*.79,0,.53):0;
 const coverage=profileOutline?clamp((1.25-surface.distance)*4.3,0,1):
    shapeOutline?clamp((1.47-surface.distance)*2.6,0,1):1-trim;
 return [r+warmth,k,b-warmth*.6,alpha*coverage];
}

function wardrobeTorsoSkin(fit,offset,y,value,neckline){
 const span=fit.side?9:13,u=offset/span;
 const edges=Math.max(0,Math.abs(u)-.34)*21;
 if(neckline){
   const dy=y-fit.shoulderY;
   const underChin=13*clamp((2-dy)/6,0,1);
   const collarbones=10*Math.exp(-((Math.abs(offset)-4.7)**2/12+(dy-.65)**2/2.6));
   return fashionTone([165,104,67],collarbones-underChin-edges+clamp((value-83)*.13,-7,8));
 }
 const y0=fit.waist-5;
 const underHem=15*clamp((y0+2.2-y)/2.8,0,1);
 const light=13*Math.exp(-((u+.23)**2/.34));
 return fashionTone([162,102,65],light-underHem-edges+clamp((value-74)*.15,-8,8));
}

function wardrobeLegSkin(pose,y,d,raw,garmentHem,alpha,fitted){
 const u=pose.u,edge=Math.abs(u);
 const lightSide=d===1?-.27:d===2 ? .23 : -.22;
 const ankle=Math.max(0,pose.ankleY-y);
 const calfT=clamp((y-pose.kneeY)/Math.max(2.5,pose.ankleY-pose.kneeY),0,1);
 const shin=23*Math.exp(-((u-lightSide)**2/.24))*(.65+.35*Math.sin(Math.PI*calfT));
 const knee=Math.exp(-((y-pose.kneeY)**2/4.6+(u-lightSide)**2/.38));
 const calf=11*Math.exp(-((calfT-.40)**2/.09+(u+lightSide*.45)**2/.38));
 const kneeCrease=Math.exp(-((y-pose.kneeY-1.1)**2/2+(u-lightSide)**2/.30));
 const bend=(d===3?4:7)*knee-(d===3?6:4)*kneeCrease;
 const cuff=clamp(1-(y-Math.min(garmentHem,pose.ankleY-2.1))/2.8,0,1)*10;
 const shoe=clamp((2.4-ankle)/2.4,0,1)*10;
 const sourceShade=clamp((raw-45)*.18,-8,7.5);
 const contour=Math.max(0,edge-.48)*31+(raw<23?8:0);
 const shade=shin+calf+bend+sourceShade-cuff-shoe-contour-pose.dim;
 const [r,k,b]=fashionTone([156,99,63],shade);
 const coverage=fitted?clamp((1.11-edge)*pose.radius+.32,0,1):
   ankle>2.2?clamp(1-(edge-1.16)*2.5,.30,1):1;
 return [r+knee*4,k,b-knee*3,alpha*coverage];
}

function textileTone(index,x,y,shade,tint){
 const {pixels,size}=wardrobeTextiles[index];
 const u=((x%size)+size)%size,v=((y%size)+size)%size;
 const i=(v*size+u)*4;
 return [0,1,2].map((c)=>clamp(pixels[i+c]*(tint ? .67 : .92)+(tint?tint[c]*.33:0)+shade,0,255));
}

function paintTextile(g,index,left,top,right,bottom,tint){
 const {tile,size}=wardrobeTextiles[index];
 for(let y=top;y<bottom;y+=size)for(let x=left;x<right;x+=size)g.drawImage(tile,x,y);
 if(tint){
   g.fillStyle="rgba("+tint.join(",")+",.27)";
   g.fillRect(left,top,right-left,bottom-top);
 }
}

function referenceTrim(g,index,x,y,w,h){
 const {tile,size}=wardrobeTextiles[index];
 const crop=index===5?[0,.06,1,.52]:index===9?[.22,0,.35,1]:[.10,0,.80,1];
 g.drawImage(tile,crop[0]*size,crop[1]*size,crop[2]*size,crop[3]*size,x,y,w,h);
}

function referencePanel(g,index,x,top,bottom,side,taper=false){
 const width=(index===9?4.3:6.5)*(side?.74:1),foot=taper?width*.58:width;
 g.save();
 g.beginPath();g.moveTo(x-width,top);g.lineTo(x+width,top);
 g.lineTo(x+foot,bottom);g.quadraticCurveTo(x,bottom+2,x-foot,bottom);g.closePath();g.clip();
 for(let y=top;y<bottom+1;y+=12)referenceTrim(g,index,x-width,y,width*2,12);
 g.restore();
}

function wardrobePixel(fit,body,px,i,x,y,r,k,b,alpha,jacket,raised,reading){
 if(y<42||y>(fit.top.sleeve<.10?97:92)||x<21||x>105)return;
 const {center,shoulderY,waist,top,side,back,turn}=fit;
 const offset=x-center, chest=Math.abs(offset)<(side?13:17);
 const arm=wardrobeArm(fit,x,y);
 const profile=side?profileSkinArm(fit,x,y):null;
 const skin=r-k>20&&k-b>11&&r>73&&r<210;
 const nearHand=fit.arms.some(({hx,hy})=>Math.abs(x-hx)<9&&Math.abs(y-hy)<8.5);
 const book=reading&&y>=66&&b>k+4&&k>r+4&&k>48;
 const teeColor=r>=123&&k>=92&&k>b+16;
 const value=.25*r+.60*k+.15*b;
 const silhouette=px[i-1]<125||px[i+7]<125||px[i-4*N+3]<125||px[i+4*N+3]<125;
 if(book)return;
 const sleeveless=top.sleeve<.10;
 if(top.sleeve>=.70&&profile?.wristJoin&&profile.t>top.sleeve+.05&&nearHand&&alpha>148&&value<101&&
    (!silhouette||Math.abs(profile.wristEdge)<.55)&&(!skin||r<145)){
   // The old cuff leaves a dark line at the join. Retain the outside ink
   // and grade the inside into the actual palm colour for this pose.
   const light=10*Math.exp(-((profile.wristEdge-.11)**2/.35));
   const shade=light-6-Math.max(0,Math.abs(profile.wristEdge)-.45)*19;
   body.data.set(fashionTone(profile.arm.tone,shade),i);
   return;
 }
 if(skin&&(y<shoulderY+2||nearHand))return;
 const undershirt=!back&&chest&&y>=shoulderY-2&&y<=waist+(fit.gesture?2:0)&&
   (teeColor||!nearHand&&r>=100&&k>=76&&k>b+3);
 const jacketEdge=arm&&b>=r-1&&r>=k-3&&k<66&&
   (y>=shoulderY-6&&y<=waist+4||fit.gesture&&arm.t>.38);
 const wristShade=nearHand&&!silhouette&&(
   profile?profile.t>.72&&Math.abs(profile.surface.edge)<.80&&value<75:
   arm&&arm.t>.71&&arm.edge<.70&&value<49&&b>=k-5);
 const sleeveOutline=profile?.outsideTorso&&value<64&&b>=k-3&&profile.t>.20&&
    (silhouette||profile.surface.distance<1.14);
 const chestShadow=chest&&y>=shoulderY&&y<waist&&b>=r&&b>=k+4&&k<39;
 if(!jacket&&!raised&&!undershirt&&!jacketEdge&&!wristShade&&!sleeveOutline&&!chestShadow)return;
 const coreWidth=side?11:14;
 const outerArm=raised||Math.abs(offset)>coreWidth-3||fit.gesture&&arm?.t>.42&&arm.edge<.9;
 const profileExposed=profile&&(sleeveless||profile.t>top.sleeve+.025);
 const forearm=!undershirt&&(side?profileExposed:
   arm&&(outerArm||wristShade)&&(arm.t>top.sleeve||sleeveless));
 const neckOffset=offset-turn*4;
 const neck=top.neck;
 const neckline=!back&&chest&&y>=shoulderY-4&&(
    (neck==="scoop"&&y<=shoulderY+4-(neckOffset*neckOffset)*.12)||
    (neck==="square"&&Math.abs(neckOffset)<6.1&&y<=shoulderY+2)||
    (neck==="wideSquare"&&Math.abs(neckOffset)<(side?7.5:9.5)&&y<=shoulderY+2.3)||
    (neck==="stand"&&Math.abs(neckOffset)<3.8&&y<=shoulderY-1)||
    (neck==="sport"&&y<=shoulderY+1-(neckOffset*neckOffset)*.12)||
    (neck==="wrap"&&y<=shoulderY+5-Math.abs(neckOffset)*1.22));
 const offShoulder=neck==="off"&&!raised&&y>=shoulderY-4&&y<=shoulderY+1.9+Math.abs(offset)*.06;
 const midriff=top.crop&&chest&&!forearm&&y>=waist-5&&y<=waist+(fit.gesture?2:1);
 if(forearm||neckline||midriff||offShoulder){
   if(midriff&&fit.highWaist&&y>=waist-2){
     const edge=arm?Math.max(0,arm.edge-.57)*31:0;
     const depth=clamp((value-76)*.59,-29,20)-edge;
     body.data.set(fashionTone(fit.highWaist,-8+depth*.32),i);
   }else if(forearm){
     const shapeOutline=fit.gesture&&sleeveless&&Math.abs(offset)>14;
     const profileOutline=profile&&(profile.outsideTorso||silhouette&&(offset*turn<-6.5||offset*turn>8.3));
     const actualArm=side?profile.arm:arm.arm;
     body.data.set(wardrobeArmSkin(actualArm,x,y,value,alpha,silhouette,sleeveless,shapeOutline,profileOutline),i);
   }else{
     body.data.set(wardrobeTorsoSkin(fit,neckline?neckOffset:offset,y,value,neckline||offShoulder),i);
   }
   return;
 }

 const lit=5-Math.max(0,Math.abs(offset+(side?-turn*4:3))-2)*.95;
 const oldShade=undershirt?clamp((value-155)*.11,-9,8):clamp((value-76)*.53,-36,26);
 const shade=lit+oldShade-(y>=waist-2?9:0);
 const rgb=top.print===undefined?fashionTone(fit.color,shade):
    textileTone(top.print,x-center+32,y-shoulderY+32,shade,fit.tint);
 body.data.set(rgb,i);
 fit.marks[y*N+x]=alpha;
}

function drawWardrobeTop(g,fit){
 const layer=canvas(),art=layer.getContext("2d"),stencil=canvas(),mask=stencil.getContext("2d");
 const field=mask.createImageData(N,N);
 for(let k=0;k<fit.marks.length;k++)field.data[k*4+3]=fit.marks[k];
 mask.putImageData(field,0,0);
 const {center,turn,side,back,shoulderY:y,waist,top,color}=fit;
 const x=center+turn*4.5;
 const dark=fashionRGB(color,-41),border=fashionRGB(color,-23),light=fashionRGB(color,23);
 const edge=top.print===undefined?light:"#e6b16b";
 const neck=top.neck;
 art.lineCap="round";art.lineJoin="round";
 const seam=(pts,width,shade)=>{
   art.beginPath();art.moveTo(...pts[0]);for(const p of pts.slice(1))art.lineTo(...p);
   art.strokeStyle=shade;art.lineWidth=width;art.stroke();
 };
 const curved=(x1,y1,cx,cy,x2,y2,width,shade)=>{
   art.beginPath();art.moveTo(x1,y1);art.quadraticCurveTo(cx,cy,x2,y2);
   art.lineWidth=width;art.strokeStyle=shade;art.stroke();
 };
 const hem=top.crop?waist-5:waist-1;
 if(!fit.bodice){
   curved(center-13,hem-1,center,hem+1.2,center+13,hem-1,1.05,border);
 }
 if(neck==="tunic"){
   art.save();
   art.beginPath();art.moveTo(center-17,hem-3.0);art.quadraticCurveTo(center,hem-.9,center+17,hem-3.0);
   art.lineTo(center+17,hem-.35);art.quadraticCurveTo(center,hem+1.2,center-17,hem-.35);art.closePath();
   art.clip();paintTextile(art,2,center-19,hem-5,center+20,hem+3,null);
   art.restore();
 }
 if(!back&&top.panel!==undefined){
   const tunic=top.neck!=="scoop";
   referencePanel(art,top.panel,x,y-3,tunic?waist+1:y+15,side,!tunic);
   if(top.panel===4){
     for(const sign of [-1,1]){
       art.save();art.translate(x+sign*(side?4:6),y+2);art.rotate(-sign*.56);
       referenceTrim(art,4,-2,-6,4.1,10);
       art.restore();
     }
   }
   if(tunic&&top.panel===4){
     for(const yy of [y+1.2,y+5,y+8.8]){
       art.fillStyle="#24202a";art.beginPath();art.arc(x,yy,1.04,0,Math.PI*2);art.fill();
       art.fillStyle="#e2cdb3";art.fillRect(x-.24,yy-.33,.48,.57);
     }
   }
 }
 if(!back&&top.chestTrim!==undefined){
   referenceTrim(art,top.chestTrim,x-(side?8:12),y+2,side?16:24,4.9);
   curved(x-11,y+2,x,y+2.7,x+11,y+2,.66,"#f5cf84");
 }
 if(top.tailored){
   if(back)seam([[center,y-3],[center,waist]],.72,border);
   else{
     seam([[x-8,y+1],[x-5,y+7],[x+2,waist+.4]],1.3,dark);
     seam([[x-7.4,y+1],[x-4.2,y+7],[x+2.8,waist+.4]],.65,light);
     for(let n=0;n<3;n++){
       art.beginPath();art.arc(x-6+n*1.5,y+2.6+n*3.0,.91,0,Math.PI*2);
       art.fillStyle="#f2c578";art.fill();art.strokeStyle="#825129";art.lineWidth=.36;art.stroke();
     }
     if(!side){
       art.fillStyle="#eec378";art.beginPath();art.moveTo(x+5,y+6);art.lineTo(x+9,y+3.8);art.lineTo(x+12,y+6);art.fill();
     }
   }
 }
 if(back){
   if(neck==="off")curved(center-15,y+2,center,y+4,center+15,y+2,1.14,border);
   else curved(center-8,y-3,center,y+2,center+8,y-3,1.05,border);
   if(neck==="sport"){
     seam([[center-10,y-5],[center-4,y+2],[center,y+7],[center+4,y+2],[center+10,y-5]],1.1,edge);
     curved(center-14,y+9,center,y+12,center+14,y+9,1.35,border);
   }
 }else if(neck==="collar"){
   for(const k of side?[ -turn ]:[-1,1]){
     art.beginPath();art.moveTo(x+k*4,y-4);art.lineTo(x+k*9,y-1);
     art.lineTo(x+k*6,y+4.2);art.lineTo(x+k*.6,y);art.closePath();
     art.fillStyle=top.print===undefined?light:fashionRGB(color,17);art.fill();
     art.strokeStyle=border;art.lineWidth=.82;art.stroke();
   }
   seam([[x,y+1.5],[x-.2,y+9],[x+.25,waist-1.4]],1.45,border);
   art.fillStyle=top.print===undefined?"#f1e4d1":"#e3b970";
   for(const yy of [y+5,y+10,y+14])art.fillRect(x-.45,yy,.9,1.05);
   if(!side&&top.print===undefined){
     seam([[x+7,y+6],[x+12,y+6],[x+11,y+10.5],[x+8,y+11],[x+7,y+6]],.8,border);
   }
 }else if(neck==="tunic"){
   art.save();
   art.beginPath();art.moveTo(x-(side?4:7),y-3);art.lineTo(x-3,y+3);
   art.lineTo(x-3,hem-1);art.lineTo(x+3,hem-1);art.lineTo(x+3,y+3);
   art.lineTo(x+(side?4:7),y-3);art.lineTo(x+1.8,y+1.6);art.lineTo(x-1.8,y+1.6);art.closePath();art.clip();
   paintTextile(art,2,Math.round(x)-11,y-7,x+12,hem+1,null);
   art.restore();
   seam([[x-4,y+4],[x-4,hem-1],[x+4,hem-1],[x+4,y+4]],.75,"#e3b679");
 }else if(neck==="square"){
   seam([[x-7,y-3],[x-6,y+2.7],[x+6,y+2.7],[x+7,y-3]],1.15,edge);
   if(top.crop){
     for(let xx=center-10;xx<=center+11;xx+=3.4)seam([[xx,y+5],[xx-.25,hem-.4]],.62,border);
   }
 }else if(neck==="off"){
   curved(x-16,y+2.2,x,y+4.1,x+16,y+2.2,1.3,border);
   curved(x-15,y+3.1,x,y+4.3,x+15,y+3.1,.57,"#f6d2a0");
 }else if(neck==="wideSquare"){
   seam([[x-10,y-1],[x-9,y+2.2],[x+9,y+2.2],[x+10,y-1]],.86,border);
 }else if(neck==="stand"){
   curved(x-6,y-3,x,y+1,x+6,y-3,1.24,border);
   curved(x-6,y-3.7,x,y-.1,x+6,y-3.7,.58,light);
 }else if(neck==="wrap"){
   seam([[x-9,y-4],[x+6,y+9],[x+2,hem-1]],1.25,border);
   seam([[x-8.4,y-4],[x+6.7,y+8],[x+2.6,hem-1]],.7,light);
   seam([[x+8,y-3],[x+.2,y+4]],.85,border);
 }else{
   const scoop=neck==="scoop";
   curved(x-8,y-3,x,y+(scoop?9:5.6),x+8,y-3,1.20,edge);
   if(neck==="sport"){
     curved(center-13,y+8,center,y+11,center+13,y+8,2.15,dark);
     curved(center-12,y+7.2,center,y+9.6,center+12,y+7.2,.75,edge);
   }
 }

 if(top.sleeve>.1&&top.armShape!=="cape"&&top.armShape!=="bell"){
   for(const arm of fit.arms){
     const t=top.sleeve;
     const u=arm.x+arm.dx*t,v=arm.y+arm.dy*t;
     const length=Math.hypot(arm.dx,arm.dy),nx=-arm.dy/length*arm.width,ny=arm.dx/length*arm.width;
     if(top.cuff!==undefined){
       const {ux,uy}=arm.lower,w=arm.lower.endWidth+1.65;
       art.save();art.translate(u,v);art.rotate(Math.atan2(-ux,uy));
       referenceTrim(art,top.cuff,-w,-2.4,w*2,3.2);
       art.restore();
     }else{
       curved(u-nx,v-ny,u+arm.dx*.07,v+arm.dy*.07,u+nx,v+ny,1.32,border);
       curved(u-nx*.86,v-ny*.86-.75,u,v-.4,u+nx*.86,v+ny*.86-.75,.60,edge);
     }
   }
 }
 art.globalCompositeOperation="destination-in";art.drawImage(stencil,0,0);g.drawImage(layer,0,0);
}

function drawReferenceSleeves(g,fit,px,reading){
 const {top,color,center}=fit,shape=top.armShape;
 if(!shape)return;
 const layer=canvas(),art=layer.getContext("2d");
 const arms=fit.side?[...fit.arms].sort((a,b)=>Number(b.far)-Number(a.far)):fit.arms;
 for(const arm of arms){
   const {x,y,ex,ey,hx,hy,upper,lower}=arm;
   const outward=x<center?-1:1,depth=arm.far?.80:1;
   const end=shape==="cape"?.31:shape==="bell"?.67:.15;
   const u=shape==="structured"?x+(ex-x)*.54:ex+(hx-ex)*end;
   const v=shape==="structured"?y+(ey-y)*.54:ey+(hy-ey)*end;
   const axis=shape==="structured"?upper:lower;
   const normal=-axis.uy*outward<0?-1:1;
   const nx=-axis.uy*normal,ny=axis.ux*normal;
   const width=(shape==="cape"?8.0:shape==="bell"?7.6:5.1)*depth;
   const rootX=x-outward*(fit.side?1.6:2.3);
   const rootY=y+(shape==="bell"?3:shape==="structured"?-1.7:-.05);
   const bulge=shape==="cape"?7.6:6.3;
   art.beginPath();art.moveTo(rootX,rootY);
   if(shape==="structured"){
     art.lineTo(x+outward*5.8*depth,y-3.6);
     art.quadraticCurveTo(x+outward*6.9*depth,y+1.9,u+nx*width,v+ny*width);
   }else{
     art.bezierCurveTo(x+outward*4.8*depth,rootY-.6,
       ex+outward*bulge*depth,ey-2,u+nx*width,v+ny*width);
   }
   art.quadraticCurveTo(u+axis.ux*1.4,v+axis.uy*1.4,u-nx*width,v-ny*width);
   art.quadraticCurveTo((rootX+u-nx*width)*.5,(rootY+v-ny*width)*.5+2,rootX,rootY);
   art.closePath();
   const shade=art.createLinearGradient(u-nx*width,v-ny*width,u+nx*width,v+ny*width);
   shade.addColorStop(0,fashionRGB(color,-24));shade.addColorStop(.40,fashionRGB(color,13));
   shade.addColorStop(1,fashionRGB(color,-17));
   art.fillStyle=shade;art.fill();
   art.save();art.clip();
   if(shape==="bell"){
     paintTextile(art,8,Math.floor(Math.min(x,ex,u)-12),Math.floor(Math.min(y,ey,v)-10),
       Math.max(x,ex,u)+12,Math.max(y,ey,v)+14,fit.tint);
     art.fillStyle="#29162131";art.fillRect(u-11,v-1,22,12);
   }else if(shape==="cape"){
     art.save();art.translate(u,v);art.rotate(Math.atan2(axis.ux, -axis.uy));
     referenceTrim(art,4,-width-1,-1.8,2*width+2,4.4);art.restore();
   }
   art.restore();
   art.strokeStyle=fashionRGB(color,-38);art.lineWidth=.82;art.stroke();
 }
 // Keep hands, the book and their original depth through the wide sleeve.
 const mask=canvas(),context=mask.getContext("2d"),erase=context.createImageData(N,N);
 for(let y=44;y<99;y++)for(let x=24;x<105;x++){
   const i=(y*N+x)*4,r=px[i],k=px[i+1],b=px[i+2];
   const hand=r-k>19&&k-b>10&&fit.arms.some(a=>Math.abs(a.hx-x)<8&&Math.abs(a.hy-y)<6);
   const book=reading&&y>=66&&b>k+4&&k>r+4&&k>48;
   if(hand||book)erase.data[i+3]=px[i+3]>205?255:px[i+3];
 }
 context.putImageData(erase,0,0);
 art.globalCompositeOperation="destination-out";art.drawImage(mask,0,0);
 g.drawImage(layer,0,0);
}



const faceEyes={
 round:{width:1.11,height:1.15,lift:0,profile:{width:1.05,height:1.10}},
 almond:{width:1.11,height:.72,lift:.44,profile:{width:1.07,height:.77,tilt:.12,taper:.11}},
 raised:{width:1.03,height:.87,lift:1.65,profile:{width:1.06,height:.88,tilt:.45,taper:.27}},
 narrow:{width:.92,height:.64,lift:-.25,profile:{width:.99,height:.68,tilt:.02}}
};
const faceBrows={
 straight:{width:1.12,height:.57,lift:-.42,profile:{width:1.06,height:.56,lift:-.12,tilt:.03,taper:.10}},
 arch:{width:1.01,height:1.34,lift:-.58,profile:{width:1.04,height:1.31,lift:.16,tilt:.08,taper:.30}},
 bold:{width:1.13,height:1.30,lift:.15,profile:{width:1.08,height:1.22,lift:.10,tilt:.04,taper:.17}},
 soft:{width:.88,height:.79,lift:-.25,profile:{width:.94,height:.68,lift:.03,tilt:.08,taper:.20}}
};
const faceNoses={
 button:{width:.75,height:.77,tip:-.8},
 broad:{width:1.36,height:.93,tip:.32},
 straight:{width:.83,height:1.26,tip:.78},
 upturned:{width:1.04,height:.85,tip:1.12,lift:-.74}
};
const faceCheeks={
 round:{width:1.10,height:1.09,light:13,rose:3},
 defined:{width:.88,height:.96,light:-22,rose:0},
 blush:{width:1,height:1,light:3,rose:25}
};

function easeFace(t){
 const u=clamp(t,0,1);
 return u*u*(3-2*u);
}

function scaleFaceOffset(offset,span,scale){
 const original=span*.66,target=original*scale,size=Math.abs(offset);
 const mapped=size<target?size/scale:original+(size-target)*(span-original)/(span-target);
 return Math.sign(offset)*mapped;
}

// Move the existing drawing inside a soft boundary, keeping the sprite's
// highlights, linework and motion aligned with each frame.
function warpFace(image,x,y,rx,ry,{width=1,height=1,lift=0,shift=0,tilt=0,taper=0,temple=0},contour=false){
 const {data}=image,source=data.slice();
 for(let yy=Math.floor(y-ry);yy<=Math.ceil(y+ry);yy++)for(let xx=Math.floor(x-rx);xx<=Math.ceil(x+rx);xx++){
   const dx=xx-x,dy=yy-y;
   const distance=Math.hypot(dx/rx,dy/ry);
   if(distance>=1)continue;
   const blend=easeFace((1-distance)*3.1);
   const spanX=rx*Math.sqrt(1-(dy/ry)**2),spanY=ry*Math.sqrt(1-(dx/rx)**2);
   const u=x+scaleFaceOffset(dx,spanX,width)-shift*blend;
   const tail=easeFace(dx*temple/(rx*.65));
   const v=y+scaleFaceOffset(dy,spanY,height*(1-taper*tail))-(lift+tilt*dx)*blend;
   const a=Math.floor(u),b=Math.floor(v),tx=u-a,ty=v-b;
   const offsets=[(b*N+a)*4,(b*N+a+1)*4,((b+1)*N+a)*4,((b+1)*N+a+1)*4];
   const weights=[(1-tx)*(1-ty),tx*(1-ty),(1-tx)*ty,tx*ty];
   let alpha=0,r=0,g=0,blue=0;
   for(let j=0;j<4;j++){
     const p=offsets[j],w=weights[j]*source[p+3];
     alpha+=w;r+=source[p]*w;g+=source[p+1]*w;blue+=source[p+2]*w;
   }
   const i=(yy*N+xx)*4;
   if(!contour&&(alpha<180||source[i+3]<180))continue;
   if(alpha>0)data.set([r/alpha,g/alpha,blue/alpha,alpha],i);
   else data.fill(0,i,i+4);
 }
}

function profileBrowCenter(px,eye,anchorX){
 // This strip is above the eyelid and inside the hairline on either profile.
 const estimate=eye.y-9.5,center=Math.round(anchorX),top=Math.floor(estimate-2.6);
 const bottom=Math.floor(estimate+2.15);
 let weight=0,totalX=0,totalY=0;
 for(let y=top;y<=bottom;y++)for(let x=center-5;x<=center+5;x++){
   const i=(y*N+x)*4,r=px[i],g=px[i+1],b=px[i+2];
   if(px[i+3]<190||r>111||g>79||r-g>36||g-b>27)continue;
   const w=1-(Math.abs(x-anchorX)+Math.abs(y-estimate))*.075;
   weight+=w;totalX+=x*w;totalY+=y*w;
 }
 return weight>3?{x:totalX/weight,y:totalY/weight}:{x:anchorX,y:estimate};
}

function drawProfileEyeAndBrow(image,px,eye,[anchorX],turn,eyes,brows){
 const temple=-turn;
 const brow=profileBrowCenter(px,eye,anchorX);
 if(eyes){
   const shape=eyes.profile,y=eye.y-.24;
   const x=anchorX*.52+eye.x*.48+temple*.20;
   const rise=clamp(y-brow.y-2.35,6.55,7.55);
   warpFace(image,x,y,7.45,rise,{
     ...shape,temple,tilt:temple*(shape.tilt??0)
   });
 }
 if(brows){
   const shape=brows.profile;
   warpFace(image,brow.x,brow.y,6.55,3.8,{
     ...shape,shift:temple*.18,temple,tilt:temple*shape.tilt
   });
 }
}

function shadeFaceCheek(image,px,x,y,style,side){
 const rx=side?6.7:6.1,ry=5.2;
 for(let yy=Math.floor(y-ry);yy<=Math.ceil(y+ry);yy++)for(let xx=Math.floor(x-rx);xx<=Math.ceil(x+rx);xx++){
   const i=(yy*N+xx)*4,r=px[i],g=px[i+1],b=px[i+2];
   if(px[i+3]<175||r<103||r-g<22||g-b<11)continue;
   const dx=(xx-x)/rx,dy=(yy-y)/ry;
   const fade=easeFace(1-Math.hypot(dx,dy));
   const light=style.light*fade*(style.light<0?clamp(dy+.58,0,1):1),rose=style.rose*fade;
   image.data[i]+=light+rose*.94;
   image.data[i+1]+=light-rose*.54;
   image.data[i+2]+=light+rose*.10;
 }
}

function faceMouthFit(row,f,a){
 const lifted=row===5;
 if(lifted){
   const x=[66.6,63.6,64.9,65.4][f],y=[59.5,58.1,64.1,60.4][f];
   return {x,y,lifted};
 }
 return {x:64+a.dx,y:57.7+a.dy,lifted};
}

function profileFaceEdge(px,eyeX,y,turn){
 const row=Math.round(y)*N;
 let outsideAlpha=0;
 for(let distance=15;distance>=0;distance--){
   const x=eyeX+turn*distance,alpha=px[(row+x)*4+3];
   if(alpha>=128){
     const fraction=clamp((alpha-128)/Math.max(1,alpha-outsideAlpha),0,1);
     return x+.5+turn*fraction;
   }
   outsideAlpha=alpha;
 }
 return eyeX+turn*6;
}

function profileFaceFit(px,a,turn){
 const [eyeX,eyeY]=a.eye[0];
 const outline=Array.from({length:7},(_,i)=>{
   const y=eyeY+2+i;
   return {x:profileFaceEdge(px,eyeX,y,turn),y};
 });
 const noseTip=outline.reduce((tip,p)=>p.x*turn>tip.x*turn?p:tip);
 const tipRows=outline.filter(p=>(noseTip.x-p.x)*turn<.72);
 const noseY=tipRows.reduce((sum,p)=>sum+p.y,0)/tipRows.length;
 const mouthY=noseY+4.62;
 const mouthEdge=(profileFaceEdge(px,eyeX,mouthY-.45,turn)+profileFaceEdge(px,eyeX,mouthY+.42,turn))*.5;
 return {
   nose:{x:noseTip.x-turn*1.8,y:noseY},
   mouth:{edge:mouthEdge,x:mouthEdge-turn*4.2,y:mouthY,turn}
 };
}

function faceSkinPixel(data,x,y){
 const i=(Math.round(y)*N+Math.round(x))*4,r=data[i],g=data[i+1],b=data[i+2];
 return data[i+3]>=195&&r>103&&r-g>22&&g-b>11?[r,g,b]:null;
}

function eraseFaceMouth(image,mouth){
 const {x,y,lifted}=mouth,side=mouth.edge!==undefined;
 const rx=side?5.35:lifted?9.3:7.3,ry=side?3.88:lifted?6.7:4.6;
 const data=image.data,source=data.slice();
 for(let yy=Math.floor(y-ry);yy<=Math.ceil(y+ry);yy++)for(let xx=Math.floor(x-rx);xx<=Math.ceil(x+rx);xx++){
   const nx=(xx-x)/rx,ny=(yy-y)/ry;
   const shape=Math.hypot(nx*.86,ny);
   const i=(yy*N+xx)*4;
   if(shape>=1||source[i+3]<190||Math.abs(nx)>1)continue;
   // Only clear the lip and its antialiasing. Leave the chin and outline in place.
   if(side&&(xx-mouth.edge)*mouth.turn>-.98)continue;
   const points=side?[[x-mouth.turn*5,yy],[x-mouth.turn*4,yy-2],[xx,yy-2.6],[xx,yy+2.7]]:
     [[x-rx,yy],[x+rx,yy],[xx,yy-3.4],[xx,yy+3.7]];
   const color=[0,0,0];let total=0;
   for(const [sx,sy] of points){
     if(Math.abs(sy-y)<ry*.48&&Math.abs(sx-x)<rx*.74)continue;
     const sample=faceSkinPixel(source,sx,sy);
     if(!sample)continue;
     const weight=1/(1+Math.hypot(sx-xx,sy-yy));
     for(let c=0;c<3;c++)color[c]+=sample[c]*weight;
     total+=weight;
   }
   if(!total)continue;
   const blend=easeFace((1-shape)*(side?5.4:4.5));
   for(let c=0;c<3;c++)data[i+c]+=(color[c]/total-data[i+c])*blend;
 }
}

function drawFaceMouth(g,mouth,style){
 const {x,y,lifted}=mouth;
 g.save();g.translate(x,y);
 g.lineCap="round";g.lineJoin="round";
 if(style==="open"||style==="smallO"||lifted){
   const oval=style==="smallO",smirk=style==="smirk",soft=style==="soft";
   const w=oval?2.2:lifted?(soft?4.6:5.9):5.12,h=oval?2.35:lifted?(soft?2.45:3.15):2.66;
   const corner=smirk?-1.76:-1.25;
   g.beginPath();
   if(oval)g.ellipse(.12,-.02,w,h,.06,0,Math.PI*2);
   else{
     g.moveTo(-w,-.84);g.bezierCurveTo(-w*.47,-.25,w*.46,-.31,w,corner);
     g.quadraticCurveTo(w*.77,h*1.55,0,h);g.quadraticCurveTo(-w*.78,h*.88,-w,-.84);g.closePath();
   }
   g.fillStyle="#43231f";g.fill();g.strokeStyle="#804b32";g.lineWidth=.64;g.stroke();
   g.save();g.clip();
   if(!oval){
     g.beginPath();g.moveTo(-w+.56,-1.08);g.quadraticCurveTo(.25,.28,w-.5,corner+.23);
     g.strokeStyle="#f6e8d6";g.lineWidth=1.1;g.stroke();
   }
   g.beginPath();g.ellipse(.36,h*.82,w*.47,h*.38,-.09,0,7);g.fillStyle="#bc6b55";g.fill();
   g.restore();
 }else{
   const smirk=style==="smirk",w=smirk?4.4:3.45;
   g.beginPath();g.moveTo(-w,smirk?.02:-.27);g.quadraticCurveTo(-.15,2.15,w,smirk?-1.28:-.24);
   g.strokeStyle="#75442e";g.lineWidth=.9;g.stroke();
   g.beginPath();g.moveTo(-1.38,1.63);g.quadraticCurveTo(.17,2.1,1.77,1.51);
   g.strokeStyle="#d68d61";g.lineWidth=.57;g.stroke();
 }
 g.restore();
}

function drawProfileMouth(g,px,mouth,style){
 const {edge,y,turn}=mouth;
 const base=faceSkinPixel(px,edge-turn*3.0,y-1.35)||
   faceSkinPixel(px,edge-turn*5.0,y+1.55)||[179,118,75];
 const lip=(amount,warmth=0)=>fashionRGB([base[0]+warmth,base[1],base[2]+warmth*.55],amount);
 const line=(width,ink)=>{
   g.lineWidth=width;g.strokeStyle=ink;g.stroke();
 };
 g.save();g.translate(edge,y);g.scale(-turn,1);
 g.lineCap="round";g.lineJoin="round";
 if(style==="smallO"){
   // Only the near half of the opening is visible past the outer lip.
   g.beginPath();g.moveTo(2.93,-1.85);g.quadraticCurveTo(.53,-1.83,.01,-1.12);
   g.quadraticCurveTo(-.87,-.55,-.31,.03);g.quadraticCurveTo(-.72,.73,.07,1.39);
   g.quadraticCurveTo(.87,2.05,3.02,1.76);g.quadraticCurveTo(2.40,.31,2.93,-1.85);
   g.fillStyle=lip(-20,12);g.fill();
   g.beginPath();g.moveTo(.02,-.64);g.bezierCurveTo(.65,-1.28,1.89,-1.10,2.19,-.36);
   g.quadraticCurveTo(2.38,.72,1.27,1.03);g.quadraticCurveTo(.52,1.11,.12,.67);
   g.quadraticCurveTo(.45,.09,.02,-.64);g.closePath();
   g.fillStyle=lip(-77,8);g.fill();
   g.beginPath();g.moveTo(.14,-1.04);g.quadraticCurveTo(.69,-1.59,1.68,-1.36);line(.66,lip(-33,15));
   g.beginPath();g.moveTo(.38,1.25);g.quadraticCurveTo(1.16,1.56,1.98,1.08);line(.77,lip(20,4));
 }else if(style==="open"){
   g.beginPath();g.moveTo(.26,-.82);g.quadraticCurveTo(2.67,-.12,5.18,-1.23);
   g.quadraticCurveTo(4.4,1.98,2.04,1.87);g.quadraticCurveTo(.64,1.61,.26,-.82);g.closePath();
   g.fillStyle=lip(-58,7);g.fill();
   g.save();g.clip();
   g.beginPath();g.moveTo(.65,-.61);g.quadraticCurveTo(2.65,.21,4.68,-.74);line(.85,"#f4ddc7");
   g.beginPath();g.moveTo(1.34,1.39);g.quadraticCurveTo(2.43,.95,3.55,1.34);line(.64,lip(-2,24));
   g.restore();
 }else{
   const smirk=style==="smirk";
   g.beginPath();g.moveTo(.46,-.10);g.quadraticCurveTo(2.55,1.12,smirk?5.35:4.34,smirk?-1.53:-.56);
   line(.78,lip(-46,1));
   g.beginPath();g.moveTo(1.45,.91);g.quadraticCurveTo(2.44,1.52,3.50,.84);line(.55,lip(18,3));
 }
 g.restore();
}

function drawFaceFeatures(g,d,row,f,a,px,measured,style){
 if(!measured.length)return;
 const eyes=faceEyes[style.eyeShape],brows=faceBrows[style.browShape];
 const nose=faceNoses[style.noseShape],cheek=faceCheeks[style.cheekShape];
 const mouthStyle=style.mouthShape&&style.mouthShape!=="original"?style.mouthShape:null;
 if(!eyes&&!brows&&!nose&&!cheek&&!mouthStyle)return;
 const image=g.getImageData(0,0,N,N),side=d!==0,turn=d===1?-1:d===2?1:0;
 const closed=row===5;
 for(const [i,o] of measured.entries()){
   const [anchorX,anchorY]=a.eye[i],outside=side?turn:i===0?-1:1;
   if(side&&(eyes||brows))drawProfileEyeAndBrow(image,px,o,a.eye[i],turn,eyes,brows);
   if(!side&&eyes){
     const x=closed?anchorX:o.x,y=closed?anchorY+1.6:o.y;
     warpFace(image,x,y,8.9,closed?4.7:8.5,{
       width:eyes.width,height:closed?1+(eyes.height-1)*.43:eyes.height,
       tilt:outside*eyes.lift/6.7
     });
   }
   if(!side&&brows){
     const x=anchorX+outside*.23,y=closed?anchorY-7.1:anchorY-9.05;
     warpFace(image,x,y,8.6,5.2,brows);
   }
   if(cheek){
     const x=o.x-outside*(side?3.1:-.65),y=(closed?anchorY+3.5:o.base)+3.0;
     if(cheek.width!==1)warpFace(image,x,y,side?6.7:7.05,5.65,cheek);
     shadeFaceCheek(image,px,x,y,cheek,side);
   }
 }
 const profile=side&&(nose||mouthStyle)?profileFaceFit(px,a,turn):null;
 const mouth=profile?profile.mouth:faceMouthFit(row,f,a);
 if(nose){
   const x=side?profile.nose.x:mouth.x+.22,y=side?profile.nose.y:mouth.y-(closed?5.3:4.15);
   warpFace(image,x,y,side?5.7:6.65,side?3.48:4.65,{
     width:side?1+(nose.width-1)*.43:nose.width,height:side?1+(nose.height-1)*.76:nose.height,
     shift:side?turn*nose.tip:0,lift:nose.lift
   },side);
 }
 if(mouthStyle)eraseFaceMouth(image,mouth);
 g.putImageData(image,0,0);
 if(mouthStyle){
   if(side)drawProfileMouth(g,px,mouth,mouthStyle);
   else drawFaceMouth(g,mouth,mouthStyle);
 }
 if(side&&nose)return {
   x:profile.nose.x-turn*1.45+turn*nose.tip*.68,
   y:profile.nose.y+1.15+(nose.lift??0)*.74
 };
}

const atlas=[],cache=new Map(),N=128;
const headArt=[], hairDesignArt=[], headArtSize=128, headArtVariants=new Map();
const anchors=[
 [0,1,2,3].map((_,i)=>({eye:[[55,i===2?49:48],[73,i===2?49:48]],ear:[[46,55],[82,55]],face:[64,49]})),
 [0,1,2,3].map((_,i)=>({eye:[[47,i===1?47:46]],ear:[[65,i===1?53:52]],face:[49,49]})),
 [0,1,2,3].map((_,i)=>({eye:[[80,i===0?46:47]],ear:[[63,52]],face:[78,49]})),
 [0,1,2,3].map(()=>({eye:[],ear:[],face:null}))
];
// Native jacket hem measurements by direction and animation frame.
const jacketHem=[[87,87,87,87],[89,89,89,89],[89,89,89,89],[87,86,86,87]];
const sideSeam=[[51,77],[53,77],[53,77],[51,77]];
function sleeveAt(x,y,d,f){
 if(d===0||d===3){const [l,r]=sideSeam[f];return x<=l||x>=r;}
 return d===1?x>=64||x<=51&&y>=76:x<=63||x>=79&&y>=76;
}
function wristGap(px,x,y){
 for(let step=1;step<=6;step++){
  let skin=0;
  for(let dx=-1;dx<=1;dx++){const i=((y+step)*128+x+dx)*4,r=px[i],g=px[i+1],b=px[i+2];if(px[i+3]>180&&r-g>20&&g-b>9&&r>78)skin++;}
  if(skin>=2)return step;
 }
 return 0;
}
function aboveHand(px,x,y){
 // Require several skin pixels below the candidate, not beside it: the
 // neighbouring trouser seam must not be included in the moving cuff.
 let matches=0;
 for(let dy=1;dy<=5;dy++)for(let dx=-1;dx<=1;dx++){
   const q=((y+dy)*128+x+dx)*4,r=px[q],g=px[q+1],b=px[q+2];
   if(px[q+3]>180&&r-g>20&&g-b>9&&r>78)matches++;
 }
 return matches>=4;
}
const canvas=()=>Object.assign(document.createElement("canvas"),{width:N,height:N});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), hex=c=>c.match(/[0-9a-f]{2}/gi).map(s=>parseInt(s,16));
// Face landmarks are deliberately independent from the tint seed. Hair
// colour covers the curls around/below the ears as well as the crown.
function hairCoverage(r,g,b,x,y,d,anchor){
 const relativeY=y-anchor.dy, side=d===1||d===2;
 if(relativeY<5||relativeY>(d===0?64:67)||Math.abs(x-64-anchor.dx)>36)return false;
 if(b>r+9||g>r+3||g-b>25||r-g>29&&g-b>9)return false;
 if(d===3)return true;
 const [fx,fy]=anchor.face;
 const face=((x-fx)/(side?12:17))**2+((y-fy-1)/(side?16:17))**2;
 return relativeY<34||face>1.03;
}

function dyeHair(r,g,b,pigment){
 const value=.25*r+.60*g+.15*b;
 const shade=Math.pow(value/54,.91);
 return pigment.map(channel=>clamp(channel*shade,0,255));
}
const coatDefaults={field:[72,101,75],denim:[77,111,147],sport:[140,76,77]};
const legColors={cargo:[75,81,58],jeans:[42,76,114],jogger:[79,56,76]};
const shoeColors={berry:[121,53,68],ivory:[180,165,132],moss:[74,108,88]};
function shoeAnchor(px,x,y){
 // Locate the white rubber sole of this particular foot, not the lowest
 // paper-wide row; that keeps the lifting shoes separate from the trousers.
 let best=Infinity;
 for(let dx=-5;dx<=5;dx++)for(let dy=0;dy<=16;dy++){
   const ex=x+dx,ey=y+dy;if(ex<0||ex>=N||ey<101||ey>=N)continue;
   const q=(ey*N+ex)*4,r=px[q],g=px[q+1],b=px[q+2];
   if(px[q+3]>160&&r>131&&g>108&&b>95&&r-g<43&&g-b<42)
     best=Math.min(best,dy+Math.abs(dx)*.72);
 }
 return best;
}

// Native foot landmarks for each atlas pose (left/right on screen).
// [x midfoot, upper y, lowest y, tilt in screen space]
const fashionFeet=[
 [[54,106,119,0,9],[73,106,119,0,9]],[[55,105,115,0,8],[73,101,120,-.08,10]],[[55,104,113,0,8],[73,99,119,-.09,10]],[[55,106,117,0,8],[73,101,120,-.08,10]],
 [[47,104,120,.36,11],[77,103,117,-.44,11]],[[52,106,119,.13,11],[79,101,117,-.72,9]],[[47,103,119,.42,11],[77,101,116,-.56,10]],[[52,107,119,.10,10],[73,106,118,-.24,10]],
 [[48,105,119,.35,11],[82,106,119,-.4,11]],[[49,104,118,.7,9],[71,107,119,-.09,11]],[[48,103,118,.45,11],[82,104,118,-.43,11]],[[56,108,119,.21,10],[75,107,119,-.13,11]],
 [[53,107,119,0,9],[73,107,119,0,9]],[[55,100,120,.12,10],[71,107,117,0,8]],[[55,105,116,0,8],[73,102,120,-.08,10]],[[54,107,119,0,9],[73,107,119,0,9]],
 [[53,106,119,0,9],[75,106,119,0,9]],[[53,105,118,-.12,10],[74,106,118,.1,9]],[[53,104,119,.22,12],[73,99,119,-.25,10]],[[54,106,117,0,9],[75,106,118,0,9]],
 [[47,106,119,0,11],[83,107,119,0,11]],[[46,105,119,-.22,11],[71,106,118,.14,10]],[[48,100,120,.85,11],[84,101,119,-.9,12]],[[50,106,119,0,10],[79,106,119,0,10]]
];
const lowerCuts={
 tailor:{color:[62,68,78]},chino:{color:[138,113,78]},
 denimShort:{color:[60,92,126],hem:97}, ochreShort:{color:[151,107,57],hem:100},
 pleatSkirt:{color:[111,63,84],hem:103,skirt:true},
 wrapSkirt:{color:[64,109,91],hem:105,skirt:true}
};
const lighterShoes={
 sandal:{color:[137,82,54]},strappy:{color:[140,99,146]},
 flip:{color:[70,127,124]},flat:{color:[215,155,102]},
 ballet:{color:[131,67,82]},block:{color:[94,55,68],heel:1},
 heel:{color:[58,56,77],heel:2}
};
const knitPalettes={cardigan:[165,124,97],hoodie:[77,116,124]};
function fashionTone(color,n){
 return color.map(v=>Math.round(clamp(v+n,0,255)));
}
function fashionRGB(color,n=0){return "rgb("+fashionTone(color,n).join(",")+")";}
function footSlot(index,f,x,y){
 const feet=fashionFeet[index*4+f];
 let best=null, ds=Infinity;
 for(const [cx,top,floor,slope,wide] of feet){
   if(y<top-1||y>floor+1)continue;
   const u=(x-cx)/wide;
   const v=(y-top-slope*(x-cx)*.58)/Math.max(9,floor-top);
   const score=Math.abs(u)*.88+Math.abs(v-.55)*.37;
   if(Math.abs(u)<1.14&&score<ds){ds=score;best={u,v,cx,top,floor,slope};}
 }
 return best;
}


const openFootwear=new Set(["sandal","strappy","flip","flat","block","heel"]);
function nativeShoeUnderOpen(index,f,d,x,y,r,k,b,footMaterial){
 const pair=fashionFeet[index*4+f];
 if(footMaterial)return true;
 if(index===4&&f===2&&x<=46&&y>=102)return true;
 const maxTop=Math.max(pair[0][1],pair[1][1]);
 if(y>=maxTop+4&&y<=123&&x>=Math.min(pair[0][0]-pair[0][4],pair[1][0]-pair[1][4])-4&&x<=Math.max(pair[0][0]+pair[0][4],pair[1][0]+pair[1][4])+4)return true;
 const lightSole=r>90&&k>80&&b>72&&r-k<35&&k-b<32;
 for(const [cx,top,floor,slope,wide] of pair){
  const dx=x-cx;if(Math.abs(dx)>wide+4.6||y>floor+3)continue;
  const forward=(d===1?-dx:d===2?dx:0), tail=(d===1?dx:d===2?-dx:0);
  if(y>=top+slope*dx*.47-1.7&&(forward>wide*.58||tail>wide*.90))return true;
  const outline=y>top+2&&y>=top+slope*dx*.46+1.7;
  if(lightSole&&y>=top-3||outline&&(Math.abs(dx)>wide*.46||y>=top+3.3))return true;
 }
 return false;
}
function drawOpenFootwear(g,d,index,f,style){
 const [r,k,b]=lighterShoes[style].color, pair=fashionFeet[index*4+f], profile=d===1||d===2;
 const facing=d===1?-1:1;
 const heeled=style==="block"||style==="heel";
 function fit(spec,i){
  const [cx,top,floor,slope,half]=spec, length=floor-top;
  const lifted=!profile&&top<=102&&floor>=118, raised=profile&&Math.abs(slope)>.48;
  const width=half*(profile?1.04:lifted?1.06:1.0);
  const direction=profile?facing:1;
  const start=top-1.25, sy=length+1.25;
  const mirror=profile?facing:i===0?-1:1;
  const shade=(profile&&((d===1&&i===1)||(d===2&&i===0))?-10:0)+(lifted?-4:0);
  const leather=(n)=>fashionRGB([r,k,b],n+shade);
  const farBack=d===3&&!lifted;
  const coord=(x,y)=>{
   // Preserve planted contact. As the shoe tilts, its toe and heel follow the atlas independently.
   const drift=(profile?slope*.58:lifted?slope*.58:slope*.38)*x*width*direction;
   return [cx+x*width*direction,start+y*sy+drift];
  };
  const path=(cmds)=>{const pp=new Path2D();for(const [kind,...q] of cmds){
   const t=[];for(let n=0;n<q.length;n+=2)t.push(...coord(q[n],q[n+1]));
   if(kind==="M")pp.moveTo(...t);else if(kind==="L")pp.lineTo(...t);else if(kind==="Q")pp.quadraticCurveTo(...t);else if(kind==="C")pp.bezierCurveTo(...t);else pp.closePath();
  }return pp;};
  const stroke=(points,color,w)=>{const pp=path(points);g.lineCap="round";g.lineJoin="round";g.strokeStyle=color;g.lineWidth=w;g.stroke(pp);};
  const paint=(points,color,edge,w=.85)=>{const pp=path(points);g.fillStyle=color;g.fill(pp);if(edge){g.strokeStyle=edge;g.lineWidth=w;g.lineJoin="round";g.stroke(pp);}return pp;};
  const heelX=style==="heel"?-.78:-.67, toeY=lifted?.75:.86;
  const soleTop=profile?[
    ["M",-.92,.78],["Q",-.48,.64,-.21,.67],["Q",.23,.73,.80,.70],["Q",.99,.68,.99,.84],["Q",.93,.94,.64,.96],
    ["Q",.18,.94,-.14,.94],["Q",-.62,1.0,-.91,.94],["Q",-1.03,.87,-.92,.78],["Z"]
  ]:[
    ["M",-.89,toeY-.06],["Q",-.56,toeY-.18,.35,toeY-.15],["Q",.92,toeY-.15,.94,toeY+.03],["Q",.98,1.00,.55,1.03],
    ["Q",-.23,1.06,-.78,1.00],["Q",-1.03,.96,-.89,toeY-.06],["Z"]
  ];
  // On a raised front shoe the dark sole faces the viewer; the visible toes stop above it.
  const soleUnder=profile?soleTop:lifted?[
   ["M",-.85,.70],["Q",-.45,.55,.43,.54],["Q",.99,.54,.96,.87],["Q",.84,1.02,.25,1.04],["Q",-.63,1.08,-.89,.90],["Q",-.97,.80,-.85,.70],["Z"]
  ]:soleTop;
  if(heeled&&profile){
   paint([["M",heelX-.07,.73],["L",heelX+(style==="heel"?.11:.29),.76],["L",heelX+(style==="heel"?.09:.27),.99],["L",heelX-.09,1.00],["Z"]],leather(-27),leather(-48),.72);
   paint([["M",-.89,.65],["Q",-.41,.55,-.08,.64],["Q",.27,.82,.76,.74],["Q",.98,.73,.99,.88],["Q",.64,1.01,.28,.92],["Q",-.16,.94,-.54,.77],["L",-.89,.80],["Z"]],leather(-23),leather(-48),.82);
  }else paint(soleUnder,leather(-27),leather(-51),.83);
  const skinShape=profile?[
   ["M",-.83,.69],["C",-.84,.53,-.78,.38,-.68,.23],["L",-.62,.02],["Q",-.30,-.05,-.10,.09],
   ["C",-.05,.30,.20,.52,.46,.51],["Q",.70,.50,.80,.55],["Q",.93,.55,.92,.65],["Q",.99,.70,.89,.75],
   ["Q",.81,.82,.50,.78],["C",.10,.77,-.18,heeled?.65:.76,-.47,.78],["Q",-.72,.79,-.83,.69],["Z"]
  ]:farBack?[
   ["M",-.61,.03],["Q",.0,-.08,.57,.07],["L",.64,.38],["Q",.72,.58,.76,.78],
   ["Q",.67,.88,.14,.89],["Q",-.61,.89,-.77,.77],["Q",-.79,.62,-.65,.37],["Z"]
  ]:[
   ["M",-.55,.02],["Q",.0,-.04,.51,.04],["L",.60,.27],["Q",.65,.48,.80,.57],
   ["Q",.91,.64,.88,toeY-.08],["Q",.82,toeY-.02,.63,toeY-.04],["Q",.51,toeY+.01,.30,toeY-.025],
   ["Q",.09,toeY+.04,-.05,toeY-.012],["Q",-.30,toeY+.018,-.47,toeY-.04],["Q",-.73,toeY-.02,-.81,toeY-.14],
   ["Q",-.89,.61,-.69,.41],["Z"]
  ];
  const [x0,y0]=coord(-.66,.10),[x1,y1]=coord(.79,.79), skin=g.createLinearGradient(x0,y0,x1,y1);
  const skinTone=n=>fashionRGB([160,101,64],n+shade);
  skin.addColorStop(0,skinTone(-21));skin.addColorStop(.32,skinTone(10));skin.addColorStop(.60,skinTone(21));skin.addColorStop(1,skinTone(-1));
  const clip=paint(skinShape,skin,skinTone(-44),.79);
  g.save();g.clip(clip);
  if(!farBack){
    if(profile){
     if(!raised)stroke([["M",-.54,.19],["Q",-.35,.28,-.22,.42]],skinTone(17),.73);
     // Only the two visible separations on a side view, not a row of dots.
     stroke([["M",.68,.56],["Q",.75,.60,.74,.64]],skinTone(-29),.65);
     stroke([["M",.85,.61],["L",.81,.66]],skinTone(-24),.56);
     stroke([["M",.86,.59],["L",.89,.61]],skinTone(33),.62);
    }else{
     const dividers=[-.51,-.23,.04,.32];
     for(const x of dividers)stroke([["M",x*mirror,toeY-.12],["Q",x*mirror+.03,toeY-.06,x*mirror,toeY-.037]],skinTone(-25),.65);
     stroke([["M",.55*mirror,toeY-.103],["L",.71*mirror,toeY-.103]],skinTone(37),.82);
    }
  }else stroke([["M",-.25,.63],["Q",0,.70,.36,.63]],skinTone(12),.8);
  function strap(points,w=2.8){
   stroke(points,leather(-38),w+1.0);stroke(points,leather(1),w);
   if(w>2.35)stroke(points,leather(24),.68);
  }
  const heelBand=[["M",-.83,.39],["Q",-.57,.48,-.25,.35]];
  const across=(y,tilt=0)=>[["M",-.80,y+tilt],["Q",-.03,y-.13,.86,y-tilt]];
  if(profile){
   if(style==="sandal"){strap(heelBand,2.55);strap([["M",.39,.48],["Q",.60,.60,.59,.79]],3.15);}
   else if(style==="strappy"){strap(heelBand,1.8);strap([["M",-.53,.23],["Q",.0,.44,.24,.72]],1.4);strap([["M",.45,.50],["Q",.22,.59,.06,.72]],1.45);}
   else if(style==="flip"){strap([["M",-.14,.56],["Q",.20,.58,.72,.62]],1.7);}
   else if(style==="flat"){strap([["M",-.26,.40],["Q",.1,.61,.48,.77]],1.95);strap([["M",.54,.49],["Q",.26,.64,-.04,.73]],1.75);}
   else {strap(heelBand,2.05);strap([["M",.36,.49],["Q",.59,.55,.62,.78]],style==="heel"?2.35:3.04);}
  }else if(farBack){
   if(style!=="flip"){strap(across(.53),style==="flat"?1.7:2.6);if(style==="strappy"||heeled)strap(across(.30),1.5);}
  }else{
   if(style==="sandal"){strap(across(toeY-.24,.03),3.6);}
   else if(style==="strappy"){strap(across(toeY-.21,.10),1.55);strap(across(toeY-.24,-.12),1.55);}
   else if(style==="flip"){strap([["M",-.74,.44],["Q",-.21,.51,.17*mirror,toeY-.11],["Q",.40,.55,.76,.42]],1.55);}
   else if(style==="flat"){strap(across(toeY-.20,.11),2.15);strap(across(toeY-.25,-.105),2.1);}
   else {strap(across(toeY-.24,.035),style==="heel"?2.35:3.25);strap(across(.34),1.65);}
  }
  g.restore();
  if(lifted){
   stroke([["M",-.77,.81],["Q",-.12,.73,.71,.77]],leather(-8),.90);
   stroke([["M",-.59,.90],["Q",.00,.85,.58,.87]],leather(-14),.62);
  }
  if((profile&&style==="sandal")||(profile&&heeled)){
   const [x,y]=coord(-.52,.41);g.fillStyle="#dfb879";g.fillRect(x-.66,y-.64,1.3,1.15);
  }
 }
 // Far foot first when one sole is lifted in the walk/book/celebration poses.
 const order=pair.map((spec,i)=>({spec,i})).sort((a,b)=>a.spec[2]-b.spec[2]||(d===1?b.i-a.i:a.i-b.i));
 g.save();for(const {spec,i} of order)fit(spec,i);g.restore();
}

function buildBareLegGuide(index,f,d){
 const feet=fashionFeet[index*4+f], side=d===1||d===2, back=d===3;
 const facing=d===1?-1:d===2?1:0;
 return feet.map(([cx,top,floor,slope,wide],i)=>{
  const ankleX=cx-facing*(2.9+Math.abs(slope)*1.15);
  const ankleY=top+Math.abs(slope)*1.2+.3;
  const hip=side?(d===1?60:68)+(i===0?-4.7:4.7):64+(i===0?-7.3:7.8);
  const raised=top<=102, kneeY=raised?top-5.1:(side?99.1:100.15);
  const kneeX=hip*.46+ankleX*.54+facing*(raised?1.2:1.55);
  const away=side?(d===1?1:0):back&&f!==0&&f!==3?(top>103?i:-1):-1;
  return {hip,ankleX,ankleY,kneeX,kneeY,floor,wide,slope,raised,dim:i===away?12:0};
 });
}
function bareLegSkin(guide,x,y,r,k,b,d,hem,alpha,wardrobeHem){
 const side=d===1||d===2, fitted=side&&wardrobeHem!==undefined;
 let nearest=null,score=Infinity;
 for(const z of guide){
  const edgeY=z.ankleY+z.slope*(x-z.ankleX)*.56;
  if(y>edgeY+2.3||y<hem-.1)continue;
  const thigh=y<=z.kneeY;
  const t=thigh?clamp((y-91)/(z.kneeY-91),0,1):
       clamp((y-z.kneeY)/Math.max(2.5,z.ankleY-z.kneeY),0,1);
  const center=thigh?z.hip+(z.kneeX-z.hip)*t:z.kneeX+(z.ankleX-z.kneeX)*t;
  let radius=thigh?9.25-1.5*t:7.75+(t<.46?t*1.9:1.45-t*2.35);
  if(fitted){
    const hemBlend=1.25*clamp(1-(y-hem)/2.8,0,1);
    const farSide=z.dim?-.55:0;
    radius=(thigh?8.1-1.37*t:6.65+Math.sin(t*Math.PI)*1.05-t*2.15)+hemBlend+farSide;
  }
  const u=(x-center)/radius;
  const key=Math.abs(u)+(y>z.ankleY?.25:0)+(z.dim?.075:0);
  if(key<score){nearest={...z,u,center,radius};score=key;}
 }
 if(!nearest||score>1.66){
   return fitted?[0,0,0,0]:null;
 }
 const z=nearest, u=z.u;
 const raw=.25*r+.60*k+.15*b;
 if(wardrobeHem!==undefined)return wardrobeLegSkin(z,y,d,raw,wardrobeHem,alpha,fitted);
 const knee=Math.exp(-((y-z.kneeY)**2/7+(u-(d===1?-.29:d===2?.25:-.23))**2/.30));
 const calf=Math.exp(-((y-z.kneeY-3.25)**2/13+(u-.28)**2/.38));
 const farEdge=Math.max(0,Math.abs(u)-.61)*39;
 const ambient=clamp((raw-43)*.55,-26,23);
 const shin=(d===3?calf:knee)*14 + (d===3?knee:calf)*4;
 const underHem=Math.max(0,1-(y-hem)/2.9)*16;
 const nearSock=Math.max(0,1-(z.ankleY-y)/2.5)*11;
 const shade=ambient+shin-farEdge-underHem-nearSock-z.dim;
 const outline=(raw<23)?Math.min(19,(23-raw)*1.8):0;
 const edge=Math.abs(u);
 const tone=fashionTone([159,102,66],shade-outline);
 const warm=clamp(knee*.6+calf*.3,0,1);tone[0]+=Math.round(warm*3);tone[2]-=Math.round(warm*4);
 // Only shave the outer cloth bulge, never the load-bearing ankle/sole contact.
 const coverage=(y<z.ankleY-2.1&&edge>1.23)?clamp((1.57-edge)*2.9,.22,1):1;
 return [tone[0],tone[1],tone[2],Math.round(alpha*coverage)];
}

function skirtOn(g,d,f,index,s,cut,px){
 const w=canvas(),ink=w.getContext("2d"),covered=canvas(),hands=covered.getContext("2d"), erase=hands.createImageData(N,N);
 const reading=index===4, celebration=index===5;
 const swing=[0,-.86,1.1,.2][f];
 const shift=d===1?-2.1+swing*.5:d===2?2.1-swing*.5:swing*.55;
 const center=64+shift;
 const top=cut.dress?(cut.start??84)+(reading&&f===0?2:0)+(celebration&&f===2?1:0):reading&&f===0?93:d===3?88:89;
 const hem=cut.hem+(reading&&f===0?1:0)-(celebration&&f===2?2:0);
 const tilt=d===1?1.4+swing:d===2?-1.4-swing:swing;
 const side=d===1||d===2,turn=d===1?-1:d===2?1:0;
 const half=(side?13.0:16.3)-(cut.shape==="fitted"?2.0:cut.shape==="gathered"?2.5:0);
 const spread=(side?16.8:21.4)*(cut.spread??1);
 const flow=(d===1?-.9:d===2?.9:0)+swing*1.65;
 const wrap=s==="wrapSkirt"||cut.wrap;
 const tailored=cut.shape==="tailored",fitted=cut.shape==="fitted";
 const pleats=!tailored&&cut.shape!=="tunic";
 const narrowHem=tailored||fitted;
 const middle=center+flow;
 ink.beginPath();ink.moveTo(center-half,top+1);ink.quadraticCurveTo(center,top-1,center+half,top+1);
 const hip=half+(fitted?4:1);
 ink.bezierCurveTo(center+hip,top+(fitted?12:5),middle+spread-2,hem-4,middle+spread-.65,hem+tilt);
 if(tailored&&d!==3){
   ink.quadraticCurveTo(middle+9,hem+2,middle+2,hem+1.8);
   ink.lineTo(middle-.5,hem-6);ink.lineTo(middle-3.6,hem+1.7);
   ink.quadraticCurveTo(middle-9,hem+2,middle-spread,hem-tilt);
 }else{
   const rounding=narrowHem?10:13;
   ink.bezierCurveTo(middle+rounding,hem+2.5+tilt,middle+5,hem+1.2,middle+1,hem+2.45);
   ink.bezierCurveTo(middle-5,hem+2.1,middle-rounding-2,hem+2.35-tilt,middle-spread,hem-tilt);
 }
 ink.bezierCurveTo(middle-spread+1,hem-5,center-hip,top+(fitted?12:5),center-half,top+1);ink.closePath();
 const paint=ink.createLinearGradient(center-spread,top,center+spread,hem+2);
 paint.addColorStop(0,fashionRGB(cut.color,-30));paint.addColorStop(.27,fashionRGB(cut.color,0));paint.addColorStop(.53,fashionRGB(cut.color,15));paint.addColorStop(.76,fashionRGB(cut.color,-6));paint.addColorStop(1,fashionRGB(cut.color,-29));
 ink.fillStyle=paint;ink.fill();
 ink.strokeStyle=fashionRGB(cut.color,-54);ink.lineWidth=1.23;
 if(cut.start&&!cut.band){
   const belowWaist=new Path2D();
   belowWaist.rect(0,top+3,N,N-top-3);
   ink.save();ink.clip(belowWaist);ink.stroke();ink.restore();
 }else ink.stroke();
 ink.save();ink.clip();ink.lineCap="round";ink.lineJoin="round";
 if(cut.print!==undefined){
   const left=Math.floor(center-spread-7);
   if(cut.start&&cut.print!==7){
     const {size}=wardrobeTextiles[cut.print];
     const torso=turn<0?59:turn>0?69:64,origin=torso-32;
     const motifX=origin+Math.floor((left-origin)/size)*size;
     const motifY=cut.patternY;
     paintTextile(ink,cut.print,motifX,motifY+Math.floor((top-2-motifY)/size)*size,
       center+spread+9,hem+6,cut.tint);
   }else paintTextile(ink,cut.print,left,top-2,center+spread+9,hem+6,cut.tint);
   const clothShade=ink.createLinearGradient(center-spread,top,center+spread,hem+2);
   clothShade.addColorStop(0,"#22142655");clothShade.addColorStop(.39,"#fff5d112");
   clothShade.addColorStop(.70,"#23162b10");clothShade.addColorStop(1,"#25152c71");
   ink.fillStyle=clothShade;ink.fillRect(left,top-2,2*spread+17,hem-top+8);
 }
 const seam=(pts,color,line)=>{ink.beginPath();ink.moveTo(...pts[0]);for(const pt of pts.slice(1))ink.lineTo(...pt);ink.strokeStyle=color;ink.lineWidth=line;ink.stroke();};
 if(wrap){
   seam([[center+6,top+1],[center+3+flow*.45,top+6],[center+flow-1,hem+2]],fashionRGB(cut.color,-31),2.5);
   seam([[center+7,top+1],[center+4+flow*.45,top+6],[center+flow,hem+2]],fashionRGB(cut.color,24),.84);
   ink.fillStyle="#d9ae75";ink.fillRect(center+9,top+2,2.0,1.3);
 }else if(fitted){
   seam([[center+half,top+2],[center+8,top+6],[center-5,top+11],[center-11,top+11.9]],fashionRGB(cut.color,-29),2.6);
   seam([[center+half,top+1.2],[center+8,top+5.3],[center-4,top+10],[center-10,top+11]],fashionRGB(cut.color,24),.87);
 }else if(pleats)for(const j of [-9,-3,3,9]){
   const delta=j<0?-2.7:2.7;
   ink.beginPath();ink.moveTo(center+j*.79,top+1);ink.quadraticCurveTo(center+j+flow*.38,top+7,center+j*1.28+delta+flow,hem+2);
   ink.lineWidth=cut.print===undefined?2.8:1.65;
   ink.strokeStyle=cut.print===undefined?fashionRGB(cut.color,-23):"#28192251";ink.stroke();
   ink.beginPath();ink.moveTo(center+j*.79+.8,top+2);ink.quadraticCurveTo(center+j+.9+flow*.38,top+8,center+j*1.28+delta+flow+.92,hem+2);
   ink.lineWidth=.85;ink.strokeStyle=cut.print===undefined?fashionRGB(cut.color,24):"#ffdfad52";ink.stroke();
 }
 for(let y=top+5;y<=hem-1;y+=2)for(let x=Math.floor(center-spread);x<center+spread;x+=3){const n=(x*19+y*23+f*13+d*11)&15;if(n<4){ink.fillStyle=n<2?"#fff1cf21":"#281d3726";ink.fillRect(x+(n%2)*.69,y,.8,.68);}}
 if(cut.panel!==undefined&&d!==3)referencePanel(ink,cut.panel,cut.panelX,top-1,hem+1.3,side);
 if(tailored){
   const seamX=d===3?center:cut.panelX+1;
   seam([[seamX,top-1],[seamX+.6,top+5],[middle,hem-6],[middle+2,hem+1.6]],fashionRGB(cut.color,-36),1.35);
   if(d!==3)seam([[seamX+.85,top-1],[seamX+1.45,top+5],[middle+.8,hem-5]],fashionRGB(cut.color,20),.69);
 }
 if(cut.trim!==undefined)referenceTrim(ink,cut.trim,middle-spread-1,hem-5,2*spread+2,7);
 seam([[center-spread+flow,hem-tilt-1.35],[center+flow,hem+.65],[center+spread+flow,hem+tilt-1.3]],fashionRGB(cut.color,21),.82);
 if(!cut.start||cut.band)seam([[center-half,top+1],[center,top],[center+half,top+1]],fashionRGB(cut.color,-38),2.75);
 if(cut.band){
   ink.beginPath();ink.moveTo(center-half-1,top+2);ink.quadraticCurveTo(center,top+4,center+half+1,top+2);
   ink.lineWidth=3.7;ink.strokeStyle=fashionRGB(cut.color,cut.print===undefined?-22:-10);ink.stroke();
   ink.lineWidth=.68;ink.strokeStyle=cut.print===undefined?fashionRGB(cut.color,21):"#e7bd7a";ink.stroke();
 }
 if(cut.sash){
   const x=center+(turn===1?4:-6),y=top+2.8;
   ink.beginPath();ink.moveTo(x-2,y);ink.quadraticCurveTo(x-10,y+5,x-9,y+12);
   ink.lineTo(x-5,y+9);ink.quadraticCurveTo(x-3,y+5,x+1,y+1);ink.closePath();
   ink.fillStyle=fashionRGB(cut.color,-22);ink.fill();ink.strokeStyle="#47291e";ink.lineWidth=.75;ink.stroke();
   ink.beginPath();ink.ellipse(x,y,2.4,1.5,-.16,0,Math.PI*2);
   ink.fillStyle=fashionRGB(cut.color,25);ink.fill();ink.stroke();
 }
 if(!cut.start||cut.band)seam([[center-half+.8,top+.3],[center,top-.45],[center+half-.8,top+.3]],fashionRGB(cut.color,22),.68);
 ink.restore();
 if(cut.start&&!cut.band){
   const join=ink.createLinearGradient(0,top-1,0,top+3.25);
   join.addColorStop(0,"#000");join.addColorStop(1,"#0000");
   ink.globalCompositeOperation="destination-out";ink.fillStyle=join;ink.fillRect(0,top-1,N,5);
 }
 for(let y=top-1;y<=hem+3;y++)for(let x=38;x<91;x++){
   const i=(y*N+x)*4,r=px[i],gg=px[i+1],b=px[i+2];
   // Keep anything in front of the waist (hands and the reading prop).
   const skin=r-gg>17&&gg-b>9;
   const hand=skin&&(cut.arms?
     cut.arms.some(a=>Math.abs(a.hx-x)<7&&Math.abs(a.hy-y)<6):
     !cut.dress||(r<207&&(x<56||x>72)));
   if(px[i+3]&&(hand||(reading&&y<=95&&gg-r>4&&b>=gg+7&&gg>=54)))
     erase.data[i+3]=px[i+3]>205?255:px[i+3];
 }
 hands.putImageData(erase,0,0);ink.globalCompositeOperation="destination-out";ink.drawImage(covered,0,0);g.drawImage(w,0,0);
}


// Row 0 is hair. The remaining rows are front, profile and rear headwear.
const hairSprites={roundAfro:0,puff:1,compact:2,boxBraids:3,twists:5};
// Atlas row and [width, height, lift above the eyes] for front, profile and rear.
const hairDesigns={
 longLocs:{row:0, fit:[[64,72,40],[49,65,37],[58,66,37]]},
 shortLocs:{row:1, fit:[[58,46,34],[48,46,32],[51,48,34]]},
 cornrows:{row:2, fit:[[52,37,31],[47,42,30],[46,42,31]],scalp:true},
 bantu:{row:3, fit:[[56,53,41],[50,51,39],[54,55,41]],scalp:true}
};
const headwearSprites={
 navyCap:[0,55,28],ivyCap:[0,55,28,[73,100,72]],
 straw:[1,66,27],felt:[2,66,31],
 beret:[3,56,29],beretMoss:[3,56,29,[75,93,65]],
 turban:[4,55,29],turbanGold:[4,55,29,[164,117,54]],
 bandana:[5,0,0]
};
const referenceHeadwear={
 refIvoryCap:[0,46,22],refGreenCap:[0,46,22,[39,76,63]],
 refOchreWrap:[1,52,28],refCubeWrap:[2,53,39]
};
const referenceHeadArt=[];
const fallingHair={boxBraids:[hairSprites.boxBraids,5.2,1],twists:[hairSprites.twists,5.5,0]};

function headTile(row,column,pigment){
 const tile=headArt[row][column];
 if(!pigment)return tile;
 const key=[row,column,...pigment].join(",");
 if(headArtVariants.has(key))return headArtVariants.get(key);
 const art=canvas(), g=art.getContext("2d");
 g.drawImage(tile,0,0);
 const img=g.getImageData(0,0,headArtSize,headArtSize), pixels=img.data;
 for(let i=0;i<pixels.length;i+=4){
   if(!pixels[i+3])continue;
   const r=pixels[i],k=pixels[i+1],b=pixels[i+2];
   if(row){
     // Fabric is recolored independently from the cap patch and turban pin.
     if(column===0&&r>b+5||column===4&&r>b+15)continue;
     const shade=(.25*r+.60*k+.15*b)-(column===0?70:column===3?82:91);
     pixels.set(pigment.map(value=>clamp(value+shade,0,255)),i);
   }else{
     pixels.set(dyeHair(r,k,b,pigment),i);
   }
 }
 g.putImageData(img,0,0);
 headArtVariants.set(key,art);
 return art;
}

function designedHairTile(design,column,pigment){
 const tile=hairDesignArt[design.row][column];
 if(!pigment)return tile;
 const key=["hair",design.row,column,...pigment].join(",");
 if(headArtVariants.has(key))return headArtVariants.get(key);
 const dyed=canvas(),g=dyed.getContext("2d");
 g.drawImage(tile,0,0);
 const image=g.getImageData(0,0,headArtSize,headArtSize),pixels=image.data;
 for(let i=0;i<pixels.length;i+=4){
   if(!pixels[i+3])continue;
   const r=pixels[i],k=pixels[i+1],b=pixels[i+2];
   const tone=dyeHair(r,k,b,pigment);
   const scalp=design.scalp?
     clamp((r-k-27)/17,0,1)*clamp((k-b-10)/14,0,1)*clamp((r-76)/38,0,1):0;
   for(let c=0;c<3;c++)pixels[i+c]=tone[c]*(1-scalp)+pixels[i+c]*scalp;
 }
 g.putImageData(image,0,0);
 headArtVariants.set(key,dyed);
 return dyed;
}

function drawHeadSprite(g,tile,x,y,w,h,angle=0,mirror=false){
 g.save();
 g.translate(x,y);
 if(angle)g.rotate(angle);
 if(mirror)g.scale(-1,1);
 g.imageSmoothingEnabled=true;
 g.imageSmoothingQuality="high";
 g.drawImage(tile,-w/2,0,w,h);
 g.restore();
}

function drawBackNeck(g,anchor){
 const x=64+anchor.dx,y=59+anchor.dy*.35;
 g.beginPath();
 g.moveTo(x-7,y-7);g.quadraticCurveTo(x-5,y+3,x-8,y+8);
 g.quadraticCurveTo(x,y+12,x+8,y+8);
 g.quadraticCurveTo(x+5,y+2,x+7,y-7);g.closePath();
 const fill=g.createLinearGradient(x-8,y,x+7,y);
 fill.addColorStop(0,"#6e452f");fill.addColorStop(.52,"#a16644");fill.addColorStop(1,"#764a36");
 g.fillStyle=fill;g.fill();g.lineWidth=.95;g.strokeStyle="#573a31";g.stroke();
}

function drawDesignedHair(g,design,d,anchor,fit,pigment){
 const {turn,eyesY,covers,bottom}=fit;
 const column=d===3?2:turn?1:0;
 const [width,height,lift]=design.fit[column];
 const top=Math.max(1,eyesY-lift), length=Math.min(height,87-top);
 const x=turn?anchor.ear[0][0]+turn*3.5:64+anchor.dx;
 const tile=designedHairTile(design,column,pigment);
 if(d===3)drawBackNeck(g,anchor);
 g.save();
 if(covers){
   // The crown sits under the hat, with the hairline and lower ends visible.
   g.beginPath();
   g.rect(0,bottom-10,N,N-bottom+10);
   g.clip();
 }
 drawHeadSprite(g,tile,x,top,width,length,0,d===2);
 g.restore();
}

function drawProfileLocks(g,kind,d,f,anchor,fit,tile,width,long){
 const [earX,earY]=anchor.ear[0],{turn,covers,eyesY,bottom}=fit;
 const rear=offset=>earX-turn*offset;
 const swing=[0,-.9,.75,-.32][f],drop=long?17:5;
 const locks=[[-10,-3,1],[-5,1,5],[-1,3,10],[3,6,12],[7,9,8],[11,10,4]];
 for(const [j,[root,tip,length]] of locks.entries()){
   const x=rear(root), endX=rear(tip)+swing*(.55+j*.075);
   const y=covers?bottom-4+Math.max(0,root)*.31:eyesY-23+Math.abs(root)*.33;
   const end=earY+drop+length*(long ? .81 : .62);
   const dx=endX-x,dy=end-y;
   drawHeadSprite(g,tile,x,y,width+(j%3)*.29,Math.hypot(dx,dy),-Math.atan2(dx,dy),(j%2===0)!==(d===2));
   if(kind==="boxBraids"&&j%3===1){
     g.fillStyle="#ae794b";g.fillRect(endX-1.13,end-6,2.25,1.05);
   }
 }
}

function drawHairBehind(g,s,d,f,anchor,fit,pigment){
 const kind=s.hair, side=d===1||d===2, back=d===3, {cx,turn,covers,eyesY}=fit;
 if(back)drawBackNeck(g,anchor);
 const fall=fallingHair[kind];
 if(fall){
   const [column,width,long]=fall, tile=headTile(0,column,pigment);
   if(side){
     drawProfileLocks(g,kind,d,f,anchor,fit,tile,width,long);
     return;
   }
   const locks=back?
     [[-23,-21,2],[-18,-17,8],[-12,-12,12],[-6,-6,10],[0,1,14],[6,7,11],[12,13,12],[18,19,7],[23,22,2]]:
     [[-24,-24,2],[-20,-21,7],[-16,-17,10],[-12,-13,6],[12,13,7],[16,17,11],[20,21,8],[24,24,3]];
   if(back)locks.sort((a,b)=>Math.abs(b[0])-Math.abs(a[0]));
   const bounce=[0,-1.2,1,-.35][f];
   for(const [j,[root,tip,drop]] of locks.entries()){
     const y=Math.max(5,eyesY-(back?30:25)+Math.abs(root)*.35);
     const end=eyesY+(long?25:11)+drop*.72;
     const dx=tip-root+bounce, dy=end-y;
     drawHeadSprite(g,tile,cx+root,y,width+(j%3)*.45,Math.hypot(dx,dy),-Math.atan2(dx,dy),(j%2===0)!==(d===2));
     if(kind==="boxBraids"&&j%3===1){
       g.fillStyle="#ae794b";g.fillRect(cx+tip+bounce-1.2,end-6,2.4,1.1);
     }
   }
   return;
 }

 const round=kind==="roundAfro"&&!covers;
 const tuft=!covers&&(kind==="puff"||kind==="twobuns");
 const base=headTile(0,round?hairSprites.roundAfro:hairSprites.compact,pigment);
 const x=cx-turn*(round?1:2);
 const w=round?71:tuft?50:covers?49:54;
 const top=eyesY-(round?42:tuft?28:covers?28:32);
 const h=round?(side?56:58):tuft?(back?41:40):(side?45:47);
 drawHeadSprite(g,base,x,Math.max(2,top),w,h,0,d===2);

 if(tuft){
   const puff=headTile(0,hairSprites.puff,pigment);
   const lift=eyesY-48;
   if(kind==="puff"){
     drawHeadSprite(g,puff,cx-turn*9,Math.max(1,3+lift),37,30,turn*.10,d===2);
   }else{
     if(side){
       drawHeadSprite(g,puff,cx+turn*9,Math.max(1,10+lift),23,22,turn*.10,d===2);
       drawHeadSprite(g,puff,cx-turn*9,Math.max(1,7+lift),29,27,-turn*.10,d!==2);
     }else{
       drawHeadSprite(g,puff,cx-14,Math.max(1,7+lift),27,26,.10);
       drawHeadSprite(g,puff,cx+14,Math.max(1,7+lift),27,26,-.10,true);
     }
   }
 }
}

function drawBraidedCrown(g,kind,d,anchor,fit,pigment){
 const side=d===1||d===2, back=d===3, {cx,turn,eyesY,covers}=fit;
 const brow=eyesY-(side?10:8), top=eyesY-(covers?26:30);
 const bottom=back?eyesY+10:brow+6;
 const base=pigment||[62,43,42], cap=new Path2D();
 const left=cx-24,right=cx+24;
 if(side){
   const [earX,earY]=anchor.ear[0];
   const at=x=>earX+x*turn;
   const front=Math.abs(anchor.eye[0][0]-earX)+7;
   const rear=covers?12.8:15.5;
   cap.moveTo(at(front),brow+2);
   cap.bezierCurveTo(at(front+3),top+8,at(front-7),top-2,at(1),top-2);
   cap.bezierCurveTo(at(-rear+4),top-2,at(-rear-1),top+12,at(-rear),earY-8);
   cap.quadraticCurveTo(at(-rear+2),earY-3,at(-8),earY+.7);
   cap.quadraticCurveTo(at(-7),earY+1.2,at(-3),earY+.8);
   cap.bezierCurveTo(at(-6),earY-5,at(-1),earY-9,at(7),earY-8);
   cap.quadraticCurveTo(at(front-5),brow-3,at(front),brow+2);
 }else{
   cap.moveTo(left,bottom-3);
   cap.bezierCurveTo(left-3,top+16,left+4,top+1,cx-9,top-2);
   cap.bezierCurveTo(cx+7,top-5,right-4,top+1,right,top+15);
   cap.quadraticCurveTo(right+2,bottom-6,right-3,bottom);
   if(back){
     cap.quadraticCurveTo(cx+11,bottom+5,cx,bottom+5);
     cap.quadraticCurveTo(cx-11,bottom+6,left,bottom-3);
   }else{
     cap.quadraticCurveTo(cx+16,brow+1,cx+11,brow-2);
     cap.quadraticCurveTo(cx,brow-7,cx-11,brow-2);
     cap.quadraticCurveTo(cx-16,brow,left,bottom-3);
   }
 }
 cap.closePath();
 g.save();
 if(covers){g.beginPath();g.rect(0,fit.bottom-15,N,N-fit.bottom+15);g.clip();}
 const fill=g.createLinearGradient(cx-12,top,cx+11,bottom);
 fill.addColorStop(0,fashionRGB(base,4));
 fill.addColorStop(.56,fashionRGB(base,-15));
 fill.addColorStop(1,fashionRGB(base,side?-19:-25));
 g.fillStyle=fill;g.fill(cap);
 g.lineWidth=1.2;g.strokeStyle=fashionRGB(base,-30);g.stroke(cap);

 g.save();g.clip(cap);
 if(kind==="boxBraids"){
   const braid=headTile(0,hairSprites.boxBraids,pigment);
   for(let i=-3;i<=3;i++){
     const x=cx+i*6.35+turn*3,y=top-6+Math.abs(i)*2.1;
     const angle=i*(back?-.045:-.063)+turn*(side?.26:0);
     const rearSection=side&&(x-cx)*turn<0;
     const length=(rearSection?anchor.ear[0][1]+1:back?bottom+3:brow+9)-y;
     const part=new Path2D();
     part.moveTo(x-3.1,y);part.quadraticCurveTo(x-2.6,y+length*.55,x-3.1-Math.sin(angle)*length,y+length);
     g.lineCap="round";g.lineWidth=1.1;g.strokeStyle=fashionRGB(base,10);g.stroke(part);
     drawHeadSprite(g,braid,x,y,6.4,length+2,angle);
   }
 }else{
   const tile=headTile(0,hairSprites.twists,pigment);
   for(const i of [-3,3,-2,2,-1,1,0]){
     const x=cx+i*6+turn*5, y=top-5+Math.abs(i)*1.6;
     const angle=-i*.105+turn*.21;
     const rearSection=side&&(x-cx)*turn<0;
     const end=rearSection?anchor.ear[0][1]+1:back?bottom+8:brow+10;
     drawHeadSprite(g,tile,x,y,8.6,end-y,angle,i%2!==0);
   }
 }
 g.restore();
 g.restore();
}

const trackedHeads=[];
function trackNativeHead(px,ref,d){
 const face=d===1?[41,59]:d===2?[69,87]:[46,81];
 if(d===3){ // Back of the head: lower curls, no facial landmarks.
  let top=13;for(let y=5;y<=40;y++){
   let count=0;for(let x=49;x<=79;x++)if(px[(y*N+x)*4+3]>140)count++;
   if(count>=13){top=y;break;}
  }
  let refTop=13;for(let y=5;y<=40;y++){
   let count=0;for(let x=49;x<=79;x++)if(ref[(y*N+x)*4+3]>140)count++;
   if(count>=13){refTop=y;break;}
  }
  return [0,clamp(top-refTop,-7,9)];
 }
 const skin=(p,i)=>p[i+3]>160&&p[i]-p[i+1]>19&&p[i+1]-p[i+2]>10&&p[i]>84;
 let winner=[0,0],score=-Infinity;
 for(let dy=-8;dy<=15;dy++)for(let dx=-5;dx<=5;dx++){
   let q=0;
   for(let y=35;y<=62;y++)for(let x=face[0];x<=face[1];x++){
    const a=(y*N+x)*4,b=((y+dy)*N+x+dx)*4,sa=skin(ref,a),sb=skin(px,b);
    if(sa&&sb){q+=2.6-Math.min(1.08,Math.abs(ref[a]-px[b])*.015);}
    else if(sa||sb)q-=.85;
   }
   q-=Math.abs(dx)*.55+Math.abs(dy)*.25;
   if(q>score){score=q;winner=[dx,dy];}
 }
 return winner;
}
function offsetLandmarks(a,dx,dy){
 const offset=([x,y])=>[x+dx,y+dy];
 return {...a,dx,dy,eye:a.eye.map(offset),ear:a.ear.map(offset),face:a.face?offset(a.face):null};
}

function headwearFit(d,style,anchor) {
 const turn=d===1?-1:d===2?1:0;
 const eyesY=anchor.eye[0]?.[1]??48+anchor.dy;
 const ref=referenceHeadwear[style];
 const covers=Boolean(ref||headwearSprites[style]?.[1]);
 const bottom=eyesY-(ref&&ref[0]!==0?8:style.startsWith("turban")?7:10);
 return {cx:64+anchor.dx+turn,eyesY,covers,bottom,turn};
}

function headbandBounds(g,cx,y){
 const line=g.getImageData(24,Math.round(y),80,1).data;
 const mid=Math.round(cx)-24;
 let left=mid,right=mid;
 while(left>0&&line[(left-1)*4+3]>115)left--;
 while(right<79&&line[(right+1)*4+3]>115)right++;
 return [cx-clamp(mid-left,16,33),cx+clamp(right-mid,16,33)];
}

function drawHeadwear(g,d,s,fit){
 const {cx,bottom,turn,eyesY}=fit, back=d===3, side=Boolean(turn);
 const sprite=headwearSprites[s.head];
 const row=back?3:side?2:1;
 const reference=referenceHeadwear[s.head];
 if(reference){
   const [model,width,height,green]=reference;
   const tile=referenceHeadTile(model,row-1,green);
   const w=width+(side?(model===0?2:3):0);
   const x=cx+turn*(model===0?3:-1.2);
   drawHeadSprite(g,tile,x,Math.max(1,bottom-height),w,height,0,d===2);
   return;
 }
 if(fit.covers){
   const [column,width,height,dye]=sprite;
   const cap=column===0, straw=column===1, wrapped=column===4;
   const tile=headTile(row,column,dye);
   const w=width+(side?(cap?4:straw?2:0):0)-(back&&cap?3:0);
   const h=height+(side?(wrapped?3:straw?-1:0):0);
   const x=cx+turn*(cap?5:wrapped?-2:straw?2.5:2);
   const brim=bottom+(straw?(back?2.5:1.5):0);
   drawHeadSprite(g,tile,x,Math.max(1,brim-h),w,h,0,d===2);
   return;
 }
 const low=s.hair==="cornrows"||s.hair==="bantu";
 const y=eyesY-(low?13:15);
 const [left,right]=headbandBounds(g,cx,y+2);
 if(s.head==="bandana"){
   const tile=headTile(row,sprite[0]);
   const w=right-left+(!back?9:2),x=(left+right)/2+(back?0:side?-turn*4.5:4.5);
   drawHeadSprite(g,tile,x,y-9,w,back?17:18,0,d===2);
   return;
 }
 const gold=new Path2D(), middle=cx+turn*5;
 gold.moveTo(left,y+2);gold.quadraticCurveTo(middle,y+(back?7:-8),right,y+2);
 g.lineCap="round";
 g.lineWidth=2.7;g.strokeStyle="#65472d";g.stroke(gold);
 g.lineWidth=1.45;g.strokeStyle="#dfb373";g.stroke(gold);
 if(back)return;

 const crest=new Path2D();
 crest.moveTo(middle-9,y-1);crest.quadraticCurveTo(middle-4,y-3,middle,y-9);
 crest.quadraticCurveTo(middle+4,y-3,middle+9,y-1);
 g.lineWidth=2.1;g.strokeStyle="#65472d";g.stroke(crest);
 g.lineWidth=1.1;g.strokeStyle="#f1c780";g.stroke(crest);
 for(const [offset,dy,size] of [[0,-7,2.65],[-6,-3,1.25],[6,-3,1.25]]){
   const x=middle+offset;
   g.beginPath();g.moveTo(x,y+dy-size);g.lineTo(x+size*.72,y+dy);
   g.lineTo(x,y+dy+size);g.lineTo(x-size*.72,y+dy);g.closePath();
   g.fillStyle=offset?"#ffe0a2":"#dc808c";g.fill();
   g.lineWidth=.65;g.strokeStyle="#89543f";g.stroke();
   g.fillStyle="#fff1cb";g.fillRect(x-.4,y+dy-1,.8,.8);
 }
}

function referenceHeadTile(row,column,green){
 const tile=referenceHeadArt[row][column];
 if(!green)return tile;
 const key="reference-green-"+column;
 if(headArtVariants.has(key))return headArtVariants.get(key);
 const art=canvas(),g=art.getContext("2d");
 g.drawImage(tile,0,0);
 const image=g.getImageData(0,0,N,N),pixels=image.data;
 for(let i=0;i<pixels.length;i+=4){
   if(!pixels[i+3])continue;
   const light=.25*pixels[i]+.60*pixels[i+1]+.15*pixels[i+2];
   pixels.set(green.map(c=>clamp(c+(light-59)*.41,0,255)),i);
 }
 g.putImageData(image,0,0);headArtVariants.set(key,art);
 return art;
}

function drawProfileScarf(g,turn,earX,earY,frame,colors){
 const [dark,body,highlight]=colors;
 const base=hex(body), drift=[0,-.75,.85,.25][frame];
 // Mirror the cloth around the neck, including the knot at the front.
 g.save();
 g.translate(earX+turn*6.5,earY+14);
 g.scale(turn,1);
 g.lineJoin="round";g.lineCap="round";
 const cloth=(fill)=>{
   g.closePath();g.fillStyle=fill;g.fill();
   g.lineWidth=1;g.strokeStyle=dark;g.stroke();
 };
 const fold=(x1,y1,cx,cy,x2,y2,width,color)=>{
   g.beginPath();g.moveTo(x1,y1);g.quadraticCurveTo(cx,cy,x2,y2);
   g.lineWidth=width;g.strokeStyle=color;g.stroke();
 };
 g.beginPath();
 g.moveTo(1,1);g.bezierCurveTo(.2,5.4,-3,9,-4.5+drift,12);
 g.quadraticCurveTo(-2.6+drift,14,-.2+drift,14);
 g.bezierCurveTo(1.6,10.1,4.6,6.4,4.7,2.4);
 cloth(fashionRGB(base,-24));

 const tail=g.createLinearGradient(-2,9,5,11);
 tail.addColorStop(0,fashionRGB(base,-22));tail.addColorStop(.52,body);tail.addColorStop(1,fashionRGB(base,6));
 g.beginPath();
 g.moveTo(1.1,2);g.bezierCurveTo(2,6.4,.1,11.8,-.8+drift,15.2);
 g.quadraticCurveTo(1.8+drift,16.8,5.4+drift,16);
 g.bezierCurveTo(6.5,9.5,6.9,5,5.2,1.8);
 cloth(tail);
 fold(.1+drift,14.1,2.2+drift,15.1,5.2+drift,14.8,.8,highlight);
 for(let i=0;i<3;i++){
   const x=drift+.6+i*1.9;
   fold(x,15.9,x-.2,16.9,x-.26,17.6,.65,dark);
 }

 const wrap=g.createLinearGradient(0,-5,0,5);
 wrap.addColorStop(0,fashionRGB(base,12));wrap.addColorStop(.42,body);wrap.addColorStop(1,fashionRGB(base,-19));
 g.beginPath();
 g.moveTo(-8.2,-3.6);g.quadraticCurveTo(-2.2,-3.8,4.6,-1);
 g.quadraticCurveTo(8.2,-.2,7.4,3.1);
 g.quadraticCurveTo(4.2,5.4,.4,4.3);
 g.quadraticCurveTo(-4.8,3,-8.2,.6);
 g.quadraticCurveTo(-9.1,-1.5,-8.2,-3.6);
 cloth(wrap);
 fold(-7.2,-2.15,-1.2,-1.55,4.9,1,.85,highlight);
 fold(-4,.75,-.1,2.2,3.8,2.65,.8,fashionRGB(base,-23));

 g.beginPath();
 g.moveTo(4.4,.2);g.quadraticCurveTo(7.5,.4,7.5,2.8);
 g.quadraticCurveTo(5.9,5.4,3.8,4.1);g.quadraticCurveTo(2.8,2.5,4.4,.2);
 cloth(body);
 fold(4.6,.95,4.25,2.05,4.2,3,.7,highlight);
 g.restore();
}

function outfitAccessories(g,d,f,index,s,anchor,px,noseFit){
 const side=d===1||d===2, sense=d===1?-1:d===2?1:0, back=d===3;
 const soft=(pts,color,width=1)=>{
  g.beginPath();g.moveTo(...pts[0]);for(let i=1;i<pts.length;i++){
   const a=pts[i],b=pts[i+1];if(b)g.quadraticCurveTo(...a,(a[0]+b[0])/2,(a[1]+b[1])/2);else g.lineTo(...a);
  }
  g.lineWidth=width;g.lineCap="round";g.lineJoin="round";g.strokeStyle=color;g.stroke();
 };
 const skinAt=(x,y)=>{const p=(y*N+x)*4;return px[p+3]>140&&px[p]-px[p+1]>17&&px[p+1]-px[p+2]>9&&px[p]>=76;};
 const frontInk=canvas(),fg=frontInk.getContext("2d"), marks=canvas(),mg=marks.getContext("2d");
 // Neck accessories are clipped behind native fingers, book and curls.
 if(s.neck!=="none"){
  const layer=canvas(),ng=layer.getContext("2d"), oc=mg.createImageData(N,N);
   const cx=64+sense*8+anchor.dx*.7, apex=index===5?[75,77,80][f]??77:(back?68:side?69:71)+anchor.dy*.62;
  const [dark,body,highlight]=s.neck==="scarfTeal"?["#273d40","#457474","#86b1a1"]:
    s.neck==="scarfRed"?["#582a3d","#a65064","#d58a91"]:["#53412c","#dbaf64","#ffeabb"];
  ng.lineJoin="round";ng.lineCap="round";
  const line=(points,w,c)=>{
   ng.beginPath();ng.moveTo(...points[0]);for(const point of points.slice(1))ng.lineTo(...point);
   ng.strokeStyle=c;ng.lineWidth=w;ng.stroke();
  };
  const profileScarf=side&&s.neck.startsWith("scarf");
  const fabric=s.neck.startsWith("scarf")||s.neck==="kerchief";
  if(profileScarf){
   const [earX,earY]=anchor.ear[0];
   drawProfileScarf(ng,sense,earX,earY,f,[dark,body,highlight]);
  }else if(fabric){
   const ends=side?[cx-sense*9,cx+sense*8]:[cx-14,cx+14];
   ng.beginPath();ng.moveTo(ends[0],apex-7);ng.quadraticCurveTo(cx,apex-1,ends[1],apex-7);
   ng.quadraticCurveTo(ends[1]+sense,apex+1,cx,apex+2.8);ng.quadraticCurveTo(ends[0],apex+1,ends[0],apex-7);
   ng.fillStyle=body;ng.fill();ng.strokeStyle=dark;ng.lineWidth=1.1;ng.stroke();
   const knot=back?64:cx+(side?sense*-2:6);
   if(s.neck==="kerchief"){
    ng.beginPath();ng.moveTo(knot-6,apex-1);ng.lineTo(knot+6,apex-.7);ng.lineTo(knot+1,apex+10);ng.closePath();
    ng.fillStyle="#a15846";ng.fill();ng.strokeStyle="#5c342e";ng.stroke();
    line([[knot-1,apex+2],[knot+3,apex+2],[knot+1,apex+7]],1,"#eac28a");
   }else{
    const drift=[0,-1.5,1.3,.3][f]+(side?sense*3:0);
    ng.beginPath();ng.moveTo(knot-2,apex);ng.quadraticCurveTo(knot-2+drift,apex+8,knot+drift-3,apex+14);
    ng.lineTo(knot+drift+3,apex+15);ng.quadraticCurveTo(knot+4+drift,apex+8,knot+3,apex);ng.closePath();
    ng.fillStyle=body;ng.fill();ng.strokeStyle=dark;ng.stroke();
    line([[knot+drift-2,apex+11],[knot+drift+2.5,apex+12]],1.15,highlight);
    for(let x=-2;x<=2;x+=2)line([[knot+drift+x,apex+14],[knot+drift+x-.3,apex+16]],.67,dark);
   }
   line([[ends[0]+1,apex-4],[cx,apex-.8],[ends[1]-1,apex-4]],.95,highlight);
  }else{
   const x0=cx-(side?7.8:10),x1=cx+(side?8:10), drop=back?3:8;
   ng.beginPath();ng.moveTo(x0,apex-5);ng.quadraticCurveTo(cx,apex+drop,x1,apex-5);ng.lineWidth=2.25;ng.strokeStyle="#5f402e";ng.stroke();
   ng.strokeStyle=s.neck==="moon"?"#bad5d4":"#e6bd78";ng.lineWidth=1.16;ng.stroke();
   if(!back){
    if(s.neck==="moon"){
     ng.fillStyle="#bad5d4";ng.beginPath();ng.arc(cx,apex+3.5,2.55,.45,Math.PI*1.6);ng.quadraticCurveTo(cx-.5,apex+3.4,cx+2,apex+4.6);ng.fill();
    }else{
     ng.fillStyle="#8d5628";ng.beginPath();ng.ellipse(cx,apex+3.6,2.35,2.85,0,0,Math.PI*2);ng.fill();
     ng.fillStyle="#edaa58";ng.beginPath();ng.ellipse(cx-.38,apex+3.25,1.49,2.0,0,0,Math.PI*2);ng.fill();
    }
   }else{ng.fillStyle="#ffda89";ng.fillRect(cx-.7,apex-1.85,1.4,1.6);}
  }
  for(let y=56;y<=98;y++)for(let x=40;x<=87;x++){
   const q=(y*N+x)*4,r=px[q],v=px[q+1],b=px[q+2],a0=px[q+3];
   const prop=index===4&&b>v+5&&v>r+4&&v>59&&y>=65;
   const foregroundHand=(index===4||index===5||f===1||f===2)&&y>=70&&(Math.abs(x-cx)>8||index===4)&&skinAt(x,y);
   const curls=y<=64&&r>=v&&r-v<32&&b>=v-3&&b<r+10&&v<67;
   // The shaped profile wrap clears the curls. Keep the lower jaw in front
   // of its leading edge when the walking animation moves the face down.
   const jaw=profileScarf&&y<=anchor.ear[0][1]+12&&
     (x-anchor.ear[0][0])*sense>6&&skinAt(x,y);
   if(prop||foregroundHand||jaw||(!profileScarf&&curls))oc.data[q+3]=a0;
  }
  mg.putImageData(oc,0,0);ng.globalCompositeOperation="destination-out";ng.drawImage(marks,0,0);g.drawImage(layer,0,0);
 }
 if(s.pierce!=="none"){
  if(s.pierce==="earCuff"){
   for(const [x,y] of (back?[[41,54],[87,54]]:anchor.ear)){
    const k=side?-sense:x<64?-1:1;
    soft([[x+k*1.3,y-4.1],[x+k*2.0,y-2.45],[x+k*.45,y-1.34]],"#4b3340",2.25);
    soft([[x+k*1.3,y-4.1],[x+k*2.0,y-2.45],[x+k*.45,y-1.34]],"#e8c58c",1.1);
   }
  }else if(!back){
   const x=noseFit?.x??(side?(d===1?42.7:85.2):65.9)+anchor.dx;
   const y=noseFit?.y??anchor.eye[0][1]+6.6;
   if(s.pierce==="nostril"){g.fillStyle="#633f37";g.beginPath();g.arc(x,y,.99,0,7);g.fill();g.fillStyle="#f9e6c5";g.fillRect(x-.58,y-.6,1.15,1.07);}
   else {g.beginPath();g.ellipse(side?x+sense*.15:64+anchor.dx,y+1.2,1.58,1.3,0,.08,3.11);g.strokeStyle="#e6c287";g.lineWidth=1.03;g.stroke();}
  }
 }
 if(s.ring!=="none"||s.tattoo!=="none"){
  // Pick the actual visible hand from native skin pixels, excluding the face.
  const hand=[];
  for(const part of [-1,1]){
   let best=null, n=-1;
   for(let y=index===5?22:68;y<(index===5?66:99);y++)for(let x=25;x<103;x++){
    if(index===5&&y<60&&Math.abs(x-64)<25||part*(x-64)<(index===4?5:11)||!skinAt(x,y))continue;
    let q=0;for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++)if(skinAt(x+k,y+j))q++;
    const score=q+.025*y-.027*Math.abs(x-(part<0?43:83));
    if(score>n){n=score;best=[x,y];}
   }
   if(best&&n>14)hand.push(best);
  }
  if(hand.length){
   const [x,y]=hand.at(-1), [tx,ty]=hand[0];
   if(s.tattoo!=="none"){
    // Ink lies on the hand/wrist; it never paints a sleeve or the book.
    fg.strokeStyle=s.tattoo==="vine"?"#42372f":"#513442";fg.lineWidth=.85;fg.lineCap="round";
    fg.beginPath();
    if(s.tattoo==="vine"){fg.moveTo(tx-2.4,ty+2);fg.quadraticCurveTo(tx+.9,ty+1,tx+2,ty-2.6);fg.moveTo(tx-.8,ty+.9);fg.lineTo(tx-2.1,ty-.7);fg.moveTo(tx+.5,ty+.05);fg.lineTo(tx+2,ty+.7);}
    else {fg.moveTo(tx,ty-2.7);fg.lineTo(tx+2.3,ty);fg.lineTo(tx,ty+2.7);fg.lineTo(tx-2.15,ty);fg.closePath();fg.moveTo(tx-1,ty);fg.lineTo(tx+1,ty);}
    fg.stroke();
   }
   if(s.ring!=="none"){
    const hi=s.ring==="silver"?"#dbe4e6":"#ffe29e";
    fg.strokeStyle="#594644";fg.lineWidth=1.75;fg.beginPath();fg.moveTo(x-2.7,y+.6);fg.quadraticCurveTo(x-1,y+2.1,x+.65,y+1.35);fg.stroke();
    fg.strokeStyle=hi;fg.lineWidth=.91;fg.stroke();
    if(s.ring==="gemRing"){fg.fillStyle="#79c1a3";fg.fillRect(x-1.31,y+.5,1.7,1.48);}
   }
   const clip=mg.createImageData(N,N);
   for(const [cx,cy] of hand)for(let ix=cx-5;ix<=cx+5;ix++)for(let iy=cy-5;iy<=cy+5;iy++)if(skinAt(ix,iy))clip.data[(iy*N+ix)*4+3]=255;
   mg.putImageData(clip,0,0);fg.globalCompositeOperation="destination-in";fg.drawImage(marks,0,0);g.drawImage(frontInk,0,0);
  }
 }
}

function replaceNativeHair(px,i,x,y,row,d,f,anchor){
 const relativeY=y-anchor.dy;
 const lowerEdge=d===0?(row===5?61:64):67;
 if(x<17||x>110||relativeY<2||relativeY>lowerEdge)return false;
 const r=px[i],g=px[i+1],b=px[i+2];
 const skin=(q)=>px[q+3]>85&&px[q]>76&&px[q]-px[q+1]>26&&px[q+1]-px[q+2]>10;
 const effect=(q)=>{
   const r=px[q],g=px[q+1],b=px[q+2];
   return px[q+3]>90&&(b>r+32&&g>r+29||r>143&&g>96&&g>b+42);
 };
 const cloth=relativeY>=56&&b>r+6&&b>=g+14;
 if(cloth)return false;
 if(d===3)return true;
 const [cx,cy]=anchor.face, side=d===1||d===2;
 const face=((x-cx)/(side?13.5:16.7))**2+((y-cy-1)/17)**2<1;
 if((relativeY>=32&&face)||(relativeY>=56&&Math.abs(x-cx)<=8))return false;
 // Preserve the native ear, jaw and hand outlines, and the coloured action marks.
 // Use adjacent opaque pigment so dark pixels from the removed curls do not float.
 const nearFace=Math.abs(x-cx)<(side?24:24.5);
 const nearRaisedHand=row===5&&f!==0&&relativeY>=44&&(x<cx-24||f===2&&x>cx+24);
 const canBeSkin=(relativeY>=28&&nearFace)||nearRaisedHand;
 const canBeEffect=row>=4&&Math.abs(x-cx)>23;
 const nearBook=row===4&&relativeY>=59&&x>cx+7;
 if(canBeSkin||canBeEffect||nearBook){
   for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++){
     const q=i+(oy*N+ox)*4;
     const notebook=nearBook&&px[q+3]>100&&px[q+1]>px[q]+4&&px[q+2]>px[q+1]+5;
     if((canBeSkin&&skin(q))||(canBeEffect&&effect(q))||notebook)return false;
   }
 }
 return true;
}

function buildFrame(d,f,s){
 const key=JSON.stringify([d,f,s]); if(cache.has(key))return cache.get(key);
 const {px}=atlas[d][f], facing=d>=4?0:d, a=trackedHeads[d][f], create=canvas(),g=create.getContext("2d"), body=g.createImageData(N,N);
 const atlasRow=d, action=d>=4;
 d=facing;
 const look=wardrobeLooks[s.look], outfit=look?.top??s.outfit, top=wardrobeTops[outfit];
 const shirt=outfit==='field',denim=outfit==='denim',sport=outfit==='sport',knit=knitPalettes[outfit],tailored=shirt||denim||sport||!!knit, pigment=s.hairColor==="original"?null:hex(s.hairColor),
 fabric=s.fabric==="original"?null:hex(s.fabric), eye=s.eye==="original"?null:hex(s.eye);
 const headFit=headwearFit(d,s.head,a), replaceHair=headFit.covers||s.hair!=="up";
 const panel=tailored?new Uint8Array(N*N):null;
 const bottom=look?(look.bottom??'original'):s.pants;
 const cut=look?.skirt?{...look.skirt,skirt:true,dress:true,color:fabric||top.color,tint:fabric}:
   wardrobeBottoms[bottom]||lowerCuts[bottom];
 const lightShoe=lighterShoes[s.shoes], leg=legColors[bottom]||cut?.color, shoes=shoeColors[s.shoes];
 const legs=leg?new Uint8Array(N*N):null, uppers=shoes?new Uint8Array(N*N):null;
 const wardrobe=top?wardrobeFit(top,look,cut,d,f,atlasRow,fabric,px):null;
 const drape=look?.drape?{...look.drape,dress:true,color:wardrobe.color,tint:fabric}:cut?.skirt?cut:null;
 const bareGuide=cut?.hem?buildBareLegGuide(atlasRow,f,d):null, openShoe=openFootwear.has(s.shoes);
 const detailedLegs=Boolean(look?.skirt||wardrobeBottoms[bottom]?.hem);
 const vestColor=fabric||coatDefaults[s.outfit]||knit||[134,90,158];
 const vestTone=(amount,target=[23,20,32],opacity=1)=>"rgba("+vestColor.map((v,i)=>Math.round(v*(1-amount)+target[i]*amount)).join(",")+","+opacity+")";
 function pigmentAt(i,r,green,b,color,base,strength){
  const l=.25*r+.60*green+.15*b;
  const diff=l-base; for(let c=0;c<3;c++)body.data[i+c]=clamp(px[i+c]*(1-strength)+((color[c]+diff*1.13))*strength,0,255);
 }
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
   const i=(y*N+x)*4,alpha=px[i+3];if(!alpha)continue;
   const r=px[i],k=px[i+1],b=px[i+2];
   body.data.set([r,k,b,alpha],i);
   const inSleeve=action?(x<51||x>77):sleeveAt(x,y,d,f);
   const cuff=y>=79&&y<=92&&inSleeve&&k>=17&&b-r>=2&&r-k>=6&&aboveHand(px,x,y);
   const clothShade=b>=r+2&&r>=k+4&&r>=22&&k>=13;
   const jacket=y>=64&&y<jacketHem[d][f]&&clothShade;
   const backHem=d===3&&x>=53&&x<=75&&y>=jacketHem[d][f]-2&&y<=jacketHem[d][f]&&r>=35&&r-k>=7&&b-r>=4;
   const prior=i-4*N, overHem=px[prior]-px[prior+1]>=11&&px[prior+2]-px[prior]>=6;
   const panelCorner=d===0&&(x>=49&&x<=56||x>=72&&x<=79)||
     d===1&&x>=54&&x<=69||d===2&&x>=59&&x<=74;
   const panelHem=panelCorner&&y>=86&&y<=jacketHem[d][f]+1&&r>=38&&r-k>=11&&b-r>=6&&overHem;
   const shoulderSeam=tailored&&y>=66&&y<=81&&clothShade&&(
       d===1&&x>=60&&x<=68||d===2&&x>=60&&x<=68||
       (d===0||d===3)&&(x>=47&&x<=55||x>=73&&x<=81));
   // The two frontal gestures raise the forearms above the torso strip.
   // Recolour only purple textile on the upper outer arms, not the hand,
   // notebook, hair silhouette, or the yellow/blue celebratory rays.
   const raisedSleeve=action&&y>=43&&y<64&&(x<48||x>80)&&b-r>=6&&r-k>=9&&r>=35;
   const isLilac=jacket||cuff||backHem||panelHem||shoulderSeam||raisedSleeve;
   if(!replaceHair&&pigment&&hairCoverage(r,k,b,x,y,d,a)){
     body.data.set(dyeHair(r,k,b,pigment),i);
   }
   if(wardrobe){
     wardrobePixel(wardrobe,body,px,i,x,y,r,k,b,alpha,isLilac,raisedSleeve,atlasRow===4);
   }else if(isLilac){
    if(tailored){
     if(shirt&&(inSleeve||raisedSleeve)&&!panelHem){
       const gap=y>=76?wristGap(px,x,y):0;
       // A rolled hem: thin dark underside against the hand, lit fold above,
       // then a shallow crease returning to the main sleeve fabric.
       const warp=[0,-16,-6,13,10,-9,-3][gap];
       const sleeveColor=vestColor.map((v,c)=>Math.round(v*.86+[224,201,169][c]*.14)+warp);
       pigmentAt(i,r,k,b,sleeveColor,88,.94);
     }else{
       pigmentAt(i,r,k,b,vestColor,75,.94);
       panel[y*N+x]=alpha;
     }
    }else if(fabric)pigmentAt(i,r,k,b,fabric,83,.84);
   }
   // The native hem and cuff are foreground layers, so a trouser/shoe tint must not overwrite them.
   if(!isLilac&&(leg||shoes||lightShoe)&&y>=89&&y<=124&&x>=30&&x<=99){
     const cloth=b>=r&&r>=k-2&&b>=k+4&&r<108&&k<94;
     const shoeFabric=b>=r-3&&r>=k+15&&b>=k+14&&r>=58&&k>=25;
     // Separate the upper of the shoe from the leg and preserve laces/sole.
     const foot=lightShoe||cut?.hem?footSlot(atlasRow,f,x,y):null;
     const footMaterial=foot&&(foot.v>=(bareGuide?.55:.24)||foot.v>=-.09&&(shoeFabric||r>112&&k>101&&b>83));
     const tilt=d===1?-.07:d===2?.073:0;
     const hem=cut?.hem+(atlasRow===5&&f===2?-2:0)+(x-64)*tilt;
     const skinHem=cut?.skirt?(cut.dress?93:96)+(atlasRow===5&&f===2?-2:0)+(x-64)*tilt:hem;
     const openNative=openShoe&&nativeShoeUnderOpen(atlasRow,f,d,x,y,r,k,b,footMaterial);
     const profileContour=detailedLegs&&(d===1||d===2)&&b>=k-2&&b>=r-5&&k<96&&r-k<24;
     const bareCandidate=bareGuide&&y>skinHem&&y<=112&&!footMaterial&&!openNative&&
       (profileContour||b>=k+2&&b>=r-3&&k<103&&!(r-k>18&&b-r<14));
     const bare=bareCandidate?bareLegSkin(bareGuide,x,y,r,k,b,d,skinHem,alpha,detailedLegs?hem:undefined):null;
     if(openNative){body.data.fill(0,i,i+4);}
     else if(bare){body.data.set(bare,i);}
     else if(lightShoe&&footMaterial){
       const {u,v,slope}=foot,side=d===1||d===2;
       const toe=side?u*(d===1?-1:1):Math.abs(u)*.27;
       const soleAt=.71-Math.abs(slope)*.13, sole=v>soleAt;
       const l=.25*r+.60*k+.15*b, shade=clamp((l-69)*.44,-30,34);
       const rear=d===3?true:side?toe<-.36:v<.20;
       if(lightShoe.heel){
         const heelCut=lightShoe.heel===1?.32:.55;
         if(side&&v>.71&&toe>-heelCut&&toe<.24||v<.27&&Math.abs(u)>.82){body.data.fill(0,i,i+4);}
         else {
           const hue=rear||toe>.28||v>.50?lightShoe.color:[165,105,66];
           body.data.set(fashionTone(hue,v>.72?-19+shade*.23:shade*.60+5),i);
           if(Math.abs(v-.51)<.045)body.data.set(fashionTone(hue,shade+19),i);
         }
       }else{
         const band=s.shoes==="sandal"?Math.abs(v-(.40-u*.15))<.13||rear:
           s.shoes==="strappy"?Math.abs(v-(.34+u*.34))<.075||Math.abs(v-(.47-u*.31))<.075||rear:
           s.shoes==="flip"?Math.abs(v-(.55-Math.abs(u)*.42))<.076:
           s.shoes==="flat"?Math.abs(v-(.42-u*.22))<.09||Math.abs(v-(.42+u*.22))<.09:
           toe>.16||rear||v>.48;
         const trim=(s.shoes==="flip"||s.shoes==="flat")&&v<.17&&Math.abs(u)>.66 || s.shoes==="flip"&&v<.27&&Math.abs(u)>.85;
         if(trim){body.data.fill(0,i,i+4);}
         else{
           const tone=sole?fashionTone(lightShoe.color,-32):band?lightShoe.color:[162,103,66];
           body.data.set(fashionTone(tone,sole?(v>soleAt+.1?-10:5)+shade*.22:shade*.86+(band?12:0)),i);
         }
       }
     }else if(cloth||shoeFabric){
       const depth=shoeAnchor(px,x,y), onFoot=y>=(action?97:101)&&depth<=11.0&&(shoeFabric||depth<3.9);
       if(shoes&&onFoot&&shoeFabric){
         pigmentAt(i,r,k,b,shoes,75,.91);uppers[y*N+x]=alpha;
       }else if(cut?.hem&&!footMaterial&&!onFoot&&cloth&&y<=110&&!(r-k>18&&b-r<14)){
         if(y<=hem){
           pigmentAt(i,r,k,b,fashionTone(leg,y>hem-1.7?19:0),49,.94);
           legs[y*N+x]=alpha;
         }
       }else if(leg&&!cut?.hem&&!onFoot&&cloth&&y<=109&&!(r-k>18&&b-r<14)){
         pigmentAt(i,r,k,b,leg,49,.88);legs[y*N+x]=alpha;
       }
     }
   }
   if(eye&&a.eye.some(([X,Y])=>((x-X)/4)**2+((y-Y)/5)**2<1)&&r>k*1.05&&k>b*1.02&&r>47&&r<170) pigmentAt(i,r,k,b,eye,87,.72);
   if(replaceHair&&replaceNativeHair(px,i,x,y,atlasRow,d,f,a))body.data.fill(0,i,i+4);
 }
 if(wardrobe)finishExposedWrists(body,px,wardrobe,atlasRow===4);
 if(replaceHair){
   const design=hairDesigns[s.hair];
   if(design)drawDesignedHair(g,design,d,a,headFit,pigment);
   else drawHairBehind(g,s,d,f,a,headFit,pigment);
   const figure=canvas();
   figure.getContext("2d").putImageData(body,0,0);
   g.drawImage(figure,0,0);
   if(fallingHair[s.hair])drawBraidedCrown(g,s.hair,d,a,headFit,pigment);
 }else g.putImageData(body,0,0);
 if(openShoe)drawOpenFootwear(g,d,atlasRow,f,s.shoes);
 if(wardrobe)drawWardrobeTop(g,wardrobe);
 if(drape?.start)skirtOn(g,d,f,atlasRow,bottom,{
   ...drape,arms:wardrobe.arms,panelX:wardrobe.center+wardrobe.turn*4.5,patternY:wardrobe.shoulderY-32
 },px);
 else if(drape)skirtOn(g,d,f,atlasRow,bottom,drape,px);
 if(top?.armShape)drawReferenceSleeves(g,wardrobe,px,atlasRow===4);
 if(tailored&&!wardrobe){
   const layer=canvas(), art=layer.getContext("2d"), stencil=canvas(), mask=stencil.getContext("2d");
   const bits=mask.createImageData(N,N);for(let p=0;p<panel.length;p++)bits.data[p*4+3]=panel[p];
   mask.putImageData(bits,0,0);
   art.lineCap="round";art.lineJoin="round";
   const fabricPath=(pts,bias=0)=>{
     art.beginPath();art.moveTo(pts[0][0],pts[0][1]+bias);
     for(let i=1;i<pts.length-1;i++){
       const p=pts[i],q=pts[i+1];
       art.quadraticCurveTo(p[0],p[1]+bias,(p[0]+q[0])/2,(p[1]+q[1])/2+bias);
     }
     const last=pts.at(-1);art.lineTo(last[0],last[1]+bias);
   };
   const sewn=(pts)=>{
     fabricPath(pts,.45);art.strokeStyle=vestTone(.62,[25,19,25],.86);art.lineWidth=1.45;art.stroke();
     fabricPath(pts,-.4);art.strokeStyle=vestTone(.30,[249,217,169],.69);art.lineWidth=.58;art.stroke();
   };
   const hem=jacketHem[d][f];
   const pocket=(x,y,flip=1)=>{
     art.beginPath();art.moveTo(x,y);art.lineTo(x+flip*5.6,y-1.1);art.lineTo(x+flip*5.1,y+3.4);
     art.quadraticCurveTo(x+flip*2.4,y+4.8,x+flip*.1,y+4);art.closePath();
     art.fillStyle=vestTone(.32,[29,26,34],.93);art.fill();art.strokeStyle=vestTone(.51,[26,23,31]);art.lineWidth=.6;art.stroke();
     fabricPath([[x-.1,y],[x+flip*5.6,y-1.12]]);art.strokeStyle=vestTone(.34,[231,200,156],.84);art.lineWidth=.75;art.stroke();
     art.fillStyle="#ca9552";art.fillRect(x+flip*2.5,y+1,.9,.85);
   };
   if(knit){
     if(s.outfit==="cardigan"){
       const edge=d===0?[[53,67],[55,75],[54,hem-1]]:d===1?[[57,68],[57,75],[55,hem-1]]:d===2?[[70,68],[70,75],[73,hem-1]]:[[48,hem-2],[65,hem-1],[79,hem-2]];
       sewn(edge);
       if(d===0||d===2){art.fillStyle="#d9b275";for(const y of [74.5,79.5,83.5])art.fillRect(d===0?54:70,y,1.45,1.25);}
       if(d===0){pocket(49,80);pocket(77,80,-1);}
     }else{
       sewn(d===3?[[54,67],[57,74],[65,77],[72,74],[76,68]]:d===0?[[50,67],[57,71],[65,72],[72,71],[79,67]]:d===1?[[59,66],[65,72],[75,73]]:[[69,66],[63,72],[53,73]]);
       if(d===0){sewn([[50,78],[53,81],[56,83]]);sewn([[79,78],[76,81],[73,83]]);}
       if(d!==3){art.strokeStyle=vestTone(.61,[243,222,184],.91);art.lineWidth=.82;fabricPath(d===2?[[70,71],[71,77]]:[[57,71],[56,77]]);art.stroke();}
     }
   }else if(denim||sport){
     const stripe=sport?[235,223,177]:[206,182,148];
     const stripes=d===0||d===3?[[[44,73],[41,82],[43,87]],[[85,73],[87,82],[86,87]]]:
         d===1?[[[73,71],[77,78],[79,85]]]:[[[55,71],[51,78],[49,85]]];
     if(sport)for(const line of stripes){fabricPath(line);art.strokeStyle=vestTone(.76,stripe,.91);art.lineWidth=1.5;art.stroke();}
     else{
       sewn(d===3?[[51,72],[65,75],[77,72]]:d===0?[[45,71],[54,74],[60,73]]:d===1?[[58,71],[66,74],[75,73]]:[[70,71],[62,74],[53,73]]);
       if(d===0){pocket(48,77);pocket(79,77,-1);}
       else if(d===1)pocket(57,77);else if(d===2)pocket(70,77,-1);
     }
     if(d===3)sewn([[50,hem-2],[65,hem-1],[78,hem-2]]);
   }else if(d===3){
     sewn([[49,72],[54,74],[61,74.8],[69,74.8],[76,73.3],[80,71]]);
     sewn([[54,hem-1.6],[60,hem-1.2],[66,hem-.95],[72,hem-1.15],[76,hem-1.55]]);
   }else{
     const arm=d===0?[[[50,69],[53,73],[52,79]],[[78,69],[75,73],[76,79]]]:
       d===1?[[[59,67],[64,71],[65,77],[65,82]]]:[[[69,67],[64,71],[63,77],[63,82]]];
     for(const l of arm)sewn(l);
     if(d===0){pocket(47.5,79.5);pocket(80.5,79.5,-1);}
     else if(d===1)pocket(56.8,79.5);
     else pocket(71.2,79.5,-1);
   }
   art.globalCompositeOperation="destination-in";art.drawImage(stencil,0,0);
   g.drawImage(layer,0,0);
 }
 function materialMarks(bits,draw){
   const layer=canvas(),ink=layer.getContext("2d"),mask=canvas(),m=mask.getContext("2d"),fields=m.createImageData(N,N);
   for(let p=0;p<bits.length;p++)fields.data[p*4+3]=bits[p];
   m.putImageData(fields,0,0);draw(ink);ink.globalCompositeOperation="destination-in";ink.drawImage(mask,0,0);g.drawImage(layer,0,0);
 }
 if(legs)materialMarks(legs,ink=>{
   ink.lineWidth=.9;ink.lineCap="round";
   const left=d===1?48:d===2?49:49,right=d===1?68:d===2?76:77;
   if(cut?.sport){
     const side=d===1||d===2, turn=d===1?-1:1;
     const guide=buildBareLegGuide(atlasRow,f,d);
     for(const [j,{hip,kneeX,kneeY,ankleX,ankleY}] of guide.entries()){
       const offset=side?turn*-4.8:j===0?-5.8:5.8;
       ink.beginPath();ink.moveTo(hip+offset,89);
       ink.quadraticCurveTo(kneeX+offset,kneeY-1,ankleX+offset*.63,Math.min(cut.hem??110,ankleY+1));
       ink.strokeStyle="#91bbb2a3";ink.lineWidth=1.05;ink.stroke();
     }
   }else if(bottom==="cargo"||bottom==="ochreShort"){
     for(const x of [left,right]){ink.fillStyle="#3440329f";ink.fillRect(x,94,6,6);ink.fillStyle="#b7ab77";ink.fillRect(x,94,6,1);ink.fillStyle="#c59d66";ink.fillRect(x+2.4,96,1,1);}
   }else{
     for(const x of [left,right]){
       ink.beginPath();ink.moveTo(x,92);ink.quadraticCurveTo(x+(x<64?-1.3:1.3),99,x+(x<64?-2:2),106);
       ink.strokeStyle=cut?.formal?fashionRGB(leg,20):
         ["jeans","denimShort","chino"].includes(bottom)?"#c2a685aa":bottom==="tailor"?"#a5a6bdad":"#efbea5d9";ink.stroke();
     }
   }
 });
 if(uppers)materialMarks(uppers,ink=>{
   ink.strokeStyle=s.shoes==="ivory"?"#74604a":"#ecd8b0";ink.lineWidth=1.04;ink.lineCap="round";
   for(const [x,y] of [[46,109],[63,108],[78,109]]){ink.beginPath();ink.moveTo(x-4,y+2);ink.lineTo(x+3,y-2);ink.stroke();}
 });
 const path=(pts)=>{g.beginPath();g.moveTo(...pts[0]);for(const p of pts.slice(1))g.lineTo(...p)};
 // Fit around the visible sclera each pose. Asymmetry between the two
 // views comes from the native art, not from an oversized mirrored frame.
 const measured=a.eye.map(([X,Y])=>{
   let left=128,right=0,top=128,bottom=0;
   for(let ey=Y-6;ey<=Y+6;ey++)for(let ex=X-7;ex<=X+7;ex++){
     const q=(ey*128+ex)*4,r=px[q],b=px[q+2],green=px[q+1];
     if(px[q+3]>180&&r>=147&&green>=120&&b>=82&&r-green<38&&green-b<47){
       left=Math.min(left,ex);right=Math.max(right,ex);top=Math.min(top,ey);bottom=Math.max(bottom,ey);
     }
   }
   if(right<=left)return {x:X,y:Y,base:Y+4,w:d===0?5.3:3.75,h:5};
   return {x:X*.58+(left+right)*.21,y:(top+bottom)*.5+.15,base:bottom,w:d===0?5.4:3.9,h:Math.max(4.7,(bottom-top)/2+.95)};
 });
 const noseFit=drawFaceFeatures(g,d,atlasRow,f,a,px,measured,s);
 if(s.face!=="none"&&measured.length){
   const detail=canvas(),pg=detail.getContext("2d"),clip=canvas(),cg=clip.getContext("2d");
   const mask=cg.createImageData(N,N);
   for(let y=45;y<66;y++)for(let x=31;x<96;x++){
     const i=(y*N+x)*4,r=px[i],green=px[i+1],b=px[i+2];
     if(r-green>21&&green-b>12&&r>100)mask.data[i+3]=px[i+3];
   }
   cg.putImageData(mask,0,0);
   for(const [i,o] of measured.entries()){
     const toward=d===1?1:d===2?-1:(i?1:-1);
     if(s.face==="freckle"){
       pg.fillStyle="#643525";
       const dots=d===0?[[-2,1],[.6,2],[3.1,1.0],[5.6,3.2],[7.3,2.1]]:
          [[1.1,1.7],[3,1.0],[5.3,2.5],[7.1,2.1],[5.2,4.6]];
       for(const [j,[dx,dy]] of dots.entries()){
         pg.beginPath();pg.arc(o.x+dx*toward,o.base+1.8+dy,j===2?1.03:.76,0,2*Math.PI);pg.fill();
       }
     }else{
       const x=o.x+toward*.2,y=o.base+2.9;
       const stripe=(dx,dy,color,w)=>{pg.beginPath();pg.moveTo(x+toward*dx,y+dy);
           pg.quadraticCurveTo(x+toward*(dx+3),y+dy+1.15,x+toward*(dx+6.3),y+dy-.28);
           pg.strokeStyle=color;pg.lineCap="round";pg.lineWidth=w;pg.stroke();};
       stripe(0,0,"#9c4739",2.22);stripe(1.95,2.75,"#edbd7c",1.38);
     }
   }
   pg.globalCompositeOperation="destination-in";pg.drawImage(clip,0,0);g.drawImage(detail,0,0);
 }
 if(s.ear!=="none")for(const [x,y] of a.ear){
   if(s.ear==="hoop"){g.beginPath();g.ellipse(x,y+1.5,1.65,2.55,0,0,2*Math.PI);g.strokeStyle="#653c32";g.lineWidth=1.3;g.stroke();g.strokeStyle="#e9b96c";g.lineWidth=.66;g.stroke()}
   else{g.beginPath();g.arc(x,y,1.45,0,Math.PI*2);g.fillStyle="#714735";g.fill();g.beginPath();g.arc(x-.25,y-.28,.84,0,Math.PI*2);g.fillStyle="#ffcc79";g.fill()}
 }
 if(s.glasses!=="none"&&measured.length){
   const feline=s.glasses==="wing", dark=feline?"#362135":"#372629", rim=feline?"#8e5277":"#654337", sparkle=feline?"#bd779e":"#bc825d";
   // Recenter towards each iris anchor rather than the outside white highlight.
   const lenses=measured.map((l,k)=>({
     x:l.x*.64+a.eye[k][0]*.36+(d===1?-.12:d===2?.12:0),
     y:l.y+.46,
     w:l.w+(d===0?.42:.39),
     h:l.h+.42
   }));
   const stroke=(width,color=dark)=>{g.lineWidth=width;g.lineJoin="round";g.lineCap="round";g.strokeStyle=color;g.stroke()};
   if(d===0){
     const [L,R]=lenses;
     g.beginPath();g.moveTo(L.x+L.w-.16,L.y-.08);
     g.quadraticCurveTo((L.x+R.x)*.5,(L.y+R.y)*.5-1.97,R.x-R.w+.21,R.y-.08);stroke(1.38);
     path([[L.x-L.w+.1,L.y-.71],[a.ear[0][0]+2.15,L.y-.27]]);stroke(1.07);
     path([[R.x+R.w-.1,R.y-.71],[a.ear[1][0]-2.15,R.y-.27]]);stroke(1.07);
   }else{
     const l=lenses[0],[u,v]=a.ear[0],side=d===1?1:-1,front=l.x+side*(l.w-.34),hinge=u-side*2.2;
     g.beginPath();g.moveTo(front,l.y-.43);g.quadraticCurveTo((front+hinge)*.5,l.y-.51,hinge,v-4.05);stroke(1.3);
     g.beginPath();g.moveTo(front+.28*side,l.y-.65);g.lineTo(front+4.1*side,l.y-.84);stroke(.47,rim);
   }
   for(const [k,l] of lenses.entries()){
     const {x,y,w,h}=l,outer=d===0?(k?1:-1):d===1?-1:1;
     g.beginPath();
     if(!feline)g.ellipse(x,y+.05,w,h,0,0,2*Math.PI);
     else{
       g.moveTo(x-outer*w,y-h*.68);g.quadraticCurveTo(x,y-h*.86,x+outer*w,y-h*.98);
       g.quadraticCurveTo(x+outer*w*1.04,y+h*.79,x+outer*.4,y+h*.9);
       g.quadraticCurveTo(x-outer*w*.97,y+h*.97,x-outer*w,y-h*.68);g.closePath();
     }
     stroke(1.97);stroke(.92,rim);
     g.beginPath();g.moveTo(x-w*.51,y-h*.84);g.quadraticCurveTo(x,y-h*(feline?.87:1.14),x+w*.49,y-h*.93);stroke(.49,sparkle);
   }
 }
 if([s.neck,s.pierce,s.tattoo,s.ring].some(v=>v&&v!=="none"))outfitAccessories(g,d,f,atlasRow,s,a,px,noseFit);
 if(s.head!=="none")drawHeadwear(g,d,s,headFit);
 if(cache.size>120)cache.delete(cache.keys().next().value);cache.set(key,create);return create;
}

let loading;
const art=window.V.PersonalizedArt={
 ready:false,
 load(){
   if(loading)return loading;
   loading=prepare().then(()=>{art.ready=true;return art;}).catch(error=>{loading=null;throw error;});
   return loading;
 },
 frame(row,frame,look){return art.ready?buildFrame(row,frame,look):null;},
 stock(row,frame){return atlas[row]?.[frame]?.image??null;}
};
async function prepare(){
const im=new Image();im.src=typeof localArt==="undefined"?"assets/original.webp":localArt;
const headArtImage=new Image();
headArtImage.src=typeof localHeadArt==="undefined"?"assets/cabelos-e-acessorios.webp":localHeadArt;
const hairDesignImage=new Image();
hairDesignImage.src=typeof localHairDesign==="undefined"?"assets/penteados.webp":localHairDesign;
const referenceHeadImage=new Image();
referenceHeadImage.src=typeof localReferenceHeadwear==="undefined"?"assets/aderecos-referencias.webp":localReferenceHeadwear;
await Promise.all([im.decode(), headArtImage.decode(), hairDesignImage.decode(), referenceHeadImage.decode(), loadWardrobeTextiles()]);
 for(let row=0;row<4;row++){
   hairDesignArt[row]=[];
   for(let column=0;column<3;column++){
     const tile=canvas();
     tile.getContext("2d").drawImage(hairDesignImage,column*headArtSize,row*headArtSize,headArtSize,headArtSize,0,0,headArtSize,headArtSize);
     hairDesignArt[row][column]=tile;
   }
   if(row<3){
     referenceHeadArt[row]=[];
     for(let column=0;column<3;column++){
       const tile=canvas();
       tile.getContext("2d").drawImage(referenceHeadImage,column*N,row*N,N,N,0,0,N,N);
       referenceHeadArt[row][column]=tile;
     }
   }
   headArt[row]=[];
   for(let column=0;column<(row?6:7);column++){
     const tile=canvas();
     tile.getContext("2d").drawImage(headArtImage,column*headArtSize,row*headArtSize,headArtSize,headArtSize,0,0,headArtSize,headArtSize);
     headArt[row][column]=tile;
   }
 }

 for(let d=0;d<6;d++){atlas[d]=[];
   for(let f=0;f<4;f++){const image=canvas(),g=image.getContext("2d",{willReadFrequently:true});g.drawImage(im,f*N,d*N,N,N,0,0,N,N);atlas[d][f]={image,px:g.getImageData(0,0,N,N).data};}}
 for(let d=0;d<6;d++){
   const facing=d>=4?0:d, ref=atlas[facing][0].px;
   trackedHeads[d]=atlas[d].map(({px})=>offsetLandmarks(anchors[facing][0],...trackNativeHead(px,ref,facing)));
 }
}
});
