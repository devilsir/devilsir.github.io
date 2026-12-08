// Instrumentos de Microbiologia & Espectrometria do Laboratório:
// 1) Microscopio: Microscópio Óptico Binocular (4×/10×/40×/100× óleo), Câmara de Neubauer, Azul de Metileno,
//    contagem celular (×10⁶ cél/mL), viabilidade (%), brotamento (%), morfologia intra/inter-cepas e diagnóstico de contaminação.
// 2) Espectrometro: Shimadzu Rayny EDX-720 (fluorescência de raios-X elemental K/P/Mg/Ca/S/Zn/Fe/Cu) + UV-Vis (OD600 & Cor 420/520 nm).
import { clamp, round } from '../chem.js';
import { obterCepa, CONTAMINANTES, avaliarSegurancaBiologica, elementosEDXParaAmostra } from '../leveduras.js';
import { InstrumentoBase } from './base.js';
import { CAMPOS_NEUBAUER, contarNeubauer, GRUPOS_CONTAGEM_NEUBAUER, VOLUME_CONTAGEM_UL } from '../neubauer.js';

export const OBJETIVAS_MICRO = [
  { idx: 0, poder: 4, total: 40, na: 0.10, cor: '#dc2626', oleo: false, nome: '4× (40× total)' },
  { idx: 1, poder: 10, total: 100, na: 0.25, cor: '#eab308', oleo: false, nome: '10× (100× total)' },
  { idx: 2, poder: 40, total: 400, na: 0.65, cor: '#2563eb', oleo: false, nome: '40× (400× · Neubauer)' },
  { idx: 3, poder: 100, total: 1000, na: 1.25, cor: '#f8fafc', oleo: true, nome: '100× Óleo (1000× · Bactérias)' },
];

export class Microscopio extends InstrumentoBase {
  constructor(seed = 41) {
    super('Microscópio Óptico Binocular (Neubauer)', seed);
    this.objetivaIdx = 2; // 40× (400×) ideal para contagem de leveduras
    this.macro = 0.5;     // 0..1 (foco ótimo em 0.50)
    this.micro = 0.5;     // 0..1 (foco fino ótimo em 0.50)
    this.luz = 0.82;      // 0..1 reostato Köhler
    this.diafragma = 0.7; // 0..1 condensador Abbe
    this.laminaMontada = true;
    this.azulMetileno = true; // corante de viabilidade (mortas = azul)
    this.oleoImersao = false;
    this.gradeNeubauer = true;
    this.campoNeubauer = 4;
    this.grupoNeubauer = null;
    this.diluicaoNeubauer = 20;
    // Parâmetros de inspeção direta (usados quando nenhuma amostra fermentada está ativa ou ao comparar cepas!)
    this.cepaDemo = 'ca11';
    this.contaminanteDemo = 'nenhum';
    this.contaminacaoDemo = 0;
    this.geracaoDemo = 1;
    this.viabDemo = 0.94;
  }

  objetiva() {
    return OBJETIVAS_MICRO[this.objetivaIdx] || OBJETIVAS_MICRO[2];
  }

  centroNeubauer() {
    return GRUPOS_CONTAGEM_NEUBAUER[this.grupoNeubauer ?? -1] ?? CAMPOS_NEUBAUER[this.campoNeubauer] ?? CAMPOS_NEUBAUER[4];
  }

  /** Retorna o perfil biológico efetivo observado na lâmina (prioriza amostra ativa com levedura; cai no perfil de bancada). */
  dadosLamina() {
    const p = this.amostra?.props;
    const temLevAmostra = p && ((p.leveduraCelulasMl ?? 0) > 0.5 || (p.leveduraViab ?? 0) > 0.02 || (p.contaminacao ?? 0) > 0.02);
    const cepaId = temLevAmostra ? (p.leveduraCepa || 'ca11') : this.cepaDemo;
    const cepa = obterCepa(cepaId);
    const viab = temLevAmostra ? clamp(p.leveduraViab ?? 0, 0, 1) : this.viabDemo;
    const celMl = p ? Math.max(0, p.leveduraCelulasMl ?? 0) : round(48 + viab * 62, 1);
    const brot = temLevAmostra ? (p.leveduraBrotamento ?? 0) : round(cepa.morfologia.brotamentoBase * 100 * viab, 1);
    const contam = temLevAmostra ? (p.contaminacao ?? 0) : this.contaminacaoDemo;
    const agenteId = temLevAmostra ? (p.contaminanteTipo || (contam > 0.12 ? 'lactobacillus' : 'nenhum')) : this.contaminanteDemo;
    const geracao = temLevAmostra ? (p.leveduraGeracao || 1) : this.geracaoDemo;
    const abv = temLevAmostra ? (p.abv || 0) : 5.2;
    const brix = temLevAmostra ? (p.brix || 0) : 12.0;
    const avG100 = temLevAmostra ? (p.avG100 || 0.02) : (agenteId === 'acetobacter' ? 0.18 : 0.03);
    return {
      origem: temLevAmostra ? `Amostra ${this.amostra.id}` : `Cultura ${cepa.nome}`,
      cepa,
      viab,
      celMl,
      brot,
      contam,
      agente: CONTAMINANTES[agenteId] || CONTAMINANTES.nenhum,
      geracao,
      abv,
      brix,
      seguranca: avaliarSegurancaBiologica({ contaminacao: contam, contaminanteTipo: agenteId, avG100, leveduraViab: viab, leveduraGeracao: geracao }),
    };
  }

