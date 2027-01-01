// Everything people say on a day off. One line of the file is one line spoken.
// w: the person you came to see   m: you   d: your father   u: the neighbor, shouting from upstairs   n: what you can hear or see
// A word in brackets is the movement that goes with the line. {me} {n} {mate} {gap} {grid} {pos} are filled in.
const T = { h: 0, c: 1, f: 2, s: 3 }; // honest, calm, fire, quiet

// ---------- the first time you meet ----------
export const FIRST = {
  sim: `w: Shoes off, please.
m: Seriously?
w: The pedals are off a race car. There's a box of socks if yours have holes.
m: They don't have holes.
w: Everyone says that. I'm Yara.`,
  factory: `w(work_table): Don't lean on that.
m: Sorry.
w: It's still wet. You're {me}, abi?
m: Yeah.
w: Kunle. I fix what you bend. Come round this side, I'll show you.`,
  fans: `w(wave): {me}! {me}! Over here! Don't push, don't push.
m: Hi. Careful, the barrier's loose.
w: I'm Remi. I've been coming since before they paved this bit.
m: How long's that?
w: There used to be a goat. Ask anybody.`,
  sponsors: `w: {me}. Victor. Don't get up. I've ordered for both of us, I hope that's not awful.
m: What did you order?
w: I've no idea. I pointed.`,
  mate: `w: So what did they tell you about me?
m: That you're quick.
w: And?
m: That you're annoying about it.
w: Who said that? Was it the engineers?`,
  train: `w: You eat breakfast?
m: Not yet.
w: Good. I'm Dara. We'll start slow.
m: How slow?
w: You won't like it.`,
  home: `w: Is that all you brought? One bag?
m: I'm only here till tomorrow, Mum.
w: Take off your shoes. Your father's pretending he didn't hear the car.`,
  kids: `w: Hi. Hello. Sorry, my hands are all grease.
m: It's fine. {n}, right?
w: Yeah. You're shorter than I, no, sorry. You're normal. You're a normal height.`
};

// ---------- what they've seen you do since last time ----------
export const SEEN = {
  win: {
    sim: `w: I watched Sunday with the sound off.
m: Why with the sound off?
w: The commentators shout. I can't look at a brake trace when somebody's shouting.`,
    factory: `w: Ehen! The winner has come.
m: Were you all watching?
w: On a phone. This big. Bola was holding it up and her arm was shaking.`,
    fans: `w: I've got no voice. Can you hear this? This is all that's left.
m: Was that Sunday?
w: It was you! On Sunday!`,
    sponsors: `w: Our chairman rang me at home. He never rings me at home.
m: Good call or bad call?
w: I think he was crying. Or he had a cold. He said well done.`,
    mate: `w: Congratulations.
m: You don't sound happy.
w: I'm thrilled. I've been thrilled since Sunday. My jaw hurts.`,
    train: `w: Saw you won.
m: Yeah!
w: Your head was dropping by the end. We're doing necks.`,
    home: `w: Mrs. Bello knocked at six in the morning. With rice! In her nightgown!
m: What did Dad say?
d: I said it was early for rice.`,
    kids: `w: I watched the last lap like nine times.
m: Yeah? What did you see?
w: You're slower going in. You're slower going in and then you're just gone.`
  },
  podium: {
    sim: `w: Congratulations. You're leaving time in the last corner, did they tell you?
m: They gave me champagne, actually.
w: Sit. I'll show you.`,
    factory: `w: Well done, {me}. P{pos}.
m: Could've been better.
w: Let us enjoy it till Wednesday at least, please.`,
    fans: `w: Some of the champagne got on my jacket. I'm not washing it.
m: You should wash it.
w: That's what my daughter said.`,
    sponsors: `w: We've got the photograph. The one with our logo behind your head.
m: I look terrible in that.
w: You do a bit. The logo's perfect, though.`,
    mate: `w: Nice view up there?
m: You've been up there.
w: Not last weekend I haven't.`,
    train: `w: You were breathing through your mouth on that podium.
m: I'd just driven a race, Dara.
w: I know. I've got it paused on my phone. Look at that.`,
    home: `w: You were on the news. Your hair, though.
m: I'd had a helmet on for two hours.
w: They must have combs there. I'm only saying.`,
    kids: `w: Is the trophy heavy?
m: Heavier than it looks.
w: Did you nearly drop it? I'd drop it.`
  },
  climb: {
    sim: `w: P{grid} to P{pos}. How many of those did you do on the brakes?
m: Most of them. I got a couple for free.
w: I'll take out the free ones, then. I want to look at the rest.`,
    factory: `w: P{grid} to P{pos}, and the wing came home in one piece.
m: I was careful.
w: You weren't careful, I saw it. You were lucky. We'll take lucky.`,
    fans: `w: We were counting! Every time you passed one, the whole stand, out loud!
m: Did you get to the end?
w: The man next to me lost count and we had a fight about it.`,
    sponsors: `w: P{grid} to P{pos}. Marketing kept sending me screenshots.
m: Of the passes?
w: Of the sidepod. They did enjoy the passes, though.`,
    mate: `w: P{grid}. You started P{grid}.
m: I know where I started.
w: Do you know what my week's been like? "Why can't you do what {me} did?" All week.`,
    train: `w: You passed a lot of people.
m: It felt good.
w: Arms all right? Show me. Make a fist.`,
    home: `w: I watched it like this. Through my fingers.
m: It went well, Mum.
w: I know it went well! I watched it again after, properly.`,
    kids: `w: How do you pass someone if they don't want you to?
m: Nobody wants you to.
w: Okay, yeah. That was a stupid question.`
  },
  drop: {
    sim: `w: I ran your race last night.
m: All of it?
w: I got as far as the second stint. Then I went home and had a glass of wine.`,
    factory: `w: Ah. {me}. Come in, come in.
m: I won't stay long.
w: Who's chasing you? Have you eaten? There's rice in the microwave. It's Ify's but she won't mind.`,
    fans: `w: We're still here, you know.
m: I can see that. Thank you.
w: I'm only saying. Some people left early. I took their seats.`,
    sponsors: `w: I'll be honest with you, the phone went on Monday.
m: What did you tell them?
w: That I was driving through a tunnel.`,
    mate: `w: You okay?
m: Not really.
w: Do you want to talk or do you want to hit buttons?
m: Buttons.`,
    train: `w: You're annoyed.
m: No I'm not.
w: You've been strangling that bottle since you walked in. Get on.`,
    home: `w: Eat first.
m: I'm okay, you know.
w: Did I say anything? I said eat.`,
    kids: `w: Sorry about Sunday.
m: It happens.
w: Does it still, like, hurt? Or do you get used to it?
m: Takes me a couple of days.`
  },
  dnf: {
    sim: `w: You're walking. Good.
m: I'm fine.
w: I've got the impact numbers, so I know how fine you are. Twenty minutes today, no more.`,
    factory: `w: You see that crate?
m: Is that the car?
w: That's one corner of the car. There's three more crates.
m: I'm sorry, Kunle.
w: Is your body okay? Then leave it. Carbon we can make.`,
    fans: `w: Nobody told us anything! You just weren't on the screen anymore!
m: I'm sorry. I was fine, I was behind the wall.
w: I rang my daughter. I said, is {me} all right? She said, Mummy, I'm in class.`,
    sponsors: `w: Are you all right? Properly?
m: Bit stiff. I'm fine.
w: Good. There's a man in insurance who'd like a word, but he can wait till pudding.`,
    mate: `w: I saw your car on the big screen. Just parked there, with nobody in it.
m: I'm all right.
w: Yeah, well. Get on the radio sooner next time.`,
    train: `w: Turn your head. Other way. Does that hurt?
m: A bit.
w: So, yes. Twenty minutes, flat, no weights. Don't argue.`,
    home: `w: Let me look at you.
m: Mum, I'm fine.
w: The phone rang and I let it ring. I thought, if I don't pick it up. Sit. Sit down.`,
    kids: `w: Were you scared?
m: After, a bit. Not during.
w: My mum turned the TV off.`
  },
  drought: {
    sim: `w: Are we doing the thing where nobody mentions points?
m: I'd love to do that.
w: Okay. Braking, then.`,
    factory: `w: They've asked us to work Sunday too.
m: Because of the results?
w: Nobody said it's because of the results. They put it on the board and walked off fast.`,
    fans: `w: How are you?
m: I've been better.
w: Me too. My feet are killing me. Sign this, we'll both feel better.`,
    sponsors: `w: I have to ask, so I'll ask and then we can eat. Is it going to get better?
m: Yes.
w: Lovely. I'll write that down. Yes.`,
    mate: `w: Did you get the email?
m: The one about the difficult period?
w: They spelled my name wrong in it.`,
    train: `w: You want to talk or you want to run?
m: Run.
w: Good. I'm bad at the other one.`,
    home: `d: Is it the car?
m: Partly.
d: Hm. And the other part?
w: Let the child eat!`,
    kids: `w: My cousin says you're finished.
m: Does he.
w: He can't even reverse.`
  },
  lostlead: {
    sim: `w: So you led.
m: I was there, yeah.
w: I'd like to do the last stint again, if you can stand it.`,
    factory: `w: My wife said I woke the baby.
m: When?
w: Sunday, when they came past you. I didn't know I was shouting.`,
    fans: `w: I can't even talk about it.
m: Me neither.
w: I was standing on the chair! I'd already started the song!`,
    sponsors: `w: I'd told the whole table. I stood up and said, that's our car in front.
m: And then?
w: And then I sat down.`,
    mate: `w: You were leading.
m: Don't.
w: I'm not doing anything. I looked up, you were leading, and I thought, oh no.`,
    train: `w: Your shoulders were up here by the end. I could see it from the helicopter shot.
m: I was leading.
w: Drop them. More. There, that's where they live.`,
    home: `w: I'd already phoned your aunty.
m: Which one?
w: All of them.`,
    kids: `w: What do you think about when you're in front?
m: The next corner.
w: I think about the person behind me. The whole time. It's so bad.`
  },
  vowbroke: {
    sim: `w: When you say a thing like that to the press, do you have a number in your head?
m: No. I just say it.
w: Call me first next time. I'll give you a number.`,
    factory: `w: Somebody printed what you said on television. It's by the kettle.
m: Who?
w: I'm not a snitch. It was Sam.`,
    fans: `w: I made a banner with what you said on it.
m: Oh no.
w: It was a big banner. It's a tablecloth now. It's fine.`,
    sponsors: `w: Can we talk about what you said on television?
m: Do we have to?
w: Briefly. My board heard a guarantee. I've told them it was more of a mood.`,
    mate: `w: Can I say one thing about that interview?
m: No.
w: Okay.
w: It was a lot, though.`,
    train: `w: My barber showed me your interview.
m: I don't want to talk about it.
w: Fine by me. Incline's on four.`,
    home: `d: Don't say you'll do a thing unless you'll do it.
m: I know, Dad.
w: You told the whole street you'd fix that gate. When was that? Ehn? Which year?`,
    kids: `w: You said you'd do it. On TV.
m: I did say that.
w: Did you get in trouble?`
  },
  vowkept: {
    sim: `w: You told them you'd do it and then you did it.
m: You sound surprised.
w: I had you at forty percent. I've had to change the model.`,
    factory: `w: You said it and you did it, sha.
m: I got lucky.
w: Don't spoil it. Sam had money on you, he's buying lunch.`,
    fans: `w: You said it! On the TV! I told everybody, watch, that one means it.
m: What did they say?
w: They said sit down, Remi.`,
    sponsors: `w: You said it in front of four cameras and then you went and did it.
m: I was pretty nervous.
w: Were you? I couldn't watch the end. I went and stood in the car park.`,
    mate: `w: You actually did it.
m: I said I would.
w: People say things! I said I'd learn French!`,
    train: `w: You said a thing and you did it.
m: Is that a compliment?
w: It's a warm-up. Get on.`,
    home: `w: Your father told the barber what you said. Before the race!
m: Dad, what if it hadn't worked?
d: I'd have found another barber.`,
    kids: `w: You said it and it happened! I want to do that. What do I say?
m: Start small.
w: I'm going to have lunch.`
  },
  tired: {
    sim: `w: When did you last sleep?
m: On the plane. A bit.
w: One run, then. Your hands get slow when you're like this. I can see it on the wheel.`,
    factory: `w: You look worse than us, and we're on nights.
m: I'm all right.
w: Sit on that stool. If you fall on the floor I have to fill in a form.`,
    fans: `w: You don't look well.
m: Long week.
w: Do mine quickly and go and lie down. I'll tell them it's your stomach.`,
    sponsors: `w: You look shattered. Coffee before the wine?
m: Could I have it instead of the wine?
w: Have what you like. I'm not your mother.`,
    mate: `w: You fell asleep in the debrief.
m: I was resting my eyes.
w: You said "box, box" out loud.`,
    train: `w: How many hours?
m: Five. Maybe four.
w: Then we walk. If you run on four hours you'll pull something and I'm the one they phone.`,
    home: `w: You've lost weight.
m: I've put on two kilos.
w: Where? Show me. Sit down.`,
    kids: `w: You can sit down if you want. There's a tire.
m: I'm good. Thanks.
w: I won't tell anyone.`
  }
};

