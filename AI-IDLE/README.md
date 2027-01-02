# AI IDLE: A Era da Inteligência

Simulação educacional de gestão: você funda uma empresa de inteligência artificial e decide o caminho, seja usar modelos de terceiros, montar equipes de agentes, hospedar modelos abertos, treinar modelos próprios, vender produtos e APIs ou construir datacenters pelo mundo.

Tudo é simulado. O jogo não chama APIs pagas, não usa contas reais nem treina redes neurais de verdade, e não consome os limites dos seus planos de IA. Também funciona sem internet.

## Como rodar

Requisito: Node.js 18 ou superior (usado só como servidor de arquivos, sem dependências).

```powershell
node server.mjs
```

Depois abra **http://localhost:8417** no navegador (Chrome, Edge ou Firefox com WebGL). O servidor escuta apenas em `127.0.0.1` e serve somente esta pasta.

Testes automáticos da simulação:

```powershell
node tests/run.mjs
node tests/menu-search.mjs
```

Para acelerar, rode as partes `1/3`, `2/3` e `3/3` em terminais separados (`node tests/run.mjs 1/3`).

## O que há no jogo

A navegação tem cinco destinos na lateral (Trabalho, IA, Servidores, Mundo e Empresa) e um menu no topo para salvar, ajustar e aprender. Cada destino abre uma lista curta; o que é menos usado fica em "Mais opções". O mapa está em `src/ui/nav.js`. Há busca inteligente em todas as telas dos menus, com sinônimos, pequenas correções ortográficas e atalhos para a função escolhida; os destinos estão em `src/ui/menu-search-index.js` e o campo em `src/ui/menu-search.js`. Os menus principais atualizam os indicadores sem remontar as opções abertas.

| Tela | O que você faz |
|---|---|
| Instalação 3D | Escritório ou datacenter vivo, com arquitetura, marcos, rua e vegetação próprios de cada uma das nove regiões: pessoas andam, sentam, descansam e se reúnem; agentes holográficos mudam de estado conforme a tarefa; racks esquentam, ventoinhas giram conforme a carga de refrigeração, água circula pelos CDUs, pacotes trafegam pela rede, torres soltam vapor e protestos aparecem do lado de fora. Todos desviam de móveis, mesas e canteiros. Cada estação acomoda uma pessoa e dois agentes simultaneamente, mesmo em outros andares e filiais. As telas acendem quando alguém trabalha; 24 animações procedurais (seis por etapa de planejamento, desenvolvimento, testes e revisão) acompanham a etapa e o progresso reais da tarefa. Ciclo regional de amanhecer, dia, pôr do sol e noite com iluminação, estrelas e lua estilizada. Chuva, tempestade, enchente, neve, areia e fumaça mudam a cena; raios podem atingir instalações e causar interrupções e reparos. Camadas de calor, energia, rede e água. |
| Globo | Regiões, instalações, nível dos mananciais, rotas de suprimento, navios e quatro passagens estratégicas (Ormuz, Suez, Panamá e Malaca). Quando uma aperta, o tráfego cai ou desvia. O El Niño ou a La Niña aparece no Pacífico, e os fenômenos em curso, sobre cada região. |
| Mundo | Quatro portes de datacenter, da borda à hiperescala; exposição geopolítica, proteções e acontecimentos em curso. Aba Clima: hora local, temperatura, nascer/pôr do sol, previsão simulada de seis horas e El Niño e La Niña com projeção de seis meses, efeito em cada região e riscos da estação. |
| Empresa | Indicadores, reputação, missões tutoriais e diário. O Próximo passo reconhece objetivos já realizados em qualquer ordem, inclusive ao carregar saves e durante a pausa; cada recompensa é concedida uma única vez. Sininho no canto: notificações temporárias fecháveis e histórico persistente com leitura, exclusão individual e limpeza independente do diário. |
| Trabalho | Encomendas de clientes; fluxo planejar → implementar → testar → revisar; agentes com modelo, ferramentas, RAG, memória e supervisão; limites de rodadas, orçamento e prazo; aprovação humana. |
| Modelos | Mercado com modelos reais (datas, licenças e parâmetros com fonte) e atributos simulados; contratos de API por nível; planos de aplicativo; calculadora de custo. |
| Pessoas | Contratação com currículos, departamentos, formação, promoção, satisfação, cansaço e greves. |
| Hardware | Peças, kits, entrega endereçada por instalação com caixa de correio 3D, caminhão com chegada, descarga e saída, retirada manual após descarga visível, montagem com regras físicas, servidores, nuvem e o simulador "Cabe?" (memória, quantização, contexto e lote). |
| Construir | Editor de instalações com módulos de escritório, laboratório, computação (do rack ao salão modular), energia, refrigeração e segurança; contratos de energia; PUE e emissões. Ampliar: expansão lateral, andares, subsolo e pátio externo com quatro limites independentes. Laje editável sobre o último andar e pátio expansível; módulos externos adequados ficam ao ar livre. Andar, subsolo e pátio podem estar em obra simultaneamente; as dimensões laterais máximas não bloqueiam os demais. Água: manancial da região, racionamento, outorga, fontes, reservatório e WUE. |
| Laboratório | Dados (licenças, duplicatas, dados pessoais), arquitetura visual, treinamento com curvas de perda, checkpoints, falhas e overfitting, pós-treino, avaliação com contaminação e publicação. |
| Produtos | Assistentes, tutores, copilotos, voz, visão, mídia, agentes, API própria e aluguel de GPUs, com planos, cotas, filas, latência, viralização e incidentes. |
| Mercado, Pesquisa, Finanças | Concorrentes, contratos com SLA, modas; árvore de 37 tecnologias; resultado mensal, gráficos, crédito e investidores. |
| Sociedade e Notícias | Grupos de interesse por região, protestos com causas materiais, respostas e programas; linha do tempo histórica com fonte, tipo (fato, lançamento, projeção, ficção) e efeito simulado. |
| Saber e Ajustes | Artigos, glossário, conquistas; saves, exportação e importação, som, gráficos e acessibilidade. |

Modalidades: campanha histórica (a partir de dezembro de 2022), modo livre, sandbox (caixa inicial ajustável, recursos ilimitados opcionais, tecnologias opcionais e contrafactuais) e seis desafios. No sandbox, Empresa → Finanças permite definir o saldo ou alternar recursos ilimitados a qualquer momento; os gastos continuam registrados no resultado, e as reposições aparecem separadamente como ajustes de financiamento. Todos os eventos procedurais e climáticos do modo livre continuam ativos; marcos históricos automáticos permanecem exclusivos da campanha histórica. Inclui pausa da simulação e dos movimentos 3D, quatro velocidades e progresso offline limitado (no máximo 8 h reais, que viram até 7 dias de jogo em ritmo reduzido).

Gráficos: quatro níveis em Ajustes. Baixa e Média usam sombra calculada uma vez por mudança na instalação; Alta e Ultra ligam sombras dinâmicas, reflexo do piso e oclusão ambiente. O jogo reduz o nível sozinho se o FPS cair. O ajuste fino fica em `QUALITY`, em `src/render/world.js`.

Teclado: Espaço pausa, 1 a 4 mudam a velocidade, G alterna o globo, R gira o módulo, Esc fecha e F1 a F5 abrem as seções.

## Estrutura

```
index.html, server.mjs
src/data/     catálogos expansíveis: modelos, hardware, regiões, linha do tempo, pessoas, mercado, pesquisa
src/sim/      simulação pura, sem DOM: núcleo, computação, infraestrutura, notifications (histórico persistente), deliveries (encomendas, endereço, retirada e estoque), stations (capacidade e distribuição independente de pessoas e agentes), trabalho, laboratório, mercado, sociedade, clima, daylight (horários regionais, luz solar, clima horário e raios), finanças, jogo, saves
src/render/   Three.js, tudo procedural: world (cena e animação com pausa global), daylight-scene (céu procedural, ciclo e relâmpagos), delivery-scene e delivery-sequence (caixa e fases da animação de entrega), workflow-screen (24 animações dos monitores ligadas às etapas), models3d (módulos), pessoas (NPCs e agentes), cenario (paredes, rua, regiões, mapa de luz), predios (arquitetura e marcos por região), blocos (andares, subsolo, laje e pátio da empresa), flora (árvores, cercas e capim com vento), lote (geometria em lote), texturas e materiais (PBR), pos (brilho, oclusão, reflexo), paisagem (manancial, captação, entorno e clima), nav (grade de obstáculos e rotas das pessoas), globe
src/ui/       painéis, notifications (central lateral e controle de leitura), componentes, gráficos, glossário, estilos
src/audio.js  sons sintetizados com Web Audio (nada externo)
vendor/three/ Three.js r188 (MIT), somente os arquivos usados
tests/        testes da simulação em Node
docs/         fórmulas, premissas, fontes e simplificações
```

O relógio da simulação roda separado do FPS, em passos de 1 hora de jogo. A mesma semente produz a mesma história. Saves ficam no `localStorage`, com versão de formato, migração, cópia de segurança do save anterior e verificação ao importar.

Para expandir o conteúdo, basta acrescentar linhas em `src/data/*.js`: modelos, peças, módulos, regiões, acontecimentos e tecnologias são listas simples.

Veja [docs/FORMULAS.md](docs/FORMULAS.md) e [docs/FONTES.md](docs/FONTES.md).


### Indicadores, logística e dados de treino

- `src/ui/dom.js`: medidores acessíveis e leituras atualizadas sem substituir entradas focadas. `src/ui/panelsA.js`, `panelsB.js`, `panelsC.js` mostram necessidades, uso e satisfação.
- `src/sim/deliveries.js`: tarifas e risco por transporte; imprevistos atrasam encomendas e preservam a carga/reposição. `src/sim/infra.js` calcula frete, prazo e orçamento completo antes de comprar kits.
- `src/sim/market.js`: total atual de usuários e custo operacional de suporte por nível.
- `src/sim/lab.js`: catálogo de dados com categorias, fornecedores fictícios, datas de liberação e estimativa de tokens únicos, descontando duplicação e sobreposição. O custo computacional considera os tokens brutos.

