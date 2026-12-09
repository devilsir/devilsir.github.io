import { infraestruturaVisual } from './acabamento_infra.js';
import * as THREE from '../../vendor/three.module.js';
import { cilindro, esfera, grupo } from '../render/kit.js';
import { criarModelosFarmacia } from './farmacia_modelos.js';

const centro = 24.5, fundo = -14.98, fachada = -7.82;
const marfim = 0xebeadc, salvia = 0x648273, verde = 0x2d5349, pinho = 0xac8a60, ferro = 0x485e58, bronze = 0xc3a475;
const murais = [
  ['PRODUÇÃO FARMACÊUTICA','Modelos ilustrativos, sem operação real'],
  ['QUALIDADE E RASTREABILIDADE','Do lote ao controle e à distribuição'],
  ['O PRODUTO É AVALIADO','Processo, embalagem e conservação'],
];

export function montarFarmacia(pai,{s,add,bloco,placa}) {
  const raiz = add(pai,grupo('Farmácia e galeria farmacêutica'),centro,0,0);
  const fixos=[],plantasColisao=[],vitrineColisao=[],colisoes=[],botoes=[];
  const kit=criarModelosFarmacia(),pecasExpostas=new Map();
  const registro=(obj,acao,equipamento,x,z,rotulo)=>{
    Object.assign(obj.userData,{acao,equipamento});
    botoes.push({obj,acao,equipamento,posicao:[centro+x,0,z],rotulo});
  };
  const internos=add(raiz,grupo("Interior detalhado da farmácia"),0,0,0);
  const purificador=infraestruturaVisual(internos,{add,bloco,placa},'purificadorFarmacia',1.95,2.56,fundo+.236);
  const vidro=new THREE.MeshPhysicalMaterial({color:0xd7e5dd,roughness:.14,transparent:true,
    opacity:.135,depthWrite:false,clearcoat:.30,side:THREE.DoubleSide});
  const glase=new THREE.MeshBasicMaterial({color:0xf3fff5,transparent:true,opacity:.105,depthWrite:false,toneMapped:false});
  const luz = new THREE.MeshBasicMaterial({color:0xffeac1,toneMapped:false});
  const ledOff = new THREE.MeshBasicMaterial({color:0x737e74,toneMapped:false});
  const ledOn = new THREE.MeshBasicMaterial({color:0x83e3bd,toneMapped:false});
  let feedbackCaixa=0,mostrando=null;
  const pinturaInst = new THREE.MeshStandardMaterial({roughness:.76});
  const formaCubo = new THREE.BoxGeometry(1,1,1);
  const corInst = new THREE.Color(), formaInst = new THREE.Object3D();
  function instancias(g,forma,lista){
    if(!lista.length) return;
    const m=new THREE.InstancedMesh(forma,pinturaInst,lista.length);
    lista.forEach(([x,y,z,w,h,d,cor],i)=>{
      formaInst.position.set(x,y,z);
      formaInst.scale.set(w,h,d);
      formaInst.updateMatrix();
      m.setMatrixAt(i,formaInst.matrix);
      m.setColorAt(i,corInst.setHex(cor));
    });
    m.instanceMatrix.needsUpdate=true;
    m.instanceColor.needsUpdate=true;
    g.add(m);
  }
  const cubos=(g,lista)=>instancias(g,formaCubo,lista);
  function peca(g,w,h,d,x,y,z,chave,cor,sombra = false) {
    const obj = bloco(g,w,h,d,x,y,z,chave,cor);
    obj.castShadow = sombra;
    return obj;
  }
  function ob(lista,x,z,w,d) { lista.push([centro+x-w/2,centro+x+w/2,z-d/2,z+d/2]); }
  function janela(g,w,h,x,y,z,brilho=false) {
    const folha=add(g,new THREE.Mesh(new THREE.PlaneGeometry(w,h),vidro),x,y,z);
    folha.name='Janela transparente sem plano opaco';
    folha.renderOrder=2;
    if(brilho){
      for(const [i,lado] of [-1,1].entries()){
        const faixa=add(g,new THREE.Mesh(new THREE.PlaneGeometry(.024,h*.61),glase),
          x+lado*w*.235,y+.125,z+.004);
        faixa.rotation.z=-.294;faixa.renderOrder=3;
      }
    }
    return folha;
  }
  function painel(g,w,h,x,y,z,titulo,sub,rot=0) {
    const moldura = peca(g,w+.082,h+.066,.07,x,y,z,'madeiraClara',pinho);
    moldura.rotation.y=rot;
    return placa(g,w,h,x+Math.sin(rot)*.041,y,z+Math.cos(rot)*.041,titulo,sub,rot);
  }
  function piso(z,d,cor) {
    peca(raiz,8.94,.13,d,0,-.066,z,'pedraVinicola',cor);
    // A faixa fosca delimita a passagem principal de ponta a ponta.
    for(const x of [-.91,.91]){
      peca(raiz,.036,.007,d,x,.007,z,'pintura',0xacb6a2);
    }
  }
  piso(-9.59,3.53,0xc8c4af);
  piso(-13.13,3.56,0xd5cbb7);
  peca(raiz,2.23,.10,.53,0,-.05,-7.58,'pedraVinicola',0xbdb59a);
  // Capa em madeira e reboco; vãos da fachada continuam desobstruídos.
  peca(raiz,9.08,.16,7.29,0,3.30,-11.40,'rebocoVinicola',verde);
  peca(raiz,9.20,.055,7.40,0,3.353,-11.40,'inoxEscuro',ferro).userData.neveSuperficie='telhado';
  peca(raiz,8.95,.08,.19,0,2.77,fachada+.118,'madeiraClara',pinho);
  peca(raiz,2.82,.12,.63,0,2.61,fachada+.27,'pintura',verde,true);
  peca(raiz,2.84,.038,.029,0,2.604,fachada+.597,'inox',bronze);
  cubos(raiz,Array.from({length:10},(_,i)=>[(i-4.5)*.277,2.539,fachada+.269,.040,.030,.584,pinho]));
  for(const x of [-.88,0,.88]){
    add(raiz,new THREE.Mesh(new THREE.BoxGeometry(.13,.012,.067),luz),x,2.517,fachada+.39);
  }
  for(const x of [-1.127,1.127]) {
    peca(raiz,.066,2.49,.147,x,1.245,fachada+.059,'inoxEscuro',ferro);
    peca(raiz,.018,2.30,.012,x,1.235,fachada+.138,'inox',bronze);
  }
  for (const x of [-4.42,4.42]) {
    peca(raiz,.16,3.24,7.20,x,1.62,-11.40,'rebocoVinicola',marfim,true);
    peca(raiz,.055,.47,7.03,x-Math.sign(x)*.10,.24,-11.40,'pintura',salvia);
    peca(raiz,.03,.052,7.03,x-Math.sign(x)*.14,.48,-11.40,'madeiraClara',pinho);
    ob(fixos,x,-11.40,.16,7.20);
  }
  peca(raiz,8.94,3.24,.16,0,1.62,fundo,'rebocoVinicola',marfim,true);
  ob(fixos,0,fundo,8.94,.16);
  peca(raiz,8.94,.43,.20,0,3.005,fachada,'pintura',verde,true);
  for (const lado of [-1,1]) {
    const x = lado*2.74;
    janela(raiz,3.31,2.82,x,1.42,fachada,true);
    for (const dx of [-1.65,0,1.65]) peca(raiz,.058,2.82,.082,x+dx,1.43,fachada,'inoxEscuro',ferro);
    for (const y of [.06,.97,2.78]) peca(raiz,3.35,.073,.089,x,y,fachada,'inoxEscuro',ferro);
    peca(raiz,3.34,.43,.112,x,.218,fachada,'pintura',salvia);
    cubos(raiz,Array.from({length:22},(_,i)=>[x+(i-10.5)*.144,.218,fachada+.066,.044,.35,.02,i%3===1?0xb79972:pinho]));
    peca(raiz,3.34,.044,.135,x,.432,fachada+.024,'inoxEscuro',ferro);
    ob(fixos,x,fachada,3.34,.17);
  }
  painel(raiz,3.54,.28,0,3.04,fachada+.113,'FARMÁCIA','ATENDIMENTO E GALERIA');
  peca(raiz,2.17,.015,1.014,0,.019,fachada-.504,'pintura',0x718e81);
  peca(raiz,.112,.015,.764,-.985,.022,fachada-.533,'madeiraClara',pinho);
  peca(raiz,.112,.015,.764,.985,.022,fachada-.533,'madeiraClara',pinho);
  for (const x of [-3.69,3.69]) {
    peca(raiz,.56,.57,.036,x,2.33,fachada+.053,'inoxEscuro',ferro);
    cubos(raiz,[[x,2.33,fachada+.078,.105,.38,.021,0xa2c6ae],
      [x,2.33,fachada+.080,.38,.105,.021,0xa2c6ae]]);
  }
  for(const z of [-8.91,-10.63,-12.44,-14.15]){
    peca(raiz,4.45,.082,.26,0,3.15,z,'pintura',ferro);
    add(raiz,new THREE.Mesh(new THREE.BoxGeometry(4.24,.023,.156),luz),0,3.098,z);
  }

  function estante(x,z) {
    const g=add(internos,grupo('Estante — coleção de embalagens'),x,0,z);
    g.rotation.y=Math.PI/2;
    peca(g,2.31,1.946,.067,0,1.003,-.210,'pintura',0x638579,true);
    for(const dx of [-1.147,1.147]) {
      peca(g,.073,2.022,.433,dx,1.011,0,'madeiraClara',pinho,true);
      peca(g,.031,1.789,.034,dx*.966,1.008,.208,'inox',bronze);
    }
    peca(g,2.33,.130,.372,0,.067,0,'inoxEscuro',ferro);
    for(const y of [.134,.657,1.180,1.701]){
      peca(g,2.30,.055,.454,0,y,0,'madeiraClara',pinho,true);
      peca(g,2.30,.024,.044,0,y,.224,'inox',bronze);
      kit.cx(g,0,y+.037,.207,2.078,.014,.013,0xffe4ba,'led');
    }
    const layout=[];
    for(const [lin,y] of [.162,.685,1.208,1.729].entries())
      for(let i=0;i<8;i++)layout.push([(i-3.5)*.260,y,.021+(i%3)*.018,1.0+(i%3)*.105,(i+lin*3)%8]);
    kit.produtos(g,layout);
    peca(g,2.34,.132,.449,0,2.007,.005,'inoxEscuro',ferro);
    painel(g,1.58,.117,0,2.010,.232,'COLEÇÃO DE EMBALAGENS');
    const acervo=kit.botao(g,.912,1.433,.229,0x82a993,'Abrir catálogo ilustrativo',.138);
    registro(acervo,'abrirFarmacia','catalogo',x+1.155,z+.14,'Consultar embalagens fictícias');
    ob(fixos,x,z,.535,2.41);
  }
  estante(-3.56,-9.55);

  const caixa=add(internos,grupo('Balcão de atendimento da farmácia'),2.64,0,-9.94);
  caixa.rotation.y=-Math.PI/2;
  peca(caixa,2.08,.92,.80,0,.465,0,'pintura',verde,true);
  peca(caixa,2.15,.068,.868,0,.958,0,'pedraVinicola',marfim,true);
  peca(caixa,2.09,.104,.066,0,.126,.405,'madeiraClara',pinho);
  cubos(caixa,Array.from({length:11},(_,i)=>[(i-5)*.178,.461,.418,.051,.54,.026,pinho]));
  for(const [x,y] of [[-.911,.166],[.911,.166],[-.911,.767],[.911,.767]])
    kit.cx(caixa,x,y,.444,.055,.055,.022,bronze,'metal');
  painel(caixa,1.45,.185,0,.767,.439,'ATENDIMENTO','ITENS DE EXIBIÇÃO');
  const caixaDetalhe=kit.caixaFarmacia(caixa);
  registro(caixaDetalhe.abrir,'abrirFarmacia','caixa',1.63,-9.94,'Abrir atendimento da farmácia');
  ob(fixos,2.64,-9.94,.88,2.17);

  // Sala expositiva separada por painéis, com passagem central de 2,38 m.
  for(const lado of [-1,1]){
    const x=lado*2.82;
    peca(raiz,3.23,.95,.098,x,.476,-11.36,'rebocoVinicola',salvia,true);
    janela(raiz,3.20,1.24,x,1.59,-11.36);
    for (const y of [.955,2.23]) peca(raiz,3.24,.053,.113,x,y,-11.36,'madeiraClara',pinho);
    for (const dx of [-1.59,0,1.59]) peca(raiz,.043,1.258,.072,x+dx,1.59,-11.36,'inoxEscuro',ferro);
    ob(fixos,x,-11.36,3.25,.14);
  }
  painel(raiz,2.13,.30,0,2.68,-11.30,'GALERIA FARMACÊUTICA','MODELOS DIDÁTICOS');
  painel(raiz,2.38,.31,0,2.78,fundo+.104,'CIÊNCIA, QUALIDADE E CUIDADO','EXPOSIÇÃO EM ESCALA SIMPLIFICADA');

  const exposicoes=[
    {x:-2.80,z:-12.29,id:'biorreator',titulo:'Biorreator',sub:'Volumetria em corte'},
    {x:-2.80,z:-13.99,id:'purificacao',titulo:'Filtração',sub:'Cartuchos cenográficos'},
    {x:2.80,z:-12.29,id:'liofilizador',titulo:'Liofilização',sub:'Câmara ilustrativa'},
    {x:2.80,z:-13.99,id:'controle',titulo:'Controle de qualidade',sub:'Bandeja ilustrativa'},
    {x:0,z:-14.35,id:'frio',titulo:'Câmara fria',sub:'Vitrine didática fechada'},
  ];
  for(const {x,z,id,titulo,sub} of exposicoes){
    const g=add(internos,grupo(titulo),x,0,z);
    g.rotation.y=x===0?0:-Math.sign(x)*Math.PI/2;
    peca(g,1.34,.49,.73,0,.25,0,'madeiraClara',pinho,true);
    peca(g,1.425,.046,.80,0,.512,0,'pedraVinicola',marfim);
    peca(g,1.31,.024,.733,0,.080,0,'inoxEscuro',ferro);
    painel(g,1.22,.207,0,.221,.374,titulo,sub);
    const o=kit.dispositivo(g,id);
    const visor=kit.painel(g,0,.667,.424,.322,.114,'VITRINE DIDÁTICA');
    const interagir=kit.botao(g,.527,.679,.445,0x9bbda0,'Inspecionar · '+titulo,.121);
    const sinal=kit.por(g,'esfera',-.554,.674,.446,.063,.058,.026,ledOff);
    sinal.name='Indicador da vitrine · '+titulo;
    const recuo=id==='purificacao'?1.61:id==='liofilizador'?1.26:1.12;
    registro(interagir,'demonstrarFarmacia',id,
      x===0?.49:x-Math.sign(x)*recuo,x===0?z+1.54:z+(x<0?-.37:.37),'Inspecionar '+titulo);
    pecasExpostas.set(id,{o,visor,interagir,sinal,v:0,ultimo:''});
    // Side displays reserve the full visible sweep of the doors. The main corridor is >2 m wide.
    if(id==='frio')ob(fixos,.0,z+.402,1.44,1.61);
    else if(id==='purificacao')ob(fixos,x+.480,z,1.54,1.48);
    else if(id==='liofilizador')ob(fixos,x-.253,z,1.378,1.48);
    else if(id==='controle')ob(fixos,x-.167,z,1.18,1.48);
    else ob(fixos,x+.167,z,1.18,1.48);
  }

  const paineis=add(raiz,grupo('Decoração da farmácia · Painéis'),0,0,0);
  for(const [i,[titulo,sub]] of murais.entries()){
    const x=i===0?-4.308:i===1?4.308:0;
    const z=i===2?fundo+.11:-11.70;
    const rot=i===0?Math.PI/2:i===1?-Math.PI/2:0;
    painel(paineis,1.85,.44,x,2.40,z,titulo,sub,rot);
  }
  const plantas=add(raiz,grupo('Decoração da farmácia · Plantas'),0,0,0);
  for(const [x,z] of [[-3.60,-8.16],[3.59,-8.18],[-3.97,-14.44],[3.97,-14.44]]){
    add(plantas,cilindro(.27,.21,.39,'ceramica',0xba8c65,10),x,.20,z);
    add(plantas,cilindro(.258,.258,.018,'pintura',0x61503e,10),x,.39,z);
    for(let i=0;i<5;i++){
      const a=i*2.399,y=.49+(i%3)*.13;
      const folha=add(plantas,esfera(.186,'pintura',i%2 ? salvia : 0x739468,8),
        x+Math.cos(a)*.13,y+.14,z+Math.sin(a)*.13);
      folha.scale.set(.62,1.35,.79);
      folha.rotation.set(Math.sin(a)*.19,a,Math.cos(a)*.27);
      folha.castShadow=false;
    }
    ob(plantasColisao,x,z,.62,.62);
  }
  const vitrine=add(internos,grupo('Decoração da farmácia · Vitrine'),-2.42,0,-10.65);
  vitrine.rotation.y=Math.PI/2;
  peca(vitrine,1.21,.73,.52,0,.365,0,'madeiraClara',pinho,true);
  peca(vitrine,1.24,.034,.53,0,1.13,0,'madeiraClara',pinho);
  janela(vitrine,1.19,.386,0,.933,.273);
  peca(vitrine,1.16,.386,.043,0,.931,-.258,'pintura',salvia);
  for(const x of [-.56,.56]) peca(vitrine,.034,.396,.54,x,.93,0,'inoxEscuro',ferro);
  kit.produtos(vitrine,[[-.401,.749,.023,.834,0],[-.165,.749,.035,.891,2],[.078,.749,.031,.905,6],[.330,.749,.018,.819,3]],'Amostras da vitrine');
  painel(vitrine,.96,.145,0,.524,.266,'EMBALAGENS','EXPOSIÇÃO ILUSTRATIVA');
  ob(vitrineColisao,-2.42,-10.65,.56,1.25);

  let ultimaChave='',tAnterior=null,estadoUltimo=null;
  function atualizarPaineis(){
    const atual=s.farmacia??{},casos=Object.values(atual.lotes??{});
    const obs=casos.filter(l=>l.fase==='observacao').length,ql=casos.filter(l=>l.fase==='qualidade').length;
    const fila=casos.filter(l=>l.fase==='fila').length;
    const instalados=[...pecasExpostas.keys()].map(id=>+Boolean(atual.equipamentos?.[id])).join('');
    const assinatura=[obs,ql,fila,instalados,mostrando,feedbackCaixa>.08].join('|');
    if(estadoUltimo===assinatura)return;
    estadoUltimo=assinatura;
    const statusCaixa=feedbackCaixa>.08?'Consulta solicitada':fila?'Fila no acervo':'Atendimento da galeria';
    caixaDetalhe.tela.exibir(statusCaixa,casos.length===1?'1 caso didático no painel':casos.length+' casos didáticos no painel',feedbackCaixa>.08?'ativo':'normal');
    let i=0;
    for(const [id,b] of pecasExpostas){
      const ligado=instalados[i++]==='1',ativo=ligado&&((obs>0&&id==='biorreator')||(ql>0&&id==='controle'));
      b.ativo=ativo;
      const aberto=mostrando===id;
      b.visor.exibir(aberto?'Inspeção aberta':ativo?'Indicador ativo':ligado?'Modelo instalado':'Em exposição',
        'Toque para alternar a vista',aberto?'aberto':ativo?'ativo':'normal');
      b.sinal.material=aberto||ativo||ligado?ledOn:ledOff;
    }
  }
  function sincronizar(){
    purificador.sincronizar(s.infraestrutura?.purificadorFarmacia);
    const dec=s.farmacia?.decoracoes??{};
    const chave=[Boolean(dec.paineis),Boolean(dec.plantas),Boolean(dec.vitrine)].join(':');
    if(chave!==ultimaChave){
      ultimaChave=chave;
      paineis.visible=Boolean(dec.paineis);
      plantas.visible=Boolean(dec.plantas);
      vitrine.visible=Boolean(dec.vitrine);
      colisoes.length=0;
      colisoes.push(...fixos);
      if(plantas.visible)colisoes.push(...plantasColisao);
      if(vitrine.visible)colisoes.push(...vitrineColisao);
    }
    atualizarPaineis();
  }
  function acionar(item){
    const id=item?.equipamento??item;
    if(item?.acao==='abrirFarmacia'&&id==='caixa'){
      feedbackCaixa=1;caixaDetalhe.atualizar(1,tAnterior??0);atualizarPaineis();return true;
    }
    if(item?.acao==='abrirFarmacia'&&id==='catalogo')return true;
    if(!pecasExpostas.has(id)||item?.acao&&item.acao!=='demonstrarFarmacia')return false;
    mostrando=mostrando===id?null:id;
    const b=pecasExpostas.get(id);
    b.interagir.position.z=b.interagir.userData.zOriginal-.013;
    atualizarPaineis();return true;
  }
  sincronizar();
  return {
    raiz,colisoes,botoes,acionar,sincronizar,
    detalhes(mostrar){internos.visible=mostrar;},
    tick(anim){
      if(!anim?.camera)return;
      const p=anim.camera.position,t=anim.t??0;
      raiz.visible=(p.x-centro)**2+(p.z+11.4)**2<34**2;
      const dt=Math.max(0,Math.min(.10,anim.dt??(tAnterior==null?0:t-tAnterior)));
      tAnterior=t;
      if(!raiz.visible||!internos.visible)return;
      if(feedbackCaixa>.002){
        feedbackCaixa=Math.max(0,feedbackCaixa-dt*1.37);
        caixaDetalhe.atualizar(feedbackCaixa,t);
        if(feedbackCaixa<=.08)atualizarPaineis();
      }
      for(const [id,b] of pecasExpostas){
        const alvo=mostrando===id?1:0;
        if(Math.abs(b.v-alvo)>.001||b.ativo){
          b.v=THREE.MathUtils.lerp(b.v,alvo,1-Math.exp(-7.5*dt));
          if(Math.abs(b.v-alvo)<.002)b.v=alvo;
          b.o.atualizar(b.v,t,b.ativo);
          b.sinal.scale.set(.063*(b.ativo?1+.12*Math.sin(t*4):1),.058,.026);
        }
        const z=b.interagir.userData.zOriginal;
        if(b.interagir.position.z!==z)b.interagir.position.z=Math.min(z,b.interagir.position.z+dt*.085);
      }
    },
    dispose(){
      const geo=new Set(), mats=new Set([vidro,glase,luz,ledOn,ledOff,pinturaInst]);
      raiz.traverse(o=>{
        if(o.isInstancedMesh) o.dispose();
        if(o.geometry) geo.add(o.geometry);
        if(o.material&&!o.userData.matKey) mats.add(o.material);
      });
      geo.forEach(g=>g.dispose());
      mats.forEach(m=>{m.map?.dispose();m.dispose();});
      raiz.removeFromParent();
    },
  };
}
