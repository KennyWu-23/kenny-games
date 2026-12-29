// q_aim.js：每一種機關都用對應的道具，從偏高／正中／偏低（上下射時是偏左／正中／偏右）打打看，看有沒有反應。泉眼、毒瘴、毒菇在 q_spring.js
const T=16,DV=[[0,1],[0,-1],[-1,0],[1,0]],NM=['往下','往上','往左','往右'],SH=c=>{const t=G.tiles&&G.tiles[c];return !c||(t?t.shot:'wW#'.includes(c))};
const LIST=[['desert','A','fan'],['sandcity','@','fan'],['lavacave','l','water'],['palace','4','water'],['lavacave','z','fire'],['frost','I','fire'],['icepalace','8','ring'],['palace','j','ring'],['valley','j','pole'],['gearworks','j','ring'],['gearworks','%','ring'],['gearworks','`','ring'],['sandcity','U','fire']];
for(const[m,c,it]of LIST){D.loadMap(m,3,3,0);await W(60);const C=[];for(let y=1;y<st.grid.length-1;y++)for(let x=1;x<st.grid[0].length-1;x++)if(st.grid[y][x]===c&&!(c==='8'&&x===47))C.push([x,y]);
 const p=st.p;if(!p.items.includes(it))p.items.push(it);const seen={};
 for(const[tx,ty]of C)for(const d of[2,3,1,0]){if(seen[d])continue;const spot=o=>{for(const k of[20,24,28,34,40,48]){const x=d>1?tx*T+8-DV[d][0]*k:tx*T+8+o,y=d>1?ty*T+12+o:ty*T+10-DV[d][1]*k;if(!D.canStand(x,y)||st.grid[Math.floor(y/T)][Math.floor(x/T)]==='l')continue; // 不站在熔岩上
   let clear=1;for(let q=8;q<k-8;q+=4)for(const b of[0,7]){const cc=(st.grid[Math.floor((y-7+b+DV[d][1]*q)/T)]||[])[Math.floor((x+DV[d][0]*q)/T)];if(cc===c||SH(cc))clear=0}if(clear)return[x,y]}};
  const P=[-6,0,6].map(spot);if(P.some(q=>!q))continue;seen[d]=1;D.loadMap(m,Math.floor(P[1][0]/T),Math.floor(P[1][1]/T),0);st.p.inv=999;await W(650);const R=[];
  for(const q of P){st.grid[ty][tx]=c;for(const k in st.flags)if(k.startsWith('sw_'))delete st.flags[k];if(st.swT)st.swT=-9;const s0=st.swT,pp=st.p;st.ents=st.ents.filter(e=>!['shot','ring'].includes(e.type)&&!e.enemy&&!e.pot);pp.pole=null;pp.x=q[0];pp.y=q[1];pp.dir=d;pp.mp=99;pp.inv=999;pp.item=it;await key('KeyX',30);
   let ok=0;for(let i=0;i<12&&!ok;i++){await W(40);ok=st.grid[ty][tx]!==c||st.swT!==s0||Object.keys(st.flags).some(k=>k.startsWith('sw_'))}R.push(ok)}
  A(m+' '+c+' '+it+' '+NM[d]+' '+tx+'/'+ty+'：'+R.map(r=>r?'✓':'✗').join(''),R.every(Boolean))}
 if(!Object.keys(seen).length)A(m+' '+c+' 找不到站的地方',1)}
return L.join('\n');
