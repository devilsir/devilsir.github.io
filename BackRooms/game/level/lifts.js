// =============================================================================
// game/level/lifts.js — constrói e faz funcionar as escadas e os elevadores
// planejados por game/level/floors.js.
//
// ESCADAS (só trocam de andar dentro do MESMO nível):
//   lance ok → sobe/desce um andar; quebrado → entulho, não passa;
//   'end' → laje/parede: não há andar além.
// ELEVADORES:
//   floors → E chama, as portas abrem, E de novo escolhe o andar no painel;
//   local  → leva ao outro elevador do par, no MESMO andar (outro canto da planta);
//   faulty → painel piscando: para no andar errado, chacoalha e às vezes o cabo
//            arrebenta (você cai em OUTRO nível);
//   porta 'dead'  → sem energia ("fora de serviço");
//   porta 'jammed'→ emperrada meio aberta; forçando três vezes você despenca no poço.
// =============================================================================
import * as THREE from 'three';
import { DIRS, wallMount, edgeThickness, edgeKey } from '../../engine/maze.js';
import { liftModel, stairwellModel } from '../props/lifts.js';
import { floorLabel, floorShort, stairFrame } from './floors.js';

const later = (fn, ms = 40) => setTimeout(fn, ms);
const pick = (a) => a[Math.floor(Math.random() * a.length)];

/** Constrói tudo do plano e preenche level.vertical. */
export function buildVertical(ctx, plan) {
  const level = ctx.level;
  level.vertical = [];
  if (!plan) return;
  level.floor = plan.floor;
  for (const s of plan.stairs) buildStair(ctx, plan, s);
  const lifts = plan.lifts.map((l) => buildLift(ctx, plan, l));
  // pares de elevadores locais
  for (const l of lifts) if (l.spec.partner) l.partner = lifts.find((o) => o.spec === l.spec.partner);
}

/** Chaves das arestas usadas (nada de parede falsa/túnel/porta nelas). */
export function verticalEdgeKeys(maze, plan) {
  const out = new Set();
  if (!plan) return out;
  for (const s of plan.stairs) for (let d = 0; d < 4; d++) out.add(edgeKey(maze, s.x, s.y, d));
  for (const l of plan.lifts) out.add(edgeKey(maze, l.mount.cx, l.mount.cy, l.mount.dir));
  return out;
}

// ---------------------------------------------------------------------------
// Escadas
// ---------------------------------------------------------------------------
const BROKEN_UP = ['Os degraus do meio desabaram. Não há como subir.', 'O lance acaba num buraco. Lá em cima só há escuridão e poeira.', 'O corrimão está retorcido e metade da escada sumiu.'];
const BROKEN_DOWN = ['O poço da escada está entupido de entulho e vigas.', 'Concreto e ferro retorcido bloqueiam a descida.'];

function buildStair(ctx, plan, s) {
  const { maze, level, batch, M, game } = ctx;
  const f = plan.floor;
  const fr = stairFrame(maze, s);
  // lados da célula vistos de dentro (esquerda/direita de quem entra olhando para o fundo)
  const dirOf = (dx, dy) => DIRS.findIndex((d) => d.dx === dx && d.dy === dy);
  const back = dirOf(-fr.nx, -fr.nz);
  const left = dirOf(-fr.nz, fr.nx);
  const right = dirOf(fr.nz, -fr.nx);
  const th = (d) => edgeThickness(maze, edgeKey(maze, s.x, s.y, d));
  const label = M.sign(`ANDAR ${floorShort(f)}`, { fg: '#1a1a1a', bg: '#e9e4d6', border: '#3a3a3a', w: 256, h: 96 });
  label.color.setScalar(0.85); // placa pintada, não luminosa
  level.disposables.push(label, label.map);
  const w = stairwellModel(batch, M, {
    ...fr,
    cell: maze.cell,
    height: maze.height,
    tl: th(left),
    tr: th(right),
    tb: th(back),
    up: s.up,
    down: s.down,
    floorMat: ctx.floorMat,
    label,
    rng: Math.random,
  });
  level.disposables.push(...w.disposables);
  ctx.addBox(w.collider, { sight: false });
  const flight = (dir) => {
    const state = dir > 0 ? s.up : s.down;
    const target = f + dir;
    return {
      position: dir > 0 ? w.upAt : w.downAt,
      radius: 2.1,
      facing: 0.3,
      label: () => (state === 'ok' ? `${dir > 0 ? 'Subir' : 'Descer'} para o ${floorLabel(target)}` : state === 'broken' ? 'Escada desabada' : 'Escada sem saída'),
      action: (g) => {
        if (state === 'ok') {
          g.audio.stairSteps?.(dir > 0);
          g.world.changeFloor(target, { type: 'stairs', link: s.link, effect: 'stairs' });
        } else if (state === 'broken') {
          g.audio.rubble?.(dir > 0 ? w.upAt : w.downAt);
          g.toast(pick(dir > 0 ? BROKEN_UP : BROKEN_DOWN), 3);
        } else {
          g.audio.deny();
          g.toast(dir > 0 ? 'A escada termina numa laje de concreto. Não há andar acima deste.' : 'O lance termina numa parede de tijolos. Este é o andar mais baixo.', 3.5);
        }
      },
    };
  };
  level.interactables.push(flight(1), flight(-1));
  level.vertical.push({ type: 'stairs', link: s.link, spawn: w.spawnAt, cell: { x: s.x, y: s.y }, dIn: s.dIn, up: s.up, down: s.down });
}

