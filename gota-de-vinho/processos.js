// Camada de processos: o que muda na matéria em cada trecho e como a bebida (ou o alimento) é feita.
// passos: [início em segundos, fórmula, enzima, cofator ou condição]. Valem de 32,2 a 62,5 s.
// chave: [início, fim, [[cor, nome]...]]. Identifica os corpos luminosos da cena naquele trecho.
// etapas: [nome, condição típica, natureza, o que acontece, transformação].
// As faixas são usuais e variam com a receita. As fontes consultadas estão em fontes.
const cor={nadh:'#7df06a',eletron:'#fff3b0',atp:'#f04fcb',co2:'#33d0ff',agua:'#6cc4ff',etanol:'#ffb43c',kappa:'#a5dcff',enzima:'#35e0b5',calcio:'#ffd25e',caseina:'#ffdcae',marfim:'#ffe3b8'};
const energia=[[cor.nadh,'NADH'],[cor.eletron,'elétrons'],[cor.atp,'ATP']];
const alcool=[
 [36.4,'2 CH₃COCOO⁻','Glicólise · saldo de 2 ATP e 2 NADH'],
 [41.6,'2 CH₃CHO + 2 CO₂','Piruvato descarboxilase · TPP e Mg²⁺'],
 [45.4,'2 C₂H₅OH + 2 CO₂','Álcool desidrogenase · 2 NADH → 2 NAD⁺']
];
const latico=[
 [36.4,'2 CH₃COCOO⁻','Glicólise · saldo de 2 ATP e 2 NADH'],
 [41.4,'2 CH₃CHOHCOO⁻','Lactato desidrogenase · 2 NADH → 2 NAD⁺']
];
const glicose=[32.2,'C₆H₁₂O₆','Glicose · 6 carbonos'];
// A água desfaz a ligação entre os dois açúcares, um processo chamado hidrólise.
const quebra=(par,enzima)=>[[32.2,'C₁₂H₂₂O₁₁ + H₂O',enzima],[34.7,par,'Hidrólise · a ligação glicosídica se rompe']];
const chaveAlcool=[[35.8,49.3,energia]];
const viaAlcool='A <b>glicólise</b> gasta 2 ATP e produz 4, com saldo de 2 ATP e 2 NADH por glicose. A <b>piruvato descarboxilase</b> retira CO₂ de cada piruvato. Os carbonos que saem são o 3 e o 4 da glicose. A <b>álcool desidrogenase</b> passa os elétrons do NADH ao acetaldeído. Assim a célula recupera NAD⁺, sem o qual a glicólise pararia.';
const viaLatica='A <b>β-galactosidase</b> usa uma molécula de água para separar a lactose em glicose e galactose. A <b>glicólise</b> rende 2 ATP e 2 NADH por glicose. A <b>lactato desidrogenase</b> passa os elétrons do NADH ao piruvato e devolve NAD⁺ à célula. Nenhum carbono sai como CO₂ nessa via.';
const pmc=n=>'https://pmc.ncbi.nlm.nih.gov/articles/PMC'+n+'/';
export const processos={
 vinho:{
  passos:[glicose,...alcool,[52.4,'CO₂ (aq) ⇌ CO₂ (g)','Lei de Henry · sob pressão, mais gás se dissolve'],[57.35,'CO₂ (aq) → bolha','Difusão · a bolha cresce enquanto sobe']],
  chave:chaveAlcool,
  etapas:[
   ['Esmagamento','polpa, cascas e sementes','fisica','O suco se mistura às cascas. Nos tintos, delas vêm antocianinas e taninos. As sementes também cedem taninos.','bagas → mosto'],
   ['Fermentação alcoólica','brancos até perto de 20 °C, tintos de 20 a 30 °C','bio','A levedura consome glicose e frutose. O calor acelera a extração da cor, que atinge o máximo antes da extração dos taninos.','C₆H₁₂O₆ → 2 C₂H₅OH + 2 CO₂'],
   ['Conversão malolática','opcional, em torno de 18 a 25 °C','bio','<i>Oenococcus oeni</i> remove uma carboxila do ácido málico. A acidez diminui e o pH sobe um pouco.','ácido málico → ácido lático + CO₂'],
   ['Segunda fermentação','espumantes, em garrafa ou tanque fechado','bio','Mais açúcar e levedura geram CO₂ que não escapa. Um champanhe guarda cerca de 11,5 g de CO₂ por litro, sob perto de 5 bar a 8 a 10 °C.','CO₂ (g) → CO₂ (aq)'],
   ['Maturação','meses ou anos','quimica','Taninos e antocianinas se combinam. A cor se estabiliza e a adstringência muda.','tanino + antocianina → pigmento polimérico'],
   ['Abertura','de cerca de 5 bar para 1 bar','fisica','A pressão cai de repente e o vinho fica supersaturado. O gás sai por bolsas presas em fibras na taça.','CO₂ (aq) → CO₂ (g)']],
  via:viaAlcool,
  fisica:'A quantidade de CO₂ dissolvida em equilíbrio é proporcional à pressão do gás, como descreve a <b>lei de Henry</b>. Uma bolha muito pequena teria pressão interna alta demais e se dissolveria. Por isso, quase todas nascem de bolsas de ar já presas em <b>fibras de celulose</b> na taça.',
  conta:{pergunta:'Quanto álcool sai do açúcar da uva?',nome:'Açúcar no mosto',un:'g/L',min:160,max:260,passo:5,valor:210,
   calc:s=>[['Álcool estimado',s/17,'% vol.',1],['CO₂ liberado por litro',s/17*7.892*44.01/46.07/44.01*24.05,'litros de gás a 20 °C',0]],
   nota:'Usa a regra prática de 17 g/L de açúcar para cada 1% de álcool em volume. Pela equação, com rendimento total, bastariam 15,4 g/L. A diferença vai para o crescimento da levedura, o glicerol e outros produtos.'},
  fontes:[['Temperatura e cor nos tintos · AWRI','https://www.awri.com.au/wp-content/uploads/2021/07/Ask-the-AWRI-Effect-of-fermentation-temperature-on-red-wine-composition.pdf'],['Fermentação malolática · Penn State Extension','https://extension.psu.edu/understanding-difficult-malolactic-fermentations-a-review'],['CO₂ e pressão no champanhe · Physics World','https://physicsworld.com/a/six-secrets-of-champagne/']]
 },
 hidromel:{
  passos:[glicose,...alcool,[52.4,'CO₂ (aq) ⇌ CO₂ (g)','Lei de Henry · o mosto saturou de gás'],[57.35,'CO₂ (aq) → bolha','Difusão · a bolha cresce enquanto sobe']],
  chave:chaveAlcool,
  etapas:[
   ['O mel','cerca de 38% de frutose, 31% de glicose e 17% de água','quimica','A enzima invertase das abelhas já separou quase toda a sacarose do néctar. O açúcar prende a água, e a maioria das leveduras não cresce.','sacarose + H₂O → glicose + frutose'],
   ['Diluição','de meia a três partes de água por parte de mel','fisica','A água reduz a pressão osmótica. A levedura deixa de perder água para o meio e pode trabalhar.','mel + H₂O → mosto'],
   ['Correção do mosto','pH entre 3,7 e 4,0','quimica','O mel é pobre em nitrogênio e resiste pouco à queda de pH. Nutrientes e sais evitam que a fermentação pare no meio.','NH₄⁺ → aminoácidos da levedura'],
   ['Fermentação','mais rápida entre 20 e 30 °C, por semanas a meses','bio','Glicose e frutose viram etanol e CO₂. Abaixo de 15 °C, o processo fica lento. O resultado costuma ter de 8 a 18% de álcool em volume.','C₆H₁₂O₆ → 2 C₂H₅OH + 2 CO₂'],
   ['Clarificação','semanas, de preferência no frio','fisica','As leveduras se agregam e decantam. O líquido é separado da borra.','células em suspensão → borra'],
   ['Maturação','meses ou anos','quimica','Ácidos e álcoois formam ésteres aos poucos. Engarrafado com açúcar e levedura ativa, o hidromel ganha gás.','ácido + álcool ⇌ éster + H₂O']],
  via:viaAlcool+' A <b>frutose</b> entra na mesma via, mas a levedura do vinho costuma consumir a glicose mais depressa.',
  fisica:'Conforme o açúcar vira etanol, a <b>densidade</b> do mosto diminui. Medir essa queda com um densímetro permite estimar o teor alcoólico. No mel, a <b>atividade de água</b> costuma ficar perto de 0,6, limite em que ele é estável contra microrganismos.',
  conta:{pergunta:'Quanto mel para quanto álcool?',nome:'Mel no mosto',un:'g/L',min:200,max:400,passo:10,valor:280,
   calc:m=>[['Açúcar fermentável',m*.72,'g/L',0],['Álcool possível',m*.72/17,'% vol.',1]],
   nota:'Considera 72% de açúcares fermentáveis no mel e 17 g/L para cada 1% de álcool em volume. Acima de certo teor, o próprio álcool inibe a levedura e sobra doçura.'},
  fontes:[['Desenvolvimentos na produção de hidromel · Molecules',pmc(6271869)],['Composição média do mel · Nutrition & Metabolism','https://nutritionandmetabolism.biomedcentral.com/articles/10.1186/1743-7075-9-61/tables/1']]
 },
 cachaca:{
  passos:[...quebra('Glicose + frutose','Invertase · sacarose, o açúcar da cana'),...alcool,[52.4,'Líquido → vapor','Etanol ferve a 78,4 °C · água a 100 °C, ao nível do mar'],[57,'Vapor → líquido','Condensação · o vapor entrega calor à serpentina'],[60.8,'Cabeça · coração · cauda','O coração vai até 38 a 40% vol. na saída']],
  chave:[...chaveAlcool,[52.4,62.5,[[cor.etanol,'etanol'],[cor.agua,'água']]]],
  etapas:[
   ['Moagem','caldo rico em sacarose','fisica','A cana é prensada. O caldo é filtrado e, se estiver acima de 18 °Brix, diluído antes de fermentar.','colmo → caldo + bagaço'],
   ['Quebra da sacarose','invertase, em boa parte fora da membrana','bio','A água entra na ligação entre os dois açúcares e a desfaz.','C₁₂H₂₂O₁₁ + H₂O → 2 C₆H₁₂O₆'],
   ['Fermentação','cerca de um dia, perto de 30 °C','bio','Os açúcares viram etanol e CO₂. O resultado é o vinho de cana, com pH ácido.','C₆H₁₂O₆ → 2 C₂H₅OH + 2 CO₂'],
   ['Destilação','alambique de cobre','fisica','O vapor é mais rico em etanol que o líquido. A cabeça, de 1 a 2% do volume útil, leva os compostos mais voláteis. O coração é recolhido até 38 a 40% vol. na saída. O resto é a cauda.','líquido → vapor → destilado'],
   ['Ação do cobre','durante a destilação','quimica','Íons de cobre catalisam a conversão de sulfetos em sulfatos e reduzem odores de enxofre. A cachaça pode ter no máximo 5 mg de cobre por litro.','sulfetos → sulfatos'],
   ['Descanso ou madeira','38 a 48% vol. a 20 °C','quimica','É a faixa alcoólica da cachaça no Brasil. A madeira cede cor e aromas, e o oxigênio que atravessa o barril participa das reações.','lignina → vanilina e outros aromas']],
  via:'A <b>invertase</b> separa a sacarose em glicose e frutose. '+viaAlcool,
  fisica:'Em um vinho de cana com 8% de álcool, cerca de 1 em cada 38 moléculas é etanol. No primeiro vapor em equilíbrio com ele, a proporção sobe para perto de 1 em cada 5. A mistura ferve em temperaturas intermediárias, que sobem à medida que o álcool sai. Por isso o destilado começa forte e enfraquece.',
  conta:{pergunta:'Quanto rende um litro de caldo?',nome:'Sacarose no caldo',un:'g/L',min:100,max:200,passo:5,valor:150,
   calc:s=>{const v=s*.538*.9/7.892;return [['Álcool do vinho de cana',v,'% vol.',1],['Cachaça a 40% por 100 L de caldo',v/40*100*.8,'litros',0]]},
   nota:'Supõe 90% de rendimento na fermentação e 80% do álcool recolhido no coração. São números ilustrativos. Na prática, dependem da levedura, do alambique e dos cortes.'},
  fontes:[['Qualidade química da cachaça · Beverages','https://www.mdpi.com/2306-5710/10/3/79'],['Perguntas sobre a Portaria 539/2022 · Ministério da Agricultura','https://www.gov.br/agricultura/pt-br/assuntos/inspecao/produtos-vegetal/dipov-1/duvidas-da-inspecao-vegetal/faq-portaria-mapa-539_2022-aguardente-de-cana-e-cachaca.pdf']]
 },
 leite:{
  passos:[...quebra('Glicose + galactose','β-galactosidase · lactose, o açúcar do leite'),...latico,[52.4,'pH ≈ 5,3','Cálcio e fosfato deixam as micelas'],[57.35,'pH ≈ 4,6','Ponto isoelétrico da caseína · o gel se firma']],
  chave:[...chaveAlcool,[52.4,62.5,[[cor.caseina,'caseína'],[cor.calcio,'cálcio e fosfato'],[cor.agua,'água']]]],
  etapas:[
   ['Tratamento térmico','85 °C por 30 min ou 90 a 95 °C por 5 a 10 min','fisica','As proteínas do soro se desnaturam e se ligam à κ-caseína das micelas. O gel começa a se formar em pH mais alto e fica mais firme.','β-lactoglobulina + κ-caseína → complexo'],
   ['Inoculação','42 a 45 °C','bio','Entram <i>Streptococcus thermophilus</i> e <i>Lactobacillus delbrueckii</i> subsp. <i>bulgaricus</i>. Uma espécie fornece nutrientes à outra.','leite + cultura'],
   ['Fermentação','cerca de 3 a 6 h','bio','O estreptococo acidifica primeiro. O lactobacilo, mais tolerante ao ácido, continua. O pH parte de cerca de 6,7.','glicose → 2 lactato⁻ + 2 H⁺'],
   ['Perda de cálcio','pH em torno de 5,3','quimica','O ácido dissolve o fosfato de cálcio que ajuda a manter cada micela coesa.','fosfato de cálcio (s) → Ca²⁺ + fosfato (aq)'],
   ['Gelificação','pH perto de 4,6','fisica','As micelas perdem a repulsão elétrica e formam uma rede que retém água.','micelas → gel'],
   ['Resfriamento','até cerca de 5 °C','fisica','O frio freia as bactérias e deixa o gel mais firme.','acidificação → quase parada']],
  via:viaLatica+' As duas bactérias do iogurte costumam devolver a <b>galactose</b> ao leite sem usá-la.',
  fisica:'Em pH próximo de 6,7, as micelas têm carga negativa e se repelem. Perto do <b>ponto isoelétrico</b>, em pH 4,6, a carga líquida se anula e elas se unem. Se a rede se contrai, o soro escapa. Esse efeito se chama <b>sinérese</b>.',
  conta:{pergunta:'Quanto ácido sai da lactose?',nome:'Lactose usada',un:'g/L',min:4,max:24,passo:1,valor:15,
   calc:l=>[['Ácido lático formado',l*.5263,'g/L',1],['Acidez acrescentada',l*5.263,'graus Dornic',0],['Lactose que sobra',48-l,'g/L',0]],
   nota:'Parte de um leite com 48 g/L de lactose e supõe que só a glicose fermenta, como costuma ocorrer no iogurte. Cada grau Dornic equivale a 0,1 g/L de ácido lático.'},
  fontes:[['Tecnologia do iogurte · Agroscope','https://www.agroscope.admin.ch/agroscope/en/home/topics/food/quality/kaese-milch-milchprodukte/joghurt-und-sauermilchprodukte/technologie.html'],['Géis ácidos de leite · IntechOpen','https://www.intechopen.com/online-first/83931']]
 },
 kombucha:{
  passos:[[32.2,'CH₃CH₂OH','Etanol produzido pelas leveduras'],[36.2,'CH₃CHO + 2 e⁻ + 2 H⁺','Álcool desidrogenase de membrana · cofator PQQ'],[41.4,'CH₃COOH + 2 e⁻ + 2 H⁺','Aldeído desidrogenase · o novo oxigênio vem da água'],[45.7,'O₂ + 4 e⁻ + 4 H⁺ → 2 H₂O','Cadeia respiratória · por isso é preciso ar'],[52.4,'n UDP-glicose → celulose','Celulose sintase · as fibras saem da bactéria'],[57.35,'(C₆H₁₀O₅)ₙ','Ligações β-1,4 · fibras unidas por ligações de hidrogênio']],
  chave:[[35.8,49.5,[[cor.eletron,'elétrons'],[cor.marfim,'oxigênio'],[cor.agua,'água formada']]]],
  etapas:[
   ['Infusão adoçada','em geral, dezenas de gramas de açúcar por litro','fisica','A água quente extrai compostos fenólicos e nitrogênio do chá. O açúcar alimenta a comunidade.','folhas → infusão'],
   ['Inoculação','só depois de esfriar','bio','Entram a película e um pouco de kombucha pronta, que já deixa o meio ácido e dificulta contaminações.','chá + cultura'],
   ['Trabalho das leveduras','cerca de uma a duas semanas, 20 a 30 °C','bio','Leveduras quebram a sacarose e fermentam parte dos açúcares.','sacarose → glicose + frutose → etanol + CO₂'],
   ['Trabalho das bactérias','junto ao ar','bio','Bactérias acéticas oxidam o etanol e parte da glicose. O pH cai.','C₂H₅OH + O₂ → CH₃COOH + H₂O'],
   ['Formação da película','na superfície','bio','A celulose sintase liga glicoses em fios. Eles se acumulam onde há mais oxigênio.','n UDP-glicose → celulose + n UDP'],
   ['Segunda fermentação','garrafa fechada','fisica','O CO₂ das leveduras se dissolve sob pressão. O excesso pode romper a garrafa. No Brasil, acima de 0,5% de álcool em volume, o rótulo deve avisar que a bebida é alcoólica.','CO₂ (g) → CO₂ (aq)']],
  via:'Enzimas presas à membrana das bactérias acéticas oxidam o etanol em duas etapas. Cada uma retira <b>dois elétrons</b>. Eles seguem pela ubiquinona até o <b>O₂</b>, e quatro elétrons formam duas moléculas de água. As mesmas bactérias podem oxidar glicose a <b>ácido glicônico</b>.',
  fisica:'O oxigênio se <b>difunde</b> devagar a partir da superfície e se dissolve pouco na água. Por isso, recipientes largos acidificam mais depressa que os estreitos, e a película se forma no alto.',
  conta:{pergunta:'Quanto ar a acidez exige?',nome:'Etanol oxidado',un:'% vol.',min:.1,max:1.5,passo:.1,valor:.5,
   calc:e=>[['Ácido acético formado',e*7.892*60.05/46.07,'g/L',1],['Oxigênio consumido',e*7.892*32/46.07,'g/L',1],['Isso equivale a',e*7892*32/46.07/8.3,'vezes o O₂ que cabe dissolvido no chá',0]],
   nota:'Supõe oxidação completa até ácido acético e água saturada de ar a 25 °C, com cerca de 8,3 mg/L de O₂. O oxigênio precisa ser reposto pela superfície o tempo todo.'},
  fontes:[['Etanol, PQQ e celulose bacteriana · Biotechnology for Biofuels and Bioproducts',pmc(10902950)],['Padrão brasileiro da kombucha · LegisWeb','https://www.legisweb.com.br/noticia/?id=22568'],['Produção e microbiologia da kombucha · Revisão científica',pmc(9658962)]]
 },
 queijo:{
  passos:[...quebra('Glicose + galactose','β-galactosidase · lactose, o açúcar do leite'),...latico,[52.4,'Micelas de caseína','A κ-caseína as mantém afastadas'],[56.4,'κ-caseína → para-κ-caseína','Quimosina · corte entre Phe105 e Met106'],[59.2,'Micelas + Ca²⁺ → gel','A união começa com 65 a 90% da κ-caseína cortada']],
  chave:[...chaveAlcool,[52.4,60.2,[[cor.caseina,'micela'],[cor.kappa,'κ-caseína'],[cor.enzima,'quimosina']]]],
  etapas:[
   ['Preparo do leite','cerca de 30 a 35 °C','bio','A cultura começa a acidificar o leite. Muitas receitas acrescentam cálcio, que antecipa a agregação das micelas.','lactose → ácido lático'],
   ['Corte da κ-caseína','coalho, primeira fase','bio','A quimosina corta a proteína que forma uma franja na superfície das micelas. O pedaço solúvel vai para o soro.','κ-caseína → para-κ-caseína + CMP'],
   ['Coagulação','coalho, segunda fase, cerca de 30 a 60 min no total','fisica','Sem a franja, as micelas se agregam com ajuda do cálcio. A coalhada se forma antes de toda a κ-caseína ser cortada.','micelas + Ca²⁺ → gel'],
   ['Corte e dessoragem','grãos menores, queijo mais seco','fisica','O gel cortado se contrai e expulsa soro com lactose, sais e proteínas solúveis. Calor e acidez aceleram a saída.','gel → coalhada + soro'],
   ['Prensagem e salga','sal na massa ou salmoura','fisica','O sal se difunde para dentro, retira água por osmose e controla os microrganismos.','NaCl → massa, H₂O → fora'],
   ['Maturação','de dias a anos','bio','Enzimas quebram proteínas e gorduras em moléculas menores, que mudam a textura e o aroma.','caseína → peptídeos → aminoácidos']],
  via:viaLatica+' O filme segue uma cultura como <i>Streptococcus thermophilus</i>. Em <i>Lactococcus</i>, a lactose entra fosforilada e segue outra rota.',
  fisica:'A franja de κ-caseína tem carga negativa e ocupa espaço. Ela afasta as micelas por <b>repulsão elétrica</b> e por <b>barreira física</b>. O corte da quimosina remove as duas proteções. A acidez dissolve parte do <b>fosfato de cálcio</b> e altera a elasticidade da massa.',
  conta:{pergunta:'Quanto queijo cabe no leite?',nome:'Leite',un:'L',min:5,max:100,passo:5,valor:20,
   calc:l=>[['Queijo de massa firme',l/10,'kg',1],['Soro separado',l*1.03-l/10,'kg',1]],
   nota:'Usa a regra prática de 10 litros de leite por quilo de queijo firme. Queijos frescos retêm mais água e rendem mais. Leites com mais caseína e gordura também.'},
  fontes:[['Agregação das micelas pelo coalho · Foods',pmc(9101341)],['Grau de corte da κ-caseína · Food Science & Nutrition',pmc(10916671)]]
 },
 pao:{
  passos:[...quebra('Glicose + glicose','Maltase · maltose, vinda do amido'),...alcool,[52.4,'CO₂ (aq) → CO₂ (g)','O gás alimenta bolsas de ar criadas na mistura'],[57.35,'Gliadina + glutenina','Rede de glúten · extensível e elástica']],
  chave:chaveAlcool,
  etapas:[
   ['Mistura e sova','farinha, água, sal e fermento','fisica','Gliadinas dão extensibilidade e gluteninas dão elasticidade. O ar incorporado cria os núcleos das bolhas.','gliadina + glutenina + H₂O → glúten'],
   ['Quebra do amido','amilases da farinha','bio','O amido danificado na moagem origina maltose. A maltase da levedura a separa em duas glicoses.','amido → maltose → 2 glicose'],
   ['Fermentação','cerca de 24 a 28 °C','bio','O CO₂ sai da água da massa e expande as bolsas de ar. Álcoois, ácidos e ésteres dão aroma.','C₆H₁₂O₆ → 2 C₂H₅OH + 2 CO₂'],
   ['Salto de forno','miolo até cerca de 60 °C','fisica','A levedura acelera e depois morre, perto de 60 °C. Os gases se expandem, o CO₂ deixa a água e o etanol evapora.','CO₂ (aq) → CO₂ (g)'],
   ['Fixação do miolo','cerca de 60 a 90 °C','quimica','As proteínas do glúten se ligam entre si e o amido absorve água e gelatiniza. A espuma vira esponja e os gases escapam.','amido + H₂O → gel'],
   ['Crosta','dourado visível perto de 130 °C','quimica','A superfície seca e passa de 100 °C. Vêm a reação de Maillard e, mais quente, a caramelização.','açúcar + aminoácido → melanoidinas'],
   ['Esfriamento','horas','fisica','Parte do amido se reorganiza e firma o miolo. Com os dias, isso contribui para o pão envelhecer.','amilose e amilopectina → retrogradação']],
  via:'As <b>amilases</b> liberam maltose do amido e a <b>maltase</b> da levedura usa água para separá-la em duas glicoses. '+viaAlcool,
  fisica:'No calor, o CO₂ fica menos solúvel e deixa a água da massa. Vapor de água e etanol também enchem as bolsas. O miolo não passa de cerca de <b>100 °C</b> enquanto há água evaporando. A crosta seca, por isso esquenta mais e doura.',
  conta:{pergunta:'Quanto gás faz a massa crescer?',nome:'Açúcar fermentado',un:'g',min:2,max:20,passo:1,valor:8,
   calc:s=>{const v=s*.4886/44.01*24.6;return [['CO₂ na massa a 27 °C',v,'litros',1],['O mesmo gás a 95 °C',v*368/300,'litros',1],['Etanol formado',s*.5114,'g',1]]},
   nota:'Considera rendimento total da equação e todo o CO₂ como gás. Na massa real, parte fica dissolvida e parte escapa.'},
  fontes:[['O que acontece no forno · Universidade de Valladolid','https://innograin.uva.es/en/2024/01/13/baking-ii/'],['Ciência do pão · Real Bread Campaign','https://www.sustainweb.org/realbread/articles/jul21-bread-science-101']]
 }
};
export function passo(id,t){return t<62.5?processos[id].passos.findLast(([a])=>a<=t):undefined}
export function chave(id,t){return processos[id].chave.find(([a,b])=>a<=t&&t<b)?.[2]}
const natureza={bio:'Bioquímica',quimica:'Química',fisica:'Física'};
const numero=(v,casas)=>v.toLocaleString('pt-BR',{minimumFractionDigits:casas,maximumFractionDigits:casas});
function resultados(c,x){
 return c.calc(x).map(([nome,v,un,casas])=>'<div><dt>'+nome+'</dt><dd><b>'+numero(v,casas)+'</b> '+un+'</dd></div>').join('');
}
const medida=(c,x)=>numero(x,c.passo<1?1:0)+' '+c.un;
export function roteiro(id){
 const p=processos[id],c=p.conta;
 return '<h3>Como se faz</h3><ol class="stages">'+p.etapas.map(([nome,condicao,tipo,texto,muda])=>
   '<li><b>'+nome+'</b><i class="kind '+tipo+'">'+natureza[tipo]+'</i><small>'+condicao+'</small><p>'+texto+'</p><span class="turns">'+muda+'</span></li>').join('')+
  '</ol><p class="aside">Condições típicas. Cada receita e cada produtor têm as suas.</p>'+
  '<h3>Bioquímica</h3><p>'+p.via+'</p><h3>Físico-química</h3><p>'+p.fisica+'</p>'+
  '<h3>'+c.pergunta+'</h3><div class="sum" data-film="'+id+'"><label for="amount">'+c.nome+' <output for="amount">'+medida(c,c.valor)+'</output></label>'+
  '<input id="amount" type="range" min="'+c.min+'" max="'+c.max+'" step="'+c.passo+'" value="'+c.valor+'"><dl aria-live="polite">'+resultados(c,c.valor)+'</dl></div><p class="aside">'+c.nota+'</p>'+
  '<h3>Fontes dos processos</h3><p>'+p.fontes.map(([nome,url])=>'<a target="_blank" rel="noopener" href="'+url+'">'+nome+' ↗</a>').join('<br>')+'</p>';
}
// Refaz a conta quando o controle da calculadora se move.
export function recalcular(input){
 const box=input.closest('.sum');if(!box)return;
 const c=processos[box.dataset.film].conta,x=+input.value;
 box.querySelector('output').textContent=medida(c,x);
 box.querySelector('dl').innerHTML=resultados(c,x);
}
