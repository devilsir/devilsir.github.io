/* Conteúdo do jogo: missões, histórias, questões e chefes.
   Tipos: choice (alternativas), sentence (montar frase), match (ligar pares), order (pôr em ordem), room (quarto).
   listen = texto falado que o aluno só ouve; end = pontuação final da frase; accept = outras respostas certas. */
(function(){
  window.EQ = window.EQ || {};
  EQ.CONTENT = {
  "missions": [
    {
      "id": "6-1",
      "grade": 6,
      "title": "Whose Room Is This?",
      "theme": "Família e posse",
      "description": "Investigue um quarto e descubra a quem pertence cada objeto.",
      "objectives": ["Family members","Genitive case","Possessive adjectives","Furniture"],
      "story": [
        {"who":"Echo","en":"Hello? Is anybody there? I can see a house, but it is dark.","pt":"Olá? Tem alguém aí? Eu vejo uma casa, mas ela está escura."},
        {"who":"Lia","en":"We can hear you, Echo! Whose house is it?","pt":"Estamos ouvindo você, Echo! De quem é a casa?"},
        {"who":"Echo","en":"I don’t know. There are photos of a family on the wall.","pt":"Não sei. Há fotos de uma família na parede."},
        {"who":"Lia","en":"Then let’s find out. Every object has an owner.","pt":"Então vamos descobrir. Todo objeto tem um dono."}
      ],
      "message": "This is Maya’s room. I remember her voice.",
      "messagePt": "Este é o quarto da Maya. Eu me lembro da voz dela.",
      "questions": [
        {"id":"6-1-q1","type":"choice","prompt":"Anna is Lucas’s sister. Pedro is Anna’s father. Who is Pedro to Lucas?","answer":"father","options":["brother","father","uncle","cousin"],"hint":"Follow the family relationship.","explanation":"Anna and Lucas are siblings, so Pedro is Lucas’s father too.","pt":"Anna é irmã de Lucas. Pedro é pai de Anna. O que Pedro é de Lucas?","category":"Family members"},
        {"id":"6-1-q2","type":"sentence","prompt":"Build the sentence that shows the owner.","answer":["This","is","Maya’s","desk"],"hint":"Use the owner’s name + ’s before the object.","explanation":"The genitive ’s shows possession.","pt":"Esta é a escrivaninha da Maya.","category":"Genitive case"},
        {"id":"6-1-q3","type":"choice","prompt":"The blue backpack belongs to Leo. Choose the correct sentence.","answer":"It is his backpack.","options":["It is her backpack.","It is his backpack.","It is their backpacks.","It are his backpack."],"hint":"Leo is a boy. Which word means “dele”?","explanation":"His refers to something that belongs to a boy or man.","pt":"A mochila azul é do Leo. Escolha a frase correta.","category":"Possessive adjectives"},
        {"id":"6-1-q4","type":"match","prompt":"Match each family member to the clue.","answer":[["mother","a female parent"],["cousin","the child of your aunt or uncle"],["grandfather","your parent’s father"]],"hint":"Start with the easiest relationship.","explanation":"Each family word names a specific relationship.","pt":"Associe cada membro da família à pista.","category":"Family members"},
        {"id":"6-1-q8","type":"choice","prompt":"Who lives with Maya and Tom?","answer":"their cousin","options":["their cousin","their aunt","their grandmother","their teacher"],"hint":"Listen for the name Ana.","explanation":"Ana is their cousin.","pt":"Quem mora com a Maya e o Tom?","category":"Family members","listen":"Hi, I’m Maya. My brother’s name is Tom, and our cousin Ana lives with us."},
        {"id":"6-1-q5","type":"choice","prompt":"Which object is usually found next to a bed?","answer":"nightstand","options":["shower","nightstand","stove","sink"],"hint":"Think about bedroom furniture.","explanation":"A nightstand is a small table beside a bed.","pt":"Qual objeto normalmente fica ao lado da cama?","category":"Furniture"},
        {"id":"6-1-q6","type":"sentence","prompt":"Build the sentence about more than one book.","answer":["These","are","their","books"],"hint":"Books is plural, so use are.","explanation":"These are + plural noun is the correct pattern.","pt":"Estes são os livros deles.","category":"Plurals"},
        {"id":"6-1-q7","type":"choice","prompt":"One child, two ____.","answer":"children","options":["childs","childes","children","childrens"],"hint":"This plural is irregular.","explanation":"The plural of child is children.","pt":"Uma criança, duas crianças.","category":"Irregular plurals"}
      ]
    },
    {
      "id": "6-2",
      "grade": 6,
      "title": "The Moving Furniture",
      "theme": "Preposições de lugar",
      "description": "Reposicione os móveis antes que o quarto se embaralhe novamente.",
      "objectives": ["There is / There are","Prepositions","House vocabulary"],
      "story": [
        {"who":"Echo","en":"The living room is back, but everything is in the wrong place.","pt":"A sala voltou, mas está tudo no lugar errado."},
        {"who":"Lia","en":"That’s Glitch. It moves the furniture when the signal is weak.","pt":"É o Glitch. Ele muda os móveis de lugar quando o sinal está fraco."},
        {"who":"Glitch","en":"Under? Behind? Between? It’s all the same to me!","pt":"Embaixo? Atrás? Entre? Para mim dá tudo na mesma!"},
        {"who":"Lia","en":"Not to us. Read each clue and put the objects back.","pt":"Para nós, não. Leia cada pista e devolva os objetos."}
      ],
      "message": "There is a small radio on Maya’s desk. It is me.",
      "messagePt": "Há um pequeno rádio na escrivaninha da Maya. Sou eu.",
      "questions": [
        {"id":"6-2-q1","type":"room","prompt":"Place the lamp next to the window.","answer":"next to the window","hint":"Focus on “next to”.","explanation":"Next to means beside.","pt":"Coloque o abajur ao lado da janela.","category":"Prepositions"},
        {"id":"6-2-q2","type":"room","prompt":"Put the shoes under the desk.","answer":"under the desk","hint":"Focus on “under”.","explanation":"Under means below.","pt":"Coloque os sapatos debaixo da escrivaninha.","category":"Prepositions"},
        {"id":"6-2-q3","type":"room","prompt":"Move the rug in front of the sofa.","answer":"in front of the sofa","hint":"Focus on “in front of”.","explanation":"The rug should be before the sofa.","pt":"Mova o tapete para a frente do sofá.","category":"Prepositions"},
        {"id":"6-2-q4","type":"room","prompt":"Hide the key behind the door.","answer":"behind the door","hint":"Focus on “behind”.","explanation":"Behind means at the back of something.","pt":"Esconda a chave atrás da porta.","category":"Prepositions"},
        {"id":"6-2-q8","type":"choice","prompt":"What is under the bed?","answer":"two old boxes","options":["two old boxes","a small radio","two radios","an old desk"],"hint":"Listen for the word “under”.","explanation":"There are two old boxes under the bed.","pt":"O que há debaixo da cama?","category":"There is / There are","listen":"There is a small radio on the desk, and there are two old boxes under the bed."},
        {"id":"6-2-q5","type":"room","prompt":"Put the pillow on the bed.","answer":"on the bed","hint":"Focus on “on”.","explanation":"On means touching the top surface.","pt":"Coloque o travesseiro sobre a cama.","category":"Prepositions"},
        {"id":"6-2-q6","type":"room","prompt":"Place the plant between the chairs.","answer":"between the chairs","hint":"Focus on “between”.","explanation":"Between means in the middle of two things.","pt":"Coloque a planta entre as cadeiras.","category":"Prepositions"},
        {"id":"6-2-q7","type":"choice","prompt":"Choose the correct room description.","answer":"There are two chairs.","options":["There is two chairs.","There are two chairs.","There are a chair.","There is chairs."],"hint":"Two chairs is plural.","explanation":"Use there are with plural nouns.","pt":"Há duas cadeiras.","category":"There is / There are"}
      ]
    },
    {
      "id": "6-3",
      "grade": 6,
      "title": "The Missing Routine",
      "theme": "Rotina e Simple Present",
      "description": "Reconstrua a rotina apagada de uma das pessoas da casa.",
      "objectives": ["Simple Present","Daily routines","Time expressions"],
      "story": [
        {"who":"Echo","en":"The kitchen light is on. I can hear a clock.","pt":"A luz da cozinha está acesa. Eu ouço um relógio."},
        {"who":"Lia","en":"A clock means a routine. What does Maya do every day?","pt":"Relógio quer dizer rotina. O que a Maya faz todos os dias?"},
        {"who":"Echo","en":"She wakes up, she goes to school, she comes back. And then?","pt":"Ela acorda, vai para a escola, volta. E depois?"},
        {"who":"Lia","en":"Let’s put her day in order and find the missing hour.","pt":"Vamos pôr o dia dela em ordem e achar a hora que falta."}
      ],
      "message": "Every night at nine, she talks to me.",
      "messagePt": "Toda noite, às nove, ela fala comigo.",
      "questions": [
        {"id":"6-3-q1","type":"order","prompt":"Put the morning routine in order.","answer":["I wake up at six.","I have breakfast at six thirty.","I brush my teeth after breakfast.","I go to school at seven."],"hint":"Look at the times and at the word “after”.","explanation":"The times and the word “after” show the order.","pt":"Organize a rotina da manhã.","category":"Daily routines"},
        {"id":"6-3-q2","type":"order","prompt":"Organize Mia’s evening.","answer":["Mia gets home at five.","She does her homework before dinner.","She has dinner at seven.","She goes to bed at nine."],"hint":"Look at the times and at the word “before”.","explanation":"The times and the word “before” show the order.","pt":"Organize a noite de Mia.","category":"Daily routines"},
        {"id":"6-3-q3","type":"order","prompt":"Rebuild Noah’s first actions.","answer":["The alarm rings.","Noah gets up.","He takes a shower.","He gets dressed."],"hint":"The alarm starts the routine.","explanation":"These actions follow a clear morning sequence.","pt":"Reconstrua as primeiras ações de Noah.","category":"Daily routines"},
        {"id":"6-3-q4","type":"choice","prompt":"Kai ____ to school at 7:00 every day.","answer":"goes","options":["go","goes","going","is go"],"hint":"Kai is third-person singular.","explanation":"With he, she or it, go becomes goes.","pt":"Kai vai à escola às 7h todos os dias.","category":"Simple Present"},
        {"id":"6-3-q8","type":"choice","prompt":"What time does Maya have breakfast?","answer":"7:00","options":["7:00","6:30","7:30","6:00"],"hint":"Listen for the word “breakfast”.","explanation":"She has breakfast at seven.","pt":"A que horas a Maya toma café da manhã?","category":"Daily routines","listen":"Maya gets up at six thirty. She has breakfast at seven, and she goes to school at seven thirty."},
        {"id":"6-3-q5","type":"sentence","prompt":"Build a routine sentence.","answer":["She","does","her","homework","after","school"],"hint":"Start with the subject.","explanation":"She does is the correct third-person form.","pt":"Ela faz a lição de casa depois da escola.","category":"Simple Present"},
        {"id":"6-3-q6","type":"choice","prompt":"Which question asks about time?","answer":"When do you wake up?","options":["Where do you live?","Who is your sister?","When do you wake up?","What is your name?"],"hint":"Look for the time question word.","explanation":"When asks about time.","pt":"Qual pergunta pede um horário?","category":"WH-words"},
        {"id":"6-3-q7","type":"choice","prompt":"Choose the correct negative sentence.","answer":"He does not watch TV in the morning.","options":["He not watches TV in the morning.","He does not watches TV in the morning.","He does not watch TV in the morning.","He do not watch TV in the morning."],"hint":"After does not, use the base verb.","explanation":"Does not + watch is correct.","pt":"Ele não assiste TV de manhã.","category":"Simple Present"}
      ]
    },
    {
      "id": "7-1",
      "grade": 7,
      "title": "Ask the Right Question",
      "theme": "Perguntas com WH-",
      "description": "Entreviste testemunhas usando a pergunta certa.",
      "objectives": ["WH-questions","Questions and answers","Interview language"],
      "story": [
        {"who":"Echo","en":"I found a square with a café, a clock and a cinema. Nobody is talking.","pt":"Achei uma praça com um café, um relógio e um cinema. Ninguém está conversando."},
        {"who":"Kai","en":"That’s strange. This place is usually very noisy.","pt":"Que estranho. Este lugar costuma ser bem barulhento."},
        {"who":"Echo","en":"How do I make people talk?","pt":"Como eu faço as pessoas falarem?"},
        {"who":"Kai","en":"Easy. You ask a good question.","pt":"Fácil. Você faz uma boa pergunta."}
      ],
      "message": "Why is everybody so quiet? What are they afraid of?",
      "messagePt": "Por que todo mundo está tão quieto? Do que eles têm medo?",
      "questions": [
        {"id":"7-1-q1","type":"choice","prompt":"____ do you live? On Flower Street.","answer":"Where","options":["What","Where","Who","When"],"hint":"The answer is a place.","explanation":"Where asks about place.","pt":"Onde você mora? Na Rua das Flores.","category":"WH-questions"},
        {"id":"7-1-q2","type":"choice","prompt":"____ is your favorite subject? Science.","answer":"What","options":["Why","What","How many","Where"],"hint":"The answer is information about a thing.","explanation":"What asks for information.","pt":"Qual é a sua matéria favorita? Ciências.","category":"WH-questions"},
        {"id":"7-1-q3","type":"choice","prompt":"____ do you go to school? By bus.","answer":"How","options":["Who","How","When","What"],"hint":"The answer explains the method.","explanation":"How asks about manner.","pt":"Como você vai à escola? De ônibus.","category":"WH-questions"},
        {"id":"7-1-q4","type":"choice","prompt":"____ do you like science? Because it is interesting.","answer":"Why","options":["Where","When","Why","Which"],"hint":"The answer gives a reason.","explanation":"Why asks for a reason.","pt":"Por que você gosta de ciências? Porque é interessante.","category":"WH-questions"},
        {"id":"7-1-q8","type":"choice","prompt":"Why does this person like the café?","answer":"Because it is quiet.","options":["Because it is quiet.","Because it is cheap.","Because it is near school.","Because the food is good."],"hint":"The reason comes after “because”.","explanation":"The person says: because it is quiet.","pt":"Por que esta pessoa gosta do café?","category":"Questions and answers","listen":"I usually have lunch at the café, because it is quiet."},
        {"id":"7-1-q5","type":"choice","prompt":"____ is your English teacher? Ms. Rivera.","answer":"Who","options":["What","Who","How","Why"],"hint":"The answer is a person.","explanation":"Who asks about a person.","pt":"Quem é a sua professora de inglês? A Sra. Rivera.","category":"WH-questions"},
        {"id":"7-1-q6","type":"choice","prompt":"____ books do you read each month? Two.","answer":"How many","options":["How often","How much","How many","How long"],"hint":"Books are countable.","explanation":"How many asks about countable quantity.","pt":"Quantos livros você lê por mês? Dois.","category":"WH-questions"},
        {"id":"7-1-q7","type":"sentence","prompt":"Build the interview question.","answer":["What","do","you","do","after","school"],"hint":"Use WH-word + do + subject + verb.","explanation":"Simple Present questions use do with you.","pt":"O que você faz depois da escola?","category":"Question structure","end":"?"}
      ]
    },
    {
      "id": "7-2",
      "grade": 7,
      "title": "Messages Without Connections",
      "theme": "Conectivos",
      "description": "Reconecte mensagens fragmentadas com coesão.",
      "objectives": ["Linking words","Coherent messages","Relationships between ideas"],
      "story": [
        {"who":"Kai","en":"The post office is full of letters, but the sentences are broken.","pt":"O correio está cheio de cartas, mas as frases estão partidas."},
        {"who":"Glitch","en":"I only took the small words. Because, but, so. Who needs them?","pt":"Eu só peguei as palavrinhas. Because, but, so. Quem precisa delas?"},
        {"who":"Echo","en":"Without them, the ideas don’t hold hands.","pt":"Sem elas, as ideias não se dão as mãos."},
        {"who":"Kai","en":"Then let’s connect everything again.","pt":"Então vamos ligar tudo de novo."}
      ],
      "message": "I was too loud, so people stopped listening.",
      "messagePt": "Eu fazia barulho demais, então as pessoas pararam de ouvir.",
      "questions": [
        {"id":"7-2-q1","type":"match","prompt":"Connect each sentence beginning to its best ending.","answer":[["I like art","because I can be creative."],["The club is small","but it is very active."],["We finished the project","so we presented it."]],"hint":"Because gives a reason, but contrasts, so gives a result.","explanation":"Linking words show relationships between ideas.","pt":"Conecte as partes das frases.","category":"Linking words"},
        {"id":"7-2-q2","type":"choice","prompt":"I wanted to play, ____ it was raining.","answer":"but","options":["or","because","but","so"],"hint":"The ideas contrast.","explanation":"But introduces contrast.","pt":"Eu queria brincar, mas estava chovendo.","category":"Linking words"},
        {"id":"7-2-q3","type":"choice","prompt":"She studied, ____ she passed the test.","answer":"so","options":["however","because","so","but"],"hint":"The second part is a result.","explanation":"So connects cause and result.","pt":"Ela estudou, então passou na prova.","category":"Linking words"},
        {"id":"7-2-q4","type":"choice","prompt":"I joined the robotics club ____ I love technology.","answer":"because","options":["because","however","so","but"],"hint":"The second clause gives a reason.","explanation":"Because introduces a reason.","pt":"Entrei no clube de robótica porque amo tecnologia.","category":"Linking words"},
        {"id":"7-2-q8","type":"choice","prompt":"Why did they write a letter?","answer":"Nobody answered the call.","options":["Nobody answered the call.","They like letters.","The café was closed.","Everybody answered."],"hint":"“So” introduces the result. What came before it?","explanation":"Nobody answered, so they wrote a letter.","pt":"Por que eles escreveram uma carta?","category":"Linking words","listen":"We called everyone, but nobody answered, so we wrote a letter."},
        {"id":"7-2-q5","type":"sentence","prompt":"Rebuild the connected message.","answer":["I","agree","because","the","idea","is","practical"],"hint":"Put the opinion before the reason.","explanation":"I agree because connects a view and support.","pt":"Eu concordo porque a ideia é prática.","category":"Opinion + reason"},
        {"id":"7-2-q6","type":"match","prompt":"Match each linker to its function.","answer":[["because","reason"],["however","contrast"],["and","addition"]],"hint":"Think about what each word does.","explanation":"Linkers organize message logic.","pt":"Associe o conector à função.","category":"Linking functions"},
        {"id":"7-2-q7","type":"order","prompt":"Organize the message so it is coherent.","answer":["Our class needed a plan.","We shared our ideas.","Then we voted.","Finally, we started the project."],"hint":"Look for the logical sequence.","explanation":"The message moves from problem to action.","pt":"Organize a mensagem de forma coerente.","category":"Coherence"}
      ]
    },
    {
      "id": "7-3",
      "grade": 7,
      "title": "The Opinion Conflict",
      "theme": "Opinião e discordância",
      "description": "Ajude os personagens a discordar sem quebrar o diálogo.",
      "objectives": ["Opinions","Agreement and disagreement","Reasons"],
      "story": [
        {"who":"Echo","en":"Two friends are at the cinema door. They want different movies.","pt":"Dois amigos estão na porta do cinema. Eles querem filmes diferentes."},
        {"who":"Kai","en":"So they stopped talking? Because of a movie?","pt":"E pararam de se falar? Por causa de um filme?"},
        {"who":"Echo","en":"Is it possible to disagree and still be friends?","pt":"É possível discordar e continuar amigo?"},
        {"who":"Kai","en":"Of course. You just need the right words.","pt":"Claro. Você só precisa das palavras certas."}
      ],
      "message": "I disagree with silence, because every voice matters.",
      "messagePt": "Eu discordo do silêncio, porque toda voz importa.",
      "questions": [
        {"id":"7-3-q1","type":"choice","prompt":"Choose the most complete opinion.","answer":"I think the library should stay open longer because students need a quiet place to study.","options":["Library longer.","I think yes.","I think the library should stay open longer because students need a quiet place to study.","Because studying."],"hint":"Include a position and a reason.","explanation":"A complete opinion clearly states and supports a view.","pt":"Escolha a opinião mais completa.","category":"Opinion"},
        {"id":"7-3-q2","type":"choice","prompt":"Choose a respectful disagreement.","answer":"I understand your point, but I disagree because uniforms can limit self-expression.","options":["You are wrong.","No.","I understand your point, but I disagree because uniforms can limit self-expression.","That is stupid."],"hint":"Respect the person and explain the reason.","explanation":"Constructive disagreement acknowledges the other view.","pt":"Escolha uma discordância respeitosa.","category":"Disagreement"},
        {"id":"7-3-q3","type":"sentence","prompt":"Build a supported agreement.","answer":["I","agree","because","the","plan","helps","everyone"],"hint":"Use agree + because.","explanation":"The sentence gives a position and reason.","pt":"Eu concordo porque o plano ajuda todo mundo.","category":"Agreement"},
        {"id":"7-3-q4","type":"choice","prompt":"Which expression invites another opinion?","answer":"What do you think?","options":["I disagree.","What do you think?","In my opinion.","However."],"hint":"It should be a question.","explanation":"What do you think? invites another person to speak.","pt":"Qual expressão convida outra opinião?","category":"Interaction"},
        {"id":"7-3-q8","type":"choice","prompt":"What is the speaker doing?","answer":"Disagreeing politely","options":["Disagreeing politely","Agreeing","Asking for help","Saying goodbye"],"hint":"“I see your point, but…” is a polite start.","explanation":"The speaker respects the other view and disagrees.","pt":"O que a pessoa está fazendo?","category":"Disagreement","listen":"I see your point, but I don’t agree. Movies are better with friends."},
        {"id":"7-3-q5","type":"match","prompt":"Match each response to its purpose.","answer":[["In my opinion...","introduce a view"],["I see your point, but...","disagree respectfully"],["I agree because...","support agreement"]],"hint":"Look at the key expression.","explanation":"Each phrase signals a communicative purpose.","pt":"Associe cada resposta à função.","category":"Opinion language"},
        {"id":"7-3-q6","type":"choice","prompt":"Which reason best supports “Our class should recycle more”?","answer":"It reduces waste and helps the environment.","options":["Because yes.","It reduces waste and helps the environment.","Everyone says so.","Recycling is a word."],"hint":"Choose a relevant reason.","explanation":"The answer explains a direct benefit.","pt":"Qual razão melhor sustenta a afirmação?","category":"Reasoning"},
        {"id":"7-3-q7","type":"order","prompt":"Organize a respectful response.","answer":["I understand your idea.","However, I see one problem.","The plan may cost too much.","Could we try a cheaper option?"],"hint":"Acknowledge, contrast, explain, propose.","explanation":"This structure keeps disagreement constructive.","pt":"Organize uma resposta respeitosa.","category":"Dialogue"}
      ]
    },
    {
      "id": "8-1",
      "grade": 8,
      "title": "Tomorrow’s Warning",
      "theme": "Will e going to",
      "description": "Diferencie previsões espontâneas e previsões com evidência.",
      "objectives": ["Will","Going to","Evidence-based predictions"],
      "story": [
        {"who":"Echo","en":"I can see tomorrow from here. It is full of snow.","pt":"Daqui eu vejo o amanhã. Ele está cheio de neve."},
        {"who":"Nova","en":"That’s the weather dome. What do the sensors say?","pt":"Essa é a cúpula do clima. O que dizem os sensores?"},
        {"who":"Echo","en":"Dark clouds. Strong wind. Something is going to happen.","pt":"Nuvens escuras. Vento forte. Alguma coisa vai acontecer."},
        {"who":"Nova","en":"Then separate what we think from what we can see.","pt":"Então separe o que a gente acha do que a gente consegue ver."}
      ],
      "message": "A storm is going to reach the tower tonight.",
      "messagePt": "Uma tempestade vai chegar à torre esta noite.",
      "questions": [
        {"id":"8-1-q1","type":"choice","prompt":"Look at those dark clouds! It ____ rain.","answer":"is going to","options":["will","is going to","going to","will have"],"hint":"There is visible evidence.","explanation":"Going to fits an evidence-based prediction.","pt":"Olhe as nuvens: vai chover.","category":"Will vs going to"},
        {"id":"8-1-q2","type":"choice","prompt":"I think people ____ use cleaner energy in the future.","answer":"will","options":["is going to","will","are about","have"],"hint":"This is a general prediction.","explanation":"Will often expresses broad predictions.","pt":"Acho que as pessoas usarão energia mais limpa.","category":"Will vs going to"},
        {"id":"8-1-q3","type":"choice","prompt":"The phone is ringing. I ____ answer it.","answer":"will","options":["am going to","will","going to","am"],"hint":"You decide this now, at the moment of speaking.","explanation":"Will fits a decision made now.","pt":"O telefone está tocando. Eu vou atender.","category":"Will"},
        {"id":"8-1-q4","type":"choice","prompt":"We bought the materials. We ____ build a solar model.","answer":"are going to","options":["will","are going to","are about","will have"],"hint":"The plan existed before speaking.","explanation":"Going to expresses a prior plan.","pt":"Compramos os materiais; vamos construir um modelo solar.","category":"Going to"},
        {"id":"8-1-q8","type":"choice","prompt":"Why is the speaker so sure?","answer":"There is evidence now.","options":["There is evidence now.","It is an old plan.","It is a promise.","It happened yesterday."],"hint":"The speaker says “look”.","explanation":"Going to fits a prediction with evidence we can see.","pt":"Por que a pessoa tem tanta certeza?","category":"Going to","listen":"The wind is getting stronger. Look, the door is going to close!"},
        {"id":"8-1-q5","type":"choice","prompt":"Careful! The glass ____ fall!","answer":"is going to","options":["will have","is going to","is going","goes to"],"hint":"There is immediate evidence.","explanation":"Going to fits the visible danger.","pt":"Cuidado! O copo vai cair!","category":"Going to"},
        {"id":"8-1-q6","type":"choice","prompt":"Maybe robots ____ help doctors more in 2040.","answer":"will","options":["are about to","will","are going","have"],"hint":"This is a future possibility.","explanation":"Will is suitable for this prediction.","pt":"Talvez robôs ajudem mais médicos em 2040.","category":"Will"},
        {"id":"8-1-q7","type":"sentence","prompt":"Build the warning based on evidence.","answer":["The","system","is","going","to","crash"],"hint":"Use be + going to + base verb.","explanation":"Present evidence points to a likely result.","pt":"O sistema vai travar.","category":"Going to"}
      ]
    },
    {
      "id": "8-2",
      "grade": 8,
      "title": "The Schedule Glitch",
      "theme": "Compromissos futuros",
      "description": "Organize compromissos futuros antes que desapareçam.",
      "objectives": ["Present Continuous for future","Schedules","Arrangements"],
      "story": [
        {"who":"Nova","en":"The lab schedule is broken. Meetings are jumping from day to day.","pt":"A agenda do laboratório quebrou. As reuniões estão pulando de um dia para o outro."},
        {"who":"Glitch","en":"Monday, Friday, yesterday! Time is boring when it is in order.","pt":"Segunda, sexta, ontem! O tempo em ordem é um tédio."},
        {"who":"Echo","en":"If nobody knows the plan, nobody turns on the antenna.","pt":"Se ninguém souber o plano, ninguém liga a antena."},
        {"who":"Nova","en":"Let’s fix the schedule before the storm.","pt":"Vamos arrumar a agenda antes da tempestade."}
      ],
      "message": "We are sending the last signal at sunrise.",
      "messagePt": "Vamos enviar o último sinal ao nascer do sol.",
      "questions": [
        {"id":"8-2-q1","type":"order","prompt":"Organize tomorrow’s lab schedule.","answer":["We are meeting the scientist at 9 a.m.","We are testing the robot at 10:30 a.m.","We are presenting the results at 1 p.m.","We are returning to school at 3 p.m."],"hint":"First a.m., then p.m.","explanation":"Morning times (a.m.) come before afternoon times (p.m.).","pt":"Organize a agenda do laboratório.","category":"Arrangements"},
        {"id":"8-2-q2","type":"order","prompt":"Repair Nova’s weekly schedule.","answer":["Nova is visiting the museum on Monday.","She is interviewing an engineer on Tuesday.","She is recording the report on Wednesday.","She is sharing it on Thursday."],"hint":"Follow the days.","explanation":"The sequence follows the week.","pt":"Repare a agenda semanal de Nova.","category":"Arrangements"},
        {"id":"8-2-q3","type":"order","prompt":"Put the launch arrangements in order.","answer":["The team is checking the code first.","They are meeting the director next.","They are testing the update after lunch.","They are launching it in the evening."],"hint":"Use first, next, after lunch and evening.","explanation":"Time markers reveal the order.","pt":"Organize os preparativos do lançamento.","category":"Arrangements"},
        {"id":"8-2-q4","type":"choice","prompt":"We ____ the technology fair tomorrow at 2 p.m.","answer":"are visiting","options":["visit","are visiting","visiting","are visit"],"hint":"This is a fixed plan with a time.","explanation":"Present Continuous describes the arrangement.","pt":"Visitaremos a feira amanhã às 14h.","category":"Present Continuous"},
        {"id":"8-2-q8","type":"choice","prompt":"What are they doing at nine on Friday?","answer":"Launching the rocket","options":["Launching the rocket","Having lunch","Meeting the director","Testing the robot"],"hint":"Listen for the first time you hear.","explanation":"They are launching the rocket at nine.","pt":"O que eles vão fazer às nove, na sexta?","category":"Arrangements","listen":"On Friday, we are launching the rocket at nine, and we are having lunch with the team at noon."},
        {"id":"8-2-q5","type":"sentence","prompt":"Build the arranged event.","answer":["They","are","meeting","the","designer","on","Friday"],"hint":"Use subject + be + verb-ing.","explanation":"Are meeting signals a planned arrangement.","pt":"Eles vão encontrar o designer na sexta-feira.","category":"Present Continuous"},
        {"id":"8-2-q6","type":"choice","prompt":"Which sentence describes an arrangement?","answer":"I am seeing the dentist at 4 p.m.","options":["I think it will rain.","I am seeing the dentist at 4 p.m.","The show is about to start.","By 2030, they will have finished."],"hint":"Look for a fixed time.","explanation":"A dentist appointment is arranged.","pt":"Qual frase descreve um compromisso marcado?","category":"Arrangements"},
        {"id":"8-2-q7","type":"choice","prompt":"The experiment is ____ begin. Everyone is ready.","answer":"about to","options":["going","about to","will have","meeting"],"hint":"The action will happen very soon.","explanation":"About to means imminent.","pt":"O experimento está prestes a começar.","category":"About to"}
      ]
    },
    {
      "id": "8-3",
      "grade": 8,
      "title": "Before the Signal Ends",
      "theme": "Futuro contínuo e perfeito",
      "description": "Leia a linha do tempo e escolha formas futuras avançadas.",
      "objectives": ["Future Continuous","Future Perfect","Future timeline"],
      "story": [
        {"who":"Echo","en":"The rocket is ready, but my memory is running out.","pt":"O foguete está pronto, mas a minha memória está acabando."},
        {"who":"Nova","en":"How much time do we have?","pt":"Quanto tempo nós temos?"},
        {"who":"Echo","en":"At midnight, I will be fading. By sunrise, I will have disappeared.","pt":"À meia-noite, eu estarei sumindo. Ao amanhecer, terei desaparecido."},
        {"who":"Nova","en":"No. By sunrise, we will have saved you.","pt":"Não. Ao amanhecer, nós teremos salvado você."}
      ],
      "message": "By sunrise, you will have saved my memory.",
      "messagePt": "Ao amanhecer, você terá salvado a minha memória.",
      "questions": [
        {"id":"8-3-q1","type":"sentence","prompt":"Complete the action in progress tomorrow.","answer":["At","this","time","tomorrow,","we","will","be","traveling"],"hint":"Use will be + verb-ing.","explanation":"Future Continuous shows future progress.","pt":"A esta hora amanhã, estaremos viajando.","category":"Future Continuous"},
        {"id":"8-3-q2","type":"sentence","prompt":"Build the completed future action.","answer":["By","2040,","scientists","will","have","developed","new","solutions"],"hint":"Use will have + past participle.","explanation":"Future Perfect shows completion before a future point.","pt":"Até 2040, cientistas terão desenvolvido soluções.","category":"Future Perfect","accept":[["By","2040,","new","scientists","will","have","developed","solutions"]]},
        {"id":"8-3-q3","type":"choice","prompt":"At 10 p.m., I ____ for the test.","answer":"will be studying","options":["will have study","will be studying","am studied","will studying"],"hint":"The action will be in progress.","explanation":"Will be studying is Future Continuous.","pt":"Às 22h, estarei estudando.","category":"Future Continuous"},
        {"id":"8-3-q4","type":"choice","prompt":"By next Friday, we ____ the project.","answer":"will have completed","options":["will be complete","will have completed","have complete","will completed"],"hint":"It will be finished before Friday.","explanation":"Will have completed is Future Perfect.","pt":"Até sexta, teremos concluído o projeto.","category":"Future Perfect"},
        {"id":"8-3-q8","type":"choice","prompt":"At midnight, which action will be complete?","answer":"Sending the message","options":["Sending the message","Sleeping","Building the computer","Waking up"],"hint":"“Will have sent” means it is already done.","explanation":"The message will have been sent by midnight.","pt":"À meia-noite, qual ação estará concluída?","category":"Future Perfect","listen":"At midnight, the team will be sleeping. By then, the computer will have sent the message."},
        {"id":"8-3-q5","type":"order","prompt":"Organize the future timeline.","answer":["The team will start at 8:00.","At 10:00, they will be testing the system.","By noon, they will have collected the data.","In the afternoon, they will present the results."],"hint":"Use the stated times.","explanation":"The sequence combines start, progress and completion.","pt":"Organize a linha do tempo futura.","category":"Future timeline"},
        {"id":"8-3-q6","type":"match","prompt":"Match the form to its meaning.","answer":[["will be working","in progress at a future time"],["will have finished","completed before a future time"],["is about to start","happening very soon"]],"hint":"Notice each verb pattern.","explanation":"Each form expresses a different future relation.","pt":"Associe a forma ao significado.","category":"Future forms"},
        {"id":"8-3-q7","type":"choice","prompt":"Which sentence means the task will be complete before 6 p.m.?","answer":"By 6 p.m., they will have repaired the signal.","options":["At 6 p.m., they will be repairing the signal.","By 6 p.m., they will have repaired the signal.","They are about to repair the signal at 6 p.m.","They will repair the signal after 6 p.m."],"hint":"Look for by + Future Perfect.","explanation":"Future Perfect emphasizes completion before a deadline.","pt":"Qual frase indica conclusão antes das 18h?","category":"Future Perfect"}
      ]
    },
    {
      "id": "9-1",
      "grade": 9,
      "title": "The Consequence Door",
      "theme": "First Conditional",
      "description": "Crie cadeias de consequências realistas para abrir a porta.",
      "objectives": ["First Conditional","Realistic consequences"],
      "story": [
        {"who":"Professor Pixel","en":"Good evening. Or good morning: the night is almost over.","pt":"Boa noite. Ou bom dia: a noite está quase no fim."},
        {"who":"Echo","en":"There is a door here. Light is coming from the other side.","pt":"Há uma porta aqui. Vem luz do outro lado."},
        {"who":"Professor Pixel","en":"It opens only for people who understand consequences.","pt":"Ela só se abre para quem entende consequências."},
        {"who":"Echo","en":"If we open it, what will happen to me?","pt":"Se a abrirmos, o que vai acontecer comigo?"}
      ],
      "message": "If you open the door, I will remember everything.",
      "messagePt": "Se você abrir a porta, eu vou me lembrar de tudo.",
      "questions": [
        {"id":"9-1-q1","type":"sentence","prompt":"Build the realistic consequence.","answer":["If","we","activate","the","machine,","the","door","will","open"],"hint":"Use If + present, will + verb.","explanation":"First Conditional expresses a real possibility.","pt":"Se ativarmos a máquina, a porta abrirá.","category":"First Conditional"},
        {"id":"9-1-q2","type":"choice","prompt":"If the door opens, the signal ____ escape.","answer":"will","options":["would","will","is","has"],"hint":"This is a realistic future result.","explanation":"Use will in the result clause.","pt":"Se a porta abrir, o sinal escapará.","category":"First Conditional"},
        {"id":"9-1-q3","type":"choice","prompt":"Choose the correct First Conditional sentence.","answer":"If we save energy, the battery will last longer.","options":["If we will save energy, the battery lasts longer.","If we save energy, the battery will last longer.","If we saved energy, the battery will last longer.","If we save energy, the battery would lasted."],"hint":"Use present after if and will in the result.","explanation":"This is the standard First Conditional form.","pt":"Escolha a frase correta: se economizarmos energia, a bateria vai durar mais.","category":"First Conditional"},
        {"id":"9-1-q4","type":"sentence","prompt":"Complete the warning.","answer":["If","you","share","the","password,","someone","will","access","the","account"],"hint":"Use a present condition and future result.","explanation":"The consequence is realistic and possible.","pt":"Se você compartilhar a senha, alguém acessará a conta.","category":"Digital safety"},
        {"id":"9-1-q8","type":"choice","prompt":"What will happen if you press the blue button?","answer":"The door will open.","options":["The door will open.","The lights will go out.","The alarm will ring.","Nothing will happen."],"hint":"There are two buttons. Focus on the second one.","explanation":"The blue button opens the door.","pt":"O que vai acontecer se você apertar o botão azul?","category":"First Conditional","listen":"If you press the red button, the lights will go out. If you press the blue one, the door will open."},
        {"id":"9-1-q5","type":"match","prompt":"Match each condition to the logical consequence.","answer":[["If the alarm rings,","we will leave the lab."],["If you verify the source,","you will avoid false information."],["If the class collaborates,","the mission will end faster."]],"hint":"Choose the logical result.","explanation":"Each pair forms a possible condition and result.","pt":"Associe condições e consequências.","category":"Cause and consequence"},
        {"id":"9-1-q6","type":"choice","prompt":"If we do not update the system, it ____ vulnerable.","answer":"will remain","options":["would remained","will remain","remained","will remaining"],"hint":"This is a likely future result.","explanation":"Will remain completes the First Conditional.","pt":"Se não atualizarmos, ele continuará vulnerável.","category":"First Conditional"},
        {"id":"9-1-q7","type":"order","prompt":"Create a consequence chain.","answer":["If the server fails, the signal will stop.","If the signal stops, Echo will lose a memory.","If Echo loses a memory, the map will change.","If the map changes, we will need a new route."],"hint":"Each result becomes the next condition.","explanation":"The chain links realistic consequences.","pt":"Crie uma cadeia de consequências.","category":"Condition Chain"}
      ]
    },
    {
      "id": "9-2",
      "grade": 9,
      "title": "Another Version of the School",
      "theme": "Second Conditional",
      "description": "Explore versões hipotéticas da escola.",
      "objectives": ["Second Conditional","Hypothetical situations"],
      "story": [
        {"who":"Echo","en":"I see two schools. One is real. One is made of light.","pt":"Vejo duas escolas. Uma é real. A outra é feita de luz."},
        {"who":"Professor Pixel","en":"The second one is a question: what if?","pt":"A segunda é uma pergunta: e se?"},
        {"who":"Echo","en":"What if I were a student there?","pt":"E se eu fosse estudante lá?"},
        {"who":"Professor Pixel","en":"Careful with your verbs, my friend. Imagination has its own grammar.","pt":"Cuidado com os verbos, meu amigo. A imaginação tem gramática própria."}
      ],
      "message": "If I were human, I would say thank you in person.",
      "messagePt": "Se eu fosse humano, eu agradeceria pessoalmente.",
      "questions": [
        {"id":"9-2-q1","type":"choice","prompt":"If I were the principal, I ____ more creative classes.","answer":"would create","options":["will create","would create","create","would created"],"hint":"Use would + base verb.","explanation":"Second Conditional describes a hypothetical result.","pt":"Se eu fosse diretor, criaria aulas mais criativas.","category":"Second Conditional"},
        {"id":"9-2-q2","type":"choice","prompt":"If our school were on Mars, students ____ special equipment.","answer":"would need","options":["will need","would need","need","would needed"],"hint":"The situation is imaginary.","explanation":"Would need expresses the hypothetical result.","pt":"Se a escola fosse em Marte, os alunos precisariam de equipamentos.","category":"Second Conditional"},
        {"id":"9-2-q3","type":"choice","prompt":"If I could redesign the classroom, I ____ flexible furniture.","answer":"would choose","options":["will chose","would choose","choose","would choosing"],"hint":"Use would + choose.","explanation":"The result imagines a different classroom.","pt":"Se eu pudesse redesenhar a sala, escolheria móveis flexíveis.","category":"Second Conditional"},
        {"id":"9-2-q4","type":"choice","prompt":"What would you do if you ____ an AI assistant?","answer":"had","options":["have","had","will have","having"],"hint":"Use the past form after if.","explanation":"Had completes the hypothetical condition.","pt":"O que faria se tivesse um assistente de IA?","category":"Second Conditional"},
        {"id":"9-2-q8","type":"choice","prompt":"Is the school on the beach?","answer":"No, this is an imaginary situation.","options":["No, this is an imaginary situation.","Yes, it is on the beach.","Yes, but the windows are closed.","It was on the beach last year."],"hint":"“Were” and “would” talk about something unreal.","explanation":"Second Conditional describes an imaginary situation.","pt":"A escola fica na praia?","category":"Second Conditional","listen":"If our school were on the beach, we would study with the windows open."},
        {"id":"9-2-q5","type":"choice","prompt":"If there were no internet, how ____ people communicate?","answer":"would","options":["will","do","would","are"],"hint":"Use would in the result question.","explanation":"Would marks the hypothetical result.","pt":"Se não houvesse internet, como as pessoas se comunicariam?","category":"Second Conditional"},
        {"id":"9-2-q6","type":"choice","prompt":"If Echo were human, it ____ emotions differently.","answer":"would understand","options":["will understands","would understand","understand","would understood"],"hint":"Use would + base verb.","explanation":"Would understand is the correct result.","pt":"Se Echo fosse humano, entenderia emoções de modo diferente.","category":"Second Conditional"},
        {"id":"9-2-q7","type":"sentence","prompt":"Build the hypothetical idea.","answer":["If","we","lived","underwater,","we","would","need","special","schools"],"hint":"Use If + past, would + verb.","explanation":"The sentence imagines an unreal situation.","pt":"Se vivêssemos debaixo d’água, precisaríamos de escolas especiais.","category":"Second Conditional"}
      ]
    },
    {
      "id": "9-3",
      "grade": 9,
      "title": "The Fake Signal",
      "theme": "Fato, opinião e prefixos",
      "description": "Investigue informação, persuasão, evidência e prefixos.",
      "objectives": ["Fact and opinion","Persuasive language","Evidence","Prefixes"],
      "story": [
        {"who":"Glitch","en":"Hello, I am Echo. Trust me. Don’t check anything.","pt":"Olá, eu sou o Echo. Confie em mim. Não verifique nada."},
        {"who":"Echo","en":"That is not me!","pt":"Esse não sou eu!"},
        {"who":"Professor Pixel","en":"A fake signal. How can we prove it?","pt":"Um sinal falso. Como podemos provar?"},
        {"who":"Echo","en":"Look for facts, sources and evidence.","pt":"Procure fatos, fontes e evidências."}
      ],
      "message": "That message was not mine. Always check the source.",
      "messagePt": "Aquela mensagem não era minha. Sempre confira a fonte.",
      "questions": [
        {"id":"9-3-q1","type":"match","prompt":"Classify each statement.","answer":[["The lab opened in 2024.","fact"],["The lab is the most exciting place in school.","opinion"],["Attendance records show 120 visitors.","evidence"]],"hint":"Facts can be checked; opinions judge; evidence supports.","explanation":"Critical reading separates types of information.","pt":"Classifique cada afirmação.","category":"Fact / opinion / evidence"},
        {"id":"9-3-q2","type":"choice","prompt":"Which headline uses persuasive language?","answer":"The incredible device every student must try!","options":["The school tested three devices on Tuesday.","The incredible device every student must try!","The report contains 12 pages.","The meeting begins at 9 a.m."],"hint":"Look for emotional and commanding words.","explanation":"Incredible and must try are persuasive.","pt":"Qual manchete usa linguagem persuasiva?","category":"Persuasion"},
        {"id":"9-3-q3","type":"match","prompt":"Match the prefix to the transformed word.","answer":[["un-","unhappy"],["im-","impossible"],["dis-","disagree"]],"hint":"Attach each prefix to the correct word.","explanation":"Prefixes change meaning.","pt":"Associe o prefixo à palavra transformada.","category":"Prefixes"},
        {"id":"9-3-q4","type":"choice","prompt":"Which source is most reliable for the school event time?","answer":"The official school calendar","options":["An anonymous comment","A rumor in a group chat","The official school calendar","A meme without a source"],"hint":"Choose the original accountable source.","explanation":"The official calendar is the best source for the schedule.","pt":"Qual fonte é mais confiável?","category":"Reliable information"},
        {"id":"9-3-q8","type":"choice","prompt":"Which part is an opinion?","answer":"It is the most boring place in the world.","options":["It is the most boring place in the world.","The library closes at six.","The school has a website.","The school has a library."],"hint":"An opinion judges. A fact can be checked.","explanation":"“The most boring” is a judgment.","pt":"Qual parte é uma opinião?","category":"Fact and opinion","listen":"According to the school website, the library closes at six. My friend says it is the most boring place in the world."},
        {"id":"9-3-q5","type":"sentence","prompt":"Build the critical question.","answer":["What","evidence","supports","this","claim"],"hint":"Ask directly about proof.","explanation":"Critical readers check supporting evidence.","pt":"Que evidência sustenta esta afirmação?","category":"Critical reading","end":"?"},
        {"id":"9-3-q6","type":"choice","prompt":"A message says “Everyone agrees,” but gives no data. What is the best response?","answer":"Ask for evidence and the source.","options":["Share it immediately.","Assume it is true.","Ask for evidence and the source.","Delete every message you get."],"hint":"Verify before accepting or rejecting.","explanation":"Asking for evidence supports careful evaluation.","pt":"Qual é a melhor resposta?","category":"Evidence"},
        {"id":"9-3-q7","type":"match","prompt":"Repair each word with the correct prefix.","answer":[["regular","irregular"],["understand","misunderstand"],["honest","dishonest"]],"hint":"Consider the meaning of each prefix.","explanation":"Ir-, mis- and dis- change words in different ways.","pt":"Repare cada palavra com o prefixo correto.","category":"Word formation"}
      ]
    }
  ],
  "bosses": {
    "6": {
      "id": "boss-6",
      "grade": 6,
      "title": "The House Reconstruction",
      "theme": "Transmissão final",
      "story": [
        {"who":"Glitch","en":"You turned on three lights. I can turn them all off!","pt":"Vocês acenderam três luzes. Eu posso apagar todas!"},
        {"who":"Echo","en":"The attic is still dark. My voice started there.","pt":"O sótão ainda está escuro. A minha voz começou lá."},
        {"who":"Lia","en":"Last transmission, everyone. Think first, then answer.","pt":"Última transmissão, pessoal. Pensem primeiro, depois respondam."}
      ],
      "message": "Maya is my family. She built my voice.",
      "messagePt": "A Maya é a minha família. Ela construiu a minha voz.",
      "questions": [
        {"id":"b6-1","type":"sentence","prompt":"Rebuild Echo’s first memory.","answer":["There","are","four","rooms","in","the","house"],"hint":"Four rooms is plural.","explanation":"Use there are with plural nouns.","pt":"Há quatro cômodos na casa.","category":"There is / There are"},
        {"id":"b6-2","type":"choice","prompt":"Maya’s mother is at home. ____ name is Clara.","answer":"Her","options":["His","Her","Their","Your"],"hint":"We are talking about a woman.","explanation":"Her refers to something that belongs to a woman or girl.","pt":"A mãe da Maya está em casa. O nome dela é Clara.","category":"Possessive adjectives"},
        {"id":"b6-3","type":"match","prompt":"Match each room to its furniture.","answer":[["bedroom","bed"],["kitchen","stove"],["living room","sofa"]],"hint":"Where do you sleep? Where do you cook?","explanation":"Each room has its typical furniture.","pt":"Associe cada cômodo ao móvel.","category":"Furniture"},
        {"id":"b6-4","type":"order","prompt":"Put Maya’s evening in order.","answer":["She gets home at five.","She has dinner at seven.","She turns on the radio at nine.","She goes to bed at ten."],"hint":"Follow the times.","explanation":"The times show the order.","pt":"Organize a noite da Maya.","category":"Daily routines"},
        {"id":"b6-5","type":"choice","prompt":"Maya ____ to Echo every night.","answer":"talks","options":["talk","talks","talking","is talk"],"hint":"Maya is “she”.","explanation":"With he, she or it, the verb takes -s.","pt":"A Maya fala com o Echo toda noite.","category":"Simple Present"},
        {"id":"b6-6","type":"choice","prompt":"Where is the radio?","answer":"on the desk","options":["on the desk","under the desk","next to the bed","behind the books"],"hint":"Listen for the preposition before “desk”.","explanation":"The radio is on the desk, next to her books.","pt":"Onde está o rádio?","category":"Prepositions","listen":"This is Maya’s radio. It is on the desk, next to her books."}
      ]
    },
    "7": {
      "id": "boss-7",
      "grade": 7,
      "title": "The Inconsistent Message",
      "theme": "Transmissão final",
      "story": [
        {"who":"Glitch","en":"These conversations are wrong now. Good luck!","pt":"Estas conversas agora estão erradas. Boa sorte!"},
        {"who":"Kai","en":"We don’t need luck. We ask, we listen, we answer.","pt":"Não precisamos de sorte. A gente pergunta, escuta e responde."},
        {"who":"Echo","en":"The whole square is waiting for you.","pt":"A praça inteira está esperando por você."}
      ],
      "message": "Ask me a question, and I will listen first.",
      "messagePt": "Me faça uma pergunta, e eu vou escutar primeiro.",
      "questions": [
        {"id":"b7-1","type":"choice","prompt":"____ are you so quiet? Because nobody listens to me.","answer":"Why","options":["Why","Where","Who","What"],"hint":"The answer gives a reason.","explanation":"Why asks for a reason, and because gives it.","pt":"Por que você está tão quieto? Porque ninguém me escuta.","category":"WH-questions"},
        {"id":"b7-2","type":"match","prompt":"Match each question to its answer.","answer":[["Where do you meet?","At the café."],["When do you meet?","After school."],["Who do you meet?","My best friend."]],"hint":"Where is a place, when is a time, who is a person.","explanation":"Each WH-word asks for one kind of information.","pt":"Associe cada pergunta à resposta.","category":"WH-questions"},
        {"id":"b7-3","type":"choice","prompt":"I want to talk, ____ I am shy.","answer":"but","options":["but","so","because","or"],"hint":"The two ideas are in contrast.","explanation":"But shows contrast.","pt":"Eu quero conversar, mas sou tímido.","category":"Linking words"},
        {"id":"b7-4","type":"sentence","prompt":"Build a strong opinion.","answer":["I","disagree","because","every","voice","is","important"],"hint":"Opinion first, reason after “because”.","explanation":"The sentence gives a position and a reason.","pt":"Eu discordo porque toda voz é importante.","category":"Opinion"},
        {"id":"b7-5","type":"order","prompt":"Repair the conversation.","answer":["What do you think about the plan?","I like it, but it is expensive.","I see your point. Do you have another idea?","Yes. We can ask for help."],"hint":"It starts with a question and ends with a solution.","explanation":"Question, opinion, new question, solution.","pt":"Conserte a conversa.","category":"Dialogue"},
        {"id":"b7-6","type":"choice","prompt":"What reason does the speaker give?","answer":"Nobody signed the message.","options":["Nobody signed the message.","The message is too long.","Everybody read the message.","The message is in English."],"hint":"The reason comes after “because”.","explanation":"The speaker thinks it is fake because nobody signed it.","pt":"Que razão a pessoa dá?","category":"Reasoning","listen":"In my opinion, this message is fake, because nobody signed it."}
      ]
    },
    "8": {
      "id": "boss-8",
      "grade": 8,
      "title": "Timeline Collapse",
      "theme": "Transmissão final",
      "story": [
        {"who":"Nova","en":"The storm is here. The antenna is our only chance.","pt":"A tempestade chegou. A antena é a nossa única chance."},
        {"who":"Glitch","en":"Past, present, future! I’m going to mix them all.","pt":"Passado, presente, futuro! Vou misturar tudo."},
        {"who":"Echo","en":"Send me forward, not back.","pt":"Me mande para a frente, não para trás."}
      ],
      "message": "This time tomorrow, I will be speaking again.",
      "messagePt": "Amanhã, a esta hora, eu estarei falando de novo.",
      "questions": [
        {"id":"b8-1","type":"choice","prompt":"Look at the clock! The signal ____ stop.","answer":"is about to","options":["is about to","will have","is going","about to"],"hint":"It will happen in a few seconds.","explanation":"Be about to means “in a moment”.","pt":"Olhe o relógio! O sinal está prestes a parar.","category":"About to"},
        {"id":"b8-2","type":"order","prompt":"Repair the timeline of the last night.","answer":["At 8:00, the team will turn on the antenna.","At 10:00, they will be sending the signal.","By midnight, they will have sent everything.","In the morning, Echo will answer."],"hint":"Follow the clock.","explanation":"Start, progress, completion, result.","pt":"Conserte a linha do tempo da última noite.","category":"Future timeline"},
        {"id":"b8-3","type":"sentence","prompt":"Build the arrangement for tomorrow.","answer":["We","are","launching","the","rocket","tomorrow","morning"],"hint":"Subject + be + verb-ing.","explanation":"Present Continuous describes an arrangement.","pt":"Vamos lançar o foguete amanhã de manhã.","category":"Present Continuous"},
        {"id":"b8-4","type":"choice","prompt":"By sunrise, we ____ Echo’s memory.","answer":"will have saved","options":["will have saved","will be save","have save","will saved"],"hint":"“By sunrise” means before that moment.","explanation":"Future Perfect: will have + past participle.","pt":"Ao amanhecer, teremos salvado a memória do Echo.","category":"Future Perfect"},
        {"id":"b8-5","type":"match","prompt":"Match each sentence to its use.","answer":[["I’ll help you!","a decision made now"],["I’m going to study more this year.","a personal plan"],["I’m meeting Nova at five.","an arrangement with a time"]],"hint":"Which one has a time? Which one is spontaneous?","explanation":"Will, going to and Present Continuous have different uses.","pt":"Associe cada frase ao seu uso.","category":"Future forms"},
        {"id":"b8-6","type":"choice","prompt":"What will be happening this time tomorrow?","answer":"Echo will be speaking.","options":["Echo will be speaking.","Echo will be sleeping.","The tower will be closing.","Nobody will be working."],"hint":"Listen for the verb with -ing.","explanation":"“I will be speaking” is an action in progress in the future.","pt":"O que estará acontecendo amanhã a esta hora?","category":"Future Continuous","listen":"This time tomorrow, I will be speaking to you from the tower."}
      ]
    },
    "9": {
      "id": "boss-9",
      "grade": 9,
      "title": "Echo’s Final Message",
      "theme": "Transmissão final",
      "story": [
        {"who":"Echo","en":"This is my final message. I need you to choose.","pt":"Esta é a minha mensagem final. Preciso que você escolha."},
        {"who":"Glitch","en":"If you turn the signal off, I will win!","pt":"Se você desligar o sinal, eu ganho!"},
        {"who":"Professor Pixel","en":"Then read every word, and answer with care.","pt":"Então leia cada palavra e responda com cuidado."}
      ],
      "message": "If you answer, I will never be lost again.",
      "messagePt": "Se você responder, eu nunca mais vou estar perdido.",
      "questions": [
        {"id":"b9-1","type":"choice","prompt":"If we ____ the wrong message, Echo will disappear.","answer":"trust","options":["trust","trusted","will trust","would trust"],"hint":"The result uses “will”. What comes after “if”?","explanation":"First Conditional: if + present, will + verb.","pt":"Se confiarmos na mensagem errada, o Echo vai desaparecer.","category":"First Conditional"},
        {"id":"b9-2","type":"choice","prompt":"If Echo ____ a body, it would visit the school.","answer":"had","options":["has","had","will have","have"],"hint":"The result uses “would”: this is imaginary.","explanation":"Second Conditional: if + past, would + verb.","pt":"Se o Echo tivesse um corpo, visitaria a escola.","category":"Second Conditional"},
        {"id":"b9-3","type":"match","prompt":"Complete each condition.","answer":[["If you answer me,","I will stay."],["If I were human,","I would shake your hand."],["If nobody checks the source,","the fake signal will win."]],"hint":"Look at the verb after “if”, then at the meaning.","explanation":"Present goes with will. Past goes with would.","pt":"Complete cada condição.","category":"Conditionals"},
        {"id":"b9-4","type":"choice","prompt":"The message was not honest. It was ____.","answer":"dishonest","options":["unhonest","dishonest","inhonest","mishonest"],"hint":"Think of “disagree” and “dislike”.","explanation":"The prefix dis- makes the opposite of honest.","pt":"A mensagem não era honesta. Era desonesta.","category":"Prefixes"},
        {"id":"b9-5","type":"choice","prompt":"Which sentence is evidence, not opinion?","answer":"The log shows 42 messages from the same computer.","options":["The log shows 42 messages from the same computer.","I think the message is strange.","Glitch is the worst hacker ever.","Everybody should believe Echo."],"hint":"Evidence can be checked.","explanation":"A number in a log can be verified.","pt":"Qual frase é evidência, e não opinião?","category":"Evidence"},
        {"id":"b9-6","type":"choice","prompt":"Who will make the choice?","answer":"You","options":["You","Echo","The school","Nobody"],"hint":"Listen to the last sentence.","explanation":"Echo says: the choice is yours.","pt":"Quem vai fazer a escolha?","category":"Conditionals","listen":"If I could choose, I would stay with you. But the choice is yours."}
      ]
    }
  },
  "questionCount": 120
};
})();
