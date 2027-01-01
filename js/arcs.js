// The stories that carry on after a choice. threads.js moves them along; everything people say in them is here.
// d: days to wait   race: races to wait   now: where it stands, for the Stories page   next: the step after this one
// m [from, subject, text, [[your answer, what came of it, what it's worth, next step, something extra]]]
// n [from, subject, text]   h [paper, headline, text]   s [place, lines, [[your words, the reply, worth, tone, next step]]]   w [place, lines]
const T = { h: 0, c: 1, f: 2, s: 3 }, last = l => l.mind?.book.all().at(-1), P = e => e.ok ? 'P' + e.p : 'a retirement', own = l => l.L.seat === 10, big = e => e && e.ok && e.p <= 3, pts = l => l.pos('YOU'), mateAhead = l => l.pos(l.mate) < l.pos('YOU'), gap = l => Math.abs((l.c.pts.YOU || 0) - (l.c.pts[l.mate] || 0)), late = l => !l.c.done && l.c.i / l.c.keys.length > .62, same = n => Array(3).fill(n);

export const ARCS = {
  // ========== the factory ==========
  kunle: { n: 'Kunle\'s offer', who: 'Kunle Adeoye', at: 'factory', first: 'ask', o: 'Another team offered Kunle more money and his evenings back.',
    s: {
      ask: { d: [3, 5], now: 'Kunle has asked for two nights a week at home. He\'s waiting to hear.', n: ['Kunle', 'I talked to them', (l, v) => `${v.how === 'go' ? 'I went up like you said. I asked for two nights a week at home and my hands were shaking the whole time.' : v.how === 'stay' ? '{boss} called me up. She said you\'d been to her office twice about me. What did you tell her?' : 'I went up and asked them for two nights a week at home, like we talked about.'} They're looking at the rota. I've told the other team they'll have to wait a week.`], log: 'Kunle asked the team for two nights a week at home.', next: 'rota' },
      rota: { d: [5, 9], now: 'The team is looking at the night shift rota.', m: ['{boss}', 'Kunle\'s hours', (l) => `Kunle Adeoye wants Tuesdays and Thursdays at home. I can do it if I hire one more person for nights.${own(l) ? ' That\'s $0.3M I haven\'t planned for.' : ' I\'d need to go to the board for it.'} If I don't, he goes. What do you want to do?`, l => [[own(l) ? 'Hire somebody, $0.3M' : 'Ask the board for it', 'The job went up on the board that afternoon.', { money: -.3, team: 5 }, 'home'], ['Ask the others to cover for him', 'Ify and Sam said yes straight away. It\'ll be hard on them.', { team: -1 }, 'cover'], ['Tell him we can\'t do it', 'She said she\'d tell him herself.', { team: -6 }, 'lost']]], days: 5, dflt: 1 },
      home: { d: [7, 12], now: 'Kunle has Tuesdays and Thursdays at home now.', w: ['factory', `w: I put Timi to bed on Tuesday.
m: How was it?
w: He asked me if I was sick.
m: And Thursday?
w: Thursday he'd picked out the book already. He was sitting there waiting.`], log: 'Kunle told you about his first evenings at home.', next: 'hauwa' },
      hauwa: { d: [18, 30], now: 'A new person is learning the night shift.', n: ['Kunle', 'The new one', l => `Her name's Hauwa. She's been with us three weeks and Sam already asks her things. ${l.L.build.length ? 'The next part will be off the table two days early, and that\'s her.' : 'She\'s redone the whole tool wall.'} I thought you'd want to know where the money went.`], fx: { build: -2, team: 3 }, log: 'The new hire, Hauwa, is settling in on nights.' },
      cover: { d: [14, 22], now: 'The night shift is covering for Kunle two nights a week.', m: ['Ify Nnamdi, night shift', 'It isn\'t about Kunle', 'We\'re glad he\'s home. But it\'s been three weeks of five people doing the work of six, and on Monday Sam dropped a wing. Nobody\'s hurt. I said I\'d write to you because nobody else would.', l => [[own(l) ? 'Hire somebody now, $0.3M' : 'Ask for another pair of hands', 'It should\'ve been done the first time. The new person starts on Monday.', { money: -.3, team: 6 }, 'hauwa'], ['Close the shop for four days', 'They slept. Everything on the bench is four days later.', { build: 4, team: 7 }, null], ['Ask them to hold on until winter', 'She wrote back "Okay." Nothing else.', { team: -9 }, 'crack']]], days: 5, dflt: 2 },
      crack: { d: [10, 18], now: 'Nights are still one person short.', n: ['{boss}', 'The bracket', 'We found a bracket on the floor that was bonded at four in the morning by somebody on their sixth night. It would\'ve failed in the race. We\'ve stripped it and started again. I\'ve hired the sixth person. I should\'ve done it in the spring, and so should you.'], fx: { build: 5, money: -.3, team: -3 }, log: 'A tired night shift made a mistake, and it cost a week.' },
      lost: { d: [4, 7], now: 'Kunle knows the answer is no.', n: ['Kunle', 'I\'ve signed', 'I start with them on the first. I\'m not angry. You asked for me, and I know you didn\'t have to. Bola\'s getting my bench. Be patient with her, she won\'t tell you when something\'s wrong.'], do: l => { l.tale('factory').f.gone = 1; }, fx: { team: -4 }, log: 'Kunle signed for the other team.', next: () => 'moved' },
      moved: { d: [1, 1], f: (l, v) => { l.begin('away', 'settle', {}, 'Kunle left for another team.'); return null; } }
    } },
  away: { n: 'Kunle, at the other place', who: 'Kunle Adeoye', at: 'factory', first: 'settle', o: 'Kunle took the other job.',
    s: {
      settle: { d: [12, 18], now: 'Kunle has started at his new team.', n: ['Kunle', 'They\'ve got windows', 'They\'ve got windows here. In a factory. I\'m home at six and the children are already tired of me. Is Bola all right? Tell her the third drawer sticks. She has to lift it.'], log: 'Kunle wrote from his new job.', next: 'race' },
      race: { race: 2, d: [1, 2], now: 'You\'ll be racing against the car he builds now.', n: ['Kunle', 'Sunday', l => { const e = last(l); return e && e.ok && e.p <= 8 ? `${P(e)}. I was in our garage with the other shirt on and I had to keep my face straight.` : `I saw ${e ? P(e) : 'the race'}. Check the left front for me. You always hit the left front.`; }], log: 'Kunle still watches your races.', next: 'winter' },
      winter: { d: [4, 20], need: l => l.c.done, late: 400, now: 'Kunle is still on the other team.', m: ['Kunle', 'Can I ask you something', 'They\'re closing the night shift here, and they want me to move two hours away. I\'ve been here less than a year. Is there anything at your place? I\'d need days. I can\'t do nights again, I promised.', [['Come back. We\'ll find you days.', 'He rang instead of writing. You could hear the children in the background.', { team: 9, money: -.2 }, 'back'], ['Bola has the bench now. I\'m sorry.', '"No, that\'s right. She should have it. Thank you for telling me straight."', { team: 2 }, null]]], days: 8, dflt: 1 },
      back: { d: [9, 14], do: l => { const f = l.tale('factory').f; f.gone = 0; f.back = 1; }, now: 'Kunle is coming back.', n: ['Kunle', 'Monday', 'I came in at eight this morning. In daylight. I didn\'t know that corner had a window. Bola\'s got nights and I\'ve got days, and she still hasn\'t fixed the drawer.'], log: 'Kunle is back in the factory, on days.' }
    } },
  lamps: { n: 'Lights for the night shift', who: 'Kunle Adeoye', at: 'factory', first: 'up', o: 'You paid for twenty-four lamps out of your own money.',
    s: {
      up: { d: [4, 8], now: 'The lamps are on their way.', w: ['factory', `w: Look up.
m: They're in.
w: Ify found two jobs she'd finished by torch and did them both again.
w: And Grace from facilities came down to ask who ordered them.
m: What did you say?
w: I said they came with the building.`], log: 'The new lights are up.', next: 'grace', miss: 'grace' },
      grace: { d: [8, 14], now: 'Facilities would like to know who ordered them.', n: ['Grace Obi, facilities', 'Twenty-four lamps', 'Somebody has fitted twenty-four lamps in my building and nobody will tell me who. They\'re better than the ones I was going to order, so I\'ve paid the electrician out of my own budget. Next time, please use the form.'], fx: { team: 3 }, log: 'Grace in facilities worked out who bought the lights.' }
    } },
  grace: { n: 'Lights for the night shift', who: 'Grace Obi', at: 'factory', first: 'ask', o: { ask: 'The night shift works by torchlight. You said you\'d talk to Grace in facilities.', dark: 'The night shift works by torchlight. You told Kunle the paint looks fine.' },
    s: {
      ask: { d: [3, 6], now: 'You promised to speak to Grace.', m: ['Grace Obi, facilities', 'The lights on nights', 'You\'re right, it\'s been three months. I put it in the budget twice and both times it came back out. If a driver asks for it, they\'ll sign it. Can I use your name?', [['Use my name', 'She sent the form at two minutes to five on a Friday.', { team: 3 }, 'lit'], ['I\'d rather stay out of it', 'She said she understood. She\'s heard that before.', { team: -4 }, 'dark']]], days: 5, dflt: 1 },
      lit: { d: [6, 10], now: 'The lights have been ordered in your name.', w: ['factory', `w: They came on Monday. White ones.
m: Did Grace get into trouble?
w: She came down and switched them on herself. She wanted to do it.`], log: 'The night shift has its lights.' },
      dark: { d: [8, 14], now: 'The night shift is still working by torchlight.', m: ['{boss}', 'Something from the night shift', 'A bracket went on the wrong way round and we only caught it on the test rig. That\'s four days gone. They were working by torch. Did you know about that?', [['Yes. I should have said something.', 'The lights were up by Thursday. She paid for them out of the hospitality budget.', { build: 4, team: 3 }, null], ['No, first I\'ve heard of it', 'She believed you. The night shift knew better.', { build: 4, team: -8 }, 'heard']]], days: 4, dflt: 1 },
      heard: { d: [3, 7], now: 'The night shift heard what you said.', w: ['factory', `w: They asked upstairs if anybody knew about the lights.
m: I know.
w: You said no.
m: I should've said yes. I'm sorry.
w: Okay. You've said it now. Hold this.`], log: 'You apologized to the night shift.' }
    } },
  // ========== the simulator ==========
  marit: { n: 'The blue line', who: 'Yara Lindholm', at: 'sim', first: 'pass', o: { pass: 'You asked Yara to send Marit two passes for a race.', laps: 'Yara is sending Marit your laps.' },
    s: {
      laps: { d: [9, 15], now: 'Yara has sent Marit your laps.', n: ['Yara', 'She watched them', 'Marit watched your laps. All of them. She says you\'re hard on the front tires and you already know it. She doesn\'t usually write back, so I\'d take that as a good sign.'], log: 'Marit watched your laps.' },
      pass: { d: [4, 7], now: 'Yara is asking Marit if she\'ll come.', n: ['Yara', 'About the passes', 'I sent Marit the two passes. She said no. An hour later she asked me which grandstand it was.'], log: 'Marit said no to the passes, then asked which grandstand.', next: 'sunday' },
      sunday: { race: 1, d: [1, 3], now: 'Nobody knows if Marit will turn up.', n: ['Marit Solberg', 'I was there', l => { const e = last(l); return `I sat on the outside of the last corner where nobody would know me. ${e && e.ok ? `${P(e)}. ` : 'I\'m sorry it ended like that. '}You brake like somebody who's worried about being late. I used to do that. Please tell Yara the exit kerb is still too high.`; }], log: 'Marit came to a race without telling anybody.', next: 'drive' },
      drive: { d: [18, 32], now: 'You haven\'t heard from Marit since the race.', w: ['sim', `w: Marit's coming on Thursday.
m: Here? To this building?
w: To drive. She said one lap.
m: Is she going to beat me?
w: I've cleared the whole afternoon.`], log: 'Marit is coming back to drive the simulator.', next: 'slot' },
      slot: { d: [3, 5], now: 'Marit drives on Thursday.', m: ['Yara', 'Fourteen laps', 'She did fourteen laps. She\'s ahead of you again, by a hundredth. She didn\'t say anything about it, she only asked if she could come back next month. The free hours are all yours, so I said I\'d ask.', [['Give her my Thursday', 'Yara put her name on the door, under yours.', { team: 4, love: 1 }, 'notes'], ['We\'ll drive it together', 'She talked through every corner with you. It took four hours.', { sim: .8, team: 2 }, 'notes'], ['I need those hours', 'Yara said she\'d find her an evening.', { team: -2 }, null]]], days: 6, dflt: 2 },
      notes: { d: [25, 45], now: 'Marit comes in once a month.', n: ['Marit Solberg', 'For the next one', 'I drove {place} this morning. Stay off the inside kerb in the slow part, it unsettles the rear and you\'ll spend the next two corners getting it back. Everything else you\'re doing already.'], fx: { sim: 1 }, log: 'Marit sent you notes on the next circuit.' }
    } },
  // ========== the gate ==========
  simi: { n: 'Simi\'s summer job', who: 'Simi Afolabi', at: 'fans', first: 'form', o: 'You offered Remi\'s daughter a summer job.',
    s: {
      form: { d: [8, 14], now: 'You offered Simi a job. Somebody has to arrange it.', m: ['Simi Afolabi', 'My mum says you meant it', 'I\'m sorry to write to you directly. My mum says you offered me a holiday job. She sometimes hears what she wants to hear, so I wanted to check before I told the university. I can start when term ends. I don\'t mind what I do.', [['I meant it. Come when term ends.', 'She wrote back in four minutes. There were a lot of exclamation marks, and then an apology for them.', { team: 2, love: 2 }, 'desk'], ['Send me your grades and I\'ll ask around', 'She sent them the same night. They\'re very good.', {}, 'desk'], ['I may have spoken too soon', '"That\'s okay. Thank you for answering." Remi hasn\'t written.', { love: -6, team: -2 }, null]]], days: 7, dflt: 2 },
      desk: { d: [22, 36], now: 'Simi is coming to work at the factory.', w: ['factory', l => `w: You know that girl you sent us?
m: Simi. How's she doing?
w: She timed us. All of us. Nobody asked her to.
m: And?
w: We lose eleven minutes a night walking to the same cupboard. So we've moved the cupboard.`], log: 'Simi found eleven lost minutes a night.', next: 'stay' },
      stay: { d: [20, 35], now: 'Simi is working at the factory for the summer.', m: ['Simi Afolabi', 'Before I go back', 'Term starts on Monday. I\'ve written down how the cupboard thing works so nobody moves it back. {boss} said there might be a place for me after I graduate, if you agree. I didn\'t want her to tell me that and you not know.', [['There\'s a desk here with your name on it', 'She\'s kept the pass. She\'s already asked if it still opens the door.', { team: 4, love: 3, build: -2 }, null], ['Finish the degree first. Then ring me.', '"Two years and eight months." She\'d already counted.', { team: 2, love: 1 }, null]]], days: 7, dflt: 1 }
    } },
  remi: { n: 'Remi\'s spot at the gate', who: 'Remi Afolabi', at: 'fans', first: 'card', o: 'Remi has gone with her daughter until Christmas. You have her flag.',
    s: {
      card: { d: [16, 26], now: 'Remi is away until Christmas. You still have her flag.', n: ['Remi', 'From up here', l => { const e = last(l); return `It's cold here and nobody shouts. I found a place that shows the races, the man turns the sound on for me now. ${e ? e.ok ? `I saw ${P(e)} at ${e.nm}.` : `I saw it stop at ${e.nm}. I had to go outside.` : ''} How's my flag? Is it dry?`; }], log: 'Remi wrote to ask about her flag.', next: 'shop' },
      shop: { d: [35, 55], now: 'Remi is still away.', m: ['Remi', 'Don\'t laugh', 'The man with the television asked if I want to put my table inside his shop. It\'s warm. I\'d sell twice as much. And Simi\'s only ten minutes away. But then I won\'t be at the gate, will I? What do you think?', [['Take the table. Come for the big races.', '"The big ones. And the wet ones. Okay. Okay, good."', { love: 4 }, 'visit'], ['Your spot\'s still empty, you know', '"Don\'t say that, I\'ll cry in the shop." She told him no the next day.', { love: 5, fans: 1 }, 'visit'], ['Ask Simi', '"I asked Simi. Simi said ask you!"', { love: 2 }, 'visit']]], days: 8, dflt: 2 },
      visit: { d: [25, 60], need: l => ['free', 'week'].includes(l.phase()) || l.c.done, now: 'Remi said she\'ll be back.', do: l => { l.tale('fans').f.home = 1; }, n: ['Remi', 'Saturday', 'I\'m coming back on Saturday. I\'ve told the boy in my spot to enjoy it while he can. Bring the flag, and don\'t you dare wash it.'], log: 'Remi is back at the gate.' }
    } },
  // ========== sponsors ==========
  golf: { n: 'Dennis from the board', who: 'Victor Adair', at: 'sponsors', first: 'sunday', o: { sunday: 'A man on Victor\'s board wants to drop you for a golf tournament. He\'s coming to the next race with your headset.', win: 'You told Victor you\'d win the next one in front of Dennis.', cold: 'Dennis on Victor\'s board wants to drop you for a golf tournament. You didn\'t offer to help.' },
    s: {
      sunday: { race: 1, d: [1, 2], now: 'Dennis is coming to the next race with your headset.', n: ['Victor Adair', 'Dennis', 'He had your headset on for two hours and didn\'t speak to anybody. At one point he said "box, box" out loud, to nobody. He\'s asked me if he can keep it. I think we\'re all right.'], fx: { spons: 9 }, do: l => { l.tale('sponsors').f.saved = 1; }, log: 'Dennis loved it. Victor thinks the deal is safe.' },
      win: { race: 1, d: [1, 1], now: 'Dennis will be watching the next race.', f: l => { const e = last(l); return e && e.ok && e.p === 1 ? 'won' : big(e) ? 'near' : 'missed'; } },
      won: { now: '', n: ['Victor Adair', 'You actually did it', 'Dennis stood up so fast he hit his head on the television. He\'s telling everybody you told me beforehand. He\'s voting with us, and I think he\'s buying a flag.'], fx: { spons: 14, fans: 1 }, do: l => { l.tale('sponsors').f.saved = 1; }, log: 'You said you\'d win it for Dennis, and you did.' },
      near: { now: '', n: ['Victor Adair', 'Near enough', l => `You didn't win it. But ${P(last(l))} came with champagne, and some of it landed on Dennis. He's very taken with the whole thing. He's voting with us.`], fx: { spons: 6 }, do: l => { l.tale('sponsors').f.saved = 1; }, log: 'You didn\'t win, but the podium was enough for Dennis.' },
      missed: { now: '', m: ['Victor Adair', 'It\'s gone to a vote', l => `Dennis asked me which car was ours, and I had to keep pointing further back. He's told the board you promised him a win. I know that isn't quite what you said. They vote on Friday. Could you ring him?`, [['Ring Dennis', 'You talked about tires for forty minutes. He\'s coming to the next race, and he wants to sit with the engineers.', { spons: 7, energy: -3 }, null, l => { l.tale('sponsors').f.saved = 1; }], ['I can\'t talk people into it', 'They voted five to three. Your name stays on the car, for less money.', { spons: -16 }, 'less']]], days: 4, dflt: 1 },
      cold: { d: [6, 10], now: 'Victor\'s board is about to vote.', m: ['Victor Adair', 'The vote is tomorrow', 'Dennis has his two votes. I\'d rather tell you myself than have you read it. If you\'ve got ten minutes to ring him before nine tomorrow, I think he\'d listen. He isn\'t a bad man. He just likes golf.', [['Give me his number', 'He picked up on the first ring. He\'s coming on Sunday.', { spons: 8, energy: -2 }, null, l => { l.tale('sponsors').f.saved = 1; }], ['Let them vote', 'They voted five to three. You keep the space on the car, and lose some of the money.', { spons: -16 }, 'less']]], days: 3, dflt: 1 },
      less: { d: [2, 4], on: l => { const p = l.L.sponsors.find(s => s.main) || l.L.sponsors[0]; if (p) p.pay = +(p.pay * .7).toFixed(2); }, now: '', w: ['sponsors', `w: It isn't the same, is it? With the smaller logo.
m: I didn't think you'd still want to have lunch.
w: I do the lunches because I like the lunches. Sit down.`], log: 'Victor\'s company pays less now. Victor still buys lunch.' }
    } },
  ride: { n: 'Victor in the two-seater', who: 'Victor Adair', at: 'sponsors', first: 'after', o: 'You\'re taking Victor round in the two-seater.',
    s: { after: { d: [3, 6], now: 'Victor is getting his three laps.', n: ['Victor Adair', 'Three laps', 'I\'ve been trying to describe it to my wife and I can\'t. I said it was like falling down the stairs, but sideways, and I want to do it again. I\'ve sent the photograph to the man who came first in 1988.'], fx: { spons: 5 }, log: 'Victor did three laps in the two-seater.' } } },
  pencil: { n: '"Tell them we\'re going to win one"', who: 'Victor Adair', at: 'sponsors', first: 'wait', o: 'You told Victor\'s office that you\'re going to win one. He wrote it down in pencil.',
    s: {
      wait: { race: 1, d: [1, 1], now: 'Victor\'s office is waiting for that win.', f: (l, v) => { const e = last(l); v.n = (v.n || 0) + 1; return e && e.ok && e.p === 1 ? 'ink' : v.n >= 4 ? 'rub' : 'wait'; } },
      ink: { now: '', n: ['Victor Adair', 'In pen', 'I\'ve gone over it in pen. I\'ve also had it framed, which the office thinks is excessive.'], fx: { spons: 12 }, log: 'You won one, and Victor went over it in pen.' },
      rub: { now: '', n: ['Victor Adair', 'The pencil', 'They asked me today about the win you mentioned. I said these things take time. They asked how much time, and I said I\'d find out. I\'m not pushing. I only thought you\'d want to know that they remembered.'], fx: { spons: -5 }, log: 'Four races later, Victor\'s office asked about the win.' }
    } },
  // ========== your teammate ==========
  pact: { n: 'What you two agreed', who: l => l.full(l.mate), at: 'mate', first: 'wait', o: { wait: 'You and {mate} shook on it. At the end of the season, whoever is behind helps the other.', race: 'You and {mate} agreed to race each other clean, to the last corner.', crown: 'You told {mate} you\'d need them to move over at the end of the season.' },
    s: {
      wait: { d: [2, 4], need: late, late: 320, now: 'Nothing to do until the season gets close.', f: l => mateAhead(l) ? 'owe' : 'owed' },
      owe: { d: [1, 5], now: '', m: [l => l.full(l.mate), 'You remember what we said', l => `I didn't want to bring this up. I'm ${gap(l)} points ahead of you and there's ${l.c.keys.length - l.c.i === 1 ? 'one race' : l.c.keys.length - l.c.i + ' races'} left. If you're right in front of me on Sunday, I'd like you to do what we said. If you've changed your mind, tell me now. I'd rather hear it from you.`, [['I said it and I meant it', 'If you finish right in front of {mate} on Sunday, let them through.', { mate: .5, team: 3 }, 'sunday', (l, v) => { l.L.orderd = { t: l.mate, own: 1 }; }], ['I can\'t do it. I\'m still in this.', '"Okay. At least you told me."', { mate: -1, team: -3, fans: 1 }, 'cold']]], days: 4, dflt: 1 },
      sunday: { race: 1, d: [1, 2], now: 'On Sunday {mate} will find out if you meant it.', n: [l => l.full(l.mate), 'Sunday', l => { const e = last(l), b = e && e.mp && e.p < e.mp && e.mp - e.p === 1; return b ? 'I saw the board. I was right behind you. I\'m not going to go on about it. I just won\'t ask again.' : 'I knew you\'d do it. I knew, and I still looked in my mirrors. Thank you.'; }], do: l => { const e = last(l), b = e && e.mp && e.p < e.mp && e.mp - e.p === 1; l.tie(l.mate, 'YOU', b ? -1.2 : .7); }, log: 'The agreement with {mate} was tested on track.' },
      cold: { d: [5, 10], now: '{mate} knows you won\'t move over.', w: ['mate', `w: I'm not angry.
m: You sound a bit angry.
w: I was. Then I thought, I'd have probably done the same. I just wouldn't have shaken on it.`], log: '{mate} told you how it felt.' },
      owed: { d: [1, 5], now: '', m: [l => l.full(l.mate), 'I\'m behind you', l => `I did the sums last night. You're ${gap(l)} ahead and I'm not catching you. So if it comes to it, I'll move. I've told {boss} already, before I could change my mind.`, [['I won\'t forget this', '"You\'d better not. I\'ve told my mum."', { mate: .8, team: 4 }, 'thanks'], ['Race me until the last one. Then we\'ll see.', '"Are you sure?" They sounded about ten years younger.', { mate: 1, love: 2 }, 'thanks']]], days: 4, dflt: 0 },
      thanks: { d: [6, 30], need: l => l.c.done, late: 120, now: '{mate} has promised to help you to the end of the season.', n: [l => l.full(l.mate), 'After all that', 'Nobody asked me for it in the end, or if they did I didn\'t notice. Next year I\'m doing the sums again. I\'d like to be on the other side of them.'], fx: { mate: .3 }, log: 'The season ended, and the agreement held.' },
      race: { d: [2, 4], need: late, late: 320, now: 'You\'ve agreed to race each other clean.', n: [l => l.full(l.mate), 'Last corner, you said', l => `There are ${Math.max(1, l.c.keys.length - l.c.i)} to go and {boss} asked me again today if I'd move over. I said we'd already settled it, last corner, clean. She put her head on the desk. See you Sunday.`], fx: { mate: .3, team: -2 }, log: '{mate} told the team you\'re racing it out.' },
      crown: { d: [8, 14], now: 'You asked {mate} to give up the title for you.', s: ['mate', `w: I've been thinking about what you said. That you'd need me to move.
m: And?
w: I'm not going to. I wanted to say it here and not in front of the engineers.`, [['That\'s fair. I shouldn\'t have asked like that.', `w: No, you shouldn't. Okay. Good. Pass me that bottle.`, { mate: 1 }, T.h, null], ['Then we both lose it.', `w: Maybe. But I'll be able to say I drove for it.`, { mate: -.3, fans: 1 }, T.f, null], ['I\'ll talk to the team about it.', `w: Yeah. I thought you might.`, { mate: -1, team: -3 }, T.c, null]]], hold: 30, miss: 'said', now2: '{mate} wants to talk to you, away from the engineers.' },
      said: { now: '', n: [l => l.full(l.mate), 'I waited for you', 'I wanted to say this to your face, but you haven\'t been around. I\'m not going to move over. If you want it, you\'ll have to beat me.'], fx: { mate: -.6 }, log: '{mate} won\'t move over, and told you by message.' }
    } },
  parts: { n: 'Who gets the new parts', who: l => l.full(l.mate), at: 'mate', by: 'a', first: 'gave', o: { gave: 'There was one set of new parts. You gave it to {mate}.', kept: 'There was one set of new parts. You kept it.' },
    s: {
      gave: { race: 1, d: [1, 2], now: '{mate} has your set of the new parts for the next race.', n: [l => l.full(l.mate), 'With the new parts on', l => { const e = last(l); return e?.mp && e.mp <= 10 ? `P${e.mp}. I know whose they were. I said so in the debrief as well, in front of everybody. The next set goes on your car. I've already told {boss}.` : 'I had the new parts and I did nothing with them. I\'m sorry. The next set should go on your car. I\'ve told {boss}.'; }], fx: { mate: .3 }, log: '{mate} said the next set is yours.', next: 'mine' },
      mine: { d: [14, 26], now: 'The next set of parts is supposed to be yours.', n: ['{boss}', 'The next set', 'The second set is finished. {mate} was in my office before I\'d had my coffee, to make sure it goes on your car. It\'s going on your car.'], fx: { sim: .8, team: 3 }, log: 'The second set went on your car, as promised.' },
      kept: { race: 1, d: [1, 2], now: 'You have the new parts. {mate} doesn\'t.', n: [l => l.full(l.mate), 'How were they', l => { const e = last(l); return e && e.ok && e.p <= 6 ? `${P(e)}. So they work, then. I'd have liked to find out for myself.` : 'You had them and I didn\'t, and it made no difference. I don\'t know if that makes me feel better.'; }], fx: { mate: -.2 }, log: '{mate} asked how the new parts were.', next: 'turn' },
      turn: { d: [14, 24], now: 'A second set is being made.', m: [l => l.full(l.mate), 'It\'s my turn', 'There\'s another set coming. I\'m not going to argue about it this time. You had the last one.', [['It\'s yours', 'They didn\'t say anything. They did bring you a coffee.', { mate: .9, team: 4 }, null], ['Whoever\'s ahead on points gets them', l => mateAhead(l) ? '"Good. That\'s me."' : '"So that\'s you. Again. Right."', { mate: -.8, team: -3 }, null]]], days: 4, dflt: 0 }
    } },
  // ========== the balcony ==========
  ade: { n: 'Mr. Ade\'s evening', who: 'Mr. Ade', at: 'rest', first: 'hall', o: 'Mr. Ade got to the end of his song.',
    s: {
      hall: { d: [14, 24], now: 'Mr. Ade practices every evening until ten.', m: ['Mr. Ade, upstairs', 'Under your door', 'Good evening. There is a small night at the community hall next week. I am fourth on the list. It is only the one song. I know you travel, so please don\'t feel you have to. It starts at seven.', [['I\'ll be there', 'You sat next to his daughter. He found you in the second row and looked at the floor for the whole song.', { energy: -2, love: 1, fam: 3 }, 'went'], ['I\'ll be away. Will somebody film it?', '"My daughter will. She has asked me to wear the good jacket."', {}, 'film']]], days: 6, dflt: 1 },
      went: { d: [2, 4], now: '', n: ['Mr. Ade, upstairs', 'Thank you for coming', 'You clapped before it was finished. So did everybody else, after you. I had four more notes to go and I had to play them over the noise. I have not enjoyed anything so much in two years.'], fx: { energy: 6 }, log: 'Mr. Ade played in front of people.' },
      film: { d: [6, 10], now: 'Somebody is filming Mr. Ade\'s song.', w: ['rest', `w: I've brought my daughter's telephone. She says you press here.
m: Is that the hall?
w: That's the back of a man's head. Wait. There. That's me.
m: You're wearing the good jacket.
w: She made me. Listen, this is the part.`], log: 'Mr. Ade showed you the film of his song.' }
    } },
  teach: { n: 'A teacher for Mr. Ade', who: 'Mr. Ade', at: 'rest', first: 'rang', o: 'You gave Mr. Ade the number of a saxophone teacher.',
    s: { rang: { d: [7, 12], now: 'Mr. Ade has the number. He said he might not ring.', n: ['Mr. Ade, upstairs', 'I rang her', 'I rang the lady. She asked how long I have been playing and I said since January, and she asked which January. I have a lesson on Wednesdays. I am the oldest by sixty-one years.'], fx: { energy: 4 }, log: 'Mr. Ade has lessons on Wednesdays.' } } },
  // ========== the gym ==========
  ninth: { n: 'The man who beat Dara', who: 'Dara Bankole', at: 'train', first: 'trip', o: 'Dara is taking the train to see the man who knocked him out.',
    s: {
      trip: { d: [10, 16], now: 'Dara has booked a train to go and see him.', w: ['train', `m: How was it?
w: Long. He's moved house. He never said.
m: So did you find him?
w: His wife came and got me from the station. He's smaller than I remember.
m: What did you talk about?
w: Knees. We had cake. Give me ten more.`], log: 'Dara went to see him. They talked about their knees.', next: 'ask', hold: 28 },
      ask: { d: [20, 35], now: 'Dara and his old opponent write to each other now.', m: ['Dara', 'Two seats', 'He\'s never seen a race. I\'ve never asked you for anything. Can you get two seats?', [['I\'ll get you two by the garage', '"Okay." Then, a minute later, "Thank you."', { fit: 3, love: 1 }, 'raced'], ['It\'s sold out. I\'ll try for the next one.', '"No problem." He\'s going to hold you to it.', {}, 'raced2']]], days: 6, dflt: 1 },
      raced2: { race: 1, d: [2, 4], now: 'You told Dara you\'d find seats for the next one.', f: () => 'raced' },
      raced: { race: 1, d: [1, 2], now: 'Dara is bringing him to a race.', n: ['Dara', 'We went', l => { const e = last(l); return `He stood up the whole time so I had to as well. ${e && e.ok ? e.p <= 3 ? 'When you got on the podium he shook my hand. He\'s still got a grip.' : `He thought ${P(e)} was very good. I told him it was all right.` : 'When your car stopped he grabbed my arm. Same arm he broke.'} Six o'clock tomorrow.`; }], fx: { fit: 5 }, log: 'Dara took his old opponent to your race.' }
    } },
  // ========== home ==========
  taxi: { n: 'Dad\'s taxi', who: 'Mum and Dad', at: 'home', first: 'advert', o: { advert: 'Your father sold his taxi to buy your first kart. You only just found out.', look: 'You told your father you\'d buy him another taxi.' },
    s: {
      look: { d: [8, 14], now: 'You said you\'d buy your father another taxi.', m: ['Mum', 'Your father and the internet', 'He\'s found a yellow one. 1994. He printed it out and put it under the fruit bowl so I\'d see it. It\'s $4,000. He won\'t ask you, so I\'m asking you.', [['Buy it', 'It arrived on a lorry on Saturday morning. He was already outside.', { purse: -.004, fam: 14 }, 'drive'], ['I\'ll talk to him about it', 'You rang. He said it was only a picture. Then he told you the mileage.', { fam: 6 }, 'drive'], ['Not right now, Mum', 'She said all right. The picture\'s still under the fruit bowl.', { fam: -5 }, null]]], days: 7, dflt: 2 },
      advert: { d: [12, 20], now: 'Your father doesn\'t talk about the taxi.', m: ['Mum', 'He saw one today', 'There was a yellow taxi at the junction this morning, the old kind. He stopped and talked to the man for twenty minutes. The man\'s selling it. $4,000. Your father says he was only being polite.', [['Buy it for him', 'It was in the yard by Saturday. He\'s washed it twice.', { purse: -.004, fam: 15 }, 'drive'], ['Let him have his talk', '"That\'s what I thought you\'d say." He went back the next day, to be polite again.', { fam: 2 }, null]]], days: 7, dflt: 1 },
      drive: { d: [8, 14], on: l => { l.tale('home').f.cab = 1; }, now: 'There\'s a yellow taxi in your parents\' yard.', w: ['home', `w: Ask him where he went today.
d: I went for bread.
w: It took him three hours!
d: It pulls to the left.
m: Do you like it, Dad?
d: It pulls to the left.`], log: 'Your father has a taxi again.', next: 'aunty' },
      aunty: { d: [22, 38], now: 'Your father drives every morning.', n: ['Mum', 'The airport', 'He picked up your aunty from the airport and charged her. He says it was the meter. He\'s been whistling since Sunday. I thought you should know what you\'ve done.'], fx: { fam: 8 }, log: 'Your father charged your aunty for the ride.' }
    } },
  box: { n: 'Dad\'s box of newspapers', who: 'Mum and Dad', at: 'home', first: 'note', o: 'Your father keeps every newspaper story about you, and corrects the bad ones.',
    s: { note: { race: 1, d: [3, 6], now: 'Your father has a pair of scissors and a pen.', n: ['Dad', 'Correction', l => { const e = last(l); return `They've written that ${e && e.ok ? e.p <= 3 ? 'you were lucky with the strategy. You were not lucky. You were four seconds clear before anybody stopped.' : e.hit ? 'you caused the contact. I have watched it nine times. He turned in.' : 'you were "anonymous." You were on camera for eleven minutes. I counted.' : 'you "threw it away." The car stopped. You didn\'t stop.'} I have put it in the margin.`; }], fx: { fam: 6 }, log: 'Your father sent you one of his corrections.' } } },
  yard: { n: 'Dad and the broom', who: 'Mum and Dad', at: 'home', first: 'open', o: 'Your father sweeps the yard while you race. He says he doesn\'t watch.',
    s: { open: { race: 1, d: [2, 4], now: 'You told them to leave the door open during the next race.', w: ['home', l => { const e = last(l); return `w: The door was open on Sunday.
d: It was hot.
w: He swept the same spot for an hour and a half.
d: ${e && e.ok ? e.p <= 5 ? 'You were good on the brakes.' : 'You were behind that green car too long.' : 'I heard it go quiet.'}
m: So you were watching.
d: I was sweeping.`; }], log: 'Your father was listening after all.' } } },
  ticket: { n: 'Dad\'s first race', who: 'Mum and Dad', at: 'home', first: 'race', o: 'Your father is taking the bus to your next race.',
    s: {
      race: { race: 1, d: [1, 2], now: 'Your father will be by the wall at the next race.', n: ['Mum', 'He went', 'He stood by the wall for the whole race and didn\'t say a word. He\'s kept the ticket. Don\'t tell him I told you.'], fx: { fam: 12 }, log: 'Your father came to a race and kept the ticket.', next: 'told' },
      told: { d: [5, 12], now: 'He hasn\'t said anything about it.', w: ['home', l => { const e = last(l); return `m: So you came.
d: The bus was late.
m: Could you see?
d: I could see your hands. You hold it loose in the long ones.${e && e.ok && e.p <= 3 ? '\nw: He told the barber you waved at him.\nd: You did wave.' : '\nw: He\'s asked about the next bus.\nd: I was asking in general.'}`; }], log: 'Your father told you what he saw from the wall.' }
    } },
  sister: { n: 'Your sister\'s wedding', who: 'Your sister', at: 'home', first: 'photos', o: { photos: 'You went to your sister\'s wedding.', video: 'You sent a video to your sister\'s wedding.', hurt: 'You missed your sister\'s wedding.' },
    s: {
      photos: { d: [10, 18], now: 'The photographs are coming.', n: ['Your sister', 'The photos are here', 'You\'re in the back of nearly all of them, dancing with somebody\'s grandmother. I\'ve sent you the one with Dad. I didn\'t know he could do that either.'], fx: { fam: 8 }, log: 'Your sister sent the wedding photographs.' },
      video: { d: [8, 14], now: 'They watched your video at the wedding.', n: ['Your sister', 'Your video', 'They played it after the food. Everybody laughed in the right places. Then they moved on to the cake and I looked at your chair for a bit. I\'m not cross. Come and see the flat.'], log: 'Your sister wrote about your empty chair.', next: 'flat' },
      flat: { d: [10, 25], now: 'You\'ve been invited to see your sister\'s flat.', w: ['home', `w: Your sister was here on Sunday.
m: I know, I keep meaning to go and see the flat.
w: She's made up the spare bed. She made it up two weeks ago.
m: I'll go this week, Mum.
d: Take a chair. They've only got two.`], log: 'You promised to go and see the flat.' },
      hurt: { d: [16, 26], now: 'Your sister hasn\'t rung since the wedding.', m: ['Your sister', 'I was angry', 'I\'ve written this four times. I was angry, and now I\'m mostly just sad that you weren\'t there. The video\'s on Mum\'s phone. Watch it with her, will you? You\'d have liked the band.', [['Ring her now', 'You talked until your phone died. She did most of it.', { fam: 15, energy: -2 }, null], ['Go and see her', 'You turned up with a chair, because Mum said they only had two.', { fam: 22, energy: -6 }, null], ['Send a present', 'It was a very good toaster. She said thank you.', { fam: 2 }, 'mum']]], days: 7, dflt: 2 },
      mum: { d: [6, 14], now: 'Your sister said thank you for the toaster.', w: ['home', `w: A toaster.
m: It's a good one, Mum.
w: I'm sure it is. She's got two now.
d: Ring your sister.`], log: 'Your parents told you to ring your sister.' }
    } },
  mum: { n: 'Mum at the circuit', who: 'Mum and Dad', at: 'home', first: 'in', o: { in: 'Your mother is coming to a race, and you\'re bringing her to the garage.', ten: 'Your mother came to a race. You had ten minutes together.', stand: 'Your mother came to a race. You were too busy to see her.' },
    s: {
      in: { race: 1, d: [2, 4], now: 'Your mother is coming to the garage.', w: ['home', `w: I've still got the pass. It's on the fridge.
m: They liked you, Mum.
w: That boy Sam is too thin. I've told him. I've got his address.`], log: 'Your mother kept the garage pass.' },
      ten: { race: 1, d: [2, 4], now: 'She bought her own ticket.', w: ['home', `w: You looked smaller in the suit than I thought.
m: I'm sorry it was only ten minutes.
w: Ten minutes is fine. I saw your face. That's what I went for.`], log: 'Ten minutes was enough for her.' },
      stand: { race: 1, d: [2, 4], now: 'She sat in the grandstand on her own.', s: ['home', `w: It was a good seat. I could see you get in.
m: Mum, I'm sorry. I should've come and found you.
w: You were working.
d: She took sandwiches for you.
w: I ate them. It doesn't matter.`, [['It does matter. Come to the next one. With me.', `w: With the headphones on?
m: With the headphones on.
w: Okay. I'll bring more sandwiches.`, { fam: 16 }, T.h, null], ['It was a bad weekend, Mum.', `w: I know it was. I was there.`, { fam: 3 }, T.c, null]]], hold: 40, miss: null, now2: 'Your mother hasn\'t mentioned the race. She might if you go home.' }
    } },
  // ========== the academy ==========
  exams: { n: 'School or the championship', who: l => l.L.kids[0]?.id.n || 'Your young driver', at: 'kids', first: 'sit', o: { sit: 'You told your young driver to sit the exams.', skip: 'Your young driver chose the championship over the exams.' },
    s: {
      sit: { d: [24, 36], now: 'The exams are this month.', n: [(l, v) => v.kid, 'I passed', 'I passed!! Even maths. I missed two rounds and I\'m seventh now, but Mum\'s stopped crying in the car. Coach says I drive better when I\'ve slept. Can I come and show you the certificate?'], fx: { kid: 3, love: 1 }, log: 'The exams went well.' },
      skip: { d: [18, 28], now: 'The championship is going well. School isn\'t.', m: [(l, v) => `${v.kid}'s mother`, 'I need your help', 'They won on Sunday and I\'m proud, I am. But the school rang. If they don\'t sit the exams in the autumn they lose the year. You\'re the only person they listen to. Would you say something?', [['Pay for a tutor at the track, $10K', 'The tutor sits in the truck between sessions. They\'ve both started to enjoy it.', { purse: -.01, kid: 2, love: 2 }, 'tutor'], ['Tell them the exams come first', '"But you said." You did. They\'re sitting them anyway.', { kid: -1, fam: 1, love: 2 }, 'tutor'], ['They\'re a racing driver now', 'She thanked you for your time.', { kid: 3, love: -3 }, null]]], days: 6, dflt: 2 },
      tutor: { d: [25, 40], now: 'They\'re doing schoolwork and racing at the same time.', n: [(l, v) => v.kid, 'Chemistry', 'Sixty-two percent in chemistry, and P2. I like the P2 more. My mum\'s put the chemistry one on the fridge.'], fx: { kid: 2 }, log: 'They managed both.' }
    } },
  // ========== things that came in the post ==========
  dami: { n: 'Dami, age 8', who: 'Dami', at: 'factory', first: 'came', o: { came: 'Dami came to see the car.', cap: 'You sent Dami a signed cap.', none: 'A boy called Dami wrote to you, and nobody answered.' },
    s: {
      came: { d: [14, 24], now: 'Dami went home with one of Kunle\'s old gloves.', n: ['Dami, age 8', 'I drew it', 'I drew your car with all the wings. The man in the factory let me hold the torch. My teacher said it was too long for one page so she gave me two. I got a star. Can I come again when I\'m nine?'], fx: { love: 2 }, log: 'Dami sent a drawing of your car.', next: 'nine' },
      nine: { d: [70, 120], now: 'Dami asked if he can come back when he\'s nine.', m: ['Dami, age 9', 'I\'m nine now', 'I\'m nine now. You said maybe. I can still be quiet.', [['Come for a whole race', 'He had his own headset. He said "copy" eleven times.', { love: 6, fans: 1, energy: -2 }, null], ['Send him something for his birthday', 'He wrote back to say thank you, in joined-up writing.', { love: 2 }, null]]], days: 8, dflt: 1 },
      cap: { d: [8, 14], now: 'The cap is in the post.', n: ['Dami\'s father', 'The cap', 'He sleeps in it. We\'ve stopped arguing about it. Thank you for writing his name and not only yours.'], fx: { love: 1 }, log: 'Dami sleeps in the cap.' },
      none: { d: [7, 12], now: 'Nobody answered his letter.', m: ['Temi Alade, press officer', 'The boy with the crayons', 'An eight-year-old wrote to you and got our standard reply with the wrong name on it. His father\'s posted both of them. It\'s been seen two million times. What do you want to do?', [['Get me their phone number', 'You rang him after school. He asked if the car has a horn.', { love: 6, press: 2 }, null], ['Send a cap and an apology', 'The father posted that too. It was seen by a lot fewer people.', { love: -1 }, null], ['It\'ll pass', 'It did, after a week.', { love: -7, press: -3 }, null]]], days: 3, dflt: 2 }
    } },
  film: { n: 'Six weeks behind the scenes', who: 'The film crew', first: 'corridor', o: 'You let a film crew into the garage. You don\'t get to approve the edit.',
    s: {
      corridor: { d: [12, 18], now: 'There are cameras everywhere you go.', m: ['The film crew', 'About Tuesday', 'We\'ve got you in the corridor on Tuesday, after the phone call. You thought we\'d gone. It\'s the best thing we\'ve shot, and it isn\'t flattering. You can\'t approve the edit, but I didn\'t want you to find out at the screening.', [['Keep it in. It happened.', '"Thank you. Most people ask us to lose it."', { press: 4 }, 'honest'], ['I\'d really like you to lose it', '"I\'ll think about it." They kept it, and they kept you asking.', { press: -3 }, 'asked']]], days: 4, dflt: 1 },
      honest: { d: [14, 20], now: 'The film is being edited.', h: ['Grid Daily', 'The film everybody\'s watching', 'Six weeks with {last}, including the bad Tuesday. It\'s the bad Tuesday people are talking about, and they like you for it.', 'news'], big: 1, fx: { fans: 14, love: 10 }, log: 'The film came out, and people liked you for the bad day.' },
      asked: { d: [14, 20], now: 'The film is being edited.', h: ['Grid Daily', 'The film you won\'t enjoy', 'The scene people share is the one where {last} asks them not to use the scene.', 'news'], big: 1, fx: { fans: 11, love: -8, mate: -.3 }, log: 'The film came out, with the part you wanted cut.' }
    },
    press: (l, v, t) => t.end ? { f: 'self', q: ['I watched the film. Did it feel like you?', 'You come across as difficult in that film. Is that accurate?', 'Who did you watch it with?'], a: ['Most of it. I had to leave the room for about five minutes.', 'They were with us for six weeks. They saw what they saw.', 'They got my good side for once.', 'I haven\'t watched it.'] } : null },
  adaeze: { n: 'The chief engineer\'s offer', who: 'Adaeze Okoro', first: 'stay', o: { stay: 'Another team offered your chief engineer double. She stayed.', gone: 'Your chief engineer left for another team.' },
    s: {
      stay: { d: [22, 36], now: 'Adaeze turned down twice the money.', n: ['Adaeze Okoro, chief engineer', 'Since you asked me to stay', l => `I've been working on something at home in the evenings, and I think it's good.${l.L.build.length ? ' It\'ll take three days off what we\'re building now.' : ''} They rang me again last week, by the way. I let it ring.`], fx: { build: -3, team: 4 }, log: 'Adaeze stayed, and she\'s been working evenings.' },
      gone: { d: [20, 32], now: 'Adaeze is working for {t} now.', h: ['The Racing Ledger', '{t} bring a floor that looks familiar', 'Adaeze Okoro has been there for a month. Nobody at {team} would comment, and nobody looked surprised.', 'tech'], do: (l, v) => { for (const q of l.mates(v.ti)) l.c.drift[q] = Math.min(.02, (l.c.drift[q] || 0) + .0025); }, log: '{t} got quicker with Adaeze\'s ideas.', next: 'hi' },
      hi: { race: 1, d: [1, 3], now: 'You\'re racing against her ideas now.', n: ['Adaeze Okoro', 'No hard feelings, I hope', 'I saw you looking at our floor on the grid. You\'re allowed to look. I\'d have stayed for less than they paid me, you know. I just wanted somebody to fight for it.'], log: 'Adaeze told you what would have made her stay.' }
    },
    press: (l, v, t) => t.st === 'hi' || t.st === 'gone' ? { f: 'team', q: ['How much do you miss Adaeze Okoro?', 'Your old chief engineer is making {t} faster. Was it a mistake to let her go?', 'Is it true she\'d have stayed if you\'d asked properly?'], a: ['A lot. I should\'ve fought harder to keep her.', 'We wish her well. We\'ve got good people here too.', 'They\'ve bought last year\'s ideas.', 'That\'s between us and her.'] } : null },
  letter: { n: 'The drivers\' letter', who: 'The drivers\' group', first: 'signed', o: { signed: 'You put your name to a letter about the barriers at {pl}.', out: 'Eleven drivers signed a letter about the barriers. You didn\'t.' },
    s: {
      signed: { d: [5, 9], now: 'The governing body has the letter.', h: ['Paddock Wire', 'New barriers at {pl}', 'The drivers asked, and for once somebody answered quickly. The work finished at four this morning.', 'news'], fx: { love: 2, stew: 1 }, log: 'The barriers at {pl} were changed.' },
      out: { d: [3, 8], now: 'The others noticed.', s: ['mate', `w: Everybody signed it but you.
m: I know.
w: I'm not having a go. Bakare asked me why, and I didn't know what to tell him.`, [['I should\'ve signed it. I\'ll ring him.', `w: Ring him tonight. He goes to bed at nine, he's like a farmer.`, { mate: .4, rel: { BAK: .6 }, stew: -2 }, T.h, null], ['I don\'t think a letter was the way to do it.', `w: Okay. So what is?
m: I'd have gone and asked them myself.
w: Then go and ask them.`, { mate: .1 }, T.c, null], ['It\'s my name. I decide where it goes.', `w: Sure. I'll tell him that, then.`, { mate: -.4, rel: { BAK: -.4 } }, T.f, null]]], hold: 24, miss: 'cold', now2: 'The other drivers are asking {mate} why you didn\'t sign.' },
      cold: { now: '', h: ['Kerbside Radio', 'One name missing', 'The letter worked and the barriers were changed. {last} was the only driver in the top half who hadn\'t signed it.', 'quote'], fx: { love: -3, rel: { BAK: -.3, SOL: -.3 } }, log: 'The papers noticed your name was missing.' }
    } },
  unpaid: { n: 'The sponsor who didn\'t pay its workers', who: '{n}', first: 'thanks', o: { thanks: 'You ended the deal with {n} because its workers weren\'t being paid.', paid: 'You told {n} to pay its workers, and they did.', still: '{n} hasn\'t paid its workers since spring. You said you were shocked.' },
    s: {
      thanks: { d: [10, 18], now: 'The workers at {n} are still waiting.', n: ['The workers at {n}', 'From the gate', 'There were forty of us outside when the news came. They paid us for March on Tuesday, and for April on Friday. They haven\'t said why. We\'ve taken your name off the posters and put it on a different one.'], fx: { love: 4 }, log: 'The workers were paid after you ended the deal.' },
      paid: { d: [14, 22], now: '{n} has paid its workers.', n: ['The workers at {n}', 'Thank you', 'My son asked me why I was singing. I said the man with the car made a phone call. He wants to know which car.'], fx: { love: 2 }, log: 'One of the workers wrote to thank you.' },
      still: { d: [7, 11], now: 'The Racing Ledger is still on the story.', m: ['Temi Alade, press officer', 'The Ledger again', 'Part two runs tomorrow. Nobody at {n} has been paid, and they\'re printing what you said last time right next to it. "Shocked." They want to know if you\'re still shocked.', [['End the deal today', 'It was late, and everybody said so. It was still the right thing.', { love: 3, press: 2, money: -.8 }, null, (l, v) => { l.L.sponsors = l.L.sponsors.filter(s => s.n !== v.n); }], ['Say nothing', 'They printed the word on its own, in the middle of an empty page.', { love: -8, press: -5 }, null]]], days: 3, dflt: 1 }
    },
    press: (l, v, t) => ({ f: 'sport', q: ['Some of your sponsor\'s workers went months without pay. Did you know?', 'You took money from {n} while they weren\'t paying their own people. How do you feel about that?', 'How much did {n} pay you, exactly?'], a: ['No, I didn\'t. I should have asked before I signed, and now I do.', 'We look at every partner more carefully now.', 'Ask the chairman. I\'m not the one who didn\'t pay them.', 'I\'ve said what I had to say.'] }) },
  nights: { n: 'The night shift\'s hours', who: 'The night shift', at: 'factory', first: 'rest', o: { rest: 'The night shift was exhausted. You gave them a week off.', paid: 'The night shift was exhausted. You paid them double.' },
    s: {
      rest: { d: [6, 10], now: 'The factory is closed for the week.', w: ['factory', `w: I slept.
m: How long?
w: I don't know. It was Tuesday, and then it was Thursday.
m: Good.
w: My wife thought I'd died. She put a mirror under my nose.`], log: 'The night shift slept.' },
      paid: { d: [14, 20], now: 'The money helped. They\'re still tired.', m: ['Ify Nnamdi, night shift', 'The money was good', 'It paid for my mother\'s roof, so thank you. But we\'re still doing six nights. Sam put his lunch in the glue fridge yesterday and we only noticed because of the smell. Can we talk about the nights, and not the money?', [['Five nights from now on', 'Parts will take a little longer. Nobody complained, upstairs or down.', { team: 9, build: 3 }, null], ['After the next two races', '"Okay. I\'ve written down the date."', { team: -3 }, 'date']]], days: 5, dflt: 1 },
      date: { race: 2, d: [1, 3], now: 'You told Ify you\'d cut the hours in two races\' time.', m: ['Ify Nnamdi, night shift', 'It\'s the date', 'Two races, you said. It\'s today.', [['Five nights, from tonight', 'She sent a photograph of the new rota. There\'s a heart on the Sunday.', { team: 10, build: 3 }, null], ['I need a bit longer', 'She didn\'t write again. Two of them have asked for references.', { team: -14 }, null]]], days: 4, dflt: 1 }
    } },
  retire: { n: 'The retirement rumor', who: 'Your cousin', first: 'boss', o: 'Your cousin told a journalist you\'ll retire if you win the title. You let it run.',
    s: {
      boss: { d: [6, 11], now: 'People think you might be retiring.', m: ['{boss}', 'Are you retiring?', 'Two sponsors have rung me, and one of the mechanics asked if he should look for another job. I said I\'d ask you. Are you?', [['No. My cousin made a joke.', 'She sent one line to everybody in the building. You could hear the cheer from the car park.', { team: 5, spons: 3 }, 'clear'], ['I haven\'t decided', 'She didn\'t like it, but she said she\'d rather know.', { team: -7, spons: -5, fans: 4 }, 'open']]], days: 4, dflt: 0 },
      clear: { d: [1, 2], now: '', h: ['Grid Daily', '{last} isn\'t going anywhere', 'It started with a joke by a cousin at a wedding. The cousin has been told.', 'news'], fx: { love: 1 }, log: 'You told everybody it was a joke.' },
      open: { d: [25, 45], now: 'Nobody knows if this is your last season, and you haven\'t said.', m: ['Temi Alade, press officer', 'They need an answer', 'I\'ve kept them busy for a month with "no decision yet." Now they\'re asking your mother. Can I tell them something?', [['I\'m staying', 'Your mother said thank you before the press did.', { love: 5, team: 6, spons: 5, fam: 6 }, null], ['Tell them it\'s one year at a time', 'They wrote that you\'re tired. You are, a bit.', { fans: 1, love: -1 }, null]]], days: 5, dflt: 1 }
    },
    press: (l, v, t) => t.end ? null : ({ f: 'future', w: 3, q: ['If you win the title, will you stop?', 'Your own family says you\'re retiring. Are they wrong?', 'Is this a goodbye tour?'], a: ['No. I still get excited on a Thursday. When that stops, I\'ll tell you.', 'I\'m thinking about the next race. That\'s all.', 'You\'ll know I\'ve retired when I stop overtaking people.', 'Ask my cousin.'] }) },
  noor: { n: 'Noor\'s helmet', who: 'Noor Amin', first: 'wore', o: { wore: 'You\'re wearing a helmet that Noor Amin painted for you. It took her nine weeks.', sold: 'You auctioned Noor Amin\'s helmet for a hospital.' },
    s: {
      wore: { race: 1, d: [1, 2], now: 'You\'re wearing Noor\'s helmet at the next race.', n: ['Noor Amin', 'I watched with my whole class', l => { const e = last(l); return `${e && e.ok && e.p <= 3 ? 'You took it off on the podium and held it the right way round, so you could see the back. ' : e && e.ok ? 'You could see the back of it for about two seconds when you went past the camera. ' : 'I saw it when you climbed out. I\'m glad you climbed out. '}I've had eleven messages from people who want one. I don't know how to answer them. What do you charge for something like that?`; }], log: 'Noor watched the race with her class.', next: 'studio' },
      studio: { d: [40, 70], now: 'People are asking Noor for helmets.', n: ['Noor Amin', 'I\'ve got a room', 'It\'s above a bakery and it\'s very small. I\'ve done four helmets this month. I put yours in the window, the spare one you sent back. I\'ve started on next year\'s, if you\'ll have it.'], fx: { love: 4, fans: 1 }, log: 'Noor has her own studio now.' },
      sold: { d: [7, 14], now: 'The helmet is with the hospital.', n: ['Noor Amin', 'The auction', 'I won\'t lie, I wanted to see you wear it. But the hospital sent me a picture of the room they bought with it. There\'s a brass plate and it\'s got my name on. My mum\'s been to see it twice.'], fx: { love: 2 }, log: 'The hospital put Noor\'s name on the door.' }
    } },
  pupil: { n: 'The driver you helped', who: '{n}', by: 'a', first: 'help', o: { help: '{n} asked why they keep locking up. You told them everything.', busy: '{n} asked you for advice. You said you were busy.' },
    s: {
      help: { race: 2, d: [1, 2], now: '{n} is trying what you told them.', f: (l, v) => { const e = last(l), r = l.L.lastRows; return r && r.indexOf(v.a) > -1 && r.indexOf(v.a) < r.indexOf('YOU') ? 'passed' : 'works'; } },
      passed: { now: '', n: ['{n}', 'Sorry', 'I finished ahead of you with the thing you taught me. I don\'t really know what to say. Sorry? Thank you? I told my engineer where I got it, and he didn\'t believe me.'], fx: { love: 3 }, do: (l, v) => l.tie(v.a, 'YOU', .6), log: '{n} finished ahead of you using your advice.' },
      works: { now: '', n: ['{n}', 'It works', 'No lockups all weekend. I did what you said, I waited until I thought it was too late and then I waited a bit more. If you ever need something, you\'ve got my number.'], do: (l, v) => l.tie(v.a, 'YOU', .6), log: 'Your advice worked.' },
      busy: { race: 1, d: [1, 3], now: '{n} still doesn\'t know what they\'re doing wrong.', h: ['Kerbside Radio', '{n} on asking for help', '"I asked a couple of people on the grid. One was really good about it. One was busy." They didn\'t say who was busy. Everybody\'s guessing.', 'quote'], ab: (l, v) => [v.a], fx: { love: -2 }, log: '{n} told the radio that somebody was too busy to help.' }
    } },
  tax: { n: 'The company on the island', who: 'Your accountant', first: 'again', o: { again: 'A paper asked why your company is registered on an island. You left it there.', home: 'You moved your company home.' },
    s: {
      again: { d: [10, 18], now: 'The company is still on the island.', m: ['Your accountant', 'They\'ve found the address', 'They sent a reporter. It\'s a door above a fishing shop with three hundred company names on it, and yours is the fourth one down. The picture runs on Sunday. I can still move it home, but it\'ll cost more now.', l => [[own(l) ? 'Move it home, $1.0M' : 'Move it home', 'The story ran with one extra line at the end. It was the only kind line in it.', own(l) ? { money: -1, love: 2, press: 3 } : { purse: -.3, love: 2, press: 3 }, null], ['It\'s legal. Leave it.', 'People have started going there to take photographs of the door.', { love: -9, press: -4, spons: -4 }, null]]], days: 4, dflt: 1 },
      home: { d: [12, 20], now: 'The papers are being moved.', n: ['Your accountant', 'It\'s done', 'You\'re registered at home now. You\'ll pay a great deal more, and I got a very polite letter from the tax office. I\'ve been doing this for thirty years and I\'ve never had a polite one.'], fx: { love: 1 }, log: 'Your company is registered at home.' }
    } },
  book: { n: 'Your life in 280 pages', who: 'Your publisher', first: 'nine', o: 'You\'re writing the honest version of your life.',
    s: {
      nine: { d: [14, 24], now: 'You\'re writing in the evenings.', m: ['Your publisher', 'Chapter nine', (l, v) => `The lawyers are happy with it. I want to ask you about chapter nine, the one about ${v.w}. It's the best thing in the book. It's also going to end that friendship, if there is one. Do we keep it?`, [['Keep it. It\'s true.', 'It went to the printer that night.', {}, 'true'], ['Take the name out', 'Everybody will guess. But they won\'t be able to say you said it.', { press: -1 }, 'soft'], ['Cut the chapter', 'The book goes from eight to ten.', {}, 'soft']]], days: 6, dflt: 1, do: (l, v) => { v.a ||= l.pick(Object.keys(l.L.roster).filter(c => c !== l.mate)); v.w = l.full(v.a); } },
      true: { d: [20, 34], now: 'The book is at the printer.', h: ['Grid Daily', 'The chapter about {w}', 'It\'s eleven pages long and everybody\'s read it twice. {w} has been told about it, and bought a copy.', 'news'], big: 1, ab: (l, v) => ['YOU', v.a], fx: { fans: 9, love: 6, purse: .6 }, do: (l, v) => { l.tie(v.a, 'YOU', -1); l.recall(v.a, 'YOU', 'quote', -1); }, log: 'The book came out, with chapter nine in it.' },
      soft: { d: [20, 34], now: 'The book is at the printer.', h: ['Grid Daily', '{last}\'s book is out', 'A good read, with a hole in the middle. Everybody\'s asking what used to be between chapters eight and ten.', 'news'], big: 1, fx: { fans: 5, love: 3, purse: .4 }, log: 'The book came out without chapter nine.' }
    },
    press: (l, v, t) => t.end ? ({ f: 'rival', q: ['I\'ve read the book. Was it hard to write?', 'Did you show {w} the chapter before it was printed?', 'Has {w} spoken to you since?'], a: ['Harder than driving. I rewrote some of it six times.', 'It\'s my side of things. Other people will remember it differently.', 'Everything in it happened.', 'It\'s all in the book.'], about: v.a }) : null },
  dog: { n: 'Slipstream', who: 'The garage dog', at: 'factory', first: 'lunch', o: { lunch: 'You adopted the dog that wouldn\'t leave the garage. The crew named it Slipstream.', owner: 'You found the owner of the dog in the garage.' },
    s: {
      lunch: { d: [6, 12], now: 'Slipstream sleeps under the tool bench.', w: ['factory', `w: Your dog's eaten Sam's lunch.
m: Again?
w: That's three times. Sam's started bringing two lunches.
m: He's feeding the dog.
w: He says he isn't.`], log: 'Slipstream eats Sam\'s lunch.', next: 'photo' },
      photo: { d: [25, 45], now: 'Slipstream goes everywhere with the crew.', m: ['Track security', 'About the dog', 'There\'s a man at gate two with a photograph. Same ears, same patch on the back. He says she got out of his van in March. He isn\'t angry. He asked if she\'s been eating.', [['Take her out to him', 'She knew him before he\'d said anything. Sam carried her bowl out and then stood there holding it.', { love: 6, team: -3 }, 'visit'], ['Ask if she can stay for race weekends', 'He thought about it. He\'s a night driver, so it suits him. She has two homes now.', { love: 5, team: 5 }, null], ['Say you haven\'t seen her', 'He left the photograph with security, in case.', { love: -8, team: -4 }, 'guilt']]], days: 3, dflt: 0 },
      visit: { d: [20, 40], now: 'Slipstream has gone home.', n: ['Track security', 'Somebody to see you', 'The man with the dog is here again. He says she keeps trying to get into other people\'s garages. He wondered if the crew would like to see her. I\'ve let them in. I hope that\'s all right.'], fx: { team: 6, love: 2 }, log: 'Slipstream came back to visit.' },
      guilt: { d: [5, 10], now: 'The photograph is still at the gate.', w: ['factory', `w: Sam found the photograph. At the gate.
m: Did he.
w: He took her back himself. Last night, on the bus.
m: I should've done that.
w: Yeah. You should've.`], log: 'Sam took the dog back to its owner.' },
      owner: { d: [8, 14], now: 'The dog went home with the man from gate three.', n: ['Gate three', 'Thank you from both of us', 'She\'s sleeping with her head in my boot. I\'ve put a tag on her now with my number on it. And yours on the back, if you don\'t mind, because she\'ll come straight to you if she gets out again.'], fx: { love: 1 }, log: 'The dog\'s owner wrote to you.' }
    } },
  strike: { n: 'The gate staff', who: 'The gate staff', at: 'fans', first: 'won', o: { won: 'The gate staff went on strike for a fair wage. You stood with them.', coffee: 'The gate staff went on strike. You sent coffee.', past: 'The gate staff went on strike. You drove past.' },
    s: {
      won: { d: [4, 9], now: 'The gate staff are talking to the organizers.', h: ['Paddock Wire', 'Gate staff back at work', 'They got most of what they asked for. Their spokeswoman said it helped that the drivers were late.', 'news'], fx: { love: 2 }, log: 'The gate staff got their raise.' },
      coffee: { d: [4, 9], now: 'The strike is still on.', n: ['The gate staff', 'The coffee', 'Forty cups, and somebody had asked who takes sugar. We settled on Thursday. It isn\'t everything, but it\'s something. Next time come out and drink one with us.'], fx: { love: 1 }, log: 'The gate staff thanked you for the coffee.' },
      past: { d: [3, 7], now: 'You drove past them.', w: ['fans', l => `w: My cousin works that gate.
m: The one who was on strike?
w: She said you had your window up.
m: I did. I was late.
w: They all said that.`], log: 'Somebody\'s cousin saw you drive past.' }
    } },
  dev: { n: 'An hour with Dev', who: 'Dev Rao', first: 'again', o: 'You told Dev you\'d come on his show another time.',
    s: { again: { d: [28, 45], now: 'You owe Dev an hour.', m: ['Dev Rao, Kerbside Radio', 'Is it another time yet?', 'You said another time. I\'ve given it a month. I\'ve got the good microphones out. No script, and you can bring your own biscuits.', [['All right. Tuesday.', 'You talked for two hours. He cut it down to one and left in the part about the goat.', { fans: 4, love: 6, energy: -4 }, null], ['I\'m never going to do it, Dev', '"Thank you for being honest. I\'ll stop asking." He read the message out on the show.', { love: 1, press: 1 }, null]]], days: 6, dflt: 1 } } },
  loan: { n: 'The money you lent', who: 'An old friend', first: 'good', o: { good: 'You lent an old friend $200K to start a business.', bad: 'You lent an old friend $200K to start a business.', gift: 'You gave an old friend half of what he asked for.', no: 'An old friend asked you for money, and you said no.' },
    s: {
      good: { d: [45, 90], now: 'He hasn\'t said how the business is going.', n: ['An old friend', 'I told you', 'It worked. We\'ve got two shops now and I\'m tired all the time. Here\'s your money back, and the same again. I know people told you not to.'], fx: { purse: .4 }, log: 'The business worked. He paid you back twice over.' },
      bad: { d: [45, 80], now: 'He hasn\'t said how the business is going.', m: ['An old friend', 'I have to tell you something', 'It\'s gone. The business, and the money. I\'ve been trying to write this for three weeks. I\'ve got a job at the airport now, and I can send you five hundred a month. I worked it out. It\'ll take thirty-three years.', [['Forget the money. Come to a race.', 'He came. He didn\'t mention it, and then at the end he did.', { fam: 9, love: 1 }, null], ['Five hundred a month is fine', 'It arrives on the first, every month, with your name spelled right.', { fam: 2, purse: .01 }, null], ['I shouldn\'t have trusted you', 'He said you were right. You won\'t hear from him again.', { fam: -12 }, null]]], days: 8, dflt: 1 },
      gift: { d: [30, 55], now: 'He\'s using what you gave him.', n: ['An old friend', 'I didn\'t do the thing', 'I bought a van with it. Not the big idea, only a van. I do deliveries and I\'m home at four. I think you knew the big idea was bad. Thank you for not saying so.'], fx: { fam: 4 }, log: 'He bought a van with the money.' },
      no: { d: [30, 55], now: 'You haven\'t heard from him since.', m: ['An old friend', 'I was embarrassed', 'I didn\'t answer because I was embarrassed. It was a bad idea and I knew it, and I asked you because you had the money. I\'d rather have you than the money. Do you still like that place with the fish?', [['Friday. I\'m paying.', '"You\'re not paying." You both tried to pay.', { fam: 12, energy: 3 }, null], ['I\'m away a lot. Soon, though.', '"Sure. Soon."', { fam: -2 }, null]]], days: 7, dflt: 1 }
    } },
  mimi: { n: 'Your agent', who: '{n}', first: 'loyal', o: { loyal: 'Another agent tried to take you from {n}. You stayed.', left: 'You left {n} for a new agent, {b}.' },
    s: {
      loyal: { d: [10, 20], now: '{n} heard that you stayed.', n: ['{n}', 'Thank you for not ringing them', 'They told me they\'d rung you. People in this business enjoy telling you things like that. I\'ve been through your contract again and found something I missed the first time. It\'s in your account.'], fx: { purse: .12 }, log: '{n} found some money in your contract.' },
      left: { d: [16, 28], now: '{b} is working on your contract.', n: ['{b}', 'First bit of business', 'I went in this morning and came out with a raise. They weren\'t happy. They\'ll get over it. You may find the office a little quiet this week.'], fx: { purse: .3, team: -5 }, log: '{b} got you a raise, and the team noticed how.', next: 'old' },
      old: { d: [20, 40], now: 'You haven\'t heard from {n}.', n: ['{n}', 'I saw the numbers', 'Good for you. I mean that. I\'d never have asked for so much, which I suppose is the point. Watch the renewal clause, they always move it.'], log: '{n} wished you well.' }
    } },
  eng: { n: 'The voice on the radio', who: '{n}', first: 'left', o: { left: '{n}, your race engineer, has gone to {t}.', stay: '{n} had an offer from {t}, and stayed.' },
    s: {
      left: { race: 2, d: [1, 2], now: '{eng} is on your radio now.', n: ['{n}', 'I can still hear you', l => `I listened to your channel on Sunday. I shouldn't have. ${last(l)?.ok ? 'You still go quiet when you\'re about to try something.' : 'I knew it was broken before you said it.'} Tell {eng} to stop talking to you in the braking zones. You never liked that.`], fx: { trust: 5 }, log: '{n} gave your new engineer some advice.' },
      stay: { race: 2, d: [1, 3], now: '{n} stayed with you.', n: ['{n}', 'For what it\'s worth', 'They rang again after the race. I told them I\'d already had a reason to say no. They asked what it was and I said it was none of their business.'], fx: { trust: 6 }, log: '{n} turned {t} down a second time.' }
    } },
  track: { n: 'The track where you started', who: 'Coach Bassey', at: 'kids', first: 'bought', o: { bought: 'You bought the kart track where you learned to drive.', hold: 'The kart track where you learned to drive was closing. You spoke up, and the city put the hotel on hold.', lost: 'The kart track where you learned to drive is closing. You spoke up, and the hotel is going ahead.', bye: 'You went back to the kart track for one last lap before it closed.' },
    s: {
      bought: { d: [8, 15], now: 'The gate has your name on it now.', w: ['kids', `w: Coach cried when the sign went up.
m: Did he?
w: He said it was dust. There wasn't any dust. I was standing right next to him.`], log: 'Coach Bassey said it was dust.', next: 'open' },
      open: { d: [30, 50], now: 'Coach Bassey is fixing the track up.', n: ['Coach Bassey', 'Saturday', 'We had sixty-one children on Saturday. Nobody paid. One of them put it through the tire wall at your corner and got out laughing. I thought of you. I\'ve kept the hole.'], fx: { love: 5, fam: 4 }, log: 'Sixty-one children drove at your track.' },
      hold: { d: [20, 35], now: 'The city is deciding about the track.', h: ['Grid Daily', 'The kart track stays', 'Forty thousand signatures, and a hotel company that got tired of reading them. Coach Bassey opened the gate himself.', 'news'], fx: { love: 6, fam: 5 }, log: 'The kart track was saved.' },
      lost: { d: [12, 22], now: 'The hotel starts building this month.', n: ['Coach Bassey', 'They\'ve started', 'The machines came on Tuesday. They did the hairpin first. I stayed for that and then I went home. I\'ve got the number board from your first race. It\'s got your teeth marks in it. Do you want it?'], fx: { fam: 3 }, log: 'The track is gone. Coach Bassey kept your number board.' },
      bye: { d: [9, 16], now: 'The track closes this week.', n: ['Coach Bassey', 'The last day', 'I switched the lights off at nine and then switched them back on for a bit. Your lap was the last one. I\'ve written the time on the wall. They\'ll knock it down on Tuesday, but it\'s on there.'], fx: { fam: 4 }, log: 'Your lap was the last one at the old track.' }
    },
    press: (l, v, t) => t.v.st !== 'bye' ? ({ f: 'life', q: ['You stood up for the track where you started. What was it like there?', 'Every driver has a track like that. Why should the city keep yours?', 'How much did it cost you?'], a: ['Cold, mostly. The coach had one heater, and we took turns. It\'s where I learned everything.', 'It\'s the only place nearby where a kid can drive for free.', 'Less than it would\'ve cost to lose it.', 'It was something I wanted to do.'] }) : null },
  favor: { n: 'The setup sheets', who: '{b}', first: 'owed', o: 'Somebody offered you {t}\'s setup sheets, and you told their boss.',
    s: { owed: { d: [30, 60], now: '{b} at {t} knows what you did.', n: ['{b}, {t}', 'I owe you one', 'Somebody in my building has been talking to a reporter about your car. None of it\'s true, and it was going to run on Thursday. It isn\'t going to run now. I think that makes us even.'], fx: { press: 4, love: 1 }, do: l => { const s = l.L.sc.find(x => x.you && !x.end && !x.tr); if (s) s.ev = Math.max(0, s.ev - .3); }, log: '{b} returned the favor.' } } },
  minister: { n: 'Dinner with the minister', who: 'The race promoter', first: 'said', o: 'You said what you thought at the minister\'s dinner.',
    s: { said: { d: [9, 16], now: 'The hosts haven\'t been in touch.', n: ['A nurse from {pl}', 'You won\'t remember me', 'I was serving at that dinner. I do it for extra money. When you said it, nobody on our side of the room moved, and then in the kitchen everybody did. I wanted you to know about the kitchen.'], fx: { love: 2 }, log: 'Somebody who was serving at the dinner wrote to you.' } } },
  // ========== what you did about a rival ==========
  feud: { n: 'You and {n}', who: '{n}', by: 'a', first: 'call', o: { call: '{n} blamed you for {pl}. You rang them.', sorry: '{n} blamed you for {pl}. You apologized in public.', war: '{n} blamed you for {pl}. You hit back.', quiet: '{n} blamed you for {pl}. You said nothing.' },
    s: {
      call: { d: [5, 10], now: 'You and {n} have spoken about it.', h: [l => l.outlet(0).o, '{n}: "We\'ve talked"', '"I got a phone call. Not many people on this grid would do that. I\'ve said what I wanted to say, and it\'s finished."', 'quote'], ab: (l, v) => [v.a, 'YOU'], do: (l, v) => { l.tie(v.a, 'YOU', .5); }, fx: { love: 1 }, log: '{n} says it\'s finished.' },
      sorry: { d: [4, 8], now: '{n} has accepted your apology.', h: [l => l.outlet(0).o, '{n} accepts the apology', (l, v) => l.L.who[v.a].t.ego > .6 ? '"It took a few days, but it came. I\'ll take it."' : '"It can\'t be easy to say that in front of everybody. We\'re fine."', 'quote'], ab: (l, v) => [v.a, 'YOU'], do: (l, v) => { l.tie(v.a, 'YOU', .3); }, log: '{n} accepted your apology.' },
      war: { d: [6, 11], now: 'You and {n} are at war in the papers.', m: ['Temi Alade, press officer', 'They want you both in one room', 'The organizers would like you and {n} on the same stage on Thursday. Ten minutes, two chairs. {n} has already said yes. I can get you out of it if you want.', [['I\'ll go, and I\'ll shake hands', 'It lasted four minutes. {n} squeezed a bit too hard, and then laughed.', { love: 4, press: 3 }, null, (l, v) => { l.tie(v.a, 'YOU', 1.1); (l.L.feud[v.a] ||= {}).ok = 1; l.L.feud[v.a].d = l.L.day; }], ['I\'ll go, but I\'m not shaking hands', 'Everybody watched the hands. You\'re both selling a lot of tickets.', { fans: 4, press: 1 }, 'grid', (l, v) => l.tie(v.a, 'YOU', -.4)], ['Get me out of it', '{n} sat next to an empty chair and was very polite about it.', { love: -4, press: -3 }, null, (l, v) => l.tie(v.a, 'YOU', -.3)]]], days: 4, dflt: 2 },
      grid: { race: 1, d: [1, 3], now: 'The next race will be interesting.', f: (l, v) => { const r = l.L.lastRows || [], e = last(l), a = r.indexOf(v.a), b = r.indexOf('YOU'); v.up = a > b ? 'you' : 'them'; return (e?.foe || []).includes(v.a) ? 'again' : 'clean'; } },
      clean: { now: '', h: [l => l.outlet(0).o, (l, v) => v.up === 'you' ? '{last} ahead of {n}, and no contact' : '{n} ahead of {last}, and no contact', 'After a week of talk, they gave each other exactly enough room. Neither of them wanted to discuss it.', 'race'], ab: (l, v) => [v.a, 'YOU'], do: (l, v) => { l.tie(v.a, 'YOU', .6); (l.L.feud[v.a] ||= {}).ok = 1; l.L.feud[v.a].d = l.L.day; }, log: 'You raced {n} without touching, and it cooled down.' },
      again: { now: '', h: [l => l.outlet(1).o, '{last} and {n} touch again', 'A week of talking, and then this. Both teams have been called in.', 'scandal'], big: 1, ab: (l, v) => [v.a, 'YOU'], fx: { stew: -6, fans: 3 }, log: 'You and {n} touched again.' },
      quiet: { d: [7, 13], now: '{n} is still waiting for you to say something.', f: (l, v) => l.r() < .5 ? 'fade' : 'still' },
      fade: { now: '', w: ['mate', (l, v) => `w: ${v.n.split(' ')[0]}'s stopped talking about you.
m: Has something happened?
w: No. I think they got bored.`], log: '{n} stopped talking about it.', hold: 20 },
      still: { now: '', h: [l => l.outlet().o, '{n} still waiting to hear from {last}', '"I said my piece. I thought I might get a call. I haven\'t had a call."', 'quote'], ab: (l, v) => [v.a, 'YOU'], fx: { love: -1 }, do: (l, v) => l.tie(v.a, 'YOU', -.3), log: '{n} says you never rang.' }
    },
    press: (l, v, t) => t.v.st === 'call' || t.v.st === 'sorry' ? null : t.end ? null : ({ f: 'rival', w: 3.2, about: v.a, q: ['You and {n} aren\'t speaking. Would you like to?', '{n} says you turned in at {pl}. You said otherwise. Who\'s telling the truth?', 'If {n} walked in now, what would happen?'], a: ['I\'d like to, yes. I\'ve left it too long.', 'We both think we\'re right. That happens.', '{n} can have that corner when I\'m finished with it.', 'Nothing would happen.'] }) },
  // ========== after the papers have finished with you ==========
  cleared: { n: 'The story about you', who: '{j}', first: 'sorry', o: 'You were cleared of {what}.',
    s: { sorry: { d: [4, 8], now: 'The paper hasn\'t said sorry.', n: ['{j}, {o}', 'Page two', 'We got it wrong, and it says so on page two. I know page two isn\'t page one. I wrote the first story, so I asked to write the second one as well. If you\'d like to shout at me, I\'m in the media center until six.'], fx: { press: 5 }, log: '{j} printed a correction.' } } },
  proved: { n: 'The story about you', who: '{boss}', first: 'room', o: 'You were found responsible for {what}.',
    s: {
      room: { d: [3, 6], now: 'Everybody at the team has read it.', m: ['{boss}', 'They\'re waiting downstairs', (l, v) => `Two hundred people work here and they all read it on their phones this morning.${v.lied ? ' Most of them had been telling their families it wasn\'t true.' : ''} I can send an email. Or you can go down there. I know which one I\'d do.`, [['Go down and talk to them', 'You stood on a pallet. Nobody clapped. Three people came up afterward and shook your hand.', { team: 11, energy: -5 }, 'later'], ['Send the email', 'It was a good email. Somebody printed it out and corrected the grammar.', { team: -6 }, null]]], days: 3, dflt: 1 },
      later: { d: [18, 30], now: 'You told the whole factory to their faces.', w: ['factory', `w: Nobody talks about that thing anymore, you know. The thing in the papers.
m: No?
w: They talk about you standing on that pallet. Sam says it nearly tipped over.`], log: 'The factory remembers that you came down.' }
    },
    press: (l, v, t) => t.end ? null : ({ f: 'trouble', w: 3, q: ['It\'s been a hard few weeks. What have you learned from it?', 'You were found responsible. Why should the fans trust you?', 'Have you lost friends over this?'], a: ['That it\'s worse when you wait. I should\'ve said it on the first day.', 'We\'ve dealt with it inside the team, and we\'re moving on.', 'I\'ve paid for it. Ask me something new.', 'I\'ve said all I\'m going to say about it.'] }) },
  hurt: { n: 'Your injury', who: 'The circuit doctor', first: 'visit', o: { visit: 'You were hurt, and {n} drove your car.', through: 'You were hurt, and you raced anyway.' },
    s: {
      visit: { d: [3, 7], now: 'You\'re resting. {n} has your car.', m: ['{n}', 'It\'s your car', 'I keep thinking I should give you something for it. I\'ve moved the pedals and I\'ve put them back every night. Is there anything I should know about it that isn\'t in the notes?', [['It moves around under braking. Trust it.', 'They wrote it on their glove.', { team: 5, love: 2 }, 'back'], ['Everything\'s in the notes', '"Okay. Thank you. Get well."', {}, 'back'], ['Don\'t get comfortable', '"No. I won\'t."', { team: -3, fans: 1 }, 'back']]], days: 4, dflt: 1 },
      back: { d: [2, 6], need: l => !l.L.sit, now: 'You\'re waiting for the doctor to clear you.', n: ['The circuit doctor', 'You can drive', l => `Everything's healed. I'd tell you to take it gently, but I've said that to forty drivers. ${l.L.reserve.n.split(' ')[0]} left a note in the cockpit. I didn't read it. It's a very short note.`], fx: { energy: 8 }, log: 'You were cleared to race again.' },
      through: { race: 1, d: [1, 2], now: 'You\'re racing with an injury.', n: ['The circuit doctor', 'I watched the onboard', 'I watched your hands for the last ten laps. You were steering with your shoulders. You\'ll say it was fine. Come and see me on Monday, and bring the honest version.'], log: 'The doctor could see you were hurting.' }
    } }
};

