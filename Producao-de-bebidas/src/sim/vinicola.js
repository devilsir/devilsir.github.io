import { BARRIS_VINHO, FECHAMENTOS_VINHO, GARRAFAS_VINHO, perfilVinho } from './vinho_perfis.js';

export const SETORES = {
  campo: { nome: 'Vinhedo', cargo: 'Viticultor', entrada: 120, diaria: 36 },
  cantina: { nome: 'Cantina', cargo: 'Operador de máquinas', entrada: 160, diaria: 47 },
  lab: { nome: 'Laboratório', cargo: 'Analista', entrada: 180, diaria: 55 },
};

export const MELHORIAS = {
  campo: { nome: 'Irrigação monitorada', custo: 420, nota: 'Colha mais uvas por turno.' },
  cantina: { nome: 'Segunda linha de produção', custo: 650, nota: 'Processe e engarrafe mais por turno.' },
  lab: { nome: 'Bancada de qualidade', custo: 480, nota: 'Analise mais litros e reduza perdas.' },
  mercado: { nome: 'Vitrine climatizada', custo: 380, nota: 'Atenda mais clientes por dia.' },
};

export const ESTILOS_VINICOLA = {
  tinto: { nome: 'Tinto', cor: 0x621b37 }, rose: { nome: 'Rosé', cor: 0xd86f81 }, branco: { nome: 'Branco', cor: 0xd7bf66 },
};
const CONTROLE = 'dtc.vinicola.v1';
const MAX_PESSOAS = 4;
const dinheiro = n => Math.round(n * 100) / 100;
const inteiro = (n, max = 1e7) => Number.isFinite(n) ? Math.max(0, Math.min(max, Math.floor(n))) : 0;
const nomes = ['Dani', 'Ravi', 'Lia', 'Cris'];

export function novaVinicola(nome, tipo = 'tinto') {
  return {
    nome: nome.trim().slice(0, 48) || 'Minha vinícola', tipo: Object.hasOwn(ESTILOS_VINICOLA, tipo) ? tipo : 'tinto',
    dia: 1, caixa: 1600, receita: 0, despesa: 0, vendidas: 0, reputacao: 0,
    preco: 32, demanda: 0, uvas: 48, fermentando: [], liberando: [], pronto: [], garrafas: [],
    equipe: { campo: 0, cantina: 0, lab: 0 }, melhorias: {}, turnos: {}, perfil: perfilVinho(),
    diario: ['O vinhedo começou com 48 kg colhidos e o mercado está aberto.'],
  };
}

function anotar(s, mensagem) {
  s.diario.unshift(`Dia ${s.dia} · ${mensagem}`);
  s.diario.length = Math.min(s.diario.length, 24);
}

function pagar(s, valor) {
  if (s.caixa < valor) return false;
  s.caixa = dinheiro(s.caixa - valor);
  s.despesa = dinheiro(s.despesa + valor);
  return true;
}

export function contratar(s, id) {
  const setor = SETORES[id];
  if (!setor || s.equipe[id] === MAX_PESSOAS || !pagar(s, setor.entrada)) return false;
  s.equipe[id] += 1;
  anotar(s, `${nomes[s.equipe[id] - 1]} entrou em ${setor.nome.toLowerCase()}.`);
  return true;
}

export function dispensar(s, id) {
  if (!SETORES[id] || s.equipe[id] < 1) return false;
  s.equipe[id] -= 1;
  anotar(s, `Equipe de ${SETORES[id].nome.toLowerCase()}: ${s.equipe[id]} pessoa(s).`);
  return true;
}

export function melhorar(s, id) {
  if (!MELHORIAS[id] || s.melhorias[id] || !pagar(s, MELHORIAS[id].custo)) return false;
  s.melhorias[id] = true;
  anotar(s, `Melhoria instalada: ${MELHORIAS[id].nome}.`);
  return true;
}

export function trabalhar(s, setor) {
  if (!SETORES[setor] || Object.values(s.turnos).filter(Boolean).length >= 2 || s.turnos[setor]) return false;
  s.turnos[setor] = true;
  anotar(s, `Seu turno em ${SETORES[setor].nome.toLowerCase()} está reservado para o próximo dia.`);
  return true;
}

