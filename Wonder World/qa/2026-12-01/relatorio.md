# Relatório de teste do Wonder World

**1 de dezembro de 2026 · Wonder World: Atração Final**

A campanha abriu no navegador integrado do ChatGPT. O teste confirmou o movimento com `W`, a coleta da tocha e do combustível, a travessia do portão, o inventário e a entrada no Capítulo 1. Os pontos que mais afetaram a sessão foram a falha na captura do mouse no navegador integrado, as teclas que perderam a função esperada nos menus e a dificuldade de enxergar o que está à frente mesmo com a tocha acesa.

## Ambiente e cobertura

- Versão local do projeto, com base no commit `d2c5ed3` e as alterações de abertura e interface que já estavam no workspace. Navegador integrado em Windows, WebGL 2, área visível de 667 × 713 px.
- Menu, abertura, movimento inicial, luz-guia, inventário vazio, pausa e retomada foram testados na versão local normal. O botão **Continuar** ficou disponível após voltar ao menu e retomou o prólogo com o objetivo de encontrar a entrada.
- Para testar os itens e obter ângulos comparáveis, uma sessão local instrumentada posicionou o jogador perto da tocha, do carro e do portão. A coleta, o uso da tocha, a travessia e a entrada foram feitos com as teclas normais. As amostras dos Capítulos 2 a 4 usaram pontos de teste. O objetivo do Capítulo 1 permaneceu no HUD dessas amostras.
- A rodada cobriu trechos da campanha e a leitura das legendas e dos avisos de som. Ficaram fora da cobertura o áudio ouvido, o percurso completo sem saltos, o comportamento dos inimigos, os chefes, os quebra-cabeças, o Capítulo 5 e os finais. A comparação gráfica foi visual, sem benchmark de desempenho.

## Jogabilidade e controles

| Prioridade | Achado | Como reproduzir e o que esperar |
| --- | --- | --- |
| Alta · no IAB | **O mouse gira com arrasto, mas o ponteiro não é capturado.** Em dois cliques de teste no cenário ocorreram dois eventos de erro de captura e nenhum evento de captura bem-sucedida. O giro por arrasto foi pequeno, cerca de 2,4° na horizontal. | Iniciar ou retomar o prólogo e clicar no cenário. O esperado para a câmera em primeira pessoa é girar continuamente sem depender das bordas do painel. O alcance deste achado é o navegador integrado testado. [Cena após o arrasto](prints/07-teste-camera.jpg) |
| Alta | **Tab não percorre o menu e a seta direita não ajusta o brilho.** Depois de fechar o painel inicial, duas pressões de Tab deixaram o foco no corpo da página. Com foco em **Novo jogo**, Tab manteve o foco no botão. Com foco em **Brilho**, a seta direita manteve o valor em 1,00. Ajustar os controles por clique funcionou. | No menu, pressionar Tab para chegar aos botões. Em **Configurações**, focar **Brilho** e pressionar a seta direita. O esperado é avançar o foco e aumentar o valor em 0,05, respectivamente. Os atalhos do jogo interceptam Tab e as setas. [Menu](prints/27-menu-navegacao-tab.jpg) · [Brilho](prints/28-brilho-teclado.jpg) |
| Média | **Uma legenda ou aviso pode consumir o primeiro E ou Esc.** Na coleta da tocha, o aviso de interação já era exibido, mas a coleta só ocorreu depois de novas pressões. No lobby, foi preciso repetir Esc para abrir a pausa. O jogo encaminha ambas as teclas primeiro para fechar textos, inclusive legendas e avisos temporários. | Olhar para um item com a indicação de interação durante uma legenda ambiental e pressionar E. Pressionar Esc durante um aviso. O esperado é que textos temporários permitam coleta e pausa. Documentos com instrução explícita para fechar por E ou Esc têm comportamento próprio. [Tocha com indicação e legenda](prints/09-tocha-interacao.jpg) |

## Iluminação

**Prioridade alta para legibilidade no prólogo.** Com o preset **Desempenho** e brilho e gama em 1,00, a placa da fachada é legível à distância, mas a cerca e o chão quase somem. Junto ao portão, o estado da tocha mudou a dica de “Acenda a tocha para enxergar a trava da cerca” para “A trava do portão está solta”. A tocha também consumiu combustível. A trava continuou difícil de distinguir pela imagem, e o destaque amarelo ficou concentrado no lado direito.

![Portão com a tocha apagada](prints/13-portao-tocha-apagada.jpg)

![Mesmo portão com a tocha acesa](prints/14-portao-tocha-acesa.jpg)

No mesmo enquadramento, a média de nível de cinza no recorte central de 260 × 300 px foi de **5,82 para 5,98** numa escala de 0 a 255. Essa leitura descreve os JPEGs capturados e ajuda a comparar o centro da cena. A tocha acesa precisa revelar o objeto ligado à ação em uma distância de uso típica. [Porta lateral com a tocha acesa](prints/15-entrada-lateral.jpg)

No lobby, mudar de **Desempenho** para **Alto** elevou a resolução interna de **323 × 346** para **667 × 713 px** nas leituras da sessão. Com **Alto** e os valores padrão, piso, batente e parede ainda tinham pouco contraste. Com **brilho 1,40 e gama 0,80**, os limites do corredor apareceram melhor, mas o preto ficou acinzentado. A chama continuou sendo o elemento de maior brilho na direita da tela. [Desempenho](prints/17-lobby-desempenho.jpg) · [Alto](prints/19-lobby-alto.jpg) · [Alto com brilho e gama ajustados](prints/20-lobby-calibrado.jpg)

## Modelos 3D e cenário

