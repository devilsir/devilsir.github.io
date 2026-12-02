'use strict';

window.CAMPUS_CAMPAIGN = (() => {
  const chapters = [
    {from:1,to:5,title:'A noite do apagão',region:'central'},
    {from:6,to:7,title:'O jardim em curto',region:'garden'},
    {from:8,to:9,title:'O que a floresta esconde',region:'forest'},
    {from:10,to:11,title:'As pontes do espelho',region:'marsh'},
    {from:12,to:13,title:'O caminho das montanhas',region:'ridge'},
    {from:14,to:16,title:'A última luz',region:'observatory'}
  ];

  const scenes = window.CAMPUS_SCENES;

  const card = (label,note) => ({label,note});
  const station = (mode,title,prompt,hint,why,cards,answer) => ({mode,title,prompt,hint,why,cards,answer});
  const choose = (...fields) => station('choose',...fields);
  const sort = (...fields) => station('sort',...fields);
  const select = (...fields) => station('select',...fields);

  const ionBench = [
    {z:11,charge:1,label:'Na⁺',task:'Ícaro precisa de sódio com carga +1 para o primeiro berço.',why:'Ao perder o único elétron da terceira camada, Na passa de 2–8–1 para 2–8 e seu raio diminui.'},
    {z:17,charge:-1,label:'Cl⁻',task:'Prepare cloro com carga −1 para o segundo berço.',why:'Cl ganha um elétron sem alterar o núcleo. Com mais repulsão entre os elétrons, Cl⁻ tem raio maior que Cl.'},
    {z:12,charge:2,label:'Mg²⁺',task:'Prepare magnésio com carga +2 e compare com o átomo de partida.',why:'Mg perde os dois elétrons da terceira camada. Mg²⁺ tem dez elétrons, assim como o Na⁺ preparado antes.'},
    {z:8,charge:-2,label:'O²⁻',task:'Prepare oxigênio com carga −2. Compare sua contagem com a de Mg²⁺ antes de fechar a oficina.',why:'O²⁻ e Mg²⁺ têm dez elétrons. O oxigênio tem menos prótons, então seu íon tende a ter o maior raio dos dois.'}
  ];
  const ridgeRoutes = [
    {title:'A linha do sódio',grid:[['Na','Mg','Cl']],from:'Cl',to:'Na',moves:2,hint:'Os três estão no período 3. A carga nuclear efetiva geralmente cresce para a direita, e o raio diminui.'},
    {title:'A família do lítio',grid:[['Li'],['Na'],['K']],from:'Li',to:'K',moves:2,hint:'Ao descer o grupo 1, cada elemento ganha uma camada eletrônica ocupada.'},
    {title:'A trilha do germânio',grid:[['Si','P','S'],['Ge','As','Se'],['Sn','Sb','Te']],from:'S',to:'Ge',moves:3,hint:'Faça passos ao longo de um grupo ou de um período. Cada passo precisa levar a um átomo de raio maior no modelo.'}
  ];
  const circuits = [
    {title:'Rede do laboratório',size:4,path:[[0,1],[1,1],[1,0],[2,0],[2,1],[2,2],[3,2],[3,3]],seed:1,text:'Leve o pulso de Bento até o sensor da bancada. Gire as peças até as pontas vizinhas se encontrarem.'},
    {title:'Rede do pátio',size:5,path:[[0,4],[0,3],[1,3],[1,2],[0,2],[0,1],[1,1],[2,1],[2,2],[3,2],[3,3],[4,3],[4,4]],seed:4,text:'Reconecte o segundo sensor. O pulso acende o caminho já ligado, então procure a primeira peça escura junto à luz.'}
  ];

  const trials = {
    sample_triage:{title:'Bancada das três cápsulas',intro:'Lina precisa identificar as referências antes de liberar o scanner de campo.',color:'mint',steps:[
      choose('O primeiro compartimento','Qual cápsula ocupa somente uma camada eletrônica?','Cada número descreve quantos elétrons ocupam uma camada, da mais interna à mais externa.','H tem um elétron. C e O ocupam duas camadas.',[card('C','2–4'),card('H','1'),card('O','2–6')],[1]),
      sort('A régua do período 2','Separe Li, C e O por raio atômico, do maior para o menor.','As três cápsulas têm duas camadas. Olhe o número de prótons quando atravessar o período.','Na mesma linha, a atração nuclear efetiva geralmente aumenta da esquerda para a direita. Li > C > O.',[card('O','8 p⁺ · 2–6'),card('Li','3 p⁺ · 2–1'),card('C','6 p⁺ · 2–4')],[1,2,0]),
      choose('O que a régua mede','Qual etiqueta Lina deve colar nas amostras?','Átomos têm nuvens eletrônicas difusas. O contexto importa quando se compara um raio.','Use comparações feitas com o mesmo critério. O jogo trabalha com um modelo didático aproximado.',[card('Raio comparável','Estimativa da extensão da nuvem com um mesmo critério'),card('Raio exato','Distância até uma superfície rígida e bem definida'),card('Raio universal','Escolhido sem considerar método ou espécie')],[0])
    ]},
    trend:{title:'Selo das Tendências',intro:'O primeiro santuário grava a direção em que o raio cresce em cada trilha da tabela.',color:'gold',steps:[
      sort('Trilha horizontal','Monte a trilha do maior para o menor átomo neutro do período 3.','Os três ainda ocupam a terceira camada. Compare sua posição no período.','Entre Na, Mg e Cl, a atração efetiva cresce no período e a nuvem tende a se contrair.',[card('Cl','Grupo 17 · 3 camadas'),card('Na','Grupo 1 · 3 camadas'),card('Mg','Grupo 2 · 3 camadas')],[1,2,0]),
      sort('Trilha vertical','Agora coloque os metais do grupo 1 do menor para o maior.','Cada linha nova da tabela acrescenta uma camada ocupada nesses átomos.','Li < Na < K. As camadas adicionais deixam os elétrons externos mais distantes.',[card('K','Período 4'),card('Li','Período 2'),card('Na','Período 3')],[1,2,0]),
      select('A bússola do santuário','Marque as duas direções de aumento geral do raio na tabela.','Use uma direção para cada trilha que você acabou de montar.','O raio tende a aumentar para a esquerda ao longo do período e para baixo ao descer no grupo.',[card('Direita','No período'),card('Baixo','No grupo'),card('Esquerda','No período'),card('Cima','No grupo')],[1,2])
    ]},
    ions:{title:'Selo do Jardim Iônico',intro:'Os condutores foram equilibrados. Verifique o que acontece com cada cápsula quando ela troca elétrons.',color:'mint',steps:[
      choose('O sódio perde um elétron','Qual modelo representa Na⁺?','O núcleo continua com 11 prótons. Na neutro tem 11 elétrons.','Na⁺ tem 10 elétrons, em 2–8. Perder o elétron da terceira camada diminui seu raio.',[card('2–8–2','12 elétrons'),card('2–8','10 elétrons'),card('2–8–1','11 elétrons')],[1]),
      choose('O cloro recebe um elétron','Qual cápsula de cloro exige mais espaço no modelo?','O núcleo continua com 17 prótons. Compare a repulsão entre os elétrons da camada de fora.','Cl⁻ recebe um elétron sem aumentar a carga nuclear. A repulsão cresce e a nuvem ocupa mais espaço.',[card('Cl','17 p⁺ · 17 e⁻'),card('Cl⁻','17 p⁺ · 18 e⁻')],[1]),
      select('Ajuste os berços das cápsulas','Selecione as duas mudanças de tamanho coerentes com os experimentos.','Compare cada íon com seu próprio átomo neutro.','Na⁺ ocupa menos espaço que Na. Cl⁻ ocupa mais espaço que Cl.',[card('Na → Na⁺','Reduzir o berço'),card('Cl → Cl⁻','Aumentar o berço'),card('Na → Na⁺','Aumentar o berço'),card('Cl → Cl⁻','Reduzir o berço')],[0,1])
    ]},
    field_reading:{title:'Posto de campo de Maya',intro:'Duas leituras de sódio foram misturadas. Use as anotações recuperadas para identificar o erro.',color:'mint',steps:[
      select('Reconstrua a ficha','Escolha as duas informações que permanecem iguais entre Na e Na⁺.','Ionizar o sódio muda a quantidade de elétrons, enquanto o seu núcleo permanece intacto.','A identidade do elemento e o número de prótons permanecem iguais. Carga e contagem de elétrons mudam.',[card('Contagem de elétrons','11 no neutro'),card('Número de prótons','11 no núcleo'),card('Identidade do elemento','Sódio'),card('Carga total','Neutra em Na')],[1,2]),
      choose('Localize a interferência','Quais elétrons fazem a maior parte da blindagem sobre o elétron externo do Na?','Imagine a configuração 2–8–1 entre o núcleo e o elétron mais externo.','Os dez elétrons das camadas internas reduzem a atração nuclear sentida pelo elétron de valência.',[card('As duas camadas internas','2 + 8 elétrons'),card('O próprio elétron externo','1 elétron na terceira camada'),card('Os prótons','No núcleo')],[0]),
      choose('Corrija o registro','Qual leitura deve entrar na coluna de raio do átomo neutro?','Uma ficha tem a mesma quantidade de prótons e de elétrons.','A referência neutra é Na, com 11 prótons e 11 elétrons. Na⁺ precisa de uma referência iônica.',[card('Ficha B','11 p⁺ · 10 e⁻ · 2–8'),card('Ficha A','11 p⁺ · 11 e⁻ · 2–8–1')],[1])
    ]},
    zeff:{title:'Selo da Blindagem',intro:'Os três sinalizadores estão em fase. O selo registra o que as camadas fazem com a atração nuclear.',color:'mint',steps:[
      sort('Percurso do sinal','Ordene as regiões do núcleo em direção à camada de valência do sódio.','A numeração das camadas começa junto ao núcleo.','As camadas 1 e 2 ficam entre o núcleo e a camada 3. Seus elétrons blindam parte da atração.',[card('Camada 3','1 elétron'),card('Camada 1','2 elétrons'),card('Camada 2','8 elétrons')],[1,2,0]),
      choose('Compare Li e Na','Por que Na tende a ser maior que Li mesmo com mais prótons?','Compare 2–1 com 2–8–1 e pense na localização do elétron de valência.','Na tem uma camada ocupada a mais. A valência está mais distante e sofre mais blindagem.',[card('Núcleo mais leve','Na teria menos prótons'),card('Valência mais distante','Uma camada ocupada a mais e maior blindagem'),card('Valência igual','Ambos teriam duas camadas ocupadas')],[1])
    ]},
    iso:{title:'Selo das Águas',intro:'O leitor do cais usa a contagem de elétrons para separar as cápsulas antes da eclusa.',color:'copper',steps:[
      select('Mesma contagem, sinais diferentes','Selecione as três espécies com dez elétrons.','Em e⁻ = Z − carga, subtrair uma carga negativa equivale a somar.','O²⁻ tem 8 − (−2) = 10, Na⁺ tem 11 − 1 = 10 e Ne tem 10 − 0 = 10.',[card('Na⁺','Z = 11 · carga +1'),card('F','Z = 9 · carga 0'),card('O²⁻','Z = 8 · carga −2'),card('Ne','Z = 10 · carga 0')],[0,2,3]),
      sort('Réguas no cais','Ordene os três íons de dez elétrons, do maior para o menor raio no modelo.','Iguale a contagem de elétrons e veja qual núcleo puxa a nuvem com mais força.','Com dez elétrons em todos, o núcleo com mais prótons contrai mais a nuvem. O²⁻ > F⁻ > Na⁺.',[card('Na⁺','11 p⁺ · 10 e⁻'),card('O²⁻','8 p⁺ · 10 e⁻'),card('F⁻','9 p⁺ · 10 e⁻')],[1,2,0])
    ]},
    period2:{title:'Selo das Trilhas',intro:'As placas da crista deixaram de exibir setas. Reconstrua a régua com as cápsulas do terreno.',color:'gold',steps:[
      choose('Uma linha, dois núcleos','Qual amostra neutra do período 3 tem, em geral, maior raio?','Procure o elemento mais à esquerda quando comparar dois átomos neutros na mesma linha.','P fica à esquerda de S. A nuvem do enxofre sente maior atração efetiva e tende a ser menor.',[card('S','Grupo 16 · período 3'),card('P','Grupo 15 · período 3')],[1]),
      sort('Uma família, três degraus','Ordene F, Cl e Br do menor para o maior raio.','Use a altura de cada elemento no grupo 17 para inferir o número de camadas.','F < Cl < Br. Mais camadas ocupadas aumentam a distância da valência ao núcleo.',[card('Br','Período 4'),card('F','Período 2'),card('Cl','Período 3')],[1,2,0]),
      choose('A comparação de controle','Entre Mg²⁺ e Na⁺, qual tem o maior raio?','Os dois têm dez elétrons. Compare os núcleos.', 'Na⁺ tem um próton a menos que Mg²⁺ e atrai menos os dez elétrons no modelo.',[card('Mg²⁺','12 p⁺ · 10 e⁻'),card('Na⁺','11 p⁺ · 10 e⁻')],[1])
    ]},
    mix:{title:'Selo das Seis Estações',intro:'A crista vai transmitir os selos juntos. Confira qual regra se aplica em cada circuito.',color:'gold',steps:[
      sort('A série de 18 elétrons','Ordene apenas os íons abaixo, do maior para o menor no modelo.','Todos já têm 18 elétrons. Use o número de prótons para desempatar.','S²⁻ > Cl⁻ > K⁺ > Ca²⁺. Dentro da série, mais prótons significam maior atração e menor raio.',[card('K⁺','19 p⁺'),card('Ca²⁺','20 p⁺'),card('S²⁻','16 p⁺'),card('Cl⁻','17 p⁺')],[2,3,0,1]),
      choose('Uma troca com o mesmo núcleo','Escolha a previsão para o sódio ao passar de Na a Na⁺.','O átomo de sódio perde o único elétron da terceira camada.','O cátion Na⁺ tem uma camada ocupada a menos e um raio menor que Na.',[card('Encolhe','Muda de 2–8–1 para 2–8'),card('Expande','Passa a ocupar uma quarta camada'),card('Igual','A contagem de elétrons fica constante')],[0]),
      select('Evidência para a cúpula','Quais dois pares isolam a comparação de carga nuclear entre íons isoeletrônicos?','Conte e⁻ = Z − carga de cada espécie. Os números dentro de cada par precisam coincidir.','Na⁺ e Mg²⁺ têm 10 e⁻. Cl⁻ e K⁺ têm 18 e⁻. Em cada par, só o primeiro tem menos prótons e raio maior.',[card('Na⁺ e Mg²⁺','Z = 11 e 12'),card('F⁻ e Cl⁻','Z = 9 e 17'),card('Cl⁻ e K⁺','Z = 17 e 19'),card('O²⁻ e S²⁻','Z = 8 e 16')],[0,2])
    ]},
    campus_core:{title:'Núcleo do Campus',intro:'Dra. Nobre entrega os controles. Sincronize as válvulas, escolha o modelo de valência e faça uma previsão de controle.',color:'violet',steps:[
      select('Válvulas do circuito','A soma atual é +1. Abra exatamente duas válvulas de sinais opostos, cuja soma seja −1.','Uma combinação de sinais diferentes pode ter soma negativa se o módulo da carga negativa for maior.','+1 + (−2) = −1. Somando com o +1 inicial, o circuito chega a zero.',[card('Válvula A','+1'),card('Válvula B','+2'),card('Válvula C','−2'),card('Válvula D','−4')],[0,2]),
      choose('Cartucho de dezoito elétrons','Qual distribuição cabe no modelo de referência?','Para esse modelo introdutório, preencha primeiro a camada interna com 2 e depois acomode até 8 em cada uma das duas seguintes.','2 + 8 + 8 = 18, com a terceira camada de valência completa nesse modelo.',[card('2–7–9','18 e⁻'),card('2–8–8','18 e⁻'),card('3–7–8','18 e⁻')],[1]),
      choose('A referência neutra','Qual gás nobre neutro tem a distribuição escolhida?','Uma espécie neutra tem o mesmo número de elétrons e de prótons.','Ar tem 18 prótons e 18 elétrons. Sua camada de valência está completa.',[card('He','Z = 2'),card('Ne','Z = 10'),card('Ar','Z = 18')],[2]),
      sort('O teste que faltava','Use o cartucho de referência como gabarito de contagem. Ordene os íons com 18 e⁻, do maior raio para o menor.','O gabarito fixa a quantidade de elétrons. Entre os íons, compare apenas o número de prótons dos núcleos.','S²⁻ > Cl⁻ > K⁺. Mesma quantidade de elétrons, núcleos diferentes: o de maior Z contrai mais a nuvem.',[card('Cl⁻','17 p⁺ · 18 e⁻'),card('K⁺','19 p⁺ · 18 e⁻'),card('S²⁻','16 p⁺ · 18 e⁻')],[2,0,1])
    ]}
  };

  return {chapters,scenes,trials,ionBench,ridgeRoutes,circuits};
})();
