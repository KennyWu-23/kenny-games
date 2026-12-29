# maphash.sh 根目錄(file:///…/game/) 輸出名：每張地圖（三份平行）和全部小圖的指紋
cd "$(dirname "$0")/.."; . ./chrome_guard.sh; D=$(pwd -W); O=shots/$2
r() { ensure_prof "$PROF/$1"; "$CHROME" --user-data-dir="$PROF/$1" --headless=new --allow-file-access-from-files --virtual-time-budget=100000 --dump-dom "file:///$D/checks/maphash.html?root=$R&$2&$MX" 2>/dev/null | sed -n '/id="out"/,/DONE/p' | sed 's/.*id="out">//;s/<\/pre>//' ; }
MX=$3; R=$1; { r r_review part=0 > $O.0; r r_review spr=1 > $O.spr; } & r r_review2 part=1 > $O.1 & r r_review3 part=2 > $O.2 & wait; cat $O.0 $O.1 $O.2 | sort > $O.maps; wc -l $O.maps $O.spr
