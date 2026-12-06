/* Registered module: content */
(function (initialize) {
  if (window.VoicesModules) window.VoicesModules.define("content", initialize);
  else if (window.VOICES_MODULE_MODE) throw new Error('Module loader is missing');
  else initialize();
})(function () {
/* VOICES: content original. Historical records have named sources. */
window.V = window.V || {};
V.NewPlayableCharacters = Object.freeze(['iris','joca','malu','luiza','breno','caue','ayla','tadeu','davia']);
V.PersonalizedCharacter = 'personalizado';
V.PlayableCharacters = Object.freeze(['nia','leo','taina','sol', ...V.NewPlayableCharacters, V.PersonalizedCharacter]);
V.content = {
  "characters": {
    "personalizado": {
      "name": "Personalizado",
      "role": "Monte seu próprio visual",
      "quote": "Meu visual, minhas escolhas.",
      "accent": "#27C8D8"
    },
    "nia": {
      "name": "Nia",
      "role": "Programadora e investigadora",
      "quote": "Arquivo sem fonte? Meu detector de cilada apitou.",
      "accent": "#27C8D8"
    },
    "leo": {
      "name": "Leo",
      "role": "Investigador das perguntas boas",
      "quote": "Essa pista é pequena. A pergunta que ela abre, nem tanto.",
      "accent": "#F4B85A"
    },
    "taina": {
      "name": "Tainá",
      "role": "Documentarista indígena da cidade",
      "quote": "Eu conto minha história. Cada povo tem muitas outras.",
      "accent": "#74D59D"
    },
    "sol": {
      "name": "Sol",
      "role": "Produtora musical e artista",
      "quote": "Meu beat tem grave. Meu cartaz tem crédito.",
      "accent": "#E96687"
    },
    "iris": {
      "name": "Íris",
      "role": "Ilustradora de zines",
      "quote": "Se a história cabe num zine, cabe na mochila de todo mundo.",
      "accent": "#ab6398"
    },
    "joca": {
      "name": "Joca",
      "role": "DJ e colecionador de discos",
      "quote": "Quem gravou esse batuque? Vou procurar o nome na contracapa.",
      "accent": "#e5824e"
    },
    "malu": {
      "name": "Malu",
      "role": "Gravadora de paisagens sonoras",
      "quote": "Espera um segundo. O mercado fica com outro som quando começa a chover.",
      "accent": "#cc765d"
    },
    "luiza": {
      "name": "Luiza",
      "role": "Repórter da rádio comunitária",
      "quote": "Cheguei com o gravador. A primeira pergunta é sua.",
      "accent": "#52b3a8"
    },
    "breno": {
      "name": "Breno",
      "role": "Inventor da horta comunitária",
      "quote": "Se der pra consertar junto, eu trago a caixa de ferramentas.",
      "accent": "#d5a74f"
    },
    "caue": {
      "name": "Cauê",
      "role": "Videomaker de rua",
      "quote": "Bora gravar a roda. Depois cada pessoa escolhe como quer aparecer nos créditos.",
      "accent": "#dc6255"
    },
    "ayla": {
      "name": "Ayla",
      "role": "Coletora de histórias orais",
      "quote": "Qual foi a primeira história que você ouviu sobre essa estrela?",
      "accent": "#8c85ca"
    },
    "tadeu": {
      "name": "Tadeu",
      "role": "Poeta de slam",
      "quote": "Me empresta a palavra por três minutos? Depois o microfone é seu.",
      "accent": "#70ac7b"
    },
    "davia": {
      "name": "Daviã",
      "role": "Artista gráfico",
      "quote": "O cartaz precisa ter o nome de quem faz a roda acontecer.",
      "accent": "#deaa48"
    },
    "pix": {
      "name": "PIX",
      "role": "Tradutor, scanner e fã de tomadas",
      "quote": "Bateria: 92%. Curiosidade: valor fora da escala.",
      "accent": "#9AABFF"
    },
    "curator": {
      "name": "Mara",
      "role": "Curadora do museu",
      "quote": "Uma vitrine mostra escolhas. Vamos examinar quais.",
      "accent": "#F4B85A"
    },
    "librarian": {
      "name": "Davi",
      "role": "Bibliotecário e guardião das fontes",
      "quote": "Fonte, data, contexto. A senha da investigação.",
      "accent": "#74D59D"
    },
    "scientist": {
      "name": "Dra. Luma",
      "role": "Pesquisadora e mentora do laboratório",
      "quote": "Uma conclusão forte suporta perguntas.",
      "accent": "#27C8D8"
    },
    "journalist": {
      "name": "Ravi",
      "role": "Jornalista da Rádio Harmonia",
      "quote": "Um post pode chegar rápido. A apuração tem que chegar junto.",
      "accent": "#E96687"
    },
    "resident": {
      "name": "Jo",
      "role": "Moradora e articuladora comunitária",
      "quote": "Perguntar como eu participo é um bom começo.",
      "accent": "#F4B85A"
    },
    "student": {
      "name": "Bia",
      "role": "Estudante e inventora do clube",
      "quote": "Se ninguém pergunta, a gente pergunta.",
      "accent": "#9AABFF"
    },
    "musician": {
      "name": "Lia",
      "role": "Musicista e organizadora do festival",
      "quote": "História também faz parte da apresentação.",
      "accent": "#E96687"
    },
    "zambeto": {
      "name": "Zambeto",
      "role": "Guardião da Vigília · personagem ficcional",
      "accent": "#d8b165",
      "quote": "Uma memória precisa de quem a escute. E de espaço para outra voz."
    },
    "historiograph": {
      "name": "Historiógrafo Ancestral",
      "role": "Máscara ancestral ficcional · vestígios e perguntas",
      "accent": "#83cfbf",
      "quote": "Mais um nome. Outra lembrança. Quanto ainda falta conhecer?"
    }
  },
  "chapters": [
    {
      "id": 1,
      "title": "Rhythm District",
      "name": "Distrito do Ritmo",
      "subtitle": "O palco acende. Os créditos sumiram.",
      "color": "#E96687",
      "minigame": "beat",
      "boss": {
        "id": "djglitch",
        "name": "Usurpador de Créditos",
        "tip": "Acumula força com autoria roubada. Crédito Devido é seu contraponto.",
        "logic": "O caderno identifica Lia na composição, André no arranjo e Sol na interpretação. O programa público substituiu os créditos pela assinatura da Ordem da Rasura."
      },
      "intro": [
        {
          "speaker": "musician",
          "pt": "O programa sumiu com os créditos. Eu compus a melodia, André escreveu o arranjo e Sol vai interpretar. A Ordem assinou as três partes.",
          "en": {
            "6": "The programme lost its credits. I composed the melody, André wrote the arrangement and Sol will perform it. The Order signed all three parts.",
            "7": "The programme lost its credits. I composed the melody, André wrote the arrangement and Sol will perform it. The Order signed all three parts.",
            "8": "The programme lost its credits. I composed the melody, André wrote the arrangement and Sol will perform it. The Order signed all three parts."
          },
          "ptByGrade": {
            "6": "O programa sumiu com os créditos. Eu compus a melodia, André escreveu o arranjo e Sol vai interpretar. A Ordem assinou as três partes.",
            "7": "O programa sumiu com os créditos. Eu compus a melodia, André escreveu o arranjo e Sol vai interpretar. A Ordem assinou as três partes.",
            "8": "O programa sumiu com os créditos. Eu compus a melodia, André escreveu o arranjo e Sol vai interpretar. A Ordem assinou as três partes."
          }
        },
        {
          "speaker": "historiograph",
          "pt": "O caderno de ensaio ainda guarda as funções. Compare-o com o programa e escute a equipe antes de reconstruir a ficha.",
          "en": {
            "6": "The rehearsal notebook still records the roles. Compare it with the programme and listen to the team before rebuilding the record.",
            "7": "The rehearsal notebook still records the roles. Compare it with the programme and listen to the team before rebuilding the record.",
            "8": "The rehearsal notebook still records the roles. Compare it with the programme and listen to the team before rebuilding the record."
          },
          "ptByGrade": {
            "6": "O caderno de ensaio ainda guarda as funções. Compare-o com o programa e escute a equipe antes de reconstruir a ficha.",
            "7": "O caderno de ensaio ainda guarda as funções. Compare-o com o programa e escute a equipe antes de reconstruir a ficha.",
            "8": "O caderno de ensaio ainda guarda as funções. Compare-o com o programa e escute a equipe antes de reconstruir a ficha."
          }
        },
        {
          "speaker": "zambeto",
          "pt": "A referência cultural tem uma história; esta apresentação tem seus criadores. Devolva espaço às duas.",
          "en": {
            "6": "The cultural reference has a history; this performance has its creators. Make room for both.",
            "7": "The cultural reference has a history; this performance has its creators. Make room for both.",
            "8": "The cultural reference has a history; this performance has its creators. Make room for both."
          },
          "ptByGrade": {
            "6": "A referência cultural tem uma história; esta apresentação tem seus criadores. Devolva espaço às duas.",
            "7": "A referência cultural tem uma história; esta apresentação tem seus criadores. Devolva espaço às duas.",
            "8": "A referência cultural tem uma história; esta apresentação tem seus criadores. Devolva espaço às duas."
          }
        }
      ],
      "resolution": [
        {
          "speaker": "musician",
          "pt": "O programa voltou a mostrar composição, arranjo e interpretação. A equipe conferiu os créditos e a nota sobre o samba de roda.",
          "en": {
            "6": "The programme shows composition, arrangement and performance again. The team checked the credits and the samba de roda note.",
            "7": "The programme shows composition, arrangement and performance again. The team checked the credits and the samba de roda note.",
            "8": "The programme shows composition, arrangement and performance again. The team checked the credits and the samba de roda note."
          },
          "ptByGrade": {
            "6": "O programa voltou a mostrar composição, arranjo e interpretação. A equipe conferiu os créditos e a nota sobre o samba de roda.",
            "7": "O programa voltou a mostrar composição, arranjo e interpretação. A equipe conferiu os créditos e a nota sobre o samba de roda.",
            "8": "O programa voltou a mostrar composição, arranjo e interpretação. A equipe conferiu os créditos e a nota sobre o samba de roda."
          }
        },
        {
          "speaker": "zambeto",
          "pt": "Mara encontrou o mesmo apagamento nas vitrines: nomes de lugares trocaram de posição. Leve o caderno ao museu.",
          "en": {
            "6": "Mara found the same erasure in the displays: place names changed positions. Take the notebook to the museum.",
            "7": "Mara found the same erasure in the displays: place names changed positions. Take the notebook to the museum.",
            "8": "Mara found the same erasure in the displays: place names changed positions. Take the notebook to the museum."
          },
          "ptByGrade": {
            "6": "Mara encontrou o mesmo apagamento nas vitrines: nomes de lugares trocaram de posição. Leve o caderno ao museu.",
            "7": "Mara encontrou o mesmo apagamento nas vitrines: nomes de lugares trocaram de posição. Leve o caderno ao museu.",
            "8": "Mara encontrou o mesmo apagamento nas vitrines: nomes de lugares trocaram de posição. Leve o caderno ao museu."
          }
        }
      ],
      "npcs": [
        {
          "character": "musician",
          "name": "Lia — organizadora do festival",
          "lines": [
            {
              "speaker": "musician",
              "pt": "O caderno identifica minha composição, o arranjo de André e a interpretação de Sol. Quero conferir os créditos com os dois.",
              "en": {
                "6": "The notebook identifies my composition, André’s arrangement and Sol’s performance. I want to check the credits with both of them.",
                "7": "The notebook identifies my composition, André’s arrangement and Sol’s performance. I want to check the credits with both of them.",
                "8": "The notebook identifies my composition, André’s arrangement and Sol’s performance. I want to check the credits with both of them."
              },
              "ptByGrade": {
                "6": "O caderno identifica minha composição, o arranjo de André e a interpretação de Sol. Quero conferir os créditos com os dois.",
                "7": "O caderno identifica minha composição, o arranjo de André e a interpretação de Sol. Quero conferir os créditos com os dois.",
                "8": "O caderno identifica minha composição, o arranjo de André e a interpretação de Sol. Quero conferir os créditos com os dois."
              }
            },
            {
              "speaker": "musician",
              "en": {
                "6": "Look at the mural and the small archive.",
                "7": "You can find three clues near the mural, the shop and the archive.",
                "8": "Compare the three records near the mural, shop and archive before repairing the stage."
              },
              "pt": "Você pode encontrar três pistas perto do mural, da loja e do arquivo.",
              "ptByGrade": {
                "6": "Olhe o mural e o pequeno arquivo.",
                "7": "Você pode encontrar três pistas perto do mural, da loja e do arquivo.",
                "8": "Compare os três registros perto do mural, da loja e do arquivo antes de consertar o palco."
              }
            },
            {
              "speaker": "musician",
              "en": "I want the new programme to show performers, composers and organisers. Compare the three records before we print it.",
              "pt": "Quero que o novo programa mostre intérpretes, compositores e organizadores. Compare os três registros antes de imprimirmos."
            }
          ],
          "choice": {
            "prompt": "Como o festival vai apresentar suas referências?",
            "options": [
              {
                "label": "Criar um painel de contexto cultural",
                "flag": "c1_context_panel",
                "reply": {
                  "speaker": "musician",
                  "en": {
                    "6": "The panel explains the references.",
                    "7": "We will place the panel beside the stage.",
                    "8": "A panel beside the stage can explain the references without replacing the creators’ own voices."
                  },
                  "pt": "Vamos colocar o painel ao lado do palco.",
                  "ptByGrade": {
                    "6": "O painel explica as referências.",
                    "7": "Vamos colocar o painel ao lado do palco.",
                    "8": "Um painel ao lado do palco pode explicar as referências sem substituir as próprias vozes dos criadores."
                  }
                }
              },
              {
                "label": "Destacar criadores no programa do festival",
                "flag": "c1_artist_program",
                "reply": {
                  "speaker": "musician",
                  "en": {
                    "6": "The program shows the creators.",
                    "7": "We will add the creators and their roles to the program.",
                    "8": "The program can make authorship visible; the cultural notes will accompany it."
                  },
                  "pt": "Vamos acrescentar os criadores e suas funções ao programa.",
                  "ptByGrade": {
                    "6": "O programa mostra os criadores.",
                    "7": "Vamos acrescentar os criadores e suas funções ao programa.",
                    "8": "O programa pode tornar a autoria visível; as notas culturais vão acompanhá-lo."
                  }
                }
              }
            ]
          },
          "repeat": {
            "speaker": "musician",
            "en": "The missing credits are our priority. Have you checked the mural, the shop and the archive?",
            "pt": "Nossa prioridade são os créditos apagados. Você já conferiu o mural, a loja e o arquivo?"
          },
          "completedRepeat": {
            "speaker": "musician",
            "en": "The programme now lists the whole team. I am keeping both versions so nobody can quietly erase those names again.",
            "pt": "Agora o programa lista toda a equipe. Estou guardando as duas versões para que ninguém apague esses nomes de novo sem deixar rastro."
          }
        },
        {
          "character": "sol",
          "name": "Sol — mesa de produção",
          "lines": [
            {
              "speaker": "sol",
              "pt": "Samba de roda e capoeira têm práticas e histórias próprias. Nossa faixa é original, com referências identificadas.",
              "en": {
                "6": "Samba de roda and capoeira have their own practices and histories. Our track is original, with identified references.",
                "7": "Samba de roda and capoeira have their own practices and histories. Our track is original, with identified references.",
                "8": "Samba de roda and capoeira have their own practices and histories. Our track is original, with identified references."
              },
              "ptByGrade": {
                "6": "Samba de roda e capoeira têm práticas e histórias próprias. Nossa faixa é original, com referências identificadas.",
                "7": "Samba de roda e capoeira têm práticas e histórias próprias. Nossa faixa é original, com referências identificadas.",
                "8": "Samba de roda e capoeira têm práticas e histórias próprias. Nossa faixa é original, com referências identificadas."
              }
            },
            {
              "speaker": "sol",
              "en": {
                "6": "Help me repair the beat machine.",
                "7": "Let’s use the repaired machine to make our own track.",
                "8": "Once we repair the controller, we can compose an original track with clearly labelled references."
              },
              "pt": "Vamos usar a máquina consertada para fazer nossa própria faixa.",
              "ptByGrade": {
                "6": "Ajude-me a consertar a máquina de batidas.",
                "7": "Vamos usar a máquina consertada para fazer nossa própria faixa.",
                "8": "Depois de consertarmos o controlador, poderemos compor uma faixa original com referências claramente identificadas."
              }
            },
            {
              "speaker": "sol",
              "en": "I will check the production notes. Use the Historiograph to compare the programme with Lia’s account.",
              "pt": "Vou conferir as notas de produção. Use o Historiógrafo para comparar o programa com o relato de Lia."
            }
          ],
          "choice": {
            "prompt": "Que detalhe entra na apresentação de Sol?",
            "options": [
              {
                "label": "Dar crédito à equipe de criação",
                "flag": "c1_creator_credit",
                "reply": {
                  "speaker": "sol",
                  "en": {
                    "6": "Names, roles and thanks. Ready!",
                    "7": "I added every creator and their role.",
                    "8": "I added the creators and their roles because a team’s work deserves accurate attribution."
                  },
                  "pt": "Acrescentei cada criador e sua função.",
                  "ptByGrade": {
                    "6": "Nomes, funções e agradecimentos. Pronto!",
                    "7": "Acrescentei cada criador e sua função.",
                    "8": "Acrescentei os criadores e suas funções porque o trabalho de uma equipe merece uma atribuição precisa."
                  }
                }
              },
              {
                "label": "Explicar que a trilha do jogo é original",
                "flag": "c1_original_music",
                "reply": {
                  "speaker": "sol",
                  "en": {
                    "6": "New track. Clear label. Let’s go!",
                    "7": "I labelled the track as original game music.",
                    "8": "The label distinguishes our original game music from the cultural practices discussed in the archive."
                  },
                  "pt": "Identifiquei a faixa como música original do jogo.",
                  "ptByGrade": {
                    "6": "Faixa nova. Identificação clara. Vamos lá!",
                    "7": "Identifiquei a faixa como música original do jogo.",
                    "8": "A identificação distingue nossa música original do jogo das práticas culturais discutidas no arquivo."
                  }
                }
              }
            ]
          },
          "repeat": {
            "speaker": "sol",
            "en": "The controller needs repair before rehearsal. Collect the records and listen to both of us before using the terminal.",
            "pt": "O controlador precisa de conserto antes do ensaio. Reúna os registros e escute nós dois antes de usar o terminal."
          },
          "completedRepeat": {
            "speaker": "sol",
            "en": "The rehearsal can begin. You can practise at the terminal again or explore the instruments in the gallery.",
            "pt": "O ensaio pode começar. Você pode treinar no terminal outra vez ou explorar os instrumentos da galeria."
          }
        }
      ],
      "clues": [
        {
          "id": "c1_samba",
          "title": "Arquivo: samba de roda",
          "en": {
            "6": "Samba de roda brings music, dance and poetry together.",
            "7": "Samba de roda developed in the Recôncavo of Bahia and brings music, dance and poetry together.",
            "8": "Samba de roda connects music, dance and poetry in the Recôncavo of Bahia; its communities keep the practice alive."
          },
          "pt": "O samba de roda se desenvolveu no Recôncavo Baiano e reúne música, dança e poesia.",
          "source": "samba_iphan",
          "word": "rhythm",
          "icon": "music",
          "ptByGrade": {
            "6": "O samba de roda reúne música, dança e poesia.",
            "7": "O samba de roda se desenvolveu no Recôncavo Baiano e reúne música, dança e poesia.",
            "8": "O samba de roda conecta música, dança e poesia no Recôncavo Baiano; suas comunidades mantêm a prática viva."
          }
        },
        {
          "id": "c1_capoeira",
          "title": "Arquivo: roda de capoeira",
          "en": {
            "6": "Capoeira is an Afro-Brazilian cultural practice.",
            "7": "Capoeira combines movement and music in an Afro-Brazilian cultural practice.",
            "8": "Capoeira combines movement, music and shared learning; its cultural history is broader than a fighting move."
          },
          "pt": "A capoeira combina movimento e música em uma prática cultural afro-brasileira.",
          "source": "capoeira_unesco",
          "word": "heritage",
          "icon": "music",
          "ptByGrade": {
            "6": "A capoeira é uma prática cultural afro-brasileira.",
            "7": "A capoeira combina movimento e música em uma prática cultural afro-brasileira.",
            "8": "A capoeira combina movimento, música e aprendizagem compartilhada; sua história cultural é mais ampla do que um movimento de luta."
          }
        },
        {
          "id": "c1_credit",
          "title": "Ficha ficcional: quem faz o festival",
          "en": {
            "6": "The festival notebook records Lia as composer, André as arranger and Sol as performer. The team must check the credits before publishing.",
            "7": "The festival notebook records Lia as composer, André as arranger and Sol as performer. The team must check the credits before publishing.",
            "8": "The festival notebook records Lia as composer, André as arranger and Sol as performer. The team must check the credits before publishing."
          },
          "pt": "O caderno do festival registra Lia na composição, André no arranjo e Sol na interpretação. A equipe deve conferir os créditos antes de publicar.",
          "source": "samba_iphan",
          "word": "credit",
          "icon": "card",
          "ptByGrade": {
            "6": "O caderno do festival registra Lia na composição, André no arranjo e Sol na interpretação. A equipe deve conferir os créditos antes de publicar.",
            "7": "O caderno do festival registra Lia na composição, André no arranjo e Sol na interpretação. A equipe deve conferir os créditos antes de publicar.",
            "8": "O caderno do festival registra Lia na composição, André no arranjo e Sol na interpretação. A equipe deve conferir os créditos antes de publicar."
          }
        }
      ],
      "takeaway": "Um festival pode divertir e reconhecer criadores, comunidades e contextos culturais ao mesmo tempo.",
      "objective": "Converse com Lia e Sol, reúna três pistas, repare a mesa de ritmo e restaure os créditos."
    },
    {
      "id": 2,
      "title": "The Forgotten Museum",
      "name": "Museu das Memórias",
      "subtitle": "O continente é enorme. A vitrine ficou pequena.",
      "color": "#F4B85A",
      "minigame": "timeline",
      "boss": {
        "id": "eraser",
        "name": "Rasura da Cronologia",
        "tip": "Muda a ordem da rodada. Linha do Tempo permite reorganizar a iniciativa.",
        "logic": "Mara não aceita reabrir uma exposição que mistura lugares e períodos. Davi percebe que uma legenda foi cortada para esconder sua procedência."
      },
      "intro": [
        {
          "speaker": "curator",
          "pt": "Uma etiqueta juntou Mali, Songhai e Kongo. O desenho permaneceu, mas região, data e procedência foram deslocadas.",
          "en": {
            "6": "One label merged Mali, Songhai and Kongo. The image stayed, but its region, date and origin were moved.",
            "7": "One label merged Mali, Songhai and Kongo. The image stayed, but its region, date and origin were moved.",
            "8": "One label merged Mali, Songhai and Kongo. The image stayed, but its region, date and origin were moved."
          },
          "ptByGrade": {
            "6": "Uma etiqueta juntou Mali, Songhai e Kongo. O desenho permaneceu, mas região, data e procedência foram deslocadas.",
            "7": "Uma etiqueta juntou Mali, Songhai e Kongo. O desenho permaneceu, mas região, data e procedência foram deslocadas.",
            "8": "Uma etiqueta juntou Mali, Songhai e Kongo. O desenho permaneceu, mas região, data e procedência foram deslocadas."
          }
        },
        {
          "speaker": "historiograph",
          "pt": "A ficha de revisão preserva outra versão. Um nome conhecido não basta: precisamos ligar o registro ao lugar e ao período.",
          "en": {
            "6": "The revision record preserves another version. A familiar name is not enough: we need to connect the record to its place and period.",
            "7": "The revision record preserves another version. A familiar name is not enough: we need to connect the record to its place and period.",
            "8": "The revision record preserves another version. A familiar name is not enough: we need to connect the record to its place and period."
          },
          "ptByGrade": {
            "6": "A ficha de revisão preserva outra versão. Um nome conhecido não basta: precisamos ligar o registro ao lugar e ao período.",
            "7": "A ficha de revisão preserva outra versão. Um nome conhecido não basta: precisamos ligar o registro ao lugar e ao período.",
            "8": "A ficha de revisão preserva outra versão. Um nome conhecido não basta: precisamos ligar o registro ao lugar e ao período."
          }
        },
        {
          "speaker": "zambeto",
          "pt": "O mapa e a linha do tempo guardam diferenças que a Rasura tentou esconder. Compare-os antes de escolher a legenda.",
          "en": {
            "6": "The map and timeline preserve differences the Erasure tried to hide. Compare them before choosing the caption.",
            "7": "The map and timeline preserve differences the Erasure tried to hide. Compare them before choosing the caption.",
            "8": "The map and timeline preserve differences the Erasure tried to hide. Compare them before choosing the caption."
          },
          "ptByGrade": {
            "6": "O mapa e a linha do tempo guardam diferenças que a Rasura tentou esconder. Compare-os antes de escolher a legenda.",
            "7": "O mapa e a linha do tempo guardam diferenças que a Rasura tentou esconder. Compare-os antes de escolher a legenda.",
            "8": "O mapa e a linha do tempo guardam diferenças que a Rasura tentou esconder. Compare-os antes de escolher a legenda."
          }
        }
      ],
      "resolution": [
        {
          "speaker": "curator",
          "pt": "As legendas voltaram aos seus contextos. Gao e Mbanza Kongo continuam em fichas distintas; as dúvidas ficam registradas.",
          "en": {
            "6": "The captions are back in context. Gao and Mbanza Kongo remain in separate records; the open questions are recorded.",
            "7": "The captions are back in context. Gao and Mbanza Kongo remain in separate records; the open questions are recorded.",
            "8": "The captions are back in context. Gao and Mbanza Kongo remain in separate records; the open questions are recorded."
          },
          "ptByGrade": {
            "6": "As legendas voltaram aos seus contextos. Gao e Mbanza Kongo continuam em fichas distintas; as dúvidas ficam registradas.",
            "7": "As legendas voltaram aos seus contextos. Gao e Mbanza Kongo continuam em fichas distintas; as dúvidas ficam registradas.",
            "8": "As legendas voltaram aos seus contextos. Gao e Mbanza Kongo continuam em fichas distintas; as dúvidas ficam registradas."
          }
        },
        {
          "speaker": "zambeto",
          "pt": "No laboratório, a cópia de um caderno perdeu duas contribuições. Luma precisa da mesma atenção às atribuições.",
          "en": {
            "6": "At the laboratory, a notebook copy lost two contributions. Luma needs the same care with attribution.",
            "7": "At the laboratory, a notebook copy lost two contributions. Luma needs the same care with attribution.",
            "8": "At the laboratory, a notebook copy lost two contributions. Luma needs the same care with attribution."
          },
          "ptByGrade": {
            "6": "No laboratório, a cópia de um caderno perdeu duas contribuições. Luma precisa da mesma atenção às atribuições.",
            "7": "No laboratório, a cópia de um caderno perdeu duas contribuições. Luma precisa da mesma atenção às atribuições.",
            "8": "No laboratório, a cópia de um caderno perdeu duas contribuições. Luma precisa da mesma atenção às atribuições."
          }
        }
      ],
      "npcs": [
        {
          "character": "curator",
          "name": "Mara — curadora",
          "lines": [
            {
              "speaker": "curator",
              "pt": "Gao e Mbanza Kongo aparecem em regiões e períodos distintos. Vamos recolocar contexto onde a etiqueta deixou apenas um nome.",
              "en": {
                "6": "Gao and Mbanza Kongo appear in different regions and periods. Let’s restore context where the label left only a name.",
                "7": "Gao and Mbanza Kongo appear in different regions and periods. Let’s restore context where the label left only a name.",
                "8": "Gao and Mbanza Kongo appear in different regions and periods. Let’s restore context where the label left only a name."
              },
              "ptByGrade": {
                "6": "Gao e Mbanza Kongo aparecem em regiões e períodos distintos. Vamos recolocar contexto onde a etiqueta deixou apenas um nome.",
                "7": "Gao e Mbanza Kongo aparecem em regiões e períodos distintos. Vamos recolocar contexto onde a etiqueta deixou apenas um nome.",
                "8": "Gao e Mbanza Kongo aparecem em regiões e períodos distintos. Vamos recolocar contexto onde a etiqueta deixou apenas um nome."
              }
            },
            {
              "speaker": "curator",
              "en": {
                "6": "Check the map with the timeline.",
                "7": "Do not place Kongo in the same region as Mali.",
                "8": "Keep the map beside the timeline: Kongo is in Central Africa, while Mali and Songhai are in West Africa."
              },
              "pt": "Não coloque Kongo na mesma região que Mali.",
              "ptByGrade": {
                "6": "Confira o mapa junto da linha do tempo.",
                "7": "Não coloque Kongo na mesma região que Mali.",
                "8": "Mantenha o mapa ao lado da linha do tempo: Kongo fica na África Central, enquanto Mali e Songhai ficam na África Ocidental."
              }
            },
            {
              "speaker": "curator",
              "en": "I will put the region and period beside each caption. Help me compare the provenance card with the altered version.",
              "pt": "Vou colocar a região e o período ao lado de cada legenda. Ajude-me a comparar a ficha de procedência com a versão alterada."
            }
          ],
          "choice": {
            "prompt": "Qual apoio você quer destacar na nova galeria?",
            "options": [
              {
                "label": "Mapa com lugares e regiões",
                "flag": "c2_regional_map",
                "reply": {
                  "speaker": "curator",
                  "en": {
                    "6": "The map shows different regions.",
                    "7": "I added regional labels to the gallery map.",
                    "8": "Regional labels prevent a single timeline from suggesting that every society occupied the same place."
                  },
                  "pt": "Acrescentei etiquetas regionais ao mapa da galeria.",
                  "ptByGrade": {
                    "6": "O mapa mostra regiões diferentes.",
                    "7": "Acrescentei etiquetas regionais ao mapa da galeria.",
                    "8": "Etiquetas regionais impedem que uma única linha do tempo sugira que todas as sociedades ocupavam o mesmo lugar."
                  }
                }
              },
              {
                "label": "Etiquetas com datas e fontes",
                "flag": "c2_source_labels",
                "reply": {
                  "speaker": "curator",
                  "en": {
                    "6": "Every card has a date and a source.",
                    "7": "I added dates and source names to the panels.",
                    "8": "Readers can inspect dates and source names, then ask what other records might add."
                  },
                  "pt": "Acrescentei datas e nomes de fontes aos painéis.",
                  "ptByGrade": {
                    "6": "Cada cartão tem uma data e uma fonte.",
                    "7": "Acrescentei datas e nomes de fontes aos painéis.",
                    "8": "Os leitores podem conferir datas e nomes de fontes e perguntar o que outros registros poderiam acrescentar."
                  }
                }
              }
            ]
          },
          "repeat": {
            "speaker": "curator",
            "en": "The provenance card is the next step. It can show which place and period the shortened caption left out.",
            "pt": "O próximo passo é a ficha de procedência. Ela pode mostrar qual lugar e período a legenda abreviada deixou de fora."
          },
          "completedRepeat": {
            "speaker": "curator",
            "en": "The corrected captions are on the walls. I kept the earlier version in the archive so visitors can follow our review.",
            "pt": "As legendas corrigidas estão nas paredes. Guardei a versão anterior no arquivo para que os visitantes acompanhem nossa revisão."
          }
        },
        {
          "character": "librarian",
          "name": "Davi — sala de registros",
          "lines": [
            {
              "speaker": "librarian",
              "pt": "O mapa situa lugares; a linha do tempo situa eventos. Uma data de contato não inicia a história de uma sociedade.",
              "en": {
                "6": "The map locates places; the timeline locates events. A contact date does not begin a society’s history.",
                "7": "The map locates places; the timeline locates events. A contact date does not begin a society’s history.",
                "8": "The map locates places; the timeline locates events. A contact date does not begin a society’s history."
              },
              "ptByGrade": {
                "6": "O mapa situa lugares; a linha do tempo situa eventos. Uma data de contato não inicia a história de uma sociedade.",
                "7": "O mapa situa lugares; a linha do tempo situa eventos. Uma data de contato não inicia a história de uma sociedade.",
                "8": "O mapa situa lugares; a linha do tempo situa eventos. Uma data de contato não inicia a história de uma sociedade."
              }
            },
            {
              "speaker": "librarian",
              "en": {
                "6": "A small side record discusses abolition.",
                "7": "You can read a short record about abolition or focus on the regional panels.",
                "8": "The optional side record discusses legal abolition and continuing barriers without showing violence."
              },
              "pt": "Você pode ler um registro curto sobre a abolição ou se concentrar nos painéis regionais.",
              "ptByGrade": {
                "6": "Um pequeno registro complementar discute a abolição.",
                "7": "Você pode ler um registro curto sobre a abolição ou se concentrar nos painéis regionais.",
                "8": "O registro complementar opcional discute a abolição legal e barreiras que continuaram, sem mostrar violência."
              }
            },
            {
              "speaker": "librarian",
              "en": "I will keep the documents available for visitors. Compare the map and the dates before arranging the timeline.",
              "pt": "Vou manter os documentos disponíveis para os visitantes. Compare o mapa e as datas antes de organizar a linha do tempo."
            }
          ],
          "choice": {
            "prompt": "O que consultar primeiro?",
            "options": [
              {
                "label": "Explorar as sociedades e os registros africanos",
                "flag": "c2_regional_first",
                "reply": {
                  "speaker": "librarian",
                  "en": {
                    "6": "Let’s read the three regional records.",
                    "7": "Start with the Mali, Songhai and Kongo records.",
                    "8": "The regional records restore histories erased by the faulty exhibition; you can return to the side record later."
                  },
                  "pt": "Comece pelos registros de Mali, Songhai e Kongo.",
                  "ptByGrade": {
                    "6": "Vamos ler os três registros regionais.",
                    "7": "Comece pelos registros de Mali, Songhai e Kongo.",
                    "8": "Os registros regionais recuperam histórias apagadas pela exposição com falhas; você pode voltar ao registro complementar depois."
                  }
                }
              },
              {
                "label": "Ler o registro contextual da abolição",
                "flag": "c2_abolition_context",
                "reply": {
                  "speaker": "librarian",
                  "en": {
                    "6": "The Atlantic trade forced African people to the Americas. This record also shows Brazil’s law of 1888.",
                    "7": "The Atlantic trade forced African people to the Americas. The 1888 law ended legal slavery in Brazil.",
                    "8": "The Atlantic trade forced African people to the Americas; although legal slavery ended in Brazil in 1888, social barriers remained."
                  },
                  "pt": "O tráfico atlântico levou à força pessoas africanas para as Américas. A lei de 1888 extinguiu legalmente a escravidão no Brasil.",
                  "ptByGrade": {
                    "6": "O tráfico atlântico levou à força pessoas africanas para as Américas. Este registro também mostra a lei brasileira de 1888.",
                    "7": "O tráfico atlântico levou à força pessoas africanas para as Américas. A lei de 1888 extinguiu legalmente a escravidão no Brasil.",
                    "8": "O tráfico atlântico levou à força pessoas africanas para as Américas; embora a escravidão legal tenha terminado no Brasil em 1888, barreiras sociais permaneceram."
                  }
                }
              }
            ]
          },
          "repeat": {
            "speaker": "librarian",
            "en": "The regional panels and the optional abolition record are separate readings. Choose one, then check its source.",
            "pt": "Os painéis regionais e o registro opcional sobre abolição são leituras separadas. Escolha uma e depois confira sua fonte."
          },
          "completedRepeat": {
            "speaker": "librarian",
            "en": "The timeline is ready for consultation. The library has more readings if you want to compare another part of this history.",
            "pt": "A linha do tempo está pronta para consulta. A biblioteca tem outras leituras se você quiser comparar mais uma parte desta história."
          }
        }
      ],
      "clues": [
        {
          "id": "c2_mali",
          "title": "Mali — África Ocidental",
          "en": {
            "6": "This record shows Mali and Mansa Musa’s journey in 1324.",
            "7": "Mansa Musa, ruler of Mali, made a pilgrimage to Mecca in 1324.",
            "8": "Mansa Musa’s 1324 pilgrimage connected Mali to wider networks; Mali’s history also includes trade, cities and scholarship."
          },
          "pt": "Mansa Musa, governante de Mali, fez uma peregrinação a Meca em 1324.",
          "source": "mali_met",
          "word": "history",
          "icon": "map",
          "ptByGrade": {
            "6": "Este registro mostra Mali e a viagem de Mansa Musa em 1324.",
            "7": "Mansa Musa, governante de Mali, fez uma peregrinação a Meca em 1324.",
            "8": "A peregrinação de Mansa Musa em 1324 conectou Mali a redes mais amplas; a história de Mali também inclui comércio, cidades e estudos."
          }
        },
        {
          "id": "c2_songhai",
          "title": "Songhai — África Ocidental",
          "en": {
            "6": "Sonni Ali’s reign starts in 1464 on this timeline.",
            "7": "Sonni Ali began his reign in 1464 in the history of Songhai.",
            "8": "The beginning of Sonni Ali’s reign in 1464 is one marker in Songhai’s political history, linked to regional trade networks."
          },
          "pt": "Sonni Ali começou seu reinado em 1464 na história de Songhai.",
          "source": "songhai_unesco",
          "word": "timeline",
          "icon": "scroll",
          "ptByGrade": {
            "6": "O reinado de Sonni Ali começa em 1464 nesta linha do tempo.",
            "7": "Sonni Ali começou seu reinado em 1464 na história de Songhai.",
            "8": "O início do reinado de Sonni Ali em 1464 é um marco da história política de Songhai, ligado a redes comerciais regionais."
          }
        },
        {
          "id": "c2_kongo",
          "title": "Kongo — África Central",
          "en": {
            "6": "Kongo has its own history. This card marks contact in 1483.",
            "7": "In the museum’s chronology, Diogo Cão reached the Congo River’s mouth in 1483.",
            "8": "The 1483 contact with Portugal concerns an existing Central African society; it does not mark the beginning of Kongo’s history."
          },
          "pt": "Na cronologia do museu, Diogo Cão chegou à foz do rio Congo em 1483.",
          "source": "kongo_met",
          "word": "source",
          "icon": "map",
          "ptByGrade": {
            "6": "Kongo tem sua própria história. Este cartão marca o contato em 1483.",
            "7": "Na cronologia do museu, Diogo Cão chegou à foz do rio Congo em 1483.",
            "8": "O contato com Portugal em 1483 diz respeito a uma sociedade já existente da África Central; ele não marca o começo da história de Kongo."
          }
        }
      ],
      "sensitiveRecord": {
        "id": "c2_optional_abolition",
        "title": "Registro contextual: Brasil, 1888",
        "en": {
          "6": "The Atlantic trade forced African people to the Americas. This record also shows Brazil’s law of 1888.",
          "7": "The Atlantic trade forced African people to the Americas. The 1888 law ended legal slavery in Brazil.",
          "8": "The Atlantic trade forced African people to the Americas; although legal slavery ended in Brazil in 1888, social barriers remained."
        },
        "pt": "O tráfico atlântico levou à força pessoas africanas para as Américas. A lei de 1888 extinguiu legalmente a escravidão no Brasil.",
        "source": "abolition_law",
        "optIn": true,
        "contextSources": [
          "routes_unesco",
          "reboucas_an"
        ],
        "ptByGrade": {
          "6": "O tráfico atlântico levou à força pessoas africanas para as Américas. Este registro também mostra a lei brasileira de 1888.",
          "7": "O tráfico atlântico levou à força pessoas africanas para as Américas. A lei de 1888 extinguiu legalmente a escravidão no Brasil.",
          "8": "O tráfico atlântico levou à força pessoas africanas para as Américas; embora a escravidão legal tenha terminado no Brasil em 1888, barreiras sociais permaneceram."
        }
      },
      "takeaway": "Sociedades africanas têm histórias diversas. Datas ajudam a comparar eventos; mapas e fontes evitam generalizações.",
      "objective": "Leia as três vitrines, converse com Mara e Davi e reconstrua a cronologia com datas e lugares."
    },
    {
      "id": 3,
      "title": "Hidden Geniuses",
      "name": "Talentos em Evidência",
      "subtitle": "O projeto funciona. A autoria está corrompida.",
      "color": "#27C8D8",
      "minigame": "evidence",
      "boss": {
        "id": "copycat",
        "name": "Usurpador de Autoria",
        "tip": "É frágil e rápido. Defesa reduz o foco que ele consegue dispersar.",
        "logic": "A Ordem apresenta uma descoberta coletiva como obra de um único proprietário. Dra. Luma cruza cálculos e cadernos; Davi acompanha os registros de literatura."
      },
      "intro": [
        {
          "speaker": "scientist",
          "pt": "Meus cálculos continuam no caderno, mas a cópia apagou os testes de Caio e as anotações de Luca. O resultado parece ter uma única responsável.",
          "en": {
            "6": "My calculations remain in the notebook, but the copy erased Caio’s tests and Luca’s notes. The result appears to have only one contributor.",
            "7": "My calculations remain in the notebook, but the copy erased Caio’s tests and Luca’s notes. The result appears to have only one contributor.",
            "8": "My calculations remain in the notebook, but the copy erased Caio’s tests and Luca’s notes. The result appears to have only one contributor."
          },
          "ptByGrade": {
            "6": "Meus cálculos continuam no caderno, mas a cópia apagou os testes de Caio e as anotações de Luca. O resultado parece ter uma única responsável.",
            "7": "Meus cálculos continuam no caderno, mas a cópia apagou os testes de Caio e as anotações de Luca. O resultado parece ter uma única responsável.",
            "8": "Meus cálculos continuam no caderno, mas a cópia apagou os testes de Caio e as anotações de Luca. O resultado parece ter uma única responsável."
          }
        },
        {
          "speaker": "historiograph",
          "pt": "Compare a cópia com o registro completo. As fichas de Katherine Johnson, Carolina e Rebouças ajudam a distinguir contribuições, sem misturar trajetórias.",
          "en": {
            "6": "Compare the copy with the full record. The Johnson, Carolina and Rebouças cards help distinguish contributions without mixing their lives.",
            "7": "Compare the copy with the full record. The Johnson, Carolina and Rebouças cards help distinguish contributions without mixing their lives.",
            "8": "Compare the copy with the full record. The Johnson, Carolina and Rebouças cards help distinguish contributions without mixing their lives."
          },
          "ptByGrade": {
            "6": "Compare a cópia com o registro completo. As fichas de Katherine Johnson, Carolina e Rebouças ajudam a distinguir contribuições, sem misturar trajetórias.",
            "7": "Compare a cópia com o registro completo. As fichas de Katherine Johnson, Carolina e Rebouças ajudam a distinguir contribuições, sem misturar trajetórias.",
            "8": "Compare a cópia com o registro completo. As fichas de Katherine Johnson, Carolina e Rebouças ajudam a distinguir contribuições, sem misturar trajetórias."
          }
        },
        {
          "speaker": "zambeto",
          "pt": "Um nome recuperado precisa do trabalho que o acompanha. Dizer quem fez o quê também é parte do reparo.",
          "en": {
            "6": "A recovered name needs the work that goes with it. Saying who did what is also part of the repair.",
            "7": "A recovered name needs the work that goes with it. Saying who did what is also part of the repair.",
            "8": "A recovered name needs the work that goes with it. Saying who did what is also part of the repair."
          },
          "ptByGrade": {
            "6": "Um nome recuperado precisa do trabalho que o acompanha. Dizer quem fez o quê também é parte do reparo.",
            "7": "Um nome recuperado precisa do trabalho que o acompanha. Dizer quem fez o quê também é parte do reparo.",
            "8": "Um nome recuperado precisa do trabalho que o acompanha. Dizer quem fez o quê também é parte do reparo."
          }
        }
      ],
      "resolution": [
        {
          "speaker": "scientist",
          "pt": "A ficha voltou a mostrar cálculo, teste e registro das tentativas. A equipe conferiu as funções, inclusive as etapas que não deram certo.",
          "en": {
            "6": "The record shows calculations, tests and recorded attempts again. The team checked the roles, including the stages that failed.",
            "7": "The record shows calculations, tests and recorded attempts again. The team checked the roles, including the stages that failed.",
            "8": "The record shows calculations, tests and recorded attempts again. The team checked the roles, including the stages that failed."
          },
          "ptByGrade": {
            "6": "A ficha voltou a mostrar cálculo, teste e registro das tentativas. A equipe conferiu as funções, inclusive as etapas que não deram certo.",
            "7": "A ficha voltou a mostrar cálculo, teste e registro das tentativas. A equipe conferiu as funções, inclusive as etapas que não deram certo.",
            "8": "A ficha voltou a mostrar cálculo, teste e registro das tentativas. A equipe conferiu as funções, inclusive as etapas que não deram certo."
          }
        },
        {
          "speaker": "zambeto",
          "pt": "Ravi recebeu um aviso recortado. A próxima pista está no que ficou fora da imagem.",
          "en": {
            "6": "Ravi received a cropped notice. The next clue is in what the image left out.",
            "7": "Ravi received a cropped notice. The next clue is in what the image left out.",
            "8": "Ravi received a cropped notice. The next clue is in what the image left out."
          },
          "ptByGrade": {
            "6": "Ravi recebeu um aviso recortado. A próxima pista está no que ficou fora da imagem.",
            "7": "Ravi recebeu um aviso recortado. A próxima pista está no que ficou fora da imagem.",
            "8": "Ravi recebeu um aviso recortado. A próxima pista está no que ficou fora da imagem."
          }
        }
      ],
      "npcs": [
        {
          "character": "scientist",
          "name": "Dra. Luma — bancada do laboratório",
          "lines": [
            {
              "speaker": "scientist",
              "pt": "A cópia preservou meus cálculos e apagou as outras etapas. Precisamos recuperar o trabalho específico de Caio e Luca.",
              "en": {
                "6": "The copy kept my calculations and erased the other stages. We need to recover Caio’s and Luca’s specific work.",
                "7": "The copy kept my calculations and erased the other stages. We need to recover Caio’s and Luca’s specific work.",
                "8": "The copy kept my calculations and erased the other stages. We need to recover Caio’s and Luca’s specific work."
              },
              "ptByGrade": {
                "6": "A cópia preservou meus cálculos e apagou as outras etapas. Precisamos recuperar o trabalho específico de Caio e Luca.",
                "7": "A cópia preservou meus cálculos e apagou as outras etapas. Precisamos recuperar o trabalho específico de Caio e Luca.",
                "8": "A cópia preservou meus cálculos e apagou as outras etapas. Precisamos recuperar o trabalho específico de Caio e Luca."
              }
            },
            {
              "speaker": "scientist",
              "en": {
                "6": "Read all three documents in each folder.",
                "7": "The correct name matches the whole folder, not one familiar word.",
                "8": "Compare all three document summaries before choosing an attribution; a familiar word alone is weaker evidence."
              },
              "pt": "O nome correto corresponde à pasta inteira, não a uma palavra familiar.",
              "ptByGrade": {
                "6": "Leia os três documentos de cada pasta.",
                "7": "O nome correto corresponde à pasta inteira, não a uma palavra familiar.",
                "8": "Compare os três resumos de documentos antes de escolher uma atribuição; uma palavra familiar sozinha é uma evidência mais fraca."
              }
            },
            {
              "speaker": "scientist",
              "en": "I will rebuild the list of contributions from the notebook. Check which conclusion each document actually supports.",
              "pt": "Vou reconstruir a lista de contribuições a partir do caderno. Confira qual conclusão cada documento realmente sustenta."
            }
          ],
          "choice": {
            "prompt": "Como você vai revisar as etiquetas?",
            "options": [
              {
                "label": "Conferir as três pistas de cada pasta",
                "flag": "c3_compare_documents",
                "reply": {
                  "speaker": "scientist",
                  "en": {
                    "6": "Three clues. One supported match.",
                    "7": "I grouped the three summaries for your comparison.",
                    "8": "Grouping the summaries helps you compare their support for a specific conclusion."
                  },
                  "pt": "Agrupei os três resumos para sua comparação.",
                  "ptByGrade": {
                    "6": "Três pistas. Uma correspondência sustentada.",
                    "7": "Agrupei os três resumos para sua comparação.",
                    "8": "Agrupar os resumos ajuda a comparar o apoio que oferecem a uma conclusão específica."
                  }
                }
              },
              {
                "label": "Explicar por que a atribuição é sustentada",
                "flag": "c3_explain_attribution",
                "reply": {
                  "speaker": "scientist",
                  "en": {
                    "6": "A name needs a reason.",
                    "7": "We will add a short explanation beside each name.",
                    "8": "A short explanation makes the connection between record and attribution visible to other readers."
                  },
                  "pt": "Vamos acrescentar uma explicação curta ao lado de cada nome.",
                  "ptByGrade": {
                    "6": "Um nome precisa de um motivo.",
                    "7": "Vamos acrescentar uma explicação curta ao lado de cada nome.",
                    "8": "Uma explicação curta torna visível aos outros leitores a ligação entre o registro e a atribuição."
                  }
                }
              }
            ]
          },
          "repeat": {
            "speaker": "scientist",
            "en": "The notebook has three signatures. Compare all three summaries before assigning the work to anyone.",
            "pt": "O caderno tem três assinaturas. Compare os três resumos antes de atribuir o trabalho a alguém."
          },
          "completedRepeat": {
            "speaker": "scientist",
            "en": "The revised notebook keeps the team’s names and roles together. We can explain who calculated, tested and reviewed the project.",
            "pt": "O caderno revisado mantém juntos os nomes e as funções da equipe. Podemos explicar quem calculou, testou e revisou o projeto."
          }
        },
        {
          "character": "librarian",
          "name": "Davi — arquivo de autoria",
          "lines": [
            {
              "speaker": "librarian",
              "pt": "Carolina escreveu literatura; Johnson trabalhou com matemática; Rebouças, com engenharia. As pistas precisam conservar essas diferenças.",
              "en": {
                "6": "Carolina wrote literature; Johnson worked with mathematics; Rebouças worked with engineering. The clues need to preserve those differences.",
                "7": "Carolina wrote literature; Johnson worked with mathematics; Rebouças worked with engineering. The clues need to preserve those differences.",
                "8": "Carolina wrote literature; Johnson worked with mathematics; Rebouças worked with engineering. The clues need to preserve those differences."
              },
              "ptByGrade": {
                "6": "Carolina escreveu literatura; Johnson trabalhou com matemática; Rebouças, com engenharia. As pistas precisam conservar essas diferenças.",
                "7": "Carolina escreveu literatura; Johnson trabalhou com matemática; Rebouças, com engenharia. As pistas precisam conservar essas diferenças.",
                "8": "Carolina escreveu literatura; Johnson trabalhou com matemática; Rebouças, com engenharia. As pistas precisam conservar essas diferenças."
              }
            },
            {
              "speaker": "librarian",
              "en": {
                "6": "These cards are summaries, not quotations.",
                "7": "We wrote the cards from institutional sources.",
                "8": "The cards summarise institutional sources; they do not put invented words into historical people’s mouths."
              },
              "pt": "Escrevemos os cartões a partir de fontes institucionais.",
              "ptByGrade": {
                "6": "Estes cartões são resumos, não citações.",
                "7": "Escrevemos os cartões a partir de fontes institucionais.",
                "8": "Os cartões resumem fontes institucionais; não colocam palavras inventadas na boca de pessoas históricas."
              }
            },
            {
              "speaker": "librarian",
              "en": "I will compare the library cards with the institutional biographies. Use the whole folder to decide whose work is described.",
              "pt": "Vou comparar as fichas da biblioteca com as biografias institucionais. Use a pasta inteira para decidir de quem é o trabalho descrito."
            }
          ],
          "choice": {
            "prompt": "O que destacar na exposição revisada?",
            "options": [
              {
                "label": "Diferentes formas de conhecimento",
                "flag": "c3_many_knowledge",
                "reply": {
                  "speaker": "librarian",
                  "en": {
                    "6": "Books and calculations both matter.",
                    "7": "We will connect books, calculations and engineering plans.",
                    "8": "The display will connect different forms of knowledge while keeping their contributions distinct."
                  },
                  "pt": "Vamos conectar livros, cálculos e projetos de engenharia.",
                  "ptByGrade": {
                    "6": "Livros e cálculos são importantes.",
                    "7": "Vamos conectar livros, cálculos e projetos de engenharia.",
                    "8": "A exposição vai conectar formas diferentes de conhecimento, mantendo distintas suas contribuições."
                  }
                }
              },
              {
                "label": "Autoria acompanhada de fonte",
                "flag": "c3_traceable_credit",
                "reply": {
                  "speaker": "librarian",
                  "en": {
                    "6": "Every name has a source.",
                    "7": "We will show the source beside each profile.",
                    "8": "Readers can trace the attribution to a source instead of accepting a label simply because it looks official."
                  },
                  "pt": "Vamos mostrar a fonte ao lado de cada perfil.",
                  "ptByGrade": {
                    "6": "Cada nome tem uma fonte.",
                    "7": "Vamos mostrar a fonte ao lado de cada perfil.",
                    "8": "Os leitores podem rastrear a atribuição até uma fonte, em vez de aceitar uma etiqueta só porque ela parece oficial."
                  }
                }
              }
            ]
          },
          "repeat": {
            "speaker": "librarian",
            "en": "A book, an engineering project and a flight calculation need different descriptions. Check the role on each card.",
            "pt": "Um livro, um projeto de engenharia e um cálculo de voo precisam de descrições diferentes. Confira a função em cada ficha."
          },
          "completedRepeat": {
            "speaker": "librarian",
            "en": "The corrected cards are available in the library. You can read about another writer or return to the authorship workshop.",
            "pt": "As fichas corrigidas estão disponíveis na biblioteca. Você pode ler sobre outra escritora ou voltar à oficina de autoria."
          }
        }
      ],
      "clues": [
        {
          "id": "c3_johnson",
          "title": "Katherine Johnson — matemática",
          "en": {
            "6": "This card is about Katherine Johnson and space maths.",
            "7": "Katherine Johnson checked the flight calculations for John Glenn’s orbital mission in 1962.",
            "8": "Although electronic computers calculated the orbit, Katherine Johnson checked their results before John Glenn’s 1962 flight."
          },
          "pt": "Katherine Johnson conferiu os cálculos de voo para a missão orbital de John Glenn em 1962.",
          "source": "johnson_nasa",
          "word": "mathematics",
          "icon": "star",
          "ptByGrade": {
            "6": "Este cartão é sobre Katherine Johnson e matemática espacial.",
            "7": "Katherine Johnson conferiu os cálculos de voo para a missão orbital de John Glenn em 1962.",
            "8": "Embora computadores eletrônicos tenham calculado a órbita, Katherine Johnson conferiu seus resultados antes do voo de John Glenn em 1962."
          }
        },
        {
          "id": "c3_carolina",
          "title": "Carolina Maria de Jesus — escritora",
          "en": {
            "6": "This card shows a writer and her book, published in 1960.",
            "7": "Carolina Maria de Jesus wrote Quarto de despejo, published in 1960.",
            "8": "Carolina Maria de Jesus’s Quarto de despejo was published in 1960; her literary work deserves accurate authorship."
          },
          "pt": "Carolina Maria de Jesus escreveu Quarto de despejo, publicado em 1960.",
          "source": "carolina_an",
          "word": "writer",
          "icon": "book",
          "ptByGrade": {
            "6": "Este cartão mostra uma escritora e seu livro, publicado em 1960.",
            "7": "Carolina Maria de Jesus escreveu Quarto de despejo, publicado em 1960.",
            "8": "Quarto de despejo, de Carolina Maria de Jesus, foi publicado em 1960; seu trabalho literário merece atribuição precisa de autoria."
          }
        },
        {
          "id": "c3_reboucas",
          "title": "André Rebouças — engenheiro",
          "en": {
            "6": "This card shows an engineer and his public work.",
            "7": "André Rebouças worked on port projects and took part in the abolitionist movement.",
            "8": "André Rebouças combined engineering work with abolitionist activity and argued for conditions for life after freedom."
          },
          "pt": "André Rebouças trabalhou em projetos portuários e participou do movimento abolicionista.",
          "source": "reboucas_an",
          "word": "engineer",
          "icon": "tool",
          "ptByGrade": {
            "6": "Este cartão mostra um engenheiro e seu trabalho público.",
            "7": "André Rebouças trabalhou em projetos portuários e participou do movimento abolicionista.",
            "8": "André Rebouças combinou trabalho de engenharia com atuação abolicionista e defendeu condições para a vida depois da liberdade."
          }
        }
      ],
      "takeaway": "Reconhecer contribuições exige relacionar nomes, trabalhos e fontes. História da ciência também envolve equipes e diferentes conhecimentos.",
      "objective": "Inspecione as três fichas, compare as pastas do laboratório e devolva os créditos corretos."
    },
    {
      "id": 4,
      "title": "The Bias Network",
      "name": "Rede sob Investigação",
      "subtitle": "O post corre. O contexto precisa acompanhar.",
      "color": "#9AABFF",
      "minigame": "bias",
      "boss": {
        "id": "clickbait",
        "name": "Eco do Recorte",
        "tip": "Obscurece leituras. Selo de Proveniência impede o efeito; Quebra do Apagamento o remove.",
        "logic": "Ravi recebeu uma imagem sem data; Bia encontrou a versão completa. A Ordem tenta fazer uma correção parecer censura e uma montagem parecer prova."
      },
      "intro": [
        {
          "speaker": "journalist",
          "pt": "O aviso parece anunciar que a biblioteca está fechada hoje. Bia encontrou a folha completa: o fechamento era antigo e temporário.",
          "en": {
            "6": "The notice seems to say that the library is closed today. Bia found the full sheet: the closure was old and temporary.",
            "7": "The notice seems to say that the library is closed today. Bia found the full sheet: the closure was old and temporary.",
            "8": "The notice seems to say that the library is closed today. Bia found the full sheet: the closure was old and temporary."
          },
          "ptByGrade": {
            "6": "O aviso parece anunciar que a biblioteca está fechada hoje. Bia encontrou a folha completa: o fechamento era antigo e temporário.",
            "7": "O aviso parece anunciar que a biblioteca está fechada hoje. Bia encontrou a folha completa: o fechamento era antigo e temporário.",
            "8": "O aviso parece anunciar que a biblioteca está fechada hoje. Bia encontrou a folha completa: o fechamento era antigo e temporário."
          }
        },
        {
          "speaker": "historiograph",
          "pt": "A borda cortada levava data, lugar e autoria. Compare versões e procure a reabertura antes de escolher a manchete.",
          "en": {
            "6": "The cropped edge carried the date, place and author. Compare versions and look for the reopening before choosing the headline.",
            "7": "The cropped edge carried the date, place and author. Compare versions and look for the reopening before choosing the headline.",
            "8": "The cropped edge carried the date, place and author. Compare versions and look for the reopening before choosing the headline."
          },
          "ptByGrade": {
            "6": "A borda cortada levava data, lugar e autoria. Compare versões e procure a reabertura antes de escolher a manchete.",
            "7": "A borda cortada levava data, lugar e autoria. Compare versões e procure a reabertura antes de escolher a manchete.",
            "8": "A borda cortada levava data, lugar e autoria. Compare versões e procure a reabertura antes de escolher a manchete."
          }
        },
        {
          "speaker": "zambeto",
          "pt": "Corrigir o contexto não permite adivinhar a intenção de cada pessoa. A responsabilidade precisa de suas próprias evidências.",
          "en": {
            "6": "Correcting the context does not reveal everyone’s intention. Responsibility needs its own evidence.",
            "7": "Correcting the context does not reveal everyone’s intention. Responsibility needs its own evidence.",
            "8": "Correcting the context does not reveal everyone’s intention. Responsibility needs its own evidence."
          },
          "ptByGrade": {
            "6": "Corrigir o contexto não permite adivinhar a intenção de cada pessoa. A responsabilidade precisa de suas próprias evidências.",
            "7": "Corrigir o contexto não permite adivinhar a intenção de cada pessoa. A responsabilidade precisa de suas próprias evidências.",
            "8": "Corrigir o contexto não permite adivinhar a intenção de cada pessoa. A responsabilidade precisa de suas próprias evidências."
          }
        }
      ],
      "resolution": [
        {
          "speaker": "journalist",
          "pt": "Publicamos a data do original, a reabertura e a explicação do recorte. A versão anterior continua disponível para comparação.",
          "en": {
            "6": "We published the original date, the reopening and an explanation of the crop. The earlier version remains available for comparison.",
            "7": "We published the original date, the reopening and an explanation of the crop. The earlier version remains available for comparison.",
            "8": "We published the original date, the reopening and an explanation of the crop. The earlier version remains available for comparison."
          },
          "ptByGrade": {
            "6": "Publicamos a data do original, a reabertura e a explicação do recorte. A versão anterior continua disponível para comparação.",
            "7": "Publicamos a data do original, a reabertura e a explicação do recorte. A versão anterior continua disponível para comparação.",
            "8": "Publicamos a data do original, a reabertura e a explicação do recorte. A versão anterior continua disponível para comparação."
          }
        },
        {
          "speaker": "zambeto",
          "pt": "Jo e Tainá vão reunir a comunidade. Uma ata também pode perder contexto quando apaga as propostas e guarda só o resultado.",
          "en": {
            "6": "Jo and Tainá will gather the community. Minutes can also lose context when they erase proposals and keep only the result.",
            "7": "Jo and Tainá will gather the community. Minutes can also lose context when they erase proposals and keep only the result.",
            "8": "Jo and Tainá will gather the community. Minutes can also lose context when they erase proposals and keep only the result."
          },
          "ptByGrade": {
            "6": "Jo e Tainá vão reunir a comunidade. Uma ata também pode perder contexto quando apaga as propostas e guarda só o resultado.",
            "7": "Jo e Tainá vão reunir a comunidade. Uma ata também pode perder contexto quando apaga as propostas e guarda só o resultado.",
            "8": "Jo e Tainá vão reunir a comunidade. Uma ata também pode perder contexto quando apaga as propostas e guarda só o resultado."
          }
        }
      ],
      "npcs": [
        {
          "character": "journalist",
          "name": "Ravi — estação de apuração",
          "lines": [
            {
              "speaker": "journalist",
              "pt": "Bia encontrou a data na folha completa. A biblioteca já reabriu; nossa manchete deve explicar por que o recorte parecia atual.",
              "en": {
                "6": "Bia found the date on the full sheet. The library has reopened; our headline must explain why the crop looked current.",
                "7": "Bia found the date on the full sheet. The library has reopened; our headline must explain why the crop looked current.",
                "8": "Bia found the date on the full sheet. The library has reopened; our headline must explain why the crop looked current."
              },
              "ptByGrade": {
                "6": "Bia encontrou a data na folha completa. A biblioteca já reabriu; nossa manchete deve explicar por que o recorte parecia atual.",
                "7": "Bia encontrou a data na folha completa. A biblioteca já reabriu; nossa manchete deve explicar por que o recorte parecia atual.",
                "8": "Bia encontrou a data na folha completa. A biblioteca já reabriu; nossa manchete deve explicar por que o recorte parecia atual."
              }
            },
            {
              "speaker": "journalist",
              "en": {
                "6": "Ask: who, when, where and why?",
                "7": "Who posted it? When? What was removed?",
                "8": "Ask who produced the post, when it appeared, what context was removed and which evidence supports it."
              },
              "pt": "Quem publicou? Quando? O que foi removido?",
              "ptByGrade": {
                "6": "Pergunte: quem, quando, onde e por quê?",
                "7": "Quem publicou? Quando? O que foi removido?",
                "8": "Pergunte quem produziu o post, quando ele apareceu, que contexto foi removido e quais evidências o sustentam."
              }
            },
            {
              "speaker": "journalist",
              "en": "I will publish the full notice beside the correction. Help me check its author, date and context before it goes out.",
              "pt": "Vou publicar o aviso completo ao lado da correção. Ajude-me a conferir autoria, data e contexto antes da publicação."
            }
          ],
          "choice": {
            "prompt": "Qual recurso acompanhará as correções?",
            "options": [
              {
                "label": "Mostrar fontes e datas",
                "flag": "c4_sources_dates",
                "reply": {
                  "speaker": "journalist",
                  "en": {
                    "6": "Sources and dates stay visible.",
                    "7": "I added source and date fields to the correction cards.",
                    "8": "Visible source and date fields help readers inspect the claim without depending on our authority alone."
                  },
                  "pt": "Acrescentei campos de fonte e data aos cartões de correção.",
                  "ptByGrade": {
                    "6": "Fontes e datas continuam visíveis.",
                    "7": "Acrescentei campos de fonte e data aos cartões de correção.",
                    "8": "Campos visíveis de fonte e data ajudam os leitores a examinar a afirmação sem depender apenas de nossa autoridade."
                  }
                }
              },
              {
                "label": "Explicar o contexto que faltava",
                "flag": "c4_restore_context",
                "reply": {
                  "speaker": "journalist",
                  "en": {
                    "6": "The full context is here.",
                    "7": "I added a short note about the missing context.",
                    "8": "The note explains why the removed context changes the claim, while preserving the original record for review."
                  },
                  "pt": "Acrescentei uma nota curta sobre o contexto ausente.",
                  "ptByGrade": {
                    "6": "O contexto completo está aqui.",
                    "7": "Acrescentei uma nota curta sobre o contexto ausente.",
                    "8": "A nota explica por que o contexto removido muda a afirmação, preservando o registro original para revisão."
                  }
                }
              }
            ]
          },
          "repeat": {
            "speaker": "journalist",
            "en": "Look at the date on the complete notice. The cropped image hid it, so the headline cannot be checked on its own.",
            "pt": "Veja a data no aviso completo. A imagem recortada a escondeu, por isso a manchete não pode ser conferida sozinha."
          },
          "completedRepeat": {
            "speaker": "journalist",
            "en": "The correction is published with a visible review history. Readers can send a reply if they find another missing detail.",
            "pt": "A correção está publicada com um histórico de revisão visível. Os leitores podem enviar uma resposta se encontrarem outro detalhe que falta."
          }
        },
        {
          "character": "student",
          "name": "Bia — clube de estudantes",
          "lines": [
            {
              "speaker": "student",
              "pt": "O caso do clube tem uma regra de exclusão racial. A estudante precisa de apoio, e a escola precisa mudar a prática, além de apagar o anúncio.",
              "en": {
                "6": "The club case has a rule of racial exclusion. The student needs support, and the school needs to change the practice as well as remove the notice.",
                "7": "The club case has a rule of racial exclusion. The student needs support, and the school needs to change the practice as well as remove the notice.",
                "8": "The club case has a rule of racial exclusion. The student needs support, and the school needs to change the practice as well as remove the notice."
              },
              "ptByGrade": {
                "6": "O caso do clube tem uma regra de exclusão racial. A estudante precisa de apoio, e a escola precisa mudar a prática, além de apagar o anúncio.",
                "7": "O caso do clube tem uma regra de exclusão racial. A estudante precisa de apoio, e a escola precisa mudar a prática, além de apagar o anúncio.",
                "8": "O caso do clube tem uma regra de exclusão racial. A estudante precisa de apoio, e a escola precisa mudar a prática, além de apagar o anúncio."
              }
            },
            {
              "speaker": "student",
              "en": {
                "6": "We do not need to share personal stories here.",
                "7": "We can discuss the fictional cases without exposing classmates.",
                "8": "We can analyse these fictional records without asking anyone to prove or recount a personal experience."
              },
              "pt": "Podemos discutir os casos fictícios sem expor colegas.",
              "ptByGrade": {
                "6": "Não precisamos compartilhar histórias pessoais aqui.",
                "7": "Podemos discutir os casos fictícios sem expor colegas.",
                "8": "Podemos analisar estes registros fictícios sem pedir a ninguém que prove ou conte uma experiência pessoal."
              }
            },
            {
              "speaker": "student",
              "en": "I will take the corrected club rule back to the students. We need support for the excluded student and a fair admission rule.",
              "pt": "Vou levar a regra corrigida do clube de volta aos estudantes. Precisamos apoiar a estudante excluída e ter uma regra justa de admissão."
            }
          ],
          "choice": {
            "prompt": "Como o clube vai encaminhar o caso?",
            "options": [
              {
                "label": "Acolher a estudante e envolver a escola",
                "flag": "c4_support_student",
                "reply": {
                  "speaker": "student",
                  "en": {
                    "6": "Support first. A trusted adult can help.",
                    "7": "We will support the student and involve a trusted school adult.",
                    "8": "Support and responsible adult involvement can help address the discriminatory rule without exposing the student online."
                  },
                  "pt": "Vamos apoiar a estudante e envolver um adulto de confiança da escola.",
                  "ptByGrade": {
                    "6": "Apoio primeiro. Um adulto de confiança pode ajudar.",
                    "7": "Vamos apoiar a estudante e envolver um adulto de confiança da escola.",
                    "8": "Apoio e participação responsável de adultos podem ajudar a enfrentar a regra discriminatória sem expor a estudante online."
                  }
                }
              },
              {
                "label": "Registrar a regra e pedir sua revisão",
                "flag": "c4_review_rule",
                "reply": {
                  "speaker": "student",
                  "en": {
                    "6": "We save the rule and ask for change.",
                    "7": "We will preserve the record and request a review with adult support.",
                    "8": "Preserving the record helps a supported request for review; responsibility should not fall only on the excluded student."
                  },
                  "pt": "Vamos preservar o registro e pedir uma revisão com apoio de adultos.",
                  "ptByGrade": {
                    "6": "Guardamos a regra e pedimos mudança.",
                    "7": "Vamos preservar o registro e pedir uma revisão com apoio de adultos.",
                    "8": "Preservar o registro ajuda a pedir uma revisão com apoio; a responsabilidade não deve recair apenas sobre a estudante excluída."
                  }
                }
              }
            ]
          },
          "repeat": {
            "speaker": "student",
            "en": "The full notice is our comparison copy. Keep personal details out of the public correction.",
            "pt": "O aviso completo é nossa cópia de comparação. Mantenha os dados pessoais fora da correção pública."
          },
          "completedRepeat": {
            "speaker": "student",
            "en": "The students have the revised rule. I kept the original notice so we can explain how the correction was made.",
            "pt": "Os estudantes estão com a regra revisada. Guardei o aviso original para podermos explicar como a correção foi feita."
          }
        }
      ],
      "clues": [
        {
          "id": "c4_racism",
          "title": "Direitos: discriminação racial",
          "en": {
            "6": "A race-based exclusion denies fair access.",
            "7": "The fictional club excluded a student because of skin colour: this is racial discrimination.",
            "8": "Race-based exclusion is discriminatory; it differs from a disagreement about taste and requires a response to denied access."
          },
          "pt": "O clube fictício excluiu uma estudante por causa da cor da pele: isso é discriminação racial.",
          "source": "racism_unicef",
          "word": "rights",
          "icon": "shield",
          "ptByGrade": {
            "6": "Excluir por raça nega acesso justo.",
            "7": "O clube fictício excluiu uma estudante por causa da cor da pele: isso é discriminação racial.",
            "8": "A exclusão por raça é discriminatória; é diferente de uma divergência de gosto e exige resposta ao acesso negado."
          }
        },
        {
          "id": "c4_stereotype",
          "title": "Pista: cuidado com generalizações",
          "en": {
            "6": "One person is not a whole people.",
            "7": "A post claimed that every Indigenous people lived in the same way.",
            "8": "The post treats diverse peoples as identical; different voices and contemporary information challenge its stereotype."
          },
          "pt": "Um post afirmou que todos os povos indígenas viviam da mesma maneira.",
          "source": "indigenous_ibge",
          "word": "stereotype",
          "icon": "eye",
          "ptByGrade": {
            "6": "Uma pessoa não é um povo inteiro.",
            "7": "Um post afirmou que todos os povos indígenas viviam da mesma maneira.",
            "8": "O post trata povos diversos como idênticos; diferentes vozes e informações atuais questionam seu estereótipo."
          }
        },
        {
          "id": "c4_context",
          "title": "Apuração: a data foi cortada",
          "en": {
            "6": "The old library maintenance notice lost its date, place and author. The full sheet and reopening notice restore the context; they do not reveal the sender’s intention on their own.",
            "7": "The old library maintenance notice lost its date, place and author. The full sheet and reopening notice restore the context; they do not reveal the sender’s intention on their own.",
            "8": "The old library maintenance notice lost its date, place and author. The full sheet and reopening notice restore the context; they do not reveal the sender’s intention on their own."
          },
          "pt": "O aviso antigo de manutenção da biblioteca perdeu data, lugar e autoria. A folha completa e o comunicado de reabertura corrigem o contexto; não revelam sozinhos a intenção de quem compartilhou.",
          "source": "media_unesco",
          "word": "context",
          "icon": "search",
          "ptByGrade": {
            "6": "O aviso antigo de manutenção da biblioteca perdeu data, lugar e autoria. A folha completa e o comunicado de reabertura corrigem o contexto; não revelam sozinhos a intenção de quem compartilhou.",
            "7": "O aviso antigo de manutenção da biblioteca perdeu data, lugar e autoria. A folha completa e o comunicado de reabertura corrigem o contexto; não revelam sozinhos a intenção de quem compartilhou.",
            "8": "O aviso antigo de manutenção da biblioteca perdeu data, lugar e autoria. A folha completa e o comunicado de reabertura corrigem o contexto; não revelam sozinhos a intenção de quem compartilhou."
          }
        }
      ],
      "takeaway": "Investigue a afirmação e seu efeito: discriminação, estereótipo, informação incorreta e opinião não são categorias equivalentes.",
      "objective": "Converse na rede, reúna os três registros e corrija quatro posts com contexto e apoio às pessoas."
    },
    {
      "id": 5,
      "title": "One City, Many Voices",
      "name": "Uma Cidade, Muitas Vozes",
      "subtitle": "Participar não deveria exigir atravessar barreiras.",
      "color": "#74D59D",
      "minigame": "city",
      "boss": {
        "id": "wall",
        "name": "Barreira do Silêncio",
        "tip": "Alterna golpes e barreiras. Contraprova e Luz da Vigília desfazem sua proteção.",
        "logic": "Jo percebe que a Ordem não apagou apenas documentos: fechou caminhos de participação. Tainá quer guardar histórias orais com consentimento e espaço para diferenças."
      },
      "intro": [
        {
          "speaker": "resident",
          "pt": "A cópia da ata apagou os pedidos. Dora precisa de horário à noite; Luan, depois da aula; Vitor, de passagem livre. Vamos ouvir as prioridades.",
          "en": {
            "6": "The copied minutes erased the requests. Dora needs an evening time, Luan needs time after class and Vitor needs a clear route. Let’s hear the priorities.",
            "7": "The copied minutes erased the requests. Dora needs an evening time, Luan needs time after class and Vitor needs a clear route. Let’s hear the priorities.",
            "8": "The copied minutes erased the requests. Dora needs an evening time, Luan needs time after class and Vitor needs a clear route. Let’s hear the priorities."
          },
          "ptByGrade": {
            "6": "A cópia da ata apagou os pedidos. Dora precisa de horário à noite; Luan, depois da aula; Vitor, de passagem livre. Vamos ouvir as prioridades.",
            "7": "A cópia da ata apagou os pedidos. Dora precisa de horário à noite; Luan, depois da aula; Vitor, de passagem livre. Vamos ouvir as prioridades.",
            "8": "A cópia da ata apagou os pedidos. Dora precisa de horário à noite; Luan, depois da aula; Vitor, de passagem livre. Vamos ouvir as prioridades."
          }
        },
        {
          "speaker": "historiograph",
          "pt": "O registro original preserva as três propostas. Um plano precisa explicar o que atende, o que ainda falta e quem vai acompanhar.",
          "en": {
            "6": "The original record preserves all three proposals. A plan needs to explain what it addresses, what remains and who will follow up.",
            "7": "The original record preserves all three proposals. A plan needs to explain what it addresses, what remains and who will follow up.",
            "8": "The original record preserves all three proposals. A plan needs to explain what it addresses, what remains and who will follow up."
          },
          "ptByGrade": {
            "6": "O registro original preserva as três propostas. Um plano precisa explicar o que atende, o que ainda falta e quem vai acompanhar.",
            "7": "O registro original preserva as três propostas. Um plano precisa explicar o que atende, o que ainda falta e quem vai acompanhar.",
            "8": "O registro original preserva as três propostas. Um plano precisa explicar o que atende, o que ainda falta e quem vai acompanhar."
          }
        },
        {
          "speaker": "zambeto",
          "pt": "Escutar inclui permitir formas diferentes de contribuir. Nenhuma voz recebe o direito de substituir todas as outras.",
          "en": {
            "6": "Listening includes allowing different ways to contribute. No voice gains the right to replace every other voice.",
            "7": "Listening includes allowing different ways to contribute. No voice gains the right to replace every other voice.",
            "8": "Listening includes allowing different ways to contribute. No voice gains the right to replace every other voice."
          },
          "ptByGrade": {
            "6": "Escutar inclui permitir formas diferentes de contribuir. Nenhuma voz recebe o direito de substituir todas as outras.",
            "7": "Escutar inclui permitir formas diferentes de contribuir. Nenhuma voz recebe o direito de substituir todas as outras.",
            "8": "Escutar inclui permitir formas diferentes de contribuir. Nenhuma voz recebe o direito de substituir todas as outras."
          }
        }
      ],
      "resolution": [
        {
          "speaker": "resident",
          "pt": "A ata preserva as propostas, a decisão e as pendências. A escola recebe contribuições, e a praça tem um ponto de consulta.",
          "en": {
            "6": "The minutes preserve proposals, decisions and unresolved tasks. The school receives contributions, and the square has a consultation point.",
            "7": "The minutes preserve proposals, decisions and unresolved tasks. The school receives contributions, and the square has a consultation point.",
            "8": "The minutes preserve proposals, decisions and unresolved tasks. The school receives contributions, and the square has a consultation point."
          },
          "ptByGrade": {
            "6": "A ata preserva as propostas, a decisão e as pendências. A escola recebe contribuições, e a praça tem um ponto de consulta.",
            "7": "A ata preserva as propostas, a decisão e as pendências. A escola recebe contribuições, e a praça tem um ponto de consulta.",
            "8": "A ata preserva as propostas, a decisão e as pendências. A escola recebe contribuições, e a praça tem um ponto de consulta."
          }
        },
        {
          "speaker": "zambeto",
          "pt": "O Curador da Versão Única quer fechar o Arquivo Central a qualquer revisão. Leve os critérios que a comunidade construiu.",
          "en": {
            "6": "The Curator of the Single Version wants to close the Central Archive to all review. Take the criteria the community built.",
            "7": "The Curator of the Single Version wants to close the Central Archive to all review. Take the criteria the community built.",
            "8": "The Curator of the Single Version wants to close the Central Archive to all review. Take the criteria the community built."
          },
          "ptByGrade": {
            "6": "O Curador da Versão Única quer fechar o Arquivo Central a qualquer revisão. Leve os critérios que a comunidade construiu.",
            "7": "O Curador da Versão Única quer fechar o Arquivo Central a qualquer revisão. Leve os critérios que a comunidade construiu.",
            "8": "O Curador da Versão Única quer fechar o Arquivo Central a qualquer revisão. Leve os critérios que a comunidade construiu."
          }
        }
      ],
      "npcs": [
        {
          "character": "resident",
          "name": "Jo — centro comunitário",
          "lines": [
            {
              "speaker": "resident",
              "pt": "Dora, Luan e Vitor trouxeram prioridades diferentes. O orçamento precisa responder aos pedidos, não apenas ao projeto mais bonito.",
              "en": {
                "6": "Dora, Luan and Vitor brought different priorities. The budget needs to respond to their requests, not only to the most attractive project.",
                "7": "Dora, Luan and Vitor brought different priorities. The budget needs to respond to their requests, not only to the most attractive project.",
                "8": "Dora, Luan and Vitor brought different priorities. The budget needs to respond to their requests, not only to the most attractive project."
              },
              "ptByGrade": {
                "6": "Dora, Luan e Vitor trouxeram prioridades diferentes. O orçamento precisa responder aos pedidos, não apenas ao projeto mais bonito.",
                "7": "Dora, Luan e Vitor trouxeram prioridades diferentes. O orçamento precisa responder aos pedidos, não apenas ao projeto mais bonito.",
                "8": "Dora, Luan e Vitor trouxeram prioridades diferentes. O orçamento precisa responder aos pedidos, não apenas ao projeto mais bonito."
              }
            },
            {
              "speaker": "resident",
              "en": {
                "6": "Ask us before choosing.",
                "7": "We want to help choose and review the projects.",
                "8": "Residents need a voice in priorities and review; the city should not treat them only as recipients of help."
              },
              "pt": "Queremos ajudar a escolher e revisar os projetos.",
              "ptByGrade": {
                "6": "Pergunte a nós antes de escolher.",
                "7": "Queremos ajudar a escolher e revisar os projetos.",
                "8": "Moradores precisam participar das prioridades e da revisão; a cidade não deve tratá-los apenas como quem recebe ajuda."
              }
            },
            {
              "speaker": "resident",
              "en": "I want residents to choose the priorities and review the results. Compare their requests before spending the project budget.",
              "pt": "Quero que os moradores escolham as prioridades e revisem os resultados. Compare seus pedidos antes de gastar o orçamento do projeto."
            }
          ],
          "choice": {
            "prompt": "Como a comunidade vai acompanhar os projetos?",
            "options": [
              {
                "label": "Realizar uma roda de avaliação",
                "flag": "c5_feedback_circle",
                "reply": {
                  "speaker": "resident",
                  "en": {
                    "6": "We meet and share feedback.",
                    "7": "We will meet to discuss access after the first projects open.",
                    "8": "An accessible review meeting can show who benefited and which barriers remain."
                  },
                  "pt": "Vamos nos reunir para discutir o acesso depois que os primeiros projetos abrirem.",
                  "ptByGrade": {
                    "6": "Nós nos reunimos e compartilhamos opiniões.",
                    "7": "Vamos nos reunir para discutir o acesso depois que os primeiros projetos abrirem.",
                    "8": "Uma reunião de avaliação acessível pode mostrar quem se beneficiou e quais barreiras permanecem."
                  }
                }
              },
              {
                "label": "Criar um registro público de necessidades",
                "flag": "c5_public_needs",
                "reply": {
                  "speaker": "resident",
                  "en": {
                    "6": "We record needs and next steps.",
                    "7": "We will list needs, priorities and follow-up dates.",
                    "8": "A public record can make unfinished needs and follow-up dates visible, with personal information protected."
                  },
                  "pt": "Vamos listar necessidades, prioridades e datas de acompanhamento.",
                  "ptByGrade": {
                    "6": "Registramos necessidades e próximos passos.",
                    "7": "Vamos listar necessidades, prioridades e datas de acompanhamento.",
                    "8": "Um registro público pode tornar visíveis as necessidades não atendidas e as datas de acompanhamento, com os dados pessoais protegidos."
                  }
                }
              }
            ]
          },
          "repeat": {
            "speaker": "resident",
            "en": "Our proposals need to fit the budget. Check which barriers each project removes and who can use it.",
            "pt": "Nossas propostas precisam caber no orçamento. Confira quais barreiras cada projeto remove e quem pode utilizá-lo."
          },
          "completedRepeat": {
            "speaker": "resident",
            "en": "The consultation point is open. Residents will compare the results at the next meeting and can change the priorities.",
            "pt": "O ponto de consulta está aberto. Os moradores vão comparar os resultados na próxima reunião e podem mudar as prioridades."
          }
        },
        {
          "character": "taina",
          "name": "Tainá — oficina de memória",
          "lines": [
            {
              "speaker": "taina",
              "pt": "Minha experiência pode entrar com contexto e autorização. Não é uma fala por todos os povos indígenas.",
              "en": {
                "6": "My experience can be included with context and permission. It is not a statement for all Indigenous peoples.",
                "7": "My experience can be included with context and permission. It is not a statement for all Indigenous peoples.",
                "8": "My experience can be included with context and permission. It is not a statement for all Indigenous peoples."
              },
              "ptByGrade": {
                "6": "Minha experiência pode entrar com contexto e autorização. Não é uma fala por todos os povos indígenas.",
                "7": "Minha experiência pode entrar com contexto e autorização. Não é uma fala por todos os povos indígenas.",
                "8": "Minha experiência pode entrar com contexto e autorização. Não é uma fala por todos os povos indígenas."
              }
            },
            {
              "speaker": "taina",
              "en": {
                "6": "My story is one story. Ask before recording.",
                "7": "My story does not stand for every people. Ask permission before recording.",
                "8": "I can share my experience, but it does not represent every people; recording and publication need consent."
              },
              "pt": "Minha história não representa todos os povos. Peça autorização antes de gravar.",
              "ptByGrade": {
                "6": "Minha história é uma história. Pergunte antes de gravar.",
                "7": "Minha história não representa todos os povos. Peça autorização antes de gravar.",
                "8": "Posso compartilhar minha experiência, mas ela não representa todos os povos; gravação e publicação precisam de consentimento."
              }
            },
            {
              "speaker": "taina",
              "en": "I will prepare the interview agreements. Ask each person what they allow us to record and publish.",
              "pt": "Vou preparar os acordos das entrevistas. Pergunte a cada pessoa o que ela nos permite registrar e publicar."
            }
          ],
          "choice": {
            "prompt": "Como montar a mostra de memória?",
            "options": [
              {
                "label": "Convidar diferentes pessoas para decidir a mostra",
                "flag": "c5_shared_exhibition",
                "reply": {
                  "speaker": "taina",
                  "en": {
                    "6": "We choose the display together.",
                    "7": "Participants will help choose what the display includes.",
                    "8": "Participants can help decide the display and how they are represented rather than just supplying material."
                  },
                  "pt": "Participantes vão ajudar a escolher o que a exposição inclui.",
                  "ptByGrade": {
                    "6": "Escolhemos a exposição juntos.",
                    "7": "Participantes vão ajudar a escolher o que a exposição inclui.",
                    "8": "Participantes podem ajudar a decidir a exposição e como são representados, em vez de apenas fornecer material."
                  }
                }
              },
              {
                "label": "Pedir autorização e identificar cada relato",
                "flag": "c5_consent_records",
                "reply": {
                  "speaker": "taina",
                  "en": {
                    "6": "Ask first. Credit each speaker.",
                    "7": "We will request permission and identify each account’s speaker.",
                    "8": "Permission and clear attribution preserve the distinction between a personal account and a claim about every community."
                  },
                  "pt": "Vamos pedir autorização e identificar quem contou cada relato.",
                  "ptByGrade": {
                    "6": "Pergunte primeiro. Dê crédito a cada pessoa que fala.",
                    "7": "Vamos pedir autorização e identificar quem contou cada relato.",
                    "8": "Autorização e atribuição clara preservam a distinção entre um relato pessoal e uma afirmação sobre todas as comunidades."
                  }
                }
              }
            ]
          },
          "repeat": {
            "speaker": "taina",
            "en": "Keep the interview agreement beside the recording. Permission to speak is not automatically permission to publish.",
            "pt": "Mantenha o acordo da entrevista ao lado da gravação. Permitir uma conversa não significa permitir automaticamente sua publicação."
          },
          "completedRepeat": {
            "speaker": "taina",
            "en": "The approved stories are in the archive with their recording agreements. Each person can check how their contribution appears.",
            "pt": "As histórias autorizadas estão no arquivo com seus acordos de registro. Cada pessoa pode conferir como sua contribuição aparece."
          }
        }
      ],
      "clues": [
        {
          "id": "c5_indigenous",
          "title": "Presente: muitos povos indígenas",
          "en": {
            "6": "Indigenous peoples have different languages and ways of life.",
            "7": "The census shows Indigenous people living within and outside Indigenous territories.",
            "8": "Contemporary census records show diverse Indigenous peoples, languages and settings; one fictional character cannot represent them all."
          },
          "pt": "O censo mostra pessoas indígenas vivendo dentro e fora de Terras Indígenas.",
          "source": "indigenous_ibge",
          "word": "community",
          "icon": "map",
          "ptByGrade": {
            "6": "Povos indígenas têm línguas e modos de vida diferentes.",
            "7": "O censo mostra pessoas indígenas vivendo dentro e fora de Terras Indígenas.",
            "8": "Registros contemporâneos do censo mostram povos indígenas, línguas e contextos diversos; uma personagem fictícia não pode representar todos eles."
          }
        },
        {
          "id": "c5_access",
          "title": "Mapa ficcional: caminhos de participação",
          "en": {
            "6": "An invitation needs an accessible route.",
            "7": "Residents marked barriers before the city selected projects.",
            "8": "The fictional access map connects residents’ reports to projects; choosing a project is a first step, not proof that every barrier disappeared."
          },
          "pt": "Moradores marcaram barreiras antes de a cidade escolher projetos.",
          "source": "school_unicef",
          "word": "access",
          "icon": "route",
          "ptByGrade": {
            "6": "Um convite precisa de um trajeto acessível.",
            "7": "Moradores marcaram barreiras antes de a cidade escolher projetos.",
            "8": "O mapa fictício de acesso conecta relatos dos moradores a projetos; escolher um projeto é um primeiro passo, não prova de que toda barreira desapareceu."
          }
        },
        {
          "id": "c5_participation",
          "title": "Ata ficcional: decidir e revisar",
          "en": {
            "6": "People help decide and review the plan.",
            "7": "Residents asked to take part in decisions and later reviews.",
            "8": "Community participation helps identify priorities and review practices, while public institutions remain responsible for their actions."
          },
          "pt": "Moradores pediram para participar das decisões e das revisões posteriores.",
          "source": "school_unicef",
          "word": "review",
          "icon": "people",
          "ptByGrade": {
            "6": "As pessoas ajudam a decidir e revisar o plano.",
            "7": "Moradores pediram para participar das decisões e das revisões posteriores.",
            "8": "A participação comunitária ajuda a identificar prioridades e revisar práticas, enquanto as instituições públicas continuam responsáveis por suas ações."
          }
        }
      ],
      "takeaway": "Escuta, acesso e acompanhamento fazem parte da participação. Projetos podem melhorar a cidade sem resolver tudo de uma vez.",
      "objective": "Investigue as barreiras, ouça os moradores e escolha projetos dentro do orçamento, com acompanhamento."
    },
    {
      "id": 6,
      "title": "Reboot the Story",
      "name": "Reinicie a História",
      "subtitle": "O erro está nos dados. E nas decisões sobre eles.",
      "color": "#7145CB",
      "minigame": "final",
      "boss": {
        "id": "bias",
        "name": "Curador da Versão Única",
        "tip": "Repara o aliado mais ferido. Mapa de Vínculos atinge redes de sustentação.",
        "logic": "O Curador da Versão Única tomou o BIAS.EXE como ferramenta. Ele promete um arquivo sem erros porque pretende apagar todas as pessoas que o questionam."
      },
      "intro": [
        {
          "speaker": "nia",
          "pt": "O histórico mostra quem retirou nomes, deslocou legendas e cortou o aviso. O Curador usou BIAS.EXE para esconder as alterações e excluir quem questionava.",
          "en": {
            "6": "The history shows who removed names, moved captions and cropped the notice. The Curator used BIAS.EXE to hide changes and exclude those who questioned them.",
            "7": "The history shows who removed names, moved captions and cropped the notice. The Curator used BIAS.EXE to hide changes and exclude those who questioned them.",
            "8": "The history shows who removed names, moved captions and cropped the notice. The Curator used BIAS.EXE to hide changes and exclude those who questioned them."
          },
          "ptByGrade": {
            "6": "O histórico mostra quem retirou nomes, deslocou legendas e cortou o aviso. O Curador usou BIAS.EXE para esconder as alterações e excluir quem questionava.",
            "7": "O histórico mostra quem retirou nomes, deslocou legendas e cortou o aviso. O Curador usou BIAS.EXE para esconder as alterações e excluir quem questionava.",
            "8": "O histórico mostra quem retirou nomes, deslocou legendas e cortou o aviso. O Curador usou BIAS.EXE para esconder as alterações e excluir quem questionava."
          }
        },
        {
          "speaker": "historiograph",
          "pt": "Também encontrei ausências anteriores ao ataque. Reparar a Rasura não resolve sozinho a seleção incompleta de registros.",
          "en": {
            "6": "I also found gaps that existed before the attack. Repairing the Erasure will not solve the incomplete selection of records on its own.",
            "7": "I also found gaps that existed before the attack. Repairing the Erasure will not solve the incomplete selection of records on its own.",
            "8": "I also found gaps that existed before the attack. Repairing the Erasure will not solve the incomplete selection of records on its own."
          },
          "ptByGrade": {
            "6": "Também encontrei ausências anteriores ao ataque. Reparar a Rasura não resolve sozinho a seleção incompleta de registros.",
            "7": "Também encontrei ausências anteriores ao ataque. Reparar a Rasura não resolve sozinho a seleção incompleta de registros.",
            "8": "Também encontrei ausências anteriores ao ataque. Reparar a Rasura não resolve sozinho a seleção incompleta de registros."
          }
        },
        {
          "speaker": "zambeto",
          "pt": "O arquivo precisa de proteção e de pessoas que possam examiná-lo. Meus ecos são fragmentos desta aventura; não substituem os documentos.",
          "en": {
            "6": "The archive needs protection and people who can examine it. My echoes are fragments of this adventure; they do not replace documents.",
            "7": "The archive needs protection and people who can examine it. My echoes are fragments of this adventure; they do not replace documents.",
            "8": "The archive needs protection and people who can examine it. My echoes are fragments of this adventure; they do not replace documents."
          },
          "ptByGrade": {
            "6": "O arquivo precisa de proteção e de pessoas que possam examiná-lo. Meus ecos são fragmentos desta aventura; não substituem os documentos.",
            "7": "O arquivo precisa de proteção e de pessoas que possam examiná-lo. Meus ecos são fragmentos desta aventura; não substituem os documentos.",
            "8": "O arquivo precisa de proteção e de pessoas que possam examiná-lo. Meus ecos são fragmentos desta aventura; não substituem os documentos."
          }
        }
      ],
      "resolution": [
        {
          "speaker": "nia",
          "pt": "A equipe preservou fontes, versões e responsáveis. As pendências continuam visíveis, com caminhos para pedir revisão. O arquivo voltou para a cidade.",
          "en": {
            "6": "The team preserved sources, versions and responsibilities. Open tasks remain visible, with ways to request review. The archive belongs to the city again.",
            "7": "The team preserved sources, versions and responsibilities. Open tasks remain visible, with ways to request review. The archive belongs to the city again.",
            "8": "The team preserved sources, versions and responsibilities. Open tasks remain visible, with ways to request review. The archive belongs to the city again."
          },
          "ptByGrade": {
            "6": "A equipe preservou fontes, versões e responsáveis. As pendências continuam visíveis, com caminhos para pedir revisão. O arquivo voltou para a cidade.",
            "7": "A equipe preservou fontes, versões e responsáveis. As pendências continuam visíveis, com caminhos para pedir revisão. O arquivo voltou para a cidade.",
            "8": "A equipe preservou fontes, versões e responsáveis. As pendências continuam visíveis, com caminhos para pedir revisão. O arquivo voltou para a cidade."
          }
        },
        {
          "speaker": "zambeto",
          "pt": "Os seis casos agora se ligam sem perder suas diferenças. Há trabalho para amanhã e lugar para outra pergunta.",
          "en": {
            "6": "The six cases now connect without losing their differences. There is work for tomorrow and room for another question.",
            "7": "The six cases now connect without losing their differences. There is work for tomorrow and room for another question.",
            "8": "The six cases now connect without losing their differences. There is work for tomorrow and room for another question."
          },
          "ptByGrade": {
            "6": "Os seis casos agora se ligam sem perder suas diferenças. Há trabalho para amanhã e lugar para outra pergunta.",
            "7": "Os seis casos agora se ligam sem perder suas diferenças. Há trabalho para amanhã e lugar para outra pergunta.",
            "8": "Os seis casos agora se ligam sem perder suas diferenças. Há trabalho para amanhã e lugar para outra pergunta."
          }
        }
      ],
      "npcs": [
        {
          "character": "nia",
          "name": "Nia — núcleo de auditoria",
          "lines": [
            {
              "speaker": "nia",
              "pt": "A consulta ouviu só as ruas perto da praça. Essa amostra não sustenta uma conclusão sobre os trajetos de toda a cidade.",
              "en": {
                "6": "The consultation heard only the streets near the square. That sample does not support a conclusion about routes across the whole city.",
                "7": "The consultation heard only the streets near the square. That sample does not support a conclusion about routes across the whole city.",
                "8": "The consultation heard only the streets near the square. That sample does not support a conclusion about routes across the whole city."
              },
              "ptByGrade": {
                "6": "A consulta ouviu só as ruas perto da praça. Essa amostra não sustenta uma conclusão sobre os trajetos de toda a cidade.",
                "7": "A consulta ouviu só as ruas perto da praça. Essa amostra não sustenta uma conclusão sobre os trajetos de toda a cidade.",
                "8": "A consulta ouviu só as ruas perto da praça. Essa amostra não sustenta uma conclusão sobre os trajetos de toda a cidade."
              }
            },
            {
              "speaker": "nia",
              "en": {
                "6": "We need sources and a review log.",
                "7": "Our repair log records each source and each change.",
                "8": "A traceable repair log lets people inspect the sources, reasons and effects of changes over time."
              },
              "pt": "Nosso registro de correções anota cada fonte e cada mudança.",
              "ptByGrade": {
                "6": "Precisamos de fontes e de um registro de revisão.",
                "7": "Nosso registro de correções anota cada fonte e cada mudança.",
                "8": "Um registro rastreável de correções permite examinar fontes, motivos e efeitos das mudanças ao longo do tempo."
              }
            },
            {
              "speaker": "nia",
              "en": "I will publish the sources and the alteration log. Help me check which neighbourhoods the old collection left out.",
              "pt": "Vou publicar as fontes e o registro de alterações. Ajude-me a conferir quais bairros a coleção antiga deixou de fora."
            }
          ],
          "choice": {
            "prompt": "Como manter a revisão depois do reboot?",
            "options": [
              {
                "label": "Mostrar fontes e manter um registro de mudanças",
                "flag": "c6_audit_log",
                "reply": {
                  "speaker": "nia",
                  "en": {
                    "6": "Sources and changes stay visible.",
                    "7": "We will keep sources and a dated change log.",
                    "8": "A dated change log supports review and makes our choices open to questions."
                  },
                  "pt": "Vamos manter fontes e um registro datado de mudanças.",
                  "ptByGrade": {
                    "6": "Fontes e mudanças continuam visíveis.",
                    "7": "Vamos manter fontes e um registro datado de mudanças.",
                    "8": "Um registro datado de mudanças apoia a revisão e deixa nossas escolhas abertas a perguntas."
                  }
                }
              },
              {
                "label": "Criar um canal acessível para pedir revisão",
                "flag": "c6_review_channel",
                "reply": {
                  "speaker": "nia",
                  "en": {
                    "6": "People can ask for a review.",
                    "7": "We will open an accessible review channel.",
                    "8": "An accessible review channel helps affected people question decisions, while the team remains responsible for responding."
                  },
                  "pt": "Vamos abrir um canal acessível de revisão.",
                  "ptByGrade": {
                    "6": "As pessoas podem pedir uma revisão.",
                    "7": "Vamos abrir um canal acessível de revisão.",
                    "8": "Um canal acessível de revisão ajuda as pessoas afetadas a questionar decisões, enquanto a equipe continua responsável por responder."
                  }
                }
              }
            ]
          },
          "repeat": {
            "speaker": "nia",
            "en": "The alteration history links each edit to a record. Compare it with the council’s account before confronting the curator.",
            "pt": "O histórico de alterações liga cada edição a um registro. Compare-o com o relato do conselho antes de confrontar o curador."
          },
          "completedRepeat": {
            "speaker": "nia",
            "en": "The alteration log is available for consultation. A new record can be added without deleting the source of the previous one.",
            "pt": "O registro de alterações está disponível para consulta. Um novo registro pode ser acrescentado sem apagar a fonte do anterior."
          }
        },
        {
          "character": "taina",
          "name": "Tainá — estação de vozes",
          "lines": [
            {
              "speaker": "taina",
              "pt": "As ausências do arquivo começaram antes de BIAS.EXE. A revisão precisa alcançar os critérios de seleção e quem pode participar.",
              "en": {
                "6": "The archive’s gaps began before BIAS.EXE. Review needs to address selection criteria and who can participate.",
                "7": "The archive’s gaps began before BIAS.EXE. Review needs to address selection criteria and who can participate.",
                "8": "The archive’s gaps began before BIAS.EXE. Review needs to address selection criteria and who can participate."
              },
              "ptByGrade": {
                "6": "As ausências do arquivo começaram antes de BIAS.EXE. A revisão precisa alcançar os critérios de seleção e quem pode participar.",
                "7": "As ausências do arquivo começaram antes de BIAS.EXE. A revisão precisa alcançar os critérios de seleção e quem pode participar.",
                "8": "As ausências do arquivo começaram antes de BIAS.EXE. A revisão precisa alcançar os critérios de seleção e quem pode participar."
              }
            },
            {
              "speaker": "taina",
              "en": {
                "6": "Ask who is missing and who decides.",
                "7": "Who was left out? Who chose the records?",
                "8": "Ask who is absent, who selected the records and how communities can take part in the next review."
              },
              "pt": "Quem ficou de fora? Quem escolheu os registros?",
              "ptByGrade": {
                "6": "Pergunte quem está faltando e quem decide.",
                "7": "Quem ficou de fora? Quem escolheu os registros?",
                "8": "Pergunte quem está ausente, quem selecionou os registros e como as comunidades podem participar da próxima revisão."
              }
            },
            {
              "speaker": "taina",
              "en": "I will invite the people missing from the earlier review. We need a way to question the archive after today’s repair.",
              "pt": "Vou convidar as pessoas ausentes da revisão anterior. Precisamos de um meio de questionar o arquivo depois do reparo de hoje."
            }
          ],
          "choice": {
            "prompt": "Qual compromisso acompanhará o sistema restaurado?",
            "options": [
              {
                "label": "Revisões periódicas com participação",
                "flag": "c6_shared_review",
                "reply": {
                  "speaker": "taina",
                  "en": {
                    "6": "We review the archive together.",
                    "7": "We will schedule reviews with different participants.",
                    "8": "Scheduled reviews with different participants can identify gaps that one team overlooks."
                  },
                  "pt": "Vamos programar revisões com participantes diferentes.",
                  "ptByGrade": {
                    "6": "Revisamos o arquivo juntos.",
                    "7": "Vamos programar revisões com participantes diferentes.",
                    "8": "Revisões programadas com participantes diferentes podem identificar lacunas que uma equipe deixa passar."
                  }
                }
              },
              {
                "label": "Reconhecer limites e corrigir novos erros",
                "flag": "c6_acknowledge_limits",
                "reply": {
                  "speaker": "taina",
                  "en": {
                    "6": "We show limits and correct mistakes.",
                    "7": "We will state limits and correct new mistakes when evidence appears.",
                    "8": "Acknowledging limits and documenting corrections makes responsibility an ongoing practice instead of a final victory claim."
                  },
                  "pt": "Vamos indicar limites e corrigir novos erros quando surgirem evidências.",
                  "ptByGrade": {
                    "6": "Mostramos limites e corrigimos erros.",
                    "7": "Vamos indicar limites e corrigir novos erros quando surgirem evidências.",
                    "8": "Reconhecer limites e documentar correções torna a responsabilidade uma prática contínua, em vez de uma declaração de vitória final."
                  }
                }
              }
            ]
          },
          "repeat": {
            "speaker": "taina",
            "en": "Some voices were missing before the programme ran. Compare who was included with who can take part in the next review.",
            "pt": "Algumas vozes já estavam ausentes antes de o programa funcionar. Compare quem foi incluído com quem pode participar da próxima revisão."
          },
          "completedRepeat": {
            "speaker": "taina",
            "en": "The next review will include people who were missing before. You can keep exploring and bring another source to the council.",
            "pt": "A próxima revisão incluirá pessoas que antes estavam ausentes. Você pode continuar explorando e levar outra fonte ao conselho."
          }
        }
      ],
      "clues": [
        {
          "id": "c6_dataset",
          "title": "Arquivo ficcional: amostra incompleta",
          "en": {
            "6": "This sample leaves people out.",
            "7": "The fictional training sample omitted some communities and their records.",
            "8": "The fictional sample contains exclusions; adding records helps only if people also examine selection rules and effects."
          },
          "pt": "A amostra fictícia de treinamento omitiu algumas comunidades e seus registros.",
          "source": "ai_unesco",
          "word": "data",
          "icon": "database",
          "ptByGrade": {
            "6": "Esta amostra deixa pessoas de fora.",
            "7": "A amostra fictícia de treinamento omitiu algumas comunidades e seus registros.",
            "8": "A amostra fictícia contém exclusões; acrescentar registros ajuda apenas se as pessoas também examinarem regras de seleção e efeitos."
          }
        },
        {
          "id": "c6_logic",
          "title": "Nota: sistemas podem reproduzir vieses",
          "en": "The archive repeats omissions when whole neighbourhoods are missing from its records.",
          "pt": "O arquivo repete omissões quando bairros inteiros estão ausentes de seus registros.",
          "source": "ai_unesco",
          "word": "bias",
          "icon": "chip"
        },
        {
          "id": "c6_review",
          "title": "Plano ficcional: revisão contínua",
          "en": {
            "6": "People check sources and review decisions.",
            "7": "The team created a source log and a way to request review.",
            "8": "The fictional review plan combines sources, community participation and human responsibility as the archive changes."
          },
          "pt": "A equipe criou um registro de fontes e um meio de pedir revisão.",
          "source": "ai_unesco",
          "word": "responsibility",
          "icon": "shield",
          "ptByGrade": {
            "6": "As pessoas conferem fontes e revisam decisões.",
            "7": "A equipe criou um registro de fontes e um meio de pedir revisão.",
            "8": "O plano fictício de revisão combina fontes, participação comunitária e responsabilidade humana à medida que o arquivo muda."
          }
        }
      ],
      "takeaway": "Dados e programas são feitos e usados por pessoas. Fontes confiáveis, vozes diversas e revisão contínua ajudam a corrigir exclusões.",
      "objective": "Combine as pistas, repare as regras do arquivo e encerre BIAS.EXE com um plano de revisão."
    }
  ],
  "glossary": [
    {
      "en": "rhythm",
      "pt": "ritmo",
      "example": "Follow the rhythm.",
      "examplePt": "Siga o ritmo."
    },
    {
      "en": "credit",
      "pt": "crédito de autoria",
      "example": "Give credit to the creators.",
      "examplePt": "Dê crédito aos criadores."
    },
    {
      "en": "heritage",
      "pt": "patrimônio cultural",
      "example": "Heritage connects generations.",
      "examplePt": "O patrimônio cultural conecta gerações."
    },
    {
      "en": "history",
      "pt": "história",
      "example": "History has many sources.",
      "examplePt": "A história tem muitas fontes."
    },
    {
      "en": "timeline",
      "pt": "linha do tempo",
      "example": "Check the timeline and the map.",
      "examplePt": "Confira a linha do tempo e o mapa."
    },
    {
      "en": "source",
      "pt": "fonte",
      "example": "Check the source.",
      "examplePt": "Confira a fonte."
    },
    {
      "en": "mathematics",
      "pt": "matemática",
      "example": "Mathematics helps us check calculations.",
      "examplePt": "A matemática ajuda a conferir cálculos."
    },
    {
      "en": "writer",
      "pt": "escritor ou escritora",
      "example": "The writer creates a book.",
      "examplePt": "A escritora cria um livro."
    },
    {
      "en": "engineer",
      "pt": "engenheiro ou engenheira",
      "example": "The engineer plans a project.",
      "examplePt": "A engenheira planeja um projeto."
    },
    {
      "en": "evidence",
      "pt": "evidência",
      "example": "Evidence supports a claim.",
      "examplePt": "A evidência sustenta uma afirmação."
    },
    {
      "en": "stereotype",
      "pt": "estereótipo",
      "example": "A stereotype can hide differences.",
      "examplePt": "Um estereótipo pode esconder diferenças."
    },
    {
      "en": "context",
      "pt": "contexto",
      "example": "Read the full context.",
      "examplePt": "Leia o contexto completo."
    },
    {
      "en": "community",
      "pt": "comunidade",
      "example": "The community helps decide.",
      "examplePt": "A comunidade ajuda a decidir."
    },
    {
      "en": "access",
      "pt": "acesso",
      "example": "Access needs more than an invitation.",
      "examplePt": "O acesso exige mais que um convite."
    },
    {
      "en": "rights",
      "pt": "direitos",
      "example": "Everyone has rights.",
      "examplePt": "Todas as pessoas têm direitos."
    },
    {
      "en": "data",
      "pt": "dados",
      "example": "These data need careful review.",
      "examplePt": "Estes dados precisam de revisão cuidadosa."
    },
    {
      "en": "review",
      "pt": "revisar ou revisão",
      "example": "Review the decision.",
      "examplePt": "Revise a decisão."
    },
    {
      "en": "responsibility",
      "pt": "responsabilidade",
      "example": "People keep responsibility.",
      "examplePt": "As pessoas continuam responsáveis."
    },
    {
      "en": "listen",
      "pt": "ouvir ou escutar",
      "example": "Listen to the residents.",
      "examplePt": "Ouça os moradores."
    },
    {
      "en": "because",
      "pt": "porque",
      "example": "Check it because the date is missing.",
      "examplePt": "Confira porque a data está faltando."
    },
    {
      "en": "however",
      "pt": "porém ou no entanto",
      "example": "The post is popular. However, it lacks a source.",
      "examplePt": "O post é popular. Porém, não tem fonte."
    },
    {
      "en": "before",
      "pt": "antes ou antes de",
      "example": "Check before you share.",
      "examplePt": "Confira antes de compartilhar."
    },
    {
      "en": "after",
      "pt": "depois ou depois de",
      "example": "Review access after the project opens.",
      "examplePt": "Revise o acesso depois que o projeto abrir."
    },
    {
      "en": "share",
      "pt": "compartilhar",
      "example": "Share the corrected context.",
      "examplePt": "Compartilhe o contexto corrigido."
    },
    {
      "en": "bias",
      "pt": "viés ou tendência parcial",
      "example": "A biased sample can leave people out.",
      "examplePt": "Uma amostra enviesada pode deixar pessoas de fora."
    },
    {
      "en": "trace",
      "pt": "vestígio",
      "example": "A trace can lead to a question.",
      "examplePt": "Um vestígio pode levar a uma pergunta."
    },
    {
      "en": "testimony",
      "pt": "testemunho",
      "example": "This testimony offers one perspective.",
      "examplePt": "Este testemunho apresenta uma perspectiva."
    },
    {
      "en": "authorship",
      "pt": "autoria",
      "example": "We check authorship and context.",
      "examplePt": "Conferimos autoria e contexto."
    },
    {
      "en": "uncertainty",
      "pt": "incerteza",
      "example": "We explain uncertainty in the record.",
      "examplePt": "Explicamos a incerteza no registro."
    },
    {
      "en": "archive",
      "pt": "arquivo",
      "example": "The archive preserves sources and versions.",
      "examplePt": "O arquivo preserva fontes e versões."
    },
    {
      "en": "guard",
      "pt": "guardar; vigiar",
      "example": "We guard the records together.",
      "examplePt": "Vigiamos os registros juntos."
    }
  ],
  "sources": [
    {
      "id": "samba_iphan",
      "name": "Iphan — Samba de Roda e reconhecimento pela UNESCO",
      "url": "https://bcr.iphan.gov.br/acoes-de-salvaguarda/reconhecimento-do-samba-de-roda-do-estado-da-bahia-pela-unesco-como-obra-prima-do-patrimonio-oral-e-imaterial-da-humanidade-e-posterior-incorporacao-a-lista-representativa/",
      "note": "Cap. 1: expressão do Recôncavo que reúne música, dança e poesia; protagonismo de comunidades negras e transmissão pela participação. Referência cultural, sem reprodução musical ou coreográfica.",
      "accessed": "2026-10-20"
    },
    {
      "id": "capoeira_unesco",
      "name": "UNESCO — Capoeira circle",
      "url": "https://ich.unesco.org/en/RL/capoeira-circle-00892",
      "note": "Cap. 1: prática cultural afro-brasileira com luta, dança, música e transmissão entre participantes. Inscrita na Lista Representativa em 2014. Página consultada também por seu registro indexado.",
      "accessed": "2026-10-20"
    },
    {
      "id": "mali_met",
      "name": "The Met — Sahel: Art and Empires on the Shores of the Sahara",
      "url": "https://www.metmuseum.org/exhibitions/sahel-art-empire-sahara/inside-the-exhibition",
      "note": "Cap. 2: Mali na África Ocidental; peregrinação de Mansa Musa em 1324; comércio, estudos e pluralidade de registros. Não equivale à história de todo o continente.",
      "accessed": "2026-10-20"
    },
    {
      "id": "songhai_unesco",
      "name": "UNESCO / ICOMOS — Tomb of Askia, avaliação patrimonial",
      "url": "https://whc.unesco.org/document/151848",
      "note": "Cap. 2: início do reinado de Sonni Ali em 1464; Songhai e rotas comerciais. Usamos somente a data do reinado e o contexto comercial, sem reproduzir genealogias discutíveis do documento.",
      "accessed": "2026-10-20"
    },
    {
      "id": "kongo_met",
      "name": "The Met — Kongo: Power and Majesty, Exhibition Galleries",
      "url": "https://www.metmuseum.org/exhibitions/listings/2015/kongo/exhibition-galleries",
      "note": "Cap. 2: sociedades da África Central e chegada de Diogo Cão à foz do Congo em 1483 na cronologia desta exposição. O jogo apresenta contato entre sociedades já existentes, sem linguagem de descobrimento.",
      "accessed": "2026-10-20"
    },
    {
      "id": "abolition_law",
      "name": "Presidência da República — Lei nº 3.353, de 13 de maio de 1888",
      "url": "https://www.planalto.gov.br/ccivil_03/leis/lim/lim3353.htm",
      "note": "Registro contextual do cap. 2: extinção legal da escravidão no Brasil. A lei é lida junto ao perfil de Rebouças para não sugerir que o texto legal resolveu desigualdades ou que a luta coletiva não importou.",
      "accessed": "2026-10-20"
    },
    {
      "id": "johnson_nasa",
      "name": "NASA — Katherine Johnson Biography",
      "url": "https://www.nasa.gov/centers-and-facilities/langley/katherine-johnson-biography/",
      "note": "Cap. 3: matemática que verificou cálculos da missão orbital de John Glenn em 1962. Não inventamos falas nem afirmamos que ela inventou um foguete ou trabalhou sozinha.",
      "accessed": "2026-10-20"
    },
    {
      "id": "carolina_an",
      "name": "Arquivo Nacional — Série Mulheres e o Arquivo: Carolina de Jesus",
      "url": "https://www.gov.br/arquivonacional/pt-br/canais_atendimento/imprensa/noticias/serie-mulheres-e-o-arquivo-carolina-de-jesus",
      "note": "Cap. 3: Carolina Maria de Jesus, escritora, poeta e compositora; publicação de Quarto de despejo em 1960. Não reproduzimos trechos de seu diário.",
      "accessed": "2026-10-20"
    },
    {
      "id": "reboucas_an",
      "name": "Arquivo Nacional — André Pinto Rebouças",
      "url": "https://www.gov.br/arquivonacional/pt-br/sites_eventos/sites-tematicos-1/brasil-oitocentista/conheca-o-acervo/andre-pinto-reboucas-ow",
      "note": "Cap. 3: engenheiro negro, atuação nas docas do Rio de Janeiro e participação abolicionista. Defendia condições de subsistência e acesso à terra após a abolição; não lhe atribuímos invenções sem comprovação.",
      "accessed": "2026-10-20"
    },
    {
      "id": "racism_unicef",
      "name": "UNICEF Brasil — O impacto do racismo na infância",
      "url": "https://www.unicef.org/brazil/relatorios/o-impacto-do-racismo-na-infancia",
      "note": "Caps. 4 e 5: racismo e discriminação racial violam direitos e afetam crianças. Os casos do jogo são ficcionais e não pedem exposição pessoal.",
      "accessed": "2026-10-20"
    },
    {
      "id": "school_unicef",
      "name": "UNICEF e parceiros — Indicadores da Qualidade na Educação: Relações Raciais na Escola",
      "url": "https://www.unicef.org/brazil/relatorios/indicadores-da-qualidade-na-educacao-relacoes-raciais-na-escola",
      "note": "Caps. 4 e 5: participação da comunidade escolar e avaliação de práticas para enfrentar o racismo. Inspirou os exercícios ficcionais de escuta e acompanhamento.",
      "accessed": "2026-10-20"
    },
    {
      "id": "media_unesco",
      "name": "UNESCO — Do you trust what you watch or read?",
      "url": "https://www.unesco.org/en/articles/do-you-trust-what-you-watch-or-read",
      "note": "Cap. 4: verificar fonte, credibilidade, precisão e finalidade de informações. Não presumimos intenção deliberada de enganar quando só identificamos uma informação incorreta.",
      "accessed": "2026-10-20"
    },
    {
      "id": "indigenous_ibge",
      "name": "IBGE Educa — Os indígenas no Censo 2022",
      "url": "https://educa.ibge.gov.br/criancas/brasil/2848-nosso-povo/22324-os-indigenas-no-censo-2022.html",
      "note": "Cap. 5: povos indígenas contemporâneos, diversidade de línguas e modos de vida, residências dentro e fora de Terras Indígenas. O jogo evita cifras porque não são necessárias à missão.",
      "accessed": "2026-10-20"
    },
    {
      "id": "ai_unesco",
      "name": "UNESCO — Ethics of Artificial Intelligence",
      "url": "https://www.unesco.org/en/artificial-intelligence/recommendation-ethics",
      "note": "Cap. 6: sistemas podem reproduzir e ampliar vieses; responsabilidade humana, participação, transparência e revisão. BIAS.EXE e os dados de New Harmony são ficção, não modelo técnico de todas as IAs.",
      "accessed": "2026-10-20"
    },
    {
      "id": "bncc_mec",
      "name": "MEC — Base Nacional Comum Curricular, Educação Infantil e Ensino Fundamental",
      "url": "https://basenacionalcomum.mec.gov.br/images/BNCC_EI_EF_110518_versaofinal_site.pdf",
      "note": "Referência temática: leitura e interação em inglês, dimensão intercultural, diversidade e investigação histórica. Perfis do jogo são escolhas didáticas; não prometem cobertura integral nem atribuem códigos específicos.",
      "accessed": "2026-10-20"
    },
    {
      "id": "crmg_see",
      "name": "SEE/MG — Currículo Referência de Minas Gerais e Planos de Curso",
      "url": "https://curriculoreferencia.educacao.mg.gov.br/index.php/plano-de-cursos-crmg",
      "note": "Portal institucional para o professor relacionar a atividade ao planejamento local. Não afirmamos existir uma edição exclusiva CRMG 2026 nem uma correspondência automática por trimestre.",
      "accessed": "2026-10-20"
    },
    {
      "id": "law11645",
      "name": "Presidência da República — Lei nº 11.645, de 10 de março de 2008",
      "url": "https://www.planalto.gov.br/ccivil_03/_ato2007-2010/2008/lei/l11645.htm",
      "note": "Referência curricular: inclusão de História e Cultura Afro-Brasileira e Indígena no currículo. O jogo é um recurso complementar interdisciplinar.",
      "accessed": "2026-10-20"
    },
    {
      "id": "routes_unesco",
      "name": "UNESCO Courier — From political recognition to demands for justice",
      "url": "https://courier.unesco.org/en/articles/political-recognition-demands-justice",
      "note": "Registro contextual do cap. 2: memória do tráfico atlântico, escravização, resistência e liberdade. O jogo usa explicação breve, sem sofrimento como espetáculo ou desafio.",
      "accessed": "2026-10-20"
    },
    {
      "id": "zangbeto_museum",
      "name": "Château Vodou — Zangbeto",
      "url": "https://www.chateau-vodou.com/zangbeto/",
      "note": "Instituição museal: contexto e forma de estruturas cobertas de ráfia. Aventura e poderes de VOICES são ficcionais.",
      "accessed": "2026-10-20"
    },
    {
      "id": "zangbeto_benin",
      "name": "Governo do Benim — Zangbéto em Ouidah",
      "url": "https://www.gouv.bj/article/2945/vodun-days-2025-zangbeto-demonstration-esplanade-fort-francais-lieu-charge-histoire/",
      "note": "Contexto contemporâneo no Benim, associado à vigília noturna. Não se trata de uma divindade universal africana.",
      "accessed": "2026-10-20"
    },
    {
      "id": "research-timbuktu",
      "name": "UNESCO · Tombuctu",
      "url": "https://whc.unesco.org/en/list/119/",
      "note": "Centro de estudos e de circulação de manuscritos nos séculos XV e XVI; localização na atual República do Mali.",
      "accessed": "2026-10-20"
    },
    {
      "id": "research-askia",
      "name": "UNESCO · Túmulo dos Askia, Gao",
      "url": "https://whc.unesco.org/en/list/1139/",
      "note": "Monumento de arquitetura de terra associado a Askia Mohamed, construído em 1495; patrimônio de Songhai.",
      "accessed": "2026-10-20"
    },
    {
      "id": "research-kongo",
      "name": "UNESCO · Mbanza Kongo",
      "url": "https://whc.unesco.org/en/list/1511/",
      "note": "Capital do Reino do Kongo e seus vestígios históricos na atual Angola.",
      "accessed": "2026-10-20"
    },
    {
      "id": "research-transsahara",
      "name": "The Metropolitan Museum of Art · O comércio de ouro transaariano",
      "url": "https://www.metmuseum.org/es/essays/the-trans-saharan-gold-trade-7th-14th-century",
      "note": "Redes de ouro e sal; viagem de Mansa Musa em 1324–1325.",
      "accessed": "2026-10-20"
    },
    {
      "id": "research-samba",
      "name": "IPAC Bahia · Samba de roda do Recôncavo",
      "url": "https://www.ba.gov.br/ipac/samba-de-roda-do-reconcavo",
      "note": "Canto, dança, poesia e instrumentos; diferentes formas de samba de roda e protagonismo comunitário.",
      "accessed": "2026-10-20"
    },
    {
      "id": "research-capoeira",
      "name": "Iphan · Roda de capoeira e ofício dos mestres de capoeira",
      "url": "https://bibliotecadigital.iphan.gov.br/items/11bba387-1a54-4cd9-9a47-f74b38ee3212",
      "note": "Dossiê sobre transmissão de saberes, instrumentos, roda e trabalho de mestres e mestras.",
      "accessed": "2026-10-20"
    },
    {
      "id": "research-genomes",
      "name": "de Jesus e colaboradores · Importation and early local transmission of COVID-19 in Brazil, 2020",
      "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7232955/",
      "note": "Artigo científico original, com autores, métodos e instituições. Permite conferir a colaboração descrita na notícia da FAPESP.",
      "accessed": "2026-10-20"
    },
    {
      "id": "research-sound",
      "name": "OpenStax · Sound intensity and sound level",
      "url": "https://openstax.org/books/physics/pages/14-2-sound-intensity-and-sound-level",
      "note": "Frequência e altura, amplitude e intensidade; conceitos para a instrumentoteca.",
      "accessed": "2026-10-20"
    },
    {
      "id": "research-water",
      "name": "USGS · Condensation and the Water Cycle",
      "url": "https://www.usgs.gov/water-science-school/science/condensation-and-water-cycle",
      "note": "Condensação: mudança da água do estado gasoso para o líquido.",
      "accessed": "2026-10-20"
    },
    {
      "id": "research-pollination",
      "name": "Embrapa · Polinização",
      "url": "https://www.atermaisdigital.cnptia.embrapa.br/web/apicultura/privado/polinizacao",
      "note": "Transferência de pólen e participação de polinizadores na reprodução de plantas.",
      "accessed": "2026-10-20"
    },
    {
      "id": "research-mangroves",
      "name": "MMA · ProManguezal",
      "url": "https://www.gov.br/mma/pt-br/composicao/smc/programa-nacional-de-conservacao-e-uso-sustentavel-dos-manguezais-do-brasil-promanguezal",
      "note": "Conservação dos manguezais, comunidades e relações socioambientais.",
      "accessed": "2026-10-20"
    },
    {
      "id": "research-kente",
      "name": "UNESCO · Craftsmanship of traditional woven textile Kente",
      "url": "https://ich.unesco.org/en/RL/craftsmanship-of-traditional-woven-textile-kente-02130",
      "note": "Tecelagem em tiras, materiais, transmissão e comunidades de Gana.",
      "accessed": "2026-10-20"
    },
    {
      "id": "research-ankara",
      "name": "Victoria and Albert Museum · Cloth of a continent: Africa Fashion",
      "url": "https://www.vam.ac.uk/articles/cloth-of-a-continent-africa-fashion",
      "note": "Circulação de tecidos estampados e criação africana; distingue construção têxtil, estampa e uso.",
      "accessed": "2026-10-20"
    },
    {
      "id": "research-paper",
      "name": "INPE · Dicas de preservação do acervo",
      "url": "https://www.gov.br/inpe/pt-br/area-conhecimento/biblioteca/servicos/dicas-de-preservacao-do-acervo",
      "note": "Manuseio e proteção dos livros contra luz, calor e umidade.",
      "accessed": "2026-10-20"
    },
    {
      "id": "research-palmares",
      "name": "Unicamp · Palmares: fontes e história",
      "url": "https://palmares.ifch.unicamp.br/sobre-fontes",
      "note": "Projeto de pesquisa com documentação dos séculos XVI a XIX. Explica possibilidades e limites das fontes sobre Palmares.",
      "accessed": "2026-10-20"
    },
    {
      "id": "bio-machado",
      "name": "Academia Brasileira de Letras · Machado de Assis",
      "url": "https://www.academia.org.br/academicos/machado-de-assis/biografia",
      "note": "Biografia e trajetória literária; consultar também a bibliografia vinculada.",
      "accessed": "2026-10-20"
    },
    {
      "id": "bio-carolina",
      "name": "Instituto Moreira Salles · Carolina Maria de Jesus",
      "url": "https://carolinamariadejesus.ims.com.br/biografia/",
      "note": "Escrita de diários, poemas, ficção e composições; percurso de criação e publicação.",
      "accessed": "2026-10-20"
    },
    {
      "id": "bio-luizgama",
      "name": "Biblioteca Pública do Paraná · Cartas de Luiz Gama",
      "url": "https://www.bpp.pr.gov.br/Candido/Noticia/No-coracao-liberdade-cartas-exemplares-de-Luiz-Gama",
      "note": "Entrevista com a pesquisadora Lígia Fonseca Ferreira sobre cartas, atuação jurídica e abolicionismo.",
      "accessed": "2026-10-20"
    },
    {
      "id": "bio-antonieta",
      "name": "Assembleia Legislativa de Santa Catarina · 1ª Legislatura",
      "url": "https://memoriapolitica.alesc.sc.gov.br/legislativo/deputado-estadual/legislaturas/110-1a_Legislatura",
      "note": "Registro institucional da atuação parlamentar de Antonieta de Barros, eleita em 1934.",
      "accessed": "2026-10-20"
    },
    {
      "id": "bio-milton",
      "name": "FFLCH/USP · Milton Santos",
      "url": "https://www.fflch.usp.br/962",
      "note": "Geógrafo brasileiro e prêmio Vautrin Lud de 1994.",
      "accessed": "2026-10-20"
    },
    {
      "id": "bio-lelia",
      "name": "Lélia Gonzalez · A categoria político-cultural de amefricanidade",
      "url": "https://www.periodicos.unb.br/index.php/repam/article/view/40454",
      "note": "Texto de 1988, republicado com tradução e notas na Revista de Estudos e Pesquisas sobre as Américas em 2021.",
      "accessed": "2026-10-20"
    },
    {
      "id": "bio-abdias",
      "name": "Ipeafro · Seção Teatro Experimental do Negro",
      "url": "https://ipeafro.org.br/acoes/acervo-ipeafro/secao-ten/",
      "note": "Fundação do TEN em 1944 e seus trabalhos de teatro, formação e enfrentamento ao racismo.",
      "accessed": "2026-10-20"
    },
    {
      "id": "bio-ruth",
      "name": "Funarte · Coleção Ruth de Souza",
      "url": "https://atom.funarte.gov.br/index.php/colecao-ruth-de-souza",
      "note": "Fundo documental sobre a trajetória de Ruth de Souza no teatro, cinema e televisão.",
      "accessed": "2026-10-20"
    },
    {
      "id": "bio-conceicao",
      "name": "UFMG · Título de doutora honoris causa a Conceição Evaristo",
      "url": "https://www.ufmg.br/comunicacao/assessoria-de-imprensa/releases/pessoas/ufmg-concede-titulo-de-doutora-honoris-causa-a-escritora-conceicao-evaristo/",
      "note": "Trajetória literária e obras, incluindo Ponciá Vicêncio (2003).",
      "accessed": "2026-10-20"
    },
    {
      "id": "bio-gil",
      "name": "Gilberto Gil · Linha do tempo, 1967",
      "url": "https://gilbertogil.com.br/linha-do-tempo/1967/",
      "note": "Discografia e participação artística; Louvação, de 1967.",
      "accessed": "2026-10-20"
    },
    {
      "id": "bio-elza",
      "name": "Instituto Moreira Salles · As vidas de Elza",
      "url": "https://radiobatuta.ims.com.br/especiais/as-vidas-de-elza",
      "note": "Pesquisa e documentos sonoros sobre Elza Soares; estreia em disco em 1959.",
      "accessed": "2026-10-20"
    },
    {
      "id": "bio-nina",
      "name": "Nina Simone · Biography",
      "url": "https://www.ninasimone.com/biography/",
      "note": "Formação pianística, canto, repertórios e atuação pelos direitos civis.",
      "accessed": "2026-10-20"
    },
    {
      "id": "bio-katherine",
      "name": "NASA · Katherine Johnson biography",
      "url": "https://www.nasa.gov/centers-and-facilities/langley/katherine-johnson-biography/",
      "note": "Coautoria de relatório em 1960 e conferência dos cálculos da missão de John Glenn em 1962.",
      "accessed": "2026-10-20"
    },
    {
      "id": "bio-rosa",
      "name": "National Park Service · Rosa Parks",
      "url": "https://www.nps.gov/people/rosa-parks.htm",
      "note": "Ativismo, prisão em 1º de dezembro de 1955 e boicote coletivo aos ônibus de Montgomery.",
      "accessed": "2026-10-20"
    },
    {
      "id": "bio-harriet",
      "name": "National Park Service · Harriet Tubman and the 54th Massachusetts",
      "url": "https://www.nps.gov/articles/harriet-tubman-and-the-54th-massachusetts.htm",
      "note": "Atuação abolicionista, redes de fuga e participação na Guerra Civil dos Estados Unidos.",
      "accessed": "2026-10-20"
    },
    {
      "id": "bio-king",
      "name": "Stanford · Cronologia de Martin Luther King Jr.",
      "url": "https://kinginstitute.stanford.edu/king-resources/king-encyclopedia/chronology",
      "note": "Cronologia documental: Marcha sobre Washington de 1963 e Nobel da Paz de 1964.",
      "accessed": "2026-10-20"
    },
    {
      "id": "bio-mandela",
      "name": "Nelson Mandela Foundation · Biography",
      "url": "https://www.nelsonmandela.org/biography",
      "note": "Luta contra o apartheid, prisão, libertação e presidência da África do Sul.",
      "accessed": "2026-10-20"
    },
    {
      "id": "bio-biko",
      "name": "South African History Archive · Steve Biko",
      "url": "https://www.sahistory.org.za/people/stephen-bantu-biko",
      "note": "Consciência Negra na África do Sul e morte sob custódia policial em 1977.",
      "accessed": "2026-10-20"
    },
    {
      "id": "bio-angela",
      "name": "University of California, Santa Cruz · Angela Y. Davis",
      "url": "https://directory.ucsc.edu/cd_detail?guid=G000122719",
      "note": "Formação e atuação em história da consciência e estudos feministas.",
      "accessed": "2026-10-20"
    },
    {
      "id": "bio-wangari",
      "name": "Nobel Prize · Wangari Maathai: facts",
      "url": "https://www.nobelprize.org/prizes/peace/2004/maathai/facts/",
      "note": "Nobel da Paz em 2004 e vínculo entre conservação, democracia e paz.",
      "accessed": "2026-10-20"
    },
    {
      "id": "bio-greenbelt",
      "name": "Green Belt Movement · Wangari Maathai",
      "url": "https://www.greenbeltmovement.org/wangari-maathai/",
      "note": "Fundação do movimento em 1977, plantio de árvores e participação de mulheres.",
      "accessed": "2026-10-20"
    },
    {
      "id": "bio-marielle",
      "name": "Instituto Marielle Franco · Quem é Marielle",
      "url": "https://www.institutomariellefranco.org/quem-e-marielle",
      "note": "Trajetória como socióloga, vereadora e defensora de direitos humanos.",
      "accessed": "2026-10-20"
    },
    {
      "id": "bio-pele",
      "name": "FIFA · Pelé e as três Copas do Mundo",
      "url": "https://www.fifa.com/en/tournaments/mens/worldcup/articles/pele-three-world-cup-titles-only-player",
      "note": "Títulos mundiais masculinos com o Brasil em 1958, 1962 e 1970.",
      "accessed": "2026-10-20"
    },
    {
      "id": "bio-marta",
      "name": "FIFA · Marta provides a masterclass",
      "url": "https://inside.fifa.com/tournaments/womens/womensworldcup/china2007/news/marta-provides-a-masterclass-2860869",
      "note": "Bola de Ouro e Chuteira de Ouro na Copa do Mundo feminina de 2007.",
      "accessed": "2026-10-20"
    },
    {
      "id": "bio-rebeca",
      "name": "Comitê Olímpico do Brasil · Medalhas de Rebeca Andrade",
      "url": "https://www.cob.org.br/comunicacao/noticias/relembre-todas-as-medalhas-olimpicas-de-rebeca-andrade-2",
      "note": "Modalidades e resultados olímpicos, incluindo o ouro no solo em Paris 2024.",
      "accessed": "2026-10-20"
    },
    {
      "id": "bio-serena",
      "name": "WTA · Serena Williams: legend bio",
      "url": "https://www.wtatennis.com/news/4487583/legend-bio-serena-williams",
      "note": "Trajetória e 23 títulos de simples em torneios de Grand Slam.",
      "accessed": "2026-10-20"
    },
    {
      "id": "bio-chimamanda",
      "name": "Chimamanda Ngozi Adichie · About",
      "url": "https://www.chimamanda.com/about/",
      "note": "Biografia e livros, incluindo Meio sol amarelo (2006) e Americanah (2013).",
      "accessed": "2026-10-20"
    },
    {
      "id": "bio-maya",
      "name": "Maya Angelou · Site oficial",
      "url": "https://www.mayaangelou.com/",
      "note": "Trajetória como escritora e artista; I Know Why the Caged Bird Sings (1969).",
      "accessed": "2026-10-20"
    },
    {
      "id": "bio-baldwin",
      "name": "Library of Congress · The Civil Rights Era",
      "url": "https://www.loc.gov/exhibits/civil-rights-act/civil-rights-era.html",
      "note": "James Baldwin e The Fire Next Time (1963) no contexto dos direitos civis.",
      "accessed": "2026-10-20"
    },
    {
      "id": "bio-sueli",
      "name": "USP · A construção do outro como não-ser como fundamento do ser",
      "url": "https://repositorio.usp.br/item/001465832",
      "note": "Tese de doutorado de Sueli Carneiro, defendida em 2005; produção de conhecimento e relações raciais.",
      "accessed": "2026-10-20"
    },
    {
      "id": "bio-cartola",
      "name": "IMS · Cartola ao microfone com o violão",
      "url": "https://acervos.ims.com.br/index.php/Detail/objects/59378?lang=pt_BR",
      "note": "Registro de acervo com identificação de Cartola e sua participação na fundação da Mangueira, em 1928.",
      "accessed": "2026-10-20"
    },
    {
      "id": "research-zangbeto",
      "name": "Smithsonian · Zangbeto masquerade costume, Benin",
      "url": "https://www.si.edu/object/archives/components/sova-eepa-2020-001-ref528",
      "note": "Fotografia catalogada de 2004, com traje e lugar identificados. A companhia Zambeto é personagem de fantasia de VOICES.",
      "accessed": "2026-10-20"
    },
    {
      "id": "research-grammar",
      "name": "British Council · Present simple",
      "url": "https://learnenglish.britishcouncil.org/free-resources/grammar/a1-a2/present-simple",
      "note": "Formas afirmativas, perguntas e negativas; referência para revisão dos exemplos de língua inglesa.",
      "accessed": "2026-10-20"
    },
    {
      "id": "research-botany",
      "name": "Embrapa · Introdução à botânica",
      "url": "https://www.alice.cnptia.embrapa.br/bitstream/doc/992543/1/LivroIdentificacaoBotanica.pdf",
      "note": "Morfologia de plantas, caules modificados e definição de rizoma.",
      "accessed": "2026-10-20"
    },
    {
      "id": "research-ginger",
      "name": "Embrapa · Avaliação de rizomas de gengibre",
      "url": "https://www.alice.cnptia.embrapa.br/handle/doc/1190534",
      "note": "Estudo de propagação de Zingiber officinale por rizomas e mudas micropropagadas.",
      "accessed": "2026-10-20"
    },
    {
      "id": "research-compost",
      "name": "Embrapa · Uso da compostagem em sistemas agrícolas orgânicos",
      "url": "https://www.infoteca.cnptia.embrapa.br/handle/doc/418734",
      "note": "Oliveira, Lima e Cajazeira, 2004. Decomposição, condições de produção e manejo do composto.",
      "accessed": "2026-10-20"
    },
    {
      "id": "research-saxophone",
      "name": "Yamaha · Uses of the saxophone",
      "url": "https://www.yamaha.com/en/musical_instrument_guide/saxophone/structure/structure003.html",
      "note": "Palheta simples e classificação do saxofone como instrumento de madeira, apesar do corpo metálico.",
      "accessed": "2026-10-20"
    },
    {
      "id": "research-guitar",
      "name": "Fender · Electric guitar pickup types",
      "url": "https://www.fender.com/articles/instruments/electric-guitar-pickup-types-how-to-choose-your-pickup",
      "note": "Captadores, vibração das cordas e transformação em sinal elétrico para amplificação.",
      "accessed": "2026-10-20"
    },
    {
      "id": "research-projections",
      "name": "USGS · How are different map projections used?",
      "url": "https://www.usgs.gov/faqs/how-are-different-map-projections-used",
      "note": "Representação plana da superfície terrestre e diferentes distorções de projeção.",
      "accessed": "2026-10-20"
    },
    {
      "id": "research-johnson-report",
      "name": "Skopinski e Johnson · Relatório técnico NASA TN D-233, 1960",
      "url": "https://ntrs.nasa.gov/archive/nasa/casi.ntrs.nasa.gov/19980227091.pdf",
      "note": "Documento original para cruzar coautoria e tema do relatório com a biografia institucional.",
      "accessed": "2026-10-20"
    },
    {
      "id": "research-tim",
      "name": "IMS · Nelson Motta sobre Tim Maia",
      "url": "https://radiobatuta.ims.com.br/entrevistas/nelson-motta-sobre-tim-maia",
      "note": "Entrevista sobre trajetória e o primeiro disco de Tim Maia, lançado em 1970.",
      "accessed": "2026-10-20"
    }
  ],
  "timeline": [
    {
      "id": "t_mali",
      "year": 1324,
      "date": "1324",
      "label": "Mali: peregrinação de Mansa Musa",
      "en": "Mansa Musa of Mali began his pilgrimage to Mecca in 1324.",
      "pt": "Mansa Musa, do Mali, iniciou sua peregrinação a Meca em 1324.",
      "source": "mali_met"
    },
    {
      "id": "t_songhai",
      "year": 1464,
      "date": "1464",
      "label": "Songhai: início do reinado de Sonni Ali",
      "en": "Sonni Ali began his reign in Songhai in 1464.",
      "pt": "Sonni Ali iniciou seu reinado em Songhai em 1464.",
      "source": "songhai_unesco"
    },
    {
      "id": "t_kongo",
      "year": 1483,
      "date": "1483",
      "label": "Kongo: contato com portugueses",
      "en": "This Met chronology dates Diogo Cão’s arrival at the Congo River’s mouth to 1483. Kongo already had its own history.",
      "pt": "Esta cronologia do Met situa a chegada de Diogo Cão à foz do Congo em 1483. Kongo já tinha sua própria história.",
      "source": "kongo_met"
    },
    {
      "id": "t_abolition",
      "year": 1888,
      "date": "13/05/1888",
      "label": "Brasil: abolição legal da escravidão",
      "en": "The law of 13 May 1888 abolished slavery in Brazil. This legal change did not end every inequality.",
      "pt": "A lei de 13 de maio de 1888 aboliu a escravidão no Brasil. Essa mudança legal não encerrou todas as desigualdades.",
      "source": "abolition_law",
      "optionalSensitive": true
    },
    {
      "id": "t_carolina",
      "year": 1960,
      "date": "1960",
      "label": "Brasil: publicação de Quarto de despejo",
      "en": "Carolina Maria de Jesus’s Quarto de despejo was published in 1960.",
      "pt": "Quarto de despejo, de Carolina Maria de Jesus, foi publicado em 1960.",
      "source": "carolina_an"
    },
    {
      "id": "t_johnson",
      "year": 1962,
      "date": "1962",
      "label": "Estados Unidos: verificação de cálculos orbitais",
      "en": "Katherine Johnson checked calculations for John Glenn’s orbital mission in 1962.",
      "pt": "Katherine Johnson conferiu cálculos para a missão orbital de John Glenn em 1962.",
      "source": "johnson_nasa"
    }
  ],
  "evidence": [
    {
      "id": "e_johnson",
      "name": "Katherine Johnson",
      "characteristic": "Matemática e verificação de cálculos de trajetórias espaciais.",
      "documents": [
        "Resumo educativo, não transcrição: o registro da NASA identifica uma matemática de suas equipes.",
        "O perfil documenta a conferência de cálculos para a missão orbital de John Glenn em 1962.",
        "A contribuição trata de cálculo e trajetória; não diz que essa pessoa inventou sozinha um foguete."
      ],
      "answer": "Katherine Johnson",
      "source": "johnson_nasa"
    },
    {
      "id": "e_carolina",
      "name": "Carolina Maria de Jesus",
      "characteristic": "Autoria literária de Quarto de despejo, publicado em 1960.",
      "documents": [
        "Resumo educativo, não transcrição: o Arquivo Nacional identifica uma escritora brasileira negra.",
        "O registro relaciona seu nome à obra Quarto de despejo, publicada em 1960.",
        "O perfil também menciona poesia e composição. A pasta é sobre autoria literária, não cálculos orbitais."
      ],
      "answer": "Carolina Maria de Jesus",
      "source": "carolina_an"
    },
    {
      "id": "e_reboucas",
      "name": "André Rebouças",
      "characteristic": "Engenharia portuária e participação no movimento abolicionista.",
      "documents": [
        "Resumo educativo, não transcrição: o Arquivo Nacional registra a atuação de um engenheiro negro.",
        "A biografia trata de obras nas docas do Rio de Janeiro.",
        "O mesmo perfil documenta participação abolicionista e preocupação com condições de subsistência após a liberdade."
      ],
      "answer": "André Rebouças",
      "source": "reboucas_an"
    }
  ],
  "biasCases": [
    {
      "id": "b_discrimination",
      "type": "Discriminação racial",
      "headline": "Caso ficcional: clube exclui estudante por cor da pele",
      "context": "O registro ficcional do clube confirma que a inscrição foi negada por cor da pele. A questão é como responder ao acesso negado, sem expor a estudante.",
      "missing": [
        "Acolher a estudante, preservar o registro e pedir revisão com apoio de um adulto de confiança.",
        "Transformar o caso em disputa pública para ganhar curtidas.",
        "Tratar o critério de cor da pele como uma preferência musical.",
        "Pedir que a estudante resolva sozinha o problema."
      ],
      "correct": 0,
      "explanation": "Há um critério racial explícito de exclusão: isso é discriminação racial. A resposta precisa apoiar a pessoa e mudar o critério. Não cabe à estudante carregar a responsabilidade sozinha.",
      "source": "racism_unicef"
    },
    {
      "id": "b_stereotype",
      "type": "Estereótipo",
      "headline": "Caso ficcional: um vídeo diz que todos os povos indígenas vivem igual",
      "context": "O vídeo usa uma imagem antiga e generaliza muitos povos, línguas e vidas contemporâneas. Não oferece fontes para essa generalização.",
      "missing": [
        "Vozes de diferentes povos e informações atuais, sem tomar uma pessoa como representante de todos.",
        "Mais cópias da mesma foto antiga.",
        "Uma regra que diga como toda pessoa indígena deveria viver.",
        "A quantidade de curtidas do vídeo."
      ],
      "correct": 0,
      "explanation": "O problema é uma generalização que apaga diferenças. Povos indígenas são diversos e contemporâneos. Informações e vozes distintas questionam o estereótipo.",
      "source": "indigenous_ibge"
    },
    {
      "id": "b_context",
      "type": "Informação incorreta",
      "headline": "Caso ficcional: “A feira cultural foi cancelada!”",
      "context": "A imagem veio de um aviso de outra edição da feira. A data foi cortada. O anúncio atual, disponível na escola, confirma que a nova edição acontecerá.",
      "missing": [
        "A data e a versão completa do aviso, comparadas com o anúncio atual.",
        "Uma manchete mais urgente.",
        "O número de compartilhamentos.",
        "Uma suposição sobre a intenção da pessoa que enviou."
      ],
      "correct": 0,
      "explanation": "O aviso antigo sem data produz uma informação incorreta sobre a edição atual. Verificar registros corrige o contexto. Esses dados não bastam para afirmar que alguém mentiu deliberadamente.",
      "source": "media_unesco"
    },
    {
      "id": "b_opinion",
      "type": "Opinião e discordância",
      "headline": "Caso ficcional: dois amigos preferem bandas diferentes",
      "context": "Um amigo gosta de guitarras; outro prefere sintetizadores. Eles discordam sobre a música, sem atacar identidades ou negar acesso a ninguém.",
      "missing": [
        "Reconhecer que são gostos pessoais e conversar sem transformar preferência em fato universal.",
        "Uma prova de que todos devem gostar da mesma banda.",
        "Uma acusação de discriminação sem analisar o contexto.",
        "Apagar todas as músicas diferentes da favorita."
      ],
      "correct": 0,
      "explanation": "Neste contexto, há opiniões sobre gosto musical. Discordância não equivale automaticamente a discriminação. Isso muda se surgem exclusão ou ataques ligados a identidades.",
      "source": "media_unesco"
    }
  ],
  "questions": [
    {
      "id": "q1",
      "chapter": 1,
      "grade": 6,
      "prompt": "Leia: “Give credit to the creators.” O que o festival deve fazer?",
      "options": [
        "Esconder os nomes.",
        "Identificar quem criou.",
        "Copiar sem registro.",
        "Trocar a data."
      ],
      "correct": 1,
      "explanation": "Give credit significa reconhecer a autoria. Creators são as pessoas criadoras."
    },
    {
      "id": "q2",
      "chapter": 1,
      "grade": 6,
      "prompt": "Complete: “Sol ___ music for the festival.”",
      "options": [
        "make",
        "making",
        "makes",
        "to make"
      ],
      "correct": 2,
      "explanation": "No Simple Present, com Sol (she), usamos makes. A frase diz que Sol faz música para o festival."
    },
    {
      "id": "q3",
      "chapter": 2,
      "grade": 7,
      "prompt": "Leia: “Mansa Musa travelled in 1324.” Qual pergunta procura a data?",
      "options": [
        "Who travelled?",
        "Where did he travel?",
        "What did he read?",
        "When did he travel?"
      ],
      "correct": 3,
      "explanation": "When pergunta quando. Who pergunta quem; where pergunta onde. Travelled está no passado."
    },
    {
      "id": "q4",
      "chapter": 2,
      "grade": 7,
      "prompt": "Leia: “Kongo had its own history before contact in 1483.” Qual leitura respeita a pista?",
      "options": [
        "Kongo já tinha sua história antes desse contato.",
        "Toda a África começou em 1483.",
        "Mali e Kongo são o mesmo lugar.",
        "A data apaga a necessidade de fonte."
      ],
      "correct": 0,
      "explanation": "Before significa antes. A data se refere ao contato registrado, não ao início da história de Kongo ou da África."
    },
    {
      "id": "q5",
      "chapter": 3,
      "grade": 7,
      "prompt": "Complete o registro no passado: “Katherine Johnson ___ the calculations in 1962.”",
      "options": [
        "check",
        "checking",
        "checked",
        "checks"
      ],
      "correct": 2,
      "explanation": "Checked é o Simple Past de check. A pista documenta a verificação dos cálculos, sem atribuir a ela a invenção de um foguete."
    },
    {
      "id": "q6",
      "chapter": 3,
      "grade": 8,
      "prompt": "Leia: “The label looks official. However, it lacks a source.” O que however conecta?",
      "options": [
        "Duas ideias idênticas.",
        "Um contraste entre aparência e falta de fonte.",
        "Uma data e um lugar.",
        "Uma ordem de ações sem contraste."
      ],
      "correct": 1,
      "explanation": "However significa porém/no entanto. A aparência oficial não resolve a ausência de fonte."
    },
    {
      "id": "q7",
      "chapter": 4,
      "grade": 6,
      "prompt": "Leia: “Check before you share.” Qual sequência a frase pede?",
      "options": [
        "Compartilhar e depois esquecer.",
        "Compartilhar porque é popular.",
        "Trocar o título e postar.",
        "Conferir antes de compartilhar."
      ],
      "correct": 3,
      "explanation": "Check = confira; before = antes; share = compartilhe."
    },
    {
      "id": "q8",
      "chapter": 4,
      "grade": 8,
      "prompt": "Leia: “The post is popular, but the date is missing.” Qual conclusão é mais sustentada?",
      "options": [
        "Popularidade não confirma a informação; falta conferir a data e o contexto.",
        "Muitas curtidas provam que é atual.",
        "A falta de data prova que o autor quis mentir.",
        "Todo desacordo é discriminação racial."
      ],
      "correct": 0,
      "explanation": "But introduz contraste. A ausência de data pede apuração e não prova, sozinha, intenção de enganar."
    },
    {
      "id": "q9",
      "chapter": 5,
      "grade": 6,
      "prompt": "Leia: “Listen to the community.” O que a equipe deve fazer antes de escolher projetos?",
      "options": [
        "Decidir sem conversar.",
        "Escolher só o projeto mais bonito.",
        "Ouvir a comunidade.",
        "Apagar necessidades antigas."
      ],
      "correct": 2,
      "explanation": "Listen significa ouvir ou escutar. Participantes ajudam a identificar prioridades e barreiras."
    },
    {
      "id": "q10",
      "chapter": 5,
      "grade": 8,
      "prompt": "Leia: “This route is more accessible, but other barriers remain.” Qual interpretação mantém as duas ideias?",
      "options": [
        "O projeto resolveu toda a desigualdade.",
        "O caminho melhorou o acesso; ainda há trabalho a fazer.",
        "More accessible significa mais caro.",
        "Nenhum projeto pode ajudar."
      ],
      "correct": 1,
      "explanation": "More accessible = mais acessível. But marca o contraste com barreiras que permanecem."
    },
    {
      "id": "q11",
      "chapter": 6,
      "grade": 7,
      "prompt": "Leia: “Who selected the records?” Que pergunta Nia faz?",
      "options": [
        "Quando a música acabou?",
        "Onde fica o palco?",
        "Quanto custou a rampa?",
        "Quem selecionou os registros?"
      ],
      "correct": 3,
      "explanation": "Who pergunta quem. O arquivo precisa de revisão das escolhas de pessoas, além de correção do programa."
    },
    {
      "id": "q12",
      "chapter": 6,
      "grade": 8,
      "prompt": "Complete: “We keep reviewing ___ new errors can appear.”",
      "options": [
        "because",
        "before",
        "however",
        "and then"
      ],
      "correct": 0,
      "explanation": "Because introduz a razão: continuamos revisando porque novos erros podem aparecer."
    }
  ],
  "profiles": {
    "6": {
      "name": "Explorer",
      "label": "6º ano — Explorador",
      "description": "Frases curtas, vocabulário cotidiano e apoio de tradução."
    },
    "7": {
      "name": "Investigator",
      "label": "7º ano — Investigador",
      "description": "Perguntas, descrições no passado e comparação de pistas."
    },
    "8": {
      "name": "Analyst",
      "label": "8º ano — Analista",
      "description": "Conectivos, comparativos e justificativas baseadas em evidência."
    }
  },
  "historicalNote": "New Harmony e seus moradores pertencem à ficção de VOICES. As fichas históricas e científicas apresentam informações documentadas, com fontes para consulta. Retratos e poderes são interpretações artísticas do jogo; não são documentos nem falas de pessoas reais.",
  "timelineNote": "Seleção de eventos de lugares e períodos diferentes para comparação. Não é uma linha completa da história da África, do Brasil ou da ciência.",
  "curriculumNote": "Recurso complementar com aproximações temáticas à BNCC e às referências da SEE/MG: interação e leitura em inglês, dimensão intercultural, investigação histórica e cidadania. Perfis linguísticos são escolhas didáticas, não equivalem a cobertura completa do currículo ou a um trimestre específico."
};

});
