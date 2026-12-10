import * as T from '../../vendor/three.module.js';
import { grupo, aoAtualizar } from '../render/kit.js';
import { criarModeloHigiene } from './higiene_tecnica.js';
import { criarRoboLimpeza } from './robo_limpeza.js';
import { planejarRotaRobo } from './robo_percurso.js';
import { pausarMatrizesOcultas } from './visibilidade_interiores.js';
import { detalheEquipamentoFarmacia, visualFarmacia } from './farmacia_perfil_visual.js';

const FARM = 'jogo-farmacia';
function uvAtivo(state,aberto,dt){
  // Model animation only: don't rearm while the inspection hatch is travelling.
  if(aberto){state.fechando=1.18;return false;}
  state.fechando=Math.max(0,(state.fechando??0)-dt);
  return state.fechando===0;
}
const infos = {
  'filtro-hepa':['Filtro de ar HEPA de teto','Grelha e módulo filtrante de teto. A indicação de fluxo é ilustrativa.','Animar circulação do ar'],
  'cabine-uv':['Cabine fechada com UV','A luz ultravioleta fica confinada. O indicador externo aparece apenas quando a cabine está fechada; abrir a porta interrompe a indicação.','Abrir a porta da cabine'],
  'posto-higiene':['Posto de higienização','Pia com cuba, torneira e dispensadores. A prévia mostra a água correndo.','Acionar torneira'],
};

