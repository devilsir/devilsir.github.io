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

## O jogo: “A Jornada do Monge”

No fim da página, o botão **Experimente essa experiência** abre o jogo em tela cheia (carregado só quando pedido).
O herói é um monge com cajado. A abertura é uma cinemática no mosteiro nas nuvens (a câmera desce do sol como uma grua,
o mestre entrega o fio dourado, o monge faz um kata) e seguem nove fases, cada uma com cinemática de entrada:
Prelúdio (O Mosteiro nas Nuvens) → A Cascata → **O Bambuzal ao Luar** (lago com a lua, vaga-lumes, corvos) →
O Templo das Mil Lanternas (com o **Buda de pedra** no penhasco) → **O Mar de Nuvens** (ponte de corda ao pôr do sol, garças) →
A Névoa Verde (chefe: *O Esquecimento*) → **Os Degraus do Céu** (picos nevados, portais, chefe: *O Guardião do Portão*) →
A Árvore Nua (o monge enfrenta Orgulho, Dúvida e Medo) → Epílogo (o topo ao nascer do sol e o reencontro com o mestre).
Pelo caminho há “vistas” (pequenas cinemáticas), pedras com provérbios e lanternas de pedra que devolvem vida.
Todas as cinemáticas podem ser puladas (**Pular** ou Enter).

**Controles:**

| Tecla | Ação |
| --- | --- |
| ← → / A D | andar |
| ↑ / W / Espaço | saltar · no ar, de novo: salto mortal |
| J / Z / clique | (com o mouse, o golpe sai para o lado do clique) cajado em 4 tempos (estocada, varrida ascendente, molinete, golpe da montanha) · ↓+J: cajado ascendente (lança o inimigo ao ar) · no ar: giro do cajado · no ar ↓+J: queda com onda de choque |
| K / X | chutes em 3 tempos (frontal, chute alto, mortal com chute de machado) · ↓+K: rasteira · no ar: chute em mergulho (quica no inimigo) · rolando ou correndo: voadora |
| L / Shift | rolar · para trás: mortal para trás · no ar: arranque · esquivar no instante do golpe para o tempo (“o olhar do monge”) |
| C / Q / botão direito | Fio Dourado (barra cheia) |
| Esc / P | pausa |

O cajado do monge é um **pincel**: a ponta tem um tufo de pelos bege, manchado de tinta, que enverga com o golpe; cada golpe molha o pincel numa cor
(vermelhão, índigo, jade, ocre, ameixa, azurita, pêssego — dourado com o Fio Dourado cheio; lista `PALETTE` em `js/game/player.js`).
O rastro (em degradê, da cor cheia junto da arma até a tinta diluída na cauda, sumindo da cauda para a ponta), os respingos no chão e as manchas no corpo dos inimigos saem nessa cor e desbotam em alguns segundos.
Cajado e chute se encadeiam entre si; o contador 連 mostra os golpes seguidos. Em telas de toque aparecem botões.
Inimigos: borrões, sombras de lâmina, rastejantes, **corvos** (voam e mergulham), **guardas de lança e escudo**
(bloqueiam o cajado pela frente: chute, golpe pesado ou ataque pelas costas quebram a guarda) e os chefes.

