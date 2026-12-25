import {parede,LARG as W,ALTO as H} from './parede.mjs'
import {cristais} from './cristais.mjs'
import {sorte,obra,veio} from './pintura.mjs'
import {relevo} from './relevo.mjs'
import {SOL} from './cena.mjs'

// Desenha as amostras em corte ou pela face pintada. Com duas telas, a primeira
// é o controle sem sal. Com uma só, ela representa a amostra com sal.
export function cortes(telas,escala=1){
  const {tela:fundo,solido}=parede()
  const fluxo=Array.from({length:17},(_,k)=>{
    const a=[]
    let x=k*45
    for(let y=92;y<H;y++){
      const alvo=k*45+22*Math.sin(y/46+k)+9*Math.cos(y/11+k)
      let melhor=Infinity,novo=x
      for(let t=Math.max(1,Math.floor(alvo)-46);t<=Math.min(W-2,alvo+46);t++){
        const custo=solido(t,y)+Math.abs(t-x)*.14+Math.abs(alvo-t)*.17
        if(custo<melhor){melhor=custo;novo=t}
      }
      a[y]=x=novo
    }
    return a
  })
  // Um só traçado para todos os canais e um grão dourado pronto poupam a placa de vídeo.
  const canais=new Path2D()
  for(const trilha of fluxo)for(let y=92;y<H;y+=4)y===92?canais.moveTo(trilha[y],y):canais.lineTo(trilha[y],y)
  const ouro=document.createElement('canvas');ouro.width=ouro.height=40
  {
    const c=ouro.getContext('2d'),g=c.createRadialGradient(14,14,1.6,20,20,20)
    g.addColorStop(0,'#fffbe0');g.addColorStop(.45,'#ffd263');g.addColorStop(1,'#a5601e')
    c.fillStyle=g;c.beginPath();c.arc(20,20,19,0,7);c.fill()
  }
  // Pontos de nucleação estáveis. Variar o volume só muda o crescimento.
  const rand=sorte(94),sementes=[],internos=[]
  // Poucos focos concentram o sal. Entre eles, a superfície quase não recebe grãos.
  const focos=[[.53,1],[.18,.82],[.83,.9],[.36,.6],[.68,.66],[.04,.55],[.96,.6]]
  for(let k=0;k<330;k++){
    const [centro,peso]=focos[Math.floor(rand()**1.5*focos.length)],longe=rand()**.8
    const afasta=(rand()+rand()+rand()-1.5)*.17,x=(centro+afasta)*W,y=60+36*longe
    const miolo=Math.exp(-((afasta/.075)**2)),tamanho=(5+rand()**2.2*31*peso*(.3+miolo))*(.5+.66*longe)
    sementes.push([x,y,tamanho,Math.floor(rand()*7),Math.min(.84,(1-miolo)*.42+rand()*.46),rand()<.5,(rand()-.5)*.5])
  }
  sementes.push([W*.53,92,33,1,0,false,.08])
  sementes.sort((a,b)=>a[1]-b[1])
  for(let k=0;k<900&&internos.length<46;k++){
    const x=3+Math.floor(rand()*(W-6)),y=101+Math.floor(rand()**1.7*135)
    if(solido(x,y)<20&&solido(x+2,y)<60&&solido(x-2,y)<60)internos.push([x,y,6+rand()*9,Math.floor(rand()*7),.3+rand()*.62,rand()<.5])
  }
  const ceu=document.createElement('canvas');ceu.width=W;ceu.height=H
  {
    const c=ceu.getContext('2d'),g=c.createLinearGradient(0,0,0,H)
    for(const [t,cor] of [[0,'#14202f'],[.07,'#3d3650'],[.115,'#94525a'],[.15,'#eba566'],[.2,'#2a1619'],[.24,'#120d12'],[1,'#070a12']])g.addColorStop(t,cor)
    c.fillStyle=g;c.fillRect(0,0,W,H)
    const s=c.createRadialGradient(W*.72,57,2,W*.72,57,150)
    s.addColorStop(0,'#fff2c4');s.addColorStop(.08,'#ffe29ad0');s.addColorStop(.35,'#ffb0635c');s.addColorStop(1,'#ff9a5000')
    c.fillStyle=s;c.fillRect(0,0,W,64)
  }
  let deposito,anterior=-1
  function superficie(c,cw,ch,fracao,agua,zoom){
    // A mesma região pintada nos dois corpos. Só B ganha relevo.
    const x=(1101-740)*cw/966,y=(584-296)*ch/550,sx=cw/966*zoom,sy=ch/550*zoom
    const luz=relevo()
    if(luz){
      luz(c,cw,ch,{quadro:[x-1101*sx,y-584*sy,1859*sx,846*sy],frac:fracao,molhado:agua,elev:.42,ang:SOL})
      return
    }
    c.setTransform(sx,0,0,sy,x-1101*sx,y-584*sy)
    c.drawImage(obra,0,0)
    if(agua>0){c.fillStyle='#01132e52';c.globalAlpha=agua;c.fillRect(0,0,1859,846);c.globalAlpha=1}
    if(!fracao)return
    deposito??=Object.assign(document.createElement('canvas'),{width:500,height:520})
    if(anterior!==fracao){
      const dc=deposito.getContext('2d')
      dc.setTransform(2,0,0,2,-1980,-920)
      dc.clearRect(990,460,250,260)
      veio(dc,1,fracao)
      anterior=fracao
    }
    c.drawImage(deposito,990,460,250,260)
  }
  // Partículas de água acima da superfície indicam o sentido da troca.
  // A fase é função do volume. Durante a pausa, nenhum quadro é recalculado.
  function intercambio(c,volume,sentido){
    const aleatorio=sorte(213)
    // Quatro faixas de transparência bastam e reduzem 44 traços a quatro.
    const faixas=Array.from({length:4},()=>new Path2D())
    for(let i=0;i<44;i++){
      const fase=(aleatorio()+volume*.55)%1
      const x=aleatorio()*W+Math.sin(i+fase*4)*8,y=4+(sentido<0?1-fase:fase)*84
      const p=faixas[Math.min(3,Math.floor(Math.sin(Math.PI*fase)*4))]
      if(sentido<0){p.moveTo(x,y+9);p.bezierCurveTo(x+7,y+2,x-6,y-3,x,y-12)}
      else{p.moveTo(x,y-9);p.bezierCurveTo(x-1,y-5,x-7,y+3,x,y+4);p.bezierCurveTo(x+7,y+3,x+1,y-5,x,y-9)}
    }
    c.save();c.lineCap='round';c.lineWidth=1.7;c.strokeStyle='#d8fff8';c.fillStyle='#b9f1f4'
    faixas.forEach((p,i)=>{c.globalAlpha=.14+i*.23;sentido<0?c.stroke(p):c.fill(p)})
    c.restore()
  }
  return function pintar(b,{face=false,sentido=0,zoom=1,forma='cubo'}={}){
    const agua=b.volume/20,blocos=cristais(forma)
    for(const t of telas)if(t.width!==W*escala||t.height!==H*escala){t.width=W*escala;t.height=H*escala}
    telas.forEach((t,i)=>{
      const comSal=telas.length===1||i===1,c=t.getContext('2d'),rand=sorte(922)
      if(face){superficie(c,t.width,t.height,comSal?b.cristalizado:0,agua,zoom);c.setTransform(1,0,0,1,0,0);return}
      // Os dois recortes mantêm a mesma escala e a mesma posição de câmera.
      c.setTransform(zoom*escala,0,0,zoom*escala,W*.53*(1-zoom)*escala,60*(1-zoom)*escala)
      c.drawImage(ceu,0,0)
      if(agua>0){
        const mar=c.createLinearGradient(0,92,0,H)
        mar.addColorStop(0,'#7ff0dd');mar.addColorStop(.3,'#1aa3b4');mar.addColorStop(1,'#07406a')
        const nivel=H-(H-96)*agua
        c.beginPath();c.moveTo(0,H)
        for(let x=0;x<=W;x+=4)c.lineTo(x,nivel+2.6*Math.sin(x/21+agua*28)+Math.sin(x/7))
        c.lineTo(W,H);c.fillStyle=mar;c.fill()
        c.strokeStyle='#d5fff8cc';c.lineWidth=1.6;c.stroke()
        c.lineCap='round'
        c.globalAlpha=agua*.6;c.fillStyle=mar;c.fillRect(0,94,W,H)
        c.globalAlpha=1
        c.strokeStyle=mar;c.lineWidth=.6+agua*11;c.stroke(canais)
        c.lineWidth=1.1;c.strokeStyle='#b3fff950';c.stroke(canais)
        const bolhas=new Path2D(),graos=[]
        fluxo.forEach((trilha,j)=>{
          const ponto=y=>trilha[Math.min(H-1,Math.max(92,Math.floor(y)))]??0
          for(let k=0;k<11;k++){
            const y=96+((k*36+rand()*27+agua*610)%(H-96))
            const v=96+((k*123+j*37+rand()*19+agua*710)%(H-96))
            if(k<agua*9){
              const x=ponto(y)+3
              bolhas.moveTo(x+1.7,y);bolhas.ellipse(x,y,1.7,4.6,0,0,Math.PI*2)
            }
            if(comSal&&k<Math.ceil(10*b.dissolvido-.001))graos.push([ponto(v)-1,v])
          }
        })
        c.strokeStyle='#d6fffb8a';c.lineWidth=1;c.stroke(bolhas)
        for(const [x,y] of graos)c.drawImage(ouro,x-5,y-5,10,10)
      }
      const carimbar=([x,y,h,qual,limiar,espelho,tomba=0],k)=>{
        const u=Math.max(0,(b.cristalizado-limiar)/(1-limiar))**.47,s=h*u*k
        if(s<1.2)return
        c.save();c.translate(x,y);c.rotate(tomba)
        if(espelho)c.scale(-1,1)
        c.drawImage(blocos[qual],-s/2,-s*.95,s,s)
        c.restore()
      }
      if(comSal&&b.cristalizado>0)internos.forEach(s=>carimbar([s[0],s[1]+s[2]*.5,...s.slice(2)],1.15))
      c.drawImage(fundo,0,0,W,H)
      if(comSal&&b.cristalizado>0){
        for(const [centro,peso] of focos){
          const s=b.cristalizado**.6*peso,x=centro*W
          const nevoa=c.createRadialGradient(0,0,0,0,0,1)
          nevoa.addColorStop(0,'#fff6dcb8');nevoa.addColorStop(.5,'#ece4d653');nevoa.addColorStop(1,'#ece4d600')
          c.save();c.translate(x,82);c.scale(96*s,17*s);c.fillStyle=nevoa
          c.beginPath();c.arc(0,0,1,0,7);c.fill();c.restore()
        }
        c.fillStyle='#060c1f6e'
        for(const [x,y,h,,limiar] of sementes){
          const s=h*Math.max(0,(b.cristalizado-limiar)/(1-limiar))**.47
          if(s>5){c.beginPath();c.ellipse(x-s*.18,y,s*.5,s*.11,0,0,7);c.fill()}
        }
        sementes.forEach(s=>carimbar(s,1.45))
      }
      if(sentido)intercambio(c,b.volume,sentido)
    })
  }
}