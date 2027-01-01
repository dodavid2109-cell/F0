// The race itself, with no graphics in it: aero, tires, handling, rivals, strategy, pit stops, stewards.
import { COMPOUNDS, DESIGN } from './design.js';
import { speedProfile } from './track.js';
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, G = 9.81, RHO = .6; // RHO is half the air density
const mod = (a, n) => ((a % n) + n) % n;
const pick = a => a[Math.random() * a.length | 0];

// ---------- aero: a small model with real trade-offs, so unusual shapes can work ----------
export function aeroOf(s) {
  const stall = (a, lim) => a <= lim ? a : lim - (a - lim) * 1.6; // past the limit the air lets go
  const fA = stall(s.fwAngle, 15 + s.fwElements * 3.2), rA = stall(s.rwAngle, 14 + s.rwElements * 5);
  const front = (.62 + fA * .034) * (s.fwSpan / 1.9) * (.82 + s.fwElements * .06);
  const wash = .10 * (s.fwElements - 2) + Math.max(0, s.fwAngle - 18) * .010; // a busy front wing dirties the floor
  const clear = (s.rwHeight - .8) / .2, rear = (.50 + rA * .036) * (.8 + clear * .22) * (.86 + s.rwElements * .07);
  const h = s.ride, hOpt = 24 + s.floor * 10, seal = Math.exp(-(((h - hOpt) / (h < hOpt ? 13 : 30)) ** 2)); // floors want to be low, never scraping
  const pods = 1 - Math.abs(s.pods - .42) * .32, floor = (1.15 + s.floor * 1.55) * seal * pods * (1 - wash) * (1 + s.rake * .09);
  const flexGain = s.flex * .10;
  const clF = (front + floor * (.43 - s.rake * .012) + .12 * s.rake) * ERA.cl, clR = (rear + floor * (.57 + s.rake * .012) + s.fin * .05) * ERA.cl;
  let cd = .60 + front * .155 + rear * .24 + floor * .055 + Math.abs(s.pods - .35) * .16 + s.cooling * .13 + s.fin * .02 + (s.fwAngle > 24 ? .04 : 0) - flexGain * .8; cd *= ERA.cd;
  const porp = clamp((s.floor * 34 - (h - 14) * 1.15) / 14, 0, 1.4); // bouncing at speed when the floor is strong and too low
  const cool = clamp(.45 + s.cooling * .75 + s.pods * .30 - s.fin * .06, .3, 1.5), mass = 744 + s.pods * 9 + s.fwElements * 1.6 + s.rwElements * 1.6 + s.fin * 3 + s.floor * 6 + 4 - s.flex * 5;
  const risk = clamp(s.flex * .55 + (s.fwElements - 2) * .05 + Math.max(0, .75 - cool) * .8 + porp * .12, 0, 1);
  return { clF, clR, cl: clF + clR, cd, porp, cool, mass, risk, bal: clF / (clF + clR), yaw: .5 + s.fin * .6 };
}
export const carSpec = (s, mu = 1.70, fuel = 20, p = 700e3) => { const a = aeroOf(s); return { mu: mu * .97, cl: a.cl * (1 - a.porp * .05), cd: a.cd - .32, m: a.mass + fuel, p: p * (a.cool < .75 ? .93 : 1) }; };

// ---------- the rulebook ----------
let ERA = { cl: 1, cd: 1 }; export const setEra = e => { ERA = { cl: e?.cl || 1, cd: e?.cd || 1 }; };
let LAWS = []; export const setLaws = l => { LAWS = l || []; }, lawKey = p => p.startsWith('Moving wing') ? 'Moving wings' : p; // loopholes closed during the season
export function inspect(design) {
  const s = design.shape, R = [], a = aeroOf(s);
  const add = (part, st, rule, now) => { const shut = st === 1 && LAWS.includes(lawKey(part)); R.push({ part, st: shut ? 2 : st, rule: shut ? 'Closed by a technical directive this season.' : rule, now }); }; // st: 0 legal, 1 grey, 2 illegal
  const lim = (part, v, grey, max, unit, rule, f = x => x) => add(part, v > max + 1e-6 ? 2 : v > grey + 1e-6 ? 1 : 0, rule, f(v) + unit);
  lim('Front wing width', s.fwSpan, 1.95, 2.0, ' m', 'Up to 2.00 m. Over 1.95 m gets measured twice.', x => x.toFixed(2));
  lim('Rear wing height', s.rwHeight, .955, .98, ' m', 'Up to 0.98 m above the floor.', x => x.toFixed(2));
  add('Ride height', s.ride < 20 ? 2 : s.ride < 27 ? 1 : 0, 'At least 20 mm. Under 27 mm the plank may wear out by the flag.', Math.round(s.ride) + ' mm');
  lim('Wing flex', s.flex, .3, .7, '%', 'Wings may bend a little under the load test. Over 30% looks suspicious, over 70% fails.', x => Math.round(x * 100));
  lim('Floor tunnels', s.floor, .85, .95, '%', 'Tunnel depth up to 95%.', x => Math.round(x * 100));
  lim('Shark fin', s.fin, .8, .95, '%', 'Fin height up to 95%.', x => Math.round(x * 100));
  design.aero.forEach((r, i) => { if (r.when === 'off') return; const bad = r.when === 'corner' ? (r.part === 'front' ? 1 : 2) : r.when === 'always' ? 1 : 0; add('Moving wing rule ' + (i + 1), bad, r.when === 'corner' ? 'Rear wings may not move in corners. The rulebook forgot to mention front wings.' : r.when === 'always' ? 'A wing that never returns to rest is a very generous reading of "movable".' : 'Moving wings are free on straights and under braking.', ({ brake: 'braking', straight: 'straights', corner: 'corners', rain: 'rain', always: 'always' })[r.when]); });
  const worst = Math.max(...R.map(r => r.st)), grey = R.filter(r => r.st === 1).length;
  return { list: R, worst, grey, suspicion: clamp(grey * .22 + a.risk * .12, 0, .95) };
}

// ---------- who you race ----------
export const RIVALS = [
  { n: 'Tunde Bakare', c: 'BAK', num: '7', t: 'Harmattan GP', base: '#d9a441', second: '#3b2412', accent: '#ffffff', pat: 1, skill: .992, aggr: .55, care: .8, fact: 'grew up racing karts in the car park of a cement works', wins: 14, note: 'the calmest head on the grid' },
  { n: 'Ingrid Solheim', c: 'SOL', num: '44', t: 'Nordlys', base: '#0e2a4d', second: '#7fe0c8', accent: '#e7f7ff', pat: 2, skill: .990, aggr: .35, care: .95, fact: 'holds an engineering degree and still writes her own setup notes', wins: 19, note: 'never hurries a tire' },
  { n: 'Mateo Quiroga', c: 'QUI', num: '11', t: 'Tamarind Racing', base: '#7a1f2b', second: '#f1b04c', accent: '#f8efe0', pat: 5, skill: .984, aggr: .9, care: .4, fact: 'has more fastest laps than podiums', wins: 5, note: 'brakes later than anyone sensible' },
  { n: 'Aiko Morishita', c: 'MOR', num: '3', t: 'Kaminari Works', base: '#f2f2ee', second: '#c91f37', accent: '#171717', pat: 6, skill: .986, aggr: .6, care: .7, fact: 'won here two years ago from seventh on the grid', wins: 9, note: 'lethal in the wet', wet: .03 },
  { n: 'Kwame Asante', c: 'ASA', num: '57', t: 'Volta Forge', base: '#1f1f22', second: '#e8e337', accent: '#e8e337', pat: 7, skill: .980, aggr: .75, care: .6, fact: 'gained thirty one places across the opening laps last season', wins: 4, note: 'a rocket off the line', start: 1.5 },
  { n: 'Celeste Moreau', c: 'MRU', num: '19', t: 'Atelier Neuf', base: '#4a56c9', second: '#f4c9d6', accent: '#ffffff', pat: 0, skill: .978, aggr: .45, care: .75, fact: 'paints every one of her own helmets', wins: 2, note: 'tidy, patient and hard to rattle' },
  { n: 'Dmitri Volkov', c: 'VOL', num: '88', t: 'Granite Motorsport', base: '#6b6f73', second: '#2b2d2f', accent: '#ff7a1a', pat: 1, skill: .974, aggr: .95, care: .35, fact: 'has collected nine penalty points this year', wins: 3, note: 'treats the mirrors as decoration' },
  { n: 'Zainab Yusuf', c: 'YUS', num: '26', t: 'Baobab Racing', base: '#1d7a3a', second: '#f5efe0', accent: '#f5c518', pat: 3, skill: .981, aggr: .65, care: .65, fact: 'is the home favorite, born twenty minutes from turn one', wins: 1, note: 'the crowd here belongs to her' },
  { n: 'Leila Haddad', c: 'HAD', num: '17', t: 'Cobalt Nine', base: '#1f3fd6', second: '#c8f03c', accent: '#c8f03c', pat: 2, skill: .983, aggr: .5, care: .7, fact: 'signed her first contract on the back of a tire order form', wins: 6, note: 'very hard to pass and very hard to hold' },
  { n: 'Oliver Finch', c: 'FIN', num: '62', t: 'Meridian', base: '#f2f0ea', second: '#0f5c63', accent: '#0f5c63', pat: 4, skill: .970, aggr: .3, care: .85, fact: 'is the rookie, twenty years old and still doing homework on race weekends', wins: 0, note: 'learning fast' }
];
// second drivers, so every team can score twice
const SECOND = [['Amina Sule', 'SUL', '70', .979, .5, .7, 'flew cargo planes before she raced', 1, 'patient, then suddenly not'], ['Jonas Ek', 'EKJ', '45', .982, .6, .7, 'was a junior rally champion on ice', 3, 'loves a car that slides'], ['Ravi Menon', 'MEN', '12', .974, .7, .5, 'plays chess between sessions', 0, 'always two corners ahead'], ['Kenji Arai', 'ARA', '33', .980, .4, .85, 'has finished every race for two years', 2, 'a machine for points'], ['Efua Mensah', 'MNS', '58', .976, .8, .6, 'tests her own brake materials', 1, 'fearless into the first corner'], ['Luc Girard', 'GIR', '91', .971, .5, .7, 'restores vintage motorcycles', 0, 'smooth to a fault'], ['Petra Novak', 'NOV', '8', .973, .85, .45, 'came up through ice hockey', 1, 'does not mind a little contact'], ['Moussa Diallo', 'DIA', '27', .977, .55, .7, 'studied the wind tunnel before the wheel', 2, 'knows exactly what the tires are doing'], ['Bruno Costa', 'COS', '31', .975, .7, .6, 'has a law degree and argues with the stewards for fun', 1, 'late on the brakes, early on the radio'], ['Harper Quinn', 'QUN', '63', .968, .6, .6, 'won the junior title with a round to spare', 0, 'quick, and still a bit wild']];
export const MATE = { n: 'Sade Okafor', c: 'OKA', num: '24', skill: .979, aggr: .5, care: .75, fact: 'joined the team because of the car', wins: 2, note: 'an honest measure of the machinery', mate: true };
export const FIELD = [...RIVALS.map((x, i) => ({ ...x, team: i })), ...RIVALS.map((x, i) => { const q = SECOND[i]; return { ...x, n: q[0], c: q[1], num: q[2], skill: q[3], aggr: q[4], care: q[5], fact: q[6], wins: q[7], note: q[8], wet: 0, start: 0, team: i }; }), { ...MATE, team: 10 }];
const CREW_OUT = 2.35;

// ---------- one tire set ----------
const TOP = [94, 133, 170, 207, 244, 281, 320, 362];
const WIN = { S: [84, 116], M: [88, 121], H: [93, 127], I: [55, 90], W: [45, 80] }; // the core temperature each compound likes
const LOSS = w => .13 * w + (w > .62 ? (w - .62) ** 1.35 * .66 : 0); // gentle at first, then the cliff
class Tyres { // index 0..3: front left, front right, rear left, rear right
  constructor(c, wear = 0) { this.c = c; this.w = [wear, wear, wear, wear]; this.t = [74, 74, 74, 74]; this.sk = [74, 74, 74, 74]; this.grain = [0, 0, 0, 0]; this.flat = [0, 0]; this.laps = 0; this.burst = -1; }
  get wF() { return Math.max(this.w[0], this.w[1]) * .65 + (this.w[0] + this.w[1]) * .175; } set wF(v) { this.w[0] = this.w[1] = v; }
  get wR() { return Math.max(this.w[2], this.w[3]) * .65 + (this.w[2] + this.w[3]) * .175; } set wR(v) { this.w[2] = this.w[3] = v; }
  get tF() { return (this.t[0] + this.t[1]) / 2; } set tF(v) { this.t[0] = this.t[1] = this.sk[0] = this.sk[1] = v; }
  get tR() { return (this.t[2] + this.t[3]) / 2; } set tR(v) { this.t[2] = this.t[3] = this.sk[2] = this.sk[3] = v; }
  get wear() { return Math.max(this.wF, this.wR); }
  get window() { return WIN[this.c]; }
  grip(wear, temp, wet) {
    const q = COMPOUNDS[this.c]; let g = q.mu * (1 - LOSS(wear)); const slick = 'SMH'.includes(this.c); g *= slick ? 1 - wet * .52 : this.c === 'I' ? 1 - Math.abs(wet - .42) * .34 : 1 - Math.max(0, .75 - wet) * .16;
    const [lo, hi] = WIN[this.c]; if (temp < lo) g *= 1 - Math.min(.16, (lo - temp) * .0036); if (temp > hi) g *= 1 - Math.min(.15, (temp - hi) * .0036); return Math.max(.35, g);
  }
  axle(k, wet) { // grip of one axle right now: k 0 front, 2 rear
    const a = this.grip(this.w[k], this.t[k], wet) * this.skin(k), b = this.grip(this.w[k + 1], this.t[k + 1], wet) * this.skin(k + 1), lo = Math.min(a, b); return (lo * .6 + (a + b) * .2) * (this.burst >= k && this.burst < k + 2 ? .55 : 1); }
  skin(i) { return (1 - Math.min(.10, Math.max(0, this.sk[i] - this.t[i] - 26) * .0022)) * (1 - this.grain[i] * .06) * (i < 2 ? 1 - this.flat[i] * .04 : 1); }
  state(i) { const [lo, hi] = WIN[this.c]; return this.burst === i ? 'burst' : this.w[i] > .82 ? 'worn' : this.t[i] > hi + 4 ? 'hot' : this.t[i] < lo - 6 ? 'cold' : this.grain[i] > .4 ? 'graining' : 'good'; }
}

