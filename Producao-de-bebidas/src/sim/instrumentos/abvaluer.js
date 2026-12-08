// ABValuer (LT2203) – medidor eletrônico de teor alcoólico por headspace/arraste de ar.
// Ref.: manual – faixa direta 0–2 %, resolução 0,01 %, exatidão ±0,05 %, pontos 0/0,2/0,5/1,0/2,0;
// aquecimento ~5 min (cap. 5.2; guia rápido: 10 min); amostra 150 mL a 20–27 °C; 1 gota de antiespumante;
// bomba AIR 1 min; diluição 1:10 (2–20 %) ou 1:100 (20–45 %); limpeza com água até < 0,03 %.
import { abvFatorDiluicao, round } from '../chem.js';
import { InstrumentoBase } from './base.js';

export class ABValuer extends InstrumentoBase {
  constructor(seed) {
    super('ABValuer', seed);
    this.ligado = false;
    this.aquecimentoMin = 0;
    this.cal = { 0: 0.0, 0.2: 0.21, 0.5: 0.44, 1.0: 0.93, 2.0: 1.9 }; // leitura atual de cada padrão (deriva de uso)
    this.calOK = {};
    this.frasco = null; // { tipo:'padrao'|'amostra'|'agua', valor, volML, antiespuma, fator, amostraId, T }
    this.acoplado = false;
    this.vertical = true;
    this.ar = false;
    this.tAr = 0;
    this.residuo = 0.12; // álcool residual no canal
    this.inundado = false;
    this.Tamb = 23;
  }

  /** Curva de resposta: interpola o erro dos pontos de calibração. */
  resposta(real) {
    const pts = [0, 0.2, 0.5, 1.0, 2.0];
    if (real <= 0) return this.cal[0];
    for (let i = 1; i < pts.length; i++) {
      if (real <= pts[i]) {
        const a = pts[i - 1];
        const b = pts[i];
        const ea = this.cal[a] - a;
        const eb = this.cal[b] - b;
        return real + ea + ((eb - ea) * (real - a)) / (b - a);
      }
    }
    return real + (this.cal[2.0] - 2.0) * (real / 2);
  }

  passos() {
    const f = this.frasco;
    return [
      this.passo('power', this.ligado ? 'POWER (desligar)' : 'POWER (ligar)', true),
      this.passo('aquecer', 'Aguardar aquecimento (+1 min)', this.ligado, 'Ligue o aparelho.'),
      this.passo('retirar', 'Retirar o frasco (vertical) e deitar o módulo na bancada', this.acoplado, 'Frasco não está acoplado.'),
      this.passo('enxaguar', 'Enxaguar o frasco com água limpa', !this.acoplado && !f, 'Retire o frasco antes.'),
      this.passo('padrao', 'Carregar frasco com 150 mL de padrão', !this.acoplado, 'Retire o frasco antes.', { arg: 'padrao' }),
      this.passo('agua', 'Carregar frasco com 150 mL de água pura', !this.acoplado, 'Retire o frasco antes.'),
      this.passo('amostra', 'Carregar amostra diluída (fator)', !this.acoplado && !!this.amostra, !this.amostra ? 'Selecione uma amostra.' : 'Retire o frasco antes.', { arg: 'fator' }),
      this.passo('temperar', 'Aguardar o frasco chegar à temperatura ambiente (20–27 °C)', !!f && !this.acoplado, 'Carregue o frasco.'),
      this.passo('antiespuma', 'Pingar 1 gota de antiespumante', !!f && !this.acoplado && !f.antiespuma, 'Carregue o frasco.'),
      this.passo('acoplar', 'Acoplar o frasco mantendo vertical', !!f && !this.acoplado, 'Carregue o frasco.'),
      this.passo('inclinar', 'Inclinar o conjunto (erro de manuseio)', this.acoplado, ''),
      this.passo('air', this.ar ? 'AIR (desligar bomba)' : 'AIR (ligar bomba + cronômetro)', this.ligado && this.acoplado, 'Ligue e acople o frasco.'),
      this.passo('esperar', 'Aguardar 15 s', this.ar, 'Bomba desligada.'),
      this.passo('pino', 'Chave pino no furo do padrão (1 s)', this.ar && f?.tipo === 'padrao', 'Só com padrão e bomba ligada.'),
      this.passo('ler', 'Registrar leitura do visor', this.ar && f?.tipo === 'amostra', 'Meça uma amostra com a bomba ligada.'),
      this.passo('secar', 'Secar sensor e pedra difusora (após inundação)', this.inundado, ''),
    ];
  }

