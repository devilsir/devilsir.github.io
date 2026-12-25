// =============================================================================
// game/npc/lines.js — Tudo o que os NPCs dizem (só texto). O gerador de vozes
// (tools/voices/gen_npc_voices.mjs) lê este arquivo: MUDOU OU CRIOU UMA FALA, rode
// o gerador; sem voz gravada, a pessoa resmunga e a legenda aparece igual.
//   Voz = facção + gênero (game/voice/cast.js). As saudações básicas de cada grupo
//   ficam em FACTIONS[f].greet; as dicas de nível, em BIOME_TIPS (game/lore.js).
//   Entre parênteses = pensamento/aviso do jogo: aparece, mas ninguém fala.
// =============================================================================

/** Mais saudações, somadas às de FACTIONS[f].greet. */
export const GREET = {
  meg: {
    friendly: ['Aí está você. Eu ganhei a aposta: disse que você voltava.', 'Entra na luz. Assim eu paro de apontar a lanterna pra sua cara.'],
    neutral: ['Alto. Mãos onde eu veja. …Certo, você tem o número normal de dedos.', 'Civil no setor. Tá perdido ou tá com pressa? As duas coisas matam.'],
    unfriendly: ['Fala rápido. Eu tenho um relatório pra escrever e você tá nele.'],
  },
  bntg: {
    friendly: ['Pra você eu até limpo o balcão! O que vai ser?', 'Olha só quem tem bom gosto e bolso fundo.'],
    neutral: ['Pode mexer. Quebrou, pagou. Sumiu, a gente conversa.', 'Bem-vindo ao melhor negócio deste corredor. É o único negócio deste corredor.'],
    unfriendly: ['Mostra o dinheiro primeiro. Depois a gente finge que se gosta.'],
  },
  errantes: {
    friendly: ['Achou a gente de novo. Você tá aprendendo a andar.', 'Chega mais. Tem lugar no chão, que é onde tem lugar.'],
    neutral: ['Você anda pesado. Gente nova sempre anda pesado.', 'Não precisa correr. Ninguém aqui chega primeiro a lugar nenhum.'],
    unfriendly: ['A gente não briga. A gente só vai embora. Aprende com isso.'],
  },
  culto: {
    friendly: ['Você brilha um pouco mais hoje. Elas notaram.', 'Senta. Fecha os olhos. Escuta a nota.'],
    neutral: ['Você ouviu? …Não? Vai ouvir.', 'Cada lâmpada é um olho aberto. Seja educado com elas.'],
    unfriendly: ['Você cheira a pilha e a pressa. Apaga essa coisa.'],
  },
  saqueadores: {
    friendly: ['Ih, chegou o reforço! Fica à vontade, menos com as minhas coisas.', 'Tu sumiu, a gente quase vendeu teu lugar.'],
    neutral: ['Bonita câmera. Seria uma pena se ela mudasse de dono.', 'Relaxa, ninguém vai te roubar. Ninguém vai te roubar AINDA.'],
    unfriendly: ['Tu tem uns cinco segundos pra ser interessante.'],
  },
  independentes: {
    friendly: ['Você voltou! Ninguém volta. Que bom que você voltou.', 'Eu guardei um lugar pra você. É só chão, mas eu guardei.'],
    neutral: ['Você é de verdade? Pisca duas vezes. …Tá, você é de verdade.', 'Oi. Desculpa, eu desaprendi a conversar. Oi.'],
    unfriendly: ['Por favor, eu já não tenho mais nada pra ninguém levar.'],
  },
};
/** Amizade alta: qualquer grupo. */
export const HELLO_FRIEND = ['Olha quem tá vivo! Chega aqui, chega.', 'Eu tava falando de você agora mesmo. Bem. Quase tudo bem.', 'Meu dia melhorou. Se é que é dia.'];
/** Voltou a falar logo depois. */
export const HELLO_AGAIN = ['De novo? Esqueceu alguma coisa?', 'Fala.', 'Eu ainda tô aqui. Infelizmente.'];

