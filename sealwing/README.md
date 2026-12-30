# 封翼之詩 Sealwing

改編自童年回憶《封印物語》（Seal，2000）的 HD-2D 網頁 RPG，自己玩的作品。主線照原作，台詞、圖和音樂都重新做。

目前進度：**序章第一段「寶箱相遇」**、**第二段「空地會合」**（騎士團和阿路思第一次出場）、**第三段「吊橋、自爆、倖存」**（教徒、時間停住、光點）、**第四段「橋斷了」**（兩組人前後腳錯過，各自走進牆縫）、**第五段「石碑」**（派蒂亞唸出整面預言詩，多倫頭痛）、**第六段「白髮女子」**（阿路思在岔路遇到不說話的女子，她指著一面牆說要往這邊走）、**第七段「牆破了」**（洞穴快塌了，阿路思一劍劈開那面牆，多倫、派蒂亞稍後也從破口出去）、**第八段「洞穴外面」**（女子對阿路思說「就是你」然後消失；多倫和派蒂亞分不開，一起上路）＋**集氣條戰鬥**（箱子裡的大巴宜，還有通道上走動的小巴宜）。

## 怎麼玩

點兩下 `game/index.html`，不用架伺服器。只想看角色、動作、台詞、音樂，開 `docs/game_guide.html`（設定集）就好。標題畫面按任意鍵開始，音樂也是這時候才會響（瀏覽器的規定）。網址後面加 `#2`～`#8` 可以直接從第二～八段開始。

| 按鍵 | 作用 |
|---|---|
| 方向鍵／WASD | 走動 |
| Shift | 按住慢走（平常移動就是跑，跟原作一樣） |
| Z／Enter／空白鍵／滑鼠點擊 | 調查、下一句 |
| 按住 X | 演出和對話快轉 |
| 戰鬥：↑↓、Z、X | 選指令或目標、決定、返回（最外層按 X＝先等等，讓條繼續跑） |
| 戰鬥：Tab | 兩個人都滿了時換人；選單和敵人也可以用滑鼠點 |
| 1 | 開關景深和光暈 |
| M | 音樂開關 |
| H | 隱藏說明 |

## 怎麼改

```bash
npm install
npm run build                       # game/src → game/app.js 和 docs/guide.js
bash tools/shot.sh '[{"wait":1500},{"shot":"a"}]'   # 用真的 Chrome 截圖、測按鍵；{"go":"台詞"} 會一直按 Z 到那句出現
```

