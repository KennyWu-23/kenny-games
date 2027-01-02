// steam_docs.js：把 steam/store.js（商店頁文案、標籤、成就）寫進設定集的「Steam 上架準備」一節，順便產生成就圖示：node tools/steam_docs.js
//   簡中用 tools/i18n 的轉換表。規格數字是 2027-01-02 讀 Steamworks 官方文件核對的，真的要上架時再對一次。先跑 char_docs.sh（圖示用設定集裡的圖）
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), { toCn } = require('./i18n/i18n.js'), R = path.join(__dirname, '..'), { ACH, SHORT, ABOUT, TAGS } = require('../steam/store.js');
const F = path.join(R, 'docs/game_guide.html'); let s = fs.readFileSync(F, 'utf8');
const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'), all = ACH.flatMap(g => g[1]);
if (SHORT.tw.length > 300 || SHORT.en.length > 300) throw new Error('簡短說明太長');
const cn = toCn([SHORT.tw, ...ABOUT.tw.split('\n'), ...all.flatMap(a => [a.tw, a.d])]), C = t => (cn.get(t) || t).replace(/牠/g, '它').replace(/跟著/g, '跟着').replace(/手把/g, '手柄'); // 轉換表漏掉的三個
if (/[黑雲選]/.test(SHORT.tw) && C(SHORT.tw) === SHORT.tw) throw new Error('簡中沒有轉到');

// ── 圖示：從設定集找同名的圖 ──
const FIX = { lantern: { src: 'img/fix-lights.png', crop: [540, 52, 598, 110], full: 1 }, dye: { src: 'img/dye-slash.png', crop: [124, 4, 236, 116], full: 1 } }, find = ([sec, alt]) => {
  if (sec === 'fix') return FIX[alt];
  const i = s.indexOf(`<section id="${sec}"`), t = s.slice(i, s.indexOf('</section>', i)), m = new RegExp(`(?:--n:(\\d+)[^>]*>\\s*)?<img[^>]*src="(img/[^"]+)"[^>]*alt="${alt}"`).exec(t); if (!m) throw new Error('設定集找不到圖：' + sec + ' ' + alt); return { src: m[2], n: +(m[1] || 1) };
};
const list = ACH.flatMap(([, L], g) => L.map(a => Object.assign({ id: a.id, g }, find(a.icon), a.iconOpt)));
fs.mkdirSync(path.join(R, 'steam/icons'), { recursive: true }); const tmp = path.join(R, 'tools/shots/_steam_icons.json'); fs.writeFileSync(tmp, JSON.stringify(list));
for (const f of fs.readdirSync(path.join(R, 'steam/icons'))) if (/^ACH_.*\.png$/.test(f) && !all.some(a => a.id + '.png' === f)) fs.unlinkSync(path.join(R, 'steam/icons', f)); // 改掉代號的舊圖示
console.log(execFileSync('uv', ['run', '-q', '--no-project', '--with', 'pillow==13.0.0', 'python', path.join(__dirname, 'steam_icons.py'), tmp], { encoding: 'utf8' }).trim());

