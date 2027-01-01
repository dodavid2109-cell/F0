// What keeps the story together. A choice that matters opens a thread. A thread waits, moves on by itself,
// reaches you through whoever it belongs to, and always comes to an end. Nobody forgets in the middle of one.
//
// A thread is a small record in the save: which story, which step, what has happened so far. The stories are in arcs.js.
// A step waits (d: days, race: races, need: a condition) and then does one thing:
//   m  a message that needs an answer      n  a note         h  a headline
//   s  something they say when you visit, with answers        w  something they mention when you visit
//   f  nothing you can see; it only decides where the story goes
// s and w wait for you to turn up. If you never do, the thread moves on without you (hold, miss), so nothing is left hanging.
import { Life, OWN, clamp, MAIL, brief } from './life.js';
import { ARCS, FROM_FLAG, FROM_MAIL, EVENTS } from './arcs.js';
import { Mind } from './mind.js';
const TN = ['honest', 'calm', 'fire', 'silent'], cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const first1 = s => { const m = String(s).replace(/\s+/g, ' ').match(/^.*?[.!?]["”]?(?=\s|$)/); return m ? m[0] : s; };

Object.defineProperty(Life.prototype, 'threads', { get() { return this.L.th ||= []; }, set(v) { this.L.th = v; }, configurable: true });
Object.assign(Life.prototype, {
  // words with the names filled in
  say2(x, t) { const v = typeof x === 'function' ? x(this, t?.v || {}, t) : x; if (v == null) return v; const L = this.L, N = { me: this.first('YOU'), last: this.last('YOU'), mate: this.first(t?.v?.mt || this.mate), team: this.tname(L.seat), boss: this.boss(L.seat), place: this.c.done ? 'the next one' : this.place(), was: L.lastPlace || 'the last race', eng: L.engi?.n.split(' ')[0], ...(t?.v || {}) }; return String(v).replace(/\{(\w+)\}/g, (a, k) => N[k] ?? a); },
  nrace() { return this.mind ? this.mind.book.all().length : 0; },
  // ---------- opening and moving ----------
  begin(k, st, v = {}, how) {
    const A = ARCS[k], L = this.L; if (!A) return null; const same = this.threads.find(t => t.k === k && !t.end && (!A.by || t.v[A.by] === v[A.by])); if (same) return same; const t = { id: L.id++, k, d: L.day, v, st: null, at: 0, log: [] }; this.threads.push(t); if (A.at === 'mate') t.v.mt = this.mate; const o = how ?? (typeof A.o === 'object' ? A.o[st] || A.o._ : A.o); if (o) this.mark(t, '', this.say2(o, t)); this.enter(t, st || A.first); return t; },
  enter(t, st) { const A = ARCS[t.k], L = this.L; t.up = 0; t.mail = 0; if (!st || !A.s[st]) { t.st = null; t.end = L.day; return; } const s = A.s[st], [a, b] = s.d || [0, 0]; t.st = st; s.on?.(this, t.v, t); t.at = L.day + Math.round(a + this.r() * (b - a)); t.rc = this.nrace(); },
  mark(t, b, x) { t.log.push({ d: this.L.day, b: b || '', t: x || '' }); if (t.log.length > 12) t.log.splice(1, 1); },
  // what something is worth, including the things only a day off used to touch
  give(f) { if (!f) return; const L = this.L, { sim, fam, fit, purse, kid, part, money, trust, build, ...x } = f; if (money && L.seat === OWN) x.money = money; this.fx(x); if (sim) this.c.week.simk = Math.min(3, (this.c.week.simk || 0) + sim); if (fam) { L.fam = clamp(L.fam + fam, 0, 100); this.fxs.push(['Family', fam]); } if (fit) { L.fit = clamp(L.fit + fit, 0, 100); this.fxs.push(['Fitness', fit]); } if (purse) { L.purse = +Math.max(0, L.purse + purse).toFixed(3); this.fxs.push(['Your money', (purse < 0 ? '−' : '+') + '$' + (Math.abs(purse) < .01 ? (Math.abs(purse) * 1000).toFixed(0) : Math.round(Math.abs(purse) * 1000)) + 'K']); } if (kid && L.kids[0]) L.kids[0].lvl = clamp(L.kids[0].lvl + kid, 0, 99); if (trust) L.engi.trust = clamp(L.engi.trust + trust, 0, 100); if (build) for (const b of L.build) b.left = Math.max(.5, b.left + build); },
  // ---------- every morning ----------
  threadDay() {
    this.adopt(); const L = this.L, ph = this.phase(), busy = ['quali', 'race'].includes(ph); let out = 0; const open = this.threads.filter(t => !t.end).sort((a, b) => a.at - b.at);
    for (const t of open) {
      const A = ARCS[t.k], s = A?.s[t.st]; if (!s) { t.end = L.day; continue; } if (t.v.mt && t.v.mt !== this.mate) { const m = L.mail.find(x => x.id === t.mail && !x.done); if (m) { m.done = 1; m.res = 'You aren\'t teammates anymore.'; } this.mark(t, '', `${this.first(t.v.mt)} drives for another team now.`); t.st = null; t.end = L.day; continue; } if (t.mail) { if (!L.mail.some(m => m.id === t.mail && !m.done)) this.enter(t, s.m?.[3]?.at(-1)?.[3]); continue; } if (L.day < t.at || s.race && this.nrace() - t.rc < s.race) continue;
      if (s.need && !s.need(this, t.v, t)) { if (L.day - t.at > (s.late || 60)) this.enter(t, s.miss); continue; }
      if (s.s || s.w) { if (!t.up) t.up = L.day; else if (L.day - t.up > (s.hold || 50)) this.enter(t, s.miss ?? s.next); continue; }
      if (s.f) { this.enter(t, s.f(this, t.v, t)); continue; }
      if (busy || out || s.m && this.L.mail.filter(m => m.opts && !m.done).length > 2) continue; out++; this.fire(t, s); }
    L.th = this.threads.filter(t => !t.end || L.day - t.end < 320).slice(-90); },
  fire(t, s) {
    const g = x => this.say2(x, t), L = this.L; this.fxs = []; if (s.do) s.do(this, t.v, t);
    if (s.h) { const [o, h, x, k] = s.h; this.head(g(o), g(h), g(x), k || 'news', s.big || 0, s.ab ? s.ab(this, t.v) : ['YOU']); this.give(s.fx); this.mark(t, '', g(s.log) || g(h) + '.'); return this.enter(t, typeof s.next === 'function' ? s.next(this, t.v, t) : s.next); }
    if (s.n) { const [f, u, x] = s.n; const m = this.letter('note', g(f), g(u), g(x), null, 4, { t: t.id }); this.give(s.fx); m.fx = this.fxs.slice(0, 5); this.mark(t, '', g(s.log) || `${g(f).split(',')[0]} wrote to you.`); return this.enter(t, typeof s.next === 'function' ? s.next(this, t.v, t) : s.next); }
    if (s.m) { const [f, u, x, o] = s.m, O = typeof o === 'function' ? o(this, t.v, t) : o; t.o = O.map(q => [g(q[0]), g(q[1]), q[2] || null, q[3] || null]); const m = this.letter('arc', g(f), g(u), g(x), t.o.map(q => q[0]), s.days || 5, { t: t.id }, s.dflt ?? O.length - 1); t.mail = m.id; } },
  settle2(d, i, auto) { // a message that belonged to a thread has been answered
    const t = this.threads.find(x => x.id === d.t), o = t?.o?.[i], s = t && ARCS[t.k]?.s[t.st]; if (!o || !s) return ''; const run = (typeof s.m[3] === 'function' ? s.m[3](this, t.v, t) : s.m[3])[i]?.[4]; this.give(o[2]); run?.(this, t.v, t); this.mark(t, auto ? 'You didn\'t answer' : o[0], o[1]); t.mail = 0; t.o = null; this.enter(t, o[3]); return o[1]; },
  // ---------- visiting someone ----------
  waiting(at) { const o = this.threads.filter(t => !t.end && t.up && (ARCS[t.k].s[t.st].s || ARCS[t.k].s[t.st].w)?.[0] === at); return { s: o.find(t => ARCS[t.k].s[t.st].s), w: o.find(t => ARCS[t.k].s[t.st].w) }; },
  // ---------- what opens a thread ----------
  onFlag(f, k) { const r = FROM_FLAG[f]; if (!r) return; const [a, st, v] = typeof r === 'function' ? r(this) : r; this.begin(a, st, { ...(v || {}) }); },
  onMail(m, i) { const r = FROM_MAIL[m.k]; if (!r) return; const x = typeof r === 'function' ? r(this, m.d || {}, i, m) : r[i]; if (!x) return; const [a, st, v, how] = x; this.begin(a, st, { ...(v || {}) }, how); },
  event(k, x = {}) { const E = this.L.ev ||= []; E.unshift({ k, d: this.L.day, by: [], ...x }); this.L.ev = E.slice(0, 10); },
  news1(at) { return (this.L.ev || []).find(e => this.L.day - e.d < 16 && !e.by.includes(at) && EVENTS[e.k]?.[at]); },
  // a save from before threads existed: pick the stories up from what was already said
  adopt() {
    const L = this.L; if (L.thv) return; L.thv = 1; L.th ||= []; const T = L.tale || {}; let wait = 0; const late = t => { if (t && !t.end) { t.at = L.day + 1 + wait; wait += 2 + Math.floor(this.r() * 3); } };
    for (const k in T) for (const f in T[k].f || {}) { if (f === 'gone' && T[k].f.bola == null && L.day < 0) continue; const r = FROM_FLAG[f]; if (r) { const [a, st, v] = typeof r === 'function' ? r(this) : r; late(this.begin(a, st, { ...(v || {}), old: 1 })); } }
    for (const m of [...L.mail].reverse()) if (m.done && m.opts && L.day - m.day < 70 && FROM_MAIL[m.k]) { const n = this.threads.length; try { this.onMail(m, m.got); } catch { } if (this.threads.length > n) late(this.threads.at(-1)); } },
  // ---------- telling it back ----------
  storyOf(t) { const A = ARCS[t.k], s = A?.s[t.st], g = x => this.say2(x, t); if (!A) return null; const at = s && (s.s || s.w)?.[0]; return { id: t.id, k: t.k, n: g(A.n), who: g(A.who) || '', at: A.at, log: t.log, end: t.end || 0, last: t.log.at(-1), day: t.log.at(-1)?.d ?? t.d, mail: t.mail && this.L.mail.some(m => m.id === t.mail && !m.done) ? t.mail : 0, visit: t.up && at ? at : null, now: t.end ? '' : t.mail ? 'Waiting for your answer.' : t.up && at ? g(s.now2) || `${g(A.who) || 'They'} will bring it up when you visit.` : g(s?.now) || '' }; },
  stories() { const o = this.threads.map(t => this.storyOf(t)).filter(Boolean), v = x => (x.mail ? 2e6 : x.visit ? 1e6 : 0) + x.day; return { open: o.filter(x => !x.end).sort((a, b) => v(b) - v(a)), done: o.filter(x => x.end).sort((a, b) => b.end - a.end) }; },
  // three lines for somebody who has been away: what happened last, and what is still in the air
  recap(n = 3) {
    const L = this.L, o = [], e = this.mind?.book.all().at(-1), S = this.stories(), put = (d, h, t, go) => o.push({ d, h, t, go }); if (e && L.day - e.d < 30) put(e.d, `${e.ok ? 'P' + e.p : 'Retired'} at ${e.nm}`, e.ok ? e.g === e.p ? 'You finished where you started.' : `You ${e.g > e.p ? 'gained' : 'lost'} ${Math.abs(e.g - e.p)} ${Math.abs(e.g - e.p) === 1 ? 'place' : 'places'}.` : 'The car didn\'t finish.', 'rec');
    for (const s of S.open) if (s.last && L.day - s.day < 40) put(s.day + (s.mail || s.visit ? 50 : 0), s.n, s.mail ? 'Waiting for your answer.' : s.now || s.last.t, 'th:' + s.id); const sc = L.sc.find(x => x.you && !x.end); if (sc) put(sc.d + 30, 'The papers are on to something', 'There\'s an open story about you.', 'feed'); return o.sort((a, b) => b.d - a.d).slice(0, n); },
  // questions about things the public knows
  threadQs() { const o = [], L = this.L; for (const t of this.threads) { const A = ARCS[t.k]; if (!A?.press || t.end && L.day - t.end > 18) continue; const q = A.press(this, t.v, t); if (q) o.push({ k: 'th_' + t.k + (t.v.a || ''), f: q.f || 'life', w: q.w ?? 2.3, q3: [].concat(q.q).map(x => this.say2(x, t)), A4: q.a.map(x => this.say2(x, t)), about: q.about, x: q.x }); } return o; },
  // ---------- two people with a history: what you did about it last time decides what comes next ----------
  feud(a) { return (this.L.feud ||= {})[a]; },
  squared(a, m) { const f = this.feud(a); return f && f.ok && m.d <= f.d; } // an apology covers what came before it
});
MAIL.arc = (l, d, i, auto) => l.settle2(d, i, auto);

// threads feed the press room, with the same four ways to answer
const nb = Mind.prototype.notebook;
Mind.prototype.notebook = function (kind, base) { const P = nb.call(this, kind, base), K = this.K, old = k => { const n = K.seen.lastIndexOf(k); return n < 0 ? 1 : clamp((K.seen.length - n) / 60, .04, .6); }; for (const q of this.l.threadQs()) P.push({ k: q.k, f: q.f, w: q.w * old(q.k), q3: q.q3, a: this.answers(q.A4, q.f, q.x || {}, q.about), about: q.about }); return P; };
export { TN, cap, first1, brief };
