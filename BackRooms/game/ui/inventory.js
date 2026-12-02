// =============================================================================
// game/ui/inventory.js — mochila
// Mixin: métodos copiados para o protótipo de UI (ver game/ui/ui.js).
// =============================================================================
import { ITEMS, useItem } from '../items.js';
import { $, esc } from './ui.js';

export class UIInventory {
  // ---- Inventário ---------------------------------------------------------------
  openInventory() {
    const g = this.game;
    const list = g.inventory.list();
    const items = list.length
      ? list
          .map(([id, n]) => {
            const it = ITEMS[id];
            return `<div class="inv-row">
              <i class="dot" style="--c:${it.color}"></i>
              <div class="inv-info"><b>${esc(it.name)} ×${n}</b><small>${esc(it.desc)}</small></div>
              ${it.use ? `<button data-use="${id}">${it.quick ? `<kbd>${it.quick}</kbd> ` : ''}${it.weapon ? (g.gear?.equipped === id ? 'Guardar' : 'Empunhar') : 'Usar'}</button>` : it.quest ? '<em>missão</em>' : it.key ? '<em>chave</em>' : '<em>troca</em>'}
            </div>`;
          })
          .join('')
      : '<p class="muted">A mochila está vazia. Procure suprimentos pelos níveis.</p>';
    const up = g.flags.upgrades;
    const equip = [
      `<span class="chip">Lanterna ${up.flashlight ? 'tática' : 'comum'} — bateria ${Math.round(g.player.battery * 100)}%</span>`,
      up.detector ? '<span class="chip">Detector de instabilidade</span>' : '',
      g.gear?.equipped ? `<span class="chip">Na mão: ${esc(ITEMS[g.gear.equipped].name)}</span>` : '',
      g.inventory.has('lighter') ? `<span class="chip">Isqueiro — fluido ${Math.round(g.gear.lighterFuel * 100)}%</span>` : '',
    ].join(' ');
    this._open(
      'inventory',
      `<h3>Mochila</h3>
       <div class="stats">
         <span>Sanidade ${Math.round(g.player.sanity * 100)}%</span>
         <span>Energia ${Math.round(g.player.energy * 100)}%</span>
       </div>
       <div class="inv-list">${items}</div>
       <h4>Equipamento</h4><div>${equip}</div>
       <div class="row"><button data-act="close">Fechar <kbd>Tab</kbd></button></div>`,
      'panel'
    );
  }
}
