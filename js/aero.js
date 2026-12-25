// What the air looks like. airflow.js solves it in the background, and this file draws the answer:
// pressure bands on the paint, ribbons that follow the air, vortices, the wake, a rolling road, and a smoke wand.
import * as THREE from 'three';
import { H, NX, NY, NZ, Z0, N, PTS, Flow, trace, airAt } from './airflow.js';

const LN = 128; // most ribbons ever drawn
const texF = (w, h, f = THREE.RGBAFormat, n = 4) => { const t = new THREE.DataTexture(new Float32Array(w * h * n), w, h, f, THREE.FloatType); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; };
export class Tunnel {
  constructor() {
    this.cp = new Uint8Array(N * 2); for (let i = 0; i < N; i++) this.cp[i * 2] = 128; const t = this.tex = new THREE.Data3DTexture(this.cp, NX, NY, NZ); t.format = THREE.RGFormat; t.type = THREE.UnsignedByteType; t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true;
    this.box = { min: new THREE.Vector3(0, 0, Z0), size: new THREE.Vector3(NX * H, NY * H, NZ * H) }; this.goal = null; this.now = new Float32Array(this.cp); this.moving = 0;
    this.A = texF(PTS, LN); this.B = texF(PTS, LN); this.DA = texF(PTS, LN, THREE.RGFormat, 2); this.DB = texF(PTS, LN, THREE.RGFormat, 2); this.mix = 1; this.count = 0; this.plain = 0; this.kind = new Float32Array(LN); this.busy = false; this.field = null; this.ver = 0; this.waits = [];
  }
  boot() { // a background worker does the sums. If the browser refuses, do them here
    try { this.w = new Worker(new URL('./airflow.js', import.meta.url), { type: 'module' }); this.w.onmessage = e => this.take(e.data); this.w.onerror = () => { this.w.terminate(); this.w = null; this.flow = new Flow(); this.busy = false; if (this.last) this.send(this.last()); }; } catch { this.w = null; this.flow = new Flow(); }
  }
  send(m) { this.busy = true; if (this.w) this.w.postMessage(m); else setTimeout(() => this.take(this.flow.run(m)), 0); }
  run(car, s, W, quick) {
    if (this.busy) return false; if (!this.w && !this.flow) this.boot();
    const make = () => { const g = (m, o = [0, 0, 0], r = 0) => ({ p: m.geometry.attributes.position.array.slice(), i: m.geometry.index.array.slice(), o, r }), f = car.flap; return { parts: [g(car.shell), ...(car.front.visible ? [g(car.front), g(car.rear)] : []), g(f, [0, f.position.y, f.position.z], .18 + s.rwAngle * Math.PI / 180 * .9)], wheels: car.wheels.filter(w => w.piv.position.x > 0).map(w => ({ x: w.piv.position.x, y: w.piv.position.y, z: w.piv.position.z, w: w.a === 'f' ? .15 : .19 })), body: [car.baseY, car.basePitch], s: structuredClone(s), zf: W(2.75), zr: W(-2.3), quick }; };
    this.last = make; this.send(make()); return true;
  }
  take(r) {
    this.busy = false; this.goal = r.cp; this.moving = 1; this.field = { v: r.v, L: r.L }; this.load = r.load;
    const k = this.mix, a = this.A.image.data, b = this.B.image.data, p = this.DA.image.data, q = this.DB.image.data, one = !this.count; if (!one) { for (let i = 0; i < a.length; i++) a[i] += (b[i] - a[i]) * k; for (let i = 0; i < p.length; i++) p[i] = k > .5 ? q[i] : p[i]; }
    b.set(r.P); q.set(r.D); if (one) { a.set(b); p.set(q); } this.count = r.count; this.plain = r.plain; this.kind.set(r.kind); this.mix = 0; for (const t of [this.A, this.B, this.DA, this.DB]) t.needsUpdate = true; this.ver++;
  }
  ease(dt) { // melt from the last answer to the new one
    if (this.mix < 1) this.mix = Math.min(1, this.mix + dt * 5); if (!this.moving || !this.goal) return; const k = 1 - Math.exp(-dt * 8), a = this.now, b = this.goal, o = this.cp; let far = 0; for (let i = 0; i < a.length; i++) { const d = b[i] - a[i]; if (d) { if (d < 1 && d > -1) a[i] = b[i]; else { a[i] += d * k; far = 1; } o[i] = a[i]; } } this.moving = far; this.tex.needsUpdate = true;
  }
}

