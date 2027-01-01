// Água, rotas de comércio, portes de datacenter e proteções. Valores simulados (hipóteses de jogo).

// Por região: exposição a cada rota (0 = nenhuma), litoral e água gasta na geração elétrica (L/kWh, simulada)
export const GEO = {
  br: { suez: .3, panama: .6, malaca: .3, costa: 1, aguaE: 3.1 }, us: { suez: .4, panama: 1.2, malaca: .2, costa: 1, aguaE: 1.7 }, no: { suez: 1.1, panama: .3, malaca: .5, costa: 1, aguaE: 1.4 },
  eu: { suez: 1.3, panama: .4, malaca: .6, costa: 1, aguaE: .9 }, in: { suez: .5, panama: .1, malaca: .9, costa: 1, aguaE: 2.3 }, gc: { suez: .7, panama: .1, malaca: 1, costa: 1, aguaE: .9 },
  sg: { suez: .3, panama: .2, malaca: 1.2, costa: 1, aguaE: .8 }, cn: { suez: .4, panama: .4, malaca: .7, costa: 1, aguaE: 1.9 }, ke: { suez: 1, panama: .1, malaca: .8, costa: 1, aguaE: 1.5 },
};
/** Passagens marítimas acompanhadas no globo e no painel de geopolítica */
export const ROTAS = {
  hormuz: { n: 'Estreito de Ormuz', lat: 26.5, lon: 56.3, d: 'Petróleo e gás do Golfo. Mexe com energia, seguros e frete.' },
  suez: { n: 'Mar Vermelho e Suez', lat: 13, lon: 43, d: 'Ligação Ásia–Europa. Fechada, os navios contornam a África.' },
  panama: { n: 'Canal do Panamá', lat: 9.1, lon: -79.7, d: 'Depende da água doce do lago Gatún: seca vira atraso no comércio.' },
  malaca: { n: 'Estreito de Malaca', lat: 2.8, lon: 101, d: 'Saída do polo de semicondutores para o oeste.' },
};

/** Fontes de água de um datacenter. man = peso sobre o manancial local; soc = peso na opinião pública */
export const FONTES_AGUA = {
  rede: { n: 'Rede pública', mult: 1, man: 1, soc: 1, custo: 0, dias: 0, d: 'Água potável. Simples, mas disputa o manancial com a cidade e sofre racionamento.' },
  poco: { n: 'Poço no aquífero', mult: .3, man: 1.5, soc: 1.3, custo: 32000, dias: 20, d: 'Barata, mas pesa mais no manancial e na vizinhança.' },
  reuso: { n: 'Esgoto tratado', mult: .6, man: .12, soc: .25, custo: 110000, dias: 45, d: 'Água não potável da estação da cidade. Quase não sofre com a seca.' },
  dessal: { n: 'Dessalinização', mult: 2.1, man: 0, soc: .15, custo: 320000, dias: 80, kwh: 3.6, d: 'Imune à seca, só no litoral. Gasta 3,6 kWh por m³ e devolve salmoura ao mar.' },
};
/** Estágios do manancial: f = parte da outorga liberada, p = preço da água */
export const ESTAGIOS = [{ n: 'Normal', f: 1, p: 1, c: 'g' }, { n: 'Alerta', f: 1, p: 1.25, c: 'w' }, { n: 'Racionamento', f: .6, p: 1.6, c: 'b' }, { n: 'Emergência', f: .25, p: 2.2, c: 'b' }];

/** Portes de datacenter. grid = kW iniciais, agua = outorga em m³/dia, com = aprovação mínima da comunidade, tar = tarifa relativa */
export const PORTES = {
  borda: { n: 'De borda', w: 10, h: 8, max: 14, base: 52000, rent: 1900, grid: 45, build: 14, agua: 15, com: 15, tar: 1.05, d: 'Pequeno e rápido de erguer, perto dos usuários. Escapa das moratórias.' },
  regional: { n: 'Regional', w: 16, h: 12, max: 34, base: 140000, rent: 5200, grid: 60, build: 30, agua: 60, com: 30, tar: 1, d: 'O padrão da indústria: cabe de alguns racks a poucos megawatts.' },
  campus: { n: 'Campus', w: 28, h: 18, max: 44, base: 980000, rent: 13500, grid: 900, build: 75, agua: 420, com: 38, tar: .95, d: 'Vários salões, subestação e torres próprias. Energia 5% mais barata.' },
  hiper: { n: 'Hiperescala', w: 40, h: 26, max: 56, base: 5200000, rent: 31000, grid: 4000, build: 150, agua: 2600, com: 46, tar: .9, d: 'Dezenas de megawatts. Energia 10% mais barata, mas pesa na rede, na água e na política local.' },
};

/** Proteções contínuas: amortecem choques, mas custam todo dia */
export const PROTECOES = {
  carga: { n: 'Seguro de carga e rotas alternativas', dia: 70, d: 'Corta 55% da alta do frete e dos atrasos em crises marítimas.' },
  chips: { n: 'Contrato prioritário de chips', dia: 110, d: 'Corta 40% da escassez de aceleradores e memória.' },
  clima: { n: 'Plano para clima extremo', dia: 60, d: 'Libera mais água no racionamento, reduz quedas de energia em ondas de calor e corta 70% dos reparos após raios, furacões, tufões e enchentes.' },
};
export const portes = Object.keys(PORTES);
/** Porte efetivo de uma instalação (saves antigos não têm o campo) */
export const porteDe = st => st.type === 'datacenter' ? PORTES[st.porte] || PORTES.regional : null;

