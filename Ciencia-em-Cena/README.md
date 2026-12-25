# Ciência em Cena

Exposição interativa de ciência através da arte, para o Ensino Médio, com uma visita guiada que também serve ao 7º ano. São três salas jogáveis num só app:

| Sala | Pergunta | O que a arte mostra |
|---|---|---|
| Partitura da Reação | Se duas reações produzem a mesma quantidade no final, elas foram igualmente rápidas? | O espaço entre as notas revela a rapidez que o total final esconde |
| Dança do Equilíbrio | Como as quantidades podem ficar constantes se as transformações continuam? | A travessia e a troca de figurino revelam as trocas que a contagem esconde |
| As Testemunhas do Frio | A colher de metal parece mais fria. Isso prova que ela está a uma temperatura mais baixa? | O conflito separa sensação, medida e explicação |

No fim há um epílogo, em que o elenco volta para agradecer, e um caderno para copiar ou imprimir.

Todos os intérpretes são feitos dos mesmos grãos de luz. O maestro rege os dados, os bailarinos se desfazem e se refazem ao mudar de estado, e a mão de Nair solta centelhas conforme a energia que o modelo calcula.

## Abrir

O app é estático: HTML, CSS e JavaScript modular, sem etapa de compilação, sem dependências e sem CDN. Módulos JavaScript não abrem por `file://`, então use um servidor local:

```powershell
node tests/servidor.mjs
```

Depois abra <http://127.0.0.1:4317/>. Qualquer servidor estático serve, inclusive o GitHub Pages.

Links diretos: `#/partitura`, `#/danca`, `#/teatro`, `#/epilogo`, `#/caderno`, `#/sobre`.

## Como as salas ensinam

1. **Palpite.** Antes de ouvir, ensaiar ou medir, a pessoa diz o que espera. O app guarda e devolve o palpite depois da observação, sem nota.
2. **Passos.** Cada parte mostra só o próximo passo e o que ele pede. As perguntas dos passos seguintes aparecem quando chega a vez delas. A lâmpada da parte acende quando todos são feitos.
3. **Evidência.** Nas perguntas da Partitura e da Dança em que o palco resolve a dúvida, a resposta errada traz um botão que volta ao trecho que mostra o porquê.
4. **Fora do teatro.** Cada sala termina com uma situação nova: comprimido efervescente, garrafa de refrigerante, piso e tapete.

| Sala | Para explorar |
|---|---|
| Partitura | Frascos que enchem a cada nota, triângulos de inclinação, régua do tempo e o **ditado musical**: desenhar uma curva escondida só de ouvido |
| Dança | Acompanhar um bailarino com rastro e histórico, prever a contagem antes do ensaio e o **improviso** com 12, 120 ou 1200 pessoas, partindo de qualquer lado |
| Testemunhas | Dedos que mudam de cor conforme a pele esfria e gráfico de energia ou de temperatura da pele |

## O palco é o controle

| Onde | Gesto | O que acontece |
|---|---|---|
| Folha da Partitura | tocar | liga ou pausa a música |
| | arrastar | a luz vem junto e cada nota soa quando ela passa, na ida e na volta |
| | tocar na letra A ou B | fica só aquela série |
| | puxar as pontas da barra (Ler a curva) | escolhe o trecho, que toca ao soltar |
| | puxar um círculo da curva (Compor) | muda a curva, que toca ao soltar |
| Palco da Dança | tocar, arrastar | começa ou pausa; vai e volta no tempo |
| | tocar num bailarino | acompanha essa pessoa |
| | levar alguém para o outro lado (Coreografar) | troca o figurino na mão e põe a passagem no ciclo marcado; trazer de volta desfaz |
| Testemunhas | tocar na cena, em Nair ou em Tomé | próxima fala; pergunta a essa pessoa |
| | levar o termômetro até uma colher | mede |
| | segurar uma colher | a mão de Nair fica encostada enquanto a pessoa segura, até 10 s do modelo |
| | arrastar cartões e linhas | classifica e ordena as evidências |
| Foyer | passar o mouse ou o foco num nome | os grãos formam o número daquela sala |
| | tocar no palco | próximo número |
| Epílogo | tocar no elenco | nova reverência, com aplausos |
| Fundo | passar o mouse | cordas, seda e calor reagem |

