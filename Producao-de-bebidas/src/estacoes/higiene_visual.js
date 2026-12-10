import * as T from '../../vendor/three.module.js';
import { criarRoboLimpeza } from './robo_limpeza.js';
import { pessoa3D } from './pessoas_vinicola.js';
import { faseHigieneVisual, montarBaiaLavagem, montarLavadoraHigiene } from './higiene_animacoes.js';
import { criarUtensilioHigiene, montarCarrinhoHigiene, montarResiduosHigiene } from './higiene_utensilios.js';
import { estadoResiduosSetor } from '../sim/residuos_setores.js';

// Apenas leitura do estado da simulação. As marcas ficam nos planos locais
// cadastrados pelos cenários; nenhuma camada modifica colisão ou interações.
const SETORES=new Set(['loja','cantina','oficina','farmacia','lab','praca','festas']);
const NOMES={loja:'Loja',cantina:'Cantina',oficina:'Oficina',farmacia:'Farmácia',lab:'Laboratório',praca:'Praça',festas:'Salão'};
const MARCADORES=new WeakMap(),CENAS=new WeakMap();
const sat=(v)=>Math.max(0,Math.min(1,v));
const fator=(v)=>{const n=Number(v);return Number.isFinite(n)?sat(n>1?n/100:n):null;};
const noRaycast=()=>{};
const ignorarSelecao=(o)=>o.traverse(x=>{if(x.isMesh){x.raycast=noRaycast;x.userData.ignorarRaio=true;}});
const perfisTextura=['equipamento','piso'];

/** Posições de manchas/apoio em coordenadas LOCAIS; cadastrar no grupo que acompanha o móvel. */
export function marcarHigieneVisual(pai,{setor,superficies=[],apoio}={}){
  if(!pai?.isObject3D||!SETORES.has(setor))return false;
  const registros=MARCADORES.get(pai)??[];
  registros.push({setor,ancora:pai,superficies,apoio});
  MARCADORES.set(pai,registros);
  return true;
}

/** Versão para o tampo já construído: usa a face superior local da própria malha. */
export function marcarTampoHigiene(mesh,setor,{tipo='equipamento',margem=.87}={}){
  const geo=mesh?.geometry;
  if(!geo||!SETORES.has(setor))return false;
  if(!geo.boundingBox)geo.computeBoundingBox();
  const b=geo.boundingBox;
  if(!b||b.isEmpty())return false;
  const largura=(b.max.x-b.min.x)*margem,profundidade=(b.max.z-b.min.z)*margem;
  if(largura<.08||profundidade<.08)return false;
  // Muitos tampos compartilham caixa unitária escalada: registrar um grupo
  // irmão que conserva pai, rotação do tampo e suas medidas efetivas.
  const marcador=new T.Group();marcador.name='Âncora do tampo para marcas de higiene';
  mesh.add(marcador);
  return marcarHigieneVisual(marcador,{setor,superficies:[{x:(b.max.x+b.min.x)/2,y:b.max.y,
    z:(b.max.z+b.min.z)/2,largura,profundidade,tipo}]});
}

