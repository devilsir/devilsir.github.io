export const chapters=[[0,'A gota'],[15,'A levedura'],[33,'A fermentação'],[53,'A bolha']];
export const captions=[
 [1.1,5.35,'A luz da cantina atravessa a taça. Uma gota cai.'],
 [5.55,9.05,'O que aconteceu com o açúcar da uva até aqui?'],
 [9.3,13.85,'Vamos voltar ao mosto, o suco da uva em fermentação.'],
 [14.2,19.35,'Entre os açúcares do mosto vive uma levedura, um fungo de uma só célula.'],
 [19.55,24.35,'Na parede da célula-mãe surge um broto. Aqui, ele cresce em poucos segundos.'],
 [24.55,28.85,'O broto se desenvolve e pode se separar como célula-filha.'],
 [29,32.1,'Agora, um esquema mostra o que acontece dentro da levedura.'],
 [32.2,36.95,'A glicose é um dos açúcares da uva. Ela contém seis átomos de carbono.'],
 [37.15,41.55,'Na glicólise, uma glicose origina dois piruvatos, com três carbonos cada.'],
 [41.75,45.75,'Cada piruvato libera CO₂ e forma acetaldeído.'],
 [45.95,49.25,'A levedura reduz o acetaldeído a etanol.'],
 [49.4,52.25,'Cada glicose rende duas moléculas de etanol e duas de CO₂.'],
 [52.4,57.2,'De volta ao vinho, agora um espumante. Há muito CO₂ dissolvido.'],
 [57.35,61.7,'Muitas moléculas de CO₂ entram em uma pequena bolsa de gás. A bolha cresce.'],
 [61.85,65.93,'A bolha sobe até a superfície e se rompe.'],
 [66.1,70.3,'Em vinhos tranquilos, essa efervescência costuma ser discreta ou imperceptível.']
];
export const facts={
 'Gota':'A tensão superficial tende a arredondar a gota. O alongamento foi acentuado para acompanhar a queda.',
 'Superfície':'A luz muda de direção entre o ar e o vinho. Essa refração ajuda a revelar a curvatura do líquido.',
 'Cristal':'O vidro reflete parte da luz e transmite outra parte. A taça funciona como uma lente curva.',
 'Ondas':'O impacto desloca o líquido e cria ondas que se propagam para longe do centro.',
 'Levedura':'Saccharomyces cerevisiae mede poucos micrômetros. O grande compartimento interno ilustrado é um vacúolo.',
 'Broto':'O broto cresce ligado à célula-mãe. A formação da célula-filha foi acelerada para caber no filme.',
 'Parede celular':'Uma parede resistente dá sustentação à levedura. A membrana fica logo abaixo.',
 'Glicose':'C₆H₁₂O₆. O anel mostrado contém cinco carbonos e um oxigênio. O sexto carbono fica fora do anel.',
 'Oxigênio':'As esferas marfim indicam oxigênios. Os hidrogênios foram omitidos para destacar o percurso dos carbonos.',
 'Glicólise':'Uma série de reações no citoplasma quebra a glicose em dois piruvatos e fornece energia à célula.',
 'Piruvato':'Cada piruvato contém três carbonos. Um sairá na forma de CO₂, os outros dois permanecerão no acetaldeído.',
 'Acetaldeído':'Este intermediário tem dois carbonos. Ao receber elétrons do NADH, ele dá origem ao etanol.',
 'Etanol':'Os dois carbonos dourados formam o esqueleto do etanol, C₂H₅OH. A esfera clara indica o oxigênio.',
 'CO₂':'O dióxido de carbono tem geometria linear. O carbono azul fica entre os dois oxigênios.',
 'Bolha':'Uma bolsa microscópica de gás pode iniciar uma bolha. O CO₂ dissolvido se difunde para dentro dela, que cresce e sobe.',
 'CO₂ dissolvido':'No espumante, a abertura da garrafa reduz a pressão. O líquido passa a liberar parte do gás que estava dissolvido.'
};
export const icons={
 movie:'<rect x="2" y="5" width="20" height="14" rx="3"/><path d="m10 9 5 3-5 3Z"/>',
 orbit:'<circle cx="12" cy="12" r="7"/><ellipse cx="12" cy="12" rx="12" ry="4" transform="rotate(-36 12 12)"/>',
 play:'<path fill="currentColor" d="M6 4.8q0-1.2 1.3-.5l12 7q1.1.7 0 1.4l-12 7q-1.3.7-1.3-.5Z"/>',
 pause:'<path stroke-width="4" d="M8 5v14M16 5v14"/>',
 mute:'<path d="M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5"/>',
 on:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6m3-9q5 6 0 12"/>',
 voice:'<rect x="9" y="2.5" width="6" height="11.5" rx="3"/><path d="M5 11.5a7 7 0 0 0 14 0M12 18.5V22"/>',
 voiceOff:'<rect x="9" y="2.5" width="6" height="11.5" rx="3"/><path d="M5 11.5a7 7 0 0 0 14 0M12 18.5V22M3 3l18 18"/>',
 settings:'<circle cx="12" cy="12" r="3.1"/><path d="m9 4 1-2h4l1 2 2 1 2-.2 2 3.3-1.3 2v3.8l1.3 2-2 3.3-2-.2-2 1-1 2h-4l-1-2-2-1-2 .2-2-3.3 1.3-2v-3.8L3 8.1l2-3.3L7 5Z"/>',
 full:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
 cc:'<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M10 10a2.6 2.6 0 1 0 0 4m8-4a2.6 2.6 0 1 0 0 4"/>',
 eye:'<path d="M1.5 12Q12 -3 22.5 12 12 27 1.5 12Z"/><circle cx="12" cy="12" r="3.2"/>',
 eyeOff:'<path d="m3 3 18 18M2 12q4-6 6-5M10 5q7-1 12 7l-3 4M2 12q6 9 14 6"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>',
 reset:'<path d="M4 5v6h6M4 11a8 8 0 1 1 2 7"/>'
};
