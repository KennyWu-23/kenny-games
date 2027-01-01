/* 由 tools/i18n/i18n.js 產生，不要手改 */ 'use strict';




(function () {
  const T = G.T, S = () => G.st, F = () => S().flags, sin = Math.sin, cos = Math.cos, rnd = (a, b) => a + Math.random() * (b - a);
  const K = {};
  const hero = (a, b) => S().p && S().p.hero === 1 ? b : a, beat = m => !!F()['boss_' + m], done = q => F()['s_' + q] === 2, over = () => !!F().cleared, name = () => hero('Wukong', 'Little Dragon');
  const pick = L => L[Math.floor(Math.random() * L.length)];

  const age = () => over() ? 2 : K.beat() >= 2 || done('lampHub') ? 1 : 0;



  const WHO = {
    sugarman: {
      hi: a => ['Candy animals here!', 'Rabbit or tiger?', a ? 'Business is great today!' : 'Fresh blown, still warm!'],
      talk() {
        const a = age(), line = [['What should I blow? Rabbit? Tiger? No monsters. They scare kids.', 'Blow it hot. Rush, it pops. Dawdle, it sets. Same with people.'], ['You\'re my top seller! Look, yours even has its weapon.', 'So many customers! I boiled three pots yesterday!'], ['I made a big demon lord, and some kid bit its head clean off.', 'Morning! See how the candy sparkles in the sun!']][a];
        snack('sugarman', line.map(s => [s]), ['Candy\'s 5 silver and restores a heart. Want one?', 'You look great, save your money. Come back when you\'re hungry or hurt.', 'Sure, any time. The candy won\'t run away. Probably.', 'Oh, not enough silver. That\'s okay! Watching is free.',
          () => `Here you go: ${pick(['a bunny', 'a tiger cub', 'a big carp', 'a fat rooster', 'an elephant with its trunk up', hero('a monkey, just like you', 'a little dragon, just like you')])}! Careful, it's sticky.`, '(So sweet! You recovered one heart!)'], ['Buy one (5 silver)', 'Not yet']);
      }
    },
    waterboy: {
      hi: a => ['Heave-ho, heave-ho...', a ? 'Bucket number ten today!' : 'This one\'s heavier.'],
      say: a => [[['Coming through! Splashes are on you!'], ['Pond water\'s sweet. Best for tea.', 'The Innkeeper gives me extra rice for it.']], [['Warmspring\'s water is hot? Haul that and save on firewood!', 'Huh? It\'d be cold by then? Now you tell me!'], ['So much traffic! All that yelling hurts more than the hauling.']], [['Day\'s here. My load feels lighter!', 'Oh, wait. I forgot the water.']]][a]
    },
    washmaid: {
      hi: () => ['Scrub, scrub, scrub...', 'Why won\'t this come out?'],
      say: a => [beat('palace') ? ['The river\'s safe at last. Clean clothes, bright heart.', 'Still, I like it here. Auntie Lin keeps me company.'] : ['The south river\'s full of odd noises. I won\'t wash there now.', 'So Ah Niu hauls me water, and I scrub away here.'], a === 2 ? ['Now the wash dries in no time!', 'Under the clouds, three days and still wet.'] : ['It\'s the Slingshot Owner\'s. Look at these holes!', 'He blames mice. I blame his own slingshot.']]
    },
    beanaunt: {
      hi: () => ['Come here, listen up...', 'Did you hear the news?'],
      say: a => [done('letter') ? ['The Innkeeper keeps humming lately.', 'One letter, after all those years. I should\'ve walked it there myself!'] : ['The Innkeeper writes a letter every year, you know. Never sends it.', 'How do I know? I shell beans right under her window.'], F().bowl && F().bowl.all ? ['In his youth, the Old Beggar was a lamplighter!', 'I knew it. Those were never a lifelong beggar\'s hands.'] : ['That beggar by the store talks to his bowl every night.', 'I peeked once. Only water in it. But he smiled so happily.'], a === 2 ? ['At my age, what haven\'t I seen?', 'Okay, one of our own beating a demon lord. That\'s new.'] : ['The Night Watchman sleeps all day and perks up at night.', 'A gong louder than thunder, and it\'s to help us sleep!']]
    },
    fatkid: {
      hi: () => ['Watch my marble!', 'Can\'t catch me!'],
      say: a => [[['I\'ve got the most marbles! But no big ones.', 'One as big as my fist, and I\'d be boss of the whole town!'], ['Yaya says she\'s fighting monsters. She chases me!', 'I\'m not a monster!']], [['Can you play marbles too? No?', 'Then what DO you do? Monsters? ...Oh.']], [['Everybody says you\'re a hero.', 'Can you make Yaya stop chasing me? She only listens to heroes.']]][a]
    },
    polegirl: {
      hi: () => ['Hi! Ha! Take that!', 'Get back here, monster!'],
      say: a => [[['Take that! Fall down! You\'re supposed to fall!'], [hero('Can I play with your staff? Just for a second!', 'Your sword\'s so pretty! Can I see it? Just for a second!'), hero('＠No way. It\'s so heavy, it\'d squash you flat.', '＠Once you\'re taller, I\'ll teach you a move.')]], [['I\'ll fight demons too! How many left?', `${Math.max(0, 10 - K.beat())} left? Save one for me!`]], [['You beat them all! What\'ll I fight when I\'m big?', '＠Caring for this town is harder than that.', 'Then I\'ll start training right now!']]][a]
    },
    watchman: {
      hi: () => [],
      say: a => [[['Ah! Midnight! Huh? It\'s light out.', 'At my age, I nap standing up by day.'], ['No one dares the night but me and my gong.', 'One good bong, and the dark doesn\'t seem quite so scary.']], [['Ah! Mind the fire! Oh, it\'s you.', done('lampHub') ? 'Nights were pitch black. With the plaza lit, I needn\'t feel my way.' : 'People walk about at night again. They even say hello.']], [['Ah! I was just dreaming that morning came.', 'Huh? It\'s morning! It wasn\'t a dream.']]][a]
    },
    courier: {
      hi: a => a ? ['Mail\'s here!', 'Whose letter is this?'] : ['Is the road open yet?', 'Sigh... Returned again.'],
      say() {
        const n = ['lampReed', 'lampThunder', 'lampSpring', 'lampPoplar', 'lampBell'].filter(done).length, L = n ? [[`The roads are open! I've already run to ${n} of the five towns, and my soles are worn flat.`, 'Best part of the job? They open the door and smile before they even read it.']] : [['The roads are out. Three years, and not one delivery.', 'I come look every morning. Maybe today\'s the day it opens.']];
        L.push(n === 5 ? ['My bag\'s nearly empty. Three years of mail, delivered.', 'There\'s one left, with no name on it. Where does it go, I wonder?'] : ['Are you fast? Let\'s race sometime!', hero('＠With my Somersault Cloud? You\'d be crushed.', '＠Sure, but put the mail down first.'), 'Never mind, then. The mail stays with me.']); return L;
      }
    },
    peddler: {
      hi: () => ['Sigh... Another bowl.', 'This soup is so good!'],
      say: a => [[['At this rate, I\'ll spend New Year\'s at this inn.', 'Monsters or broken roads, either way I\'m stuck here.'], ['See this map? I\'m going everywhere I\'ve circled.', 'Right now, I can get as far as my room upstairs.']], [beat('palace') ? ['South\'s open, so west is next? I listen for news every day.', 'Thanks to you, my food tastes better.'] : ['Someone\'s fighting monsters. You?', 'Please do the south river! My goods go by water!']], [['The roads are open! I can finally go!', 'Right after this bowl. I\'ve grown attached to the food.']]][a]
    }
  };
  const turn = (id, L) => { const n = tk[id] = (tk[id] == null ? -1 : tk[id]) + 1; return L[n % L.length]; }, tk = {};

  function snack(id, lines, w, opt) {
    const p = S().p, t = turn(id, lines); if (p.hp >= p.maxHp) return K.say(t.concat(w[1]));
    K.ask(t.concat(w[0]), y => { if (!y) return K.say([w[2]]); if (p.money < 5) { K.snd('no'); return K.say([w[3]]); } p.money -= 5; p.hp = Math.min(p.maxHp, p.hp + 2); K.snd('heal'); K.fx(p.x, p.y - 18, 'shimmer'); K.say([w[4](), w[5]]); }, opt);
  }



  const BOSS = ['cellar', 'palace', 'lavacave', 'icepalace', 'tomb', 'sandcity', 'tower', 'bogcave', 'gearworks', 'cloudpalace'];
  const bowl = () => F().bowl || (F().bowl = { paid: {}, best: {}, free: 0 }), won = () => BOSS.filter(m => bowl().best[m]).length, sec = t => t >= 60 ? `${Math.floor(t / 60)}m ${Math.floor(t % 60)}s` : `${t.toFixed(1)}s`;
  WHO.beggar = {
    hi: () => F().bowl ? ['Look in the bowl...', 'Sleepy?'] : ['Spare a little...', 'Kindness comes back...'],
    talk() {
      const p = S().p;
      if (!F().bowl) return K.ask(['Spare 10 silver? I\'ve had nothing hot in three days.'], y => {
        if (!y) return K.say(['That\'s all right. Not many people even stop to listen anymore.']); if (p.money < 10) { K.snd('no'); return K.say([`You're broke too? ...Haha, then we're just alike.`]); }
        p.money -= 10; K.snd('coin'); bowl().free = 1; K.say(['Kindness comes back. This bowl isn\'t just for begging.', '(He pours a little water into the bowl. It ripples, then goes still.)', 'Every fight you\'ve had stays in your heart. Sleep by this water, and fight it again.', 'Losing won\'t hurt. Winning pays nothing. But you\'ll see how you\'ve grown.'], () => dreamMenu());
      }, ['Give 10 silver', 'Sorry, not now']);
      if (won() === 10 && !bowl().all) return story();
      dreamMenu();
    }
  };
  function dreamMenu() {
    const L = BOSS.filter(beat), p = S().p; if (!L.length) return K.say(['The bowl\'s still empty for now.', 'Come back once you\'ve beaten someone tough. The bowl will wait.']);
    K.ask([bowl().all ? turn('bowl', ['Who\'ll you dream of? Old friend, old foe, all fine.', 'Same bowl. Same water. You\'re what changed.', 'Sit if you\'re sleepy. No one will mind.']) : turn('bowl', ['The water\'s still. Care to sleep a bit?', 'All you\'ve beaten still wait in this bowl.', 'The first dream of each foe costs 10 silver. Even dreams must eat.'])], y => { if (!y) return K.say(['All right. Good that you\'re not sleepy.']);
      const list = BOSS.filter(beat); K.list({ title: '[Bowl of Dreams] Who will you dream of?', sel: 0, bye: 'Not sleepy? Another day, then.',
        rows: () => list.map(m => { const b = bowl().best[m], free = bowl().paid[m] || bowl().free > 0; return { label: K.boss(m), right: b ? `Best: ${sec(b)}` : free ? 'Not beaten yet' : '10 silver', desc: b ? 'Beaten in a dream. Try again for a faster time.' : free ? 'Fight again. Lose and you just wake up, nothing lost.' : 'First dream: 10 silver. After that, free.', dim: !free && p.money < 10 }; }),
        pick: i => { const m = list[i], B = bowl(); if (!B.paid[m]) { if (B.free > 0) B.free = 0; else if (p.money < 10) { K.snd('no'); return K.toast('Not enough silver.', 1.4); } else { p.money -= 10; K.snd('coin'); } B.paid[m] = 1; } K.list(null); K.say(['Watch the water... Breathe slowly.', '(A familiar shape rises to the surface.)'], () => K.dream(m, wake), { who: 'beggar' }); } });
    }, ['Gaze into the bowl', 'Not yet']);
  }

  function wake(m, r) {
    const B = bowl(), n = K.boss(m), old = B.best[m], who = { who: 'beggar' };
    if (r.won) { const best = !old || r.t < old; if (best) B.best[m] = Math.max(0.1, Math.round(r.t * 10) / 10); K.snd('great');
      K.say([`Awake? In your dream, you beat ${n} in ${sec(r.t)}.` + (old ? best ? ' Faster than last time!' : ` Your best is still ${sec(old)}.` : ''), won() === 10 && !B.all ? '...All ten. You\'ve beaten every one.' : old ? pick(['You\'re much quicker on your feet.', 'You were smiling in your sleep.', 'In there, it seemed glad to see you again.']) : `That makes ${won()} beaten in the Bowl of Dreams.`], won() === 10 && !B.all ? story : null, who); }
    else K.say([r.why === 'out' ? 'Awake? Drift too far and you wake right up.' : r.why === 'quit' ? 'Awake? No need to fight. It\'s your dream.' : pick(['Awake? There, there. Just a dream.', 'Ouch, you kicked me. Lost in the dream? Just sleep again.', 'Losing\'s fine. Now you know its nastiest move.'])], null, who);
  }
  function story() {
    bowl().all = true; const p = S().p; K.say(['All ten beaten. ...Then let me tell you a dream.', 'There once was a lamplighter. Every autumn he went town to town, lighting six lanterns.', 'Then the festivals stopped. With nowhere to go, he kept on walking, with only a lamp oil bowl left.', done('festival') ? 'The other night, I saw all six lanterns light up. ...This time, it wasn\'t my doing. How lovely.' : 'See the six lantern stands? When they\'re all lit, come and wake me.', 'Take this back. I never lacked money, only someone to talk to.'], () => { p.money += 100; K.snd('get'); K.say(['(The Old Beggar gives back every bit of the 100 silver you gave him!)', 'You can still dream for free. Come whenever you like.'], null, { who: 'beggar' }); }, { who: 'beggar' });
  }



  const WALK = { waterboy: { path: [[27, 17], [27, 15], [11, 15]], stop: 4, v: 27, block: ['Coming through!', 'Careful! It\'ll splash!'] }, courier: { path: [[23, 22], [23, 23], [16, 23]], stop: 7, v: 40, block: ['Make way! Mail!'] } };
  const KIDS = { fatkid: { zone: [9, 8, 5, 5], v: 46 }, polegirl: { zone: [9, 8, 5, 5], v: 48, chase: 'fatkid' } };
  const CHAT = [
    { ids: ['washmaid', 'beanaunt'], sets: a => [[[0, 'How many pounds, Auntie?'], [1, 'Can\'t finish. Can chat!'], [0, 'You eat one in three!']], [[1, 'Let me tell you...'], [0, 'The inn again?'], [1, 'How did you know?!']], a === 2 ? [[0, 'So sunny today!'], [1, 'I could use a wash myself.']] : [[0, 'When will that cloud go?'], [1, 'Soon. Someone\'s on it.']]] },
    { ids: ['fatkid', 'polegirl'], sets: () => [[[1, 'Halt! You\'re a monster!'], [0, 'Why is it always me?!']], [[0, 'Your turn to be monster!'], [1, 'Nope, I\'m the hero!']], [[1, 'Giant Whirling Pole!'], [0, 'Waaaaah!']]] }
  ];
  const near = (a, b, x, y) => Math.abs(a.x - b.x) < x && Math.abs(a.y - b.y) < (y == null ? x : y);
  let sayN = 0; const talk = (e, s, t) => { e.sayN = ++sayN; e.bo = null; e.ba = 1; e.sayP = [e.x, e.y]; e.sayM = 0; e.say = s; e.sayT = t || 1.3 + s.length * (G.lang === 'en' ? 0.055 : 0.11); };

  function stepTo(e, x, y, v, dt) {
    const dx = x - e.x, dy = y - e.y, d = Math.hypot(dx, dy), p = S().p; if (d < 1) return 'there'; const n = Math.min(d, v * dt), nx = e.x + dx / d * n, ny = e.y + dy / d * n, want = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 3 : 2) : dy > 0 ? 0 : 1;
    if (near({ x: nx, y: ny }, p, 14, 11) && Math.hypot(nx - p.x, ny - p.y) < Math.hypot(e.x - p.x, e.y - p.y)) return 'hero';
    if (!K.stand(e, nx, ny)) return 'wall'; e.x = nx; e.y = ny; e.face = e.want = want; e.mov = true; e.walkN = (e.walkN || 0) + n / 15; return 'go';
  }
  function walk(e, W, dt) {
    if (!e.pth) { e.pth = W.path.map(([x, y]) => [x * T + 8, y * T + 14]); e.k = 1; e.kd = 1; e.rest = 1 + Math.random() * 2; }
    if (e.rest > 0) { e.rest -= dt; return; }
    const q = e.pth[e.k], r = stepTo(e, q[0], q[1], W.v, dt); if (r === 'go') { e.wait = 0; return; }
    if (r === 'there') { const end = e.k + e.kd < 0 || e.k + e.kd >= e.pth.length; if (end) { e.kd = -e.kd; e.rest = W.stop; e.want = 0; } e.k += e.kd; return; }
    e.wait = (e.wait || 0) + dt; if (r === 'hero' && e.wait > 0.5 && !(e.sayT > 0) && !(e.cd > 0)) { talk(e, pick(W.block)); e.cd = 5; }
  }
  function play(e, W, dt) {
    if (e.rest > 0) { e.rest -= dt; if (e.rest <= 0) { const [zx, zy, zw, zh] = W.zone, o = W.chase && (typeof W.chase === 'function' ? W.chase(e) : ent(W.chase)); let x = (zx + Math.random() * zw) * T, y = (zy + Math.random() * zh) * T + 10; if (o && Math.random() < 0.75) { const a = Math.random() * 6.283; x = o.x + cos(a) * 20; y = o.y + sin(a) * 14; } e.to = [Math.max(zx * T + 6, Math.min((zx + zw) * T - 6, x)), Math.max(zy * T + 12, Math.min((zy + zh) * T - 2, y))]; e.run = 2.6; } return; }
    if (!e.to) { e.rest = rnd(0.5, 2); return; } e.run -= dt; const r = stepTo(e, e.to[0], e.to[1], W.v, dt); if (r !== 'go' || e.run <= 0) { e.to = null; e.rest = rnd(0.8, 3.6); e.want = 0; if (r === 'hero') e.want = e.face; }
  }
  const ent = id => S().ents.find(e => e.type === 'npc' && e.id === id);




  const PETS = { dog: { v: 30, step: 1.7, hi: 'Woof!', sit: true, pat: ['Woof! Woof!', '(The tail wags even faster!)'] }, hen: { v: 20, step: 1.1 }, chick: { v: 20, step: 1.6 } }, STALLS = {}, TOY = {};

  const ASK = {}, HI = {}, ACT = {}, FLOAT = {}, asked = id => (ASK[id] || []).find(q => !F()['a_' + q.k] && q.c());
  const wet = (x, y) => [-9, 9].every(q => K.tile(Math.floor((x + q) / T), Math.floor((y + 3) / T)) === '~' && K.tile(Math.floor((x + q) / T), Math.floor((y - 5) / T)) === '~');
  function pet(e, dt) {
    const p = S().p, P = PETS[e.k], lazy = P.hi ? rnd(3, 8) : rnd(1, 4); if (e.hx == null) { e.hx = e.x; e.hy = e.y; e.face = 1; e.rest = rnd(1, 4); e.wn = 0; } e.mov = false; if (P.still) return; const d = Math.hypot(e.x - p.x, e.y - p.y);
    const go = (x, y, v) => { const dx = x - e.x, dy = y - e.y, L = Math.hypot(dx, dy); if (L < 1.5) return false; const n = Math.min(L, v * dt), nx = e.x + dx / L * n, ny = e.y + dy / L * n; if (Math.abs(dx) > 1) e.face = dx > 0 ? 1 : -1; if (P.water ? !wet(nx, ny) : !K.stand(e, nx, ny)) return false; if (P.roam && Math.hypot(nx - e.hx, ny - e.hy) > P.roam * T && Math.hypot(nx - e.hx, ny - e.hy) > Math.hypot(e.x - e.hx, e.y - e.hy)) return false; e.x = nx; e.y = ny; e.mov = true; e.wn += n; return true; };
    if (d < (P.shy || 13)) { const a = Math.atan2(e.y - p.y, e.x - p.x) || 0.7; e.to = null; e.rest = 0.4; if ([0, 0.8, -0.8, 1.5, -1.5].some(q => go(e.x + cos(a + q) * 12, e.y + sin(a + q) * 12, P.run || 66))) { if (e.k === 'hen' && !(e.cl > 0)) { e.cl = 2; e.flap = 0.5; } } return; }
    e.cl = Math.max(0, (e.cl || 0) - dt); e.flap = Math.max(0, (e.flap || 0) - dt);
    if (P.hi && d < 58) { e.happy = 1; e.face = p.x > e.x ? 1 : -1; e.to = null; e.rest = 1.5; if (!e.met) { e.met = 1; talk(e, P.hi, 1.2); } return; } if (P.hi) { e.happy = 0; if (d > 120) e.met = 0; }
    if (e.k === 'chick') { const m = S().ents.find(o => o.type === 'pet' && o.k === 'hen'); if (m) { const x = m.x - (m.face || 1) * (9 + e.i * 7) + sin(e.t * 0.9 + e.i * 2) * 4, y = m.y + 2 + cos(e.t * 0.7 + e.i * 2.4) * 4; if (Math.hypot(x - e.x, y - e.y) > 5 || e.mv2) { e.mv2 = (go(x, y, 34) || go(x, e.y, 34) || go(e.x, y, 34)) && Math.hypot(x - e.x, y - e.y) > 2; } } return; }
    if (e.rest > 0) { e.rest -= dt; if (e.rest <= 0) { const r = e.r || 1.6; e.to = [e.hx + rnd(-r, r) * T, e.hy + rnd(-r, r) * T * 0.6]; e.run = 3; } return; }
    if (!e.to) { e.rest = rnd(1, 3); return; } e.run -= dt; if (!go(e.to[0], e.to[1], P.v) || e.run <= 0) { e.to = null; e.rest = lazy; }
  }


  let chatT = 3, chat = null, last = null;
  function tick(dt) {
    const st = S(), p = st.p; if (st.fest || !p) return; if (last !== st.map) { last = st.map; chat = null; chatT = 2.5; }
    let busy = 0; for (const e of st.ents) if (e.sayT > 0) { e.sayT -= dt; busy++; }
    for (const e of st.ents) {
      if (e.type === 'pet') { e.heart = Math.max(0, (e.heart || 0) - dt); pet(e, dt); continue; } if (e.type === 'toy') { e.t += dt; TOY[e.k](e, dt); continue; } if (e.type !== 'npc') continue; if (ACT[e.id]) ACT[e.id](e, dt, p); const say = WHO[e.id] ? WHO[e.id].hi : HI[e.id]; if (!say) continue;
      e.cd = Math.max(0, (e.cd || 0) - dt); e.mov = false; if (e.up > 0 && (e.up -= dt) <= 0) e.spr = 'watchman';
      if (e.back > 0) { e.back -= dt; if (e.back <= 0) e.want = e.home || 0; continue; }
      if (e.later && (e.later[0] -= dt) <= 0) { talk(e, e.later[1]); e.later = null; }
      const W0 = WALK[e.id], W = W0 && W0.at ? W0.at[st.map] : W0 && st.map === (W0.map || 'hub') ? W0 : null, Q = KIDS[e.id]; if (W) walk(e, W, dt); else if (Q) { play(e, Q, dt); if (Q.act) Q.act(e, dt, p); } else if (e.home) e.want = e.home;
      if (e.cd <= 0 && busy < 2 && !(e.sayT > 0) && near(e, p, 50, 40) && !(chat && chat.g.ids.includes(e.id))) { const q = asked(e.id), L = q ? [q.hi] : G.quests && G.quests.mark(e.id) ? [] : say(age()); if (L.length) { const s = L[((e.hn || 0) + 1) % L.length]; if (crowded([[e, s]])) { e.cd = rnd(1, 2); continue; } e.hn = (e.hn || 0) + 1; talk(e, s); busy++; } e.cd = rnd(13, 20); }
    }
    if (chat) { chat.t -= dt; if (chat.t <= 0) { const q = chat.L[chat.i++], e = q && ent(chat.g.ids[q[0]]); if (!e || !near(e, p, 130, 100)) { chat = null; chatT = rnd(9, 15); } else { talk(e, q[1]); chat.t = e.sayT + 0.35; } } }
    else if ((chatT -= dt) <= 0) { chatT = 1; const L = CHAT.filter(g => g.ids.every(id => { const e = ent(id); return e && near(e, p, 96, 74); })); if (L.length) { const g = pick(L), sets = g.sets(age()), n = (g.n == null ? -1 : g.n) + 1, Z = sets[n % sets.length]; if (crowded(Z.map(q => [ent(g.ids[q[0]]), q[1]]))) return; g.n = n; chat = { g, L: Z, i: 0, t: 0 }; for (const id of g.ids) ent(id).cd = 12; } }
  }


  const { Pen, R, TAU, ik } = G.rig, C = G.npcKit.C, once = {}, memo = (k, f) => once[k] || (once[k] = f());
  const DOG = R('#6a3a18 #a0622a #d09448 #f0c078 #ffe6b4'), CRM = R('#a88860 #d8bc90 #f6e4c0 #fff6e0 #ffffff'), HEN = R('#5a2a18 #8e4a26 #bc7238 #e4a058 #ffd498'), CHK = R('#b8801c #e4b030 #fcd858 #ffee98 #fffbd8'), SUG = R('#8a4408 #c87414 #f4a828 #ffd468 #fff6c8');
  function dog(f, mode) {
    const p = new Pen(), a = f / 8 * TAU, w = mode === 1 ? a : 0, wag = sin(a * 2) * (mode === 2 ? 1 : 0.35), up = mode === 1 ? Math.abs(sin(w)) * 0.8 : sin(a) * 0.4;
    if (mode === 2) {
      p.begin().chain([[-7, -5], [-11.4, -9], [-12 + wag * 2.4, -15]], 2.4, 1.5).fill(DOG, { r: 2.2, b: 0.06 }); p.begin().cap(4, -11, 2.2, 5.4, -1.6, 1.9).fill(DOG, { r: 2.2, b: -0.12 });
      p.begin().poly([[-8.4, 0], [-9, -6], [-4, -13], [2, -18], [6.4, -15], [6.6, -8], [3, -3], [1, 0]], true).fill(DOG, { r: 5 }); p.begin().ell(-3.6, -4.4, 4.4, 4.2).fill(DOG, { r: 4, b: 0.06 }); p.begin().ell(4.6, -10.6, 2.2, 4.6).fill(CRM, { r: 2.2, edge: 0 }); p.begin().cap(3, -11, 2.2, 3.8, -1.6, 2).fill(DOG, { r: 2.2, b: 0.04 }); for (const x of [-2.4, 4.8]) p.begin().ell(x, -1.2, 2.8, 1.5).fill(CRM, { r: 1.6 }); headD(6.6, -22 - up); return p.done(false);
    }
    p.begin().chain([[-10, -15], [-14.4, -18.6], [-13.4 + wag * 1.6, -23.4]], 2.3, 1.5).fill(DOG, { r: 2.2, b: 0.06 });
    const leg = (x, k, b) => { const t = mode === 1 ? cos(w + k) * 3.6 : 0, u = mode === 1 ? Math.max(0, -sin(w + k)) * 2 : 0; p.begin().cap(x, -10, 2.4, x + t, -2 - u, 1.7).fill(DOG, { r: 2.2, b }); p.begin().ell(x + t + 0.8, -1.2 - u, 2.4, 1.4).fill(CRM, { r: 1.5, b }); };
    leg(-6.4, Math.PI, -0.16); leg(7.4, 0, -0.16); p.begin().ell(0, -12.6 - up, 11, 5.6).fill(DOG, { r: 5 }); p.begin().ell(1.4, -9.4 - up, 7.4, 2.4).fill(CRM, { r: 2.4, edge: 0 }); leg(-8, 0, 0.04); leg(5.8, Math.PI, 0.04); headD(12, -20.4 - up); return p.done(false);
    function headD(x, y) { p.begin().poly([[x - 4.6, y - 3], [x - 4.4, y - 9.4], [x - 0.4, y - 5.4]], true).fill(DOG, { r: 1.8, b: -0.16 }); p.begin().ell(x, y, 6.4, 5.8).fill(DOG, { r: 5, b: 0.06 }); p.begin().ell(x + 5.2, y + 1.8, 4, 2.9).fill(CRM, { r: 2.6, b: 0.06, edge: 0.7 }); p.begin().poly([[x - 2, y - 4], [x + 0.4, y - 10.6], [x + 3.4, y - 4.6]], true).fill(DOG, { r: 2, b: 0.04 }); p.px(x + 0.8, y - 6.6, '#e8a088'); p.px(x + 0.8, y - 7.6, '#e8a088'); for (const [u, v] of [[8.4, 0.4], [9.2, 0.4], [8.8, 1.2]]) p.px(x + u, y + v, '#2a1620'); if (f === 5 && mode !== 1) for (const u of [2, 3, 4]) p.px(x + u, y - 0.6, '#2a1620'); else { for (const v of [-1.8, -0.8, 0.2]) { p.px(x + 2.8, y + v, '#2a1620'); p.px(x + 3.8, y + v, '#2a1620'); } p.px(x + 2.8, y - 1.8, '#ffffff'); } for (const u of [5, 6, 7]) p.px(x + u, y + 3.6, '#8a4a34'); if (mode === 2) { p.px(x + 6, y + 4.6, '#f07a78'); p.px(x + 7, y + 4.6, '#f07a78'); p.px(x + 6, y + 5.6, '#e05a60'); } }
  }
  function hen(f, mode) {
    const p = new Pen(), a = f / 8 * TAU, nod = mode === 1 ? cos(a) * 1.4 : 0, down = mode === 2 ? (f % 4 < 2 ? 1 : 0.86) : 0;
    for (const [x, k] of [[-1.4, 0], [1.8, Math.PI]]) { const t = mode === 1 ? cos(a + k) * 2.6 : 0, u = mode === 1 ? Math.max(0, -sin(a + k)) * 1.4 : 0; for (let v = 0; v < 5; v++) p.px(x + t * v / 4, -5 + v - (v > 2 ? u : 0), '#e89a30'); for (const q of [0, 1, 2]) p.px(x + t + q, -u, '#d8842a'); }
    for (const [u, v] of [[-12.6, -13], [-12, -16.4], [-9.6, -18.4]]) p.begin().chain([[-5, -9], [u, v]], 2.6, 1.1).fill(HEN, { r: 2, b: -0.1 }); p.begin().ell(-0.6, -9, 7.6, 5.6).fill(HEN, { r: 5 }); p.begin().ell(3.4, -8.2, 3.6, 4.2).fill(CRM, { r: 3.4, edge: 0, b: 0.02 });
    p.begin(); if (mode === 3) p.poly([[-4, -10], [-6 - (f % 2) * 2, -17 - (f % 2) * 2], [2, -12], [2, -8]], true).fill(HEN, { r: 2.6, b: 0.12 }); else p.ell(-2, -9, 4.6, 3.2, 0.2).fill(HEN, { r: 3, b: 0.12, edge: 0.7 });
    const hx = 5.8 + nod + down * 4.6, hy = -16.6 + down * 11; p.begin().cap(4, -10.6, 2.8, hx, hy + 1, 2.3).fill(CRM, { r: 2.6, b: 0.02 }); p.begin().ell(hx + 0.4, hy, 3.1, 3).fill(CRM, { r: 2.8, b: 0.06 }); p.begin().ell(hx - 1, hy - 3.2, 1.2, 1.5).ell(hx + 0.9, hy - 3.7, 1.2, 1.6).ell(hx + 2.4, hy - 2.8, 0.9, 1.2).fill(C.RED, { r: 1.4, b: 0.1 }); p.begin().poly([[hx + 3, hy - 0.8], [hx + 6, hy + 0.5], [hx + 3, hy + 1.4]]).fill(C.GOLD, { r: 1.2, b: 0.06 }); p.px(hx + 1.4, hy - 0.8, '#2a1620'); p.px(hx + 1.4, hy + 0.2, '#2a1620'); p.px(hx + 2.6, hy + 2.2, '#d8402c'); p.px(hx + 2.6, hy + 3.2, '#d8402c'); return p.done(false);
  }
  function chick(f, mode) { const p = new Pen(), u = mode === 1 ? f % 2 : 0, d = mode === 2 && f % 4 < 2 ? 1 : 0; for (const [x, k] of [[-1, 0], [1.2, 1]]) { p.px(x, -1 - (k === u && mode === 1 ? 1 : 0), '#e08a28'); p.px(x + 1, -(k === u && mode === 1 ? 1 : 0), '#d07a20'); } p.begin().ell(0, -4.2 - u * 0.6, 3.6, 3).fill(CHK, { r: 3 }); p.begin().ell(2 + d, -7.6 - u * 0.6 + d * 2.4, 2.6, 2.5).fill(CHK, { r: 2.4, b: 0.08 }); p.px(3 + d, -8.2 - u * 0.6 + d * 2.4, '#2a1620'); p.px(4.8 + d, -7.4 - u * 0.6 + d * 2.4, '#e8842a'); p.px(5.8 + d, -7.4 - u * 0.6 + d * 2.4, '#e8842a'); p.px(-1.4, -4.6, CHK[1]); p.px(-0.4, -4, CHK[1]); return p.done(false); }

  function vegStall() {
    const p = new Pen(), L = C.WOOD; for (const x of [-20, 20]) p.begin().cap(x, 0, 1.4, x, -52, 1.4).fill(L, { r: 1.5, b: 0.06 }); p.begin().poly([[-22, -16], [22, -16], [20, -2], [-20, -2]]).fill(L, { r: 3, b: -0.06, paint: (x, y) => Math.floor(y + 60) % 5 === 0 ? L[1] : null });
    p.begin().poly([[-20, -27], [20, -27], [23, -15], [-23, -15]]).fill(L, { r: 2, b: 0.1 }); const basket = (x, y, col, dots) => { p.begin().ell(x, y, 7.2, 4.4).fill(C.STRAW, { r: 2, b: -0.04, paint: (u, v) => (Math.floor(u) + Math.floor(v) * 2) % 4 === 0 ? C.STRAW[1] : null }); for (const [u, v, r] of dots) p.begin().ell(x + u, y + v, r, r * 0.9).fill(col, { r, b: 0.08 }); };
    basket(-13.6, -20, C.LEAF, [[-3, -1.6, 3], [2.8, -2, 3.2], [0, 0.6, 3]]); for (const [x, y] of [[-17, -22], [-11, -22.6], [-13.4, -19.6]]) { p.px(x, y, '#e8f8c0'); p.px(x + 1, y, '#e8f8c0'); } basket(0.4, -20, C.RED, [[-3.4, -1.4, 2.6], [0.4, -2.4, 2.7], [3.8, -1.2, 2.5], [-1.4, 0.8, 2.6], [2.2, 0.9, 2.5]]); for (const [x, y] of [[-3, -23.4], [0.8, -24.6], [4.2, -23.2]]) p.px(x, y, C.GREEN[3]);
    p.begin().ell(14, -20, 7.2, 4.4).fill(C.STRAW, { r: 2, b: -0.04 }); for (const [x, k] of [[10.4, -0.2], [13, 0], [15.6, 0.1], [18, 0.3]]) { p.begin().cap(x, -23, 1.8, x + k * 6, -17.4, 0.7).fill(C.GOURD, { r: 1.7, b: 0.04 }); for (const q of [-1, 0, 1]) p.px(x + q, -25.4 - (q ? 0 : 1), C.GREEN[3]); }
    const top = x => -58 + Math.abs(x) * 0.1, bot = x => -45 + Math.abs(sin((x + 24) / 8 * Math.PI)) * 3, Z = [[-19, -59], [19, -59]]; for (let x = 24; x >= -24; x -= 1) Z.push([x, bot(x)]); void top; p.begin().poly(Z).fill(C.CREAM, { r: 4, b: 0.02, paint: (x, y) => { const k = Math.floor((x * (19 + (y + 59) * 0.36) ** -1 * 19 + 24) / 8); return k % 2 === 0 ? (y < -54 ? C.RED[3] : y > bot(x) - 3 ? C.RED[1] : C.RED[2]) : null; } }); return p.done(false);
  }
  function sugarStall(f) {
    const p = new Pen(), L = C.WOOD, a = f / 8 * TAU; p.begin().cap(13, 0, 1.4, 13, -34, 1.4).fill(L, { r: 1.5 }); p.begin().cap(13, -33, 5, 13, -47, 5).fill(C.STRAW, { r: 4.4, paint: (x, y) => (Math.floor(x * 2) + Math.floor(y)) % 5 === 0 ? C.STRAW[1] : null }); for (const y of [-34, -46]) p.begin().chain([[8.4, y], [17.6, y]], 1, 1).fill(C.RED, { r: 1.1, b: 0.1 });
    const fig = (x, y, u, v, col, kind) => { p.begin().cap(x, y, 0.6, u, v, 0.6).fill(C.STRAW, { r: 0.8 }); p.begin().ell(u, v, 3.2, 2.9); if (kind === 0) p.ell(u - 1.4, v - 4, 1, 2.2).ell(u + 1.4, v - 4, 1, 2.2); else if (kind === 1) p.ell(u + 3.4, v + 0.6, 2, 1.4).ell(u - 3.4, v - 1.4, 1.6, 2); else p.ell(u, v - 3.6, 2.2, 2); p.fill(col, { r: 2.6, b: 0.14 }); p.px(u - 1, v - 1.4, '#ffffff'); }; fig(9, -36, 2.6, -41, SUG, 0); fig(17, -36, 22.6, -40, C.RED, 1); fig(9.6, -44, 4, -51.6, C.GREEN, 2); fig(16.6, -45, 21.4, -52, SUG, 1); fig(13, -47, 12.8, -57, C.PINK, 0);
    p.begin().poly([[-18, -17], [7, -17], [6, 0], [-17, 0]]).fill(L, { r: 3.4, paint: (x, y) => Math.floor(x + 60) % 6 === 0 ? L[1] : null }); p.begin().poly([[-10, -11], [-1, -11], [-1, -2.4], [-10, -2.4]]).fill(C.HBK, { r: 1.6, b: -0.2 }); for (const [x, h] of [[-7.6, 3 + sin(a)], [-5, 4.6 + sin(a + 2)], [-2.8, 3 + sin(a + 4)]]) { p.begin().ell(x, -3 - h * 0.5, 1.5, h * 0.6).fill(C.GOURD, { r: 1.4, b: 0.2, edge: 0 }); p.px(x, -3.4, '#fff2a0'); }
    p.begin().poly([[-20, -19.6], [9, -19.6], [8, -16.4], [-19, -16.4]]).fill(L, { r: 1.6, b: 0.14 }); p.begin().poly([[-14, -25], [2, -25], [0.4, -19], [-12.4, -19]]).fill(C.GOLD, { r: 3, b: -0.16 }); p.begin().ell(-6, -25, 8, 2.3).fill(SUG, { r: 2, b: 0.1 }); const b = (f * 1.7) % 9 - 10; p.px(b, -25.4, '#fff6c8'); p.px(b + 1, -25.4, '#fff6c8'); for (let k = 0; k < 4; k++) { const h = (k * 4 + f * 2) % 16; p.px(-6 + sin(h * 0.5 + k) * 3, -28 - h, h < 9 ? '#ffffff' : '#e4e0f0'); } return p.done(false);
  }
  function drawEnt(c, st, e, x, y) {
    let F0; const f = Math.floor((e.t || 0) * 8 + (e.i || 0) * 3) % 8;
    if (e.type === 'toy') return G.folk.TOYDRAW(c, e, x, y);
    if (e.type === 'stall' && STALLS[e.k]) F0 = memo(e.k + f, () => STALLS[e.k].paint(f)); else if (e.type === 'stall') F0 = e.k === 'veg' ? memo('veg', vegStall) : memo('sugar' + f, () => sugarStall(f));
    else { const P = PETS[e.k], w = Math.floor((e.wn || 0) / P.step) % 8, pk = !e.mov && (e.t * 0.35 + (e.i || 0) * 0.3) % 1 < 0.45, m = e.mov ? 1 : P.sit ? (e.happy || e.rest > 2 ? 2 : 0) : e.k === 'hen' && e.flap > 0 ? 3 : pk ? 2 : 0, q = m === 1 ? w : f, fn = P.paint || { dog, hen, chick }[e.k]; F0 = memo(e.k + (P.paint ? e.i || 0 : '') + m + '_' + q, () => fn(q, m, e.i || 0)); if (e.k === 'dog' && m === 2 && !e.happy) F0 = memo('dog2_' + (f === 5 ? 5 : 0), () => dog(f === 5 ? 5 : 0, 2)); }
    if (e.face === -1) { c.save(); c.scale(-1, 1); c.drawImage(F0.im, -x - F0.at[0], y - F0.at[1]); c.restore(); } else c.drawImage(F0.im, x - F0.at[0], y - F0.at[1]);
  }


  const headH = e => e.type === 'pet' ? 20 : (e.hh || (e.hh = G.npc(e.spr, 0, 0).at[1] / G.K)) + 1;
  function overlay(b, U) {
    const st = S(); if (st.dream) dreamDraw(b, U); if (st.fest || st.dialog || st.pause || st.list || st.slide || st.hold || st.fishing) return;
    for (const e of st.ents) {
      const x = e.x - st.cam.x, y = e.y - st.cam.y; if (x < -20 || x > 340 || y < 0 || y > 240) continue;
      if (e.type === 'npc' && e.spr === 'watchman') for (let k = 0; k < 2; k++) { const u = (st.t * 0.4 + k * 0.5) % 1; U.text('z', x + 9 + u * 7 + sin(u * 6) * 1.4, y - headH(e) - u * 12, { size: 6 + u * 3, color: '#dfe8ff', a: Math.min(1, (1 - u) * 2.4) }); }
      if (e.type === 'npc' && FLOAT[e.id] && !(e.sayT > 0)) FLOAT[e.id]().forEach((s, k, L) => { for (let j = 0; j < 2; j++) { const u = (st.t * 0.32 + j * 0.5 + k * 0.23) % 1; U.text(s, x + 8 + k * 5 - L.length * 2 + sin(u * 7 + k) * 3, y - headH(e) + 6 - u * 20, { size: 7 + k, color: k ? '#ffe8a0' : '#ffffff', a: Math.min(1, (1 - u) * 2.2) }); } });
      if (e.type === 'pet' && PETS[e.k].zzz && !(e.sayT > 0)) { const u = (st.t * 0.35) % 1; U.text('z', x - 3 + u * 6, y - 12 - u * 10, { size: 5.5 + u * 2.5, color: '#dfe8ff', a: Math.min(1, (1 - u) * 2.4) }); }
      if (e.heart > 0) { const u = 1 - e.heart / 1.4; U.text('♥', x, y - headH(e) - 4 - u * 12, { size: 9, align: 'center', color: '#ff7a90', a: Math.min(1, (1 - u) * 2) }); }
    }
    for (const o of layout(st.t).reverse()) bubble(b, U, o);
  }

  function halve(s) {
    if (G.lang === 'en') { if (G.tw(s) <= 11) return [s]; const W = s.split(' '); let b = [s]; W.forEach((_, i) => { if (!i) return; const q = [W.slice(0, i).join(' '), W.slice(i).join(' ')], m = Math.max(...q.map(G.tw)); if (b.length < 2 || m < Math.max(...b.map(G.tw))) b = q; }); return b; }
    if (s.length <= 11) return [s]; const m = s.length / 2; let k = 0; for (let i = 1; i < s.length; i++) if ('，。！？、…～'.includes(s[i - 1]) && !'，。！？、…～'.includes(s[i]) && Math.abs(i - m) < Math.abs(k - m)) k = i;
    if (Math.abs(k - m) > 3) { k = Math.ceil(m); while (k < s.length - 1 && '，。！？、…～'.includes(s[k])) k++; } return [s.slice(0, k), s.slice(k)];
  }
  const BZ = G.lang === 'en' ? 5 : 5.5, BH = BZ * 4 / 3;

  function box0(e, s) {
    const st = S(), L = halve(s), w = Math.max(...L.map(q => G.lang === 'en' ? G.tw(q) : [...q].reduce((n, c) => n + (c.charCodeAt(0) < 256 ? 0.6 : 1), 0))) * BZ + 9, h = L.length * BH + 5, x = e.x - st.cam.x, y = e.y - st.cam.y - headH(e) - 2;
    return { e, L, w, h, x, y, x0: Math.max(4, Math.min(316 - w, x - w / 2)), y0: y - h - 4 };
  }
  const lap = (a, b, g) => a.x0 < b.x0 + b.w + g && b.x0 < a.x0 + a.w + g && a.y0 < b.y0 + b.h + g && b.y0 < a.y0 + a.h + g;

  function crowded(P) {
    const B = []; for (const o of S().ents) if (o.sayT > 0) B.push(box0(o, o.say)); if (chat) for (const q of chat.L) { const o = ent(chat.g.ids[q[0]]); if (o) B.push(box0(o, q[1])); }
    return P.some(([e, s]) => { const a = box0(e, s); return B.some(o => o.e !== e && lap(a, o, 5)); });
  }

  let layT = 0;
  function layout(t) {
    const k = Math.min(1, Math.max(0, t - layT) * 12); layT = t; const A = [];
    const T = S().ents.filter(o => o.sayT > 0); for (const e of T) if (e.sayP && Math.abs(e.x - e.sayP[0]) + Math.abs(e.y - e.sayP[1]) > 2) e.sayM = 1;
    for (const e of T.sort((a, b) => (a.sayM || 0) - (b.sayM || 0) || (a.sayN || 0) - (b.sayN || 0))) {
      const o = box0(e, e.say); if (o.x < -20 || o.x > 340 || o.y0 < 25 || o.y > 240) continue; const X = o.x0, Y = o.y0, ok = (x, y) => y >= 25 && x >= 4 && x + o.w <= 316 && o.x > x - 30 && o.x < x + o.w + 30 && !A.some(q => lap({ x0: x, y0: y, w: o.w, h: o.h }, q, 2.5)); let best = null;
      if (!A.some(q => lap(o, q, 2.5))) best = [X, Y]; else { const xs = [X], ys = [Y]; for (const q of A) { xs.push(q.x0 - o.w - 3, q.x0 + q.w + 3); ys.push(q.y0 - o.h - 3); } let m = 1e9; for (const x of xs) for (const y of ys) { const d = Math.abs(x - X) + Math.abs(y - Y) * 1.2; if (y <= Y && d < m && ok(x, y)) { m = d; best = [x, y]; } } }
      if (!best) { e.bo = null; continue; } const g = [best[0] - X, best[1] - Y]; e.bo = e.bo ? [e.bo[0] + (g[0] - e.bo[0]) * k, e.bo[1] + (g[1] - e.bo[1]) * k] : g; o.x0 = best[0]; o.y0 = best[1]; o.dx = X + e.bo[0]; o.dy = Y + e.bo[1];
      const hit = () => A.some(q => q.a > 0 && lap({ x0: o.dx, y0: o.dy, w: o.w, h: o.h }, { x0: q.dx, y0: q.dy, w: q.w, h: q.h }, 1.5));
      o.a = e.ba = Math.min(1, (e.ba == null ? 1 : e.ba) + k * 0.7); if (hit()) { e.bo = g; o.dx = best[0]; o.dy = best[1]; o.a = e.ba = hit() ? 0 : 0.01; } A.push(o);
    }
    return A;
  }
  function bubble(b, U, { L, w, h, x, y, a, dx: x0, dy: y0 }) {
    if (a < 0.02) return; b.globalAlpha = a;
    const box = (g, c) => { b.fillStyle = c; b.beginPath(); b.roundRect(x0 - g, y0 - g, w + g * 2, h + g * 2, 4); b.fill(); const u = Math.max(x0 + 6, Math.min(x0 + w - 6, x)); b.beginPath(); b.moveTo(u - 3 - g, y0 + h - 0.5); b.lineTo(u + 3 + g, y0 + h - 0.5); b.lineTo(u + (x - u) * 0.75, y + g * 1.4); b.fill(); };
    box(0.9, '#3a2440'); box(0, '#fffaf0'); L.forEach((q, i) => U.text(q, x0 + w / 2, y0 + 3 + i * BH, { size: BZ, align: 'center', color: '#3a2440', outline: false, a })); b.globalAlpha = 1;
  }
  let dv = null;
  function dreamDraw(b, U) {
    if (!dv) { dv = b.createRadialGradient(160, 104, 78, 160, 100, 200); dv.addColorStop(0, 'rgba(150,120,230,0)'); dv.addColorStop(1, 'rgba(150,120,230,0.42)'); }
    const st = S(), D = st.dream; b.fillStyle = dv; b.fillRect(0, 0, 320, 200); b.fillStyle = '#e6dcff'; for (let k = 0; k < 7; k++) { const u = (st.t * 0.05 + k * 0.143) % 1, x = (k * 53 + sin(st.t * 0.4 + k) * 12) % 320, a = sin(u * Math.PI) * 0.5; b.globalAlpha = a; b.beginPath(); b.arc(x, 200 - u * 190, 1 + (k % 3) * 0.5, 0, 7); b.fill(); } b.globalAlpha = 1; if (!st.pause && !st.dialog) U.text(`Dreaming  ${sec(D.t)}`, 312, 6, { size: 9, align: 'right', color: '#e6dcff' });
  }

  G.folk = {
    init(k) { Object.assign(K, k); }, ASK, HI, ACT, FLOAT, WHO, WALK, KIDS, CHAT, PETS, STALLS, TOY, BOSS, layout, box0, lap, kit: { K, hero, beat, done, over, pick, near, talk, snack, ent, rnd }, tick, drawEnt, overlay, dreamMenu, wake, ent,

    pat(fx, fy) {
      const e = S().ents.find(o => o.type === 'pet' && PETS[o.k].pat && Math.abs(o.x - fx) < 13 && Math.abs(o.y - 4 - fy) < 12); if (!e || e.heart > 0.7) return !!e; const P = PETS[e.k], f = F(), id = 'pat_' + e.k + (e.i || 0), n = f[id] = (f[id] || 0) + 1; e.happy = 1; e.rest = 3; e.to = null; K.snd('heart', P.still ? 0.7 : 1.1, 0.5);
      if (P.coy && n < 3) talk(e, P.coy[n - 1], 1.4); else { e.heart = 1.4; if (n % 3 === 0 || P.still) talk(e, P.pat[Math.floor(n / 3) % P.pat.length], 1.6); } return true;
    },
    talk(id) {
      const q = asked(id); if (q) { F()['a_' + q.k] = 1; const e = ent(id); if (e) { e.sayT = 0; e.cd = 14; } K.snd('solve', 1, 0.5); K.say(q.say); return true; }
      const w = WHO[id]; if (!w) return false; const e = ent(id); if (e) { e.sayT = 0; e.cd = 14; if (id === 'watchman') { e.spr = 'watchmanup'; e.up = 3; K.snd('clang', 0.8, 0.8); } }
      if (w.talk) w.talk(); else K.say(turn(id, w.say(age())), w.after); return true;
    }
  };
})();
