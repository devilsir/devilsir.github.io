# Ensaios externos de reconhecimento • 19 de dezembro de 2026

Os seis modos automáticos permanecem desativados. A leitura labial excedeu o limite de 25% de erro por palavra, o áudio gerou palavras em silêncio e o manuscrito excedeu o limite de 10% de erro por caractere nos dois idiomas. A avaliação usou gravações e imagens públicas fora das demos de desenvolvimento. Não houve treino local. Não foi possível demonstrar a ausência dos participantes e das frases em todo o pré-treino dos modelos de terceiros. São ensaios externos de candidatos, sem certificação independente. Os resultados também não validam os falantes de uma região ou todos os sotaques.

- [Critérios gerais](criteria.md) e [protocolo desta rodada](protocolo-independente.md), fixados antes de testar as saídas.
- [Contagens e denominadores](independent-results.json). Só os scripts em tests/ usam os pesos de pesquisa. A aplicação mantém a revisão humana e a pré-leitura experimental de impresso.
- Não houve divisão de uma mesma gravação entre treino e teste local. Variantes e recortes de um original não aumentam o número de falantes ou vídeos. As referências de fala dos vídeos foram anotadas pelo assistente por escuta antes da inferência sobre cada novo vídeo. Não houve conferência independente por um anotador humano. Há incerteza em hesitações, abreviações e limites de fala. Uma referência obtida pelo próprio candidato seria circular.

## Resultados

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

### Erros por trecho de vídeo

Cada célula traz o número de edições de palavras dividido pelo número de palavras da referência. A comparação é feita separadamente para cada modalidade. N/D indica abstenção.

| Vídeo | Início–fim (s) | Áudio | Imagem | Desfoque |
|---|---:|---:|---:|---:|
| pt1 | 11,65–20,8 | 5/23 | 15/23 | 19/23 |
| pt2 | 11,65–19,92 | 6/15 | 10/15 | 14/15 |
| en2 | 0–5,32 | 0/14 | 6/14 | 13/14 |
| en2 | 5,32–7,4 | 0/4 | 2/4 | 2/4 |
| en2 | 7,4–9,93 | 0/8 | 6/8 | 8/8 |
| en2 | 9,93–17,4 | 0/16 | 6/16 | 13/16 |
| en3 | 9–14,12 | 0/19 | 3/19 | 6/19 |
| en4 | 8,6–16,1 | 5/18 | 14/18 | 14/18 |

WER conta edições de palavras por palavra de referência. CER conta edições de caracteres por caractere de referência. Inserções podem produzir mais de 100%. Nenhum valor é confiança. Os erros são agregados pelo total de unidades de referência. O JSON traz também resultados contando cada abstenção como omissão. Quando acompanha palavras, o símbolo de vocabulário desconhecido do modelo visual em português entra no cálculo como a sequência unk e conta como erro. Nos dois controles sem fala em português, as saídas foram um e dois símbolos de vocabulário desconhecido, respectivamente. Registramos à parte esses casos sem nenhuma palavra identificada. A tabela apresenta as emissões lexicais. O JSON conserva também a contagem de saídas brutas não vazias e de respostas só com esse símbolo. A distinção não muda a reprovação. Em fala, a comparação ignora caixa e pontuação, mantém acentos e condensa espaços. Uma contração separada por apóstrofo gera dois tokens. Para manuscrito, a comparação é literal após NFC e remoção de espaços externos. As linhas mantêm caixa e pontuação. WER usa separação por espaços em branco.

## Como interpretar

**Áudio isolado.** Selecionamos 200 transcrições distintas por idioma na partição de teste do FLEURS, em ordem de armazenamento, uma gravação por texto. Usamos as referências normalizadas do corpus. Há 2.577,96 s em português e 1.943,86 s em inglês. O exemplo pt/93 tem 37,14 s, acima da janela de 30 s. A entrada foi truncada pelo extrator e a comparação usa a referência completa, penalizando omissões. É fala lida, com uma configuração regional por língua. A separação de falantes do FLEURS não garante separação em relação ao Whisper. A contagem de falantes comprovadamente inéditos é zero. Não há três variedades documentadas em cada idioma. Os vídeos de fala são relatados à parte. Os quatro intervalos do arquivo en2 são trechos disjuntos da mesma pessoa. Os seis trechos em inglês correspondem a três originais, os dois em português a dois originais. Não usar a taxa de FLEURS como estimativa para gravações de celular.

