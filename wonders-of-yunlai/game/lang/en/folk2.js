/* 由 tools/i18n/i18n.js 產生，不要手改 */ 'use strict';


(function () {
  const F = G.folk, T = G.T, S = () => G.st, sin = Math.sin, cos = Math.cos, { hero, beat, done, over, pick, near, talk, snack, ent, rnd } = F.kit, K = F.kit.K;

  const reed = () => done('lampReed') ? 2 : beat('palace') ? 1 : 0, dru = () => done('lampThunder') ? 1 : 0, spr = () => done('lampSpring') ? 1 : 0;
  const end = (L, more) => over() ? L.concat([more]) : L;


  Object.assign(F.WHO, {

    netmender: {
      hi: () => [['Another hole here.', 'Net\'s older than me.'], ['One hole, two holes...', 'Almost mended!'], ['Burst it again, haha!', 'Good catch today!']][reed()],
      say: () => end([[['I can mend nets. But with no boats, what for?'], ['I fix one hole, the next one rips.', 'Nothing else to do. Idle hands, worried heart.']], [['The river\'s calm! I hauled out all my nets to check.', 'How are they in worse shape than I remember?'], ['The day Grandpa came back, Dad stood on the dock, speechless.', 'Then he made a big pot of fish soup.']], [['Today\'s catch burst the net again.', 'Ha! Now that\'s my kind of hole!'], ['I helped push the new boat into the water.', 'My hands still ache, but I see it and want to push again.']]][reed()], ['In this sun, even the nets dry fast.', 'A net took three days before. Now it takes a morning!'])
    },
    fishmaid: {
      hi: () => [['Huh, one short again?', 'Shoo! Don\'t meow at me!'], ['One, two, three...', 'I can see you, you know!'], ['Nice fat fish today!', 'Sun-dried is tastiest!']][reed()],
      say: () => end([[['One, two, three... Huh, one short again?', 'It\'s that cat. Sitting there all innocent, still chewing.'], ['Few fish left. I must dry every one for the winter.']], [['Folks dare to fish again! I\'ve got more to dry!', 'Even the cat works harder. It\'s here at dawn.'], ['As I count, it sits there nodding along.', 'It can\'t really be helping me count, can it?']], [['No thefts today. There\'s fresher fish at the dock.', 'I kind of miss it.'], ['These are going to the inn in Yunlai.', 'If you eat there, say Ah Zhu dried them!']]][reed()], ['No black clouds! Fish dry in a day.', 'I saved the cat one. Don\'t tell, or it\'ll get smug.'])
    },
    fishmonger: {
      hi: () => [['Fish for sale! Sigh...', 'Fish! All three of them!'], ['Fish for sale!', 'Fresh from the river!'], ['Get your fresh fish!', 'Want big? We\'ve got big!']][reed()],
      say: () => end([[['Fish! Sigh... Just three little ones today.', 'So much shouting. It\'s embarrassing.'], ['Grandpa sold fish. Dad sold fish. So do I.', 'But with no fish, all my family has is loud voices.']], [['Twelve fish today! Twelve!', 'Look, my pole\'s even bending a little.'], ['Once the boat\'s fixed, we\'ll fish far out.', 'I cheer each time the Boatwright hammers. I was told to back off.']], [['Fish for sale! In this morning! Want big? Got big!', hero('＠This one looks meaner than me...', '＠This one has such bright eyes.'), 'Of course! It just bit me!'], ['It\'s so heavy, I stop every two steps.', 'Heavy\'s good! I love heavy!']]][reed()], ['Even Bronzebell folks come to buy!', 'I need another loud voice to help out. Interested?'])
    },
    bigwave: {
      hi: () => ['Me first!', 'Watch! Eight this time!', 'Scoot over, Little Wave!'],
      say: () => end([[['Seven! Did you see that? Seven!', 'Little Wave says five. It\'s all he can count!'], ['Flat stone, strong wrist. That\'s it.', 'Our Grandpa taught us. He can do ten. We don\'t know where he is now.']], [['Grandpa\'s back! He threw eleven right away!', 'He practiced so he wouldn\'t forget.'], ['I\'m captain! Little Wave can be crew.', 'Crews obey captains. So I\'m practicing bossing him around.']], [['Been on the new boat? The spot up front is mine. I called it!', 'Little Wave says it\'s his. ...We take turns.']]][reed()], ['We can play at night now. The ripples shine in the moonlight!', 'I got nine yesterday! Only Little Wave saw.'])
    },
    smallwave: {
      hi: () => ['That wasn\'t seven!', 'My turn, my turn!', 'You\'re on my stone!'],
      say: () => end([[['That wasn\'t seven, it was five!', 'He always counts the one where it sinks!'], ['I look just like Big Wave? Do not!', 'I\'m cuter. He\'s louder.']], [['When Grandpa threw eleven, Big Wave\'s jaw dropped.', 'A bug flew in and he didn\'t notice!'], ['Not crew! I\'m gonna be the boat!', 'The boat\'s biggest. Even captains sit on me. Wait, that\'s weird.']], [['We made a deal. Odd days, he\'s up front. Even days, it\'s me.', 'What\'s today? I say it\'s even.']]][reed()], ['Big Wave really did throw nine yesterday.', 'I told him I saw six. Don\'t tell, okay?'])
    },
    fishgran: {
      hi: () => beat('palace') ? ['Home safe, home safe.', 'Why won\'t it go through?'] : ['Getting dark again...', 'Longer sleeves, maybe.'],
      say: () => beat('palace') ? end([['He comes back and goes straight fishing!', '...As long as he\'s home.'], ['I sew this little shirt, undo it, sew it again. He grows too fast.', 'His Grandpa\'s back. He can measure!'], done('wager') ? ['Thirty years those two competed. Done at last.', 'Then they set next year\'s match the next day. Men!'] : ['He and Yunlai\'s Old Fisherman have a thirty-year bet.', 'At their age, red in the face over a fish. The kids must laugh.']], ['He took my hand to see the lanterns.', 'First time in years. Still so rough.']) : [['That old man left without even a warm coat.', 'His sleeves are mended, waiting for him.'], ['The Fisher Boy asks daily when Grandpa\'s back.', 'I always say tomorrow. One day, it\'ll be true.']]
    },

    gingerman: {
      hi: () => done('ginger') ? ['Thirty pounds! Thirty!', 'Sore back, happy heart!'] : ['Mmm, that\'s got a kick!', 'One more root...'],
      say: () => end(done('ginger') ? [['Reedbay ordered thirty pounds in one go!', 'I can\'t straighten up. From joy!'], ['Auntie Wan\'s soup has ginger again? Good.', 'Soup without ginger? Thunder, no lightning.']] : [['Real bite this year! Shame nobody\'s buying.'], ['Our ginger\'s raised half by soil, half by thunder.', 'Fiercer thunder, hotter ginger. Sniff!', '＠...Ah... ah-choo!']], ['When it\'s cold out there, suck on some ginger.', 'No charge. Heroes get free ginger!'])
    },
    herbboy: {
      hi: () => ['Get what, again...?', 'Oh no, I forgot again!', 'Left? Or was it right?'],
      say: () => end([dru() ? ['Only scolded twice!', 'Drums put my master in a good mood.'] : ['I\'m to fetch... what was it again?', 'Oh no, I\'m in for another scolding.'], ['I took the Mason licorice, and the herb shop nails.', 'Lucky no one brewed the nails, I\'m told.'], done('herbs') ? ['You found all three herbs? I haven\'t even memorized their names yet!'] : ['My master mutters: snow-something, desert-something, some mushroom.', 'They\'re all far. Too far to send me. Phew!']], ['If I go a day without getting lost, I learn pulse-taking.', 'So close! Then I went to the wrong house for dinner.'])
    },
    bigdrum: {
      hi: () => dru() ? ['Boom! Boom! Boom!', 'My hands hurt! Again!'] : ['Slap, slap, slap...', 'One, two, one, two...'],
      say: () => end(dru() ? [['Boom! Boom! My hands hurt, but I can\'t stop!'], ['At the first beat, the whole village came running.', 'The Mason just stood there, speechless.'], ['Little Drum\'s better than me. ...Forget I said that.']] : [['No drum, but I practice, or my hands will forget.', 'So I drum my thighs. Look, all red!'], ['The thunder used to answer when we drummed.', 'Now it thunders alone, as if it\'s searching.']], ['Next festival, I\'ll drum all night!', 'Loudmouth will shout all night. Bring cotton for your ears.'])
    },
    loudboy: {
      hi: () => dru() ? ['What? Can\'t hear you!', 'Too fast! No, too slow!'] : ['Hey! Ha!', 'Half a beat late, Dali!'],
      say: () => end(dru() ? [['What? The drums are loud, I can\'t hear you!', '＠I haven\'t said anything yet!', 'Huh? You haven\'t had lunch yet?'], ['I shout once, and the mountain shouts back three times.', 'Sometimes four. So who\'s doing the fourth?']] : [['Hey! Ha! Dali, you\'re late again!', 'With no drum, he just pretends he didn\'t hear me.'], ['My mom says my very first cry knocked a tile off the roof.', 'That tile\'s still on our table.']], ['I\'m practicing my quiet voice.', '(He whispers. Far away, the mountain still answers.)'])
    },
    thundersage: {
      hi: () => ['One, two, three...', 'Mm, that one\'s a yawn.'],
      say: () => end([dru() ? ['Lately, the thunder\'s laughing.', 'The drum\'s its friend.'] : ['One, two, three... Far away. Don\'t worry.', 'Count from the flash. The more you count, the farther.'], beat('tower') ? ['The day that drum thief on the peak fell, I counted till night. Not one rumble.', 'I nearly fell asleep.'] : ['Thunder has moods. A rumble\'s hunger. A crack\'s a quarrel.', 'The one on the peak isn\'t thunder. Something\'s drumming.'], ['Someone asked me what good it does to count thunder.', 'I said, when you\'re scared of the dark, I can tell you it\'s still far. That\'s enough.']], ['As the clouds broke, there came one long, long roll.', 'The first time in my life it said thank you.'])
    },
    weavergran: {
      hi: () => dru() ? ['What\'s that noise?', 'Clickety-clack...'] : ['Clickety-clack...', 'You ate? Good, good.'],
      say: () => end([dru() ? ['Hm? What\'s that sound today? A drum?', '...It\'s been so long. I thought my ears had gone first.'] : ['What\'s that? You\'ve eaten?', 'You ate? Good, good.'], ['＠Granny, that\'s big thunder! Not scared?', 'Big Thunder? He\'s out, practicing his drum.', '＠I think you mean Dali.'], ['Clothes for Dali and Loudmouth, with lightning on the back.', 'As kids they hid from thunder under my loom. Now each is louder than the other.']], ['So bright today! I threaded it in one go!', 'What? You\'ve eaten? Good, good.'])
    },

    footone: {
      hi: () => spr() ? ['Ahhhhh...', 'So nice. So nice.'] : ['Still no water, huh.', 'I\'m not leaving.'],
      say: () => end(spr() ? [['Ahhhhh... Don\'t talk to me yet. Let me soak a while.'], ['Forty days I waited, all for this one sigh.', 'Ahhhhh...'], ['Warm feet, warm body. No temper left.', 'See? I don\'t even want to fight my brother.']] : [['I\'ve been waiting here for forty days.', 'No water, no leaving.'], ['My brother says he\'s waited forty-one days.', 'He started on my birthday. You think I wouldn\'t know?']], ['My brother\'ll soak till he\'s 200.', 'Then I\'ll soak till I\'m 201.']),
    },
    foottwo: {
      hi: () => spr() ? ['I can keep going!', 'Look, he\'s giving up.'] : ['I\'ve waited longer!', 'He snuck home to eat.'],
      say: () => end(spr() ? [['I\'ve soaked longer than him. Count if you don\'t believe me.', '＠Didn\'t you two sit down together?', 'My shoes came off first!'], ['Look, my toes are all wrinkly and his aren\'t.', 'That means I win.']] : [['He waited 40 days. I waited 41.'], ['I win at everything. I eat faster, I walk faster, I even went bald first!']], ['Really, losing once isn\'t so bad.', 'I\'ll lose tomorrow. Let me win today.'])
    },
    shoveler: {
      hi: () => spr() ? ['Hardly any snow today.', 'This way! It\'s not icy!'] : ['Shovel, shovel...', 'I just cleared that!'],
      say: () => end(spr() ? [['With steam, the snow melts itself. I\'m nearly jobless.', 'So I shovel slowly, flake by flake.'], ['The Spring Lady says I soak free once I\'m done.', 'It snows, I shovel. It snows. When do I get to soak?']] : [['Shovel, snow, shovel, snow.', 'Ah well. Call it exercise.'], ['If I didn\'t shovel, Snowball would be buried.', 'The kid\'s shorter than the snow.']], ['Yesterday, after a lifetime of snow, I saw a blade of grass.', 'I went around it. Left it be.'])
    },
    snowball: {
      hi: () => [],
      say: () => end([[pick(['Hee hee, no hitting back! I\'m a kid!', 'My snowballs are big, round, and handmade!']), hero('＠I used to throw peaches too. I never missed!', '＠Next time, watch me dodge.')], done('snowman') ? ['Xueniu says snowmen walk at night. Is it true?', 'So yesterday I left him a pair of shoes.'] : ['Xueniu\'s looking for clothes for the snowman.', 'Snowmen don\'t get cold! ...Do they?'], ['Dad says to say sorry if you hit.', 'Sorry! Okay, can I throw another one now?']], ['Everyone says you beat the big demon lord.', 'If I can hit you, am I tougher than the demon?']),
      after() { G.games.skateAsk(); }
    },
    yamman: {
      hi: () => ['Roasted yams! Hot yams!', 'Sweet, soft, and hot!'],
      talk() {
        snack('yamman', spr() ? end([['A soak, then a yam. That\'s winter!'], ['Business is so good, there\'s none left for me.', 'Kidding! I always eat the first one.']], ['Morning\'s back. Folks buy a yam and sit in the sun awhile.', 'So I scoot the oven over and join them.']) : [['Have a yam! It\'s the one warm spot in town.'], ['Cold? Folks come warm their hands here. No need to buy.', 'Huddled together, people are warmer.']],
          ['A roasted yam\'s 5 silver and restores a heart. Want one?', 'Rosy cheeks! You don\'t need it. Come back when hungry or hurt.', 'All right. The oven\'s always here.', 'Oh, not enough. Come warm your hands. That part\'s free.', () => `Here, this one's ${pick(['the sweetest, with its skin split open', 'oozing syrup, so watch your hands', 'the biggest, and only just done', 'round and chubby, just like Snowball'])}! Careful, it's hot.`, '(Piping hot and sweet! You recovered one heart!)'], ['Buy one (5 silver)', 'Not yet']);
      }
    },
    snowdad: {
      hi: () => ['It\'s leaking here too.', 'Where\'d I put the nails?'],
      say: () => end([done('snowman') ? ['She gave you her New Year\'s money?', 'No wonder she\'s laughing so loud. Keep it. It\'s from the heart.'] : ['Xueniu\'s out? Tell her to get her mittens.', 'Never mind. She won\'t listen.'], ['I patch the roof here, and it leaks over there.', 'Xueniu says don\'t. She loves the drips. Plink, plonk, plink.'], spr() ? ['I took Xueniu to see the spring return.', 'She kept her hands in the water for ages.'] : ['This letter? It\'s for Xueniu\'s mom. She works far away.', 'The road\'s out, so I just keep writing. Twelve pages now.']], ['It\'s sent! All twelve pages, every one.', 'The reply came today. One line: "Home for New Year\'s."'])
    }
  });


  Object.assign(F.WALK, {
    fishmonger: { map: 'reedbay', path: [[14, 9], [34, 9]], stop: 6, v: 28, block: ['Move! Fish on the loose!', 'Careful, long pole!'] },
    herbboy: { map: 'drumvil', path: [[22, 10], [15, 11], [15, 15]], stop: 5, v: 36, block: ['Ah, sorry, sorry!', 'Wait, which way was it?'] },
    shoveler: { map: 'hotspring', path: [[13, 10], [26, 10]], stop: 6, v: 20, block: ['Here, you go first.', 'Careful, it\'s icy!'] }
  });

  function skip(e, dt, p) {
    e.sk = e.sk == null ? rnd(2, 5) : e.sk - dt; if (e.sk > 0 || !(e.rest > 0.6) || !near(e, p, 170, 120)) return; const ty = Math.floor((e.y - 2) / T), tx = Math.floor(e.x / T); let w = 0; for (let k = 1; k < 5 && !w; k++) if (K.tile(tx + k, ty) === '~') w = tx + k; if (!w) { e.sk = 1; return; }
    const big = e.id === 'bigwave', far = Math.min(...[17.4].concat(ty === 18 || ty === 19 ? [17] : [])) * T, n = Math.min(big ? 5 + Math.floor(Math.random() * 3) : 3 + Math.floor(Math.random() * 3), Math.floor((far - w * T - 5) / 7.5) + 1); if (n < 2) { e.sk = 1; return; }
    e.sk = rnd(7, 12); e.rest = 3.2; e.want = 3; const at = []; let x = w * T + 5; for (let i = 0; i < n; i++) { at.push(x); x += Math.max(7.5, (far - w * T - 5) / n * (1.25 - i * 0.5 / n)); if (x > far) x = far; }
    S().ents.push({ type: 'toy', k: 'pebble', x: e.x + 5, y: e.y + 0.1, x0: e.x + 5, y0: e.y - 9, at, i: 0, u: 0, rings: [], t: 0, who: e.id, n });
  }

  function throwSnow(e, dt, p) {
    e.sk = e.sk == null ? 2 : e.sk - dt; const d = Math.hypot(e.x - p.x, e.y - p.y); if (e.sk > 0 || d < 26 || d > 92 || p.air > 0) return; e.sk = rnd(10, 15); e.rest = 1.6; e.to = null; const dx = p.x - e.x, dy = p.y - e.y; e.want = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 3 : 2) : dy > 0 ? 0 : 1; talk(e, pick(['Take that!', 'Catch!', 'Hah!']), 0.7); K.snd('swipe', 1.5, 0.35);
    S().ents.push({ type: 'toy', k: 'snow', x: e.x, y: e.y + 0.1, x0: e.x, y0: e.y, x1: p.x, y1: p.y, h: 11, t: 0, d: 0.45 + d * 0.003, who: e.id });
  }
  const NUM = '0123456789';
  F.TOY.pebble = (o, dt) => {
    for (const r of o.rings) r.t += dt; o.rings = o.rings.filter(r => r.t < 0.8); if (o.i >= o.n) { if (!o.rings.length) o.dead = true; return; }
    const a = o.i ? o.at[o.i - 1] : o.x0, b = o.at[o.i], v = 120; o.u += v * dt / Math.max(4, b - a); const u = Math.min(1, o.u); o.x = a + (b - a) * u; o.h = o.i ? 4 * u * (1 - u) * Math.max(2.4, 7 - o.i * 0.9) : 9 * (1 - u) + 4 * u * (1 - u) * 3;
    if (o.u < 1) return; o.u = 0; o.i++; o.rings.push({ x: b, t: 0 }); K.snd(o.i === o.n ? 'plop' : 'drip', 1 + o.i * 0.06, 0.3);
    if (o.i === o.n) { const e = ent(o.who), q = ent(o.who === 'bigwave' ? 'smallwave' : 'bigwave'); if (e && !S().dialog) { talk(e, NUM[o.n] + ' skips!' + (o.n > 5 ? ' Did you see that?!' : o.n < 4 ? ' My hand slipped!' : '')); if (q && o.n > 3 && Math.random() < 0.6) q.later = [e.sayT + 0.2, `Nuh-uh, that was ${NUM[o.n - (o.n > 5 ? 2 : 1)]}!`]; } }
  };
  F.TOY.snow = (o, dt) => {
    const u = Math.min(1, o.t / o.d), p = S().p; o.x = o.x0 + (o.x1 - o.x0) * u; o.y = o.y0 + (o.y1 - o.y0) * u; o.h = 11 + 4 * u * (1 - u) * 14 - u * 3; if (u < 1) return; o.dead = true;
    const hit = Math.hypot(p.x - o.x, p.y - o.y) < 10, e = ent(o.who); K.fx(o.x, o.y - (hit ? 9 : 2), 'frost'); K.snd('puff', 1.3, 0.5); if (e) talk(e, hit ? pick(['Got you!', 'Haha, bull\'s-eye!', 'You\'re a snowman now!']) : pick(['Aw, you dodged it!', 'No fair dodging!']));
  };
  Object.assign(F.KIDS, {
    bigwave: { zone: [10, 18, 3, 3], v: 44, act: skip }, smallwave: { zone: [10, 18, 3, 3], v: 46, chase: 'bigwave', act: skip },
    snowball: { zone: [28, 18, 5, 3], v: 42, act: throwSnow }
  });
  F.CHAT.push(
    { ids: ['netmender', 'fishmaid'], sets: () => [[[1, 'Ah Hai, seen the cat?'], [0, 'Yep. Right behind you.'], [1, 'Aah! My fish!']], [[0, 'Did you make this hole?'], [1, 'A fish did that.'], [0, 'Fish cut this neatly?']], reed() > 1 ? [[0, 'Coming out on the boat?'], [1, 'Sure! Who minds the cat?']] : [[1, 'Will you use all those?'], [0, 'Someday I will.']]] },
    { ids: ['bigwave', 'smallwave'], sets: () => [[[1, 'That one didn\'t count!'], [0, 'Why not?!'], [1, 'Because I didn\'t see it!']], [[0, 'I\'m older! Me first!'], [1, 'Only by a tiny bit!']], [[1, 'Found a super flat one!'], [0, 'That one\'s mine!'], [1, 'Your name\'s not on it!']]] },
    { ids: ['bigdrum', 'loudboy'], sets: () => [dru() ? [[1, 'Ready... go!'], [0, 'Boom! Ba-boom! Boom!'], [1, 'Good! Louder!']] : [[1, 'One, two, three, hit!'], [0, 'Slap!'], [1, 'That was your thigh!']], [[0, 'How was that one?'], [1, 'Late.'], [0, 'What about this one?'], [1, 'Late too.']], [[1, 'You hungry?'], [0, 'Oh, you CAN be quiet?']]] },
    { ids: ['footone', 'foottwo'], sets: () => spr() ? [[[0, 'Move your feet over.'], [1, 'The hot side\'s mine.']], [[1, 'Are you asleep?'], [0, 'I\'m focused on soaking.']], [[0, 'Ahhhhh...'], [1, 'Ahhhhhhh...'], [0, 'Stop copying me.']]] : [[[1, 'Brother, any water yet?'], [0, 'Don\'t you have eyes?']], [[0, 'That\'s forty days.'], [1, 'Forty-one.'], [0, 'Forty!']], [[1, 'Are you cold?'], [0, 'No. You admit it first.']]] }
  );


  const { Pen, R, TAU } = G.rig, C = G.npcKit.C, W3 = Math.PI, INK = '#2a1620';
  const TABBY = [R('#7a3c14 #b0601e #e08c34 #f8b860 #ffe0a0'), R('#3a3a4c #58586e #7c7e96 #a4a8bc #d0d4e0')], CW = R('#a89aa8 #d4c8d0 #f4ecec #fffaf8 #ffffff'), DW = R('#9aa0b8 #ccd0e0 #f0f2fa #ffffff #ffffff'), MAL = R('#5a4434 #84664c #b09070 #d4b894 #f0dcc0'), HG = R('#0e4a38 #1a7450 #30a068 #60c888 #a8f0b8'), BILL = R('#a85410 #dc7c18 #f8a830 #ffd060 #fff0a8'), GOAT = R('#8a8294 #b8b0bc #e4dee0 #faf6f2 #ffffff'), HORN = R('#4a3a34 #6e5848 #9a8066 #c4a888 #e8d4b4'), BUN = R('#9098b4 #c0c8dc #eaeef8 #ffffff #ffffff'), YAM = R('#5a1c38 #862c50 #b04868 #d07888 #f0b0b0');
  const ear = (p, x, y, u, v, col, in_) => { p.begin().poly([[x - 2.4, y], [x + u, y + v], [x + 2.4, y]], true).fill(col, { r: 1.8, b: 0.02 }); if (in_) p.px(x + u * 0.4, y + v * 0.4, in_); };
  F.PETS.cat = { v: 26, step: 1.5, hi: 'Meow~', sit: true, coy: ['Hmph. (It looks away.)', '... (It glances at you.)'], pat: ['Purr, purr...', 'Meooow~'], paint(f, mode, i) {
    const p = new Pen(), a = f / 8 * TAU, H = TABBY[i || 0], w = sin(a), walk = mode === 1, stripe = (x, y) => Math.floor(x + 80) % 4 === 0 && y < -7 ? H[1] : null;
    const head = (x, y) => {
      ear(p, x - 3.4, y - 3, -1, -5.4, H, '#f0a0a0'); ear(p, x + 3.2, y - 3, 1, -5.4, H, '#f0a0a0'); p.begin().ell(x, y, 5.8, 4.9).fill(H, { r: 4.4, b: 0.06, paint: (u, v) => v < y - 2 && Math.abs(Math.floor(u - x)) % 2 === 0 && Math.abs(u - x) < 3 ? H[1] : null }); p.begin().ell(x + 1, y + 2.2, 3.4, 2.1).fill(CW, { r: 2, edge: 0 });
      const shut = f === 5 && !walk; for (const q of [-1.8, 3]) if (shut) { p.px(x + q - 0.6, y - 0.2, INK); p.px(x + q + 0.4, y - 0.2, INK); } else { p.px(x + q, y - 1.2, INK); p.px(x + q, y - 0.2, INK); p.px(x + q + 1, y - 1.2, i ? '#7ad0f0' : '#8ad85a'); p.px(x + q + 1, y - 0.2, INK); } p.px(x + 1, y + 1.2, '#e87880'); p.px(x + 0.2, y + 2.4, '#8a5a58'); p.px(x + 1.8, y + 2.4, '#8a5a58');
    };
    if (mode === 2) {
      p.begin().chain([[-6, -2], [-10.6, -2.4], [-13 + w * 0.8, -6 - Math.abs(w) * 2]], 1.8, 1.4).fill(H, { r: 1.8, b: 0.06, paint: (x) => Math.floor(x + 80) % 3 === 0 ? H[1] : null }); p.begin().poly([[-7, 0], [-7.6, -6], [-3, -12], [2, -14.6], [5, -12], [5.2, -5], [4.4, 0]], true).fill(H, { r: 4.4, paint: stripe }); p.begin().ell(3, -7.6, 1.9, 4).fill(CW, { r: 2, edge: 0 }); for (const x of [-3.6, 2, 4.6]) p.begin().ell(x, -1, 2.2, 1.3).fill(CW, { r: 1.3 }); head(3.6, -18.4 - w * 0.3); return p.done(false);
    }
    p.begin().chain([[-8, -10], [-12, -13], [-12.6 + w * 0.8, -18.6]], 1.8, 1.3).fill(H, { r: 1.8, b: 0.06, paint: (x, y) => Math.floor(y + 80) % 3 === 0 ? H[1] : null });
    const leg = (x, k, b) => { const t = walk ? cos(a + k) * 2.8 : 0, u = walk ? Math.max(0, -sin(a + k)) * 1.6 : 0; p.begin().cap(x, -7, 1.8, x + t, -1.6 - u, 1.4).fill(H, { r: 1.7, b }); p.begin().ell(x + t + 0.5, -1 - u, 1.8, 1.1).fill(CW, { r: 1.2, b }); }; leg(-5, W3, -0.16); leg(5.4, 0, -0.16); p.begin().ell(0, -9, 8.6, 4.2).fill(H, { r: 4, paint: (x, y) => Math.floor(x + 80) % 4 === 0 && y < -9 ? H[1] : null }); leg(-6.4, 0, 0.04); leg(4.4, W3, 0.04); head(8.6, -14.6 - (walk ? Math.abs(sin(a)) * 0.6 : w * 0.3)); return p.done(false);
  } };
  F.PETS.duck = { v: 13, step: 2.2, water: true, paint(f, mode, i) {
    const p = new Pen(), a = f / 8 * TAU, B = i === 2 ? MAL : DW, H = i === 2 ? HG : DW, bob = sin(a) * 0.5, dn = mode === 2 ? [0, 0.6, 1, 1, 1, 1, 0.6, 0][f] : 0;
    for (const [x0, x1, y, q] of [[-13, -5, 1.4, 0], [4, 12, 1.4, 1], [-9, 8, 3, 2]]) for (let x = x0; x <= x1; x++) if ((x + f + q * 3) % 7 > 1) p.px(x, y + sin(a + x * 0.3) * 0.5, '#bfe8f4');
    p.begin().poly([[-6, -6 + bob], [-13, -10.4 + bob], [-10, -3 + bob]], true).fill(B, { r: 2.2, b: i === 2 ? -0.1 : 0 }); p.begin().poly([[-10.4, -5 + bob], [-6, -8.6 + bob], [2, -8 + bob], [8, -8.6 + bob], [9.4, -4 + bob], [6.4, 0.6], [-7.4, 0.6]], true).fill(B, { r: 4.4 }); p.begin().ell(-2.4, -5 + bob, 5.4, 2.9, 0.1).fill(B, { r: 2.6, b: 0.1, edge: 0.7 }); if (i === 2) for (const x of [-5, -4, -3]) p.px(x, -4 + bob, '#5a8ae0');
    const hx = 7.4 + dn * 4.6, hy = -14.6 + bob + dn * 12; p.begin().cap(6, -7 + bob, 2.5, hx - 0.6, hy + 1.4, 2.1).fill(H, { r: 2.3, b: 0.02 }); if (i === 2 && dn < 0.5) { p.begin().cap(4.6, -8.6 + bob, 1, 8.4, -8.6 + bob, 1).fill(DW, { r: 1, edge: 0 }); } p.begin().ell(hx, hy, 3.5, 3.2).fill(H, { r: 3, b: 0.08 }); p.begin().poly([[hx + 2.6, hy - 0.6 + dn], [hx + 7 - dn * 2, hy + 0.8 + dn * 3], [hx + 6.6 - dn * 2.6, hy + 2 + dn * 3], [hx + 2.4, hy + 1.8]]).fill(BILL, { r: 1.4, b: 0.1 }); p.px(hx + 0.2, hy - 1, INK); p.px(hx + 0.2, hy, INK); if (i === 2) p.px(hx - 0.8, hy - 1, '#ffffff'); return p.done(false);
  } };
  F.PETS.goat = { v: 18, step: 1.7, hi: 'Baaaa~', pat: ['Baa~', '(It nibbles your sleeve.)'], paint(f, mode, i) {
    const p = new Pen(), a = f / 8 * TAU, walk = mode === 1, up = walk ? Math.abs(sin(a)) * 0.7 : 0, dn = mode === 2 ? 1 : 0, chew = !walk && f % 4 < 2 ? 0.6 : 0, G2 = GOAT, M = i ? HORN : GOAT;
    p.begin().poly([[-10, -18 - up], [-14.6, -22 - up + sin(a * 2) * 1.2], [-9.4, -14.6 - up]], true).fill(G2, { r: 1.8, b: 0.06 }); const leg = (x, k, b) => { const t = walk ? cos(a + k) * 3 : 0, u = walk ? Math.max(0, -sin(a + k)) * 1.8 : 0; p.begin().cap(x, -10, 2.1, x + t, -2.4 - u, 1.5).fill(G2, { r: 2, b }); p.begin().ell(x + t + 0.3, -1.2 - u, 1.9, 1.4).fill(HORN, { r: 1.4, b: -0.1 }); };
    leg(-6, W3, -0.16); leg(7, 0, -0.16); p.begin().ell(0, -14.4 - up, 11, 6.2).fill(G2, { r: 5, paint: i ? (x, y) => ((x + 3) / 5) ** 2 + ((y + 16) / 3.4) ** 2 < 1 ? HORN[3] : null : null }); for (let x = -8; x < 8; x += 2.6) p.px(x, -8.8 - up + (x % 2 ? 0.6 : 0), G2[1]); leg(-7.6, 0, 0.04); leg(5.6, W3, 0.04);
    const x = 13.4 + dn * 2.4, y = -24 - up + dn * 16.6; p.begin().cap(8.4, -16 - up, 3.4, x - 1.6, y + 1.6, 2.5).fill(G2, { r: 3, b: 0.03 }); for (const q of [-1.6, 0.8]) p.begin().chain([[x + q - 0.6, y - 3], [x + q - 2.6, y - 7.4], [x + q - 6, y - 9.2]], 1.6, 0.8).fill(HORN, { r: 1.5, b: q < 0 ? -0.12 : 0.08, paint: (u, v) => Math.floor(v + 80) % 3 === 0 ? HORN[1] : null });
    p.begin().ell(x - 4, y - 0.4, 3, 1.4, 0.4).fill(M, { r: 1.4, b: -0.06 }); p.begin().ell(x, y, 4.2, 3.6).fill(G2, { r: 3.4, b: 0.08 }); p.begin().ell(x + 3.8, y + 1.8, 3, 2.3, 0.3).fill(G2, { r: 2.2, b: 0.12, edge: 0.7 }); p.begin().poly([[x + 1.8, y + 3.6 + chew], [x + 4.6, y + 3.8 + chew], [x + 2.6, y + 8.4 + chew]], true).fill(CW, { r: 1.4, b: -0.02 }); p.px(x + 1.4, y - 1, INK); p.px(x + 2.4, y - 1, INK); p.px(x + 1.4, y - 2, '#e8b83c'); p.px(x + 2.4, y - 2, '#e8b83c'); p.px(x + 6, y + 1.2, '#c88080'); p.px(x + 5, y + 3 + chew * 0.6, '#8a6a68'); return p.done(false);
  } };
  F.PETS.bunny = { v: 40, step: 5.2, shy: 45, run: 84, roam: 5, paint(f, mode) {
    const p = new Pen(), a = f / 8 * TAU, hop = mode === 1 ? Math.max(0, sin(a)) : 0, u = hop * 6, st = mode === 1 ? cos(a) : 0, nib = mode !== 1 && f % 2 ? 0.4 : 0, fold = mode === 1 ? 1 : 0, dn = mode === 2 ? 1.6 : 0;
    p.begin().ell(-6.8, -5 - u, 2.4, 2.3).fill(BUN, { r: 2.2, b: 0.1 }); p.begin().ell(-3.4 - st * 1.6, -1.4 - u * 0.7, 3.8, 1.5).fill(BUN, { r: 1.5, b: -0.06 }); p.begin().ell(3 + st * 1.8, -1.3 - u * 0.8, 2, 1.3).fill(BUN, { r: 1.4, b: -0.06 }); p.begin().ell(-1, -5.6 - u, 6.2, 4.6, -0.1).fill(BUN, { r: 4.2 }); p.begin().ell(-3.4, -4.6 - u, 3.2, 3).fill(BUN, { r: 3, b: 0.06, edge: 0.7 });
    const x = 4.8, y = -10 - u + dn; for (const q of [-1.8, 0.8]) { p.begin().cap(x + q, y - 2.4, 1.5, x + q - 1.4 - fold * 3.6, y - 9 + fold * 3, 1.3).fill(BUN, { r: 1.5, b: q < 0 ? -0.1 : 0.06 }); for (const k of [0.35, 0.6, 0.8]) p.px(x + q - (1.4 + fold * 3.6) * k, y - 2.4 - (6.6 - fold * 3) * k, '#f4a8b8'); } p.begin().ell(x, y, 4, 3.6).fill(BUN, { r: 3.4, b: 0.08 }); p.px(x + 1.6, y - 1, INK); p.px(x + 1.6, y, INK); p.px(x + 0.8, y + 1.4, '#f8b8c4'); p.px(x + 3.8, y + 0.8 + nib, '#e88a9a'); return p.done(false);
  } };

  F.STALLS.yam = { n: 8, paint(f) {
    const p = new Pen(), a = f / 8 * TAU, L = C.WOOD, spud = (x, y, q) => { p.begin().ell(x, y, 4, 2.3, q).fill(YAM, { r: 2.1, b: 0.06 }); p.px(x - 1, y - 1, YAM[4]); };
    p.begin().cap(18, -14, 1.3, 27, -20, 1.2).fill(L, { r: 1.4, b: 0.08 }); p.begin().poly([[-20, -15], [20, -15], [18, -6], [-18, -6]]).fill(L, { r: 3, b: -0.04, paint: (x) => Math.floor(x + 80) % 7 === 0 ? L[1] : null }); for (const x of [-11, 11]) { p.begin().ell(x, -5, 5.4, 5.4).fill(C.SHOE, { r: 2 }); p.begin().ell(x, -5, 3.6, 3.6).fill(L, { r: 2, b: 0.12 }); p.begin().ell(x, -5, 1.2, 1.2).fill(C.GOLD, { r: 1.2 }); } p.begin().poly([[-22, -17.6], [22, -17.6], [22, -14.4], [-22, -14.4]]).fill(L, { r: 1.6, b: 0.16 });
    p.begin().poly([[-16, -18], [-18.6, -27], [-15, -37], [1, -37], [4.6, -27], [2, -18]], true).fill(C.RUST, { r: 6, paint: (x, y) => Math.abs(y + 31) < 0.8 ? C.RUST[1] : null }); p.begin().ell(-7, -37.6, 9, 2.8).fill(C.RUST, { r: 2, b: 0.16 }); p.begin().ell(-7, -37.8, 6.6, 1.7).fill(C.HBK, { r: 1.4, b: -0.2 }); p.begin().ell(-7, -24, 4.2, 3.4).fill(C.HBK, { r: 2, b: -0.2 }); for (const [x, h] of [[-9, 2.4 + sin(a)], [-7, 3.6 + sin(a + 2)], [-5, 2.4 + sin(a + 4)]]) { p.begin().ell(x, -22.4 - h * 0.4, 1.3, h * 0.6).fill(C.GOURD, { r: 1.3, b: 0.22, edge: 0 }); p.px(x, -22.4, '#fff2a0'); }
    spud(9, -19.6, 0.1); spud(16.4, -19.6, -0.15); spud(12.6, -22.8, 0.05); p.begin().ell(15.8, -25.2, 2.8, 2).fill(BILL, { r: 1.8, b: 0.16 }); p.px(15.6, -26, '#fff6c8'); spud(-8.4, -39.4, 0.3);
    for (let k = 0; k < 5; k++) { const h = (k * 3.4 + f * 2.1) % 17; const x = -7 + (k - 2) * 1.8 + sin(h * 0.45 + k) * 2.6; p.px(x, -42 - h, h < 10 ? '#ffffff' : '#e4e0f0'); if (h < 7) p.px(x + 1, -42 - h, '#ffffff'); } return p.done(false);
  } };

  F.STALLS.loom = { n: 8, paint(f) {
    const p = new Pen(), L = C.WOOD, dy = sin(f / 8 * TAU) * 1.6; for (const x of [-18, 18]) p.begin().poly([[x - 1.8, -46], [x + 1.8, -46], [x + 2.2, 0], [x - 2.2, 0]]).fill(L, { r: 2, b: -0.06 });
    p.begin().poly([[-15, -40], [15, -40], [15, -22], [-15, -22]]).fill(C.CREAM, { r: 1, b: 0.02, paint: (x) => Math.floor(x + 80) % 3 === 0 ? C.CREAM[1] : null, edge: 0 }); p.begin().cap(-20, -43, 2.4, 20, -43, 2.4).fill(L, { r: 2.4, b: 0.1 }); for (const y of [-34 + dy, -29 - dy]) { p.begin().cap(-17, y, 1.1, 17, y, 1.1).fill(L, { r: 1.2, b: 0.14 }); }
    p.begin().poly([[-15, -22], [15, -22], [15.4, -5], [-15.4, -5]]).fill(C.PINK, { r: 3, paint: (x, y) => { const v = Math.floor(y + 60), q = Math.abs((x + 90) % 10 - 5) + v % 8 - 5; return v % 8 < 6 && Math.abs(q) < 1.1 ? C.GOLD[3] : v % 8 === 7 ? C.PINK[1] : null; } }); p.begin().cap(-20, -21.6, 2, 20, -21.6, 2).fill(L, { r: 2, b: 0.12 }); p.begin().cap(-20, -4, 2.2, 20, -4, 2.2).fill(L, { r: 2.2, b: 0.02 }); const s = -10 + f * 2.8; p.begin().ell(s, -24.6, 3.4, 1.3).fill(C.RUST, { r: 1.2, b: 0.2 }); return p.done(false);
  } };

  F.TOYDRAW = (c, o, x, y) => {
    if (o.k === 'snow') { c.fillStyle = 'rgba(60,70,130,0.22)'; c.beginPath(); c.ellipse(x, y, 2.6, 1.1, 0, 0, 7); c.fill(); c.fillStyle = '#5a6488'; c.beginPath(); c.arc(x, y - o.h, 3, 0, 7); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x, y - o.h, 2.4, 0, 7); c.fill(); c.fillStyle = '#c4d0ec'; c.beginPath(); c.arc(x + 0.7, y - o.h + 0.8, 1.3, 0, 7); c.fill(); return; }
    c.lineWidth = 0.7; for (const r of o.rings) { const u = r.t / 0.8; c.strokeStyle = `rgba(225,246,255,${(1 - u) * 0.9})`; for (const q of [0, 0.35]) if (u > q) { c.beginPath(); c.ellipse(x + r.x - o.x, y - 1, 1 + (u - q) * 7, 0.5 + (u - q) * 3, 0, 0, 7); c.stroke(); } }
    if (o.i < o.n) { c.fillStyle = '#3a3448'; c.beginPath(); c.ellipse(x, y - 1 - (o.h || 0), 1.9, 1.3, 0, 0, 7); c.fill(); c.fillStyle = '#b4b0c0'; c.beginPath(); c.ellipse(x - 0.2, y - 1.3 - (o.h || 0), 1.2, 0.7, 0, 0, 7); c.fill(); }
  };
})();