// pressure colours: blue is fast air that pulls, red is slow air that pushes. Bands and fine lines mark equal steps, like a map
export const RAMP = `vec3 cpCol(float c){float t=clamp((c-.5)*2.5,-1.,1.);vec3 mid=vec3(.80,.84,.86);return t<0.?mix(mid,mix(vec3(.16,.62,.98),vec3(.10,.10,.86),smoothstep(.40,1.,-t)),smoothstep(0.,.50,-t)):mix(mid,mix(vec3(1.,.66,.16),vec3(.95,.07,.03),smoothstep(.40,1.,t)),smoothstep(0.,.50,t));}
vec3 cpBand(float c,float m){float x=c*24.,a=max(fwidth(x),1e-4),f=fract(x),e=min(f,1.-f)/a,far=smoothstep(.55,.16,a)*smoothstep(2.2,6.5,a/m);vec3 k=cpCol(mix(c,(floor(x)+.5)/24.,.8*far));return k*(1.-.34*far*(1.-smoothstep(.35,1.25,e)));}`;
const NOISE = `vec3 stir(vec3 p){return vec3(sin(p.y*2.1+p.z*1.3)+.5*sin(p.z*3.7-p.y*2.9),sin(p.z*1.9+p.x*1.7)+.5*sin(p.x*4.1+p.z*2.3),.6*sin(p.x*2.3+p.y*1.9))*.62;}`;
const SPEED = `vec3 airCol(float s){float t=clamp((s*s-1.)*1.25,-1.,1.);vec3 mid=vec3(.60,.74,.86);return t<0.?mix(mid,mix(vec3(1.,.62,.20),vec3(1.,.20,.08),smoothstep(.45,1.,-t)),smoothstep(.05,.60,-t)):mix(mid,mix(vec3(.16,.74,1.),vec3(.24,.32,1.),smoothstep(.45,1.,t)),smoothstep(.04,.55,t));}`;

