// Opções e pintura do Aprendiz extraídas do script.js nativo do Raio Atômico.
// O catálogo carrega apenas a arte; mapa, estado e saves não são inicializados.
const TILE = 16;
const PLAYER_SPRITE_DENSITY = 4;
const PLAYER_SPRITE_SIZE = TILE*PLAYER_SPRITE_DENSITY;
const ACCESSORY_COLORS = {
  gold:['Dourado','#dfb575'],ivory:['Marfim','#f0d9ad'],coral:['Coral','#ef9e85'],
  lilac:['Lilás','#c7a6cc'],mint:['Menta','#a7c8a8'],leather:['Couro','#684939'],
  plum:['Ameixa','#894968'],pine:['Pinheiro','#537965'],ink:['Grafite','#4e4656']
};

const CHARACTER_OPTIONS = {
  skin:{label:'Tom de pele',group:'look',palette:true,choices:{
    porcelain:['Porcelana','#fae2cf'],peach:['Pêssego','#f3c5a0'],honey:['Mel','#e8ad7e'],
    golden:['Dourada','#d39a68'],bronze:['Bronze','#b87753'],copper:['Cobre','#a26849'],
    umber:['Castanha','#8b563e'],ebony:['Ébano','#653c31']
  }},
  haircut:{label:'Penteado',group:'look',choices:{
    cropped:['Curto'],wavy:['Ondulado'],coils:['Crespo'],bob:['Chanel'],long:['Comprido'],
    tied:['Rabo de cavalo'],bun:['Coque'],braids:['Tranças'],shaved:['Raspado']
  }},
  hair:{label:'Cor do cabelo',group:'look',palette:true,choices:{
    black:['Preto','#2b2732'],brown:['Castanho','#70453b'],copper:['Cobre','#a45237'],
    blond:['Loiro','#dbb466'],silver:['Prateado','#d7caca'],plum:['Ameixa','#79506e'],
    wine:['Vinho','#b65167'],sage:['Sálvia','#78916f'],pink:['Rosa queimado','#c0848b']
  }},
  face:{label:'Detalhe do rosto',group:'look',choices:{
    none:['Nenhum'],freckles:['Sardas'],bandage:['Curativo'],beard:['Barba curta'],paint:['Pintura nas bochechas']
  }},
  uniform:{label:'Corte do uniforme',group:'outfit',choices:{
    classic:['Uniforme do campus'],lab:['Jaleco'],jacket:['Jaqueta de campo'],apron:['Avental do viveiro'],
    vest:['Colete de expedição'],hoodie:['Moletom com capuz'],raincoat:['Capa de chuva'],
    coveralls:['Macacão de manutenção'],cardigan:['Cardigã do arquivo'],tunic:['Túnica do observatório']
  }},
  coat:{label:'Cor do uniforme',group:'outfit',palette:true,choices:{
    moss:['Musgo','#98b27c'],cream:['Creme','#ddc7a2'],brick:['Terracota','#d78365'],
    plum:['Ameixa','#bf8eae'],amber:['Âmbar','#e0aa60'],coast:['Petróleo','#78aead'],
    burgundy:['Bordô','#a65764'],olive:['Oliva','#84875b'],ink:['Grafite','#60616d']
  }},
  pants:{label:'Cor da calça',group:'outfit',palette:true,choices:{
    slate:['Chumbo','#53546a'],sand:['Areia','#ba9472'],earth:['Terra','#785750'],
    pine:['Pinheiro','#5d7763'],berry:['Amora','#79566d']
  }},
  trim:{label:'Cor dos detalhes',group:'outfit',palette:true,choices:{
    gold:['Dourado','#dfb575'],ivory:['Marfim','#f0d9ad'],coral:['Coral','#ef9e85'],
    lilac:['Lilás','#c7a6cc'],mint:['Menta','#a7c8a8']
  }},
  hat:{label:'Chapéu ou adereço',group:'accessories',choices:{
    none:['Nenhum'],beret:['Boina'],cap:['Boné'],sunhat:['Chapéu de palha'],beanie:['Gorro'],
    bucket:['Chapéu de pescador'],headband:['Faixa de cabelo'],clip:['Presilha de estrela']
  }},
  hatColor:{label:'Cor do chapéu ou adereço',group:'accessories',item:'hat',palette:true,choices:ACCESSORY_COLORS},
  accessory:{label:'Acessório',group:'accessories',choices:{
    none:['Nenhum'],scarf:['Lenço'],glasses:['Óculos retangulares'],round:['Óculos redondos'],
    badge:['Broche de átomo'],earring:['Brinco'],goggles:['Óculos de proteção'],
    headphones:['Fones abafadores'],pendant:['Pingente de cristal'],bowtie:['Gravata borboleta']
  }},
  accessoryColor:{label:'Cor do acessório',group:'accessories',item:'accessory',palette:true,choices:ACCESSORY_COLORS},
  bag:{label:'Bolsa ou equipamento',group:'accessories',choices:{
    none:['Nenhum'],backpack:['Mochila'],satchel:['Bolsa a tiracolo'],kit:['Estojo de campo'],
    toolbox:['Maleta de ferramentas'],tube:['Porta-mapas']
  }},
  bagColor:{label:'Cor da bolsa ou equipamento',group:'accessories',item:'bag',palette:true,choices:ACCESSORY_COLORS},
  background:{label:'Origem',group:'story',choices:{
    laboratory:['Aprendiz do Laboratório','Você ajudava Lina a catalogar as cápsulas da exposição. Na véspera, voltou para buscar as fichas que ficaram na bancada. Foi quando o campus apagou.'],
    garden:['Voluntariado no Viveiro','Você cultivava com Rosa as plantas que seriam usadas na exposição. Ao fechar a última estufa, viu um clarão na crista e seguiu para o laboratório.'],
    archive:['Pesquisa no Arquivo','Você passava as tardes com Dona Célia, refazendo as rotas nos mapas antigos. Na noite do apagão, as anotações levaram você até o Laboratório Central.'],
    visitor:['Visita à Exposição','Você chegou na véspera para ajudar a montar a exposição. Já tinha combinado de encontrar Dalton no laboratório quando a energia caiu.'],
    workshop:['Oficina de Manutenção','Bento pediu ajuda para trocar a fiação da bancada antes da exposição. Você foi entregar a caixa de ferramentas quando o rádio chamou pela primeira vez.'],
    boat:['Travessia da Balsa','Você ajudava Noa a anotar as marcas de nível do pântano. Quando o farol da balsa se apagou, o último brilho da noite apontava para o laboratório.'],
    stars:['Observação da Crista','Você esperava pela primeira estrela no mirante. Em vez dela, viu um clarão vindo da cúpula e desceu para contar a Dalton.']
  }}
};
const CHARACTER_NAME_LIMIT = 24;
const CHARACTER_BIO_LIMIT = 180;
const DEFAULT_CHARACTER = Object.freeze({
  name:'Aprendiz',skin:'porcelain',haircut:'cropped',hair:'black',face:'none',uniform:'classic',
  coat:'moss',pants:'slate',trim:'gold',hat:'none',hatColor:'gold',accessory:'none',accessoryColor:'gold',
  bag:'none',bagColor:'leather',background:'laboratory',bio:''
});

