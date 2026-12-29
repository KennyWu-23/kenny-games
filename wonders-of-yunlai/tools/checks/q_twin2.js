// 開關機關會不會跟著變：齒輪搖桿、柵門清房、石閘；還有舊存檔（門早就開過）
G.noDraw=true;const st=G.st,g=(x,y)=>st.grid[y][x];let F=null,ts=performance.now()+50;window.requestAnimationFrame=c=>{F=c;return 1};while(!F)await S(5);const step=(n=1)=>{for(let i=0;i<n;i++){ts+=1000/60;const f=F;f(ts)}};
st.p.maxHp=st.p.hp=32;
D.loadMap('gearworks',50,30,0);step(2);L.push('齒輪 起始 '+[g(39,18),g(40,18),g(59,42),g(60,42),g(59,18),g(60,18)].join(' '));
for(const i of [0,1]){const l=G.maps.gearworks.gears[i].lever;st.flags['gr_gearworks'+i]=true}
D.loadMap('gearworks',50,30,0);step(2);L.push('齒輪 轉過 '+[g(39,18),g(40,18),g(59,42),g(60,42),g(59,18),g(60,18)].join(' ')+' 畫哪一環 '+G.doorOf(59,18));
D.loadMap('icepalace',10,30,0);step(2);L.push('冰晶宮柵門 起始 '+g(19,30)+g(20,30));
D.loadMap('icepalace',30,30,0);step(2);L.push(' 進房 '+g(19,30)+g(20,30)+' 房 '+JSON.stringify(st.room));st.ents.forEach(e=>{if(e.enemy)e.dead=true});st.waveQ=[];st.dialog=null;step(30);L.push(' 清完 '+g(19,30)+g(20,30)+' clr '+st.flags['clr_icepalace_1,2']);
st.flags.ver_lavacave=G.maps.lavacave.ver;for(const x of [39])for(const y of [30,31])st.flags['bz_lavacave_'+x+'_'+y]=true;D.loadMap('lavacave',50,30,0);step(2);L.push('舊存檔燒過木柵 '+g(39,30)+g(40,30));
// 門口站著時不會被關在門裡
D.loadMap('cellar',39,18,3);st.p.x=39*16+8;st.p.y=18*16+14;step(3);L.push('站在門口 '+g(39,18)+g(40,18)+' 能站 '+D.canStand(st.p.x,st.p.y));st.p.x-=30;step(3);L.push(' 走開 '+g(39,18));
return L.join('\n')