- `src/sim/market.js`: franquias de consumo por plano, janelas de 5 h, 24 h, 7 dias ou 730 h, limites extras simultâneos; médias por usuário.
- `src/sim/benchmarks.js`: relatórios comparativos simulados a cada 28 dias e em lançamentos, avaliação interna opcional incluindo modelos privados.
- `src/data/market.js` e `src/sim/lab.js`: finalidades e produtos distintos para síntese de voz, geração de imagem e vídeo; modelos próprios compatíveis.

### Ajuda do laboratório e progressão de estações

- `src/ui/training-help.js`: definições, efeitos e exemplos para todas as configurações de treinamento. Estimativa em `src/sim/lab.js` usa a seleção de infraestrutura e o tamanho de lote. Atalhos para hardware, nuvem e dados no treinamento.
- `src/data/hardware.js`: 29 novos componentes fictícios, com disponibilidade por data; `src/sim/infra.js` avisa lançamentos e permite melhorar estações e bancadas de pesquisa.
- `src/sim/stations.js`: benefícios por nível, sem alterar posição ou vagas. `src/sim/work.js`: procura, ocupação, atividades departamentais; `src/sim/market.js` calcula fama separada da confiança.
- `src/render/workflow-screen.js`: sete animações por departamento, além de etapas de projeto, e identificação opcional das pessoas no cenário.

### Laboratório, segurança e planos
- `src/sim/security.js`: capacidade dos novos equipamentos, auditorias por versão, proteção e incidentes digitais simulados, recuperação por backup. Dados de auditoria e histórico são campos opcionais no save, mantendo compatibilidade com partidas anteriores.
- `src/data/hardware.js` e `src/render/models3d.js`: seis módulos de laboratório/segurança, preços, dimensões, consumo, efeitos e geometrias procedurais. `src/sim/infra.js` agrega capacidades da instalação e interrompe os servidores durante incidentes digitais.
- `src/sim/game.js`, `src/sim/lab.js`, `src/sim/market.js`: integram incidentes, curadoria, redução de falhas, checkpoints e proteção de produtos.
- `src/ui/panelsB.js`, `src/ui/nav.js`, `src/ui/menu-search-index.js`: abas Experimentos e Segurança, histórico e atalhos de construção.
- `src/ui/panelsC.js`, `src/ui/dom.js`, `src/ui/style.css`, `src/main.js`: controles de franquia em tokens com passos, limites extras opcionais e atualização estável sem desmontar a interface.
- Verificação: `node tests/run.mjs`, `node tests/menu-search.mjs` e `node tests/lab-security-geometry.mjs`.

### Busca global e segurança física
- `src/ui/menu-search.js` e `src/ui/menu-search-index.js`: catálogo único de todos os menus, contagem total de resultados e opção de expandir a lista, com atalhos das políticas de tokens e infraestrutura.
- `src/render/nav.js`, `src/render/seat-access.js`, `src/render/world.js`: obstáculos rígidos para cercas, rota central pela catraca, detecção de áreas fechadas sem caminho e abertura visual quando funcionários se aproximam. A cena congela com a pausa.
- `src/sim/security.js`: proteção de acesso por instalação (catraca, cercamento adjacente, câmeras), incidentes físicos simulados e consequências de custos, confiança, vazamento e reparo. O histórico distingue incidentes digitais e físicos.
- `tests/security-passage.mjs`: geometria de um bloco, rotas de ida e volta nas quatro rotações e bloqueio de passagem sem abertura.

- `src/data/fence-shapes.js`: caminhos e conexões compartilhados entre grades retas, quinas em L e recuos em U. Cada peça ocupa uma célula, gira em quatro orientações, conecta à catraca quando a extremidade está voltada para ela e bloqueia a navegação ao longo dos segmentos reais.

### Gerenciamento de agentes em lote
- `src/ui/agent-bulk.js`, `src/ui/panelsA.js` e `src/ui/style.css`: seleção individual e coletiva, filtros por função e modelo, agrupamento, troca de modelo e configurações, desativação em duas etapas. O menu permanece estável durante a simulação.
- `src/sim/work.js`: valida todas as seleções e pré-requisitos antes de aplicar mudanças; trocar modelo preserva experiência, custos e tarefas, desativar libera a referência do executor sem descartar o progresso. `tests/run.mjs` e `tests/menu-search.mjs` verificam esses comportamentos.

- Velocidade das entregas: `src/render/delivery-sequence.js` recebe a velocidade de simulação por `src/main.js` e `src/render/world.js`; entrada, descarga e saída usam o mesmo relógio visual. A escala suavizada (raiz quadrada) preserva a legibilidade em 48× e a pausa congela a fase sem liberar encomendas antes da descarga.

### Comunicação de treinamentos
- `src/data/hardware.js`, `src/data/research.js`, `src/render/models3d.js`: switches compactos, avançados e gabinete de interconexão; pesquisas de rede local e otimização distribuída.
- `src/sim/infra.js`, `src/sim/compute.js`: escolha da melhor rede por distância e portas, com prioridade aos racks; bancadas também se conectam. O treino recalcula a comunicação, informa o nó limitante e preserva a perda de escala.
- `src/ui/panelsB.js` e `src/ui/training-help.js`: diagnóstico ao vivo e atalhos para construir e pesquisar, inclusive em treinos ativos.

### Versões e navegação estratégica do laboratório
- `src/sim/model-versions.js`, `src/sim/lab.js`, `src/sim/save.js`: contador por nome de família, versões sequenciais para treinos independentes, pós-treino e destilação; renomeação mantém avaliações, histórico e referências por ID. Saves antigos são migrados sem remover modelos.
- `src/ui/requirement-links.js`, `src/ui/panelsB.js` e `src/ui/panelsC.js`: atalhos de avaliação, benchmark, auditoria e pós-treino; requisitos de tecnologia abrem a pesquisa selecionada, e requisitos de dados ou infraestrutura abrem a aquisição correspondente. Treinos concluídos têm atalho para abrir a versão criada.

As barreiras retas, em L e em U e as catracas usam pontos de conexão comuns no centro das bordas de cada bloco. Na construção, a prévia orienta a peça para maximizar as conexões com vizinhas do mesmo piso; Girar permite escolher manualmente a orientação da célula atual. As travessas se encontram na borda do bloco, sem o vão anterior.

### Ciclo de modelos e treinos
O mercado conserva as duas gerações mais recentes de cada linha: GPT, Claude Sonnet, Claude Opus, Gemini, Qwen, Llama e outras. Variantes lançadas juntas contam como uma geração. Descontinuados ficam arquivados; APIs antigas param e pesos já hospedados podem permanecer locais. Modelos próprios não são removidos.
Treinos simultâneos dividem recursos de GPU próprios e/ou alugados, reservando VRAM para cada trabalho ativo. Pausar libera a vaga; retomar requer memória. A estimativa usa a divisão real de recursos. O pós-treino e treino contínuo compartilham a mesma capacidade.
Em Modelos, o treinamento contínuo é opcional: usa dados compatíveis, 60% da vazão padrão, custo adicional proporcional ao avanço e ganhos graduais. Cada ciclo gera nova versão, com intervalo mínimo de sete dias desde o início anterior, guarda rollback e requer nova avaliação.

### Vida urbana
Os cenários têm quiosques de sorvete e minimercado, comerciantes e clientes com compra e saída real, encontros de pedestres, cachorro com guia e passada, ônibus com porta animada e embarque/desembarque, semáforos e travessias protegidas. Os veículos seguem distância e semáforo; entregas têm faixa de serviço junto à calçada e prioridade antes do embarque ou travessia. A atividade respeita a pausa do jogo, o horário e a chuva, sem alterar a economia da empresa.

As barreiras agora recalculam a ligação ao encontrar grades adjacentes, inclusive em saves anteriores. Quando a forma original não cobre todas as direções, a grade se completa formando reta, quina, T ou cruz. O recuo em U permanece quando compatível; a catraca mantém a passagem livre, as ligações não atravessam andares nem ocupam células vazias. Prévia, modelo renderizado, navegação e proteção usam a mesma topologia.

### Identidade dos modelos próprios
- `src/ui/model-identity.js`: distingue finalidade escolhida, arquitetura e modalidades com pontuação disponível. O laboratório mostra essas informações no cartão e nos seletores; os treinos identificam a finalidade. Modelos antigos sem metadados são identificados como não registrados, sem alterar o save.

### Previsão de desempenho no treinamento
- `src/sim/training-forecast.js` e `src/sim/lab.js`: projeção de treino estável com os mesmos dados e a mesma função de perda/nota real; margem relativa de ±20%, ±10% e ±5% por pesquisa. A análise compara cada fator com uma referência explícita, normaliza diferenças absolutas e separa risco/duração de qualidade. Não consome recursos nem altera o save.
- `src/ui/training-forecast.js`, `panelsB.js` e `style.css`: previsão ao vivo na tela de treino, intervalos, segmentos clicáveis e notas por domínio. A média e o benchmark de mercado usam os mesmos oito domínios gerais em `src/sim/compute.js`. As projeções não garantem o resultado de treinos interrompidos ou instáveis.

## Mercado até 2030

A campanha continua com gerações prospectivas da indústria a partir de 2027. O catálogo distingue modelos lançados, modelos anunciados com uma data simulada de entrada (por exemplo, Nemotron 4 Super) e gerações puramente hipotéticas até dezembro de 2030. As duas versões mais recentes por família continuam disponíveis; pesos licenciados já hospedados podem continuar locais. Os anúncios não garantem lançamentos reais, e números, nomes futuros, preço e licenças das gerações hipotéticas são decisões de design. O sandbox aceita datas até 31/12/2030.

