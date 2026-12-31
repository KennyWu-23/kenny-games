# Steam 上架資料

商店頁文案、標籤、成就的條件都已經寫好草稿，遊戲裡還沒接上 Steam。要看內容，開設定集 [../docs/game_guide.html](../docs/game_guide.html) 的「Steam 上架準備」。

- `store.js`：唯一的原稿（繁中、英文手寫，簡中自動轉換）。改完跑 `node tools/steam_docs.js`，設定集和圖示會一起更新。
- `icons/`：成就圖示，256×256，由上面那支程式產生，不要手改。
- 成就條件的檢查：`bash tools/checks/q_run.sh q_ach.js r_dom`。
- 之後也放商店圖、截圖、預告片和上傳設定。帳號、密碼、金鑰不要放進來。
