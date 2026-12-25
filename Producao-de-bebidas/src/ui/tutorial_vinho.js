import { instrumentosParaEnsaio, NOME_ENSAIO } from './lab_catalogo.js';
import { chaptalizacao, round } from '../sim/chem.js';

const minusculo = (s) => s.replace(/^\p{Lu}(?=\p{Ll})/u, (c) => c.toLowerCase());

export function proximoPassoVinho(app, requisitos, decisaoFeita) {
  const { dados, opcoes } = app.estado;
  const { celula, spec, maquinas } = app.estacaoMontada;
  const vasos = celula?.vasos;
  const controle = (maquina, id) => maquinas.find(m => m.id === maquina)?.controles().find(c => c.id === id);
  const operar = (maquina, id, texto, { valor, porque } = {}) => ({ maquina, id, texto, valor, porque });
  const espera = (texto, restaMin) => ({ espera: true, texto, restaMin });
  const tempo = (horas, texto, porque) => ({ horas, texto, porque });
  const coleta = (ponto, texto) => ({ ponto, texto });
  const proxima = texto => ({ proxima: true, texto });
  const decidir = { decisao: true, texto: 'Decida com base nas suas leituras.' };
  const medidas = (ponto, ensaio) => app.ensaiosDe({ ponto, tipo: ensaio }).filter(e => e.resultado.valido);
  const amostra = (ponto, depois = -Infinity) => app.amostras.findLast(a => a.lotId === app.lote.id && a.ponto === ponto && a.t >= depois);
  const nomePonto = id => app.estacaoMontada.pontos.find(p => p.id === id)?.label ?? 'a amostra da etapa';
  function analisar(ponto, ensaio, desde) {
    const a = amostra(ponto, desde);
    if (!a || a.volumeML <= 0) return coleta(ponto, `Colete uma amostra: ${minusculo(nomePonto(ponto))}.`);
    const [instr] = instrumentosParaEnsaio(ensaio, ensaio);
    return { instr, amostra: a.id, ensaio, alvo: `${NOME_ENSAIO[ensaio] ?? ensaio} (${minusculo(nomePonto(ponto))})`, texto: `Meça ${NOME_ENSAIO[ensaio] ?? ensaio} no laboratório. A amostra é o ${minusculo(nomePonto(ponto))}.` };
  }
  function bombear(id, origem, nome) {
    const linha = celula.linhas[id];
    const maq = `linha:${id}`;
    if (origem.vol > 1) {
      const fechada = linha.valv.indexOf(false);
      if (fechada !== -1) return operar(maq, `v${fechada}`, `Em ${nome}, abra a válvula ${fechada + 1}.`);
      if (!linha.bombaLigada) return operar(maq, 'bomba', `Ligue a bomba em ${nome}.`);
      return espera(`Transferindo. Faltam ${Math.round(origem.vol)} L.`, origem.vol / linha.vazao);
    }
    if (linha.bombaLigada) return operar(maq, 'bomba', `A transferência terminou. Desligue a bomba em ${nome}.`);
    return null;
  }

  switch (app.etapa.id) {
    case 'recepcao': {
      const r = dados.recep;
      if (!r.kg) return operar('balanca', 'kg', 'Escolha a carga recebida na balança.', { valor: '200' });
      if (!r.triado && !r.pesado) return operar('balanca', 'triar', 'Separe os cachos impróprios.', { porque: 'Uva podre ou verde contamina o mosto e estraga o aroma.' });
      if (!r.pesado) return operar('balanca', 'pesar', 'Pese e registre a carga.');
      break;
    }
    case 'desengace': {
      const { uvaRestante, esmagado, decantH } = spec.guiaDesengace();
      const motor = controle('desengacadeira', 'liga');
      if (uvaRestante > .5) return motor.valor ? espera(`Separando as bagas do engaço. Faltam ${Math.round(uvaRestante)} kg.`, uvaRestante / 6)
        : operar('desengacadeira', 'liga', 'Ligue o motor da desengaçadeira.', { porque: 'O engaço, o cabinho do cacho, deixa o vinho amargo.' });
      if (motor.valor) return operar('desengacadeira', 'liga', 'Toda a uva foi processada. Desligue o motor da desengaçadeira.');
      const prensa = controle('prensa', 'prensar');
      if (esmagado > .5 && prensa) return prensa.valor ? espera('Prensando as uvas.', esmagado / 4) : operar('prensa', 'prensar', 'Ligue a prensa para separar o mosto branco.');
      if (prensa?.valor) return operar('prensa', 'prensar', 'Desligue a prensa antes de iniciar a deburbagem.');
      if (opcoes.tipo === 'branco' && decantH < 6) return tempo(6, 'Avance 6 h para o mosto branco decantar.', 'As partículas afundam e o vinho sai mais limpo.');
      break;
    }
    case 'correcao': {
      const inicial = medidas('mosto', 'brix').at(-1);
      if (!inicial) return analisar('mosto', 'brix');
      if (dados.so2GhL <= 0) return operar('vaso:cuba', 'so2', 'Adicione 8 g/hL de metabissulfito.', { valor: 8, porque: 'O SO₂ segura bactérias e a oxidação até a levedura tomar conta.' });
      if (!amostra('mosto-corrigido') && !dados.acucarKg && chaptalizacao(inicial.resultado.valor, 11).kg100L > 0) {
        const kg = round(chaptalizacao(inicial.resultado.valor, 11).kg100L * vasos.cuba.vol / 100, 1);
        return operar('vaso:cuba', 'acucar', `Adicione ${kg.toLocaleString('pt-BR')} kg de açúcar.`, { valor: kg, porque: 'É a correção da tabela para o vinho chegar a 11 % de álcool.' });
      }
      break;
    }
    case 'fermentacao': {
      if (!(vasos.ferm.props.leveduraViab > 0)) return operar('leveduras-bio', 'bio-aplicar', 'Escolha uma levedura de vinho e clique em Preparar, Ativar e Inocular Levedura.', { porque: 'É ela que transforma o açúcar em álcool e CO₂.' });
      const fim = opcoes.tipo === 'tinto' ? 3 : opcoes.tipo === 'rose' ? 1 : 2;
      const dias = dados.diasAberta ?? 0;
      if (opcoes.tipo === 'tinto' && controle('remontagem', 'remontar') && !dados.remontagens) {
        return operar('remontagem', 'remontar', 'Faça uma remontagem.', { porque: 'A cor do tinto vem da casca, que flutua. Molhar esse chapéu extrai cor e taninos.' });
      }
      if (!requisitos.every(r => r.ok)) {
        const ultima = medidas('fermentando', 'densidade').at(-1);
        if (ultima && app.tSim - ultima.t < 6) return tempo(12, 'Avance 12 h antes da próxima leitura.', 'Três densidades separadas no tempo mostram o açúcar virando álcool.');
        return analisar('fermentando', 'densidade', ultima ? ultima.t + 6 : undefined);
      }
      if (!decisaoFeita && dias < fim - 1e-8) return tempo(12, `Avance 12 h até completar ${fim === 1 ? '24 horas' : `${fim} dias`} de fermentação aberta.`, 'O tempo com a casca define a cor deste estilo.');
      break;
    }
    case 'descuba': {
      const transferencia = bombear('D', vasos.cuba, 'Descuba ou trasfega');
      if (transferencia) return transferencia;
      const prensa = controle('prensa', 'prensar');
      if (prensa?.valor) return espera('Prensando o bagaço.', 20);
      if (prensa?.enabled) return operar('prensa', 'prensar', 'Prense o bagaço.', { porque: 'O bagaço ainda guarda vinho. A prensa desliga sozinha no fim.' });
      const leituras = medidas('vinho-pipa', 'densidade');
      const ultima = leituras.at(-1);
      const densidadesOk = leituras.length > 1 && ultima.t - leituras.at(-2).t >= 47 && Math.abs(ultima.resultado.valor - leituras.at(-2).resultado.valor) <= 1;
      if (!densidadesOk) {
        if (ultima && app.tSim - ultima.t < 47) return tempo(48, 'Avance 2 dias e repita a densidade.', 'Duas leituras iguais provam que a fermentação acabou.');
        return analisar('vinho-pipa', 'densidade', ultima ? ultima.t + 47 : undefined);
      }
      if (!medidas('vinho-pipa', 'teor alcoólico').length) return analisar('vinho-pipa', 'teor alcoólico');
      break;
    }
    case 'malolatica': {
      if (opcoes.tipo !== 'tinto') return proxima('Esta etapa é só do vinho tinto. Siga para a estabilização.');
      for (const tipo of ['pH', 'acidez titulável']) if (!medidas('antes-mlf', tipo).length) return analisar('antes-mlf', tipo);
      if (!dados.mlf.inoculado) return operar('vaso:pipa', 'bacterias', 'Adicione as bactérias láticas.', { porque: 'Elas trocam o ácido málico, mais agressivo, pelo lático, mais macio.' });
      if (vasos.pipa.props.malico > .5 && dados.mlf.sulfitado) return { refazer: app.etapaIdx, texto: 'O SO₂ entrou cedo e parou as bactérias. Recomece a etapa.', porque: 'Só sulfite depois que o ácido málico acabar.' };
      if (vasos.pipa.props.malico > .5) return tempo(24 * 7, `Avance 7 dias. O ácido málico está em ${round(vasos.pipa.props.malico, 1).toLocaleString('pt-BR')} g/L; o alvo é abaixo de 0,5.`);
      for (const tipo of ['pH', 'acidez titulável']) if (!medidas('depois-mlf', tipo).length) return analisar('depois-mlf', tipo);
      if (!dados.mlf.sulfitado) return operar('vaso:pipa', 'so2', 'Sulfite o vinho.', { porque: 'As bactérias já fizeram o trabalho. Agora é preciso detê-las.' });
      break;
    }
    case 'estabilizacao': {
      const { dias, atesto } = spec.guiaEstabilizacao();
      if (!atesto) return operar('atesto', 'atesto', 'Complete o tanque com vinho igual.', { porque: 'Ar no topo do tanque oxida o vinho e o avinagra.' });
      if (dias < 8) {
        if (vasos.frio.setpoint > -3) return operar('vaso:frio', 'setpoint', 'Ajuste a temperatura-alvo para −3,5 °C.', { valor: -3.5 });
        if (!vasos.frio.resfriando) return operar('vaso:frio', 'resfriar', 'Ligue o frio do tanque.', { porque: 'No frio, os cristais de tartarato se formam aqui, e não na garrafa.' });
        return tempo(dias < 5 ? 96 : 24, `Avance ${dias < 5 ? '4 dias' : '1 dia'}. Já se passaram ${round(dias, 0)} de 8 dias a frio.`);
      }
      const transferencia = bombear('F', vasos.frio, 'Trasfega pelo filtro de placas');
      if (transferencia) return transferencia;
      break;
    }
    case 'envase':
      if (decisaoFeita && app.lote.status !== 'envasado') {
        const liga = controle('envasadora', 'liga');
        if (vasos.pulmao?.vol >= dados.envase.unidL) return liga?.valor ? espera(`Engarrafando: ${dados.envase.cont} garrafas prontas.`, vasos.pulmao.vol / dados.envase.unidL / 20)
          : operar('envasadora', 'liga', 'Ligue a envasadora.', { porque: 'Quer um rótulo seu? Crie antes de ligar.' });
      }
      break;
  }

  const pendente = requisitos.find(r => !r.ok);
  if (pendente?.ponto && pendente.ensaio) return analisar(pendente.ponto, pendente.ensaio);
  if (pendente) return { texto: pendente.descricao };
  if (!decisaoFeita) return decidir;
  if (app.lote.status === 'envasado') return { texto: 'Rota concluída. Consulte os resultados na ficha do lote.' };
  return proxima(app.etapa.id === 'envase' ? 'Todo o lote foi engarrafado. Conclua a rota para ver o resultado.' : 'Tudo pronto. Siga para a próxima etapa.');
}
