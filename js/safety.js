// The safety car. Bodywork from Car Concept by Eric Chadwick (CC BY 4.0), repainted, with a light bar on the roof.
import * as THREE from 'three';
import { loadProp } from './props.js';
import { say } from './letter.js';
export class SafetyCar {
  constructor() {
    const g = this.root = new THREE.Group(); this.wh = []; this.bar = []; g.visible = false;
    const lamp = (c, k) => new THREE.MeshStandardMaterial({ color: '#111', emissive: c, emissiveIntensity: k }), box = (w, h, d, x, y, z, m) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); q.position.set(x, y, z); q.castShadow = true; g.add(q); return q; }, dark = new THREE.MeshStandardMaterial({ color: '#0c0d0f', roughness: .55 });
    const M = { paint: new THREE.MeshPhysicalMaterial({ color: '#d3d8dc', metalness: .7, roughness: .27, clearcoat: 1, clearcoatRoughness: .06 }), trim: new THREE.MeshPhysicalMaterial({ color: '#ff3b1f', metalness: .1, roughness: .35, clearcoat: 1, clearcoatRoughness: .1 }), glass: new THREE.MeshPhysicalMaterial({ color: '#06080a', metalness: .3, roughness: .05, clearcoat: 1, side: 2 }), dark, front: lamp('#dfeaff', 5), rear: lamp('#ff2010', 3), amber: lamp('#ff9a00', 1), tire: new THREE.MeshStandardMaterial({ color: '#0d0e10', roughness: .92, side: 2 }), rim: new THREE.MeshStandardMaterial({ color: '#9aa0a6', metalness: .9, roughness: .32, side: 2 }) };
    loadProp('safety').then(P => { for (const k of ['paint', 'trim', 'glass', 'dark', 'front', 'rear', 'amber']) if (P[k]) { const m = new THREE.Mesh(P[k], M[k]); m.castShadow = k !== 'glass'; g.add(m); }
      const c = new THREE.Vector3(.98, .38, 1.49); if (!P.hub) { P.hub = 1; for (const k of ['tire', 'rim']) P[k].translate(-c.x, -c.y, -c.z); } for (const [x, z] of [[.98, 1.49], [-.98, 1.49], [.98, -1.31], [-.98, -1.31]]) { const w = new THREE.Group(), s = new THREE.Group(); s.add(new THREE.Mesh(P.tire, M.tire), new THREE.Mesh(P.rim, M.rim)); if (x < 0) s.rotation.y = Math.PI; w.add(s); w.position.set(x, .38, z); g.add(w); this.wh.push(w); } }, () => { });
    box(1.02, .05, .22, 0, 1.165, -.18, dark); for (let i = 0; i < 6; i++) this.bar.push(box(.15, .085, .19, -.43 + i * .172, 1.225, -.18, lamp('#ff9a00', 0)));
    const c = document.createElement('canvas'); c.width = 512; c.height = 72; const x = c.getContext('2d'); x.fillStyle = '#0c0d0f'; x.fillRect(0, 0, 512, 72); x.fillStyle = '#fff'; say(x, 'SAFETY CAR', 256, 36, 50, 480, 700); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const p = this.sign = new THREE.Mesh(new THREE.PlaneGeometry(1.0, .14), new THREE.MeshStandardMaterial({ map: t, roughness: .5 })); p.position.set(0, .62, -1.97); p.rotation.y = Math.PI; g.add(p);
  }
  tick(sc, dt, t, slope = 0) { const g = this.root; if (!sc || sc.gone || sc.x == null) { g.visible = false; return; } g.visible = true; g.position.set(sc.x, (sc.y || 0) + .01, sc.z); g.rotation.set(-Math.atan(slope), sc.h, 0, 'YXZ'); for (const w of this.wh) w.rotation.x += sc.v * dt / .38; const on = sc.st !== 'in', f = Math.floor(t * 7) % 2; this.bar.forEach((b, i) => { b.material.emissiveIntensity = on && (i < 3) === (f === 0) ? 9 : 0; }); }
}
