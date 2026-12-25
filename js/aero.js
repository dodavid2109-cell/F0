// A small wind tunnel. It marks where the car is in a 3D grid, solves for smooth air flowing around it,
// adds the lift each wing makes and the dirty air behind, then traces streamlines and reads surface pressure.
import * as THREE from 'three';
const H = .085, NX = 17, NY = 19, NZ = 92, X0 = 0, Y0 = 0, Z0 = -3.9, N = NX * NY * NZ, ID = (i, j, k) => i + NX * (j + NY * k), clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export class Tunnel {
  constructor() {
    this.phi = new Float32Array(N); for (let k = 0; k < NZ; k++) for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) this.phi[ID(i, j, k)] = -k; // air moves towards -z
    this.solid = new Uint8Array(N); this.cp = new Uint8Array(N).fill(128); this.vx = new Float32Array(N); this.vy = new Float32Array(N); this.vz = new Float32Array(N);
    const t = this.tex = new THREE.Data3DTexture(this.cp, NX, NY, NZ); t.format = THREE.RedFormat; t.type = THREE.UnsignedByteType; t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true;
    this.box = { min: new THREE.Vector3(X0, Y0, Z0), size: new THREE.Vector3(NX * H, NY * H, NZ * H) }; this.first = true;
    this.goal = new Float32Array(N).fill(128); this.now = new Float32Array(N).fill(128); this.moving = 0;
  }
  mark(car) { // stamp every triangle of the visible car into the grid
    const S = this.solid.fill(0), put = (x, y, z) => { const i = Math.floor(Math.abs(x) / H), j = Math.floor(y / H), k = Math.floor((z - Z0) / H); if (i < NX && j >= 0 && j < NY && k >= 0 && k < NZ) S[ID(i, j, k)] = 1; };
    const go = (g, ox = 0, oy = 0, oz = 0, rx = 0) => { const P = g.attributes.position.array, I = g.index.array, c = Math.cos(rx), s = Math.sin(rx); for (let t = 0; t < I.length; t += 3) { const a = I[t] * 3, b = I[t + 1] * 3, d = I[t + 2] * 3, L = Math.max(Math.abs(P[a] - P[b]) + Math.abs(P[a + 1] - P[b + 1]) + Math.abs(P[a + 2] - P[b + 2]), Math.abs(P[a] - P[d]) + Math.abs(P[a + 1] - P[d + 1]) + Math.abs(P[a + 2] - P[d + 2])), n = Math.min(12, Math.ceil(L / H)); for (let u = 0; u <= n; u++) for (let v = 0; v <= n - u; v++) { const q = n ? u / n : 0, w = n ? v / n : 0, e = 1 - q - w; const x = P[a] * e + P[b] * q + P[d] * w, y = P[a + 1] * e + P[b + 1] * q + P[d + 1] * w, z = P[a + 2] * e + P[b + 2] * q + P[d + 2] * w; put(x + ox, y * c - z * s + oy, y * s + z * c + oz); } } };
    go(car.shell.geometry); go(car.front.geometry); go(car.rear.geometry); go(car.flap.geometry, 0, car.flap.position.y, car.flap.position.z, car.flap.rotation.x);
    for (const w of car.wheels) { if (w.piv.position.x < 0) continue; const { x, y, z } = w.piv.position, hw = w.a === 'f' ? .19 : .24; for (let a = x - hw; a <= x + hw; a += H * .6) for (let r = 0; r <= .355; r += H * .6) for (let q = 0; q < 6.28; q += .35) put(a, y + Math.sin(q) * r, z + Math.cos(q) * r); }
  }
  solve(it) { // the flow potential: every open cell settles to the average of its open neighbours
    const p = this.phi, S = this.solid, w = 1.72, dx = 1, dy = NX, dz = NX * NY; for (let n = 0; n < it; n++) for (let f = 0; f < 2; f++) for (let k = 1; k < NZ - 1; k++) for (let j = 0; j < NY; j++) for (let i = (j + k + f) & 1; i < NX; i += 2) { const c = i + NX * (j + NY * k); if (S[c]) continue; let s = 0, m = 0; if (i > 0 && !S[c - dx]) { s += p[c - dx]; m++; } if (i < NX - 1 && !S[c + dx]) { s += p[c + dx]; m++; } if (j > 0 && !S[c - dy]) { s += p[c - dy]; m++; } if (j < NY - 1 && !S[c + dy]) { s += p[c + dy]; m++; } if (!S[c - dz]) { s += p[c - dz]; m++; } if (!S[c + dz]) { s += p[c + dz]; m++; } if (m) p[c] += w * (s / m - p[c]); }
  }
  field(s, W) { // velocity from the potential, plus wing lift and wakes. W maps design z to real z
    const p = this.phi, S = this.solid, { vx, vy, vz } = this, stF = Math.max(0, s.fwAngle - 15 - s.fwElements * 3.2) / 10, stR = Math.max(0, s.rwAngle - 14 - s.rwElements * 5) / 12, fz = W(2.75), rz = W(-2.3), gF = .30 * (s.fwAngle / 30 + .15) * (1 - Math.min(.7, stF)), gR = .62 * (s.rwAngle / 30 + .12) * (1 - Math.min(.7, stR)); this.stall = [stF, stR];
    const d = (c, o, lo, hi) => { const a = lo && !S[c - o], b = hi && !S[c + o]; return a && b ? (p[c + o] - p[c - o]) / 2 : a ? p[c] - p[c - o] : b ? p[c + o] - p[c] : 0; };
    for (let k = 0; k < NZ; k++) { const z = Z0 + (k + .5) * H; for (let j = 0; j < NY; j++) { const y = (j + .5) * H; for (let i = 0; i < NX; i++) { const c = ID(i, j, k), x = (i + .5) * H; if (S[c]) { vx[c] = vy[c] = vz[c] = 0; continue; } let a = d(c, 1, i > 0, i < NX - 1), b = d(c, NX, j > 0, j < NY - 1), e = d(c, NX * NY, k > 0, k < NZ - 1); // wings throw air upwards behind themselves
      const f = (zw, yw, half, g, reach) => { const back = zw - z; if (back < -.35) return 0; const on = 1 / (1 + Math.exp(-back / .09)), span = 1 / (1 + Math.exp((x - half) / .09)); return g * on * span * Math.exp(-(((y - yw - Math.max(0, back) * g * .55) / .34) ** 2)) * Math.exp(-Math.max(0, back) / reach); };
      b += f(fz, .28, s.fwSpan / 2, gF, .9) + f(rz, s.rwHeight - .05, .5, gR, 2.6); const tip = Math.exp(-(((x - s.fwSpan / 2) / .16) ** 2)) * Math.exp(-(((y - .3) / .25) ** 2)); if (z < fz) a += .16 * gF * 3 * tip * Math.exp(-(fz - z) / .8);
      const wake = z < -2 ? .42 * Math.exp(-((x / .75) ** 4)) * Math.exp(-(((y - .45) / .5) ** 4)) * Math.min(1, (-2 - z) / .4) * Math.exp(-(-2 - z) / 3.2) : 0; e *= 1 - wake; vx[c] = a; vy[c] = b; vz[c] = e; } } }
    const q = new Float32Array(N); for (let c = 0; c < N; c++) q[c] = S[c] ? -9 : Math.sqrt(vx[c] ** 2 + vy[c] ** 2 + vz[c] ** 2); // spread values one cell into the bodywork so the surface can read them
    for (let r = 0; r < 2; r++) { const o = q.slice(); for (let k = 1; k < NZ - 1; k++) for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const c = ID(i, j, k); if (o[c] > -5) continue; let a = 0, m = 0; for (const [n, ok] of [[c - 1, i > 0], [c + 1, i < NX - 1], [c - NX, j > 0], [c + NX, j < NY - 1], [c - NX * NY, 1], [c + NX * NY, 1]]) if (ok && o[n] > -5) { a += o[n]; m++; } if (m) q[c] = a / m; } }
    const g = this.goal; for (let c = 0; c < N; c++) { const v = q[c] < -5 ? 1 : q[c]; g[c] = clamp(128 + (1 - v * v) * 118, 0, 255); }
    for (let r = 0; r < 2; r++) for (const [o, lim] of [[1, NX], [NX, NY], [NX * NY, NZ]]) { const t = g.slice(); for (let c = 0; c < N; c++) { const u = o === 1 ? c % NX : o === NX ? Math.floor(c / NX) % NY : Math.floor(c / o); g[c] = t[c] * .5 + (u > 0 ? t[c - o] : t[c]) * .25 + (u < lim - 1 ? t[c + o] : t[c]) * .25; } }
    this.moving = 1;
  }
  // ease the picture towards the latest answer, so edits melt from one state to the next
  ease(dt) { if (!this.moving) return; const k = 1 - Math.exp(-dt * 7), a = this.now, b = this.goal; let far = 0; for (let i = 0; i < N; i++) { const d = b[i] - a[i]; a[i] += d * k; this.cp[i] = a[i]; if (d > 1.5 || d < -1.5) far = 1; } this.moving = far; this.tex.needsUpdate = true; }
  run(car, s, W, quick) { this.mark(car); this.solve(this.first ? 150 : quick ? 26 : 70); this.first = false; this.field(s, W); }
}

