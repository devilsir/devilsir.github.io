# Matriz de fontes – Da Terra ao Copo

Gerada por `node ferramentas/gerar-matriz.mjs` a partir de `src/data/matriz.js`. A mesma matriz é verificada por `tests/matriz.test.mjs` (etapas e pontos de coleta precisam existir nas rotas).

Tipos: **REF** valor/procedimento da referência · **DID** aproximação didática · **LAC** lacuna (falta na referência) · **APOIO** relatório/lista de aluno usado só como apoio.

| Bebida | Etapa | Equipamento | Ação do aluno | Amostra (ponto) | Ensaio | Leitura | Cálculo | Decisão | Fonte (página/aba) | Tipo |
|---|---|---|---|---|---|---|---|---|---|---|
| cachaca | canavial | canavial (3 talhões) | escolher variedade; avançar calendário; amostrar caldo | talhao-0/1/2 | refratômetro (°Brix) | °Brix do caldo | — | cortar talhão a 19–20 °Brix; sem queima | aula 2 cachaça p.15–16 | REF |
| cachaca | canavial | canavial | curva de maturação por variedade | — | — | — | logística de maturação | — | calendário/curva | DID |
| cachaca | canavial | canavial | plantio, adubação, manejo | — | — | — | — | — | não descrito | LAC |
| cachaca | recebimento | balança de plataforma | cortar, limpar, pesar; moer ≤ 24 h | — | — | massa (kg); horas desde o corte | 600 L caldo/t | — | PRÁTICA cachaça 2.2 (24 h); aula 2 p.22 (36 h) e p.23 (rendimentos) | REF |
| cachaca | moagem | moenda de 3 rolos + caixa de caldo | ligar motor; alimentar colmos | caldo-bruto | refratômetro | °Brix | 0,6 L/kg | — | aula 2 p.18–23 | REF |
| cachaca | tratamento | bomba, válvula, decantador com chicanas | transferir; decantar | caldo-decantado | refratômetro; pHmetro | °Brix; pH | — | seguir quando límpido | PRÁTICA cachaça 2.2; aula 2 p.24–25 | REF |
| cachaca | mosto | caixa d’água, bomba com hidrômetro, dorna | diluir; dosar fermento 20–25 g/L | mosto | refratômetro; pHmetro | °Brix 14–16; pH 4–5 | C1·V1 = C2·V2 | inocular ou corrigir | PRÁTICA cachaça 2.3; aula 3 p.7–8; aula prática 1 Eq. 1 | REF |
| cachaca | fermentacao | dorna aberta com camisa | controlar 26–32 °C; avançar tempo | vinho | refratômetro (série); ABValuer 1:10; picnometria com destilação | °Brix aparente; % v/v | planilha de controle; °Brix aparente ≠ açúcar | encerrar quando estável | aula 3 p.9–12; aula 5 p.24; manual ABValuer cap. 6; picnometria p.2–3 | REF |
| cachaca | fermentacao | dorna | cinética de consumo de açúcar | — | — | — | 16,5 g/L de açúcar → 1 % v/v; curva Monod | — | Indupropil p.1 (16–17 g); modelo | DID |
| cachaca | destilacao | alambique de cobre em corte (caldeira, capitel, pescoço, serpentina, seletor) | água no condensador; fogo; separar frações | fracao-* (cabeça, coração, cauda) | ABValuer 1:100; picnometria; acidez volátil | % v/v; g ác. acético/100 mL | V = V_vinho·°GL/40; 10/80/10; eficiência | coração segue; cabeça/cauda separadas | aula 4 p.3–8, 21–22; PRÁTICA cachaça 2.5; protocolo AV | REF |
| cachaca | destilacao | alambique | equilíbrio líquido-vapor | — | — | — | y = Kx/(1+(K−1)x) | — | modelo | DID |
| cachaca | descanso | tanque inox / tonéis (carvalho, amburana, jequitibá, bálsamo) | avançar meses | descanso | picnometria / ABValuer 1:100 | % v/v | — | ≥ 2–3 meses; envelhecida ≥ 1 ano (≤ 700 L) | aula 5 p.3–11; PRÁTICA cachaça 2.6 | REF |
| cachaca | padronizacao | tanque com agitador; água com hidrômetro | diluir até o alvo | padronizada | picnometria / ABValuer | % v/v | C1·V1 = C2·V2 | liberar 38–48 % (IN 13/2005 citada; conferir vigência) | PRÁTICA cachaça p.1 | REF |
| cachaca | envase | envasadora | envasar 700 mL | produto-final | — | contagem | — | — | PRÁTICA cachaça (filtrar antes de envasar); volume da garrafa | DID |
| cerveja | campo | parcela de cevada | escolher cultivar; colher | — | — | rendimento t/ha | kg = t/ha × 0,1 × 10 m² | — | livro cerveja PDF p.21–22 (Quadro 3) | REF |
| cerveja | campo | parcela | ciclo em dias; critério de colheita | — | — | — | — | — | não descritos | LAC |
| cerveja | maltagem | tanque de maceração, tambor, estufa | macerar 12→45 %; germinar ~5 d; secar a 4,5 % | — | — | umidade; poder enzimático (relativo) | — | concluir com ≤ 6 % de umidade | aula whisky p.9–11; livro PDF p.23 | REF |
| cerveja | maltagem | estufa | temperatura que desnatura enzimas | — | — | — | perda acima de 85 °C | — | aula cita “não demasiado elevada” sem valor | DID |
| cerveja | moagem | moinho de 2 rolos | ajustar folga; moer | malte-moido | — | aparência (finos/inteiros) | — | — | apostila SIA p.3 | REF |
| cerveja | agua | tina e panela com termostato | aquecer 30 L a 45 °C e 10 L a 76 °C | agua-cervejeira | pHmetro | pH | — | — | apostila SIA p.3, 9; slides p.14–15 | REF |
| cerveja | mostura | tina com aquecedor, termostato e agitador | rampa 45/15, 67/75, 72/15, 76/10 | mosto-inicio; mosto-fim | teste do iodo; refratômetro | iodo +/−; °Brix | — | encerrar (iodo negativo) / prolongar / enzimas (apoio) | apostila SIA p.4, 9; slides p.46–58; lista 2 (apoio) | REF |
| cerveja | mostura | tina | cinética enzimática e desnaturação | — | — | — | conversão por faixa de temperatura | — | modelo | DID |
| cerveja | filtracao | tina com fundo falso, bomba, lavagem | recircular; transferir; lavar a 76 °C | mosto-filtrado | refratômetro | °Brix | retenção ~1 L/kg | — | apostila SIA p.5, 9 | REF |
| cerveja | fervura | tina de fervura aberta | ferver 60 min; lúpulo 62 g | mosto-fervido | refratômetro | °Brix (OG) | evaporação | — | apostila SIA p.5, 8–10 | REF |
| cerveja | resfriamento | trocador de placas; aeração | resfriar a 18–22 °C; O₂ 8–9 mg/L | mosto-resfriado | refratômetro; densímetro | °Brix; densidade (OG) | — | — | apostila SIA p.6; slides p.86 | REF |
| cerveja | fermentacao | fermentador cônico com airlock | inocular T58; 18–22 °C | fermentando | densímetro (série); ABValuer 1:10 | densidade; % v/v | (OG − FG) × 0,133 | encerrar com leituras estáveis | apostila SIA p.6–7; Indupropil p.1 | REF |
| cerveja | fermentacao | fermentador | dose de levedura 11 g | — | — | — | — | — | lista 2 (apoio) | APOIO |
| cerveja | maturacao | tanque com camisa | 0–4 °C; ≥ 7 dias | maturada | — | — | — | — | SIA p.7 (faixa); 7 dias didático | DID |
| cerveja | envase | tanque, envasadora, garrafa com manômetro | priming 1 mL/100 mL (280 g/400 mL); ~10 dias | garrafa-teste | manômetro/CO₂; ABValuer | atm; volumes; % v/v | priming; solubilidade × pressão | liberar 1,5–2,0 atm | apostila SIA p.7; slides p.105 | REF |
| vinho | vinhedo | vinhedo em espaldeira (3 parcelas) | amostrar ~50 bagas por parcela em uma coleta semanal | parcela-0/1/2 | refratômetro | °Brix | tabela de chaptalização (álcool provável) | colher parcela ou esperar até o dia 28 | Embrapa Uva e Vinho (vinificação); calendário simulado | DID |
| vinho | vinhedo | vinhedo | histórico das parcelas e podridão | — | — | — | — | — | valores das parcelas | DID |
| vinho | vinhedo | vinhedo | plantio e manejo da videira | — | — | — | — | — | aula p.7 só cita cultivo/clima/solo | LAC |
| vinho | recepcao | balança, mesa de triagem | pesar; retirar podres | — | — | kg | — | — | aula Vinhos p.12–14 | REF |
| vinho | desengace | desengaçadeira-esmagadora; prensa (branco) | desengaçar; esmagar; prensar e deburbar (branco) | mosto | refratômetro | °Brix | L/kg | — | aula Vinhos p.14, 18, 41–45 | REF |
| vinho | correcao | cuba com agitador | chaptalizar; sulfitar 6–10 g/hL | mosto; mosto-corrigido | refratômetro; pHmetro; acidez titulável | °Brix; pH; meq/L | kg/100 L da tabela | inocular | tabela de chaptalização; aula Vinhos p.19, 28; Indupropil 1.3; lista (apoio: +3 % v/v) | REF |
| vinho | fermentacao | cuba aberta; remontagem | inocular; 20–25 °C; remontar (tinto) | fermentando | densímetro (série) | densidade | — | descubar: tinto 3–5 d; branco 2 d; rosé curto | Indupropil 1.4–1.5; aula Vinhos p.20–25, 52 | REF |
| vinho | descuba | bomba, prensa, pipa com suspiro | descubar; prensar bagaço; fermentar fechado | vinho-pipa | densímetro; ABValuer 1:10 | densidade estável; % v/v | — | — | Indupropil 2.1–2.2; aula Vinhos p.33 | REF |
| vinho | malolatica | pipa com camisa | inocular bactérias; ~20 °C; sulfitar 6 g/hL | antes-mlf; depois-mlf | acidez titulável; pHmetro | meq/L; pH | málico (diácido) → lático (monoácido) | — | aula Vinhos p.35–37 | REF |
| vinho | estabilizacao | tanque frio; filtro de placas | −3 a −4 °C por 8–10 dias; atesto; filtrar | vinho-filtrado | — | — | — | — | aula Vinhos p.33–34, 48–49 | REF |
| vinho | maturacao | tonéis | escolher 0, 3, 6 ou 12 meses antes da análise final | — | — | — | — | duração em carvalho | durações do simulador | DID |
| vinho | envase | envasadora 750 mL | analisar e engarrafar | vinho-final | picnometria com destilação; acidez volátil | % v/v; mg/100 mL | Eq. 5.1 + Tab. 5.3; n·N·Eq/(10·V) | liberar/reter (critério de AV didático) | picnometria; protocolo AV; aula Vinhos p.50–51 | REF |
| vinho | envase | — | limites legais de vinho | — | — | — | — | — | não constam nas referências de vinho | LAC |
| refrigerante | recebimento | tanque de água; balança | conferir insumos | agua-recebida | pHmetro | pH | — | — | aula refrigerantes img. 4–7, 39–43; roteiro prático | REF |
| refrigerante | recebimento | — | fase agrícola dos insumos | — | — | — | — | — | material começa no recebimento (açúcar: ver canavial) | LAC |
| refrigerante | xarope-simples | dissolvedor/fervedor, filtro de placas, trocador | 60 °Brix; 60 °C; 85 °C/5 min; carvão 2–5 g/kg | xarope-simples | refratômetro (escala 28–62) | °Brix | massa açúcar = 1,5 × água | — | aula refrigerantes img. 44–46 | REF |
| refrigerante | xarope-composto | tanque com agitador | ordem: conservante → acidulante → antioxidante → suco → aroma → corante | xarope-composto | refratômetro; acidez titulável | °Brix 52,6; meq/L | tabela xarope → bebida; ratio | aprovar/corrigir | aula refrigerantes img. 10–14, 40–41, 47–49 | REF |
| refrigerante | xarope-composto | — | acidez-alvo e CO₂-alvo da especificação | — | — | — | — | — | não constam (especificação didática) | DID |
| refrigerante | desaeracao | tanque + arraste de CO₂ | O₂ < 0,5 ppm | — | sensor de O₂ | mg/L | — | — | aula refrigerantes img. 53 | REF |
| refrigerante | mistura | dosadoras de xarope e água; misturador | proporção 5:1; homogeneizar | bebida-topo; bebida-base | refratômetro; acidez titulável | °Brix; meq/L | balanço de massa do °Brix | — | aula refrigerantes img. 10–14, 48, 50–52 | REF |
| refrigerante | carbonatacao | carbonatador, cilindro de CO₂, regulador, camisa | ~4 °C; pressão | bebida-carbonatada | manômetro + temperatura | volumes de CO₂ | solubilidade(T) × P (Henry) | — | aula refrigerantes img. 43, 54–55 | REF |
| refrigerante | carbonatacao | — | procedimento de medição de CO₂ | — | — | — | — | — | não descrito (representação didática) | LAC |
| refrigerante | envase | pulmão + envasadora PET 600 mL | controle final | bebida-pronta | refratômetro; acidez titulável; CO₂ | °Brix; meq/L; volumes | — | liberar/reter | aula refrigerantes img. 49 | REF |
| hidromel | apiario | apiário | retirar melgueiras | — | — | umidade do mel (fornecedor ≤ 20 %) | — | — | UFPB (umidade máx. 20 %) | REF |
| hidromel | apiario | apiário | manejo, extração e análise do mel | — | — | — | — | — | não descritos | LAC |
| hidromel | mosto | panela 30 L | 5 kg mel + 20 L água; corrigir a 15 °Brix; nutrientes | mosto-mel | refratômetro; pHmetro | °Brix; pH 3,7–4,0 | balanço de massa | pronto/ajustar | apostila Hidromel p.2–3; UFPB | REF |
| hidromel | tratamento | panela com termostato e chiller | 70 °C/15 min; resfriar a 25 °C | — | — | °C; min | — | — | apostila Hidromel p.2–3 | REF |
| hidromel | fermentacao | balde 20 L com airlock | T58; 10 dias | hidromel-fermentando | refratômetro; ABValuer | °Brix; % v/v | — | — | apostila Hidromel p.2 | REF |
| hidromel | maturacao | câmara fria | 21 dias a 0 °C | hidromel-maturado | — | — | — | — | apostila Hidromel p.2–3 | REF |
| hidromel | envase | envasadora; garrafa com manômetro | engarrafar; 10 dias para gás | garrafa-teste | ABValuer; acidez volátil; CO₂ | % v/v (4–14); meq/L (≤ 20) | — | liberar/reter | apostila Hidromel p.2; UFPB (IN 34/2012 citada) | REF |
| uisque | maltagem | maltaria (compartilhada com cerveja) | macerar, germinar, secar | — | — | umidade | — | — | aula whisky p.9–11 | REF |
| uisque | mostura | tina (compartilhada) | 65/60, 72/10, 75/5 | mosto-inicio; mosto-fim | iodo; refratômetro | — | — | encerrar | aula whisky p.12, 28–29, 39; relatório (apoio) | APOIO |
| uisque | moagem | moinho de rolos (compartilhado) | moer 4 kg | malte-moido | — | aparência | — | — | aula whisky p.14, 18; relatório (apoio: 4 kg) | REF |
| uisque | agua | tina e panela (compartilhadas) | aquecer 20 L a 65 °C; 6 L a 76 °C | agua-cervejeira | pHmetro | pH | — | — | aula whisky p.12 (água 64/75 °C); relatório (apoio: 20 L) | REF |
| uisque | filtracao | tina com fundo falso (compartilhada) | recircular; lavar | mosto-filtrado | refratômetro | °Brix | — | — | aula whisky p.31 | REF |
| uisque | resfriamento | trocador de placas (compartilhado) | resfriar a ~20 °C | mosto-resfriado | refratômetro | °Brix | — | — | aula whisky p.41; relatório (apoio: 76 → 27 °C) | REF |
| uisque | padronizacao | tanque + água | reduzir graduação com água | uisque-barril; padronizado | picnometria | % v/v | C1·V1 = C2·V2 | — | aula whisky p.5 (água para redução de graduação) | REF |
| uisque | fermentacao | dorna aberta | 20 °C; 2–5 dias | wash | densímetro; ABValuer 1:10 | % v/v (5–10) | — | encerrar | aula whisky p.41 | REF |
| uisque | destilacao1 | alambique (compartilhado) | 1ª destilação sem cortes | carga | ABValuer | % v/v | — | — | aula whisky p.45 | REF |
| uisque | destilacao2 | alambique | 2ª destilação com cortes 10/80/10 | carga; fracao-coracao | ABValuer; picnometria | % v/v | V·°GL/45 (didático; aula usa 40) | coração segue | aula whisky p.45, 55 | REF |
| uisque | envelhecimento | barril de carvalho | avançar anos | barril | picnometria | % v/v | — | — | aula whisky p.47–48 (tempo mínimo: lacuna) | REF |
| uisque | envase | envasadora | padronizar e envasar | uisque-final | picnometria | % v/v (38–54) | C1·V1 = C2·V2 | liberar | aula whisky p.5 (Decreto citado) | REF |
| vodca | recebimento | tambores de álcool base | conferir dois lotes | tambor-A; tambor-B | picnometria | % v/v (≥ 96) | Eq. 5.1 + Tab. 5.3 | aceitar o lote conforme | Aula Vodka e Gin img. 2–3 | REF |
| vodca | recebimento | — | produção do álcool base | — | — | — | — | — | só resumida | LAC |
| vodca | diluicao | tanque + água com hidrômetro | diluir a 40 % | alcool-base; padronizado | picnometria | % v/v | C1·V1 = C2·V2 | — | Aula Vodka e Gin img. 9 | REF |
| vodca | carvao | coluna de carvão ativo | filtrar (vazão) | vodca-filtrada | sensorial (didático) | — | contato × vazão | — | Aula Vodka e Gin img. 4 | REF |
| vodca | envase | envasadora | controle final | vodca-final | picnometria | % v/v (36–54) | — | liberar | Aula Vodka e Gin img. 4 | REF |
| gim | zimbro | arbustos de zimbro | colher bagas | — | — | — | — | — | Aula Vodka e Gin img. 5–7 (cultivo: lacuna) | REF |
| gim | infusao | tanque de infusão | X, X/2, X/10, X/100; 48 h | infusao | picnometria | % v/v | regra de proporção | receita conforme | Aula Vodka e Gin img. 17–18 | REF |
| gim | redestilacao | coluna com cesto de botânicos e deflegmador | redestilar com cortes | carga; fracao-coracao | picnometria | % v/v | V·°GL/70 (didático) | coração segue | Aula Vodka e Gin img. 13–14; relatório 6 (apoio: 78 → 68 → 58 °GL) | REF |
| gim | padronizacao | tanque + água | diluir a 40 %; açúcar ≤ 15 g/L | gim-coracao; padronizado | picnometria | % v/v | C1·V1 = C2·V2 | — | Aula Vodka e Gin img. 5 (35–54 %); relatório 6 (33–54 %) | REF |
| gim | envase | envasadora | controle final | gim-final | picnometria | % v/v | — | liberar | Aula Vodka e Gin img. 5 | REF |
| métodos | — | refratômetro | limpar, zerar com água, gota, tampa, foco, ler | qualquer | °Brix | linha claro/escuro | interferência do etanol (aparente) | recalibrar/refazer | aula prática 1 p.2–3; REL1 (calibração) | REF |
| métodos | — | refratômetro | coeficiente de interferência do etanol 0,45 | — | — | — | — | — | modelo | DID |
| métodos | — | pHmetro | tampões 7,00 e 4,00; lavar; estabilizar | qualquer | pH | pH | — | — | aula prática 1 p.3 (valores dos tampões: didáticos) | DID |
| métodos | — | bureta 10 mL (1/20 mL), NaOH 0,1 N, fenolftaleína | branco, alíquota, duplicata, ponto final | qualquer | acidez titulável | meq/L | V·N·1000/V_amostra | repetir com nova alíquota | estequiometria (roteiro de acidez total ausente) | LAC |
| métodos | — | destilador Cazenave-Ferré (TE-0871) | 10 mL; 250 mL de água; torneira aberta → fechada; 100 mL | qualquer | acidez volátil | mL de NaOH | n·N·Eq/(10·V); ×100/°GR | invalida se pular separação/fração errada | Protocolo Acidez Volátil (Tecnal) itens 3–5 | REF |
| métodos | — | picnômetro, balança analítica, banho a 20 °C, micro-destilador | mp, mH2O, ma; destilar 50 mL (~60 %) e completar | qualquer | teor alcoólico | g | ρ20 = (ma − mp)/(mH2O − mp); Tabela 5.3 | refazer com bolha/temperatura | picnometria p.2–8 (8 erros de digitação da Tab. 5.3 corrigidos e listados) | REF |
| métodos | — | ABValuer LT2203 | aquecer ≥ 5 min; padrões 0/0,2/0,5/1,0/2,0; 150 mL; antiespumante; AIR 1 min; diluição 1:10/1:100; zerar < 0,03 % | qualquer | teor alcoólico | % visor × fator | visor × fator | recalibrar; secar sensor | Manual ABValuer cap. 2, 4–7 e guia rápido (guia diz 10 min de aquecimento) | REF |
| métodos | — | densímetro / mostímetro de Babo / alcoômetro | proveta 250 mL; flutuar livre; menisco; temperatura | qualquer | densidade / °Babo / °GL | — | correção do Babo por temperatura | — | Indupropil p.1; picnometria (alcoômetro) | REF |
| métodos | — | alcoômetro | correção de temperatura do alcoômetro | — | — | — | — | — | tabela ausente (Tab. 5.4 é da água) | LAC |
| métodos | — | placa de Petri + iodo | gota de mosto + iodo | mosto | iodo | azul/castanho | — | prolongar mostura | SIA p.9; aula whisky p.39 | REF |

