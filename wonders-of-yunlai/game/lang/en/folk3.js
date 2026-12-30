/* 由 tools/i18n/i18n.js 產生，不要手改 */ 'use strict';



(function () {
  const F = G.folk, S = () => G.st, fl = () => S().flags, sin = Math.sin, cos = Math.cos, { hero, beat, done, over, pick, near, talk, snack, ent, rnd } = F.kit, K = F.kit.K;

  const pop = () => done('lampPoplar') ? 1 : 0, bel = () => done('lampBell') ? 1 : 0, end = (L, more) => over() ? L.concat([more]) : L;
  let tk = {}; const turn = (id, L) => { tk[id] = (tk[id] == null ? -1 : tk[id]) + 1; return L[tk[id] % L.length]; };
  const hold = (icon, pages, cb) => { S().hold = icon; K.say(pages, () => { S().hold = null; if (cb) cb(); }, { who: null }); };


  Object.assign(F.WHO, {

    breadaunt: {
      hi: () => [['Fresh and hot! Careful!', 'Bread! Sesame bread!'], ['Third basket! So busy!', 'Caravan folks, line up!']][pop()],
      talk() {
        const L = [[['Fresh and hot! Lost it all on bowls? Have one on credit.'], ['I used to bake two hundred a day. Now twenty, and I eat half myself.'], [done('bowls') ? 'You beat the one with the bowls? Ha! About time!' : 'The bowl game next door? Eat first. You\'ll see better.']], [['The caravan took three baskets! I need more dough!'], ['Slap it on the oven wall. Go fast and you won\'t burn.', '...My hands stopped minding long ago.'], [over() ? 'Sun\'s up! Even dough rises faster!' : 'Take two along. In the desert, bread beats gold.']]][pop()];
        snack('breadaunt', L, ['5 silver each, restores a heart. Want one?', 'You\'re full and glowing! Come back hungry.', 'No rush. The oven\'s hot all day.', 'Short on cash? Pay me later. Oh, no, no, my other half would scold me. Next time!', () => `Here, this one's ${pick(['got the most sesame', 'got the crispiest edges', 'the roundest of the batch', 'still steaming'])}! Don't burn your tongue.`, '(Crisp, fragrant! You recovered one heart!)'], ['Buy one (5 silver)', 'Not yet']);
      }
    },
    gemman: {
      hi: () => fl().gem === 2 ? ['Marbles! Pretty marbles!', '1 copper! Three for 2!'] : fl().gem ? ['All sales final!', 'Ahem. Windy today, eh?'] : ['Heirloom Glow Pearl!', 'Friend, it\'s fate!'],
      talk() {
        const g = fl().gem, p = S().p;
        if (!g) return K.ask([turn('gem', ['A Glow Pearl! An heirloom! Shines at night. The only one for miles!', 'You\'re back! I always say good things call people back.']), 'It\'s fate! For you, just 30 silver!'], y => {
          if (!y) return K.say(['Good things don\'t wait! Well, this one has. Still hasn\'t sold.']); if (p.money < 30) { K.snd('no'); return K.say(['Oh dear, not even 30? Have a look, then. Looking\'s free.']); }
          p.money -= 30; K.snd('buy'); fl().gem = 1; hold('qpearl', ['Bought the Glow Pearl!', '(You cup it in your hands... No glow. You tap it. Tink, tink. It\'s glass.)'], () => K.say(['All sales final!', 'Ahem. No glow by day. At night... not much either. But it\'s so round! So big!'], null, { who: 'gemman' }));
        }, ['Buy (30 silver)', 'No thanks']);
        if (g === 1) return K.say(turn('gem1', [['Oh dear, all sales are fi-- Wait, you don\'t want a refund?', 'Good, good. It\'s big and round, so it makes a nice toy! Kids love that sort of thing.'], ['Still have it? You\'ve got a fine eye, friend.', 'I\'ve got a crate in my ca-- No, no! The only one for miles!']]));
        if (!fl().gemTold) { fl().gemTold = 1; return K.say(['You gave it to a kid, as a marble?', 'He called it the best in the world? A rainbow in the sunlight?', '(The Gem Trader strokes his beard, silent for a bit.)', '...Half a life of fakes, and someone truly loved one at last.']); }
        K.say(turn('gem2', [['No more Glow Pearls! Just marbles!', 'Fake gems, but real marbles. See? Not one word of a lie!'], [pop() ? 'The caravan buys them by the bag for their kids.' : 'No customers? I play marbles against myself, and I always win.', 'I sleep so well now. Odd, isn\'t it?']]));
      }
    },
    jargirl: {
      hi: () => [['Don\'t bump into me!', 'Can\'t spill... a drop...'], ['Brother\'s on the bridge.', 'Don\'t bump into me!']][pop()],
      say: () => end([[['The lake\'s a little lower than last year.', 'No one says it, but everyone knows.'], ['The trick with a jar? Look ahead, not down.', 'Eyes ahead, and your head stays steady.']], [['Camel bells ring, and my brother runs. Never for me, though.', 'As camels pass, he says hello to every single one.'], ['They say it\'s raining past the hills. The lake will refill.', 'I marked the shore with a twig. Today the water\'s up a finger!']]][pop()], ['At sunrise, the whole lake turns gold.', 'I watched so long, I forgot to put my jar down. My poor neck!'])
    },
    oldchess: {
      hi: () => ['Hush. I\'m thinking.', 'Hmm... Hmm...', 'Now, that\'s a good move.'],
      say: () => end([[['Chess is like the desert. Rush and you\'re lost.'], ['I led caravans once. Thirty camels, a month at a time.', 'Now I lead sixteen pieces. Three months, and no river crossed.']], [['Three months. The caravans are back, and we\'re not done.', 'When it\'s done, then what? No hurry.'], ['Hauling wears Kang out. He dozes off mid-game.', 'While he slept, I looked at his side. Didn\'t touch. Only looked.']]][pop()], ['Under those clouds, I couldn\'t see the board.', 'Now I can see it. Turns out I\'m losing.'])
    },
    porter: {
      hi: () => ['(Zzz... Zzz...)', 'Hm? Is it my turn?'],
      say: () => end([[['(Yawn) Is it my turn? Oh, still yours.'], ['No caravans, no cargo. No cargo, nothing but chess.', 'I\'d rather haul rocks. Rocks don\'t ponder.']], [['Sixty crates today! Chess? Tonight, tonight.'], ['My shoulders ache. It feels great!', 'Old Chess says I\'m thin. No, it\'s muscle!']]][pop()], ['The sun\'s so warm today. Perfect for... (Zzz... Zzz...)', '(He\'s asleep. Old Chess lays his own hat over his face.)'])
    },
    fiddler: {
      hi: () => [],
      talk() {
        const f = fl(), N = ['"Six Lanterns"', '"The Traveler"', '"Remember the Lamps"'];
        if (done('festival') && f.tune == null) return K.ask(['At the festival I played all night. By dawn, my hands had found a new tune.', 'It has no name. You\'ve traveled so far. Will you name it?'], i => { fl().tune = i; K.snd('solve'); K.say([`${N[i]}... ${N[i]}. Yes, that's the one.`, '(He closes his eyes and plays it all again. The whole teahouse falls silent.)']); }, N);
        if (f.tune != null) return K.say(turn('fid2', [[`${N[f.tune]}. Someone asks for it every day now.`, 'Who named it, they ask. Someone who\'s walked many roads, I say.'], ['The best sound, I\'ve learned, isn\'t the music.', 'It\'s that little hush when it\'s over.']]));
        K.say(turn('fid', pop() ? [['A new one, called "Home Again." Have a listen.', '(It moves like a camel\'s steps, nearer and nearer.)'], ['You ask if she ever came?', '...Swift brought a letter. When the plum trees bloom, she\'ll come to see me.']] : [['This is "Waiting for Someone." No one\'s come yet.'], ['I play it daily, so she\'ll know the way when she reaches the lake.', 'When she hears the fiddle, she\'ll know she\'s here.']]));
      }
    },
    innhost: {
      hi: () => [['Welco-- Oh. Just wind.', '(pat, pat) (pat, pat)'], ['Full! We\'re all full!', 'Shh! Guests are asleep!']][pop()],
      say: () => end([[['I make the beds every day. Someone might come today.'], ['Six beds. I try a new one each night.', 'Being my own guest beats having none.']], [['We\'re full! Truly! If you\'re sleepy, how\'s the floor?'], ['Last night six guests snored at once. Like thunder.', 'I listened at the door. So lovely.']]][pop()], ['The stars are back, and guests won\'t sleep inside.', 'So I moved the beds out. Every one.'])
    },

    coalboy: {
      hi: () => done('forge') ? ['Old Smith\'s in a hurry!', 'Coal\'s here!'] : ['Careful, I smudge!', 'Heave... ho!'],
      say: () => end([done('forge') ? ['The forge is lit! Old Smith nagged me three times!', 'The fourth time, he ran out to push. Ever seen him run? Me neither!'] : ['The forge is cold. I haul anyway, or my hands itch.', '"Who asked for this?!" yells Old Smith. Then he stacks it all, neat as can be.'], bel() ? ['When the Spinning Lantern\'s lit, everyone sees my sooty face!', 'But when I smile, my teeth look extra white!'] : ['My mom says I started out clean.', 'I washed, honest! The water got black. I stayed sooty.']], ['Morning\'s here. Coal\'s still sooty. So am I.', 'But I don\'t scare folks at midnight now!'])
    },
    belltuner: {
      hi: () => [],
      say: () => end([[['(Bong...) Your right foot\'s heavier than your left.', 'That\'s fine. You\'ve walked far.'], ['I don\'t see with my eyes. I see with my ears.', 'A cracked bell, a heavy heart... the sound tells all.']], [['(Bong...) So full today. The town\'s lantern is lit, isn\'t it?', 'Don\'t tell me. When it\'s lit, everyone\'s footsteps slow down.'], ['The Spinning Lantern makes a tiny sound. Click, click, click.', 'After half a year, I stood and listened till dawn.']]][bel()], ['(Bong...) Hear that? It carries so far.', 'Under the clouds, the sound would die halfway.'])
    },
    nailkid: {
      hi: () => ['Stop! Come back here!', 'Time to wind you up!'],
      say: () => end([[['Stop! Sister Qiao must wind you up!', 'Not you! The chicken!'], ['Your first year as an apprentice, you catch chickens.', 'When they come to me and I don\'t have to chase, I learn the next thing.']], [['Got it! Aw, I caught this one yesterday.'], ['I count under the Spinning Lantern. One turn is 24 clicks.', 'Sister Qiao praised my ears! Now, back to chickens.']]][bel()], ['Today a chicken walked up to me!', 'It ran down right at my feet. Does that count?'])
    },
    rivetkid: {
      hi: () => ['Check out my net!', 'Over there! Over there!'],
      say: () => end([[['You go left, I go right! Which way\'s your left?'], ['It\'s caught three chickens, two cats, and Nail 17 times.']], [['We made a new chicken that walks itself home! Probably.', 'Seen a bronze chicken wandering around anywhere else?'], ['Someday I\'ll make a flying net!', 'No running! I\'ll catch them lying down.']]][bel()], ['So bright! Shiny chickens are easy to find!', 'But they see me too, and run even faster!'])
    },
    washgear: {
      hi: () => [['Brighter, brighter...', 'Still no one needs them.'], ['This one\'s getting used!', 'Brighter! Brighter!']][bel()],
      say: () => end([[['I can polish all day. With no machine, what\'s the use?', 'But unpolished, they rust. Like people. Keep busy.'], ['The canal runs from Clockwork City. Little screws drift down.', 'Three big jars, all saved. They\'ll be useful yet.']], [['The Spinning Lantern\'s three gears? I shined those!', 'I got a whole afternoon to polish them first.'], ['Someone needed screws yesterday. All three jars, gone in a flash.', 'Those empty jars make me so happy.']]][bel()], ['Sun on gears, and rings of light on every wall.', 'Kids chase light now, not chickens.'])
    },
    wheelbot: {
      hi: () => ['Delivery. Please, move.', 'Hello. Hello. Hello.'],
      say: () => end([[['Delivery. Delivery. Please, make way.', '...You first, please.'], ['Cog, is younger. Wheels, is older.', 'Sister Qiao: wheels first, feet later. Wheels, faster.']], [['Delivery. Today, forty items.', 'Wheels, very happy. Probably.'], ['Spinning Lantern, has wheels too. It spins.', 'Wheels, can spin too. Look. (He spins once. The box rattles loudly.)']]][bel()], ['Sky, brighter. Wheels, sees farther.', 'Now, can deliver, even farther.'])
    }
  });



  const on = q => fl()['s_' + q] === 1, L = (id, q, k, hi, say, c) => (F.ASK[id] = F.ASK[id] || []).push({ k, hi, say, c: () => on(q) && !fl()['g_' + k] && (!c || c()) });
  const WOLF = () => beat('icepalace') && !fl().pup;
  L('oldchess', 'lampPoplar', 'camel0', 'Camels? Let me think.', ['Camels? I led caravans all my life. I know how they think.', 'In a sandstorm, the timid one hides behind rocks. There\'s a ring of big stones in southeast Mirage Desert. It\'ll be there.', 'Don\'t rush me. I\'m still thinking about this move.']);
  L('jargirl', 'lampPoplar', 'camel1', 'A camel? Maybe I did...', ['A camel? I saw one while I was out finding water!', 'Southwest, in the middle of the quicksand. It just stood there chewing! I was too scared to go near.', 'Quicksand pulls you down. Keep walking and don\'t stop!']);
  L('fiddler', 'lampPoplar', 'camel2', '(The fiddle pauses.)', ['Camel bells ring a touch lower than others. I can tell.', 'When the wind rises, it comes from the northeast, muffled, as if indoors.', 'There\'s a temple northeast. It must be sheltering inside.']);
  L('jargirl', 'herbs', 'date', 'Desert Dates? I know!', ['Dates? Under the poplar by the lake.', 'Just east, by the Waystation. The wind drops them, and my brother uses them as marbles.']);
  L('yamman', 'herbs', 'lotus', 'Snow Lotus? Seen it.', ['Snow Lotus? I picked one when young and gave it to my wife.', 'North in Frost Ridge, on the cliffs toward the Crystal Palace. The coldest spot, yet it blooms.', 'Pick gently. She still keeps hers pressed in a book.']);
  L('herbboy', 'herbs', 'shroom', 'Mushrooms? I went there!', ['Toxic Mushrooms! I was sent for some once. I ran home crying halfway.', 'It\'s in Shadow Swamp, on an islet between two poison bogs. The purple clump.', 'Please don\'t tell my master I cried.']);
  L('shoveler', 'wolf', 'wolf', 'A wolf pup? Yep.', ['A wolf pup? I saw tiny paw prints at the village gate yesterday.', 'They come down the road south from Frost Ridge, turn back, then circle beside it. It\'s scared to come down, I bet.', 'Go look. It must be cold and hungry.'], WOLF);
  L('snowball', 'wolf', 'wolf', 'I heard it go awoo!', ['Ooh, I know, I know! At night something goes "Awoo! Awoo!"', 'By the road to Frost Ridge! I\'d give it a snowball to play with, but Dad won\'t let me.', 'Walk really softly, okay? It gets scared!'], WOLF);
  L('belltuner', 'lampBell', 'cog0', '(Listening) A sound...', ['A gear? (He closes his eyes and listens.)', '...Northeast in Clockwork City, a blade-wheel gate turns. Behind it, a small courtyard.', 'With each pass of the blades, something goes "ting." That\'s no blade. It\'s a gear.'], () => beat('gearworks'));
  L('coalboy', 'lampBell', 'cog1', 'A gear? I almost had one.', ['A gear? I saw one in Clockwork City once!', 'The city\'s north has a conveyor belt. Whatever lands on it piles up at the far end.', 'I reached for it, and nearly rode in, cart and all!'], () => beat('gearworks'));
  L('wheelbot', 'lampBell', 'cog2', 'Gear. Wheels, saw one.', ['Gear. Shiny, round. Same as, Wheels.', 'Clockwork City, south, has pool. In pool, island. Gear, there.', 'Wheels, cannot cross. You, have feet. Please.'], () => beat('gearworks'));


  const MAIL = [['lampReed', 'reedbay'], ['lampThunder', 'drumvil'], ['lampSpring', 'hotspring'], ['lampPoplar', 'poplar'], ['lampBell', 'bellwork']];
  F.courierAt = f => { const m = MAIL.find(q => f['s_' + q[0]] === 2 && !f['mail_' + q[1]]); return m ? m[1] : 'hub'; };
  const NEWS = {
    reedbay: ['Thirty-two letters for Reedbay! All done!', 'Ah Zhu, the fish dryer, got seven from her cousin in Yunlai. Each one said, "Got any fish?"'],
    drumvil: ['Thunderstead\'s so steep, I thought I was delivering to the Thunder God.', 'The Mason got a three-year-old letter: "I\'ll come see your steps when the road opens." The sender beat it there.'],
    hotspring: ['So cold! But here, they see mail and offer me a foot soak.', 'Everyone writes the Spring Lady, "Is the bathhouse open?" She answers each: "Yes. Hurry over."'],
    poplar: ['Desert mail is awful. Sand in every letter.', 'The Fiddler\'s hands shook when he got his letter. He played a tune before he opened it.'],
    bellwork: ['A wooden guy\'s stealing my job! He carries forty at once!', 'But he can\'t knock. He just stands at the door until someone comes out. I kind of like that.']
  };
  const C0 = F.WHO.courier, B0 = F.WHO.beggar;
  F.WHO.courier = {
    hi: a => S().map !== 'hub' ? ['Mail\'s here!', 'Next stop, next stop!'] : fl().lastmail === 2 ? ['My bag\'s empty!', 'Any letters to send?'] : MAIL.every(q => fl()['mail_' + q[1]]) ? ['Who\'s this one for...?'] : C0.hi(a),
    talk() {
      const m = S().map, f = fl(); if (m !== 'hub') { f['mail_' + m] = 1; return K.say(NEWS[m].concat('There, my bag\'s a bit lighter. I\'m off!')); }
      if (!MAIL.every(q => f['mail_' + q[1]])) return K.say(turn('cour', C0.say()));
      if (f.lastmail === 2) return K.say(turn('cour2', [['My bag\'s empty! After three years, it feels strange.', 'That\'s okay. Tomorrow there\'ll be more. Everyone has things to say.'], ['Now I stop and say hello whenever I run past the Old Beggar.', 'I used to run too fast to see a thing.']])); if (f.lastmail === 1) return K.say(['Delivered! His hands shook more than mine.', 'You should go see him.']);
      const L2 = ['Earth God', 'Night Watchman', 'Old Beggar', 'I don\'t know either']; K.ask(['Just one left, the oldest, from my master. No name, only: "To the one who lights our lanterns every autumn."', 'I asked all six towns. They all remember, but no one knows where this person went.', 'You\'ve traveled more than me. Any idea who?'], i => {
        if (i === 0) return K.say(['The Earth God? I asked. He says he only watches the lanterns.']); if (i === 1) return K.say(['The Night Watchman? That\'s gongs. And I called three times. Still asleep.']); if (i === 3) return K.say(['Fair enough. No rush. It\'s already waited for years.']);
        f.lastmail = 1; K.snd('solve'); K.say(['The Old Beggar? By the store, always talking to his bowl?', 'I\'ve run right past him for three years...', 'I\'m going right now!']);
      }, L2);
    }
  };
  F.WHO.beggar = Object.assign({}, B0, { talk() {
    const f = fl(); if (f.lastmail !== 1) return B0.talk(); f.lastmail = 2;
    K.say(['(The Old Beggar holds a letter, yellowed, its creases nearly worn through.)', '"No festival this year. When the roads open, please come back. Everyone\'s waiting."...', 'Below are the six towns\' names, each in wobbly writing.', 'I thought they\'d all forgotten me.', hero('＠It was written long ago. It just couldn\'t reach you.', '＠They never forgot you. The letter was slow.'), done('festival') ? 'Yes... Lanterns lit, letter here. This autumn, nothing is missing.' : 'Good. This autumn, I\'d better wash my hands for lamplighting.']);
  } });


  const K0 = F.WHO.fatkid;
  F.WHO.fatkid = {
    hi: () => fl().gem === 2 ? ['Look at my giant marble!', 'It makes rainbows!'] : fl().gem === 1 ? ['Whoa! Yours is huge!'] : K0.hi(),
    talk() {
      const f = fl(), p = S().p; if (!f.gem) return K.say(turn('fat', K0.say(over() ? 2 : K.beat() >= 2 ? 1 : 0)));
      if (f.gem === 1) return K.ask(['Whoaaa! Your marble! It\'s bigger than my fist!', hero('＠It\'s a fake Glow Pearl. It won\'t glow.', '＠This is a fake Glow Pearl. No glow at all.'), 'Marbles don\'t need to glow! Trade for all my savings? 30 silver, saved since New Year\'s!'], y => { if (!y) return K.say(['Aww. Don\'t lose it, okay? I\'ll keep visiting it!']); f.gem = 2; p.money += 30; K.snd('great'); K.say(['(Tubby holds the big marble up to the sun.)', 'There\'s a rainbow! Look! A rainbow inside!', 'I\'m the boss of the whole town now! Yaya! Look at mine!'], () => K.toast('Traded it for 30 silver!', 2.2)); }, ['Trade', 'Not yet']);
      K.say(turn('fat2', [['I just polish it, three times a day!', 'Yaya wants it for a day for her pole. No way!'], ['At night I put it next to my pillow.', 'It really doesn\'t glow. But I know it\'s there.']]));
    }
  };


  Object.assign(F.HI, {
    boatwright: () => done('lampReed') ? ['Swish... One more coat!', 'Lacquered wood stays dry.'] : ['Tap, tap, tap...', 'Three planks to go...'],
    mason: () => done('lampThunder') ? ['There. That step\'s done.', 'Now a bit higher.'] : ['One step at a time.', 'This stone\'s loose.'],
    bathaunt: () => done('lampSpring') ? ['Nice and hot!', 'Welcome!'] : ['Not a drop of hot water.', 'Sigh... Closed again.'],
    camelman: () => done('lampPoplar') ? ['Easy now. Brushing time.', 'Ding-a-ling-a-ling.'] : ['Still no sign of them.', 'Ding-a-ling...'],
    teller: () => done('lampPoplar') ? ['And so, our hero...!', 'To be continued, folks!'] : ['Sigh... Old, old tales.'],
    smith: () => done('forge') ? ['Clang! Clang! Clang!', 'Make that fire hotter!'] : ['No metal, no apprentice.'],
    drumkid: () => ['Boom, ba-da...', 'One, two, three!'], fishkid: () => ['Bite, bite, come on!', 'Today\'s my big catch!'], snowkid: () => ['Snowman, are you cold?', 'Let\'s make him taller!'], cogboy: () => ['Click-clack.', 'One notch, two, three...']
  });


  Object.assign(F.WALK, {
    jargirl: { map: 'poplar', path: [[17, 17], [14, 16], [14, 9]], stop: 5, v: 24, block: ['Careful, it\'ll spill!', 'You go. I can\'t stop.'] },
    coalboy: { map: 'bellwork', path: [[5, 11], [16, 11]], stop: 5, v: 24, block: ['Careful, I smudge!', 'Can\'t stop! Can\'t stop!'] },
    wheelbot: { map: 'bellwork', path: [[11, 28], [23, 28]], stop: 5, v: 30, block: ['Please, make way.', '...You first, please.'] }
  });
  F.WALK.courier = { at: { hub: F.WALK.courier, reedbay: { path: [[10, 4], [10, 8]] }, drumvil: { path: [[17, 34], [9, 34]] }, hotspring: { path: [[29, 5], [28, 9]] }, poplar: { path: [[9, 18], [3, 18]] }, bellwork: { path: [[22, 11], [29, 11]] } } };
  for (const k in F.WALK.courier.at) F.WALK.courier.at[k] = Object.assign({ stop: 4, v: 40, block: ['Make way! Mail!'] }, F.WALK.courier.at[k]);
  const hen = e => { let b = null, d0 = 1e9; for (const o of S().ents) if (o.type === 'wind') { const d = Math.hypot(o.x - e.x, o.y - e.y); if (d < d0) { d0 = d; b = o; } } return b; };
  Object.assign(F.KIDS, { nailkid: { zone: [24, 16, 12, 6], v: 46, chase: hen }, rivetkid: { zone: [24, 16, 12, 6], v: 44, chase: e => Math.random() < 0.5 ? hen(e) : ent('nailkid') } });
  F.CHAT.push(
    { ids: ['oldchess', 'porter'], sets: () => [[[0, '...I\'ve got it.'], [1, 'Really?'], [0, 'Give me a minute.']], [[1, 'Old Chess, your move.'], [0, 'I know.'], [1, 'You said that yesterday.']], pop() ? [[1, '(Zzz... Zzz...)'], [0, 'Kang, check.'], [1, 'Huh? Where? Where?']] : [[0, 'Listen. Camel bells?'], [1, 'It\'s just the wind.'], [0, 'Mm. Just the wind.']]] },
    { ids: ['nailkid', 'rivetkid'], sets: () => [[[1, 'Gotcha!'], [0, 'That\'s me you caught!']], [[0, 'You go left!'], [1, 'Which left?'], [0, 'Not your chopstick hand!']], [[1, 'Where\'s the chicken?'], [0, 'It was right here.'], [1, 'You\'re sitting on it!']]] },
    { ids: ['breadaunt', 'gemman'], sets: () => [[[0, 'Did your pearl glow yet?'], [1, 'It\'s... warming up.']], [[1, 'A pearl for some bread?'], [0, 'Bread\'s real. No deal.']]] },
    { ids: ['cogboy', 'wheelbot'], sets: () => [[[1, 'Little brother. Hello.'], [0, 'Big brother. Hello.'], [1, 'Hello.']], [[0, 'How many, today, brother?'], [1, 'Many items.'], [0, 'Click-clack! Wow.']]] },
    { ids: ['drumkid', 'loudboy'], sets: () => [[[1, 'Little Drum! Your turn!'], [0, 'Boom, ba-da, boom!'], [1, 'Wow! Better than my dad!']], [[0, 'Can you be quieter?'], [1, 'THIS IS ME BEING QUIET!!']]] },
    { ids: ['snowkid', 'snowball'], sets: () => [[[1, 'Xueniu, catch!'], [0, 'Don\'t hit the snowman!']], [[0, 'Did he get taller?'], [1, 'You got shorter!'], [0, 'Did not!']]] },
    { ids: ['fatkid', 'polegirl'], sets: () => fl().gem === 2 ? [[[1, 'Let me see the rainbow!'], [0, 'Okay, just for a second!'], [1, '...Whoa.']]] : [[[0, 'I\'m missing a marble!'], [1, 'A monster ate it!'], [0, 'Then you\'re the monster!']]] }
  );

  const ring = (id, a, b, fn) => { F.ACT[id] = (e, dt, p) => { e.act = e.act == null ? rnd(1, 3) : e.act - dt; if (e.act > 0) return; e.act = rnd(a, b); if (near(e, p, 150, 100)) fn(e); }; };
  ring('belltuner', 7, 11, e => { K.snd('clang', 0.52, 0.4); if (!(e.sayT > 0) && Math.random() < 0.6) talk(e, 'Bong...', 1.6); });
  ring('smith', 1.6, 3.2, () => { if (done('forge')) K.snd('clang', 1.35 + Math.random() * 0.15, 0.28); });
  Object.assign(F.FLOAT, { fiddler: () => pop() ? ['♪', '♫'] : ['♪'] });


  const { Pen, R, TAU } = G.rig, C = G.npcKit.C, INK = '#2a1620';
  const DON = R('#4a4450 #746c78 #a49ca4 #ccc6c8 #f0ecea'), MUZ = R('#a89a98 #d4c8c0 #f4ece2 #fffaf4 #ffffff'), MANE = R('#1e1a26 #38323f #5c5460 #847c86 #b4acb4'), BLK = R('#0c0a14 #201c2c #38344a #5c5874 #9a98b8'), CLAY = R('#6a3620 #9c5a34 #cc8850 #ecb47c #ffdcb0'), BREAD = R('#7a3e14 #b4702a #e0a44c #f8d488 #fff0c4'), RUG = R('#4a1428 #842038 #bc3448 #e4687a #f8b4b8');
  F.PETS.donkey = { v: 14, step: 1.7, hi: 'Hee-haw!', pat: ['Pfffbt~', '(It nudges your hand with its nose.)'], paint(f, mode) {
    const p = new Pen(), a = f / 8 * TAU, walk = mode === 1, up = walk ? Math.abs(sin(a)) * 0.7 : 0, dn = mode === 2 ? 1 : 0, G2 = DON;
    p.begin().chain([[-12, -20 - up], [-16, -15 - up], [-15.4 + sin(a) * 0.8, -9 - up]], 1.4, 1).fill(G2, { r: 1.4, b: -0.04 }); p.begin().ell(-15.4 + sin(a) * 0.8, -7.4 - up, 1.8, 3).fill(MANE, { r: 1.6 });
    const leg = (x, k, b) => { const t = walk ? cos(a + k) * 3 : 0, u = walk ? Math.max(0, -sin(a + k)) * 1.8 : 0; p.begin().cap(x, -12, 2.4, x + t, -2.8 - u, 1.7).fill(G2, { r: 2.2, b }); p.begin().ell(x + t + 0.3, -1.4 - u, 2.2, 1.6).fill(MANE, { r: 1.5, b: 0.04 }); };
    leg(-7, Math.PI, -0.16); leg(8, 0, -0.16); p.begin().ell(0, -17 - up, 12.4, 6.8).fill(G2, { r: 5.4 }); p.begin().ell(1, -12.4 - up, 8, 2.4).fill(MUZ, { r: 2, edge: 0 }); p.begin().poly([[-6, -24.4 - up], [5, -24.4 - up], [6, -13 - up], [-7, -13 - up]]).fill(RUG, { r: 3, b: 0.04, paint: (x, y) => { const v = Math.floor(y + up + 60) % 6; return v === 0 ? C.GOLD[3] : v === 3 && Math.floor(x + 60) % 4 < 2 ? C.TEAL[3] : null; } }); leg(-8.6, 0, 0.04); leg(6.4, Math.PI, 0.04);
    const x = 14.6 + dn * 3, y = -29 - up + dn * 20; p.begin().cap(8.6, -19 - up, 4, x - 1.4, y + 1.6, 3).fill(G2, { r: 3.6, b: 0.02 }); p.begin().chain([[6.6, -24 - up], [(6.6 + x) / 2 - 1.6, (-24 - up + y) / 2 - 2], [x - 2.6, y - 4]], 1.8, 1.6).fill(MANE, { r: 1.7, b: 0.04 });
    for (const [q, r] of [[-2, f % 4 === 1 ? -1 : 0.4], [0.8, 0]]) { p.begin().poly([[x + q - 1.8, y - 2.6], [x + q - 2.4 + r, y - 12], [x + q + 1.8, y - 3]], true).fill(G2, { r: 1.7, b: q < 0 ? -0.12 : 0.06 }); p.px(x + q - 0.8 + r * 0.6, y - 7, '#d89aa0'); p.px(x + q - 0.8 + r * 0.8, y - 8, '#d89aa0'); }
    p.begin().ell(x, y, 4.6, 4).fill(G2, { r: 3.6, b: 0.08 }); p.begin().ell(x + 4.6, y + 2.6, 3.9, 3).fill(MUZ, { r: 2.6, b: 0.04, edge: 0.7 }); for (const [u, v] of [[1.2, -1.2], [2.2, -1.2], [1.2, -0.2], [2.2, -0.2]]) p.px(x + u, y + v, INK); p.px(x + 1.2, y - 1.2, '#ffffff'); p.px(x + 7, y + 1.8, '#7a5a5a'); p.px(x + 5.4, y + 4.4, '#8a6a68'); p.px(x + 6.4, y + 4.4, '#8a6a68'); return p.done(false);
  } };
  F.PETS.napcat = { v: 0, step: 1, still: 1, zzz: 1, pat: ['Purrrr...', '(The tip of its tail twitches.)'], paint(f) {
    const p = new Pen(), w = sin(f / 8 * TAU) * 0.5; p.begin().ell(0, -5.4 - w * 0.5, 10.4, 5.6 + w * 0.5).fill(BLK, { r: 5 }); p.begin().chain([[8.6, -3], [6, 0], [-1, 0.6], [-6, -0.6]], 2, 1.5).fill(BLK, { r: 1.9, b: 0.1 }); for (const q of [-2.6, 2.4]) p.begin().poly([[-6.4 + q - 2, -9], [-6.4 + q * 1.3, -13.6], [-6.4 + q + 2, -9]], true).fill(BLK, { r: 1.7, b: 0.06 }); p.begin().ell(-6.4, -6.4, 5.2, 4.2).fill(BLK, { r: 3.8, b: 0.1 });
    for (const q of [-9.4, -5.4]) { p.px(q, -7, '#a8a4c8'); p.px(q + 1, -7, '#a8a4c8'); } p.px(-6.6, -5, '#d88a98'); return p.done(false);
  } };
  const nang = (p, x, y, r) => { p.begin().ell(x, y, r, r * 0.42).fill(BREAD, { r: 2, b: 0.06 }); for (const [u, v] of [[-0.5, -0.1], [0, 0.1], [0.45, -0.1], [0.1, -0.24]]) p.px(x + u * r, y + v * r, '#fff6d8'); };
  F.STALLS.nang = { n: 8, paint(f) {
    const p = new Pen(), a = f / 8 * TAU, L = C.WOOD;
    p.begin().poly([[3, -16], [22, -16], [21, 0], [4, 0]]).fill(L, { r: 3, b: -0.06, paint: (x) => Math.floor(x + 60) % 6 === 0 ? L[1] : null }); p.begin().poly([[1, -19], [24, -19], [24, -15.4], [1, -15.4]]).fill(L, { r: 1.6, b: 0.14 }); p.begin().poly([[4, -17], [21, -17], [20, -9], [12.6, -6], [5, -9]], true).fill(C.TEAL, { r: 2.6, paint: (x, y) => Math.floor(y + 60) % 4 === 0 ? C.GOLD[2] : null }); for (const [x, y] of [[8, -20], [17, -20], [8.4, -22], [16.6, -22], [8, -24], [17, -24], [8.4, -26], [12.6, -28]]) nang(p, x, y, 5.6);
    p.begin().poly([[-20, 0], [-23, -9], [-21.6, -19], [-16, -26], [-4, -26], [1.4, -19], [2.6, -9], [-0.6, 0]], true).fill(CLAY, { r: 8, paint: (x, y) => { const v = Math.floor(y + 60); return v === 41 || v === 53 ? CLAY[1] : v === 47 && Math.floor(x + 60) % 4 < 2 ? CLAY[3] : null; } }); p.begin().ell(-10, -26, 7.6, 2.8).fill(CLAY, { r: 2, b: 0.18 }); p.begin().ell(-10, -26.2, 5.6, 1.8).fill(C.HBK, { r: 1.4, b: -0.2 }); p.begin().ell(-10, -26, 3.8 + sin(a) * 0.4, 1).fill(C.GOURD, { r: 1, b: 0.3, edge: 0 });
    p.begin().poly([[-14.4, -1], [-14.4, -7], [-10, -10], [-5.6, -7], [-5.6, -1]], true).fill(C.HBK, { r: 2, b: -0.2 }); for (const [x, h] of [[-12.4, 3 + sin(a)], [-10, 4.4 + sin(a + 2)], [-7.8, 3 + sin(a + 4)]]) { p.begin().ell(x, -1.4 - h * 0.5, 1.4, h * 0.6).fill(C.GOURD, { r: 1.3, b: 0.22, edge: 0 }); p.px(x, -1.8, '#fff2a0'); }
    for (let k = 0; k < 5; k++) { const h = (k * 3.4 + f * 2.1) % 17, x = -10 + (k - 2) * 1.6 + sin(h * 0.45 + k) * 2.4; p.px(x, -30 - h, h < 10 ? '#ffffff' : '#f0e4d4'); if (h < 7) p.px(x + 1, -30 - h, '#ffffff'); } return p.done(false);
  } };
  F.STALLS.chess = { n: 1, paint() {
    const p = new Pen(), L = C.WOOD; for (const x of [-9, 9]) p.begin().cap(x, -9, 1.6, x * 1.1, 0, 1.5).fill(L, { r: 1.6, b: -0.06 }); p.begin().poly([[-12, -11], [12, -11], [12, -7.4], [-12, -7.4]]).fill(L, { r: 1.6, b: -0.02 }); p.begin().poly([[-10.6, -19], [10.6, -19], [13, -10.6], [-13, -10.6]]).fill(C.STRAW, { r: 1.4, b: 0.1, paint: (x, y) => { const t = (y + 19) / 8.4, u = x / (10.6 + t * 2.4) * 6; return Math.abs(u - Math.round(u)) < 0.09 || Math.floor(y + 60) % 3 === 0 ? C.STRAW[1] : null; } });
    for (const [x, y, r] of [[-7, -17, 1], [-3, -16, 1], [2, -17.4, 0], [6, -15, 0], [-8, -12.6, 1], [-1, -13, 0], [4.4, -12.4, 1], [8.6, -13, 0]]) { p.begin().ell(x, y, 1.7, 1.3).fill(r ? C.RED : C.HBK, { r: 1.2, b: 0.16 }); p.px(x - 0.4, y - 0.6, r ? '#ffd0b8' : '#a8a4c0'); } return p.done(false);
  } };
  F.STALLS.gems = { n: 8, paint(f) {
    const p = new Pen(), L = C.WOOD; p.begin().poly([[-13, -20], [13, -20], [14, -12], [-14, -12]], false).fill(L, { r: 3, b: 0.04 }); p.begin().poly([[-11.6, -18.6], [11.6, -18.6], [12.4, -12], [-12.4, -12]]).fill(C.VIO, { r: 2, b: -0.04 }); p.begin().poly([[-14, -11], [14, -11], [12.6, 0], [-12.6, 0]]).fill(L, { r: 3, paint: (x, y) => Math.floor(y + 60) % 4 === 0 ? L[1] : null }); for (const x of [-11, 0, 11]) p.begin().cap(x, -10.4, 1, x * 0.92, -0.6, 1).fill(C.GOLD, { r: 1.1, b: 0.02 });
    [[-9, C.RED], [-4.6, C.GREEN], [0, C.BLUE], [4.6, C.GOLD], [9, C.PINK], [-6.8, C.BLUE], [-2.2, C.PINK], [2.4, C.RED], [7, C.GREEN]].forEach(([x, col], i) => { const y = i < 5 ? -11.4 : -13.6; p.begin().ell(x, y, 2.4, 2.1).fill(col, { r: 1.9, b: 0.12 }); p.px(x - 1, y - 1, '#ffffff'); }); const k = [[-8, -15], [3, -16], [9, -13], [-3, -13]][f >> 1]; for (const [u, v] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) p.px(k[0] + u, k[1] + v, '#ffffff'); return p.done(false);
  } };
})();