class Ribbons {
  constructor(T) {
    this.T = T; const g = new THREE.InstancedBufferGeometry(), v = new Float32Array(PTS * 2 * 3), ix = []; for (let i = 0; i < PTS; i++) { v[i * 6] = v[i * 6 + 3] = i; v[i * 6 + 1] = -1; v[i * 6 + 4] = 1; if (i < PTS - 1) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); }
    g.setAttribute('position', new THREE.BufferAttribute(v, 3)); g.setIndex(ix); this.k = new THREE.InstancedBufferAttribute(T.kind, 1); g.setAttribute('kind', this.k); this.g = g; g.instanceCount = 0; this.root = new THREE.Group();
    this.u = { uA: { value: T.A }, uB: { value: T.B }, uDA: { value: T.DA }, uDB: { value: T.DB }, uMix: { value: 1 }, uT: { value: 0 }, uO: { value: 0 }, uPx: { value: .001 }, uCalm: { value: 1 } };
    for (const s of [1, -1]) {
      const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, transparent: true, depthWrite: false, side: 2, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { ...this.u, uS: { value: s } },
        vertexShader: `precision highp sampler2D;in float kind;uniform sampler2D uA,uB,uDA,uDB;uniform float uMix,uT,uPx,uS;out float vS,vT,vE,vI,vK,vW,vR;${NOISE}
          vec4 at(int i){ivec2 c=ivec2(clamp(i,0,${PTS - 1}),gl_InstanceID);vec4 p=mix(texelFetch(uA,c,0),texelFetch(uB,c,0),uMix);vec2 d=mix(texelFetch(uDA,c,0).rg,texelFetch(uDB,c,0).rg,uMix);float w=d.g*d.g;p.x*=uS;p.xyz+=stir(p.xyz*3.2+vec3(uS*3.,0.,uT*3.4))*w*.085;p.xyz+=stir(p.zxy*7.+vec3(0.,uT*6.,uS))*w*.025;return p;}
          void main(){int i=int(position.x);vec4 p=at(i),a=at(i-1),b=at(i+1);vec2 d=mix(texelFetch(uDA,ivec2(i,gl_InstanceID),0).rg,texelFetch(uDB,ivec2(i,gl_InstanceID),0).rg,uMix);vec4 v=viewMatrix*vec4(p.xyz,1.);vec3 t=mat3(viewMatrix)*(b.xyz-a.xyz);vec3 n=cross(t,v.xyz);n=length(n)>1e-7?normalize(n):vec3(0.,1.,0.);float px=-v.z*uPx,w=kind>.5?.0052:.0040;vW=min(1.,w/(px*.8));v.xyz+=n*position.y*max(w,px*.8);gl_Position=projectionMatrix*v;vS=d.r;vT=p.w;vE=position.y;vI=position.x/${PTS - 1}.;vK=kind;vR=fract(sin(float(gl_InstanceID)*12.99+uS*4.1)*4375.5);}`,
        fragmentShader: `precision highp float;in float vS,vT,vE,vI,vK,vW,vR;out vec4 o;uniform float uT,uO,uCalm;${SPEED}
          void main(){if(vS<0.)discard;float v=step(.5,vK),f=fract(vT*.42-uT*.62+vR),p=pow(f,5.)*smoothstep(1.,.975,f);float e=1.-vE*vE;vec3 c=airCol(vS);c=mix(c,mix(c,vec3(.72,.95,1.),.55),v);float a=(mix(.30,.46,v)+p*.95)*e*smoothstep(0.,.05,vI)*smoothstep(1.,.80,vI)*uO*mix(uCalm,1.,v*.4)*(.45+.55*vW);o=vec4(c*a*(1.+p*.9),a*.62);}` })); m.frustumCulled = false; m.renderOrder = 6; this.root.add(m);
    }
  }
  tick() { const T = this.T, u = this.u; this.g.instanceCount = T.count; if (this.ver !== T.ver) { this.ver = T.ver; this.k.needsUpdate = true; } u.uMix.value = T.mix * T.mix * (3 - 2 * T.mix); }
}

