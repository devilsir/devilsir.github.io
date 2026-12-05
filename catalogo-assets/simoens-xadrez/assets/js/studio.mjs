import {useLayoutEffect} from '../vendor/esm/165657ceb040a70fb178.mjs';
import {useThree} from '../vendor/esm/a8accaddd22d9ad368dd.mjs';
import {DataTexture,EquirectangularReflectionMapping,SRGBColorSpace} from '../vendor/esm/f81291fe84ec02e0ba5d.mjs';

// Small, local reflection rig. No external sky/HDR and no second renderer.
export function StudioEnvironment(){
  const {scene}=useThree();
  useLayoutEffect(()=>{
    const w=128,h=64,pixels=new Uint8Array(w*h*4);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const light=(cx,cy,rx,ry)=>{
        const a=Math.min(Math.abs(x-cx),w-Math.abs(x-cx))/rx;
        return Math.max(0,1-(a**8+(Math.abs(y-cy)/ry)**8));
      };
      const key=light(17,39,8,16), rim=light(79,46,10,10), fill=light(107,34,14,19);
      const floor=y/h<0.39?14:26;
      const i=(y*w+x)*4;
      pixels[i]=Math.min(255,floor+220*key+110*rim+85*fill);
      pixels[i+1]=Math.min(255,floor+225*key+155*rim+100*fill);
      pixels[i+2]=Math.min(255,floor+220*key+220*rim+115*fill);
      pixels[i+3]=255;
    }
    const texture=new DataTexture(pixels,w,h);
    texture.mapping=EquirectangularReflectionMapping;
    texture.colorSpace=SRGBColorSpace;
    texture.needsUpdate=true;
    const previous=scene.environment;
    scene.environment=texture;
    return()=>{if(scene.environment===texture)scene.environment=previous;texture.dispose();};
  },[scene]);
  return null;
}