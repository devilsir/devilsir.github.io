import * as T from '../../vendor/three.module.js';
import {grupo,cilindro} from '../render/kit.js';
import {INSUMOS_LIMPEZA} from '../sim/residuos_setores.js';
import {montarLixeiraHigiene,criarUtensilioHigiene} from './higiene_utensilios.js';
import {pausarMatrizesOcultas} from './visibilidade_interiores.js';

const itens=[
  {id:'sabao',etiqueta:'SABÃO',cor:0xf0ce73,x:-.51},
  {id:'detergente',etiqueta:'DETERGENTE',cor:0x75ad78,x:0},
  {id:'limpador',etiqueta:'LIMPADOR',cor:0x75aec2,x:.51},
];
const inox=0xbacbc8,escuro=0x334f50,verde=0x638981,menta=0x8bac9f;
const telaGeo=new T.PlaneGeometry(1,1);
function display(p,w,h,x,y,z,giro=0){
  if(typeof document==='undefined')return ()=>{};
  const cv=document.createElement('canvas');
  cv.width=384;cv.height=Math.round(cv.width*h/w);
  const ctx=cv.getContext('2d');
  if(!ctx)return ()=>{};
  const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;
  const m=new T.Mesh(telaGeo,new T.MeshBasicMaterial({map:tex,toneMapped:false}));
  m.name='Painel de quantidade sincronizado';m.position.set(x,y,z);m.scale.set(w,h,1);m.rotation.y=giro;p.add(m);
  let anterior='';
  return (titulo,sub,alerta=false)=>{
    const chave=titulo+'|'+sub+'|'+alerta;
    if(anterior===chave)return;anterior=chave;
    ctx.fillStyle='#192e30';ctx.fillRect(0,0,cv.width,cv.height);
    ctx.fillStyle=alerta?'#ecb970':'#a0d8c4';ctx.fillRect(0,0,8,cv.height);
    ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillStyle='#e7f2ed';
    ctx.font='bold 31px system-ui';ctx.fillText(titulo,196,cv.height*.31,349);
    ctx.fillStyle=alerta?'#ecb970':'#a0d8c4';ctx.font='bold 29px system-ui';
    ctx.fillText(sub,196,cv.height*.72,349);tex.needsUpdate=true;
  };
}