- **Prólogo.** A placa da fachada funciona como referência visual. A lanterna azul e as marcas amarelas ajudam a localizar o galpão quando entram no enquadramento, mas as marcas não apareceram na vista frontal do pátio mesmo quando a mensagem confirmou a ativação do guia. O carro muda de silhueta quando a tampa do porta-malas abre. O galão fica pouco legível no interior escuro e a mensagem escrita explica o que foi encontrado. [Fachada](prints/03-prologo-fachada.jpg) · [Guia ativado](prints/05-luz-guia-patio.jpg) · [Porta-malas](prints/10-porta-malas.jpg)
- **Capítulo 1.** A loja tem brinquedos coloridos com silhuetas simples. Eles ocupam a parte alta do enquadramento. Balcões e superfícies amplas dominam o primeiro plano, com pouca separação entre materiais na luz baixa. O auditório se distingue pelo palco, pelos painéis vermelhos e pela placa “TEATRO BODY”. A comparação com a arte da abertura evidencia a diferença de detalhe entre a fachada pintada e a fachada jogável. [Abertura](prints/02-abertura.jpg) · [Loja](prints/21-loja-capitulo-1.jpg) · [Auditório](prints/22-auditorio-capitulo-1.jpg)
- **Capítulos 2 a 4.** Os manequins têm silhueta humana reconhecível, apesar de parte dos modelos se misturar com as paredes. No corredor do Capítulo 3, as grandes superfícies escuras deixam a passagem ao fundo pouco definida. Na cela do Capítulo 4, a porta e as linhas do piso aparecem com a imagem ajustada. As capturas mostram os cenários carregados em pontos isolados. [Manequins](prints/24-manequins-capitulo-2.jpg) · [Corredor](prints/25-corredor-capitulo-3.jpg) · [Cela](prints/26-prisao-capitulo-4.jpg)

## Itens, progressão e interface

1. **Tocha improvisada.** Aproximar e mirar junto à abertura do galpão fez aparecer a indicação. O item entrou no inventário por E e o objetivo mudou para encontrar combustível. O realce amarelo e o guia chamam mais atenção que a silhueta da tocha. A indicação genérica **Aperte E para interagir** deixa o nome do item para depois da coleta. [Tocha no galpão](prints/09-tocha-interacao.jpg)
2. **Combustível.** E abriu o porta-malas com a pista do galão. Depois de fechar o texto, E coletou o item, a carga da tocha passou de 0 para 72 e o objetivo mudou para atravessar a cerca. O inventário mostrou os dois itens com nome e descrição. [Porta-malas](prints/10-porta-malas.jpg) · [Combustível coletado](prints/11-combustivel-coletado.jpg) · [Inventário](prints/12-inventario-dois-itens.jpg)
3. **Portão e entrada lateral.** O portão ficou fechado com a tocha apagada. F acendeu a tocha e E abriu o portão. Segurar W permitiu atravessar e chegar à porta lateral. E mostrou o título do Capítulo 1 e preservou os dois itens. [Portão](prints/14-portao-tocha-acesa.jpg) · [Porta lateral](prints/15-entrada-lateral.jpg) · [Transição](prints/16-transicao-capitulo-1.jpg)
4. **HUD sobreposto · prioridade média.** Em 667 × 713 px, **Modo construção · F2** cobre parte da faixa de fôlego, vidas e os textos que aparecem no canto inferior direito. A interferência aparece desde o aviso inicial dos controles e continua com a faixa de itens preenchida. O esperado é que as barras e as mensagens permaneçam legíveis durante a partida. [Aviso inicial](prints/03-prologo-fachada.jpg) · [Guia](prints/05-luz-guia-patio.jpg) · [HUD após coleta](prints/12-inventario-dois-itens.jpg)

## Índice das capturas

| Trecho | Capturas |
| --- | --- |
| Abertura e primeira sessão | [01 Menu](prints/01-menu.jpg) · [02 Abertura](prints/02-abertura.jpg) · [03 Fachada](prints/03-prologo-fachada.jpg) · [04 Andar](prints/04-prologo-apos-andar.jpg) · [05 Guia](prints/05-luz-guia-patio.jpg) · [06 Inventário vazio](prints/06-inventario-vazio.jpg) · [07 Câmera](prints/07-teste-camera.jpg) · [08 Continuar](prints/08-prologo-continuar.jpg) |
| Itens e entrada | [09 Tocha](prints/09-tocha-interacao.jpg) · [10 Porta-malas](prints/10-porta-malas.jpg) · [11 Combustível](prints/11-combustivel-coletado.jpg) · [12 Inventário](prints/12-inventario-dois-itens.jpg) · [13 Apagada](prints/13-portao-tocha-apagada.jpg) · [14 Acesa](prints/14-portao-tocha-acesa.jpg) · [15 Porta lateral](prints/15-entrada-lateral.jpg) · [16 Capítulo 1](prints/16-transicao-capitulo-1.jpg) |
| Imagem e cenários | [17 Lobby em Desempenho](prints/17-lobby-desempenho.jpg) · [18 Configurações](prints/18-configuracoes.jpg) · [19 Lobby em Alto](prints/19-lobby-alto.jpg) · [20 Lobby ajustado](prints/20-lobby-calibrado.jpg) · [21 Loja](prints/21-loja-capitulo-1.jpg) · [22 Auditório](prints/22-auditorio-capitulo-1.jpg) · [23 Carregamento](prints/23-carregamento-capitulo-2.jpg) · [24 Manequins](prints/24-manequins-capitulo-2.jpg) · [25 Corredor](prints/25-corredor-capitulo-3.jpg) · [26 Cela](prints/26-prisao-capitulo-4.jpg) |
| Navegação por teclado | [27 Tab no menu](prints/27-menu-navegacao-tab.jpg) · [28 Seta no brilho](prints/28-brilho-teclado.jpg) |
