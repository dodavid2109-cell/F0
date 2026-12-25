// Real faces: heads from the Microsoft Rocketbox avatar library (MIT), taken from the rocketbox-threejs conversion.
// Each one is a small file, fetched the first time that person is on screen. Origin is the midpoint between the eyes, metres.
import * as THREE from 'three';
// id: [skin tone, big hair that no cap fits over]
export const HEADS = { m1: ['#a8714f'], m2: ['#714c37'], m3: ['#a8714c', 1], m4: ['#7d573c', 1], m5: ['#684832'], m6: ['#533020'], m7: ["#b57a4f"], m8: ['#b87d5b'], m9: ['#bd8262'], m10: ['#c98e5c'], m11: ['#d5a17c'], m12: ['#cd9171'], m13: ['#d69a76'], m14: ['#d49d7d'], m15: ['#c6967a'], m16: ['#d6a283'], m17: ['#e2a281'], m18: ['#c68366'], m19: ['#c28a73'], m20: ['#c08466'], m21: ['#b88165'], m22: ['#d19071'], m23: ['#cd9477'], m24: ['#d79c7d'], f1: ['#a87346', 1], f2: ['#b07a4c'], f3: ['#c78c62'], f4: ['#b07a4c'], f5: ['#b87f63'], f6: ['#c8926f'], f7: ['#c18463'], f8: ['#c08b6a'], f9: ['#cf9877'], f10: ['#d29a79'], f11: ['#c88d6a'], f12: ['#c68968'], f13: ['#bc835f'], f14: ['#d1946f', 1], f15: ['#cc9475'], f16: ['#cb8b69'], f17: ['#c68969'], f18: ['#cf9a78', 1] };
export const HEADK = Object.keys(HEADS);
const DARK = { m: ['m2', 'm5', 'm6', 'm1', 'm4', 'm3'], f: ['f1', 'f2', 'f4', 'f3'] }, MID = { m: ['m8', 'm7', 'm9', 'm10', 'm1', 'm18'], f: ['f5', 'f3', 'f6', 'f13', 'f8'] }, PALE = { m: ['m12', 'm13', 'm14', 'm15', 'm16', 'm17', 'm19', 'm23', 'm24', 'm11'], f: ['f7', 'f9', 'f10', 'f11', 'f12', 'f14', 'f15', 'f16', 'f17', 'f18'] };
// the regulars on the grid each have a face of their own
const KNOWN = { BAK: 'm2', SOL: 'f16', QUI: 'm18', MOR: 'f6', ASA: 'm6', MRU: 'f8', VOL: 'm13', YUS: 'f1', HAD: 'f5', FIN: 'm17', SUL: 'f4', EKJ: 'm16', MEN: 'm9', ARA: 'm11', MNS: 'f3', GIR: 'm23', NOV: 'f14', DIA: "m5", OKA: 'f2' };
export const headFor = (code, sex, skin, seed) => code && KNOWN[code] || (L => L[seed % L.length])((skin < 3 ? DARK : skin < 5 ? MID : PALE)[sex > .5 ? 'f' : 'm']);
const cache = {}, ready = {};
const picture = async (buf, srgb) => { const b = new Blob([buf], { type: 'image/webp' }); let im; try { im = await createImageBitmap(b, { premultiplyAlpha: 'none' }); } catch { im = new Image(); im.src = URL.createObjectURL(b); await im.decode(); } const t = new THREE.Texture(im); t.flipY = false; t.colorSpace = srgb ? THREE.SRGBColorSpace : ''; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; return t; };
export const headNow = id => ready[id];
export function loadHead(id) {
  return cache[id] ||= (async () => {
    const r = await fetch(new URL(`../heads/${id}.bin`, import.meta.url)); if (!r.ok) throw Error('no head ' + id); const B = await r.arrayBuffer(), n = new DataView(B).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(B, 4, n))); let o = 4 + n; const pad = x => x + (4 - x % 4) % 4;
    for (const p of H.parts) {
      const g0 = o; let k = o; const take = (T, c) => { const a = new T(B, k, c); k += pad(a.byteLength); return a; }, q = take(Int16Array, p.c * 3), uv = take(Int16Array, p.c * 2), ix = take(Uint16Array, p.ni); p.pos = Float32Array.from(q, v => v * .4 / 32767); p.uv = Float32Array.from(uv, v => v / 30000); p.ix = ix; p.morph = {};
      for (const [name, c] of p.T) { const on = take(Uint16Array, c), d = take(Int16Array, c * 3), f = new Float32Array(p.c * 3); on.forEach((v, i) => { for (let a = 0; a < 3; a++) f[v * 3 + a] = d[i * 3 + a] * .05 / 32767; }); p.morph[name] = f; }
      p.nor = Float32Array.from(take(Int8Array, p.c * 3), v => v / 127); p.tex = await picture(new Uint8Array(B, g0 + p.g, p.w).slice(), true); o = pad(g0 + p.g + p.w);
    }
    return ready[id] = H;
  })().catch(e => { delete cache[id]; throw e; });
}
export const EXPR = ['blink', 'smile', 'jaw', 'lookL', 'lookR'];
const lit = (m, hair) => { m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', hair ? '#include <lights_fragment_end>\n{float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);reflectedLight.indirectDiffuse+=diffuseColor.rgb*rim*.25;}'
  : '#include <lights_fragment_end>\n#if NUM_DIR_LIGHTS>0\n{float nl=dot(normal,directionalLights[0].direction);float w=smoothstep(-.42,.02,nl)*(1.-smoothstep(.02,.50,nl));reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.,.30,.16)*directionalLights[0].color*w*.11;float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),4.);reflectedLight.indirectSpecular+=rim*.35*diffuseColor.rgb;}\n#endif'); }; m.customProgramCacheKey = () => hair ? 'rbhair' : 'rbskin'; return m; };
