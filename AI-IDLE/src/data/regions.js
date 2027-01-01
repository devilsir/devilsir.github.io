// Regiões. Valores simulados e simplificados, inspirados em diferenças reais (clima, matriz
// elétrica, logística). NÃO são estatísticas oficiais.
// temp média °C · amp sazonal · kwh US$/kWh · co2 g/kWh · agua US$/m³ · stress hídrico 0-1
// hormuz: exposição a choques no Golfo · ctrl: sujeita a restrição de aceleradores
export const REGIONS = {
  br: { n: 'Brasil · Sudeste', lat: -23, lon: -47, south: 1, temp: 21, amp: 4, kwh: .115, co2: 95, sun: .8, agua: 2.6, stress: .35, tax: .27, rent: .8, labor: .62, lat_ms: 45, link: .8, accept: 66, port: 1.35, hormuz: .45, ctrl: 0, grid: 7000, mix: 'Hidrelétrica predominante, eólica e solar em alta', d: 'Matriz renovável e custos moderados; importação lenta.' },
  us: { n: 'EUA · Virgínia', lat: 38, lon: -78, temp: 14, amp: 11, kwh: .092, co2: 340, sun: .6, agua: 2.1, stress: .3, tax: .24, rent: 1.5, labor: 1.45, lat_ms: 15, link: 1.2, accept: 54, port: 1, hormuz: .4, ctrl: 0, grid: 9000, mix: 'Gás, nuclear e renováveis', d: 'Conectividade máxima e talentos caros; rede elétrica disputada.' },
  no: { n: 'Nórdicos · Suécia', lat: 63, lon: 17, temp: 4, amp: 11, kwh: .062, co2: 25, sun: .35, agua: 1.8, stress: .05, tax: .23, rent: 1, labor: 1.2, lat_ms: 32, link: 1, accept: 70, port: 1.05, hormuz: .25, ctrl: 0, grid: 12000, mix: 'Hidrelétrica, nuclear e eólica', d: 'Frio natural e energia limpa.' },
  eu: { n: 'Europa Ocidental · Irlanda', lat: 53, lon: -7, temp: 10, amp: 5, kwh: .165, co2: 280, sun: .35, agua: 2.9, stress: .18, tax: .2, rent: 1.7, labor: 1.15, lat_ms: 20, link: 1.15, accept: 48, port: 1, hormuz: .75, ctrl: 0, grid: 3500, reg: 1.3, mix: 'Gás e eólica', d: 'Mercado valioso e regulado; rede elétrica no limite.' },
  in: { n: 'Índia · Mumbai', lat: 19, lon: 73, temp: 27, amp: 4, kwh: .098, co2: 690, sun: .85, agua: 1.5, stress: .8, tax: .26, rent: .6, labor: .42, lat_ms: 48, link: .8, accept: 58, port: 1.2, hormuz: .95, ctrl: 0, grid: 6000, mix: 'Carvão, com solar crescente', d: 'Grande mercado e talentos; calor e estresse hídrico.' },
  gc: { n: 'Golfo · Emirados', lat: 24, lon: 54, temp: 29, amp: 8, kwh: .07, co2: 400, sun: 1, agua: 3.8, stress: 1, tax: .09, rent: 1.1, labor: 1.1, lat_ms: 40, link: .9, accept: 64, port: 1.05, hormuz: 1.4, ctrl: .4, grid: 11000, mix: 'Gás, solar e nuclear', d: 'Energia barata e imposto baixo; calor, água dessalinizada e risco geopolítico.' },
  sg: { n: 'Sudeste Asiático · Singapura', lat: 1.3, lon: 104, temp: 28, amp: 1, kwh: .175, co2: 410, sun: .6, agua: 2.4, stress: .6, tax: .17, rent: 2.2, labor: 1.05, lat_ms: 18, link: 1.2, accept: 60, port: .85, hormuz: .9, ctrl: 0, grid: 2500, mix: 'Gás natural', d: 'Hub logístico: peças chegam rápido, terreno caríssimo.' },
  cn: { n: 'China · Leste', lat: 31, lon: 121, temp: 17, amp: 11, kwh: .088, co2: 560, sun: .55, agua: 1.4, stress: .55, tax: .25, rent: .9, labor: .75, lat_ms: 30, link: .9, accept: 66, port: .85, hormuz: .7, ctrl: 1, grid: 11000, mix: 'Carvão, com forte expansão renovável', d: 'Escala industrial; aceleradores estrangeiros sujeitos a licença.' },
  ke: { n: 'África Oriental · Quênia', lat: -1.3, lon: 36.8, south: 1, temp: 19, amp: 2, kwh: .14, co2: 90, sun: .9, agua: 2.2, stress: .65, tax: .3, rent: .5, labor: .4, lat_ms: 75, link: .5, accept: 68, port: 1.5, hormuz: .85, ctrl: 0, grid: 2200, mix: 'Geotérmica, hidrelétrica e eólica', d: 'Geotermia limpa e mercado jovem; conectividade limitada.' },
};

// Rotas de comércio exibidas no globo (origem do hardware: hub asiático)
export const HUB = { n: 'Polo de semicondutores (Leste Asiático)', lat: 24, lon: 121 };
export const HORMUZ = { n: 'Estreito de Ormuz', lat: 26.5, lon: 56.3 };

export const ENERGY_CONTRACTS = {
  spot:  { n: 'Mercado à vista', mult: 1, vol: 1, green: 0, months: 0, d: 'Acompanha o mercado: barato em calmaria, caro em crise.' },
  fixo:  { n: 'Contrato fixo de 12 meses', mult: 1.12, vol: 0, green: 0, months: 12, d: 'Prêmio de 12% por previsibilidade. Protege de choques.' },
  ppa:   { n: 'PPA renovável de 24 meses', mult: 1.2, vol: .15, green: .85, months: 24, d: 'Compra de longo prazo de energia renovável. Reduz emissões atribuídas.' },
};
export { GEO, ROTAS, FONTES_AGUA, ESTAGIOS, PORTES, PROTECOES, porteDe } from './geo.js';