// ---------- the player's car: a two axle model with load transfer, friction limits and heat ----------
export class PlayerCar {
  constructor(T, design, comp, fuel) { this.T = T; this.setDesign(design); this.ty = new Tyres(comp); this.x = this.z = this.y = this.h = 0; this.vx = this.vy = this.r = 0; this.steer = 0; this.thr = 0; this.brk = 0; this.spin = 0; this.ers = 1; this.es = 3.8; this.lapH = 0; this.cut = 0; this.rpmN = 5000; this.ovr = false; this.flow = 0; this.fuel = fuel; this.fw = 1; this.mix = 1; this.lift = .94; this.dmg = 0; this.mode = 1; this.boost = false; this.ax = 0; this.ay = 0; this.gear = 1; this.rpm = 0; this.fF = 0; this.fR = 0; this.heat = 0; this.engT = 95; this.slipF = this.slipR = 0; this.surf = 'road'; this.kerb = 0; this.tow = 0; this.broken = 0; }
  setDesign(d) { this.d = d; this.a = aeroOf(d.shape); }
  place(s, d) { const o = this.T.at(s, d); this.x = o.x; this.y = o.y; this.z = o.z; this.h = o.h; this.vx = this.vy = this.r = 0; this.p = this.T.project(this.x, this.z); }
  get v() { return Math.hypot(this.vx, this.vy); }
  learn(s, use, dist, T) { // burn against the same stretch of road a lap ago, so a long straight does not look like a leak
    const F = this.fl ||= { sum: 0, d: 0, now: new Float32Array(41), was: null, avg: this.lift, k: 0 }, k = Math.min(40, Math.floor(s / T.L * 40));
    if (k < F.k - 20) { if (F.d > T.L * .9 && !F.pit) { F.avg = F.sum / F.d; F.was = F.now; F.now = new Float32Array(41); } F.sum = F.d = 0; F.k = 0; F.pit = 0; F.now.fill(0); } else if (k > F.k + 20) return;
    if (this.pitPath) F.pit = 1; F.sum += use * dist; F.d += dist; F.k = k; F.now[k] = F.sum; this.lift = F.was && !F.pit ? clamp(F.avg + (F.sum - F.was[k]) / T.L, .4, 1.2) : F.avg; }
  gears(dt, inp, env, kmh) { // eight forward gears; TOP is the speed each one reaches at 12,000 rpm
    const N = g => Math.max(4200, kmh / TOP[g - 1] * 12e3), go = d => { this.gear += d; this.cut = d > 0 ? .05 : .03; this.shift = d; }; this.hold = (this.hold || 0) - dt;
    if (env.manual && !env.auto) { if (inp.up && this.gear < 8) go(1); if (inp.down && this.gear > 1) { if (kmh / TOP[this.gear - 2] * 12e3 < 13400) go(-1); else this.refuse = 1; } inp.up = inp.down = 0; }
    else if (this.hold <= 0) { if (N(this.gear) > 11900 && this.gear < 8 && this.thr > .1) { go(1); this.hold = .16; } else if (this.gear > 1 && kmh < TOP[this.gear - 2] * (this.brk > .1 ? .93 : .84)) { go(-1); this.hold = .09; } }
    this.rpmN = N(this.gear); this.rpm = this.rpmN / 12600;
  }
  aeroRules(dt, wet) { // the wing program the player wrote
    let f = 0, r = 0; const kmh = this.vx * 3.6, lat = Math.abs(this.ay) / G;
    for (const q of this.d.aero) { if (q.when === 'off' || kmh < q.over) continue; const on = q.when === 'always' || (q.when === 'brake' && this.brk > .15) || (q.when === 'straight' && this.thr > .85 && lat < 1.1 && this.T.zone[this.p.i] && !this.noSM) || (q.when === 'corner' && lat > 1.3) || (q.when === 'rain' && wet > .25); if (on) { const a = q.act === 'open' ? -1 : 1; q.part === 'front' ? f = a : r = a; } }
    const k = 1 - Math.exp(-dt * 9); this.fF += (f - this.fF) * k; this.fR += (r - this.fR) * k;
  }
  step(dt, inp, env) { // env: wet, help 0..1, tc, ramp scale of wear
    const T = this.T, A = this.a, sub = 5, h = dt / sub, ty = this.ty; this.aeroRules(dt, env.wet);
    this.thr += (inp.thr - this.thr) * (1 - Math.exp(-dt * 16)); this.brk += (inp.brk - this.brk) * (1 - Math.exp(-dt * 20));
    const pr = this.p, off = Math.abs(pr.d) - T.half, pitGround = T.inPitZone(pr.s) && pr.d * T.pit.side > 0;
    this.kerb = off > -.2 && off < 1.5 && Math.abs(T.arr(T.lk, pr.s)) > .003 ? 1 : 0;
    const far = off > 2.2 && !pitGround, run = pr.d > 0 ? T.arr(T.eL, pr.s) : T.arr(T.eR, pr.s); this.surf = !far || T.walls ? 'road' : (run > 13 && off > 5 ? 'sand' : 'grass');
    const gs = this.surf === 'road' ? (this.kerb ? .95 : 1) * (this.setup || 1) * (1 - .030 * clamp((Math.abs(pr.d - T.lineAt(pr.s)) - 2.4) / 2.2, 0, 1) * (1 - 2 * Math.min(1, env.wet * 1.4))) : this.surf === 'grass' ? .52 : .55, wetS = env.wet; // clean rubber on the line, dust and marbles off it. In the rain that turns round
    const m = A.mass + this.fuel * this.fw, lf = 1.80, lr = 1.60, Lw = lf + lr, Iz = 1150;
    const muF = ty.axle(0, wetS) * gs, muR = ty.axle(2, wetS) * gs * 1.05;
    const flex = this.d.shape.flex * clamp((this.vx - 45) / 45, 0, 1) * .10;
    const cF = A.clF * (1 + this.fF * (this.fF > 0 ? .13 : .22)) * (1 - this.dmg * .42) * (1 - this.tow * .10), cR = A.clR * (1 + this.fR * (this.fR > 0 ? .11 : .24));
    const cd = (A.cd + this.fR * (this.fR > 0 ? .55 : .33) + this.fF * (this.fF > 0 ? .10 : .11) + this.dmg * .10 - flex) * (1 - this.tow * .30);
    const bounce = A.porp > 0 && this.vx > 58 ? A.porp * clamp((this.vx - 58) / 20, 0, 1) : 0; this.bounce = bounce;
    // power: a turbo V6 worth 400 kW and an electric motor worth up to 350 kW, fed by a 4 MJ battery.
    // The motor fades out from 290 km/h and is gone by 355, unless overtake mode holds it up to 337.
    const kmh = this.vx * 3.6, soft = MIXP[this.mix] * (this.eng ?? 1), hot = clamp((this.engT - 118) / 25, 0, .35), taper = this.ovr ? clamp((355 - kmh) / 18, 0, 1) : clamp((355 - kmh) / 65, 0, 1); this.gears(dt, inp, env, kmh);
    const rf = this.rpmN > 12900 ? 0 : clamp(.30 + (this.rpmN - 3500) / 9000 * .95, .3, 1), ice = this.cut > 0 ? 0 : 400e3 * soft * (1 - hot) * (this.fuel <= .01 ? .3 : 1) * (this.broken ? .5 : 1) * rf;
    const capH = env.quali ? 7 : 8.5 + (this.ovr ? .5 : 0), full = this.thr > .92 && this.vx > 12; let el = 0, hv = 0; this.boosting = !!this.boost && this.es > .02 && this.thr > .4;
    if (this.boosting) el = 1; else if (full && this.es > .25) el = [.42, .66, .92][this.mode] * clamp((this.es - .2) / .8, 0, 1);
    this.clip = !this.boosting && full && kmh > 285 && !T.zone[(pr.i + Math.round(85 / T.ds)) % T.N] && this.es < [3.2, 1.7, .6][this.mode] && this.lapH < capH; if (this.clip) { el = 0; hv = [220e3, 150e3, 90e3][this.mode]; }
    if (this.brk > .1 && this.vx > 14) hv = 350e3; else if (this.thr < .1 && this.vx > 22) hv = 200e3; if (this.lapH >= capH) hv = 0;
    const mot = el * 350e3 * taper * (this.cut > 0 ? .4 : 1); let P = ice + mot - (this.clip ? hv : 0); this.es = clamp(this.es + (hv * .92 - mot) * dt / 1e6, 0, 4); this.lapH += hv * .92 * dt / 1e6; this.ers = this.es / 4; this.flow = hv ? -hv / 350e3 : mot / 350e3;
    let latMax = 0;
    for (let q = 0; q < sub; q++) {
      const v = Math.max(this.vx, .1), dF = RHO * cF * v * v, dR = RHO * cR * v * v, tr = clamp(this.ax * .30 * m / Lw, -6e3, 6e3);
      const NF = Math.max(500, m * G * lr / Lw + dF - tr) * (1 - bounce * .08 * Math.random()), NR = Math.max(500, m * G * lf / Lw + dR + tr) * (1 - bounce * .06 * Math.random());
      const ayMax = (muF * NF + muR * NR) / m; latMax = ayMax;
      // steering: the lock follows how much the front tires can use, then a gentle hand catches slides
      const beta = Math.atan2(this.vy, Math.max(v, 6)), lock = clamp(Lw * ayMax / Math.max(v * v, 25) + .125, .045, .42);
      let nat = v > 4 ? Math.atan2(this.vy + lf * this.r, v) : 0, tgt = inp.raw != null ? clamp(inp.raw, Math.max(-.47, nat - .13), Math.min(.47, nat + .13)) : inp.steer * lerp(Math.min(.42, lock * 1.12), lock, env.help); if (inp.raw == null) {
        tgt += clamp(beta, -.35, .35) * env.help * .85;
        // helped steering: the thumb asks for cornering force, the car works out the angle that gives it
        // and, with no thumb on it, the car carries on along the road instead of running straight off it
        const H = Math.min(1, env.help * 1.15), F = this.surf === 'road' || this.surf === 'grass' ? clamp((env.help - .25) / .6, 0, 1) : 0, inX = inp.steer, kMax = Math.min(ayMax * .94 / Math.max(v * v, 60), .108), ahead = pr.s + v * .16, kR = T.arr(T.k, ahead), th = T.at(ahead).h, rel = Math.atan2(Math.sin(th - this.h - beta), Math.cos(th - this.h - beta)), onPit = !!this.pitPath && T.inPitZone(pr.s) && (pr.s > T.L / 2 || pr.d * T.pit.side > T.half), tgtD = onPit ? this.pitPath(pr.s + 3 + v * .4) : 0, edge = T.half - 1.1, stray = pr.d - clamp(pr.d, -edge, edge);
        const relW = clamp((pr.d - tgtD) / Math.max(10, v), -.22, .22), lane = onPit ? F * (kR + (rel - relW) / Math.max(5, v * .42)) : F * (kR + clamp(rel, -.35, .35) / Math.max(9, v * .6) - stray * 2.2 / Math.max(v * v, 120)), mine = lane * (1 - Math.abs(inX)) + inX * kMax * .96;
        // where will the car be in just over half a second? If that is off the road, lean it back
        const tt = .7, tn = T.at(pr.s).h, relN = Math.atan2(Math.sin(tn - this.h - beta), Math.cos(tn - this.h - beta)), kM = T.arr(T.k, pr.s + v * tt * .45), free = onPit || Math.abs(pr.d) > T.half + 3.5, lim = T.half - .8, slide = pr.d - v * Math.sin(relN) * tt, q2 = 2 / (tt * tt * Math.max(v * v, 60)), hi = kM + (lim - slide) * q2, lo = kM + (-lim - slide) * q2, safe = free ? mine : Math.max(lo, Math.min(hi, mine)), busy = clamp((Math.abs(inX) - .06) / .3, 0, 1);
        let give = safe - mine; if (give * inX < 0) { const cap = kMax * lerp(.35, .42, clamp((env.help - .85) / .15, 0, 1)); give = lerp(give, clamp(give, -cap, cap), busy); } // leaning against the thumb: barely
        const want = clamp(mine + give * F, -kMax, kMax); this.fight = inX && Math.abs(inX) > .3 ? clamp((inX * kMax - want) * Math.sign(inX) / kMax, 0, 2) : 0;
        const smart = clamp(Math.atan(Lw * want) + want * v * v * .0021 - (this.r - v * want) * .06, Math.max(-.47, nat - .118), Math.min(.47, nat + .118)); tgt = lerp(tgt, smart, H);
      }
      tgt += this.bent || 0; this.steer += (tgt - this.steer) * (1 - Math.exp(-h * (env.auto ? 26 : 24)));
      const aF = v > 2 ? Math.atan2(this.vy + lf * this.r, v) - this.steer : -this.steer * v / 2 * .3, aR = v > 2 ? Math.atan2(this.vy - lr * this.r, v) : 0;
      let FxR = Math.min(P / Math.max(v, 7), 15.5e3) * this.thr, Bk = this.brk * m * 13 * (1 + v * v * .0005), FbF = Bk * .58, FbR = Bk * .42;
      if (inp.limit && v > T.pit.limit - .4) { FxR = 0; if (v > T.pit.limit + .3) { FbF = Math.max(FbF, m * 4); FbR = Math.max(FbR, m * 3); } }
      const Fpk = (a, B) => Math.sin(1.45 * Math.atan(B * a)); let sF = Fpk(aF, 14), sR = Fpk(aR, 15.5);
      const cap = (Fx, N, mu, aid, sl) => { const lim = mu * N, asked = Math.abs(Fx) / lim, room = aid ? Math.min(asked, Math.max(.12, Math.sqrt(Math.max(0, 1 - sl * sl)) * .97)) : asked; if (asked > 1 && !aid) return [Math.sign(Fx) * lim * .86, .30, asked]; const u = Math.min(room, 1); return [Math.sign(Fx) * lim * u, Math.sqrt(Math.max(.05, 1 - u * u)), asked]; };
      const [xF, kF, qF] = cap(-FbF, NF, muF, env.abs, sF), [xR, kR, qR] = cap(FxR - FbR, NR, muR, FxR > FbR ? env.tc : env.abs, sR);
      const FyF = -muF * NF * sF * kF, FyR = -muR * NR * sR * kR;
      this.lockF = !env.abs && qF > 1 && this.brk > .1; this.wheelspin = !env.tc && qR > 1 && this.thr > .2;
      const drag = RHO * cd * v * v + 90 + (this.surf === 'sand' ? m * (v > 17 ? 4.2 : 2.2) * Math.min(1, v / 8) : this.surf === 'grass' ? m * 1.3 * Math.min(1, v / 8) : 0) + (this.thr < .05 && this.brk < .05 ? 900 * Math.min(1, v / 5) : 0), slope = T.at(pr.s).slope;
      const Fx = xF * Math.cos(this.steer) - FyF * Math.sin(this.steer) + xR - drag * (this.vx > 0 ? 1 : 0) - m * G * slope, Fy = FyF * Math.cos(this.steer) + FyR;
      let Mz = lf * FyF * Math.cos(this.steer) - lr * FyR; const rT = this.vx * this.steer / (Lw + .0016 * v * v); Mz -= (this.r - clamp(rT, -ayMax / Math.max(v, 8), ayMax / Math.max(v, 8))) * (1500 + v * 85) * (env.help * 1.15 * (1 - Math.min(1, (this.stun || 0) * 1.7)) + A.yaw * .22);
      this.ax = lerp(this.ax, Fx / m, .12); this.ay = lerp(this.ay, Fy / m, .12);
      this.vx += (Fx / m + this.r * this.vy) * h; this.vy += (Fy / m - this.r * this.vx) * h; this.r += Mz / Iz * h;
      if (this.vx < 6) { const k = Math.exp(-h * 9 * (1 - Math.max(0, this.vx) / 6)); this.vy *= k; const w = this.vx * Math.tan(this.steer) / Lw; this.r = lerp(w, this.r, k); }
      if (this.vx < .4 && this.thr < .05) this.vx *= Math.exp(-h * 6); if (this.vx < -8) this.vx = -8;
      if (inp.rev && this.vx < 1) this.vx = Math.max(this.vx - 4 * h, -5);
      this.h += this.r * h; const c = Math.cos(this.h), sn = Math.sin(this.h); this.x += (sn * this.vx + c * this.vy) * h; this.z += (c * this.vx - sn * this.vy) * h; this.slipF = aF; this.slipR = aR; this.loadF = NF;
    }
    this.p = T.project(this.x, this.z, pr.i); this.y = T.at(this.p.s).y; this.latMax = latMax;
    this.stun = Math.max(0, (this.stun || 0) - dt * .7);
    // heat, wear, energy
    const dist = this.v * dt, w = env.wearK * dist, comp = COMPOUNDS[ty.c], push = clamp(this.v / 60, .2, 1), act = 'IW'.includes(ty.c) && wetS < .25 ? 2.6 : 1;
    // every tire does its own work: the outside pair in corners, the fronts under braking, the rears under power
    const amb = 60 - wetS * 26, latA = Math.abs(this.ay), sideL = clamp(-this.ay / 55, -.5, .5), life = comp.life, rough = this.surf === 'road' ? (this.kerb ? 1.25 : 1) : 1.8, dirty = this.tow * .5;
    for (let i = 0; i < 4; i++) {
      const fr = i < 2, out = 1 + (i % 2 ? -1 : 1) * sideL * 1.25, slip = Math.abs(fr ? this.slipF : this.slipR), slide = Math.max(0, slip - (fr ? .078 : .088)) * 14 + (fr && this.lockF ? 1.6 : 0) + (!fr && this.wheelspin ? 1.4 : 0);
      const wk = (latA * .465 + (fr ? this.brk * 9.5 : Math.abs(this.ax) * .20 + this.thr * (this.vx < 45 ? 2.2 : .7))) * out * (fr ? 1 : .82), scrub = slide * (10 + this.v * .35) * (1 + dirty);
      ty.sk[i] += ((wk * push * 5.4 + scrub * 3.2 + (this.boosting && !fr ? 9 : 0)) - (ty.sk[i] - ty.t[i]) * 1.05 - (ty.sk[i] - amb) * .10 * (1 + this.v * .012 + wetS * 1.4)) * dt; ty.t[i] += ((ty.sk[i] - ty.t[i]) * .075 - (ty.t[i] - amb) * .021) * dt * ([1.15, 1, .88][ 'SMH'.indexOf(ty.c)] || 1.05);
      ty.sk[i] = clamp(ty.sk[i], 30, 210); ty.t[i] = clamp(ty.t[i], 35, 165); const [lo, hi] = WIN[ty.c], over = Math.max(0, ty.t[i] - hi), cold = Math.max(0, lo - ty.t[i]);
      ty.grain[i] = clamp(ty.grain[i] + (cold > 4 && slide > .15 ? slide * .10 : -.018 * push) * dt, 0, 1);
      ty.w[i] = Math.min(1, ty.w[i] + w / life * act * rough * (.30 + wk * .0245 + scrub * .046) * (1 + over * .038 + ty.grain[i] * .35) * (1 + bounce * .3));
      if (fr && this.lockF && this.v > 12 && out > .9) ty.flat[i] = Math.min(1, ty.flat[i] + dt * 1.1);
      if (ty.burst < 0 && ty.w[i] > .985 && Math.random() < dt * .10) { ty.burst = i; this.puncture = 1; }
    }
    const use = .25 + this.thr * .95; this.fuel = Math.max(0, this.fuel - dist * env.fuelK * MIXB[this.mix] * use); this.learn(pr.s, use, dist, T); // how greedy the right foot is
    this.engT += ((this.thr * [31, 38, 46][this.mix] / (A.cool * (.45 + this.v / 75)) + 76) - this.engT) * dt * .05;
    this.heat = clamp(this.heat + (this.brk * this.v * .035 - this.heat * .9) * dt, 0, 1.2); this.spin += this.vx / .362 * dt; ty.laps += dist / T.L;
    if (this.cut > 0) this.cut -= dt; if (this.wheelspin) this.rpm = Math.min(1.05, this.rpm + .12);
  }
}