/** "Como você veio parar aqui?" — cada pessoa conta sempre a mesma. */
export const ORIGIN = {
  meg: [
    'Eu era eletricista. Fui trocar uma lâmpada no terceiro andar de um prédio que só tinha dois. Quando percebi, já tinha subido.',
    'Vim numa equipe de busca. Doze pessoas. A gente achou quem procurava. Aí perdeu o caminho, e agora procuram a gente.',
    'Entrei de propósito. Meu irmão caiu antes. Eu li tudo que existia sobre este lugar. Metade era mentira. A outra metade era pior.',
  ],
  bntg: [
    'Eu tinha uma loja de esquina. Um dia abri a porta do estoque e o estoque não acabava mais. Qualquer comerciante teria entrado.',
    'Me encostei numa parede pra fugir de um cobrador. Funcionou. Ele nunca mais me achou.',
    'Eu dormi no ônibus e acordei no ponto final. Só que o ponto final era aqui. Ainda tô com o bilhete.',
  ],
  errantes: [
    'Saí de casa pra comprar pão. Virei na rua de sempre. A rua de sempre virou comigo. Isso faz uns quatro anos.',
    'Eu nasci andando, minha mãe dizia. Ela caiu comigo no colo. Este corredor é a coisa mais parecida com casa que eu tive.',
    'Eu tava num museu e pulei a cordinha. Só pra ver de perto. Vi de perto.',
  ],
  culto: [
    'Eu tinha insônia. Passava a noite ouvindo a lâmpada da cozinha. Uma noite ela parou de zumbir e falou o meu nome. Eu fui.',
    'Me disseram que eu estava doente. Aqui ninguém me diz isso. Aqui, quem não ouve é que está doente.',
    'Fui sepultar meu marido. A luz da capela piscou três vezes. Quando voltou, a capela não tinha mais porta, e eu não tinha mais tristeza.',
  ],
  saqueadores: [
    'Fui roubar cobre numa obra abandonada. Puxei o fio. O fio não acabava. Aí eu olhei pra trás e a obra tinha acabado.',
    'Fuga, mano. Pulei o muro certo na hora errada. A polícia ainda deve tá esperando do outro lado.',
    'Aposta. Vinte reais pra dormir no prédio fechado. Alguém lá em cima me deve vinte reais.',
  ],
  independentes: [
    'Eu escorreguei no banho. Juro. Fechei os olhos na minha casa e abri aqui, de toalha. Demorou dois níveis pra eu achar uma calça.',
    'Eu tava brincando de esconde-esconde com a minha filha. Eu me escondi bem demais.',
    'Não lembro. Eu lembro do antes e lembro do aqui. O meio tá branco, como quando a luz estoura numa foto.',
  ],
};

