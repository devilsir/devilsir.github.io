// =============================================================================
// game/party/lines.js — Tudo o que os amigos dizem fora da introdução (só texto).
// Lido também pelo gerador de vozes (tools/voices/gen_npc_voices.mjs): mudou ou
// criou uma fala, rode o gerador. Voz = id do amigo (game/voice/cast.js).
//   {w} = "atrás de você"… ; {W} = com maiúscula (fill em game/npc/lines.js).
//   Entre parênteses: aparece na legenda, mas ninguém fala.
// =============================================================================

/** Abertura da conversa com cada um. */
export const CHAT = {
  _: ['Isso não pode ser real. A gente tava jantando agora há pouco.', 'Você ainda tá gravando? …Continua. Alguém precisa ver isso.'],
  nando: ['E aí, chefe. Agora é você quem segue a gente?', 'A roupa de hazmat até que combinou com o lugar, hein.'],
  bia: ['Eu escrevi um filme de terror, não pedi pra morar em um.', 'Se isso fosse roteiro, agora é a hora que alguém se separa do grupo. Então NÃO.', 'O zumbido… dá pra sentir nos dentes.'],
  caio: ['Escuta esse zumbido. Sessenta hertz. Lâmpada fluorescente velha. Muitas delas.', 'Se ouvir passos que não são nossos, a gente corre. Combinado?', 'Eu trouxe o fone, mas o gravador ficou na mesa. Típico.'],
  duda: ['A luz aqui é horrível. Chapada, amarela, sem sombra nenhuma. Perfeita pra um filme de terror.', 'Tô contando as lâmpadas. Perdi a conta no corredor anterior.', 'Fica com a lanterna ligada perto de mim, por favor.'],
  rafa: ['Eu deixei o forno ligado. É sério, eu deixei o forno ligado.', 'Você já viu alguma cozinha por aqui? Uma pia que seja?', 'Eu daria tudo por um tomate. Um tomate só.'],
  lia: ['Tá, eu admito. Isso não é efeito especial.', 'Deve ter uma explicação lógica. Deve ter. Né?', 'Eu tô anotando tudo. Se eu enlouquecer, quero que seja com data.'],
  tiago: ['Essa casa é minha e eu nunca vi esse porão.', 'Se a gente sair daqui, ninguém conta pra minha mãe.', 'Eu avisei do tapete. Só pra constar.'],
};

/** "Bater papo". */
export const TALK = {
  _: ['Quando a gente sair daqui, a primeira coisa que eu vou fazer é abrir uma janela. Uma de verdade.', 'Às vezes eu conto os passos só pra ter certeza de que ainda sou eu andando.'],
  nando: ['Eu fico enquadrando tudo na cabeça. Se eu parar de filmar, vira de verdade.'],
  bia: ['Lembra quando a gente achava que isso era só uma creepypasta? Bons tempos.', 'Eu mudei o final do roteiro. Agora todo mundo sobrevive. É ruim pra bilheteria, mas dane-se.'],
  caio: ['Se eu fechar os olhos, consigo te dizer o tamanho da sala pelo eco. Esta aqui não tem tamanho.', 'Obrigado por não me deixar pra trás. Sério.'],
  duda: ['Eu sempre quis filmar com luz natural. Agora eu mataria por uma nuvem.', 'Se eu consertar uma lâmpada em cada nível, alguém vai saber que a gente passou.'],
  rafa: ['Cozinhar é só prestar atenção no fogo. Sobreviver aqui é quase igual.', 'Se você tivesse que morar num desses níveis, qual seria? …Nenhum. Resposta certa.'],
  lia: ['Eu não acredito em nada disso. Mas eu acredito em vocês.', 'Eu fiz as contas. A chance de a gente se achar aqui era zero. Zero. E olha.'],
  tiago: ['Eu ainda tô com a chave de casa. Fico testando em toda porta.', 'Quando a gente voltar, eu compro um tapete novo. Com antiderrapante.'],
};
/** "Você tá bem?" */
export const FEEL = ['Não. Mas tô aqui. Vamos.', 'Minhas pernas tremem, mas dá pra andar.', 'Só não me deixa pra trás, tá?', 'Melhor agora que a gente tá junto.'];
export const REPLY = {
  wait: 'Tá… mas não demora. Sério.',
  follow: 'Graças a Deus. Bora.',
  allFollow: 'Fechou, grupo junto.',
  allWait: 'Ninguém se mexe. Entendido.',
  calm: 'Graças a Deus. Correr eu sei.',
  attack: 'Tá maluco? …Tá. Se é pra bater, bate todo mundo junto.',
  enough: 'A gente acabou de conversar. Depois a gente fala mais.',
  gift: 'Pra mim? Valeu mesmo.',
  bye: 'Tá bom. Boa sorte aí.',
  byeFriend: 'Sério? …Tá. Se precisar, me procura.',
  more: ['Mais alguma coisa?', 'Fala mais.', 'Diz.'],
  orders: 'Manda, diretor.',
};

