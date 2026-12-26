# Da Terra ao Copo — Guia Técnico, Arquitetura e Mapa para Manutenção e IA

Simulador educacional 3D, em português, de fermentação e produção de bebidas (**Three.js r169** em ES Modules nativos, **sem etapa de build** e sem `npm install`).

> Para o manual pedagógico de uso em sala de aula (rotas, instrumentos, desafios e atalhos para alunos), veja [LEIAME.md](./LEIAME.md).
> Este `README.md` foi escrito para **manutenção humana** e para servir de **contexto direto para assistentes de IA** ao localizar, entender e alterar qualquer arquivo do projeto.

---

## Sumário

1. [Princípios de arquitetura](#1-princípios-de-arquitetura)
2. [Execução e verificação local](#2-execução-e-verificação-local)
3. [Fluxo de dados entre camadas](#3-fluxo-de-dados-entre-camadas)
4. [Mapa técnico de arquivos](#4-mapa-técnico-de-arquivos)
5. [Contratos internos principais](#5-contratos-internos-principais)
6. [Roteiros de manutenção ("Onde mexer para…")](#6-roteiros-de-manutenção-onde-mexer-para)
7. [Guia para assistentes de IA (invariantes e regras de ouro)](#7-guia-para-assistentes-de-ia-invariantes-e-regras-de-ouro)

---

## 1. Princípios de arquitetura

- **Zero build / zero bundler**: HTML + ES Modules nativos (`type="module"`) + CSS com `@import` nativo + Three.js local em `vendor/three.module.js`. Basta servir os arquivos com `node servidor.mjs`.
- **Simulação desacoplada de 3D e DOM (`src/sim/`)**: toda química, balanço de massa, cinética de processo, lotes, amostras e máquinas de estado dos instrumentos vivem em `src/sim/`, sem qualquer dependência de `window`, `document` ou `THREE`. Os módulos puros podem ser importados diretamente em Node para verificações pontuais.
- **Lote vivo × Amostra congelada**: o `Lot` guarda o estado verdadeiro em evolução no processo; ao coletar, cria-se uma `Sample` com cópia congelada (`snapshot`) das propriedades naquele instante. Os instrumentos leem **sempre a amostra**, nunca o tanque.
- **Nada de "cola" química na interface**: propriedades químicas do lote só aparecem na *Ficha do lote* depois que o aluno coleta e registra um ensaio válido (ou inválido, sinalizado com `⚠`) no laboratório.
- **3D dirigido por estado (getters)**: nenhuma peça 3D anima "por conta própria". Cada malha/grupo registra callbacks em `aoAtualizar(g, fn)` que leem getters do estado da simulação (bomba ligada, nível, fluxo, temperatura, posição da tampa, menisco etc.).
- **Temas e luzes puramente visuais**: trocar tema (`realista`, `ilustrado`, `blueprint`, `giz`), iluminação ou modo corte (`userData.casca = true`) nunca altera variáveis do processo.
- **Rastreabilidade de fontes**: toda etapa, equipamento, ensaio e fórmula está mapeada em `src/data/matriz.js` com classificação `REF` (referência), `DID` (aproximação didática), `LAC` (lacuna) ou `APOIO`, com checagem fornecida pela própria matriz e geração em `npm run matriz`.
- **Fachadas de compatibilidade (barrels)**: módulos grandes foram divididos em subpastas (`src/sim/instrumentos/`, `src/render/kit/`, `src/estacoes/campo/`, `src/estacoes/maquinas/`, `src/estacoes/lab/`, `src/rotas/etapas/`, `src/rotas/cervejaria/`, `src/rotas/cachaca/`, `src/rotas/vinho/`, `src/rotas/refrigerante/`), mantendo os arquivos de entrada originais como fachadas/manifestos para não quebrar imports existentes.
- **Catálogo interativo de modelos 3D** pela tela de abertura, em **Catálogo 3D** (ou `?catalogo=1`), com busca por nome ou tag e controles para inspecionar as peças.

---

## 2. Execução e verificação local

Requer apenas **Node.js** (testado em v24). Não há `npm install`.

| Comando | O que faz |
|---|---|
| `npm start` ou `node servidor.mjs 8765` | Sobe o servidor estático local em `http://localhost:8765` (escuta apenas `127.0.0.1`). |
| `npm run matriz` | Regenera `docs/MATRIZ_FONTES.md` a partir de `src/data/matriz.js` (fonte única). |
| `npm run precarga` | Regrava a lista de módulos que o navegador baixa de uma vez (bloco de `index.html` e `src/app/precarga.js`). Rode ao criar, mover ou apagar módulos; `-- --conferir` só avisa se está desatualizada. |
| `npm run rotas` | Aluno automático, sem navegador: percorre as 8 rotas seguindo o passo a passo e falha se alguma etapa não puder ser concluída. Com `-- --saltos` abre cada etapa direto, testa a revisão e reabre a aula salva; com `-- --erros=5` repete com um aluno que mexe onde não deve; com `-- --gravar` regrava os lotes de demonstração; com `-- cerveja` mostra cada passo de uma rota. |

### Verificação rápida no navegador

- **Rotas**: entre em `/?rota=vinho&etapa=0`, opere um controle e troque de etapa. Em modo guiado, confira se o requisito bloqueia o avanço antes da ação correspondente. Em `/?lab=1&foco=abv` verifique o foco e uma leitura válida/uma inválida; mudar o lote não altera uma amostra coletada.
- **Jogo**: em `/?modo=jogo`, use uma partida de verificação em perfil separado. Visite loja, cantina, oficina, praça, farmácia, biblioteca e a Casa de Limpeza. Teste uma compra sem saldo e outra válida; recarregue e confira estoques/progresso. Compre uma lixeira, observe descarte numa visita e conclua uma limpeza para conferir coleta e consumo do insumo.
- **Catálogo**: em `/?catalogo=1`, aguarde a coleta assíncrona de modelos do campus; busque com/sem acento e abra um equipamento ou uma animação. Confira enquadramento, filtros e prévia sem gravar nenhum estado de partida.
- **Desempenho**: repita em qualidade baixa e tela estreita; compare a mesma situação do jogo em ambos os níveis gráficos. Confira console e rede, não apenas a presença do canvas.
- Use `node --check caminho/arquivo.js` nos módulos JavaScript modificados e `git diff --check` para o diff. Esta cópia não inclui suíte automatizada; não recrie arquivos de verificação versionados.

Inspeção local pelo DevTools (como apoio à verificação pelos menus reais):

```js
await DTC.carregar('vinho', 0);
console.log(DTC.estado());
await DTC.lab('abv');
await DTC.catalogo();
const { completarCatalogoJogo } = await import('./src/estacoes/catalogo3d.js');
const modelos = await completarCatalogoJogo();
console.log(modelos.length, new Set(modelos.map(modelo => modelo.id)).size);
```

### Parâmetros de URL úteis (depuração e gravação Remotion)

- `?rota=cachaca&etapa=6` — abre a etapa (índice 0-based) em modo livre com lote de demonstração (`src/rotas/demos.js`).
- `?catalogo=1&modelo=planta-cana` — abre diretamente o **Catálogo de modelos 3D** (opcionalmente já focado em um modelo pelo `id`).
- `?lab=1&foco=abv` — abre diretamente o **Laboratório 3D** (opcionalmente focado em um instrumento: `refrat`, `ph`, `at`, `av`, `picno`, `abv`, `dens`, `iodo`, `co2`).
- `?modo=jogo` - abre a entrada do jogo e a seleção de partidas.
- `&modo=guiado` — força modo guiado mesmo ao abrir por URL.
- `&tema=blueprint` (`realista` | `ilustrado` | `blueprint` | `giz`) e `&luzes=noite` (`estudio` | `sol` | `noite`).
- `&apresentacao=1` — esconde toda a UI (tecla `H` alterna).
- `&quadro=120&fps=30` — congela o relógio 3D exatamente no quadro especificado (determinístico).
- `?shaders=1` — liga a conferência de erros dos shaders (desligada por padrão, porque trava a página enquanto cada um compila). Use ao criar um material com `onBeforeCompile`.

---

## 3. Fluxo de dados entre camadas

```mermaid
flowchart TD
  HTML["index.html + css/app.css"] --> MAIN["src/main.js"]
  MAIN --> MOTOR["src/render/motor.js (Three.js, câmera, loop)"]
  MAIN --> APP["src/app/app.js (Controlador: lotes, etapas, tempo, ensaios)"]
  MAIN --> INST["src/sim/instrumentos/indice.js (Instâncias dos instrumentos)"]
  MAIN --> LAB["src/ui/lab.js (Painel do laboratório)"]
  MAIN --> UI["src/ui/ui.js (Interface principal)"]
  MAIN --> DTC["src/app/api_dtc.js (window.DTC / Remotion)"]

  APP --> ROTAS["src/rotas/indice.js (Import dinâmico de rotas)"]
  ROTAS --> EST["src/estacoes/padrao.js + celula3d.js + maquinas.js + campo.js"]
  APP --> LAB3D["src/estacoes/laboratorio.js (Bancada 3D sob demanda)"]

  EST --> KIT["src/render/kit.js + temas.js"]
  LAB3D --> KIT
  ROTAS --> SIM["src/sim/ (chem, process, celula, lot, cores)"]
  LAB --> INST
  UI --> UIMODS["src/ui/ (painel_estacao, ficha_lote, modais, decisao, grafico, lupa)"]
  UIMODS --> DATA["src/data/ (matriz.js, fontes.js)"]
```

**Ciclo de atualização em tempo real:**
1. `Motor.quadro()` roda a cada `requestAnimationFrame` (ou em quadro fixo via `DTC.quadro`).
2. `Motor` chama `App.quadro(anim)` → se `local === 'fabrica'` e `estacao.ativo()` for verdadeiro, avança `estacao.passo(dtMin)` e `tSim`.
3. `Motor` chama `atualizarArvore(estacao.grupo, anim)`, executando todos os callbacks de `aoAtualizar()` que leem o estado atualizado da simulação.
4. `UI` atualiza os controles/leituras vivos do painel esquerdo a cada 250 ms (`atualizarVivos()`) e redesenha painéis/ficha por eventos emitidos por `App.emitir(...)`.

---

## 4. Mapa técnico de arquivos

### Raiz do projeto

| Arquivo | O que faz | Quando editar |
|---|---|---|
| `index.html` | Casca HTML semântica: mapa (`#mapa`), palco 3D (`#cena`), painéis (`#painelEsq`, `#painelDir`), lupa, abas móveis, rodapé, abertura (`#menuPrincipal`), janela (`#modal`), travessia de carregamento (`#labCarregando`) e avisos (`#toast`). Os dois últimos ficam na raiz do documento para aparecer acima das janelas. Carrega `css/app.css` e `src/main.js`. | Ao adicionar regiões estruturais globais ou elementos raiz de acessibilidade. |
| `package.json` | Metadados do projeto (`"type": "module"`) e scripts `start` e `matriz`. Sem dependências externas. | Ao alterar os comandos de CLI documentados. |
| `servidor.mjs` | Servidor HTTP estático mínimo em Node (apenas `127.0.0.1`, `cache-control: no-cache`, bloqueio de path traversal). | Se precisar adicionar novos tipos MIME ou ajustar a porta padrão. |
| `README.md` | Este guia técnico de arquitetura, mapa de arquivos e instruções para manutenção e IA. | Sempre que criar/mover módulos ou alterar contratos arquiteturais. |
| `LEIAME.md` | Manual de uso pedagógico: instruções de execução, tabela de rotas, instrumentos, desafios e limites conhecidos. | Ao alterar funcionalidades visíveis ao aluno/professor. |

### Estilos (`css/`)

| Arquivo | O que faz | Quando editar |
|---|---|---|
| `css/app.css` | Folha de entrada única vinculada no `index.html`; apenas faz `@import` dos módulos CSS, incluindo as folhas do jogo, tempo visual e biblioteca. | Ao adicionar um novo arquivo CSS modular. |
| `css/tokens.css` | Variáveis CSS (`:root`), paleta (tinta de uva, marfim, champanhe e bordô), `--serifa`, reset global, acessibilidade (`.vh`, `.pular`, `:focus-visible`) e botões base (`.bt`). O bloco escuro também vale para `.cine` e `.abertura`, que são sempre escuros. Texto sobre `--primaria` usa `--sobre-primaria`. | Ao ajustar paleta de cores, tipografia ou tamanhos globais de painéis. |
| `css/layout.css` | Posicionamento fixo do `#topo`, `#mapa` (chips de etapa), `#palco` (3 colunas), `#cena`, `#painelEsq`, `#painelDir` e `#rodape`. | Ao alterar o layout principal da tela. |
| `css/componentes.css` | Cartões, acordeão `.maq`, controles `.ctl`/`.tg`, leituras `.leit` (com ícones de status), requisitos `.req`, tabelas, gráfico, passos do laboratório, `.zoom`, `.res`, `.diag` e `.abas`. | Ao estilizar componentes dos painéis da estação, ficha ou laboratório. |
| `css/modais.css` | Janelas `.modal`, fluxo de decisões `.opcoes-dec`/`.consequencia`, cartões de rota, `#toast` (legenda) e `#lupa`. | Ao ajustar janelas, avisos ou a lupa microscópica. |
| `css/menu_principal.css` | Tela de abertura, janelas sobre ela, opções, escolha de rota e travessia de carregamento. | Ao mudar a abertura ou o carregamento. |
| `css/aula.css` | Mapa da rota, cartão "Agora", lista de etapas, resumo final e o modo Assistir. | Ao mudar a aparência da aula ou da exploração livre. |
| `css/jogo.css` | Conteúdo das páginas da vinícola: cartões, compras, equipe, concursos, editor 3D e controles de toque. | Ao mudar o miolo de uma página do jogo. |
| `css/cinema.css` | Moldura do modo jogo: trilho, topo, capítulos, Hoje, mapa, partidas, fim do dia, HUD, cartelas e cortes. | Ao mudar menu, HUD ou mapa do jogo. |
| `css/modos.css` | Modo apresentação (`body.apresentacao`), media queries responsivas (`≤ 900px` com abas móveis), `.movimento-reduzido` e `[hidden]`. A classe vem de `src/render/movimento.js`; não use `prefers-reduced-motion` direto. | Ao ajustar comportamento mobile, animações ou modo gravação/apresentação. |

### Inicialização e controlador (`src/` e `src/app/`)

| Arquivo | O que faz / Exports | Quando editar |
|---|---|---|
| `src/main.js` | Bootstrap enxuto (~20 linhas): cria `Motor`, `App`, `criarInstrumentos()`, `Lab`, `UI`, inicia o loop 3D e instala a API `window.DTC` + parâmetros de URL. | Raramente; apenas ao adicionar um subsistema global de topo. |
| `src/app/app.js` | Classe `App` e `tipoBate`: núcleo do estado da sessão — gerencia `lotes`, `amostras`, `ensaios`, `decisoes`, `log`, `tSim`, `acel`, troca de rota/lote/etapa, entrada/saída do laboratório e do catálogo 3D (`abrirCatalogo`, `selecionarModeloCatalogo`, `voltarCatalogo`), verificação de requisitos e conclusão de etapas. | Ao mudar regras de progressão, coleta, registro de ensaios, tempo simulado ou alternância de contextos (fábrica, laboratório, catálogo e jogo). |
| `src/app/progresso.js` | Entrada e saída das etapas: foto do lote na entrada, etapa em andamento mantida na memória, revisão sem efeito no lote, refazer a partir de uma etapa e aula salva em `localStorage` (`dtc.aula.v1`, sempre no começo da etapa). | Ao mudar o que acontece quando se troca, revê ou refaz uma etapa. |
| `src/app/api_dtc.js` | `instalarApiDTC(app, motor, ui)` e `aplicarParametrosURL(...)`: expõe `window.DTC` (controle programático de rota, câmera, tema, quadro fixo, captura PNG, operação de máquinas, `catalogo()` e `lab()`) e listener `postMessage` para Remotion/iframe. | Ao adicionar comandos para automação, inspeção local ou gravação em vídeo. |
| `src/app/desafios.js` | Array `DESAFIOS` com os 4 desafios do modo Desafios (`vinho-parcela`, `cerveja-mostura`, `cachaca-fracoes`, `refri-meta`), preparação de amostras ocultas e gabaritos. | Ao criar novos desafios ou ajustar os cenários investigativos existentes. |
| `src/app/precarga.js` | **Gerado** por `npm run precarga`. `adiantarJogo()` baixa os módulos da vinícola depois que a abertura aparece. | Não editar à mão. |

### Núcleo de simulação sem 3D/DOM (`src/sim/`)

| Arquivo | O que faz / Exports | Quando editar |
|---|---|---|
| `src/sim/chem.js` | Funções puras de química e tabelas das fontes: `round`, `clamp`, `interp`, `diluir`, `aguaParaDiluir`, `volumeCachaca`, `eficienciaDestilacao`, `acidezVolatil`, `acidezVolatilAlcoolAnidro`, `acidezTitulavelMeqL`, `acidezEmGL`, `densidadePicnometro`, `alcoolPorDensidade`, `densidadePorAlcool`, `rhoAgua`, `chaptalizacao`, `baboPorBrix`, `correcaoBabo`, `abvPorDensidades`, `priming`, `bebidaBrixPorXarope`, `volumesCO2`, `brixMistura`, `rhoSolucaoAcucar`, `acucarGLPorBrix`, `brixPorAcucarGL`, `etanolGL`, `co2PorEtanol`, `brixAparente`, `densidadeBebida`, `abvFatorDiluicao`, `RENDIMENTO_CANA`. | Ao adicionar/corrigir fórmulas físico-químicas ou tabelas de referência (conferir valores com as fontes e verificar por importação em Node). |
| `src/sim/tabela_densidade_alcool.js` | `DENSIDADE_ALCOOL` (Tabela 5.3: `% v/v` × massa específica a 20 °C de 0 a 100 %) e `CORRECOES_TABELA_5_3` (registro das 8 correções tipográficas feitas na tabela da fonte). | Apenas para revisão de dados tabulados de picnometria. |
| `src/sim/lot.js` | `PROPS_PADRAO`, `Lot` (lote vivo com histórico, série temporal e derivação de sublotes), `Sample` (cópia congelada da coleta com consumo de volume), `snapshot`, `resetSeq`. | Ao adicionar novas propriedades físico-químicas padrão aos lotes/amostras. |
| `src/sim/process.js` | Modelos cinéticos didáticos: `PERFIS_FERMENTACAO`, `passoFermentacao`, `passoMostura`, `teorVapor`, `temperaturaEbulicao`, `passoDestilacao`, `acumular`, `novoReceptor`, `passoCarbonatacao`, `volumesTotais`. | Ao recalibrar curvas de fermentação, mostura, destilação ou carbonatação. |
| `src/sim/celula.js` | `PROPS_AGUA`, `misturar(pa, va, pb, vb)` (balanço de massa/volume e média de `[H+]`) e classe `Celula` (vasos com aquecedor/termostato/camisa/agitador + linhas com bomba, válvulas, hidrômetro, corte automático e diagnóstico de bloqueio). | Ao adicionar novos comportamentos genéricos de vasos, tubulações ou bloqueios de transferência. |
| `src/sim/cores.js` | `CORES` (paleta visual de líquidos por bebida/etapa), `hex`, `corLiquido(props)` (esbranquiça visualmente conforme turbidez). | Ao ajustar cores visuais de mostos, vinhos, xaropes ou destilados. |
| `src/sim/instruments.js` | **Fachada** que reexporta tudo de `src/sim/instrumentos/indice.js` para compatibilidade. | Ao exportar um novo instrumento criado em `src/sim/instrumentos/`. |
| `src/sim/instrumentos/indice.js` | Reexporta todos os instrumentos e fornece `criarInstrumentos()` com sementes determinísticas. | Ao registrar um novo instrumento no laboratório. |
| `src/sim/instrumentos/base.js` | `rng(seed)` (LCG determinístico) e classe `InstrumentoBase` (`ruido`, `nota`, `passo`). | Ao mudar a interface base de passos/log de instrumentos. |
| `src/sim/instrumentos/refratometro.js` | Classe `Refratometro` (°Brix, duas escalas `0–32` e `28–62`, tampa, prisma, limpeza, zero com água, foco, gota insuficiente, interferência do etanol). | Ao alterar comportamento ou erros didáticos do refratômetro. |
| `src/sim/instrumentos/phmetro.js` | Classe `PHmetro` (ligar, lavagem, carryover entre soluções, tampões 7 e 4, estabilização exponencial, slope/offset). | Ao ajustar dinâmica ou calibração do pHmetro. |
| `src/sim/instrumentos/bureta.js` | Classe `Bureta` (10 mL NaOH 0,1 N, leitura de menisco, gotejamento/fluxo, erlenmeyer, cor da fenolftaleína). Compartilhada por `AcidezTitulavel` e `AcidezVolatil`. | Ao mudar comportamento físico da bureta ou do indicador. |
| `src/sim/instrumentos/acidez_titulavel.js` | Classe `AcidezTitulavel` (branco, pipetas 5/10/25 mL, duplicata concordante, influência de CO₂, ponto ultrapassado). | Ao alterar protocolo ou cálculo da acidez titulável. |
| `src/sim/instrumentos/acidez_volatil.js` | Classe `AcidezVolatil` (aparelho Cazenave-Ferré: gerador, borbulhador, torneira de vapor, eliminação de ar/CO₂, destilado 100 mL, atalho inválido "titular direto"). | Ao alterar protocolo Cazenave-Ferré ou diagnóstico de erros. |
| `src/sim/instrumentos/picnometro.js` | Classe `Picnometro` (balança analítica, banho a 20 °C, micro-destilação para fermentados, completar a 50 mL, bolha, Eq. 5.1 + Tab. 5.3). | Ao alterar protocolo ou diagnóstico da picnometria. |
| `src/sim/instrumentos/abvaluer.js` | Classe `ABValuer` (LT2203: warmup, 5 padrões com chave-pino, enxágue, diluições 1/1:10/1:100, antiespumante, bomba AIR 60 s, inundação/inclinação, resíduo no canal). | Ao alterar comportamento do ABValuer. |
| `src/sim/instrumentos/densimetro.js` | Classe `Densimetro` (3 modos: densímetro de massa específica, mostímetro de Babo com correção por T, alcoômetro Gay-Lussac; erro de encostar na parede e bolhas de CO₂). | Ao alterar comportamento do densímetro, Babo ou alcoômetro. |
| `src/sim/instrumentos/rapidos.js` | Funções puras `testeIodo(sample)` e `testeCO2(sample, { T, agitado })`. | Ao alterar testes rápidos de iodo ou CO₂. |
| `src/sim/leitura_direta.js` | `lerDireto(amostra, ensaio)`: a leitura de um instrumento bem usado, para "Medir já", Assistir e `npm run rotas`. | Ao criar um novo tipo de ensaio. |
| `src/sim/personagem.js` | `EPIS`, `OPCOES_PERSONAGEM`, `normalizarPersonagem`, `escalaAlturaPersonagem`: os dados da aparência, sem 3D. O corpo está em `src/estacoes/explorador_quimicraft.js`. | Ao criar uma opção de aparência. |

### Motor 3D, temas e kit procedural (`src/render/`)

| Arquivo | O que faz / Exports | Quando editar |
|---|---|---|
| `src/render/motor.js` | `QUALIDADE` e classe `Motor`: `WebGLRenderer`, câmera orbital (mouse, toque, pinça, teclado), raycaster de clique, troca/descarte de estações, pausa com aba oculta e controle determinístico por quadro (`definirQuadro`). | Ao alterar câmera, controles de entrada, pós-processamento ou gerenciamento de memória WebGL. |
| `src/render/aquecimento.js` | Compila em paralelo os shaders de uma cena antes do primeiro quadro e envia as texturas em fatias. O motor usa em `aquecer()`, `anteciparCampus()`/`adiantar()` (compila enquanto o campus é montado) e `pronto()` (espera a cena poder ser mostrada). | Se uma cena nova travar ao aparecer. |
| `src/render/lotes_lab.js`, `src/render/detalhe.js` | Desenho agrupado do laboratório e do campo, e troca de detalhe com a distância. O lote guarda as duas versões de cada peça. | Ao mexer em detalhe por distância ou em peças que somem do lote. |
| `src/render/medir_texto.js` | `medidaDoTexto`: largura e altura de um texto para qualquer tamanho, medidas uma vez só. | Em rótulos e placas novos, no lugar de `ctx.measureText` em laço. |
| `src/render/kit/espectro_eds.js` | `desenharEspectroEDS`: gráfico 2D do espectrômetro. | Ao mudar o gráfico. |
| `src/render/temas.js` | `TEMAS`, `LUZES`, `material`, `malha`, `aplicarTema`, `definirTema`, `temaAtual`, `aplicarCorte`, `aplicarCorteMesh`, `montarLuzes`. Define materiais semânticos (incluindo `MeshPhysicalMaterial` para vidrarias borossilicato, vidro âmbar, cobre polido, líquidos, cristais e cerâmica) e os 4 estilos visuais. | Ao criar novos materiais semânticos, temas visuais ou presets de iluminação. |
| `src/render/refino.js` | Acabamento comum: `refinarGeometria` arredonda a quina de toda caixa e cilindro criados por `malha()`; `acabar` liga o micro-relevo de cada papel de material (tabela `ACABAMENTOS`); líquidos ondulam; folhas da tabela `FOLHAGEM` balançam com o vento (`BRISA`) e deixam passar luz, na placa de vídeo (`folhear`); `fundirPorMaterial(grupo)` junta peças paradas numa malha por material. | Ao criar um material novo ou ajustar brilho e textura. Não use `fundirPorMaterial` em peças que se movem ou recebem clique. |
| `src/render/sinal_guia.js` | `SinalGuia`: brilho na peça certa, marcador dourado e anel no chão. Acionado por `motor.destacarGuia(obj)`. | Ao mudar a sinalização da aula no 3D. |
| `src/render/kit.js` | **Fachada** que reexporta todas as peças de `src/render/kit/`. | Ao adicionar novas peças genéricas no kit 3D. |
| `src/render/kit/base.js` | `V`, `grupo`, `aoAtualizar`, `atualizarArvore`, `clicavel`, `piso`, `caixa`, `cilindro`, `esfera`, `torno`, `liquidoTorno`. | Ao alterar primitivas geométricas ou o mecanismo de atualização/clique 3D. |
| `src/render/kit/visores.js` | `visorTexto` (telinha canvas dinâmica com ajuste automático de largura), `rotulo` (sprite de texto legível) e `manometro` (mostrador analógico com ponteiro). | Ao melhorar legibilidade ou visual de visores, etiquetas e manômetros 3D. |
| `src/render/kit/equipamentos.js` | `tanque` (sanitário com boca de visita, anéis de solda, pés com sapatas e visor de nível graduado), `valvula` (flangeada com alavanca + LED), `bomba` (motor aletado, voluta, rotor e ventoinha), `tubo` (curva CatmullRom com flanges + fluxo), `agitador` (motoredutor + pás inclinadas), `queimador` (bicorona com chamas duplas) e `rolos` (triangulares/duplos engrenados). | Ao aprimorar ou corrigir peças industriais reutilizáveis. |
| `src/render/kit/efeitos.js` | `bolhas` (com oscilação lateral), `vaporPluma` (pluma ascendente expansível), `espumaSuperficie` (krausen/espuma orgânica), `redemoinho` (vórtice de agitação) e `gotejamento` (gotas alongadas). | Ao criar ou ajustar efeitos de partículas e fluidos 3D. |
| `src/render/kit/detalhes.js` | `comInercia` (motores que aceleram e param aos poucos), `engrenagem`, `parafusos`, `plaqueta`, `motorEletrico`, `lateralFundida` e `labaredas`. | Ao detalhar uma máquina: reaproveite estas peças. |

### Estações 3D, botânica, vidrarias, reagentes e catálogo (`src/estacoes/`)

| Arquivo | O que faz / Exports | Quando editar |
|---|---|---|
| `src/estacoes/padrao.js` | Montador genérico (`default` + `celulaAtiva`): combina `ambiente` + `montarCelula` + `extras` + `placa` a partir da especificação retornada por `etapa.montar(ctx)`. | Ao adicionar novas capacidades comuns a todas as estações. |
| `src/estacoes/celula3d.js` | `montarCelula`, `controlesVaso`, `leiturasVaso`, `controlesLinha`, `leiturasLinha`: traduz uma `Celula` em tanques, tubos, bombas, válvulas, plumas de vapor, espuma de fermentação, bancadas de insumos/reagentes dosados e descritores de controle/leitura para a UI. | Ao mudar como vasos, linhas e insumos aparecem em 3D ou quais controles geram no painel. |
| `src/estacoes/ambiente.js` | `ambiente(tipo)` (`fabrica` com barrado azulejado e janelas, `adega` com tijolo/vigamento/arandelas, `lab` com chuveiro/lava-olhos de emergência, `campo` com colinas e cerca) e `placa(texto)`. | Ao modificar cenários de fundo ou placas informativas. |
| `src/estacoes/salao_producao.js` | Salão de produção, adega em arcos, estúdio do catálogo e sombras de contato. | Ao mudar o cenário das estações internas. |
| `src/estacoes/relva.js` | Capim e flores do campo com vento calculado na placa de vídeo. | Ao mudar o gramado das etapas de campo. |
| `src/estacoes/oclusao_campus.js` | O que não pode ser visto não é desenhado: aberturas do laboratório, da cantina e da loja, muros opacos e setores atrás deles. Vale só para o desenho; colisão, equipe e estoque não mudam. | **Sempre** que mudar de lugar uma parede, porta ou janela desses prédios. |
| `src/estacoes/formas_corpo.js` | Formas orgânicas (`FORMAS`) e o material dos personagens (`materialCorpo`, com pele, tecido, cabelo, couro, brilho e metal num só lote). | Ao mudar a aparência dos personagens. Toda forma cabe num cubo de lado 1. |
| `src/estacoes/acabamento_maquinas.js` | Materiais industriais a partir da cor antiga (`materialMaquina`), caixas e cilindros torneados que aceitam animação por escala, tampos abaulados e `compactarModelo`, que ensaia a animação e une só as peças que não se mexem. | Ao criar máquina nova da farmácia ou da oficina. Se uma peça parar de se mexer depois da união, acrescente em `posesDeEnsaio` a pose em que ela se move. |
| `src/estacoes/pecas_industriais.js` | Biblioteca de peças prontas: manômetro, válvulas, tri-clamp, motores, visor, grade, torre de sinal, mangueira, volante, placas gravadas. | Ao detalhar qualquer equipamento: reaproveite antes de modelar. |
| `src/estacoes/detalhes_maquinas.js` | Detalhes próprios de cada máquina da farmácia e da oficina, por `id`. | Ao enriquecer ou corrigir uma máquina específica. |
| `src/estacoes/detalhes_lab.js` | Detalhes de capela, mufla, estufa, centrífuga, balança, bomba, cromatógrafo e EDX. Os cliques atravessam estas peças. | Ao detalhar um equipamento do laboratório. |
| `src/estacoes/mobilia_loja.js` | Marcenaria da loja (molduras, pés torneados, almofadas), adega refrigerada, climatizador, circulador, taças, garrafas e folhagens. | Ao mudar os móveis e plantas da loja. |
| `src/estacoes/gestos_npc.js` | Movimento dos personagens: `poseGesto` (gestos em fases, com mãos, tronco, cabeça e joelhos), `passada` (apoio e balanço da perna, sem o pé escorregar) e `alcancar` (leva a palma até um ponto do mundo). | Ao criar ou ajustar um gesto. As convenções de sinal estão no topo do arquivo. |
| `src/estacoes/ferramentas_npc.js` | O que cada pessoa segura em cada gesto (`EM_USO`), os modelos e como a peça acompanha o punho (`PEGADA`). | Ao dar uma ferramenta nova a um funcionário. |
| `src/estacoes/crianca_visitante.js` | Criança das famílias: corpo próprio, passada curta, pulinhos e cabelo solto. | Ao mudar a aparência ou o jeito das crianças. |
| `src/estacoes/campo.js` | **Fachada** que reexporta todas as cenas agrícolas e espécimes botânicos de `src/estacoes/campo/`. | Ao adicionar ou reexportar uma nova cultura agrícola ou planta 3D. |
| `src/estacoes/campo/comum.js` | `lerpCor`, `geoFolhaGraminea` (lâmina arqueada com nervura), `geoFolhaVideira` (folha palmada 5-lobada) e `canteiroSolo` (leiras/sulcos de plantio). | Ao criar geometrias botânicas ou canteiros reutilizáveis. |
| `src/estacoes/campo/lotes_botanicos.js` | Peças de todas as plantas: `Lote` (hastes, folhas e frutos instanciados), folha lobada em três níveis de detalhe, lâmina de gramínea, folha crespa, copas e coníferas. | Ao criar uma planta. Troque só o que muda de estado: `limpar`, repor e `fechar`. |
| `src/estacoes/campo/cana.js` | `plantaCana` (touceira com 4 fases fenológicas: muda/tolete → perfilhamento → grande crescimento com gomos/banda cerosa → maturação, mais corte/queimada) e `canavial` (3 talhões + viveiro didático). | Ao editar a morfologia da cana-de-açúcar ou o cenário do canavial. |
| `src/estacoes/campo/vinhedo.js` | `videira` (*Vitis vinifera* com escala BBCH: muda tutorada → floração → bagas ervilha → pintor/maturação + espaldeira contínua e podridão *Botrytis*) e `vinhedo` (3 parcelas diferenciadas + canteiro BBCH). | Ao editar videiras, cachos ou parcelas do vinhedo. |
| `src/estacoes/campo/cevada.js` | `plantaCevada` (*Hordeum vulgare* 2 fileiras na escala Zadoks: plântula/muda → perfilhamento → elongação → espigamento com aristas → maturação dourada inclinada) e `cevada` (parcela de 10 m² com plantas instanciadas). | Ao editar a cevada cervejeira e sua evolução no campo. |
| `src/estacoes/campo/apiario_zimbro.js` | `colmeiaLangstroth` (assoalho/alvado, ninho, melgueiras com quadros de favos, tampa metálica e enxame animado), `florCampo` (broto → florada), `apiario`, `arbustoZimbro` (*Juniperus communis* com mudas, gálbulas verdes e maduras) e `zimbral`. | Ao editar colmeias, abelhas, flores melíferas ou arbustos de zimbro. |
| `src/estacoes/vidrarias.js` | Biblioteca procedural de vidrarias e equipamentos laboratoriais reaproveitados/adaptados de `catalogo-assets/simoens-vidrarias` (SiMoEns/UFV): `graduacoes`, `bequer`, `erlenmeyer`, `balaoFundoRedondo`, `balaoVolumetrico`, `proveta`, `tuboEnsaio`, `buretaVidro`, `pipeta`, `condensadorLiebig`, `frascoDrechsel`, `vidroRelogio`, `funilVidro`, `pisseta`, `suporteUniversal`, `chapaAgitadora`, `mantaAquecimento`, `peixinhoMagnetico`, `espatula`, `balancaAnalitica`, `phmetroBancada`. | Ao criar ou refinar qualquer vidraria ou equipamento reutilizável do laboratório. |
| `src/estacoes/reagentes.js` | Reagentes 3D nos 3 estados físicos com rótulos químicos/GHS em Canvas: sólidos (`frascoReagenteSolido` com cristais/grânulos instanciados, `sacoInsumo`, `tigelaBotanicos`), líquidos (`frascoReagenteLiquido` HDPE/âmbar/conta-gotas, `bombonaLiquido`) e gasosos (`cilindroGas` CO₂/N₂ com regulador de 2 manômetros, `plumaGasosa`). | Ao editar ou adicionar reagentes sólidos, líquidos, gasosos ou insumos de processo. |
| `src/estacoes/catalogo3d.js` | `CATEGORIAS_CATALOGO`, `CATALOGO_MODELOS` (registro de modelos base e entradas dinâmicas com arquivo-fonte, tags e controles vivos) e `montarCenaCatalogo(item, st)` (vitrine com pedestal giratório, enquadramento automático e contagem de malhas/triângulos). | Sempre que criar um novo modelo 3D ou quiser expor novos controles de pré-visualização no catálogo. |
| `src/estacoes/maquinas.js` | **Fachada** que reexporta todas as máquinas especiais de `src/estacoes/maquinas/`. | Ao adicionar uma nova máquina 3D especial. |
| `src/estacoes/maquinas/recepcao_preparo.js` | `moenda` (3 rolos, volante raiado, protetor amarelo, colmos com nós, peneira e bagaço), `moinho` (com manípulos e saco de malte), `desengacadeira`, `prensa` (cesto de carvalho + catraca), `balanca` e `decantador` (peneira inclinada + 3 chicanas). | Ao editar modelos 3D de recepção, moagem, prensagem ou decantação. |
| `src/estacoes/maquinas/termica_fermentacao.js` | `trocador` (18 placas corrugadas + 4 tirantes), `airlock` (3 peças pulsante), `barris` (6 arcos + batoque + torneira), `tambor` (roletes trunnion) e `estufa` (chaminé + pluma quente). | Ao editar trocador de calor, filtro de placas, airlock, tonéis ou equipamentos de maltaria. |
| `src/estacoes/maquinas/destilacao_envase.js` | `alambique` (fornalha de tijolinho, caldeira em cebola com escotilha, capitel, pescoço de cisne, condensador inox com serpentina, parroquet e 3 provetas), `coluna` (vidro borossilicato com tirantes, pratos borbulhadores de cobre, cesto de botânicos e deflegmador multitubular), `carbonatador` (com `cilindroGas` CO₂) e `envasadora` (garrafas com rótulo parcial exibindo a cor da bebida). | Ao editar alambique, coluna de retificação, carbonatador ou envasadora. |
| `src/estacoes/laboratorio.js` | Montador da cena 3D do laboratório (carregado sob demanda ao abrir o Lab); compõe os módulos de `src/estacoes/lab/`. | Ao posicionar ou registrar foco de câmera de um novo instrumento na bancada 3D. |
| `src/estacoes/lab/bancada.js` | `montarBancada`: bancada com armários/puxadores, pia/torneira, prateleira com reagentes líquidos e sólidos 3D (HDPE, âmbar, conta-gotas, pisseta e cristais) e estante de 10 tubos de ensaio SiMoEns. | Ao alterar mobiliário, reagentes ou exibição de tubos de amostra. |
| `src/estacoes/lab/instrumentos_basicos.js` | `PERFIL_ERLEN`, `PERFIL_BALAO`, `montarRefratometro` (+ pipeta Pasteur), `montarPHmetro` (SiMoEns + 4 béqueres + pisseta), `montarBureta` (suporte + chapa agitadora + erlenmeyer com peixinho + fenolftaleína), `montarDensimetro` (proveta hexagonal azul) e `montarIodoCO2` (vidro de relógio + afrômetro). | Ao alterar modelos 3D desses instrumentos na bancada. |
| `src/estacoes/lab/instrumentos_analise.js` | `montarAcidezVolatil` (Cazenave-Ferré TE-0871 com manta, borbulhador e condensador Liebig), `montarPicnometro` (balança analítica SiMoEns 0,0001 g + picnômetro Gay-Lussac + banho 20 °C + microdestilador Fig. 5.1) e `montarABValuer` (LT2203 com OLED, 5 furos de calibração, frasco GL45 250 mL, pedra difusora e Batfoam SB1). | Ao alterar modelos 3D do Cazenave-Ferré, picnômetro/balança ou ABValuer. |

### Modo Jogo: mapa, economia e operação

**Menu e HUD da vinícola.** A partida começa direto no campus; o menu é uma camada sobre a cena, e fechá-lo sempre devolve a pessoa ao jogo. `src/ui/jogo_menu.js` define os capítulos (`MENU_JOGO`: Hoje, Produzir, Vender, Comprar, Equipe, Mapa e Ajustes), a linha de situação de cada página e o trilho. Há no máximo dois níveis: a página do capítulo (`capitulo-<id>`) e a página final, montada pela tabela `PAGINAS` de `src/ui/jogo.js`. Para criar uma página, acrescente a aba em `MENU_JOGO`, a função em `PAGINAS` e as palavras de busca em `src/ui/jogo_destinos.js`. `src/ui/jogo_mapa.js` desenha o mapa com as medidas de `SETORES_MAPA`; `src/ui/jogo_hud.js` mostra lugar, hora, caixa, próximo passo e a ação da tecla E. Atalhos na visita: Esc menu, M mapa, / busca, H esconde a interface. Seções longas usam `dobra()` de `dom.js`; `focar()` abre a seção recolhida onde está o destino.

O modo Jogo partilha o motor 3D com as rotas, não o estado pedagógico. `src/ui/jogo.js` é a entrada de partida, gestão, HUD e persistência. Em `src/sim/vinicola.js` ficam `novaVinicola`, `avancarVinicola`, `avancarVinicolaTempoReal`, `progressoValido`, `lerVinicola` e `gravarVinicola`; `src/sim/tempo_vinicola.js` trata a jornada, e `src/estacoes/campus_vinicola.js` monta os setores 3D. O relógio da jornada, os segundos de animação e o tempo acelerado das rotas são conceitos distintos.

| Onde mexer | Módulos e cuidados |
|---|---|
| Cantina, adega, produção e loja | `src/sim/vinicola.js`, `src/sim/receitas_jogo.js`, `src/sim/safras_programadas.js` e `src/sim/adega.js`; visuais e operação em `src/estacoes/vinicola_cenas.js` e `src/estacoes/mercado_vinicola.js`. Lote, análise/liberação, estoque do depósito e vitrine são coisas diferentes. Alterar uma receita não reescreve lotes iniciados. |
| Campo, estufa e clima | `src/sim/talhoes_plantacao.js`, `src/sim/agro_vinicola.js`, `src/sim/cultivo_avancado.js` e `src/sim/clima_cultivo.js`; `src/estacoes/estufa_cultivo.js` e `src/estacoes/clima_cultivo_3d.js`. Separe clima/crescimento efetivos de céu, partículas e ícones. |
| Oficina, horta e Praça | `src/sim/fermentados.js` guarda insumos, lotes, compras, estoques, reposição e vendas; `src/ui/jogo_fermentados.js` é a gestão. `src/estacoes/fabrica_fermentados.js`, `src/estacoes/oficina_predio.js` e `src/estacoes/praca_fermentados.js` montam os ambientes. Revenda não entra na fila de produção. |
| Farmácia | `src/sim/farmacia.js`, `src/ui/jogo_farmacia.js` e `src/estacoes/farmacia.js`; `src/estacoes/farmacia_upstream.js`, `src/estacoes/farmacia_downstream.js`, `src/estacoes/farmacia_utilidades.js` e `src/estacoes/farmacia_modelos.js` são maquetes didáticas, não instruções para produção, formulação ou uso clínico. |
| Biblioteca | `src/sim/biblioteca_catalogo.js` e `src/sim/biblioteca_busca.js` agregam o acervo; `src/estacoes/biblioteca_vinicola.js` e `src/ui/jogo_biblioteca.js` cuidam da visita e da leitura. Preserve termos pesquisáveis e fontes. A biblioteca não é centro de custo. |
| Higiene, resíduos e verba | `src/sim/higiene_setores.js` mede higiene, rotinas e vistoria fictícia; `src/sim/residuos_setores.js` guarda lixeiras, lixo no chão e insumos de limpeza; `src/sim/verba_setores.js` define a verba setorial aplicada na abertura da jornada. A gestão está em `src/ui/jogo_higiene.js`, `src/ui/jogo_residuos.js` e `src/ui/jogo_verbas.js`. A Casa de Limpeza (`src/estacoes/casa_limpeza.js`) é um prédio independente no extremo leste, com entrada pelo passeio principal, com lavatório, cuba de utensílios e depósito. Acesse a pé ou por **Limpeza e manutenção → Visitar a Casa de Limpeza**; compartilha o estoque e as rotinas existentes, sem orçamento ou caixa independente. A área de lavagem da Oficina é mantida. `src/sim/logistica_limpeza.js` liga a retirada de material, o atendimento no setor e a entrega de resíduos; as fases e a carga são salvas, sem recalcular o estoque ao recarregar. A Casa mostra o mesmo estoque da Gestão e o total entregue. |
| Equipe e visitantes | `src/sim/equipe_setores_novos.js` e `src/sim/avaliacoes_clientes.js`; `src/estacoes/clientes_mercado.js`, `src/estacoes/roteiros_clientes.js`, `src/estacoes/visitantes_praca.js`, `src/estacoes/visitantes_farmacia.js` e `src/estacoes/descarte_visitantes.js`. A animação acompanha a compra, consumo ou descarte efetivos; não aplique a transação a cada quadro. |
| Eventos, festas e relatórios | `src/sim/eventos_gestao.js`, `src/sim/concursos.js`, `src/sim/salao_festas.js`, `src/sim/progressao_loja.js` e `src/sim/relatorios_vinicola.js`. Custos, receitas e estoques pertencem à partida e ao livro-caixa comuns. |
| Robôs de limpeza | `src/estacoes/robos_campus.js` instala as patrulhas complementares. Loja e Oficina começam com robôs; os demais são adquiridos em **Limpeza e manutenção → Robôs de limpeza** e persistidos por local. O lixo inicial é criado somente na nova partida, pela criação do estado, não pelo carregamento; `src/estacoes/higiene_ambientes.js` e `src/estacoes/robo_percurso.js` definem rota e coleta. Nas áreas com controle de higiene, o robô só retira lixo leve e ajuda a conservar o piso; não substitui lavagem, equipe nem orçamento. |
| Sinalização, rótulos e ambientação | `src/estacoes/placas_proporcionais.js` desenha placas planas na proporção física; `src/estacoes/etiqueta3d.js` cuida de embalagens e perfis curvos. Em **Configurações → Ambientação**, a preferência de decorações é salva no navegador; desliga o tema de calendário e seus obstáculos, sem mudar o clima nem interromper eventos do jogo. |
| Desempenho e visual | `src/render/motor.js`, `src/render/desempenho.js`, `src/render/detalhe.js` e `src/estacoes/visibilidade_interiores.js`. Resolução, iluminação, sombras, efeitos e detalhamento de modelos não mudam a produção, prazos, custos nem estoques. Ocultar objetos de um interior não equivale a descartar a cena lógica, a colisão ou a operação fora da vista. |
| Catálogo unificado | `src/estacoes/catalogo3d.js` junta fontes fixas e a coleta de `src/estacoes/catalogo_jogo_campus.js`; os módulos por família e `src/estacoes/catalogo_limpeza.js` registram produtos, personagens, equipamentos e animações. `src/ui/catalogo_ui.js` filtra o índice unificado. Preserve IDs, aliases, função de montagem, procedência e controles. Não mantenha total fixo no README: consulte o índice depois da carga. |

**Persistência:** campos novos precisam de padrão tanto na criação da partida quanto em `progressoValido`. Prefira migração aditiva, preservando estoque, ID, preferências e ações em andamento. Não use saves reais para criar condições artificiais; adote uma partida de verificação ou uma cópia em memória.

### Rotas de bebidas (`src/rotas/`)

| Arquivo | O que faz / Exports | Quando editar |
|---|---|---|
| `src/rotas/indice.js` | `ROTAS` (catálogo das 8 rotas com import dinâmico `() => import('./...')`) e `LACUNAS_BEBIDAS` (bebidas citadas sem material suficiente). | Ao adicionar uma nova rota ao aplicativo ou atualizar a lista de lacunas. |
| `src/rotas/comum.js` | Utilitários de rotas: `estacaoPadrao`, `fmtH`, `pontoVaso`, `ponto`, `dosagem`, `fermentarVaso`, `decisao`, `sublote`, `req`, `ultimoValido`, `ultimo`, `linhaDado`. | Ao adicionar helpers reutilizáveis por múltiplas etapas. |
| `src/rotas/demos.js` + `demos_estados.js` | `carregarDemo(app, i)`: prepara o lote para quem entra direto numa etapa. Os estados são gravados por `npm run rotas -- --gravar`; não edite à mão. | Regrave sempre que mudar uma etapa, uma dose sugerida ou um ponto de coleta. |
| `src/rotas/etapas.js` | **Fachada** das etapas compartilhadas (`src/rotas/etapas/`). | Ao exportar novas etapas genéricas reutilizáveis. |
| `src/rotas/etapas/fermentacao.js` | `etapaFermentacao(cfg)` — dorna aberta ou fermentador cônico com airlock. | Ao mudar o fluxo genérico de fermentação. |
| `src/rotas/etapas/alambique.js` | `etapaAlambique(cfg)` e `propsFracao(base, r)` — destilação em alambique ou coluna, seletor de frações e sublotes. | Ao mudar destilação, cálculo esperado ou criação de sublotes de fração. |
| `src/rotas/etapas/finalizacao.js` | `etapaEnvase(cfg)`, `etapaDescanso(cfg)` e `etapaPadronizacao(cfg)`. | Ao ajustar envase, descanso em tonéis ou padronização de destilados. |
| `src/rotas/cervejaria.js` | **Fachada** das etapas compartilhadas por Cerveja e Uísque (`src/rotas/cervejaria/`). | Ao exportar novas etapas de cervejaria. |
| `src/rotas/cervejaria/preparo.js` | `etapaMaltagem`, `etapaMoagem`, `etapaAgua`. | Ao alterar maltagem, moinho de rolos ou preparo de água cervejeira. |
| `src/rotas/cervejaria/brassagem.js` | `etapaMostura`, `etapaFiltracao`, `etapaFervura`, `etapaResfriamento`. | Ao alterar rampa enzimática, filtração, fervura/lupulagem ou resfriamento/aeração. |
| `src/rotas/cervejaria/acabamento.js` | `etapaMaturacao`, `etapaPrimingEnvase`, `pressaoGarrafa`. | Ao alterar maturação a frio ou priming/refermentação na garrafa. |
| `src/rotas/cachaca.js` | **Manifesto da rota Cachaça** (10 etapas, reexporta `brixCampo` e `avaliarLiberacao`). | Ao reordenar etapas ou alterar metadados/lote inicial da cachaça. |
| `src/rotas/cachaca/campo_moagem.js` | `VARIEDADES`, `brixCampo`, `etapaCanavial`, `etapaRecebimento`, `etapaMoagemCana`. | Ao alterar campo, recebimento ou moagem da cana. |
| `src/rotas/cachaca/caldo_fermentacao.js` | `etapaTratamentoCaldo`, `etapaMostoCachaca`, `etapaFermentacaoCachaca`. | Ao alterar decantação, preparo de mosto ou fermentação da cachaça. |
| `src/rotas/cachaca/destilacao_envase.js` | `avaliarLiberacao`, `etapaDestilacaoCachaca`, `etapaDescansoCachaca`, `etapaPadronizacaoCachaca`, `etapaEnvaseCachaca`. | Ao alterar destilação, descanso, padronização ou envase da cachaça. |
| `src/rotas/vinho.js` | **Manifesto da rota Vinho** (10 etapas, variantes tinto/rosé/branco, reexporta `brixUva` e `podridao`). | Ao reordenar etapas ou alterar metadados/lote inicial do vinho. |
| `src/rotas/vinho/vinhedo_recepcao.js` | `TIPOS`, `PARCELAS`, `NF`, `brixUva`, `podridao`, `etapaVinhedo`, `etapaRecepcaoVinho`, `etapaDesengace`. | Ao alterar vinhedo, triagem, desengace ou prensa/deburbagem. |
| `src/rotas/vinho/mosto_fermentacao.js` | `etapaCorrecaoVinho`, `etapaFermentacaoVinho`, `etapaDescuba`. | Ao alterar sulfitagem/chaptalização, maceração/remontagem ou descuba/pipa. |
| `src/rotas/vinho/acabamento.js` | `etapaMalolatica`, `etapaEstabilizacaoVinho`, `etapaMaturacaoVinho`, `etapaEnvaseVinho`. | Ao alterar malolática, estabilização a frio, maturação ou engarrafamento. |
| `src/rotas/refrigerante.js` | **Manifesto da rota Refrigerante** (7 etapas, reexporta `ESPEC` e `avaliarRefri`). | Ao reordenar etapas ou alterar metadados do refrigerante. |
| `src/rotas/refrigerante/xaroparia.js` | `ESPEC`, `etapaRecebimentoRefri`, `etapaXaropeSimples`, `etapaXaropeComposto`. | Ao alterar recebimento, dissolução 60 °Brix ou ordem de adição do xarope composto. |
| `src/rotas/refrigerante/bebida_envase.js` | `avaliarRefri`, `etapaDesaeracao`, `etapaMisturaRefri`, `etapaCarbonatacaoRefri`, `etapaEnvaseRefri`. | Ao alterar desaeração, mistura 5:1, carbonatação ou liberação/envase. |
| `src/rotas/cerveja.js` | Rota Cerveja Cream Ale (11 etapas): campo de cevada + composição das etapas de `cervejaria.js` e `etapas.js`. | Ao ajustar parâmetros da receita SIA ou etapa de campo/fermentação da cerveja. |
| `src/rotas/hidromel.js` | Rota Hidromel (6 etapas): apiário, mosto de mel, pasteurização/resfriamento + fermentação/maturação/envase compartilhados. | Ao ajustar etapas do hidromel. |
| `src/rotas/uisque.js` | Rota Uísque de malte (12 etapas): compõe maltaria, brassagem, fermentação, 2 destilações, carvalho, padronização e envase. | Ao ajustar parâmetros ou etapas do uísque. |
| `src/rotas/vodca.js` | Rota Vodca (4 etapas): recebimento de tambores, diluição, filtração em carvão ativo e envase. | Ao ajustar etapas da vodca. |
| `src/rotas/gim.js` | Rota Gim (5 etapas): zimbro, receita/infusão (`X`, `X/2`, `X/10`, `X/100`), coluna com cesto, padronização e envase. | Ao ajustar etapas do gim. |

### Interface do usuário (`src/ui/`)

| Arquivo | O que faz / Exports | Quando editar |
|---|---|---|
| `src/ui/dom.js` | `h` (criação declarativa de DOM), `limpar`, `toast`, `ESTADO_TXT`, `controle(c)` (widgets incrementais sem perda de foco: toggle, botão, slider, escolha, dosagem) e `leituras(lista)`. | Ao criar um novo tipo de controle de máquina ou melhorar acessibilidade de widgets. |
| `src/ui/ui.js` | Classe `UI`: coordena topo, atalhos de teclado (`L`, `H`, `C`, `M`, `F`, `?`, `Esc`), mapa de etapas, relógio, cliques 3D e delega painéis/modais aos módulos abaixo. | Ao adicionar atalhos de teclado, eventos do topo ou coordenação geral da UI. |
| `src/ui/painel_estacao.js` | `renderPainelEstacao(ui)` e `renderRequisitos(ui)`: painel esquerdo com objetivo, dica, cartão de desafio, acordeão de máquinas vivas, tempo acelerado, coleta e requisitos. | Ao alterar o layout ou comportamento do painel esquerdo da estação. |
| `src/ui/ficha_lote.js` | `renderFichaLote(ui)`: painel direito com cabeçalho do lote, amostras, ensaios registrados, gráfico de valores medidos, planilha de fermentação e histórico. | Ao alterar como a ficha do lote exibe amostras, ensaios ou histórico. |
| `src/ui/menu_principal.js` | Classe `MenuPrincipal`: itens da abertura, navegação por setas e a cena de fundo (`src/render/cena_abertura.js`), ligada sempre que não há estação montada. | Ao mudar os modos ou a tela de abertura. |
| `src/ui/guia_rotas.js` | `proximoPasso(app, requisitos, decisaoFeita)`: olha o estado real da estação e devolve o próximo passo de qualquer bebida (texto, porquê, controle e valor-alvo, ponto, tempo, instrumento, decisão, refazer ou próxima etapa). O vinho delega a `tutorial_vinho.js`. | Ao criar ou mudar uma etapa. Confira com `npm run rotas`. |
| `src/ui/passos.js` | Liga o passo à estação: `passoAtual`, `objetoDoPasso` (onde fica no 3D), `executarPasso` ("Fazer por mim") e `medirRequisito` ("Medir já"). | Ao criar um tipo novo de passo ou de controle. |
| `src/ui/cartao_agora.js` | Cartão "Agora": instrução, motivo, tempo restante e o botão que resolve. | Ao mudar o cartão da aula. |
| `src/ui/etiqueta_guia.js` | Etiqueta do passo na cena: segue o marcador, vira seta quando a peça sai da vista e, com o painel recolhido, traz o botão do passo. | Ao mudar a aula vista pelo 3D. |
| `src/ui/piloto.js` | Classe `Piloto`: o modo Assistir, em que a etapa se opera sozinha com legendas e câmera. | Ao mudar o ritmo ou a narração do filme. |
| `src/ui/tutorial_vinho.js`, `src/ui/tutorial_lab.js`, `src/ui/tutorial.js` | Passo a passo do vinho, passo a passo de cada instrumento e o realce do controle pedido. | Ao mudar o vinho ou um protocolo do laboratório. |
| `src/ui/modais.js` | Janelas de opções, escolha de rota (com os lotes da sessão), fim de rota, ajuda, referências sobre vinho, desafios e comparação. O fundo fica `inert` enquanto uma janela está aberta. | Ao criar novas janelas ou opções. |
| `src/ui/catalogo_ui.js` | `filtrarCatalogo`, `renderCatalogoEsq`, `renderCatalogoDir`: painel do Catálogo de Modelos 3D com busca por nome/tag/arquivo sem acento, filtros de categoria, controles de pré-visualização, enquadramento (`🎯 Enquadrar`) e ficha técnica de edição. | Ao aprimorar filtros, busca ou controles do Catálogo 3D. |
| `src/ui/decisao.js` | `abrirDecisao(ui, et)`: fluxo pedagógico em 5 passos (*previsão → dados → decisão → consequência → justificativa*). | Ao alterar a UX ou registro do modal de decisão. |
| `src/ui/lab.js` | Classe `Lab`: painel do laboratório (seleção de amostra e instrumento, montagem de passos operáveis, diagnóstico e registro do ensaio na ficha). | Ao alterar o fluxo de operação dos instrumentos no painel do laboratório. |
| `src/ui/lab_catalogo.js` | `INSTR` e `metaInstrumento(id)` retornam o nome e uma descrição breve dos instrumentos. | Ao adicionar ou renomear um instrumento. |
| `src/ui/miniaturas_compras.js`, `src/ui/estudio_miniaturas.js`, `src/ui/modelos_miniaturas_gestao.js` | Miniaturas de compras, equipe e farmácia: o primeiro é leve e entra com a página; os outros dois trazem os modelos 3D quando a primeira imagem aparece. | Ao criar uma miniatura. |
| `src/ui/lab_vistas.js` | `desenharVistaInstrumento(cv, instrKey, I)`: renderizadores 2D em Canvas para as vistas ampliadas (ocular do refratômetro, visor pHmetro, menisco da bureta, esquema Cazenave-Ferré, balança do picnômetro, OLED do ABValuer, proveta do densímetro, placa de iodo, manômetro CO₂). | Ao melhorar ou adicionar a vista 2D ampliada de um instrumento. |
| `src/ui/grafico.js` | `desenharGrafico(cv, ensaios, titulo)`: gráfico 2D em Canvas dos ensaios medidos ao longo do tempo (pontos válidos preenchidos, inválidos vazados com `⚠`, formas distintas por ponto de coleta). | Ao melhorar visualização, escalas ou legendas do gráfico de ensaios. |
| `src/ui/lupa.js` | `iniciar(app)` e `parar()`: lupa microscópica esquemática (açúcar, etanol, leveduras e bolhas de CO₂ proporcionais ao vaso). | Ao alterar a representação esquemática microscópica. |

### Dados, ferramentas, documentação e bibliotecas (`src/data/`, `ferramentas/`, `docs/`, `vendor/`)

| Arquivo | O que faz | Quando editar |
|---|---|---|
| `src/data/fontes.js` | `FONTES`: catálogo das referências bibliográficas usadas no projeto. | Ao incluir uma nova fonte bibliográfica. |
| `src/data/matriz.js` | `MATRIZ` (fonte única da matriz de rastreabilidade) e `verificarMatriz()` (valida se toda linha aponta para uma etapa existente e se toda etapa tem linha). | **Sempre** que adicionar, renomear ou remover uma etapa ou ponto de coleta (depois rodar `npm run matriz`). |
| `ferramentas/gerar-matriz.mjs` | Script Node que gera `docs/MATRIZ_FONTES.md` a partir de `src/data/matriz.js`, `fontes.js`, `tabela_densidade_alcool.js` e `indice.js`. | Ao mudar o formato do Markdown da matriz. |
| `docs/MATRIZ_FONTES.md` | Documento gerado automaticamente por `npm run matriz` (não editar manualmente). | Regenerar com `npm run matriz`. |
| `docs/REMOTION.md` | Guia de integração do simulador em composições Remotion via `window.DTC` e `postMessage`. | Ao alterar a API `src/app/api_dtc.js`. |
| `vendor/three.module.js` | Three.js r169 (ES module) + `vendor/LICENSE-three.txt`. | Não editar manualmente. |

---

## 5. Contratos internos principais

### Contrato de uma Rota (`src/rotas/<bebida>.js`)

```js
export default {
  id: 'minha-bebida',          // mesmo id de ROTAS em src/rotas/indice.js e de MATRIZ
  nome: 'Minha Bebida',
  prefixo: 'MIN',              // gera lotes MIN-001, MIN-002...
  opcoesPadrao: {},            // opções iniciais salvas em app.estado.opcoes
  loteInicial: (opcoes) => ({ volumeL: 0, cor: CORES.agua, pH: 7, tempC: 22 }),
  etapas: [ /* array de objetos Etapa */ ],
};
```

### Contrato de uma Etapa

```js
{
  id: 'minha-etapa',           // único na rota; precisa existir em src/data/matriz.js
  titulo: 'Título legível',
  local: 'fábrica',
  fonte: 'Referência bibliográfica',
  objetivo: 'O que o aluno deve fazer',
  dica: 'Fica recolhida em "Dica", no topo do painel',
  estacao: estacaoPadrao,      // () => import('../estacoes/padrao.js')
  requisitos: [
    { ponto: 'id-do-ponto', ensaio: 'brix', descricao: '°Brix válido...' },
    // ou req('descrição', (app) => ({ ok: boolean, texto?: string }))
  ],
  decisao: {                   // opcional
    pergunta: '...',
    previsao: { pergunta: '...', opcoes: ['...'] },
    dados: (app) => ['linha 1', 'linha 2'],
    opcoes: [{ id: 'op1', label: '...', aplicar: (app) => ({ aceita: true, certo: true, texto: '...' }) }],
    justificativas: ['...'],
  },
  montar(ctx) {                // ctx = { app, lote, estado, opcoes, dados, rota }
    return {
      ambiente: 'fabrica',     // 'fabrica' | 'adega' | 'lab' | 'campo'
      celula,                  // instância opcional de Celula
      layout: { vasos: {} },   // posições 3D dos vasos da célula
      extras: [{ obj, maquina: { id, nome, controles: () => [], leituras: () => [] } }],
      pontos: [pontoVaso(...)],
      tempo: { titulo: '...', botoes: [1, 6, 24] }, // opcional: botões ⏩
      avancar(h) {},           // chamado apenas pelos botões ⏩
      ativo: () => false,      // se true, roda passo(dtMin) em tempo acelerado
      passo(dtMin) {},         // passo contínuo enquanto ativo()
      leiturasGerais: () => [],// bloco "Cálculos com os seus dados"
      camera: { alvo: { x: 0, y: 1, z: 0 }, raio: 6, theta: 0.4, phi: 1.1 },
      concluir() { return { ok: true }; }, // ou { ok: false, motivo: '...' }
      dispose() {},            // opcional: limpa listeners registrados pela etapa
    };
  },
}
```

### Contrato de um Controle de Máquina (`src/ui/dom.js`)

Os `controles()` de cada máquina retornam objetos com `id`, `tipo`, `label`, `enabled`, `motivo`:
- `toggle`: `{ valor, rotuloOn?, rotuloOff?, acao(bool) }`
- `botao`: `{ acao() }`
- `slider`: `{ valor, min, max, passo?, unidade?, fmt?, acao(num) }`
- `escolha`: `{ valor, opcoes: [[val, texto], ...], acao(val) }`
- `dosagem`: `{ valor, min, max, passo, unidade, mudar(val), acao() }` (use o helper `dosagem(...)` de `src/rotas/comum.js`).

### Contrato de um Instrumento (`src/sim/instrumentos/`)

- Herda de `InstrumentoBase` (`src/sim/instrumentos/base.js`).
- Recebe `this.amostra` (uma instância de `Sample`, nunca `Lot`).
- Expõe `passos()` → lista de `{ id, label, enabled, motivo, arg?, ajuste? }` e `executar(id, arg)`.
- A leitura final retorna `{ tipo, amostraId, valor, unidade, erros: string[], valido: boolean, sintomas?: string[], calculo?: string, interferencia?: string, verdadeiro?: number|null, texto: string }`.

---

## 6. Roteiros de manutenção ("Onde mexer para…")

### Adicionar ou editar uma etapa de uma rota existente
1. Edite o módulo correspondente da rota (ex.: `src/rotas/cachaca/caldo_fermentacao.js`, `src/rotas/vinho/acabamento.js`, `src/rotas/cerveja.js`).
2. Se alterou `id` da etapa ou `id` de algum ponto de coleta (`ponto(...)` / `pontoVaso(...)`), atualize `src/data/matriz.js` e rode `npm run matriz`.
3. Atualize o passo da etapa em `src/ui/guia_rotas.js` (se ele precisar de dados internos, exponha-os em `guia: () => ({ ... })` no retorno de `montar`; para a peça certa brilhar, marque-a com `userData.controle3D`, `pecas: { controle: objeto }` na máquina ou `obj` no ponto de coleta), rode `npm run rotas` e depois `npm run rotas -- --gravar`.
4. Verifique a etapa em modo livre e guiado. Colete uma amostra e confira tanto a leitura válida quanto o bloqueio do requisito diante de ensaio inválido.

### Criar uma nova rota de bebida
1. Crie `src/rotas/<id>.js` (e, se tiver muitas etapas, subpasta `src/rotas/<id>/`). Reutilize `src/rotas/etapas.js` e `src/rotas/cervejaria.js` sempre que o equipamento for compartilhado.
2. Cadastre a nova rota em `ROTAS` no arquivo `src/rotas/indice.js` (e remova de `LACUNAS_BEBIDAS` se estava listada lá).
3. Cadastre todas as etapas da rota em `src/data/matriz.js` e execute `npm run matriz`.
4. Escreva os passos das etapas em `src/ui/guia_rotas.js` e rode `npm run rotas -- --gravar` para criar os lotes de demonstração.
5. Abra a rota pelo menu e revise começo, requisitos intermediários e conclusão no navegador.

### Adicionar uma nova máquina ou modelo 3D
1. Implemente a peça no módulo temático correspondente (`src/estacoes/campo/`, `src/estacoes/maquinas/`, `src/estacoes/vidrarias.js` ou `src/estacoes/reagentes.js`) usando `src/render/kit.js` e `src/render/temas.js`.
2. Marque carcaças externas com `mesh.userData.casca = true` (para o modo Corte `C` funcionar) e chame `clicavel(g, maquina, null, 'Nome')` se for interativa em estação.
3. Reexporte a função na fachada correspondente (`src/estacoes/maquinas.js` ou `src/estacoes/campo.js`).
4. Cadastre uma entrada em `CATALOGO_MODELOS` (`src/estacoes/catalogo3d.js`) com `arquivo`, `tags` e `controles` para facilitar inspeção e edição futura pela abertura, em **Catálogo 3D**.

### Adicionar um novo instrumento de laboratório
1. **Simulação**: crie `src/sim/instrumentos/<novo>.js` herdando `InstrumentoBase`, exporte em `src/sim/instrumentos/indice.js` (e instancie em `criarInstrumentos()`) e reexporte em `src/sim/instruments.js`.
2. **Verificação**: use amostras distintas e confira um procedimento válido, outro inválido e a imutabilidade do snapshot.
3. **Bancada 3D**: adicione o construtor em `src/estacoes/lab/` e registre em `src/estacoes/laboratorio.js` (incluindo `focos`).
4. **Interface do Lab**: registre em `src/ui/lab_catalogo.js`, adicione o renderizador 2D em `src/ui/lab_vistas.js` e (se precisar de UI customizada de passos) ajuste `src/ui/lab.js`.
5. **Matriz**: adicione a linha de método em `src/data/matriz.js` e rode `npm run matriz`.

### Adicionar um novo desafio no modo Desafios
1. Adicione um item em `DESAFIOS` em `src/app/desafios.js`.
2. Respeite o padrão do modo desafio: no laboratório, o diagnóstico de erros fica oculto até `app.desafio.respondido === true`.

---

## 7. Guia para assistentes de IA (invariantes e regras de ouro)

Ao modificar este repositório com auxílio de IA, inclua este arquivo no contexto e respeite rigorosamente os invariantes abaixo:

1. **Nunca importe `THREE`, `document` ou `window` dentro de `src/sim/`**: todos os arquivos em `src/sim/` devem poder ser importados em Node puro; passe armazenamento isolado explicitamente ao chamar APIs que usam o armazenamento do navegador por padrão.
2. **Mantenha as fachadas (barrels) sincronizadas**: `src/sim/instruments.js`, `src/render/kit.js`, `src/estacoes/campo.js`, `src/estacoes/maquinas.js`, `src/rotas/etapas.js`, `src/rotas/cervejaria.js` e os manifestos de rota (`cachaca.js`, `vinho.js`, `refrigerante.js`) preservam a API usada pelos consumidores dos módulos.
3. **Nunca exiba propriedades químicas não medidas na ficha das rotas didáticas**: o aluno só vê `brix`, `abv`, `pH`, `taMeqL`, `avG100`, `amido` e `CO₂` após coletar amostra e realizar o ensaio no laboratório. Sensores permitidos na estação são apenas os físicos de painel (volume, temperatura, pressão, vazão, O₂ dissolvido em linha, turbidez/aparência visual).
4. **Amostras são imutáveis quanto às propriedades químicas**: `Sample.props` é congelado na coleta; alterações posteriores no tanque/lote nunca podem alterar amostras já coletadas.
5. **A imagem não substitui o estado**: movimento funcional reflete a fonte de estado; animações decorativas usam o relógio visual. Respeite anim.dt/anim.t nos callbacks de aoAtualizar e não avance a jornada ao inspecionar um modelo.
6. **Acessibilidade obrigatória**: nunca indique estado apenas por cor — combine sempre ícones (`✓ ⚠ ✖ ○ ◉ 🔒`) e texto; todo botão desabilitado deve explicar o motivo (`motivo`).
7. **Sincronismo com a Matriz de Fontes**: qualquer etapa nova/renomeada ou ponto de coleta novo/renomeado exige atualização em `src/data/matriz.js` e execução de `npm run matriz`.
8. **Sem etapa de build e sem dependências npm**: use apenas ES Modules relativos com extensão explícita (`.js`/`.mjs`) e CSS nativo.
   - **A abertura não importa estações.** Um `import` estático de `src/estacoes/` em `src/app/` ou `src/ui/` traz o jogo inteiro para a tela inicial (já aconteceu: 293 módulos no lugar de 140). Use `import()` dentro da ação que precisa do modelo. Exceção: `vinho_apresentacao.js`, que é leve. Confira o total com `npm run precarga`.
   - **Shaders custam segundos.** Use `materialFisico()` (`temas.js`) no lugar de `new MeshPhysicalMaterial`; em `onBeforeCompile`, passe números como uniformes, nunca escritos no código do shader, e não os ponha em `customProgramCacheKey`.
   - **Peças paradas:** termine o grupo com `fundirPorMaterial(grupo)`. Marque com `userData.solto = true` a que alguém move, esconde ou procura depois.
9. **Validação obrigatória após qualquer alteração**:
   - Rode `node --check` nos módulos alterados e verifique os contratos de simulação com cenários isolados, se aplicável.
   - Se alterou `src/data/matriz.js`, execute `npm run matriz`.
   - Confira os imports e reproduza a alteração pelo menu real no navegador; confira console e rede. No jogo, uma partida antiga e outra nova são casos distintos.
