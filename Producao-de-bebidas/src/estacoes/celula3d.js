// Monta a célula de processo em 3D e gera os descritores de máquina (controles + leituras) para a interface.
// Inclui efeitos de vapor em tanques aquecidos, espuma/krausen de fermentação e bancada de insumos/reagentes dosados.
import * as THREE from '../../vendor/three.module.js';
import { tanque, bomba, valvula, tubo, manometro, agitador, queimador, visorTexto, rotulo, grupo, aoAtualizar, clicavel, vaporPluma, espumaSuperficie, V, caixa } from '../render/kit.js';
import { round } from '../sim/chem.js';
import { corLiquido } from '../sim/cores.js';
import { frascoReagenteSolido, frascoReagenteLiquido, sacoInsumo, tigelaBotanicos } from './reagentes.js';
import { tampaComSuspiro } from './maquinas/suspiro_fermentacao.js';

/** Cria uma pequena bancada lateral com reagentes/insumos reais (sólidos/líquidos) quando o vaso possui dosagens. */
function propsDosagem(v, raio, x, z, { ladoDosagem: lado = x <= 0 ? -1 : 1, sacoDosagemX = 0.54 } = {}) {
  if (!v.dosagens?.length) return null;
  const g = grupo(`Insumos de ${v.nome}`);
  const mesa = caixa(0.72, 0.56, 0.44, 'inoxEscuro');
  mesa.position.y = 0.28;
  g.add(mesa);
  const tampo = caixa(0.76, 0.04, 0.48, 'inox');
  tampo.position.y = 0.58;
  g.add(tampo);

  const labels = v.dosagens.map((fn) => {
    try { return (fn(v)?.label || '').toLowerCase(); } catch { return ''; }
  });
  const temBot = labels.some((l) => /zimbro|coentro|botân|lúpul|lupul/.test(l));
  const temSaco = labels.some((l) => /açúcar|acucar|malte|sacarose|dextrose|terra/.test(l));
  const temCarvao = labels.some((l) => /carvão|carvao/.test(l));
  const temLev = labels.some((l) => /levedura|fermento|inóculo|inoculo/.test(l));

  if (temBot) {
    const t1 = tigelaBotanicos({ tipo: labels.some((l) => /lúpul|lupul/.test(l)) ? 'lupulo' : 'zimbro', escala: 1.05 });
    t1.position.set(-0.18, 0.6, 0.02);
    g.add(t1);
    const t2 = tigelaBotanicos({ tipo: 'especiarias', escala: 0.95 });
    t2.position.set(0.18, 0.6, 0.02);
    g.add(t2);
  } else if (temCarvao) {
    const f1 = frascoReagenteSolido({ nome: 'Carvão ativado', formula: 'C (granular)', tipoSolido: 'carvao', corSolido: 0x1a1e24, escala: 1.15, aberto: true });
    f1.position.set(-0.12, 0.6, 0);
    g.add(f1);
  } else {
    const fSol = frascoReagenteSolido({
      nome: temLev ? 'Levedura seca' : 'Aditivo P.A.',
      formula: temLev ? 'S. cerevisiae' : 'Sólido / sais',
      tipoSolido: temLev ? 'levedura' : 'cristal',
      corSolido: temLev ? 0xdcc694 : 0xf4f7fb,
      escala: 1.1,
      aberto: true,
    });
    fSol.position.set(-0.16, 0.6, 0.04);
    g.add(fSol);
    const fLiq = frascoReagenteLiquido({ nome: 'Solução / Extrato', formula: 'Dosagem líquida', ambar: true, corLiquido: 0xe2a83c, escala: 1.05 });
    fLiq.position.set(0.17, 0.6, -0.02);
    g.add(fLiq);
  }

  if (temSaco) {
    const sc = sacoInsumo({ nome: 'Insumo sólido', corGrao: 0xf4f6f9, escala: 0.72 });
    sc.position.set(sacoDosagemX, 0, 0.05);
    g.add(sc);
  }

  g.position.set(x + lado * (raio + 0.65), 0, z + 0.35);
  return g;
}

