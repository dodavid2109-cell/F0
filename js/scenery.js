// Living things, buildings and water. Leaves are scans of real branches, walls are photographs of real facades.
import * as THREE from 'three';
import { V3, rnd, merge, M4, bx, patch, rep, NOISE, tex, lerp } from './kit.js';

// ---------- trees made of leaf cards ----------
const CELL = { broad: [0, 0], dense: [1, 0], bough: [2, 0], palm: [0, 1], tuft: [1, 1], bark: [2, 1] };
class Cards {
  constructor() { this.p = []; this.n = []; this.t = []; this.c = []; this.w = []; this.i = []; }
  v(p, n, u, v, cell, c, w) { const [a, b] = CELL[cell]; this.p.push(...p); this.n.push(...n); this.t.push((a + .004 + u * .992) / 3, 1 - (b + 1 - (.004 + v * .992)) / 2); this.c.push(...c); this.w.push(w); return this.p.length / 3 - 1; }
  card(at, face, roll, w, h, cell, c, sway, soft) { // a square leaf cluster looking along `face`, lit as part of a round crown
    const f = new V3(...face).normalize(), r = new V3(0, 1, 0).cross(f); if (r.lengthSq() < .01) r.set(1, 0, 0); r.normalize(); const u = f.clone().cross(r), cs = Math.cos(roll), sn = Math.sin(roll), R = r.clone().multiplyScalar(cs).addScaledVector(u, sn), U = u.multiplyScalar(cs).addScaledVector(r, -sn), id = [];
    for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const p = [0, 1, 2].map(k => at[k] + R.getComponent(k) * (a - .5) * w + U.getComponent(k) * (b - .5) * h), n = new V3(p[0] - soft[0], (p[1] - soft[1]) * 1.1 + .5, p[2] - soft[2]).normalize(); id.push(this.v(p, n.toArray(), a, b, cell, c, sway)); } this.i.push(id[0], id[1], id[2], id[2], id[1], id[3]);
  }
  tube(P, R, sides, c) { const ring = P.map((p, i) => { const o = []; for (let k = 0; k <= sides; k++) { const a = k / sides * 6.2832, n = [Math.cos(a), 0, Math.sin(a)]; o.push(this.v([p[0] + n[0] * R[i], p[1], p[2] + n[2] * R[i]], n, k / sides, (p[1] * .22) % 1, 'bark', c, 0)); } return o; }); for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < sides; k++) { const [a, b] = [ring[i], ring[i + 1]]; this.i.push(a[k], b[k], a[k + 1], a[k + 1], b[k], b[k + 1]); } }
  strip(path, width, cell, c, sag) { // a frond or bough bent along a path, folded in a shallow V
    let prev; path.forEach((p, i) => { const t = i / (path.length - 1), a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)], d = new V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), s = new V3(0, 1, 0).cross(d).normalize(), row = [-1, 0, 1].map(k => { const q = [p[0] + s.x * k * width / 2, p[1] - Math.abs(k) * sag * width, p[2] + s.z * k * width / 2], n = new V3(p[0] * .15 + s.x * k * .5, 1, p[2] * .15 + s.z * k * .5).normalize(); return this.v(q, n.toArray(), .5 + k * .5, t, cell, c.map(x => x * (1 - .2 * (1 - t))), .25 + t); }); if (prev) for (let k = 0; k < 2; k++) this.i.push(prev[k], prev[k + 1], row[k], row[k], prev[k + 1], row[k + 1]); prev = row; });
  }
  geo() { const g = new THREE.BufferGeometry(), F = (a, n) => new THREE.Float32BufferAttribute(a, n); g.setAttribute('position', F(this.p, 3)); g.setAttribute('normal', F(this.n, 3)); g.setAttribute('uv', F(this.t, 2)); g.setAttribute('color', F(this.c, 3)); g.setAttribute('sway', F(this.w, 1)); g.setIndex(this.i); return g; }
}
function crown(R, o) { // trunk, a few limbs, then clusters over and inside an uneven ellipsoid
  const C = new Cards(), top = o.y; C.tube([[0, -.6, 0], [.05, o.trunk * .5, .03], [0, o.trunk, 0], [.1, top, .05]], [.34, .24, .20, .07].map(x => x * o.girth), 7, [.9, .82, .74]);
  for (let i = 0; i < 4; i++) { const a = i * 1.7 + R(), x = Math.cos(a) * o.rx * .55, z = Math.sin(a) * o.rx * .55; C.tube([[0, o.trunk * .8, 0], [x * .5, lerp(o.trunk, top, .4), z * .5], [x, top * .98, z]], [.12, .08, .03].map(q => q * o.girth), 4, [.8, .74, .68]); }
  for (let i = 0; i < o.n; i++) { const y = 1 - 2 * (i + .5) / o.n, a = i * 2.39996, q = Math.sqrt(1 - y * y), k = (i % 4 === 3 ? .5 : .86) * (.85 + R() * .3), d = [Math.cos(a) * q, y, Math.sin(a) * q], at = [d[0] * o.rx * k, top + d[1] * o.ry * k, d[2] * o.rx * k], s = o.size * (.8 + R() * .45), sh = .56 + .30 * (d[1] * .5 + .5) + .22 * k * R(); C.card(at, [d[0] + (R() - .5) * .9, d[1] * .8 + .25 + (R() - .5) * .6, d[2] + (R() - .5) * .9], R() * 6.28, s, s, o.cells[i % o.cells.length], o.tint.map(c => c * sh), .5 + .5 * k, [0, top - o.ry * .35, 0]); }
  return C.geo();
}
export function trees() {
  const R = rnd(77), G = {};
  G.round = crown(R, { y: 5, trunk: 2.3, girth: 1, rx: 2.6, ry: 2.1, size: 2.7, n: 40, cells: ['broad', 'broad', 'dense'], tint: [1.1, 1.12, 1] });
  G.tall = crown(R, { y: 5.9, trunk: 2.2, girth: .85, rx: 1.7, ry: 3.2, size: 2.2, n: 38, cells: ['dense', 'dense', 'broad'], tint: [1.05, 1.05, .95] });
  G.fall = crown(R, { y: 5, trunk: 2.3, girth: 1, rx: 2.6, ry: 2.1, size: 2.7, n: 40, cells: ['broad', 'dense'], tint: [2.5, 1.02, .45] });
  G.bush = (() => { const C = new Cards(); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = i ? .55 : 0; C.card([Math.cos(a) * r, .55 + R() * .35, Math.sin(a) * r], [Math.cos(a), .5, Math.sin(a)], R() * 6, 1.5, 1.4, i % 2 ? 'dense' : 'broad', [.85, .9, .8], .4, [0, -.2, 0]); } return C.geo(); })();
  G.tuft = (() => { const C = new Cards(); for (let i = 0; i < 3; i++) { const a = i * 1.047; C.card([0, .33, 0], [Math.sin(a), 0, Math.cos(a)], 0, .95, .75, 'tuft', [.62, .72, .5], .5, [0, -2, 0]); } return C.geo(); })();
  { const C = new Cards(); C.tube([[0, -.6, 0], [0, 3, 0], [0, 8.6, 0]], [.27, .17, .03], 7, [.85, .78, .72]); for (let t = 0; t < 13; t++) { const f = t / 12, y = 1.3 + 7.1 * f, L = lerp(2.7, .6, f ** .85), m = 6; for (let k = 0; k < m; k++) { const a = k / m * 6.283 + t * .83 + R() * .3, l = L * (.86 + R() * .28), c = Math.cos(a), s = Math.sin(a), sh = .72 + .34 * f + R() * .12; C.strip([[0, y + .15, 0], [c * l * .5, y + .02, s * l * .5], [c * l, y - .24 * l, s * l]], l * .92, 'bough', [sh, sh, sh], .20); } } C.strip([[0, 8, 0], [.02, 8.6, .02], [0, 9.3, 0]], .9, 'bough', [1.1, 1.1, 1.1], 0); G.pine = C.geo(); }
  { const C = new Cards(), P = [], Q = []; for (let i = 0; i <= 6; i++) { const t = i / 6; P.push([t * t * 1.0, -.6 + t * 7.8, 0]); Q.push(lerp(.24, .125, t ** .6)); } C.tube(P, Q, 7, [1.75, 1.6, 1.45]); for (let i = 0; i < 17; i++) { const a = i * 2.39996, lift = 1 - i / 17, l = 3.1 + R() * .7, c = Math.cos(a), s = Math.sin(a), path = []; for (let k = 0; k <= 5; k++) { const t = k / 5; path.push([1 + c * l * t * (1 - .12 * t), 7.15 + (.35 + 1.5 * lift) * t * 1.6 - (1.5 + 1.5 * (1 - lift)) * t * t * 1.55, s * l * t * (1 - .12 * t)]); } const sh = .52 + .36 * lift; C.strip(path, 1.75, 'palm', [sh * .92, sh, sh * .82], .30); } for (let i = 0; i < 5; i++) C.tube([[1 + Math.cos(i * 1.26) * .22, 6.8, Math.sin(i * 1.26) * .22], [1 + Math.cos(i * 1.26) * .24, 7.02, Math.sin(i * 1.26) * .24]], [.11, .08], 5, [.9, 1.2, .5]); G.palm = C.geo(); }
  return G;
}
let LM; export function leafMat() {
  if (LM) return LM; const t = new THREE.TextureLoader().load(new URL('../tex/leaves.webp', import.meta.url).href); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return LM = patch(new THREE.MeshStandardMaterial({ map: t, vertexColors: true, roughness: .72, side: 2, alphaTest: .4, alphaToCoverage: true }), 'leaf2', s => { rep(s, 'vertexShader', '#include <common>', '#include <common>\nattribute float sway;uniform float uT;varying float vSw;varying vec3 vWn;'); rep(s, 'vertexShader', '#include <begin_vertex>', '#include <begin_vertex>\nvSw=sway;\n#ifdef USE_INSTANCING\nvec2 ph=instanceMatrix[3].xz;vWn=mat3(instanceMatrix)*normal;\n#else\nvec2 ph=vec2(0.);vWn=normal;\n#endif\nfloat gu=.55+.45*sin(uT*.37+ph.x*.013+ph.y*.017);transformed.x+=sway*gu*(.11*sin(uT*1.5+ph.x*.7+position.y*.6)+.035*sin(uT*5.1+position.x*4.+ph.y));transformed.z+=sway*gu*(.08*sin(uT*1.2+ph.y*.8+position.y*.5)+.035*sin(uT*4.3+position.z*4.+ph.x));'); }, s => {
    rep(s, 'fragmentShader', '#include <common>', '#include <common>\nvarying float vSw;varying vec3 vWn;uniform vec3 uSun,uSunC;uniform float uWet;');
    rep(s, 'fragmentShader', '#include <alphatest_fragment>', '{vec2 q=fwidth(vMapUv)*vec2(1536.,1024.);float l=log2(max(max(q.x,q.y),1.));diffuseColor.a=vSw>0.?clamp((diffuseColor.a*(1.+l*.34)-.4)/max(fwidth(diffuseColor.a),.12)+.5,0.,1.):1.;if(diffuseColor.a<.35)discard;}');
    rep(s, 'fragmentShader', '#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);');
    rep(s, 'fragmentShader', '#include <emissivemap_fragment>', '{float back=pow(clamp(dot(normalize(vWn),-uSun)*.5+.5,0.,1.),2.)*step(.01,vSw);totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.15,1.2,.5)*uSunC*back*.16;}'); });
}

