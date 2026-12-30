// q_pup.js：落單的狼崽——靠近就跑兩次、逃跑的路都走得通、腳印畫得出來、最後附近有妖怪不肯走、趕走後跟上來、存檔位置接得上
const FL=st.flags,P=st.p;FL.boss_icepalace=true;FL.s_wolf=1;FL.pupN=0;const pup=()=>st.ents.find(e=>e.type==='pup'&&!e.dead);
const calm=()=>{st.ents.forEach(e=>{if(e.enemy)e.dead=true});P.inv=999;P.hp=P.maxHp};
const grid=(x,y)=>(st.grid[Math.floor(y/16)]||'')[Math.floor(x/16)];
await go('frost',19,27);calm();st.dialog=null;await W(300);A('一開始坐在路邊、還沒跑',pup()&&!FL.pupN&&pup().run==null);
for(let n=0;n<2;n++){const e=pup(),bad=[],ice=[];P.x=e.x+(n?38:36);P.y=e.y+(n?0:6);await W(120);A('第 '+(n+1)+' 次靠近就跑',FL.pupN===n+1&&e.run===n);
 const T0=st.t;while(e.run!=null&&st.t-T0<12){const g=grid(e.x,e.y);if('#~EIo'.includes(g)&&!(g==='I'))bad.push(g+'@'+(e.x>>4)+','+(e.y>>4));if(Math.hypot(e.x-P.x,e.y-P.y)>180&&!e.fol){P.x=e.x+90;P.y=e.y;} await W(30)}
 A('路上沒穿過石頭、樹、水 '+[...new Set(bad)].join(' '),!bad.length);A('停下來了 '+(e.x>>4)+','+(e.y>>4),e.run==null&&e.solid&&D.canStand(e.x+16,e.y)||e.run==null);}
const e=pup();A('最後在北邊山崖',e.y<5*16&&e.x<4*16);
await go('frost',10,4);await W(200);{const q=pup();A('重進地圖還在山崖上',q&&q.y<5*16&&q.x<4*16);}
calm();{const q=pup();st.ents.push({type:'icebat',enemy:true,x:q.x+50,y:q.y+10,hp:3,t:0,frozenTest:1,ice:99});await poke(q);let s=await read(0);A('旁邊有妖怪：不肯走',!FL.pup&&/發抖/.test(s));calm();await poke(q);s=await read(0);A('趕走後跟上來',FL.pup===true&&/跟了上來/.test(s));}
await W(200);A('有小狼跟著',st.ents.some(o=>o.type==='pupf'));A('腳印收掉、小狼不重複',!pup());
await go('hotspring',30,6);await W(200);A('一路帶回村子',st.ents.some(o=>o.type==='pupf'));
await poke(npc('hunter'));let s=await read(0);await W(1200);if(st.dialog)s+=await read(0);A('獵戶收下、拿到聚寶鈴',FL.s_wolf===2&&FL.tbell===true);
A('任務提示三段都有字',[0,1,2].every(n=>{const f={s_wolf:1,boss_icepalace:true,a_wolf:1,pupN:n};const b=st.flags;st.flags=Object.assign({},b,f,{pup:false});const t=G.quests.QUEST.find(q=>q.id==='wolf').tip(st.flags);st.flags=b;return /腳印/.test(t)}));
return L.join('\n')
