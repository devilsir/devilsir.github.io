// Biblioteca de consulta: as normas reais são referências, não receitas ou validações do simulador.
const ref = (nome,url) => ({nome,url});
const sec = (titulo,texto) => ({titulo,texto});
const tab = (titulo,texto,cabecalho,linhas) => ({titulo,texto,tabela:{cabecalho,linhas}});
const doc = (id,titulo,categoria,resumo,tags,secoes,fontes) => ({id,titulo,resumo,categoria,tags,secoes,fontes});

const oiv = 'https://www.oiv.int/standards/';
const methods = 'compendium-of-international-methods-of-wine-and-must-analysis/annex-a-methods-of-analysis-of-wines-and-musts/';
const refs = {
  brix:ref('OIV-MA-AS2-02 · Refratometria de mostos',oiv+methods+'section-2-physical-analysis'),
  refrat:ref('Anton Paar · Refratômetros Abbemat, incluindo o 3201','https://www.anton-paar.com/br-pt/produtos/detalhes/abbemat-essential/'),
  ph:ref('OIV-MA-AS313-15 · Medição de pH','https://www.oiv.int/public/medias/2514/oiv-ma-as313-15.pdf'),
  acidez:ref('OIV-MA-AS313-01 · Acidez total de vinhos',oiv+'section-3-1-3-acids'),
  volatil:ref('OIV-MA-AS313-02 · Acidez volátil de vinhos',oiv+'section-3-1-3-acids'),
  alcool:ref('OIV-MA-AS312-01A · Título alcoométrico a 20 °C',oiv+'revision-of-the-method-oiv-ma-as312-01a%3A-alcoholic-strength-by-volume-at-20%C2%A0%C2%B0c'),
  densidade:ref('OIV-MA-AS2-01A · Densidade e densidade relativa a 20 °C',oiv+methods+'section-2-physical-analysis'),
  gas:ref('OIV-MA-AS314 · Análise de CO₂ e sobrepressão',oiv+'annex-a-methods-of-analysis-of-wines-and-musts/section-3-chemical-analysis/section-3-1-organic-compounds/section-3-1-4-gas'),
  malolatica:ref('OIV · Desacidificação microbiológica por bactérias láticas',oiv+'international-code-of-oenological-practices/part-ii-oenological-treatments-and-practices/wines/microbiological-de-acidification-by-lactic-acid-bacteria'),
  volume:ref('NISTIR 7383 · Vidraria volumétrica, menisco e calibração','https://www.nist.gov/publications/nistir-7383-selected-procedures-volumetric-calibrations-2019-ed'),
  phIupac:ref('IUPAC Gold Book · Definição de pH','https://goldbook.iupac.org/terms/view/P04524'),
  titulacao:ref('IUPAC Gold Book · Titulação','https://goldbook.iupac.org/terms/view/T06387'),
  branco:ref('IUPAC Gold Book · Titulação em branco','https://goldbook.iupac.org/terms/view/09036'),
  seletividade:ref('IUPAC Gold Book · Características de desempenho de métodos','https://goldbook.iupac.org/terms/view/08094'),
  cultura:ref('OpenStax Microbiology · Fermentação','https://openstax.org/books/microbiology/pages/8-4-fermentation'),
  one:ref('NOWA Creations · ABVALUER ONE, ficha do fabricante','https://www.nowacreations.com.br/abvaluer-one-equipamento-portatil-para-medicao-de-teor-alcoolico-em-bebidas-ate-6-abv'),
  low:ref('NOWA Creations · ABVALUER LOW, ficha do fabricante','https://www.nowacreations.com.br/lancamento-abvaluer-low-equipamento-portatil-para-medicao-de-concentracao-alcoolica-em-bebidas-de-baixo-teor-ate-25-abv'),
  manual:ref('NOWA Creations · Manual do ABVALUER','https://www.nowacreations.com.br/pagina/manual-do-usuario.html'),
  iodo:ref('Carbohydrate Research · Estudo experimental do complexo amilose–iodo','https://www.sciencedirect.com/science/article/pii/S0008621500909285'),
  seguranca:ref('ACS · Segurança no laboratório escolar','https://www.acs.org/education/policies/middle-and-high-school-chemistry/safety.html'),
  residuos:ref('ACS · Resíduos e descarte','https://www.acs.org/education/policies/middle-and-high-school-chemistry/safety/hazardous-waste-and-disposal.html'),
  eds:ref('JEOL · Espectrometria dispersiva de energia em microscopia eletrônica','https://www.jeol.com/products/scientific/sem/eds.php'),
  absorbancia:ref('IUPAC Gold Book · Lei de Beer–Lambert','https://goldbook.iupac.org/terms/view/B00626'),
};

