# A Cor que Não Existe

Três salas interativas sobre luz e cor, com um menu na entrada (`index.html`).

- **Ateliê** (`atelie.html`): uma natureza-morta, cinco lâmpadas e a mesma tinta o tempo todo.
- **Sala dos Prismas** (`prismas.html`): uma mesa de luz com prismas que se arrastam e giram, em sete atos e 32 passos.
- **Galeria Apagada** (`galeria.html`): o jogo. Sete quadros no escuro, cada um à espera de uma luz.

Site estático: HTML, CSS e JavaScript sem dependências, sem build e sem rede externa.

## Abrir

Na raiz do repositório:

```powershell
python -m http.server 8137 --bind 127.0.0.1 --directory E:\devilsir.github.io
```

Depois: <http://127.0.0.1:8137/A-Cor-que-Nao-Existe/>

Na entrada, “Acender a luz” liga os movimentos e “Entrar sem movimento” abre o quadro pronto. A escolha fica salva no navegador e pode ser mudada no topo da página.

Endereços diretos, úteis em aula: `atelie.html?pular` (sem abertura) e `atelie.html?pular&luz=verde&regiao=papoula&comparar`. Os endereços antigos, sem `atelie.html`, são redirecionados.
Luzes: `referencia`, `quente`, `vermelha`, `verde`, `azul`. Regiões: `papoula`, `folha`, `tecido`, `ceramica`.

## Percurso

1. Abertura de 14,2 s: a lâmpada acende e a câmera segue o pincel por mancha, gesto e detalhe. Dá para pausar, pular ou reduzir o movimento.
2. Observar quatro regiões, trocar a luz e fixar a referência ao lado.
3. Afinar a luz, de 400 a 700 nm: o quadro muda durante o arraste, também ao arrastar sobre os gráficos. “Percorrer o espectro” faz isso sozinho.
   Os três gráficos acompanham: luz que chega × quanto reflete = luz que volta.
   “Usar como lanterna” faz a luz escolhida cair só num círculo; o resto do quadro continua sob a branca.
4. Duas previsões, testadas com as duas provas lado a lado.
5. Extra opcional: duas tintas iguais sob uma luz e diferentes sob outra (metamerismo).
6. Apagar a luz.

Não há áudio. Teclado: Tab, setas nas luzes, regiões e marcador, Enter ou espaço nos botões.

## Sala dos Prismas

Cada ato é um passo a passo: um texto curto por vez, e a cena se move para mostrar aquela ideia. “Assistir” avança sozinho; mexer em qualquer controle devolve o comando à pessoa.

| Ato | O que se vê e se mexe |
| --- | --- |
| 1 Rosácea | Quatro prismas em espiral separam as cores cada vez mais; um papel que se afasta mostra por que a distância importa; os reflexos fracos aparecem à parte. Arraste, gire pelo anel ou pela roda do mouse |
| 2 Branco | Separar, alinhar e juntar as cores com quatro prismas; uma placa barra uma cor e a saída deixa de ser branca |
| 3 Refração | Frentes de onda que giram ao entrar no vidro, ângulos, lei de Snell, dispersão, dois vidros e a reflexão total na saída |
| 4 Absorbância e transmitância | Pontos de luz sorteados com a transmitância calculada, contados na entrada e na saída |
| 5 RGB | Três fachos que se somam e os subpixels de uma tela, de perto e de longe |
| 6 RGBA | Alfa (véu) ao lado de um vidro vermelho calculado |
| 7 Doppler | Fonte parada, em movimento entre dois olhos parados e passando diante de um; série de Balmer do hidrogênio na luz de uma estrela |

Endereço direto de um ato: `prismas.html#ato-3`.

- `js/atos.js`: textos e roteiro dos passos. `js/glossario.js`: as explicações das bolinhas “?”, usadas nas duas salas. No texto, `[[id|termo]]` põe a bolinha.
- `js/otica.js`: lei de Snell, Fresnel, reflexão total, dispersão por Sellmeier (coeficientes da SCHOTT para N-BK7 e N-SF10), Beer-Lambert e Doppler relativístico. Nenhuma dispersão foi exagerada. As duas polarizações são levadas separadas de face em face, porque todas as faces têm o mesmo plano de incidência; tirar a média a cada face apagaria luz demais. Também está aqui a colisão: dois vidros não ocupam o mesmo lugar.
- No Doppler, cada onda guarda o lugar, a hora e a cor de quando nasceu, e o olho só muda de cor quando ela chega. Os olhos ficam parados na sala: se andassem com a fonte, não haveria efeito nenhum.
- `js/palco.js`: soma a luz em ponto flutuante com WebGL 2. Sem ele, usa um desenho mais simples em Canvas 2D. Em máquinas lentas, reduz a resolução sozinho e a recupera quando há folga.
- Simplificações: duas dimensões, vidro sem absorção, névoa para o feixe aparecer, pulsos e ondas desacelerados, corantes e vidro vermelho didáticos.

