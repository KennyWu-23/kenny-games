// q_tudi.js：土地公只在第一次見面、每打倒一隻魔王後第一次回去找他時補滿；其他時候不補。客棧照樣補滿
// 打倒青竹妖後土地公先講燈會、老闆娘先託送信，所以各多講一次
const P=st.p,FL=st.flags,HG={};const low=()=>{P.hp=2;P.mp=5};const full=()=>P.hp===P.maxHp&&P.mp===100;
const tk=async()=>{st.dialog=null;await poke(npc('tudi'));const s=await read(0);await W(300);if(st.dialog)await read(0);await W(200);st.hold=null;return s};
P.gourds=P.gourds.map(()=>0);await go('hub',19,14);
low();let s=await tk();A('第一次見面：補滿',full(),s.slice(-30));
low();s=await tk();A('再講一次：不補',!full()&&P.hp===2,s.slice(-30));A('改叫人去客棧',/客棧/.test(s),s.slice(-40));
const B=['cellar','palace','lavacave','icepalace','tomb','sandcity','tower','bogcave','gearworks'];
for(const b of B){FL['boss_'+b]=true;if(b==='cellar')FL.token=true;if(b==='cellar')await tk();low();await tk();const a=full();low();await tk();A('打倒 '+b+'：第一次補、第二次不補',a&&!full(),P.hp)}
FL.gateOpen=true;low();s=await tk();A('只是石獅讓路：不補',!full());
FL.boss_cloudpalace=true;low();s=await tk();A('破關後第一次：補滿',full(),s.slice(-20));low();s=await tk();A('破關後再講：不補',!full());
FL.tudiHeal=0;FL.boss_cloudpalace=false;FL.boss_gearworks=false;FL.tudiSaid='boss_gearworks';low();s=await tk();A('下一站沒變、但有新打倒的（沒照順序打）：也補',full(),s.slice(0,30));
await go('inn',10,6);P.money=50;low();st.dialog=null;await poke(npc('innkeeper'));await read(0);await W(300);await poke(npc('innkeeper'));await read(0);await W(1500);A('客棧住一晚：補滿、扣 10 兩',full()&&P.money===40,P.money);
return L.join('\n')
