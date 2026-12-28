// 全部會突然出現的寶箱：主角站在正上面，真的觸發出現，再往四個方向走走看
const p=st.p,DK=['ArrowDown','ArrowUp','ArrowLeft','ArrowRight'];let n=0,bad=[],far=0;
const walk=async()=>{const o=[];for(let k=0;k<4;k++){const x=p.x,y=p.y;dispatchEvent(new KeyboardEvent('keydown',{code:DK[k]}));await W(90);dispatchEvent(new KeyboardEvent('keyup',{code:DK[k]}));o.push(Math.hypot(p.x-x,p.y-y));if(st.mode!=='play'||st.slide||st.fade)break}return Math.max(...o)};
const L0=[];for(const m in G.maps)for(const d of G.maps[m].ents)if(d.type==='chest'&&(d.clear||d.lamp||d.charge||d.pure||d.plates!=null||d.mech!=null))L0.push([m,d]);
const HALF=typeof PART==='undefined'?0:PART;
for(const [m,d] of L0){if(!d.clear)continue;n++;for(const k in st.flags)if(/^clr_|^ch|^bz/.test(k))delete st.flags[k];delete st.flags[d.id];st.dialog=null;st.fade=null;
 D.loadMap(m,d.x,d.y,0);p.hp=p.maxHp=40;p.inv=99;D.enterRoom&&0;await W(40);const c=st.ents.find(e=>e.type==='chest'&&e.id===d.id);if(!c){bad.push(m+' 找不到 '+d.id);continue}
 if(!c.hidden){bad.push(m+' '+d.id+' 一開始就看得到');continue}
 p.x=c.x+(n%3-1)*3;p.y=c.y+(n%2?2:-2);const x0=p.x,y0=p.y;for(let g=0;g<8&&c.hidden;g++){st.ents.forEach(e=>{if(e.enemy)e.dead=true});p.x=x0;p.y=y0;await W(40)}
 if(c.hidden){bad.push(m+' '+d.id+' 沒出現');continue}
 const mv=Math.hypot(p.x-x0,p.y-y0),ok=D.canStand(p.x,p.y);far=Math.max(far,mv);st.dialog=null;const w=await walk();if(!ok||w<3)bad.push(m+' '+d.id+' 挪了 '+mv.toFixed(0)+' 站得住 '+ok+' 走得動 '+w.toFixed(1))}
A('清房寶箱 '+n+' 個，出問題 '+bad.length+'，最遠挪 '+far.toFixed(0)+' 點',!bad.length);L.push(...bad);
// 第二層：硬把寶箱疊在身上，還是走得出來
D.loadMap('forest',17,10,0);await W(60);st.ents=st.ents.filter(e=>!e.enemy);for(const [a,b] of [[0,0],[3,2],[-5,-4]]){const c={type:'chest',x:p.x+a,y:p.y+b,solid:true,t:0,id:'zz'};st.ents.push(c);const w=await walk();A('疊著 '+a+','+b+' 走得出來 '+w.toFixed(0),w>3);c.dead=true;st.ents=st.ents.filter(e=>e!==c)}
// 不疊的時候寶箱還是會擋路
{const c={type:'chest',x:p.x+16,y:p.y,solid:true,t:0,id:'zz'};st.ents.push(c);dispatchEvent(new KeyboardEvent('keydown',{code:'ArrowRight'}));await W(500);dispatchEvent(new KeyboardEvent('keyup',{code:'ArrowRight'}));A('寶箱還是擋得住人，隔 '+(c.x-p.x).toFixed(1),c.x-p.x>=11)}
// 第三層：整個人被關在牆裡
{const tx=Math.floor(p.x/16),ty=Math.floor((p.y-3)/16);for(const [i,j] of [[0,0]])st.grid[ty+j][tx+i]='#';dispatchEvent(new KeyboardEvent('keydown',{code:'ArrowUp'}));await W(500);dispatchEvent(new KeyboardEvent('keyup',{code:'ArrowUp'}));A('被牆蓋住也會挪開',D.canStand(p.x,p.y))}
return L.join('\n')
