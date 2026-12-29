const Content={
 stages:[
  {title:'01 · Tutorial orbital',short:'Tutorial orbital',topic:'Primeiros passos',lesson:0,lanes:[0,2],start:420,spawns:[['asteroid',9],['armored',3],['swarm',3],['boss',1]],mentor:'kepler',dialogue:'Duas rotas estão abertas. Um Mini Sol paga a defesa, e Mercúrio enfrenta a rocha.',fact:'Nas rotas do jogo, a velocidade é inspirada em órbitas circulares ao redor da mesma estrela.',color:'#cc9aff',bossScale:.36},
  {title:'02 · A forma das órbitas',short:'A forma das órbitas',topic:'1ª Lei de Kepler',lesson:0,lanes:[0,1,2,3,4],start:670,spawns:[['asteroid',9],['armored',4],['swarm',4],['phase',3],['boss',1]],mentor:'kepler',dialogue:'Uma elipse tem dois focos, e o Sol ocupa um deles. No laboratório você escolhe a forma da órbita.',fact:'O círculo é um caso particular de elipse, com excentricidade zero.',color:'#b98aff',bossScale:.7,puzzle:'ellipse',trainingWave:['swarm','swarm','armored'],trainingLanes:[2,2,2]},
  {title:'03 · Velocidade no periélio',short:'Velocidade no periélio',topic:'2ª Lei de Kepler',lesson:1,lanes:[0,1,2,3,4],start:760,spawns:[['ice',6],['fire',4],['runner',5],['swarm',4],['cometBoss',1]],mentor:'kepler',dialogue:'No periélio, a velocidade é máxima. Use calor contra o gelo e frio contra o fogo.',fact:'Áreas iguais são varridas em intervalos de tempo iguais.',color:'#71dbff',puzzle:'speed',trainingWave:['ice','fire','ice','fire'],trainingLanes:[1,3,1,3]},
  {title:'04 · O relógio do sistema',short:'O relógio do sistema',topic:'3ª Lei de Kepler',lesson:2,lanes:[0,1,2,3,4],start:850,spawns:[['shield',5],['crystal',5],['iron',4],['jumper',4],['binary',1]],mentor:'kepler',dialogue:'Quanto maior a órbita, mais longo o ano. As rotas de baixo são mais lentas: aproveite.',fact:'A relação entre período e semieixo maior depende também da massa do corpo central.',color:'#dbb2ff',trainingWave:['jumper','shield','shield'],trainingLanes:[2,1,1]},
  {title:'05 · A força invisível',short:'A força invisível',topic:'Gravitação de Newton',lesson:3,lanes:[0,1,2,3,4],start:920,spawns:[['iron',5],['magnetic',4],['rogueMoon',4],['leech',3],['shield',4],['boss',1]],mentor:'newton',dialogue:'Dobrar uma massa dobra a atração. Dobrar a distância a divide por quatro.',fact:'F = G·M·m/r²: a força depende das duas massas e da distância entre os centros.',color:'#eec579',puzzle:'gravity',trainingWave:['iron','magnetic','rogueMoon'],trainingLanes:[2,2,2]},
  {title:'06 · Mundos errantes',short:'Mundos errantes',topic:'Massa e velocidade de escape',lesson:5,lanes:[0,1,2,3,4],start:1050,spawns:[['rogueMoon',5],['binaryObject',4],['parasite',4],['crystal',5],['boss',1],['binary',1]],mentor:'newton',dialogue:'Corpos pesados quase não se deixam empurrar. Veja no laboratório o que é preciso para escapar.',fact:'A velocidade de escape ideal é √(2GM/r), sem resistência do ar e sem nova propulsão.',color:'#e2a083',puzzle:'escape',trainingWave:['binaryObject','binaryObject','parasite'],trainingLanes:[2,2,2]},
  {title:'07 · Tempestades gravitacionais',short:'Tempestades gravitacionais',topic:'Sinergias e marés',lesson:6,lanes:[0,1,2,3,4],start:1150,spawns:[['magnetic',5],['leech',4],['jumper',5],['dark',4],['neutronBoss',1]],mentor:'newton',dialogue:'Urano congela, Netuno amplifica. O Poço G junta alvos para os anéis de Saturno.',fact:'Marés surgem da diferença da atração gravitacional entre regiões de um corpo.',color:'#8cdafa',trainingWave:['dark','dark','jumper'],trainingLanes:[2,2,2]},
  {title:'08 · Colapso',short:'Colapso',topic:'Astrofísica extrema',lesson:4,lanes:[0,1,2,3,4],start:1280,spawns:[['dark',5],['phase',5],['parasite',4],['runner',4],['neutronBoss',1],['blackhole',1]],mentor:'newton',dialogue:'Uma estrela de nêutrons pulsa e um horizonte bloqueia o espaço. Perfuração decide esta batalha.',fact:'Buracos negros exigem relatividade geral. Nossa defesa usa efeitos de gravidade simplificados.',color:'#ff87bd',puzzle:'stable',trainingWave:['phase','dark','phase'],trainingLanes:[2,2,2]}
 ],
 unitUnlockStages:{
  miniSun:0,mercury:0,jupiter:0,
  belt:1,venus:1,
  mars:2,uranus:2,
  earth:3,neptune:3,
  saturn:4,gravity:4,
  moon:5,probe:5,
  pulsar:6,collector:6,
  neutron:7,janus:7
 },
 stageUnlocks:[
  ['miniSun','mercury','jupiter'],
  ['belt','venus'],
  ['mars','uranus'],
  ['earth','neptune'],
  ['saturn','gravity'],
  ['moon','probe'],
  ['pulsar','collector'],
  ['janus','neutron']
 ],
 // Onde e contra quem cada construção nova é praticada.
 training:{
  jupiter:{cell:[0,5],enemy:'quem encosta na defesa'},
  belt:{cell:[2,5],enemy:'enxames rápidos'},
  venus:{cell:[2,3],enemy:'grupos'},
  mars:{cell:[1,2],enemy:'cometas de gelo'},
  uranus:{cell:[3,2],enemy:'meteoros de fogo'},
  earth:{cell:[2,3],enemy:'saltadores'},
  neptune:{cell:[1,2],enemy:'asteroides escudados'},
  saturn:{cell:[2,5],enemy:'corpos pesados'},
  gravity:{cell:[2,4],enemy:'grupos densos'},
  moon:{cell:[2,2],enemy:'chefes, que demoram a cair',host:true},
  probe:{cell:[2,3],enemy:'alvos resistentes'},
  pulsar:{cell:[2,1],enemy:'filas de blindados'},
  collector:{cell:[3,4],enemy:'partículas de energia'},
  janus:{cell:[1,3],enemy:'ameaças dos dois lados'},
  neutron:{cell:[2,1],enemy:'chefes'}
 },
 branches:{
  miniSun:[['Fornalha solar','Mais energia por ciclo.',{energy:1.65,rate:1.1}],['Fusão rápida','Ciclos muito mais curtos.',{rate:.61,hp:1.2}]],
  mercury:[['Acelerador orbital','Intervalo de tiro −38%.',{rate:.62}],['Núcleo de impacto','Dano +40%, perfurante.',{damage:1.4,type:'pierce'}]],
  venus:[['Estufa extrema','Explosão 50% maior e queimadura.',{area:1.5,burn:true}],['Atmosfera corrosiva','Remove 6 de armadura por impacto.',{corrosion:6}]],
  earth:[['Maré travada','Lentidão mais forte e duradoura.',{slow:.4}],['Campo profundo','Amplifica o dano recebido.',{vulnerability:1.4}]],
  mars:[['Núcleo fundido','Queimadura +80%.',{burnDps:1.8}],['Reação em cadeia','O plasma explode nos alvos.',{area:1.4,splash:true}]],
  uranus:[['Congelamento profundo','Congela o alvo por 1,2s.',{freeze:1.2}],['Fratura de gelo','Dano +55% contra alvos lentos.',{fracture:1.55}]],
  neptune:[['Cadeia de tempestades','Até 5 saltos elétricos.',{jumps:5}],['Sobrecarga iônica','Dano +60% em escudos.',{shield:1.6}]],
  jupiter:[['Grande muralha','Vida máxima +65%.',{hp:1.65}],['Escudo da tempestade','Reflete contato e reduz movimento.',{reflect:8,field:.7}]],
  saturn:[['Anéis cortantes','Dano de contato dos anéis +70%.',{ring:1.7}],['Escudo orbital','Recupera 14 de vida por segundo fora de contato.',{regen:14}]],
  gravity:[['Horizonte de eventos','Alcance +40%, lentidão profunda.',{range:1.4,slow:.24}],['Poço convergente','Atrai grupos ao centro do campo.',{pull:65}]],
  moon:[['Escudo de maré','Intercepção de dano +15%.',{intercept:.45}],['Observatório lunar','Alcance do planeta +35%.',{range:1.25}]],
  belt:[['Cinturão denso','Vida máxima +80%.',{hp:1.8}],['Fragmentação','Reflete 18 de dano de contato.',{reflect:18}]],
  janus:[['Eixos gêmeos','Dano +30% nos dois sentidos.',{damage:1.3}],['Retaguarda reativa','Cadência +15% e tiro traseiro +65%.',{rate:.85,rear:1.65}]],
  collector:[['Horizonte amplo','Aumenta muito o raio e a força de atração.',{range:1.55,collectorSpeed:1.3}],['Disco de acreção','Puxa mais rápido e converte +20% de energia por partícula.',{collectorSpeed:1.55,energyBonus:1.2}]],
  neutron:[['Colapso compacto','Dano +55%.',{damage:1.55}],['Pulsos rápidos','Intervalo de tiro −32%.',{rate:.68}]],
  pulsar:[['Feixe coerente','Perfura até 6 alvos.',{pierces:6}],['Pulso magnético','Descarrega escudos e causa lentidão.',{type:'electric',slow:.55}]],
  probe:[['Radar de precisão','Marcação de +30% de dano e alcance +35%.',{vulnerability:1.3,range:1.35}],['Malha de comunicação','Aliados próximos disparam mais rápido.',{allyRate:.85}]]
 },
 research:[
  {id:'economy',category:'Energia',name:'Fusão eficiente',cost:6,desc:'Mini Sóis produzem +20% de energia.',needs:[]},
  {id:'battery',category:'Energia',name:'Reserva estelar',cost:10,desc:'Comece missões com +120 energia.',needs:['economy']},
  {id:'defense',category:'Defesa planetária',name:'Atmosferas reforçadas',cost:7,desc:'Todas as construções têm +20% de vida.',needs:[]},
  {id:'moon',category:'Mecânica orbital',name:'Dinâmica de marés',cost:6,desc:'Luas interceptam +5% de dano e ampliam ainda mais o alcance do planeta hospedeiro.',needs:[]},
  {id:'precision',category:'Mecânica orbital',name:'Balística orbital',cost:9,desc:'Mercúrio e Pulsar causam +15% de dano.',needs:[]},
  {id:'gravity',category:'Gravidade',name:'Campo ampliado',cost:10,desc:'Terra e Poço G ganham +20% de alcance.',needs:['moon']},
  {id:'pulsar',category:'Astrofísica avançada',name:'Feixe coerente',cost:10,desc:'Pulsares atravessam +2 alvos por disparo.',needs:['precision']},
  {id:'neutron',category:'Astrofísica avançada',name:'Matéria degenerada',cost:16,desc:'Estrelas de nêutrons causam +20% de dano.',needs:['pulsar']},
  {id:'powers',category:'Gravidade',name:'Manobras gravitacionais',cost:10,desc:'Desbloqueia Estilingue e Eclipse.',needs:['gravity']},
  {id:'supernova',category:'Astrofísica avançada',name:'Supernova controlada',cost:18,desc:'Uma Supernova por missão e velocidade 3×.',needs:['neutron','powers']}
 ],
 facts:{asteroid:'Asteroides são corpos rochosos remanescentes da formação do Sistema Solar.',armored:'Alguns asteroides contêm metais e silicatos; a blindagem é uma mecânica do jogo.',iron:'Asteroides metálicos podem conter ferro e níquel e ter origem em corpos diferenciados.',ice:'Cometas contêm gelo e poeira. Ao se aproximarem do Sol, a sublimação forma a coma e as caudas.',fire:'Meteoros são fenômenos luminosos da entrada atmosférica. O meteoro ígneo espacial é uma representação de combate.',shield:'Escudos de energia são ficção do jogo; asteroides reais não possuem campos defensivos.',swarm:'Colisões podem fragmentar asteroides e formar famílias de pequenos corpos.',crystal:'Minerais dos asteroides registram processos físicos e químicos de sua formação.',phase:'Intangibilidade periódica é ficção usada como desafio de estratégia.',rogueMoon:'Luas orbitam corpos planetários; capturas e ejeções podem mudar essas trajetórias.',magnetic:'Materiais ferromagnéticos podem responder a campos magnéticos. A interferência da unidade é ficcional.',leech:'Transferências de energia orbital podem ocorrer em encontros gravitacionais. Roubar energia estelar é ficção.',jumper:'Perturbações gravitacionais podem alterar órbitas. Saltos instantâneos entre rotas são uma simplificação.',parasite:'Estrelas convertem energia por fusão nuclear. O parasita solar é um inimigo ficcional.',runner:'Na mesma órbita elíptica, um cometa é mais rápido no periélio e mais lento no afélio.',dark:'Matéria escura não é um fragmento negro visível; esta unidade é ficcional.',binaryObject:'Sistemas binários orbitam um centro de massa comum. A ligação de combate é uma simplificação.',boss:'Planetas errantes não orbitam uma estrela hospedeira. Eles não atacam sistemas deliberadamente.',binary:'Corpos de um sistema binário se movem ao redor de seu centro de massa.',blackhole:'Um buraco negro tem um horizonte de eventos. O laboratório newtoniano não descreve seu interior.',cometBoss:'A gravidade acelera um cometa à medida que ele se aproxima do periélio da mesma órbita.',neutronBoss:'Estrelas de nêutrons são remanescentes estelares extremamente densos; algumas são observadas como pulsares.'},
 synergies:[
  {a:'earth',b:'moon',name:'Maré lunar',desc:'Lentidão da Terra fortalecida.'},
  {a:'mars',b:'miniSun',name:'Plasma aquecido',desc:'Marte causa +20% de dano.'},
  {a:'mercury',b:'miniSun',name:'Carga solar',desc:'Mercúrio causa +15% de dano.'},
  {a:'uranus',b:'neptune',name:'Choque térmico',desc:'Eletricidade +45% em inimigos congelados.'},
  {a:'saturn',b:'gravity',name:'Anéis convergentes',desc:'Anéis atingem alvos presos no Poço G.'},
  {a:'jupiter',b:'earth',name:'Gigante gravitacional',desc:'Júpiter desacelera inimigos em um campo maior.'},
  {a:'venus',b:'mars',name:'Estufa de plasma',desc:'Queimaduras duram 50% mais.'},
  {a:'neutron',b:'gravity',name:'Colapso conjunto',desc:'Impactos de nêutrons causam +35% em alvos presos.'}
 ],

 challenges(){
  const BNCC='BNCC EM13CNT204 · CRMG EM13CNT204X'
  const INVEST='BNCC EM13CNT301 · CRMG EM13CNT210MG'
  const MODELS='BNCC EM13CNT201 · CRMG EM13CNT210MG'
  const choice=(q,options,correct,why,skill=BNCC)=>({kind:'choice',q,options,correct,why,skill})
  const task=(kind,q,why,extra={},skill=BNCC)=>({kind,q,why,skill,...extra})
  return [
   [
    choice('Um asteroide descreve uma órbita aproximadamente circular com rapidez constante. Por que ainda existe aceleração?',[
     'Porque a direção do vetor velocidade muda continuamente',
     'Porque a rapidez aumenta a cada instante',
     'Porque a gravidade deixa de atuar em metade da órbita',
     'Porque todo movimento circular ocorre sem força resultante'
    ],0,'A aceleração pode existir mesmo sem mudança no módulo da velocidade: no movimento circular, a direção do vetor velocidade muda e a aceleração aponta para o centro.',BNCC),
    choice('Um satélite artificial permanece em órbita ao redor da Terra principalmente porque...',[
     'possui velocidade tangencial enquanto a gravidade curva continuamente sua trajetória',
     'está longe o bastante para a gravidade da Terra ser nula',
     'seus motores precisam empurrá-lo o tempo todo para cima',
     'a atmosfera o sustenta como uma asa'
    ],0,'Uma órbita pode ser entendida como uma queda livre contínua: a gravidade fornece a aceleração centrípeta, enquanto a velocidade tangencial impede uma queda radial direta.',BNCC),
    choice('Uma sonda desloca-se 1 200 km em linha reta, no mesmo sentido, durante 60 s. Qual é o módulo de sua velocidade média nesse intervalo?',[
     '20 km/s','72 km/s','1 260 km/s','0,05 km/s'
    ],0,'O módulo da velocidade média é o módulo do deslocamento dividido pelo intervalo de tempo: 1 200/60 = 20 km/s.',INVEST)
   ],
   [
    task('focus','Posicione o Sol em um dos focos da órbita elíptica.','Na 1ª Lei de Kepler, o Sol ocupa um dos focos da elipse, e não necessariamente o centro geométrico.',{},BNCC),
    task('eccentricity','Ajuste a excentricidade para e = 0,60.','A excentricidade mede o alongamento da órbita: e = 0 é circular e, para uma elipse, 0 < e < 1.',{target:.6},INVEST),
    choice('Mantendo o mesmo semieixo maior, o que acontece com a forma da órbita quando a excentricidade aumenta de 0,20 para 0,70?',[
     'A órbita fica mais alongada','A órbita se torna um círculo perfeito','O Sol passa obrigatoriamente para o centro','O período orbital torna-se zero'
    ],0,'Quanto maior a excentricidade de uma elipse, mais alongada é sua forma. Uma circunferência corresponde a e = 0.',BNCC)
   ],
   [
    task('speed','Na mesma órbita elíptica, marque a região em que o planeta apresenta maior velocidade.','Pela 2ª Lei de Kepler, o corpo se move mais rapidamente no periélio e mais lentamente no afélio.',{},BNCC),
    task('areas','Para dois intervalos de tempo iguais, escolha a relação correta entre as áreas varridas pelo raio vetor.','A 2ª Lei de Kepler estabelece que áreas iguais são varridas em tempos iguais.',{},INVEST),
    choice('Um planeta leva 30 dias para percorrer um trecho próximo ao periélio e outros 30 dias para percorrer um trecho próximo ao afélio. Comparando as áreas varridas pelo raio que liga o planeta ao Sol, espera-se que elas sejam...',[
     'aproximadamente iguais','maior no periélio porque a velocidade é maior','maior no afélio porque a distância é maior','nulas no afélio'
    ],0,'A velocidade e o comprimento dos arcos mudam, mas a área varrida por unidade de tempo permanece constante.',BNCC)
   ],
   [
    task('order','Ordene as órbitas de 1 UA, 2 UA e 3 UA pelo período, do menor para o maior.','Para corpos que orbitam a mesma estrela, T²/a³ é constante. Portanto, órbitas maiores têm períodos maiores.',{},BNCC),
    task('period','Ajuste o semieixo maior até obter um período de aproximadamente 8 anos.','Para uma estrela com massa igual à do Sol e usando anos e UA, T² = a³. Se T = 8 anos, a = 4 UA.',{target:8},INVEST),
    choice('Para um planeta orbitando uma estrela de 1 massa solar, use T² = a³, com T em anos e a em UA. Se a = 9 UA, qual é aproximadamente o período orbital?',[
     '27 anos','9 anos','81 anos','3 anos'
    ],0,'T² = 9³ = 729; portanto T = √729 = 27 anos.',BNCC)
   ],
   [
    task('gravity','Dobre a distância entre os corpos e ajuste a simulação até F/F₀ = 0,25.','Pela Lei da Gravitação Universal, mantendo as massas constantes, F ∝ 1/r². Dobrar r reduz F a um quarto.',{target:.25},BNCC),
    task('mass','Mantenha a distância fixa e ajuste uma das massas para que a força dobre.','A força gravitacional é diretamente proporcional a cada uma das massas: F ∝ M·m.',{target:2},INVEST),
    choice('Dois corpos atraem-se com força F. Se as duas massas forem duplicadas e a distância entre seus centros for triplicada, a nova força será...',[
     '4F/9','9F/4','4F','F/9'
    ],0,'Pela relação F ∝ M·m/r²: duplicar as duas massas multiplica a força por 4, enquanto triplicar a distância divide por 9. Resultado: 4F/9.',BNCC)
   ],
   [
    task('escape','No modelo ideal G = M = r = 1, ajuste a velocidade inicial para a velocidade mínima de escape.','A velocidade de escape é vₑ = √(2GM/r). Nesse modelo, vₑ = √2 ≈ 1,414.',{target:Math.SQRT2},BNCC),
    choice('Dois planetas têm a mesma massa, mas o planeta B tem raio quatro vezes maior. Comparando as velocidades de escape na superfície, vₑ = √(2GM/r), temos...',[
     'vₑ(B) = vₑ(A)/2','vₑ(B) = 2vₑ(A)','vₑ(B) = 4vₑ(A)','vₑ(B) = vₑ(A)'
    ],0,'Com a mesma massa, vₑ ∝ 1/√r. Se o raio aumenta por um fator 4, a velocidade de escape é dividida por √4 = 2.',BNCC),
    choice('Para um mesmo corpo central e a mesma distância r, a velocidade de escape é maior que a velocidade orbital circular por qual fator?',[
     '√2','2','1/√2','4'
    ],0,'v_orb = √(GM/r) e vₑ = √(2GM/r). Logo, vₑ = √2·v_orb.',INVEST)
   ],
   [
    choice('As marés terrestres estão ligadas principalmente...',[
     'à diferença da atração gravitacional entre diferentes regiões da Terra',
     'ao desaparecimento periódico da gravidade durante a noite',
     'à rotação da Lua produzir vento no espaço',
     'à força gravitacional ser exatamente igual em toda a Terra'
    ],0,'Marés são efeitos de gradiente gravitacional: a atração não tem exatamente o mesmo valor e direção em todos os pontos de um corpo extenso.',BNCC),
    task('gravity','Ajuste a distância até a força gravitacional ficar aproximadamente na metade do valor inicial.','Como F/F₀ = 1/r², obter metade da força exige r ≈ √2 vezes a distância inicial.',{target:.5},INVEST),
    choice('Se a Lua estivesse significativamente mais próxima da Terra, mantendo as demais condições, a tendência seria de marés...',[
     'mais intensas, porque o gradiente gravitacional aumentaria','mais fracas, porque a gravidade lunar diminuiria','iguais, pois marés não dependem de distância','nulas, pois a Lua deixaria de atrair os oceanos'
    ],0,'A diferença de atração gravitacional entre o lado próximo e o lado distante da Terra cresce fortemente quando a distância à Lua diminui.',BNCC)
   ],
   [
    choice('Uma estrela de nêutrons mantém grande massa concentrada em um raio muito pequeno. Em comparação com um corpo de mesma massa e raio maior, sua velocidade de escape na superfície tende a ser...',[
     'maior','menor','igual a zero','independente do raio'
    ],0,'Como vₑ = √(2GM/r), reduzir muito o raio mantendo a massa aumenta a velocidade de escape.',BNCC),
    choice('Um pulsar é interpretado atualmente como...',[
     'uma estrela de nêutrons em rotação cujos feixes podem cruzar nossa linha de visão',
     'um planeta gasoso que pisca porque entra na sombra de sua estrela',
     'um cometa que emite pulsos por combustão',
     'uma região do espaço sem gravidade'
    ],0,'Pulsares são estrelas de nêutrons altamente magnetizadas e em rotação, observadas como pulsos quando seus feixes varrem nossa direção.',MODELS),
    choice('Por que a Gravitação Universal de Newton não é suficiente para descrever o horizonte de eventos de um buraco negro?',[
     'Porque fenômenos gravitacionais extremos exigem a descrição relativística do espaço-tempo',
     'Porque a gravidade deixa de existir perto de um buraco negro',
     'Porque Newton só estudou movimentos sem aceleração',
     'Porque buracos negros não possuem massa'
    ],0,'A gravitação newtoniana funciona como aproximação em muitos casos, mas horizontes de eventos exigem a Relatividade Geral.',MODELS)
   ]
  ]
 }
}

const waves=Content.stages
const questions=Content.challenges()
