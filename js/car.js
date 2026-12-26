// The car: geometry you can reshape, paint made in the shader, wheels, moving flaps.
// Car space: +Z is forward, +Y is up, +X is the driver's left. Units are metres.
import * as THREE from 'three';
import { COMPOUNDS } from './design.js';
import { RAMP } from './aero.js';
import { logo, number } from './letter.js';
import { makeHelmet, dressHelmet } from './people.js';
import { Cockpit } from './cockpit.js';

// Body, wheels and road cars live in one zipped file: differences between neighbors, low bytes first, then high bytes.
const [HEAD, BIN, AT] = await (async () => {
  for (let n = 0; ; n++) try { const r = await fetch(new URL('../models/car.bin', import.meta.url)); if (!r.ok) throw r.status; const b = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), l = new DataView(b).getUint32(0, true); return [JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, l))), new Uint8Array(b), 4 + l]; } catch (e) { if (n > 3) throw e; await new Promise(r => setTimeout(r, 700 * (n + 1))); }
})();
export function unpack(name) {
  const m = HEAD[name], c = m.c, k3 = c * 3, u16 = (at, n, k, out, f) => { let q = AT + at; for (let z = 0; z < k; z++) { let v = 0; for (let i = z; i < n; i += k, q++) { const d = BIN[q] | BIN[q + n] << 8; v = v + (d >> 1 ^ -(d & 1)) & 65535; out[i] = f(v); } } return out; };
  const P = u16(m.p, k3, 3, new Float32Array(k3), v => (v << 16 >> 16) * m.s), N = new Float32Array(k3); { let q = AT + m.n; for (let z = 0; z < 3; z++) { let v = 0; for (let i = z; i < k3; i += 3) { v = v + BIN[q++] & 255; N[i] = (v << 24 >> 24) / 127; } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setIndex(new THREE.BufferAttribute(u16(m.x, m.i, 1, new Uint16Array(m.i), v => v), 1)); if (m.m != null) g.setAttribute('mat', new THREE.BufferAttribute(Float32Array.from(BIN.subarray(AT + m.m, AT + m.m + c)), 1));
  return g;
}
// a soft-edged box on a small canvas. Drawn as the shadow of something off the edge, because Safari has no blur filter
export function soft(w, h, r, blur, color, taper) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.shadowColor = color; x.shadowBlur = blur * 2; x.shadowOffsetX = w * 3; x.fillStyle = '#000'; x.beginPath(); if (taper) x.ellipse(r[0] + r[2] / 2 - w * 3, r[1] + r[3] / 2, r[2] / 2, r[3] / 2, 0, 0, 7); else x.rect(r[0] - w * 3, r[1], r[2], r[3]); x.fill(); if (taper) { x.shadowColor = 'transparent'; x.globalCompositeOperation = 'destination-in'; const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#000'); g.addColorStop(1, 'transparent'); x.fillStyle = g; x.fillRect(0, 0, w, h); } return new THREE.CanvasTexture(c); }
const cache = {};
const geo = n => cache[n] ||= unpack(n);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const sm = (a, b, t) => { t = clamp((t - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;

// The 2026 rules ask for a shorter, narrower car. Shapes are drawn at the old length, then drawn in: W maps old z to new.
export const W = z => z < -1.3 ? z + .2 : z < -.3 ? -1.1 + (z + 1.3) * .8 : z < .75 ? z : z < 1.25 ? .75 + (z - .75) * .76 : z - .12;
const shrink = g => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, W(p.getZ(i))); return g; };

// ---------- paint ----------
const GLSL = `
uniform vec3 uBase,uSecond,uAccent; uniform float uPattern,uFinish,uCrOn; uniform sampler2D uDecal,uCrest;
float dk(vec2 u,float a,float b){return u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.?texture2D(uDecal,vec2(u.x,1.-mix(b,a,u.y))).r:0.;}
vec3 ink(vec3 c,float m){return mix(c,mix(vec3(.92),vec3(.010),smoothstep(.27,.33,dot(c,vec3(.2126,.7152,.0722)))),m);}
// a busy pattern goes quiet under the lettering; w is half the width of that quiet patch
vec3 stick(vec3 c,vec2 u,float a,float b,float w){vec2 e=abs(u-.5);float f=uPattern>1.5&&uPattern<3.5||uPattern>6.5?1.:0.,m=(1.-smoothstep(w-.05,w+.05,e.x))*(1.-smoothstep(.46,.70,e.y));return ink(mix(c,uBase,f*m),dk(u,a,b));}
varying vec3 vO; varying float vA; varying vec3 vON; varying float vK; varying vec3 vRW; varying vec3 vRN; uniform highp sampler3D uAir; uniform float uAirOn,uDim; uniform vec3 uAMin,uASize;
${RAMP}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 shards(vec2 p){vec2 i=floor(p),f=fract(p);float m=9.,m2=9.;float id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);vec2 o=vec2(h21(i+g),h21(i+g+7.7));float d=length(g+o-f);if(d<m){m2=m;m=d;id=h21(i+g+3.1);}else if(d<m2)m2=d;}return vec3(m,m2-m,id);}
float ln(float d,float w){float a=fwidth(d);return 1.-smoothstep(w-a,w+a,abs(d));}
vec3 livery(vec3 p){
  float ax=abs(p.x);vec2 q=vec2(p.z,p.y+ax*.55);vec3 c=uBase;
  if(uPattern<.5){c=mix(c,uAccent,ln(q.y-.62-.05*p.z,.012));}
  else if(uPattern<1.5){float d=q.x*.8+q.y*1.5;float a=fwidth(d);float t=smoothstep(.1-a,.1+a,d)-smoothstep(.75-a,.75+a,d);c=mix(c,uSecond,t);c=mix(c,uAccent,ln(d+.03,.035)+ln(d-.88,.035));}
  else if(uPattern<2.5){float t=smoothstep(-1.6,1.9,p.z+q.y*.6);vec2 g=vec2(q.x+q.y,q.x-q.y)*13.;float r=length(fract(g)-.5);float a=fwidth(r);c=mix(uBase,uSecond,smoothstep(r-a,r+a,t*.86-.08));c=mix(c,uAccent,ln(q.y-.36,.010));}
  else if(uPattern<3.5){vec2 g=q*4.2;vec2 f=fract(g)-.5;float k=mod(floor(g.x)+floor(g.y),2.);float r=length(f);float t=k<.5?ln(fract(r*6.)-.5,.2)*step(r,.46):max(ln(abs(f.x)-abs(f.y),.05),step(max(abs(f.x),abs(f.y)),.12));float fade=smoothstep(.55,-.9,p.z);c=mix(uBase,uSecond,t*fade);c=mix(c,uAccent,step(1.25,p.z)*step(q.y,.52)*step(ax,.2));}
  else if(uPattern<4.5){float y=q.y-.02*sin(p.z);c=mix(uBase,uSecond,max(ln(y-.60,.035),ln(y-.74,.035)));c=mix(c,uAccent,step(p.z,-1.35)*step(.62,p.y));}
  else if(uPattern<5.5){vec3 s=shards(q*vec2(2.2,3.6));c=s.z<.42?uBase:(s.z<.8?uSecond:uAccent);c*=mix(.72,1.,smoothstep(.0,.035,s.y));}
  else if(uPattern<6.5){float a=fwidth(p.x);c=mix(uBase,uSecond,smoothstep(-a,a,p.x));c=mix(c,uAccent,ln(p.x,.018));}
  else{vec2 g=q*9.;vec2 f=fract(g);float k=mod(floor(g.x)+floor(g.y),2.);float e=k<.5?f.x:f.y;float t=smoothstep(.15,.25,e)-smoothstep(.75,.85,e);c=mix(uBase,uSecond,t*.9*smoothstep(1.7,-.6,p.z));c=mix(c,uAccent,ln(q.y-.40,.018));}
  return c;}
`;
// one sheet per car, cut into rows: the number, the car's name and up to three sponsors. The paint decides whether each one shows dark or light
const ROWS = [[0, .34], [.34, .505], [.505, .67], [.67, .835], [.835, 1]];
export function decals(p, hi) {
  const N = hi ? 1024 : 512, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), row = (i, f) => { const [a, b] = ROWS[i]; f((a + b) / 2 * N, (b - a) * N); }; x.fillStyle = '#000'; x.fillRect(0, 0, N, N);
  row(0, (y, h) => number(x, p.number, p.nf || 0, N / 2, y, N * .94, h * .88, '#fff')); [p.name, ...[...(p.sp || OURS.get()), 'Harmattan Tires'].slice(0, 3)].forEach((n, i) => row(i + 1, (y, h) => logo(x, n, N / 2, y, N * .96, h * (i ? .82 : .62), '#fff')));
  const t = new THREE.CanvasTexture(c, undefined, undefined, undefined, undefined, undefined, THREE.RedFormat); t.anisotropy = hi ? 8 : 4; return t;
}
export const OURS = { get: () => [] }; // the companies on your own car
function paintMaterial(hi) {
  const m = hi ? new THREE.MeshPhysicalMaterial({ clearcoat: 1, clearcoatRoughness: .06 }) : new THREE.MeshStandardMaterial();
  m.side = THREE.DoubleSide;
  m.userData.u = { uBase: { value: new THREE.Color() }, uSecond: { value: new THREE.Color() }, uAccent: { value: new THREE.Color() }, uPattern: { value: 0 }, uFinish: { value: 1 }, uDecal: { value: null }, uCrest: { value: null }, uCrOn: { value: 0 }, uAir: { value: null }, uAirOn: { value: 0 }, uDim: { value: 1 }, uAMin: { value: new THREE.Vector3() }, uASize: { value: new THREE.Vector3(1, 1, 1) } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, m.userData.u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float kind,ao;varying float vA;varying vec3 vO;varying vec3 vON;varying float vK;varying vec3 vRW;varying vec3 vRN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;vO.z=position.z<-1.1?position.z-.2:position.z<-.3?-1.3+(position.z+1.1)/.8:position.z<.75?position.z:position.z<1.13?.75+(position.z-.75)/.76:position.z+.12;vON=normal;vK=kind;vA=ao;vRW=(modelMatrix*vec4(position,1.)).xyz;vRN=mat3(modelMatrix)*normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + GLSL).replace('#include <map_fragment>', `
      float ax=abs(vO.x);float carbon=0.;vec3 col,fN=vON*(gl_FrontFacing?1.:-1.);
      if(vK<.5){
        col=livery(vO);
        float fl=max(smoothstep(.172,.166,vO.y),step(.52,ax)*smoothstep(.222,.215,vO.y));
        float halo=step(.715,vO.y)*step(-.02,vO.z-(vO.y-.76)*.9)*step(vO.z,1.4);
        float arms=max(step(mix(.214,.148,smoothstep(1.35,2.15,vO.z)),ax)*step(1.3,vO.z),step(mix(.30,.125,smoothstep(-1.5,-1.86,vO.z)),ax)*step(vO.z,-1.38)*step(vO.y,.66));
        float tub=step(ax,.20)*step(-.05,vO.z)*step(vO.z,.72)*step(vO.y,.632)*step(.2,vO.y);
        float tail=step(vO.z,-1.80-(vO.y-.30)*.9)*step(ax,.31)*step(vO.y,.80),cam=step(1.085,vO.y);
        carbon=max(max(fl,halo),max(max(arms,tub),max(tail,cam)));
        if(uCrOn>.5&&vON.y>.5&&ax<.11){vec2 u=vec2(vO.x/.18+.5,(vO.z-1.99)/-.20+.5);if(u.y>0.&&u.y<1.&&u.x>0.&&u.x<1.){vec4 t=texture2D(uCrest,u);col=mix(col,t.rgb,t.a);}}
        if(vO.z<-2.22&&vO.y>.448&&vO.y<.575&&ax<.08){carbon=0.;col=mix(vec3(.10,.085,.075),vec3(.30,.27,.24),smoothstep(-2.40,-2.24,vO.z));}
        float sd=sign(vO.x);
        if(abs(vON.x)>.18){
          col=stick(col,vec2((vO.z*-sd-.88*sd)/.56+.5,(vO.y-.702)/.19),0.,.34,.24);
          if(uCrOn>.5){vec2 u=vec2((vO.z*-sd-.42*sd)/.17+.5,(vO.y-.90)/.17+.5);if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){vec4 t=texture2D(uCrest,u);col=mix(col,t.rgb,t.a);}}
          if(ax>.4)col=stick(col,vec2((vO.z*-sd+.03*sd)/.98+.5,(vO.y-.394)/.162),.505,.67,.50);
          else col=stick(col,vec2((vO.z*-sd+1.24*sd)/.46+.5,(vO.y-.462)/.076),.67,.835,.50);
        }
      } else if(vK<1.5){col=vec3(.02);carbon=1.;}
      else if(vK<2.5){col=uAccent;if(abs(vO.y)<.12&&vO.z>-.3)col=ink(col,dk(vec2(vO.x*(fN.y<0.?-1.:1.)/.76+.5,(-vO.z-.056)/.1254),.34,.505));}
      else if(vK<3.5)col=uSecond;
      else if(vK>4.5){float a=fwidth(vO.y),lim=vO.z<0.?.80:.30,sd=sign(vO.x);col=mix(uBase,uAccent,smoothstep(lim-a,lim+a,vO.y));if(fN.x*vO.x>0.)col=ink(col,vO.z<0.?dk(vec2((vO.z*-sd-2.22*sd)/.32+.5,(vO.y-.71)/.053),.67,.835):dk(vec2((vO.z*-sd+2.70*sd)/.44+.5,(vO.y-.185)/.0726),.835,1.));}
      else {col=uBase;if(vON.y>.4)col=ink(col,dk(vec2(vO.x/.40+.5,(vO.z-2.60)/-.136),0.,.34));}
      vec2 w=vO.zy*150.+vO.x*100.;float tw=mix(mod(floor(w.x)+floor(w.y),2.),.5,smoothstep(.35,.9,max(fwidth(w.x),fwidth(w.y))));
      if(vK<.5){float a=fwidth(vO.z)+.0008,seam=0.;seam=max(seam,1.-smoothstep(.0014,.0014+a,abs(vO.z-1.62)));seam=max(seam,(1.-smoothstep(.0014,.0014+a,abs(vO.z+.62)))*step(.45,vO.y));seam=max(seam,(1.-smoothstep(.0014,.0014+a,abs(vO.z-.98+ax*.35)))*step(.34,ax));float b=fwidth(vO.y)+.0008;seam=max(seam,(1.-smoothstep(.0014,.0014+b,abs(vO.y-.47-.05*vO.z)))*step(vO.z,-.2)*step(-1.5,vO.z)*step(.2,ax));col*=1.-.55*seam;if(abs(vON.z)>.93&&vO.y>.80&&ax<.10&&vO.z<.2)col=vec3(.004);}
      col=mix(col,vec3(.014)+.012*tw,carbon);col*=mix(1.,vA,.55);
      if(uAirOn>.01){vec3 q=vRW+normalize(vRN)*.040*(gl_FrontFacing?1.:-1.);vec3 qn=normalize(vRN),ta=normalize(abs(qn.y)>.8?cross(qn,vec3(1.,0.,0.)):cross(qn,vec3(0.,1.,0.)))*.035,tb=cross(qn,ta);vec3 q0=q;float cp=0.;for(int i=0;i<5;i++){q=q0+(i==1?ta:i==2?-ta:i==3?tb:i==4?-tb:vec3(0.));q.x=abs(q.x);cp+=texture(uAir,(q-uAMin)/uASize).r*.2;}col=mix(col,cpBand(cp-.02,length(fwidth(vRW)))*uDim,uAirOn);carbon=mix(carbon,0.,uAirOn);}
      diffuseColor.rgb=col;`)
      .replace('#include <aomap_fragment>', 'float aoK=mix(1.,vA,1.-uAirOn);reflectedLight.indirectDiffuse*=aoK;reflectedLight.indirectSpecular*=mix(.25,1.,aoK*aoK);\n#ifdef USE_CLEARCOAT\nclearcoatSpecularIndirect*=mix(.2,1.,aoK*aoK);\n#endif')
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor=uFinish<.5?.62:(uFinish<1.5?.30:(uFinish<2.5?.34:.10));roughnessFactor=mix(roughnessFactor,.46+.10*fract((floor(vO.z*90.)+floor(vO.y*90.))*.5),carbon);`)
      .replace('#include <metalnessmap_fragment>', `float metalnessFactor=uFinish<1.5?.0:(uFinish<2.5?.65:1.);metalnessFactor=mix(metalnessFactor,.0,carbon);`).replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat*=1.-.82*carbon;\n#endif');
  };
  m.customProgramCacheKey = () => 'paint' + hi;
  return m;
}
let TN; const tireName = () => { if (TN) return TN; const c = document.createElement('canvas'); c.width = 512; c.height = 90; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 512, 90); logo(x, 'Harmattan Tires', 256, 45, 490, 84, '#fff'); TN = new THREE.CanvasTexture(c, undefined, undefined, undefined, undefined, undefined, THREE.RedFormat); TN.anisotropy = 8; return TN; };
export function wheelMaterial() {
  const m = new THREE.MeshStandardMaterial({ roughness: .8 });
  m.userData.u = { uName: { value: tireName() }, uRim: { value: new THREE.Color('#222') }, uComp: { value: new THREE.Color('#f3c21b') }, uHeat: { value: 0 }, uWear: { value: 0 }, uCut: { value: 0 }, uAir: { value: null }, uAirOn: { value: 0 }, uAMin: { value: new THREE.Vector3() }, uASize: { value: new THREE.Vector3(1, 1, 1) } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, m.userData.u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;varying vec3 vRW;varying vec3 vRN;varying float vHand;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvHand=sign(determinant(mat3(modelMatrix)));vO=position;vRW=(modelMatrix*vec4(position,1.)).xyz;vRN=mat3(modelMatrix)*normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;varying vec3 vRW;varying vec3 vRN;varying float vHand;uniform sampler2D uName;uniform vec3 uRim,uComp;uniform float uHeat,uWear,uCut;uniform highp sampler3D uAir;uniform float uAirOn;uniform vec3 uAMin,uASize;' + RAMP)
      .replace('#include <map_fragment>', `float r=length(vO.yz),an=atan(vO.y,vO.z);vec3 col=vec3(.022);float rim=1.-smoothstep(.236,.242,r);
        float sp=smoothstep(.75,.85,abs(sin(an*5.)));col=mix(col,mix(uRim,uRim*.35,sp*step(.07,r)*step(r,.2)),rim);
        if(vO.x>.05){float b=smoothstep(.262,.267,r)-smoothstep(.292,.297,r);float g=step(.35,abs(sin(an*1.5+.4)));col=mix(col,uComp,b*g*.92);float a3=mod(an+.4,2.0944)-1.0472;vec2 u=vec2(a3*vHand*.314/.150+.5,(r-.3005)/.0265);if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.)col=mix(col,vec3(.86),texture2D(uName,u).r);}
        if(abs(vO.x)<.2&&r>.335){col=mix(vec3(.015,.0155,.017),vec3(.040),uWear);if(uCut>.5){float q=abs(vO.x),a=fract(an*(uCut>1.5?5.73:7.64)+q*(uCut>1.5?5.5:3.5)),g=max(smoothstep(.36,.42,abs(a-.5)),max(1.-smoothstep(.004,.008,abs(q-.045)),uCut>1.5?1.-smoothstep(.004,.008,abs(q-.105)):0.));col=mix(vec3(.050),vec3(.006),g);}}
        if(uAirOn>.01){vec3 q=vRW+normalize(vRN)*.05;q.x=abs(q.x);float cp=texture(uAir,(q-uAMin)/uASize).r;vec3 k=cpBand(cp,length(fwidth(vRW)));float s=smoothstep(.04,.40,abs(cp-.5)*2.5);col=mix(col,k*mix(.10,.85,s),uAirOn*mix(.92,.35,rim));}
        diffuseColor.rgb=col;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.98,.35,rim);')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=vec3(1.,.16,.02)*uHeat*rim*smoothstep(.06,.13,r)*(.35+.65*sp);');
  };
  m.customProgramCacheKey = () => 'wheel3';
  return m;
}