  executar(id, arg) {
    switch (id) {
      case 'power':
        this.ligado = !this.ligado;
        this.aquecimentoMin = 0;
        this.ar = false;
        return this.nota(this.ligado ? 'ABValuer ligado: aguarde o warmup.' : 'Desligado.');
      case 'aquecer':
        this.aquecimentoMin += 1;
        return this.nota(`Aquecimento: ${this.aquecimentoMin} min.`);
      case 'retirar':
        this.acoplado = false;
        this.ar = false;
        this.frasco = null;
        this.frascoSujo = true;
        return this.nota('Frasco retirado e conteúdo descartado; módulo deitado ligado na bancada.');
      case 'enxaguar':
        this.frascoSujo = false;
        return this.nota('Frasco enxaguado com água limpa, sem resíduos.');
      case 'padrao':
        this.frasco = { tipo: 'padrao', valor: Number(arg ?? 0.5), volML: 150, antiespuma: false, T: this.Tamb, contaminado: !!this.frascoSujo };
        return this.nota(`Frasco com 150 mL do padrão ${Number(arg ?? 0.5).toFixed(1)} %.`);
      case 'agua':
        this.frasco = { tipo: 'agua', valor: 0, volML: 150, antiespuma: false, T: this.Tamb, contaminado: !!this.frascoSujo };
        return this.nota('Frasco com 150 mL de água pura.');
      case 'amostra': {
        const fator = Number(arg ?? 10);
        const amML = 150 / fator;
        if (!this.amostra.consumir(amML)) return this.nota('Amostra insuficiente.');
        const p = this.amostra.props;
        this.frasco = {
          tipo: 'amostra',
          props: { ...p },
          valor: p.abv / fator,
          volML: 150,
          antiespuma: false,
          fator,
          amostraId: this.amostra.id,
          T: (amML * (this.amostra.props.tempC ?? this.Tamb) + (150 - amML) * this.Tamb) / 150,
          contaminado: !!this.frascoSujo,
          espuma: p.co2Add + p.co2Ferm > 0.5 || p.brix > 3,
        };
        return this.nota(`${round(amML, 1)} mL de ${this.amostra.id} + água pura até 150 mL (fator 1:${fator}).`);
      }
      case 'temperar':
        this.frasco.T = this.Tamb;
        return this.nota(`Frasco a ${this.Tamb.toFixed(1)} °C.`);
      case 'antiespuma':
        this.frasco.antiespuma = true;
        return this.nota('1 gota de antiespumante.');
      case 'acoplar':
        this.acoplado = true;
        this.vertical = true;
        this.tAr = 0;
        return this.nota('Frasco acoplado na vertical.');
      case 'inclinar':
        this.vertical = false;
        this.inundado = true;
        this.ar = false;
        return this.nota('Conjunto inclinado: líquido entrou no canal do sensor!');
      case 'air':
        this.ar = !this.ar;
        this.tAr = 0;
        return this.nota(this.ar ? 'Bomba de ar ligada; cronômetro iniciado.' : 'Bomba desligada.');
      case 'esperar': {
        this.tAr += 15;
        if (this.frasco?.tipo === 'agua') this.residuo = Math.max(0, this.residuo * 0.45);
        if (this.frasco && !this.frasco.antiespuma && this.frasco.espuma && this.tAr >= 30) {
          this.inundado = true;
          return this.nota('Espuma subiu pelo canal de medição: sensor molhado!');
        }
        return this.nota(`Bomba: ${this.tAr} s. Visor: ${this.visor().valor}`);
      }
      case 'pino': {
        const f = this.frasco;
        if (this.tAr < 60) {
          this.nota('Ajuste feito antes de 1 min: ponto ficou errado.');
          return this.calibrarPonto(f.valor, this.visorBruto());
        }
        return this.calibrarPonto(f.valor, null);
      }
      case 'secar':
        this.inundado = false;
        this.vertical = true;
        Object.keys(this.cal).forEach((k) => {
          this.cal[k] = Number(k) + this.ruido(0.12);
        });
        this.calOK = {};
        return this.nota('Sensor seco na vertical; recalibre (curva perdida).');
      case 'ler':
        return this.ler();
      default:
        return '';
    }
  }

