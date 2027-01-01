#!/bin/bash
# 看一個人的動作：放大圖（腳踝、關節）、連拍、有沒有打到、走路腳滑多少。該看什麼見 docs/character-art.md。用法：bash tools/motion.sh [人物代號]
D="$(cd "$(dirname "$0")/.." && pwd -W)"; . "$D/../wonders-of-yunlai/tools/chrome_guard.sh"; mkdir -p "$D/tools/shots"; ensure_prof "$PROF/kao"; C="$(cygpath -m "$CHROME")"
node "$D/tools/motion/zoom.mjs" "$PROF/kao" "$C" "$D" '[[0,10],[1,14],[1,17],[1,20],[1,23],[1,26],[1,29],[1,32],[1,35],[1,60],[1,68],[2,26],[3,32],[6,20],[6,38],[7,28,1.9],[7,51,1.9],[12,40,1.8],[13,80,1.8],[9,86,1.8]]' "$1"
node "$D/tools/motion/strip.mjs" "$PROF/kao" "$C" "$D" '[40,14,25,30,44,30,38,28,24,64,44,36,60,90,24,90]' "$1"