function retirar(lista, limite, operar) {
  for (const lote of lista) {
    if (limite < 1e-4) break;
    const quantidade = Math.min(lote.litros, limite);
    const consumido = operar(lote, quantidade);
    lote.litros = dinheiro(lote.litros - consumido);
    limite -= consumido;
  }
  return lista.filter(lote => lote.litros >= .01);
}

export function passarDia(s) {
  s.dia += 1;
  s.demanda = 0;
  const turnos = Object.fromEntries(Object.entries(SETORES).map(([id, setor]) => {
    const pagos = Math.min(s.equipe[id], Math.floor(s.caixa / setor.diaria));
    pagar(s, pagos * setor.diaria);
    if (pagos < s.equipe[id]) anotar(s, `Equipe reduzida em ${setor.nome.toLowerCase()} hoje por falta de caixa para a diária.`);
    return [id, pagos + Number(!!s.turnos[id])];
  }));
  s.turnos = {};

  const colhidas = turnos.campo * (s.melhorias.campo ? 48 : 34);
  s.uvas += colhidas;
  if (colhidas) anotar(s, `${colhidas} kg de uva colhidos.`);

  const maduras = s.liberando.filter(lote => lote.dia <= s.dia);
  s.pronto.push(...maduras);
  s.liberando = s.liberando.filter(lote => lote.dia > s.dia);
  let revisados = 0;
  const fermentou = s.fermentando.filter(lote => lote.dia <= s.dia);
  const aguardando = s.fermentando.filter(lote => lote.dia > s.dia);
  s.fermentando = aguardando.concat(retirar(fermentou, turnos.lab * (s.melhorias.lab ? 48 : 32), (lote, litros) => {
    revisados += litros;
    const barril = s.perfil.barril;
    const novo = { litros: dinheiro(litros * (s.melhorias.lab ? .99 : .97)), dia: s.dia + (barril === 'inox' ? 0 : 2), barril,
      qualidade: lote.qualidade + BARRIS_VINHO[barril].ganho + (s.melhorias.lab ? 6 : 0) };
    (novo.dia > s.dia ? s.liberando : s.pronto).push(novo);
    return litros;
  }));
  if (revisados) anotar(s, `${dinheiro(revisados)} L analisados e liberados para a adega.`);

  const vasilhas = new Map();
  for (const lote of s.pronto) {
    const id = `${lote.barril}:${lote.qualidade}`;
    const anterior = vasilhas.get(id);
    if (anterior) anterior.litros = dinheiro(anterior.litros + lote.litros);
    else vasilhas.set(id, lote);
  }
  s.pronto = [...vasilhas.values()];

  let capacidade = turnos.cantina * (s.melhorias.cantina ? 45 : 30);
  const custo = GARRAFAS_VINHO[s.perfil.garrafa].custo + FECHAMENTOS_VINHO[s.perfil.fecho].custo;
  let envasadas = 0;
  s.pronto = retirar(s.pronto, capacidade * .75, (lote, litros) => {
    const qtd = Math.min(Math.floor((litros + 1e-5) / .75), Math.floor(s.caixa / custo), capacidade);
    if (!qtd) return 0;
    pagar(s, qtd * custo);
    const estilo = { barril: lote.barril, garrafa: s.perfil.garrafa, fecho: s.perfil.fecho, qualidade: lote.qualidade };
    const caixa = s.garrafas.find(g => Object.keys(estilo).every(key => g[key] === estilo[key]));
    if (caixa) caixa.qtd += qtd;
    else s.garrafas.push({ ...estilo, qtd });
    envasadas += qtd;
    capacidade -= qtd;
    return qtd * .75;
  });
  if (envasadas) anotar(s, `${envasadas} garrafas disponíveis no mercado.`);

  const kg = Math.min(s.uvas, capacidade * 2);
  if (kg) {
    s.uvas -= kg;
    const litros = dinheiro(kg * .68);
    const qualidade = (s.tipo === 'branco' ? 69 : 67) + (s.melhorias.campo ? 5 : 0);
    s.fermentando.push({ litros, dia: s.dia + 2, qualidade });
    anotar(s, `${litros} L entraram em fermentação. Análise disponível no dia ${s.dia + 2}.`);
  }
}

