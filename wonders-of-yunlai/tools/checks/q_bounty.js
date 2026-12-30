// 懸賞告示牌（2026-12-31 數量調多）：要打幾隻、差一隻不能領、打夠了領得到；舊存檔照舊數量已經打夠的，還是能領
const N={mole:5,kappa:8,popmouse:6,snowbadger:5,paperdoll:6,sandfox:5,boltkid:6,webspider:6,kitbot:7,cloudram:5},OLD={mole:5,kappa:5,popmouse:4,snowbadger:3,paperdoll:4,sandfox:3,boltkid:3,webspider:4,kitbot:4,cloudram:3},K=Object.keys(N),MAP=['forest','river','valley','frost','grave','desert','mountain','swamp','gearcity','skyway'];
const vis=Object.fromEntries(MAP.map(m=>['vis_'+m,true])),board=async()=>{await go('hub',19,16);const o=st.ents.find(e=>e.type==='board');if(!o)return null;await poke(o);await S(80);return st.list&&st.list.rows()},SLOT='kenny_games_adventure_slot9',keep=localStorage.getItem(SLOT);
const load=async(kills,fl)=>{st.list=null;localStorage.setItem(SLOT,JSON.stringify({hero:0,map:'hub',x:312,y:240,dir:0,hp:8,maxHp:8,mp:0,money:100,items:[],flags:Object.assign({kills},vis,fl)}));D.loadSlot(9);await W(100)};// 地鼠只有竹林有、一次 2 隻，維持 5 隻
await load({},{qv:3});let r=await board();L.push('   '+(r?r.map(q=>q.label.replace('打倒','')).join('｜'):'告示牌打不開'));A('10 張的數量都對',r&&r.length===10&&r.every((q,i)=>q.label.endsWith(' 0／'+N[K[i]])));
await load(Object.fromEntries(K.map(k=>[k,N[k]-1])),{qv:3});r=await board();A('差一隻都不能領',r&&r.every(q=>q.right!=='可以領賞！')&&!G.questReady());
await load(N,{qv:3});r=await board();A('打夠了都能領',r&&r.every(q=>q.right==='可以領賞！'));const m=st.p.money;await key('KeyZ');A('領到地鼠的 20 兩',st.p.money===m+20&&f().q1===true);
await load(OLD,{qv:2});r=await board();A('舊存檔照舊數量打夠的還能領',r&&r.every(q=>q.right==='可以領賞！'));
await load(Object.fromEntries(K.map(k=>[k,OLD[k]-1])),{qv:2});r=await board();A('舊存檔還沒打夠的，照新數量繼續打',r&&r.every((q,i)=>q.label.endsWith((OLD[K[i]]-1)+'／'+N[K[i]])));
if(keep)localStorage.setItem(SLOT,keep);else localStorage.removeItem(SLOT);st.list=null;return L.join('\n');