## Contagem por tipo

- REF: 66
- DID: 13
- LAC: 10
- APOIO: 2

## Correções feitas na Tabela 5.3 (picnometria) – erros de digitação da fonte

| % v/v | Valor na fonte | Valor usado | Motivo |
|---|---|---|---|
| 27 | [0.96574] | 0.96754 | 0,96574 na fonte quebra a ordem decrescente (entre 0,96766 e 0,96742); provável troca de dígitos |
| 12.2 | "rótulo repetido 12,1" | 0.98388 | segunda linha "12,1" corresponde a 12,2 |
| 32.3 | "linha duplicada" | 0.96101 | linha 0,96088/32,3 duplicada; mantido 0,96101 para 32,3 e 0,96088 para 32,4 |
| 38 | [0.95226] | 0.95288 | 0,95226 na fonte repete o valor de 38,4; usado ponto médio entre 37,9 e 38,1 |
| 56.5 | [0.91884] | 0.91844 | 0,91884 na fonte quebra a ordem; usado ponto médio entre 56,4 e 56,6 |
| 62.5 | [0.9057] | 0.90507 | 0,9057 na fonte (dígito faltante); usado 0,90507 |
| 66,4–66,6 | "rotulados 64,4–64,6" | [0.89593,0.89569,0.89545] | valores pertencem a 66,4–66,6 (sequência entre 66,3 e 66,7) |