/** Conversa fiada ("Bater papo"). */
export const SMALLTALK = {
  meg: ['Mapeamos três corredores hoje. Dois sumiram de novo.', 'Se ouvir assobio no Nível 0, é o Clark. Não corre, só se afasta.', 'Nunca toque em pássaros azuis. Ordem direta do comando.', 'Se a voz de alguém te chamar de longe, olha pela câmera antes de ir. Perdemos dois assim.', 'Eu durmo de bota. Pergunta pra qualquer um que dormiu descalço. Ah, é. Não dá.'],
  bntg: ['Tudo tem preço aqui. Até conversa. Mas essa é por conta da casa.', 'Gravação boa de entidade vale mais que pilha. Lembre disso.', 'Semente de girassol anda cara. Os malucos da arara compram tudo.', 'Já me ofereceram um dente como pagamento. Não era da pessoa. Eu aceitei, claro.', 'Sabe o que mais vende? Relógio. Nenhum funciona. O povo só quer dar corda em alguma coisa.'],
  errantes: ['A gente anda para não enlouquecer. Parar é pior.', 'Uma vez dormi num corredor e acordei em outro nível.', 'Conhece os Seguidores? Fique longe deles e da ave.', 'Quando o carpete seca, vira à esquerda. Não me pergunta por quê. Só vira.', 'Lugar que lembra a sua casa é o lugar mais perigoso que tem.'],
  culto: ['O zumbido fala com quem escuta de verdade.', 'As lâmpadas piscam quando os anjos passam.', 'Aquela ave azul é uma falsa deusa. O zumbido é o único deus.', 'Você sonha com janelas? Isso passa. Elas não gostam de janelas.', 'Um anjo parou atrás de mim ontem. Eu não me virei. Foi o dia mais feliz da minha vida.'],
  saqueadores: ['Tu até que é gente boa pra quem anda de câmera.', 'Território nosso, regra nossa. Mas contigo dá pra conversar.', 'Vi uns malucos de pena azul arrastando um cara. Nem a gente faz isso.', 'Pedra. Leva pedra. Joga longe e a coisa vai atrás. Na terceira ela já não cai.', 'Eu roubei um cara que não tinha sombra. Devolvi tudo. Devolvi até coisa que não era dele.'],
  independentes: ['Às vezes eu acho que ouço minha casa do outro lado da parede.', 'Valeu por parar pra conversar. Faz tempo que ninguém fala comigo.', 'Se algum dia eu achar a saída, te chamo. Prometo.', 'Eu dou nome pras lâmpadas. Aquela ali é a Marlene. A Marlene tá piscando muito.', 'Eu treino a minha voz todo dia, baixinho. Tenho medo de esquecer como ela é.'],
};
// sobre os lugares e as coisas dos níveis mais fundos
SMALLTALK.meg.push('Se a pessoa não pisca, você não dá as costas. Isso é protocolo.', 'A equipe do shopping parou de responder na quarta seção. Agora o rádio deles só toca música.', 'A Nona Estrada tem trezentas estacas. A gente fincou duzentas e oitenta.');
SMALLTALK.bntg.push('Tem um sujeito no Nível 40 que troca ficha por mercadoria. Quatro braços. Negocia por dois.', 'Comprei um trigal inteiro no Dez. Ninguém avisou que o espantalho vinha junto.', 'Na cidade do Onze o aluguel é de graça. Ninguém pergunta por quê.');
SMALLTALK.errantes.push('No Onze eu dormi numa cama. Uma cama! Quando acordei, ela tava em outra rua.', 'Se ouvir onda no escuro, vai atrás. Eu fui. Valeu a pena e não valeu.', 'Na cidade desenhada eu acenei pra uma casa. Ela lembra de mim até hoje.');
SMALLTALK.culto.push('Ao Nível 6 as lâmpadas não vão. Nós não falamos do Nível 6.', 'Existe um pátio com uma janela vazia. Toda noite eu sonho que ela é a minha.');
SMALLTALK.saqueadores.push('A gente tentou roubar o shopping. O shopping roubou a gente.', 'Aquele cachorro sem dono não é cachorro. Encara o bicho e anda de ré. De nada.', 'Deixei uma armadilha de urso no corredor. Esqueci qual corredor.');
SMALLTALK.independentes.push('Joguei um dia inteiro numa pizzaria. Ganhei. Não sei o quê.', 'Um telefone tocou na rua e eu atendi. Era eu, pedindo pra não atender.');
SMALLTALK.jerry = ['Jerry falou comigo hoje. Disse meu nome. Todos saúdam Jerry.', 'Antes eu tinha medo. Agora eu tenho Jerry.', 'Você vai entender quando tocar nele. Todo mundo entende.'];
/** Já conversaram demais por agora. */
export const TALKED_OUT = ['A gente já gastou o assunto por hoje. Se é que existe hoje.', 'Me deixa pensar em alguma coisa nova pra contar.'];