// ---------- buildings ----------
// layer: floors and window bays in one photograph, and how far the bays are shifted
const FL = [6, 6, 12, 12, 12, 8, 8, 5, 5, 2], FB = [6, 6, 16, 13, 8, 14, 16, 5, 5, 4], FO = [.5, .5, .5, .5, 0, 0, 0, 0, 0, 0]; let FT;
function facades(q) { // two texture arrays: colour, and (light, roughness, metal)
  if (FT) return FT; const z = q ? 512 : 256, n = 10, mk = (f, srgb) => { const d = new Uint8Array(z * z * n * 4).fill(srgb ? 128 : 0), t = new THREE.DataArrayTexture(d, z, z, n); t.format = THREE.RGBAFormat; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => { const c = document.createElement('canvas'); c.width = z; c.height = z; const x = c.getContext('2d', { willReadFrequently: true }); for (let i = 0; i < n; i++) { x.drawImage(im, 0, i * 512, 512, 512, 0, 0, z, z); d.set(x.getImageData(0, 0, z, z).data, i * z * z * 4); } t.needsUpdate = true; }; im.src = new URL('../tex/' + f + '.jpg', import.meta.url).href; return t; }; return FT = [mk('fac_c', true), mk('fac_p', false)];
}
export function facadeMat(q, low, high, shop) { // low and high: which layers short and tall buildings may wear
  const [c, p] = facades(q), m = new THREE.MeshStandardMaterial({ roughness: .8 }); m.userData.u = { tC: { value: c }, tP: { value: p }, uLow: { value: low }, uHigh: { value: high }, uShop: { value: shop ? 1 : 0 } };
  return patch(m, 'fac' + low.length + high.length, s => { rep(s, 'vertexShader', '#include <common>', '#include <common>\nvarying vec3 vL;varying vec3 vN2;varying vec3 vSc;flat varying float vS;'); rep(s, 'vertexShader', '#include <begin_vertex>', '#include <begin_vertex>\nvSc=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));vL=position;vN2=normal;vS=fract(sin(dot(floor(instanceMatrix[3].xz*4.),vec2(12.9,78.2)))*4375.5);'); }, s => {
    rep(s, 'fragmentShader', '#include <common>', `#include <common>
uniform mediump sampler2DArray tC,tP;uniform float uLow[${low.length}],uHigh[${high.length}],uShop,uLamp,uWet;varying vec3 vL,vN2,vSc;flat varying float vS;float ly9=0.,gEm=0.,gRo=.85,gMe=0.;vec3 gEc=vec3(0.);${NOISE}
const float FL[10]=float[10](${FL.map(x => x.toFixed(1))}),FB[10]=float[10](${FB.map(x => x.toFixed(1))}),FO[10]=float[10](${FO.map(x => x.toFixed(1))});`);
    rep(s, 'fragmentShader', '#include <color_fragment>', `#include <color_fragment>
{vec3 tint=diffuseColor.rgb;if(abs(vN2.y)<.5){bool xf=abs(vN2.x)>.5;float wd=xf?vSc.z:vSc.x,al=(xf?vL.z*sign(vN2.x)*-1.:vL.x*sign(vN2.z))+.5,H=vSc.y,y=(vL.y+.5)*H;
 int ly=H<24.?int(uLow[int(floor(vS*${low.length}.))]+.5):int(uHigh[int(floor(fract(vS*7.3)*${high.length}.))]+.5);float fh=3.3,gf=(uShop>.5&&H<30.)?4.3:0.;
 float fl=FL[ly],bays=FB[ly],bw=fl*fh/bays;float n=max(1.,floor(wd/bw+.5)),m=max(1.,floor((H-gf)/fh+.5));vec2 uv=vec2((al*n+FO[ly])/bays+floor(vS*13.)/bays,((y-gf)/(H-gf)*m)/fl+floor(vS*5.)/fl);vec3 q=vec3(uv.x,1.-uv.y,float(ly));
 if(y<gf){float w4=4.4;float n4=max(1.,floor(wd/w4+.5));q=vec3((al*n4+floor(vS*29.))/4.,(1.-y/gf)*.5+.5*step(.5,fract(vS*17.)),9.);ly=9;}
 vec2 dx=dFdx(q.xy),dy=dFdy(q.xy);if(ly==9){float k=clamp(1./max(length(dx),1e-4),0.,1.);dx*=k;}
 vec3 c=textureGrad(tC,q,dx,dy).rgb,k=textureGrad(tP,q,dx,dy).rgb;bool pl=ly>=7;float wall=smoothstep(.05,.30,dot(c,vec3(.33)));
 diffuseColor.rgb=pl&&ly<9?c*mix(vec3(1.),tint*1.12,wall):(c*1.9+.012)*mix(vec3(1.),tint*1.5,wall*.75+.15);if(ly==9)diffuseColor.rgb=c;
 gRo=k.g;gMe=k.b*.85;gEm=k.r;float win=hh(floor(vec2(al*n+vS*7.,(y-gf)/fh))+vS*31.);gEc=mix(vec3(1.,.58,.22),vec3(.55,.75,1.),step(.72,win))*step(.38,win+.25*step(6.5,float(ly)));if(ly==9)ly9=1.;if(ly==9)gEc=c*1.6+vec3(.25,.18,.08);
 float gr=smoothstep(0.,5.,y);diffuseColor.rgb*=mix(.7,1.,gr);diffuseColor.rgb*=.90+.16*ns(vec2(al*wd*.3,y*.07)+vS*50.);
 diffuseColor.rgb*=1.-.35*smoothstep(H-.5,H-.42,y)*(1.-smoothstep(H-.38,H-.3,y));
 }else{vec2 g=(vL.xz+.5)*vSc.xz;float e=min(min(g.x,vSc.x-g.x),min(g.y,vSc.z-g.y));diffuseColor.rgb=mix(vec3(.30,.30,.29),tint*.8,.25)*(.72+.45*ns(g*.35))*(e<.45?1.35:1.);gRo=.95;}
 diffuseColor.rgb*=1.-.22*uWet;}`);
    rep(s, 'fragmentShader', '#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(gRo,.06,1.)*(1.-.35*uWet);'); rep(s, 'fragmentShader', '#include <metalnessmap_fragment>', 'float metalnessFactor=gMe;');
    rep(s, 'fragmentShader', '#include <emissivemap_fragment>', 'totalEmissiveRadiance+=gEc*gEm*uLamp*(ly9>.5?.32:gRo>.7?.55:.7);'); });
}
export const tankGeo = () => merge([[new THREE.CylinderGeometry(.75, .8, 1.5, 10), '#17191b', M4(0, 1.9, 0)], [new THREE.CylinderGeometry(.3, .75, .3, 10), '#1f2224', M4(0, 2.8, 0)], bx(.5, .55, .5, .12, 1.2, .12, '#777b7d'), bx(-.5, .55, .5, .12, 1.2, .12, '#777b7d'), bx(.5, .55, -.5, .12, 1.2, .12, '#777b7d'), bx(-.5, .55, -.5, .12, 1.2, .12, '#777b7d')]);

