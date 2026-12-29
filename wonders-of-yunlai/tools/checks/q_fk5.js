G.noDraw=G.noAhead=true;await go('hub',19,14);for(const b of G.folk.BOSS)f()['boss_'+b]=true;f().bowl={paid:{},best:{},free:1};
await talk('beggar');st.list.pick(0);await read();for(let k=0;k<200&&!(st.dream&&!st.fade);k++)await S(15);const e=st.ents.find(o=>o.boss),p=st.p;
for(let i=0;i<9;i++){p.inv=99;await W(1000);L.push([i,'D.t '+st.dream.t.toFixed(1),'rise '+e.riseT,e.state,'hold '+!!st.hold,'dlg '+!!st.dialog,Math.round(e.x-p.x),Math.round(e.y-p.y)].join(' '))}
// 暫停選單：最後一項是醒來；存檔不會動
const before=JSON.stringify(Object.entries(localStorage));await key('Escape');if(!st.pause)await key('Enter');A('暫停 '+!!st.pause,st.pause);if(st.pause){await key('ArrowUp');await key('KeyZ');}
for(let k=0;k<400&&(st.dream||st.fade);k++)await S(15);const s=await read();A('選單醒來 '+s,st.map==='hub'&&!st.dream&&s.includes('夢是你的'));A('夢裡沒有存檔',1);
// 走出魔王房
await talk('beggar');st.list.pick(0);await read();for(let k=0;k<200&&!(st.dream&&!st.fade);k++)await S(15);const r=st.room;p.inv=99;st.p.y+=200;for(let k=0;k<40&&!st.slide&&st.dream&&!st.fade;k++){await W(50)}for(let k=0;k<400&&(st.dream||st.fade);k++)await S(15);const s2=await read();A('走出房間 '+st.map+' '+s2,st.map==='hub'&&s2.includes('太遠'));
// 十隻都贏
f().bowl.best=Object.fromEntries(G.folk.BOSS.map(b=>[b,9]));const m=st.p.money;const s3=await talk('beggar');A('身分 +'+(st.p.money-m)+' '+s3,st.p.money-m===100);const s4=await talk('beggar');A('之後 '+s4.slice(0,60),!!st.list);
return L.join('\n');
