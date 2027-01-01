// The people you spend your days off with, and how each day moves their story along. The lines themselves are in lines.js.
import { Life, OWN, clamp, ACTS } from './life.js';
import { HEADS } from './heads.js';
import { npc } from './folk.js';
import { FIRST, SEEN, AWAY, AGAIN, HELLO, TALE, TODAY, BOLA, TOBI, BENCH, read, fill } from './lines.js';
import { ARCS, EVENTS } from './arcs.js';
const lum = h => { const n = parseInt(h.slice(1), 16); return ((n >> 16) * .2126 + (n >> 8 & 255) * .7152 + (n & 255) * .0722) / 255; };
// family should look like family: a face that suits, in a skin tone close to yours
export const kin = (S, sex) => { const t = S.me.tone || HEADS[S.me.real]?.[0] || '#8a6040', L = lum(t); const k = L < .62 ? sex ? .88 : .74 : 1, n = parseInt(t.slice(1), 16), d = v => Math.round(v * k).toString(16).padStart(2, '0'); return { real: sex ? L < .62 ? 'f4' : 'f12' : 'm22', tone: '#' + d(n >> 16) + d(n >> 8 & 255) + d(n & 255) }; };
export const PEOPLE = {
  sim: () => ({ n: 'Yara', full: 'Yara Lindholm', job: 'Simulator engineer', look: npc({ name: 'Yara', real: 'f11', fit: 4, top: '#3a4653', leg: '#23262b' }) }),
  factory: () => ({ n: 'Kunle', full: 'Kunle Adeoye', job: 'Night shift', look: npc({ name: 'Kunle', real: 'm6', fit: 1, top: '#2f3b46', leg: '#2a2c30', build: 2 }) }),
  fans: l => l.tale('fans').n < 4 || l.tale('fans').f.home ? { n: 'Remi', full: 'Remi Afolabi', job: 'Never misses a race', look: npc({ name: 'Remi', real: 'f1', tone: '#8a5a3e', fit: 4, top: '#d6452b', leg: '#2b2f36' }) } : { n: 'Tobi', full: 'Tobi Eze', job: 'Standing in Remi\'s spot', look: npc({ name: 'Tobi', real: 'm4', fit: 4, top: '#d6452b', leg: '#2b2f36', build: 0, tall: .3 }) },
  sponsors: l => ({ n: 'Victor', full: 'Victor Adair', job: l.L.sponsors[0]?.n || 'Lagoon Air', look: npc({ name: 'Victor', real: 'm21', fit: 3, top: '#33455c', leg: '#22252b', build: 1 }) }),
  mate: l => ({ n: l.first(l.mate), full: l.full(l.mate), job: 'Your teammate', id: l.mate }),
  rest: () => ({ n: 'Mr. Ade', full: 'Mr. Ade', job: 'Lives upstairs', look: npc({ name: 'Ade', real: 'm9', tone: '#5f3d2a', fit: 3, top: '#8a7a5e', leg: '#33302c', hairHex: '#a9a8a4', build: 2 }) }),
  train: () => ({ n: 'Dara', full: 'Dara Bankole', job: 'Trainer', look: npc({ name: 'Dara', real: 'm20', tone: '#6b4630', fit: 1, top: '#1b1e22', leg: '#3b3f45', build: 3, tall: .8 }) }),
  home: (l, S) => ({ n: 'Mum', full: 'Mum and Dad', job: '', look: npc({ name: 'Mum', ...kin(S, 1), fit: 3, top: '#7a4a52', leg: '#33363c', hairHex: '#77716e' }), two: { n: 'Dad', look: npc({ name: 'Dad', ...kin(S, 0), fit: 3, top: '#8b917f', leg: '#3a3b3c', hairHex: '#9a9995', build: 2 }) } }),
  kids: l => { const t = l.tale('kids'), L = l.L, mine = L.kids.find(x => x.id.n === t.who?.id.n); if (!t.who || !mine && L.kids.length) { const k = L.kids[0] || L.scout[0]; if (t.who && t.who.id.n !== k.id.n) { t.n = 0; t.f = {}; t.cd = null; } t.who = { ...k }; } const k = mine || t.who; return { n: k.id.n.split(' ')[0], full: k.id.n, job: (L.kids.some(x => x.id.n === k.id.n) ? 'Your academy driver, ' : 'Kart driver, ') + k.age, kid: k.id, mine: L.kids.some(x => x.id.n === k.id.n) }; }
};
const ALIAS = { firstwin: 'win', dom: 'win', firstpod: 'podium', podrun: 'podium', better: 'climb', rainman: 'climb', worse: 'drop', outrun: 'dnf', off: 'drop' };