  nitidez() {
    const obj = this.objetiva();
    const erroM = Math.abs(this.macro - 0.5) * 2.4;
    const erroF = Math.abs(this.micro - 0.5) * 1.4;
    let nit = clamp(1 - erroM - erroF, 0.08, 1);
    if (obj.oleo && !this.oleoImersao) nit *= 0.45;
    return nit;
  }

  passos() {
    const obj = this.objetiva();
    return [
      this.passo('montar', 'Preparar lâmina na Câmara de Neubauer', true),
      this.passo('corar', this.azulMetileno ? 'Azul de Metileno 0,01% (ATIVO)' : 'Aplicar Azul de Metileno (viabilidade)', true),
      this.passo('objetiva', `Girar revólver → próxima objetiva (atual: ${obj.nome})`, true),
      this.passo('oleo', this.oleoImersao ? 'Óleo de imersão aplicado ✓' : 'Aplicar gota de óleo de imersão (p/ 100×)', obj.oleo || !this.oleoImersao),
      this.passo('focar', 'Focalizar (Macrométrico + Micrométrico)', this.laminaMontada, 'Monte a lâmina primeiro'),
      this.passo('contar', 'Registrar contagem celular, viabilidade e segurança', this.laminaMontada && obj.poder === 40 && this.nitidez() >= 0.65, 'Use a objetiva de 40× e ajuste o foco'),
    ];
  }

  executar(id, arg) {
    if (id === 'montar') {
      this.laminaMontada = true;
      this.macro = 0.36;
      this.micro = 0.62;
      return this.nota('Lâmina de câmara de Neubauer posicionada na platina.');
    }
    if (id === 'corar') {
      this.azulMetileno = !this.azulMetileno;
      return this.nota(this.azulMetileno ? 'Azul de Metileno 0,01% aplicado: células mortas coradas em azul intenso.' : 'Observação a fresco (sem corante).');
    }
    if (id === 'objetiva') {
      this.objetivaIdx = typeof arg === 'number' ? clamp(arg, 0, 3) : (this.objetivaIdx + 1) % 4;
      const obj = this.objetiva();
      return this.nota(`Objetiva alterada para ${obj.nome}.`);
    }
    if (id === 'oleo') {
      this.oleoImersao = !this.oleoImersao;
      return this.nota(this.oleoImersao ? 'Gota de óleo de imersão (n=1,515) aplicada na lamínula.' : 'Lâmina limpa sem óleo.');
    }
    if (id === 'focar') {
      this.macro = 0.5;
      this.micro = 0.5;
      if (this.objetiva().oleo) this.oleoImersao = true;
      return this.nota('Foco Köhler nítido alcançado (Macrométrico + Micrométrico ajustados).');
    }
    if (id === 'contar') {
      const d = this.dadosLamina();
      const nit = this.nitidez();
      if (nit < 0.65) return { erro: 'Imagem desfocada! Ajuste o foco (ou aplique óleo na 100×) antes de contar.' };
      if (!this.laminaMontada || this.objetivaIdx !== 2) return { erro: 'Monte a câmara e selecione a objetiva de 40× para contar.' };
      const contagem = contarNeubauer(d, this.diluicaoNeubauer);
      const { total, vivas, brotando } = contagem;
      const celMed = round(contagem.celMl, 1);
      const viabMed = total > 0 && this.azulMetileno ? round(100 * vivas / total, 1) : null;
      const brotMed = total ? round(100 * brotando / total, 1) : null;
      const contTxt = d.contam > 0.12 ? `⚠ ${d.agente.nome} (${Math.round(d.contam * 100)}%)` : 'Cultura limpa ✓';
      const erros = [];
      if (!total) erros.push('nenhuma célula nos grupos contados');
      else if (!this.azulMetileno) erros.push('use azul de metileno para avaliar a viabilidade');
      if (!d.seguranca.aprovado) erros.push(d.seguranca.resumo);
      return {
        tipo: 'microscopia',
        valor: viabMed,
        unidade: '% viabilidade',
        texto: `${celMed}×10⁶ cél/mL · Viab. ${viabMed == null ? 'indeterminada' : `${viabMed}%`} · Brot. ${brotMed ?? 0}% · G${d.geracao} · ${contTxt}`,
        contagem,
        calculo: `${total} células × ${this.diluicaoNeubauer} ÷ ${round(VOLUME_CONTAGEM_UL, 3).toLocaleString('pt-BR')} µL = ${Math.round(contagem.celMl * 1000).toLocaleString('pt-BR')} cél/µL`,
        erros,
        valido: erros.length === 0,
        detalhe: `${d.cepa.nome} (${d.cepa.morfologia.descricao}) · ${d.seguranca.resumo}`,
      };
    }
    return '';
  }
}