// ---------- water: three drifting layers of a real wave spectrum, clear at the edges, foam where it meets land ----------
export function seaMat(o) { // o: depth texture (terrain height), its box, shallow and deep colours
  const m = new THREE.MeshStandardMaterial({ color: '#fff', roughness: .07, metalness: 0, transparent: true }); m.userData.u = { tW: { value: tex('water', false) }, tD: { value: o.depth }, uB: { value: new THREE.Vector4(...o.box) }, uDeep: { value: new THREE.Color(o.deep) }, uShal: { value: new THREE.Color(o.shallow) }, uY: { value: o.y } };
  return patch(m, 'sea2', s => { rep(s, 'vertexShader', '#include <common>', '#include <common>\nvarying vec3 vW;'); rep(s, 'vertexShader', '#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;'); }, s => {
    rep(s, 'fragmentShader', '#include <common>', '#include <common>\nvarying vec3 vW;uniform float uT,uY,uRain,uLamp;uniform sampler2D tW,tD;uniform vec4 uB;uniform vec3 uDeep,uShal;vec3 wN;float wR,wF,wD;');
    rep(s, 'fragmentShader', '#include <map_fragment>', `{vec2 p=vW.xz;float d=length(vW-cameraPosition);vec2 du=(p-uB.xy)/uB.zw;float gy=(du.x>0.&&du.x<1.&&du.y>0.&&du.y<1.)?texture2D(tD,du).r:-6.;wD=max(0.,uY-gy);
 vec3 a=texture2D(tW,p*.021+vec2(uT*.0085,uT*.004)).rgb,b=texture2D(tW,p.yx*.067+vec2(-uT*.017,uT*.011)).rgb,c=texture2D(tW,p*.23+vec2(uT*.031,-uT*.042)).rgb;float n1=exp(-d/1600.),n2=exp(-d/420.),n3=exp(-d/90.);
 vec2 g=(a.rg-.5)*.62*n1+(b.gr-.5)*.55*n2+(c.rg-.5)*(.45+.6*uRain)*n3;wN=normalize(vec3(g.x,1.,g.y));wR=.045+.20*(1.-n2)+.10*(1.-n1);
 float h=(a.b-.5)+(b.b-.5)*.6;float wave=sin(wD*2.6-uT*.9+a.b*5.)*.5+.5;wF=smoothstep(1.7,.1,wD)*smoothstep(.45,.95,wave*.55+c.b*.65)+smoothstep(.40,.62,h)*.35*n1;
 vec3 col=mix(uShal,uDeep,1.-exp(-wD*.62));col*=1.+h*.5;float fr=pow(1.-clamp(dot(normalize(cameraPosition-vW),wN),0.,1.),3.);col=mix(col,col*.6,fr);diffuseColor.rgb=mix(col,vec3(.86,.89,.88),clamp(wF,0.,.85));diffuseColor.a=max(smoothstep(.0,.9,wD)*.55+.42*smoothstep(.4,2.6,wD),wF)*step(.001,wD);}`);
    rep(s, 'fragmentShader', '#include <roughnessmap_fragment>', 'float roughnessFactor=mix(wR,.75,clamp(wF,0.,1.));'); rep(s, 'fragmentShader', '#include <normal_fragment_maps>', 'normal=normalize((viewMatrix*vec4(wN,0.)).xyz);'); });
}

// a spectator small enough to have thousands of
export function fan(up) { const list = [[.26, .62, .17, 0, .93, 0, 1], [.17, .22, .18, 0, 1.38, 0, 0], [.24, .62, .16, 0, .31, 0, 2]]; if (up) list.push([.07, .5, .07, .19, 1.45, 0, 0], [.07, .5, .07, -.19, 1.45, 0, 0]); const G = merge(list.map(([w, h, d, x, y, z]) => bx(x, y, z, w, h, d, '#fff'))), m = []; for (const q of list) for (let i = 0; i < 24; i++) m.push(q[6]); G.setAttribute('mat', new THREE.Float32BufferAttribute(m, 1)); return G; }
