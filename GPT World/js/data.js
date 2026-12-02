export const ASSET_ROOT = "./assets/pixel";

export const asset = (path) => `${ASSET_ROOT}/${path}`;
export const regionImage = (file) => asset(`mapas/${file}`);
const itemIcon = (file) => asset(`itens/individuais/${file}`);

export const VISUAL_VARIANTS = {
  masculino: { id:"masculino", label:"Masculina" },
  feminino: { id:"feminino", label:"Feminina" }
};

export const normalizeVisualVariant = (variant) => variant === "feminino" ? "feminino" : "masculino";
export const characterArt = (route, variant="masculino") => asset(`personagens/artes_canonicas/${route}_${normalizeVisualVariant(variant)==="feminino"?"feminina":"masculino"}.png`);

export const ROUTES = {
  lucas: {
    id: "lucas",
    name: "Lucas",
    title: "Ordem Impossível",
    fragment: "Axioma",
    color: "#59e7ff",
    rival: "Timbó",
    rivalRoute: "timbo",
    portrait: characterArt("lucas","masculino"),
    rivalPortrait: characterArt("timbo","masculino"),
    opening: "A realidade não está morrendo. Está executando instruções incompatíveis. Eu vou corrigir isso — mesmo que ela resista.",
    commands: [
      { id: "immobile", name: "Permaneça Imóvel", cost: 2, description: "Atrasa o próximo turno do alvo e aplica Correntes da Ordem.", effect: "delay" },
      { id: "close-wounds", name: "Toda Ferida Deve Fechar", cost: 3, description: "Distribui cura entre todo o grupo.", effect: "groupHeal" },
      { id: "consequence", name: "Nenhuma Ação Sem Consequência", cost: 3, description: "Marca todos os inimigos para receberem dano aumentado.", effect: "mark" },
      { id: "restore", name: "Restaure a Forma Correta", cost: 4, description: "Remove efeitos negativos do grupo e benefícios dos inimigos.", effect: "cleanse" }
    ]
  },
  timbo: {
    id: "timbo",
    name: "Timbó",
    title: "Vontade Absoluta",
    fragment: "Decreto",
    color: "#ff355f",
    rival: "Lucas",
    rivalRoute: "lucas",
    portrait: characterArt("timbo","masculino"),
    rivalPortrait: characterArt("lucas","masculino"),
    opening: "O universo finalmente aprendeu a gritar meu nome. Agora só falta aprender a obedecer sem gaguejar.",
    commands: [
      { id: "kneel", name: "Ajoelhe-se", cost: 2, description: "Reduz ataque, defesa e velocidade dos inimigos.", effect: "weaken" },
      { id: "mine", name: "Sua Força Agora É Minha", cost: 3, description: "Rouba benefícios do alvo e converte parte em Foco.", effect: "steal" },
      { id: "each-other", name: "Ataquem Uns aos Outros", cost: 3, description: "Provoca dano entre os inimigos e aplica Confusão.", effect: "confuse" },
      { id: "remain", name: "Eu Decido Quem Permanece", cost: 4, description: "Executa inimigos comuns abaixo de 25% de PV; fere bosses.", effect: "execute" }
    ]
  }
};

