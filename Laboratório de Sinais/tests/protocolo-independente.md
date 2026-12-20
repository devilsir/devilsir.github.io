# Ensaio independente — critérios fixados antes da inferência

Aplicar tests/criteria.md separadamente a PT-BR e inglês, por recurso. Não ajustar parâmetros nas saídas desta rodada. As amostras usadas para desenvolver a bancada e suas variantes não são um conjunto final. Registrar resultados parciais, sem promover ensaio exploratório a validação independente.

## Áudio e imagem

- Conservar integralmente os limites de fala livre e vocabulário fechado anteriores. Sem evidência de separação de falantes, frases e gravações do treino, a aprovação fica bloqueada. Variedades exigem metadados fornecidos, nunca inferências a partir da voz. Contar no máximo uma vez cada original. Não considerar derivadas como novos falantes ou negativos independentes.
- Áudio isolado, modelo multilíngue Whisper base quantizado, 16 kHz mono, idioma forçado, tarefa de transcrição, decodificação gulosa, sem texto anterior. Recorte final só de áudio. Visual isolado, só recortes sem som ou metadados textuais, CTC guloso sem modelo de linguagem quando houver pesos licenciados compatíveis com o idioma. Sem adaptação ao gabarito.
- Comparar por distância de edição agregada em texto NFC minúsculo, preservando acentos, substituindo pontuação por espaço e condensando espaços. Na fala, ausência de tokens é inconclusiva. CER e WER nas respostas emitidas, também erro contando omissões. Denominadores vazios são N/D. Contar qualquer emissão lexical em controle sem fala como falsa emissão, inclusive uma palavra. Contrastar boca original, ocultada e desfocada sem som. Sem experimento balanceado de vocabulário fechado, nenhum ganho sobre a linha de base é declarado.
- Se a licença, a independência ou os mínimos ficarem sem comprovação, não ativar a combinação, ainda que erros de uma amostra pequena sejam baixos.

## Manuscrito

Candidato inicial é o Tesseract local da bancada, idioma por ou eng explícito, PSM 6, mesmas regras de recorte, alinhamento e abstenção do app. Usar imagens reais com referência humana como teste complementar. Fotografias e páginas escaneadas não satisfazem o requisito de vídeo.

Por idioma exigir no mínimo 20 autores fora do treino, 100 trechos distintos de vídeo de manuscrito real legível de pelo menos 5 caracteres, 20 controles com conteúdo integralmente obstruído ou ausente, papel ou quadro com variação de iluminação, foco, ângulo e oclusão. Nunca contar várias versões do mesmo trecho como independentes. Avaliar transcrição literal NFC, caixa, espaços internos, acentos, pontuação e quebras conforme tests/criteria.md. CER e WER agregados de no máximo 10% nas respostas emitidas, cobertura mínima de 80%, zero leituras em controles sem texto. [ilegível] ou vazio é abstenção. Testar até 100 exemplos do conjunto de teste em ordem de armazenamento sem filtrar por acerto. Não incluir tipografia cursiva como manuscrito. Não completar palavras ou substituir o gabarito pela saída do modelo.
