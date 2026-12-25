// Passo a passo de todas as bebidas: olha o estado real da estação e diz a próxima coisa a fazer.
// Cada passo tem `texto` (o que fazer), `porque` (a razão) e onde agir: máquina + controle, ponto de coleta,
// avanço de tempo, instrumento, decisão ou próxima etapa. `valor` é o alvo do controle, usado por "Fazer por mim".
import { instrumentosParaEnsaio, NOME_ENSAIO as NOMES } from './lab_catalogo.js';
import { proximoPassoVinho } from './tutorial_vinho.js';
import { aguaParaDiluir, acucarGLPorBrix, rhoSolucaoAcucar, volumesCO2, round } from '../sim/chem.js';
import { volumesTotais } from '../sim/process.js';
import { mesmaComposicao as mesma } from '../sim/lot.js';

const num = (v, casas = 1) => round(v, casas).toLocaleString('pt-BR', { maximumFractionDigits: casas });
/** Rótulo no meio da frase: "Mosto na tina" vira "mosto na tina"; siglas ficam como estão. */
export const rotuloMinusculo = (s) => (/^\p{Lu}\p{Ll}/u.test(s) ? s[0].toLowerCase() + s.slice(1) : s);
/** "o caldo decantado", "a cerveja": artigo pelo final da primeira palavra, com as exceções dos pontos de coleta. */
export const artigo = (s) => { const p = s.split(' ')[0].toLowerCase(); return `${/^(garrafa|carga|água|bebida|cachaça|cerveja|infusão|vodca|parcela)/.test(p) ? 'a' : /s$/.test(p) ? 'os' : 'o'} ${s}`; };
const primeiro = (x) => (Array.isArray(x) ? x[0] : x);

