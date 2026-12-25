// Um único contexto WebGL atende a todas as cenas. Cada desenho é copiado
// para o canvas 2D de quem pediu, então nada precisa ser recriado ao mudar de ato.
let contexto
export function motor(){
  if(contexto!==undefined)return contexto
  contexto=null
  try{
    const tela=document.createElement('canvas')
    const gl=tela.getContext('webgl',{alpha:true,antialias:false,depth:false,stencil:false,failIfMajorPerformanceCaveat:true})
    if(!gl||gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT).precision<23)return null
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)
    function parte(tipo,fonte){
      const s=gl.createShader(tipo)
      gl.shaderSource(s,fonte);gl.compileShader(s)
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
      return s
    }
    function programa(fonte){
      const p=gl.createProgram()
      gl.attachShader(p,parte(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'))
      gl.attachShader(p,parte(gl.FRAGMENT_SHADER,fonte))
      gl.bindAttribLocation(p,0,'a');gl.linkProgram(p)
      if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
      const locais={}
      return {p,local:n=>n in locais?locais[n]:locais[n]=gl.getUniformLocation(p,n)}
    }
    function textura(unidade,fonte,w,h){
      gl.activeTexture(gl.TEXTURE0+unidade)
      gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
      for(const [k,v] of [['WRAP_S','CLAMP_TO_EDGE'],['WRAP_T','CLAMP_TO_EDGE'],['MIN_FILTER','LINEAR'],['MAG_FILTER','LINEAR']])
        gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_'+k],gl[v])
      if(w)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,fonte)
      else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,fonte)
    }
    // Desenha e entrega o resultado no contexto 2D recebido.
    function pintar(prog,c,w,h,valores){
      w=Math.max(1,Math.round(w));h=Math.max(1,Math.round(h))
      if(tela.width<w)tela.width=w
      if(tela.height<h)tela.height=h
      gl.viewport(0,0,w,h)
      gl.useProgram(prog.p)
      for(const k in valores){
        const v=valores[k],l=prog.local(k)
        if(typeof v==='number')gl.uniform1f(l,v)
        else if(v.unidade!==undefined)gl.uniform1i(l,v.unidade)
        else gl['uniform'+v.length+'f'](l,...v)
      }
      gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArrays(gl.TRIANGLES,0,3)
      c.save()
      c.setTransform(1,0,0,1,0,0)
      c.drawImage(tela,0,tela.height-h,w,h,0,0,w,h)
      c.restore()
    }
    tela.addEventListener('webglcontextlost',()=>{contexto=null})
    contexto={gl,tela,programa,textura,pintar}
  }catch(e){
    console.warn('Relevo em WebGL indisponível. A visita segue com o desenho simples.',e)
    contexto=null
  }
  return contexto
}