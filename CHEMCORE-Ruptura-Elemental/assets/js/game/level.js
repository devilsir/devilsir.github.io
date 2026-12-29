// Montagem das fases: cada missão é uma sequência própria de salas.
(function(){
  const C = window.ChemCore = window.ChemCore || {}, U = C.Utils;
  const G = 620; // altura do chão

  // Salas antes do terminal 1, 2, 3 e da saída.
  const ROUTES = {
    a1:[['steps'], ['arena'], ['lift'], ['jets']],
    a2:[['lift'], ['ridge', 'arena'], ['crumble'], ['steps']],
    a3:[['tower'], ['jets'], ['arena', 'elevator'], ['crumble']],
    a4:[['jets', 'steps'], ['elevator'], ['arena'], ['tower']],
    a5:[['ridge'], ['lift'], ['jets'], ['boss']],
    am:[['crumble', 'arena'], ['tower'], ['lift', 'jets'], ['elevator']],
    t1:[['ridge'], ['lift'], ['arena'], ['jets']],
    t2:[['jets'], ['elevator'], ['crumble'], ['arena']],
    t3:[['lift'], ['arena'], ['tower', 'jets'], ['steps']],
    t4:[['elevator'], ['jets', 'crumble'], ['arena'], ['ridge']],
    t5:[['tower'], ['crumble'], ['arena'], ['boss']],
    tm:[['arena', 'lift'], ['jets', 'ridge'], ['elevator'], ['crumble']],
    c1:[['steps'], ['tower'], ['jets'], ['arena']],
    c2:[['crumble'], ['arena'], ['lift', 'ridge'], ['elevator']],
    c3:[['jets'], ['lift'], ['arena', 'steps'], ['tower']],
    c4:[['ridge', 'crumble'], ['jets'], ['elevator'], ['arena']],
    c5:[['arena'], ['elevator'], ['crumble'], ['boss']],
    cm:[['tower', 'jets'], ['crumble', 'arena'], ['lift'], ['elevator']]
  };
  const MOLS = {1:[['H₂O', 15], ['NH₃', 14], ['CO₂', 11]], 2:[['CH₄', 13], ['C₂H₆', 9.5], ['H₂O', 15]], 3:[['smi:CCO', 8.5], ['C₆H₆', 7], ['smi:CC(=O)O', 8.5]]};

  // Cada missão esconde 6 ou 7 elementos; as 18 juntas completam os 118.
  C.elementsOf = id => {
    const i = Object.keys(ROUTES).indexOf(id), n = i < 10 ? 7 : 6, from = i < 10 ? i * 7 : 70 + (i - 10) * 6;
    return i < 0 ? [] : Array.from({length:n}, (_, k) => from + k + 1);
  };

  class Builder {
    constructor(mission) {
      this.x = 0; this.mission = mission; this.rng = U.seeded(parseInt(U.hash(mission.id), 36) % 1e9);
      this.hard = U.clamp((mission.year - 1) * .22 + (mission.index - 1) * .11, 0, 1);
      this.blocks = []; this.slabs = []; this.movers = []; this.crumbles = []; this.pools = []; this.jets = []; this.foes = []; this.spots = []; this.checkpoints = []; this.terminals = []; this.gates = [];
    }
    ground(w) { const last = this.blocks[this.blocks.length - 1]; if (last && last.y === G && last.x + last.w === this.x) last.w += w; else this.blocks.push({x:this.x, y:G, w, h:160}); this.x += w; }
    gap(w) { this.pools.push({x:this.x, y:664, w, h:90}); this.x += w; }
    slab(dx, y, w) { this.slabs.push({x:this.x + dx, y, w, h:17}); }
    foe(kind, dx, y, range = 130) {
      const size = {cation:[40, 42], anion:[38, 38], crystal:[42, 42]}[kind], x = this.x + dx;
      this.foes.push({kind, x, y:y - size[1], w:size[0], h:size[1], home:x, base:y - size[1], range, dir:this.rng() > .5 ? 1 : -1, health:kind === 'crystal' ? 4 : 3, seed:this.rng() * 6, shoot:1.2 + this.rng() * 1.4, charge:0, rest:0});
    }
    jet(dx, h, period, shift) { this.jets.push({x:this.x + dx, y:G - h, w:26, h, period, shift, on:false, warn:false}); }
    spot(dx, y) { this.spots.push({x:this.x + dx, y}); }

    steps() { this.slab(50, 548, 130); this.slab(250, 470, 120); this.slab(440, 540, 130); this.spot(310, 400); this.spot(505, 468); if (this.hard > .25) this.foe('anion', 420, 420, 60); this.gap(620); this.ground(160); }
    lift() { this.movers.push({x:this.x + 30, y:556, w:140, h:17, bx:this.x + 30, by:556, rx:300, ry:0, speed:.85 + this.hard * .35, phase:0}); this.slab(520, 500, 110); this.spot(240, 440); this.spot(575, 424); if (this.hard > .3) this.foe('anion', 330, 400, 90); this.gap(700); this.ground(160); }
    crumble() { [[40, 560], [205, 520], [370, 548], [535, 500]].forEach(([dx, y]) => this.crumbles.push({x:this.x + dx, y, w:112, h:17, t:0, down:0})); this.spot(260, 440); this.spot(590, 416); this.gap(690); this.ground(160); }
    jetsRoom() { const p = 2.9 - this.hard * .7; this.slab(232, 486, 124); this.slab(432, 486, 124); this.jet(170, 150, p, 0); this.jet(380, 150, p, p / 3); this.jet(590, 150, p, p / 1.5); this.spot(294, 420); this.spot(494, 420); if (this.hard > .35) this.foe('crystal', 450, G, 110); this.ground(760); }
    arena() { this.slab(150, 498, 160); this.slab(560, 498, 160); this.slab(345, 392, 180); this.spot(435, 326); this.spot(640, 436); this.foe('cation', 300, G, 180); this.foe(this.hard > .2 ? 'crystal' : 'cation', 600, G, 150); this.foe('anion', 430, 300, 110); if (this.hard > .5) this.foe('anion', 660, 400, 70); this.ground(880); }
    tower() { this.slab(150, 512, 150); this.slab(345, 412, 130); this.blocks.push({x:this.x + 540, y:372, w:76, h:G - 372}); this.spot(410, 340); this.spot(578, 300); this.foe('cation', 210, G, 110); this.foe('crystal', 760, G, 90); this.ground(940); }
    elevator() { this.ground(170); this.movers.push({x:this.x + 45, y:560, w:140, h:17, bx:this.x + 45, by:372, rx:0, ry:196, speed:1.05, phase:1.6}); this.spot(115, 300); this.gap(230); this.blocks.push({x:this.x, y:380, w:360, h:400}); this.foe(this.hard > .3 ? 'crystal' : 'cation', 170, 380, 110); this.spot(180, 312); this.x += 360; this.ground(190); }
    ridge() { for (const [dx, h] of [[110, 76], [270, 150], [450, 76]]) this.blocks.push({x:this.x + dx, y:G - h, w:96, h}); this.spot(318, 396); this.spot(498, 470); this.jet(226, 120, 2.6, .4); this.foe('cation', 580, G, 60); if (this.hard > .2) this.foe('anion', 400, 420, 70); this.ground(720); }
    station(i) {
      this.checkpoints.push(this.x + 60);
      this.terminals.push({x:this.x + 214, y:G - 78, w:46, h:78, index:i, solved:false, challenge:this.mission.challenges[i], mol:MOLS[this.mission.year][i][0], molScale:MOLS[this.mission.year][i][1], rise:0});
      this.gates.push({x:this.x + 500, y:-400, top:-400, w:40, h:G + 400, index:i, open:false, anim:0});
      this.ground(620);
    }
    boss() {
      const x = this.x; this.checkpoints.push(x + 40); this.arenaBox = {x:x + 20, w:1240};
      this.slab(200, 500, 170); this.slab(555, 420, 170); this.slab(910, 500, 170);
      this.bossUnit = {id:this.mission.id, ...this.mission.boss, x:x + 770, y:300, w:130, h:130, health:1, maxHealth:1, phase:0, active:false, dead:false, t:0, clock:0, hitFlash:0, warns:[]};
      this.ground(1260);
    }
    finish() { this.ground(300); this.exit = {x:this.x + 60, y:G - 120, w:70, h:120}; this.ground(400); }

    build(rush) {
      if (rush) { this.ground(420); this.boss(); this.finish(); }
      else {
        this.ground(660);
        ROUTES[this.mission.id].forEach((rooms, i) => { rooms.forEach(r => this[r === 'jets' ? 'jetsRoom' : r]()); if (i < 3) this.station(i); });
        this.finish();
      }
      const need = rush ? [] : C.elementsOf(this.mission.id), step = this.spots.length / Math.max(1, need.length);
      const tokens = need.map((z, i) => { const s = this.spots[Math.floor(i * step)] || {x:300 + i * 60, y:560}, e = C.Data.elements[z - 1]; return {x:s.x, y:s.y, z, symbol:e.symbol, taken:false}; });
      return {width:this.x, blocks:this.blocks, slabs:this.slabs, movers:this.movers, crumbles:this.crumbles, pools:this.pools, jets:this.jets, foes:this.foes, tokens, checkpoints:this.checkpoints, terminals:this.terminals, gates:this.gates, boss:this.bossUnit || null, arena:this.arenaBox || null, exit:this.exit};
    }
  }
  C.buildLevel = (mission, rush) => new Builder(mission).build(rush);
  C.GROUND = G;
})();
