#!/bin/bash
# 截圖入口。Chrome 一定用固定設定檔（規則見 wonders-of-yunlai/tools/chrome_guard.sh），不要同時跑兩份。
# 用法：bash tools/shot.sh '<步驟 JSON>' ['網址參數']，圖存在 tools/shots/
D="$(cd "$(dirname "$0")" && pwd -W)"; . "$D/../../wonders-of-yunlai/tools/chrome_guard.sh"; mkdir -p "$D/shots"; ensure_prof "$PROF/kao"
node "$D/shot.mjs" "$PROF/kao" "$(cygpath -m "$CHROME")" "$@"
