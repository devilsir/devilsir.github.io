// Texturas botânicas pequenas e determinísticas, compartilhadas pelos materiais do campo.
export function texturaBotanica(mapa, texCanvas) {
  const casca = mapa === 'cascaRugosa' || mapa === 'cascaLisa';
  const folha = mapa.startsWith('folha');
  const n = casca || folha ? 160 : 128;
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
      const lisa=mapa==='cascaLisa';
      for(let i=0;i<(lisa?18:42);i++){
        const x=r()*w,y=r()*h,k=r(),L=(.14+k*.58)*h,raiz=2+k*3;
        const pts=[[x-raiz*.9,y-.12*L],[x+raiz*.3,y+.19*L],[x-raiz*.16,y+.52*L],[x+raiz*.6,y+.78*L],[x+raiz,y+L]];
        if(lisa){
          ponto(x,y,3+k*7,10+k*18,i%3?'#e3d1af70':'#82634b77');
          ponto(x+1,y-3,2+k*4,5+k*12,'#e7dabe48');
        }else{
          risco(pts.map(([px,py])=>[px+1.5,py]),'#f3dbb380',2.3+k*1.8);
          risco(pts,'#44301fc0',.75+k*1.6);
          if(i%4===0){
            const mid=pts[2];
            risco([mid,[mid[0]+3,mid[1]+8],[mid[0]+5,mid[1]+15]],'#593e2992',.8);
          }
        }
      }
      for(let i=0;i<260;i++){
        const x=r()*w,y=r()*h,k=r();
        if(mapa==='cascaLisa') ponto(x,y,2+k*9,3+r()*13,i%3?'#e4d6bc55':'#56443744');
        else risco([[x,y-2],[x+k*2,y+7],[x-k*3,y+22],[x+k*2,y+37]],i%3?'#56423358':'#efe3ca55',.45+k*1.8);
      }
    } else if(mapa==='palhaFibra'||mapa==='colmoFibra'){
      const colmo=mapa==='colmoFibra';
      const fundo=ctx.createLinearGradient(0,0,w,0);
      fundo.addColorStop(0,colmo?'#d1d8ac':'#d8ca9e');
      fundo.addColorStop(.27,colmo?'#f2f2d9':'#f5efd2');
      fundo.addColorStop(.56,colmo?'#b5bd93':'#d1b986');
      fundo.addColorStop(.76,colmo?'#ebeed2':'#f4e5b9');
      fundo.addColorStop(1,colmo?'#d1d8ac':'#d8ca9e');
      ctx.fillStyle=fundo;ctx.fillRect(0,0,w,h);
      for(let i=0;i<62;i++){
        const x=r()*w,y=r()*h,comprimento=8+r()*h*.65;
        risco([[x,y-comprimento*.45],[x+r()*.7,y],[x,y+comprimento*.55]],i%3?'#735d3f6f':'#ffffff94',.38+r()*1.20);
      }
      for(let i=0;i<90;i++)ponto(r()*w,r()*h,.25+r()*.55,.4+r()*1.1,i%3?'#846b4d50':'#fff7e86b');
    } else if(folha) {
      const pal=mapa==='folhaPalmada', longa=mapa==='folhaLonga';
      ctx.save();ctx.scale(w/96,h/96);
      const claro=ctx.createRadialGradient(48,63,8,48,52,63);
      claro.addColorStop(0,'#fffbd3b0');claro.addColorStop(.55,'#f0f3d51c');claro.addColorStop(1,'#526345a0');
      ctx.fillStyle=claro;ctx.fillRect(0,0,96,96);
      const ramo=(a,b,c,e=1)=>{
        ctx.lineCap='round';
        risco([[a[0]+e*.45,a[1]+e*.55],[b[0]+e*.45,b[1]+e*.55],[c[0]+e*.45,c[1]+e*.55]],'#38582a87',e*1.6);
        risco([a,b,c],'#fffad5c0',e);
      };
      if(pal){
        for(const [x,y] of [[8,61],[16,42],[50,6],[77,37],[91,53]]){
          const p=[48,63],q=[(p[0]+x)*.50,(p[1]+y)*.50];
          ramo(p,q,[x,y],1.7);
          for(let j=1;j<6;j++){
            const f=j/6,xx=48+(x-48)*f,yy=63+(y-63)*f;
            for(const s of [-1,1]){
              const z=(1-f)*11+3;
              ramo([xx,yy],[xx+s*z*.62,yy-3],[xx+s*z,yy-6],.55+(.18*(1-f)));
            }
          }
        }
      } else{
        ramo([48,96],[48,46],[48,0],longa?2.2:1.25);
        for(let j=0;j<11;j++){
          const y=12+j*7.1;
          for(const s of [-1,1]){
            const z=longa?37:41*Math.sin(y/96*Math.PI);
            ramo([48,y],[48+s*z*.60,y-(longa?11:6)],[48+s*z,y-(longa?27:11)],longa?.70:.83);
            if(!longa && j%2===0)ramo([48+s*z*.6,y-6],[48+s*z*.65,y-11],[48+s*z*.90,y-14],.42);
          }
        }
      }
      for(let i=0;i<380;i++){
        const x=r()*96,y=r()*96,k=r();
        ponto(x,y,.22+k*.64,.20+k*.52,i%3?'#fcffcf4c':'#4a59316c');
      }
      ctx.restore();
    } else {
      const citrico=mapa==='frutaCitrica';
      const macieira=mapa==='frutaMaca';
      const uva=mapa==='frutaUva', jab=mapa==='frutaJabuticaba', amora=mapa==='frutaAmora', acerola=mapa==='frutaAcerola', pepino=mapa==='frutaPepino';
      if(jab||uva||amora){
        for(let i=0;i<80;i++){
          const x=r()*w,y=r()*h,k=r();
          ponto(x,y,1.1+k*4.8,.8+k*4.2,i%4?(uva?'#dad6e6a0':'#c8b1cc52'):'#4d304752');
        }
      }
      if(acerola||pepino){
        const n=pepino?12:3;
        for(let i=0;i<n;i++)for(let j=0;j<17;j++){
          const y=(j+.4)*h/17,x=(i+.5)*w/n+Math.sin(y*.09+i)*1.6,k=r();
          if(pepino){
            ponto(x,y,.7+k*1.7,.65+k*1.5,'#43583088');
            ponto(x-.35,y-.52,.44+k*.67,.40+k*.60,'#f1f5b1ad');
          } else {
            risco([[x-1,y],[x+.2,y+4],[x-1.1,y+9]],'#a86b5a58',1.6+k*2.2);
            ponto(x+5,y,.5+k*1.2,.6+k*2.4,'#fff2c984');
          }
        }
      }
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
