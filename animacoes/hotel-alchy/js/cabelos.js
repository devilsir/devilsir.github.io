/* Hotel Alchy — penteados (vindos da primeira versão): mechas coladas na forma da cabeça.
   Cada penteado devolve pontos, tons e triângulos; quem monta a malha é a Forma. */
(function () {
'use strict';
const cache=new Map();
const SEMENTES=[
  [-0.145,-0.06,0.08,0.22,0.12],[0.145,-0.06,0.08,0.22,-0.12],
  [-0.165,-0.11,0.01,0.26,0.18],[0.165,-0.11,0.01,0.26,-0.18],
  [-0.155,-0.14,-0.07,0.29,0.14],[0.155,-0.14,-0.07,0.29,-0.14],
  [-0.11,-0.16,-0.135,0.31,0.09],[0.11,-0.16,-0.135,0.31,-0.09],
  [-0.045,-0.17,-0.16,0.32,0.04],[0.045,-0.17,-0.16,0.32,-0.04],
  [0,-0.165,-0.168,0.31,0]
];
function naCabeca(x,y,z,lift){
  const rx=.170,ry=.190,rz=z<0?.191:.177;
  const nx=x/rx,ny=y/ry,nz=z/rz;
  const d=Math.hypot(nx,ny,nz)||1;
  const ux=nx/d,uy=ny/d,uz=nz/d;
  const lf=lift||0;
  return[ux*(rx+lf),uy*(ry+lf),uz*(rz+lf)];
}

function curva(p0,p1,p2,p3,t){
  const t2=t*t,t3=t2*t;
  return[
    .5*((2*p1[0])+(-p0[0]+p2[0])*t+(2*p0[0]-5*p1[0]+4*p2[0]-p3[0])*t2+(-p0[0]+3*p1[0]-3*p2[0]+p3[0])*t3),
    .5*((2*p1[1])+(-p0[1]+p2[1])*t+(2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*t2+(-p0[1]+3*p1[1]-3*p2[1]+p3[1])*t3),
    .5*((2*p1[2])+(-p0[2]+p2[2])*t+(2*p0[2]-5*p1[2]+4*p2[2]-p3[2])*t2+(-p0[2]+3*p1[2]-3*p2[2]+p3[2])*t3)
  ];
}

function mecha(buf,ctrl,opts){
  const segs=opts.segs||12,radSegs=opts.radSegs||8,w=opts.w||.032,h=opts.h||.018,
        ridge=opts.ridge||.07,twist=opts.twist||0,rootScale=opts.rootScale!==void 0?opts.rootScale:.55,
        tipScale=opts.tipScale!==void 0?opts.tipScale:.06,
        cRoot=opts.cRoot||.78,cMid=opts.cMid||1.05,cTip=opts.cTip||.93,
        flatOut=opts.flatOut!==void 0?opts.flatOut:!0;
  const nCtrl=ctrl.length;
  if(nCtrl<2)return;
  const pts=[];
  for(let i=0;i<=segs;i++){
    const u=i/segs*(nCtrl-1);
    const idx=Math.min(nCtrl-2,Math.floor(u));
    const lt=u-idx;
    const p0=ctrl[Math.max(0,idx-1)],p1=ctrl[idx],p2=ctrl[idx+1],p3=ctrl[Math.min(nCtrl-1,idx+2)];
    pts.push(curva(p0,p1,p2,p3,lt));
  }
  const baseV=buf.pos.length/3;
  let prevN=null;
  for(let i=0;i<=segs;i++){
    const t=i/segs,p=pts[i];
    const pA=pts[Math.max(0,i-1)],pB=pts[Math.min(segs,i+1)];
    let tx=pB[0]-pA[0],ty=pB[1]-pA[1],tz=pB[2]-pA[2];
    const tl=Math.hypot(tx,ty,tz)||1;tx/=tl;ty/=tl;tz/=tl;
    let nx,ny,nz;
    if(!prevN){
      let rx=flatOut?p[0]:0,ry=flatOut?p[1]*.55:1,rz=flatOut?p[2]:0;
      const rl=Math.hypot(rx,ry,rz);
      if(rl<.001||Math.abs(rx*tx+ry*ty+rz*tz)/rl>.92){rx=0;ry=1;rz=0;if(Math.abs(ty)>.9){rx=1;ry=0;rz=0;}}
      const dot=rx*tx+ry*ty+rz*tz;
      nx=rx-dot*tx;ny=ry-dot*ty;nz=rz-dot*tz;
      const nl=Math.hypot(nx,ny,nz)||1;nx/=nl;ny/=nl;nz/=nl;
    }else{
      const dot=prevN[0]*tx+prevN[1]*ty+prevN[2]*tz;
      nx=prevN[0]-dot*tx;ny=prevN[1]-dot*ty;nz=prevN[2]-dot*tz;
      const nl=Math.hypot(nx,ny,nz)||1;nx/=nl;ny/=nl;nz/=nl;
    }
    prevN=[nx,ny,nz];
    const bx=ty*nz-tz*ny,by=tz*nx-tx*nz,bz=tx*ny-ty*nx;
    let sc;
    if(opts.profile)sc=opts.profile(t);
    else if(t<.22)sc=rootScale+(1-rootScale)*Math.sin((t/.22)*Math.PI*.5);
    else sc=tipScale+(1-tipScale)*Math.pow(1-(t-.22)/.78,.82);
    const shade=t<.35?cRoot+(cMid-cRoot)*(t/.35):cMid+(cTip-cMid)*((t-.35)/.65);
    const tw=twist*t;
    for(let j=0;j<=radSegs;j++){
      const ang=(j/radSegs)*Math.PI*2+tw;
      const groove=1+ridge*Math.cos(ang*2)+ridge*.4*Math.cos(ang*4);
      const ca=Math.cos(ang)*h*sc*groove;
      const sa=Math.sin(ang)*w*sc*groove;
      buf.pos.push(p[0]+nx*ca+bx*sa,p[1]+ny*ca+by*sa,p[2]+nz*ca+bz*sa);
      const rim=.94+.09*Math.cos(ang);
      const s=Math.min(1.14,Math.max(.58,shade*rim));
      buf.col.push(s,s,s);
    }
  }
  const stride=radSegs+1;
  for(let i=0;i<segs;i++){
    for(let j=0;j<radSegs;j++){
      const a=baseV+i*stride+j,b=a+stride,c=b+1,d=a+1;
      buf.idx.push(a,d,b,b,d,c);
    }
  }
  const rCenter=buf.pos.length/3;
  buf.pos.push(pts[0][0],pts[0][1],pts[0][2]);buf.col.push(cRoot,cRoot,cRoot);
  for(let j=0;j<radSegs;j++)buf.idx.push(rCenter,baseV+j+1,baseV+j);
  const tCenter=buf.pos.length/3;
  const lastRow=baseV+segs*stride;
  buf.pos.push(pts[segs][0],pts[segs][1],pts[segs][2]);buf.col.push(cTip,cTip,cTip);
  for(let j=0;j<radSegs;j++)buf.idx.push(tCenter,lastRow+j,lastRow+j+1);
}

function bolinha(buf,cx,cy,cz,rx,ry,rz,segW,segH,cTop,cBot){
  const sw=segW||10,sh=segH||8,base=buf.pos.length/3;
  for(let y=0;y<=sh;y++){
    const v=y/sh,phi=v*Math.PI,sp=Math.sin(phi),cp=Math.cos(phi);
    const shade=cBot+(cTop-cBot)*(1-v);
    for(let x=0;x<=sw;x++){
      const u=x/sw,th=u*Math.PI*2;
      const bump=1+.05*Math.sin(th*3)*sp;
      buf.pos.push(cx+Math.cos(th)*sp*rx*bump,cy+cp*ry,cz+Math.sin(th)*sp*rz*bump);
      buf.col.push(shade,shade,shade);
    }
  }
  const st=sw+1;
  for(let y=0;y<sh;y++){
    for(let x=0;x<sw;x++){
      const a=base+y*st+x,b=a+st,c=b+1,d=a+1;
      buf.idx.push(a,d,b,b,d,c);
    }
  }
}

function touca(buf,opts){
  const lift=Math.max(.008,opts.lift||.011),thetaMax=opts.thetaMax||Math.PI*.74,sw=34,sh=18,
        frontCutY=opts.frontCutY||.104,sideCutY=opts.sideCutY||.012,backCutY=opts.backCutY||-.102;
  const base=buf.pos.length/3;
  for(let iy=0;iy<=sh;iy++){
    const v=iy/sh;
    for(let ix=0;ix<=sw;ix++){
      const u=ix/sw,ph=u*Math.PI*2;
      const cph=Math.cos(ph),sph=Math.sin(ph);
      const wFront=Math.pow(Math.max(0,cph),1.15);
      const wBack=Math.pow(Math.max(0,-cph),.95);
      const wSide=Math.max(0,1-wFront-wBack);
      let yBottom=wFront*frontCutY+wSide*sideCutY+wBack*backCutY;
      if(cph>.85)yBottom-=Math.pow((cph-.85)/.15,2)*.011;
      const thEnd=Math.min(thetaMax,Math.acos(Math.max(-.96,Math.min(.96,yBottom/.192))));
      const th=v*thEnd;
      const st=Math.sin(th),ct=Math.cos(th);
      const backExtra=cph<0?(-cph)*.005:0;
      const edgeFade=v>.90?1-((v-.90)/.10)*.35:1;
      const groove=1+.014*Math.cos(ph*16)*st;
      const p=naCabeca(sph*st*.170,ct*.190,cph*st*(cph<0?.191:.177),(lift+backExtra)*edgeFade);
      buf.pos.push(p[0]*groove,p[1],p[2]*groove);
      const shade=.80+.24*(1-v*.62)+.035*Math.cos(ph*16)*st;
      buf.col.push(shade,shade,shade);
    }
  }
  const stride=sw+1;
  for(let iy=0;iy<sh;iy++){
    for(let ix=0;ix<sw;ix++){
      const a=base+iy*stride+ix,b=a+stride,c=b+1,d=a+1;
      buf.idx.push(a,b,d,b,c,d);
    }
  }
}

function penteado(style,underHat){
  const key=`hair2_${style||"short"}_${underHat?"hat":"free"}`;
  if(cache.has(key))return cache.get(key);
  const buf={pos:[],col:[],idx:[]};
  const hLift=underHat?.005:.014;

  // Helper: add a sleek head-hugging lock following spherical coordinates (phi, theta) + optional free tail
  const headLock=(spec,opts)=>{
    const pts=spec.map(s=>s.length===4?naCabeca(Math.sin(s[0])*Math.sin(s[1]),Math.cos(s[1]),Math.cos(s[0])*Math.sin(s[1]),s[2]+(underHat?-.006:0)):s);
    mecha(buf,pts,opts);
  };

  if(style==="short"){
    touca(buf,{lift:underHat?.005:.011,frontCutY:.102,sideCutY:.032,backCutY:-.105});
    // Rounded natural crown & side-swept forehead fringe hugging the brow curvature cleanly!
    if(!underHat){
      // Fuller layered side-swept bangs with zero forehead gaps + soft tapered tips
      for(let i=0;i<9;i++){
        const u=-.84+i*.21;
        const p0=naCabeca(-.06+u*.05,.178,.035,.018);
        const p1=naCabeca(-.02+u*.095,.156,.112,.018);
        const p2=naCabeca(.015+u*.115,.120,.150,.015);
        const p3=naCabeca(.035+u*.122,.094+(i%2)*.008,.156,.010);
        mecha(buf,[p0,p1,p2,p3],{segs:11,radSegs:8,w:.033,h:.015,rootScale:.78,tipScale:.22,cRoot:.78,cMid:1.08,cTip:.95});
      }
    }
    // Layered crown-to-back & side locks curving smoothly around the cranium
    for(let i=0;i<16;i++){
      const ang=(i/16)*Math.PI*2;
      if(Math.cos(ang)>.42)continue;
      const sa=Math.sin(ang),ca=Math.cos(ang);
      const yEnd=ca<0?-.098:.012;
      const p0=naCabeca(sa*.04,.185,ca*.04,hLift+.005);
      const p1=naCabeca(sa*.12,.15,ca*.12,hLift+.004);
      const p2=naCabeca(sa*.165,.075,ca*.165,hLift+.002);
      const p3=naCabeca(sa*.165,yEnd,ca*.165,.006);
      mecha(buf,[p0,p1,p2,p3],{segs:10,radSegs:7,w:.036,h:.015,rootScale:.68,tipScale:.2,cRoot:.76,cMid:1.04,cTip:.9});
    }
    // Clean tapered sideburns cleanly behind temples, in front of ears
    for(const sd of [-1,1]){
      mecha(buf,[naCabeca(sd*.158,.06,.042,.008),naCabeca(sd*.165,.01,.045,.007),naCabeca(sd*.155,-.042,.038,.004)],{segs:7,radSegs:6,w:.016,h:.009,tipScale:.15,cRoot:.78,cMid:.96,cTip:.82});
    }
  }else if(style==="long"){
    touca(buf,{lift:underHat?.005:.012,frontCutY:.102,sideCutY:.03,backCutY:-.11});
    // Soft center-parted bangs sweeping smoothly around forehead & cheeks
    for(const sd of [-1,1]){
      for(let k=0;k<3;k++){
        const p0=naCabeca(sd*(.012+k*.025),.182,.045,hLift);
        const p1=naCabeca(sd*(.08+k*.025),.135,.125-k*.015,hLift);
        const p2=naCabeca(sd*(.155+k*.012),.03,.085-k*.025,.013);
        const p3=[sd*(.168+k*.01),-.15-k*.025,.04-k*.035];
        const p4=[sd*(.155+k*.008),-.31-k*.03,.0-k*.035];
        mecha(buf,[p0,p1,p2,p3,p4],{segs:14,radSegs:7,w:.033,h:.016,cRoot:.78,cMid:1.05,cTip:.94});
      }
    }
    // Flowing layered back & side curtain
    for(let i=0;i<16;i++){
      const ang=Math.PI*.36+(i/15)*Math.PI*1.28;
      const sa=Math.sin(ang),ca=Math.cos(ang);
      const wave=Math.sin(i*1.7)*.018;
      const len=-.34-(i%3)*.04;
      const p0=naCabeca(sa*.05,.185,ca*.05,hLift+.004);
      const p1=naCabeca(sa*.15,.12,ca*.15,hLift+.004);
      const p2=[sa*.192,-.02,ca*.196];
      const p3=[sa*.188+wave,-.19,ca*.205-.015];
      const p4=[sa*.175-wave,len,ca*.192-.025];
      mecha(buf,[p0,p1,p2,p3,p4],{segs:14,radSegs:7,w:.042,h:.019,cRoot:.76,cMid:1.05,cTip:.92});
    }
  }else if(style==="spiky"){
    touca(buf,{lift:underHat?.005:.01,frontCutY:.104,sideCutY:.035,backCutY:-.10});
    if(!underHat){
      const dirs=[
        [0,1,.32],[ -.48,.86,.30],[.48,.86,.30],
        [-.82,.56,.08],[.82,.56,.08],
        [0,1,-.18],[-.55,.82,-.28],[.55,.82,-.28],
        [-.84,.48,-.34],[.84,.48,-.34],
        [0,.72,-.68],[-.45,.55,-.70],[.45,.55,-.70]
      ];
      for(const d of dirs){
        const p0=naCabeca(d[0],d[1],d[2],.006);
        const p1=naCabeca(d[0],d[1],d[2],.055);
        const p2=naCabeca(d[0]*1.05,d[1]+.08,d[2]*1.05,.105);
        mecha(buf,[p0,p1,p2],{segs:9,radSegs:7,w:.034,h:.022,rootScale:1.05,tipScale:.04,cRoot:.76,cMid:1.06,cTip:1.02});
      }
      // Clean brow-clearing front spikes
      for(let i=-2;i<=2;i++){
        const x=i*.036;
        mecha(buf,[naCabeca(x,.155,.11,.014),naCabeca(x*1.08,.125,.145,.018),naCabeca(x*1.12,.092,.158,.012)],{segs:8,radSegs:6,w:.024,h:.013,rootScale:.85,tipScale:.08,cRoot:.78,cMid:1.05,cTip:.98});
      }
    }
  }else if(style==="ponytail"){
    touca(buf,{lift:underHat?.005:.011,frontCutY:.104,sideCutY:.035,backCutY:-.098});
    if(!underHat){
      for(let i=0;i<10;i++){
        const ang=-Math.PI*.68+(i/9)*Math.PI*1.36;
        const p0=naCabeca(Math.sin(ang)*.14,.12,Math.cos(ang)*.14,.012);
        const p1=naCabeca(Math.sin(ang)*.07,.16,Math.cos(ang)*.06-.06,.014);
        mecha(buf,[p0,p1,[0,.085,-.19]],{segs:9,radSegs:6,w:.03,h:.014,cRoot:.78,cMid:1.03,cTip:.82});
      }
    }
    for(let i=0;i<11;i++){
      const a=(i/11)*Math.PI*2;
      const ox=Math.cos(a)*.03,oy=Math.sin(a)*.022;
      mecha(buf,[[ox*.4,.085+oy*.4,-.19],[ox*1.25,.102+oy,-.26],[ox*1.75,-.04,-.298],[ox*1.35,-.23-(i%3)*.032,-.268]],{segs:13,radSegs:7,w:.032,h:.02,cRoot:.74,cMid:1.06,cTip:.94});
    }
    for(const sd of [-1,1]){
      mecha(buf,[naCabeca(sd*.04,.145,.12,.01),naCabeca(sd*.11,.108,.13,.011),naCabeca(sd*.15,.038,.095,.009)],{segs:8,radSegs:6,w:.019,h:.01,cRoot:.78,cMid:1.04,cTip:.95});
    }
  }else if(style==="bun"){
    touca(buf,{lift:underHat?.005:.011,frontCutY:.104,sideCutY:.035,backCutY:-.098});
    if(!underHat){
      for(let loop=0;loop<3;loop++){
        const pts=[];
        for(let k=0;k<=14;k++){
          const u=k/14,a=u*Math.PI*2+loop*2.09;
          const rad=.056-.01*Math.sin(u*Math.PI);
          pts.push([Math.cos(a)*rad,.22+Math.sin(a)*.028+loop*.011,-.085+Math.sin(a)*rad*.85]);
        }
        mecha(buf,pts,{segs:16,radSegs:7,w:.026,h:.02,twist:4,profile:()=>1,cRoot:.8,cMid:1.05,cTip:.92});
      }
    }
    for(const sd of [-1,1]){
      mecha(buf,[naCabeca(sd*.11,.105,.12,.009),naCabeca(sd*.152,.038,.095,.009),naCabeca(sd*.15,-.025,.08,.006)],{segs:7,radSegs:5,w:.015,h:.009,cRoot:.8,cMid:1.02,cTip:.9});
    }
  }else if(style==="afro"){
    touca(buf,{lift:underHat?.005:.018,frontCutY:.11,sideCutY:.04,backCutY:-.098});
    if(!underHat){
      for(let i=0;i<36;i++){
        const t=(i+.5)/36;
        const phi=Math.acos(1-t*1.22);
        const th=i*2.39996;
        const rad=.206+(i%3)*.014;
        const x=Math.sin(phi)*Math.cos(th)*rad;
        const y=Math.cos(phi)*rad+.078;
        const z=Math.sin(phi)*Math.sin(th)*rad-.028;
        if(z>.055&&y<.148)continue;
        const sz=.062+(i%4)*.007;
        bolinha(buf,x,y,z,sz,sz*.94,sz,9,7,1.06,.74);
      }
    }
  }else if(style==="mohawk"){
    touca(buf,{lift:.005,frontCutY:.112,sideCutY:.05,backCutY:-.095});
    if(!underHat){
      for(let i=0;i<11;i++){
        const u=i/10,ang=-.45+u*1.95;
        const sy=Math.cos(ang),sz=-Math.sin(ang);
        const p0=naCabeca(0,sy,sz,.008);
        const p1=naCabeca(0,sy,sz,.065);
        const p2=naCabeca(0,sy+.06,sz-.1,.12);
        mecha(buf,[p0,p1,p2],{segs:9,radSegs:7,w:.026,h:.038,rootScale:1.05,tipScale:.08,cRoot:.72,cMid:1.08,cTip:1.0});
      }
    }
  }else if(style==="curly"){
    touca(buf,{lift:underHat?.005:.014,frontCutY:.106,sideCutY:.035,backCutY:-.10});
    for(let i=0;i<24;i++){
      const a=(i/24)*Math.PI*2;
      const front=Math.cos(a)>.52;
      if(underHat&&front)continue;
      const sa=Math.sin(a),ca=Math.cos(a);
      const pts=[];
      const steps=front?3:6;
      for(let k=0;k<=steps;k++){
        const u=k/steps,spA=u*Math.PI*3.2+i;
        const y=front?(.155-u*.055):(.14-u*.24);
        const base=naCabeca(sa,Math.max(-.2,y),ca,front?.014:.022);
        pts.push([base[0]+Math.cos(spA)*.014,y,base[2]+Math.sin(spA)*.014]);
      }
      mecha(buf,pts,{segs:12,radSegs:6,w:.025,h:.02,twist:5,rootScale:.85,tipScale:.28,cRoot:.74,cMid:1.05,cTip:.9});
    }
  }else if(style==="dreads"){
    touca(buf,{lift:underHat?.005:.012,frontCutY:.105,sideCutY:.035,backCutY:-.098});
    for(let i=0;i<20;i++){
      const a=Math.PI*.32+(i/19)*Math.PI*1.36;
      const sa=Math.sin(a),ca=Math.cos(a);
      const wv=Math.sin(i*2.1)*.016;
      const len=.28+(i%3)*.042;
      mecha(buf,[
        naCabeca(sa*.08,.18,ca*.08,hLift),
        naCabeca(sa*.16,.11,ca*.16,hLift+.005),
        [sa*.195+wv,-.01,ca*.198],
        [sa*.19-wv,-.13,ca*.196],
        [sa*.185+wv*.5,.12-len,ca*.192]
      ],{segs:14,radSegs:7,w:.023,h:.023,ridge:.16,twist:8,rootScale:.85,tipScale:.5,cRoot:.72,cMid:1.02,cTip:.86});
    }
  }else if(style==="braids"){
    touca(buf,{lift:underHat?.005:.011,frontCutY:.104,sideCutY:.035,backCutY:-.10});
    for(const sd of [-1,1]){
      for(let strand=0;strand<2;strand++){
        const pts=[];
        for(let k=0;k<=12;k++){
          const u=k/12,ph=u*Math.PI*4.5+strand*Math.PI;
          pts.push([sd*(.168+u*.014)+Math.cos(ph)*.015,.02-u*.33,-.03+Math.sin(ph)*.015]);
        }
        mecha(buf,pts,{segs:16,radSegs:6,w:.02,h:.016,twist:3,rootScale:.9,tipScale:.35,cRoot:.78,cMid:1.05,cTip:.9});
      }
    }
  }else if(style==="buzzcut"){
    touca(buf,{lift:.0045,frontCutY:.108,sideCutY:.042,backCutY:-.096});
  }else if(style==="waves"){
    touca(buf,{lift:underHat?.005:.013,frontCutY:.100,sideCutY:.030,backCutY:-.11});
    if(!underHat){
      // Soft lush curtain-parted wavy fringe blending into cheek locks
      for(const sd of [-1,1]){
        for(let k=0;k<4;k++){
          const f=k/3;
          mecha(buf,[
            naCabeca(sd*(.012+f*.03),.184,.045,.018),
            naCabeca(sd*(.035+f*.08),.148,.132-f*.01,.017),
            naCabeca(sd*(.065+f*.085),.105-f*.02,.155-f*.03,.014),
            naCabeca(sd*(.10+f*.065),.075-f*.07,.135-f*.04,.010)
          ],{segs:11,radSegs:8,w:.034,h:.015,rootScale:.78,tipScale:.22,cRoot:.78,cMid:1.09,cTip:.96});
        }
      }
    }
    // Lush overlapping S-wave locks with fuller soft ends (no needle tips!)
    for(let i=0;i<20;i++){
      const a=Math.PI*.30+(i/19)*Math.PI*1.40;
      const sa=Math.sin(a),ca=Math.cos(a),sgn=i%2===0?1:-1;
      const radOut=.196+(i%2)*.012;
      mecha(buf,[
        naCabeca(sa*.06,.184,ca*.06,hLift+.005),
        naCabeca(sa*.16,.118,ca*.16,hLift+.006),
        [sa*radOut,.0,ca*radOut],
        [sa*(radOut-.014)+sgn*.018,-.11,ca*(radOut-.008)],
        [sa*(radOut+.005)-sgn*.014,-.225-(i%3)*.018,ca*radOut]
      ],{segs:15,radSegs:8,w:.044,h:.022,twist:1.4*sgn,rootScale:.76,tipScale:.26,cRoot:.75,cMid:1.08,cTip:.94});
    }
  }else if(style==="bob"){
    touca(buf,{lift:underHat?.005:.013,frontCutY:.100,sideCutY:.030,backCutY:-.105});
    if(!underHat){
      for(let i=0;i<9;i++){
        const x=-.10+i*.025;
        mecha(buf,[naCabeca(x*.6,.178,.055,.017),naCabeca(x*.92,.138,.140,.017),naCabeca(x*.98,.094,.162,.012)],{segs:9,radSegs:7,w:.030,h:.014,tipScale:.42,cRoot:.78,cMid:1.08,cTip:.96});
      }
    }
    for(let i=0;i<20;i++){
      const a=Math.PI*.28+(i/19)*Math.PI*1.44;
      const sa=Math.sin(a),ca=Math.cos(a);
      mecha(buf,[
        naCabeca(sa*.06,.184,ca*.06,hLift+.005),
        naCabeca(sa*.165,.118,ca*.165,hLift+.005),
        [sa*.202,.0,ca*.204],
        [sa*.162,-.132,ca*.172]
      ],{segs:13,radSegs:8,w:.046,h:.020,tipScale:.40,cRoot:.76,cMid:1.08,cTip:.90});
    }
  }else if(style==="pigtails"){
    touca(buf,{lift:underHat?.005:.011,frontCutY:.102,sideCutY:.034,backCutY:-.10});
    if(!underHat){
      for(let i=0;i<5;i++){
        const x=-.072+i*.036;
        mecha(buf,[naCabeca(x*.55,.175,.06,.014),naCabeca(x*.92,.135,.142,.014),naCabeca(x*.96,.096,.16,.01)],{segs:8,radSegs:6,w:.024,h:.012,cRoot:.78,cMid:1.05,cTip:.95});
      }
    }
    for(const sd of [-1,1]){
      for(let k=0;k<7;k++){
        const a=(k/7)*Math.PI*2,oz=Math.sin(a)*.022,oy=Math.cos(a)*.02;
        mecha(buf,[[sd*.17,.07+oy*.4,-.02+oz*.4],[sd*.245,.082+oy,-.03+oz],[sd*.28,-.04+oy*.5,-.04+oz*1.1],[sd*.258,-.185-(k%2)*.03,-.035+oz]],{segs:12,radSegs:7,w:.028,h:.018,cRoot:.75,cMid:1.06,cTip:.94});
      }
    }
  }
  const g=buf;
  cache.set(key,g);
  return g;
}
window.HA.penteado = penteado; window.HA.naCabeca = naCabeca; window.HA.mecha = mecha;
})();