const playerSpriteCanvas = document.createElement('canvas');
playerSpriteCanvas.width = PLAYER_SPRITE_SIZE;
playerSpriteCanvas.height = PLAYER_SPRITE_SIZE;
const playerSpriteCtx = playerSpriteCanvas.getContext('2d');

function playerSpriteRect(x,y,width,height,color){
  const density = PLAYER_SPRITE_DENSITY;
  playerSpriteCtx.fillStyle = color;
  playerSpriteCtx.fillRect(x*density,y*density,width*density,height*density);
}

function characterColor(character,key){
  return CHARACTER_OPTIONS[key].choices[character[key]][1];
}

function paintCharacterOutfit(character,side,back,trim){
  const coat = characterColor(character,'coat');
  const dark = '#44353c';
  playerSpriteRect(4,8,8,5,coat);
  playerSpriteRect(3,9,1,3,coat);
  playerSpriteRect(12,9,1,3,coat);
  switch(character.uniform){
    case 'classic':
      playerSpriteRect(7,8,2,1,trim);
      playerSpriteRect(4,12.5,8,.25,'#31233455');
      if(!back) playerSpriteRect(9.25,9.75,1.5,.25,trim);
      break;
    case 'lab':
      playerSpriteRect(4,13,8,1,coat);
      if(!back){
        playerSpriteRect(7,8,2,6,dark);
        playerSpriteRect(9,10,2,1,trim);
        playerSpriteRect(9,10.75,2,.25,'#3a293b88');
        playerSpriteRect(7.25,9.75,.25,3,'#eec8a299');
      }
      break;
    case 'jacket':
      playerSpriteRect(4,12,8,1,dark);
      playerSpriteRect(3,10,1,2,trim);
      playerSpriteRect(12,10,1,2,trim);
      if(!back){
        playerSpriteRect(7,8,1,4,trim);
        playerSpriteRect(7.25,8.25,.5,1,'#44353c');
        playerSpriteRect(9,10.75,2,.25,trim);
        playerSpriteRect(5,10.75,1.5,.25,trim);
      }
      break;
    case 'apron':
      playerSpriteRect(5,8,1,2,trim);
      playerSpriteRect(10,8,1,2,trim);
      playerSpriteRect(5,10,6,4,back ? coat : trim);
      playerSpriteRect(7,11,2,1,dark);
      playerSpriteRect(6,12.75,4,.25,'#563a45aa');
      playerSpriteRect(5.5,10.5,.25,2.75,'#fff0c880');
      break;
    case 'vest':
      playerSpriteRect(3,9,2,3,dark);
      playerSpriteRect(11,9,2,3,dark);
      playerSpriteRect(5,11,6,1,trim);
      if(!back) playerSpriteRect(7,8,2,5,dark);
      break;
    case 'hoodie':
      playerSpriteRect(5,8,6,2,trim);
      if(!back){
        playerSpriteRect(6,11,4,1,dark);
        playerSpriteRect(7,9,.25,1.5,'#f0d9ad');
        playerSpriteRect(8.75,9,.25,1.25,'#f0d9ad');
      }
      break;
    case 'raincoat':
      playerSpriteRect(3.5,9,9,4.75,coat);
      playerSpriteRect(3.25,12.5,9.5,1.5,coat);
      playerSpriteRect(5,8,6,1,trim);
      playerSpriteRect(3.5,13.25,9,.5,trim);
      if(!back){
        playerSpriteRect(7.5,8.5,.5,4.75,dark);
        for(const y of [9.5,10.75,12]) playerSpriteRect(7.75,y,.5,.5,trim);
      }
      break;
    case 'coveralls':
      playerSpriteRect(5,8,1,3,trim);
      playerSpriteRect(10,8,1,3,trim);
      playerSpriteRect(5,10,6,3,trim);
      playerSpriteRect(5,13,2.25,1.5,coat);
      playerSpriteRect(8.75,13,2.25,1.5,coat);
      if(!back){
        playerSpriteRect(5.25,9.25,.5,.5,dark);
        playerSpriteRect(10.25,9.25,.5,.5,dark);
        playerSpriteRect(7,11,2,.25,dark);
        playerSpriteRect(7.25,11.75,1.5,.25,'#f0d9ad');
      }
      break;
    case 'cardigan':
      playerSpriteRect(4,12,8,1,trim);
      playerSpriteRect(3,11.5,1,.75,trim);
      playerSpriteRect(12,11.5,1,.75,trim);
      if(!back){
        playerSpriteRect(7,8,2,1.75,trim);
        playerSpriteRect(7.75,9.75,.5,2.25,dark);
        for(const y of [10,10.75,11.5]) playerSpriteRect(7.75,y,.5,.25,'#e7b788');
      }
      break;
    case 'tunic':
      playerSpriteRect(4,11.5,8,2.5,coat);
      playerSpriteRect(4,13.25,8,.5,trim);
      playerSpriteRect(5.5,8,5,1.25,trim);
      playerSpriteRect(3,10.5,1,.5,trim);
      playerSpriteRect(12,10.5,1,.5,trim);
      if(!back){
        playerSpriteRect(7.75,9.5,.5,1.75,trim);
        playerSpriteRect(7.25,10,.5,.5,trim);
        playerSpriteRect(8.25,10,.5,.5,trim);
      }
      break;
  }
}