export class Espectrometro extends InstrumentoBase {
  constructor(seed = 42) {
    super('Espectrômetro Rayny EDX-720 & UV-Vis (OD600)', seed);
    this.modo = 'uvvis'; // 'uvvis' (OD600 + Cor 420/520 nm) | 'edx' (Fluorescência de Raios-X elemental)
    this.camaraFechada = false;
    this.lendo = false;
    this.progresso = 0;
    this.ultimaLeitura = null;
    this.bebidaDemo = 'cachaca';
  }

  dadosEspectro() {
    const p = this.amostra?.props || { brix: 14, abv: 8.5, leveduraCelulasMl: 78, leveduraNutricao: 0.9, od600: 1.24, turbidez: 36, contaminacao: 0.04, avG100: 0.03, so2mgL: 30 };
    const beb = this.amostra?.bebida || this.bebidaDemo;
    const od600 = round(p.od600 ?? (0.14 + (p.leveduraCelulasMl || 55) * 0.014 + (p.contaminacao || 0) * 0.8), 3);
    const abs420 = round(clamp(0.12 + (p.brix || 0) * 0.018 + (p.idadeMeses || 0) * 0.045 + (beb === 'cerveja' ? 0.35 : beb === 'vinho' ? 0.62 : 0.08), 0.04, 2.4), 3);
    const abs520 = round(beb === 'vinho' ? clamp(0.85 + (p.turbidez || 0) * 0.005, 0.2, 2.6) : round(abs420 * 0.38, 3), 3);
    const ebc = round(abs420 * 25, 1);
    const elementos = elementosEDXParaAmostra(p, beb);
    const cu = elementos.find((e) => e.symbol === 'Cu');
    return { od600, abs420, abs520, ebc, elementos, cuMgL: cu ? cu.wt : 0, bebida: beb, props: p };
  }

  passos() {
    return [
      this.passo('modo', `Alternar modo (atual: ${this.modo === 'edx' ? 'Rayny EDX-720 Raios-X' : 'UV-Vis OD600 / Cor'})`, true),
      this.passo('camara', this.camaraFechada ? 'Abrir câmara motorizada (OPEN)' : 'Fechar câmara motorizada (CLOSE)', true),
      this.passo('ler', 'Iniciar varredura espectral (START)', this.camaraFechada, 'Feche a câmara motorizada (CLOSE) antes de disparar o feixe!'),
    ];
  }

  executar(id, arg) {
    if (id === 'modo') {
      this.modo = arg || (this.modo === 'uvvis' ? 'edx' : 'uvvis');
      return this.nota(`Modo do espectrômetro: ${this.modo === 'edx' ? 'Shimadzu Rayny EDX-720 (elemental keV)' : 'UV-Vis (OD600 biomassa & Cor 420/520 nm)'}.`);
    }
    if (id === 'camara') {
      this.camaraFechada = typeof arg === 'boolean' ? arg : !this.camaraFechada;
      if (!this.camaraFechada) this.lendo = false;
      return this.nota(this.camaraFechada ? 'Câmara do Rayny EDX-720 fechada e travada (READY ✓).' : 'Câmara aberta: carrossel de 12 posições acessível.');
    }
    if (id === 'ler') {
      if (!this.camaraFechada) return { erro: 'Trava de segurança: feche a câmara (CLOSE) antes de iniciar a leitura!' };
      this.lendo = true;
      const d = this.dadosEspectro();
      if (this.modo === 'uvvis') {
        const od = round(d.od600 + this.ruido(0.015), 3);
        const fase = od < 0.35 ? 'Lag / Baixa biomassa' : od < 1.25 ? 'Exponencial (Log)' : 'Alta biomassa / Estacionária';
        this.ultimaLeitura = {
          tipo: 'espectrometria',
          valor: od,
          unidade: 'OD600',
          texto: `OD600 = ${od} (${fase}) · Abs420 = ${d.abs420} · Cor ${d.ebc} EBC`,
          valido: true,
          detalhe: `Leitura UV-Vis 420/520/600 nm · Biomassa estimada ~${Math.round(od * 72)}×10⁶ cél/mL.`,
        };
        return this.ultimaLeitura;
      }
      const cuAlerta = d.cuMgL > 5;
      this.ultimaLeitura = {
        tipo: 'espectrometria',
        valor: d.cuMgL,
        unidade: 'mg/L Cu',
        texto: `EDX-720: Cu ${d.cuMgL} mg/L ${cuAlerta ? '(⚠ > 5 mg/L MAPA!)' : '(OK ✓)'} · K/P/Mg/Zn detectados`,
        valido: !cuAlerta,
        detalhe: `Varredura XRF 0–10 keV: nutrientes minerais (K, P, Mg, Ca, Zn) e controle de cobre de alambique.`,
      };
      return this.ultimaLeitura;
    }
    return '';
  }
}