export function criarPatrulhaHigiene(pai, trajeto, {nome,grade,offsetX=0,podePassar=()=>true,pausaInicial=2.2,aoPassar,velocidade=1.18}={}){
  const o=criarRoboLimpeza();
  const raiz=grupo(nome??'Rota autônoma de limpeza');
  pai.add(raiz);raiz.add(o.doca,o.g);
  const livreLocal=(x,z)=>grade.livre(x+offsetX,z);
  // Pequena folga de planejamento protege curvas muito próximas de cantos.
  const folga=(x,z)=>livreLocal(x,z)&&livreLocal(x-.026,z)&&livreLocal(x+.026,z)&&livreLocal(x,z-.026)&&livreLocal(x,z+.026);
  const livreBase=grade?.base??trajeto[0];
  let planejamento=grade?planejarRotaRobo({...grade,base:livreBase,livre:folga}):null;
  let pontos=planejamento?.trajeto??trajeto,checarProximo=-Infinity;
  const primeira=pontos[0],segunda=pontos[1]??[primeira[0],primeira[1]+1];
  const rumoInicial=Math.atan2(segunda[0]-primeira[0],segunda[1]-primeira[1]);
  o.doca.position.set(primeira[0]-.185*Math.sin(rumoInicial),0,primeira[1]-.185*Math.cos(rumoInicial));
  o.doca.rotation.y=rumoInicial;
  o.g.position.set(primeira[0],0,primeira[1]);o.g.rotation.y=rumoInicial;
  const agente={x:primeira[0]+offsetX,y:0,z:primeira[1]};
  let trecho=0,espera=pausaInicial,direcao=1,tVisual=0,carregadoDt=0,esperandoBloqueio=0;
  const publicar=()=>{
    raiz.userData.cobertos=planejamento?.cobertos??pontos.length;
    raiz.userData.livres=planejamento?.livres??pontos.length;
    raiz.userData.pontosRota=pontos.length;
  };
  publicar();
  function tick(a={}, {jogador,ativo=true,forcarFx=false,renderizar=true}={}){
    const t=a.t??0, p=o.g.position, c=a.camera?.position;
    const d2=c?(c.x-(p.x+offsetX))**2+(c.z-p.z)**2:0;
    const baixo=a.efeitos==='baixo';
    const vis=renderizar&&d2<(baixo?10:16)**2;
    raiz.visible=vis;
    carregadoDt+=Math.min(.1,Math.max(0,a.dt??.016));
    if(!ativo){carregadoDt=0;raiz.userData.movendo=false;return;}
    if(carregadoDt<(vis?0:.115))return;
    const dt=Math.min(.14,carregadoDt);carregadoDt=0;
    let andando=false;
    if(espera>0)espera=Math.max(0,espera-dt);
    else if(pontos.length>1){
      const [x,z]=pontos[trecho+direcao],dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
      const passo=Math.min(d,dt*velocidade);
      const nx=d?p.x+dx*passo/d:x,nz=d?p.z+dz*passo/d:z;
      const wx=nx+offsetX;
      const bloqueado=jogador&&Math.abs(jogador.y)<.85&&Math.hypot(jogador.x-wx,jogador.z-nz)<.69;
      const livre=!grade||livreLocal(nx,nz);
      const portaLivre=podePassar(wx,nz);
      if(!bloqueado&&livre&&portaLivre){
        p.x=nx;p.z=nz;andando=passo>.0001;esperandoBloqueio=0;
        agente.x=wx;agente.z=nz;
        if(andando){
          aoPassar?.(wx,nz,{t,distancia:passo});
          const rumo=trecho===1&&direcao<0?rumoInicial:Math.atan2(dx,dz);
          const err=Math.atan2(Math.sin(rumo-o.g.rotation.y),Math.cos(rumo-o.g.rotation.y));
          o.g.rotation.y+=err*Math.min(1,dt*10);
        }
        if(d-passo<.001){
          trecho+=direcao;
          if(trecho===pontos.length-1||trecho===0){
            if(grade){trecho=0;espera=2.6;}
            else {direcao=-direcao;espera=trecho===0?3.2:.22;}
          }
        }
      }else if(!livre&&grade){
        esperandoBloqueio+=dt;
        if(esperandoBloqueio>.45&&t>=checarProximo){
          // Replaneja a partir da posição real, sem teletransportar se um móvel foi deslocado.
          checarProximo=t+3;esperandoBloqueio=0;
          const outro=planejarRotaRobo({...grade,base:[p.x,p.z],livre:folga});
          if(outro.trajeto.length>1){planejamento=outro;pontos=outro.trajeto;trecho=0;publicar();}
        }
      }
    }
    if(andando)tVisual+=dt;
    if(vis){
      const visual=visualFarmacia(a);
      const efeitos=(forcarFx||detalheEquipamentoFarmacia(visual,d2).efeitos)&&andando;
      o.atualizar({t:tVisual,dt,ativo:andando,efeitos,andando});
    }
    raiz.userData.movendo=andando;
    raiz.userData.noCarregador=trecho===0&&espera>0&&Math.hypot(p.x-primeira[0],p.z-primeira[1])<.03;
  }
  function replanejar({base=[o.g.position.x,o.g.position.z]}={}){
    if(!grade||Math.hypot(base[0]-o.g.position.x,base[1]-o.g.position.z)>.045)return false;
    const novo=planejarRotaRobo({...grade,base,livre:folga});
    if(novo.trajeto.length<2)return false;
    planejamento=novo;pontos=novo.trajeto;trecho=0;esperandoBloqueio=0;
    publicar();return true;
  }
  return {raiz,...o,tick,agente,replanejar,get trajeto(){return pontos;}};
}
// Coordinates of wall/ceiling items are kept in the campus/wing layout, not in these factories.
export function montarHigiene(pai,{nome,offsetX=0,pontos=[],trajeto,podePassar,patrulhas=[],registrar}){
  const raiz=grupo(nome),itens=[];
  pai.add(raiz);pausarMatrizesOcultas(raiz);
  for(const cfg of pontos){
    const o=criarModeloHigiene(cfg.id);
    o.g.position.set(...cfg.pos);o.g.rotation.y=cfg.giro??0;raiz.add(o.g);
    const st={o,cfg,aberto:false,pulso:0,ultimo:null,proximo:0};
    itens.push(st);
    if(o.botao&&registrar)registrar(o.botao,cfg,()=>{
      if(cfg.id==='cabine-uv')st.aberto=!st.aberto;
      else st.pulso=st.pulso>0?0:2.8;
      st.proximo=0;
      return true;
    });
    o.atualizar({t:0,dt:0,ativo:cfg.id!=='posto-higiene',aberto:false,efeitos:false});
  }
  const robos=[],porId=new Map();
  const vagas=trajeto?[...patrulhas,{trajeto}]:patrulhas;
  function sincronizarRobos(){
    for(const cfg of vagas){
      const id=cfg.idRobo??cfg;
      const tem=porId.get(id);
      if(cfg.instalado&&!cfg.instalado()){
        if(tem){
          tem.dispose?.();tem.raiz.removeFromParent();
          robos.splice(robos.indexOf(tem),1);porId.delete(id);
        }
        continue;
      }
      if(tem)continue;
      const robo=criarPatrulhaHigiene(raiz,cfg.trajeto,{offsetX,podePassar,...cfg});
      if(cfg.idRobo)robo.raiz.userData.roboPredio=cfg.idRobo;
      porId.set(id,robo);robos.push(robo);
    }
  }
  sincronizarRobos();
  const tickRobos=(a,jogador,ativo=true)=>{
    sincronizarRobos();
    for(const robo of robos)robo.tick(a,{jogador,ativo,renderizar:raiz.visible&&raiz.parent?.visible!==false});
  };
  return {raiz,itens,get robo(){return robos[0]??null;},robos,buscarRobo:id=>porId.get(id),tickRobos,tick(a,jogador,{atualizarRobos=true}={}){
    if(!raiz.visible)return;
    const tempo=a.t??0,dt=a.dt??0,c=a.camera?.position,visual=visualFarmacia(a);
    for(const st of itens){
      const {cfg,o}=st;
      if(st.pulso>0)st.pulso=Math.max(0,st.pulso-dt);
      const d2=c?(c.x-(cfg.pos[0]+offsetX))**2+(c.z-cfg.pos[2])**2:0;
      const opt=detalheEquipamentoFarmacia(visual,d2);
      if(st.ultimo===opt.efeitos&&opt.hz&&tempo<st.proximo)continue;
      const passo=st.tempo==null?dt:Math.min(.24,Math.max(dt,tempo-st.tempo));
      st.ultimo=opt.efeitos;st.tempo=tempo;st.proximo=opt.hz?tempo+1/opt.hz:0;
      o.atualizar({t:tempo,dt:passo,ativo:cfg.id==='posto-higiene'?st.pulso>0:cfg.id==='cabine-uv'?uvAtivo(st,st.aberto,passo):true,
        aberto:st.aberto,efeitos:opt.efeitos});
    }
    if(atualizarRobos)tickRobos(a,jogador);
  },dispose(){
    for(const robo of robos){robo.dispose?.();robo.raiz.removeFromParent();}
    robos.length=0;porId.clear();
    const geometries=new Set(), materials=new Set(), textures=new Set();
    raiz.traverse(o=>{
      if(o.isInstancedMesh)o.dispose();
      if(o.geometry)geometries.add(o.geometry);
      if(o.material&&!o.userData.matKey)for(const mat of [].concat(o.material)){
        materials.add(mat);if(mat.map?.isTexture)textures.add(mat.map);
      }
    });
    textures.forEach(o=>o.dispose());materials.forEach(o=>o.dispose());geometries.forEach(o=>o.dispose());
    raiz.removeFromParent();
  }};
}