const SL = 20, SP = 150, SN = 7000; // smoke: strands, points along each, puffs
class Smoke {
  constructor() {
    const g = new THREE.BufferGeometry(), v = new Float32Array(SN * 3), r = new Float32Array(SN * 3); for (let i = 0; i < SN; i++) { v[i * 3] = i % SL; v[i * 3 + 1] = Math.random(); v[i * 3 + 2] = Math.random(); r[i * 3] = Math.random() * 2 - 1; r[i * 3 + 1] = Math.random() * 2 - 1; r[i * 3 + 2] = Math.random() * 2 - 1; } g.setAttribute('position', new THREE.BufferAttribute(v, 3)); g.setAttribute('rnd', new THREE.BufferAttribute(r, 3));
    this.P = texF(SP, SL); this.D = texF(SP, SL, THREE.RGFormat, 2); this.p = new Float32Array(SP * SL * 4); this.d = new Float32Array(SP * SL * 2); this.at = new THREE.Vector3(.12, .55, 1.6); this.to = this.at.clone(); this.o = 0; this.first = true; this.dirty = 1;
    this.u = { uP: { value: this.P }, uD: { value: this.D }, uT: { value: 0 }, uO: { value: 0 }, uPx: { value: 900 } };
    this.root = new THREE.Points(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: this.u,
      vertexShader: `precision highp sampler2D;in vec3 rnd;uniform sampler2D uP,uD;uniform float uT,uPx;out float vA,vS;${NOISE}
        void main(){float t=fract(position.y+uT*.42),f=t*${SP - 1}.;int i=int(f),l=int(position.x);float k=fract(f);ivec2 a=ivec2(i,l),b=ivec2(min(i+1,${SP - 1}),l);vec4 p=mix(texelFetch(uP,a,0),texelFetch(uP,b,0),k);vec2 da=texelFetch(uD,a,0).rg,d=mix(da,texelFetch(uD,b,0).rg,k);float w=d.g;p.xyz+=rnd*(.010+.016*t+.075*w)+(stir(p.xyz*2.6+vec3(0.,0.,uT*3.4))*.13+stir(p.zxy*6.+uT*4.)*.045)*w*w;p.y=max(.01,p.y);vec4 v=viewMatrix*vec4(p.xyz,1.);gl_Position=projectionMatrix*v;gl_PointSize=min(120.,uPx*(.040+.050*t+.11*w)*(.7+.6*position.z)/-v.z);vA=(da.r<0.?0.:1.)*smoothstep(0.,.03,t)*smoothstep(1.,.72,t)/(1.+w*2.2);vS=d.r;}`,
      fragmentShader: `precision highp float;in float vA,vS;out vec4 o;uniform float uO;${SPEED}void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;float a=(1.-r)*(1.-r)*.15*vA*uO;vec3 c=mix(vec3(.93,.96,.98),airCol(vS),.42);o=vec4(c*a,a);}` })); this.root.frustumCulled = false; this.root.renderOrder = 7;
  }
  tick(dt, on, F, px) {
    this.o += ((on ? 1 : 0) - this.o) * Math.min(1, dt * 6); this.root.visible = this.o > .01 && !this.first; this.u.uO.value = this.o; this.u.uT.value += dt; this.u.uPx.value = px; if (!on || !F) return;
    const gap = this.at.distanceTo(this.to); this.at.lerp(this.to, 1 - Math.exp(-dt * 16)); if (gap > .002 || this.F !== F) this.dirty = 1; this.F = F;
    if (this.dirty) { // walk upstream from the finger, then let a small bundle go from there
      this.dirty = 0; const o = [0, 0, 0, 0]; let { x, y, z } = this.at; for (let i = 0; i < 130 && z < 5; i++) { airAt(F, x, y, z, o); const s = Math.hypot(o[0], o[1], o[2]); if (s < .06) { z += .03; y += .004; continue; } const e = .032 / s; x -= o[0] * e; y = Math.max(.03, y - o[1] * e); z -= o[2] * e; }
      for (let l = 0; l < SL; l++) { const a = l * 2.4, r = .034 * Math.sqrt((l + .5) / SL); trace(F, x + Math.cos(a) * r, Math.max(.02, y + Math.sin(a) * r), z, SP, .055, this.p, this.d, l * SP, false); } this.live = 1;
    }
    if (this.live) { const P = this.P.image.data, D = this.D.image.data; let far = 0; for (let i = 0; i < SP; i++) { const k = this.first ? 1 : 1 - Math.exp(-dt * 26 / (1 + i / SP * 9)); for (let l = 0; l < SL; l++) { const c = l * SP + i; for (let q = 0; q < 4; q++) { const e = this.p[c * 4 + q] - P[c * 4 + q]; P[c * 4 + q] += e * k; if (e > .002 || e < -.002) far = 1; } D[c * 2] = this.d[c * 2]; D[c * 2 + 1] = this.d[c * 2 + 1]; } } this.first = false; this.live = far; this.P.needsUpdate = this.D.needsUpdate = true; }
  }
}

