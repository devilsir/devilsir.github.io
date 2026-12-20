// Sobre: modelos, limites, fontes, BNCC e licenças.

import { h } from "../nucleo/dom.js";

const fora = (href, texto) => h("a", { href, target: "_blank", rel: "noopener" }, texto);

const ROTEIRO = [
  ["5", "Palpite", "Projete a pergunta da sala. Cada aluno escolhe um palpite antes de tocar, ensaiar ou medir."],
  ["20", "Exploração em duplas", "As duplas seguem o guia de passos. Uma pessoa opera, a outra descreve em voz alta o que percebe. Troquem na metade."],
  ["10", "Conversa", "Volte aos palpites. Peça o indício antes da resposta: o que vocês ouviram, contaram ou mediram?"],
  ["10", "Fora do teatro", "Respondam à situação nova da última parte e comparem as explicações."],
  ["5", "Registro", "Cada aluno escreve a conclusão e copia, baixa ou imprime o caderno."],
];

const IDEIAS = [
  ["partitura?parte=escutar", "Partitura, Escutar", "Se o total é igual, as duas foram igualmente rápidas.", "Os frascos terminam iguais, e as notas se apertam em momentos diferentes."],
  ["partitura?parte=compor", "Partitura, Compor", "Curva mais alta quer dizer mais rápida.", "No ditado, só a inclinação de cada trecho faz o ritmo coincidir."],
  ["danca?parte=assistir", "Dança, Assistir", "Se a contagem não muda, nada acontece.", "O aluno acompanha uma pessoa e vê que ela troca de estado com a contagem parada em 8 e 4."],
  ["danca?parte=concluir", "Dança, Concluir", "Equilíbrio é metade para cada lado.", "No improviso, todo começo chega perto de dois terços em A, com passagens iguais nos dois sentidos."],
  ["teatro?parte=ensaio", "Testemunhas, Ensaio", "O metal está a uma temperatura mais baixa.", "O termômetro marca 22 °C nas duas, e o gráfico da pele mostra que ela esfria mais no metal."],
  ["teatro?parte=revisao", "Testemunhas, Revisão", "Se o termômetro marca igual, a sensação é imaginação.", "As evidências separam relato, medida e explicação."],
];

