import * as wine from './conteudo.js';
import {passo,chave,roteiro} from './processos.js';
const general='https://openstax.org/books/microbiology/pages/8-4-fermentation';
const times=wine.captions.map(([a,b])=>[a,b]);
const yeast=[
 'Aqui vive uma levedura. Esse fungo unicelular usa os açúcares disponíveis.',
 'Uma saliência aparece na célula-mãe. É o início de um broto.',
 'O broto cresce ligado à mãe. Condensamos esse processo em segundos.',
 'Vamos seguir uma molécula de glicose dentro da levedura.'
];
const alcoholic=[
 'A glicose tem seis carbonos, representados em dourado.',
 'A glicólise divide o esqueleto da glicose em dois piruvatos.',
 'Cada piruvato perde um carbono como CO₂. Sobra o acetaldeído.',
 'A levedura transforma o acetaldeído em etanol.',
 'Cada glicose rende duas moléculas de etanol e duas de CO₂.'
];
const bacteria=[
 'No leite, bactérias láticas usam a lactose como fonte de energia.',
 'A célula em forma de bastão se alonga e começa a se dividir.',
 'Uma divisória separa as duas células. O tempo foi condensado.',
 'Dentro dela, a lactose precisa ser quebrada.'
];
const lactic=[
 'A β-galactosidase a divide em duas partes. Seguimos a glicose.',
 'Pela glicólise, ela forma dois piruvatos e rende dois ATP.',
 'O NADH entrega elétrons, e o piruvato vira lactato.',
 'Os três carbonos seguem juntos, sem liberar CO₂.',
 'O ácido lático faz o pH do leite cair.'
];
const description={
 'Mel':'Frutose e glicose estão entre os principais açúcares do mel. Juntos, eles somam cerca de 70% da massa. A cor e os aromas variam com a origem floral.',
 'Mosto de mel':'O mel diluído em água fornece os açúcares do mosto. A levedura converte parte deles em etanol e CO₂.',
 'Cana':'O caldo da cana é rico em sacarose, um açúcar formado por glicose e frutose.',
 'Cachaça':'A fermentação produz o etanol. A destilação concentra o álcool e transporta compostos de aroma.',
 'Alambique':'O vapor que sai do líquido fermentado contém água, etanol e outros componentes voláteis. O cobre também participa: seus íons ajudam a eliminar compostos de enxofre de cheiro desagradável.',
 'Condensação':'Ao perder calor na serpentina, o vapor volta ao estado líquido. As luzes douradas são etanol e as azuis são água, perto de uma para quatro no início da destilação.',
 'Cabeça, coração e cauda':'O destilado é separado em três partes. A cabeça é pequena e leva os compostos mais voláteis. O coração vira a bebida. A cauda sai por último, já fraca em álcool.',
 'Frutose':'Tem a mesma fórmula da glicose, C₆H₁₂O₆, com outro arranjo dos átomos. A levedura também a consome.',
 'Galactose':'Tem a mesma fórmula da glicose e difere na posição de um oxigênio. Muitas bactérias do iogurte a devolvem ao leite.',
 'Segunda glicose':'A maltose é feita de duas glicoses. As duas podem entrar na glicólise. O filme segue uma delas.',
 'Água':'O oxigênio de uma molécula de água entra no lugar da ligação que se rompe. Essa quebra com água se chama hidrólise.',
 'Leite':'Gordura, proteínas e lactose estão dispersas ou dissolvidas na água do leite.',
 'Lactose':'Esse açúcar é formado por glicose e galactose. O esquema acompanha apenas a fração glicose.',
 'Bactéria lática':'Grupo de bactérias que formam ácido lático a partir de açúcares. As espécies podem ter forma de bastão ou de esfera.',
 'Divisão':'Na fissão binária, uma célula se divide em duas. O estreitamento e a separação foram acelerados.',
 'Lactato':'É a forma ionizada do ácido lático. O esqueleto de três carbonos do piruvato se conserva.',
 'Caseína':'Essas proteínas do leite se organizam em pequenas estruturas chamadas micelas. As formas e os tamanhos foram simplificados.',
 'Cálcio e fosfato':'O fosfato de cálcio ajuda a manter cada micela coesa. Perto de pH 5,3, o ácido já dissolveu a maior parte dele.',
 'Micela':'Reúne milhares de moléculas de caseína em uma esfera de cerca de 0,1 a 0,2 micrômetro. No leite fresco, as micelas se repelem.',
 'κ-Caseína':'Forma uma franja com carga negativa na superfície da micela. Enquanto ela está ali, as micelas não se juntam.',
 'Quimosina':'Enzima do coalho. Corta a κ-caseína entre os aminoácidos 105 e 106 e solta a parte externa da franja no soro.',
 'Gel':'A acidificação favorece a aproximação das micelas de caseína. A rede formada retém água e muda a consistência.',
 'Chá':'A infusão adoçada contém uma comunidade de microrganismos. As leveduras podem transformar açúcares em etanol e CO₂.',
 'Película':'Bactérias produzem fibras de celulose na interface com o ar. Há microrganismos na película e no líquido.',
 'Bactéria acética':'Na presença de oxigênio, bactérias acéticas oxidam etanol a ácido acético. Algumas também produzem celulose.',
 'Ácido acético':'Um dos ácidos que contribuem para o sabor da kombucha. O grupo carboxila contém os dois oxigênios indicados em marfim.',
 'Celulose':'As fibras são polímeros de glicose produzidos por certas bactérias. Elas se entrelaçam na superfície do chá.',
 'Massa do queijo':'A coalhada concentra proteínas e retém parte da gordura e da água do leite. A textura varia de um queijo para outro.',
 'Casca':'A superfície pode mudar durante a maturação. Há também queijos frescos sem casca definida.',
 'Coalhada':'Neste exemplo, a enzima quimosina corta parte da κ-caseína e facilita a união das micelas. A coalhada forma um gel que pode ser cortado.',
 'Soro':'A fração líquida que se separa da coalhada carrega água, lactose, proteínas solúveis e minerais.',
 'Crosta':'Durante o cozimento, a superfície perde água e doura. Reações entre açúcares e grupos amino contribuem para a cor e os aromas.',
 'Trigo':'A farinha fornece amido e proteínas. Enzimas quebram parte do amido em açúcares menores.',
 'Glúten':'A hidratação e a mistura da farinha de trigo permitem que as proteínas formem uma rede viscoelástica que retém gás.',
 'Gás na massa':'O CO₂ produzido pela levedura se acumula nas pequenas bolsas de gás. No forno, o calor expande os gases e a estrutura do miolo se firma.'
};
const recipe={
 hidromel:{
  name:'Hidromel',title:['Do mel ao','Hidromel'],parts:['O mel','A levedura','Os açúcares','O gás'],
  intro:['Um fio de mel guarda açúcares que vieram do néctar.','Glicose e frutose formam cerca de 70% do mel.','Puro, ele prende a água e barra a levedura. Diluído, vira o mosto.'],
  end:['O mosto fica saturado de gás carbônico. O excesso precisa sair.','Muitas moléculas de CO₂ passam para uma pequena bolsa de gás.','A bolha cresce e sobe durante a fermentação ativa.','O hidromel pronto pode ser tranquilo ou efervescente.'],
  cells:['Uma levedura flutua no mosto de mel, entre glicose e frutose.','O mel é pobre em nitrogênio. Com nutrientes, a célula forma um broto.','Em poucos segundos vemos o que levaria muito mais tempo.','Vamos seguir a glicose do mel dentro da levedura.'],
  chemistry:['Um dos açúcares do mel, a glicose, tem seis carbonos.','A glicólise forma dois piruvatos e deixa dois ATP de saldo.','De cada piruvato sai um CO₂ e fica um acetaldeído.','O NADH entrega elétrons, e surge o etanol.','E o gás? Vamos segui-lo até o mosto.'],
  labels:['Mosto de mel','Brotamento','Fermentação ativa'],
  obs:'A fermentação alcoólica do mel diluído origina o hidromel. Este exemplo acompanha a glicose, um dos açúcares que as leveduras consomem.',
  art:'A passagem pelo fio de mel leva ao mosto em outro momento. A bolha representa o gás liberado durante a fermentação ativa.',
  ref:['Açúcares do mel e fermentação do hidromel','https://pmc.ncbi.nlm.nih.gov/articles/PMC7221654/'],
  facts:{'CO₂ dissolvido':'Durante a fermentação ativa, parte do gás formado permanece dissolvida. Muitas moléculas podem passar para uma mesma bolha.'}
 },
 cachaca:{
  name:'Cachaça',title:['Da cana à','Cachaça'],parts:['A cana','A levedura','O etanol','O alambique'],
  intro:['Uma gota de cachaça tem uma história que começa no canavial.','O caldo da cana contém sacarose, formada por dois açúcares.','Voltemos ao caldo, onde a levedura vai trabalhar.'],
  end:['No alambique, o calor forma um vapor mais rico em etanol que o líquido.','Na serpentina fria, o vapor cede calor e volta a ser líquido.','Separam-se a cabeça e a cauda. A bebida vem do coração.','O álcool veio da fermentação. A destilação o concentrou.'],
  cells:['No caldo, a levedura encontra açúcares que pode fermentar.','Repare no pequeno broto que surge na célula-mãe.','A célula-filha cresce. Aqui, o tempo passa mais depressa.','De onde vem o álcool? Do açúcar da cana.'],
  chemistry:['Com água, a invertase quebra a sacarose. Seguimos a glicose.','Na glicólise, ela vira dois piruvatos e rende dois ATP.','Dois carbonos saem como CO₂. Restam dois acetaldeídos.','O NADH entrega elétrons, e surge o etanol.','O caldo virou vinho de cana.'],
  labels:['Caldo de cana','Brotamento','Destilação em alambique'],
  obs:'A cachaça é um destilado brasileiro obtido do mosto fermentado de caldo de cana. A levedura forma etanol antes da destilação.',
  art:'Este filme escolhe o exemplo do alambique de cobre. Os pontos de luz sugerem o caminho da mistura de vapores e o circuito de resfriamento foi omitido.',
  ref:['Cachaça de alambique · Ministério da Agricultura e Pecuária','https://www.gov.br/agricultura/pt-br/assuntos/inspecao/produtos-vegetal/registro-importacao-e-exportacao-1/registro/registro-de-estabelecimentos']
 },
 leite:{
  name:'Leite fermentado',title:['Leite','Fermentado'],parts:['O leite','As bactérias','O lactato','O gel'],dairy:true,
  intro:['Como o leite líquido pode ganhar consistência?','Dentro dele há proteínas e um açúcar chamado lactose.','Vamos observar um exemplo de leite fermentado com textura de iogurte.'],
  end:['Com a acidez, cálcio e fosfato saem das micelas de caseína.','Perto de pH 4,6, elas perdem a repulsão elétrica e se unem.','Forma-se uma rede que retém água. O leite ganha corpo.','A cultura e o processo influenciam a acidez e a textura final.'],
  labels:['Cultura lática','Divisão celular','Rede de caseína'],
  obs:'A fermentação lática acidifica o leite. Em um produto como o iogurte, a acidificação favorece a formação de um gel de proteínas.',
  art:'Os conjuntos de proteínas em tom creme formam uma rede. Os pontos dourados que saem das micelas são cálcio e fosfato. Os azuis indicam água retida na rede. A disposição das micelas é esquemática. A textura varia entre bebidas lácteas fermentadas e produtos mais firmes.',
  ref:['Fermentação e textura do iogurte · Revisão científica','https://pmc.ncbi.nlm.nih.gov/articles/PMC10646222/']
 },
 kombucha:{
  name:'Kombucha',title:['Do chá à','Kombucha'],parts:['O chá','A cultura','A oxidação','A película'],
  intro:['Uma fina película flutua sobre o chá adoçado.','Por baixo dela, leveduras e bactérias convivem no líquido.','Esses microrganismos transformam o sabor da infusão.'],
  cells:['A levedura arredondada fermenta açúcares do chá.','Ela produz etanol e CO₂. O etanol pode alimentar outro processo.','As bactérias acéticas em forma de bastão usam oxigênio.','Vamos acompanhar a oxidação do etanol por essas bactérias.'],
  chemistry:['Este é o etanol. Os dois carbonos aparecem em verde.','Ele perde dois elétrons e se torna acetaldeído.','Perde outros dois, recebe oxigênio da água e vira ácido acético.','Os elétrons chegam ao O₂, que forma água.','Por isso, a cultura precisa de ar.'],
  end:['Junto ao ar, certas bactérias ligam glicoses em fios de celulose.','Fibras finas se entrelaçam na superfície do chá.','A rede cresce e forma a película que vimos no início.','Há microrganismos tanto nessa película quanto no líquido.'],
  labels:['Leveduras e bactérias','Cultura mista','Fibras de celulose'],
  obs:'Na kombucha, leveduras podem produzir etanol e bactérias acéticas podem oxidá-lo. Algumas bactérias também formam celulose a partir de açúcares.',
  art:'As proporções dos microrganismos foram ajustadas. A síntese da película ocorre por outra via. A cadeia respiratória entre a enzima e o O₂ foi resumida ao voo dos elétrons.',
  ref:['Bactérias acéticas e kombucha · Food Technology and Biotechnology','https://pmc.ncbi.nlm.nih.gov/articles/PMC6117990/'],
  facts:{'Levedura':'Há várias espécies possíveis na comunidade da kombucha. As leveduras participam da fermentação alcoólica dos açúcares.',
    'Etanol':'As leveduras produzem etanol. Bactérias acéticas podem usá-lo na presença de oxigênio.',
    'Acetaldeído':'É o intermediário da oxidação do etanol a ácido acético neste esquema.',
    'Elétrons':'Cada etapa de oxidação retira dois elétrons. As proteínas da membrana os conduzem até o oxigênio, e a bactéria aproveita parte dessa energia.',
    'Água formada':'É o destino final dos elétrons. Uma molécula de O₂, quatro elétrons e quatro íons H⁺ formam duas de água.',
    'Oxigênio do ar':'Cada molécula de O₂ recebe quatro elétrons e, com íons H⁺ do meio, forma duas de água.'}
 },

 queijo:{
  name:'Queijo',title:['Do leite ao','Queijo'],parts:['A fatia','A cultura','A acidez','A coalhada'],dairy:true,
  intro:['Antes de ter casca e miolo, esta fatia de queijo era leite.','Como separar boa parte da água e manter as proteínas juntas?','Neste queijo, bactérias láticas e enzimas do coalho têm papéis diferentes.'],
  end:['Uma franja de κ-caseína mantém as micelas do leite afastadas.','A quimosina corta a franja. Com cálcio, as micelas formam um gel.','Quando o gel é cortado, a coalhada libera parte do soro.','A drenagem e a maturação ajudam a definir a textura desta fatia.'],
  cells:['Entre as bactérias láticas, algumas têm forma esférica.','Após a divisão, células podem continuar unidas em cadeias.','A multiplicação foi acelerada. A cultura consome a lactose.','Para usar a lactose, a célula precisa quebrá-la.'],
  chemistry:['Ela se divide em glicose e galactose. Seguimos a glicose.','Dela surgem dois piruvatos, com saldo de dois ATP.','Cada um recebe elétrons do NADH e vira lactato.','Cada lactato mantém os três carbonos do piruvato.','O ácido muda a textura da coalhada.'],
  labels:['Fermento lácteo','Divisão celular','Coagulação pelo coalho'],
  obs:'Há queijos de coagulação ácida e queijos de coagulação enzimática. Neste exemplo, a cultura acidifica o leite e a quimosina facilita a agregação das micelas de caseína.',
  art:'A franja das micelas foi muito ampliada. Os blocos indicam grãos da coalhada já cortada. Os pontos dourados representam o soro que se separa. O corte e o tempo de maturação foram condensados.',
  ref:['Papel do pH na fabricação de queijos · Revisão científica','https://pmc.ncbi.nlm.nih.gov/articles/PMC10771476/']
 },
 pao:{
  name:'Pão',title:['Do trigo ao','Pão'],parts:['O trigo','O fermento','O CO₂','O miolo'],
  intro:['Sob a crosta dourada estão milhares de pequenos espaços.','Voltemos à massa de trigo, antes do forno.','Amilases da farinha quebram parte do amido em maltose.'],
  end:['Na massa, o CO₂ se acumula nas pequenas bolsas de gás.','Gliadina e glutenina formam o glúten, a rede que segura o gás.','As bolsas aumentam de volume e a massa cresce.','No forno, o gás se expande. Amido e glúten firmam o miolo.'],
  cells:['Entre grânulos de amido encontramos a levedura do fermento biológico.','Enquanto usa os açúcares da massa, ela também pode se multiplicar.','Um broto se forma. O crescimento aparece acelerado.','A levedura recebe a maltose, feita de duas glicoses.'],
  chemistry:['A maltase usa água para separar as duas. Seguimos uma delas.','Na glicólise, ela forma dois piruvatos e rende dois ATP.','De cada piruvato sai um CO₂. Forma-se acetaldeído.','Com elétrons do NADH, forma-se o etanol.','Siga o CO₂, de centro azul.'],
  labels:['Massa de trigo','Brotamento','Rede de glúten'],
  obs:'Na massa de pão de trigo com fermento biológico, a levedura libera CO₂. A rede de glúten ajuda a reter esse gás. Grande parte do etanol evapora no forno.',
  art:'A malha ao redor da bolsa de gás representa a elasticidade da massa. Os filamentos e a expansão foram destacados para tornar o processo visível.',
  ref:['Por que a massa cresce · Washington State University','https://news.wsu.edu/news/2026/05/13/dr-universe-explains-why-bread-rises-in-the-oven/']
 }
};
export const films={vinho:{name:'Vinho',title:['Dentro de uma','Gota de Vinho'],labels:['Meio fermentativo','Brotamento','Espumante'],captions:wine.captions,chapters:wine.chapters,facts:wine.facts},...recipe};
for(const [id,f] of Object.entries(recipe)){
 const lines=[...f.intro,...(f.cells||(f.dairy?bacteria:yeast)),...(f.chemistry||(f.dairy?lactic:alcoholic)),...f.end];
 f.captions=times.map(([a,b],i)=>[a,b,lines[i]]);
 f.chapters=f.parts.map((part,i)=>[wine.chapters[i][0],part]);
 f.facts={...wine.facts,...description,...(f.dairy?{'Piruvato':'Na via homolática, o piruvato recebe elétrons do NADH e se transforma em lactato, conservando os três carbonos.'}:{}),...f.facts};
}
export function annotation(id,t){
 const f=films[id];
 let scale='';const [,formula='',detail='']=passo(id,t)||[];
 if(t>=13.7&&t<19.4)scale=f.labels[0]+' · Ilustração 3D';
 else if(t>=19.4&&t<29.6)scale=f.labels[1]+' · Tempo condensado';
 else if(t>=31.35&&t<52){
   scale='Esquema didático · '+(f.dairy?'Via lática':id==='kombucha'?'Oxidação':'Fermentação');
 }else if(t>=52&&t<62.5)scale=f.labels[2]+' · '+(id==='cachaca'?'Esquema':'Ilustração 3D');
 return {scale,formula,detail,key:chave(id,t)};
}
export function notes(id){
 const f=films[id];
 const eq=f.dairy?'Glicose → 2 piruvatos → 2 lactatos':id==='kombucha'?'Etanol → acetaldeído → ácido acético':'C₆H₁₂O₆ → 2 C₂H₅OH + 2 CO₂';
 return '<p class="lead">'+f.name+' · Uma viagem entre escalas</p><h3>O que se observa</h3><p>'+f.obs+'</p><p class="equation">'+eq+'</p>'+roteiro(id)+'<h3>Como foi ilustrado</h3><p>'+f.art+' As cenas são modelos 3D com tempo condensado. As esferas claras representam oxigênio e as coloridas, carbono. '+(id==='kombucha'?'No esquema, os hidrogênios aparecem só na água formada. As enzimas foram omitidas.':'NADH e ATP aparecem como contas luminosas, sem a estrutura real. O esquema omite hidrogênios, enzimas e as etapas intermediárias da glicólise.')+'</p><h3>Para saber mais</h3><p><a target="_blank" rel="noopener" href="'+f.ref[1]+'">'+f.ref[0]+' ↗</a><br><a target="_blank" rel="noopener" href="'+general+'">Fermentação · OpenStax Microbiology, 8.4 ↗</a></p>';
}
