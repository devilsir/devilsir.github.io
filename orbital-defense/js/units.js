/* Tabelas do combate: construções, inimigos, superbosses e lições.
   A ordem de unitDefs é a ordem do baralho e das teclas 1–0. */
const damageNames={kinetic:'Cinético',plasma:'Plasma',gravity:'Gravitacional',cryo:'Criogênico',pierce:'Perfurante',solar:'Solar',electric:'Elétrico'}
const damageColors={kinetic:'#ffd98a',plasma:'#ff7a4d',gravity:'#b48cff',cryo:'#7fe4ff',pierce:'#dfeeff',solar:'#ffc94d',electric:'#6fd3ff'}

const unitDefs={
 miniSun:{name:'Mini Sol',role:'Energia',cost:60,damage:0,rate:8,range:0,hp:110,kind:'harvest',damageType:'solar',color:'#ffc94d',tip:'Produz 40 de energia a cada 8 segundos. É ele que paga o resto da defesa.'},
 mercury:{name:'Mercúrio',role:'Atirador',cost:95,damage:36,rate:2.06,range:900,hp:122,kind:'shot',damageType:'kinetic',color:'#ffd98a',tip:'Barato e preciso. Bom contra rocha e cristal, fraco contra blindagem.'},
 jupiter:{name:'Júpiter',role:'Barreira',cost:175,damage:0,rate:0,range:0,hp:1450,kind:'barrier',damageType:'gravity',color:'#e0ab7c',blockDamageMultiplier:.50,tip:'Não ataca: segura a rota enquanto os outros atiram.'},
 belt:{name:'Cinturão',role:'Barreira',cost:65,damage:0,rate:0,range:0,hp:485,kind:'barrier',damageType:'kinetic',color:'#c9b49f',blockDamageMultiplier:.76,tip:'Barreira barata, para tapar uma rota em emergência.'},
 venus:{name:'Vênus',role:'Área',cost:175,damage:58,rate:3.55,range:820,hp:155,kind:'solarburst',damageType:'solar',color:'#ffdf94',tip:'Cada disparo explode em volta do alvo. Ótimo contra enxames.'},
 mars:{name:'Marte',role:'Queimadura',cost:145,damage:48,rate:3.0,range:850,hp:135,kind:'burn',damageType:'plasma',color:'#ff7a4d',tip:'O plasma continua queimando depois do impacto. Derrete gelo.'},
 uranus:{name:'Urano',role:'Congelamento',cost:180,damage:40,rate:3.4,range:800,hp:145,kind:'cryo',damageType:'cryo',color:'#7fe4ff',tip:'Congela e atrasa. A melhor resposta contra meteoros de fogo.'},
 earth:{name:'Terra',role:'Lentidão',cost:165,damage:35,rate:3.15,range:830,hp:165,kind:'slow',damageType:'gravity',color:'#8fb6ff',tip:'Sua gravidade desacelera o alvo e o deixa mais vulnerável.'},
 neptune:{name:'Netuno',role:'Raio em cadeia',cost:205,damage:42,rate:3.3,range:820,hp:150,kind:'chain',damageType:'electric',color:'#6fd3ff',tip:'O raio salta entre inimigos próximos e descarrega escudos.'},
 saturn:{name:'Saturno',role:'Barreira',cost:155,damage:0,rate:0,range:0,hp:1040,kind:'barrier',damageType:'pierce',color:'#ecd3a4',blockDamageMultiplier:.63,tip:'Barreira cujos anéis cortam quem encosta nela.'},
 gravity:{name:'Poço G',role:'Controle',cost:205,damage:14,rate:4.65,range:205,hp:195,kind:'well',damageType:'gravity',color:'#b48cff',tip:'Prende grupos ao redor e faz com que recebam mais dano.'},
 moon:{name:'Lua',role:'Satélite',cost:75,damage:0,rate:0,range:0,hp:205,kind:'moon',damageType:'kinetic',color:'#dfe6f5',tip:'Clique num planeta já colocado: a Lua absorve parte do dano e amplia o alcance dele.'},
 probe:{name:'Sonda',role:'Apoio',cost:100,damage:0,rate:4.5,range:360,hp:100,kind:'probe',damageType:'electric',color:'#9bf2e5',tip:'Marca inimigos das rotas vizinhas (+18% de dano) e amplia o alcance dos aliados por perto.'},
 pulsar:{name:'Pulsar',role:'Perfurante',cost:290,damage:77,rate:3.6,range:1100,hp:160,kind:'pierce',damageType:'pierce',color:'#bcdcff',tip:'O feixe atravessa até três inimigos em fila e ignora quase toda a armadura.'},
 collector:{name:'Coletora',role:'Energia',cost:205,damage:0,rate:0,range:620,hp:145,kind:'collector',damageType:'gravity',color:'#ffb36f',tip:'Buraco negro que recolhe sozinho as partículas de energia ao redor.'},
 janus:{name:'Janus',role:'Dois lados',cost:220,damage:39,rate:2.8,range:720,hp:150,kind:'dualshot',damageType:'kinetic',color:'#a9c4ff',tip:'Atira para a frente e para trás na mesma rota.'},
 neutron:{name:'Estrela de nêutrons',short:'Nêutrons',role:'Impacto',cost:490,damage:260,rate:6.5,range:950,hp:220,kind:'neutron',damageType:'pierce',color:'#a9e8ff',tip:'Lenta e cara, mas cada tiro atravessa a armadura e explode em área.'}
}