function paintCharacterGear(character,side,back){
  const bag = characterColor(character,'bagColor');
  const accent = characterColor(character,'accessoryColor');
  const edge = '#49323f';
  const stitch = '#f5d6ad99';
  const strap = side < 0 ? 10 : 5;
  const pocket = side < 0 ? 2.5 : 10.5;
  switch(character.bag){
    case 'backpack':
      playerSpriteRect(back ? 5 : strap,8,back ? 6 : 1,5,bag);
      if(back){
        playerSpriteRect(5.5,8.5,5,.25,stitch);
        playerSpriteRect(5.5,11,5,.5,edge);
        playerSpriteRect(6.25,11.5,3.5,1,bag);
        playerSpriteRect(9.25,11,.5,.75,'#f7e4b0');
        playerSpriteRect(6.5,12.25,3,.25,stitch);
      }else{
        playerSpriteRect(strap+.25,10.25,.5,.75,stitch);
      }
      break;
    case 'satchel':
      playerSpriteRect(strap,8,1,2,bag);
      playerSpriteRect(pocket,10,3.25,3,bag);
      playerSpriteRect(pocket+.25,10.75,2.75,.25,edge);
      playerSpriteRect(pocket+1.25,10.75,.75,.75,'#ead19c');
      playerSpriteRect(pocket+.25,12.5,2.75,.25,stitch);
      break;
    case 'kit':
      playerSpriteRect(4,12,8,1,edge);
      playerSpriteRect(pocket,11,3,3,bag);
      playerSpriteRect(pocket+.25,11.5,2.5,.25,edge);
      playerSpriteRect(pocket+1.25,11.75,.5,.5,stitch);
      break;
    case 'toolbox': {
      const x = side < 0 ? 1 : 10.5;
      playerSpriteRect(x+1.25,10.75,2.5,.75,edge);
      playerSpriteRect(x+1.75,11,.25,.5,stitch);
      playerSpriteRect(x,11.5,4.5,2.75,bag);
      playerSpriteRect(x+.25,12.25,4,.25,edge);
      playerSpriteRect(x+1.75,12,.75,.75,'#e5c18b');
      playerSpriteRect(x+.25,13.75,4,.25,stitch);
      break;
    }
    case 'tube': {
      const x = side < 0 ? 2.75 : 11.25;
      playerSpriteRect(strap,8,1,4,bag);
      playerSpriteRect(x,8.25,1.75,6,bag);
      playerSpriteRect(x-.25,8.25,2.25,.75,edge);
      playerSpriteRect(x-.25,13.5,2.25,.75,edge);
      playerSpriteRect(x+.25,9.5,.25,3.5,stitch);
      break;
    }
  }

  switch(character.accessory){
    case 'scarf': {
      playerSpriteRect(5,8,6,1,accent);
      const end = back || side > 0 ? 5 : 10;
      playerSpriteRect(end,9,1.5,2.25,accent);
      playerSpriteRect(end+.25,10.75,1,.25,edge);
      for(const x of [0,.5,1]) playerSpriteRect(end+x,11.25,.25,.5,accent);
      break;
    }
    case 'badge':
      if(!back){
        playerSpriteRect(9.25,9.25,2,2,edge);
        playerSpriteRect(9.5,10,1.5,.25,accent);
        playerSpriteRect(10,9.5,.25,1.5,accent);
        playerSpriteRect(10.75,9.75,.25,.25,'#fff0c8');
      }
      break;
    case 'pendant':
      if(!back){
        playerSpriteRect(6.5,8,.25,1,'#d9bba1');
        playerSpriteRect(9.25,8,.25,1,'#d9bba1');
        playerSpriteRect(6.75,9,2.5,.25,'#d9bba1');
        playerSpriteRect(7.5,9.25,1,1.5,accent);
        playerSpriteRect(7.75,9.5,.25,.5,'#fff0c8');
      }
      break;
    case 'bowtie':
      if(!back){
        playerSpriteRect(6,8,1.5,1.5,accent);
        playerSpriteRect(8.5,8,1.5,1.5,accent);
        playerSpriteRect(7.5,8.5,1,.75,accent);
        playerSpriteRect(7.75,8.5,.5,.5,stitch);
      }
      break;
  }
}

