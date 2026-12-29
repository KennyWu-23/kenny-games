# 封翼之詩 Sealwing

改編自童年回憶《封印物語》（Seal，2000）的 HD-2D 網頁 RPG，自己玩的作品。主線照原作，台詞、圖和音樂都重新做。

目前進度：**序章第一段「寶箱相遇」**（洞窟、對話、演出和走動都有；打巴宜先用演出帶過，之後換成集氣條戰鬥）。

## 怎麼玩

點兩下 `game/index.html`，不用架伺服器。標題畫面按任意鍵開始，音樂也是這時候才會響（瀏覽器的規定）。

| 按鍵 | 作用 |
|---|---|
| 方向鍵／WASD | 走動 |
| Shift | 跑 |
| Z／Enter／空白鍵／滑鼠點擊 | 調查、下一句 |
| 按住 X | 演出和對話快轉 |
| 1 | 開關景深和光暈 |
| M | 音樂開關 |
| H | 隱藏說明 |

## 怎麼改

```bash
npm install
npm run build                       # game/src → game/app.js
bash tools/shot.sh '[{"wait":1500},{"shot":"a"}]'   # 用真的 Chrome 截圖、測按鍵；{"go":"台詞"} 會一直按 Z 到那句出現
```

- 角色圖集：`tools/art/actors.py`（三面設計圖 → 8 格走路，四個方向）
- 對話頭像和表情：`tools/art/faces.py`（底圖＋只換臉的表情差分）
- 劇本：`game/src/scene1.js`（一行一步，`say` 說話、`walk` 走路、`look` 移鏡頭）；演出工具在 `director.js`、對話泡泡在 `dialog.js`
- 貼圖和擺設：`tools/art/props.py`
- 音樂：`tools/music/cave.py`（MIDI → FluidSynth → 無縫循環）
- 劇情骨架 `docs/story.md`、戰鬥規則 `docs/battle.md`