const enemyDefs=(()=>{
 const base={
  asteroid:{name:'Asteroide',tag:'ROCHA',hp:105,speed:27,coreDamage:1,size:62,reward:18,armor:0,shield:0,contactDps:19,behavior:'normal',resist:{kinetic:1.2,plasma:1,gravity:1,cryo:.9,pierce:1,solar:1,electric:.95}},
  armored:{name:'Asteroide blindado',tag:'BLINDADO',hp:230,speed:20,coreDamage:1,size:78,reward:31,armor:13,shield:0,contactDps:24,behavior:'armor',resist:{kinetic:.58,plasma:.82,gravity:1,cryo:.8,pierce:1.65,solar:.92,electric:.9}},
  ice:{name:'Cometa de gelo',tag:'GELO',hp:145,speed:39,coreDamage:1,size:76,reward:25,armor:1,shield:0,contactDps:18,behavior:'skater',resist:{kinetic:1,plasma:1.7,gravity:1.05,cryo:.25,pierce:.95,solar:1.25,electric:1}},
  fire:{name:'Meteoro ígneo',tag:'FOGO',hp:155,speed:51,coreDamage:1,size:86,reward:30,armor:2,shield:0,contactDps:25,behavior:'rage',resist:{kinetic:1,plasma:.28,gravity:1,cryo:1.85,pierce:.9,solar:.5,electric:.95}},
  shield:{name:'Asteroide escudado',tag:'ESCUDO',hp:165,speed:22,coreDamage:1,size:80,reward:40,armor:4,shield:145,contactDps:22,behavior:'shieldRegen',shieldRegen:7,resist:{kinetic:.86,plasma:1.05,gravity:1.55,cryo:.82,pierce:1,solar:1,electric:1.5}},
  swarm:{name:'Enxame orbital',tag:'ENXAME',hp:92,speed:44,coreDamage:1,size:88,reward:25,armor:0,shield:0,contactDps:16,behavior:'split',splitOnDeath:2,resist:{kinetic:.88,plasma:1.3,gravity:1.55,cryo:1.05,pierce:.68,solar:1.55,electric:1.45}},
  crystal:{name:'Asteroide cristalino',tag:'CRISTAL',hp:205,speed:25,coreDamage:1,size:78,reward:35,armor:4,shield:0,contactDps:21,behavior:'regen',regen:8,resist:{kinetic:1.45,plasma:.48,gravity:.85,cryo:1,pierce:1.18,solar:1.5,electric:.8}},
  phase:{name:'Fragmento de fase',tag:'FASE',hp:150,speed:30,coreDamage:1,size:74,reward:38,armor:2,shield:55,contactDps:20,behavior:'phase',resist:{kinetic:.62,plasma:.7,gravity:1.35,cryo:.7,pierce:1.3,solar:.82,electric:1.35}},
  boss:{name:'Planeta errante',tag:'CHEFE',hp:1050,speed:14,coreDamage:3,size:142,reward:155,armor:11,shield:210,contactDps:34,behavior:'rogueBoss',shieldRegen:5,resist:{kinetic:.82,plasma:.88,gravity:1.2,cryo:.78,pierce:1.2,solar:.9,electric:1.1}},
  binary:{name:'Binário hostil',tag:'CHEFE',hp:1220,speed:13,coreDamage:3,size:150,reward:170,armor:8,shield:250,contactDps:32,behavior:'binaryBoss',resist:{kinetic:.9,plasma:.9,gravity:1.35,cryo:.85,pierce:1.05,solar:1,electric:1.2}},
  blackhole:{name:'Microburaco negro',tag:'CHEFE',hp:1520,speed:11,coreDamage:4,size:152,reward:220,armor:6,shield:340,contactDps:38,behavior:'vortex',resist:{kinetic:.5,plasma:.62,gravity:.4,cryo:.62,pierce:1.45,solar:.75,electric:.82}}
 }
 // Variações: herdam tudo do corpo de origem e trocam só o que muda.
 const from=(id,changes)=>({...base[id],...changes,resist:{...base[id].resist,...changes.resist}})
 return {
  ...base,
  iron:from('armored',{name:'Asteroide de ferro',tag:'FERRO',hp:340,speed:16,armor:22,reward:40,resist:{pierce:1.8}}),
  rogueMoon:from('armored',{name:'Lua errante',tag:'MASSA',hp:470,speed:17,armor:10,size:100,reward:45,behavior:'heavy'}),
  magnetic:from('shield',{name:'Asteroide magnético',tag:'MAGNÉTICO',hp:260,shield:70,behavior:'magnetic',reward:43}),
  leech:from('phase',{name:'Sanguessuga G',tag:'DRENAGEM',behavior:'leech',shield:0,hp:210,reward:42}),
  jumper:from('ice',{name:'Saltador orbital',tag:'SALTO',behavior:'jumper',hp:230,speed:34,reward:37}),
  parasite:from('fire',{name:'Parasita solar',tag:'PARASITA',behavior:'parasite',speed:28,hp:240,reward:40}),
  runner:from('ice',{name:'Cometa corredor',tag:'PERIÉLIO',behavior:'runner',hp:175,speed:36,reward:32}),
  dark:from('phase',{name:'Fragmento de matéria negra',tag:'FICCIONAL',behavior:'dark',hp:320,shield:0,reward:48,resist:{kinetic:.4,plasma:.6,gravity:1.35,cryo:.7,pierce:1.5,solar:.8,electric:.7}}),
  binaryObject:from('asteroid',{name:'Objeto binário',tag:'VÍNCULO',hp:180,speed:24,behavior:'linked',reward:24}),
  cometBoss:from('boss',{name:'Grande cometa',hp:1550,speed:19,behavior:'cometBoss',armor:5,shield:90,resist:{kinetic:1,plasma:1.7,gravity:1.3,cryo:.25,pierce:.95,solar:1.25,electric:1}}),
  neutronBoss:from('boss',{name:'Pulsar hostil',hp:1900,speed:13,behavior:'neutronBoss',armor:12,shield:250,reward:220})
 }
})()
const BOSS_TYPES=['boss','binary','blackhole','cometBoss','neutronBoss']
const BOSS_BEHAVIORS=['rogueBoss','binaryBoss','neutronBoss','cometBoss','solarBoss','vortex']