// ---- no meio da ação ---------------------------------------------------------
export const PANIC = {
  flee: ['CORRE!', 'Tá vindo! TÁ VINDO!', 'Eu vou me esconder!', 'Socorro!'],
  fight: 'Sai de perto de mim!',
  attack: ['Pra cima dele!', 'Vem, desgraçado! VEM!', 'Bate junto, bate junto!'],
  hurt: 'Aaah! Ele me acertou!',
  dying: 'Me ajuda! Ele tá me pegando!',
  quiet: 'Shh! {W}. Não corre.',
};
export const WATCH = {
  chase: '{W}! CORRE!',
  see: ['Ei… {w}. Devagar.', 'Não olha agora. {W}.', 'Tem uma coisa {w}.'],
  item: ['Olha o que tem aqui.', 'Achei uma coisa.'],
  lost: ['Cadê você?', 'Ei! Espera a gente!', 'Pra que lado você foi?'],
  down: ['Eu não consigo levantar…', 'Minhas pernas… me ajuda!', 'Não me deixa aqui!'],
  saved: ['Valeu. Sério. Valeu.', 'Achei que era o fim.', 'Te devo uma. Bora, bora.'],
};
export const TALENT = {
  bia: ['Olha pra mim. Respira comigo. Isso é só uma cena ruim.', 'Ei. Ei. Fica comigo. Qual era o nome do nosso filme?'],
  duda: ['Me dá essa lanterna aqui… pronto. Raspei os contatos, dura mais um pouco.', 'Mau contato. Sempre é mau contato. Toma.'],
  lia: ['É cano. É sempre cano.', 'Foi o vento. Não tem vento aqui, eu sei. Mas foi o vento.', 'Respira. Barulho não morde.'],
  caio: 'Tem coisa andando {w}, atrás da parede.',
  tiago: 'Tô sentindo um vento {w}. Tem passagem.',
};
/**
 * Primeira vez do grupo num nível (game/party/aware.js, arrive): até três que
 * estiverem com você comentam, um depois do outro.
 */