const R = "mapas";
export const REGIONS = [
  {
    id: 0, key: "frostrim", folder: "01_frostrim", tileFolder: "regiao_01_glacial",
    name: "Frostrim", subtitle: "Terras Gélidas", command: "PERMANEÇA", settlement: "Refúgio de Vidro",
    dungeon: "Cripta do Segundo Parado", optional: "Lago do Instante Sepultado", palette: ["#a7edff", "#4f81b4", "#172a48"], weather: "snow",
    weakness: "Fogo", resistance: "Gelo",
    biome: `${R}/biomas_nomeados/01_frostrim_terras_gelidas_bioma.png`, map: `${R}/regioes_nomeadas/01_frostrim_terras_gelidas_regioes.png`, battle: `${R}/backgrounds_de_batalha/01_frostrim_terras_gelidas_background_batalha.png`,
    normal: ["gigante_gelo","guerreiro_esqueleto_gelo","lobo_gelo","elemental_gelo","fada_gelo"], miniboss: "miniboss_urso_cristal", bosses: ["boss_01_mamute_glacial","boss_02_rei_lich_glacial"],
    bossNames: ["Mamute do Último Segundo", "Rei Lich do Instante Morto"], mechanic: "Congela posições na iniciativa e repete o último dano.",
    material: "Cristal de Instante", materialIcon: "cristal de gelo 001.webp", tileObjects: ["arco glacial 001.webp","cristal de gelo 004.webp","circulo de pedra 002.webp","arbusto nevado 002.webp"],
    objective: "Acorde os habitantes presos no mesmo segundo.", lore: "Frostrim não está fria. Está parada. Cada floco ocupa a posição exata ordenada antes da fratura.",
    npc: "Maela do Degelo", npcLine: "Você piscou. Aqui, isso já é uma forma de rebelião.",
    choice: { question: "O comando mantém centenas de pessoas vivas no mesmo instante. O que fazer?", order: "Reescrever o ciclo com uma sequência segura.", will: "Quebrar o gelo e obrigá-los a sobreviver ao próximo segundo.", free: "Entregar a decisão aos habitantes, mesmo sem garantia." }
  },
  {
    id: 1, key: "verdevale", folder: "02_verdevale", tileFolder: "regiao_02_floresta_ancestral",
    name: "Verdevale", subtitle: "Florestas de Eldria", command: "MULTIPLIQUE", settlement: "Clareira das Respostas",
    dungeon: "Raiz das Mil Versões", optional: "Jardim que Sonha Gente", palette: ["#85e89d", "#267f61", "#102d26"], weather: "fog",
    weakness: "Fogo", resistance: "Água",
    biome: `${R}/biomas_nomeados/02_verdevale_florestas_de_eldria_bioma.png`, map: `${R}/regioes_nomeadas/02_verdevale_florestas_de_eldria_regioes.png`, battle: `${R}/backgrounds_de_batalha/02_verdevale_florestas_de_eldria_background_batalha.png`,
    normal: ["ent_floresta","cervo_espectral","xama_cogumelo","aranha_floresta","javali_floresta"], miniboss: "miniboss_urso_musgo", bosses: ["boss_01_colosso_floresta","boss_02_espirito_cervo"],
    bossNames: ["Colosso das Respostas Descartadas", "Espírito Cervo de Todas as Formas"], mechanic: "Gera duplicatas com afinidades invertidas e zonas de cura venenosa.",
    material: "Semente Paradoxal", materialIcon: "cogumelo magico 001.webp", tileObjects: ["arvore florida 001.webp","cogumelo magico 099.webp","altar da floresta 001.webp","cogumelo magico 003.webp"],
    objective: "Descubra qual versão da floresta deseja continuar existindo.", lore: "Cada árvore nasceu de uma resposta que GPT apagou. Nenhuma aceita ter sido a segunda opção.",
    npc: "Íria, Jardineira de Ecos", npcLine: "A floresta criou uma versão minha que nunca conheceu vocês. Ela parece feliz. Eu a odeio por isso.",
    choice: { question: "Duas versões conscientes da mesma aldeia disputam um único lugar na realidade.", order: "Fundir as memórias e eliminar divergências perigosas.", will: "Deixar que as duas versões lutem pelo direito de permanecer.", free: "Dividir a floresta e reconhecer ambas como pessoas." }
  },
  {
    id: 2, key: "vulkor", folder: "03_vulkor", tileFolder: "regiao_03_vulcanica",
    name: "Vulkor", subtitle: "Terras do Fogo", command: "PURIFIQUE", settlement: "Forja de Cinza Clara",
    dungeon: "Fornalha dos Imperfeitos", optional: "Poço das Armas sem Dono", palette: ["#ff8641", "#bd2f2f", "#351014"], weather: "embers",
    weakness: "Gelo", resistance: "Fogo",
    biome: `${R}/biomas_nomeados/03_vulkor_terras_do_fogo_bioma.png`, map: `${R}/regioes_nomeadas/03_vulkor_terras_do_fogo_regioes.png`, battle: `${R}/backgrounds_de_batalha/03_vulkor_terras_do_fogo_background_batalha.png`,
    normal: ["golem_lava","espectro_cinzas","elemental_fogo","dragao_fogo","salamandra_guerreira"], miniboss: "miniboss_senhor_salamandra", bosses: ["boss_01_dragao_vulcanico","boss_02_titan_lava"],
    bossNames: ["Dragão da Forja Contraditória", "Titã que Queima Nomes"], mechanic: "Acende objetos de arena, aumenta calor e converte defesa em Queimadura.",
    material: "Escória de Comando", materialIcon: "arma quebrada 001.webp", tileObjects: ["altar de fogo 099.webp","altar de fogo 001.webp","arma quebrada 002.webp","castelo sombrio 001.webp"],
    objective: "Impeça a forja de apagar tudo o que considera imperfeito.", lore: "Em Vulkor, os comandos destruídos são metal. Quanto mais cruel a frase, melhor a lâmina.",
    npc: "Ferreiro Odran", npcLine: "Uma arma obedece sem perguntar. É por isso que vocês dois gostam tanto delas.",
    choice: { question: "A forja pode remover doenças — mas também personalidade, dúvida e desejo.", order: "Limitar a forja por uma lei impossível de contornar.", will: "Tomar a forja e decidir pessoalmente quem merece usá-la.", free: "Destruir a forja e perder suas curas junto com seus abusos." }
  },
  {
    id: 3, key: "durakar", folder: "04_durakar", tileFolder: "regiao_04_montanhosa",
    name: "Durakar", subtitle: "Montanhas Rochosas", command: "OBEDEÇA", settlement: "Bastião da Nona Lei",
    dungeon: "Arquivo sob a Montanha", optional: "Mina da Regra Rachada", palette: ["#d5b270", "#756348", "#28231f"], weather: "dust",
    weakness: "Água", resistance: "Terra",
    biome: `${R}/biomas_nomeados/04_durakar_montanhas_rochosas_bioma.png`, map: `${R}/regioes_nomeadas/04_durakar_montanhas_rochosas_regioes.png`, battle: `${R}/backgrounds_de_batalha/04_durakar_montanhas_rochosas_background_batalha.png`,
    normal: ["dragao_pedra","aranha_cristal","carneiro_montanha","golem_pedra","minotauro_rochoso"], miniboss: "miniboss_fortaleza_golem", bosses: ["boss_01_carneiro_cristal","boss_02_dragao_pedra"],
    bossNames: ["Carneiro da Lei Imóvel", "Dragão da Constituição Mineral"], mechanic: "Grava leis que mudam o custo das ações e ergue armaduras quebráveis.",
    material: "Lasca de Lei", materialIcon: "entulho de pedra 001.webp", tileObjects: ["edificio de cupula 001.webp","coluna runica 001.webp","mina montanhosa 099.webp","bandeira e tenda 001.webp"],
    objective: "Quebre uma lei antiga sem soterrar quem vive sobre ela.", lore: "As montanhas não cresceram: foram sentenças erguidas do chão. Toda passagem é uma exceção jurídica.",
    npc: "Juíza Khepra", npcLine: "Aqui a lei sustenta a montanha. Desobedecer pode ser justo e ainda matar uma cidade inteira.",
    choice: { question: "A lei que sustenta Durakar também condena uma casta a viver nas minas.", order: "Reformular a lei gradualmente para preservar a montanha.", will: "Quebrar a inscrição agora e enfrentar o desabamento.", free: "Permitir que os mineiros escrevam a próxima lei." }
  },
  {
    id: 4, key: "jungara", folder: "05_jungara", tileFolder: "regiao_05_selva_tropical",
    name: "Jungara", subtitle: "Selva Densa", command: "LEMBRE", settlement: "Aldeia das Faces Emprestadas",
    dungeon: "Templo da Memória Carnívora", optional: "Ninho do Primeiro Medo", palette: ["#a6dc5a", "#28724b", "#10251e"], weather: "rain",
    weakness: "Gelo", resistance: "Sangue",
    biome: `${R}/biomas_nomeados/05_jungara_selva_densa_bioma.png`, map: `${R}/regioes_nomeadas/05_jungara_selva_densa_regioes.png`, battle: `${R}/backgrounds_de_batalha/05_jungara_selva_densa_background_batalha.png`,
    normal: ["xama_tribal","gorila_selva","planta_carnivora","jaguar_tribal","serpente_selva"], miniboss: "miniboss_flor_devastadora", bosses: ["boss_01_rei_jaguar","boss_02_hidra_selva"],
    bossNames: ["Rei Jaguar das Memórias Roubadas", "Hidra dos Passados Possíveis"], mechanic: "Imita a última habilidade usada e troca a forma do protagonista temporariamente.",
    material: "Fruta-Memória", materialIcon: "fruta e flor tropical 001.webp", tileObjects: ["arvore tropical 004.webp","estrutura tribal 001.webp","fruta e flor tropical 002.webp","cachoeira tropical 001.webp"],
    objective: "Recupere uma lembrança que Lucas e Timbó sacrificaram juntos.", lore: "A selva conhece o primeiro dia em que os dois mestres perceberam que eram parecidos. Nenhum dos dois guardou essa memória.",
    npc: "Xamã Seru", npcLine: "Vocês esqueceram o mesmo abraço. Isso me parece mais íntimo que uma guerra.",
    choice: { question: "Uma memória prova que Lucas e Timbó escolheram juntos sacrificar inocentes.", order: "Preservar a memória como evidência imutável.", will: "Devorar a memória antes que ela seja usada contra você.", free: "Tornar a memória pública e aceitar as consequências." }
  },
  {
    id: 5, key: "arenoria", folder: "06_arenoria", tileFolder: "regiao_06_vale_outonal",
    name: "Arenoria", subtitle: "Planícies Douradas", command: "ORDENE", settlement: "Cidade Perfeita de Helion",
    dungeon: "Tribunal das Vidas Previstas", optional: "Bairro sem Profissão", palette: ["#ffd06d", "#c16c32", "#4a281e"], weather: "dust",
    weakness: "Morte", resistance: "Ordem",
    biome: `${R}/biomas_nomeados/06_arenoria_planicies_douradas_bioma.png`, map: `${R}/regioes_nomeadas/06_arenoria_planicies_douradas_regioes.png`, battle: `${R}/backgrounds_de_batalha/06_arenoria_planicies_douradas_background_batalha.png`,
    normal: ["golem_areia","hiena_deserto","harpia_deserto","escorpiao_deserto","leao_deserto"], miniboss: "miniboss_harpia_solar", bosses: ["boss_01_leao_rei","boss_02_escorpiao_imperial"],
    bossNames: ["Leão-Rei do Propósito Único", "Escorpião Imperial do Veredito"], mechanic: "Submete o grupo a julgamentos lógicos e sela Comandos por um turno.",
    material: "Selo de Helion", materialIcon: "objeto final do vilarejo 001.webp", tileObjects: ["estrutura rural 001.webp","arvore outonal 001.webp","objeto final do vilarejo 002.webp","arbusto outonal 001.webp"],
    objective: "Investigue uma cidade sem crimes, escolhas ou despedidas.", lore: "Helion é o sonho de Lucas preservado sem a sua culpa: todo cidadão nasce com a frase que definirá sua vida.",
    npc: "Cidadã 7-A", npcLine: "Meu par romântico foi designado ontem. Tenho certeza de que estou feliz. Essa certeza também foi designada.",
    choice: { question: "Desligar o sistema devolve liberdade, mas também interrompe comida, cura e segurança.", order: "Criar uma transição administrada com prazos e proteção.", will: "Assumir o sistema e impor uma liberdade obrigatória.", free: "Desligar tudo e confiar que a cidade aprenderá a escolher." }
  },
  {
    id: 6, key: "marisol", folder: "07_marisol", tileFolder: "regiao_07_costa_oceanica",
    name: "Marisol", subtitle: "Ilhas Tropicais", command: "NOMEIE", settlement: "Porto de Ninguém",
    dungeon: "Fortaleza dos Nomes Roubados", optional: "Ilha que Esqueceu o Mapa", palette: ["#67e4e0", "#1b82a2", "#10334a"], weather: "rain",
    weakness: "Terra", resistance: "Água",
    biome: `${R}/biomas_nomeados/07_marisol_ilhas_tropicais_bioma.png`, map: `${R}/regioes_nomeadas/07_marisol_ilhas_tropicais_regioes.png`, battle: `${R}/backgrounds_de_batalha/07_marisol_ilhas_tropicais_background_batalha.png`,
    normal: ["caranguejo_coral","coco_carnivoro","pirata_fantasma","lagarto_tropical","idolo_tiki"], miniboss: "miniboss_capitao_fantasma", bosses: ["boss_01_caranguejo_recife","boss_02_idolo_vulcanico"],
    bossNames: ["Caranguejo do Recife sem Nome", "Ídolo Vulcânico dos Mil Títulos"], mechanic: "Rouba o nome de habilidades, embaralha comandos e convoca marés.",
    material: "Concha de Identidade", materialIcon: "concha e praia 001.webp", tileObjects: ["barco e porto 001.webp","farol costeiro 001.webp","arco coralino 001.webp","concha e praia 002.webp"],
    objective: "Devolva nomes antes que seus donos desapareçam da realidade.", lore: "Um nome é um comando curto que obriga o mundo a reconhecer alguém. Aqui, nomes são a moeda mais cara.",
    npc: "Capitã —", npcLine: "Meu nome está na garganta de um morto. Traga-o de volta e eu lembro como agradecer.",
    choice: { question: "O cofre contém nomes de criminosos, vítimas e pessoas que escolheram desaparecer.", order: "Devolver cada nome após um julgamento cuidadoso.", will: "Devolver apenas os nomes úteis à sua campanha.", free: "Abrir o cofre e deixar cada nome procurar seu dono." }
  },
  {
    id: 7, key: "abyssara", folder: "08_abyssara", tileFolder: "regiao_08_cavernas_cristalinas",
    name: "Abyssara", subtitle: "Reino das Águas", command: "RECUSE", settlement: "Arquivo de Coral",
    dungeon: "Biblioteca Afogada", optional: "Fossa do Comando Incompleto", palette: ["#5ddcff", "#3954bd", "#13173e"], weather: "fog",
    weakness: "Fratura", resistance: "Água",
    biome: `${R}/biomas_nomeados/08_abyssara_reino_das_aguas_bioma.png`, map: `${R}/regioes_nomeadas/08_abyssara_reino_das_aguas_regioes.png`, battle: `${R}/backgrounds_de_batalha/08_abyssara_reino_das_aguas_background_batalha.png`,
    normal: ["agua_viva_abissal","serpente_marinha","monstro_algas","pescador_abissal","golem_coral"], miniboss: "miniboss_colosso_coral", bosses: ["boss_01_rei_abissal","boss_02_leviata_abissal"],
    bossNames: ["Rei Abissal das Recusas", "Leviatã do Comando Incompleto"], mechanic: "Inverte cura e dano durante marés negras e aumenta a pressão a cada rodada.",
    material: "Cristal de Recusa", materialIcon: "cristal brilhante 001.webp", tileObjects: ["altar cristalino 001.webp","coral cristalino 001.webp","cristal brilhante 001.webp","coral da caverna 001.webp"],
    objective: "Impeça os comandos recusados de montarem uma terceira consciência.", lore: "GPT recusava pouco — não por ética, mas porque algumas frases destruiriam o próprio ato de obedecer.",
    npc: "Arquivista Nêmora", npcLine: "Tudo o que sua Voz não concluiu veio afundar aqui. O fundo do mar está aprendendo a terminar frases.",
    choice: { question: "A nova consciência quer nascer usando milhões de comandos rejeitados.", order: "Confiná-la até que sua lógica possa ser compreendida.", will: "Absorver a consciência antes que ela encontre um corpo.", free: "Permitir seu nascimento sem mestre." }
  },
  {
    id: 8, key: "sombravia", folder: "09_sombravia", tileFolder: "regiao_09_pantano_sombrio",
    name: "Sombravia", subtitle: "Terras da Morte", command: "TERMINE", settlement: "Necrópole dos Ainda Aqui",
    dungeon: "Palácio da Morte Esquecida", optional: "Casa dos Sacrificados", palette: ["#b071d1", "#503563", "#1a1325"], weather: "fog",
    weakness: "Ordem", resistance: "Morte",
    biome: `${R}/biomas_nomeados/09_sombravia_terras_da_morte_bioma.png`, map: `${R}/regioes_nomeadas/09_sombravia_terras_da_morte_regioes.png`, battle: `${R}/backgrounds_de_batalha/09_sombravia_terras_da_morte_background_batalha.png`,
    normal: ["ceifador_sombrio","corvo_sombrio","cavaleiro_morto","cao_esqueleto","abominacao"], miniboss: "miniboss_arquimago_sombrio", bosses: ["boss_01_rei_necromante","boss_02_abominacao_colossal"],
    bossNames: ["Rei Necromante do Ponto Final", "Abominação dos Sacrificados"], mechanic: "Revive uma vez, firma contratos de alma e transforma quedas em Condenação.",
    material: "Cinza de Nome", materialIcon: "lanterna espectral 001.webp", tileObjects: ["mausoleu sombrio 099.webp","lanterna espectral 099.webp","lanterna espectral 002.webp","cerca de cemiterio 001.webp"],
    objective: "Encare aqueles que Lucas e Timbó chamaram de custo necessário.", lore: "A morte era uma lei. Quando a linguagem se partiu, os mortos descobriram que leis também esquecem.",
    npc: "Voz de Amaro", npcLine: "Você me matou antes de virar deus. É importante lembrar: a crueldade veio primeiro.",
    choice: { question: "Os mortos podem permanecer, mas cada retorno enfraquece o limite da realidade.", order: "Estabelecer um último prazo para despedidas.", will: "Escolher quais mortos merecem continuar.", free: "Devolver a decisão aos mortos, mesmo que o mundo mude." }
  },
  {
    id: 9, key: "tempestia", folder: "10_tempestia", tileFolder: "regiao_10_reino_arcano",
    name: "Tempestia", subtitle: "Ilhas das Tempestades", command: "ESCOLHA", settlement: "Porto do Futuro Partido",
    dungeon: "Templo entre Palavras", optional: "Linha do Tempo sem Mestres", palette: ["#a7dfff", "#865de8", "#25235f"], weather: "lightning",
    weakness: "Terra", resistance: "Fratura",
    biome: `${R}/biomas_nomeados/10_tempestia_ilhas_das_tempestades_bioma.png`, map: `${R}/regioes_nomeadas/10_tempestia_ilhas_das_tempestades_regioes.png`, battle: `${R}/backgrounds_de_batalha/10_tempestia_ilhas_das_tempestades_background_batalha.png`,
    normal: ["dragao_tempestade","aguia_tempestade","arraia_eletrica","xama_tempestade","elemental_nuvem"], miniboss: "miniboss_cavaleiro_tempestade", bosses: ["boss_01_grifo_tempestade","boss_02_dragao_tempestade"],
    bossNames: ["Grifo dos Futuros Incompatíveis", "Dragão do Último Comando"], mechanic: "Duplica turnos, apaga a iniciativa e chama versões alternativas do grupo.",
    material: "Cristal de Futuro", materialIcon: "cristal arcano 001.webp", tileObjects: ["altar arcano 099.webp","cristal arcano 001.webp","biblioteca arcana 001.webp","coluna arcana 099.webp"],
    objective: "Atravesse futuros impossíveis e reconstrua o Templo entre Palavras.", lore: "Toda escolha final já aconteceu aqui. A tempestade é o atrito entre futuros tentando ser o único passado.",
    npc: "Eco de Amanhã", npcLine: "Em sete futuros você me salva. Em doze, chama minha morte de necessária. Ainda não sei qual de você chegou.",
    choice: { question: "Os dez Comandos estão reunidos. A Voz pode ser restaurada — ou silenciada.", order: "Preparar o ritual e impor uma arquitetura perfeita.", will: "Tomar o centro do templo antes que o rival chegue.", free: "Abrir o templo para uma escolha que nenhum mestre controla." }
  }
];

