# Ciência em Cena

Exposição interativa de ciência através da arte, para o Ensino Médio, com uma visita guiada que também serve ao 7º ano. São três salas jogáveis num só app:

| Sala | Pergunta | O que a arte mostra |
|---|---|---|
| Partitura da Reação | Se duas reações produzem a mesma quantidade no final, elas foram igualmente rápidas? | O espaço entre as notas revela a rapidez que o total final esconde |
| Dança do Equilíbrio | Como as quantidades podem ficar constantes se as transformações continuam? | A travessia e a troca de figurino revelam as trocas que a contagem esconde |
| As Testemunhas do Frio | A colher de metal parece mais fria. Isso prova que ela está a uma temperatura mais baixa? | O conflito separa sensação, medida e explicação |

No fim há um epílogo curto e um caderno para copiar ou imprimir.

## Abrir

O app é estático: HTML, CSS e JavaScript modular, sem etapa de compilação, sem dependências e sem CDN. Módulos JavaScript não abrem por `file://`, então use um servidor local:

```powershell
node tests/servidor.mjs
```

Depois abra <http://127.0.0.1:4317/>. Qualquer servidor estático serve, inclusive o GitHub Pages.

Links diretos: `#/partitura`, `#/danca`, `#/teatro`, `#/epilogo`, `#/caderno`, `#/sobre`.

## Como as salas ensinam

1. **Palpite.** Antes de ouvir, ensaiar ou medir, a pessoa diz o que espera. O app guarda e devolve o palpite depois da observação, sem nota.
2. **Passos.** Cada parte mostra só o próximo passo, e a lâmpada da parte acende quando todos são feitos.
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
| Fundo e foyer | passar o mouse | cordas, seda e calor reagem; os portais têm profundidade |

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

Com `--fotos`, o mesmo teste refaz as imagens de `capturas/`. `node tests/capa.mjs` refaz `capa.jpg`.

### O que foi executado em 20/12/2026

- **Motores: 42 testes, todos passaram.** Contagem, ordem e instante das notas, taxas médias, pausa e retomada (também com o relógio do som adiantado ou atrasado em relação à tela), repetição, finais fixos do editor, conservação do total de bailarinos, passagem criada e desfeita à mão, semente do improviso, modelo térmico e regras do veredito.
- **Navegador: 88 verificações, todas passaram em duas rodadas seguidas**, em Chrome sem janela no Windows. As três salas foram jogadas até o fim em 1440 × 900, com mouse e teclado, e em 390 × 844, com eventos de toque. Os arrastes e o toque longo usam ponteiro real do navegador.
- **O celular foi emulado.** Nenhum aparelho físico foi usado.
- **O som foi conferido pelo agendamento**: quais notas, quantas e quando, e se algo continua soando ao sair da sala. Ninguém avaliou de ouvido o timbre ou o volume.
- Não houve teste com leitor de tela, com Firefox ou Safari, nem com alunos. A duração de 6 a 8 minutos por sala é uma estimativa.

## Estrutura

```
index.html            casca da página
css/                  base, foyer, salas
js/app.js             rotas, cabeçalho, ajustes, entrada e saída das salas
js/dados/             séries, coreografias, parâmetros do modelo e texto da peça
js/motores/           cálculo puro, sem tela: partitura, dança, contato, veredito
js/nucleo/            relógio, áudio, gestos, luz viva, progresso, acessibilidade, DOM
js/cenas/             foyer, salas, epílogo, caderno, sobre e desenhos
tests/                testes dos motores, navegador, servidor local, capa
capturas/             imagens reais do app em execução
INTEGRACAO-CENTRAL.md sugestões para a Central (nada foi aplicado)
```

Cada sala tem um único relógio (`js/nucleo/relogio.js`). Cursor, notas, bailarinos e gráficos leem a mesma posição. O áudio é agendado com 0,12 s de antecipação no relógio da placa de som e cancelado em toda pausa, salto ou saída.

## Direção visual

O app é um teatro com as luzes da casa apagadas. Cada sala tem a cor de um refletor: âmbar na Partitura, rosa na Dança e azul-gelo nas Testemunhas. A cor fica em `--gel`, no alto de `css/base.css`, e tinge menu, botões, campos e a luz do ambiente. No menu, a lâmpada ao lado de cada sala acende quando a sala é concluída. Figuras, molduras e poeira são SVG e canvas (`js/cenas/figuras.js` e `js/cenas/luz.js`), sem imagens.

Os cenários são pintados na placa de vídeo, em WebGL, sem biblioteca: `js/cenas/quadros.js` tem os quadros (cordas de luz, véus de seda, calor se dissolvendo no frio, o encontro dos três no epílogo, os fachos e o veludo do foyer) e `js/nucleo/luz-viva.js` os desenha. Eles são cenário, não dado nem modelo. O quadro de cada porta é o mesmo que fica atrás da sala, e o corte de uma para a outra usa a View Transitions API.

