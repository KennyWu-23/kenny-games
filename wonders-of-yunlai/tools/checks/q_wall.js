// q_wall.js：主角貼著上面的牆站時，每種道具往左右射都要飛得出去（毒瘴洞源頭②那間）
D.loadMap('bogcave',31,27,0);await W(700);const p=st.p;let y=0,x=31*16+8;for(let k=30*16;k>24*16;k-=0.5)if(D.canStand(x,k))y=k;else break;
for(const it of['vase','fire','water','ice','fan','ring']){if(!p.items.includes(it))p.items.push(it);for(const d of[2,3]){p.x=x;p.y=y;p.dir=d;p.mp=99;p.inv=999;p.item=it;st.ents=st.ents.filter(e=>!['shot','ring'].includes(e.type)&&!e.enemy);await key('KeyX',20);let far=0;for(let i=0;i<9;i++){const s=st.ents.find(e=>e.type==='shot'||e.type==='ring');if(s)far=Math.max(far,Math.abs(s.x-x));await W(30)}A(it+(d>2?' 往右':' 往左')+' 飛 '+Math.round(far)+' y'+y,far>24)}}
return L.join('\n');