// ---------- after a long gap, two days running, and any other day ----------
export const AWAY = {
  sim: `w: {gap} days.
m: You counted?
w: The software does. It logged you out ages ago.`,
  factory: `w: Stranger.
m: I know, I know.
w: {gap} days. Tola asked me if you'd signed for somebody else.`,
  fans: `w: {gap} days I've been standing here!
m: Not every day.
w: Race days! And Saturdays. And one Tuesday, I got the date wrong.`,
  sponsors: `w: {gap} days. I was beginning to take it personally.
m: It's been busy.
w: It always is. Sit down, the bread's good.`,
  mate: `w: I thought you'd died.
m: It's been {gap} days.
w: I'd already picked which of your stuff I wanted.`,
  train: `w: {gap} days.
m: I've been doing the stretches.
w: No you haven't.`,
  home: `w: {gap} days! I said to your father, maybe they've changed the number.
m: I texted you.
w: A thumbs up isn't a text.`,
  kids: `w: You came! It's been {gap} days. I wasn't counting. My dad was counting.
m: What've you been working on?
w: Everything? Braking. Mostly braking.`
};
export const AGAIN = {
  sim: `w: You were here the other day.
m: Is that a problem?
w: Only for the brake pads. Sit.`,
  factory: `w: You again. Don't you have a house?
m: It's quiet there.
w: It's quiet here too. That's why we've got the radio.`,
  fans: `w: Two days in a row?
m: I like it here.
w: Nobody likes it here, there's no toilet.`,
  sponsors: `w: Twice in a week. People will think we're in trouble.
m: Are we?
w: Not since Tuesday, no.`,
  mate: `w: Rematch? Already?
m: You said you wanted one.
w: I was being polite.`,
  train: `w: You're back.
m: You said consistency.
w: I said rest. But okay.`,
  home: `w: You're still here.
m: Do you want me to go?
w: Did I say that? I'm making more rice.`,
  kids: `w: You're back! You were literally just here.
m: I wanted to see if you'd fixed the hairpin.
w: Since yesterday? No!`
};
export const HELLO = {
  sim: [`w: Morning. Mind the cable.
m: Which cable?
w: That one.`, `w: Give me two minutes, it's still loading.
m: What's it loading?
w: Grass.`],
  factory: [`w: Watch your head.
m: Evening, Kunle.
w: Evening. Pass me that rag. The other one, that one's Ify's.`, `w: You came on a good night. Nothing's on fire.
m: Is something usually on fire?
w: Not on fire. Warm.`],
  fans: [`w: You're late!
m: It's ten past.
w: I've been telling them any minute now since nine o'clock!`, `w: Come this side, the sun's on that side.
m: Is it always this busy?
w: This? This is quiet. Sunday I lost a shoe.`],
  sponsors: [`w: There you are. I've started on the olives, I'm sorry.
m: Are there any left?
w: There's a few stones.`, `w: Is this table all right? They tried to put us by the kitchen.
m: I like the kitchen.
w: Nobody likes the kitchen.`],
  mate: [`w: Loser buys dinner?
m: You still owe me from last time.
w: So I'm due.`, `w: Have you been practicing?
m: No.
w: Your ears just moved. They do that when you lie.`],
  train: [`w: Shoes.
m: What about them?
w: Tie them.`, `w: You're two minutes late.
m: There was traffic.
w: Run next time.`],
  home: [`w: Did you eat on the way?
m: A bit.
w: Good, so you're still hungry. Sit.`, `d: You parked on the drain.
m: Hi, Dad.
w: Leave the car alone. Come and hold this plate.`],
  kids: [`w: Okay, watch this. No, wait, not that lap. The next one.
m: I'm watching.
w: I always mess it up when people watch.`, `w: You're early! I haven't even got my boots on.
m: Take your time.
w: I'm on, I'm on, I'm ready. That's the wrong foot.`]
};

// ---------- after the thing you do together: badly, all right, well ----------
export const AFTER = {
  sim: [[`w: Early, late, early. You were guessing.
m: I've never driven it before.
w: That's why you're here.`, `w: You're braking for the last circuit.
m: Am I?
w: That board was at a hundred meters. You were looking for it at one fifty.`], [`w: That's decent. There's a few meters left if you're brave.
m: How many?
w: Six. Seven if you're stupid.`, `w: The middle one was good.
m: And the other two?
w: The middle one was good.`], [`w: Huh.
m: What?
w: That was all of them. Hang on, I'm saving it before this thing crashes.`, `w: Do that again on Sunday and I'll stop complaining.
m: You never complain.
w: I do. I do it in the spreadsheet.`]],
  factory: [[`w: I'll do those again when you've gone.
m: That bad?
w: It's fine. It's my job.`, `w: Give me the wrench.
m: One more go.
w: Give me the wrench, {me}.`], [`w: This one's good. This one's good. This one, I don't know what this is.
m: Loose?
w: It's a suggestion.`, `w: Better than Sam's first time.
m: How was Sam's first time?
w: We don't talk about it. He's just there.`], [`w: Who taught you that?
m: You did. Ten minutes ago.
w: Then I'm a good teacher.`, `w: You hear the click? Every time?
m: Is that good?
w: If you ever get tired of driving, we start at ten.`]],
  fans: [[`w: You only did the front! There's people back there!
m: I'll get them next time. I promise.`, `w: That's it? That's not even a queue, that's a family!
m: I'll be quicker next time.
w: Bring two pens.`], [`w: You got most of them. The boy in green's gone to show the bus driver.
m: I missed the ones at the end.
w: They'll be here Saturday. They're always here.`, `w: That lady's crying.
m: Did I spell it wrong?
w: No! It's the good crying!`], [`w: Everybody! Even the twins!
m: I can't feel my hand.
w: Shake it. Like this. Shake it!`, `w: You did all of them. You even did that man, and he only came to fix the light.
m: He asked nicely.
w: He's got it on his ladder!`]],
  sponsors: [[`w: Well. The fish was nice.
m: I talked too much, didn't I.
w: You did rather. It's all right.`, `w: I got a bit lost in the middle there.
m: So did I.
w: Shall we just eat?`], [`w: That wasn't painful at all.
m: Did you think it would be?
w: They usually bring slides.`, `w: I can use some of that.
m: Which part?
w: I'll be honest, mostly the short bits.`], [`w: I came here to cut your budget, you know.
m: And now?
w: Now I'm having the cheese.`, `w: You should do this for a living.
m: I've got a job.
w: So you keep telling me.`]],
  mate: [[`w: Mine!
m: You jumped.
w: The computer says I didn't jump.`, `w: Were you asleep?
m: There was something in my eye.
w: Yeah. My hand. Going past.`], [`w: That was so close. Show me the number. Show me.
m: It's right there.
w: That can't be right.`, `w: I blinked on that one.
m: On which one?
w: On the ones you won.`], [`w: No. Again.
m: Best of three, you said.
w: Best of five. It was always best of five.`, `w: How are you doing that?
m: Doing what?
w: Are you listening for it? You're listening for it. That's cheating.`]],
  rest: ['', '', ''],
  train: [[`w: You let it drop.
m: I know.
w: Twice. Drink something.`, `w: What happened?
m: I ran out.
w: You ran out at the start.`], [`w: Okay. Bit ragged in the middle.
m: My legs went.
w: I saw them go.`, `w: Good first half.
m: And the second?
w: We'll have a good second half on Thursday.`], [`w: That was good.
m: Say it again?
w: No.`, `w: Flat as a table. The whole way.
m: Can I get off now?
w: You could've got off a minute ago.`]],
  home: ['', '', ''],
  kids: [[`w: Um. I went off.
m: That was my line, wasn't it.
w: I didn't want to say.`, `w: It goes really wide at the end.
m: How wide?
w: There's grass in my helmet.`], [`w: It's quicker! It's a bit scary in the middle, but it's quicker.
m: You lifted.
w: A tiny bit.`, `w: Is it meant to feel slow at the start?
m: Yeah. You get it back later.
w: Nobody told me that! Everyone just shouts!`], [`w: That felt so good. Can I go again?
m: Go on.
w: Before the light goes. Two more. Three more!`, `w: Did you see the time? Did you see it?
m: I saw it.
w: Can you tell Coach it was my idea?`]]
};

