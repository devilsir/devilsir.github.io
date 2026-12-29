// Banco de perguntas, uma linha por pergunta.
//
//   [id, tipo, enunciado, texto em inglês, [certa, errada, errada], explicação]
//
// - A PRIMEIRA opção é sempre a certa. O jogo sorteia a ordem na tela.
// - Tipos: verb (verbo), meaning (significado), concept (gramática), letters (completar letras), listen (escuta).
// - Para acrescentar, copie uma linha, troque os textos e invente um id que ainda não exista.
// - Não mude o id de uma pergunta antiga: é por ele que o caderno de erros do aluno a encontra.
(() => {
  const banco = {
    // -------------------- 6º ano --------------------
    6: {
      'Articles and plural': [
        ['n-an', 'concept', 'Qual artigo combina com apple?', 'I have ___ apple.', ['an', 'a', 'are'], 'Usamos an antes de som de vogal: an apple.'],
        ['n-boxes', 'concept', 'Qual é o plural de box?', 'one box, two ___', ['boxes', 'boxs', 'boxies'], 'Palavras terminadas em x recebem -es: boxes.'],
        ['n-children', 'concept', 'Qual é o plural de child?', 'one child, three ___', ['children', 'childs', 'childrens'], 'Child tem plural irregular: children.'],
      ],
      'Classroom language': [
        ['n-open', 'meaning', 'O que o professor pede?', 'Open your books, please.', ['Abram os livros.', 'Fechem os livros.', 'Guardem os livros.'], 'Open significa abrir; close significa fechar.'],
        ['n-listen', 'meaning', 'O que o professor pede nesta frase?', 'Listen to the song.', ['Escutem a música.', 'Cantem a música.', 'Escrevam a música.'], 'Listen significa escutar; sing é cantar e write é escrever.'],
      ],
      'Cores': [
        ['n-blue', 'letters', 'Complete a cor em inglês.', 'b l _ e', ['u', 'o', 'a'], 'Blue significa azul e se escreve b-l-u-e.'],
        ['n-yellow', 'meaning', 'Que cor é yellow?', 'a yellow lantern', ['amarelo', 'verde', 'roxo'], 'Yellow significa amarelo.'],
        ['n-green', 'letters', 'Complete a cor verde.', 'g r _ _ n', ['e / e', 'a / i', 'i / e'], 'Green significa verde e tem duas letras e.'],
      ],
      'Countries and nationalities': [
        ['n-brazilian', 'meaning', 'Como dizer brasileiro/brasileira?', 'I am from Brazil. I am ___.', ['Brazilian', 'Brazil', 'British'], 'Brazil é o país; Brazilian é a nacionalidade.'],
      ],
      'Days and months': [
        ['n-monday', 'meaning', 'Que dia é Monday?', 'See you on Monday.', ['segunda-feira', 'domingo', 'sexta-feira'], 'Monday é segunda-feira. Domingo é Sunday.'],
      ],
      'Demonstratives': [
        ['n-this', 'concept', 'O livro está na sua mão. Complete.', '___ is my book.', ['This', 'That', 'These'], 'This aponta para uma coisa que está perto.'],
        ['n-those', 'concept', 'As estrelas estão longe. Complete.', '___ stars are beautiful.', ['Those', 'These', 'That'], 'Those aponta para várias coisas que estão longe.'],
      ],
      'Family': [
        ['n-mother', 'meaning', 'Quem é mother?', 'My mother is a pilot.', ['mãe', 'irmã', 'avó'], 'Mother significa mãe.'],
        ['n-brother', 'meaning', 'Quem é brother?', 'His brother is ten.', ['irmão', 'primo', 'tio'], 'Brother significa irmão; primo ou prima é cousin.'],
        ['n-aunt', 'meaning', 'Quem é aunt?', 'My aunt lives in Recife.', ['tia', 'avó', 'prima'], 'Aunt significa tia; tio é uncle.'],
      ],
      "Genitive 's": [
        ['n-genitive', 'concept', 'A bicicleta é da Ana. Complete.', 'This is ___ bike.', ["Ana's", 'Anas', 'of Ana'], "O 's depois do nome mostra o dono: Ana's bike = a bicicleta da Ana."],
      ],
      'House': [
        ['n-kitchen', 'meaning', 'Que lugar da casa é kitchen?', 'My father is in the kitchen.', ['cozinha', 'quarto', 'banheiro'], 'Kitchen significa cozinha.'],
        ['n-house', 'letters', 'Complete a palavra casa.', 'h _ _ s e', ['o / u', 'a / u', 'o / o'], 'House significa casa e se escreve h-o-u-s-e.'],
      ],
      'Numbers': [
        ['n-fifteen', 'meaning', 'Qual número é fifteen?', 'Gate 15 · fifteen', ['quinze', 'cinquenta', 'cinco'], 'Fifteen significa quinze; fifty significa cinquenta.'],
        ['n-forty', 'meaning', 'Qual número é forty?', 'forty lanterns', ['quarenta', 'quatorze', 'quatro'], 'Forty é quarenta; fourteen é quatorze.'],
        ['n-eleven', 'letters', 'Complete o número onze.', 'e l e _ _ n', ['v / e', 'f / e', 'v / a'], 'Eleven significa onze e se escreve e-l-e-v-e-n.'],
      ],
      'Objetos': [
        ['n-chair', 'letters', 'Complete a palavra cadeira.', 'c h _ _ r', ['a / i', 'e / a', 'o / o'], 'Chair significa cadeira e se escreve c-h-a-i-r.'],
      ],
      'Personal pronouns': [
        ['n-she', 'concept', 'Troque o nome pelo pronome.', 'Ana is my sister. ___ is happy.', ['She', 'He', 'They'], 'She significa ela e substitui o nome de uma menina ou mulher.'],
        ['n-they', 'concept', 'Troque os nomes pelo pronome.', 'Tom and Lia are friends. ___ are from Canada.', ['They', 'We', 'She'], 'They significa eles ou elas: Tom and Lia = they.'],
        ['n-we', 'meaning', 'Quem é we nesta frase?', 'We are a team.', ['nós', 'eles', 'vocês'], 'We significa nós: inclui quem fala.'],
      ],
      'Possessive adjectives': [
        ['n-her', 'concept', 'Qual possessive adjective significa dela?', '___ name is Mara.', ['Her', 'His', 'Our'], 'Her significa dela e acompanha o substantivo: her name.'],
        ['n-my', 'concept', 'Você fala sobre o seu nome. Qual palavra usar?', '___ name is Leo.', ['My', 'Her', 'Their'], 'My significa meu/minha: my name = meu nome.'],
        ['n-his', 'concept', 'O livro é dele. Complete.', 'This is ___ book.', ['his', 'her', 'my'], 'His significa dele: his book = o livro dele.'],
        ['n-our', 'concept', 'O barco é nosso. Complete.', 'This is ___ boat.', ['our', 'your', 'their'], 'Our significa nosso ou nossa.'],
        ['n-your', 'concept', 'Pergunte o nome de alguém.', 'What is ___ name?', ['your', 'you', 'yours'], 'Antes do substantivo usamos your: your name = seu nome.'],
      ],
      'Prepositions of place': [
        ['n-under', 'meaning', 'O que under significa nesta pista?', 'The key is under the chair.', ['embaixo de', 'em cima de', 'ao lado de'], 'Under indica que algo está embaixo de outra coisa.'],
        ['n-between', 'meaning', 'O que between indica?', 'The bot is between two gates.', ['entre', 'atrás', 'dentro'], 'Between significa entre duas pessoas, objetos ou lugares.'],
        ['n-behind', 'meaning', 'O que behind indica?', 'The cat is behind the door.', ['atrás de', 'em frente a', 'dentro de'], 'Behind significa atrás de.'],
        ['n-next-to', 'meaning', 'O que next to indica?', 'The bank is next to the school.', ['ao lado de', 'longe de', 'embaixo de'], 'Next to significa ao lado de.'],
        ['n-in', 'concept', 'Os lápis estão dentro da caixa. Complete.', 'The pencils are ___ the box.', ['in', 'on', 'under'], 'In significa dentro de; on é em cima e under é embaixo.'],
      ],
      'School life': [
        ['n-school', 'letters', 'Complete a palavra escola.', 's c h _ _ l', ['o / o', 'a / o', 'e / a'], 'School significa escola e tem duas letras o.'],
        ['n-library', 'meaning', 'Que lugar é library?', 'The library has many books.', ['biblioteca', 'livraria', 'laboratório'], 'Library é biblioteca. Livraria, onde se compra livro, é bookstore.'],
      ],
      'There is / There are': [
        ['n-there', 'verb', 'Há apenas uma chave. Complete a frase.', 'There ___ a key.', ['is', 'are', 'am'], 'There is é usado no singular: há/existe uma chave.'],
        ['n-are', 'verb', 'Há três robôs no porto. Complete.', 'There ___ three robots.', ['are', 'is', 'be'], 'There are é usado quando há mais de uma coisa.'],
        ['n-there-no', 'concept', 'Qual frase diz que não há cadeiras?', '0 chairs', ['There are no chairs.', 'There are nine chairs.', 'There are new chairs.'], 'No antes do substantivo indica zero: there are no chairs.'],
        ['n-is-there', 'verb', 'Complete a pergunta sobre um parque.', '___ there a park near here?', ['Is', 'Are', 'Am'], 'A park está no singular: Is there a park...?'],
      ],
      'Verb to be': [
        ['n-am', 'verb', 'Escolha o verbo correto para completar a frase.', 'I ___ an Echo Runner.', ['am', 'is', 'are'], 'O pronome I combina com am: I am = eu sou/estou.'],
        ['n-is-she', 'verb', 'Complete a frase sobre Mara.', 'Mara ___ my friend.', ['is', 'are', 'am'], 'Com he, she ou um nome próprio usamos is.'],
        ['n-arent', 'verb', 'Complete a frase negativa.', 'They ___ not at home.', ['are', 'is', 'am'], 'They combina com are: they are not = eles não estão.'],
        ['n-we-are', 'verb', 'Complete a frase com we.', 'We ___ students.', ['are', 'is', 'am'], 'We combina com are: we are = nós somos.'],
        ['n-it-is', 'verb', 'Complete a frase com it.', 'It ___ a big school.', ['is', 'are', 'am'], 'It combina com is e serve para coisas, animais e lugares.'],
        ['n-isnt', 'verb', 'Complete a frase negativa com he.', 'He ___ not my brother.', ['is', 'are', 'am'], 'Com he usamos is: he is not = ele não é.'],
        ['n-age', 'verb', 'Diga a idade de Leo.', 'Leo ___ eleven years old.', ['is', 'has', 'have'], 'Em inglês, a idade usa o verbo to be: he is eleven.'],
        ['n-question-order', 'concept', 'Qual pergunta está na ordem certa?', 'Você é brasileiro?', ['Are you Brazilian?', 'You Brazilian are?', 'Is you Brazilian?'], 'Na pergunta, o verbo vem antes da pessoa: Are you...?'],
        ['n-im-short', 'concept', 'Qual é a forma curta de I am?', 'I am ready. = ___ ready.', ["I'm", "I's", "I'am"], "A forma curta junta as palavras com um apóstrofo: I'm."],
      ],
      'Verbos': [
        ['n-run', 'letters', 'Qual letra completa o verbo correr?', 'r _ n', ['u', 'i', 'o'], 'Run significa correr. A palavra é formada por r + u + n.'],
        ['n-jump', 'letters', 'Complete o verbo pular.', 'j _ m p', ['u', 'a', 'i'], 'Jump significa pular.'],
      ],
      'Escuta': [
        ['n-ouvir-key', 'listen', 'Ouça e escolha a tradução.', 'key', ['chave', 'cadeira', 'porta'], 'Key significa chave.'],
        ['n-ouvir-thirteen', 'listen', 'Ouça e escolha a tradução.', 'thirteen', ['treze', 'trinta', 'três'], 'Thirteen é treze; thirty é trinta.'],
        ['n-ouvir-dogs', 'listen', 'Ouça e escolha a tradução.', 'There are two dogs.', ['Há dois cachorros.', 'Há um cachorro.', 'Há dez cachorros.'], 'There are indica plural; two é dois.'],
        ['n-ouvir-morning', 'listen', 'Ouça e escolha a tradução.', 'Good morning!', ['Bom dia!', 'Boa noite!', 'Até logo!'], 'Good morning é a saudação da manhã.'],
        ['n-ouvir-under', 'listen', 'Ouça e escolha a tradução.', 'under the table', ['embaixo da mesa', 'em cima da mesa', 'ao lado da mesa'], 'Under significa embaixo de.'],
        ['n-ouvir-old', 'listen', 'Ouça e escolha a tradução.', 'How old are you?', ['Quantos anos você tem?', 'Como você está?', 'Onde você está?'], 'How old pergunta a idade.'],
        ['n-ouvir-name', 'listen', 'Ouça e escolha a tradução.', 'What is your name?', ['Qual é o seu nome?', 'Qual é o nome dela?', 'Qual é o seu número?'], 'Your name significa seu nome.'],
        ['n-ouvir-sister', 'listen', 'Ouça e escolha a tradução.', 'My sister is tall.', ['Minha irmã é alta.', 'Meu irmão é alto.', 'Minha irmã é baixa.'], 'Sister é irmã e tall é alta.'],
        ['n-ouvir-red', 'listen', 'Ouça e escolha a tradução.', 'a red backpack', ['uma mochila vermelha', 'uma mochila verde', 'uma cadeira vermelha'], 'Red é vermelho e backpack é mochila.'],
        ['n-ouvir-fifty', 'listen', 'Ouça e escolha a tradução.', 'fifty', ['cinquenta', 'quinze', 'cinco'], 'Fifty é cinquenta; fifteen é quinze.'],
        ['n-ouvir-pencil', 'listen', 'Ouça e escolha a tradução.', 'This is not my pencil.', ['Este não é o meu lápis.', 'Este é o meu lápis.', 'Este não é o seu lápis.'], 'Is not deixa a frase negativa; my é meu.'],
        ['n-ouvir-friends', 'listen', 'Ouça e escolha a tradução.', 'They are my friends.', ['Eles são meus amigos.', 'Ele é meu amigo.', 'Nós somos amigos.'], 'They are significa eles são ou elas são.'],
      ],
    },
    // -------------------- 7º ano --------------------
    7: {
      'Adverbs of frequency': [
        ['w-often', 'meaning', 'Qual é o significado de often?', 'I often visit the forest.', ['frequentemente', 'nunca', 'amanhã'], 'Often é um advérbio de frequência e significa frequentemente.'],
        ['w-always', 'meaning', 'O que always significa?', 'I always follow the safe path.', ['sempre', 'às vezes', 'raramente'], 'Always indica a maior frequência possível: sempre.'],
        ['w-never', 'meaning', 'Qual é o significado de never?', 'Owls never sleep at night.', ['nunca', 'sempre', 'geralmente'], 'Never significa nunca e indica frequência zero.'],
        ['w-sometimes', 'meaning', 'Qual é o significado de sometimes?', 'Sometimes we walk at night.', ['às vezes', 'sempre', 'nunca'], 'Sometimes indica algo que acontece às vezes.'],
        ['w-usually', 'letters', 'Complete a palavra geralmente.', 'u s _ _ l l y', ['u / a', 'a / u', 'o / o'], 'Usually significa geralmente e se escreve u-s-u-a-l-l-y.'],
        ['w-rarely', 'meaning', 'Qual é o significado de rarely?', 'It rarely rains here.', ['raramente', 'normalmente', 'sempre'], 'Rarely significa raramente, quase nunca.'],
        ['w-order', 'concept', 'Qual frase está na ordem certa?', 'Eu sempre acordo cedo.', ['I always wake up early.', 'I wake always up early.', 'Always I early wake up.'], 'O advérbio de frequência vem antes do verbo principal: I always wake up.'],
        ['w-always-l', 'letters', 'Complete a palavra sempre.', 'a l w _ _ s', ['a / y', 'e / y', 'a / i'], 'Always significa sempre e se escreve a-l-w-a-y-s.'],
      ],
      'Can': [
        ['w-can', 'verb', 'Complete a habilidade das corujas.', 'Owls ___ see at night.', ['can', 'are', 'do'], 'Can indica habilidade: corujas conseguem ver à noite.'],
        ['w-cant', 'verb', 'Diga: os peixes não conseguem andar.', 'Fish ___ walk.', ["can't", "don't", "aren't"], "Can't, ou cannot, indica falta de habilidade: não consegue."],
        ['w-can-question', 'concept', 'Qual pergunta está correta?', 'Você sabe nadar?', ['Can you swim?', 'Do you can swim?', 'Can you to swim?'], 'Can faz a pergunta sozinho, sem do e sem to: Can you swim?'],
      ],
      'Daily routines': [
        ['w-watch', 'letters', 'Complete o verbo assistir/observar.', 'w _ t c h', ['a', 'e', 'i'], 'Watch significa assistir ou observar.'],
        ['w-has-breakfast', 'verb', 'Complete a rotina da manhã.', 'She ___ breakfast at seven.', ['has', 'have', 'having'], 'Have breakfast é tomar café da manhã. Com she, have vira has.'],
        ['w-wake', 'meaning', 'O que wake up significa?', 'I wake up at six.', ['acordar', 'dormir', 'vestir-se'], 'Wake up significa acordar; go to bed é ir dormir.'],
        ['w-brush', 'meaning', 'O que ele faz nesta frase?', 'He brushes his teeth.', ['Ele escova os dentes.', 'Ele lava as mãos.', 'Ele penteia o cabelo.'], 'Brush é escovar e teeth é o plural de tooth: dentes.'],
        ['w-homework', 'meaning', 'O que é homework?', 'I do my homework after lunch.', ['lição de casa', 'trabalho doméstico', 'casa de campo'], 'Homework é a lição da escola. Trabalho doméstico é housework.'],
        ['w-breakfast', 'letters', 'Complete a refeição da manhã.', 'b r _ _ k f a s t', ['e / a', 'a / e', 'e / e'], 'Breakfast significa café da manhã e se escreve com e-a.'],
      ],
      'Do / Does': [
        ['w-does', 'verb', 'Complete a pergunta sobre Dara.', '___ she protect the seed?', ['Does', 'Do', 'Is'], 'Does acompanha he, she e it em perguntas no Simple Present.'],
        ['w-dont', 'verb', 'Complete a frase negativa.', 'They ___ live near the river.', ["don't", "doesn't", "isn't"], "Com I, you, we e they a negativa usa don't."],
        ['w-doesnt', 'verb', 'Complete a frase negativa com he.', 'He ___ eat meat.', ["doesn't", "don't", "isn't"], "Com he, she e it a negativa usa doesn't."],
        ['w-do-you', 'verb', 'Complete a pergunta com you.', '___ you like music?', ['Do', 'Does', 'Are'], 'Com I, you, we e they a pergunta usa Do.'],
        ['w-does-base', 'verb', 'Depois de does, como fica o verbo?', 'Does she ___ English?', ['speak', 'speaks', 'speaking'], 'Does já marca a terceira pessoa, então o verbo volta à forma base: speak.'],
        ['w-yes-she', 'concept', 'Qual é a resposta curta correta?', 'Does Orla sing?', ['Yes, she does.', 'Yes, she is.', 'Yes, she sing.'], 'A resposta curta repete o auxiliar da pergunta: Does...? Yes, she does.'],
      ],
      'Feelings': [
        ['w-hungry', 'meaning', 'Como Rumi está?', 'Rumi is hungry.', ['com fome', 'com raiva', 'com sono'], 'Hungry é com fome; angry é com raiva.'],
        ['w-tired', 'letters', 'Complete a palavra cansado.', 't _ r _ d', ['i / e', 'e / i', 'a / e'], 'Tired significa cansado ou cansada.'],
      ],
      'Likes and dislikes': [
        ['w-like', 'letters', 'Complete o verbo gostar.', 'l _ k e', ['i', 'a', 'o'], 'Like significa gostar e se escreve l-i-k-e.'],
        ['w-likes', 'verb', 'Complete a preferência de Rumi.', 'Rumi ___ quiet mornings.', ['likes', 'like', 'liking'], 'Com Rumi/she no Simple Present, like recebe -s.'],
        ['w-hate', 'meaning', 'O que hate significa?', 'I hate loud noises.', ['detestar', 'adorar', 'preferir'], 'Hate é detestar; o contrário é love.'],
        ['w-like-ing', 'verb', 'Complete o gosto de Aya.', 'Aya likes ___ in the lake.', ['swimming', 'swims', 'swam'], 'Depois de like podemos usar o verbo com -ing: likes swimming.'],
        ['w-love', 'meaning', 'Que sentimento love mostra?', 'They love pancakes.', ['adorar', 'detestar', 'evitar'], 'Love mostra um gosto muito forte: adorar.'],
      ],
      'Object pronouns': [
        ['w-him', 'concept', 'Troque Leo pelo pronome.', 'I know Leo. I know ___.', ['him', 'he', 'his'], 'Depois do verbo usamos him para um menino ou homem.'],
        ['w-them', 'concept', 'Troque as corujas pelo pronome.', 'I see the owls. I see ___.', ['them', 'they', 'their'], 'Depois do verbo, they vira them: eu as vejo.'],
      ],
      'Possessive adjectives': [
        ['w-their', 'concept', 'A trilha pertence a eles. Complete.', 'This is ___ trail.', ['their', 'our', 'his'], 'Their significa deles/delas e mostra posse.'],
      ],
      'Prepositions of time': [
        ['w-at', 'concept', 'Qual preposição usamos com horas?', 'The class starts ___ eight.', ['at', 'on', 'in'], 'At acompanha horas: at eight = às oito.'],
        ['w-on', 'concept', 'Qual preposição usamos com dias da semana?', 'We play soccer ___ Fridays.', ['on', 'at', 'in'], 'On acompanha dias: on Fridays = às sextas.'],
        ['w-in-july', 'concept', 'Qual preposição usamos com meses?', 'The festival is ___ July.', ['in', 'on', 'at'], 'In acompanha meses e anos: in July = em julho.'],
      ],
      'Present Continuous': [
        ['w-is-running', 'verb', 'Complete o que está acontecendo agora.', 'Look! The fox ___ running.', ['is', 'does', 'has'], 'Present Continuous usa am, is ou are + verbo com -ing.'],
        ['w-now', 'concept', 'Qual frase fala deste momento?', 'agora mesmo', ['She is cooking now.', 'She cooks every day.', 'She cooks on Sundays.'], 'Is cooking mostra uma ação em andamento agora.'],
      ],
      'Simple Present': [
        ['w-goes', 'verb', 'Complete a rotina de Rumi.', 'She ___ to the river every morning.', ['goes', 'go', 'going'], 'Com she no Simple Present, go recebe -es: she goes.'],
        ['w-has', 'verb', 'Complete a descrição do animal.', 'The fox ___ a bright tail.', ['has', 'have', 'having'], 'He, she e it combinam com has no Simple Present.'],
        ['w-studies', 'verb', 'Complete a rotina de Reed.', 'He ___ every night.', ['studies', 'study', 'studys'], 'Verbos terminados em consoante + y trocam o y por -ies: he studies.'],
        ['w-plays', 'verb', 'Complete a rotina de Lumi.', 'Lumi ___ the flute on Sundays.', ['plays', 'play', 'playing'], 'Com he, she ou um nome, o verbo ganha -s: Lumi plays.'],
        ['w-work', 'verb', 'Complete a frase com they.', 'They ___ in the forest.', ['work', 'works', 'working'], 'Com they o verbo fica na forma base: they work.'],
        ['w-watches', 'verb', 'O que Reed faz toda noite?', 'Reed ___ the stars every night.', ['watches', 'watchs', 'watch'], 'Verbos terminados em -ch recebem -es: he watches.'],
      ],
      'WH-questions': [
        ['w-where', 'concept', 'Qual palavra inicia uma pergunta sobre lugar?', '___ is the Moonseed?', ['Where', 'When', 'Who'], 'Where significa onde e pergunta sobre lugar.'],
        ['w-why', 'concept', 'Qual palavra pergunta o motivo?', '___ do you visit the river?', ['Why', 'Where', 'What'], 'Why significa por que e pergunta sobre motivo.'],
        ['w-who', 'concept', 'Qual palavra pergunta sobre uma pessoa?', '___ is your teacher?', ['Who', 'Where', 'When'], 'Who significa quem.'],
        ['w-when', 'concept', 'Qual palavra pergunta sobre o tempo?', '___ is your birthday?', ['When', 'Where', 'Who'], 'When significa quando.'],
        ['w-what', 'concept', 'Pergunte sobre a comida.', '___ do you eat for lunch?', ['What', 'Who', 'Why'], 'What significa o que ou qual.'],
        ['w-how-often', 'meaning', 'O que how often pergunta?', 'How often do you read?', ['com que frequência', 'há quanto tempo', 'a que distância'], 'How often pergunta a frequência: every day, sometimes, never...'],
        ['w-whose', 'concept', 'Pergunte de quem é a mochila.', '___ backpack is this?', ['Whose', 'Who', 'How'], 'Whose pergunta quem é o dono: de quem.'],
      ],
      'Escuta': [
        ['w-ouvir-morning', 'listen', 'Ouça e escolha a tradução.', 'every morning', ['toda manhã', 'toda noite', 'ontem de manhã'], 'Every morning significa toda manhã.'],
        ['w-ouvir-coffee', 'listen', 'Ouça e escolha a tradução.', "She doesn't like coffee.", ['Ela não gosta de café.', 'Ela gosta de café.', 'Ela não faz café.'], "Doesn't like significa não gosta."],
        ['w-ouvir-time', 'listen', 'Ouça e escolha a tradução.', 'What time is it?', ['Que horas são?', 'Que dia é hoje?', 'Quanto custa?'], 'What time pergunta as horas.'],
        ['w-ouvir-never', 'listen', 'Ouça e escolha a tradução.', 'He never sleeps early.', ['Ele nunca dorme cedo.', 'Ele sempre dorme cedo.', 'Ele dormiu cedo.'], 'Never significa nunca.'],
        ['w-ouvir-live', 'listen', 'Ouça e escolha a tradução.', 'Where do you live?', ['Onde você mora?', 'Quando você nasceu?', 'Com quem você mora?'], 'Where pergunta o lugar.'],
        ['w-ouvir-night', 'listen', 'Ouça e escolha a tradução.', 'She works at night.', ['Ela trabalha à noite.', 'Ela anda à noite.', 'Ela trabalha de manhã.'], 'Works é trabalha; walks é anda.'],
        ['w-ouvir-walk', 'listen', 'Ouça e escolha a tradução.', 'I usually walk to school.', ['Eu geralmente vou a pé para a escola.', 'Eu nunca vou a pé para a escola.', 'Eu geralmente trabalho na escola.'], 'Usually é geralmente e walk to é ir a pé.'],
        ['w-ouvir-fish', 'listen', 'Ouça e escolha a tradução.', 'Do you like fish?', ['Você gosta de peixe?', 'Você quer peixe?', 'Eles gostam de peixe?'], 'Do you like...? pergunta se a pessoa gosta.'],
        ['w-ouvir-does', 'listen', 'Ouça e escolha a tradução.', 'What does he do on Sundays?', ['O que ele faz aos domingos?', 'O que ela faz aos domingos?', 'O que ele faz às segundas?'], 'He é ele e Sundays são os domingos.'],
        ['w-ouvir-help', 'listen', 'Ouça e escolha a tradução.', 'Can you help me?', ['Você pode me ajudar?', 'Eu posso ajudar você?', 'Você consegue me ouvir?'], 'Help me é me ajudar.'],
        ['w-ouvir-now', 'listen', 'Ouça e escolha a tradução.', 'They are sleeping now.', ['Eles estão dormindo agora.', 'Eles dormem cedo.', 'Eles não estão dormindo.'], 'Are sleeping mostra uma ação acontecendo agora.'],
        ['w-ouvir-hate', 'listen', 'Ouça e escolha a tradução.', 'I hate mosquitoes.', ['Eu detesto mosquitos.', 'Eu tenho mosquitos.', 'Eu ouço mosquitos.'], 'Hate é detestar; have é ter; hear é ouvir.'],
      ],
    },
    // -------------------- 8º ano --------------------
    8: {
      'About to': [
        ['c-about', 'meaning', 'O que about to comunica?', 'The train is about to leave.', ['algo prestes a acontecer', 'um hábito', 'algo impossível'], 'Be about to indica que algo acontecerá muito em breve.'],
      ],
      'Comparatives': [
        ['c-bigger', 'concept', 'Complete a comparação.', 'This gear is ___ than that one.', ['bigger', 'big', 'biggest'], 'Para comparar duas coisas usamos bigger than.'],
        ['c-older', 'concept', 'Compare a torre e a estação.', 'The tower is ___ than the station.', ['older', 'old', 'oldest'], 'Adjetivos curtos recebem -er na comparação: older than.'],
        ['c-more-useful', 'concept', 'Compare usando uma palavra longa.', 'This map is ___ than that one.', ['more useful', 'usefuler', 'most useful'], 'Adjetivos longos usam more: more useful than.'],
        ['c-better', 'concept', 'Qual é o comparativo de good?', 'My new clock is ___ than the old one.', ['better', 'gooder', 'best'], 'Good é irregular: good, better, the best.'],
      ],
      'Expressões de tempo': [
        ['c-ago', 'meaning', 'O que ago indica?', 'We arrived two hours ago.', ['há, atrás (no tempo)', 'daqui a', 'durante'], 'Two hours ago significa duas horas atrás.'],
        ['c-last-week', 'meaning', 'O que last week significa?', 'I saw her last week.', ['na semana passada', 'na semana que vem', 'no fim de semana'], 'Last indica o anterior; next week é a semana que vem.'],
        ['c-soon', 'meaning', 'O que soon significa?', 'The train will leave soon.', ['em breve', 'há pouco', 'de novo'], 'Soon significa em breve, daqui a pouco.'],
        ['c-yesterday-l', 'letters', 'Complete a palavra ontem.', 'y _ s t _ r d a y', ['e / e', 'a / e', 'i / e'], 'Yesterday significa ontem.'],
      ],
      'Future Continuous': [
        ['c-future-continuous', 'concept', 'Qual frase mostra uma ação em andamento no futuro?', 'Tomorrow at noon...', ['I will be travelling.', 'I travelled.', 'I travel every day.'], 'Future Continuous usa will be + verbo com -ing.'],
        ['c-will-be-ing', 'verb', 'Complete a ação em andamento amanhã às dez.', 'At ten tomorrow, I will be ___.', ['working', 'work', 'worked'], 'Future Continuous usa will be + verbo com -ing.'],
      ],
      'Future with will': [
        ['c-prediction', 'verb', 'Complete uma previsão sobre a cidade.', 'The network ___ recover soon.', ['will', 'was', 'has'], 'Will + verbo comunica uma previsão ou decisão futura: will recover.'],
        ['c-wont', 'concept', 'Qual é a forma curta de will not?', 'It will not rain. = It ___ rain.', ["won't", "willn't", "don't"], "Will not vira won't."],
        ['c-will-offer', 'concept', 'Você decide ajudar agora. Complete.', 'That box is heavy. I ___ help you.', ['will', 'am', 'did'], 'Decisões tomadas na hora usam will: I will help you.'],
      ],
      'Going to': [
        ['c-plan', 'meaning', 'Going to geralmente comunica o quê?', 'We are going to repair the tower.', ['um plano', 'um hábito passado', 'uma comparação'], 'Going to é usado para planos e intenções futuras.'],
        ['c-going', 'verb', 'Complete o plano já decidido pela equipe.', 'We are ___ to visit the Archive.', ['going', 'go', 'went'], 'A estrutura de plano é be + going to + verbo.'],
        ['c-going-question', 'verb', 'Complete a pergunta sobre um plano.', '___ you going to travel tomorrow?', ['Are', 'Do', 'Will'], 'A pergunta com going to começa com am, is ou are.'],
        ['c-going-sign', 'meaning', 'Por que usamos going to aqui?', 'Look at those clouds! It is going to rain.', ['há sinais de que vai acontecer', 'já aconteceu ontem', 'acontece todos os dias'], 'Going to também serve para previsões com base no que se vê.'],
      ],
      'Linking words': [
        ['c-finally', 'meaning', 'O que finally indica em uma sequência?', 'Finally, the clock stopped.', ['por fim', 'primeiro', 'ao mesmo tempo'], 'Finally introduz o último acontecimento: por fim/finalmente.'],
        ['c-while', 'meaning', 'O que while conecta nesta frase?', 'The bell rang while I was running.', ['ações simultâneas', 'uma comparação', 'uma obrigação'], 'While pode ligar duas ações que aconteciam ao mesmo tempo.'],
        ['c-same-time', 'concept', 'As duas ações foram ao mesmo tempo. Complete.', 'She was singing ___ I was cooking.', ['while', 'until', 'so'], 'While liga duas ações simultâneas: enquanto.'],
        ['c-because', 'meaning', 'O que because apresenta?', 'We stopped because the gate was closed.', ['uma causa', 'um contraste', 'uma condição'], 'Because significa porque e mostra a causa.'],
        ['c-so', 'meaning', 'O que so apresenta nesta frase?', 'It was late, so we took a taxi.', ['um resultado', 'uma causa', 'uma condição'], 'So significa então, por isso, e mostra o resultado.'],
        ['c-but', 'concept', 'As ideias são contrárias. Complete.', 'The engine is old, ___ it works well.', ['but', 'so', 'because'], 'But significa mas e mostra contraste.'],
      ],
      'Past Continuous': [
        ['c-was', 'concept', 'Qual opção forma o Past Continuous?', 'The train ___ moving.', ['was', 'will', 'has'], 'O Past Continuous usa was/were + verbo com -ing: was moving.'],
        ['c-were', 'verb', 'Complete a ação em andamento no passado.', 'They ___ fixing the engine.', ['were', 'was', 'will'], 'They combina com were: they were fixing.'],
        ['c-interrupted', 'meaning', 'O que interrompeu a leitura?', 'I was reading when you called.', ['a sua ligação', 'a minha leitura', 'nada interrompeu'], 'Was reading é a ação longa; you called é o que interrompeu.'],
        ['c-was-sleeping', 'verb', 'Complete a ação em andamento com I.', 'I ___ sleeping when the bell rang.', ['was', 'were', 'did'], 'Com I, he, she e it usamos was + verbo com -ing.'],
      ],
      'Quantifiers': [
        ['c-much', 'concept', 'Time não dá para contar. Complete.', "We don't have ___ time.", ['much', 'many', 'a few'], 'Much acompanha o que não se conta: much time.'],
        ['c-many', 'concept', 'Passengers dá para contar. Complete.', 'There were ___ passengers.', ['many', 'much', 'a little'], 'Many acompanha o que se conta: many passengers.'],
      ],
      'Relative pronouns': [
        ['c-who-rel', 'concept', 'Qual palavra liga a pessoa à informação?', 'The man ___ fixed the clock is Ivo.', ['who', 'which', 'where'], 'Who retoma pessoas; which retoma coisas; where retoma lugares.'],
      ],
      'Sequencing words': [
        ['c-before', 'meaning', 'O que before indica nesta mensagem?', 'Check the map before you leave.', ['antes', 'depois', 'durante'], 'Before significa antes e organiza a sequência das ações.'],
        ['c-then', 'concept', 'Escolha o conector de sequência.', 'First, we cleaned the gears. ___, we tested them.', ['Then', 'Because', 'But'], 'Then introduz o próximo passo: depois, em seguida.'],
        ['c-after', 'meaning', 'O que after indica?', 'After the storm, the lights came back.', ['depois', 'antes', 'durante'], 'After significa depois; before significa antes.'],
      ],
      'Simple Past': [
        ['c-went', 'verb', 'Escolha o passado de go.', 'Yesterday, I ___ to the station.', ['went', 'go', 'gone'], 'Went é o passado irregular de go.'],
        ['c-stopped', 'letters', 'Quais letras completam o verbo no passado?', 'st _ pp _ d', ['o / e', 'a / i', 'e / o'], 'Stopped significa parou e se escreve s-t-o-p-p-e-d.'],
        ['c-didnt', 'verb', 'Complete a negativa no passado.', 'The clock ___ stop last night.', ["didn't", "don't", "wasn't"], "A negativa do Simple Past usa didn't + verbo na forma base."],
        ['c-made', 'verb', 'Escolha o passado de make.', 'She ___ a new map yesterday.', ['made', 'make', 'maked'], 'Made é o passado irregular de make.'],
        ['c-did', 'verb', 'Complete a pergunta sobre ontem.', '___ you see the storm yesterday?', ['Did', 'Do', 'Were'], 'Perguntas no Simple Past começam com Did.'],
        ['c-ate', 'verb', 'Escolha o passado de eat.', 'We ___ pizza last night.', ['ate', 'eat', 'eated'], 'Ate é o passado irregular de eat.'],
        ['c-bought', 'verb', 'Escolha o passado de buy.', 'He ___ a ticket yesterday.', ['bought', 'buyed', 'buys'], 'Bought é o passado irregular de buy.'],
        ['c-studied', 'verb', 'Escolha o passado de study.', 'She ___ for the test last week.', ['studied', 'studyed', 'studies'], 'Verbos em consoante + y trocam o y por -ied: studied.'],
        ['c-was-born', 'verb', 'Diga em que ano Vela nasceu.', 'Vela ___ born in 1995.', ['was', 'is', 'were'], 'Nascer em inglês é be born: she was born.'],
        ['c-did-base', 'verb', 'Depois de did, como fica o verbo?', 'Did they ___ the train?', ['catch', 'caught', 'catches'], 'Did já marca o passado, então o verbo volta à forma base: catch.'],
        ['c-wasnt', 'verb', 'Complete a negativa com it.', 'It ___ cold yesterday.', ["wasn't", "weren't", "didn't"], "Was not = wasn't: não estava frio."],
        ['c-past-question', 'concept', 'Qual pergunta está correta?', 'Onde você foi ontem?', ['Where did you go yesterday?', 'Where you went yesterday?', 'Where did you went yesterday?'], 'A ordem é WH + did + pessoa + verbo na forma base.'],
        ['c-wrote', 'letters', 'Complete o passado de write.', 'w r _ t _', ['o / e', 'i / e', 'a / e'], 'Write é escrever; wrote é o passado: escrevi, escreveu.'],
        ['c-thought', 'letters', 'Complete o passado de think.', 't h _ _ g h t', ['o / u', 'a / u', 'u / o'], 'Thought é o passado de think: pensei, pensou.'],
      ],
      'Superlatives': [
        ['c-biggest', 'concept', 'Qual engrenagem é maior que todas?', 'It is the ___ gear in the city.', ['biggest', 'bigger', 'big'], 'O superlativo de adjetivos curtos usa the + -est: the biggest.'],
        ['c-most', 'concept', 'Complete o superlativo de beautiful.', 'It was the ___ beautiful day of the year.', ['most', 'more', 'much'], 'Adjetivos longos usam the most: the most beautiful.'],
      ],
      'Used to': [
        ['c-used-to', 'meaning', 'O que used to comunica?', 'I used to live near the station.', ['um costume do passado', 'um plano para o futuro', 'uma obrigação atual'], 'Used to fala de algo que era comum no passado e mudou.'],
      ],
      'Escuta': [
        ['c-ouvir-saw', 'listen', 'Ouça e escolha a tradução.', 'I saw a train.', ['Eu vi um trem.', 'Eu vejo um trem.', 'Eu verei um trem.'], 'Saw é o passado de see.'],
        ['c-ouvir-yesterday', 'listen', 'Ouça e escolha a tradução.', 'yesterday', ['ontem', 'amanhã', 'hoje'], 'Yesterday significa ontem.'],
        ['c-ouvir-travel', 'listen', 'Ouça e escolha a tradução.', 'We are going to travel.', ['Nós vamos viajar.', 'Nós viajamos ontem.', 'Nós viajamos sempre.'], 'Going to indica um plano futuro.'],
        ['c-ouvir-sleeping', 'listen', 'Ouça e escolha a tradução.', 'They were sleeping.', ['Eles estavam dormindo.', 'Eles vão dormir.', 'Eles não dormem.'], 'Were + verbo com -ing: ação em andamento no passado.'],
        ['c-ouvir-left', 'listen', 'Ouça e escolha a tradução.', 'The train left.', ['O trem partiu.', 'O trem vai partir.', 'O trem está à esquerda.'], 'Aqui left é o passado de leave: partir.'],
        ['c-ouvir-beach', 'listen', 'Ouça e escolha a tradução.', 'I went to the beach.', ['Eu fui à praia.', 'Eu vou à praia.', 'Eu quero ir à praia.'], 'Went é o passado de go.'],
        ['c-ouvir-him', 'listen', 'Ouça e escolha a tradução.', "We didn't see him.", ['Nós não o vimos.', 'Nós o vimos.', 'Nós não a vimos.'], "Didn't deixa a frase negativa e him é ele."],
        ['c-ouvir-call', 'listen', 'Ouça e escolha a tradução.', 'She will call you.', ['Ela vai ligar para você.', 'Ela ligou para você.', 'Você vai ligar para ela.'], 'Will + verbo fala do futuro: she will call.'],
        ['c-ouvir-taller', 'listen', 'Ouça e escolha a tradução.', 'He is taller than me.', ['Ele é mais alto que eu.', 'Eu sou mais alto que ele.', 'Ele é o mais alto de todos.'], 'Taller than compara duas pessoas: mais alto que.'],
        ['c-ouvir-doing', 'listen', 'Ouça e escolha a tradução.', 'What were you doing?', ['O que você estava fazendo?', 'O que você vai fazer?', 'O que você faz?'], 'Were doing: ação em andamento no passado.'],
        ['c-ouvir-ago', 'listen', 'Ouça e escolha a tradução.', 'two years ago', ['há dois anos', 'daqui a dois anos', 'durante dois anos'], 'Ago conta o tempo para trás: há dois anos.'],
        ['c-ouvir-raining', 'listen', 'Ouça e escolha a tradução.', 'It was raining.', ['Estava chovendo.', 'Vai chover.', 'Parou de chover.'], 'Was raining: ação em andamento no passado.'],
      ],
    },
    // -------------------- 9º ano --------------------
    9: {
      'False friends': [
        ['c-actually', 'meaning', 'O que actually significa?', 'Actually, I am fine.', ['na verdade', 'atualmente', 'antigamente'], 'Actually é na verdade. Atualmente é currently ou nowadays.'],
        ['c-pretend', 'meaning', 'O que pretend significa?', 'He pretends to sleep.', ['fingir', 'pretender', 'prometer'], 'Pretend é fingir. Pretender é intend.'],
      ],
      'First Conditional': [
        ['c-will', 'verb', 'Complete a consequência futura possível.', 'If we repair it, it ___ work.', ['will', 'would', 'did'], 'A First Conditional usa if + presente e will + verbo.'],
        ['c-if-rains', 'verb', 'Complete a condição possível.', 'If it ___, we will stay home.', ['rains', 'rained', 'raining'], 'Na First Conditional, depois de if vem o presente: if it rains.'],
        ['c-if-wont', 'verb', 'Complete a consequência negativa.', "If you don't hurry, you ___ catch the train.", ["won't", "didn't", "wouldn't"], "O resultado usa will ou won't: you won't catch the train."],
      ],
      'Future Perfect': [
        ['c-future-perfect', 'verb', 'Complete uma ação terminada antes de um ponto futuro.', 'By midnight, we will ___ restored the tower.', ['have', 'be', 'had'], 'Future Perfect usa will have + particípio: will have restored.'],
      ],
      'Linking words': [
        ['c-unless', 'meaning', 'Qual é o sentido de unless?', 'The gate will stay closed unless we find the key.', ['a menos que', 'porque', 'mesmo que'], 'Unless significa a menos que e apresenta uma condição negativa.'],
        ['c-although', 'meaning', 'Que relação although cria?', 'Although the signal was weak, Echo understood it.', ['contraste', 'sequência', 'obrigação'], 'Although significa embora e conecta ideias em contraste.'],
        ['c-however', 'meaning', 'Qual é o sentido de however?', 'The plan was good. However, it failed.', ['no entanto', 'portanto', 'além disso'], 'However introduz uma ideia de contraste.'],
        ['c-therefore', 'meaning', 'Qual é o sentido de therefore?', 'It was raining; therefore, we stayed home.', ['portanto', 'apesar disso', 'por exemplo'], 'Therefore apresenta uma conclusão: portanto.'],
        ['c-despite', 'meaning', 'Qual é o sentido de despite?', 'Despite the rain, they went out.', ['apesar de', 'por causa de', 'em vez de'], 'Despite mostra contraste: apesar da chuva.'],
        ['c-in-order-to', 'meaning', 'O que in order to apresenta?', 'He studies in order to help others.', ['uma finalidade', 'uma condição', 'um contraste'], 'In order to significa para, com o objetivo de.'],
        ['c-although-l', 'letters', 'Complete a palavra embora.', 'a l t h _ _ g h', ['o / u', 'a / u', 'u / o'], 'Although significa embora e se escreve com o-u.'],
      ],
      'Modal verbs': [
        ['c-should', 'concept', 'Qual modal oferece um conselho?', 'You ___ check the map.', ['should', "mustn't", 'did'], 'Should é usado para dar conselhos e recomendações.'],
        ['c-must', 'meaning', 'Que ideia must comunica nesta regra?', 'Runners must protect the signal.', ['obrigação', 'possibilidade distante', 'hábito passado'], 'Must expressa uma obrigação forte: os Runners devem proteger o sinal.'],
        ['c-could', 'verb', 'Escolha o modal para uma possibilidade.', 'This clue ___ be important.', ['could', 'did', 'has'], 'Could pode indicar possibilidade: esta pista poderia ser importante.'],
        ['c-mustnt', 'meaning', "O que mustn't comunica?", "You mustn't touch the core.", ['é proibido', 'é opcional', 'é recomendado'], "Mustn't expressa proibição."],
        ['c-might', 'meaning', 'Que ideia might comunica?', 'She might come to the party.', ['possibilidade', 'certeza', 'obrigação'], 'Might indica que algo pode acontecer, sem certeza.'],
        ['c-have-to', 'meaning', 'O que have to comunica?', 'We have to leave now.', ['necessidade', 'permissão', 'habilidade'], 'Have to significa ter de, precisar.'],
        ['c-dont-have-to', 'meaning', "O que don't have to comunica?", "You don't have to pay.", ['não é necessário', 'é proibido', 'é aconselhável'], "Don't have to é não precisar; mustn't é que proíbe."],
        ['c-may', 'concept', 'Peça permissão com educação.', '___ I open the window?', ['May', 'Must', 'Did'], 'May I...? é um pedido educado de permissão.'],
        ['c-shouldnt', 'verb', 'Complete o conselho negativo.', 'You ___ eat so much sugar.', ["shouldn't", "wouldn't", "couldn't"], "Shouldn't aconselha a não fazer algo."],
        ['c-should-l', 'letters', 'Complete o verbo dos conselhos.', 's h _ _ l d', ['o / u', 'o / o', 'u / o'], 'Should se escreve s-h-o-u-l-d, como could e would.'],
      ],
      'Passive voice': [
        ['c-built', 'verb', 'Complete a voz passiva.', 'The tower was ___ in 1890.', ['built', 'build', 'building'], 'A passiva usa be + particípio: was built = foi construída.'],
        ['c-is-made', 'verb', 'Complete a voz passiva no presente.', 'Paper ___ made from wood.', ['is', 'has', 'does'], 'A passiva no presente usa is ou are + particípio: is made.'],
        ['c-by', 'meaning', 'Quem escreveu a canção?', 'The song was written by Eira.', ['Eira', 'a canção', 'não dá para saber'], 'Na voz passiva, by apresenta quem fez a ação.'],
        ['c-to-passive', 'concept', 'Qual é a forma passiva desta frase?', 'They built the bridge.', ['The bridge was built.', 'The bridge built.', 'The bridge is building.'], 'O objeto vira sujeito e o verbo fica was + particípio.'],
      ],
      'Prefixes': [
        ['c-rebuild', 'concept', 'O prefixo re- muda build para qual ideia?', 're + build = rebuild', ['construir novamente', 'parar de construir', 'construir antes'], 'O prefixo re- acrescenta a ideia de fazer novamente.'],
        ['c-unlock', 'concept', 'O que o prefixo un- faz em unlock?', 'un + lock = unlock', ['inverte a ação: destravar', 'repete a ação', 'torna a ação futura'], 'Un- pode indicar reversão: lock é travar; unlock é destravar.'],
        ['c-impossible', 'concept', 'O que o prefixo im- faz?', 'im + possible = impossible', ['nega: não é possível', 'repete a ação', 'aumenta o tamanho'], 'Im- nega o adjetivo: impossible é impossível.'],
        ['c-disagree', 'concept', 'O que o prefixo dis- faz?', 'dis + agree = disagree', ['nega: discordar', 'repete: reconcordar', 'reforça: concordar muito'], 'Dis- pode negar o verbo: disagree é discordar.'],
        ['c-misunderstand', 'concept', 'O que o prefixo mis- indica?', 'mis + understand = misunderstand', ['erro: entender mal', 'antes: entender primeiro', 'juntos: entender em grupo'], 'Mis- mostra que algo foi feito de forma errada.'],
        ['c-preview', 'concept', 'Que ideia o prefixo pre- acrescenta?', 'pre + view = preview', ['antes', 'contra', 'depois'], 'Pre- significa antes: preview é ver antes.'],
      ],
      'Present Perfect': [
        ['c-seen', 'verb', 'Complete a experiência.', 'I have never ___ this symbol.', ['seen', 'saw', 'see'], 'Present Perfect usa have + particípio: have seen.'],
        ['c-for', 'concept', 'Escolha a palavra que mostra duração.', 'I have lived here ___ ten years.', ['for', 'since', 'ago'], 'For mostra por quanto tempo: for ten years.'],
        ['c-since', 'concept', 'Escolha a palavra que mostra o início.', 'She has worked here ___ 2020.', ['since', 'for', 'ago'], 'Since mostra o ponto de início: since 2020 = desde 2020.'],
        ['c-ever', 'verb', 'Complete a pergunta sobre experiência.', 'Have you ___ been to Bahia?', ['ever', 'yet', 'ago'], 'Have you ever...? pergunta se algo já aconteceu alguma vez.'],
        ['c-yet', 'meaning', 'O que yet indica nesta frase?', "I haven't finished yet.", ['ainda', 'já', 'nunca'], 'Em frases negativas, yet significa ainda.'],
        ['c-just', 'meaning', 'O que just indica nesta frase?', 'The train has just left.', ['acabou de acontecer', 'vai acontecer logo', 'nunca aconteceu'], 'Has just + particípio: acabou de.'],
        ['c-has-written', 'verb', 'Complete a frase com she.', 'She ___ written three books.', ['has', 'have', 'is'], 'Com he, she e it usamos has + particípio.'],
      ],
      'Question tags': [
        ['c-tag', 'concept', 'Complete para pedir confirmação.', 'It is cold, ___?', ["isn't it", "doesn't it", "aren't they"], "Frase afirmativa pede confirmação negativa com o mesmo verbo: is, isn't it?"],
      ],
      'Relative pronouns': [
        ['c-whose-rel', 'concept', 'A bicicleta é dela. Complete.', 'The girl ___ bike was stolen is here.', ['whose', 'who', 'which'], 'Whose mostra posse: a menina cuja bicicleta.'],
      ],
      'Reported speech': [
        ['c-reported', 'verb', 'Conte o que Ana disse ontem: “I am tired.”', 'Ana said she ___ tired.', ['was', 'were', 'be'], 'Ao contar a fala de alguém, o presente costuma ir para o passado: am vira was.'],
      ],
      'Second Conditional': [
        ['c-would', 'verb', 'Complete a situação hipotética.', 'If I had wings, I ___ fly.', ['would', 'will', 'was'], 'A Second Conditional usa if + passado e would + verbo.'],
        ['c-advice-if', 'verb', 'Complete o conselho hipotético.', 'If I were you, I ___ ask Echo.', ['would', 'will', 'am'], 'If I were you + would é uma estrutura comum para conselho hipotético.'],
        ['c-would-you', 'verb', 'Complete a pergunta hipotética.', 'What ___ you do if the lights went out?', ['would', 'will', 'did'], 'Situações imaginárias usam would + verbo.'],
        ['c-if-were', 'verb', 'Complete a condição imaginária.', 'If she ___ here, she would laugh.', ['were', 'is', 'will be'], 'Na Second Conditional usamos o passado, e o verbo be fica were.'],
        ['c-imaginary', 'concept', 'Qual frase fala de algo imaginário?', 'uma hipótese', ['If I had a boat, I would travel.', 'If I have a boat, I will travel.', 'I had a boat and I travelled.'], 'If + passado e would + verbo falam de uma situação imaginária.'],
      ],
      'Suffixes': [
        ['c-careless', 'concept', 'Qual ideia o sufixo -less acrescenta?', 'care + less = careless', ['sem cuidado', 'cheio de cuidado', 'cuidadosamente'], 'O sufixo -less indica ausência: careless significa sem cuidado ou descuidado.'],
        ['c-helpful', 'concept', 'O que o sufixo -ful acrescenta?', 'help + ful = helpful', ['cheio de: prestativo', 'sem: inútil', 'de novo: reajudar'], '-ful indica presença de uma qualidade: helpful é prestativo, útil.'],
        ['c-teacher', 'concept', 'O que o sufixo -er forma aqui?', 'teach + er = teacher', ['quem faz a ação', 'uma comparação', 'o passado do verbo'], 'Em verbos, -er pode indicar quem faz: teacher é quem ensina.'],
        ['c-quickly', 'concept', 'O que o sufixo -ly forma?', 'quick + ly = quickly', ['um advérbio: rapidamente', 'um substantivo: rapidez', 'um verbo: apressar'], 'O sufixo -ly equivale a -mente: quickly é rapidamente.'],
        ['c-kindness', 'concept', 'O que kindness significa?', 'kind + ness = kindness', ['bondade', 'bondoso', 'sem bondade'], 'O sufixo -ness transforma adjetivo em substantivo: kind, kindness.'],
      ],
      'Zero Conditional': [
        ['c-zero', 'concept', 'Qual frase mostra um fato que sempre acontece?', 'água e calor', ['If you heat water, it boils.', 'If you heat water, it would boil.', 'If you heated water, it will boil.'], 'Fatos gerais usam presente nas duas partes: heat, boils.'],
      ],
      'Escuta': [
        ['c-ouvir-might', 'listen', 'Ouça e escolha a tradução.', 'It might rain.', ['Pode ser que chova.', 'Choveu ontem.', 'Nunca chove.'], 'Might indica possibilidade.'],
        ['c-ouvir-if', 'listen', 'Ouça e escolha a tradução.', 'If you run, you will arrive on time.', ['Se você correr, chegará a tempo.', 'Quando você correu, chegou a tempo.', 'Você corre porque está atrasado.'], 'If + presente e will + verbo: First Conditional.'],
        ['c-ouvir-should', 'listen', 'Ouça e escolha a tradução.', 'You should rest.', ['Você deveria descansar.', 'Você já descansou.', 'Você não pode descansar.'], 'Should dá um conselho.'],
        ['c-ouvir-would', 'listen', 'Ouça e escolha a tradução.', 'She would help you.', ['Ela ajudaria você.', 'Ela ajudou você.', 'Ela vai ajudar você.'], 'Would + verbo: ajudaria.'],
        ['c-ouvir-already', 'listen', 'Ouça e escolha a tradução.', 'I have already finished.', ['Eu já terminei.', 'Eu vou terminar.', 'Eu nunca termino.'], 'Have already + particípio: já terminei.'],
        ['c-ouvir-were-you', 'listen', 'Ouça e escolha a tradução.', 'If I were you, I would wait.', ['Se eu fosse você, esperaria.', 'Se você esperar, eu vou.', 'Eu esperei por você.'], 'If I were you é a forma de dar um conselho: se eu fosse você.'],
        ['c-ouvir-dont-have', 'listen', 'Ouça e escolha a tradução.', "You don't have to come.", ['Você não precisa vir.', 'Você não pode vir.', 'Você não veio.'], "Don't have to é não precisar."],
        ['c-ouvir-flown', 'listen', 'Ouça e escolha a tradução.', 'She has never flown.', ['Ela nunca voou.', 'Ela nunca vai voar.', 'Ela já voou.'], 'Has never + particípio fala de experiências que não aconteceram.'],
        ['c-ouvir-made', 'listen', 'Ouça e escolha a tradução.', 'It was made in Brazil.', ['Foi feito no Brasil.', 'É feito no Brasil.', 'Será feito no Brasil.'], 'Was made é a voz passiva no passado.'],
        ['c-ouvir-could', 'listen', 'Ouça e escolha a tradução.', 'We could try again.', ['Nós poderíamos tentar de novo.', 'Nós tentamos de novo.', 'Nós não podemos tentar de novo.'], 'Could + verbo: poderíamos.'],
        ['c-ouvir-although', 'listen', 'Ouça e escolha a tradução.', 'Although it was late, we stayed.', ['Embora fosse tarde, nós ficamos.', 'Como era tarde, nós saímos.', 'Nós ficamos porque era cedo.'], 'Although significa embora.'],
        ['c-ouvir-snow', 'listen', 'Ouça e escolha a tradução.', 'Have you ever seen snow?', ['Você já viu neve?', 'Você viu a neve ontem?', 'Você quer ver neve?'], 'Have you ever...? pergunta sobre experiências na vida.'],
      ],
    },
  };

  const regiao = { 6: 'neon', 7: 'whisper', 8: 'clockwork', 9: 'clockwork' };
  EB.dados.perguntas = Object.entries(banco).flatMap(([ano, temas]) => Object.entries(temas).flatMap(([topic, lista]) =>
    lista.map(([id, kind, prompt, display, options, explanation]) => ({ id, kind, grade: +ano, region: regiao[ano], topic, prompt, display, options, answer: options[0], explanation }))));
})();