function paintCharacterHead(character,side,back,blinking,trim){
  const skin = characterColor(character,'skin');
  const hair = characterColor(character,'hair');
  const head = 5+side;
  const end = side > 0 ? head-2 : head+5;
  const haircut = character.haircut;
  if(haircut === 'long'){
    const left = head-1.75;
    const right = head+5.75;
    const strand = back ? 2 : side ? 1.25 : 1.75;
    playerSpriteRect(left,3,strand+.5,7.75,hair);
    playerSpriteRect(left-.5,6,strand+.5,4.25,hair);
    playerSpriteRect(right,3,strand+.5,8.25,hair);
    playerSpriteRect(right+.75,5.75,strand,5,hair);
    playerSpriteRect(right+.25,10.75,strand,1,hair);
  }else if(haircut === 'bob'){
    playerSpriteRect(head-1,5,8,3,hair);
  }
  if(haircut === 'tied') playerSpriteRect(end,4,3,5,hair);
  if(haircut === 'braids'){
    playerSpriteRect(head-1,6,2,4,hair);
    playerSpriteRect(head+5,6,2,4,hair);
  }
  playerSpriteRect(head,2,6,6,skin);
  if(haircut === 'shaved'){
    if(back) playerSpriteRect(head,2,6,2,hair);
  }else{
    playerSpriteRect(head-1,2,8,back ? 5 : 2,hair);
    if(haircut === 'wavy' || haircut === 'coils'){
      playerSpriteRect(head,1,6,2,hair);
      playerSpriteRect(head-1,3,2,2,hair);
      playerSpriteRect(head+5,3,2,2,hair);
    }
    if(haircut === 'coils'){
      playerSpriteRect(head-2,2,2,2,hair);
      playerSpriteRect(head+6,2,2,2,hair);
      playerSpriteRect(head+2,0,3,2,hair);
    }
    if(haircut === 'long'){
      playerSpriteRect(head-.75,1.25,7.5,2.5,hair);
      playerSpriteRect(head+4,3.25,2.25,1,hair);
      playerSpriteRect(head-.75,4.25,.75,3.25,hair);
      if(back) playerSpriteRect(head-.5,4,7,5.25,hair);
      playerSpriteRect(head-1.5,4.5,.25,4,'#f0c99955');
      playerSpriteRect(head+6.5,6,.25,4,'#f0c99955');
    }
    if(haircut === 'bun') playerSpriteRect(head+2,0,4,2,hair);
    if(haircut === 'bob') playerSpriteRect(end+(side > 0 ? 1 : 0),4,2,3,hair);
  }

  if(!back){
    if(!blinking){
      if(side <= 0) playerSpriteRect(head+1,5,1,1,'#28212a');
      if(side >= 0) playerSpriteRect(head+4,5,1,1,'#28212a');
    }
    switch(character.face){
      case 'freckles': {
        const shade = character.skin === 'ebony' ? '#bd8061' : '#804b3e';
        if(side <= 0){
          playerSpriteRect(head+.5,6.5,.25,.25,shade);
          playerSpriteRect(head+1.25,7,.5,.5,shade);
          playerSpriteRect(head+2,7.25,.25,.25,shade);
        }
        if(side >= 0){
          playerSpriteRect(head+4,7.25,.25,.25,shade);
          playerSpriteRect(head+4.5,6.75,.5,.5,shade);
          playerSpriteRect(head+5.5,7,.25,.25,shade);
        }
        break;
      }
      case 'bandage':
        playerSpriteRect(head+2.5,6,2,1,'#f3ddaa');
        playerSpriteRect(head+3.25,6.25,.5,.5,'#c28b73');
        break;
      case 'beard': {
        const jaw = head+(side < 0 ? .25 : side > 0 ? 2 : 1);
        const width = side ? 3.75 : 4;
        playerSpriteRect(jaw,6.75,.75,1.25,hair);
        playerSpriteRect(jaw+width-.75,6.75,.75,1.25,hair);
        playerSpriteRect(jaw+.25,7.75,width-.5,1,hair);
        playerSpriteRect(jaw+.75,8.75,width-1.5,.5,hair);
        playerSpriteRect(jaw+(side ? 1.25 : 1.5),7.25,1,.25,'#855746');
        break;
      }
      case 'paint':
        playerSpriteRect(head,6,1,1,trim);
        playerSpriteRect(head+5,6,1,1,trim);
        break;
    }
  }

  paintCharacterHeadwear(character,head,side,back);
}