export const ARRIVE = {
  warehouse: {
    caio: 'Concreto. O som mudou inteiro. Aqui dá pra ouvir alguém chegando.',
    tiago: 'Caixa, prateleira, corredor largo. Parece o estoque do meu pai. Quase dá pra ficar calmo.',
  },
  pipes: {
    rafa: 'Que calor. Parece uma cozinha. Só que sem comida e sem saída.',
    caio: 'Os canos cobrem tudo. Se vier alguma coisa, a gente não vai ouvir.',
  },
  substation: {
    duda: 'Ai, não. É aqui. É daqui que vem a luz de tudo.',
    lia: 'Ninguém encosta em nada que faça barulho. Nada.',
  },
  office: {
    lia: 'Um escritório. Depois de tudo isso, um escritório.',
    bia: 'Tem uma folha em branco em cada mesa. A mesma folha. Eu não gosto disso.',
  },
  hotel: {
    tiago: 'Carpete, abajur, quadro na parede. Por um segundo eu me senti em casa. Odiei.',
    duda: 'Essas luzes são lindas. Este lugar quer que a gente fique.',
  },
  suburbs: {
    tiago: 'Essa é a minha rua. Não é. É. Aquela ali é a minha casa?',
    bia: 'Todas as luzes acesas e ninguém na calçada. Continua andando.',
  },
  poolrooms: {
    duda: 'Que luz. Meu Deus, que luz. Eu podia ficar aqui pra sempre. …Me tira daqui.',
    rafa: 'A água tá morna. Por que a água tá morna?',
  },
  fun: {
    bia: 'Festa. Não. Não, não, não. Ninguém come o bolo.',
    rafa: 'Eu faço bolo há dez anos. Aquilo ali não é bolo.',
  },
  archives: {
    bia: 'Livros. Se tiver um com o meu nome, eu não quero saber.',
    lia: 'Isso aqui eu entendo. Silêncio, papel, ordem. Só falta a saída.',
  },
  hub: {
    tiago: 'Um corredor com número nas portas. Alguém organizou isso. Alguém organizou isso!',
    lia: 'Zero, um, dois… faltam números. Por que faltam números?',
  },
  lightsout: {
    caio: 'Espera. Escuta. Isso é… mar?',
    duda: 'Minha lanterna tá acesa. Eu tô vendo que ela tá acesa. E não ilumina nada.',
    lia: 'Luz não funciona assim. Nada funciona assim. Me dá a mão.',
    bia: 'Escuro total e som de ondas. Se eu escrevesse isso, vocês iam dizer que era exagero.',
    rafa: 'Alguém segura na minha camisa. Eu seguro na de alguém. Trenzinho.',
    tiago: 'Se tiver um interruptor, ninguém encosta. Eu tô falando sério.',
    nando: 'Tô gravando. Não dá pra ver nada, mas tô gravando.',
  },
  ocean: {
    rafa: 'Isso é um mar. Dentro de um prédio. Eu não sei nem por onde começar.',
    caio: 'Tá ouvindo embaixo da madeira? Tem coisa passando. Coisa comprida.',
    bia: 'Regra um de filme com mar: ninguém entra na água. Regra dois: alguém sempre entra.',
    tiago: 'Eu não sei nadar. Nunca contei isso pra vocês. Achei que não ia precisar num corredor.',
    lia: 'São duas luzes lá embaixo. Diz pra mim que são peixes.',
    duda: 'Que reflexo lindo. Eu odeio que seja lindo.',
    nando: 'Isso não cabe na lente. Não cabe em lente nenhuma.',
  },
  caves: {
    duda: 'Olha esses cogumelos! Luz própria, verde-água, macia. Perfeito. Quer dizer, horrível. Perfeito.',
    tiago: 'Estaca laranja. Alguém marcou o caminho. Eu confio em quem marca caminho.',
    caio: 'Ouviu esse estalo? Veio do teto. Fala baixo, gente.',
    lia: 'Caverna. Finalmente uma coisa que existe.',
    rafa: 'Cogumelo não se come sem saber qual é. Nem olha pra mim, eu não vou provar.',
    bia: 'Quando eles entram na caverna, o roteiro perde um personagem. Só avisando.',
  },
  wheat: {
    tiago: 'Céu! Gente, é céu! …Por que ele não acaba?',
    lia: 'Eu contei seis espantalhos. Alguém conta comigo, por favor.',
    rafa: 'Trigo maduro, pronto pra colher. Dava pão pra uma cidade. Cadê quem plantou?',
    caio: 'Não tem vento. Eu tô ouvindo o trigo mexer e não tem vento.',
    duda: 'Luz nublada, macia, sem sombra. Eu esperei a vida inteira por esta luz. Que raiva.',
    bia: 'Espantalho. Claro. Por que não teria espantalho?',
  },
  city: {
    bia: 'Uma cidade. Com gente na janela! Tem gente na janela!',
    lia: 'Olha o rosto deles. Não, sério. Olha o rosto.',
    tiago: 'Aquele carro tava ali antes? Eu juro que ele tava do outro lado.',
    caio: 'Cidade grande e nenhuma buzina. É isso que tá errado.',
    duda: 'Neon, chão molhado, noite. Se a gente não estivesse morrendo de medo, dava um clipe.',
    rafa: 'Tem uma pastelaria ali. Eu sei que é armadilha. Mas tem uma pastelaria ali.',
    nando: 'Se eu contar que a gente achou uma cidade, ninguém acredita. Filma tudo.',
  },
  mall: {
    duda: 'Luz de shopping. Ninguém fica bonito em luz de shopping.',
    rafa: 'Praça de alimentação! Vazia. Fechada desde sempre. Isso é crueldade.',
    lia: 'Aquele manequim virou a cabeça. Não virou. Virou?',
    tiago: 'Minha mãe me perdeu num shopping quando eu tinha cinco anos. É exatamente assim que eu lembro.',
    caio: 'Essa música tá um pouquinho mais lenta do que devia. Só um pouquinho.',
    bia: 'Se alguém acenar da vitrine, a gente não acena de volta. Combinado?',
  },
  arcade: {
    rafa: 'Cheiro de pizza. É pizza de verdade. Eu vou chorar.',
    caio: 'Máquina tocando, ficha caindo, e nenhuma voz. Quem tá jogando?',
    bia: 'Ele tem quatro braços. Vocês tão vendo os quatro braços ou sou só eu?',
    duda: 'Luz negra! Olha o meu cadarço! …Desculpa. Eu precisava de um minuto assim.',
    tiago: 'Dá pra descansar aqui? Eu queria muito descansar aqui.',
    lia: 'Eu conto uns doze clientes jogando. E não vejo nenhum.',
  },
  toontown: {
    bia: 'Tá em preto e branco. A gente tá em preto e branco.',
    tiago: 'Aquela casa piscou pra mim. Eu pisquei de volta. Não sei o que eu fiz.',
    lia: 'Eu tinha medo desses desenhos quando era criança. Eu tava certa.',
    duda: 'Eles se mexem aos trancos, igual filme antigo. Dá pra ver a falha entre um quadro e outro.',
    caio: 'Tem música em todo poste. Quando ela parar, a gente corre. Eu não quero saber por quê.',
    rafa: 'A flor dançou. Eu gostei da flor. Não gostei de ter gostado.',
  },
  courtyard: {
    caio: 'Ninguém fala nada. O eco daqui devolve a voz antes da hora.',
    bia: 'Centenas de janelas. E tem alguém em todas. Todas.',
    lia: 'Uma tá vazia. Tem que ter uma vazia. É estatística.',
    tiago: 'Eles tão olhando pra gente. Faz de conta que a gente não viu.',
    duda: 'A luz não vem de lugar nenhum. Não tem sol ali em cima. É só claro.',
    rafa: 'Aquela mesa tá posta pra dois. Eu não vou sentar.',
    nando: 'Eu não vou olhar pela lente. Não desta vez.',
  },
};
/** No meio dos eventos longos (game/happenings.js). */
export const REACT = {
  tremor: { rafa: 'Terremoto? Dentro de um corredor?', lia: 'Parede! Todo mundo encosta na parede!', caio: 'Isso não veio de baixo. Veio dos lados.' },
  ratRun: { tiago: 'Rato! Rato! Eles tão fugindo de quê?', bia: 'Quando os ratos correm, a gente corre. Vai, vai!' },
  fogBank: { caio: 'Não se afasta. Eu tô ouvindo passo dentro da neblina.', duda: 'Perdi vocês de vista. Fala alguma coisa pra eu achar vocês.' },
  bloodMoon: { bia: 'O céu tá vermelho. Eu não escrevi isso.', tiago: 'Quieto. Todo mundo quieto até isso passar.', duda: 'Esse vermelho não é filtro.' },
  payphone: { lia: 'Ninguém atende. Por favor, ninguém atende.', rafa: 'E se for pra gente?' },
  procession: { tiago: 'Deixa passar. Abaixa a cabeça e deixa passar.', bia: 'Não olha. Não olha. Eles não têm rosto.' },
  blackoutWave: { duda: 'As luzes tão morrendo! Olha, uma por uma!', caio: 'Fica junto. Dá a mão. Agora.', lia: 'Não corre. Ninguém corre no escuro.' },
  supply: { rafa: 'Caiu comida do teto! Caiu comida do teto!', lia: 'Isso fez barulho demais. Pega e sai.' },
  double: { duda: 'Espera. Se você tá aqui, quem é aquele?', caio: 'Aquele ali anda igualzinho a você. Não chama.' },
  inversion: { lia: 'Eu tô no teto. Não. O teto é que tá no chão.', rafa: 'Eu vou vomitar. Eu vou vomitar pra cima.' },
};

