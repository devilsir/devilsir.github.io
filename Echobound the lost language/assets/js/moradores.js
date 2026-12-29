// Conversas dos moradores: uma por ano escolar, todas na voz da mesma pessoa.
//
//   ano: [fala, frase em inglês, pergunta, [certa, errada, errada], quando acerta, dica]
//
// - A PRIMEIRA opção é sempre a certa. O jogo sorteia a ordem na tela.
// - A fala não deve entregar a resposta. A dica aparece quando o aluno erra.
// - No modo "Do 6º ao 9º ano", cada região usa o seu: porto 6º, floresta 7º, cidade 8º e a última torre 9º.
(() => {
  EB.dados.conversas = {
    // Captain Suri, guardiã do cais
    'neon-suri': {
      6: ['Os drones contam tudo em inglês. Ajude-me a confirmar quantas luzes ainda funcionam na ponte.', 'There are three lights on the bridge.', 'Qual tradução preserva a ideia de plural da frase?', ['Há três luzes na ponte.', 'Há uma luz sob a ponte.', 'Três pontes têm luz.'], 'Perfeito! “There are” indica que há mais de uma coisa. O cais registrou sua resposta.', 'Observe o número three: ele pede a forma plural “There are”.'],
      7: ['Minha tripulação tem dias fixos de trabalho. Leia o aviso do barco de carga.', "The cargo boat doesn't leave on Mondays.", 'O que o aviso diz sobre a segunda-feira?', ['O barco não sai.', 'O barco sai cedo.', 'O barco chega.'], 'Registrado! “Doesn’t leave” é a negativa com he, she ou it: não sai.', 'Procure a palavra que deixa a frase negativa: “doesn’t”.'],
      8: ['Um contêiner sumiu do cais. O guarda deixou este relatório.', 'Someone took the blue container last night.', '“Took” é o passado de qual verbo?', ['take', 'talk', 'teach'], 'Isso! “Take” vira “took” no passado: alguém levou o contêiner.', 'Pense no verbo que significa pegar ou levar.'],
      9: ['O cais tem uma regra nova, e a placa não deixa dúvida.', 'Helmets must be worn on this dock.', 'O que a placa diz sobre os capacetes?', ['O uso é obrigatório.', 'O uso é opcional.', 'O uso é proibido.'], 'Exato! “Must be worn” junta obrigação e voz passiva: devem ser usados.', '“Must” indica uma obrigação forte.'],
    },
    // Lumi, rastreadora da floresta
    'whisper-lumi': {
      6: ['Ouvi um barulho dentro da árvore oca e escrevi uma pergunta para a floresta.', 'Is the fox in the tree?', 'O que faz dessa frase uma pergunta?', ['O verbo “is” vem no começo.', 'A palavra “fox” vem no começo.', 'A frase tem a palavra “tree”.'], 'Isso! Com o verb to be, a pergunta troca a ordem: “The fox is...” vira “Is the fox...?”', 'Compare com a afirmação: The fox is in the tree.'],
      7: ['Uma raposa deixou pegadas perto da árvore oca. A pergunta certa pode revelar onde ela dorme.', 'Where does the fox sleep?', 'Qual palavra da frase pergunta sobre um lugar?', ['Where', 'Does', 'Sleep'], 'Isso! “Where” significa “onde”. As pegadas luminosas formaram uma nova rota.', 'A resposta é uma WH-word que significa “onde”.'],
      8: ['A raposa não voltou para a toca. A pergunta certa pode ajudar a encontrá-la.', 'Where did the fox sleep last night?', 'Qual palavra leva o verbo da pergunta para o passado?', ['did', 'where', 'sleep'], 'Boa! “Did” marca o passado, e por isso “sleep” fica na forma base.', 'Ela vem logo depois de “where”.'],
      9: ['Poucos viajantes cruzaram com a raposa branca. Pergunto isto a todos que chegam.', 'Have you ever seen the white fox?', 'O que “ever” acrescenta à pergunta?', ['a ideia de alguma vez', 'a ideia de ontem', 'a ideia de todo dia'], 'Rastro claro! “Have you ever...?” pergunta se algo já aconteceu alguma vez na vida.', 'A pergunta não fala de um dia específico.'],
    },
    // Archivist Vela, cronista de campo
    'clock-vela': {
      6: ['Preciso arquivar este crachá antigo, mas a etiqueta me confunde.', "This is Ivo's badge.", "O que o 's mostra nessa frase?", ['que o crachá é de Ivo', 'que Ivo fez o crachá', 'que há mais de um Ivo'], 'Arquivado! O ’s depois do nome mostra o dono: o crachá de Ivo.', 'O ’s vem logo depois do nome do dono.'],
      7: ['Registro a rotina de cada máquina da cidade. Esta me fez rir.', 'The old machine never works on Sundays.', 'O que a máquina faz aos domingos?', ['Ela não funciona.', 'Ela funciona o dia todo.', 'Ela funciona às vezes.'], 'Memória estabilizada! “Never” significa nunca e já deixa a frase negativa.', '“Never” significa nunca.'],
      8: ['Esta memória mostra uma ação em andamento interrompida por outra. Precisamos nomear o padrão antes que ele suma.', 'The train was moving when the lights went out.', 'O que “was moving” comunica nessa memória?', ['Uma ação que estava acontecendo.', 'Um plano para o futuro.', 'Uma obrigação imediata.'], 'Memória estabilizada! “Was + verbo-ing” forma o Past Continuous nesse contexto.', 'Procure a ação longa que já estava em progresso quando as luzes apagaram.'],
      9: ['Prometi entregar este arquivo e escrevi a promessa na capa.', 'By tomorrow, I will have finished the archive.', 'Quando o arquivo vai estar pronto?', ['até amanhã', 'só depois de amanhã', 'já ficou pronto ontem'], 'Promessa registrada! O Future Perfect, com will have + particípio, mostra algo concluído antes de um ponto futuro.', '“By tomorrow” marca o prazo.'],
    },
    // Nia, guardiã das lanternas
    'festival-nia': {
      6: ['Uma lanterna azul está marcando a passagem correta. Leia a posição antes que a chuva apague o sinal.', 'The blue lantern is above the gate.', 'O que “above” indica nessa frase?', ['acima de', 'embaixo de', 'entre'], 'Boa! “Above” significa acima de. A lanterna correta voltou a brilhar.', 'Imagine a lanterna em uma posição mais alta que o portão.'],
      7: ['Cada lanterna do píer tem o seu costume. Leia o desta aqui.', 'This lantern usually shines at night.', 'Com que frequência a lanterna brilha à noite?', ['geralmente', 'nunca', 'uma vez por ano'], 'Boa! “Usually” significa geralmente e vem antes do verbo.', 'A resposta está na palavra que vem antes de “shines”.'],
      8: ['Comparei as duas maiores lanternas do píer. Anote o resultado.', 'The red lantern is brighter than the green one.', 'Qual lanterna brilha mais?', ['a vermelha', 'a verde', 'as duas brilham igual'], 'Isso! “Brighter than” compara: a vermelha é mais brilhante que a verde.', 'A lanterna que aparece antes de “is brighter” é a que ganha.'],
      9: ['Esta lanterna é teimosa e só acende do jeito dela. Leia com calma.', 'The lantern will not shine unless you sing.', 'Quando a lanterna vai brilhar?', ['Só se você cantar.', 'Só se você ficar em silêncio.', 'De qualquer jeito.'], 'Perfeito! “Unless” significa a menos que: sem canto, sem luz.', '“Unless” quer dizer a menos que.'],
    },
    // Bo, robô de bilheteria
    'festival-bo': {
      6: ['Meu leitor encontrou apenas um ingresso sobre a mesa. Preciso registrar a frase no singular.', 'There is one ticket on the table.', 'Por que a frase usa “There is”?', ['Porque há apenas um ingresso.', 'Porque há vários ingressos.', 'Porque a frase está no passado.'], 'Registro aceito! “There is” é usado quando há uma coisa no singular.', 'Observe a expressão “one ticket”.'],
      7: ['Um visitante perguntou o horário da roda-gigante. Só não sei explicar o final do verbo.', 'The Ferris wheel opens at six.', 'Por que o verbo é “opens”, com s?', ['Porque o sujeito equivale a it.', 'Porque a frase está no plural.', 'Porque a frase está no passado.'], 'Registro aceito! No Simple Present, he, she e it pedem -s: the wheel opens.', '“The Ferris wheel” pode ser trocada por “it”.'],
      8: ['Meu contador de visitantes travou. Leia o último registro da bilheteria.', 'We sold two hundred tickets last Saturday.', 'O que aconteceu no sábado passado?', ['Duzentos ingressos foram vendidos.', 'Doze ingressos foram vendidos.', 'Duzentos ingressos sumiram.'], 'Contagem restaurada! “Sold” é o passado de “sell”, e two hundred é duzentos.', '“Sold” é o passado de “sell”, vender.'],
      9: ['Minha memória guarda uma data importante. Leia o que ficou gravado.', 'I have worked here since the first festival.', 'O que “since” indica nessa frase?', ['o momento em que começou', 'o tempo total de trabalho', 'o momento em que terminou'], 'Memória confirmada! “Since” marca o ponto de início: desde o primeiro festival.', '“Since” costuma ser traduzido como desde.'],
    },
    // R-4, fiscal de rotas
    'prism-r4': {
      6: ['Os robôs de carga pararam no ponto errado. A placa informa exatamente onde eles estão.', 'The robots are behind the blue crate.', 'Qual é o significado de “behind”?', ['atrás de', 'na frente de', 'dentro de'], 'Rota recalculada! “Behind” significa atrás de.', 'A caixa azul está na frente dos robôs.'],
      7: ['Um motorista novo quer saber como eu trabalho. Ele me fez esta pergunta.', 'Do you check the trucks every day?', 'Qual resposta curta combina com a pergunta?', ['Yes, I do.', 'Yes, I am.', 'Yes, I does.'], 'Resposta validada! Pergunta com “Do you...?” pede resposta com “do”.', 'A resposta repete a primeira palavra da pergunta.'],
      8: ['O painel mostra a agenda dos robôs de carga. Leia a linha de amanhã.', 'Tomorrow at eight, the robots will be loading the ship.', 'O que os robôs vão estar fazendo às oito?', ['carregando o navio', 'consertando o navio', 'pintando o navio'], 'Agenda confirmada! “Will be loading” mostra uma ação em andamento no futuro.', '“Load” é carregar.'],
      9: ['Um entregador perguntou qual caminho seguir. Esta foi a minha resposta.', 'If I were you, I would take the north route.', 'O que R-4 fez com essa frase?', ['deu um conselho', 'contou o que já aconteceu', 'deu uma ordem'], 'Rota calculada! “If I were you, I would...” é um jeito educado de aconselhar.', 'Traduza o começo: se eu fosse você...'],
    },
    // Mina, codificadora de cores
    'prism-mina': {
      6: ['As placas mudaram de cor durante a tempestade. Confirme a cor antes de enviarmos os drones.', 'These signs are purple.', 'Qual cor aparece na frase?', ['roxo', 'laranja', 'verde'], 'Código cromático confirmado! “Purple” significa roxo.', 'Purple é a mistura visual associada a azul e vermelho.'],
      7: ['Minha ajudante tem um gosto bem definido. Separe as tintas certas para ela.', 'She likes blue, but she hates orange.', 'Qual cor ela detesta?', ['laranja', 'azul', 'as duas'], 'Tintas separadas! “Like” é gostar, “hate” é detestar, e “but” marca o contraste.', 'Procure a cor que vem depois de “hates”.'],
      8: ['Pintei as placas de novo. Veja o que a Capitã escreveu sobre elas.', 'These colors are better than the old ones.', '“Better” é a forma comparativa de qual palavra?', ['good', 'big', 'bad'], 'Isso! “Good” é irregular: good, better, the best.', '“Better” significa melhor.'],
      9: ['A etiqueta desta lata conta um segredo da tinta.', 'This paint is made from flowers.', 'O que a etiqueta informa?', ['A tinta é feita de flores.', 'A tinta serve para pintar flores.', 'A tinta estraga as flores.'], 'Código revelado! “Is made from” é voz passiva: é feita de.', '“Made” é o particípio de “make”, fazer.'],
    },
    // Sol, técnica do farol
    'lighthouse-sol': {
      6: ['O transmissor precisa separar país e nacionalidade para reconhecer cada visitante.', 'I am from Brazil. I am Brazilian.', 'Qual palavra representa a nacionalidade?', ['Brazilian', 'Brazil', 'From'], 'Identidade validada! Brazil é o país; Brazilian é a nacionalidade.', 'A nacionalidade costuma aparecer depois de “I am”.'],
      7: ['Meu colega vigia o mar comigo. Leia o que ele consegue fazer lá de cima.', "He can see the ships, but he can't hear them.", 'O que o colega de Sol não consegue fazer?', ['ouvir os navios', 'ver os navios', 'contar os navios'], 'Certo! “Can’t” indica o que ele não consegue: ouvir os navios.', '“Hear” é ouvir e “see” é ver.'],
      8: ['A luz falhou ontem, e eu anotei tudo no diário do farol.', 'I was cleaning the lens when the light went off.', 'O que Sol estava fazendo quando a luz apagou?', ['limpando a lente', 'trocando a lâmpada', 'subindo a escada'], 'Diário completo! “Was cleaning” é a ação longa; “went off” é o que a interrompeu.', '“Clean” é limpar.'],
      9: ['Este farol é mais velho que a cidade. A placa conta a história dele.', 'The lighthouse was built by fishermen in 1902.', 'Quem construiu o farol?', ['pescadores', 'marinheiros', 'não dá para saber'], 'História recuperada! Na voz passiva, “by” apresenta quem fez a ação.', '“Fish” é peixe. Quem trabalha com peixe?'],
    },
    // Dex, engenheiro do portão
    'lighthouse-dex': {
      6: ['Dois crachás perderam os nomes. Use o possessive adjective correto para restaurar o segundo.', 'My name is Dex. His name is Kiro.', 'A palavra “His” indica que o nome pertence a quem?', ['a um menino ou homem', 'a uma menina ou mulher', 'a várias pessoas'], 'Crachá restaurado! “His” significa dele e acompanha o substantivo.', 'Kiro é apresentado como uma pessoa do gênero masculino.'],
      7: ['Registro tudo o que o portão faz. Ajude-me a traduzir esta linha.', 'The gate closes every evening.', 'Qual frase em português diz a mesma coisa?', ['O portão fecha todo fim de tarde.', 'O portão fechou ontem à tarde.', 'O portão vai fechar esta tarde.'], 'Linha traduzida! “Every evening” mostra rotina, e por isso o verbo está no Simple Present.', '“Every” significa todo ou toda.'],
      8: ['Preciso explicar este cartaz aos visitantes que vão passar por aqui.', 'We are going to repair the gate tomorrow.', 'O que “we are going to repair” mostra?', ['um plano', 'um hábito', 'algo que já terminou'], 'Cartaz aprovado! “Be going to” apresenta um plano: vamos consertar.', 'A palavra “tomorrow” ajuda: ainda não aconteceu.'],
      9: ['Deixei este recado para quem for mexer na máquina do portão.', 'You should turn off the power first.', 'Que tipo de recado é esse?', ['um conselho', 'uma proibição', 'um pedido de permissão'], 'Recado entendido! “Should” dá um conselho: você deveria desligar a energia primeiro.', '“Should” costuma ser traduzido como deveria.'],
    },
    // Fern, batedora das raízes
    'moonroot-fern': {
      6: ['Encontrei dois grupos de pegadas. Veja como anotei cada um.', 'These footprints are small. Those footprints are big.', 'Quais pegadas estão perto de Fern?', ['as pequenas', 'as grandes', 'nenhuma delas'], 'Trilha marcada! “These” aponta para o que está perto; “those”, para o que está longe.', '“These” é usado para coisas que estão perto de quem fala.'],
      7: ['As pegadas aparecem todos os dias no mesmo horário. A frequência está escondida na frase.', 'She always walks to the river.', 'Qual palavra mostra que a ação acontece sempre?', ['always', 'walks', 'river'], 'Padrão encontrado! “Always” é um advérbio de frequência e significa sempre.', 'Procure a palavra que responde “com que frequência?”.'],
      8: ['As pegadas de ontem contam uma história. Leia a minha anotação.', 'She walked to the river and drank some water.', '“Drank” é o passado de qual verbo?', ['drink', 'drive', 'draw'], 'Padrão encontrado! “Drink” vira “drank” no passado: bebeu.', 'O que se faz com “some water”?'],
      9: ['Esta raiz só se mostra para quem tem paciência. A regra antiga explica.', 'If you wait in silence, the root will glow.', 'O que vai acontecer se você esperar em silêncio?', ['A raiz vai brilhar.', 'A raiz vai sumir.', 'A raiz vai crescer.'], 'Olhe só! If + presente e will + verbo mostram uma condição e o seu resultado.', '“Glow” é brilhar.'],
    },
    // Moss, jardineiro lunar
    'moonroot-moss': {
      6: ['Plantei uma semente rara e anotei o lugar para não esquecer.', 'The blue seed is between the two stones.', 'Onde está a semente azul?', ['entre as duas pedras', 'embaixo das duas pedras', 'em cima das duas pedras'], 'Achou! “Between” significa entre duas coisas.', 'Imagine uma pedra de cada lado da semente.'],
      7: ['A raiz registra a rotina de um único guardião. Complete mentalmente o verbo com he.', 'He goes to the grove every morning.', 'Por que o verbo aparece como “goes”?', ['Porque o sujeito é he no Simple Present.', 'Porque a frase está no passado.', 'Porque há mais de uma pessoa.'], 'Raiz estabilizada! Com he, she ou it, “go” recebe -es: goes.', 'Observe o sujeito “He”.'],
      8: ['Este jardim mudou muito desde que eu era menino.', 'There used to be a lake here.', 'O que a frase conta sobre o lago?', ['Existia, mas não existe mais.', 'Existe até hoje.', 'Vai existir no futuro.'], 'Raiz do passado! “Used to” fala de algo que era verdade antes e mudou.', '“Used to” aponta para um passado que acabou.'],
      9: ['Cuido desta floresta há muito tempo. Tenho orgulho desta conta.', 'I have planted over a hundred trees.', 'O que “have planted” mostra?', ['algo feito até hoje', 'um plano para amanhã', 'algo acontecendo agora'], 'Floresta agradecida! O Present Perfect, com have + particípio, fala do que já foi feito até agora.', 'Traduza assim: eu já plantei.'],
    },
    // Reed, barqueiro dos ecos
    'echo-reed': {
      6: ['Meu barco é pequeno. Confira a lista de passageiros comigo.', 'There are five children in the boat.', 'Quem está no barco?', ['cinco crianças', 'quinze crianças', 'cinco galinhas'], 'Todos a bordo! “Five” é cinco, e “children” é o plural de “child”.', '“Children” é o plural de “child”.'],
      7: ['O rio só responde quando fazemos a pergunta certa sobre o motivo do canto da coruja.', 'Why does the owl sing at night?', 'Qual palavra pergunta o motivo de algo?', ['Why', 'Where', 'When'], 'O eco respondeu! “Why” significa por quê e pergunta a razão.', 'A resposta esperada começaria com “because”.'],
      8: ['O rio muda de humor. Leia o aviso antes de subir no barco.', 'The river is more dangerous today than yesterday.', 'Em que dia o rio está mais perigoso?', ['hoje', 'ontem', 'é igual nos dois'], 'Remo firme! Adjetivos longos usam “more... than” na comparação.', '“Today” e “yesterday” são os dois dias comparados. Qual deles vem primeiro?'],
      9: ['Um viajante sem moedas quis atravessar. Veja o que combinei com ele.', "You don't have to pay, but you must help me row.", 'O que o viajante precisa fazer?', ['ajudar a remar', 'pagar a passagem', 'pagar e remar'], 'Trato feito! “Don’t have to” é não precisar; “must” é obrigação.', '“Don’t have to pay” quer dizer que ele não precisa pagar.'],
    },
    // Aya, ouvinte das margens
    'echo-aya': {
      6: ['Há um bicho cantando na margem. Leia o que anotei sobre ele.', 'It is a green frog.', 'O que está cantando?', ['um sapo verde', 'um pássaro verde', 'um sapo marrom'], 'Isso! Em inglês a cor vem antes do nome: a green frog.', '“Frog” é sapo.'],
      7: ['Os vaga-lumes sumiram. Precisamos perguntar pelo lugar onde eles descansam.', 'Where do the fireflies sleep?', 'Qual WH-word pergunta sobre lugar?', ['Where', 'Who', 'How'], 'Margem localizada! “Where” significa onde.', 'A resposta seria um lugar, como “inside the tree”.'],
      8: ['Anotei tudo o que percebi ontem na margem do rio.', 'While I was listening, the birds were flying away.', 'O que “while” mostra nessa frase?', ['duas ações ao mesmo tempo', 'uma ação depois da outra', 'a causa de uma ação'], 'Ouvido atento! “While” liga duas ações que aconteciam juntas.', '“While” significa enquanto.'],
      9: ['O rio falou comigo, e eu contei para todo mundo.', 'The river said it was tired.', 'Quais foram as palavras exatas do rio?', ['“I am tired.”', '“I was happy.”', '“Are you tired?”'], 'O eco devolveu! Ao contar a fala de alguém, “I am” vira “it was”.', 'Volte a frase para o presente, como se o próprio rio falasse.'],
    },
    // Bramble, guardião da trilha
    'stag-bramble': {
      6: ['A trilha tem uma placa para quem entra. Leia antes de seguir.', 'Close the gate, please.', 'O que a placa pede?', ['Feche o portão.', 'Abra o portão.', 'Pule o portão.'], 'Trilha protegida! “Close” é fechar; no imperativo, o verbo vem primeiro.', '“Open” é abrir. “Close” é o contrário.'],
      7: ['A trilha obedece a uma sequência. Identifique a palavra que conecta o segundo passo.', 'First, follow the lights. Then, cross the bridge.', 'Qual palavra introduz a próxima ação?', ['Then', 'First', 'Bridge'], 'Sequência alinhada! “Then” conecta a ação seguinte.', 'Ela aparece antes de “cross the bridge”.'],
      8: ['A trilha tem uma ordem, e trocar os passos é perigoso.', 'Before you cross the bridge, light the lantern.', 'O que você deve fazer primeiro?', ['acender a lanterna', 'atravessar a ponte', 'apagar a lanterna'], 'Passo certo! “Before” significa antes de: a lanterna vem antes da ponte.', '“Before you cross” quer dizer antes de atravessar.'],
      9: ['Esta trilha não perdoa descuido. Leia o aviso antigo.', 'Be careful: this path is unsafe at night.', 'O que o prefixo “un-” faz em “unsafe”?', ['nega: não é seguro', 'reforça: muito seguro', 'repete: seguro de novo'], 'Aviso entendido! “Safe” é seguro; “unsafe” é inseguro.', '“Safe” significa seguro.'],
    },
    // Eira, cantora do santuário
    'stag-eira': {
      6: ['Aprendi a cantar em casa. Descubra com quem.', 'My grandmother is a singer.', 'Quem é cantora na família de Eira?', ['a avó', 'a mãe', 'a irmã'], 'Afinado! “Grandmother” significa avó, e “singer” é cantora.', '“Mother” é mãe. “Grandmother” é de uma geração antes.'],
      7: ['O cervo antigo aceita opiniões quando elas são apresentadas com clareza.', 'I think the forest is peaceful.', 'Qual expressão introduz uma opinião pessoal?', ['I think', 'The forest', 'Is peaceful'], 'Opinião reconhecida! “I think” significa eu acho ou eu penso.', 'Procure a expressão na primeira pessoa.'],
      8: ['Escrevi uma canção sobre uma noite na floresta. Este é o refrão.', 'It was the most beautiful night of the year.', 'O que o refrão diz sobre aquela noite?', ['Foi a mais bonita do ano.', 'Foi mais bonita que a de ontem.', 'Foi tão bonita quanto as outras.'], 'Que voz! “The most” + adjetivo longo forma o superlativo: a mais bonita.', '“The most” compara com todas as outras.'],
      9: ['O santuário espera em silêncio. Este é o combinado que fiz com ele.', 'I will sing as soon as the moon appears.', 'Quando Eira vai cantar?', ['assim que a lua aparecer', 'antes de a lua aparecer', 'depois que a lua sumir'], 'Sinal reconhecido! “As soon as” significa assim que.', 'Eira espera um sinal, e ele vem depois de “as soon as”.'],
    },
    // Nilo, operador da estação
    'yesterday-ivo': {
      6: ['Um passageiro perguntou as horas, e o painel respondeu em inglês.', "It is ten o'clock.", 'Que horas são?', ['dez horas', 'duas horas', 'doze horas'], 'Relógio certo! “Ten” é dez, e “o’clock” indica hora exata.', '“Two” é dois e “twelve” é doze.'],
      7: ['Este trem não espera ninguém. Leia o horário dele.', 'The train leaves at six in the morning.', 'Quando o trem sai?', ['às seis da manhã', 'às seis da tarde', 'às sete da manhã'], 'Embarque liberado! “At six” diz a hora, e “in the morning” é de manhã.', '“Morning” é manhã.'],
      8: ['A memória mostra uma ação em progresso quando outra aconteceu. Leia o movimento do trem.', 'The train was arriving when the clock stopped.', 'Qual trecho está no Past Continuous?', ['was arriving', 'clock stopped', 'the train'], 'Linha temporal reparada! “Was arriving” mostra uma ação em andamento no passado.', 'Procure was + verbo com -ing.'],
      9: ['Um passageiro insistiu em embarcar. Leia o que respondi a ele.', 'If you had a ticket, you could travel today.', 'O passageiro tem um bilhete?', ['Não, isso é só uma hipótese.', 'Sim, e vai viajar hoje.', 'Sim, mas perdeu o trem.'], 'Exato! If + passado e could + verbo descrevem uma situação imaginária: ele não tem bilhete.', 'A frase começa com “se você tivesse”.'],
    },
    // Mira, controladora do tempo
    'yesterday-mira': {
      6: ['Cada vagão guarda um dia da semana. Leia a etiqueta deste.', 'Today is Wednesday.', 'Que dia é hoje?', ['quarta-feira', 'terça-feira', 'quinta-feira'], 'Vagão no lugar! “Wednesday” é quarta; “Tuesday” é terça e “Thursday” é quinta.', '“Wednesday” fica bem no meio da semana.'],
      7: ['Alguém deixou esta pergunta no quadro da estação. Preciso responder.', 'Who cleans the big clock?', 'Qual resposta combina com a pergunta?', ['Nilo does.', 'On Sundays.', 'In the station.'], 'Quadro respondido! “Who” pergunta quem, então a resposta é uma pessoa.', '“Who” significa quem.'],
      8: ['Três eventos foram organizados. Falta identificar o conector que fecha a sequência.', 'First the lights flashed. Then the train arrived. Finally, the clock stopped.', 'Qual palavra marca o último evento?', ['Finally', 'Then', 'First'], 'Cronologia concluída! “Finally” apresenta o acontecimento final.', 'Ela aparece antes do relógio parar.'],
      9: ['Três relógios marcam horas diferentes. Este foi o meu palpite sobre um deles.', 'The clock might be wrong.', 'Quanta certeza Mira tem?', ['Pouca: é só uma possibilidade.', 'Total: o relógio está errado.', 'Total: o relógio está certo.'], 'Palpite entendido! “Might” indica que algo pode ser verdade, sem certeza.', '“Might” é bem mais fraco que “is”.'],
    },
    // Pax, mecânico preditivo
    'gearworks-pax': {
      6: ['A máquina parou e pediu uma peça. Ajude-me a pegar a certa.', 'I need a small gear.', 'Que peça a máquina pede?', ['uma engrenagem pequena', 'uma engrenagem grande', 'uma chave pequena'], 'Peça encaixada! “Small” é pequena e vem antes do nome: a small gear.', '“Small” é o contrário de “big”.'],
      7: ['O painel descreve o trabalho desta máquina. Leia comigo.', 'The machine is making a key.', 'O que a forma “is making” mostra?', ['uma ação acontecendo agora', 'uma ação de todos os dias', 'uma ação que já terminou'], 'Leitura calibrada! Is + verbo com -ing é o Present Continuous: está fazendo.', 'Traduza assim: está fazendo.'],
      8: ['A máquina já tem um plano programado. Identifique a estrutura de futuro usada no painel.', 'The machine is going to restart.', 'O que “is going to restart” expressa?', ['um plano ou previsão futura', 'uma ação concluída no passado', 'um hábito diário'], 'Previsão calibrada! “Be going to” pode indicar plano ou previsão.', 'O reinício ainda não aconteceu.'],
      9: ['Esta frase está gravada na porta da oficina.', 'If you heat metal, it expands.', 'O que a frase descreve?', ['um fato que sempre acontece', 'um plano para o futuro', 'uma situação imaginária'], 'Previsão perfeita! Fatos gerais usam presente nas duas partes: heat, expands.', 'Repare que os dois verbos estão no presente.'],
    },
    // Tali, engenheira de alarmes
    'gearworks-tali': {
      6: ['O alarme pede um código. Leia o papel que estava colado nele.', 'The code is thirty-two.', 'Qual é o código?', ['32', '23', '13'], 'Alarme desligado! “Thirty” é trinta e “thirteen” é treze.', '“Thirty” é trinta.'],
      7: ['Os vizinhos detestam barulho e vão me fazer esta pergunta hoje.', 'Does the alarm ring at night?', 'Como Tali responde que não?', ["No, it doesn't.", "No, it isn't.", "No, it don't."], 'Vizinhos tranquilos! Pergunta com “Does...?” pede resposta com “does” ou “doesn’t”.', 'Use o mesmo auxiliar da pergunta.'],
      8: ['O alarme vai tocar em instantes. Precisamos reconhecer a estrutura de futuro imediato.', 'The alarm is about to ring.', 'Qual ideia “is about to” comunica?', ['algo prestes a acontecer', 'algo que nunca acontecerá', 'uma rotina antiga'], 'Alarme sincronizado! “Be about to” indica que algo acontecerá muito em breve.', 'Pense em “estar prestes a”.'],
      9: ['Cheguei cedo e encontrei este bilhete ao lado do alarme.', 'The alarm was turned off last night.', 'O bilhete conta quem desligou o alarme?', ['Não, só o que aconteceu.', 'Sim, foi Tali.', 'Sim, foi um vizinho.'], 'Bem observado! A voz passiva pode contar o fato sem dizer quem fez.', 'Procure uma parte com “by”. Ela não está lá.'],
    },
    // Zuri, vigia da ponte
    'tomorrow-asha': {
      6: ['Lá do alto dá para ver tudo. Escrevi isto olhando para baixo.', "There isn't a house near the bridge.", 'O que a frase diz?', ['Não há casa perto da ponte.', 'Há uma casa perto da ponte.', 'Há uma casa em cima da ponte.'], 'Boa visão! “There isn’t” é a negativa de “there is”: não há.', '“Isn’t” é a forma curta de “is not”.'],
      7: ['A ponte tem uma regra para quem atravessa. Leia a placa.', 'Children can cross the bridge with an adult.', 'Quando as crianças podem atravessar?', ['com um adulto', 'sozinhas', 'nunca'], 'Regra entendida! Aqui “can” dá permissão, e “with” significa com.', '“With” significa com.'],
      8: ['Meus colegas voltaram mais cedo e explicaram o motivo.', "We didn't cross the bridge because it was broken.", 'Por que eles não atravessaram?', ['Porque a ponte estava quebrada.', 'Porque a ponte estava fechada.', 'Porque a ponte era alta.'], 'Motivo encontrado! “Because” apresenta a causa, e “broken” significa quebrada.', 'O motivo vem depois de “because”.'],
      9: ['A ponte só abre quando uma condição possível leva a um resultado futuro.', 'If we repair the bridge, the courier will arrive.', 'Qual estrutura aparece nessa frase?', ['First Conditional', 'Second Conditional', 'Past Continuous'], 'Rota futura aberta! If + presente e will + verbo formam o First Conditional.', 'A condição é possível e o resultado usa “will”.'],
    },
    // Orin, analista de possibilidades
    'tomorrow-orin': {
      6: ['Analiso todos que chegam à torre. Leia a ficha deste grupo.', 'They are teachers from Japan.', 'Qual é a profissão deles?', ['professores', 'pilotos', 'pintores'], 'Ficha completa! “Teacher” é professor, e “from” mostra de onde a pessoa vem.', '“Teach” é ensinar.'],
      7: ['Comparo os hábitos dos visitantes. Este me chamou a atenção.', 'He rarely sleeps before midnight.', 'O que a frase conta sobre ele?', ['Quase sempre dorme tarde.', 'Sempre dorme cedo.', 'Nunca dorme.'], 'Análise precisa! “Rarely” é raramente: é raro ele dormir antes da meia-noite.', '“Rarely” é raramente, e “midnight” é meia-noite.'],
      8: ['Meus instrumentos já calcularam a noite de hoje.', 'It will rain, but it will not be cold.', 'Como vai ser a noite?', ['com chuva e sem frio', 'com chuva e com frio', 'sem chuva e com frio'], 'Cálculo confirmado! “Will” afirma uma previsão, e “will not” nega.', '“Will not” nega só a segunda parte da frase.'],
      9: ['Este cenário é imaginário. Reconheça a estrutura usada para falar de uma situação hipotética.', 'If I had more time, I would study the map.', 'Qual estrutura aparece nessa frase?', ['Second Conditional', 'First Conditional', 'Simple Present'], 'Possibilidade decodificada! If + passado e would + verbo formam o Second Conditional.', 'A frase usa “had” e “would study”.'],
    },
  };
})();
