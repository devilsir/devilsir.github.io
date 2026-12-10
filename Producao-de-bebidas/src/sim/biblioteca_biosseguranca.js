const ref=(nome,url,descricao,ano)=>({nome,url,tipo:'referência institucional',descricao,ano});
const sec=(titulo,texto)=>({titulo,texto});
const fontes={
  oms:ref('OMS · Manual de biossegurança laboratorial, 4ª ed.','https://www.who.int/publications/i/item/9789240011311',
    'Manual principal: avaliação de risco, escolha de barreiras, responsabilidades e resposta a incidentes.',2020),
  cabine:ref('OMS · Cabines de segurança biológica e outros dispositivos de contenção primária','https://www.who.int/publications/i/item/9789240011335',
    'Monografia da 4ª edição: proteção do operador, do ambiente e das amostras; diferença entre tipos de equipamento.',2020),
  risco:ref('OMS · Avaliação de risco em laboratórios','https://www.who.int/publications/i/item/9789240011458',
    'A escolha de controles depende do trabalho e do contexto, não apenas do nome do equipamento.',2020),
  residuos:ref('OMS · Descontaminação e gestão de resíduos','https://www.who.int/publications/i/item/9789240011359',
    'Monografia da 4ª edição sobre segregação, descontaminação e encaminhamento de resíduos.',2020),
  cdc:ref('CDC/NIH · Biosafety in Microbiological and Biomedical Laboratories, 6ª ed.','https://www.cdc.gov/labs/BMBL/index.html',
    'Apêndice A: cabines de segurança biológica, bancadas limpas e limites da radiação ultravioleta.',2020),
  anvisa:ref('Anvisa · Biossegurança e manutenção de equipamentos em laboratório de microbiologia clínica','https://www.gov.br/anvisa/pt-br/centraisdeconteudo/publicacoes/servicosdesaude/publicacoes/modulo-1-biosseguranca-e-manutencao-de-equipamentos-em-laboratorio-de-microbiologia-clinica',
    'Manual em português para consultar a terminologia, os equipamentos de proteção e as barreiras.',2013),
};

