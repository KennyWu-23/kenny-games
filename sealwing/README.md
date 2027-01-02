# 封翼之詩 Sealwing

改編自童年回憶《封印物語》（Seal，2000）的 HD-2D 網頁 RPG，自己玩的作品。主線照原作，台詞、圖和音樂都重新做。

目前進度：**序章九段**（巴宜的巢穴到皇宮的書房）和**第一章五十五段**（第十～六十四段）：西倫森林、市民團、跳崖、阿德修道院、馬達里、黑騎士、首都的晚上、皇宮政變、密道、地下水道、公主的決定、道別、賽比斯、第五個人、空的水晶、樹林裡的魔女、隱藏的預言、石壁上的字、首都淪陷、修米絲的加冕典禮、一半的預言、馬克斯的家、雷物克樹林的賢人、西卡拉、聖塔、水晶裡的夢、卡莉蓮恩、塔燒掉的晚上、菲奧林、藍眼要塞、奇萊之劍、埃思德倫的神殿、起火的羅德索移、堤利安、最後的預言。做到原作影片 19 結束的地方；每段演什麼見 `docs/story.md`。

## 怎麼玩

點兩下 `game/index.html`，不用架伺服器。只想看角色、動作、台詞、音樂，開 `docs/game_guide.html`（設定集）就好。標題畫面按任意鍵開始，音樂也是這時候才會響（瀏覽器的規定）。網址後面加 `#2`～`#96` 可以直接從那一段開始，`#22.3` 這種寫法是第二十二段的第三小段（等級、錢、道具會補到差不多的程度）。每一段開始時會自動存檔，下次開啟時接著玩；標題畫面可以選從頭開始。

| 按鍵 | 作用 |
|---|---|
| 方向鍵／WASD | 走動 |
| Shift | 按住慢走（平常移動就是跑，跟原作一樣） |
| Z／Enter／空白鍵／滑鼠點擊 | 調查、下一句 |
| 按住 X | 演出和對話快轉 |
| C | 狀態、道具、裝備 |
| 戰鬥：↑↓、Z、X | 選指令或目標、決定、返回（最外層按 X＝先等等，讓條繼續跑） |
| 戰鬥：Tab | 兩個人都滿了時換人；選單和敵人也可以用滑鼠點 |
| 1 | 開關景深和光暈 |
| 2 | 切換新舊畫面（比較用） |
| M | 音樂開關 |
| H | 隱藏說明 |

## 怎麼改

```bash
npm install
npm run build                       # game/src → game/app.js、game/music/（一首一個檔）和 docs/guide.js
bash tools/shot.sh '[{"wait":1500},{"shot":"a"}]'   # 用真的 Chrome 截圖、測按鍵；{"go":"台詞"} 會一直按 Z 到那句出現
bash tools/clip.sh '[{"name":"a","map":"forest","x":0.5,"z":-2.3,"who":[3],"box":[900,600,40],"keys":[["slow r",1.4],["l",0.9]]}]'   # 錄人物走、跑的動圖；接著 tools/clip.py a 合成、tools/clip_page.py 排成一頁
```