- `src/data/market-expansion.js`: fornecedores Moonshot/Kimi, Z.ai, MiniMax, Cohere, NVIDIA e Adobe, fontes de anúncios e lançamentos, e gerações hipotéticas. Modelos de imagem e vídeo Firefly só são aceitos pelos produtos de geração de mídia compatíveis; não são assistentes de texto. Custos de mídia são convertidos em tokens equivalentes no jogo.
- `src/data/models.js`, `src/sim/model-lifecycle.js`, `src/ui/panelsA.js`: licenças, famílias, filtros por fornecedor e cronograma futuro. Não se pode contratar ou usar um modelo antes da data do jogo. O filtro de anunciados distingue os cenários que têm fonte oficial.
- `src/data/hardware-expansion.js`: placas NVIDIA GeForce RTX 4090/5090, AMD Radeon RX 7900 XTX/9070 XT, acelerador MI300X, roadmaps NVIDIA Rubin Ultra/Feynman e AMD MI500, além de aceleradores fictícios para 2029 e 2030. Preços, desempenho e disponibilidade são simulados. Compras, montagem, alugueis, estoque e revenda usam os fluxos já existentes.
- `src/data/future-events.js`, `src/data/timeline.js`, `src/sim/society.js`: anúncios oficiais, eventos históricos de comércio de chips e notícias prospectivas. Os efeitos sobre preços, estoque e fretes são abstrações calculadas pelo jogo; eventos procedurais continuam após dezembro de 2026 e não são interrompidos pelas novas datas. Novos eventos antigos já expirados não são reativados em saves existentes.
- `tests/future-market.mjs` e `tests/menu-search.mjs`: datas, acesso e arquivamento, disponibilidade de GPU, compras, licenças, mídia, fontes, menus e consequências materiais de uma crise comercial. Execute `node tests/future-market.mjs`.

## Telejornal

O telejornal apresenta os novos acontecimentos relevantes em duas telas: notícia e possíveis efeitos. O apresentador procedural tem boca, piscadas e gestos animados sem dependência de imagens externas. Não usa narração automática. A fila tem até seis boletins e intervalo real entre eles; o histórico preserva as notícias independentemente da fila. Os efeitos usam os multiplicadores do próprio acontecimento, a intensidade e o escopo geográfico, sem tratar os valores como medições reais. A pausa congela a apresentação automática; navegar pelos textos, fechar e rever notícias continuam disponíveis. Menus e inspetor têm prioridade sobre o telejornal. Para rever, abra Notícias → Manchetes ou use a notificação correspondente.

- `src/ui/tv-news.js`: textos, efeitos, fila, controles e apresentador.
- `src/main.js`: ligação ao evento real de notícia e relógio/pausa.
- `src/ui/panelsC.js` e `src/ui/notifications.js`: acesso à reprise.
- `tests/tv-news.mjs`: gatilhos reais, efeitos, pausa, fila, revisão e compatibilidade de saves.

## Indicadores de fluxo no HUD

Os indicadores Usuários e Entregues mantêm seus totais e exibem as novas adesões e cancelamentos/perdas separadamente (setas verde e vermelha), além do número de encomendas em execução e entregas corretas nas últimas 24 horas de jogo. A base dos percentuais é a população registrada no início da janela, incluindo contas gratuitas e pagas por produto. Mudanças internas de plano não contam como novos usuários; pausas temporárias não contam como cancelamento. As adesões são os novos usuários efetivamente incluídos após a aplicação das políticas de planos; perdas incluem usuários anteriores removidos e encerramento definitivo do produto. A contagem de usuários ativos continua refletindo apenas produtos em operação. A simulação não identifica pessoas únicas entre produtos diferentes, portanto os indicadores são contas por produto.

- `src/sim/hud-metrics.js`: separação das coortes nova/anterior na simulação de usuários e amostragem horária limitada a 24 registros; sem base anterior, exibe contagem ou ausência de percentual. Saves antigos começam a medir na hora em que forem abertos, sem inventar histórico.
- `src/sim/market.js`, `src/sim/work.js`, `src/sim/game.js`: registros de lançamentos, adesão, cancelamentos, viralização, descontinuação e entregas. Entrega correta não é contada duas vezes.
- `src/ui/hud-metrics.js`, `src/main.js` e CSS: atualização direta dos textos, explicações acessíveis, segundo nível do HUD no celular sem eliminar os controles de tempo.
- `tests/hud-metrics.mjs`: teste do progresso real, coortes, janela de tempo, versões antigas de save e DOM.

## Identidade visual

A empresa e cada IA própria podem ter símbolos e cores independentes. O menu de criação da empresa e Ajustes → Jogo oferecem 24 símbolos vetoriais originais e 24 cores nomeadas, mais seletor de cor personalizada e entrada hexadecimal. O símbolo é exibido no cabeçalho e no letreiro 3D da instalação; o contraste da interface é adaptado para cores muito escuras sem mudar a cor escolhida do emblema. Em Laboratório → Treinar, a identidade é opcional; em Laboratório → Modelos, pode ser modificada após o treinamento. Os cartões de modelos próprios, produtos que os utilizam e benchmarks exibem suas marcas. Alterar a aparência não altera notas, custos ou pesos. Modelos antigos sem identidade usam a marca da empresa até receberem uma própria.

- `src/data/branding.js`: catálogo de formas SVG, paleta, validação, contraste.
- `src/sim/branding.js` e persistência: edição de identidade, herança para versões novas e migração segura.
- `src/ui/branding.js`, `src/ui/icones.js`, menus e CSS: seletor reutilizável com prévia, opções acessíveis e layout móvel.
- `src/render/cenario.js`/`world.js`: símbolo selecionado também no letreiro, com a mesma geometria vetorial.
- `tests/branding.mjs`: catálogo, cor personalizada, treinamento, seleção nos painéis, independência modelo/empresa e saves.

## Rede social, ética e ciência

Em Mundo → Rede social e ética, o jogador acompanha opiniões divergentes (preocupações, oportunidades e diálogo) sobre direitos autorais, IA slop, privacidade, vigilância, proteção de civis, condições de trabalho, ciência e matemática. São personagens e falas fictícios, sem acesso a redes ou dados pessoais reais. Acontecimentos históricos documentados levam a debates com opções de financiamento, diálogo e acompanhamento; após 2026 há cenários prospectivos e também ocorrências procedurais no modo livre. Incidentes de segurança e confiabilidade da própria empresa podem iniciar novos debates e boletins. Não há jogabilidade de armas, vigilância abusiva ou roubo de dados; controvérsias humanitárias são tratadas pelo enfoque de proteção civil e responsabilidade.

- **História e evidência:** 14 marcos documentados (MASAI, AlphaFold 3, IMO, OIT, ANPD brasileira, EDPB, FTC, FCC, Copyright Office, CICV e pesquisa sobre spam em redes sociais), 4 cenários datados até 2030 e 8 acontecimentos procedurais. Fontes e datas aparecem no histórico. Projeções e acontecimentos fictícios mantêm categoria discreta; os índices dizem “Impacto no jogo”, sem repetir avisos.
- **Mecânicas:** 5 políticas permanentes com custos diários e suspensão por falta de caixa. Financiamento pontual tem efeito específico por 60 dias; diálogo tem efeito menor. Cada debate só é respondido uma vez, possui prazo e não gera efeito punitivo por simples discordância. Demanda é afetada apenas em categorias de produtos relacionadas; multiplicadores são limitados a 0,88–1,16. Segurança e resposta a incidentes reduzem o risco sem eliminá-lo. Fiscalização simulada só ocorre com exposição a risco em modelos publicados, com intervalo mínimo de 90 dias; não regulariza licenças. Benefícios de ciência são de colaboração e validação, não alegações de cura.
- `src/data/civic-events.js` e `src/data/timeline.js`: cronologia revisável e procedurais.
- `src/sim/civic.js`, `society.js`, `market.js`, `security.js`, `game.js`, `save.js`: políticas, demanda, risco, sanções, incidentes, histórico limitado e migração.
- `src/ui/civic.js`, `panelsC.js`, `nav.js`, `menu-search-index.js`, `tv-news.js` e CSS: acesso ao painel de debates, filtros, fontes, opiniões, decisões e telejornal.
- `tests/civic.mjs`: cronologia, fontes, cenários futuros, fluxo real de demanda, risco, custos, sanção, prazo, incidentes, interação no painel e saves. `tests/tv-news.mjs` confirma que a distinção entre fato, projeção e cenário é mantida.


## Seleção de dados e previsão interativa do treinamento

Em Laboratório → Treinar, selecione a família de um modelo já treinado para criar uma nova versão com o mesmo nome (sem apagar versões anteriores), ou escolha Novo modelo e digite um nome independente. A identidade visual pode ser copiada explicitamente da família, mas não altera pesos ou hiperparâmetros.

A seleção de dados usa as mesmas categorias do catálogo: Selecionar todos aptos, Selecionar visíveis e Limpar seleção. Mudar categoria conserva conjuntos selecionados fora do filtro. Dados humanos, em processamento, sem volume e IDs antigos ou duplicados são descartados também pela lógica efetiva de treinamento. Os totais de tokens brutos e únicos, requisitos, estimativas e previsão respondem às mudanças mesmo com o jogo pausado.

A previsão mantém os três níveis pesquisáveis (±20%, ±10%, ±5%). As barras coloridas são clicáveis; um seletor compacto e escuro dá acesso aos ajustes e domínios de peso zero ou modalidades indisponíveis, sem duplicar a legenda em caixas. O peso mostrado representa a máxima variação absoluta entre alternativas locais exibidas, dividida pela soma dessas variações. Não é atribuição causal de pontos; os fatores podem interagir. As alternativas usam a mesma função de resultado do treinamento. Parâmetros, arquitetura, fração ativa MoE, volume, qualidade/duplicatas, mistura, finalidade, contexto, épocas e aprendizado têm comparações explícitas; lote, precisão, checkpoint, origem da computação e identidade visual têm explicações separadas da influência estável, incluindo vazão, risco, comunicação e memória quando aplicável. A nota geral continua usando os oito domínios gerais.

Nos novos treinamentos, contexto acima de 4 mil tokens acrescenta até 20% à estimativa e reserva real de VRAM de treino e um ganho pequeno, limitado a 3 pontos de robustez e 1,65 de factualidade, condicionado ao volume útil por parâmetro e ao progresso realizado. É um modelo pedagógico, não uma garantia de precisão em documentos longos. O custo de atenção em FLOPs permanece aproximado; a janela também influencia memória KV na inferência. A regra só se aplica a treinos novos, preservando pesos, notas e requisitos de VRAM de treinos antigos já salvos. A fração ativa de MoE usa três casas decimais para evitar zero parâmetros ativos em modelos pequenos.

