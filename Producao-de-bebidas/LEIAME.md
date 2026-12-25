# Da Terra ao Copo

> **Manutenção e arquitetura**: para o mapa completo arquivo por arquivo, contratos internos, roteiros de manutenção e guia para assistentes de IA, veja [README.md](./README.md).

Simulador educacional 3D, em português, de fermentação e produção de bebidas. O aluno acompanha um lote numerado do campo (ou do recebimento) até o envase: opera máquinas, coleta amostras, faz as análises num laboratório operável, interpreta as leituras e decide.

## Como iniciar

Requer **Node.js** (testado com v24). Não há `npm install`: o three.js (r169, licença MIT) já está em `vendor/`.

- Windows: dê dois cliques em `iniciar.cmd` (na pasta *Produção de Bebidas*), ou:
  ```powershell
  cd "C:\Users\PICHAU\Desktop\Produção de Bebidas\app"; node servidor.mjs 8765
  ```
  e abra http://localhost:8765. O servidor escuta só em 127.0.0.1.
- Testes de cálculo, instrumentos e matriz: `node --test tests/*.test.mjs`
- Regenerar a matriz em Markdown: `node ferramentas/gerar-matriz.mjs`
- Testes ponta a ponta no navegador (console da página): `const T = await import('/tests/e2e/auxiliar.js'); await T.rodar('cachaca')` (também `cerveja`, `vinho`, `refrigerante`, `hidromel`, `uisque`, `vodca`, `gim`; vinho aceita `{tipo:'branco'}` ou `{tipo:'rose'}`).

Endereços úteis: `?rota=cachaca&etapa=6` (abre a etapa no modo livre com lote de demonstração), `&apresentacao=1` (sem interface), `&tema=blueprint`, `&luzes=noite`, `&quadro=120&fps=30`.

## Como se usa

- **Abertura**: escolha entre **Minha vinícola** (o jogo), **Aula guiada**, **Exploração livre** e **Desafios**. Embaixo ficam **Catálogo 3D**, **Opções** e **Ajuda**. O botão **Início** do rodapé volta para cá; clicar no nome da bebida, no topo, troca de rota ou de lote.
- **Minha vinícola**: Esc abre o menu, M abre o mapa, E usa o que está à frente e H esconde a interface. A página **Hoje** mostra sempre o próximo passo.
- **Aula guiada**: o cartão **Agora** mostra um passo de cada vez, com o motivo e o botão que resolve. **Mostrar onde** aponta o controle; **Fazer por mim** executa. No 3D, a peça certa brilha sob um marcador dourado, e clicar nela também executa o passo. Coletar de novo sem nada ter mudado não cria outra amostra. As medições são feitas por você no laboratório, também com passo a passo. Se o lote sair da faixa, o cartão diz qual etapa refazer. A aula fica salva: na abertura, use **Continuar a aula**.
- **Exploração livre**: escolha a bebida e a etapa, ou vá direto a uma máquina. Se as etapas anteriores não foram feitas, um lote de demonstração entra pronto. **Assistir** opera a etapa sozinha, com legendas (Esc devolve o controle); **Passo a passo** liga o cartão da aula; **Medir já** dá a leitura sem abrir o laboratório.
- **Mapa da rota**: o número é a etapa e o ✓ marca as concluídas. O botão **Etapas** mostra a lista completa. Na aula, uma etapa concluída abre como revisão: dá para operar à vontade sem mudar o lote, ou refazer a partir dela.
- **Painel da estação**: cada máquina tem controles reais (liga/desliga, válvulas, sliders, dosagens) e leituras de sensores. Botões desabilitados dizem por quê. Pontos de coleta criam amostras.
- **Ficha do lote**: amostras (lote, ponto, horário), ensaios registrados (inválidos marcados com ⚠), gráfico dos valores **medidos**, planilha de fermentação e histórico. Propriedades químicas só aparecem depois de medidas.
- **Laboratório**: escolha a amostra e o instrumento; execute os passos na ordem que quiser (erros de procedimento mudam a leitura); vista ampliada (ocular do refratômetro, menisco da bureta, visor do pHmetro, OLED do ABValuer, trajetória do vapor no Cazenave-Ferré, balança do picnômetro…); registre na ficha. No guiado/livre aparece o diagnóstico do preparo; no desafio, só depois da decisão.
- **Decisões**: previsão → dados medidos → decisão → o que aconteceu → justificativa.
- **Tempo**: bombas/aquecedores rodam em tempo acelerado (×60, ×600 ou ×3600, indicado no rodapé) e só enquanto algo está ligado; fermentação, maturação e campo avançam apenas pelos botões ⏩. No laboratório o processo fica em espera.
- **Teclado**: Tab/Enter nos controles; com a cena focada, setas giram e + / − aproximam; L laboratório, F próxima máquina, C corte, H apresentação, M mapa, ? ajuda, Esc fecha. **Toque**: arrastar gira, pinça aproxima, toque numa máquina abre seus controles; em telas estreitas os painéis viram abas (Estação · Cena 3D · Lote).

