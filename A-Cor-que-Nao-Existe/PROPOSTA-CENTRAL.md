# Proposta de integração à Central

Nada aqui foi aplicado. `index.html`, `sitemap.xml`, `llms.txt` e `README.md` da raiz não foram alterados.

**Atenção à ordem:** o jogo do rio também pode estar propondo entradas. O último item da lista JSON-LD hoje é o 38. Use a próxima `position` livre na hora de integrar.

- **Título:** A Cor que Não Existe
- **Capa:** `A-Cor-que-Nao-Existe/capa.jpg` (1440 × 900), feita com a própria pintura sob as luzes branca e azul
- **Capa alternativa:** `A-Cor-que-Nao-Existe/capa-prismas.jpg`, com a Sala dos Prismas, ou `capa-galeria.jpg`, com o jogo
- **Filtros:** `animacoes fisica experiencias`. O ato de absorbância também justifica `quimica`, se você quiser
- **Etiqueta:** Luz e cor
- **Endereço do card:** a pasta abre um menu com o ateliê, a Sala dos Prismas e o jogo, a Galeria Apagada

## Card (`index.html`, grade de projetos)

```html
        <article class="project" data-topics="animacoes fisica experiencias" data-search="animação animações física óptica luz cor espectro reflectância refletância iluminante pigmento tinta pintura aquarela papoula ateliê arte metamerismo prisma refração dispersão arco-íris absorbância transmitância rgb rgba alfa doppler jogo quebra-cabeça galeria espelho magenta bncc">
          <a class="project-link" target="_blank" rel="noopener" href="./A-Cor-que-Nao-Existe/" aria-labelledby="nome-a-cor-que-nao-existe acao-a-cor-que-nao-existe" aria-describedby="desc-a-cor-que-nao-existe capa-a-cor-que-nao-existe detalhe-a-cor-que-nao-existe abrir-em-nova-aba">
            <div class="project-cover"><img id="capa-a-cor-que-nao-existe" src="./A-Cor-que-Nao-Existe/capa.jpg" alt="A mesma pintura de uma papoula num jarro branco em duas provas: vermelha sob luz branca e quase preta sob luz azul." width="1440" height="900" loading="lazy" decoding="async"></div>
            <div class="project-content">
              <div class="project-meta"><span class="project-tag">Luz e cor</span></div>
              <h2 id="nome-a-cor-que-nao-existe">A Cor que Não Existe</h2>
              <p id="desc-a-cor-que-nao-existe">Entre num ateliê vazio e troque a lâmpada sobre uma pintura. Compare a papoula, as folhas, o pano e a cerâmica sob cinco luzes, faça previsões e descubra por que a mesma tinta parece outra. Na Sala dos Prismas, dobre, separe e some a luz em sete atos. Na Galeria Apagada, jogue: leve a cada um dos sete quadros a luz que ele pede.</p>
              <span class="project-action" id="acao-a-cor-que-nao-existe">Escolher uma sala<span aria-hidden="true">→</span></span>
            </div>
          </a>
          <button class="project-info" type="button" aria-label="Detalhes de A Cor que Não Existe" aria-controls="detalhe-a-cor-que-nao-existe" aria-expanded="false" hidden><span aria-hidden="true">i</span></button>
          <div class="project-tooltip project-tooltip--bncc" id="detalhe-a-cor-que-nao-existe" tabindex="0" hidden>
            <strong class="project-bncc-title">Habilidades da BNCC</strong>
            <strong class="project-bncc-group">Ensino Fundamental, 9º ano</strong>
            <ul>
              <li><strong>EF09CI04</strong> — Prever e testar como a cor de um objeto muda com a cor da luz que o ilumina, e compor cores somando as três luzes primárias.</li>
            </ul>
          </div>
        </article>
```

## JSON-LD (`index.html`, `itemListElement`)

```json
      {
        "@type": "ListItem",
        "position": 39,
        "item": {
          "@type": "WebPage",
          "url": "https://devilsir.github.io/A-Cor-que-Nao-Existe/",
          "name": "A Cor que Não Existe",
          "description": "Entre num ateliê vazio e troque a lâmpada sobre uma pintura. Compare a papoula, as folhas, o pano e a cerâmica sob cinco luzes, faça previsões e descubra por que a mesma tinta parece outra. Na Sala dos Prismas, dobre, separe e some a luz em sete atos. Na Galeria Apagada, jogue: leve a cada um dos sete quadros a luz que ele pede.",
          "image": "https://devilsir.github.io/A-Cor-que-Nao-Existe/capa.jpg"
        }
      }
```

## `sitemap.xml`

```xml
  <url><loc>https://devilsir.github.io/A-Cor-que-Nao-Existe/</loc></url>
  <url><loc>https://devilsir.github.io/A-Cor-que-Nao-Existe/atelie.html</loc></url>
  <url><loc>https://devilsir.github.io/A-Cor-que-Nao-Existe/prismas.html</loc></url>
  <url><loc>https://devilsir.github.io/A-Cor-que-Nao-Existe/galeria.html</loc></url>
```

## `llms.txt`, seção “Química, física e visualização”

```markdown
- [A Cor que Não Existe](https://devilsir.github.io/A-Cor-que-Nao-Existe/): Ateliê interativo sobre luz e cor. Troque a lâmpada sobre uma natureza-morta, compare duas provas da mesma pintura e relacione a luz que chega, a refletância da superfície e a luz que volta aos olhos. A Sala dos Prismas apresenta branco, refração, absorbância, transmitância, RGB, RGBA e efeito Doppler com óptica calculada. A Galeria Apagada é um jogo de sete quadros em que espelhos, prismas e corantes formam a luz pedida. As curvas das tintas são didáticas; o observador e a luz de referência usam dados da CIE.
```

## BNCC: fonte e vínculo

Texto oficial de **EF09CI04**, lido no PDF do MEC, p. 351 (página 353 do arquivo):

> Planejar e executar experimentos que evidenciem que todas as cores de luz podem ser formadas pela composição das três cores primárias da luz e que a cor de um objeto está relacionada também à cor da luz que o ilumina.

Fonte: <https://cdn.mec.gov.br/basenacionalcomum.mec.gov.br/images/BNCC_EI_EF_110518_versaofinal_site.pdf#page=353>

O vínculo cobre as duas partes da habilidade, cada uma com uma interação:

- **A cor do objeto depende da luz:** no ateliê, a pessoa afina a cor da luz, prevê o resultado, testa a luz verde ou azul e compara com a prova fixa.
- **Composição das três cores primárias:** no ato RGB da Sala dos Prismas, ela regula e sobrepõe os fachos vermelho, verde e azul.
- **As duas juntas:** na Galeria Apagada, ela soma vermelho e azul para acender o quadro 4 e reparte a luz branca entre os três do quadro 7.
