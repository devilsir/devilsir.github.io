import { abvFatorDiluicao } from '../sim/chem.js';

const passo = (id, texto, extra = {}) => ({ id, texto, ...extra });

const ALVOS_3D = {
  refrat:{ amostra:'refrat:pipeta' },
  ph:{ b7:'ph:bequer:b7', b4:'ph:bequer:b4', amostra:'ph:bequer:amostra', retirar:'ph:braco', lavar:'ph:pisseta' },
  at:{ encher:'bureta:encher', branco:'bureta:branco', pipetar:'bureta:erlen', fenol:'bureta:fenol',
    descartar:'bureta:erlen', aliquota:'bureta:pipeta:5', ler_ini:'bureta:menisco', ler_fim:'bureta:menisco',
    gota:'bureta:torneira', fluxo:'bureta:torneira' },
  av:{ amostra:'av:borbulhador', agua:'av:gerador', destilar:'av:coletor', 'av-encher':'bureta:encher',
    fenol:'bureta:fenol', 'av-inicio':'bureta:menisco', 'av-fim':'bureta:menisco',
    'av-gota':'bureta:torneira', 'av-fluxo':'bureta:torneira' },
  dens:{ esvaziar:'dens:proveta', homog:'dens:proveta', tipo:'dens:tipo:densidade', imergir:'dens:tipo:densidade', ler:'dens:fuso' },
  abv:{ aquecer:'abv:oled', enxaguar:'abv:frasco', amostra:'abv:frasco', retirar:'abv:frasco',
    temperar:'abv:frasco', acoplar:'abv:frasco', antiespuma:'abv:batfoam', esperar:'abv:air', ler:'abv:oled' },
  picno:{ lavar:'picno:corpo', esvaziar:'picno:corpo', pesar_vazio:'bal:pesar', pesar:'bal:pesar', encher_agua:'picno:agua',
    encher_amostra:'picno:corpo', 'picno-destilar':'picno:destilar', 'picno-completar':'picno:vol50', 'picno-calcular':'bal:calc' },
  micro:{ montar:'micro:neubauer', objetiva:'micro:revolver', corar:'micro:neubauer', focar:'micro:foco', contar:'micro:oculares' },
  espectro:{ camara:'espectro:close', ler:'espectro:start' },
  iodo:{ iodo:'iodo:frasco' },
  co2:{ 'medir-co2':'co2:ler', 'agitar-co2':'co2:agitar' },
};

export function alvoPassoLab(tipo, passo, I) {
  if (tipo === 'abv' && passo.id === 'padrao') return `abv:padrao:${passo.padrao}`;
  if (tipo === 'abv' && passo.id === 'pino') return `abv:pino:${I.abv.frasco?.valor}`;
  return ALVOS_3D[tipo]?.[passo.id] ?? `${tipo}:${passo.id.split(':')[0]}`;
}