## Rotas, equipamentos e análises

| Rota | Começa em | Etapas (até o envase) | Equipamentos 3D operáveis | Pontos de coleta → análises | Decisões |
|---|---|---|---|---|---|
| **Cachaça** (obrigatória) | Canavial | 10: canavial, colheita/recebimento, moagem, tratamento do caldo, mosto, fermentação, alambique, descanso/envelhecimento, padronização, envase | 3 talhões; balança; moenda de 3 rolos; caixa de caldo; bomba + válvula + decantador com chicanas; caixa d’água + bomba com hidrômetro (corte automático); dorna com camisa; alambique de cobre em corte (fornalha, capitel, pescoço de cisne, serpentina, seletor de frações, 3 receptores); tonéis; tanque com agitador; envasadora | caldo dos talhões, caldo bruto/decantado, mosto, vinho (série), carga, cabeça/coração/cauda (sublotes), descanso, padronizada → °Brix, pH, ABValuer, picnometria, acidez volátil | corte do talhão; mosto pronto; fim da fermentação; destino das frações; liberação 38–48 % |
| **Cerveja** (obrigatória) | Campo de cevada | 11: campo, maltagem, moagem, água, mosturação, filtração/lavagem, fervura, resfriamento/aeração, fermentação, maturação, priming/envase/refermentação | parcela de cevada; tanque de maceração, tambor de germinação, estufa; moinho de 2 rolos (folga); tina com termostato e agitador; tina de fervura; bomba + lavagem por gravidade; trocador de placas + aeração; fermentador cônico com airlock; tanque de maturação; envasadora; garrafa com manômetro | água, mosto início/fim da mostura, mosto filtrado/fervido/resfriado, cerveja fermentando (série), garrafa → pH, iodo, °Brix, densímetro, ABValuer, CO₂ (manômetro) | fim da mostura (iodo); fim da fermentação; liberação 1,5–2,0 atm |
| **Vinho** (obrigatória; tinto, rosé ou branco) | Vinhedo | 10: vinhedo, recepção, desengace/esmagamento (prensa e deburbagem no branco), sulfitagem/chaptalização, fermentação aberta (remontagem no tinto), descuba/prensagem ou trasfega + pipa, malolática, estabilização/filtração, maturação, análise e engarrafamento | 3 parcelas em espaldeira; balança e triagem; desengaçadeira; prensa de cesto; cuba com agitador; fermentador aberto; pipa com suspiro; tanque frio + filtro de placas; tonéis; envasadora | bagas das parcelas, mosto, mosto corrigido, fermentando, vinho na pipa, antes/depois da malolática, filtrado, final → °Brix, pH, acidez titulável, densímetro, ABValuer, picnometria com destilação, acidez volátil | colher parcela; mosto pronto (tabela de chaptalização); fim da fase aberta; liberação |
| **Refrigerante** (obrigatória) | Recebimento (placa explica) | 7: recebimento, xarope simples, xarope composto, desaeração, mistura 5:1, carbonatação, controle e envase | tanque de água; dissolvedor/fervedor com termostato e agitador; filtro de placas + trocador; tanque de xarope composto; desaerador; dosadoras com vazão ajustável + misturador; carbonatador (cilindro de CO₂, regulador, manômetros, camisa); envasadora PET | água, xarope simples, xarope composto, bebida (topo e fundo do misturador), carbonatada, pronta → pH, °Brix (escala 28–62), acidez titulável, CO₂ | aprovação do xarope; liberação (°Brix, acidez, CO₂) |
| Hidromel | Apiário | 6 | apiário; panela com termostato e chiller; fermentador com airlock; câmara fria; envasadora; manômetro | mosto de mel, fermentando, garrafa → °Brix, pH, ABValuer, acidez volátil, CO₂ | mosto pronto (15 °Brix); liberação (4–14 % e AV ≤ 20 meq/L citados) |
| Uísque | Maltagem | 12 (maltaria, moinho, tina, trocador e alambique compartilhados com cerveja/cachaça) | — | água, mostura, wash, carga, frações, barril → iodo, °Brix, densímetro, ABValuer, picnometria | fim da mostura, fermentação, frações, liberação 38–54 % |
| Vodca | Recebimento do álcool base | 4: recebimento (2 tambores), diluição, filtração em carvão ativo, envase | tambores; tanque + hidrômetro; coluna de carvão (vazão) | tambores, álcool base, padronizado, filtrado, final → picnometria | aceitar tambor; liberação 36–54 % |
| Gim | Zimbro | 5: zimbro, receita/infusão (X, X/2, X/10, X/100; 48 h), redestilação em coluna com cesto de botânicos, padronização, envase | arbustos de zimbro; tanque de infusão; coluna de retificação com pratos, deflegmador e cesto; tanque + hidrômetro | infusão, carga, frações, final → picnometria | receita conforme; frações; liberação 35–54 % |

