/* Registered module: atelier-content */
(function (initialize) {
  if (window.VoicesModules) window.VoicesModules.define("atelier-content", initialize);
  else if (window.VOICES_MODULE_MODE) throw new Error('Module loader is missing');
  else initialize();
})(function () {
(function(){'use strict';const V=window.V=window.V||{};V.atelierAssets=[
  {
    "index": 0,
    "id": "atelier-wall-cabinet",
    "family": "atelier",
    "name": "Armário suspenso de duas portas",
    "category": "casa",
    "solid": false,
    "solidFootprint": null,
    "layer": "wall",
    "interaction": null,
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ]
    },
    "sourceRect": {
      "x": 0,
      "y": 0,
      "width": 32,
      "height": 32
    }
  },
  {
    "index": 1,
    "id": "atelier-archival-cabinet",
    "family": "atelier",
    "name": "Armário de pastas com etiquetas",
    "category": "arquivo",
    "solid": true,
    "solidFootprint": [
      0.13,
      0.69,
      0.74,
      0.23
    ],
    "layer": "object",
    "interaction": null,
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
      "y": 0,
      "width": 32,
      "height": 32
    }
  },
  {
    "index": 2,
    "id": "atelier-recommendation-cart",
    "family": "atelier",
    "name": "Carrinho de indicações de leitura",
    "category": "biblioteca",
    "solid": true,
    "solidFootprint": [
      0.13,
      0.69,
      0.74,
      0.23
    ],
    "layer": "object",
    "interaction": null,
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
      "y": 0,
      "width": 32,
      "height": 32
    }
  },
  {
    "index": 3,
    "id": "atelier-adjustable-lamp",
    "family": "atelier",
    "name": "Luminária de braço articulado",
    "category": "biblioteca",
    "solid": true,
    "solidFootprint": [
      0.24,
      0.78,
      0.52,
      0.16
    ],
    "layer": "object",
    "interaction": null,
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
      "y": 0,
      "width": 32,
      "height": 32
    }
  },
  {
    "index": 4,
    "id": "atelier-folding-chair",
    "family": "atelier",
    "name": "Cadeira dobrável de madeira",
    "category": "convívio",
    "solid": true,
    "solidFootprint": [
      0.13,
      0.69,
      0.74,
      0.23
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
      "x": 128,
      "y": 0,
      "width": 32,
      "height": 32
    }
  },
  {
    "index": 5,
    "id": "atelier-wood-armchair",
    "family": "atelier",
    "name": "Poltrona de madeira com almofada",
    "category": "convívio",
    "solid": true,
    "solidFootprint": [
      0.13,
      0.69,
      0.74,
      0.23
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
      "x": 160,
      "y": 0,
      "width": 32,
      "height": 32
    }
  },
  {
    "index": 6,
    "id": "atelier-woven-armchair",
    "family": "atelier",
    "name": "Poltrona de palhinha",
    "category": "convívio",
    "solid": true,
    "solidFootprint": [
      0.13,
      0.69,
      0.74,
      0.23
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
      "x": 192,
      "y": 0,
      "width": 32,
      "height": 32
    }
  },
  {
    "index": 7,
    "id": "atelier-oval-coffee-table",
    "family": "atelier",
    "name": "Mesa de centro oval",
    "category": "casa",
    "solid": true,
    "solidFootprint": [
      0.05,
      0.66,
      0.9,
      0.22
    ],
    "layer": "object",
    "interaction": null,
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ]
    },
    "sourceRect": {
      "x": 224,
      "y": 0,
      "width": 32,
      "height": 32
    }
  },
  {
    "index": 8,
    "id": "atelier-entry-console",
    "family": "atelier",
    "name": "Aparador estreito de entrada",
    "category": "casa",
    "solid": true,
    "solidFootprint": [
      0.13,
      0.69,
      0.74,
      0.23
    ],
    "layer": "object",
    "interaction": null,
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
      "x": 0,
      "y": 32,
      "width": 32,
      "height": 32
    }
  },
  {
    "index": 9,
    "id": "atelier-low-sideboard",
    "family": "atelier",
    "name": "Bufê baixo com portas de correr",
    "category": "casa",
    "solid": true,
    "solidFootprint": [
      0.13,
      0.69,
      0.74,
      0.23
    ],
    "layer": "object",
    "interaction": null,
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
      "y": 32,
      "width": 32,
      "height": 32
    }
  },
  {
    "index": 10,
    "id": "atelier-kitchen-cupboard",
    "family": "atelier",
    "name": "Cristaleira com louças do cotidiano",
    "category": "casa",
    "solid": true,
    "solidFootprint": [
      0.13,
      0.69,
      0.74,
      0.23
    ],
    "layer": "object",
    "interaction": null,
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
    }
  },
  {
    "index": 11,
    "id": "atelier-square-cafe-table",
    "family": "atelier",
    "name": "Mesa quadrada de café",
    "category": "convívio",
    "solid": true,
    "solidFootprint": [
      0.05,
      0.66,
      0.9,
      0.22
    ],
    "layer": "object",
    "interaction": null,
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ]
    },
    "sourceRect": {
      "x": 96,
      "y": 32,
      "width": 32,
      "height": 32
    }
  },
  {
    "index": 12,
    "id": "atelier-round-stool",
    "family": "atelier",
    "name": "Banquinho redondo de três pés",
    "category": "convívio",
    "solid": true,
    "solidFootprint": [
      0.24,
      0.78,
      0.52,
      0.16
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
      "x": 128,
      "y": 32,
      "width": 32,
      "height": 32
    }
  },
  {
    "index": 13,
    "id": "atelier-upholstered-bench",
    "family": "atelier",
    "name": "Banco estofado com braços",
    "category": "convívio",
    "solid": true,
    "solidFootprint": [
      0.05,
      0.66,
      0.9,
      0.22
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
      "x": 160,
      "y": 32,
      "width": 32,
      "height": 32
    }
  },
  {
    "index": 14,
    "id": "atelier-bakery-display",
    "family": "atelier",
    "name": "Vitrine de pães e bolos",
    "category": "feira",
    "solid": true,
    "solidFootprint": [
      0.05,
      0.66,
      0.9,
      0.22
    ],
    "layer": "object",
    "interaction": null,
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
    }
  },
  {
    "index": 15,
    "id": "atelier-pottery-shelf",
    "family": "atelier",
    "name": "Estante de cerâmica artesanal",
    "category": "ateliê",
    "solid": true,
    "solidFootprint": [
      0.13,
      0.69,
      0.74,
      0.23
    ],
    "layer": "object",
    "interaction": null,
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ]
    },
    "sourceRect": {
      "x": 224,
      "y": 32,
      "width": 32,
      "height": 32
    }
  },
  {
    "index": 16,
    "id": "atelier-tool-workbench",
    "family": "atelier",
    "name": "Bancada com morsa e ferramentas",
    "category": "oficina",
    "solid": true,
    "solidFootprint": [
      0.05,
      0.66,
      0.9,
      0.22
    ],
    "layer": "object",
    "interaction": null,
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
      "y": 64,
      "width": 32,
      "height": 32
    }
  },
  {
    "index": 17,
    "id": "atelier-record-player-cabinet",
    "family": "atelier",
    "name": "Móvel de discos com toca-discos",
    "category": "música",
    "solid": true,
    "solidFootprint": [
      0.13,
      0.69,
      0.74,
      0.23
    ],
    "layer": "object",
    "interaction": null,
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
      "y": 64,
      "width": 32,
      "height": 32
    }
  },
  {
    "index": 18,
    "id": "atelier-hanging-herbs",
    "family": "atelier",
    "name": "Vaso pendente de ervas",
    "category": "horta",
    "solid": false,
    "solidFootprint": null,
    "layer": "wall",
    "interaction": null,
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
      "x": 64,
      "y": 64,
      "width": 32,
      "height": 32
    }
  },
  {
    "index": 19,
    "id": "atelier-umbrella-basket",
    "family": "atelier",
    "name": "Cesto trançado para guarda-chuvas",
    "category": "casa",
    "solid": true,
    "solidFootprint": [
      0.24,
      0.78,
      0.52,
      0.16
    ],
    "layer": "object",
    "interaction": null,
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
      "y": 64,
      "width": 32,
      "height": 32
    }
  },
  {
    "index": 20,
    "id": "atelier-linen-shelves",
    "family": "atelier",
    "name": "Estante aberta de toalhas dobradas",
    "category": "casa",
    "solid": true,
    "solidFootprint": [
      0.13,
      0.69,
      0.74,
      0.23
    ],
    "layer": "object",
    "interaction": null,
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
      "y": 64,
      "width": 32,
      "height": 32
    }
  },
  {
    "index": 21,
    "id": "atelier-community-pinboard",
    "family": "atelier",
    "name": "Painel de recados com moldura",
    "category": "comunidade",
    "solid": false,
    "solidFootprint": null,
    "layer": "wall",
    "interaction": null,
    "colorRoles": {
      "wood": [
        "#624535",
        "#805a49",
        "#b99068"
      ]
    },
    "sourceRect": {
      "x": 160,
      "y": 64,
      "width": 32,
      "height": 32
    }
  },
  {
    "index": 22,
    "id": "atelier-recycling-station",
    "family": "atelier",
    "name": "Estação de coleta com etiquetas",
    "category": "comunidade",
    "solid": true,
    "solidFootprint": [
      0.05,
      0.66,
      0.9,
      0.22
    ],
    "layer": "object",
    "interaction": null,
    "colorRoles": {
      "metal": [
        "#49576d",
        "#768894",
        "#afb5ba"
      ]
    },
    "sourceRect": {
      "x": 192,
      "y": 64,
      "width": 32,
      "height": 32
    }
  },
  {
    "index": 23,
    "id": "atelier-museum-label-easel",
    "family": "atelier",
    "name": "Suporte inclinado de legenda",
    "category": "museu",
    "solid": true,
    "solidFootprint": [
      0.24,
      0.78,
      0.52,
      0.16
    ],
    "layer": "object",
    "interaction": null,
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
    }
  }
];V.sceneAssets=V.sceneAssets||[];V.sceneAssets.push(...V.atelierAssets);V.atelierMaterialSources={atelier:'data:image/png;base64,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'};V.atelierContent={
  "version": "2.0",
  "license": "MIT",
  "creator": "Original VOICES residents and pixel art",
  "residents": [
    {
      "id": "atelier-cecilia",
      "name": "Cecília",
      "character": "atelier-cecilia",
      "role": "Curadora de exposições da comunidade",
      "age": 48,
      "map": "chapter-2",
      "chapter": 2,
      "identity": "Pessoa negra brasileira original e fictícia. Mulher negra, coque de tranças, óculos de armação fina, camisa verde oliva, saia violeta escura, sapatos baixos e pasta de trabalho.",
      "personality": "Atenta e acolhedora; pede contexto antes de escolher uma legenda.",
      "relationships": [
        "curator"
      ],
      "preferredActivities": [
        "Conferir a legenda de exposição.",
        "Registrar a origem de um objeto.",
        "Conversar com visitantes no pátio."
      ],
      "lines": [
        {
          "speaker": "atelier-cecilia",
          "pt": "Mara encontrou uma legenda deslocada. Vou conferir região e período antes de recolocá-la.",
          "en": "Mara found a displaced label. I’ll check its region and period before putting it back.",
          "ptByGrade": {
            "6": "Mara encontrou uma legenda deslocada. Vou conferir região e período antes de recolocá-la.",
            "7": "Mara encontrou uma legenda deslocada. Vou conferir região e período antes de recolocá-la.",
            "8": "Mara encontrou uma legenda deslocada. Vou conferir região e período antes de recolocá-la."
          }
        },
        {
          "speaker": "atelier-cecilia",
          "pt": "Gao e Mbanza Kongo pertencem a contextos diferentes. O mapa ajuda a comparar.",
          "en": "Gao and Mbanza Kongo belong to different contexts. The map helps us compare them.",
          "ptByGrade": {
            "6": "Gao e Mbanza Kongo pertencem a contextos diferentes. O mapa ajuda a comparar.",
            "7": "Gao e Mbanza Kongo pertencem a contextos diferentes. O mapa ajuda a comparar.",
            "8": "Gao e Mbanza Kongo pertencem a contextos diferentes. O mapa ajuda a comparar."
          }
        }
      ],
      "repeat": {
        "speaker": "atelier-cecilia",
        "pt": "Mara encontrou uma legenda deslocada. Vou conferir região e período antes de recolocá-la.",
        "en": "Mara found a displaced label. I’ll check its region and period before putting it back.",
        "ptByGrade": {
          "6": "Mara encontrou uma legenda deslocada. Vou conferir região e período antes de recolocá-la.",
          "7": "Mara encontrou uma legenda deslocada. Vou conferir região e período antes de recolocá-la.",
          "8": "Mara encontrou uma legenda deslocada. Vou conferir região e período antes de recolocá-la."
        }
      }
    },
    {
      "id": "atelier-gilberto",
      "name": "Gilberto",
      "character": "atelier-gilberto",
      "role": "Professor de música e participante dos ensaios",
      "age": 54,
      "map": "chapter-1",
      "chapter": 1,
      "identity": "Pessoa negra brasileira original e fictícia. Homem negro, afro arredondado com fios grisalhos, camisa coral aberta sobre camiseta creme, calça azul escura e fones no pescoço.",
      "personality": "Paciente e bem-humorado; escuta uma frase inteira antes de sugerir outra tentativa.",
      "relationships": [
        "musician",
        "sol"
      ],
      "preferredActivities": [
        "Marcar um pulso com a mão.",
        "Escutar uma frase musical.",
        "Organizar os discos depois do ensaio."
      ],
      "lines": [
        {
          "speaker": "atelier-gilberto",
          "pt": "Vamos ouvir a frase inteira antes de sugerir outra tentativa. A pausa também faz parte do ensaio.",
          "en": "Let’s hear the whole phrase before suggesting another attempt. The pause is part of rehearsal too.",
          "ptByGrade": {
            "6": "Vamos ouvir a frase inteira antes de sugerir outra tentativa. A pausa também faz parte do ensaio.",
            "7": "Vamos ouvir a frase inteira antes de sugerir outra tentativa. A pausa também faz parte do ensaio.",
            "8": "Vamos ouvir a frase inteira antes de sugerir outra tentativa. A pausa também faz parte do ensaio."
          }
        },
        {
          "speaker": "atelier-gilberto",
          "pt": "Lia compôs, André arranjou e Sol interpreta. A equipe confere esses créditos antes do festival.",
          "en": "Lia composed it, André arranged it and Sol performs it. The team checks those credits before the festival.",
          "ptByGrade": {
            "6": "Lia compôs, André arranjou e Sol interpreta. A equipe confere esses créditos antes do festival.",
            "7": "Lia compôs, André arranjou e Sol interpreta. A equipe confere esses créditos antes do festival.",
            "8": "Lia compôs, André arranjou e Sol interpreta. A equipe confere esses créditos antes do festival."
          }
        }
      ],
      "repeat": {
        "speaker": "atelier-gilberto",
        "pt": "Vamos ouvir a frase inteira antes de sugerir outra tentativa. A pausa também faz parte do ensaio.",
        "en": "Let’s hear the whole phrase before suggesting another attempt. The pause is part of rehearsal too.",
        "ptByGrade": {
          "6": "Vamos ouvir a frase inteira antes de sugerir outra tentativa. A pausa também faz parte do ensaio.",
          "7": "Vamos ouvir a frase inteira antes de sugerir outra tentativa. A pausa também faz parte do ensaio.",
          "8": "Vamos ouvir a frase inteira antes de sugerir outra tentativa. A pausa também faz parte do ensaio."
        }
      }
    },
    {
      "id": "atelier-ivana",
      "name": "Ivana",
      "character": "atelier-ivana",
      "role": "Técnica de equipamentos do arquivo comunitário",
      "age": 29,
      "map": "chapter-6",
      "chapter": 6,
      "identity": "Pessoa negra brasileira original e fictícia. Mulher negra retinta, corte natural curto e arredondado, brincos pequenos, camisa azul-petróleo com mangas dobradas, calça cáqui e crachá.",
      "personality": "Cuidadosa e direta; organiza cabos e registra cada verificação.",
      "relationships": [
        "marina"
      ],
      "preferredActivities": [
        "Conferir os cabos na bancada.",
        "Anotar uma verificação.",
        "Consultar o catálogo com a equipe."
      ],
      "lines": [
        {
          "speaker": "atelier-ivana",
          "pt": "Estou conferindo as etiquetas das mídias. Uma cópia precisa continuar ligada à sua origem.",
          "en": "I’m checking the media labels. A copy needs to stay linked to its origin.",
          "ptByGrade": {
            "6": "Estou conferindo as etiquetas das mídias. Uma cópia precisa continuar ligada à sua origem.",
            "7": "Estou conferindo as etiquetas das mídias. Uma cópia precisa continuar ligada à sua origem.",
            "8": "Estou conferindo as etiquetas das mídias. Uma cópia precisa continuar ligada à sua origem."
          }
        },
        {
          "speaker": "atelier-ivana",
          "pt": "Os registros restaurados mantêm o histórico. A revisão da equipe continua depois da recuperação.",
          "en": "The restored records keep their history. The team’s review continues after recovery.",
          "ptByGrade": {
            "6": "Os registros restaurados mantêm o histórico. A revisão da equipe continua depois da recuperação.",
            "7": "Os registros restaurados mantêm o histórico. A revisão da equipe continua depois da recuperação.",
            "8": "Os registros restaurados mantêm o histórico. A revisão da equipe continua depois da recuperação."
          }
        }
      ],
      "repeat": {
        "speaker": "atelier-ivana",
        "pt": "Estou conferindo as etiquetas das mídias. Uma cópia precisa continuar ligada à sua origem.",
        "en": "I’m checking the media labels. A copy needs to stay linked to its origin.",
        "ptByGrade": {
          "6": "Estou conferindo as etiquetas das mídias. Uma cópia precisa continuar ligada à sua origem.",
          "7": "Estou conferindo as etiquetas das mídias. Uma cópia precisa continuar ligada à sua origem.",
          "8": "Estou conferindo as etiquetas das mídias. Uma cópia precisa continuar ligada à sua origem."
        }
      }
    },
    {
      "id": "atelier-joel",
      "name": "Joel",
      "character": "atelier-joel",
      "role": "Repórter do jornal comunitário",
      "age": 24,
      "map": "room-4",
      "chapter": 4,
      "identity": "Pessoa negra brasileira original e fictícia. Homem negro, twists médios presos para trás, camisa azul-marinho com mangas dobradas, calça bege, bolsa de tecido e caderno de entrevistas.",
      "personality": "Curioso e respeitoso; pergunta como a pessoa prefere ser apresentada.",
      "relationships": [
        "journalist",
        "ada"
      ],
      "preferredActivities": [
        "Anotar uma pergunta de entrevista.",
        "Comparar a legenda com a fonte.",
        "Conversar com a equipe de edição."
      ],
      "lines": [
        {
          "speaker": "atelier-joel",
          "pt": "Bia encontrou o aviso completo. Vou comparar a legenda da foto com a data do documento.",
          "en": "Bia found the full notice. I’ll compare the photograph’s caption with the document’s date.",
          "ptByGrade": {
            "6": "Bia encontrou o aviso completo. Vou comparar a legenda da foto com a data do documento.",
            "7": "Bia encontrou o aviso completo. Vou comparar a legenda da foto com a data do documento.",
            "8": "Bia encontrou o aviso completo. Vou comparar a legenda da foto com a data do documento."
          }
        },
        {
          "speaker": "atelier-joel",
          "pt": "Ravi vai publicar a correção com a mudança explicada. Guardei a versão anterior para consulta.",
          "en": "Ravi will publish the correction with the change explained. I kept the earlier version for reference.",
          "ptByGrade": {
            "6": "Ravi vai publicar a correção com a mudança explicada. Guardei a versão anterior para consulta.",
            "7": "Ravi vai publicar a correção com a mudança explicada. Guardei a versão anterior para consulta.",
            "8": "Ravi vai publicar a correção com a mudança explicada. Guardei a versão anterior para consulta."
          }
        }
      ],
      "repeat": {
        "speaker": "atelier-joel",
        "pt": "Bia encontrou o aviso completo. Vou comparar a legenda da foto com a data do documento.",
        "en": "Bia found the full notice. I’ll compare the photograph’s caption with the document’s date.",
        "ptByGrade": {
          "6": "Bia encontrou o aviso completo. Vou comparar a legenda da foto com a data do documento.",
          "7": "Bia encontrou o aviso completo. Vou comparar a legenda da foto com a data do documento.",
          "8": "Bia encontrou o aviso completo. Vou comparar a legenda da foto com a data do documento."
        }
      }
    }
  ],
  "characters": {
    "atelier-cecilia": {
      "name": "Cecília",
      "role": "Curadora de exposições da comunidade",
      "quote": "Mara encontrou uma legenda deslocada. Vou conferir região e período antes de recolocá-la.",
      "accent": "#cdd5ad",
      "sprite": "assets/characters/atelier-cecilia.png",
      "portrait": "assets/characters/atelier-cecilia-portrait.png",
      "originalArt": true,
      "license": "MIT",
      "spriteDimensions": {
        "width": 128,
        "height": 192,
        "cellWidth": 32,
        "cellHeight": 32,
        "columns": 4,
        "rows": [
          "down",
          "left",
          "right",
          "up",
          "activity",
          "greeting"
        ]
      },
      "portraitDimensions": {
        "width": 288,
        "height": 96,
        "nativePixelGrid": 48,
        "columns": [
          "neutral",
          "happy",
          "concerned"
        ]
      }
    },
    "atelier-gilberto": {
      "name": "Gilberto",
      "role": "Professor de música e participante dos ensaios",
      "quote": "Vamos ouvir a frase inteira antes de sugerir outra tentativa. A pausa também faz parte do ensaio.",
      "accent": "#eee2c5",
      "sprite": "assets/characters/atelier-gilberto.png",
      "portrait": "assets/characters/atelier-gilberto-portrait.png",
      "originalArt": true,
      "license": "MIT",
      "spriteDimensions": {
        "width": 128,
        "height": 192,
        "cellWidth": 32,
        "cellHeight": 32,
        "columns": 4,
        "rows": [
          "down",
          "left",
          "right",
          "up",
          "activity",
          "greeting"
        ]
      },
      "portraitDimensions": {
        "width": 288,
        "height": 96,
        "nativePixelGrid": 48,
        "columns": [
          "neutral",
          "happy",
          "concerned"
        ]
      }
    },
    "atelier-ivana": {
      "name": "Ivana",
      "role": "Técnica de equipamentos do arquivo comunitário",
      "quote": "Estou conferindo as etiquetas das mídias. Uma cópia precisa continuar ligada à sua origem.",
      "accent": "#a6c9bc",
      "sprite": "assets/characters/atelier-ivana.png",
      "portrait": "assets/characters/atelier-ivana-portrait.png",
      "originalArt": true,
      "license": "MIT",
      "spriteDimensions": {
        "width": 128,
        "height": 192,
        "cellWidth": 32,
        "cellHeight": 32,
        "columns": 4,
        "rows": [
          "down",
          "left",
          "right",
          "up",
          "activity",
          "greeting"
        ]
      },
      "portraitDimensions": {
        "width": 288,
        "height": 96,
        "nativePixelGrid": 48,
        "columns": [
          "neutral",
          "happy",
          "concerned"
        ]
      }
    },
    "atelier-joel": {
      "name": "Joel",
      "role": "Repórter do jornal comunitário",
      "quote": "Bia encontrou o aviso completo. Vou comparar a legenda da foto com a data do documento.",
      "accent": "#d5c5a1",
      "sprite": "assets/characters/atelier-joel.png",
      "portrait": "assets/characters/atelier-joel-portrait.png",
      "originalArt": true,
      "license": "MIT",
      "spriteDimensions": {
        "width": 128,
        "height": 192,
        "cellWidth": 32,
        "cellHeight": 32,
        "columns": 4,
        "rows": [
          "down",
          "left",
          "right",
          "up",
          "activity",
          "greeting"
        ]
      },
      "portraitDimensions": {
        "width": 288,
        "height": 96,
        "nativePixelGrid": 48,
        "columns": [
          "neutral",
          "happy",
          "concerned"
        ]
      }
    }
  },
  "sources": [],
  "assetManifest": {
    "version": "2.0",
    "license": "MIT",
    "licenseURL": "https://opensource.org/license/mit",
    "attributionRequired": false,
    "creator": "Original VOICES pixel art",
    "generator": "tools/create_atelier_assets.py",
    "atlas": "assets/tilesets/atelier-props.png",
    "tileSize": 32,
    "columns": 8,
    "rows": 3,
    "coordinateUnits": "tile-fraction",
    "sourceRectUnits": "pixel",
    "colorRoleConvention": "Only these exact RGB triples may be recolored: shadow, body, highlight. Skin, outlines, contents and alpha remain unchanged.",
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
        "id": "atelier-wall-cabinet",
        "family": "atelier",
        "name": "Armário suspenso de duas portas",
        "category": "casa",
        "solid": false,
        "solidFootprint": null,
        "layer": "wall",
        "interaction": null,
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ]
        },
        "sourceRect": {
          "x": 0,
          "y": 0,
          "width": 32,
          "height": 32
        }
      },
      {
        "index": 1,
        "id": "atelier-archival-cabinet",
        "family": "atelier",
        "name": "Armário de pastas com etiquetas",
        "category": "arquivo",
        "solid": true,
        "solidFootprint": [
          0.13,
          0.69,
          0.74,
          0.23
        ],
        "layer": "object",
        "interaction": null,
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
          "y": 0,
          "width": 32,
          "height": 32
        }
      },
      {
        "index": 2,
        "id": "atelier-recommendation-cart",
        "family": "atelier",
        "name": "Carrinho de indicações de leitura",
        "category": "biblioteca",
        "solid": true,
        "solidFootprint": [
          0.13,
          0.69,
          0.74,
          0.23
        ],
        "layer": "object",
        "interaction": null,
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
          "y": 0,
          "width": 32,
          "height": 32
        }
      },
      {
        "index": 3,
        "id": "atelier-adjustable-lamp",
        "family": "atelier",
        "name": "Luminária de braço articulado",
        "category": "biblioteca",
        "solid": true,
        "solidFootprint": [
          0.24,
          0.78,
          0.52,
          0.16
        ],
        "layer": "object",
        "interaction": null,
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
          "y": 0,
          "width": 32,
          "height": 32
        }
      },
      {
        "index": 4,
        "id": "atelier-folding-chair",
        "family": "atelier",
        "name": "Cadeira dobrável de madeira",
        "category": "convívio",
        "solid": true,
        "solidFootprint": [
          0.13,
          0.69,
          0.74,
          0.23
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
          "x": 128,
          "y": 0,
          "width": 32,
          "height": 32
        }
      },
      {
        "index": 5,
        "id": "atelier-wood-armchair",
        "family": "atelier",
        "name": "Poltrona de madeira com almofada",
        "category": "convívio",
        "solid": true,
        "solidFootprint": [
          0.13,
          0.69,
          0.74,
          0.23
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
          "x": 160,
          "y": 0,
          "width": 32,
          "height": 32
        }
      },
      {
        "index": 6,
        "id": "atelier-woven-armchair",
        "family": "atelier",
        "name": "Poltrona de palhinha",
        "category": "convívio",
        "solid": true,
        "solidFootprint": [
          0.13,
          0.69,
          0.74,
          0.23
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
          "x": 192,
          "y": 0,
          "width": 32,
          "height": 32
        }
      },
      {
        "index": 7,
        "id": "atelier-oval-coffee-table",
        "family": "atelier",
        "name": "Mesa de centro oval",
        "category": "casa",
        "solid": true,
        "solidFootprint": [
          0.05,
          0.66,
          0.9,
          0.22
        ],
        "layer": "object",
        "interaction": null,
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ]
        },
        "sourceRect": {
          "x": 224,
          "y": 0,
          "width": 32,
          "height": 32
        }
      },
      {
        "index": 8,
        "id": "atelier-entry-console",
        "family": "atelier",
        "name": "Aparador estreito de entrada",
        "category": "casa",
        "solid": true,
        "solidFootprint": [
          0.13,
          0.69,
          0.74,
          0.23
        ],
        "layer": "object",
        "interaction": null,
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
          "x": 0,
          "y": 32,
          "width": 32,
          "height": 32
        }
      },
      {
        "index": 9,
        "id": "atelier-low-sideboard",
        "family": "atelier",
        "name": "Bufê baixo com portas de correr",
        "category": "casa",
        "solid": true,
        "solidFootprint": [
          0.13,
          0.69,
          0.74,
          0.23
        ],
        "layer": "object",
        "interaction": null,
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
          "y": 32,
          "width": 32,
          "height": 32
        }
      },
      {
        "index": 10,
        "id": "atelier-kitchen-cupboard",
        "family": "atelier",
        "name": "Cristaleira com louças do cotidiano",
        "category": "casa",
        "solid": true,
        "solidFootprint": [
          0.13,
          0.69,
          0.74,
          0.23
        ],
        "layer": "object",
        "interaction": null,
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
        }
      },
      {
        "index": 11,
        "id": "atelier-square-cafe-table",
        "family": "atelier",
        "name": "Mesa quadrada de café",
        "category": "convívio",
        "solid": true,
        "solidFootprint": [
          0.05,
          0.66,
          0.9,
          0.22
        ],
        "layer": "object",
        "interaction": null,
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ]
        },
        "sourceRect": {
          "x": 96,
          "y": 32,
          "width": 32,
          "height": 32
        }
      },
      {
        "index": 12,
        "id": "atelier-round-stool",
        "family": "atelier",
        "name": "Banquinho redondo de três pés",
        "category": "convívio",
        "solid": true,
        "solidFootprint": [
          0.24,
          0.78,
          0.52,
          0.16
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
          "x": 128,
          "y": 32,
          "width": 32,
          "height": 32
        }
      },
      {
        "index": 13,
        "id": "atelier-upholstered-bench",
        "family": "atelier",
        "name": "Banco estofado com braços",
        "category": "convívio",
        "solid": true,
        "solidFootprint": [
          0.05,
          0.66,
          0.9,
          0.22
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
          "x": 160,
          "y": 32,
          "width": 32,
          "height": 32
        }
      },
      {
        "index": 14,
        "id": "atelier-bakery-display",
        "family": "atelier",
        "name": "Vitrine de pães e bolos",
        "category": "feira",
        "solid": true,
        "solidFootprint": [
          0.05,
          0.66,
          0.9,
          0.22
        ],
        "layer": "object",
        "interaction": null,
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
        }
      },
      {
        "index": 15,
        "id": "atelier-pottery-shelf",
        "family": "atelier",
        "name": "Estante de cerâmica artesanal",
        "category": "ateliê",
        "solid": true,
        "solidFootprint": [
          0.13,
          0.69,
          0.74,
          0.23
        ],
        "layer": "object",
        "interaction": null,
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ]
        },
        "sourceRect": {
          "x": 224,
          "y": 32,
          "width": 32,
          "height": 32
        }
      },
      {
        "index": 16,
        "id": "atelier-tool-workbench",
        "family": "atelier",
        "name": "Bancada com morsa e ferramentas",
        "category": "oficina",
        "solid": true,
        "solidFootprint": [
          0.05,
          0.66,
          0.9,
          0.22
        ],
        "layer": "object",
        "interaction": null,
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
          "y": 64,
          "width": 32,
          "height": 32
        }
      },
      {
        "index": 17,
        "id": "atelier-record-player-cabinet",
        "family": "atelier",
        "name": "Móvel de discos com toca-discos",
        "category": "música",
        "solid": true,
        "solidFootprint": [
          0.13,
          0.69,
          0.74,
          0.23
        ],
        "layer": "object",
        "interaction": null,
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
          "y": 64,
          "width": 32,
          "height": 32
        }
      },
      {
        "index": 18,
        "id": "atelier-hanging-herbs",
        "family": "atelier",
        "name": "Vaso pendente de ervas",
        "category": "horta",
        "solid": false,
        "solidFootprint": null,
        "layer": "wall",
        "interaction": null,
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
          "x": 64,
          "y": 64,
          "width": 32,
          "height": 32
        }
      },
      {
        "index": 19,
        "id": "atelier-umbrella-basket",
        "family": "atelier",
        "name": "Cesto trançado para guarda-chuvas",
        "category": "casa",
        "solid": true,
        "solidFootprint": [
          0.24,
          0.78,
          0.52,
          0.16
        ],
        "layer": "object",
        "interaction": null,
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
          "y": 64,
          "width": 32,
          "height": 32
        }
      },
      {
        "index": 20,
        "id": "atelier-linen-shelves",
        "family": "atelier",
        "name": "Estante aberta de toalhas dobradas",
        "category": "casa",
        "solid": true,
        "solidFootprint": [
          0.13,
          0.69,
          0.74,
          0.23
        ],
        "layer": "object",
        "interaction": null,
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
          "y": 64,
          "width": 32,
          "height": 32
        }
      },
      {
        "index": 21,
        "id": "atelier-community-pinboard",
        "family": "atelier",
        "name": "Painel de recados com moldura",
        "category": "comunidade",
        "solid": false,
        "solidFootprint": null,
        "layer": "wall",
        "interaction": null,
        "colorRoles": {
          "wood": [
            "#624535",
            "#805a49",
            "#b99068"
          ]
        },
        "sourceRect": {
          "x": 160,
          "y": 64,
          "width": 32,
          "height": 32
        }
      },
      {
        "index": 22,
        "id": "atelier-recycling-station",
        "family": "atelier",
        "name": "Estação de coleta com etiquetas",
        "category": "comunidade",
        "solid": true,
        "solidFootprint": [
          0.05,
          0.66,
          0.9,
          0.22
        ],
        "layer": "object",
        "interaction": null,
        "colorRoles": {
          "metal": [
            "#49576d",
            "#768894",
            "#afb5ba"
          ]
        },
        "sourceRect": {
          "x": 192,
          "y": 64,
          "width": 32,
          "height": 32
        }
      },
      {
        "index": 23,
        "id": "atelier-museum-label-easel",
        "family": "atelier",
        "name": "Suporte inclinado de legenda",
        "category": "museu",
        "solid": true,
        "solidFootprint": [
          0.24,
          0.78,
          0.52,
          0.16
        ],
        "layer": "object",
        "interaction": null,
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
        }
      }
    ]
  }
};})();

});