function paintCharacterHeadwear(character,head,side,back){
  const accent = characterColor(character,'accessoryColor');
  const cap = characterColor(character,'hatColor');
  const shine = '#fff0c8';
  const seam = '#48303eaa';
  if(!back){
    if(character.accessory === 'glasses'){
      playerSpriteRect(head-.25,4.5,6.5,.5,accent);
      playerSpriteRect(head,5,.5,.75,accent);
      playerSpriteRect(head+5.5,5,.5,.75,accent);
      playerSpriteRect(head+.25,4.5,.25,.25,shine);
      playerSpriteRect(head+5.5,4.5,.25,.25,shine);
    }else if(character.accessory === 'round'){
      const lenses = side < 0 ? [head+.25] : side > 0 ? [head+3.25] : [head+.25,head+3.25];
      for(const x of lenses){
        playerSpriteRect(x+.5,4.5,1.5,.25,accent);
        playerSpriteRect(x+.5,6.25,1.5,.25,accent);
        playerSpriteRect(x+.25,4.75,.25,1.5,accent);
        playerSpriteRect(x+2,4.75,.25,1.5,accent);
      }
      if(!side) playerSpriteRect(head+2.5,5.25,1,.25,accent);
    }else if(character.accessory === 'goggles'){
      const lenses = side < 0 ? [head] : side > 0 ? [head+3] : [head,head+3];
      for(const x of lenses){
        playerSpriteRect(x,4.25,3,2.25,accent);
        playerSpriteRect(x+.5,4.75,2,1.25,'#595066');
        playerSpriteRect(x+.75,5,1.25,.25,'#cce1c7');
        playerSpriteRect(x+2.25,5.5,.25,.25,shine);
      }
    }
  }
  if(character.accessory === 'earring'){
    const ear = side > 0 ? head-.75 : head+6;
    playerSpriteRect(ear,6.25,.5,.75,accent);
    playerSpriteRect(ear-.25,7,.75,.75,accent);
    playerSpriteRect(ear,7,.25,.25,shine);
  }else if(character.accessory === 'headphones'){
    playerSpriteRect(head-1,2,8,.75,accent);
    for(const x of [head-1.5,head+6.25]){
      playerSpriteRect(x,4.25,1.25,2.75,accent);
      playerSpriteRect(x+.25,4.75,.75,1.75,'#483740');
      playerSpriteRect(x+.25,5,.25,1,'#eeccaa');
    }
  }

  switch(character.hat){
    case 'beret':
      playerSpriteRect(head-1,1,8,2,cap);
      playerSpriteRect(head+4,0,2,1,cap);
      playerSpriteRect(head,2.5,6,.25,seam);
      break;
    case 'cap':
      playerSpriteRect(head,1,6,2,cap);
      playerSpriteRect(head+(side < 0 ? -2 : 0),3,8,1,cap);
      playerSpriteRect(head+.25,3.5,5.5,.25,seam);
      if(!back) playerSpriteRect(head+2.75,1.5,.5,.5,shine);
      break;
    case 'sunhat':
      playerSpriteRect(head,0,6,2,cap);
      playerSpriteRect(head-3,2,12,1,cap);
      playerSpriteRect(head,1.25,6,.5,seam);
      playerSpriteRect(head+4,1.25,.5,.5,shine);
      playerSpriteRect(head-2.5,2.25,11,.25,'#ffeac880');
      break;
    case 'beanie':
      playerSpriteRect(head,0,6,2,cap);
      playerSpriteRect(head-1,2,8,2,cap);
      playerSpriteRect(head,3,6,.25,seam);
      for(const offset of [.5,1.5,2.5,3.5,4.5,5.5]) playerSpriteRect(head+offset,3.25,.25,.5,seam);
      break;
    case 'bucket':
      playerSpriteRect(head,0,6,2.75,cap);
      playerSpriteRect(head-1.5,2,9,1.25,cap);
      playerSpriteRect(head-2,3,10,.75,cap);
      playerSpriteRect(head-.75,2.25,7.5,.25,seam);
      playerSpriteRect(head+4.25,1.5,.25,.25,shine);
      break;
    case 'headband':
      playerSpriteRect(head-.75,3.25,7.5,.75,cap);
      if(back) playerSpriteRect(head+3.75,4,1,1.5,cap);
      playerSpriteRect(head-.5,3.25,7,.25,'#f5d6ad99');
      break;
    case 'clip': {
      const x = side < 0 ? head+.5 : head+4.5;
      playerSpriteRect(x+.5,2.25,.5,1.75,cap);
      playerSpriteRect(x,2.75,1.5,.5,cap);
      playerSpriteRect(x+.5,2.75,.25,.25,shine);
      break;
    }
  }
}

