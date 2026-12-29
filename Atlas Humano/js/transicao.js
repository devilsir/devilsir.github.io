// Passagem entre camadas: uma linha de luz desce pelo corpo e revela o que está por baixo.
// A imagem anterior fica parada numa segunda tela; só o recorte das duas se move.
const suave=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;

export function criarTransicao(tela){
  const foto=document.createElement('canvas'),risco=document.createElement('div'),ctx=foto.getContext('2d');
  foto.className='foto';risco.className='risco';
  for(const o of [foto,risco]){o.hidden=true;o.setAttribute('aria-hidden','true')}
  tela.after(foto);foto.after(risco);
  let modo='',inicio=0,dura=0,de=0,ate=1,fim=null;
  const limpar=()=>{
    modo='';foto.hidden=risco.hidden=true;foto.style.clipPath=foto.style.opacity=foto.style.transform=tela.style.clipPath='';
    const f=fim;fim=null;f?.();
  };
  const comecar=(m,ms,aoFim)=>{modo=m;inicio=0;dura=ms;fim=aoFim;foto.hidden=false;risco.hidden=m!=='varrer'};
  return {
    get ativa(){return !!modo},
    // chamar logo depois de desenhar, no mesmo quadro
    capturar(){if(modo)limpar();foto.width=tela.width;foto.height=tela.height;ctx.drawImage(tela,0,0);foto.hidden=false},
    varrer(topo=0,base=1,ms=1250,aoFim){de=topo;ate=base;comecar('varrer',ms,aoFim);this.passo(0)},
    dissolver(ms=720,aoFim){comecar('dissolver',ms,aoFim)},
    descartar(){limpar()},
    passo(agora){
      if(!modo)return false;
      if(!inicio&&agora)inicio=agora;
      const x=inicio?Math.min(1,(agora-inicio)/dura):0,k=suave(x);
      if(modo==='varrer'){
        const y=100*(de+(ate-de)*k);
        tela.style.clipPath='inset(0 0 '+(100-y).toFixed(2)+'% 0)';foto.style.clipPath='inset('+y.toFixed(2)+'% 0 0 0)';
        risco.style.top='calc('+tela.offsetTop+'px + '+(tela.offsetHeight*y/100).toFixed(1)+'px)';
        risco.style.left=tela.offsetLeft+'px';risco.style.width=tela.offsetWidth+'px';
        risco.style.opacity=Math.min(1,8*x,7*(1-x)).toFixed(2);
      }else{
        foto.style.opacity=(1-k).toFixed(3);foto.style.transform='scale('+(1+.045*k).toFixed(4)+')';
      }
      if(x>=1)limpar();
      return true;
    }
  };
}