// ---------- the chapters: what happens, then what you can say, what comes back, what it's worth, how you said it ----------
export const TALE = {
  sim: [
    { a: `w: Before you get out, can you look at something?
m: Is it bad?
w: No. See the blue line? That's the fastest lap anyone's done on this rig. It's six years old.
m: Whose is it?
w: Somebody who used to work here.
m: And nobody's beaten it?
w: You're four tenths off. That's the closest in a while.`, o: [
      ['Who was it?', `w: Her name was Marit. She did a lot of laps.
w: I'll tell you properly when I haven't got a meeting in five minutes.`, {}, T.h],
      ['Leave it on the screen. I\'m going again.', `w: You've got forty minutes on that tire model.
m: Then stop talking.
w: Okay. Blue is hers, white's yours.`, { energy: -2 }, T.f],
      ['Not today, Yara.', `w: Fine. It'll be there next time.`, {}, T.s]] },
    { a: `w: You remember the blue line?
m: You never turn it off.
w: So, Marit. She was the test driver before the team got sold. She could feel a tire go about two laps before I saw it in the data. It used to annoy me so much.
m: Why did she stop?
w: She said she wasn't nervous anymore. Before she got in.
m: Isn't that a good thing?
w: She didn't think so.`, o: [
      ['I\'m nervous every single time.', `w: Before the race?
m: Before everything. I was nervous about the socks.
w: Good. Keep that.`, { team: 2 }, T.h],
      ['Would she talk to me?', `w: Maybe. She doesn't come to circuits.
m: She's got a phone.
w: I'll send her your laps. If they're boring she won't answer.`, {}, T.c, 'marit'],
      ['I don\'t get nervous.', `w: Your pulse was a hundred and forty on the out lap.
m: You measure that?
w: It's a simulator. I measure everything.`, {}, T.f]] },
    { a: `w: Marit wrote back.
m: What did she say?
w: "Tell your driver the exit kerb is too high." That's all. No hello.
m: Too high where?
w: In the model. And she's right. I went and checked the scan. It's been eleven millimeters wrong since before I started here.
m: So every lap I've done in here...
w: Is a little bit wrong. Yes. Please don't tell anyone how long.`, o: [
      ['We should give it to {mate} as well.', `w: You know that costs you something.
m: It's a kerb, Yara.
w: Okay. I'll send it to both cars.`, { team: 5, mate: .3 }, T.h],
      ['Fix it, and don\'t say anything till Sunday.', `w: That's sneaky.
m: Is it against the rules?
w: No. I'm just writing down that it was your idea.`, { sim: .5 }, T.c],
      ['Ask her if she\'d like to come to a race.', `w: She'll say no.
m: Ask anyway. Two passes, so she can bring somebody.
w: She'll say no twice, then.`, { love: 2 }, T.h, 'pass']] },
    { a: `w: Don't get out yet.
m: What did I break?
w: Nothing. Look at the top corner.
m: Hang on. Which one's me?
w: White. You're in front of her. Four hundredths.
m: Was that the one where I ran wide?
w: The one after. You weren't thinking about it. I could tell.`, o: [
      ['Leave them both up.', `w: Both?
m: She was first.
w: She'd roll her eyes at that. I'm leaving them.`, { team: 4, sim: .5 }, T.h],
      ['I can go quicker than that.', `w: I know you can. I also know what time it is.
m: One more.
w: One more. I'm putting my coat on while you do it.`, { sim: .5, fans: 1 }, T.f],
      ['Call her.', `w: Now?
m: She'd want to know.
w: It's ringing. Marit? Hi. No, nothing's wrong. There's somebody here. Go on, you're on speaker.`, { love: 3, team: 3 }, T.h]] }
  ],
  factory: [
    { a: `w: Give me your hand. Run your thumb along that edge.
m: It's smooth.
w: Nine hours, that. Ify did most of it.
m: And how long does it take me to ruin it?
w: One kerb. About a second.
m: Are you telling me off?
w: No, no. I just like people to know.`, o: [
      ['I didn\'t know it was nine hours.', `w: Why would you know? Nobody tells you.
m: Tell Ify it's beautiful.
w: Tell her yourself, she's in tomorrow. She'll act like she doesn't care.`, { team: 4 }, T.h],
      ['Show me how you do it.', `w: Now? In those clothes?
m: Give me an apron.
w: Okay. Small strokes. Smaller. You're not washing a car.`, { team: 5, energy: -3 }, T.h],
      ['Can\'t you make it stronger?', `w: I can. It'll be two hundred grams heavier and your engineer will come down here crying.
m: So, no.
w: So be nice to it.`, { team: -1 }, T.f]] },
    { a: `m: Why's everybody wearing head torches?
w: Fashion.
m: Kunle.
w: Half the lights have gone. They said there's no budget till the new quarter. We manage. You can't match paint by torch, that's all.
m: How long's it been like this?
w: Three months? Don't look at me like that. I wasn't complaining, you asked.`, o: [
      ['How much are lights? I\'ll buy them.', `w: You don't have to do that.
m: I know. How many?
w: Twenty-four. Abeg, get the white ones. The yellow ones make everything look like custard.`, { purse: -.05, team: 9 }, T.h, 'lamps'],
      ['I\'ll talk to somebody upstairs.', `w: Talk to Grace in facilities. Don't talk to her boss. Her boss will start a project.
m: Grace. Okay.
w: And I didn't send you.`, { team: 4 }, T.c, 'grace'],
      ['The paint looks fine to me.', `w: You only see it at three hundred.
m: That's its best angle.
w: Get out, jare.`, { team: 1 }, T.f, 'dark']] },
    { a: `w: Can I talk to you? They can't hear us with that thing running.
m: What's happened?
w: Nothing's happened. Another team rang me.
m: Offering what?
w: Days. More money as well, but days. I'd be home by six. I've got two kids who think I live inside the phone.
m: When do they want to know?
w: Friday.`, o: [
      ['You should take it.', `w: You're not even going to argue?
m: I want to. Go home at six, Kunle.
w: You know my wife had a speech ready? For when you begged me?
w: Let me go up and talk to them. Maybe they can find me some days here.`, { team: 8, fam: 3 }, T.h, 'kgo'],
      ['What would make you stay?', `w: Two nights a week at home. I'm not even asking for the money.
m: Ask for the money too. I'll sort it out.
w: You can do that?
m: I can be very annoying until they do.`, { team: 5 }, T.c, 'kstay'],
      ['Everybody gets offers.', `w: That's what you want to say to me?
m: I'm just being honest.
w: Okay. No, okay. Thanks for your time.`, { team: -12 }, T.f, 'gone']] },
    { a: `w: Are you busy?
m: Depends.
w: Come down here. On the floor. Put your phone light on and look up under there.
m: What am I looking at? Is that writing?
w: That's everybody. Forty-two people touched this thing. We sign it before the floor goes on. We've always done it.
m: I've been driving this around and nobody told me?
w: I'm telling you now. There's a gap, next to Ify.`, o: [
      ['Give me the pen.', `w: Don't press hard, it's carbon.
m: It's a bit wonky.
w: It's upside down as well. Leave it, it's good.`, { team: 9, love: 2 }, T.h],
      ['What are your kids called?', `w: Why?
m: There's room for two more.
w: Ada and Timi. No, wait. Give it to me. You'll spell it wrong.`, { team: 11 }, T.h],
      ['Does the ink weigh anything?', `w: Point four of a gram.
m: You weighed it?
w: Of course we weighed it. What do you think we do here?`, { team: 5 }, T.c]] }
  ],
  fans: [
    { a: `w: Hold this a second. Mind the pole, it's sharp.
m: How old is this flag?
w: That bit's three years. That bit's tape. That bit's from another flag.
m: Don't you work on race days?
w: I've got a stall by the bus station. Phone cards, chargers. I close it. My daughter says I'm not well in the head.
w: Then she bought me the pole.`, o: [
      ['Where do you want me to sign?', `w: On the tape. The cloth won't hold it.
m: The tape'll come off.
w: Then you'll do it again, won't you?`, { love: 3 }, T.h],
      ['What would your daughter change on the car?', `w: She says you lose time in the slow corners. She's got a whole notebook.
m: She's right.
w: Don't tell her that! She's bad enough!`, { love: 2, fans: 1 }, T.c],
      ['Here, have my cap.', `w: For what? You can't have the flag.
m: For nothing. Take it.
w: It's still warm! Feel this, it's still warm!`, { love: 4 }, T.h, 'cap']] },
    { a: `w: Smell that.
m: What is it?
w: Jollof, moin moin, and there's fish at the bottom. It's for your mechanics. I saw what they give those people, on the television. A salad!
m: Remi, that's enough for forty.
w: That's how you cook! And this one on the gate says I can't bring it through. He says it's a liquid.`, o: [
      ['She\'s with me.', `w: You heard! I'm with {me}!
m: Don't run, you'll spill it.
w: Who's running? Which way is it?`, { love: 5, team: 5, stew: -1 }, T.f, 'inside'],
      ['Give it here, I\'ll carry it in.', `w: From the bottom. The bottom! It's hot there!
m: I've got it.
w: And I want the pot back. That's my mother's pot.`, { love: 4, team: 6 }, T.h, 'food'],
      ['Let\'s just eat it here, then.', `w: Here? On the ground?
m: Somebody must have plates.
w: Who's got plates? You, in the yellow! Go and ask the burger man!`, { love: 7, energy: 3 }, T.h, 'crate']] },
    { a: `w: I nearly didn't come today.
m: Are you okay?
w: I'm fine. Simi got in. The university. Engineering. It's eleven hours on the bus.
m: Remi, that's amazing.
w: I know it's amazing! I've told the bread man! She says it was this place. She used to sit on that wall and time you people on her phone.
m: So why the face?
w: What face? This is my face.`, o: [
      ['Tell her there\'s a job here in the summer.', `w: Don't say that if you don't mean it.
m: I mean it. They need people who like counting.
w: Don't. I've got mascara on.`, { love: 6, team: 3 }, T.h, 'job'],
      ['Give me your phone, I\'ll record her something.', `w: Is it on? Is the red thing on?
m: Hi Simi. Your mum's filming the floor.
w: Wait, wait, start again!`, { love: 5, fans: 2 }, T.h],
      ['How are you getting all her stuff there?', `w: My brother's got a van. It doesn't go above sixty.
m: So more like sixteen hours.
w: That's what she said! She did it in her head!`, { love: 3 }, T.c]] },
    { a: `w: I've got something to tell you and you're not to make it a big thing.
m: Okay.
w: I'm going with her. Just till Christmas, till she's settled. I can sell chargers anywhere.
m: So this is your last one?
w: For now! What did I say about a big thing?
w: Here. I can't take it on the bus. The pole's too long.`, o: [
      ['I\'ll put it on the truck. It goes to every race.', `w: Even the wet ones?
m: Even the wet ones.
w: It'll need more tape.`, { love: 9, fans: 3 }, T.h, 'flag'],
      ['Let\'s tie it here, on the fence.', `w: In my spot?
m: Nobody's going to dare stand in it.
w: Do it tight. Tighter. Give it to me, I'll do it.`, { love: 8 }, T.h, 'fence'],
      ['Okay, but I\'m only looking after it.', `w: What does that mean?
m: It means you have to come and get it.
w: Ah, you. Come here. Mind the barrier.`, { love: 7 }, T.c, 'back']] }
  ],
  sponsors: [
    { a: `w: Can I show you something embarrassing? This is how they measure you.
m: What's "brand warmth"?
w: I was hoping you'd know. It went up two points when you waved at that dog.
m: Is that good?
w: It paid for this lunch. The trouble is, every quarter somebody asks what we actually get for the money, and I say, well, you have to be there. And they write down "unclear."`, o: [
      ['So bring them. Put them on the pit wall.', `w: Accountants?
m: Give them headsets. They'll love it.
w: One of them does own a motorbike, now I think of it.`, { spons: 5 }, T.h],
      ['What would make it easier for you?', `w: Finish. And say our name in your first answer. They always cut the last one.
m: I can do that.
w: And wave at more dogs.`, { spons: 4 }, T.c],
      ['Tell them we\'re going to win one.', `w: I'd rather not write that down.
m: Write it down.
w: In pencil, then.`, { spons: 3, fans: 1 }, T.f, 'winone']] },
    { a: `w: I used to race, you know.
m: Did you?
w: Don't look so shocked. A hill climb, nineteen eighty-eight. I borrowed my cousin's car.
m: How did you do?
w: Second.
m: That's not bad.
w: No, that's what everyone at the office says.
m: How many were in it?
w: Two.`, o: [
      ['Come round with me on Friday. There\'s a two-seater.', `w: I'm fifty-nine.
m: It's three laps. You just sit there.
w: What does one wear?`, { spons: 9, energy: -3 }, T.h, 'seat'],
      ['I won\'t tell anyone.', `w: My wife knows. And the chap who won, obviously.
m: Do you still speak to him?
w: Every Christmas. He brings it up every Christmas.`, { spons: 5 }, T.c],
      ['So, last.', `w: Yes, thank you.
m: Sorry.
w: No, you're quite right. I've been saying "second" for a very long time.`, { spons: 2, love: 1 }, T.f]] },
    { a: `w: Eat something first. Then I'll tell you.
m: Just tell me.
w: There's a fellow on my board, Dennis. He'd like to take our name off your car and put it on a golf tournament.
m: Can he do that?
w: If he gets two more votes. He's coming to the next race. I thought, if he had a nice time. I don't know. What does one do with him?`, o: [
      ['Give him my spare headset. Let him listen in.', `w: To everything?
m: Everything.
w: There's rather a lot of swearing, isn't there?
m: He'll like the swearing.`, { spons: 8 }, T.h, 'golf'],
      ['I\'ll win it and you can point at it.', `w: Please don't say things like that. I believe them.
m: Good.
w: And now I'll have to tell him.`, { spons: 6 }, T.f, 'golfwin'],
      ['If he likes golf, he likes golf.', `w: Right. I'd hoped for a bit more than that, if I'm honest.
m: I drive the car, Victor.
w: You do. Dennis helps pay for it.`, { spons: -2 }, T.s, 'nogolf']] },
    { a: `w: Dennis bought a cap.
m: Golf Dennis?
w: He rang me on a Sunday to talk about tire pressures. He wants to come to all of them. I've made a terrible mistake.
m: So we're fine?
w: Rather better than fine. That's the new contract. It's longer, and I've left one line empty. I'd sooner ask you than guess.`, o: [
      ['Put down what you think is fair.', `w: You're meant to say a number, and I'm meant to cough.
m: Do you want to cough?
w: A small one, maybe. There. Is that all right? I think that's all right.`, { spons: 12, money: .8 }, T.h],
      ['Double it.', `w: Double?
m: You said better than fine.
w: I did say that. Could we get the pudding menu, please?`, { spons: 6, money: 1.3 }, T.f],
      ['Whatever\'s extra, give it to the factory.', `w: Really?
m: They're there all night. They could use it.
w: Well, that I can read out to the board. Done.`, { spons: 10, team: 7, money: .4 }, T.h]] }
  ],
  mate: [
    { a: `w: Can I ask you something and you don't tell the engineers?
m: Go on.
w: When the times come up, whose do you look at first?
m: Why, whose do you look at?
w: I asked you.`, o: [
      ['Yours.', `w: Every time?
m: Every time.
w: Okay. Same. God, that's a relief.`, { mate: .5 }, T.h],
      ['Mine. Then the gap in front.', `w: That's a very good answer.
m: What's wrong with it?
w: Nothing. They should put it on a poster.`, { mate: .1, team: 2 }, T.c],
      ['Mine. I know where yours is.', `w: Oh, do you.
m: It's usually just underneath.
w: You brake too late into everything. One day it won't work, and I'll be right there.`, { mate: .2, fans: 1 }, T.f]] },
    { a: `w: How many trucks did you see when you came in?
m: I don't know. Six?
w: Seven. There should be seven.
m: You count them?
w: My first team went under on a Tuesday. We found out because the food van didn't turn up. So yeah. I count the trucks.`, o: [
      ['I check if the boss\'s car is there.', `w: You don't.
m: Every morning. If it's there by eight, we're fine.
w: It was there at seven today. I looked.`, { mate: .6 }, T.h],
      ['Nobody\'s going under, {n}.', `w: That's what they told the food van.
m: We've got seven trucks.
w: Yeah. Yeah, okay.`, { mate: .3 }, T.c],
      ['Then we should score more points.', `w: Wow.
m: I just mean that's what keeps the lights on.
w: I know what keeps the lights on. I've been there when they went off.`, { mate: -.3 }, T.f]] },
    { a: `w: They asked me something yesterday. Upstairs.
m: What?
w: If it comes to the end of the year, and one of us needs the other one to move over. Would I.
m: What did you say?
w: I said I'd think about it. Then I didn't sleep. So I'm asking you.`, o: [
      ['If you\'re ahead on points, I\'ll move.', `w: You'd actually do it? On track, with everyone watching?
m: I'd hate it. But yeah.
w: Okay. Me too, then. Shake on it before I change my mind.`, { mate: .9, team: 4 }, T.h, 'pact'],
      ['Let\'s just race it out.', `w: To the last corner?
m: Clean. But yeah.
w: They're going to be so angry with us.`, { mate: .4, fans: 2 }, T.c, 'race'],
      ['I\'d need you to do it for me.', `w: Need me to.
m: Come on. You've seen the numbers.
w: I've seen them. I think I'm done with the buttons tonight.`, { mate: -.8 }, T.f, 'crown']] },
    { a: `w: I was cleaning out my locker.
m: You were?
w: Shut up. Look what was in there. I got it out of the printer in our first week. That's your writing.
m: Oh no.
w: "Quick. Don't trust." You underlined it.`, o: [
      ['I got the second bit wrong.', `w: Took you long enough.
m: You did steal my cereal.
w: That's food. That doesn't count.`, { mate: .9 }, T.h],
      ['You are quick, though.', `w: You'd known me four days!
m: I'd seen your laps.
w: And who leaves that in a printer?`, { mate: .6 }, T.c],
      ['Put it on the fridge.', `w: Everyone'll see it.
m: Good.
w: I'm crossing out the "don't." Give me a pen.`, { mate: .7, team: 2 }, T.f]] }
  ],
  rest: [
    { a: `n: Somebody upstairs is playing the saxophone. They get four notes in, stop, and start again.
m: Hello?
u: Sorry! Is it too loud?
m: No, it's fine! What is it?
u: It's a saxophone!
m: I meant the song!
u: Ah! I don't know yet!`, o: [
      ['It sounds good!', `u: Now I know you're lying! But thank you!`, { energy: 2, love: 1 }, T.h],
      ['How late do you play till?', `u: Ten o'clock! My wife's rule!
m: Ten's fine! Goodnight!
u: Goodnight, downstairs!`, { energy: 2 }, T.c],
      ['Keep going. I\'m only sitting here.', `u: I've only got the four notes!
m: Four's plenty!`, { energy: 4 }, T.s]] },
    { a: `w: Good evening. I'm from upstairs. Ade. I've brought you this, for the noise.
m: You didn't have to do that.
w: It's only moin moin. My daughter says I make too much. Are you the one with the car that wakes the dog?
m: That's probably me. What time does it wake the dog?
w: Quarter past five.`, o: [
      ['Come and sit down. There\'s another chair.', `w: I won't stay long.
m: When did you start on the saxophone?
w: January. I'm seventy-one. It was that or bowls, and I don't like the trousers.`, { energy: 4 }, T.h, 'ade'],
      ['I\'ll bring the plate back tomorrow.', `w: There's no hurry. Bring it when it's empty.
m: And I'm sorry about the dog.
w: He's deaf on one side. It depends how he's lying.`, { energy: 3 }, T.c, 'ade'],
      ['Thank you. I haven\'t eaten all day.', `w: Then why are we talking? Eat.
m: This is so good.
w: It's the crayfish. Don't tell my daughter I told you.`, { energy: 5 }, T.s]] },
    { a: `w: You're home early.
m: They let me out. You've brought it down with you.
w: I wanted to see if it sounds better lower down. It doesn't.
m: Where did you get it?
w: Under the bed. It was my wife's. She told me she'd played as a girl. She never told me she'd kept it. I found it when I was doing her things.
m: I'm sorry, Mr. Ade.
w: There was one she used to hum while she cooked. I've got the first four notes. After that I only remember the pots.`, o: [
      ['Hum it for me.', `w: I can't sing.
m: Me neither. Go on.
w: Dah, dah, dah dah. Then it goes up. No, it goes up later.
m: Da da?
w: Wait. Do that again.`, { energy: 5, love: 1 }, T.h, 'song'],
      ['I know somebody who teaches.', `w: At my age?
m: She had a student who was eighty.
w: Eighty. Give me the number. I'm not saying I'll ring.`, { energy: 3 }, T.c, 'teach'],
      ['What did she cook?', `w: Efo riro. Too much pepper. She used to blame the pepper.
m: My mum does that.
w: Does she? Sit, sit, it's not cold yet. I'll tell you about the time with the goat.`, { energy: 7 }, T.s]] },
    { a: `n: The saxophone again, from upstairs. Four notes, and this time it keeps going.
u: Are you there?
m: I'm here! Don't stop!
u: I've got to the end! I got all the way to the end!
m: I heard it!`, o: [
      ['Bravo! Mr. Ade, bravo!', `u: Shh, you'll wake the dog!
n: Somebody across the road starts clapping as well.`, { energy: 9, love: 2 }, T.h, 'bravo'],
      ['Play it again!', `u: Again? I'm sweating!
m: Once more!
u: Once! Then I'm taking my tablets and going to bed!`, { energy: 8 }, T.c, 'bravo'],
      ['~Sit back and listen.', `u: Are you still there?
m: Yeah. I'm still here.
u: Good. Good.`, { energy: 10 }, T.s, 'bravo']] }
  ],
  train: [
    { a: `m: Where's the clock?
w: Took it down.
m: How do I know when I'm finished?
w: I'll tell you. I had thirty-one fights. Last one, I looked up at the clock. Twelve seconds left. Next thing, I'm looking at the ceiling.
m: You got knocked out looking at the clock?
w: So I took it down.`, o: [
      ['How will I know if I\'m getting better?', `w: You were still talking at the end there.
m: Is that good?
w: Most people can't.`, { fit: 2 }, T.h],
      ['Give me five more minutes.', `w: You don't know how long five minutes is.
m: Exactly.
w: Ha. Okay. Get back on.`, { fit: 3 }, T.f],
      ['I\'ve got a watch, you know.', `w: Give it here.
m: Dara, come on.
w: You'll get it back when you've showered.`, { fit: 2, love: 1 }, T.c]] },
    { a: `w: What's that you're eating?
m: Energy bar. It's the sponsor's.
w: You read the back of it?
m: Nobody reads the back of it.
w: Tell you what. Hold the pace today and I'll eat one.
m: The whole thing?
w: The whole thing.`, after: [`w: You let it go.
m: Once!
w: So once, you carry my bag.`, `w: You let it go.
m: Once!
w: So once, you carry my bag.`, `w: Give me the bar, then.
m: You don't have to.
w: I said I would. Is it meant to be this chewy?`], o: [
      ['Same again next week. Double.', `w: Two bars?
m: Or two bags.
w: You're on.`, { fit: 4 }, T.f, 'bar'],
      ['What\'s in that bag, anyway?', `w: Pads. Rope. A brick.
m: Why's there a brick?
w: So it's heavy.`, { fit: 3 }, T.c, 'bag'],
      ['I\'m going to lie down now.', `w: On your side. Not your back. Your side.`, { fit: 2 }, T.s]] },
    { a: `w: Hand. Other one. Keep it flat, I'm taping the wrist.
m: What's that card on the wall?
w: It's from the guy who beat me. He sends one every new year.
m: What does it say?
w: "Still standing." That's it. Eleven years he's been sending it.
m: That's a bit much.
w: The first few went in the bin.`, o: [
      ['Did you ever write back?', `w: No.
m: Why not?
w: What do I say?
w: There's a pen here somewhere. Go and stretch.`, { fit: 3 }, T.h, 'card'],
      ['Maybe he\'s just being nice.', `w: He broke my nose.
m: And then he sent you a card.
w: Huh. Do your hamstrings.`, { fit: 3 }, T.c, 'rival'],
      ['I\'d have asked for a rematch.', `w: I did. He'd opened a bakery by then.
m: So what happened?
w: He sent me a cake.`, { fit: 3 }, T.f]] },
    { a: `w: You notice anything?
m: You've got a clock.
w: Nine ninety-nine. From the market.
m: What happened to no clocks?
w: I wrote to him. He wrote back, a proper letter, four pages. He doesn't even remember the punch. He remembers I went over after and helped him with his gloves. I don't remember that at all.`, o: [
      ['Are you going to go and see him?', `w: There's a train on the ninth.
m: You should go.
w: I've booked it. I've been standing here thinking who's going to hold your feet.`, { fit: 5, love: 1 }, T.h, 'ninth'],
      ['It\'s five minutes fast, Dara.', `w: I know.
m: Do you want me to fix it?
w: Leave it. It gets people here on time.`, { fit: 5 }, T.c, 'ninth'],
      ['So now I can see when we\'re done.', `w: You can look.
m: And?
w: And then you do another five.`, { fit: 6 }, T.f, 'ninth']] }
  ],
  home: [
    { a: `w: You know he doesn't watch?
m: Doesn't watch what?
w: The race. He goes out there with the broom. An hour and a half. There's nothing left in that yard, he's sweeping sand.
d: It was untidy.
w: It was not untidy.`, o: [
      ['Dad, do you really not watch?', `d: I don't like the shouting.
m: You could turn the sound down.
d: You ran wide at the last corner.
m: So you do watch.
d: The window was open.`, { fam: 8 }, T.h, 'yard'],
      ['Leave him, Mum. I\'ll wash up.', `w: You wash like your father. Look at that.
m: Does he say anything, after?
w: He comes in and he asks if you finished. That's all. Did you finish.`, { fam: 9 }, T.c],
      ['Next time I\'m leaving that door open.', `d: You'll let mosquitoes in.
m: You'll hear it, though.
d: Half open.`, { fam: 7 }, T.f, 'yard']] },
    { a: `w: Ask him what happened to the taxi.
d: Leave it.
m: The yellow one? You said it died.
w: I said it retired.
d: I sold it. You needed a kart. The man wanted cash.
m: Dad. That was your work.
d: It was a car.`, o: [
      ['Why didn\'t you tell me?', `d: You were eight. You'd have said no.
m: I would have said no.
d: So.
w: He walked to work for two years. Two years!
d: It's good for the legs.`, { fam: 14 }, T.h, 'taxi'],
      ['I\'m buying you another one.', `d: What would I do with a taxi?
m: Drive it.
d: My knees are finished.
d: What color?
w: Don't you dare.`, { fam: 9 }, T.c, 'newtaxi'],
      ['Was it worth it?', `d: Ask me when the season's finished.
m: Dad!
d: You're doing all right. You lift too early in the rain, but you're doing all right.`, { fam: 11 }, T.f, 'taxi']] },
    { a: `w: He's got a box.
d: I haven't got a box.
w: On top of the wardrobe. Every newspaper. He cuts them out with my good scissors.
d: They're not your scissors.
m: You've got a box, Dad?
w: The bad ones too. He writes on them.`, o: [
      ['Can I see it?', `d: It's not in order.
w: It's in order! He's got dividers!
d: Bring the chair, then. It's high up.`, { fam: 13 }, T.h, 'box'],
      ['What do you write on the bad ones?', `d: Corrections.
m: Like what?
d: This one says you were at fault. You were not at fault. I've put the lap number.`, { fam: 11, love: 1 }, T.f, 'box'],
      ['It\'s all right, you don\'t have to show me.', `d: It's only paper.
m: I know.
d: You can look when I'm asleep.`, { fam: 10 }, T.s]] },
    { a: `d: That race. The next one. Is there a bus?
m: To the circuit? Yeah. Why?
w: Why! He's asked three people about the bus!
d: I was asking in general.
w: He's bought a hat.`, o: [
      ['Dad. I\'ll get you a seat.', `d: Not with the big people. I don't want to talk to anybody.
m: Where do you want to be?
d: By the wall. Where I can see your hands.`, { fam: 18, love: 2 }, T.h, 'come'],
      ['Let me see this hat.', `w: Go and put it on. Go on!
d: It's for the sun.
m: Dad, that's a lot of hat.
d: The man said it was the last one.`, { fam: 16 }, T.c, 'come'],
      ['Who\'s going to sweep the yard?', `w: I'll sweep it. I'll watch the two of you on the television and I'll sweep it.`, { fam: 17 }, T.f, 'come']] }
  ],
  kids: [
    { a: `w: Can I ask you something? Everyone keeps telling me to be patient.
m: Who's everyone?
w: Coach. My dad. The man who does the tires. I don't even know what it means. Do I just go slower?
m: No.
w: Then what do I do?`, o: [
      ['I crashed a lot before I worked it out.', `w: How many's a lot?
m: Eleven karts.
w: Eleven? My dad cried about one.`, { love: 1 }, T.h],
      ['Only when you\'re passing. That\'s it.', `w: Just then?
m: Wait one more corner than you want to.
w: One more corner. Okay. One more corner.`, { love: 1 }, T.f],
      ['Watch who\'s quick on the last lap.', `w: Not the first lap?
m: Anyone can be quick on the first lap.
w: I'm really quick on the first lap.
w: Oh.`, {}, T.c]] },
    { a: `w: Did they tell you about last week?
m: They said you had an off.
w: I'm fine. Everyone's being weird about it. I'm totally fine.
m: Which corner?
w: The fast left. I just brake a tiny bit earlier there now. It's only there.`, o: [
      ['I\'ve got a corner like that.', `w: Really? Still?
m: Four years now.
w: Is it a famous one? You don't have to say. Is it, though?`, { love: 2, kid: 3 }, T.h],
      ['Come on, let\'s walk it.', `w: Now? On foot?
m: Show me where you turned in.
w: Here. No, here. Huh. It's actually really wide.`, { kid: 4, energy: -2 }, T.c],
      ['So brake later.', `w: Yeah. No, yeah. I know.
m: You know how to do it.
w: Yeah.`, { kid: 1 }, T.f]] },
    { a: `w: My mum said to give you this.
m: What is it?
w: It's from school. It's the exams or the championship, they said I can't miss three weeks. Mum and Dad keep arguing about it, so they said ask you.
m: They said ask me?
w: I think they just wanted to stop arguing.`, o: [
      ['Do the exams.', `w: Are you serious?
m: The kart'll be here in three weeks.
w: You sound exactly like my mum. Fine. But you're telling her you said it.`, { love: 3, kid: 1, fam: 2 }, T.h, 'school'],
      ['Do you want me to talk to the school?', `w: You'd come to my school?
m: If it helps.
w: Can you come at lunch? When everyone's outside?`, { love: 4, energy: -4 }, T.c, 'school'],
      ['What do you want to do?', `w: Race.
m: Have you told them that?
w: They didn't ask that part.`, { kid: 3 }, T.f, 'kart']] },
    { a: `w: Okay so you can't be angry.
m: What did you do?
w: Look at the board.
m: That's my time. That's been up there since I was your age.
w: It's second now.
m: By how much?
w: Seven tenths. Sorry. I'm not sorry. I'm a bit sorry.`, o: [
      ['That\'s brilliant, {n}.', `w: You're not even a bit annoyed?
m: I'm quite annoyed.
w: Yes! I knew it!`, { love: 4, kid: 4 }, T.h],
      ['Give me your helmet.', `w: Now? You won't fit in my kart!
m: Hold my jacket.
w: Dad! Dad, get your phone!`, { love: 3, kid: 3, energy: -4 }, T.f],
      ['Show me how you did the hairpin.', `w: You want me to show you?
m: I was never any good at it.
w: Okay. This is so weird. So you go in deeper than you think.`, { love: 4, kid: 4 }, T.c]] }
  ]
};

