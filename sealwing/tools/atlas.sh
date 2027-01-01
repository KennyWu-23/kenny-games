#!/bin/bash
# 檢查設定集的大地圖；後面接段號就截那一段的圖
D="$(cd "$(dirname "$0")" && pwd -W)"; . "$D/../../wonders-of-yunlai/tools/chrome_guard.sh"; mkdir -p "$D/shots"; ensure_prof "$PROF/sealwing"
node "$D/atlas.mjs" "$PROF/sealwing" "$(cygpath -m "$CHROME")" "$@"