export function proximoPassoLab(k, I, a, { vinho, agitado } = {}) {
  if (!a && !['micro', 'espectro'].includes(k)) return null;
  switch (k) {
    case 'refrat': {
      const r = I.refrat, p = r.prisma;
      if (r.modoLeitura === 'digital') return null;
      const medir = r.zeroConferido;
      const gotaCerta = medir ? p.conteudo === 'amostra' && p.amostraId === a.id : p.conteudo === 'agua';
      if (r.tampaAberta) {
        if (gotaCerta) return passo('tampa', 'Feche a tampa do prisma sobre a gota.');
        if (p.sujo || p.gotas) return passo('limpar', 'Limpe e seque o prisma antes de pingar.');
        return medir ? passo('amostra', 'Pingue a amostra selecionada no prisma.') : passo('agua', 'Pingue água destilada para acertar o zero.');
      }
      if (!gotaCerta) return passo('tampa', 'Abra a tampa do prisma.');
      if (r.imagem().fora || (!medir && r.escala[0] > 0)) return passo('escala', r.escala[0] > 0 ? 'Volte para a escala de 0 a 32 °Brix.' : 'A linha passou do fim da escala. Troque para a de 28 a 62 °Brix.');
      if (!medir) return passo(r.offset > 0 ? 'zero:-' : 'zero:+', `Ajuste o parafuso. Faltam ${Math.abs(r.offset).toFixed(1).replace('.', ',')} °Brix para chegar a 0,0.`);
      if (!r.nitido) return passo(r.foco < .8 ? 'foco:+' : 'foco:-', 'Ajuste a ocular até a linha ficar nítida.');
      return passo('ler', 'Leia o °Brix na ocular.');
    }
    case 'ph': {
      const m = I.ph;
      if (!m.ligado) return passo('ligar', 'Ligue o pHmetro.');
      if (!m.imerso) {
        if (!m.lavado) return passo('lavar', 'Lave e seque o eletrodo entre duas soluções.');
        if (!m.cal.p7) return passo('b7', 'Imerja o eletrodo no tampão de pH 7,00.');
        if (!m.cal.p4) return passo('b4', 'Imerja o eletrodo no tampão de pH 4,00.');
        return passo('amostra', 'Imerja o eletrodo na amostra selecionada.');
      }
      if ((m.imerso === 'b7' && m.cal.p7) || (m.imerso === 'b4' && m.cal.p4) || (m.imerso === 'amostra' && m.idImerso !== a.id)) {
        return passo('retirar', 'Retire o eletrodo para limpar e seguir para a próxima solução.');
      }
      if (m.t < 20) return passo('esperar', `Aguarde a estabilização (${Math.floor(m.t)} de 20 s).`);
      return m.imerso === 'amostra' ? passo('ler', 'Registre a leitura estabilizada do pH.') : passo('calibrar', 'Confirme este ponto de calibração.');
    }
    case 'at':
    case 'av': {
      const b = I.bureta, e = b.erlen;
      const av = k === 'av';
      if (av && e?.origem === 'av' && e.amostraId !== a.id) return passo('reset', 'Lave o conjunto e esvazie o erlenmeyer antes de trocar de amostra.');
      if (av && e?.origem !== 'av') {
        const s = I.av.s;
        if (s.borbulhador && s.amostraId !== a.id) return passo('reset', 'Lave o conjunto antes de trocar a amostra.');
        if (!s.borbulhador) return passo('amostra', 'Pipete 10 mL no borbulhador.');
        if (!s.gerador) return passo('agua', 'Abasteça o gerador de vapor com água destilada.');
        if (!s.conectado) return passo('conectar', 'Conecte o condensador.');
        if (!s.aquecendo) return passo('aquecer', 'Ligue o aquecimento com a torneira de vapor aberta.');
        if (s.torneiraVapor === 'aberta') return passo('torneira', 'Feche a torneira para conduzir o vapor pela amostra.');
        if (s.destiladoML < 100) return passo('destilar', `Recolha 100 mL de destilado (${s.destiladoML} mL até agora).`);
        return passo('titular', 'Leve o destilado à bureta para titular.');
      }
      if (!av && e && (e.origem === 'av' || (e.origem === 'branco' && I.at.branco != null) || (e.origem === 'amostra' && e.amostraId !== a.id))) {
        return passo('descartar', 'Descarte o conteúdo e lave o erlenmeyer antes de trocar de solução.');
      }
      const titularML = e ? (e.meqAcido + (e.co2meq || 0)) / b.N : 0;
      if (!av && e?.origem === 'amostra' && b.cor().rosa === 0 && titularML > b.dispensado + b.nivel + .04) {
        return passo('descartar', 'O volume que resta na bureta é insuficiente para a viragem. Lave o erlenmeyer para reiniciar.');
      }
      if (!av && !e && I.at.branco != null) {
        const { taMeqL, co2Add, co2Ferm } = a.props;
        const volumePrevisto = (taMeqL + ((co2Add || 0) + (co2Ferm || 0)) / 44) * I.at.aliquota / (1000 * b.N);
        if (volumePrevisto > b.cap - .05 && I.at.aliquota > 5) return passo('aliquota', 'Troque a pipeta até selecionar uma alíquota de 5 mL para caber na bureta.');
        if (volumePrevisto > b.nivel - .05) return passo('encher', 'Reabasteça a bureta antes de pipetar a amostra.');
      }
      if (b.nivel <= 0 && !b.dispensado) return passo(av ? 'av-encher' : 'encher', 'Encha e zere a bureta.');
      if (!e) return I.at.branco == null ? passo('branco', 'Prepare o branco antes de medir a acidez da amostra.') : passo('pipetar', 'Pipete a alíquota indicada no erlenmeyer.');
      if (!e.fenol) return passo('fenol', 'Adicione o indicador fenolftaleína.');
      if (b.leituraInicial == null) return passo(av ? 'av-inicio' : 'ler_ini', 'Anote o volume inicial no menisco.');
      const cor = b.cor();
      if (cor.rosa >= .55) return passo(av ? 'titular' : 'descartar', 'A cor ficou intensa. Refaça a titulação com incrementos menores.');
      if (cor.rosa > 0) return passo(av ? 'av-fim' : 'ler_fim', 'A cor está rosa claro. Anote o volume final e calcule a acidez.');
      const faltaML = titularML - b.dispensado;
      return faltaML > .55
        ? passo(av ? 'av-fluxo' : 'fluxo', 'Adicione titulante em incrementos de 0,50 mL enquanto a solução estiver longe da viragem.')
        : passo(av ? 'av-gota' : 'gota', 'Adicione uma gota por vez até aparecer o primeiro rosa claro persistente.');
    }
    case 'dens': {
      const d = I.dens, s = d.s;
      if (s.proveta && (s.amostraId !== a.id || s.encostado || (vinho && d.tipo !== 'densidade'))) return passo('esvaziar', 'Esvazie e lave a proveta para recomeçar com a amostra selecionada.');
      if (vinho && d.tipo !== 'densidade') return passo('tipo', 'Troque o instrumento até aparecer densímetro de massa específica.');
      if (!s.proveta) return passo('proveta', 'Encha a proveta com 250 mL da amostra.');
      if (!s.homog) return passo('homog', 'Homogeneíze a amostra para eliminar bolhas.');
      if (!s.imerso) return passo('imergir', 'Imerja o densímetro sem encostar nas paredes.');
      if (!s.temperaturaLida) return passo('termometro', 'Leia a temperatura da amostra.');
      return passo('ler', 'Leia a densidade no menisco.');
    }
    case 'abv': {
      const d = I.abv, f = d.frasco;
      if (!d.ligado) return passo('power', 'Ligue o ABValuer.');
      if (d.inundado) return passo('secar', 'Seque o sensor e a pedra difusora.');
      if (d.aquecimentoMin < 5) return passo('aquecer', `Aqueça o sensor (${d.aquecimentoMin} de 5 min).`);
      const padrao = [0, .2, .5, 1, 2].find(n => Math.abs(d.cal[n] - n) > .05);
      const enxague = padrao == null && d.residuo > .03;
      if (!f) {
        if (d.frascoSujo) return passo('enxaguar', 'Enxágue o frasco vazio.');
        if (padrao != null) return passo('padrao', `Use o padrão de ${padrao.toLocaleString('pt-BR')}% para calibrar.`, { padrao });
        if (enxague) return passo('agua', 'Carregue água pura para limpar o canal do sensor.');
        const { fator } = abvFatorDiluicao(a.props.abv);
        return passo('amostra', `Carregue a amostra${fator === 1 ? ' diretamente' : ` com diluição 1:${fator}`}.`, { fator });
      }
      const concluso = (f.tipo === 'padrao' && f.valor !== padrao) || (f.tipo === 'agua' && !enxague)
        || (f.tipo === 'amostra' && (f.amostraId !== a.id || enxague || padrao != null));
      if (concluso && d.acoplado) return passo('retirar', 'Retire o frasco antes de carregar outra solução.');
      if (!d.acoplado) {
        if (f.T < 20 || f.T > 27) return passo('temperar', 'Aguarde a amostra chegar à temperatura ambiente.');
        if (f.tipo === 'amostra' && !f.antiespuma) return passo('antiespuma', 'Adicione uma gota de antiespumante.');
        return passo('acoplar', 'Acople o frasco mantendo o módulo na vertical.');
      }
      if (!d.ar) return passo('air', 'Ligue a bomba de ar e inicie o cronômetro.');
      if (d.tAr < 60 || f.tipo === 'agua') return passo('esperar', `Avance de 15 em 15 s ${f.tipo === 'agua' ? 'até limpar o canal.' : `até completar 60 s (${Math.floor(d.tAr)} s).`}`);
      return f.tipo === 'padrao' ? passo('pino', 'Confirme o padrão após 60 s de bomba.') : passo('ler', 'Registre o valor mostrado no visor.');
    }
    case 'picno': {
      const s = I.picno.s;
      const destilar = a.props.brix > .8 || a.props.abv < 20;
      const destilado = s.destilado?.origem === a.id && s.destilado.ok;
      const amostraInadequada = s.conteudo?.tipo === 'amostra' && (s.conteudo.amostraId !== a.id || s.bolha || (destilar && !s.conteudo.destilado?.completado));
      if (amostraInadequada) return passo('esvaziar', 'Esvazie e lave o picnômetro antes de preparar a amostra.');
      if (s.conteudo?.tipo === 'agua' && s.mH2O != null) return passo('esvaziar', 'A massa com água já foi medida. Esvazie, lave e seque o picnômetro.');
      if (!s.conteudo && s.estado !== 'seco') return passo('lavar', 'Lave, enxágue e seque o picnômetro.');
      if (s.T !== 20) return passo('banho', 'Ajuste o banho termostático a 20 °C.');
      if (s.mp == null) return passo('pesar_vazio', 'Pese o picnômetro vazio e seco.');
      if (!s.conteudo) {
        if (s.mH2O == null) return passo('encher_agua', 'Encha com água destilada.');
        if (destilar && !destilado) return passo('picno-destilar', 'Destile 50 mL da bebida e recolha cerca de 60%.');
        if (destilar && !s.destilado.completado) return passo('picno-completar', 'Complete o destilado a 50 mL com água destilada.');
        return passo('encher_amostra', 'Encha devagar pela parede para evitar bolhas.');
      }
      if (!s.tampa) return passo('tampa', 'Coloque a tampa capilar e enxugue o excesso.');
      if (s.conteudo.tipo === 'amostra' && s.ma != null) return passo('picno-calcular', 'Use as três pesagens para calcular a densidade e o teor alcoólico.');
      return passo('pesar', 'Pese o picnômetro cheio.');
    }
    case 'micro': {
      const m = I.micro;
      if (!m.laminaMontada) return passo('montar', 'Prepare a lâmina com a Câmara de Neubauer.');
      if (m.objetiva().poder !== 40) return passo('objetiva', 'Gire o revólver até a objetiva de 40×.');
      if (!m.azulMetileno) return passo('corar', 'Aplique azul de metileno para distinguir as células inviáveis.');
      if (m.nitidez() < .65) return passo('focar', 'Ajuste o foco até enxergar as linhas da grade.');
      return passo('contar', 'Confira os cinco grupos na ocular ampliada e faça a contagem para obter a leitura.');
    }
    case 'espectro': return I.espectro.camaraFechada
      ? passo('ler', 'Inicie a varredura para obter a leitura.')
      : passo('camara', 'Feche a câmara motorizada antes da varredura.');
    case 'iodo': return passo('iodo', 'Pingue a amostra e o iodo na placa.');
    case 'co2': return agitado ? passo('medir-co2', 'Leia o manômetro e calcule os volumes de CO₂.') : passo('agitar-co2', 'Agite o frasco até estabilizar a pressão.');
    default: return null;
  }
}
