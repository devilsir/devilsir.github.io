/* Banco dos desafios: perguntas, contas sorteadas e tarefas feitas na própria bancada. */
(function (raiz) {
  'use strict';
  const n = (min, max, passo) => { const p = passo || 1; return Math.round((min + Math.random() * (max - min)) / p) * p; };
  const br = (v, c) => v.toLocaleString('pt-BR', { maximumFractionDigits: c === undefined ? 2 : c });
  const embaralhar = l => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* A primeira opção é a certa; a ordem é sorteada na hora. */
  const PERGUNTAS = [
    ['Você quer saber o efeito da temperatura na extração. Como montar os dois preparos?', ['Mudar só a temperatura e manter o resto igual.', 'Mudar a temperatura e a moagem juntas.', 'Usar café em um e só açúcar no outro.'], 'Quando só uma variável muda, a diferença no resultado vem dela.'],
    ['Por que o pó fino extrai mais que o grão inteiro?', ['Tem mais superfície em contato com a água.', 'Tem mais cafeína por grama.', 'Pesa menos que o grão.'], 'Moer não cria cafeína. Só expõe mais área para a água alcançar.'],
    ['O que o filtro de papel segura?', ['As partículas sólidas do pó.', 'A cafeína dissolvida.', 'A cor da bebida.'], 'O que está dissolvido atravessa o papel junto com a água. O sólido fica.'],
    ['Dobrou o volume só com água. O que acontece com a concentração?', ['Cai pela metade.', 'Continua igual.', 'Dobra.'], 'A mesma quantidade de soluto agora ocupa o dobro do volume.'],
    ['Ao diluir com água, o que não muda?', ['A massa de soluto.', 'O volume.', 'A concentração.'], 'É por isso que C₁ × V₁ = C₂ × V₂: os dois lados valem a mesma massa.'],
    ['Sobrou açúcar no fundo mesmo depois de mexer bastante. O que isso indica?', ['A solução está saturada.', 'O açúcar não se dissolve em café.', 'A água evaporou.'], 'Naquela temperatura, a água já dissolveu o máximo que conseguia.'],
    ['Qual destas trocas faz mais açúcar caber na mesma água?', ['Aquecer a água.', 'Mexer mais depressa.', 'Trocar o copo por um maior.'], 'Mexer acelera, mas não aumenta o limite. A temperatura aumenta.'],
    ['Para que serve o indicador na titulação?', ['Mudar de cor numa faixa de pH.', 'Acelerar a neutralização.', 'Medir o volume que saiu da bureta.'], 'A mudança de cor avisa que o pH passou por aquela faixa.'],
    ['Na equivalência da reação 1:1, o que se pode afirmar?', ['Os mols de base e de ácido são iguais.', 'Os volumes de base e de ácido são iguais.', 'O pH é sempre 7.'], 'Volume igual só acontece se as concentrações também forem iguais. E, com ácido fraco, o pH passa de 7.'],
    ['Por que o alaranjado de metila não serve para esta amostra de ácido fraco?', ['Ele vira antes da equivalência.', 'Ele reage com todo o ácido.', 'Ele só funciona com base fraca.'], 'A faixa dele vai de 3,1 a 4,4. A equivalência aqui fica perto de pH 7,2.'],
    ['A luz do sol atravessa dois copos iguais de café. A mancha de um é bem mais escura. O que isso sugere?', ['Ele tem mais café dissolvido por litro.', 'Ele está mais quente.', 'O vidro dele é mais fino.'], 'Quanto maior a concentração, mais luz é absorvida no caminho.'],
    ['Um café passou depressa demais e ficou fraco. Qual ajuste ajuda sem usar mais pó?', ['Moer mais fino.', 'Usar grãos inteiros.', 'Usar água fria.'], 'Pó mais fino segura a água por mais tempo e tem mais superfície.']
  ];
  const AFIRMACOES = [
    ['Misturar volumes iguais de água a 100 °C e a 20 °C dá uma temperatura entre as duas.', true, 'Sem perdas de calor, fica perto de 59 °C.'],
    ['Mexer o café aumenta a quantidade máxima de açúcar que ele dissolve.', false, 'Mexer só faz chegar mais rápido ao mesmo limite.'],
    ['A cor escura do café vem da cafeína.', false, 'A cafeína é incolor. A cor vem de substâncias formadas na torra.'],
    ['Depois de coar, parte da água fica presa no pó.', true, 'Cerca de 2 g de água por grama de pó. Por isso sai menos bebida do que a água que entrou.'],
    ['Todo indicador muda de cor exatamente em pH 7.', false, 'Cada um tem a sua faixa. A fenolftaleína vira entre 8,2 e 10.'],
    ['Duas soluções com a mesma massa de soluto têm sempre a mesma concentração.', false, 'Depende também do volume em que o soluto está espalhado.'],
    ['Uma solução pode ser incolor e ainda assim estar concentrada.', true, 'Água com muito açúcar é incolor. A cor só informa sobre substâncias que absorvem luz visível.'],
    ['Esfriar uma solução saturada de açúcar pode fazer cristais aparecerem.', true, 'O limite de solubilidade cai com a temperatura e o excesso volta a ser sólido.']
  ];
  /* Contas com números sorteados que dão resultado limpo. */
  const CONTAS = [
    () => { const m = n(4, 30), V = n(2, 10) * 50; return { texto: `Há ${m} g de açúcar dissolvidos em ${V} mL de solução. Qual é a concentração em g/L?`, valor: m * 1000 / V, un: 'g/L', dica: `${m} g ÷ ${br(V / 1000, 3)} L` }; },
    () => { const C2 = n(2, 12), k = n(2, 5), V1 = n(2, 8) * 25; return { texto: `Você tem ${V1} mL de café a ${C2 * k} g/L e quer chegar a ${C2} g/L. Qual deve ser o volume final, em mL?`, valor: V1 * k, un: 'mL', dica: `V₂ = ${C2 * k} × ${V1} ÷ ${C2}` }; },
    () => { const C2 = n(2, 10), k = n(2, 4), V1 = n(2, 6) * 50; return { texto: `Quantos mL de água é preciso juntar a ${V1} mL de café a ${C2 * k} g/L para ficar com ${C2} g/L?`, valor: V1 * (k - 1), un: 'mL', dica: `O volume final é ${V1 * k} mL. Tire os ${V1} mL que já estavam no copo.` }; },
    () => { const Va = n(2, 5) * 5, Vb = n(4, 40) / 2, M = n(1, 5) * 0.02; return { texto: `${Va} mL de ácido chegaram à equivalência com ${br(Vb, 1)} mL de NaOH a ${br(M, 2)} mol/L. Qual é a concentração do ácido, em mol/L? A reação é 1:1.`, valor: M * Vb / Va, un: 'mol/L', dica: `Cₐ = ${br(M, 2)} × ${br(Vb, 1)} ÷ ${Va}` }; },
    () => { const q = n(1, 4) * 50, f = n(1, 4) * 50; return { texto: `Misture ${q} mL de água a 90 °C com ${f} mL a 20 °C, sem perder calor. Qual é a temperatura final, em °C?`, valor: (q * 90 + f * 20) / (q + f), un: '°C', dica: `(${q} × 90 + ${f} × 20) ÷ ${q + f}` }; },
    () => { const g = n(8, 30); return { texto: `Um café foi feito com ${g} g de pó. Cada grama tem 8 mg de cafeína e a água levou 75% dela. Quantos mg de cafeína foram para a bebida?`, valor: g * 6, un: 'mg', dica: `${g} × 8 × 0,75` }; }
  ];
  /* Feitas na bancada: o próprio experimento é a resposta. */
  const TAREFAS = [
    () => { const C2 = n(4, 14), k = n(2, 4), V1 = n(2, 4) * 25; return { lugar: 'diluir', C1: C2 * k, V1, alvo: C2, texto: `Dilua ${V1} mL de café a ${C2 * k} g/L até chegar a ${C2} g/L.` }; },
    () => ({ lugar: 'titular', texto: 'Descubra a concentração desta amostra. Pare quando o indicador virar.' }),
    () => { const f = n(0, 1) ? [250, 340] : [400, 480]; return { lugar: 'preparo', de: f[0], ate: f[1], texto: `Passe um café com 15 g de pó e 250 mL de água que fique entre ${f[0]} e ${f[1]} mg/L de cafeína. Mude moagem, coador e temperatura.` }; }
  ];

  function rodada() {
    const p = embaralhar(PERGUNTAS).slice(0, 3).map(([texto, op, ideia]) => ({ tipo: 'escolha', texto, opcoes: embaralhar(op), certa: op[0], ideia }));
    const a = embaralhar(AFIRMACOES).slice(0, 2).map(([texto, v, ideia]) => ({ tipo: 'escolha', texto, opcoes: ['Verdadeiro', 'Falso'], certa: v ? 'Verdadeiro' : 'Falso', ideia }));
    const c = embaralhar(CONTAS).slice(0, 2).map(f => ({ tipo: 'conta', ...f() })), t = embaralhar(TAREFAS).slice(0, 2).map(f => ({ tipo: 'bancada', ...f() }));
    return [p[0], a[0], c[0], t[0], p[1], c[1], a[1], p[2], t[1]];
  }
  /* Aceita 1.250,5 · 1250,5 · 1250.5 · 0,04 */
  function numero(t) {
    let s = String(t).trim().replace(/\s/g, ''); if (!/^-?[\d.,]+$/.test(s)) return NaN;
    if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.'); else if (/^-?[1-9]\d{0,2}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
    return s === '' || s === '.' ? NaN : Number(s);
  }
  const D = { rodada, numero, br, PERGUNTAS, AFIRMACOES, CONTAS, TAREFAS };
  if (typeof module !== 'undefined' && module.exports) module.exports = D; else raiz.Desafios = D;
})(typeof window !== 'undefined' ? window : globalThis);