## Bebidas citadas sem material suficiente para rota própria

- **Espumante** — onde aparece: aula teórica Vinhos p.53. O que há: segunda fermentação com adição de açúcar; até 6 atm na garrafa; uvas Macabeu, Chardonnay, Pinot Noir; maturação mínima de 9 meses. O que falta: dose de açúcar de tiragem, levedura, temperatura, remuage/dégorgement, licor de expedição, controles analíticos.
- **Vinho rosé** — onde aparece: aula teórica Vinhos p.52. O que há: uvas tintas, pouco contato do mosto com o bagaço; depois igual ao branco. O que falta: tempo de contato, alvos de cor — implementado só como variante do vinho (tempo de maceração curto).
- **Kombucha** — onde aparece: ENQ 472 (cronograma), manual ABValuer (tabela de diluição). O que há: apenas citação na ementa e faixa 0–2 % abv do ABValuer. O que falta: chá, açúcar, SCOBY, tempos, pH, acidez — nenhum roteiro.
- **Tequila** — onde aparece: ENQ 472 (ementa), aula 2 cachaça p.4. O que há: aguardente de agave (citação). O que falta: processo, equipamentos e análises.
- **Tiquira** — onde aparece: ENQ 472 (ementa). O que há: citação. O que falta: todo o processo.
- **Saquê** — onde aparece: AULA HIDROMEL p.2 (tabela). O que há: arroz sacarificado por Aspergillus oryzae (citação). O que falta: processo e análises.
- **Sidra e fermentado de fruta/jabuticaba** — onde aparece: AULA HIDROMEL p.2; ENQ 472. O que há: faixas de teor alcoólico da tabela do Decreto 6.871/09. O que falta: processo e análises.
- **Bebidas isotônicas e estimulantes** — onde aparece: ENQ 472 (ementa). O que há: citação. O que falta: formulação, processo e análises.
- **Rum** — onde aparece: Aula Vodka e Gin (diagrama de destilados). O que há: citação como destilado congênere. O que falta: processo.

