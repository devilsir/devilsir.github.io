import {sorte} from './pintura.mjs'

// A mesma amostra na escala das partículas. A contagem segue o modelo:
// 1 par de íons vale 0,1 g de sal e 1 molécula vale 0,25 mL de água. No sal-modelo,
// a saturação chega quando a última molécula livre passa a cercar um íon.
const H=410,PISO=356,PARES=10,AGUAS=80
const R={cation:13.5,anion:17,agua:10}
const rede=[[0,0],[-1,0],[0,1],[1,0],[-1,1],[1,1],[0,2],[-1,2],[1,2],[0,3]]
const frac=x=>x-Math.floor(x)

function esfera(r,cores,rotulo,tinta){
  const k=3,t=document.createElement('canvas');t.width=t.height=Math.ceil((r+5)*2*k)
  const c=t.getContext('2d');c.scale(k,k);c.translate(r+5,r+5)
  c.shadowColor='#02081870';c.shadowBlur=2.4*k;c.shadowOffsetY=1.2*k
  const g=c.createRadialGradient(-r*.36,-r*.42,r*.08,0,0,r)
  cores.forEach((cor,i)=>g.addColorStop(i/(cores.length-1),cor))
  c.fillStyle=g;c.beginPath();c.arc(0,0,r,0,7);c.fill()
  c.shadowColor='transparent'
  c.strokeStyle='#ffffff38';c.lineWidth=.7;c.beginPath();c.arc(0,0,r-.6,3.4,5.6);c.stroke()
  if(rotulo){
    // A carga ganha corpo próprio para ser lida mesmo em tela pequena.
    const [,nome,carga]=rotulo.match(/^(.*?)([²³]?[⁺⁻])$/)??[0,rotulo,'']
    const alto=nome.length>2?r*.66:nome.length>1?r*.74:r*.84,sinal=carga.replace('²','2').replace('³','3').replace('⁺','+').replace('⁻','−')
    c.fillStyle=tinta;c.textBaseline='middle';c.textAlign='left'
    c.font=`700 ${alto}px DM,Arial,sans-serif`;const w=c.measureText(nome).width
    c.font=`800 ${alto*.86}px DM,Arial,sans-serif`;const s=c.measureText(sinal).width,x=-(w+s)/2
    c.fillText(sinal,x+w,-alto*.34)
    c.font=`700 ${alto}px DM,Arial,sans-serif`;c.fillText(nome,x,alto*.1)
  }
  return {t,l:(r+5)*2}
}
function gota(){
  const k=3,t=document.createElement('canvas');t.width=t.height=40*k
  const c=t.getContext('2d');c.scale(k,k);c.translate(20,20)
  // O eixo da molécula aponta para a direita: o oxigênio fica atrás dos hidrogênios.
  const o=esfera(7.4,['#ffe0d2','#e0523a','#7a160f']),h=esfera(4.5,['#ffffff','#f2e9d6','#a8987c'])
  for(const s of [-1,1])c.drawImage(h.t,4.6-h.l/2,s*6-h.l/2,h.l,h.l)
  c.drawImage(o.t,-2.4-o.l/2,-o.l/2,o.l,o.l)
  return {t,l:40}
}

