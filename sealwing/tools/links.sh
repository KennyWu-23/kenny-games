#!/bin/bash
# 檢查地圖的出口、落點、寶箱、巡邏路線都走得到：bash tools/links.sh [地圖代號…]，改地圖以後跑一次
cd "$(dirname "$0")/.."; J=$(node -e 'const f=require("fs").readFileSync("tools/links.js","utf8");console.log(JSON.stringify([{eval:f+"("+JSON.stringify(process.argv.slice(1))+")"}]))' "$@")
bash tools/shot.sh "$J" 640x360 | grep -o '{"maps".*' | node -e 'const r=JSON.parse(require("fs").readFileSync(0,"utf8"));for(const s of r.out)console.log("✗",s);console.log(r.out.length?"有問題":`地圖檢查通過（${r.maps} 張）`);process.exit(r.out.length?1:0)'
