import {rede} from './minerais.mjs'
import {sorte,obra,veio} from './cena.mjs'
const W=720,H=410
let base
export function rocha(){
  if(base)return base
  let a=document.createElement('canvas');a.width=W;a.height=H
  const c=a.getContext('2d'),rand=sorte(12342)
  rede(c,W,H)
  c.save();c.beginPath();c.moveTo(0,93)
  for(let i=0;i<=W;i+=3)c.lineTo(i,91+Math.sin(i/15)*5+rand()*7)
  for(let i=W;i>=0;i-=3)c.lineTo(i,66+Math.sin(i/35)*4+rand()*4)
  c.clip()
  c.fillStyle='#eeaf6e';c.fillRect(0,50,W,60)
  if(obra.naturalWidth)c.drawImage(obra,775,436,940,118,0,46,W,44)
  c.fillStyle='#fff0b89c'
  for(let i=0;i<450;i++)c.fillRect(rand()*W,rand()*40+56,rand()*4,rand()*2)
  c.restore()
  let im=c.getImageData(0,0,W,H)
  for(let i=0;i<im.data.length;i+=4){
    let n=rand()*22-11
    for(let j=0;j<3;j++) im.data[i+j]+=n
  }
  c.putImageData(im,0,0)
  base=a
  return a
}
function cristal(c,x,y,s,ang){
  c.save();c.translate(x,y);c.rotate(ang);c.scale(s,s)
  c.lineWidth=.025;c.strokeStyle='#f2f9ff82'
  for(const [cor,...p] of [['#fffae0',0,-1,.48,-.55,0,-.25,-.43,-.58],['#c0e0e2',-.43,-.58,0,-.25,0,.3,-.38,.05],['#6ea5ba',0,-.25,.48,-.55,.42,.04,0,.3]]){
    c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(p[2],p[3]);c.lineTo(p[4],p[5]);c.lineTo(p[6],p[7]);c.closePath();c.fillStyle=cor;c.fill();c.stroke()
  }
  c.restore()
}
export function cortes(){
  const fundo=rocha(),telas=[...document.querySelectorAll('.amostra canvas')]
  for(let t of telas){t.width=W;t.height=H}
  const mapa=fundo.getContext('2d').getImageData(0,0,W,H).data
  const fluxo=Array.from({length:16},(_,k)=>{
    const a=[]
    let x=k*47

    for(let y=86;y<H;y++){
      let alvo=k*47+22*Math.sin(y/46+k)+9*Math.cos(y/11+k)
      let melhor=Infinity,xNovo=x
      for(let t=Math.max(1,Math.floor(alvo)-48);t<=Math.min(W-2,alvo+48);t++){
        let custo=mapa[(y*W+t)*4+3]+Math.abs(t-x)*.14+Math.abs(alvo-t)*.17
        if(custo<melhor){melhor=custo;xNovo=t}
      }

      a[y]=x=xNovo
    }
    return a
  })
  // Pequenos pontos de nucleação estáveis. Variar o volume só muda o crescimento.
  const rand=sorte(94),sementes=[]
  for(let k=0;k<320;k++){
    const x=rand()*W
    const tamanho=(3+rand()**2*53)*(.63+.27*Math.cos(x*.051)+.1*Math.sin(x*.13))
    sementes.push([x,67+Math.sin(x/35)*4+rand()*6,tamanho,rand()*1.45-.73,rand()*.77])
  }
  sementes[0]=[W*.53,66,38,-.15,0]
  const deposito=document.createElement('canvas')
  deposito.width=500;deposito.height=520
  let anterior=-1
  function superficie(c,fracao){
    // A mesma região pintada nos dois corpos. Só B ganha relevo.
    c.drawImage(obra,740,296,966,550,0,0,W,H)
    if(!fracao)return
    if(anterior!==fracao){
      const dc=deposito.getContext('2d')
      dc.setTransform(2,0,0,2,-1980,-920)
      dc.clearRect(990,460,250,260)
      veio(dc,1,fracao)
      anterior=fracao
    }
    c.save()
    c.translate(-740*W/966,-296*H/550)
    c.scale(W/966,H/550)
    c.drawImage(deposito,990,460,250,260)
    c.restore()
  }
  return function pintar(b,face=false){
    const agua=b.volume/20
    telas.forEach((t,i)=>{
      const c=t.getContext('2d'),rand=sorte(922),g=c.createLinearGradient(0,0,0,H)
      if(face){superficie(c,i?b.cristalizado:0);return}
      g.addColorStop(0,'#0c2026');g.addColorStop(.17,'#365557');g.addColorStop(.21,'#1b1213');g.addColorStop(1,'#080d17')
      c.fillStyle=g;c.fillRect(0,0,W,H)
      if(agua>0){
        const mar=c.createLinearGradient(0,80,0,H)
        mar.addColorStop(0,'#8af6e0');mar.addColorStop(.35,'#149db2');mar.addColorStop(1,'#04496d')
        const nivel=H-(H-90)*agua
        c.beginPath();c.moveTo(0,H)
        for(let x=0;x<=W;x+=4)c.lineTo(x,nivel+2.6*Math.sin(x/21+agua*28)+Math.sin(x/7))
        c.lineTo(W,H);c.fillStyle=mar;c.fill()
        c.strokeStyle='#b8ffffbd';c.lineWidth=1.6;c.stroke()
        c.lineCap='round'
        c.globalAlpha=.10+agua*.72;c.fillStyle=mar;c.fillRect(0,86,W,H)
        c.globalAlpha=1
        for(let j=0;j<fluxo.length;j++){
          const ponto=y=>fluxo[j][Math.max(86,Math.floor(y))]??0
          c.beginPath()
          for(let y=84;y<H;y+=4)c.quadraticCurveTo(ponto(y),y,ponto(Math.min(H-1,y+2)),y+2)
          c.strokeStyle=mar;c.lineWidth=2+agua*8;c.stroke()
          c.lineWidth=1.1;c.strokeStyle='#b3fff957';c.stroke()
          for(let k=0;k<11;k++){
            let y=88+((k*36+rand()*27+agua*610)%(H-88))
            if(k<agua*11){
              c.strokeStyle='#c5fcffad';c.beginPath();c.ellipse(ponto(y)+3,y,2,6,.25,0,7);c.stroke()
            }
            if(i && k<Math.ceil(10*b.dissolvido)){
              let v=88+((k*34+rand()*19+agua*710)%(H-88))
              c.fillStyle='#ffcd59';c.beginPath();c.arc(ponto(v)-2,v,4.2,0,7);c.fill()
              c.fillStyle='#fff5be';c.fillRect(ponto(v)-4,v-2,2,2)
              c.strokeStyle='#743e1c';c.lineWidth=1;c.stroke()
            }
          }
        }
      }
      c.save();c.shadowColor='#110a0bd9';c.shadowBlur=6;c.shadowOffsetY=4
      c.drawImage(fundo,0,0);c.restore()
      if(i && b.cristalizado>0){
        for(const [x,y,h,angulo,limiar] of sementes){
          const esc=Math.max(0,(b.cristalizado-limiar)/(1-limiar))**.47
          if(esc)cristal(c,x,y,h*esc,angulo)
        }
      }
    })
  }
}



