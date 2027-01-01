/*
 * Os trabalhos que o balão apresenta. Para incluir outro, copie um bloco:
 * nome, texto (uma ou duas frases), capa (arquivo em assets/capas) e link.
 */
(function () {
  const site = "https://devilsir.github.io/";
  window.SOBRE_PROJETOS = [
    {
      tema: "Química e ciências",
      fala: "Aqui a matéria se mexe: simuladores e filmes interativos para ver o que o quadro não mostra.",
      itens: [
        { nome: "SiMoEns", capa: "simoens.jpg", link: "https://quimicavisualufv.github.io/Quimica-Visual/", texto: "Simulação, modelagem e ensino de Química. Simuladores 3D, guias, jogos e exercícios de cristalografia, orbitais e geometria molecular." },
        { nome: "Dentro de uma Gota de Vinho", capa: "gota-de-vinho.jpg", link: site + "gota-de-vinho/", texto: "Sete filmes interativos em 3D seguem o que leveduras e bactérias fazem no vinho, no queijo, no pão e em outras fermentações." },
        { nome: "Da Terra ao Copo", capa: "producao-de-bebidas.jpg", link: site + "Producao-de-bebidas/", texto: "Produção de bebidas em 3D, do vinhedo ao lote pronto, com medições de °Brix, pH, acidez e teor alcoólico." },
        { nome: "ESCALA", capa: "escala.jpg", link: site + "Do-micro-ao-macro/", texto: "Do quark às galáxias em 22 cenas. Salte entre escalas e compare ordens de grandeza." },
        { nome: "Marcha dos Cátions 3D", capa: "marcha-cations-3d.jpg", link: site + "animacoes/marcha-cations-3d/", texto: "Análise qualitativa dos cinco grupos de cátions: precipitados, cores e testes de chama em um laboratório 3D." },
        { nome: "Química com Café", capa: "quimica-com-cafe.jpg", link: "https://github.com/devilsir/Quimica-com-cafe", texto: "Jogo de perguntas com roleta, equipes, cronômetro e placar, feito para a sala de aula. Código aberto no GitHub." },
        { nome: "Café Lab", capa: "cafe_lab.jpg", link: site + "animacoes/cafe_lab/", texto: "Compare a extração de café, a dissolução do açúcar, a diluição e a titulação em uma bancada virtual." },
        { nome: "Cargas & Atração", capa: "cargas_atracao.jpg", link: site + "animacoes/cargas_atracao/", texto: "Investigue forças, linhas de campo e potencial elétrico com cargas, condutores e isolantes." },
        { nome: "Geometria Molecular 3D", capa: "geometria-3d.jpg", link: site + "animacoes/geometria-3d/", texto: "Gire modelos moleculares em 3D, compare os ângulos de ligação e observe pares de elétrons não ligantes." },
        { nome: "Íons 3D", capa: "ions-3d-visualizador.jpg", link: site + "animacoes/ions-3d-visualizador/", texto: "Altere prótons e elétrons para comparar átomos neutros, cátions, ânions e o tamanho da eletrosfera." },
        { nome: "Lab 3D de Neutralização", capa: "lab-3d-de-neutralizacao.jpg", link: site + "animacoes/lab-3d-de-neutralizacao/", texto: "Realize titulações ácido-base em um laboratório 3D e compare curvas de pH e pontos de equivalência." },
        { nome: "Marcha dos Cátions", capa: "marcha-cations-poema.jpg", link: site + "animacoes/marcha-cations-poema/", texto: "Percorra um poema sobre análise qualitativa, observe precipitados e testes de chama e organize as evidências em um fluxograma." },
        { nome: "Visualizador de Raio", capa: "visualizador_raio.jpg", link: site + "animacoes/visualizador_raio/", texto: "Compare, em picômetros, os raios de átomos e íons e explore tendências periódicas." },
        { nome: "Quebra-Cabeça Iônico & Covalente", capa: "quebra-cabeca-ionico-covalente.jpg", link: site + "animacoes/quebra-cabeca-ionico-covalente/", texto: "Combine cátions e ânions ou conecte átomos por ligações covalentes para resolver desafios." },
        { nome: "A Cor que Não Existe", capa: "a-cor-que-nao-existe.jpg", link: site + "A-Cor-que-Nao-Existe/", texto: "Explore a percepção das cores, a mistura de luzes e os prismas em um ateliê interativo." },
        { nome: "Ciência em Cena", capa: "ciencia-em-cena.jpg", link: site + "Ciencia-em-Cena/", texto: "Investigue cinética, equilíbrio químico e sensação térmica em três experiências inspiradas na arte." },
        { nome: "O Afresco das Marés", capa: "afresco-das-mares.jpg", link: site + "O-Afresco-das-Mares/", texto: "Investigue como a cristalização e a redissolução dos sais afetam um afresco à beira-mar." }
      ]
    },
    {
      tema: "Jogos",
      fala: "Mundos para explorar, alguns para aprender e outros só para dar medo.",
      itens: [
        { nome: "AI IDLE: A Era da Inteligência", capa: "ai-idle.jpg", link: site + "AI-IDLE/", texto: "Gerencie uma empresa de IA em 3D, explore datacenters pelo mundo e investigue tecnologia, trabalho, comércio, clima e acontecimentos históricos." },
        { nome: "QuimiCraft", capa: "quimicraft.jpg", link: site + "QuimiCraft/", texto: "Um mundo de blocos em que reações e tabela periódica resolvem as missões." },
        { nome: "Noctis Eclipse", capa: "noctis-eclipse.png", link: site + "Noctis%20Eclipse/", texto: "RPG de fantasia sombria. Crie um vampiro ou lobisomem e desenvolva suas habilidades." },
        { nome: "The Backrooms", capa: "backrooms.jpg", link: site + "BackRooms/", texto: "Terror e sobrevivência em corredores sem fim. Fotografe, grave e administre o pouco que tiver." },
        { nome: "CHEMCORE: Ruptura Elemental", capa: "chemcore.jpg", link: site + "CHEMCORE-Ruptura-Elemental/", texto: "Ação e Química para o Ensino Médio, com desafios sobre a organização e a transformação da matéria." },
        { nome: "ORBITAL! Defense", capa: "orbital-defense.jpg", link: site + "orbital-defense/", texto: "Defesa orbital em que gravidade, trajetórias e leis de Kepler decidem o tiro." },
        { nome: "Wonder World", capa: "wonder-world.jpg", link: site + "Wonder%20World/", texto: "Terror em primeira pessoa dentro de um complexo de entretenimento abandonado." },
        { nome: "Hotel Alchy", capa: "hotel-alchy.jpg", link: site + "animacoes/hotel-alchy/", texto: "Monte um laboratório 3D, prepare misturas e cumpra encomendas para desbloquear equipamentos." },
        { nome: "RPG Raio Atômico", capa: "rpg_raio_atomico-atual.png", link: site + "animacoes/rpg_raio_atomico/", texto: "Explore o Campus Periodicum e resolva enigmas usando tendências periódicas e raios atômicos e iônicos." },
        { nome: "Roleta Química", capa: "roleta-quimica.jpg", link: site + "RoletaQuimica/", texto: "Roleta de perguntas de Química, Física, Biologia e Inglês, com um modo especial Café com Ciência." },
        { nome: "GPT World: A Voz Partida", capa: "gpt-world.jpg", link: site + "gpt-world/", texto: "Explore um mundo de fantasia dividido pela ruptura de uma entidade e escolha o rumo da aventura." },
        { nome: "Roda a Roda", capa: "roda-a-roda.jpg", link: site + "rodaaroda/", texto: "Gire a roda, descubra letras e resolva enigmas de palavras com um banco de perguntas personalizável." },
        { nome: "CHEMSCAPE: Duas Leis", capa: "chemscape.jpg", link: site + "Chemscape/", texto: "Uma aventura de alquimia em que conceitos químicos, como catálise e precipitação, entram nas missões." },
        { nome: "A Montanha Velada", capa: "montanha-velada.svg", link: site + "montanha-velada/", texto: "Uma fábula em cenas de tinta e névoa que termina em um jogo de plataforma de seis fases." }
      ]
    },
    {
      tema: "Inglês",
      fala: "Inglês fica mais fácil quando a história depende dele.",
      itens: [
        { nome: "VOICES: Reboot the Story", capa: "voices.jpg", link: site + "VOICES/", texto: "RPG educacional em New Harmony. Missões em inglês recuperam memórias e culturas negras." },
        { nome: "ECHOBOUND", capa: "echobound.jpg", link: site + "Echobound%20the%20lost%20language/", texto: "Um arquipélago perdeu as palavras. Interprete diálogos e pistas para trazê-las de volta." },
        { nome: "English Quest", capa: "english-quest.jpg", link: site + "English-Quest-The-Lost-Signal/", texto: "Uma transmissão misteriosa, pistas escritas, áudios e minijogos para o 6º ao 9º ano." },
        { nome: "Lexicon Aegis", capa: "lexicon-aegis.jpg", link: site + "LEXICON-AEGIS/", texto: "Leitura, vocabulário e missões para o 6º ao 9º ano, com relatórios para quem ensina." },
        { nome: "CHAT CHAOS: Survive the Internet", capa: "chat-chaos.jpg", link: site + "CHAT_CHAOS/", texto: "Interprete gírias, abreviações e mensagens em inglês para enfrentar os desafios da internet." }
      ]
    },
    {
      tema: "Modelagem 3D",
      fala: "Personagens, animação e fogo de mentira. Pode cutucar tudo.",
      itens: [
        { nome: "Effects Lab", capa: "effects-lab.jpg", link: site + "effects/", texto: "Escolha um personagem, troque as ações e teste efeitos de fogo, gelo e luz." },
        { nome: "Chora Timbó", capa: "chora-timbo.jpg", link: site + "choratimbo/", texto: "Uma cena de humor em 3D: interaja com o personagem e descubra como ele reage." },
        { nome: "Pocket Companions", capa: "pocket-companions.jpg", link: site + "Pocket-Companions/", texto: "Apollo, Lilith, Pietro, Antônio, Caramelo, Kiara e Paçoca em versão de bolso, para alimentar, brincar e ver crescer." },
        { nome: "O Pequeno Museu da Lilith", capa: "museu-lilith.jpg", link: site + "Pequeno%20Museu%20da%20Lilith/", texto: "Visite um memorial interativo em 3D e descubra fotos, objetos e histórias da vida de Lilith." }
      ]
    },
    {
      tema: "Biologia e anatomia",
      fala: "Do interior da célula ao corpo humano: descubra como a vida funciona.",
      itens: [
        { nome: "Festa Genética", capa: "festa-genetica.jpg", link: site + "Festa%20Gen%C3%A9tica/", texto: "Faça cruzamentos em uma floricultura e investigue padrões de herança e tipos sanguíneos." },
        { nome: "Células", capa: "citolab.jpg", link: site + "C%C3%A9lulas/", texto: "Explore células, organelas, divisão celular, metabolismo e histologia em um laboratório virtual 3D." },
        { nome: "Atlas Humano", capa: "atlas-humano.jpg", link: site + "Atlas%20Humano/", texto: "Explore os sistemas do corpo humano, com modelos anatômicos e animações das funções fisiológicas." }
      ]
    },
    {
      tema: "Ferramentas",
      fala: "Recursos para estudar, ensinar, corrigir atividades e criar animações.",
      itens: [
        { nome: "Scanner de Gabarito", capa: "scanner-de-gabarito.jpg", link: site + "Gabarito%20scanner/", texto: "Digitalize folhas de respostas, identifique marcações e revise os resultados para agilizar a correção de provas." },
        { nome: "Leitor de Livros", capa: "leitor-de-livros.png", link: site + "Leitor-Livros/", texto: "Transforme páginas fotografadas em texto e escute a leitura com voz e velocidade ajustáveis." },
        { nome: "SumiMotion", capa: "sumimotion.jpg", link: site + "sumimotion/", texto: "Monte animações 2,5D em estilo pergaminho e tinta, com storyboard, camadas, câmeras e exportação em vídeo." }
      ]
    },
    {
      tema: "Warcraft III",
      fala: "Mapas, personagens e ferramentas para Warcraft III.",
      itens: [
        { nome: "One Piece World Ultimate", capa: "opwu.jpg", link: "https://www.hiveworkshop.com/threads/opwu-one-piece-world-ultimate.352349/", texto: "Mapa para Warcraft III, publicado na Hive Workshop." },
        { nome: "Blood Elf Death Knight", capa: "death-knight.jpg", link: "https://www.hiveworkshop.com/threads/blood-elf-death-knight.373968/", texto: "Um cavaleiro da morte elfo para Warcraft III, publicado na Hive Workshop." },
        { nome: "WC3 Reforged Object Studio", capa: "object-studio.jpg", link: "https://www.hiveworkshop.com/threads/wc3-reforged-object-studio.374219/", texto: "Ferramenta para trabalhar com objetos de Warcraft III: Reforged." },
        { nome: "WC3 Asset Studio", capa: "asset-studio.jpg", link: "https://www.hiveworkshop.com/threads/wc3-asset-studio-v1-0.374195/", texto: "Ferramenta para trabalhar com os recursos visuais de Warcraft III." },
        { nome: "Digimon Online", capa: "digimon-online.jpg", link: "https://www.epicwar.com/maps/351068/", texto: "RPG para Warcraft III em um mapa de 480 × 480. Versão 1.1b, alterada por DarkSir." },
        { nome: "Yoshi Tag", capa: "yoshi-tag.jpg", link: "https://www.epicwar.com/maps/355541/", texto: "Pega-pega para 2 a 8 jogadores em Warcraft III. Versão 4.0, alterada por DarkSir." }
      ]
    }
  ];
})();
