// The voices. Every phrase, name and number was recorded once with Kokoro, an open speech model (Apache 2.0),
// and lines are joined from those clips as they are needed, the way broadcast sports games do it.
const norm = s => s.toLowerCase().replace(/’/g, "'").replace(/"/g, '').replace(/\s+/g, ' ').trim(), AN = /[a-z0-9À-ɏ]/;
class Pack { // one file of clips: an index, then small mp3s
  constructor(url) { this.url = url; this.ready = this.load(); this.ready.catch(() => { }); }
  async load() { const r = await fetch(this.url); if (!r.ok) throw Error(this.url); const B = await r.arrayBuffer(), n = new DataView(B).getUint32(0, true); this.B = B; this.at = 4 + n; this.idx = new Map(Object.entries(JSON.parse(new TextDecoder().decode(new Uint8Array(B, 4, n))))); this.first = new Map(); for (const k of this.idx.keys()) { const f = k.slice(0, 2); (this.first.get(f) || this.first.set(f, []).get(f)).push(k); } for (const l of this.first.values()) l.sort((a, b) => b.length - a.length); }
  has(k) { return !!this.idx?.has(k); }
  async clip(ctx, k) { const e = this.idx.get(k); if (e.buf) return e.buf; const [o, len, on, dur] = e, a = await ctx.decodeAudioData(this.B.slice(this.at + o, this.at + o + len)); const d = a.getChannelData(0); let i = 0; while (i < d.length && Math.abs(d[i]) < .02) i++; return e.buf = { a, start: Math.max(0, i / a.sampleRate - on / 24000), dur: dur / 24000 }; }
}
const packs = {}, pack = n => packs[n] ||= new Pack(new URL(`../voice/${n}.bin`, import.meta.url));
export class Speaker {
  constructor() { this.live = []; this.me = ''; }
  attach(snd) { this.snd = snd; }
  prepare(me, girl) { this.me = me; this.girl = girl; for (const p of ['F', 'R', girl ? 'G' : 'E']) pack(p); for (const w of norm(me).split(' ')) if (/^[a-z]/.test(w)) for (const v of 'FR') pack('n/' + v + w[0]); }
  who(w) { return w === 'E' ? this.girl ? 'G' : 'E' : w; }
  // cut a line into clips we have; null where a word was never recorded
  parse(v, text) {
    const P = pack(v); if (!P.idx) return null; let me = norm(this.me), known = !!me; const N = w => { const q = packs['n/' + v + w[0]]; return q?.idx && q.has(w) ? q : null; }; for (const w of me.split(' ')) if (!N(w) && !P.has(w)) known = false; let t = ' ' + norm(text); if (me && !known) t = t.split(me).join('our driver');
    { const c = this.cut(t.trim(), P, N); if (c) return c; } // the whole thing if we can, else the sentences we have
    const out = []; for (const s of t.match(/[^.!?]+(?:[.!?]+(?=\s|$)|\.(?=\d)[^.!?]*)*[.!?]*/g) || []) { const c = this.cut(s.trim(), P, N); if (c) out.push(...c, { gap: .20 }); } return out.length ? out : null;
  }
  cut(s, P, N) {
    const L = s.length, best = new Array(L + 1).fill(null); best[L] = { cost: 0 };
    for (let i = L - 1; i >= 0; i--) {
      const ch = s[i], see = (len, cost, clips) => { const r = best[i + len]; if (r && (!best[i] || r.cost + cost < best[i].cost)) best[i] = { cost: r.cost + cost, clips, next: i + len }; };
      if (ch === ' ') { see(1, 0, []); continue; } if (/[,;:]/.test(ch)) see(1, .3, [{ gap: .10 }]); if (/[.!?]/.test(ch)) see(1, .3, i < L - 1 ? [{ gap: .16 }] : []); if (i && AN.test(ch) && AN.test(s[i - 1]) && !/\s/.test(s[i - 1])) continue;
      const end = j => j >= L || !AN.test(s[j]) || !AN.test(s[j - 1]), stop = j => /[.!?]/.test(s[j] || '') && !/\d/.test(s[j + 1] || '');
      for (const k of P.first.get(s.slice(i, i + 2)) || []) { if (k.startsWith('point') && /\d/.test(k)) continue; const b = k.replace(/[.!?]$/, ''), cl = b !== k; if (k.endsWith(',') && s.startsWith(k, i)) see(k.length - 1, 1, [{ p: P, k }]); if (s.startsWith(k, i) && end(i + k.length)) see(k.length, 1, [{ p: P, k }]); else if (cl && s.startsWith(b, i) && stop(i + b.length)) see(b.length + 1, 1, i + b.length + 1 < L ? [{ p: P, k }, { gap: .16 }] : [{ p: P, k }]); }
      const w = s.slice(i).match(/^[a-zÀ-ɏ]+(?:'[a-z]+)?/)?.[0]?.replace(/'s$/, ''); if (w) { const q = N(w); if (q) { if (stop(i + w.length) && q.has(w + '.')) see(w.length + 1, 1.2, [{ p: q, k: w + '.' }]); see(w.length, 1.2, [{ p: q, k: w }]); } }
      const m = s.slice(i).match(/^(p ?)?(\d+)(?:\.(\d+))?/); if (m) { const f = stop(i + m[0].length), c = this.number(P, m, f); if (c) see(m[0].length + (f ? 1 : 0), 1.1, c); }
    }
    if (!best[0]) return null; const o = []; for (let i = 0; i < L; i = best[i].next) o.push(...best[i].clips); return o;
  }
  number(P, m, fin) { const o = [], add = k => { if (!P.has(k)) return false; o.push({ p: P, k }); return true; }, dot = fin ? '.' : ''; let n = +m[2]; if (m[1]) return add('p' + n + dot) || add('p' + n) ? o : null; const last = m[3] == null; if (m[2].length === 2 && m[2][0] === '0' && !add('oh')) return null;
    if (n >= 1000) { if (!add(['', 'one', 'two', 'three'][Math.floor(n / 1000)] + ' thousand')) return null; n %= 1000; if (!n) return o; } if (n > 100) { const h = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][Math.floor(n / 100)] + ' hundred'; n %= 100; if (!n) return add(h + (last ? dot : '')) || add(h) ? o : null; if (!add(h + ' and')) return null; } if (!(last && fin && add(n + '.')) && !add(String(n))) return null;
    if (!last) [...m[3]].forEach((d, i) => { const z = fin && i === m[3].length - 1; i ? add(d) : z && add('point' + d + '.') || add('point' + d); }); return o; }
  bus(v) { const c = this.snd.c; this.buses ||= {}; if (this.buses[v]) return this.buses[v]; const g = c.createGain(), F = (type, f, q, db) => { const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; if (q) b.Q.value = q; if (db) b.gain.value = db; return b; }, cp = c.createDynamicsCompressor(); cp.threshold.value = -22; cp.ratio.value = 4; cp.attack.value = .004; cp.release.value = .16; let chain;
    if (v === 'E' || v === 'G') { const w = c.createWaveShaper(), k = new Float32Array(512); for (let i = 0; i < 512; i++) k[i] = Math.tanh((i / 256 - 1) * 2.6); w.curve = k; chain = [F('highpass', 420, .8), F('lowpass', 3100, .9), w, F('peaking', 1700, 1, 4), cp]; } else chain = [F('highpass', 85), F('peaking', 240, .9, -2), F('peaking', 3300, .8, 3.5), cp];
    const out = c.createGain(); out.gain.value = v === 'E' || v === 'G' ? .85 : 1.5; let n = g; for (const x of [...chain, out]) { n.connect(x); n = x; } const ch = v === 'E' || v === 'G' ? 'radio' : 'talk', vol = (this.vol ||= {})[ch] ||= (() => { const q = c.createGain(); q.connect(c.destination); return q; })(); out.connect(vol); return this.buses[v] = g; }
  level() { const c = this.snd?.c; if (c && this.vol) for (const k in this.vol) this.vol[k].gain.setTargetAtTime(this.snd.muted ? 0 : (this.snd.mix[k] ?? .9) ** 1.6 * 1.25, c.currentTime, .03); }
  click(bus, t) { const c = this.snd.c, s = c.createBufferSource(), g = c.createGain(); s.buffer = this.snd.noise; g.gain.setValueAtTime(.35, t); g.gain.exponentialRampToValueAtTime(.001, t + .07); s.connect(g).connect(bus); s.start(t, Math.random(), .08); }
  stop() { const c = this.snd?.c, L = this.live; this.live = []; this.tk = {}; if (c) for (const { s, g } of L) { try { g.gain.setTargetAtTime(0, c.currentTime, .015); s.stop(c.currentTime + .08); } catch { } } }
  // speaks, and resolves when finished; false if nothing could be said
  async speak(w, text) {
    const c = this.snd?.c; if (!c || c.state === 'closed') return false; const v = this.who(w), tk = this.tk = {}; try { await Promise.race([pack(v).ready, new Promise((_, no) => setTimeout(no, 1500))]); } catch { return false; } const L = this.parse(v, text); if (!L || tk !== this.tk) return false;
    const B = await Promise.all(L.map(x => x.k ? x.p.clip(c, x.k).catch(() => null) : x)); if (tk !== this.tk) return true; const bus = this.bus(v); this.level(); let t = c.currentTime + .04; if (v === 'E' || v === 'G') { this.click(bus, t); t += .12; }
    for (const b of B) { if (!b) continue; if (b.gap) { t += b.gap; continue; } const s = c.createBufferSource(), g = c.createGain(); s.buffer = b.a; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + .006); g.gain.setValueAtTime(1, t + b.dur - .012); g.gain.linearRampToValueAtTime(0, t + b.dur); s.connect(g).connect(bus); s.start(t, b.start, b.dur + .02); this.live.push({ s, g }); t += b.dur - .010; }
    await new Promise(r => setTimeout(r, Math.max(0, (t - c.currentTime) * 1000))); if (tk === this.tk) this.live = []; return true;
  }
}
