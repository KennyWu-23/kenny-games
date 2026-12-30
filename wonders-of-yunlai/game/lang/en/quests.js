/* 由 tools/i18n/i18n.js 產生，不要手改 */ 'use strict';



(function () {
  const TOWN = ['Yunlai Town', 'Reedbay Village', 'Thunderstead Village', 'Warmspring Village', 'Poplar Station', 'Bronzebell Town'], LAMP = ['Cloud Lantern', 'Fish Lantern', 'Drum Lantern', 'Plum Lantern', 'Camel Bell Lantern', 'Spinning Lantern'], LQ = ['lampHub', 'lampReed', 'lampThunder', 'lampSpring', 'lampPoplar', 'lampBell'];
  const TMAP = [['hub', 20, 20], ['reedbay', 13, 9], ['drumvil', 17, 34], ['hotspring', 29, 6], ['poplar', 20, 16], ['bellwork', 32, 13]];
  let K = null;
  const S = () => G.st, F = () => S().flags, T = 16, R = G.R || 2, sin = Math.sin, cos = Math.cos;
  const n = f => K.beat(), s = id => id === 'catfish' && F().kidFish ? 2 : F()['s_' + id] || 0, set = (id, v) => { F()['s_' + id] = v; };
  const got = (p, k) => { let c = 0; for (let i = 0; i < k; i++) if (F()[p + i]) c++; return c; }, lamps = () => LQ.filter(q => s(q) === 2).length, beat = b => !!F()['boss_' + b], hero = (a, b) => K.byHero(a, b);
  const pay = v => { S().p.money += v; };

  const hold = (icon, pages, cb) => { S().hold = icon; K.say(pages, () => { S().hold = null; if (cb) cb(); }, { who: null }); };





  const heard = (f, k, seen, at, some, ask) => { const L = [0, 1, 2].filter(i => !f['g_' + k + i]), a = L.filter(i => f['a_' + k + i]), n = L.length - a.length; return a.length ? seen + a.map(i => at[i]).join('、') + '。' + (n ? some[n - 1] : '') : ask[n - 1]; };
  const QUEST = [
    { id: 'lampHub', t: 0, lamp: 0, name: 'The Empty Stands', who: 'Earth God', list: f => [['Glowing Bamboo', got('g_bam', 3), 3], ['Lantern paper', f.paper ? 1 : 0, 1]], tip: f => got('g_bam', 3) < 3 ? 'Cut three stalks of glowing bamboo in Misty Bamboo Forest with your weapon.' : !f.paper ? 'Buy lantern paper from the Shopkeeper at Yunlai\'s general store (30 silver).' : 'You have everything! Go see the Earth God in Yunlai\'s square.', pay: 'Cloud Lantern, Waystation' },
    { id: 'letter', t: 0, name: 'A Letter to Sis', who: 'Innkeeper', tip: f => f.reply ? 'Take Auntie Wan\'s reply back to the inn in Yunlai.' : 'Take the letter to Auntie Wan at the fish soup shop in Reedbay. (Follow Redsand River south.)', pay: 'Free stays at the inn' },
    { id: 'oldpal', t: 0, name: 'Old Partners', who: 'Bowl Vendor', tip: () => 'Take the half sign to the Slingshot House in Yunlai.', pay: '40 silver' },
    { id: 'lampReed', t: 1, lamp: 1, name: 'A Boat to Launch', who: 'Boatwright', list: () => [['Lost Ship Planks', got('g_plank', 3), 3]], tip: f => got('g_plank', 3) < 3 ? 'The planks are adrift in Redsand River. Hook them from the bank with the Extending Staff.' : 'You have the planks! See the Boatwright in Reedbay.', pay: 'Fish Lantern, Waystation' },
    { id: 'catfish', t: 1, name: 'The Big Catfish', who: 'Fisher Boy', list: () => [['Big Catfish', S().p.basket.catfish ? 1 : 0, 1]], tip: () => S().p.basket.catfish ? 'You have a Big Catfish! Show it to Fisher Boy.' : 'Catch a Big Catfish in Redsand River or at the Reedbay dock.', pay: '40 silver' },
    { id: 'ginger', t: 1, name: 'The Missing Flavor', who: 'Auntie Wan', tip: f => f.gingerGot ? 'Take the old ginger back to Auntie Wan in Reedbay.' : 'See Granny Herb at the herb shop in Thunderstead. (East of the mountain pass, before the gale.)', pay: 'Free fish soup' },
    { id: 'wager', t: 1, name: 'A 30-Year Wager', who: 'Old Fisherman & Grandpa', tip: () => 'Find Grandpa at the Reedbay dock for a fishing match. Longest total catch before time\'s up wins.', pay: '60 silver' },
    { id: 'lampThunder', t: 2, lamp: 2, name: 'The Summit Drum', who: 'Mason', list: () => [['Great Drum', beat('tower') ? 1 : 0, 1], ['Drum Peg', got('g_peg', 3), 3]], tip: () => !beat('tower') ? 'Win the drum back from the Thunder Drummer atop Thunder Tower.' : got('g_peg', 3) < 3 ? 'The pegs fell on Thunder Mountain: northwest cave, northeast shrine, southwest stone ring.' : 'You have the drum and pegs! Go see the Mason in Thunderstead.', pay: 'Drum Lantern, Waystation' },
    { id: 'drum', t: 2, name: 'Follow the Beat', who: 'Little Drum', tip: () => 'Learn to drum with Little Drum in Thunderstead\'s square. Remember his pattern, then play it back.', pay: '30 silver' },
    { id: 'herbs', t: 2, name: 'Three Remedies', who: 'Granny Herb', list: f => [['Snow Lotus (Frost Ridge)', f.g_lotus ? 1 : 0, 1], ['Desert Date (Poplar Station)', f.g_date ? 1 : 0, 1], ['Toxic Mushroom (Shadow Swamp)', f.g_shroom ? 1 : 0, 1]], tip: f => !f.g_lotus && f.a_lotus ? 'Snow Lotus grows on the north cliffs of Frost Ridge, over toward Crystal Palace.' : !f.g_date && f.a_date ? 'Desert Dates: by the lake, at Poplar Station.' : !f.g_shroom && f.a_shroom ? 'Toxic Mushroom grows in Shadow Swamp, between the two bogs.' : !f.g_lotus ? 'Where on Frost Ridge is the Snow Lotus? Ask around Warmspring.' : !f.g_date ? 'Where are Desert Dates found? Ask in Poplar Station.' : !f.g_shroom ? 'Where\'s the Toxic Mushroom? Ask around Thunderstead.' : 'You have all three! Go see Granny Herb in Thunderstead.', pay: 'Cheaper spring water' },
    { id: 'lampSpring', t: 3, lamp: 3, name: 'Frozen Springs', who: 'Spring Lady', list: () => [['Springs thawed', got('g_ice', 3), 3]], tip: () => got('g_ice', 3) < 3 ? 'Three springs on Frost Ridge are frozen over. Thaw them with the Fire Gourd.' : 'All the springs are thawed! See Spring Lady in Warmspring.', pay: 'Plum Lantern, bathhouse, Waystation' },
    { id: 'snowman', t: 3, name: 'Dress the Snowman', who: 'Xueniu', list: f => [['Straw hat (Old Fisherman)', f.g_hat ? 1 : 0, 1], ['Carrot (Auntie Cai)', f.g_carrot ? 1 : 0, 1], ['Scarf (Innkeeper)', f.g_scarf ? 1 : 0, 1]], tip: f => f.g_hat && f.g_carrot && f.g_scarf ? 'You have it all! Take it to Xueniu.' : 'Go to Yunlai and borrow from Old Fisherman, Auntie Cai, and the Innkeeper.', pay: '30 silver' },
    { id: 'wolf', t: 3, name: 'The Lone Wolf Pup', who: 'Hunter', tip: f => f.pup ? 'Lead the pup back to the Hunter in Warmspring.' : beat('icepalace') ? f.pupN ? f.pupN > 1 ? 'The pup\'s tracks go past the melted ice, up the north cliffs of Frost Ridge.' : 'The pup is shy and runs when you get close. Follow its tracks in the snow on Frost Ridge.' : f.a_wolf ? 'There are pup tracks by the road south from Frost Ridge.' : 'Ask around Warmspring to see if anyone has spotted a lone wolf pup.' : 'The wolves fear the Frost Wolf in Crystal Palace. Beat him first.', pay: 'Lucky Bell' },
    { id: 'skate', t: 3, name: 'The Skating Race', who: 'Snowball', tip: f => `Race Snowball on the ice in Warmspring. Touch seven flags in order, two laps. He gets faster each time he loses. (Won ${f.skateWin || 0}/3)`, pay: '20 silver per win, 60 in all' },
    { id: 'lamb', t: 6, name: 'Cloud Lamb', who: 'Cloud Lamb', tip: f => `On the cloud island in the south of Cloudsea Path, hop along behind the Cloud Lamb for a full lap. (Done ${f.lambWin || 0}/3)`, pay: '20 silver per win, 60 in all' },
    { id: 'lampPoplar', t: 4, lamp: 4, name: 'The Lost Camels', who: 'Caravan Leader', list: () => [['Camels found', got('g_camel', 3), 3]], tip: f => got('g_camel', 3) < 3 ? heard(f, 'camel', 'Camels were spotted in Mirage Desert: ', ['inside the stone ring in the southeast', 'amid the quicksand in the southwest', 'in the little temple in the northeast'], ['One is still missing. Ask in Poplar Station again.', 'Two are still missing. Ask in Poplar Station again.'], ['One camel is still missing. Ask around Poplar Station to see if anyone has spotted it.', 'Two camels are still missing. Ask around Poplar Station to see if anyone has spotted them.', 'Three camels got lost in Mirage Desert. Ask around Poplar Station to see if anyone has spotted them.']) : 'All the camels are home! See the Caravan Leader.', pay: 'Camel Bell Lantern, Waystation' },
    { id: 'bowls', t: 4, name: 'Guess the Bowl', who: 'Bowl Vendor', tip: f => `Play the bowl game at Poplar Station. Win 100 silver and the vendor gives up. (Won so far: ${f.bowlWin || 0} silver)`, pay: 'Up to 100 silver' },
    { id: 'monsterbook', t: 4, name: 'Tales of Monsters', who: 'Storyteller', list: () => [['Kinds of monsters beaten', Math.min(K.kindsAll(), K.kinds()), F().mb30 ? K.kindsAll() : F().mb15 ? 30 : 15]], tip: () => `Beat new kinds of monsters, then tell the Storyteller at the Poplar Station teahouse. (Bestiary ${K.kinds()}/${K.kindsAll()})`, pay: 'Treasure Map, 50 silver, a title' },
    { id: 'lampBell', t: 5, lamp: 5, name: 'The Still Lantern', who: 'Sister Qiao', list: () => [['Gear', got('g_cog', 3), 3]], tip: () => !beat('gearworks') ? 'Beat the Wooden General in the Gearworks.' : got('g_cog', 3) < 3 ? heard(F(), 'cog', 'Gears were spotted in Clockwork City: ', ['in the small yard past the northeast blade wheels', 'the end of the north conveyor belt', 'on the islet in the south pool'], ['One is still missing. Ask in Bronzebell again.', 'Two are still missing. Ask in Bronzebell again.'], ['One gear is still missing. Ask around Bronzebell to see if anyone has seen it.', 'Two gears are still missing. Ask around Bronzebell to see if anyone has seen them.', 'Three gears fell in Clockwork City. Ask around Bronzebell to see if anyone has seen them.']) : 'You have all the gears! Go see Sister Qiao in Bronzebell.', pay: 'Spinning Lantern, Waystation' },
    { id: 'gearpet', t: 5, name: 'A Pet for Cog', who: 'Cog', list: () => [['Clockwork Fish', S().p.basket.gearfish ? 1 : 0, 1]], tip: () => S().p.basket.gearfish ? 'You caught a Clockwork Fish! Take it to Cog in Bronzebell.' : 'Catch a Clockwork Fish in the waters of Clockwork City or Bronzebell.', pay: '120 silver' },
    { id: 'forge', t: 5, name: 'One Last Fire', who: 'Old Smith', list: f => f.hammer ? null : [['Fire Copper (Blazing Valley)', f.g_fire ? 1 : 0, 1], ['Cold Iron (Frost Ridge)', f.g_cold ? 1 : 0, 1], ['Thunderstone (Thunder Mountain)', f.g_bolt ? 1 : 0, 1]], tip: f => f.hammer ? 'Take the new hammer to the Boatwright in Reedbay.' : !f.g_fire ? 'Fire Copper: in the east of Blazing Valley. Knock it loose.' : !f.g_cold ? 'Cold Iron: on Frost Ridge\'s north cliffs. Knock it loose.' : !f.g_bolt ? 'Thunderstone: northwest Thunder Mountain. Knock it loose.' : 'You have all three ores! Go see the Old Smith in Bronzebell.', pay: 'A tempered weapon' },
    { id: 'festival', t: 0, name: 'Lantern Festival', who: 'Earth God', list: () => [['Lanterns lit', lamps(), 6]], tip: () => 'All six lanterns are hung! Go see the Earth God.', pay: 'Everyone\'s light' }
  ];
  const QI = {}; QUEST.forEach(q => { QI[q.id] = q; });
  const start = id => { set(id, 1); K.snd('gather'); S().asNote = { s: `Quest: ${QI[id].name} (see Quests in the {esc} menu)`, t: 4 }; };
  const finish = id => { set(id, 2); K.snd('great'); };

  function light(i, story, who) {
    finish(LQ[i]); K.sync(); const c = lamps();
    hold('qlamp' + i, [`You got the ${LAMP[i]}!`, i ? `The people of ${TOWN[i]} brought their lantern to Yunlai and hung it in the square. (${c}/6)` : `The ${LAMP[i]} now hangs in the square. (${c}/6)`], () => K.say(story, () => {
      K.toast(c === 6 ? 'All six lanterns are lit! Go see the Earth God in Yunlai.' : c === 1 ? 'The Waystation is open! Use its sign to ride to other places.' : `The Waystation now goes to ${TOWN[i]}!`, 3.4);
    }, { who }));
  }



  const NEED = (f, a, b) => n() >= a;
  const HOOK = {
    tudi: [
      { m: 1, c: f => f.met && s('lampHub') === 0 && n() >= 1, run() {
        K.say([F().cleared ? 'The clouds are gone, and the pearl glows all night. Speaking of light, that reminds me of something.' : 'See? A shard flew home, and one petal of the pearl lit up. Speaking of light, that reminds me of something.', 'See those six empty stands north of the square? They\'re for lanterns. Every year around now, people from all six towns would hang their handmade lanterns there.', 'We called it the Lantern Festival. With all six lit, the Cloud Pearl would light up too, and shine till morning.', 'Then the roads got bad, and people got busy. Fewer came each year. At the very last festival, I was the only one in the square.', hero('＠That\'s easy! We just hang the lanterns back up!', '＠Earth God, shall we hang the lanterns back up?'), '...Yes. Yes! We\'ll start with Yunlai\'s own Cloud Lantern. I need three stalks of glowing bamboo from Misty Bamboo Forest, and lantern paper from the Shopkeeper.', '(Press {esc} to open the menu. Quests shows what to do and where to go next.)'], () => start('lampHub')); } },
      { m: 1, c: f => s('lampHub') === 1 && got('g_bam', 3) === 3 && f.paper, run() {
        K.say(['Bamboo and paper, all here! These old hands still remember how to make a lantern.', '(The Earth God sits by the stands, whittling bamboo and pasting paper, bit by bit...)', 'There!']  , () => light(0, ['It\'s lit... It\'s really lit. How many years since I last saw this lantern?', F().cleared ? 'Long, long ago, a black cloud came to our sky, just like the one you chased away.' : 'Long, long ago, a black cloud came to our sky, just like the one up there now.', 'People from six towns put their heads together and made a pearl to drive it off. That was the Cloud Pearl.', 'I may be the last one who remembers. If you meet people from the other five towns, ask them for me: do they still have their lanterns?', 'Oh, and now that it\'s lit, the Waystation driver is back! Look for the sign south of the square.'], 'tudi')); } },
      { m: 1, c: () => s('festival') === 0 && lamps() === 6 && beat('gearworks'), run: festival }
    ],
    innkeeper: [
      { m: 1, c: () => s('letter') === 0 && n() >= 1, run() {
        K.ask(['Traveler, you often head south, right? My big sister married down in Reedbay. She has a fish soup shop.', 'She used to come back every year for the festival. When it ended, we stopped seeing each other. I wrote her a letter years ago, and never found anyone to carry it.', 'Could you take it to her for me?'], y => { if (!y) return K.say(['That\'s all right, no pressure. If you\'re ever heading south, come and tell me.']); start('letter'); hold('qletter', ['Received the Innkeeper\'s letter.']); }); } },
      { m: 1, c: f => s('letter') === 1 && f.reply, run() {
        K.say(['That\'s my sister\'s writing! (She reads it, then reads it all over again.)', '"If the festival ever comes back, so will I. And don\'t you forget how to make that sweet and sour fish." ...She remembers.', 'Traveler, you\'ve done me such a kindness. From now on, you\'ll never pay a coin to stay here!'], () => { finish('letter'); K.toast('Nights at the Yunlai inn are now free!', 3); }); } },
      { m: 1, c: f => s('snowman') === 1 && !f.g_scarf, run() { K.say(['A scarf for a snowman? Oh my, how fun!', 'My sister made this years ago. It\'s the brightest I have. Tell the child I\'ll take it back when the snow melts.'], () => { F().g_scarf = true; K.snd('get'); hold('qscarf', ['Borrowed the Red Scarf!']); }); } }
    ],
    fisher: [
      { m: 1, c: f => f.rod && s('wager') === 0 && beat('palace'), run() {
        K.say(['Have you heard? That old rascal from Reedbay is back! You know, Fisher Boy\'s grandpa.', 'We\'ve fished against each other for thirty years. One year I win by a fish, the next year he does. We never did settle it.', 'My back\'s no good for a trip that long. How about you go to the Reedbay dock and fish the final match for me?', hero('＠Ha ha, leave it to me! I\'ve caught some whoppers.', '＠I\'ll go. Just don\'t blame me if I lose!')], () => start('wager')); } },
      { m: 1, c: f => s('snowman') === 1 && !f.g_hat, run() { K.say(['A snowman? Needs a hat? Ha ha ha! Twenty years I\'ve worn this ratty old thing, and someone finally likes it!', 'Take it, take it. I\'ve got a new one I\'ve been too fond of to wear.'], () => { F().g_hat = true; K.snd('get'); hold('qhat', ['Borrowed the Old Straw Hat!']); }); } },
      { m: 1, c: f => s('wager') === 2 && !f.wagerTold, run() { F().wagerTold = true; K.say(['You won? Ha ha ha ha! What? He said, "Losing to an old friend\'s student isn\'t really losing"?', 'Stubborn as ever. But he\'s got a point. At our age, what\'s left to prove?', 'He came over on the Waystation boat. See? He\'s sitting right next to me. From now on, we\'ll fish together every day.', 'This is what I bet thirty years ago. It\'s yours now!'], () => { pay(60); K.snd('buy'); K.toast('Received 60 silver!', 2.4); }); } }
    ],
    villager: [
      { m: 1, c: f => s('snowman') === 1 && !f.g_carrot, run() { K.say(['A carrot? Sure! Fresh from the garden, dirt and all!', 'For a snowman\'s nose? Then I\'ll pick you the straightest one!'], () => { F().g_carrot = true; K.snd('get'); hold('qcarrot', ['You got a Carrot!']); }); } }
    ],
    merchant: [
      { m: 1, c: f => s('lampHub') === 1 && !f.paper && f.metShop, run() {
        K.ask(['Lantern paper? Are you making a lantern, friend?', 'My family has supplied paper for the festival since my great-grandpa\'s day. This stack sat here over ten years, and nobody ever asked.', 'It\'s 30 silver a stack. Want it?'], y => {
          if (!y) return K.say(['No problem. I won\'t sell it to anyone else. I\'ll save it for you.']);
          if (S().p.money < 30) { K.snd('no'); return K.say(['You seem a bit short, friend. No matter. I\'ll save it for you. Come back any time.']); }
          pay(-30); F().paper = true; K.snd('buy'); hold('qpaper', ['Bought a stack of Lantern Paper!'], () => K.say(['If that lantern really lights up, let me know. I\'ll close the shop for a day and go see it.'], null, { who: 'merchant' }));
        }); } }
    ],
    owner: [
      { m: 1, c: () => s('oldpal') === 1, run() {
        K.say(['That thing you\'re holding is our old shop sign! "Old Partners." I painted those words myself.', 'At festival time, I ran the lantern shoot and he ran the bowls. You couldn\'t squeeze past our stall for the crowds!', 'Then he said there was good money in the desert, and just up and left. I was so mad I split the sign in two. ...Truth is, I yelled first.', hero('＠He says he\'s sorry. Really! He even turned red.', '＠He asked me to tell you he\'s sorry. He kept this half all this time.'), 'That old fool. Tell him to bring his stall back for next year\'s festival. I\'m saving him a spot!'], () => { finish('oldpal'); pay(40); hold('qsign', ['The two halves are joined again, back on the Slingshot House wall.', 'Received 40 silver!']); }); } }
    ],

    soupaunt: [
      { m: 1, c: f => s('letter') === 1 && !f.reply, run() {
        K.say(['A letter for me? From Yunlai... It\'s my little sister!', '(Auntie Wan wipes her hands again and again before she opens it.)', 'That girl, her handwriting\'s still awful! She says she runs the inn alone now, and everything\'s fine. Only, in winter, she misses Mom\'s fish soup.', 'Hold on, let me write a few words. There! Please take this back to her!'], () => { F().reply = true; K.snd('get'); hold('qletter', ['Received Auntie Wan\'s reply.']); }); } },
      { m: 1, c: f => s('ginger') === 0 && f.metSoup, run() {
        K.ask(['Sigh. Here, taste this. Isn\'t the soup missing something?', 'I used to use old ginger from Thunderstead. It\'s got real bite! Granny Herb grows it. Awful temper, but she sent me three pounds every single year.', 'Then people stopped taking that road. If you ever pass Thunder Mountain, could you ask if she\'d still sell me some?'], y => { if (!y) return K.say(['I understand, it\'s a long way. Never mind. The soup\'s still hot.']); start('ginger'); }); } },
      { m: 1, c: f => s('ginger') === 1 && f.gingerGot, run() {
        K.say(['That flavor! That\'s it! That\'s the ginger!', 'She said what? "I meant to send it, but nobody came to get it"? ...That old woman. Too proud to say it, just like me.', '(Bubble, bubble... The whole shop smells of ginger.)', 'There. Now THIS is my mom\'s soup! From now on, you eat here for free!'], () => { finish('ginger'); K.toast('Auntie Wan\'s fish soup is now free!', 3); }); } }
    ],
    boatwright: [
      { m: 1, c: f => s('forge') === 1 && f.hammer, run() {
        K.say(['This hammer... My master made it. Nobody else could get this curve in the handle.', 'I left without a word. I wanted boats, he wanted me at the forge. I couldn\'t say it to his face, so I climbed the wall and ran.', 'He grumbled as he made it? "That boy\'s got big hands, he needs a thick handle"?', '(The Boatwright turns away. It\'s a good while before he turns back.)', 'Once things calm down here, I\'m going back to Bronzebell. Tell him his student\'s boats are held together by what he taught me.'], () => { finish('forge'); K.toast('The Boatwright and the Old Smith have made up.', 3); }); } },
      { m: 1, c: () => s('lampReed') === 0 && n() >= 1 && !!F().gateOpen, run() {
        K.say(['You\'re from Yunlai? Are those lantern stands still empty?', 'We made the Fish Lantern. It hung on the bow and lit up the river all the way to Yunlai. We still have it, but the boat is gone.', 'This new boat needs just three more planks. But big waves washed them into Redsand River. You\'d need something long to hook them out.', beat('palace') ? 'The river\'s calm now. Get those three planks back, and she can set sail!' : 'Besides, with that giant catfish in the Sunken Palace, we wouldn\'t dare launch her anyway.'], () => start('lampReed')); } },
      { m: 1, c: () => s('lampReed') === 1 && got('g_plank', 3) === 3 && beat('palace'), run() {
        K.say(['You found all three! And that catfish is gone too. Right, let\'s nail them on!', '(Bang, bang, tap, tap... The whole village comes running to help push the boat in.)', 'She\'s in! Look at that, she floats!'], () => K.fade(() => { K.sync(); light(1, ['That lantern on the bow reminds me of my grandpa\'s story.', 'The heart of the Cloud Pearl is a big pearl from this river. Our people took turns diving for it, three days and three nights.', 'Nobody asked, "Why does it have to be us?" They all knew that until the black cloud was gone, no one could fish.'], 'boatwright'); })); } },
      { c: () => s('lampReed') === 1, run() { K.say([got('g_plank', 3) < 3 ? 'The planks are still adrift in the middle of Redsand River. Stand on the bank and hook them with something long.' : 'We\'ve got the planks, but that giant catfish is still in the Sunken Palace. No one dares launch a boat.']); } },
      { c: () => s('lampReed') === 2 && s('forge') !== 2, run() { K.say(['The new boat\'s fast and steady! People take her to Yunlai every day.', 'I learned to drive a nail from my old master. He\'s a blacksmith, with a temper hotter than his forge.', 'It\'s nothing. I was just thinking of him.']); } },
      { c: () => s('forge') === 2, run() { K.say(['My master\'s hammer is a beauty! One swing beats three!', 'I wrote him a letter. He wrote back four words: "Don\'t let it leak." Ha ha, he hasn\'t changed a bit.']); } }
    ],
    grandpa: [
      { m: 1, c: () => S().map === 'reedbay' && s('wager') === 0, run() {
        K.say(['So you\'re the one who chased off that giant catfish? These old bones can finally come home. Thank you, thank you.', 'I was adrift over half a year. Besides my grandson, I missed that old rascal in Yunlai most. Thirty years of fishing matches, and still no winner!', hero('＠Old Fisherman? I know him! He gave me my fishing rod.', '＠Do you mean Old Fisherman? He gave me my fishing rod.'), 'Oh? Then that makes you his student. Good! Come on, fish the final match in your master\'s place!'], () => { start('wager'); wager(); }); } },
      { m: 1, c: () => S().map === 'reedbay' && s('wager') === 1, run: wager },
      { c: () => 1, run() { K.say([['That old rascal still says his fish that year was three feet long. Three inches, more like.', 'The catch doesn\'t matter. It\'s only fishing with someone beside you.', 'My grandson says he\'ll catch a fish taller than he is someday. That boy takes after his grandpa.'][Math.random() * 3 | 0]]); } }
    ],
    fishkid: [
      { c: f => 0, run() {} }
    ],

    herbgran: [
      { m: 1, c: f => s('ginger') === 1 && !f.gingerGot, run() {
        K.say(['Who said you could touch those herbs?! Hm? A new face.', 'Auntie Wan in Reedbay wants old ginger? Hmph. Years without a word, and NOW she thinks of me?', '...(She takes a carefully wrapped bundle from the very bottom of the cabinet.)', 'Take it. Three pounds, not an ounce short. I set some aside every year, but nobody came to get it.', 'What are you staring at? Shoo! Ginger loses its bite if it sits!'], () => { F().gingerGot = true; K.snd('get'); hold('qginger', ['You got a bundle of Old Ginger!']); }); } },
      { m: 1, c: () => s('herbs') === 0 && n() >= 3, run() {
        K.ask(['Did you bandage that yourself? You\'re trussed up like a rice dumpling. Awful! Sit down!', '(Granny Herb scolds you while she redoes your bandages.)', 'I\'m short three remedies: Snow Lotus from Frost Ridge, Desert Date from Poplar Station, Toxic Mushroom from Shadow Swamp. People used to bring them at festival time.', 'You run all over the place anyway. If you see them, pick me some. Will you?'], y => { if (!y) return K.say(['Fine, don\'t! See if I care! ...Watch your step out there.']); start('herbs'); }); } },
      { m: 1, c: f => s('herbs') === 1 && f.g_lotus && f.g_date && f.g_shroom, run() {
        K.say(['Snow Lotus, Desert Date, Toxic Mushroom. All here. You carried that BAREHANDED? Give me those hands. Ointment!', 'With these, nobody in the village has to fear a fever this winter.', 'Hmph. You\'re more reliable than you look. I\'ll sell you spring water cheap from now on. Don\'t go telling everyone!'], () => { finish('herbs'); K.toast('Spring water is cheaper at the herb shop: red 60 silver, blue 35.', 3.4); }); } },
      { c: () => 1, run() { K.openHerb(); } }
    ],
    mason: [
      { m: 1, c: () => s('lampThunder') === 0 && n() >= 6, run() {
        K.say(['You\'re going up? In that wind? Oh, you have the Wind Pearl. That explains it.', 'Then I have a favor to ask. Our Great Drum used to hang in Thunder Tower. When we beat it, the thunder followed, and never struck our fields.', 'Then a monster picked up a shard, strapped the drum to his back, and made it his own. The stand\'s three pegs fell on the mountain too.', '...Without the drum, our village can\'t even light the Drum Lantern. Please help us.'], () => start('lampThunder')); } },
      { m: 1, c: () => s('lampThunder') === 1 && got('g_peg', 3) === 3 && beat('tower'), run() {
        K.say(['The Great Drum! And all three pegs!', '(The Mason sets up the drum, drives in the pegs one by one, then steps back for a long look.)', 'Come here, Little Drum. You hit it first.'], () => K.fade(() => { K.sync(); K.snd('drumHit'); light(2, ['DUMMM... Hear that? The whole mountain\'s answering.', 'My grandpa said the Cloud Pearl was dark when it was first made.', 'Our people carried it to the summit and waited all night. Then the mountain\'s lightning gave it its very first light.', 'That\'s why I work on those steps every day. You never know when someone will need to carry something up there again.'], 'mason'); })); } },
      { c: () => s('lampThunder') === 1, run() { K.say([beat('tower') ? 'One peg\'s in the northwest cave. One\'s at the Thunder God Shrine in the northeast. The last is southwest, I think, by a ring of odd stones.' : 'The Great Drum\'s at the top of Thunder Tower, on that monster\'s back. Careful. When that drum sounds, lightning strikes.']); } },
      { c: () => 1, run() { K.say(s('lampThunder') === 2 ? ['We beat the drum every morning now. The thunder stays put on the summit.', 'I\'ve fixed one thousand three hundred steps so far. Your next climb will be easier.'] : ['Me? I\'m fixing the steps up the mountain.', 'No one\'s walked this road in ages. But if the road goes, no one will ever come again.', 'The wind at the pass is fierce. Don\'t go without a way to calm it.']); } }
    ],
    drumkid: [
      { m: 1, c: () => s('drum') !== 2, run() {
        const first = s('drum') === 0; if (first) set('drum', 1);
        K.ask(first ? ['(Thunder rumbles overhead. The child curls up into a tiny ball.)', 'I-I\'m not scared! I was... I was counting the thunder!', 'Dad says thunder is a drum too, and it\'s not scary if you can remember it. I\'m good at that! Wanna play? I drum it, then you drum it!'] : ['Wanna try again? I drum it, then you drum it!'], y => { if (y) drumGame(); else K.say(['Then... then could you stay here for a teeny bit? Just till this thunder\'s over.']); }, ['You\'re on!', 'Maybe later']); } },
      { c: () => 1, run() { K.ask([s('lampThunder') === 2 ? 'Listen, it\'s the Great Drum! When it thunders now, I drum right back!' : 'I\'m not scared of thunder anymore! It just goes "dum-dum-tak, dum-tak-dum." I know it all by heart!', 'Wanna play again?'], y => { if (y) drumGame(); }, ['Play again', 'I\'m done']); } }
    ],

    bathaunt: [
      { m: 1, c: () => s('lampSpring') === 0 && n() >= 3, run() {
        K.say(['Welcome to Warmspr-- oh, sorry, the bathhouse is closed. Look, not a drop of hot water in the pool.', 'All three springs up the mountain are frozen solid! It\'s that Frost Wolf\'s fault. One howl, and even hot springs freeze!', 'No hot water, no steam. No steam, no plum blossoms. No plum blossoms, no Plum Lantern! Now what are we supposed to do?', hero('＠Frozen? Easy! One puff from my Fire Gourd and they\'ll melt!', '＠My Fire Gourd should thaw them.'), 'Really?! Wonderful! All three are up on Frost Ridge, each by a ring of stones. You can\'t miss them!'], () => start('lampSpring')); } },
      { m: 1, c: () => s('lampSpring') === 1 && got('g_ice', 3) === 3, run() {
        K.say(['Listen! It\'s gurgling under the ground... Here it comes! Hot water!', '(White steam rises from the pool in the middle of the village. One by one, the plum blossoms open.)'], () => K.fade(() => { K.sync(); light(3, ['Did you know? When the Cloud Pearl first came here, it was gray and dull, like any old rock by the road.', 'Our people washed it in the hot spring with the softest cloth, over and over, all winter long, until it shone.', 'My grandma said nobody fought over the baths that winter. They were all lined up to wash the pearl! Ha ha, can you believe it?', 'The bathhouse is open! 8 silver a soak, good for health and magic both. Come on in!'], 'bathaunt'); })); } },
      { c: () => s('lampSpring') === 1, run() { K.say([`Springs thawed: ${got('g_ice', 3)}! Still frozen: ${3 - got('g_ice', 3)}. They're all up on Frost Ridge.`, 'One\'s west of the lake, one\'s by the stone ring in the southeast, and one\'s near the turnoff to Blazing Valley.']); } },
      { c: () => s('lampSpring') === 2, run() {
        const p = S().p; K.ask(['The water\'s nice and hot! 8 silver a soak, and you\'ll melt like butter! Want a dip?'], y => {
          if (!y) return K.say(['Then you\'d better come for a soak next time!']); if (p.hp >= p.maxHp && p.mp >= 100) return K.say(['You\'re bursting with energy already! Come back worn out, and it\'ll do you good.']);
          if (p.money < 8) { K.snd('no'); return K.say(['Short on silver? You could always shovel the snow out front. Ha, I\'m kidding! Come again!']); }
          pay(-8); K.snd('buy'); K.fade(() => { K.heal(); K.say(['(Splash! Hot water up to your shoulders, snow out the window...)', 'Health and magic fully restored!'], null, { who: null }); });
        }, ['Soak (8 silver)', 'No thanks']); } },
      { c: () => 1, run() { K.say(['Welcome to Warmspr-- oh dear, the bathhouse is closed. The pool\'s bone dry.', 'Something\'s wrong with the springs. Once I figure it out, come have a soak!']); } }
    ],
    hunter: [
      { m: 1, c: f => s('wolf') === 1 && f.pup, run() {
        K.say(['...It followed you home.', '(The pup sniffs the Hunter\'s hand, then sits down at his feet.)', 'I hunted all my life. One winter, a mother wolf stood right in front of me. My arrow was on the string. She didn\'t run. Her pups were behind her.', 'I put the arrow away. Haven\'t drawn this bow since.', '...This is for you. Used to hang on my dog\'s collar. It jingles, and things on the ground come rolling to you.'], () => K.fade(() => { F().pup = false; finish('wolf'); F().tbell = true; K.dropPup(); K.sync(); hold('qbell', ['You got the Lucky Bell!', 'While you carry it, nearby silver, hearts, and magic orbs fly right to you.']); })); } },
      { m: 1, c: () => s('wolf') === 0 && n() >= 4, run() {
        K.say(['...You beat the Frost Wolf.', 'The pack scattered. One of the little ones got left behind.', 'If I go, it\'ll be afraid of me. Not of you. ...Somebody in the village may have seen it.', '...Please.'], () => start('wolf')); } },
      { c: () => s('wolf') === 1, run() { K.say([F().a_wolf ? '...By the road south, huh. Less wind there. Smart pup.' : 'Haven\'t found it? ...Ask the folks who are out and about every day.', 'Walk up slow. Don\'t point your weapon at it.']); } },
      { c: () => 1, run() { K.say(s('wolf') === 2 ? ['...It opens the door by itself now.', 'Brought home a shoe yesterday. Not mine.'] : ['……', 'The wolves don\'t come down lately. Something scares them.', '...I don\'t hunt wolves. Don\'t ask.']); } }
    ],
    snowkid: [
      { m: 1, c: f => s('snowman') === 1 && f.g_hat && f.g_carrot && f.g_scarf, run() {
        K.say(['Wow! A hat! A carrot! And a scarf!', '(Xueniu stands on tiptoe and dresses the snowman, one piece at a time.)', 'All done! Look, he\'s smiling!', 'His name is Snowy! He\'s gonna stand at the gate and say "Welcome!" to everybody! This is my New Year\'s money. It\'s for you!'], () => K.fade(() => { finish('snowman'); pay(30); K.sync(); K.say(['Received 30 silver!'], null, { who: null }); })); } },
      { m: 1, c: () => s('snowman') === 0 && n() >= 3, run() {
        K.say(['Look, I made a snowman! But he\'s got nothing on. He must be so cold.', 'I wanna give him a hat, a nose, and a scarf. But everybody here needs their own.', 'Are there lots of people in Yunlai? Could you ask to borrow some for me?'], () => start('snowman')); } },
      { c: () => s('snowman') === 1, run() { K.say(['A hat, a nose, and a scarf! The fishing grandpa in Yunlai, Auntie Cai, and the inn lady will lend them, I just know it!']); } },
      { c: () => 1, run() { K.say([s('snowman') === 2 ? (s('lampSpring') === 2 ? 'It\'s warm now, but Snowy hasn\'t melted one bit! Spring Lady says it\'s because he has a scarf.' : 'Snowy\'s standing up nice and straight today too!') : 'It\'s snowing! I\'m gonna make a snowman taller than me!']); } }
    ],

    snowball: [{ m: 1, c: f => !f.s_skate && !f.skateNo && !(s('wolf') === 1 && beat('icepalace') && !f.a_wolf && !f.pup), run() { G.games.skateAsk(); } }],

    camelman: [
      { m: 1, c: () => s('lampPoplar') === 0 && n() >= 5, run() {
        K.say(['You came through the canyon, traveler? See any camels on the way?', 'I had three. They\'d walked the same trail for ten years and knew it eyes shut. Then a strange sandstorm hit, and they scattered.', 'No camels, no goods. No goods, no caravans. Even our Camel Bell Lantern is just an empty frame now.', 'If you see them in the desert, pat their necks. They\'ll find their own way home. Someone here may have spotted them. Ask around.'], () => start('lampPoplar')); } },
      { m: 1, c: () => s('lampPoplar') === 1 && got('g_camel', 3) === 3, run() {
        K.say(['They\'re back. All three! Thinner, but in good spirits.', '(The Caravan Leader pats each camel in turn and ties its bell back on. Ding, dong...)'], () => light(4, ['Camel bells ringing. Now it feels like Poplar Station again.', 'We have an old saying here: "The pearl came square and left round." I never understood it.', 'Later I learned the Cloud Pearl was all bumps and dents at first. Our people ground it with our finest sand for three months, until it was round.', 'In those three months, not one caravan went out. A bad deal, you think? My grandpa called it the best one we ever made.'], 'camelman')); } },
      { c: () => s('lampPoplar') === 1, run() { K.say([`Camels back: ${got('g_camel', 3)}. Still missing: ${3 - got('g_camel', 3)}.`, 'I watch from here every day and see nothing. But people come and go at the station. Maybe one of them has seen the camels. Could you ask for me?']); } },
      { c: () => 1, run() { K.say(s('lampPoplar') === 2 ? ['We leave tomorrow for Yunlai! We haven\'t run that route in over ten years.', 'In the desert, spot a camel bell and you\'ve found the road.'] : ['Rest your feet, traveler. Past this lake, there\'s no more water.', 'Over twenty caravans a day used to come through. Now? You\'re the first this month.']); } }
    ],
    bowlman: [
      { m: 1, c: () => s('bowls') !== 2, run() {
        if (!s('bowls')) set('bowls', 1); const w = F().bowlWin || 0;
        K.ask([w ? `You again! Lucky hands, eh? You've won ${w} silver off me already. Another go?` : 'Step right up! Three bowls, one bean! Keep those eyes wide open!', 'Bet 10 silver. Guess right and you get 20 back. You in?'], y => {
          if (!y) return K.say(['No problem! Watching is free!']); if (S().p.money < 10) { K.snd('no'); return K.say(['Oh, your pockets are empty, friend. I don\'t pick on the poor.']); }
          pay(-10); bowlGame();
        }, ['Bet 10 silver', 'No thanks']); } },
      { c: () => 1, run() { K.say(s('oldpal') === 2 ? ['He really said he\'s saving me a spot? Hmph. It\'s a drafty spot. I don\'t want it.', 'I\'ll be at the festival next year for sure. Don\'t you tell him how happy I am.'] : ['The bowls are put away. I don\'t mind losing to eyes like yours.', 'Please take him that half of the sign. He runs the Slingshot House in Yunlai. It\'s easy to find.']); } }
    ],
    teller: [
      { m: 1, c: f => !f.mbMet, run() { F().mbMet = true; start('monsterbook'); K.say(['Hold it! That outfit! That weapon! Could you be the hero who\'s been trouncing monsters all across the land?!', 'I\'ve told stories half my life, but it\'s always the same old ones. My audience falls asleep! Tell me of the monsters you\'ve beaten, and I\'ll reward you handsomely!', 'Come see me at fifteen kinds, then again at thirty. And if you ever beat all fifty-four, heh heh, that\'s the stuff of legend!'], () => { if (K.kinds() >= 15) K.talk('teller'); }); } },
      { m: 1, c: f => f.mbMet && !f.mb15 && K.kinds() >= 15, run() { K.say(['Fifteen kinds! Come, sit, tell me everything! The tea\'s on me!', '(You get completely carried away. The Storyteller\'s brush never stops.)', 'Marvelous! A guest once paid for his tea with this map. It shows hidden treasure all over the land. I never travel, so it\'s perfect for you!'], () => { F().mb15 = F().tmap = true; K.snd('great'); hold('qmap', ['You got the Treasure Map!', 'Outdoors, open Map in the menu and press ← → to see the local area. Unopened chests are marked ◆.']); }); } },
      { m: 1, c: f => f.mb15 && !f.mb30 && K.kinds() >= 30, run() { K.say(['Thirty kinds! I\'m playing to a full house every time!', '"And so our hero, one foot at the lava\'s edge, gave a mighty roar--" Ha, they were all on their feet!', 'Here\'s the extra tea money from this month. Half is yours!'], () => { F().mb30 = true; pay(50); K.snd('great'); K.toast('Received 50 silver!', 2.4); }); } },
      { m: 1, c: f => f.mb30 && !f.mb45 && K.kinds() >= K.kindsAll(), run() { K.say(['F-fifty-four kinds... Every monster in the land... All of them...', '(The Storyteller puts down his fan, rises, and gives you a deep, solemn bow.)', 'I\'m changing the title today. From now on it\'s "The Legend of the Monster Queller"! Chapter one begins the day you walked into Yunlai.'], () => { F().mb45 = F().mbAll = true; finish('monsterbook'); K.say(['From this day on, everyone calls you the Monster Queller!'], null, { who: null }); }); } },
      { m: 1, c: f => f.mb45 && !f.mbAll && K.kinds() >= K.kindsAll(), run() { F().mbAll = true; K.say(['The Monster Queller! I hear some never-before-seen monsters have popped up lately. And you\'ve beaten those too?', 'Scrap Soldiers, Paper Dolls, Fox Thieves, Cloud Sheep! Good, good, good! I\'m starting the sequel right now!']); } },
      { c: () => 1, run: tale }
    ],

    smith: [
      { m: 1, c: f => s('forge') === 1 && !f.hammer && f.g_fire && f.g_cold && f.g_bolt, run() {
        K.say(['Fire Copper, Cold Iron, Thunderstone... I\'ve waited my whole life to see these together.', 'Give me your weapon! Stand back. Sparks are blind!', '(Whoosh! Flames leap to the rafters. Clang! Clang! Clang! He hammers for two full hours.)'], () => K.fade(() => { F().tforge = true; K.snd('great'); hold('qforge', ['Your weapon has been tempered!', 'It charges faster, and its slashes shine brighter.'], () => K.say(['...Had a bit of metal left in the furnace. Figured I\'d knock out a hammer.', 'I had a student once. Good hands, but wouldn\'t be a smith. Climbed the wall one night and ran. Builds boats now, I hear.', 'That boy\'s got big hands, he needs a thick handle... Ahem. Anyway, nobody\'s using it. If you pass Reedbay, toss it to him. Don\'t say it\'s from me!'], () => { F().hammer = true; hold('qhammer', ['You got the New Hammer, made by the Old Smith.']); }, { who: 'smith' })); })); } },
      { m: 1, c: () => s('forge') === 0 && n() >= 8, run() {
        K.say(['What are you looking at? The fire\'s been out for ages.', '...Wait, let me see that weapon. Hm. Good bones, but it never got enough heat. Shame.', 'To light this furnace, I\'d need Fire Copper from Blazing Valley, Cold Iron from Frost Ridge, and Thunderstone from Thunder Mountain.', 'If you can really get them, these old bones will work the forge one last time.'], () => start('forge')); } },
      { c: () => s('forge') === 1, run() { K.say([F().hammer ? 'Did you deliver that hammer? ...Just asking, that\'s all.' : 'Fire Copper, Cold Iron, Thunderstone. Knock the ore loose with your weapon. If it breaks, I\'ll fix it.']); } },
      { c: () => s('forge') === 2, run() { K.say(['That boy wrote me a letter. "Your student\'s boats are held together by what you taught me," blah blah blah. Three whole pages of it.', '...What are you looking at? It\'s the smoke! Furnace smoke!']); } },
      { c: () => 1, run() { K.say(['The smithy\'s closed. No metal, no student, no customers.', 'Nothing here is for sale. Look all you like.']); } }
    ],
    gearmaid: [
      { m: 1, c: () => s('lampBell') === 0 && n() >= 8, run() {
        K.say(['Ah! Watch your feet! That bronze chicken pecks!', 'Did you see the big Spinning Lantern in the middle of town? It\'s my master\'s proudest work. It stopped over half a year ago, and I just can\'t fix it.', 'It\'s missing three gears. They\'re in Clockwork City, but the Wooden General won\'t let anyone in.', 'He\'s not really bad. We built him to guard our doors at night. He only got like this after he picked up a pitch-black shard.', beat('gearworks') ? '...You already stopped him? Thank you. He can finally rest.' : 'Could you stop him for us? Please?'], () => start('lampBell')); } },
      { m: 1, c: () => s('lampBell') === 1 && got('g_cog', 3) === 3 && beat('gearworks'), run() {
        K.say(['All three! This one goes here, this one goes here, and the last one...', '(Click, clack, click-clack-click... A warm glow fills the middle of town.)', 'It\'s turning! It\'s turning!'], () => K.fade(() => { K.sync(); K.snd('gears'); light(5, ['Look at the shadows! They\'re the demons you\'ve beaten!', 'Huh? When the gears turned, a note popped out of the base. It\'s my master\'s writing.', '"It isn\'t monsters the pearl fears. It\'s lanterns left unlit."', '"We made the Cloud Pearl\'s base. It has six joints, one for each town. Lose one, and the pearl can\'t sit steady."', '...So my master knew all along. That\'s why he built a lantern that would keep turning and shining all by itself.'], 'gearmaid'); })); } },
      { c: () => s('lampBell') === 1, run() { K.say(beat('gearworks') ? ['The gears are in Clockwork City, but all I know is that they rolled everywhere.', 'People in town go there for coal and deliveries. They hear more than I do, too. Could you ask them?'] : ['The Wooden General is in the Gearworks, in Clockwork City. The big gear in his chest is his heart. It\'s also his weak spot.']); } },
      { c: () => 1, run() { K.say(s('lampBell') === 2 ? ['The Spinning Lantern turns every night now. I\'m learning to make one that flies. You\'ll be the first to see it!', 'Cog sits under the lantern every night, counting the pictures as they go by.'] : ['Welcome to the gadget shop! Things that wind up, spin, and squawk. We\'ve got it all!', 'I made all the little bronze chickens in town. If one stops walking, just give it a pat on the rump.']); } }
    ],
    cogboy: [
      { m: 1, c: () => s('gearpet') !== 2 && s('gearpet') === 1 && S().p.basket.gearfish > 0, run() {
        K.ask(['Click. In your basket. Something goes, click, click.', 'A fish that moves. Like Cog! ...Can Cog, have it?'], y => {
          if (!y) return K.say(['Click... Cog, will wait.']); const b = S().p.basket; if (!--b.gearfish) delete b.gearfish;
          K.say(['(The Clockwork Fish hops into a basin, swims one circle, and blows a bubble.)', 'It looked, at Cog. It is, like Cog.', 'Cog, has a friend. These shiny round things, Cog, can\'t use. For you.'], () => K.fade(() => { finish('gearpet'); pay(120); K.sync(); K.say(['Received 120 silver!'], null, { who: null }); }));
        }, ['Give it to Cog', 'Not yet']); } },
      { m: 1, c: () => s('gearpet') === 0 && n() >= 8, run() { K.say(['Click, click. Hello. I am, Cog. Sister Qiao, made me.', 'Everyone, has a friend that moves. Chickens, too loud. Dogs, scared of Cog.', 'In the water, there is a fish. Made of bronze. It swims. Cog, wants one. But in water, Cog, will rust.'], () => start('gearpet')); } },
      { c: () => s('gearpet') === 1, run() { K.say(['Click. Bronze fish. In Clockwork City. In the water in town, too.', 'Cog, no hurry. Cog, can wait. One hundred years.']); } },
      { c: () => 1, run() { K.say(s('gearpet') === 2 ? ['Click! Fish, is named "Little Cog."', 'At night, when the lantern shines, Little Cog, stops to look. Cog, does too.'] : ['Click, click. Hello. I am, Cog.']); } }
    ]
  };

  const GUEST = {
    guestreed: ['Visitor from Reedbay', ['I came on the new boat! Smooth sailing, only half a day.', 'The Fish Lantern looks as good up here as it did on the bow.']], guestthunder: ['Visitor from Thunderstead', ['It\'s so quiet here. No thunder at all. It feels a bit strange.', 'Can you hear our village drum from here? Listen closely. Dummm...']],
    guestspring: ['Visitor from Warmspring', ['Yunlai is so warm! I came to buy lantern paper, and to soak up some sun.', 'Spring Lady told me to tell everyone: the bathhouse is open, 8 silver a soak!']], guestpoplar: ['Visitor from Poplar Station', ['I walked three days from the desert. All this water is making my head spin.', 'The Storyteller says the hero from his tales is right here. You\'re a bit shorter than in the story.']],
    guestbell: ['Visitor from Bronzebell', ['My great-grandpa made the joints on these stands. Look, still a tight fit.', 'I brought a bronze chicken with me, but it wandered off just now. Have you seen it?']]
  };
  Object.assign(GUEST, {
    teaman: ['Caravan Guest', ['I traveled three days just to hear this part!', 'Where was he? Move over, I\'m trying to listen.']], teaelder: ['Old Caravan Guest', ['When I was young, it was his master telling stories here.', 'He says that hero has three heads and six arms. Looks like just two arms to me.']], teagirl: ['Caravan Girl', ['Every time he gets to the best part, he stops for a sip of tea!', 'He does it on purpose. You think so too, right?']],
    inngirl: ['Caravan Girl', ['The Inn Manager tucked me in three times last night. I pretended to be asleep.', 'The beds are so soft here. After a month on a camel, I still sway when I lie down.']], innelder: ['Old Caravan Guest', ['See the crossed-out routes on that map? Tomorrow we start walking them again, one by one.', 'So what if the red ink won\'t come off? Draw a new line.']]
  });

  const TALE = [['cellar', 'Deep beneath the bamboo lurks the Bamboo Fiend! One flick of a finger, and out flies a row of spikes! Our hero ducks, they skim the hair -- now that\'s a close shave, eh, friend?'], ['palace', 'The Catfish King opens his mouth and swallows half a river! Our hero says not a word, just tosses in a Thunder Bomb. BOOM! To this day, he sniffs his food before he eats.'], ['lavacave', 'The Fire Crow King, all ablaze! No blade can touch him! Out comes the Water Dragon Pearl, and SPLASH! You\'ve seen a wet hen, friends, but a wet crow?'.replace('crow', 'crow')], ['icepalace', 'The Frost Wolf howls, and the mountain freezes! Our hero calmly lights a fire, warms both hands, then roasts that icy armor.'], ['tomb', 'The Jiangshi General blows out the lights. Pitch black! Our hero lifts the Everlight Lamp and shouts, "I see you!" The general was scared to death. Again.'], ['sandcity', 'The Scorpion Queen dives into the sand and vanishes! Her tail strikes, our hero sidesteps -- and it\'s stuck in the sand like a stubborn radish. She can\'t pull it out!'], ['tower', 'The Thunder Drummer beats his drum, and lightning falls! Our hero stands before a glowing lightning rod. The beast charges, and then? These days he leaves the drumming to others.'], ['bogcave', 'The Toad King! Hide thick as a city wall, tongue long as a rope! Our hero takes the Purity Vase and rinses away the poison at his feet. The first bath of his life!'], ['gearworks', 'The Wooden General! Timber from head to toe, a great gear clanking in his chest! He swings, our hero dodges, and his fist sticks in the wall. Silence. Not even the bronze chickens dare cluck.'], ['cloudpalace', 'The final chapter! Lord Mirage! One becomes three, and three shadows blot out the sun! This takes three days and nights, friend. Shall we order tea first?']];
  let tn = -1;
  function tale() {
    const L = TALE.filter(q => beat(q[0])), m = F().mb45 ? 'The Monster Queller is here! Come, take the best seat!' : 'Whap! (He smacks his fan on the table.) Today\'s story is all about you!';
    if (!L.length) return K.say(['Whap! Dear guests, today\'s story is... sigh, the same old one again.', 'If you ever beat some great demon, you simply must come and tell me!']); tn = (tn + 1) % L.length; K.say([m, '「' + L[tn][1] + '」']);
  }


  const FEST = [['tudi', 'elder', 19.5, 12.4], ['innkeeper', 'innkeeper', 15.2, 13.2], ['soupaunt', 'soupaunt', 16.2, 13.2], ['owner', 'owner', 23, 13.2], ['bowlman', 'bowlman', 24, 13.2], ['villager', 'villager', 13, 13.6], ['merchant', 'merchant', 26.2, 13.7], ['smith', 'smith', 14.6, 14.3], ['boatwright', 'boatwright', 15.6, 14.3], ['fisher', 'fisher', 23.8, 14.3], ['grandpa', 'grandpa', 24.8, 14.3], ['drumkid', 'drumkid', 16.9, 14.8], ['snowkid', 'snowkid', 17.9, 14.6], ['fishkid', 'fishkid', 21.2, 14.6], ['cogboy', 'cogboy', 22.2, 14.8], ['hunter', 'hunter', 12, 14.8], ['bathaunt', 'bathaunt', 13.4, 15.3], ['herbgran', 'herbgran', 18.9, 15.8], ['mason', 'mason', 18.5, 13], ['camelman', 'camelman', 20.9, 12.9], ['gearmaid', 'gearmaid', 20, 15.8], ['teller', 'teller', 25.6, 15.3],
    ['beggar', 'beggar', 27.6, 13.4], ['courier', 'courier', 27, 15], ['bigdrum', 'bigdrum', 11.6, 13.2], ['loudboy', 'loudboy', 10.8, 14.6], ['fatkid', 'fatkid', 25.9, 12.3], ['polegirl', 'polegirl', 26.9, 12.1]];
  const crowd = () => FEST.map(([id, spr, x, y], i) => ({ type: 'npc', id, spr, x: x * T + 8, y: y * T + 14, t: i * 1.7, face: 0, fest: true, solid: false })).concat([{ type: 'wolfcub', x: 21.2 * T, y: 11.3 * T, t: 0, up: 0 }, { type: 'wind', x: 19 * T, y: 16 * T, t: 0, v: 1, mv: true, r: 0 }]);
  function festival() {
    K.say(['Look. Six stands, six lanterns.', 'I just counted them three times, in case my old eyes were fooling me. Don\'t go yet. Tonight, you\'re not going anywhere.', 'People from all six towns are on their way.'], () => K.fade(() => {
      const st = S(); st.fest = { t: 0 }; K.place(19.5, 14.4, 1); st.ents = st.ents.filter(e => !['npc', 'fx', 'pet', 'stall', 'toy'].includes(e.type)).concat(crowd()); K.snd('drum3');
      K.say(['Friends! After all these years, our Lantern Festival begins again, tonight!'], () => K.say(['Sis!', '(Auntie Wan and the Innkeeper hold each other tight, lost for words.)', '(Stern-faced, the Old Smith walks up to the Boatwright and straightens his crooked collar.)', '(The Slingshot Owner and the Bowl Vendor bicker as they set up one table together.)', '(Little Drum, Dali, and Loudmouth start drumming. Xueniu and Fisher Boy chase a bronze chicken. The pup lies under the stands and gives a great big yawn.)', '(At the very edge of the crowd, Old Beggar looks up at the six lanterns, one by one, for a long time.)'], () => K.say(['Now I finally understand.', 'One town found the pearl. One lit it, one washed it, one made it round, one built its base. And one waited here, every year, for everyone to come.', 'It was never the pearl that kept us safe. It was that we kept visiting each other.', hero('＠Heh heh! So all my running around counts too, right?', '＠...So as long as the lanterns are lit, the clouds can\'t scare us.'), F().cleared ? 'When you\'re tired, look back this way. From tonight on, the lanterns here will never go dark again.' : 'Go on, then. If it\'s dark up there, look back this way. From tonight on, the lanterns here will never go dark again.'], () => K.fade(() => { st.fest = null; finish('festival'); K.reload(); hold('qlamp0', ['The lights of the six towns will remember you.', F().cleared ? 'If you fall while fighting Lord Mirage in Old Beggar\'s dream, the light of the six lanterns will lift you up once.' : 'If you fall in the final battle with Lord Mirage in the Cloud Palace, the light of the six lanterns will lift you up once.']); }), { who: 'tudi' }), { who: null }), { who: 'tudi' });
    }));
  }



  let game = null;

  function drumGame() { game = { kind: 'drum', round: 0, miss: 0 }; drumRound(); }
  function drumRound(again) { const g = game; if (!again) { const L = 4 + g.round; g.seq = Array.from({ length: L }, () => Math.random() < 0.5 ? 0 : 1); if (g.seq.every(v => v === g.seq[0])) g.seq[L >> 1] ^= 1; } g.phase = 'show'; g.t = -0.8; g.i = -1; g.k = 0; g.hit = null; }
  const beatSnd = v => K.snd(v ? 'clack' : 'drumHit', v ? 1.1 : 1.3, 0.8);
  function drumStep(dt, press) {
    const g = game; g.t += dt; const step = Math.max(0.34, 0.56 - g.round * 0.05);
    if (press.esc) { game = null; K.say(['Huh? You\'re stopping? Come play again, okay?'], null, { who: 'drumkid' }); return; }
    if (g.phase === 'show') { const i = Math.floor(g.t / step); if (g.t >= 0 && i !== g.i) { g.i = i; if (i < g.seq.length) beatSnd(g.seq[i]); else { g.phase = 'play'; g.t = 0; g.k = 0; } } }
    else if (g.phase === 'play') {
      const v = press.left ? 0 : press.right ? 1 : null; if (v === null) return; beatSnd(v); g.hit = { v, t: 0 };
      if (v === g.seq[g.k]) { if (++g.k >= g.seq.length) { g.phase = 'ok'; g.t = 0; K.snd('coin'); } } else { g.miss++; g.phase = 'bad'; g.t = 0; K.snd('no'); }
    } else if (g.t > 0.9) {
      if (g.phase === 'bad') { if (g.miss > 2) { const r = g.round; game = null; K.say([r ? `Sooo close! You made it through round ${r}!` : 'It\'s okay! I couldn\'t remember it at first!', 'One more time, pleeease!'], null, { who: 'drumkid' }); } else drumRound(true); }
      else if (++g.round < 5) drumRound(); else { game = null; const first = s('drum') !== 2; if (first) { finish('drum'); pay(30); } K.say(first ? ['All eight right! You\'re amazing!', 'Huh? Was that thunder just now? How come I didn\'t hide?', 'Oh! I get it! Thunder\'s just a really, really big drum!', 'This is for you! It\'s candy money from Dad, but I\'m not scared of thunder, so I don\'t need candy!'] : ['Perfect again! Next time will be harder!'], first ? () => K.toast('Received 30 silver!', 2.2) : null, { who: 'drumkid' }); }
    }
    if (g && g.hit) g.hit.t += dt;
  }
  function drumDraw(b, U) {
    const g = game, st = S(); U.box(40, 34, 240, 78); U.text(`Drum Memory  Round ${g.round + 1}/5`, 160, 40, { size: 10, align: 'center', color: '#ffe066' });
    const L = g.seq.length, dx = 24, x0 = 160 - (L - 1) * dx / 2, y = 74;
    for (let i = 0; i < L; i++) { const x = x0 + i * dx, lit = g.phase === 'show' && i === g.i && g.t >= 0, know = g.phase === 'play' ? i < g.k : g.phase === 'ok' || (g.phase === 'bad' && i <= g.k), v = g.seq[i], r = lit ? 10 : 8.4;
      b.fillStyle = 'rgba(8,6,24,0.7)'; b.beginPath(); b.arc(x, y + 1, r + 1.4, 0, 7); b.fill(); b.fillStyle = lit || know ? (g.phase === 'bad' && i === g.k ? '#70303a' : v ? '#3f7ad0' : '#d8482e') : '#3a3f6a'; b.beginPath(); b.arc(x, y, r, 0, 7); b.fill(); b.fillStyle = 'rgba(255,255,255,0.22)'; b.beginPath(); b.arc(x - r * 0.25, y - r * 0.35, r * 0.4, 0, 7); b.fill();
      U.text(lit || know ? (v ? 'Tak' : 'Dum') : '？', x, y - 5.4, { size: 9, align: 'center', color: lit || know ? '#fff' : '#8a90c0' }); }
    U.text(g.phase === 'show' ? 'Listen, and remember the order...' : g.phase === 'play' ? 'Your turn!  ← Dum  → Tak' : g.phase === 'ok' ? 'That\'s right!' : g.miss > 2 ? 'Oh no...' : `Wrong one. Listen again. (Misses left: ${2 - g.miss})`, 160, 94, { size: 9, align: 'center', color: g.phase === 'bad' ? '#ff9a8a' : g.phase === 'ok' ? '#8dff9a' : '#e6e6f0' });
  }

  function bowlGame() { const w = (F().bowlWin || 0) / 10; game = { kind: 'bowl', phase: 'put', t: 0, pos: [0, 1, 2], bean: Math.random() * 3 | 0, left: 3 + Math.min(7, w | 0), spd: 0.46 - Math.min(9, w) * 0.028, sel: 1, sw: null }; }
  function bowlStep(dt, press) {
    const g = game; g.t += dt;
    if (g.phase === 'put') { if (g.t > 1.3) { g.phase = 'mix'; g.t = 0; } return; }
    if (g.phase === 'mix') {
      if (!g.sw) { if (!g.left) { g.phase = 'pick'; g.t = 0; return; } g.left--; const a = Math.random() * 3 | 0, c = (a + 1 + (Math.random() * 2 | 0)) % 3; g.sw = [a, c]; g.t = 0; K.snd('tap', 0.9 + Math.random() * 0.3, 0.7); }
      if (g.t >= g.spd) { const [a, c] = g.sw, q = g.pos[a]; g.pos[a] = g.pos[c]; g.pos[c] = q; g.sw = null; } return;
    }
    if (g.phase === 'pick') { if (press.left || press.right) { g.sel = (g.sel + (press.left ? 2 : 1)) % 3; K.snd('move'); } if (press.act) { g.phase = 'open'; g.t = 0; g.win = g.pos[g.bean] === g.sel; K.snd('tap'); } return; }
    if (g.t > 0.5 && !g.done) { g.done = true; K.snd(g.win ? 'coin' : 'no'); }
    if (g.t > 1.5) { const win = g.win; game = null; if (!win) return K.say(['Ooh, it was under the other bowl! Try your luck again, friend?'], null, { who: 'bowlman' });
      pay(20); const f = F(); f.bowlWin = (f.bowlWin || 0) + 10; if (f.bowlWin < 100) return K.say([['Sharp eyes! Here, 20 silver. Don\'t drop it!', 'Tch, you saw that? Fine, 20 silver!', 'You\'ve had practice, haven\'t you, friend? 20 silver!'][f.bowlWin / 10 % 3]], null, { who: 'bowlman' });
      finish('bowls'); K.say(['No more, no more! Keep this up and I\'ll lose the bowls to you too!', 'I\'ve only known one other person with eyes like that. We ran a stall together. He did the lantern shoot, I did the bowls. We called it "Old Partners."', 'Then I left him behind and came here to make a little more money. I never even said sorry.', '(He takes half of an old sign out from under his stall.)', 'Friend, are you going back to Yunlai? Could you take him this for me? And tell him I\'m sorry?'], () => K.fade(() => { set('oldpal', 1); K.sync(); hold('qsign', ['Received half of an Old Sign, and an apology.']); }), { who: 'bowlman' }); }
  }
  function bowlDraw(b, U) {
    const g = game; U.box(50, 30, 220, 92); U.text('Guess the Bowl', 160, 36, { size: 10, align: 'center', color: '#ffe066' }); b.fillStyle = '#6a4228'; b.fillRect(60, 98, 200, 6); b.fillStyle = '#8c5c38'; b.fillRect(60, 98, 200, 1.4);
    const X = i => 100 + i * 60, at = i => { let x = X(g.pos[i]), y = 0; if (g.sw) { const [a, c] = g.sw, k = Math.min(1, g.t / g.spd), e = k * k * (3 - 2 * k); if (i === a || i === c) { const o = i === a ? c : a; x = X(g.pos[i]) + (X(g.pos[o]) - X(g.pos[i])) * e; y = sin(k * Math.PI) * (i === a ? -7 : 5); } } return [x, y]; };
    const up = g.phase === 'put' ? Math.max(0, Math.min(1, g.t < 0.8 ? 1 : 1 - (g.t - 0.8) / 0.35)) : g.phase === 'open' ? Math.min(1, g.t / 0.25) : 0;
    if (up > 0) { const [x] = at(g.bean); b.fillStyle = '#7a1c10'; b.beginPath(); b.arc(x, 94, 4.4, 0, 7); b.fill(); b.fillStyle = '#e0503a'; b.beginPath(); b.arc(x - 0.6, 93.2, 3.4, 0, 7); b.fill(); }
    for (const i of [0, 1, 2].sort((p, q) => at(p)[1] - at(q)[1])) { const [x, y] = at(i), open = up > 0 && (g.phase === 'put' ? i === g.bean : g.pos[i] === g.sel || (g.done && i === g.bean)), Y = 98 + y - (open ? up * 24 : 0);
      b.fillStyle = '#26304e'; b.beginPath(); b.moveTo(x - 19, Y); b.quadraticCurveTo(x - 17, Y - 22, x - 7, Y - 24); b.lineTo(x + 7, Y - 24); b.quadraticCurveTo(x + 17, Y - 22, x + 19, Y); b.fill(); const q = b.createLinearGradient(x - 16, 0, x + 16, 0); q.addColorStop(0, '#ffffff'); q.addColorStop(0.6, '#d2dcec'); q.addColorStop(1, '#98a8cc'); b.fillStyle = q; b.beginPath(); b.moveTo(x - 17.6, Y - 1); b.quadraticCurveTo(x - 16, Y - 21, x - 6, Y - 22.6); b.lineTo(x + 6, Y - 22.6); b.quadraticCurveTo(x + 16, Y - 21, x + 17.6, Y - 1); b.fill();
      b.fillStyle = '#3a62b0'; b.fillRect(x - 16.8, Y - 5, 33.6, 1.4); b.strokeStyle = '#4a72c0'; b.lineWidth = 1.1; b.beginPath(); for (let q = -13.5; q <= 13.5; q += 0.75) b.lineTo(x + q, Y - 11.5 + sin(q * 0.93) * 1.7); b.stroke(); b.fillRect(x - 5.4, Y - 20.4, 10.8, 1); }
    if (g.phase === 'pick') { const x = X(g.sel), y = 62 + sin(S().t * 6) * 1.6; b.fillStyle = '#ffe066'; b.beginPath(); b.moveTo(x - 5, y); b.lineTo(x + 5, y); b.lineTo(x, y + 6); b.fill(); }
    U.text(g.phase === 'put' ? 'Here\'s the bean. Take a good look!' : g.phase === 'mix' ? 'Swap, swap, swap!' : g.phase === 'pick' ? '← → Choose a bowl  {act} Open' : g.done ? g.win ? 'You guessed it!' : 'Not that one.' : 'Open!', 160, 108, { size: 9, align: 'center', color: g.done ? g.win ? '#8dff9a' : '#ff9a8a' : '#e6e6f0' });
  }

  function wager() {
    if (!F().rod) return K.say(['Huh? No rod? How are we supposed to compete?', 'Find that old rascal by the pond in Yunlai, get a rod from him, then come back.']);
    K.ask(['We fish until the incense burns out. Longest total catch wins. Lost fish don\'t count, and sandals sure don\'t!', 'Are you ready?'], y => { if (!y) return K.say(['No rush. Fishermen are the most patient people.']);
      K.fade(() => { const st = S(), lose = F().wagerLose || 0; K.place(26, 20, 3); st.match = { t: 90, me: 0, him: 0, cnt: 0, goal: Math.max(140, 260 - lose * 30), next: 7, map: st.map }; K.toast('The match is on! Face the water and press {fish} to cast.', 2.6); K.snd('drum3'); }); }, ['Start!', 'Not yet']);
  }
  function matchStep(dt) {
    const st = S(), m = st.match; if (st.map !== m.map) { st.match = null; K.toast('You left the dock. The match is off.', 2.4); return; }
    m.t -= dt; if ((m.next -= dt) <= 0 && m.t > 1) { const left = Math.max(1, Math.round(m.t / 9)), k = (m.goal - m.him) / left; m.him = Math.min(m.goal, m.him + Math.max(8, Math.round(k * (0.6 + Math.random() * 0.8)))); m.next = 7 + Math.random() * 4; K.snd('splash', 1.2, 0.35); }
    if (m.t > 0) return; m.him = Math.max(m.him, Math.round(m.goal * 0.92)); st.match = null; st.fishing = null; K.snd('drum3');
    const line = `Time's up! You caught ${G.cun(m.me)} inches, and I caught ${G.cun(m.him)}.`;
    if (G.cun(m.me) >= G.cun(m.him)) K.say([line, 'Ha ha ha ha! I lost! And what a fine way to lose!', 'Tell that old rascal: losing to an old friend\'s student isn\'t really losing!', '...Truth is, I don\'t care who wins. I was just afraid that once it was settled, I\'d have no excuse to go see him.', hero('＠Then forget the match and just go! With the Waystation, it\'s only half a day by boat.', '＠You don\'t need an excuse to visit. He\'s been waiting for you.'), 'You\'re right! I\'ll go pack my things!'], () => K.fade(() => { finish('wager'); K.sync(); K.toast('Go back to Yunlai and tell Old Fisherman the news.', 3); }), { who: 'grandpa' });
    else { F().wagerLose = (F().wagerLose || 0) + 1; K.say([line, 'Ha ha, never bet against an old-timer! Come try me again any time.'], null, { who: 'grandpa' }); }
  }


  function station() {
    const st = S(), here = TMAP.findIndex(q => q[0] === st.map), to = LQ.map((q, i) => i).filter(i => i !== here && s(LQ[i]) === 2);
    if (s(LQ[here]) !== 2) return K.say(['[Waystation]', here ? `The sign is dusty. "When the lantern of ${TOWN[here]} is lit, the carts and boats will return."` : 'The sign is dusty. "When the Cloud Lantern is lit, the carts and boats will return."'], null, { who: null });
    if (!to.length) return K.say(['[Waystation]', 'There\'s nowhere else to go yet.', 'Light the lanterns of other towns to open more routes.'], null, { who: null });
    st.list = { title: '[Waystation] Where to?', sel: 0, rows: () => to.map(i => ({ label: TOWN[i], right: '10 silver', desc: i === 1 ? 'Sail down the river to the village by the dock.' : i === 4 ? 'Ride with a camel caravan, bells jingling.' : 'Take the Waystation carriage straight to town.', dim: st.p.money < 10 })),
      pick: k => { const i = to[k], q = TMAP[i]; if (st.p.money < 10) { K.snd('no'); K.toast('Not enough silver.', 1.4); return; } st.list = null; pay(-10); K.snd('buy'); K.fade(() => { K.go(q[0], q[1], q[2], 0); }); } };
  }


  const near = (e, p, r) => Math.abs(e.x - p.x) < r && Math.abs(e.y - p.y) < r, ICON = { lampHub: 'qbamboo', lampReed: 'qplank' }, ORE = { g_fire: ['qfire', 'Fire Copper', 0], g_cold: ['qice', 'Cold Iron', 1], g_bolt: ['qbolt', 'Thunderstone', 2] }, NAME = { qpeg: 'Drum Peg', qcog: 'Gear', qlotus: 'Snow Lotus', qdate: 'Desert Date', qshroom: 'Toxic Mushroom' };
  function take(e, icon, name, all) {
    F()[e.id] = true; e.dead = true; K.fx(e.x, e.y - 8, 'spark'); K.snd('get'); const q = QI[e.q], L = (q.list(F()) || []), done = L.every(r => r[1] >= r[2]), one = L.find(r => r[2] > 1 && r[0].includes(name)) || (L.length === 1 && L[0]);
    hold(icon, [`You got the ${name}!` + (one ? `（${one[1]}／${one[2]}）` : ''), ...(done ? [q.tip(F())] : [])]);
  }

  function hit(cx, cy, r, round) { for (const e of S().ents) { if (e.type !== 'gather' || e.dead) continue; const dx = Math.abs(e.x - cx), dy = Math.abs(e.y - 7 - cy); if (round ? Math.hypot(dx, dy) > r + 4 : dx > r + 2 || dy > r + 4) continue; K.fx(e.x, e.y - 8, e.k === 'ore' ? 'shard' : 'leaf'); K.snd(e.k === 'ore' ? 'clang' : 'bamboo'); const o = ORE[e.id]; if (o) take(e, o[0], o[1]); else take(e, 'qbamboo', 'Glowing Bamboo'); break; } }

  function burn(b) {
    for (const e of S().ents) if (e.type === 'icespring' && !F()[e.id] && Math.abs(e.x - b.x) < 15 && Math.abs(e.y - 8 - b.y) < 14) { F()[e.id] = true; for (const dx of [-8, 0, 8]) K.fx(e.x + dx, e.y - 8, 'steam'); K.fx(e.x, e.y - 6, 'icebreak'); K.snd('steam'); K.snd('solve', 1, 1, 0.3); const c = got('g_ice', 3); K.toast(c === 3 ? 'All three springs are thawed! Go see Spring Lady in Warmspring.' : `The spring thawed, and hot water came bubbling up! (${c}/3)`, 3); return true; }
    return false;
  }
  function use(o) {
    if (o.type === 'lampstand') { const on = s(LQ[o.n]) === 2; K.say(on ? [`The ${LAMP[o.n]} of ${TOWN[o.n]} glows softly and warmly.`] : ['An empty lantern stand.', F().s_lampHub ? `The name "${TOWN[o.n]}" is carved into the base.` : 'A rusty hook hangs from it. You wonder what it used to hold.'], null, { who: null }); return true; }
    if (o.type === 'station') { station(); return true; }
    if (o.type === 'gather') return false;
    if (o.type === 'icespring') { K.say(F()[o.id] ? ['Steaming hot water comes bubbling up.'] : ['The spring is frozen solid, but water still moves under the ice.', 'Could fire melt it?'], null, { who: null }); return true; }
    if (o.type === 'wolfcub') { K.snd('hop'); o.up = 2.4; K.fx(o.x, o.y - 14, 'spark'); K.toast('The pup wags its tail.', 1.6); return true; }
    if (o.type === 'pup') {
      if ((F().pupN || 0) < 2) { pupRun(o); return true; }
      if (pupFoe(o)) { K.say(['(The pup is shaking, its eyes fixed on the monster nearby.)', hero('＠Don\'t be scared. I\'ll chase them off first!', '＠Wait here. I\'ll drive the monsters away first.')], null, { who: null }); return true; }
      F().pup = true; o.dead = true; K.snd('get'); K.say(['(The pup is backed against the cliff with nowhere left to run. Its tummy is rumbling.)', hero('＠Hey, little guy, come with me. There\'s hot food where we\'re going.', '＠Don\'t be scared. I\'ll take you somewhere warm.'), '(The pup sniffs your hand, gets up, and follows you.)'], addPup, { who: null }); return true;
    }
    if (o.type === 'camel') {
      if (!o.lost) { K.snd('squish', 0.7, 0.5); K.toast('The camel chews its grass, in no hurry at all.', 1.6); return true; }
      F()[o.id] = true; const c = got('g_camel', 3); K.snd('get'); K.say(['(You pat the camel\'s neck. It blinks, then slowly gets to its feet.)', 'Ding, dong... The camel heads home to Poplar Station by itself.' + `（${c}／3）`, ...(c === 3 ? ['You found all three! Go see the Caravan Leader.'] : [])], () => { o.dead = true; K.fx(o.x, o.y - 8, 'puff'); K.fx(o.x + 8, o.y - 4, 'sand'); }, { who: null }); return true;
    }
    if (o.type === 'npc' && GUEST[o.id]) { const g = GUEST[o.id]; o.want = 0; o.k = ((o.k || 0) + 1) % 2; K.say([`（${g[0]}）\n「${g[1][o.k]}」`], null, { who: null }); return true; }
    return false;
  }


  const PUPW = [[[16, 25], [13.6, 23.4], [13.4, 19], [12.4, 17], [10, 16.8], [6, 16.4], [2.2, 16]], [[2.2, 16], [1.8, 13], [1.9, 9], [5.6, 9], [8, 8], [17.6, 8], [18.5, 7], [18.5, 5], [16, 4], [9, 3.8], [2.2, 3]]];
  const PUPL = PUPW.map(W => { const L = []; let d = 0; for (let i = 1; i < W.length; i++) { const a = W[i - 1], b = W[i], n = Math.hypot(b[0] - a[0], b[1] - a[1]) * T; L.push([d, n, a[0] * T + 8, a[1] * T + 14, (b[0] - a[0]) * T / n, (b[1] - a[1]) * T / n]); d += n; } L.len = d; return L; });
  const pupAt = (n, d) => { const L = PUPL[n], q = L.find(v => d <= v[0] + v[1]) || L[L.length - 1], k = Math.min(q[1], d - q[0]); return [q[2] + q[4] * k, q[3] + q[5] * k, q[4], q[5]]; };
  const pupFoe = e => S().ents.some(o => o.enemy && !o.dead && Math.hypot(o.x - e.x, o.y - e.y) < 120);
  function pupRun(e) { const n = F().pupN || 0; F().pupN = n + 1; e.run = n; e.d = 0; e.solid = false; e.mov = 1; K.snd('yip', 1.25); K.fx(e.x, e.y - 14, 'spark'); K.toast(n ? 'It ran again! The tracks lead to the north cliffs.' : 'The pup got scared and ran! It left tracks.', 2.8); }
  function pupStep(e, p, dt) {
    const n = F().pupN || 0; if (!e.set) { e.set = 1; if (n) [e.x, e.y] = pupAt(n - 1, 1e9); }
    const far = Math.hypot(e.x - p.x, e.y - p.y);
    if (e.run == null) { if (n < 2 && far < 44) pupRun(e); return; }
    e.d = far > 260 ? 1e9 : e.d + 165 * dt; const q = pupAt(e.run, e.d); if (Math.abs(q[2]) > 0.2) e.face = q[2] > 0 ? 1 : -1; e.x = q[0]; e.y = q[1];
    if (e.d >= PUPL[e.run].len && Math.hypot(e.x - p.x, e.y - p.y) > 16) { e.run = null; e.solid = true; }
  }

  function ground(c, st, camX, camY) {
    if (st.map !== 'frost' || !F() || s('wolf') !== 1 || !beat('icepalace') || F().pup) return; const e = st.ents.find(o => o.type === 'pup' && !o.dead), n = F().pupN || 0, KK = G.K || 1.5;
    const paw = (x, y, u, v) => { const g = (st.grid[Math.floor(y / T)] || '')[Math.floor(x / T)]; if (g !== '.' && g !== '_') return; const X = x * KK - camX, Y = y * KK - camY; if (X < -8 || Y < -8 || X > 488 || Y > 308) return; const f = (a, b, w, h) => c.fillRect(Math.round((X + a) * R) / R, Math.round((Y + b) * R) / R, w, h); c.fillStyle = 'rgba(58,76,136,0.62)'; f(-1, -0.5, 2.5, 2); for (const k of [-1, 0, 1]) f(u * 2.4 - v * k * 1.5 - 0.25, v * 2 + u * k * 1.5, 1, 1); c.fillStyle = 'rgba(255,255,255,0.5)'; f(-1, 1.5, 2.5, 0.5); };
    const row = (n, max) => { for (let d = 6, i = 0; d < Math.min(max, PUPL[n].len - 6); d += 7.5, i++) { const [x, y, u, v] = pupAt(n, d), o = (i & 1 ? 1 : -1) * 2.2; paw(x - v * o, y + u * o, u, v); } };
    [[19, 27.6], [17.6, 27.2], [16.6, 26.4], [17.4, 25.6], [16.8, 24.4], [15.4, 24.8], [16, 25.6]].forEach((a, i, A) => { const b = A[i + 1]; if (!b) return; const m = Math.hypot(b[0] - a[0], b[1] - a[1]), u = (b[0] - a[0]) / m, v = (b[1] - a[1]) / m; for (let d = 0, j = 0; d < m * T; d += 7.5, j++) { const o = (j & 1 ? 1 : -1) * 2.2; paw(a[0] * T + 8 + u * d - v * o, a[1] * T + 14 + v * d + u * o, u, v); } });
    for (let i = 0; i < n; i++) row(i, e && e.run === i ? e.d : 1e9);
  }

  function addPup() { const st = S(); if (!F().pup || s('wolf') !== 1 || G.maps[st.map].indoor || st.ents.some(e => e.type === 'pupf' && !e.dead)) return; const p = st.p; st.ents.push({ type: 'pupf', x: p.x, y: p.y, t: 0, tr: [], face: 1, go: 0 }); }
  function step(e, dt) {
    const st = S(), p = st.p;
    if (e.type === 'qpick') { if (near(e, p, 11)) { take(e, e.k, NAME[e.k]); return; } }
    else if (e.type === 'plank') { if (near(e, p, 12)) take(e, 'qplank', 'Ship Plank'); }
    else if (e.type === 'pupf') { const L = e.tr, q = L[L.length - 1]; if (!q || Math.hypot(q[0] - p.x, q[1] - p.y) > 2) L.push([p.x, p.y]); const far = L.length > 12; e.go = Math.max(0, e.go - dt); if (far) { const a = L[0], d = Math.hypot(a[0] - e.x, a[1] - e.y), v = (L.length > 20 ? 130 : 88) * dt; e.go = 0.15; if (Math.abs(a[0] - e.x) > 0.4) e.face = a[0] > e.x ? 1 : -1; if (d <= v) { e.x = a[0]; e.y = a[1]; L.shift(); } else { e.x += (a[0] - e.x) / d * v; e.y += (a[1] - e.y) / d * v; } } if (Math.hypot(e.x - p.x, e.y - p.y) > 150) { e.x = p.x; e.y = p.y; e.tr = []; } }
    else if (e.type === 'wind') { if (e.hx == null) { e.hx = e.x; e.hy = e.y; e.w = 0; e.v = 1; } if ((e.w -= dt) <= 0) { e.w = 1 + Math.random() * 2.2; e.mv = Math.random() < 0.6; if (Math.abs(e.x - e.hx) > e.r * T) e.v = e.x > e.hx ? -1 : 1; else if (Math.random() < 0.5) e.v = -e.v; } if (e.mv) { const x = e.x + e.v * 16 * dt; if (Math.abs(x - p.x) > 12 || Math.abs(e.y - p.y) > 10) { if (Math.abs(x - e.hx) < e.r * T + 4) e.x = x; else e.v = -e.v; } } }
    else if (e.type === 'wolfcub' && e.up > 0) e.up -= dt;
    else if (e.type === 'pup') pupStep(e, p, dt);
  }

  const once = {}, BE = {};
  const put = (c, im, x, y, m) => c.drawImage(im, Math.round((x - G.iw(im) / 2) * R) / R, Math.round((y - G.ih(im) + (m == null ? 4 : m)) * R) / R);
  const live = (c, k, f, x, y, left) => { const F1 = G.critters.get(k, f), X = Math.round(x * R) / R, Y = Math.round((y + 1 - F1.at[1]) * R) / R; if (!left) { c.drawImage(F1.im, X - F1.at[0], Y); return; } c.save(); c.translate(X, 0); c.scale(-1, 1); c.drawImage(F1.im, -F1.at[0], Y); c.restore(); };
  function drawEnt(c, st, e, x, y) {
    const t = st.t || 0, FR = G.townFrame, W = G.skin; void W;
    switch (e.type) {
      case 'lampstand': { const on = s(LQ[e.n]) === 2; put(c, FR('stand', on ? e.n * 16 + (Math.floor(t * 6 + e.n * 2) % 4) : -1), x, y); break; }
      case 'station': put(c, FR('station'), x, y); break;
      case 'gather': { const o = ORE[e.id]; live(c, o ? 'ore' + o[2] : 'bamboo', Math.floor(t * 6 + e.x) % 8, x, y + (o ? 1 : 0)); const k = (t * 0.8 + e.x) % 1; c.globalAlpha = 1 - k; c.fillStyle = o ? '#fff6c8' : '#d8ffb8'; const a = e.x + Math.floor(t * 0.8 + e.x) * 2.4; c.fillRect(x + cos(a) * 9, y - 14 - k * 16, 1.5, 1.5); c.fillRect(x + cos(a) * 9 - 1.5, y - 13.5 - k * 16, 4.5, 0.5); c.globalAlpha = 1; break; }
      case 'icespring': live(c, F()[e.id] ? 'spring1' : 'spring0', F()[e.id] ? Math.floor(t * 7) % 8 : 0, x, y - 6); if (F()[e.id]) steam(c, t, x, y - 8, 0.7); break;
      case 'steam': steam(c, t + e.x, x, y - 4, e.big || 1); break;
      case 'qpick': { const im = G.spr[e.k], z = Math.abs(sin(t * 2.6 + e.x)) * 2.4; c.drawImage(im, x - G.iw(im) / 2, y - G.ih(im) - z); shine(c, t + e.x, x, y - 8 - z); break; }
      case 'plank': { const im = FR('planks'); c.drawImage(im, x - G.iw(im) / 2 + sin(t * 0.9 + e.x) * 2, y - G.ih(im) + 4 + Math.round(sin(t * 1.7 + e.x) * R) / R); shine(c, t + e.x, x, y - 8); break; }
      case 'camel': live(c, e.lost ? 'camelLie' : 'camel', Math.floor(t * 5 + e.x) % 16, x, y, (e.x >> 4) % 2 === 1); break;
      case 'pup': if (e.run != null) live(c, 'wolf', Math.floor(t * 24) % 12, x, y, e.face < 0); else live(c, 'sit', Math.floor(t * 4) % 12 === 7 ? 11 : Math.floor(t * 4) % 12 === 3 ? 13 : 10, x + (F().pupN > 1 && pupFoe(e) ? Math.round(Math.sin(t * 40)) * 0.5 : 0), y, !F().pupN); break;
      case 'pupf': live(c, e.go > 0 ? 'wolf' : 'sit', e.go > 0 ? Math.floor(t * 18) % 12 : Math.floor(t * 8) % 16, x, y, e.face < 0); break;
      case 'wolfcub': live(c, e.up > 0 ? 'sit' : 'nap', Math.floor(t * (e.up > 0 ? 9 : 5)) % 16, x, y); break;
      case 'wind': live(c, 'wind', e.mv ? Math.floor(t * 11) % 8 : 8, x, y, e.v < 0); break;
      case 'runlamp': runLamp(c, st, x + 12, y, t); break;
    }
  }
  const shine = (c, t, x, y) => { const k = (t * 0.6) % 1; if (k > 0.3) return; const a = sin(k / 0.3 * Math.PI), z = 5 * a; c.fillStyle = `rgba(255,255,240,${a})`; c.fillRect(x + 5 - z / 2, y - 0.5, z, 1); c.fillRect(x + 4.5, y - z / 2, 1, z); };
  function steam(c, t, x, y, k) { for (let i = 0; i < 3; i++) { const u = (t * 0.28 + i / 3) % 1, r = (8 + u * 14) * k, X = x + sin(t * 0.8 + i * 2.1) * 5 * k + (i - 1) * 6 * k, Y = y - u * 34 * k, g = c.createRadialGradient(X, Y, 0, X, Y, r), a = sin(u * Math.PI) * 0.92; g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(X - r, Y - r, r * 2, r * 2); } }

  const BK = [['cellar', 'bamboo'], ['palace', 'catfish'], ['lavacave', 'crow'], ['icepalace', 'wolf'], ['tomb', 'general'], ['sandcity', 'queen'], ['tower', 'drum'], ['bogcave', 'toad'], ['gearworks', 'mecha'], ['cloudpalace', 'demon']];
  function shadeOf(k) { if (BE[k] !== undefined) return BE[k]; BE[k] = null; try { const F0 = G.beasts.pick({ type: 'boss', kind: k, boss: true, enemy: true, state: 'idle', st: 0, t: 0, x: 0, y: 0, hp: 9, max: 9, phase: 1, vis: 1, face: -1, dir: 0, cd: 1 }, 0); BE[k] = F0 && F0.im ? G.paint.tint(F0.im, '#5a2410') : null; } catch (err) { BE[k] = null; } return BE[k]; }
  function runLamp(c, st, x, y, t) {
    const im = G.townFrame('lampRun', 0), X = x - G.iw(im) / 2, Y = y - G.ih(im) + 4; c.drawImage(im, X, Y); const L = BK.filter(q => beat(q[0])), m = L.length; if (!m) return;
    c.save(); c.beginPath(); c.rect(X + 10, Y + 21, 32, 31); c.clip(); c.globalAlpha *= 0.62; const gap = 26, W0 = m * gap; for (let i = 0; i < m; i++) { const q = shadeOf(L[i][1]); let u = (i * gap - t * 9) % W0; if (u < -gap) u += W0; if (u > 44 || !q) continue; const h = 22, w = G.iw(q) * h / G.ih(q); c.drawImage(q, X + 12 + u - 4, Y + 51 - h, Math.min(w, 30), h); } c.restore();
  }

  const LC = [[255, 236, 200], [150, 210, 255], [255, 150, 90], [255, 170, 190], [255, 206, 110], [255, 190, 120]];
  function lightOf(st, e) { if (e.eater && e.flame) return [66, [255, 176, 90], 1]; if (e.type === 'lampstand') return s(LQ[e.n]) === 2 ? [76, LC[e.n], 1] : null; if (e.type === 'glowlamp') return [96, [255, 170, 90], 0.9]; if (e.type === 'runlamp') return [110, [255, 200, 110], 1]; if (e.type === 'gather') return [34, e.k === 'ore' ? [255, 220, 160] : [150, 255, 140], 0.6]; return null; }


  function sky(b, t) { for (let i = 0; i < 16; i++) { const u = (t * (0.035 + (i % 5) * 0.006) + i * 0.137) % 1, z = 0.6 + (i % 4) * 0.22, x = 14 + (i * 61.7) % 296 + sin(t * 0.5 + i) * 7, y = 196 - u * 215, a = Math.min(1, u * 6, (1 - u) * 5); if (a <= 0) continue; const g = b.createRadialGradient(x, y, 0, x, y, 15 * z); g.addColorStop(0, `rgba(255,190,96,${0.5 * a})`); g.addColorStop(1, 'rgba(255,170,80,0)'); b.fillStyle = g; b.fillRect(x - 15 * z, y - 15 * z, 30 * z, 30 * z); b.globalAlpha = a; b.fillStyle = '#7a2c18'; b.fillRect(x - 3.6 * z, y - 5 * z, 7.2 * z, 9.4 * z); b.fillStyle = '#ffb04a'; b.fillRect(x - 3 * z, y - 4.4 * z, 6 * z, 8 * z); b.fillStyle = '#ffe9a0'; b.fillRect(x - 1.6 * z, y - 0.4 * z, 3.2 * z, 3.4 * z); b.globalAlpha = 1; } }
  function overlay(b, U) {
    const st = S(); if (st.fest) sky(b, st.t);
    if (st.match && !st.pause) { const m = st.match, w = Math.max(0, m.t / 90); U.box(212, 26, 102, 46); U.text(`${Math.ceil(Math.max(0, m.t))} sec left`, 263, 30, { size: 9, align: 'center', color: m.t < 15 ? '#ff9a8a' : '#ffe066' }); b.fillStyle = '#1a1020'; b.fillRect(220, 42, 86, 3); b.fillStyle = m.t < 15 ? '#e0503a' : '#e8b830'; b.fillRect(220, 42, 86 * w, 3); U.text(`You: ${G.cun(m.me)} in.`, 220, 47, { size: 8.5 }); U.text(`Grandpa: ${G.cun(m.him)} in.`, 220, 58, { size: 8.5, color: '#c9c9d8' }); }
    if (st.beam) { const q = st.beam, k = Math.min(1, q.t / 0.5, (q.max - q.t) / 0.7), p = st.p, x = p.x - st.cam.x, y = p.y - st.cam.y; if (k > 0) { b.save(); b.globalCompositeOperation = 'lighter'; LC.forEach((c, i) => { const x0 = 20 + i * 56, a = Math.max(0, Math.min(1, (q.t - i * 0.12) / 0.4)) * k, g = b.createLinearGradient(x0, 0, x, y); g.addColorStop(0, `rgba(${c},${0.1 * a})`); g.addColorStop(1, `rgba(${c},${0.5 * a})`); b.fillStyle = g; b.beginPath(); b.moveTo(x0 - 9, -6); b.lineTo(x0 + 9, -6); b.lineTo(x + 7, y + 2); b.lineTo(x - 7, y + 2); b.fill(); }); const g = b.createRadialGradient(x, y - 8, 0, x, y - 8, 46); g.addColorStop(0, `rgba(255,240,190,${0.8 * k})`); g.addColorStop(1, 'rgba(255,220,140,0)'); b.fillStyle = g; b.fillRect(x - 46, y - 54, 92, 92); b.restore(); } LC.forEach((c, i) => { const im = G.spr['qlamp' + i], a = i * Math.PI / 3 + q.t * 1.2, r = 26 + 40 * Math.max(0, 1 - q.t / 0.9); b.save(); b.globalAlpha = Math.max(0, k); K.mid(im, x + cos(a) * r, y - 8 + sin(a) * r * 0.55, 0.62); b.restore(); }); }
  }

  function rescue() {
    const st = S(), p = st.p; if (st.map !== 'cloudpalace' || s('festival') !== 2 || st.lampUsed || !st.ents.some(e => e.boss && !e.guard && !e.fake && !e.dead && !e.dying)) return false;
    st.lampUsed = true; p.hp = Math.max(2, Math.ceil(p.maxHp / 2)); p.inv = 5; p.kt = 0; st.beam = { t: 0, max: 3.4 }; K.snd('great'); K.snd('drum3', 1, 0.7, 0.2); st.ents = st.ents.filter(e => !(e.type === 'shot' && !e.friendly));
    K.say(['Your health is gone... Everything goes dark.', '...Huh? A light. One, two, three of them... It\'s the lanterns of the six towns!', hero('＠Heh heh, so nobody\'s gone to bed yet. Then I can\'t lie down first!', '＠Everyone\'s lanterns are still shining... I can still stand!'), '(The lantern light lifts you to your feet. Half your health is restored!)'], () => { p.inv = 2.5; }, { who: null }); return true;
  }


  const listed = () => QUEST.filter(q => s(q.id) === 1).concat(QUEST.filter(q => s(q.id) === 2));
  function pageStep(o, press) { const L = listed(), m = L.length; if (press.esc || press.act) { K.snd('back'); return true; } if (m && (press.up || press.down)) { o.sel = (o.sel + (press.up ? m - 1 : 1)) % m; K.snd('move'); } return false; }
  function pageDraw(b, U, o) {
    const L = listed(), sel = Math.min(o.sel, Math.max(0, L.length - 1)), q = L[sel], rows = 8, top = Math.max(0, Math.min(sel - 3, L.length - rows)); U.box(8, 7, 304, 186); U.text('— Quests —', 160, 13, { size: 10, align: 'center', color: '#ffe066' });
    b.fillStyle = 'rgba(232,196,90,0.3)'; b.fillRect(130.5, 28, 0.6, 118); b.fillRect(16, 148, 288, 0.6);
    if (!L.length) { U.text('No quests yet.', 70, 66, { size: 9, align: 'center', color: '#a8a8c0' }); U.wrap('Walk around town. Anyone with a "!" over their head wants to talk to you.', 17.5).forEach((l, i) => U.text(l, 140, 60 + i * 13, { size: 9, color: '#e6e6f0' })); }
    L.slice(top, top + rows).forEach((r, i) => { const y = 30 + i * 14.4, on = top + i === sel, d = s(r.id) === 2; if (on) U.bar(14, y - 1.6, 113, 13.4); if (r.lamp != null) K.mid(G.spr['qlamp' + r.lamp], 21, y + 4.6, 0.3); else U.text('・', 21, y + 0.4, { size: 8, align: 'center', color: d ? '#6c70a0' : '#ffe066' }); U.text(r.name, 29, y, { size: 9, color: d ? '#8f93b4' : on ? '#ffe066' : '#fff', mw: d ? 84 : 97 }); if (d) U.text('✔', 122, y + 0.4, { size: 8, align: 'right', color: '#8dff9a' }); });
    if (top > 0) U.text('▲', 124, 20, { size: 7, align: 'center', color: '#c8a860' }); if (top + rows < L.length) U.text('▼', 124, 140, { size: 7, align: 'center', color: '#c8a860' });
    if (q) { const d = s(q.id) === 2; U.text(q.name, 138, 29, { size: 11, color: '#ffe066' }); U.text(`${TOWN[q.t] || 'Cloudsea Path'}  ${q.who}`, 138, 44, { size: 8.5, color: '#9ad0ff' }); let y = 58; const f = F(), ls = !d && q.list ? q.list(f) : null;
      if (ls) for (const [a, h, k] of ls) { const ok = h >= k; U.text((ok ? '✔ ' : '・ ') + a, 138, y, { size: 8.5, color: ok ? '#8dff9a' : '#fff' }); U.text(`${h}／${k}`, 300, y, { size: 8.5, align: 'right', color: ok ? '#8dff9a' : '#ffe8a0' }); y += 12; }
      if (ls) y += 4; if (d) U.text('Completed.', 138, y, { size: 9, color: '#8dff9a' }); else { const [T, k] = U.para(q.tip(f), 18, G.lang === 'en' ? Math.min(5, Math.floor((134 - y) / 12)) : 5); T.forEach((l, i) => U.text(l, 138, y + i * 12 * k, { size: 8.8 * k, color: '#e6e6f0' })); } U.text('Reward: ' + q.pay, 138, 134, { size: 8.5, color: '#ffe8a0' }); }
    LAMP.forEach((l, i) => { const on = s(LQ[i]) === 2, x = 27 + i * 32; b.save(); b.globalAlpha *= on ? 1 : 0.2; if (on) { const g = b.createRadialGradient(x, 161, 0, x, 161, 13); g.addColorStop(0, `rgba(${LC[i]},0.45)`); g.addColorStop(1, `rgba(${LC[i]},0)`); b.fillStyle = g; b.fillRect(x - 13, 148, 26, 26); } K.mid(G.spr['qlamp' + i], x, 161, 0.62); b.restore(); U.text(on ? l.replace(' Lantern', '') : '？', x, 173, { size: 7, align: 'center', color: on ? '#ffe8b0' : '#6a6a88', mw: 31 }); });
    const f = F(); [['tmap', 'qmap', 'Map'], ['tbell', 'qbell', 'Lucky Bell'], ['tforge', 'qforge', 'Tempered']].forEach(([k, im, l], i) => { const x = 222 + i * 34; b.fillStyle = 'rgba(8,8,30,0.4)'; b.fillRect(x - 10, 151, 20, 20); if (f[k]) K.mid(G.spr[im], x, 161, 1.1); else U.text('？', x, 156, { size: 9, align: 'center', color: '#5c608c' }); U.text(f[k] ? l : '？？？', x, 173, { size: 7, align: 'center', color: f[k] ? '#ffe8b0' : '#6a6a88', mw: 31 }); });
    U.text('↑↓ Select  {esc} Back', 160, 183.4, { size: 7.5, align: 'center', color: '#c9c9d8' });
  }

  const areaOk = () => { const d = G.maps[S().map]; return !!F().tmap && !d.dungeon && !d.indoor; };
  let mini = null;
  function areaDraw(b, U) {
    const st = S(), d = G.maps[st.map], z = Math.min(276 / d.w, 132 / d.h), key = st.map; U.box(8, 7, 304, 186); U.text(`— ${d.name}  Treasure Map —`, 160, 13, { size: 10, align: 'center', color: '#ffe066' });
    if (!mini || mini.key !== key) { const c = G.mk(d.w, d.h), g = c.getContext('2d'), th = { snow: ['#e4ecfa', '#b8c4dc'], desert: ['#e8c888', '#c89858'], ash: ['#7a5a58', '#a07c6c'], mech: ['#8c6a54', '#a89888'], storm: ['#5c7a68', '#9aa0b0'], swamp: ['#5a6a48', '#8a8060'], sky: ['#f0e4f0', '#fff4d8'], grave: ['#5c6e66', '#8a8878'] }[d.theme] || ['#7fae5c', '#d8bc84'];
      for (let y = 0; y < d.h; y++) for (let x = 0; x < d.w; x++) { const q = st.grid[y][x], k = G.tiles[q] || {}; g.fillStyle = k.water || q === 'r' ? '#3f86b8' : q === 'i' ? '#b8e0f4' : k.lava ? '#e8642c' : q === 'p' || q === '&' ? '#8cb03c' : k.quick || q === 'y' ? '#d8a860' : k.fall ? '#5c6ea8' : q === '=' ? '#a8743c' : 'RHD'.includes(q) ? '#b8482e' : '#KW'.includes(q) || q === 'o' || q === 'Q' ? '#54506a' : 'TBE'.includes(q) ? '#2f5c3c' : '_P'.includes(q) ? th[1] : th[0]; g.fillRect(x, y, 1, 1); } mini = { key, c }; }
    const w = d.w * z, h = d.h * z, x0 = 160 - w / 2, y0 = 29 + (134 - h) / 2, bl = Math.floor(st.t * 3) % 2; b.fillStyle = '#5a3a20'; b.fillRect(x0 - 4, y0 - 4, w + 8, h + 8); b.fillStyle = '#e0c088'; b.fillRect(x0 - 2.4, y0 - 2.4, w + 4.8, h + 4.8); b.imageSmoothingEnabled = false; b.drawImage(mini.c, x0, y0, w, h); b.fillStyle = 'rgba(232,200,130,0.24)'; b.fillRect(x0, y0, w, h);
    let left = 0; for (const e of d.ents) if (e.type === 'chest' && !st.flags[e.id]) { left++; const x = x0 + (e.x + 0.5) * z, y = y0 + (e.y + 0.5) * z, r = 3.6 + (bl ? 0.6 : 0); b.fillStyle = '#4a1c10'; b.beginPath(); b.moveTo(x, y - r - 1.2); b.lineTo(x + r + 1.2, y); b.lineTo(x, y + r + 1.2); b.lineTo(x - r - 1.2, y); b.fill(); b.fillStyle = bl ? '#ffe066' : '#f0a830'; b.beginPath(); b.moveTo(x, y - r); b.lineTo(x + r, y); b.lineTo(x, y + r); b.lineTo(x - r, y); b.fill(); }
    U.head(x0 + st.p.x / T * z, y0 + st.p.y / T * z + 2); U.text(left ? `◆ Unopened chests: ${left}` : 'Every chest in this area is open.', 160, 168, { size: 8.5, align: 'center', color: '#ffe8a0' }); U.text('← → World map  {act}/{esc} Back', 160, 181, { size: 8, align: 'center', color: '#c9c9d8' });
  }



  const endEnts = () => [13, 15, 17, 22, 24, 26].map((x, i) => ({ type: 'lampstand', x: x * T + 8, y: 10 * T + 14, n: i, t: 0, dir: 0 })).concat(s('festival') === 2 ? crowd() : []);
  function endLines() {
    const L = [], a = q => s(q) === 2; if (!lamps()) return L; L.push('── Lantern Festival ──', `Lanterns lit  ${lamps()}/6`, '');
    if (a('festival')) L.push('That night, all six lanterns burned until dawn.', ''); if (a('letter')) L.push('Every month, Auntie Wan and the Innkeeper take turns hosting dinner.', 'Each of them says her own soup is better.', ''); if (a('forge')) L.push('The Old Smith went to see his student\'s boat.', 'He rapped on the hull and said, "It\'ll do."', ''); if (a('oldpal')) L.push('The "Old Partners" sign hangs in the Slingshot House once more.', ''); if (a('wager')) L.push('Two old men still argue over the longest fish,', 'but now they do it sitting on the same bench.', ''); if (a('wolf')) L.push('The wolf pup learned to go for a hot soak all by itself.', ''); if (a('gearpet')) L.push('Cog tells Little Cog 100 things every day.', 'Little Cog answers with a bubble.', ''); if (a('drum')) L.push('On stormy nights in Thunderstead, one extra little drum plays.', ''); if (a('snowman')) L.push('Snowy the snowman stood all winter, and didn\'t melt in spring either.', ''); if (a('monsterbook')) L.push('"The Legend of the Monster Queller" is on chapter 300, still sold out.', '');
    return L;
  }


  const hook = id => { const L = HOOK[id]; return L && K && L.find(h => h.c(F())); };
  let mk = {}, mt = -9;
  G.quests = {
    init(k) { K = k; }, QUEST, LQ, crowd, endEnts, endLines, rescue, burn, hit, use, step, addPup, ground, drawEnt, lightOf, overlay, sky, areaOk, areaDraw, pageStep, pageDraw, s, wager, drumGame, bowlGame, festival, HOOK, GUEST,
    mark(id) { const st = S(); if (!K || !st.p || st.mode !== 'play' || st.dialog || st.fest || !HOOK[id]) return false; if (Math.abs(st.t - mt) > 0.3) { mt = st.t; mk = {}; } if (mk[id] == null) { const h = hook(id); mk[id] = !!(h && h.m) || (id === 'fishkid' && !F().kidFish && !!st.p.basket.catfish); } return mk[id]; },
    talk(id) { const h = hook(id); mt = -9; if (!h) return false; h.run(F()); return true; },
    busy: () => !!game, game: () => game, gameStep(dt, press) { if (game.kind === 'drum') drumStep(dt, press); else bowlStep(dt, press); }, gameDraw(b, U) { if (game.kind === 'drum') drumDraw(b, U); else bowlDraw(b, U); }, stop() { game = null; mini = null; },
    tick(dt) { const st = S(); if (st.match) matchStep(dt); if (st.beam && (st.beam.t += dt) > st.beam.max) st.beam = null; },
    caught(f) { const m = S().match; if (m && f.fish !== 'sandal') { m.me += f.size; m.cnt++; } },
    news() { const L = [['lampBell', 'Bronzebell\'s Spinning Lantern is turning again! The whole town glows at night.'], ['lampPoplar', 'A camel caravan came to town! All the kids ran to see it. So did I!'], ['lampSpring', 'Warmspring\'s bathhouse is open! Lots of people are riding over for a soak.'], ['lampThunder', 'I think I heard a faraway drum last night. Was it Thunderstead?'], ['lampReed', 'The boats from Reedbay are back! The fish was so fresh today.'], ['lampHub', 'The Cloud Lantern in the square is lit! I think I saw it as a child. Weren\'t there six?']].find(q => s(q[0]) === 2); return L ? [L[1]] : []; }
  };
})();
