import {faixas} from './formas.js';
import {boca,digestao} from './alimentacao.js';
import {filtracao,miccao,evacuacao} from './excrecao.js';
import {respirar,movimento} from './movimento.js';

import {extras,novas,roteiros} from './sistemas.js';

const oral=['Acompanhar','Boca','Trajeto'];
export const fisiologia=[
  ['respirar','Respiração','ar',['Pulmões','Caixa torácica','Alvéolo'],12],
  ['movimento','Movimento muscular','forca',['Braço','Articulação','Sarcômero'],14],
  ['comer','Comer','comida',oral,20],
  ['beber','Beber','agua',oral,14],
  ['deglutir','Deglutição','folha',oral,16],
  ['digerir','Digestão intestinal','orgaos',['Trajeto','Intestinos','Vilosidades'],38],
  ['bile','Ação da bile','agua',['Fígado','Ductos','Emulsificação'],22],
  ['filtrar','Filtração do sangue','rede',['Néfron','Glomérulo','Rins'],28],
  ['urina','Urina e micção','agua',['Trajeto','Bexiga e uretra','No corpo'],24],
  ['evacuar','Evacuação','pulso',['Reto','Esfíncteres','Na pelve'],21],...novas
];

const engolir=[
  [.43,'Fase faríngea','O palato mole fecha a passagem para a cavidade nasal. A laringe se eleva, as pregas vocais se fecham e a epiglote se inclina para proteger a via aérea.'],
  [.535,'Entrada no esôfago','O esfíncter esofágico superior relaxa e o conteúdo entra no esôfago. Após a passagem, o esfíncter se fecha e a respiração pode recomeçar.'],
  [.617,'Peristaltismo','Uma onda de contração atrás do conteúdo o conduz ao estômago. O trecho à frente relaxa para permitir a passagem.'],
  [.838,'Chegada ao estômago','O esfíncter esofágico inferior relaxa antes da chegada do conteúdo. Depois da passagem, recupera o tônus e ajuda a limitar o refluxo.']
];
export const sequencias={
  ...Object.fromEntries(novas.map(([id])=>[id,roteiros[id]])),
  comer:[
    [0,'Entrada do alimento','Os incisivos cortam uma porção do alimento. A língua ajuda a posicioná-la entre os dentes.'],
    [.114,'Mastigação e saliva','Os dentes trituram o alimento. A saliva umedece os fragmentos e a amilase salivar inicia a digestão do amido.'],
    [.308,'Formação do bolo','A língua reúne os fragmentos com saliva. Quando o bolo alimentar está pronto, a língua o pressiona contra o palato e o desloca para trás.'],...engolir],
  beber:[
    [0,'Entrada do líquido','Os lábios se ajustam à borda do copo. A língua e o palato ajudam a controlar o volume de líquido que entra na boca.'],
    [.238,'Propulsão do gole','O líquido dispensa mastigação. A língua impulsiona o gole em direção à faringe. A água seguirá pelo estômago e será absorvida sobretudo no intestino delgado.'],...engolir],
  deglutir:[
    [0,'Fase oral voluntária','A língua pressiona o bolo contra o palato duro. A pressão progride da frente para trás e conduz o bolo até a faringe.'],
    [.315,'Início do reflexo','A chegada do bolo à região posterior da boca desencadeia uma sequência coordenada de movimentos. A respiração faz uma breve pausa.'],...engolir],
  respirar:[
    [0,'Inspiração','O diafragma se contrai e desce. Os intercostais externos ajudam a elevar as costelas. O volume torácico aumenta e a pressão alveolar cai, permitindo a entrada de ar.'],
    [.25,'Ventilação dos alvéolos','O ar percorre as vias aéreas, passa pela traqueia, pelos brônquios e pelos bronquíolos e chega aos alvéolos.'],
    [.4,'Trocas gasosas','O oxigênio se difunde dos alvéolos para o sangue. O gás carbônico faz o caminho inverso. Essas trocas continuam ao longo de todo o ciclo.'],
    [.53,'Expiração em repouso','Os músculos inspiratórios relaxam. A retração elástica dos pulmões reduz seu volume, a pressão alveolar aumenta e o ar sai.'],
    [.898,'Fim do ciclo','O fluxo diminui quando as pressões se igualam. Um volume de ar permanece nos pulmões entre as respirações.']
  ],
  movimento:[
    [0,'Ativação do músculo','Um impulso do neurônio motor desencadeia a ativação da fibra muscular. A liberação de cálcio permite a interação da actina com a miosina.'],
    [.105,'Flexão do cotovelo','O bíceps braquial e outros flexores encurtam e tracionam o antebraço. No sarcômero, os filamentos deslizam e os discos Z se aproximam.'],
    [.46,'Manutenção da posição','O ângulo do cotovelo muda pouco. Os músculos continuam produzindo força para sustentar a posição. O ATP é necessário ao ciclo das pontes cruzadas.'],
    [.566,'Extensão ativa','Nesta extensão, o tríceps contrai e traciona a ulna pelo olécrano. Os flexores alongam enquanto o antebraço retorna.'],
    [.967,'Retorno à posição inicial','O cálcio é recolhido pelo retículo sarcoplasmático durante o relaxamento. Os filamentos mantêm seu comprimento ao deslizar.']
  ],
  digerir:[
    [0,'Do esôfago ao estômago','O bolo alimentar entra no estômago. A contração da parede mistura o conteúdo ao suco gástrico. O ácido e a pepsina participam da digestão das proteínas.'],
    [.13,'Formação do quimo','O conteúdo parcialmente digerido torna-se uma mistura chamada quimo. O piloro regula a liberação de pequenas porções para o duodeno.'],
    [.207,'Duodeno','O bicarbonato pancreático ajuda a neutralizar a acidez. A bile dispersa a gordura. Enzimas pancreáticas atuam sobre carboidratos, proteínas e lipídios.'],
    [.35,'Jejuno e absorção','A segmentação mistura o conteúdo e o peristaltismo o conduz. Monossacarídeos e aminoácidos entram nos capilares das vilosidades. Boa parte dos lipídios segue pela linfa.'],
    [.558,'Íleo','A absorção continua. O íleo terminal recupera a maior parte dos sais biliares e absorve vitamina B12 ligada ao fator intrínseco.'],
    [.736,'Intestino grosso','Os resíduos passam pela junção ileocecal e chegam ao ceco. O cólon absorve água e eletrólitos. A microbiota fermenta parte das fibras.'],
    [.893,'Formação das fezes','O conteúdo mais consistente segue pelos segmentos descendente e sigmoide até o reto. Abra Evacuação para acompanhar o reflexo de defecação.']
  ],
  bile:[
    [0,'Produção no fígado','Os hepatócitos produzem bile. Os canalículos e os ductos biliares a conduzem até os ductos hepáticos.'],
    [.13,'Armazenamento','Entre as refeições, parte da bile segue pelo ducto cístico até a vesícula biliar. A retirada de água e eletrólitos concentra a bile armazenada.'],
    [.345,'Estímulo pelo quimo','Gorduras e produtos da digestão de proteínas no duodeno estimulam a liberação de colecistocinina, a CCK. A vesícula contrai e o esfíncter de Oddi relaxa.'],
    [.47,'Liberação no duodeno','A bile retorna pelo ducto cístico e segue pelo colédoco. Na disposição mostrada, ele se une ao ducto pancreático antes da abertura no duodeno.'],
    [.596,'Emulsificação','Os sais biliares ajudam a dispersar a gordura em pequenas gotículas. A área de contato aumenta, facilitando a ação da lipase pancreática.'],
    [.795,'Digestão e absorção','A lipase quebra triglicerídeos. Sais biliares formam micelas com os produtos da digestão e facilitam sua chegada à mucosa. A maior parte dos sais é recuperada no íleo.']
  ],
  filtrar:[
    [0,'Sangue no glomérulo','O sangue chega ao rim pela artéria renal. Uma arteríola aferente leva parte dele ao glomérulo, uma rede de capilares dentro da cápsula de Bowman.'],
    [.116,'Filtração glomerular','A pressão favorece a passagem de água e pequenos solutos para o espaço capsular. As células e a maior parte das proteínas ficam no sangue, que sai pela arteríola eferente.'],
    [.255,'Túbulo proximal','O filtrado entra no túbulo proximal. Grande parte da água e dos íons e, em condições usuais, quase toda a glicose e os aminoácidos retornam ao sangue.'],
    [.416,'Alça de Henle','O ramo descendente permite a saída de água. No ascendente, sais saem e a permeabilidade à água é muito baixa. Isso ajuda a formar o gradiente medular.'],
    [.61,'Ajustes e secreção','Os túbulos ajustam a quantidade de íons e o pH. Na secreção, substâncias passam do sangue ao túbulo. Secreção e reabsorção ocorrem em vários segmentos.'],
    [.784,'Ducto coletor','O hormônio antidiurético aumenta a reabsorção de água no coletor. O líquido restante segue pelos ductos papilares, cálices e pelve renal até o ureter.']
  ],
  urina:[
    [0,'Dos rins aos ureteres','A urina formada nos néfrons e ductos coletores chega aos cálices e à pelve renal. Ondas de contração dos ureteres a conduzem para a bexiga.'],
    [.161,'Armazenamento','O detrusor, músculo da parede da bexiga, permanece relaxado durante o enchimento. A saída da bexiga e o esfíncter uretral mantêm a continência.'],
    [.41,'Sensação de enchimento','O estiramento da parede ativa receptores. Os sinais chegam à medula e ao encéfalo, gerando a percepção de que a bexiga está cheia.'],
    [.54,'Coordenação da micção','Quando é oportuno urinar, os esfíncteres relaxam e o detrusor se contrai. A pressão na bexiga impulsiona a urina para a uretra.'],
    [.71,'Eliminação','A urina percorre a uretra e sai pelo meato uretral. No modelo feminino, a abertura é separada da vaginal. No masculino, a uretra passa pela próstata e pelo pênis.'],
    [.938,'Fim da micção','O detrusor relaxa e a saída uretral recupera o tônus. Os rins continuam formando urina.']
  ],
  evacuar:[
    [0,'Do sigmoide ao reto','Movimentos de massa no cólon conduzem as fezes do sigmoide ao reto. A distensão da parede retal ativa receptores de estiramento.'],
    [.29,'Reflexo retoanal','A distensão provoca relaxamento reflexo do esfíncter anal interno, de músculo liso. Surge a vontade de evacuar.'],
    [.42,'Continência voluntária','O esfíncter externo e o músculo puborretal podem manter a continência. O puborretal ajuda a conservar o ângulo entre o reto e o canal anal.'],
    [.545,'Relaxamento do assoalho pélvico','Ao permitir a evacuação, o esfíncter externo e o puborretal relaxam. O ângulo anorretal fica mais aberto, facilitando a passagem das fezes.'],
    [.699,'Passagem pelo canal anal','A contração retal e o aumento da pressão abdominal auxiliam a expulsão. As fezes atravessam o canal anal e saem pelo ânus.'],
    [.923,'Retorno do tônus','Após a evacuação, cai a distensão do reto. Os esfíncteres e a musculatura do assoalho pélvico recuperam o tônus.']
  ]
};
export const ehFisio=id=>Object.hasOwn(sequencias,id);
export function lerFisio(id,t){
  const lista=sequencias[id],parte=faixas(t,lista);
  return {lista,i:lista.indexOf(parte),titulo:parte[1],texto:parte[2]};
}
export function montarFisio(g,sx,k){
  const f=sx==='f';
  if(Object.hasOwn(extras,k))return extras[k](g,f);
  if(k==='respirar')return respirar(g,f);
  if(k==='movimento')return movimento(g,f);
  if(k==='bile'||k==='digerir')return digestao(g,k==='bile');
  if(k==='filtrar')return filtracao(g);
  if(k==='urina')return miccao(g,f);
  if(k==='evacuar')return evacuacao(g,f);
  return boca(g,k);
}
