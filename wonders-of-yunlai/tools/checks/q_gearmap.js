// 千機城野外三段：銅哨兵守的大街、機關弩射開關、木人踩板升橋；兩個開關都打開 → 機關樓大門；舊存檔
const p=st.p,until=async(c,ms=6000)=>{const a=st.t;while(!c()&&st.t-a<ms/1000)await W(16);return c()},at=(x,y,d)=>{p.x=x*16+8;p.y=y*16+14;p.dir=d;p.atk=0;p.hp=p.maxHp=20;p.inv=0;p.kt=0};
for(const k in f())if(/gearcity|gearworks/.test(k))delete f()[k];
await go('gearcity',23,2);p.inv=0;const X=st.ents.find(e=>e.type==='xbow'&&e.hold);let k=0;
at(25,2,3);while(k<3){p.x=X.x-14;p.y=X.y;p.dir=3;p.inv=9;D.attack();k++;await W(700)}A('弩打三下朝下 '+X.face+' 沒壞 '+X.hp,X.face===0&&X.hp===3);
await until(()=>f().sw_gearcity_26_10,3000);A('箭射開溝底的開關 '+(st.toast&&st.toast.s),f().sw_gearcity_26_10&&st.grid[10][26]==='J');A('只開一個：大門還關著 '+st.grid[6][8],st.grid[6][8]==='#');
at(23,3,1);st.p.items.includes('pole')||st.p.items.push('pole');
const N=st.ents.find(e=>e.type==='puppet'&&e.keep);A('木人在西岸 '+Math.round(N.x/16)+','+Math.round(N.y/16)+' 活動範圍 '+(N.bounds||[]).map(v=>Math.round(v/16)),!!N&&!!N.bounds);
at(13,24,0);await W(200);A('自己站上去：橋暫時升起 '+st.grid[24][16]+' '+(st.toast&&st.toast.s),st.grid[24][16]==='=');at(13,26,0);await W(200);A('離開就沉下去 '+st.grid[24][16],st.grid[24][16]==='~');
// 真的把木人趕過去：先打背後，再看它在踩板的哪一邊
const behind=async(d)=>{const D0=DV[d];p.x=N.x-D0[0]*13;p.y=N.y-D0[1]*13;p.dir=d;p.inv=9;p.atk=0;D.attack();await W(40)};
await until(()=>N.state==='walk'||N.state==='dizzy');await behind(N.face);A('倒轉 '+N.state,N.state==='ally');
for(let i=0;i<60&&!f().pl_gearcity0;i++){const tx=13*16+8,ty=24*16+14;if(N.state!=='ally'){await until(()=>N.state==='walk'||N.state==='dizzy',5000);await behind(N.face);continue}const dx=tx-N.x,dy=ty-N.y,w=Math.abs(dx)>5?(dx>0?3:2):Math.abs(dy)>5?(dy>0?0:1):-1;if(w>=0&&N.face!==w){await behind(w);await W(200)}else await W(60)}
A('木人踩下踩板，橋升起來 '+st.grid[24][16]+st.grid[24][18]+' '+(st.toast&&st.toast.s),f().pl_gearcity0&&st.grid[24][17]==='=');
at(20,24,1);D.attack();await W(300);A('打開島上的開關 → 大門打開 '+st.grid[6][8]+' '+(st.toast&&st.toast.s),st.grid[6][8]==='u');
await go('gearcity',12,24);A('重新進來：橋還在、門還開著 '+st.grid[24][16]+st.grid[6][8],st.grid[24][16]==='='&&st.grid[6][8]==='u');
const N2=st.ents.find(e=>e.type==='puppet'&&e.keep);const h=N2.hp;N2.face=0;p.x=N2.x;p.y=N2.y+13;p.dir=1;D.attack();A('解開以後這隻木人跟一般的一樣會受傷 '+h+'→'+N2.hp,N2.hp<h);
// 舊存檔
for(const q in f())if(/gearcity|gearworks/.test(q))delete f()[q];f().sw_gearcity_22_1=true;f().sw_gearcity_20_23=true;await go('gearcity',10,10);A('舊存檔兩個開關都打過：門開著、橋在 '+st.grid[6][8]+st.grid[24][16],st.grid[6][8]==='u'&&st.grid[24][16]==='=');
for(const q in f())if(/gearcity|gearworks/.test(q))delete f()[q];f().boss_gearworks=true;await go('gearcity',10,10);A('舊存檔打過木甲將軍：門開著 '+st.grid[6][8],st.grid[6][8]==='u');delete f().boss_gearworks;
for(const q in f())if(/gearcity|gearworks/.test(q))delete f()[q];
// 哪裡打得到兩個開關（伸縮棍、站在外面）
await go('gearcity',10,10);let bad=[];for(const [sx,sy] of [[26,10],[20,23]])for(let y=1;y<29;y++)for(let x=1;x<39;x++){if(!D.canStand(x*16+8,y*16+14))continue;for(let d=0;d<4;d++){const dx=DV[d][0],dy=DV[d][1];if(dx?y!==sy||(sx-x)*dx<=0:x!==sx||(sy-y)*dy<=0)continue;const n=Math.abs(sx-x)+Math.abs(sy-y);if(n>6)continue;let ok=true;for(let i=1;i<n;i++)if(G.tiles[st.grid[y+dy*i][x+dx*i]].shot)ok=false;if(ok)bad.push(x+','+y+'→'+sx+','+sy)}}
A('打得到開關的地方：'+bad.join(' '),bad.every(b=>/^(19|2[01]),2[45]→20,23$/.test(b)));
return L.join('\n');