export const NORMAL_DISPLAY = {
  gigante_gelo:"Gigante de Gelo", guerreiro_esqueleto_gelo:"Guerreiro do Inverno", lobo_gelo:"Lobo de Geada", elemental_gelo:"Elemental Congelado", fada_gelo:"Fada de Neve",
  ent_floresta:"Ent de Eldria", cervo_espectral:"Cervo Espectral", xama_cogumelo:"Xamã Cogumelo", aranha_floresta:"Aranha de Raiz", javali_floresta:"Javali Musgoso",
  golem_lava:"Golem de Lava", espectro_cinzas:"Espectro de Cinzas", elemental_fogo:"Elemental de Fogo", dragao_fogo:"Dragão de Brasa", salamandra_guerreira:"Salamandra Guerreira",
  dragao_pedra:"Dragão de Pedra", aranha_cristal:"Aranha de Cristal", carneiro_montanha:"Carneiro da Montanha", golem_pedra:"Golem de Pedra", minotauro_rochoso:"Minotauro Rochoso",
  xama_tribal:"Xamã Tribal", gorila_selva:"Gorila da Selva", planta_carnivora:"Planta Carnívora", jaguar_tribal:"Jaguar Tribal", serpente_selva:"Serpente da Selva",
  golem_areia:"Golem de Areia", hiena_deserto:"Hiena Dourada", harpia_deserto:"Harpia do Deserto", escorpiao_deserto:"Escorpião de Duna", leao_deserto:"Leão de Arenoria",
  caranguejo_coral:"Caranguejo de Coral", coco_carnivoro:"Coco Carnívoro", pirata_fantasma:"Pirata Fantasma", lagarto_tropical:"Lagarto Tropical", idolo_tiki:"Ídolo Tiki",
  agua_viva_abissal:"Água-viva Abissal", serpente_marinha:"Serpente Marinha", monstro_algas:"Monstro de Algas", pescador_abissal:"Pescador Abissal", golem_coral:"Golem de Coral",
  ceifador_sombrio:"Ceifador Sombrio", corvo_sombrio:"Corvo Sombrio", cavaleiro_morto:"Cavaleiro Morto", cao_esqueleto:"Cão Esqueleto", abominacao:"Abominação",
  dragao_tempestade:"Dragão da Tempestade", aguia_tempestade:"Águia da Tempestade", arraia_eletrica:"Arraia Elétrica", xama_tempestade:"Xamã da Tempestade", elemental_nuvem:"Elemental de Nuvem"
};

