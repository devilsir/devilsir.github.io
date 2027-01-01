import { ARCH, PURPOSE } from '../sim/lab.js';
import { h, tag } from './dom.js';

export function modelIdentity(m) {
  const sp = m.sp || {};
  const purpose = PURPOSE[sp.purpose]?.n || 'Finalidade não registrada';
  const arch = ARCH[sp.arch]?.n || 'Arquitetura não registrada';
  const modalities = [
    ['ling', 'Texto'],
    ['vis', 'Imagem'],
    ['aud', 'Áudio / voz'],
    ['vid', 'Vídeo'],
  ].filter(([key]) => (m.s?.[key] || 0) > 0).map(([, label]) => label);
  return { purpose, arch, modalities };
}

export function modelIdentityLabel(m) {
  return modelIdentity(m).purpose;
}

export function modelIdentityCard(m) {
  const id = modelIdentity(m);
  return h('div.card.model-identity',
    h('div.row', h('b', 'Finalidade:'), tag(id.purpose, 'i')),
    h('div.row', h('b', 'Arquitetura:'), tag(id.arch)),
    h('div.row', h('b', 'Modalidades:'), id.modalities.length ? id.modalities.map(label => tag(label, 'g')) : h('span.muted', 'Não registradas')));
}