A rota do vinho inclui as variantes tinto, rosé e branco. Em **Opções → Referências sobre vinho**, na abertura, consulte o material da Embrapa Uva e Vinho e os métodos de análise da OIV.

## Laboratório: instrumentos

Refratômetro (tampa, prisma, gota, foco, parafuso de zero, duas escalas; erros: prisma sujo, gota insuficiente, sem zerar, sem foco, interferência do etanol) · pHmetro (tampões 7 e 4, lavagem, estabilização, carregamento entre soluções) · bureta 10 mL com menisco (branco, alíquota de 5/10/25 mL, duplicata, ponto final ultrapassado, bureta esvaziada) · acidez volátil Cazenave-Ferré (borbulhador, gerador, torneira de vapor, 100 mL de destilado; “titular direto” invalida) · picnômetro + balança analítica + banho a 20 °C + micro-destilação (bolha, temperatura, sem destilação em fermentado) · ABValuer LT2203 (aquecimento, padrões 0/0,2/0,5/1,0/2,0 com chave-pino, enxágue, 150 mL, antiespumante, AIR 1 min, fatores 1:10/1:100, inundação do sensor) · densímetro / mostímetro de Babo (correção por temperatura) / alcoômetro · teste do iodo · CO₂ (manômetro + tabela de solubilidade). O lote e a leitura são separados: a amostra guarda o valor verdadeiro congelado; o instrumento mostra o que o procedimento permitiu medir.

## Desafios (modo Desafios)

1. **Qual uva colher?** (vinho) – parcelas com históricos diferentes; o refratômetro não foi conferido.
2. **Mosturação ou fermentação?** (cerveja) – três amostras sem rótulo; iodo, °Brix e álcool distinguem.
3. **Cabeça, coração ou cauda?** (cachaça) – frações sem rótulo; teor alcoólico × acidez volátil.
4. **Refrigerante fora da meta** – causa sorteada entre diluição, **defeito na medição** (refratômetro marcado como calibrado mas com zero deslocado), amostragem sem homogeneizar e carbonatação.

## Arquitetura (para reuso)

```
app/
  index.html, css/app.css, servidor.mjs, vendor/three.module.js (+ licença)
  src/sim/        estado e química, sem 3D (testável em Node): chem.js, tabela_densidade_alcool.js, lot.js, process.js, celula.js, instruments.js, cores.js
  src/render/     motor.js (renderer, câmera, qualidade, pausa, quadro fixo), kit.js (peças ligadas a getters), temas.js (materiais, luzes, cortes)
  src/estacoes/   ambiente, célula 3D, máquinas, campo, laboratório, montador genérico (carregados sob demanda)
  src/rotas/      uma rota por bebida + etapas compartilhadas (etapas.js, cervejaria.js) + lotes de demonstração da exploração livre
  src/app/        controlador (lotes, amostras, ensaios, decisões, tempo) e desafios
  src/ui/         interface, laboratório, decisão, gráfico, lupa
  src/data/       fontes.js e matriz.js (fonte única da matriz)
  tests/          *.test.mjs (Node) e e2e/ (navegador)
  docs/           MATRIZ_FONTES.md, TESTES.md, REMOTION.md
```

Rotas e estações são importadas sob demanda. O estado do processo vive em `src/sim`; temas/luzes/câmeras só mudam a aparência (verificado). Para uso no Remotion veja `docs/REMOTION.md`.

## Limites conhecidos

- As curvas (cinética de fermentação, mostura, destilação, carbonatação) são aproximações didáticas calibradas com os poucos números das fontes; estão marcadas como DID na matriz.
- Valores legais aparecem como “citados na fonte – conferir vigência” (a consolidação MAPA da pasta é de 2019).
- O catálogo de vidrarias SiMoEns do seu catálogo local foi avaliado mas não incorporado: é um pacote React/R3F cujas animações não se ligam ao estado da simulação. O three.js reaproveitado veio de `devilsir.github.io/Pocket-Companions/vendor` (original intocado).
- A carbonatação e o teste de CO₂ são representações didáticas; não são instruções de operação de equipamento pressurizado.
