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
        { nome: "Química com Café", capa: "quimica-com-cafe.jpg", link: "https://github.com/devilsir/Quimica-com-cafe", texto: "Jogo de perguntas com roleta, equipes, cronômetro e placar, feito para a sala de aula. Código aberto no GitHub." }
      ]
    },
    {
      tema: "Jogos",
      fala: "Mundos para explorar, alguns para aprender e outros só para dar medo.",
      itens: [
        { nome: "QuimiCraft", capa: "quimicraft.jpg", link: site + "QuimiCraft/", texto: "Um mundo de blocos em que reações e tabela periódica resolvem as missões." },
        { nome: "Noctis Eclipse", capa: "noctis-eclipse.jpg", link: site + "Noctis%20Eclipse/", texto: "RPG de fantasia sombria. Crie um vampiro ou lobisomem e desenvolva suas habilidades." },
        { nome: "The Backrooms", capa: "backrooms.jpg", link: site + "BackRooms/", texto: "Terror e sobrevivência em corredores sem fim. Fotografe, grave e administre o pouco que tiver." },
        { nome: "CHEMCORE: Ruptura Elemental", capa: "chemcore.jpg", link: site + "CHEMCORE-Ruptura-Elemental/", texto: "Ação e Química para o Ensino Médio, com desafios sobre a organização e a transformação da matéria." },
        { nome: "ORBITAL! Defense", capa: "orbital-defense.jpg", link: site + "orbital-defense/", texto: "Defesa orbital em que gravidade, trajetórias e leis de Kepler decidem o tiro." },
        { nome: "Wonder World", capa: "wonder-world.jpg", link: site + "Wonder%20World/", texto: "Terror em primeira pessoa dentro de um complexo de entretenimento abandonado." }
      ]
    },
    {
      tema: "Inglês",
      fala: "Inglês fica mais fácil quando a história depende dele.",
      itens: [
        { nome: "VOICES: Reboot the Story", capa: "voices.jpg", link: site + "VOICES/", texto: "RPG educacional em New Harmony. Missões em inglês recuperam memórias e culturas negras." },
        { nome: "ECHOBOUND", capa: "echobound.jpg", link: site + "Echobound%20the%20lost%20language/", texto: "Um arquipélago perdeu as palavras. Interprete diálogos e pistas para trazê-las de volta." },
        { nome: "English Quest", capa: "english-quest.jpg", link: site + "English-Quest-The-Lost-Signal/", texto: "Uma transmissão misteriosa, pistas escritas, áudios e minijogos para o 6º ao 9º ano." },
        { nome: "Lexicon Aegis", capa: "lexicon-aegis.jpg", link: site + "LEXICON-AEGIS/", texto: "Leitura, vocabulário e missões para o 6º ao 9º ano, com relatórios para quem ensina." }
      ]
    },
    {
      tema: "Modelagem 3D",
      fala: "Personagens, animação e fogo de mentira. Pode cutucar tudo.",
      itens: [
        { nome: "Effects Lab", capa: "effects-lab.jpg", link: site + "effects/", texto: "Escolha um personagem, troque as ações e teste efeitos de fogo, gelo e luz." },
        { nome: "Chora Timbó", capa: "chora-timbo.jpg", link: site + "choratimbo/", texto: "Uma cena de humor em 3D: interaja com o personagem e descubra como ele reage." },
        { nome: "Pocket Companions", capa: "pocket-companions.jpg", link: site + "Pocket-Companions/", texto: "Apollo, Lilith e Pietro em versão de bolso, para alimentar, brincar e ver crescer." }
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
