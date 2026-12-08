/* Registered module: furnishings-content */
(function (initialize) {
  if (window.VoicesModules) window.VoicesModules.define("furnishings-content", initialize);
  else if (window.VOICES_MODULE_MODE) throw new Error('Module loader is missing');
  else initialize();
})(function () {
(function(){'use strict';const V=window.V=window.V||{};V.furnishingsAssets=[
  {
    "index": 0,
    "id": "furnishings-curved-stone-bench",
    "family": "furnishings",
    "name": "Banco curvo de pedra da praça",
    "category": "praça",
    "mapTheme": "hub",
    "description": "O assento de pedra acompanha a curva da praça e aproxima as pessoas voltadas para o centro. O encosto baixo mantém a vista aberta para o jardim e para quem chega à roda.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.05,
        "y": 0.62,
        "width": 0.9,
        "height": 0.27
      }
    ],
    "layer": "object",
    "interaction": "sit",
    "colorRoles": {
      "stone": [
        "#6d6c69",
        "#a6a293",
        "#d4cdb8"
      ]
    },
    "sourceRect": {
      "x": 0,
      "y": 0,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 1,
    "id": "furnishings-refreshment-pushcart",
    "family": "furnishings",
    "name": "Carrinho de refrescos com garrafa térmica",
    "category": "praça",
    "mapTheme": "hub",
    "description": "O carrinho reúne garrafa térmica, copos e uma pequena superfície de atendimento. A garrafa reduz a troca de calor com o ambiente, ajudando a conservar a temperatura da bebida durante o passeio.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 32,
      "y": 0,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-thermal"
    ]
  },
  {
    "index": 2,
    "id": "furnishings-staggered-bicycle-rack",
    "family": "furnishings",
    "name": "Bicicletário com aros escalonados",
    "category": "praça",
    "mapTheme": "hub",
    "description": "Os aros oferecem pontos para apoiar e prender bicicletas. A disposição escalonada separa os guidões e organiza o estacionamento ao lado da praça.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.06,
        "y": 0.77,
        "width": 0.88,
        "height": 0.16
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 64,
      "y": 0,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 3,
    "id": "furnishings-public-drinking-fountain",
    "family": "furnishings",
    "name": "Bebedouro público com torneira baixa",
    "category": "praça",
    "mapTheme": "hub",
    "description": "A torneira baixa aproxima o ponto de água de pessoas com diferentes alturas. O espaço diante do bebedouro permite chegar até a bica sem atravessar os bancos.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.27,
        "y": 0.78,
        "width": 0.46,
        "height": 0.16
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ],
      "stone": [
        "#6d6c69",
        "#a6a293",
        "#d4cdb8"
      ]
    },
    "sourceRect": {
      "x": 96,
      "y": 0,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 4,
    "id": "furnishings-chess-stone-table",
    "family": "furnishings",
    "name": "Mesa de xadrez da praça",
    "category": "praça",
    "mapTheme": "hub",
    "description": "O tabuleiro reúne 64 casas claras e escuras. Integrado à mesa, transforma um canto da praça em lugar de partidas, observação e conversa entre quem joga e quem acompanha.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.05,
        "y": 0.62,
        "width": 0.9,
        "height": 0.27
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ],
      "stone": [
        "#6d6c69",
        "#a6a293",
        "#d4cdb8"
      ]
    },
    "sourceRect": {
      "x": 128,
      "y": 0,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-chess"
    ]
  },
  {
    "index": 5,
    "id": "furnishings-charging-leaning-table",
    "family": "furnishings",
    "name": "Mesa alta com tomadas protegidas",
    "category": "praça",
    "mapTheme": "hub",
    "description": "A mesa alta oferece apoio rápido para cadernos e aparelhos. As tomadas ficam reunidas no próprio móvel, deixando a superfície de consulta próxima ao ponto de energia.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 160,
      "y": 0,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 6,
    "id": "furnishings-community-coat-hooks",
    "family": "furnishings",
    "name": "Painel de ganchos para bolsas",
    "category": "praça",
    "mapTheme": "hub",
    "description": "Ganchos individuais mantêm bolsas e casacos suspensos. Cada pessoa pode reconhecer seus pertences e liberar o assento para a próxima conversa.",
    "solid": false,
    "solidFootprint": null,
    "layer": "wall",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 192,
      "y": 0,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 7,
    "id": "furnishings-flower-stone-trough",
    "family": "furnishings",
    "name": "Floreira de pedra com flores miúdas",
    "category": "praça",
    "mapTheme": "hub",
    "description": "O recipiente comprido concentra várias plantas numa mesma faixa de pedra. Folhas e flores formam uma borda baixa que acompanha o desenho da praça.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.05,
        "y": 0.62,
        "width": 0.9,
        "height": 0.27
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "foliage": [
        "#2f6b69",
        "#58aa83",
        "#9cd3a0"
      ],
      "stone": [
        "#6d6c69",
        "#a6a293",
        "#d4cdb8"
      ]
    },
    "sourceRect": {
      "x": 224,
      "y": 0,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 8,
    "id": "furnishings-arched-tall-bookcase",
    "family": "furnishings",
    "name": "Estante alta de livros com arco",
    "category": "biblioteca",
    "mapTheme": "library",
    "description": "Prateleiras sobrepostas aproveitam a altura da parede para reunir livros. O arco superior destaca o conjunto, enquanto as lombadas ficam voltadas para a consulta.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ]
    },
    "sourceRect": {
      "x": 0,
      "y": 32,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 9,
    "id": "furnishings-reclining-reading-chair",
    "family": "furnishings",
    "name": "Poltrona inclinada de leitura",
    "category": "biblioteca",
    "mapTheme": "library",
    "description": "O encosto inclinado e o assento acolchoado oferecem apoio durante leituras demoradas. A posição da poltrona cria um canto de pausa junto ao acervo.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "sit",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ]
    },
    "sourceRect": {
      "x": 32,
      "y": 32,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 10,
    "id": "furnishings-slanted-magazine-rack",
    "family": "furnishings",
    "name": "Expositor inclinado de revistas",
    "category": "biblioteca",
    "mapTheme": "library",
    "description": "Os planos inclinados deixam capas e títulos visíveis de frente. Revistas recentes podem ser apresentadas abertas à escolha, em vez de ficarem escondidas atrás das lombadas.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 64,
      "y": 32,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 11,
    "id": "furnishings-bookbinding-press",
    "family": "furnishings",
    "name": "Prensa manual de encadernação",
    "category": "biblioteca",
    "mapTheme": "library",
    "description": "O parafuso aproxima duas superfícies e aplica pressão ao conjunto colocado entre elas. Na encadernação, uma prensa pode manter partes do livro alinhadas durante etapas do trabalho.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 96,
      "y": 32,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-conservation"
    ]
  },
  {
    "index": 12,
    "id": "furnishings-rolling-library-ladder",
    "family": "furnishings",
    "name": "Escada de biblioteca com rodízios",
    "category": "biblioteca",
    "mapTheme": "library",
    "description": "A escada oferece acesso às prateleiras altas e pode ser deslocada ao longo da estante. Degraus, apoios e rodízios pertencem ao mesmo equipamento de consulta.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.06,
        "y": 0.77,
        "width": 0.88,
        "height": 0.16
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 128,
      "y": 32,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 13,
    "id": "furnishings-study-carrel",
    "family": "furnishings",
    "name": "Mesa de estudo com divisórias",
    "category": "biblioteca",
    "mapTheme": "library",
    "description": "As divisórias separam pequenas áreas de trabalho sobre um tampo compartilhado. Livros abertos, anotações e materiais de cada leitor ficam reunidos em seu próprio lugar.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 160,
      "y": 32,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 14,
    "id": "furnishings-dictionary-lectern",
    "family": "furnishings",
    "name": "Suporte de consulta para dicionário",
    "category": "biblioteca",
    "mapTheme": "library",
    "description": "O apoio inclinado sustenta um volume aberto e facilita a leitura das páginas. Um dicionário grande permanece disponível para diferentes consultas sem precisar ser carregado entre as mesas.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 192,
      "y": 32,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-conservation"
    ]
  },
  {
    "index": 15,
    "id": "furnishings-felt-room-divider",
    "family": "furnishings",
    "name": "Divisória de feltro para leitura silenciosa",
    "category": "biblioteca",
    "mapTheme": "library",
    "description": "O painel de feltro delimita um canto de leitura e modifica a passagem do som pelo espaço. Sua superfície macia contrasta com mesas, paredes e pisos rígidos.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 224,
      "y": 32,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 16,
    "id": "furnishings-hexagonal-picnic-table",
    "family": "furnishings",
    "name": "Mesa hexagonal de piquenique",
    "category": "parque",
    "mapTheme": "park",
    "description": "O tampo de seis lados distribui os assentos ao redor de um centro comum. Cestas, pratos e cadernos podem ocupar a mesa durante o encontro no parque.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.05,
        "y": 0.62,
        "width": 0.9,
        "height": 0.27
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ]
    },
    "sourceRect": {
      "x": 0,
      "y": 64,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 17,
    "id": "furnishings-carved-log-bench",
    "family": "furnishings",
    "name": "Banco baixo de tronco trabalhado",
    "category": "parque",
    "mapTheme": "park",
    "description": "O tronco trabalhado conserva um contorno irregular na base e apresenta uma superfície de assento. A peça aproxima a área de descanso das formas de madeira encontradas no jardim.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.05,
        "y": 0.62,
        "width": 0.9,
        "height": 0.27
      }
    ],
    "layer": "object",
    "interaction": "sit",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ]
    },
    "sourceRect": {
      "x": 32,
      "y": 64,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 18,
    "id": "furnishings-bird-observation-binoculars",
    "family": "furnishings",
    "name": "Binóculo fixo de observação de aves",
    "category": "parque",
    "mapTheme": "park",
    "description": "O binóculo reúne lentes para ampliar a imagem de objetos distantes. O suporte fixo permite acompanhar aves e detalhes da paisagem a partir do mesmo ponto de observação.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.27,
        "y": 0.78,
        "width": 0.46,
        "height": 0.16
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 64,
      "y": 64,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 19,
    "id": "furnishings-bird-hide-screen",
    "family": "furnishings",
    "name": "Painel de observação com aberturas",
    "category": "parque",
    "mapTheme": "park",
    "description": "Aberturas em diferentes posições enquadram pequenos trechos da paisagem. O painel cria um lugar de observação onde visitantes podem acompanhar os animais à distância.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.06,
        "y": 0.77,
        "width": 0.88,
        "height": 0.16
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "foliage": [
        "#2f6b69",
        "#58aa83",
        "#9cd3a0"
      ]
    },
    "sourceRect": {
      "x": 96,
      "y": 64,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 20,
    "id": "furnishings-trail-map-kiosk",
    "family": "furnishings",
    "name": "Quiosque de mapa das trilhas",
    "category": "parque",
    "mapTheme": "park",
    "description": "O mapa mostra caminhos, cruzamentos e pontos de referência do parque. Comparar o desenho com o lugar onde você está ajuda a escolher a próxima parte do passeio.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "foliage": [
        "#2f6b69",
        "#58aa83",
        "#9cd3a0"
      ]
    },
    "sourceRect": {
      "x": 128,
      "y": 64,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 21,
    "id": "furnishings-dog-rinse-platform",
    "family": "furnishings",
    "name": "Plataforma baixa para limpeza das patas",
    "category": "parque",
    "mapTheme": "park",
    "description": "A plataforma baixa aproxima a área de lavagem do chão. A água e a superfície de apoio permitem retirar terra das patas antes de o animal voltar ao caminho.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 160,
      "y": 64,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 22,
    "id": "furnishings-picnic-basket-table",
    "family": "furnishings",
    "name": "Mesa pequena com cesta de piquenique",
    "category": "parque",
    "mapTheme": "park",
    "description": "A cesta guarda os materiais do piquenique junto à pequena mesa. O tampo fica disponível para abrir os recipientes e dividir a refeição durante a pausa.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ]
    },
    "sourceRect": {
      "x": 192,
      "y": 64,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 23,
    "id": "furnishings-nest-box-post",
    "family": "furnishings",
    "name": "Suporte de caixa-ninho protegida",
    "category": "parque",
    "mapTheme": "park",
    "description": "A caixa oferece uma cavidade protegida para aves que utilizam esse tipo de abrigo. Sua abertura e seu suporte permitem observar a estrutura pelo caminho do parque.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.27,
        "y": 0.78,
        "width": 0.46,
        "height": 0.16
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ]
    },
    "sourceRect": {
      "x": 224,
      "y": 64,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 24,
    "id": "furnishings-weighing-counter",
    "family": "furnishings",
    "name": "Balcão com balança de dois pratos",
    "category": "feira",
    "mapTheme": "market",
    "description": "Dois pratos se equilibram em torno de um apoio central. Ao comparar um produto com massas conhecidas, a balança permite medir a quantidade que será vendida na banca.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.05,
        "y": 0.62,
        "width": 0.9,
        "height": 0.27
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 0,
      "y": 96,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 25,
    "id": "furnishings-ice-chest-cart",
    "family": "furnishings",
    "name": "Carrinho de caixa térmica",
    "category": "feira",
    "mapTheme": "market",
    "description": "A caixa com isolamento térmico reduz a troca de calor com o ambiente. O carrinho permite transportar os recipientes entre a área de armazenamento e a feira.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 32,
      "y": 96,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-thermal"
    ]
  },
  {
    "index": 26,
    "id": "furnishings-vegetable-display-tier",
    "family": "furnishings",
    "name": "Expositor de verduras em três níveis",
    "category": "feira",
    "mapTheme": "market",
    "description": "Três prateleiras apresentam as verduras em alturas diferentes. O arranjo torna os produtos visíveis e separa os lotes sem ocupar toda a passagem da banca.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.05,
        "y": 0.62,
        "width": 0.9,
        "height": 0.27
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "foliage": [
        "#2f6b69",
        "#58aa83",
        "#9cd3a0"
      ]
    },
    "sourceRect": {
      "x": 64,
      "y": 96,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 27,
    "id": "furnishings-flour-bin-cabinet",
    "family": "furnishings",
    "name": "Armário de farinhas com medidas",
    "category": "feira",
    "mapTheme": "market",
    "description": "Compartimentos mantêm as farinhas separadas, enquanto medidas ficam junto ao ponto de retirada. A identificação de cada recipiente acompanha o produto durante o atendimento.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 96,
      "y": 96,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 28,
    "id": "furnishings-food-warming-cart",
    "family": "furnishings",
    "name": "Carrinho de comida com tampas térmicas",
    "category": "feira",
    "mapTheme": "market",
    "description": "As tampas cobrem os recipientes e reduzem a exposição dos alimentos ao ambiente. O carrinho reúne o serviço de distribuição num único móvel de apoio.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 128,
      "y": 96,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 29,
    "id": "furnishings-grain-hopper-rack",
    "family": "furnishings",
    "name": "Suporte de dispensadores de grãos",
    "category": "feira",
    "mapTheme": "market",
    "description": "Os reservatórios apresentam os grãos por cima e os liberam pela parte inferior. Cada saída atende a um recipiente próprio, permitindo comparar tipos e quantidades na banca.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 160,
      "y": 96,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 30,
    "id": "furnishings-cloth-cutting-table",
    "family": "furnishings",
    "name": "Mesa de corte com rolo de tecido",
    "category": "feira",
    "mapTheme": "market",
    "description": "O tampo amplo oferece espaço para desenrolar, alinhar e medir o tecido. O rolo fica próximo à área de corte, acompanhando o trabalho de preparação da peça.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.05,
        "y": 0.62,
        "width": 0.9,
        "height": 0.27
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 192,
      "y": 96,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 31,
    "id": "furnishings-crate-hand-truck",
    "family": "furnishings",
    "name": "Carrinho de carga com caixas empilhadas",
    "category": "feira",
    "mapTheme": "market",
    "description": "A base recebe as caixas, e a alça permite inclinar o conjunto sobre as rodas. O carrinho ajuda a deslocar vários volumes numa mesma viagem pela feira.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 224,
      "y": 96,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 32,
    "id": "furnishings-propagation-cold-frame",
    "family": "furnishings",
    "name": "Estufa baixa para mudas",
    "category": "horta",
    "mapTheme": "garden",
    "description": "A cobertura transparente protege a área de produção de mudas e deixa a luz entrar. Abertura, ventilação e acompanhamento da umidade fazem parte do cuidado com esse pequeno viveiro.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "foliage": [
        "#2f6b69",
        "#58aa83",
        "#9cd3a0"
      ]
    },
    "sourceRect": {
      "x": 0,
      "y": 128,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-hortas"
    ]
  },
  {
    "index": 33,
    "id": "furnishings-potting-workbench",
    "family": "furnishings",
    "name": "Bancada de transplante com vasos",
    "category": "horta",
    "mapTheme": "garden",
    "description": "Vasos, substrato e ferramentas ficam próximos da superfície de trabalho. A bancada reúne os materiais usados para transferir uma muda para outro recipiente.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ],
      "foliage": [
        "#2f6b69",
        "#58aa83",
        "#9cd3a0"
      ]
    },
    "sourceRect": {
      "x": 32,
      "y": 128,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-hortas"
    ]
  },
  {
    "index": 34,
    "id": "furnishings-outdoor-garden-sink",
    "family": "furnishings",
    "name": "Tanque da horta com torneira",
    "category": "horta",
    "mapTheme": "garden",
    "description": "O tanque concentra a lavagem de utensílios da horta num ponto com torneira. Sua borda oferece apoio aos recipientes durante a organização do material de cultivo.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 64,
      "y": 128,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-hortas"
    ]
  },
  {
    "index": 35,
    "id": "furnishings-seed-library-cabinet",
    "family": "furnishings",
    "name": "Armário comunitário de sementes",
    "category": "horta",
    "mapTheme": "garden",
    "description": "Os lotes de sementes ficam separados e identificados. Nome da planta, procedência e data ajudam a acompanhar as trocas entre quem cultiva os canteiros.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ],
      "foliage": [
        "#2f6b69",
        "#58aa83",
        "#9cd3a0"
      ]
    },
    "sourceRect": {
      "x": 96,
      "y": 128,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-hortas"
    ]
  },
  {
    "index": 36,
    "id": "furnishings-waist-high-growing-bed",
    "family": "furnishings",
    "name": "Canteiro elevado para cuidado acessível",
    "category": "horta",
    "mapTheme": "garden",
    "description": "O solo de cultivo fica acima do nível do caminho. Essa altura aproxima as plantas de quem cuida delas e permite trabalhar junto à borda do canteiro.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.05,
        "y": 0.62,
        "width": 0.9,
        "height": 0.27
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "foliage": [
        "#2f6b69",
        "#58aa83",
        "#9cd3a0"
      ]
    },
    "sourceRect": {
      "x": 128,
      "y": 128,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-hortas"
    ]
  },
  {
    "index": 37,
    "id": "furnishings-irrigation-hose-trolley",
    "family": "furnishings",
    "name": "Carrinho de mangueira de irrigação",
    "category": "horta",
    "mapTheme": "garden",
    "description": "O carretel enrola a mangueira num suporte com rodas. O conjunto pode ser levado até os canteiros e guardado ao fim da rega, liberando o trajeto da horta.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ],
      "foliage": [
        "#2f6b69",
        "#58aa83",
        "#9cd3a0"
      ]
    },
    "sourceRect": {
      "x": 160,
      "y": 128,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-hortas"
    ]
  },
  {
    "index": 38,
    "id": "furnishings-compost-sieving-table",
    "family": "furnishings",
    "name": "Mesa com peneira de composto",
    "category": "horta",
    "mapTheme": "garden",
    "description": "A malha separa fragmentos maiores da parte fina do composto. O material peneirado pode entrar no preparo de substratos para vasos e mudas.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 192,
      "y": 128,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-hortas"
    ]
  },
  {
    "index": 39,
    "id": "furnishings-herb-drying-rack",
    "family": "furnishings",
    "name": "Varal de ervas com feixes pendentes",
    "category": "horta",
    "mapTheme": "garden",
    "description": "Feixes de ervas ficam suspensos com espaço entre eles. A circulação de ar participa da secagem, enquanto os rótulos mantêm cada lote ligado ao seu nome e à data de colheita.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.06,
        "y": 0.77,
        "width": 0.88,
        "height": 0.16
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ],
      "foliage": [
        "#2f6b69",
        "#58aa83",
        "#9cd3a0"
      ]
    },
    "sourceRect": {
      "x": 224,
      "y": 128,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-hortas"
    ]
  },
  {
    "index": 40,
    "id": "furnishings-striped-changing-booth",
    "family": "furnishings",
    "name": "Cabine listrada para trocar de roupa",
    "category": "praia",
    "mapTheme": "beach",
    "description": "As paredes e a abertura da cabine criam um pequeno espaço de troca de roupa. As faixas coloridas ajudam a reconhecer o ponto de apoio na paisagem da praia.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ]
    },
    "sourceRect": {
      "x": 0,
      "y": 160,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 41,
    "id": "furnishings-lifeguard-high-chair",
    "family": "furnishings",
    "name": "Cadeira elevada de observação da praia",
    "category": "praia",
    "mapTheme": "beach",
    "description": "O assento elevado amplia a visão sobre a faixa de areia e a água. A escada faz parte do posto de observação usado pela equipe da praia.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ]
    },
    "sourceRect": {
      "x": 32,
      "y": 160,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 42,
    "id": "furnishings-beach-folding-lounger",
    "family": "furnishings",
    "name": "Espreguiçadeira dobrável de praia",
    "category": "praia",
    "mapTheme": "beach",
    "description": "O encosto inclinado sustenta o corpo numa posição de descanso. A estrutura articulada permite fechar a espreguiçadeira quando ela precisa ser guardada ou transportada.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "sit",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ]
    },
    "sourceRect": {
      "x": 64,
      "y": 160,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 43,
    "id": "furnishings-rinsing-shower",
    "family": "furnishings",
    "name": "Chuveiro para retirar areia",
    "category": "praia",
    "mapTheme": "beach",
    "description": "A água cai sobre uma pequena área de piso junto ao caminho. O chuveiro permite retirar areia do corpo antes de sair da faixa de praia.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.27,
        "y": 0.78,
        "width": 0.46,
        "height": 0.16
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ],
      "stone": [
        "#6d6c69",
        "#a6a293",
        "#d4cdb8"
      ]
    },
    "sourceRect": {
      "x": 96,
      "y": 160,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 44,
    "id": "furnishings-rescue-equipment-rack",
    "family": "furnishings",
    "name": "Suporte de boia e equipamento de resgate",
    "category": "praia",
    "mapTheme": "beach",
    "description": "O suporte mantém boia, cordas e outros equipamentos reunidos no ponto de atendimento. Cada peça tem um lugar visível para a equipe localizar o material.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.06,
        "y": 0.77,
        "width": 0.88,
        "height": 0.16
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 128,
      "y": 160,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 45,
    "id": "furnishings-parasol-side-table",
    "family": "furnishings",
    "name": "Mesa baixa com guarda-sol",
    "category": "praia",
    "mapTheme": "beach",
    "description": "O guarda-sol sombreia a mesa e parte da área de descanso. O tampo baixo recebe objetos pequenos ao alcance de quem está sentado.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ]
    },
    "sourceRect": {
      "x": 160,
      "y": 160,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 46,
    "id": "furnishings-beach-towel-hook-post",
    "family": "furnishings",
    "name": "Poste de ganchos para cangas e toalhas",
    "category": "praia",
    "mapTheme": "beach",
    "description": "Ganchos separados suspendem cangas e toalhas acima do piso. As peças podem ficar abertas durante a pausa, deixando os assentos livres.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.27,
        "y": 0.78,
        "width": 0.46,
        "height": 0.16
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 192,
      "y": 160,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 47,
    "id": "furnishings-shell-study-tray",
    "family": "furnishings",
    "name": "Bandeja de observação de conchas",
    "category": "praia",
    "mapTheme": "beach",
    "description": "A bandeja apresenta conchas para comparar contornos, aberturas e texturas. As amostras da coleção ficam reunidas para estudo na mesa da orla.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.05,
        "y": 0.62,
        "width": 0.9,
        "height": 0.27
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 224,
      "y": 160,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 48,
    "id": "furnishings-public-outdoor-piano",
    "family": "furnishings",
    "name": "Piano comunitário com cobertura",
    "category": "música",
    "mapTheme": "chapter-1",
    "description": "O teclado de uso comunitário fica sob uma cobertura. Ao pressionar uma tecla do piano, um mecanismo aciona o martelo que faz as cordas vibrarem.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "music",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ]
    },
    "sourceRect": {
      "x": 0,
      "y": 192,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-piano"
    ]
  },
  {
    "index": 49,
    "id": "furnishings-small-stage-steps",
    "family": "furnishings",
    "name": "Degraus de tablado para apresentação",
    "category": "música",
    "mapTheme": "chapter-1",
    "description": "Os degraus ligam o caminho ao tablado mais alto. A diferença de nível destaca a área de apresentação e organiza a chegada dos músicos.",
    "solid": false,
    "solidFootprint": null,
    "layer": "ground",
    "interaction": null,
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ]
    },
    "sourceRect": {
      "x": 32,
      "y": 192,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 50,
    "id": "furnishings-drum-rest-cradle",
    "family": "furnishings",
    "name": "Berço de apoio para tambor",
    "category": "música",
    "mapTheme": "chapter-1",
    "description": "O apoio acomoda o corpo arredondado do tambor. A peça mantém o instrumento próximo ao lugar do ensaio quando ele não está sendo tocado.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "music",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ]
    },
    "sourceRect": {
      "x": 64,
      "y": 192,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 51,
    "id": "furnishings-concert-poster-frame",
    "family": "furnishings",
    "name": "Painel de programação dos ensaios",
    "category": "música",
    "mapTheme": "chapter-1",
    "description": "O quadro reúne horários, grupos e atividades do espaço musical. Ler a programação permite descobrir quem ensaia, quem apresenta e quando acontece cada encontro.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 96,
      "y": 192,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 52,
    "id": "furnishings-record-swap-crates",
    "family": "furnishings",
    "name": "Caixas de troca de discos",
    "category": "música",
    "mapTheme": "chapter-1",
    "description": "As caixas mantêm discos em posição de consulta pelas capas. As trocas aproximam repertórios, intérpretes e histórias guardadas nas coleções dos moradores.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 128,
      "y": 192,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 53,
    "id": "furnishings-performer-fold-screen",
    "family": "furnishings",
    "name": "Biombo de preparação dos músicos",
    "category": "música",
    "mapTheme": "chapter-1",
    "description": "O biombo delimita uma área de preparação ao lado do palco. Bolsas, roupas e materiais dos músicos ficam separados do trajeto do público.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 160,
      "y": 192,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 54,
    "id": "furnishings-wind-instrument-stand",
    "family": "furnishings",
    "name": "Suporte de instrumentos de sopro",
    "category": "música",
    "mapTheme": "chapter-1",
    "description": "A base e os apoios sustentam os instrumentos entre uma execução e outra. Cada encaixe oferece um lugar de descanso próximo ao músico.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.27,
        "y": 0.78,
        "width": 0.46,
        "height": 0.16
      }
    ],
    "layer": "object",
    "interaction": "music",
    "colorRoles": {
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 192,
      "y": 192,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 55,
    "id": "furnishings-rehearsal-banner-rail",
    "family": "furnishings",
    "name": "Suporte de faixas do ensaio aberto",
    "category": "música",
    "mapTheme": "chapter-1",
    "description": "A barra mantém a faixa estendida durante o ensaio aberto. O suporte apresenta o nome da atividade e ajuda a identificar a área de encontro.",
    "solid": false,
    "solidFootprint": null,
    "layer": "wall",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ]
    },
    "sourceRect": {
      "x": 224,
      "y": 192,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 56,
    "id": "furnishings-upright-studio-piano",
    "family": "furnishings",
    "name": "Piano vertical do estúdio",
    "category": "estúdio",
    "mapTheme": "room-1",
    "description": "No piano vertical, as cordas e a estrutura sonora ficam organizadas em altura. O mecanismo interno transforma o movimento das teclas em impactos de martelos sobre as cordas.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "music",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ]
    },
    "sourceRect": {
      "x": 0,
      "y": 224,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-piano"
    ]
  },
  {
    "index": 57,
    "id": "furnishings-double-keyboard-stand",
    "family": "furnishings",
    "name": "Suporte duplo de teclados",
    "category": "estúdio",
    "mapTheme": "room-1",
    "description": "Dois níveis acomodam teclados no mesmo ponto de trabalho. A disposição aproxima diferentes timbres e controles sem exigir uma segunda mesa de estúdio.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "music",
    "colorRoles": {
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 32,
      "y": 224,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 58,
    "id": "furnishings-microphone-pop-filter",
    "family": "furnishings",
    "name": "Microfone com filtro e tripé",
    "category": "estúdio",
    "mapTheme": "room-1",
    "description": "A tela colocada diante do microfone atenua o impacto de sopros de fala, como os produzidos em palavras com P e B. O tripé mantém o conjunto posicionado durante a gravação.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.27,
        "y": 0.78,
        "width": 0.46,
        "height": 0.16
      }
    ],
    "layer": "object",
    "interaction": "music",
    "colorRoles": {
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 64,
      "y": 224,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-microphone"
    ]
  },
  {
    "index": 59,
    "id": "furnishings-mixing-rack-console",
    "family": "furnishings",
    "name": "Console de mixagem com módulos",
    "category": "estúdio",
    "mapTheme": "room-1",
    "description": "Canais separados recebem sinais de microfones e instrumentos. Os controles permitem ajustar níveis e combinar essas entradas na saída do estúdio.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 96,
      "y": 224,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-microphone"
    ]
  },
  {
    "index": 60,
    "id": "furnishings-adjustable-drum-throne",
    "family": "furnishings",
    "name": "Banco giratório de bateria",
    "category": "estúdio",
    "mapTheme": "room-1",
    "description": "O assento giratório permite ajustar a posição diante da bateria. A altura do banco organiza o alcance das mãos aos tambores e dos pés aos pedais.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.27,
        "y": 0.78,
        "width": 0.46,
        "height": 0.16
      }
    ],
    "layer": "object",
    "interaction": "sit",
    "colorRoles": {
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 128,
      "y": 224,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 61,
    "id": "furnishings-acoustic-gobo",
    "family": "furnishings",
    "name": "Painel acústico móvel",
    "category": "estúdio",
    "mapTheme": "room-1",
    "description": "O painel móvel absorve parte do som que chega à sua superfície. Sua posição ajuda a modificar as reflexões dentro do estúdio e a separar áreas de gravação.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 160,
      "y": 224,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-microphone"
    ]
  },
  {
    "index": 62,
    "id": "furnishings-guitar-wall-rail",
    "family": "furnishings",
    "name": "Suporte de guitarras na parede",
    "category": "estúdio",
    "mapTheme": "room-1",
    "description": "Os apoios mantêm as guitarras suspensas pela região do braço. Os corpos ficam afastados do chão e o músico consegue reconhecer cada instrumento pela frente.",
    "solid": false,
    "solidFootprint": null,
    "layer": "wall",
    "interaction": "music",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 192,
      "y": 224,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 63,
    "id": "furnishings-cable-reel-cart",
    "family": "furnishings",
    "name": "Carrinho de enroladores de cabos",
    "category": "estúdio",
    "mapTheme": "room-1",
    "description": "Carretéis individuais mantêm os cabos enrolados e separados. O carrinho reúne diferentes comprimentos para montagem e desmontagem do estúdio.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 224,
      "y": 224,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 64,
    "id": "furnishings-courtyard-exhibit-plinth",
    "family": "furnishings",
    "name": "Pedestal do pátio com amostra didática",
    "category": "museu",
    "mapTheme": "chapter-2",
    "description": "A base elevada destaca uma amostra na área externa do museu. O pedestal separa a peça do piso e aproxima a leitura de seus detalhes.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ],
      "stone": [
        "#6d6c69",
        "#a6a293",
        "#d4cdb8"
      ]
    },
    "sourceRect": {
      "x": 0,
      "y": 256,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 65,
    "id": "furnishings-exhibition-entry-ramp",
    "family": "furnishings",
    "name": "Rampa baixa para entrada da exposição",
    "category": "museu",
    "mapTheme": "chapter-2",
    "description": "A superfície inclinada liga dois níveis da entrada. Sua posição faz parte do trajeto de chegada à exposição e da circulação entre as áreas do pátio.",
    "solid": false,
    "solidFootprint": null,
    "layer": "ground",
    "interaction": null,
    "colorRoles": {
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ],
      "stone": [
        "#6d6c69",
        "#a6a293",
        "#d4cdb8"
      ]
    },
    "sourceRect": {
      "x": 32,
      "y": 256,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 66,
    "id": "furnishings-guide-meeting-canopy",
    "family": "furnishings",
    "name": "Cobertura do ponto de encontro do guia",
    "category": "museu",
    "mapTheme": "chapter-2",
    "description": "A cobertura marca o lugar onde o grupo encontra a pessoa responsável pela visita. O ponto de espera reúne os participantes antes de seguir para as salas.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.06,
        "y": 0.77,
        "width": 0.88,
        "height": 0.16
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 64,
      "y": 256,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 67,
    "id": "furnishings-museum-urn-planter",
    "family": "furnishings",
    "name": "Jardineira em vaso largo do pátio",
    "category": "museu",
    "mapTheme": "chapter-2",
    "description": "O vaso largo acomoda as plantas do pátio numa base única. A borda e o volume do recipiente contrastam com as folhas que crescem para fora dele.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "foliage": [
        "#2f6b69",
        "#58aa83",
        "#9cd3a0"
      ],
      "stone": [
        "#6d6c69",
        "#a6a293",
        "#d4cdb8"
      ]
    },
    "sourceRect": {
      "x": 96,
      "y": 256,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 68,
    "id": "furnishings-outdoor-history-map",
    "family": "furnishings",
    "name": "Painel externo de mapa histórico",
    "category": "museu",
    "mapTheme": "chapter-2",
    "description": "O mapa aproxima os caminhos atuais de informações históricas do bairro. Legenda, nomes e datas ajudam a acompanhar as mudanças registradas na paisagem.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 128,
      "y": 256,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 69,
    "id": "furnishings-reproduction-handling-table",
    "family": "furnishings",
    "name": "Mesa de réplicas didáticas para observar",
    "category": "museu",
    "mapTheme": "chapter-2",
    "description": "As réplicas didáticas permitem examinar formas e detalhes durante a visita mediada. A mesa reúne as peças usadas nas atividades de comparação do museu.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.05,
        "y": 0.62,
        "width": 0.9,
        "height": 0.27
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 160,
      "y": 256,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 70,
    "id": "furnishings-ticket-information-counter",
    "family": "furnishings",
    "name": "Balcão de informações da exposição",
    "category": "museu",
    "mapTheme": "chapter-2",
    "description": "O balcão reúne informações de chegada, salas e programação. O visitante pode localizar a exposição e organizar seu percurso antes de entrar.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 192,
      "y": 256,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 71,
    "id": "furnishings-courtyard-exhibit-lamp",
    "family": "furnishings",
    "name": "Luminária de pátio voltada à exposição",
    "category": "museu",
    "mapTheme": "chapter-2",
    "description": "A luminária orienta o facho para a área de exposição. Sua direção destaca o ponto de consulta e modifica as sombras ao redor do suporte.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.27,
        "y": 0.78,
        "width": 0.46,
        "height": 0.16
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 224,
      "y": 256,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 72,
    "id": "furnishings-horizontal-flat-file",
    "family": "furnishings",
    "name": "Mapoteca de gavetas horizontais",
    "category": "conservação",
    "mapTheme": "room-2",
    "description": "Gavetas largas e rasas recebem documentos que precisam permanecer planos. A mapoteca acomoda mapas, gravuras e folhas de grandes dimensões sem dobrá-los.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 0,
      "y": 288,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-conservation"
    ]
  },
  {
    "index": 73,
    "id": "furnishings-document-support-wedge",
    "family": "furnishings",
    "name": "Apoio inclinado para documento",
    "category": "conservação",
    "mapTheme": "room-2",
    "description": "A inclinação sustenta o documento durante a consulta. Em livros e volumes frágeis, apoios adequados reduzem a abertura forçada da encadernação.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.05,
        "y": 0.62,
        "width": 0.9,
        "height": 0.27
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 32,
      "y": 288,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-conservation"
    ]
  },
  {
    "index": 74,
    "id": "furnishings-conservation-gloves-station",
    "family": "furnishings",
    "name": "Estação de materiais de conservação",
    "category": "conservação",
    "mapTheme": "room-2",
    "description": "Materiais de proteção e apoio ficam separados para cada etapa de conservação. O procedimento é escolhido conforme o suporte e o estado da peça examinada.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 64,
      "y": 288,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-conservation"
    ]
  },
  {
    "index": 75,
    "id": "furnishings-framed-art-storage-rack",
    "family": "furnishings",
    "name": "Suporte de armazenamento de quadros",
    "category": "conservação",
    "mapTheme": "room-2",
    "description": "Compartimentos verticais separam quadros e molduras. O suporte organiza o armazenamento e reduz o contato entre as superfícies das obras.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 96,
      "y": 288,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-conservation"
    ]
  },
  {
    "index": 76,
    "id": "furnishings-artifact-foam-tray",
    "family": "furnishings",
    "name": "Bandeja com apoios de conservação",
    "category": "conservação",
    "mapTheme": "room-2",
    "description": "Os apoios de conservação se adaptam à forma da peça. Dentro da bandeja, eles distribuem o suporte e limitam deslocamentos durante o estudo do objeto.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.05,
        "y": 0.62,
        "width": 0.9,
        "height": 0.27
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ],
      "stone": [
        "#6d6c69",
        "#a6a293",
        "#d4cdb8"
      ]
    },
    "sourceRect": {
      "x": 128,
      "y": 288,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-conservation"
    ]
  },
  {
    "index": 77,
    "id": "furnishings-magnifier-research-desk",
    "family": "furnishings",
    "name": "Mesa de consulta com lupa articulada",
    "category": "conservação",
    "mapTheme": "room-2",
    "description": "A lupa articulada aproxima detalhes pequenos sem ocupar as mãos do pesquisador. O tampo recebe o documento e o caderno usados para registrar a observação.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.05,
        "y": 0.62,
        "width": 0.9,
        "height": 0.27
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 160,
      "y": 288,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-conservation"
    ]
  },
  {
    "index": 78,
    "id": "furnishings-humidity-monitor-cabinet",
    "family": "furnishings",
    "name": "Armário com indicador de umidade",
    "category": "conservação",
    "mapTheme": "room-2",
    "description": "O indicador acompanha a umidade do ambiente de guarda. Variações nessa condição podem afetar papéis, madeira e outros materiais da coleção.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 192,
      "y": 288,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-conservation"
    ]
  },
  {
    "index": 79,
    "id": "furnishings-photo-sorting-rack",
    "family": "furnishings",
    "name": "Grade de organização de fotografias",
    "category": "conservação",
    "mapTheme": "room-2",
    "description": "Divisões mantêm fotografias separadas durante a organização do acervo. O verso e a ficha de cada imagem permanecem ligados ao seu registro de consulta.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ],
      "foliage": [
        "#2f6b69",
        "#58aa83",
        "#9cd3a0"
      ]
    },
    "sourceRect": {
      "x": 224,
      "y": 288,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-conservation"
    ]
  },
  {
    "index": 80,
    "id": "furnishings-solar-demonstration-panel",
    "family": "furnishings",
    "name": "Painel solar de demonstração",
    "category": "ciência",
    "mapTheme": "chapter-3",
    "description": "As células fotovoltaicas convertem energia da luz em energia elétrica. O painel didático permite relacionar a iluminação recebida à resposta do circuito de demonstração.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ],
      "foliage": [
        "#2f6b69",
        "#58aa83",
        "#9cd3a0"
      ]
    },
    "sourceRect": {
      "x": 0,
      "y": 320,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-pv"
    ]
  },
  {
    "index": 81,
    "id": "furnishings-wind-demo-workbench",
    "family": "furnishings",
    "name": "Bancada de demonstração de vento",
    "category": "ciência",
    "mapTheme": "chapter-3",
    "description": "O fluxo de ar movimenta as pás do modelo. A bancada permite acompanhar como direção e intensidade do vento alteram o movimento observado.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 32,
      "y": 320,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 82,
    "id": "furnishings-rain-observation-post",
    "family": "furnishings",
    "name": "Poste de observação da chuva",
    "category": "ciência",
    "mapTheme": "chapter-3",
    "description": "O ponto de observação reúne um recipiente de coleta e marcas de leitura da chuva. Registros feitos em horários combinados permitem comparar diferentes dias.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.27,
        "y": 0.78,
        "width": 0.46,
        "height": 0.16
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 64,
      "y": 320,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-rain"
    ]
  },
  {
    "index": 83,
    "id": "furnishings-shadow-comparison-table",
    "family": "furnishings",
    "name": "Mesa de comparação de sombras",
    "category": "ciência",
    "mapTheme": "chapter-3",
    "description": "Uma fonte de luz projeta sombras dos objetos colocados sobre o tampo. Ao mudar a posição relativa entre luz, objeto e superfície, o contorno da sombra também muda.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.05,
        "y": 0.62,
        "width": 0.9,
        "height": 0.27
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "stone": [
        "#6d6c69",
        "#a6a293",
        "#d4cdb8"
      ]
    },
    "sourceRect": {
      "x": 96,
      "y": 320,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-optics"
    ]
  },
  {
    "index": 84,
    "id": "furnishings-geology-touch-display",
    "family": "furnishings",
    "name": "Expositor didático de rochas",
    "category": "ciência",
    "mapTheme": "chapter-3",
    "description": "As amostras aproximam diferentes cores, grãos e texturas de rochas. A identificação de cada exemplar permite comparar o que se vê com sua ficha geológica.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "stone": [
        "#6d6c69",
        "#a6a293",
        "#d4cdb8"
      ]
    },
    "sourceRect": {
      "x": 128,
      "y": 320,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 85,
    "id": "furnishings-community-question-tree",
    "family": "furnishings",
    "name": "Suporte ramificado de perguntas da ciência",
    "category": "ciência",
    "mapTheme": "chapter-3",
    "description": "Os ramos recebem cartões com perguntas de quem visita a praça da ciência. As dúvidas podem ser agrupadas por assunto antes de virarem uma investigação.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 160,
      "y": 320,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 86,
    "id": "furnishings-magnifying-sample-table",
    "family": "furnishings",
    "name": "Mesa de amostras com lupa fixa",
    "category": "ciência",
    "mapTheme": "chapter-3",
    "description": "A lupa fixa amplia detalhes de sementes, folhas e outras amostras sobre a mesa. Trocar o exemplar permite comparar estruturas mantendo o mesmo ponto de observação.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ],
      "foliage": [
        "#2f6b69",
        "#58aa83",
        "#9cd3a0"
      ]
    },
    "sourceRect": {
      "x": 192,
      "y": 320,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-optics"
    ]
  },
  {
    "index": 87,
    "id": "furnishings-outdoor-results-board",
    "family": "furnishings",
    "name": "Painel de resultados de observação",
    "category": "ciência",
    "mapTheme": "chapter-3",
    "description": "O painel apresenta resultados junto às condições em que foram observados. Tabelas, datas e anotações ajudam a comparar as tentativas da turma.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 224,
      "y": 320,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 88,
    "id": "furnishings-optical-observation-bench",
    "family": "furnishings",
    "name": "Bancada de observação óptica",
    "category": "laboratório",
    "mapTheme": "room-3",
    "description": "Lentes e suportes ficam alinhados numa bancada de observação. Mudar a posição da amostra e do foco permite acompanhar diferenças entre a imagem ampliada e a visão direta.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.05,
        "y": 0.62,
        "width": 0.9,
        "height": 0.27
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 0,
      "y": 352,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-optics"
    ]
  },
  {
    "index": 89,
    "id": "furnishings-safe-circuit-workstation",
    "family": "furnishings",
    "name": "Estação didática de circuitos de baixa tensão",
    "category": "laboratório",
    "mapTheme": "room-3",
    "description": "Fios e componentes formam caminhos para a corrente elétrica numa demonstração de baixa tensão. Abrir ou fechar uma ligação modifica o funcionamento do circuito.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.05,
        "y": 0.62,
        "width": 0.9,
        "height": 0.27
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ],
      "foliage": [
        "#2f6b69",
        "#58aa83",
        "#9cd3a0"
      ]
    },
    "sourceRect": {
      "x": 32,
      "y": 352,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-circuit"
    ]
  },
  {
    "index": 90,
    "id": "furnishings-sample-drawer-cabinet",
    "family": "furnishings",
    "name": "Gaveteiro de amostras com etiquetas",
    "category": "laboratório",
    "mapTheme": "room-3",
    "description": "Gavetas identificadas separam as amostras por conjunto de estudo. Cada etiqueta liga o exemplar às informações do caderno de laboratório.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 64,
      "y": 352,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 91,
    "id": "furnishings-laboratory-task-lamp",
    "family": "furnishings",
    "name": "Luminária de tarefa do laboratório",
    "category": "laboratório",
    "mapTheme": "room-3",
    "description": "O braço direcionável aproxima a luz da área de trabalho. Mudar o ângulo de iluminação ajuda a examinar detalhes e sombras na superfície da amostra.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.27,
        "y": 0.78,
        "width": 0.46,
        "height": 0.16
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 96,
      "y": 352,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-optics"
    ]
  },
  {
    "index": 92,
    "id": "furnishings-measuring-instrument-rack",
    "family": "furnishings",
    "name": "Suporte de instrumentos de medida",
    "category": "laboratório",
    "mapTheme": "room-3",
    "description": "Os instrumentos ficam separados por sua função de medida. Escala e unidade acompanham a leitura: comprimento, massa e volume são grandezas diferentes.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.06,
        "y": 0.77,
        "width": 0.88,
        "height": 0.16
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 128,
      "y": 352,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 93,
    "id": "furnishings-experiment-notebook-desk",
    "family": "furnishings",
    "name": "Mesa de registro de experimentos",
    "category": "laboratório",
    "mapTheme": "room-3",
    "description": "O caderno reúne pergunta, materiais, procedimento e resultados do experimento. Anotações feitas durante o trabalho permitem reconstruir as etapas depois da atividade.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.05,
        "y": 0.62,
        "width": 0.9,
        "height": 0.27
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 160,
      "y": 352,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 94,
    "id": "furnishings-comparison-sample-turntable",
    "family": "furnishings",
    "name": "Base giratória de comparação de amostras",
    "category": "laboratório",
    "mapTheme": "room-3",
    "description": "A base giratória apresenta diferentes lados da mesma amostra. É possível comparar contornos e detalhes enquanto o exemplar permanece apoiado no suporte.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.05,
        "y": 0.62,
        "width": 0.9,
        "height": 0.27
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ],
      "stone": [
        "#6d6c69",
        "#a6a293",
        "#d4cdb8"
      ]
    },
    "sourceRect": {
      "x": 192,
      "y": 352,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 95,
    "id": "furnishings-laboratory-stool",
    "family": "furnishings",
    "name": "Banco de laboratório com apoio de pés",
    "category": "laboratório",
    "mapTheme": "room-3",
    "description": "O banco oferece assento e apoio para os pés diante da bancada. A posição do corpo pode ser ajustada à altura dos materiais de observação.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.27,
        "y": 0.78,
        "width": 0.46,
        "height": 0.16
      }
    ],
    "layer": "object",
    "interaction": "sit",
    "colorRoles": {
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 224,
      "y": 352,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 96,
    "id": "furnishings-public-news-kiosk",
    "family": "furnishings",
    "name": "Quiosque público de notícias",
    "category": "mídia",
    "mapTheme": "chapter-4",
    "description": "O quiosque reúne notícias e comunicados para consulta na rua. Data, autoria e veículo ajudam o leitor a situar cada publicação.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 0,
      "y": 384,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 97,
    "id": "furnishings-community-paper-dispenser",
    "family": "furnishings",
    "name": "Expositor de jornal comunitário",
    "category": "mídia",
    "mapTheme": "chapter-4",
    "description": "O expositor mantém exemplares do jornal voltados para quem passa. A edição traz diferentes trabalhos: reportagem, fotografia, ilustração e revisão.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 32,
      "y": 384,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 98,
    "id": "furnishings-media-listening-bench",
    "family": "furnishings",
    "name": "Banco com estação de escuta",
    "category": "mídia",
    "mapTheme": "chapter-4",
    "description": "O assento fica junto a um ponto de reprodução de áudio. Entrevistas e registros sonoros podem ser consultados durante uma pausa no percurso.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.05,
        "y": 0.62,
        "width": 0.9,
        "height": 0.27
      }
    ],
    "layer": "object",
    "interaction": "sit",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 64,
      "y": 384,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 99,
    "id": "furnishings-phone-repair-counter",
    "family": "furnishings",
    "name": "Bancada de manutenção de aparelhos",
    "category": "mídia",
    "mapTheme": "chapter-4",
    "description": "Ferramentas pequenas e aparelhos em manutenção ocupam uma superfície de trabalho comum. Separar peças e registrar o que foi feito ajuda a acompanhar cada reparo.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.05,
        "y": 0.62,
        "width": 0.9,
        "height": 0.27
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 96,
      "y": 384,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 100,
    "id": "furnishings-outdoor-correction-board",
    "family": "furnishings",
    "name": "Painel de correções do bairro",
    "category": "mídia",
    "mapTheme": "chapter-4",
    "description": "O painel torna visíveis as correções de informações já publicadas. Cada aviso pode reunir o trecho corrigido, a nova versão e a data da atualização.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ],
      "foliage": [
        "#2f6b69",
        "#58aa83",
        "#9cd3a0"
      ]
    },
    "sourceRect": {
      "x": 128,
      "y": 384,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 101,
    "id": "furnishings-public-interview-chair",
    "family": "furnishings",
    "name": "Cadeira com apoio para entrevista",
    "category": "mídia",
    "mapTheme": "chapter-4",
    "description": "O assento com apoio recebe quem participa de uma entrevista. O lugar reservado permite conversar e tomar notas durante o encontro.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "sit",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 160,
      "y": 384,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 102,
    "id": "furnishings-device-return-locker",
    "family": "furnishings",
    "name": "Armário de devolução de equipamentos",
    "category": "mídia",
    "mapTheme": "chapter-4",
    "description": "Compartimentos identificados recebem equipamentos devolvidos. A organização permite conferir cada item e sua condição antes do próximo empréstimo.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 192,
      "y": 384,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 103,
    "id": "furnishings-portable-projection-cart",
    "family": "furnishings",
    "name": "Carrinho de projeção comunitária",
    "category": "mídia",
    "mapTheme": "chapter-4",
    "description": "O carrinho reúne projetor, acessórios e materiais da apresentação. O equipamento pode ser levado ao espaço onde o grupo se reúne para assistir.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 224,
      "y": 384,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 104,
    "id": "furnishings-horseshoe-editorial-table",
    "family": "furnishings",
    "name": "Mesa editorial em ferradura",
    "category": "redação",
    "mapTheme": "room-4",
    "description": "O formato em ferradura aproxima os participantes de um centro de discussão. Textos, imagens e provas de página ficam ao alcance da equipe editorial.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.05,
        "y": 0.62,
        "width": 0.9,
        "height": 0.27
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 0,
      "y": 416,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 105,
    "id": "furnishings-caption-review-lightbox",
    "family": "furnishings",
    "name": "Mesa de luz para revisão de imagens",
    "category": "redação",
    "mapTheme": "room-4",
    "description": "Uma superfície iluminada por baixo evidencia transparências e contornos. A mesa de luz ajuda a examinar imagens e a comparar posições durante a revisão gráfica.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.05,
        "y": 0.62,
        "width": 0.9,
        "height": 0.27
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ],
      "foliage": [
        "#2f6b69",
        "#58aa83",
        "#9cd3a0"
      ]
    },
    "sourceRect": {
      "x": 32,
      "y": 416,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-conservation"
    ]
  },
  {
    "index": 106,
    "id": "furnishings-source-reference-cabinet",
    "family": "furnishings",
    "name": "Armário de referências e fontes",
    "category": "redação",
    "mapTheme": "room-4",
    "description": "O armário reúne documentos e referências usados na redação. Separar os materiais por assunto permite recuperar a origem de uma informação durante a revisão.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 64,
      "y": 416,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 107,
    "id": "furnishings-interview-audio-desk",
    "family": "furnishings",
    "name": "Mesa de gravação de entrevista",
    "category": "redação",
    "mapTheme": "room-4",
    "description": "Microfone, gravação e anotações ocupam o mesmo ponto de trabalho. O áudio preserva a entrevista, enquanto o caderno localiza assuntos e momentos importantes.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.05,
        "y": 0.62,
        "width": 0.9,
        "height": 0.27
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 96,
      "y": 416,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 108,
    "id": "furnishings-proof-sheet-drying-rail",
    "family": "furnishings",
    "name": "Trilho de folhas de revisão",
    "category": "redação",
    "mapTheme": "room-4",
    "description": "Folhas de revisão ficam suspensas lado a lado no trilho. A equipe consegue comparar versões e acompanhar a sequência das páginas em preparação.",
    "solid": false,
    "solidFootprint": null,
    "layer": "wall",
    "interaction": "observe",
    "colorRoles": {
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 128,
      "y": 416,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 109,
    "id": "furnishings-correction-tray-tower",
    "family": "furnishings",
    "name": "Organizador de correções em bandejas",
    "category": "redação",
    "mapTheme": "room-4",
    "description": "Bandejas separam materiais recebidos, em revisão e já conferidos. A posição de cada folha mostra em que etapa do trabalho ela se encontra.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 160,
      "y": 416,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 110,
    "id": "furnishings-community-newspaper-press",
    "family": "furnishings",
    "name": "Prensa didática do jornal comunitário",
    "category": "redação",
    "mapTheme": "room-4",
    "description": "A prensa aproxima a matriz entintada do papel por pressão. O modelo didático apresenta uma etapa da impressão usada para multiplicar páginas do jornal.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 192,
      "y": 416,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 111,
    "id": "furnishings-editorial-rolling-chair",
    "family": "furnishings",
    "name": "Cadeira de trabalho com rodízios",
    "category": "redação",
    "mapTheme": "room-4",
    "description": "Os rodízios permitem reposicionar a cadeira entre mesa e arquivo. O encosto acompanha o assento usado no trabalho de leitura e revisão.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "sit",
    "colorRoles": {
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 224,
      "y": 416,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 112,
    "id": "furnishings-accessible-public-table",
    "family": "furnishings",
    "name": "Mesa pública com espaço de aproximação",
    "category": "comunidade",
    "mapTheme": "chapter-5",
    "description": "O espaço sob o tampo permite aproximar o corpo e diferentes formas de assento. A mesa integra o local de trabalho compartilhado na praça.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.05,
        "y": 0.62,
        "width": 0.9,
        "height": 0.27
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 0,
      "y": 448,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 113,
    "id": "furnishings-community-tool-lending-locker",
    "family": "furnishings",
    "name": "Armário de empréstimo de ferramentas",
    "category": "comunidade",
    "mapTheme": "chapter-5",
    "description": "Compartimentos mantêm ferramentas disponíveis para empréstimo no bairro. O registro de retirada e devolução ajuda a acompanhar o uso coletivo de cada peça.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 32,
      "y": 448,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 114,
    "id": "furnishings-neighborhood-mural-easel",
    "family": "furnishings",
    "name": "Suporte de trabalho do mural coletivo",
    "category": "comunidade",
    "mapTheme": "chapter-5",
    "description": "O suporte sustenta o painel enquanto a pintura está em preparação. Tintas, desenhos e materiais podem ser organizados ao redor do mural coletivo.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 64,
      "y": 448,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 115,
    "id": "furnishings-low-community-planting-table",
    "family": "furnishings",
    "name": "Mesa baixa de plantio compartilhado",
    "category": "comunidade",
    "mapTheme": "chapter-5",
    "description": "A altura baixa aproxima vasos, sementes e substrato de quem participa do plantio. O tampo reúne os materiais de trabalho sem exigir acesso aos canteiros mais altos.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.05,
        "y": 0.62,
        "width": 0.9,
        "height": 0.27
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ],
      "foliage": [
        "#2f6b69",
        "#58aa83",
        "#9cd3a0"
      ]
    },
    "sourceRect": {
      "x": 96,
      "y": 448,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-hortas"
    ]
  },
  {
    "index": 116,
    "id": "furnishings-covered-rest-seat",
    "family": "furnishings",
    "name": "Assento de descanso com cobertura",
    "category": "comunidade",
    "mapTheme": "chapter-5",
    "description": "A cobertura oferece sombra ao assento do caminho. O conjunto cria um ponto de pausa que pode ser reconhecido de longe durante o percurso.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "sit",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ]
    },
    "sourceRect": {
      "x": 128,
      "y": 448,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 117,
    "id": "furnishings-community-route-marker",
    "family": "furnishings",
    "name": "Totem de orientação das rotas do bairro",
    "category": "comunidade",
    "mapTheme": "chapter-5",
    "description": "Setas e nomes indicam direções a partir de um ponto fixo. O totem liga o lugar onde o visitante está aos destinos do bairro.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.27,
        "y": 0.78,
        "width": 0.46,
        "height": 0.16
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ]
    },
    "sourceRect": {
      "x": 160,
      "y": 448,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 118,
    "id": "furnishings-shared-meal-counter",
    "family": "furnishings",
    "name": "Balcão de refeições compartilhadas",
    "category": "comunidade",
    "mapTheme": "chapter-5",
    "description": "O tampo reúne travessas e utensílios para servir uma refeição coletiva. A disposição dos recipientes organiza a chegada das pessoas ao balcão.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.05,
        "y": 0.62,
        "width": 0.9,
        "height": 0.27
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 192,
      "y": 448,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 119,
    "id": "furnishings-children-art-storage",
    "family": "furnishings",
    "name": "Organizador de materiais de desenho",
    "category": "comunidade",
    "mapTheme": "chapter-5",
    "description": "Nichos mantêm papéis, lápis e pincéis separados. O organizador ajuda cada participante a encontrar os materiais e a devolvê-los depois da atividade.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 224,
      "y": 448,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 120,
    "id": "furnishings-semicircle-assembly-bench",
    "family": "furnishings",
    "name": "Banco semicircular da assembleia",
    "category": "assembleia",
    "mapTheme": "room-5",
    "description": "O semicírculo aproxima os participantes do centro da assembleia. Quem ocupa os assentos consegue acompanhar a pessoa que está com a palavra.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.05,
        "y": 0.62,
        "width": 0.9,
        "height": 0.27
      }
    ],
    "layer": "object",
    "interaction": "sit",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ]
    },
    "sourceRect": {
      "x": 0,
      "y": 480,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 121,
    "id": "furnishings-height-adjustable-speaking-desk",
    "family": "furnishings",
    "name": "Mesa de fala com ajuste de altura",
    "category": "assembleia",
    "mapTheme": "room-5",
    "description": "O tampo pode acompanhar diferentes alturas de uso. O apoio aproxima cadernos e notas de quem apresenta uma proposta à assembleia.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.27,
        "y": 0.78,
        "width": 0.46,
        "height": 0.16
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 32,
      "y": 480,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 122,
    "id": "furnishings-quiet-writing-nook",
    "family": "furnishings",
    "name": "Mesa de participação escrita com biombo",
    "category": "assembleia",
    "mapTheme": "room-5",
    "description": "O biombo delimita um lugar para escrever durante a reunião. Contribuições em papel podem ser reunidas às falas registradas pelo grupo.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.05,
        "y": 0.62,
        "width": 0.9,
        "height": 0.27
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 64,
      "y": 480,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 123,
    "id": "furnishings-turn-order-card-rail",
    "family": "furnishings",
    "name": "Suporte de cartões da ordem de fala",
    "category": "assembleia",
    "mapTheme": "room-5",
    "description": "Cartões colocados em sequência mostram a ordem de participação. O suporte torna visível quem está falando e quem aguarda a próxima vez.",
    "solid": false,
    "solidFootprint": null,
    "layer": "wall",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 96,
      "y": 480,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 124,
    "id": "furnishings-proposal-model-table",
    "family": "furnishings",
    "name": "Mesa da maquete de proposta do bairro",
    "category": "assembleia",
    "mapTheme": "room-5",
    "description": "A maquete apresenta ruas e espaços do bairro em escala reduzida. Reposicionar seus elementos ajuda o grupo a discutir uma proposta antes da decisão.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.05,
        "y": 0.62,
        "width": 0.9,
        "height": 0.27
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "foliage": [
        "#2f6b69",
        "#58aa83",
        "#9cd3a0"
      ]
    },
    "sourceRect": {
      "x": 128,
      "y": 480,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 125,
    "id": "furnishings-meeting-notes-cabinet",
    "family": "furnishings",
    "name": "Arquivo de notas das reuniões",
    "category": "assembleia",
    "mapTheme": "room-5",
    "description": "O arquivo reúne datas, participantes, propostas e encaminhamentos das reuniões. Esses registros permitem consultar o que foi combinado em encontros anteriores.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 160,
      "y": 480,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 126,
    "id": "furnishings-shared-water-carafe-station",
    "family": "furnishings",
    "name": "Estação de água e copos da assembleia",
    "category": "assembleia",
    "mapTheme": "room-5",
    "description": "Jarra e copos ficam reunidos num ponto de apoio da assembleia. A mesa lateral aproxima a água dos participantes durante a reunião.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ]
    },
    "sourceRect": {
      "x": 192,
      "y": 480,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 127,
    "id": "furnishings-stackable-meeting-chairs",
    "family": "furnishings",
    "name": "Pilha organizada de cadeiras de reunião",
    "category": "assembleia",
    "mapTheme": "room-5",
    "description": "As cadeiras se encaixam numa pilha quando o salão precisa de espaço livre. O conjunto pode ser redistribuído conforme o número de participantes da atividade.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 224,
      "y": 480,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 128,
    "id": "furnishings-public-catalog-island",
    "family": "furnishings",
    "name": "Ilha de consulta do catálogo público",
    "category": "arquivo público",
    "mapTheme": "chapter-6",
    "description": "O ponto de consulta apresenta o catálogo e seus caminhos de busca. Autoria, título e assunto ajudam o visitante a localizar um registro no acervo.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 0,
      "y": 512,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-conservation"
    ]
  },
  {
    "index": 129,
    "id": "furnishings-restoration-window-display",
    "family": "furnishings",
    "name": "Expositor de etapas de conservação",
    "category": "arquivo público",
    "mapTheme": "chapter-6",
    "description": "A exposição apresenta etapas do cuidado com uma peça: exame, registro e acompanhamento do trabalho. O visitante consegue relacionar a intervenção à condição do material.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 32,
      "y": 512,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-conservation"
    ]
  },
  {
    "index": 130,
    "id": "furnishings-community-record-dropbox",
    "family": "furnishings",
    "name": "Caixa de contribuições documentais",
    "category": "arquivo público",
    "mapTheme": "chapter-6",
    "description": "A caixa recebe contribuições para o arquivo comunitário. Nome de quem entrega, data e informações de origem acompanham o registro antes de sua organização no acervo.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 64,
      "y": 512,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-conservation"
    ]
  },
  {
    "index": 131,
    "id": "furnishings-archive-welcome-settee",
    "family": "furnishings",
    "name": "Sofá de espera do arquivo",
    "category": "arquivo público",
    "mapTheme": "chapter-6",
    "description": "O sofá oferece um lugar de espera próximo à entrada do arquivo. O espaço permite organizar a consulta enquanto os materiais são localizados pela equipe.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.05,
        "y": 0.62,
        "width": 0.9,
        "height": 0.27
      }
    ],
    "layer": "object",
    "interaction": "sit",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ]
    },
    "sourceRect": {
      "x": 96,
      "y": 512,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 132,
    "id": "furnishings-record-connection-map",
    "family": "furnishings",
    "name": "Painel de conexões entre registros",
    "category": "arquivo público",
    "mapTheme": "chapter-6",
    "description": "Linhas aproximam documentos que compartilham pessoas, lugares ou acontecimentos. O painel ajuda a navegar entre registros e a formular perguntas sobre essas relações.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 128,
      "y": 512,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 133,
    "id": "furnishings-civic-index-sign",
    "family": "furnishings",
    "name": "Totem de índice do arquivo comunitário",
    "category": "arquivo público",
    "mapTheme": "chapter-6",
    "description": "O índice indica conjuntos e temas presentes no arquivo. Os nomes orientam a busca antes de o visitante chegar às caixas e às mesas de consulta.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.27,
        "y": 0.78,
        "width": 0.46,
        "height": 0.16
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 160,
      "y": 512,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-form"
    ]
  },
  {
    "index": 134,
    "id": "furnishings-archive-return-cradle",
    "family": "furnishings",
    "name": "Suporte de devolução com caixas protegidas",
    "category": "arquivo público",
    "mapTheme": "chapter-6",
    "description": "Caixas e apoios recebem os documentos ao fim da consulta. O ponto de devolução permite conferir cada registro antes de recolocá-lo no local de guarda.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 192,
      "y": 512,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-conservation"
    ]
  },
  {
    "index": 135,
    "id": "furnishings-restored-book-display",
    "family": "furnishings",
    "name": "Expositor de livros restaurados",
    "category": "arquivo público",
    "mapTheme": "chapter-6",
    "description": "O expositor apresenta livros acompanhados pelo registro de conservação. Encadernação, páginas e suportes podem ser comparados às etapas de cuidado documentadas no acervo.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ]
    },
    "sourceRect": {
      "x": 224,
      "y": 512,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-conservation"
    ]
  },
  {
    "index": 136,
    "id": "furnishings-backup-equipment-cabinet",
    "family": "furnishings",
    "name": "Armário de cópias de segurança",
    "category": "catálogo",
    "mapTheme": "room-6",
    "description": "O armário reúne mídias com cópias dos registros digitais. Cópias de segurança permitem recuperar informações quando um arquivo se perde ou deixa de funcionar.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ],
      "foliage": [
        "#2f6b69",
        "#58aa83",
        "#9cd3a0"
      ]
    },
    "sourceRect": {
      "x": 0,
      "y": 544,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-backup",
      "review-conservation"
    ]
  },
  {
    "index": 137,
    "id": "furnishings-paired-review-workstations",
    "family": "furnishings",
    "name": "Estações de revisão lado a lado",
    "category": "catálogo",
    "mapTheme": "room-6",
    "description": "Duas estações próximas permitem revisar o mesmo conjunto de registros. Uma pessoa pode conferir imagens enquanto outra compara textos e informações do catálogo.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.05,
        "y": 0.62,
        "width": 0.9,
        "height": 0.27
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 32,
      "y": 544,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-backup",
      "review-conservation"
    ]
  },
  {
    "index": 138,
    "id": "furnishings-labeled-network-patch-rack",
    "family": "furnishings",
    "name": "Rack com conexões e etiquetas",
    "category": "catálogo",
    "mapTheme": "room-6",
    "description": "Cabos e conexões ficam organizados num suporte com etiquetas. A identificação ajuda a acompanhar o caminho entre os equipamentos durante a manutenção.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ],
      "foliage": [
        "#2f6b69",
        "#58aa83",
        "#9cd3a0"
      ]
    },
    "sourceRect": {
      "x": 64,
      "y": 544,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-backup",
      "review-conservation"
    ]
  },
  {
    "index": 139,
    "id": "furnishings-offline-record-storage-chest",
    "family": "furnishings",
    "name": "Baú de registros para consulta sem rede",
    "category": "catálogo",
    "mapTheme": "room-6",
    "description": "O baú reúne cópias de consulta disponíveis mesmo quando a rede está fora do ar. A organização por conjuntos mantém o percurso de leitura acessível no espaço do arquivo.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 96,
      "y": 544,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-backup",
      "review-conservation"
    ]
  },
  {
    "index": 140,
    "id": "furnishings-restoration-progress-console",
    "family": "furnishings",
    "name": "Mesa de acompanhamento da restauração",
    "category": "catálogo",
    "mapTheme": "room-6",
    "description": "A mesa apresenta as etapas e o andamento dos trabalhos de restauração. Registros de entrada, observação e conclusão ajudam a acompanhar cada peça da coleção.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 128,
      "y": 544,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-backup",
      "review-conservation"
    ]
  },
  {
    "index": 141,
    "id": "furnishings-equipment-maintenance-station",
    "family": "furnishings",
    "name": "Bancada de manutenção do catálogo",
    "category": "catálogo",
    "mapTheme": "room-6",
    "description": "Ferramentas e equipamentos de consulta compartilham uma bancada de manutenção. O histórico dos reparos acompanha as peças que voltam a atender o público.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.05,
        "y": 0.62,
        "width": 0.9,
        "height": 0.27
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 160,
      "y": 544,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-backup",
      "review-conservation"
    ]
  },
  {
    "index": 142,
    "id": "furnishings-rolling-backup-media-case",
    "family": "furnishings",
    "name": "Maleta de mídias de backup com rodízios",
    "category": "catálogo",
    "mapTheme": "room-6",
    "description": "Compartimentos separam mídias e acessórios de cópia de segurança. Os rodízios permitem levar o conjunto até o local de trabalho do arquivo.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.1,
        "y": 0.68,
        "width": 0.8,
        "height": 0.24
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 192,
      "y": 544,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-backup",
      "review-conservation"
    ]
  },
  {
    "index": 143,
    "id": "furnishings-human-review-lamp-desk",
    "family": "furnishings",
    "name": "Mesa de revisão humana com luminária",
    "category": "catálogo",
    "mapTheme": "room-6",
    "description": "A luminária concentra luz sobre o documento em revisão. Ao lado do registro digital, a pessoa responsável confere detalhes, transcrições e possíveis diferenças de leitura.",
    "solid": true,
    "solidFootprint": [
      {
        "x": 0.05,
        "y": 0.62,
        "width": 0.9,
        "height": 0.27
      }
    ],
    "layer": "object",
    "interaction": "observe",
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ],
      "fabric": [
        "#2b5355",
        "#588e7d",
        "#9abfa5"
      ],
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 224,
      "y": 544,
      "width": 32,
      "height": 32
    },
    "sourceIds": [
      "review-backup",
      "review-conservation"
    ]
  }
];V.sceneAssets=V.sceneAssets||[];V.sceneAssets.push(...V.furnishingsAssets);V.furnishingsMaterialSources={furnishings:'data:image/png;base64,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'};V.furnishingsContent={
  "version": "2.1",
  "license": "MIT",
  "groups": {
    "hub": [
      0,
      1,
      2,
      3,
      4,
      5,
      6,
      7
    ],
    "library": [
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15
    ],
    "park": [
      16,
      17,
      18,
      19,
      20,
      21,
      22,
      23
    ],
    "market": [
      24,
      25,
      26,
      27,
      28,
      29,
      30,
      31
    ],
    "garden": [
      32,
      33,
      34,
      35,
      36,
      37,
      38,
      39
    ],
    "beach": [
      40,
      41,
      42,
      43,
      44,
      45,
      46,
      47
    ],
    "chapter-1": [
      48,
      49,
      50,
      51,
      52,
      53,
      54,
      55
    ],
    "room-1": [
      56,
      57,
      58,
      59,
      60,
      61,
      62,
      63
    ],
    "chapter-2": [
      64,
      65,
      66,
      67,
      68,
      69,
      70,
      71
    ],
    "room-2": [
      72,
      73,
      74,
      75,
      76,
      77,
      78,
      79
    ],
    "chapter-3": [
      80,
      81,
      82,
      83,
      84,
      85,
      86,
      87
    ],
    "room-3": [
      88,
      89,
      90,
      91,
      92,
      93,
      94,
      95
    ],
    "chapter-4": [
      96,
      97,
      98,
      99,
      100,
      101,
      102,
      103
    ],
    "room-4": [
      104,
      105,
      106,
      107,
      108,
      109,
      110,
      111
    ],
    "chapter-5": [
      112,
      113,
      114,
      115,
      116,
      117,
      118,
      119
    ],
    "room-5": [
      120,
      121,
      122,
      123,
      124,
      125,
      126,
      127
    ],
    "chapter-6": [
      128,
      129,
      130,
      131,
      132,
      133,
      134,
      135
    ],
    "room-6": [
      136,
      137,
      138,
      139,
      140,
      141,
      142,
      143
    ]
  },
  "characters": {},
  "residents": [],
  "sources": [
    {
      "id": "review-form",
      "name": "Getty · Elementos da arte",
      "url": "https://www.getty.edu/education/teachers/building_lessons/formal_analysis.html",
      "note": "Forma, volume, espaço, textura e leitura visual.",
      "accessed": "2026-10-24"
    },
    {
      "id": "review-mask-performance",
      "name": "Metropolitan Museum · The Art of Africa",
      "url": "https://www.metmuseum.org/-/media/files/learn/for-educators/publications-for-educators/the-art-of-africa.pdf",
      "note": "Máscaras, representação e apresentações em tradições africanas.",
      "accessed": "2026-10-24"
    },
    {
      "id": "review-bembe",
      "name": "Metropolitan Museum · Seated ancestor figure",
      "url": "https://www.metmuseum.org/art/collection/search/311004",
      "note": "Figura ancestral Bembe-Kongo e seu contexto documentado.",
      "accessed": "2026-10-24"
    },
    {
      "id": "review-berimbau",
      "name": "Yale School of Music · Berimbau",
      "url": "https://music.yale.edu/browse-collection/berimbau-42032010",
      "note": "Construção do arco musical e elementos do instrumento.",
      "accessed": "2026-10-24"
    },
    {
      "id": "review-agogo",
      "name": "Musica Brasilis · Agogô",
      "url": "https://musicabrasilis.org.br/pt-br/instrumentos/agogo/",
      "note": "Campânulas, percussão e presença nas práticas musicais afro-brasileiras.",
      "accessed": "2026-10-24"
    },
    {
      "id": "review-recoreco",
      "name": "CNFCP/Iphan · Reco-reco",
      "url": "https://antigo.cnfcp.gov.br/tesauro/00000820.htm",
      "note": "Instrumento raspado e produção do som.",
      "accessed": "2026-10-24"
    },
    {
      "id": "review-ferreiro",
      "name": "Museu Afro Brasil · José Adário",
      "url": "https://museuafrobrasil.org.br/pessoas-grupos-instituicoes-organizacoes/jose-adario/",
      "note": "Trajetória do escultor-ferreiro e produção de ferramentas sagradas.",
      "accessed": "2026-10-24"
    },
    {
      "id": "review-balangandas",
      "name": "CNFCP/Iphan · Penca de balangandãs",
      "url": "https://antigo.cnfcp.gov.br/tesauro/00001078.htm",
      "note": "Adorno, amuleto e formas reunidas na penca.",
      "accessed": "2026-10-24"
    },
    {
      "id": "review-pano",
      "name": "CNFCP/Iphan · Pano-da-costa",
      "url": "https://antigo.cnfcp.gov.br/tesauro/00000770.htm",
      "note": "Tecido e uso na indumentária.",
      "accessed": "2026-10-24"
    },
    {
      "id": "review-adja",
      "name": "CNFCP/Iphan · Adjá",
      "url": "https://antigo.cnfcp.gov.br/tesauro/00000002.htm",
      "note": "Sineta de até três campânulas.",
      "accessed": "2026-10-24"
    },
    {
      "id": "review-abebe",
      "name": "CNFCP/Iphan · Abebé",
      "url": "https://antigo.cnfcp.gov.br/tesauro/00001083.htm",
      "note": "Atributos de Oxum e Iemanjá: formas e materiais.",
      "accessed": "2026-10-24"
    },
    {
      "id": "review-oxe",
      "name": "CNFCP/Iphan · Oxé",
      "url": "https://antigo.cnfcp.gov.br/tesauro/00001107.htm",
      "note": "Machado de duas lâminas associado a Xangô.",
      "accessed": "2026-10-24"
    },
    {
      "id": "review-ofa",
      "name": "CNFCP/Iphan · Ofá",
      "url": "https://antigo.cnfcp.gov.br/tesauro/00001105.htm",
      "note": "Arco e flecha em referências a Oxóssi e Logunedé.",
      "accessed": "2026-10-24"
    },
    {
      "id": "review-iruexim",
      "name": "CNFCP/Iphan · Iruexim",
      "url": "https://antigo.cnfcp.gov.br/tesauro/00001103.htm",
      "note": "Atributo de Iansã e sua construção.",
      "accessed": "2026-10-24"
    },
    {
      "id": "review-xaxara",
      "name": "CNFCP/Iphan · Xaxará",
      "url": "https://antigo.cnfcp.gov.br/tesauro/00001113.htm",
      "note": "Feixe de fibras e adornos associado a Omolu.",
      "accessed": "2026-10-24"
    },
    {
      "id": "review-opaxoro",
      "name": "Museu de Arqueologia e Etnologia da UFPR · Deuses que dançam",
      "url": "https://mae.ufpr.br/docs/livros/catalogo_deusesquedancam_maeufpr.pdf",
      "note": "Catálogo de exposição sobre orixás e suas representações.",
      "accessed": "2026-10-24"
    },
    {
      "id": "review-conga",
      "name": "Mapa Cultural ES · Centro Espírita Mártir São Sebastião",
      "url": "https://mapa.cultura.es.gov.br/espaco/1799/",
      "note": "Registro público de uma comunidade e de seu congá.",
      "accessed": "2026-10-24"
    },
    {
      "id": "review-terreiro-materials",
      "name": "Virginia Rodrigues/Iphan · Bens móveis e terreiros de Candomblé",
      "url": "https://www.gov.br/iphan/pt-br/unidades-especiais/centro-lucio-costa/mestrado-profissional/dissertacoes-1/arquivos/RETIFDissertaoVirginiaRodrigues1.pdf/@@display-file/file",
      "note": "Instrumentos, objetos utilitários e conservação em terreiros; pesquisa de 2024.",
      "accessed": "2026-10-24"
    },
    {
      "id": "review-sonia",
      "name": "Ministério da Ciência, Tecnologia e Inovação, CETENE · Sônia Guimarães",
      "url": "https://www.gov.br/cetene/pt-br/assuntos/noticias/futuras-cientistas-recebe-gleide-angelo-em-manha-de-palestra-no-cetene",
      "note": "Docência no ITA e pesquisa em propriedades eletrônicas de materiais.",
      "accessed": "2026-10-24"
    },
    {
      "id": "review-sonia-history",
      "name": "Prefeitura de São José dos Campos · Sônia Guimarães",
      "url": "https://www.sjc.sp.gov.br/noticias/2026/agosto/02/sonia-guimaraes-a-cientista-que-ensina-geracoes-a-acreditar/",
      "note": "Doutorado em Física em 1989 e trajetória na educação científica.",
      "accessed": "2026-10-24"
    },
    {
      "id": "review-jaqueline",
      "name": "UFBA, Edgardigital · Jaqueline Góes de Jesus",
      "url": "https://www.edgardigital.ufba.br/?p=18478",
      "note": "Formação em pesquisa e participação no sequenciamento do SARS-CoV-2.",
      "accessed": "2026-10-24"
    },
    {
      "id": "review-pixinguinha",
      "name": "Instituto Moreira Salles · Pixinguinha",
      "url": "https://ims.com.br/titular-colecao/pixinguinha/",
      "note": "Acervo, partituras e trajetória do músico.",
      "accessed": "2026-10-24"
    },
    {
      "id": "review-pixinguinha-credits",
      "name": "Instituto Moreira Salles · Pixinguinha 120 anos",
      "url": "https://ims.com.br/eventos/pixinguinha-120-anos/",
      "note": "Repertório e créditos de composição de Carinhoso.",
      "accessed": "2026-10-24"
    },
    {
      "id": "review-ivone",
      "name": "Instituto Cultural Cravo Albin · Dona Ivone Lara",
      "url": "https://dicionariompb.com.br/artista/dona-ivone-lara/",
      "note": "Trajetória, obras e parcerias da cantora e compositora.",
      "accessed": "2026-10-24"
    },
    {
      "id": "review-rosana",
      "name": "Pinacoteca · Rosana Paulino: a costura da memória",
      "url": "https://pinacoteca.org.br/programacao/exposicoes/rosana-paulino-a-costura-da-memoria/",
      "note": "Obras, materiais e questões de memória na produção da artista.",
      "accessed": "2026-10-24"
    },
    {
      "id": "review-auxiliadora",
      "name": "MASP · Maria Auxiliadora: vida cotidiana, pintura e resistência",
      "url": "https://masp.org.br/exposicoes/maria-auxiliadora-da-silva-vida-cotidiana-pintura-e-resistencia",
      "note": "Pintura, vida cotidiana e temas afro-brasileiros.",
      "accessed": "2026-10-24"
    },
    {
      "id": "review-king",
      "name": "Nobel Prize · Martin Luther King Jr.",
      "url": "https://www.nobelprize.org/prizes/peace/1964/king/biographical/",
      "note": "Direitos civis, ação não violenta e Nobel da Paz de 1964.",
      "accessed": "2026-10-24"
    },
    {
      "id": "review-jbrj",
      "name": "Jardim Botânico do Rio de Janeiro · Herbário RB",
      "url": "https://www.gov.br/jbrj/pt-br/assuntos/colecoes/biologicas/herbario-rb",
      "note": "Exsicatas, registros de coleta e coleções botânicas.",
      "accessed": "2026-10-24"
    },
    {
      "id": "review-hortas",
      "name": "Embrapa · Hortas: recomendações para cultivo no estado do Pará",
      "url": "https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/1168224/1/CartilhaHortas.pdf",
      "note": "Produção de mudas, ferramentas, compostagem e organização do cultivo; Souza e Martins, 2024.",
      "accessed": "2026-10-24"
    },
    {
      "id": "review-conservation",
      "name": "Library of Congress · Collections Care",
      "url": "https://www.loc.gov/preservation/care/",
      "note": "Consulta, acondicionamento, iluminação e conservação de documentos.",
      "accessed": "2026-10-24"
    },
    {
      "id": "review-pv",
      "name": "U.S. Department of Energy · Solar Photovoltaic Technology Basics",
      "url": "https://www.energy.gov/cmei/systems/solar-photovoltaic-technology-basics",
      "note": "Conversão da energia da luz em energia elétrica em células fotovoltaicas.",
      "accessed": "2026-10-24"
    },
    {
      "id": "review-piano",
      "name": "Yamaha · The sound-producing mechanism of the piano",
      "url": "https://my.yamaha.com/en/musical-instruments/pianos/explore/musical-instrument-guide/piano/mechanism/mechanism002.html",
      "note": "Teclas, mecanismo de martelos e vibração das cordas.",
      "accessed": "2026-10-24"
    },
    {
      "id": "review-microphone",
      "name": "Shure · SM4 User Guide",
      "url": "https://www.shure.com/en-US/docs/guide/SM4",
      "note": "Gravação, posicionamento e atenuação de sopros com filtro pop.",
      "accessed": "2026-10-24"
    },
    {
      "id": "review-amber",
      "name": "ITAL/CETEA · Barreira à luz de embalagens de vidro",
      "url": "https://www.ital.agricultura.sp.gov.br/arquivos/cetea/informativo/v30n2/artigos/v30n2_artigo3.pdf",
      "note": "Transmissão de luz em vidros de diferentes cores e espessuras; 2018.",
      "accessed": "2026-10-24"
    },
    {
      "id": "review-backup",
      "name": "CISA · How to protect the data stored on your devices",
      "url": "https://www.cisa.gov/resources-tools/training/how-protect-data-stored-your-devices",
      "note": "Cópias de segurança e recuperação de dados.",
      "accessed": "2026-10-24"
    },
    {
      "id": "review-caxixi",
      "name": "CNFCP/Iphan · Caxixi (chocalho)",
      "url": "https://antigo.cnfcp.gov.br/tesauro/00000112.htm",
      "note": "Estrutura trançada, base e sementes do chocalho.",
      "accessed": "2026-10-24"
    },
    {
      "id": "review-rum",
      "name": "CNFCP/Iphan · Rum",
      "url": "https://antigo.cnfcp.gov.br/tesauro/00001123.htm",
      "note": "Maior atabaque do conjunto e sua participação musical.",
      "accessed": "2026-10-24"
    },
    {
      "id": "review-rumpi",
      "name": "CNFCP/Iphan · Rumpi",
      "url": "https://antigo.cnfcp.gov.br/tesauro/00000811.htm",
      "note": "Atabaque de tamanho intermediário.",
      "accessed": "2026-10-24"
    },
    {
      "id": "review-le",
      "name": "CNFCP/Iphan · Lé",
      "url": "https://antigo.cnfcp.gov.br/tesauro/00000826.htm",
      "note": "Menor atabaque do conjunto e seu som agudo.",
      "accessed": "2026-10-24"
    },
    {
      "id": "review-defumador",
      "name": "CNFCP/Iphan · Defumador",
      "url": "https://antigo.cnfcp.gov.br/tesauro/00001005.htm",
      "note": "Utensílio de barro com queimador para ervas e outras substâncias.",
      "accessed": "2026-10-24"
    },
    {
      "id": "review-quartinha",
      "name": "UFBA · A cerâmica tradicional de Maragogipinho",
      "url": "https://repositorio.ufba.br/bitstream/ri/20944/1/A%20Cer%C3%A2mica%20tradicional%20%20de%20Maragogipinho%20.pdf",
      "note": "Técnicas cerâmicas, recipientes e quartinhas para água.",
      "accessed": "2026-10-24"
    },
    {
      "id": "review-filter",
      "name": "Inmetro · Equipamentos para consumo de água por gravidade",
      "url": "https://registro.inmetro.gov.br/consulta/detalhe.aspx?NumeroRegistro=000149%2F2022&pag=2",
      "note": "Identificação de filtros cerâmicos por gravidade; consulta sobre construção, sem generalização de desempenho entre modelos.",
      "accessed": "2026-10-24"
    },
    {
      "id": "review-rain",
      "name": "Cemaden · Cadernos de Ciência Cidadã na escola",
      "url": "https://www.gov.br/cemaden/pt-br/acesso-a-informacao/acoes-e-programas-1/ebook_cemaden_prevencao_risco_final.pdf",
      "note": "Pluviômetro, observação de chuva e registro de leituras.",
      "accessed": "2026-10-24"
    },
    {
      "id": "review-chess",
      "name": "FIDE · Laws of Chess, artigo 2",
      "url": "https://handbook.fide.com/chapter/e012023",
      "note": "Tabuleiro de 64 casas organizadas em oito linhas e oito colunas.",
      "accessed": "2026-10-24"
    },
    {
      "id": "review-optics",
      "name": "Universidade do Colorado, PhET · Óptica geométrica",
      "url": "https://phet.colorado.edu/en/simulations/geometric-optics",
      "note": "Lentes, foco, ampliação e formação de imagens.",
      "accessed": "2026-10-24"
    },
    {
      "id": "review-circuit",
      "name": "Universidade do Colorado, PhET · Circuit Construction Kit: DC",
      "url": "https://phet.colorado.edu/en/simulations/circuit-construction-kit-dc",
      "note": "Conexões, corrente elétrica e circuitos de demonstração.",
      "accessed": "2026-10-24"
    },
    {
      "id": "review-water",
      "name": "U.S. Geological Survey · Desalination",
      "url": "https://www.usgs.gov/water-science-school/science/desalination",
      "note": "Evaporação e condensação na destilação de água.",
      "accessed": "2026-10-24"
    },
    {
      "id": "review-thermal",
      "name": "USP, GREF · Cercando o calor",
      "url": "https://fep.if.usp.br/~profis/arquivo/gref/termo10b-2.pdf",
      "note": "Isolamento térmico e redução de transferências de energia em recipientes.",
      "accessed": "2026-10-24"
    },
    {
      "id": "review-sonia-sensors",
      "name": "Prefeitura de São Paulo · Prêmio Luiza Mahin: Sônia Guimarães",
      "url": "https://prefeitura.sp.gov.br/web/direitos_humanos/w/pr%C3%AAmio-luiza-mahin-2024",
      "note": "Física da matéria condensada, semicondutores e sensores de radiação infravermelha.",
      "accessed": "2026-10-24"
    }
  ],
  "assetManifest": {
    "version": "2.1",
    "license": "MIT",
    "licenseURL": "https://opensource.org/license/mit",
    "attributionRequired": false,
    "creator": "Original VOICES pixel art",
    "generator": "tools/create_furnishings_assets.py",
    "atlas": "assets/tilesets/furnishings-props.png",
    "tileSize": 32,
    "columns": 8,
    "rows": 18,
    "coordinateUnits": "tile-fraction",
    "sourceRectUnits": "pixel",
    "colorRoleConvention": "Only exact RGB triples listed in colorRoles may be recolored. Outlines, contents and alpha remain unchanged.",
    "groups": {
      "hub": [
        0,
        1,
        2,
        3,
        4,
        5,
        6,
        7
      ],
      "library": [
        8,
        9,
        10,
        11,
        12,
        13,
        14,
        15
      ],
      "park": [
        16,
        17,
        18,
        19,
        20,
        21,
        22,
        23
      ],
      "market": [
        24,
        25,
        26,
        27,
        28,
        29,
        30,
        31
      ],
      "garden": [
        32,
        33,
        34,
        35,
        36,
        37,
        38,
        39
      ],
      "beach": [
        40,
        41,
        42,
        43,
        44,
        45,
        46,
        47
      ],
      "chapter-1": [
        48,
        49,
        50,
        51,
        52,
        53,
        54,
        55
      ],
      "room-1": [
        56,
        57,
        58,
        59,
        60,
        61,
        62,
        63
      ],
      "chapter-2": [
        64,
        65,
        66,
        67,
        68,
        69,
        70,
        71
      ],
      "room-2": [
        72,
        73,
        74,
        75,
        76,
        77,
        78,
        79
      ],
      "chapter-3": [
        80,
        81,
        82,
        83,
        84,
        85,
        86,
        87
      ],
      "room-3": [
        88,
        89,
        90,
        91,
        92,
        93,
        94,
        95
      ],
      "chapter-4": [
        96,
        97,
        98,
        99,
        100,
        101,
        102,
        103
      ],
      "room-4": [
        104,
        105,
        106,
        107,
        108,
        109,
        110,
        111
      ],
      "chapter-5": [
        112,
        113,
        114,
        115,
        116,
        117,
        118,
        119
      ],
      "room-5": [
        120,
        121,
        122,
        123,
        124,
        125,
        126,
        127
      ],
      "chapter-6": [
        128,
        129,
        130,
        131,
        132,
        133,
        134,
        135
      ],
      "room-6": [
        136,
        137,
        138,
        139,
        140,
        141,
        142,
        143
      ]
    },
    "palette": {
      "ink": "#111729",
      "outline": "#1b2039",
      "navy": "#263250",
      "navylight": "#465777",
      "violetdark": "#463575",
      "violet": "#7860be",
      "violetlight": "#b498f0",
      "cyan": "#59d9dd",
      "cyandark": "#278c9d",
      "cyanlight": "#b8f4ea",
      "amber": "#efb74e",
      "amberdark": "#a66c32",
      "amberlight": "#ffdd88",
      "coral": "#ed7978",
      "coraldark": "#ab4d65",
      "corallight": "#ffc0a0",
      "white": "#eeeada",
      "paper": "#d8dccf",
      "green": "#58aa83",
      "greendark": "#2f6b69",
      "greenlight": "#9cd3a0",
      "brown": "#805a49",
      "brownlight": "#b99068",
      "greylight": "#afb5ba",
      "grey": "#768894",
      "darkgrey": "#49576d",
      "pink": "#dd9dc3"
    },
    "props": [
      {
        "index": 0,
        "id": "furnishings-curved-stone-bench",
        "family": "furnishings",
        "name": "Banco curvo de pedra da praça",
        "category": "praça",
        "mapTheme": "hub",
        "description": "O assento de pedra acompanha a curva da praça e aproxima as pessoas voltadas para o centro. O encosto baixo mantém a vista aberta para o jardim e para quem chega à roda.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.05,
            "y": 0.62,
            "width": 0.9,
            "height": 0.27
          }
        ],
        "layer": "object",
        "interaction": "sit",
        "colorRoles": {
          "stone": [
            "#6d6c69",
            "#a6a293",
            "#d4cdb8"
          ]
        },
        "sourceRect": {
          "x": 0,
          "y": 0,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 1,
        "id": "furnishings-refreshment-pushcart",
        "family": "furnishings",
        "name": "Carrinho de refrescos com garrafa térmica",
        "category": "praça",
        "mapTheme": "hub",
        "description": "O carrinho reúne garrafa térmica, copos e uma pequena superfície de atendimento. A garrafa reduz a troca de calor com o ambiente, ajudando a conservar a temperatura da bebida durante o passeio.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 32,
          "y": 0,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-thermal"
        ]
      },
      {
        "index": 2,
        "id": "furnishings-staggered-bicycle-rack",
        "family": "furnishings",
        "name": "Bicicletário com aros escalonados",
        "category": "praça",
        "mapTheme": "hub",
        "description": "Os aros oferecem pontos para apoiar e prender bicicletas. A disposição escalonada separa os guidões e organiza o estacionamento ao lado da praça.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.06,
            "y": 0.77,
            "width": 0.88,
            "height": 0.16
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 64,
          "y": 0,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 3,
        "id": "furnishings-public-drinking-fountain",
        "family": "furnishings",
        "name": "Bebedouro público com torneira baixa",
        "category": "praça",
        "mapTheme": "hub",
        "description": "A torneira baixa aproxima o ponto de água de pessoas com diferentes alturas. O espaço diante do bebedouro permite chegar até a bica sem atravessar os bancos.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.27,
            "y": 0.78,
            "width": 0.46,
            "height": 0.16
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ],
          "stone": [
            "#6d6c69",
            "#a6a293",
            "#d4cdb8"
          ]
        },
        "sourceRect": {
          "x": 96,
          "y": 0,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 4,
        "id": "furnishings-chess-stone-table",
        "family": "furnishings",
        "name": "Mesa de xadrez da praça",
        "category": "praça",
        "mapTheme": "hub",
        "description": "O tabuleiro reúne 64 casas claras e escuras. Integrado à mesa, transforma um canto da praça em lugar de partidas, observação e conversa entre quem joga e quem acompanha.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.05,
            "y": 0.62,
            "width": 0.9,
            "height": 0.27
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ],
          "stone": [
            "#6d6c69",
            "#a6a293",
            "#d4cdb8"
          ]
        },
        "sourceRect": {
          "x": 128,
          "y": 0,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-chess"
        ]
      },
      {
        "index": 5,
        "id": "furnishings-charging-leaning-table",
        "family": "furnishings",
        "name": "Mesa alta com tomadas protegidas",
        "category": "praça",
        "mapTheme": "hub",
        "description": "A mesa alta oferece apoio rápido para cadernos e aparelhos. As tomadas ficam reunidas no próprio móvel, deixando a superfície de consulta próxima ao ponto de energia.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 160,
          "y": 0,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 6,
        "id": "furnishings-community-coat-hooks",
        "family": "furnishings",
        "name": "Painel de ganchos para bolsas",
        "category": "praça",
        "mapTheme": "hub",
        "description": "Ganchos individuais mantêm bolsas e casacos suspensos. Cada pessoa pode reconhecer seus pertences e liberar o assento para a próxima conversa.",
        "solid": false,
        "solidFootprint": null,
        "layer": "wall",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 192,
          "y": 0,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 7,
        "id": "furnishings-flower-stone-trough",
        "family": "furnishings",
        "name": "Floreira de pedra com flores miúdas",
        "category": "praça",
        "mapTheme": "hub",
        "description": "O recipiente comprido concentra várias plantas numa mesma faixa de pedra. Folhas e flores formam uma borda baixa que acompanha o desenho da praça.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.05,
            "y": 0.62,
            "width": 0.9,
            "height": 0.27
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "foliage": [
            "#2f6b69",
            "#58aa83",
            "#9cd3a0"
          ],
          "stone": [
            "#6d6c69",
            "#a6a293",
            "#d4cdb8"
          ]
        },
        "sourceRect": {
          "x": 224,
          "y": 0,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 8,
        "id": "furnishings-arched-tall-bookcase",
        "family": "furnishings",
        "name": "Estante alta de livros com arco",
        "category": "biblioteca",
        "mapTheme": "library",
        "description": "Prateleiras sobrepostas aproveitam a altura da parede para reunir livros. O arco superior destaca o conjunto, enquanto as lombadas ficam voltadas para a consulta.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ]
        },
        "sourceRect": {
          "x": 0,
          "y": 32,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 9,
        "id": "furnishings-reclining-reading-chair",
        "family": "furnishings",
        "name": "Poltrona inclinada de leitura",
        "category": "biblioteca",
        "mapTheme": "library",
        "description": "O encosto inclinado e o assento acolchoado oferecem apoio durante leituras demoradas. A posição da poltrona cria um canto de pausa junto ao acervo.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "sit",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ]
        },
        "sourceRect": {
          "x": 32,
          "y": 32,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 10,
        "id": "furnishings-slanted-magazine-rack",
        "family": "furnishings",
        "name": "Expositor inclinado de revistas",
        "category": "biblioteca",
        "mapTheme": "library",
        "description": "Os planos inclinados deixam capas e títulos visíveis de frente. Revistas recentes podem ser apresentadas abertas à escolha, em vez de ficarem escondidas atrás das lombadas.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 64,
          "y": 32,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 11,
        "id": "furnishings-bookbinding-press",
        "family": "furnishings",
        "name": "Prensa manual de encadernação",
        "category": "biblioteca",
        "mapTheme": "library",
        "description": "O parafuso aproxima duas superfícies e aplica pressão ao conjunto colocado entre elas. Na encadernação, uma prensa pode manter partes do livro alinhadas durante etapas do trabalho.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 96,
          "y": 32,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-conservation"
        ]
      },
      {
        "index": 12,
        "id": "furnishings-rolling-library-ladder",
        "family": "furnishings",
        "name": "Escada de biblioteca com rodízios",
        "category": "biblioteca",
        "mapTheme": "library",
        "description": "A escada oferece acesso às prateleiras altas e pode ser deslocada ao longo da estante. Degraus, apoios e rodízios pertencem ao mesmo equipamento de consulta.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.06,
            "y": 0.77,
            "width": 0.88,
            "height": 0.16
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 128,
          "y": 32,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 13,
        "id": "furnishings-study-carrel",
        "family": "furnishings",
        "name": "Mesa de estudo com divisórias",
        "category": "biblioteca",
        "mapTheme": "library",
        "description": "As divisórias separam pequenas áreas de trabalho sobre um tampo compartilhado. Livros abertos, anotações e materiais de cada leitor ficam reunidos em seu próprio lugar.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 160,
          "y": 32,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 14,
        "id": "furnishings-dictionary-lectern",
        "family": "furnishings",
        "name": "Suporte de consulta para dicionário",
        "category": "biblioteca",
        "mapTheme": "library",
        "description": "O apoio inclinado sustenta um volume aberto e facilita a leitura das páginas. Um dicionário grande permanece disponível para diferentes consultas sem precisar ser carregado entre as mesas.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 192,
          "y": 32,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-conservation"
        ]
      },
      {
        "index": 15,
        "id": "furnishings-felt-room-divider",
        "family": "furnishings",
        "name": "Divisória de feltro para leitura silenciosa",
        "category": "biblioteca",
        "mapTheme": "library",
        "description": "O painel de feltro delimita um canto de leitura e modifica a passagem do som pelo espaço. Sua superfície macia contrasta com mesas, paredes e pisos rígidos.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 224,
          "y": 32,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 16,
        "id": "furnishings-hexagonal-picnic-table",
        "family": "furnishings",
        "name": "Mesa hexagonal de piquenique",
        "category": "parque",
        "mapTheme": "park",
        "description": "O tampo de seis lados distribui os assentos ao redor de um centro comum. Cestas, pratos e cadernos podem ocupar a mesa durante o encontro no parque.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.05,
            "y": 0.62,
            "width": 0.9,
            "height": 0.27
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ]
        },
        "sourceRect": {
          "x": 0,
          "y": 64,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 17,
        "id": "furnishings-carved-log-bench",
        "family": "furnishings",
        "name": "Banco baixo de tronco trabalhado",
        "category": "parque",
        "mapTheme": "park",
        "description": "O tronco trabalhado conserva um contorno irregular na base e apresenta uma superfície de assento. A peça aproxima a área de descanso das formas de madeira encontradas no jardim.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.05,
            "y": 0.62,
            "width": 0.9,
            "height": 0.27
          }
        ],
        "layer": "object",
        "interaction": "sit",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ]
        },
        "sourceRect": {
          "x": 32,
          "y": 64,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 18,
        "id": "furnishings-bird-observation-binoculars",
        "family": "furnishings",
        "name": "Binóculo fixo de observação de aves",
        "category": "parque",
        "mapTheme": "park",
        "description": "O binóculo reúne lentes para ampliar a imagem de objetos distantes. O suporte fixo permite acompanhar aves e detalhes da paisagem a partir do mesmo ponto de observação.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.27,
            "y": 0.78,
            "width": 0.46,
            "height": 0.16
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 64,
          "y": 64,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 19,
        "id": "furnishings-bird-hide-screen",
        "family": "furnishings",
        "name": "Painel de observação com aberturas",
        "category": "parque",
        "mapTheme": "park",
        "description": "Aberturas em diferentes posições enquadram pequenos trechos da paisagem. O painel cria um lugar de observação onde visitantes podem acompanhar os animais à distância.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.06,
            "y": 0.77,
            "width": 0.88,
            "height": 0.16
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "foliage": [
            "#2f6b69",
            "#58aa83",
            "#9cd3a0"
          ]
        },
        "sourceRect": {
          "x": 96,
          "y": 64,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 20,
        "id": "furnishings-trail-map-kiosk",
        "family": "furnishings",
        "name": "Quiosque de mapa das trilhas",
        "category": "parque",
        "mapTheme": "park",
        "description": "O mapa mostra caminhos, cruzamentos e pontos de referência do parque. Comparar o desenho com o lugar onde você está ajuda a escolher a próxima parte do passeio.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "foliage": [
            "#2f6b69",
            "#58aa83",
            "#9cd3a0"
          ]
        },
        "sourceRect": {
          "x": 128,
          "y": 64,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 21,
        "id": "furnishings-dog-rinse-platform",
        "family": "furnishings",
        "name": "Plataforma baixa para limpeza das patas",
        "category": "parque",
        "mapTheme": "park",
        "description": "A plataforma baixa aproxima a área de lavagem do chão. A água e a superfície de apoio permitem retirar terra das patas antes de o animal voltar ao caminho.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 160,
          "y": 64,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 22,
        "id": "furnishings-picnic-basket-table",
        "family": "furnishings",
        "name": "Mesa pequena com cesta de piquenique",
        "category": "parque",
        "mapTheme": "park",
        "description": "A cesta guarda os materiais do piquenique junto à pequena mesa. O tampo fica disponível para abrir os recipientes e dividir a refeição durante a pausa.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ]
        },
        "sourceRect": {
          "x": 192,
          "y": 64,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 23,
        "id": "furnishings-nest-box-post",
        "family": "furnishings",
        "name": "Suporte de caixa-ninho protegida",
        "category": "parque",
        "mapTheme": "park",
        "description": "A caixa oferece uma cavidade protegida para aves que utilizam esse tipo de abrigo. Sua abertura e seu suporte permitem observar a estrutura pelo caminho do parque.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.27,
            "y": 0.78,
            "width": 0.46,
            "height": 0.16
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ]
        },
        "sourceRect": {
          "x": 224,
          "y": 64,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 24,
        "id": "furnishings-weighing-counter",
        "family": "furnishings",
        "name": "Balcão com balança de dois pratos",
        "category": "feira",
        "mapTheme": "market",
        "description": "Dois pratos se equilibram em torno de um apoio central. Ao comparar um produto com massas conhecidas, a balança permite medir a quantidade que será vendida na banca.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.05,
            "y": 0.62,
            "width": 0.9,
            "height": 0.27
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 0,
          "y": 96,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 25,
        "id": "furnishings-ice-chest-cart",
        "family": "furnishings",
        "name": "Carrinho de caixa térmica",
        "category": "feira",
        "mapTheme": "market",
        "description": "A caixa com isolamento térmico reduz a troca de calor com o ambiente. O carrinho permite transportar os recipientes entre a área de armazenamento e a feira.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 32,
          "y": 96,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-thermal"
        ]
      },
      {
        "index": 26,
        "id": "furnishings-vegetable-display-tier",
        "family": "furnishings",
        "name": "Expositor de verduras em três níveis",
        "category": "feira",
        "mapTheme": "market",
        "description": "Três prateleiras apresentam as verduras em alturas diferentes. O arranjo torna os produtos visíveis e separa os lotes sem ocupar toda a passagem da banca.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.05,
            "y": 0.62,
            "width": 0.9,
            "height": 0.27
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "foliage": [
            "#2f6b69",
            "#58aa83",
            "#9cd3a0"
          ]
        },
        "sourceRect": {
          "x": 64,
          "y": 96,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 27,
        "id": "furnishings-flour-bin-cabinet",
        "family": "furnishings",
        "name": "Armário de farinhas com medidas",
        "category": "feira",
        "mapTheme": "market",
        "description": "Compartimentos mantêm as farinhas separadas, enquanto medidas ficam junto ao ponto de retirada. A identificação de cada recipiente acompanha o produto durante o atendimento.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 96,
          "y": 96,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 28,
        "id": "furnishings-food-warming-cart",
        "family": "furnishings",
        "name": "Carrinho de comida com tampas térmicas",
        "category": "feira",
        "mapTheme": "market",
        "description": "As tampas cobrem os recipientes e reduzem a exposição dos alimentos ao ambiente. O carrinho reúne o serviço de distribuição num único móvel de apoio.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 128,
          "y": 96,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 29,
        "id": "furnishings-grain-hopper-rack",
        "family": "furnishings",
        "name": "Suporte de dispensadores de grãos",
        "category": "feira",
        "mapTheme": "market",
        "description": "Os reservatórios apresentam os grãos por cima e os liberam pela parte inferior. Cada saída atende a um recipiente próprio, permitindo comparar tipos e quantidades na banca.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 160,
          "y": 96,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 30,
        "id": "furnishings-cloth-cutting-table",
        "family": "furnishings",
        "name": "Mesa de corte com rolo de tecido",
        "category": "feira",
        "mapTheme": "market",
        "description": "O tampo amplo oferece espaço para desenrolar, alinhar e medir o tecido. O rolo fica próximo à área de corte, acompanhando o trabalho de preparação da peça.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.05,
            "y": 0.62,
            "width": 0.9,
            "height": 0.27
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 192,
          "y": 96,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 31,
        "id": "furnishings-crate-hand-truck",
        "family": "furnishings",
        "name": "Carrinho de carga com caixas empilhadas",
        "category": "feira",
        "mapTheme": "market",
        "description": "A base recebe as caixas, e a alça permite inclinar o conjunto sobre as rodas. O carrinho ajuda a deslocar vários volumes numa mesma viagem pela feira.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 224,
          "y": 96,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 32,
        "id": "furnishings-propagation-cold-frame",
        "family": "furnishings",
        "name": "Estufa baixa para mudas",
        "category": "horta",
        "mapTheme": "garden",
        "description": "A cobertura transparente protege a área de produção de mudas e deixa a luz entrar. Abertura, ventilação e acompanhamento da umidade fazem parte do cuidado com esse pequeno viveiro.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "foliage": [
            "#2f6b69",
            "#58aa83",
            "#9cd3a0"
          ]
        },
        "sourceRect": {
          "x": 0,
          "y": 128,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-hortas"
        ]
      },
      {
        "index": 33,
        "id": "furnishings-potting-workbench",
        "family": "furnishings",
        "name": "Bancada de transplante com vasos",
        "category": "horta",
        "mapTheme": "garden",
        "description": "Vasos, substrato e ferramentas ficam próximos da superfície de trabalho. A bancada reúne os materiais usados para transferir uma muda para outro recipiente.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ],
          "foliage": [
            "#2f6b69",
            "#58aa83",
            "#9cd3a0"
          ]
        },
        "sourceRect": {
          "x": 32,
          "y": 128,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-hortas"
        ]
      },
      {
        "index": 34,
        "id": "furnishings-outdoor-garden-sink",
        "family": "furnishings",
        "name": "Tanque da horta com torneira",
        "category": "horta",
        "mapTheme": "garden",
        "description": "O tanque concentra a lavagem de utensílios da horta num ponto com torneira. Sua borda oferece apoio aos recipientes durante a organização do material de cultivo.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 64,
          "y": 128,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-hortas"
        ]
      },
      {
        "index": 35,
        "id": "furnishings-seed-library-cabinet",
        "family": "furnishings",
        "name": "Armário comunitário de sementes",
        "category": "horta",
        "mapTheme": "garden",
        "description": "Os lotes de sementes ficam separados e identificados. Nome da planta, procedência e data ajudam a acompanhar as trocas entre quem cultiva os canteiros.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ],
          "foliage": [
            "#2f6b69",
            "#58aa83",
            "#9cd3a0"
          ]
        },
        "sourceRect": {
          "x": 96,
          "y": 128,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-hortas"
        ]
      },
      {
        "index": 36,
        "id": "furnishings-waist-high-growing-bed",
        "family": "furnishings",
        "name": "Canteiro elevado para cuidado acessível",
        "category": "horta",
        "mapTheme": "garden",
        "description": "O solo de cultivo fica acima do nível do caminho. Essa altura aproxima as plantas de quem cuida delas e permite trabalhar junto à borda do canteiro.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.05,
            "y": 0.62,
            "width": 0.9,
            "height": 0.27
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "foliage": [
            "#2f6b69",
            "#58aa83",
            "#9cd3a0"
          ]
        },
        "sourceRect": {
          "x": 128,
          "y": 128,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-hortas"
        ]
      },
      {
        "index": 37,
        "id": "furnishings-irrigation-hose-trolley",
        "family": "furnishings",
        "name": "Carrinho de mangueira de irrigação",
        "category": "horta",
        "mapTheme": "garden",
        "description": "O carretel enrola a mangueira num suporte com rodas. O conjunto pode ser levado até os canteiros e guardado ao fim da rega, liberando o trajeto da horta.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ],
          "foliage": [
            "#2f6b69",
            "#58aa83",
            "#9cd3a0"
          ]
        },
        "sourceRect": {
          "x": 160,
          "y": 128,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-hortas"
        ]
      },
      {
        "index": 38,
        "id": "furnishings-compost-sieving-table",
        "family": "furnishings",
        "name": "Mesa com peneira de composto",
        "category": "horta",
        "mapTheme": "garden",
        "description": "A malha separa fragmentos maiores da parte fina do composto. O material peneirado pode entrar no preparo de substratos para vasos e mudas.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 192,
          "y": 128,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-hortas"
        ]
      },
      {
        "index": 39,
        "id": "furnishings-herb-drying-rack",
        "family": "furnishings",
        "name": "Varal de ervas com feixes pendentes",
        "category": "horta",
        "mapTheme": "garden",
        "description": "Feixes de ervas ficam suspensos com espaço entre eles. A circulação de ar participa da secagem, enquanto os rótulos mantêm cada lote ligado ao seu nome e à data de colheita.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.06,
            "y": 0.77,
            "width": 0.88,
            "height": 0.16
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ],
          "foliage": [
            "#2f6b69",
            "#58aa83",
            "#9cd3a0"
          ]
        },
        "sourceRect": {
          "x": 224,
          "y": 128,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-hortas"
        ]
      },
      {
        "index": 40,
        "id": "furnishings-striped-changing-booth",
        "family": "furnishings",
        "name": "Cabine listrada para trocar de roupa",
        "category": "praia",
        "mapTheme": "beach",
        "description": "As paredes e a abertura da cabine criam um pequeno espaço de troca de roupa. As faixas coloridas ajudam a reconhecer o ponto de apoio na paisagem da praia.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ]
        },
        "sourceRect": {
          "x": 0,
          "y": 160,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 41,
        "id": "furnishings-lifeguard-high-chair",
        "family": "furnishings",
        "name": "Cadeira elevada de observação da praia",
        "category": "praia",
        "mapTheme": "beach",
        "description": "O assento elevado amplia a visão sobre a faixa de areia e a água. A escada faz parte do posto de observação usado pela equipe da praia.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ]
        },
        "sourceRect": {
          "x": 32,
          "y": 160,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 42,
        "id": "furnishings-beach-folding-lounger",
        "family": "furnishings",
        "name": "Espreguiçadeira dobrável de praia",
        "category": "praia",
        "mapTheme": "beach",
        "description": "O encosto inclinado sustenta o corpo numa posição de descanso. A estrutura articulada permite fechar a espreguiçadeira quando ela precisa ser guardada ou transportada.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "sit",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ]
        },
        "sourceRect": {
          "x": 64,
          "y": 160,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 43,
        "id": "furnishings-rinsing-shower",
        "family": "furnishings",
        "name": "Chuveiro para retirar areia",
        "category": "praia",
        "mapTheme": "beach",
        "description": "A água cai sobre uma pequena área de piso junto ao caminho. O chuveiro permite retirar areia do corpo antes de sair da faixa de praia.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.27,
            "y": 0.78,
            "width": 0.46,
            "height": 0.16
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ],
          "stone": [
            "#6d6c69",
            "#a6a293",
            "#d4cdb8"
          ]
        },
        "sourceRect": {
          "x": 96,
          "y": 160,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 44,
        "id": "furnishings-rescue-equipment-rack",
        "family": "furnishings",
        "name": "Suporte de boia e equipamento de resgate",
        "category": "praia",
        "mapTheme": "beach",
        "description": "O suporte mantém boia, cordas e outros equipamentos reunidos no ponto de atendimento. Cada peça tem um lugar visível para a equipe localizar o material.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.06,
            "y": 0.77,
            "width": 0.88,
            "height": 0.16
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 128,
          "y": 160,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 45,
        "id": "furnishings-parasol-side-table",
        "family": "furnishings",
        "name": "Mesa baixa com guarda-sol",
        "category": "praia",
        "mapTheme": "beach",
        "description": "O guarda-sol sombreia a mesa e parte da área de descanso. O tampo baixo recebe objetos pequenos ao alcance de quem está sentado.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ]
        },
        "sourceRect": {
          "x": 160,
          "y": 160,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 46,
        "id": "furnishings-beach-towel-hook-post",
        "family": "furnishings",
        "name": "Poste de ganchos para cangas e toalhas",
        "category": "praia",
        "mapTheme": "beach",
        "description": "Ganchos separados suspendem cangas e toalhas acima do piso. As peças podem ficar abertas durante a pausa, deixando os assentos livres.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.27,
            "y": 0.78,
            "width": 0.46,
            "height": 0.16
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 192,
          "y": 160,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 47,
        "id": "furnishings-shell-study-tray",
        "family": "furnishings",
        "name": "Bandeja de observação de conchas",
        "category": "praia",
        "mapTheme": "beach",
        "description": "A bandeja apresenta conchas para comparar contornos, aberturas e texturas. As amostras da coleção ficam reunidas para estudo na mesa da orla.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.05,
            "y": 0.62,
            "width": 0.9,
            "height": 0.27
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 224,
          "y": 160,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 48,
        "id": "furnishings-public-outdoor-piano",
        "family": "furnishings",
        "name": "Piano comunitário com cobertura",
        "category": "música",
        "mapTheme": "chapter-1",
        "description": "O teclado de uso comunitário fica sob uma cobertura. Ao pressionar uma tecla do piano, um mecanismo aciona o martelo que faz as cordas vibrarem.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "music",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ]
        },
        "sourceRect": {
          "x": 0,
          "y": 192,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-piano"
        ]
      },
      {
        "index": 49,
        "id": "furnishings-small-stage-steps",
        "family": "furnishings",
        "name": "Degraus de tablado para apresentação",
        "category": "música",
        "mapTheme": "chapter-1",
        "description": "Os degraus ligam o caminho ao tablado mais alto. A diferença de nível destaca a área de apresentação e organiza a chegada dos músicos.",
        "solid": false,
        "solidFootprint": null,
        "layer": "ground",
        "interaction": null,
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ]
        },
        "sourceRect": {
          "x": 32,
          "y": 192,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 50,
        "id": "furnishings-drum-rest-cradle",
        "family": "furnishings",
        "name": "Berço de apoio para tambor",
        "category": "música",
        "mapTheme": "chapter-1",
        "description": "O apoio acomoda o corpo arredondado do tambor. A peça mantém o instrumento próximo ao lugar do ensaio quando ele não está sendo tocado.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "music",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ]
        },
        "sourceRect": {
          "x": 64,
          "y": 192,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 51,
        "id": "furnishings-concert-poster-frame",
        "family": "furnishings",
        "name": "Painel de programação dos ensaios",
        "category": "música",
        "mapTheme": "chapter-1",
        "description": "O quadro reúne horários, grupos e atividades do espaço musical. Ler a programação permite descobrir quem ensaia, quem apresenta e quando acontece cada encontro.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 96,
          "y": 192,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 52,
        "id": "furnishings-record-swap-crates",
        "family": "furnishings",
        "name": "Caixas de troca de discos",
        "category": "música",
        "mapTheme": "chapter-1",
        "description": "As caixas mantêm discos em posição de consulta pelas capas. As trocas aproximam repertórios, intérpretes e histórias guardadas nas coleções dos moradores.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 128,
          "y": 192,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 53,
        "id": "furnishings-performer-fold-screen",
        "family": "furnishings",
        "name": "Biombo de preparação dos músicos",
        "category": "música",
        "mapTheme": "chapter-1",
        "description": "O biombo delimita uma área de preparação ao lado do palco. Bolsas, roupas e materiais dos músicos ficam separados do trajeto do público.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 160,
          "y": 192,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 54,
        "id": "furnishings-wind-instrument-stand",
        "family": "furnishings",
        "name": "Suporte de instrumentos de sopro",
        "category": "música",
        "mapTheme": "chapter-1",
        "description": "A base e os apoios sustentam os instrumentos entre uma execução e outra. Cada encaixe oferece um lugar de descanso próximo ao músico.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.27,
            "y": 0.78,
            "width": 0.46,
            "height": 0.16
          }
        ],
        "layer": "object",
        "interaction": "music",
        "colorRoles": {
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 192,
          "y": 192,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 55,
        "id": "furnishings-rehearsal-banner-rail",
        "family": "furnishings",
        "name": "Suporte de faixas do ensaio aberto",
        "category": "música",
        "mapTheme": "chapter-1",
        "description": "A barra mantém a faixa estendida durante o ensaio aberto. O suporte apresenta o nome da atividade e ajuda a identificar a área de encontro.",
        "solid": false,
        "solidFootprint": null,
        "layer": "wall",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ]
        },
        "sourceRect": {
          "x": 224,
          "y": 192,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 56,
        "id": "furnishings-upright-studio-piano",
        "family": "furnishings",
        "name": "Piano vertical do estúdio",
        "category": "estúdio",
        "mapTheme": "room-1",
        "description": "No piano vertical, as cordas e a estrutura sonora ficam organizadas em altura. O mecanismo interno transforma o movimento das teclas em impactos de martelos sobre as cordas.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "music",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ]
        },
        "sourceRect": {
          "x": 0,
          "y": 224,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-piano"
        ]
      },
      {
        "index": 57,
        "id": "furnishings-double-keyboard-stand",
        "family": "furnishings",
        "name": "Suporte duplo de teclados",
        "category": "estúdio",
        "mapTheme": "room-1",
        "description": "Dois níveis acomodam teclados no mesmo ponto de trabalho. A disposição aproxima diferentes timbres e controles sem exigir uma segunda mesa de estúdio.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "music",
        "colorRoles": {
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 32,
          "y": 224,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 58,
        "id": "furnishings-microphone-pop-filter",
        "family": "furnishings",
        "name": "Microfone com filtro e tripé",
        "category": "estúdio",
        "mapTheme": "room-1",
        "description": "A tela colocada diante do microfone atenua o impacto de sopros de fala, como os produzidos em palavras com P e B. O tripé mantém o conjunto posicionado durante a gravação.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.27,
            "y": 0.78,
            "width": 0.46,
            "height": 0.16
          }
        ],
        "layer": "object",
        "interaction": "music",
        "colorRoles": {
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 64,
          "y": 224,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-microphone"
        ]
      },
      {
        "index": 59,
        "id": "furnishings-mixing-rack-console",
        "family": "furnishings",
        "name": "Console de mixagem com módulos",
        "category": "estúdio",
        "mapTheme": "room-1",
        "description": "Canais separados recebem sinais de microfones e instrumentos. Os controles permitem ajustar níveis e combinar essas entradas na saída do estúdio.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 96,
          "y": 224,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-microphone"
        ]
      },
      {
        "index": 60,
        "id": "furnishings-adjustable-drum-throne",
        "family": "furnishings",
        "name": "Banco giratório de bateria",
        "category": "estúdio",
        "mapTheme": "room-1",
        "description": "O assento giratório permite ajustar a posição diante da bateria. A altura do banco organiza o alcance das mãos aos tambores e dos pés aos pedais.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.27,
            "y": 0.78,
            "width": 0.46,
            "height": 0.16
          }
        ],
        "layer": "object",
        "interaction": "sit",
        "colorRoles": {
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 128,
          "y": 224,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 61,
        "id": "furnishings-acoustic-gobo",
        "family": "furnishings",
        "name": "Painel acústico móvel",
        "category": "estúdio",
        "mapTheme": "room-1",
        "description": "O painel móvel absorve parte do som que chega à sua superfície. Sua posição ajuda a modificar as reflexões dentro do estúdio e a separar áreas de gravação.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 160,
          "y": 224,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-microphone"
        ]
      },
      {
        "index": 62,
        "id": "furnishings-guitar-wall-rail",
        "family": "furnishings",
        "name": "Suporte de guitarras na parede",
        "category": "estúdio",
        "mapTheme": "room-1",
        "description": "Os apoios mantêm as guitarras suspensas pela região do braço. Os corpos ficam afastados do chão e o músico consegue reconhecer cada instrumento pela frente.",
        "solid": false,
        "solidFootprint": null,
        "layer": "wall",
        "interaction": "music",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 192,
          "y": 224,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 63,
        "id": "furnishings-cable-reel-cart",
        "family": "furnishings",
        "name": "Carrinho de enroladores de cabos",
        "category": "estúdio",
        "mapTheme": "room-1",
        "description": "Carretéis individuais mantêm os cabos enrolados e separados. O carrinho reúne diferentes comprimentos para montagem e desmontagem do estúdio.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 224,
          "y": 224,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 64,
        "id": "furnishings-courtyard-exhibit-plinth",
        "family": "furnishings",
        "name": "Pedestal do pátio com amostra didática",
        "category": "museu",
        "mapTheme": "chapter-2",
        "description": "A base elevada destaca uma amostra na área externa do museu. O pedestal separa a peça do piso e aproxima a leitura de seus detalhes.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ],
          "stone": [
            "#6d6c69",
            "#a6a293",
            "#d4cdb8"
          ]
        },
        "sourceRect": {
          "x": 0,
          "y": 256,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 65,
        "id": "furnishings-exhibition-entry-ramp",
        "family": "furnishings",
        "name": "Rampa baixa para entrada da exposição",
        "category": "museu",
        "mapTheme": "chapter-2",
        "description": "A superfície inclinada liga dois níveis da entrada. Sua posição faz parte do trajeto de chegada à exposição e da circulação entre as áreas do pátio.",
        "solid": false,
        "solidFootprint": null,
        "layer": "ground",
        "interaction": null,
        "colorRoles": {
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ],
          "stone": [
            "#6d6c69",
            "#a6a293",
            "#d4cdb8"
          ]
        },
        "sourceRect": {
          "x": 32,
          "y": 256,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 66,
        "id": "furnishings-guide-meeting-canopy",
        "family": "furnishings",
        "name": "Cobertura do ponto de encontro do guia",
        "category": "museu",
        "mapTheme": "chapter-2",
        "description": "A cobertura marca o lugar onde o grupo encontra a pessoa responsável pela visita. O ponto de espera reúne os participantes antes de seguir para as salas.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.06,
            "y": 0.77,
            "width": 0.88,
            "height": 0.16
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 64,
          "y": 256,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 67,
        "id": "furnishings-museum-urn-planter",
        "family": "furnishings",
        "name": "Jardineira em vaso largo do pátio",
        "category": "museu",
        "mapTheme": "chapter-2",
        "description": "O vaso largo acomoda as plantas do pátio numa base única. A borda e o volume do recipiente contrastam com as folhas que crescem para fora dele.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "foliage": [
            "#2f6b69",
            "#58aa83",
            "#9cd3a0"
          ],
          "stone": [
            "#6d6c69",
            "#a6a293",
            "#d4cdb8"
          ]
        },
        "sourceRect": {
          "x": 96,
          "y": 256,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 68,
        "id": "furnishings-outdoor-history-map",
        "family": "furnishings",
        "name": "Painel externo de mapa histórico",
        "category": "museu",
        "mapTheme": "chapter-2",
        "description": "O mapa aproxima os caminhos atuais de informações históricas do bairro. Legenda, nomes e datas ajudam a acompanhar as mudanças registradas na paisagem.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 128,
          "y": 256,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 69,
        "id": "furnishings-reproduction-handling-table",
        "family": "furnishings",
        "name": "Mesa de réplicas didáticas para observar",
        "category": "museu",
        "mapTheme": "chapter-2",
        "description": "As réplicas didáticas permitem examinar formas e detalhes durante a visita mediada. A mesa reúne as peças usadas nas atividades de comparação do museu.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.05,
            "y": 0.62,
            "width": 0.9,
            "height": 0.27
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 160,
          "y": 256,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 70,
        "id": "furnishings-ticket-information-counter",
        "family": "furnishings",
        "name": "Balcão de informações da exposição",
        "category": "museu",
        "mapTheme": "chapter-2",
        "description": "O balcão reúne informações de chegada, salas e programação. O visitante pode localizar a exposição e organizar seu percurso antes de entrar.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 192,
          "y": 256,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 71,
        "id": "furnishings-courtyard-exhibit-lamp",
        "family": "furnishings",
        "name": "Luminária de pátio voltada à exposição",
        "category": "museu",
        "mapTheme": "chapter-2",
        "description": "A luminária orienta o facho para a área de exposição. Sua direção destaca o ponto de consulta e modifica as sombras ao redor do suporte.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.27,
            "y": 0.78,
            "width": 0.46,
            "height": 0.16
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 224,
          "y": 256,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 72,
        "id": "furnishings-horizontal-flat-file",
        "family": "furnishings",
        "name": "Mapoteca de gavetas horizontais",
        "category": "conservação",
        "mapTheme": "room-2",
        "description": "Gavetas largas e rasas recebem documentos que precisam permanecer planos. A mapoteca acomoda mapas, gravuras e folhas de grandes dimensões sem dobrá-los.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 0,
          "y": 288,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-conservation"
        ]
      },
      {
        "index": 73,
        "id": "furnishings-document-support-wedge",
        "family": "furnishings",
        "name": "Apoio inclinado para documento",
        "category": "conservação",
        "mapTheme": "room-2",
        "description": "A inclinação sustenta o documento durante a consulta. Em livros e volumes frágeis, apoios adequados reduzem a abertura forçada da encadernação.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.05,
            "y": 0.62,
            "width": 0.9,
            "height": 0.27
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 32,
          "y": 288,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-conservation"
        ]
      },
      {
        "index": 74,
        "id": "furnishings-conservation-gloves-station",
        "family": "furnishings",
        "name": "Estação de materiais de conservação",
        "category": "conservação",
        "mapTheme": "room-2",
        "description": "Materiais de proteção e apoio ficam separados para cada etapa de conservação. O procedimento é escolhido conforme o suporte e o estado da peça examinada.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 64,
          "y": 288,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-conservation"
        ]
      },
      {
        "index": 75,
        "id": "furnishings-framed-art-storage-rack",
        "family": "furnishings",
        "name": "Suporte de armazenamento de quadros",
        "category": "conservação",
        "mapTheme": "room-2",
        "description": "Compartimentos verticais separam quadros e molduras. O suporte organiza o armazenamento e reduz o contato entre as superfícies das obras.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 96,
          "y": 288,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-conservation"
        ]
      },
      {
        "index": 76,
        "id": "furnishings-artifact-foam-tray",
        "family": "furnishings",
        "name": "Bandeja com apoios de conservação",
        "category": "conservação",
        "mapTheme": "room-2",
        "description": "Os apoios de conservação se adaptam à forma da peça. Dentro da bandeja, eles distribuem o suporte e limitam deslocamentos durante o estudo do objeto.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.05,
            "y": 0.62,
            "width": 0.9,
            "height": 0.27
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ],
          "stone": [
            "#6d6c69",
            "#a6a293",
            "#d4cdb8"
          ]
        },
        "sourceRect": {
          "x": 128,
          "y": 288,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-conservation"
        ]
      },
      {
        "index": 77,
        "id": "furnishings-magnifier-research-desk",
        "family": "furnishings",
        "name": "Mesa de consulta com lupa articulada",
        "category": "conservação",
        "mapTheme": "room-2",
        "description": "A lupa articulada aproxima detalhes pequenos sem ocupar as mãos do pesquisador. O tampo recebe o documento e o caderno usados para registrar a observação.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.05,
            "y": 0.62,
            "width": 0.9,
            "height": 0.27
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 160,
          "y": 288,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-conservation"
        ]
      },
      {
        "index": 78,
        "id": "furnishings-humidity-monitor-cabinet",
        "family": "furnishings",
        "name": "Armário com indicador de umidade",
        "category": "conservação",
        "mapTheme": "room-2",
        "description": "O indicador acompanha a umidade do ambiente de guarda. Variações nessa condição podem afetar papéis, madeira e outros materiais da coleção.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 192,
          "y": 288,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-conservation"
        ]
      },
      {
        "index": 79,
        "id": "furnishings-photo-sorting-rack",
        "family": "furnishings",
        "name": "Grade de organização de fotografias",
        "category": "conservação",
        "mapTheme": "room-2",
        "description": "Divisões mantêm fotografias separadas durante a organização do acervo. O verso e a ficha de cada imagem permanecem ligados ao seu registro de consulta.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ],
          "foliage": [
            "#2f6b69",
            "#58aa83",
            "#9cd3a0"
          ]
        },
        "sourceRect": {
          "x": 224,
          "y": 288,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-conservation"
        ]
      },
      {
        "index": 80,
        "id": "furnishings-solar-demonstration-panel",
        "family": "furnishings",
        "name": "Painel solar de demonstração",
        "category": "ciência",
        "mapTheme": "chapter-3",
        "description": "As células fotovoltaicas convertem energia da luz em energia elétrica. O painel didático permite relacionar a iluminação recebida à resposta do circuito de demonstração.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ],
          "foliage": [
            "#2f6b69",
            "#58aa83",
            "#9cd3a0"
          ]
        },
        "sourceRect": {
          "x": 0,
          "y": 320,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-pv"
        ]
      },
      {
        "index": 81,
        "id": "furnishings-wind-demo-workbench",
        "family": "furnishings",
        "name": "Bancada de demonstração de vento",
        "category": "ciência",
        "mapTheme": "chapter-3",
        "description": "O fluxo de ar movimenta as pás do modelo. A bancada permite acompanhar como direção e intensidade do vento alteram o movimento observado.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 32,
          "y": 320,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 82,
        "id": "furnishings-rain-observation-post",
        "family": "furnishings",
        "name": "Poste de observação da chuva",
        "category": "ciência",
        "mapTheme": "chapter-3",
        "description": "O ponto de observação reúne um recipiente de coleta e marcas de leitura da chuva. Registros feitos em horários combinados permitem comparar diferentes dias.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.27,
            "y": 0.78,
            "width": 0.46,
            "height": 0.16
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 64,
          "y": 320,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-rain"
        ]
      },
      {
        "index": 83,
        "id": "furnishings-shadow-comparison-table",
        "family": "furnishings",
        "name": "Mesa de comparação de sombras",
        "category": "ciência",
        "mapTheme": "chapter-3",
        "description": "Uma fonte de luz projeta sombras dos objetos colocados sobre o tampo. Ao mudar a posição relativa entre luz, objeto e superfície, o contorno da sombra também muda.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.05,
            "y": 0.62,
            "width": 0.9,
            "height": 0.27
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "stone": [
            "#6d6c69",
            "#a6a293",
            "#d4cdb8"
          ]
        },
        "sourceRect": {
          "x": 96,
          "y": 320,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-optics"
        ]
      },
      {
        "index": 84,
        "id": "furnishings-geology-touch-display",
        "family": "furnishings",
        "name": "Expositor didático de rochas",
        "category": "ciência",
        "mapTheme": "chapter-3",
        "description": "As amostras aproximam diferentes cores, grãos e texturas de rochas. A identificação de cada exemplar permite comparar o que se vê com sua ficha geológica.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "stone": [
            "#6d6c69",
            "#a6a293",
            "#d4cdb8"
          ]
        },
        "sourceRect": {
          "x": 128,
          "y": 320,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 85,
        "id": "furnishings-community-question-tree",
        "family": "furnishings",
        "name": "Suporte ramificado de perguntas da ciência",
        "category": "ciência",
        "mapTheme": "chapter-3",
        "description": "Os ramos recebem cartões com perguntas de quem visita a praça da ciência. As dúvidas podem ser agrupadas por assunto antes de virarem uma investigação.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 160,
          "y": 320,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 86,
        "id": "furnishings-magnifying-sample-table",
        "family": "furnishings",
        "name": "Mesa de amostras com lupa fixa",
        "category": "ciência",
        "mapTheme": "chapter-3",
        "description": "A lupa fixa amplia detalhes de sementes, folhas e outras amostras sobre a mesa. Trocar o exemplar permite comparar estruturas mantendo o mesmo ponto de observação.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ],
          "foliage": [
            "#2f6b69",
            "#58aa83",
            "#9cd3a0"
          ]
        },
        "sourceRect": {
          "x": 192,
          "y": 320,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-optics"
        ]
      },
      {
        "index": 87,
        "id": "furnishings-outdoor-results-board",
        "family": "furnishings",
        "name": "Painel de resultados de observação",
        "category": "ciência",
        "mapTheme": "chapter-3",
        "description": "O painel apresenta resultados junto às condições em que foram observados. Tabelas, datas e anotações ajudam a comparar as tentativas da turma.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 224,
          "y": 320,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 88,
        "id": "furnishings-optical-observation-bench",
        "family": "furnishings",
        "name": "Bancada de observação óptica",
        "category": "laboratório",
        "mapTheme": "room-3",
        "description": "Lentes e suportes ficam alinhados numa bancada de observação. Mudar a posição da amostra e do foco permite acompanhar diferenças entre a imagem ampliada e a visão direta.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.05,
            "y": 0.62,
            "width": 0.9,
            "height": 0.27
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 0,
          "y": 352,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-optics"
        ]
      },
      {
        "index": 89,
        "id": "furnishings-safe-circuit-workstation",
        "family": "furnishings",
        "name": "Estação didática de circuitos de baixa tensão",
        "category": "laboratório",
        "mapTheme": "room-3",
        "description": "Fios e componentes formam caminhos para a corrente elétrica numa demonstração de baixa tensão. Abrir ou fechar uma ligação modifica o funcionamento do circuito.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.05,
            "y": 0.62,
            "width": 0.9,
            "height": 0.27
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ],
          "foliage": [
            "#2f6b69",
            "#58aa83",
            "#9cd3a0"
          ]
        },
        "sourceRect": {
          "x": 32,
          "y": 352,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-circuit"
        ]
      },
      {
        "index": 90,
        "id": "furnishings-sample-drawer-cabinet",
        "family": "furnishings",
        "name": "Gaveteiro de amostras com etiquetas",
        "category": "laboratório",
        "mapTheme": "room-3",
        "description": "Gavetas identificadas separam as amostras por conjunto de estudo. Cada etiqueta liga o exemplar às informações do caderno de laboratório.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 64,
          "y": 352,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 91,
        "id": "furnishings-laboratory-task-lamp",
        "family": "furnishings",
        "name": "Luminária de tarefa do laboratório",
        "category": "laboratório",
        "mapTheme": "room-3",
        "description": "O braço direcionável aproxima a luz da área de trabalho. Mudar o ângulo de iluminação ajuda a examinar detalhes e sombras na superfície da amostra.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.27,
            "y": 0.78,
            "width": 0.46,
            "height": 0.16
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 96,
          "y": 352,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-optics"
        ]
      },
      {
        "index": 92,
        "id": "furnishings-measuring-instrument-rack",
        "family": "furnishings",
        "name": "Suporte de instrumentos de medida",
        "category": "laboratório",
        "mapTheme": "room-3",
        "description": "Os instrumentos ficam separados por sua função de medida. Escala e unidade acompanham a leitura: comprimento, massa e volume são grandezas diferentes.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.06,
            "y": 0.77,
            "width": 0.88,
            "height": 0.16
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 128,
          "y": 352,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 93,
        "id": "furnishings-experiment-notebook-desk",
        "family": "furnishings",
        "name": "Mesa de registro de experimentos",
        "category": "laboratório",
        "mapTheme": "room-3",
        "description": "O caderno reúne pergunta, materiais, procedimento e resultados do experimento. Anotações feitas durante o trabalho permitem reconstruir as etapas depois da atividade.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.05,
            "y": 0.62,
            "width": 0.9,
            "height": 0.27
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 160,
          "y": 352,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 94,
        "id": "furnishings-comparison-sample-turntable",
        "family": "furnishings",
        "name": "Base giratória de comparação de amostras",
        "category": "laboratório",
        "mapTheme": "room-3",
        "description": "A base giratória apresenta diferentes lados da mesma amostra. É possível comparar contornos e detalhes enquanto o exemplar permanece apoiado no suporte.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.05,
            "y": 0.62,
            "width": 0.9,
            "height": 0.27
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ],
          "stone": [
            "#6d6c69",
            "#a6a293",
            "#d4cdb8"
          ]
        },
        "sourceRect": {
          "x": 192,
          "y": 352,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 95,
        "id": "furnishings-laboratory-stool",
        "family": "furnishings",
        "name": "Banco de laboratório com apoio de pés",
        "category": "laboratório",
        "mapTheme": "room-3",
        "description": "O banco oferece assento e apoio para os pés diante da bancada. A posição do corpo pode ser ajustada à altura dos materiais de observação.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.27,
            "y": 0.78,
            "width": 0.46,
            "height": 0.16
          }
        ],
        "layer": "object",
        "interaction": "sit",
        "colorRoles": {
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 224,
          "y": 352,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 96,
        "id": "furnishings-public-news-kiosk",
        "family": "furnishings",
        "name": "Quiosque público de notícias",
        "category": "mídia",
        "mapTheme": "chapter-4",
        "description": "O quiosque reúne notícias e comunicados para consulta na rua. Data, autoria e veículo ajudam o leitor a situar cada publicação.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 0,
          "y": 384,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 97,
        "id": "furnishings-community-paper-dispenser",
        "family": "furnishings",
        "name": "Expositor de jornal comunitário",
        "category": "mídia",
        "mapTheme": "chapter-4",
        "description": "O expositor mantém exemplares do jornal voltados para quem passa. A edição traz diferentes trabalhos: reportagem, fotografia, ilustração e revisão.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 32,
          "y": 384,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 98,
        "id": "furnishings-media-listening-bench",
        "family": "furnishings",
        "name": "Banco com estação de escuta",
        "category": "mídia",
        "mapTheme": "chapter-4",
        "description": "O assento fica junto a um ponto de reprodução de áudio. Entrevistas e registros sonoros podem ser consultados durante uma pausa no percurso.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.05,
            "y": 0.62,
            "width": 0.9,
            "height": 0.27
          }
        ],
        "layer": "object",
        "interaction": "sit",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 64,
          "y": 384,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 99,
        "id": "furnishings-phone-repair-counter",
        "family": "furnishings",
        "name": "Bancada de manutenção de aparelhos",
        "category": "mídia",
        "mapTheme": "chapter-4",
        "description": "Ferramentas pequenas e aparelhos em manutenção ocupam uma superfície de trabalho comum. Separar peças e registrar o que foi feito ajuda a acompanhar cada reparo.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.05,
            "y": 0.62,
            "width": 0.9,
            "height": 0.27
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 96,
          "y": 384,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 100,
        "id": "furnishings-outdoor-correction-board",
        "family": "furnishings",
        "name": "Painel de correções do bairro",
        "category": "mídia",
        "mapTheme": "chapter-4",
        "description": "O painel torna visíveis as correções de informações já publicadas. Cada aviso pode reunir o trecho corrigido, a nova versão e a data da atualização.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ],
          "foliage": [
            "#2f6b69",
            "#58aa83",
            "#9cd3a0"
          ]
        },
        "sourceRect": {
          "x": 128,
          "y": 384,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 101,
        "id": "furnishings-public-interview-chair",
        "family": "furnishings",
        "name": "Cadeira com apoio para entrevista",
        "category": "mídia",
        "mapTheme": "chapter-4",
        "description": "O assento com apoio recebe quem participa de uma entrevista. O lugar reservado permite conversar e tomar notas durante o encontro.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "sit",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 160,
          "y": 384,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 102,
        "id": "furnishings-device-return-locker",
        "family": "furnishings",
        "name": "Armário de devolução de equipamentos",
        "category": "mídia",
        "mapTheme": "chapter-4",
        "description": "Compartimentos identificados recebem equipamentos devolvidos. A organização permite conferir cada item e sua condição antes do próximo empréstimo.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 192,
          "y": 384,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 103,
        "id": "furnishings-portable-projection-cart",
        "family": "furnishings",
        "name": "Carrinho de projeção comunitária",
        "category": "mídia",
        "mapTheme": "chapter-4",
        "description": "O carrinho reúne projetor, acessórios e materiais da apresentação. O equipamento pode ser levado ao espaço onde o grupo se reúne para assistir.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 224,
          "y": 384,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 104,
        "id": "furnishings-horseshoe-editorial-table",
        "family": "furnishings",
        "name": "Mesa editorial em ferradura",
        "category": "redação",
        "mapTheme": "room-4",
        "description": "O formato em ferradura aproxima os participantes de um centro de discussão. Textos, imagens e provas de página ficam ao alcance da equipe editorial.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.05,
            "y": 0.62,
            "width": 0.9,
            "height": 0.27
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 0,
          "y": 416,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 105,
        "id": "furnishings-caption-review-lightbox",
        "family": "furnishings",
        "name": "Mesa de luz para revisão de imagens",
        "category": "redação",
        "mapTheme": "room-4",
        "description": "Uma superfície iluminada por baixo evidencia transparências e contornos. A mesa de luz ajuda a examinar imagens e a comparar posições durante a revisão gráfica.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.05,
            "y": 0.62,
            "width": 0.9,
            "height": 0.27
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ],
          "foliage": [
            "#2f6b69",
            "#58aa83",
            "#9cd3a0"
          ]
        },
        "sourceRect": {
          "x": 32,
          "y": 416,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-conservation"
        ]
      },
      {
        "index": 106,
        "id": "furnishings-source-reference-cabinet",
        "family": "furnishings",
        "name": "Armário de referências e fontes",
        "category": "redação",
        "mapTheme": "room-4",
        "description": "O armário reúne documentos e referências usados na redação. Separar os materiais por assunto permite recuperar a origem de uma informação durante a revisão.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 64,
          "y": 416,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 107,
        "id": "furnishings-interview-audio-desk",
        "family": "furnishings",
        "name": "Mesa de gravação de entrevista",
        "category": "redação",
        "mapTheme": "room-4",
        "description": "Microfone, gravação e anotações ocupam o mesmo ponto de trabalho. O áudio preserva a entrevista, enquanto o caderno localiza assuntos e momentos importantes.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.05,
            "y": 0.62,
            "width": 0.9,
            "height": 0.27
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 96,
          "y": 416,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 108,
        "id": "furnishings-proof-sheet-drying-rail",
        "family": "furnishings",
        "name": "Trilho de folhas de revisão",
        "category": "redação",
        "mapTheme": "room-4",
        "description": "Folhas de revisão ficam suspensas lado a lado no trilho. A equipe consegue comparar versões e acompanhar a sequência das páginas em preparação.",
        "solid": false,
        "solidFootprint": null,
        "layer": "wall",
        "interaction": "observe",
        "colorRoles": {
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 128,
          "y": 416,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 109,
        "id": "furnishings-correction-tray-tower",
        "family": "furnishings",
        "name": "Organizador de correções em bandejas",
        "category": "redação",
        "mapTheme": "room-4",
        "description": "Bandejas separam materiais recebidos, em revisão e já conferidos. A posição de cada folha mostra em que etapa do trabalho ela se encontra.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 160,
          "y": 416,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 110,
        "id": "furnishings-community-newspaper-press",
        "family": "furnishings",
        "name": "Prensa didática do jornal comunitário",
        "category": "redação",
        "mapTheme": "room-4",
        "description": "A prensa aproxima a matriz entintada do papel por pressão. O modelo didático apresenta uma etapa da impressão usada para multiplicar páginas do jornal.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 192,
          "y": 416,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 111,
        "id": "furnishings-editorial-rolling-chair",
        "family": "furnishings",
        "name": "Cadeira de trabalho com rodízios",
        "category": "redação",
        "mapTheme": "room-4",
        "description": "Os rodízios permitem reposicionar a cadeira entre mesa e arquivo. O encosto acompanha o assento usado no trabalho de leitura e revisão.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "sit",
        "colorRoles": {
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 224,
          "y": 416,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 112,
        "id": "furnishings-accessible-public-table",
        "family": "furnishings",
        "name": "Mesa pública com espaço de aproximação",
        "category": "comunidade",
        "mapTheme": "chapter-5",
        "description": "O espaço sob o tampo permite aproximar o corpo e diferentes formas de assento. A mesa integra o local de trabalho compartilhado na praça.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.05,
            "y": 0.62,
            "width": 0.9,
            "height": 0.27
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 0,
          "y": 448,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 113,
        "id": "furnishings-community-tool-lending-locker",
        "family": "furnishings",
        "name": "Armário de empréstimo de ferramentas",
        "category": "comunidade",
        "mapTheme": "chapter-5",
        "description": "Compartimentos mantêm ferramentas disponíveis para empréstimo no bairro. O registro de retirada e devolução ajuda a acompanhar o uso coletivo de cada peça.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 32,
          "y": 448,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 114,
        "id": "furnishings-neighborhood-mural-easel",
        "family": "furnishings",
        "name": "Suporte de trabalho do mural coletivo",
        "category": "comunidade",
        "mapTheme": "chapter-5",
        "description": "O suporte sustenta o painel enquanto a pintura está em preparação. Tintas, desenhos e materiais podem ser organizados ao redor do mural coletivo.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 64,
          "y": 448,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 115,
        "id": "furnishings-low-community-planting-table",
        "family": "furnishings",
        "name": "Mesa baixa de plantio compartilhado",
        "category": "comunidade",
        "mapTheme": "chapter-5",
        "description": "A altura baixa aproxima vasos, sementes e substrato de quem participa do plantio. O tampo reúne os materiais de trabalho sem exigir acesso aos canteiros mais altos.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.05,
            "y": 0.62,
            "width": 0.9,
            "height": 0.27
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ],
          "foliage": [
            "#2f6b69",
            "#58aa83",
            "#9cd3a0"
          ]
        },
        "sourceRect": {
          "x": 96,
          "y": 448,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-hortas"
        ]
      },
      {
        "index": 116,
        "id": "furnishings-covered-rest-seat",
        "family": "furnishings",
        "name": "Assento de descanso com cobertura",
        "category": "comunidade",
        "mapTheme": "chapter-5",
        "description": "A cobertura oferece sombra ao assento do caminho. O conjunto cria um ponto de pausa que pode ser reconhecido de longe durante o percurso.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "sit",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ]
        },
        "sourceRect": {
          "x": 128,
          "y": 448,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 117,
        "id": "furnishings-community-route-marker",
        "family": "furnishings",
        "name": "Totem de orientação das rotas do bairro",
        "category": "comunidade",
        "mapTheme": "chapter-5",
        "description": "Setas e nomes indicam direções a partir de um ponto fixo. O totem liga o lugar onde o visitante está aos destinos do bairro.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.27,
            "y": 0.78,
            "width": 0.46,
            "height": 0.16
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ]
        },
        "sourceRect": {
          "x": 160,
          "y": 448,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 118,
        "id": "furnishings-shared-meal-counter",
        "family": "furnishings",
        "name": "Balcão de refeições compartilhadas",
        "category": "comunidade",
        "mapTheme": "chapter-5",
        "description": "O tampo reúne travessas e utensílios para servir uma refeição coletiva. A disposição dos recipientes organiza a chegada das pessoas ao balcão.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.05,
            "y": 0.62,
            "width": 0.9,
            "height": 0.27
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 192,
          "y": 448,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 119,
        "id": "furnishings-children-art-storage",
        "family": "furnishings",
        "name": "Organizador de materiais de desenho",
        "category": "comunidade",
        "mapTheme": "chapter-5",
        "description": "Nichos mantêm papéis, lápis e pincéis separados. O organizador ajuda cada participante a encontrar os materiais e a devolvê-los depois da atividade.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 224,
          "y": 448,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 120,
        "id": "furnishings-semicircle-assembly-bench",
        "family": "furnishings",
        "name": "Banco semicircular da assembleia",
        "category": "assembleia",
        "mapTheme": "room-5",
        "description": "O semicírculo aproxima os participantes do centro da assembleia. Quem ocupa os assentos consegue acompanhar a pessoa que está com a palavra.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.05,
            "y": 0.62,
            "width": 0.9,
            "height": 0.27
          }
        ],
        "layer": "object",
        "interaction": "sit",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ]
        },
        "sourceRect": {
          "x": 0,
          "y": 480,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 121,
        "id": "furnishings-height-adjustable-speaking-desk",
        "family": "furnishings",
        "name": "Mesa de fala com ajuste de altura",
        "category": "assembleia",
        "mapTheme": "room-5",
        "description": "O tampo pode acompanhar diferentes alturas de uso. O apoio aproxima cadernos e notas de quem apresenta uma proposta à assembleia.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.27,
            "y": 0.78,
            "width": 0.46,
            "height": 0.16
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 32,
          "y": 480,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 122,
        "id": "furnishings-quiet-writing-nook",
        "family": "furnishings",
        "name": "Mesa de participação escrita com biombo",
        "category": "assembleia",
        "mapTheme": "room-5",
        "description": "O biombo delimita um lugar para escrever durante a reunião. Contribuições em papel podem ser reunidas às falas registradas pelo grupo.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.05,
            "y": 0.62,
            "width": 0.9,
            "height": 0.27
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 64,
          "y": 480,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 123,
        "id": "furnishings-turn-order-card-rail",
        "family": "furnishings",
        "name": "Suporte de cartões da ordem de fala",
        "category": "assembleia",
        "mapTheme": "room-5",
        "description": "Cartões colocados em sequência mostram a ordem de participação. O suporte torna visível quem está falando e quem aguarda a próxima vez.",
        "solid": false,
        "solidFootprint": null,
        "layer": "wall",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 96,
          "y": 480,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 124,
        "id": "furnishings-proposal-model-table",
        "family": "furnishings",
        "name": "Mesa da maquete de proposta do bairro",
        "category": "assembleia",
        "mapTheme": "room-5",
        "description": "A maquete apresenta ruas e espaços do bairro em escala reduzida. Reposicionar seus elementos ajuda o grupo a discutir uma proposta antes da decisão.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.05,
            "y": 0.62,
            "width": 0.9,
            "height": 0.27
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "foliage": [
            "#2f6b69",
            "#58aa83",
            "#9cd3a0"
          ]
        },
        "sourceRect": {
          "x": 128,
          "y": 480,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 125,
        "id": "furnishings-meeting-notes-cabinet",
        "family": "furnishings",
        "name": "Arquivo de notas das reuniões",
        "category": "assembleia",
        "mapTheme": "room-5",
        "description": "O arquivo reúne datas, participantes, propostas e encaminhamentos das reuniões. Esses registros permitem consultar o que foi combinado em encontros anteriores.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 160,
          "y": 480,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 126,
        "id": "furnishings-shared-water-carafe-station",
        "family": "furnishings",
        "name": "Estação de água e copos da assembleia",
        "category": "assembleia",
        "mapTheme": "room-5",
        "description": "Jarra e copos ficam reunidos num ponto de apoio da assembleia. A mesa lateral aproxima a água dos participantes durante a reunião.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ]
        },
        "sourceRect": {
          "x": 192,
          "y": 480,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 127,
        "id": "furnishings-stackable-meeting-chairs",
        "family": "furnishings",
        "name": "Pilha organizada de cadeiras de reunião",
        "category": "assembleia",
        "mapTheme": "room-5",
        "description": "As cadeiras se encaixam numa pilha quando o salão precisa de espaço livre. O conjunto pode ser redistribuído conforme o número de participantes da atividade.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 224,
          "y": 480,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 128,
        "id": "furnishings-public-catalog-island",
        "family": "furnishings",
        "name": "Ilha de consulta do catálogo público",
        "category": "arquivo público",
        "mapTheme": "chapter-6",
        "description": "O ponto de consulta apresenta o catálogo e seus caminhos de busca. Autoria, título e assunto ajudam o visitante a localizar um registro no acervo.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 0,
          "y": 512,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-conservation"
        ]
      },
      {
        "index": 129,
        "id": "furnishings-restoration-window-display",
        "family": "furnishings",
        "name": "Expositor de etapas de conservação",
        "category": "arquivo público",
        "mapTheme": "chapter-6",
        "description": "A exposição apresenta etapas do cuidado com uma peça: exame, registro e acompanhamento do trabalho. O visitante consegue relacionar a intervenção à condição do material.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 32,
          "y": 512,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-conservation"
        ]
      },
      {
        "index": 130,
        "id": "furnishings-community-record-dropbox",
        "family": "furnishings",
        "name": "Caixa de contribuições documentais",
        "category": "arquivo público",
        "mapTheme": "chapter-6",
        "description": "A caixa recebe contribuições para o arquivo comunitário. Nome de quem entrega, data e informações de origem acompanham o registro antes de sua organização no acervo.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 64,
          "y": 512,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-conservation"
        ]
      },
      {
        "index": 131,
        "id": "furnishings-archive-welcome-settee",
        "family": "furnishings",
        "name": "Sofá de espera do arquivo",
        "category": "arquivo público",
        "mapTheme": "chapter-6",
        "description": "O sofá oferece um lugar de espera próximo à entrada do arquivo. O espaço permite organizar a consulta enquanto os materiais são localizados pela equipe.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.05,
            "y": 0.62,
            "width": 0.9,
            "height": 0.27
          }
        ],
        "layer": "object",
        "interaction": "sit",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ]
        },
        "sourceRect": {
          "x": 96,
          "y": 512,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 132,
        "id": "furnishings-record-connection-map",
        "family": "furnishings",
        "name": "Painel de conexões entre registros",
        "category": "arquivo público",
        "mapTheme": "chapter-6",
        "description": "Linhas aproximam documentos que compartilham pessoas, lugares ou acontecimentos. O painel ajuda a navegar entre registros e a formular perguntas sobre essas relações.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 128,
          "y": 512,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 133,
        "id": "furnishings-civic-index-sign",
        "family": "furnishings",
        "name": "Totem de índice do arquivo comunitário",
        "category": "arquivo público",
        "mapTheme": "chapter-6",
        "description": "O índice indica conjuntos e temas presentes no arquivo. Os nomes orientam a busca antes de o visitante chegar às caixas e às mesas de consulta.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.27,
            "y": 0.78,
            "width": 0.46,
            "height": 0.16
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 160,
          "y": 512,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-form"
        ]
      },
      {
        "index": 134,
        "id": "furnishings-archive-return-cradle",
        "family": "furnishings",
        "name": "Suporte de devolução com caixas protegidas",
        "category": "arquivo público",
        "mapTheme": "chapter-6",
        "description": "Caixas e apoios recebem os documentos ao fim da consulta. O ponto de devolução permite conferir cada registro antes de recolocá-lo no local de guarda.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 192,
          "y": 512,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-conservation"
        ]
      },
      {
        "index": 135,
        "id": "furnishings-restored-book-display",
        "family": "furnishings",
        "name": "Expositor de livros restaurados",
        "category": "arquivo público",
        "mapTheme": "chapter-6",
        "description": "O expositor apresenta livros acompanhados pelo registro de conservação. Encadernação, páginas e suportes podem ser comparados às etapas de cuidado documentadas no acervo.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ]
        },
        "sourceRect": {
          "x": 224,
          "y": 512,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-conservation"
        ]
      },
      {
        "index": 136,
        "id": "furnishings-backup-equipment-cabinet",
        "family": "furnishings",
        "name": "Armário de cópias de segurança",
        "category": "catálogo",
        "mapTheme": "room-6",
        "description": "O armário reúne mídias com cópias dos registros digitais. Cópias de segurança permitem recuperar informações quando um arquivo se perde ou deixa de funcionar.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ],
          "foliage": [
            "#2f6b69",
            "#58aa83",
            "#9cd3a0"
          ]
        },
        "sourceRect": {
          "x": 0,
          "y": 544,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-backup",
          "review-conservation"
        ]
      },
      {
        "index": 137,
        "id": "furnishings-paired-review-workstations",
        "family": "furnishings",
        "name": "Estações de revisão lado a lado",
        "category": "catálogo",
        "mapTheme": "room-6",
        "description": "Duas estações próximas permitem revisar o mesmo conjunto de registros. Uma pessoa pode conferir imagens enquanto outra compara textos e informações do catálogo.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.05,
            "y": 0.62,
            "width": 0.9,
            "height": 0.27
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 32,
          "y": 544,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-backup",
          "review-conservation"
        ]
      },
      {
        "index": 138,
        "id": "furnishings-labeled-network-patch-rack",
        "family": "furnishings",
        "name": "Rack com conexões e etiquetas",
        "category": "catálogo",
        "mapTheme": "room-6",
        "description": "Cabos e conexões ficam organizados num suporte com etiquetas. A identificação ajuda a acompanhar o caminho entre os equipamentos durante a manutenção.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ],
          "foliage": [
            "#2f6b69",
            "#58aa83",
            "#9cd3a0"
          ]
        },
        "sourceRect": {
          "x": 64,
          "y": 544,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-backup",
          "review-conservation"
        ]
      },
      {
        "index": 139,
        "id": "furnishings-offline-record-storage-chest",
        "family": "furnishings",
        "name": "Baú de registros para consulta sem rede",
        "category": "catálogo",
        "mapTheme": "room-6",
        "description": "O baú reúne cópias de consulta disponíveis mesmo quando a rede está fora do ar. A organização por conjuntos mantém o percurso de leitura acessível no espaço do arquivo.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 96,
          "y": 544,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-backup",
          "review-conservation"
        ]
      },
      {
        "index": 140,
        "id": "furnishings-restoration-progress-console",
        "family": "furnishings",
        "name": "Mesa de acompanhamento da restauração",
        "category": "catálogo",
        "mapTheme": "room-6",
        "description": "A mesa apresenta as etapas e o andamento dos trabalhos de restauração. Registros de entrada, observação e conclusão ajudam a acompanhar cada peça da coleção.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 128,
          "y": 544,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-backup",
          "review-conservation"
        ]
      },
      {
        "index": 141,
        "id": "furnishings-equipment-maintenance-station",
        "family": "furnishings",
        "name": "Bancada de manutenção do catálogo",
        "category": "catálogo",
        "mapTheme": "room-6",
        "description": "Ferramentas e equipamentos de consulta compartilham uma bancada de manutenção. O histórico dos reparos acompanha as peças que voltam a atender o público.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.05,
            "y": 0.62,
            "width": 0.9,
            "height": 0.27
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 160,
          "y": 544,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-backup",
          "review-conservation"
        ]
      },
      {
        "index": 142,
        "id": "furnishings-rolling-backup-media-case",
        "family": "furnishings",
        "name": "Maleta de mídias de backup com rodízios",
        "category": "catálogo",
        "mapTheme": "room-6",
        "description": "Compartimentos separam mídias e acessórios de cópia de segurança. Os rodízios permitem levar o conjunto até o local de trabalho do arquivo.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.1,
            "y": 0.68,
            "width": 0.8,
            "height": 0.24
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 192,
          "y": 544,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-backup",
          "review-conservation"
        ]
      },
      {
        "index": 143,
        "id": "furnishings-human-review-lamp-desk",
        "family": "furnishings",
        "name": "Mesa de revisão humana com luminária",
        "category": "catálogo",
        "mapTheme": "room-6",
        "description": "A luminária concentra luz sobre o documento em revisão. Ao lado do registro digital, a pessoa responsável confere detalhes, transcrições e possíveis diferenças de leitura.",
        "solid": true,
        "solidFootprint": [
          {
            "x": 0.05,
            "y": 0.62,
            "width": 0.9,
            "height": 0.27
          }
        ],
        "layer": "object",
        "interaction": "observe",
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ],
          "fabric": [
            "#2b5355",
            "#588e7d",
            "#9abfa5"
          ],
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 224,
          "y": 544,
          "width": 32,
          "height": 32
        },
        "sourceIds": [
          "review-backup",
          "review-conservation"
        ]
      }
    ]
  }
};for(const source of V.furnishingsContent.sources)if(!V.cozyContent.sources.some(s=>s.id===source.id))V.cozyContent.sources.push(source);})();

});
