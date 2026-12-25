import * as T from '../../vendor/three.module.js';
import { materialMaquina, caixaMaquina, cilindroMaquina } from './acabamento_maquinas.js';
import { refinarModelo } from './detalhes_maquinas.js';

// Maquete para distinguir uma cabine de biossegurança de uma capela química.
// A fachada segue a silhueta de uma cabine Classe II comercial, sem copiar
// marca, especificações, procedimentos ou alegar proteção real.
export function criarCabineBiosseguranca(){
  const g=new T.Group();
  g.name='Cabine de segurança biológica — Classe II';
  g.userData.categoria='biosseguranca';
  const C={aço:0xa9c2c5,branco:0xe2eeeb,claro:0xd2e4e3,gelo:0xbce4f0,azul:0x386c79,
    escuro:0x2b4c51,grafite:0x233637,vedacao:0x253339,verde:0x63d7b8,ambar:0xf1b359,ciano:0x70d8f4};
  const materiais=new Map();
  const grupo=(pai,n,x=0,y=0,z=0)=>{
    const o=new T.Group();o.name=n;o.position.set(x,y,z);pai.add(o);return o;
  };
  function material(c,op){
    const k=c+':'+op;
    if(!materiais.has(k)){
      materiais.set(k,materialMaquina(c,op==='metal'&&c===C.branco?'opaco':op==='fosco'?'pintado':op));
    }
    return materiais.get(k);
  }
  function por(pai,n,geo,x,y,z,w,h,d,c,op){
    const o=new T.Mesh(geo==='caixa'?caixaMaquina(w,h,d):geo==='cil'?cilindroMaquina(w,h):geo,material(c,op));
    o.name=n;o.position.set(x,y,z);o.scale.set(w,h,d);
    if(op==='vidro')o.renderOrder=3;
    pai.add(o);return o;
  }
  const caixa=(p,n,x,y,z,w,h,d,c=C.aço,t='fosco')=>por(p,n,'caixa',x,y,z,w,h,d,c,t);
  const cil=(p,n,x,y,z,r,h,c=C.aço,t='metal')=>por(p,n,'cil',x,y,z,r,h,r,c,t);
  const disco=(p,n,x,y,z,r,h,c=C.aço,t='metal')=>{
    const o=cil(p,n,x,y,z,r,h,c,t);o.rotation.x=Math.PI/2;return o;
  };

  // A base é autoportante. As vigas unem as quatro pernas à bandeja.
  const base=grupo(g,'Base autoportante');
  for(const x of [-.610,.610])for(const z of [-.317,.293]){
    cil(base,'Sapata niveladora',x,.023,z,.054,.046,C.grafite,'fosco');
    cil(base,'Eixo da sapata',x,.052,z,.025,.043,C.aço);
    caixa(base,'Perna estrutural',x,.426,z,.065,.753,.066,C.escuro);
  }
  for(const x of [-.610,.610]){
    caixa(base,'Travessa lateral inferior',x,.350,-.012,.055,.059,.613,C.escuro);
    caixa(base,'Longarina lateral sob a bancada',x,.770,-.012,.061,.071,.632,C.escuro);
  }
  caixa(base,'Travessa traseira',0,.398,-.317,1.247,.068,.047,C.escuro);
  caixa(base,'Viga frontal da bancada',0,.782,.293,1.247,.075,.046,C.escuro);
  caixa(base,'Gabinete inferior da bancada',0,.813,-.006,1.450,.114,.777,C.claro,'metal');
  caixa(base,'Faixa da base frontal',0,.812,.390,1.441,.086,.026,C.azul);

  const b=grupo(g,'Câmara de trabalho em inox');
  const xLim=.700, yCentro=1.295, hC=.886;
  caixa(b,'Painel traseiro fechado',0,yCentro,-.366,1.424,hC,.050,C.aço,'metal');
  for(const x of [-xLim,xLim]){
    caixa(b,'Chapa lateral fechada',x,yCentro,-.012,.059,hC,.741,C.branco,'metal');
    caixa(b,'Forro de inox interno',x*.951,yCentro,-.009,.019,.854,.683,C.aço,'metal');
    caixa(b,'Coluna do batente frontal',x,1.331,.357,.064,.965,.075,C.azul);
    // Encaixe do canal da guilhotina, prolongado sob o painel superior.
    caixa(b,'Guia fixa da viseira',x*.950,1.459,.343,.027,1.118,.042,C.escuro);
    caixa(b,'Guarnição do trilho da viseira',x*.920,1.436,.360,.013,1.090,.026,C.vedacao);
  }
  caixa(b,'Encosto interno baixo',0,.937,-.329,1.304,.157,.028,C.claro,'metal');
  caixa(b,'Tampo contínuo da bancada',0,.870,-.050,1.285,.039,.517,C.claro,'metal');
  for(const x of [-.639,.639])caixa(b,'Aba arredondada representada na lateral da bancada',x,.879,-.041,.032,.016,.548,C.aço,'metal');
  caixa(b,'Canal escuro rebaixado da entrada frontal',0,.867,.309,1.262,.025,.134,C.grafite);
  caixa(b,'Borda frontal de retenção',0,.883,.379,1.274,.027,.024,C.aço,'metal');
  caixa(b,'Borda que separa a grelha do tampo',0,.886,.238,1.277,.016,.024,C.aço,'metal');
  for(let i=0;i<22;i++){
    caixa(b,'Aleta aparafusada da entrada frontal',-.600+i*.057,.885,.309,.023,.018,.120,C.aço,'metal');
  }
  caixa(b,'Canal traseiro sob o defletor',0,.883,-.327,1.258,.023,.058,C.grafite);
  for(let i=0;i<17;i++){
    caixa(b,'Aleta da grelha traseira',-.586+i*.073,.894,-.326,.029,.013,.052,C.aço,'metal');
  }
  // O teto rebaixado e o duto superior fazem parte da carcaça.
  caixa(b,'Carenagem superior traseira',0,1.951,-.080,1.442,.454,.617,C.branco,'metal');
  caixa(b,'Painel superior de acabamento',0,2.186,-.003,1.456,.033,.789,C.branco,'metal');
  caixa(b,'Canal para recolher a viseira',0,1.928,.304,1.411,.406,.021,C.escuro);
  caixa(b,'Friso inferior da carenagem',0,1.735,.386,1.435,.086,.045,C.azul);
  caixa(b,'Fachada da carenagem',0,1.967,.389,1.448,.424,.048,C.branco,'metal');
  caixa(b,'Batente inferior da carenagem',0,1.746,.390,1.458,.018,.047,C.aço,'metal');
  caixa(b,'Módulo de distribuição de ar no teto',0,1.717,-.010,1.290,.047,.609,C.escuro);
  for(let i=0;i<9;i++){
    caixa(b,'Aleta de distribuição aérea',0,1.694,-.277+i*.055,1.220,.013,.019,C.aço,'metal');
  }
  const barraLuz=caixa(b,'Barra de iluminação montada sob a carenagem',0,1.687,.278,.999,.024,.055,C.branco);
  barraLuz.material=new T.MeshStandardMaterial({color:C.branco,emissive:0xb0e2d9,emissiveIntensity:0,roughness:.34});
  for(const x of [-.572,.572])caixa(b,'Suporte da barra luminosa',x,1.719,.277,.127,.034,.057,C.azul,'metal');
  caixa(b,'Rebaixo da grelha superior',0,2.205,-.092,.795,.017,.381,C.escuro);
  for(let i=0;i<13;i++){
    caixa(b,'Aleta da grelha superior',-.351+i*.059,2.213,-.092,.026,.025,.339,C.aço,'metal');
  }

  // A única transparência estrutural é o vidro preso à folha móvel.
  const sash=grupo(g,'Viseira móvel com vidro e vedação',0,.902,.342);
  const wS=1.293,hS=.806;
  caixa(sash,'Vidro da viseira móvel',0,hS/2,0,wS-.060,hS-.069,.014,C.gelo,'vidro');
  for(const s of [-1,1]){
    caixa(sash,'Trilho móvel lateral',s*(wS/2-.025),hS/2,0,.047,hS,.035,C.escuro,'metal');
    caixa(sash,'Junta lateral da viseira',s*(wS/2-.054),hS/2,.012,.011,hS-.071,.018,C.vedacao);
    const py=s<0?.023:hS-.023;
    caixa(sash,'Travessa da viseira móvel',0,py,0,wS,.044,.036,C.escuro,'metal');
    caixa(sash,'Junta transversal da viseira',0,py-s*.028,.009,wS-.092,.012,.018,C.vedacao);
  }
  for(const x of [-.244,.244]){
    caixa(sash,'Apoio do puxador da viseira',x,.055,.032,.048,.028,.058,C.aço,'metal');
  }
  caixa(sash,'Puxador contrastante preso à viseira',0,.055,.061,.569,.033,.029,C.ambar);
  g.userData.aberturaVisor=0;

  // Painel genérico: apenas estado visual da demonstração, sem parâmetros.
  const quadro=grupo(g,'Painel frontal da cabine',.422,1.963,.427);
  caixa(quadro,'Alojamento metálico do painel',0,0,0,.422,.182,.036,C.azul);
  caixa(quadro,'Rebaixo da tela',0,.012,.018,.365,.117,.012,C.grafite);
  const tela=caixa(quadro,'Fundo da tela',0,.012,.023,.333,.091,.008,C.escuro);
  const botao=disco(quadro,'Botão da cabine de biossegurança',-.138,-.064,.030,.021,.017,C.ambar);
  const led=disco(quadro,'Indicador da demonstração',.128,-.064,.032,.014,.014,C.verde);
  led.material=new T.MeshStandardMaterial({color:C.verde,emissive:C.verde,emissiveIntensity:0,roughness:.52});
  let ctx,tex,anterior='';
  if(typeof document!=='undefined'){
    const cv=document.createElement('canvas');cv.width=432;cv.height=146;
    ctx=cv.getContext('2d');
    if(ctx){
      tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;
      const face=new T.Mesh(new T.PlaneGeometry(.329,.086),new T.MeshBasicMaterial({map:tex}));
      face.name='Informação visual da cabine';face.position.set(0,.012,.028);quadro.add(face);
    }
  }
  function mostrar(estado){
    if(estado===anterior)return;
    anterior=estado;tela.userData.estadoVisual=estado;
    if(!ctx||!tex)return;
    ctx.fillStyle='#153338';ctx.fillRect(0,0,432,146);
    ctx.fillStyle='#2f575c';ctx.fillRect(0,0,432,44);
    ctx.fillStyle='#d7eee9';ctx.font='bold 24px Arial';ctx.fillText('CABINE DE BIOSSEGURANÇA',16,31,399);
    ctx.fillStyle=estado==='VISEIRA ABERTA'?'#ffd391':'#8fdbc7';
    ctx.font='bold 32px Arial';ctx.fillText(estado,16,92,399);
    ctx.font='18px Arial';ctx.fillStyle='#a3bcbe';ctx.fillText('ILUSTRAÇÃO • CLASSE II',16,124);
    tex.needsUpdate=true;
  }
  if(typeof document!=='undefined'){
    const cv=document.createElement('canvas');cv.width=520;cv.height=116;const c=cv.getContext('2d');
    if(c){
      c.fillStyle='#2c5261';c.fillRect(0,0,520,116);
      c.fillStyle='#e4f6f4';c.font='bold 42px Arial';c.fillText('BIOSSEGURANÇA',23,53,470);
      c.fillStyle='#b5e6de';c.font='22px Arial';c.fillText('CLASSE II • MODELO ILUSTRATIVO',23,90,470);
      const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;
      const label=new T.Mesh(new T.PlaneGeometry(.570,.127),new T.MeshBasicMaterial({map:tx}));
      label.name='Placa da cabine';label.position.set(-.321,1.964,.423);g.add(label);
    }
  }

  // Setas didáticas sem taxas, regulagens ou trajetórias de operação.
  const setas=grupo(g,'Fluxos ilustrativos de ar');
  setas.userData.efeitoOpcional=true;
  const forma=new T.Shape();
  forma.moveTo(-.011,.051);forma.lineTo(.011,.051);forma.lineTo(.011,-.011);
  forma.lineTo(.031,-.011);forma.lineTo(0,-.049);forma.lineTo(-.031,-.011);
  forma.lineTo(-.011,-.011);forma.closePath();
  const geoSeta=new T.ShapeGeometry(forma);
  const matDesc=new T.MeshBasicMaterial({color:C.ciano,transparent:true,opacity:.69,side:T.DoubleSide,depthWrite:false});
  const matCol=new T.MeshBasicMaterial({color:C.verde,transparent:true,opacity:.76,side:T.DoubleSide,depthWrite:false});
  const desc=[],col=[];
  for(let i=0;i<12;i++){
    const o=new T.Mesh(geoSeta,matDesc);o.name='Seta azul · fluxo vertical ilustrativo';
    o.position.set(-.515+(i%6)*.206,1.390,-.166);
    setas.add(o);desc.push(o);
  }
  for(let i=0;i<7;i++){
    const o=new T.Mesh(geoSeta,matCol);
    o.name='Seta verde · entrada frontal ilustrativa';
    o.rotation.x=Math.PI/2;
    o.scale.setScalar(.79);
    o.position.set(-.540+i*.180,.938,.348);
    setas.add(o);col.push(o);
  }
  setas.visible=false;
  let curso=0;
  function atualizar({t=0,dt=1/30,ativo=false,aberto=false,efeitos=true,nivel='normal'}={}){
    const numerico=typeof aberto==='number';
    const alvo=numerico?T.MathUtils.clamp(aberto||0,0,1):aberto?1:0;
    if(numerico)curso=alvo;
    else{
      curso+=(alvo-curso)*(1-Math.exp(-8.6*T.MathUtils.clamp(Number(dt)||0,0,.25)));
      if(Math.abs(alvo-curso)<.003)curso=alvo;
    }
    sash.position.y=.902+curso*.388;
    g.userData.aberturaVisor=curso;
    mostrar(curso>.02?'VISEIRA ABERTA':ativo?'DEMONSTRAÇÃO':'EM ESPERA');
    led.material.emissiveIntensity=ativo?.77:curso>.02?.20:0;
    led.material.color.setHex(ativo?C.verde:curso>.02?C.ambar:C.aço);
    led.material.emissive.setHex(ativo?C.verde:C.ambar);
    barraLuz.material.emissiveIntensity=ativo?.69:.10;
    setas.visible=!!ativo&&efeitos!==false&&efeitos!=='baixo'&&nivel!=='baixo';
    if(setas.visible){
      const alto=nivel==='alto'||efeitos==='alto';
      const tempo=Number.isFinite(t)?t:0;
      const os=alto?12:6;
      desc.forEach((o,i)=>{
        o.visible=i<os;
        if(o.visible){
          const q=((tempo*.74+(i>=6?.50:0)+(i%3)*.073)%1+1)%1;
          o.position.y=1.585-q*.543;
          const amp=.67+.33*Math.sin(Math.PI*q);
          o.scale.setScalar(amp);
        }
      });
      col.forEach((o,i)=>{
        o.visible=alto||i%2===0;
        if(o.visible){
          const q=((tempo*.86+i*.063)%1+1)%1;
          o.position.z=.351-q*.214;
          o.position.y=.931-q*.025;
        }
      });
    }
  }
  atualizar();
  refinarModelo('cabine-bio',g,(aberto,t,ativo)=>atualizar({aberto,t,ativo,nivel:'alto'}),[botao]);
  return {g,botao,atualizar};
}
