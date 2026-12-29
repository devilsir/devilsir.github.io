/* Celular: aviso para girar a tela e trava na horizontal. O resto é CSS. */
const Mobile=(()=>{
 const touch=matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<=1024
 document.body.classList.toggle('touch',touch)
 $('portraitBypassBtn').onclick=()=>{document.body.classList.add('portrait-ok');Field.resize()}
 async function lock(){if(touch&&screen.orientation?.lock)try{await screen.orientation.lock('landscape')}catch{}}
 return {touch,lock}
})()