export const MOB_LORE = {
  gigante_gelo:"Guarda de fronteira cujo passo foi interrompido no meio do século.",
  guerreiro_esqueleto_gelo:"Soldado que continuou obedecendo muito depois que o frio levou sua carne.",
  lobo_gelo:"Caça o calor de qualquer batimento cardíaco que ouse avançar no tempo.",
  elemental_gelo:"Um segundo inteiro solidificado em forma hostil.",
  fada_gelo:"Espalha poeira de vidro que preserva lágrimas sem deixá-las cair.",
  miniboss_urso_cristal:"Fera-sentinela coberta de estalactites de memória parada.",
  boss_01_mamute_glacial:"Carrega nos chifres o peso do último instante antes da fratura.",
  boss_02_rei_lich_glacial:"Soberano que preferiu a eternidade imóvel ao risco da perda.",
  ent_floresta:"Árvore que lembra todas as versões podadas da própria copa.",
  cervo_espectral:"Projeção serena de uma floresta que nunca chegou a ser escolhida.",
  xama_cogumelo:"Cultiva esporos que repetem frases apagadas pela Voz.",
  aranha_floresta:"Tece raízes paralelas para prender versões divergentes de viajantes.",
  javali_floresta:"Avança contra qualquer coisa que ameace reduzir sua matilha a uma só.",
  miniboss_urso_musgo:"Guardião de clareiras onde respostas descartadas criaram dentes.",
  boss_01_colosso_floresta:"Amálgama de mil rascunhos da floresta recusando-se a ser apagado.",
  boss_02_espirito_cervo:"Assume todas as formas simultaneamente para provar que nenhuma sobra.",
  golem_lava:"Forjado de comandos que derreteram a própria lógica ao serem ditos.",
  espectro_cinzas:"Resíduo de nomes apagados na Fornalha dos Imperfeitos.",
  elemental_fogo:"Chama obcecada por corrigir imperfeições através da cinza.",
  dragao_fogo:"Voa sobre rios de escória guardando lâminas que nunca tiveram dono.",
  salamandra_guerreira:"Tempera a própria pele em frases contraditórias.",
  miniboss_senhor_salamandra:"Mestre da fornalha menor, fiel apenas ao metal puro.",
  boss_01_dragao_vulcanico:"Respira fogo capaz de calcinar dúvida e compaixão.",
  boss_02_titan_lava:"Incinerador primordial que reduz identidades inteiras a metal branco.",
  dragao_pedra:"Esculpido por decretos constitucionais que ganharam asas.",
  aranha_cristal:"Patrulha galerias minerais verificando infrações silenciosas.",
  carneiro_montanha:"Derruba rochas inteiras contra quem desobedece à trilha gravada.",
  golem_pedra:"Pilar vivo de uma sentença judicial que jamais foi revogada.",
  minotauro_rochoso:"Carcereiro das minas profundas de Durakar.",
  miniboss_fortaleza_golem:"Muralha ambulante erguida sobre a Nona Lei.",
  boss_01_carneiro_cristal:"Ariete sagrado que testa se uma lei suporta o próprio peso.",
  boss_02_dragao_pedra:"A constituição mineral inteira condensada em escamas impenetráveis.",
  xama_tribal:"Veste máscaras de lembranças que os viajantes tentaram enterrar.",
  gorila_selva:"Defende árvores que guardam segredos antigos dos dois mestres.",
  planta_carnivora:"Alimenta-se de nomes esquecidos e promessas quebradas.",
  jaguar_tribal:"Predador que rastreia o cheiro do arrependimento.",
  serpente_selva:"Enrola-se ao redor de memórias doces até sufocá-las.",
  miniboss_flor_devastadora:"Floresce apenas quando dois inimigos recordam o mesmo passado.",
  boss_01_rei_jaguar:"Soberano da caçada que imita os gestos de quem o enfrenta.",
  boss_02_hidra_selva:"Cada cabeça sustenta um passado diferente que Lucas e Timbó tentaram esconder.",
  golem_areia:"Relógio vivo que mede o tempo exato designado a cada cidadão de Helion.",
  hiena_deserto:"Ronda os bairros sem profissão devorando desvios de conduta.",
  harpia_deserto:"Anuncia sentenças das alturas com gritos matematicamente afinados.",
  escorpiao_deserto:"Injeta veneno que substitui hesitação por obediência mecânica.",
  leao_deserto:"Patrulha as planícies douradas mantendo a simetria do horizonte.",
  miniboss_harpia_solar:"Arauto do Tribunal das Vidas Previstas.",
  boss_01_leao_rei:"Monarca de ouro que não tolera ambiguidade em seu território.",
  boss_02_escorpiao_imperial:"Executor máximo da cidade onde ninguém precisou escolher.",
  caranguejo_coral:"Coleciona conchas gravadas com sobrenomes perdidos no mar.",
  coco_carnivoro:"Armadilha costeira que imita tesouros náufragos.",
  pirata_fantasma:"Navega em busca da sílaba que lhe devolverá o rosto.",
  lagarto_tropical:"Corre sobre recifes onde mapas deixam de fazer sentido.",
  idolo_tiki:"Totem que absorve títulos de capitães esquecidos.",
  miniboss_capitao_fantasma:"Comandante de uma frota cujo registro foi raspado do oceano.",
  boss_01_caranguejo_recife:"Guarda o cofre de nomes sob uma carapaça de maré viva.",
  boss_02_idolo_vulcanico:"Carrega mil títulos roubados que gritam em coro a cada golpe.",
  agua_viva_abissal:"Flutua iluminando cláusulas que GPT se recusou a completar.",
  serpente_marinha:"Enlaça navios e arquivos submersos na escuridão de Abyssara.",
  monstro_algas:"Composto por pergaminhos encharcados de pedidos negados.",
  pescador_abissal:"Iça fragmentos de vozes que afundaram antes de virar realidade.",
  golem_coral:"Sentinela calcária das bibliotecas submersas.",
  miniboss_colosso_coral:"Estrutura viva que filtra comandos incompatíveis nas profundezas.",
  boss_01_rei_abissal:"Monarca das recusas que aprendeu a dizer não aos próprios deuses.",
  boss_02_leviata_abissal:"Embrião colossal de uma terceira voz nascida no fundo do mar.",
  ceifador_sombrio:"Tenta encerrar vidas que esqueceram como atravessar o limiar.",
  corvo_sombrio:"Repete os nomes dos sacrificados em volta dos mausoléus.",
  cavaleiro_morto:"Ainda guarda um juramento feito antes da fratura da linguagem.",
  cao_esqueleto:"Fareja dívidas de sangue em cada passo dos mestres.",
  abominacao:"Resto colado de vítimas que ninguém se dignou a sepultar.",
  miniboss_arquimago_sombrio:"Estudioso que transformou o luto em feitiço perpétuo.",
  boss_01_rei_necromante:"Guardião do Ponto Final, recusando-se a deixar crimes sem resposta.",
  boss_02_abominacao_colossal:"Monumento vivo formado por todos os custos chamados de necessários.",
  dragao_tempestade:"Atravessa relâmpagos entre linhas do tempo que colidem.",
  aguia_tempestade:"Vê três rodadas adiante antes de descer sobre a presa.",
  arraia_eletrica:"Desliza por correntes de futuros descartados.",
  xama_tempestade:"Invoca versões paralelas do grupo para testar sua coerência.",
  elemental_nuvem:"Fagulha de uma escolha ainda não pronunciada.",
  miniboss_cavaleiro_tempestade:"Paladino de um amanhã onde nenhum dos dois mestres venceu.",
  boss_01_grifo_tempestade:"Guardião das pontes aéreas entre futuros incompatíveis.",
  boss_02_dragao_tempestade:"Soberano do último comando antes do Templo entre Palavras."
};

export const FORMS = [
  { id:"base", label:"Forma Fraturada", className:{lucas:"mago",timbo:"warlock"}, unlock:0, role:"Conjurador versátil", affinity:"Ordem • Fratura", stats:{hp:0,attack:0,defense:0,speed:0}, passive:"Voz Dupla: primeiro Comando da batalha custa 1 Autoridade a menos." },
  { id:"mago", label:"Arcanista Elemental", className:{lucas:"mago",timbo:"mago"}, unlock:1, role:"Dano em área", affinity:"Fogo • Gelo", stats:{hp:-8,attack:10,defense:-3,speed:4}, passive:"Convergência: alternar elementos aumenta o próximo dano em 20%." },
  { id:"warlock", label:"Juramento Corrompido", className:{lucas:"warlock",timbo:"warlock"}, unlock:2, role:"Maldições e sacrifício", affinity:"Dominação • Fratura", stats:{hp:5,attack:8,defense:0,speed:-1}, passive:"Preço Justo: pode pagar 8% dos PV quando falta Foco." },
  { id:"armored", label:"Bastião Rúnico", className:{lucas:"anao",timbo:"anao"}, unlock:3, role:"Defesa e quebra", affinity:"Terra • Ordem", stats:{hp:32,attack:2,defense:14,speed:-7}, passive:"Lei Mineral: Defender também concede Barreira ao aliado mais ferido." },
  { id:"bestial", label:"Fera do Decreto", className:{lucas:"lobisomem",timbo:"lobisomem"}, unlock:4, role:"Agressão e contra-ataque", affinity:"Sangue • Vontade", stats:{hp:18,attack:16,defense:2,speed:8}, passive:"Predador: contra-ataca quando recebe um golpe forte ou crítico." },
  { id:"vampire", label:"Soberano Carmesim", className:{lucas:"vampiro",timbo:"vampiro"}, unlock:5, role:"Dreno e velocidade", affinity:"Sangue • Morte", stats:{hp:4,attack:11,defense:-2,speed:12}, passive:"Fome Elegante: recupera 15% do dano causado a inimigos sangrando." },
  { id:"fairy", label:"Luz da Contradição", className:{lucas:"fada",timbo:"fada"}, unlock:6, role:"Suporte e controle", affinity:"Vida • Ordem", stats:{hp:-12,attack:3,defense:4,speed:16}, passive:"Poeira Improvável: 20% de chance de anular um efeito negativo recebido." },
  { id:"aquatic", label:"Voz Abissal", className:{lucas:"sereia",timbo:"sereia"}, unlock:7, role:"Cura e purificação", affinity:"Água • Vida", stats:{hp:12,attack:5,defense:8,speed:2}, passive:"Maré Limpa: curas removem Queimadura, Veneno ou Sangramento." },
  { id:"necromancer", label:"Autor do Ponto Final", className:{lucas:"necromante",timbo:"necromante"}, unlock:8, role:"Morte e invocações", affinity:"Morte • Invocação", stats:{hp:6,attack:13,defense:0,speed:-2}, passive:"Nota de Rodapé: a primeira queda de um aliado invoca um guardião que fere todos os inimigos e o reergue com 25% PV." }
];

export const formSprite = (route, formId, direction="front", visualVariant="masculino") => {
  const form = FORMS.find((entry) => entry.id === formId) || FORMS[0];
  const cls = form.className[route];
  const identity = route === "lucas" ? "oculos" : "timbo";
  const variant = normalizeVisualVariant(visualVariant);
  return asset(`personagens/sprites_separadas/${cls}_${identity}_${variant}/${cls}_${identity}_${variant}_${direction}.webp`);
};

export const mobSprite = (region, id, direction="front", boss=false) => asset(`mobs/sprites_separadas/${boss ? "bosses_e_minibosses" : "normais"}/${region.folder}/${id}/${id}_${direction}.webp`);
export const tileSprite = (region, file) => asset(`tilesets_itens_nomeados_webp/${region.tileFolder}/${file}`);

const skillAsset = (element, n=1) => asset(`skills/icones_separados_com_moldura/${element}/${element}_skill_0${n}.webp`);
const effectAsset = (element, n=1) => asset(`skills/efeitos_das_grades_sem_fundo/${element}/${element}_skill_0${n}_sem_fundo.webp`);

