// Navegação: grade de 25 cm feita com a geometria real. Cada célula tem um custo:
//   1 livre · 6 rente a um objeto (passa se não houver outro jeito) · 90 ocupada (só para entrar e sair de assentos)
import { fencePath } from '../data/fence-shapes.js';
const LIVRE = 1, RENTE = 6, CHEIO = 90, BLOQUEADO = 255;

export class Nav {
  /** Área de larg × prof metros, centrada em (cx, cz) */
  constructor(larg, prof, cx = 0, cz = 0, n = 4) { this.n = n; this.x0 = cx - larg / 2; this.z0 = cz - prof / 2; this.w = Math.ceil(larg * n); this.h = Math.ceil(prof * n); this.c = new Uint8Array(this.w * this.h).fill(LIVRE); this.g = new Float32Array(this.w * this.h); this.de = new Int32Array(this.w * this.h); this.gates = []; }
  i(x, z) { const a = Math.floor((x - this.x0) * this.n), b = Math.floor((z - this.z0) * this.n); return a < 0 || b < 0 || a >= this.w || b >= this.h ? -1 : b * this.w + a; }
  custo(x, z) { const i = this.i(x, z); return i < 0 ? CHEIO : this.c[i]; }
  centro(i) { return [this.x0 + (i % this.w + .5) / this.n, this.z0 + (Math.floor(i / this.w) + .5) / this.n]; }
  /** Marca como ocupado o que houver de buf entre 9 cm e 1,45 m de altura, a partir do índice ini */
  rasterizar(buf, ini = 0) {
    const P = buf.p, I = buf.i, passo = .11, x1 = this.x0 + this.w / this.n, z1 = this.z0 + this.h / this.n;
    for (let t = ini; t < I.length; t += 3) {
      const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3, ay = P[a + 1], by = P[b + 1], cy = P[c + 1]; if (Math.max(ay, by, cy) < .09 || Math.min(ay, by, cy) > 1.45) continue;
      const ax = P[a], az = P[a + 2], ux = P[b] - ax, uy = by - ay, uz = P[b + 2] - az, vx = P[c] - ax, vy = cy - ay, vz = P[c + 2] - az; if (Math.max(ax, ax + ux, ax + vx) < this.x0 || Math.min(ax, ax + ux, ax + vx) > x1 || Math.max(az, az + uz, az + vz) < this.z0 || Math.min(az, az + uz, az + vz) > z1) continue;
      const k = Math.max(1, Math.ceil(Math.max(Math.hypot(ux, uy, uz), Math.hypot(vx, vy, vz), Math.hypot(ux - vx, uy - vy, uz - vz)) / passo)); for (let i = 0; i <= k; i++) for (let j = 0; j <= k - i; j++) { const p = i / k, q = j / k, y = ay + uy * p + vy * q; if (y < .09 || y > 1.45) continue; const n = this.i(ax + ux * p + vx * q, az + uz * p + vz * q); if (n >= 0 && this.c[n] < BLOQUEADO) this.c[n] = CHEIO; }
    } return this;
  }
  caixa(x, z, rx, rz) { for (let a = x - rx; a <= x + rx + .01; a += .12) for (let b = z - rz; b <= z + rz + .01; b += .12) { const i = this.i(a, b); if (i >= 0) this.c[i] = CHEIO; } return this; }
  bloquear(x,z,rx,rz) {
    for(let i=0;i<this.c.length;i++){
      const [a,b]=this.centro(i);
      if(Math.abs(a-x)<=rx+.13 && Math.abs(b-z)<=rz+.13)this.c[i]=BLOQUEADO;
    }
    return this;
  }
  barreira(x,z,rot,type='barreira',paths=null) {
    for(const path of paths||[fencePath(type,rot)])for(let i=1;i<path.length;i++){
      const [a,b]=path[i-1],[c,d]=path[i];
      this.bloquear(x+(a+c)/2,z+(b+d)/2,Math.max(.045,Math.abs(a-c)/2),Math.max(.045,Math.abs(b-d)/2));
    }
    return this;
  }
  catraca(x,z,rot) {
    const angle=-rot*Math.PI/2,ux=Math.cos(angle),uz=-Math.sin(angle),vx=Math.sin(angle),vz=Math.cos(angle);
    const local=(a,b)=>[(a-x)*ux+(b-z)*uz,(a-x)*vx+(b-z)*vz];
    for(let i=0;i<this.c.length;i++){
      const [a,b]=this.centro(i),[l,t]=local(a,b);
      if(Math.abs(l)>.26&&Math.abs(l)<=.53&&Math.abs(t)<=.48)this.c[i]=BLOQUEADO;
    }
    this.gates.push({x,z,ux,uz,vx,vz,local});return this;
  }
  /** Folga para o corpo: as vizinhas de uma célula ocupada ficam caras */
  folga() { const { c, w, h } = this, f = new Uint8Array(c); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (c[y * w + x] < CHEIO) continue; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b; if (X >= 0 && Y >= 0 && X < w && Y < h && f[Y * w + X] === LIVRE) f[Y * w + X] = RENTE; } } for (let x = 0; x < w; x++) for (const y of [0, h - 1]) if (f[y * w + x] === LIVRE) f[y * w + x] = RENTE; for (let y = 0; y < h; y++) for (const x of [0, w - 1]) if (f[y * w + x] === LIVRE) f[y * w + x] = RENTE; this.c = f; return this; }
  /** Ponto livre mais próximo; evitar(x, z) = true descarta o ponto */
  perto(x, z, evitar) { const a = Math.max(0, Math.min(this.w - 1, Math.floor((x - this.x0) * this.n))), b = Math.max(0, Math.min(this.h - 1, Math.floor((z - this.z0) * this.n))); for (const teto of [LIVRE, RENTE]) for (let r = 0; r < Math.max(this.w, this.h); r++) { let m = null, md = 1e9; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const X = a + i, Y = b + j; if (X < 0 || Y < 0 || X >= this.w || Y >= this.h || this.c[Y * this.w + X] > teto) continue; const p = this.centro(Y * this.w + X), d = Math.hypot(p[0] - x, p[1] - z); if (d < md && !evitar?.(p[0], p[1])) { md = d; m = p; } } if (m) return m; } return [x, z]; }
  /** Faixa de caminhada ao longo de x: o z mais próximo do desejado que esteja livre, com antecedência para desviar */
  faixa(z) { const w = this.w, q = new Float32Array(w), r = new Float32Array(w); for (let x = 0; x < w; x++) { let m = 1e9; q[x] = z; for (let y = 0; y < this.h; y++) { const p = this.centro(y * w + x)[1], d = Math.abs(p - z) + (this.c[y * w + x] >= CHEIO ? 50 : this.c[y * w + x] > 1 && y > 0 && y < this.h - 1 ? 2 : 0); if (d < m) { m = d; q[x] = p; } } if (Math.abs(q[x] - z) < .2) q[x] = z; } for (let x = 0; x < w; x++) { r[x] = q[x]; for (let k = -3; k <= 3; k++) { const v = q[Math.max(0, Math.min(w - 1, x + k))]; if (Math.abs(v - z) > Math.abs(r[x] - z)) r[x] = v; } } return x => r[Math.max(0, Math.min(w - 1, Math.floor((x - this.x0) * this.n)))]; }
  visada(a, b) { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.ceil(d / .1); for (let i = 1; i < k; i++) if (this.custo(a[0] + (b[0] - a[0]) * i / k, a[1] + (b[1] - a[1]) * i / k) !== LIVRE) return false; return true; }
  /** A*: devolve { pts, sai, entra }. sai e entra dizem se as pontas estão dentro de um objeto (assento) */
  rota(ax,az,bx,bz) {
    const choices=[];
    for(const gate of this.gates){
      const [axl,azl]=gate.local(ax,az),[bxl,bzl]=gate.local(bx,bz);
      if(azl*bzl>=0||Math.abs(azl)<.45||Math.abs(bzl)<.45)continue;
      const cross=axl+(bxl-axl)*(-azl)/(bzl-azl);
      if(Math.abs(cross)>1.35)continue;
      const sign=Math.sign(azl),near=[gate.x+gate.vx*.63*sign,gate.z+gate.vz*.63*sign],far=[gate.x-gate.vx*.63*sign,gate.z-gate.vz*.63*sign];
      if(this.custo(...near)>=CHEIO||this.custo(...far)>=CHEIO)continue;
      choices.push({near,far,gate,dist:Math.abs(cross)});
    }
    for(const {near,far,gate} of choices.sort((a,b)=>a.dist-b.dist)){
      const before=this.rotaBase(ax,az,...near),after=this.rotaBase(...far,bx,bz);
      if(before.blocked||after.blocked||!this.passoLivre(near,far))continue;
      return {pts:[...before.pts,[gate.x,gate.z],far,...after.pts],sai:before.sai,entra:after.entra,blocked:false};
    }
    return this.rotaBase(ax,az,bx,bz);
  }
  passoLivre(a,b){
    const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.05));
    for(let i=1;i<=n;i++)if(this.custo(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n)>=CHEIO)return false;
    return true;
  }
  rotaBase(ax, az, bx, bz) {
    const { w, h, c, g, de } = this, s = Math.max(0, this.i(Math.max(this.x0 + .01, Math.min(this.x0 + w / this.n - .01, ax)), Math.max(this.z0 + .01, Math.min(this.z0 + h / this.n - .01, az)))), f = Math.max(0, this.i(Math.max(this.x0 + .01, Math.min(this.x0 + w / this.n - .01, bx)), Math.max(this.z0 + .01, Math.min(this.z0 + h / this.n - .01, bz)))), fx = f % w, fy = Math.floor(f / w); if(c[s]===BLOQUEADO||c[f]===BLOQUEADO)return {pts:[],sai:false,entra:false,blocked:true}; if (s === f) return { pts: [[bx, bz]], sai: false, entra: c[f] === CHEIO };
    g.fill(Infinity); g[s] = 0; de[s] = -1; const H = [s], F = [0], sobe = (i, k) => { let p = H.length; H.push(i); F.push(k); while (p > 0) { const q = (p - 1) >> 1; if (F[q] <= k) break; H[p] = H[q]; F[p] = F[q]; p = q; } H[p] = i; F[p] = k; }, tira = () => { const r = H[0], i = H.pop(), k = F.pop(); if (H.length) { let p = 0; for (;;) { let q = 2 * p + 1; if (q >= H.length) break; if (q + 1 < H.length && F[q + 1] < F[q]) q++; if (F[q] >= k) break; H[p] = H[q]; F[p] = F[q]; p = q; } H[p] = i; F[p] = k; } return r; };
    while (H.length) { const fi = F[0], i = tira(); if (i === f) break; const x = i % w, y = (i - x) / w, ho = Math.max(Math.abs(x - fx), Math.abs(y - fy)) + .414 * Math.min(Math.abs(x - fx), Math.abs(y - fy)); if (fi > g[i] + ho + 1e-3) continue;
      for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { if (!a && !b) continue; const X = x + a, Y = y + b; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const j = Y * w + X; let k = c[j]; if(k===BLOQUEADO||(a&&b&&(c[y*w+X]===BLOQUEADO||c[Y*w+x]===BLOQUEADO)))continue; if (a && b) k = Math.max(k, c[y * w + X], c[Y * w + x]) * 1.414; const n = g[i] + k; if (n < g[j] - 1e-4) { g[j] = n; de[j] = i; const dx = Math.abs(X - fx), dy = Math.abs(Y - fy); sobe(j, n + Math.max(dx, dy) + .414 * Math.min(dx, dy)); } } }
    if(!Number.isFinite(g[f]))return {pts:[],sai:false,entra:false,blocked:true};
    const cel = []; for (let i = f; i >= 0; i = de[i]) { cel.push(i); if (cel.length > w * h) break; } cel.reverse(); let i0 = 0, i1 = cel.length - 1; while (i0 < i1 && c[cel[i0]] === CHEIO) i0++; while (i1 > i0 && c[cel[i1]] === CHEIO) i1--;
    const meio = cel.slice(i0, i1 + 1).map(i => this.centro(i)), sai = i0 > 0, entra = i1 < cel.length - 1; if (!sai) meio[0] = [ax, az]; if (!entra && this.custo(bx, bz) !== CHEIO) meio[meio.length - 1] = [bx, bz];
    const pts = []; let i = 0; while (i < meio.length - 1) { let j = Math.min(meio.length - 1, i + 60); while (j > i + 1 && !this.visada(meio[i], meio[j])) j--; pts.push(meio[j]); i = j; } if (!pts.length || sai) pts.unshift(meio[0]); return { pts, sai, entra };
  }
}
