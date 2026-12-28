#!/bin/bash
# wake.sh "kind|階段|幾秒後|前綴" …：拍魔王起身反擊（紅圈）和有防備（金光）
D="$(cd "$(dirname "$0")/.." && pwd)"; A=()
for s in "$@"; do IFS='|' read -r k ph t pre <<< "$s"; X=""
case $k in
bamboo) m="map=cellar&x=47&y=32"; S=idle;; catfish) m="map=palace&x=25&y=21"; S=stun; X="B.st=1.5;B.under=false;B.x=B.spot.lx;B.y=B.spot.ly;st.p.x=B.x-40;st.p.y=B.y;";; crow) m="map=lavacave&x=27&y=8"; S=reignite;; wolf) m="map=icepalace&x=107&y=56"; S=refreeze;;
general) m="map=tomb&x=47&y=20"; S=stagger; X="B.st=1.3;B.shade=false;st.flare=2;";; queen) m="map=sandcity&x=106&y=20"; S=right;; drum) m="map=tower&x=86&y=8"; S=recover; X="B.woke=true;st.ents=st.ents.filter(o=>o.type!='thunder');";; toad) m="map=bogcave&x=47&y=33"; S=recover;; mecha) m="map=gearworks&x=46&y=8"; S=up;; demon) m="map=cloudpalace&x=66&y=8"; S=recover;; esac
A+=("${pre:-wk}_$k|?$m&hp=26&stop=$(awk "BEGIN{print 6+$t}")&ev=st=G.st;window.B=st.ents.find(e=>e.boss);B.phase=$ph;B.hp=Math.ceil(B.hp*(3.6-$ph)/3);st.p.x=B.x-44;st.p.y=B.y%2B14;B.state='$S';B.st=0;B.fired=0;B.barrier=false;B.air=B.kind=='crow'?0:(B.air||0);$X@6"); done
bash "$D/ps.sh" "${A[@]}"