// ── 成就匯入檔：後台「成就 → Bulk Import/Export」一次拖進去（欄位照 ach_guide 文件；拿到 AppID、填好 pc/steam.json 後重跑，檔名才會對）──
const UP = path.join(R, 'steam/upload'), ID = require('../pc/steam.json').appId || 'APPID', q = t => '"' + String(t).replace(/"/g, '""') + '"';
fs.rmSync(UP, { recursive: true, force: true }); fs.mkdirSync(UP, { recursive: true });
fs.writeFileSync(path.join(UP, ID + '-achievements-definitions.csv'), ['api_name,setid,permission,spoiler,archived,progress_stat_name,progress_stat_min,progress_stat_max', ...all.map(a => [a.id, '', 'Client', !!a.hide, false, '', '', ''].join(','))].join('\r\n') + '\r\n');
fs.writeFileSync(path.join(UP, ID + '-achievements-localization.csv'), ['api_name,field,english,tchinese,schinese', ...all.flatMap(a => [[a.id, 'name', q(a.en), q(a.tw), q(C(a.tw))], [a.id, 'description', q(a.de), q(a.d), q(C(a.d))]].map(r => r.join(',')))].join('\r\n') + '\r\n');
for (const a of all) fs.copyFileSync(path.join(R, 'steam/icons', a.id + '.png'), path.join(UP, a.id + '_ACHIEVED.png'));

// ── 版面 ──
const tb = (head, rows, cls = '') => `<div class="stw"><table class="t st ${cls}"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('\n')}</tbody></table></div>`;
const copy = (name, text, open) => `<details class="cp"${open ? ' open' : ''}><summary>${name}<small>${text.length} 字元</small></summary><button class="mb" type="button" data-copy>複製</button><pre>${esc(text)}</pre></details>`;
const ach = ACH.map(([g, L]) => `<h4>${g}<small>${L.length} 個</small></h4>` + tb(['', '名稱', '達成條件', '什麼時候給', '代號'], L.map(a => [`<img loading="lazy" src="../steam/icons/${a.id}.png" width="56" height="56" alt="${a.tw}的圖示">`,
  `<b>${a.tw}</b>${a.hide ? ' <span class="tag dun">防劇透</span>' : ''}<br><small>${C(a.tw)}<br>${esc(a.en)}</small>`, `${a.d}<br><small>${C(a.d)}<br>${esc(a.de)}</small>`, a.how + (a.stat ? `<br><small>可以顯示進度：${a.stat}</small>` : ''), `<code>${a.id}</code>`]), 'ach')).join('\n');
const html = `<!--STEAM--><section id="steam"><h2>Steam 上架準備<small>照著做的步驟，和要貼上的文案、圖、成就</small></h2>
  <p>規定是 2027-01-02 照 Steam 官方文件核對的。後台要登入才看得到，按鈕的實際名稱可能有一點出入，以後台為準。</p>
${require('./steam_steps.js')({ tb, copy, TAGS })}

  <h3 class="group" id="steam-text">商店頁文案<small>三種語言，按「複製」就能貼到 Steam 後台</small></h3>
  <p><b>簡短說明</b>：放在商店頁最上面。只能是純文字、不能換行，也不能寫「現已推出」這種跟時間有關的話。</p>
  ${copy('繁體中文', SHORT.tw, 1)}${copy('簡體中文', C(SHORT.tw))}${copy('English', SHORT.en, 1)}
  <p><b>關於這款遊戲</b>：方括號是 Steam 的排版標記，貼上去就會變成標題和清單。裡面不能放任何連結。</p>
  ${copy('繁體中文', ABOUT.tw, 1)}${copy('簡體中文', ABOUT.tw.split('\n').map(C).join('\n'))}${copy('English', ABOUT.en)}

  <h3 class="group" id="steam-info">商店頁要填的資料</h3>
  ${tb(['項目', '準備填什麼', '狀態'], [
    ['遊戲名稱', '雲來奇談／云来奇谈／Wonders of Yunlai', '好了'],
    ['類型', '動作、冒險、獨立製作', '好了'],
    ['標籤（至少 5 個，最多顯示 20 個）', TAGS.map(([e, t], i) => `${i < 5 ? '<b>' + t + '</b>' : t}（${e}）`).join('、') + '<br><small>粗體的前 5 個最重要，Steam 靠它們決定推薦給誰。實際名稱以後台的標籤精靈為準。</small>', '好了'],
    ['支援語言', '繁體中文、簡體中文、英文：介面和字幕都有，沒有語音', '好了'],
    ['功能', '單人、Steam 成就、Steam 雲端存檔、手把', '程式接好了，拿到 AppID 才能測'],
    ['手把', '左類比或十字鍵移動，A 攻擊、B 道具、X 衝刺、Y 釣魚、LB 紅泉水、RB 藍泉水、Start 選單', '接上手把，畫面上的提示會換成手把按鈕；還沒用實體手把從頭玩過'],
    ['系統需求', '草稿在<a href="#steam-s5">步驟 5</a>', '還沒在舊電腦實測'],
    ['價格、開發者名稱、客服信箱', '見<a href="#steam-s1">步驟 1</a>', '還沒定']
  ])}

  <h3 class="group" id="steam-ach">成就<small>${all.length} 個；圖示是用遊戲裡的圖做的草稿</small></h3>
  <p>條件全部能從現在的存檔判斷，所以舊存檔讀進來，已經做到的也會補發。破關後可以繼續玩，沒拿到的都能回頭補；只有兩個結局要用兩位主角各破關一次。標了「防劇透」的，Steam 會先藏起名稱和條件，等玩家解開或自己選擇要看才顯示。</p>
  ${ach}
  <p class="legend">Steam 的規定：圖示建議 256×256 的 PNG，沒拿到時的灰階版後台可以自動產生；新遊戲通過審核前最多 100 個成就；名稱、條件和圖示要適合所有年齡。</p>

  <h3 class="group" id="steam-pics">商店圖片、截圖和影片<small>圖片、截圖和預告片，三種語言都做好了（2027-01-01）</small></h3>
  <div class="grid wide">${[['tw/header.png','主要橫幅、收藏庫橫幅：月下騎雲'],['tw/main.png','大橫幅：迎戰魔君'],['tw/library.png','收藏庫封面'],['tw/vertical.png','直式橫幅'],['common/library_hero.png','收藏庫大圖（不能有字）'],['tw/small.png','小橫幅']].map(([p,t])=>`<figure style="margin:0"><a href="../steam/art/${p}"><img loading="lazy" src="../steam/art/${p}" alt="${t}" style="width:100%;max-height:420px;object-fit:contain"></a><figcaption class="legend">${t}</figcaption></figure>`).join('')}</div>
  <p class="legend">圖都在 steam/art/（tw、cn、en 各一套，common 是三種語言共用的），截圖在 steam/shots/。點圖看原尺寸。</p>
  ${tb(['項目', '大小', '要放什麼', '必要'], [
    ['主要橫幅（Header）', '920×430', '主角、logo。除了遊戲名稱不能有其他字', '必要'], ['小橫幅（Small）', '462×174', 'logo 幾乎填滿，縮到很小也要看得清楚', '必要'], ['大橫幅（Main）', '1232×706', '主角、魔王、logo', '必要'], ['直式橫幅（Vertical）', '748×896', '主角、logo，直的構圖', '必要'], ['商店頁背景', '1438×810', '雲來鎮夜景，調暗，不搶商店頁的字', '可以不放'],
    ['收藏庫封面', '600×900', '直式海報，要有 logo', '必要'], ['收藏庫橫幅', '920×430', '可以跟主要橫幅用同一張', '必要'], ['收藏庫大圖（Hero）', '3840×1240', '完全不能有字；重點放在中間 860×380 裡', '必要'], ['收藏庫 logo', '寬 1280 或高 720', '透明背景的 PNG，只有遊戲名稱', '必要'],
    ['桌面捷徑圖示', '256×256 或 512×512', '月亮、兩顆頭和祥雲那一款', '必要'], ['社群圖示', '184×184 JPG', '同上', '必要'],
    ['遊戲截圖', '至少 5 張，1920×1080 以上、16:9', '只能是真的遊戲畫面；至少 4 張標成適合所有年齡', '必要'], ['預告片', '最高 1920×1080，MP4（H.264）', '一開頭就是遊戲畫面', '必要']
  ], 'wd')}
  <div class="grid wide" style="margin-top:12px">
    <article class="card"><h3>拍好的 10 張截圖</h3><ol><li>雲來鎮廣場，白天，人來人往</li><li>集氣放出四朵飛雲，打一群妖怪</li><li>冰晶宮用寒冰珠凍出一條路</li><li>雷鼓獸戰，牠一頭撞上發光的雷樁</li><li>幻天魔君放大招</li><li>六鄉燈會的晚上，滿天天燈</li><li>在月牙湖釣到稀有魚</li><li>跟小雪球比滑冰</li><li>跟土地公說話，看得到對話頭像</li><li>大地圖，十個地區都亮了</li></ol></article>
    <article class="card"><h3>預告片內容（61 秒）</h3><ol><li>0～6 秒：直接從戰鬥開始，四朵飛雲、四條水龍、風火輪、雷令旗，每招一小節</li><li>6～12 秒：黑雲裡伸出一隻手，奪走鎮雲珠</li><li>12～25 秒：十個地區各 1.25 秒，照音樂的拍子切，左下角是地區名</li><li>25～38 秒：四隻魔王，火鴉王、霜狼、雷鼓獸、幻天魔君，每隻 3.3 秒，字幕寫怎麼打</li><li>38～48 秒：釣魚、摸小狗、滑冰、逛小鎮</li><li>48～61 秒：六鄉燈會的花燈一盞盞亮，標題淡入</li></ol></article>
  </div>

  <h3 class="group" id="steam-survey">內容問卷草稿<small>送審前一定要填，填的內容要照實</small></h3>
  ${tb(['題目', '照遊戲現在的內容', '要注意'], [
    ['暴力', '卡通式的打妖怪，沒有血腥畫面，妖怪打倒後會冒煙消失', ''],
    ['恐怖', '荒墳坡和古墓有殭屍、骷髏、鬼火，畫風可愛', ''],
    ['賭博', '胡楊驛的「猜碗」要押 10 兩遊戲裡的錢，猜中拿回 20 兩；射箭館玩一局也要付錢。遊戲裡的錢不能用真錢買', '問卷問到模擬賭博時要照實寫'],
    ['酒', '客棧裡擺著酒罈當裝飾，主角不會喝', ''],
    ['內購、連線、聊天', '都沒有', ''],
    ['AI 產生的內容（開發時做的）', '有，要揭露。對話頭像和商店圖的人物、背景是用本機的繪圖模型產生，再挑選、修改；程式、像素圖、音樂、音效、文字和翻譯，是在 AI 工具協助下做的', '送出前要再逐項確認一次'],
    ['AI 產生的內容（遊戲進行中做的）', '沒有。遊戲執行時不會用到 AI', '']
  ], 'wd')}

  <p class="legend">規格出處（Steam 官方文件）：${[['商店圖片', 'store/assets/standard'], ['收藏庫圖片', 'store/assets/libraryassets'], ['圖示', 'store/assets/community'], ['圖片規則', 'store/assets/rules'], ['文字說明', 'store/page/description'], ['標籤', 'store/tags'], ['預告片', 'store/trailer'], ['成就', 'features/achievements/ach_guide'], ['雲端存檔', 'features/cloud'], ['內容問卷', 'gettingstarted/contentsurvey'], ['註冊', 'gettingstarted/onboarding'], ['費用', 'gettingstarted/appfee'], ['即將推出', 'store/coming_soon'], ['發行流程', 'store/releasing']].map(([n, u]) => `<a href="https://partner.steamgames.com/doc/${u}">${n}</a>`).join('、')}</p>
  <script>document.getElementById('steam').addEventListener('click', e => { const b = e.target.closest('[data-copy]'); if (!b) return; const t = b.nextElementSibling, ok = () => { b.textContent = '複製好了'; setTimeout(() => { b.textContent = '複製'; }, 1500); }, pick = () => { const r = document.createRange(); r.selectNodeContents(t); const g = getSelection(); g.removeAllRanges(); g.addRange(r); if (document.execCommand('copy')) ok(); }; navigator.clipboard ? navigator.clipboard.writeText(t.textContent).then(ok, pick) : pick(); });</script>
</section><!--/STEAM-->`;
if (!s.includes('<!--STEAM-->')) {
  const put = (a, b) => { if (s.split(a).length !== 2) throw new Error('設定集找不到唯一的位置：' + a); s = s.replace(a, () => b); };
  put('  <section id="secret">', '  <!--STEAM--><!--/STEAM-->\n  <section id="secret">'); put('<a href="#secret">', '<a href="#steam">Steam 上架準備</a><a class="r" href="#steam-text">商店頁文案</a><a class="r" href="#steam-ach">成就</a><a class="r" href="#steam-todo">還要做的事</a><a href="#secret">');
  put('</style>\n</head>', `  #steam h4 { margin:16px 0 6px; font-size:15px; color:#d9d2f2; } #steam h4 small { color:var(--dim); font-weight:normal; margin-left:8px; } #steam a { color:var(--gold); } #steam h3.group { scroll-margin-top:104px; } #steam ol { font-size:14px; color:#d6d0ea; margin:6px 0 0; padding-left:24px; } #steam .todo li { margin:5px 0; }
  .stw { overflow-x:auto; } table.t.st td:first-child { color:var(--gold); width:11em; } table.t.st td small { color:var(--dim); } table.t.st td:last-child { width:13em; color:var(--dim); } table.t.st.wd td:nth-child(2) { min-width:9em; } table.t.st.ach { min-width:760px; } table.t.st.ach td:first-child { width:76px; } table.t.st.ach td:nth-child(2) { width:14em; } table.t.st.ach td:nth-child(4) { width:13em; color:var(--dim); } table.t.st.ach img { image-rendering:auto; }
  .cp { background:var(--card); border:1px solid var(--line); border-radius:10px; margin:8px 0; padding:8px 14px; } .cp summary { cursor:pointer; color:var(--gold); } .cp summary small { color:var(--dim); margin-left:10px; } .cp pre { white-space:pre-wrap; overflow-wrap:anywhere; font:14px/1.7 "Noto Sans TC","Microsoft JhengHei",sans-serif; margin:8px 0 4px; } .cp .mb { float:right; margin:6px 0 6px 12px; }
</style>\n</head>`);
}
s = s.replace(/<!--STEAM-->[\s\S]*?<!--\/STEAM-->/, () => html); fs.writeFileSync(F, s); console.log('寫好 Steam 一節：成就', all.length, '個、標籤', TAGS.length, '個、簡短說明', SHORT.tw.length + '／' + SHORT.en.length, '字元');