- `src/ui/training-selection.js`: famílias, filtros, ações em lote e seleção validada.
- `src/sim/training-forecast.js`, `src/ui/training-forecast.js`: cenários locais e operacionalização dos resultados.
- `src/sim/lab.js`, `compute.js`, `training-allocation.js`: deduplicação de seleção, regra versionada de contexto e memória compartilhada.
- `tests/training-selection.mjs` e `tests/training-forecast.mjs`: ações nos painéis, valores enquanto pausado, preservação de versões/saves, margens, sensibilidades e comparação com treino real.

Em Laboratório → Seus modelos, as opções agora aparecem da criação ou última versão nova mais recente para a mais antiga. A primeira abertura escolhe o mais recente e preserva o ID escolhido durante a partida, mesmo quando a ordenação mudar. Saves com datas ausentes usam a ordem anterior de inserção como desempate. Versões de famílias diferentes não são comparadas pelo número de versão. Descontinuar um modelo marca o estado persistente “(desativado)”; modelos privados nunca publicados não recebem essa marca. Republicação limpa o estado. Saves anteriores só recebem a informação de desativação quando há evidência de publicação passada (sem inferir a partir de um modelo derivado que herdou dados ambíguos de seu progenitor).

## Calendário histórico e ritmo operacional

O calendário público avança quatro vezes mais devagar, sem alterar as durações em segundos reais dos trabalhos em cada velocidade. A velocidade 4× agora avança o calendário tanto quanto a antiga velocidade 1×. Quatro horas operacionais equivalem a uma hora de calendário. Uma pesquisa de 17 dias operacionais exibe, por exemplo, 4d 6h de calendário, mantendo o tempo de espera de antes (eventuais atrasos ainda podem alterar a estimativa).

- Lançamentos, cronologia, acontecimentos externos, preços históricos, clima, fases do dia e eventos sociais usam o calendário. As operações, etapas de treino, pesquisas, obras, entregas, limpeza e projetos usam as horas operacionais. As durações futuras exibidas ao jogador são convertidas para o calendário.
- Receitas, despesas, salários, dívidas, tributos, ciclos diários, janelas de tokens e faturamento mensal preservam o ritmo operacional anterior, evitando uma aceleração ou redução artificial de apenas um lado da economia. As métricas de taxas são rotuladas em horas operacionais, e suas equivalências ficam indicadas na interface. Um mês financeiro é um ciclo operacional, não o intervalo entre duas viradas do mês histórico.
- Saves antigos mantêm a data absoluta de carregamento, os identificadores e o trabalho já feito. O novo calendário é ancorado na hora daquele save e só avança em ritmo reduzido a partir daí; não reescala pagamentos nem futuros trabalhos já iniciados. A pausa explícita é persistente; não há avanço offline de jogo pausado. Para jogos não pausados, a retomada offline segue o limite anterior de horas operacionais.
- `src/sim/calendar.js`: relógio histórico e conversões; `core.js`, `game.js` e `save.js`: relógio operacional, cronologia e migração; `tests/calendar.mjs`: quatro velocidades, pesquisa de 17 dias, conclusão de treino e entrega, data exata de lançamento, migração, cobrança e cotas, pausa e progresso offline.

## Telejornal ilustrado

O estúdio usa SVG original responsivo, sem imagens ou dependências externas. O apresentador tem postura articulada, piscadas, movimentos de cabeça, mãos e tronco; a boca alterna aproximadamente as formas de vogais e consoantes do texto exibido (não é sincronização fonética de áudio). A abertura, a passagem da manchete aos efeitos e o gráfico temático acompanham o boletim. A legenda de efeitos apresenta os valores reais da notícia no jogo. A pausa congela as poses, e a redução de movimento mantém uma apresentação estática. O painel continua dispensável, navegável e recuperável pelo histórico; não adiciona som.

- `src/ui/tv-studio.js`: geometria SVG, temas, abertura, expressões e temporização.
- `src/ui/tv-news.js`: manchetes, efeitos, temporização, pausa, fila e reprodução.
- `tests/tv-news.mjs`: gatilhos reais, histórico, geometria, formas da boca, mudanças de pose e redução de movimento.

## Refinamento de mobiliário e equipamentos

As estações, cadeiras, bancadas, salas de reunião, laboratório, copa, descanso, NOC e módulos de computação receberam formas e detalhes procedurais: assentos com estrutura e apoio lombar, rodízios, mesas com rodapés e guias de cabos, bases de monitores, teclados e mouses modelados, gabinetes ventilados, instrumentação laboratorial, puxadores, máquinas de café e almofadas, racks com molduras, alças, guias e grelhas de serviço. Nada altera preço, capacidade, nível, requisitos, posicionamento, ocupação ou a função das estações.

Os detalhes utilizam os mesmos lotes de materiais e texturas, sem novos modelos externos ou chamadas de desenho por componente. A comparação de 22 tipos/variantes e quatro rotações verifica limites geométricos anteriores, assentos, encaixes de equipamentos, buffers e preservação das colocações no save. Os itens que já tinham partes visuais além de sua célula mantêm ou reduzem esse alcance; pequenas molduras permanecem no limite de tolerância de 1,8 cm. O acréscimo combinado de triângulos ficou abaixo de 45%; a lógica de renderização das telas continua a mesma.

- `src/render/models3d.js`: componentes reaproveitados e geometria refinada.
- `tests/furniture-polished.mjs`: referências geométricas anteriores, quatro rotações, orçamento de vértices, assentos/encaixes e carregamento de saves.

## Telas animadas das estações

Os monitores ocupados agora desenham interfaces em canvas com três estilos originais inspirados em áreas de trabalho de janelas, dock e painel livre. O estilo é determinado pela identidade estável do móvel. Todos os 24 tipos de atividade das quatro etapas de projetos continuam presentes, além das sete funções departamentais. Há editor de código com digitação progressiva, terminal, testes e revisão, calendários, tarefas arrastáveis, planilhas, gráficos, rede, alertas e mensagens. O mouse move-se, seleciona abas, arrasta, abre menus e confirma caixas de diálogo; as mãos e braços do personagem acompanham o tipo de ação com as articulações existentes. O conteúdo detalhado do aplicativo é ilustrativo; a faixa inferior indica o progresso real recebido da tarefa.

A textura de trabalho usa um atlas compartilhado de 36 camadas de 256×160, com atualização parcial apenas das atividades necessárias no nível em vista, até 8 quadros por segundo. Não cria canvas separado por móvel nem nova chamada de desenho. A velocidade visual acompanha as velocidades da simulação, limitada a 3× para manter legíveis os gestos e controlar o custo. A pausa congela os quadros; a redução de movimento mantém o quadro estático. Estações vazias mostram bloqueio em brilho reduzido. As telas sem posto de trabalho preservam sua textura anterior.

- `src/render/desktop-screen.js`: composição de canvas e sequência de ações, atlas compartilhado e relógio visual.
- `src/render/materiais.js` e `world.js`: textura em camadas, ocupação, estado real e identidade das estações; `pessoas.js`: gestos de mão e braço.
- `tests/desktop-screen.mjs`: cobertura de departamentos, variantes, quadros e comandos de desenho, mudanças de aba, digitação, mouse, pausa e limite de atualização. O teste opcional de pixels por canvas nativo é ativado à parte por AI_IDLE_REAL_CANVAS=1.

## Bairro comercial e cenários urbanos

As duas lojas operacionais agora formam um bairro com calçada contínua, praça pavimentada, acessos distintos, aberturas nas guias da faixa de pedestres, iluminação e mobiliário de rua. As vias laterais, entradas dos prédios residenciais/de fundo e vagas de estacionamento ficam fora das áreas compráveis e do manancial. As árvores e tufos são excluídos dos trajetos e das lojas, inclusive após ampliações do terreno. Os modelos de fundo não apresentam vitrines de estabelecimentos não operacionais; as lojas efetivamente abertas têm fachadas, placas, coberturas e cores regionais, mantendo a distinção de sorveteria e minimercado.

Quatro visitantes alternam calçadas, aproximação, fila, atendimento, saída e retorno, incluindo entrada pelo vão real do minimercado e saída pela mesma passagem livre. Cada comércio atende uma pessoa por vez; os demais aguardam na fila. Há indicadores de aberto/fechado conforme luz e clima. O vendedor, a compra, a sacola ou o sorvete e os gestos reaproveitam as animações existentes. O semáforo, travessia, ônibus, embarque, cachorro, chuva e a prioridade da entrega continuam ativos. A pausa não avança os visitantes.

- `src/render/street-layout.js`: planta, acessos, obstáculos, filas e percursos.
- `src/render/street-plaza.js`: pavimento, ruas de acesso, bancos, lixeiras, postes e vagas.
- `src/render/street-models.js`, `street-life.js`: fachadas, portas e atendimento.
- `src/render/cenario.js`, `predios.js`: exclusão de vegetação e edificações sobre os acessos, guias, pequenas conexões residenciais e proteção de manancial/pátio.
- `tests/city-polished.mjs`: 144 percursos em nove regiões e quatro dimensões, com rasterização das geometrias reais, compra, fila, entrada/saída, tráfego e montagem completa em nove sementes/regiões. O conjunto praça e lojas tem aproximadamente 7.200 triângulos, em lotes, sem recursos externos.

## Rotinas persistentes de funcionários e lazer funcional

O trabalhador agora tem um registro visual único por ID, com instalação, andar, posição, orientação, percurso, assento e fase de atividade. O registro não depende da câmera; continua a andar e trabalhar fora do andar visível, inclusive enquanto o jogador consulta o globo. A troca de visualização reconstrói só a representação gráfica, não o percurso. As rotas usam a rasterização das geometrias reais dos móveis, barreiras e catracas, com cache por planta. As portas do elevador abrem durante a aproximação e a transferência; a chegada exige uma área livre no andar de destino. Se o acesso estiver bloqueado, o personagem aguarda em vez de atravessar móveis ou surgir dentro de objetos. Cada assento tem ocupação exclusiva e a partida pausada conserva posição e pose.

