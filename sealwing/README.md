# 封翼之詩 Sealwing

改編自童年回憶《封印物語》（Seal，2000）的 HD-2D 網頁 RPG，自己玩的作品。主線照原作，台詞、圖和音樂都重新做。

目前進度：**洞窟樣板**（只有畫面、走動和音樂，還沒有戰鬥和劇情）。

## 怎麼玩

點兩下 `game/index.html`，不用架伺服器。按任何一個鍵之後音樂才會開始（瀏覽器的規定）。

| 按鍵 | 作用 |
|---|---|
| 方向鍵／WASD | 走動 |
| Shift | 跑 |
| Z／Enter／空白鍵 | 調查寶箱 |
| 1 | 開關景深和光暈 |
| M | 音樂開關 |
| H | 隱藏說明 |

## 怎麼改

```bash
npm install
npm run build                       # game/src → game/app.js
bash tools/shot.sh '[{"wait":1500},{"shot":"a"}]'   # 用真的 Chrome 截圖、測按鍵
```

- 角色圖集：`tools/art/actors.py`（三面設計圖 → 8 格走路，四個方向）
- 貼圖和擺設：`tools/art/props.py`
- 音樂：`tools/music/cave.py`（MIDI → FluidSynth → 無縫循環）
- 劇情骨架 `docs/story.md`、戰鬥規則 `docs/battle.md`
