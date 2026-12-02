# Créditos dos modelos 3D

| Arquivo | Origem | Licença |
| --- | --- | --- |
| `rocketbox/<Nome>/` (FBX + texturas) e `rocketbox/anims_m.json` / `anims_f.json` | **Microsoft Rocketbox Avatar Library** — https://github.com/microsoft/Microsoft-Rocketbox (avatares `Assets/Avatars/*` e animações `Assets/Animations/*`) | MIT (ver `rocketbox/LICENSE.txt`) |
| `michelle.glb` | exemplos oficiais do three.js (`examples/models/gltf/Michelle.glb`, personagem Mixamo) | distribuído com o repositório do three.js |
| `readyplayer_me.glb` | exemplos oficiais do three.js (`examples/models/gltf/readyplayer.me.glb`, avatar Ready Player Me) | distribuído com o repositório do three.js |
| `jerry_macaw.glb` (não usado mais; Jerry agora é procedural) | "Macaw" (arara-azul pousada no poleiro) por **Poly by Google** — https://poly.pizza/m/frVFwZAW6z3 | CC-BY 3.0 |
| `jerry_flying.glb` (não usado mais) | "Flying Parrot" (animado, morph targets) por **Google Data Arts Team** — https://poly.pizza/m/3wCiMpao0L (recolorido de azul no jogo) | CC-BY 3.0 |
| demais `.glb` desta pasta | ver comentários em `game/models.js` | — |

## Como os arquivos do Rocketbox foram preparados

- **Avatares**: o `Export/<Nome>.fbx` original (esqueleto Biped `Bip01_*`, ~22 mil vértices). As texturas TGA
  2048² foram reduzidas e convertidas para WebP (cor 1024 px, normal 512 px; o cabelo/cílios — `*_opacity_color`
  — mantém o canal alfa). Os mapas especulares não são usados. O FBX continua apontando para os `.tga`; o
  `game/models.js` troca o caminho para o `.webp` da mesma pasta na hora de carregar.
- **Animações**: clipes de captura de movimento (`m_*` e `f_*`: idle, andar, correr, sentado à mesa, conversar,
  rir, comemorar, acenar, aplaudir, nervoso, agachado…) convertidos para um JSON compacto por gênero: só os
  ossos do corpo (sem rosto), 15 qps (30 qps em andar/correr), rotações em Int16, andar/correr "no lugar"
  (o deslocamento do quadril foi removido e a velocidade original guardada em `s`).
