// 招式表，全部人物共用；人物檔的 moves 可以只改其中幾格。
// s 出招前幾格、a 判定幾格、r 收招幾格；dmg 傷害、stun 對手僵直幾格、push 推多遠；
// limb 用哪隻手腳打（af 近手、ab 遠手、lf 近腳）、body 整個人撞、pose [預備, 打出去]；
// level：mid 站著蹲著都擋得住、low 要蹲著擋、high 要站著擋；rank 大的可以接在小的後面（連段）；down 打中會倒地。
KAO.MOVES = {
  punch: { name: '拳', desc: '最快，連段的起點', rank: 1, s: 5, a: 3, r: 9, dmg: 5, stun: 15, push: 3, limb: 'af', pose: ['punch0', 'punch1'], level: 'mid' },
  kick: { name: '腳', desc: '比較痛、收招慢一點', rank: 2, s: 9, a: 4, r: 15, dmg: 9, stun: 19, push: 10, limb: 'lf', pose: ['kick0', 'kick1'], level: 'mid' },
  cpunch: { name: '蹲拳', desc: '蹲著打，不用站起來', rank: 1, s: 5, a: 3, r: 9, dmg: 4, stun: 14, push: 6, limb: 'af', pose: ['cpunch0', 'cpunch1'], level: 'mid', low: true },
  sweep: { name: '掃腿', desc: '對手要蹲著擋，打中會倒地', rank: 2, s: 9, a: 4, r: 21, dmg: 8, stun: 18, push: 6, limb: 'lf', pose: ['sweep0', 'sweep1'], level: 'low', low: true, down: true },
  apunch: { name: '跳拳', desc: '跳起來打，對手要站著擋', rank: 1, s: 5, a: 10, r: 8, dmg: 6, stun: 17, push: 6, limb: 'af', pose: ['apunch0', 'apunch1'], level: 'high', air: true },
  akick: { name: '跳踢', desc: '跳起來踢，打得比較遠', rank: 2, s: 7, a: 10, r: 10, dmg: 9, stun: 20, push: 8, limb: 'lf', pose: ['akick0', 'akick1'], level: 'high', air: true },
};
// 絕招的類型。人物檔寫 KAO.special('類型', { name, color, dmg… })，只寫要改的。
// shot 發射的東西、vx／vy 自己衝出去的速度、inv 出招前幾格打不到、lag 落地後多久不能動。
// 人物自己的招式還可以寫：cost 花多少氣、say 喊什麼、face 表情、prop(g, {m, k, t, mv}) 手上的道具（畫在近手後面）、
// reach 道具比手長多少（身高的幾倍，判定一起變長）、shape(自己) 自訂打擊範圍、shot.draw(g, 子彈, 格數) 子彈的樣子、shot.y／h 子彈的高度和上下範圍、
// palm 張開手掌打、
// shot.up／g／hop／hops 丟出去往上的速度、重力、彈起來的速度、彈幾次（會彈的子彈）、
// shot.lob 拋到對手頭上再砸下來（看 juju 的壓哨三分）：飛幾格、over 籃框比頭高多少、peak 拋多高、r0→r 從多大變多大；shot.at 出手比 s 晚幾格、
// shot.turn 每格減速多少，飛出去再飛回來；shot.back 從背後多遠的地方衝出來；shot.dive 從地下跳起來、越過頭上、潛下去多深才消失（看鬼兒的燈海大鯨魚）；
// shot.sky 從天上掉下來，掉幾格到地上（lead 先預告幾格、land 落地的聲音、range 最遠打到哪）；shot.foresee 掉在預測對手會走到的地方（看安妮的 KPI 神諭）；
// shot.fan 一次丟好幾個 [[往前, 往上],…]、shot.from 從身體的哪裡出來、shot.life 留在場上幾格、shot.gap 隔幾格再打一下、shot.r0＋grow 慢慢變大、
// shot.beam 噴出去的一長條（要寫 lead 幾格後才噴）、shot.behind(g, 子彈) 畫在人後面的東西（看小瓶子的大怪獸、臭屁）；spin 轉身背對對手、face 也可以寫成函式（第幾格用什麼表情）、
// around 往身體兩邊打、freeze 打中不扣血而是定住幾格（stone 變石像、calm 幾格內不會再石化、again 這時改扣多少血）、hold 範圍 range 裡的時間停幾格（看安妮的暫停鈕）、range 打多遠（給電腦判斷要不要擋）、lift 騎在東西上離地多高、under 道具畫在人的後面（可以寫成函式，看第幾格）、over(g, …) 再加一層畫在身體和頭前面、wear 套上去以後袖子變什麼顏色、sfx 出招的聲音、
// hush 打中不扣血，對手接下來幾格放不出絕招（看QQ老師的「噓，小聲一點」）；tax 打中不扣血，把對手這麼多的氣拿過來（看鬼兒的查帳）；bill 自己被打掉越多血打得越痛，最多加這麼多（看鬼兒的算總帳）；peace 比 YA；shot.each 一個接一個出來（fan 的第三格可以寫這一個自己的 r、down）、shot.aimed 出來時對準對手、幾格後落在那裡、shot.boing／pop 彈起來、出來時的聲音、
// use: 'undo'、'freeze'、'taunt'、'hush'、'tax' 給電腦看的用途；sayUp 喊的話再往上多少（不要擋到畫面）、demo 設定集示範時兩個人站多遠等等。
KAO.SPECIALS = {
  shot: { label: '發射', fit: '丟東西、大吼', name: '氣功彈', s: 14, a: 2, r: 24, dmg: 9, stun: 20, push: 10, pose: ['cast0', 'cast1'], shot: { speed: 9, r: 17, hits: 1 } },
  dash: { label: '衝撞', fit: '頭槌、肚子撞', name: '飛身撞', s: 12, a: 14, r: 18, dmg: 13, stun: 20, push: 12, limb: 'af', pose: ['dash0', 'dash1'], vx: 13, down: true },
  rise: { label: '往上打', fit: '對付跳過來的人，剛出招時打不到', name: '衝天拳', s: 6, a: 14, r: 10, dmg: 12, stun: 20, push: 6, limb: 'ab', body: true, pose: ['rise0', 'rise1'], vx: 8, vy: 15, inv: 9, lag: 30, down: true },
  superShot: { name: '超級氣功彈', s: 22, a: 2, r: 26, dmg: 9, stun: 24, push: 7, pose: ['cast0', 'cast1'], shot: { speed: 8, r: 40, hits: 4 }, inv: 24, down: true },
  superDash: { name: '超級飛身撞', s: 16, a: 22, r: 22, dmg: 32, stun: 24, push: 16, limb: 'af', pose: ['dash0', 'dash1'], vx: 18, inv: 30, down: true },
  superRise: { name: '超級衝天拳', s: 8, a: 18, r: 12, dmg: 32, stun: 24, push: 8, limb: 'ab', body: true, pose: ['rise0', 'rise1'], vx: 9, vy: 18, inv: 20, lag: 24, down: true },
};
KAO.bill = (f, mv) => mv.dmg + mv.bill * (1 - f.hp / f.c.stats.hp);
KAO.special = (type, more = {}) => {
  const b = KAO.SPECIALS[type]; if (!b) throw new Error('沒有這種絕招：' + type);
  return { rank: type.startsWith('super') ? 4 : 3, level: 'mid', color: '#7fd4ff', type, ...b, ...more, ...(b.shot && { shot: { ...b.shot, ...more.shot } }) };
};