Quando a música ou a dança toca, o painel sai e o palco avança até tomar a tela; na pausa, tudo volta. Quem navega por teclado no painel não o perde.

Uma dica sobre o palco ensina um gesto por vez e some quando ele é feito. Velocidade, repetição e outros ajustes ficam em **Mais opções**. Todo gesto tem outro caminho: pontas, pontos da curva, colheres e puxadores funcionam com teclado, a coreografia pode ser montada por números e o ensaio, por botões. Os gestos estão em `js/nucleo/gestos.js`.

**Teclado:** espaço toca, pausa ou avança a fala; R volta ao início; 1 a 4 mudam de parte; M liga o som; F abre o palco em tela cheia. Dá para desligar em Ajustes.

**Para a aula:** `#/danca?parte=coreografar` abre direto numa parte. A página Sobre traz um roteiro de 50 minutos e as ideias que costumam aparecer em cada sala.

## Testar

Testes dos motores, só com Node:

```powershell
node --test tests/*.test.mjs
```

Teste de ponta a ponta, em Chrome ou Edge instalado (Node 22 ou mais novo). Se o navegador estiver noutro lugar, defina a variável `CHROME`:

```powershell
node tests/navegador.mjs
```

Ele tem três partes independentes, que podem rodar ao mesmo tempo em terminais separados: `--so=desktop`, `--so=celular` e `--so=teclado`. Com `--fotos`, o mesmo teste refaz as imagens de `capturas/`. `node tests/capa.mjs` refaz `capa.jpg`.

Contraste de cada texto contra o que está de fato atrás dele, com os fundos em movimento. O piso é 4,5 para 1 (3 para 1 em letra grande). Aceita o nome das telas, `--tela=390x844` e `--fotos=pasta`:

```powershell
node tests/contraste.mjs
```

Ritmo de cada tela na placa de vídeo da máquina (menos de um minuto; aceita o nome das telas e `--tela=1440x900`):

```powershell
node tests/ritmo.mjs
```

### O que foi executado em 25/12/2026

- **Motores: 47 testes, todos passaram.** Contagem, ordem e instante das notas, taxas médias, pausa e retomada, repetição, finais fixos do editor, conservação do total de bailarinos, passagem criada e desfeita à mão, semente do improviso, modelo térmico e regras do veredito. Cinco são dos corpos: conta exata de grãos em cada molde, poses sem furos e troca de figurino que não cria nem perde grãos.
- **Navegador: 90 verificações, todas passaram**, em Chrome sem janela no Windows. As três salas foram jogadas até o fim em 1440 × 900, com mouse e teclado, e em 390 × 844, com eventos de toque. Os arrastes e o toque longo usam ponteiro real do navegador.
- **Ritmo: cerca de 60 quadros por segundo em todas as telas**, em 1024 × 768 e em 1440 × 900, numa GeForce GT 730. Com a música da Partitura tocando, o app chegou a reduzir um pouco os grãos para manter o ritmo.
- **Contraste: 640 trechos de texto em 1024 × 768 e 383 em 390 × 844**, todos acima do piso.
- **Cena parada e computador sem WebGL** foram abertos e conferidos por imagem, sem o roteiro completo.
- **O celular foi emulado.** Nenhum aparelho físico foi usado.
- **O som foi conferido pelo agendamento**: quais notas, quantas e quando, e se algo continua soando ao sair da sala. Ninguém avaliou de ouvido o timbre ou o volume, nem a afinação, os aplausos e a fala murmurada.
- Não houve teste com leitor de tela, com Firefox ou Safari, nem com alunos. A duração de 6 a 8 minutos por sala é uma estimativa.

## Estrutura

```
index.html            casca da página
css/                  base, foyer, salas
js/app.js             rotas, cabeçalho, ajustes, entrada e saída das salas
js/dados/             séries, coreografias, parâmetros do modelo e texto da peça
js/motores/           cálculo puro, sem tela: partitura, dança, contato, veredito
js/nucleo/            relógio, áudio, gestos, matéria (grãos), luz viva, progresso, acessibilidade, DOM
js/cenas/             foyer, salas, epílogo, caderno, sobre e desenhos
  corpos.js           esqueletos, figurinos e poses; elenco.js guarda os moldes e as cores
  partitura-concerto.js, danca-corpo.js, teatro-luz.js   os grãos de cada sala
tests/                testes dos motores e dos corpos, navegador, contraste, ritmo, servidor local, capa
capturas/             imagens reais do app em execução
INTEGRACAO-CENTRAL.md sugestões para a Central (nada foi aplicado)
```