/** Ouviram o Eco (game/echo.js). */
export const ECHO = {
  far: ['Essa voz… vocês ouviram? Quem tá aí?', 'Alguém falou isso no jantar. Igualzinho. A mesma frase.', 'Não. Não, não, não. Essa pessoa não tava com a gente.'],
  self: ['Ei. Eu tô aqui. Isso não fui eu.', 'Para. Essa é a MINHA voz. Eu tô do seu lado.', 'Eu não abri a boca. Quem disse isso?'],
  caio: 'Essa voz não tem respiração. Olha pela câmera antes de ir.',
  lia: 'Gente não repete frase desse jeito. Liga a filmadora e olha.',
};

// ---- os que ficaram na casa (game/party/house.js) ------------------------------
export const PEOPLE = {
  rafa: {
    calls: ['Oi?! Tem alguém? A cozinha daqui não tem NADA!', 'Se for monstro, eu já aviso: eu sou magro!', 'Alguém aí? Eu achei um fogão. Não tem gás. Claro que não tem gás.'],
    hello: 'Nando? NANDO! Vem cá, deixa eu ver o seu rosto. É você mesmo.\n\nA gente ouviu o tombo e foi olhar. O corredor tava vazio. Aí o Tiago pisou no tapete e…\n\nEu tô num hotel sem cozinha há sei lá quantos dias. SEM COZINHA.',
    proof: 'Prova? Tá. No jantar você repetiu a lasanha duas vezes e disse que tava boa. Era congelada, e você sabia.',
    join: 'Vou. Mas quem cozinha sou eu. Olha o que eu trouxe no bolso.',
  },
  lia: {
    calls: ['Olá? Eu preciso falar com o responsável por este lugar.', 'Se tiver alguém aí, faz um barulho. Um barulho NORMAL.', 'Tem três relógios nesta sala e nenhum concorda. Alguém?'],
    hello: 'Fica aí. Não chega perto. Diz o nome do filme.\n\n…Tá. É você. Desculpa. É que ontem veio outro Nando, e ele só sabia falar de roupa de dedetizador.\n\nEu disse que era só uma creepypasta. Pode falar "eu avisei". Uma vez.',
    proof: 'Eu? Você que apareceu de macacão no meio do jantar. Mas tá, justo: eu apostei vinte reais com o Tiago que esse filme não saía. Ainda tô ganhando.',
    join: 'Vou com vocês. Alguém aqui precisa fazer as perguntas certas.',
  },
  tiago: {
    calls: ['Ô de casa! Quer dizer… é a MINHA casa. Tem alguém?', 'Bia? Caio? Duda? Nando?! Eu trouxe a lanterna!', 'Todas essas casas são a minha casa. Nenhuma é. Alguém me ouve?'],
    hello: 'Eu falei do tapete! EU FALEI DO TAPETE!\n\n…Vem cá, me dá um abraço. Eu desci atrás de vocês. Dei com a rua da minha casa. A mesma cortina, o mesmo quadro torto. Eu olhei pela janela e a gente ainda tava jantando.\n\nEu não bati no vidro. Não tive coragem.',
    proof: 'O quadro do corredor tá torto desde a mudança porque a parede é que é torta. Só quem morou lá sabe. E você, que me ajudou a pregar.',
    join: 'Vamos. A gente desceu junto, a gente sobe junto. Todo mundo.',
  },
  bia: {
    calls: ['Nando?! Caio?! Isso não tá no roteiro!', 'Tem alguém? Eu tô escrevendo num livro que já tinha a minha letra.', 'Se for figurante, desculpa o susto. Alguém?'],
    hello: 'Nando! Você tropeçou, o chão abriu, e a gente caiu junto. Só que eu olhei pro lado e não tinha mais ninguém.\n\nTem uma prateleira aqui com o meu roteiro. Encadernado. A última página ainda tá em branco. Eu não quero ficar perto dela.',
    proof: 'O filme se chamava "Sem Saída". Você achou o título óbvio. Eu achei você óbvio.',
    join: 'Vou. Quem escreve o final sou eu.',
  },
  caio: {
    calls: ['Alô? Um, dois. Alô, som?', 'Tem gente aí? Pisa duas vezes se for gente.', 'Eu tô ouvindo alguém andar de tênis. Entidade não usa tênis. Oi?'],
    hello: 'Fala baixo. Mais baixo. Isso.\n\nEles ouvem tudo aqui. Eu fiquei três horas parado contando os passos deles. Sei de cor. O seu é o único que manca no tapete.',
    proof: 'Eu gravei o zumbido da minha geladeira pra usar no filme. Você riu. Agora olha onde a gente tá: dentro da geladeira.',
    join: 'Vou na frente, de ouvido. Se eu levantar a mão, ninguém respira.',
  },
  duda: {
    calls: ['Oi?! Quem tá mexendo na luz? É gente?', 'Tem alguém aí? Eu consertei uma lâmpada! Uma!', 'Pisca a lanterna se for vocês! Por favor, seja vocês!'],
    hello: 'Ai, graças a Deus, uma cara conhecida e mal iluminada.\n\nEu caí no meio de um monte de transformador. Falei "não fui eu" quando a luz piscou, lembra? Agora eu sei quem é. É daqui que vem.',
    proof: 'Eu pedi filtro amarelo pro filme. Filtro. Amarelo. O universo me deu um andar inteiro.',
    join: 'Vou. E me dá essa lanterna, que você segura isso tudo errado.',
  },
};
/** Quem já tinha sido do grupo e foi levado. */
export const AGAIN = {
  calls: ['Gente? Pra onde vocês foram?', 'Alô? Eu… eu acho que eu dormi.', 'Tem alguém aí? Eu tô ouvindo passo. São vocês?'],
  hello: 'Vocês me acharam. Eu lembro do grito. Lembro de escurecer. Depois eu tava aqui, como se alguém tivesse me colocado sentado.\n\nTô com a sensação de que falta alguma coisa em mim. Não sei dizer o quê.',
  proof: 'Pergunta qualquer coisa do jantar que eu respondo… quer dizer. Quase qualquer coisa. Os rostos. Me ajuda com os rostos.',
  join: 'Vou. Só não solta a minha mão desta vez.',
};
export const CROWDED = 'Tem gente demais com você. Dispensa alguém e volta aqui. Eu espero. Eu tô bom nisso de esperar.';
export const NUDGE = [
  ['bia', 'Gente… e o Tiago? E a Lia, o Rafa? Eles ouviram a gente cair.'],
  ['caio', 'O Tiago não ia ficar parado. Ele ia descer atrás.'],
  ['duda', 'Então eles também tão aqui. Em algum lugar. Fica de olho em bilhete.'],
];
export const SCATTERED = 'Bia? Caio? …Duda? Gente, isso não tem graça.';