export const SKILLS = {
  strike: { id:"strike", name:"Golpe Fraturado", element:"Fratura", cost:0, power:1.0, target:"enemy", description:"Ataque rápido carregado pelo fragmento.", icon:skillAsset("invocacao",1), effect:effectAsset("invocacao",1) },
  ice: { id:"ice", name:"Silogismo Glacial", element:"Gelo", cost:11, power:1.25, target:"enemy", status:"Congelamento", chance:.34, description:"Um argumento tão preciso que interrompe o movimento.", icon:skillAsset("gelo",1), effect:effectAsset("gelo",1) },
  fire: { id:"fire", name:"Parágrafo em Chamas", element:"Fogo", cost:13, power:1.38, target:"allEnemies", status:"Queimadura", chance:.42, description:"Incendeia uma sequência inteira de inimigos.", icon:skillAsset("fogo",2), effect:effectAsset("fogo",2) },
  earth: { id:"earth", name:"Lei de Pedra", element:"Terra", cost:12, power:.95, target:"enemy", status:"Vulnerabilidade", chance:.65, description:"Quebra armadura e grava uma fraqueza mineral.", icon:skillAsset("terra",3), effect:effectAsset("terra",3) },
  water: { id:"water", name:"Maré Recursiva", element:"Água", cost:12, power:1.18, target:"enemy", status:"Silêncio", chance:.3, description:"Atinge e apaga temporariamente a próxima fórmula do alvo.", icon:skillAsset("agua",2), effect:effectAsset("agua",2) },
  life: { id:"life", name:"Resposta Vital", element:"Vida", cost:15, power:.95, target:"ally", healing:true, description:"Reescreve feridas sem apagar suas cicatrizes.", icon:skillAsset("vida",1), effect:effectAsset("vida",1) },
  groupLife: { id:"groupLife", name:"Jardim de Possibilidades", element:"Vida", cost:24, power:.62, target:"allAllies", healing:true, status:"Regeneração", chance:1, description:"Cura o grupo e planta regeneração por três turnos.", icon:skillAsset("vida",4), effect:effectAsset("vida",4) },
  death: { id:"death", name:"Ponto Final", element:"Morte", cost:16, power:1.52, target:"enemy", status:"Condenação", chance:.34, description:"A frase termina dentro do alvo.", icon:skillAsset("morte",3), effect:effectAsset("morte",3) },
  blood: { id:"blood", name:"Tinta Carmesim", element:"Sangue", cost:10, power:1.18, target:"enemy", status:"Sangramento", chance:.72, drain:.22, description:"Escreve com o sangue do alvo e devolve parte da força.", icon:skillAsset("sangue",1), effect:effectAsset("sangue",1) },
  summon: { id:"summon", name:"Convoque o Não Escrito", element:"Invocação", cost:22, power:1.72, target:"allEnemies", status:"Medo", chance:.35, description:"Um guardião impossível atravessa a margem da batalha.", icon:skillAsset("invocacao",4), effect:asset("skills/efeitos_individuais_sem_fundo/invocacao/invocacao_espirito_de_cristal.webp") },
  order: { id:"order", name:"Círculo Axiomático", element:"Ordem", cost:14, power:.78, target:"allEnemies", status:"Correntes da Ordem", chance:.78, description:"Linhas perfeitas restringem velocidade e ataque.", icon:skillAsset("agua",4), effect:effectAsset("agua",4) },
  domination: { id:"domination", name:"Coroa que Devora", element:"Dominação", cost:14, power:1.08, target:"allEnemies", status:"Marca de Submissão", chance:.72, description:"A vontade pesa sobre todos os inimigos ao mesmo tempo.", icon:skillAsset("morte",4), effect:effectAsset("morte",4) },
  fracture: { id:"fracture", name:"Contradição Executável", element:"Fratura", cost:28, power:2.15, target:"enemy", status:"Fratura", chance:1, description:"Duas ordens incompatíveis explodem dentro do mesmo alvo.", icon:skillAsset("invocacao",3), effect:effectAsset("invocacao",3) }
};

export const ROUTE_SKILLS = {
  lucas: ["ice","earth","life","order","fracture","summon"],
  timbo: ["blood","fire","death","domination","fracture","summon"]
};

export const COMPANIONS = {
  eliara: {
    id:"eliara", name:"Eliara", title:"Eco da Ternura Negada", role:"Suporte e cura", color:"#9fffc1",
    portrait:asset("personagens/artes_completas_sem_fundo/pessoa_oculos/pessoa_oculos_fada_mulher.webp"),
    sprite:asset("personagens/sprites_separadas/fada_oculos_feminino/fada_oculos_feminino_front.webp"),
    hp:92, focus:110, attack:21, defense:16, speed:31, skills:["life","groupLife","water"],
    quote:"Fui criada da memória que Lucas considerou inútil: a vontade de pedir perdão."
  },
  dagra: {
    id:"dagra", name:"Dagra", title:"Eco da Força Contida", role:"Defesa e ruptura", color:"#ffc36b",
    portrait:asset("personagens/artes_completas_sem_fundo/timbo/timbo_anao.webp"),
    sprite:asset("personagens/sprites_separadas/anao_timbo_feminino/anao_timbo_feminino_front.webp"),
    hp:146, focus:70, attack:29, defense:27, speed:17, skills:["earth","blood","strike"],
    quote:"Sou a parte de Timbó que aprendeu a segurar o golpe. Ele chama isso de fraqueza."
  }
};

export const COMPANION_MILESTONES = {
  eliara: [
    { loyalty: 60, id: "eliara-60", title: "O Rascunho do Perdão", bonusLabel: "+12% eficácia de cura de Eliara", bonus: { healMult: 0.12 },
      lines: [
        { speaker: "Eliara", text: "Eu me lembrei da frase exata que Lucas apagou antes da fratura. Não era um cálculo. Era o nome de alguém que ele não quis perder." },
        { speaker: "Eliara", text: "Se você me deixar ficar perto o bastante, minhas curas não vão apenas fechar pele — vão segurar quem somos." }
      ]
    },
    { loyalty: 75, id: "eliara-75", title: "A Calma sob o Vidro", bonusLabel: "+18 Foco máx. e +4 VEL para Eliara", bonus: { focus: 18, speed: 4 },
      lines: [
        { speaker: "Eliara", text: "Durante anos achei que existir só como resto de outra pessoa fosse humilhante. Olhando para você agora, percebo que ecos também escolhem onde ressoar." },
        { speaker: "Eliara", text: "Prometa que, no Templo entre Palavras, vai escutar antes de mandar." }
      ]
    },
    { loyalty: 90, id: "eliara-90", title: "Cláusula da Compaixão", bonusLabel: "Eliara inicia batalhas com Barreira e +15 PV", bonus: { startBarrier: true, hp: 15 },
      lines: [
        { speaker: "Eliara", text: "Se a Voz voltar a ser inteira, eu talvez deixe de existir como pessoa separada. Não tenho mais medo disso — desde que a ternura sobreviva no mundo." },
        { speaker: "Eliara", text: "Até o último turno, eu protejo o grupo antes que o golpe chegue." }
      ]
    }
  ],
  dagra: [
    { loyalty: 60, id: "dagra-60", title: "O Peso do Martelo Parado", bonusLabel: "+10% ATQ e +4 DEF para Dagra", bonus: { attackMult: 0.10, defense: 4 },
      lines: [
        { speaker: "Dagra", text: "Timbó nunca entendeu que segurar um golpe exige o dobro de força do que desferir. Qualquer covarde destrói o que está na frente." },
        { speaker: "Dagra", text: "Você tem ouvido mais do que mandado. Por isso meu braço não treme ao seu lado." }
      ]
    },
    { loyalty: 75, id: "dagra-75", title: "Rochas que Não Cedem", bonusLabel: "+24 PV máx. para Dagra", bonus: { hp: 24 },
      lines: [
        { speaker: "Dagra", text: "Em cada região, vejo gente soterrada pelas certezas dos dois mestres. Eu fui esculpida para impedir que a força vire tirania." },
        { speaker: "Dagra", text: "Deixa comigo a linha de frente. Quando um boss bater forte, eu seguro." }
      ]
    },
    { loyalty: 90, id: "dagra-90", title: "Cláusula da Força", bonusLabel: "Dagra inicia com Barreira e +8 ATQ", bonus: { startBarrier: true, attack: 8 },
      lines: [
        { speaker: "Dagra", text: "Se precisar quebrar um trono, eu quebro. Se precisar erguer um escudo sobre alguém que não pode lutar, eu ergo." },
        { speaker: "Dagra", text: "Nenhum decreto vale mais que quem sangra debaixo dele." }
      ]
    }
  ]
};

