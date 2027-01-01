export function meetingAccess(nav,a){
  const f=[Math.sin(a.ry),Math.cos(a.ry)],side=[f[1],-f[0]],x=a.p.x,z=a.p.z,candidates=[];
  for(const sign of [-1,1]){
    const q=[x+side[0]*.27*sign-f[0]*.045,z+side[1]*.27*sign-f[1]*.045];
    for(let j=0;j<4;j++){
      const d=.34+j*.09,target=[x+side[0]*d*sign-f[0]*.05,z+side[1]*d*sign-f[1]*.05],i=nav.i(...target);
      if(i<0||nav.c[i]>=90)continue;
      const p=nav.centro(i),forward=(p[0]-x)*f[0]+(p[1]-z)*f[1];
      if(forward>.10||Math.hypot(p[0]-q[0],p[1]-q[1])>.45)continue;
      candidates.push({p,q,cost:Math.hypot(p[0]-q[0],p[1]-q[1])+(nav.c[i]>1?.1:0)});
    }
  }
  return candidates.sort((a,b)=>a.cost-b.cost)[0]||null;
}
export function routeClear(nav,start,end){
  const route=nav.rota(...start,...end);if(route.blocked)return false;const pts=route.pts,all=[start,...pts];
  for(let i=1;i<all.length;i++){const a=all[i-1],b=all[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.08));for(let j=1;j<=n;j++)if(nav.custo(a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n)>=90)return false;}
  return true;
}