## Galeria Apagada

A pessoa leva a luz até uma fenda na parede. O espectro que entra ali ilumina o quadro, com a mesma conta do ateliê, e o resultado é comparado com a encomenda. Com 80% já dá para entregar; depois vem uma pergunta, respondida no próprio quadro.

| Quadro | O que se faz | Ideia |
| --- | --- | --- |
| 1 A sala escura | Girar dois espelhos | Reflexão; luz branca |
| 2 Só o verde | Pôr um prisma no feixe e escolher a cor na fenda | Dispersão; a tinta não muda |
| 3 Fim de tarde | Escolher dois corantes e as doses | Absorbância e transmitância |
| 4 Fora do arco-íris | Somar vermelho e azul de dois prismas | Magenta não tem comprimento de onda |
| 5 A tela vazia | Achar a luz que separa duas tintas iguais | Metamerismo |
| 6 A lanterna em fuga | Ajustar velocidade e prisma | Doppler e refração |
| 7 Uma luz, três quadros | Repartir um feixe entre três fendas | Tudo junto |

- Cada quadro dá até três marcas: aceso, ajuste fino (95%, sem ver a solução; é a bolinha no medidor) e pergunta.
- Todos ficam abertos desde o início. Endereço direto: `galeria.html#quadro-5`. O progresso fica só no navegador.
- `js/fases.js`: encomendas, física e conferência, sem desenho. A encomenda é calculada da solução guardada em cada fase. `js/quadros.js`: as seis pinturas novas. `js/galeria.js`: a cena.
- Teclado: Tab até os controles, setas no giro, Enter nos botões − e +. Na mesa: arraste, anel ou roda do mouse (com Shift, mais fino). Peças soltas encostam umas nas outras e na parede, sem atravessar.
- Simplificações: a fenda não difrata, a luz dela se espalha por igual no quadro, o vidro não absorve e a semelhança é uma medida do jogo, não um padrão de colorimetria.

## Modelo

`js/modelo-cor.js` faz a conta de 360 a 830 nm, de 1 em 1 nm: luz × reflectância, somada com o observador CIE 1931 de 2°.

| Item | Origem |
| --- | --- |
| Observador CIE 1931 2° | Tabela oficial da CIE, DOI 10.25039/CIE.DS.xvudnb9b |
| Branca de referência | CIE D65, tabela oficial, DOI 10.25039/CIE.DS.hjfjmt59 |
| Quente | Iluminante A, fórmula da CIE |
| Vermelha, verde, azul | Bandas didáticas em 630, 532 e 470 nm |
| Tintas e esmalte | Curvas didáticas, não medidas |
| Tela | sRGB (IEC 61966-2-1), sem adaptação cromática |

- Cada pixel guarda frações de 14 tintas, que somam 1. Trocar a luz só lê essas frações.
- Cada lâmpada tem um fator de dessaturação e um de exposição, aplicados igualmente a todas as superfícies. Eles existem porque as lâmpadas coloridas saem da gama sRGB.
- A luz de uma cor só é um feixe didático com desvio de 8 nm. Durante o arraste o cálculo usa metade da resolução; ao soltar, a resolução inteira.
- Os raios animados são sorteados do modelo: a cor segue o espectro da lâmpada e a volta segue a refletância da região.
- O par do extra vem de `tests/achar-metameros.mjs`: a diferença entre as curvas soma zero em X, Y e Z sob D65.

## Testes

```powershell
node --test tests/modelo.test.mjs tests/otica.test.mjs tests/fases.test.mjs
```

`tests/pintura.html`, aberta no navegador, pinta o quadro, acende as cinco luzes nas quatro regiões e compara os pixels com o modelo.

## Limitações

- Não é instrumento de medição; as cores dependem da tela.
- O brilho entre lâmpadas diferentes não é comparável. Compare regiões sob a mesma luz.
- Não simula adaptação do olho, brilho especular, fluorescência nem reflexos entre objetos.
- Testado no Chrome, com celular emulado. Falta conferir em Safari, Firefox e aparelhos reais.
- Pede navegador de 2023 em diante (`:has()` e `color-mix()`).

## Créditos e licenças

- Dados da CIE em `js/dados-cie.js`: CC BY-SA 4.0. Valores inalterados, só reformatados.
- Fontes Cormorant Garamond e Manrope: SIL OFL, textos em `assets/fontes/`.
- Pintura, capa e código: originais deste projeto.