A equipe continua com suas estações de trabalho e agentes já atribuídos. Pesquisadores com uma pesquisa ativa procuram uma bancada disponível na mesma instalação, mesmo em outro andar; cada lugar aceita uma pessoa. A alocação dá +4% de ritmo de pesquisa por pesquisador elegível com bancada, até +12%, sem depender da quantidade de quadros por segundo ou do andar que a câmera mostra. Isso é capacidade de trabalho, não um bônus por observar uma animação; a taxa estimada exibe essa contribuição em Pesquisa. O laboratório continua funcionando sem esse bônus.

A copa e os sofás existentes, inclusive sofás no pátio, podem ser usados. Foram adicionados Cantinho de leitura e Mesa de jogos, com assentos, gestos e benefícios reais de aprendizado, recuperação de energia e bem-estar pela economia já existente, sem criar estações de trabalho ou obrigar o jogador a comprar móveis por profissão. Pessoas ociosas alternam caminhada, leitura/lazer e encontros; técnicos continuam com uma rotina voltada a equipamentos em falha. A comida, livro e prancheta são acessórios opcionais presos às mãos, e as poses de pesquisa, leitura e jogo reaproveitam o esqueleto de 12 ossos. Os modelos receberam detalhes adicionais de mãos, punhos, sapatos, cabelo e um movimento facial simples para conversas. A pausa, a redução de movimento e a sincronização anterior de ações do monitor foram preservadas.

- `src/sim/routines.js`: alocação por capacidade, horários operacionais, normalização de saves e bônus real de pesquisa.
- `src/render/npc-routines.js`: estado único de localização, cache de navegação, transferência, ocupação, percurso e recuperação.
- `src/render/world.js`, `blocos.js`: representação gráfica persistente, telas e elevador animado.
- `src/render/pessoas.js`, `models3d.js`, `src/data/hardware.js`: detalhes, articulações, objetos e novos móveis.
- `tests/npc-routines.mjs`: percurso entre três níveis, pátio, quatro rotações, capacidade de assentos, efeito real no bem-estar/pesquisa, pausa, saves antigos e atuais, poses e geometria.

### Montagem e gestão coletiva de hardware

`src/ui/hardware-bulk.js` contém o editor de montagem com validação imediata, disponibilidade e valor de referência das peças, além da seleção por instalação para implantar equipamentos prontos ou alterar funções em lote. A instalação utiliza a mesma regra física do servidor individual: slots, potência, rede e refrigeração; a prévia mostra os itens que não cabem, que permanecem no estoque. O lote não cobra novamente por peças prontas. A alteração de função exige confirmação, preserva modelo e precisão e pode reduzir capacidade das funções anteriores. `src/sim/infra.js` centraliza a cotação da montagem, alocação e validação de lotes; montar/implantar kits não desmonta peças quando o destino está cheio. `tests/hardware-bulk.mjs` exercita as transações e os eventos do editor com jogo parado, sem precisar de um tick.

### Direção do telejornal

`src/ui/tv-studio.js` desenha o estúdio, a vinheta de abertura, os seis gráficos temáticos com movimento, o apresentador e o enquadramento que se transforma para a análise. `src/ui/tv-graphics.js` organiza os efeitos em grupos, calcula a escala por unidade e o progresso das transições. O painel de impacto apresenta os valores assinados do acontecimento, animando as barras para a direita ou esquerda; aumento ou redução não implica automaticamente benefício ou prejuízo. A descrição completa e fonte continuam acessíveis mesmo com movimento reduzido, quando o painel permanece estático. A pausa, menus e interação com o painel interrompem também o relógio de direção. `tests/tv-director.mjs` valida as fases e produz quadros SVG reais opcionalmente por `TV_RENDER_DIR`.

### Movimento dos equipamentos 3D

`src/render/equipment-motion.js` converte o estado real de carga de refrigeração, alimentação, gerador, interconexões, pesquisa e porteiros em poses e indicadores visuais; não altera custo, capacidade, posição ou segurança. Câmeras giram sobre um suporte físico, estações de reúso mostram circulação quando há torres em uso, microscópios apresentam varredura e centros de experimentos atividade quando há pesquisador na estação, gabinetes mostram tráfego e baterias exibem carga. Ventiladores param quando não há carga e geradores só giram quando a geração efetiva é positiva. Em pausa/redução de movimento, as fases ficam congeladas; mudar de andar preserva a fase durante a sessão. O render usa no máximo três malhas instanciadas compartilhadas adicionais por vista. `src/render/models3d.js` anota os pivôs e marcadores, mantendo a prévia estática; `world.js` integra os lotes e os estados existentes. `tests/equipment-motion.mjs` cobre quatro rotações, condições reais de atividade, pausa, falta de energia e geometria; `EQUIPMENT_PREVIEW_DIR` permite exportar as malhas e transformações para uma prévia independente.

### Anatomia e expressões dos personagens

`src/render/person-anatomy.js` gera pálpebras de superfície ligadas ao rosto, lábios que acompanham a curvatura da face, dedos e polegares com flexão e pesos interpolados nas articulações. `pessoas.js` preserva o rig de 12 ossos e a única malha por personagem, acrescentando alvos de expressão para piscar, falar e pegar objetos, ajustando cabelo, gola, pescoço, capacetes e toucas. O guarda-chuva segue o ponto da mão no esqueleto; pausa não avança a pose ou as expressões. Não há alteração na função, no salvamento dos personagens ou nos caminhos entre andares. `tests/npc-anatomy.mjs` testa 15 avatares em 19 estados nas quatro orientações e permite exportar as malhas deformadas com `NPC_PREVIEW_DIR`. `tests/module-graph.mjs` percorre o grafo de módulos da entrada e identifica referências sem declaração, incluindo imports ausentes.

### Ventoinhas protegidas e Centro de Experimentos

`src/render/fan-geometry.js` define uma carcaça circular com parede lateral, placa traseira e grade frontal, compartilhando escala axial e radial com o rotor. Os oito ventiladores de gerador, ar-condicionado, CRAC, torre e resfriador seco usam a mesma transformação e mantêm folga em toda a volta; o corpo da ventoinha está apoiado no equipamento e as pás permanecem internas. A carga e a pausa continuam governando os motores. `src/render/experiment-screen.js` usa os dados da própria partida para três monitores específicos do centro: progresso e pontos da pesquisa, fluxo visual de experimentação e trabalhos de treino/recursos disponíveis. Os monitores distinguem estação ocupada e espera; a animação é ilustrativa do fluxo, sem inventar resultados de benchmark ou medições. O atlas de telas acrescenta seis camadas compartilhadas atualizadas a até quatro vezes por segundo; a apresentação idle é estática. `tests/fans-experiment.mjs` verifica a geometria em 2.304 transformações e as telas com um pesquisador efetivamente sentado; `FAN_PREVIEW_DIR` exporta malhas e desenhos reais para a prévia independente.

### Ocupação urbana e afastamento das ruas

`src/render/city-clearance.js` organiza as superfícies realmente pavimentadas (rua principal, vias laterais, estacionamento e calçadas) e calcula a projeção horizontal de toda a malha gerada antes de inserir um prédio. A proteção não depende da coordenada central: inclui beirais, sacadas, telhados e anexos e funciona após a transformação de cada lateral. Prédios ou galpões incompatíveis não são inseridos; os restantes têm passeio privado pela fachada e percurso ortogonal até uma calçada pública, sem atravessar pistas, lago ou outra construção. Elementos regionais também passam pela validação, e árvores/capim são posicionados depois dos acessos para não obstruí-los. Os módulos, tráfego, lojas, entregas e geometria das vias permanecem inalterados. `tests/city-clearance.mjs` percorre as nove regiões, todos os tamanhos laterais permitidos, pátios/andares alternados e fontes de água; verifica a geometria final, entradas e amostra de rotas na grade de navegação real. A comparação visual antes/depois é gerada opcionalmente com `CITY_PREVIEW_DIR` e uma cópia da versão anterior.

### Vida urbana detalhada

- `src/render/urban-activity.js`: ciclo do ciclista na faixa pavimentada separada da rua, pedais e rodas coordenados, remador em manancial profundo apenas nas instalações não industriais e em condições favoráveis; usa o mesmo passo visual do jogo, respeitando pausa, clima e movimento reduzido.
- `src/render/street-models.js` e `street-life.js`: cobertura com claraboia, produtos/caixa/vitrine, porta deslizante ligada ao fluxo real de clientes, guarda-chuvas ligados à chuva, acabamento de ônibus. A rota de acesso original continua válida; o cliente aguarda a abertura da porta.
- `src/render/paisagem.js`: profundidade da bacia usada antes de permitir passeio de barco, sem alterar a simulação da água.
- `src/render/cenario.js` e `street-plaza.js`: acabamento da carroceria, sinalização tátil e faixa de bicicleta separada da travessia, dos clientes e do passeio com cachorro.
- `tests/urban-detail.mjs`: percursos, interação, guarda-chuva, pose do ciclista, redução/pausa e restrição do passeio aquático.

### Preferências do sandbox

- `src/sim/sandbox.js`: oito flags independentes e estritamente limitadas ao modo sandbox; normalização retrocompatível das opções.
- `src/sim/sandbox-actions.js`: alteração durante a partida, sem avançar o relógio; pesquisas, obras e entregas existentes concluídas quando a facilidade correspondente é ativada. Desativar não desfaz o que já foi concluído.
- `src/ui/sandbox-options.js`: configurações acessíveis no início da partida e em Empresa → Finanças, com seleção e limpeza individuais/conjuntas.
- `src/sim/infra.js`, `deliveries.js`, `agua.js`, `model-lifecycle.js`, `compute.js`: catálogo completo, disponibilidade comercial e licenças, estoque ampliado, montagem com compra automática contabilizada, entrega imediata na caixa da instalação e obras sem espera; mantêm compatibilidade e limites físicos.
- `tests/sandbox-options.mjs`: independência, operações reais, compatibilidade de saves, menus e exclusividade do sandbox.