// ---------- which choice opens what ----------
export const FROM_FLAG = {
  kunle: ['kunle', 'ask', { how: '' }], kgo: ['kunle', 'ask', { how: 'go' }], kstay: ['kunle', 'ask', { how: 'stay' }], gone: ['away', 'settle'], lamps: ['lamps', 'up'], grace: ['grace', 'ask'], dark: ['grace', 'dark', {}],
  marit: ['marit', 'laps'], pass: ['marit', 'pass'], job: ['simi', 'form'], flag: ['remi', 'card'], fence: ['remi', 'card'], back: ['remi', 'card'],
  golf: ['golf', 'sunday'], golfwin: ['golf', 'win'], nogolf: ['golf', 'cold'], seat: ['ride', 'after'], winone: ['pencil', 'wait'],
  pact: ['pact', 'wait'], race: ['pact', 'race'], crown: ['pact', 'crown'], bravo: ['ade', 'hall'], teach: ['teach', 'rang'], ninth: ['ninth', 'trip'],
  taxi: ['taxi', 'advert'], newtaxi: ['taxi', 'look'], box: ['box', 'note'], yard: ['yard', 'open'], come: ['ticket', 'race'],
  school: l => ['exams', 'sit', { kid: l.cast('kids').full }], kart: l => ['exams', 'skip', { kid: l.cast('kids').full }]
};
const F = l => ({ a: l, n: '' });
export const FROM_MAIL = {
  xchild: [['dami', 'came'], ['dami', 'cap'], ['dami', 'none']], xfilm: [['film', 'corridor']],
  xpoach: (l, d, i) => ['adaeze', d.out === 'gone' ? 'gone' : 'stay', { t: l.tname(d.t), ti: d.t }],
  xfirst: (l, d, i) => [['parts', 'gave', { a: l.mate }], null, ['parts', 'kept', { a: l.mate }]][i],
  xboycott: (l, d, i) => ['letter', i < 2 ? 'signed' : 'out', { pl: d.pl || l.place() }], xhost: (l, d, i) => i === 1 ? ['minister', 'said', { pl: d.pl || l.place() }] : null,
  xboss: (l, d, i) => ['unpaid', i === 0 ? 'thanks' : i === 1 ? d.out === 'paid' ? 'paid' : 'thanks' : 'still', { n: d.n }],
  xshift: [['nights', 'rest'], ['nights', 'paid']], xtatt: [null, ['retire', 'boss'], ['retire', 'boss']], xhelmet: [['noor', 'wore'], ['noor', 'sold']],
  xrookie: (l, d, i) => i === 1 ? null : ['pupil', i ? 'busy' : 'help', { a: d.a, n: l.full(d.a) }], xtax: [['tax', 'home'], ['tax', 'again'], ['tax', 'again']], xghost: [['book', 'nine']],
  xdog: [['dog', 'lunch'], ['dog', 'owner']], xstrike: [['strike', 'won'], ['strike', 'coffee'], ['strike', 'past']], xpodcast: [null, null, ['dev', 'again']],
  xwedding: [['sister', 'photos'], ['sister', 'video'], ['sister', 'hurt']], xmother: [['mum', 'in'], ['mum', 'ten'], ['mum', 'stand']],
  xloan: (l, d, i) => ['loan', i === 0 ? d.out === 'good' ? 'good' : 'bad' : i === 1 ? 'gift' : 'no'], xagent: (l, d, i) => ['mimi', i ? 'loyal' : 'left', { n: i ? l.L.agent.n : d.was || 'Mimi Laurent', b: l.L.agent.n }],
  xengjob: (l, d, i) => ['eng', d.out === 'left' ? 'left' : 'stay', { n: d.was || l.L.engi.n, t: l.tname(d.t) }], xcoach: (l, d, i) => { const s = i === 0 ? d.out === 'bought' ? 'bought' : 'bye' : i === 1 ? d.out === 'hold' ? 'hold' : 'lost' : 'bye'; return ['track', s, { st: s }]; },
  xspy: (l, d, i) => i === 1 ? ['favor', 'owed', { t: l.tname(d.t), b: l.boss(d.t) }] : null,
  clash: (l, d, i) => { const s = ['call', 'sorry', 'war', 'quiet'][i]; (l.L.feud ||= {})[d.a] = { n: (l.L.feud[d.a]?.n || 0) + 1, d: l.L.day, did: i, pl: d.pl, ok: i < 2 && d.out !== 'leak' ? 1 : 0 }; return d.out === 'leak' ? null : ['feud', s, { a: d.a, n: l.full(d.a), pl: d.pl, st: s }]; },
  doctor: (l, d, i) => d.bad ? l.L.sit ? ['hurt', 'visit', { n: l.L.reserve.n }] : i === 1 ? ['hurt', 'through', { n: l.L.reserve.n }] : null : null
};