export class AirStage {
  constructor(T) {
    this.T = T; this.root = new THREE.Group(); this.o = 0; this.calm = 1; this.lines = new Ribbons(T); this.smoke = new Smoke(); this.root.add(this.lines.root, this.smoke.root);
    const mk = (w, h, body, f, order) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, transparent: true, depthWrite: false, side: 2, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { uAir: { value: T.tex }, uMin: { value: T.box.min }, uSize: { value: T.box.size }, uO: { value: 0 }, uT: { value: 0 } }, vertexShader: 'out vec3 w;out vec2 u;void main(){w=(modelMatrix*vec4(position,1.)).xyz;u=uv;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', fragmentShader: `precision highp float;precision highp sampler3D;in vec3 w;in vec2 u;out vec4 o;uniform sampler3D uAir;uniform vec3 uMin,uSize;uniform float uO,uT;${RAMP}${NOISE}vec2 air(vec3 q){q.x=abs(q.x);return texture(uAir,(q-uMin)/uSize).rg;}void main(){${body}}` })); f(m); m.renderOrder = order; this.root.add(m); return m; };
    // the rolling road, with the pressure the car leaves on it
    this.road = mk(5, 9.6, 'vec2 A=air(vec3(w.x+.03*sin(w.z*5.+uT*9.)*smoothstep(-2.,-4.,w.z),.05,w.z));float c=A.r,s=abs(c-.5)*2.5,x=A.g*8.,xa=max(fwidth(x),1e-4),wl=(1.-smoothstep(.4,1.4,min(fract(x),1.-fract(x))/xa))*smoothstep(.08,.2,A.g);vec2 e=smoothstep(vec2(0.),vec2(.24,.16),u)*smoothstep(vec2(0.),vec2(.24,.16),1.-u);float m=e.x*e.y,in3=step(abs(w.x),1.58);vec2 g=vec2(w.x*2.,(w.z+uT*2.2)*2.);vec2 d=abs(fract(g)-.5),a=fwidth(g);float l=max(1.-smoothstep(0.,1.5,(.5-d.x)/a.x),1.-smoothstep(0.,1.5,(.5-d.y)/a.y));float k=smoothstep(.06,.55,s)*.62*in3;vec3 col=cpBand(c,length(fwidth(w)))*k*.8+vec3(.36,.42,.47)*l*.20*(1.-k)+vec3(.62,.70,.76)*(wl*.20+A.g*.07)*in3;o=vec4(col*m*uO,(k*.8+l*.12)*m*uO);', m => { m.rotation.x = -Math.PI / 2; m.position.set(0, .012, -.5); }, 3);
    // three panes standing in the wake, like the scans a real team takes behind the car
    this.pane = [-2.75, -3.45, -4.15].map((z, n) => mk(2.6, 1.6, `vec3 q=w;q+=stir(vec3(w.xy*4.,uT*2.4+${n}.*2.))*.028;q.z=w.z;float t=air(q).g;vec2 e=smoothstep(vec2(0.),vec2(.10,.02),u)*smoothstep(vec2(0.),vec2(.10,.12),1.-u);float x=t*9.,a=max(fwidth(x),1e-4),f=fract(x),l=1.-smoothstep(.4,1.4,min(f,1.-f)/a);float s=smoothstep(.10,.72,t);vec3 c=mix(vec3(.16,.30,.95),mix(vec3(.95,.45,.15),vec3(1.,.13,.06),smoothstep(.45,.85,t)),smoothstep(.18,.55,t));float k=(s*.20+l*.40*smoothstep(.06,.16,t))*e.x*e.y*uO*${[.9, .7, .5][n]};o=vec4(c*k,k*.55);`, m => { m.position.set(0, .8, z); }, 4));
  }
  tick(dt, on, smoke, cam, hpx) {
    this.o += ((on ? 1 : 0) - this.o) * Math.min(1, dt * 5); this.calm += ((smoke ? .16 : 1) - this.calm) * Math.min(1, dt * 5); this.root.visible = this.o > .01; if (!this.root.visible) return;
    const have = this.T.count ? 1 : 0, px = 2 * Math.tan(cam.fov * Math.PI / 360) / hpx, L = this.lines; L.tick(); L.u.uT.value += dt; L.u.uO.value = this.o * have; L.u.uCalm.value = this.calm; L.u.uPx.value = px;
    this.road.material.uniforms.uO.value = this.o; for (const m of this.pane) m.material.uniforms.uO.value = this.o * have * (.35 + .65 * this.calm); for (const m of [this.road, ...this.pane]) m.material.uniforms.uT.value += dt; this.smoke.tick(dt, on && smoke, this.T.field, 1 / px);
  }
}
