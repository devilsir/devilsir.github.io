import {THREE as T} from './three-atlas.js';
import {V,grupo,pin,s,mix,aparecer,camera,faixas} from './formas.js';
import {prepararCorpo,corpo,vulva,mamas,rotVulva,rotMamas,lobulo,rotLobulo} from './corpos.js';
import {pelve,tagsPelve,tagsBaixo,tagsCanais,tagsDuctos} from './pelve.js';
import {eixoPeniano,transversal,tagsCorte,estado,anatomiaMasculina} from './masculino.js';
import {gestacao} from './gestacao.js';

import {extras,doCiclo,dosGametas,roteiros} from './sistemas.js';

export const catalogo={
  f:[
    ['corpo','Corpo feminino','corpo',['Frente','Costas','Por dentro']],
    ['vulva','Vulva e períneo','folha',['Externa','Glândulas','Canais','Ductos']],
    ['pelve','Órgãos pélvicos','utero',['Reprodutor','Canais','Conjunto']],
    ['mamas','Mamas','mama',['Glândula','Superfície','Ambas','Lóbulo']],
    doCiclo,
    ['ovulacao','Ovulação','ovo',['Ovário','Pelve'],22],
    ['gestacao','Gestação','feto',['Em corte','No corpo','Abdômen'],32]
  ],
  m:[
    ['corpo','Corpo masculino','corpo',['Frente','Costas','Por dentro']],
    ['genitais','Genitais externos','folha',['Anterior','Períneo','Posterior']],
    ['interno','Órgãos reprodutores','rede',['Anterior','Lateral']],
    dosGametas,
    ['erecao','Ereção e circulação','pulso',['Longitudinal','Transversal','Superfície'],18]
  ]
};

