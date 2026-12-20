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
  // A sombra e os veios de luz nas faces dão relevo aos cristais maiores.
  if(s>9){
    c.fillStyle='#10203a62'
    c.beginPath();c.ellipse(.18,.08,.63,.16,-ang,0,Math.PI*2);c.fill()
  }
  c.lineWidth=.025;c.strokeStyle='#f2f9ff82'
  for(const [cor,...p] of [['#fffae0',0,-1,.48,-.55,0,-.25,-.43,-.58],['#c0e0e2',-.43,-.58,0,-.25,0,.3,-.38,.05],['#6ea5ba',0,-.25,.48,-.55,.42,.04,0,.3]]){
    c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(p[2],p[3]);c.lineTo(p[4],p[5]);c.lineTo(p[6],p[7]);c.closePath();c.fillStyle=cor;c.fill();c.stroke()
  }
  if(s>10){
    c.strokeStyle='#fffce1e0';c.lineWidth=.045
    c.beginPath();c.moveTo(-.4,-.57);c.lineTo(0,-.96);c.lineTo(.43,-.56);c.stroke()
    c.strokeStyle='#ffffff85';c.lineWidth=.02
    c.beginPath();c.moveTo(-.3,-.39);c.lineTo(-.28,-.04);c.lineTo(-.1,.07)
    c.moveTo(.08,-.12);c.lineTo(.36,-.32);c.moveTo(.09,-.02);c.lineTo(.34,-.19);c.stroke()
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
    const tamanho=(3+rand()**2*59)*(.63+.27*Math.cos(x*.051)+.1*Math.sin(x*.13))
    sementes.push([x,67+Math.sin(x/35)*4+rand()*4,tamanho,rand()*1.25-.625,rand()*.77])
  }
  sementes[0]=[W*.53,66,38,-.15,0]
  const deposito=document.createElement('canvas')
  deposito.width=500;deposito.height=520
  let anterior=-1
  function superficie(c,fracao,agua){
    // A mesma região pintada nos dois corpos. Só B ganha relevo.
    c.drawImage(obra,740,296,966,550,0,0,W,H)
    // A água escurece as duas cópias por igual e deixa um reflexo tênue.
    if(agua>0){
      c.save()
      c.globalAlpha=agua
      c.fillStyle='#01132e52';c.fillRect(0,0,W,H)
      const pos=agua*(W+370)-180
      const brilho=c.createLinearGradient(pos-180,0,pos+160,130)
      brilho.addColorStop(0,'#cdefff00');brilho.addColorStop(.5,'#cdefff2d');brilho.addColorStop(1,'#cdefff00')
      c.fillStyle=brilho;c.fillRect(0,0,W,H);c.restore()
    }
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
  // Partículas de água acima da superfície indicam o sentido da troca.
  // A fase é função do volume. Durante a pausa, nenhum quadro é recalculado.
  function intercambio(c,volume,sentido){
    const aleatorio=sorte(213)
    for(let i=0;i<36;i++){
      const fase=(aleatorio()+volume*.55)%1
      const x=aleatorio()*W+Math.sin(i+fase*4)*8,y=4+fase*60
      c.save()
      c.globalAlpha=Math.sin(Math.PI*fase)*.78
      c.lineCap='round'
      if(sentido<0){
        c.lineWidth=2.6;c.strokeStyle='#c2fff8'
        c.beginPath();c.moveTo(x,y+7);c.bezierCurveTo(x+6,y,x-4,y-2,x,y-9);c.stroke()
        c.beginPath();c.arc(x,y-13,1.6,0,Math.PI*2);c.fillStyle='#fff8d6';c.fill()
      }else{
        c.fillStyle='#8ee4ec';c.beginPath();c.moveTo(x,y-9)
        c.bezierCurveTo(x-1,y-5,x-9,y+3,x,y+4)
        c.bezierCurveTo(x+9,y+3,x+1,y-5,x,y-9);c.fill()
      }
      c.restore()
    }
  }
  return function pintar(b,face=false,sentido=0,zoom=1){
    const agua=b.volume/20
    telas.forEach((t,i)=>{
      const c=t.getContext('2d'),rand=sorte(922)
      // Os dois recortes mantêm a mesma escala e a mesma posição de câmera.
      const x=face?(1101-740)*W/966:W*.53,y=face?(584-296)*H/550:0
      c.setTransform(zoom,0,0,zoom,x*(1-zoom),y*(1-zoom))
      if(face){superficie(c,i?b.cristalizado:0,agua);return}
      const g=c.createLinearGradient(0,0,0,H)
      g.addColorStop(0,'#08212b');g.addColorStop(.17,'#487275');g.addColorStop(.21,'#1b1213');g.addColorStop(1,'#080d17')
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
        c.globalAlpha=agua*.7;c.fillStyle=mar;c.fillRect(0,86,W,H)
        c.globalAlpha=1
        for(let j=0;j<fluxo.length;j++){
          const ponto=y=>fluxo[j][Math.max(86,Math.floor(y))]??0
          c.beginPath()
          for(let y=84;y<H;y+=4)c.quadraticCurveTo(ponto(y),y,ponto(Math.min(H-1,y+2)),y+2)
          c.strokeStyle=mar;c.lineWidth=.6+agua*11;c.stroke()
          c.lineWidth=1.1;c.strokeStyle='#b3fff957';c.stroke()
          for(let k=0;k<11;k++){
            let y=88+((k*36+rand()*27+agua*610)%(H-88))
            const v=88+((k*123+j*37+rand()*19+agua*710)%(H-88))
            if(k<agua*11){
              c.strokeStyle='#c5fcffad';c.beginPath();c.ellipse(ponto(y)+3,y,2,6,.25,0,7);c.stroke()
            }
            if(i && k<Math.ceil(10*b.dissolvido)){
              c.fillStyle='#ffcf5a';c.beginPath();c.arc(ponto(v)-2,v,5.6,0,7);c.fill()
              c.fillStyle='#fff5be';c.fillRect(ponto(v)-4,v-2,2,2)
              c.strokeStyle='#743e1c';c.lineWidth=1;c.stroke()
            }
          }
        }
      }
      if(sentido)intercambio(c,b.volume,sentido)
      c.save();c.shadowColor='#110a0bd9';c.shadowBlur=5;c.shadowOffsetY=3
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



