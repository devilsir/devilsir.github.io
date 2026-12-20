# Proposta de integração à Central

Nada aqui foi aplicado. `index.html`, `sitemap.xml`, `llms.txt` e `README.md` da raiz não foram alterados.

**Atenção à ordem:** os projetos do rio e da cor também podem propor entradas. Use a próxima `position` livre na lista JSON-LD na hora de integrar.

- **Título:** Ciência em Cena
- **Capa:** `Ciencia-em-Cena/capa.jpg` (1440 × 900), feita com o próprio foyer
- **Filtros:** `animacoes quimica fisica experiencias`
- **Etiqueta:** Arte e ciência
- **Um card só**, para o app inteiro

## Card (`index.html`, grade de projetos)

```html
        <article class="project" data-topics="animacoes quimica fisica experiencias" data-search="animação animações química física arte música partitura sonificação dança coreografia teatro cinética taxa de reação equilíbrio químico equilíbrio dinâmico reversível temperatura calor sensação térmica condução termômetro evidência inferência filosofia da ciência bncc">
          <a class="project-link" target="_blank" rel="noopener" href="./Ciencia-em-Cena/" aria-labelledby="nome-ciencia-em-cena acao-ciencia-em-cena" aria-describedby="desc-ciencia-em-cena capa-ciencia-em-cena detalhe-ciencia-em-cena abrir-em-nova-aba">
            <div class="project-cover"><img id="capa-ciencia-em-cena" src="./Ciencia-em-Cena/capa.jpg" alt="Palco com cortinas de veludo e três portais dourados ligados por um fio de luz, com silhuetas dentro: um maestro diante de cordas luminosas, dois bailarinos entre véus de seda e duas pessoas à mesa sob uma lâmpada." width="1440" height="900" loading="lazy" decoding="async"></div>
            <div class="project-content">
              <div class="project-meta"><span class="project-tag">Arte e ciência</span></div>
              <h2 id="nome-ciencia-em-cena">Ciência em Cena</h2>
              <p id="desc-ciencia-em-cena">Ouça a formação de produtos numa partitura, coreografe o equilíbrio químico e dirija uma peça sobre a sensação de frio. Em três salas interativas, compare dados e defenda suas conclusões.</p>
              <span class="project-action" id="acao-ciencia-em-cena">Entrar na exposição<span aria-hidden="true">→</span></span>
            </div>
          </a>
          <button class="project-info" type="button" aria-label="Detalhes de Ciência em Cena" aria-controls="detalhe-ciencia-em-cena" aria-expanded="false" hidden><span aria-hidden="true">i</span></button>
          <div class="project-tooltip project-tooltip--bncc" id="detalhe-ciencia-em-cena" tabindex="0" hidden>
            <strong class="project-bncc-title">Habilidades da BNCC</strong>
            <strong class="project-bncc-group">Ensino Fundamental, 7º ano</strong>
            <ul>
              <li><strong>EF07CI02</strong> — Diferenciar temperatura, calor e sensação térmica ao medir duas colheres, observar a troca de energia no toque e comparar com um relato.</li>
            </ul>
            <strong class="project-bncc-group">Ensino Médio</strong>
            <ul>
              <li><strong>EM13CNT301</strong> — Prever contagens, escolher medidas, interpretar modelos e rever um veredito com base em evidências.</li>
              <li><strong>EM13CNT302</strong> — Compor e explicar curvas por gráfico, pauta, tabela e texto, e reunir as conclusões num caderno.</li>
              <li><strong>EM13CNT205</strong> — Comparar médias de trocas aleatórias e reconhecer o que cada modelo deixa de fora.</li>
            </ul>
          </div>
        </article>
```

## JSON-LD (`index.html`, `itemListElement`)

Troque `position` pela próxima livre.

```json
      {
        "@type": "ListItem",
        "position": 40,
        "item": {
          "@type": "WebPage",
          "url": "https://devilsir.github.io/Ciencia-em-Cena/",
          "name": "Ciência em Cena",
          "description": "Ouça a formação de produtos numa partitura, coreografe o equilíbrio químico e dirija uma peça sobre a sensação de frio. Em três salas interativas, compare dados e defenda suas conclusões.",
          "image": "https://devilsir.github.io/Ciencia-em-Cena/capa.jpg"
        }
      }
```

## `sitemap.xml`

As salas são rotas por `#`, então só a entrada principal vai ao sitemap.

```xml
  <url><loc>https://devilsir.github.io/Ciencia-em-Cena/</loc></url>
```

## `llms.txt`, seção “Química, física e visualização”

```markdown
- [Ciência em Cena](https://devilsir.github.io/Ciencia-em-Cena/): Exposição interativa com três salas. Na Partitura da Reação, cada nota marca um incremento igual de produto, e o ritmo mostra taxas diferentes com o mesmo total. Na Dança do Equilíbrio, doze bailarinos trocam de estado e mostram quantidades constantes com transformações em andamento. Em As Testemunhas do Frio, o visitante dirige duas testemunhas e separa sensação, temperatura e troca de energia. Dados simulados e modelo térmico ilustrativo.
```

## BNCC: texto oficial e vínculo

Textos lidos no [PDF da versão final, MEC](https://cdn.mec.gov.br/basenacionalcomum.mec.gov.br/images/BNCC_EI_EF_110518_versaofinal_site.pdf). A página do arquivo é a impressa mais 2.

**EF07CI02**, p. 347 (arquivo, 349)

> Diferenciar temperatura, calor e sensação térmica nas diferentes situações de equilíbrio termodinâmico cotidianas.

Ação no app: nas Testemunhas, cena 2, medir as duas colheres antes do toque, pedir o toque e observar a energia com a lente. Na cena 3, separar relato, medição e explicação.

**EM13CNT301**, p. 559 (arquivo, 561)

> Construir questões, elaborar hipóteses, previsões e estimativas, empregar instrumentos de medição e representar e interpretar modelos explicativos, dados e/ou resultados experimentais para construir, avaliar e justificar conclusões no enfrentamento de situações-problema sob uma perspectiva científica.

Ação no app: na Dança, programar ciclos e comparar a previsão com o ensaio. Nas Testemunhas, escolher o que medir e quando, escolher a evidência que contaria contra a hipótese e reescrever o veredito. O instrumento de medição é virtual.

**EM13CNT302**, p. 559 (arquivo, 561)

> Comunicar, para públicos variados, em diversos contextos, resultados de análises, pesquisas e/ou experimentos, elaborando e/ou interpretando textos, gráficos, tabelas, símbolos, códigos, sistemas de classificação e equações, por meio de diferentes linguagens, mídias, tecnologias digitais de informação e comunicação (TDIC), de modo a participar e/ou promover debates em torno de temas científicos e/ou tecnológicos de relevância sociocultural e ambiental.

Ação no app: na Partitura, ler e compor a mesma informação em gráfico, pauta, tabela e som, e escrever a conclusão. O debate depende da aula: o caderno só leva o texto até ela.

**EM13CNT205**, p. 557 (arquivo, 559)

> Interpretar resultados e realizar previsões sobre atividades experimentais, fenômenos naturais e processos tecnológicos, com base nas noções de probabilidade e incerteza, reconhecendo os limites explicativos das ciências.

Ação no app: no improviso da Dança, comparar taxas médias de trocas aleatórias. Nas três salas, identificar o que o modelo deixa de fora e, nas Testemunhas, classificar frases como limite da conclusão.

EM13CNT101 trata de transformações e conservações, o que a Dança toca. Ficou fora porque o texto vincula a previsão a uso sustentável de recursos e processos produtivos, e o app não faz isso.