// steering and pedals for the AI, used when you hand over the wheel and in the pit lane
export function drive(T, c, vmax, off = null, vlim = 200) {
  const v = Math.max(c.vx, 4), la = 4.6 + v * .32, s1 = c.p.s + la, d1 = off != null ? off(s1) : T.lineAt(s1), q = T.at(s1, d1), dx = q.x - c.x, dz = q.z - c.z, c0 = Math.cos(c.h), s0 = Math.sin(c.h), lat = dx * c0 - dz * s0, fwd = dx * s0 + dz * c0;
  const ld2 = lat * lat + fwd * fwd, kap = 2 * lat / ld2; let raw = Math.atan(3.4 * kap) + kap * v * v * .0021 - (c.r - v * kap) * .06;
  let t = Math.min(vlim, vmax(c.p.s + v * .10)); for (let k = 1; k < 5; k++) t = Math.min(t, Math.sqrt(vmax(c.p.s + k * v * .09) ** 2 + 2 * k * v * .09 * 22));
  const e = t - c.vx; return { raw, thr: clamp(e * .5 + .35, 0, 1) * (e < -.5 ? 0 : 1), brk: clamp(-(e + (vlim < 30 ? .1 : .8)) * .30, 0, 1) };
}

// box against box. Returns how deep they overlap, which way to push, and where they touch
// fuel mixture: what it burns and what it gives
export const MIXB = [.88, 1, 1.13], MIXP = [.945, 1, 1.05];
const BF = 3.0, BR = -2.2, BW = .96, BC = (BF + BR) / 2, BL = (BF - BR) / 2;
export function boxes(a, b) {
  const A = [Math.sin(a.h), Math.cos(a.h)], B = [Math.sin(b.h), Math.cos(b.h)], ca = [a.x + A[0] * BC, a.z + A[1] * BC], cb = [b.x + B[0] * BC, b.z + B[1] * BC], D = [cb[0] - ca[0], cb[1] - ca[1]]; let best = 1e9, n = null;
  for (const ax of [A, [A[1], -A[0]], B, [B[1], -B[0]]]) { const ex = (F) => Math.abs(F[0] * ax[0] + F[1] * ax[1]) * BL + Math.abs(F[1] * ax[0] - F[0] * ax[1]) * BW, d = D[0] * ax[0] + D[1] * ax[1], o = ex(A) + ex(B) - Math.abs(d); if (o <= 0) return null; if (o < best) { best = o; const g = d < 0 ? -1 : 1; n = [ax[0] * g, ax[1] * g]; } }
  if (!n) return null;
  let x = 0, z = 0, m = 0; const inside = (c, F, o, G) => { for (const l of [BL, -BL]) for (const w of [BW, -BW]) { const px = c[0] + F[0] * l + F[1] * w, pz = c[1] + F[1] * l - F[0] * w, dx = px - o[0], dz = pz - o[1]; if (Math.abs(dx * G[0] + dz * G[1]) < BL + .1 && Math.abs(dx * G[1] - dz * G[0]) < BW + .1) { x += px; z += pz; m++; } } }; inside(ca, A, cb, B); inside(cb, B, ca, A); if (!m) { x = (ca[0] + cb[0]) / 2; z = (ca[1] + cb[1]) / 2; m = 1; }
  return { nx: n[0], nz: n[1], pen: best, px: x / m, pz: z / m };
}

