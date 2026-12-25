// =============================================================================
// game/creative/complete.js — Autocompletar estilo Minecraft no console.
//   - Enquanto você digita, a linha de sugestões acima do campo mostra o que
//     cabe na posição atual (comando ou argumento) + o "uso" do comando.
//   - Tab completa (prefixo comum) e depois percorre as sugestões; Shift+Tab volta.
//   - Argumentos conhecidos por comando em ARGS (função → lista de opções).
// Para um comando novo ter sugestões: acrescente uma entrada em ARGS.
// =============================================================================
import { BIOMES } from '../biomes.js';
import { ITEMS } from '../items.js';
import { FACTION_IDS } from '../factions/data.js';
import { FURNITURE_MODES } from '../furniture/index.js';
import { DIFFICULTIES } from '../difficulty.js';
import { COMMANDS, ALIASES, ENTITY_TYPES, EVENTS } from './commands.js';

const biomes = () => Object.keys(BIOMES);
const items = () => Object.keys(ITEMS);
const factions = () => [...FACTION_IDS];
const ROLES = ['guard', 'trader', 'worker', 'sitter', 'patrol', 'ritual'];
const slots = () => ['1', '2', '3', '4'];

/** ARGS[cmd](args já digitados, game) → opções para o próximo argumento. */
const ARGS = {
  ajuda: (a) => (a.length === 0 ? Object.keys(COMMANDS) : []),
  criativo: (a) => (a.length === 0 ? ['on', 'off'] : []),
  tp: (a) => {
    if (a.length === 0) return ['entidade', 'npc', 'acampamento', 'movel', 'escada', 'elevador', 'festa', ...biomes()];
    if (a[0] === 'movel' && a.length === 1) return FURNITURE_MODES;
    if (a[0] === 'festa' && a.length === 1) return ['party', 'birthday', 'softplay', 'ballpit', 'lonely', 'carpete', 'arco'];
    if (a[0] === 'shelter' && a.length === 1) return ['meg', 'bntg'];
    return [];
  },
  spawn: (a) => {
    if (a.length === 0) return ['entidade', 'npc', 'item', 'movel'];
    if (a.length === 1) return { entidade: Object.keys(ENTITY_TYPES), npc: factions(), item: items(), movel: FURNITURE_MODES }[a[0]] || [];
    if (a.length === 2 && a[0] === 'npc') return ROLES;
    return [];
  },
  dar: (a) => (a.length === 0 ? items() : []),
  matar: (a) => (a.length === 0 ? ['entidades', 'npcs', 'todos', 'perto'] : []),
  luz: (a) => (a.length === 0 ? ['on', 'off', 'pisca', 'apagao', 'queimar'] : []),
  evento: (a) => (a.length === 0 ? EVENTS : []),
  status: (a) => (a.length === 0 ? ['cheio', 'sanidade', 'energia', 'bateria', 'folego'] : []),
  rep: (a) => (a.length === 0 ? factions() : []),
  dominar: (a) => (a.length === 0 ? [...factions(), 'livre'] : a.length === 1 ? biomes() : []),
  relacao: (a) => (a.length < 2 ? factions() : []),
  som: (a, g) => (a.length === 0 ? g.audio.sampleKeys?.() || [] : []),
  salvar: (a) => (a.length === 0 ? slots() : []),
  carregar: (a) => (a.length === 0 ? [...slots(), 'auto'] : []),
  dificuldade: (a) => (a.length === 0 ? Object.keys(DIFFICULTIES) : []),
  fitas: (a) => (a.length === 0 ? ['todas', 'zerar'] : []),
  controlar: (a, g) => (a.length === 0 ? g.party.members.map((m) => m.char.name.toLowerCase()) : []),
  grupo: (a) => (a.length === 0 ? ['seguir', 'esperar'] : []),
  jerry: (a) => (a.length === 0 ? ['aqui', 'voando', 'domar', 'seguir', 'controlar', 'voltar', 'soltar', 'sumir', 'info'] : []),
  andar: (a, g) => {
    const f = g.world.current?.biome.vertical?.floors;
    if (a.length || !f) return [];
    const out = [];
    for (let k = f[0]; k <= f[1]; k++) out.push(String(k));
    return out;
  },
};

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export class Completer {
  constructor(con, el) {
    this.con = con;
    this.el = el; // linha de sugestões
    this.cycle = null; // { head, list, i }
  }

  /** Sugestões para a linha atual: { head, token, list }. */
  options(line) {
    const parts = line.split(/\s+/);
    const token = parts.pop() ?? '';
    const head = parts.length ? `${parts.join(' ')} ` : '';
    let list;
    if (!parts.length) list = [...Object.keys(COMMANDS), ...Object.keys(ALIASES)];
    else {
      const name = ALIASES[parts[0].toLowerCase()] || parts[0].toLowerCase();
      list = ARGS[name]?.(parts.slice(1).map((s) => s.toLowerCase()), this.con.game) || [];
    }
    const t = token.toLowerCase();
    list = [...new Set(list)].filter((o) => o.toLowerCase().startsWith(t));
    return { head, token, list };
  }

  /** Atualiza a linha de sugestões (a cada tecla). */
  refresh(keepCycle = false) {
    if (!keepCycle) this.cycle = null;
    const v = this.con.input.value;
    const { list, token } = this.options(v);
    const cmd = v.trim().split(/\s+/)[0]?.toLowerCase();
    const usage = COMMANDS[ALIASES[cmd] || cmd]?.usage;
    const usageHtml = usage && v.includes(' ') ? `<span class="usage">${esc(usage)}</span>` : '';
    if (!v || !list.length || (list.length === 1 && list[0] === token)) {
      this.el.innerHTML = usageHtml;
      return;
    }
    const sel = this.cycle ? this.cycle.list[this.cycle.i] : null;
    const shown = list.slice(0, 16);
    const tl = this.cycle ? 0 : token.length;
    this.el.innerHTML =
      shown.map((o) => `<span class="${o === sel ? 'sel' : ''}"><b>${esc(o.slice(0, tl))}</b>${esc(o.slice(tl))}</span>`).join('') +
      (list.length > shown.length ? `<span class="more">+${list.length - shown.length}</span>` : '') +
      usageHtml;
  }

  /** Tab (dir = 1) / Shift+Tab (dir = -1). */
  tab(dir = 1) {
    const input = this.con.input;
    if (!this.cycle) {
      const { head, list } = this.options(input.value);
      if (!list.length) return;
      // um só candidato: completa e já abre o próximo argumento
      if (list.length === 1) {
        input.value = `${head}${list[0]} `;
        return this.refresh();
      }
      // primeiro o prefixo comum (como no Minecraft/terminal)
      const common = list.reduce((a, b) => {
        let i = 0;
        while (i < a.length && i < b.length && a[i].toLowerCase() === b[i].toLowerCase()) i++;
        return a.slice(0, i);
      });
      const tok = input.value.slice(head.length);
      if (common.length > tok.length) {
        input.value = head + common;
        return this.refresh();
      }
      this.cycle = { head, list, i: dir > 0 ? -1 : 0 };
    }
    const c = this.cycle;
    c.i = (c.i + dir + c.list.length) % c.list.length;
    input.value = c.head + c.list[c.i];
    this.refresh(true);
  }
}