Cada sala tem um único relógio (`js/nucleo/relogio.js`). Cursor, notas, bailarinos e gráficos leem a mesma posição. O áudio é agendado com 0,12 s de antecipação no relógio da placa de som e cancelado em toda pausa, salto ou saída.

## Direção visual

O app é um teatro com as luzes da casa apagadas, e **a matéria é a atriz**. Cada sala tem a cor de um refletor: âmbar na Partitura, rosa na Dança e azul-gelo nas Testemunhas. A cor fica em `--gel`, no alto de `css/base.css`, e tinge menu, botões, campos e a luz do ambiente. No menu, a lâmpada ao lado de cada sala acende quando a sala é concluída.

**Grãos.** `js/nucleo/materia.js` desenha todos os intérpretes numa só tela WebGL, sem biblioteca. Cada grão mora num osso, um segmento com raio. A cada quadro, o JavaScript manda umas vinte juntas por corpo e a placa calcula onde fica cada grão, com luz, volume e pano. Uma transformação leva os mesmos grãos de um molde a outro: nenhum some, nenhum aparece.

| Onde | O que os grãos fazem | É dado ou é encenação? |
|---|---|---|
| Foyer | maestro e pauta viram a dupla de bailarinos, que viram mão e colher | encenação |
| Partitura | cada nota solta 130 grãos, que enchem o frasco da série; a mão direita do maestro bate com A e a esquerda com B, e notas próximas pedem gestos curtos | seguem o instante de cada nota; voltar no tempo desfaz o que se formou |
| Dança | ao cruzar o centro, os 1700 grãos de cada pessoa passam de um figurino a outro; os rastros mostram onde ela estava instantes antes, como nas cronofotografias de Marey | quem troca, quando e para onde vem da coreografia; passos e poses são encenação |
| Testemunhas, mesa | a câmera se aproxima de quem fala | encenação |
| Testemunhas, bancada | 60 centelhas entram na colher a cada joule, e a ponta dos dedos esfria | energia e temperatura da pele vêm do modelo; o caminho das centelhas dentro da colher é ilustração |
| Epílogo | o elenco agradece; quem é de uma sala não concluída aparece meio desfeito | encenação |

**Figura e fundo.** Cada corpo tem uma sombra por dentro, com os mesmos grãos encolhidos, que esconde o que está atrás. Assim uma bailarina rosa não some na seda rosa, nem a mão laranja no calor laranja. Os cenários ficam em penumbra: o que há de mais claro no palco é quem atua.

**Fundos.** `js/cenas/quadros.js` tem as cordas de luz, os véus de seda, o calor no frio, o encontro do epílogo e o veludo, pintados por `js/nucleo/luz-viva.js`. São cenário, não dado nem modelo.

**Abertura.** Na primeira tela da visita, a cortina está fechada e pergunta: abrir com som e animações, ou preferir a cena parada. É essa escolha, e não a configuração do sistema, que vale dali em diante. Ela pode ser mudada em Ajustes. Ao entrar numa sala, uma cartela anuncia o nome dela, e qualquer gesto a apressa.

**Som.** As notas da Partitura e da Dança são dados. A afinação da orquestra, os aplausos e a fala murmurada das testemunhas são teatro, sintetizados na hora. O texto de cada fala está sempre na legenda.

- **Com a cena parada**, os corpos aparecem em pose, e a régua do tempo continua movendo grãos e contagens.
- **Em placa de vídeo lenta**, diminuem primeiro a resolução e os grãos. O movimento não para.
- **Sem WebGL**, as salas mostram as figuras em SVG e o fundo em CSS. **Sem View Transitions**, a troca de sala é direta.

## Decisões científicas

