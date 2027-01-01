// Clima: série real do El Niño/La Niña, influência por região e fenômenos sazonais.

/** ONI v6 da NOAA (anomalia no Pacífico equatorial, °C), trimestres móveis centrados em cada mês, lida em 31/12/2026.
 *  Fonte: https://cpc.ncep.noaa.gov/products/analysis_monitoring/enso/oni/v6/
 *  null = ainda não publicado: a partir daí vale a projeção do jogo, que enfraquece ao longo de 2027, como prevê a NOAA. */
export const ONI = {
  2022: [-.8, -.7, -.8, -.9, -.8, -.7, -.7, -.8, -.9, -.9, -.8, -.7], 2023: [-.5, -.3, -.1, .2, .5, .7, 1, 1.3, 1.5, 1.7, 1.9, 2], 2024: [1.8, 1.5, 1.2, .8, .4, .2, .1, 0, -.1, -.2, -.3, -.4],
  2025: [-.5, -.2, -.1, 0, 0, 0, -.1, -.3, -.4, -.6, -.6, -.6], 2026: [-.4, -.2, .1, .5, .9, 1.4, 1.8, 2.2, 2.5, 2.7, null, null],
};
export const PROJECAO = [['2026-11-15', 2.7], ['2026-12-15', 2.7], ['2027-01-15', 2.6], ['2027-02-15', 2.3], ['2027-03-15', 1.8], ['2027-04-15', 1.2], ['2027-05-15', .7], ['2027-06-15', .3]];

/** Influência por °C de anomalia: t = temperatura (°C), c = chuva (fração). Direções conforme a OMM (dez/2026) e padrões
 *  conhecidos da monção; as intensidades são simuladas. La Niña inverte o sinal. */
export const TELE = {
  br: { t: .45, c: -.05, d: 'mais calor; chuva irregular no Sudeste' }, us: { t: -.1, c: .25, d: 'inverno mais chuvoso no sudeste do país' }, no: { t: -.1, c: 0, d: 'pouca influência' }, eu: { t: 0, c: .05, d: 'pouca influência' },
  in: { t: .4, c: -.5, d: 'monção mais fraca e calor' }, gc: { t: .1, c: .3, d: 'mais chuva na Península Arábica' }, sg: { t: .45, c: -.55, d: 'seca, calor e fumaça' }, cn: { t: .1, c: .25, d: 'mais chuva no leste' }, ke: { t: .1, c: .6, d: 'chuvas intensas e enchentes' },
};

/** Fenômenos sazonais. onde = { região: [meses, chance por temporada, sensibilidade ao El Niño] }.
 *  clima = aparência no 3D · cheia = pontos no manancial · dano = prejuízo se não houver plano de seca e calor */