export const DOCS_LAB = [
  doc('vidrarias-e-utensilios','Vidrarias e utensílios: qual peça usar?','laboratorio',
    'Escolha pela função: conter, transferir, medir ou observar.', ['béquer','erlenmeyer','pipeta','proveta','bureta','pisseta','balão','picnômetro','vidro de relógio'], [
      tab('Guia de bancada','As peças do simulador têm funções diferentes, mesmo quando todas trazem alguma marcação.', ['Peça','Para que serve','O que não substitui'], [
        ['Béquer','Conter e misturar; o bico facilita verter.','Vidraria para medir volume com exatidão.'],
        ['Erlenmeyer','Receber a alíquota e permitir misturar durante a titulação.','Pipeta volumétrica.'],
        ['Proveta','Estimar volumes variáveis por uma escala graduada.','Pipeta de volume fixo quando se exige maior exatidão.'],
        ['Pipeta volumétrica','Transferir o volume indicado; o bulbo não é a marca de aferição.','Conta-gotas ou pisseta.'],
        ['Bureta','Dosar o titulante pela torneira; a diferença entre duas leituras dá o volume entregue.','Erlenmeyer.'],
        ['Balão volumétrico','Conter um volume definido até a marca, para preparar soluções.','Balão de fundo redondo de aquecimento.'],
        ['Picnômetro','Conter um volume reprodutível para determinar densidade por pesagem.','Alcoômetro em leitura direta no vinho.'],
        ['Vidro de relógio','Apoiar pequenas porções, como a gota do teste de iodo.','Instrumento de volume.'],
        ['Pisseta','Direcionar água de lavagem; confira o rótulo do frasco.','Instrumento de dosagem quantitativa.'],
        ['Funil de vidro','Transferir líquido ou sustentar papel filtrante.','Funil de separação de líquidos imiscíveis.'],
        ['Condensador Liebig','Transferir calor do vapor para o fluido de resfriamento.','Recipiente de medição ou fonte de calor.'],
        ['Borbulhador Drechsel','Fazer o gás atravessar o líquido do frasco, conforme a função no arranjo.','Medidor direto da acidez.'],
      ]),
    ], [refs.volume,refs.volatil,refs.seguranca]),
  doc('menisco-e-volume','Menisco, volume entregue e erro de paralaxe','tecnicas',
    'A posição do olho e a forma de ler a escala podem mudar o resultado.', ['menisco','paralaxe','proveta','pipeta','bureta','calibração','TD','TC'], [
      sec('A leitura','Para um líquido transparente com menisco côncavo, leia a parte mais baixa com o olho na mesma altura do menisco e a vidraria na vertical. Olhar de cima ou de baixo desloca a leitura aparente. O critério pode ser diferente em um método para líquidos opacos.'),
      sec('Conter × entregar','Um balão é normalmente calibrado para conter (TC/In); pipeta volumétrica e bureta, para entregar (TD/Ex). Respeite o tipo de marcação: nem toda pipeta foi feita para expelir a gota remanescente. Na bureta, confira as leituras inicial e final e a ausência de bolha na ponta.'),
      sec('Exemplo didático','Na escala crescente para baixo da bureta, de 0,35 a 5,90 mL foram entregues 5,55 mL. Não é necessário fingir que a leitura inicial estava em zero.'),
    ], [refs.volume]),
  doc('reagentes-lab','O que cada reagente faz na bancada','laboratorio',
    'Uma solução padrão, um indicador e um antiespumante não têm a mesma função.', ['NaOH','fenolftaleína','Lugol','iodo','tampão','antiespumante','pisseta','água destilada','etanol'], [
      tab('Rótulos e usos no jogo','Leia a identidade e a concentração antes de escolher o frasco. Não prove nem misture reagentes fora da atividade.', ['Reagente','Papel no simulador','Limite da interpretação'], [
        ['Água destilada','Enxágue, branco e referência de zero em refratometria.','Não é tampão de pH 7.'],
        ['Tampões pH 7,00 e 4,00','Referências de pH para calibrar o eletrodo.','Não são reagentes para ajustar o pH da bebida.'],
        ['NaOH 0,1 N','Base titulante da bancada de acidez.','É corrosiva; o valor calculado depende da concentração efetiva.'],
        ['Fenolftaleína','Indica visualmente a passagem para uma faixa mais básica.','Rosa não é uma medida precisa de pH nem identificação de um ácido.'],
        ['Iodo/Lugol','Produz contraste na presença de estruturas do amido.','Não mede açúcar fermentável nem teor alcoólico.'],
        ['Antiespumante','Reduz espuma que atrapalha o ensaio do equipamento simulado.','Não corrige a calibração nem muda o ABV por si só.'],
        ['Álcool de limpeza','Reagente de laboratório, distinto do álcool quantificado na amostra.','É inflamável e não deve permanecer no sistema antes da leitura.'],
      ]),
    ], [refs.ph,refs.titulacao,refs.iodo,refs.manual,refs.seguranca]),
  doc('refratometro-brix','Refratômetro e °Brix','laboratorio',
    'O aparelho lê um efeito óptico; a escala o converte em um equivalente de sacarose.', ['refratômetro','Abbemat','prisma','índice de refração','Brix','mosto'], [
      sec('Princípio','O índice de refração depende da composição e da temperatura. Na escala de sacarose, 12 °Brix correspondem ao índice de refração de uma solução de 12 g de sacarose em 100 g de solução na condição de referência. Em um mosto, trata-se de um equivalente; a tabela OIV é específica para a matriz e expressa resultados na referência de 20 °C.'),
      sec('No laboratório do jogo','O refratômetro manual mostra a fronteira clara/escura na sua escala. O refratômetro digital de bancada tem visual inspirado no Abbemat. A escala, a precisão e a indicação de foco da simulação não são especificações do fabricante.'),
    ], [refs.brix,refs.refrat]),
  doc('zero-e-interferencias-brix','Refratometria: zero, prisma e interferências','tecnicas',
    'Calibrar o zero não remove os efeitos do álcool ou de uma amostra inadequada.', ['refratômetro','calibração','zero','água destilada','sacarose','temperatura','turbidez','Brix'], [
      sec('Ajuste e verificação','No jogo, a água destilada verifica o zero. Uma referência apropriada diferente de zero ajuda a conferir outra região da escala. Enxágue e seque o prisma entre amostras; água residual dilui a próxima leitura, e resíduos da amostra anterior alteram o índice.'),
      sec('Antes de comparar','Deixe amostra e instrumento estabilizarem e observe condições de temperatura. Bolhas, partículas e distribuição incompleta atrapalham a leitura; em modelos manuais, ajuste o foco. Compensação de temperatura não corrige uma matriz diferente daquela para a qual a escala foi construída.'),
      sec('Decisão','Se leituras repetidas não concordam ou a água de verificação não retorna ao zero, não interprete a diferença como fermentação. Primeiro verifique instrumento, limpeza, temperatura e amostra.'),
    ], [refs.brix,refs.refrat,refs.seletividade]),
  doc('brix-aparente-e-alcool-potencial','°Brix aparente, açúcar residual e álcool potencial','conceitos',
    'São três grandezas distintas: o álcool formado muda a leitura do refratômetro.', ['Brix','açúcar residual','álcool potencial','chaptalização','mosto','fermentado','ABV'], [
      sec('Antes da fermentação','No mosto, a leitura de °Brix pode ajudar a estimar açúcar com a tabela apropriada. Transformar isso em álcool potencial exige hipóteses sobre o consumo do açúcar e o rendimento. É uma previsão, não o teor da bebida pronta.'),
      sec('Depois da fermentação','Etanol e outros solutos também afetam o índice de refração. Um mosto de 18 °Brix que passa a indicar 8 °Brix no jogo não perdeu necessariamente 10 g de açúcar por 100 g de solução e não produziu 10% vol. Use método adequado para açúcar residual ou teor alcoólico, conforme a pergunta.'),
      sec('Como usar a simulação','Compare tendências de °Brix aparente com os registros da rota. A correção e a previsão internas servem para explorar o modelo; não são tabela legal de chaptalização ou laudo de açúcar e álcool.'),
    ], [refs.brix,refs.alcool,refs.seletividade]),
  doc('phmetro-e-tampoes','pHmetro: eletrodo, tampões e estabilidade','laboratorio',
    'Os tampões ensinam ao instrumento como converter um sinal elétrico em pH.', ['pHmetro','pH','tampão','eletrodo','calibração','temperatura','ATC'], [
      sec('Medida e referências','pH descreve a atividade dos íons hidrogênio em escala logarítmica. O eletrodo de vidro fornece um sinal elétrico; soluções tampão de pH conhecido estabelecem a resposta. O valor de um tampão depende da temperatura.'),
      sec('No jogo','Use os tampões 7,00 e 4,00 na sequência indicada pelo pHmetro. Lavar entre soluções evita carregar uma para a outra. Aguarde estabilizar antes de registrar. A sonda de temperatura auxilia a correção da resposta do eletrodo; não faz amostras em temperaturas diferentes terem o mesmo pH.'),
    ], [refs.ph,refs.phIupac]),
  doc('ph-vs-acidez','pH e acidez titulável não são sinônimos','conceitos',
    'O pH indica a atividade do H⁺; a titulação indica quanto de base a amostra consome até um ponto definido.', ['pH','acidez total','acidez titulável','tamponamento','ácidos','ponto final'], [
      sec('Por que podem divergir?','Duas amostras podem ter o mesmo pH, mas consumir volumes diferentes de base. A composição dos ácidos, suas formas dissociadas e a capacidade tampão influenciam essa resposta. Uma unidade de pH representa um fator dez na atividade do H⁺, não dez vezes a acidez titulável.'),
      sec('Como registrar','Anote pH, temperatura e acidez titulável com a unidade e o ponto final. Exemplos: 56 meq/L ou 4,20 g/L expressos em ácido tartárico para a mesma medida, conforme a base de expressão. Isso não quer dizer que todo ácido presente seja tartárico.'),
    ], [refs.phIupac,refs.acidez]),
  doc('titulacao-e-branco','Titulação com NaOH: bureta, indicador e branco','tecnicas',
    'O volume de base consumido vira acidez apenas depois de interpretar o ponto final.', ['titulação','bureta','NaOH','fenolftaleína','branco','endpoint','pH 7','meq/L','duplicata'], [
      sec('Ponto final','Na bancada simulada, a fenolftaleína mostra a viragem: rosa forte representa excesso de titulante. O ponto final observado não é automaticamente o ponto de equivalência. A referência OIV de acidez total de vinho define ponto final em pH 7 e exclui a contribuição do CO₂; não é o mesmo ponto final da fenolftaleína no jogo.'),
      sec('Branco e cálculo','O branco estima consumo que não vem da amostra. No modelo didático, acidez (meq/L) = 1000 × N × (Vtotal − Vbranco) ÷ Valíquota, com volumes em mL e N em eq/L. Exemplo: 0,1 N, 5,6 mL corrigidos e alíquota de 10,0 mL resultam em 56 meq/L.'),
      sec('Controle de qualidade','Compare duplicatas da mesma amostra. Se houver bolha na ponta, leitura duvidosa, perda dos registros ou viragem ultrapassada, repetir o ensaio é melhor que fazer média de resultados problemáticos.'),
    ], [refs.acidez,refs.titulacao,refs.branco]),
  doc('acidez-volatil-cazenave-ferre','Acidez volátil e o conjunto Cazenave–Ferré','laboratorio',
    'A acidez volátil é uma fração da acidez, não outro nome para o pH.', ['Cazenave–Ferré','Cazenave-Ferré','borbulhador','arraste a vapor','condensador','NaOH','ácido acético','acidez volátil'], [
      sec('O que se separa','O arranjo didático de arraste a vapor, condensação e coleta separa compostos ácidos voláteis da fração menos volátil. Depois, a titulação do destilado estima a acidez volátil. Não passe diretamente da amostra de vinho para a titulação se a pergunta é sobre a fração volátil.'),
      sec('Método e expressão','A OIV define a contribuição dos ácidos da série acética, com correções para interferentes, entre eles o SO₂, conforme o método. Um resultado expresso em g/L de ácido acético não significa que só havia esse ácido. Na simulação, a unidade pode aparecer em g/100 mL; 0,10 g/100 mL equivalem a 1,00 g/L.'),
    ], [refs.volatil,refs.titulacao]),
  doc('densimetro-babo-e-alcoometro','Densímetro, escala Babo e alcoômetro','laboratorio',
    'O flutuador responde à densidade; a escala só é válida para a matriz prevista.', ['densímetro','alcoômetro','Babo','empuxo','densidade','temperatura','destilado'], [
      sec('Empuxo e temperatura','O densímetro afunda mais em um líquido menos denso. Leia a escala na condição apropriada; temperatura, bolhas aderidas e contato com a parede alteram a leitura. A massa por volume pode ser dada em g/mL; densidade relativa é uma razão sem unidade em temperaturas especificadas.'),
      sec('Escalas do jogo','A escala Babo representa uma estimativa de açúcar em mosto, e o alcoômetro usa uma escala para mistura hidroalcoólica. Açúcar, extrato e CO₂ influenciam a leitura na bebida inteira. Não use a conversão simulada de Babo/°Brix, nem a indicação do alcoômetro no vinho, como análise oficial.'),
    ], [refs.densidade,refs.alcool]),
  doc('picnometro-e-balanca','Picnômetro e balança: densidade por pesagem','tecnicas',
    'O mesmo volume de dois líquidos pode ter massas diferentes.', ['picnômetro','balança analítica','tara','banho','densidade','bolha','20 °C'], [
      sec('A conta','Densidade = (massa do picnômetro cheio − massa do picnômetro vazio) ÷ volume do picnômetro. Comparar massas de água e amostra no mesmo volume e na temperatura definida permite calcular uma densidade relativa. Não confunda a marca do frasco com tara.'),
      sec('Erros simulados','Bolha dentro do frasco diminui a massa medida; líquido aderido por fora a aumenta. A balança sem nivelamento, com portas abertas ou leitura instável também compromete o resultado. Controle a temperatura do banho e repita pesagens coerentes.'),
    ], [refs.densidade,refs.volume]),
  doc('teor-alcoolico-referencia','Teor alcoólico em % vol.: o que a medida significa','conceitos',
    'O método de referência avalia a fração hidroalcoólica, sem confundir extrato com etanol.', ['etanol','metanol','ABV','teor alcoólico','destilação','20 °C','vinho'], [
      sec('Definição','Um resultado de 11,5% vol. indica 11,5 litros de etanol por 100 litros da solução hidroalcoólica de densidade igual à do destilado, com os volumes referidos a 20 °C na definição do método OIV. Não é porcentagem em massa.'),
      sec('Matriz e método','Na referência OIV, determina-se a densidade do destilado obtido pelo método e converte-se pela tabela hidroalcoólica. A densidade da bebida inteira também depende de açúcar e extrato. O teor alcoólico não mede metanol, contaminantes nem segurança para consumo.'),
    ], [refs.alcool,refs.densidade]),
  doc('abvaluer-intervalo-e-diluicao','ABVALUER: faixa, padrões e diluição','laboratorio',
    'Uma leitura tem sentido apenas dentro da faixa apropriada e com fator conhecido.', ['ABVALUER','ABV','diluição','calibração','padrões','antiespumante','volatilidade'], [
      sec('O aparelho do jogo','O equipamento simula padrões, estabilização e detecção da fase de vapor. O antiespumante evita que a espuma atrapalhe a leitura; presença de resíduo ou amostra fora da faixa pode distorcer o visor. Os controles virtuais não substituem o manual do aparelho real.'),
      sec('Faixas publicadas pelo fabricante','A NOWA apresenta o ABVALUER ONE com medida direta até 6,0% ABV e o ABVALUER LOW até 2,5% ABV. São variantes diferentes: faixa virtual, faixa direta e faixa ampliada por procedimento de diluição não são a mesma coisa. Para uso real, consulte o manual da variante e a validação da matriz.'),
      sec('Exemplo de leitura simulada','Se o volume final é cinco vezes o da alíquota e o resultado da amostra diluída é 2,30% vol., a conta dá 2,30 × 5 = 11,50% vol. da original. Isso não significa que o sensor mediu 11,50% diretamente. Verifique se a leitura diluída ficou dentro da faixa aplicável.'),
    ], [refs.one,refs.low,refs.manual]),
  doc('iodo-amido-e-amostragem','Iodo, amido e o ensaio no vidro de relógio','tecnicas',
    'A cor indica estruturas de amido nas condições do ensaio, não sua porcentagem.', ['iodo','Lugol','amido','amilose','maltagem','mosturação','vidro de relógio'], [
      sec('A cor','Espécies de iodo/iodeto associam-se às hélices de amilose, produzindo coloração escura característica. Na rota de cerveja, uma gota positiva sugere que há amido detectável na alíquota testada. Cor da amostra e partículas escuras podem atrapalhar a observação.'),
      sec('O que não conclui','Cor fraca ou ausência de azul não provam que todo amido do lote foi hidrolisado. Uma amostra sem amido detectável ainda pode conter açúcares e dextrinas; o teste não mede teor alcoólico, poder fermentativo nem esterilidade.'),
    ], [refs.iodo,refs.seletividade]),
  doc('co2-manometro-e-afrometro','CO₂ dissolvido, pressão e afrômetro','laboratorio',
    'A pressão na garrafa é uma medida indireta e depende das condições do ensaio.', ['CO2','carbonatação','afrômetro','manômetro','pressão','temperatura','equilíbrio'], [
      sec('Por que a leitura varia?','Numa garrafa fechada, CO₂ reparte-se entre líquido e espaço acima dele. Pressão e temperatura influenciam o equilíbrio. Mudar a temperatura muda a pressão sem que isso signifique adicionar CO₂; a agitação acelera a aproximação do equilíbrio.'),
      sec('No jogo','A leitura espera condições simuladas de equilíbrio. Fale em pressão medida e teor de CO₂ estimado, com unidade e temperatura. A escala interna não valida garrafas nem ensaios reais: recipientes pressurizados exigem equipamento apropriado e supervisão.'),
    ], [refs.gas,refs.seguranca]),
  doc('fermentacao-alcoolica','Fermentação alcoólica: do açúcar ao etanol','conceitos',
    'Leveduras transformam parte do açúcar em etanol e dióxido de carbono.', ['fermentação alcoólica','levedura','Saccharomyces','etanol','CO2','vinho','cerveja','hidromel','pão'], [
      sec('Transformação','Como balanço simplificado, C₆H₁₂O₆ → 2 C₂H₅OH + 2 CO₂. Na prática, parte dos açúcares também sustenta crescimento celular e outros produtos. Na massa de pão, o gás ajuda a expandir a massa; na bebida, o etanol pode permanecer dissolvido.'),
      sec('Na simulação','As rotas de vinho, cerveja e hidromel têm momentos de fermentação; nas rotas de destilados, a destilação vem depois da produção de etanol. Bolhas são uma pista de processo, não confirmação de teor alcoólico nem de que a transformação acabou. Compare registros e análises.'),
    ], [refs.cultura,refs.alcool]),
  doc('fermentacao-latica-e-malolatica','Fermentação lática e transformação malolática','conceitos',
    'Lactato pode vir do metabolismo de açúcares ou, no vinho, da conversão do ácido málico.', ['fermentação lática','malolática','ácido málico','ácido lático','lactato','iogurte','kefir','conservas','vinho'], [
      sec('Alimentos fermentados','Em iogurtes e conservas, bactérias láticas aproveitam açúcares e formam lactato/ácido lático. Nem todo processo lático gera os mesmos produtos; culturas mistas, como no kefir, incluem leveduras e podem produzir outros compostos e gás.'),
      sec('No vinho','Na transformação malolática, bactérias convertem ácido málico em ácido lático e CO₂. O efeito enológico típico é diminuir a acidez titulável, com possível aumento de pH. Não é outra etapa de produção de etanol a partir do açúcar. Na rota, use o antes e o depois para interpretar, não para presumir que a queda ocorreu em todo lote.'),
    ], [refs.cultura,refs.malolatica]),
  doc('separacoes-clarificacao-e-destilacao','Filtrar, clarificar, macerar ou destilar?','tecnicas',
    'Cada operação muda a mistura de um jeito diferente e responde a uma pergunta própria.', ['filtração','decantação','clarificação','pectinase','macerador','alambique','destilação','condensador'], [
      tab('Compare as operações','Use o arranjo conforme a propriedade a explorar, não pela aparência das vidrarias.', ['Operação','Propriedade','No projeto'], [
        ['Decantação/filtração','Sedimentação ou retenção de partículas.','Separar material suspenso na clarificação. Não remove todo soluto dissolvido.'],
        ['Clarificação enzimática','Uma enzima pode reduzir certos polímeros; a pectinase atua sobre pectinas.','Relacionado à limpidez do mosto; não é esterilização.'],
        ['Maceração','Substâncias solúveis migram do sólido para o líquido.','Recipiente com frutas e ervas em infusão. Não cria etanol.'],
        ['Destilação','Vapor e líquido têm composições diferentes; o vapor é condensado.','Alambique e ensaios do laboratório. Não torna automaticamente uma bebida segura.'],
      ]),
    ], [refs.alcool,ref('OIV · Uso de enzimas para clarificação de mostos',oiv+'international-code-of-oenological-practices/part-ii-oenological-treatments-and-practices/musts/use-of-enzymes-for-the-clarification')]),
  doc('microscopia-e-contagem','Microscópio e Câmara de Neubauer','laboratorio',
    'Uma região de volume conhecido permite estimar a concentração na amostra.', ['Neubauer','microscopia','levedura','câmara','contagem','turbidez','viabilidade'], [
      sec('O que a Câmara de Neubauer acrescenta','A grade e a profundidade definem o volume observado. Dividir a contagem pelo volume e considerar a diluição dá uma estimativa de células por mL. Ver células não indica, por si só, quais estão vivas ou qual espécie está presente.'),
      sec('No jogo','Compare campos e não escolha apenas o mais cheio. A representação de leveduras é didática; não substitui um método validado de contagem ou viabilidade. Matéria em suspensão também pode parecer uma célula ou afetar uma leitura óptica.'),
    ], [ref('Marienfeld Superior · Câmara de Neubauer e grades de contagem','https://www.marienfeld-superior.com/counting-grids.html'),refs.seletividade]),
  doc('espectros-nao-sao-equivalentes','Sinal óptico e raios X: o que cada espectro mostra','conceitos',
    'Absorbância, espalhamento de luz e picos elementares não são medidas intercambiáveis.', ['espectrometria','EDX','EDS','raios X','absorbância','OD600','turbidez','Lei de Beer–Lambert'], [
      sec('Sinal óptico','A absorbância responde à luz transmitida em uma faixa de comprimento de onda; o espalhamento por células e partículas também pode reduzir a luz que chega ao detector. Uma estimativa por OD precisa de relação validada para a amostra, especialmente em suspensão turva.'),
      sec('Sinal em raios X','Em EDS com microscopia eletrônica, energias de raios X característicos ajudam a identificar elementos. Não fornecem automaticamente concentração de etanol, identidade de moléculas ou viabilidade celular. Telas da simulação são modelos explicativos, não laudos nem especificações de instrumentos reais.'),
    ], [refs.absorbancia,refs.eds,refs.seletividade]),
  doc('seguranca-e-descarte','Segurança da bancada e descarte','tecnicas',
    'Identificar a peça e o risco vem antes de escolher o que fazer.', ['segurança','EPI','rótulo','descarte','capela','NaOH','vidro quebrado','pressão'], [
      sec('Antes de agir','Reconheça o risco, avalie a situação, reduza a exposição e saiba como agir em emergência. Em laboratório real, siga o docente ou responsável, as fichas de segurança e as regras locais. A simulação não autoriza aquecimento, pressurização, destilação ou trabalho com reagentes fora de ambiente adequado.'),
      sec('Depois do ensaio','Não misture resíduos por conta própria nem descarte na pia sem orientação. Use recipientes identificados e mantenha vidro quebrado separado dos resíduos químicos conforme o procedimento do laboratório. Não volte reagente já usado ao frasco original.'),
    ], [refs.seguranca,refs.residuos]),
  doc('registro-e-qualidade','Da leitura à decisão: repetir, reter ou liberar','tecnicas',
    'Um número sem unidade, condições e identificação da amostra não sustenta a decisão.', ['laudo','amostragem','lote','controle de qualidade','duplicata','rastreabilidade','liberação','retenção'], [
      sec('O registro mínimo','Inclua amostra/lote, etapa, data, instrumento/método, temperatura quando relevante, unidade, calibração ou verificação e resultado. Indique se é medição, estimativa ou valor do simulador. Para comparar antes e depois, mantenha condições compatíveis.'),
      sec('Decida pelo conjunto','Resultado fora da faixa, duplicatas discrepantes ou condição inadequada pedem nova amostra ou revisão do método. Não libere um lote com base apenas em uma leitura de pH, °Brix, densidade ou ABV. No jogo, as metas servem para aprender; não são padrões legais de identidade, qualidade ou consumo.'),
    ], [refs.seletividade,refs.volume,refs.alcool]),
];