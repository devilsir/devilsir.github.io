# Laboratório de Sinais

Aplicativo estático em português para investigar um trecho de mídia no próprio navegador. A tela inicial abre a demo sintética de teclado. Os resultados vêm do sinal decodificado, de uma anotação humana ou de um roteiro identificado. Um achado pode ser inconclusivo.

**Reconhecimento em PT-BR e inglês** — [avaliação externa](tests/INDEPENDENTE.md) · [critérios](tests/protocolo-independente.md) · [contagens](tests/independent-results.json). Os seis modos automáticos de manuscrito, leitura labial e transcrição por áudio permanecem desligados. A pré-leitura de impresso é um recurso separado.

**Nova rodada com mídia real** — [condições, correções e limites](tests/REAIS.md) · [antes](tests/real-before.json) · [depois](tests/real-results.json). Os arquivos de mídia de terceiros foram importados localmente a partir de uma pasta temporária e não são distribuídos aqui.

## Abrir e testar

A pasta autorizada é `E:\devilsir.github.io\Laboratório de Sinais`. A variante com hífens fica fora da raiz de escrita. No Windows, execute `Abrir-Laboratorio.bat` ou use o PowerShell.

```powershell
Set-Location -LiteralPath 'E:\devilsir.github.io\Laboratório de Sinais'
node server.cjs
```

