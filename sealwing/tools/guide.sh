#!/bin/bash
# 檢查設定集：圖都有載入、動作小圖都有畫出來、沒有橫向捲動，並一節截一張圖（tools/shots/guide_*.png；後面可以寫要看哪幾節的 id 或怪物代號）
D="$(cd "$(dirname "$0")" && pwd -W)"; . "$D/../../wonders-of-yunlai/tools/chrome_guard.sh"; mkdir -p "$D/shots"; ensure_prof "$PROF/sealwing"
node "$D/guide.mjs" "$PROF/sealwing" "$(cygpath -m "$CHROME")" "$@"
