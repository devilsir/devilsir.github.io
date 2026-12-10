
import * as T from '../../vendor/three.module.js';
import { DOCUMENTOS } from '../sim/biblioteca_catalogo.js';

const PREFERIDOS={
  conceitos:['mapa-das-receitas','fermentacao-alcoolica-producao','lactica-malolatica','brix-ph-acidez'],
  tecnicas:['vinho','cerveja','cachaca','hidromel','kombucha','laticinios','paes-vegetais','cafe-extracao'],
  laboratorio:['vidrarias-e-utensilios','refratometro-brix','phmetro-e-tampoes','microscopia-e-contagem'],
  documentos:['boas-praticas','documentos-oficiais','documentos-oiv-metodos','guia-manual-equipamentos-jogo','calibracao-verificacao-ajuste'],
};
const CAPAS={
  conceitos:[0x466a5f,0x778465,0x716275,0x627f8e,0x86594a],
  tecnicas:[0x8e6055,0x895451,0x52746b,0x876d4c,0x63798b,0x716783],
  laboratorio:[0x506e76,0x607d83,0x557e6d,0x777182,0x8d7859],
  documentos:[0x8a7155,0x756759,0x576e68,0x785565,0x777a64,0x686980],
};
export function volumesDaPrateleira(id){
  const docs=DOCUMENTOS.filter(d=>d.categoria===id);
  const p=PREFERIDOS[id]??[],ordem=new Map(p.map((v,i)=>[v,i]));
  return docs.sort((a,b)=>(ordem.get(a.id)??999)-(ordem.get(b.id)??999));
}
export function corVolumeBiblioteca(cat,numero){
  const cores=CAPAS[cat]??CAPAS.conceitos;
  return cores[(numero*7+Math.floor(numero/4))%cores.length];
}

const CX=128,CY=192,COLS=8;
function montarAtlas(entradas){
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');canvas.width=COLS*CX;canvas.height=Math.ceil(entradas.length/COLS)*CY;
  const ctx=canvas.getContext('2d');if(!ctx)return null;
  for(const [i,{doc,cor,modelo,numero}] of entradas.entries()){
    const x=i%COLS*CX,y=Math.floor(i/COLS)*CY;colorir(x,y,doc,cor,modelo,numero);
  }
  function colorir(x,y,doc,cor,modelo,numero){
    const hex=n=>'#'+n.toString(16).padStart(6,'0'), paleta=new T.Color(cor);
    const detalhe=hex(paleta.clone().lerp(new T.Color(0xe3bc82),.47).getHex());
    ctx.save();ctx.translate(x,y);ctx.fillStyle=hex(cor);ctx.fillRect(0,0,CX,CY);
    ctx.fillStyle='rgba(255,235,201,.14)';ctx.fillRect(3,3,4,CY-6);
    ctx.fillStyle='rgba(31,24,21,.20)';ctx.fillRect(CX-9,4,6,CY-8);
    ctx.strokeStyle=detalhe;ctx.lineWidth=2;
    ctx.strokeRect(10,10,CX-20,CY-20);
    for(const py of [24,160]){
      ctx.fillStyle=detalhe;ctx.fillRect(12,py,CX-24,2+modelo%3);
      if(modelo%4===0)ctx.fillRect(12,py+6,CX-24,1.1);
    }
    ctx.fillStyle=detalhe;ctx.font='700 11px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText(String(numero).padStart(2,'0'),64,176);
    if(modelo%3===0){
      ctx.fillRect(58,16,12,3);ctx.fillRect(57,21,14,1);
    }
    const titulo=String(doc.titulo??'').split(':')[0].trim();
    const tema=titulo.length>55?titulo.slice(0,51).trimEnd()+'…':titulo;
    function blocoRotacionado(texto){
      ctx.save();ctx.translate(64,95);ctx.rotate(-Math.PI/2);
      ctx.fillStyle='#f4e9cc';
      const pedaços=texto.split(/\s+/),linhas=[];let atual='',fonte=18;
      ctx.font='700 '+fonte+'px Georgia';
      for(const parte of pedaços){
        const nova=atual?atual+' '+parte:parte;
        if(atual&&ctx.measureText(nova).width>116){linhas.push(atual);atual=parte;}
        else atual=nova;
      }
      if(atual)linhas.push(atual);
      if(linhas.length>4){linhas.length=4;linhas[3]+='…';}
      const maior=Math.max(...linhas.map(l=>ctx.measureText(l).width),1);
      if(maior>116){fonte*=116/maior;ctx.font='700 '+fonte.toFixed(2)+'px Georgia';}
      for(const [i,l] of linhas.entries())ctx.fillText(l,0,-(linhas.length-1)*fonte*.60+i*fonte*1.20);
      ctx.restore();
    }
    blocoRotacionado(tema);
    ctx.restore();
  }
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex;
}