**Partitura.** As séries são simuladas: A = 0, 4, 7, 9, 10 mmol e B = 0, 1, 3, 6, 10 mmol em 0, 5, 10, 15 e 20 s. Uma nota marca cada passagem por mais 1 mmol. O instante vem de interpolação linear e aparece como nota vazada quando não coincide com um ponto dado. Uma nota na fronteira de dois trechos pertence ao que termina nela. Altura e timbre só identificam a série. A grandeza é a taxa média de aparecimento de P, em mmol/s, e não a velocidade da reação normalizada pela estequiometria. No editor, o exemplo tem só os pontos de 0, 5, 15 e 20 s, para deixar dois pontos móveis.

**Dança.** Analogia discreta de A ⇌ B, com troca 1:1. Em cada ciclo, as duas escolhas olham o grupo no início do ciclo. Quem a pessoa levou pela mão cruza primeiro. As demais vagas ficam com quem está há mais tempo sem trocar, por isso são pessoas diferentes a cada vez. O improviso usa probabilidades fixas (5% de A para B, 10% de B para A) e semente. Todo começo chega perto de dois terços em A. Depois de descartar 80 ciclos, compara médias, sem prometer contagem fixa, e mostra que a oscilação relativa diminui com mais pessoas.

**Testemunhas.** O modelo trata mão e colher como dois corpos espessos com condução em uma dimensão e resistência de contato, com solução analítica (`js/motores/contato.js`). Parâmetros ilustrativos: pele a 33 °C, objetos a 22 °C, efusividades 1200 (pele), 7000 (metal) e 400 (madeira) J·m⁻²·K⁻¹·s⁻½, condutância de contato 1000 W·m⁻²·K⁻¹ e área de 4 cm². A efusividade reúne condutividade, densidade e calor específico, então a condutividade sozinha não decide. Depois do toque, a superfície da madeira fica mais quente que a do metal, e por isso a ordem entre medir e tocar importa.

## Limitações

- O modelo térmico supõe corpos espessos. Uma colher fina de verdade aquece depressa e a diferença diminui.
- A ligação entre esfriamento da pele e a fala de Nair é um recurso da peça, não um modelo de percepção.
- Os textos livres não são corrigidos. O app mostra critérios e uma conclusão possível.
- O progresso fica só no navegador usado. Limpar os dados do navegador apaga a visita.
- Quem abre uma sala por link direto não passa pela cortina. Nesse caso vale a preferência de movimento do sistema: com as animações do Windows desligadas, a cena aparece em poses. Dá para trocar em Ajustes.
- A mão de Nair é a mesma nas duas colheres. O caminho das centelhas dentro da colher não é calculado: no metal elas se espalham e na madeira ficam perto, só para dar a ideia.
- Sem conexão, a página só abre se já estiver no cache do navegador. Não há service worker.

## Fontes

- IUPAC Gold Book, [rate of reaction](https://goldbook.iupac.org/terms/view/R05156) e [chemical equilibrium](https://goldbook.iupac.org/terms/view/C01023). **O site bloqueou a leitura automática.** O primeiro verbete foi conferido por um trecho indexado em buscador. O segundo não foi lido nesta sessão, e o texto do app usa a definição usual de igualdade das velocidades. Vale abrir os dois antes de publicar.
- Ho, H.-N.; Jones, L. A. [Contribution of thermal cues to material discrimination and localization](https://pubmed.ncbi.nlm.nih.gov/16617836/). *Perception & Psychophysics*, 68(1), 118–128, 2006. Citação e objetivo conferidos por busca. O PubMed pediu verificação contra robôs, e o resumo completo não foi lido. Nenhum número do app vem do estudo.
- [BNCC, versão final](https://cdn.mec.gov.br/basenacionalcomum.mec.gov.br/images/BNCC_EI_EF_110518_versaofinal_site.pdf), MEC. Textos lidos no PDF oficial. Os vínculos estão em `INTEGRACAO-CENTRAL.md`.

## Licenças e autoria

Textos, peça, desenhos em SVG, coreografia e sons foram feitos para este app. O som é sintetizado com Web Audio. As fontes Cormorant Garamond e Manrope usam a SIL Open Font License 1.1 e foram copiadas de `A-Cor-que-Nao-Existe/assets/fontes`, sem dependência entre os apps. As licenças estão em `assets/fontes/`. Nada foi reaproveitado do Afina.
