// +Z forward, +Y up. All anchors are local to the unscaled GLTF scene.
export function pairOffset(giver, receiver, giverScale, receiverScale) {
  const p = giver.mouth.clone().multiplyScalar(giverScale);
  // Receiver looks along the giver's +X.
  p.x -= receiver.crown.z * receiverScale;
  p.z += receiver.crown.x * receiverScale;
  p.y = 0;
  return p;
}

const rad = Math.PI / 180;
function ease(x) {
  x = Math.max(0, Math.min(1, x));
  return x*x*(3-2*x);
}
function beat(t, start, length) {
  const x = (t-start)/length;
  return ease(x/.36) * ease((1-x)/.64);
}

export function createCatInteractions(T, {scene, animations}, {metricRig = false} = {}) {
  const idle = animations.find(c => c.name === 'idle');
  const tongue = animations.find(c => c.name === 'tongue_out');
  const extra = new Map(tongue?.tracks.map(t => [t.name,t.createInterpolant()]));
  const unit = metricRig ? .01 : 1;
  const apollo = !scene.getObjectByName('jaw');
  const points = {};
  // Copy only the relevant transform hierarchy. Never pose the live model.
  const root = new T.Group();
  const joints = new Map([[scene,root]]);
  function copy(node) {
    if (!node) throw new Error('Missing garden cat joint');
    if (joints.has(node)) return joints.get(node);
    const bone = new T.Object3D();
    for (const key of ['position','quaternion','scale']) bone[key].copy(node[key]);
    copy(node.parent).add(bone);
    joints.set(node,bone);
    return bone;
  }
  const joint = name => copy(scene.getObjectByName(name));
  const head = joint('head0');
  const anchor = (name, fallback, offset) => {
    const source = scene.getObjectByName(name);
    if (source) return copy(source);
    const point = new T.Object3D();
    point.position.set(...offset);
    joint(fallback).add(point);
    return point;
  };
  const muzzle = anchor('head0_end', 'jaw', [0, 0, .038]);
  const tip = tongue && anchor('tongue_tip', 'tongue', [0, 0, .024]);
  const tongueChannel = name => /^tongue(?:_|$)/.test(name) || (metricRig && name === 'jaw');
  const tail = Array.from({length:7}, (_,i) => joint('tail'+i));
  const channels = [];
  for (const track of idle.tracks) {
    const [name, key] = track.name.split('.');
    const node = joints.get(scene.getObjectByName(name));
    if (node && node !== root) {
      channels.push({name,key,node,track,sample:track.createInterpolant()});
    }
  }
  const axis = new T.Quaternion(), delta = new T.Quaternion();
  const angles = new T.Euler();
  // Express each offset in scene axes at idle, then inherit the parent gesture.
  function bend(bone, pitch, yaw, roll) {
    axis.setFromRotationMatrix(new T.Matrix4().extractRotation(bone.matrixWorld));
    delta.setFromEuler(angles.set(pitch*rad,yaw*rad,roll*rad,'YXZ'));
    bone.quaternion.multiply(axis.clone().invert().multiply(delta).multiply(axis)).normalize();
  }
  const n0 = joint('neck0'), n1 = joint('neck1');
  function make(name, duration) {
    const rub = name === 'rub_object', self = name === 'groom_self';
    const receive = name === 'receive_groom';
    const response = ['tail_tease','hiss','flinch','watch_play'].includes(name);
    const count = Math.round(duration*24);
    const times = [], baked = new Map();
    for (const c of channels) {
      if (c.key === 'quaternion' || tongueChannel(c.name)) baked.set(c.track,[]);
    }
    for (let i=0; i<=count; i++) {
      const u = i/count, t = u*duration;
      times.push(t);
      const local = receive ? t-.09 : t;
      const weight = response ? ease(t/.2)*ease((duration-t)/.25) : ease(local/(receive ? .77 : .94))*ease((duration-t)/.82);
      const starts = self ? [.92,1.53,2.19,3.08] : [.94,1.68,2.57];
      let lick = 0, pull = 0;
      for (const s of starts) {
        lick += beat(local,s,self ? .48 : .56);
        pull += beat(local,s+.19,.45);
      }
      for (const c of channels) {
        const value = c.node[c.key];
        value.fromArray(c.sample.evaluate(i === count ? 0 : u*idle.duration));
        if (c.key === 'quaternion' && /^(neck|head)/.test(c.name)) {
          value.slerp(new T.Quaternion().fromArray(c.sample.evaluate(0)),weight);
        }
        if (!response && !rub && !receive && lick && tongueChannel(c.name)) {
          const sample = extra.get(c.track.name)?.evaluate(tongue.duration*.5);
          if (sample) {
            const target = value.clone().fromArray(sample);
            if (c.key === 'quaternion') value.slerp(target,lick);
            else value.lerp(target,lick);
          }
        }
      }
      root.updateMatrixWorld(true);
      const wave = Math.sin(3.6*(t-.98));
      const lift = Math.sin(3.6*(t-1.19));
      const w = weight;
      if (response) {
        const snap = beat(t,.06,.73);
        if (name === 'tail_tease') {
          bend(n0, -8*w, 26*w, 3*w);
          bend(n1, 7*w, 20*w, -5*w);
          bend(head, 14*w, 25*w, -8*w);
        } else if (name === 'hiss') {
          bend(n0, w*(18-14*snap), 0, -6*w);
          bend(n1, -11*w, -6*w, 0);
          bend(head, -12*w, 6*w, 5*w);
        } else if (name === 'flinch') {
          bend(n0, -21*w, -11*w, 0);
          bend(n1, -10*w, 0, 8*w);
          bend(head, w*(22+11*snap), -14*w, 0);
        } else {
          bend(n0, 9*w, w*10*wave, 0);
          bend(head, -5*w, w*13*wave, w*9*lift);
        }
      } else if (rub) {
        bend(n0, w*(4-10*wave), w*(19+4*lift), -10*w);
        bend(n1, -6*w*lift, 10*w, -8*w);
        bend(head, w*(5-7*lift), w*(-21+6*wave), w*(-9+7*wave));
      } else if (self) {
        bend(n0, w*(39+4*lick), 14*w, -7*w);
        bend(n1, w*(34-6*pull), w*(9+4*wave), -4*w);
        bend(head, w*(40+11*lick-12*pull), -12*w, 9*w);
      } else if (receive) {
        const bow = apollo ? 74 : tongue ? 82 : 37;
        bend(n0, w*(.58*bow+3*lick), -4*w, -6*w);
        bend(n1, w*(.42*bow-3*pull), 2*w, -7*w);
        bend(head, w*(-24+4*lick-5*pull), 3*w, w*(5+4*wave));
      } else {
        bend(n0, w*((apollo ? 3 : tongue ? -14 : -20)+3*lick), 2*w, 0);
        bend(n1, w*(-4-4*pull), 0, 3*w);
        bend(head, w*(6+8*lick-9*pull), w*(2*wave-3), w*(-6+3*lift));
      }
      tail.forEach((bone,j) => {
        const sway = Math.sin((rub ? 2.8 : 2.1)*t-.52*j);
        if (name === "tail_tease") bend(bone, -w*(j<3 ? 8 : 2), w*8*Math.sin(t*9-.34*j),0);
        else bend(bone,w*(j<3 ? (rub ? 6 : 2) : -2),w*sway*(receive ? 5 : 3),0);
      });
      if (!response && i === Math.round(1.14*count/duration)) {
        root.updateMatrixWorld(true);
        const at = bone => bone.getWorldPosition(new T.Vector3());
        if (rub) points.rubPoint = at(head).lerp(at(muzzle),.38).add(new T.Vector3((apollo?9:7)*unit,0,0));
        else if (receive) points.crown = at(head).add(new T.Vector3((apollo?6:5)*unit,5*unit,unit));
        else if (!self) points.mouth = at(tip || muzzle);
      }
      for (const c of channels) {
        const values = baked.get(c.track);
        if (values) values.push(...c.node[c.key].toArray());
      }
    }
    const tracks = idle.tracks.map(track => {
      const values = baked.get(track);
      if (!values) return track.clone().scale(duration/idle.duration);
      return new track.constructor(track.name,times,values);
    });
    return new T.AnimationClip(name,duration,tracks);
  }
  const clips = [make('rub_object',4.8),make('groom_self',4.6),
    make('groom_other',4.2),make('receive_groom',4.2),make('tail_tease',1.35),
    make('hiss',1.22),make('flinch',1.08),make('watch_play',1.35)];
  // Soften the swipe with the standing pose. Preserve each rig's leading paw.
  const paw = animations.find(c => c.name === 'paw_attack');
  if (paw) {
    const tap = paw.clone();
    tap.name = 'play_tap';
    const qa = new T.Quaternion(), qb = new T.Quaternion();
    for (const track of tap.tracks) {
      const base = idle.tracks.find(b => b.name === track.name);
      if (base) {
        const sample = base.createInterpolant(), size = track.getValueSize();
        track.times.forEach((t,i) => {
          const u = t/paw.duration, offset = i*size;
          const mix = .85*ease(u/.2)*ease((1-u)/.24);
          const ref = sample.evaluate(t);
          if (size === 4) qa.fromArray(ref).slerp(qb.fromArray(track.values,offset),mix).toArray(track.values,offset);
          else for(let k=0;k<size;k++) track.values[offset+k] = ref[k]+(track.values[offset+k]-ref[k])*mix;
        });
      }
      track.scale(.94/paw.duration);
    }
    clips.push(tap.resetDuration());
  }
  points.tail = tail[6].getWorldPosition(new T.Vector3());
  return {clips,...points};
}