// ---------- shapes built from the design ----------
class Mesher {
  constructor() { this.p = []; this.k = []; this.i = []; }
  grid(nu, nv, f, kind, closeV = false) { // f(u,v)->[x,y,z]
    const b = this.p.length / 3;
    for (let a = 0; a <= nu; a++) for (let c = 0; c <= nv; c++) { const q = f(a / nu, c / nv); this.p.push(q[0], q[1], q[2]); this.k.push(kind); }
    for (let a = 0; a < nu; a++) for (let c = 0; c < nv; c++) { const o = b + a * (nv + 1) + c, r = o + nv + 1; this.i.push(o, o + 1, r, r, o + 1, r + 1); }
  }
  geo() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('kind', new THREE.Float32BufferAttribute(this.k, 1));
    g.setAttribute('ao', new THREE.Float32BufferAttribute(new Float32Array(this.k.length).fill(1), 1)); g.setIndex(this.i); g.computeVertexNormals(); return g;
  }
}
// closed airfoil loop, v 0..1, chord c, nose at z=0 running backwards, pitched up at the back by ang
function foil(v, c, ang, camber = .09, thick = .11) {
  const up = v < .5, t = up ? 1 - v * 2 : (v - .5) * 2, x = t * t * (3 - 2 * t) * .4 + t * .6;
  const th = thick * 2.6 * (.2969 * Math.sqrt(x) - .126 * x - .3516 * x * x + .2843 * x ** 3 - .1036 * x ** 4) * .9 + .004, cam = -camber * 4 * x * (1 - x);
  const y = (cam + (up ? th : -th) * .5) * c, z = x * c, s = Math.sin(ang), k = Math.cos(ang);
  return [y * k + z * s, -(z * k - y * s)];
}
function buildFront(d, hi) {
  const M = new Mesher(), S = d.fwSpan / 2, E = Math.round(d.fwElements), nu = hi ? 26 : 8, nv = hi ? 18 : 6, a = d.fwAngle * Math.PI / 180;
  for (let e = 0; e < E; e++) for (const sd of [1, -1]) {
    const u0 = e ? .17 : 0;
    M.grid(nu, nv, (u, v) => {
      const w = lerp(u0, 1, u), ch = (e ? .15 : .27) * (1 - .18 * w), lift = e ? .10 * (1 - sm(.1, .75, w)) : 0;
      const an = (e ? a * .55 + e * .17 * (.4 + a * 1.4) : .05 + a * .16) * lerp(.55, 1, sm(.1, .5, w));
      const f = foil(sd > 0 ? v : 1 - v, ch, an);
      return [sd * w * S, .165 + e * .036 * (1 + a * 1.2) + lift + f[0] + .012 * Math.sin(w * 3.1), 3.17 - .30 * w ** 1.6 - (e ? .19 + (e - 1) * .115 : 0) + f[1]];
    }, e === 0 ? 1 : e === E - 1 ? 2 : 3);
  }
  for (const sd of [1, -1]) { // endplates, rolled outwards at the top
    M.grid(hi ? 10 : 3, hi ? 12 : 4, (u, v) => { const t = v < .5 ? v * 2 : 2 - v * 2, o = v < .5 ? .006 : -.006; const z = 2.95 - u * .52, y = .115 + t * (.17 + .15 * sm(0, .6, u)); return [sd * (S + o * .7 + .045 * t * t), y, z]; }, 5);
  }
  // nose: a wide, low blade that meets the wing
  M.grid(hi ? 26 : 8, hi ? 28 : 10, (u, v) => {
    const z = lerp(2.18, 3.2, u), t = sm(0, 1, u), end = Math.sqrt(Math.max(0, 1 - Math.max(0, (u - .86) / .14) ** 2));
    const hw = lerp(.139, .118, t) * (end * .75 + .25 * (end > 0 ? end : 0)), top = lerp(.476, .245, t ** .82), bot = lerp(.272, .188, t ** .6), cy = (top + bot) / 2, hh = (top - bot) / 2 * Math.max(end, .02);
    const an = v * Math.PI * 2, c = Math.cos(an), s = Math.sin(an), n = .62; return [Math.sign(c) * Math.abs(c) ** n * hw, cy + Math.sign(s) * Math.abs(s) ** n * hh, z];
  }, 4);
  return shrink(M.geo());
}
function buildRear(d, hi) {
  const M = new Mesher(), S = .49, E = Math.round(d.rwElements), H = d.rwHeight, a = d.rwAngle * Math.PI / 180, nu = hi ? 20 : 6, nv = hi ? 18 : 6;
  const dip = u => -.05 * (1 - (2 * u - 1) ** 4);
  M.grid(nu, nv, (u, v) => { const f = foil(v, .30, .06 + a * .35, .12); return [lerp(-S, S, u), H - .10 + dip(u) + f[0], -2.08 + f[1]]; }, 1);
  M.grid(nu, nv, (u, v) => { const f = foil(v, .2, .15, .1); return [lerp(-.37, .37, u), .42 + f[0] + dip(u) * .4, -2.02 + f[1]]; }, 1);
  if (E > 2) M.grid(nu, nv, (u, v) => { const f = foil(v, .16, .22, .1); return [lerp(-.36, .36, u), .50 + f[0] + dip(u) * .4, -2.14 + f[1]]; }, 3);
  for (const sd of [1, -1]) M.grid(hi ? 10 : 3, hi ? 20 : 6, (u, v) => {
    const t = v < .5 ? v * 2 : 2 - v * 2, o = v < .5 ? .006 : -.006, y = lerp(.30, H + .055, t), w = lerp(.375, S + .008, sm(.15, .7, t));
    return [sd * (w + o), y, lerp(-2.0 - .05 * (1 - t), -2.44 + .10 * (1 - sm(0, .35, t)), u)];
  }, 5);
  for (const sd of [1, -1]) M.grid(6, 2, (u, v) => [sd * .05 + (v - .5) * .014, lerp(.55, H - .08, u), -1.78 - .42 * Math.sin(u * 1.4)], 1), M.grid(6, 2, (u, v) => [sd * .05 + (v - .5) * .014, lerp(.55, H - .08, u), -1.92 - .30 * Math.sin(u * 1.4)], 1);
  // shark fin
  const fh = d.fin * .30;
  if (fh > .02) M.grid(hi ? 18 : 5, 4, (u, v) => { const z = lerp(-.55, -1.86, u), y0 = lerp(.90, .60, sm(0, 1, u)), y1 = Math.max(y0 + .01, lerp(1.0, .74 + fh, sm(0, .7, u))); const t = v < .5 ? v * 2 : 2 - v * 2; return [(v < .5 ? .005 : -.005), lerp(y0, y1, t), z]; }, 2);
  return shrink(M.geo());
}
function buildFlap(d, hi) { // the moving element, pivoting at its nose
  const M = new Mesher(), S = .485; M.grid(hi ? 20 : 6, hi ? 16 : 6, (u, v) => { const f = foil(v, .19, 0, .1); return [lerp(-S, S, u), f[0] - .05 * (1 - (2 * u - 1) ** 4), f[1]]; }, 2); return M.geo();
}
const SHADE = new Uint8Array(HEAD.shade.n); for (let i = 0, v = 0, q = AT + HEAD.shade.p; i < SHADE.length; i++) SHADE[i] = v = v + BIN[q + i] & 255; // how much light reaches each point of the bodywork
function morphBody(src, d) {
  const g = src.clone(), p = g.attributes.position, w = (d.pods - .5) * .16, up = (d.pods - .5) * .05, cool = (d.cooling - .5);
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const a = Math.abs(x), s = Math.sign(x);
    const pod = sm(.26, .55, a) * sm(1.0, .55, z) * sm(-1.6, -.8, z) * sm(.17, .25, y); x += s * w * pod; y += up * pod * sm(.4, .6, y);
    const tail = sm(-.5, -1.4, z) * sm(-2.0, -1.6, z) * sm(.28, .4, y) * sm(.02, .12, a) * sm(.45, .3, a); x += s * cool * .07 * tail; y += cool * .03 * tail;
    if (y < .21 && a > .45) y += (d.floor - .6) * .06 * sm(.45, .7, a) * sm(-1.6, -1, z);
    p.setXYZ(i, x, y, W(z));
  }
  if (!g.attributes.ao) { const b = p.count === SHADE.length ? SHADE : null, a = new Float32Array(p.count).fill(1); if (b) for (let i = 0; i < p.count; i++) a[i] = b[i] / 255; g.setAttribute('ao', new THREE.BufferAttribute(a, 1)); }
  if (!g.attributes.kind) g.setAttribute('kind', new THREE.BufferAttribute(new Float32Array(p.count), 1));
  return g;
}
const lum = c => { const k = new THREE.Color(c); return k.r * .2126 + k.g * .7152 + k.b * .0722; };
let blob;
const blobTex = () => { if (blob) return blob; return blob = soft(64, 128, [14, 14, 36, 100], 7, '#000'); };

