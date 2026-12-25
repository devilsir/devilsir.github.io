# Catálogo 3D das Backrooms

O catálogo fica no **menu principal → Catálogo 3D**. A busca encontra termos no nome, na categoria e na história de cada registro, inclusive quando a palavra é digitada sem acento.

## O que você pode explorar

| Seção | Conteúdo |
| --- | --- |
| Entidades | Jerry, Capitão Clark, O Observado, Mariposa, O Ouvinte, Isso não é a lua, Os Convidados, O Perseguidor, A Sombra, O Cão, O Amontoado, O Rastejante, O Espantalho, O Manequim, As Animações, a Coisa do Nível 7, O Ladrão de Pele, Sem-Rosto e Janela. As fichas reaproveitam os relatos do diário; cada criatura mostra também o jeito próprio dela (recuar, dormir, andar no teto, largar o disfarce…). |
| Salas e níveis | Todos os biomas jogáveis, com os dois postos avançados e várias sementes por nível. O seletor de ambiente oferece entradas, salas, salões com pilares, mobília gerada e passagens quando presentes na seção. |
| Portas e passagens | Sete estilos de folha, portas numeradas do Entroncamento, saída EXIT, bueiro, ralo, alçapão e elevador. As fichas mostram destinos e travas quando aplicáveis. |
| Construções | Estruturas, defesas, móveis e peças de energia, com receitas, resistência e função na rede elétrica. |
| Ferramentas e itens | Armas, recursos, alimentos, itens de missão, chaves e suprimentos. Alguns equipamentos reutilizam o modelo genérico que têm no jogo. |
| Mobília | Peças usadas pelo gerador para compor salas, como sofás, mesas, televisões, estantes e colchões. |
| Personagens e facções | Nando, os amigos do jantar e modelos representativos das facções. As animações disponíveis dependem do personagem. |

## Como usar a prévia

- Arraste com o mouse ou com o dedo para mudar o ângulo. Use a roda ou a pinça para aproximar. **Reenquadrar** restaura a vista inicial.
- **Animação** mostra as opções daquele modelo. Personagens reproduzem os clipes do jogo. Portas, construções e ferramentas com movimento oferecem demonstrações da peça. Use **Pausar** para examinar um quadro.
- **Semente** gera uma nova seção. **Ambiente** muda a vista dentro da seção que já está aberta. O número e o tipo de cômodos dependem do bioma e da semente.
- A geração usa a arquitetura, os materiais, os portais, a decoração e a mobília do jogo. A prévia deixa o espaço livre para inspeção.
- **Voltar ao menu** ou **Esc** fecha o catálogo.

## Jerry

No catálogo, a ficha de Jerry mostra a arara no poleiro, em voo, decolando e pousando, falando e atacando. **Ouvir fala** toca uma das gravações de Jerry. **Interior da boca** aproxima a câmera e mantém o bico aberto para examinar língua, palato e cantos da boca.

No jogo, ofereça sementes de girassol ou Água de Amêndoas antes de tocar em Jerry. Depois de domesticá-lo, escolha **Voar pelos olhos de Jerry** na conversa. O personagem humano fica onde estava.

| Comando | Ação durante o vínculo |
| --- | --- |
| WASD / Shift | Mover / acelerar |
| Mouse ou setas | Olhar ao redor enquanto pilota Jerry ou um hospedeiro |
| Espaço / C | Subir / descer enquanto pilota Jerry |
| X ou clique | Bicar ou atacar a entidade à frente |
| E | Assumir temporariamente um NPC ou uma entidade elegível à frente. Pressione E de novo para soltar. |
| Q | Transferir o controle para um companheiro próximo para quem você estiver olhando |
| Y | Voltar ao personagem humano |

Sombra, Mariposa e Ouvinte podem ser vinculados por **12 segundos**. NPCs elegíveis podem ser vinculados por **14 segundos**. A câmera volta para Jerry quando o tempo acaba ou quando o hospedeiro é dispersado. O vínculo precisa de curta distância e linha de visão. A troca de nível encerra o controle remoto.

No **Modo criativo**, as anomalias patrulham sem perseguir o jogador. As ordens dadas a Jerry domesticado continuam funcionando. Para experimentar rapidamente, abra o console e use `jerry aqui`, `jerry domar` e `jerry controlar`. Use `jerry voltar` para encerrar o vínculo.

## Arquivos

- `game/catalog/data.js` reúne as fichas a partir dos registros de jogo.
- `game/catalog/index.js`, `preview.js` e `catalog.css` montam o menu, a prévia e sua apresentação.
- `game/level/build.js` também gera o cenário isolado usado pelo catálogo.
- `game/jerry/` reúne o modelo, as animações, o vínculo e a reprodução de voz. O índice e os MP3 ficam em `sounds/voices/jerry/`.
