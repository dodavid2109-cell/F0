// What people say. Lines are picked by who is speaking (hot, dry, plain or cool) and filled in with what really happened.
// {who} the other person, {me} the speaker, {place} where it happened, {team} a team, {why} the reason from memory
export const QUOTES = {
  blame: {
    hot: ['"{who} drives like the rest of us are parked. I have not forgotten {place}."', '"Ask {who} what the mirrors are for. {place} was a disgrace."', '"I am done being polite about {who}. {why}, and nobody did anything."', '"Next time {who} tries that, we both go home on a truck."', '"{place} was not racing. It was {who} hoping I would blink."'],
    dry: ['"{who} has a very creative idea of where the track goes. See {place}."', '"I sent {who} a map after {place}. Still waiting for a reply."', '"I would discuss {place} with {who}, but I doubt we watched the same race."', '"Lovely driver, {who}. Terrible neighbor."'],
    plain: ['"I think {who} got it wrong at {place}. I told the stewards the same thing."', '"{why}. I would like {who} to say it was a mistake, and then we can move on."', '"It cost me points at {place}. That is a fact, and {who} knows it."', '"I leave room for people. At {place}, {who} did not."'],
    cool: ['"{who} made a choice at {place}. I will remember it."', '"I have seen the footage. I do not need to add anything about {who}."', '"There are twenty two of us. Most of them know how to share a corner."', '"We will see {who} again. It is a long season."']
  },
  praise: {
    hot: ['"{who} raced me hard at {place} and I loved every second."', '"Finally, somebody with some courage. Respect to {who}."', '"If everyone raced like {who}, I would do this for free."'],
    dry: ['"{who} was quick at {place}. Annoyingly quick."', '"I looked for something to complain about with {who}. Nothing. Very disappointing."', '"{who} gave me exactly one car width. I measured it."'],
    plain: ['"{who} drove a very good race at {place}. Credit where it is due."', '"I trust {who} wheel to wheel. I cannot say that about everyone."', '"That was fair and fast from {who}. That is how it should be."'],
    cool: ['"{who} is doing good work. People should pay more attention."', '"Clean, precise. I have time for {who}."', '"I noticed {who} at {place}. Others should have too."']
  },
  peace: {
    hot: ['"We shouted at each other for ten minutes and then ordered food. {who} and I are fine."', '"I said things. {who} said worse things. It is finished."'],
    dry: ['"{who} and I have agreed to disagree about physics."', '"We shook hands. Neither of us checked for our watches."'],
    plain: ['"{who} called me. We talked it through and it is behind us."', '"I was part of the problem at {place}. {who} and I sorted it out."'],
    cool: ['"It is dealt with. Next question."', '"{who} and I understand each other now."']
  },
  boast: {
    hot: ['"Everyone keeps asking who can stop us. Tell me when you find them."', '"I want this title so badly I dream in lap times."', '"The others should be worried. I would be."'],
    dry: ['"I hear we are favorites. I also hear it will be sunny. We will see."', '"I try to stay humble. The timing screen makes it difficult."'],
    plain: ['"The car is good, the team is good, and I am driving well. It is a nice place to be."', '"We found something in the last week. I think you will see it on Sunday."'],
    cool: ['"We are where we expected to be."', '"I look at our numbers and I sleep well."']
  },
  slump: {
    hot: ['"I am sick of finishing nowhere. Something has to change, and soon."', '"Do not tell me to be patient. I have been patient since {place}."'],
    dry: ['"We have found several new ways to be slow. The team is very inventive."', '"On the bright side, I have seen a lot of the back of the grid."'],
    plain: ['"We are not quick enough and I am part of that."', '"It has been a hard run. I still believe in the people around me."'],
    cool: ['"Results are results. We know what they say."', '"I would rather not discuss it until it is fixed."']
  },
  leave: {
    hot: ['"I gave {team} everything. It is time for people who want to win as much as I do."', '"No speeches. I am going, and I am going to be faster."'],
    dry: ['"I am changing teams. The new overalls are apparently slimming."', '"{team} and I are seeing other people."'],
    plain: ['"Leaving {team} was the hardest call I have made. I am grateful, and I am ready."', '"I will race for {team} as hard as I can until the last lap of the year."'],
    cool: ['"The decision was made some time ago."', '"It is the right move. That is all."']
  },
  deny: {
    hot: ['"Total rubbish. Whoever wrote it should be ashamed."', '"Show me the proof or stop talking."'],
    dry: ['"A wonderful story. I look forward to the film."', '"I also read that I am six feet tall. Do not believe everything."'],
    plain: ['"It is not true. I do not know what else to say."', '"We have nothing to hide, and we have told them so."'],
    cool: ['"No."', '"We do not comment on fiction."']
  },
  admit: {
    hot: ['"Fine. It happened. I was angry and I would probably do it again."', '"Yes, it is true. Now you all have your headline."'],
    dry: ['"I could deny it, but the photographs are quite good."', '"Guilty. I will be writing it out a hundred times."'],
    plain: ['"It is true and I am sorry. We should have been better than that."', '"We got it wrong. I would sooner say it now than have you find out later."'],
    cool: ['"It is accurate. We have taken steps."', '"Yes. We will accept whatever they decide."']
  }
};
export const OUTLETS = [{ id: 'wire', o: 'Paddock Wire', j: 'Henrik Aas', bias: 0, gossip: .25, sharp: .5 }, { id: 'post', o: 'The Apex Post', j: 'Camille Roux', bias: -.15, gossip: .75, sharp: .8 }, { id: 'daily', o: 'Grid Daily', j: 'Bisi Adeyemi', bias: .2, gossip: .35, sharp: .55 }, { id: 'radio', o: 'Kerbside Radio', j: 'Dev Rao', bias: .05, gossip: .5, sharp: .3 }, { id: 'ledger', o: 'The Racing Ledger', j: 'Marta Lindqvist', bias: -.05, gossip: .1, sharp: .95 }];
export const BOSSES = [['Halima Danjuma', 'NG'], ['Sverre Lund', 'NO'], ['Lucía Barragán', 'MX'], ['Haruto Senda', 'JP'], ['Esi Boateng', 'GH'], ['Étienne Vasseur-Blanc', 'FR'], ['Radek Hrubý', 'CZ'], ['Chidi Okonkwo', 'NG'], ['Rami Khoury', 'LB'], ['Philippa Crane', 'GB'], ['Ngozi Bello', 'NG']];
// what people might be accused of: {t} the team, {n} the driver, {r} another team
export const CLAIMS = {
  flex: { who: 'team', what: 'a wing that bends further than the rules allow', h: ['{t} wing under the microscope', 'Rivals want a closer look at {t}', 'Slow motion footage raises questions for {t}'], court: 'The inspectors', cost: 'tech' },
  cost: { who: 'team', what: 'spending past the budget limit', h: ['Questions over {t} spending', 'Do the numbers at {t} add up?', '{t} accounts draw attention'], court: 'The auditors', cost: 'money' },
  data: { who: 'team', what: 'holding setup files that belong to {r}', h: ['{r} files said to be inside {t}', 'Did {t} read somebody else\'s homework?'], court: 'The governing body', cost: 'tech' },
  test: { who: 'team', what: 'a secret test run at an empty circuit', h: ['A car, an empty track and {t}', 'Locals heard engines. {t} heard nothing'], court: 'The stewards', cost: 'tech' },
  crew: { who: 'team', what: 'garage staff waiting months for their bonuses', h: ['{t} crew still waiting to be paid', 'Unhappy garage at {t}'], court: 'The labor board', cost: 'crew' },
  radio: { who: 'driver', what: 'a radio clip of {n} tearing into the team', h: ['The {n} tape', 'What {n} really said about {t}', '"Useless." {n} caught on the radio'], court: 'The team bosses', cost: 'crew' },
  talks: { who: 'driver', what: 'secret talks between {n} and {r}', h: ['{n} seen at the {r} motorhome', 'Is {n} on the way to {r}?', 'A dinner, two contracts and {n}'], court: 'The contracts board', cost: 'crew' },
  order: { who: 'driver', what: '{n} ignoring a direct team order', h: ['{n} told to move over, and did not', 'Who runs {t}? {n}, it seems'], court: 'The team bosses', cost: 'crew' }
};
export const NAMES = [['Emeka', 'Obi', 'NG', 0], ['Tomi', 'Balogun', 'NG', 1], ['Sefa', 'Mensah', 'GH', 0], ['Wanjiru', 'Kamau', 'KE', 1], ['Thabo', 'Nkosi', 'ZA', 0], ['Yara', 'Fonseca', 'BR', 1], ['Nico', 'Brandt', 'DE', 0], ['Elif', 'Kaya', 'TR', 1], ['Hugo', 'Lindgren', 'SE', 0], ['Mina', 'Seo', 'KR', 1], ['Arjun', 'Pillai', 'IN', 0], ['Freya', 'Holm', 'DK', 1], ['Luca', 'Ferrante', 'IT', 0], ['Inés', 'Cabrera', 'ES', 1], ['Owen', 'Tait', 'NZ', 0], ['Aline', 'Dubois', 'BE', 1], ['Karim', 'Tazi', 'MA', 0], ['Rosa', 'Medina', 'CO', 1], ['Jonah', 'Whitlock', 'US', 0], ['Mei', 'Tanaka', 'JP', 1], ['Pavel', 'Marek', 'CZ', 0], ['Amara', 'Diop', 'SN', 1], ['Declan', 'Moore', 'IE', 0], ['Sofía', 'Rivas', 'AR', 1]];
export const FACTS = ['won the junior title with two races to spare', 'learned to race on a borrowed kart', 'was sleeping in a van between races two years ago', 'studies circuit maps the way others read novels', 'walked away from a medical degree to do this', 'has a grandmother who still calls after every session', 'broke the simulator record in the first week'], NOTES = ['fearless so far', 'quick, and a little wild', 'older than the birth certificate suggests', 'hungry for everything', 'very calm for a first year'];
export const FANS = ['kerbqueen', 'boxboxben', 'turn9tola', 'gravel_trap', 'undercut_uche', 'dirtyairdan', 'slicksinrain', 'mama_apex', 'p11again', 'rearwingrita', 'lightsoutlami', 'deltamode', 'tirewhisperer', 'chicane_chi', 'fuel_saving_fred', 'parcfermepat'];
export const POSTS = {
  win: ['I am not crying, you are crying', '{me} just did THAT at {place}', 'woke up my whole building, zero regrets', 'put {me} in a museum', 'replaying the last lap until my phone dies'],
  good: ['quietly brilliant from {me} today', 'P{pos} in that car? take a bow', 'points are points and I love points', '{me} was all over it at {place}'],
  bad: ['we go again. I say this every week', 'my week is ruined and it is Sunday night', 'P{pos}. I would like to speak to the manager', 'someone check on the {t} pit wall'],
  crash: ['{me} and {who} need to be put in separate rooms', 'watched it eight times and I still blame {who}', 'that was {me}\'s fault and I say that as a fan', 'the stewards had ONE job'],
  scandal: ['so are we going to talk about it or', 'I do not believe a word of it', 'I believe every word of it', 'deleting my {t} posts just in case', 'popcorn is ready'],
  quiet: ['is it race week yet', 'watching old onboards on a {day} like a normal person', 'day {n} without racing. I have started timing the kettle', '{me} should start a cooking show']
};