export function montarCelula(cel, layout, { app, corDe = corLiquido } = {}) {
  const raiz = grupo('célula');
  const maquinas = [];
  const objs = {};
  for (const [id, v] of Object.entries(cel.vasos)) {
    const L = layout.vasos[id] || {};
    if (L.oculto) continue;
    const raio = L.raio ?? 0.6;
    const altura = L.altura ?? 1.5;
    const aberto = !!(v.aberto || L.aberto);
    const temSuspiro = !!L.suspiro && !aberto;
    const t = tanque({ nome: v.nome, raio, altura, conico: L.conico, aberto, tampa: !temSuspiro, chave: L.chave ?? 'inox', pernas: L.pernas ?? true, getNivel: () => cel.nivel(id), getCor: () => corDe(v.props, v), maquina: `vaso:${id}` });
    if (temSuspiro) {
      const tampa = tampaComSuspiro({raio,getAtividade:()=>v.vol>.1 ? v.taxaCO2??0 : 0});
      tampa.position.y = t.userData.topo;
      t.add(tampa);
    }
    t.position.set(L.x ?? 0, 0, L.z ?? 0);
    raiz.add(t);
    clicavel(t, `vaso:${id}`, null, v.nome);
    const r = rotulo(v.nome, { escala: Math.min(0.22, 0.08 + raio * 0.16) });
    r.position.set(0, t.userData.topo + (temSuspiro ? .56 : .36), 0);
    t.add(r);

    // Painel digital do vaso: volume e temperatura simulados
    const vis = visorTexto({ w: 0.5, h: 0.26, linhas: () => [`${round(v.vol, 1)} L`, `${round(v.props.tempC, 1)} °C`] });
    vis.position.set(0, t.userData.base + 0.35, raio + 0.025);
    t.add(vis);
    // Onde cada controle fica no modelo: é o que a aula ilumina
    const pecas = { setpoint: vis, potencia: vis, resfriar: vis };

    if (v.aquecedor) {
      const q = queimador({ getPotencia: () => (v.aquecendo ? v.potencia : 0), raio });
      q.position.y = t.userData.base - 0.12;
      t.add(q);
      pecas.aquecer = q;
      // Pluma de vapor quando o líquido aquece acima de 72 °C
      const vap = vaporPluma({
        raio: raio * 0.65,
        altura: 0.9,
        getTaxa: () => (v.vol > 0.1 && v.props.tempC > 72 ? Math.min(1, (v.props.tempC - 72) / 26) : 0),
        n: 20,
        tam: 0.065,
      });
      vap.position.y = t.userData.topo + 0.05;
      t.add(vap);
    }
    if (v.camisa) {
      const cam = new THREE.Mesh(
        new THREE.CylinderGeometry(raio * 1.04, raio * 1.04, altura * 0.6, 32, 1, true),
        new THREE.MeshBasicMaterial({ color: 0x3aa0ff, transparent: true, opacity: 0.0, side: THREE.DoubleSide }),
      );
      cam.position.y = t.userData.base + altura * 0.35;
      t.add(cam);
      aoAtualizar(t, () => { cam.material.opacity = v.resfriando ? 0.22 : 0.0; });
    }
    if (v.agitador) {
      const ag = agitador({ getLigado: () => v.agitando, comprimento: altura * 0.9, raioPa: raio * 0.5 });
      ag.position.y = t.userData.base + altura * 0.5 + 0.1;
      t.add(ag);
      pecas.agitar = ag;
    }
    if (v.manometro) {
      const m = manometro({
        get: v.manometro,
        max: v.manometroMax ?? 4,
        inicio: 0,
        unidade: 'atm',
        rotulo: 'P',
        haste: true,
        getAtivo: () => v.manometro() > 0.05,
        oscilacao: 0.08,
        freq: 5.4,
      });
      m.position.set(0.25, t.userData.topo + 0.16, raio * 0.5);
      t.add(m);
    }
    // Espuma superficial (krausen) em fermentadores ou tanques com levedura ativa
    const esp = espumaSuperficie({
      raio: raio * 0.92,
      getAtivo: () => (v.vol > 0.1 && (v.props.leveduraAtiva || v.props.co2Ativo || (v.props.abv > 0.3 && v.props.brix > 2 && /ferm|dorna|cuba/i.test(v.nome))) ? 0.85 : 0),
      n: 22,
    });
    t.add(esp);
    aoAtualizar(t, () => {
      const n = Math.max(0, Math.min(1, cel.nivel(id)));
      esp.position.y = t.userData.base + n * altura * 0.97 + 0.015;
    });

    // Bancada lateral de reagentes/insumos quando o vaso aceita dosagens
    const pDos = propsDosagem(v, raio, L.x ?? 0, L.z ?? 0, L);
    if (pDos) { raiz.add(pDos); pecas.dosagem = pDos; clicavel(pDos, `vaso:${id}`, null, 'Bancada de dosagem'); }

    objs[id] = t;
    maquinas.push({
      id: `vaso:${id}`, nome: v.nome, obj: t, tipo: 'vaso', pecas,
      controles: () => controlesVaso(cel, id, app),
      leituras: () => leiturasVaso(cel, id),
    });
  }
  for (const [lid, l] of Object.entries(cel.linhas)) {
    const L = (layout.linhas && layout.linhas[lid]) || {};
    const o = objs[l.de], d = objs[l.para];
    if (!o || !d) continue;
    const a = o.position, b = d.position;
    const u = new THREE.Vector3(b.x - a.x, 0, b.z - a.z).normalize();
    const ro = (layout.vasos[l.de]?.raio ?? 0.6), rd = (layout.vasos[l.para]?.raio ?? 0.6);
    const pA = V(a.x + u.x * ro, o.userData.base + 0.08, a.z + u.z * ro);
    const mid = new THREE.Vector3().lerpVectors(a, b, 0.5).add(L.desvio ? V(...L.desvio) : V(0, 0, 0));
    const pts1 = [pA, V(pA.x + u.x * 0.2, 0.22, pA.z + u.z * 0.2), V(mid.x - u.x * 0.35, 0.22, mid.z - u.z * 0.35)];
    const top = d.userData.topo + 0.3;
    const pts2 = [V(mid.x + u.x * 0.25, 0.4, mid.z + u.z * 0.25), V(mid.x + u.x * 0.7, 0.4, mid.z + u.z * 0.7), V(b.x - u.x * (rd + 0.2), top, b.z - u.z * (rd + 0.2)), V(b.x - u.x * rd * 0.4, top, b.z - u.z * rd * 0.4), V(b.x - u.x * rd * 0.4, d.userData.topo - 0.08, b.z - u.z * rd * 0.4)];
    const fluxo = () => Math.min(1, l.vazaoAtual / Math.max(1e-6, l.vazao));
    const cor = () => corDe(cel.vasos[l.de].props, cel.vasos[l.de]);
    const lg = grupo(l.nome || lid, `linha:${lid}`);
    lg.add(tubo(pts1, { getFluxo: fluxo, getCor: cor }));
    lg.add(tubo(pts2, { getFluxo: fluxo, getCor: cor }));
    if (l.bomba) {
      const bo = bomba({ getLigada: () => l.bombaLigada, getVazao: fluxo, maquina: `linha:${lid}`, controle: 'bomba' });
      bo.position.set(mid.x, 0, mid.z); bo.rotation.y = -Math.atan2(u.z, u.x) + Math.PI;
      lg.add(bo);
    }
    l.valv.forEach((_, i) => {
      const vv = valvula({ getAberta: () => l.valv[i], maquina: `linha:${lid}`, controle: `v${i}` });
      const k = (i + 1) / (l.valv.length + 1);
      const p = new THREE.Vector3().lerpVectors(pts2[0], pts2[1], 0.2 + 0.6 * k);
      if (i === 0 && l.valv.length > 1) p.copy(pts1[1]).setY(0.22);
      vv.position.copy(p); vv.rotation.y = -Math.atan2(u.z, u.x);
      lg.add(vv);
      const r = rotulo(`V${lid}.${i + 1}`, { escala: 0.16 }); r.position.set(0, 0.36, 0); vv.add(r);
    });
    const aviso = rotulo('⚠ sem vazão', { escala: 0.2, cor: '#7a1500', fundo: 'rgba(255,220,120,0.95)' });
    aviso.position.set(mid.x, 1.0, mid.z); lg.add(aviso);
    aoAtualizar(lg, () => { aviso.visible = !!l.alerta && l.bombaLigada; });
    raiz.add(lg);
    maquinas.push({ id: `linha:${lid}`, nome: l.nome || `Linha ${lid}`, obj: lg, tipo: 'linha', controles: () => controlesLinha(cel, lid, app), leituras: () => leiturasLinha(cel, lid) });
  }
  return { grupo: raiz, maquinas, objs };
}