// ---------- the race ----------
export const TANK = { light: .96, normal: 1.05, heavy: 1.14 };
const FULL = 32; // kilograms a normal tank weighs at the start, at the least
export class Race {
  constructor(T, o) { // o: design, laps, plan, weather, assists, autoPit, grid
    this.T = T; this.o = o; this.ref = speedProfile(T, this.refSpec = carSpec(DESIGN.shape, 1.70, 14)); this.dur = o.minutes ? o.minutes * 60 : 0; const est = Math.max(2, Math.ceil(this.dur / (this.ref.time * 1.06))); this.laps = o.laps = this.dur ? est : o.laps; this.finish = this.dur ? 1e9 : this.laps; this.t = -6.5; this.hold0 = .2 + Math.random() * 1.6; this.state = 'grid'; this.ev = []; this.over = false; this.lights = 0; this.vsc = 0; this.sc = null; this.goT = 0; this.halt = 0; this.pen = {}; this.warn = 0; this.best = { t: 1e9, who: null }; this.graze = 0;
    const full = this.dur ? this.dur / this.ref.time * T.L / 1.06 : T.L * o.laps, wearK = 1 / (full * (this.dur ? .42 : 1)); this.env = { wet: 0, help: 1, tc: true, abs: true, wearK, fuelK: this.dur ? 34 / (full * .3) : 1.55 * 1.02 * Math.min(2.2, T.L / 5200) / T.L };
    this.setupWeather(o.weather); const wet0 = this.env.wet;
    const V = this.ref.v; let full0 = 0; for (let i = 0; i < V.length; i++) { const a = (V[(i + 1) % V.length] ** 2 - V[i] ** 2) / (2 * T.ds); full0 += a < -1.5 ? 0 : a > .6 || V[i] > 82 ? 1 : .55; } const need = this.thirst = clamp(1.21 * full0 / V.length - .006, .7, 1.05); // how thirsty this circuit is
    const tank = this.tank = this.dur ? 34 : this.env.fuelK * T.L * need * (o.laps + .1), fuel = tank * TANK[o.plan.fuel] || tank * TANK.normal;
    this.me = new PlayerCar(T, o.design, o.plan.start, fuel);
    this.me.lift = need; this.kind = o.session || 'race'; if (this.kind === 'race' && !this.dur) this.me.fw = Math.max(1, FULL / tank); // a short race still starts with a heavy car, the way its tires also wear faster
    const solo = this.kind !== 'race', field = o.field || (o.cars === 10 ? FIELD.filter((x, i) => i < 9) : FIELD); this.cars = (field).map((r, i) => ({ r, id: r.c, name: r.n, ty: new Tyres(wet0 > .6 ? 'W' : wet0 > .25 ? 'I' : pick(o.laps < 5 ? ['S', 'S', 'M'] : ['S', 'M', 'M', 'H'])), ers: 1, v: 0, dv: 0, stops: 0, pit: null, off: 0, offT: 0, tank: this.kind === 'race' && !this.dur ? o.laps * (1 + (o.laps > 3 ? .042 : .10) + (Math.random() - .74) * (.05 + r.aggr * .10)) : 1e9, form: (Math.random() - .5) * .010 + (o.form?.[r.c] || 0), box: r.team < 5 ? r.team : r.team === 10 ? 5 : r.team + 1, lane: 0 }));
    this.player = { r: { n: 'You', c: 'YOU', num: o.design.paint.number, t: o.design.paint.name, fact: 'designed the car as well as driving it', wins: 0 }, id: 'YOU', name: 'You', me: true, car: this.me, stops: 0, pit: null, box: 5 };
    Object.defineProperty(this.player, 'v', { get: () => this.me.v }); Object.defineProperty(this.player, 'ty', { get: () => this.me.ty });
    const g = o.grid ?? 6, order = [...this.cars].sort((a, b) => b.r.skill + b.form - a.r.skill - a.form + (Math.random() - .5) * .012); order.splice(Math.min(g, order.length + 1) - 1, 0, this.player); if (o.order) order.sort((a, b) => o.order.indexOf(a.id) - o.order.indexOf(b.id)); this.grid = order.map(c => c.id);
    order.forEach((c, i) => { const s = T.L - 9 - i * 9, d = (i % 2 ? -1 : 1) * T.half * .43; c.prog = s - T.L; c.start = i + 1; c.lap = 0; c.lapT = 0; c.lastLap = 0; c.bestLap = 1e9; c.pos = i + 1; if (c.me) this.me.place(s, d); else { c.s = s; c.d = d; c.off = 0; T.at(s, d, c); } });
    if (solo) { this.t = 0; this.state = 'race'; this.finish = this.laps = o.laps; const s = T.L - Math.min(420, T.L * .12); this.me.place(s, T.lineAt(s)); this.player.prog = s - T.L; this.me.vx = T.arr(speedProfile(T, carSpec(o.design.shape, 1.6, 20)).v, s) * .8; this.me.ty.tF = this.me.ty.tR = 92; this.cars.forEach((c, i) => { const q = mod(s + T.L * (i + .55) / (this.cars.length + .1), T.L); c.s = q; c.d = T.lineAt(q); c.prog = q - T.L; c.v = 40; T.at(q, c.d, c); }); }
    this.trace = []; this.bestTrace = null; this.delta = 0;
    this.all = [this.player, ...this.cars]; this.order = [...order]; this.pace = this.o.pace ?? 1;
    this.retune();
    this.sets = o.sets ? { ...o.sets } : null; if (o.wear0) { this.me.ty = new Tyres(o.plan.start, o.wear0); this.me.ty.w0 = o.wear0; } this.plan = o.plan; this.planI = 0; this.autoPit = o.autoPit; this.call = null; this.auto = false; this.stats = { over: 0, lost: 0, top: 0, boosts: 0 }; this.splits = {}; this.launch = 0; this.jump = 0;
  }
  say(k, d = {}) { this.ev.push({ k, ...d }); }
  get slow() { return this.red ? .38 : this.sc ? this.sc.st === 'in' ? .60 : .68 : this.vsc > 0 ? .60 : 0; } // how much of racing speed is allowed, 0 when racing
  // ---- safety car: it leads the field round, everybody closes up, and the race starts again at the line
  deploy() { const T = this.T, lead = this.order.find(c => !c.out && !c.pit) || this.order[0], g = 240; this.sc = { st: 'out', t: 0, prog: lead.prog + g, s: mod(lead.prog + g, T.L), v: 24, d: T.pit.side * (T.half + 1), x: 0, y: 0, z: 0, h: 0, order: this.order.filter(c => !c.out).map(c => c.id) }; this.vsc = 0; this.scOver = 0; this.scBad = 0; T.at(this.sc.s, this.sc.d, this.sc); this.say('sc', { on: true }); const p = this.player; if (this.me.ty.wear > .16 && !p.pit && this.laps - p.lap > 0 && !this.dur) this.say('scbox', {}); }
  safety(dt) { const T = this.T, q = this.sc; if (!q) return; q.t += dt; const run = this.order.filter(c => !c.out && !c.pit), lead = run[0] || this.player, gap = q.prog - lead.prog, near = run.filter(c => q.prog - c.prog < 330).length / Math.max(1, run.length), ref = T.arr(this.ref.v, q.s); const tight = near > .72; let v = clamp(ref * (tight ? .60 : .50), 17, tight ? 60 : 47); if (gap > 90) v *= .62; else if (gap < 16) v = Math.max(v, lead.v + 2); if (q.st === 'out' && (q.t > 30 && near > .72 || q.t > 78) && gap < 60 && mod(lead.prog, T.L) > T.L * .45) { q.st = 'in'; this.say('sc', { ending: true }); } let d = T.lineAt(q.s); if (q.st === 'in') { const e = mod(T.pit.in - q.s, T.L); if (e < 320 || q.off) { v = clamp(ref * .8, 20, 70); } if (e < 60 || q.off) { q.off = 1; d = T.pit.side * (T.pit.box ?? T.half + 6); } } else if (q.t < 4) d = T.pit.side * (T.half - 1);
    q.v += clamp(v - q.v, -14 * dt, 8 * dt); const ds = q.v * dt; q.prog += ds; q.s = mod(q.s + ds, T.L); q.d += clamp(d - q.d, -5 * dt, 5 * dt); T.at(q.s, q.d, q); q.gone = q.off && Math.abs(q.d) > T.half + 3;
    if (q.st === 'in' && (this.scLap ??= Math.floor(lead.prog / T.L)) < Math.floor(lead.prog / T.L)) { this.sc = null; this.scLap = null; this.goT = Math.min(this.goT, this.t - 5); this.say('sc', { on: false }); return; } if (q.st !== 'in') this.scLap = null;
    // no passing behind the safety car, though you may be waved past somebody in trouble
    const me = this.player; if (me.pit || this.auto || (this.o.stewards ?? 1) === 0) return; const mi = q.order.indexOf('YOU'), stolen = this.cars.find(c => !c.out && !c.pit && !c.free && q.order.indexOf(c.id) < mi && q.order.indexOf(c.id) >= 0 && c.prog < me.prog - 5 && !(c.box0)); if (stolen) { this.scBad += dt; if (this.scBad > 1.5 && !q.told) { q.told = 1; this.say('giveback', { c: stolen }); } if (this.scBad > 9) { this.scBad = -99; this.penalty(me, 5, 'passing behind the safety car'); q.order = this.order.map(c => c.id); } } else { this.scBad = Math.max(0, this.scBad - dt * 2); q.told = 0; } for (const c of this.cars) if (c.pit) { q.order = q.order.filter(x => x !== c.id); } if (me.pit) q.order = this.order.map(c => c.id); }
  trouble(why) { // something is parked or broken on the track: how serious is it?
    if (this.kind !== 'race' || this.state !== 'race' || this.sc || this.vsc > 0 || this.red) return; const left = this.laps - (this.order[0]?.lap || 1), x = Math.random(), hard = why === 'crash' ? .22 : .08; if (!this.dur && left >= 2 && !this.hadRed && x < hard) { this.hadRed = 1; this.red = { t: 0 }; this.haltAt = this.t; this.say('red', {}); } else if (left >= 1 && x < (why === 'crash' ? .85 : .58)) this.deploy(); else { this.vsc = 22 + Math.random() * 12; this.vscOver = 0; this.say('vsc', { on: true }); } }
  redTick(dt) { this.red.t += dt; if (this.red.t > 6) { this.state = 'halt'; this.haltT = 0; this.say('halt', { pos: this.player.pos }); } }
  resume(tyre) { // back to the grid in the order you stopped, with fresh tires and a mended car
    const T = this.T, run = this.order.filter(c => !c.out), base = Math.ceil(run[0].prog / T.L) * T.L, lap = base / T.L + 1, w = this.env.wet, left = this.laps - lap + 1, best = () => w > .6 ? 'W' : w > .3 ? 'I' : left / this.laps < .4 ? 'S' : left / this.laps < .62 ? 'M' : 'H'; this.red = null; this.sc = null; this.vsc = 0; this.call = null; this.me.boost = false;
    run.forEach((c, i) => { const s = T.L - 9 - i * 9, d = (i % 2 ? -1 : 1) * T.half * .43; c.prog = base + s - T.L; c.lap = lap; c.lapT = 0; c.start0 = i + 1; c.pit = null; if (c.me) { const m = this.me, k = tyre || best(); if (k !== 'keep') { const used = this.sets && this.sets[k] != null && this.sets[k] <= 0; if (this.sets?.[k] > 0) this.sets[k]--; if (k !== m.ty.c || c.stops) this.planI = this.plan.stops.length; if (k !== m.ty.c) c.stops++; m.ty = new Tyres(k, used ? .28 : 0); m.ty.w0 = m.ty.wear; m.ty.tF = m.ty.tR = 78; } const sp = m.spin; m.place(s, d); m.spin = sp; m.dmg = 0; m.bent = 0; m.gear = 1; this.ls = m.p.s; this.pS = m.p.s; } else { const k = best(); if (k !== c.ty.c) c.stops++; c.ty = new Tyres(k); c.s = s; c.d = d; c.v = c.dv = 0; c.off = 0; c.free = null; c.wob = 0; c.passing = 0; c.think = lap; T.at(s, d, c); } });
    this.trace = []; this.launch = 0; this.stuck = 0; this.offTrk = false; this.state = 'grid'; this.lights = 0; this.g0 = this.t + 6.5; this.hold0 = .2 + Math.random() * 1.6; this.retune(); this.say('regrid', {}); }
  setupWeather(w) { const L = this.laps; this.rain = 0; this.sky = []; if (w === 'wet') { this.rain = .8; this.env.wet = .75; } else if (w === 'mixed') { const a = L * (.25 + Math.random() * .3), b = a + L * (.25 + Math.random() * .2); this.sky = [{ lap: a, rain: .5 + Math.random() * .4 }, { lap: b, rain: 0 }]; } }
  retune() { const c = this.me, gF = c.ty.axle(0, this.env.wet), gR = c.ty.axle(2, this.env.wet), s = carSpec(c.d.shape, Math.min(gF, gR), c.fuel * c.fw, 400e3 * MIXP[c.mix] + 262e3); s.mu *= .94; s.cl *= 1 - c.dmg * .2; this.my = speedProfile(this.T, s); this.tuneT = 3; }
  fresh() { const c = this.me, k = c.ty.c + Math.round(this.env.wet * 5) + '/' + c.mix + '/' + (c.fuel * c.fw / 3 | 0); if (this.frK !== k) { this.frK = k; const s = carSpec(c.d.shape, new Tyres(c.ty.c).grip(0, 100, this.env.wet) * ('IW'.includes(c.ty.c) ? 1.0 : 1), c.fuel * c.fw, 400e3 * MIXP[c.mix] + 262e3); s.mu *= .94; this.frT = speedProfile(this.T, s).time; } return this.frT; }
  tyreRate(c = this.me.ty.c) { const t = this.me.ty, a = t.laps - (t.l0 || 0), base = k => this.T.L * this.env.wearK / COMPOUNDS[k].life, mine = a > .4 ? (t.wear - (t.w0 || 0)) / a / base(t.c) : 1; return Math.max(.002, base(c) * clamp(mine, .4, 3)); } // wear per lap, the way you drive
  outlook() { const t = this.me.ty, r = this.tyreRate(), lap = this.ref.time, n = Math.max(3, Math.min(14, this.dur ? 12 : this.laps - this.player.lap + 1)), o = []; for (let k = 0; k <= n; k++) o.push((1 / Math.sqrt(1 - LOSS(Math.min(1, t.wear + r * k))) - 1) * lap * .75); return { loss: o, cliff: Math.max(0, (.66 - t.wear) / r), n }; }
  lapsLeft() { const t = this.me.ty, a = t.laps - (t.l0 || 0), r = a > .4 ? (t.wear - (t.w0 || 0)) / a : this.T.L * this.env.wearK / COMPOUNDS[t.c].life; return Math.max(0, (.80 - t.wear) / Math.max(r, .002)); }
  // ---- fuel: how far it goes the way you drive, and whether that is far enough
  fuelLap(mix = this.me.mix) { return this.env.fuelK * this.T.L * MIXB[mix] * clamp(this.me.lift, .45, 1.2); }
  toGo() { return Math.max(0, this.finish > 1e8 ? this.laps - this.player.prog / this.T.L : Math.min(this.laps, this.finish) - this.player.prog / this.T.L); }
  fuelPlan(mix = this.me.mix) { const lap = this.fuelLap(mix), go = this.toGo(), laps = this.me.fuel / lap; return { lap, laps, go, spare: laps - go, save: go > .05 ? clamp(1 - this.me.fuel / (lap * go), 0, .99) : 0, kg: this.me.fuel * this.me.fw }; }
  fuelWatch() { if (this.kind !== 'race' || this.state !== 'race' || this.dur) return; const f = this.fuelPlan(), F = this.fuelS ||= { k: 'ok', at: -99 }; if (this.auto) { const a = this.fuelPlan(1).spare, m = a < -.02 ? 0 : a > .35 && f.go < 2.5 ? 2 : 1; if (m !== this.me.mix && !(this.t < (F.mt || 0))) { this.me.mix = m; F.mt = this.t + 12; this.retune(); } } if (this.me.fuel <= .01 && F.k !== 'dry') { F.k = 'dry'; this.say('fuel', { what: 'dry' }); } if (F.k === 'dry' || this.player.prog < this.T.L * .6 || f.go < .15) return; if (F.k !== 'short' && f.spare < -.10 && this.t > F.at + 25) { F.k = 'short'; F.at = this.t; this.say('fuel', { what: 'short', by: -f.spare, save: f.save }); } else if (F.k === 'short' && f.spare > .04 && this.t > F.at + 12) { F.k = 'ok'; this.say('fuel', { what: 'ok' }); } }
  vMe = s => this.T.arr(this.my.v, s);
  gap(a, b) { return (b.prog - a.prog) / Math.max(18, (a.v + b.v) / 2 || 40); }
  forecast() { const l = this.player.lap + this.me.p.s / this.T.L, n = this.sky.find(q => q.lap > l); return n ? { rain: n.rain, inLaps: n.lap - l } : null; }
  // ---- main tick
  step(dt, inp) {
    this.t += dt; const T = this.T, E = this.env, me = this.me, pl = this.player; if (this.auto) this.autoT = (this.autoT || 0) + dt;
    if (this.state === 'halt') { me.vx = me.vy = me.r = 0; me.thr = 0; me.brk = 1; if (this.auto && !this.asking && (this.haltT += dt) > 2) this.resume(); return; }
    if (this.state === 'grid') { const gt = this.t - (this.g0 || 0), k = clamp(Math.floor(gt + 6), 0, 5); if (k > this.lights) { this.lights = k; this.say('light', { n: k }); } if (gt < -.05 && this.lights > 1 && inp.thr > .55 && this.o.assist.jump && !this.auto && !this.jumped) { this.jumpT = (this.jumpT || 0) + dt; } if (gt > this.hold0) { this.state = 'race'; this.lights = 0; if (this.g0) { this.halt = (this.halt || 0) + this.t - this.haltAt; } else this.t = 0; this.goT = this.t; this.say('go', { again: !!this.g0 }); } else { if (inp.thr > .5 && gt > -1 && !this.auto) this.revved = true; me.rpm = .3 + inp.thr * .55; me.spin += 0; me.thr = 0; return; } }
    // weather
    const lapF = pl.lap - 1 + me.p.s / T.L; if (this.sky.length && lapF >= this.sky[0].lap) { const q = this.sky.shift(), was = this.rain; this.rain = q.rain; this.say(q.rain > was ? 'rain' : 'dry'); }
    if (E.wet > .3) this.wetRace = true; E.wet = clamp(E.wet + (this.rain > .05 ? this.rain * .020 : -.010) * dt, 0, this.rain > .05 ? this.rain : 1);
    if ((this.tuneT -= dt) < 0) { this.retune(); this.fuelWatch(); }
    if (this.dur && this.finish > 1e8) { const lead = this.order[0]; if (this.t >= this.dur) { this.finish = this.laps = lead.lap; this.say('lastlap'); } else this.laps = Math.max(lead.lap + 1, Math.ceil(lead.prog / T.L + (this.dur - this.t) / (this.ref.time * 1.06))); }
    // player's hands, the AI's hands, or the pit crew's
    let u = inp; const pit = pl.pit, mustAuto = this.auto || (pit && this.autoPit) || this.state === 'done'; E.auto = mustAuto; E.manual = this.o.assist.manual; E.quali = this.kind === 'quali';
    E.help = mustAuto ? 1 : this.o.assist.steer; E.tc = mustAuto || this.o.assist.tc; E.abs = mustAuto || this.o.assist.abs;
    if (pit?.stage === 'box') { me.vx = me.vy = me.r = 0; me.thr = 0; me.brk = 1; pit.t += dt;  if (!pit.fitted && pit.t > pit.pen + (pit.need - pit.pen - pit.extra) * .5) this.fit(pit); if (pit.t >= pit.need) { const traffic = this.cars.some(c => c.v > 4 && c.pit && c.pit.stage !== 'box' && c.d * T.pit.side > T.pit.d0 && mod(me.p.s - c.s, T.L) < 24); if (!this.autoPit && !this.auto) { if (!pit.green) { pit.green = true; this.say('green', { traffic, need: pit.need }); } pit.wait = (pit.wait || 0) + dt; if (inp.thr > .4) { if (traffic) this.penalty(pl, 5, 'unsafe release'); this.leaveBox(pit); } } else if (!traffic) this.leaveBox(pit); } this.rivals(dt); this.places(dt); return; }
    if (mustAuto) { const box = this.mustBox(); const lane = pit || box ? this.pitLine(pl) : null; const st = pit?.stage === 'in' ? this.boxDist(pl) : 1e9; let lim = 200; if (pit && T.pitWalled(me.p.s)) lim = T.pit.limit - .3; else if (this.call && !(pit && pit.stage === 'out') && pl.lap < this.laps) { const e = mod(T.pit.wallIn - me.p.s, T.L); if (e < 400) lim = Math.sqrt(T.pit.limit ** 2 + 2 * 7 * Math.max(0, e - 14)); } if (st < 60) lim = Math.min(lim, st < .5 ? 0 : Math.sqrt(2 * 5 * (st - .35))); for (const c of this.cars) { const q = mod(c.s - me.p.s, T.L); if (q < 130 && Math.abs(c.d - me.p.d) < 2.2 && !(c.pit?.stage === 'box')) lim = Math.min(lim, Math.max(c.v < 3 && !this.red && !pit ? 3.5 : 0, Math.sqrt(c.v * c.v + 2 * 13 * (1 - E.wet * .38) * Math.max(0, q - 6.8)) + (q < 6.2 ? (q - 6.2) * 1.2 : 0))); } if (this.slow) { lim = Math.min(lim, T.arr(this.ref.v, me.p.s) * this.slow); if (this.sc && !this.sc.off) { const q = this.sc.prog - pl.prog; if (q > 0 && q < 60) lim = Math.min(lim, this.sc.v + Math.max(0, q - 12) * .5); } } let path = lane || (this.slow ? T.lineAt.bind(T) : this.passLine()); if (!lane) { let lo = -T.half + 1.2, hi = T.half - 1.2; for (const c of this.cars) { const q = mod(c.s - me.p.s + T.L / 2, T.L) - T.L / 2; if (Math.abs(q) > 6.5 || Math.abs(c.d - me.p.d) > 5) continue; if (c.d > me.p.d) hi = Math.min(hi, c.d - 2.7); else lo = Math.max(lo, c.d + 2.7); } if (lo > -T.half + 1.3 || hi < T.half - 1.3) { const f = path, a = Math.min(lo, hi), b = Math.max(lo, hi); path = s => clamp(f(s), a, b); } } u = drive(T, me, this.vMe, path, lim); if (this.state === 'done') { u.thr *= .4; } u.boost = this.auto && (me.ovr ? me.es > .8 : me.es > 2.4) && u.thr > .95 && me.vx > 40 && me.vx < 86; u.limit = pit && T.pitWalled(me.p.s); }
    else { if (this.o.assist.steer > .45 && this.call && (!pit || pit.stage === 'in') && me.p.s > T.L / 2 && pl.lap < this.laps) { const e = mod(T.pit.wallIn - me.p.s, T.L), lim = e < 500 ? Math.sqrt(T.pit.limit ** 2 + 2 * 11 * Math.max(0, e - 16)) : 999; if (me.vx > lim) u = { ...inp, thr: 0, brk: Math.max(inp.brk, clamp((me.vx - lim) * .3, .1, .8)) }; }
      if (this.o.assist.steer > .45) { if (T.pitWalled(me.p.s) && pit) u = { ...u, limit: true }; if (this.red && !pit) { const lr = Math.max(9, T.arr(this.ref.v, me.p.s) * .38 * (this.red.t > 4 ? .5 : 1)); if (me.vx > lr) u = { ...u, thr: 0, brk: Math.max(u.brk, .35) }; } if ((this.vsc > 0 || this.sc) && !pit && this.vscLim && me.vx > this.vscLim - 1) u = { ...u, thr: 0, brk: Math.max(u.brk, clamp((me.vx - this.vscLim) * .12, 0, .5)) }; }
      if (this.o.assist.brake && !pit) { const ds = 5, wg = 1 - E.wet * .38; let v = 200; for (let k = Math.ceil((8 + me.vx * me.vx * .024) / ds); k > 0; k--) { const vr = this.vMe(me.p.s + k * ds + me.vx * .06); v = Math.min(vr, Math.sqrt(v * v + 2 * ds * (11.5 + v * v * .0042) * wg)); } v *= 1.055; if (me.vx > v) u = { ...inp, thr: 0, brk: Math.max(inp.brk, clamp((me.vx - v) * .22, .1, 1)) }; } if (this.launch < 1.2 && me.vx < 40) { this.launch += dt; } }
    if (this.jump > 0) { this.jump -= dt; } me.boost = !!u.boost && !pit; me.pitPath = this.call || pit ? this.pitLine(pl) : null; this.tow(me); const d0 = me.p.d; me.step(dt, u, E); this.myDv = (this.myDv || 0) + ((me.p.d - d0) / dt - (this.myDv || 0)) * .2; this.walls(); this.contact(dt); this.limits(dt); this.pitLogic(dt); this.control(dt); this.rivals(dt); this.places(dt); this.faults(dt); this.rescue(dt, u); this.stats.top = Math.max(this.stats.top, me.v);
  }
  passLine() { // when the AI has your car, move aside for slower traffic
    const me = this.me, T = this.T; let near = null, g = 1e9; for (const c of this.cars) { const q = mod(c.s - me.p.s, T.L); if (q < 7 + me.v * .7 && q < g && !c.pit) { g = q; near = c; } }
    if (!near || near.v > me.v + 3) { this.pl = (this.pl || 0) * .97; } else { const side = near.d > 0 ? -1 : 1; this.pl = lerp(this.pl || 0, clamp(near.d + side * 2.9, -T.half + 1.6, T.half - 1.6) - T.lineAt(me.p.s), .06); }
    return s => clamp(T.lineAt(s) + this.pl, -T.half + 1.3, T.half - 1.3);
  }
  rescue(dt, u) { // stuck in the gravel or facing a wall: the marshals put you back on the road
    const c = this.me, lost = Math.abs(Math.atan2(Math.sin(c.h - this.T.at(c.p.s).h), Math.cos(c.h - this.T.at(c.p.s).h))) > 1.9; if (this.state === 'race' && !this.player.pit && ((c.v < 4 && this.t > 6) || (lost && c.v < 14))) this.stuck = (this.stuck || 0) + dt; else this.stuck = 0;
    if (this.stuck > 2.6) { this.stuck = 0; const s = c.p.s, sp = c.spin; c.place(s, this.T.lineAt(s)); c.vx = 14; c.spin = sp; c.gear = 1; c.stun = 0; this.say('reset'); } }
  control(dt) {
    const T = this.T, me = this.me, s = me.p.s, D = T.detect, crossed = (a, b) => a != null && a < D && b >= D && b - a < 200; me.noSM = !!this.slow;
    if (crossed(this.dS, s)) { const i = this.order.indexOf(this.player), up = this.order[i - 1], g = up ? this.gap(this.player, up) : 9, was = me.ovr; me.ovr = this.kind === 'race' && this.player.lap >= 1 && g < 1 && this.env.wet < .3 && !this.slow && !this.player.pit; if (me.ovr) this.say('overtake', { o: up }); } this.dS = s;
    if (this.kind !== 'race' || this.state !== 'race') return;
    if (this.fail == null) { this.fail = this.cars.length && Math.random() < (this.dur ? .8 : .45) ? { t: 25 + Math.random() * Math.min(900, (this.dur || this.laps * this.ref.time) * .6), c: this.cars[Math.random() * this.cars.length | 0] } : { t: 1e9 }; }
    if (this.t > this.fail.t) { const c = this.fail.c; this.fail.t = 1e9; if (!c.pit && !c.done) { c.out = true; this.say('retire', { c, why: ['engine', 'gearbox', 'hydraulics', 'battery'][Math.random() * 4 | 0] }); this.vscIn = 5; this.vscWhy = 'stop'; } }
    if (this.vscIn > 0 && (this.vscIn -= dt) <= 0) this.trouble(this.vscWhy); if (this.red) return this.redTick(dt); if (this.sc) this.safety(dt); if (this.sc) { const q = this.sc, near = q.prog - this.player.prog, lim = this.vscLim = Math.max(20, near > 0 && near < 40 ? Math.min(this.T.arr(this.ref.v, s) * .7, q.v + Math.max(0, near - 14) * .5) : this.T.arr(this.ref.v, s) * .70); if (me.v > lim + 8 && !this.player.pit && !this.auto && (this.o.stewards ?? 1) > 0) { this.scOver += dt; if (this.scOver > 5) { this.scOver = -20; this.penalty(this.player, 5, 'speeding behind the safety car'); } } else this.scOver = Math.max(0, this.scOver - dt); }
    if (this.vsc > 0) { this.vsc -= dt; const lim = this.vscLim = Math.max(22, this.T.arr(this.ref.v, s) * .62); if (me.v > lim + 6 && !this.player.pit && (this.o.stewards ?? 1) > 0) { this.vscOver += dt; if (this.vscOver > 4) { this.vscOver = -9; this.penalty(this.player, 5, 'speeding under the virtual safety car'); } } if (this.vsc <= 0) { this.vsc = 0; this.say('vsc', { on: false }); } }
  }
  tow(me) { let k = 0; for (const c of this.cars) { const q = mod(c.s - me.p.s, this.T.L); if (q > 4 && q < 55 && Math.abs(c.d - me.p.d) < 2.2) k = Math.max(k, 1 - q / 55); } me.tow = lerp(me.tow, k, .08); }
  // ---- collisions: cars are solid boxes with mass and spin, not points on a rail
  walls() {
    const c = this.me, T = this.T, p = c.p; let hiD = T.half + T.arr(T.eL, p.s), loD = -(T.half + T.arr(T.eR, p.s)); if (T.inPitZone(p.s)) { const P = T.pit, d = p.d * P.side, w = T.pitWalled(p.s), inside = w && d > P.d0; const out = w && !inside ? P.d0 : P.d1 + .6; if (P.side > 0) { hiD = out; if (inside) loD = P.d0 + .3; } else { loD = -out; if (inside) hiD = -P.d0 - .3; } }
    const o = T.at(p.s), nx = o.tz, nz = -o.tx, cs = Math.cos(c.h), sn = Math.sin(c.h); let worst = 0, lx = 0, lz = 0; // which corner of the car is deepest into the barrier
    for (const x of [BW, -BW]) for (const z of [BF, BR]) { const d = p.d + (cs * x + sn * z) * nx + (-sn * x + cs * z) * nz, k = d > hiD ? d - hiD : d < loD ? d - loD : 0; if (Math.abs(k) > Math.abs(worst)) { worst = k; lx = x; lz = z; } } if (!worst) return;
    c.x -= nx * worst; c.z -= nz * worst; const sg = Math.sign(worst), rx = cs * lx + sn * lz, rz = -sn * lx + cs * lz, vx = sn * c.vx + cs * c.vy + c.r * rz, vz = cs * c.vx - sn * c.vy - c.r * rx, vn = (vx * nx + vz * nz) * sg; if (vn <= 0) return;
    const m = c.a.mass + c.fuel * c.fw, I = 1500, rn = rz * nx - rx * nz, rt = rz * o.tx - rx * o.tz, jn = -(1 + .22 * Math.min(1, vn / 6)) * vn / (1 / m + rn * rn / I), vt = vx * o.tx + vz * o.tz, jt = clamp(-vt / (1 / m + rt * rt / I), -Math.abs(jn) * .32, Math.abs(jn) * .32); this.kick(c, nx * sg * jn + o.tx * jt, nz * sg * jn + o.tz * jt, rx, rz, m, I); this.bang(vn, 'wall', lz > 0, c.x + rx, c.z + rz, lx);
  }
  kick(c, jx, jz, rx, rz, m, I) { const cs = Math.cos(c.h), sn = Math.sin(c.h), dx = jx / m, dz = jz / m; c.vx += sn * dx + cs * dz; c.vy += cs * dx - sn * dz; c.r = clamp(c.r + (rz * jx - rx * jz) / I, -4.5, 4.5); c.stun = Math.min(.5, Math.hypot(dx, dz) * .05); }
  bang(imp, what, nose, x, z, side) { if (imp < 1) return; if (imp > (this.stats?.hit || 0)) { this.stats.hit = imp; this.stats.hitWhat = what; } if (imp > 13 && what === 'wall' && !(this.crashT > this.t - 40)) { this.crashT = this.t; if (Math.random() < .5) { this.vscIn = 4; this.vscWhy = 'crash'; } } if (what === 'car') this.lastBang = this.t; if (this.t - (this.bangT || -9) > .22) this.say('hit', { imp, what, x, z }); this.bangT = this.t; const lim = what === 'car' ? 5 : 4; if (imp > lim && this.state === 'race') { const m = this.me, was = m.dmg; if (nose) m.dmg = Math.min(1, was + (imp - lim) * (what === 'car' ? .022 : .036)); else m.bent = clamp((m.bent || 0) + Math.sign(side || 1) * (imp - lim) * .0022, -.03, .03); if (m.dmg > .25 && was <= .25) this.say('damage'); if (Math.abs(m.bent || 0) > .012 && !this.saidBent) { this.saidBent = 1; this.say('bent'); } } }
  contact(dt) {
    const c = this.me, T = this.T, A = { x: c.x, z: c.z, h: c.h }; for (const o of this.cars) {
      const dx = o.x - c.x, dz = o.z - c.z; if (dx * dx + dz * dz > 36) continue; const hit = boxes(A, o); if (!hit) continue; const { nx, nz, pen, px, pz } = hit; // n points from you to them
      c.x -= nx * pen * .55; c.z -= nz * pen * .55; const t = T.at(o.s); if (!o.free) o.d += (nx * t.tz - nz * t.tx) * pen * .5; else { o.free.x += nx * pen * .5; o.free.z += nz * pen * .5; }
      const cs = Math.cos(c.h), sn = Math.sin(c.h), ra = [px - c.x, pz - c.z], rb = [px - o.x, pz - o.z], ov = o.free ? [o.free.vx, o.free.vz, o.free.w] : [Math.sin(o.h) * o.v, Math.cos(o.h) * o.v, 0], ax = sn * c.vx + cs * c.vy + c.r * ra[1], az = cs * c.vx - sn * c.vy - c.r * ra[0], bx = ov[0] + ov[2] * rb[1], bz = ov[1] - ov[2] * rb[0], vn = (ax - bx) * nx + (az - bz) * nz; if (vn <= 0) continue;
      const m = c.a.mass + c.fuel * c.fw, M = 805, I = 1500, na = ra[1] * nx - ra[0] * nz, nb = rb[1] * nx - rb[0] * nz, e = vn > 3 ? .16 : 0, jn = (1 + e) * Math.min(vn, 22) / (1 / m + 1 / M + na * na / I + nb * nb / I), tx = -nz, tz = nx, vt = (ax - bx) * tx + (az - bz) * tz, jt = clamp(vt / (1 / m + 1 / M), -jn * .28, jn * .28), jx = nx * jn + tx * jt, jz = nz * jn + tz * jt; this.kick(c, -jx, -jz, ra[0], ra[1], m, I);
      const w = (rb[1] * jx - rb[0] * jz) / I, nv = [ov[0] + jx / M, ov[1] + jz / M], big = Math.hypot(jx, jz) / M; if (big > 2.4 || Math.abs(w) > .55 || o.free) { const f = o.free ||= { x: o.x, z: o.z, h: o.h, t: 0 }; f.vx = nv[0]; f.vz = nv[1]; f.w = clamp(ov[2] + w, -5, 5); if (big > .8) f.t = 0; if (big > 3 || Math.abs(w) > 1) { this.say('spin', { c: o }); if (big > 6 && Math.random() < .16 && this.kind === 'race' && !o.out && !o.done) { o.out = true; o.free && (o.free.t = 0); this.say('retire', { c: o, why: 'crash damage' }); this.vscIn = 3; this.vscWhy = 'crash'; } } } else { o.v = Math.max(0, Math.sin(o.h) * nv[0] + Math.cos(o.h) * nv[1]); o.dv = clamp(o.dv + (jx * t.tz - jz * t.tx) / M, -5, 5); o.wob = clamp((o.wob || 0) + w * .25, -.2, .2); }
      o.shy = 1.4; this.lastHit = o; this.bang(Math.min(vn, 20), 'car', ra[0] * sn + ra[1] * cs > 1.3, px, pz, ra[0] * cs - ra[1] * sn);
    }
    for (let i = 0; i < this.cars.length; i++) for (let j = i + 1; j < this.cars.length; j++) { const a = this.cars[i], b = this.cars[j], q = mod(b.s - a.s + T.L / 2, T.L) - T.L / 2; if (Math.abs(q) > 4.9 || a.free || b.free || a.pit?.stage === 'box' || b.pit?.stage === 'box') continue; const e = b.d - a.d; if (Math.abs(e) < 1.95) { const k = (1.95 - Math.abs(e)) * (e < 0 ? -1 : 1) * Math.min(1, dt * 5); a.d -= k; b.d += k; const r = q > 0 ? a : b; if (Math.abs(q) > 3.4) r.v = Math.min(r.v, (r === a ? b : a).v - .5); } }
  }
  loose(c, dt) { // a rival knocked off its line slides and spins on its own tires until it can drive again
    const T = this.T, f = c.free; f.t += dt; const cs = Math.cos(f.h), sn = Math.sin(f.h); let u = f.vx * sn + f.vz * cs, v = f.vx * cs - f.vz * sn; const p = T.project(f.x, f.z, T.at(c.s).i), off = Math.abs(p.d) > T.half + 1.5, g = off ? 7 : 13; v -= clamp(v, -g * dt, g * dt); u -= clamp(u, -1, 1) * (off ? 8 : 4) * dt; f.w *= Math.exp(-dt * (off ? 3 : 1.7)); f.w += clamp(v * .05, -.5, .5) * dt; f.vx = u * sn + v * cs; f.vz = u * cs - v * sn; f.h += f.w * dt; f.x += f.vx * dt; f.z += f.vz * dt;
    const hi = T.half + T.arr(T.eL, p.s) - 1.1, lo = -(T.half + T.arr(T.eR, p.s)) + 1.1, o = T.at(p.s), k = p.d > hi ? p.d - hi : p.d < lo ? p.d - lo : 0; if (k) { f.x -= o.tz * k; f.z += o.tx * k; const n = f.vx * o.tz - f.vz * o.tx; if (n * k > 0) { f.vx -= o.tz * n * 1.3; f.vz += o.tx * n * 1.3; f.w += clamp(n * .12, -1.5, 1.5); } }
    let ds = p.s - c.s; if (ds > T.L / 2) ds -= T.L; if (ds < -T.L / 2) ds += T.L; c.prog += ds; c.s = p.s; c.d = clamp(p.d, lo, hi); c.x = f.x; c.z = f.z; c.y = o.y; c.h = f.h; c.v = Math.hypot(f.vx, f.vz); c.steerV = clamp(-v * .06, -.35, .35); const rel = Math.atan2(Math.sin(f.h - o.h), Math.cos(f.h - o.h));
    if ((f.t > .45 && Math.abs(v) < 1.6 && Math.abs(f.w) < .35 && Math.abs(rel) < .8) || f.t > 3.2) { c.wob = rel; c.v = Math.max(2, Math.min(c.v, Math.abs(u))); c.dv = 0; c.free = null; c.ty.wF = c.ty.wR = Math.min(1, c.ty.wear + .03); }
  }
  limits(dt) { // stewards: 0 relaxed, 1 fair, 2 strict
    const T = this.T, me = this.me, p = me.p, off = Math.abs(p.d) - T.half - .95, lv = this.o.stewards ?? 1; if (this.lastBang != null && this.t - this.lastBang < 3) this.shoved = true;
    if (off > 0 && !(T.inPitZone(p.s) && p.d * T.pit.side > 0)) { if (!this.offTrk && me.v > 20) { this.offTrk = true; this.offT0 = this.t; this.offS = p.s; this.offG = 0; this.shoved = this.lastBang != null && this.t - this.lastBang < 3; } if (off > 1.4) this.offFar = true; if (this.offTrk) this.offG += (me.v / Math.max(12, this.vMe(p.s)) - 1) * dt; }
    else if (this.offTrk && off < -.6) { this.offTrk = false; const t = this.t - this.offT0, fast = me.v / Math.max(12, this.vMe(p.s)), cheat = t > .35 && !this.shoved && (this.offG > .10 || fast > 1.05 && me.thr > .5) && !(this.player.lap <= 1 && this.kind === 'race');
      if (!cheat || lv === 0) { if (this.offFar) this.say('ran', { shoved: this.shoved }); this.offFar = false; return; } this.offFar = false;
      this.lapWarn = true; this.warn++; const max = lv === 2 ? 3 : 4; this.say('limits', { n: this.warn, max }); if (this.kind === 'race' && this.warn >= max) { this.warn = 0; this.penalty(this.player, 5, 'gaining time off the track'); } if (this.kind !== 'race') this.dirty = true; } }
  penalty(c, s, why) { if (this.state === 'done') return; this.pen[c.id] = (this.pen[c.id] || 0) + s; this.say('penalty', { c, s, why }); }
  tyreNews(dt) { // the engineer talks when something changes, not every second
    if ((this.tnT = (this.tnT ?? 8) - dt) > 0 || this.state !== 'race' || this.player.pit) return; this.tnT = 1.2; const t = this.me.ty, seen = t.seen ||= {}, F = Math.max(t.w[0], t.w[1]), Rr = Math.max(t.w[2], t.w[3]), front = F > Rr, tell = (k, d) => { if (!seen[k]) { seen[k] = 1; this.say('tyre', { what: k, front, ...d }); this.tnT = 9; return true; } };
    if (this.me.puncture) { this.me.puncture = 0; this.say('puncture', { i: t.burst }); return; } const hot = [0, 1, 2, 3].filter(i => t.state(i) === 'hot');
    if (t.wear > .86) return tell('gone'); if (t.wear > .62) return tell('cliff'); if (hot.length) { if (t.hotN = (t.hotN || 0) + 1, t.hotN > 2 && !(t.quietT > this.t)) { t.quietT = this.t + 45; t.hotN = 0; this.say('tyre', { what: 'hot', front: hot[0] < 2 }); } return; } if (t.flat[0] > .3 || t.flat[1] > .3) return tell('flat'); if (Math.max(...t.grain) > .45) return tell('grain'); if (t.laps > .3 && t.laps < 1 && t.t.every(x => x > t.window[0])) return tell('ready'); }
  faults(dt) { this.tyreNews(dt); const c = this.me, A = c.a; if (c.engT > 131 && !this.hotT) { this.hotT = 1; this.say('hot'); } if (this.state === 'race' && !c.broken && Math.random() < dt * (Math.max(0, c.engT - 132) * .0015 + (this.o.engBad || 0) * .00045 + (c.d.shape.flex > .5 && c.v > 78 ? .0022 * c.d.shape.flex : 0))) { if (c.engT > 132 || (this.o.engBad || 0) > 0 && c.d.shape.flex <= .5) { c.broken = 1; this.say('engine'); } else { c.dmg = Math.min(1, c.dmg + .5); this.say('snap'); } } }
  // ---- pits
  boxS(c) { return this.T.pit.boxS + c.box * this.T.pit.gap; }
  boxDist(c) { const s = c.me ? this.me.p.s : c.s, q = mod(this.boxS(c) - s, this.T.L); return q > this.T.L / 2 ? q - this.T.L : q; }
  pitLine(c) { const T = this.T, b = this.boxS(c); return s => { const q = T.pitD(mod(s, T.L)); if (q == null) return T.lineAt(s); let k = 0; if (!c.pit || c.pit.stage === 'in') { const e = mod(b - s + T.L / 2, T.L) - T.L / 2; k = e > 0 ? 1 - clamp((e - 5) / 14, 0, 1) : 1; } else { const e = mod(s - b + T.L / 2, T.L) - T.L / 2; k = 1 - clamp((e - 3) / 14, 0, 1); } k = k * k * (3 - 2 * k); return lerp(q, T.pit.box * T.pit.side, k); }; }
  mustBox() { return this.call && this.player.lap < this.laps + (this.me.p.s > this.T.L / 2 ? 0 : 1) && this.T.inPitZone(this.me.p.s) && this.me.p.s > this.T.L / 2; }
  think() { // the strategist: runs once a lap, before the pit entry
    const T0 = this.T.L, c = this.me, L = this.player.lap, left = this.laps - L, w = this.env.wet, cur = c.ty.c, slick = 'SMH'.includes(cur), R = this.plan.rules; let call = null; if (left < 1) return null;
    const best = () => w > .6 ? 'W' : w > .3 ? 'I' : left / this.laps < .34 ? 'S' : left / this.laps < .56 ? 'M' : 'H';
    if (R.rain && slick && (w > .34 || (this.rain > .3 && w > .22))) call = { c: this.rain > .65 ? 'W' : 'I', why: 'rain' };
    else if (R.rain && !slick && w < .2 && this.rain < .1) call = { c: best(), why: 'drying' };
    else if (c.ty.burst >= 0) call = { c: slick ? best() : cur, why: 'puncture' };
    else if (R.damage && c.dmg > .3) call = { c: w > .3 ? best() : this.plan.stops[this.planI]?.c || best(), why: 'damage' };
    else if (this.plan.stops[this.planI] && L >= this.plan.stops[this.planI].lap && slick) call = { c: this.plan.stops[this.planI].c, why: 'plan' };
    else if (R.wear && c.ty.wear + T0 * this.env.wearK / COMPOUNDS[cur].life > .92 && left > 0) call = { c: best(), why: 'wear' };
    const per = this.env.fuelK * T0 * 1.12; if (this.dur && !call && c.fuel < per * 1.35 && left > 0) call = { c: best(), why: 'fuel' };
    if (this.kind !== 'race') return null; if (!call && !this.dur && this.laps > 3 && left === 1 && !this.player.stops && slick && w < .2) call = { c: 'S', why: 'rule' };
    return call;
  }
  box(c, why = 'you') { this.call = c ? { c, why } : null; if (c) this.say('call', { c, why }); }
  fit(p) { const me = this.me; p.fitted = true; const o = me.ty.c; const used = this.sets && this.sets[p.c] != null && this.sets[p.c] <= 0; if (this.sets?.[p.c] > 0) this.sets[p.c]--; me.ty = new Tyres(p.c, used ? .28 : 0); me.ty.w0 = me.ty.wear; me.ty.tF = me.ty.tR = 'IW'.includes(p.c) ? 60 : 78; if (used) this.say('usedset', { c: p.c }); if (p.wing) { me.dmg = 0; me.bent = 0; } if (this.dur) me.fuel = this.tank; this.player.stops++; if (this.plan.stops[this.planI] && p.why !== 'rain' && p.why !== 'drying') this.planI++; this.retune(); }
  leaveBox(p) { p.stage = 'out'; this.call = null; this.say('release', { need: p.need, c: p.c, wait: p.wait || 0 }); }
  pitLogic(dt) {
    const T = this.T, me = this.me, pl = this.player, s = me.p.s, S = T.pit.in - 160; if (this.state === 'done') { return; }
    if (this.pS < S && s >= S && !pl.pit) { if (this.autoPit) { const c = this.think(); if (c) { if (!this.call || this.call.why !== 'you') { this.call = { ...c }; this.say('call', c); } } } else { const c = this.think(); if (c && !this.call) this.say('advice', c); } } this.pS = s;
    if (!pl.pit && this.call && s > T.pit.in && (this.autoPit || this.auto) && pl.lap < this.laps) pl.pit = { stage: 'in', ...this.call, wing: me.dmg > .12 || Math.abs(me.bent || 0) > .012 };
    if (!pl.pit && T.pitWalled(s) && me.p.d * T.pit.side > T.pit.d0) { const c = this.call || { c: 'M', why: 'you' }; pl.pit = { stage: 'in', ...c, wing: me.dmg > .12 || Math.abs(me.bent || 0) > .012 }; this.say('pitin', { c: pl }); }
    if (pl.pit?.stage === 'in' && T.pitWalled(s) && me.p.d * T.pit.side < T.pit.d0 - .6) { pl.pit = null; this.call = null; this.say('missed', { entry: 1 }); } // on the wrong side of the wall: that stop has to wait a lap
    const p = pl.pit; if (!p) return; if (!p.said && T.pitWalled(s)) { p.said = 1; this.say('pitin', { c: pl }); }
    if (T.pitWalled(s) && me.p.d * T.pit.side > T.pit.d0 && me.v > T.pit.limit + 1.6 && !p.sped && !this.env.auto) { p.sped = 1; if ((this.o.stewards ?? 1) > 0) this.penalty(pl, 5, 'speeding in the pit lane'); }
    if (p.stage === 'in') { const q = this.boxDist(pl); if (Math.abs(q) < 5 && me.v < 1.1 && me.p.d * T.pit.side > T.pit.box - (this.env.auto ? 4.2 : 2)) { const miss = Math.abs(q) > .8 ? Math.abs(q) - .8 : 0, fum = Math.random() < .13 ? 1.2 + Math.random() * 2.2 : 0; p.stage = 'box'; p.t = 0; p.miss = Math.abs(q); p.need = (CREW_OUT + Math.random() * .5) * (this.o.crew || 1) + miss * .55 + fum + (p.wing ? 4.6 : 0) + (this.dur ? 3.5 : 0); p.fum = fum; p.from = me.ty.c; p.pen = this.pen.YOU && this.pen.YOU < 20 ? this.pen.YOU : 0; if (p.pen) { p.need += p.pen; this.pen.YOU = 0; this.say('served', { s: p.pen }); } p.extra = fum + (p.wing ? 4.6 : 0) + (this.dur ? 3.5 : 0); this.say('stopped', { miss: p.miss, fum, wing: p.wing, need: p.need, pen: p.pen }); } else if (q < -9) { p.stage = 'out'; this.say('missed'); } }
    if (p.stage === 'out' && !T.pitWalled(s) && s < T.L / 2) { pl.pit = null; this.say('pitout', { c: pl, pos: pl.pos }); }
  }
  rejoin() { // where you would come out if you stopped now
    const lose = 15 + this.T.pit.len / 31 + (this.me.dmg > .12 ? 4.6 : 0), v = this.T.L / Math.max(50, this.ref.time * 1.04), p = this.player.prog - lose * v; let n = 1; for (const c of this.cars) if (c.prog > p) n++; return n;
  }
  // ---- rivals
  rivals(dt) {
    const T = this.T, E = this.env, me = this.player, P = T.pit; if (this.state === 'grid') return;
    for (const c of this.cars) {
      if (c.free) { this.loose(c, dt); continue; } c.wob = (c.wob || 0) * Math.exp(-dt * 2.2);
      const r = c.r, w = c.ty.wear, slick = 'SMH'.includes(c.ty.c), g = c.ty.grip(w, slick ? (c.ty.laps < .25 ? 80 : 104) : 70, E.wet) / 1.70 * (1 - E.wet * .11), lapF = c.prog / T.L;
      if (this.t - this.goT < .12 + (1.6 - (r.start || 1)) * .25 + (c.start % 3) * .06) continue;
      const near0 = mod(this.me.p.s - c.s + T.L / 2, T.L) - T.L / 2, near = Math.abs(near0); let band = 1; const gp = (me.prog - c.prog) / T.L; const loose = this.pace < .97 ? 1 : this.pace < 1.02 ? .5 : .12; const gm = Math.abs(gp * T.L); if (this.kind === 'race' && gm > 70) band += Math.sign(gp) * Math.min(gp > 0 ? .8 : 1, (gm - 70) / 800) * .055 * loose * (c.pos < 3 ? .8 : 1); // holds the field together from afar. A car you are actually racing has only its own pace
      const k = r.skill * (this.kind === 'race' ? .981 : .965) * (1 + (this.o.drift?.[c.id] || 0)) * this.pace * (1 + c.form) * band * (c.dry ? .74 : c.saving ? .984 : 1) * (1 + (r.wet || 0) * E.wet) * (this.kind === 'race' && !this.dur ? 1 + .011 * (clamp(lapF / this.laps, 0, 1) - .5) : 1), /* lighter as they burn it off, like you */
         vT = x => T.arr(this.ref.v, x) * Math.sqrt(clamp(g, .3, 1.3)) * k;
      let vt = Math.min(vT(c.s + c.v * .12), 1e3); for (let q = 1; q < 4; q++) vt = Math.min(vt, Math.sqrt(vT(c.s + q * c.v * .14) ** 2 + 2 * q * c.v * .14 * 24 * g));
      // traffic. ah: the next car up the road, fr: the next one in this lane, lo and hi: the room between whoever is alongside
      let ah = null, gap = 1e9, fr = null, fg = 1e9, lo = -T.half + 1.3, hi = T.half - 1.3, held = 999; for (const o of this.all) { if (o === c || (o.out && Math.abs(o.d) > T.half)) continue; const os = o.me ? this.me.p.s : o.s, o0 = o.me ? this.me.p.d : o.d; if (!!o.pit !== !!c.pit && T.inPitZone(c.s) && Math.abs(o.pit ? o0 : c.d) > T.half + .5) continue; const q = mod(os - c.s, T.L), dd = o0 - c.d; if (q < gap) { gap = q; ah = o; } if (q < fg && Math.abs(dd) < 2.15) { fg = q; fr = o; } const z = q > T.L / 2 ? q - T.L : q; if (z > -5.8 && z < 5.8 && Math.abs(dd) < 5.5 && (Math.abs(dd) > 1.2 || Math.abs(z) < 4)) { if (!o.me) { if (dd > 0) hi = Math.min(hi, o0 - 2.2); else lo = Math.max(lo, o0 + 2.2); } if (z > .6) held = Math.min(held, o.v); } }
      let beside = 0; const od = fr ? (fr.me ? this.me.p.d : fr.d) : 0, ov = fr ? fr.v : 0, line = T.lineAt(c.s + 8 + c.v * .12), t0 = this.t - this.goT; let tgt = c.pit ? this.pitLine(c)(c.s + 4 + c.v * .15) : line + c.off; if (c.d0 == null) c.d0 = c.d; if (t0 < 7 && !c.pit && this.kind === 'race') tgt = lerp(c.d0, tgt, clamp((t0 - 1.5) / 5.5, 0, 1)); let tow = 0;
      const bend = Math.abs(T.arr(T.k, c.s + c.v * .3)) > .0036, k1 = Math.abs(T.arr(T.k, c.s)) > .0036; c.passing = Math.max(0, (c.passing || 0) - dt);
      if (!c.pit && fr && fg < 50) tow = 1 - fg / 50;
      if (!c.pit && this.kind === 'race') {
        // following closely through a corner costs grip, and two cars side by side cannot both take the line
        if (k1 && fr && fg < 24) vt *= 1 - .024 * (1 - fg / 24); if (held < 999 && !(c.passing > 0) && t0 > 6) vt = Math.min(vt, Math.max(12, held - (k1 ? 2.5 : 1))); /* no move on: tuck back in behind */ if (k1 && t0 < 25 && gap < 20) vt *= .975;
        // a move: on a straight or into the brakes, with the speed to finish it. Anybody crawling or spinning is passed wherever they are
        const crawl = fr && (fr.out || fr.free || ov < c.v - 9 || fr.dry), near1 = fr && fg < 9 + c.v * (.22 + r.aggr * .16); if (fr && !this.slow && (crawl ? fg < 12 + c.v * .9 : near1 && !bend && c.v > ov + .4 && !(c.sore > this.t)) && !c.passing) { let sd = od > line ? -1 : 1; if (crawl && fr.free) sd = od > 0 ? -1 : 1; if (Math.abs(od + sd * 2.8) > T.half - 1.2) sd *= -1; c.side = sd; c.prey = fr; c.passing = 1.6 + r.aggr * 1.2; c.sore = this.t + c.passing + 2.5 + Math.random() * 5 * (1.3 - r.aggr); }
        if (c.passing > 0 && c.prey) { const o = c.prey, pd = o.me ? this.me.p.d : o.d, z = mod((o.me ? this.me.p.s : o.s) - c.s + T.L / 2, T.L) - T.L / 2; if (z < -6.5 || (z > 7 && o.v > c.v + 1.5)) c.passing = 0; else { tgt = clamp(pd + c.side * 2.75, -T.half + 1.3, T.half - 1.3); if (z < 7 && c.passing < .3) c.passing = .3; } }
        // now and then somebody gets a corner wrong, more often in the wet or with a car filling the mirrors
        if (k1 && !c.inBend) { const hot = this.all.some(o => o !== c && !o.out && mod(c.s - (o.me ? this.me.p.s : o.s), T.L) < 16); if (this.t > 20 && !this.slow && Math.random() < .0022 * (1.5 - r.care) * (hot ? 3 : 1) * (1 + E.wet * 1.5) * (w > .8 ? 1.6 : 1)) { c.slip = 1.3 + Math.random() * .7; c.slipD = -Math.sign(T.arr(T.k, c.s)) || 1; this.say('slip', { c, hot }); } } c.inBend = k1;
        if (c.slip > 0) { c.slip -= dt; vt *= .87; tgt = clamp(c.slipD * (T.half - .6), -T.half + .6, T.half - .6); c.passing = 0; }
      }
      if (c.shy > 0) { c.shy -= dt; vt *= .93; }
      // defend against you if you are close behind and they are that sort of driver
      if (!c.pit && r.aggr > .6 && near0 < 0 && near > 6.5 && near < 22 && me.prog < c.prog && c.v > 45 && !bend && !(c.passing > 0)) tgt = lerp(tgt, clamp(this.me.p.d, -T.half + 3, T.half - 3), .35 * r.aggr);
      if (this.kind !== 'race' && near0 > -70 && near0 < 0 && !c.pit) { tgt = clamp(-Math.sign(line || 1) * (T.half - 1.6), -T.half + 1.3, T.half - 1.3); vt *= .80; } else if (!c.pit && Math.abs(near) < 7.5 && Math.abs(this.me.p.d - c.d) < 5) { beside = 1; const sd = c.d >= this.me.p.d ? 1 : -1, md = this.me.p.d + clamp(this.myDv || 0, -6, 6) * .4, keep = clamp(md + sd * 2.9, -T.half + .9, T.half - .9); tgt = sd > 0 ? Math.max(tgt, keep) : Math.min(tgt, keep); if (Math.abs(tgt - this.me.p.d) < 2.2) vt = Math.min(vt, Math.max(10, this.me.v - 2.5)); }
      if (!c.pit && lo > -T.half + 1.4 || hi < T.half - 1.4) { tgt = lo > hi ? (lo + hi) / 2 : clamp(tgt, lo, hi); beside = 1; }
      if (fr && fg < 110 && c.v > ov) vt = Math.min(vt, Math.sqrt(ov * ov + 2 * 13 * g * Math.max(0, fg - 7.4)));
      if (fr && fg < 6.6 + c.v * .05) vt = Math.min(vt, ov - (6.6 - fg) * .8);
      const edge = fr && ov < 4 && !c.pit && this.state === 'race' && !this.red && !(c.v > 9); if (edge) vt = Math.max(vt, Math.abs(od - c.d) > 1.5 || fg > 6 ? 4 : .6); // nobody queues behind a stopped car: they edge round it
      if (c.pit) { if (T.pitWalled(c.s)) vt = Math.min(vt, P.limit); else if (c.pit.stage === 'in') vt = Math.min(vt, Math.sqrt(P.limit ** 2 + 2 * 22 * Math.max(0, mod(P.wallIn - c.s, T.L)))); if (c.pit.stage === 'in') { const q = this.boxDist(c); if (q < 40) vt = Math.min(vt, Math.sqrt(Math.max(0, 2 * 8 * q)) + .3); if (q < 45 && this.all.some(o => o !== c && o.box === c.box && o.pit?.stage === 'box')) vt = Math.min(vt, Math.sqrt(Math.max(0, 2 * 6 * (q - 7.5)))); if (q < .5) { c.pit.stage = 'box'; c.pit.extra = Math.random() < .08 ? 3 : 0; c.pit.t = c.pit.need = 2.2 + Math.random() * .8 + c.pit.extra; c.pit.from = c.ty.c; c.v = 0; } } else if (c.pit.stage === 'box') { c.v = 0; c.pit.t -= dt; if (c.pit.t < 0) { c.ty = new Tyres(c.pit.c); c.stops++; c.pit.stage = 'out'; } } if (c.pit.stage === 'out' && !T.pitWalled(c.s) && c.s < T.L / 2) { c.pit = null; } }
      if (c.done) vt = Math.min(vt, 45); if (this.slow && !c.pit) { vt = Math.min(vt, T.arr(this.ref.v, c.s) * this.slow); if (this.sc && !this.sc.off) { const q3 = this.sc.prog - c.prog; if (q3 > 0 && q3 < 60) vt = Math.min(vt, this.sc.v + Math.max(0, q3 - 12) * .5); } } if (c.out) { const sd = Math.sign(line) || 1; tgt = -sd * (T.half + Math.min(4, (sd > 0 ? T.arr(T.eR, c.s) : T.arr(T.eL, c.s)) - .9)); vt = Math.max(0, c.v - 7 * dt); if (Math.abs(c.d - tgt) > 1.5) vt = Math.max(vt, 14); }
      if (!(c.pit?.stage === 'box')) { const push = c.ers > .3 && gap < c.v * 1.0 && vt - c.v > 4, m = 810 + 1.55 * (this.laps - lapF), pw = 668e3 * clamp((372 - c.v * 3.6) / 70, .45, 1) + (push ? 105e3 : 0); if (push) c.ers -= dt / 14; else c.ers = Math.min(1, c.ers + dt * .012); const acc = Math.min(pw / Math.max(c.v, 9), 13.2e3 * g * (this.t - this.goT < 4.6 ? .745 * (r.start ? 1.05 : 1) : 1)) / m - RHO * this.refSpec.cd * (1 - tow * .28) * c.v * c.v / m; vt = Math.max(0, vt); c.v = c.v < vt ? Math.min(vt, c.v + acc * dt) : Math.max(vt, c.v - (18 + .012 * c.v * c.v) * g * dt); c.brk = c.v > vt - .1 && vt < c.v0 - 6 * dt; c.v0 = c.v; }
      const rate = clamp((tgt - c.d) * (beside ? 2.5 : 1.5), -1, 1) * Math.min(beside ? 7 : 5.5, Math.max(c.v * .2, edge ? 2 : 0)); c.dv += (rate - c.dv) * Math.min(1, dt * (beside ? 9 : 5)); c.d += c.dv * dt; const o = T.at(c.s), ks = 1 - c.d * T.arr(T.k, c.s), ds = c.v * dt / Math.max(.6, ks); c.s = mod(c.s + ds, T.L); c.prog += ds;
      T.at(c.s, c.d, c); c.x = c.x; c.h = c.h + Math.atan2(c.dv, Math.max(8, c.v)) + c.wob; c.spin = (c.spin || 0) + c.v * dt / .362; c.steerV = clamp(3.7 * T.arr(T.k, c.s) + c.dv * .02, -.3, .3);
      if (c.tank < 1e8 && c.prog > 0) { c.tank -= ds / T.L * (c.saving ? .90 : 1) * (this.slow ? .6 : 1); const go = this.laps - c.prog / T.L; if (!c.saving && go > .3 && go < this.laps * .62 && c.tank < go * 1.0) { c.saving = 1; this.say('rivalfuel', { c }); } else if (c.saving && c.tank > go * 1.03) { c.saving = 0; } if (c.tank <= 0 && !c.dry && !c.done) { c.dry = 1; this.say('rivaldry', { c }); } }
      const comp = COMPOUNDS[c.ty.c]; c.ty.wF = c.ty.wR = Math.min(1, w + ds * E.wearK / comp.life * (.80 - r.care * .18) * (!slick && E.wet < .25 ? 2.4 : 1)); c.ty.laps += ds / T.L;
      // strategy, decided once a lap
      const S = P.in - 30; if (this.kind === 'race' && !c.pit && c.lap < this.laps && c.lap > 0 && c.s > S && c.s < S + 20 && c.think !== c.lap) { c.think = c.lap; const left = this.laps - c.lap, sl = 'SMH'.includes(c.ty.c), late = left / this.laps; let to = null; if (sl && E.wet > .33) to = this.rain > .65 ? 'W' : 'I'; else if (!sl && E.wet < .2 && this.rain < .1) to = late < .4 ? 'S' : 'M'; else if (sl && left > 0 && (w + T.L * E.wearK / comp.life > .93 - r.aggr * .08 || this.slow && w > .24 && c.stops < 2 && Math.random() < .6 || (!this.dur && this.laps > 3 && !c.stops && c.lap >= Math.min(this.laps - 1, Math.max(1, Math.round(this.laps * (.35 + c.start * .04))))))) to = late < .36 ? 'S' : late < .6 ? 'M' : 'H'; if (to) { c.pit = { stage: 'in', c: to }; this.say('rivalpit', { c, to }); } }
    }
  }
  places(dt) {
    { const k = Math.floor(this.me.p.s / 40); if (this.trace[k] == null && this.player.lap > 0) { this.trace[k] = this.player.lapT; if (this.bestTrace?.[k] != null) this.delta = this.player.lapT - this.bestTrace[k]; }  }
    const T = this.T, me = this.player, s = this.me.p.s; if (this.ls != null) { let ds = s - this.ls; if (ds < -T.L / 2) ds += T.L; if (ds > T.L / 2) ds -= T.L; me.prog += ds; } this.ls = s; this.player.s = s; this.player.d = this.me.p.d;
    for (const c of this.all) { c.lapT += dt; const l = Math.floor(c.prog / T.L) + 1; if (l > c.lap) { if (c.lap > 0 && !c.done) { c.lastLap = c.lapT; if (c.lapT < c.bestLap) c.bestLap = c.lapT; if (this.kind === 'race' && c.lapT < this.best.t && c.lap > 0) { this.best = { t: c.lapT, who: c }; if (c.lap > 1) this.say('fastest', { c, t: c.lapT }); } if (c.me) { this.say('lap', { n: l, t: c.lapT, dirty: this.dirty }); if (this.kind !== 'race' && this.dirty) c.bestLap = c.wasBest || 1e9; else if (c.bestLap === c.lapT) this.bestTrace = this.trace; c.wasBest = c.bestLap; if (!this.dirty) this.clean = (this.clean || 0) + 1; this.dirty = false; } } if (c.me) { this.trace = []; if (!this.lapWarn && this.warn > 0) this.warn--; this.lapWarn = false; } if (c.me) this.me.lapH = 0; c.lap = l; c.lapT = 0; if (l > this.finish && !c.done) { c.done = true; c.time = this.t; if (this.kind !== 'race') { if (c.me) { this.state = 'done'; this.say('sessionend', {}); } } else if (!this.winner) { this.winner = c; this.flagT = this.t; this.say('flag', { c }); } if (c.me && this.kind === 'race') { this.state = 'done'; this.say('finish', { pos: this.all.filter(q => q.done).length }); } } } }
    const done = c => c.done ? 1e9 - c.time : c.out ? c.prog - 1e7 : c.prog; this.order.sort((a, b) => done(b) - done(a));
    this.order.forEach((c, i) => { if (c.pos !== i + 1) { if (this.kind === 'race' && i + 1 > c.pos && !c.me && this.t > 2) c.sore = Math.max(c.sore || 0, this.t + 3 + Math.random() * 4); c.pos = i + 1; c.posT = this.t; } });
    if (this.kind === 'race' && this.t > 2) { // a place is won or lost once it has been held for a moment, not each time two noses cross
      const over = this.state === 'done' && !this.settled, hold = over ? 0 : 1.6; if (this.state === 'race' || over) { let up = 0, down = 0, who = null, pit = 0; for (const c of this.cars) { const a = c.pos < me.pos ? 1 : -1; c.side0 ??= this.grid.indexOf(c.id) < this.grid.indexOf('YOU') ? 1 : -1; if (a === c.side0) { c.flip = null; continue; } c.flip ||= { t: this.t, pit: !!(c.pit || me.pit || c.out) }; if (this.t - c.flip.t < hold) continue; if (a < 0) { up++; if (!c.flip.pit) this.stats.over++; } else { down++; if (!c.flip.pit) this.stats.lost++; } who = c; pit = c.flip.pit; c.side0 = a; c.flip = null; } if (up !== down && this.state === 'race') this.say(up > down ? 'gain' : 'lose', { pos: me.pos, o: who, pit: !!pit }); this.settled = over || undefined; }
      if (this.state === 'race') for (const c of this.cars) { c.pos0 ??= c.start; if (c.pos === c.pos0 || this.t - c.posT < 1.6) continue; const o = this.order[c.pos]; if (c.pos < c.pos0 && c.pos < 6 && this.t > 6 && o && !o.me && (o.pos0 ?? o.start) <= c.pos) this.say('rivalpass', { c, o, pos: c.pos, pit: !!(o.pit || o.out) }); c.pos0 = c.pos; }
    }
    if (this.kind === 'race' && (this.state === 'race' || this.state === 'done')) { const H = this.hist ||= { x: [0], p: this.all.map(c => [c.start]), stop: [], slow: [] }, st = this.dur ? .5 : Math.max(.125, this.laps / 90), x = me.prog / T.L, pit = me.pit?.stage === 'box', slow = !!(this.slow || this.red); if (pit && !H.in) H.stop.push(x); H.in = pit; if (slow !== !!H.sl) { if (slow) H.slow.push([x, x]); H.sl = slow; } if (slow && H.slow.length) H.slow.at(-1)[1] = x; if (x >= H.x.at(-1) + st || this.state === 'done' && !H.end) { H.x.push(x); this.all.forEach((c, i) => H.p[i].push(c.out ? null : c.pos)); if (this.state === 'done') H.end = 1; } } // where everybody was, for the picture at the end
    if (this.state === 'done' && !this.over && this.t > this.player.time + (this.kind === 'race' ? 9 : 3)) { this.over = true; }
  }
  // ---- qualifying: what everybody else managed on the same evening
  static times(T, field, o) { const ref = speedProfile(T, carSpec(DESIGN.shape, 1.70, 14)).time, wet = o.weather === 'wet' ? 1.085 : 1; return field.map(d => ({ id: d.c, t: ref * 1.022 * wet / (d.skill * .965 * (1 + (o.drift?.[d.c] || 0)) * o.pace) * (1 + (Math.random() - .45) * .009) })).sort((a, b) => a.t - b.t); }
  // ---- after the flag
  retire() { // you park the car, and everyone else races on to the flag
    const L = this.T.L, me = this.player, pace = this.pace || 1, slow = this.wetRace ? 1.085 : 1, G = () => Math.random() + Math.random() + Math.random() - 1.5; me.out = true; this.state = 'done'; const why = this.me.broken ? 'broken' : this.me.dmg > .35 ? 'hurt' : ''; this.quit = { why, lap: clamp(me.lap, 1, this.laps), of: this.laps, pos: me.pos }; if (this.finish > 1e8) { const lead = this.order.find(c => !c.me && !c.out), lap = this.ref.time * 1.06; this.finish = Math.max(lead ? lead.lap : 1, Math.ceil(lead.prog / L + (this.dur - this.t) / lap)); this.laps = this.finish; }
    for (const c of this.cars) { if (c.out || c.done) continue; const left = Math.max(0, this.finish - c.prog / L), lap = this.ref.time * 1.022 * slow / (c.r.skill * .965 * pace); if (Math.random() < .05 * left / Math.max(1, this.laps)) { c.out = true; c.prog += left * Math.random() * L; continue; } let t = left * lap + G() * Math.sqrt(left) * lap * .006; if (!c.stops && !this.dur && this.laps > 3) { c.stops = 1; t += 22 + G() * 2; } if (left > 1) c.bestLap = Math.min(c.bestLap, lap * (.985 + Math.random() * .012)); c.done = true; c.time = this.t + t; c.prog = this.finish * L; }
    return this.results(); }
  results() {
    const T = this.T, H0 = this.halt || 0, rows = this.all.map(c => { let t = c.out ? 5e5 - c.prog : (c.done ? c.time - H0 : this.t - H0 + (this.finish * T.L - c.prog) / 57); const oneSet = !c.out && !this.dur && this.laps > 3 && !c.stops && !this.wetRace; if (oneSet) this.pen[c.id] = (this.pen[c.id] || 0) + 20; const p = this.pen[c.id] || 0; return { c, raw: t, t: t + p, pen: p, best: c.bestLap, stops: c.stops, note: oneSet ? 'one compound +20s' : p ? '+' + p + 's' : '' }; }).sort((a, b) => a.t - b.t);
    const ins = inspect(this.o.design), pos = rows.findIndex(r => r.c.me) + 1, out = { rows, pos, ins, story: [] }, mine = rows.find(r => r.c.me);
    const chance = clamp(.18 + ins.suspicion * .7 + (pos === 1 ? .2 : pos < 4 ? .1 : 0), 0, .98), greys = ins.list.filter(r => r.st === 1), checked = Math.random() < chance;
    if (this.quit) { const q = this.quit; out.story.push({ h: q.why ? 'The car could not go on' : 'You retired the car', t: `You stopped on lap ${q.lap} of ${q.of}, from P${q.pos}. The race went on without you.` }); return out; }
    if (!checked) out.story.push({ h: 'No inspection', t: greys.length ? 'The inspectors checked other cars, so nobody measured your grey areas.' : 'The inspectors checked other cars today.' }); else if (!greys.length) out.story.push({ h: 'Checked and cleared', t: 'They measured everything and found nothing outside the rules.' });
    else { const g = pick(greys); out.hearing = { part: g.part, now: g.now, rule: g.rule, st: ins.suspicion }; }
    rows.sort((a, b) => a.t - b.t); const p2 = rows.findIndex(r => r.c.me); const v = rows[p2 + 1]?.c; if (greys.length && p2 < 5 && v && mine.t < 1e6 && Math.random() < .25 + v.r.aggr * .4) { const g = pick(greys); if (Math.random() < .38) { mine.t += 10; mine.note += ' protest +10s'; out.story.push({ h: v.r.t + ' protested, and won', t: 'They challenged your ' + g.part.toLowerCase() + '. The stewards agreed and added ten seconds.' }); } else { rows[p2 + 1].t += 5; rows[p2 + 1].note += ' protest +5s'; out.story.push({ h: v.r.t + ' protested, and lost', t: 'They challenged your ' + g.part.toLowerCase() + '. The stewards found it clever, and legal. ' + v.name + ' takes five seconds for wasting their evening.' }); } }
    rows.sort((a, b) => a.t - b.t); out.pos = rows.findIndex(r => r.c.me) + 1; return out;
  }
  verdict(out, how) { // how you answered the inspectors: accept, data or argue
    const h = out.hearing, mine = out.rows.find(r => r.c.me), roll = Math.random(); out.hearing = null; const add = (s, n) => { if (mine.t < 1e5) { mine.t += s; mine.note = (mine.note + ' ' + n).trim(); } };
    if (how === 'accept') { add(5, 'insp +5s'); out.story.unshift({ h: 'Five seconds, and a handshake', t: `You accepted that the ${h.part.toLowerCase()} went too far. The file is closed.` }); }
    else if (how === 'data') { if (roll < .66 - h.st * .3) out.story.unshift({ h: 'The numbers held up', t: `Your load data matched their measurements of the ${h.part.toLowerCase()}. Cleared.` }); else { add(10, 'insp +10s'); out.story.unshift({ h: 'The numbers did not match', t: `Their measurement of the ${h.part.toLowerCase()} came out worse than your data. Ten seconds added.` }); } }
    else { if (roll < .5 - h.st * .15) { out.story.unshift({ h: 'You won the argument', t: `The rule says what it says, and your ${h.part.toLowerCase()} obeys every word of it.` }); if (Math.random() < .55) { out.ban = lawKey(h.part); out.story.splice(1, 0, { h: 'Technical directive', t: `They have rewritten the rule. ${out.ban} in the grey area ${/s$/.test(out.ban) ? 'are' : 'is'} banned from the next round.` }); } } else if (roll < .86) { add(10, 'insp +10s'); out.story.unshift({ h: 'Argument rejected', t: 'They listened politely, then added ten seconds.' }); } else { mine.t += 1e6; mine.note = 'Excluded'; out.story.unshift({ h: 'Excluded', t: `They ruled that the ${h.part.toLowerCase()} broke the intent of the rules. The result is gone.` }); } }
    out.rows.sort((a, b) => a.t - b.t); out.pos = out.rows.findIndex(r => r.c.me) + 1; return out;
  }
}