| Arquivo | O que faz |
| --- | --- |
| `js/game/game.js` | Laço do jogo, câmera com zoom, arenas e ondas, vistas, dicas, pedras e lanternas, morte e volta, troca de fase e final |
| `js/game/stages.js` | **As fases e os provérbios** (`Q`): céu, sol/lua, raios, camadas, peças, chão, clima, cinemáticas, arenas — edite aqui |
| `js/game/cinema.js` | Diretor das cinemáticas: câmera (posição e zoom), legendas, títulos, caminhadas, poses; “Pular” leva tudo ao estado final |
| `js/game/cines.js` | **Os roteiros das cinemáticas** (abertura, entradas, vistas, chefes, árvore, final) |
| `js/game/monk.js` | Esqueleto do monge (pernas, braços por IK, cajado preso às mãos), poses e o desenho em pinceladas: mangas largas, faixa açafrão, faixa de pano com nó (também o mestre e as sombras) |
| `js/game/brush.js` | **Traço de pincel** para o canvas (linha que engrossa e afina, toques ovalados) e a asa de ave usada nas garças e nos corvos |
| `js/game/player.js` | O monge jogável: movimento, acrobacias, golpes de cajado e chutes (quadros-chave, janelas de acerto), rastro do golpe |
| `js/game/scene.js` | Cenário: céu, sol, lua, estrelas, raios, garças, vaga-lumes, neve, lago, montanhas e névoas em paralaxe, ponte de corda, chão |
| `js/game/art.js` | Arte da página reaproveitada (montanhas, névoas, árvores, templo, cidade) + arte pintada em canvas (bambuzal, cordilheira nevada, mar de nuvens, Buda, portal, salão, sino, rochas e arbustos ao pé do caminho, faixas de chão). Toda a arte de canvas passa por `inkify()`, o mesmo filtro de tinta das montanhas (bordas comidas pelo papel e pincel seco); faixas que se repetem levam os vizinhos no filtro para não deixar emenda |
| `js/game/enemies.js` | Inimigos e chefes, suas IAs, atordoamento, lançamento e rasteira, desenhos |
| `js/game/effects.js` | Cortes de pincel, respingos e manchas, anéis, selos vermelhos, poeira, estrelas de impacto, faíscas, pétalas, tremor e pausa de impacto |
| `js/game/hud.js` / `css/game.css` | Interface: vida em lanternas, Fio Dourado, provérbios, cartões de capítulo, legendas com quem fala, título, combo, chefe, pausa, final, toque |
| `js/game/input.js` | Teclado, mouse e botões de toque |

Para testar: abra a página com `?gdebug` (expõe `__mv` no console; `__mv.beginStage(n, false)` vai para a fase n e
`await __mv.step(quadros)` avança o jogo à mão) ou com `?gstage=n` para começar o jogo direto na fase n.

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

## Desempenho (para não reintroduzir travadas na rolagem)

- **Nada de variável CSS mudando a cada quadro no `:root`/`body`**: recalcula o estilo da página inteira.
  Coloque-a no elemento que a usa (ex.: `--lb` fica no `.letterbox`).
- **No laço de animação, primeiro todas as leituras** (`getBoundingClientRect`), **depois as escritas** (`style.*`):
  `main.js` chama `links.measure()` e `fx.measure()` antes de `tick()`.
- Cenas longe da tela ganham `.off` e pausam as animações CSS (`css/layers.css`).
- O que anima **por cima de arte com filtros SVG** precisa de camada própria (`will-change: transform`), senão
  a arte de baixo é redesenhada a cada quadro: cascata, poço, `.in-layer`, lanternas do templo (`.pg-lights`)
  e janelas da cidade (`.blight-lights`) ficam em SVGs/camadas separados por isso.
- A pincelada entre cenas é rasterizada uma vez em bitmap (`bake` em `js/inklink.js`), pois os filtros dela
  seriam refeitos a cada quadro em que a máscara avança.

## Vídeo: “A Montanha Velada — Parte I: O Fio Dourado” (Remotion, 5 min)

Em `video/` há um projeto [Remotion](https://www.remotion.dev) que conta a primeira parte da história
(mosteiro nas nuvens → A Cascata → O Bambuzal ao Luar → o Templo ao longe) com **o mesmo código de arte do jogo**:
`video/src/engine/sim.js` importa `js/game/*` e roda as fases quadro a quadro, de forma determinística
(passos fixos de 1/60 s e aleatório com semente em `engine/seed.js`). As lutas são do próprio motor, com um
lutador automático apertando os botões. Os roteiros (falas, câmera, lutas, tempos) ficam em `video/src/engine/script.js` (Parte I) `script2.js` (Parte II: templo, mar de nuvens, Névoa Verde e O Esquecimento) e `script3.js` (Parte III: degraus nevados e O Guardião do Portão, a árvore nua com Orgulho, Dúvida e Medo, e o epílogo com o mestre);
legendas, cartões e provérbios em `video/src/Video.tsx` / `styles.css`. A trilha é `audio/tema.mp3` (crédito no cartão final).

```powershell
cd video; npm install
npm run studio   # pré-visualizar
npm run render   # Parte I  → out/montanha-velada-parte-1.mp4 (1920×1080, 30 fps)
npm run render2  # Parte II → out/montanha-velada-parte-2.mp4
npm run render3  # Parte III → out/montanha-velada-parte-3.mp4
```

`node scripts/stills.mjs [ParteII] 30 95 130` gera quadros de conferência em `out/check-<parte>/` (os tempos das lutas aparecem no console).
