// What people say. Lines are picked by who is speaking (hot, dry, plain or cool) and filled in with what really happened.
// {who} the other person, {me} the speaker, {place} where it happened, {team} a team, {why} the reason from memory
export const QUOTES = {
  blame: {
    hot: ["\"{who} didn't leave me any room at {place}. I'm still angry about it.\"", "\"What {who} did at {place} was a disgrace, and there was no penalty.\"", "\"{why}, and nobody did anything about it. I've had enough of {who}.\"", "\"If {who} does that again, I'm not backing out of it.\"", "\"{who} never even looked. What happened at {place} wasn't racing.\""],
    dry: ["\"I don't think {who} knew I was there at {place}. I was hard to miss.\"", "\"{who} says there was room at {place}. I've seen the damage, so I disagree.\"", "\"I'd talk to {who} about {place}, but I don't think we saw the same race.\"", "\"I like {who}. I just wouldn't park next to {who}.\""],
    plain: ["\"I think {who} got it wrong at {place}. I told the stewards the same thing.\"", "\"{why}. I'd like {who} to say it was a mistake, and then we can move on.\"", "\"It cost me points at {place}, and {who} knows it.\"", "\"I left room at {place}. {who} didn't.\""],
    cool: ["\"I won't forget {place}. {who} knows why.\"", "\"I've seen the footage. I don't need to say anything about {who}.\"", "\"Most people on this grid know how to share a corner. {who} doesn't.\"", "\"It's a long season. I'll see {who} again.\""]
  },
  praise: {
    hot: ["\"{who} raced me hard at {place} and I loved it.\"", "\"Respect to {who}. That was proper racing.\"", "\"I wish everybody raced the way {who} does.\""],
    dry: ["\"{who} was quick at {place}. Too quick for my liking.\"", "\"I tried to find something to complain about with {who}. There wasn't anything.\"", "\"{who} left me exactly one car width. Not a centimeter more.\""],
    plain: ["\"{who} drove a very good race at {place}.\"", "\"I trust {who} side by side. I can't say that about everyone.\"", "\"That was hard and fair from {who}. That's how it should be.\""],
    cool: ["\"{who} is driving well. People should pay more attention.\"", "\"Clean and precise. I like racing {who}.\"", "\"{who} did a good job at {place}.\""]
  },
  peace: {
    hot: ["\"We shouted at each other for ten minutes, and then we got some food. {who} and I are fine.\"", "\"We both said things we shouldn't have. It's finished now.\""],
    dry: ["\"{who} and I still don't agree about it. We've agreed to stop talking about it.\"", "\"We shook hands. We might even race each other properly next time.\""],
    plain: ["\"{who} called me. We talked it through, and it's behind us.\"", "\"I was part of the problem at {place}. {who} and I have sorted it out.\""],
    cool: ["\"It's been dealt with.\"", "\"{who} and I understand each other now.\""]
  },
  boast: {
    hot: ["\"I don't see anybody stopping us right now.\"", "\"I want this title more than anything. I think about it all day.\"", "\"The others should be worried about us.\""],
    dry: ["\"People say we're the favorites. I won't argue with them.\"", "\"I'm trying to stay humble, but the car's very quick.\""],
    plain: ["\"The car's good, the team's working well, and I'm driving well. I'm enjoying it.\"", "\"We found something last week. You should see it on Sunday.\""],
    cool: ["\"We're where we expected to be.\"", "\"The numbers look good.\""]
  },
  slump: {
    hot: ["\"I'm sick of finishing at the back. Something has to change, and soon.\"", "\"Don't tell me to be patient. I've been patient since {place}.\""],
    dry: ["\"We've tried everything. Some of it even made us slower.\"", "\"I know the back of the grid very well now.\""],
    plain: ["\"We're not quick enough, and I'm part of that.\"", "\"It's been a hard run. I still believe in the people around me.\""],
    cool: ["\"The results aren't good enough. We know that.\"", "\"I'd rather not talk about it until we've fixed it.\""]
  },
  leave: {
    hot: ["\"I gave {team} everything. I want to be somewhere that wants to win as much as I do.\"", "\"It's time to go. I need a car that can win.\""],
    dry: ["\"I'll miss the coffee at {team}. The rest I can live without.\"", "\"{team} and I want different things. I want to win.\""],
    plain: ["\"Leaving {team} was the hardest decision I've made. I'm grateful to them, and I'm ready.\"", "\"I'll race as hard as I can for {team} until the last lap of the year.\""],
    cool: ["\"The decision was made some time ago.\"", "\"It's the right move for me.\""]
  },
  deny: {
    hot: ["\"It's rubbish. Whoever wrote it should be ashamed.\"", "\"Show me the proof, or stop talking about it.\""],
    dry: ["\"I read it with interest. None of it happened.\"", "\"They got my name right. That's about it.\""],
    plain: ["\"It isn't true. I don't know what else to say.\"", "\"We've got nothing to hide, and we've told them that.\""],
    cool: ["\"No.\"", "\"We're not going to comment on that.\""]
  },
  admit: {
    hot: ["\"Fine. It happened. I was angry, and I'd probably do it again.\"", "\"Yes, it's true. You've got your story.\""],
    dry: ["\"I could deny it, but you've all seen the pictures.\"", "\"Yes. It wasn't my best idea.\""],
    plain: ["\"It's true, and I'm sorry. We should've been better than that.\"", "\"We got it wrong. I'd rather say it now than have you find out later.\""],
    cool: ["\"It's accurate. We've taken steps.\"", "\"Yes. We'll accept whatever they decide.\""]
  }
};
export const OUTLETS = [{ id: 'wire', o: 'Paddock Wire', j: 'Henrik Aas', bias: 0, gossip: .25, sharp: .5 }, { id: 'post', o: 'The Apex Post', j: 'Camille Roux', bias: -.15, gossip: .75, sharp: .8 }, { id: 'daily', o: 'Grid Daily', j: 'Bisi Adeyemi', bias: .2, gossip: .35, sharp: .55 }, { id: 'radio', o: 'Kerbside Radio', j: 'Dev Rao', bias: .05, gossip: .5, sharp: .3 }, { id: 'ledger', o: 'The Racing Ledger', j: 'Marta Lindqvist', bias: -.05, gossip: .1, sharp: .95 }];
export const BOSSES = [['Halima Danjuma', 'NG'], ['Sverre Lund', 'NO'], ['Lucía Barragán', 'MX'], ['Haruto Senda', 'JP'], ['Esi Boateng', 'GH'], ['Étienne Vasseur-Blanc', 'FR'], ['Radek Hrubý', 'CZ'], ['Chidi Okonkwo', 'NG'], ['Rami Khoury', 'LB'], ['Philippa Crane', 'GB'], ['Ngozi Bello', 'NG']];
// what people might be accused of: {t} the team, {n} the driver, {r} another team
export const CLAIMS = {
  flex: { who: 'team', what: 'a wing that bends further than the rules allow', h: ['{t} wing under the microscope', 'Rivals want a closer look at {t}', 'Slow motion footage raises questions for {t}'], court: 'The inspectors', cost: 'tech' },
  cost: { who: 'team', what: 'spending past the budget limit', h: ['Questions over {t} spending', 'Do the numbers at {t} add up?', '{t} accounts draw attention'], court: 'The auditors', cost: 'money' },
  data: { who: 'team', what: 'holding setup files that belong to {r}', h: ['{r} files said to be inside {t}', 'Did {t} see {r}\'s setup files?'], court: 'The governing body', cost: 'tech' },
  test: { who: 'team', what: 'a secret test run at an empty circuit', h: ['A car, an empty track and {t}', '{t} accused of a secret test'], court: 'The stewards', cost: 'tech' },
  crew: { who: 'team', what: 'garage staff waiting months for their bonuses', h: ['{t} crew still waiting to be paid', 'Unhappy garage at {t}'], court: 'The labor board', cost: 'crew' },
  radio: { who: 'driver', what: 'a radio clip of {n} tearing into the team', h: ['The {n} tape', 'What {n} really said about {t}', '"Useless." {n} caught on the radio'], court: 'The team bosses', cost: 'crew' },
  talks: { who: 'driver', what: 'secret talks between {n} and {r}', h: ['{n} seen at the {r} motorhome', 'Is {n} on the way to {r}?', '{n} and {r} seen at dinner'], court: 'The contracts board', cost: 'crew' },
  order: { who: 'driver', what: '{n} ignoring a direct team order', h: ['{n} told to move over, and did not', '{n} ignores the {t} pit wall'], court: 'The team bosses', cost: 'crew' }
};
export const NAMES = [['Emeka', 'Obi', 'NG', 0], ['Tomi', 'Balogun', 'NG', 1], ['Sefa', 'Mensah', 'GH', 0], ['Wanjiru', 'Kamau', 'KE', 1], ['Thabo', 'Nkosi', 'ZA', 0], ['Yara', 'Fonseca', 'BR', 1], ['Nico', 'Brandt', 'DE', 0], ['Elif', 'Kaya', 'TR', 1], ['Hugo', 'Lindgren', 'SE', 0], ['Mina', 'Seo', 'KR', 1], ['Arjun', 'Pillai', 'IN', 0], ['Freya', 'Holm', 'DK', 1], ['Luca', 'Ferrante', 'IT', 0], ['Inés', 'Cabrera', 'ES', 1], ['Owen', 'Tait', 'NZ', 0], ['Aline', 'Dubois', 'BE', 1], ['Karim', 'Tazi', 'MA', 0], ['Rosa', 'Medina', 'CO', 1], ['Jonah', 'Whitlock', 'US', 0], ['Mei', 'Tanaka', 'JP', 1], ['Pavel', 'Marek', 'CZ', 0], ['Amara', 'Diop', 'SN', 1], ['Declan', 'Moore', 'IE', 0], ['Sofía', 'Rivas', 'AR', 1]];
export const FACTS = ['won the junior title with two races to spare', 'learned to race on a borrowed kart', 'slept in a van between races two years ago', 'knows every circuit on the calendar by heart', 'walked away from a medical degree to do this', 'has a grandmother who still calls after every session', 'broke the simulator record in the first week'], NOTES = ['fearless so far', 'quick, and a little wild', 'mature for a first year', 'wants to learn', 'very calm for a first year'];
export const FANS = ['kerbqueen', 'boxboxben', 'turn9tola', 'gravel_trap', 'undercut_uche', 'dirtyairdan', 'slicksinrain', 'mama_apex', 'p11again', 'rearwingrita', 'lightsoutlami', 'deltamode', 'tirewhisperer', 'chicane_chi', 'fuel_saving_fred', 'parcfermepat'];
export const POSTS = {
  win: ['I\'m actually crying', '{me} just did THAT at {place}', 'I screamed and woke the baby', 'best win of the season', 'replaying the last lap until my phone dies'],
  good: ['quietly brilliant from {me} today', 'P{pos} in that car is a great result', 'points! we needed those', '{me} was all over it at {place}'],
  bad: ['maybe next week', 'well that was painful to watch', 'P{pos}?? what happened', 'what is the {t} pit wall doing'],
  crash: ['{me} and {who} again, every single week', 'watched it eight times and I still blame {who}', 'that was {me}\'s fault and I say that as a fan', 'how is that not a penalty'],
  scandal: ['so nobody is going to talk about this?', 'I don\'t believe a word of it', 'I believe every word of it', 'waiting for {t} to say something', 'this could get ugly'],
  quiet: ['is it race week yet', 'watching old onboards on a {day}', 'day {n} without a race', 'hope {me} is getting some rest']
};
