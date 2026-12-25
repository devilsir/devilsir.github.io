// Etapas compartilhadas de finalização: descanso/envelhecimento em tonéis, padronização de destilados e envase.
import { Celula, PROPS_AGUA } from '../../sim/celula.js';
import { round } from '../../sim/chem.js';
import { CORES, corLiquido } from '../../sim/cores.js';
import { estacaoPadrao, pontoVaso, ponto, dosagem } from '../comum.js';
import { envasadora, barris } from '../../estacoes/maquinas.js';
import { grupo, aoAtualizar, tanque } from '../../render/kit.js';
import { perfilVinho, GARRAFAS_VINHO, FECHAMENTOS_VINHO } from '../../sim/vinho_perfis.js';

export function rotuladorDoLote({ app, lote, dados }, volumeML) {
  return {
    nome: lote.nome,
    volume: `${volumeML} mL`,
    ler: () => dados.rotuloEnvase ?? null,
    salvar(rotulo) {
      dados.rotuloEnvase = rotulo;
      app.registrar(rotulo ? 'Rótulo preparado na envasadora' : 'Rótulo personalizado retirado');
    },
  };
}

export function etapaEnvase(cfg) {
  return {
    id: cfg.id || 'envase',
    titulo: cfg.titulo || 'Envase',
    local: 'envase',
    fonte: cfg.fonte,
    objetivo: cfg.objetivo,
    dica: cfg.dica,
    estacao: estacaoPadrao,
    requisitos: cfg.requisitos,
    decisao: cfg.decisao,
    montar(ctx) {
      const { app, lote, dados } = ctx;
      const cel = new Celula({
        vasos: { pulmao: { nome: cfg.nomePulmao || 'Tanque pulmão', cap: Math.max(20, lote.props.volumeL * 1.2), vol: lote.props.volumeL, props: { ...lote.props }, extra: { decanta: false } } },
        linhas: [],
      });
      const v = cel.vasos.pulmao;
      const e = { ligada: false, cont: 0, unidL: cfg.unidadeL ?? 0.7 };
      dados.envase = e;
      const rotulador = rotuladorDoLote(ctx, Math.round(e.unidL * 1000));
      const embalagem = cfg.vinho ? {
        estilo: ctx.opcoes.tipo, campos: ['garrafa', 'fecho', 'taca'],
        ler: () => perfilVinho(dados.perfilVinho),
        salvar(perfil) {
          dados.perfilVinho = perfil;
          app.registrar(`Embalagem: ${GARRAFAS_VINHO[perfil.garrafa].nome} e ${FECHAMENTOS_VINHO[perfil.fecho].nome.toLowerCase()}`);
        },
      } : null;
      const rose=!!cfg.vinho&&ctx.opcoes.tipo==='rose';
      const obj = envasadora({ getLigada: () => e.ligada && v.vol >= e.unidL,
        getRose: () => rose, getCor: () => corLiquido(rose?{...v.props,cor:CORES.rose}:v.props),
        getContagem: () => e.cont, getRotulo: rotulador.ler, getEmbalagem: embalagem?.ler });
      obj.position.set(2.2, 0, 0);
      let acum = 0;
      const maq = {
        id: 'envasadora',
        rotulador,
        embalagem,
        nome: `Envasadora (${cfg.recipiente || 'garrafa'} de ${e.unidL * 1000} mL)`,
        controles: () => [{ id: 'liga', tipo: 'toggle', label: 'Envasadora', valor: e.ligada, enabled: app.modo === 'livre' || !cfg.liberado || cfg.liberado(app), motivo: cfg.motivoBloqueio || 'Lote não liberado pelo controle de qualidade.', acao: (x) => { e.ligada = x; app.registrar(`Envasadora ${x ? 'ligada' : 'desligada'}`); } }],
        leituras: () => [
          { label: 'Envasadas', valor: `${e.cont} × ${e.unidL * 1000} mL`, estado: 'info' },
          { label: 'Restante no pulmão', valor: `${round(v.vol, 1)} L`, estado: 'info' },
          ...(embalagem ? [{ label:'Embalagem', valor: `${GARRAFAS_VINHO[embalagem.ler().garrafa].nome} · ${FECHAMENTOS_VINHO[embalagem.ler().fecho].nome}` }] : []),
          ...(cfg.leiturasExtra ? cfg.leiturasExtra(v) : []),
        ],
      };
      return {
        celula: cel,
        layout: { vasos: { pulmao: { x: -1.6, z: 0, raio: 0.6, altura: 1.6 } } },
        extras: [{ obj, maquina: maq }],
        pontos: [pontoVaso(cel, 'pulmao', cfg.pontoId || 'produto-final', cfg.pontoLabel || 'Produto final (tanque pulmão)')],
        camera: { alvo: { x: 0.4, y: 1.1, z: 0 }, raio: 8.2, theta: 0.38, phi: 1.1 },
        ativo: () => e.ligada && v.vol >= e.unidL,
        passo(dtMin) {
          if (!(e.ligada && v.vol >= e.unidL)) return;
          acum += dtMin * (cfg.garrafasMin ?? 20) * e.unidL;
          while (acum >= e.unidL && v.vol >= e.unidL) { acum -= e.unidL; v.vol -= e.unidL; e.cont += 1; }
          if (cfg.aoEnvasar) cfg.aoEnvasar(v, e);
        },
        concluir() {
          if (e.cont === 0) return { ok: false, motivo: 'Nenhuma unidade envasada.' };
          lote.status = 'envasado';
          lote.registrar(app.tSim, 'Envase', `${e.cont} unidades de ${e.unidL * 1000} mL envasadas`);
          lote.props.volumeL = v.vol;
          return { ok: true };
        },
      };
    },
  };
}

