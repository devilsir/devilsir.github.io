import * as THREE from '../../vendor/three.module.js';
import { materialFisico } from '../render/temas.js';
import { BEBIDAS } from '../sim/catalogo_jogo.js';
import { BARRIS_VINHO, FECHAMENTOS_VINHO, GARRAFAS_VINHO, ROTULOS_VINHO, perfilEmbalagem } from '../sim/vinho_perfis.js';
import {garrafaOca,liquidoGarrafa,rotuloGarrafa,alturaBoca,raioBoca,formasCopo} from './embalagens_geometria.js';
export {alturaBoca,formasCopo};

const curva = (pontos, segmentos=36) => new THREE.LatheGeometry(pontos.map(([r,y]) => new THREE.Vector2(r,y)),segmentos);

export const geometriaGarrafaVinho = garrafaOca;

function geometriaFechoBase(id,segmentos=22) {
  const { tipo } = FECHAMENTOS_VINHO[id] ?? FECHAMENTOS_VINHO.natural;
  if(tipo === 'coroa') {
    const g=curva([[0,-.011],[.034,-.012],[.036,-.006],[.036,.004],[.034,.008],[.030,.010],[0,.010]],Math.max(48,segmentos));
    const p=g.getAttribute('position');
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      if(y<.005){
        const d=1+.04*(1-Math.cos(Math.atan2(x,z)*21));
        p.setXYZ(i,x*d,y,z*d);
      }
    }
    g.computeVertexNormals();return g;
  }
  if(tipo === 'rosca_pet')return curva([[0,-.025],[.035,-.025],[.035,-.020],[.033,-.019],[.034,-.017],[.035,-.016],[.035,.007],[.033,.013],[0,.013]],Math.max(30,segmentos));
  if(tipo==='rosca'){
    const g=curva([[0,-.033],[.034,-.033],[.034,-.028],[.035,-.025],[.035,.010],[.034,.016],[.033,.019],[0,.019]],Math.max(32,segmentos));
    const p=g.getAttribute('position');
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      if(y>=-.025&&y<=.010){
        const q=1+.017*Math.cos(Math.atan2(x,z)*23);
        p.setXYZ(i,x*q,y,z*q);
      }
    }
    g.computeVertexNormals();return g;
  }
  if (tipo === 'vidro') return curva([[0,-.032],[.022,-.032],[.022,-.007],[.031,-.007],[.034,.005],[.030,.018],[0,.018]],segmentos);
  if (tipo === 'cogumelo') return curva([[0,-.026],[.023,-.026],[.025,-.006],[.035,.000],[.038,.019],[.031,.032],[0,.034]],segmentos);
  if (tipo === 'bartop') return curva([[0,-.025],[.022,-.025],[.026,-.005],[.035,-.005],[.035,.018],[.030,.022],[0,.022]],segmentos);
  if (tipo === 'disco') return curva([[0,-.025],[.022,-.025],[.023,-.019],[.021,-.017],[.024,.008],[.023,.011],[.025,.013],[.025,.024],[0,.024]],segmentos);
  return new THREE.CylinderGeometry(.0245,.0215,.048,segmentos);
}

export function geometriaFechoVinho(id,segmentos=22,garrafa='bordalesa') {
  const g=geometriaFechoBase(id,segmentos);
  const s=raioBoca(garrafa)/.028;
  const tipo=FECHAMENTOS_VINHO[id]?.tipo;
  const embutido=['cortica','polimero','disco'].includes(tipo);
  return g.scale(s,1,s).translate(0,embutido?-.022:0,0);
}