/** "Como estão as coisas neste andar?" (o resumo de quem manda vem depois, por escrito). */
export const FLOOR = {
  meg: 'Tranquilo é uma palavra forte. Vou te passar o que a gente sabe.',
  bntg: 'Informação também é mercadoria. Mas essa eu te dou, pra você voltar.',
  errantes: 'A gente só passa. Mas quem passa, vê.',
  culto: 'As lâmpadas contam tudo a quem pergunta com respeito.',
  saqueadores: 'Quem manda aqui? Depende de quem tá olhando.',
  independentes: 'Eu fico quieto e escuto os outros. Ouvi umas coisas.',
  jerry: 'Jerry sabe. Jerry sempre sabe. Jerry conta pra quem pergunta.',
};

export const BYE = {
  meg: ['Fica na luz.', 'Olho aberto lá fora.'],
  bntg: ['Volte sempre. Volte rico.', 'E fala bem da gente por aí!'],
  errantes: ['A gente se cruza.', 'Bom caminho. Ou caminho, pelo menos.'],
  culto: ['Que elas te vejam.', 'Vai. O zumbido vai junto.'],
  saqueadores: ['Sai pela sombra. Mas não pela NOSSA sombra.', 'Falou. Olha pra trás de vez em quando.'],
  independentes: ['Você volta? …Tudo bem se não voltar.', 'Se cuida, tá?'],
};

/** Reações curtas (qualquer grupo). */
export const REPLY = {
  hostile: 'Some daqui antes que eu chame os outros.',
  thanks: ['Pra mim? …Ninguém me dá nada faz tempo.', 'Não vou esquecer isso.', 'Isso vale mais do que você imagina.'],
  provoked: ['Repete. Repete, se tem coragem.', 'Você escolheu o corredor errado.'],
  robbed: 'LADRÃO! Pega ladrão!',
  job: 'Tenho uma coisa pra você, sim.',
  noJob: 'Agora, nada. Passa mais tarde.',
  busy: 'Você já tá atolado de tarefa. Termina uma antes.',
  accept: 'Fechado. Volta vivo.',
  done: 'Obrigado. Isso ajuda mais do que você imagina.',
  askJoin: 'Entrar no seu grupo? Deixa eu pensar…',
  already: 'Já te respondi. Me dá um tempo.',
  never: 'Com você? Nunca.',
  grudge: 'Depois do que você fez? Esquece.',
  crowded: 'Seu grupo já tem gente demais. Alguém ia sobrar, e eu sei quem.',
  more: ['Mais alguma coisa?', 'O que mais?', 'Diz.'],
  forMe: 'Pra mim?',
};

export const YES = {
  meg: 'Ordens são ordens… mas lá fora quem morre é gente. Tô contigo.',
  bntg: 'Negócio fechado. Sócio, não empregado, entendeu?',
  errantes: 'Andar sozinho cansa. Bora.',
  culto: 'O zumbido me disse que você viria. Eu vou.',
  saqueadores: 'Cansei desses canos. Mas se me trair, já era.',
  independentes: 'Sério? Eu… eu adoraria. Obrigado!',
};
export const NO = {
  meg: 'Não abandono meu posto. Mas valeu a consideração.',
  bntg: 'Sem chance. Meus clientes precisam de mim.',
  errantes: 'Ainda não. Talvez no próximo corredor.',
  culto: 'Minha família é o Culto. Vá em paz.',
  saqueadores: 'Há! Tu não paga o suficiente.',
  independentes: 'Não te conheço direito ainda… quem sabe depois.',
};

/** Resmungos: abrem uma fala que não tem gravação própria. */
export const FILL = ['Hm.', 'Olha…', 'É o seguinte.', 'Escuta só.', 'Pois é.'];