export function etapaDescanso(cfg) {
  return {
    id: cfg.id || 'descanso',
    titulo: cfg.titulo,
    local: 'adega',
    fonte: cfg.fonte,
    objetivo: cfg.objetivo,
    dica: cfg.dica,
    estacao: estacaoPadrao,
    requisitos: cfg.requisitos,
    decisao: cfg.decisao,
    montar(ctx) {
      const { app, lote, dados } = ctx;
      const st = (dados.descanso ||= { meses: 0, recipiente: cfg.recipientes[0][0] });
      const obj = grupo('Recipiente de descanso', 'tonel');
      const objBarris = barris({ n: 3, getNivel: () => 1, maquina: 'tonel' });
      const objInox = tanque({ nome: 'Tanque de descanso em aço inox', raio: 0.72, altura: 1.65, getNivel: () => 0.85, getCor: () => corLiquido(lote.props), chave: 'inox', maquina: 'tonel' });
      obj.add(objBarris, objInox);
      aoAtualizar(obj, () => {
        const inox = st.recipiente === 'inox';
        objInox.visible = inox;
        objBarris.visible = !inox;
      });
      const maq = {
        id: 'tonel',
        nome: 'Recipiente de descanso/envelhecimento',
        controles: () => [{ id: 'rec', tipo: 'escolha', label: 'Recipiente', valor: st.recipiente, opcoes: cfg.recipientes.map(([k, n]) => [k, n]), enabled: st.meses === 0, motivo: 'Já em descanso: não troque o recipiente.', acao: (x) => { st.recipiente = x; app.registrar(`Recipiente: ${x}`); } }],
        leituras: () => [{ label: 'Tempo de descanso', valor: `${round(st.meses, 1)} meses`, estado: 'info' }, { label: 'Recipiente', valor: cfg.recipientes.find((r) => r[0] === st.recipiente)[1], estado: 'info' }, ...(cfg.leituras ? cfg.leituras(st, lote) : [])],
      };
      return {
        ambiente: 'adega',
        extras: [{ obj, maquina: maq }],
        pontos: [ponto(cfg.pontoId || 'descanso', 'Destilado em descanso', () => ({ ...lote.props }), { obj })],
        tempo: { titulo: 'Avançar o descanso', botoes: cfg.tempos || [24 * 30, 24 * 90, 24 * 365] },
        avancar(h) { const m = h / (24 * 30); st.meses += m; cfg.envelhecer(lote.props, m, st); lote.props.idadeMeses = st.meses; lote.ponto(app.tSim + h); },
        camera: { alvo: { x: 0, y: 0.9, z: 0 }, raio: 5, theta: 0.3, phi: 1.15 },
        concluir() { return cfg.concluir ? cfg.concluir(st, lote) : { ok: true }; },
      };
    },
  };
}

