// Small tools every scene is built with: textures, triangle collectors, instanced tiles and shader patches.
import * as THREE from 'three';
import { geo, sm, lerp, clamp } from './car.js';
const V3 = THREE.Vector3, rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647, mod = (a, n) => ((a % n) + n) % n;
const loader = new THREE.TextureLoader(), texs = {};
function tex(n, srgb = true, rep = true) { return texs[n] ||= (() => { const t = loader.load(new URL('../tex/' + n + '.jpg', import.meta.url).href, undefined, undefined, () => { }); if (srgb) t.colorSpace = THREE.SRGBColorSpace; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; })(); }
const canvas = (w, h, f, srgb = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const shared = { uT: { value: 0 }, uWet: { value: 0 }, uLamp: { value: 0 }, uCheer: { value: .35 }, uFanA: { value: new THREE.Color('#ff3b1f') }, uFanB: { value: new THREE.Color('#ffffff') }, uFanK: { value: .06 }, uRain: { value: 0 }, uSun: { value: new THREE.Vector3(.4, .8, .3) }, uSunC: { value: new THREE.Color(1, 1, 1) } };

class Build { // collects triangles with extra numbers per vertex
  constructor(names) { this.n = names; this.p = []; this.i = []; this.e = {}; for (const [k] of names) this.e[k] = []; }
  v(x, y, z, ex) { this.p.push(x, y, z); for (const [k, s] of this.n) { const a = ex[k]; if (s === 1) this.e[k].push(a); else this.e[k].push(...a); } return this.p.length / 3 - 1; }
  quad(a, b, c, d) { this.i.push(a, b, c, c, b, d); }
  geo(norm = true) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); for (const [k, s] of this.n) g.setAttribute(k, new THREE.Float32BufferAttribute(this.e[k], s)); g.setIndex(this.i); if (norm) g.computeVertexNormals(); return g; }
}
function merge(list) { // [geometry, colour, matrix] into one mesh with vertex colours
  const p = [], n = [], c = [], ix = []; let b = 0; const col = new THREE.Color(), v = new V3(), nm = new THREE.Matrix3();
  for (const [g, k, m] of list) { const P = g.attributes.position, N = g.attributes.normal; col.set(k); if (m) nm.getNormalMatrix(m); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); if (m) v.applyMatrix4(m); p.push(v.x, v.y, v.z); v.fromBufferAttribute(N, i); if (m) v.applyMatrix3(nm).normalize(); n.push(v.x, v.y, v.z); c.push(col.r, col.g, col.b); } const I = g.index; if (I) for (let i = 0; i < I.count; i++) ix.push(I.getX(i) + b); else for (let i = 0; i < P.count; i++) ix.push(i + b); b += P.count; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); return g;
}
const M4 = (x, y, z, ry = 0, sx = 1, sy = sx, sz = sx, rx = 0, rz = 0) => new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new V3(sx, sy, sz));
const box = (x, y, z, w, h, d) => [new THREE.BoxGeometry(w, h, d), null, M4(x, y, z)];
const bx = (x, y, z, w, h, d, c, ry = 0) => [new THREE.BoxGeometry(w, h, d), c, M4(x, y, z, ry)];
class Tiles { // many copies of a few things, split into squares so far ones can be skipped
  constructor(root, size, far) { this.root = root; this.size = size; this.far = far; this.m = new Map(); this.list = []; }
  add(kind, mat, col) { const e = mat.elements, k = kind + '|' + Math.floor(e[12] / this.size) + '|' + Math.floor(e[14] / this.size); (this.m.get(k) || this.m.set(k, { kind, a: [], c: [] }).get(k)).a.push(mat); if (col) this.m.get(k).c.push(col); }
  build(kinds, shadow) { for (const t of this.m.values()) { const [g, m, low, d] = kinds[t.kind]; const I = new THREE.InstancedMesh(g, m, t.a.length); if (low) I.userData.two = [g, low, d]; t.a.forEach((q, i) => { I.setMatrixAt(i, q); if (t.c[i]) I.setColorAt(i, t.c[i]); }); I.castShadow = shadow; I.computeBoundingSphere(); this.root.add(I); this.list.push(I); } this.m = null; }
  cull(p) { for (const o of this.list) { const s = o.boundingSphere; const d = Math.hypot(s.center.x - p.x, s.center.z - p.z) - s.radius, t = o.userData.two; o.visible = d < this.far; if (t) o.geometry = t[d < t[2] ? 0 : 1]; } }
}
// a clump of grass blades, thick at the root and bent at the tip
export const blades = (R, n = 22) => { const p = [], h = [], ix = []; for (let i = 0; i < n; i++) { const a = R() * 6.283, r = Math.sqrt(R()) * .62, x = Math.cos(a) * r, z = Math.sin(a) * r, b = R() * 6.283, H = .045 + R() * R() * .15, w = .013 + R() * .012, dx = Math.cos(b) * w, dz = Math.sin(b) * w, l = (R() - .3) * .10, lx = -Math.sin(b) * l, lz = Math.cos(b) * l, k = p.length / 3; p.push(x - dx, -.03, z - dz, x + dx, -.03, z + dz, x - dx * .8 + lx * .35, H * .55, z - dz * .8 + lz * .35, x + dx * .8 + lx * .35, H * .55, z + dz * .8 + lz * .35, x + lx, H, z + lz); h.push(0, 0, .55, .55, 1); ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2, k + 2, k + 3, k + 4); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('tip', new THREE.Float32BufferAttribute(h, 1)); const N = new Float32Array(p.length); for (let i = 1; i < N.length; i += 3) N[i] = 1; g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setIndex(ix); return g; };
const patch = (m, key, vs, fs) => { m.onBeforeCompile = s => { Object.assign(s.uniforms, shared, m.userData.u || {}); vs(s); fs(s); }; m.customProgramCacheKey = () => key; return m; };
const rep = (s, k, a, b) => { s[k] = s[k].replace(a, b); };
const NOISE = 'float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}';

