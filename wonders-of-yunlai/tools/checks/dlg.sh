#!/bin/bash
# dlg.sh：對話框排版檢查，三種語言同時跑（q_dlg.js）
cd "$(dirname "$0")/../.."; R="$(pwd -W)"
node -e "
const fs=require('fs');global.window={};eval(fs.readFileSync('docs/game_text.js','utf8'));const o=new Set();(function w(x){if(Array.isArray(x)){if(x.length===2&&typeof x[0]==='string'&&typeof x[1]==='string')o.add(x[1]);else x.forEach(w)}else if(typeof x==='string')o.add(x);else if(x&&typeof x==='object')Object.values(x).forEach(w)})(window.GAME_TEXT);
const e=Object.values(JSON.parse(fs.readFileSync('tools/i18n/en.json','utf8'))).filter(s=>typeof s==='string'),q=fs.readFileSync('tools/checks/q_dlg.js','utf8'),ok=s=>s.length>3&&s.length<400&&!s.includes('</')&&!s.includes('\${');
for(const [l,a] of [['tw',[...o]],['cn',[...o]],['en',e]])fs.writeFileSync('tools/shots/p_dlg_'+l+'.js','const DLG_ALL='+JSON.stringify(a.filter(ok))+';\n'+q)"
i=0; for l in tw cn en; do i=$((i+1)); p=r_review; [ $i -gt 1 ] && p=r_review$i; GAME="file:///$R/game/index.html" ; ( sed "s/&lang=tw/\&lang=$l/" tools/checks/q_run.sh > tools/checks/_q_run_$l.sh; bash tools/checks/_q_run_$l.sh p_dlg_$l.js $p > tools/shots/R_dlg_$l.txt 2>&1; rm tools/checks/_q_run_$l.sh ) & done; wait
cat tools/shots/R_dlg_{tw,cn,en}.txt