export const FENOMENOS = [
  { id: 'furacao', t: 'Furacão atinge a costa de {reg}', c: 'Vento e chuva derrubam linhas e atrasam obras.', clima: 'tempestade', fx: { risco: 9, obra: 1.06, sol: .25 }, cheia: 8, dano: 1, dur: 4, onde: { us: [[8, 9, 10], .4, -.25] } },
  { id: 'tufao', t: 'Tufão passa por {reg}', c: 'Portos fecham e a rede elétrica sofre.', clima: 'tempestade', fx: { risco: 8, frete: 1.12, sol: .25 }, cheia: 8, dano: 1, dur: 4, onde: { cn: [[7, 8, 9], .4, .05] } },
  { id: 'moncao', t: 'Monção intensa em {reg}', c: 'Ruas alagam, mas os reservatórios enchem.', clima: 'enchente', fx: { risco: 3, frete: 1.06, agua: .85 }, cheia: 16, dano: 1, dur: 12, onde: { in: [[6, 7, 8, 9], .55, -.3] } },
  { id: 'moncaofraca', t: 'Monção fraca preocupa {reg}', c: 'A estação das chuvas termina sem encher os mananciais.', clima: 'seca', fx: { agua: 1.3 }, dil: 'seca', soc: { comunidade: -4 }, dur: 70, ramp: 10, onde: { in: [[7, 8], .25, .5] } },
  { id: 'enchente', t: 'Enchente em {reg}', c: 'Água nas ruas, entregas paradas e risco para subestações.', clima: 'enchente', fx: { risco: 4, frete: 1.05, obra: 1.06 }, cheia: 14, dano: 1, dur: 6, onde: { br: [[12, 1, 2, 3], .35, 0], ke: [[10, 11, 12, 4, 5], .3, .35], cn: [[6, 7], .25, .1], eu: [[10, 11, 12, 1], .2, .03], sg: [[12, 1], .3, -.25], gc: [[12, 1, 2, 4], .1, .1] } },
  { id: 'ondacalor', t: 'Onda de calor em {reg}', c: 'Refrigeração no limite e consumo recorde.', clima: 'calor', fx: { tempUp: 6, energia: 1.12, risco: 1.5 }, dil: 'rede', dur: 9, ramp: 2, onde: { in: [[4, 5, 6], .5, .15], gc: [[6, 7, 8], .5, 0], eu: [[7, 8], .35, 0], us: [[7, 8], .35, 0], br: [[9, 10, 11, 1, 2], .35, .15], cn: [[7, 8], .35, 0], sg: [[4, 5], .3, .15], ke: [[2, 3], .2, .05], no: [[7], .15, 0] } },
  { id: 'ondafrio', t: 'Onda de frio extremo em {reg}', c: 'Ótimo para refrigerar, difícil para a rede elétrica.', clima: 'neve', fx: { tempUp: -11, energia: 1.25, risco: 1.7 }, dur: 8, ramp: 2, onde: { no: [[12, 1, 2], .5, -.03], eu: [[1, 2], .3, -.03], us: [[1, 2], .35, -.05], cn: [[12, 1], .3, -.05] } },
  { id: 'areia', t: 'Tempestade de areia cobre {reg}', c: 'Painéis solares apagam e filtros entopem.', clima: 'areia', fx: { sol: .2, ar: .72 }, dur: 4, onde: { gc: [[3, 4, 5, 6, 7], .55, -.05], in: [[4, 5], .15, .05] } },
  { id: 'fumaca', t: 'Fumaça de queimadas encobre {reg}', c: 'Ar ruim para as pessoas e para os equipamentos.', clima: 'fumaca', fx: { sol: .45, ar: .84 }, soc: { comunidade: -2, ambientalistas: -3 }, dur: 9, ramp: 2, onde: { br: [[8, 9], .3, .1], sg: [[8, 9, 10], .2, .35], us: [[7, 8, 9], .3, 0], eu: [[7, 8], .2, 0] } },
  { id: 'raios', t: 'Tempestade de raios sobre {reg}', c: 'Um no-break faz diferença nessas horas.', clima: 'tempestade', fx: { risco: 7 }, cheia: 2, dur: 1, onde: { br: [[10, 11, 12, 1, 2, 3], .6, 0], us: [[5, 6, 7], .3, 0], sg: [[4, 5, 10, 11], .5, -.05], ke: [[4, 11], .2, .05] } },
];

/** Nome curto do tempo, pelo campo clima dos acontecimentos */
export const TEMPO = { seca: 'seca', calor: 'onda de calor', chuva: 'chuva forte', tempestade: 'tempestade', enchente: 'enchente', neve: 'frio extremo', areia: 'areia', fumaca: 'fumaça' };
export const NOME_FENOMENO = { furacao: 'furacão', tufao: 'tufão', moncao: 'monção intensa', moncaofraca: 'monção fraca', enchente: 'enchente', ondacalor: 'onda de calor', ondafrio: 'onda de frio', areia: 'tempestade de areia', fumaca: 'fumaça de queimadas', raios: 'tempestade de raios' };