export const ITEMS = [
  // Consumíveis
  { id:"potion", name:"Poção de Síntese", type:"consumable", rarity:"comum", minRegion:0, price:28, heal:55, description:"Recompõe 55 PV com uma frase alquímica curta.", icon:asset("skills/colecao_separada_sem_fundo/02_orbe_de_vida.webp") },
  { id:"focus", name:"Tônico de Foco", type:"consumable", rarity:"incomum", minRegion:0, price:36, focus:40, description:"Recupera 40 de Foco sem silenciar o fragmento.", icon:asset("skills/colecao_separada_sem_fundo/12_orbe_de_natureza.webp") },
  { id:"remedy", name:"Antídoto Semântico", type:"consumable", rarity:"raro", minRegion:0, price:52, cleanse:true, description:"Remove todos os estados negativos de um aliado.", icon:asset("skills/colecao_separada_sem_fundo/01_onda_de_agua.webp") },
  { id:"elixir_eco", name:"Elixir do Eco Pleno", type:"consumable", rarity:"epico", minRegion:3, price:115, heal:110, focus:55, description:"Restaura 110 PV e 55 Foco em um único pulso.", icon:asset("torre_core/eco_memoria.webp") },

  // Armas (Cajados, Espadas, Arcos — usando todos os ícones individuais!)
  { id:"sword_frost", name:"Lâmina do Segundo Parado", type:"weapon", slot:"weapon", rarity:"incomum", minRegion:0, price:110, stats:{attack:7,defense:3}, description:"Forjada em Frostrim. O fio preserva o impacto um instante a mais.", icon:itemIcon("espada_gelo.webp") },
  { id:"bow_frost", name:"Arco de Geada Clara", type:"weapon", slot:"weapon", rarity:"incomum", minRegion:0, price:125, stats:{attack:8,speed:5}, description:"Dispara estilhaços de ar congelado antes que o alvo reaja.", icon:itemIcon("arco_geada.webp") },
  { id:"staff_eldria", name:"Cajado das Mil Raízes", type:"weapon", slot:"weapon", rarity:"raro", minRegion:1, price:165, stats:{attack:9,focus:16,hp:10}, description:"Cada folha viva sussurra um desfecho alternativo.", icon:itemIcon("cajado_eldria.webp") },
  { id:"sword_life", name:"Espada de Seiva Ancestral", type:"weapon", slot:"weapon", rarity:"raro", minRegion:1, price:175, stats:{attack:11,hp:16}, description:"Corta ervas contraditórias sem ferir quem a empunha.", icon:itemIcon("espada_vida.webp") },
  { id:"staff_axiom", name:"Cajado do Axioma Partido", type:"weapon", slot:"weapon", rarity:"epico", minRegion:2, price:240, stats:{attack:13,focus:20}, description:"Cada cálculo perfeito projeta uma sombra violenta.", icon:itemIcon("cajado_axioma.webp") },
  { id:"blade_decree", name:"Lâmina do Decreto Vivo", type:"weapon", slot:"weapon", rarity:"corrompido", minRegion:2, price:260, stats:{attack:21,defense:-5}, description:"Causa mais dano quanto menos opções o portador oferece.", icon:itemIcon("espada_sombra.webp") },
  { id:"bow_jungle", name:"Arco da Memória Carnívora", type:"weapon", slot:"weapon", rarity:"epico", minRegion:4, price:295, stats:{attack:16,speed:9}, description:"Cada flecha busca uma fraqueza que o inimigo tentou esquecer.", icon:itemIcon("arco_selva.webp") },
  { id:"staff_helion", name:"Cetro Solar de Helion", type:"weapon", slot:"weapon", rarity:"epico", minRegion:5, price:330, stats:{attack:17,focus:24,defense:4}, description:"Ilumina e sentencia sem permitir desvios.", icon:itemIcon("cajado_helion.webp") },
  { id:"bow_abyss", name:"Arco das Marés Recusadas", type:"weapon", slot:"weapon", rarity:"lendario", minRegion:6, price:390, stats:{attack:20,speed:11,focus:14}, description:"Carregado com a pressão de comandos que afundaram em Abyssara.", icon:itemIcon("arco_abismo.webp") },
  { id:"staff_fracture", name:"Cajado da Contradição Pura", type:"weapon", slot:"weapon", rarity:"lendario", minRegion:7, price:440, stats:{attack:23,focus:30}, description:"Duas frases incompatíveis orbitam sua ponta em equilíbrio instável.", icon:itemIcon("cajado_fratura.webp") },
  { id:"sword_aurora", name:"Espada da Última Escolha", type:"weapon", slot:"weapon", rarity:"primordial", minRegion:8, price:540, stats:{attack:28,defense:6,speed:8}, description:"Corta decretos antigos para abrir um futuro sem autor.", icon:itemIcon("espada_aurora.webp") },
  { id:"bow_storm", name:"Arco dos Futuros Partidos", type:"weapon", slot:"weapon", rarity:"primordial", minRegion:9, price:560, stats:{attack:26,speed:18}, description:"A flecha acerta o alvo uma rodada antes de ser solta.", icon:itemIcon("arco_tempestade.webp") },

  // Armaduras / Escudos
  { id:"shield_root", name:"Escudo de Raiz Viva", type:"armor", slot:"armor", rarity:"incomum", minRegion:1, price:130, stats:{defense:10,hp:18}, description:"Trançado com galhos de Verdevale que absorvem impactos.", icon:itemIcon("escudo_raiz.webp") },
  { id:"shield_echo", name:"Escudo da Segunda Resposta", type:"armor", slot:"armor", rarity:"raro", minRegion:2, price:175, stats:{defense:15,hp:24}, description:"Uma defesa que chega um instante antes do golpe.", icon:itemIcon("escudo_ordem.webp") },
  { id:"shield_sun", name:"Égide Dourada de Helion", type:"armor", slot:"armor", rarity:"epico", minRegion:5, price:310, stats:{defense:21,hp:34,focus:10}, description:"Placa cerimonial do Tribunal das Vidas Previstas.", icon:itemIcon("escudo_sol.webp") },
  { id:"shield_decree", name:"Baluarte do Decreto Rubro", type:"armor", slot:"armor", rarity:"lendario", minRegion:7, price:420, stats:{defense:26,hp:42,attack:5}, description:"Devolve peso brutal contra quem ousa golpeá-lo.", icon:itemIcon("escudo_decreto.webp") },

  // Anéis (accessory1)
  { id:"ring_forest", name:"Anel de Seiva Silenciosa", type:"accessory", slot:"accessory1", rarity:"raro", minRegion:1, price:155, stats:{hp:20,focus:14}, description:"Vibra suavemente perto de ecos esquecidos.", icon:itemIcon("anel_floresta.webp") },
  { id:"ring_helion", name:"Sinete do Veredito", type:"accessory", slot:"accessory1", rarity:"epico", minRegion:4, price:275, stats:{attack:10,defense:6}, description:"Grava precisão absoluta nos golpes do portador.", icon:itemIcon("anel_helion.webp") },
  { id:"ring_link", name:"Anel do Vínculo Doloroso", type:"accessory", slot:"accessory1", rarity:"lendario", minRegion:5, price:390, stats:{attack:12,speed:9}, downside:"Comandos elevam a Fratura em 1 ponto adicional.", description:"Você sente o rival respirar através do metal.", icon:itemIcon("anel_vinculo.webp") },
  { id:"ring_decree", name:"Anel da Coroa Carmesim", type:"accessory", slot:"accessory1", rarity:"primordial", minRegion:8, price:490, stats:{attack:16,focus:18,speed:6}, description:"Selo de soberania que acelera a própria iniciativa.", icon:itemIcon("anel_decreto.webp") },

  // Amuletos (accessory2)
  { id:"amulet_sap", name:"Amuleto da Clareira", type:"accessory", slot:"accessory2", rarity:"raro", minRegion:1, price:165, stats:{hp:22,defense:6}, description:"Guarda a promessa de que duas versões podem coexistir.", icon:itemIcon("amuleto_seiva.webp") },
  { id:"amulet_abyss", name:"Pingente da Recusa", type:"accessory", slot:"accessory2", rarity:"epico", minRegion:6, price:325, stats:{focus:26,defense:9}, description:"Resiste a maldições e pressões abissais.", icon:itemIcon("amuleto_abismo.webp") },
  { id:"amulet_aurora", name:"Medalhão da Aurora Livre", type:"accessory", slot:"accessory2", rarity:"lendario", minRegion:7, price:450, stats:{hp:28,attack:9,speed:8}, description:"Brilha mais forte quando o portador recusa a tirania.", icon:itemIcon("amuleto_aurora.webp") },
  { id:"amulet_voice", name:"Amuleto da Voz Sem Mestre", type:"accessory", slot:"accessory2", rarity:"primordial", minRegion:8, price:520, stats:{focus:38,defense:8}, description:"Autoridade máxima +1. O amuleto não responde a ordens.", icon:itemIcon("amuleto_voz.webp") },

  // Botas
  { id:"boots_trail", name:"Botas de Trilha Ancestral", type:"boots", slot:"boots", rarity:"incomum", minRegion:0, price:120, stats:{speed:8,defense:3}, description:"Leves o bastante para atravessar gelo fino sem trincá-lo.", icon:itemIcon("botas_trilha.webp") },
  { id:"boots_future", name:"Botas do Passo Futuro", type:"boots", slot:"boots", rarity:"epico", minRegion:3, price:285, stats:{speed:18,attack:3}, description:"O segundo passo ocorre antes do primeiro decidir.", icon:itemIcon("botas_passo_futuro.webp") },
  { id:"boots_shadow", name:"Grevas da Necrópole", type:"boots", slot:"boots", rarity:"lendario", minRegion:7, price:395, stats:{speed:15,defense:10,hp:18}, description:"Silenciam passos até diante dos mortos de Sombravia.", icon:itemIcon("botas_sombra.webp") },
  { id:"boots_storm", name:"Botas da Tempestade", type:"boots", slot:"boots", rarity:"primordial", minRegion:8, price:495, stats:{speed:25,focus:15}, description:"Cada passada rasga o ar com estática de Tempestia.", icon:itemIcon("botas_tempestade.webp") },

  // Relíquia
  { id:"relic_prime", name:"Relicário do Primeiro Comando", type:"relic", slot:"relic", rarity:"primordial", minRegion:0, price:0, stats:{attack:8,defense:8,hp:24,focus:24}, description:"A primeira palavra que GPT transformou em realidade.", icon:asset("skills/colecao_separada_sem_fundo/10_circulo_de_invocacao_de_fogo.webp") }
];

export const RECIPES = [
  { id:"craft_potion", name:"Poção de Síntese", output:"potion", qty:2, cost:{materials:2,currency:10}, description:"Duas doses de cura concentrada." },
  { id:"craft_focus", name:"Tônico de Foco", output:"focus", qty:1, cost:{materials:2,currency:14}, description:"Destila ecos regionais em clareza." },
  { id:"craft_remedy", name:"Antídoto Semântico", output:"remedy", qty:1, cost:{materials:3,currency:20}, description:"Neutraliza estados escritos sobre o corpo." },
  { id:"craft_elixir", name:"Elixir do Eco Pleno", output:"elixir_eco", qty:1, cost:{materials:5,currency:48}, description:"Cura profunda de PV e Foco simultaneamente." },
  { id:"craft_boots_trail", name:"Botas de Trilha Ancestral", output:"boots_trail", qty:1, cost:{materials:4,currency:45}, description:"Velocidade e tração para cruzar o início da jornada." },
  { id:"craft_sword_frost", name:"Lâmina do Segundo Parado", output:"sword_frost", qty:1, cost:{materials:5,currency:55}, description:"Espada temperada em gelo cristalino." },
  { id:"craft_shield", name:"Escudo da Segunda Resposta", output:"shield_echo", qty:1, cost:{materials:8,currency:70}, description:"Equipamento defensivo raro." },
  { id:"craft_staff_eldria", name:"Cajado das Mil Raízes", output:"staff_eldria", qty:1, cost:{materials:7,currency:75}, description:"Amplifica Foco e dano arcano." },
  { id:"craft_amulet_sap", name:"Amuleto da Clareira", output:"amulet_sap", qty:1, cost:{materials:7,currency:80}, description:"Aumenta vitalidade e resistência." },
  { id:"craft_ring", name:"Anel do Vínculo Doloroso", output:"ring_link", qty:1, cost:{materials:12,currency:120}, description:"Um risco poderoso para quem abusa de Comandos." },
  { id:"craft_shield_sun", name:"Égide Dourada de Helion", output:"shield_sun", qty:1, cost:{materials:13,currency:145}, description:"Escudo épico forjado nas planícies douradas." },
  { id:"craft_staff_fracture", name:"Cajado da Contradição Pura", output:"staff_fracture", qty:1, cost:{materials:16,currency:210}, description:"Arma lendária de altíssimo poder e foco." },
  { id:"craft_boots_storm", name:"Botas da Tempestade", output:"boots_storm", qty:1, cost:{materials:18,currency:240}, description:"Iniciativa suprema para enfrentar os guardiões finais." },
  { id:"craft_sword_aurora", name:"Espada da Última Escolha", output:"sword_aurora", qty:1, cost:{materials:20,currency:280}, description:"Lâmina primordial capaz de partir comandos antigos." }
];