export function cotarMercado(s) {
  const estoque = s.garrafas.reduce((total, g) => total + g.qtd, 0);
  const media = estoque ? s.garrafas.reduce((total, g) => total + g.qtd * g.qualidade, 0) / estoque : 0;
  const precoReferencia = Math.round(25 + (media || 67) / 8 + Math.min(7, s.reputacao / 12));
  const procura = Math.max(s.preco <= 90 ? 1 : 0, 27 + (s.dia % 4) * 3 + (s.melhorias.mercado ? 24 : 0)
    + Math.min(16, Math.floor(s.reputacao / 3)) - Math.ceil(Math.max(0, s.preco - precoReferencia) * 1.65));
  const disponivel = Math.max(0, procura - s.demanda);
  return { estoque, disponivel, precoReferencia, qtd: Math.min(estoque, disponivel) };
}

export function vender(s) {
  const { qtd } = cotarMercado(s);
  if (!qtd) return false;
  let restante = qtd;
  let pontos = 0;
  for (const grupo of s.garrafas) {
    const venda = Math.min(grupo.qtd, restante);
    grupo.qtd -= venda;
    restante -= venda;
    pontos += venda * grupo.qualidade / 100;
    if (!restante) break;
  }
  s.garrafas = s.garrafas.filter(g => g.qtd > 0);
  const total = dinheiro(qtd * s.preco);
  s.caixa = dinheiro(s.caixa + total);
  s.receita = dinheiro(s.receita + total);
  s.vendidas += qtd;
  s.demanda += qtd;
  s.reputacao = inteiro(s.reputacao + Math.max(1, pontos / 8), 100);
  anotar(s, `${qtd} garrafa(s) vendida(s) a R$ ${s.preco} cada.`);
  return true;
}

export function progressoValido(valor) {
  if (!valor || typeof valor.nome !== 'string' || !Number.isFinite(valor.caixa) || !Number.isInteger(valor.dia)) return null;
  const s = novaVinicola(valor.nome, valor.tipo);
  for (const chave of ['dia', 'vendidas', 'reputacao', 'preco', 'demanda', 'uvas']) s[chave] = inteiro(valor[chave]);
  s.dia = Math.max(1, s.dia);
  s.preco = Math.max(12, Math.min(120, s.preco || 32));
  for (const chave of ['caixa', 'receita', 'despesa']) s[chave] = Math.max(0, Math.min(1e9, Number(valor[chave]) || 0));
  s.perfil = perfilVinho(valor.perfil);
  for (const id of Object.keys(SETORES)) {
    s.equipe[id] = inteiro(valor.equipe?.[id], MAX_PESSOAS);
    s.turnos[id] = !!valor.turnos?.[id];
  }
  for (const id of Object.keys(MELHORIAS)) s.melhorias[id] = !!valor.melhorias?.[id];
  for (const fase of ['fermentando', 'liberando', 'pronto']) s[fase] = (Array.isArray(valor[fase]) ? valor[fase] : []).filter(l => l && l.litros > 0 && Number.isFinite(l.litros)).slice(0, 500)
    .map(l => ({ litros: l.litros, dia: inteiro(l.dia), qualidade: inteiro(l.qualidade, 100), barril: perfilVinho(l).barril }));
  s.garrafas = (Array.isArray(valor.garrafas) ? valor.garrafas : []).filter(g => g?.qtd > 0).slice(0, 500)
    .map(g => ({ ...perfilVinho(g), qtd: inteiro(g.qtd), qualidade: inteiro(g.qualidade, 100) }));
  if (Array.isArray(valor.diario)) s.diario = valor.diario.filter(item => typeof item === 'string').slice(0, 24);
  return s;
}

export function lerVinicola(storage = localStorage) {
  try {
    const d = JSON.parse(storage.getItem(CONTROLE) || '{}');
    return { atual: progressoValido(d.atual), personagem: d.personagem ?? {}, slots: [0, 1, 2].map(i => {
      const slot = d.slots?.[i];
      const jogo = progressoValido(slot?.jogo);
      return jogo ? { jogo, personagem: slot.personagem ?? {}, data: slot.data } : null;
    }) };
  } catch { return { atual: null, personagem: {}, slots: [null, null, null] }; }
}

export function gravarVinicola(dados, storage = localStorage) {
  try { storage.setItem(CONTROLE, JSON.stringify(dados)); return true; }
  catch { return false; }
}
