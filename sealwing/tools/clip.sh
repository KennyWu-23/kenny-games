#!/bin/bash
# 錄動圖入口（clip.mjs）。Chrome 一定用固定設定檔（規則見 wonders-of-yunlai/tools/chrome_guard.sh），不要同時跑兩份。
D="$(cd "$(dirname "$0")" && pwd -W)"; . "$D/../../wonders-of-yunlai/tools/chrome_guard.sh"; mkdir -p "$D/shots"; ensure_prof "$PROF/sealwing"
node "$D/clip.mjs" "$PROF/sealwing" "$(cygpath -m "$CHROME")" "$@"