// ---- conversas entre dois NPCs (game/npc/chat.js) ---------------------------
/** Grupos que usam as conversas gerais além das suas. */
export const CHATTY = ['meg', 'bntg', 'errantes', 'independentes'];
export const TALKS = {
  _: [
    ['Dormiu?', 'Fechei o olho. Não é a mesma coisa.', 'É o que tem.'],
    ['Que dia é hoje?', 'Parei de contar no quarenta e poucos.', 'Então é domingo. Eu escolho domingo.'],
    ['Você também ouviu, ontem à noite?', 'Não tem noite aqui.', 'Você entendeu.'],
    ['Lembra do cheiro de chuva?', 'Não começa.', 'Só perguntei.'],
    ['Se um dia eu sumir, não me procura.', 'Eu ia procurar.', 'Eu sei. Por isso tô falando.'],
  ],
  meg: [
    ['Contato no setor leste, ontem.', 'Perseguiu?', 'Perdeu a gente e ficou rondando. Elas procuram, agora.', 'Anota isso.'],
    ['Quantas pilhas sobraram?', 'Seis. Quatro, se a sua contar.', 'Conta como quatro.'],
    ['Regra um?', 'Se ela parou e olhou, sai da vista na hora.', 'Regra dois?', 'Não volta pelo mesmo corredor.'],
  ],
  bntg: [
    ['Três pilhas por uma lata?', 'Duas, e você carrega.', 'Fechado. Ladrão.', 'Comerciante.'],
    ['O pessoal dos túneis atrasou de novo.', 'Então o preço subiu de novo.'],
  ],
  errantes: [
    ['Pra que lado?', 'Pra onde o chão estiver mais gasto.', 'E se for das coisas?', 'Aí é pro outro.'],
    ['Minha avó dizia: armário fechado não é armário vazio.', 'Sua avó esteve aqui?', 'Não. Mas estava certa.'],
  ],
  culto: [
    ['Ouviu a nota de hoje?', 'Sessenta. Pura.', 'Ela está contente conosco.'],
    ['Um deles passou por mim. Tão perto.', 'E você?', 'Não respirei. Ele sorriu, eu acho.'],
    ['A lâmpada do fundo se apagou.', 'Ela não se apagou. Ela fechou os olhos.'],
  ],
  saqueadores: [
    ['Quem tá de vigia?', 'Você.', 'Desde quando?', 'Desde agora.'],
    ['Joguei uma pedra no corredor e a coisa foi atrás.', 'E voltou?', 'Voltou. Na terceira pedra ela nem ligou.'],
    ['Sumiu uma lata da minha mochila.', 'Que mochila?', '…Devolve a mochila.'],
  ],
  jerry: [['Você sonhou com ele?', 'Azul. Tudo azul.', 'Todos saúdam Jerry.', 'Todos saúdam Jerry.']],
};
export const TIP_TALK = ['Alguma novidade?', 'Vou me lembrar disso.'];

/** Viu uma entidade. {w} = "atrás de você"…; {W} com maiúscula. */
export const SHOUT = ['CORRE!', 'Ela tá vindo!', 'Sai daí! SAI!'];
export const WARN = { loud: '{W}!', quiet: 'Shh… {w}.', still: 'Shh… não se mexe.' };
export const BEARINGS = ['bem na sua frente', 'atrás de você', 'à sua esquerda', 'à sua direita'];
export const fill = (t, w) => t.replace('{w}', w).replace('{W}', w[0].toUpperCase() + w.slice(1));