### Globo cartográfico em alta definição

- `assets/globe/`: mapas locais 4096 × 2048 e 2048 × 1024 produzidos a partir de Natural Earth 1:50m, cobertura/relevo, ilhas, lagos, fronteiras e localidades. A máscara separa água e pontos urbanos; a cartografia é uma base de referência, não reconstrução histórica. `SOURCES.md` informa versões, licença, URLs e verificações SHA-256.
- `tools/build-globe.py`: reconstrução dos mapas a partir dos arquivos públicos originais; não é dependência do jogo.
- `src/render/globe-map.js`: seleção de textura, orçamento de pixels por dispositivo, filtragem mipmap, fallback assíncrono com descarte de texturas obsoletas, projeção na esfera, rotas com raio constante, visibilidade e colisão das etiquetas.
- `src/render/globe.js` e `world.js`: globo detalhado com luz solar, nuvens suavizadas, cidades e El Niño/La Niña preservados, marcador selecionável, qualidade de tela ajustada para o globo independentemente da cena local.
- `tests/globe-hd.mjs`: dimensões e leitura de pixels reais, coordenadas terra/água, polos e dateline, correspondência UV, rotas, etiquetas, limites de memória/resolução, falhas e trocas de textura; exercita createGlobe/OrbitControls com renderer de teste.

## Contexto editorial do telejornal

`src/ui/news-context.js` mantém narrativas e fontes primárias por evento, com fatos verificados, projeções identificadas e contexto econômico/social separado dos efeitos de jogo. `src/ui/tv-context-art.js` desenha onze temas animados de apoio, sem dependências externas. Notícias com contexto ganham três páginas (manchete, contexto, impacto); as demais mantêm o fluxo original. O histórico usa a mesma narrativa. `tests/tv-context.mjs` verifica cobertura, animação, pausas, efeitos e fontes, com exportação opcional dos SVGs reais em TV_RENDER_DIR.

## Ações de móveis e equipamentos

`src/sim/infra.js` valida e gira módulos em torno do centro, mantendo ID, estado e nível. Móveis retangulares podem ter origem em meia célula para preservar o pivô; a ocupação continua sendo calculada pelo retângulo real. A ação não muda a posição central nem débitos. `src/ui/module-actions.js` reúne Mover, Girar (R) e Vender com valor de revenda e confirmação; equipamentos com servidores instalados permanecem protegidos. A malha e o mapa de navegação são reconstruídos, e assentos afetados invalidam trajetos antigos. `tests/furniture-turn.mjs` valida o centro, quatro rotações, colisões, pavimentos, cercamento, economia, navegação e controles.

## Materiais e detalhe urbano

`src/render/urban-materials.js` define sete superfícies periódicas para a textura compartilhada (albedo, rugosidade e normal tangente RG). `src/render/urban-products.js` desenha prateleiras e embalagens com silhuetas e materiais diferenciados, etiquetas curvas sem sobreposição e frutas em bandejas. As lojas, veículos, galpões e fachadas reutilizam o mesmo lote de geometria e atlas existente; as dimensões dos veículos e quiosques permanecem dentro dos limites anteriores. O UV das faces inclinadas do telhado usa projeção métrica no plano da face. `tests/city-materials.mjs` verifica periodicidade, normais, UVs, dimensões e orçamento de triângulos; `tests/city-clearance.mjs` valida os cenários e acessos reais.

## Expansão histórica de notícias

`src/data/news-expansion.js` mantém 24 acontecimentos históricos adicionais (2023–2026), com data, fonte primária, tipo de marco, contexto e efeito de jogo moderado. Todos são integrados ao calendário existente sem repetir lançamentos de catálogo. A marca de expansão evita inundar saves antigos com fatos já vencidos. As fontes e datas são exibidas no telejornal e o histórico compartilha a mesma narrativa. `src/ui/tv-illustrations.js` ilustra onze temas distintos com gráficos SVG originais, animados conforme o relógio da apresentação, respeitando pausa e movimento reduzido. `tests/tv-more-news.mjs` valida cada gatilho histórico, a aplicação dos efeitos reais do jogo, navegação, fontes, reprodução, saves e movimento.

## Materiais e geometria de NPCs

`src/render/npc-materials.js` define onze superfícies procedurais e periódicas de pele, lábios, cabelo, tecidos, couro, sola, nylon e plástico, com albedo, rugosidade e normal tangente no atlas compartilhado. `src/render/person-anatomy.js` cria uma superfície contínua de cabeça/mandíbula, UVs métricos nas pálpebras e boca e normais dos alvos de expressão. `src/render/pessoas.js` aplica os novos acabamentos, revisa sapatos, capuz aberto, mochila, mechas e acessórios. A geometria em cache, 12 ossos, atribuições e estados permanecem os mesmos; nenhum atlas por personagem é criado. `tests/npc-materials.mjs` valida as camadas reais, coordenadas UV, normais e expressões, compartilhamento e poses.

### Materiais e volumes do mobiliário

`src/render/furniture-materials.js` acrescenta 12 superfícies procedurais periódicas (madeira laminada, pintura industrial, polímero, aço escovado, esmalte cerâmico, borracha, papel, estofado, pedra, cobre, PCB e água). As camadas são acrescentadas ao atlas partilhado de albedo/rugosidade e normal tangente, sem renumerar as anteriores nem alocar texturas por móvel. A iluminação, telas e indicadores existentes têm seus próprios canais. `furniture-shapes.js` oferece perfis fechados de revolução com parede e fundo, armário com chapas laterais e fundo, e cuba com espessura. Copos, vasos, recipientes, pia, vidraria e racks deixam de ser sólidos incompatíveis com a sua função; outros equipamentos maciços permanecem sólidos. As rotações de ventiladores, os encaixes de estações, a capacidade de racks, as poses, os indicadores e os registros de animação não mudam. O teste `tests/furniture-materials.mjs` compara os 52 módulos em 4 rotações e 3 sementes com as dimensões, assentos, slots e animações do catálogo anterior, verifica as texturas e atravessa as cavidades com raios de geometria. A construção permanece agrupada em lote.

### Arquitetura e ambiente

`architecture.js` monta vãos, caixilhos, vidros e luminárias com espessura; `blocos.js` desenha as lajes e paredes externas como uma casca, sem preencher o volume inteiro com um bloco. A entrada principal possui vão de passagem real e a porta do pátio mantém a abertura anterior. O elevador existente usa quatro folhas telescópicas deslizantes, sem encolher a malha ou alterar o portal usado pelos NPCs. `environment-materials.js` inclui dez texturas procedurais periódicas de albedo/rugosidade e normal tangente com escala em metros: reboco, concreto, parquet, piso técnico elevado, revestimento metálico, telhado, painéis acústicos, solo, areia e neve. O atlas é compartilhado; a resolução é calculada por qualidade solicitada e orçamento de memória/dispositivo, evitando alocar um atlas grande demais em celulares. O corpo externo da instalação usa material PBR, com rugosidade reduzida em superfícies molhadas e iluminação noturna legível; a paisagem distante mantém o material leve. Pisos, canteiros, lixeiras, fachadas, iluminação e soleiras respeitam as áreas existentes e não criam obstáculos novos nas rotas. `tests/environment-materials.mjs` verifica geometrias reais, abertura com raycast, portas, cobertura, subsolo, pátio, pisos, elevador e mapas em 54 combinações de região, porte e tamanho.

### Remodelagem dos veículos e lojas da cidade

`vehicle-models.js` substitui as formas de caixa dos carros, vans, ônibus e caminhões por superfícies de carroceria amostradas ao longo do comprimento e da seção transversal, normais geométricas suaves e UV em metros. A parte inferior contorna os pneus, formando caixas de roda com folga; a cabine usa painéis transparentes inclinados, pilares, teto independente, bancos, volante, painel, faróis e lanternas. O ônibus possui degraus e vão lateral de embarque; as rodas são malhas próprias que giram conforme o deslocamento real, e a porta do caminhão usa réguas articuladas recolhidas dentro de sua caixa durante a entrega. A animação existente da carga atravessa essa abertura antes de mover a encomenda ao carrinho e à caixa de entrega. O sistema de tráfego, distâncias, rotas, pausa, clima, tempos e saves não muda.

`street-models.js` reconstrói a sorveteria e o minimercado com teto opaco integral, beiral e forro, colunas e vãos, bancadas e expositores, vitrines de vidro e fachada distinguível. A sorveteria possui cobertura curva listrada, refrigerador de sabores e balcão; o mercado possui cobertura metálica, estantes de produtos, caixa e porta deslizante com a mesma rota de entrada. O corte do teto usado nas prévias é explícito e não altera o telhado fechado padrão do jogo. `vehicle-materials.js` acrescenta seis superfícies periódicas reais (pintura, chapa, composto, toldo, cerâmica e telhado) ao atlas compartilhado de albedo, normal e rugosidade, em vez de texturizar por veículo. `tests/city-remodel.mjs` verifica raycasts de caixas de roda, vidro, portas, telhados e carga, animação dos pneus e portas e 144 rotas de lojas; a regressão urbana continua a verificar 234 layouts em nove regiões.

### Remodelagem de mobiliário e hardware instalado

`furniture-solid.js` gera sólidos fechados a partir de perfis de retângulos arredondados com normais contínuas e UV em metros, usados em encostos ergonômicos, assentos estofados, tampos, apoios e carcaças. `furniture-remodel-materials.js` acrescenta cinco mapas reais ao atlas comum (teclas, ventilação perfurada, costura de estofados, cerâmica, dissipadores). Bancadas, móveis de reunião, sofá e biblioteca recebem formas e superfícies próprias; peças internas, estantes, máquinas de café, instrumentos, chassi, trocadores de calor, reservatórios, torres e segurança preservam as posições funcionais anteriores. A bacia da torre é oca e sua lâmina d'água fica abaixo da borda, sem sobrepor a superfície.

