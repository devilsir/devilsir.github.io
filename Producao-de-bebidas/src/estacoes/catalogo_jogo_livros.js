import * as T from '../../vendor/three.module.js';
import { aoAtualizar, grupo } from '../render/kit.js';
import { corVolumeBiblioteca, volumesDaPrateleira } from './biblioteca_livros_3d.js';

const SECOES={
  conceitos:'Conceitos',tecnicas:'Técnicas',laboratorio:'Laboratório',documentos:'Documentos e manuais',
};
const slug=n=>n.normalize('NFD').replace(/\p{Mark}/gu,'').toLowerCase()
  .replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const apagarMarcacao=t=>String(t??'').replace(/<[^>]+>/g,' ').replace(/[*_`]/g,'').replace(/\s+/g,' ').trim();

function linhas(ctx,texto,x,y,w,passo,max){
  const atual=[],linhas=[];
  for(const termo of apagarMarcacao(texto).split(' ')){
    if(atual.length&&ctx.measureText([...atual,termo].join(' ')).width>w){
      linhas.push(atual.join(' '));atual.length=0;
    }
    if(termo)atual.push(termo);
  }
  if(atual.length)linhas.push(atual.join(' '));
  if(linhas.length>max)linhas[max-1]=linhas[max-1].replace(/\s+\S+$/,'')+'…';
  linhas.slice(0,max).forEach((l,i)=>ctx.fillText(l,x,y+i*passo,w));
  return y+Math.min(linhas.length,max)*passo;
}
function arredondado(w,h,r){
  const s=new T.Shape(),x=w/2,y=h/2;
  s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);
  s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);s.lineTo(-x+r,y);
  s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);return s;
}
function pintura(){
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=768;
  const ctx=canvas.getContext('2d');
  if(!ctx)return null;
  const textura=new T.CanvasTexture(canvas);textura.colorSpace=T.SRGBColorSpace;textura.anisotropy=4;
  return {ctx,textura};
}
function capa(arte,doc,numero,cor){
  if(!arte)return;
  const {ctx,textura}=arte, base='#'+cor.toString(16).padStart(6,'0');
  ctx.fillStyle=base;ctx.fillRect(0,0,512,768);
  const luz=ctx.createLinearGradient(0,0,512,0);
  luz.addColorStop(0,'#0005');luz.addColorStop(.10,'#fff3');luz.addColorStop(.28,'#fff0');luz.addColorStop(1,'#0002');
  ctx.fillStyle=luz;ctx.fillRect(0,0,512,768);
  ctx.strokeStyle='#e9cd99';ctx.lineWidth=3;ctx.strokeRect(22,24,468,720);ctx.lineWidth=1;ctx.strokeRect(32,34,448,700);
  ctx.textAlign='center';ctx.fillStyle='#f5e8c9';ctx.font='700 25px system-ui';ctx.fillText(SECOES[doc.categoria].toUpperCase(),256,112,430);
  ctx.font='700 50px Georgia';linhas(ctx,doc.titulo,256,246,401,60,5);
  ctx.beginPath();ctx.arc(256,625,33,0,Math.PI*2);ctx.stroke();
  ctx.font='700 22px Georgia';ctx.fillText(String(numero).padStart(2,'0'),256,633);
  ctx.font='600 22px system-ui';ctx.fillText('BIBLIOTECA • DA TERRA AO COPO',256,700,442);
  textura.needsUpdate=true;
}
function pagina(arte,titulo,texto,n,direita,categoria){
  if(!arte)return;
  const {ctx,textura}=arte;
  ctx.fillStyle=n%2?'#fbf0d4':'#f7e8c9';ctx.fillRect(0,0,512,768);
  const sombra=ctx.createLinearGradient(0,0,512,0);
  sombra.addColorStop(direita?0:1,'#644a263a');
  sombra.addColorStop(direita?.17:.83,'#644a2600');
  ctx.fillStyle=sombra;ctx.fillRect(0,0,512,768);
  ctx.fillStyle='#6f5a3f';ctx.font='600 20px system-ui';ctx.textAlign='left';ctx.fillText(categoria.toUpperCase(),53,58,400);
  ctx.strokeStyle='#987d55';ctx.beginPath();ctx.moveTo(53,73);ctx.lineTo(459,73);ctx.stroke();
  ctx.fillStyle='#483727';ctx.font='700 38px Georgia';
  const fim=linhas(ctx,titulo,53,138,405,43,4);
  ctx.font='29px Georgia';linhas(ctx,texto,53,fim+30,405,36,Math.max(5,Math.floor((690-fim-30)/36)));
  ctx.font='23px Georgia';ctx.textAlign='center';ctx.fillText(String(n).padStart(2,'0'),256,724);
  textura.needsUpdate=true;
}
function modeloLivro(doc,numero,st){
  const w=.181,h=.252,d=.037,raiz=grupo('Volume da biblioteca · '+doc.titulo), livro=grupo('Encadernação'),
    recursos=new Set(), tons=corVolumeBiblioteca(doc.categoria,numero);
  raiz.add(livro);
  function mat(props){const m=new T.MeshStandardMaterial(props);recursos.add(m);return m;}
  const couro=mat({color:tons,roughness:.78}), lombada=mat({color:new T.Color(tons).multiplyScalar(.74),roughness:.87}),
    filete=mat({color:0xd4b781,roughness:.73}), papel=mat({color:0xe8d5ae,roughness:.94}),
    corte=mat({color:0xcbb890,roughness:.95});
  const caixa=new T.BoxGeometry(1,1,1), plano=new T.PlaneGeometry(1,1);
  const placa=new T.ExtrudeGeometry(arredondado(w,h,.006),{depth:.002,bevelSize:.002,bevelThickness:.002,bevelSegments:2,curveSegments:4});
  recursos.add(caixa).add(plano).add(placa);
  function mesh(g,geo,m,x,y,z,sx=1,sy=1,sz=1){
    const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);g.add(o);return o;
  }
  const bloco=(g,m,x,y,z,sx,sy,sz)=>mesh(g,caixa,m,x,y,z,sx,sy,sz);
  const enc=mesh(livro,placa,couro,0,0,-d/2);enc.name='Contracapa opaca';
  bloco(livro,lombada,-w/2+.006,0,0,.016,h-.001,d+.007);
  for(const y of [-.101,-.093,.092,.100])bloco(livro,filete,-w/2+.003,y,0,.010,.0019,d+.0075);
  const folhas=bloco(livro,papel,.006,0,-.0005,w-.019,h-.018,d-.010);folhas.name='Bloco de folhas';
  for(let i=0;i<10;i++){
    const z=-d*.34+(d*.66)*i/9;
    bloco(livro,corte,w/2-.003,0,z,.00125,h-.021,.00038);
    for(const y of [-h/2+.009,h/2-.009])bloco(livro,corte,.005,y,z,w-.021,.00038,.00044);
  }
  const dobradica=grupo('Capa de abrir');dobradica.position.set(-w/2+.006,0,d/2-.004);livro.add(dobradica);
  const posCapa=w/2-.006;
  const front=mesh(dobradica,placa,couro,posCapa,0,0);front.name='Capa frontal opaca';
  const arte=pintura(), a=pintura(), b=pintura();
  for(const p of [arte,a,b])if(p)recursos.add(p.textura);
  capa(arte,doc,numero,tons);
  const capaMat=arte?mat({map:arte.textura,roughness:.77}):couro;
  mesh(dobradica,plano,capaMat,posCapa,0,.00425,w-.013,h-.013).name=doc.titulo;
  const pgEsq=mesh(dobradica,plano,a?mat({map:a.textura,roughness:.94}):papel,posCapa+.003,0,-.0031,w-.021,h-.020);
  pgEsq.rotation.y=Math.PI;pgEsq.name='Página esquerda';
  const pgDir=mesh(livro,plano,b?mat({map:b.textura,roughness:.94}):papel,.005,0,d/2-.0045,w-.020,h-.020);
  pgDir.name='Página direita';
  const fita=bloco(livro,mat({color:0x9a4f43,roughness:.96}),.049,-h/2+.003,d/2-.006,.009,.044,.0016);
  fita.rotation.z=-.11;fita.name='Marcador de tecido';
  let aberto=st.aberto?1:0, indice=-1;
  aoAtualizar(raiz,({dt=.016,frameFixo}={})=>{
    const alvo=st.aberto?1:0;
    aberto=frameFixo!=null?alvo:T.MathUtils.lerp(aberto,alvo,1-Math.exp(-10*dt));
    dobradica.rotation.y=-2.86*aberto;
    livro.position.x=.081*aberto;
    const agora=T.MathUtils.clamp(Math.trunc(Number(st.capitulo)||0),0,doc.secoes?.length??0);
    if(agora===indice)return;
    indice=agora;
    const secao=agora?doc.secoes[agora-1]:null, nome=SECOES[doc.categoria];
    pagina(a,doc.titulo,doc.resumo,agora*2+1,false,nome);
    pagina(b,secao?.titulo??'Apresentação',secao?.texto??doc.secoes?.[0]?.texto??doc.resumo,agora*2+2,true,nome);
  });
  raiz.userData.descartarCatalogo=()=>{for(const o of recursos)o.dispose();};
  return raiz;
}
export const MODELOS_LIVROS_JOGO=Object.keys(SECOES).flatMap(cat=>volumesDaPrateleira(cat).map((doc,i)=>({
  id:'jogo-livro-'+doc.id,
  idLegado:'jogo-cena-livro-interativo-'+slug(doc.titulo),
  nome:'Livro · '+doc.titulo,
  categoria:'jogo-biblioteca',tags:['modo jogo','biblioteca','livro',SECOES[cat],...doc.tags??[]],
  descricao:doc.resumo||'Volume da estante do jogo. Abra o livro e selecione um capítulo.',
  arquivo:'src/estacoes/biblioteca_livros_3d.js · Biblioteca da vinícola',
  macro:true,distanciaCamera:1.92,anguloCamera:{theta:.24,phi:1.38},
  padrao:{aberto:false,capitulo:0},
  controles:[
    {id:'aberto',tipo:'toggle',label:'Abrir livro'},
    {id:'capitulo',tipo:'escolha',label:'Capítulo',opcoes:[[0,'Apresentação'],...(doc.secoes??[]).map(({titulo},j)=>[j+1,titulo])]},
  ],
  criar:st=>modeloLivro(doc,i+1,st),
})));
