import { caixa,cilindro,grupo } from '../render/kit.js';
import { pessoa3D } from './pessoas_vinicola.js';
import { criarUtensilioHigiene } from './higiene_utensilios.js';
import { equipeLogisticaLimpeza } from '../sim/higiene_setores.js';
import { PONTOS_CASA_LIMPEZA as P, esperaEquipeLimpeza, posicaoLogistica } from '../sim/logistica_limpeza.js';

const bolsa=()=>{
  const g=grupo('Saco fechado de resíduos'); 
  for(const [w,h,d,y,z,cor] of [[.24,.26,.21,-.21,.02,0x243638],[.14,.10,.14,-.075,.02,0x293e40],[.084,.053,.08,-.014,.02,0x397066]]){
    const m=caixa(w,h,d,'pintura',cor);m.position.set(0,y,z);m.rotation.y=.17;m.castShadow=false;g.add(m);
  }
  return g;
};
const kit=(insumo)=>{
  const g=grupo('Caixa de material de limpeza');
  const base=caixa(.30,.14,.20,'pintura',0x44867b);base.position.y=-.16;
  const alca=caixa(.16,.030,.041,'pintura',0x304d50);
  const a=caixa(.032,.11,.040,'pintura',0x304d50);a.position.set(-.076,-.05,0);
  const b=a.clone();b.position.x=.076;
  g.add(base,alca,a,b);
  const frasco=caixa(.061,.16,.052,'pintura',0xa0d495);frasco.position.set(.081,-.075,-.018);
  const tampa=cilindro(.023,.023,.035,'pintura',0xf3ead8);tampa.position.set(.081,.022,-.018);
  const pano=caixa(.088,.030,.081,'pintura',0x75c0b3);pano.position.set(-.070,-.079,.09);
  if(insumo)g.add(frasco,tampa);g.add(pano);return g;
};
const parada=(p,angulo=0)=>({x:p[0],y:.018,z:p[1],angulo});
export function montarEquipeCasaLimpeza(pai,s,acionar){
  const raiz=grupo('Equipe itinerante da Casa de Limpeza');pai.add(raiz);
  const atores=new Map(),posicoes=[];
  return {
    posicoes,
    tick(anim,mostrar,interiorVisivel=true){
      posicoes.length=0;
      for(const job of equipeLogisticaLimpeza(s,{incluirLivres:true})){
        const {funcionario:i,setor,fase,progresso,carga,insumo,coleta,lavarKit}=job;
        let a=atores.get(i);
        if(!mostrar||fase==='limpeza'){
          if(a)a.npc.raiz.visible=false;
          continue;
        }
        if(!a){
          const npc=pessoa3D({nome:'Equipe de limpeza '+i,semente:201109+i*713},'limpeza',{uniforme:'limpeza'});
          npc.raiz.name='Funcionário itinerante de limpeza '+i;
          raiz.add(npc.raiz);
          a={npc,kit:null,temInsumo:null,bolsa:null,escova:null,ultima:null};atores.set(i,a);
        }
        const percurso=fase==='idaLavagem'?'lavarIda':fase==='guardar'&&lavarKit?'lavarVolta':fase;
        const indo=['ida','volta','guardar','idaLavagem'].includes(fase),aproximando=fase==='estoque'&&progresso<.57;
        const lavando=fase==='lavarUtensilios';
        const local=coleta?.local??(lavando?parada(P.lavagem,0):indo?posicaoLogistica(setor,i,percurso,progresso):
          fase==='estoque'?(aproximando?posicaoLogistica(setor,i,'retirar',progresso/.57):parada(P.estoque,2.62)):
          fase==='descarte'?parada(P.descarte,-Math.PI/2):parada(esperaEquipeLimpeza(i),-.20));
        const pos=a.npc.raiz.position;
        const mesmo=!!a.ultima&&(fase===a.ultima||Math.hypot(pos.x-local.x,pos.z-local.z)<1.65);
        const f=mesmo?1-Math.exp(-15*anim.dt):1, antes=[pos.x,pos.z];
        pos.set(pos.x+(local.x-pos.x)*f,local.y??0,pos.z+(local.z-pos.z)*f);
        a.ultima=fase;posicoes.push(pos);
        const camera=anim.camera.position;
        const naCasa=pos.x>33.82&&pos.x<41.18&&pos.z>1.99&&pos.z<7.56;
        a.npc.raiz.visible=(!naCasa||interiorVisivel)&&(camera.x-pos.x)**2+(camera.z-pos.z)**2<35**2;
        const rot=a.npc.raiz.rotation,delta=local.angulo-rot.y;
        rot.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*f;
        Object.assign(a.npc.raiz.userData,{setor,faseLogistica:fase,carga,lixeira:coleta?.id??null});
        if(!a.npc.raiz.visible)continue;
        if(fase==='estoque'&&progresso>=.40)acionar?.('retirada');
        if(fase==='descarte'&&carga>0)acionar?.('entrega');
        if(lavando)acionar?.('lavagem',progresso);
        const juntando=!!coleta?.id;
        const querSaco=carga>0&&(fase==='lixeiras'||fase==='volta'||fase==='descarte'&&progresso<.58);
        const querKit=!juntando&&(fase==='ida'||fase==='estoque'&&progresso>.74||fase==='lixeiras'||fase==='volta'||
          fase==='descarte'||fase==='idaLavagem'||fase==='lavarUtensilios'||fase==='guardar'&&progresso<.76);
        const gesto=lavando?'limpar':juntando||fase==='estoque'&&!aproximando||fase==='descarte'?'pegar':null;
        const sacoNaEsquerda=querSaco&&juntando;
        const andou=anim.dt?Math.hypot(pos.x-antes[0],pos.z-antes[1])/anim.dt:0;
        a.vel=mesmo?(a.vel??0)+(Math.min(3.2,andou)-(a.vel??0))*(1-Math.exp(-10*anim.dt)):0;
        a.npc.animar(anim,indo||aproximando||coleta?.andando||a.vel>.25?a.vel:0,false,
          {gesto,maoOcupada:querKit&&querSaco?'ambas':querKit||sacoNaEsquerda?'esquerda':querSaco&&fase!=='descarte'?'direita':null,
            acaoProgresso:lavando?anim.t/1.7%1:coleta?.progresso??progresso});
        if(lavando&&!a.escova){
          a.escova=criarUtensilioHigiene('escova',{emMao:true});a.escova.position.set(.005,-.030,.010);
          a.npc.ancoraMaoDireita.add(a.escova);
        }
        if(a.escova)a.escova.visible=lavando;
        if(querKit&&(!a.kit||a.temInsumo!==!!insumo)){
          a.kit?.removeFromParent();
          a.kit=kit(insumo);a.temInsumo=!!insumo;
        }
        if(querSaco)a.bolsa??=bolsa();
        if(a.kit){a.kit.visible=querKit;if(querKit&&a.kit.parent!==a.npc.ancoraMaoEsquerda)a.npc.ancoraMaoEsquerda.add(a.kit);}
        if(a.bolsa){
          a.bolsa.visible=querSaco;
          const mao=sacoNaEsquerda?a.npc.ancoraMaoEsquerda:a.npc.ancoraMaoDireita;
          if(querSaco&&a.bolsa.parent!==mao)mao.add(a.bolsa);
        }
      }
      for(const [i,a] of atores)if(i>(s.higieneSetores?.equipe??0))a.npc.raiz.visible=false;
    },
    dispose(){for(const {npc} of atores.values())npc.dispose();raiz.removeFromParent();atores.clear();posicoes.length=0;},
  };
}
