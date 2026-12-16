// Texturas botânicas pequenas e determinísticas, compartilhadas pelos materiais do campo.
export function texturaBotanica(mapa, texCanvas) {
  const casca = mapa === 'cascaRugosa' || mapa === 'cascaLisa';
  const folha = mapa.startsWith('folha');
  const n = casca ? 128 : 96;
  return texCanvas(mapa, n, n, (ctx, w, h) => {
    let s = mapa.split('').reduce((a,c)=>a*31+c.charCodeAt(0), 104729);
    const r = () => ((s = (Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
    ctx.fillStyle = casca ? '#c4b4a3' : '#ecebea';
    ctx.fillRect(0,0,w,h);
    const ponto=(x,y,rx,ry,cor)=>{
      ctx.fillStyle=cor;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();
    };
    const risco=(pts,cor,esp)=>{
      ctx.strokeStyle=cor;ctx.lineWidth=esp;
      ctx.beginPath();ctx.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)ctx.lineTo(...pts[i]);ctx.stroke();
    };
    if(casca){
      for(let i=0;i<260;i++){
        const x=r()*w,y=r()*h,k=r();
        if(mapa==='cascaLisa') ponto(x,y,2+k*9,3+r()*13,i%3?'#e4d6bc55':'#56443744');
        else risco([[x,y-2],[x+k*2,y+7],[x-k*3,y+22],[x+k*2,y+37]],i%3?'#56423358':'#efe3ca55',.45+k*1.8);
      }
    } else if(folha) {
      const pal=mapa==='folhaPalmada', longa=mapa==='folhaLonga';
      // Folha nova, meio e margem têm brilho diferente; as nervuras se ramificam.
      for(let i=0;i<240;i++)ponto(r()*w,r()*h,.55+r()*1.6,.55+r()*1.3,i%3?'#ffffff3c':'#4e6d4434');
      if(pal){
        for(const [xe,ye] of [[9,65],[17,37],[48,7],[79,37],[87,65]]){
          risco([[48,63],[(xe+48)*.52,(ye+63)*.52],[xe,ye]],'#fffaddad',1.8);
          for(let j=1;j<=4;j++){
            const f=j/5,x=48+(xe-48)*f,y=63+(ye-63)*f;
            risco([[x,y],[x-8,y-6],[x-13,y-7]],'#fcffe066',.8);
            risco([[x,y],[x+9,y-7],[x+13,y-11]],'#fcffe066',.8);
          }
        }
      } else {
        risco([[48,96],[48,0]],'#faffd2bd',longa?2.5:1.9);
        for(let j=0;j<7;j++){
          const y=18+j*10;
          const d=longa?28:16;
          for(const x of [2,94])risco([[48,y],[x*.62+48*.38,y-d*.6],[x,y-d]],'#f0ffbf7b',longa?.9:1.25);
        }
      }
    } else {
      const citrico=mapa==='frutaCitrica';
      const macieira=mapa==='frutaMaca';
      const uva=mapa==='frutaUva';
      if(macieira)for(let i=0;i<47;i++){
        const x=r()*w,y=r()*h;
        risco([[x,y],[x+1.2,y+12],[x-1,y+26],[x+.4,y+39]],i%3?'#b68f7a28':'#fff4bb60',.35+r()*1.9);
      }
      for(let i=0;i<(citrico?440:uva?105:165);i++){
        const x=r()*w,y=r()*h,d=(citrico?.7:uva?1.1:.5)+r()*(uva?2.4:1.1);
        ponto(x,y,d,d*.85,uva?(i%4?'#ffffff62':'#8e8ea648'):i%3?'#5d51443d':'#ffffff6b');
        if(citrico)ponto(x-.6,y-.55,d*.62,d*.54,'#ffffff90');
      }
    }
  });
}