function texturaMarcas(tipo){
  const n=96, dados=new Uint8Array(n*n*4),piso=tipo==='piso';
  const marcas=piso?[
    [-.235,-.252,.238,.102,.45,.26],[-.105,-.069,.214,.074,.43,.16],
    [.284,.158,.306,.171,.52,.20],[.037,.233,.185,.074,.40,-.30],
    [-.230,.172,.134,.057,.37,.51],[.397,-.045,.092,.071,.48,.02],
  ]:[
    [-.227,.026,.130,.089,.49,.32],[.218,.113,.121,.073,.45,.45],
    [.346,-.167,.072,.045,.43,-.30],[.123,-.290,.084,.053,.45,.39],
    [-.368,.220,.093,.058,.41,.70],[.278,.233,.050,.051,.45,0],
  ];
  const noise=(x,y)=>{const f=Math.sin(x*12.9898+y*78.233)*43758.5453;return f-Math.floor(f);};
  const prep=marcas.map(([x,y,a,b,alpha,ang])=>[x,y,a,b,alpha,Math.cos(ang),Math.sin(ang)]);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const u=x/n-.5,v=y/n-.5,gran=noise(x,y);
    let valor=0;
    for(const [cx,cy,a,b,alpha,c,s] of prep){
      const xx=u-cx,yy=v-cy;
      const q=Math.hypot((xx*c-yy*s)/a,(xx*s+yy*c)/b);
      const centro=Math.max(0,1-q);
      valor=Math.max(valor,centro**1.7*alpha);
    }
    if(!piso){
      const rr=Math.hypot((u-.011)*1.14,(v+.142)*1.03);
      valor=Math.max(valor,Math.max(0,1-Math.abs(rr-.126)/.010)*.27*(.45+gran*.55));
    }
    const bordo=sat(10*(.49-Math.max(Math.abs(u),Math.abs(v))));
    const a=Math.round(sat(valor*(.46+.64*gran))*bordo*255);
    const base=4*(y*n+x);
    dados[base]=piso?89:115;dados[base+1]=piso?80:94;dados[base+2]=piso?62:64;dados[base+3]=a;
  }
  const tx=new T.DataTexture(dados,n,n,T.RGBAFormat);
  tx.colorSpace=T.SRGBColorSpace;
  tx.minFilter=T.LinearFilter;tx.magFilter=T.LinearFilter;tx.needsUpdate=true;
  return tx;
}
function criarGrupo(p,n){const g=new T.Group();g.name=n;p.add(g);return g;}
const amostra=(x)=>Math.max(0,Number(x)||0);

function construirApoio(tipo, pai, paleta){
  if(tipo==='robo'){
    const {g,doca,atualizar}=criarRoboLimpeza();
    pai.add(g);
    if(doca){
      doca.position.z=-.35;
      pai.add(doca);
    }
    return {visual:g,atualizar,doca};
  }
  return montarCarrinhoHigiene(pai,paleta);
}

