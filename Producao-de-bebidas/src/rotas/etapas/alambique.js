// Etapa compartilhada de destilação em alambique ou coluna de retificação (cachaça, uísque, gim).
import { passoDestilacao, acumular, novoReceptor } from '../../sim/process.js';
import { round, clamp, volumeCachaca } from '../../sim/chem.js';
import { corLiquido } from '../../sim/cores.js';
import { estacaoPadrao, sublote, ponto } from '../comum.js';
import { alambique, coluna } from '../../estacoes/maquinas.js';
import { ESTILOS_ALAMBIQUE } from '../../estacoes/maquinas/destilacao_envase.js';
import * as THREE from '../../../vendor/three.module.js';

export function propsFracao(base, r) {
  return {
    ...base,
    volumeL: r.volL,
    abv: r.abv,
    brix: 0,
    avG100: r.avG100,
    taMeqL: (((r.avG100 * 1000) / 60) * 10) / 100 * 1.1,
    cabecaRel: r.volL > 0 ? r.cabeca / r.volL : 0,
    caudaRel: r.volL > 0 ? r.cauda / r.volL : 0,
    co2Ferm: 0,
    co2Add: 0,
    leveduraViab: 0,
    turbidez: 0,
    cor: '#f2f0e6',
    pH: 4.5,
    tempC: 22,
  };
}