  calibrarPonto(valor, forcado) {
    const k = [0, 0.2, 0.5, 1.0, 2.0].find((x) => Math.abs(x - valor) < 1e-6);
    if (k == null) return this.nota('Padrão sem ponto de ajuste.');
    const erroPrep = this.frasco.contaminado ? 0.08 : 0;
    this.cal[k] = forcado != null ? k + (k - forcado) : k + erroPrep;
    this.calOK[k] = forcado == null && !erroPrep;
    return this.nota(`Tela: "Calibrated" (ponto ${k.toFixed(1)} %).`);
  }

  visorBruto() {
    const f = this.frasco;
    if (!this.ligado) return null;
    if (!f || !this.acoplado || !this.ar) return round(this.resposta(this.residuo * 0.3), 2);
    const tempEfeito = f.T < 20 || f.T > 27 ? (f.T - 23) * 0.03 : 0;
    const warm = this.aquecimentoMin >= 5 ? 0 : (5 - this.aquecimentoMin) * 0.05;
    const resp = this.resposta(f.valor + this.residuo * 0.2) + tempEfeito - warm;
    const fracTempo = 1 - Math.exp(-this.tAr / 18);
    return round(resp * fracTempo, 2);
  }

  visor() {
    if (!this.ligado) return { valor: '', linha2: '' };
    if (this.inundado) return { valor: 'ERR', linha2: 'Sensor molhado' };
    if (this.aquecimentoMin < 5) return { valor: 'warmup', linha2: `Sensor: aquecendo  T:${this.Tamb.toFixed(2)} C` };
    const v = this.visorBruto();
    return { valor: v.toFixed(2), linha2: `Sensor: ${Math.round(500 + v * 30)}  T:${(this.frasco?.T ?? this.Tamb).toFixed(2)} C` };
  }

  ler() {
    const f = this.frasco;
    const v = this.visorBruto();
    const erros = [];
    if (this.aquecimentoMin < 5) erros.push('sem aquecimento completo do sensor');
    if (this.inundado) erros.push('sensor inundado');
    if (this.tAr < 60) erros.push('leitura antes de 1 minuto de bomba');
    if (!f.antiespuma) erros.push('sem antiespumante');
    if (f.contaminado) erros.push('frasco não enxaguado: resíduo da medição anterior');
    if (f.T < 20 || f.T > 27) erros.push('amostra fora de 20–27 °C');
    const calibrado = [0, 0.2, 0.5, 1.0, 2.0].every((k) => Math.abs(this.cal[k] - k) <= 0.05);
    if (!calibrado) erros.push('curva de calibração fora da exatidão (±0,05 %)');
    if (this.residuo > 0.03) erros.push('resíduo de álcool no canal (limpe com água até < 0,03 %)');
    const am = { props: f.props || this.amostra.props };
    const esperado = abvFatorDiluicao(am.props.abv);
    if (esperado.fator !== f.fator) erros.push(`fator de diluição 1:${f.fator} diferente do indicado pelo manual (${esperado.faixa})`);
    if (f.valor > 2) erros.push('leitura acima da faixa direta (2,00 %)');
    const contam = f.contaminado ? 0.06 : 0;
    const real = round((v + contam) * f.fator, 2);
    this.residuo = Math.max(this.residuo, f.valor * 0.25);
    return {
      tipo: 'teor alcoólico (ABValuer)',
      amostraId: f.amostraId,
      valor: real,
      unidade: '% v/v',
      visor: v,
      fator: f.fator,
      calculo: `${v.toFixed(2)} % (visor) × ${f.fator} = ${real} % v/v`,
      erros,
      valido: erros.length === 0,
      sintomas: this.inundado ? ['Visor ERR'] : [],
      verdadeiro: round(am.props.abv, 2),
      texto: `${real} % v/v (visor ${v.toFixed(2)} × ${f.fator})`,
    };
  }
}