export function montarHigieneVisual(raiz, {locais=[],simulacao}={}){
  if(!raiz?.isObject3D)throw new TypeError('A raiz 3D da higiene é obrigatória.');
  const anterior=CENAS.get(raiz);
  if(anterior)return anterior;
  const entradas=[];
  const visitar=(o)=>{
    if(o!==raiz&&CENAS.has(o))return;
    const cad=MARCADORES.get(o);if(cad)entradas.push(...cad);
    o.children.forEach(visitar);
  };
  visitar(raiz);
  entradas.push(...locais);
  const mapas=new Map(),graficos=new Map();
  const maoMundo=new T.Vector3(),soloMundo=new T.Vector3(),vetorCabo=new T.Vector3(),escalaCabo=new T.Vector3(),eixoY=new T.Vector3(0,1,0),qMao=new T.Quaternion();
  const marcaGeometria=new T.PlaneGeometry(1,1);
  const materialPano=new T.MeshStandardMaterial({color:0x98d7c6,roughness:.87});
  const geometriaPano=new T.BoxGeometry(1,1,1);
  const obterTextura=(tipo)=>{
    if(!mapas.has(tipo))mapas.set(tipo,texturaMarcas(tipo));
    return mapas.get(tipo);
  };
  for(const entrada of entradas){
    const {setor,ancora=raiz,superficies=[],apoio}=entrada;
    if(!SETORES.has(setor)||!ancora?.isObject3D)continue;
    let dado=graficos.get(setor);
    if(!dado){
      dado={camadas:[],apoios:[],v:0,primeira:true,modoAtivo:false,
        residuos:simulacao?montarResiduosHigiene(raiz,setor):null,residuosAte:-1};
      graficos.set(setor,dado);
    }
    for(const cfg of superficies){
      const {pai=ancora,x=0,y=0,z=0,largura,profundidade,giro=0,forca=1}=cfg;
      if(!pai?.isObject3D||amostra(largura)<.05||amostra(profundidade)<.05)continue;
      const tipo=perfisTextura.includes(cfg.tipo)?cfg.tipo:'equipamento';
      const layer=criarGrupo(pai,'Visual de higiene da superfície');
      layer.position.set(x,y+.0025,z);layer.rotation.y=giro;
      const material=new T.MeshStandardMaterial({map:obterTextura(tipo),transparent:true,
        opacity:0,depthWrite:false,roughness:.94,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
      const mancha=new T.Mesh(marcaGeometria,material);
      mancha.name=tipo==='piso'?'Marcas sobre o piso':'Marcas sobre a superfície do equipamento';
      mancha.rotation.x=-Math.PI/2;mancha.scale.set(largura,profundidade,1);
      mancha.visible=false;mancha.raycast=noRaycast;mancha.renderOrder=4;
      layer.add(mancha);
      const polimento=new T.Mesh(marcaGeometria,new T.MeshBasicMaterial({color:0xc1e9e3,
        transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
      polimento.name='Rastro de pano durante a limpeza';
      polimento.rotation.x=-Math.PI/2;polimento.position.y=.0014;
      polimento.scale.set(largura*.13,profundidade*.66,1);
      polimento.raycast=noRaycast;polimento.visible=false;polimento.renderOrder=5;
      layer.add(polimento);
      let panoManual=null;
      if(tipo==='equipamento'&&!dado.panoManual){
        panoManual=new T.Mesh(geometriaPano,materialPano);
        panoManual.name='Pano de limpeza apoiado na bancada';
        panoManual.scale.set(Math.min(.135,largura*.25),.017,Math.min(.090,profundidade*.57));
        panoManual.position.set(0,.010,0);panoManual.visible=false;
        panoManual.raycast=noRaycast;panoManual.userData.ignorarRaio=true;
        layer.add(panoManual);dado.panoManual=panoManual;
      }
      dado.camadas.push({mancha,polimento,panoManual,largura,forca,tipo});
    }
    if(apoio){
      const {pai=ancora,x=0,y=0,z=0,giro=0}=apoio;
      if(pai?.isObject3D){
        const lugar=criarGrupo(pai,'Apoio visual de limpeza · '+NOMES[setor]);
        lugar.position.set(x,y,z);lugar.rotation.y=giro;
        lugar.visible=false;
        dado.apoios.push({grupo:lugar,info:apoio,modelo:null,npc:null,pano:null,indice:null,lavagem:null,lavadora:null});
      }
    }
  }
  function atualizar(anim={},estado={}){
    const t=Number.isFinite(anim.t)?anim.t:0,dt=Math.min(.15,amostra(anim.dt??.016));
    const fx=anim.efeitos!==false&&anim.efeitos!=='baixo'&&anim.nivel!=='baixo';
    for(const [setor,data] of graficos){
      const valor=estado instanceof Map?estado.get(setor):estado?.[setor];
      const registro=typeof valor==='number'?{sujeira:valor}:valor??{};
      if(registro.visivel===false){
        data.residuos?.atualizar({visivel:false});
        data.residuosAte=-1;
        data.primeira=true;
        for(const {mancha,polimento,panoManual} of data.camadas){mancha.visible=false;polimento.visible=false;if(panoManual)panoManual.visible=false;}
        for(const item of data.apoios)item.grupo.visible=false;
        continue;
      }
      if(data.residuos){
        const atualizarDados=data.residuosAte<0||t>=data.residuosAte||t<data.residuosAte-.24;
        if(atualizarDados)data.residuosAte=t+.13;
        data.residuos.atualizar({t,dt,camera:anim.camera,baixo:!fx,coletando:registro.logistica?.coleta,
          registro:atualizarDados?(registro.residuos??estadoResiduosSetor(typeof simulacao==='function'?simulacao():simulacao,setor)):undefined});
      }
      let alvo=fator(registro.sujeira??registro.sujeiraPct??registro.contaminacao);
      if(alvo==null&&Number.isFinite(registro.limpeza)){
        const l=fator(registro.limpeza);if(l!=null)alvo=1-l;
      }
      alvo=alvo??0;
      const rotina=registro.limpando??registro.limpezaAtiva??registro.ativo??false;
      const ativo=typeof rotina==='object'?!!(rotina.ativo??rotina.executando??rotina.emAndamento):!!rotina;
      const progresso=fator(registro.progresso??(typeof rotina==='object'?rotina.progresso:undefined));
      if(data.primeira){data.v=alvo;data.primeira=false;}
      else{data.v+=(alvo-data.v)*(1-Math.exp(-4.8*dt));}
      if(Math.abs(data.v-alvo)<.005)data.v=alvo;
      data.modoAtivo=ativo;
      const onda=((t*.60)%1+1)%1;
      const area=progresso??onda;
      const fase=faseHigieneVisual(area,ativo);
      const passada=sat((area-.18)/.62);
      for(const cfg of data.camadas){
        const {mancha,polimento,panoManual,largura,forca,tipo}=cfg;
        const fatorProgresso=ativo&&progresso!=null?1-.73*passada:1;
        const intensidade=data.v*fatorProgresso*(tipo==='piso'?.88:1.16)*forca;
        mancha.visible=intensidade>.025;
        if(mancha.visible)mancha.material.opacity=Math.min(.92,intensidade);
        polimento.visible=fase==='lavagem'&&fx&&tipo==='equipamento'&&(registro.origem!=='automatica'||passada<.49);
        if(polimento.visible){
          polimento.position.x=(passada-.5)*largura*.76;
          polimento.material.opacity=.14+.08*Math.sin(Math.PI*onda);
        }
        if(panoManual){
          panoManual.visible=ativo&&registro.origem!=='automatica';
          if(panoManual.visible){
            panoManual.position.x=(passada-.5)*Math.min(largura*.74,.91);
            panoManual.position.y=fase==='conferencia'?.013:.010;
            panoManual.rotation.y=fase==='lavagem'?.12*Math.sin(t*7):0;
            panoManual.userData.etapaLimpeza=fase;
          }
        }
      }
      for(const item of data.apoios){
        const {info,grupo}=item;
        const admitido=ativo||info.estacionado===true||!!info.lavagem||!!info.lavadora;
        grupo.visible=admitido;
        grupo.userData.etapaLimpeza=fase;
        if(!admitido){
          item.lavagem?.atualizar({t,ativo:false,fase:'espera',efeitos:fx});
          item.lavadora?.atualizar({t,dt,ativo:false,fase:'espera',efeitos:fx});
          continue;
        }
        if(info.lavagem&&!item.lavagem)item.lavagem=montarBaiaLavagem(grupo,info.lavagem);
        if(info.lavadora&&!item.lavadora)item.lavadora=montarLavadoraHigiene(grupo,info.lavadora);
        item.lavadora?.atualizar({t,dt,ativo,fase,efeitos:fx});
        if(!item.modelo){
          item.modelo=construirApoio(info.tipo??'carrinho',grupo,info.cor);
          ignorarSelecao(grupo);
        }
        const robo=info.tipo==='robo';
        item.modelo.visual.visible=ativo||info.estacionado===true;
        const curso=Math.min(.9,amostra(info.curso??.33));
        const ciclo=ativo&&robo?(Math.sin(t*1.52-Math.PI/2)+1)*.5:0;
        item.modelo.visual.position.z=curso*ciclo;
        item.modelo.visual.rotation.y=ativo&&robo?Math.sin(t*1.52)*.22:0;
        item.modelo.atualizar?.({t,dt,ativo,andando:ativo&&robo,velocidade:ativo&&robo ? .63 : 0,efeitos:fx});
        const indice=Number(registro.funcionario);
        const mostrarPessoa=ativo&&info.ator!==false&&registro.origem==='automatica'&&indice>=1&&indice<=4;
        if(mostrarPessoa&&item.indice!==indice){
          if(item.npc){item.npc.raiz.removeFromParent();item.npc.dispose?.();}
          const npc=pessoa3D({nome:'Equipe de limpeza '+indice,semente:201109+indice*713},setor,{uniforme:'limpeza'});
          const ferramentas=Object.fromEntries(['pano','escova','esfregao','vassoura'].map(chave=>[chave,criarUtensilioHigiene(chave,{emMao:true})]));
          ferramentas.pano.position.set(.009,-.026,.009);
          ferramentas.escova.position.set(.005,-.030,.010);
          npc.raiz.name='Funcionário de limpeza · posto '+indice;
          grupo.add(npc.raiz);
          ignorarSelecao(npc.raiz);
          item.npc=npc;item.indice=indice;item.ferramentas=ferramentas;
        }
        for(const chave of ['vassoura','esfregao','escova'])if(item.modelo[chave])item.modelo[chave].visible=true;
        let maoNaBaia=null;
        if(item.npc){
          item.npc.raiz.visible=mostrarPessoa;
          if(mostrarPessoa){
            const baia=!!item.lavagem;
            const p=(baia?info.lavagem.funcionario:info.funcionario)??{x:-.56,z:.14,giro:0};
            item.npc.raiz.position.set(p.x??-.56,p.y??0,p.z??.14);
            item.npc.raiz.rotation.y=p.giro??0;
            // O mesmo funcionário troca o utensílio ao passar de bancada para piso.
            // Na baia dedicada mantém-se a mangueira já instalada.
            const usar=fase==='lavagem'&&!baia?(passada<.49?(setor==='farmacia'||setor==='lab'?'escova':'pano'):(setor==='praca'||setor==='loja'?'vassoura':'esfregao')):null;
            const caboComprido=usar==='vassoura'||usar==='esfregao';
            const gesto=fase==='preparo'?'examinar':fase==='conferencia'?'assentir':caboComprido?'varrer':'limpar';
            item.npc.animar(anim,0,false,{gesto,acaoProgresso:passada});
            for(const chave of ['vassoura','esfregao','escova']){
              if(item.modelo[chave])item.modelo[chave].visible=chave!==usar;
            }
            // O modelo leve do NPC tem a frente em +Z; a malha detalhada mira -Z.
            if(baia&&fase==='lavagem'&&!item.npc.maoDireita)item.npc.raiz.rotation.y=(p.giro??0)+Math.PI;
            const mao=item.npc.ancoraMaoDireita;
            for(const [chave,obj] of Object.entries(item.ferramentas)){
              obj.visible=!!mao&&chave===usar;
              if(!obj.visible)continue;
              if(obj.parent!==mao)mao.add(obj);
              if(caboComprido){
                // Mantém punho no pivô, cabeça próxima ao piso e cabo coerente
                // com os dois rigs (mão de detalhe e mão de modelo distante).
                mao.getWorldPosition(maoMundo);
                item.npc.raiz.getWorldPosition(soloMundo);
                mao.getWorldQuaternion(qMao).invert();
                const inclinar=Math.sin(t*4.7)*.26;
                vetorCabo.set(inclinar,1,.22).normalize();
                obj.quaternion.setFromUnitVectors(eixoY,vetorCabo.applyQuaternion(qMao));
                const altura=Math.max(.30,maoMundo.y-soloMundo.y-.015);
                escalaCabo.copy(eixoY).applyQuaternion(obj.quaternion).applyMatrix4(mao.matrixWorld).sub(maoMundo);
                obj.scale.y=altura/(.983*Math.max(.25,escalaCabo.y));
              }
            }
            if(baia&&fase==='lavagem')maoNaBaia=mao;
          }
        }
        item.lavagem?.atualizar({t,ativo:!!maoNaBaia,mao:maoNaBaia,fase,efeitos:fx});
      }
    }
  }
  const retorno={atualizar,setores:[...graficos.keys()],graficos};
  CENAS.set(raiz,retorno);
  atualizar();
  return retorno;
}
