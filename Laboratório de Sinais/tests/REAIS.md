# Testes com gravações reais

Foram usados cinco vídeos publicados com licença aberta e dois áudios independentes. Os originais e as cópias de teste ficaram em pasta temporária fora do site. Não foram enviados ao servidor nem incorporados às demos. As variantes com ruído, atraso, obstrução, rotação ou pouca luz são alterações controladas de gravações reais. Não são outras sessões de gravação.

Chrome 159.0.8154.58 no Windows, desktop 1440 × 950 e amostra emulada de 390 × 844. O Chrome de teste recebeu os arquivos estáticos do disco via Playwright, com importação local pelo campo de arquivo da aplicação. O tráfego HTTP observado nesses fluxos se restringiu a GET da origem local. A restrição do processo de teste ao loopback continua descrita no [README](../README.md).

## O que mudou

[Registro inicial](real-before.json) e [registro após as correções](real-results.json). A rodada final registra 37 situações, incluindo repetições, variantes do mesmo clipe e revisão manual. O registro inicial tem menos casos. Só as linhas comuns são comparáveis e os dois ensaios não são conjuntos independentes.

| Condição | Resultado inicial | Após a correção |
|---|---|---|
| Digitação, primeiros 30 s do original | 0 candidatos acústicos e 175 alterações visuais | 58 candidatos e 19 picos visuais |
| Recorte de 8 s, começando em 8 s | 0 candidatos | 23 candidatos, 9 picos de movimento |
| Mesmo recorte, −24 dB | 0 candidatos | 23 candidatos, aviso de volume baixo |
| Estéreo com canais opostos | Média nula | Cancelamento indicado e 23 candidatos usando o primeiro canal |
| Áudio zerado ou coberto por ruído | 0 | 0, inconclusivo |
| Sobrecarga artificial de +56 dB | Sem linha de base | Aviso de possível saturação, 0 candidatos |
| Remoção da faixa de áudio | Aviso | Aviso preservado, sem medição de som |
| Título em inglês girado em cerca de 4° | CER 2/9, WER 1/3 | Rotação de −4° registrada, CER 0/9 e WER 0/3 |
| Tela filmada em perspectiva, duas linhas, 56,994 s | CER 4/18, WER 3/4 no recorte simples | Rotação de −10° registrada, CER 0/18 e WER 0/4. Quatro cantos também funcionaram. |
| Texto com 18 px de altura no recorte | Caracteres espúrios | [ilegível] |
| Troca imagem → áudio → comparar | Perda de 15–17 s, reset para 0–60 s e 0–30 s | Intervalo e idioma English preservados |
| Movimento interrompido por perda de região | Evento aberto podia se estender ao último quadro do trecho | Encerramento no último quadro anterior à perda, sem duração determinada |

O gatilho acústico agora depende do pico, do piso de ruído, da média recente e de um limite mínimo numérico. A forma de onda usa a amplitude do trecho na escala visual. Nenhum ganho é aplicado ao arquivo. Picos visuais usam máximos locais, mediana e desvio absoluto mediano para evitar criar eventos só porque passou um intervalo fixo. A frequência de um pico insuficiente fica indeterminada em vez de aparecer como 0 Hz. A mediana temporal de uma quantidade par de intervalos usa os dois valores centrais.

O teste de atraso de 450 ms teve 4 dos 9 picos visuais sem ataque correspondente, contra 2 no recorte sem atraso. O método não estima a latência nem prova sincronia pelos pares. Um corte altera a distribuição do som e os limiares. Os 23 sinais candidatos não permitem contar teclas com exatidão. A gravação IBM M2 produziu 27 candidatos, sem gabarito de impactos. Na demo controlada mantiveram-se 24 acertos, uma perda e um falso positivo.

## Outras verificações

