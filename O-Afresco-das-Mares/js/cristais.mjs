import {sorte} from './pintura.mjs'

// Cada sal cresce com um hábito próprio: cubos, agulhas ou lâminas.
// Os desenhos ficam prontos em pequenas telas e são só carimbados na cena.
const T=180,prontos={}
function face(c,pontos,cores,[x0,y0,x1,y1],borda='#fffdf0b0'){
  const g=c.createLinearGradient(x0,y0,x1,y1)
  cores.forEach((cor,i)=>g.addColorStop(i/(cores.length-1),cor))
  c.beginPath();pontos.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()
  c.fillStyle=g;c.fill();c.strokeStyle=borda;c.lineWidth=1.1;c.lineJoin='round';c.stroke()
}
function cubo(c,x,y,l,giro,rand){
  // Projeção de um bloco visto um pouco de cima. A base repousa em (x, y).
  const co=Math.cos(giro),se=Math.sin(giro),p=.42,alto=l*(.62+rand()*.42)
  const ponto=(a,b,h)=>[x+(a*co-b*se)*l*.5,y-l*.31+(a*se+b*co)*l*.5*p-h*alto*.9]
  const cima=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>ponto(a,b,1))
  const lados=[[[1,1],[-1,1]],[[1,-1],[1,1]],[[-1,1],[-1,-1]]]
  for(const [[a,b],[d,e]] of lados){
    const q=[ponto(a,b,1),ponto(d,e,1),ponto(d,e,0),ponto(a,b,0)]
    // Só as faces voltadas para quem olha entram no desenho.
    if((q[1][0]-q[0][0])*(q[2][1]-q[0][1])-(q[1][1]-q[0][1])*(q[2][0]-q[0][0])>=0)continue
    const meio=(q[0][0]+q[1][0])/2>x
    face(c,q,meio?['#ffe3b2','#e59f6c','#8d5c6a']:['#dff3f4','#8fbccb','#3f6f8c'],[q[0][0],q[0][1],q[2][0],q[2][1]])
    // Um clarão interno deixa a face translúcida.
    const cx=(q[0][0]+q[2][0])/2,cy=(q[0][1]+q[2][1])/2,l2=l*.42,g=c.createRadialGradient(cx,cy-l*.1,0,cx,cy,l2)
    g.addColorStop(0,meio?'#fff0c98c':'#f2ffff80');g.addColorStop(1,'#ffffff00')
    c.beginPath();q.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=g;c.fill()
  }
  face(c,cima,['#ffffff','#fff3d3','#d7e9e8'],[cima[0][0],cima[0][1],cima[2][0],cima[2][1]],'#ffffff')
  // Degraus da tremonha, comuns na halita que cresce depressa.
  for(const k of [.68,.4]){
    const m=[[-k,-k],[k,-k],[k,k],[-k,k]].map(([a,b])=>ponto(a,b,1-(.7-k)*.12))
    c.beginPath();m.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.closePath()
    c.strokeStyle='#9cc3cca8';c.lineWidth=1;c.stroke();c.fillStyle='#bfe0e42e';c.fill()
  }
}
function agulha(c,x,y,alto,angulo,larg){
  c.save();c.translate(x,y);c.rotate(angulo)
  const corpo=[[-larg,0],[-larg*.8,-alto*.86],[0,-alto],[larg*.8,-alto*.86],[larg,0]]
  face(c,corpo.slice(0,3).concat([[0,0]]),['#f8ffff','#a5cfd9','#5f91a8'],[0,-alto,0,0],'#ffffff70')
  face(c,[[0,0],...corpo.slice(2)],['#fff6da','#efb98a','#9a6a72'],[0,-alto,0,0],'#fff6d880')
  c.restore()
}
function lamina(c,x,y,alto,angulo,larg){
  c.save();c.translate(x,y);c.rotate(angulo)
  face(c,[[-larg,0],[-larg*1.05,-alto*.72],[larg*.35,-alto],[larg,-alto*.62],[larg*.9,0]],['#ffffffe8','#e8efe6d8','#a9bdbccf','#d8a98ccf'],[-larg,-alto,larg,0],'#ffffffd0')
  c.strokeStyle='#ffffff80';c.lineWidth=.9
  for(const k of [-.4,.1,.5]){c.beginPath();c.moveTo(larg*k,-2);c.lineTo(larg*k*.9,-alto*(.8-.1*k));c.stroke()}
  c.restore()
}
export function cristais(forma='cubo'){
  if(prontos[forma])return prontos[forma]
  const rand=sorte(forma.length*811+7)
  return prontos[forma]=Array.from({length:7},()=>{
    const t=document.createElement('canvas');t.width=t.height=T
    const c=t.getContext('2d'),x=T/2,y=T-10
    if(forma==='cubo'){
      const giro=.35+rand()*.85
      const lado=rand()<.5?-1:1
      cubo(c,x-lado*(26+rand()*14),y-16,52+rand()*22,giro+.6,rand)
      cubo(c,x+lado*(rand()*8),y-6,72+rand()*24,giro,rand)
      cubo(c,x+lado*(36+rand()*12),y-2,38+rand()*16,giro+.3+rand()*.5,rand)
      if(rand()<.7)cubo(c,x-lado*(34+rand()*16),y,22+rand()*14,rand()*1.4,rand)
    }else{
      const n=forma==='agulha'?13:6
      const pecas=Array.from({length:n},(_,i)=>{
        const u=(i/(n-1)-.5)*2+(rand()-.5)*.25
        return {u,alto:(1-.45*Math.abs(u))*(.68+rand()*.34)*(T-18),z:rand()}
      }).sort((a,b)=>a.z-b.z)
      for(const {u,alto} of pecas){
        if(forma==='agulha')agulha(c,x+u*15,y,alto,u*.62,3.1+rand()*2.2)
        else lamina(c,x+u*20,y,alto*.86,u*.58,17+rand()*10)
      }
    }
    return t
  })
}