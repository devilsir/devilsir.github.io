import * as T from 'three';
import { group, mesh, organicDisplace, proteinMaterial, gelMaterial, sphere, tube, v } from '../core/geometry.js';

const profiles = {
  drosophila: {
    cuticle: '#a96d40', shade: '#5e3729', abdomen: [0.21, 0.084, 0.103], feet: 0.085
  },
  copris: {
    cuticle: '#353830', shade: '#1c1f1b', abdomen: [0.25, 0.136, 0.167], feet: 0.098
  },
  tenebrio: {
    cuticle: '#c99959', shade: '#976a40', abdomen: [0.28, 0.103, 0.129], feet: 0.098
  },
};

function chamber(parent, mat, radius, top = true) {
  const [x, y, z] = radius;
  const geo = new T.SphereGeometry(1, 26, 15, 0, Math.PI * 2, top ? 0 : Math.PI / 2, Math.PI / 2);
  geo.scale(x, y, z);
  return mesh(parent, organicDisplace(geo, 0.035, 10, 6), mat);
}

function makeOrgans(parent, species, radius) {
  const [rx, , rz] = radius;
  const digestive = proteinMaterial(species === 'tenebrio' ? '#b3a85f' : '#d09762', {
    roughness: 0.43, clearcoat: 0.47
  });
  const branches = proteinMaterial(species === 'copris' ? '#ded491' : '#d8e2d3', {
    roughness: 0.41, clearcoat: 0.3
  });
  const organs = {};
  organs.gut = group(parent);
  const bends = species === 'copris' ? 3 : 2;
  const centerline = Array.from({ length: 23 }, (_, i) => {
    const u = i / 22;
    return v(rx * (0.87 - 1.74 * u), 0.014 + 0.018 * Math.sin(u * Math.PI),
      Math.sin(u * Math.PI * bends * 2) * rz * 0.39 * Math.sin(Math.PI * u));
  });
  tube(organs.gut, digestive, centerline, rz * 0.19, false, 33, 9);
  const crop = centerline[2];
  sphere(organs.gut, digestive, rz * 0.25, rz * 0.18, rz * 0.26, crop.x, crop.y, crop.z, 12);
  if (species === 'tenebrio') return organs;
  const name = species === 'copris' ? 'tubules' : 'trachea';
  organs[name] = group(parent);
  for (const side of [-1, 1]) {
    if (name === 'tubules') {
      for (const bend of [0.53, 0.81]) {
        tube(organs[name], branches, [
          v(-rx * 0.53, 0.013, 0), v(-rx * 0.46, 0.03, rz * side * bend),
          v(rx * 0.38, 0.025, rz * side * bend), v(rx * 0.63, 0.01, rz * side * 0.48)
        ], 0.009, false, 21, 7);
      }
    } else {
      tube(organs[name], branches, [
        v(-rx * 0.70, 0.028, rz * side * 0.65), v(0, 0.042, rz * side * 0.62), v(rx * 0.72, 0.022, rz * side * 0.54)
      ], 0.008, false, 19, 7);
      for (const x of [-0.48, -0.1, 0.26, 0.53]) {
        const join = v(rx * x, 0.035, rz * side * 0.60);
        tube(organs[name], branches, [join, join.clone().add(v(0.022, 0.011, -side * 0.026)),
          v(rx * (x + 0.28), 0.037, rz * side * 0.11)], 0.0045, false, 9, 5);
      }
    }
  }
  return organs;
}

/** Thin membrane and veins share a thorax-local pivot: no detached ellipsoid or veins. */
export function buildHingedWing(parent, side, root, { membrane, vein, joint, length, width, lift = 0.012 }) {
  const wing = group(parent, ...root);
  wing.name = 'thorax-wing-hinge';
  const outline = new T.Shape();
  outline.moveTo(0, 0);
  outline.bezierCurveTo(-length * 0.20, side * width * 0.44, -length * 0.59, side * width * 1.09, -length * 0.83, side * width);
  outline.bezierCurveTo(-length * 1.02, side * width * 0.88, -length * 1.04, side * width * 0.54, -length * 0.88, side * width * 0.37);
  outline.bezierCurveTo(-length * 0.61, side * width * 0.05, -length * 0.29, -side * width * 0.12, 0, 0);
  const geometry = new T.ShapeGeometry(outline, 11);
  geometry.rotateX(Math.PI / 2);
  const positions = geometry.attributes.position;
  for (let k = 0; k < positions.count; k++) {
    positions.setY(k, lift * Math.sin(Math.PI * Math.max(0, -positions.getX(k) / length)));
  }
  geometry.computeVertexNormals();
  membrane.side = T.DoubleSide;
  const leaf = mesh(wing, geometry, membrane);
  leaf.name = 'wing-membrane';
  const at = (x, z) => v(-length * x, 0.0015 + lift * Math.sin(Math.PI * x), side * width * z);
  tube(wing, vein, [at(0, 0), at(0.29, 0.28), at(0.58, 0.59), at(0.88, 0.77)], 0.00175, false, 13, 5);
  tube(wing, vein, [at(0.28, 0.27), at(0.53, 0.23), at(0.82, 0.41)], 0.00115, false, 10, 5);
  const socket = sphere(wing, joint, 0.023, 0.014, 0.020, -0.007, 0.001, side * 0.005, 12);
  socket.name = 'wing-socket';
  return wing;
}

