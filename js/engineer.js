// The voice in your ear. What they tell you, and how, depends on who they are and how much they trust you.
import { COMPOUNDS } from './design.js';
const pick = a => a[Math.random() * a.length | 0], T1 = t => t < 1.05 ? Math.max(1, Math.round(t * 10)) + (Math.round(t * 10) < 2 ? ' tenth' : ' tenths') : t.toFixed(1) + ' seconds', tyre = c => COMPOUNDS[c].name.toLowerCase() + (c === 'I' ? 'mediates' : 's');
export class Engineer {
  constructor() { this.last = ''; }
  begin(R, o) { this.R = R; this.o = o; this.t = 14; this.said = {}; this.adv = null; this.log = { yes: 0, no: 0 }; this.g = {}; this.last = o.trust > 70 ? pick([`Radio check. Good to be with you again.`, `All set here. Let us do this together.`]) : o.trust > 35 ? 'Radio check. All set here.' : 'Radio check.'; }
  nm(c) { return c?.name?.split(' ').slice(1).join(' ') || 'the car'; }
  warm(a, b, c) { const t = this.o.trust; return t > 66 ? pick(a) : t > 32 ? pick(b) : pick(c || b); } // the same news, to a friend, a colleague or a stranger
  hear(e) { const R = this.R, S = this.warm.bind(this); if (R.kind !== 'race') return null; const c = e.c; switch (e.k) {
    case 'go': return e.again ? S(['Clean start. Nobody wins it at turn one.'], ['Mind the cold tires.']) : null;
    case 'vsc': return e.on ? 'Virtual safety car. Hold the delta.' : 'And go. Racing again.';
    case 'sc': return e.on ? S(['Safety car, safety car. Slow it down and close up. No passing.'], ['Safety car. Close up, no passing.']) : e.ending ? 'Safety car is in this lap. Warm the tires and get ready.' : S(['Green, green, green. Go get them.'], ['Green flag. Go.']);
    case 'scbox': this.advise('sc'); return S([`This is a cheap stop. Your tires are ${Math.round(R.me.ty.wear * 100)} percent gone. I say box.`], ['Cheap stop available now. Suggest we box.'], ['Stop is cheap now.']);
    case 'giveback': return `Give the place back to ${this.nm(c)}. No passing behind the safety car.`;
    case 'red': return S(['Red flag. Slow right down. Are you all right?'], ['Red flag. Slow right down.']);
    case 'regrid': return S([`We go again from P${R.player.pos}. Same as before, head clear.`], [`Standing start. You are P${R.player.pos}.`]);
    case 'rivalfuel': { const d = c.pos - R.player.pos; if (this.o.trust < 30 || d > 2 || d < -4) return null; return d < 0 ? S([`${this.nm(c)} ahead is short on fuel. They have to lift. Be patient, then take it.`], [`${this.nm(c)} is saving fuel. Expect an early lift.`]) : `${this.nm(c)} behind is saving fuel. That buys you time.`; }
    case 'slip': return R.player.pos - c.pos === 1 && R.gap(R.player, c) < 1.2 ? S([`${this.nm(c)} has run wide. Go, go.`], [`${this.nm(c)} has run wide. Take it.`], ['Mistake ahead.']) : null;
    case 'rivaldry': return `${this.nm(c)} has run dry. Watch for a slow car.`;
    case 'gain': return e.pit ? null : S(['Beautiful. Lovely work.', 'Yes! Head down, next one.', 'That is why I took this job.'], ['Good move.', 'Nice. P' + e.pos + '.'], ['P' + e.pos + '.']);
    case 'lose': return e.pit ? null : S(['Forget it. We have pace. Come back at them.'], ['P' + e.pos + '. Stay calm.'], ['Lost the place.']);
    case 'hit': return e.imp > 12 && e.what === 'wall' ? S(['Talk to me. Are you okay?'], ['Are you okay?']) : null;
    case 'call': return `Box, box. ${tyre(e.c).replace(/^./, x => x.toUpperCase())} ready.`;
    case 'advice': this.advise(e.why); return e.why === 'rule' ? 'We still owe a second compound. Box now or lose twenty seconds.' : S([`I would box now for ${tyre(e.c)}. Your call, I trust you.`], [`Suggest we box for ${tyre(e.c)}.`]);
    case 'pitin': if (c?.me && this.adv) { this.log.yes++; this.adv = null; } return null;
    case 'rain': return 'Rain on the radar has arrived. Tell me how it feels.'; case 'damage': return 'Front wing is damaged.'; case 'engine': return S(['The engine is letting go. None of this is on you.'], ['We are losing the engine.']); case 'hot': return 'Temperatures are high. Find some clean air.';
    case 'fuel': return e.what === 'short' ? `We are ${e.by.toFixed(1)} laps short on fuel. Lift early into the big stops.` : e.what === 'ok' ? 'Fuel is good. You can push.' : 'That is the tank. Coast it home.';
    case 'penalty': return c?.me ? `${e.s} seconds for ${e.why}. Leave it, we will talk after.` : null;
    case 'finish': return e.pos === 1 ? S(['You did it. You actually did it. I am proud of you.', 'P1! P1! Oh, I am going to lose my voice!'], ['That is P1. Superb.'], ['P1. Well done.']) : e.pos <= 3 ? S(['Podium! Get up there and enjoy it.'], [`P${e.pos}. Great job.`]) : e.pos <= 10 ? S([`P${e.pos}. Good points. I saw how hard that was.`], [`P${e.pos}. Points.`]) : S([`P${e.pos}. Not our day. We fix it together.`], [`P${e.pos}. Bring it in.`]);
  } return null; }
  advise(k) { this.adv = { k, lap: this.R.player.lap }; }
  // quiet moments: the most useful thing they know
  news(force) { const R = this.R, p = R.player, O = R.order, i = O.indexOf(p), up = O[i - 1], dn = O[i + 1], L = [], left = R.laps - p.lap + 1, put = (w, k, t) => L.push([w * (this.said[k] > R.t - 70 && !force ? .05 : 1), k, t]), deep = this.o.trust > 45;
    if (up && !up.out) { const g = R.gap(p, up), was = this.g[up.id]; if (g < 12) put(3, 'up', was != null && was - g > .3 ? `${this.nm(up)} is ${T1(g)} ahead and coming back to you.` : `${this.nm(up)} is ${T1(g)} up the road.`); if (deep && g < 6) put(2.4, 'upt', `${this.nm(up)} is on ${tyre(up.ty.c)}, ${Math.round(up.ty.laps) < 2 ? 'nearly new' : Math.round(up.ty.laps) + ' laps old'}.${up.ty.wear > p.car.ty.wear + .15 ? ' Yours are better.' : ''}`); if (up.saving && deep) put(4, 'upf', `${this.nm(up)} is lifting early to save fuel. Try the end of the longest straight.`); }
    if (dn && !dn.out) { const g = R.gap(dn, p); if (g < 2.2) put(3.2, 'dn', `${this.nm(dn)} is right behind, ${T1(g)}. ${dn.r.aggr > .7 ? 'Leave no door open.' : 'Keep your lines.'}`); }
    if (R.me.ty.wear > .5) put(2.2, 'ty', `Tires have about ${Math.round(R.lapsLeft()) < 2 ? 'one more lap' : Math.round(R.lapsLeft()) + ' laps'} in them.`); const f = R.kind === 'race' && !R.dur ? R.fuelPlan() : null; if (f && f.spare > .6 && left < R.laps * .6) put(2, 'fu', 'We have fuel to spare. You can use full power.'); const w = R.forecast(); if (w && w.inLaps < 2.5) put(3.4, 'wx', w.rain ? `Rain expected in ${w.inLaps < 1 ? 'less than a lap' : 'about ' + Math.round(w.inLaps) + ' laps'}.` : 'It should stop raining soon.'); if (this.o.trust > 66) put(1.2, 'heart', pick(['You are driving well. Just keep doing this.', 'Breathe on the straights. You look good from here.', 'The numbers say you are quicker than you think.'])); if (left <= 2 && left > 0) put(3, 'end' + left, left === 1 ? 'Last lap. Bring it home.' : 'Two laps to go.');
    for (const c of [up, dn]) if (c) this.g[c.id] = R.gap(...(c === up ? [p, c] : [c, p])); if (!L.length) return force ? 'Nothing new. Keep it tidy.' : null; let s = L.reduce((a, b) => a + b[0], 0) * Math.random(); const q = L.find(x => (s -= x[0]) <= 0) || L[0]; this.said[q[1]] = R.t; return q[2]; }
  tick(dt) { const R = this.R; if (!R || R.kind !== 'race' || R.state !== 'race') return null; if (this.adv && R.player.lap > this.adv.lap + 1) { this.log.no++; this.adv = null; } if ((this.t -= dt) > 0) return null; this.t = (this.o.trust > 66 ? 20 : this.o.trust > 32 ? 28 : 44) + Math.random() * 14; return this.news(); }
}
