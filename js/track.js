// A circuit is just data: control points, widths and a list of places. Everything else is worked out from it,
// so the track editor can feed this same function later.
// Track space: s = metres along the lap, d = metres to the left of the centre line.
import { CIRCUITS, points } from './circuits.js';
// the one invented circuit: Lagos, on the lagoon
export const EKO = { key: 'eko', name: 'Eko Lagoon', country: 'Nigeria', half: 7, theme: 'lagoon', time: 'day', sea: 270, group: 'season', km: 3.674, startAt: [0, 150],
  pts: [[0, -300, 4], [0, -150, 4], [0, 20, 4], [0, 190, 4.5], [0, 350, 5], [34, 452, 5.5], [118, 484, 6], [196, 436, 6.5], [236, 350, 7], [306, 282, 8], [396, 288, 9], [474, 352, 9.5], [572, 384, 9], [662, 332, 7.5], [676, 236, 6], [606, 170, 5], [500, 150, 4.5], [420, 90, 4], [424, 8, 3.5], [510, -44, 3], [612, -52, 2.6], [704, -104, 2.4], [726, -204, 2.4], [660, -286, 2.6], [540, -304, 3], [420, -262, 4], [322, -186, 5.5], [226, -178, 6.5], [176, -252, 6.5], [204, -350, 6], [186, -448, 5], [100, -496, 4.5], [22, -430, 4]] };