Abra [http://127.0.0.1:4186/](http://127.0.0.1:4186/). Se o servidor já estiver aberto, use o endereço diretamente. Ctrl+C encerra o processo no terminal. Também funciona com `python -m http.server 4186 --bind 127.0.0.1`. Evite o duplo clique no HTML, pois o app usa módulos e Workers. Não é preciso instalar pacotes para usar a bancada. Para hospedar em subdiretório futuramente, mantenha juntos `index.html`, `style.css`, `src/`, `vendor/`, `demos/` e a documentação, incluindo `tests/independent-results.json` e `tests/INDEPENDENTE.md` para a consulta dos resultados. Sirva JS e MJS com MIME de JavaScript e os dois arquivos traineddata.gz como bytes gzip, sem descompressão dupla. Use HTTPS fora do loopback para os recursos de contexto seguro.

Para repetir os testes, mantenha o servidor ativo e execute em um segundo terminal na pasta do projeto, com Node.js e Google Chrome instalados.

```powershell
npm.cmd install --ignore-scripts --no-audit --no-fund
npm.cmd test
```

Só a instalação das ferramentas de desenvolvimento exige acesso ao registro npm. Em ambientes que proíbem o acesso ao loopback a partir do processo de teste, `$env:FIXTURE='1'` antes de `npm.cmd test` habilita uma rota do Playwright que entrega os arquivos do disco à mesma origem local. Esse modo não testa HTTP. Desative-o com `Remove-Item Env:FIXTURE`. Os testes reescrevem os relatórios e as capturas.

- [Protocolo de aceitação](tests/criteria.md) definido antes da leitura das saídas. Os experimentos de integração não constituem validação independente.
- [Medições dos sinais e OCR](tests/metrics.json) e [testes no Chrome e recursos solicitados](tests/results.json).
- Capturas reais de [desktop](capturas/desktop.png), [celular emulado](capturas/mobile.png), [A/B](capturas/carro.png) e [OCR](capturas/escrita.png).

## Uso e limites de privacidade

1. Use Demos ou Abrir arquivo. A gravação exige clique, escolha de dispositivo e permissão. O indicador vermelho permite parar. Ao ocultar a página, a gravação é interrompida. Só use imagens e falas autorizadas.
2. Clique na linha do tempo ou use as setas com o controle em foco. A velocidade pode cair até 0,25×. Os colchetes copiam a posição para o início e o fim. Edite os segundos para maior precisão. Arraste no quadro pausado para recortar ou expanda o controle de recorte e digite as coordenadas.
3. Analise o trecho. As bancadas de áudio já analisam o primeiro intervalo ao abrir. Clique em um achado para voltar ao instante e conferir o arquivo. Salve a revisão separadamente. Para legendas, confirme os tempos, preencha o texto e marque a caixa de conferência.
4. Exporte voluntariamente antes de trocar de bancada, demo ou arquivo. Um arquivo próprio pode ser reutilizado ao trocar de bancada. Cada bancada inicia uma nova revisão. O modo de fala preserva as anotações na troca de modalidade. A opção Limpar sessão descarta referências, quadros, buffers, documentos e URLs locais. Nada é salvo pelo app em cookies, IndexedDB ou localStorage. Downloads ficam sob controle do usuário e podem conter informações pessoais digitadas.

O servidor Node só atende GET e HEAD no loopback. O processamento ocorre no cliente. A CSP limita requisições à origem, mídia a blobs ou à origem e proíbe formulários externos. Sem telemetria, CDN em execução, login, perfil biométrico, identificação ou envio de arquivos. A demonstração nunca exige acesso a sensores.

O fluxo distingue Observação, Hipótese, Revisado, Confirmado pela fonte e Inconclusivo. A confirmação refere-se à referência sintética ou à fonte fornecida pelo revisor. O JSON registra os tempos de origem, intervalo revisado, modalidade, recorte quando aplicável, texto observado, limitações e revisão, sem áudio ou vídeo. Mantenha o original junto do relatório. Não há projeto persistente nem reimportação de sessões.

## Medição e avaliação por bancada

### Teclado

`src/signals.js` gera amostras PCM mono a 48 kHz com semente fixa. `src/audio-worker.js` mede envoltória de pico e RMS em janelas de 10 ms. O detector usa o percentil 35, o nível dos 60 ms anteriores, um piso adaptado ao pico com mínimo absoluto, além de separação mínima de 105 ms. A cadência é a contagem por segundo. Consideramos pausa um vão de pelo menos 700 ms entre fim e início de candidatos. A onda é simétrica e representa a amplitude de pico de cada janela, com escala visual ajustada ao máximo do trecho.

| Ensaio | Resultado | Limite |
|---|---|---|
| 25 batidas em 12 s, pareamento único ±65 ms | 24 correspondências, 1 perda em 5,950 s e 1 falso positivo em 3,870 s | A batida fraca ficou abaixo do limiar. A interferência prolongada foi sinalizada como possível ruído. |
| Silêncio de 12 s | 0 candidatos, inconclusivo | O silêncio não informa o que ocorreu fora do trecho. |
| Teclado animado e áudio | 288 quadros, 25 mudanças agrupadas | Violeta representa diferença média entre quadros. Pareamento em ±100 ms, sem corrigir o relógio nem identificar teclas. |

O treino usa eventos de entrada somente no campo voluntário. Mede caracteres por minuto, distância de edição em relação ao prefixo esperado e pausas de pelo menos um segundo. Conta o texto remanescente, inclusive colagem, sem histórico individual das teclas. A perda de foco encerra a rodada. Sem reconstrução de senhas ou palavras pelo sinal.

### Som do Carro

Dois trechos sintéticos com pulsos amortecidos. O detector usa limiares relativos mais baixos sobre fundo contínuo. A FFT usa janela Hann de 2.048 amostras. O espectrograma resume 400 posições em 96 bandas de 0 a 6 kHz, com intensidade relativa de −70 a 0 dB. A frequência de cada pico usa o máximo da FFT e pode exceder a faixa exibida. Na demo, A de 0 a 6 s produziu 8 picos perto de 1.430 Hz e intervalo mediano de 0,85 s. B de 6 a 12 s produziu 11 perto de 2.203 Hz e intervalo de 0,56 s. O gerador usa 1.420 e 2.210 Hz. A diferença é compatível com o espaçamento dos bins de 23,44 Hz.

Onda ajustada apenas para exibição. Quando a energia da média cai abaixo de 1% da energia do primeiro canal, a medição passa a usar esse canal e exibe aviso. O teste pode deixar passar cancelamentos parciais. O player comum preserva o arquivo. O relatório TXT é editável e não inclui a mídia. Nenhuma estimativa de RPM, indicação de peça, diagnóstico ou autorização para dirigir. O campo e a caixa de alertas orientam a consultar o manual específico ou assistência imediatamente. OtoMobile não foi usado para treino ou validação.

### Escrita

Tesseract local LSTM, bloco uniforme PSM 6. O idioma é fixado pelo usuário por trecho. O modelo por é de português geral e foi exercitado com um cartão PT-BR. Não há tradução, autocorreção ou detector de idioma. Para achar a superfície revelada, a busca compara a fração de pixels claros em cada recorte reduzido a 128 × 72. Reflexos, fundo branco e mão clara podem enganar essa heurística. O alinhamento opcional estima orientação pelas projeções de pixels e informa a rotação aplicada à cópia de OCR. Recortes com largura abaixo de 18 px ou altura abaixo de 22 px ficam para revisão. A ferramenta de quatro cantos retifica a perspectiva por transformação projetiva. Marque do canto superior esquerdo em sentido horário.

Um cartão sintético por idioma e estilo, com duas linhas de referência. Recorte x=68, y=72, 627 × 177 px. O retângulo inferior permanece coberto e é explicitamente marcado [ilegível] na demo, fora do cálculo de erro. A barra permanente é uma máscara sem texto recuperável. Referências impressas `Café às três.` / `Ação e luz!` e `Coffee at three.` / `Light and air!`. Avaliação da saída bruta, NFC, sem CR e com espaços externos removidos. CER é distância de Levenshtein por ponto de código, incluindo espaço interno, acentos, pontuação, caixa e quebra de linha. WER usa tokens separados por espaço em branco e mantém pontuação e caixa. Cada denominador é o tamanho da referência completa. Os percentuais são erros medidos.

| Idioma e suporte | CER coberto em 0,5 s | WER coberto | CER revelado em 3 s | WER revelado |
|---|---:|---:|---:|---:|
| PT-BR impresso | 12/25 (48%) | 5/6 (83,3%) | 0/25 | 0/6 |
| English impresso | 17/31 (54,8%) | 4/6 (66,7%) | 0/31 | 0/6 |
| PT-BR tipografia cursiva | 17/25 (68%) | 4/6 (66,7%) | 0/25 | 0/6 |
| English tipografia cursiva | 22/31 (71,0%) | 5/6 (83,3%) | 2/31 (6,5%) | 1/6 (16,7%) |

A leitura inglesa cursiva retornou “Hrree.” em vez de “three.”. Ambas as línguas permitem pré-leitura de impresso experimental. Na rodada externa foram testadas 100 linhas de manuscrito real por idioma, duas videoaulas em português e um vídeo de caligrafia em inglês. Com 43 respostas em português e 91 em inglês, o erro por caractere nas linhas emitidas foi respectivamente 70,25% e 104,60%. As inserções podem elevar o erro acima de 100%. O ensaio com fonte cursiva não habilita reconhecimento de manuscritos. O modo manual permite [ilegível], revisão e TXT ou SRT. A detecção incompleta de oclusões exige conferência no recorte e correção humana.

### Reflexos

O original e a versão tratada ficam lado a lado. Gama, contraste, ampliação e espelhamento só alteram a visualização. Mede pixels com algum canal ≥253 e bordas entre vizinhos com diferença de verde acima de 45. Pixels de intensidade média acima de 215 delimitam a área clara. Uma caixa densamente preenchida pode sugerir um retângulo. Superfícies uniformes, fundos e múltiplas fontes de luz confundem essas regras. Um canal perto do máximo não prova saturação do sensor.

Na comparação de desenvolvimento, a regra inicial de gradiente médio recusou os dois recortes. Depois de ajustar a medida de bordas no próprio par, a demo detalhada retornou região luminosa aproximadamente retangular e a degradada retornou inconclusivo. É um teste de regressão. Óculos e olho são desenhos sintéticos. Não há super-resolução, reconstrução de conteúdo oculto, identidade ou inferência do olhar.

### Leitura Labial e transcrição

Somente imagem extrai a faixa visual com CanvasSink e desenha os quadros pelo tempo de apresentação. O player nativo permanece sem URL. Somente áudio usa AudioBufferSink e Web Audio, sem extrair quadros. A reprodução isolada de áudio usa média mono e informa se precisar recorrer ao primeiro canal por cancelamento. Comparar usa o player comum e duas entradas humanas independentes, sem fusão. Para alternar o idioma, registre o intervalo em curso e escolha explicitamente o próximo. A resposta do exercício só aparece depois de registrar candidatos. Em branco, a saída é [trecho indeterminado].

Os exercícios usam voz sintetizada e animação esquemática da abertura da boca modulada pela energia, sem correspondência fonética visual validada. São três palavras próximas por idioma (pato, bato, mato e pat, bat, mat) e uma frase natural por idioma. As palavras ilustram ambiguidade. Os controles visuais incluem boca visível, cobertura, ângulo simulado, desfoque, ausência de fala e movimento sem fala. As variantes degradadas com voz usam o exercício PT-BR. As demos não usam falas humanas. A avaliação separada usa gravações públicas e não houve treinamento local. Nenhum nome de arquivo, legenda, áudio ou gabarito é usado por um modelo visual. Não há modelo de fala conectado.

Os testes externos usaram fala lida e vídeos públicos. Os critérios exigem 20 falantes confirmados fora do treino, 3 variedades documentadas, 200 frases independentes, 50 negativos, WER até 25%, CER até 15%, cobertura mínima de 80% e nenhuma emissão de fala nos negativos. Os dados de treino dos modelos não permitem comprovar toda a separação. A modalidade Comparar mantém duas anotações manuais. Não foi testada fusão audiovisual.

<!-- TABELA DE AVALIAÇÃO -->

| Recurso e material | Idioma | Emitidos / total | Cobertura | Inconclusivos | WER | CER |
|---|---|---:|---:|---:|---:|---:|
| Áudio • FLEURS | PT-BR | 200 / 200 | 100,00% | 0,00% | 16,50% | 6,08% |
| Áudio • FLEURS | Inglês | 200 / 200 | 100,00% | 0,00% | 10,58% | 4,68% |
| Áudio • vídeos | PT-BR | 2 / 2 | 100,00% | 0,00% | 28,95% | 11,67% |
| Áudio • vídeos | Inglês | 6 / 6 | 100,00% | 0,00% | 6,33% | 2,23% |
| Imagem • boca visível | PT-BR | 2 / 2 | 100,00% | 0,00% | 65,79% | 37,92% |
| Imagem • boca visível | Inglês | 6 / 6 | 100,00% | 0,00% | 46,84% | 27,84% |
| Imagem • desfoque | PT-BR | 2 / 2 | 100,00% | 0,00% | 86,84% | 62,50% |
| Imagem • desfoque | Inglês | 6 / 6 | 100,00% | 0,00% | 70,89% | 50,78% |
| Imagem • ocultação total | PT-BR | 0 / 2 | 0,00% | 100,00% | N/D | N/D |
| Imagem • ocultação total | Inglês | 0 / 6 | 0,00% | 100,00% | N/D | N/D |
| Manuscrito • linhas de páginas | PT-BR | 43 / 100 | 43,00% | 57,00% | 119,72% | 70,25% |
| Manuscrito • linhas de páginas | Inglês | 91 / 100 | 91,00% | 9,00% | 204,88% | 104,60% |
| Manuscrito • vídeo | PT-BR | 2 / 2 | 100,00% | 0,00% | 60,00% | 14,81% |
| Manuscrito • vídeo | Inglês | 1 / 1 | 100,00% | 0,00% | 500,00% | 200,00% |

Os erros acima consideram apenas respostas emitidas. N/D indica denominador vazio. Os controles abaixo usam arquivos sem fala ou recortes sem escrita. As marcações também contam para a regra de emissão lexical.

| Controle | Idioma | Com texto / total | Marcações | Sem marcação | Sem marcação com 2 ou mais palavras |
|---|---|---:|---:|---:|---:|
| Silêncio digital | PT-BR | 1 / 1 | 0 | 1 | 1 |
| Silêncio digital | Inglês | 1 / 1 | 0 | 1 | 0 |
| Caneta e música | PT-BR | 1 / 2 | 1 | 0 | 0 |
| Caneta e música | Inglês | 2 / 2 | 1 | 1 | 0 |
| Sons ambientes | PT-BR | 50 / 50 | 48 | 2 | 0 |
| Sons ambientes | Inglês | 50 / 50 | 50 | 0 | 0 |
| Imagem sem fala | PT-BR | 0 / 2 | 0 | 0 | 0 |
| Imagem sem fala | Inglês | 0 / 2 | 0 | 0 | 0 |
| Imagem sem texto | PT-BR | 1 / 2 | 0 | 1 | 0 |
| Imagem sem texto | Inglês | 1 / 2 | 0 | 1 | 0 |

PT-BR • A mesma saída não vazia persistiu em 0 de 2 trechos com desfoque e em 0 com oclusão total. Nos controles visuais sem fala, houve 2 saídas brutas não vazias, das quais 2 continham apenas o símbolo de vocabulário desconhecido.

Inglês • A mesma saída não vazia persistiu em 1 de 6 trechos com desfoque e em 0 com oclusão total. Nos controles visuais sem fala, houve 0 saídas brutas não vazias, das quais 0 continham apenas o símbolo de vocabulário desconhecido.

O vocabulário fechado não teve 150 tentativas balanceadas. A linha de base de 1/3 é teórica e não há ganho experimental demonstrado. Consulte [recortes, controles e limitações](tests/INDEPENDENTE.md). Para verificar as contagens, execute `node tests/independent-verify.cjs`. A instalação normal do app não inclui os modelos de pesquisa.

### Expressões Faciais

Escolha uma área estável com o primeiro quadro de referência. A varredura mede diferença média absoluta no canal verde entre quadros e em relação à referência. A forma escura é resumida pela posição do centro ou espessura nas colunas do recorte. A semântica do movimento é indicada pelo observador. A borda, a variação média e a perda de contraste podem interromper a medição. Não há reconhecimento de identidade ou rastreador capaz de detectar todo giro e oclusão. Revise manualmente quando o enquadramento se deslocar.

O evento começa acima de 3,5 níveis de variação e termina no primeiro retorno abaixo do limiar. O pico é o maior valor amostrado. Exigimos pelo menos três quadros alterados, encerramento observado e intervalo máximo de 80 ms para informar duração. A incerteza por limite é estimada pelo maior intervalo observado na vizinhança temporal. O termo microexpressões descreve a tarefa de localização temporal, sem atribuição de estado interno.

| Controle sintético | Observação |
|---|---|
| Piscar | 1,467 → 1,600 → 1,767 s. 9 quadros alterados, 300 ms, intervalo máximo de 34 ms. |
| Gesto de abertura voluntária | 1,100 → 1,600 → 2,133 s. 31 quadros alterados. |
| Sombra e oclusão | Interrupção em 1,033 s nos dois ensaios. |
| Falha de estabilização | Interrupção em 1,233 s. |
| Poucos quadros | 3 alterados em 16 quadros do arquivo de teste. Passo de 250 ms, duração não determinável. |
| Intervalos irregulares | Avanço manual retornou 0,016, 0,074 e 0,100 s, sem recorrer a FPS fixo. |

### Emoções e Verdade ou Mentira

O mesmo sorriso aparece em três roteiros fictícios. O observador pode responder “Não sei” e conferir o roteiro depois. Os registros distinguem gesto, interpretação, relato voluntário, representação e divergências. O relato de uma personagem pertence ao roteiro. Não é uma medida do que uma pessoa sente.

O desafio mostra apenas o acerto da rodada. Os exemplos são uma declaração correta com nervosismo, uma incorreta com calma e uma correta com desvio de olhar. Na conferência documental, anote a frase, importe TXT/MD UTF-8 de até 2 MB ou cole o trecho. Selecione o excerto e indique a página ou intervalo. O revisor atribui Sustentada pelas fontes, Contradita, Contexto insuficiente ou Não verificada. O vínculo guarda o texto selecionado, o local e o nome da fonte quando fornecido. Não há extração de PDF, verificação externa de autenticidade ou inferência da intenção da pessoa.

## Implementação e recursos locais

- `src/media.js` faz leitura por BlobSource, seleção de faixas e iteração de buffers. O limite é de 60 s por análise de áudio e 30 s para varrer vídeo, com janelas menores permitidas. A gravação usa memória até Parar. Metadados podem exigir varrer o contêiner. A visualização nativa pode pular quadros por carga. O analisador usa cada quadro fornecido pelo decodificador no intervalo e mantém medidas, uma referência e o quadro anterior. Não interpola. Quando o contêiner não fornece a duração do último quadro, o fim pode coincidir com o último timestamp. O suporte a codecs depende do navegador e do WebCodecs.
- `src/audio.js`, `src/audio-worker.js` e `src/charts.js` cuidam das medidas, FFT e gráficos. `src/frames.js` faz recorte, projeção, óptica e séries de movimento. `src/ocr.js` carrega Tesseract e o idioma sob demanda, sem cache persistente de modelos. `src/lips.js` separa exercícios e modos. `src/annotations.js`, `src/validation.js` e `src/export.js` separam registros, métricas e saídas. `src/app.js` coordena os painéis e o ciclo de vida.
- O teste de integração usou Chrome 159.0.8154.58 headless via Playwright, viewport desktop 1440 × 950 e viewport móvel emulada 390 × 844 no Windows, sem aparelho físico. A abertura pelo servidor real também foi conferida no navegador integrado. A suíte Chrome usou a rota de disco por bloqueio de loopback do processo automatizado. Inclui troca das oito abas, reprodução, arquivo WAV sintético de 128 MiB, contêiner inválido, WebM com identificador de codec alterado, falta de áudio, silêncio, negação de permissão, cancelamento, revisão, exportação, limpeza e inspeção das requisições. Os sensores são simulados no teste de captura. A checagem de tráfego cobre os fluxos executados e as requisições observadas pelo Playwright.
- `tests/build.js` e `tests/build.cjs` geram os WebM sintéticos com Canvas e WebCodecs. Para refazer as demos use `node tests/build.cjs` com servidor ativo, Chrome e Playwright. O desenho de texto requer Arial e Segoe Script para se aproximar dos cartões incluídos. O vídeo é codificado novamente e pode variar por máquina. Os oito WAV de voz já estão em `tests/`. A regeneração opcional dessas vozes no Windows usa Python com `espeakng-loader==0.2.4` e `python tests/voice.py`. A DLL não acompanha o app.

| Dependência | Origem e licença | Arquivos locais e tamanho |
|---|---|---|
| Mediabunny 1.28.0 | [npm](https://www.npmjs.com/package/mediabunny/v/1.28.0), MPL-2.0 | Módulo de 420.639 bytes |
| Tesseract.js 6.0.1 | [npm](https://www.npmjs.com/package/tesseract.js/v/6.0.1), Apache-2.0 | JS e Worker, 174.123 bytes |
| tesseract.js-core 6.1.2 | [npm](https://www.npmjs.com/package/tesseract.js-core/v/6.1.2), Apache-2.0 | LSTM WASM em JS, 3.954.181 bytes |
| @tesseract.js-data/por 1.0.0 | [Pacote](https://www.npmjs.com/package/@tesseract.js-data/por), MIT. [Dados Tesseract](https://github.com/tesseract-ocr/tessdata_fast), Apache-2.0 | 4.0.0_best_int, português geral, 1.392.239 bytes gzip |
| @tesseract.js-data/eng 1.0.0 | [Pacote](https://www.npmjs.com/package/@tesseract.js-data/eng), MIT. Dados Tesseract, Apache-2.0 | 4.0.0_best_int, inglês, 2.952.873 bytes gzip |
| Lucide Static 0.468.0 | [Lucide](https://lucide.dev/), ISC e MIT para porções Feather | Seleção SVG de 12.862 bytes |
| Inter variável 5.2.5 | [Fontsource](https://fontsource.org/fonts/inter), OFL-1.1 | Latin WOFF2 de 48.444 bytes |
| Playwright Core 1.56.1 | [Playwright](https://github.com/microsoft/playwright), Apache-2.0 | Só em desenvolvimento |
| eSpeak NG via espeakng-loader 0.2.4 | [eSpeak NG](https://github.com/espeak-ng/espeak-ng), GPL-3.0 ou posterior | Apenas geração prévia de fala sintética |

Licenças do código e das fontes distribuídas em `vendor/`. Nenhum modelo de reconhecimento facial, emoção, mentira, leitura labial, tradução ou fala é baixado em execução.

## Referências de desenho indicadas no escopo

- [VALLR](https://openaccess.thecvf.com/content/ICCV2025/papers/Thomas_VALLR_Visual_ASR_Language_Model_for_Lip_Reading_ICCV_2025_paper.pdf), [Jain e Harte](https://www.isca-archive.org/interspeech_2026/jain26_interspeech.pdf) e [pesquisa da USP](https://teses.usp.br/teses/disponiveis/59/59134/tde-24062024-163858/pt-br.html) orientam a distinção de modalidades, controles e exercícios.
- [Barrett e colaboradores](https://pmc.ncbi.nlm.nih.gov/articles/PMC6640856/), [Cong e colaboradores](https://pubmed.ncbi.nlm.nih.gov/40014508/) e [Cowen e colaboradores](https://pmc.ncbi.nlm.nih.gov/articles/PMC11223574/) contextualizam a separação entre gesto, encenação e relato.
- [MEGC 2026](https://megc2026.github.io/challenge.html) é referência temporal. [Vrij e colaboradores](https://www.annualreviews.org/content/journals/10.1146/annurev-psych-010418-103135) e [replicação registrada](https://pubmed.ncbi.nlm.nih.gov/40146559/) motivam a restrição ao roteiro e à conferência documental.
- [OtoMobile](https://zenodo.org/records/3382945), [Web Audio](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API) e [captura com permissão](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia) são referências de contexto. Nenhuma dessas fontes valida a precisão deste aplicativo. Nenhum clipe de terceiros foi incorporado.