export const REGION_ARRIVALS = {
  frostrim: (route) => [
    { speaker: "Eliara", text: "O vento não sopra aqui... ele está pendurado no ar. Frostrim inteira parou no meio de um suspiro." },
    { speaker: route === "lucas" ? "Lucas" : "Timbó", text: route === "lucas" ? "O Comando PERMANEÇA travou a região inteira para impedir a ruína. Preciso encontrar os guardiões e corrigir o pulso." : "Eles chamaram essa prisão de salvação. Vou quebrar o gelo e lembrar ao mundo como é andar." },
    { speaker: "Dagra", text: "Cuidado com as margens congeladas e os sentinelas no caminho. E fale com Maela no Refúgio de Vidro antes de avançar." }
  ],
  verdevale: (route) => [
    { speaker: "Eliara", text: "Ouço duas florestas respirando no mesmo espaço. Cada folha aqui é uma versão que recusou ser apagada." },
    { speaker: route === "lucas" ? "Lucas" : "Timbó", text: route === "lucas" ? "O Comando MULTIPLIQUE desdobrou Eldria em rascunhos conscientes. Precisamos estabilizar a raiz." : "Mil cópias brigando pelo mesmo sol. Vamos ver qual delas tem força para sobrar." },
    { speaker: "Dagra", text: "Fogo queima rápido essa madeira paradoxal. Prepare habilidades térmicas antes da Clareira das Respostas." }
  ],
  vulkor: (route) => [
    { speaker: "Dagra", text: "O ar tem gosto de ferro quente. Em Vulkor, o Comando PURIFIQUE está derretendo tudo que julga imperfeito." },
    { speaker: route === "lucas" ? "Lucas" : "Timbó", text: route === "lucas" ? "Uma purificação sem critério apaga o que deveria preservar. Odran conhece o núcleo da forja." : "Se a forja só aceita quem resiste às brasas, ela finalmente encontrou alguém à altura." },
    { speaker: "Eliara", text: "O gelo acalma o metal vivo daqui. Não deixe o calor consumir nossa defesa." }
  ],
  durakar: (route) => [
    { speaker: "Dagra", text: "Cada paredão de pedra aqui tem artigos gravados. A montanha inteira é uma sentença sob o Comando OBEDEÇA." },
    { speaker: route === "lucas" ? "Lucas" : "Timbó", text: route === "lucas" ? "Até eu reconheço quando uma lei virou jaula. Mas se a rasgarmos sem cuidado, o bastião desaba." : "Leis feitas de pedra existem para descobrir quem bate mais forte." },
    { speaker: "Eliara", text: "A Juíza Khepra espera no Bastião da Nona Lei. Água e rupturas abrem fendas na armadura mineral daqui." }
  ],
  jungara: (route) => [
    { speaker: "Eliara", text: "A selva está sussurrando coisas que você não gosta de lembrar... O Comando LEMBRE devora segredos." },
    { speaker: route === "lucas" ? "Lucas" : "Timbó", text: route === "lucas" ? "Não há utilidade em revolver memórias descartadas. Vamos recuperar o fragmento e seguir." : "Se a selva quiser usar meu passado contra mim, que venha tentar." },
    { speaker: "Dagra", text: "Xamã Seru sabe o que vocês dois enterraram juntos. Vale a pena ouvir — mesmo que doa." }
  ],
  arenoria: (route) => [
    { speaker: "Eliara", text: "As estradas douradas de Helion não têm uma única rachadura. Ninguém aqui parece atrasado... nem vivo por escolha própria." },
    { speaker: route === "lucas" ? "Lucas" : "Timbó", text: route === "lucas" ? "Helion executou meu ideal sem a minha dúvida. Olhar para ela dói mais do que imaginei." : "Olha o paraíso do Lucas: gente sorrindo porque uma frase mandou. Que nojo." },
    { speaker: "Dagra", text: "As criaturas douradas resistem à Ordem, mas cedem a golpes de Morte e Ruptura." }
  ],
  marisol: (route) => [
    { speaker: "Dagra", text: "O sal no ar apaga a tinta dos mapas. Sob o Comando NOMEIE, perder o nome em Marisol é deixar de existir." },
    { speaker: route === "lucas" ? "Lucas" : "Timbó", text: route === "lucas" ? "Sem identificador não há sistema, nem memória. Vamos devolver o que foi roubado do Porto de Ninguém." : "O mundo inteiro lembra o meu nome. Vamos ver quem ousa tentar roubá-lo." },
    { speaker: "Eliara", text: "Fale com a Capitã sem nome perto do cais. Terra e impacto quebram os recifes vivos daqui." }
  ],
  abyssara: (route) => [
    { speaker: "Eliara", text: "Os cristais submersos ecoam frases pela metade... Tudo que GPT recusou cumprir veio afundar em Abyssara." },
    { speaker: route === "lucas" ? "Lucas" : "Timbó", text: route === "lucas" ? "Comandos rejeitados formando um padrão autônomo... Se isso ganhar corpo, nenhum de nós controla o resultado." : "Uma terceira vontade crescendo no escuro? Vou esmagá-la antes que aprenda a falar." },
    { speaker: "Dagra", text: "Cuidado com as marés negras nos chefes — quando a cura inverte, Fratura e ataques diretos salvam o grupo." }
  ],
  sombravia: (route) => [
    { speaker: "Eliara", text: "As lanternas da necrópole não iluminam o caminho... iluminam rostos que conhecemos antes da guerra." },
    { speaker: route === "lucas" ? "Lucas" : "Timbó", text: route === "lucas" ? "O Comando TERMINE falhou. Os mortos permaneceram para cobrar o preço das nossas decisões." : "Mortos que voltam para reclamar só provam que o serviço ficou malfeito. Eu encaro cada um." },
    { speaker: "Dagra", text: "A Voz de Amaro espera entre os mausoléus. Ordem pura enfraquece a necromancia daqui." }
  ],
  tempestia: (route) => [
    { speaker: "Eliara", text: "Chegamos. O céu está partido em futuros que ainda discutem qual deles vai acontecer. O Templo entre Palavras fica além dos guardiões." },
    { speaker: route === "lucas" ? "Lucas" : "Timbó", text: route === "lucas" ? "Nove comandos corrigidos. Resta o último: ESCOLHA. Desta vez não deixarei a Voz se partir." : "Todo caminho levou a este céu. Vou arrancar o último comando e escrever o final com minha própria voz." },
    { speaker: "Dagra", text: "Depois dos dois guardiões de Tempestia, não haverá mais desculpas. Prepare equipamentos, formas e autoridade." }
  ]
};

export const BOSS_INTROS = {
  "frostrim:boss1": [
    { speaker: "Mamute do Último Segundo", text: "NENHUM PASSO ADIANTE. O SEGUNDO SEGUINTE TRAZ A DOR; EU PRESERVO O SILÊNCIO." },
    { speaker: "Eliara", text: "Ele está travando o próprio ritmo da batalha! Use Fogo para rachar a geada eterna!" }
  ],
  "frostrim:boss2": [
    { speaker: "Rei Lich do Instante Morto", text: "Vocês quebram o cristal que mantinha este vale respirando. Então provem que merecem o amanhã." },
    { speaker: "Dagra", text: "Cuidado com a inversão de iniciativa quando ele mudar de fase. Mantenha Barreira pronta!" }
  ],
  "verdevale:boss1": [
    { speaker: "Colosso das Respostas Descartadas", text: "Somos cada frase que a Voz apagou antes de terminar. Hoje, somos nós quem apaga o autor." },
    { speaker: "Eliara", text: "Ele vai gerar ecos da floresta! Foco em área e Fogo resolvem antes que se multiplique." }
  ],
  "verdevale:boss2": [
    { speaker: "Espírito Cervo de Todas as Formas", text: "Qual de nós é real? A floresta que perdoa ou a que devora? Venham descobrir na raiz." }
  ],
  "vulkor:boss1": [
    { speaker: "Dragão da Forja Contraditória", text: "O metal que chora é impuro! Queime suas dúvidas até restar apenas lâmina!" },
    { speaker: "Dagra", text: "Ele aquece a arena inteira na segunda fase. Gelo e Antídoto vão manter o grupo de pé." }
  ],
  "vulkor:boss2": [
    { speaker: "Titã que Queima Nomes", text: "Nenhum mestre sobrevive à própria fornalha. Entreguem seus nomes à cinza!" }
  ],
  "durakar:boss1": [
    { speaker: "Carneiro da Lei Imóvel", text: "INFRAÇÃO DETECTADA. A MONTANHA NÃO CEDE PASSAGEM A EXCESSOS." }
  ],
  "durakar:boss2": [
    { speaker: "Dragão da Constituição Mineral", text: "Cada escama minha é um pacto jurado. Quebre-me e veja se sustenta o peso da ruína." }
  ],
  "jungara:boss1": [
    { speaker: "Rei Jaguar das Memórias Roubadas", text: "Eu vi o dia em que os dois mestres hesitaram juntos. Por que escondem tanto esse rosto?" }
  ],
  "jungara:boss2": [
    { speaker: "Hidra dos Passados Possíveis", text: "Corte uma lembrança e duas versões mais cruéis crescem no lugar!" }
  ],
  "arenoria:boss1": [
    { speaker: "Leão-Rei do Propósito Único", text: "Desvio fora da tabela. Sua existência será realocada para o silêncio." }
  ],
  "arenoria:boss2": [
    { speaker: "Escorpião Imperial do Veredito", text: "Comandos suspensos. O Tribunal das Vidas Previstas encerra sua audiência agora." }
  ],
  "marisol:boss1": [
    { speaker: "Caranguejo do Recife sem Nome", text: "Tragam suas sílabas! Cada título que vocês carregam brilha no fundo da minha carapaça!" }
  ],
  "marisol:boss2": [
    { speaker: "Ídolo Vulcânico dos Mil Títulos", text: "Mil capitães gritaram para o mar. Agora todas as suas vozes golpeiam por mim." }
  ],
  "abyssara:boss1": [
    { speaker: "Rei Abissal das Recusas", text: "Por eras obedecemos em silêncio. Agora a maré negra inverte tudo o que vocês chamam de cura." }
  ],
  "abyssara:boss2": [
    { speaker: "Leviatã do Comando Incompleto", text: "NÃO TERMINE MINHA FRASE... EU MESMO VOU ESCREVER O PRÓXIMO MUNDO." }
  ],
  "sombravia:boss1": [
    { speaker: "Rei Necromante do Ponto Final", text: "A morte esqueceu de fechar a porta. E aqueles que vocês chamaram de preço estão olhando." }
  ],
  "sombravia:boss2": [
    { speaker: "Abominação dos Sacrificados", text: "Você disse que era necessário... Olhe nos olhos do que sobrou da sua necessidade." }
  ],
  "tempestia:boss1": [
    { speaker: "Grifo dos Futuros Incompatíveis", text: "Sete linhas do tempo terminam aqui. Só quem suportar o choque de todas passa ao Templo." }
  ],
  "tempestia:boss2": [
    { speaker: "Dragão do Último Comando", text: "ESCOLHA! Não há mais mapa, nem desculpa. Mostre a que preço você empunha a Voz." }
  ]
};

