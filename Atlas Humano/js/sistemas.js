import {cardiaco,circuito,cilios,reflexo} from './ritmo.js';
import {agua,ureia,suor,glicemia} from './equilibrio.js';
import {menstrual,espermatozoides} from './ciclos.js';

export const extras={cardiaco,circuito,cilios,reflexo,agua,ureia,suor,glicemia,menstrual,espermatozoides};
export const novas=[
  ['cilios','Limpeza das vias aéreas','ar',['Epitélio','Cílios','Vias aéreas'],17],
  ['cardiaco','Ciclo cardíaco','pulso',['Coração','Valvas','No tórax'],17],
  ['circuito','Circulação do sangue','pulso',['Dois circuitos','Pulmões','Tecidos'],27],
  ['agua','ADH e água','agua',['Ducto coletor','Membrana'],23],
  ['ureia','Percurso da ureia','rede',['Trajeto','Abdômen','Néfron'],27],
  ['suor','Suor e temperatura','agua',['Pele','Glândula'],20],
  ['reflexo','Reflexo de retirada','rede',['Arco reflexo','Medula'],18],
  ['glicemia','Controle da glicemia','folha',['Órgãos','Ilhota'],26]
];
export const doCiclo=['menstrual','Ciclo menstrual','utero',['Pelve','Útero','Endométrio'],30];
export const dosGametas=['espermatozoides','Espermatozoides','rede',['Percurso','Lateral','Túbulo'],30];

