# Afina

Estúdio de prática musical local em PT-BR. Sem conta, telemetria ou dependências remotas. Use Node.js com suporte a módulos ES. A versão testada no Desktop-Beca foi a 24.18.0.

## Iniciar

No PowerShell, na pasta do projeto, execute `node server.mjs`. Abra [Afina](http://127.0.0.1:4187/). Ctrl+C encerra o processo em primeiro plano. Se a porta estiver ocupada, confira qual projeto está rodando. O servidor escuta só em 127.0.0.1. Abrir por file:// não funciona. O navegador requer contexto seguro e permissão explícita para microfone e MIDI. A interface é responsiva. O localhost do celular aponta para o próprio celular. Este servidor não expõe arquivos na rede.

## Primeira sessão

- Início → Aula de piano. Use A, S, D, S, A ou toque Dó4, Ré4, Mi4, Ré4, Dó4. Escolha Demonstrar, Passo a passo, Sozinho ou No tempo. Neste último, espere os quatro pulsos. No celular deslize a barra de controles. Escolha a trilha em Aprender. Piano livre e escalas mantém os exercícios clássicos. O teclado indica letras, notas e o Dó central. O pedal MIDI prolonga o som sem criar um novo ataque. A janela de acorde é de 180 ms no MIDI. No passo a passo, a tela permite montar o acorde tecla por tecla.
- Biblioteca → Break Even → Praticar. Mídia só é lida na seleção. Escolha Trecho para criar outra versão a partir de segundos do original. Use Repetir, início e fim ou marque A e B durante a execução. A barra de espaço alterna a reprodução quando o foco está fora de controles. Shift + roda no roll pausado navega em segundos. O modo leve em Ajustes reduz o redesenho. Para evitar o separador durante uma importação escolha Mix leve.
- Estúdio → Manhã de sol. Experimente piano roll, partitura, cifra e letra. Clique numa cifra, ouça o bloco e o arpejo. Em Janela aberta, abra a peça no Estúdio e experimente as duas pautas. No roll clique numa nota e altere altura ou tempos no editor. Selecione Aplicar. Há desfazer e refazer na sessão e restauração da estimativa da faixa. A guia, a tabela e a pauta usam a revisão. A gravação original continua intacta. Deixe apenas a guia audível para comparar.
- Ouvir música mantém os volumes ao ativar e desativar o microfone. Treino silencioso só silencia a faixa com o microfone ligado. Ouça → repita toca a referência e depois abre a vez do aluno no mesmo trecho. Para praticar com base, zere Voz e Guia. Para ouvir a separação, zere Base e Guia. É possível treinar sem microfone. Não há monitoramento da entrada nos alto-falantes.
- Ajustes → escolher entrada e Testar microfone. Verifique o medidor em repouso e durante o canto. O teste sonoro de atraso estima o retorno pelos alto-falantes. Use o campo manual se o clique for cancelado ou houver ruído. A rota de saída e o perfil Bluetooth são controlados pelo sistema. O app não pode confirmar o perfil. Após mudança de dispositivo, confira novamente o atraso. O Lá4 configurável altera a leitura do afinador sem transpor a música. Extensão confortável usa números MIDI, por exemplo 48 para Dó3 e 72 para Dó5.
- Gravar tentativa requer microfone ativo. Pausar, buscar, sair ou voltar no loop fecha a tentativa. Ouça a voz seca ou a voz com a base, no mesmo tom e velocidade. Salve explicitamente antes de recarregar, exporte a voz ou remova. O contêiner depende de MediaRecorder. Alinhamento da gravação é aproximado. Não há correção de altura ou efeitos. Em Progresso confira modo, mão, trecho, velocidade e tolerância antes de comparar.

## Arquitetura

- `index.html`, `style.css` e `studio.css` contêm a interface. `app.mjs` mantém o piano, Web Audio, entrada, agendamento e importação. `studio.mjs` integra rotas, catálogo, projetos e relatórios. `lessons.mjs` contém exercícios originais, teclado, MIDI e avaliação das aulas. `views.mjs` renderiza SVG e editor. O roll usa Canvas. `capture.mjs` gerencia tentativas. `formats.mjs` trata MIDI e MusicXML.
- O relógio é AudioContext.currentTime. A posição-base é a origem do trecho mais tempo de reprodução multiplicado pela velocidade. A captura subtrai latência estimada, atraso por dispositivo e meia janela antes de converter para tempo-base. A pontuação lê janelas de áudio distintas de 40 ms, independente de requestAnimationFrame. A interface ainda pode perder janelas sob sobrecarga. A análise em lote usa um Worker por vez. Pausa encerra as fontes. O fim do buffer dispara o próximo ciclo. Pode haver uma pequena lacuna de reagendamento entre voltas. O clique é agendado com as fontes. Alterar a velocidade ou o tom pausa e recompõe a partir dos buffers originais.
- `worker.mjs`, `dsp.mjs` e `separate.mjs` usam áudio mono a 22.050 Hz. Arquivos de até 65 MB e 6 min, sujeitos a codecs e memória do navegador. A decodificação pode terminar em segundo plano após cancelar. Recortar limita o processamento depois da decodificação. A velocidade usa reprodução a uma taxa diferente e compensação de altura de −12 log2(velocidade) com sobreposição alinhada. Há artefatos possíveis nos extremos.
- A estimativa de separação é baseada em recorrência espectral, inspirada em REPET-SIM. Não produz stems de estúdio. Coros, instrumentos e melodias repetidas interferem. A edição de oitava é manual. Em Golden foram observadas estimativas Sol4 e Sol2 perto de 41,6 e 42,5 s. Prefira voz isolada ou par sincronizado. A linha clara do roll representa o detector original. Traços baixos indicam leituras incertas. Os pontos da execução mostram amostras avaliadas.
- Detector monofônico por autocorrelação normalizada, interpolação do período, porta de energia e confiança. O cálculo de cents usa a altura contínua. A comparação por correlação com o sinal de saída procura cópias atrasadas da mixagem real e não usa o nome da nota. Eco residual, reverberação ou uníssono quase idêntico ainda podem confundir. Use fones ou turnos se necessário. Voz falada também tem altura. Ataques, oscilação e deslize são indicações heurísticas. Microfone acústico não identifica acordes.
- O percentual ao vivo cobre apenas as amostras válidas. O relatório pondera acertos por cobertura do trecho executado. Duração corresponde ao tempo de amostras avaliáveis, com bordas e incertezas excluídas. Início usa o primeiro ataque estável próximo, quando disponível. Não há avaliação clínica ou de técnica vocal.

## Dados, migração e formatos

O IndexedDB `afina-audio` v1 e o object store `tracks` foram mantidos. Novas tentativas salvas ficam em `afina-takes` v1. As chaves `afina.1.*` no localStorage guardam preferências, atraso por entrada, checkpoint, revisões, metadados, último treino e até 250 resultados. A origem inclui host e porta. Limpar dados do site remove esses itens. Não há cache de áudio analisado em disco. A análise é refeita ao selecionar. Se faltar espaço, exporte antes de sair e remova apenas as cópias dispensáveis. Não apague os originais.

O servidor mantém uma lista permitida de módulos e três referências locais. Break Even usa `Break even.mp4`, What Was I Made For? usa `Billie Elish.mp4` e Golden usa `Golden.mp4`. Ordinary permanece sem arquivo. Nenhum MP4 faz parte da exportação. Não distribua os arquivos sem autorização.

`music.mjs` define Afina v1 com id, origem, versão de análise, revisão, tonalidade, métrica e resolução de 480 ticks por semínima. O mapa tempo contém mudanças de BPM por beat. Eventos usam altura MIDI m, início a e fim b em segundos da faixa, mão, velocidade e trilha quando conhecidas. Cifras e unidades de letra têm tempo t em segundos. A grade de áudio livre é opcional e estimada. A pauta é didática, com limitações em síncopes complexas, ligaduras, grafia enarmônica, armaduras e polifonia. A exibição não desloca as notas gravadas.

- JSON preserva o mapa e edições. A reimportação cria um projeto sintetizado. Para recuperar o som real use a mídia original nesta biblioteca. Não inclui gravações, preferências ou histórico.
- MIDI padrão 0/1 em PPQ importa ataques, duração, velocidade, canal, trilha e mudanças de andamento. Exportação em formato 1. Não preserva letra, digitação, pedal, automação, instrumentos ou mudanças de métrica. Mudança de métrica e SMPTE são recusados. MusicXML é exportação básica de notas e tempo, sem importador, sem garantia de fidelidade editorial. Limite de 2 MB para entrada de projeto e 3.000 eventos.
- Texto cifrado UTF-8 com uma linha por palavra, sílaba ou frase, em ordem de segundos. Não é um parser ChordPro completo. Exemplo original abaixo.

```text
0.50 [C]Vem
1.50 ver
2.50 [G]o sol
```

## Testes e dependências

Não foram adicionadas bibliotecas de produção, fontes, pesos, samples ou serviços. Os gráficos, exercícios e síntese são implementados no projeto. Não se atribui licença às músicas locais. Chrome e Playwright já instalados são ferramentas de teste, sem redistribuição. Defina PLAYWRIGHT_PATH com a pasta local do pacote playwright se não estiver resolvido pelo Node.

Com o servidor ativo, rode um teste por vez em outro PowerShell.

```powershell
node test.mjs
node studio-test.mjs
node pitch-study.mjs
node browser-test.mjs
node studio-browser-test.mjs
node capture-test.cjs
node cue-test.cjs
node bleed-test.cjs
node tracks-test.cjs
```

Os testes de interface usam perfis temporários com sinais e MIDI simulados. Os dois últimos requerem os MP4 locais. O comparativo de pitch usa 720 janelas sintéticas, sem corpus anotado de cantores. Na execução de referência a autocorrelação cobriu as 720 com erro mediano de 0,11 cent e zero erros de oitava. A variante simplificada de diferença normalizada teve mediana de 1,74 cent e 160 erros acima de 1.100 cents. Essa comparação limitada motivou manter o detector atual. Validar separadamente em dispositivos físicos, com voz real, ruído, alto-falante, fones, Bluetooth e teclado MIDI. Os testes digitais não medem latência acústica.

### Medições no Desktop-Beca

Em uma execução do Chrome headless o loadEventEnd ficou em 344 ms. Medindo de Praticar até o fim do processamento, Break Even levou 7,75 s (80 notas), What Was I Made For? 7,04 s (134) e Golden 8,63 s (98). Amostras da memória JS reportada após abrir cada uma foram de aproximadamente 54, 31 e 118 MB. Não representam o pico, os buffers nativos ou o consumo total do navegador. O contexto de teste reportou 44,1 kHz, baseLatency de 10 ms e outputLatency de 0. Esses valores não medem o tempo de ida e volta do microfone.

No buffer de teste o ataque de 1,25 s apareceu em 1,251 s a +3 st, 1,262 s a −1 st, 1,250 s de volta a zero e 1,560 s a 0,80×. A posição da nota permaneceu em 1,25 s. No último caso a altura ficou em 220 Hz. A saída real do dispositivo pode acrescentar atraso. O teste de vazamento usa uma cópia digital atrasada em 68 ms com ganho de 35%. O teste de uníssono usa uma entrada independente com fundamental a 222 Hz e harmônicos. Nenhum desses testes reproduz toda a acústica de um ambiente.
