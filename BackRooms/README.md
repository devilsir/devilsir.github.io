# The Backrooms — Exploração Livre

Jogo 3D de exploração, sobrevivência, lore e documentação de anomalias em Three.js (r187).
Texturas geradas em Canvas; sons gravados (CC0) com o sintetizador Web Audio de reserva; personagens e
alguns props em glTF.

> **Para manutenção (e pedidos a IAs):** o código está dividido em arquivos pequenos por assunto.
> Use o [mapa de arquivos](#mapa-de-arquivos) abaixo para abrir **só** o arquivo do assunto que você quer mudar.
> Classes grandes (áudio, entidade, UI, construção, jogador, NPC) foram quebradas em *mixins*:
> cada arquivo tem um pedaço dos métodos, e `engine/mixin.js` junta tudo na mesma classe.

## Como rodar

Módulos ES exigem um servidor HTTP (abrir o `index.html` direto não funciona):

```powershell
python tools/devserver.py 5174
```

Depois abra `http://127.0.0.1:5174`. O jogo carrega os módulos e modelos antes de liberar o início da partida.

## Catálogo 3D

Abra **Catálogo 3D** no menu principal para buscar entidades, níveis, portas, construções, ferramentas, mobília, personagens e facções. Arraste a prévia para mudar o ângulo, use a roda para aproximar e selecione uma animação quando a ficha oferecer esse controle. Em **Salas e níveis**, troque a semente para gerar outra seção ou escolha um ambiente já presente na seção.

O [guia do catálogo e do Jerry](CATALOGO.md) descreve o conteúdo, os controles de voo e vínculo, e a organização dos arquivos.

## Controles

| Tecla | Ação |
| --- | --- |
| WASD / Shift | andar / correr (correr faz MUITO barulho) |
| C (segurar) | agachar: lento, quase silencioso, menos visível; passa pelos túneis baixos |
| **Espaço** | **pular**: passa por cima de muretas, cercas, poços e móveis baixos; dá para subir neles |
| E | interagir, esconder-se, conversar, portas, itens, recursos, **desmontar móveis** |
| F | lanterna |
| V | liga/desliga a câmera (filmadora): visor com moldura; sem câmera a visão fica limpa |
| **Clique** | **tirar foto** (câmera ligada; o flash faz barulho) |
| **R** | **gravar / parar vídeo** (gasta 1 Fita VHS; até 45 s) |
| Roda do mouse | zoom da câmera (botão direito volta ao normal) |
| B | modo construção (clique constrói, roda ou 1–9 escolhe, **Z / X troca a categoria**, R gira, G ou botão direito desmonta) |
| **Q** | **controlar outro amigo do grupo** (vocês trocam de corpo e de lugar) |
| **H** | **grupo: todos seguem / todos esperam** |
| **G** | **grupo: atacar as entidades junto / só desviar e fugir** (também pela conversa) |
| Tab / J | mochila / diário |
| 1 / 2 / 3 | usar pilha / Água de Amêndoas / ração |
| **4 / 5 / 6** | **comer barra de cereais / jogar sinalizador / jogar coquetel molotov** (aparecem na barra quando você tem) |
| **X** | **trocar a arma na mão** (bastão, bastão com pregos, cano, pé de cabra, revólver, mão vazia) |
| **Clique (câmera abaixada, arma na mão)** | **golpear / atirar** |
| **L** | **acender/apagar o isqueiro** (ou riscar um fósforo, ~25 s) |
| T | câmera em 1ª / 3ª pessoa |
| **F5 / F9** | **salvar / carregar** (4 slots) |
| **' (aspas) ou F1** | **console do modo criativo** (Tab autocompleta, estilo Minecraft) |
| Espaço / E / 1–5 | na conversa: continuar / escolher opção (5 = [Mais.]) |
| Esc | pausa |

## Novidades

### Amigos mais espertos: seguem seu rastro, escondem-se com você, atacam sob ordem (novo)
- **Seguem o seu rastro** (`game/party/follow.js`): em vez de mirar um ponto que girava junto com a sua câmera
  (eles ficavam correndo em volta de você), cada amigo anda pelo caminho por onde **você** passou, em fila.
  Assim passam por **portas** (abrem sozinhos se você fechou), **túneis baixos agachados**, painéis soltos
  abertos, porta automática e **por cima do que você pulou** (mureta, cerca, buraco — com um pulinho).
  Cortam caminho quando enxergam um trecho mais à frente. Você agachado → eles agacham e ficam quietos.
- **Destravam sozinhos**: parados sem sair do lugar → refazem o caminho → caminho pela grade → se você não está
  vendo, reaparecem no seu rastro. O caminho pela grade agora desvia do que estiver no meio da célula (era a
  causa do "loop": um buraco no centro da célula e o amigo empurrando contra ele para sempre).
- **Escondem-se quando você se esconde** (`game/party/hide.js`): cada um procura um esconderijo livre perto e
  entra; sem esconderijo, agacha quieto ao lado. Saem logo depois de você.
- **Desviam das entidades**: fogem por caminhos que **contornam** a entidade (nunca passando do lado dela),
  andam desviando dela e, depois do susto, esperam agachados até ela se afastar de você em vez de voltar
  correndo na direção dela. Só reagem no soco se encurralados.
- **Ordem de atacar** (**G** ou na conversa): partem para cima da entidade, socam (atordoa no máximo a cada
  2,5 s) e recuam quando feridos. **Quem chega perto demais de uma entidade leva um bote**, mesmo que ela
  esteja atrás de outra pessoa.

### Jerry fala de verdade: vozes, boca, língua e olhos (novo)
- **Vozes** (`game/jerry/voice.js`, `sounds/voices/jerry/`, 87 falas): Jerry tem voz própria (humana, aguda e
  anasalada, com aspereza de ave); os **Seguidores** falam com voz de seguidor ou seguidora (pelo nome) e os
  **amigos** usam a mesma voz da introdução quando falam de Jerry. Mesmas vozes abertas e offline (Kokoro +
  Piper). Saem da boca de quem fala (som posicional); o bico do Jerry mexe pelo tempo da fala. Todas as falas
  ficam em `game/jerry/data.js` (`LINES`, `SPEECH`, `FOLLOWER`, `COMPANION_CONVERT`); fala sem arquivo = só
  legenda. Regerar: ver *Receitas rápidas*.
- **Boca e língua**: palato, fundo da garganta, língua articulada e pregas que acompanham a mandíbula.
  A ficha de Jerry no catálogo oferece um enquadramento do interior da boca.
- **Olhos** com íris castanho-escura, pupila e brilho úmido, preenchendo todo o anel amarelo.
- **Penugem** (`game/jerry/bird-fluff.js`): duas camadas de fios acompanham a deformação do peito, pescoço e cabeça.
  As penas de cobertura reforçam a transição para a cauda.
- **Poleiro** com galho mais grosso, pontas maciças com anéis de madeira e pote com sementes e grânulos modelados.
- **Voo**: o pescoço vai esticado para a frente, sem o "cano" que aparecia saindo do peito.

### Jerry mais realista, com cara de arara-azul de verdade
- **Asas articuladas** (`game/jerry/bird-wing.js`): as penas e a membrana seguem a flexão do punho do poleiro ao voo.
  As penas se sobrepõem quando a asa fecha e abrem em leque durante a batida.
- **Azul cobalto profundo** e plumagem sem faixas (textura de penas agora repete sem emenda); brilho de
  veludo discreto em vez de cara de pelúcia; corpo mais esguio.
- **Cabeça de arara, não de bola**: topo achatado e comprido, testa que sobe do bico, nuca em rampa até o
  pescoço (que agora sobe por dentro da cabeça, sem "bola no palito") e sem o topete de penas.
- **Rosto**: cabeça menor e bico maior, de queratina cinza-carvão fosca com estrias; anel de pele amarela
  inteiro em volta do olho escuro; faixa amarela em "U" contornando a base da mandíbula.
- `tools/jerry-viewer.html`: visualizador só do Jerry para ajustar o modelo (`?view=side|front|three|back|close|face`,
  `&fly=1`, `&talk=1`, `&still=0`, `&bg=light`).

### Jerry novo, vozes na introdução, pedra/metal, ferramentas e armas (novo)
- **Jerry refeito do zero, procedural e em alta** (`game/jerry/bird.js`, `bird-parts.js`, `model.js`): corpo e
  cabeça por torno/deformação suave (64×48 segmentos), bico curvo com mandíbula que abre quando ele fala, olhos
  com anel de pele, íris e brilho (piscam), penas de verdade (tiras curvas com textura de pena, raque e
  barbas, lado de baixo mais escuro), asas que dobram no corpo pousado e batem no voo, cauda longa em leque,
  patas zigodáctilas com garras. Poleiro de madeira torneada com argolas de latão, galho com casca e pote de
  sementes. Os GLBs antigos (`jerry_macaw.glb`, `jerry_flying.glb`) não são mais carregados.
- **Falas da introdução com voz** (`game/cutscene/voices.js`, `sounds/voices/intro/`): geradas offline por TTS
  aberto e gratuito em português — **Kokoro-82M** (Apache 2.0; vozes `pm_alex`, `pf_dora` e misturas) e
  **Piper** (MIT; vozes pt-BR `faber`, `cadu`, `jeff`). Cada amigo tem uma voz/tom. A legenda espera a voz
  acabar (o relógio da cena "segura" entre falas), e no corredor a voz sai filtrada como se viesse da
  filmadora. As 4 falas de quando vocês acordam no Nível 0 também têm voz. Regerar: ver *Receitas rápidas*.
- **Recursos novos**: **Pedra**, **Ferro** e **Cobre**, em montes nos níveis (E para coletar) e no loot dos biomas.
- **Construções novas** (B): Muro de pedra, Piso de pedra, Barricada (dá para pular), Portão de ferro, Parede
  blindada, Estacas (ferem entidades), Alarme de latas (barulho quando algo passa), **Fogueira** (luz, calor,
  sanidade; queima lenha; fere quem pisa), **Forja** (3 Sucata + 1 Madeira → 2 Ferro), **Bancada de
  trabalho** (receitas), **Gerador a combustível** (alimenta a rede elétrica) e **Holofote**.
- **Itens com função** (`game/gear/`):
  - **Isqueiro** (L): chama na mão esquerda, ilumina e acalma (sanidade); acende fogueira e molotov; o fluido
    acaba (refil na bancada). **Caixa de fósforos**: cada fósforo dura ~25 s.
  - **Barra de cereais** (4): energia, fôlego e um pouco de sanidade.
  - **Corda**: na borda de um buraco, *E — Descer pela corda* desce sem dano.
  - **Armas** (X troca, clique golpeia): Bastão de beisebol, Bastão com pregos, Cano de metal, **Pé de cabra**
    (também **arromba portas trancadas**, e atrás sempre há alguma coisa) e **Revólver .38** (gasta Munição .38,
    barulho enorme). Golpes gastam fôlego, ferem e **atordoam** a entidade por um instante.
  - **Sinalizador** (5): luz vermelha por 40 s que chia; as entidades vão até ele (distração).
  - **Coquetel molotov** (6): precisa de chama; vira uma poça de fogo que queima entidades por 7 s.
  - Receitas na bancada: cano, pé de cabra, bastão com pregos, molotov, sinalizador, munição, corda (cobre),
    refil do isqueiro. À venda nas facções (Saqueadores vendem armas; Errantes, fósforos e corda).

### Recrutamento, amizade, aliados/inimigos e Jerry (Entidade 7) (novo)
- **Recrutar pessoas para o seu grupo** (`game/party/recruit.js`): converse com qualquer pessoa sem grupo
  (andarilhos, sobreviventes que você ajudou) ou membro de facção → **"Chamar … para o seu grupo (X%)"**.
  A chance vem da **lealdade** ao grupo (`LOYALTY` em `game/factions/data.js`: sem grupo 15%, Errantes 45%… Culto
  85%), da **amizade** com a pessoa e da sua reputação com o grupo dela; dá para oferecer Água de Amêndoas (+20%)
  ou 40 cr (+15%). Recusou? Espere 1 min. **Tirar alguém de uma facção custa reputação** (−18, ou −25 se outros
  membros virem — eles ficam com raiva e podem partir para cima) e enfraquece o domínio dela no andar.
  O recrutado vira companheiro com o **mesmo corpo** do NPC: segue/espera (H), luta (armado se era da M.E.G. ou
  Saqueador), pode ser controlado (Q), aparece no HUD e no save. Até 7 companheiros. Dispensar: converse com ele.
  Recrutado esquecido esperando sozinho perde amizade e, abaixo de −25, **vai embora**. Quem foi recrutado ou
  convertido não reaparece no lugar antigo ao voltar ao nível (`factions.fates`).
- **Amizade com as pessoas** (`game/factions/friendship.js`): cada pessoa tem amizade −100…100 em faixas
  (inimigo, desafeto, conhecido, colega, amigo, melhor amigo), mostrada no diálogo. Sobe com **"Bater papo"**
  (a cada 45 s), presentes e missões; desce com provocação, roubo, ser deixado para trás ferido. Amigos do jantar
  começam como *amigos* (60); quem gosta muito de você é mais corajoso diante das entidades. Diário → *Grupos*
  lista **Seu grupo** e **Pessoas que você conhece**.
- **Grupos aliados, neutros ou inimigos**: a reputação dá a postura (aliado ≥ 60, amigável, neutro, desconfiado,
  **inimigo** < −50). Inimigos te atacam; **aliados te defendem** — membros de um grupo aliado partem para cima de
  quem estiver te perseguindo (`game/factions/behavior.js`).
- **Jerry (Entidade 7)** (`game/jerry/`): pequena **arara-azul** que fala, pensa como gente e atravessa níveis.
  Quem **toca** em Jerry sem domá-lo antes sofre **lavagem cerebral irreversível** e vira **Seguidor de Jerry**.
  - **Sala do Jerry** no **Nível 1** e no **Nível 2** (seção de entrada; capelas menores em outras seções): Jerry no
    poleiro sagrado, círculo de velas azuis, tigelas de sementes, panfletos, placa, luz azulada, cântico e 4–6
    Seguidores. De vez em quando ele **aparece de no-clip** em outros níveis.
  - Ele **voa até alguém por perto e pousa no ombro**: em ~2 s a pessoa vira Seguidor (M.E.G., Saqueadores…
    e até **seus amigos** — se você estiver a menos de 3 m, você o puxa a tempo).
  - **Não encare**: olhar direto para ele de perto por ~4,5 s faz Jerry vir pousar em **você** (fim de jogo
    "TODOS SAÚDAM JERRY"). Fale com ele (E) e **ofereça sementes de girassol** (sempre aceita) ou **Água de
    Amêndoas** (quase sempre) para **domá-lo**; sem nada, *afaste-se em silêncio* — e **nunca fale mal dele**
    (os Seguidores por perto vêm atrás de você).
  - **Domado**: não converte mais ninguém, os Seguidores te tratam como irmão, faz carinho (+sanidade), **voa com
    você** entre níveis e, por 1 saquinho de sementes, **te leva de no-clip** para outro nível.
  - **Seguidores de Jerry** (facção `jerry`): fanáticos de pena azul, inimigos da M.E.G.; não podem ser recrutados;
    espalham **panfletos falsos** (item legível) e, se você estiver mal com eles, **te agarram e te arrastam até
    Jerry** — com sementes/Água de Amêndoas na mochila você o doma a tempo; sem nada, é o fim.
  - Itens novos: **Sementes de girassol** (loot raro; Errantes e B.N.T.G. vendem) e **Panfleto de Jerry**.
    Jerry e "Conversão por Jerry" entram no diário da câmera (fotografáveis).
  - Assets: arara-azul pousada "Macaw" (Poly by Google) e papagaio voando animado "Flying Parrot" (Google Data Arts,
    recolorido de azul no jogo), ambos **CC-BY 3.0** via Poly Pizza; sons **CC0** do Freesound (grasnidos de arara,
    asas, cântico, papel). Créditos em `models/CREDITS.md` e `sounds/CREDITS.md`.
- Console: `jerry [aqui|voando|domar|seguir|soltar|sumir|info]`, `recrutar` (NPC mais perto), `amizade [valor]`.

### Introdução maior, humanos realistas e ninguém atravessa ninguém (novo)
- **Personagens realistas (Microsoft Rocketbox, MIT)**: os 4 amigos que eram low poly (Caio, Duda, Lia, Tiago) e
  **todos os NPCs** (sobreviventes, comerciantes, desaparecidos, guardas da M.E.G. — antes o robô Xbot/Soldier —,
  membros das facções) agora são humanos com rosto, cabelo, roupas e texturas, e animações de **captura de
  movimento**: idle, andar, correr, sentado à mesa, conversar com gestos, rir, comemorar, acenar, aplaudir,
  nervoso, agachado. Guardas são militares/seguranças com capacete e equipamento; facções de máscara usam
  operários; o Culto ganha manto por cima. Lista em `ROCKETBOX` (`game/models.js`), sorteio por tipo em
  `AVATARS` (`game/npc/data.js`). A Bia (Michelle), o Rafa (avatar de chapéu) e o Nando ganharam os gestos do
  Rocketbox por *retarget*. Créditos e preparo dos arquivos: `models/CREDITS.md`.
- **Introdução expandida (~100 s)** (`game/cutscene/`): plano geral de abertura ("Sexta-feira, 21h47"),
  conversa bem maior no jantar (o filme, as Backrooms, a creepypasta, a toalha nova do Rafa…), **gestos ao
  falar** e **risadas/aplausos** de quem escuta (sentado: pernas do clipe "sentado" + tronco do gesto), cabeças
  seguindo quem fala. No Ato C, **vários planos de câmera** (geral, por cima do ombro, contraplano, lateral) e mais
  falas (o brechó, a fita que sumiu). Duda, Caio e Bia **puxam as cadeiras**, levantam e saem em fila.
- **Queda refeita** (`game/cutscene/fall.js`): pela filmadora, você vira para filmar os amigos (a Bia acena), a luz
  do corredor pisca e o zumbido cresce; o pé enrosca na dobra do tapete, o tapete escurece e **o chão se abre** —
  você cai olhando para cima, vendo o buraco com as tábuas quebradas encolher e os amigos debruçados na borda
  gritando; depois vira de bruços no vazio (riscos de luz e lampejos de paredes amarelas) e acorda no carpete do
  Nível 0 (piscadas pesadas, lâmpadas acendendo, senta e levanta). Tudo com movimento suave (sem tremida aleatória).
- **Sem atravessar**: na casa, paredes, mesa, aparadores e **cadeiras** (que podem ser puxadas) são obstáculos
  (`game/cutscene/blocking.js`) e quem anda espera atrás de quem vai na frente (`walkPath` em `cast.js`). No jogo,
  jogador, amigos e NPCs se empurram como círculos com "massa" respeitando paredes e móveis
  (`game/crowd.js`, chamada no loop).

### Defesas novas, entidades caçando tudo, pulo, buracos e sonoplastia (novo)
- **Torretas remodeladas** (`game/building/models-defense.js`): a **metralhadora** tem tripé com sapatas, coluna
  com amortecedor, anel giratório, garfo, corpo com aletas, **3 canos que giram** antes de atirar, escudo com faixa
  de perigo, caixa de munição com fita, câmera com lente (verde varrendo / vermelha travada) e **laser de mira**;
  recua a cada tiro e acende um clarão. O **lança-chamas** tem base com faixas de perigo, **dois tanques** com cintas,
  válvulas e etiqueta "INFLAMÁVEL", **manômetro** (o ponteiro sobe com o calor), mangueira, bico cônico com anéis,
  ignitor com chama-piloto e **ponta em brasa** quando aquece.
- **Menos dano e cadência** (`TURRET` / `FLAMER` em `game/building/defenses.js`): rajadas de 3 tiros (7 de dano,
  22% de erro) e pausa de ~1,7 s; lança-chamas 20/s, superaquece em 2,4 s e esfria em 2,8 s. **Entidades com mais
  vida** (padrão 260, Clark 320, O Observado 380 — `engine/entity/kinds.js`). Torreta 220 de vida, lança-chamas 200.
- **Entidades atacam as defesas, NPCs e amigos** (`engine/entity/prey.js` + `game/prey.js`): a torreta que acerta
  uma entidade vira alvo (ela vem destruí-la); patrulhando, ela pode avistar um NPC/amigo e caçá-lo (estado
  `hunt`). O jogador tem prioridade. Depois de cada mordida ela para um instante; cansa de caçar a mesma presa.
- **Medo dos NPCs e amigos** (`game/npc/fear.js`): ao ver uma entidade eles **fogem** (para um esconderijo livre do
  nível — somem lá dentro — ou para longe) ou **lutam** (guardas/armados atiram; corajosos dão socos que atordoam).
  Feridos ganham adrenalina; se a entidade os viu entrar no armário, ela os arranca de lá. Amigos podem ser
  **levados** (saem do grupo; o HUD mostra fugindo/escondido/lutando/ferido). O Culto não foge.
- **Móveis no caminho** (`engine/entity/obstacles.js`): a entidade **contorna** (desvio lateral) ou **arrebenta** o
  móvel (pancadas, rachaduras, quebra com som e às vezes sobra madeira). Caçando, ela prefere quebrar.
- **Várias anomalias por andar/seção** (`game/level/build.js`): extras conforme `biome.danger` (0..1) e a distância do
  térreo (`maxExtraHazards`, `extraHazard`). O **Nível 0 é o mais calmo** (`danger: 0.12`, no máx. 1 extra).
- **Pulo** (Espaço — `game/player/jump.js`): caixas de colisão com `top` (muretas 1,05 m, cerca, poços, móveis)
  deixam passar quando os pés passam do topo e dá para **ficar em pé em cima** delas (`CollisionWorld.supportAt`).
- **Buracos no chão** (`game/level/holes.js`): o piso acaba num poço de concreto com a laje quebrada e um vento grave
  saindo de dentro. Tipos: **abismo** (cai ~7 s, tudo escurece… morte "QUEDA SEM FIM"), **andares abaixo** no mesmo
  nível (1–2; você se machuca) e **outro nível**. NPCs e entidades contornam; dá para pular por cima.
  `biome.holes = { count, types }` (`false` desliga).
- **Mapas maiores**: as seções dos níveis sem fim têm **1,45×** a largura/altura da grade base (`SECTION_SCALE`,
  `game/level/helpers.js`) — ~2× a área antes da costura. Loot, esconderijos e portas acompanham.
- **Sonoplastia** (`engine/audio/director.js` + `engine/audio/sfx-horror.js`, 54 sons CC0 novos do Freesound):
  ciclo **calmo → trilha de pavor (streaming) → silêncio estratégico** (o fundo cai para 25% e às vezes um som
  isolado quebra o silêncio: pancada metálica longe, ronco, sussurros, rosnado); entidade perto tira a trilha e
  afina o fundo para você ouvir os passos dela; **ela te percebe = corte seco de tudo + impacto grave + rosnado**;
  ao escapar, alívio. **Escondido** o som fica abafado (passa-baixa) com o coração batendo. Sanidade baixa traz
  enxame de sussurros e caixinha de música. Defesas com servo, bipe de trava, rajada gravada e loop do lança-chamas;
  mordidas, carne, guinchos de dor; móveis rachando/quebrando; pulo/aterrissagem; vento da queda.
- **Sustos novos** (`game/scares.js`, com orçamento: ~1 a cada 75–135 s, nunca com entidade perto, sempre depois de
  um silêncio): **rosto no escuro** (as luzes apagam e, quando voltam, ele está a 2 m), **vulto correndo** pelo
  corredor, **respiração atrás de você** (vire rápido e veja), **lanterna morrendo** com sussurros. A **morte** agora
  é silêncio total → grito + impacto + sub-grave → **zumbido no ouvido**.

### Andares: elevadores e escadas; Level Fun com salas das fotos (novo)
- **Andares no mesmo nível** (Nível 0, Escritório, Hotel, Armazém e Level Fun): cada andar é outra planta da
  mesma seção (`section.sf`; 0 = Térreo, negativos = Subsolo). Config por bioma em `biome.vertical`
  (`floors: [min, max]`, quantas escadas/elevadores, chance de quebra, tipos de elevador, estilo).
- **Escadas** (em becos): metade sobe e some num vão escuro do teto, metade desce por um buraco no piso. Só
  trocam de andar **dentro do mesmo nível**. Lances **quebrados** (degraus caídos, entulho, corrimão torto)
  não deixam passar — e o mesmo lance aparece quebrado nos dois andares. No último/primeiro andar o lance
  termina numa laje ou parede de tijolos.
- **Elevadores**: E chama (botão acende, o motor range, *ding*), as portas abrem e E de novo abre o **painel**
  para escolher o andar. Tipos: **comum**; **local** (leva ao outro elevador do par, noutro canto do MESMO
  andar); **com defeito** (visor piscando, para no andar errado e às vezes o cabo arrebenta e você cai em outro
  nível). Portas quebradas: **fora de serviço** (sem energia) e **emperradas** (meio abertas; forçando três
  vezes você se espreme e despenca no poço até o andar de baixo). Você sai pelo mesmo elevador/escada no
  andar novo; o grupo vem junto.
- **Level Fun refeito pelas fotos**: cada sala ganha um tema — **salão de confete** escuro (paredes laranja,
  fileiras de mesas com toalha de bolinhas, cubos coloridos, balão solto), **aniversário** (carpete verde,
  mesas brancas, cadeirinhas azuis, copos vermelhos, mesa de presentes, "HAPPY BIRTHDAY"), **parquinho**
  (tatame EVA de encaixe, estrutura de tubos com rede nas paredes, discos de pular, escorregador, jogo da
  velha, bolinhas pelo chão), **piscina de bolinhas** (paredes verde-água, mesas com cones espetados e bolo)
  e **salinha vazia** (mesa dobrável, cadeiras e balões vermelhos). Corredores ganham **arcos de balões**,
  trechos de **carpete vermelho com balões na parede** e bandeirinhas.
- **Piscinas de bolinhas**: piso rebaixado 0,55 m (você afunda até o joelho e anda mais devagar), milhares de
  bolinhas instanciadas, borda de espuma e passos de plástico (`level.surfaceAt` → `'balls'`). Às vezes há
  algo brilhando entre as bolinhas.
- Console: `andar <n>`, `tp escada [n]`, `tp elevador [n]`, `tp festa [tema]`; `info` mostra o andar.

### Níveis sem fim, portas de verdade, escritório novo (novo)
- **Todos os níveis de labirinto (e o Subúrbio) são praticamente infinitos**: cada nível é uma grade sem fim de
  *seções*. Nas bordas há **costuras** — corredores escuros que somem no breu; entrando fundo numa delas o jogo
  carrega a seção vizinha **na mesma posição** (rápido escurecer, sem teleporte para outro lugar). Voltar pela
  costura leva à **mesma** seção de antes (semente por coordenada). Hub, abrigos e Corredor de Emergência continuam
  finitos (`biome.finite: true` também desliga). Código: `game/level/sections.js`; saves/checkpoints/Marco guardam
  a seção.
- **Portas de verdade em lugares aleatórios** (`game/level/doors.js`): portas nas saídas de salas (levam a quartos)
  e no meio de corredores — abrem/fecham com E, abrem para longe de quem empurra, entidades e amigos abrem sozinhos
  ao chegar, e a porta fechada bloqueia a visão. Outras são **trancadas** (só chacoalham; às vezes alguém bate do
  outro lado); salas lacradas ganham uma. `biome.realDoors = { ways, locked, styles }` ajusta (0 desliga).
- **Bueiro** do Subúrbio: poço redondo com o brilho só no fundo (antes era um quadrado brilhando sob a tampa).
- **Nível 0**: papel de parede sem manchas (`scuffs: 0`, sem umidade) e **marcas de queimado** — fuligem subindo
  pela parede, às vezes com uma silhueta, tinta descascada e o carpete chamuscado (`game/decorators/burn-marks.js`).
- **Nível 4 (Escritório) refeito pelas fotos**: plano aberto com colunas quadradas e luminárias 2×4, carpete
  cinza-azulado mesclado com áreas gastas, paredes branco-gelo com rodapé escuro. Cada sala ganha um modo — baias em
  "+" com corredores, fileiras de arquivos de aço, sala de reunião com mesa de mogno, salinha de gerente, mudança
  pela metade (caixas) ou salão vazio — e nos corredores há arquivos, bebedouros, copiadoras, janelas e papel no
  chão. Props novos em `game/props/office.js`.

### Nível 0 com as cores das fotos e Clark de perna de pau (novo)
- **Cores medidas nas fotos de referência**: parede amarelo-creme puxada para o oliva (menos saturada), luz
  fluorescente menos amarela e gradação `[1.03, 1.0, 0.9]` — antes o azul era cortado demais e tudo ficava
  laranja. O **carpete** agora é bem mais escuro e marrom que a parede, como nas fotos.
- **Carpete de pelo cortado de verdade**: opção `tufted` em `carpet()` (`engine/textures/floors.js`) — campo de
  tufos (Worley com repetição perfeita), cada tufo com relevo próprio (ponta clara, vão escuro → normal map) e
  fio mesclado; manchas de pisoteio maiores via `macro`.
- **Capitão Clark bem mais lento e mancando**: patrulha ~0,6 m/s, persegue ~1,65 m/s (o jogador escapa andando;
  agachado ele alcança). A velocidade pulsa a cada passada, o corpo tomba para o lado da perna de pau e os
  passos alternam bota encharcada / "toc" da madeira (`engine/entity/limp.js`, opção `limp` em `kinds.js`,
  som `pegStep` em `engine/audio/sfx-creatures.js`).

### Avisos de entidade, paredes grossas e esconderijos (novo)
- **O monstro nunca chega "do nada"**: passos pesados posicionais (mais rápidos correndo; o Capitão Clark tem
  botas encharcadas), assobio do Clark mais alto, **pausa de ~0,85 s com rosnado** quando ele te percebe (antes de
  correr), respiração quando chega perto caçando, e uma **sombra vermelha pulsando na borda da tela** do lado de onde
  ele vem (atrás = embaixo) — `engine/entity/warnings.js` e `game/ui/threat.js`.
- **Correção**: a entidade pegava o jogador **através de paredes finas** (só checava distância). Agora precisa de
  caminho livre (`segmentBlocked`).
- **Paredes grossas**: ~22% dos trechos retos de parede interna ficam com ~0,6 m (`game/level/thick-walls.js`;
  `layout.thickWalls` muda a chance, 0 desliga). Os "mounts" e a colisão acompanham a espessura.
- **Esconderijos embutidos**: o armário/painel fica num nicho de parede engrossada (flancos + verga), com forro
  escuro por dentro; a porta some enquanto você está lá (a vista passa pelas frestas) e o olhar fica limitado ao
  vão da porta — acabou o "glitch" de ver através da parede. São posicionados antes da decoração do bioma.

### Nível 0 com a cara das fotos (novo)
- Tudo mais **amarelo-mostarda** (papel de parede, carpete, forro, névoa, luz e correção de cor em `BIOMES.lobby`).
- **Pilares grossos** (~1 m) e mais salões de pilares; mais paredes grossas (`layout.thickWalls: 0.3`).
- **Muretas** na altura da cintura com **corrimão de madeira** dentro das salas (a visão passa por cima; as
  entidades contornam) e **salas com poços no chão** (4 buracos por célula, passarelas entre eles) —
  `biome.features = { halfWalls, pits }`, código em `game/level/features.js`.
- **Placa "STOP" espelhada** no meio de uma sala, **tomadas** baixas nas paredes e **grelhas** no forro
  (`game/decorators/lobby-extras.js`).
- **Túneis baixos** agora atravessam uma parede grossa (~1 m): duto com nervuras por dentro, moldura com rebites
  nas duas faces e a grade arrancada encostada ao lado. Antes a "luva" saía da parede fina como uma caixa e
  brigava com a parede (z-fighting).

### Introdução: o jantar (game/cutscene/)
*(versão anterior — ver "Introdução maior…" acima; agora ~100 s)*
~50 s: **Espaço pula, Esc pausa** (a pausa congela a cena e volta de onde parou; o botão "Pular introdução" da
pausa também pula). Casa remodelada: mesa com toalha caindo em dobras, louça com borda, fatias de lasanha em
camadas, travessa gratinada já servida, salada, pães, taças/copos com vinho, suco, refrigerante e água, garrafa
com rótulo, castiçais acesos, cadeiras de ripas, aparador com flores/fruteira/porta-retrato, janela de verdade
(vão, caixilho, peitoril, noite lá fora com lua e vizinhos), cortinas de veludo com pregas e abraçadeiras, e o
tapete persa com franjas, uma dobra e a ponta levantada. **Ato A** — visão do Nando à cabeceira jantando com 6 amigos (Bia, Caio,
Duda, Rafa, Lia, Tiago), com legendas. **B** — ele se levanta: "Alguns minutos depois…". **C** — volta de
**traje de proteção e filmadora VHS** para o filme caseiro de terror; os amigos reagem ("MANEIRO!"). **D** — vai
testar a luz no corredor com Bia, Caio e Duda (visão pela filmadora, REC), tropeça no tapete, cai pelo chão e
acorda no Nível 0 — e **os 3 amigos caem do teto logo em seguida**. Falas em `game/cutscene/script.js`.

### Grupo: amigos que caíram com você (game/party/)
- Os 3 amigos **seguem você** em formação (pathfinding pela grade, correm se ficarem para trás, reaparecem
  atrás de você se ficarem muito longe) e chegam junto em cada nível (caindo do teto quando você cai).
- **Q** troca o personagem controlado: você assume o corpo/lugar do amigo e ele assume o seu (o HUD no canto
  superior esquerdo mostra quem você controla). **H** = todos seguem / esperam. **E** num amigo abre a conversa
  (seguir, esperar, assumir o controle, perguntar como está). Console: `controlar <nome>`, `grupo seguir|esperar`.
- Os status (bateria, sanidade, energia) e a mochila são do grupo (compartilhados).
- **Modelos (abertos):** humanos do **Microsoft Rocketbox (MIT)** com animações de captura de movimento, e
  **Michelle** + avatar **Ready Player Me** dos exemplos do three.js. Os dois últimos usam as animações do Xbot
  e os gestos do Rocketbox via *retarget* no espaço do mundo (`retarget()` em `game/models.js`). Créditos:
  `models/CREDITS.md`.

### Câmera e visual
- **Sem câmera (padrão ao começar)**: visão limpa (quase sem granulação/vinheta, sem efeito de fita).
- **Câmera ligada (V)**: **moldura do visor** (cantos, mira, bateria, STBY) + leve efeito de fita;
  **gravando (R)**: efeito VHS completo e **● REC**.
- Luminárias e lâmpadas de props limitadas (`EMISSIVE_MAX` em `game/level/helpers.js`) e bloom mais suave: nada
  "estoura" mais. **Lanterna** ~2,4× mais forte, alcance 36 m e facho mais largo.
- Nível 0: papel de parede **limpo** (sem escorridos/umidade) e **carpete em laçadas** (fileiras finas + fibras
  mescladas, opção `loopPile` em `engine/textures/floors.js`).
- **Opção "Reduzir efeitos visuais das entidades"** (menu e pausa, **ligada por padrão**): suaviza estática,
  interferência e o piscar da lanterna perto de entidades (`game/settings.js`, salvo no navegador).

### Conversa estilo RuneScape (game/ui/dialogue.js)
Painel de pergaminho com o **retrato 3D** de quem fala (renderizado da própria cena — `game/ui/portrait.js`),
nome em dourado e barra "clique para continuar"; depois **"SELECIONE UMA OPÇÃO"** com 4 opções por página +
**[Mais.]**; a fala escolhida aparece com o **seu** retrato à direita antes da resposta.

### Construção, energia e móveis
- **Modo criativo: construir não gasta recursos** (e dá para construir até nos abrigos; só o Hub não).
- Menu novo na **lateral direita** (não cobre medidores/mira/avisos), com **categorias** — Estrutura, Defesa,
  Móveis, Energia — descrição da peça e recursos que faltam em vermelho.
- Peças novas: **Cama** (E: dormir, recupera sanidade/energia; não com entidade por perto), **Rádio** (E liga;
  chia e capta vozes; precisa de energia), **Carregador a manivela** e **Bicicleta geradora** (E gera carga;
  a bicicleta gera mais, mas cansa e faz barulho), **Bateria** (guarda 100, LEDs mostram a carga),
  **Lâmpada** (pendurada no teto, acende com energia, E liga/desliga) e **Cabo de rede**.
- **Rede elétrica**: peças de energia em células vizinhas formam uma rede (cabos ligam as distantes); geradores
  carregam as baterias da rede, lâmpadas e rádio consomem (`game/building/power.js`).
- **Móveis destrutíveis**: E em sofás, mesas, cadeiras, estantes, TVs… → "Desmontar" → madeira/sucata/peças
  (móveis gigantes rendem mais). Ficam desmontados no save (`game/furniture/breakable.js`).

### Salas de todos os tamanhos (engine/rooms.js)
Minúsculas, pequenas, médias, grandes, **enormes** e **salões-corredor**; com saídas herdadas do labirinto,
**uma porta**, **2–3 portas**, **muitas aberturas** ou **lacradas** (sem saída: só por noclip, nada nasce lá).
Depois de fechar bordas, uma passada religa o resto do nível. Ajuste por bioma: `layout.opts.roomKinds`,
`roomExits`, `roomBoost`.

### Console com autocompletar (estilo Minecraft)
Enquanto digita, a linha acima do campo mostra as opções do comando/argumento atual e o uso do comando. **Tab**
completa o prefixo comum e depois percorre as opções (Shift+Tab volta): níveis, itens, entidades, facções,
papéis, móveis, eventos, sons, amigos… (`game/creative/complete.js`).

### Correção
- Guardas da M.E.G. (modelo Soldier) andavam de costas: o arquivo olha para −Z; agora é girado ao carregar.

### Câmera: fotos, vídeos, diário e venda
- Com a câmera ligada, **clique** fotografa e **R** grava vídeo. Cada gravação guarda uma miniatura, o nível e
  os "assuntos" enquadrados com nota de 1 a 3 estrelas (tamanho na tela, centro do quadro, luz/lanterna, sem parede no meio).
- Assuntos filmáveis: **entidades** (Capitão Clark, O Observado, Mariposa, O Ouvinte, Isso não é a lua, Os
  Convidados, O Perseguidor, A Sombra), **situações** (perseguição, apagão, lâmpadas piscando, anomalia/noclip,
  alucinação, briga entre grupos, tiroteio, morte, ritual do Culto, comunidade) e **grupos**.
- O **diário** ganhou abas: *Entidades* (anotações liberadas em 3 estágios: 1ª, 3ª e 6ª documentação),
  *Gravações* (galeria) e *Grupos*; *Lugares* mostra o que já foi observado em cada nível.
- **Vender**: converse com comerciantes/guardas/membros que negociam → aba *Gravações*. Cada grupo paga
  diferente (M.E.G. paga mais por entidades, B.N.T.G. por situações…). A primeira vez que algo é documentado
  vale ~1,8×. Vender imagens de um grupo aos inimigos dele irrita esse grupo.

### Comunidades e facções
- Grupos: **M.E.G.** (armados, protegem), **B.N.T.G.** (comerciantes), **Os Errantes** (nômades),
  **Culto da Lâmpada** (veneram as entidades e não fogem delas), **Saqueadores do Cano** (gangue armada),
  **Seguidores de Jerry** (convertidos pela arara-azul; ver acima) e **Sem grupo** (neutros para todos).
- Cada andar pode ser **dominado** por um grupo, que monta um acampamento (luz, sacos de dormir, placa,
  murmúrio de vozes) com 4–8 membros: guardas, comerciantes, trabalhadores, sentados, patrulhas, ritual.
  Grupos rivais mandam patrulhas; independentes andam sozinhos.
- **Inimizades**: membros de grupos hostis brigam ao se ver (soco ou tiro), fogem de entidades (ou atiram
  nelas), morrem e largam itens. Baixas enfraquecem o domínio — um grupo pode **tomar o andar** de outro.
  Com o tempo, a disputa continua em outros andares (rumores aparecem no diário).
- **Reputação** com cada grupo (hostil → aliado) muda preços, falas e se eles te atacam. Sobe com trocas,
  presentes, missões e vendas; desce com provocação, roubo e filmagem de rituais. **Amizade individual**
  com cada NPC (presentes).
- **Trocas**: escambo, comprar e vender itens por **créditos (cr)** e vender gravações. Itens novos: *Fita VHS*.

### Móveis aleatórios
Salas recebem móveis num dos modos: **normal** (sala de estar, mesa de jantar), **pile** (amontoado torto),
**showroom** (sofás soltos e fios no chão), **lonely** (poltrona virada para o canto), **giant** (mesa e cadeiras
gigantes — dá para passar por baixo), **crammed** (sala lotada de sofás listrados), **wall** (sofá atravessando
a parede, cadeira cravada na parede, sofá no teto, poltrona flutuando) e **scattered** (cadeiras tombadas).
Corredores ganham "erros" isolados. Quanto/qual por bioma: `game/furniture/config.js`.

### Sons gravados (CC0)
127 arquivos em `sounds/` (prévias do Freesound sob **Creative Commons 0**, créditos em `sounds/CREDITS.md`):
gritos, sussurros, rosnados, respiração, sustos, stingers, drones/trilhas de suspense, sirene, zumbido e
"tique" de lâmpadas fluorescentes piscando, lâmpada estourando, portas, batidas, coração, estática, metal,
risadas, choro, murmúrio de multidão, obturador, fita, moedas, tiros e socos. Se um arquivo faltar, o jogo usa
o som sintetizado antigo. Para trocar um som: ponha o arquivo em `sounds/` e edite a chave em `sounds/manifest.json`.

### Save / load (4 slots)
`F5` salva, `F9` carrega (ou pela pausa / menu principal / tela de morte). Salva nível (semente + posição),
status, mochila, missões, bases construídas e Marco, mortes/deformações, dinheiro, facções, gravações com
miniaturas, diário e modo criativo. Fica no `localStorage` do navegador.

### Modo criativo / depuração
Marque **Modo criativo** no menu ou digite `criativo` no console. As anomalias seguem suas patrulhas e ignoram o jogador. O modo também oferece invulnerabilidade, compras grátis, **construção sem recursos**, +500 cr e 23 fitas.

Abra o console com **'** ou **F1**. Use ↑/↓ para o histórico e **Tab** para completar comandos.

| Comando | O que faz |
| --- | --- |
| `ajuda [cmd]` | lista/explica comandos |
| `tp <nivel>` · `tp <x> <z>` · `tp entidade [n]` · `tp npc [n]` · `tp acampamento` · `tp movel [n\|modo]` | teleportes |
| `niveis` · `itens` · `sons` · `faccoes` · `info` | listas e estado (posição, semente, entidades, NPCs, domínio) |
| `spawn entidade <sombra\|clark\|observado\|mariposa\|ouvinte\|lua\|convidado\|cacador> [n]` | cria entidades |
| `spawn npc <facção> [guard\|trader\|worker\|sitter\|patrol\|ritual] [n]` | cria NPCs de facção |
| `jerry aqui` · `jerry domar` · `jerry controlar` · `jerry voltar` | cria Jerry, domestica, assume o voo e retorna ao jogador |
| `spawn item <id> [n]` · `dar <id> [n]` | itens no chão / na mochila |
| `spawn movel <normal\|pile\|showroom\|lonely\|giant\|crammed\|wall\|scattered>` | móveis na sua frente |
| `deus` · `noclip` · `velocidade <x>` · `congelar` · `invisivel` · `gratis` · `tempo <x>` | trapaças/depuração |
| `matar entidades\|npcs\|todos\|perto` · `ferir [dano]` | remove/fere |
| `luz on\|off\|pisca\|apagao [s]\|queimar` · `evento <nome>` | luzes e sustos |
| `status cheio` · `status sanidade 0.2` | status do jogador |
| `dinheiro +100` · `rep <facção> <v>` · `relacao <a> <b> <v>` · `dominar <facção\|livre> [nivel]` | economia/facções |
| `regen [semente]` · `salvar <1-4>` · `carregar <1-4>` | nível e saves |
| `andar <n>` · `tp escada [n]` · `tp elevador [n]` · `tp festa [tema]` | andares, escadas/elevadores do andar, salas do Level Fun |
| `som <chave>` · `documentar` · `colisao` · `fps` | testes de som, diário completo, caixas de colisão, fps |
| `controlar <nome>` · `grupo seguir\|esperar` | grupo de amigos |
| `recrutar` · `amizade [valor]` | recruta na hora / mostra ou define a amizade com o NPC mais perto |
| `jerry [aqui\|voando\|domar\|seguir\|soltar\|sumir\|info]` | Jerry (Entidade 7) |

No console do navegador: `__backrooms.cmd('tp hotel')`, `__backrooms.step(60)`, `__backrooms.game`.

## Modelos 3D

Carregados por `game/models.js` antes de liberar o botão "Entrar" (se algum falhar, usa o procedural antigo):
jogador (`etb_animated…glb`), Capitão Clark, "Isso não é a lua", recorte de papelão, Água de Amêndoas
(pasta `models/`) e, via CDN do three.js, `Xbot.glb` (entidades esticadas e fonte de andar/correr da Michelle e
do avatar RPM; reserva dos NPCs). Para jogar offline, salve-o em `models/` e troque a URL em `SOURCES`.

**Humanos (Rocketbox, MIT)** em `models/rocketbox/<Nome>/`: FBX com esqueleto Biped (`Bip01_*`, traduzido para
os nomes curtos do jogo por `shortBone()`), texturas WebP e os pacotes de animação `anims_m.json` / `anims_f.json`
(clipes compactados; `loadRocketboxClips()`; gestos sentados são montados com `composeClip()`). Chave do modelo:
`'rb:<Nome>'`. Para **adicionar um avatar**: baixe `Assets/Avatars/<grupo>/<Nome>/Export/<Nome>.fbx` e as texturas
`*_color*` / `*_normal*` do repositório, converta os TGA para WebP com o mesmo nome na pasta do FBX e acrescente
`['<Nome>', 'm' ou 'f']` em `ROCKETBOX`. Para usá-lo em NPCs, ponha `'rb:<Nome>'` em `AVATARS` (`game/npc/data.js`).

**Jerry**: agora é **100% procedural** (`game/jerry/bird.js` + `bird-parts.js`). Os arquivos antigos
`models/jerry_macaw.glb` / `jerry_flying.glb` continuam na pasta, mas não são mais carregados.

Amigos: `FRIENDS` (`game/party/friends.js`) diz o modelo de cada um (`michelle`, `rpm`, `rb:<Nome>`).
Novo modelo de amigo não-Rocketbox: entrada em `SOURCES` (`clipsFrom: 'xbot'` se não tiver andar/correr,
`gesturesFrom` + `gestures` para ganhar os gestos do Rocketbox). Créditos em `models/CREDITS.md`.

## Mapa de arquivos

### Raiz
| Arquivo | Conteúdo |
| --- | --- |
| `index.html` | telas (menu, pausa, game over), HUD, console, slots, importmap do Three.js |
| `style.css` | todo o visual da interface (HUD, janelas, console, slots, diário, loja) |
| `main.js` | ponto de entrada: só liga os módulos de `core/` e expõe `window.__backrooms` |
| `sounds/` | sons CC0 + `manifest.json` (chave → arquivos) + `CREDITS.md` |
| `models/` | modelos glTF/FBX (jogador, Capitão Clark, lua, recorte, Água de Amêndoas, amigos) + `CREDITS.md`; `rocketbox/` = humanos realistas e animações |
| `.claude/devserver.py` | servidor estático de desenvolvimento |
| `tools/jerry-viewer.html` | visualizador do Jerry isolado (abrir pelo servidor de dev: `/tools/jerry-viewer.html?view=side`) |
| `tools/voices/gen_jerry_voices.py` | gera as vozes do Jerry, dos Seguidores e dos amigos (falas de `game/jerry/data.js`) |
| `tools/voices/gen_intro_voices.py` | gera as vozes da introdução (Kokoro + Piper) a partir de `game/cutscene/script.js` |

### `core/` — orquestração (antigo `main.js`)
| Arquivo | Conteúdo |
| --- | --- |
| `renderer.js` | renderer WebGL, cena, câmera, pivô do mouse, luz ambiente + lanterna, presets de qualidade |
| `context.js` | cria o objeto `game` e todos os sistemas (mundo, jogador, UI, economia, facções, câmera, criativo, saves) |
| `runtime.js` | estado mutável do app (estado atual, tempos, teclas, alvo de interação) |
| `flow.js` | estados: novo jogo, carregar save, pausa, menu, descanso, liga/desliga câmera |
| `loop.js` | loop por frame: jogador, entidades, interferência, luzes, comunidades, gravação, HUD, miniaturas |
| `input.js` | teclado e mouse (foto, gravação, zoom, construção, F5/F9, console) |
| `death.js` | morte, tela de sinal perdido, ser "lembrado" (renascer) |
| `interact.js` | mira/interação (E), coletar itens/notas, recompensas de sobreviventes |
| `menu.js` | botões das telas, carregamento dos modelos e boot do menu |

### `engine/` — motor genérico (não sabe nada de biomas)
| Arquivo | Conteúdo |
| --- | --- |
| `mixin.js` | `applyMixins()` — junta classes parciais numa classe |
| `maze.js` | grades, labirintos, BFS/caminhos, colisão AABB (`CollisionWorld`), espessura por aresta (`edgeThickness`) |
| `rooms.js` | **salas de todos os tamanhos** (minúscula → enorme, salão-corredor) e saídas (uma, várias, lacrada) + religar o nível |
| `postprocessing.js` | bloom + ACES + shader found footage (VHS com intensidade 0..1, glitch, sanidade, dano) |
| `textures/util.js` | RNG, canvas, ruído (TileNoise/FBM), normal map, montagem PBR |
| `textures/walls.js` | papel de parede, tijolo, azulejo, livros, pintura |
| `textures/floors.js` | carpete, concreto, metal/grade, madeira, asfalto |
| `textures/ceiling.js` | forro do teto e posição dos painéis de luz |
| `textures/surface.js` | `createSurface(kind…)` — escolhe o gerador |
| `textures/decals.js` | texturas avulsas: painel de luz, cookie da lanterna, portas, placas, marcas, papel, telas, prédios, água |
| `textures/index.js` | reexporta tudo |
| `audio/engine.js` | núcleo do áudio: contexto, mixagem, reverb, utilitários de síntese (aplica os mixins) |
| `audio/beds.js` | camadas contínuas: zumbido, drone de tensão, estática, coração |
| `audio/spatial.js` | ouvinte 3D, emissores posicionais, loops posicionais |
| `audio/ambience.js` | ambientes sintetizados por bioma (camadas) |
| `audio/sfx-world.js` | passos, lanterna, luzes, portas, noclip, água, elevador, energia, rádio |
| `audio/sfx-creatures.js` | sussurros, passos fantasmas, vozes de entidades, susto, respiração, assobio |
| `audio/sfx-ui.js` | pegar/beber/comer, cliques, teclado, descanso, lembrança |
| `audio/sfx-build.js` | construção, quebra, tiros e lança-chamas das defesas |
| `audio/sfx-lifts.js` | elevador (botão, motor da viagem, rangido) e escada (passos, entulho) |
| `audio/samples.js` | carrega `sounds/manifest.json`, `playSample()` e `sampleLoop()` |
| `audio/sampled.js` | **troca sintetizado → gravado** (mapa método → chave) + sons novos (câmera, moedas, gritos, multidão…) |
| `audio/sfx-horror.js` | sons gravados novos: pulo/queda, defesas, ataques, móveis, sustos, zumbido; **trilhas por streaming** (`stream_*`) |
| `audio/director.js` | **diretor de sonoplastia**: barramentos duck/abafador, ciclo trilha → silêncio, corte ao ser notado, susto da morte |
| `entity/kinds.js` | predefinições das entidades (velocidade, visão, audição, aparência) |
| `entity/stalker.js` | classe `Stalker`: estado, `update()`, ciclo de vida |
| `entity/senses.js` | visão em cone, luz, audição, "ser observado", medidor de alerta |
| `entity/brain.js` | decisão patrulha/investigar/perseguir, acordar, dano, dispersar |
| `entity/navigation.js` | metas, ruídos, patrulha, realocação, seguir caminho |
| `entity/animation.js` | animação (glTF/procedural/partículas) e o bote |
| `entity/body.js` | silhueta procedural de reserva |
| `entity/warnings.js` | **avisos**: passos posicionais, rosnado ao chegar perto caçando |
| `entity/limp.js` | andar mancando (perna de pau do Clark): velocidade pulsante, balanço e passos alternados |
| `entity/prey.js` | **caça a outros alvos**: NPCs, amigos e torretas (estado `hunt`, mordida, pausa, desistência) |
| `entity/obstacles.js` | **móvel no caminho**: contorna (desvio lateral) ou arrebenta |

### `game/` — regras e conteúdo
| Arquivo | Conteúdo |
| --- | --- |
| `biomes.js` | registro de biomas (dados): layout, superfícies, luz, névoa, ambiente, perigos, loot, portais, NPCs, eventos |
| `world.js` | carrega/descarrega níveis e transições (portas, noclip, Nível !, **troca de andar** `changeFloor`, **warp** no mesmo andar); trilha de fundo |
| `flags.js` | progresso da partida (códigos, lugares, loot pego, notas, dicas, upgrades) |
| `items.js` | catálogo de itens, inventário, modelos dos coletáveis (junta os itens de `gear/items.js`) |
| `gear/items.js` | **itens novos**: pedra/ferro/cobre, isqueiro, fósforos, barra de cereais, corda, armas (`weapon`), sinalizador, molotov, munição; preços e **receitas** (`RECIPES`) |
| `gear/gear.js` | `GearSystem` (`game.gear`): arma na mão (X), isqueiro/fósforo na mão esquerda (L), luz da chama, save |
| `gear/combat.js` | golpe corpo a corpo (arco, dano, atordoar, empurrão) e tiro do revólver; animação da arma na mão |
| `gear/throw.js` | sinalizador e molotov (arco, quique, fogo, distração) e **descer pela corda** nos buracos |
| `gear/models.js` · `gear/fire.js` | modelos 3D das armas/itens (mão e chão) e chama genérica (sprites + luz tremendo) |
| `economy.js` | créditos e preços de compra/venda |
| `quests.js` | missões opcionais |
| `events.js` | eventos de susto (luzes em cadeia, passos, portas, gritos ao longe, risadas, choro, metal…) |
| `scares.js` | **jumpscares** com orçamento: rosto no escuro, vulto correndo, respiração atrás, lanterna morrendo |
| `prey.js` | lista de presas das entidades (NPCs, amigos, defesas) e como cada uma leva dano |
| `crowd.js` | **ninguém atravessa ninguém**: jogador, amigos e NPCs se empurram (círculos com massa) respeitando paredes |
| `lore.js` | textos: dicas, notas, rádios, nomes, saudações |
| `models.js` | carregamento/clonagem de glTF/FBX, animações e **retarget** de clipes entre esqueletos |
| `settings.js` | preferências do jogador (ex.: reduzir efeitos visuais das entidades) no localStorage |
| `stealth.js` | esconderijos embutidos em nicho (porta some por dentro), túneis, passagens secretas, noclip no chão |
| `cutscene/index.js` | introdução: abertura, jantar (visão do Nando), traje/filmadora, saída; despertar no Nível 0 |
| `cutscene/script.js` | **roteiro**: tempos dos atos, falas com gesto (`LINES`), reações (`REACTIONS`), olhares |
| `cutscene/shots.js` | **planos de câmera** em 3ª pessoa (posição, movimento, para onde/quem olha) |
| `cutscene/voices.js` | **vozes da introdução** (`IntroVoices`): carrega `sounds/voices/intro/`, toca por fala (`voiceKey`), filtro de filmadora, pausa |
| `cutscene/fall.js` | Ato D: corredor pela filmadora, luz piscando, tropeço, **chão se abrindo**, queda, vazio |
| `cutscene/blocking.js` | obstáculos da casa (paredes, mesa, aparadores, cadeiras móveis) e `pushOut()` |
| `cutscene/house.js` | a casa: paredes, corredor, luzes, lugares (`SEATS`), cadeiras soltas, tapete (`RUG`); monta os arquivos abaixo |
| `cutscene/kit.js` | ferramentas de modelagem da casa (torno, lote mesclado, malhas transparentes) |
| `cutscene/tableware.js` | mesa posta: pratos, comida, talheres, copos/taças com líquido, travessa, pães, salada, velas |
| `cutscene/furniture.js` | mesa com toalha, cadeiras, aparador (flores, fruteira, porta-retrato), luminária pendente |
| `cutscene/window-rug.js` | janela (vão, caixilho, vista noturna), cortinas com pregas, tapete persa torto |
| `cutscene/textures.js` | texturas em canvas da casa (toalha, gratinado, tapete, noite, rótulo, foto, palha) |
| `cutscene/cast.js` | poses genéricas (sentar à mesa/no chão, olhar suave), **andar sem atravessar** (`walkPath`), filmadora |
| `party/friends.js` | protagonista + 6 amigos (nome, modelo, cor, quem cai junto) e `ensureRig()` |
| `party/companion.js` | um amigo com IA: liga medo → esconder junto → seguir; desvio das entidades, agachar, cair do teto, diálogo |
| `party/follow.js` | **seguir pelo rastro** (`Trail`): portas, túneis agachado, pulos, atalhos, destravar, alcançar você |
| `party/hide.js` | **esconder junto com você**: escolhe esconderijo perto, entra, sai depois de você; sem vaga, agacha |
| `party/party.js` | `PartySystem`: grupo no nível, trocar controle (Q), ordens (H), recrutados (`add`/`remove`), lealdade, HUD, save |
| `party/recruit.js` | **recrutamento**: chance (lealdade × amizade × reputação), custo com a facção, NPC → companheiro e volta (`spawnPersonNPC`) |
| `jerry/data.js` | **Jerry (Entidade 7)**: níveis-casa, chances, tempos e falas |
| `jerry/model.js` | poleiro procedural (base torneada, argolas, galho com casca, pote) + monta o pássaro; `PERCH_BIRD_Y` |
| `jerry/bird.js` | **o Jerry**: corpo (perfil + `surf()` na superfície), cabeça, bico/mandíbula, olhos, cauda, patas; `animate()` (voo, fala, piscar) |
| `jerry/bird-fluff.js` | penugem do Jerry: cascas de fios em volta do corpo/cabeça (`addFluff`) |
| `jerry/voice.js` | vozes do Jerry, Seguidores e amigos (`JerryVoices`, `speak`, `followerVoice`): `sounds/voices/jerry/` |
| `jerry/bird-wing.js` | asas do Jerry: aberta de penas (voo) e dobrada (superfície pintada sobre o flanco, pousado) |
| `jerry/bird-parts.js` | texturas de pena/plumagem/casca, `sweep()` (tubo de seção variável), tiras de pena, materiais |
| `jerry/jerry.js` | Jerry no nível: poleiro, voo, pousar no ombro (conversão), encarar = ele vem até você, seguir domado |
| `jerry/system.js` | `JerrySystem` (`game.jerry`): domado/seguindo, conversões, captura pelos Seguidores, aparição de no-clip, save |
| `jerry/dialogue.js` | conversa com Jerry (domar, tocar, afastar-se, falar mal; domado: carinho, seguir, no-clip) e com os Seguidores |
| `jerry/shrine.js` | **Sala do Jerry** e capelas (poleiro, velas azuis, oferendas, panfletos, cântico, Seguidores) |
| `remembrance.js` | morte → lembrança (itens esquecidos, deformações) |
| `sound-map.js` | trilha gravada de fundo por bioma |
| `level/build.js` | `buildLevel()`: grade → texturas → paredes → luzes → decoração → comunidades → esconderijos → **móveis** → loot → NPCs → entidades |
| `level/level.js` | classe `Level`: piso, luz por ponto, portais, flicker/apagões, update, descarte |
| `level/helpers.js` | constantes e utilitários da geração (UV, parede instável, layouts, luminárias, `tameEmissive`) |
| `level/thick-walls.js` | **paredes grossas**: escolhe trechos de parede e engrossa (`maze.thick`) |
| `level/sections.js` | **níveis sem fim**: seções, costuras nas bordas, gatilho e deslocamento para a seção vizinha; **andar** `sf` da seção |
| `level/floors.js` | **andares**: nomes (Térreo, 3º andar, Subsolo 2), planeja escadas/elevadores com ligações estáveis entre andares e quebras, ponto de chegada |
| `level/lifts.js` | **escadas e elevadores**: constrói, interações (painel de andares, local, defeituoso, fora de serviço, emperrado), portas |
| `level/doors.js` | **portas de verdade**: vãos com porta (abrem/fecham), portas trancadas, entidades abrindo |
| `level/features.js` | **muretas** com corrimão, **salas com poços** no chão, parede grossa dos túneis (`biome.features`) |
| `level/holes.js` | **buracos no chão**: abismo (morte), andares abaixo, outro nível; aterrissagem segura (`safeLanding`) |
| `decorators/burn-marks.js` | marcas de queimado (fuligem na parede, silhueta, carpete chamuscado) |
| `decorators/lobby-extras.js` | Nível 0: placa STOP espelhada, tomadas, grelhas do forro |
| `decorators/<bioma>.js` | props e mecânicas próprias de cada bioma (um arquivo por bioma; `shared.js` = utilitários) |
| `decorators/fun.js` | Level Fun: terreno das piscinas de bolinhas, corredores (arco de balões, carpete vermelho, bandeirinhas) |
| `decorators/fun-rooms.js` | Level Fun: **tema de cada sala** (festa, aniversário, parquinho, piscina, salinha) e pele de parede/piso |
| `props/core.js` | geometrias unitárias, `xf()`, `PropBatch` (mescla por material; `tag` → faixas de vértices por objeto), materiais de props |
| `props/furnishings.js` | caixas, estantes, mesas, carros, macas, geradores, barricadas, rádios… |
| `props/surfaces.js` | decalques, quadros, material do vazio, janelas |
| `props/portals.js` | portas, ralos, alçapões, bueiros, elevadores (portais antigos do Hotel) |
| `props/lifts.js` | modelo do **elevador** (portas, painel, visor, quebrado) e do **poço de escada** (lance que sobe/desce, entulho) |
| `props/party.js` | festa: materiais, mesas compridas, cadeirinhas, cubos, copos, cones, bolo, mesa dobrável, bandeirinhas, cachos e arco de balões |
| `props/party-textures.js` | texturas da festa: toalha de bolinhas, tatame EVA, carpete de confete, paredes pintadas, rede, jogo da velha, letreiro, bolinhas |
| `props/playground.js` | parquinho: estrutura de tubos com rede, discos de pular, escorregador, blocos, **piscina de bolinhas** (instâncias) |
| `props/office.js` | mobília de escritório: cadeira giratória, arquivo de aço, estação com CRT, mesa de reunião, copiadora, bebedouro, caixas, papel |
| `furniture/config.js` | **quanto e como mobiliar cada bioma** (pesos dos modos) |
| `furniture/models.js` | sofá (clássico, chesterfield, moderno, reclinável), poltrona, cadeiras, banqueta, mesas, TV de tubo, abajur, cômoda, estante, caixa, colchão |
| `furniture/materials.js` | tecidos, couro, listrado, floral, madeiras; paletas por bioma |
| `furniture/layouts.js` | modos de arrumação (normal, pile, showroom, lonely, giant, crammed, wall, scattered) e "erros" de corredor |
| `furniture/index.js` | `furnishLevel()` (geração) e `spawnFurniture()` (console) |
| `furniture/breakable.js` | **móveis destrutíveis**: nome/rendimento por modelo, "Desmontar" (E), persistência |
| `factions/data.js` | **dados das facções**: nomes, cores, aparência, armas, falas, relações, domínio inicial, estoque |
| `factions/state.js` | reputação, posturas (aliado/neutro/inimigo), relações, domínio dos andares e simulação de disputas, amizade com NPCs, pessoas conhecidas, destino dos recrutados/convertidos (`fates`) |
| `factions/friendship.js` | **amizade**: faixas (inimigo … melhor amigo), chave estável das pessoas, "Bater papo", registro de quem você conheceu |
| `factions/community.js` | povoa o andar: acampamento do dono, patrulhas rivais, independentes |
| `factions/behavior.js` | IA dos membros: fugir/atirar em entidades, brigas, **aliados te defendem**, perseguir o jogador hostil (Seguidores de Jerry: capturar), panfletos, rotina, mortes |
| `factions/dialogue.js` | conversa com membros: negociar, andar, papo, **chamar para o grupo**, presentear, trabalho, provocar, roubar, perguntar sobre Jerry |
| `npc/npc.js` | classe `NPC`: movimento, animação, gancho `controller` (IA de facção) |
| `npc/model.js` | modelos dos NPCs (avatar Rocketbox sorteado + acessório da facção; reserva: Xbot tingido ou procedural) |
| `npc/dialogue.js` | diálogos clássicos (guarda, comerciante, capitão, sobrevivente, desaparecido) |
| `npc/trade.js` · `npc/data.js` | ofertas de escambo; constantes; **avatares por tipo/facção** (`AVATARS`) |
| `npc/fear.js` | **medo** de NPCs e amigos: fugir contornando a entidade (para esconderijo/longe), lutar se encurralado ou sob ordem, sair quando acalma; `cellPoint()` |
| `camera/footage.js` | **foto/vídeo**, valor, venda, bestiário, miniaturas, zoom, HUD do REC |
| `camera/subjects.js` | o que está no quadro e com que qualidade |
| `camera/bestiary.js` | textos do diário de entidades/situações/grupos e valores base |
| `creative/creative.js` | modo criativo: bandeiras (deus, noclip…), console, caixas de colisão, fps |
| `creative/commands.js` | **todos os comandos do console** (adicione novos aqui) |
| `creative/complete.js` | **autocompletar** (Tab) e sugestões de argumentos por comando (`ARGS`) |
| `save/save.js` | 4 slots no `localStorage` + tela de slots |
| `save/serialize.js` | o que é salvo/restaurado |
| `building/system.js` | modo construção, base salva por nível, menu lateral com categorias, criativo sem custo |
| `building/data.js` | **catálogo de peças** (categoria, custo, camada, energia, descrição) |
| `building/placement.js` · `pieces.js` · `defenses.js` · `resources.js` | encaixe/validação, modelos e dano das peças, torretas/lança-chamas, montes de recursos |
| `building/models-extra.js` | modelos de cama, rádio, manivela, bicicleta geradora, bateria, lâmpada e cabo |
| `building/models-defense.js` | **modelos detalhados** da metralhadora (canos giratórios, laser) e do lança-chamas (tanques, manômetro) |
| `building/models-craft.js` | modelos de muro/piso de pedra, barricada, portão de ferro, parede blindada, estacas, alarme, fogueira, forja, bancada, gerador, holofote |
| `building/crafting.js` | funções dessas peças: fogo e lenha, forja (fundir ferro), bancada (receitas), gerador a combustível, holofote, estacas, alarme |
| `building/power.js` | **rede elétrica** (geradores → baterias → lâmpadas/rádio) e interações dessas peças |
| `player/player.js` | controle em 1ª pessoa, movimento, pisos, ruído |
| `player/body.js` · `stealth.js` · `survival.js` | corpo/3ª pessoa e troca de personagem (`setChar`); esconderijos/queda; lanterna e sobrevivência |
| `player/jump.js` | **pulo** (gravidade, subir em caixas com `top`) e **queda em buraco** (abismo/andar/nível) |
| `ui/ui.js` | classe `UI` (aplica os mixins), utilitários `esc/para` |
| `ui/hud.js` | medidores, créditos, alerta, prompt, toast, **legendas** (`subtitle`), título |
| `ui/trade.js` | loja: trocas, comprar, vender, gravações |
| `ui/journal.js` | diário: missões, arquivos, dicas, lugares, entidades, gravações, grupos |
| `ui/dialogue.js` | **conversa estilo RuneScape** (fala → opções paginadas → sua fala) |
| `ui/portrait.js` | retrato 3D (chathead) de NPCs, amigos e do personagem que você controla |
| `ui/threat.js` | **aviso visual**: sombra pulsando na borda da tela do lado da entidade |
| `ui/inventory.js` · `panels.js` · `input.js` | mochila; quadro/rádio/nota/teclado; cliques e teclas das janelas |

## Receitas rápidas

- **Andares num bioma**: `vertical: { floors: [min, max], stairs, elevators, brokenStairs, brokenLifts, lifts: { floors, local, faulty }, style }`
  em `BIOMES` (só biomas sem fim; estilos do elevador em `LIFT_STYLES`, `game/props/lifts.js`).
- **Novo tema de sala do Level Fun**: função em `THEMES` + pele em `SKINS` + peso em `THEMES_BIG/THEMES_SMALL`
  (`game/decorators/fun-rooms.js`).
- **Novo bioma**: entrada em `BIOMES` (`game/biomes.js`) + decorador em `game/decorators/<bioma>.js` (exporte no `index.js`)
  + torne alcançável (`RANDOM_WEIGHTS`, `DOOR_STYLE_TARGET` ou `HUB_DOORS`). Opcional: móveis em
  `game/furniture/config.js`, dono inicial em `START_CONTROL` (`game/factions/data.js`), trilha em `game/sound-map.js`.
- **Nova facção**: `FACTIONS`, `RELATIONS`, `START_REP`, `LOYALTY` (recrutamento), `FACTION_STOCK` em `game/factions/data.js`; papéis em `ROSTER`
  (`game/factions/community.js`); entrada `faction:<id>` em `game/camera/bestiary.js`.
- **Nova entidade filmável**: predefinição em `engine/entity/kinds.js`, uso em `BIOMES[id].hazard`, texto em
  `game/camera/bestiary.js` (a chave é o `name` da entidade).
- **Novo móvel**: função em `game/furniture/models.js` (registre em `MODELS`) e use num layout.
- **Novo modo de arrumação**: função em `game/furniture/layouts.js` (registre em `LAYOUTS`) e peso em `config.js`.
- **Novo comando**: entrada em `COMMANDS` (`game/creative/commands.js`).
- **Novo som**: arquivo em `sounds/`, chave em `sounds/manifest.json`, uso via `audio.playSample('<chave>', {pos})`
  (ou embrulhe um método existente em `engine/audio/sampled.js`).
- **Novo dado no save**: `serialize()`/`restore()` no sistema + linha em `game/save/serialize.js`.
- **Regerar as vozes do Jerry/Seguidores** (depois de mudar uma fala em `game/jerry/data.js`): mesmo venv e
  mesmos modelos da introdução, `python tools/voices/gen_jerry_voices.py --models <pasta>` (`--only jerry` refaz
  só uma voz). Voz de cada um: `CAST` no script (o Jerry usa o efeito `parrot`).
- **Regerar as vozes da introdução** (depois de mudar uma fala em `game/cutscene/script.js`): num venv com
  `pip install kokoro-onnx piper-tts lameenc soundfile numpy`, baixe `kokoro-v1.0.onnx` + `voices-v1.0.bin`
  (github.com/thewh1teagle/kokoro-onnx) e `pt_BR-faber/cadu/jeff-medium.onnx` (huggingface.co/rhasspy/piper-voices)
  numa pasta e rode `python tools/voices/gen_intro_voices.py --models <pasta>` (`--only nando` refaz um só).
  Voz/tom de cada amigo: `CAST` no próprio script. Os arquivos são nomeados pelo hash de "quem|texto".
- **Novo item com função**: entrada em `GEAR_ITEMS` (`game/gear/items.js`, com `use`, `quick` ou `weapon`) +
  modelo em `gearModel()` (`game/gear/models.js`); receita em `RECIPES`.
- **Nova peça de construção**: entrada em `PIECES` (`game/building/data.js`, com `cat`) + modelo em
  `game/building/models-extra.js`; interação/energia em `game/building/power.js` (`_extraSpawn`).
- **Novo amigo**: entrada em `FRIENDS` (`game/party/friends.js`) + lugar em `SEATS` (`game/cutscene/house.js`);
  falas em `CHAT` (`game/party/companion.js`) e no roteiro (`game/cutscene/script.js`).
- **Nova fala/gesto na introdução**: linha em `LINES` (`gesture`: `sitTalk`, `sitLaugh`, `sitCheer`, `talk`…) ou
  reação em `REACTIONS` (`game/cutscene/script.js`); novo plano de câmera em `SHOTS` (`game/cutscene/shots.js`).
- **Novo móvel destrutível**: nome/rendimento em `FURN_INFO` (`game/furniture/breakable.js`).
- **Perigo de um bioma**: `danger` (0..1, mais anomalias extras), `maxExtraHazards`, `extraHazard` (lista de `{opts}`)
  e `holes: { count: [min, max], types: { abyss, floor, level } }` em `BIOMES`.
- **Equilíbrio das defesas**: `TURRET` / `FLAMER` (`game/building/defenses.js`); vida das entidades em `kinds.js`.
- **Trilha nova**: arquivo em `sounds/` + chave `stream_*` no manifest (tocada por streaming) e, se for de um
  bioma, em `SCORE` (`engine/audio/director.js`).
- **Pular por cima / subir em algo**: dê `top` (altura em m) à caixa de colisão; `noStand: true` impede ficar em cima.
- **Novas sugestões no console**: entrada em `ARGS` (`game/creative/complete.js`).
