// q_signs.js：會跟著任務改字的牌子，做之前和做完各讀一次；文字不可以超過對話框一頁
const C=[['sTide','s_wager',2,'這次是真的'],['','s_ginger',2,'三十斤'],['','s_wolf',2,'門不用關'],['','s_lampPoplar',2,'新的線'],['','s_lampSpring',2,'一次 8 兩'],['','boss_gearworks',true,'謝謝牠']];
let n=0;for(const m in G.maps)for(const e of G.maps[m].ents||[])if(e.type==='sign'&&typeof e.text==='function'){n++;const a=e.text({}).join(''),c=C.find(q=>e.text({[q[1]]:q[2]}).join('')!==a);if(!c){A(m+' 沒有會變的字',0);continue}
 for(const on of [0,1]){delete f()[c[1]];if(on)f()[c[1]]=c[2];await go(m,e.x,e.y+1);const o=st.ents.find(q=>q.type==='sign'&&q.x===e.x*16+8)||st.ents.filter(q=>q.type==='sign').sort((p,q)=>Math.hypot(p.x-e.x*16,p.y-e.y*16)-Math.hypot(q.x-e.x*16,q.y-e.y*16))[0];
  const ok=await poke(o),pg=st.dialog?st.dialog.pg:[],s=await read();A(m+(on?' 做完 ':' 之前 ')+s+' 頁行 '+pg.map(p=>p.length),ok&&s.includes(c[3])===!!on&&pg.every(p=>p.length<=4))}delete f()[c[1]]}
A('共 6 塊，實際 '+n,n===6);return L.join('\n');
