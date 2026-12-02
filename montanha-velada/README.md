# A Montanha Velada

Site-fábula com rolagem cinematográfica no estilo **sumi-e** (pintura a tinta chinesa sobre papel envelhecido):
montanhas cársticas em aguada, névoa volumétrica, raios de sol, nuvens auspiciosas, templos nos picos, fita dourada, garças, cascata em pincelada, névoa verde corrompendo
uma cidade e transições com borrões de tinta. **Toda a arte é gerada por código** (SVG + Canvas): não há
nenhuma imagem externa. Os personagens e a história são originais.

## Como rodar

Módulos ES exigem um servidor HTTP:

```powershell
cd montanha-velada; python -m http.server 8080
```

Depois abra `http://localhost:8080`.

## Mapa de arquivos

| Arquivo | O que faz |
| --- | --- |
| `index.html` | Estrutura das cenas, textos e os filtros SVG globais (`f-rough`, `f-text`, `f-dry`, `f-falls`, `f-goo`, `f-blight`) |
| `css/base.css` | Paleta, fontes, papel, vinheta/grão, marca, navegação lateral, botão, rodapé com greca |
| `css/layers.css` | Cenas, camadas de paralaxe, névoa, céu e sol |
| `css/hero.css` | Título da abertura, garças, indicação de rolagem |
| `css/chapters.css` | Painéis de texto (com placa de papel que esconde a arte atrás do texto; mais opaca em telas estreitas), cascata, templo, cena escura da névoa verde, árvore, epílogo |
| `css/effects.css` | Revelações (letras, parágrafos, pinceladas, árvores), voo das garças, lenço do andarilho, respingos |
| `css/intro.css` | Abertura preta com moldura dourada e o borrão que abre a tela |
| `css/cinema.css` | **Clima cinematográfico**: névoa em camadas e névoa que passa na frente da câmera, raios de sol, halo, nuvens auspiciosas, lanternas no céu, poeira dourada, câmera de grua ao entrar na cena, filetes dourados no número do capítulo, templos distantes, tarjas de cinema, moldura dourada, botão de som |
| `css/ambient.css` | Pequenas animações: rajadas de vento, ondas no poço da cascata, fumaça verde, janelas da cidade |
| `css/paint.css` | **Efeitos de pintar**: pincelada que liga as cenas, montanhas pintadas na hora, cartão de título, templo contornado e pintado |
| `js/main.js` | Ponto de entrada: monta tudo e roda o laço único de animação |
| `js/presets.js` | **Parâmetros das montanhas e árvores** (mude formas, cores e alturas aqui) |
| `js/mountains.js` | Gera cada camada de montanha como SVG com filtros, desenhado uma vez como `<img>` |
| `js/paper.js` | Texturas de papel e grão em Canvas |
| `js/tree.js` | Árvores por galhos recursivos que se desenham ao aparecer |
| `js/pagoda.js` / `js/roof.js` | Templo (contornado → base branca → tinta sobe → lanternas acendem), silhuetas de templos distantes (`svg[data-pagoda-sil]`) / telhado oriental reutilizável |
| `js/fog.js` | Texturas de névoa (ruído fractal espelhado, sem emenda) para cada `.fog` (`data-kind`: soft, dense, dark, green) |
| `js/lights.js` | Lanternas de papel subindo ao céu (`.sky-lanterns`) e poeira dourada nos raios de sol (`.motes`); `data-count` / `data-seed` |
| `js/wind.js` | Rajadas de vento em traço claro com caracol (`.wind`) e a força das rajadas que empurra as pétalas |
| `js/water.js` | Ondas e anéis no poço ao pé da cascata (`.pool`, `data-fall` = onde a água cai, em %) |
| `js/smoke.js` | Fumaça verde que sobe e se espalha no capítulo III (`.green-smoke`), mais forte conforme a névoa cresce |
| `js/clouds.js` | Nuvens auspiciosas com espirais para cada `.xiangyun` (`data-seed`, `data-count`) |
| `js/audio.js` | Trilha sonora: toca `audio/tema.mp3` se existir (e mostra o crédito no rodapé); senão, trilha sintetizada (guzheng, flauta de bambu, tambor, bordão, vento). Botão “Som”, começa desligada |
| `js/blight.js` | Névoa verde que cresce com a rolagem, raios e silhueta da cidade com janelas que se apagam quando a névoa chega |
| `js/wanderer.js` | Silhueta do andarilho |
| `js/birds.js` | Garças |
| `js/inklink.js` | **Pincelada preta com núcleo branco** que serpenteia entre as cenas e se pinta com a rolagem (`.ink-link` no HTML), com inércia e ponta afinando como pincel; também move a névoa da transição e fecha as tarjas de cinema (`--lb`) |
| `js/titlecard.js` | Cartão dos títulos: moldura se desenha, fundo branco abre em círculo, letras assentam |
| `js/paintmask.js` | Máscara de pincel seco que faz as montanhas aparecerem pintadas |
| `js/petal.js` | Pétala de cerejeira: forma com ponta fendida, degradê rosa, nervuras; cai planando, balança e gira em 3D (mostra o verso) |
| `js/sfx.js` | Efeitos sonoros sintetizados do jogo (golpe, impacto, esquiva, gongo, sino, lanterna, Fio Dourado…), no mesmo volume do botão “Som” |
| `js/ribbon.js` / `js/particles.js` / `js/fx.js` | Fita dourada (desvia dos textos e fica translúcida sobre eles), pétalas/folhas/respingos, canvas fixo que desenha os dois |
| `js/parallax.js` | Paralaxe por rolagem e mouse (`data-depth`, `data-fade`), câmera flutuando (deriva + dolly) e progresso das cenas |
| `js/reveal.js` | Divide títulos em letras e revela elementos ao entrar na tela |
| `js/splash.js` | Respingo de tinta ao clicar |
| `js/nav.js` | Navegação lateral de capítulos |
| `js/intro.js` | Sequência de abertura |
| `js/rng.js` | Aleatório com semente, ruído e utilitários |

