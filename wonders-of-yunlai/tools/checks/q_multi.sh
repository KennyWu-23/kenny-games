#!/bin/bash
# q_multi.sh 測試1 [測試2] [測試3]：最多三個測試同時跑（各用一個設定檔）
D="$(cd "$(dirname "$0")" && pwd)"; i=0; for t in "$@"; do i=$((i+1)); p=r_review; [ $i -gt 1 ] && p=r_review$i; bash "$D/q_run.sh" "$t" $p > /tmp/b2_$i.txt 2>&1 & done; wait; for k in $(seq $i); do echo "== ${!k}"; cat /tmp/b2_$k.txt; done
