// =============================================================================
// game/ui/trade.js — Janela de negócio com um NPC, em abas:
//   Trocas      escambo clássico (ofertas do comerciante)
//   Comprar     itens por créditos (estoque da facção; preço pela reputação)
//   Vender      itens da mochila por créditos
//   Gravações   vender fotos/vídeos da câmera (preço depende do grupo)
// Mixin: métodos copiados para o protótipo de UI (ver game/ui/ui.js).
// =============================================================================
import { ITEMS } from '../items.js';
import { describeOffer } from '../npc/trade.js';
import { FACTIONS, FACTION_STOCK } from '../factions/data.js';
import { PRICES } from '../economy.js';
import { entryName } from '../camera/bestiary.js';
import { BIOMES } from '../biomes.js';
import { esc } from './ui.js';

const TABS = [
  ['barter', 'Trocas'],
  ['buy', 'Comprar'],
  ['sell', 'Vender'],
  ['footage', 'Gravações'],
];

export class UITrade {
  openTrade(npc, tab) {
    this.npc = npc;
    this.tradeTab = tab || (npc.offers?.length ? 'barter' : 'buy');
    this._renderTrade();
  }

  _renderTrade(msg = '') {
    const g = this.game;
    const npc = this.npc;
    const F = FACTIONS[npc.faction];
    const st = g.factions.stance(npc.faction);
    if (g.factions.hostileToPlayer(npc.faction)) {
      return this._open('trade', `<h3>${esc(npc.name)}</h3><p>"Com você? Nem pensar."</p><div class="row"><button data-act="close">Fechar</button></div>`, 'panel');
    }
    const tab = this.tradeTab;
    let body = '';
    if (tab === 'barter') {
      body = (npc.offers || []).length
        ? npc.offers
            .map((o, i) => {
              const d = describeOffer(o);
              const owned = o.upgrade && g.flags.upgrades[o.upgrade];
              const can = !owned && g.inventory.hasAll(o.give);
              return `<div class="trade-row ${can ? '' : 'disabled'}"><div><span class="give">${esc(d.give)}</span> → <span class="get">${esc(d.get)}</span></div><button data-trade="${i}" ${can ? '' : 'disabled'}>${owned ? 'Já possui' : 'Trocar'}</button></div>`;
            })
            .join('')
        : '<p class="muted">Nada para trocar. Use créditos.</p>';
    } else if (tab === 'buy') {
      const stock = FACTION_STOCK[npc.faction] || FACTION_STOCK.independentes;
      body = stock
        .filter((id) => ITEMS[id] && !(ITEMS[id].key && (g.inventory.has(id) || g.flags.unlockedHub.has(ITEMS[id].key))))
        .map((id) => {
          const price = g.economy.buyPrice(id, npc.faction);
          const can = g.economy.canPay(price);
          return `<div class="trade-row ${can ? '' : 'disabled'}"><div><b>${esc(ITEMS[id].name)}</b> <small class="muted">${esc(ITEMS[id].desc)}</small></div><span class="price">${price} cr</span><button data-buy="${id}" ${can ? '' : 'disabled'}>Comprar</button></div>`;
        })
        .join('');
    } else if (tab === 'sell') {
      const list = g.inventory.list().filter(([id]) => !ITEMS[id]?.quest && !ITEMS[id]?.key && PRICES[id]);
      body = list.length
        ? list
            .map(([id, n]) => `<div class="trade-row"><div><b>${esc(ITEMS[id].name)}</b> ×${n}</div><span class="price">${g.economy.sellPrice(id, npc.faction)} cr</span><button data-sell="${id}">Vender 1</button></div>`)
            .join('')
        : '<p class="muted">Nada que eles queiram comprar.</p>';
    } else {
      const clips = g.footage.clips.filter((c) => !c.sold);
      body = clips.length
        ? `<div class="clips">${clips
            .map((c) => {
              const price = g.footage.priceFor(c, npc.faction);
              const subj = c.subjects.length ? c.subjects.slice(0, 3).map((s) => esc(entryName(s.key))).join(', ') : 'nada de especial';
              return `<div class="clip">${c.thumb ? `<img src="${c.thumb}" alt="">` : '<div class="noimg"></div>'}<span class="badge ${c.type}">${c.type === 'photo' ? 'FOTO' : `VÍDEO ${c.duration}s`}</span>
                <div class="meta">${subj}<br><small class="muted">${esc(BIOMES[c.biome]?.name || c.biome)}</small><button data-sellclip="${c.id}">Vender — ${price} cr</button></div></div>`;
            })
            .join('')}</div>`
        : '<p class="muted">Nenhuma gravação para vender. Fotografe (clique) e grave (R) entidades, brigas, apagões e anomalias com a câmera ligada.</p>';
    }
    this._open(
      'trade',
      `<div class="shop-head"><h3>${esc(npc.name)} <small class="muted">${esc(F?.name || '')} · ${st.label}</small></h3><span class="money">${g.economy.money} cr</span></div>
       <p class="muted">${tab === 'footage' ? `"${F?.name || 'A gente'} paga bem por imagens raras. Primeira vez que algo é filmado vale quase o dobro."` : st.priceMul < 1 ? '"Pra você, preço de amigo."' : st.priceMul > 1 ? '"Pra você, preço cheio. E olhe lá."' : '"Negócio é negócio."'}</p>
       <div class="tabs">${TABS.map(([k, l]) => `<button data-ttab="${k}" class="${k === tab ? 'active' : ''}">${l}</button>`).join('')}</div>
       <div class="trade-list">${body}</div>
       <div class="inv-mini">${this._invSummary()}</div>
       <p class="trade-msg">${esc(msg)}</p>
       <div class="row"><button data-act="back-dialogue">Voltar</button><button data-act="close">Fechar</button></div>`,
      'panel'
    );
  }

  /** Compra/venda por créditos (chamado por _onClick). */
  _shop(action, id) {
    const g = this.game;
    const npc = this.npc;
    if (action === 'buy') {
      const price = g.economy.buyPrice(id, npc.faction);
      if (!g.economy.pay(price)) return this._renderTrade('Créditos insuficientes.');
      g.inventory.add(id, 1);
      g.audio.coins?.();
      g.factions.addRep(npc.faction, 1);
      g.factions.support(npc.faction, 1);
      return this._renderTrade(`Comprou 1× ${ITEMS[id].name} por ${price} cr.`);
    }
    if (action === 'sell') {
      if (!g.inventory.has(id)) return this._renderTrade();
      const price = g.economy.sellPrice(id, npc.faction);
      g.inventory.remove(id, 1);
      g.economy.add(price);
      g.audio.coins?.();
      return this._renderTrade(`Vendeu 1× ${ITEMS[id].name} por ${price} cr.`);
    }
    if (action === 'clip') {
      const msg = g.footage.sell(+id, npc);
      return this._renderTrade(msg || 'Já vendida.');
    }
    return undefined;
  }

  _invSummary() {
    const list = this.game.inventory.list();
    if (!list.length) return '<span class="muted">Mochila vazia.</span>';
    return list.map(([id, n]) => `<span class="chip" style="--c:${ITEMS[id]?.color || '#ccc'}">${esc(ITEMS[id]?.name || id)} ×${n}</span>`).join(' ');
  }
}