## Divergências registradas durante o desenvolvimento

- Prazo entre corte e moagem da cana: 24 h (PRÁTICA cachaça) × 36 h (aula 2 p.22).
- Aquecimento do ABValuer: ~5 min (manual cap. 5.2) × 10 min (guia rápido).
- Faixa do gim: 35–54 % (aula Vodka e Gin) × 33–54 % (relatório 6).
- Tabela de chaptalização: o PDF da tabela usa °Babo/°Brix/álcool provável; a lista de exercícios (apoio) usa °Brix × 0,6 com outros valores — o app usa a tabela.
- Babo × Brix: tabela de chaptalização (10 °Babo ↔ 10,8 °Brix) × Indupropil (1 °Brix = 0,9 °Babo).
- ABValuer no Relatório 2 (apoio): vinho de 6,5 % medido a 1:100; o manual indica 1:10 para 2–20 % — o app marca 1:100 nessa faixa como fora do método.
- Legislação: a consolidação MAPA na pasta é de 15/08/2019; IN 13/2005, IN 34/2012 e Decreto 6.871/2009 aparecem citados nas aulas. O app mostra as faixas como “citadas na fonte – conferir vigência”.

## Referências consultadas

- `ENQ472` — ENQ 472 bebidas 2023.pdf (plano de ensino): Ementa e cronograma; lista bebidas da disciplina.
- `PRAT1` — aula prática 1 bebidas.pdf (roteiro de prática): Brix, pH, preparo do meio e inoculação.
- `BRIX` — BRIX PRÁTICA 1.xlsx (planilha): Aba Plan1: medições de °Brix e dados do mosto de cana.
- `CHAPT` — tabela chaptalização.pdf (tabela): °Babo × °Brix × álcool provável × kg de açúcar/100 L.
- `AV` — Protocolo - Acidez Volátil bebidas.pdf (protocolo): Método Cazenave-Ferré (Tecnal), cita Portaria 76/1986.
- `PICNO` — teor alcoólico bebidas picnometria.pdf (roteiro de prática): Prática 2: picnômetro, destilação simples, Tabela 5.3 e 5.4.
- `ABV` — Manual de Instruções - ABValuer.pdf (manual): Manual LT2203 (págs. impressas) + guia rápido de 10 passos (1ª folha do PDF).
- `CACH2` — aula 2 matéria-prima produção cachaça.pdf (aula): Cana, variedades, moagem, rendimentos.
- `CACH3` — aula 3 fermentação cachaça.pdf (aula): Fatores de fermentação, fermentos.
- `CACH4` — aula 4 destilação e dimensionamento alambique.pdf (aula): Frações, cobre, cálculo de cachaça e eficiência.
- `CACH5` — aula 5 envelhecimento legislação e análise cachaça.pdf (aula): Envelhecimento, IN 13/2005 (citada), controle, picnometria.
- `PRATCACH` — PRÁTICA cachaça.pdf (roteiro de prática): Processo de produção e cálculo da quantidade de aguardente.
- `VINHO` — aula teórica Vinhos.pdf (aula): Uvas, colheita, vinificação tinto/branco/rosé, malolática, maturação.
- `INDUP` — O Manual Basico Para fazer Vinho - indupropil.pdf (manual (fornecedor)): Mostímetro de Babo, densímetro, metabissulfito, levedura.
- `SIA` — apostila SIA Produção de Cerveja Artesanal.pdf (apostila): Receita Cream Ale, rampa, priming, manômetro.
- `CERVSL` — Produção de Cerveja slides.pdf (aula): Oxigenação, ale × lager, priming, equipamentos.
- `LIVRO` — livro cerveja.pdf (livro): Hornink (2022): cevada, cultivares Embrapa, malteação (págs. do PDF).
- `HIDAP` — apostila Como Fazer Hidromel 2022.pdf (apostila): Receita 5 kg mel/20 L, 15 °Brix, 70 °C/15 min.
- `HIDAULA` — AULA HIDROMEL.pdf (aula): Mesmo processo da apostila; tabela de teores do Decreto 6.871/09.
- `HIDUFPB` — Hidromel — UFPB ... .pdf (página web (LAPBA/UFPB)): Padrões da IN 34/2012 (citada), pH 3,7–4,0, umidade do mel.
- `REFRI` — aula refrigerantes ENQ 472.pdf (aula): Slides em imagem; numeração = ordem das imagens no PDF (≈ página).
- `REFRIPRAT` — aula prática refrigerantes roteiro.pdf (roteiro de prática): Xarope natural e água com gás (Sodastream).
- `VODGIN` — Aula Vodka e Gin.pdf (aula): Álcool base, retificação em coluna, receita de gin.
- `WHISKY` — whisky 1.pdf (aula): Maltagem, rampa, pot still, cortes 10/80/10.
- `LEGIS` — legislacaobebidasnova.pdf (consolidação normativa (MAPA, atualizada em 15/08/2019)): Usada só como referência histórica; conferir vigência.
- `REL1` — Prática 1 ENQ 472.pdf / Prática 1.docx (relatório (apoio)): Série de °Brix 9,1→4,1; pH 2,7.
- `REL2` — Relatório 2 - Cachaça.pdf (relatório (apoio)): ABValuer 0,065 × 100; AV 9,7/10,3/9,4 mL; 8,5 L a 6,5 °GL.
- `REL4` — Refrigerantes.docx (relatório (apoio)): Receita de maracujá, °Brix 17.
- `REL5` — Whisky.pdf (relatório (apoio)): Rampa 65/72/75 °C, 10 °Brix, pH 5,8, cortes.
- `REL6` — Vodka e Gin.pdf (relatório (apoio)): Infusão 34 g zimbro/500 mL; leituras 78→68→58 °GL.
- `LISTA1` — Lista 1 ENQ 472.pdf / lista de exercícios cachaça.pdf (lista (apoio)): Caso 10 ha × 70 t × 600 L.
- `LISTA2` — lista 2 cerveja.pdf (lista (apoio)): Caso de superaquecimento na brassagem (75 °C, iodo positivo).
- `LISTA3` — vinho e hidromel lista.pdf (lista (apoio)): Tabela simplificada de chaptalização (°Brix × 0,6) e limite de 3% v/v.
- Não usados: `Vinho pessoal.docx` (arquivo vazio, 0 bytes); `licensa mastrenova.pdf` (licença do software MestReNova, sem relação com bebidas); `AULA 1 BEBIDAS.docx` (só imagens com títulos, mesmo conteúdo da aula 1).
