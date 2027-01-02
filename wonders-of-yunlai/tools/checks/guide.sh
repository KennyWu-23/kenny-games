#!/bin/bash
# guide.sh [寬] [高]：檢查設定集（每一節、分組、以前的網址、頁內連結、搜尋、圖），預設 1440×900
D="$(cd "$(dirname "$0")/.." && pwd -W)"; source "$D/chrome_guard.sh"; ensure_prof "$PROF/r_shot"
TO=55000 node --experimental-websocket "$D/checks/hs_live.js" "$PROF/r_shot" "$CHROME" "file:///$D/../docs/game_guide.html" ${1:-1440} ${2:-900} "$D/shots/guide_" "wait:600;evf:$D/checks/guide_t.js" | sed 's/\\n/\n/g'
