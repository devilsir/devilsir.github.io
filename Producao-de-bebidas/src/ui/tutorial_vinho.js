import { instrumentosParaEnsaio } from './lab_catalogo.js';
import { chaptalizacao } from '../sim/chem.js';

export function proximoPassoVinho(app, requisitos, decisaoFeita) {
  const { dados, opcoes } = app.estado;
  const { celula, spec, maquinas } = app.estacao;
  const vasos = celula?.vasos;
  const controle = (maquina, id) => maquinas.find(m => m.id === maquina)?.controles().find(c => c.id === id);
  const operar = (maquina, id, texto) => ({ maquina, id, texto });
  const tempo = (horas, texto) => ({ horas, texto });
  const coleta = (ponto, texto) => ({ ponto, texto });
  const proxima = texto => ({ proxima: true, texto });
  const decidir = { decisao: true, texto: 'Clique em Decidir. Confira as leituras, escolha uma opção e registre sua justificativa.' };
  const medidas = (ponto, ensaio) => app.ensaiosDe({ ponto, tipo: ensaio }).filter(e => e.resultado.valido);
  const amostra = (ponto, depois = -Infinity) => app.amostras.findLast(a => a.lotId === app.lote.id && a.ponto === ponto && a.t >= depois);
  const nomePonto = id => app.estacao.pontos.find(p => p.id === id)?.label ?? 'a amostra da etapa';
  function analisar(ponto, ensaio, desde) {
    const a = amostra(ponto, desde);
    if (!a || a.volumeML <= 0) return coleta(ponto, `Clique em ${nomePonto(ponto)} para coletar. Depois abra o laboratório.`);
    const [instr] = instrumentosParaEnsaio(ensaio, ensaio);
    return { instr, amostra: a.id, texto: `Abra o laboratório para medir ${ensaio} na amostra ${a.id}. Registre a leitura na ficha do lote.` };
  }
  function bombear(id, origem, nome) {
    const linha = celula.linhas[id];
    const maq = `linha:${id}`;
    if (origem.vol > 1) {
      const fechada = linha.valv.indexOf(false);
      if (fechada !== -1) return operar(maq, `v${fechada}`, `Em ${nome}, abra a válvula ${fechada + 1}.`);
      if (!linha.bombaLigada) return operar(maq, 'bomba', `Ligue a bomba em ${nome}.`);
      return { texto: 'Aguarde a transferência. Quando restar menos de 1 L na origem, desligue a bomba.' };
    }
    if (linha.bombaLigada) return operar(maq, 'bomba', `A transferência terminou. Desligue a bomba em ${nome}.`);
    return null;
  }

  switch (app.etapa.id) {
    case 'recepcao': {
      const r = dados.recep;
      if (!r.kg) return operar('balanca', 'kg', 'Escolha a carga recebida na balança.');
      if (!r.triado && !r.pesado) return operar('balanca', 'triar', 'Clique em Separar cachos impróprios para fazer a triagem.');
      if (!r.pesado) return operar('balanca', 'pesar', 'Clique em Pesar e registrar para confirmar o peso da carga.');
      break;
    }
    case 'desengace': {
      const { uvaRestante, esmagado, decantH } = spec.guiaDesengace();
      const motor = controle('desengacadeira', 'liga');
      if (uvaRestante > .5) return motor.valor ? { texto: 'Aguarde a desengaçadeira processar toda a carga. O visor deve indicar 0 kg.' }
        : operar('desengacadeira', 'liga', 'Ligue o motor da desengaçadeira.');
      if (motor.valor) return operar('desengacadeira', 'liga', 'Toda a uva foi processada. Desligue o motor da desengaçadeira.');
      const prensa = controle('prensa', 'prensar');
      if (esmagado > .5 && prensa) return prensa.valor ? { texto: 'Aguarde a prensa esvaziar o cesto.' } : operar('prensa', 'prensar', 'Ligue a prensa para separar o mosto branco.');
      if (prensa?.valor) return operar('prensa', 'prensar', 'Desligue a prensa antes de iniciar a deburbagem.');
      if (opcoes.tipo === 'branco' && decantH < 6) return tempo(6, 'Clique em +6 h para deixar o mosto branco decantar.');
      break;
    }
    case 'correcao': {
      const inicial = medidas('mosto', 'brix').at(-1);
      if (!inicial) return analisar('mosto', 'brix');
      if (dados.so2GhL <= 0) return operar('vaso:cuba', 'so2', 'Confira a dose de metabissulfito e clique em Adicionar.');
      if (!amostra('mosto-corrigido') && !dados.acucarKg && chaptalizacao(inicial.resultado.valor, 11).kg100L > 0) {
        return operar('vaso:cuba', 'acucar', 'Confira o cálculo para 11 °GL. Se precisar corrigir, informe a massa de açúcar e clique em Adicionar. Depois colete o mosto corrigido.');
      }
      break;
    }
    case 'fermentacao': {
      if (!(vasos.ferm.props.leveduraViab > 0)) return operar('leveduras-bio', 'bio-aplicar', 'Escolha uma levedura enológica e clique em Preparar, Ativar e Inocular Levedura.');
      const fim = opcoes.tipo === 'tinto' ? 3 : opcoes.tipo === 'rose' ? 1 : 2;
      const dias = dados.diasAberta ?? 0;
      if (opcoes.tipo === 'tinto' && controle('remontagem', 'remontar') && !dados.remontagens) {
        return operar('remontagem', 'remontar', 'Faça uma remontagem para molhar o chapéu de bagaço antes de acompanhar a densidade.');
      }
      if (!requisitos.every(r => r.ok)) {
        const ultima = medidas('fermentando', 'densidade').at(-1);
        if (ultima && app.tSim - ultima.t < 6) return tempo(12, 'Clique em +12 h antes de coletar de novo. O guia pede três densidades com pelo menos 6 h de intervalo.');
        return analisar('fermentando', 'densidade', ultima ? ultima.t + 6 : undefined);
      }
      if (!decisaoFeita && dias < fim - 1e-8) return tempo(12, `Clique em +12 h até completar ${fim === 1 ? '24 horas' : `${fim} dias`} de fermentação aberta para este estilo.`);
      break;
    }
    case 'descuba': {
      const transferencia = bombear('D', vasos.cuba, 'Descuba ou trasfega');
      if (transferencia) return transferencia;
      const prensa = controle('prensa', 'prensar');
      if (prensa?.valor) return { texto: 'Aguarde a prensa chegar a 100% e desligar.' };
      if (prensa?.enabled) return operar('prensa', 'prensar', 'Acione Prensar bagaço. A prensa desliga ao terminar.');
      const leituras = medidas('vinho-pipa', 'densidade');
      const ultima = leituras.at(-1);
      const densidadesOk = leituras.length > 1 && ultima.t - leituras.at(-2).t >= 47 && Math.abs(ultima.resultado.valor - leituras.at(-2).resultado.valor) <= 1;
      if (!densidadesOk) {
        if (ultima && app.tSim - ultima.t < 47) return tempo(48, 'Clique em +2 d e repita a leitura de densidade em uma amostra nova. As duas leituras precisam concordar.');
        return analisar('vinho-pipa', 'densidade', ultima ? ultima.t + 47 : undefined);
      }
      if (!medidas('vinho-pipa', 'teor alcoólico').length) return analisar('vinho-pipa', 'teor alcoólico');
      break;
    }
    case 'malolatica': {
      if (opcoes.tipo !== 'tinto') return proxima('Esta etapa é para o vinho tinto. Clique em Próxima etapa para iniciar a estabilização.');
      for (const tipo of ['pH', 'acidez titulável']) if (!medidas('antes-mlf', tipo).length) return analisar('antes-mlf', tipo);
      if (!dados.mlf.inoculado) return operar('vaso:pipa', 'bacterias', 'Clique em Adicionar no controle Inocular bactérias láticas.');
      if (vasos.pipa.props.malico > .5) return tempo(24 * 7, 'Clique em +7 d para continuar a malolática. Aguarde até o teor de málico ficar abaixo de 0,5 g/L.');
      for (const tipo of ['pH', 'acidez titulável']) if (!medidas('depois-mlf', tipo).length) return analisar('depois-mlf', tipo);
      if (!dados.mlf.sulfitado) return operar('vaso:pipa', 'so2', 'Clique em Adicionar no controle Sulfitar após a malolática.');
      break;
    }
    case 'estabilizacao': {
      const { dias, atesto } = spec.guiaEstabilizacao();
      if (!atesto) return operar('atesto', 'atesto', 'Clique em Completar o tanque com vinho igual para fazer o atesto.');
      if (dias < 8) {
        if (vasos.frio.setpoint > -3) return operar('vaso:frio', 'setpoint', 'Ajuste a temperatura-alvo para −3,5 °C.');
        if (!vasos.frio.resfriando) return operar('vaso:frio', 'resfriar', 'Ligue o controle de temperatura na camisa do tanque.');
        return tempo(dias < 5 ? 96 : 24, `Avance ${dias < 5 ? '4 dias' : '24 horas'}. Complete pelo menos 8 dias a frio antes de filtrar.`);
      }
      const transferencia = bombear('F', vasos.frio, 'Trasfega pelo filtro de placas');
      if (transferencia) return transferencia;
      break;
    }
    case 'envase':
      if (decisaoFeita && app.lote.status !== 'envasado') {
        const liga = controle('envasadora', 'liga');
        if (vasos.pulmao?.vol >= dados.envase.unidL) return liga?.valor ? { texto: 'Aguarde o envase enquanto o tanque pulmão ainda contém vinho para uma garrafa.' }
          : operar('envasadora', 'liga', 'Ligue a envasadora. Se quiser personalizar a garrafa, crie o rótulo antes de ligar.');
      }
      break;
  }

  const pendente = requisitos.find(r => !r.ok);
  if (pendente?.ponto && pendente.ensaio) return analisar(pendente.ponto, pendente.ensaio);
  if (pendente) return { texto: pendente.descricao };
  if (!decisaoFeita) return decidir;
  if (app.lote.status === 'envasado') return { texto: 'Rota concluída. Consulte os resultados na ficha do lote.' };
  return proxima(app.etapa.id === 'envase' ? 'Clique em Concluir rota para ver o resumo do lote.' : 'Tudo pronto. Clique em Próxima etapa.');
}