const superBosses=[
 {name:'Colosso Binário',behavior:'binaryBoss',img:'binarySuper',hp:1900,speed:10,size:168,armor:13,shield:420,coreDamage:3,contactDps:44,resist:{kinetic:.72,plasma:.78,gravity:1.05,cryo:.72,pierce:1.2,solar:.85,electric:1.05}},
 {name:'Cometa Titã',behavior:'cometBoss',img:'bossComet',hp:2300,speed:15,size:168,armor:10,shield:360,coreDamage:3,contactDps:48,resist:{kinetic:.82,plasma:.35,gravity:1,cryo:1.7,pierce:1.05,solar:.38,electric:.95}},
 {name:'Planeta Errante Ômega',behavior:'rogueBoss',img:'boss',hp:2800,speed:9.5,size:168,armor:17,shield:520,coreDamage:4,contactDps:54,resist:{kinetic:.62,plasma:.75,gravity:1.15,cryo:.68,pierce:1.42,solar:.82,electric:1.1}},
 {name:'Anomalia Solar',behavior:'solarBoss',img:'bossSolar',hp:3350,speed:10.5,size:168,armor:11,shield:650,coreDamage:4,contactDps:58,resist:{kinetic:.78,plasma:.25,gravity:1.12,cryo:1.8,pierce:1.12,solar:.22,electric:.9}},
 {name:'Serpente do Vazio',behavior:'vortex',img:'bossSerpent',hp:4100,speed:9,size:168,armor:19,shield:800,coreDamage:5,contactDps:64,resist:{kinetic:.58,plasma:.62,gravity:.55,cryo:.7,pierce:1.55,solar:.7,electric:.75}}
]

