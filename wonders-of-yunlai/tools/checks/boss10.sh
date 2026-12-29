#!/bin/bash
# boss10.sh '<設定陣列>' …（最多三個）：同時跑自動打十王（q_boss10.js）；GAME=file:///…/index.html 可以換成別份遊戲
D="$(cd "$(dirname "$0")" && pwd)"; i=0; mkdir -p "$D/../shots"
for c in "$@"; do i=$((i+1)); sed "s|__CFG__|$c|" "$D/q_boss10.js" > "$D/../shots/q_b10_$i.js"; P=r_review; [ $i -gt 1 ] && P=r_review$i; bash "$D/q_run.sh" q_b10_$i.js $P > "$D/../shots/_b10_$i.txt" & done; wait; for k in $(seq $i); do cat "$D/../shots/_b10_$k.txt"; done
