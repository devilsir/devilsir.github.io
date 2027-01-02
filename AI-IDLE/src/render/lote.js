// Construtor de geometria em lote: primitivas chanfradas com UV em metros, fundidas em poucos buffers.
//   op = opaco · vd = vidro · fo = dupla face (folhas) · tl = telas · fl = folhagem recortada (flora.js)
// Truque dos chanfros: os vértices ficam só nas faces, com normais planas; as faixas entre elas interpolam
// as normais e criam cantos arredondados que pegam luz, com 44 triângulos por caixa.
import * as THREE from 'three';
import { CAMADA, ESCALA, TELAS } from './texturas.js';

const cores = new Map(), cor = c => { let k = cores.get(c); if (!k) { const q = new THREE.Color(c); cores.set(c, k = [q.r, q.g, q.b]); } return k; };
const novo = () => ({ p: [], n: [], u: [], c: [], s: [], i: [], b: [] });
const V = new THREE.Vector3(), N = new THREE.Vector3(), E = new THREE.Euler(), Q = new THREE.Quaternion(), UM = new THREE.Vector3(1, 1, 1);
const eixos = [[1, 2], [2, 0], [0, 1]];

const pruneFaces=(B,start)=>{let j=start;for(let i=start;i<B.i.length;i+=3){const a=B.i[i]*3,b=B.i[i+1]*3,c=B.i[i+2]*3,p=B.p,ax=p[b]-p[a],ay=p[b+1]-p[a+1],az=p[b+2]-p[a+2],bx=p[c]-p[a],by=p[c+1]-p[a+1],bz=p[c+2]-p[a+2],x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx;if(x*x+y*y+z*z>=1e-18){B.i[j++]=B.i[i];B.i[j++]=B.i[i+1];B.i[j++]=B.i[i+2];}}B.i.length=j;};
export class Lote {
  constructor() { this.buf = { op: novo(), vd: novo(), fo: novo(), tl: novo(), fl: novo() }; this.M = new THREE.Matrix4(); this.pilha = []; this.L = new THREE.Matrix4(); this.T = new THREE.Matrix4(); this.NM = new THREE.Matrix3(); this.osso = -1; this.reset(); }
  reset() { this.keyContacts=[];this.min = new THREE.Vector3(1e9, 1e9, 1e9); this.max = new THREE.Vector3(-1e9, -1e9, -1e9); }
  /** Empilha uma transformação: posição e rotação em Y (ou Euler completo) */
  em(x, y, z, ry = 0, rx = 0, rz = 0, f, esc = 1) { this.pilha.push(this.M.clone()); this.M.multiply(this.T.compose(V.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), UM.clone().multiplyScalar(esc))); f(this); this.M.copy(this.pilha.pop()); return this; }
  _pre(x, y, z, o) { this.L.compose(V.set(x, y, z), Q.setFromEuler(E.set(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ')), UM).premultiply(this.M); this.NM.getNormalMatrix(this.L); }
  _v(B, m, x, y, z, nx, ny, nz, u, v) {
    V.set(x, y, z).applyMatrix4(this.L); N.set(nx, ny, nz).applyMatrix3(this.NM).normalize(); this.min.min(V); this.max.max(V);
    const c = cor(m.c), i = B.p.length / 3, k = m.k || 1; B.p.push(V.x, V.y, V.z); B.n.push(N.x, N.y, N.z); B.u.push(u, v); B.c.push(c[0] * k, c[1] * k, c[2] * k); B.s.push(m.m || 0, m.r ?? .7, m.t ?? CAMADA[m.l || 'liso'], m.e || 0); if (this.osso >= 0) B.b.push(this.osso, 0, 0, 0); return i;
  }
  /** Caixa apoiada em y (como no resto do jogo). o: b = chanfro, rx/ry/rz = rotação em torno do centro */
  caixa(w, h, d, m, x = 0, y = 0, z = 0, o = {}) {
    const B = this.buf[m.q || 'op'], H = [w / 2, h / 2, d / 2], b = Math.max(0,Math.min(o.b ?? .018,Math.min(w,h,d)*((o.b==null)?.28:.49))), es = ESCALA[CAMADA[m.l || 'liso']], id = [[], [], []]; this._pre(x, y + h / 2, z, o);
    let ox = (x * 7.3 + z * 3.1) % 1, oy = (z * 5.7 + y * 2.3) % 1; if (o.fixo) oy = H[1] / es + o.fixo[1] / 4; // fachada alinhada ao chão e às quinas
    for (let a = 0; a < 3; a++) for (let q = 0; q < 8; q++) { const s = [q & 1 ? 1 : -1, q & 2 ? 1 : -1, q & 4 ? 1 : -1], P = s.map((k, i) => k * (H[i] - (i === a ? 0 : b))), n = [0, 0, 0]; n[a] = s[a]; if (o.fixo) ox = H[a === 0 ? 2 : 0] / es + o.fixo[0] / 6; const uv = a === 0 ? [P[2], P[1]] : a === 1 ? [P[0], P[2]] : [P[0], P[1]]; id[a][q] = this._v(B, m, ...P, ...n, (m.gira ? uv[1] : uv[0]) / es + ox, (m.gira ? uv[0] : uv[1]) / es + oy); }
    const tri = (i, j, k) => { const p = B.p, n = B.n, ax = p[j * 3] - p[i * 3], ay = p[j * 3 + 1] - p[i * 3 + 1], az = p[j * 3 + 2] - p[i * 3 + 2], bx = p[k * 3] - p[i * 3], by = p[k * 3 + 1] - p[i * 3 + 1], bz = p[k * 3 + 2] - p[i * 3 + 2]; const s = (ay * bz - az * by) * (n[i * 3] + n[j * 3] + n[k * 3]) + (az * bx - ax * bz) * (n[i * 3 + 1] + n[j * 3 + 1] + n[k * 3 + 1]) + (ax * by - ay * bx) * (n[i * 3 + 2] + n[j * 3 + 2] + n[k * 3 + 2]); s >= 0 ? B.i.push(i, j, k) : B.i.push(i, k, j); };
    const quad = (i, j, k, l) => { tri(i, j, k); tri(i, k, l); };
    for (let a = 0; a < 3; a++) { const [e, f] = eixos[a], A = 1 << a, F = 1 << e, G = 1 << f; for (const s of [0, A]) quad(id[a][s], id[a][s | F], id[a][s | F | G], id[a][s | G]); if (b > 0) for (const s of [0, F]) for (const t of [0, G]) quad(id[e][s | t], id[e][s | t | A], id[f][s | t | A], id[f][s | t]); }
    if (b > 0) for (let q = 0; q < 8; q++) tri(id[0][q], id[1][q], id[2][q]); return this;
  }
  /** Tronco de cone com bordas chanfradas: r1 = raio do topo, r2 = raio da base (ordem do Three.js) */
  cil(r1, r2, h, m, x = 0, y = 0, z = 0, seg = 14, o = {}) {
    const B = this.buf[m.q || 'op'], b = o.b ?? Math.min(.014, h * .2, Math.max(r1, r2) * .25), es = ESCALA[CAMADA[m.l || 'liso']], t = Math.hypot(h, r2 - r1), ny = (r2 - r1) / t, nr = h / t, H = h / 2; this._pre(x, y + H, z, o);
    if(m.l?.startsWith('furniture')){
      const bevel=Math.max(0,Math.min(b,h*.45,Math.min(r1,r2)*.85)),rows=bevel>1e-8?[[r2-bevel,-H],[r2,-H+bevel],[r1,H-bevel],[r1-bevel,H]]:[[r2,-H],[r1,H]],arc=Math.max(r1,r2),ids=[];
      const slopes=rows.slice(1).map(([r,y],i)=>new THREE.Vector2(y-rows[i][1],rows[i][0]-r).normalize());
      for(let j=0;j<rows.length;j++){const [r,yy]=rows[j],before=slopes[Math.max(0,j-1)],after=slopes[Math.min(slopes.length-1,j)],n=before.clone().add(after).normalize(),q=[];
        for(let i=0;i<=seg;i++){const a=i/seg*Math.PI*2,c=Math.cos(a),s=Math.sin(a);q.push(this._v(B,m,c*r,yy,s*r,c*n.x,n.y,s*n.x,a*arc/es,yy/es));}ids.push(q);
      }
      for(let j=0;j<ids.length-1;j++)for(let i=0;i<seg;i++)B.i.push(ids[j][i],ids[j+1][i],ids[j+1][i+1],ids[j][i],ids[j+1][i+1],ids[j][i+1]);
      for(const [j,sign] of [[0,-1],[rows.length-1,1]]){const [r,yy]=rows[j],center=this._v(B,m,0,yy,0,0,sign,0,0,0),ring=[];
        for(let i=0;i<=seg;i++){const a=i/seg*Math.PI*2,x=Math.cos(a)*r,z=Math.sin(a)*r;ring.push(this._v(B,m,x,yy,z,0,sign,0,x/es,z/es));}
        for(let i=0;i<seg;i++)sign>0?B.i.push(center,ring[i+1],ring[i]):B.i.push(center,ring[i],ring[i+1]);
      }return this;
    }
    const start=B.i.length,A = [[Math.max(0, r2 - b), -H, 0, -1], [r2, -H + b, nr, ny], [r1, H - b, nr, ny], [Math.max(0, r1 - b), H, 0, 1]], id = [];
    for (const [r, yy, n, k] of A) { const l = []; for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); l.push(this._v(B, m, c * r, yy, s * r, c * n, k, s * n, n ? a * Math.max(r1, r2) / es : c * r / es, n ? yy / es : s * r / es)); } id.push(l); }
    for (let j = 0; j < 3; j++) for (let i = 0; i < seg; i++) B.i.push(id[j][i], id[j + 1][i], id[j + 1][i + 1], id[j][i], id[j + 1][i + 1], id[j][i + 1]);
    for (const [l, yy, k] of [[id[0], -H, -1], [id[3], H, 1]]) { const c = this._v(B, m, 0, yy, 0, 0, k, 0, 0, 0); for (let i = 0; i < seg; i++) k > 0 ? B.i.push(c, l[i + 1], l[i]) : B.i.push(c, l[i], l[i + 1]); } pruneFaces(B,start);return this;
  }
  /** Elipsoide (ou parte dele). o: sx, sy, sz, t0/t1 = faixa vertical 0..1, ruido = irregularidade orgânica */
  esf(r, m, x = 0, y = 0, z = 0, o = {}) {
    const B = this.buf[m.q || 'op'], a = o.seg || 12, b = o.pil || Math.ceil(a * .7), sx = o.sx || 1, sy = o.sy || 1, sz = o.sz || 1, t0 = o.t0 || 0, t1 = o.t1 ?? 1, es = ESCALA[CAMADA[m.l || 'liso']], k = o.ruido || 0; this._pre(x, y, z, o); const id = [];
    for (let j = 0; j <= b; j++) { const p = (t0 + (t1 - t0) * j / b) * Math.PI, l = []; for (let i = 0; i <= a; i++) { const t = i / a * Math.PI * 2, X = Math.sin(p) * Math.cos(t), Y = Math.cos(p), Z = Math.sin(p) * Math.sin(t), q = r * (1 + k * Math.sin(X * 5 + x * 9) * Math.cos(Z * 5 + z * 7) + k * .6 * Math.sin(Y * 7 + x * 3)); l.push(this._v(B, m, X * q * sx, Y * q * sy, Z * q * sz, X / sx, Y / sy, Z / sz, t * r / es, p * r / es)); } id.push(l); }
    for (let j = 0; j < b; j++) for (let i = 0; i < a; i++){if(j!==0||t0!==0)B.i.push(id[j][i],id[j][i+1],id[j+1][i+1]);if(j!==b-1||t1!==1)B.i.push(id[j][i],id[j+1][i+1],id[j+1][i]);}return this;
  }
  /** Pele entre anéis elípticos [y, raioX, raioZ, deslocX, deslocZ]: torso, membros, vasos */
  loft(an, m, x = 0, y = 0, z = 0, seg = 10, o = {}) {
    const B = this.buf[m.q || 'op'], es = ESCALA[CAMADA[m.l || 'liso']], id = []; this._pre(x, y, z, o);
    an.forEach(([Y, a, b, dx = 0, dz = 0], j) => { const A = an[Math.max(0, j - 1)], C = an[Math.min(an.length - 1, j + 1)], dy = C[0] - A[0] || 1e-3, k = -((C[1] + C[2]) - (A[1] + A[2])) / 2 / dy, l = []; for (let i = 0; i <= seg; i++) { const t = i / seg * Math.PI * 2, c = Math.cos(t), s = Math.sin(t); l.push(this._v(B, m, c * a + dx, Y, s * b + dz, c * b, k * Math.max(a, b), s * a, t * (a + b) / 2 / es, Y / es)); } id.push(l); });
    const sobe = an.at(-1)[0] > an[0][0]; for (let j = 0; j < an.length - 1; j++) for (let i = 0; i < seg; i++) sobe ? B.i.push(id[j][i], id[j + 1][i], id[j + 1][i + 1], id[j][i], id[j + 1][i + 1], id[j][i + 1]) : B.i.push(id[j][i], id[j + 1][i + 1], id[j + 1][i], id[j][i], id[j][i + 1], id[j + 1][i + 1]);
    if (o.tampa !== false) for (const [j, k] of [[0, sobe ? -1 : 1], [an.length - 1, sobe ? 1 : -1]]) { const [Y, , , dx = 0, dz = 0] = an[j], c = this._v(B, m, dx, Y, dz, 0, k, 0, 0, 0); for (let i = 0; i < seg; i++) k > 0 ? B.i.push(c, id[j][i + 1], id[j][i]) : B.i.push(c, id[j][i], id[j][i + 1]); } return this;
  }
  toro(r, t, m, x = 0, y = 0, z = 0, o = {}) { return this.geo(new THREE.TorusGeometry(r, t, o.s1 || 8, o.s2 || 20, o.arco || Math.PI * 2), m, x, y, z, o); }
  /** Tubo por uma lista de pontos, com cantos suavizados */
  tubo(pts, r, m, o = {}) { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'catmullrom', o.tensao ?? .15); return this.geo(new THREE.TubeGeometry(c, o.n || pts.length * 5, r, o.seg || 6), m); }
  geo(g, m, x = 0, y = 0, z = 0, o = {}) {
    const B = this.buf[m.q || 'op'], es = ESCALA[CAMADA[m.l || 'liso']], P = g.attributes.position, NN = g.attributes.normal, T = g.attributes.uv, i0 = B.p.length / 3; this._pre(x, y, z, o); const k = o.uv || .5;
    for (let i = 0; i < P.count; i++) this._v(B, m, P.getX(i), P.getY(i), P.getZ(i), NN.getX(i), NN.getY(i), NN.getZ(i), T ? T.getX(i) * k / es : 0, T ? T.getY(i) * k / es : 0);
    const start=B.i.length;if (g.index) for (const i of g.index.array) B.i.push(i0 + i); else for (let i = 0; i < P.count; i++) B.i.push(i0 + i); if(g.type==='LatheGeometry'||o.prune)pruneFaces(B,start);g.dispose(); return this;
  }
  /** Plano horizontal (chão), com UV em metros do mundo */
  chao(x0, z0, x1, z1, y, m) { const B = this.buf[m.q || 'op'], es = ESCALA[CAMADA[m.l || 'liso']]; this.L.copy(this.M); this.NM.getNormalMatrix(this.L); const q = [[x0, z0], [x0, z1], [x1, z1], [x1, z0]].map(([x, z]) => this._v(B, m, x, y, z, 0, 1, 0, (m.gira ? z : x) / es, (m.gira ? x : z) / es)); B.i.push(q[0], q[1], q[2], q[0], q[2], q[3]); return this; }
  quad(w, h, m, x, y, z, o = {}) { const B = this.buf[m.q || 'op'], es = ESCALA[CAMADA[m.l || 'liso']], k = o.uv; this._pre(x, y, z, o); const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => this._v(B, m, a * w / 2, b * h / 2, 0, 0, 0, 1, k ? (a + 1) / 2 * k[0] : a * w / 2 / es, k ? (b + 1) / 2 * k[1] : b * h / 2 / es)); B.i.push(q[0], q[1], q[2], q[0], q[2], q[3]); return this; }
  /** Tela com moldura. y = centro. A emissão guarda uma semente para variar a rolagem */
  tela(w, h, tipo, x, y, z, ry = 0, rx = 0, moldura = true) {
    if (moldura) this.em(x, y, z, ry, rx, 0, k => k.caixa(w + .035, h + .035, .028, { c: 0x12151b, m: .4, r: .38,l:'furniturePolymer' }, 0, -h / 2 - .0175, -.0165, { b: .008 }));
    const s = Math.abs(Math.sin(x * 12.9 + z * 78.2 + this.M.elements[12] * 3.7)); return this.quad(w, h, { c: 0xffffff, t: TELAS[tipo], e: s, q: 'tl' }, x, y, z, { ry, rx, uv: [1, 1] });
  }
  /** Converte os buffers em geometrias prontas */
  geometria(k) {
    const B = this.buf[k]; if (!B.i.length) return null; const g = new THREE.BufferGeometry(), A = (n, d, s) => g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(d), s)); A('position', B.p, 3); A('normal', B.n, 3); A('uv', B.u, 2); A('color', B.c, 3); A('aSurf', B.s, 4);
    if (B.b.length) { g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint16Array(B.b), 4)); const w = new Float32Array(B.b.length); for (let i = 0; i < w.length; i += 4) w[i] = 1; g.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4)); }
    g.setIndex(new THREE.BufferAttribute(B.p.length / 3 > 65535 ? new Uint32Array(B.i) : new Uint16Array(B.i), 1)); return g;
  }
  /** Adiciona as malhas a um grupo. sombra: 0 nenhuma, 1 recebe, 2 projeta e recebe · ordem: desenha da frente para trás
   *  (móveis, piso, paredes, rua) para o teste de profundidade descartar o que fica coberto · ext: material leve de exterior */
  malhas(R, pai, sombra = 2, ordem = 0, ext = false) {
    const r = {}; for (const k of ['op', 'fo', 'fl', 'tl', 'vd']) { const g = this.geometria(k); if (!g) continue; const m = new THREE.Mesh(g, { op: ext ? R.ext : R.op, fo: ext ? R.extFolha : R.folha, vd: R.vd, tl: R.tl, fl: R.copa }[k]); m.renderOrder = ordem; m.receiveShadow = sombra > 0 && k !== 'tl' && k !== 'fl'; m.castShadow = sombra > 1 && k !== 'vd' && k !== 'tl' && k !== 'fl'; m.raycast = () => {}; if (k === 'vd') m.renderOrder = 3; pai.add(m); r[k] = m; } return r;
  }
}
