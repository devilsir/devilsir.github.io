# Reteste de controles, iluminação e HUD

**Wonder World: Atração Final · 1 de dezembro de 2026**

As correções foram verificadas no navegador integrado do ChatGPT, em Windows e WebGL 2, com área de 667 × 713 px. Usei as capturas do [relatório original](relatorio.md) como referência. Para comparar portão e lobby, repeti o enquadramento com o preset **Desempenho**, brilho e gama em **1,00** e resolução interna de **323 × 346 px**.

## Controles

| Verificação | Antes | Depois |
| --- | --- | --- |
| Câmera | A captura do ponteiro falhou. Um arrasto de 270 px para a direita girou a câmera cerca de 2,4°. | A captura nativa continuou indisponível no IAB e o jogo ativou o arrasto. O mesmo gesto girou a câmera **46,8°**. Nenhum ataque foi disparado pelo arrasto, e um clique curto de cada botão disparou uma vez a ação correspondente. [Antes](prints/07-teste-camera.jpg) · [Depois](reteste/04-camera-arrasto.jpg) |
| Menu e configurações | Tab manteve o foco em **Novo jogo**. A seta direita no brilho manteve o valor em **1,00**. | Tab avançou para o próximo botão habilitado. Ao abrir as configurações, o foco foi para **Volume geral**, Tab avançou para **Efeitos**, e a seta direita alterou o brilho de **1,00** para **1,05**. Esc fechou as configurações e devolveu o foco ao botão que as abriu. [Menu antes](prints/27-menu-navegacao-tab.jpg) · [Menu depois](reteste/01-tab-menu.jpg) · [Brilho antes](prints/28-brilho-teclado.jpg) · [Brilho depois](reteste/02-brilho-teclado.jpg) |
| E e Esc | Legendas e avisos temporários podiam consumir o primeiro toque. | Um E coletou a tocha enquanto a legenda ainda estava visível. Um Esc abriu a pausa durante um aviso. No porta-malas, E e Esc continuaram fechando os textos da janela de leitura. [Antes](prints/09-tocha-interacao.jpg) · [Indicação e legenda no reteste](reteste/06-tocha-hud-e-legenda.jpg) · [Pausa](reteste/05-pausa-com-aviso.jpg) |

## Iluminação

O portão agora tem uma trava visível. O feixe da tocha ilumina o centro da mira. O realce acompanha a trava e a chama ocupa uma área menor da tela. O lobby também ganhou definição no balcão e nas paredes sem ajustes de brilho pelo jogador.

| Tocha acesa antes | Tocha acesa depois |
| --- | --- |
| ![Portão antes da correção](prints/14-portao-tocha-acesa.jpg) | ![Trava iluminada no portão corrigido](reteste/09-portao-tocha-acesa.jpg) |

| Média no recorte central de 260 × 300 px | Antes | Depois |
| --- | ---: | ---: |
| Tocha apagada | 5,82 | 26,54 |
| Tocha acesa | 5,98 | 79,54 |

Os valores são médias em tons de cinza dos JPEGs, na escala de 0 a 255. O recorte fica entre x = 200–459 e y = 200–499 e evita as mensagens do HUD. A luz, o material e a trava participam da diferença observada. [Portão apagado antes](prints/13-portao-tocha-apagada.jpg) · [Portão apagado depois](reteste/08-portao-tocha-apagada.jpg) · [Lobby antes](prints/17-lobby-desempenho.jpg) · [Lobby depois](reteste/12-lobby-desempenho.jpg)

## HUD e progressão

| Antes | Depois |
| --- | --- |
| ![O botão de construção sobrepõe o HUD](prints/03-prologo-fachada.jpg) | ![HUD com barras e avisos em linhas próprias](reteste/03-fachada-hud.jpg) |

- Em 667 × 713 px, os retângulos visíveis do objetivo, aviso de som, legenda, mensagem temporária e barras ficaram dentro da tela e sem interseção. O botão de construção fica no menu e na pausa. F2 continuou abrindo o editor em jogo e Esc devolveu o foco ao cenário. [HUD com indicação de item](reteste/06-tocha-hud-e-legenda.jpg) · [Pausa](reteste/05-pausa-com-aviso.jpg)
- O texto de interação identifica a ação ou o item. A tocha e o combustível entraram no inventário, com carga inicial de 72. F acendeu a tocha. E abriu o portão, W atravessou a passagem e E na porta lateral iniciou o Capítulo 1. [Inventário antes](prints/12-inventario-dois-itens.jpg) · [Inventário depois](reteste/07-inventario-dois-itens.jpg) · [Porta lateral antes](prints/15-entrada-lateral.jpg) · [Porta lateral depois](reteste/10-porta-lateral.jpg) · [Transição](reteste/11-transicao-capitulo-1.jpg)

## Escopo do reteste

Menu, abertura, câmera e os atalhos foram exercitados na versão local normal. Uma sessão local temporária posicionou o jogador nos pontos de comparação e exibiu mensagens de teste para reproduzir o conflito com E e Esc. A progressão foi executada pelos controles do jogo até o início do Capítulo 1. A câmera nativa com ponteiro capturado não pôde ser exercitada no IAB. A compilação de produção passou.