export function controlesVaso(cel, id, app) {
  const v = cel.vasos[id];
  const c = [];
  if (v.aquecedor) {
    c.push({ id: 'aquecer', tipo: 'toggle', label: 'Aquecimento', valor: v.aquecendo, enabled: v.vol > 0, motivo: 'Vaso vazio: não aquecer a seco.', acao: (x) => { v.aquecendo = x; if (x && !v.potencia) v.potencia = 0.6; app?.registrar(`${v.nome}: aquecimento ${x ? 'ligado' : 'desligado'}`); } });
    if (v.termostato) c.push({ id: 'setpoint', tipo: 'slider', label: 'Termostato: temperatura programada', valor: v.setpoint, min: 20, max: 100, passo: 0.5, unidade: '°C', enabled: true, acao: (x) => { v.setpoint = x; } });
    c.push({ id: 'potencia', tipo: 'slider', label: 'Potência do aquecedor', valor: v.potencia, min: 0, max: 1, passo: 0.05, unidade: '', fmt: (x) => `${Math.round(x * 100)} %`, enabled: true, acao: (x) => { v.potencia = x; } });
  }
  if (v.camisa) {
    c.push({ id: 'resfriar', tipo: 'toggle', label: 'Controle de temperatura (camisa)', valor: v.resfriando, enabled: true, acao: (x) => { v.resfriando = x; app?.registrar(`${v.nome}: camisa ${x ? 'ligada' : 'desligada'} (alvo ${v.setpoint} °C)`); } });
    c.push({ id: 'setpoint', tipo: 'slider', label: 'Temperatura-alvo', valor: v.setpoint, min: -4, max: 80, passo: 0.5, unidade: '°C', enabled: true, acao: (x) => { v.setpoint = x; } });
  }
  if (v.agitador) c.push({ id: 'agitar', tipo: 'toggle', label: 'Agitador', valor: v.agitando, enabled: v.vol > 0, motivo: 'Vaso vazio.', acao: (x) => { v.agitando = x; app?.registrar(`${v.nome}: agitador ${x ? 'ligado' : 'desligado'}`); } });
  for (const d of v.dosagens || []) c.push(d(v));
  return c;
}
export function leiturasVaso(cel, id) {
  const v = cel.vasos[id];
  const L = [
    { label: 'Volume (visor de nível)', valor: `${round(v.vol, 1)} L de ${round(v.cap, 1)} L`, estado: v.vol >= v.cap - 0.01 ? 'alerta' : 'info' },
    { label: 'Temperatura (sensor)', valor: `${round(v.props.tempC, 1)} °C`, estado: 'info' },
  ];
  for (const s of v.sensores || []) L.push(s(v));
  return L;
}
export function controlesLinha(cel, lid, app) {
  const l = cel.linhas[lid];
  const c = [];
  if (l.bomba) c.push({ id: 'bomba', tipo: 'toggle', label: 'Bomba', valor: l.bombaLigada, enabled: true, acao: (x) => { l.bombaLigada = x; app?.registrar(`${l.nome || lid}: bomba ${x ? 'ligada' : 'desligada'}`); } });
  if (l.vazaoMax) c.push({ id: 'vazao', tipo: 'slider', label: 'Vazão da bomba dosadora', valor: l.vazao, min: l.vazaoMin ?? 0.1, max: l.vazaoMax, passo: l.vazaoPasso ?? 0.1, unidade: 'L/min', enabled: true, acao: (x) => { l.vazao = x; } });
  if (l.bomba && l.hidrometro !== false) {
    let alvo = 0;
    c.push({ id: 'meta', tipo: 'dosagem', label: 'Hidrômetro: desligar a bomba após', unidade: 'L', min: 0, max: 100000, passo: cel.vasos[l.para].cap < 30 ? 0.01 : 0.1, valor: alvo, enabled: true, mudar: (x) => { alvo = Number(x); }, acao: () => { l.meta = l.transferido + alvo; app?.registrar(`${l.nome || lid}: corte programado para +${alvo} L`); } });
    c.push({ id: 'zerar', tipo: 'botao', label: 'Zerar totalizador do hidrômetro', enabled: !l.bombaLigada, motivo: 'Desligue a bomba.', acao: () => { l.transferido = 0; l.meta = null; } });
  }
  l.valv.forEach((_, i) => c.push({ id: `v${i}`, tipo: 'toggle', label: `Válvula V${lid}.${i + 1}`, valor: l.valv[i], enabled: true, rotuloOn: 'aberta', rotuloOff: 'fechada', acao: (x) => { l.valv[i] = x; app?.registrar(`V${lid}.${i + 1} ${x ? 'aberta' : 'fechada'}`); } }));
  return c;
}
export function leiturasLinha(cel, lid) {
  const l = cel.linhas[lid];
  const dg = cel.diagnostico(l);
  return [
    { label: 'Situação', valor: l.status, estado: dg.alerta && l.bombaLigada ? 'erro' : dg.flui ? 'ok' : 'info' },
    { label: 'Vazão (medidor)', valor: `${round(l.vazaoAtual, 1)} L/min`, estado: 'info' },
    { label: 'Totalizador (hidrômetro)', valor: `${round(l.transferido, 2)} L${l.meta != null ? ` · corte em ${round(l.meta, 2)} L` : ''}`, estado: 'info' },
    { label: 'Origem → destino', valor: `${round(cel.vasos[l.de].vol, 1)} L → ${round(cel.vasos[l.para].vol, 1)} L`, estado: 'info' },
  ];
}
