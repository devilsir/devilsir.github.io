import {P,luz} from './models3d.js';

export const ARCH={wall:.18,entrance:1.3,doorHeight:2.14};
export function frameOpening(k,x,z,w,h,y=0,{depth=.12,frame=.055,glass=true,open=false,mat=P.aco}={}){
  for(const side of [-1,1])k.caixa(frame,h,depth,mat,x+side*(w-frame)/2,y,z,{b:.006});
  k.caixa(w-2*frame,frame,depth,mat,x,y+h-frame,z,{b:.005});
  k.caixa(w-2*frame,.028,depth+.075,P.grafite,x,y,z,{b:.004});
  const paneW=(w-2*frame)/2;
  if(glass){
    for(const side of [-1,1]){
      const px=x+side*(open?w*.40:paneW/2);
      const span=open?w*.16:paneW-.025;
      k.caixa(span,h-frame-.035,.022,P.vidro,px,y+.03,z,{b:0});
      k.caixa(.025,h-frame-.035,.034,mat,px-side*(span/2-.012),y+.03,z+.021,{b:.002});
      k.caixa(.025,.14,.042,P.cromo,px-side*(span/2+.014),y+h*.47,z+.045,{b:.005});
    }
  }
}
export function wallBay(k,x,w,h,mat,{z=0,door=false,window=false,shade=0x253442,lit=false,dc=false}={}){
  const t=ARCH.wall,yWin=.81,hWin=1.43,wWin=Math.min(w-.40,w*.73),doorWidth=ARCH.entrance,doorH=ARCH.doorHeight;
  if(door){
    const s=(w-doorWidth)/2;
    if(s>.001)for(const q of [-1,1])k.caixa(s,h,t,mat,x+q*(doorWidth+s)/2,0,z,{b:0});
    k.caixa(doorWidth,h-doorH,t,mat,x,doorH,z,{b:0});frameOpening(k,x,z+.025,doorWidth,doorH,0,{open:true});return;
  }
  if(!window||wWin<.3){k.caixa(w,h,t,mat,x,0,z,{b:0});return;}
  const s=(w-wWin)/2;
  k.caixa(w,yWin,t,mat,x,0,z,{b:0});k.caixa(w,h-yWin-hWin,t,mat,x,yWin+hWin,z,{b:0});
  for(const q of [-1,1])k.caixa(s,hWin,t,mat,x+q*(wWin+s)/2,yWin,z,{b:0});
  k.caixa(wWin+.09,.045,t+.10,P.claro,x,yWin-.035,z,{b:.005});
  k.caixa(wWin,.036,t+.015,P.grafite,x,yWin,z,{b:.004});
  for(const q of [-1,0,1])k.caixa(.045,hWin-.03,.10,P.aco,x+q*(wWin/2-.023),yWin+.02,z,{b:.004});
  k.caixa(wWin,.045,.10,P.aco,x,yWin+hWin-.045,z,{b:.005});
  k.caixa(wWin-.07,hWin-.10,.018,P.vidro,x,yWin+.055,z-.06,{b:0});
  k.caixa(wWin-.085,hWin-.12,.018,lit?{c:0xffdaab,e:.58,r:.46,l:'envAcoustic'}:{c:shade,r:.6,l:'envPlaster'},x,yWin+.065,z-.16,{b:0});
}
export function wallLight(k,x,y,z,w,dc=false){
  k.caixa(w,.065,.092,{c:dc?0x303c48:0x605b52,r:.58,l:'furnitureEnamel'},x,y,z,{b:.012});
  k.caixa(w-.045,.032,.057,luz(dc?0xdceeff:0xffe1b8,5.8),x,y-.019,z+.02,{b:.008});
  for(const q of [-1,1])k.caixa(.042,.035,.10,P.aco,x+q*(w*.5-.022),y+.016,z,{b:.003});
}