export const MODELOS_HIGIENE=Object.entries(infos).map(([id,[nome,descricao,label]])=>({
  id:'jogo-higiene-'+id,nome,descricao,categoria:FARM,tags:['farmácia','laboratório','higiene',id],
  padrao:{acao:false},controles:[{id:'acao',tipo:'toggle',label}],distanciaCamera:1.78,
  criar(st){
    const o=criarModeloHigiene(id);
    if(id==='filtro-hepa')o.g.rotateX(-.37);
    const uv={};
    const tick=a=>o.atualizar({t:a.t??0,dt:a.dt??.016,aberto:id==='cabine-uv'&&st.acao,
      ativo:id==='cabine-uv'?uvAtivo(uv,st.acao,a.dt??.016):!!st.acao,efeitos:a.efeitos!=='baixo'});
    tick({t:0,dt:0});aoAtualizar(o.g,tick);
    return o.g;
  },
}));
MODELOS_HIGIENE.push({
  id:'jogo-higiene-robo-limpeza',nome:'Robô de limpeza e base de recarga',categoria:FARM,
  descricao:'Robô de piso com escovas e base de recarga. A demo faz o robô sair, limpar e voltar à base.',
  tags:['farmácia','laboratório','higiene','robô','limpeza'],
  padrao:{acao:false},controles:[{id:'acao',tipo:'toggle',label:'Demonstrar percurso de limpeza'}],
  distanciaCamera:1.65,
  criar(st){
    const raiz=grupo('Robô de limpeza com base');
    const plano=new T.Mesh(new T.BoxGeometry(1.34,.018,1.94),new T.MeshStandardMaterial({color:0x8eaaa2,roughness:.82}));
    plano.position.set(0,-.013,-.06);
    raiz.add(plano);
    const robo=criarPatrulhaHigiene(raiz,[[0,-.48],[0,.43],[.30,.43]],{pausaInicial:.25});
    aoAtualizar(raiz,a=>robo.tick(a,{ativo:!!st.acao}));
    return raiz;
  },
});

