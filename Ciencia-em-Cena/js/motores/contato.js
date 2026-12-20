// Motor do contato térmico (Sala III). MODELO DIDÁTICO, valores ilustrativos.
//
// Dois corpos espessos (mão e objeto), condução em uma dimensão, encostados por uma
// interface com condutância h. Solução analítica do semi-infinito com resistência de
// contato: fluxo q(t) = h·ΔT·F, com F = exp(H²t)·erfc(H√t) e H = h(1/e_mão + 1/e_obj).
// "e" é a efusividade térmica, raiz de (condutividade × densidade × calor específico):
// por isso o resultado não depende só da condutividade, e depende também do contato.
// O que fica de fora: forma da colher, circulação do sangue, umidade, pressão variável.

/** erfcx(x) = exp(x²)·erfc(x), aproximação racional (erro relativo < 1,2e-7), x ≥ 0. */
export function erfcx(x) {
  const t = 1 / (1 + 0.5 * x);
  const p =
    -1.26551223 +
    t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 +
    t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))));
  return t * Math.exp(p);
}

/**
 * Contato iniciado em t = 0.
 * Devolve temperaturas de superfície (°C), fluxo (W) e energia que saiu da pele (J).
 */
export function contato({ tMao, tObj, eMao, eObj, h, area }, t) {
  const dT = tMao - tObj;
  if (t <= 0) return { pele: tMao, objeto: tObj, fluxo: h * dT * area, energia: 0 };
  const soma = 1 / eMao + 1 / eObj;
  const H = h * soma;
  const F = erfcx(H * Math.sqrt(t));
  const queda = dT * (1 - F);
  return {
    pele: tMao - (queda * (1 / eMao)) / soma,
    objeto: tObj + (queda * (1 / eObj)) / soma,
    fluxo: h * dT * F * area,
    energia: ((h * dT) / (H * H)) * (F - 1 + 2 * H * Math.sqrt(t / Math.PI)) * area,
  };
}

/** Fração do aquecimento de superfície que resta Δt após um toque de duração d. */
export function restante(d, dt) {
  if (dt <= 0) return 1;
  return (Math.sqrt(d + dt) - Math.sqrt(dt)) / Math.sqrt(d);
}

/** Bancada de ensaio: guarda o tempo, os toques e as leituras. */
export class Bancada {
  constructor({ mao, materiais, iniciais, h, area, tempoMedir = 5 }) {
    Object.assign(this, { mao, materiais, h, area, tempoMedir });
    this.reiniciar(iniciais);
  }

  reiniciar(iniciais) {
    this.iniciais = { ...iniciais };
    this.t = 0;
    this.toques = Object.fromEntries(Object.keys(iniciais).map((k) => [k, []]));
  }

  jaTocado(obj) {
    return this.toques[obj].length > 0;
  }

  temperatura(obj, t = this.t) {
    return this.toques[obj].reduce(
      (s, q) => s + q.aquecimento * restante(q.duracao, t - q.fim),
      this.iniciais[obj],
    );
  }

  parametros(obj) {
    return {
      tMao: this.mao.temperatura,
      eMao: this.mao.efusividade,
      tObj: this.temperatura(obj),
      eObj: this.materiais[obj].efusividade,
      h: this.h,
      area: this.area,
    };
  }

  medir(obj) {
    const leitura = Math.round(this.temperatura(obj) * 10) / 10;
    const r = { tipo: "medir", obj, t: this.t, leitura, antes: !this.jaTocado(obj) };
    this.t += this.tempoMedir;
    return r;
  }

  /** Toca um ou mais objetos ao mesmo tempo, pela mesma duração. */
  tocar(objs, duracao) {
    const inicio = this.t;
    const resultados = objs.map((obj) => {
      const p = this.parametros(obj);
      return { obj, parametros: p, fim: contato(p, duracao) };
    });
    this.t += duracao;
    for (const r of resultados) {
      this.toques[r.obj].push({ duracao, fim: this.t, aquecimento: r.fim.objeto - r.parametros.tObj });
    }
    return { tipo: "tocar", objs, t: inicio, duracao, resultados };
  }

  esperar(dt) {
    this.t += dt;
    return { tipo: "esperar", t: this.t - dt, dt };
  }
}
