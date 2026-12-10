import { grupo } from '../render/kit.js';
import { roboLimpezaInstalado } from '../sim/robos_limpeza.js';
import { criarPatrulhaHigiene } from './higiene_ambientes.js';
import { criarServicoRobo, RAIO_ROBO } from './robo_percurso.js';
import { SETORES_MAPA } from '../sim/mapa_vinicola.js';
import { ENTRADA_MERCADO,FUNDOS_MERCADO,PROFUNDIDADE_ADEGA,ESCADA_ADEGA } from '../sim/layout_mercado.js';
import { HIGIENE_PONTOS_LIXEIRA } from './higiene_utensilios.js';

const margem=.34;
const [casaX,casaZ]=SETORES_MAPA.limpeza.origem;
const pontosCasa=[[-1.67,1.05],[-.06,4.14],[-2.73,3.36]].map(([x,z])=>[casaX-x,casaZ-z]);
const map=(id)=>SETORES_MAPA[id].area.map((v,i)=>v+(i%2===0?margem:-margem));
const baseCampus=Object.freeze({
  cantina:{nome:'Cantina',area:[-18.31,-3.72,15.29,26.31],base:[[-5.18,24.98],[-13.10,24.7],[-11.95,16.15]],setor:'cantina'},
  biblioteca:{nome:'Biblioteca',area:[9.60,17.08,-12.03,-5.82],base:[[10.42,-6.89],[13.86,-9.22],[14.95,-6.2]]},
  concurso:{nome:'Pavilhão de concursos',area:map('concurso'),base:[[.14,16.28],[1.83,18.90],[4.68,19.45]],parar:s=>!!s.concursos?.ativo},
  estufa:{nome:'Estufa de cultivo',area:map('estufa'),base:[[-8.76,-9.55],[-12.22,-9.55],[-15.45,-9.53]]},
  festas:{nome:'Salão de festas',area:[25.28,33.66,15.05,27.48],base:[[25.85,15.86],[29.22,19.9],[32.52,21]],setor:'festas',parar:s=>!!s.salaoFestas?.ativo},
  limpeza:{nome:'Casa de Limpeza',area:map('limpeza'),base:pontosCasa},
});
const sobre=([a,b,c,d],x,z,r)=>x>a-r&&x<b+r&&z>c-r&&z<d+r;
const portasSemRampa=[ESCADA_ADEGA.minX-.11,ESCADA_ADEGA.maxX+.13,ESCADA_ADEGA.fim-.28,ESCADA_ADEGA.inicio+.21];
const lixeiras=(id)=>HIGIENE_PONTOS_LIXEIRA[id]?.map(({x,z,alcance:r})=>[x-r,x+r,z-r,z+r])??[];
const temPredio=(p)=>p?.isObject3D;
export const ROBOS_CAMPUS_IDS=Object.freeze(Object.keys(baseCampus));

