# 高家大亂鬥 KAO FIGHTING

網頁版橫向格鬥遊戲，高家每個人都是一個角色，Q 版造型。兩個人用同一個鍵盤對打，也可以一個人打電腦。

目前進度：**架構和可以玩的骨架**。對打規則、選角、回合、電腦對手都能用。

人物：**juju**、**安妮**、**小瓶子**、**QQ老師**、**鬼兒**；標準型、圓滾滾、小朋友是測試不同身材用的，等家人的資料到了就換掉。

## 怎麼玩

點兩下 `game/index.html`，不用架伺服器。

| | 1P | 2P |
|---|---|---|
| 移動、跳、蹲 | A D、W、S | ← →、↑、↓ |
| 拳、腳 | F、G | `<` `>` 兩個鍵，或數字鍵 1、2 |
| 防禦 | 按住後退方向 | 同左 |

絕招照拳皇的方式按，「前」是對手那邊：

| 指令 | 1P 在左邊時 | 放哪一類 |
|---|---|---|
| 下前＋拳 | S D F | 遠程 |
| 下後＋拳 | S A F | 第二招遠程 |
| 下前＋腳 | S D G | 衝撞 |
| 前下前＋拳 | D S D F | 往上打，對付跳過來的人 |
| 下後＋腳 | S A G | 每個人自己的特別招式 |
| 下前下前＋拳 | S D S D F | 大絕招，遠的，氣要滿 |
| 下前下前＋腳 | S D S D G | 第二招大絕招，每個人不一樣，氣要滿 |

一個人玩時兩組按鍵都能用。選單用方向鍵和 Enter（或拳）。Esc 暫停、M 靜音、0 顯示打擊範圍。

- 掃腿要蹲著擋，跳起來的攻擊要站著擋，其他站著蹲著都擋得住
- 打中以後可以接更大的招：拳 → 腳 → 絕招 → 大絕招
- 一般絕招不用氣，大絕招用 100 氣；打人和被打都會累積
- 自己丟出去的東西還在場上時，不能再丟第二個
- 選角畫面和暫停畫面都有出招表
- 一回合 60 秒，先贏兩回合

## 文件

- [docs/game_guide.html](docs/game_guide.html)：**遊戲設定集**，人物、招式示範、規則、場景、音效、全部文案和進度都在這一頁，點兩下就能開。遊戲加了東西就更新這頁，不另外開新的展示頁
- [docs/architecture.md](docs/architecture.md)：程式怎麼分、規則怎麼跑、怎麼加招式和場景
- [docs/character-sheet.md](docs/character-sheet.md)：每個人要準備哪些資料
- [docs/character-art.md](docs/character-art.md)：人物怎麼畫、怎麼動，交出去前要檢查什麼

## 怎麼檢查

```bash
node tools/check.mjs          # 規則：每個人打不打得到每個人、防禦、電腦對打和勝率（約 10 秒）
bash tools/motion.sh juju     # 看一個人的動作：放大圖、連拍，改了畫法或動作一定要跑
bash tools/guide.sh           # 設定集：打得開、每個示範真的有打到、目錄連得到，並截圖
npm install                   # 截圖工具用，只要第一次
bash tools/shot.sh '[{"wait":500},{"shot":"title"}]'                                      # 真的 Chrome 截圖，存在 tools/shots/
bash tools/shot.sh '[{"poses":["idle1","punch1","kick1","win"],"shot":"poses"}]'          # 全部人物的姿勢一覽
bash tools/shot.sh '[{"wait":4000},{"shot":"fight"}]' '?p1=juju&p2=demo_kid&auto=1'  # 直接開打，網址參數見 main.js
```
