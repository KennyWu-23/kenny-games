#!/bin/bash
# 檢查設定集：每一頁都打開看一次（圖、小圖、寬度、台詞、音樂）。後面寫頁的網址就只截圖，例如 guide.sh heroes/patia story/22 "cast/des@戰鬥"（@ 後面是要按的按鈕，:數字 是往下捲多少），放在 tools/shots/guide_pc_*.png；W=1920 換寬度
D="$(cd "$(dirname "$0")" && pwd -W)"; . "$D/../../wonders-of-yunlai/tools/chrome_guard.sh"; mkdir -p "$D/shots"; ensure_prof "$PROF/sealwing"
node "$D/guide.mjs" "$PROF/sealwing" "$(cygpath -m "$CHROME")" "$@"
