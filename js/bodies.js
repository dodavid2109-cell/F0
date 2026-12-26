// Bodies, clothes and movement from the Microsoft Rocketbox library (MIT): real skeletons, photographed fabric, motion captured idles.
import * as THREE from 'three';
import { RIG, BONES, PARENT } from './rig.js';
export { RIG, BONES, PARENT };
export const WARD = { m: ['Race suit', 'T-shirt', 'Track jacket', 'Shirt', 'Hoodie', 'Denim jacket'], f: ['Race suit', 'T-shirt', 'Leather jacket', 'Blazer', 'Hoodie', 'Tank top'] };
const cache = {}, ready = {}, pad = x => x + (4 - x % 4) % 4, get = async f => { const r = await fetch(new URL('../bodies/' + f + '.bin', import.meta.url)); if (!r.ok) throw Error('no ' + f); const B = await r.arrayBuffer(), n = new DataView(B).getUint32(0, true); return [B, JSON.parse(new TextDecoder().decode(new Uint8Array(B, 4, n))), 4 + n]; };
const pic = async (u, srgb) => { const b = new Blob([u.slice()], { type: 'image/webp' }); let im; try { im = await createImageBitmap(b); } catch { im = new Image(); im.src = URL.createObjectURL(b); await im.decode(); } const t = new THREE.Texture(im); t.flipY = false; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; return t; };
export const bodyNow = id => ready[id];
export const loadBody = id => cache[id] ||= (async () => {
  const [B, H, s] = await get(id); let o = s; const c = H.c, take = (T, n) => { const a = new T(B, o, n); o += pad(a.byteLength); return a; }, S = 2 / 32767, F = (a, k) => Float32Array.from(a, v => v * k);
  H.pos = F(take(Int16Array, c * 3), S); H.nor = F(take(Int8Array, c * 3), 1 / 127); H.uv = F(take(Int16Array, c * 2), 1 / 30000); H.rest = F(take(Int16Array, c * 3), S); H.wi = Uint16Array.from(take(Uint8Array, c * 4)); H.ww = take(Uint8Array, c * 4).slice(); H.mat = Float32Array.from(take(Uint8Array, c)); H.ix = take(Uint16Array, H.ni).slice();
  H.tex = await pic(new Uint8Array(B, o, H.w[0]), true); o += pad(H.w[0]); H.mask = await pic(new Uint8Array(B, o, H.w[1])); return ready[id] = H;
})().catch(e => { delete cache[id]; throw e; });
const MO = {}; export const motionNow = g => MO[g]?.C;
const clips = ([B, H, o]) => { const C = {}; for (const k in H.clips) { const [a, n] = H.clips[k], q = new Int16Array(B, o + a, n * 49 * 4), h = new Float32Array(B.slice(o + a + pad(n * 49 * 8), o + a + pad(n * 49 * 8) + n * 12)); let x = 0, z = 0; for (let i = 0; i < n; i++) { x += h[i * 3] / n; z += h[i * 3 + 2] / n; } for (let i = 0; i < n; i++) { h[i * 3] -= x; h[i * 3 + 2] -= z; } C[k] = { n, q, h, fps: H.fps }; } return C; };
export const loadMotion = g => (MO[g] ||= { p: get('motion_' + g).then(x => MO[g].C = clips(x)).catch(() => { MO[g] = null; }) }).p;
const MV = {}; export const loadMoves = g => MV[g] ||= loadMotion(g).then(() => get('moves_' + g)).then(x => Object.assign(MO[g].C, clips(x))).catch(() => { MV[g] = null; });
// everything a person needs before they can be drawn
export const wardrobe = (g, fit) => g + (WARD[g][fit] ? fit : 0);
export function clothMat() { // photographed cloth: the top, the trousers and the skin can each take a colour
  const U = { tM: { value: null }, uTop: { value: new THREE.Color() }, uLeg: { value: new THREE.Color() }, uSkin: { value: new THREE.Color() }, uSk0: { value: new THREE.Color() }, uK: { value: new THREE.Vector4() }, uTag: { value: null } }, m = new THREE.MeshStandardMaterial({ roughness: .86 }); m.userData.u = U;
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 rest;varying vec3 vR;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR=rest;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vR;uniform sampler2D tM,uTag;uniform vec3 uTop,uLeg,uSkin,uSk0;uniform vec4 uK;float gS=0.;').replace('#include <map_fragment>', `#include <map_fragment>
  {vec3 c=diffuseColor.rgb,k=texture2D(tM,vMapUv).rgb;float l=dot(c,vec3(.2126,.7152,.0722));
   if(uK.x>0.)c=mix(c,uTop*clamp(pow(l/uK.x,.72),.22,1.55),k.r);if(uK.y>0.)c=mix(c,uLeg*clamp(pow(l/uK.y,.72),.22,1.55),k.b);
   c=mix(c,uSkin*pow(clamp(c/uSk0,vec3(.02),vec3(3.)),vec3(.9)),k.g);gS=k.g;
   if(uK.z>.5&&abs(vR.x)<.15&&vR.y>1.05&&vR.y<1.47){float fr=step(0.,vR.z);vec2 u=vec2(vR.x*(fr*2.-1.)/.30+.5,(vR.y-1.05)/.42);vec4 t=texture2D(uTag,vec2(u.x*.5+(fr>.5?0.:.5),u.y));c=mix(c,t.rgb*clamp(.55+.45*l/max(uK.x,.02),.5,1.15),t.a*k.r);}
   diffuseColor.rgb=c;}`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.55,gS);').replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n{float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);reflectedLight.indirectDiffuse+=(diffuseColor.rgb*.6+.02)*rim*.30;}'); }; m.customProgramCacheKey = () => 'cloth3'; return m; }
