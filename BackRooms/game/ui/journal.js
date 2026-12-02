// =============================================================================
// game/ui/journal.js — Diário (tecla J), em abas:
//   Missões · Arquivos (notas lidas) · Dicas e códigos · Lugares (+ o que já
//   foi observado/filmado em cada nível) · Entidades (bestiário liberado pela
//   câmera) · Gravações (galeria de fotos/vídeos) · Grupos (reputação,
//   relações, domínio dos andares, rumores)
// Mixin: métodos copiados para o protótipo de UI (ver game/ui/ui.js).
// =============================================================================
import { ITEMS } from '../items.js';
import { BIOMES, HUB_DOORS } from '../biomes.js';
import { NOTES } from '../lore.js';
import { ENTRIES, STAGE_AT, entryName } from '../camera/bestiary.js';
import { FACTIONS, FACTION_IDS } from '../factions/data.js';
import { tierOf } from '../factions/friendship.js';
import { esc, para } from './ui.js';

const TABS = [
  ['quests', 'Missões'],
  ['notes', 'Arquivos'],
  ['tips', 'Dicas'],
  ['places', 'Lugares'],
  ['entities', 'Entidades'],
  ['clips', 'Gravações'],
  ['groups', 'Grupos'],
];
const KIND_LABEL = { entity: 'entidade', situation: 'situação', faction: 'grupo' };

export class UIJournal {
  openJournal(tab = 'quests') {
    const g = this.game;
    let content = '';
    if (tab === 'quests') content = this._jQuests(g);
    else if (tab === 'notes') content = this._jNotes(g);
    else if (tab === 'tips') content = this._jTips(g);
    else if (tab === 'places') content = this._jPlaces(g);
    else if (tab === 'entities') content = this._jEntities(g);
    else if (tab === 'clips') content = this._jClips(g);
    else content = this._jGroups(g);
    this._open(
      'journal',
      `<h3>Diário</h3>
       <div class="tabs">${TABS.map(([k, l]) => `<button data-tab="${k}" class="${k === tab ? 'active' : ''}">${l}</button>`).join('')}</div>
       <div class="journal-content">${content}</div>
       <div class="row"><button data-act="close">Fechar <kbd>J</kbd></button></div>`,
      'panel journal'
    );
  }

  _jQuests(g) {
    const act = g.quests.active;
    const done = g.quests.done;
    return (
      (act.length
        ? act.map((q) => `<div class="quest ${q.status}"><b>${esc(q.title)}</b>${q.status === 'ready' ? '<span class="tag">pronta para entrega</span>' : ''}<small>${para(q.desc)}</small><small class="muted">Recompensa: ${esc(g.quests.describeReward(q.reward))}${q.faction ? ` · para ${esc(FACTIONS[q.faction]?.name || '')}` : ''}</small></div>`).join('')
        : '<p class="muted">Nenhuma missão aceita. Converse com membros dos grupos, veja o quadro de avisos dos abrigos ou escute rádios largados.</p>') +
      (done.length ? `<h4>Concluídas</h4>${done.map((q) => `<div class="quest done"><b>✓ ${esc(q.title)}</b></div>`).join('')}` : '')
    );
  }

  _jNotes(g) {
    const read = [...g.flags.notesRead];
    return read.length
      ? read
          .map((id) => {
            const n = NOTES.find((x) => x.id === id) || g.flags.codeNotes[id];
            return n ? `<button class="note-link" data-note="${esc(id)}">📄 ${esc(n.title)}</button>` : '';
          })
          .join('')
      : '<p class="muted">Nenhum documento lido ainda.</p>';
  }

