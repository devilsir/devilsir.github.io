import { MODULES } from '../data/hardware.js';
import { andares, nivelDe } from './niveis.js';

export function stationSlots(S) {
  const slots = [];
  for (const site of S.sites) {
    if (site.building) continue;
    const floors = andares(site).filter(f => f >= 0).reverse();
    if (site.sub) floors.push(-1);
    for (const floor of floors) for (const m of site.mods) {
      if (nivelDe(m) === floor && MODULES[m.t]?.desk && !(m.wait > 0))
        slots.push({ siteId: site.id, floor, moduleId: m.id });
    }
  }
  return slots;
}
export function stationRoster(S) {
  const slots = stationSlots(S);
  return {
    stations: slots.map((s, i) => ({ ...s, person: S.staff[i] || null, agents: S.agents.slice(i * 2, i * 2 + 2) })),
    extraPeople: S.staff.slice(slots.length),
    extraAgents: S.agents.slice(slots.length * 2),
  };
}
