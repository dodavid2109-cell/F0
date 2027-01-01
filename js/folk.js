// People who are not drivers: reporters, family, crew, fans. Each is a full person with a face, clothes and a way of moving.
import * as THREE from 'three';
import { Person } from './people.js';
import { FACES, flag } from './cast.js';
import { loadMoves } from './bodies.js';
const none = () => { const c = document.createElement('canvas'); c.width = c.height = 8; return c; }; let nil, fl;
export const npc = o => ({ plain: 1, fit: 1, sex: o.real?.[0] === 'f' ? 1 : 0, flag: fl ||= flag('NG', 64), badge: nil ||= none(), suit: { a: '#23272d', b: '#23272d', c: '#8b9196', p: 0 }, helmet: { a: '#fff', b: '#111', c: '#888', p: 0, v: '#274a8a' }, team: '', spon: '', num: '1', wear: 'none', mix: FACES[0], skin: 2, hair: 1, hairc: 0, beard: 0, build: 1, tall: .5, gloves: false, ...o });
export const PRESS = { wire: npc({ name: 'Henrik', real: 'm16', fit: 3, top: '#5d6b78', leg: '#2a2d33', build: 3 }), post: npc({ name: 'Camille', real: 'f9', fit: 2, top: '#15171b', leg: '#1d1f24', build: 0 }), daily: npc({ name: 'Bisi', real: 'f5', fit: 3, top: '#a33a2a', leg: '#24262b' }), radio: npc({ name: 'Dev', real: 'm8', fit: 4, top: '#4d6a57', leg: '#31353c' }), ledger: npc({ name: 'Marta', real: 'f16', fit: 3, top: '#d9d5cb', leg: '#3a3d44' }) };
export class Actor { // a person who can walk, sit, talk and look at things
  constructor(look, clip = 'idle') { this.p = new Person(look); this.root = new THREE.Group(); this.root.add(this.p.root); this.t = Math.random() * 20; this.rate = 1; this.play(clip); loadMoves(look.sex > .5 ? 'f' : 'm'); this.to = null; }
  set(look) { if (look !== this.lk) { this.lk = look; this.p.set(look); loadMoves(look.sex > .5 ? 'f' : 'm'); } return this; }
  play(k, rate = 1) { this.clip = k; this.rate = rate; return this; }
  at(x, y, z, r = 0) { this.root.position.set(x, y, z); this.root.rotation.y = r; this.to = null; return this; }
  walk(x, z, r, then) { this.to = { x, z, r, then, was: this.clip === 'walk' ? 'idle' : this.clip }; this.play('walk', 1.05); return this; }
  tick(dt) { this.t += dt * this.rate; const q = this.to; if (q) { const P = this.root.position, dx = q.x - P.x, dz = q.z - P.z, d = Math.hypot(dx, dz), v = 1.28 * dt; const want = d > .02 ? Math.atan2(dx, dz) : q.r ?? this.root.rotation.y; let e = Math.atan2(Math.sin(want - this.root.rotation.y), Math.cos(want - this.root.rotation.y)); this.root.rotation.y += e * Math.min(1, dt * 7); if (d > v) { P.x += dx / d * v; P.z += dz / d * v; } else { P.x = q.x; P.z = q.z; e = Math.atan2(Math.sin((q.r ?? want) - this.root.rotation.y), Math.cos((q.r ?? want) - this.root.rotation.y)); this.root.rotation.y += e * Math.min(1, dt * 6); if (Math.abs(e) < .06) { this.to = null; this.play(q.was); q.then?.(); } else if (this.clip === 'walk') this.play('idle'); } } const p = this.p; p.clip = this.clip; p.pose('idle', this.t); return this; }
  // look toward a point: the head does most of it, the chest a little
  face(x, y, z, k = 1) { const p = this.p, h = p.B.head; if (!h) return; p.root.updateMatrixWorld(true); const a = new THREE.Vector3().setFromMatrixPosition(h.matrixWorld), d = new THREE.Vector3(x, y, z).sub(a), yaw = Math.atan2(d.x, d.z) - this.root.rotation.y, pitch = -Math.atan2(d.y, Math.hypot(d.x, d.z)), w = Math.atan2(Math.sin(yaw), Math.cos(yaw)), Y = Math.max(-1.0, Math.min(1.0, w)); this.fy = (this.fy || 0) + (Y * k - (this.fy || 0)) * .08; this.fp = (this.fp || 0) + (Math.max(-.4, Math.min(.4, pitch)) * k - (this.fp || 0)) * .08; const e = new THREE.Euler(this.fp * .7, this.fy * .62, 0, 'YXZ'), q = new THREE.Quaternion(); h.quaternion.premultiply(q.setFromEuler(e)); p.B.neck.quaternion.premultiply(q.setFromEuler(new THREE.Euler(this.fp * .3, this.fy * .30, 0, 'YXZ'))); return this; }
  get mouth() { return this.p.talking; } set mouth(v) { this.p.talking = v; }
  dispose() { this.p.dispose?.(); }
}