const mats = {};
export function headMat(id, p) { return mats[id + p.k] ||= p.k === 'head' ? lit(new THREE.MeshStandardMaterial({ map: p.tex, roughness: .66 }), 0) : lit(new THREE.MeshStandardMaterial({ map: p.tex, roughness: .62, alphaTest: .42, side: 2 }), 1); }
// a wearable copy: moved to where this person's eyes are, bent by their neck and head bones
export function buildHead(id, H, at, k, iN, iH, cap) {
  return H.parts.map(p => {
    const g = new THREE.BufferGeometry(), P = new Float32Array(p.pos.length), W = new Float32Array(p.c * 4), J = new Uint16Array(p.c * 4); for (let i = 0; i < p.c; i++) { for (let a = 0; a < 3; a++) P[i * 3 + a] = p.pos[i * 3 + a] * k + at[a]; const t = Math.min(1, Math.max(0, (p.pos[i * 3 + 1] + .150) / .075)), w = t * t * (3 - 2 * t); J[i * 4] = iH; J[i * 4 + 1] = iN; W[i * 4] = w; W[i * 4 + 1] = 1 - w; }
    let ix = p.ix; if (cap && p.k === 'hair') { const y0 = .040; ix = []; for (let i = 0; i < p.ix.length; i += 3) if (Math.min(p.pos[p.ix[i] * 3 + 1], p.pos[p.ix[i + 1] * 3 + 1], p.pos[p.ix[i + 2] * 3 + 1]) < y0 && Math.max(p.pos[p.ix[i] * 3 + 1], p.pos[p.ix[i + 1] * 3 + 1], p.pos[p.ix[i + 2] * 3 + 1]) < y0 + .03) ix.push(p.ix[i], p.ix[i + 1], p.ix[i + 2]); ix = new Uint16Array(ix); }
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(p.nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(p.uv, 2)); g.setAttribute('skinIndex', new THREE.BufferAttribute(J, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(W, 4)); g.setIndex(new THREE.BufferAttribute(ix, 1));
    if (p.k === 'head') { g.morphTargetsRelative = true; g.morphAttributes.position = EXPR.map(n => new THREE.BufferAttribute(p.morph[n] || new Float32Array(p.c * 3), 3)); } const m = new THREE.SkinnedMesh(g, headMat(id, p)); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData.k = p.k; return m;
  });
}