// ---- diálogos "clássicos" ----------------------------------------------------
export const RUMOR = [
  'Dizem que tem uma porta de hospital em algum lugar. Quem atravessa ouve sirene e não para de correr.',
  'As Poolrooms ficam atrás da porta 37 do Hub. Tenho a chave… por um preço.',
  'No Hotel, use os elevadores. Escada não existe lá.',
  'Peças da Subestação valem ouro. Bem, valem pilhas.',
  'Se um dia achar um rádio chiando sozinho, ouça. Às vezes eles falam códigos.',
  'No Nível 6 lanterna não presta. Bastão de luz presta. Eu tenho bastão de luz.',
  'O Pat, da pizzaria, guarda uma chave do Hub na prateleira de cima. Quarenta e cinco fichas.',
  'Na Talassofobia, nade devagar. Quem espirra água vira notícia.',
];
export const SURVIVOR = {
  water: 'Você… teria Água de Amêndoas? Minha cabeça não para de girar.',
  escort: 'Não consigo sair sozinho. Me leva até uma porta? Qualquer saída serve.',
  thanks: 'Obrigado… obrigado. Eu tinha esquecido o gosto de alguma coisa boa.',
  again: 'Obrigado de novo. Tome cuidado.',
  following: 'Estou logo atrás de você. Me leve até uma porta, qualquer porta…',
  found: 'Achei que ninguém viria… Faz tanto tempo.',
  shortcut: 'Eu conheço um atalho, vou na frente. Toma isto.',
};
export const CLARK = {
  hello: ['Arr… mais um náufrago! Bem-vindo a bordo deste navio sem mar, marujo.', 'Alto lá! Ah, é só você. Pensei que fosse a coisa que anda sem fazer barulho.', 'Capitão Clark, ao seu dispor. Meu navio afundou e eu… continuei afundando. Até aqui.'],
  origin: 'Uma tempestade, um redemoinho e um estalo. Quando abri os olhos, o oceano tinha virado carpete molhado e o céu, essas lâmpadas que zumbem. Ainda escuto as ondas… às vezes acho que são as paredes respirando.',
  wind: 'Um velho lobo do mar aprende a ler o vento. Aqui, leia as luzes.',
  food: 'Um biscoito de bordo, uma ração, qualquer coisa! Traga comida e eu divido meu tesouro com você.',
  gift: 'Hah! Comida de verdade! Tome: duas pilhas e uma garrafa de Água de Amêndoas. Achei num baú… quer dizer, numa caixa de papelão.',
  bye: 'Bons ventos, marujo. Se sentir vento, corra.',
};

/** O que VOCÊ diz (voz do Nando) ao escolher uma opção. */
export const PLAYER = [
  'Quero negociar.', 'Tem algum trabalho pra mim?', 'Como você veio parar aqui?', 'E aí, como você tá?', 'Quer vir com a gente?', 'Já ouviu falar de Jerry?',
  'Como estão as coisas neste andar?', 'Trouxe uma coisa pra você.', 'Toma, é seu.', 'Alguma dica sobre este lugar?', 'Ouviu falar de algo estranho por aí?', 'Vocês compram gravações?',
  'Eu aceito.', 'Agora não.', 'Até mais.', 'Se cuida.', 'Você tá me encarando por quê?', 'Aqui está o que você pediu.', 'Preciso ir.', 'Toma, uma Água de Amêndoas.', 'Vem comigo. Fica perto.',
  'Vamos. O caminho até o abrigo está marcado.', 'Como um pirata veio parar aqui?', 'Tem algo pra trocar?', 'Espera aqui um pouco.', 'Vem comigo.', 'Deixa que eu sigo daqui.', 'Todo mundo comigo!', 'Todo mundo parado aqui.',
  'Se aparecer alguma coisa, a gente ataca junto.', 'Chega de brigar. Só foge dessas coisas.', 'Você tá bem?', 'Me lembra: qual é o seu talento?', 'Vem com a gente.', 'Prova que é você.', 'Espera aqui. Eu já volto.', 'Bom te ver.',
  'Pode seguir seu caminho. Obrigado por tudo.', 'Todos saúdam Jerry!', 'Quem é Jerry?', 'Onde está Jerry?', 'Jerry é só um passarinho feio.', 'Vem comigo, Jerry!', 'Fica aqui, Jerry.', 'Nada, deixa pra lá.', 'O que te assusta neste lugar?',
];