## O jogo: “A Jornada do Andarilho”

No fim da página, o botão **Experimente essa experiência** abre o jogo em tela cheia (carregado só quando pedido).
Uma cinemática curta abre a história (pule com **Pular** ou Enter) e seguem seis fases que recontam a fábula:
Prelúdio → A Cascata → O Templo das Mil Lanternas → A Névoa Verde (chefe: *O Esquecimento*) → A Árvore Nua
(o andarilho enfrenta a si mesmo: Orgulho, Dúvida e Medo) → O Primeiro Passo. O foco é a paisagem: o combate é curto,
em arenas, e pelo caminho há pedras com inscrições que mostram provérbios (Lao-Tsé, Confúcio, Sun Tzu, Marco Aurélio, ditados).

**Controles:** ← → / A D andar · ↑ / W / Espaço saltar · J / Z / clique golpear (combo de 3) · K / X / Shift esquivar ·
L / C / botão direito Fio Dourado (barra cheia) · Esc / P pausa. Em telas de toque aparecem botões.
Lanternas de pedra acesas com o cajado devolvem vida.

| Arquivo | O que faz |
| --- | --- |
| `js/game/game.js` | Laço do jogo, câmera, cinemática de abertura, arenas e ondas, pedras e lanternas, morte e volta, troca de fase e final |
| `js/game/stages.js` | **As fases e os provérbios** (`Q`): céu, sol, camadas, peças, pedras, lanternas, dicas e arenas de cada fase — edite aqui |
| `js/game/scene.js` | Desenha o cenário: céu e papel, sol com raios, montanhas e névoas em paralaxe, cascata, relâmpagos, chão de tinta, capim |
| `js/game/art.js` | Reaproveita a arte da página (montanhas, névoas, árvores, templo, cidade) como imagens para o canvas |
| `js/game/player.js` | O andarilho: movimento, combo de cajado, esquiva, Fio Dourado e o desenho a tinta com lenço dourado |
| `js/game/enemies.js` | Borrões, sombras, rastejantes, o chefe e os três inimigos interiores, com suas IAs e desenhos |
| `js/game/effects.js` | Cortes de pincel, respingos e manchas no chão, anéis, selos vermelhos, pétalas, tremor e pausa de impacto |
| `js/game/hud.js` / `css/game.css` | Interface: vida em lanternas, barra do Fio Dourado, provérbios, cartões de capítulo, chefe, legendas, pausa, final, toque |
| `js/game/input.js` | Teclado, mouse e botões de toque |

Para testar uma fase direto, abra a página com `?gdebug` e use `__mv.beginStage(n, false)` no console.

## Trilha sonora

O som começa **ligado** (toca no primeiro clique ou tecla, por regra dos navegadores); a escolha do botão “Som” fica salva.

Coloque uma faixa de licença aberta em `audio/tema.mp3` e ela passa a tocar no botão “Som”.
A faixa prevista é **Imperial China Cinematic**, de Shane Ivers ([silvermansound.com](https://www.silvermansound.com/free-music/imperial-china-cinematic)),
licença [CC BY 4.0](http://creativecommons.org/licenses/by/4.0/): o crédito já está no rodapé (`.music-credit`) e só aparece
quando o arquivo existe. Se trocar a faixa, troque também esse crédito no `index.html`. Sem o arquivo, toca a trilha sintetizada.

## Dicas de edição

- **Novo capítulo:** copie uma `<section class="scene chapter">` no `index.html`, dê `id`, `data-nav` (numeral) e
  `data-label`; a navegação lateral se monta sozinha.
- **Nova paisagem:** crie uma entrada em `MOUNTAINS` (`js/presets.js`) e use `data-mtn="nome"` numa `div.layer`.
  `seed` muda o desenho; `peaks` fixa picos à mão; `extra` acrescenta picos aos automáticos (ex.: o pico do templo distante).
- **Nova ligação entre cenas:** coloque `<div class="ink-link" data-seed="N"></div>` entre duas seções; `data-seed` muda o desenho da pincelada.
- **Mais névoa:** `<div class="fog" data-kind="dense" data-depth=".5" style="--b:10vh;--h:40vh;--o:.7;--dur:120s">` dentro de uma cena.
- **Profundidade:** `data-depth` 0 = bem ao fundo, 1 = acompanha a página, >1 = à frente.
- Respeita `prefers-reduced-motion` (sem abertura, partículas paradas).