export function etapaAlambique(cfg) {
  return {
    id: cfg.id || 'destilacao',
    titulo: cfg.titulo || 'Destilação em alambique',
    local: 'alambique',
    fonte: cfg.fonte,
    objetivo: cfg.objetivo,
    dica: cfg.dica,
    estacao: estacaoPadrao,
    requisitos: cfg.requisitos,
    decisao: cfg.decisao,
    montar(ctx) {
      const { app, lote, dados } = ctx;
      const vol = lote.props.volumeL;
      const cald = { volL: vol, abv: lote.props.abv, avG100: lote.props.avG100 + 0.02, cabeca: 1, cauda: 1, tempC: 25 };
      const ctrl = { potencia: 0, agua: false, destino: null, estilo: cfg.estilo || 'cobre' };
      const rec = { cabeca: novoReceptor('Cabeça'), coracao: novoReceptor('Coração'), cauda: novoReceptor('Cauda') };
      let glMedido = cfg.chaveGL ? dados[cfg.chaveGL] : dados.glMedidoVinho;
      let esperado = glMedido ? volumeCachaca(vol, glMedido, cfg.glAlvo) : null;
      dados.destilacao = { rec, cald, esperado, perdaVapor: 0 };
      const atualizarEsperado = () => {
        if (esperado) return;
        const e = app.ensaiosDe({ ponto: 'carga', tipo: 'teor alcoólico' }).filter((x) => x.resultado.valido && x.etapaId === cfg.id).at(-1);
        if (e) {
          glMedido = e.resultado.valor;
          if (cfg.chaveGL) dados[cfg.chaveGL] = glMedido;
          esperado = volumeCachaca(vol, glMedido, cfg.glAlvo);
          dados.destilacao.esperado = esperado;
        }
      };
      const desligar = app.on((tipo) => { if (tipo === 'ensaios') atualizarEsperado(); });
      let saida = { abvSaida: 0, vazaoLh: 0 };
      const capRec = (esperado?.total ?? vol * 0.2) * 1.2;
      const usarColuna = !!cfg.coluna;
      const recDefs = [['cabeca', 'Cabeça'], ['coracao', 'Coração'], ['cauda', 'Cauda']].map(([k, n]) => ({ nome: n, get: () => rec[k], cap: k === 'coracao' ? capRec * 0.85 : capRec * 0.2 }));
      let obj;
      const estilosMapa = new Map();
      if (usarColuna) {
        obj = coluna({
          getNivel: () => clamp(cald.volL / Math.max(vol, 1), 0, 1),
          getCor: () => corLiquido(lote.props),
          getPotencia: () => ctrl.potencia,
          getFervendo: () => saida.vapor > 0,
          getTempTopo: () => (saida.vapor ? Math.max(78.3, 100 - saida.abvSaida * 0.22) : cald.tempC),
          getAbvSaida: () => (saida.vazaoLh > 0 ? saida.abvSaida : 0),
          getVazao: () => (ctrl.destino && saida.vazaoLh > 0 ? 1 : 0),
          cesto: !!cfg.coluna.cesto,
          getCesto: () => dados.cestoG ?? 0,
          pratos: cfg.coluna.pratos,
        });
      } else {
        obj = new THREE.Group();
        obj.name = 'Alambique (selecionável)';
        for (const [estId] of ESTILOS_ALAMBIQUE) {
          const al = alambique({
            getNivel: () => clamp(cald.volL / Math.max(vol, 1), 0, 1),
            getCor: () => corLiquido(lote.props),
            getPotencia: () => ctrl.potencia,
            getFervendo: () => saida.vapor > 0,
            getVazao: () => (ctrl.destino ? saida.vazaoLh : 0),
            getDestino: () => ctrl.destino,
            getTemp: () => (saida.vapor ? saida.tempVapor : cald.tempC),
            getAbvSaida: () => (saida.vazaoLh > 0 ? saida.abvSaida : 0),
            getAguaCond: () => ctrl.agua,
            deflegmador: !!cfg.deflegmador,
            estilo: estId,
            receptores: recDefs,
          });
          al.visible = estId === ctrl.estilo;
          obj.add(al);
          estilosMapa.set(estId, al);
        }
      }
      obj.position.set(usarColuna ? -0.5 : -1.5, 0, 0);
      const maq = {
        id: 'alambique',
        nome: usarColuna ? 'Coluna de retificação (corte)' : 'Alambique de destilação (corte)',
        controles: () => [
          ...(!usarColuna
            ? [{
                id: 'estilo',
                tipo: 'escolha',
                label: 'Material / modelo do alambique',
                valor: ctrl.estilo,
                opcoes: ESTILOS_ALAMBIQUE,
                enabled: true,
                acao: (x) => {
                  ctrl.estilo = x;
                  for (const [k, m] of estilosMapa) m.visible = k === x;
                  app.registrar(`Modelo do alambique alterado para: ${ESTILOS_ALAMBIQUE.find(([id]) => id === x)?.[1] || x}`);
                },
              }]
            : []),
          { id: 'fogo', tipo: 'slider', label: 'Fogo da fornalha', valor: ctrl.potencia, min: 0, max: 1, passo: 0.05, fmt: (x) => `${Math.round(x * 100)} %`, enabled: cald.volL > 0.05, motivo: 'Caldeira vazia.', acao: (x) => { ctrl.potencia = x; } },
          { id: 'agua', tipo: 'toggle', label: 'Água de resfriamento do condensador', valor: ctrl.agua, enabled: true, acao: (x) => { ctrl.agua = x; app.registrar(`Água do condensador ${x ? 'aberta' : 'fechada'}`); } },
          { id: 'destino', tipo: 'escolha', label: 'Seletor de frações (saída)', valor: ctrl.destino || 'fechado', opcoes: [['fechado', 'Fechado'], ['Cabeça', 'Cabeça'], ['Coração', 'Coração'], ['Cauda', 'Cauda']], enabled: true, acao: (x) => { ctrl.destino = x === 'fechado' ? null : x; app.registrar(`Saída do condensador → ${x}`); } },
        ],
        leituras: () => {
          atualizarEsperado();
          const L = [
            { label: 'Temperatura no capitel', valor: `${round(saida.vapor ? saida.tempVapor : cald.tempC, 1)} °C`, estado: 'info' },
            { label: 'Volume na caldeira', valor: `${round(cald.volL, 1)} L`, estado: 'info' },
            { label: 'Teor na saída (alcoômetro em linha)', valor: saida.vazaoLh > 0 ? `${round(saida.abvSaida, 1)} % v/v` : '—', estado: 'info' },
            { label: 'Vazão de destilado', valor: `${round(saida.vazaoLh, 2)} L/h`, estado: 'info' },
          ];
          for (const [k, n] of [['cabeca', 'Cabeça'], ['coracao', 'Coração'], ['cauda', 'Cauda']]) L.push({ label: `Receptor ${n}`, valor: `${round(rec[k].volL, 2)} L`, estado: 'info' });
          if (esperado) L.push({ label: `Esperado (${glMedido} °GL medido → ${cfg.glAlvo} °GL)`, valor: `total ${round(esperado.total, 1)} L: cabeça ${round(esperado.cabeca, 1)} · coração ${round(esperado.coracao, 1)} · cauda ${round(esperado.cauda, 1)}`, estado: 'info' });
          else L.push({ label: 'Volume esperado', valor: 'Sem teor alcoólico medido da carga: colete a “Carga da caldeira” e meça no laboratório', estado: 'alerta' });
          if (saida.vapor && !ctrl.agua) L.push({ label: 'ALERTA', valor: 'Condensador sem água: vapor escapando sem condensar', estado: 'erro' });
          if (dados.destilacao.perdaVapor > 0) L.push({ label: 'Vapor perdido', valor: `${round(dados.destilacao.perdaVapor, 2)} L`, estado: 'alerta' });
          return L;
        },
      };
      const subl = {};
      function loteFracao(k) {
        if (!subl[k]) subl[k] = sublote(app, lote, `-${k.slice(0, 3).toUpperCase()}`, `${lote.id} – ${rec[k].nome}`, propsFracao(lote.props, rec[k]));
        subl[k].props = propsFracao(lote.props, rec[k]);
        return subl[k];
      }
      const pontos = [
        ponto('carga', 'Carga da caldeira (antes de destilar)', () => (cald.tempC < 40 && cald.volL > 0.05 ? { ...lote.props, volumeL: cald.volL } : null), { volumeML: 400, obj, motivoVazio: 'A caldeira já está quente: colete antes de acender o fogo.' }),
      ].concat(
        ['cabeca', 'coracao', 'cauda'].map((k) => ponto(`fracao-${k}`, `Receptor d${k === 'coracao' ? 'o' : 'a'} ${rec[k].nome.toLowerCase()}`, () => (rec[k].volL > 0.01 ? propsFracao(lote.props, rec[k]) : null), { volumeML: 400, lote: () => loteFracao(k), obj: () => estilosMapa.get(ctrl.estilo)?.userData.provetas?.[['cabeca', 'coracao', 'cauda'].indexOf(k)] ?? obj })),
      );
      return {
        extras: [{ obj, maquina: maq }],
        pontos,
        camera: usarColuna
          ? { alvo: { x: 0.25, y: 2.35, z: 0 }, raio: 9.2, theta: 0.15, phi: 1.15 }
          : { alvo: { x: 0.55, y: 1.3, z: 0 }, raio: 8.6, theta: 0.15, phi: 1.15 },
        ativo: () => ctrl.potencia > 0,
        dispose: () => desligar(),
        passo(dtMin) {
          atualizarEsperado();
          saida = passoDestilacao(cald, dtMin / 60, { potencia: ctrl.potencia, deflegmador: !!cfg.deflegmador || usarColuna, pratos: cfg.coluna?.pratos ?? 0, resfriamentoOK: ctrl.agua });
          dados.destilacao.perdaVapor += saida.perdaVapor || 0;
          if (ctrl.destino && saida.volL > 0) {
            const k = ctrl.destino === 'Cabeça' ? 'cabeca' : ctrl.destino === 'Coração' ? 'coracao' : 'cauda';
            acumular(rec[k], saida);
          } else if (saida.volL > 0) {
            cald.volL += saida.volL;
            cald.abv = (((cald.abv * (cald.volL - saida.volL)) / 100 + saida.etanolL) / cald.volL) * 100;
            saida.vazaoLh = 0;
          }
        },
        concluir() {
          if (cfg.semCortes) {
            if (rec.coracao.volL < 0.01) return { ok: false, motivo: 'Nenhum destilado recolhido.' };
            if (ctrl.potencia > 0) return { ok: false, motivo: 'Apague o fogo antes de encerrar.' };
            const tot = ['cabeca', 'coracao', 'cauda'].map((k) => rec[k]);
            const v = tot.reduce((a, r) => a + r.volL, 0);
            const et = tot.reduce((a, r) => a + r.etanolL, 0);
            lote.props = { ...propsFracao(lote.props, rec.coracao), volumeL: v, abv: (et / v) * 100 };
            return { ok: true };
          }
          if (rec.coracao.volL < 0.01) return { ok: false, motivo: 'Nenhum coração recolhido.' };
          if (ctrl.potencia > 0) return { ok: false, motivo: 'Apague o fogo antes de encerrar.' };
          lote.props = { ...propsFracao(lote.props, rec.coracao) };
          dados.fracoes = Object.fromEntries(Object.entries(rec).map(([k, r]) => [k, { volL: r.volL, abv: r.abv }]));
          return { ok: true };
        },
      };
    },
  };
}