- **Som do Carro** — O áudio de motor M70 teve 6 e 9 picos em A e B, intervalos medianos de 0,44 e 0,15 s. No vídeo vertical do motor Stirling, foram 5 e 6 picos e medianas de 0,68 e 0,70 s. O Stirling é um controle mecânico. Os dados medem a gravação e não validam identificação de falhas.
- **Escrita** — O título PT-BR em três linhas do vídeo WikiConecta, quadro 10,976 s, teve CER 0/58 e WER 0/10, inclusive na viewport móvel. O título inglês frontal teve CER 0/9 e WER 0/3 e continuou legível após escurecimento. A obstrução e o desfoque forte produziram [ilegível]. O alinhamento opcional mede projeção dos pixels, sem consultar o gabarito. Os exemplos contêm texto impresso, letreiros ou telas. Manuscrito real continua sem validação. Critério de NFC, caixa, linhas e pontuação conforme README.
- **Reflexos** — Recorte de 135 × 58 px nos óculos, com 9 pixels próximos do máximo de algum canal. A checagem se restringe às medidas.
- **Leitura Labial** — A apresentação publicada pelo próprio autor foi usada para testar a reprodução isolada e a seleção de trechos. Não houve treinamento, sugestão automática, transcrição ou comparação de acurácia de fala. Não se presume autorização adicional para treinar modelos.
- **Expressões Faciais** — A região fixa da boca mudou de posição. No trecho de 15 a 18 s o evento parcial foi encerrado em 15,671 s. O teste de três segundos teve 72 quadros originais, 12 na variante de 4 quadros/s e 22 na variante de intervalos variáveis. As durações ficaram indeterminadas. O rastreio pode se perder cedo e deve ser revisto no original.
- **Emoções e Verdade ou Mentira** — Conferidos os fluxos de registro “Não sei” e afirmação sem fonte. Nenhum juízo sobre o falante. Essas verificações exercitam os controles humanos.
- **Formatos** — WebM VP8/Vorbis e VP9/Opus, Ogg Vorbis, MP4 H.264/AAC, MOV com PCM. O MP4 com matriz de rotação de 90° foi decodificado em 406 × 720. Na primeira tentativa o FFmpeg ignorou uma tag de rotação. O gerador passou a definir a matriz e o teste verifica as dimensões. A análise de faixas não garante reprodução nativa de toda combinação de codecs.

## Amostras e créditos

| Arquivo temporário | Fonte e autoria | Licença |
|---|---|---|
| typing.webm | [Speed typing with dvorak](https://commons.wikimedia.org/wiki/File:Speed_typing_with_dvorak.webm), Enteryourname0000 | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| ibm.ogg | [IBM M2 sound](https://commons.wikimedia.org/wiki/File:IBM_M2_sound.ogg), Anonimski | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| motor.ogg | [M70](https://commons.wikimedia.org/wiki/File:M70.ogg), Johannes Maximilian | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| vertical.webm | [Stirling engine](https://commons.wikimedia.org/wiki/File:Stirling_engine.webm), 金色黎明 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| talk.webm | [James Alexander – 2025 Board Candidate](https://commons.wikimedia.org/wiki/File:James_Alexander_-_2025_Board_Candidate.webm), Jamesofur, cópia de 360p | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| writer.webm | [Typewriter Wiki](https://commons.wikimedia.org/wiki/File:Typewriter_Wiki.webm), rosatrieu, cópia de 480p | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| br.webm | [Depoimentos WikiConecta – Felipe Lima](https://commons.wikimedia.org/wiki/File:Depoimentos_WikiConecta_-_Felipe_Lima.webm), Wiki Movimento Brasil e equipe creditada na página | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |

## Repetição opcional

Além das ferramentas do README, instale FFmpeg no PATH ou indique o executável em `$env:FFMPEG`. Nesta rodada foi usado o binário 9.0.2 de imageio-ffmpeg 0.8.2. O primeiro script baixa apenas os sete arquivos públicos listados e confere seus hashes. Ele não é chamado pela aplicação ou pelo teste padrão. Recodificações posteriores do Commons podem mudar os hashes. Use uma pasta temporária exclusiva, pois o gerador substitui suas variantes. Execute no diretório do projeto com o servidor ativo ou com a opção FIXTURE do README.

```powershell
$env:REAL = Join-Path $env:TEMP ("sinais-" + [guid]::NewGuid())
node tests/get-fixtures.cjs
node tests/variants.cjs
node tests/real.cjs
```

O teste salva os metadados, resultados e leituras dos exemplos públicos em `real-results.json`. Não use arquivos pessoais em lugar dessas amostras. Os exemplos usados para ajustar a heurística são testes de desenvolvimento. Não há estimativa de desempenho em outras pessoas, aparelhos ou ambientes.
