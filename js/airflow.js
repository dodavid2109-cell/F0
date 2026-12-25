// The air itself. No drawing here, so it can run in a background worker and leave the page smooth.
// 1. The car is stamped into a fine grid, with part-filled cells. 2. The air is solved so it slides around every surface.
// 3. Each wing gets the circulation that makes its downforce, and sheds a vortex from its tip that the solved air carries away.
// 4. Wheels, body and wings leave slow, stirred air behind them. Speed gives pressure (Bernoulli).
// Units: metres, and speed 1 = the car's own speed. The air moves towards -z. Half a car is solved, and the other half mirrors it.
export const H = .05, NX = 32, NY = 34, NZ = 174, Z0 = -5.1, N = NX * NY * NZ, SY = NX, SZ = NX * NY;
const FX = NX * 2, FY = NY * 2, FZ = NZ * 2, h = H / 2, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), sm = (a, b, t) => { t = clamp((t - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const PTS = 200; // points in each drawn line

// speed added by the shed vortices at a point. L: [{ g: strength, r: core size, x, y: arrays by slice, z: start, fade }]
export function swirl(L, x, y, z, o) {
  o[0] = o[1] = 0; const f = clamp((z - Z0) / H - .5, 0, NZ - 1.001), k = f | 0, t = f - k;
  for (const v of L) {
    if (z > v.z + .12) continue; const on = sm(-.12, .30, v.z - z) * Math.exp(-Math.max(0, v.z - z) / v.life) * v.g / 6.283; if (Math.abs(on) < 1e-5) continue;
    const cx = v.x[k] + (v.x[k + 1] - v.x[k]) * t, cy = v.y[k] + (v.y[k + 1] - v.y[k]) * t, r2 = v.r * v.r * (1 + Math.max(0, v.z - z) * .35);
    for (let m = 0; m < 4; m++) { const s = m & 1 ? -1 : 1, q = m & 2 ? -1 : 1, dx = x - s * cx, dy = y - q * cy, w = on * s * q / (dx * dx + dy * dy + r2); o[0] += dy * w; o[1] -= dx * w; } // itself, its mirror, and both reflected in the ground
  }
  return o;
}
const sw = [0, 0];
// the full speed of the air at a point, read from a solved field
export function airAt(F, x, y, z, o) {
  const m = x < 0 ? -1 : 1, a = clamp(x * m / H - .5, 0, NX - 1.001), b = clamp(y / H - .5, 0, NY - 1.001), c = clamp((z - Z0) / H - .5, 0, NZ - 1.001), i = a | 0, j = b | 0, k = c | 0, u = a - i, v = b - j, w = c - k, n = i + SY * j + SZ * k, V = F.v;
  const c00 = (1 - u) * (1 - v), c10 = u * (1 - v), c01 = (1 - u) * v, c11 = u * v;
  for (let q = 0; q < 4; q++) { const g = p => { p = p * 4 + q; return V[p] * c00 + V[p + 4] * c10 + V[p + SY * 4] * c01 + V[p + SY * 4 + 4] * c11; }; o[q] = g(n) * (1 - w) + g(n + SZ) * w; }
  if (x * m < H / 2) o[0] *= x * m / (H / 2); swirl(F.L, x * m, y, z, sw); o[0] = (o[0] + sw[0]) * m; o[1] += sw[1]; if (y < H / 2) o[1] *= Math.max(0, y / (H / 2)); return o; // o[3] is how stirred the air is
}
const A = [0, 0, 0, 0], B = [0, 0, 0, 0];
// follow the air from a point. even: equal distance between points (lines), else equal time (smoke). Writes x, y, z, travel time and speed, stir
export function trace(F, x, y, z, n, step, P, D, at, even) {
  let t = 0, live = 1;
  for (let i = 0; i < n; i++) {
    airAt(F, x, y, z, A); const s = Math.hypot(A[0], A[1], A[2]), p = (at + i) * 4, d = (at + i) * 2; P[p] = x; P[p + 1] = y; P[p + 2] = z; P[p + 3] = t; D[d] = live ? s : -1; D[d + 1] = A[3];
    if (!live) continue; if (s < .03 || z < Z0 + .1) { live = 0; continue; }
    const e = even ? step / Math.max(.12, s) : step, sub = even ? 2 : 1, dt = e / sub;
    for (let q = 0; q < sub; q++) { if (q) airAt(F, x, y, z, A); airAt(F, x + A[0] * dt / 2, y + A[1] * dt / 2, z + A[2] * dt / 2, B); x += B[0] * dt; y = Math.max(.012, y + B[1] * dt); z += B[2] * dt; }
    t += e;
  }
}

export class Flow {
  constructor() {
    this.fine = new Uint8Array(FX * FY * FZ); this.stack = new Int32Array(FX * FY * FZ); this.open = new Float32Array(N); this.wx = new Float32Array(N); this.wy = new Float32Array(N); this.wz = new Float32Array(N); this.inv = new Float32Array(N); this.rhs = new Float32Array(N); this.ux = new Float32Array(N); this.uy = new Float32Array(N); this.uz = new Float32Array(N);
    this.p0 = new Float32Array(N); for (let k = 0; k < NZ; k++) this.p0.fill(-k, k * SZ, (k + 1) * SZ); this.p1 = this.p0.slice(); this.first = true;
  }
  // parts: [{ p, i, o: [x, y, z], r: tilt }] triangles; wheels: [{ x, y, z, w }]
  mark(parts, wheels, body) {
    const S = this.fine.fill(0), cb = Math.cos(body[1]), sb = Math.sin(body[1]);
    for (const g of parts) {
      const P = g.p, I = g.i, c = Math.cos(g.r), s = Math.sin(g.r), n = P.length / 3, Q = new Float32Array(P.length);
      for (let v = 0; v < n; v++) { const x = P[v * 3], y0 = P[v * 3 + 1], z0 = P[v * 3 + 2], y1 = y0 * c - z0 * s + g.o[1], z1 = y0 * s + z0 * c + g.o[2]; Q[v * 3] = Math.abs(x + g.o[0]) / h; Q[v * 3 + 1] = (y1 * cb - z1 * sb + body[0]) / h; Q[v * 3 + 2] = (y1 * sb + z1 * cb - Z0) / h; }
      for (let t = 0; t < I.length; t += 3) {
        const a = I[t] * 3, b = I[t + 1] * 3, d = I[t + 2] * 3; if (P[a] < -.02 && P[b] < -.02 && P[d] < -.02) continue;
        const ax = Q[a], ay = Q[a + 1], az = Q[a + 2], bx = Q[b] - ax, by = Q[b + 1] - ay, bz = Q[b + 2] - az, dx = Q[d] - ax, dy = Q[d + 1] - ay, dz = Q[d + 2] - az, m = Math.min(60, Math.ceil(Math.max(Math.abs(bx), Math.abs(by), Math.abs(bz), Math.abs(dx), Math.abs(dy), Math.abs(dz), Math.abs(bx - dx), Math.abs(by - dy), Math.abs(bz - dz)) * 1.2)) || 1;
        for (let u = 0; u <= m; u++) for (let v = 0; v <= m - u; v++) { const q = u / m, w = v / m, x = (ax + bx * q + dx * w) | 0, y = ay + by * q + dy * w, z = (az + bz * q + dz * w) | 0; if (x < FX && y >= 0 && y < FY && z >= 0 && z < FZ) S[x + FX * ((y | 0) + FY * z)] = 1; }
      }
    }
    for (const w of wheels) for (let z = -.36; z <= .36; z += h) for (let y = -.36; y <= .36; y += h) if (y * y + z * z < .355 * .355) for (let x = w.x - w.w; x <= w.x + w.w; x += h) { const i = (x / h) | 0, j = Math.floor((y + w.y) / h), k = Math.floor((z + w.z - Z0) / h); if (i >= 0 && i < FX && j >= 0 && j < FY && k >= 0 && k < FZ) S[i + FX * (j + FY * k)] = 1; }
    // anything the outside air cannot reach is inside the car
    const K = this.stack; let top = 0; const go = c => { if (!S[c]) { S[c] = 2; K[top++] = c; } }, FS = FX * FY; go(FX - 1 + FX * (FY - 1));
    while (top) { const c = K[--top], z = (c / FS) | 0, r = c - z * FS, y = (r / FX) | 0, x = r - y * FX; if (x > 0) go(c - 1); if (x < FX - 1) go(c + 1); if (y > 0) go(c - FX); if (y < FY - 1) go(c + FX); if (z > 0) go(c - FS); if (z < FZ - 1) go(c + FS); }
    const O = this.open; for (let k = 0; k < NZ; k++) for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { let n = 0; const b = i * 2 + FX * (j * 2 + FY * k * 2); for (let q = 0; q < 8; q++) if (S[b + (q & 1) + (q & 2 ? FX : 0) + (q & 4 ? FS : 0)] === 2) n++; O[i + SY * j + SZ * k] = n < 2 ? 0 : n / 8; }
    const { wx, wy, wz, inv } = this; for (let k = 0; k < NZ; k++) for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const c = i + SY * j + SZ * k, o = O[c]; wx[c] = i < NX - 1 ? Math.min(o, O[c + 1]) : 0; wy[c] = j < NY - 1 ? Math.min(o, O[c + SY]) : 0; wz[c] = k < NZ - 1 ? Math.min(o, O[c + SZ]) : 0; }
    for (let k = 0; k < NZ; k++) for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const c = i + SY * j + SZ * k, s = wx[c] + wy[c] + wz[c] + (i ? wx[c - 1] : 0) + (j ? wy[c - SY] : 0) + (k ? wz[c - SZ] : 0); inv[c] = s > 1e-6 ? 1 / s : 0; }
  }
  settle(p, it, R) { // every open cell moves to the flow-weighted middle of its neighbours
    const { wx, wy, wz, inv } = this; for (let n = 0; n < it; n++) for (let f = 0; f < 2; f++) for (let k = 1; k < NZ - 1; k++) for (let j = 0; j < NY; j++) { let c = ((j + k + f) & 1) + SY * j + SZ * k; for (const e = SY * (j + 1) + SZ * k; c < e; c += 2) { const v = inv[c]; if (v) p[c] += 1.86 * ((wx[c] * p[c + 1] + (c ? wx[c - 1] * p[c - 1] : 0) + wy[c] * p[c + SY] + (j ? wy[c - SY] * p[c - SY] : 0) + wz[c] * p[c + SZ] + wz[c - SZ] * p[c - SZ] + (R ? R[c] : 0)) * v - p[c]); } }
  }
  speed(p, V, vort) { // from the potential to air speed at the middle of each cell
    const { wx, wy, wz, ux, uy, uz, open } = this; for (let k = 0; k < NZ; k++) for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const c = i + SY * j + SZ * k, q = c * 4; if (!open[c]) { V[q] = V[q + 1] = V[q + 2] = 0; continue; }
      const f = (a, b, d, y) => a + b < .02 ? 0 : (a * (a ? p[c + d] - p[c] : 0) + b * (b ? p[c] - p[c - d] : 0)) / (a + b);
      V[q] = f(wx[c], i ? wx[c - 1] : 0, 1) + (vort ? ux[c] : 0); V[q + 1] = f(wy[c], j ? wy[c - SY] : 0, SY) + (vort ? uy[c] : 0); V[q + 2] = f(wz[c], k ? wz[c - SZ] : 0, SZ) + (vort ? uz[c] : 0);
    }
  }
  spread(V, n) { // lend each wall cell the speed of the air next to it, so reading near a surface stays smooth
    const have = Uint8Array.from(this.open, x => x > 0 ? 1 : 0); for (let r = 0; r < n; r++) { const add = []; for (let k = 1; k < NZ - 1; k++) for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const c = i + SY * j + SZ * k; if (have[c]) continue; let m = 0, a = 0, b = 0, d = 0, e = 0; const t = (o, ok) => { if (ok && have[c + o]) { const q = (c + o) * 4; a += V[q]; b += V[q + 1]; d += V[q + 2]; e += V[q + 3]; m++; } }; t(-1, i > 0); t(1, i < NX - 1); t(-SY, j > 0); t(SY, j < NY - 1); t(-SZ, 1); t(SZ, 1); if (m) add.push(c, a / m, b / m, d / m, e / m); } for (let q = 0; q < add.length; q += 5) { const c = add[q]; have[c] = 1; V.set([add[q + 1], add[q + 2], add[q + 3], add[q + 4]], c * 4); } }
  }
  run({ parts, wheels, body, s, zf, zr, quick }) {
    this.mark(parts, wheels, body); const { ux, uy, uz, rhs, wx, wy, wz, open } = this, V = new Float32Array(N * 4), F = { v: V, L: [] }, it = this.first ? 220 : quick ? 22 : 90;
    this.settle(this.p0, quick && !this.first ? 10 : it); this.speed(this.p0, V, false); this.spread(V, 2);
    // how hard each part works. Too steep and it stalls: less pull, more mess
    const stF = sm(0, 12, s.fwAngle - 15 - s.fwElements * 3.2), stR = sm(0, 14, s.rwAngle - 14 - s.rwElements * 5), gF = .34 * (s.fwAngle / 30 + .25) * (.75 + s.fwElements * .08) * (1 - .6 * stF), gR = .46 * (s.rwAngle / 30 + .18) * (.7 + s.rwElements * .14) * (1 - .6 * stR), low = Math.exp(-(((s.ride - 30) / 26) ** 2)), gD = (.10 + .26 * s.floor) * (.35 + .65 * low);
    const half = s.fwSpan / 2, rake = s.rake * .004, shed = (g, r, x, y, z, life, keep) => { // let go of a vortex, and see where the air takes it
      const X = new Float32Array(NZ).fill(x), Y = new Float32Array(NZ).fill(y); let px = x, py = y, pz = z, k = Math.min(NZ - 1, ((z - Z0) / H - .5) | 0); while (k >= 0) { airAt(F, px, py, pz, A); const vz = Math.min(-.35, A[2]); px = clamp(px + A[0] / -vz * H * .8, .06, 1.5); py = clamp(py + A[1] / -vz * H * .8 + keep * H, .05, 1.55); pz -= H; X[k] = px; Y[k] = py; k--; }
      for (let a = 0; a < 3; a++) for (const Q of [X, Y]) { const t = Q.slice(); for (let i = 2; i < NZ - 2; i++) Q[i] = (t[i - 2] + t[i - 1] + t[i] + t[i + 1] + t[i + 2]) / 5; } return { g, r, x: X, y: Y, z, life };
    };
    const L = [shed(gF * .9, .034, half + .015, .20, zf - .18, 4.5, .05), shed(-gF * .6, .030, .27, .20, zf - .12, 3.2, .02), shed(-gD * .9, .032, .78, .09, .75, 3, .015), shed(gR, .036, .52, s.rwHeight - .02, zr - .16, 6, .10), shed(gD, .05, .42, .22 + rake, -2.05, 5, .08)];
    const o = [0, 0]; for (let k = 0; k < NZ; k++) { const z = Z0 + (k + .5) * H; for (let j = 0; j < NY; j++) { const y = (j + .5) * H; for (let i = 0; i < NX; i++) { // the wings' own circulation: fast underneath, slow on top, and lifted air behind
      const x = (i + .5) * H, c = i + SY * j + SZ * k; let a = 0, b = 0; const wing = (zw, yw, hw, g, rc, up) => { const sp = 1 / (1 + Math.exp((x - hw) / .05)); if (sp < .01) return; for (const q of [1, -1]) { const dy = y - q * yw, dz = z - zw, w = q * g * sp / 6.283 / (dy * dy + dz * dz + rc * rc); a += dy * w; b -= dz * w; } const bk = zw - z; if (bk > 0) b += up * g * sp * sm(0, .35, bk) * Math.exp(-(((y - yw - bk * g * .4) / .26) ** 2)) * Math.exp(-bk / 2.6); };
      wing(zf, .17, half - .03, gF * 1.5, .11, .7); wing(zr, s.rwHeight - .04, .50, gR * 1.7, .12, 1.0); wing(-2.0, .16, .45, gD * .9, .16, .7); swirl(L, x, y, z, o); ux[c] = o[0]; uy[c] = b + o[1]; uz[c] = a;
    } } }
    let R = rhs.fill(0); for (let k = 0; k < NZ; k++) for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const c = i + SY * j + SZ * k; if (wx[c]) { const f = wx[c] * (ux[c] + ux[c + 1]) / 2; R[c] += f; R[c + 1] -= f; } if (wy[c]) { const f = wy[c] * (uy[c] + uy[c + SY]) / 2; R[c] += f; R[c + SY] -= f; } if (wz[c]) { const f = wz[c] * (uz[c] + uz[c + SZ]) / 2; R[c] += f; R[c + SZ] -= f; } }
    this.settle(this.p1, it, R); this.speed(this.p1, V, true);
    // slow, stirred air: behind the body, each wheel, and any wing that has stalled. Under the floor the air speeds up instead
    const front = wheels.find(w => w.z > 0), back = wheels.find(w => w.z < 0), blob = (x, y, z, cx, cy, wx, wy, from, life, a) => { const d = from - z; if (d < 0) return 0; const g = 1 + d * .16; return a * sm(0, .25, d) * Math.exp(-d / life) * Math.exp(-(((x - cx) / (wx * g)) ** 4) - (((y - cy) / (wy * g)) ** 4)); };
    for (let k = 0; k < NZ; k++) { const z = Z0 + (k + .5) * H; for (let j = 0; j < NY; j++) { const y = (j + .5) * H; for (let i = 0; i < NX; i++) { const x = (i + .5) * H, c = i + SY * j + SZ * k, q = c * 4; let t = blob(x, y, z, 0, .50 + Math.max(0, -2.2 - z) * .10, .52, .42, -2.15, 3.4, .62) + blob(x, y, z, front.x + Math.max(0, front.z - z) * .035, .26, .20, .30, front.z - .30, 1.5, .55) + blob(x, y, z, back.x, .28, .24, .32, back.z - .30, 1.9, .60) + blob(x, y, z, 0, .80, .16, .16, .15, 1.1, .20) + stF * blob(x, y, z, .55, .30, .42, .16, zf - .1, 1.6, .7) + stR * blob(x, y, z, 0, s.rwHeight + .08, .5, .16, zr - .1, 2.4, .8); t = 1 - Math.exp(-t * 1.25); V[q + 3] = t; const m = 1 - .72 * t; V[q] *= m; V[q + 1] *= m; V[q + 2] *= m;
      if (y < .12 && x < .78 && z > -2.35 && z < 1.35) { const u = gD * 1.9 * (sm(1.35, .7, z) * sm(-2.35, -1.3, z)) * sm(.80, .60, x) * sm(.13, .05, y); V[q + 2] *= 1 + u; } } } }
    this.spread(V, 3);
    // pressure, softened a touch so the bands on the paint run clean
    let C = new Float32Array(N); for (let c = 0; c < N; c++) { const q = c * 4, t = V[q + 3], m = 1 - .72 * t; C[c] = 1 - (V[q] ** 2 + V[q + 1] ** 2 + V[q + 2] ** 2) / (m * m) - .30 * t; } // a wake is slow but it pulls: its energy is gone, so Bernoulli starts from less let T = new Float32Array(N); for (let r = 0; r < 2; r++) for (const [d, lim, of] of [[1, NX, c => c % NX], [SY, NY, c => ((c / NX) | 0) % NY], [SZ, NZ, c => (c / SZ) | 0]]) { for (let c = 0; c < N; c++) { const u = of(c); T[c] = C[c] * .5 + C[u ? c - d : c] * .25 + C[u < lim - 1 ? c + d : c] * .25; } [C, T] = [T, C]; }
    const cp = new Uint8Array(N * 2); for (let c = 0; c < N; c++) { cp[c * 2] = clamp(128 + C[c] * (C[c] > 0 ? 185 : 95), 0, 255); cp[c * 2 + 1] = clamp(V[c * 4 + 3] * 255, 0, 255); }
    for (let c = 0; c < N; c++) { const q = c * 4; swirl(L, (c % NX + .5) * H, (((c / NX) | 0) % NY + .5) * H, Z0 + (((c / SZ) | 0) + .5) * H, o); const m = 1 - .72 * V[q + 3]; V[q] -= o[0] * m; V[q + 1] -= o[1] * m; } // the vortices are added back exactly when a line is traced, so the spirals stay round
    F.L = L; const lines = this.lines(F, zf, zr); this.first = false; return { cp, v: V, L, ...lines, load: { gF, gR, gD, stF, stR } };
  }
  lines(F) {
    const seeds = []; for (const [y, X] of [[.05, [.1, .34, .6]], [.13, [.06, .22, .40, .58, .76, .93, 1.1]], [.24, [.05, .2, .42, .62, .82, 1.0]], [.36, [.04, .16, .34, .56, .78, 1.02]], [.5, [.04, .17, .32, .5, .72, .94]], [.64, [.05, .18, .34, .52, .74]], [.78, [.05, .2, .36, .56]], [.92, [.06, .22, .4]], [1.06, [.08, .26, .44]], [1.22, [.12, .36]]]) for (const x of X) seeds.push([x, y, 3.45, 0]);
    const nl = seeds.length; F.L.forEach((v, n) => { const k = clamp(((v.z - .16 - Z0) / H - .5) | 0, 0, NZ - 1), m = [7, 4, 4, 7, 5][n]; for (let i = 0; i < m; i++) { const a = i / m * 6.283, r = v.r * (i % 2 ? 1.15 : .7); seeds.push([Math.max(.01, v.x[k] + Math.cos(a) * r), v.y[k] + Math.sin(a) * r, v.z - .16, 1 + n]); } });
    const n = seeds.length, P = new Float32Array(n * PTS * 4), D = new Float32Array(n * PTS * 2); seeds.forEach((q, i) => trace(F, q[0], q[1], q[2], PTS, q[3] ? .025 : .042, P, D, i * PTS, true)); return { P, D, count: n, plain: nl, kind: Float32Array.from(seeds, q => q[3]) };
  }
}
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) { const f = new Flow(); self.onmessage = e => { const r = f.run(e.data); self.postMessage(r, [r.cp.buffer, r.v.buffer, r.P.buffer, r.D.buffer]); }; }