- 角色圖集：`tools/art/actors.py`（三面底圖 → 站姿、24 格走路、24 格跑步，四個方向；一格 96×152）。人物大小照原作量的：站著約佔畫面高 13%（`actor.js` 的 `APX`），頭縮成底圖的 0.8 倍（`HEADK`）；走路、跑步時重心左右移、肩膀跟著手轉，頭接在脖子上跟身體一起動、但只移胸口的六成而且不歪（不然會搖頭晃腦）、頭髮慢半拍（`SWAY`，照雲來奇談的寫法）；跑步時上半身往前傾（`LEAN`，四個方向都有；正面、背面用 `bow` 壓短上半身），手擺的大小是 `ARMS`、側面往前擺時前臂往上抬的角度是 `FORE`；起步的半步由 `actor.js` 的 `tilt()` 慢慢傾過去。動作是照原作實機影片逐格量的關鍵格，寫在 `KEYS`（八個關鍵格，中間用曲線補；踩地的腳由 `Gait` 固定在地面上；正面、背面用有前後深度的骨架擺，腳收到中線、手肘貼身；底圖的手偏長，每個人的 `armk` 是手臂縮短成幾倍）（每格的大腿、膝蓋、腳掌、手臂、手肘角度），四個方向和每個人共用；一輪前進多少在 `game/src/data.js` 的 `GAIT`、速度在 `RUN`／`STROLL`
- 角色底圖和站姿：在 `ai-draw/sw/st/`，用本機繪圖模型畫。`tools/art/pose.py` 用部位擺出姿勢草稿（多倫抱胸、派蒂亞叉腰……），`pose_job.py` 圖生圖畫自然，挑好的存成 `名字S.png`，再跑 `actors.py`
- 新角色：`tools/art/rough.py` 把已經通過的垂手底圖塗成新的頭髮、盔甲、披風當草稿，這樣比例和站位才會一樣；`pose_job.py` 畫細，再到 `actors.py` 的 `PEOPLE` 寫座標表。披風用 `cape`（正面）、`over`＋`flow`（側面，跑起來往後飄）
- 戰鬥小人：`tools/art/battle.py`（用走路圖的部位擺出揮刀、防禦、倒下等 44 格，一刀 7 格）。握刀的規則：刀跟前臂夾 60～80 度，不可以連成一直線（派蒂亞的短刀除外），程式會檢查
- 戰鬥本體 `game/src/battle.js`、數值（人物、敵人、特技、道具）`data.js`、戰場 `arena.js`
- 設定集 `docs/game_guide.html`：左邊目錄、一次一頁，網址 `#頁/項目`（例如 `#heroes/patia`、`#story/22`）。外殼和樣式在 html，內容由 `game/src/guide.js` 產生，圖、數值、台詞、音效都直接讀遊戲的檔案，`npm run build` 會一起更新。人物、居民、截圖說明、曲子、製作筆記的文字在 `guidedata.js`，劇本怎麼變成台詞在 `guidescript.js`；改完跑 `bash tools/guide.sh` 檢查。遊戲畫面（`docs/img/`）用 `uv run --no-project --with pillow python tools/guide_shots.py [段…]` 重拍，人物、地圖改了就跑一次
- 大地圖（世界骨架）：地點、道路、每段劇情在哪裡、跟原作不一樣的地方都在 `game/src/atlas.js`，設定集的畫法在 `atlasview.js`；做新地圖、加出口、寫路標、加新的一段都先改這裡，改完跑 `bash tools/atlas.sh [段號…]`（檢查名字和編號沒有疊到、每段的路走得通）
- 改了戶外地圖、出口、寶箱、巡邏路線以後跑 `bash tools/links.sh [地圖代號…]`：從每個入口出發，確認出口和寶箱都走得到、落點不會卡住。野外路上會追人的騎士用 `g.guard(…, { road: () => 第一句話 })`，不管演到哪一段都能碰到；後面的人和機關要記得看 `g.era`，玩家可能提早走到
- 不是站著走路的姿勢（倒地、坐起、跪、護住人、皇宮三人）：都用 `tools/art/redo.py` 畫，把三面圖拆成部位、照關節位置擺草稿，再用本機繪圖模型畫細（`rough 名字` 擺草稿、`draw 名字 強度 種子` 畫一張、`slash` 產 `alus_slash.png`、`tone` 產迪斯伯特的底圖）；挑好的圖寫在 `down.py`（倒地、坐起、護住人、教徒 → `down.png`、`cult.png`）、`poses.py`、`court.py` 的 `CELLS`，再各跑一次縮成遊戲用的圖。多倫扶著額頭：`tools/art/ache.py`。白髮女子長裙遮住腿，走路圖另外做：`tools/art/lady.py`（裙襬和長髮左右擺，沒有跑步；一輪走多遠寫在 `main.js` 的 `g.la.glide`）。劈牆的圖一格 144 寬、三格。遊戲裡用 `Still`（actor.js）放
- 阿路思背對鏡頭劈牆：`python tools/art/redo.py slash`，24 格直接用部位擺（關節表 `SK`），不經過繪圖模型，中間的格子才接得順；劍用手和劍尖兩個點定位，劍尖走直線才像劈下去，用角度補會變成繞圈
- 對話頭像和表情：`tools/art/faces.py`（底圖＋只換臉的表情差分）
- 地圖：`game/src/cave.js` 是寶箱那間，也放各張地圖共用的零件（地面、樹幹牆、火把、光柱、箱子……）；`hall.js` 是空地、`bridge.js` 是吊橋（木板會跟著人的重量沉、會掉一片；`snap(true)`＝斷掉）、`lair.js` 是教徒躲的地方（`burn(true)`＝爆炸以後，牆上會多一個缺口）、`deep.js` 是往裡面的死路、`nest.js` 是牆縫裡結蜘蛛網的彎路（有上下坡，鏡頭高度跟著 `lift` 走）、`stele.js` 是石碑（刻字是程式畫的，分六段；`light(段, 唸到哪, 多亮)`＝刻痕亮起來）、`fork.js` 是白髮女子出現的岔路、`warren.js` 是缺口後面的長彎道（右邊盡頭 `SEAM` 是會被劈開的牆；`crack(true)`＝劈開，外面的日光照進來）、`meadow.js` 是洞穴外面（第一張戶外地圖：山壁和洞口是立體的，草是一叢叢會隨風擺的小紙片，`TREES` 是樹的位置）、`study.js` 是皇宮的書房（第一張室內地圖；`dim(k)`＝燭火被風壓低）。每張地圖回傳自己的場景、地面高低 `height`、能不能走 `walkable`、鏡頭範圍 `view`，劇本裡用 `g.enter(地圖)` 切換；走到哪裡算離開由 `g.play(…, { leave })` 決定
- 第一章的地圖（`MAPS` 登記標題、音樂、出口、居民、怪物，走動和換地圖都由 `world.js` 處理）：`forest.js` 西倫森林、`camp.js` 據點外圍、`hold.js` 據點裡面、`brink.js` 懸崖和河邊、`abbey.js` 阿德修道院和西倫平原、`town.js` 馬達里（居民台詞在 `townfolk.js`）、`road.js` 首都西郊、`city.js` 首都。共用蓋法：戶外 `wild.js`、房間 `room.js`、房子外觀 `house.js`。新增出入口時，落點不能落在對面那扇門的觸發範圍裡，不然會一直被吸回去
- 第二十一段以後的地圖：`palace.js` 皇宮和密道、`under.js` 後街和地下水道、`outer.js` 地下村和修道院後面、`capital.js` 白天的首都、`sebis.js` 賽比斯和波移富士山、`peak.js` 山頂、水晶洞、吉普賽人的營地、`moor.js` 荒野、藍眼要塞、樹根洞穴、`siege.js` 城牆平台、雲海上的山崖、火之房，還有首都被攻擊時的火、煙和碎石、`max.js` 馬克斯的家、雷物克樹林和賢人的山坡、`sikara.js` 西卡拉、牧場、果樹園和村子裡的店、`spire.js` 西光聖塔（同一張地圖兩種樣子用 `form`，換的時候會重蓋）。居民台詞在 `capfolk.js`、`sebfolk.js`、`gypsy.js`、`moorfolk.js`、`siegefolk.js`（首都淪陷那天和之後、火之神）、`maxfolk.js`、`sikafolk.js`、`spirefolk.js`；塔裡的石板和書在 `spiredata.js`。地圖的代號不可以重複，後面的會蓋掉前面的（重複時瀏覽器的主控台會寫出來）
- 全遊戲共用的質感 `look.js`（看太陽和霧的顏色自動判斷白天、黃昏、晚上、室內、洞穴；地圖寫 `look: {…}` 可以改），接地的暗部、雲影、調色在 `post.js`
- 人物站進場景裡的處理（只管 `assets/hd/` 兩倍細的人：多倫、派蒂亞、阿路思、克蕾亞）：十個開關都在 `steps.js`，改成 false 再建置就單獨退回。鞋底和人形影子 `shade.js`（每格腳的位置 `feet.js`，由 `tools/art/feet.py` 產；改了站姿要重跑）、清晰度 `crisp.js`、跟場景光同色 `tone.js`、側面四塊明暗 `facet.js`、俯視透視和前後重疊 `depth.js`、呼吸和鎧甲 `life.js`
- 翻書的畫面 `book.js`（`g.book([{ img, text }])`）
- 商店、狀態畫面 `menu.js`，選項 `ask.js`，躲守衛 `watch.js`
- 第五十三段以後的地圖：`fort.js` 藍眼要塞裡面、`esder.js` 羅德索移、往埃思德倫的路、神殿和地底；機關的說明在 `fortfolk.js`、`esderfolk.js`。蓋房間（`room.js`）時，兩間上下相連要疊一點點（例：大廳從 -3 開始，小房間就蓋到 -2.5），不然門口正中間會有一條線走不過去。改完一定要跑 `links.sh`
- 可選的劇情：`stone.js` 水之原石（第六十三段以後拿到，放進吳利特泉）
- 劇本：`game/src/scene1.js`～`scene96.js`（一行一步，`say` 說話、`walk` 走路、`look` 移鏡頭）；演出工具在 `director.js`（`view.gray`＝褪成黑白、時間停住；`fade(1, 秒, 顏色)`＝蓋住畫面，不給顏色就是黑的；`crane(高度, 秒)`＝鏡頭往上抬、變成抬頭看；`g.quake()`＝洞穴搖一下、`g.tremor`＝走動時每隔一陣子輕輕搖）、翅膀和羽毛在 `plume.js`、往上捲的字（整首預言、片尾）在 `roll.js`、爆炸和光點等特效在 `fx.js`、對話泡泡在 `dialog.js`
- 貼圖和擺設：洞穴 `tools/art/props.py`、戶外 `tools/art/outdoor.py`（草地、山壁、樹、灌木、大岩石）、室內 `tools/art/indoor.py`（大理石、灰泥、書櫃、掛毯、花台、書）
- 怪物：`tools/art/beast.py [名字…]`（部位和角度寫在 `beasts.py`）。一格 176×128、一排 8 格、六排＝待命、走動、準備出手、出手、被打中、倒下；動作表在 `data.js` 的 `ACTS`，遊戲和設定集共用。改完把每一排放大看：關節不能反折、倒下要貼著地面
- 一格一格的劇情動畫：`tools/art/moves.py`（踩空、撲過去護住、抓手、指路 → `slip.png`、`shield.png`、`hand_a.png`、`hand_b.png`、`point.png`）；第二十一段以後的擺設 `castle.py`；貝加路思的長袍 `robe.py`；馬車 `coach.py`；克蕾亞背影的頭髮 `mane.py`
- 居民：`tools/art/people.py` → `folk.png`；火之神和奧本夏瑪拔劍 `fire.py`；躺下、跪著的姿勢 `poses.py`；森林貼圖和路標 `forest.py`；石像 `angel.py`
- 音樂：`tools/music/chapter5.py` 羅德索移、埃思德倫、起火的戰場、兄妹道別、`chapter4.py` 西卡拉、聖塔、水晶裡的夢、塔的頭目戰、`chapter3.py` 首都淪陷、雲海、火之房、試煉、`chapter2.py` 賽比斯、吳利特泉、吉普賽人的營地、夜逃和佩莉亞戰、`scene10.py` 森林和市民團、`chapter1.py` 夜半的黑影、修道院、馬達里、教會、首都；`cave.py` 洞穴、`battle.py` 戰鬥和勝利、`scene3.py` 教徒唸咒和爆炸以後、`scene5.py` 唸石碑和唸完的談話、`scene7.py` 洞穴快塌和往出口跑（MIDI → FluidSynth → 無縫循環）
- 劇情骨架 `docs/story.md`、戰鬥規則 `docs/battle.md`
