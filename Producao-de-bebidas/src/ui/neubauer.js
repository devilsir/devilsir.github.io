import { CAMPOS_NEUBAUER, desenharGradeNeubauer } from '../render/kit/neubauer.js';
import { OBJETIVAS_MICRO } from '../sim/instrumentos/microbiologia.js';
import { contarNeubauer, GRUPOS_CONTAGEM_NEUBAUER, LADO_GRUPO_NEUBAUER_MM } from '../sim/neubauer.js';
import { abrirModal, fecharModal } from './modais.js';
import { desenharVistaInstrumento } from './lab_vistas.js';
import { h } from './dom.js';

export function abrirOcularNeubauer(lab) {
  const m = lab.I.micro;
  const modal = abrirModal('Câmara de Neubauer', true);
  const dimensoes = matchMedia('(max-width: 620px)').matches ? { width: 430, height: 320 } : { width: 840, height: 510 };
  const ocular = h('canvas', { ...dimensoes, class: 'neubauer-ocular', role: 'img', 'aria-label': 'Campo de contagem ampliado' });
  const legenda = h('p', { class: 'fonte', role: 'status' });
  const mapa = h('canvas', { class: 'neubauer-mapa', width: 240, height: 240, role: 'img' });
  const campos = h('select', { name: 'campo-neubauer', onchange: (e) => {
    m.campoNeubauer = Number(e.target.value);
    m.grupoNeubauer = null;
    atualizar();
  } }, ...CAMPOS_NEUBAUER.map(([nome], i) => h('option', { value: i, selected: i === m.campoNeubauer }, nome)));
  const grupos = h('select', { name: 'grupo-neubauer', onchange: (e) => {
    m.grupoNeubauer = e.target.value === '' ? null : Number(e.target.value);
    if (m.grupoNeubauer != null) {
      m.campoNeubauer = 4;
      m.executar('objetiva', 2);
    }
    atualizar();
  } }, h('option', { value: '' }, 'Visão do campo'), ...GRUPOS_CONTAGEM_NEUBAUER.map(([nome], i) => h('option', { value: i }, nome)));
  const diluicao = h('select', { name: 'diluicao-neubauer', onchange: (e) => {
    m.diluicaoNeubauer = Number(e.target.value);
    atualizar();
  } }, ...[1, 5, 10, 20, 50, 100].map(n => h('option', { value: n, selected: n === m.diluicaoNeubauer }, n === 1 ? 'Sem diluição' : `1:${n}`)));
  const resumo = h('p', { class: 'fonte' });
  const objetiva = h('select', { name: 'objetiva-neubauer', onchange: (e) => {
    m.executar('objetiva', Number(e.target.value));
    atualizar();
  } }, ...OBJETIVAS_MICRO.map((obj) => h('option', { value: obj.idx, selected: m.objetivaIdx === obj.idx }, obj.nome)));
  const grade = h('input', { name: 'grade-neubauer', type: 'checkbox', checked: m.gradeNeubauer, onchange: (e) => {
    m.gradeNeubauer = e.target.checked;
    atualizar();
  } });
  const foco = h('button', { type: 'button', class: 'bt mini', onclick: () => {
    m.executar('focar');
    atualizar();
  } }, 'Ajustar foco');
  const contar = h('button', { type: 'button', class: 'bt destaque', onclick: () => {
    const leitura = m.executar('contar');
    if (leitura.erro) {
      legenda.textContent = leitura.erro;
      return;
    }
    fecharModal();
    lab.executar3D(() => leitura, 'micro');
  } }, 'Ler contagem');

  function atualizar() {
    legenda.textContent = desenharVistaInstrumento(ocular, 'micro', lab.I, lab.lab3d);
    const ctx = mapa.getContext('2d');
    const [nome, x, y] = m.centroNeubauer();
    ctx.fillStyle = '#f0f6f8';
    ctx.fillRect(0, 0, mapa.width, mapa.height);
    ctx.fillStyle = '#86d4c5';
    const px = 67;
    const lado = (m.grupoNeubauer == null ? 1 : LADO_GRUPO_NEUBAUER_MM) * px;
    ctx.fillRect(120 + x * px - lado / 2, 120 + y * px - lado / 2, lado, lado);
    for (const [, gx, gy] of GRUPOS_CONTAGEM_NEUBAUER) {
      ctx.strokeStyle = '#087769';
      ctx.lineWidth = 1.5;
      const w = LADO_GRUPO_NEUBAUER_MM * px;
      ctx.strokeRect(120 + gx * px - w / 2, 120 + gy * px - w / 2, w, w);
    }
    desenharGradeNeubauer(ctx, 120, 120, px);
    mapa.setAttribute('aria-label', `Mapa da grade de Neubauer. Campo selecionado: ${nome}.`);
    campos.value = String(m.campoNeubauer);
    grupos.value = m.grupoNeubauer ?? '';
    objetiva.value = String(m.objetivaIdx);
    const grupo = m.grupoNeubauer == null ? null : contarNeubauer(m.dadosLamina(), m.diluicaoNeubauer).grupos[m.grupoNeubauer];
    resumo.textContent = grupo ? `${grupo.total} ${grupo.total === 1 ? 'célula' : 'células'} no grupo${m.azulMetileno ? ` · Vivas ${grupo.vivas} · Coradas ${grupo.total - grupo.vivas}` : ''}.` : '';
    lab.atualizar();
  }
  modal.append(h('div', { class: 'neubauer-modal' },
    h('div', {}, ocular, legenda, resumo,
      h('p', { class: 'fonte' }, 'Grade de 3 × 3 mm e profundidade de 0,1 mm. Conte os cinco grupos marcados do quadrado central (0,02 µL ao todo). Inclua as bordas superior e esquerda e exclua as bordas inferior e direita.')),
    h('div', { class: 'neubauer-controles' }, mapa,
      h('label', {}, 'Campo da câmara', campos),
      h('label', {}, 'Grupo de contagem', grupos),
      h('label', {}, 'Diluição simulada', diluicao),
      h('label', {}, 'Objetiva', objetiva),
      h('label', { class: 'rotulo-check' }, grade, 'Mostrar grade na ocular'),
      foco, contar)));
  atualizar();
}