export function criarVolumesInterativos(interior,botoes,recursos){
  const entradas=[],porId=new Map(),movendo=new Set();
  const caixa=new T.BoxGeometry(1,1,1),face=new T.PlaneGeometry(1,1);
  const capaMat=new T.MeshStandardMaterial({roughness:.67});
  const folhaMat=new T.MeshStandardMaterial({color:0xe9d3a6,roughness:.87});
  const alvoMat=new T.MeshBasicMaterial({visible:false});
  [caixa,face,capaMat,folhaMat,alvoMat].forEach(o=>recursos.add(o));
  const alvoLuz=new T.LineBasicMaterial({transparent:true,opacity:0,color:0xebdbac,depthWrite:false});
  const linhaGeo=new T.EdgesGeometry(caixa);const contorno=new T.LineSegments(linhaGeo,alvoLuz);
  contorno.name='Realce discreto de livro';contorno.visible=false;contorno.frustumCulled=false;contorno.renderOrder=4;
  interior.add(contorno);recursos.add(alvoLuz).add(linhaGeo);
  function incluir(doc,{cat,numero,x,y,z,ry,w,h,d,rz=0,posicao}){
    const i=entradas.length,cor=corVolumeBiblioteca(cat,numero);
    const pick=new T.Mesh(face,alvoMat);
    pick.name='Livro interativo · '+doc.titulo;
    Object.assign(pick.userData,{acao:'abrirLivroBiblioteca',livro:doc.id,prateleira:cat});
    interior.add(pick);
    const info={doc,numero,i,x,y,z,ry,w,h,d,rz,cor,modelo:numero%7,alvo:pick,v:0,impulso:0};
    entradas.push(info);porId.set(doc.id,info);
    botoes.push({obj:pick,acao:'abrirLivroBiblioteca',prateleira:cat,livro:doc.id,rotulo:doc.titulo,posicao});
    return info;
  }
  const m=new T.Matrix4(),pos=new T.Vector3(),vec=new T.Vector3(),q=new T.Quaternion(),e=new T.Euler(),
    cor=new T.Color(),dir=new T.Vector3(),origem=new T.Vector3();
  let capas,paginas,atr,alt,emFoco=null,realceAtual=null;
  function atualizar(ei){
    if(!capas)return;
    const {i,x,y,z,v,ry,rz,w,h,d}=ei;
    const avanco=v*.116, so=Math.sin(ry),co=Math.cos(ry);
    origem.set(x+so*avanco,y+.014*v,z+co*avanco);
    q.setFromEuler(e.set(-.032*v,ry,rz+.012*v,'YXZ'));
    dir.set(0,0,1).applyQuaternion(q);
    pos.copy(origem).addScaledVector(dir,d*.453);
    m.compose(pos,q,vec.set(w,h,d*.104));capas.setMatrixAt(i*3,m);
    for(const lado of [-1,1]){
      pos.copy(vec.set(lado*w*.448,0,0).applyQuaternion(q)).add(origem);
      m.compose(pos,q,vec.set(w*.105,h,d));capas.setMatrixAt(i*3+(lado<0?1:2),m);
    }
    pos.copy(origem).addScaledVector(dir,-d*.039);
    m.compose(pos,q,vec.set(w*.795,h*.925,d*.92));paginas.setMatrixAt(i,m);
    pos.copy(origem).addScaledVector(dir,d*.514);
    ei.alvo.position.copy(pos);ei.alvo.quaternion.copy(q);ei.alvo.scale.set(w*.964,h*.983,1);
    if(atr){
      for(let j=0;j<4;j++){
        vec.set((j===0||j===3?-.5:.5)*w,(j<2?-.5:.5)*h,d*.511);
        vec.applyQuaternion(q).add(origem);
        atr.setXYZ(i*4+j,vec.x,vec.y,vec.z);
      }
      atr.addUpdateRange?.(i*12,12);atr.needsUpdate=true;
    }
    capas.instanceMatrix.addUpdateRange?.(i*48,48);capas.instanceMatrix.needsUpdate=true;
    paginas.instanceMatrix.addUpdateRange?.(i*16,16);paginas.instanceMatrix.needsUpdate=true;
  }
  function finalizar(){
    if(!entradas.length)return;
    capas=new T.InstancedMesh(caixa,capaMat,entradas.length*3);capas.name='Capas individuais da biblioteca';
    paginas=new T.InstancedMesh(caixa,folhaMat,entradas.length);paginas.name='Miolo de papel da biblioteca';
    for(const o of [capas,paginas]){o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);interior.add(o);}
    const atlas=montarAtlas(entradas);
    if(atlas){
      const pos=new Float32Array(entradas.length*12),normal=new Float32Array(entradas.length*12),uv=[],idx=[];
      for(const {i,ry} of entradas){
        const u=i%COLS*CX,v=Math.floor(i/COLS)*CY,w=atlas.image.width,h=atlas.image.height;
        const u0=(u+1)/w,u1=(u+CX-1)/w,v1=1-(v+1)/h,v0=1-(v+CY-1)/h;
        uv.push(u0,v0,u1,v0,u1,v1,u0,v1);
        const k=i*4;idx.push(k,k+1,k+2,k,k+2,k+3);
        for(let j=0;j<4;j++){normal[i*12+j*3]=Math.sin(ry);normal[i*12+j*3+2]=Math.cos(ry);}
      }
      const geo=new T.BufferGeometry();geo.setIndex(idx);
      atr=new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage);geo.setAttribute('position',atr);
      geo.setAttribute('normal',new T.BufferAttribute(normal,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      const mat=new T.MeshStandardMaterial({map:atlas,roughness:.74});
      const lombadas=new T.Mesh(geo,mat);lombadas.name='Lombadas legíveis dos livros';lombadas.frustumCulled=false;
      interior.add(lombadas);[geo,mat,atlas].forEach(o=>recursos.add(o));
    }
    for(const ei of entradas){
      for(let j=0;j<3;j++)capas.setColorAt(ei.i*3+j,cor.setHex(ei.cor));
      atualizar(ei);
    }
    atr?.clearUpdateRanges?.();capas.instanceMatrix.clearUpdateRanges?.();paginas.instanceMatrix.clearUpdateRanges?.();
    capas.instanceColor.needsUpdate=true;
  }
  function destacar(id){
    const atual=porId.get(id)??null;
    if(atual===emFoco)return !!atual;
    if(emFoco)movendo.add(emFoco);
    emFoco=atual;if(atual){movendo.add(atual);realceAtual=atual;}
    return !!atual;
  }
  function ativar(id){
    const item=porId.get(id);if(!item)return false;
    item.impulso=1;item.v=Math.max(item.v,.78);movendo.add(item);realceAtual=item;atualizar(item);
    return true;
  }
  function tick(dt){
    for(const item of movendo){
      const alvo=item===emFoco?1:item.impulso*.81;
      item.v=T.MathUtils.lerp(item.v,alvo,1-Math.exp(-10*dt));
      item.impulso=Math.max(0,item.impulso-dt*2.9);
      if(Math.abs(item.v-alvo)<.006)item.v=alvo;
      atualizar(item);
      if(item===emFoco&&item.v===1&&item.impulso===0||item!==emFoco&&item.v===0&&item.impulso===0)
        movendo.delete(item);
    }
    if(realceAtual&&realceAtual.v>.014){
      const a=realceAtual.alvo;
      contorno.visible=true;contorno.position.copy(a.position);
      contorno.quaternion.copy(a.quaternion);
      contorno.scale.set(realceAtual.w+0.006,realceAtual.h+.008,.016);
      contorno.position.addScaledVector(dir.set(0,0,1).applyQuaternion(a.quaternion),.008);
      alvoLuz.opacity=.58*T.MathUtils.smoothstep(realceAtual.v,.014,.85);
    }else contorno.visible=false;
  }
  return {incluir,finalizar,destacar,ativar,tick};
}