export function montar(raiz) {
  raiz.append(h("article", { class: "folha-texto sobre" },
    h("h1", {}, "Sobre a exposição"),
    h("p", {}, "Cada sala usa uma arte para mostrar o que uma medida isolada esconde. A música revela o ritmo por trás de um total. A dança revela as trocas por trás de uma contagem. O teatro separa quem sente, quem mede e quem explica."),

    h("h2", {}, "O que é simulado"),
    h("ul", {},
      h("li", {}, h("strong", {}, "Partitura. "), "As séries A e B foram criadas para o ensino e não pertencem a uma substância real. Entre dois pontos dados, a quantidade segue uma linha reta. Cada nota marca 1 mmol a mais de produto. Altura e timbre só dizem qual série está tocando."),
      h("li", {}, h("strong", {}, "Dança. "), "A troca é de um para um, em ciclos marcados. Isso é uma escolha da encenação. Num sistema químico, as transformações acontecem a todo momento e ao acaso, com os dois estados misturados no mesmo espaço."),
      h("li", {}, h("strong", {}, "Testemunhas. "), "A energia vem de um modelo de condução entre dois corpos espessos com contato imperfeito. Os valores são ilustrativos. Uma colher fina aquece depressa, e nesse caso a diferença diminui. A fala de Nair é um texto de teatro ligado ao esfriamento da pele no modelo.")),

    h("h2", {}, "Para a aula"),
    h("p", {}, "Um roteiro de 50 minutos com uma sala. Os tempos são uma sugestão e ainda não foram testados com turmas."),
    h("ol", { class: "roteiro-aula" },
      ROTEIRO.map(([t, nome, texto]) => h("li", {}, h("strong", {}, `${nome} (${t} min). `), texto))),
    h("h3", {}, "Abrir direto numa parte"),
    h("p", {}, "Cada parte tem endereço próprio, para projetar ou enviar à turma. Na sala, “Palco em tela cheia” deixa só a cena na projeção."),
    h("div", { class: "rolagem" }, h("table", { class: "ideias" },
      h("caption", {}, "O que observar em cada sala"),
      h("thead", {}, h("tr", {}, ["Parte", "Ideia que costuma aparecer", "Como a sala responde"].map((t) => h("th", { scope: "col" }, t)))),
      h("tbody", {}, IDEIAS.map(([rota, nome, ideia, resposta]) => h("tr", {}, h("th", { scope: "row" }, h("a", { href: `#/${rota}` }, nome)), h("td", {}, ideia), h("td", {}, resposta)))))),
    h("p", {}, "As salas abrem em qualquer ordem e cada uma tem endereço próprio. A visita guiada explica as palavras e recolhe as contas, o que ajuda no 7º ano. Os textos dos alunos não recebem nota automática: cada tela mostra critérios para a própria pessoa conferir."),

    h("h2", {}, "Vínculo com a BNCC"),
    h("dl", { class: "bncc" },
      h("div", {}, h("dt", {}, "EF07CI02"), h("dd", {}, "Diferenciar temperatura, calor e sensação térmica. Nas Testemunhas, o aluno mede as colheres antes do toque, observa a energia que sai da pele e compara com o relato.")),
      h("div", {}, h("dt", {}, "EM13CNT301"), h("dd", {}, "Elaborar hipóteses e previsões, usar instrumentos de medição e interpretar modelos para justificar conclusões. Na Dança, o aluno dá um palpite de contagem, ensaia e confere. Nas Testemunhas, escolhe medidas, revê o veredito e diz o que contaria contra ele.")),
      h("div", {}, h("dt", {}, "EM13CNT302"), h("dd", {}, "Comunicar resultados com textos, gráficos, tabelas e símbolos. Na Partitura, o aluno compõe uma curva e explica taxas a partir do gráfico e da pauta. O caderno reúne as conclusões.")),
      h("div", {}, h("dt", {}, "EM13CNT205"), h("dd", {}, "Interpretar resultados com noções de probabilidade e incerteza e reconhecer limites explicativos. O improviso da Dança compara trocas aleatórias com 12, 120 e 1200 pessoas, e as três salas declaram o que o modelo deixa de fora."))),
    h("p", { class: "dica" }, "Descrições resumidas. Os textos completos foram conferidos no PDF da BNCC publicado pelo MEC, páginas 347, 557 e 559."),

    h("h2", {}, "Fontes"),
    h("ul", {},
      h("li", {}, fora("https://goldbook.iupac.org/terms/view/R05156", "IUPAC Gold Book, rate of reaction"), ". Distingue a taxa da reação da taxa de aparecimento de uma espécie."),
      h("li", {}, fora("https://goldbook.iupac.org/terms/view/C01023", "IUPAC Gold Book, chemical equilibrium"), ". Igualdade das velocidades nos dois sentidos."),
      h("li", {}, "Ho, H.-N.; Jones, L. A. ", fora("https://pubmed.ncbi.nlm.nih.gov/16617836/", "Contribution of thermal cues to material discrimination and localization"), ". Perception & Psychophysics, 68(1), 118–128, 2006. Base para distinguir pista térmica e temperatura. Nenhum valor desta exposição vem do estudo."),
      h("li", {}, fora("https://cdn.mec.gov.br/basenacionalcomum.mec.gov.br/images/BNCC_EI_EF_110518_versaofinal_site.pdf", "Base Nacional Comum Curricular"), ", Ministério da Educação.")),

    h("h2", {}, "Autoria e licenças"),
    h("p", {}, "Textos, peça, desenhos, coreografia e sons foram feitos para esta exposição. O som é sintetizado no navegador, sem gravações. As fontes Cormorant Garamond e Manrope usam a licença SIL Open Font License 1.1, incluída na pasta de fontes."),
    h("p", {}, "O app não usa câmera nem microfone, não tem cadastro e não envia dados. O progresso fica neste navegador.")));
}
