#!/bin/bash
# fest.sh 名稱：拍燈會的廣場（六盞燈都亮、六個鎮的人都到）
cd "$(dirname "$0")/../.."; bash tools/ps.sh "$1|?map=hub&hero=0&x=19&y=14&evf=checks/fest_ev.js@0.4&stop=2.6"