const etapas={
  menstrual:roteiros.menstrual,espermatozoides:roteiros.espermatozoides,
  ovulacao:[
    [0,'Crescimento folicular','O FSH estimula o crescimento de folículos. Um deles costuma se tornar dominante e contém o ovócito.'],
    [.23,'Pico de LH','O aumento do hormônio luteinizante desencadeia a maturação final do ovócito e a ruptura do folículo.'],
    [.365,'Liberação do ovócito','O ovócito secundário sai do ovário cercado pela zona pelúcida e por células da corona radiata. Ele está ampliado na animação.'],
    [.50,'Captação pelas fímbrias','As fímbrias ajudam a conduzir o ovócito à abertura do infundíbulo. A tuba não está colada ao ovário.'],
    [.66,'Transporte pela tuba','Cílios e contrações da tuba ajudam no transporte em direção ao útero. A ampola é o local mais comum de fecundação.'],
    [.865,'Corpo lúteo','O folículo rompido origina o corpo lúteo, que secreta progesterona. Sem gestação, ele regride. A ovulação por si só não inicia uma gravidez.']
  ],
  gestacao:[
    [0,'Início da gestação','Após a fecundação e a implantação no endométrio, o embrião se desenvolve. As semanas são contadas desde o início da última menstruação.'],
    [2.5/36,'Desenvolvimento embrionário','O sistema nervoso, o coração e os brotos dos membros se desenvolvem. A vesícula vitelínica auxilia o embrião nessa fase inicial.'],
    [6.3/36,'Início do período fetal','Os principais órgãos já começaram a se formar. O cordão liga o feto à placenta, onde ocorrem trocas com o organismo materno.'],
    [10/36,'Segundo trimestre','O útero se expande para além da pelve. O líquido amniótico amortece impactos e permite os movimentos do feto.'],
    [16/36,'Crescimento e movimento','O feto ganha massa e movimenta os membros. A veia umbilical leva sangue rico em oxigênio ao feto. As duas artérias o levam à placenta.'],
    [24/36,'Terceiro trimestre','Pulmões e cérebro continuam amadurecendo. Esta animação mostra uma possível mudança de posição, que varia entre gestações.'],
    [33/36,'Próximo ao nascimento','Nesta representação, a cabeça está voltada para o colo do útero. A duração da gestação e a posição fetal variam.']
  ],
  erecao:[
    [0,'Estado flácido','O músculo liso dos corpos cavernosos mantém os espaços sinusoidais pouco distendidos. O sangue entra e sai continuamente.'],
    [.105,'Vasodilatação','Sinais nervosos favorecem a liberação de óxido nítrico. O músculo liso relaxa e aumenta a entrada de sangue pelas artérias cavernosas.'],
    [.265,'Expansão dos sinusoides','Os espaços vasculares se enchem e se expandem. Os dois corpos cavernosos aumentam de volume e o pênis se eleva.'],
    [.48,'Redução da drenagem venosa','A expansão comprime vênulas contra a túnica albugínea, reduzindo a saída de sangue e ajudando a manter a rigidez.'],
    [.625,'Manutenção da ereção','O corpo esponjoso também recebe mais sangue, mas mantém pressão menor que os corpos cavernosos. A uretra permanece permeável.'],
    [.735,'Detumescência','Com a contração do músculo liso, a entrada arterial diminui. As vênulas voltam a drenar o sangue e o tecido retorna ao estado flácido.']
  ]
};
const descricoes={
  corpo:['Anatomia de superfície','Gire o corpo e aproxime a região de interesse. Selecione “Por dentro” para localizar as estruturas reprodutivas.'],
  vulva:['Anatomia externa','A vulva inclui os lábios, o clitóris e o vestíbulo. O óstio da uretra fica entre a glande do clitóris e a entrada da vagina. O ânus pertence ao sistema digestório.'],
  glandulas:['Glândulas e tecido erétil','Os ductos parauretrais se abrem junto ao meato uretral. Os ductos das glândulas vestibulares maiores chegam ao vestíbulo, ao lado do óstio vaginal.'],
  pelve:['Do ovário ao útero','Cada tuba se abre perto de um ovário. Do útero em direção ao ovário, suas regiões são a porção intramural, o istmo, a ampola e o infundíbulo com fímbrias.'],
  canais:['Três vias distintas','Na frente, a uretra leva a urina da bexiga ao exterior. A vagina se comunica com o útero pelo canal cervical. Atrás, o reto termina no canal anal.'],
  conjunto:['Relações na pelve','O útero fica entre a bexiga e o reto. A posição e a inclinação dos órgãos variam conforme a anatomia e o enchimento da bexiga.'],
  mamas:['Da glândula ao mamilo','Durante a lactação, os alvéolos dos lóbulos produzem leite. Pequenos ductos convergem em ductos lactíferos, que se abrem no mamilo.'],
  lobulo:['Lóbulo em lactação','O alvéolo em corte mostra as células que produzem o leite. A ocitocina estimula a contração das células mioepiteliais, que impulsionam o leite para os ductos.'],
  ductos:['Aberturas no vestíbulo','Na vista inferior, os ductos de Skene desembocam perto da abertura da uretra. Os de Bartholin se abrem lateralmente na parte posterior do vestíbulo vaginal.'],
  superficie:['Estruturas da mama','A aréola circunda o mamilo. Sob a pele, as mamas contêm tecido glandular, gordura e tecido conjuntivo e se apoiam sobre a região peitoral.'],
  perineo:['Vista inferior','O períneo se estende entre a região púbica e o cóccix. Nesta vista, o ânus está acima do escroto na tela. As duas estruturas pertencem a sistemas diferentes.'],
  gluteos:['Vista posterior','O sulco interglúteo separa as duas nádegas. Na vista inferior, você pode observar a relação entre o ânus, o períneo e a genitália externa.'],
  relacoes:['Estruturas internas','A transparência da pele permite localizar os órgãos no corpo. Toque em uma estrutura para identificá-la ou escolha outra vista para examiná-la de perto.'],
  genitais:['Anatomia externa','A glande é a extremidade do pênis. O escroto abriga os testículos. A uretra percorre o corpo esponjoso até o meato uretral.'],
  interno:['Caminho dos espermatozoides','Formados nos túbulos seminíferos, os espermatozoides amadurecem no epidídimo. Seguem pelos ductos deferentes e ejaculatórios até a uretra.']
};
export function explicacao(id,m,t){
  const lista=etapas[id];
  if(lista){
    const parte=faixas(t,lista);
    return {lista,i:lista.indexOf(parte),titulo:parte[1],texto:parte[2]};
  }
  let k=id;
  if(id==='corpo'&&m===2)k='relacoes';
  if(id==='genitais'&&m!==0)k=m===1?'perineo':'gluteos';
  if((id==='pelve'&&m===1)||(id==='vulva'&&m===2))k='canais';
  if(id==='vulva'&&m===3)k='ductos';
  if(id==='mamas'&&m===3)k='lobulo';
  if(id==='vulva'&&m===1)k='glandulas';
  if(id==='pelve'&&m===2)k='conjunto';
  if(id==='mamas'&&m===1)k='superficie';
  const [titulo,texto]=descricoes[k];return {titulo,texto};
}

