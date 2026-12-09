import { grupo } from '../render/kit.js';
import { planejarEquipamentosLoja } from '../sim/layout_expansao_mercado.js';
export { planejarEquipamentosLoja };

const ouro=0xad884f,madeira=0x8b6347,verde=0x314b42,ferro=0x293936;
export function montarExpansaoLoja3D(loja,{s,bloco,placa,add,estante}) {
  const raiz = add(loja,grupo('Caixas e prateleiras adicionais'),0,0,0);
  const caixasVisuais = [0,1].map(i=>{
    const p=add(raiz,grupo('Caixa '+(i+2)),0,0,0);
    const b=(w,h,d,x,y,z,m,c)=>bloco(p,w,h,d,x,y,z,m,c);
    b(1.34,.91,.69,0,.468,0,'madeiraClara',madeira);
    b(1.43,.054,.80,0,.946,0,'pedraVinicola',0xd0c1a4);
    b(1.32,.088,.72,0,.063,0,'madeira',0x513d2b);
    for(let k=0;k<9;k++) b(.077,.49,.018,(k-4)*.144,.40,.354,'madeiraClara',k%3===0?0xc39d6c:madeira);
    b(1.34,.027,.033,0,.698,.366,'latao',ouro);
    placa(p,1.09,.235,0,.36,.382,'CAIXA '+(i+2),'ATENDIMENTO');
    b(.12,.13,.11,.26,1.052,-.04,'inoxEscuro',ferro);
    b(.385,.245,.069,.26,1.194,-.047,'plasticoEscuro',ferro).rotation.x=-.17;
    b(.325,.178,.015,.26,1.192,-.093,'pintura',0x5e8070).rotation.x=-.17;
    b(.31,.015,.142,.26,.994,-.203,'plasticoEscuro',0x4b5750);
    b(.126,.054,.163,.465,1.003,.187,'plasticoEscuro',ferro).rotation.y=-.24;
    b(.208,.037,.195,-.28,.993,.143,'inoxEscuro',0x354d48);
    b(.143,.010,.113,-.28,1.014,.132,'vidroFosco',0x517e81);
    b(.124,.008,.008,-.28,1.019,.134,'led',0xe4574e).castShadow=false;
    b(.045,.78,.044,-.54,1.393,-.267,'inoxEscuro',ferro);
    const on=b(.098,.085,.094,-.54,1.795,-.267,'led',0x83d3a1);
    const off=b(.098,.085,.094,-.54,1.795,-.267,'ledOff',0x8d7b61);
    off.visible=true; on.visible=false; p.visible=false;
    return {p,on,off};
  });
  const prateleiras=[0,1,2].map(i=>{
    const p=estante(raiz,0,0,0,1.61,madeira);
    p.name='Prateleira adicional '+(i+1);
    placa(p,1.37,.22,0,1.91,.25,'MERCADO','PRATELEIRA '+(i+3));
    p.visible=false;
    return {p,lotes:[],posicao:null};
  });
  let plano={caixas:[],prateleiras:[],colisoes:[],reservas:[]};
  function sincronizar(obstaculos) {
    plano=planejarEquipamentosLoja(s,obstaculos);
    caixasVisuais.forEach(({p},i)=>{
      const pos=plano.caixas[i];p.visible=!!pos;
      if(pos){p.position.set(pos.x,0,pos.z);p.rotation.y=pos.angulo;}
    });
    prateleiras.forEach((r,i)=>{
      const pos=plano.prateleiras[i];r.posicao=pos??null;r.p.visible=!!pos;
      if(pos){r.p.position.set(pos.x,0,pos.z);r.p.rotation.y=pos.angulo;}
    });
  }
  function animar(postos) {
    caixasVisuais.forEach(({p,on,off},i)=>{
      if(!p.visible)return;
      on.visible=postos.some(t=>t.id===plano.caixas[i]?.id);off.visible=!on.visible;
    });
  }
  return {sincronizar,animar,current:()=>plano,prateleiras};
}