// ---------------------------------------------------------------------------
// Elevadores
// ---------------------------------------------------------------------------
function buildLift(ctx, plan, spec) {
  const { maze, level, M, game } = ctx;
  const f = plan.floor;
  const [min, max] = plan.range;
  const m = { ...wallMount(maze, spec.mount.cx, spec.mount.cy, spec.mount.dir), dir: spec.mount.dir };
  const style = ctx.biome.vertical?.style || 'steel';
  const label = spec.kind === 'local' ? '◀ ▶' : spec.kind === 'faulty' ? `${floorShort(f)}?` : `▲ ${floorShort(f)} ▼`;
  const model = liftModel(m, { style, kind: spec.kind, door: spec.door, label }, M, level.disposables);
  ctx.group.add(model.group);
  // o batente sai um pouco da parede
  const tx = -m.nz;
  const tz = m.nx;
  const ax = m.x + tx * 0.95;
  const az = m.z + tz * 0.95;
  const bx = m.x - tx * 0.95 + m.nx * 0.16;
  const bz = m.z - tz * 0.95 + m.nz * 0.16;
  ctx.addBox({ minX: Math.min(ax, bx), maxX: Math.max(ax, bx), minZ: Math.min(az, bz), maxZ: Math.max(az, bz) }, { sight: false });

  const lift = {
    type: 'lift',
    link: spec.link,
    spec,
    kind: spec.kind,
    door: spec.door,
    model,
    state: spec.door === 'jammed' ? 'jammed' : 'closed',
    t: 0,
    open: spec.door === 'jammed' ? 0.28 : 0,
    tries: 0,
    after: null,
    position: new THREE.Vector3(m.x + m.nx * 0.55, 1.2, m.z + m.nz * 0.55),
    spawn: { x: m.x + m.nx * 1.35, z: m.z + m.nz * 1.35, yaw: Math.atan2(-m.nx, -m.nz) },
    flicker: 0,
  };
  lift.arrive = (g) => {
    // você sai da cabine: portas abertas atrás de você, fecham sozinhas
    if (lift.door !== 'ok') {
      later(() => g.toast(lift.door === 'dead' ? 'As luzes do elevador morrem atrás de você.' : 'As portas emperram atrás de você, meio abertas.', 3), 900);
      return;
    }
    lift.state = 'open';
    lift.open = 1;
    lift.t = 3;
    model.setOpen(1);
    later(() => g.audio.elevatorDing(lift.position), 250);
  };
  lift.onArrive = (g) => lift.arrive(g);

  const go = (fn) => {
    lift.state = 'closing';
    lift.after = fn;
    game.audio.doorOpen(lift.position, 'elevator');
  };

  /** Sobe/desce: o defeituoso erra o andar ou arrebenta o cabo. */
  const ride = (g, dest) => {
    let real = dest;
    let note = null;
    if (lift.kind === 'faulty') {
      const r = Math.random();
      if (r < 0.15) {
        go(() => {
          g.audio.liftMotor?.(2.5, true);
          g.audio.liftGroan?.(lift.position);
          g.toast('Um estalo seco. O cabo arrebentou — a cabine despenca!', 3);
          later(() => g.world.transition('random', { effect: 'noclip', fall: true }), 900);
        });
        return;
      }
      if (r < 0.7) {
        const opts = [];
        for (let k = min; k <= max; k++) if (k !== f && k !== dest) opts.push(k);
        if (opts.length) {
          real = pick(opts);
          note = `O elevador parou sozinho no ${floorLabel(real)}. Não foi o andar que você apertou.`;
        }
      }
    }
    go(() => {
      const hold = 1.1 + Math.min(2.2, Math.abs(real - f) * 0.3);
      g.audio.liftMotor?.(hold + 0.9, lift.kind === 'faulty');
      g.world.changeFloor(real, { type: 'lift', link: lift.link, effect: 'lift', hold, onArrive: () => note && later(() => g.toast(note, 4), 1400) });
    });
  };

  const panel = (g) => {
    const opts = [];
    for (let k = max; k >= min; k--) {
      if (k === f) continue;
      opts.push({ label: `[${floorShort(k)}] ${floorLabel(k)}`, run: () => (later(() => ride(g, k)), null) });
    }
    opts.push({ label: '[Sair do elevador]', run: () => null });
    const text = lift.kind === 'faulty'
      ? `Botões gastos, alguns piscam sozinhos. Cheiro de fio queimado. Você está no ${floorLabel(f)}.`
      : `Painel do elevador. Você está no ${floorLabel(f)}. Para qual andar?`;
    g.ui.openDialogue({ name: 'Elevador', roleLabel: lift.kind === 'faulty' ? 'painel com defeito' : 'painel', kind: 'lift', char: { color: '#c9a13a' }, dialogue: () => ({ text, options: opts }) });
  };

  const action = (g) => {
    if (lift.door === 'dead') {
      g.audio.liftButton?.(lift.position, false);
      g.audio.crackle?.(lift.position, 0.6);
      g.toast(pick(['Você aperta o botão várias vezes. Nada acende.', 'Sem energia. O painel solta uma faísca e apaga.', 'FORA DE SERVIÇO. Alguém riscou "NÃO ENTRE" na placa.']), 3);
      return;
    }
    if (lift.state === 'jammed') {
      lift.tries++;
      g.audio.liftGroan?.(lift.position);
      g.audio.doorRattle(lift.position);
      if (lift.tries < 3) {
        g.toast(lift.tries === 1 ? 'As portas estão emperradas, meio abertas. Lá dentro só há escuridão.' : 'Você força as portas. Elas cedem um pouco… dá para se espremer.', 3);
        return;
      }
      g.toast('Você se espreme pela fresta… e o chão da cabine não está lá!', 3);
      if (f > min) later(() => g.world.changeFloor(f - 1, { type: 'lift', link: lift.link, effect: 'fall' }), 500);
      else later(() => g.world.transition('random', { effect: 'noclip', fall: true }), 500);
      return;
    }
    if (lift.state === 'closed') {
      lift.state = 'calling';
      lift.t = (lift.kind === 'faulty' ? 2.2 : 1.0) + Math.random() * 1.6;
      model.setLit(true);
      g.audio.liftButton?.(lift.position, true);
      g.audio.liftMotor?.(lift.t, lift.kind === 'faulty', lift.position);
      g.toast(lift.kind === 'faulty' ? 'O botão acende… e apaga… e acende. Algo range no poço.' : 'Você chama o elevador.', 2.2);
      return;
    }
    if (lift.state === 'calling' || lift.state === 'closing') return g.toast('Aguarde…', 1);
    // aberto: entrar
    lift.t = Math.max(lift.t, 4);
    if (lift.kind === 'local') {
      const other = lift.partner;
      if (!other) return g.toast('Os botões não fazem nada.', 2);
      go(() => {
        g.audio.liftMotor?.(1.8, false);
        g.world.warp(other.spawn, { hold: 1.0, onArrive: () => other.arrive(g) });
      });
      return;
    }
    panel(g);
  };

  level.interactables.push({
    position: lift.position,
    radius: 2.1,
    facing: 0.4,
    label: () => {
      if (lift.door === 'dead') return 'Elevador (fora de serviço)';
      if (lift.state === 'jammed') return lift.tries >= 2 ? 'Espremer-se pela fresta' : 'Forçar as portas emperradas';
      if (lift.state === 'closed') return lift.kind === 'local' ? 'Chamar o elevador (◀ ▶)' : 'Chamar o elevador';
      if (lift.state === 'calling') return 'O elevador está vindo…';
      if (lift.state === 'closing') return 'As portas estão fechando…';
      return lift.kind === 'local' ? 'Entrar no elevador' : 'Entrar no elevador (escolher andar)';
    },
    action,
  });

  level.updates.push((dt, g) => {
    if (lift.state === 'calling') {
      lift.t -= dt;
      if (lift.t <= 0) {
        lift.state = 'open';
        lift.t = 8;
        g.audio.elevatorDing(lift.position);
        g.audio.doorOpen(lift.position, 'elevator');
      }
    } else if (lift.state === 'open') {
      lift.t -= dt;
      if (lift.t <= 0) {
        lift.state = 'closing';
        g.audio.doorOpen(lift.position, 'elevator');
      }
    }
    const target = lift.state === 'open' ? 1 : lift.state === 'jammed' ? 0.28 : 0;
    const before = lift.open;
    lift.open += Math.sign(target - lift.open) * Math.min(Math.abs(target - lift.open), dt * 1.6);
    if (before !== lift.open) model.setOpen(lift.open);
    if (lift.state === 'closing' && lift.open <= 0.001) {
      lift.state = 'closed';
      model.setLit(false);
      const fn = lift.after;
      lift.after = null;
      fn?.();
    }
    // visor do defeituoso pisca
    if (lift.kind === 'faulty' && model.indicator) {
      lift.flicker -= dt;
      if (lift.flicker <= 0) {
        lift.flicker = 0.05 + Math.random() * (model.indicator.visible ? 0.9 : 0.25);
        model.indicator.visible = !model.indicator.visible;
      }
    }
  });
  level.vertical.push(lift);
  return lift;
}
