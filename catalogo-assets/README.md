# Catálogo de Assets

No Windows, execute **Abrir catálogo.cmd**. Requer Python 3. O servidor escuta só no próprio PC, na porta 8862. Fechar a janela do servidor encerra o acesso. Este é um utilitário local, não um novo item publicado no site.

O inventário lê os cards públicos do index da Central e visita as pastas correspondentes. Também lista capas e o modelo avulso na raiz. As miniaturas e downloads usam os caminhos originais. Atualizar inventário refaz a leitura; nada é copiado, alterado ou publicado. O programa exclui os cards restritos e pula dependências, arquivos ocultos e pastas operacionais. Não escaneia a Área de Trabalho inteira.

- **2D / 3D / Vídeo / Áudio**: arquivos encontrados pela extensão. Referências de origem são preservadas; confira autoria e licença antes de reutilizar.
- A prévia 3D lê GLB diretamente quando compatível. Para BLEND, FBX, glTF e GLB que precise de adaptação, o servidor usa o Blender instalado no computador e guarda a prévia em cache temporário. Não regrava os originais. Alguns recursos de material, simulação e dependências externas não são portáveis.
- **Em código**: detecção por sinais no código e entradas identificadas no catálogo nativo de Wonder World. Esses efeitos, animações e modelos não são convertidos: abra o projeto de origem para vê-los rodar. Não é uma extração completa de todos os objetos procedurais.
- **Projetos**: lista inclusive os projetos sem mídia avulsa inventariada, e permite abrir a origem ou filtrar seus recursos.

A API local em /catalogo-assets/api/catalogo retorna um JSON de versão 1, com projeto de origem, tipo e caminhos relativos à raiz. É um ponto de partida para importar os recursos em um editor futuro.
## Prévia animada

A aba Animados mostra os clipes declarados em modelos GLB/glTF, GIF/APNG, vídeos e procedurais integrados. Os cartões mostram o próprio estado de carregamento. A fila de miniaturas processa modelos à medida que aparecem na tela, sem carregar todos de uma vez. Abra o GLB para escolher, pausar ou buscar no clipe. Quando um procedural está integrado, sua prévia chama a função original em uma cena isolada. A seção Em código também inclui projetos apenas detectados, ainda sem adaptador. Não se alteram os arquivos dos jogos.

O visualizador oferece uma grade de chão com liga/desliga e ajuste da intensidade da luz.

## Catálogos nativos e Gerador de NPC

Hotel Alchy e RPG Raio Atômico aparecem nos filtros de projeto. Suas prévias usam as rotinas originais; os sprites do Raio Atômico são 2D. Em Wonder World, as miniaturas esperam por materiais/texturas e usam luz neutra para leitura dos modelos.

O botão Gerador de NPC abre um editor separado. Escolha primeiro o jogo e depois um tipo de personagem; os controles mudam conforme as opções integradas de cada projeto. A ficha exportada é para reabrir no gerador, não um save automaticamente instalável no jogo.

Os cards exibem o crédito registrado. O detalhe mostra o link de origem e a licença quando verificados; sem outro crédito identificado, o catálogo exibe Lucas Xavier Nardelli e não atribui licença de uso. O catálogo não modifica os projetos nem publica arquivos.
### QuimiCraft

O filtro **QuimiCraft** disponibiliza as categorias e facções do catálogo original. As miniaturas e prévias são renderizadas pelo código do jogo dentro do catálogo, sem abrir o mundo ou gravar progresso. O inventário dessas entradas é o instantâneo local de proc-quimicraft-native.json, extraído diretamente da lista original; nenhuma geometria foi duplicada.