export const sistemas=[
  ['Respiratório',['respirar','cilios','circuito']],
  ['Cardiovascular',['cardiaco','circuito','respirar']],
  ['Digestório',['comer','beber','deglutir','digerir','bile','evacuar']],
  ['Urinário',['filtrar','agua','urina']],
  ['Excreção',['ureia','filtrar','urina','respirar','suor']],
  ['Endócrino',['glicemia','agua']],
  ['Nervoso',['reflexo','movimento']],
  ['Muscular',['movimento','reflexo','respirar']],
  ['Tegumentar',['suor']],
  ['Reprodutor',[]]
];
export const roteiros={
  cardiaco:[
    [0,'Enchimento ventricular','Na diástole, o sangue entra nos átrios e passa aos ventrículos. As valvas tricúspide e mitral estão abertas. As valvas pulmonar e aórtica estão fechadas.'],
    [.2,'Contração dos átrios','Os dois átrios se contraem e completam o enchimento dos ventrículos. Observe as valvas na vista ampliada.'],
    [.348,'Contração com volume constante','A pressão ventricular supera a dos átrios. A tricúspide e a mitral se fecham. Por um breve intervalo, as quatro valvas ficam fechadas.'],
    [.430,'Ejeção do sangue','Quando a pressão nos ventrículos supera a das artérias, as valvas de saída se abrem. O ventrículo direito envia sangue aos pulmões e o esquerdo à aorta.'],
    [.747,'Relaxamento ventricular','A pressão ventricular cai. As valvas de saída se fecham e o volume fica constante por instantes. O fechamento das valvas ajuda a impedir o refluxo.'],
    [.844,'Retomada do enchimento','Quando a pressão nos ventrículos fica menor que a dos átrios, a tricúspide e a mitral se abrem. O enchimento recomeça.']
  ],
  circuito:[
    [0,'Coração direito','Acompanhe a hemácia marcada. Ela chega pelo sangue venoso ao átrio direito, atravessa a tricúspide e entra no ventrículo direito.'],
    [1.6/31,'Ida aos pulmões','O sangue atravessa a valva pulmonar e segue pelas artérias pulmonares. Essas artérias transportam sangue com menos oxigênio.'],
    [5/31,'Trocas pulmonares','Nos capilares ao redor dos alvéolos, o sangue recebe oxigênio e libera gás carbônico. A hemoglobina das hemácias se liga ao oxigênio.'],
    [12/31,'Coração esquerdo','O sangue oxigenado retorna pelas veias pulmonares ao átrio esquerdo. Atravessa a mitral e chega ao ventrículo esquerdo.'],
    [16/31,'Circulação sistêmica','O ventrículo esquerdo impulsiona o sangue pela valva aórtica até a aorta. As artérias se ramificam e o sangue chega aos tecidos.'],
    [20/31,'Trocas nos tecidos','Neste exemplo, as fibras musculares recebem oxigênio. O gás carbônico produzido pelas células passa para o sangue.'],
    [27/31,'Retorno venoso','O sangue passa por vênulas e veias e chega ao átrio direito pelas veias cavas. As cores representam a oxigenação. O sangue humano tem tons de vermelho.']
  ],
  cilios:[
    [0,'Partículas no ar','Mesmo após a passagem pelo nariz, algumas partículas alcançam a traqueia e os brônquios. Observe a superfície do epitélio respiratório ampliado.'],
    [.185,'Retenção no muco','Células caliciformes e glândulas das vias aéreas secretam componentes do muco. A camada úmida retém poeira e outras partículas.'],
    [.33,'Batimento ciliar','Os cílios se movem de forma coordenada. No movimento de impulso, alcançam o muco. Na recuperação, dobram-se e retornam à posição inicial.'],
    [.625,'Transporte à faringe','Na traqueia, o muco vai em direção à faringe. Selecione Vias aéreas para observar o sentido do transporte nos brônquios e na traqueia.'],
    [.897,'Remoção das partículas','Ao chegar à faringe, o muco pode ser engolido ou expelido. Nos alvéolos, a remoção de partículas depende principalmente de macrófagos.']
  ],
  agua:[
    [0,'Passagem pelo coletor','O líquido tubular chega ao ducto coletor. Quando há pouco ADH, a membrana da célula voltada para esse líquido tem poucas aquaporinas 2 disponíveis.'],
    [.134,'Sinal de conservação de água','O aumento da concentração de solutos no plasma pode estimular a liberação de ADH. Esse hormônio é produzido no hipotálamo e liberado pela neuro-hipófise.'],
    [.294,'Receptor V2','O ADH chega pelo sangue e se liga ao receptor V2 na face da célula voltada para o interstício. Uma cadeia de sinais mobiliza vesículas com aquaporinas 2.'],
    [.43,'Canais para água','As vesículas se fundem à membrana voltada para o ducto. Mais canais de água ficam disponíveis. Abra Membrana para comparar com o início.'],
    [.546,'Reabsorção por osmose','A água segue o gradiente osmótico, cruza a célula, chega ao interstício e retorna ao sangue pelos capilares. O volume de urina diminui e ela se concentra.'],
    [.81,'Quando o estímulo diminui','Com menos ADH, parte das aquaporinas volta a vesículas. Menos água sai do ducto e o rim pode eliminar um volume maior de urina diluída.']
  ],
  ureia:[
    [0,'Nitrogênio dos aminoácidos','O metabolismo de aminoácidos gera nitrogênio que precisa ser eliminado. O fígado converte compostos nitrogenados, incluindo amônia, em ureia.'],
    [.152,'Do fígado ao coração','A ureia dissolvida no plasma segue pelas veias hepáticas e veia cava inferior até o coração direito. Acompanhe uma molécula em destaque.'],
    [.292,'Passagem pelos pulmões','O sangue atravessa os pulmões, libera CO₂ e retorna ao coração esquerdo. A ureia segue dissolvida no plasma.'],
    [.469,'Entrada no rim','O sangue sai pela aorta. A molécula destacada segue pela artéria renal esquerda até um glomérulo, onde pode passar para o filtrado.'],
    [.605,'Filtração e transporte tubular','A ureia é filtrada. Parte é reabsorvida e parte pode voltar aos túbulos. Nesta rota, a molécula permanece na urina. Veja o detalhe em Néfron.'],
    [.771,'Excreção urinária','A urina passa por ductos coletores, cálices e pelve renal. O ureter a conduz à bexiga. A animação Urina e micção mostra a saída pela uretra.']
  ],
  suor:[
    [0,'Aumento da temperatura','O hipotálamo integra sinais térmicos da pele e do interior do corpo. Um aumento da temperatura pode estimular a transpiração.'],
    [.139,'Sinal nervoso','Fibras simpáticas liberam acetilcolina, estimulando a porção secretora das glândulas sudoríparas écrinas. A circulação da pele também pode aumentar.'],
    [.267,'Formação do suor','Na porção enovelada da glândula, a secreção de íons favorece a passagem de água por osmose. O líquido entra no ducto.'],
    [.419,'Recuperação de sais','Durante a passagem pelo ducto, parte do sódio e do cloreto é reabsorvida. A quantidade recuperada varia com a velocidade do fluxo.'],
    [.589,'Saída pelo poro','O suor chega à superfície e contém principalmente água e sais. Ele também pode carregar pequenas quantidades de ureia. A principal via de eliminação da ureia é a urina.'],
    [.748,'Resfriamento','A evaporação retira calor da pele. Em ambientes muito úmidos, o suor evapora com mais dificuldade e a perda de calor diminui.']
  ],
  reflexo:[
    [0,'Estímulo na pele','Um estímulo térmico potencialmente lesivo ativa terminações nervosas livres chamadas nociceptores. A sequência foi desacelerada para estudo.'],
    [.115,'Entrada sensitiva','O neurônio sensitivo conduz impulsos à medula espinhal pela raiz dorsal. Seu corpo celular fica no gânglio da raiz dorsal.'],
    [.334,'Integração medular','Na substância cinzenta, o neurônio sensitivo ativa interneurônios. Alguns excitam neurônios motores dos flexores e outros inibem os dos extensores.'],
    [.515,'Resposta motora','O axônio do neurônio motor sai pela raiz ventral e conduz o impulso até o músculo. Vias ascendentes levam informações ao encéfalo em paralelo.'],
    [.709,'Retirada do membro','O flexor se contrai e a atividade do extensor diminui. Essa coordenação permite afastar o membro antes de uma decisão consciente.'],
    [.877,'Percepção e ajuste','O encéfalo processa a informação sensitiva e pode modular a resposta. A vista Medula destaca as conexões locais do arco reflexo.']
  ],
  glicemia:[
    [0,'Após a refeição','O intestino absorve glicose e sua concentração no sangue sobe. No esquema, as partículas douradas representam a circulação de glicose entre os tecidos.'],
    [.136,'Liberação de insulina','As células beta das ilhotas pancreáticas respondem ao aumento de glicose liberando insulina. O hormônio circula até os tecidos.'],
    [.252,'Captação e reserva','A insulina favorece a entrada de glicose nos músculos pelo GLUT4. No fígado, favorece a formação de glicogênio e reduz a produção de glicose.'],
    [.466,'Entre as refeições','A glicemia volta para perto da faixa habitual e a secreção de insulina diminui. As células continuam usando glicose como fonte de energia.'],
    [.619,'Liberação de glucagon','Quando a glicemia cai, as células alfa das ilhotas liberam mais glucagon. Um dos principais órgãos que respondem a esse hormônio é o fígado.'],
    [.742,'Glicose liberada pelo fígado','O glucagon estimula a quebra do glicogênio hepático e a produção de glicose por gliconeogênese. O fígado libera glicose e ajuda a sustentar a glicemia.']
  ],
  menstrual:[
    [0,'Menstruação','Com a queda de progesterona e estradiol, a camada funcional do endométrio descama. O sangue e os fragmentos passam pelo colo do útero e pela vagina.'],
    [.142,'Reconstrução','A camada basal permanece. Sob estímulo do FSH, folículos ovarianos crescem e o estradiol favorece a reconstrução da camada funcional.'],
    [.296,'Fase proliferativa','O folículo dominante produz mais estradiol. O endométrio engrossa e suas glândulas se alongam. Compare a vista Endométrio com o início do ciclo.'],
    [.448,'Ovulação','O pico de LH desencadeia a ruptura do folículo e a liberação do ovócito secundário. O momento da ovulação varia. A animação Ovulação amplia esse evento.'],
    [.552,'Fase secretora','O corpo lúteo produz progesterona. As glândulas do endométrio tornam-se mais tortuosas e secretoras. O tecido se prepara para uma possível implantação.'],
    [.842,'Regressão do corpo lúteo','Neste exemplo não houve gestação. O corpo lúteo regride e os níveis hormonais caem. A próxima menstruação marca o início de outro ciclo.']
  ],
  espermatozoides:[
    [0,'Túbulos seminíferos','Nos testículos, espermatogônias originam células que se diferenciam em espermatócitos primários. Em Túbulo, acompanhe uma linhagem ampliada.'],
    [.055,'Meiose','Um espermatócito primário passa pela primeira divisão e forma dois espermatócitos secundários. A segunda divisão origina quatro espermátides haploides.'],
    [.15,'Espermiogênese','As espermátides se diferenciam. O núcleo se condensa e surgem o acrossomo e o flagelo. Os espermatozoides são liberados no lúmen do túbulo.'],
    [.214,'Maturação no epidídimo','Os espermatozoides seguem pela rede testicular e pelos ductos eferentes até o epidídimo, onde amadurecem e ficam armazenados.'],
    [.375,'Ducto deferente','Durante a emissão, contrações da musculatura lisa conduzem os espermatozoides pelo ducto deferente, que contorna a bexiga.'],
    [.636,'Secreções glandulares','O ducto da vesícula seminal se une ao deferente para formar o ducto ejaculatório. A secreção prostática também se junta ao conteúdo na uretra.'],
    [.764,'Uretra','O sêmen percorre a uretra e sai pelo meato uretral. O esquema destaca o trajeto de um lado e comprime os intervalos entre formação, maturação e transporte.']
  ]
};
