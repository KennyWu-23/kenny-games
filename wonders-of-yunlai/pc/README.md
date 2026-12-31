# 雲來奇談 PC 版

用 Electron 包起來的 Windows 版，準備上 Steam。遊戲本體還是 `../game/`，這裡只有外殼；改完遊戲重新打包就好，不用改兩份。

## 怎麼用（在 `pc/` 裡跑）

| 要做什麼 | 指令 |
|---|---|
| 第一次準備 | `npm install`、`node node_modules/electron/install.js`、`node fonts.js` |
| 直接玩玩看 | `npm start` |
| 打包 | `npm run pack` → `dist/Wonders of Yunlai-win32-x64/WondersOfYunlai.exe` |
| 檢查 | `node build.js`，再 `npx electron test/run.js tw`（`cn`、`en` 各跑一次），圖在 `test/out/` |
| 量用量 | `npx electron test/perf.js play 0`：全螢幕量顯示卡、處理器、記憶體（數字是螢幕編號；加 `free` 是不限格數；`mem`、`mem2` 是把地圖換過一輪、兩輪看記憶體） |

## 檔案

- `main.js` 視窗、全螢幕、擋掉網路；`save.js` 存檔；`steam.js` 成就和 Steam 介面；`preload.js` 遊戲能用的功能（`window.PC`）；`boot.js` 載入順序和成就判斷；`pc.css` 字型和左右邊框；`build.js` 組合和打包。
- 遊戲裡跟 PC 版有關的只有 `game/src/game.js` 的 `PC`：標題的「離開遊戲」、設定的「全螢幕」。網頁版沒有 `window.PC`，不會出現。
- 遊戲的 `index.html` 加了新的程式檔，不用改這裡；加了新的行內程式，`build.js` 會停下來提醒。

## 存檔

`%APPDATA%/WondersOfYunlai/saves/slot01.json`～`slot10.json`，每格留一份 `.bak`。設定在上一層的 `settings.json`，每台電腦各自的。

## 拿到 Steam 的 AppID 之後

1. `steam.json` 填 `appId`，重新打包。`steam/app_build.vdf` 也換成真的號碼。
2. 後台「成就」：代號、名稱、說明照 `../steam/store.js`，圖示在 `../steam/icons/`。
3. 後台「雲端存檔（Auto-Cloud）」：根目錄 `WinAppDataRoaming`、子目錄 `WondersOfYunlai/saves`、檔名 `*.json`。
4. 後台「啟動選項」：`WondersOfYunlai.exe`，Windows 64 位元。
5. 從 Steam 開一次，確認成就跳得出來、Shift＋Tab 打得開、換一台電腦存檔會跟著走。**這幾項沒有 AppID 測不了，還沒測過。**