// colour of the air: blue is fast and low pressure, red is slow and high pressure, clear is undisturbed
export const RAMP = 'vec3 cpCol(float c){float t=clamp((c-.5)*2.5,-1.,1.);vec3 mid=vec3(.90,.92,.94);return t<0.?mix(mid,mix(vec3(.30,.72,1.),vec3(.05,.12,.95),smoothstep(.35,1.,-t)),smoothstep(0.,.55,-t)):mix(mid,mix(vec3(1.,.66,.24),vec3(1.,.10,.04),smoothstep(.35,1.,t)),smoothstep(0.,.55,t));}';
export class AirSheets { // three soft slices of air: along the middle of the car, over the ground, and across the wake
  constructor(T) {
    this.root = new THREE.Group(); this.o = 0; const mk = (w, h, f) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h, 1, 1), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, transparent: true, depthWrite: false, side: 2, uniforms: { uAir: { value: T.tex }, uMin: { value: T.box.min }, uSize: { value: T.box.size }, uO: { value: 0 }, uT: { value: 0 }, uK: { value: 1 } }, vertexShader: 'out vec3 w;out vec2 u;void main(){w=(modelMatrix*vec4(position,1.)).xyz;u=uv;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', fragmentShader: 'precision highp sampler3D;in vec3 w;in vec2 u;out vec4 o;uniform sampler3D uAir;uniform vec3 uMin,uSize;uniform float uO,uT,uK;' + RAMP + 'void main(){vec3 q=w;q.x=abs(q.x);vec3 p=(q-uMin)/uSize;float c=texture(uAir,p).r;c+=.012*sin(w.z*2.6+uT*3.2+w.y*2.);float s=abs(c-.5)*2.5;vec2 e=smoothstep(vec2(0.),vec2(.16,.22),u)*smoothstep(vec2(0.),vec2(.16,.22),1.-u);float a=smoothstep(.03,.75,s)*e.x*e.y*uO*uK;o=vec4(cpCol(c),a*.82);\n#include <colorspace_fragment>\n}'.replace('#include <colorspace_fragment>', '') })); f(m); m.renderOrder = 5; this.root.add(m); return m; };
    mk(7.4, 1.6, m => { m.rotation.y = Math.PI / 2; m.position.set(0, .8, -.05); }); mk(2.8, 7.4, m => { m.rotation.x = -Math.PI / 2; m.position.set(0, .06, -.05); m.material.uniforms.uK.value = .8; });
  }
  tick(dt, on) { this.o += ((on ? 1 : 0) - this.o) * Math.min(1, dt * 6); this.root.visible = this.o > .01; for (const m of this.root.children) { m.material.uniforms.uO.value = this.o; m.material.uniforms.uT.value += dt; } }
}
