// Etapa compartilhada de fermentação alcoólica (dorna aberta ou fermentador cônico com airlock)
// com seleção de cepa de levedura, ativação/reidratação, nutrição YAN, segurança biológica, contaminação e reaproveitamento de lama ("pé-de-cuba").
import * as THREE from '../../../vendor/three.module.js';
import { Celula } from '../../sim/celula.js';
import { PERFIS_FERMENTACAO } from '../../sim/process.js';
import { clamp, round } from '../../sim/chem.js';
import { corLiquido } from '../../sim/cores.js';
import { higieneCompleta } from '../../sim/higiene.js';
import {
  LISTA_CEPAS, CONTAMINANTES, cepaPadraoParaBebida, obterCepa,
  prepararInoculo, avaliarSegurancaBiologica,
} from '../../sim/leveduras.js';
import { estacaoPadrao, pontoVaso, fermentarVaso, dosagem } from '../comum.js';
import { airlock } from '../../estacoes/maquinas.js';
import { estacaoLevedura3D } from '../../estacoes/micro_espectro.js';
import { bolhas, caixa, cilindro, esfera, grupo } from '../../render/kit.js';

export function etapaFermentacao(cfg) {
  const ensaiosSug = [...new Set([...(cfg.ensaiosSugeridos || []), 'microscopia', 'espectrometria'])];
  return {
    id: cfg.id || 'fermentacao',
    titulo: cfg.titulo || 'Fermentação',
    local: 'fábrica',
    fonte: cfg.fonte,
    objetivo: cfg.objetivo,
    dica: cfg.dica,
    estacao: estacaoPadrao,
    requisitos: cfg.requisitos,
    decisao: cfg.decisao,
    ensaiosSugeridos: ensaiosSug,
    montar(ctx) {
      const { lote, dados } = ctx;
      const perfil = PERFIS_FERMENTACAO[cfg.perfil];
      const bebidaId = lote.bebida || cfg.perfil || 'cachaca';
      const cepaIni = lote.props.leveduraCepa || dados.bioFermentacao?.cepaId || cepaPadraoParaBebida(bebidaId);

      const bio = (dados.bioFermentacao ||= {
        cepaId: cepaIni,
        tempHidratC: 35,
        reidratada: true,
        aclimatada: true,
        nutrienteDAP: true,
        nutrienteComplexo: true,
        fubaFarelo: cepaIni === 'caipira',
        aeracaoInicial: true,
        sanitizado: true,
        usandoLama: false,
        geracaoLama: dados.lamaSalva?.geracao || 2,
        lavagemAcidaLama: true,
        contaminanteSimulado: 'nenhum',
        ultimoAlerta: '',
      });
      if (lote.props.leveduraCepa) bio.cepaId = lote.props.leveduraCepa;
      const sanitizado = () => bio.sanitizado && higieneCompleta(dados);
      const preservarContaminacao = (v, res) => {
        if ((v.props.contaminacao ?? 0) <= res.contaminacao) return;
        res.contaminacao = v.props.contaminacao;
        res.contaminanteTipo = v.props.contaminanteTipo;
      };

      const propsIni = { ...lote.props, leveduraCepa: bio.cepaId };
      const cel = new Celula({
        vasos: {
          ferm: {
            nome: cfg.nomeVaso || 'Fermentador',
            cap: Math.max(cfg.cap ?? 50, lote.props.volumeL * 1.15),
            vol: lote.props.volumeL,
            props: propsIni,
            camisa: true,
            aberto: !!cfg.aberto,
            setpoint: cfg.setpoint ?? perfil.tMin + 2,
            extra: {
              dosagens: cfg.inoculo
                ? [dosagem({
                    id: 'inoculo',
                    label: cfg.inoculo.label,
                    unidade: 'g',
                    min: 0,
                    max: 500,
                    passo: 1,
                    inicial: cfg.inoculo.inicial(lote),
                    aplicar: (v, q) => {
                      dados.inoculoG = (dados.inoculoG ?? 0) + q;
                      const res = prepararInoculo({
                        cepaId: bio.cepaId,
                        tempHidratC: bio.tempHidratC,
                        reidratada: bio.reidratada,
                        aclimatada: bio.aclimatada,
                        nutrienteDAP: bio.nutrienteDAP,
                        nutrienteComplexo: bio.nutrienteComplexo,
                        fubaFarelo: bio.fubaFarelo,
                        aeracaoInicial: bio.aeracaoInicial,
                        sanitizado: sanitizado(),
                        usandoLama: bio.usandoLama,
                        geracaoLama: bio.geracaoLama,
                        lavagemAcidaLama: bio.lavagemAcidaLama,
                        contaminanteSimulado: bio.contaminanteSimulado,
                        brixMosto: v.props.brix,
                        pHMosto: v.props.pH,
                      });
                      preservarContaminacao(v, res);
                      const fatorDose = clamp(dados.inoculoG / Math.max(1, cfg.inoculo.inicial(lote)), 0.15, 1.05);
                      Object.assign(v.props, res, { leveduraViab: round(clamp(res.leveduraViab * fatorDose, 0.05, 1), 3) });
                      lote.props = { ...v.props, volumeL: v.vol };
                      bio.ultimoAlerta = res.alertas[0] || '';
                      ctx.app.registrar(`Inoculado: ${q} g de ${obterCepa(bio.cepaId).nome} (Viab. ${Math.round(v.props.leveduraViab * 100)}%, G${v.props.leveduraGeracao}).`);
                    },
                  })]
                : [],
              sensores: [
                (v) => ({ label: 'Bolhas no selo/superfície', valor: v.taxaCO2 > 0.5 ? 'intensas' : v.taxaCO2 > 0.05 ? 'moderadas' : 'nenhuma', estado: 'info' }),
                (v) => {
                  const cp = obterCepa(v.props.leveduraCepa || bio.cepaId);
                  return { label: 'Cepa ativa', valor: `${cp.nome} (G${v.props.leveduraGeracao || 1})`, estado: 'info' };
                },
                (v) => {
                  const seg = avaliarSegurancaBiologica(v.props);
                  return {
                    label: 'Segurança biológica',
                    valor: seg.nivel === 'critico' ? `BLOQUEIO · ${seg.agente.nome.split(' ')[0]}` : seg.nivel === 'alerta' ? `ALERTA · ${seg.resumo}` : 'Cultura limpa e segura ✓',
                    estado: seg.nivel === 'critico' ? 'erro' : seg.nivel === 'alerta' ? 'alerta' : 'ok',
                  };
                },
                (v) => ({
                  label: 'Biomassa · Lama',
                  valor: `${round(v.props.leveduraCelulasMl || 0, 1)}×10⁶/mL · Viab ${Math.round((v.props.leveduraViab || 0) * 100)}% · Lama ${round(v.props.lamaSedimentadaL || 0, 1)} L`,
                  estado: (v.props.leveduraViab || 0) < 0.55 ? 'alerta' : 'info',
                }),
              ],
            },
          },
        },
        linhas: [],
      });
      const v = cel.vasos.ferm;
      v.taxaCO2 = 0;

      // Mesa lateral 3D com a Estação de Leveduras, Ativação/Hidratação, YAN e Cone de Lama!
      const raioV = cfg.raio ?? 0.7;
      const mesaLev = grupo('Mesa de Leveduras & Lama');
      const tampo = caixa(0.92, 0.045, 0.54, 'inoxEscovado');
      tampo.position.y = 0.84;
      mesaLev.add(tampo);
      for (const sx of [-0.41, 0.41]) {
        for (const sz of [-0.22, 0.22]) {
          const perna = cilindro(0.022, 0.022, 0.84, 'inoxEscuro', null, 10);
          perna.position.set(sx, 0.42, sz);
          mesaLev.add(perna);
        }
      }
      const estLev3d = estacaoLevedura3D({
        escala: 1.12,
        getCepa: () => v.props.leveduraCepa || bio.cepaId,
        getAtiva: () => (v.props.leveduraViab || 0) > 0.08 || v.taxaCO2 > 0.04,
        getLama: () => (v.props.lamaSedimentadaL || 0) > 0.3 || bio.usandoLama,
        getContaminada: () => (v.props.contaminacao || 0) > 0.16,
      });
      estLev3d.position.set(0, 0.863, 0);
      mesaLev.add(estLev3d);
      mesaLev.position.set(-(raioV + 1.02), 0, 0.34);
      mesaLev.rotation.y = 0.36;

      const aplicarPreparo = () => {
        const res = prepararInoculo({
          cepaId: bio.cepaId,
          tempHidratC: bio.tempHidratC,
          reidratada: bio.reidratada,
          aclimatada: bio.aclimatada,
          nutrienteDAP: bio.nutrienteDAP,
          nutrienteComplexo: bio.nutrienteComplexo,
          fubaFarelo: bio.fubaFarelo,
          aeracaoInicial: bio.aeracaoInicial,
          sanitizado: sanitizado(),
          usandoLama: bio.usandoLama,
          geracaoLama: bio.geracaoLama,
          lavagemAcidaLama: bio.lavagemAcidaLama,
          contaminanteSimulado: bio.contaminanteSimulado,
          brixMosto: v.props.brix,
          pHMosto: v.props.pH,
        });
        preservarContaminacao(v, res);
        Object.assign(v.props, res);
        lote.props = { ...v.props, volumeL: v.vol };
        bio.ultimoAlerta = res.alertas.join(' | ');
        const cp = obterCepa(bio.cepaId);
        ctx.app.registrar(
          `Inóculo preparado (${cp.nome} · G${res.leveduraGeracao}): Viab. ${Math.round(res.leveduraViab * 100)}%, `
          + `${res.leveduraCelulasMl}×10⁶ cél/mL, YAN ${Math.round(res.leveduraNutricao * 100)}%`
          + (res.alertas.length ? ` · ${res.alertas[0]}` : ' · OK ✓'),
        );
      };

      const colherLama = () => {
        const lamaL = round(v.props.lamaSedimentadaL || 0, 2);
        const seg = avaliarSegurancaBiologica(v.props);
        if (lamaL < 0.25) {
          ctx.app.registrar('Ainda há pouca lama sedimentada no fundo: avance a fermentação para flocular a biomassa.');
          return;
        }
        const proxG = Math.min(8, (v.props.leveduraGeracao || 1) + 1);
        dados.lamaSalva = {
          cepaId: v.props.leveduraCepa || bio.cepaId,
          geracao: proxG,
          volumeL: lamaL,
          contaminacao: v.props.contaminacao || 0,
          agente: v.props.contaminanteTipo || 'nenhum',
        };
        bio.usandoLama = true;
        bio.geracaoLama = proxG;
        ctx.app.registrar(
          seg.aprovado
            ? `Lama ("pé-de-cuba") colhida: ${lamaL} L prontos para reuso na Geração G${proxG} ✓.`
            : `⚠ Lama colhida (${lamaL} L · G${proxG}) contém contaminação (${seg.agente.nome}) — recomenda-se lavagem ácida (pH 2,3) ou descarte!`,
        );
      };

      const maquinaBio = {
        id: 'leveduras-bio',
        nome: 'Levedura, Ativação, Insumos, Segurança & Lama',
        controles: () => [
          {
            id: 'bio-cepa',
            tipo: 'escolha',
            label: 'Cepa de levedura (embalagem 3D)',
            valor: bio.cepaId,
            opcoes: LISTA_CEPAS.map((c) => [c.id, `${c.nome}`]),
            acao: (val) => {
              bio.cepaId = val;
              v.props.leveduraCepa = val;
              if (val === 'caipira') bio.fubaFarelo = true;
              lote.props.leveduraCepa = val;
            },
          },
          {
            id: 'bio-temp',
            tipo: 'slider',
            label: 'Temp. reidratação/ativação (°C)',
            min: 15,
            max: 50,
            passo: 1,
            valor: bio.tempHidratC,
            fmt: (x) => `${Math.round(x)} °C ${x > 43 ? '(choque!)' : x < 20 ? '(fria)' : '(ideal)'}`,
            acao: (val) => { bio.tempHidratC = val; },
          },
          {
            id: 'bio-reid',
            tipo: 'toggle',
            label: 'Reidratação & aclimatização gradual',
            valor: bio.reidratada,
            rotuloOn: 'Ativada 35 °C',
            rotuloOff: 'A seco (choque)',
            acao: (val) => { bio.reidratada = val; bio.aclimatada = val; },
          },
          {
            id: 'bio-dap',
            tipo: 'toggle',
            label: 'Insumo YAN: Fosfato de amônio (DAP)',
            valor: bio.nutrienteDAP,
            rotuloOn: 'Com DAP',
            rotuloOff: 'Sem DAP',
            acao: (val) => { bio.nutrienteDAP = val; },
          },
          {
            id: 'bio-comp',
            tipo: 'toggle',
            label: 'Insumo complexo (Zinco/Mg/Vit. B)',
            valor: bio.nutrienteComplexo,
            rotuloOn: 'Com Zn/Mg',
            rotuloOff: 'Sem complexo',
            acao: (val) => { bio.nutrienteComplexo = val; },
          },
          {
            id: 'bio-fuba',
            tipo: 'toggle',
            label: 'Fubá de milho / farelo (pé-de-cuba caipira)',
            valor: bio.fubaFarelo,
            rotuloOn: 'Adicionado',
            rotuloOff: 'Não usado',
            acao: (val) => { bio.fubaFarelo = val; },
          },
          {
            id: 'bio-o2',
            tipo: 'toggle',
            label: 'Aeração inicial (O₂ p/ multiplicação)',
            valor: bio.aeracaoInicial,
            rotuloOn: 'Aerado (7,5 mg/L)',
            rotuloOff: 'Sem O₂',
            acao: (val) => { bio.aeracaoInicial = val; },
          },
          {
            id: 'bio-san',
            tipo: 'toggle',
            label: 'Sanitização da dorna (CIP)',
            valor: bio.sanitizado,
            rotuloOn: 'Sanitizada ✓',
            rotuloOff: 'FALHA CIP ⚠',
            acao: (val) => { bio.sanitizado = val; },
          },
          {
            id: 'bio-lama',
            tipo: 'toggle',
            label: 'Reaproveitar Lama ("pé-de-cuba" reciclada)',
            valor: bio.usandoLama,
            rotuloOn: `Lama G${bio.geracaoLama}`,
            rotuloOff: 'Inóculo novo (G1)',
            acao: (val) => { bio.usandoLama = val; },
          },
          {
            id: 'bio-gen',
            tipo: 'slider',
            label: 'Geração da lama reciclada (G2–G6)',
            min: 2,
            max: 6,
            passo: 1,
            valor: bio.geracaoLama,
            enabled: bio.usandoLama,
            motivo: 'Ative o reaproveitamento de lama acima.',
            fmt: (x) => `G${Math.round(x)}`,
            acao: (val) => { bio.geracaoLama = Math.round(val); },
          },
          {
            id: 'bio-lav',
            tipo: 'toggle',
            label: 'Lavagem ácida da lama (pH 2,3 · 90 min)',
            valor: bio.lavagemAcidaLama,
            enabled: bio.usandoLama,
            motivo: 'Disponível ao reutilizar lama.',
            rotuloOn: 'Lavada pH 2,3 ✓',
            rotuloOff: 'Sem lavagem ⚠',
            acao: (val) => { bio.lavagemAcidaLama = val; },
          },
          {
            id: 'bio-contam',
            tipo: 'escolha',
            label: 'Desafio sanitário / Contaminação',
            valor: bio.contaminanteSimulado,
            opcoes: Object.values(CONTAMINANTES).map((c) => [c.id, c.nome]),
            acao: (val) => { bio.contaminanteSimulado = val; },
          },
          {
            id: 'bio-aplicar',
            tipo: 'botao',
            label: '🧫 Preparar, Ativar e Inocular Levedura',
            acao: aplicarPreparo,
          },
          {
            id: 'bio-colher',
            tipo: 'botao',
            label: '🫙 Colher Lama ("Pé-de-Cuba") p/ Próximo Lote',
            acao: colherLama,
          },
        ],
        leituras: () => {
          const cp = obterCepa(v.props.leveduraCepa || bio.cepaId);
          const ideal = cp.bebidasIdeais.includes(bebidaId);
          const seg = avaliarSegurancaBiologica(v.props);
          const brixExcesso = v.props.brix > cp.brixMax;
          return [
            {
              label: `Cepa · ${cp.especie}`,
              valor: `${ideal ? 'Indicada ✓' : 'Fora do perfil (experimento)'} · ABV máx ${cp.abvMax}% · Brix ≤ ${cp.brixMax}`,
              estado: ideal && !brixExcesso ? 'ok' : 'alerta',
            },
            {
              label: 'Acompanhamento biológico',
              valor: `${round(v.props.leveduraCelulasMl || 0, 1)}×10⁶ cél/mL · Viab ${Math.round((v.props.leveduraViab || 0) * 100)}% · Brot ${round(v.props.leveduraBrotamento || 0, 0)}% · OD600 ${round(v.props.od600 || 0.2, 2)}`,
              estado: (v.props.leveduraViab || 0) >= 0.75 ? 'ok' : 'alerta',
            },
            {
              label: 'Perfil fermentativo (álcool & aromas)',
              valor: `Etanol ${round(v.props.abv || 0, 2)}% · Ésteres ${round(v.props.esteresRel || cp.esteres, 2)}× · Glicerol ${round(v.props.glicerolGL || 3, 1)} g/L · AV ${round(v.props.avG100 || 0, 3)} g/100mL`,
              estado: (v.props.avG100 || 0) > 0.12 ? 'erro' : 'info',
            },
            {
              label: 'Lama sedimentada & Geração',
              valor: `${round(v.props.lamaSedimentadaL || 0, 2)} L (${v.props.leveduraFase || 'Pronta'}) · G${v.props.leveduraGeracao || 1}`,
              estado: (v.props.leveduraGeracao || 1) >= 6 ? 'alerta' : 'info',
            },
            {
              label: 'Segurança sanitária (Microscópio / EDX)',
              valor: bio.ultimoAlerta || seg.resumo,
              estado: seg.nivel === 'critico' ? 'erro' : seg.nivel === 'alerta' ? 'alerta' : 'ok',
            },
          ];
        },
      };

      const extras = [{ obj: mesaLev, maquina: maquinaBio }];
      const mx = cfg.maquinaExtra?.(ctx, v);
      if (mx) extras.push({ obj: null, maquina: mx });
      const ob = cfg.aberto
        ? bolhas({ raio: 0.55, altura: 0.12, getTaxa: () => clamp(v.taxaCO2 / 6, 0, 1), n: 40, tam: 0.03 })
        : airlock({ getTaxa: () => clamp(v.taxaCO2 / 3, 0, 1) });
      dados.planilhaFerm ||= [];
      return {
        celula: cel,
        layout: { vasos: { ferm: { x: 0, z: 0, raio: raioV, altura: cfg.altura ?? 1.8, conico: !cfg.aberto, aberto: !!cfg.aberto, ladoDosagem: 1 } } },
        extras,
        aposMontar() {
          const t = this.objsCelula?.ferm;
          if (!t) return;
          t.add(ob);
          const alt = cfg.altura ?? 1.8;
          // Camada visível de lama sedimentada ("pé-de-cuba") no fundo do fermentador!
          const lamaMesh = cilindro(raioV * 0.88, raioV * 0.72, 0.08, 'espuma', 0xd6bfa0, 22);
          lamaMesh.position.y = (t.userData.base || 0.2) + 0.04;
          lamaMesh.visible = false;
          t.add(lamaMesh);

          // Espuma / Krausen dinâmico conforme cepa (pão espuma muito, EC-1118 pouco) + Película branca de contaminação!
          const krausenMesh = esfera(raioV * 0.9, 'espuma', 0xfef3c7);
          krausenMesh.scale.set(1, 0.12, 1);
          krausenMesh.visible = false;
          t.add(krausenMesh);

          const pelicMat = new THREE.MeshStandardMaterial({ color: 0xe2f4d8, roughness: 0.92, transparent: true, opacity: 0.82 });
          const pelicMesh = new THREE.Mesh(new THREE.CylinderGeometry(raioV * 0.91, raioV * 0.91, 0.015, 22), pelicMat);
          pelicMesh.visible = false;
          t.add(pelicMesh);

          const upFerm = () => {
            const nivY = (t.userData.base || 0.2) + alt * 0.95 * (v.vol / Math.max(1, v.cap));
            if (cfg.aberto) ob.position.set(0, nivY, 0);
            const lamaFrac = clamp((v.props.lamaSedimentadaL || 0) / Math.max(1, v.cap * 0.08), 0, 1);
            lamaMesh.visible = lamaFrac > 0.03;
            lamaMesh.scale.set(1, 0.3 + lamaFrac * 2.4, 1);
            lamaMesh.position.y = (t.userData.base || 0.2) + 0.02 + lamaFrac * 0.07;

            const cp = obterCepa(v.props.leveduraCepa || bio.cepaId);
            const espH = clamp(v.taxaCO2 * 0.08 * cp.espuma, 0, 0.32);
            krausenMesh.visible = !!cfg.aberto && espH > 0.015;
            krausenMesh.position.y = nivY + espH * 0.25;
            krausenMesh.scale.set(0.95, 0.06 + espH, 0.95);

            const cont = v.props.contaminacao || 0;
            pelicMesh.visible = !!cfg.aberto && cont > 0.22;
            pelicMesh.position.y = nivY + 0.012;
            pelicMat.color.setHex(v.props.contaminanteTipo === 'mofo_flor' ? 0xd9f99d : 0xf1f5f9);
          };
          t.userData.atualizar ||= [];
          t.userData.atualizar.push(upFerm);
          if (!cfg.aberto) ob.position.set(0.15, t.userData.topo + 0.25, 0);
          upFerm();
        },
        corDe: (p) => corLiquido(p),
        pontos: [pontoVaso(cel, 'ferm', cfg.ponto?.id || 'fermentando', cfg.ponto?.label || 'Fermentador (válvula de amostragem)')],
        tempo: { titulo: 'Avançar a fermentação', botoes: cfg.tempos || [1, 6, 24] },
        avancar(h) {
          cfg.aoAvancar?.(ctx, v, h);
          fermentarVaso(v, h, perfil, { tempAmb: cfg.tempAmb ?? 25 });
          lote.props = { ...v.props, volumeL: v.vol };
          lote.ponto(ctx.app.tSim + h);
        },
        camera: { alvo: { x: -0.12, y: 1.12, z: 0 }, raio: 6.0, theta: 0.31, phi: 1.08 },
        concluir() { lote.props = { ...v.props, volumeL: v.vol }; return { ok: true }; },
      };
    },
  };
}
