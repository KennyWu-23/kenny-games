// q_eater.js：荒墳坡墓門——點燭台，霧鬼把火吞走；火被叼走時點不著；打掉一半逃到第二個地方；打倒後火回到燭台；兩座都亮才開門；離開再回來還在
const FL=st.flags,P=st.p,T=16;FL.boss_icepalace=true;const at=(x,y)=>st.grid[y][x],eat=x=>st.ents.find(e=>e.eater&&!e.dead&&e.eater.lamp[0]===x);
const clr=()=>{st.ents.forEach(e=>{if(e.enemy&&!e.eater)e.dead=true});P.inv=999;P.hp=P.maxHp;P.mp=100};
P.items=(P.items||[]).concat(['fire','mirror']);
await go('grave',20,7);clr();st.dialog=null;await W(300);
D.lightBrazier(18,4);A('點著了，霧鬼冒出來',at(18,4)==='V'&&!!eat(18));await W(1100);let e=eat(18);A('火被吞掉、燭台熄了',at(18,4)==='U'&&e.flame&&e.state==='flee');
D.lightBrazier(18,4);A('火被叼走時點不著、不會多一隻',at(18,4)==='U'&&st.ents.filter(o=>o.eater&&!o.dead).length===1);
{const T0=st.t;while(e.state==='flee'&&st.t-T0<8)await W(50);A('飄到第一個躲的地方（西邊墳地）',Math.hypot(e.x-9*T-8,e.y-10*T-14)<8);}
P.x=20*T;P.y=9*T;await W(1500);A('主角離得遠時牠不會跟過來',Math.hypot(e.x-9*T-8,e.y-10*T-14)<8);
P.x=e.x+30;P.y=e.y;D.damage(e,1,P.x,P.y,'swing');A('躲著的時候打不到',e.hp===4);await W(900);const s1=e.state;{const T0=st.t;while(e.state!=='tired'&&st.t-T0<4)await W(20);}A('靠近會撲、撲完喘氣 '+s1,e.state==='tired');
D.damage(e,9,P.x,P.y,'swing');A('打掉一半：逃到第二個地方',!e.dead&&e.state==='flee'&&e.n===1);await W(300);
{const T0=st.t;while(e.state==='flee'&&st.t-T0<8)await W(50);A('第二個躲的地方到得了',Math.hypot(e.x-6*T-8,e.y-21*T-14)<8&&(D.canStand(e.x+20,e.y)||D.canStand(e.x-20,e.y)));}
D.damage(e,2,P.x,P.y,'mirror');A('照妖鏡照得出來、打得到',e.dead||!e.mist);if(!e.dead){await W(260);D.damage(e,2,P.x,P.y,'swing');}A('打倒後火回到燭台',e.dead&&at(18,4)==='V'&&FL.lt_grave_18_4===true);A('只亮一座門還沒開',at(20,3)==='Z');
await go('hub',19,14);await go('grave',20,7);clr();await W(200);A('離開再回來：左邊還亮著',at(18,4)==='V'&&!eat(18));
D.lightBrazier(23,4);await W(500);A('右邊剛點著那一下，門不會誤開',at(20,3)==='Z');await W(700);e=eat(23);{const T0=st.t;while(e.state==='flee'&&st.t-T0<8)await W(50);}A('右邊那隻躲到東邊墳地',Math.hypot(e.x-31*T-8,e.y-10*T-14)<8);
D.damage(e,2,P.x,P.y,'mirror');await W(300);A('照妖鏡一照也會逃到第二個地方',e.n===1);{const T0=st.t;while(e.state==='flee'&&st.t-T0<8)await W(50);}D.damage(e,2,P.x,P.y,'mirror');await W(300);if(!e.dead)D.damage(e,3,P.x,P.y,'swing');await W(200);A('兩座都亮：石板移開',at(20,3)==='S'&&FL.lg_grave0===true);
await go('grave',20,7);A('重進地圖門還開著',at(20,3)==='S');
return L.join('\n')
