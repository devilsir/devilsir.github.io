// =============================================================================
// game/furniture/config.js — Quanto e como mobiliar cada bioma (somente dados).
//   rooms:     chance de cada sala ganhar móveis (0–1)
//   modes:     pesos dos modos de arrumação (ver layouts.js)
//   palette:   paleta de tecidos (materials.js → PALETTES)
//   oddities:  quantos "erros" isolados nos corredores
// Biomas fora daqui não recebem móveis.
// =============================================================================
export const FURNITURE = {
  lobby: { rooms: 0.6, palette: 'beige', oddities: 7, modes: { normal: 2, pile: 3, showroom: 2, lonely: 2, giant: 1, crammed: 1, wall: 3, scattered: 2 } },
  office: { rooms: 0.25, palette: 'office', oddities: 6, modes: { normal: 2, pile: 2, scattered: 3, wall: 2, lonely: 1, giant: 1 } },
  hotel: { rooms: 0.75, palette: 'hotel', oddities: 6, modes: { normal: 3, crammed: 3, lonely: 2, wall: 2, giant: 1, pile: 1 } },
  archives: { rooms: 0.5, palette: 'mixed', oddities: 5, modes: { pile: 2, lonely: 2, giant: 1, wall: 1, scattered: 2 } },
  warehouse: { rooms: 0.45, palette: 'mixed', oddities: 5, modes: { pile: 4, scattered: 3, showroom: 1 } },
  fun: { rooms: 0.45, palette: 'mixed', oddities: 5, modes: { pile: 1, scattered: 2, normal: 1 } },
  substation: { rooms: 0.35, palette: 'office', oddities: 5, modes: { pile: 2, wall: 1, scattered: 2, lonely: 1 } },
  pipes: { rooms: 0.45, palette: 'mixed', oddities: 6, modes: { pile: 2, lonely: 1, wall: 1, scattered: 2 } },
  poolrooms: { rooms: 0.35, palette: 'office', oddities: 5, modes: { lonely: 2, scattered: 3, pile: 1, wall: 1 } },
  suburbs: { rooms: 0, palette: 'mixed', oddities: 14, modes: { pile: 2, scattered: 3, lonely: 2 } },
  lightsout: { rooms: 0.2, palette: 'mixed', oddities: 2, modes: { lonely: 3, scattered: 1 } },
};