/** Pat, o atendente de quatro braços do Nível 40 (game/arcade.js). */
export const PAT = {
  hello: ['Bem-vindo à Roller Rockin! Mesa para um? Mesa para… quantos vocês forem?', 'Oi, oi! Pode deixar o casaco comigo. Eu tenho mão sobrando.', 'Olha só, cliente com rosto! Hoje o dia tá bom.'],
  again: 'Pode falar. Eu escuto com uma orelha e enxugo com três mãos.',
  shop: 'Ficha na mesa, prêmio na mão. Qual vai ser?',
  poor: 'Ih, tá faltando ficha. Joga mais uma partida que eu guardo pra você.',
  sold: 'É seu! Cuida bem. Prêmio aqui não tem troca, só tem saudade.',
  place: 'É uma pizzaria. Tem jogo, tem boliche, tem pizza. O dono saiu pra comprar guardanapo faz uns trinta e oito anos. Eu fiquei tomando conta.',
  others: 'Os Clientes. Eles pagam direitinho e nunca reclamam. Só não encosta na máquina deles. Teve um rapaz que encostou, e hoje ele é cliente também.',
  arms: 'Quatro, é. Eu entrei com dois. O movimento foi aumentando, sabe como é.',
  pizza: 'Sempre sobra! Meia queijo, meia… a outra metade é surpresa. Come enquanto tá quente. Ela sempre tá quente.',
  bye: ['Volta sempre! Sério. Volta.', 'Cuidado com o degrau! Não tem degrau. Mas cuidado.'],
};

/** Transmissões da M.E.G. (game/happenings.js, broadcast): o jogo cumpre o que elas dizem. */
export const RADIO = {
  calm: ['Aqui é a Base Alfa. Nada a relatar neste setor. Quando não há nada a relatar, a gente relata mesmo assim.', 'Aqui é a Base Alfa. Lembrete: gente de verdade pisca. Confiram uns aos outros.', 'Base Alfa para todos. Se a sua sombra estiver andando antes de você, mude de corredor.'],
  blackout: ['Atenção, setor inteiro. Queda de energia em vinte segundos. Achem uma parede e fiquem nela.', 'Base Alfa, urgente. As luzes vão cair em onda. Não corram. Quem gosta do escuro gosta mais de quem corre.'],
  supply: ['Base Alfa. Estamos soltando uma caixa de suprimentos perto do último sinal de vocês. Vai fazer barulho.', 'Suprimento a caminho. Ele não respeita teto. Saiam de baixo.'],
  near: ['Base Alfa. Temos um ponto se mexendo perto de você, e ele não é nosso.', 'Quem estiver ouvindo: você não está sozinho neste andar. Passando a direção.'],
};
/** O telefone que toca (game/happenings.js, payphone). */
export const PHONE = {
  tip: ['Não desliga. Eu só tenho uma ficha. Anota estes números.', 'Eu achei uma porta e um papel com um código. Eu não vou usar. Usa você.'],
  me: ['Você atendeu. Da outra vez você não atendeu.', 'Oi. Sou eu. Quando você ligar pra cá, fala devagar.', 'Não olha pra trás agora. Agora pode.'],
  gift: ['Deixei uma coisa atrás de você. Não precisa agradecer.', 'Eu perdi isto aí onde você está. Fica com ele.'],
  child: ['Mãe? O moço sem rosto disse que era pra ligar pra casa.', 'Vocês já podem vir me buscar.'],
  silence: [],
};

/** "O que te assusta neste lugar?" */
export const FEARS = {
  meg: 'O silêncio. Quando a lâmpada para de zumbir, eu já tô com o dedo no gatilho.',
  bntg: 'Acabar o estoque. …Tá. E aquela coisa que sorri no escuro.',
  errantes: 'Chegar. Passar tanto tempo andando e um dia chegar em algum lugar.',
  culto: 'O escuro. Não pelo que tem nele. Pelo que não tem.',
  saqueadores: 'Eu? Nada. …O Rato. O Rato me assusta, depois que ele voltou sorrindo.',
  independentes: 'Que lá fora ninguém tenha percebido que eu sumi.',
};