export function proximoPasso(app, reqs, decisaoFeita) {
  const { rotaMod, etapa, estacaoMontada: estacao, estado, lote } = app;
  if (rotaMod.id === 'vinho') return proximoPassoVinho(app, reqs, decisaoFeita);
  const { dados } = estado, { celula, maquinas, spec } = estacao, V = celula?.vasos ?? {}, g = spec.guia?.() ?? {};

  // ---------- peças para montar passos ----------
  const ctl = (m, id) => maquinas.find((x) => x.id === m)?.controles().find((c) => c.id === id);
  const ligado = (m, id) => !!ctl(m, id)?.valor;
  const operar = (maquina, id, texto, valor, porque) => ({ maquina, id, texto, valor, porque });
  const ligar = (m, id, texto, porque) => (ligado(m, id) ? null : operar(m, id, texto, true, porque));
  const desligar = (m, id, texto, porque) => (ligado(m, id) ? operar(m, id, texto, false, porque) : null);
  const tempo = (horas, texto, porque) => ({ horas, texto, porque });
  const espera = (texto, restaMin, porque, maquina) => ({ espera: true, texto, restaMin, porque, maquina });
  const proxima = (texto = 'Tudo pronto. Siga para a próxima etapa.', porque) => ({ proxima: true, texto, porque });
  const validos = (ponto, tipo) => app.ensaiosDe({ ponto, tipo }).filter((e) => e.resultado.valido !== false);
  const valorDe = (ponto, tipo) => validos(ponto, tipo).at(-1)?.resultado.valor;
  const nomePonto = (id) => rotuloMinusculo(estacao.pontos.find((p) => p.id === id)?.label ?? 'amostra da etapa');
  const amostras = (ponto) => app.amostras.filter((a) => (a.lotId === lote.id || a.lotId.startsWith(`${lote.id}-`)) && a.ponto === ponto && a.volumeML > 20);

  /** Pede coleta e análise. Com `atual`, só vale a leitura de uma amostra igual ao que está no tanque agora. */
  function medir(ponto, tipo, { atual, desde = -Infinity, porque } = {}) {
    const p = primeiro(ponto), t = primeiro(tipo);
    const serve = (a) => a && a.t >= desde && (!atual || mesma(a.props, atual));
    if (validos(p, t).some((e) => serve(app.amostras.find((a) => a.id === e.amostraId)) || (e.demonstracao && !atual))) return null;
    const a = amostras(p).findLast(serve);
    if (!a) return { ponto: p, texto: `Colete uma amostra: ${nomePonto(p)}.`, porque: porque ?? 'A amostra guarda o líquido como ele está agora, mesmo que o tanque mude depois.' };
    const [instr] = instrumentosParaEnsaio(t, t);
    return { instr, amostra: a.id, ensaio: t, alvo: `${NOMES[t] ?? t} (${nomePonto(p)})`, texto: `Meça ${NOMES[t] ?? t} no laboratório. A amostra é ${artigo(nomePonto(p))}.`, porque };
  }
  const medirPendentes = (porque) => { for (const r of reqs) if (!r.ok && r.ponto && r.ensaio) { const p = medir(r.ponto, r.ensaio, { porque }); if (p) return p; } return null; };
  const decidir = (texto, resposta, porque) => (decisaoFeita ? null : { decisao: true, texto, resposta, porque });
  /** O lote saiu da faixa e não há como corrigir aqui: aponta a etapa que precisa ser refeita. */
  const refazer = (id, texto, porque) => ({ refazer: rotaMod.etapas.findIndex((e) => e.id === id), texto, porque });

  /** Válvula, bomba, espera e desligar. `meta` programa o hidrômetro; sem ela, transfere tudo. */
  function transferir(lid, { nome, meta, ja, sobra = 1, porque } = {}) {
    const l = celula.linhas[lid], m = `linha:${lid}`, de = celula.vasos[l.de], para = celula.vasos[l.para];
    const falta = meta != null ? meta - (ja ?? l.transferido) : de.vol - (de.minimo ?? 0);
    if (falta <= (meta != null ? Math.max(.03, meta * .004) : sobra) || para.vol >= para.cap - .02) return l.bombaLigada ? operar(m, 'bomba', `Terminou. Desligue a bomba de ${nome}.`, false) : null;
    if (meta != null && de.vol < falta * .98) return refazer(etapa.id, `Não há ${nome} suficiente no tanque de origem. Recomece a etapa.`);
    if (meta != null && (l.meta == null || Math.abs(l.meta - l.transferido - falta) > Math.max(.06, falta * .02))) return operar(m, 'meta', `Programe o hidrômetro para ${num(falta, falta < 20 ? 2 : 1)} L e clique em Adicionar.`, round(falta, falta < 20 ? 2 : 1), porque ?? 'O hidrômetro desliga a bomba sozinho no volume certo.');
    const fechada = l.valv.indexOf(false);
    if (fechada !== -1) return operar(m, `v${fechada}`, `Abra a válvula de ${nome}.`, true, 'Bomba ligada contra válvula fechada não move nada.');
    if (l.bomba && !l.bombaLigada) return operar(m, 'bomba', `Ligue a bomba de ${nome}.`, true, porque);
    if (l.vazaoMax && l.vazao < l.vazaoMax * .2) return operar(m, 'vazao', `Aumente a vazão de ${nome}.`, round(l.vazaoMax * .25, 1), 'Neste ritmo a transferência não termina.');
    return espera(`Transferindo ${nome}. Faltam ${num(Math.max(0, falta), 0)} L.`, Math.max(0, falta) / Math.max(.1, l.vazao), null, m);
  }

  /** Aquece até `alvo` com o termostato e, se pedido, mantém por `min` minutos (contados em `feito`). */
  function aquecer(vaso, alvo, { nome, feito, min, tolerancia = 1.5, porque } = {}) {
    const v = V[vaso], m = `vaso:${vaso}`, de = nome.replace(/^a /, 'da ').replace(/^o /, 'do ');
    if (min != null ? feito >= min : v.props.tempC >= alvo - tolerancia) return null;
    if (v.termostato && Math.abs(v.setpoint - alvo) > .2) return operar(m, 'setpoint', `Programe o termostato ${de} para ${num(alvo)} °C.`, alvo, porque);
    const l = ligar(m, 'aquecer', `Ligue o aquecimento ${de}.`, porque);
    if (l) return l;
    if (v.potencia < .3) return operar(m, 'potencia', 'Aumente a potência do aquecedor.', .6, 'Com pouca potência, a espera fica longa demais.');
    const subir = Math.max(0, alvo - tolerancia - v.props.tempC) * v.vol / (Math.max(.05, v.potencia) * 60);
    if (min == null || subir > .1) return espera(`${nome[0].toUpperCase()}${nome.slice(1)} está a ${num(v.props.tempC, 0)} °C. Espere chegar a ${num(alvo)} °C.`, subir + (min ?? 0), null, m);
    return espera(`Mantenha ${num(alvo)} °C. Feitos ${num(feito, 0)} de ${min} min.`, min - feito, porque, m);
  }

  // ---------- partes que se repetem entre bebidas ----------
  function fermentar({ ponto, tipo = 'brix', inoculo, repetir, nome }) {
    const v = V.ferm, p = v.props, botoes = estacao.tempo.botoes;
    if (!(p.leveduraViab > 0)) {
      if (inoculo) return operar('vaso:ferm', 'inoculo', `Adicione ${inoculo} g de levedura.`, inoculo, 'É a levedura que transforma o açúcar em álcool e CO₂.');
      return operar('leveduras-bio', 'bio-aplicar', 'Escolha a cepa e clique em Preparar, Ativar e Inocular Levedura.', undefined, 'É a levedura que transforma o açúcar em álcool e CO₂.');
    }
    const camisa = ligar('vaso:ferm', 'resfriar', 'Ligue o controle de temperatura do fermentador.', 'A fermentação solta calor. Quente demais, a levedura sofre e gera aromas ruins.');
    if (camisa) return camisa;
    const lidas = validos(ponto, tipo);
    if (!lidas.length) return medir(ponto, tipo, { porque: 'Esta é a leitura de partida: as próximas serão comparadas com ela.' });
    const sobra = acucarGLPorBrix(p.brix) - (p.naoFermentaveisGL ?? 0), acabou = sobra < 1.2 || (v.taxaCO2 < .02 && app.tSim > lidas[0].t + 24);
    if (!acabou) {
      const h = sobra > 40 ? botoes.at(-1) : botoes.at(-2) ?? botoes[0];
      return tempo(h, `Avance ${h >= 24 ? `${num(h / 24)} ${h === 24 ? 'dia' : 'dias'}` : `${h} h`} e acompanhe as bolhas.`, 'Enquanto houver açúcar, há bolhas. Quando elas param, a fermentação está no fim.');
    }
    const ultima = lidas.at(-1), penultima = lidas.at(-2), atual = mesma(app.amostras.find((a) => a.id === ultima.amostraId)?.props ?? {}, p);
    const parou = penultima && Math.abs(ultima.resultado.valor - penultima.resultado.valor) <= .15 && ultima.t - penultima.t >= Math.min(repetir, 12) - .01;
    if (!atual) return medir(ponto, tipo, { atual: p, porque: 'As bolhas pararam. Confirme com uma leitura.' }) ?? tempo(repetir, 'Espere mais um pouco antes de repetir a leitura.');
    if (lidas.length < 3 || !parou) {
      if (app.tSim - ultima.t < repetir - .01) return tempo(repetir, `Espere mais ${repetir >= 24 ? `${num(repetir / 24)} dia` : `${repetir} h`} e meça de novo.`, 'Duas leituras iguais, separadas no tempo, provam que a fermentação parou.');
      return medir(ponto, tipo, { desde: ultima.t + repetir - .01, porque: 'Se esta leitura repetir a anterior, a fermentação acabou.' });
    }
    return medir(ponto, 'teor alcoólico', { atual: p, porque: 'O °Brix não diz quanto álcool há. Só esta análise diz.' })
      ?? decidir(`Decida se ${nome} pode seguir. As duas últimas leituras são iguais?`, 'encerrar')
      ?? proxima();
  }

  function destilar({ semCortes = false, medicoes = ['teor alcoólico'], pratos = false } = {}) {
    const d = dados.destilacao, m = 'alambique', { rec, cald, esperado } = d, fogo = ctl(m, 'fogo')?.valor ?? 0, destino = ctl(m, 'destino')?.valor;
    const total = rec.cabeca.volL + rec.coracao.volL + rec.cauda.volL;
    const pronto = semCortes ? cald.abv < .5 : esperado && rec.cauda.volL >= esperado.cauda * .97;
    if (!pronto) {
      if (!esperado && !semCortes) return cald.tempC < 40 ? medir('carga', 'teor alcoólico', { porque: 'O teor da carga diz quanto destilado esperar em cada fração.' }) : espera('A caldeira já esquentou sem a carga ter sido medida. Recomece a etapa para calcular os cortes.', 0);
      const agua = ligar(m, 'agua', 'Abra a água do condensador.', 'Água antes do fogo: sem ela o vapor escapa e o álcool se perde no ar.');
      if (agua) return agua;
      const vaz = Math.max(.2, 1.6 * Math.sqrt(Math.max(1, cald.volL / 8)) * Math.max(.05, fogo));
      const falta = (k) => Math.max(0, esperado[k] - rec[k].volL) / vaz * 60;
      if (semCortes) {
        if (destino !== 'Coração') return operar(m, 'destino', 'Vire o seletor para o receptor do meio.', 'Coração', 'Na primeira destilação não há cortes: recolha tudo num receptor só.');
        if (fogo < .3) return operar(m, 'fogo', 'Acenda o fogo a 80 %.', .8);
        return espera(`Destilando. Já saíram ${num(total)} L; a caldeira ainda tem ${num(cald.abv)} % de álcool.`, Math.max(5, cald.volL * cald.abv / 100 / .45 / vaz * 60), 'Continue até quase não sobrar álcool na caldeira.', m);
      }
      const [k, corte, porque] = rec.cabeca.volL < esperado.cabeca * .97 ? ['cabeca', 'Cabeça', 'A cabeça sai primeiro e concentra metanol e aldeídos.']
        : rec.coracao.volL < esperado.coracao * .97 ? ['coracao', 'Coração', 'O coração é a parte nobre: só ele vira bebida.'] : ['cauda', 'Cauda', 'O teor caiu. A cauda traz ácidos e aromas pesados.'];
      if (destino !== corte) return operar(m, 'destino', `Vire o seletor para ${corte}.`, corte, porque);
      if (fogo < .3) return operar(m, 'fogo', `Acenda o fogo a ${pratos ? 60 : 80} %.`, pratos ? .6 : .8, 'Fogo alto demais arrasta impurezas; baixo demais não ferve.');
      return espera(`Recolhendo ${corte.toLowerCase()}: ${num(rec[k].volL)} de ${num(esperado[k])} L.`, falta(k) + (cald.tempC < 70 ? 20 : 0), porque, m);
    }
    if (fogo > 0) return operar(m, 'fogo', 'Apague o fogo.', 0, 'Os volumes esperados já saíram.');
    if (semCortes) return proxima();
    for (const t of medicoes) { const p = medir('fracao-coracao', t, { porque: t === 'acidez volátil' ? 'Acidez volátil alta no coração indica corte tarde demais.' : 'Confirme se o coração ficou forte o bastante.' }); if (p) return p; }
    return decidir('Decida o destino de cada fração. Quais delas são seguras para beber?', 'coracao') ?? proxima();
  }

  function diluir({ antes, depois, alvo, faixa = g.faixa, origem }) {
    const v = V.tq;
    const m0 = medir(antes, 'teor alcoólico', { porque: 'A conta da água usa o teor medido, não o estimado.' });
    if (m0 && estacao.pontos.some((p) => p.id === antes)) return m0;
    const C1 = valorDe(antes, 'teor alcoólico'), V1 = lote.props.volumeL, ja = v.vol - V1;
    if (C1 < faixa[0] && origem) return refazer(origem, `O destilado tem só ${num(C1)} %, e o mínimo é ${faixa[0]} %. É preciso destilar de novo.`, 'Não se corrige um destilado fraco com água. O corte precisa parar antes.');
    const agua = C1 > alvo ? aguaParaDiluir(C1, V1, alvo) : 0;
    if (agua > .05) {
      const t = transferir('A', { nome: 'água', meta: agua, ja, porque: `C1·V1 = C2·V2: ${num(C1)} % em ${num(V1)} L pede ${num(agua)} L de água para chegar a ${num(alvo)} %.` });
      if (t) return t;
    }
    const conf = medir(depois, 'teor alcoólico', { atual: v.props, porque: 'Água e álcool encolhem ao misturar. Só medindo se confirma o teor.' });
    if (conf) return conf;
    const lido = valorDe(depois, 'teor alcoólico');
    if (faixa && lido < faixa[0]) return refazer(etapa.id, `O teor caiu para ${num(lido)} %, abaixo do mínimo de ${faixa[0]} %. Recomece a etapa com menos água.`, 'Água demais não tem volta: não se acrescenta álcool.');
    if (faixa && lido > faixa[1]) return transferir('A', { nome: 'água', meta: aguaParaDiluir(lido, v.vol, alvo), ja: 0 });
    return null;
  }

  function envasar({ medicoes = [], porque, resposta = 'liberar', pergunta, faixa, origem }) {
    for (const [p, t] of medicoes) { const m = medir(p, t, { porque }); if (m) return m; }
    const teor = faixa && valorDe(medicoes[0][0], 'teor alcoólico');
    if (faixa && !decisaoFeita && (teor < faixa[0] || teor > faixa[1])) return refazer(origem, `O teor é de ${num(teor)} %, fora da faixa de ${faixa[0]} a ${faixa[1]} %. Este lote não pode ser vendido.`, 'Volte à diluição e acerte o teor.');
    const d = decidir(pergunta ?? 'Decida se o lote pode ser envasado. As leituras estão na faixa?', resposta);
    if (d) return d;
    if (V.pulmao.vol >= dados.envase.unidL) return ligar('envasadora', 'liga', 'Ligue a envasadora.', 'Ela só funciona com o lote liberado.')
      ?? espera(`Envasando: ${dados.envase.cont} unidades prontas.`, V.pulmao.vol / dados.envase.unidL / 20, null, 'envasadora');
    return proxima('Todo o lote foi envasado. Conclua a rota para ver o resultado.');
  }

  function envasarComGas({ priming, medicoes, resposta = 'liberar', reprova }) {
    const r = dados.refer, v = V.pulmao;
    if (priming && !r.primingML) { const c = ctl('vaso:pulmao', 'priming'); return operar('vaso:pulmao', 'priming', `Adicione ${num(c.valor, 0)} mL da solução de priming.`, c.valor, 'Esse açúcar vai refermentar dentro da garrafa e formar o gás.'); }
    if (v.vol >= .6) return ligar('envasadora', 'liga', 'Ligue a envasadora.') ?? espera(`Engarrafando: ${r.cont} garrafas prontas.`, v.vol / 2.4, null, 'envasadora');
    const parar = desligar('envasadora', 'liga', 'O tanque esvaziou. Desligue a envasadora.');
    if (parar) return parar;
    if (r.dias < 9.9) return tempo(24 * 5, `Deixe as garrafas em repouso. Já se passaram ${num(r.dias, 0)} de 10 dias.`, 'A levedura que restou produz CO₂, e a garrafa fechada segura o gás.');
    for (const t of medicoes) { const m = medir('garrafa-teste', t, { desde: app.tSim - .01 }); if (m) return m; }
    const falha = !decisaoFeita && reprova?.();
    if (falha) return falha;
    return decidir('Decida se as garrafas podem ser liberadas. Compare as leituras com os limites.', resposta) ?? proxima('Conclua a rota para ver o resultado.');
  }

  // ---------- etapas ----------
  const passo = {
    // ===== Cachaça =====
    'cachaca:canavial'() {
      // Primeiro as três coletas, depois as três leituras: uma única ida ao laboratório.
      const faltam = [0, 1, 2].map((i) => medir(`talhao-${i}`, 'brix', { desde: dados.ultimaVisita ?? 0, porque: 'O °Brix do caldo mostra quanto açúcar a cana já juntou.' })).filter(Boolean);
      if (faltam.length) return faltam.find((m) => m.ponto) ?? faltam[0];
      const b = [0, 1, 2].map((i) => valorDe(`talhao-${i}`, 'brix') ?? 0), melhor = b.indexOf(Math.max(...b));
      return decidir('Compare os três talhões com a faixa de corte, de 19 a 20 °Brix. Já dá para cortar?', b[melhor] >= 19 ? `cortar-${melhor}` : 'esperar', 'Cana cortada cedo tem menos açúcar e rende menos álcool.') ?? proxima();
    },
    'cachaca:recebimento'() {
      const r = dados.receb;
      if (!r.kg) return operar('balanca', 'carga', 'Escolha a carga cortada para um dia de moagem.', '1000');
      if (!r.limpa) return operar('balanca', 'limpar', 'Retire a palha e a terra dos colmos.', undefined, 'Sujeira turva o caldo e traz microrganismos.');
      if (!r.pesado) return operar('balanca', 'pesar', 'Pese e registre a carga.', undefined, 'O peso permite calcular quanto caldo esperar.');
      return proxima('Carga pesada. Siga para a moagem.', 'A cana perde açúcar depois de cortada: moa em até 24 horas.');
    },
    'cachaca:moagem'() {
      if (g.kgRest > 1) return ligar('moenda', 'motor', 'Ligue o motor da moenda.', 'Com os rolos parados, a cana trava na entrada.')
        ?? ligar('moenda', 'alim', 'Comece a alimentar a mesa com os colmos.') ?? espera(`Moendo. Faltam ${num(g.kgRest, 0)} kg de cana.`, g.kgRest / 25, 'Cada tonelada rende perto de 600 L de caldo.', 'moenda');
      return desligar('moenda', 'motor', 'Toda a cana foi moída. Desligue o motor.') ?? proxima();
    },
    'cachaca:tratamento'() {
      const t = transferir('1', { nome: 'caldo para o decantador', porque: 'No decantador, a terra e o bagacilho afundam.' });
      if (t) return t;
      if (V.dec.props.turbidez > 14) return tempo(1, 'Avance 1 h para o caldo decantar.', 'Parado, o caldo clareia sozinho.');
      return medirPendentes('O °Brix do caldo limpo entra na conta da diluição.') ?? proxima();
    },
    'cachaca:mosto'() {
      const v = V.dorna, C1 = valorDe('caldo-decantado', 'brix') ?? 20, V1 = lote.props.volumeL;
      const agua = aguaParaDiluir(C1, V1, 15);
      if (agua > 1) { const t = transferir('A', { nome: 'água', meta: agua, ja: v.vol - V1, porque: `C1·V1 = C2·V2: ${num(C1)} °Brix em ${num(V1, 0)} L pede ${num(agua, 0)} L de água para chegar a 15 °Brix.` }); if (t) return t; }
      const m = medir('mosto', 'brix', { atual: v.props, porque: 'Confirme se a diluição ficou entre 14 e 16 °Brix.' });
      if (m) return m;
      const lido = valorDe('mosto', 'brix');
      if (lido < 13.5) return refazer('mosto', `O mosto ficou com ${num(lido)} °Brix, fraco demais. Recomece a etapa com menos água.`, 'Pouco açúcar rende pouco álcool.');
      if ((dados.fermentoGL ?? 0) < 20) return operar('vaso:dorna', 'fermento', 'Adicione 22 g de fermento por litro.', 22, 'Entre 20 e 25 g/L a fermentação arranca rápido e vence os contaminantes.');
      return decidir('Decida se o mosto pode fermentar. O °Brix ficou entre 14 e 16?', 'inocular') ?? proxima();
    },
    'cachaca:fermentacao': () => fermentar({ ponto: 'vinho', repetir: 3, nome: 'o vinho de cana' }),
    'cachaca:destilacao': () => destilar({ medicoes: ['teor alcoólico', 'acidez volátil'] }),
    'cachaca:descanso'() {
      const d = dados.descanso;
      if (d.meses < 2) return tempo(24 * 90, 'Escolha o recipiente e avance 3 meses.', 'O descanso amacia a cachaça. A madeira ainda dá cor e aroma; o inox não.');
      return medir('descanso', 'teor alcoólico', { porque: 'Parte do álcool evapora no descanso, e a conta da diluição precisa do teor atual.' }) ?? proxima();
    },
    'cachaca:padronizacao': () => diluir({ antes: 'descanso', depois: 'padronizada', alvo: dados.alvo ?? 40, faixa: [38, 48], origem: 'destilacao' })
      ?? decidir('Decida se o lote pode ser envasado. O teor está entre 38 e 48 %?', 'liberar') ?? proxima(),
    'cachaca:envase': () => envasar({}),

    // ===== Cerveja e uísque =====
    'cerveja:campo'() {
      const d = dados.campo;
      if (d.dias < 120) return tempo(24 * 30, `Avance 30 dias. A cevada está no dia ${num(d.dias, 0)} de 120.`, 'A espiga madura fica dourada: aí o grão está cheio de amido.');
      return d.colhido ? proxima() : operar('campo', 'colher', 'Colha e trilhe a parcela.');
    },
    maltagem() {
      const m = dados.malte;
      if (m.germH < 1 && m.umidade < 43 && ctl('maceracao', 'imersa').enabled) return ligar('maceracao', 'imersa', 'Mergulhe o grão na água.', 'Com água, o grão acorda e começa a germinar.')
        ?? tempo(m.umidade < 32 ? 24 : 12, `Avance o tempo. O grão está com ${num(m.umidade, 0)} % de umidade; o alvo é 45 %.`);
      if (m.fase === 'estufagem' && m.germH < 72) return refazer(etapa.id, 'O grão foi para a estufa antes de germinar. Recomece a maltagem.', 'Sem germinação não há enzimas, e sem enzimas o amido não vira açúcar.');
      if (m.umidade < 40 && m.fase !== 'estufagem') return refazer(etapa.id, 'O grão secou antes de germinar. Recomece a maltagem.');
      if (m.germH < 119 && m.fase !== 'estufagem') return ligar('tambor', 'girar', 'Ligue o tambor de germinação.', 'Girar arejando evita que as raízes se embolem.')
        ?? tempo(24, `Avance 1 dia. A germinação está em ${num(m.germH / 24)} de 5 dias.`, 'Ao germinar, o grão cria as enzimas que depois transformam amido em açúcar.');
      if (m.enzimas < .55) return refazer(etapa.id, 'O ar quente demais destruiu as enzimas do malte. Recomece com a estufa a 60 °C.', 'Sem enzimas, o amido não vira açúcar na mostura.');
      if (m.umidade > 5 && m.tEstufa > 85) return operar('estufa', 'temp', 'Baixe o ar da estufa para 60 °C.', 60, 'Acima de 85 °C o calor destrói as enzimas.');
      if (m.umidade > 5) return ligar('estufa', 'aquecer', 'Ligue o ar quente da estufa.', 'Secar para a germinação e conserva as enzimas.')
        ?? tempo(m.umidade > 12 ? 24 : 12, `Avance o tempo. O malte está com ${num(m.umidade)} % de umidade; o alvo é 4,5 %.`, 'Acima de 85 °C o calor destrói as enzimas.');
      return proxima('Malte pronto. Siga para a moagem.');
    },
    moagem() {
      if (g.kgRest > .01) return ligar('moinho', 'motor', 'Ligue o motor do moinho.', 'Com a folga média, a casca fica inteira e ajuda a filtrar depois.') ?? espera(`Moendo. Faltam ${num(g.kgRest)} kg.`, g.kgRest / .5, null, 'moinho');
      return desligar('moinho', 'motor', 'O malte acabou. Desligue o motor.') ?? proxima();
    },
    agua() {
      const T = V.brass.props.tempC;
      if (T > g.t1 + 2) return refazer(etapa.id, `A água passou do ponto: ${num(T, 0)} °C, e o alvo é ${g.t1} °C. Recomece a etapa.`, 'Água quente demais estraga as enzimas do malte.');
      return aquecer('brass', g.t1, { nome: 'a tina de brassagem', porque: 'É a temperatura em que o malte vai entrar.' })
        ?? aquecer('lav', 76, { nome: 'a água de lavagem', porque: 'Quente, ela tira mais açúcar do bagaço depois.' })
        ?? medir('agua-cervejeira', 'pH', { porque: 'O pH da água muda o trabalho das enzimas.' }) ?? proxima();
    },
    mostura() {
      const v = V.tina;
      if (!dados.malteAdicionado) return operar('vaso:tina', 'malte', `Adicione ${num(g.kgMalte)} kg de malte moído.`, g.kgMalte);
      const ini = medir('mosto-inicio', 'iodo', { porque: 'O iodo fica azul com amido. Guarde esta cor para comparar no fim.' });
      if (ini && !dados.rampa.some((r) => r.t > g.rampa[0][0] + 3)) return ini;
      for (const [T, min] of g.rampa) {
        const feito = dados.rampa.filter((r) => Math.abs(r.t - T) <= 1.5).reduce((n, r) => n + r.min, 0);
        const passou = dados.rampa.some((r) => r.t > T + 1.5);
        if (feito >= min || passou) continue;
        const p = aquecer('tina', T, { nome: 'a tina', feito, min, porque: T < 60 ? 'Descanso de proteínas.' : T < 70 ? 'Aqui a enzima quebra o amido em açúcar fermentável.' : T < 74 ? 'Outra enzima termina de quebrar o amido.' : 'Este calor desliga as enzimas e fixa o resultado.' });
        if (p) return p;
      }
      const fim = desligar('vaso:tina', 'aquecer', 'A rampa terminou. Desligue o aquecimento.') ?? medir('mosto-fim', 'iodo', { atual: v.props, porque: 'Sem cor azul, todo o amido virou açúcar.' });
      if (fim) return fim;
      if (validos('mosto-fim', 'iodo').at(-1)?.resultado.positivo) return lote.props.enzimasAtivas < .85 ? refazer('maltagem', 'O iodo ainda fica azul porque o malte tem poucas enzimas. Volte à maltagem.', 'Cinco dias de germinação e estufa a 60 °C dão um malte forte.') : refazer(etapa.id, 'O iodo ainda fica azul: sobrou amido. Recomece a mostura e respeite cada descanso.', 'As enzimas só trabalham na temperatura certa. Quente demais, elas param.');
      return  medir('mosto-fim', 'brix', { porque: 'O °Brix deve ter subido desde o começo.' })
        ?? decidir('Decida se a mostura terminou. O iodo ainda fica azul?', 'encerrar') ?? proxima();
    },
    filtracao() {
      const { tina: t, lav, ferv: f } = V, M = celula.linhas.M, L = celula.linhas.L, livre = t.vol - (t.minimo ?? 0);
      if (f.vol < .1 && t.props.turbidez > 12) return ligar('recirc', 'recirc', 'Ligue a recirculação do mosto.', 'O bagaço funciona como filtro: a cada volta o mosto sai mais claro.')
        ?? espera('Recirculando até o mosto clarear.', (t.props.turbidez - 12) / 1.1, null, 'recirc');
      if (livre > .3 || lav.vol > .2) {
        if (!M.valv[0]) return operar('linha:M', 'v0', 'Abra a válvula da tina para a fervura.', true);
        if (!M.bombaLigada) return operar('linha:M', 'bomba', 'Ligue a bomba da tina para a fervura.', true);
        if (!L.valv[0] && lav.vol > .2) return operar('linha:L', 'v0', 'Abra a água de lavagem.', true, 'Ela arrasta o açúcar que ficou preso no bagaço.');
        return espera(`Lavando e transferindo. Restam ${num(lav.vol)} L de água de lavagem.`, Math.max(livre / 1.5, lav.vol / .8), null, 'linha:M');
      }
      if (M.bombaLigada) return operar('linha:M', 'bomba', 'Terminou. Desligue a bomba.', false);
      return medir('mosto-filtrado', 'brix', { porque: 'Mostra quanto açúcar você conseguiu extrair.' }) ?? proxima();
    },
    'cerveja:fervura'() {
      const s = dados.fervura, v = V.ferv, dose = ctl('vaso:ferv', 'lup')?.valor ?? 31;
      if (s.min < 60) {
        const fogo = ligar('vaso:ferv', 'aquecer', 'Acenda o fogo e leve o mosto à fervura.', 'Ferver esteriliza o mosto e elimina aromas ruins. Por isso a tina fica aberta.');
        if (fogo) return fogo;
        if (v.props.tempC < 99) return espera(`O mosto está a ${num(v.props.tempC, 0)} °C. Espere ferver.`, (99 - v.props.tempC) * v.vol / (Math.max(.05, v.potencia) * 60), null, 'vaso:ferv');
        if (!s.adicoes.length) return operar('vaso:ferv', 'lup', `Adicione ${num(dose, 0)} g de lúpulo de amargor.`, dose, 'No começo da fervura, o lúpulo solta amargor.');
        if (s.min >= 50 && s.adicoes.length < 2) return operar('vaso:ferv', 'lup', `Adicione ${num(dose, 0)} g de lúpulo de aroma.`, dose, 'Nos últimos 10 minutos, o aroma do lúpulo não se perde no vapor.');
        return espera(`Fervendo: ${num(s.min, 0)} de 60 min.`, (s.adicoes.length < 2 ? 50 : 60) - s.min, null, 'vaso:ferv');
      }
      return desligar('vaso:ferv', 'aquecer', 'A hora de fervura terminou. Apague o fogo.') ?? medir('mosto-fervido', 'brix', { porque: 'Parte da água evaporou, então o °Brix subiu.' }) ?? proxima();
    },
    resfriamento() {
      const f = V.ferm;
      if (V.ferv.vol > .3) {
        const a = ligar('trocador', 'agua', 'Abra a água fria do trocador.', 'Mosto quente mata a levedura.');
        if (a) return a;
      }
      const t = transferir('T', { nome: 'mosto pelo trocador', sobra: .3 });
      if (t) return t;
      if (ctl('trocador', 'ar') && f.props.o2mgL < 8) return ligar('trocador', 'ar', 'Ligue o ar estéril no fermentador.', 'A levedura usa oxigênio só no começo, para se multiplicar.') ?? espera(`Aerando: ${num(f.props.o2mgL)} de 8 mg/L de oxigênio.`, (8 - f.props.o2mgL) / .6, null, 'trocador');
      return desligar('trocador', 'ar', 'Já há oxigênio suficiente. Desligue o ar.') ?? medir('mosto-resfriado', 'brix', { porque: 'É o ponto de partida da fermentação.' }) ?? proxima();
    },
    'cerveja:fermentacao': () => fermentar({ ponto: 'fermentando', inoculo: 11, repetir: 24, nome: 'a cerveja' }),
    maturacao() {
      const frio = ligar('vaso:mat', 'resfriar', 'Ligue o resfriamento do tanque.', 'No frio, a levedura e as proteínas afundam e a bebida clareia.');
      if (frio) return frio;
      if (Math.abs(V.mat.setpoint - g.setpoint) > 1.5) return operar('vaso:mat', 'setpoint', `Programe o tanque para ${num(g.setpoint)} °C.`, g.setpoint);
      const falta = g.diasMin - g.dias;
      if (falta > .01) return tempo(falta >= 6.9 ? 24 * 7 : 24, `Avance ${falta >= 6.9 ? '7 dias' : '1 dia'}. Já se passaram ${num(g.dias, 0)} de ${g.diasMin} dias.`, 'O descanso elimina o diacetil, que tem gosto de manteiga.');
      if (V.mat.props.tempC > g.tMax + 1) return tempo(24, `O tanque ainda está a ${num(V.mat.props.tempC, 0)} °C. Avance 1 dia para esfriar.`);
      return proxima();
    },
    'cerveja:envase': () => envasarComGas({ priming: true, medicoes: ['CO2', 'teor alcoólico'], reprova: () => {
      const atm = validos('garrafa-teste', 'CO2').at(-1)?.resultado.pMan;
      if (atm < 1.5) return dados.refer.dias < 20 ? tempo(24 * 5, `Só ${num(atm)} atm de gás. Espere mais 5 dias.`, 'O alvo é de 1,5 a 2,0 atm.') : refazer('envase', `As garrafas pararam em ${num(atm)} atm, com pouco gás. Recomece o envase com mais priming.`);
      return atm > 2 ? refazer('envase', `A garrafa chegou a ${num(atm)} atm, acima do limite de 2,0. Recomece com menos priming.`, 'Gás demais pode estourar o vidro.') : null;
    } }),
    'uisque:fermentacao': () => fermentar({ ponto: 'wash', inoculo: 10, repetir: 12, nome: 'o mosto' }),
    'uisque:destilacao1': () => destilar({ semCortes: true }),
    'uisque:destilacao2': () => destilar(),
    'uisque:envelhecimento'() {
      if (dados.descanso.meses < 12) return tempo(24 * 365, 'Avance 1 ano no barril.', 'O carvalho dá cor e aroma, e um pouco de álcool evapora.');
      return medir('barril', 'teor alcoólico') ?? proxima();
    },
    'uisque:padronizacao': () => diluir({ antes: 'uisque-barril', depois: 'padronizado', alvo: dados.alvo ?? 40, origem: 'destilacao2' }) ?? proxima(),
    'uisque:envase': () => envasar({ medicoes: [['uisque-final', 'teor alcoólico']], faixa: [38, 54], origem: 'padronizacao' }),

    // ===== Refrigerante =====
    'refrigerante:recebimento'() {
      const falta = maquinas.find((m) => m.id === 'insumos').controles().find((c) => !c.valor);
      if (falta) return operar('insumos', falta.id, `Confira: ${falta.label}.`, true, 'Insumo errado ou úmido compromete o lote inteiro.');
      return medir('agua-recebida', 'pH', { porque: 'A água é quase toda a bebida.' }) ?? proxima();
    },
    'refrigerante:xarope-simples'() {
      const s = dados.xs, m = 'vaso:diss', d = V.diss, X = celula.linhas.X;
      if (s.acucarKg > 158) return refazer(etapa.id, `Entraram ${num(s.acucarKg)} kg de açúcar, e o certo são 150 kg. Recomece o xarope.`, 'Com açúcar demais, o °Brix passa do alvo.');
      if (X.transferido > 0 && (s.dissolvido < s.acucarKg - .1 || s.min85 < 5 || !s.carvaoG || !s.terraG)) return refazer(etapa.id, 'O xarope foi para o filtro antes da hora. Recomece a etapa.', 'Antes de filtrar, ele precisa dissolver, receber o carvão e passar 5 minutos a 85 °C.');
      if (s.acucarKg && s.acucarKg < 142 && X.transferido === 0) return operar(m, 'acucar', `Faltam ${num(150 - s.acucarKg)} kg de açúcar. Adicione.`, round(150 - s.acucarKg, 1));
      if (X.transferido === 0) {
        if (!s.acucarKg) return operar(m, 'acucar', 'Adicione 150 kg de açúcar.', 150, 'Para 60 °Brix, use 1,5 kg de açúcar por litro de água.');
        const mexer = ligar(m, 'agitar', 'Ligue o agitador.', 'Parado, o açúcar se acumula no fundo.');
        if (mexer) return mexer;
        if (s.dissolvido < s.acucarKg - .1) return aquecer('diss', 60, { nome: 'o dissolvedor', porque: 'Quente, o açúcar dissolve mais rápido.' }) ?? espera(`Dissolvendo: ${num(s.dissolvido, 0)} de ${s.acucarKg} kg.`, (s.acucarKg - s.dissolvido) / 6, null, m);
        if (!s.carvaoG) return operar(m, 'carvao', 'Adicione 450 g de carvão ativado.', 450, 'O carvão retira cor e cheiro.');
        if (!s.terraG) return operar(m, 'terra', 'Adicione 450 g de terra diatomácea.', 450, 'Ela ajuda o filtro a segurar o carvão.');
        const q = aquecer('diss', 85, { nome: 'o dissolvedor', feito: s.min85, min: 5, tolerancia: .5, porque: 'Cinco minutos a 85 °C eliminam os microrganismos.' });
        if (q) return q;
        const off = desligar(m, 'aquecer', 'Desligue o aquecimento.');
        if (off) return off;
      }
      if (d.vol > 1 || X.bombaLigada) return transferir('X', { nome: 'xarope pelo filtro', porque: 'O filtro retém o carvão e o trocador esfria o xarope.' });
      return medir('xarope-simples', 'brix', { porque: 'O alvo é 60 °Brix. Use a escala alta do refratômetro.' }) ?? proxima();
    },
    'refrigerante:xarope-composto'() {
      const m = 'vaso:comp', v = V.comp, o = dados.ordem ?? [];
      const mexer = ligar(m, 'agitar', 'Ligue o agitador.');
      if (mexer) return mexer;
      for (const [nome, id, texto, porque] of [['conservante', 'benzoato', '180 g de benzoato', 'O conservante entra antes do ácido: em meio ácido ele empedra.'], ['acidulante', 'citrico', '2.050 g de ácido cítrico', 'Dá acidez e ajuda a conservar.'],
        ['antioxidante', 'ascorbico', '30 g de ácido ascórbico', 'Protege o aroma e a cor do oxigênio.'], ['suco', 'polpa', '12 L de polpa de maracujá'], ['aroma', 'aroma', '200 mL de aroma', 'Entra no fim porque evapora fácil.'], ['corante', 'corante', '10 g de corante']]) {
        if (!o.includes(nome)) return operar(m, id, `Adicione ${texto}.`, Number(texto.split(' ')[0].replace('.', '')), porque);
      }
      const b = medir('xarope-composto', 'brix', { atual: v.props, porque: 'A 52,6 °Brix, o xarope vira uma bebida de 10,5 °Brix.' });
      if (b) return b;
      const lido = valorDe('xarope-composto', 'brix');
      if (lido > 52.9) {
        const massa = v.vol * rhoSolucaoAcucar(lido), agua = round(massa * lido / 52.6 - massa, 1);
        if (agua >= .3) return operar(m, 'agua', `O xarope está forte (${num(lido)} °Brix). Adicione ${num(agua)} L de água.`, Math.min(30, agua), 'A quantidade sai do balanço de açúcar: ele não muda, só a água.');
      }
      if (lido < 52.2) return refazer('xarope-composto', `O xarope ficou fraco (${num(lido)} °Brix). Recomece a etapa com menos água.`);
      const a = medir('xarope-composto', 'acidez titulável', { atual: v.props, porque: 'A acidez serve para conferir a diluição mais adiante.' });
      if (a) return a;
      const ta = valorDe('xarope-composto', 'acidez titulável');
      if (ta < 162) { const gr = round((180 - ta) * v.vol / 1000 * 64.04, -1); return operar(m, 'citrico', `O xarope está pouco ácido (${num(ta, 0)} meq/L). Adicione ${num(gr, 0)} g de ácido cítrico.`, gr, 'O alvo é 180 meq/L, que vira 30 meq/L na bebida pronta.'); }
      if (ta > 198) return refazer('xarope-composto', `O xarope ficou ácido demais (${num(ta, 0)} meq/L; o máximo é 198). Recomece com menos ácido.`);
      return decidir('Decida se o xarope está dentro da especificação: 52,6 °Brix e 162 a 198 meq/L.', 'aprovar') ?? proxima();
    },
    'refrigerante:desaeracao'() {
      const o2 = V.agua.props.o2mgL;
      if (o2 >= .45) return ligar('desaerador', 'arraste', 'Borbulhe CO₂ no fundo do tanque.', 'As bolhas arrastam o oxigênio, que estraga o sabor.') ?? espera(`Oxigênio em ${num(o2)} mg/L. Precisa ficar abaixo de 0,5.`, 6 * Math.log(o2 / .45), null, 'desaerador');
      return desligar('desaerador', 'arraste', 'A água está pronta. Feche o CO₂.') ?? proxima();
    },
    'refrigerante:mistura'() {
      const S = celula.linhas.S, W = celula.linhas.W, x = V.xar, mx = V.mix, xarope = lote.props.volumeL, meta = xarope * 5, agua = mx.vol - (xarope - x.vol), resta = meta - agua;
      if (resta < -meta * .03) return refazer(etapa.id, `Entraram ${num(agua, 0)} L de água, e o certo são ${num(meta, 0)} L. Recomece a mistura.`, 'Água demais deixa a bebida aguada, e não dá para retirar.');
      if (resta > 1 || x.vol > .5) {
        if (resta > 1 && (W.meta == null || Math.abs(W.meta - W.transferido - resta) > 8)) return operar('linha:W', 'meta', `Programe a dosadora de água para ${num(resta, 0)} L.`, round(resta, 1), 'São 5 partes de água para 1 de xarope.');
        for (const [l, id, nome] of [[S, 'S', 'xarope'], [W, 'W', 'água']]) {
          if (id === 'S' ? x.vol <= .5 : resta <= 1) continue;
          if (!l.valv[0]) return operar(`linha:${id}`, 'v0', `Abra a válvula da dosadora de ${nome}.`, true);
          if (!l.bombaLigada) return operar(`linha:${id}`, 'bomba', `Ligue a dosadora de ${nome}.`, true);
        }
        for (const [l, id, resto] of [[S, 'S', x.vol], [W, 'W', resta]]) if (resto > 1 && l.vazao < l.vazaoMax * .2) return operar(`linha:${id}`, 'vazao', 'Aumente a vazão da dosadora.', l.vazaoMax / 2);
        return espera(`Dosando. Restam ${num(x.vol, 0)} L de xarope.`, Math.max(x.vol / S.vazao, resta / W.vazao), null, x.vol > .5 ? 'linha:S' : 'linha:W');
      }
      if (S.bombaLigada) return operar('linha:S', 'bomba', 'O xarope acabou. Desligue a dosadora.', false);
      if (W.bombaLigada) return operar('linha:W', 'bomba', 'Desligue a dosadora de água.', false);
      if (mx.homog < .97) return ligar('vaso:mix', 'agitar', 'Ligue o agitador do misturador.', 'O xarope é mais denso e afunda. Sem mexer, a amostra engana.') ?? espera('Misturando até ficar homogêneo.', (1 - mx.homog) / .15, null, 'vaso:mix');
      return medirPendentes('°Brix e acidez juntos confirmam a proporção.') ?? proxima();
    },
    'refrigerante:carbonatacao'() {
      const v = V.carb, m = 'carbonatador', vol = volumesTotais(v.props), p = ctl(m, 'p').valor, eq = volumesCO2(v.props.tempC, p + 1);
      if (vol > 4.2) return desligar(m, 'co2', 'Passou do alvo. Feche o CO₂.') ?? refazer(etapa.id, `A bebida ficou com ${num(vol)} volumes de CO₂, acima de 4,2. Recomece com menos pressão.`, 'Gás demais faz a garrafa espumar e pode estourar.');
      if (vol < 3.6) {
        const frio = ligar(m, 'frio', 'Ligue o resfriamento.', 'Bebida gelada segura muito mais gás.');
        if (frio) return frio;
        if (v.setpoint > 4.6) return operar(m, 'setpoint', 'Programe a temperatura para 4 °C.', 4);
        if (v.props.tempC > 4.8) return espera(`A bebida está a ${num(v.props.tempC)} °C. Espere chegar perto de 4 °C.`, Math.max(2, v.vol / 40) * Math.log((v.props.tempC - 4) / .8), null, m);
        if (eq < 3.7 || eq > 4.6) return operar(m, 'p', 'Ajuste o regulador para 1,6 atm.', 1.6, `A 4 °C e 1,6 atm, a bebida segura ${num(volumesCO2(4, 2.6))} volumes de CO₂.`);
        return ligar(m, 'co2', 'Abra a válvula de CO₂.') ?? espera(`Carbonatando: ${num(vol)} volumes de CO₂. O alvo é de 3,4 a 4,2.`, Math.max(1, -Math.log(Math.max(.02, (eq - 3.6) / Math.max(.05, eq - vol))) / .12), null, m);
      }
      return desligar(m, 'co2', 'Chegou ao alvo. Feche o CO₂.') ?? medir('bebida-carbonatada', 'CO2') ?? proxima();
    },
    'refrigerante:envase'() {
      const faixas = [['brix', 10.2, 10.8, 'mistura', '°Brix'], ['acidez titulável', 27, 33, 'xarope-composto', 'acidez'], ['CO2', 3.4, 4.2, 'carbonatacao', 'CO₂']];
      const fora = !decisaoFeita && faixas.find(([t, lo, hi]) => { const x = valorDe('bebida-pronta', t); return x != null && (x < lo || x > hi); });
      if (fora) return refazer(fora[3], `${fora[4]} em ${num(valorDe('bebida-pronta', fora[0]))}, fora da faixa de ${num(fora[1])} a ${num(fora[2])}. Este lote não pode ser vendido.`, 'Volte à etapa que define este valor e corrija.');
      return envasar({ medicoes: ['brix', 'acidez titulável', 'CO2'].map((t) => ['bebida-pronta', t]), pergunta: 'Decida se o lote pode ser envasado. °Brix, acidez e CO₂ estão nos três alvos?' });
    },

    // ===== Hidromel =====
    'hidromel:apiario'() {
      const a = dados.api;
      if (a.dias < 19.9) return tempo(240, 'Avance 10 dias de florada.', 'As abelhas precisam de tempo para encher e fechar os favos.');
      return a.retirado ? proxima() : operar('apiario', 'retirar', 'Retire as melgueiras cheias e extraia o mel.', undefined, 'Favo fechado indica mel maduro, com pouca água.');
    },
    'hidromel:mosto'() {
      const m = 'vaso:panela', v = V.panela;
      if (!dados.melKg) return operar(m, 'mel', 'Adicione 5 kg de mel.', 5, 'A água já está a 40 °C, o que ajuda a dissolver.');
      const mexer = ligar(m, 'agitar', 'Ligue o agitador.');
      if (mexer) return mexer;
      const b = medir('mosto-mel', 'brix', { atual: v.props, porque: 'O alvo é 15 °Brix.' });
      if (b) return b;
      const lido = valorDe('mosto-mel', 'brix'), total = 20 * .998 + (dados.aguaExtra ?? 0) * .998 + dados.melKg;
      if (lido > 15.4) { const agua = round(total * lido / 15 - total, 1); return operar(m, 'agua', `O mosto está doce demais (${num(lido)} °Brix). Adicione ${num(agua)} L de água.`, agua, 'Só mel ou água podem corrigir o hidromel. Açúcar comum não é permitido.'); }
      if (lido < 14.6) {
        const mel = round((.15 * total - total * lido / 100) / (.82 - .15), 1);
        if (!ctl(m, 'mel').enabled || mel > (lote.props.massaKg || 6) - dados.melKg) return refazer(etapa.id, `O mosto está fraco (${num(lido)} °Brix) e não sobrou mel para corrigir. Recomece com menos água.`);
        return operar(m, 'mel', `O mosto está fraco (${num(lido)} °Brix). Adicione ${num(mel)} kg de mel.`, mel);
      }
      if (!v.props.nutrientes) return operar(m, 'nutriente', 'Adicione 30 g de nutriente.', 30, 'O mel é pobre em nitrogênio, e a levedura precisa dele.');
      return medir('mosto-mel', 'pH', { atual: v.props, porque: 'A levedura trabalha bem com pH entre 3,7 e 4,0.' })
        ?? desligar(m, 'aquecer', 'Desligue o aquecimento.') ?? decidir('Decida se o mosto está pronto. O °Brix ficou perto de 15?', 'pronto') ?? proxima();
    },
    'hidromel:tratamento'() {
      const v = V.panela;
      const q = g.min70 < 15 && aquecer('panela', 70, { nome: 'a panela', feito: g.min70, min: 15, tolerancia: .5, porque: 'Quinze minutos a 70 °C eliminam os microrganismos do mel.' });
      if (q) return q;
      const off = desligar('vaso:panela', 'aquecer', 'Desligue o aquecimento.');
      if (off) return off;
      if (v.props.tempC > 25) return ligar('chiller', 'chiller', 'Ligue o chiller.', 'Acima de 25 °C, a levedura sofre ao entrar.') ?? espera(`Esfriando: ${num(v.props.tempC, 0)} °C. O alvo é 25 °C.`, 6 * Math.log((v.props.tempC - 22) / 2.8), null, 'chiller');
      return desligar('chiller', 'chiller', 'Desligue o chiller.') ?? proxima();
    },
    'hidromel:fermentacao': () => fermentar({ ponto: 'hidromel-fermentando', inoculo: 5, repetir: 24, nome: 'o hidromel' }),
    'hidromel:envase': () => envasarComGas({ medicoes: ['teor alcoólico', 'acidez volátil', 'CO2'], reprova: () => {
      const teor = valorDe('garrafa-teste', 'teor alcoólico'), av = valorDe('garrafa-teste', 'acidez volátil') * 10000 / 60;
      if (av > 20) return refazer('tratamento', `A acidez volátil chegou a ${num(av)} meq/L, e o máximo é 20. O hidromel avinagrou.`, 'Contaminação antes da fermentação costuma ser a causa.');
      return teor < 4 || teor > 14 ? refazer('mosto', `O teor é de ${num(teor)} %, fora da faixa de 4 a 14 %.`, 'O °Brix do mosto define o álcool final.') : null;
    } }),

    // ===== Vodca =====
    'vodca:recebimento': () => medir('tambor-A', 'teor alcoólico', { porque: 'O certificado diz um número. Você confere o real.' }) ?? medir('tambor-B', 'teor alcoólico')
      ?? decidir('Decida qual tambor aceitar. Qual deles tem pelo menos 96 %?', 'aceitar-A') ?? proxima(),
    'vodca:diluicao': () => diluir({ antes: 'alcool-base', depois: 'padronizado', alvo: dados.alvo ?? 40 }) ?? proxima(),
    'vodca:carvao': () => transferir('C', { nome: 'vodca pelo carvão', sobra: .1, porque: 'Devagar, a vodca passa mais tempo em contato com o carvão e sai mais neutra.' }) ?? proxima(),
    'vodca:envase': () => envasar({ medicoes: [['vodca-final', 'teor alcoólico']], faixa: [36, 54], origem: 'diluicao' }),

    // ===== Gim =====
    'gim:zimbro': () => (dados.zimbro.colhido ? proxima() : operar('zimbro', 'colher', 'Colha as bagas maduras de zimbro.', undefined, 'Sem zimbro não é gim. As maduras são azul-escuras.')),
    'gim:infusao'() {
      const r = dados.receita, m = 'vaso:inf';
      if (!r.zimbro) return operar(m, 'zimbro', 'Adicione 100 g de zimbro.', 100, 'O zimbro é a base (X). As outras medidas partem dele.');
      const X = r.zimbro;
      for (const [k, id, div, nome] of [['coentro', 'coentro', 2, 'coentro'], ['médios', 'medios', 10, 'botânicos médios'], ['fortes', 'fortes', 100, 'botânicos fortes']]) {
        if (!r[k]) return operar(m, id, `Adicione ${num(X / div)} g de ${nome}.`, round(X / div, 1), `A regra é X/${div}: assim o zimbro continua na frente.`);
      }
      if (dados.infH < 48) return tempo(24, `Avance 24 h. A infusão está em ${num(dados.infH, 0)} de 48 h.`, 'O álcool precisa de tempo para puxar os aromas.');
      return medir('infusao', 'teor alcoólico', { porque: 'Este teor entra no cálculo da redestilação.' }) ?? decidir('Decida se a receita segue a regra X, X/2, X/10 e X/100.', 'ok') ?? proxima();
    },
    'gim:redestilacao': () => destilar({ pratos: true }),
    'gim:padronizacao': () => diluir({ antes: 'gim-coracao', depois: 'padronizado', alvo: dados.alvo ?? 40, origem: 'redestilacao' }) ?? proxima(),
    'gim:envase': () => envasar({ medicoes: [['gim-final', 'teor alcoólico']], faixa: [35, 54], origem: 'padronizacao' }),
  };

  const achado = (passo[`${rotaMod.id}:${etapa.id}`] ?? passo[etapa.id])?.();
  if (achado) return achado;
  const pendente = medirPendentes();
  if (pendente) return pendente;
  const falta = reqs.find((r) => !r.ok);
  if (falta) return { texto: falta.descricao, requisito: reqs.indexOf(falta) };
  return decidir('Decida com base nas suas leituras.') ?? proxima();
}