export const DOCS_BIOSSEGURANCA=[
  {
    id:'cabines-de-biosseguranca-e-fluxo',
    titulo:'Biossegurança: cabine, capela química e bancada de fluxo laminar',
    categoria:'laboratorio',locais:['Farmácia','Laboratório'],
    resumo:'As três podem parecer iguais por fora. Compare a direção do ar, o risco controlado e quem fica protegido.',
    tags:['biossegurança','segurança biológica','CSB','BSC','cabine de segurança biológica','classe II','capela química','capela de exaustão','bancada de fluxo laminar','clean bench','HEPA','aerossóis','exaustão','purificador de ar','UV','UV-C','ultravioleta','armário UV','HVAC'],
    secoes:[
      {
        titulo:'Quem ou o que fica protegido?',
        texto:'A escolha começa pelo tipo de risco. Um aerossol contém pequenas partículas ou gotículas suspensas no ar; não é a mesma coisa que um vapor químico. As funções abaixo não são intercambiáveis.',
        tabela:{cabecalho:['Equipamento','Função principal','O que não substitui'],linhas:[
          ['Cabine de segurança biológica (CSB), classe II','O fluxo de ar para dentro na abertura frontal e a filtragem ajudam a proteger quem opera, o ambiente e o material.','Não é capela química de uso geral. A presença de filtro HEPA não significa retenção de gases e vapores.'],
          ['Capela química de exaustão','Capta e encaminha contaminantes químicos do ar, como vapores. Sua prioridade é reduzir a exposição de quem trabalha.','Não garante proteção da amostra e não substitui uma CSB diante de risco biológico.'],
          ['Bancada de fluxo laminar (clean bench)','Fornece ar filtrado sobre a área de trabalho para proteger o material. Na versão horizontal, o ar sai em direção a quem opera.','Não protege quem opera nem o ambiente contra aerossóis gerados sobre a bancada. Não é uma CSB.'],
        ]},
      },
      sec('Filtro HEPA: partículas, não vapores',
        'HEPA é a sigla inglesa para filtro de partículas de alta eficiência. Ele retém partículas que passam pelo filtro; não é um sistema para remover gases e vapores nem significa que a superfície esteja estéril. Na CSB, o filtro é só uma parte da contenção: o fluxo de ar, a vedação e a condição do equipamento também importam. A certificação é uma verificação especializada do equipamento real.'),
      sec('O que a luz UV não resolve',
        'No modelo 3D, o brilho violeta dentro do armário indica uma demonstração. Ele não mede radiação ultravioleta (UV), não comprova descontaminação nem esteriliza uma amostra. Em um equipamento real, superfícies sombreadas ou encobertas não recebem a mesma exposição; a radiação também pode atingir olhos e pele. A lâmpada não é requisito para a CSB e não substitui limpeza, descontaminação validada ou contenção adequada.'),
      sec('Onde comparar no jogo',
        'Na Farmácia didática, compare a cabine de segurança biológica com o purificador mural e com o tratamento de ar HVAC/HEPA. O purificador representa recirculação do ar do ambiente, não captura localizada de um risco na bancada. No Laboratório, compare com a capela química. As setas, luzes e visores são ilustrações, não medidas nem certificações de proteção.'),
    ],
    fontes:[fontes.cabine,fontes.cdc,fontes.anvisa],
  },
  {
    id:'contaminacao-cruzada-e-barreiras',
    titulo:'Contaminação cruzada, paramentação e zonas',
    categoria:'conceitos',locais:['Farmácia','Laboratório'],
    resumo:'Um material pode chegar à amostra errada sem produzir cor, cheiro ou mudança visível. Entenda como as barreiras quebram esse caminho.',
    tags:['contaminação cruzada','biossegurança','paramentação','EPI','EPC','barreiras','zona limpa','zona de trabalho','fluxo de materiais','aerossol','gotículas','higiene das mãos','assepsia','rastreabilidade','dedos','superfícies'],
    secoes:[
      sec('O que é contaminação cruzada?',
        'É a transferência indesejada de material de um item, área ou amostra a outro. Pode acontecer por contato direto, objetos compartilhados, mãos e luvas, respingos ou aerossóis. O aspecto normal de um frasco não mostra se houve transferência. Uma amostra pode se contaminar sem que o trabalhador se exponha; uma exposição também pode ocorrer sem que a amostra pareça diferente.'),
      sec('Barreiras que se complementam',
        'A cabine é um exemplo de equipamento de proteção coletiva (EPC). Avental, luvas e proteção dos olhos, quando indicados pela avaliação de risco, são exemplos de equipamento de proteção individual (EPI). Paramentação é usar esses itens de forma adequada à atividade. Higiene das mãos, capacitação, controle de acesso e organização do espaço continuam importantes: usar luvas não impede que as próprias luvas carreguem contaminação entre superfícies.'),
      sec('Zonas e fluxo de materiais',
        'Separar materiais limpos, área de trabalho e itens usados reduz o cruzamento de caminhos. Uma zona limpa não é necessariamente estéril. Evite confundir fluxo de materiais, que é a sequência e o trajeto dos objetos, com fluxo de ar, que é a direção do ar no equipamento. Em uma cabine real, a arrumação só ajuda se não comprometer suas grelhas e seu fluxo.'),
      sec('Exemplo na galeria',
        'Imagine o mesmo par de luvas tocando um frasco de demonstração usado e, depois, um controle que deveria estar limpo. Essa passagem cria um caminho possível de contaminação, mesmo quando os dois frascos parecem idênticos. Compare a separação de materiais na zona da Farmácia com a separação física representada pelo isolador de envase. Eles mostram conceitos de barreira diferentes.'),
    ],
    fontes:[fontes.oms,fontes.risco,fontes.cabine],
  },
  {
    id:'biosseguranca-residuos-e-incidentes',
    titulo:'Biossegurança: resíduos, incidentes e rastreabilidade',
    categoria:'tecnicas',locais:['Farmácia','Laboratório'],
    resumo:'Uma suspeita não se resolve liberando o lote. Saiba por que é importante parar, separar e comunicar.',
    tags:['biossegurança','resíduo biológico','resíduos','descarte','incidente','derramamento','suspeita de contaminação','segregação','perfurante','perfurocortante','descontaminação','controle de qualidade','rastreabilidade','não conformidade','recipiente identificado','autoclave'],
    secoes:[
      sec('Suspeita de contaminação: parar, separar, comunicar',
        'No exercício do jogo, interrompa a atividade simulada, sinalize a área ou coloque o lote em espera e comunique a suspeita ao responsável. Preserve a identificação dos itens e registre o que foi observado. Não tente provar que está tudo bem pelo aspecto do material, recolocar o lote no fluxo ou improvisar limpeza e descarte. Em um laboratório real, siga o plano local de resposta a incidentes sob orientação da equipe responsável.'),
      sec('Resíduos diferentes seguem caminhos diferentes',
        'Segregação significa separar o resíduo pela natureza do risco no ponto em que ele é gerado. Resíduo biológico, químico, comum e perfurocortante não são categorias intercambiáveis. Um perfurocortante apresenta risco de ferimento e requer recipiente próprio. A identificação ajuda a evitar trocas e decisões pela aparência. Resíduos com riscos combinados precisam de avaliação, não de um atalho para qualquer uma das lixeiras.'),
      sec('Limpeza, descontaminação e esterilização não são a mesma coisa',
        'Limpeza remove sujeira. Descontaminação reduz ou remove o perigo de um material ou superfície para a finalidade prevista. Esterilização exige um processo validado para tornar um item livre de microrganismos viáveis. O equipamento fechado, uma luz acesa ou uma indicação animada não provam nenhum desses resultados. A autoclave do jogo exemplifica um tipo de equipamento, não valida o tratamento de qualquer resíduo.'),
      sec('Para que serve registrar?',
        'O registro permite identificar quais materiais, áreas ou lotes podem ter sido atingidos. Isso ajuda a equipe a decidir o que fica separado e o que precisa ser avaliado antes de voltar ao fluxo. A rastreabilidade liga identificação, etapa e decisão; não é só um número no rótulo.'),
    ],
    fontes:[fontes.oms,fontes.residuos,fontes.anvisa],
  },
];

export const REL_BIOSSEGURANCA={
  'cabines-de-biosseguranca-e-fluxo':['contaminacao-cruzada-e-barreiras','biosseguranca-residuos-e-incidentes','seguranca-e-descarte'],
  'contaminacao-cruzada-e-barreiras':['cabines-de-biosseguranca-e-fluxo','biosseguranca-residuos-e-incidentes'],
  'biosseguranca-residuos-e-incidentes':['contaminacao-cruzada-e-barreiras','cabines-de-biosseguranca-e-fluxo','seguranca-e-descarte'],
  'seguranca-e-descarte':['cabines-de-biosseguranca-e-fluxo','biosseguranca-residuos-e-incidentes'],
};
