#!/bin/bash
# 檢查設定集：打得開、沒有錯誤、每個招式示範真的有打到、目錄連得到；並截圖到 tools/shots/guide_*.png。用法：bash tools/guide.sh [頁面id，人物可以加 :act 或 :face…]
D="$(cd "$(dirname "$0")" && pwd -W)"; . "$D/../../wonders-of-yunlai/tools/chrome_guard.sh"; mkdir -p "$D/shots"; ensure_prof "$PROF/kao"
node "$D/guide.mjs" "$PROF/kao" "$(cygpath -m "$CHROME")" "$@"