export function montarEstoqueCasa(int,{s,add,b,col,placaComBase,noCampus,botoes}){
  const mob=(n,x,y,z,giro=0)=>{const o=add(int,grupo(n),x,y,z);o.rotation.y=giro;return o;};
  const cx=(p,r1,r2,h,x,y,z,cor,m='pintura')=>add(p,cilindro(r1,r2,h,m,cor,12),x,y,z);
  const painel=mob('Armário ventilado • produtos de limpeza',2.55,.019,5.17);
  const caixa=(p,w,h,d,x,y,z,cor=verde,m='pintura')=>b(p,w,h,d,x,y,z,m,cor);
  const prateleira=(p,w,d,y,cor=inox)=>{
    caixa(p,w,.039,d,0,y,0,cor,'inox');
    caixa(p,w,.025,.022,0,y+.027,-d/2+.011,menta);
  };
  for(const lado of [-1,1]){
    caixa(painel,.045,1.78,.60,lado*.855,.99,0);
    for(const z of [-.18,.18])caixa(painel,.092,.103,.084,lado*.79,.052,z,escuro);
  }
  caixa(painel,1.725,1.78,.036,0,.99,.277,menta);
  for(const y of [.11,.665,1.215,1.885])prateleira(painel,1.73,.57,y);
  caixa(painel,1.78,.042,.638,0,1.913,0,inox,'inox');
  placaComBase(int,1.62,.192,2.55,2.205,5.08,'ESTOQUE DE LIMPEZA','INSUMOS DA EQUIPE',Math.PI);

  const caixasItens=add(painel,grupo('Insumos e divisórias do armário'),0,0,0);
  caixasItens.visible=false;
  pausarMatrizesOcultas(caixasItens);
  const mostrarItens=[];
  for(const item of itens){
    const filas=[];
    for(let i=0;i<6;i++){
      const yy=i>=3?1.235:.685;
      const produto=add(caixasItens,grupo(INSUMOS_LIMPEZA[item.id].nome+' em estoque'),item.x+(i%3-1)*.144,yy,-.03);
      if(item.id==='sabao'){
        caixa(produto,.121,.084,.113,0,.048,0,item.cor);
        caixa(produto,.109,.019,.115,0,.069,0,0xf1ecda);
        caixa(produto,.006,.080,.126,.045,.048,0,0xc29552);
      }else{
        caixa(produto,.104,.14,.099,0,.071,0,item.cor);
        cx(produto,.027,.064,.04,0,.154,0,item.cor);
        cx(produto,.029,.029,.034,0,.186,0,item.id==='detergente'?0xf0c56c:escuro);
        const tag=caixa(produto,.084,.051,.006,0,.076,-.052,0xe9e8d5);
        tag.name='Rótulo de '+INSUMOS_LIMPEZA[item.id].nome;
        caixa(produto,.078,.013,.007,0,.085,-.053,item.id==='detergente'?0x39735b:0x50889e);
      }
      produto.visible=false;filas.push(produto);
    }
    for(const y of [.693,1.244]){
      caixa(caixasItens,.017,.065,.401,item.x-.243,y,.025,escuro);
      caixa(caixasItens,.017,.065,.401,item.x+.242,y,.025,escuro);
    }
    mostrarItens.push(filas);
  }
  const portas=[];
  let manualAberto=false,abertura=0;
  for(const lado of [-1,1]){
    const eixo=add(painel,grupo('Dobradiça do armário de produtos'),lado*.859,1.005,-.302);
    const face=caixa(eixo,.837,1.724,.044,-lado*.425,0,0,verde);
    caixa(eixo,.766,1.625,.014,-lado*.425,0,-.028,menta);
    for(let i=0;i<5;i++)caixa(eixo,.405,.013,.010,-lado*.425,.655+i*.021,-.039,escuro);
    for(const y of [-.57,.57])cx(eixo,.026,.026,.115,0,y,0,inox,'inox');
    const px=-lado*.729;
    for(const y of [-.128,.017])caixa(eixo,.071,.035,.042,px,y,-.053,inox,'inox');
    const puxador=caixa(eixo,.031,.185,.029,px,-.055,-.078,escuro);
    for(const o of [face,puxador])o.userData.acao='abrirArmarioLimpeza';
    botoes.push({obj:face,acao:'abrirArmarioLimpeza',posicao:noCampus(2.55,4.06),rotulo:'Abrir ou fechar o armário de produtos',executar(){
      manualAberto=!manualAberto;return true;
    }});
    portas.push([eixo,lado]);
  }
  col(1.64,3.45,4.68,5.54);
  // Terminal raso junto ao estoque: as quantidades não são cópias da economia.
  const quadro=mob('Painel do estoque real de limpeza',2.56,2.54,5.405,Math.PI);
  const frenteEstoque=caixa(quadro,1.70,.365,.08,0,0,0,escuro);
  for(const x of [-.65,.65])caixa(quadro,.11,.295,.087,x,0,-.067,verde);
  const mostradores=itens.map((_,i)=>display(quadro,.512,.253,(1-i)*.553,0,.042));
  frenteEstoque.userData.acao='abrirEstoqueLimpeza';
  botoes.push({obj:frenteEstoque,acao:'abrirEstoqueLimpeza',posicao:noCampus(2.56,4.10),rotulo:'Gerenciar estoque de produtos'});

  const suporte=mob('Estante de materiais de apoio',3.257,.019,1.97,Math.PI/2);
  for(const y of [.135,.655,1.175])prateleira(suporte,1.51,.438,y,inox);
  for(const x of [-.734,.734]){
    for(const z of [-.19,.19]){
      caixa(suporte,.046,1.26,.043,x,.633,z,escuro);
      caixa(suporte,.075,.036,.073,x,.020,z,0x567467);
    }
  }
  caixa(suporte,1.47,.122,.037,0,1.232,.209,verde);
  for(const x of [-.49,-.095,.31]){
    const pacote=add(suporte,grupo('Rolos de sacos para coleta e panos de reposição'),x,.178,0);
    caixa(pacote,.263,.151,.29,0,.075,0,0x718f76);
    caixa(pacote,.260,.040,.294,0,.154,0,0x9eb39a);
    caixa(pacote,.116,.055,.006,0,.091,-.147,0xe6e3c8);
  }
  for(let i=0;i<6;i++)caixa(suporte,.34,.037,.22,.42,.693+i*.036,-.016,i%2?0xf1cc87:0xd6b579);
  for(const x of [-.46,-.16]){
    const ferramenta=criarUtensilioHigiene(x<-.2?'pano':'escova');
    ferramenta.scale.setScalar(1.65);ferramenta.rotation.y=.3;
    add(suporte,ferramenta,x,x<-.2?.675:.732,-.079);
  }
  for(const x of [-.50,.02,.50]){
    caixa(suporte,.301,.202,.249,x,1.296,0,0xbb9570);
    caixa(suporte,.306,.031,.252,x,1.403,0,0xddba8d);
    caixa(suporte,.114,.040,.008,x,1.302,-.126,0xe7dec6);
  }
  placaComBase(int,1.33,.185,3.474,1.69,1.97,'MATERIAIS DE APOIO','PANOS, SACOS E ESCOVAS',-Math.PI/2);
  col(3.017,3.50,1.18,2.76);

  const trilho=mob('Trilho para vassouras e esfregões',-3.436,.019,4.02,-Math.PI/2);
  caixa(trilho,.85,.105,.074,0,1.255,.037,escuro);
  caixa(trilho,.85,.088,.074,0,.11,.037,escuro);
  for(const [i,x] of [-.26,0,.26].entries()){
    const t=criarUtensilioHigiene(i===1?'esfregao':'vassoura');
    add(trilho,t,x,.014,-.106);
    caixa(trilho,.085,.074,.122,x,1.257,-.022,0x75978a);
  }
  const epi=mob('Armário suspenso • luvas e aventais',-3.330,2.122,4.21,-Math.PI/2);
  for(const x of [-.45,.45]){
    caixa(epi,.093,.408,.162,x,0,.091,escuro);
    for(const y of [-.145,.145])cx(epi,.023,.023,.015,x,y,.009,inox,'inox').rotation.x=Math.PI/2;
  }
  caixa(epi,1.14,.536,.32,0,0,0,0x566e7a);
  for(const x of [-.273,.273]){
    caixa(epi,.523,.492,.037,x,0,-.162,0x829caa);
    caixa(epi,.507,.037,.051,x,.221,-.173,0x698795);
    caixa(epi,.053,.095,.036,x*.25,-.025,-.192,escuro);
  }
  placaComBase(int,1.02,.142,-3.46,2.49,4.21,'LUVAS E AVENTAIS','APOIO DA EQUIPE',Math.PI/2);
  // Os itens de descarte são animados só quando visíveis e perto da coleta.
  const bins=[2.56,3.29].map((z,i)=>{
    const q=montarLixeiraHigiene(int,'limpeza',{x:-3.12,y:.018,z,giro:Math.PI/2},i?'seletiva':'pedal');
    q.g.scale.setScalar(1.40);return q;
  });
  col(-3.43,-2.78,2.19,3.65);
  placaComBase(int,1.56,.21,-3.469,1.28,2.92,'CENTRAL DE DESCARTE','RECEBIMENTO DA EQUIPE',Math.PI/2);
  const qtd=mob('Contador de resíduos recebidos',-3.474,1.62,2.92,Math.PI/2);
  caixa(qtd,1.26,.370,.07,0,0,0,escuro);
  const infoDescarte=display(qtd,1.17,.302,0,0,.037);
  const piso=caixa(int,.83,.007,1.59,-3.057,.018,2.92,0x789991);
  piso.name='Área demarcada dos coletores';
  for(const z of [2.15,3.68])caixa(int,.835,.006,.023,-3.06,.022,z,0xe5c27d);

  let tempo=0,retirarAte=0,entregarAte=0;
  return {acionarLogistica(tipo){
    if(tipo==='retirada')retirarAte=tempo+1.65;
    if(tipo==='entrega')entregarAte=tempo+1.65;
  },tick(t,dt,mostrar){
    tempo=t;if(!mostrar)return;
    const abrir=manualAberto||t<retirarAte,alvo=abrir?1:0;
    abertura+=(alvo-abertura)*(1-Math.exp(-10*Math.min(.12,dt)));
    if(Math.abs(abertura-alvo)<.001)abertura=alvo;
    caixasItens.visible=abertura>.015;
    for(const [eixo,lado] of portas)eixo.rotation.y=-lado*abertura*1.10;
    for(let i=0;i<itens.length;i++){
      const d=itens[i],n=s?.residuosSetores?.estoque?.[d.id]??0;
      mostradores[i](d.etiqueta,n+' un.',n===0);
      if(caixasItens.visible)for(let j=0;j<6;j++)mostrarItens[i][j].visible=j<n;
    }
    bins[0].atualizar(t<entregarAte,dt);
    infoDescarte('ITENS RECEBIDOS',String(s?.residuosSetores?.deposito?.total??0));
  }};
}
