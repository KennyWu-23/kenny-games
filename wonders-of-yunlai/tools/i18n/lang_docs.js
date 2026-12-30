// lang_docs.js：更新設定集「語言版本」一節（三種 logo、重要名稱的繁簡英對照）：node tools/i18n/lang_docs.js
// 英文直接查 en.json，簡中用同一套轉換；改了譯名之後重跑。名稱單獨沒有出現在程式裡的，寫在 EXTRA
const fs = require('fs'), path = require('path'), { toCn, json, EN } = require('./i18n.js'), DOC = path.join(__dirname, '../../docs');
const EXTRA = { 鎮雲珠: 'Cloud Pearl', 蟠桃碎片: 'Peach Shard' };
const G = [
  ['人物', '孫悟空 小龍女 土地公 幻天魔君 鎮雲珠'],
  ['野外和小鎮', '雲來鎮 蘆灣村 聽雷村 暖泉村 胡楊驛 銅鈴坊 迷霧竹林 赤沙河 赤焰谷 寒霜嶺 荒墳坡 蜃氣沙漠 鳴雷山 幽影沼澤 千機城 雲海天路'],
  ['迷宮', '竹林地窖 河底水府 熔岩窟 冰晶宮 古墓 流沙古城 雷音塔 毒瘴洞 機關樓 天外雲宮'],
  ['魔王', '青竹妖 鯰魚大王 火鴉王 霜狼 殭屍將軍 沙蠍女王 雷電雙童 雷鼓獸 蟾蜍王 木甲將軍 幻天魔君'],
  ['道具和寶物', '霹靂彈 伸縮棍 水龍珠 火葫蘆 飛雲履 寒冰珠 照妖鏡 長明燈 隱身衣 芭蕉扇 雷令旗 淨瓶 乾坤圈 定風珠 風火輪 避毒珠 筋斗雲 土地公令牌 蟠桃碎片 紅泉水 藍泉水 葫蘆瓶'],
].map(([t, s]) => [t, s.split(' ')]);
const en = json(EN), all = [...new Set(G.flatMap(g => g[1]))], cn = toCn(all), of = k => { const v = EXTRA[k] || en[k]; if (!v) throw new Error('沒有英文：' + k); return v; };
for (const [l, f] of [['cn', '02cn.png'], ['en', '02en.png']]) { const a = path.join(__dirname, '../logo/out', f); if (fs.existsSync(a)) fs.copyFileSync(a, path.join(DOC, 'img/logo-' + l + '.png')); } // logo 重產過才有
const html = `<!--LANG--><section id="langs"><h2>語言版本<small>繁體中文、簡體中文、English；共用同一份存檔</small></h2>
  <p>在「設定 → 語言 Language」切換：標題畫面按下去確認就換；遊戲中會先問要不要存檔，換完遊戲會重新開啟。第一次來玩的人，會依瀏覽器的語言自動選。牆上的對聯、匾額和菜牌，英文版保留中國字當擺設。</p>
  <div class="logo3"><img loading="lazy" src="img/logo.png?v=2" alt="繁體中文版 logo"><img loading="lazy" src="img/logo-cn.png" alt="簡體中文版 logo"><img loading="lazy" src="img/logo-en.png" alt="英文版 logo"></div>
${G.map(([t, ks]) => `  <h3 class="group">${t}</h3><div class="ltab"><table><tr><th>繁體中文</th><th>簡體中文</th><th>English</th></tr>${ks.map(k => `<tr><td>${k}</td><td>${cn.get(k)}</td><td>${of(k)}</td></tr>`).join('')}</table></div>`).join('\n')}
</section><!--/LANG-->`;
const f = path.join(DOC, 'game_guide.html'); let s = fs.readFileSync(f, 'utf8');
if (!s.includes('<!--LANG-->')) s = s.replace('  <section id="secret">', '  <!--LANG--><!--/LANG-->\n  <section id="secret">').replace('<a href="#secret">', '<a href="#langs">語言版本</a><a href="#secret">')
  .replace('</style>\n</head>', '  .logo3 { display:flex; flex-wrap:wrap; gap:16px; margin:12px 0; } .logo3 img { flex:1 1 260px; min-width:0; max-width:412px; height:auto; }\n  .ltab { overflow-x:auto; } .ltab table { border-collapse:collapse; width:100%; max-width:720px; } .ltab th, .ltab td { text-align:left; padding:4px 12px; border-bottom:1px solid rgba(128,128,128,.3); width:33%; }\n</style>\n</head>');
s = s.replace(/<!--LANG-->[\s\S]*?<!--\/LANG-->/, () => html); fs.writeFileSync(f, s); console.log('寫好', all.length, '個名稱');