- **Enquanto a cena toca**, o painel escurece e o quadro do fundo acende a cada nota. O painel volta quando o mouse ou o foco chega nele.
- **Com movimento reduzido**, cada quadro vira uma imagem parada. No foyer, um botão permite ligar as animações.
- **Em placa de vídeo lenta**, a resolução cai e, se não bastar, o quadro para.
- **Sem WebGL**, fica o fundo em CSS. **Sem View Transitions**, a troca de sala é direta.

A cortina do foyer se abre uma vez por sessão do navegador. Qualquer gesto apressa a abertura. Ela não bloqueia cliques e não aparece com movimento reduzido.

## Decisões científicas

**Partitura.** As séries são simuladas: A = 0, 4, 7, 9, 10 mmol e B = 0, 1, 3, 6, 10 mmol em 0, 5, 10, 15 e 20 s. Uma nota marca cada passagem por mais 1 mmol. O instante vem de interpolação linear e aparece como nota vazada quando não coincide com um ponto dado. Uma nota na fronteira de dois trechos pertence ao que termina nela. Altura e timbre só identificam a série. A grandeza é a taxa média de aparecimento de P, em mmol/s, e não a velocidade da reação normalizada pela estequiometria. No editor, o exemplo tem só os pontos de 0, 5, 15 e 20 s, para deixar dois pontos móveis.

**Dança.** Analogia discreta de A ⇌ B, com troca 1:1. Em cada ciclo, as duas escolhas olham o grupo no início do ciclo. Quem a pessoa levou pela mão cruza primeiro. As demais vagas ficam com quem está há mais tempo sem trocar, por isso são pessoas diferentes a cada vez. O improviso usa probabilidades fixas (5% de A para B, 10% de B para A) e semente. Todo começo chega perto de dois terços em A. Depois de descartar 80 ciclos, compara médias, sem prometer contagem fixa, e mostra que a oscilação relativa diminui com mais pessoas.

**Testemunhas.** O modelo trata mão e colher como dois corpos espessos com condução em uma dimensão e resistência de contato, com solução analítica (`js/motores/contato.js`). Parâmetros ilustrativos: pele a 33 °C, objetos a 22 °C, efusividades 1200 (pele), 7000 (metal) e 400 (madeira) J·m⁻²·K⁻¹·s⁻½, condutância de contato 1000 W·m⁻²·K⁻¹ e área de 4 cm². A efusividade reúne condutividade, densidade e calor específico, então a condutividade sozinha não decide. Depois do toque, a superfície da madeira fica mais quente que a do metal, e por isso a ordem entre medir e tocar importa.

## Limitações

- O modelo térmico supõe corpos espessos. Uma colher fina de verdade aquece depressa e a diferença diminui.
- A ligação entre esfriamento da pele e a fala de Nair é um recurso da peça, não um modelo de percepção.
- Os textos livres não são corrigidos. O app mostra critérios e uma conclusão possível.
- O progresso fica só no navegador usado. Limpar os dados do navegador apaga a visita.
- O app respeita a preferência de movimento do sistema. Se o Windows estiver com animações desligadas, a dança aparece em poses, não em movimento contínuo. Dá para trocar em Ajustes.
- Sem conexão, a página só abre se já estiver no cache do navegador. Não há service worker.

## Fontes

- IUPAC Gold Book, [rate of reaction](https://goldbook.iupac.org/terms/view/R05156) e [chemical equilibrium](https://goldbook.iupac.org/terms/view/C01023). **O site bloqueou a leitura automática.** O primeiro verbete foi conferido por um trecho indexado em buscador. O segundo não foi lido nesta sessão, e o texto do app usa a definição usual de igualdade das velocidades. Vale abrir os dois antes de publicar.
- Ho, H.-N.; Jones, L. A. [Contribution of thermal cues to material discrimination and localization](https://pubmed.ncbi.nlm.nih.gov/16617836/). *Perception & Psychophysics*, 68(1), 118–128, 2006. Citação e objetivo conferidos por busca. O PubMed pediu verificação contra robôs, e o resumo completo não foi lido. Nenhum número do app vem do estudo.
- [BNCC, versão final](https://cdn.mec.gov.br/basenacionalcomum.mec.gov.br/images/BNCC_EI_EF_110518_versaofinal_site.pdf), MEC. Textos lidos no PDF oficial. Os vínculos estão em `INTEGRACAO-CENTRAL.md`.

## Licenças e autoria

Textos, peça, desenhos em SVG, coreografia e sons foram feitos para este app. O som é sintetizado com Web Audio. As fontes Cormorant Garamond e Manrope usam a SIL Open Font License 1.1 e foram copiadas de `A-Cor-que-Nao-Existe/assets/fontes`, sem dependência entre os apps. As licenças estão em `assets/fontes/`. Nada foi reaproveitado do Afina.
