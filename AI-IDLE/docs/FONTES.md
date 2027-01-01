# Fontes e verificação

Conferência feita em 31/12/2026. Cada item do jogo traz `src` (fonte) e `chk` (como foi verificado):

- **pagina**: lido na página oficial nesta data.
- **imprensa**: a página oficial recusou leitura automática ou não informava o dado; o fato foi confirmado em cobertura jornalística.
- **busca**: fato e data conferidos em resumo de busca da própria fonte indicada, sem leitura integral da página.
- **geral**: conhecimento geral; a página não foi reconferida.

O que vem da fonte: nome, data, tipo de acesso, licença e parâmetros divulgados. O que é **simulado**: notas por domínio, preços e velocidades de modelos sem preço público lido, além de todos os efeitos econômicos.

## Acontecimentos fornecidos no pedido

| Item | Situação |
|---|---|
| ONU, 28/02/2026: condenação da escalada EUA–Israel–Irã | Página da ONU devolveu conteúdo vazio à leitura automática. Confirmado por UN News, PBS, Al Jazeera e outras coberturas: o Secretário-Geral condenou os ataques e as retaliações e pediu cessação das hostilidades. |
| UNCTAD, Ormuz | Página recusou leitura (403). Coberturas e documentos da UNCTAD citam a queda de ~130 para 6 navios/dia (fev→mar) e cerca de um quarto do petróleo transportado por mar. Um artigo de 18/06/2026 (The Conversation, lido) descreve acordo provisório para reabrir. Rastreadores de tráfego indicam passagem ainda restrita no fim de dezembro e fim da trégua em julho, mas **não** encontrei confirmação em fonte que eu pudesse ler. O jogo não afirma o desfecho e trata o efeito como temporário. |
| BIS, licenças de semicondutores para a China | Lido: publicado em 13/01/2026; análise caso a caso para chips da classe H200/MI325X, com exigências de conformidade e testes. |
| Micron, memória (dez/2026) | O PDF indicado não pôde ser lido. As observações vieram dos *Prepared Remarks* do 1º trimestre fiscal de 2027 (17/12/2026), via cobertura: HBM de 2027 vendida, oferta apertada em 2027 e 2028. |
| IEA, +17% em 2025 | Página recusou leitura (403). Confirmado por outras páginas da IEA e por cobertura: +17% em 2025, 485 TWh, projeção de ~950 TWh em 2030. |
| UNCTAD, comércio marítimo 2026 | Página recusou leitura (403). Confirmado por cobertura: 12,3 bilhões de t em 2025, crescimento zero em 2026 e +3,2% em 2027. |

## Geopolítica, água e infraestrutura (`src/data/geopolitica.js`)

| Marco | Data | Observação |
|---|---|---|
| China: gálio e germânio | 03/07/2023 | Licença de exportação, não proibição; em vigor em 01/08/2023. |
| EUA (BIS): chips avançados | 17/10/2023 | Atualiza as regras de outubro de 2022. |
| Canal do Panamá | 03/11/2023 | Vagas caem para 25; fontes variam entre "vagas" e "passagens". |
| Mar Vermelho e Suez | 12/2023 | O dia 18 é aproximação do jogo. Queda de cerca de 70% medida pela UNCTAD em meados de 2024. |
| Chile: datacenter em Cerrillos | 27/02/2024 | Licença revertida **em parte**. |
| Terremoto em Taiwan | 03/04/2024 | Comunicados da TSMC à SEC. |
| Singapura: roteiro verde | 30/05/2024 | 300 MW adicionais; meta de 2,0 m³/MWh. |
| Microsoft e Constellation | 20/09/2024 | 835 MW por 20 anos. |
| Microsoft: projeto sem evaporação | 09/12/2024 | "125 milhões de litros" é projeção da empresa. A média de 0,30 L/kWh também é dela. |
| Berkeley Lab: energia e água | 20/12/2024 | 176 TWh e 4,4%. Água direta (66 bilhões de litros) e indireta (12×) vêm de cobertura do relatório. |
| Stargate | 21/01/2025 | Valor anunciado, não gasto. |
| Tarifas dos EUA | 02/04/2025 | Isenção de semicondutores no memorando de 11/04. |
| Brasil: Redata (MP 1.318) | 17/09/2025 | Perdeu a validade em 2026. Não confirmei exigência de índice hídrico, então o jogo não a cita. |
| China: terras raras | 09/10/2025 | Suspensão a partir de 07/11/2025. |
| Irlanda (CRU) | 12/12/2025 | Geração própria e 80% de renovável adicional. |
| Drones em datacenters no Golfo | 02/03/2026 | Danos confirmados pela AWS. O jogo não atribui intenção. |
| Nova York: moratória e lei | 14/07 e 24/12/2026 | Fontes divergem no limite (36 ou 50 MW); o jogo não cita número. |
| Panamá: emergência por El Niño | 26/08/2026 | Restrições ao canal a partir de setembro. |
| El Niño de 2023–24 no auge | 15/12/2023 (aproximada) | ONI de +2,0 °C em nov.–jan. Página da NOAA lida. |
| OMM: El Niño mais forte desde 1950 | 03/12/2026 | Comunicado lido: pico entre dezembro e janeiro, quase 100% de chance até março de 2027. |
| NOAA: previsão do El Niño | 10/12/2026 | Boletim lido: mais de 81% de chance de forte a muito forte até jan.–mar. de 2027. |
| Califórnia: água em datacenters | 21/09/2026 | Sete leis; há divergência sobre o mecanismo de uma delas. |

