// lang.js：現在用哪個語言（要最先載入）。繁中直接用 src/ 的程式；簡中、英文換成 lang/cn、lang/en 裡同名的檔案（由 tools/i18n/i18n.js 產生）
//   選過的語言記在瀏覽器裡（yunlai_lang）；網址加 ?lang=tw／cn／en 可以直接指定（不會記下來）。第一次來（沒有設定、沒有存檔）照瀏覽器的語言
(function () {
  'use strict';
  var NAMES = { tw: '繁體中文', cn: '简体中文', en: 'English' }, FILES = { logo: 1, maps: 1, paint: 1, towns: 1, towns2: 1, townfix: 1, world: 1, quests: 1, games: 1, foes: 1, folk: 1, folk2: 1, folk3: 1, game: 1 };
  var q = new URLSearchParams(location.search), id = q.get('lang'), fresh = true, n = 0, KEY = 'yunlai_lang';
  try {
    if (!NAMES[id]) id = localStorage.getItem(KEY);
    for (var i = 0; i < localStorage.length; i++) if (/^(yunlai_|kenny_games_adventure_slot)/.test(localStorage.key(i))) fresh = false; // 玩過的人沒選過語言，就維持繁中
  } catch (e) { fresh = false; }
  q.forEach(function () { n++; });
  if (!NAMES[id]) { var b = (navigator.language || '').toLowerCase(); id = !fresh || n || /^zh-(tw|hk|mo|hant)/.test(b) ? 'tw' : /^zh/.test(b) ? 'cn' : 'en'; if (fresh && !n) keep(id); }
  function keep(v) { try { localStorage.setItem(KEY, v); } catch (e) { /* 不能存也沒關係 */ } }
  window.LANG = {
    id: id, NAMES: NAMES, IDS: Object.keys(NAMES),
    load: function (list, base) { list.split(' ').forEach(function (f) { document.write('<script src="' + (base || '') + (id !== 'tw' && FILES[f] ? 'lang/' + id + '/' : 'src/') + f + '.js"><\/script>'); }); }, // 照順序載入
    go: function (to) { keep(to); var u = new URL(location.href); u.searchParams.delete('lang'); if (u.href === location.href) location.reload(); else location.replace(u.href); } // 重開遊戲（設定已經先存好）
  };
  document.documentElement.lang = { tw: 'zh-Hant', cn: 'zh-Hans', en: 'en' }[id]; document.title = { tw: '雲來奇談', cn: '云来奇谈', en: 'Wonders of Yunlai' }[id];
})();
