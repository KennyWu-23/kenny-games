// steam_steps.js：設定集「Steam 上架步驟」的內容，由 steam_docs.js 放進去。規定是 2027-01-02 讀 Steamworks 官方文件核對的；後台要登入才看得到，按鈕的實際名稱可能有一點出入
module.exports = ({ tb, copy, TAGS }) => {
  const doc = (t, p) => `<a href="https://partner.steamgames.com/doc/${p}?l=tchinese">${t}</a>`;
  const step = (n, t, small, body, open) => `<details class="cp md"${open ? ' open' : ''} id="steam-s${n}"><summary>${n}. ${t}<small>${small}</small></summary>${body}</details>`;
  const ol = L => `<ol>${L.map(x => `<li>${x}</li>`).join('')}</ol>`, F = ['欄位', '填什麼', '注意'];
  const AI = {
    tw: '對話頭像和部分商店圖，是用開發者自己電腦上的 AI 繪圖模型產生，再挑選、修改成符合遊戲的像素風格。程式、像素圖、音樂、音效、文字和翻譯，是在 AI 工具協助下製作，並由開發者確認。遊戲執行時不會產生任何 AI 內容。',
    cn: '对话头像和部分商店图，是用开发者自己电脑上的 AI 绘图模型生成，再挑选、修改成符合游戏的像素风格。程序、像素图、音乐、音效、文字和翻译，是在 AI 工具协助下制作，并由开发者确认。游戏运行时不会生成任何 AI 内容。',
    en: "The dialogue portraits and some of the store artwork were generated with an AI image model running on the developer's own computer, then selected and edited to match the game's pixel style. The code, pixel art, music, sound effects, writing and translations were made with the help of AI tools and checked by the developer. No AI content is generated while the game is running."
  };
  return `
  <h3 class="group" id="steam-todo">上架步驟<small>照順序做；最快大約一個月，穩一點抓兩個月</small></h3>
  <p>時間卡在三個地方：身分和稅務審核（最久 30 天）、付款後要等 21 天才能發行、「即將推出」頁面至少要公開兩個星期。這三段可以重疊，所以<b>先註冊、先付款</b>最省時間。</p>
  ${step(1, '先決定和準備好', '註冊前', tb(['項目', '要準備什麼', '說明'], [
    ['法定英文姓名', '跟護照、銀行帳戶一模一樣的英文姓名', '之後每一張表都用這個名字，差一個字都可能退件'],
    ['收款銀行帳戶', '自己名下、能收美金電匯的外幣帳戶：帳號、銀行英文名稱和地址、SWIFT 代碼', '戶名要跟註冊的姓名相同；先跟銀行確認英文戶名怎麼寫'],
    ['身分證件', '護照最單純（有英文姓名）；可能要拍本人手持證件的照片', '照片要清楚，證件四個角都要拍到，不能戴帽子'],
    ['稅籍號碼', '身分證字號', '填美國稅務表格 W-8BEN 時用'],
    ['Steam 帳號', '建議另外開一個專門管理遊戲的帳號，開啟手機驗證', '付款的帳號會跟這款遊戲綁在一起'],
    ['開發者名稱', '商店頁上公開的名字，可以用工作室名稱', '跟法定姓名是兩回事，玩家看到的是這個'],
    ['客服信箱', '新開一個專用信箱', '會公開，不要用私人或公司信箱'],
    ['價格', '建議 US$8.99（同類遊戲的中間價）', '上市後 30 天內不能改，上市折扣要先想好'],
    ['網頁版怎麼辦', '建議上架前改成試玩版', '完整版還能免費玩，會影響銷售']
  ], 'wd'), 1)}
  ${step(2, '註冊 Steamworks、付 100 美元', '你本人做，大約 1 小時；審核最久 30 天', ol([
    '用準備好的 Steam 帳號登入 <a href="https://partner.steamgames.com/steamdirect?l=tchinese">Steam Direct</a>，開始註冊。', '線上簽兩份文件：保密協議、Steam 發行協議。', '照下面的表填公司、付款、銀行和稅務資料。', '付上架費 US$100（不能用 Steam 錢包），付款日開始算 21 天。', '等身分和稅務審核，過程中可能寄信要你補文件，記得看信箱。'
  ]) + tb(F, [
    ['公司類型', '獨資經營者（Sole Proprietorship）', '沒有開公司的個人選這個'],
    ['公司法定英文名稱', '你的法定英文姓名', '不要填工作室名稱、暱稱，也不要填中文'],
    ['地址', '英文地址，跟證件或帳單一致', '中華郵政網站可以查英文地址'],
    ['銀行資料', '戶名、帳號、銀行名稱和地址、SWIFT 代碼', '戶名要跟上面的英文姓名完全相同'],
    ['稅務問卷：是美國人嗎', '否，會帶到 W-8BEN 表格', '用個人身分，不是公司的 W-8BEN-E'],
    ['稅籍國家', 'Taiwan', ''],
    ['外國稅籍號碼（Foreign TIN）', '身分證字號', '沒有美國稅號就不用填美國那一格'],
    ['租稅協定優惠', '沒有', '台灣和美國還沒有租稅協定，賣給美國玩家的分潤會預扣 30% 稅，賣到其他國家的不扣這一筆'],
    ['電子簽名', '法定英文姓名', '跟前面一模一樣']
  ], 'wd') + `<p class="legend">US$100 不能退，遊戲賣到 US$1,000 之後會還給你。單月達 US$100 才會匯款。出處：${doc('註冊', 'gettingstarted/onboarding')}、${doc('上架費', 'gettingstarted/appfee')}、${doc('稅務', 'finance/taxfaq')}、${doc('付款', 'finance/payments_salesreporting')}</p>`)}
  ${step(3, '建立遊戲，拿到 AppID', '10 分鐘', ol([
    '在 Steamworks 首頁按「建立新應用程式（Create New App）」，類型選「遊戲」，名稱先填英文 <code>Wonders of Yunlai</code>。', '記下兩個號碼：<b>AppID</b>（遊戲的編號）和 <b>Depot ID</b>（放檔案的編號，通常是 AppID 加 1）。', '在「一般應用程式設定」加上其他語言的遊戲名稱：繁體中文「雲來奇談」、簡體中文「云来奇谈」。', '把兩個號碼填進 <code>pc/steam.json</code> 和 <code>pc/steam/app_build.vdf</code>，重新打包。成就和雲端存檔從這一步開始才能測。'
  ]) + '<p class="legend">號碼不是密碼，可以公開。Steam 的登入密碼不要給任何人，也不要寫進任何檔案。遊戲名稱通過審核後就不能自己改。</p>')}
  ${step(4, '填內容問卷', '30 分鐘；沒填完，商店頁和遊戲都不能送審', `<p>分三部分，照<a href="#steam-survey">下面的「內容問卷草稿」</a>填。最容易漏的兩題：</p>` + tb(F, [
    ['模擬賭博', '有：「猜碗」押遊戲裡的錢；不能用真錢買，也不能換成真錢', '不要選沒有，被查到會退件'],
    ['生成式 AI：預先產生', '有，貼下面的說明', '會公開顯示在商店頁'],
    ['生成式 AI：遊戲中即時產生', '沒有', ''],
    ['成人內容', '沒有', ''],
    ['現有的年齡分級', '都不填', '沒有送審過就不要填；德國等地的分級，Steam 會用問卷自動產生']
  ], 'wd') + copy('AI 說明：English', AI.en, 1) + copy('AI 說明：繁體中文', AI.tw) + copy('AI 說明：簡體中文', AI.cn))}
  ${step(5, '填商店頁', '半天；英文一定要填，再用右上角的語言選單切到繁中、簡中', `<h4>基本資訊（Basic Info）</h4>` + tb(F, [
    ['遊戲名稱', 'Wonders of Yunlai', '繁中、簡中在步驟 3 設定'],
    ['開發者、發行商', '兩格都填你的開發者名稱', '自己發行，所以一樣'],
    ['官方網站、社群連結', '沒有就空著', ''],
    ['客服聯絡方式', '專用客服信箱', '會公開'],
    ['支援語言', '英文、繁體中文、簡體中文：勾「介面」和「字幕」，不要勾「完整語音」', '遊戲沒有語音'],
    ['類型', '動作、冒險、獨立製作', ''],
    ['標籤', TAGS.slice(0, 5).map(t => t[1]).join('、') + ' 排前五個，其他照<a href="#steam-info">下面的清單</a>', '至少 5 個，最多顯示 20 個'],
    ['支援功能', '單人、Steam 成就、Steam 雲端', '三樣都要真的能用，審核會測'],
    ['控制器', '支援 Xbox 手把；先不要選「完整支援」', '用實體手把從頭玩過，再改成完整支援'],
    ['反作弊、外部帳號', '沒有', ''],
    ['無障礙功能', '可調音量（音樂和音效分開）、按鍵可以改、可以只用鍵盤玩', '只勾真的有的'],
    ['發行日期', '先設一個至少六週後的平日，對外顯示選「即將推出」或季度', '離設定的日期不到兩週，就不能自己改了'],
    ['法律聲明', '<code>© 2026–2027 你的開發者名稱</code>', '']
  ], 'wd') + `<h4>系統需求（Windows）</h4>` + tb(['欄位', '最低配備', '建議配備'], [
    ['64 位元', '需要 64 位元處理器和作業系統', '同左'], ['作業系統', 'Windows 10 64-bit', 'Windows 11 64-bit'], ['處理器', 'Intel Core i3 (8th gen) or equivalent', 'Intel Core i5 (8th gen) or equivalent'], ['記憶體', '8 GB RAM', '8 GB RAM'], ['顯示卡', 'Intel UHD Graphics 620 or equivalent', 'Any dedicated graphics card'], ['DirectX', 'Version 11', 'Version 11'], ['儲存空間', '500 MB available space', '500 MB available space']
  ], 'wd') + `<p class="legend"><b>這張表是保守估計，還沒在舊電腦上實測。</b>已經量過的：打包後 357 MB，記憶體最高用到 2.6 GB。送審前最好借一台舊筆電跑一次。</p>
    <h4>說明（Description）</h4><p>簡短說明、關於這款遊戲：三種語言都在<a href="#steam-text">下面的「商店頁文案」</a>，按「複製」貼上。</p>
    <h4>圖片和影片</h4>` + tb(['後台的位置', '用哪個檔案', '注意'], [
    ['形象宣傳圖（Header）', '<code>steam/art/語言/header.png</code>', '每種語言各放一張'], ['小宣傳圖（Small）', '<code>small.png</code>', '同上'], ['主宣傳圖（Main）', '<code>main.png</code>', '同上'], ['垂直宣傳圖（Vertical）', '<code>vertical.png</code>', '同上'],
    ['收藏庫宣傳圖', '<code>library.png</code>', '同上'], ['收藏庫形象圖', '<code>library_header.png</code>', '同上'], ['收藏庫標誌', '<code>library_logo.png</code>', '位置選「正中央」'], ['收藏庫主調圖', '<code>steam/art/common/library_hero.png</code>', '三種語言共用'],
    ['頁面背景', '<code>common/page_background.png</code>', '可以不放'], ['社群圖示', '<code>common/community_icon.jpg</code>', ''], ['捷徑圖示', '<code>common/shortcut_icon.png</code>', ''],
    ['螢幕擷圖', '<code>steam/shots/語言/</code> 的 10 張', '每張都勾「適合所有年齡」'], ['預告片', '<code>steam/trailer/trailer_en.mp4</code> 當基本影片，繁中、簡中在進階設定指定語言', '影片要等 Steam 轉檔，早點上傳']
  ], 'wd'))}
  ${step(6, '設定價格', '10 分鐘；審核 1～2 個工作天', ol([
    '在遊戲首頁按「調整定價」，底價選 US$8.99，其他幣別先用 Steam 建議的數字。', '特別看一下台幣和人民幣，覺得太高就自己往下調。每個幣別都要有價格，空著的地區會買不到。', '要做上市折扣就現在設定，建議 10%。', '送出，通過後記得按「發佈」。'
  ]) + `<p class="legend">上市折扣結束後，30 天內不能再打折；上市後 30 天內也不能改價格。出處：${doc('定價', 'store/pricing')}</p>`)}
  ${step(7, '商店頁送審，公開「即將推出」', '審核 3～5 個工作天，至少提早 7 個工作天送', ol([
    '按「在商店中預覽變更」，三種語言都切換看一遍。', '在「發佈」分頁按發佈，把草稿送上去（這時候玩家還看不到）。', '回到遊戲首頁，商店頁清單全部打勾後，按「標記為待審查」。', '被退回不用緊張，照信裡的說明改完再送一次。', '通過後按「發佈為即將推出（Post as Coming Soon）」。這一刻起玩家看得到、可以加入願望清單，<b>至少要公開兩個星期</b>。'
  ]) + '<p>公開得越久，願望清單累積越多，上市那天 Steam 會寄信通知這些人，所以這段時間可以拉長，不用急著兩週就發行。</p>')}
  ${step(8, '設定 Steam 功能、上傳遊戲', '半天', `<h4>安裝和啟動</h4>` + tb(F, [
    ['安裝資料夾', '<code>Wonders of Yunlai</code>', ''], ['啟動選項：執行檔', '<code>WondersOfYunlai.exe</code>', ''], ['啟動選項：參數', '空著', ''], ['啟動選項：作業系統', 'Windows、64 位元', ''], ['Depot', '語言「所有語言」、作業系統 Windows', '三種語言都在同一份檔案裡'], ['基本語言', '英文、繁體中文、簡體中文', '玩家在 Steam 選哪個語言，遊戲第一次開就用哪個']
  ], 'wd') + `<h4>雲端存檔</h4>` + tb(F, [
    ['每位使用者的位元組配額', '<code>10485760</code>', '等於 10 MB，10 格存檔很夠用'], ['每位使用者的檔案數配額', '<code>20</code>', ''], ['根', '<code>WinAppDataRoaming</code>', ''], ['子目錄', '<code>WondersOfYunlai/saves</code>', '大小寫要一樣'], ['模式', '<code>*.json</code>', ''], ['作業系統限制', 'Windows', ''], ['遞迴', '不用勾', ''], ['啟用雲端支援（限開發者）', '測試時勾，<b>送審前一定要取消</b>', '忘了取消是常見的退件原因']
  ], 'wd') + `<h4>成就</h4>` + ol([
    '進「統計與成就 → 成就」，打開「Bulk Import/Export」分頁。', '把 <code>steam/upload/</code> 裡的兩個 <code>.csv</code> 和全部 <code>.png</code> 一起拖進去（拿到 AppID 後要重新產生，檔名才會帶上編號）。', '勾「Automatically generate unachieved icons」，灰階圖示會自動做好。', '檢查沒有錯誤，按「Save imported data」。36 個成就的名稱、條件、三種語言和圖示就一次填完。進度條空著，遊戲目前沒有送進度。'
  ]) + `<h4>上傳檔案</h4>` + ol([
    '在 Steamworks 下載 SDK，解壓縮。上傳工具在 <code>tools\\ContentBuilder\\builder\\steamcmd.exe</code>。', '打開命令列，執行下面這行（帳號換成你的，路徑換成實際位置），密碼和手機驗證碼由你自己輸入。', '上傳完到「SteamPipe → 組建」，把新的組建設成 <b>default</b> 分支。', '到「發佈」頁，把步驟 8 的所有設定發佈出去。沒按這個，設定都不會生效。'
  ]) + copy('上傳指令', 'steamcmd.exe +login 你的帳號 +run_app_build "C:\\Users\\user\\Documents\\GitHub\\kenny-games\\wonders-of-yunlai\\pc\\steam\\app_build.vdf" +quit') + `<p class="legend">出處：${doc('上傳', 'sdk/uploading')}、${doc('雲端', 'features/cloud')}、${doc('成就', 'features/achievements/ach_guide')}</p>`)}
  ${step(9, '從 Steam 下載來測，再送審遊戲', '測試半天；審核大約 1～5 天', ol([
    '用你的帳號在 Steam 收藏庫下載，按「開始遊戲」，至少玩 5 分鐘。', '檢查：三種語言、全螢幕、手把、解開一個成就、Shift＋Tab 叫出 Steam 介面。', '存檔後換一台電腦登入，看進度有沒有跟過去。', '最好在沒裝過遊戲的電腦上也裝一次。', '取消「限開發者」的雲端設定，再發佈一次。', '遊戲首頁的組建清單打勾，按「標記為待審查」。商店頁要先送，遊戲才能送。'
  ]) + `<p class="legend">常見的退件原因：沒設成 default 分支、設定忘了發佈、商店頁寫的功能遊戲裡沒有、少了啟動選項。出處：${doc('遊戲審核', 'store/review_process/build')}</p>`)}
  ${step(10, '發行', '通過後不會自己上架，要自己按', ol([
    '確認四件事：兩份清單都通過、付款滿 21 天、「即將推出」滿兩週、價格已發佈。', '選平日、自己有空盯著的時間。', '按綠色的「發行應用程式」，照畫面確認，馬上就開賣。', '當天用另一個帳號看商店頁、試著購買和下載。', '第一週每天看討論區和評論。要修東西就重新打包、上傳、設成 default，不用再審核。'
  ]) + `<p class="legend">出處：${doc('發行流程', 'store/releasing')}、${doc('即將推出', 'store/coming_soon')}、${doc('發行日期', 'store/release_dates')}</p>`)}`;
};