Os controles foram três segundos de zeros, música de abertura, caneta no papel e 50 gravações de cinco segundos do ESC-50. Para cada uma de dez categorias, usamos as cinco primeiras fontes distintas do CSV. Conferência auditiva complementar em cópias reduzidas, sem fala inteligível identificada. As categorias não garantem ausência absoluta de voz ao fundo. O protocolo conta qualquer conteúdo lexical emitido. Para evitar chamar uma descrição sonora de frase falada, também separamos marcações delimitadas por parênteses ou colchetes. Por exemplo, [música] é uma marcação. No silêncio digital houve uma frase de sete palavras em português e uma palavra em inglês. No vídeo com música houve apenas um símbolo musical em português e uma palavra em inglês. Na caneta houve marcações nos dois idiomas. Nos sons ambientes foram 48 marcações e duas palavras sem marcação em português. Em inglês foram 50 marcações. Essas descrições não foram avaliadas como identificação de ruídos. Nenhum filtro posterior foi aplicado para aprovar o modelo.

**Somente imagem.** Usamos recortes manuais de boca de cinco pessoas em cinco vídeos, sem áudio, legendas ou texto de contexto. Os modelos receberam apenas tensores em escala de cinza de 88 × 88, com a intensidade dividida por 255 e normalizada por média 0,421 e desvio 0,165. Reamostragem temporal para 25 Hz exclusivamente na entrada da rede. A contagem de entradas não representa quadros distintos nem serve para medir duração. Decodificação CTC gulosa, sem completar frases. Recorte fixo por trecho, sem o alinhamento automático usado pelos autores. As taxas descrevem esta cadeia local, não o desempenho publicado. No vídeo pt1 há giro de cabeça e passagem da mão. No pt2 há barba e óculos. O conjunto não inclui um estrato lateral independente.

Cada trecho foi repetido com desfoque gaussiano de sigma 6 e com o recorte integralmente preto. Esse último é um controle extremo, diferente de cobrir só os lábios mantendo a face no campo. Os controles de movimento sem fala são escrita com caneta e abertura gráfica sem fala. Não cobrem todos os movimentos faciais sem fala. Não se testou a fusão. Os exercícios de três palavras continuam manuais. Não houve 150 tentativas balanceadas, pares mínimos reais suficientes ou medida de ganho sobre a regra de escolher sempre a mesma classe (1/3). O teste de fala livre não substitui esse experimento.

**Manuscrito.** Primeira linha candidata de cada uma de 100 redações do teste BRESSAY e 100 fotos do teste GNHK, mínimo de cinco caracteres. Para GNHK agrupamos palavras da mesma linha com tipo H, ordenamos pela coordenada horizontal e excluímos marcações ambíguas. Usamos uma margem de seis pixels e respeitamos a rotação EXIF antes de recortar. A primeira execução inglesa, sem orientar as fotos, foi descartada e todas as 100 passaram de novo. Não houve seleção por acerto. Mesmo recortes derivados de polígonos anotados podem incluir partes das linhas vizinhas. BRESSAY usa os recortes de linha do corpus. A decisão de abstenção por tamanho ou sinal e o alinhamento são os da bancada. Os erros refletem também a resolução e o enquadramento.

Duas videoaulas em português mostram escrita manual digital sobre fundo escuro. O teste em inglês mostra caligrafia real em papel quadriculado, com logotipo próximo do texto. A palavra já visível foi avaliada antes do escurecimento final. O logotipo encosta na região do primeiro caractere e pode contaminar a leitura. Os controles são o papel e parte da mão sem texto (uma letra espúria nos dois idiomas) e um recorte totalmente obstruído (abstenção em ambos). As fotos não contam como vídeo. Faltam 100 intervalos independentes de vídeo, 20 controles e comprovação de 20 autores inéditos por idioma.

## Gravações e recortes

Os links remetem à licença de cada original. Nenhuma gravação de terceiros é distribuída aqui. Os intervalos estão em segundos. Coordenadas de recorte em pixels, na ordem x, y, largura, altura.