`hardware-visuals.js` separa os visores luminosos existentes dos chassis físicos de servidores, computadores, redes e armazenamento. Uma baia sem servidor instalado fica realmente vazia; as montagens instaladas continuam visíveis mesmo desligadas. Torres possuem placa, dissipador, janela e a quantidade efetivamente instalada de GPUs (até oito, limite físico do catálogo). As cores dos indicadores identificam inferência, treino e aluguel; os rotores de GPU giram de acordo com utilização e energia usando o mesmo delta da animação do equipamento, congelando quando pausados. Malhas e texturas são agrupadas em lotes/instâncias, sem novo estado persistente nem alterações de economia, inventário ou capacidade. `tests/furniture-remodel.mjs` compara os 52 modelos com as extensões/slots/assentos/IDs de animação da versão anterior, testa sólidos e mapas, baia vazia, quantidade de GPU, função e pausa; os módulos permanecem nos limites anteriores.

### Ocupantes e transporte urbano

`vehicle-passengers.js` cria motoristas e passageiros no interior real dos veículos, com a escala proporcional ao espaço estilizado disponível. A posição dos volantes segue as mãos da pose sentada; os pés, cabeça e ombros ficam no espaço interno. O ônibus mantém oito assentos de passageiro e cinco atores de trânsito identificados, com reserva de assento, fila, parada junto ao meio-fio, abertura de portas, percurso pela escada e corredor, transferência de postura, saída e caminhada posterior. O veículo só volta à faixa depois que a porta fecha e a passagem fica livre; o caminhão de entrega continua usando seu fluxo original. Carros e vans em trânsito têm ocupantes, mas não param para embarque em faixas de tráfego. O estado do ônibus é preservado em memória por local durante reconstruções da cena; `dt=0` preserva a posição e as animações. Nenhum estado de funcionários, estoque ou save econômico é modificado. `tests/vehicle-passengers.mjs` verifica as poses de malhas com esqueleto, os volantes, o ciclo, os limites e a restauração em 36 layouts regionais.

### Mãos articuladas e acessórios dos personagens

`hand-details.js` constrói palma e punho, quatro dedos separados e polegar em oposição; a pose de pega curva cada dedo ao redor de uma cavidade cilíndrica, com normais de deformação, unhas suaves e anel que acompanha a falange. `npc-accessories.js` gera relógios com pulseira e mostrador, brincos de argola ou pino, colar, armações e lentes separadas presas ao osso da cabeça, e boné de tecido com aba arredondada. A combinação depende deterministicamente da aparência, cargo e variante, respeitando capacetes e roupas. O atlas existente fornece metal, couro/tecido/plástico; unhas têm camada própria de albedo e normal.

`hand-contact.js` posiciona ombro/cotovelo/antebraço com duas articulações, respeitando comprimento dos ossos, e alinha a seção da mão ao eixo da pega física. A alça oca da caneca, a borda do livro, a haste do guarda-chuva, os volantes e o guidão têm pontos de contato proporcionais à espessura disponível. O teclado e o mouse registram seus pontos no lote, incluindo rotações do módulo; o trabalhador alcança as teclas, ajustando a inclinação do tronco quando necessário. Nenhuma capacidade ou posição dos assentos é alterada. Os gestos, a pressão das teclas e os estados de pega seguem a animação existente, incluindo pausa. `tests/npc-accessories.mjs` verifica os acessórios presos ao esqueleto, morfologia, limites e contatos reais.

### Direção de arte integral do telejornal

`tv-scenes.js` fornece 24 cenas ilustradas animadas, compartilhadas entre a tela do estúdio e o contexto do boletim. Cada uma tem composição e movimentos próprios: navegação/portos, fabricação de chips, água e energia, radares, infraestrutura civil, ciência/medicina/matemática, documentos, auditoria, conectividade, mídia, trabalho, educação, minerais, instalações, cooperação e ambientes interativos. Os fluxos são exemplos visuais, não dados quantitativos novos. As variações econômicas continuam vindo dos eventos do simulador e de suas fontes.

`tv-anchor.js` usa articulações encadeadas de ombro, cotovelo e punho, pálpebras, direção do olhar e formas de boca interpoladas por ritmo aproximado do texto português, sem áudio automático. `tv-studio.js` apresenta abertura, enquadramento principal, contexto em tela ilustrada (recorte SVG explícito) e painel de variações com unidade/sinal corretos. O painel pode ser pausado independentemente da partida, navegado, fechado e revisto pelo histórico; pausa do jogo, foco, bloqueio de interface e movimento reduzido continuam respeitados. Os 64 relatos editoriais, todas as datas, fontes e efeitos permanecem intactos. `tests/tv-final-polish.mjs` percorre todos os boletins, categorias e páginas e verifica animações, pausa, fontes e legibilidade estrutural.

### Rotina de café e cabelos (renderização NPC)
- `src/render/drink-cycle.js`: caneca oca persistente em superfície, fases de alcançar/segurar/levantar/beber/devolver/soltar, IK pela alça e líquido em plano horizontal. O relógio visual é congelado na pausa; a rotina termina a retirada da mão antes da troca de atividade. As três posições da copa e as mesas externas conservam suas próprias canecas. Não altera a economia.
- `src/render/hair-details.js`: doze silhuetas procedurais de cabelo por identidade do NPC, com calota esculpida, camadas, ondas, tranças, cachos e cabelos presos, vértices ligados à cabeça; o perfil sob boné/capacete evita interseções. `npc-materials.js` acrescenta resposta direcional de cor/normal das mechas.
- `tests/mug-hair.mjs`: testa as doze silhuetas, encaixe e rig, 60 ciclos das oito fases em quatro orientações, continuidade da mão e caneca, contato da alça e lábios, líquido e pausa.

### Montagem de superfícies e prevenção de cintilação geométrica
- `src/render/surface-assembly.js` cria cascas espessas com vãos reais, faces externas sem sobreposição e retornos apenas nas bordas expostas. Os caixilhos são estruturas de uma só montagem; vidros encaixam nos vãos. Paredes internas, fachada, portas e portão de serviço usam a mesma lógica. A cantoneira, o rodapé e os dutos de climatização unem-se sem cruzar superfícies coplanares.
- `src/render/models3d.js`, `lote.js` e `fan-geometry.js` tratam juntas físicas: livros com página/capa/lombada sem faces duplicadas, pernas/bases de cadeiras, armários, módulos NOC, estrutura de vidro do corredor de racks, gabinetes e ventilação, painéis fotovoltaicos, grades e serpentinas. Chanfros são limitados à espessura real; nenhuma mudança nas regras de compra ou de uso.
- `tests/geometry-glitches.mjs`, `tests/helpers/coplanar.mjs` e `tests/fixtures-geometry-glitches.json` calculam interseção de triângulos coplanares voltados no mesmo sentido, incluindo materiais diferentes, com comparação da versão anterior. As faces internas de contato e superfícies de apoio não são confundidas com penetracão física visual; os testes medem 52 módulos, quatro orientações, três variantes, paredes isoladas e cantos montados, além das aberturas externas. A cobertura de ventiladores, capacidade, posições dos assentos e slots continuam nos testes específicos.

### Anatomia e expressões dos personagens
- `src/render/face-refinement.js` gera cabeça contínua com seis perfis de mandíbula/maçãs do rosto, quatro níveis de aparência etária, nariz esculpido e narinas, orelhas côncavas, órbitas, olhos curvos com anéis de íris/pupila, pálpebras morphadas, cílios e sobrancelhas ligados ao rosto. A boca é uma abertura real na malha preenchida por pele de transição, lábios e cavidade/arcada dentária, em vez de um adesivo aplicado sobre a pele. Barba rente, cavanhaque, bigode, barba curta e rosto sem barba são identidades visuais; não afetam características de jogo.
- `person-anatomy.js` mantém o esqueleto e a interface de anatomia; `pessoas.js` mantém os alvos de fala, piscada e mãos e acrescenta o alvo de expressão/sorriso, sincronizado com atividades. A pausa congela os alvos; modo de movimento reduzido atenua expressões. `npc-materials.js` atualiza albedo, normal e rugosidade da pele, dos lábios e dos pelos faciais; `npc-accessories.js` mantém os brincos presos ao novo pavilhão auricular. `drink-cycle.js` usa o ponto labial real do perfil atual, preservando a sequência de pega e devolução da caneca.
- `tests/face-refinement.mjs` mede visibilidade das íris abertas e cobertura dos triângulos reais dos olhos fechados, continuidade da pele e cavidade bucal, gap de fala, sorriso, encaixe de cílios, barba, sobrancelhas, brincos e lentes em 40 variantes e múltiplas orientações. Os testes de anatomia, materiais, mãos, veículos e caneca continuam verificando as interações anteriores.

### Rodada contínua 1 — cilindros, acabamento e cabelos
- `src/render/lote.js`: anéis laterais de cilindros de móveis/equipamentos com chanfros físicos, tampas e UV independentes; elimina anéis coincidentes quando o chanfro é zero. A primitiva continua com as dimensões externas e materiais do catálogo.
- `src/render/furniture-solid.js`: orientação da textura acompanha o acabamento da madeira em sólidos moldados.
- `src/render/furniture-remodel-materials.js`: mapa do teclado com disposição por fileiras, teclas de larguras distintas, bloco numérico e legendas; altura e brilho separados.
- `src/render/hair-details.js`: normais soldadas nas duplicatas de costura, UV periódicas nos volumes circulares; volume de penteados lisos, presos e degradê esculpido.
- `tests/continuous-refinement-r1.mjs`: auditoria dos 52 tipos em três variantes e quatro rotações, UV, orientação de tampas, costuras de 12 cabelos com/sem cobertura e textura. Execute `node tests/continuous-refinement-r1.mjs`.

### Rodada contínua 2 — polos, superfícies torneadas e texturas
- `src/render/lote.js`: elimina triângulos sem área nos cilindros, polos de elipsoides e malhas torneadas; preserva vértices, normais, UV, materiais e limites.
- `src/render/furniture-shapes.js`: borda de vasos arredondada e UV de arco físico em cada perfil, fechamento periódico sem estirar a textura ao longo de segmentos desiguais.
- `src/render/furniture-materials.js`: madeira com nós e desvios do veio; circuitos impressos com trilhas, áreas de solda e integrados.
- `src/render/hair-details.js` e `src/render/npc-materials.js`: fechamento de polos e pontas de mechas, eliminação de faces sem área, brilho e relevo em feixes de fios.
- `tests/continuous-refinement-r2.mjs`: 52 ativos em 624 variantes, triangulação, cavidade, UV e 12 penteados com/sem cobertura. Execute `node tests/continuous-refinement-r2.mjs`.

