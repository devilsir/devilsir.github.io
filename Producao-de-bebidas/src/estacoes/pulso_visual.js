
// Only models and status rendering live here. Simulation tick and task clocks are untouched.
export function criarPulsoVisual() {
  const cache=new WeakMap();
  return (raiz,anim,{ativo=true,hz=0}={})=>{
    let v=cache.get(raiz);
    if(!v) {
      const entradas=[];
      raiz.traverse(o=>{if(o.userData.atualizar?.length)entradas.push(o);});
      v={entradas,dt:0};cache.set(raiz,v);
    }
    if(!ativo||!raiz.visible){v.dt=0;return 0;}
    const fixo=anim.frameFixo!=null;
    v.dt+=Math.max(0,anim.dt??0);
    if(hz>0&&!fixo&&v.dt+1e-6<1/hz)return 0;
    const a=hz>0&&!fixo?{...anim,dt:Math.min(v.dt,.24)}:anim;v.dt=0;
    let chamadas=0;
    for(const obj of v.entradas) {
      let renderizar=true;
      for(let p=obj;p;p=p.parent){if(!p.visible){renderizar=false;break;}if(p===raiz)break;}
      if(!renderizar)continue;
      for(const f of obj.userData.atualizar){f(a);chamadas++;}
    }
    return chamadas;
  };
}

