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
      const g0 = o; let k = o; const take = (T, c) => { const a = new T(B, k, c); k += pad(a.byteLength); return a; }, q = take(Int16Array, p.c * 3), uv = take(Int16Array, p.c * 2), ix = take(Uint16Array, p.ni); p.pos = Float32Array.from(q, v => v * .6 / 32767); p.uv = Float32Array.from(uv, v => v / 30000); p.ix = ix; p.morph = {};
      for (const [name, c] of p.T) { const on = take(Uint16Array, c), d = take(Int16Array, c * 3), f = new Float32Array(p.c * 3); on.forEach((v, i) => { for (let a = 0; a < 3; a++) f[v * 3 + a] = d[i * 3 + a] * .05 / 32767; }); p.morph[name] = f; }
      p.nor = Float32Array.from(take(Int8Array, p.c * 3), v => v / 127); p.tex = await picture(new Uint8Array(B, g0 + p.g, p.w).slice(), true); o = pad(g0 + p.g + p.w); if (p.m) { p.mask = await picture(new Uint8Array(B, o, p.m).slice(), false); o = pad(o + p.m); } if (p.v) { const [n2, m2] = p.v; p.vol = new Uint16Array(B, o, n2); o = pad(o + n2 * 2); p.cut = new Uint16Array(B, o, m2); o = pad(o + m2 * 2); p.cutTo = Float32Array.from(new Int16Array(B, o, m2 * 3), v => v * .6 / 32767); o = pad(o + m2 * 6); }
    }
    return ready[id] = H;
  })().catch(e => { delete cache[id]; throw e; });
}
export const EXPR = ['blink', 'smile', 'jaw', 'lookL', 'lookR'];
const lin = c => new THREE.Color(c), lum = c => c.r * .2126 + c.g * .7152 + c.b * .0722;
const NOISE = 'float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}';
// one material for each person: the photograph, with skin, hair, eyes and beard recoloured on top
function mat(p, hair) {
  const U = { tM: { value: p.mask || null }, uS: { value: lin('#fff') }, uS0: { value: lin('#fff') }, uH: { value: lin('#000') }, uE: { value: lin('#000') }, uF: { value: new THREE.Vector4() }, uHl: { value: .02 }, uIr: { value: new THREE.Vector2(.2665, .892) } }, m = new THREE.MeshStandardMaterial(hair ? { map: p.tex, roughness: .62, alphaTest: .42, side: 2 } : { map: p.tex, roughness: .66 }); m.userData.u = U;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U); const decl = 'uniform sampler2D tM;uniform vec3 uS,uS0,uH,uE;uniform vec4 uF;uniform float uHl;uniform vec2 uIr;varying vec3 vE;';
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 eye;varying vec3 vE;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvE=eye;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + decl + NOISE + 'float bdR=0.;').replace('#include <map_fragment>', hair ? `#include <map_fragment>
  if(uF.y>.5){float l=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));diffuseColor.rgb=uH*clamp(pow(l/uHl,.75),.25,2.2);}` : `#include <map_fragment>
  {vec3 c=diffuseColor.rgb,k=texture2D(tM,vMapUv).rgb;float l=dot(c,vec3(.2126,.7152,.0722));
   if(uF.x>.5)c=mix(c,uS*pow(clamp(c/uS0,vec3(.02),vec3(3.)),vec3(.88)),k.r);
   if(uF.y>.5){float hz=vE.z+.100,rg=max(max(smoothstep(.040,.056,vE.y),smoothstep(.056,.040,hz)*smoothstep(-.075,-.055,vE.y)),max(smoothstep(.02,-.02,hz),(1.-smoothstep(.009,.014,abs(vE.y-.023)))*step(.03,hz)));c=mix(c,uH*clamp(pow(l/uHl,.75),.25,2.2),k.g*rg);}
   if(uF.z>.5){float d=distance(vMapUv,uIr),w=smoothstep(.0300,.0255,d)*smoothstep(.0095,.0125,d);c=mix(c,uE*(.45+l*2.6),w*.92);}
   if(uF.w>.5){float ax=abs(vE.x),z=vE.z+.100,LY=-.0735,n=n2(vE.xy*420.)*.5+n2(vE.yz*900.)*.5,be=LY-.004+max(0.,ax-.026)*.62+max(0.,.05-z)*.55;float jaw=smoothstep(.004,-.008,vE.y-be+(n-.5)*.006)*smoothstep(-.016,.006,z)*smoothstep(-.135,-.118,vE.y);float mo=(1.-smoothstep(.010,.017,abs(vE.y-LY-.0150)))*(1.-smoothstep(.026,.038,ax))*step(.06,z);float lip=(1.-smoothstep(.8,1.15,length(vec2(vE.x/.026,(vE.y-LY)/.0085))))*step(.06,z);float b=max(jaw,mo);if(uF.w>2.5&&uF.w<3.5)b=max(mo,jaw*(1.-smoothstep(.020,.030,ax)));b*=(1.-lip);float st=n2(vec2(vE.x*1500.+vE.y*300.,vE.y*620.));b*=uF.w<1.5?.50*(.55+.45*n):(uF.w>3.5?.97:.88)*(.78+.30*st);vec3 bc=uF.y>.5?uH:vec3(uHl*.8);c=mix(c,bc*(.55+.75*st)+.002,clamp(b,0.,1.));bdR=b;}
   diffuseColor.rgb=c;}`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.85,bdR);').replace('#include <lights_fragment_end>', hair ? '#include <lights_fragment_end>\n{float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);reflectedLight.indirectDiffuse+=diffuseColor.rgb*rim*.25;}'
      : '#include <lights_fragment_end>\n#if NUM_DIR_LIGHTS>0\n{float nl=dot(normal,directionalLights[0].direction);float w=smoothstep(-.42,.02,nl)*(1.-smoothstep(.02,.50,nl));reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.,.30,.16)*directionalLights[0].color*w*.11;float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),4.);reflectedLight.indirectSpecular+=rim*.35*diffuseColor.rgb;}\n#endif');
  }; m.customProgramCacheKey = () => 'rb3' + !!hair; return m;
}
// sliders that reshape a face, each from -1 to 1
export const SHAPE = [['wide', 'Face', 'Narrow', 'Wide'], ['jaw', 'Jaw', 'Soft', 'Square'], ['chin', 'Chin', 'Short', 'Long'], ['cheek', 'Cheeks', 'Slim', 'Full'], ['nose', 'Nose', 'Narrow', 'Broad'], ['lips', 'Lips', 'Thin', 'Full'], ['eyes', 'Eyes', 'Small', 'Large']];
const g1 = (x, m, s) => Math.exp(-(((x - m) / s) ** 2)), sst = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function mould(P, F, hair) {
  if (!F || !SHAPE.some(([k]) => F[k])) return; const v = k => F[k] || 0; for (let i = 0; i < P.length; i += 3) {
    let x = P[i], y = P[i + 1], z = P[i + 2]; const sg = x < 0 ? -1 : 1, ax = Math.abs(x), up = sst(-.17, -.12, y); x *= 1 + .055 * v('wide') * up;
    if (!hair) { const fr = sst(-.11, -.03, z), jw = g1(y, -.092, .030) * sst(-.13, -.05, z) * sst(.012, .045, ax); x += sg * .0075 * v('jaw') * jw; y -= .009 * v('chin') * sst(-.082, -.112, y) * fr * sst(-.150, -.125, y); const ck = g1(y, -.045, .024) * g1(ax, .046, .020) * fr; x += sg * .0055 * v('cheek') * ck; z += .0035 * v('cheek') * ck;
      const ns = g1(y, -.040, .018) * (1 - sst(.014, .026, ax)) * fr; x *= 1 + .30 * v('nose') * ns; const lp = g1(y, -.0735, .0115) * (1 - sst(.022, .036, ax)) * fr; z += .0032 * v('lips') * lp; y += (y + .0735) * .30 * v('lips') * lp; const ex = ax - .0315, er = g1(Math.hypot(ex, y * 1.15), .009, .008) * fr; x += sg * ex * .16 * v('eyes') * er; y += y * .30 * v('eyes') * er; }
    P[i] = x; P[i + 1] = y; P[i + 2] = z; }
}
// o: at (where the eyes go), k (scale), iN, iH (neck and head bones), cap, hair (another head's hair, or 'none'), face (sliders), skin, hairc, eye, beard
export function buildHead(H, o) {
  const parts = H.parts.filter(p => p.k === 'head').map(p => [p, H]); const src = o.hair === 'none' ? null : o.hair || H; if (src) for (const p of src.parts) { if (p.k === 'hair') parts.push([p, src]); if (p.vol && o.hair) parts.push([{ ...p, ix: p.vol, k: 'vol' }, src]); }
  return parts.map(([p, S]) => {
    const g = new THREE.BufferGeometry(), hair = p.k !== 'head', Q = p.pos.slice(), P = new Float32Array(Q.length), W = new Float32Array(p.c * 4), J = new Uint16Array(p.c * 4), kk = o.k * (S === H ? 1 : H.eye / S.eye); if (hair && o.hair) for (let i = 0; i < Q.length; i += 3) { const e = 1.035; Q[i] *= e; Q[i + 1] = .02 + (Q[i + 1] - .02) * (Q[i + 1] > .02 ? e : 1); Q[i + 2] = -.088 + (Q[i + 2] + .088) * e; } if (!hair && o.hair && p.cut) p.cut.forEach((v, i) => { for (let a = 0; a < 3; a++) Q[v * 3 + a] = p.cutTo[i * 3 + a]; }); mould(Q, o.face, hair); for (let i = 0; i < p.c; i++) { for (let a = 0; a < 3; a++) P[i * 3 + a] = Q[i * 3 + a] * (hair ? kk : o.k) + o.at[a]; const w = sst(-.150, -.075, p.pos[i * 3 + 1]); const lo = hair ? 0 : 1 - sst(-.255, -.185, p.pos[i * 3 + 1]); J[i * 4] = o.iH; J[i * 4 + 1] = o.iN; J[i * 4 + 2] = o.iC; W[i * 4] = w; W[i * 4 + 1] = (1 - w) * (1 - lo); W[i * 4 + 2] = (1 - w) * lo; }
    let ix = p.ix; if (o.cap && hair) { const y0 = .040, y = j => p.pos[p.ix[j] * 3 + 1]; ix = []; for (let i = 0; i < p.ix.length; i += 3) if (Math.min(y(i), y(i + 1), y(i + 2)) < y0 && Math.max(y(i), y(i + 1), y(i + 2)) < y0 + .03) ix.push(p.ix[i], p.ix[i + 1], p.ix[i + 2]); ix = new Uint16Array(ix); }
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(p.nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(p.uv, 2)); g.setAttribute('eye', new THREE.BufferAttribute(p.pos, 3)); g.setAttribute('skinIndex', new THREE.BufferAttribute(J, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(W, 4)); g.setIndex(new THREE.BufferAttribute(ix, 1));
    if (!hair) { g.morphTargetsRelative = true; g.morphAttributes.position = EXPR.map(n => new THREE.BufferAttribute(p.morph[n] || new Float32Array(p.c * 3), 3)); } const m = new THREE.SkinnedMesh(g, mat(p, p.k === 'hair')); if (p.k === 'vol') m.material.side = 2; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData.k = p.k; m.userData.src = S;
    const u = m.material.userData.u; u.uHl.value = Math.max(.003, p.k === 'hair' ? S.hc || .02 : S.hl || .02); if (H.iris) u.uIr.value.set(...H.iris); return m;
  });
}
export function tintHead(ms, H, o) { for (const m of ms) { const u = m.material.userData.u; u.uS0.value.set((m.userData.src || H).skin || HEADS[H.n][0]); const hx = o.hairc || (o.scalp && m.userData.src === H && m.userData.k === 'head' ? o.scalp : null); u.uF.value.set(o.skin ? 1 : 0, hx ? 1 : 0, o.eye ? 1 : 0, o.beard || 0); if (o.skin) { const c = u.uS.value.set(o.skin), f = sst(.12, .55, lum(c)); c.r *= 1 - .20 * f; c.g *= 1 - .30 * f; c.b *= 1 - .36 * f; } if (hx) { const c = u.uH.value.set(hx), l = lum(c), f = o.hairc ? sst(.05, .5, l) : 0; c.lerp(new THREE.Color(l, l, l), .22 * f).multiplyScalar(1 - .42 * f); } if (o.eye) u.uE.value.set(o.eye); } }
export const HAIRY = HEADK.filter(k => ['m3', 'm4', 'm8', 'm10', 'm11', 'm12', 'm14', 'm15', 'm21', 'm23', 'm24', 'f1', 'f2', 'f3', 'f5', 'f6', 'f7', 'f8', 'f9', 'f10', 'f11', 'f12', 'f13', 'f14', 'f15', 'f16', 'f17', 'f18'].includes(k));