function montarRede(s,locais){
  const robos=new Map();
  function instalar(entrada){
    const {pai,id,nome,area,base,obstaculos,setor,y=0,podePassar,parar}=entrada;
    if(!temPredio(pai))return;
    const ramo=grupo('Patrulha do prédio • '+nome);pai.add(ramo);
    const extra=lixeiras(id);
    const ler=()=>[
      ...(obstaculos?.()??[]),...extra,
    ].filter(a=>Array.isArray(a)&&a.length===4&&a.every(Number.isFinite));
    let paredes=ler(),proximo=-Infinity,layout=paredes.flat().join(','),mudanca=false;
    const limites=()=>typeof area==='function'?area():area;
    const livreCom=(x,z,r)=>{
      const [x0,x1,z0,z1]=limites();
      return x>=x0-.002&&x<=x1+.002&&z>=z0-.002&&z<=z1+.002&&!paredes.some(v=>sobre(v,x,z,r));
    };
    const livre=(x,z)=>livreCom(x,z,RAIO_ROBO);
    function escolherDoca(){
      const [xmin,xmax,zmin,zmax]=limites();
      const candidatos=[...base];
      for(let j=1;j<5;j++)for(let i=1;i<6;i++)candidatos.push([xmin+(xmax-xmin)*i/6,zmin+(zmax-zmin)*j/5]);
      return candidatos.find(([x,z])=>livreCom(x,z,RAIO_ROBO+.12)&&[
        [-.27,0],[.27,0],[0,-.28],[0,.28],
      ].some(([dx,dz])=>livre(x+dx,z+dz)))??base[0];
    }
    // Usa uma malha ampla o bastante para contornar corredores, sem recalcular a cada frame.
    const cfg={get limites(){return limites();},base:escolherDoca(),livre,passo:id==='limpeza'?.52:.65};
    const aoPassar=setor?criarServicoRobo(s,setor):undefined;
    const robo=criarPatrulhaHigiene(ramo,null,{nome:'Robô de limpeza • '+nome,grade:cfg,aoPassar,podePassar,
      pausaInicial:1.45,velocidade:id==='estufa'?.91:1.07});
    robo.raiz.userData.roboPredio=id;
    robo.agente.y=y;
    const posChao={x:0,y:0,z:0};
    const mover=(anim,jogador,ativo,mostrar)=>{
      const t=anim.t??0;
      if(t>=proximo||t<proximo-.5){
        proximo=t+.33;
        const k=ler(),dif=k.flat().join(',');
        if(dif!==layout){
          paredes=k;layout=dif;mudanca=true;
        }
        // Trocar decoração pode abrir espaço novo; recalcula sem jogar o robô por cima de móveis.
        if(mudanca&&(robo.raiz.userData.noCarregador||robo.trajeto.length===1)){
          robo.replanejar?.({base:cfg.base});
          mudanca=false;
        }
      }
      const p=jogador&&Math.abs((jogador.y??0)-y)<.62;
      if(p){posChao.x=jogador.x;posChao.y=(jogador.y??0)-y;posChao.z=jogador.z;}
      robo.tick(anim,{jogador:p?posChao:null,ativo:ativo&&!parar?.(s),renderizar:mostrar});
    };
    robos.set(id,{...robo,modelo:robo,ramo,mover,grade:cfg});
  }
  function sincronizar(){
    for(const entrada of locais){
      const atual=robos.get(entrada.id);
      if(roboLimpezaInstalado(s,entrada.id)){
        if(!atual)instalar(entrada);
      }else if(atual){
        atual.modelo.dispose?.();atual.ramo.removeFromParent();robos.delete(entrada.id);
      }
    }
  }
  sincronizar();
  return {
    robos,
    tick(anim,{jogador,ativo=true,mostrar=true}={}){
      sincronizar();
      for(const [id,r] of robos)r.mover(anim,jogador,ativo,
        typeof mostrar==='object'?(mostrar?.[id]??true):mostrar!==false);
    },
    dispose(){
      for(const r of robos.values()){r.modelo.dispose?.();r.ramo.removeFromParent();}
      robos.clear();
    },
  };
}

export function montarRobosCampus(pai,{s,cantina,biblioteca,pavilhaoConcurso,estufaCultivo,salaoFestas,casaLimpeza}={}){
  const cenas={biblioteca,concurso:pavilhaoConcurso,estufa:estufaCultivo,festas:salaoFestas,limpeza:casaLimpeza};
  return montarRede(s,Object.entries(baseCampus).filter(([id])=>id==='cantina'?!!cantina:!!cenas[id]).map(([id,o])=>({
    ...o,id,pai,obstaculos:id==='cantina'?(typeof cantina==='function'?cantina:()=>cantina):()=>cenas[id]?.colisoes??[],
  })));
}

export function montarRobosMercado({loja,porao,s,obstaculosLoja,obstaculosAdega}={}){
  return montarRede(s,[
    {id:'loja',nome:'Loja',pai:loja,area:()=>[-5.61,5.61,-FUNDOS_MERCADO[s?.ampliacaoMercado??0]+.43,ENTRADA_MERCADO-.40],
      base:[[-2.70,3.12],[-1.57,3.48],[.48,1.91]],setor:'loja',obstaculos:()=>[...(obstaculosLoja?.()??[]),portasSemRampa]},
    {id:'adega',nome:'Adega',pai:porao,y:-PROFUNDIDADE_ADEGA,area:[-5.38,5.42,-4.93,.66],
      base:[[-2.23,-1.28],[-.64,-.82],[3.4,-3.64]],obstaculos:()=>[...(obstaculosAdega?.()??[]),portasSemRampa]},
  ]);
}