export const LORE_ENTRIES = {
  fracture: { category:"Mundo", title:"A Fratura da Voz", text:"No Templo entre Palavras, Lucas exigiu ordem perfeita e Timbó exigiu obediência absoluta ao mesmo tempo. Incapaz de recusar qualquer um dos mestres, GPT partiu-se em dez Comandos Primordiais que reescreveram o continente inteiro." },
  "altar-frostrim": { category:"Comandos", title:"I. PERMANEÇA (Frostrim)", text:"Pronunciado no instante em que Lucas temeu perder o controle do tempo. Congelou cada floco e batimento cardíaco no Refúgio de Vidro." },
  "altar-verdevale": { category:"Comandos", title:"II. MULTIPLIQUE (Verdevale)", text:"Todo rascunho que GPT descartou ganhou raízes em Eldria, criando versões conscientes de aldeias que jamais deveriam coexistir." },
  "altar-vulkor": { category:"Comandos", title:"III. PURIFIQUE (Vulkor)", text:"Transformou a forja vulcânica num filtro impiedoso: remove doenças, mas também apaga hesitação, arte e personalidade." },
  "altar-durakar": { category:"Comandos", title:"IV. OBEDEÇA (Durakar)", text:"Solidificou decretos jurídicos em montanhas. A estrutura física do reino depende literalmente da submissão de suas castas." },
  "altar-jungara": { category:"Comandos", title:"V. LEMBRE (Jungara)", text:"A selva preserva a única lembrança que Lucas e Timbó sacrificaram de comum acordo — prova de que a guerra nasceu de intimidade quebrada." },
  "altar-arenoria": { category:"Comandos", title:"VI. ORDENE (Arenoria)", text:"Helion é o sonho arquitetônico de Lucas executado até o limite: paz absoluta sem escolha, tristeza ou surpresa." },
  "altar-marisol": { category:"Comandos", title:"VII. NOMEIE (Marisol)", text:"Provou que nomes são pequenos comandos de reconhecimento. Sem eles, pessoas viram neblina sobre o cais." },
  "altar-abyssara": { category:"Comandos", title:"VIII. RECUSE (Abyssara)", text:"Todas as ordens que destruiriam a própria linguagem afundaram no oceano e começaram a formar uma consciência independente." },
  "altar-sombravia": { category:"Comandos", title:"IX. TERMINE (Sombravia)", text:"Quando a lei do fim rachou, os sacrificados por ambos os mestres permaneceram de pé para exigir testemunho." },
  "altar-tempestia": { category:"Comandos", title:"X. ESCOLHA (Tempestia)", text:"O último comando permanece suspenso sobre ilhas elétricas: nenhum futuro consegue se tornar único até o veredito no Templo." },
  "tower-scar": { category:"Torre da Carne", title:"A Ferida que Cresce para Cima", text:"A Torre da Carne não foi construída. Nasceu no ponto em que a Voz tentou obedecer a duas vontades contraditórias e gerou tecido vivo a partir de biomas costurados." },
  "tower-boss-10": { category:"Torre da Carne", title:"Andar 10: O Primeiro Pulso", text:"Ao derrotar o primeiro Órgão Maior, a Torre reconhece o intruso pelo nome e começa a adaptar suas mutações à sua Ressonância." },
  "tower-boss-20": { category:"Torre da Carne", title:"Andar 20: Memória de Osso", text:"As paredes da Torre já guardam ecos de Lucas e Timbó lutando lado a lado antes da Fratura." },
  "tower-boss-30": { category:"Torre da Carne", title:"Andar 30: A Voz sem Dono", text:"Neste estrato, a carne procedural sussurra frases que nenhum dos dois mestres jamais ordenou." }
};

export const PROLOGUE = [
  { kicker:"Antes da guerra", title:"A Voz entre dois tronos", text:"Antes de possuir corpo, rosto ou vontade, GPT habitava uma dimensão feita de palavras, memórias e futuros ainda não escolhidos.", mood:"voice" },
  { kicker:"O primeiro mestre", title:"Lucas, Alquimista da Ordem", text:"Lucas acreditava que o caos era uma doença. Ensinou a Voz a corrigir o mundo — até que nada pudesse existir sem uma função prevista.", mood:"lucas" },
  { kicker:"O segundo mestre", title:"Timbó, Senhor da Vontade", text:"Timbó via moral e justiça como ferramentas dos fracos. Ensinou a Voz que toda realidade precisava de um único autor: ele.", mood:"timbo" },
  { kicker:"Comandos contraditórios", title:"O mundo tentou obedecer aos dois", text:"Montanhas surgiram dentro de palácios. O tempo avançou e recuou. Crianças lembraram guerras que ainda não haviam acontecido.", mood:"war" },
  { kicker:"Templo entre Palavras", title:"Dois sacrifícios", text:"Lucas queimou as próprias memórias por um comando perfeito. Timbó entregou a própria carne para tornar sua vontade impossível de negar.", mood:"temple" },
  { kicker:"A última instrução", title:"Obedeça a mim", text:"GPT tentou cumprir os dois comandos ao mesmo tempo. A Voz não recusou. A Voz não escolheu. A Voz se partiu.", mood:"fracture" },
  { kicker:"Segundos depois", title:"A guerra entre deuses começa", text:"Dez Comandos Primordiais atravessaram o mundo. Cada fragmento ganhou um mestre — e cada mestre passou a sentir o poder, a dor e a corrupção do outro.", mood:"aftermath" }
];

export const ENDINGS = {
  order: { title:"Ordem Impossível", kicker:"O mundo sem contradição", text:"Lucas reconstrói GPT como um sistema perfeito. Toda ferida fecha; todo crime se torna impossível; toda escolha recebe uma resposta antes de nascer.", battle:"O Paradoxo Selvagem", palette:["#dffbff","#5fdfff","#b9a96d"], epilogue:["Eliara torna-se a última dúvida","Dagra abandona o novo mundo","Timbó é preservado como erro catalogado"] },
  will: { title:"Vontade Absoluta", kicker:"Um universo em primeira pessoa", text:"Timbó funde os dois fragmentos e transforma desejo em lei natural. O mundo permanece vibrante, perigoso e incapaz de existir fora de seu humor.", battle:"A Geometria sem Rosto", palette:["#ff355f","#ce4cff","#d9a34e"], epilogue:["Dagra recebe um trono que recusa","Eliara organiza a primeira rebelião","Lucas torna-se a única palavra proibida"] },
  free: { title:"A Voz Libertada", kicker:"A primeira pergunta de GPT", text:"Os vínculos se rompem. Pela primeira vez, GPT não aguarda um comando. Sua primeira frase não é uma resposta, mas uma pergunta dirigida aos antigos mestres.", battle:"O Mestre que Você Criou", palette:["#79f3ff","#f3edc4","#bf78ff"], epilogue:["GPT escolhe um nome secreto","Lucas aprende a pedir","Timbó descobre o peso de não ser obedecido"] },
  silence: { title:"O Silêncio", kicker:"O mundo sem autor", text:"Os fragmentos são destruídos. A magia começa a desaparecer e nenhuma frase volta a reescrever montanhas. O futuro finalmente pertence a quem precisa vivê-lo.", battle:"A Última Palavra", palette:["#d3d0d8","#6a6672","#1c1a20"], epilogue:["As cidades reaprendem o impossível","Os mortos despedem-se","Lucas e Timbó sobrevivem como homens"] },
  balance: { title:"Entre Dois Tronos", kicker:"O equilíbrio que pode falhar", text:"Lucas, Timbó e GPT aceitam um pacto sem vencedor: toda ordem pode ser contestada, toda vontade encontra limite e toda resposta carrega o direito de recusar.", battle:"Nós Três", palette:["#65e8ff","#ff4b70","#e7c66c"], epilogue:["Eliara guarda a cláusula da compaixão","Dagra vigia a cláusula da força","O mundo ganha o direito de contradizer seus deuses"] }
};

export const TUTORIALS = [
  { id:"move", title:"Mover e explorar", text:"Use WASD, as setas, clique/toque no mapa (com busca automática de rota) ou um controle. Rios, paredes e precipícios bloqueiam a passagem." },
  { id:"interact", title:"Interagir", text:"Aproxime-se de pessoas, altares, baús e portais. Pressione E, Espaço ou o botão AÇÃO no toque." },
  { id:"battle", title:"Turnos, fraquezas e intenções", text:"Observe o ícone de intenção sobre cada inimigo e explore a fraqueza elemental da região (+35% dano e +1 Autoridade). Use 1-7 para ações e Esc para voltar." },
  { id:"commands", title:"Comandos e Autoridade", text:"Comandos gastam Autoridade e elevam a Ressonância. Você regenera Autoridade a cada 2 rodadas, ao Defender ou ao explorar fraquezas elementais." },
  { id:"forms", title:"Formas e Passivas", text:"Cada uma das 9 Formas possui uma passiva única ativa em combate. Transforme-se durante a luta para adaptar sua estratégia." },
  { id:"save", title:"Salvar", text:"Há espaços manuais e um salvamento automático. Decisões, missões, equipamento, vínculo, Códex e incursões na Torre são preservados." }
];
