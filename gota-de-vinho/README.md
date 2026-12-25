# Dentro de uma Gota de Vinho e outros seis filmes sobre fermentação

Sete filmes interativos de 72 segundos em português do Brasil. Todos os recursos usados durante a reprodução ficam nesta pasta. A aplicação usa JavaScript em módulos, Three.js r174 e Web Audio.

## Abrir no PC

Com a prévia em execução, abra [o filme](http://127.0.0.1:8768/gota-de-vinho/). O servidor escuta somente em 127.0.0.1.

Depois de encerrar a prévia, dê dois cliques em PREVIA.bat. Ele executa previa.py com o Python instalado no PC e serve apenas a pasta da obra. O endereço é o mesmo, inclusive para abrir uma aba pelo seu link. Para parar, use Ctrl+C na janela do servidor.

O navegador precisa receber os módulos por HTTP ou HTTPS. A abertura direta do HTML pelo Explorador pode bloquear a leitura dos módulos.

## Filmes

As abas abrem Vinho, Hidromel, Cachaça, Leite fermentado, Kombucha, Queijo e Pão. Cada uma tem quatro capítulos, legendas, notas científicas e pontos de interesse próprios. A parte final do endereço identifica a aba, por exemplo `#kombucha`. A troca preserva a posição de cada filme em pausa até recarregar a página. As setas percorrem as abas quando o foco está na lista de filmes.

## Processos

O arquivo processos.js reúne a ciência de cada filme. Durante a reprodução, a fórmula, a enzima ou condição e uma legenda de cores acompanham a cena. Nas notas científicas ficam as etapas de produção, a bioquímica, a físico-química, uma conta com controle deslizante e as fontes.

| Filme | O que a cena mostra |
| --- | --- |
| Todos, menos Kombucha | O NAD⁺ recebe elétrons na glicólise, vira NADH e os devolve no fim da via. Dois ATP se formam |
| Cachaça, Leite, Queijo e Pão | Uma molécula de água e a enzima separam a sacarose, a lactose ou a maltose |
| Cachaça | Etanol e água no vapor, perto de um para quatro, e os cortes de cabeça, coração e cauda |
| Leite | Cálcio e fosfato saem das micelas antes de o gel se formar |
| Kombucha | Quatro elétrons do etanol chegam ao O₂, que forma duas moléculas de água |
| Queijo | A quimosina solta a franja de κ-caseína, e as micelas se agregam |

As faixas de temperatura, tempo e pH são típicas e variam com a receita. As contas são aproximações didáticas, com as hipóteses escritas abaixo de cada uma.

## Assistir e explorar

Em Assistir, arrastar gira a câmera e mantém a reprodução. A roda do mouse sobre a cena, a pinça ou as teclas de zoom pausam o filme. Ao retomar, a câmera volta gradualmente ao enquadramento dirigido. Use o botão Recentrar ou a tecla R para desfazer o ajuste sem iniciar a reprodução.

A narração das legendas começa junto com o filme. O microfone ou a tecla N a desliga, e a escolha fica guardada. A trilha fica desativada até o toque no alto-falante ou a tecla M, e abaixa enquanto a voz fala. Os botões da linha do tempo dão acesso aos capítulos. A barra aceita busca mesmo com o filme pausado. No computador, ao apontar o mouse, aparecem tempo e capítulo. Com a animação completa, aparece também uma miniatura do trecho, escolhida entre 20 quadros. Não é uma amostra exata daquele segundo. O tempo do vídeo fica congelado durante a inspeção. Ao retomar, a órbita volta à posição de câmera do filme em 720 ms. O filme inicia com animação completa e guarda a preferência local de movimento. A opção de movimento reduzido elimina essa animação e substitui a viagem por planos fixos.

| Ação | Comando |
| --- | --- |
| Iniciar, pausar ou continuar | Espaço ou K |
| Escolher capítulo | 1 a 4 |
| Voltar ou avançar | ← ou → em passos de 5 segundos, de 1 segundo com foco na barra |
| Alternar o modo | E |
| Girar em Explorar | Arraste com um dedo ou mouse. Em Explorar, use também as setas |
| Mudar a distância | Pinça, roda, + ou − |
| Recentrar | R |
| Mostrar ou ocultar controles | H |
| Trilha, narração, legendas ou tela cheia | M, N, C ou F |
| Fechar detalhe ou sair da exploração | Esc |

Em telas pequenas, a gota dourada no canto superior esquerdo abre as notas científicas. Elas também estão nos ajustes.

Se o navegador perder o contexto WebGL 2, a reprodução continua com uma versão do mesmo filme pré-renderizada a 30 quadros por segundo para Vinho e 24 para as demais abas. Quando o contexto volta, a cena retoma o 3D no instante atual. A órbita precisa do motor 3D. O botão “Tentar novamente em 3D” recarrega a página no mesmo instante, em pausa.

Só na ausência do 3D e com movimento completo o app solicita o arquivo WebM da orientação atual (cerca de 4,4 a 6 MB para as novas abas e até 11,4 MB para Vinho). Enquanto carrega, se o navegador não aceitar VP8 ou com movimento reduzido, ficam disponíveis 20 quadros em cada orientação. As legendas, a trilha opcional e a busca usam o mesmo relógio em todas as versões.

## Estrutura e hospedagem futura

O conjunto estático é formado por index.html, estilo.css, app.js, colecao.js, conteudo.js, processos.js, motor.js, trilha.js, narracao.js, cantina.webp, gota.svg e as pastas cenas, narracao, quadros e vendor. Os caminhos são relativos. Para hospedar em um subdiretório, mantenha essa estrutura. A pasta validacao, este guia e o iniciador do Windows são dispensáveis na hospedagem. A aplicação dispensa instalação, serviços externos e compilação.

O relógio deriva de performance.now(). Uma busca repõe o estado de câmera, a fase de cada partícula, o broto e o esquema a partir do instante pedido. Um único WebGLRenderer compõe o ambiente, os objetos e as transições. Durante a transição, os dois grupos visíveis são alinhados no espaço da câmera e compostos no mesmo passe. Fora dela, o motor desenha só o capítulo em exibição. Os capítulos seguintes entram por importação dinâmica. Ao trocar de aba, o motor libera as geometrias, os materiais e as texturas do filme anterior.

Auto começa em Baixa com tela de toque principal, até quatro processadores lógicos ou pouca memória reportada pelo navegador. Em outros aparelhos, Auto reduz a qualidade se a reprodução ficar lenta. Os limites da área de desenho são 575 mil pixels em Baixa e 2,45 milhões em Alta. A primeira reduz a quantidade de partículas e reflexos, omite a segunda face do cristal e limita a densidade a um pixel por pixel CSS.

## Narração

Cada legenda tem um MP3 em narracao, com a mesma voz da marcha dos cátions (pt-BR-AntonioNeural). O arquivo narracao/tempos.js guarda o início e o fim de cada legenda, ajustados à fala em até 0,75 segundo. O gerador usa os certificados do sistema, porque alguns antivírus inspecionam a conexão com um certificado próprio. Depois de mudar uma legenda, gere de novo todos os filmes ou só os indicados. É preciso ter internet, Node.js e o pacote edge-tts.

```powershell
python narracao/gerar.py
python narracao/gerar.py queijo pao
```

O gerador busca, em cada filme, o ritmo mais calmo em que todas as falas cabem nos 72 segundos. A reprodução só usa os arquivos locais.

## Conferência

As imagens na pasta validacao foram capturadas no Chrome. O arquivo desempenho.json registra as medições por requestAnimationFrame, incluindo os intervalos longos e a resolução do canvas. A contagem mede o ritmo dos quadros entregues pelo navegador. O teste em modo móvel usa a GPU do PC.

Para repetir os testes de desenvolvimento, use Node.js com Playwright disponível no caminho de módulos e Chrome instalado. Execute na pasta da obra.

```powershell
node validacao/testar.cjs
node validacao/testar.cjs --medir
```

Para testar a passagem entre escalas em todos os filmes, use `node validacao/colecao.cjs --medir`. O teste amostra 1,6 segundo de cada uma das quatro transições depois do carregamento, em janela de 1280 × 720. O arquivo validacao/colecao/transicoes.json inclui a resolução interna, o renderizador e a quantidade média de atualizações da animação por segundo em cada trecho. O modo Baixa limita os pixels internos, mantendo textos e comandos na resolução da tela.

O teste `node validacao/revisao.cjs` verifica o enquadramento em seis tamanhos, os marcadores nas transições, a miniatura e os controles ocultos. Suas imagens de diagnóstico ficam no diretório temporário.

O teste `node validacao/colecao.cjs` percorre as sete abas em tamanho de desktop e celular, testa o zoom, a pausa, a rotação, a troca rápida e a reprodução sem WebGL. Gera capturas em validacao/colecao.

O primeiro comando substitui as capturas de validação. O segundo atualiza desempenho.json. O teste responde às solicitações do navegador com arquivos locais em um subdiretório. A prévia interativa também foi aberta via HTTP no navegador integrado.

Após modificar a animação, execute `node validacao/gerar-filme.cjs` para renovar os dois vídeos do vinho. Para as outras seis abas, use a opção `--todos` ou indique nomes como `queijo pao`. Os arquivos são gravados em quadros. O gerador usa o motor do projeto e o codificador VP8 do Chrome, sem incluir interface, textos ou som nos arquivos.

## Arte, ciência e créditos

A cena da cantina usa um fundo original gerado por IA. A taça, o líquido, a gota, as células, as moléculas e as bolhas usam geometrias e materiais programados para o filme. O mapa de grânulos celulares foi calculado previamente. As ondas, a óptica, as mudanças de escala e o brotamento são representações artísticas. “Âmbar suspenso” é uma partitura original sintetizada no navegador.

As referências de óptica, microscopia, biologia celular, fermentação e efervescência estão nas notas científicas do filme. Os arquivos de licença acompanham Three.js (MIT), Cormorant Garamond e Manrope (OFL) em vendor.