// ---------- when the story has been told, there is still today ----------
export const TODAY = {
  sim: [
    { a: `w: The new tire model came in this morning.
m: Is it better?
w: It's different. Don't tell me what you think until you've done ten laps.`, o: [
      ['It feels slower.', `w: It's two tenths quicker. That's why I said ten laps.`, { sim: .2 }, T.h],
      ['What should I look for?', `w: The third lap. That's where the old one lied to us.`, { sim: .3 }, T.c],
      ['I\'ll do twenty.', `w: Then I'm getting a sandwich.`, { sim: .4, energy: -3 }, T.f]] },
    { a: `w: Can I ask you about turn four?
m: At {place}?
w: You lift there. Every lap, a tiny bit. {mate} doesn't.`, o: [
      ['Show me {mate}\'s lap.', `w: Here. Watch the throttle. There. That's all it is.`, { sim: .4 }, T.h],
      ['I don\'t trust the rear there.', `w: Okay. That's useful. I'll tell them, and then you can stop lifting.`, { team: 2 }, T.c],
      ['I won\'t lift on Sunday.', `w: I'll be looking.`, { sim: .2, fans: 1 }, T.f]] },
    { a: `w: I'm leaving at five today. My sister's visiting.
m: I didn't know you had a sister.
w: I've got three. You've never asked.`, o: [
      ['What are they like?', `w: Loud. I think that's why I do this.`, { team: 2 }, T.h],
      ['Then we\'d better start.', `w: Yes. Thank you.`, { sim: .2 }, T.c],
      ['Go now. I\'ll run it on my own.', `w: You don't know how to turn it on.
m: No, I don't.`, { team: 2, love: 1 }, T.f]] },
    { a: `w: Do you want the good news or the tire news?
m: Tires.
w: They last three laps longer if you're gentle at the start.`, o: [
      ['I\'m never gentle at the start.', `w: I know. I've got a graph of it.`, {}, T.h],
      ['What\'s the good news?', `w: They fixed the coffee machine.`, {}, T.c],
      ['Let me run it again.', `w: Ten minutes. Then I'm pulling the plug out of the wall.`, { energy: -2 }, T.f]] },
    { if: (l, t) => t.n > 2, a: `w: Marit says hi.
m: She actually said hi?
w: She said, is {me} still overdriving the front. I'm translating.`, o: [
      ['Tell her yes.', `w: I already did.`, { team: 1 }, T.h],
      ['How is she?', `w: Good. She's bought a boat. She says it understeers.`, {}, T.c],
      ['Tell her I\'m quicker now.', `w: She'll ask for the data.
m: So send her the data.`, {}, T.f]] }
  ],
  factory: [
    { a: `w: Look at this. It came back from the last race like this.
m: What did I hit?
w: A stone. This big. Two millimeters to the left and it's in the radiator.`, o: [
      ['So I was lucky.', `w: We were lucky. You were driving.`, { team: 2 }, T.h],
      ['Can we put something over it?', `w: I've drawn something. Sixty grams. I'll show it to them tomorrow and they'll say no.
m: I'll say yes first.`, { team: 4 }, T.c],
      ['Can I keep the stone?', `w: It's yours. I've put it in a bag with the date on.`, { team: 2, love: 1 }, T.f]] },
    { a: `w: They want this one by Friday.
m: Can you do it?
w: I can do it by Saturday. They know it's Saturday. They just like saying Friday.`, o: [
      ['What would help?', `w: Another pair of hands. You've got two.`, { build: -.5, energy: -4, team: 3 }, T.h],
      ['I\'ll tell them it\'s Saturday.', `w: Would you? They'll believe it from you.`, { team: 4 }, T.c],
      ['Friday would be good, though.', `w: Everybody's a comedian.`, { team: -1 }, T.f]] },
    { a: `m: Who's that in the photograph?
w: That's the first car we built here. Eleven of us. We had one drill.
m: Did it finish?
w: It finished last. We had a party.`, o: [
      ['You should have a party when we finish eleventh.', `w: We did. You went home early.`, { team: 3 }, T.h],
      ['Is the car still here?', `w: Under that sheet. Nobody's allowed to touch it. You can touch it.`, { team: 5 }, T.c],
      ['We\'re not finishing last any more.', `w: No. But it was a good party.`, { team: 2, fans: 1 }, T.f]] },
    { a: `w: It's ten past three. You know that?
m: In the morning?
w: We order food about now. You want something?`, o: [
      ['I\'ll get it. What\'s everyone having?', `w: You'll regret that. Sam has two dinners.`, { team: 4, purse: -.01 }, T.h],
      ['When do you lot go home?', `w: When it's dry.
m: When's it dry?
w: Six.`, { team: 2 }, T.c],
      ['Give me something to do.', `w: Hold that. Not like that. Like you're not scared of it.`, { team: 3, energy: -4 }, T.f]] },
    { a: `w: New one's on the scales. Guess.
m: Lighter?
w: Guess how much.`, o: [
      ['Fifty grams.', `w: Fifty-five! Who told you?`, { team: 2 }, T.c],
      ['Can I help you fit it?', `w: You can hold the torch.
m: I always hold the torch.
w: You're good at it.`, { team: 3 }, T.h],
      ['Is it going to break?', `w: Not if you leave it alone.`, { team: 1 }, T.f]] }
  ],
  fans: [
    { a: `w: This man's come from the coast. Nine hours. Tell him, sir.
m: Nine hours? Thank you for coming.
w: He doesn't want a picture. He just wanted to see if you're tall.`, o: [
      ['Am I?', `w: He says you're all right.`, { love: 3 }, T.h],
      ['Come and see the garage, sir.', `w: Him? Now? He's holding my sandwich!`, { love: 5, energy: -2 }, T.c],
      ['Taller than on television.', `w: That's what I said!`, { love: 2, fans: 1 }, T.f]] },
    { a: `w: They've moved the fence back two meters.
m: Why?
w: Safety. Now I have to shout.
m: You were shouting before.`, o: [
      ['I\'ll ask them to move it.', `w: Don't make trouble. Ask them nicely.`, { love: 3, stew: -1 }, T.h],
      ['I\'ll come to your side of it, then.', `w: You can't, there's a rope. He's lifting the rope! Look at this!`, { love: 5, energy: -2 }, T.f],
      ['It is safer.', `w: I know it's safer. I'm allowed not to like it.`, { love: 1, stew: 1 }, T.c]] },
    { a: `w: Is it true you get lost?
m: Who told you that?
w: It was in the paper. My brother read it to me.`, o: [
      ['In car parks. All the time.', `w: Same! We lost our whole car at the airport!`, { love: 2 }, T.h],
      ['Never on a circuit.', `w: Yeah, but that's a circle.`, { love: 1 }, T.f],
      ['Which paper?', `w: I don't know. The one with the crossword.`, { love: 2 }, T.c]] },
    { a: `w: You should've come in earlier on Sunday.
m: Should I?
w: Two laps earlier! I was shouting it!`, o: [
      ['You\'re probably right.', `w: Did everybody hear that? I was right!`, { love: 3, team: -1 }, T.h],
      ['Come and tell the pit wall.', `w: Really? Now? Somebody hold my bag!`, { love: 2, fans: 1 }, T.f],
      ['I\'ll listen out for you next time.', `w: I'll bring the megaphone.`, { love: 1 }, T.c]] }
  ],
  sponsors: [
    { a: `w: I've been asked to get you to say a sentence.
m: What sentence?
w: I've written it down. I'm sorry about the word "synergy."`, o: [
      ['I\'ll say it, but in my own words.', `w: I was rather hoping you'd say that.`, { spons: 5, love: 1 }, T.h],
      ['Give it here. I\'ll do it in one take.', `w: You've done this before.
m: Once. It was about shampoo.`, { spons: 6 }, T.c],
      ['I\'m not saying "synergy," Victor.', `w: No. I don't think I would either.`, { spons: -1, love: 2 }, T.f]] },
    { a: `w: How are you? I mean apart from the car.
m: I'm okay. Tired.
w: I ask because nobody in these meetings ever does, and I've started to notice.`, o: [
      ['Thank you for asking. How are you?', `w: My knee hurts and my daughter's learning the drums. So, fine.`, { spons: 4, energy: 2 }, T.h],
      ['I\'d like a month with no airports.', `w: I can't give you a month. I can give you pudding.`, { spons: 3, energy: 2 }, T.c],
      ['Ask me after Sunday.', `w: I'll write that down and I will.`, { spons: 3 }, T.s]] },
    { a: `w: The company's had an offer to sponsor a football team instead.
m: Are they thinking about it?
w: I told them a football team's got eleven people who might let you down, and you've only got one.`, o: [
      ['I\'ll try not to let you down.', `w: I know. That's what I told them next.`, { spons: 5 }, T.h],
      ['What would it take to keep you?', `w: A clean race and a nice photograph. We're quite simple, really.`, { spons: 4 }, T.c],
      ['Let them have the football.', `w: You don't mean that.
m: No.
w: Good. I've already ordered.`, { spons: -1, fans: 1 }, T.f]] },
    { a: `w: What do you actually think about, going past our sign?
m: Honestly?
w: Go on. I can take it.`, o: [
      ['That it\'s time to brake.', `w: So we're a landmark.
m: You're a very good landmark.
w: I can sell that.`, { spons: 5 }, T.h],
      ['It\'s a bit of a blur, Victor.', `w: An expensive blur.`, { spons: 2 }, T.c],
      ['That it should be bigger.', `w: Now that I can take back to the office.`, { spons: 4 }, T.f]] },
    { if: (l, t) => t.n > 3, a: `w: Dennis sends his love.
m: Is he coming on Sunday?
w: He's bringing his wife, two cousins and a flask.`, o: [
      ['Put them by the garage. I\'ll come and say hello.', `w: He'll never wash that hand.`, { spons: 5 }, T.h],
      ['Does he know how long it is?', `w: He's printed the timetable. He's laminated it.`, { spons: 3 }, T.c],
      ['Tell him we\'re going for the win.', `w: I'll tell him. He'll tell the entire golf club.`, { spons: 4 }, T.f]] }
  ],
  mate: [
    { a: `w: They've put us in rooms next to each other again.
m: I could hear you on the phone.
w: I could hear you snoring.`, o: [
      ['Who were you talking to?', `w: My grandmother. She's the only one who still asks what the food was like.`, { mate: .4 }, T.h],
      ['I don\'t snore.', `w: I've got a recording.`, { mate: .2, love: 1 }, T.f],
      ['I\'ll ask for another room.', `w: No, leave it. I like knowing somebody's there.`, { mate: .3 }, T.c]] },
    { a: `w: Did you change your brake balance on Friday?
m: Why?
w: Because I've been trying to work out where you found those two tenths, and it's that or you're a better driver than me.`, o: [
      ['Two clicks forward. Try it.', `w: You're just going to tell me?
m: You'd have found it by Sunday.
w: I'd have found it by Tuesday. Thanks.`, { mate: .6, team: 3 }, T.h],
      ['It\'s in the data. Go and look.', `w: I did look. There's a lot of data.`, { mate: .1 }, T.c],
      ['It isn\'t the brakes.', `w: Right. Okay. Good. Great.`, { mate: -.2, fans: 1 }, T.f]] },
    { a: `w: I nearly rang you on Sunday night.
m: Why didn't you?
w: It was two in the morning. I just couldn't stop thinking about the start.`, o: [
      ['Ring me next time. I was awake as well.', `w: Were you?
m: I was thinking about the start.`, { mate: .6 }, T.h],
      ['What about it?', `w: I left you no room. I didn't know if you knew.
m: I knew.
w: Okay. Sorry.`, { mate: .5 }, T.c],
      ['I sleep fine.', `w: Nobody sleeps fine.`, { mate: -.1 }, T.s]] },
    { a: `w: Catch.
m: What is it?
w: Last orange. It was that or the weird pear.`, o: [
      ['Half each.', `w: You peel it. I don't want it on my gloves.`, { mate: .3 }, T.h],
      ['Catch this, then.', `w: Ow! Okay. Okay, you asked for it.`, { mate: .3, energy: 2 }, T.f],
      ['What\'s wrong with the pear?', `w: It's been there since testing.`, { mate: .1, love: 1 }, T.c]] },
    { a: `w: What would you do if this stopped tomorrow?
m: Stopped how?
w: I don't know. You wake up and there's no race.`, o: [
      ['Bread. I\'d bake bread.', `w: You'd be up at four every day.
m: I'm up at four now.`, { mate: .4 }, T.h],
      ['I don\'t think about it.', `w: Yeah, you do. I can hear you thinking about it.`, { mate: .1 }, T.s],
      ['Race something else.', `w: Like what?
m: Lawnmowers. Anything.
w: I'd beat you on a lawnmower.`, { mate: .3 }, T.f]] }
  ],
  rest: [
    { a: `n: It's raining. Somebody's left their washing out on the balcony across the road.
u: Is that yours?
m: No! Is it yours?
u: It's nobody's! I've rung all the bells!`, o: [
      ['I\'ll go down and get it.', `u: Take the umbrella by the door! It's mine! Bring it back!`, { energy: 2, love: 1 }, T.h],
      ['It\'ll dry.', `u: That's what my wife used to say!`, { energy: 4 }, T.c],
      ['~Sit and listen to the rain.', `n: The saxophone starts again, very quietly.`, { energy: 6 }, T.s]] },
    { a: `n: Your phone rings four times. You turn it over so you can't see it.
m: Not tonight.
n: It stops. The street's quiet.`, o: [
      ['Leave it there until morning.', `n: You sleep for nine hours.`, { energy: 7 }, T.s],
      ['Check it once.', `n: It was your mum. She wanted to know if you'd eaten.`, { energy: 2, fam: 3 }, T.h],
      ['Turn it off.', `n: It makes the little noise it makes, and then nothing.`, { energy: 6 }, T.c]] },
    { if: (l, t) => t.n > 3, a: `w: Are you busy?
m: Does it look like it?
w: No. That's why I came down. I've started a new one. It's got sharps in it.`, o: [
      ['Play it for me.', `w: It's not ready.
m: I won't laugh.
w: You laughed at the last one.`, { energy: 3 }, T.h],
      ['How\'s the dog?', `w: Fat. Somebody's been giving him cheese.
m: That's terrible.
w: You've got cheese on your sleeve.`, { energy: 3 }, T.c],
      ['Sit down a minute first.', `w: I'll get the other chair.`, { energy: 4 }, T.s]] },
    { if: (l, t) => t.n > 1, a: `u: Are you watering that plant?
m: I watered it yesterday!
u: You watered it on Sunday! I can see it from here!`, o: [
      ['Do you want it?', `u: Put it by my door! You can have it back when it's alive!`, { energy: 3 }, T.h],
      ['Fine, I\'m doing it now.', `u: Not so much! You'll drown it!`, { energy: 3 }, T.c],
      ['Goodnight, Mr. Ade!', `u: It's seven o'clock!`, { energy: 4 }, T.s]] }
  ],
  train: [
    { a: `w: You favor your left.
m: Do I?
w: Right leg does the brake, left leg does nothing. So you walk like this.
m: I don't walk like that.`, o: [
      ['How do I fix it?', `w: One leg at a time. You'll hate it.`, { fit: 3 }, T.h],
      ['Nobody\'s ever noticed.', `w: Nobody's ever had to keep you in one piece.`, { fit: 2 }, T.c],
      ['As long as the right one works.', `w: It works until the left hip goes. Then nothing works.`, { fit: 2 }, T.f]] },
    { a: `w: Put your hand in there.
m: That's ice.
w: Three minutes. Talk to me. What did you have for breakfast?`, o: [
      ['Eggs. Toast. This really hurts.', `w: How many eggs?
m: Two.
w: Good. Two minutes.`, { fit: 3 }, T.h],
      ['Why are we doing this?', `w: So when the car's on fire you can still find the buckle.`, { fit: 3 }, T.c],
      ['I can do four.', `w: I didn't ask for four. Three.`, { fit: 3, love: 1 }, T.f]] },
    { a: `w: I watched your last stint. You were holding your breath in the corners.
m: I do that?
w: Every fast one. By the end you'd been under water for about nine minutes.`, o: [
      ['Teach me not to.', `w: Hum. I'm serious. You can't hum and hold your breath.`, { fit: 4 }, T.h],
      ['It helps me concentrate.', `w: It helps you faint.`, { fit: 2 }, T.c],
      ['Nine minutes is pretty good.', `w: Don't be proud of it.`, { fit: 2, love: 1 }, T.f]] },
    { a: `m: What are you writing?
w: Numbers.
m: Are they good numbers?
w: Get on.`, o: [
      ['So, are they good?', `w: They're better.
m: Than what?
w: Than I said they'd be. Don't get excited.`, { fit: 2 }, T.h],
      ['Let\'s go again.', `w: You sure?
m: No.
w: Okay.`, { fit: 3, energy: -3 }, T.f],
      ['I can\'t feel my legs.', `w: They're there. I checked.`, { fit: 2, love: 1 }, T.c]] },
    { a: `w: You know what day it is?
m: Leg day.
w: Every day's leg day. It's my birthday.`, o: [
      ['Happy birthday, Dara!', `w: Thanks. Ten more, incline on six.`, { fit: 2, love: 1 }, T.h],
      ['How old are you?', `w: Old enough to still beat you on that thing.`, { fit: 2 }, T.f],
      ['So do we finish early?', `w: No. It means I pick the music.`, { fit: 2 }, T.c]] }
  ],
  home: [
    { a: `w: Your father's made a stool.
d: It's only a stool.
w: It's got four different legs.
d: They're the same length.`, o: [
      ['Can I have it?', `d: What for?
m: To sit on, Dad.
d: I'll sand it first.`, { fam: 7 }, T.h],
      ['Who\'s it for?', `d: Whoever comes.
w: He means you.`, { fam: 6 }, T.c],
      ['Is it safe?', `d: Sit on it.
m: It's wobbling.
d: The floor's wobbling.`, { fam: 5 }, T.f]] },
    { a: `w: The boy next door wants to be a driver now.
m: How old is he?
w: Six. He's tied a cushion to his head. I told his mother it's your fault.`, o: [
      ['I\'ll go and say hello.', `w: Take him something. Not sweets. His mother's had enough.`, { fam: 5, love: 2 }, T.h],
      ['Tell her I\'m sorry.', `w: I did. She said at least he's sitting down.`, { fam: 4 }, T.c],
      ['Is he quick?', `d: He's late on the brakes.`, { fam: 5 }, T.f]] },
    { a: `w: You can help me with these beans.
m: How do I do it?
w: You've done it a thousand times. Like that. Pull the string off.
m: I'd forgotten.`, o: [
      ['It\'s nice, this.', `w: It's beans.
m: I know.
w: Okay. Pull your chair in.`, { fam: 7, energy: 4 }, T.h],
      ['Is Dad not helping?', `d: I grew them.`, { fam: 5, energy: 2 }, T.c],
      ['What\'s the news from everybody?', `w: How long have you got? Your cousin's moved again. Start with that bowl.`, { fam: 6, energy: 2 }, T.s]] },
    { a: `w: Are you eating? When you're away?
m: Mum.
w: It's a question.`, o: [
      ['Not great, no.', `w: I knew it. I've packed four boxes.
m: I can't take soup on a plane.
w: It's frozen.`, { fam: 5, energy: 3 }, T.h],
      ['Every day.', `w: Eating what?
m: Food.
d: That's not an answer.`, { fam: 3 }, T.c],
      ['I miss your cooking.', `w: You hear that? You never say that.
d: I say it.
w: When?`, { fam: 6 }, T.h]] },
    { a: `d: I've marked something on the map.
m: What map?
d: The circuit. The next one. Here. Everybody lifts there.`, o: [
      ['And you don\'t think I should?', `d: I drove a taxi for thirty years. I'm only telling you what I see.`, { fam: 5, sim: .25 }, T.h],
      ['I\'m already flat there, Dad.', `d: Are you?
m: Since last year.
d: Good. I'll rub it out.`, { fam: 5 }, T.f],
      ['Can I keep this?', `d: I've got another one.
w: He's got six.`, { fam: 6 }, T.c]] }
  ],
  kids: [
    { a: `w: Everyone at my school thinks I'm lying.
m: About what?
w: About knowing you.`, o: [
      ['Give me your phone. What\'s their group called?', `w: It's called, um. It's got a rude name. Just say hi.`, { love: 3, kid: 1 }, T.h],
      ['Does it matter what they think?', `w: No. A bit. Yes.`, { kid: 2 }, T.c],
      ['Win something, then they\'ll believe you.', `w: That's what my dad said.`, { kid: 2 }, T.f]] },
    { a: `w: What do you do when someone's faster than you and it's not the kart?
m: Who is it?
w: I don't want to say. He's here.`, o: [
      ['Follow him for three laps and look.', `w: At what?
m: Where he stops looking at the corner and starts looking at the exit.
w: Oh. Okay. That's a real answer.`, { kid: 4 }, T.h],
      ['Ask him.', `w: Ask him?
m: People like being asked.`, { kid: 3, love: 1 }, T.c],
      ['Get annoyed. Then get faster.', `w: I've done the first part.`, { kid: 2 }, T.f]] },
    { a: `w: I made you something. It's a sticker. It's got your number on.
m: Where should I put it?
w: You don't have to put it anywhere.`, o: [
      ['On the car. Where nobody can see it but me.', `w: On the actual car?
m: On the actual car.
w: Okay. I'm going to go and tell my mum. I'll be back.`, { love: 4, kid: 2 }, T.h],
      ['On my helmet case.', `w: That's good. That's better than the fridge.`, { love: 2, kid: 1 }, T.c],
      ['How much do these weigh?', `w: I weighed it! Point two!`, { kid: 2 }, T.f]] },
    { a: `w: What were you like when you were my age?
m: Loud.
w: Like, good loud?`, o: [
      ['No. Wrong about everything.', `w: That's actually really helpful.`, { kid: 1, love: 1 }, T.h],
      ['Quick, though.', `w: Coach said you'd say that.`, { kid: 1 }, T.f],
      ['Smaller.', `w: Everyone's smaller when they're, okay. Fine.`, {}, T.c]] },
    { a: `w: Can you teach me the thing?
m: What thing?
w: Where you look like you're going down the inside and then you don't.`, o: [
      ['You have to believe it yourself first.', `w: So I trick myself?
m: Kind of.
w: That's so weird. Let me try it.`, { kid: 2 }, T.h],
      ['Walk it with me.', `w: You be the other kart.
m: What noise do I make?
w: No noise! Just stand there!`, { kid: 2, energy: -2 }, T.c],
      ['Who are you going to use it on?', `w: Bassey.
m: What did Bassey do?
w: Bassey knows.`, { kid: 1 }, T.f]] }
  ]
};
// if Kunle took the other job
export const BOLA = { a: `w: Hi. Kunle's not here. He finished on Friday.
m: Nobody told me.
w: He left his torch for whoever got the bench. That's me. I'm Bola.`, o: [
  ['What do you need, Bola?', `w: Honestly? Lights. And for people to stop asking me where Kunle keeps things.`, { team: 4 }, T.h],
  ['Did he say anything?', `w: He said you'd ask.
m: And?
w: He said check the left front. You always hit the left front.`, { team: 1 }, T.c],
  ['I\'ll let you work.', `w: Okay. Nice to meet you.`, {}, T.s]] };
