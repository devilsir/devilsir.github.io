# ESCALA — Do Quark às Galáxias

Abra esta pasta por HTTP. A entrada estática é index.html; os arquivos em assets vêm do build Vite. O projeto editável está em codigo-fonte (sem node_modules). Para recompilar, rode npm ci e npm run build dentro de codigo-fonte, copie o novo index.html e assets de dist para cá e mantenha uma única inclusão de ../central-pwa-nav.js?v=1 na entrada. O app usa fontes remotas com alternativas locais do sistema.

Narração das legendas (voz Antonio, a mesma da marcha dos cátions): os MP3 ficam em narracao/ e em codigo-fonte/public/narracao. Se mudar uma legenda em chapters.js, rode python narracao/gerar.py dentro de codigo-fonte, recompile e copie também dist/narracao para cá.

## Como a animação funciona

- `engine/SceneManager.js`: linha do tempo e câmera. O recuo é contínuo: cada escala termina na mesma velocidade em que a seguinte começa. Saltos longos mergulham no escuro em vez de atravessar todas as cenas. A resolução baixa sozinha quando o ritmo cai (`_ajustarQualidade`) e volta quando sobra folga.
- `engine/Compositor.js`: nas passagens, as duas cenas são desenhadas em camadas que dividem a profundidade e fundidas inteiras. Por isso as cenas não controlam a própria transparência.
- `engine/Fundo.js`: o ar de cada escala (cores do céu, véu, horizonte).
- `engine/terra.js` e `data/mundo.js`: continentes reais em contorno simplificado; a placa de vídeo pinta relevo, climas, nuvens e cidades.
- `engine/lote.js`: muitos sprites num só desenho. Prefira `criarLote` a criar um Sprite por item.

Nos shaders, proteja `pow(1.0 - dot(...))` com `clamp`: um valor negativo vira pixel inválido, e o brilho o espalha pela tela inteira.