export function etapaPadronizacao(cfg) {
  return {
    id: cfg.id || 'padronizacao',
    titulo: cfg.titulo || 'Padronização do teor',
    local: 'envase',
    fonte: cfg.fonte,
    objetivo: cfg.objetivo,
    dica: cfg.dica,
    estacao: estacaoPadrao,
    requisitos: [{ ponto: cfg.pontoAntes, ensaio: 'teor alcoólico', descricao: 'Teor alcoólico válido antes da diluição' }, { ponto: 'padronizado', ensaio: 'teor alcoólico', descricao: 'Teor alcoólico válido depois da diluição' }],
    montar(ctx) {
      const { app, lote, dados } = ctx;
      const V = lote.props.volumeL;
      dados.alvo ??= cfg.alvos[0];
      const cel = new Celula({
        vasos: {
          agua: { nome: 'Água potável', cap: V * 2.2, vol: V * 2, props: { ...PROPS_AGUA, tempC: 20 } },
          tq: {
            nome: 'Tanque de padronização',
            cap: V * 3.2,
            vol: V,
            props: { ...lote.props, tempC: 20 },
            agitador: true,
            extra: {
              dosagens: cfg.acucarMaxGL
                ? [dosagem({ id: 'acucar', label: `Açúcar (opcional; máx. ${cfg.acucarMaxGL} g/L pela fonte)`, unidade: 'g/L', min: 0, max: 30, passo: 0.5, inicial: 0, aplicar: (v, q) => { dados.acucarGL = (dados.acucarGL ?? 0) + q; v.props.brix += q / 10; app.registrar(`Açúcar: +${q} g/L`); } })]
                : [],
            },
          },
        },
        linhas: [{ id: 'A', de: 'agua', para: 'tq', bomba: true, valvulas: 1, vazao: 4, nome: 'Água → tanque (hidrômetro)' }],
      });
      cel.vasos.agua.props.cor = '#cfe8ff';
      return {
        celula: cel,
        layout: { vasos: { agua: { x: -1.8, z: 0, raio: 0.5, altura: 1.5 }, tq: { x: 1.4, z: 0, raio: 0.6, altura: 1.6 } } },
        extras: [{ obj: null, maquina: { id: 'alvo', nome: 'Especificação', controles: () => [{ id: 'alvo', tipo: 'escolha', label: 'Teor-alvo (% v/v a 20 °C)', valor: String(dados.alvo), opcoes: cfg.alvos.map((x) => [String(x), `${x} %`]), enabled: true, acao: (x) => { dados.alvo = Number(x); } }], leituras: () => [{ label: 'Faixa citada na fonte', valor: `${cfg.faixa[0]}–${cfg.faixa[1]} % v/v a 20 °C${cfg.notaFaixa ? ` (${cfg.notaFaixa})` : ''}`, estado: 'info' }] } }],
        pontos: [ponto(cfg.pontoAntes, 'Destilado antes da diluição', () => ({ ...lote.props }), { vasoId: 'tq' }), pontoVaso(cel, 'tq', 'padronizado', 'Bebida padronizada')],
        leiturasGerais: () => {
          const m = app.ensaiosDe({ ponto: cfg.pontoAntes, tipo: 'teor alcoólico' }).filter((e) => e.resultado.valido).at(-1);
          if (!m) return [{ label: 'Cálculo', valor: 'meça o teor antes de diluir', estado: 'alerta' }];
          const ag = (m.resultado.valor * V) / dados.alvo - V;
          return [{ label: `Água para ${dados.alvo} % (C1 = ${m.resultado.valor} medido; V1 = ${round(V, 2)} L)`, valor: ag > 0 ? `${round(ag, 2)} L` : 'não adicionar água', estado: 'info' }, { label: 'Água transferida', valor: `${round(cel.linhas.A.transferido, 2)} L`, estado: 'info' }];
        },
        camera: { alvo: { x: 0, y: 0.9, z: 0 }, raio: 6.5, theta: 0.4, phi: 1.05 },
        guia: () => ({ faixa: cfg.faixa }),
        concluir() { const t = cel.vasos.tq; Object.assign(lote.props, t.props, { volumeL: t.vol }); return { ok: true }; },
      };
    },
  };
}
