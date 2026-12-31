#!/bin/bash
# q_run.sh 測試檔 設定檔名稱（前面加 QL=en 或 QL=cn 換語言）：在真的遊戲裡跑一批支線測試；50 秒還沒跑完就先交出做到哪裡
D="$(cd "$(dirname "$0")/.." && pwd -W)"; . "$D/chrome_guard.sh"; ensure_prof "$PROF/$2"
F="$D/checks/$1"; [ -f "$F" ] || F="$D/shots/$1"   # 先找 checks/，沒有再找 shots/（臨時測試）
mkdir -p "$D/shots"; T="$D/shots/_$1"; { echo "(async()=>{"; cat "$D/checks/q_lib.js"; echo "const go_=async()=>{try{"; cat "$F"; echo "}catch(e){L.push('ERR '+e.stack+' map='+st.map);return L.join('\\n')}};return Promise.race([go_(),S(50000).then(()=>L.join('\\n')+'\\nTIME map='+st.map+' dlg='+JSON.stringify(st.dialog&&[st.dialog.pg,st.dialog.i,st.dialog.n])+' fade='+JSON.stringify(st.fade)+' list='+!!st.list+' mode='+st.mode+' t='+st.t)])})()"; } > "$T"
TO=62000 node --experimental-websocket "$D/checks/hs_live.js" "$PROF/$2" "$CHROME" "${GAME:-file:///$D/../game/index.html}?map=hub&hero=0&x=19&y=14&lang=${QL:-tw}" 960 600 "$D/shots/q_" "wait:1500;evf:$T"