const behaviorText={
 normal:'Segue a rota sem truques.',armor:'A blindagem reduz cada impacto.',rage:'Acelera quando perde metade da vida.',skater:'Desliza rápido pela rota.',shieldRegen:'O escudo volta se você parar de atacar.',split:'Divide-se ao ser destruído.',regen:'Recupera vida se você parar de atacar.',phase:'Fica intangível em pulsos.',
 rogueBoss:'Emite ondas de ruptura; na terceira fase empurra construções próximas.',binaryBoss:'Recarrega o escudo a cada fase.',vortex:'Desvia projéteis e bloqueia espaços ao redor.',cometBoss:'Acelera conforme se aproxima do Sol.',neutronBoss:'Seus pulsos desligam construções próximas.',solarBoss:'Solta explosões térmicas.',
 heavy:'Muito pesado: quase não é empurrado.',magnetic:'Deixa torres elétricas mais lentas.',leech:'Interrompe os Mini Sóis por perto.',jumper:'Troca de rota.',parasite:'Desliga os Mini Sóis por perto.',runner:'Acelera perto do Sol.',dark:'Resiste ao dano comum.',linked:'Se o par cai, o sobrevivente se enfurece.'
}
const behaviorLabel=kind=>behaviorText[kind]||''

const lessons=[
 {kicker:'1ª lei de Kepler',title:'Órbitas são elipses',text:'Kepler mostrou que os planetas descrevem elipses, com o Sol em um dos focos. O círculo é o caso particular em que os dois focos coincidem.',formula:'0 ≤ e < 1'},
 {kicker:'2ª lei de Kepler',title:'Mais perto do Sol, mais rápido',text:'A linha que liga o planeta ao Sol varre áreas iguais em tempos iguais. Por isso o planeta acelera perto do periélio e desacelera perto do afélio.',formula:'ΔA / Δt = constante'},
 {kicker:'3ª lei de Kepler',title:'A distância muda o período',text:'Em torno da mesma estrela, o quadrado do período é proporcional ao cubo do semieixo maior. Órbitas maiores levam muito mais tempo.',formula:'T² ∝ a³'},
 {kicker:'Gravitação de Newton',title:'Massa atrai, distância enfraquece',text:'A força cresce com as duas massas e cai com o quadrado da distância. Dobrar a distância reduz a força a um quarto.',formula:'F = G · M · m / r²'},
 {kicker:'Síntese',title:'Kepler descreve, Newton explica',text:'As leis de Kepler descrevem como os planetas se movem; a gravitação de Newton explica por quê. Perto de um buraco negro, nem Newton basta: é preciso a relatividade geral.',formula:'T² = (4π² / GM) · a³'},
 {kicker:'Velocidade de escape',title:'Energia para escapar',text:'Sem ar e sem motor ligado, existe uma velocidade mínima para nunca mais cair de volta. Dobrar a massa central aumenta essa velocidade por √2.',formula:'vₑ = √(2GM / r)'},
 {kicker:'Marés',title:'Diferenças que fazem força',text:'As marés existem porque a gravidade não é igual em todos os pontos de um corpo extenso: o lado mais próximo é puxado com mais força que o lado distante.',formula:'ΔF ∝ 1 / r³'}
]

/* Imagens que o jogo realmente desenha. Os planetas esféricos são
   transformados em globos que giram (js/art.js). */
const imageMap={}
for(const id of Object.keys(unitDefs))imageMap[id]=`defender_${id}.png`
for(const id of [...Object.keys(enemyDefs),'binarySuper','bossComet','bossSolar','bossSerpent'])imageMap['enemy_'+id]=`enemy_${id==='shield'?'magnetic':id==='cometBoss'?'bossComet':id}.png`
for(const [id,u] of Object.entries(unitDefs))u.img=id
for(const [id,e] of Object.entries(enemyDefs))e.img='enemy_'+id
for(const b of superBosses)b.img='enemy_'+b.img
const imgs={}
for(const [k,v] of Object.entries(imageMap)){const i=new Image();i.src=assetPath(v);imgs[k]=i}