export const AXLE = { fz: 1.802, rz: -1.599, fx: .765, rx: .715, y: .362 };
export class Car {
  constructor(design, hi = true) {
    this.hi = hi; this.root = new THREE.Group(); this.body = new THREE.Group(); this.root.add(this.body);
    this.mat = paintMaterial(hi); this.wmat = wheelMaterial();
    const mk = (g, m, par) => { const o = new THREE.Mesh(g, m); o.castShadow = true; o.receiveShadow = hi; par.add(o); return o; };
    this.shell = mk(new THREE.BufferGeometry(), this.mat, this.body); this.front = mk(new THREE.BufferGeometry(), this.mat, this.body); this.rear = mk(new THREE.BufferGeometry(), this.mat, this.body); this.flap = mk(new THREE.BufferGeometry(), this.mat, this.body);
    const hm = this.helmet = makeHelmet(hi); hm.position.set(0, .70, .20); hm.rotation.x = -.04; this.body.add(hm);
    this.rain = mk(new THREE.BoxGeometry(.078, .115, .016), new THREE.MeshStandardMaterial({ color: '#400', emissive: '#ff0100', emissiveIntensity: .3, toneMapped: false }), this.body); this.rain.position.set(0, .357, -2.293);
    this.wheels = [['f', 1], ['f', -1], ['r', 1], ['r', -1]].map(([a, s]) => {
      const piv = new THREE.Group(), w = new THREE.Mesh(geo('w' + a + (hi ? '' : 'L')), this.wmat); w.castShadow = true; w.scale.x = s;
      piv.position.set(s * (a === 'f' ? AXLE.fx : AXLE.rx), AXLE.y, a === 'f' ? AXLE.fz : AXLE.rz); piv.add(w); this.root.add(piv); return { piv, w, a };
    });
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 6.2), new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, opacity: .75, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })); sh.rotation.x = -Math.PI / 2; sh.position.set(0, .025, .35); sh.renderOrder = 2; this.root.add(sh); this.blob = sh;
    this.glow = null; this.flapNow = 0; this.setDesign(design);
  }
  setDesign(d) { this.design = d; this.setShape(d.shape); this.setPaint(d.paint); }
  setShape(s) {
    const put = (m, g) => { m.geometry.dispose(); m.geometry = g; };
    put(this.shell, morphBody(geo(this.hi ? 'body' : 'bodyL'), s)); put(this.front, buildFront(s, this.hi)); put(this.rear, buildRear(s, this.hi)); put(this.flap, buildFlap(s, this.hi));
    if (!this.hi) { const G = [this.shell, this.front, this.rear].map(m => m.geometry), out = new THREE.BufferGeometry(); for (const [k, n] of [['position', 3], ['normal', 3], ['kind', 1], ['ao', 1]]) { const a = new Float32Array(G.reduce((x, g) => x + g.attributes[k].array.length, 0)); let o = 0; for (const g of G) { a.set(g.attributes[k].array, o); o += g.attributes[k].array.length; } out.setAttribute(k, new THREE.BufferAttribute(a, n)); } const ix = []; let b = 0; for (const g of G) { const I = g.index.array; for (let i = 0; i < I.length; i++) ix.push(I[i] + b); b += g.attributes.position.count; } out.setIndex(ix); put(this.shell, out); this.front.visible = this.rear.visible = false; }
    this.s = s; this.flap.position.set(0, s.rwHeight - .035 + s.rwAngle * .0006, -2.05); this.pose(this.flapNow);
    this.body.position.y = (s.ride - 34) / 1000; this.body.rotation.x = s.rake * Math.PI / 180 * .5; this.baseY = this.body.position.y; this.basePitch = this.body.rotation.x;
  }
  setPaint(p) {
    const u = this.mat.userData.u; u.uBase.value.set(p.base); u.uSecond.value.set(p.second); u.uAccent.value.set(p.accent); u.uPattern.value = p.pattern; u.uFinish.value = p.finish;
    u.uDecal.value?.dispose(); u.uDecal.value = decals(p, this.hi);
    if (this.hi) { this.mat.clearcoat = p.finish === 0 ? .0 : 1; }
    this.wmat.userData.u.uRim.value.set(p.rim); if (!this.drv) dressHelmet(this.helmet.material, { a: p.helmet, b: p.base, c: p.second, p: 1 }, p.name, p.number, p.nf);
    if (p.glow && this.hi) { if (!this.glow) { this.glow = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 7), new THREE.MeshBasicMaterial({ map: blobGlow(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); this.glow.rotation.x = -Math.PI / 2; this.glow.position.set(0, .035, .3); this.glow.renderOrder = 3; this.root.add(this.glow); } this.glow.material.color.set(p.accent); }
    if (this.glow) this.glow.visible = !!p.glow;
  }
  setDriver(look) { this.drv = look; if (look.badge) { const u = this.mat.userData.u; u.uCrest.value?.dispose(); const t = u.uCrest.value = new THREE.CanvasTexture(look.badge); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; u.uCrOn.value = 1; } dressHelmet(this.helmet.material, look.helmet, (look.name || '').split(' ').at(-1), look.num, look.nf); if (this.hi) { this.pit ||= new Cockpit(this.body); this.pit.dress(look); } }
  setTyre(c, wear = 0) { const u = this.wmat.userData.u; u.uComp.value.set(COMPOUNDS[c].color); u.uWear.value = wear; u.uCut.value = c === 'W' ? 2 : c === 'I' ? 1 : 0; }
  pose(f) { this.flapNow = f; this.flap.rotation.x = .18 + this.s.rwAngle * Math.PI / 180 * .9 + (f < 0 ? f * .75 : f * .5) * (f < 0 ? Math.min(1, .25 + this.s.rwAngle / 22) : 1); } // -1 open, 0 normal, 1 standing up
  wheel(spin, steer, heat = 0) { for (const w of this.wheels) { w.w.rotation.x = spin; if (w.a === 'f') w.piv.rotation.y = steer; } this.wmat.userData.u.uHeat.value = heat; }
  attitude(pitch, roll, bump) { this.body.rotation.x = this.basePitch + pitch; this.body.rotation.z = roll; this.body.position.y = this.baseY + bump; }
}
let gl; const blobGlow = () => { if (gl) return gl; return gl = soft(64, 128, [16, 20, 32, 88], 12, '#fff'); };
export { geo, sm, lerp, clamp };