### Rodada contínua 3
- `src/render/models3d.js`: folhas decorativas contínuas com nervura e bordas afiladas, puxadores tubulares curvos com apoios, lente CCTV convexa recuada em um alojamento físico torneado.
- `src/render/hair-details.js`: contorno frontal específico por penteado, entradas temporais, pico frontal e divisão assimétrica de volume em penteados longos, presos ou penteados de lado.
- `tests/continuous-refinement-r3.mjs`: validação das quatro rotações de folhas e lente recuada, doze linhas capilares e contato da estação de trabalho.

### Rodada contínua 4
- `src/render/models3d.js`: cúpulas espessas e abertas, com passagem axial real para a iluminação; detalhes de alavanca, mangueira e bocal dos extintores. Mantém os limites físicos existentes.
- `src/render/hair-details.js`: mechas de cabelo comprido com pontas variadas e relevo longitudinal, tranças com sulcos helicoidais distintos.
- `tests/continuous-refinement-r4.mjs`: quatro orientações, abertura/casca das luminárias e validação dos cabelos longos e trançados.

### Rodada contínua 5
- `src/render/models3d.js`: rodízios duplos com suporte central nas cadeiras; conexões dos manifolds líquidos com colares físicos e mangueiras curvas conectadas para dentro do rack. Mantém assentos e posições de encaixe.
- `src/render/hair-details.js`: coque com silhueta mais achatada e sulcos helicoidais esculpidos, preservando o elástico e as demais variações.
- `tests/continuous-refinement-r5.mjs`: quatro rotações, dimensões do coque, rodízios, posições de equipamentos e continuidade dos testes anteriores.

### Rodada contínua 6
- `src/render/models3d.js`: tomadas de rede com aro metálico, paredes internas, fundo recuado e contatos dourados; xícaras da cafeteira com cavidade e alças. Preserva as dimensões e os marcadores de atividade.
- `src/render/hair-details.js`: linhas de franja penteada de lado com volumes e curvaturas distintos, sem custo adicional de faces.
- `tests/continuous-refinement-r6.mjs`: raios verificam profundidade de tomadas e xícaras abertas em quatro orientações, além de verificar as âncoras.

### Rodada contínua 7
- `src/render/models3d.js`: luminária de mesa com cúpula aberta de parede dupla, lâmpada interna e microscópio com estágio contínuo vazado, condensador e presilhas de lâmina. Mantém assentos, luzes e animação de varredura.
- `src/render/hair-details.js`: rabo de cavalo com percurso curvo assimétrico, espessura variável e torção longitudinal, sem mudança de resolução.
- `tests/continuous-refinement-r7.mjs`: verifica abertura física do estágio e cúpula, quatro rotações, posição das presilhas, ancoragens e silhueta capilar.

### Rodada contínua 8
- `src/render/models3d.js`: saída do ar-condicionado com moldura contínua, cavidades reais recuadas e aletas montadas; isoladores de porcelana dos transformadores e subestações com saias contínuas em torno do núcleo, sem discos sobrepostos. Âncoras de ventiladores intactas.
- `src/render/hair-details.js`: distribuição e diâmetros variados dos cachos e crespos, preservando a resolução e a continuidade da base.
- `tests/continuous-refinement-r8.mjs`: quatro rotações, raycast das cavidades, saias, limites e geometria capilar.

### Rodada contínua 9
- `src/render/models3d.js`: frente ventilada do nobreak com abertura real, aletas inclinadas e fundo recuado; mesa de lazer com tabuleiro de xadrez de 64 casas e peças diferenciadas por forma e altura, preservando assentos.
- `src/render/hair-details.js`: cabelo bob com assimetria no corte, nuca mais curta e pontas curvadas para dentro.
- `tests/continuous-refinement-r9.mjs`: verifica as quatro rotações, profundidade das aberturas, peças e âncoras.

### Rodada contínua 10
- `src/render/models3d.js`: climatização CRAC com aletas de perfil inclinado e trocador recuado, eliminando placas que bloqueavam as frestas; escapamento do gerador com parede torneada e abertura axial e tampa articulada lateral. Mantém ventiladores, fumaça e dimensões funcionais.
- `src/render/hair-details.js`: cabelo taper com transição de volume gradual nas laterais, topo assimétrico e orientação das ondas mantendo a resolução existente.
- `tests/continuous-refinement-r10.mjs`: quatro rotações, profundidade e vão das grelhas, abertura da chaminé e âncoras de animação.

### Rodada contínua 11
- `src/render/models3d.js`: almofadas decorativas do sofá com perfil contínuo de cinco anéis e cantos arredondados; volumes mais naturais deslocados para a face do encosto, sem atravessar o respaldo; assentos e tecidos preservados.
- `src/render/hair-details.js`: ondas curtas orientadas com fase ondulante, relevo gradual da raiz e assimetria de volume no topo.
- `tests/continuous-refinement-r11.mjs`: quatro rotações, normais de almofadas e limites do cabelo.

### Rodada contínua 12
- `src/render/models3d.js`: painéis solares com travessas inferiores, pilares na altura da inclinação, conexões próximas às travessas e reforços diagonais; escada do reservatório fixada por suportes metálicos; removida a duplicação exata da borda de mesa.
- `src/render/hair-details.js`: corte crop com ondas curtas direcionais, volume assimétrico e transição gradual.
- `tests/continuous-refinement-r12.mjs`: quatro rotações, pontos de contato nos suportes e limites do cabelo.

### Rodada contínua 13
- `src/render/models3d.js`: poltronas de leitura com quatro pés de madeira cônicos e sapatas, sustentando as extremidades dianteiras e traseiras em vez de apenas dois pés centrais; caixa de fibra com prensa-cabos metálicos torneados, conectando o topo aos cabos existentes.
- `src/render/hair-details.js`: cabelo longo liso com mechas contínuas de relevo direcional, caimento assimétrico e pontas irregulares, mantendo UVs contínuos nas camadas e a resolução original.
- `tests/continuous-refinement-r13.mjs`: raycast dos quatro pés e conexões dos cabos em todas as rotações, âncoras de assento e limites do cabelo.

### Rodada contínua 14
- `src/render/models3d.js`: apoios de pés dos bancos da copa com anel metálico de seção retangular e travessas ligadas à coluna; suporte dos globos decorativos na estante alcança a esfera. As sapatas das poltronas não duplicam mais a face inferior dos pés.
- `src/render/hair-details.js`: tranças com raízes integradas à superfície do couro cabeludo, comprimento, espessura e curvatura variados entre mechas sem aumentar a tesselação.
- `tests/continuous-refinement-r14.mjs`: raycasts dos apoios de pés em quatro rotações, assentos e limites do cabelo.


### Correções pontuais: trave, iluminação e proporção do tráfego

`predios.js` reconstrói a trave brasileira com abertura frontal livre, postes e travessão unidos, armação posterior, rede tridimensional de teto, fundo e laterais, bases e bola com pentágonos sobre a superfície. `cenario.js` reserva as posições dos postes após a implantação de marcos, edifícios, acessos e vegetação: realoca a base quando interferiria com uma construção, fonte, entrada, lago ou rota e registra a posição de iluminação correspondente. `vehicle-models.js`, `vehicle-passengers.js`, `street-layout.js`, `street-life.js`, `street-plaza.js`, `world.js` e `delivery-scene.js` sincronizam o tamanho das carrocerias, altura das cabines, tamanho de pessoas, portas, rodas, estacionamento, faixa e trajetória da descarga. A escala mundial dos passageiros de carros/vans é 0,80, do ônibus é 0,86 e do caminhão é 0,92, em relação aos adultos de referência. Passageiros do ônibus mantêm a mesma escala no ponto, na fila, nos degraus e nos assentos. As regras de economia, capacidade e persistência permanecem intactas. Testes: `tests/vehicle-passengers.mjs`, `tests/city-clearance.mjs`, `tests/city-remodel.mjs` e `tests/city-fixes.mjs`.

### Percurso pedestre e cabine de veículos

`street-life.js` dá ao pedestre uma rotina com destino: parte da calçada, aguarda sinal liberado e faixa sem tráfego, atravessa, percorre a praça até um dos bancos, senta para ler ou descansar, permanece de 14 a 23 segundos e retorna por calçada antes de uma nova travessia. Alterna bancos, respeita entregas, clima, velocidades e pausa. `snapshotStreetTraffic` preserva fase, posição, visita e sinal enquanto a geometria da instalação for a mesma. `world.js` disponibiliza o livro modelado ao visitante.

`vehicle-models.js` define um layout físico comum de cabine, piso, assentos, faixa de cintura e volante. Em carros, vans e caminhão, a carroceria não possui mais uma superfície fechando o espaço das pernas: há piso inferior, espaço livre, painéis internos, soleiras, portas, console e painel, instrumentos, tapetes e pedais. Os assentos são estofados, com base curvada, apoios, costuras, encosto, apoio de cabeça e fixação ao piso; no ônibus os bancos elevados mantêm os pés sobre o assoalho e o corredor livre. `vehicle-passengers.js` aplica os pontos e as proporções compartilhadas; `pessoas.js` corrige a postura sentada, com joelhos flexionados em cerca de 90°, em vez de pernas dobradas sobre si próprias. A escala mundial dos personagens e a geometria do tráfego da rodada anterior são preservadas. Não altera economia ou saves.

`tests/pedestrian-journey.mjs` acompanha travessias, semáforo, visitas ao banco, rotas geométricas, pausa, entregas e restauração da rotina em nove regiões. `tests/vehicle-interior.mjs` usa raycasts reais para conferir espaço livre para as pernas, contato do calçado com o piso, folga de cabelo/teto e mãos no volante, em quatro rotações e doze aparências para cada tipo. As regressões de malhas urbanas, capacidade, portas e embarque continuam ativas.
