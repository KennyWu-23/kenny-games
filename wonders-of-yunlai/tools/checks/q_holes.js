// q_holes.js：機關改過地形之後，地面有沒有漏畫（露出黑底）。水、毒水、熔岩在地面圖上是透明的，變成地板就一定要重畫（mechs 的 bake）
const WET='~rt4p&l=6',D0=G.maps;let n=0;
for(const m of Object.keys(D0)){const d=D0[m];if(!d.mechs)continue;d.mechs.forEach((mc,i)=>{const bad=mc.set.filter(([x,y,c])=>{const b=d.base[y][x];return WET.includes(b)&&!WET.includes(c)&&!mc.bake});n++;if(bad.length)A(m+' 機關 '+i+'：'+bad.length+' 格 '+[...new Set(bad.map(([x,y,c])=>d.base[y][x]+'→'+c))].join(' ')+' 沒有重畫地面，例如 '+bad[0].slice(0,2),false)})}
// 牆打開變成地板：牆是畫死在地面圖上的，也一定要重畫（變成門、樓梯的會自己畫，不用）
for(const m of Object.keys(D0)){const d=D0[m];for(const K of['mechs','switches','plates','posts'])(d[K]||[]).forEach((mc,i)=>{const bad=(mc.set||[]).filter(([x,y,c])=>'wW#'.includes(d.base[y][x])&&'k.d_'.includes(c)&&!mc.bake);n++;if(bad.length)A(m+' '+K+' '+i+'：牆打開了但沒有重畫，例如 '+bad[0].slice(0,2),false)})}
A('查了 '+n+' 組機關',n>0);return L.join('\n');