Água gasta por kWh gerado, exposição a rotas, portes, preços e todos os multiplicadores são simulados.

## Modelos fornecidos no pedido

| Modelo | Verificação |
|---|---|
| Qwen4-35B-A3B | Página lida: Apache 2.0, "35B com 3B ativos" (57B no total publicado, incluindo módulos extras), contexto de ~1M, imagem e vídeo como entrada. Sem dia de lançamento; o jogo usa 01/12/2026. |
| GPT-6.3 Astra | Página lida, mas sem data no texto; 11/12/2026 confirmado por cobertura. Preço lido: US$ 8 (entrada) e US$ 40 (saída) por milhão. O jogo usa valores próximos, marcados como simulados. |
| DeepSeek-V4.1-Flash-1214 | Página lida: MIT; 763B parâmetros na listagem. 14/12/2026 e 552B/16B ativos vêm da imprensa. **As fontes divergem no tamanho.** |
| Claude Opus 5.6 e Sonnet 5.6 | Página lida: publicada em 21/12/2026. |
| Gemini 4 e Gemini Helium | Página lida: Gemini 4 Carbon (disponível em novembro de 2026) e Helium (dezembro de 2026), sem o dia; o jogo usa os dias 1 e 15. |

## Demais marcos (página oficial lida)

ChatGPT (30/11/2022); LLaMA (24/02/2023, licença não comercial); GPT-4 (14/03/2023); Claude (14/03/2023); Claude 2 (11/07/2023); Llama 2 (18/07/2023); Mistral 7B (27/09/2023, Apache 2.0); Gemini (06/12/2023); Mixtral 8x7B (11/12/2023, 46,7B/12,9B); Claude 3 (04/03/2024); GPT-4o (13/05/2024); Claude 3.5 Sonnet (21/06/2024); Llama 3.1 (23/07/2024); AI Act (vigor em 01/08/2024, aplicável em 02/08/2026); Qwen2.5 (19/09/2024); MCP (25/11/2024); o1 (05/12/2024); Sora (09/12/2024; a página informa encerramento em 26/04/2026); DeepSeek-V3 (26/12/2024); DeepSeek-R1 (20/01/2025, MIT); Mistral Small 3 (30/01/2025); Gemini 2.5 Pro (25/03/2025); Llama 4 Scout (05/04/2025); Qwen3 (29/04/2025); Claude 4 (22/05/2025); gpt-oss (05/08/2025, Apache 2.0); GPT-5 (07/08/2025); Gemini 3 (18/11/2025); Claude Opus 4.5 (24/11/2025); acordo WGA (25/09/2023); repositório Grok-1 (Apache 2.0, 314B).

Por cobertura: Prêmios Nobel de 2024 (Física em 08/10, Química em 09/10) e GPT-6 Astra (03/09/2026). Grok 3 (17/02/2025) está como conhecimento geral: a página da xAI redirecionou para outro domínio, que não foi seguido.

## Série do El Niño (`src/data/clima.js`)

Valores de 2022 a outubro de 2026 copiados da [tabela ONI v6 da NOAA](https://cpc.ncep.noaa.gov/products/analysis_monitoring/enso/oni/v6/), lida em 31/12/2026. A própria página avisa que os valores mais recentes podem mudar por até dois meses e que o índice RONI passou a ser o usado no monitoramento oficial. De novembro de 2026 em diante, os números são projeção do jogo.

As direções de seca e chuva por região vêm do [comunicado da OMM de 3/12/2026](https://wmo.int/media/news/record-breaking-el-nino-set-continue-until-least-march-2027) (Sudeste Asiático mais seco; leste da África, Península Arábica, leste da Ásia e partes da América do Norte mais chuvosos). O enfraquecimento da monção na Índia e o efeito no Brasil são conhecimento geral, não verificado em página. Todas as intensidades são simuladas.

## Limites conhecidos

- O evento "aperto do mercado de memória" começa em 15/10/2025 por aproximação do jogo e está marcado como data não verificada.
- O jogo pode ser expandido com novos acontecimentos em `src/data/timeline.js`, sempre com `src`, `chk` e `kind`.