// Em tela estreita, uma cena de 520 mantém íons e cristal no mesmo quadro.
export function particulas(telas,escala=1,W=720){
  const agua=gota(),bolas={}
  const ion=(rotulo,positivo)=>bolas[rotulo]??=positivo?
    esfera(R.cation,['#fffbe0','#f6c55f','#8c5416'],rotulo,'#3b2106'):
    esfera(R.anion,['#ecfff7','#5fcbb0','#125a51'],rotulo,'#062c29')
  const rand=sorte(77)
  const cenas=telas.map((t,i)=>({
    c:t.getContext('2d'),comSal:telas.length===1||i===1,ordem:Array.from({length:PARES},(_,k)=>k),
    aguas:Array.from({length:AGUAS},(_,k)=>({x:frac(.5+k*.7548777)*W,y:frac(.5+k*.5698403)*H,a:rand()*6.3,op:.3,ar:true,r:R.agua,f:rand()*6.3})),
    ions:Array.from({length:PARES*2},(_,k)=>({x:rand()*W,y:200+rand()*120,r:k%2?R.anion:R.cation,f:rand()*6.3,preso:false}))
  }))
  const chao=piso(W)
  let e,frame,ultimo=0,troca=0,vivo=false,pronto=false

  function passo(q,dt,t){
    const {volume,dissolvido}=e,n=Math.round(volume*4),nivel=volume>0?26+274*volume/20:0
    const livres=q.comSal?Math.round(dissolvido*PARES):0,porIon=2
    const suave=1-Math.exp(-dt*5)
    if(q.comSal)q.ordem.forEach((par,k)=>{
      for(let j=0;j<2;j++){
        const p=q.ions[par*2+j]
        p.livre=k<livres;p.vaga=k*2+j
        if(p.livre){
          const u=frac(.12+p.vaga*.618034),v=frac(.21+p.vaga*.4142136)
          // Os íons soltos circulam ao lado do cristal, não por cima dele.
          const largo=livres<PARES?W/2-164:W/2-54
          p.tx=(u<.5?40+u*2*largo:W-40-(u-.5)*2*largo)+11*Math.sin(t*.55+p.f);p.ty=PISO-28-v*Math.max(8,nivel-56)+7*Math.cos(t*.71+p.f*2)
        }else{
          const [m,linha]=rede[PARES-1-k],coluna=2*m+((j+linha)%2)
          p.tx=W/2-15.5+coluna*31;p.ty=PISO-15-linha*31
        }
        p.x+=(p.tx-p.x)*suave;p.y+=(p.ty-p.y)*suave
      }
    })
    const donos=q.comSal?q.ions.filter(p=>p.livre).sort((a,b)=>a.vaga-b.vaga):[]
    q.aguas.forEach((p,k)=>{
      const presente=k<n
      p.dono=null
      if(!presente){
        // A molécula evapora: atravessa a superfície e segue no ar, como vapor.
        const calma=1-Math.exp(-dt*1.6)
        p.tx=20+frac(.5+k*.7548777)*(W-40)+16*Math.sin(t*.35+p.f);p.ty=22+frac(.13+k*.5698403)*Math.max(10,PISO-nivel-74)+9*Math.cos(t*.4+p.f)
        p.x+=(p.tx-p.x)*calma;p.y+=(p.ty-p.y)*calma;p.a+=dt*.5
        p.op+=((p.y<PISO-nivel-8?.3:1)-p.op)*calma
        p.ar=true
        return
      }
      p.ar=false
      p.op=Math.min(1,p.op+dt*3)
      const lugar=donos.length?Math.floor(k/donos.length):9
      if(donos.length&&lugar<porIon){
        const i=donos[k%donos.length],ang=i.f+lugar*Math.PI+t*.32,d=i.r+R.agua+1
        p.dono=i;p.tx=i.x+Math.cos(ang)*d;p.ty=i.y+Math.sin(ang)*d
        // O oxigênio encara o cátion. Os hidrogênios encaram o ânion.
        p.ta=i.r===R.cation?ang:ang+Math.PI
      }else{
        p.tx=22+frac(.5+k*.7548777)*(W-44)+9*Math.sin(t*.8+p.f);p.ty=PISO-14-frac(.5+k*.5698403)*Math.max(4,nivel-30)+7*Math.cos(t*.9+p.f)
        p.ta=p.f+t*.4
      }
      p.x+=(p.tx-p.x)*suave;p.y+=(p.ty-p.y)*suave
      p.a+=Math.atan2(Math.sin(p.ta-p.a),Math.cos(p.ta-p.a))*suave
    })
    const corpos=[...(q.comSal?q.ions:[]),...q.aguas.filter(p=>!p.ar)]
    for(let i=0;i<corpos.length;i++)for(let j=i+1;j<corpos.length;j++){
      const a=corpos[i],b=corpos[j],dx=b.x-a.x,dy=b.y-a.y,m=a.r+b.r-(a.dono===b||b.dono===a?1:0)
      if(Math.abs(dx)>=m||Math.abs(dy)>=m)continue
      const d=Math.hypot(dx,dy)||1
      if(d>=m)continue
      const fa=a.livre===false?0:b.livre===false?1:a.r/(a.r+b.r)>.55?.3:.5,f=(m-d)/d
      a.x-=dx*f*fa;a.y-=dy*f*fa;b.x+=dx*f*(1-fa);b.y+=dy*f*(1-fa)
    }
    // O cristal não se move. Quem encosta nele escorrega para o lado.
    for(const p of corpos)if(p.livre!==false){p.y=Math.min(PISO-p.r+2,p.y);p.x=Math.min(W-p.r,Math.max(p.r,p.x))}
  }
  function pintar(q,t){
    const {c}=q,z=e.zoom??1,volume=e.volume,nivel=volume>0?26+274*volume/20:0,sup=PISO-nivel
    c.setTransform(z*escala,0,0,z*escala,W/2*(1-z)*escala,PISO*(1-z)*escala)
    const ar=c.createLinearGradient(0,0,0,PISO)
    ar.addColorStop(0,'#101827');ar.addColorStop(.45,'#33283d');ar.addColorStop(.8,'#7a4544');ar.addColorStop(1,'#c57b52')
    c.fillStyle=ar;c.fillRect(0,0,W,H)
    if(volume>0){
      const mar=c.createLinearGradient(0,sup,0,PISO)
      mar.addColorStop(0,'#1f7f9c');mar.addColorStop(.16,'#124f7f');mar.addColorStop(1,'#0a2450')
      c.beginPath();c.moveTo(0,PISO+6)
      for(let x=0;x<=W;x+=12)c.lineTo(x,sup+2.4*Math.sin(x/46+t*1.3)+1.2*Math.sin(x/19-t*1.9))
      c.lineTo(W,PISO+6);c.fillStyle=mar;c.fill()
      c.strokeStyle='#bff6f0b0';c.lineWidth=1.6;c.stroke()
    }
    c.drawImage(chao,0,PISO-6,W,H-PISO+6)
    // Linhas tênues unem cada íon às moléculas que o mantêm em solução.
    c.lineWidth=1.3;c.setLineDash([2.5,3]);c.strokeStyle='#ffeec266'
    c.beginPath()
    for(const p of q.aguas)if(p.dono&&!p.ar){c.moveTo(p.dono.x,p.dono.y);c.lineTo(p.x,p.y)}
    c.stroke();c.setLineDash([])
    for(const p of q.aguas){
      if(p.op<=.01)continue
      c.save();c.globalAlpha=p.op;c.translate(p.x,p.y);c.rotate(p.a)
      c.drawImage(agua.t,-agua.l/2,-agua.l/2,agua.l,agua.l);c.restore()
    }
    if(q.comSal){
      const presos=q.ions.filter(p=>!p.livre)
      if(presos.length){
        c.save();c.globalAlpha=.55;c.fillStyle='#fff3cf';c.shadowColor='#ffdf9a';c.shadowBlur=22
        for(const p of presos){c.beginPath();c.arc(p.tx,p.ty,9,0,7);c.fill()}
        c.restore()
      }
      q.ions.forEach((p,k)=>{
        const s=ion(k%2?e.sal.anion:e.sal.cation,!(k%2))
        c.drawImage(s.t,p.x-s.l/2,p.y-s.l/2,s.l,s.l)
      })
    }
    if(!q.comSal&&!volume){c.fillStyle='#ffe9c4cc';c.font='500 17px DM,Arial';c.textAlign='center';c.fillText('A água saiu e nada ficou',W/2,PISO-24)}
  }
  function quadro(agora){
    const dt=Math.min(.05,(agora-ultimo)/1000)
    frame=requestAnimationFrame(quadro)
    if(agora-ultimo<(navigator.hardwareConcurrency<=4?31:15))return
    if(document.hidden||document.querySelector('dialog[open]')){ultimo=agora;return}
    ultimo=agora
    // No equilíbrio, íons ainda trocam de lugar com o cristal sem mudar as massas.
    const livres=Math.round(e.dissolvido*PARES)
    if(agora-troca>1700&&livres>0&&livres<PARES){
      troca=agora
      for(const q of cenas)if(q.comSal){
        const k=Math.floor(rand()*livres);[q.ordem[k],q.ordem[livres]]=[q.ordem[livres],q.ordem[k]]
      }
    }
    for(const q of cenas){passo(q,dt,agora/1000);pintar(q,agora/1000)}
  }
  function parar(){cancelAnimationFrame(frame);vivo=false}
  function mostrar(estado,reduzido){
    e=estado
    for(const t of telas)if(t.width!==W*escala||t.height!==H*escala){t.width=W*escala;t.height=H*escala}
    if(!pronto||reduzido){
      // Sem movimento, as partículas já aparecem acomodadas.
      for(const q of cenas){for(let i=0;i<70;i++)passo(q,.09,0);pintar(q,0)}
      pronto=true
    }
    if(reduzido){parar();return}
    if(!vivo){vivo=true;ultimo=performance.now();frame=requestAnimationFrame(quadro)}
  }
  return {mostrar,parar}
}
// O fundo do poro é a própria parede de carbonato de cálcio.
function piso(W){
  const t=document.createElement('canvas'),alto=H-PISO+6,rand=sorte(18)
  t.width=W*2;t.height=alto*2
  const c=t.getContext('2d');c.scale(2,2)
  const g=c.createLinearGradient(0,0,0,alto)
  g.addColorStop(0,'#f6e7c4');g.addColorStop(.25,'#cda878');g.addColorStop(1,'#5b3a2c')
  c.beginPath();c.moveTo(0,alto)
  for(let x=0;x<=W;x+=6)c.lineTo(x,5+2.2*Math.sin(x/27)+rand()*2.4)
  c.lineTo(W,alto);c.closePath();c.fillStyle=g;c.fill();c.clip()
  for(let i=0;i<1100;i++){c.fillStyle=rand()<.5?'#fff5d638':'#3a1f1838';c.fillRect(rand()*W,rand()*alto,.6+rand()*2.4,.5+rand()*1.2)}
  c.fillStyle='#fff1d2';c.font='600 15px DM,Arial';c.textAlign='right';c.shadowColor='#2a1409';c.shadowBlur=5
  c.fillText('Parede do poro · CaCO₃',W-16,40)
  return t
}