// pictures in the family album
export const ALBUM = {
  kart: `w: You wouldn't take that helmet off. I washed you with it on.
m: That's not true.
d: It's true.`,
  podium: `w: Your aunty's got this one on her wall. She tells people she taught you to drive.
m: She doesn't have a licence.
w: She doesn't tell them that part.`,
  best: `d: P{pos}.
m: It was a good day, Dad.
d: You could have had one more.`,
  bad: `w: I don't like this one.
m: Why's it in the album, then?
w: So I remember to ring you.`,
  last: `w: You look tired here.
m: I was tired.
w: You look tired now.`,
  yard: `d: Who took this?
w: I did. From the kitchen.
m: Dad, you're holding the broom like a guitar.
d: Turn the page.`,
  taxi: `d: Good car.
m: What happened to it?
d: Somebody bought it.`,
  sold: `d: Good car.
m: I'm sorry, Dad.
d: Why? I got a kart for it.`
};
// turns a block into lines: [who, text, movement]
export const read = (s, v = {}) => !s ? [] : s.trim().split('\n').map(l => { const m = l.trim().match(/^([a-z])(?:\((\w+)\))?: (.+)$/); return [m[1] === 'm' ? 'me' : m[1], fill(m[3], v), m[2]]; });
export const fill = (s, v) => s.replace(/\{(\w+)\}/g, (a, k) => v[k] ?? a);

