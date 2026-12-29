# Como refazer as artes e as falas

O jogo não usa nada desta pasta. Ela guarda o que gerou as imagens de `assets/arte` e os áudios de `assets/audio`.

## Artes

As maquetes são modeladas em código e iluminadas por um traçador de caminhos próprio (só Node, sem instalar nada).

    node ferramentas/arte/final.mjs casa 1200 1000 90 3
    node ferramentas/apoio/montar.mjs casa

- Cenas de 1200 × 1000: `casa`, `bairro`, `lab`, `nucleo`, `estacao` (4 a 9 minutos cada num i5-3470).
- Personagens de 420 × 450, 110 amostras: `echo`, `lia`, `kai`, `nova`, `pixel`, `glitch`.
- Quarto de 1120 × 700, 80 amostras: `quarto`. Objetos de 240 × 240, 100 amostras: `lamp`, `shoes`, `rug`, `key`, `pillow`, `plant`.
- O último número é a quantidade de núcleos. Deixe um livre para o computador não travar.
- Cada distrito tem cinco imagens (0 a 4 luzes acesas), feitas de um cálculo só: cada grupo de luz é guardado separado e somado em `montar.mjs`. Mudar brilho ou cor não exige refazer o cálculo.
- Se mover um móvel do quarto, ajuste `ZONES` e `LABELS` em `js/minigames.js`.

## Falas

`apoio/falas.mjs` lê `data/content.js` e grava um WAV por fala com o Piper (voz en_US-amy-medium). Só refaz as que mudaram de texto. Precisa de uma pasta `apoio/voz` com o modelo da voz, `espeak-ng.js/.data`, os arquivos do ONNX Runtime Web e o `synth.mjs` do BackRooms. Depois, converta para MP3 mono de 40 kbps.

Mudou o texto de uma questão? O áudio antigo continua tocando até ser refeito.
