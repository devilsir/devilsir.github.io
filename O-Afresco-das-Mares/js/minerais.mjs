import {sorte} from './pintura.mjs'

// Alternativa em JavaScript para a parede quando não há WebGL.
// Células de Voronoi irregulares. Um campo de altura dá volume aos grãos.
// A distância às duas sementes mais próximas determina a largura do poro.
export function rede(c,W,H){
  const rand=sorte(114)
  const pontos=Array.from({length:154},()=>[rand()*(W+55)-28,75+rand()*(H-35),rand()])
  const im=c.createImageData(W,H),b=im.data
  const altura=new Float32Array(W*H),tom=new Float32Array(W*H)
  for(let y=78;y<H;y++){
    for(let x=0;x<W;x++){
      let X=x+5*Math.sin(y/19+x/26)+2*Math.sin(x/5-y/9)+rand()*.72
      let Y=y+5*Math.sin(x/22-y/29)+2*Math.cos(x/9+y/6)+rand()*.72
      let perto=1e9,outro=1e9,t=0
      for(let k=0;k<pontos.length;k++){
        const p=pontos[k],d=(p[0]-X)**2+(p[1]-Y)**2
        if(d<perto){outro=perto;perto=d;t=p[2]}else if(d<outro)outro=d
      }
      const j=y*W+x
      let z=(Math.sqrt(outro)-Math.sqrt(perto))*.65-2.85-1.05*Math.sin(x/36+y/24)
      altura[j]=Math.min(Y-87,z)
      tom[j]=t
    }
  }
  for(let j=W*78;j<altura.length;j++){
    let h=altura[j],t=tom[j]
    if(h<0)continue
    let x=j%W,y=Math.floor(j/W),ruido=rand()
    let angulo=(h-altura[j-1])*.45+(h-altura[j-W])*.7
    let dif=Math.max(-1,Math.min(1,angulo))*Math.exp(-h/7)
    let cor=105+52*t+dif*114+37*(ruido-.5)+7*Math.sin(x*.34+y*.48)+7*Math.sin(y*.7)+10*Math.sin(x*.07-y*.13)
    if(ruido<.026)cor*=.48
    if(ruido>.975)cor+=42
    cor+=13*Math.cos((y+12*Math.sin(x/38)+7*Math.cos(y/14))/3.8)
    cor+=13*Math.sin(h*1.25)*Math.exp(-h/7)
    if(h<1.5)cor+=38
    b[4*j]=cor*1.13+14;b[4*j+1]=cor*(.58+t*.27)+9;b[4*j+2]=cor*(.32+t*.28)+6
    b[4*j+3]=Math.min(255,h*250)
  }
  c.putImageData(im,0,0)
}
