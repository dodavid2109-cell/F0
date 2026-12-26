// A small modelling bench: shapes go in, and one mesh per material comes out. Used for the paddock, the vehicles and the film sets.
import * as THREE from 'three';
const V3 = THREE.Vector3, WF = 'Michroma,"Arial Black",sans-serif';
const v2 = a => a.map(p => new THREE.Vector2(p[0], p[1]));
export const MATS = {
  paint: () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .72 }),
  gloss: () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .30, metalness: .10, envMapIntensity: 1.2 }),
  metal: () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .34, metalness: .85 }),
  glass: () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .08, metalness: .55, envMapIntensity: 1.6 }),
  glow: () => new THREE.MeshBasicMaterial({ vertexColors: true }),
  clear: () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .06, metalness: .2, transparent: true, opacity: .24, depthWrite: false, side: 2, envMapIntensity: 1.5 })
};
let shared = null; export const mats = () => shared ||= Object.fromEntries(Object.entries(MATS).map(([k, f]) => { const m = f(); m.userData.hold = 1; return [k, m]; }));
export class Kit {
  constructor() { this.b = {}; this.M = [new THREE.Matrix4()]; this.m = 'paint'; this.E = []; this.edges = false; this.t = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.e = new THREE.Euler(); this.c = new THREE.Color(); }
  // draw inside a moved, turned and scaled space
  at(x, y, z, ry, s, f) { const m = new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new V3(0, 1, 0), ry), new V3(s, s, s)); this.M.push(this.M.at(-1).clone().multiply(m)); f(this); this.M.pop(); return this; }
  use(m, f) { const w = this.m; this.m = m; f(this); this.m = w; return this; }
  put(g, col, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    this.t.compose(new V3(x, y, z), this.q.setFromEuler(this.e.set(rx, ry, rz, 'YXZ')), new V3(1, 1, 1)).premultiply(this.M.at(-1)); if (!g.attributes.normal) g.computeVertexNormals(); g.applyMatrix4(this.t); const b = this.b[this.m] ||= { P: [], N: [], C: [], I: [] }, p = g.attributes.position.array, n = g.attributes.normal.array, k = b.P.length / 3, c = this.c.set(col);
    for (let i = 0; i < p.length; i++) { b.P.push(p[i]); b.N.push(n[i]); } for (let i = 0; i < p.length; i += 3) b.C.push(c.r, c.g, c.b); if (g.index) for (const i of g.index.array) b.I.push(i + k); else for (let i = 0; i < p.length / 3; i++) b.I.push(i + k); if (this.edges) this.E.push(...new THREE.EdgesGeometry(g, 32).attributes.position.array); g.dispose(); return this; }
  box(w, h, d, col, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) { return this.put(new THREE.BoxGeometry(w, h, d), col, x, y + h / 2, z, rx, ry, rz); }
  // a box with softened edges
  rbox(w, h, d, r, col, x = 0, y = 0, z = 0, ry = 0, rx = 0) { const s = new THREE.Shape(), a = w / 2 - r, b = h / 2 - r; s.moveTo(-a, -b - r + r); s.lineTo(a, -b); s.lineTo(a, b); s.lineTo(-a, b); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelSize: r, bevelThickness: r, bevelSegments: 2, curveSegments: 1 }); g.translate(0, 0, -d / 2 + r); return this.put(g, col, x, y + h / 2, z, rx, ry); }
  // a side view pushed out to a width: points are [along, up], the width runs across
  side(pts, w, col, bevel = 0, x = 0, y = 0, z = 0, ry = 0) { const g = new THREE.ExtrudeGeometry(new THREE.Shape(v2(pts)), { depth: w - 2 * bevel, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 4 }); g.translate(0, 0, -w / 2 + bevel); g.rotateY(-Math.PI / 2); return this.put(g, col, x, y, z, 0, ry); }
  cyl(r, h, col, x = 0, y = 0, z = 0, r2 = r, n = 16, rx = 0, rz = 0) { return this.put(new THREE.CylinderGeometry(r2, r, h, n), col, x, y + (rx || rz ? 0 : h / 2), z, rx, 0, rz); }
  ball(r, col, x, y, z, sy = 1, n = 14) { const g = new THREE.SphereGeometry(r, n, Math.ceil(n * .7)); g.scale(1, sy, 1); return this.put(g, col, x, y, z); }
  lathe(pts, col, x = 0, y = 0, z = 0, n = 24, rx = 0, rz = 0) { return this.put(new THREE.LatheGeometry(v2(pts), n), col, x, y, z, rx, 0, rz); }
  // a square tower that narrows: used for hoods, plinths and control rooms
  frus(w, d, w2, d2, h, col, x = 0, y = 0, z = 0, ry = 0) { const a = [[-w / 2, 0, d / 2], [w / 2, 0, d / 2], [w / 2, 0, -d / 2], [-w / 2, 0, -d / 2], [-w2 / 2, h, d2 / 2], [w2 / 2, h, d2 / 2], [w2 / 2, h, -d2 / 2], [-w2 / 2, h, -d2 / 2]], P = [], f = (...q) => { for (const i of [q[0], q[1], q[2], q[0], q[2], q[3]]) P.push(...a[i]); }; f(0, 1, 5, 4); f(1, 2, 6, 5); f(2, 3, 7, 6); f(3, 0, 4, 7); f(4, 5, 6, 7); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); return this.put(g, col, x, y, z, 0, ry); }
  // a gable or saw-tooth: a triangle pushed along z, peak runs from 0 (left) to 1 (right)
  gable(w, h, d, col, x = 0, y = 0, z = 0, ry = 0, peak = .5) { const g = new THREE.ExtrudeGeometry(new THREE.Shape(v2([[-w / 2, 0], [w / 2, 0], [w * (peak - .5), h]])), { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return this.put(g, col, x, y, z, 0, ry); }
  // a roof with four slopes
  hip(w, d, h, col, x = 0, y = 0, z = 0, ry = 0) { const r = Math.max(0, (w - d) / 2), a = [[-w / 2, 0, d / 2], [w / 2, 0, d / 2], [w / 2, 0, -d / 2], [-w / 2, 0, -d / 2], [-r, h, 0], [r, h, 0]], P = [], t = (...q) => { for (const i of q) P.push(...a[i]); }; t(0, 1, 5); t(0, 5, 4); t(1, 2, 5); t(2, 3, 4); t(2, 4, 5); t(3, 0, 4); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); return this.put(g, col, x, y, z, 0, ry); }
  // stretched cloth with a mast in the middle
  tent(w, d, h, col, x = 0, y = 0, z = 0) { const n = 8, P = [], q = (i, j) => { const u = i / n * 2 - 1, v = j / n * 2 - 1, m = Math.max(Math.abs(u), Math.abs(v)), e = (1 - m) ** 1.9; return [u * w / 2, h * e, v * d / 2]; }; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = q(i, j), b = q(i + 1, j), c = q(i + 1, j + 1), e = q(i, j + 1); P.push(...a, ...e, ...c, ...a, ...c, ...b); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); return this.put(g, col, x, y, z); }
  tube(pts, r, col, n = 24, k = 7) { return this.put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new V3(...p)), false, 'catmullrom', .3), n, r, k), col); }
  wheel(r, w, x, y, z, rim = '#c4c9cc', tire = '#1a1c1e') { const s = x < 0 ? -1 : 1, h = w / 2; this.lathe([[r * .60, -h], [r * .90, -h], [r, -h * .72], [r, h * .72], [r * .90, h], [r * .60, h]], tire, x, y, z, 22, 0, Math.PI / 2); return this.use('metal', () => { this.cyl(r * .61, w * .78, '#2b2e32', x, y, z, r * .61, 20, 0, Math.PI / 2); this.lathe([[r * .56, h * .82], [r * .60, h * .98], [r * .52, h * .90], [r * .16, h * .50], [0, h * .56]], rim, x, y, z, 20, 0, -s * Math.PI / 2); }); }
  build(root, M = mats()) { const o = {}; for (const k in this.b) { const b = this.b[k], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(b.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(b.C, 3)); g.setIndex(b.I); const m = new THREE.Mesh(g, M[k]); m.castShadow = k !== 'glow' && k !== 'clear'; m.receiveShadow = k !== 'glow'; root.add(m); o[k] = m; } if (this.E.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.E, 3)); o.lines = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#0d0e10', transparent: true, opacity: .13 })); root.add(o.lines); } this.b = {}; this.E = []; return o; }
}
// ---------- lettering: every sign in a place shares one picture ----------
export const inkOn = c => { const k = new THREE.Color(c); return k.r * .2126 + k.g * .7152 + k.b * .0722 > .35 ? '#111316' : '#ffffff'; };
export class Signs {
  constructor(w = 1024, h = 1024) { const c = this.c = document.createElement('canvas'); c.width = w; c.height = h; this.x = c.getContext('2d'); this.y = 0; this.P = []; this.N = []; this.U = []; this.I = []; this.seen = {}; this.rows = {}; }
  // text on a background; signs of one height share a row of the picture
  add(text, bg, fg, w, h, x, y, z, ry = 0, rx = 0, o = {}) {
    const k = [text, bg, fg, (w / h).toFixed(2)].join('|'); let r = this.seen[k];
    if (!r) { const H = o.px || 56, W = Math.min(this.c.width, Math.round(H * w / h)), X = this.x; let q = this.rows[H]; if (!q || q.x + W > this.c.width) { if (this.y + H > this.c.height) return this; q = this.rows[H] = { x: 0, y: this.y }; this.y += H + 2; }
      const l = q.x, u = q.y; q.x += W + 2; X.save(); X.beginPath(); X.rect(l, u, W, H); X.clip(); X.fillStyle = bg; X.fillRect(l, u, W, H); X.fillStyle = fg; X.font = `400 ${H * (o.k || .50)}px ${WF}`; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(text.toUpperCase(), l + W / 2, u + H * .54, W * .90); X.restore(); r = this.seen[k] = [(l + .5) / this.c.width, 1 - (u + H - .5) / this.c.height, (l + W - .5) / this.c.width, 1 - (u + .5) / this.c.height]; }
    const g = new THREE.PlaneGeometry(w, h).applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, 0, 'YXZ')).setPosition(x, y, z)), n = this.P.length / 3; if (o.m) g.applyMatrix4(o.m); this.P.push(...g.attributes.position.array); this.N.push(...g.attributes.normal.array); const u = g.attributes.uv.array; for (let i = 0; i < u.length; i += 2) this.U.push(r[0] + u[i] * (r[2] - r[0]), r[1] + u[i + 1] * (r[3] - r[1])); for (const i of g.index.array) this.I.push(i + n); return this; }
  build(root) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.U, 2)); g.setIndex(this.I); const t = new THREE.CanvasTexture(this.c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, roughness: .62 })); m.receiveShadow = true; m.userData.own = 1; root.add(m); return m; }
}
