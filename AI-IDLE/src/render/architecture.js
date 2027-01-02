import {rectangularShell,framedOpening} from './surface-assembly.js';
import {P,luz} from './models3d.js';

export const ARCH={wall:.18,entrance:1.3,doorHeight:2.14};
export function frameOpening(k,x,z,w,h,y=0,{depth=.12,frame=.055,glass=true,open=false,mat=P.aco}={}){
  rectangularShell(k,[x-w/2,y,x+w/2,y+h],depth,mat,[[x-w/2+frame,y,x+w/2-frame,y+h-frame]],z);
  k.caixa(w-2*frame,.028,depth+.075,P.grafite,x,y,z,{b:.004});
  if(glass){
    const paneW=(w-2*frame)/2;
    for(const side of [-1,1]){
      const px=x+side*(open?w*.39:paneW/2),span=open?w*.13:paneW-.018;
      framedOpening(k,px,y+.034,span,h-frame-.04,z+.017,mat,{depth:.034,frame:.017,mullions:0,glass:P.vidro});
      k.caixa(.025,.14,.042,P.cromo,px-side*(span/2-.022),y+h*.47,z+.051,{b:.005});
    }
  }
}
export function wallBay(k,x,w,h,mat,{z=0,door=false,window=false,shade=0x253442,lit=false,dc=false}={}){
  const t=ARCH.wall,yWin=.81,hWin=1.43,wWin=Math.min(w-.40,w*.73),doorWidth=ARCH.entrance,doorH=ARCH.doorHeight;
  if(door){
    rectangularShell(k,[x-w/2,0,x+w/2,h],t,mat,[[x-doorWidth/2,0,x+doorWidth/2,doorH]],z);
    frameOpening(k,x,z+.025,doorWidth,doorH,0,{open:true});return;
  }
  if(!window||wWin<.3){rectangularShell(k,[x-w/2,0,x+w/2,h],t,mat,[],z);return;}
  rectangularShell(k,[x-w/2,0,x+w/2,h],t,mat,[[x-wWin/2,yWin,x+wWin/2,yWin+hWin]],z);
  framedOpening(k,x,yWin,wWin,hWin,z+.006,P.aco,{depth:.096,frame:.046,mullions:1,glass:P.vidro});
  k.caixa(wWin+.09,.045,t+.10,P.claro,x,yWin-.025,z+.02,{b:.005});
  k.caixa(wWin+.056,.035,.14,P.grafite,x,yWin+hWin-.021,z+.037,{b:.006});
  for(const sign of [-1,1])k.caixa(.032,hWin-.056,.126,P.claro,x+sign*(wWin/2+.009),yWin+.02,z+.03,{b:.004});
  k.caixa(wWin-.105,hWin-.115,.018,lit?{c:0xffdaab,e:.58,r:.46,l:'envAcoustic'}:{c:shade,r:.6,l:'envPlaster'},x,yWin+.058,z-.16,{b:0});
}
export function wallLight(k,x,y,z,w,dc=false){
  k.caixa(w,.065,.092,{c:dc?0x303c48:0x605b52,r:.58,l:'furnitureEnamel'},x,y,z,{b:.012});
  k.caixa(w-.045,.032,.057,luz(dc?0xdceeff:0xffe1b8,5.8),x,y-.019,z+.02,{b:.008});
  for(const q of [-1,1])k.caixa(.042,.035,.10,P.aco,x+q*(w*.5-.022),y+.016,z,{b:.003});
}
