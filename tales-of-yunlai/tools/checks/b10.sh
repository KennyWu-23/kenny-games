#!/bin/bash
# 十隻魔王一起量：bash tools/checks/b10.sh <hero 0/1> [runs] [v]
g(){ echo -n "["; for i in $1; do echo -n "{i:$i,hero:$H,runs:$2,v:$V,max:${MAX:-300}},"; done; echo "]"; }
H=$1; N=${2:-10}; V=${3:-0}
L=(); [ -n "$4" ] && { for q in $4; do L+=("$(g "${q//,/ }" $N)"); done; bash "$(dirname "$0")/boss10.sh" "${L[@]}"; exit; }
bash "$(dirname "$0")/boss10.sh" "$(g '1 3 7' $N)" "$(g '0 4 5' $N)" "$(g '6 8 9' $((N*8/10)))"
