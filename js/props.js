// Ready-made models from GitHub, slimmed down and packed as small binary files (see CREDITS.md).
import * as THREE from 'three';
const cache = {};
export function loadProp(name) { // -> { part name: geometry }, plus map for textured ones
  return cache[name] ||= (async () => {
    const r = await fetch(new URL(`../models/${name}.bin`, import.meta.url)); if (!r.ok) throw Error('no model ' + name); const B = await r.arrayBuffer(), n = new DataView(B).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(B, 4, n))), out = {}; let o = 4 + n; const take = (T, c) => { const a = new T(B, o, c); o += a.byteLength + (4 - a.byteLength % 4) % 4; return a; };
    for (const p of H.parts) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(take(Int16Array, p.c * 3), v => v * p.s), 3)); g.setAttribute('normal', new THREE.BufferAttribute(take(Int8Array, p.c * 3).slice(), 3, true)); if (p.u) g.setAttribute('uv', new THREE.BufferAttribute(Float32Array.from(take(Int16Array, p.c * 2), v => v / 30000), 2)); if (p.a) { const a = take(Uint8Array, p.c), c = new Uint8Array(p.c * 3); for (let i = 0; i < c.length; i++) c[i] = a[i / 3 | 0]; g.setAttribute('color', new THREE.BufferAttribute(c, 3, true)); } g.setIndex(new THREE.BufferAttribute(take(Uint16Array, p.ni).slice(), 1)); out[p.k] = g; }
    if (H.w) { const im = new Image(); im.src = URL.createObjectURL(new Blob([new Uint8Array(B, o, H.w).slice()], { type: 'image/webp' })); await im.decode(); const t = new THREE.Texture(im); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; out.map = t; }
    return out;
  })().catch(e => { delete cache[name]; throw e; });
}
// a finished object from one of those models: every part on the same picture, with an optional tint
const skins = {};
export async function furnish(name, o = {}) {
  const P = await loadProp(name), g = new THREE.Group(), key = name + (o.tint || ''), M = skins[key] ||= { m: new THREE.MeshStandardMaterial({ map: P.map, vertexColors: true, roughness: o.rough ?? .8, color: o.tint || '#ffffff' }), leaf: new THREE.MeshStandardMaterial({ map: P.map, vertexColors: true, roughness: .75, alphaTest: .45, side: 2 }), glass: new THREE.MeshStandardMaterial({ color: '#dfeaee', transparent: true, opacity: .26, roughness: .04, metalness: .1, depthWrite: false }) };
  for (const k of ['m', 'leaf', 'glass']) if (P[k]) { M[k].userData.hold = 1; const q = new THREE.Mesh(P[k], M[k]); q.userData.keep = 1; q.castShadow = k !== 'glass'; q.receiveShadow = true; g.add(q); } return g;
}
