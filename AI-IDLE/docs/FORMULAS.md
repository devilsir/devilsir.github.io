# Fórmulas, premissas e simplificações

Os números do jogo são **simulados**, em ordens de grandeza plausíveis, e servem para ensinar relações de causa e efeito. Não são previsões nem medições. Moeda: US$ simulados. Passo da simulação: 1 hora.

## Tokens e APIs (`src/sim/work.js`)

- **Custo de API** = tokens de entrada (milhões) × tarifa de entrada + tokens de saída (milhões) × tarifa de saída. As tarifas são por milhão de tokens.
- Modalidades, aplicadas só quando ativas: cache de prompts (metade da entrada é cobrada a 40% da tarifa), lote assíncrono (−50%) e desconto do nível do contrato (0%, 6% ou 16%).
- Contratos têm **limite de milhões de tokens por hora**. O que excede fica sem resposta e vira fila. Níveis superiores cobram um consumo mínimo mensal.
- Preço de catálogo cai 10% ao ano desde o lançamento e é multiplicado pelo índice de preço de APIs dos acontecimentos.
- **Assinaturas de aplicativo** dão assentos com cota de mensagens e aumentam a produtividade das pessoas. Não servem a agentes nem a produtos.

## Memória e inferência (`src/sim/compute.js`)

- Pesos (GB) = parâmetros (bilhões) × bits ÷ 8 × 1,06 (estrutura).
- Cache KV por mil tokens de contexto ≈ 0,24 GB × (parâmetros efetivos ÷ 8)^0,42, com redução de 45% após a pesquisa de atenção eficiente. Valor didático, não de uma arquitetura específica.
- Cabe se `VRAM × 0,94 − pesos ≥ cache de 1 pedido`. O lote é limitado pela memória livre e pela técnica de processamento em lote (6 ou 48 pedidos por GPU).
- Vazão limitada pela banda: `banda × n × 0,6 ÷ (parâmetros ativos × bits ÷ 8)` tokens/s por passada, multiplicada por lote^0,92.
- Vazão limitada pelo cálculo: `TFLOPS × n × 0,3 ÷ (2 × parâmetros ativos)`. Vale o menor dos dois limites.
- Modelo dividido entre GPUs perde eficiência conforme a interligação (0,92, 0,75 ou 0,55); dividido entre servidores, 0,45 ou 0,8 com redes para IA.
- **MoE**: a memória acompanha os parâmetros totais; o cálculo e a banda acompanham os ativos.
- Quantização reduz a qualidade: 8 bits −1,5% (0% com calibração) e 4 bits −7% (−4,5% com pesquisa).

## Treinamento (`src/sim/lab.js`)

- **FLOPs** ≈ 6 × parâmetros ativos × tokens × épocas.
- **Memória de treino** ≈ 16 bytes por parâmetro (pesos, gradientes e estados do otimizador Adam em precisão mista), 20 em FP32, 2,6 com LoRA, mais uma margem pelo tamanho do lote.
- Desempenho útil = TFLOPS × 35% (utilização típica) × eficiência de comunicação (cai com o número de nós; melhora com treinamento paralelo, comunicação coletiva, compressão e interconexão de alta escala. O gargalo é a conexão mais lenta entre os nós; bancadas e racks usam o switch de maior qualidade com portas livres na instalação. Os valores são aproximações didáticas). FP8 ×1,55; FP32 ×0,5.
- **Perda** (lei de escala simplificada, inspirada em Chinchilla): `L = 1,69 + 406,4 ÷ N^0,34 + 410,7 ÷ (D × qualidade)^0,28`, com N parâmetros efetivos e D tokens vistos. A qualidade dos dados sobe com limpeza e cai com duplicatas.
- **Overfitting**: a partir de cerca de 1,15 época, a validação sobe proporcionalmente às repetições, às duplicatas e a modelos grandes treinados com poucos dados; a perda de treino segue caindo.
- Taxa de aprendizado alta, lote pequeno ou FP8 elevam o risco de divergência. Falhas de nó voltam ao último checkpoint, com probabilidade proporcional ao número de GPUs.
- As notas por domínio vêm da perda final, da mistura de dados, da finalidade e da arquitetura. Dados sintéticos em excesso derrubam a nota; segurança e factualidade partem mais baixas até o pós-treino.
- **Contaminação** infla a nota de benchmark sem mudar a nota real. A avaliação mostra ambas quando a detecção foi pesquisada.

## Energia, calor e água (`src/sim/infra.js`)