const camBaixo=camera([0,834,48],[.61,-1,.49],100,149);
const camCanal=camera([0,890,30],[1,-.01,.09],202,188);
const camPelve=camera([0,894,17],[.057,.095,1],206,293);
const camVulva=camera([0,824,29],[0,-1,-.32],163,169,[0,-.32,1]);
const internoTags=[pin('Bexiga',[0,928,53]),pin('Ducto deferente',[-48,920,72],-1),
  pin('Próstata',[0,882,44]),pin('Epidídimo',[32,842,82]),pin('Testículo',[20,817,94]),
  pin('Glande',[0,797,113],-1),pin('Corpos cavernosos',[0,831,118],-1)];
export async function montar(g,sexo,id){
  if(id==='menstrual'||id==='espermatozoides')return extras[id](g);
  const fem=sexo==='f';
  let viver,mesmoPalco,animar=()=>{},cameraAtual=()=>camPelve,marcas=()=>[],modo=0,altera=()=>{};
  if(['corpo','vulva','mamas','genitais','erecao','gestacao'].includes(id))await prepararCorpo();
  if(id==='corpo'||id==='genitais'){
    const base=corpo(g,fem).raiz,fora=grupo(g),dentro=grupo(g);
    if(fem){
      vulva(fora);mamas(dentro);const inF=pelve(dentro);inF.mostra('completo');
    }else{
      eixoPeniano(fora).anima(0,'superficie');
      if(id==='corpo')await anatomiaMasculina(dentro);
    }
    altera=m=>{
      const vis=m===2&&id==='corpo';
      aparecer(base,vis?.15:1);dentro.visible=vis;fora.visible=!vis;
    };
    if(id==='corpo'){
      cameraAtual=()=>modo===2?(fem?camera([0,1050,65],[.10,.025,1],667,546):camera([0,877,62],[.14,.04,1],346,465)):camera([0,846,38],modo===1?[-.16,.04,-1]:[.115,.03,1],1830,790);
      marcas=()=>modo===1?[pin('Região glútea',[47,890,-81],-1)]:fem?[pin('Mamas',[-76,1204,200],-1),pin(modo===2?'Útero':'Vulva',[0,modo===2?945:818,modo===2?23:79])]:[pin(modo===2?'Bexiga':'Pênis',[0,modo===2?913:826,modo===2?53:126],-1),pin(modo===2?'Testículo':'Escroto',[25,818,96])];
    }else{
      cameraAtual=()=>[camera([0,824,97],[.14,-.02,1],171,197),camera([0,826,19],[0,-1,-.34],190,176,[0,0,-1]),camera([0,885,-58],[0,-.03,-1],419,484)][modo];
      marcas=()=>[[pin('Pênis',[0,830,126],-1),pin('Escroto',[25,818,94]),pin('Glande',[0,795,124],-1)],[pin('Ânus',[0,841,-41]),pin('Períneo',[0,820,21],-1),pin('Escroto',[13,798,83])],[pin('Sulco interglúteo',[0,901,-65]),pin('Região glútea',[64,868,-86],-1)]][modo];
    }
  }
  if(id==='vulva'||id==='pelve'){
    const ext=grupo(g);
    if(id==='vulva'){corpo(ext,true);vulva(ext)}
    const pel=pelve(g);
    altera=m=>{
      let externo=m===0&&id==='vulva';
      ext.visible=externo;pel.raiz.visible=!externo;
      pel.mostra(id==='vulva'?['reprodutor','glandulas','canais','ductos'][m]:['reprodutor','canais','completo'][m]);
    };
    cameraAtual=()=>id==='vulva'?[camVulva,camBaixo,camCanal,camera([0,818,44],[0,-1,.19],65,88,[0,.19,1])][modo]:[camPelve,camCanal,camera([0,905,25],[.93,.21,.83],217,307)][modo];
    marcas=()=>id==='vulva'?[rotVulva,tagsBaixo,tagsCanais,tagsDuctos][modo]:[tagsPelve,tagsCanais,[pin('Útero',[0,948,15],-1),pin('Bexiga',[0,883,77],-1),pin('Reto',[0,880,-30]),pin('Uretra',[0,845,63],-1),pin('Vagina',[0,837,27])]][modo];
  }
  if(id==='mamas'){
    const base=corpo(g,true).raiz,ma=mamas(g),lo=lobulo(g);
    viver=t=>{if(modo===3)lo.userData.viver(t)};mesmoPalco=(a,b)=>a!==3&&b!==3;
    altera=m=>{aparecer(base,m===1?1:m===2?.14:0);ma.visible=m===0||m===2;lo.visible=m===3;ma.children[0].visible=m===2};
    cameraAtual=()=>modo===3?camera([0,-1,1],[.09,.08,1],57,76):modo===0?camera([76,1203,147],[.51,.2,1],190,239):camera([0,1212,133],[.09,.04,1],290,425);
    marcas=()=>modo===3?rotLobulo:modo===0?rotMamas:modo===1?[pin('Aréola',[-86,1210,191],-1),pin('Mamilo',[76,1204,204])]:[pin('Lóbulos',[-107,1239,154],-1),pin('Ductos lactíferos',[92,1220,170]),pin('Tecido adiposo',[99,1154,140]),pin('Mamilo',[-76,1204,202],-1)];
  }
  if(id==='ovulacao'){
    const pel=pelve(g,true);
    altera=m=>pel.mostra(m===1?'reprodutor':'foco');
    animar=t=>pel.atualiza(t);mesmoPalco=()=>true;
    cameraAtual=()=>modo?camera([0,933,25],[0,.04,1],117,285):camera([66,951,26],[0,.07,1],65,97);
    marcas=t=>modo?[pin('Útero',[0,936,20],-1),pin('Ovário esquerdo',[60,941,28]),pin('Ovócito',pel.ovo.position)]:[
      pin('Ampola',[66,965,20],-1),pin('Fímbrias',[84,948,31]),pin('Ovário',[54,940,27],-1),
      pin(t<.48?'Folículo dominante':'Corpo lúteo',[69,944,30],-1),pin('Ovócito ampliado',pel.ovo.position)];
  }
  if(id==='gestacao'){
    const base=corpo(g,true,true);const externo=vulva(g);const u=gestacao(g);
    altera=m=>{aparecer(base.raiz,m===0?0:m===1?.14:1);externo.visible=m===2;u.raiz.visible=m!==2};
    viver=t=>{if(modo!==2)u.viver(t)};
    animar=t=>{u.anima(t);if(modo)base.barriga(s(t,.095,1))};
    cameraAtual=()=>modo===0?camera(u.centro().add(V(0,-4,0)),[.07,0,1],u.raio()*2.4+21,u.raio()*2.52+65):camera([0,1059,95],modo===1?[.42,.04,1]:[1,.06,.39],669,570);
    marcas=()=>modo===2?[]:u.nomes();
  }
  if(id==='interno'){
    await anatomiaMasculina(g);
    cameraAtual=()=>camera([0,872,56],modo?[1,.06,.17]:[.25,.03,1],227,245);
    marcas=()=>modo?[pin('Bexiga',[0,922,60],-1),pin('Vesícula seminal',[18,908,17]),pin('Próstata',[0,882,44]),pin('Uretra',[0,863,45],-1),pin('Testículo',[26,816,85])]:internoTags;
  }
  if(id==='erecao'){
    const p=eixoPeniano(g),sec=transversal(g),base=corpo(g,false);
    altera=m=>{sec.raiz.visible=m===1;p.raiz.visible=m!==1;base.raiz.visible=m===2};
    animar=t=>{if(modo===1)sec.anima(t);else p.anima(t,modo===2?'superficie':'corte')};
    cameraAtual=()=>[camera([0,849,128],[1,.06,.17],169,284),camera([0,0,0],[0,0,1],43,61),camera([0,849,148],[.84,.06,.64],214,286)][modo];
    marcas=t=>{
      const a=p.amplia();
      if(modo===1)return tagsCorte.map(k=>pin(k.nome,V(...k.p).multiplyScalar(.78+.30*estado(t).volume),k.lado));
      if(modo===2)return [pin('Glande',p.pos(.927,9,0),-1),pin('Corpo do pênis',p.pos(.46,10,0)),pin('Escroto',[30,815,83])];
      return [pin('Glande',p.pos(.945,6,0),-1),pin('Sinusoides',p.pos(.655,7*a,6.1*a),-1),pin('Uretra',p.pos(.53,1,-6.9*a),estado(t).volume>.48?-1:1),pin('Veia dorsal',p.pos(.19,4,10.5*a)),pin('Artéria cavernosa',p.pos(.29,8*a,3.6*a),estado(t).volume>.48?1:-1),pin('Corpo esponjoso',p.pos(.15,2,-10*a))];
    };
  }
  return {mudar:m=>{modo=m;altera(m)},animar,cameraAtual,marcas,viver,mesmoPalco};
}