export const ALL = [EKO, ...CIRCUITS];
const WALLS = new Set(['monaco', 'baku', 'singapore', 'jeddah', 'vegas']);
const mod = (a, n) => ((a % n) + n) % n;
function cr(p0, p1, p2, p3, t) { // centripetal-ish Catmull-Rom
  const o = []; for (let k = 0; k < 3; k++) { const a = p0[k], b = p1[k], c = p2[k], d = p3[k]; o.push(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t)); } return o;
}
export function buildTrack(def) {
  const P = points(def), n = P.length, dense = [], step = def.km > 9 ? 4 : 3, sub = n > 60 ? 5 : 40;
  for (let i = 0; i < n; i++) for (let k = 0; k < sub; k++) dense.push(cr(P[mod(i - 1, n)], P[i], P[(i + 1) % n], P[(i + 2) % n], k / sub));
  const acc = [0]; for (let i = 0; i < dense.length; i++) { const a = dense[i], b = dense[(i + 1) % dense.length]; acc.push(acc[i] + Math.hypot(b[0] - a[0], b[2 - 1] - a[1])); }
  const L = acc.at(-1), N = Math.round(L / step), ds = L / N, T = { def, L, N, ds, half: def.half };
  const x = T.x = new Float32Array(N), y = T.y = new Float32Array(N), z = T.z = new Float32Array(N), tx = T.tx = new Float32Array(N), tz = T.tz = new Float32Array(N), kap = T.k = new Float32Array(N);
  // move index 0 to the start line
  let best = 1e9, off = 0; if (def.startAt) dense.forEach((q, i) => { const h = Math.hypot(q[0] - def.startAt[0], q[1] - def.startAt[1]); if (h < best) { best = h; off = acc[i]; } });
  for (let i = 0, j = 0; i < N; i++) { const s = mod(i * ds + off, L); if (i && s < mod((i - 1) * ds + off, L)) j = 0; while (acc[j + 1] < s) j++; const f = (s - acc[j]) / (acc[j + 1] - acc[j]), a = dense[j], b = dense[(j + 1) % dense.length]; x[i] = a[0] + (b[0] - a[0]) * f; z[i] = a[1] + (b[1] - a[1]) * f; y[i] = a[2] + (b[2] - a[2]) * f; }
  for (let i = 0; i < N; i++) { const a = mod(i - 1, N), b = (i + 1) % N, h = Math.hypot(x[b] - x[a], z[b] - z[a]); tx[i] = (x[b] - x[a]) / h; tz[i] = (z[b] - z[a]) / h; }
  for (let i = 0; i < N; i++) { const a = mod(i - 2, N), b = (i + 2) % N; kap[i] = (tz[a] * tx[b] - tx[a] * tz[b]) / (4 * ds); } // positive turns left (+d)
  // run-off on each side, limited by tight radii and by other parts of the lap
  const eL = T.eL = new Float32Array(N), eR = T.eR = new Float32Array(N), walls = T.walls = WALLS.has(def.key); // on a street circuit the walls stand beside the road, with an escape only where people arrive fast
  for (let i = 0; i < N; i++) {
    let kmax = 0, sgn = 0; for (let j = -14; j <= 24; j++) { const q = kap[mod(i - j, N)]; if (Math.abs(q) > kmax) { kmax = Math.abs(q); sgn = Math.sign(q); } }
    const outside = walls ? 2.4 + Math.min(11, Math.max(0, kmax - .008) * 420) : 6 + Math.min(20, kmax * 1100), inside = walls ? 2.4 : 6 + Math.min(5, kmax * 300);
    eL[i] = sgn > 0 ? inside : outside; eR[i] = sgn > 0 ? outside : inside;
  }
  const smooth = (A, r, times) => { for (let t = 0; t < times; t++) { const B = A.slice(); for (let i = 0; i < N; i++) { let s = 0; for (let j = -r; j <= r; j++) s += B[mod(i + j, N)]; A[i] = s / (2 * r + 1); } } };
  smooth(eL, 8, 2); smooth(eR, 8, 2);
  for (let i = 0; i < N; i++) { const R = 1 / Math.max(1e-4, Math.abs(kap[i])); if (kap[i] > 0) eL[i] = Math.min(eL[i], R * .82 - T.half); else eR[i] = Math.min(eR[i], R * .82 - T.half); eL[i] = Math.max(1.5, eL[i]); eR[i] = Math.max(1.5, eR[i]); }
  smooth(eL, 3, 1); smooth(eR, 3, 1);
  // nothing may overlap another part of the lap: find neighbours through a coarse grid
  const CELL = 40, H = new Map(), key = (a, b) => a * 73856 + b; for (let i = 0; i < N; i++) { const q = key(Math.floor(x[i] / CELL), Math.floor(z[i] / CELL)); (H.get(q) || H.set(q, []).get(q)).push(i); }
  T.around = (px, pz, r, f) => { const c = Math.ceil(r / CELL), a = Math.floor(px / CELL), b = Math.floor(pz / CELL); for (let u = -c; u <= c; u++) for (let v = -c; v <= c; v++) { const l = H.get(key(a + u, b + v)); if (l) for (const i of l) f(i); } };
  T.near = (px, pz, skip, r = 60, max = 160) => { let m = max * max; T.around(px, pz, max, i => { if (skip != null) { const q = Math.abs(i - skip); if (Math.min(q, N - q) * ds < r) return; } m = Math.min(m, (x[i] - px) ** 2 + (z[i] - pz) ** 2); }); return Math.sqrt(m); };
  T.nearest = (px, pz, max = 200) => { let m = max * max, b = -1; T.around(px, pz, max, i => { const q = (x[i] - px) ** 2 + (z[i] - pz) ** 2; if (q < m) { m = q; b = i; } }); return [b, Math.sqrt(m)]; };
  T.over = []; // where the lap crosses itself on a bridge
  const room = (i, sd, reach) => { let m = reach; T.around(x[i], z[i], reach + T.half + 14, j => { const q = Math.abs(i - j); if (Math.min(q, N - q) * ds < 70) return; const dx = x[j] - x[i], dz = z[j] - z[i], a = Math.abs(dx * tx[i] + dz * tz[i]), d = (dx * tz[i] - dz * tx[i]) * sd; if (a < 5 && d > 0) m = Math.min(m, d); if (a < 5 && Math.abs(d) < 4 && Math.abs(y[i] - y[j]) > 4 && y[i] > y[j] && !T.over.some(o => Math.abs(o - i) < 20)) T.over.push(i); }); return m; };
  // pit lane beside the start straight, on whichever side has space
  const run = (dir, max, kk) => { let u = 0; while (u < max && Math.abs(kap[mod(Math.round(dir * u / ds), N)]) < kk) u += ds; return u; };
  let back = 0, fwd = 0; for (const kk of [.004, .008, .014, .022, .03]) { back = run(-1, 330, kk); fwd = run(1, 210, kk); if (back + fwd > 330 && back > 130) break; }
  const side = (() => { let l = 1e9, r = 1e9, turn = 0; for (let u = -back; u < fwd; u += 9) { const i = mod(Math.round(u / ds), N); l = Math.min(l, room(i, 1, 60)); r = Math.min(r, room(i, -1, 60)); } for (let i = 0; i < N; i++) turn += kap[i]; const pref = turn > 0 ? 1 : -1; return (pref > 0 ? l : r) >= 48 ? pref : l >= r ? 1 : -1; })();
  const h0 = T.half, P0 = T.pit = { side, d0: h0 + 5, lane: h0 + 8.6, box: h0 + 12.2, d1: h0 + 14.6, limit: def.key === 'monaco' ? 16.7 : 22.2, gap: 12.5 };
  const span = Math.max(300, back + fwd), b0 = Math.max(back, 170); P0.in = L - b0 - 20; P0.wallIn = P0.in + 75; P0.out = Math.max(120, Math.min(210, fwd + 10)); P0.wallOut = P0.out - 70; P0.len = b0 - 55 + P0.wallOut; P0.gap = Math.min(12.5, (P0.len - 52) / 11); P0.boxS = P0.wallIn + 34 + Math.max(0, (P0.len - 66 - P0.gap * 10) * .55);
  T.inPitZone = s => s > P0.in || s < P0.out;
  T.pitWalled = s => s > P0.wallIn || s < P0.wallOut;
  T.pitD = s => { // where the pit lane runs, in track d
    const u = s > L / 2 ? s - L : s, a = P0.in - L, b = P0.wallIn - L, S = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
    if (u < a || u > P0.out) return null; const base = u < 0 ? T.lineAt?.(s) ?? 3 : 4 * side, ln = P0.lane * side;
    return u < b ? base + (ln - base) * S((u - a) / (b - a)) : u > P0.wallOut ? ln + (4 * side - ln) * S((u - P0.wallOut) / (P0.out - P0.wallOut)) : ln;
  };
  for (let i = 0; i < N; i++) { const s = i * ds; for (const [sd, E] of [[1, eL], [-1, eR]]) { const pz = T.inPitZone(s) && sd === side; if (pz) E[i] = 14.6; const m = room(i, sd, 60); E[i] = Math.min(E[i], Math.max(1.2, m / 2 - h0 - .8, pz && m > h0 * 2 + 18 ? Math.min(14.6, m - h0 * 2 - 3) : 0)); } }
  smooth(eL, 3, 1); smooth(eR, 3, 1); for (let i = 0; i < N; i++) if (T.inPitZone(i * ds)) (side > 0 ? eL : eR)[i] = 14.6;
  // sampling
  T.at = (s, d = 0, o = {}) => { const f = mod(s, L) / ds, i = Math.floor(f) % N, j = (i + 1) % N, t = f - Math.floor(f); const a = tx[i] + (tx[j] - tx[i]) * t, b = tz[i] + (tz[j] - tz[i]) * t, h = Math.hypot(a, b); o.tx = a / h; o.tz = b / h; o.x = x[i] + (x[j] - x[i]) * t + o.tz * d; o.z = z[i] + (z[j] - z[i]) * t - o.tx * d; o.y = y[i] + (y[j] - y[i]) * t; o.h = Math.atan2(o.tx, o.tz); o.i = i; o.slope = (y[j] - y[i]) / ds; return o; };
  T.arr = (A, s) => { const f = mod(s, L) / ds, i = Math.floor(f) % N, t = f - Math.floor(f); return A[i] * (1 - t) + A[(i + 1) % N] * t; };
  T.project = (px, pz, hint) => { // nearest place on the lap; hint is the last index
    let bi = 0, bd = 1e12; const test = i => { const q = (x[i] - px) ** 2 + (z[i] - pz) ** 2; if (q < bd) { bd = q; bi = i; } };
    if (hint == null) for (let i = 0; i < N; i++) test(i); else for (let j = -12; j <= 12; j++) test(mod(hint + j, N));
    const dx = px - x[bi], dz = pz - z[bi]; const a = dx * tx[bi] + dz * tz[bi], d = dx * tz[bi] - dz * tx[bi]; return { i: bi, s: mod(bi * ds + a, L), d };
  };
  // racing line: pull a string tight inside the white lines
  const o = T.line = new Float32Array(N), W = T.half - 1.35;
  for (const [r, its] of [[30, 130], [14, 160], [6, 160], [3, 80]]) for (let q = 0; q < its; q++) for (let i = 0; i < N; i++) {
    const a = mod(i - r, N), b = (i + r) % N; const ax = x[a] + tz[a] * o[a], az = z[a] - tx[a] * o[a], bx = x[b] + tz[b] * o[b], bz = z[b] - tx[b] * o[b];
    const mx = (ax + bx) / 2 - x[i], mz = (az + bz) / 2 - z[i], t = mx * tz[i] - mz * tx[i]; o[i] += (Math.max(-W, Math.min(W, t)) - o[i]) * .55;
  }
  smooth(o, 4, 2);
  T.lineAt = s => T.arr(o, s);
  const lk = T.lk = new Float32Array(N), len = T.llen = new Float32Array(N);
  { const X = i => x[i] + tz[i] * o[i], Z = i => z[i] - tx[i] * o[i]; for (let i = 0; i < N; i++) { const a = mod(i - 3, N), b = (i + 3) % N, ux = X(i) - X(a), uz = Z(i) - Z(a), vx = X(b) - X(i), vz = Z(b) - Z(i); lk[i] = (uz * vx - ux * vz) / (Math.hypot(ux, uz) * Math.hypot(vx, vz) * (Math.hypot(ux, uz) + Math.hypot(vx, vz)) / 2); len[i] = Math.hypot(X((i + 1) % N) - X(i), Z((i + 1) % N) - Z(i)); } }
  smooth(lk, 2, 1);
  // straight mode zones, and the detection point for overtake mode
  T.zone = new Uint8Array(N); { const st = i => Math.abs(lk[mod(i, N)]) < .0021; let i0 = 0; while (i0 < N && st(i0)) i0++; for (let k = 0, run = 0; k <= N; k++) { const i = mod(i0 + k, N); if (k < N && st(i)) run++; else { if (run * ds > 240) for (let j = Math.round(35 / ds); j < run - Math.round(20 / ds); j++) T.zone[mod(i - run + j, N)] = 1; run = 0; } } }
  // corners, for the map, commentary and camera positions
  T.corners = []; for (let i = 0; i < N; i++) { const a = Math.abs(lk[i]); if (a < .0045) continue; let top = true; for (let j = -14; j <= 14; j++) if (Math.abs(lk[mod(i + j, N)]) > a) { top = false; break; } if (top && (!T.corners.length || i - T.corners.at(-1).i > 22)) T.corners.push({ i, s: i * ds, dir: Math.sign(lk[i]), r: 1 / a }); }
  T.detect = T.corners.length ? Math.min(L - 60, T.corners.at(-1).s) : L - 200;
  return T;
}
// fastest possible speed at every point for a given car, and the lap time it gives
export function speedProfile(T, c) {
  const { N, lk, llen } = T, v = new Float32Array(N), rho = .6, g = 9.81;
  for (let i = 0; i < N; i++) { const k = Math.abs(lk[i]) * (1 + Math.max(0, Math.abs(lk[i]) - .035) * 6), den = k - c.mu * rho * c.cl / c.m; v[i] = den <= 1e-5 ? 110 : Math.min(110, Math.sqrt(c.mu * g / den)); }
  const latLeft = (i, u) => { const grip = c.mu * (g + rho * c.cl * u * u / c.m), lat = u * u * Math.abs(lk[i]); return Math.sqrt(Math.max(0, 1 - (lat / grip) ** 2)) * grip; };
  for (let r = 0; r < 2; r++) for (let q = N - 1; q >= 0; q--) { const j = (q + 1) % N, u = v[j], a = latLeft(j, u) * .90 + rho * c.cd * u * u / c.m; v[q] = Math.min(v[q], Math.sqrt(u * u + 2 * a * llen[q])); }
  for (let r = 0; r < 2; r++) for (let q = 0; q < N; q++) { const j = (q + 1) % N, u = v[q], a = Math.min(c.p / Math.max(u, 12), latLeft(q, u) * .58 * c.m) / c.m - rho * c.cd * u * u / c.m - .12; v[j] = Math.min(v[j], Math.sqrt(Math.max(9, u * u + 2 * a * llen[q]))); }
  let t = 0, top = 0; for (let i = 0; i < N; i++) { t += llen[i] / Math.max(3, v[i]); top = Math.max(top, v[i]); } return { v, time: t, top };
}
