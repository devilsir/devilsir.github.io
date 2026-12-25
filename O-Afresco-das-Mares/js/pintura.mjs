// A pintura, os grãos do veio e o sorteio repetível usados em todas as cenas.
export const W=1859,H=846
export const alt='Festa à beira-mar ao entardecer. Músicos e figuras em carmim descem dos terraços. Entre os barcos e o reflexo do sol, um veio branco atravessa o azul.'
export const obra=new Image()

// A largura já existe enquanto a imagem ainda baixa. Só este aviso garante os pixels.
let carregada=false
export const temObra=()=>carregada
// Uma falha passageira de rede não pode deixar o salão sem a obra.
export const pronta=new Promise((ok,falha)=>{
  let tentativa=0
  obra.onload=()=>obra.decode().catch(()=>{}).then(()=>{carregada=true;ok()})
  obra.onerror=()=>{
    if(++tentativa>4)return falha(Error('A pintura não carregou'))
    setTimeout(()=>{obra.src='./arte/festa.webp?r='+tentativa},250*2**tentativa)
  }
  obra.src='./arte/festa.webp'
})
pronta.catch(()=>{document.querySelector('#aviso').textContent='A pintura não carregou. Confira a conexão e recarregue a página.'})

export function sorte(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}

let sementes
export function graos(){
  if(sementes)return sementes
  const rand=sorte(71)
  const ramos=[
    [[1018,485],[1045,506],[1040,515],[1076,538],[1081,558],[1104,578],[1100,589],[1115,600],[1147,611],[1162,637],[1181,646],[1190,672],[1212,701]],
    [[1101,584],[1073,594],[1060,614],[1040,615],[1021,634]],
    [[1143,611],[1163,595],[1170,580],[1207,571]],
    [[1081,554],[1100,544],[1108,520]]
  ]
  const granulos=[]
  ramos.forEach((p,j)=>{
    for(let i=1;i<p.length;i++){
      const [x,y]=p[i-1], dx=p[i][0]-x, dy=p[i][1]-y
      for(let k=0;k<Math.hypot(dx,dy)*7;k++){
        let u=rand(),esp=(j?.42:1)*(.14+Math.sin((i-1+u)*Math.PI/(p.length-1)))
        let raio=esp*(.28+rand()**3*2.3),d=(rand()-.5)*(rand()<.18?32:9)*esp
        granulos.push([x+dx*u+d+Math.sin(u*15),y+dy*u+d*.3+Math.sin(u*10)*2,raio,rand()])
      }
    }
  })
  const limiar=sorte(409)
  granulos.push([1101,584,2.4,.72])
  // Pequenos núcleos aparecem primeiro. Os ramos mais finos crescem depois.
  return sementes=granulos.map(g=>{
    const [x,y]=g
    const distancia=Math.min(Math.hypot(x-1101,y-582),Math.hypot(x-1147,y-611)+12,Math.hypot(x-1052,y-524)+24)
    return [...g,distancia===0?0:Math.min(.82,distancia/176+limiar()*.32)]
  })
}

// Desenho do veio em Canvas 2D. Serve às miniaturas e ao modo sem WebGL.
export function veio(c,luz=0,fracao=1){
  const todos=graos()
  const granulos=fracao>=1?todos:todos.filter(g=>g[4]<fracao).map(([x,y,r,n,inicio])=>
    [x,y,r*Math.min(1,Math.sqrt((fracao-inicio)/.18)),n])
  c.save()
  c.fillStyle=luz?'#121129a1':'#30334840'
  for(const [x,y,r] of granulos){
    c.beginPath()
    c.ellipse(x+r*(luz?1.65:.36),y+r*(luz?1.16:.34),r*(luz?2.6:1.1),r*.93,.6,0,Math.PI*2)
    c.fill()
  }
  for(const [x,y,r,n] of granulos){
    c.save();c.translate(x,y);c.rotate(n*3)
    c.fillStyle=n<.25?'#b5c0c2':n<.64?'#f9f6df':'#e4e1ce'
    c.scale(r,r)
    c.beginPath();c.moveTo(-.9,-.58);c.lineTo(-.15,-1);c.lineTo(1,-.67)
    c.lineTo(.82,.53);c.lineTo(.16,1);c.lineTo(-1,.65);c.closePath();c.fill()
    c.fillStyle=luz?(n>.6?'#fffff8':'#fff0cd'):'#ffffffbc'
    c.beginPath();c.moveTo(-.9,-.58);c.lineTo(-.15,-1);c.lineTo(1,-.67);c.lineTo(.17,-.17);c.fill()
    c.fillStyle=luz?(n>.5?'#748594':'#b79a74'):'#b8b7ae'
    c.beginPath();c.moveTo(.17,-.17);c.lineTo(1,-.67);c.lineTo(.82,.53);c.lineTo(.16,1);c.fill()
    c.restore()
  }
  c.restore()
}