- Potência de um servidor (W) = soma das peças ÷ eficiência da fonte, escalada por `0,18 + 0,82 × utilização`.
- **Energia (kWh)** = potência média (kW) × horas. **Custo** = energia × tarifa (com horário de ponta ×1,35 e madrugada ×0,8 no mercado à vista).
- Todo kW de TI vira calor. A refrigeração usa primeiro os equipamentos de maior COP: eletricidade de refrigeração = calor removido ÷ COP. O resfriador seco perde capacidade no calor; o ar-condicionado perde eficiência acima de 22 °C.
- **PUE** = energia total da instalação ÷ energia de TI.
- **Água**: torres evaporativas captam 1,9 L e evaporam 1,5 L por kWh de calor; o CDU de circuito fechado, 0,02 L e 0,01 L. A pesquisa de reúso reduz em 55%; cada estação de reúso, em mais 40% (até 60%); investimentos em eficiência hídrica, 12% cada. Captada ≠ consumida.
- **WUE** = litros evaporados ÷ kWh de TI. **Água indireta** = energia da rede × L/kWh da geração (valor simulado por região), só informativa.
- **Emissões** = energia da rede × intensidade regional (g CO₂/kWh) × (1 − fração renovável do contrato) + gerador a 750 g/kWh.
- Sala sem refrigeração suficiente esquenta. Acima de 32 °C os servidores reduzem o ritmo; acima de 46 °C desligam por proteção.
- Desgaste por hora proporcional ao uso e à temperatura; a chance de falha cresce com o desgaste ao cubo.

## Manancial, outorga e racionamento (`src/sim/agua.js`)

- Cada região tem um manancial de 0 a 100%. Ele tende, a 4% por dia, para `96 − 46 × estresse hídrico ± 5 (estação) − 52 × (índice de água − 1) − retirada × 0,02 × (0,3 + estresse)`.
- Estágios: alerta abaixo de 45%, racionamento abaixo de 30% (60% da outorga) e emergência abaixo de 18% (25%). O preço da rede pública sobe 1,25×, 1,6× e 2,2×.
- A outorga diária depende do porte: 15, 60, 420 ou 2.600 m³. O uso numa hora vai até 1,8× a média, sem passar do total do dia. O que falta sai do reservatório; se acabar, as torres perdem capacidade e a sala esquenta.
- Fontes: o racionamento atinge rede pública e poço. Esgoto tratado cai a 85% só na emergência, e a dessalinização não cai, mas gasta 3,6 kWh por m³. Cada fonte pesa de forma diferente no manancial e na opinião pública.

## Portes de datacenter (`src/data/geo.js`)

- Borda, regional, campus e hiperescala mudam terreno, energia inicial, outorga, prazo, aluguel, tarifa (de +5% a −10%) e a aprovação mínima da comunidade (15, 30, 38 e 46).
- Moratórias barram campus e hiperescala; as de alcance total só poupam a borda. O índice "obras" multiplica custo e prazo.

## Andares, subsolo, laje e pátio (`src/sim/niveis.js`)

- Limites: até 3 andares extras e 1 subsolo no escritório e regional; borda tem 1 andar; campus 3 e hiperescala 2. O pátio cresce em etapas independentes de 5 m, até 20 m no escritório, 15 m na borda, 25 m no regional, 35 m no campus e 40 m na hiperescala. A laje ocupa a cobertura do último andar e acompanha as dimensões laterais.
- Aluguel: cada andar soma 55% da área do térreo, o subsolo 35% e o pátio 15% por célula.
- Cabos e tubos ligam níveis diferentes, mas cada andar de diferença conta como 3 células na distância máxima.
- No pátio e laje, torres e resfriadores rendem 15% mais e painéis solares, 25%. Racks, mesas e no-breaks precisam de cobertura. Torres, resfriadores secos e painéis solares só podem ser instalados no pátio ou laje; subestações, somente no pátio. Equipamento legado ao ar livre é transferido para uma área válida sem perda se houver espaço, ou preservado e sinalizado para realocação manual.

## Geopolítica (`src/sim/geo.js`)

- Um acontecimento pode pesar por rota (Ormuz, Suez, Panamá, Malaca) ou por controle de exportação. O efeito é multiplicado pela exposição de cada região.
- Aperto de uma rota = 1,5 × a alta de frete (ou 60% da alta de energia) que ela causa, de 0 a 100%. No globo, os navios diminuem na mesma proporção e, com Suez apertado, passam a contornar a África.
- Proteções custam por dia conforme o tamanho da empresa e só amortecem altas: seguro de carga (−55%), contrato de chips (−40%) e plano para clima extremo.
- Dilemas abrem no máximo três por vez e, sem resposta em 20 dias, valem como "não agir".

## Clima (`src/sim/clima.js`, `src/data/clima.js`)

- O El Niño é um número: a anomalia de temperatura do Pacífico equatorial, em °C. Na campanha, ele segue o índice ONI da NOAA mês a mês até outubro de 2026 e, depois, uma projeção do jogo que enfraquece ao longo de 2027 e se mistura a um ciclo sorteado. Nos outros modos, o ciclo é sorteado pela semente, com períodos de 2 a 6 anos.
- Fases: neutro abaixo de 0,5 °C; fraco, moderado a partir de 1, forte de 1,5 e muito forte de 2.
- Cada região responde de um jeito, em proporção à anomalia: temperatura de até ±2 °C e manancial de até ±24 pontos. La Niña inverte o sinal. As direções seguem a OMM; as intensidades são simuladas.
- Fenômenos sazonais (furacão, tufão, monção, enchente, ondas de calor e de frio, areia, fumaça, raios) só ocorrem nos meses típicos e nas regiões onde você tem instalação. A chance diária é a da temporada, corrigida pelo El Niño, dividida pelos dias da temporada.
- Furacão, tufão, monção intensa e enchente causam reparos e cortes de energia. O plano para clima extremo reduz os reparos a 30%.
- Areia e fumaça reduzem a produção solar e a refrigeração a ar.

