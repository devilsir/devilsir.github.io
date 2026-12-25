import {obra,pronta,veio} from './pintura.mjs'

// A legenda é composta com a métrica da fonte local e os mesmos dados da placa.
function linhas(c,texto,largura){
  const saida=[]
  let linha=''
  for(const palavra of texto.split(' ')){
    if(c.measureText(linha+' '+palavra).width>largura){
      saida.push(linha);linha=palavra
    }else linha=linha?linha+' '+palavra:palavra
  }
  return [...saida,linha]
}

export async function postal(texto){
  const titulo='500 82px Cormorant',italico='italic 500 82px Cormorant'
  const corpo='400 30px DM'
  await Promise.all([pronta,...[titulo,italico,corpo].map(f=>document.fonts.load(f))])
  const papel=document.createElement('canvas')
  papel.width=1920;papel.height=1200
  const c=papel.getContext('2d')
  let fundo=c.createLinearGradient(0,0,0,1200)
  fundo.addColorStop(0,'#281a10');fundo.addColorStop(1,'#091d1f')
  c.fillStyle=fundo;c.fillRect(0,0,1920,1200)
  c.strokeStyle='#ad884a';c.lineWidth=2;c.strokeRect(23,23,1874,1154)
  c.strokeStyle='#ffe2a3';c.strokeRect(36,36,1848,842)
  c.save()
  c.translate(39,39);c.scale(1842/1859,836/846)
  c.drawImage(obra,0,0);veio(c);c.restore()
  c.font=titulo
  const inicio='O Afresco ',fim='das Marés',a=c.measureText(inicio).width
  c.font=italico
  const x=(1920-a-c.measureText(fim).width)/2
  c.fillStyle='#f4d091';c.fillText(fim,x+a,982)
  c.font=titulo;c.fillStyle='#fff6e6';c.fillText(inicio,x,982)
  c.font=corpo;c.textAlign='center'
  const partes=linhas(c,texto,1620)
  partes.forEach((s,i)=>c.fillText(s,960,1081+(i-(partes.length-1)/2)*42))
  c.strokeStyle='#d8ab68';c.lineWidth=1.5
  for(const sinal of [-1,1]){
    c.save();c.translate(960,957);c.scale(sinal,1)
    c.beginPath();c.moveTo(410,0);c.lineTo(803,0);c.stroke()
    c.translate(816,0);c.rotate(Math.PI/4);c.strokeRect(-6,-6,12,12);c.restore()
  }
  const arquivo=await new Promise(resolve=>papel.toBlob(resolve,'image/png'))
  if(!arquivo)throw Error('Falha ao criar o postal')
  const aLink=document.createElement('a')
  aLink.href=URL.createObjectURL(arquivo)
  aLink.download='Postal-das-Mares.png';aLink.click()
  setTimeout(()=>URL.revokeObjectURL(aLink.href),5000)
}