// An elytron is a half-shell over the dorsal abdomen. The seam and front hinge stay on the body.
function beetleWingCover(parent, side, mat, radius) {
  const [rx, ry, rz] = radius;
  const positions = [], index = [];
  const longitudinal = 18, across = 10;
  for (let i = 0; i <= longitudinal; i++) {
    const xUnit = -0.97 + 1.84 * i / longitudinal;
    const span = Math.sqrt(1 - xUnit * xUnit);
    for (let j = 0; j <= across; j++) {
      const angle = 0.035 + (Math.PI / 2 - 0.10) * j / across;
      const rim = 0.006 * Math.sin(Math.PI * i / longitudinal);
      positions.push(rx * xUnit, (ry + rim) * span * Math.cos(angle) - 0.003,
        side * (rz + rim) * span * Math.sin(angle));
      if (i && j) {
        const n = i * (across + 1) + j, prev = n - across - 1;
        if (side > 0) index.push(prev - 1, prev, n, prev - 1, n, n - 1);
        else index.push(prev - 1, n, prev, prev - 1, n - 1, n);
      }
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geo.setIndex(index);
  geo.computeVertexNormals();
  const cover = mesh(parent, geo, mat);
  cover.name = 'attached-elytron';
  return cover;
}

export function buildInsect(parent, species) {
  const profile = profiles[species];
  const body = group(parent);
  const [rx, ry, rz] = profile.abdomen;
  const isPupa = species === 'tenebrio';
  const isFly = species === 'drosophila';
  const cuticle = proteinMaterial(profile.cuticle, { roughness: isPupa ? 0.55 : 0.36, clearcoat: 0.66, side: T.DoubleSide });
  const shade = proteinMaterial(profile.shade, { roughness: 0.52, side: T.DoubleSide });
  const abdomen = group(body, -0.15, 0.007, 0);
  chamber(abdomen, cuticle, profile.abdomen, false);
  const roof = chamber(abdomen, cuticle, profile.abdomen);
  const lining = chamber(abdomen, gelMaterial('#8c6046', { opacity: 0.78, roughness: 0.5 }),
    [rx * 0.98, ry * 0.63, rz * 0.97], false);
  const organs = makeOrgans(abdomen, species, profile.abdomen);
  body.dissectionOrgans = organs;

  const shellDetails = group(abdomen);
  if (species === 'copris') {
    for (const side of [-1, 1]) {
      beetleWingCover(shellDetails, side, cuticle, profile.abdomen);
      for (const theta of [0.25, 0.55, 0.84]) {
        const points = Array.from({ length: 13 }, (_, i) => {
          const u = -0.91 + 1.73 * i / 12;
          const span = Math.sqrt(1 - u * u);
          return v(rx * u, (ry + 0.006) * span * Math.cos(theta) - 0.002,
            side * (rz + 0.006) * span * Math.sin(theta));
        });
        tube(shellDetails, shade, points, 0.0025, false, 18, 5);
      }
    }
  } else {
    const count = isPupa ? 7 : 4;
    for (let i = 0; i < count; i++) {
      const a = -0.74 + (i / (count - 1)) * 1.44;
      const width = Math.sqrt(1 - a * a);
      const points = Array.from({ length: 17 }, (_, j) => {
        const angle = j * Math.PI / 16;
        return v(rx * a - 0.009 * Math.sin(angle), ry * width * Math.sin(angle), rz * width * Math.cos(angle));
      });
      tube(shellDetails, shade, points, isPupa ? 0.009 : 0.006, false, 21, 6);
    }
  }

  sphere(body, cuticle, isPupa ? 0.145 : 0.124, isFly ? 0.104 : 0.114, isFly ? 0.095 : 0.132, 0.115, 0.024, 0, 20);
  sphere(body, shade, 0.074, 0.078, 0.089, 0.244, 0.028, 0, 20);
  const eyes = proteinMaterial(isFly ? '#9f2824' : '#262322', { roughness: 0.29, clearcoat: 0.86 });
  for (const side of [-1, 1]) {
    sphere(body, eyes, isFly ? 0.054 : 0.029, isFly ? 0.063 : 0.035, 0.025, 0.247, 0.045, side * 0.069, 17);
    if (!isPupa) {
      tube(body, shade, [v(0.284, 0.07, side * 0.052), v(0.323, 0.075, side * 0.075), v(0.35, 0.05, side * 0.094)],
        isFly ? 0.006 : 0.01, false, 12, 6);
    }
    for (let i = 0; i < 3; i++) {
      const x = 0.17 - i * 0.087;
      const z = side * (0.13 + i * 0.018);
      tube(body, shade, [v(x, 0.006, side * 0.067), v(x + 0.054 - i * 0.033, -0.044, z),
        v(x - 0.030, isPupa ? -0.070 : -profile.feet, z * (isPupa ? 0.76 : 1.40))],
      isFly ? 0.007 : 0.013, false, 12, 7);
    }
    if (isFly) {
      const wing = buildHingedWing(body, side, [0.096, 0.092, side * 0.051], {
        membrane: gelMaterial('#d5e6e4', { opacity: 0.47, roughness: 0.18 }),
        vein: gelMaterial('#9bb5b1', { opacity: 0.61 }), joint: shade, length: 0.34, width: 0.137
      });
      wing.rotation.set(-side * 0.11, side * 0.29, -0.025);
    } else if (isPupa) {
      // Developing pupa wing pads wrap onto the thorax (not free adult wings).
      const pad = sphere(body, cuticle, 0.118, 0.027, 0.044, 0.058, 0.073, side * 0.097, 18);
      pad.name = 'thorax-wing-pad';
      pad.rotation.set(side * 0.64, side * 0.20, 0.10);
    }
  }

  body.setDissectionState = (mode, removed = new Set()) => {
    const open = mode !== 'intact';
    roof.visible = !open;
    shellDetails.visible = !open;
    lining.visible = open;
    for (const [key, organ] of Object.entries(organs)) organ.visible = open && !removed.has(key);
  };
  body.userData.feet = profile.feet;
  body.setDissectionState('intact');
  body.visible = false;
  return body;
}

export function buildBeeOrgans(parent) {
  const gut = group(parent);
  const digestive = proteinMaterial('#cf7836', { roughness: 0.42, clearcoat: 0.44 });
  const rings = proteinMaterial('#eab168', { roughness: 0.48 });
  const centerline = new T.CatmullRomCurve3([
    v(-0.137, -0.005, 0.014), v(-0.091, 0, 0.004), v(-0.049, 0.013, -0.016),
    v(-0.006, 0.01, -0.018), v(0.041, 0.001, 0.006), v(0.094, 0, 0.018), v(0.132, -0.006, 0.007)
  ]);
  // Taper the curved tube at both ends and place the rings across its centerline.
  const segments = 40, sides = 12;
  const tubeGeo = new T.TubeGeometry(centerline, segments, 1, sides);
  const positions = tubeGeo.attributes.position;
  const vertex = v();
  const radiusAt = t => 0.008 + 0.016 * Math.sin(Math.PI * t) ** 0.8;
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const center = centerline.getPointAt(t);
    const radius = radiusAt(t);
    for (let side = 0; side <= sides; side++) {
      const index = i * (sides + 1) + side;
      vertex.fromBufferAttribute(positions, index).sub(center).multiplyScalar(radius).add(center);
      positions.setXYZ(index, vertex.x, vertex.y, vertex.z);
    }
  }
  tubeGeo.computeVertexNormals();
  mesh(gut, tubeGeo, digestive);
  const ringAxis = v(0, 0, 1);
  for (let i = 0; i < 8; i++) {
    const t = 0.18 + i * 0.091;
    const { x, y, z } = centerline.getPointAt(t);
    const ring = mesh(gut, new T.TorusGeometry(radiusAt(t), 0.0035, 6, 22), rings, x, y, z);
    ring.quaternion.setFromUnitVectors(ringAxis, centerline.getTangentAt(t));
  }

  const tubules = group(parent);
  const paleTubule = proteinMaterial('#e6e4ac', { roughness: 0.46, emissive: '#747741', emissiveIntensity: 0.32 });
  for (const [i, length] of [0.14, 0.18, 0.21].entries()) {
    const z = (i - 1) * 0.026;
    tube(tubules, paleTubule, [v(-0.105, 0, -0.006), v(-0.07, 0.008, z), v(-0.027, -0.002, z - 0.008),
      v(length - 0.15, 0.011, z + 0.008), v(length - 0.11, 0, z)], 0.008, false, 21, 8);
  }
  return { gut, tubules };
}