## Mercado e usuários (`src/sim/market.js`)

- Mercado potencial = tamanho base × curva de adoção (logística centrada em fev/2025) × moda do produto × demanda × conectividade da região.
- Participação ≈ sigmoide de (qualidade − melhor rival) ÷ 6 + valor pelo preço + confiança − penalidade de latência − falta de atendimento.
- Usuários convertem de gratuito para pago e cancelam conforme a satisfação. Tokens por hora seguem uma curva diária e se multiplicam em viralizações.
- Capacidade insuficiente gera fila, latência maior, satisfação menor e perda de confiança.

## Economia (`src/sim/finance.js`, `src/sim/core.js`)

- Inflação de 3,2% ao ano sobre preços. Imposto sobre lucro mensal positivo, pela alíquota simulada da região. Depreciação contábil de 2% ao mês dos ativos.
- Empréstimos com prestação fixa; a taxa sobe com juros globais, baixa confiança e caixa negativo. O limite depende da receita e dos ativos.
- Valor da empresa = receita anual × múltiplo (adoção, crescimento, competitividade do modelo, juros) + ativos + caixa + usuários + tecnologias − dívida.
- Acontecimentos alteram índices (energia, chips, memória, frete, juros, demanda, preço de API, prazo de transformadores, salários) com rampa de subida, platô e decaimento, ponderados pela exposição da região.
- Escassez reduz o estoque disponível dos fornecedores (expoente −2,2), não só o preço, e alonga prazos.
- Para evitar exploits: offline limitado e menos eficiente, revenda com deságio, estoque finito por fornecedor (recompõe 10% ao dia), falência após 45 dias de caixa negativo e retornos decrescentes em decoração, marketing e pesquisa.

## Sociedade (`src/sim/society.js`)

- Cada região tem seis grupos com aprovação de 0 a 100. A variação diária vem de números reais da operação: água consumida × estresse hídrico × peso da fonte (mais forte quando o manancial está baixo), demanda elétrica, emissões, empregos, produtos de automação e de mídia em escala, dados sem autorização, transparência e incidentes.
- Água, emissões e demanda elétrica entram em escala logarítmica: a reação cresce quando o impacto se multiplica, para que uma sala de servidores e uma hiperescala não recebam a mesma resposta.
- Abaixo de 30 há chance diária de protesto. O protesto atrasa obras (×1,6 a ×1,8) e pode bloquear novos datacenters.
- Respostas materiais (eficiência hídrica, compensação, requalificação, licenças) têm efeito duradouro; publicidade e diálogo sem ação têm efeito curto.

## O que foi simplificado

Não modelamos atenção ou treinamento reais, preços reais, filas por usuário, arquiteturas de rede detalhadas, contabilidade completa ou legislação de países específicos. Os fabricantes de hardware são fictícios. Os concorrentes são fictícios.



### Ciclo local e tempo horário
A hora do relógio é a da sede, e as outras regiões usam diferenças de fuso fixas, sem horário de verão. A posição solar usa latitude, longitude e declinação sazonal aproximada; nascer e pôr do sol variam com a estação. O componente horário da temperatura usa um pico aproximado às 15h locais e amplitude regional, reduzida pelas nuvens. Chuvas de rotina são pseudoaleatórias por semente, região, estação e dia, sobrepostas aos eventos extremos e à influência do Pacífico. A produção solar usa a elevação positiva do Sol, a nebulosidade e os índices de eventos. Em tempestade, um sorteio determinístico por instalação e hora pode gerar uma interrupção e reparos; plano climático reduz os danos, e as regras de UPS e gerador já existentes determinam se a TI fica ligada. São aproximações pedagógicas, não meteorologia ou risco real previstos.

### Treinos concorrentes e contínuos
Cada origem (próprios/nuvem) tem uma fração disponível de 1. A VRAM reservável é 0,92 × VRAM total. O escalonador reserva memória dos trabalhos manuais conforme origem e ordem, depois do contínuo, e divide capacidade remanescente entre trabalhos elegíveis. FLOP/s úteis por trabalho = soma de FLOP/s brutos atribuídos × 0,35 × eficiência da comunicação. O total bruto nunca supera as GPUs disponíveis. A abstração permite frações de GPU; não simula escalonamento de processos físicos. O contínuo usa LoRA, 0,60 × vazão útil, custo de ciclo = (2200 + 5500 × bilhões de tokens úteis + 500 × sqrt(parâmetros em bilhões)) × inflação × 1,5, pago proporcionalmente ao progresso, além da operação normal.
