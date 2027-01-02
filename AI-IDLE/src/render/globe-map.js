import * as THREE from 'three';

export const ll2v=(lat,lon,r=1)=>{const p=(90-lat)*Math.PI/180,t=(lon+180)*Math.PI/180;return new THREE.Vector3(-r*Math.sin(p)*Math.cos(t),r*Math.cos(p),r*Math.sin(p)*Math.sin(t));};
export const ll2uv=(lat,lon)=>[(((lon+180)%360)+360)%360/360,(Math.max(-90,Math.min(90,lat))+90)/180];
export function globePixelRatio(w,h,dpr=1,quality='medio',maxSize=8192){
 const cap={baixo:1.15,medio:1.55,alto:2,ultra:2}[quality]||1.55,budget={baixo:1.8e6,medio:3e6,alto:4.5e6,ultra:5.5e6}[quality]||3e6;
 return Math.min(dpr||1,cap,Math.sqrt(budget/Math.max(1,w*h)),maxSize/Math.max(1,w,h));
}
export function globeMapDetail(w,h,dpr,quality,maxSize,memory=4){
 const limit=Math.pow(2,Math.floor(Math.log2(Math.max(1,maxSize||2048))));
 return Math.min(limit,quality==='baixo'||Math.min(w,h)<650||Math.max(w,h)*dpr<1300||memory<4?2048:4096);
}
export const mapFiles=w=>({color:new URL('../../assets/globe/earth-'+(w>=4096?4096:2048)+'.jpg',import.meta.url).href,mask:new URL('../../assets/globe/earth-mask-'+(w>=4096?2048:1024)+'.png',import.meta.url).href});
function fitTexture(t,limit,anisotropy){
 if(t.image.width>limit){const c=document.createElement('canvas');c.width=limit;c.height=limit/2;c.getContext('2d').drawImage(t.image,0,0,c.width,c.height);t.image=c;}
 t.flipY=true;t.colorSpace=THREE.NoColorSpace;t.wrapS=THREE.RepeatWrapping;t.wrapT=THREE.ClampToEdgeWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=Math.max(1,Math.min(8,anisotropy||1));t.needsUpdate=true;return t;
}
export function mapLoader({load,apply,fail,anisotropy=1}){
 let request=0,wanted=0,current=null;
 async function select(width){
  if(wanted===width)return;wanted=width;const sequence=++request;
  for(const size of width>2048?[4096,2048]:[width]){
   const urls=mapFiles(size),settled=await Promise.allSettled([load(urls.color),load(urls.mask)]);
   if(sequence!==request){for(const x of settled)if(x.status==='fulfilled')x.value.dispose();return;}
   if(settled.some(x=>x.status==='rejected')){for(const x of settled)if(x.status==='fulfilled')x.value.dispose();continue;}
   const [a,b]=settled.map(x=>x.value);
   try{const color=fitTexture(a,size,anisotropy),mask=fitTexture(b,Math.max(1,size/2),anisotropy);
    const previous=current;current=[color,mask];apply(color,mask,size);previous?.forEach(t=>t.dispose());return;
   }catch{a.dispose();b.dispose();}
  }
  fail?.(!!current);
 }
 return {select,get width(){return wanted;},get loaded(){return !!current;}};
}
export function visibleGlobePoint(point,eye,radius=1){
 const d=point.clone().sub(eye),den=d.lengthSq();if(!den)return true;
 const t=THREE.MathUtils.clamp(-eye.dot(d)/den,0,1);
 return eye.clone().addScaledVector(d,t).lengthSq()>=(radius-.0009)**2;
}
export class SurfaceCurve extends THREE.Curve{
 constructor(points,r=1.006){super();this.base=new THREE.CatmullRomCurve3(points,false,'centripetal');this.r=r;this.arcLengthDivisions=400;}
 getPoint(t,target=new THREE.Vector3()){return this.base.getPoint(t,target).normalize().multiplyScalar(this.r);}
}
export function placeGlobeLabels(entries,width,height){
 const placed=[],choices=[[0,-1],[0,1],[1,0],[-1,0]];
 const sorted=[...entries].sort((a,b)=>(b.priority||0)-(a.priority||0));
 for(const e of sorted){
  let chosen=null,order=[e.last,...choices.map((_,i)=>i)].filter((i,j,a)=>Number.isInteger(i)&&a.indexOf(i)===j);
  for(const i of order){
   const [dx,dy]=choices[i],x=e.x+(dx*(e.w/2+11)),y=e.y+(dy*(e.h/2+15)),box=[x-e.w/2,y-e.h/2,x+e.w/2,y+e.h/2];
   if(box[0]<6||box[1]<6||box[2]>width-6||box[3]>height-6||placed.some(a=>a.box[0]<box[2]+4&&a.box[2]>box[0]-4&&a.box[1]<box[3]+4&&a.box[3]>box[1]-4))continue;
   chosen={id:e.id,x,y,box,choice:i};break;
  }
  if(chosen)placed.push(chosen);
 }
 return placed;
}
