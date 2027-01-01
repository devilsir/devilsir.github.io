import { MODULES } from '../data/hardware.js';
import { andares, nivelDe } from './niveis.js';

export const upgradeLevel=m=>Math.max(1,Math.min(3,Math.floor(m?.level||1)));
export const stationMultiplier=m=>[1,1.12,1.25][upgradeLevel(m)-1];
export const researchMultiplier=m=>[1,1.25,1.5][upgradeLevel(m)-1];
export function memberStationBonus(S,id,isAgent=false){
  const index=isAgent?Math.floor(S.agents.findIndex(x=>x.id===id)/2):S.staff.findIndex(x=>x.id===id);
  if(index<0)return 1;
  const slot=stationSlots(S)[index];if(!slot)return 1;
  const m=S.sites.find(s=>s.id===slot.siteId)?.mods.find(m=>m.id===slot.moduleId);
  const bonus=stationMultiplier(m);return isAgent?1+(bonus-1)*.4:bonus;
}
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
