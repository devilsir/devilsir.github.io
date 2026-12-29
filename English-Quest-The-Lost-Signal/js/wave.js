/* A onda do sinal: a parte recuperada é uma linha limpa; o resto é ruído. Também traz os ícones. */
(function(){
  window.EQ=window.EQ||{};
  const N=new Float32Array(512).map(()=>Math.random()*2-1);
  /** Liga uma onda a um <canvas>. value = 0..1 já recuperado. */
  function mount(canvas,value){
    const g=canvas.getContext('2d'); let v=value||0, target=v, burst=0, raf=0, last=0, t=Math.random()*40, dead=false, W=0, H=0, color='#fff';
    function size(){const r=canvas.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);W=r.width;H=r.height;canvas.width=Math.max(1,Math.round(W*d));canvas.height=Math.max(1,Math.round(H*d));g.setTransform(d,0,0,d,0,0);color=getComputedStyle(canvas).color}
    function draw(){
      if(!W)return; g.clearRect(0,0,W,H); const m=H/2,cut=v*W,A=H*.36,step=2.5; g.lineJoin='round';
      const y=x=>{
        const u=Math.max(0,Math.min(1,(x-cut)/46+.5+burst)),edge=Math.min(1,x/40,(W-x)/40),i=x/step,k=Math.floor(t*14);
        const clean=Math.sin(x*.045-t*2.6)*(.62+.38*Math.sin(x*.0085+t*.5));
        const raw=N[(i+k*7)&511]*.7*(.35+.65*Math.abs(N[((i>>4)+(k>>2))&511]))+Math.sin(x*.045-t*2.6)*.12;
        return m+A*edge*(clean*(1-u)+raw*u);
      };
      const line=(a,b,c,w)=>{if(b-a<1)return;g.beginPath();for(let x=a;x<=b;x+=step)x===a?g.moveTo(x,y(x)):g.lineTo(x,y(x));g.strokeStyle=c;g.lineWidth=w;g.stroke()};
      line(cut,W,'rgba(255,255,255,.3)',1.2); g.globalAlpha=.22;line(0,cut,color,6);g.globalAlpha=1;line(0,cut,color,2.2);
    }
    function loop(now){
      if(dead)return; raf=requestAnimationFrame(loop); if(now-last<32||document.hidden)return;
      const dt=Math.min(.1,(now-last)/1000);last=now;t+=dt;v+=(target-v)*Math.min(1,dt*3.2);burst*=Math.exp(-dt*3.4);draw();
    }
    const ro=window.ResizeObserver?new ResizeObserver(()=>{size();draw()}):null; size();draw(); if(ro)ro.observe(canvas);
    if(EQ.motion())raf=requestAnimationFrame(loop);
    return {
      set(x){target=Math.max(0,Math.min(1,x));if(!EQ.motion()){v=target;draw()}},
      burst(){if(EQ.motion())burst=1.4}, recolor(){size();draw()},
      destroy(){dead=true;cancelAnimationFrame(raf);if(ro)ro.disconnect()}
    };
  }
  /** Animações: escolha do jogador; em "auto", segue o sistema. */
  EQ.motion=()=>{const m=EQ.Store.get().settings.motion;return m==='on'||(m==='auto'&&!matchMedia('(prefers-reduced-motion: reduce)').matches)};
  EQ.Wave={mount};

  const P={
    back:'<path d="M15 5l-7 7 7 7"/>',close:'<path d="M6 6l12 12M18 6L6 18"/>',next:'<path d="M9 5l7 7-7 7"/>',
    sound:'<path d="M4 9.5v5h3.5L12 18.5v-13L7.500 9.500z"/><path d="M15.500 9a4.200 4.200 0 010 6M18 6.500a7.800 7.800 0 010 11"/>',mute:'<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/><path d="M16 9.500l5 5M21 9.500l-5 5"/>',
    gear:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.200"/><circle cx="9" cy="17" r="2.200"/>',
    slow:'<circle cx="12" cy="13" r="7.500"/><path d="M12 9v4l2.500 1.500M9.500 2.800h5"/>',talk:'<path d="M4 5h16v11H10l-4.500 4V16H4z"/>',
    bulb:'<path d="M9 17.500h6M10 20.500h4M8.500 14.500a6 6 0 117 0c-.7.600-1 1.200-1 2h-5c0-.8-.3-1.400-1-2z"/>',play:'<path d="M8 5.500v13l10.500-6.500z" fill="currentColor"/>',lock:'<path d="M6.500 11h11v8.500h-11zM8.500 11V8a3.500 3.500 0 017 0v3"/>',
    check:'<path d="M5 12.500l4.500 4.500L19 7.500"/>',copy:'<path d="M8.500 8.500h11v11h-11z"/><path d="M15.500 5h-11v11"/>',trash:'<path d="M5 7h14M10 7V4.500h4V7M7 7l.8 12.500h8.400L17 7"/>',edit:'<path d="M5 19l1-4L16 5l3 3L9 18z"/>',repeat:'<path d="M5 11a7 7 0 0112-4.500L19 8.500M19 4.500v4h-4M19 13a7 7 0 01-12 4.500L5 15.500M5 19.500v-4h4"/>'
  };
  EQ.icon=n=>`<svg class="ic" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]||''}</svg>`;
  EQ.esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  /** Barras de sinal (0 a 4). */
  EQ.bars=n=>`<span class="barras" role="img" aria-label="${n?n+' de 4 barras de sinal':'Sem sinal'}">${[1,2,3,4].map(i=>`<i class="${i<=n?'on':''}"></i>`).join('')}</span>`;
})();