Object.assign(Life.prototype, {
  tale(k) { const L = this.L; return (L.tale ||= {})[k] ||= { n: 0, f: {} }; },
  cast(k) { return PEOPLE[k](this, this.S); },
  // a chapter needs time to settle before the next one: people do not tell you everything in a week
  due(k) { const t = this.tale(k), ch = TALE[k][t.n]; if (!ch) return false; if (k === 'sponsors' && t.n === 3 && !t.f.saved && this.threads.some(x => x.k === 'golf')) return false; return t.cd == null || this.L.day - t.cd >= [0, 6, 9, 12][t.n]; },
  // is there something waiting to be said at this place today
  talk(k) { const W = this.waiting(k), q = this.mind.K.day[k]; return W.s ? 'story' : W.w ? 'word' : this.news1(k) ? 'news' : !q ? 'first' : this.due(k) ? 'chapter' : ''; },
  // everything a scene needs to know, decided before the curtain goes up. Nothing is ticked off until the scene has been played
  plan(k) {
    const M = this.mind, L = this.L, t = this.tale(k); if (k === 'mate' && t.who !== this.mate) { if (t.who) { t.n = 0; t.f = {}; t.cd = null; delete M.K.day.mate; } t.who = this.mate; }
    const who = this.cast(k), q = M.K.day[k], gap = q?.d != null ? L.day - q.d : null, W = this.waiting(k), nw = this.news1(k), bola = k === 'factory' && t.f.gone, tobi = k === 'fans' && t.n >= 4 && !t.f.home, B = bola ? BENCH : tobi ? TOBI : null, use = {};
    const seen = M.beats().map(x => [ALIAS[x.k] || x.k, x]).find(([a, x]) => (B ? B.seen[a] : SEEN[a]?.[k]) && (a !== 'climb' && a !== 'podium' || x.e)), e = seen?.[1].e, mark = seen && seen[0] + (e?.d ?? ''), v = { me: this.first('YOU'), mate: this.first(this.mate), n: who.n, gap, grid: e?.g, pos: e?.p, place: this.c.done ? 'the next one' : this.place() }; let hello = '';
    if (bola) Object.assign(who, { n: 'Bola', full: 'Bola Hassan', job: 'Has Kunle\'s bench now', look: npc({ name: 'Bola', real: 'f3', tone: '#6f4a34', fit: 1, top: '#2f3b46', leg: '#2a2c30' }) }); if (k === 'factory' && t.f.back) who.job = 'On days now';
    const meet = bola && !t.f.bola;
    if (!q && FIRST[k] && !B) hello = FIRST[k]; else if (meet) hello = BOLA.a; else if (tobi && !t.f.tobi) { hello = TOBI.first; use.flag = 'tobi'; }
    else if (W.w) { const s = ARCS[W.w.k].s[W.w.st]; hello = this.say2(s.w[1], W.w); use.w = W.w.id; }
    else if (nw) { hello = EVENTS[nw.k][k]; use.ev = nw; }
    else if (seen && t.b !== mark && k !== 'rest') { hello = (B ? B.seen : SEEN[seen[0]])[B ? seen[0] : k]; use.b = mark; } else if (B) hello = this.fresh('hi' + k + 'b', B.hello); else if (gap > 24) hello = AWAY[k]; else if (q?.run > 1 && gap < 3) hello = AGAIN[k]; else if (HELLO[k]) hello = this.fresh('hi' + k, HELLO[k]);
    if (meet) use.flag = 'bola'; const TD = (B ? B.today : TODAY[k]).filter(x => !x.if || x.if(this, t)), ch = !B && !W.s && this.due(k) ? TALE[k][t.n] : null; let part;
    if (W.s) { const s = ARCS[W.s.k].s[W.s.st]; part = { a: this.say2(s.s[1], W.s), o: s.s[2].map(x => [this.say2(x[0], W.s), this.say2(x[1], W.s), x[2], x[3], null, { id: W.s.id, next: x[4], run: x[5] }]) }; use.s = W.s.id; } else part = meet ? BOLA : ch || this.fresh('td' + k + (B ? 'b' : ''), TD);
    return { k, who, v, use, hello: read(hello, v), a: part === BOLA ? [] : read(part.a, v), after: part.after, o: part.o.map(o => ({ t: fill(o[0].replace(/^~/, ''), v), act: o[0][0] === '~', r: read(o[1], v), fx: o[2] || {}, tone: ['honest', 'calm', 'fire', 'silent'][o[3]], flag: o[4], th: o[5] })), ch: ch ? t.n : null, level: M.level(k), first: !q }; },
  // the day itself: how well it went decides how much it was worth
  spend(k, score = .5, pick, plan) {
    const L = this.L; if (!this.canAct()) return null; const [n, , e] = ACTS[k], tired = e < 0 && L.energy < 12; if (tired) return { n: 'Too tired', t: 'You need rest before you can do this.', fx: [] }; const M = this.mind, s = clamp(score, 0, 1), was = M.day(k, score); L.acted = L.day; this.fxs = []; const w = this.c.week, x = pick?.fx || {}, t = this.tale(k), low = L.energy < 45 ? .7 : 1;
    if (k === 'sim') { const g = (.35 + s * .95) * low + (x.sim || 0); w.simk = Math.min(3, +((w.simk || 0) + g).toFixed(2)); this.fxs.push(['Track knowledge', '+' + Math.round(g / 3 * 100) + '%']); } if (k === 'factory') { const d = 1 + s * 2.4; for (const b of L.build) b.left -= d; this.fx({ team: 2 + s * 3 }); if (L.build.length) this.fxs.push(['New part', Math.round(d) + (Math.round(d) === 1 ? ' day sooner' : ' days sooner')]); }
    if (k === 'fans') this.fx({ love: 1.5 + s * 4, fans: 1.5 + s * 4 }); if (k === 'sponsors') this.fx({ spons: 3 + s * 9, money: L.seat === OWN ? +(.08 + s * .4).toFixed(2) : 0 }); if (k === 'mate') { const m = this.mate, ego = L.who[m].t.ego; this.fx({ mate: .2 + this.r() * .25 + (s > .6 ? -ego * .15 : .08), team: 2 }); if (this.p(.35)) w.simk = Math.min(3, (w.simk || 0) + .4); } if (k === 'train') { const f = 7 + s * 12; L.fit = clamp(L.fit + f, 0, 100); this.fxs.push(['Fitness', Math.round(f)]); if (s < .15 && this.p(.10)) { L.sore = { until: L.day + 7, k: .003 }; this.fxs.push(['Your back', 'sore']); } }
    if (k === 'home') { const f = 16 + s * 12; L.fam = clamp(L.fam + f, 0, 100); this.fxs.push(['Family', Math.round(f)]); } if (k === 'kids') { for (const q of L.kids) { q.push = 6 + Math.round(s * 6); q.lvl = clamp(q.lvl + s * 1.6 + (x.kid || 0) * .3, 0, 40 + q.pot * 60); } if (!L.scout.length || this.p(.25)) this.scouting(); this.fx({ love: 1 + s }); if (L.kids.length) this.fxs.push([L.kids[0].id.n.split(' ')[0], 'faster']); }
    this.fx({ energy: k === 'rest' ? Math.round(22 + s * 18) : e }); const { sim, fam, fit, purse, kid, react, build, ...fx } = x; this.fx(fx); if (build) for (const b of L.build) b.left = Math.max(.5, b.left + build); if (fam) { L.fam = clamp(L.fam + fam, 0, 100); } if (fit) L.fit = clamp(L.fit + fit, 0, 100); if (purse) { L.purse = +Math.max(0, L.purse + purse).toFixed(2); this.fxs.push(['Your money', '−$' + Math.round(-purse * 1000) + 'K']); }
    if (pick) { M.talk.learn(M.feel('life'), ['honest', 'calm', 'fire', 'silent'].indexOf(pick.tone)); L.tone[pick.tone] = (L.tone[pick.tone] || 0) + .5; t.said = pick.t.length < 60 ? pick.t : null; if (pick.flag) t.f[pick.flag] = 1; if (plan?.ch != null) { t.n = plan.ch + 1; t.cd = L.day; } this.echo(k, pick.flag); if (pick.flag) this.onFlag(pick.flag, k); if (pick.th) { const q = this.threads.find(z => z.id === pick.th.id); if (q) { this.mark(q, pick.t, (pick.r.filter(z => z[0] === 'w').at(-1) || [])[1] ? `“${pick.r.filter(z => z[0] === 'w').at(-1)[1]}”` : ''); pick.th.run?.(this, q.v, q); this.enter(q, pick.th.next); } } }
    if (plan?.use) { const u = plan.use; if (u.b) t.b = u.b; if (u.flag) t.f[u.flag] = 1; if (u.ev) u.ev.by.push(k); if (u.w) { const q = this.threads.find(z => z.id === u.w), s = q && ARCS[q.k].s[q.st]; if (s?.w) { this.mark(q, '', this.say2(s.log, q) || ''); if (s.do) s.do(this, q.v, q); this.enter(q, s.next); } } }
    { const m = new Map(); for (const [a, v] of this.fxs) m.set(a, m.has(a) && typeof v === 'number' && typeof m.get(a) === 'number' ? m.get(a) + v : v); this.fxs = [...m].filter(x => x[1] !== 0); } return { n, t: '', fx: this.fxs.slice(0, 6) }; },
  // some choices come back later, in the papers or at your door
  echo(k, f) {
    const me = this.last('YOU'), H = (o, h, t, days = 1) => () => this.later('echo', days, { o, h, t }), team = this.tname(this.L.seat); ({
      lamps: H('Paddock Wire', 'New lights for the night shift', `${me} paid for them. The team has no comment.`), inside: H('Grid Daily', 'Fan feeds the garage', 'She brought one pot. It fed about forty people.'), crate: H('Grid Daily', `Lunch at the gate with ${me}`, 'About sixty people, one pot of jollof and paper plates from the burger van.'),
      flag: H('Kerbside Radio', `The flag on ${me}'s truck`, 'It belongs to a fan from the gate. It travels to every race now.'), job: H('Grid Daily', 'Summer job for a fan\'s daughter', `${me} offered it in person. She starts engineering this year.`, 3), seat: H('The Racing Ledger', 'Sponsor rides along', `Victor Adair did three laps with ${me} in the two-seater.`, 2),
      gone: H('Paddock Wire', 'Night shift lead leaves', `Kunle Adeoye has left ${team} for another team.`, 3), pact: H('The Apex Post', 'A deal between teammates?', `A source says ${me} and ${this.first(this.mate)} have agreed to help each other at the end of the season.`, 4), school: H('Grid Daily', `${me} visits a school`, 'It was about one pupil, three weeks and an exam timetable.', 2), song: H('Kerbside Radio', 'Noise complaint on the waterfront', 'Neighbors heard a saxophone, and two people humming, until midnight.', 2)
    })[f]?.(); },
  on_echo({ o, h, t }) { this.head(o, h, t, 'news', 0, ['YOU']); this.fx({ love: 1.5 }); },
  on_father() { this.letter('note', 'Mum', 'He went!', 'He stood by the wall the whole race and didn\'t say a word. He\'s kept the ticket. Don\'t tell him I told you.', null); this.L.fam = clamp(this.L.fam + 12, 0, 100); }
});