function danfo() { const y = '#f0b400', b = [bx(0, 1.05, 0, 1.75, 1.3, 4.5, y), bx(0, 1.85, -.25, 1.6, .55, 3.7, '#1d2226'), bx(0, 2.18, -.25, 1.66, .14, 3.8, y), bx(0, 1.05, 0, 1.78, .1, 4.52, '#111'), bx(0, 1.28, 0, 1.78, .08, 4.52, '#111'), bx(0, .55, 2.2, 1.8, .22, .2, '#333'), bx(0, .55, -2.2, 1.8, .22, .2, '#333'), bx(.6, .9, 2.27, .3, .22, .05, '#fff4d6'), bx(-.6, .9, 2.27, .3, .22, .05, '#fff4d6'), bx(.65, 1, -2.27, .2, .3, .05, '#c4231c'), bx(-.65, 1, -2.27, .2, .3, .05, '#c4231c')]; for (const x of [.8, -.8]) for (const z of [1.45, -1.45]) b.push([new THREE.CylinderGeometry(.34, .34, .24, 12), '#141414', M4(x, .34, z, 0, 1, 1, 1, 0, Math.PI / 2)]); for (const x of [.84, -.84]) for (const z of [-1.4, -.4, .6]) b.push(bx(x, 1.85, z, .04, .5, .08, y)); return merge(b); }
function roadCar(n, c) { const g = geo(n).clone(), m = g.attributes.mat, C = ['#0c0c0d', '#777b7e', '#fff1cf', '#b81e14', '#12181c', c].map(k => new THREE.Color(k)), a = new Float32Array(m.count * 3); for (let i = 0; i < m.count; i++) C[m.getX(i)].toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; }

export { V3, rnd, mod, tex, canvas, shared, Build, merge, M4, box, bx, Tiles, patch, rep, NOISE, danfo, roadCar, geo, sm, lerp, clamp };