// ---------- the people who came after ----------
// Tobi stands at the gate while Remi is away. He does things his own way.
export const TOBI = {
  first: `w: Hi. Hello. I'm not taking her spot, I'm just standing in it.
m: Remi's spot?
w: She told me. She told me four times. I'm Tobi. I'm meant to shout when you come out, but I'm not very good at it.`,
  hello: [`w: I shouted. Did you hear it?
m: No.
w: Okay. I'll work on it.`, `w: I've made a list. So nobody gets missed.
m: That's a good idea.
w: It was Remi's idea. She sent it to me.`, `w: They're very well behaved today.
m: How did you manage that?
w: I said please.`],
  seen: {
    win: `w: You won. I didn't know what to do with my arms.
m: What did you do?
w: I hugged a policeman.`, podium: `w: Third step, second step, it all counts, doesn't it?
m: It does.
w: My mum's got a photo of the television.`, climb: `w: I lost count of how many you passed.
m: So did I.
w: The lady next to me didn't. She's got it written down.`, drop: `w: It wasn't very good, was it?
m: No. It wasn't.
w: Okay. Most of them are still here, though. Look.`, dnf: `w: We waited for an hour after. To see if you'd come out.
m: I didn't know. I'm sorry.
w: It's fine. Somebody had biscuits.` },
  today: [
    { a: `w: Remi rang. She asked if the tape on the fence is holding.
m: Is it?
w: It's raining, and I've been holding it since ten.`, o: [
      ['Go and get warm. I\'ll hold it for a bit.', `w: You can't hold it, you're, okay. Okay. Five minutes.`, { love: 5, energy: -3 }, T.h],
      ['I\'ll find you some better tape.', `w: She said you'd say that. She said get the silver one.`, { love: 3 }, T.c],
      ['Tell her it\'s fine.', `w: She'll ask for a picture.`, { love: 1 }, T.f]] },
    { a: `w: Can I ask you something? Do you get nervous, coming out here?
m: Here? A bit.
w: Me too. And I'm only holding the pens.`, o: [
      ['What are you nervous about?', `w: That I'll get somebody's name wrong. They tell me and then it goes.`, { love: 3 }, T.h],
      ['It gets easier.', `w: Does it?
m: No. But you get used to it.`, { love: 2 }, T.c],
      ['You\'re doing fine, Tobi.', `w: You remembered my name.`, { love: 4 }, T.s]] },
    { a: `w: Two people got engaged in the queue.
m: Today?
w: About ten minutes ago. They asked if you'd sign the box.`, o: [
      ['Where are they?', `w: There. With the balloons. I don't know where they got the balloons.`, { love: 5, fans: 1 }, T.h],
      ['Get them some cake from hospitality.', `w: Am I allowed in hospitality?
m: You are now.`, { love: 4 }, T.c],
      ['In my queue? They must be bored.', `w: It is quite a long queue.`, { love: 2 }, T.f]] }]
};
// Bola has Kunle's bench. She came from boats and she says what she thinks, eventually.
export const BENCH = {
  seen: {
    win: `w: Well done.
m: Thank you, Bola.
w: I cried. I don't know why I'm telling you that.`, podium: `w: The floor held up.
m: The floor was brilliant.
w: I'll tell it.`, climb: `w: P{grid} to P{pos}, and nothing came back broken. Did you do that on purpose?
m: I tried to.
w: Keep trying.`, drop: `w: I've been through the car. There's nothing wrong with it.
m: No. It was me.
w: Okay. I'd rather know. Otherwise I take it apart again.`, dnf: `w: I've kept the pieces in order. In case you want to see what went first.
m: What went first?
w: The left front. He did warn me.` },
  hello: [`w: Evening. I'm nearly done with this one.
m: Take your time.
w: I am taking my time. That's why it's nearly done.`, `w: You can sit on that. Not that.
m: What's wrong with that one?
w: It's glued.`],
  today: [
    { a: `w: Can I change something?
m: What?
w: The way he laid out the tools. It's all right if you're two meters tall. I'm not.`, o: [
      ['It\'s your bench. Change it.', `w: I thought you'd want it left alone. Because of him.
m: He'd say the same.
w: He did, actually. I rang him.`, { team: 6 }, T.h],
      ['What do the others say?', `w: Ify's already moved hers.`, { team: 3 }, T.c],
      ['Will it make you quicker?', `w: By a day a month. I worked it out.`, { team: 4, build: -.5 }, T.f]] },
    { a: `w: I used to build boats.
m: Is it very different?
w: Nobody rings you in the middle of the night to ask if a boat's going to be quicker on Sunday.`, o: [
      ['Do you miss it?', `w: I miss the smell. This smells like a dentist.`, { team: 3 }, T.h],
      ['What did you learn from it?', `w: Water always finds the hole. So does air. Give me that lamp.`, { team: 4 }, T.c],
      ['So is it?', `w: Is it what?
m: Going to be quicker on Sunday.
w: Yes. A little bit.`, { team: 3, fans: 1 }, T.f]] },
    { a: `w: Somebody left me a note. In the third drawer. "Lift, then pull."
m: That's Kunle.
w: I've been fighting that drawer for two weeks. He could have said.`, o: [
      ['He probably thought you\'d find it.', `w: I did find it. Just now. After two weeks.`, { team: 3 }, T.h],
      ['Leave one for the next person.', `w: I'm not going anywhere.
m: Good.`, { team: 5 }, T.c],
      ['I\'ll get you a new drawer.', `w: Don't you dare. I've learned it now.`, { team: 3 }, T.f]] }]
};