- 角色圖集：`tools/art/actors.py`（三面底圖 → 站姿、24 格走路、24 格跑步，四個方向；一格 96×152）。動作是照原作實機影片逐格量的關鍵格，寫在 `KEYS`（八個關鍵格，中間用曲線補；踩地的腳由 `Gait` 固定在地面上；正面、背面用有前後深度的骨架擺，腳收到中線、手肘貼身；底圖的手偏長，每個人的 `armk` 是手臂縮短成幾倍）（每格的大腿、膝蓋、腳掌、手臂、手肘角度），四個方向和每個人共用；一輪前進多少在 `game/src/data.js` 的 `GAIT`、速度在 `RUN`／`STROLL`
- 角色底圖和站姿：在 `ai-draw/sw/st/`，用本機繪圖模型畫。`tools/art/pose.py` 用部位擺出姿勢草稿（多倫抱胸、派蒂亞叉腰……），`pose_job.py` 圖生圖畫自然，挑好的存成 `名字S.png`，再跑 `actors.py`
- 新角色：`tools/art/rough.py` 把已經通過的垂手底圖塗成新的頭髮、盔甲、披風當草稿，這樣比例和站位才會一樣；`pose_job.py` 畫細，再到 `actors.py` 的 `PEOPLE` 寫座標表。披風用 `cape`（正面）、`over`＋`flow`（側面，跑起來往後飄）
- 戰鬥小人：`tools/art/battle.py`（用走路圖的部位擺出揮刀、防禦、倒下等 28 格）
- 戰鬥本體 `game/src/battle.js`、數值（人物、敵人、特技、道具）`data.js`、戰場 `arena.js`
- 設定集 `docs/game_guide.html`：外殼在 html，內容由 `game/src/guide.js` 產生，圖、數值、台詞、音效都直接讀遊戲的檔案，`npm run build` 會一起更新。新角色加在 `guide.js` 的 `MEN`；改完跑 `bash tools/guide.sh` 檢查
- 倒地、坐起、護住人、教徒：`tools/art/down.py`（`rough` 擺草稿、`draw` 畫細、不加參數＝縮成 `down.png`、`cult.png`）；護住派蒂亞的草稿是用戰鬥小人的骨架擺的（`tools/art/kneel.py`）。多倫扶著額頭：`tools/art/ache.py`。白髮女子長裙遮住腿，走路圖另外做：`tools/art/lady.py`（裙襬和長髮左右擺，沒有跑步；一輪走多遠寫在 `main.js` 的 `g.la.glide`）。阿路思背對鏡頭劈牆：`tools/art/slash.py`（把背面底圖的手臂拆開重擺，一格 144 寬、三格）。遊戲裡用 `Still`（actor.js）放
- 對話頭像和表情：`tools/art/faces.py`（底圖＋只換臉的表情差分）
- 地圖：`game/src/cave.js` 是寶箱那間，也放各張地圖共用的零件（地面、樹幹牆、火把、光柱、箱子……）；`hall.js` 是空地、`bridge.js` 是吊橋（木板會跟著人的重量沉、會掉一片；`snap(true)`＝斷掉）、`lair.js` 是教徒躲的地方（`burn(true)`＝爆炸以後，牆上會多一個缺口）、`deep.js` 是往裡面的死路、`nest.js` 是牆縫裡結蜘蛛網的彎路（有上下坡，鏡頭高度跟著 `lift` 走）、`stele.js` 是石碑（刻字是程式畫的，分六段；`light(段, 唸到哪, 多亮)`＝刻痕亮起來）、`fork.js` 是白髮女子出現的岔路、`warren.js` 是缺口後面的長彎道（右邊盡頭 `SEAM` 是會被劈開的牆；`crack(true)`＝劈開，外面的日光照進來）、`meadow.js` 是洞穴外面（第一張戶外地圖：山壁和洞口是立體的，草是一叢叢會隨風擺的小紙片，`TREES` 是樹的位置）。每張地圖回傳自己的場景、地面高低 `height`、能不能走 `walkable`、鏡頭範圍 `view`，劇本裡用 `g.enter(地圖)` 切換；走到哪裡算離開由 `g.play(…, { leave })` 決定
- 劇本：`game/src/scene1.js`～`scene8.js`（一行一步，`say` 說話、`walk` 走路、`look` 移鏡頭）；演出工具在 `director.js`（`view.gray`＝褪成黑白、時間停住；`fade(1, 秒, 顏色)`＝蓋住畫面，不給顏色就是黑的；`crane(高度, 秒)`＝鏡頭往上抬、變成抬頭看；`g.quake()`＝洞穴搖一下、`g.tremor`＝走動時每隔一陣子輕輕搖）、爆炸和光點等特效在 `fx.js`、對話泡泡在 `dialog.js`
- 貼圖和擺設：洞穴 `tools/art/props.py`、戶外 `tools/art/outdoor.py`（草地、山壁、樹、灌木、大岩石）
- 音樂：`tools/music/cave.py` 洞穴、`battle.py` 戰鬥和勝利、`scene3.py` 教徒唸咒和爆炸以後、`scene5.py` 唸石碑和唸完的談話、`scene7.py` 洞穴快塌和往出口跑（MIDI → FluidSynth → 無縫循環）
- 劇情骨架 `docs/story.md`、戰鬥規則 `docs/battle.md`