function paintPlayerSprite(character,direction,frame,blinking){
  playerSpriteCtx.clearRect(0,0,PLAYER_SPRITE_SIZE,PLAYER_SPRITE_SIZE);
  const side = direction.endsWith('left') ? -1 : direction.endsWith('right') ? 1 : 0;
  const back = direction.startsWith('up');
  const trim = characterColor(character,'trim');
  const pants = characterColor(character,'pants');
  const stride = frame%2;
  playerSpriteRect(5,13+stride,2,2,pants);
  playerSpriteRect(9,14-stride,2,2,pants);
  playerSpriteRect(5,15,2,1,'#30232d');
  playerSpriteRect(9,15,2,1,'#30232d');
  paintCharacterOutfit(character,side,back,trim);
  paintCharacterGear(character,side,back);
  paintCharacterHead(character,side,back,blinking,trim);
}


const VIEWS = Object.freeze([
  {value:'down',label:'Frente'},
  {value:'right',label:'Direita'},
  {value:'left',label:'Esquerda'},
  {value:'up',label:'Costas'}
]);
const fields=Object.freeze(Object.fromEntries([
  ...Object.entries(CHARACTER_OPTIONS).map(([key,field])=>{
    const choices=Object.entries(field.choices).map(([value,[label,detail]])=>({
      value,label,...(field.palette?{color:detail}:{})
    }));
    if(key==='background') choices.unshift({value:'',label:'Sem origem definida'});
    return [key,{label:field.label,choices,...(field.palette?{swatches:true}:{})}];
  }),
  ['direction',{label:'Direção',choices:VIEWS}]
]));
const defaults=()=>{
  const {name,bio,...look}=DEFAULT_CHARACTER;
  return {...look,background:'',direction:'down'};
};
function normalize(_kind,value){
  const look=defaults();
  for(const [key,field] of Object.entries(fields)) {
    if(typeof value?.[key]==='string'&&field.choices.some(option=>option.value===value[key]))look[key]=value[key];
  }
  return look;
}
export function createRaioAprendiz(){
  return {
    fields:()=>fields,defaults,normalize,
    random(_kind,rng=Math.random){
      const look=defaults();
      for(const [key,field] of Object.entries(fields)){
        if(key==='direction'||key==='background')continue;
        look[key]=field.choices[Math.floor(rng()*field.choices.length)].value;
      }
      return look;
    },
    preview(out,kind,value){
      const look=normalize(kind,value);
      const canvas=document.createElement('canvas');
      canvas.width=canvas.height=320;
      canvas.className='pixel-preview';
      canvas.setAttribute('role','img');
      const angle=VIEWS.find(view=>view.value===look.direction)?.label;
      canvas.setAttribute('aria-label','Sprite do Aprendiz do Raio Atômico · '+angle);
      const ctx=canvas.getContext('2d');
      ctx.imageSmoothingEnabled=false;
      paintPlayerSprite(look,look.direction,0,false);
      ctx.drawImage(playerSpriteCanvas,0,0,canvas.width,canvas.height);
      out.replaceChildren(canvas);
      return {art:()=>new Promise((resolve,reject)=>canvas.toBlob(data=>{
        if(data)resolve({mime:'image/png',ext:'png',data});
        else reject(Error('Não foi possível exportar o PNG do Aprendiz.'));
      },'image/png'))};
    }
  };
}