const rotuloCampo = (txt, limite=42) => String(txt??'').trim().replace(/\s+/g,' ').slice(0,limite);
export function dadosRotuloBebida(bebida,lote={},marca='') {
  const titulo=rotuloCampo(BEBIDAS[bebida]?.nome || 'Bebida artesanal');
  const tipoVinho={tinto:'Vinho tinto',branco:'Vinho branco',rose:'Vinho rosé'};
  const variante=rotuloCampo(lote.nomeSafra || lote.variante ||
    (lote.origem==='atacado'?'Linha comercial':bebida==='vinho'&&tipoVinho[lote.estilo]||'Produção artesanal'),46);
  const safra=Number(lote.safra)>0 ? 'SAFRA • DIA '+Number(lote.safra) : '';
  const id=rotuloCampo(lote.loteId || lote.codigoLote,17);
  const ml=Number(lote.volumeMl ?? lote.capacidadeMl ?? Number(BEBIDAS[bebida]?.unidade)*1000);
  const volume=Number.isFinite(ml)&&ml>0 ? new Intl.NumberFormat('pt-BR',{maximumFractionDigits:2}).format(ml)+' mL' : '';
  return {titulo,variante,safra,lote:id?'LOTE '+id:'',volume,marca:rotuloCampo(marca,34)};
}
export function texturaRotuloVinho(id,titulo,detalhe,informacoes) {
  const info=informacoes??{titulo,variante:detalhe};
  const estilos = ROTULOS_VINHO[id] ?? ROTULOS_VINHO.casa;
  const cor = n => `#${n.toString(16).padStart(6,'0')}`;
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 336;
  const ctx = canvas.getContext('2d');
  ctx.scale(1.5,1.5);
  ctx.fillStyle = cor(estilos.papel);
  ctx.fillRect(0,0,256,224);
  ctx.strokeStyle = cor(estilos.faixa);
  if(id==='faixa'||id==='moderno'){
    ctx.fillStyle = cor(estilos.faixa);
    ctx.fillRect(id==='faixa'?22:0,0,id==='faixa'?33:256,id==='faixa'?224:19);
    ctx.fillRect(0,210,256,14);
  }
  if(id==='gravura'||id==='reserva'){
    ctx.globalAlpha=.19;
    for(let i=-224;i<256;i+=8){
      ctx.beginPath();ctx.moveTo(i,224);ctx.lineTo(i+224,0);ctx.stroke();
    }
    ctx.globalAlpha=1;
  }
  ctx.lineWidth = 6;
  ctx.strokeRect(10,10,236,204);
  ctx.lineWidth = 2;
  ctx.strokeRect(20,20,216,184);
  ctx.beginPath();
  if(id==='noturno'){
    ctx.arc(128,44,18,.19,Math.PI*1.75);ctx.arc(138,38,13,Math.PI*1.46,Math.PI*.65,true);
    ctx.closePath();ctx.fillStyle=cor(estilos.faixa);ctx.fill();
  }else if(id==='vinhedo'){
    for(let i=-2;i<=2;i++){ctx.moveTo(128+i*7,31);ctx.quadraticCurveTo(128+i*12,38,128+i*19,58);}
    ctx.stroke();
  }else if(id==='serra'){
    ctx.moveTo(87,56);ctx.lineTo(113,32);ctx.lineTo(126,49);ctx.lineTo(142,28);ctx.lineTo(170,56);ctx.closePath();ctx.stroke();
  }else if(id==='cobre'){
    ctx.arc(128,44,18,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.arc(128,44,13,0,Math.PI*2);ctx.stroke();
    ctx.fillStyle=cor(estilos.faixa);ctx.textAlign='center';ctx.font='bold 13px Georgia';ctx.fillText('V',128,49);
  }else{
    ctx.moveTo(128,28);ctx.lineTo(149,43);ctx.lineTo(128,58);ctx.lineTo(107,43);ctx.closePath();ctx.stroke();
    ctx.beginPath();ctx.moveTo(116,48);ctx.lineTo(124,39);ctx.lineTo(128,45);ctx.lineTo(135,36);ctx.lineTo(140,48);ctx.stroke();
  }
  ctx.fillStyle=cor(estilos.tinta);ctx.textAlign='center';
  ctx.font='bold 28px Georgia';
  ctx.fillText(rotuloCampo(info.titulo || 'Bebida artesanal').toUpperCase(),128,94,202);
  ctx.font='600 17px sans-serif';
  ctx.fillText(rotuloCampo(info.variante,46),128,119,201);
  ctx.fillStyle=cor(estilos.faixa);ctx.fillRect(68,131,120,2);
  ctx.fillStyle=cor(estilos.tinta);ctx.font='700 15px sans-serif';
  const linhas=[info.safra,info.lote,info.volume].filter(Boolean);
  if(linhas.length===3)linhas.splice(1,2,linhas[1]+' · '+linhas[2]);
  if(linhas.length)linhas.forEach((linha,i)=>ctx.fillText(linha,128,153+i*17,198));
  ctx.font='700 13px Georgia';
  ctx.fillText(rotuloCampo(info.marca || 'DA TERRA AO COPO').toUpperCase(),128,194,198);
  const textura = new THREE.CanvasTexture(canvas);
  textura.colorSpace = THREE.SRGBColorSpace;
  return textura;
}

export const geometriaRotuloVinho = rotuloGarrafa;

function colocar(g, geo, mat, x=0, y=0, z=0) {
  const mesh = new THREE.Mesh(geo,mat);
  mesh.position.set(x,y,z);
  g.add(mesh);
  return mesh;
}

export function vidroEmbalagem(cor,opacity=.34,roughness=.16){
  return materialFisico({
    color:cor,transparent:true,opacity,roughness,metalness:0,clearcoat:.85,clearcoatRoughness:.12,
    depthWrite:false,side:THREE.FrontSide
  });
}
const vidro=vidroEmbalagem;
export const COR_VINHO_ROSE=0xd86f81;
export function estiloVisualVinho(lote){
  const normalizar=valor=>String(valor??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
  const estilo=normalizar(lote?.estilo);
  if(['tinto','branco','rose'].includes(estilo))return estilo;
  return normalizar(lote?.variante).match(/\b(tinto|branco|rose)\b/)?.[1]??'tinto';
}
export function vinhoRosado(bebida,lote){return bebida==='vinho'&&estiloVisualVinho(lote)==='rose';}
export function materialLiquidoApresentacao(cor,{rose=false,frasco=false,roughness=.24,metalness=.07}={}){
  // Alpha is cheap enough for shelf instances, with no separate transmission pass.
  return new THREE.MeshStandardMaterial(rose
    ? {color:cor,roughness:.17,metalness:0,transparent:true,opacity:frasco?.40:.38,depthWrite:false,side:THREE.FrontSide}
    : {color:cor,roughness,metalness});
}
export function materialGarrafa(id,{rose=false}={}){
  const g=GARRAFAS_VINHO[id]??GARRAFAS_VINHO.bordalesa;
  if(rose){
    // Mantém a escolha de cor e formato do vidro sem esconder o vinho.
    const cor=new THREE.Color(g.cor).lerp(new THREE.Color(0xe7ebdf),.38);
    return vidro(cor,.22,.17);
  }
  const claro=['pet','claro'].includes(g.material)||['transparente','refrigerante_vidro','vodca_alta','cachaca_reta'].includes(id);
  return vidro(g.cor,id==='borgonha_rosada'?.18:claro?.28:g.material==='fosco'?.51:.47,g.material==='fosco'?.42:g.material==='pet'?.22:.13);
}

export function mostruarioVinho(valores, cor,titulo='Vinícola',bebida,lote = valores ?? {}) {
  // Caller specifies the active beverage; existing wine-only previews also accept the old flat profile.
  const inferir={cerveja_longneck:'cerveja',cerveja_stubby:'cerveja',refrigerante_pet:'refrigerante',refrigerante_vidro:'refrigerante',cachaca_reta:'cachaca',hidromel_esguia:'hidromel',whisky_quadrada:'uisque',vodca_alta:'vodca',gim_botanica:'gim'};
  bebida=bebida ?? lote.bebida ?? inferir[valores?.garrafa] ?? 'vinho';
  const perfil=perfilEmbalagem(bebida,valores);
  const g = new THREE.Group();
  const base = new THREE.MeshStandardMaterial({color:0x584638,roughness:.78});
  colocar(g,new THREE.BoxGeometry(1.20,.045,.54),base,0,-.0225,0);
  const garrafa = GARRAFAS_VINHO[perfil.garrafa];
  const fecho = FECHAMENTOS_VINHO[perfil.fecho];
  const metal=['rosca','coroa'].includes(fecho.tipo);
  const materialFecho = fecho.tipo === 'vidro' ? vidro(fecho.cor,.72) : new THREE.MeshStandardMaterial({
    color:fecho.cor,roughness:metal?.35:fecho.tipo==='rosca_pet'?.44:.78,metalness:metal?.62:.05,
  });
  const rose=vinhoRosado(bebida,lote);
  // Tipo do vinho, não a cor do vidro ou o formato da taça, define a amostra.
  const tinta=rose?COR_VINHO_ROSE:cor;
  const bebidaMat=materialLiquidoApresentacao(tinta,{rose});
  if(rose)bebidaMat.opacity=.36;
  const frasco = new THREE.Group();
  frasco.position.set(.323,0,-.046);
  frasco.rotation.y = Math.PI;
  g.add(frasco);
  const garrafaMat=materialGarrafa(perfil.garrafa,{rose});
  const casco=colocar(frasco,geometriaGarrafaVinho(perfil.garrafa),garrafaMat);
  const bebidaFrasco=materialLiquidoApresentacao(tinta,{rose,frasco:true});
  if(rose){
    garrafaMat.opacity=.12;
    bebidaFrasco.opacity=.32;
  }
  colocar(frasco,liquidoGarrafa(perfil.garrafa),bebidaFrasco).name='Vinho na garrafa';
  if(rose)casco.renderOrder=1;
  const tampa=colocar(frasco,geometriaFechoVinho(perfil.fecho,28,perfil.garrafa),materialFecho,0,alturaBoca(perfil.garrafa),0);
  if(perfil.rotulo!=='sem_rotulo'){
    const dados=dadosRotuloBebida(bebida,lote,titulo);
    const etiqueta = new THREE.MeshStandardMaterial({map:texturaRotuloVinho(perfil.rotulo,null,null,dados),roughness:.74,side:THREE.FrontSide});
    colocar(frasco,geometriaRotuloVinho(perfil.garrafa),etiqueta);
  }

  const vidroTaca = vidro(0xe0f0ee,rose?.20:.31);
  const taca = new THREE.Group();
  taca.position.set(-.015,0,-.15);
  g.add(taca);
  const forma=formasCopo(perfil.taca);
  const tacaVazia=colocar(taca,forma.vidro,vidroTaca);
  colocar(taca,forma.liquido,bebidaMat).name='Vinho na taça';
  if(rose)tacaVazia.renderOrder=1;
  const vidroBorda=vidro(0xf0faf1,.65,.14);
  const aro=colocar(taca,new THREE.TorusGeometry(forma.borda.r,.00145,7,48),vidroBorda,0,forma.borda.y,0);
  aro.rotation.x=Math.PI/2;
  g.userData.tampaGarrafa=tampa;
  g.userData.girarTaca = fase => {
    const x=fase==null?0:Math.sin(fase), z=fase==null?0:Math.cos(fase);
    taca.position.set(-.015+x*.018,0,-.15+z*.018);
    taca.rotation.set(z*.035,fase ?? 0,-x*.035,'YXZ');
  };

  const barril = BARRIS_VINHO[perfil.barril];
  const inox = perfil.barril === 'inox';
  const madeira = new THREE.MeshStandardMaterial({ color:barril.cor, metalness:inox ? .74 : .0, roughness:inox ? .23 : .83 });
  const aroMat = new THREE.MeshStandardMaterial({ color:0x465358, metalness:.69,roughness:.42 });
  const tonel = new THREE.Group();
  tonel.position.set(-.355,inox?.143:.165,.045);
  tonel.rotation.set(0,-.43,0);
  g.add(tonel);
  const corpo = colocar(tonel,curva([[0,-.154],[.13,-.154],[.142,-.134],[inox ? .142 : .164,0],[.142,.134],[.13,.154],[0,.154]]),madeira);
  corpo.rotation.x = Math.PI/2;
  for (const z of [-.128,-.061,.061,.128]) {
    const tamanho = inox ? .143 : .142 + (.13 - Math.abs(z))*.17;
    colocar(tonel,new THREE.TorusGeometry(tamanho,.006,6,28),aroMat,0,0,z);
  }
  const apoio = new THREE.MeshStandardMaterial({color:0x45382f,roughness:.87});
  for(const z of [-.095,.095])for(const x of [-.103,.103]){
    colocar(tonel,new THREE.BoxGeometry(.062,.051,.047),apoio,x,-tonel.position.y+.0255,z);
  }
  const face = colocar(tonel,new THREE.CylinderGeometry(.041,.041,.008,24),aroMat,0,.028,.155);
  face.rotation.x=Math.PI/2;
  const valvula=colocar(tonel,new THREE.CylinderGeometry(.013,.013,.035,16),aroMat,0,.028,.172);
  valvula.rotation.x=Math.PI/2;
  const batoque = colocar(tonel,new THREE.CylinderGeometry(.019,.017,.022,14),materialFecho,0,inox?.146:.171,0);
  batoque.rotation.z = .08;
  return g;
}