| Arquivo de teste | Origem e licença | Uso |
|---|---|---|
| en2 | [Bluerasberry](https://commons.wikimedia.org/wiki/File:Vote_Lane_Rasberry_2025_Wikimedia_Foundation_board_election.webm) · CC BY 4.0 | 480p, 0–5,32 / 5,32–7,40 / 7,40–9,93 / 9,93–17,40 |
| en3 | [Jamesofur](https://commons.wikimedia.org/wiki/File:James_Alexander_-_2025_Board_Candidate.webm) · CC BY 4.0 | 480p, 9–14,12 |
| en4 | [Aegis Maelstrom](https://commons.wikimedia.org/wiki/File:WMF_Board_of_Trustees_Elections_2025_-_Candidate_statement_-_Michał_Buczyński.webm) · CC BY-SA 4.0 | 480p, 8,6–16,1 |
| pt1 | [Wiki Movimento Brasil](https://commons.wikimedia.org/wiki/File:Depoimentos_WikiConecta_-_Thais_Morata_1.webm) · CC BY-SA 4.0 | 480p, 11,65–20,80. Música entre 6,6 e 11,55 |
| pt2 | [Wiki Movimento Brasil](https://commons.wikimedia.org/wiki/File:Depoimentos_WikiConecta_-_Rafael_Ghidini_1.webm) · CC BY-SA 4.0 | original, 11,65–19,92 |
| hand | [Peter Unbehauen](https://commons.wikimedia.org/wiki/File:Handwriting_Minuscule_Alphabet.webm) · CC BY 3.0 | 268,6 s, 60/82/1190/638. Caneta entre 5 e 15 s, controle visual entre 5 e 10 s |
| kh | [Khan Academy Brasil](https://commons.wikimedia.org/wiki/File:Palavras_monossílabas,_dissílabas,_trissílabas_e_polissílabas.webm) · CC BY 3.0 | 202 s, 582/88/458/100 |
| kh2 | [Khan Academy Brasil](https://commons.wikimedia.org/wiki/File:Sinais_de_pontuação-_ponto_final,_interrogação,_exclamação,_dois-pontos_e_travessão.webm) · CC BY 3.0 | 202 s, 528/158/566/108 |

## Dependências externas apenas de teste

- [FLEURS](https://huggingface.co/datasets/google/fleurs) de Google, CC BY 4.0, configurações pt_br e en_us, teste em Parquet. [ESC-50](https://github.com/karolpiczak/ESC-50) de Karol J. Piczak e colaboradores, CC BY-NC, [créditos individuais](https://github.com/karolpiczak/ESC-50/blob/master/LICENSE).
- [BRESSAY](https://doi.org/10.5281/zenodo.11637681) de Flor e colaboradores, CC BY 4.0, [espelho](https://huggingface.co/datasets/marcosrezende/bressay). [GNHK](https://github.com/GoodNotes/GNHK-dataset) de GoodNotes, CC BY 4.0, [espelho](https://huggingface.co/datasets/radhakrishnadeshpande/gnhk-pagelevel).
- [Whisper base multilíngue](https://huggingface.co/Xenova/whisper-base) q8 ONNX, 76.908.389 bytes de pesos. Versão convertida com indicação Apache 2.0, [original OpenAI](https://github.com/openai/whisper) MIT. Transformers.js 3.7.3, Apache 2.0, ONNX Runtime Node 1.21.0, MIT. CPU, mono 16 kHz float32, idioma fixo, tarefa transcribe, uma hipótese, até 128 novos tokens, sem texto anterior ou imagem.
- [Auto-AVSR LRS3 int8](https://huggingface.co/eschmechel/auto-avsr-lrs3-vsr-int8-onnx) em inglês, 203.357.712 bytes, uso de pesquisa não comercial conforme ficha. Execução via ONNX Runtime 1.32.0 MIT.
- [VSR-low](https://github.com/JeongHun0716/vsr-low) de Yeo e colaboradores, português, pesos mTEDx + VoxCeleb2 + AVSpeech, 964.573.256 bytes, repositório sob CC BY-NC 4.0. PyTorch 2.16.0, licença BSD. Implementação de avaliação do codificador e projeção CTC em CPU, sem a etapa de busca do decodificador. Sem validação de equivalência numérica ao pipeline dos autores.
- OCR usa o Tesseract do app com por ou eng, PSM 6, em Chrome, com o bloqueio de manuscrito contornado apenas no teste isolado. O site não chama esses scripts.
- Revisões dos arquivos de teste em independent-data.cjs e independent-noise.cjs. Os pesos visuais são conferidos por SHA-256. A revisão do VSR-low é 0114f5f1248a55507c551ed88a69bb978ec9f126. Use os materiais somente em contexto compatível com as respectivas licenças.

## Testes de interface

Chrome 159.0.8154.58 no Windows. O teste de importação local percorreu os oito arquivos no desktop. Nos cinco com fala, conferiu idioma, tempos, alternância entre imagem, áudio e comparação e preservação das anotações. Nos três de escrita conferiu a revisão manual e a troca de idioma. Os testes das demos usaram 1440 × 920 e 390 × 920, com tela móvel emulada. Foi verificado que a interface não requisitou modelos nem recursos externos nessas rotas. Os arquivos foram abertos por seleção local em uma instância isolada do Chrome. Capturas reais dos painéis de [manuscrito](../capturas/validacao-manuscrito.png) e [fala no celular emulado](../capturas/validacao-fala-mobile.png).

## Reprodução

Para verificar o relatório sem baixar mídia, rode `node tests/independent-verify.cjs`. Para os testes da interface, com Chrome e as dependências de desenvolvimento do projeto, execute `$env:FIXTURE=1; node tests/independent-gates.cjs`. Esse modo atende os GET locais direto do disco no Playwright.

Para atualizar as tabelas após uma nova execução completa, use na ordem `node tests/independent-score.mjs --save`, `node tests/independent-verify.cjs` e `node tests/independent-report.cjs`. As explicações e a decisão de habilitar qualquer módulo exigem revisão dos dados e dos critérios. A geração de tabelas não liga recursos.

A reprodução completa requer FFmpeg, Python 3.14, Node, Chrome e uma pasta temporária vazia fora da raiz do servidor, com vários GB livres. A etapa de download é voluntária. Não rode os scripts de pesquisa por meio do site. Primeiro confira os termos de uso. No PowerShell, a partir da raiz do projeto, use

```powershell
$env:VAL = Join-Path $env:TEMP ('sinais-' + [guid]::NewGuid())
New-Item -ItemType Directory $env:VAL
$env:FFMPEG = (Get-Command ffmpeg).Source
$env:FIXTURE = '1'
$env:PYTHONUTF8 = '1'
$env:PYTHONPATH = "$env:VAL\deps"
npm.cmd install --prefix $env:VAL @huggingface/transformers@3.7.3
python -m pip install --target "$env:VAL\deps" numpy==2.5.5 pyarrow==26.0.1 pillow==13.0.0 soundfile==0.14.0 onnxruntime==1.32.0 torch==2.16.0
node tests/independent-data.cjs --download
node tests/independent-noise.cjs
python tests/independent_audio.py
python tests/independent_video.py
$env:RUN_ESC = '1'
python tests/independent_noise.py
python tests/independent_hand.py
node tests/independent-import.cjs
node tests/independent-ocr.cjs
python -B tests/independent_vsr.py
python -B tests/independent_vsr_pt.py
node tests/independent-asr.cjs 200
node tests/independent-score.mjs
```

Para conferir as taxas de vídeo, prepare antes da inferência um arquivo refs.json em VAL com oito strings transcritas dos originais. A ordem é en2 (quatro trechos), pt1, pt2, en3, en4. Os textos completos de terceiros não acompanham a bancada. Uma transcrição independente pode divergir da primeira. O cálculo sobre FLEURS, BRESSAY e GNHK usa as próprias referências desses conjuntos. O relatório registra contagens agregadas. O argumento --save do cálculo substitui o JSON do projeto e só deve ser usado em nova avaliação completa. Os scripts gravam as saídas brutas e mídias em VAL, fora do site. Após a conferência desta rodada, a pasta temporária foi descartada. Para reproduzir, use uma pasta nova. Não reutilize arquivos de resultados com outros modelos ou mídias.
