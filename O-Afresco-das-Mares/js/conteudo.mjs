export const zonas = [
  {nome:'A vela', x:.345, y:.506, frontal:'O branco forma um triângulo entre o mastro e a borda do barco. Traços em ocre acompanham a dobra do tecido.', rasante:'As marcas do pincel seguem a curva da vela. O branco se mantém no mesmo plano da pintura ao redor.', inferir:'O contorno pode ter sido pintado para representar luz no tecido.', girar:'Gire o sol no aro da lupa. A sombra pintada não sai do lugar.'},
  {nome:'O veio branco', x:.595, y:.689, frontal:'Uma faixa branca irregular cruza os traços azuis do mar. As bordas se desfazem em pontos claros.', rasante:'Grãos angulosos projetam pequenas sombras sobre o azul. A faixa se eleva e atravessa pinceladas em direções diferentes.', inferir:'Há material sobre a pintura. Só a sombra não revela sua composição.', girar:'Gire o sol no aro da lupa. A sombra de cada grão muda de lado.'},
  {nome:'O azul intacto', x:.813, y:.65, frontal:'Há faixas turquesa e azuis, sem uma linha branca contínua. O brilho varia ao longo da onda.', rasante:'O grão fino do reboco aparece entre as pinceladas. Aqui não se vê o relevo agrupado do veio.', inferir:'Este trecho serve de referência visual para a textura da parede.', girar:'Gire o sol no aro da lupa. Só a textura do reboco responde.'}
]
export const evidencias = [
  ['O veio faz sombra e cruza pinceladas.', 'Esse relevo favorece a ideia de material sobreposto. A luz revela a forma, sem identificar a substância.'],
  ['A vela clara segue o desenho e não se eleva.', 'A vela mostra que parte do branco parece intencional. Compare também o relevo do veio.'],
  ['O azul vizinho não tem os mesmos grãos altos.', 'A área vizinha ajuda a distinguir a textura habitual do reboco de um relevo localizado.'],
  ['Ao secar, só a amostra com sal formou cristais.', 'O controle isola o efeito do sal na maquete. O resultado torna esse mecanismo plausível para o mural.'],
  ['O pôr do sol destaca os tons dourados.', 'A cor da luz muda a aparência do conjunto, mas não distingue pigmento de depósito.']
]
export const leituras = [
  ['Os indícios são compatíveis com um depósito de sais.', '“Compatíveis” mantém aberta a possibilidade de outras causas.'],
  ['Todo o branco parece ter sido pintado na festa.', 'Essa leitura explica a vela. Como explicaria os grãos que fazem sombra e cortam o desenho?'],
  ['O veio permanece sem explicação.', 'É prudente reconhecer a dúvida. A comparação permite propor um mecanismo possível, mesmo sem identificar o material.']
]
export const limites = [
  ['A composição e a história da umidade ainda exigem investigação.', 'Você separou uma hipótese sobre o processo da identificação química e da origem da água.'],
  ['Ainda não sabemos quando o veio surgiu.', 'A data está em aberto. A composição também permanece desconhecida, pois o sal do ensaio é fictício.'],
  ['Ainda não sabemos se o veio vai crescer.', 'O modelo não prevê o futuro da obra. Ele também não determina a origem nem a espécie química do material.']
]
export const previsoes = ['Só a amostra B, com sal, formará cristais.', 'As duas amostras formarão cristais.', 'Nenhuma das amostras formará cristais.']
// Solubilidade aproximada em g por mL de água, entre 20 e 25 °C. O sal-modelo é
// fictício e conduz a investigação. Os outros três aparecem em paredes de verdade.
export const sais = [
  {nome:'Sal-modelo', formula:'MX', cation:'M⁺', anion:'X⁻', s:.10, forma:'cubo', reacao:['MX (s)','M⁺ (aq) + X⁻ (aq)'], nota:'Fictício. Os números redondos ajudam a enxergar o limite de 10 mL.'},
  {nome:'Halita', formula:'NaCl', cation:'Na⁺', anion:'Cl⁻', s:.36, forma:'cubo', reacao:['NaCl (s)','Na⁺ (aq) + Cl⁻ (aq)'], nota:'O sal de cozinha. A maresia o leva até a parede, onde cresce em cubos. É tão solúvel que 1 g só começa a cristalizar abaixo de 2,8 mL.'},
  {nome:'Salitre', formula:'KNO₃', cation:'K⁺', anion:'NO₃⁻', s:.32, forma:'agulha', reacao:['KNO₃ (s)','K⁺ (aq) + NO₃⁻ (aq)'], nota:'Vem de solos com matéria orgânica e sobe com a umidade. Forma agulhas finas, a penugem branca das paredes antigas.'},
  {nome:'Gipsita', formula:'CaSO₄·2H₂O', cation:'Ca²⁺', anion:'SO₄²⁻', s:.0026, forma:'lamina', reacao:['CaSO₄·2H₂O (s)','Ca²⁺ (aq) + SO₄²⁻ (aq) + 2 H₂O (l)'], nota:'Quase insolúvel: 1 g pediria uns 385 mL de água. Aqui ela já começa sólida, por isso só molhar a parede quase não a remove.'}
]

// Pigmentos possíveis em um afresco. A obra é fictícia e nada foi analisado.
export const cores = [
  [.21,.8,3.2,'Vermelho do manto','Fe₂O₃','#b3201b','Hematita, o ocre vermelho. O ferro já está oxidado, então a cor resiste à cal, à luz e aos séculos.'],
  [.747,.32,4.2,'Dourado do sol','FeO(OH)','#f0b93f','Goethita, o ocre amarelo. Aquecida, perde água e vira a hematita do manto: 2 FeO(OH) → Fe₂O₃ + H₂O.'],
  [.62,.78,2.7,'Azul do mar','CaCuSi₄O₁₀','#1748a8','Azul egípcio, um dos primeiros pigmentos sintéticos. Areia, cal e cobre se transformavam no forno.'],
  [.32,.11,3.6,'Verde da cúpula','Fe²⁺ / Fe³⁺','#2f9a92','Terra verde, uma argila com ferro em dois estados de oxidação. O mesmo elemento do vermelho, em outra vizinhança.'],
  [.345,.506,4.6,'Branco das velas','CaCO₃','#f3e6c8','Cal. Ao secar, o reboco absorve gás carbônico e vira pedra: Ca(OH)₂ + CO₂ → CaCO₃ + H₂O. Essa reação prende todas as cores à parede.']
]