// ---------- what everybody has heard about ----------
// one short exchange each, the next time you turn up after it happened
const ev = (sim, factory, fans, sponsors, mate, train, home, kids) => ({ sim, factory, fans, sponsors, mate, train, home, kids });
export const EVENTS = {
  scandal: ev(`w: I don't read the papers.
m: But somebody told you.
w: Somebody told me. We don't have to talk about it in here.`, `w: There was a man at the gate this morning asking about you. With a notebook.
m: What did you tell him?
w: That I'd never heard of you. He had a picture of us both in his hand.`, `w: Is it true? What they're saying?
m: It's complicated.
w: I've got a whole queue of people here and they're going to ask me, so make it less complicated.`, `w: My phone's been busy.
m: I know. I'm sorry, Victor.
w: I'd like to order first and then hear it from you. In that order, if you don't mind.`, `w: They asked me about you. Three times, in the lift.
m: What did you say?
w: I got out. It was the wrong floor. I took the stairs.`, `w: You've not slept.
m: There's a story in the papers.
w: I know. Get on. You can't read while you're running.`, `w: Mrs. Bello had it on her phone and she wanted to show me. I said I've got my own phone.
m: Did you read it?
w: I read it. Are you eating?`, `w: Somebody at school said something about you.
m: What did they say?
w: It doesn't matter. I said something back.`),
  cleared: ev(`w: So it wasn't true.
m: No.
w: I know. I checked the logs the first day. You were in here with me.`, `w: They cleared you! It was on the radio.
m: Did everybody hear it?
w: We turned the machines off to listen.`, `w: I told them! I told every one of them!
m: Thank you for sticking up for me.
w: I had an argument with a man in a bakery!`, `w: The board has asked me to pass on how pleased they are.
m: Were they worried?
w: Two of them had started a draft of something. They've thrown it away.`, `w: Cleared, then.
m: You never asked me if I did it.
w: I figured if you had, you'd have been a lot quieter.`, `w: Your shoulders are down.
m: They cleared me.
w: I can tell. Don't stop there. Lower.`, `w: I've put it on the fridge. "Cleared." I cut out the big word.
d: It was on page two.
w: I've still put it on the fridge.`, `w: My mum read it out to me. The bit where they say you didn't do it.
m: That's nice of her.
w: She read it twice. Louder the second time.`),
  proved: ev(`w: Do you want to talk about it or do you want to drive?
m: Drive.
w: Good. I've set up something difficult.`, `w: People are upset. I'm not going to tell you they're not.
m: They should be.
w: Okay. As long as you know. Pass me the small one.`, `w: I defended you, you know.
m: I know you did. I'm sorry.
w: I'll defend you again. But next time tell me first, so I know what I'm defending.`, `w: I've had to have some difficult conversations.
m: I'm sorry, Victor.
w: You could say that to them. I think it would help more than my version does.`, `w: You could've told me.
m: I didn't want you to have to lie about it.
w: That's worse, somehow. That's actually quite decent. Don't do it again.`, `w: You did it?
m: Yeah.
w: Okay. Twenty minutes, and then it's yesterday.`, `w: Is it finished now?
m: I think so.
d: Did you tell them the truth?
m: In the end.
d: Next time start with the end.`, `w: Is it okay if I don't say anything about it?
m: It's fine.
w: Okay. I can do a handstand now.`),
  out: ev(`w: You shouldn't be here. You're meant to be resting.
m: I'm only watching.
w: Then sit there and don't touch the wheel. I'll drive badly and you can tell me why.`, `w: How's the body?
m: Slow.
w: Sit. Not that one, that one's wet. We've got your spare wheel here. We keep finding people holding it.`, `w: You're walking! Let me see you walk.
m: I'm fine. I'll be back soon.
w: I didn't like it. That other helmet in your car. I didn't like it at all.`, `w: Don't get up. Should you even be out?
m: The doctor said lunch was allowed.
w: Did he? What a sensible man.`, `w: It's weird in there without you.
m: You've got more room.
w: I know. I keep putting my stuff on your side and then moving it back.`, `w: No weights. No running.
m: So why am I here?
w: Breathing. In for four. You think you know how. You don't.`, `w: Give me your jacket. Don't lift your arm like that, I saw that.
m: It's getting better, Mum.
w: You're sleeping downstairs tonight. Your father's carried the mattress.`, `w: Does it hurt when you laugh?
m: A bit.
w: Okay. I won't be funny, then. It'll be hard.`),
  banned: ev(`w: Twelve points. I made a chart.
m: I don't want to see the chart.
w: Nine of them are from braking too late. It's a good chart.`, `w: So we've got a car and no driver.
m: I'm sorry. It's only one race.
w: It's one race for you. We still built it.`, `w: Banned! For what? For racing!
m: I had too many points.
w: Then they should've given you fewer!`, `w: I had a seat booked for Sunday. I suppose I'll be looking at somebody else.
m: I'm sorry about that.
w: I'll still wave. I'll just feel silly.`, `w: So who do I race on Sunday?
m: Everybody else.
w: It's not the same. Nobody else swears at me on the radio.`, `w: You've got a Sunday off.
m: I didn't want one.
w: I know. Seven o'clock. We'll use it.`, `d: A driver should have a clean license.
m: I know, Dad.
d: Thirty years. Not one point.
w: He hit a goat.
d: The goat was at fault.`, `w: Can you get banned in karts as well?
m: Yes.
w: How many points have I got?`),
  leaving: ev(`w: So. New colors next year.
m: You saw it.
w: Everybody saw it. I'll give you your files on a stick. I'm probably not supposed to.`, `w: You're going, then.
m: At the end of the year.
w: You could've come down and told us. We had to hear it from the man who brings the sandwiches.`, `w: I bought three of these shirts. Three!
m: I'll still be on the same track.
w: In another color! I'll have to sit with other people!`, `w: I'd have liked to hear it from you, I think. Over lunch.
m: I should've told you.
w: Yes. Well. We've still got the rest of the season, and I've still got a reservation.`, `w: You're leaving me with them.
m: You'll be all right.
w: I know I'll be all right. I just don't know who's going to eat the other half of the orange.`, `w: New team's got a gym?
m: I think so.
w: I'm coming with you. It's in my contract. I checked.`, `w: Is it better money?
m: It's a better car, Mum.
d: Is it?
m: I think so.
d: Hm. Watch how they treat the man who sweeps the floor. That'll tell you.`, `w: Are you still going to come here? When you're at the other team?
m: Of course I am.
w: Okay. I told everyone you would. I just wanted to check.`)
};
// a line from this morning's news never sounds like the first time somebody heard it, so these run out after two weeks
export const _ = [same, F, pts];
