# Gestos dos gatos

```js
import { createCatInteractions, pairOffset } from './cat-interactions.js';
const gestures = createCatInteractions(THREE, gltf);
for (const clip of gestures.clips) actions.set(clip.name, mixer.clipAction(clip));
```

Use uma vez por modelo. Frente +Z, lado do contato +X. Os pontos mouth, crown e rubPoint são Vector3 locais sem escala. Para encostar a bochecha, posicione a superfície do objeto em model.localToWorld(gestures.rubPoint.clone()). Mantenha o gato parado.

| Ação | Segundos |
| --- | --- |
| rub_object | 4.8 |
| groom_self | 4.6 |
| groom_other | 4.2 |
| receive_groom | 4.2 |

Para uma dupla em chão plano com o mesmo pai, a distância exata é offset.length() e varia com os modelos e as escalas. Aproxime os gatos andando antes de iniciar as ações.

```js
const offset = pairOffset(a.gestures, b.gestures, a.model.scale.x, b.model.scale.x)
  .applyAxisAngle(new THREE.Vector3(0, 1, 0), a.model.rotation.y);
const destinoB = a.model.position.clone().add(offset);
destinoB.y = b.baseY;
const yawB = a.model.rotation.y + Math.PI / 2;
```

Inicie groom_other em A e receive_groom em B no mesmo quadro, com timeScale 1. Para cada ação use reset(), setLoop(THREE.LoopOnce, 1), clampWhenFinished = false, setEffectiveWeight(1) e play(). Faça transição de 0.20 s para idle reiniciado em loop quando faltarem 0.22 s. Use também finished ou temporizador para garantir a volta a idle se o quadro saltar o intervalo. Interrompa os dois juntos em caso de cancelamento. O módulo não controla o mixer e não modifica os clipes de origem.
## Grupos no jardim

O controlador garden-cat-social.js alterna brincadeira, higiene, cauda, esfregar, chiado, lambida entre dois gatos, disputa curta e corrida. Pula propostas inviáveis. Uma única sequência controla o grupo por vez. A rotação do primeiro participante usa a referência do ator e funciona mesmo quando as duas Lilith têm o mesmo nome.

As clareiras têm raio de corrida de 1,22 unidade. As aproximações reservam corredores, com desvios ao redor dos obstáculos. Nas corridas, a segunda volta troca o sentido. Na brincadeira, a dupla do centro muda a cada rodada. Observadores acompanham com a cabeça e abrem espaço. A disputa usa três patadas alternadas, sem dano, e todos voltam às posições externas. A cauda usa a posição do último osso para estimar o alcance. O chiado é ruído filtrado curto, condicionado ao áudio ativo do museu. Carinho em qualquer participante libera todos e dá três segundos de intervalo ao gato acariciado.

Os cinco clipes adicionais por rig são play_tap (0,94 s), watch_play (1,35 s), flinch (1,08 s), tail_tease (1,35 s) e hiss (1,22 s). O controlador pode interromper um clipe para fazer a transição seguinte. A corrida usa o run original.

### Verificação local

Node e Three.js r169 local, hierarquia e canais dos quatro GLBs. O teste executou as funções de carregamento, escolha de comportamento, atualização, navegação e carinho do main.js com renderização, áudio e interface simulados. Usou as posições iniciais do jardim e obstáculos reconstruídos, com raio fixo de 0,68 para os arbustos. Sem forçar ações ou selecionar participantes. Gerador de números de 32 bits com multiplicador 1664525, incremento 1013904223 e divisão por 2^32. A ordem de carregamento foi Clássica, Ônix, Apollo e Pietro.

| Seed | Exemplos concluídos em 175 s a 30 passos/s |
| --- | --- |
| 1 | brincadeira com 3 e 4, chiado com 4, disputa com 2 e 4, corrida com 3 |
| 42 | disputa com 3, corrida com 2, cauda com 4 |
| 177 | cauda com 3 e 4, chiado com 2 e 4 |
| 990 | brincadeira com 2, cauda com 3, chiado com 3 e 4 |

Os 36 clipes gerados passaram em validate(). Nenhuma sequência reteve o grupo por mais de 32 s. A seed 990 registrou uma aproximação ou lambida interrompida, seguida por novas ações. Em testes separados, petCompanion liberou todos os participantes em duplas (990), trios (16) e quartetos (1). O teste mediu picos de 108 a 493 ms por atualização completa no Node após otimizar a busca de caminhos. Esses tempos incluem os mixers e a execução no computador compartilhado. Não houve medição de FPS no navegador, inspeção visual da malha, nem escuta do áudio. O site carrega Three.js r179.