  _jTips(g) {
    const tips = [...g.flags.journalTips];
    const keys = g.inventory.list().filter(([id]) => ITEMS[id]?.key).map(([id]) => ITEMS[id].name);
    const hub = HUB_DOORS.map((d) => {
      const st = !d.lock || g.flags.unlockedHub.has(d.num) ? 'aberta' : d.lock.type === 'key' ? (g.inventory.has(d.lock.item) ? 'chave na mochila' : 'precisa de chave') : g.flags.knownCodes.has(d.num) ? `código ${g.flags.codes[d.num]}` : 'código desconhecido';
      return `<li>Porta <b>${d.num}</b> → ${esc(BIOMES[d.target].title)} <span class="muted">(${st})</span></li>`;
    }).join('');
    return `<h4>Portas do Hub</h4><ul class="hub-list">${hub}</ul>
      ${keys.length ? `<h4>Chaves</h4><p>${keys.map(esc).join(', ')}</p>` : ''}
      <h4>Anotações</h4>${tips.length ? `<ul>${tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : '<p class="muted">Converse com guardas para ouvir dicas.</p>'}`;
  }

  _jPlaces(g) {
    const places = Object.values(BIOMES).filter((b) => b.id !== 'shelter');
    return `<ul class="places">${places
      .map((b) => {
        if (!g.flags.discovered.has(b.id)) return '<li class="muted">??? — não descoberto</li>';
        const obs = g.footage.placeNotes(b.id);
        const fl = g.factions.floor(b.id);
        const dom = fl ? (fl.owner ? `dominado por ${FACTIONS[fl.owner].name}` : 'território livre') : '';
        return `<li><b>${esc(b.name)}</b> — ${esc(b.title)} <span class="danger-pips">${'●'.repeat(b.danger)}${'○'.repeat(5 - b.danger)}</span>
          ${dom ? `<br><small class="muted">${esc(dom)}</small>` : ''}
          ${obs.length ? `<br><small>Observado: ${obs.map(esc).join(', ')}</small>` : '<br><small class="muted">Nada filmado aqui ainda.</small>'}</li>`;
      })
      .join('')}</ul>`;
  }

  _jEntities(g) {
    const B = g.footage.bestiary;
    const groups = { entity: [], situation: [], faction: [] };
    for (const [key, e] of Object.entries(ENTRIES)) groups[e.kind].push(key);
    const card = (key) => {
      const e = ENTRIES[key];
      const b = B[key];
      if (!b) return `<div class="beast locked"><b>??? </b><span class="kind">${KIND_LABEL[e.kind]}</span><p class="muted">Ainda não documentado. Fotografe ou filme para registrar.</p></div>`;
      const stage = STAGE_AT.filter((n) => b.count >= n).length;
      const next = STAGE_AT.find((n) => b.count < n);
      return `<div class="beast"><b>${esc(entryName(key))}</b> <span class="stars">${'★'.repeat(Math.max(1, Math.round(b.best * 3)))}</span><span class="kind">${KIND_LABEL[e.kind]} · ${b.count}×</span>
        ${e.stages.slice(0, stage).map((t) => `<p>${esc(t)}</p>`).join('')}
        ${next ? `<p class="muted">Documente mais ${next - b.count}× para a próxima anotação.</p>` : ''}
        <p class="muted">Visto em: ${b.seenIn.map((id) => esc(BIOMES[id]?.name || id)).join(', ')}</p></div>`;
    };
    const known = Object.keys(B).length;
    return `<p class="muted">${known} de ${Object.keys(ENTRIES).length} registros. Fotos (clique) e vídeos (R) com a câmera ligada documentam o que estiver bem enquadrado e iluminado.</p>
      <h4>Entidades</h4><div class="bestiary">${groups.entity.map(card).join('')}</div>
      <h4>Situações</h4><div class="bestiary">${groups.situation.map(card).join('')}</div>
      <h4>Grupos</h4><div class="bestiary">${groups.faction.map(card).join('')}</div>`;
  }

  _jClips(g) {
    const clips = g.footage.clips;
    if (!clips.length) return '<p class="muted">Nenhuma gravação. Com a câmera ligada (V): clique para fotografar, R para gravar vídeo (gasta uma Fita VHS), roda do mouse para zoom.</p>';
    const total = clips.filter((c) => !c.sold).reduce((s, c) => s + (c.value || 0), 0);
    return `<p class="muted">${clips.length} gravações · ${clips.filter((c) => !c.sold).length} à venda (~${total} cr) · ${g.inventory.count('tape')} fitas na mochila. Venda para comerciantes e guardas.</p>
      <div class="clips">${clips
        .map((c) => {
          const subj = c.subjects.length ? c.subjects.slice(0, 3).map((s) => `${esc(entryName(s.key))}${s.first ? ' <b>(1ª)</b>' : ''}`).join(', ') : 'nada de especial';
          const t = c.at || 0;
          return `<div class="clip ${c.sold ? 'sold' : ''}">${c.thumb ? `<img src="${c.thumb}" alt="">` : '<div class="noimg"></div>'}<span class="badge ${c.type}">${c.type === 'photo' ? 'FOTO' : `VÍDEO ${c.duration}s`}</span>
            <div class="meta">${subj}<br><small class="muted">${esc(BIOMES[c.biome]?.name || c.biome)} · SP ${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}</small><br><small>${c.sold ? `vendida (${esc(FACTIONS[c.soldTo]?.name || '')})` : `~${c.value} cr`}</small></div></div>`;
        })
        .join('')}</div>`;
  }

  _jGroups(g) {
    const F = g.factions;
    const rows = FACTION_IDS.map((f) => {
      const r = Math.round(F.rep[f] ?? 0);
      const st = F.stance(f);
      const w = Math.abs(r) / 2;
      const enemies = FACTION_IDS.filter((o) => o !== f && F.hostile(f, o)).map((o) => FACTIONS[o].name);
      return `<div class="fac-row"><div><b style="color:${FACTIONS[f].hex}">${esc(FACTIONS[f].name)}</b><br><small class="muted">${esc(FACTIONS[f].long)}</small></div>
        <div><div class="rep-bar"><i style="--c:${r >= 0 ? '#7dffa0' : '#ff6a5a'};${r >= 0 ? `left:50%;width:${w}%` : `left:${50 - w}%;width:${w}%`}"></i></div><small>${r} · ${st.label}${FACTIONS[f].neutral || F.side(f) === st.label ? '' : ` · <b class="side-${F.side(f)}">${F.side(f).toUpperCase()}</b>`}</small></div>
        <div><small>${esc(FACTIONS[f].lore)}${enemies.length ? `<br><span class="muted">Inimigos: ${enemies.map(esc).join(', ')}</span>` : ''}</small></div></div>`;
    }).join('');
    const floors = Object.entries(F.floors)
      .filter(([id]) => g.flags.discovered.has(id))
      .map(([id]) => `<li>${esc(F.describeFloor(id))}</li>`)
      .join('');
    const hist = F.history.slice(0, 12).map((h) => `<li>${esc(h.text)}</li>`).join('');
    // pessoas: grupo atual + quem você conheceu (amizade)
    const inParty = new Set(g.party.members.map((m) => m.char.id));
    const person = (name, sub, aff, extra = '') => {
      const tr = tierOf(aff);
      return `<li><b>${esc(name)}</b> <small class="muted">${esc(sub)}</small> — <span style="color:${tr.color}">${tr.label}</span> <small class="muted">(${Math.round(aff)})</small>${extra}</li>`;
    };
    const party = g.party.members.map((m) => person(m.char.name, m.char.recruit ? m.char.role : `amigo · ${m.char.role}`, F.npcAffinity(m.char.id), ' <small>· no grupo</small>')).join('');
    const known = Object.entries(F.people || {})
      .filter(([k]) => !inParty.has(k))
      .sort((a, b) => F.npcAffinity(b[0]) - F.npcAffinity(a[0]))
      .slice(0, 24)
      .map(([k, p]) => person(p.name, FACTIONS[p.faction]?.name || '', F.npcAffinity(k)))
      .join('');
    const J = g.jerry;
    const jerry = J.met || J.converted ? `<h4>Jerry (Entidade 7)</h4><p>${J.tamed ? `Domado — seu amigo${J.following ? ', voando com você' : ''}.` : 'Não domado. Não encare, não toque, não fale mal. Sementes de girassol primeiro.'}${J.converted ? ` Pessoas convertidas que você viu: ${J.converted}.` : ''}</p>` : '';
    return `<h4>Reputação</h4>${rows}
      <h4>Seu grupo</h4>${party ? `<ul>${party}</ul>` : '<p class="muted">Ninguém com você. Converse com as pessoas e chame-as para o grupo.</p>'}
      <h4>Pessoas que você conhece</h4>${known ? `<ul>${known}</ul>` : '<p class="muted">Converse com as pessoas para conhecê-las. Amizade sobe com papo, presentes e missões.</p>'}
      ${jerry}
      <h4>Andares conhecidos</h4>${floors ? `<ul>${floors}</ul>` : '<p class="muted">Descubra níveis para saber quem manda em cada um.</p>'}
      <h4>Rumores</h4>${hist ? `<ul>${hist}</ul>` : '<p class="muted">Nada ainda. Grupos disputam andares com o tempo — e com a sua ajuda.</p>'}`;
  }
}
