#!/bin/bash
# 檢查設定集：圖都有載入、動作小圖都有畫出來、沒有橫向捲動，並在電腦和手機寬度各截一張長圖（tools/shots/guide_*.png）
D="$(cd "$(dirname "$0")" && pwd -W)"; . "$D/../../wonders-of-yunlai/tools/chrome_guard.sh"; mkdir -p "$D/shots"; ensure_prof "$PROF/sealwing"
node "$D/guide.mjs" "$PROF/sealwing" "$(cygpath -m "$CHROME")"
