// Shared numbers: the default design, paint choices and tires. No graphics here.
export const DESIGN = {
  shape: { fwAngle: 16, fwElements: 3, fwSpan: 1.9, rwAngle: 16, rwHeight: .92, rwElements: 2, pods: .5, floor: .6, ride: 34, rake: .8, fin: .45, cooling: .5, flex: .2 },
  paint: { base: '#f1f2f0', second: '#0d0e10', accent: '#ff3b1f', pattern: 1, finish: 1, rim: '#0d0e10', helmet: '#ff3b1f', number: '23', nf: 0, name: 'FORMULA0', glow: 0 },
  aero: [{ when: 'straight', over: 120, part: 'rear', act: 'open' }, { when: 'straight', over: 120, part: 'front', act: 'open' }]
};
export const PATTERNS = ['Solid', 'Slash', 'Fade', 'Adire', 'Danfo', 'Shards', 'Split', 'Woven'];
export const FINISH = ['Matte', 'Gloss', 'Metallic', 'Chrome'];
export const COMPOUNDS = { // life is the share of a race one set lasts
  S: { name: 'Soft', color: '#e8352b', mu: 1.77, life: .52 }, M: { name: 'Medium', color: '#f3c21b', mu: 1.70, life: .80 },
  H: { name: 'Hard', color: '#f2f2f2', mu: 1.645, life: 1.25 }, I: { name: 'Inter', color: '#39a845', mu: 1.55, life: .9 }, W: { name: 'Wet', color: '#2b6fd6', mu: 1.46, life: 1.1 }
};