// ---- roda na fogueira (game/party/camp.js) -------------------------------------
/** { cast: quem precisa estar, lines: [[quem, fala]] }; sem cast: 0, 1 = quem estiver na roda. */
export const STORIES = [
  { cast: ['bia', 'caio'], lines: [['bia', 'No roteiro, essa é a cena em que eles acham que estão seguros.'], ['caio', 'E aí?'], ['bia', 'Aí eu parei de escrever. Vocês chamaram pra jantar.']] },
  { cast: ['duda', 'caio'], lines: [['duda', 'Primeira luz de verdade desde que a gente caiu. Olha como pega no rosto.'], ['caio', 'Você tá iluminando a gente.'], ['duda', 'Alguém tem que registrar que a gente existiu bonito.']] },
  { cast: ['caio'], lines: [['caio', 'Sabe o que eu gravaria daqui? Isto. O fogo estalando.'], ['caio', 'Lá em cima eu nunca gravava silêncio. Achava que era desperdício de fita.']] },
  { cast: ['bia', 'duda'], lines: [['duda', 'Bia, se a gente sair… você ainda quer fazer o filme?'], ['bia', 'Quero. Mas agora é documentário.'], ['duda', 'Ninguém vai acreditar.'], ['bia', 'Melhor. Aí ninguém vem procurar.']] },
  { cast: ['rafa'], lines: [['rafa', 'Fogo eu já tenho. Agora me arranja uma cebola que eu mudo a vida de vocês.'], ['rafa', '…Eu sinto falta de chorar por causa de cebola.']] },
  { cast: ['rafa', 'duda'], lines: [['duda', 'Rafa, a verdade. A lasanha era congelada desde quando?'], ['rafa', 'Desde sempre. Todo jantar. Três anos.'], ['duda', 'Eu elogiei aquela lasanha no meu aniversário!'], ['rafa', 'E eu guardei esse elogio no coração.']] },
  { cast: ['lia'], lines: [['lia', 'Eu fiz uma lista de explicações. Gás, sonho, golpe de cabeça, seita.'], ['lia', 'Risquei todas. Sobrou "é real". Eu odeio essa lista.']] },
  { cast: ['lia', 'tiago'], lines: [['tiago', 'Lia, você lembra do quadro do corredor?'], ['lia', 'O torto.'], ['tiago', 'Quando a gente voltar, eu vou deixar torto.'], ['lia', 'Deixa. Reto ia ser suspeito.']] },
  { cast: ['tiago'], lines: [['tiago', 'Eu passei a vida achando a minha casa pequena.'], ['tiago', 'Eu dava tudo por uma casa com fim.']] },
  { cast: ['tiago', 'bia'], lines: [['tiago', 'Fui eu que chamei vocês pra jantar. Fico pensando nisso.'], ['bia', 'E fui eu que escrevi. E foi o Nando que comprou a câmera.'], ['bia', 'A gente divide a culpa em sete. Dá um pedacinho pra cada um.']] },
  { lines: [[0, 'Alguém mais conta os passos quando não consegue dormir?'], [1, 'Eu conto lâmpadas. Quando perco a conta, eu durmo.'], [0, 'E quando uma apaga?'], [1, 'Aí eu não durmo.']] },
  { lines: [[0, 'Se vocês pudessem mandar uma mensagem lá pra cima?'], [1, 'Não procurem. Mas não esqueçam.'], [0, '…Eu ia pedir pra regarem as plantas.']] },
  { lines: [[0, 'Fica um pouco. Sem falar nada.'], [1, '…'], [0, 'Obrigado.']] },
  { lines: [[0, 'Eu ouvi dizer que o lugar lembra da gente.'], [1, 'Então vamos dar uma coisa boa pra ele lembrar.']] },
];
/** O jantar, de novo. 'v' = fala da introdução, com a voz de lá. */
export const DINNER = [
  ['rafa', 'Tá. É ração enlatada, aquecida numa pedra. Mas eu botei um pouco de carinho e muita ferrugem.'],
  ['tiago', 'Mais lasanha, alguém? O Rafa caprichou hoje.', 'v'],
  ['rafa', 'Caprichei nada, é congelada. Mas tá quente, que é o que importa.', 'v'],
  ['lia', 'E aí, esse filme sai ou não sai? É o terceiro jantar falando disso.', 'v'],
  ['bia', 'Sai. A gente tá dentro dele.'],
  ['caio', 'Shh. Escutem. O zumbido parou.'],
  ['duda', 'É a primeira vez que a luz fica quieta.'],
  ['tiago', 'Sete lugares. Eu contei. Tem sete.'],
  ['lia', 'Gente. É só uma creepypasta. Ninguém "cai" em lugar nenhum.', 'v'],
  ['lia', '…Eu precisava dizer mais uma vez. Agora passa o prato.'],
];

/** Falas soltas dos recrutados (pelo grupo de origem; voz da facção). */
export const RECRUIT_CHAT = {
  meg: ['Mantém o grupo junto e a luz acesa. Regra número um.', 'Se eu disser "corre", não pergunta por quê.'],
  bntg: ['Achei três pilhas ontem. Uma é sua, as outras a gente negocia.', 'Tô de olho em tudo que dá pra vender por aqui.'],
  errantes: ['Esse corredor eu já vi. Ou vi um igualzinho.', 'Bom andar com gente de novo.'],
  culto: ['Você ouve o zumbido mudar de tom? Eu ouço.', 'Saí do Culto, mas as lâmpadas ainda falam comigo.'],
  saqueadores: ['Se alguém mexer contigo, chama que eu resolvo.', 'Os caras do cano devem estar me caçando agora. Valeu a pena.'],
  independentes: ['Obrigado por me deixar vir junto. Sério.', 'Eu não sabia mais quanto tempo aguentava sozinho.'],
};
