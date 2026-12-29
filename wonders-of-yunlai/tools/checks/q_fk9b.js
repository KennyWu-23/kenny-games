G.noDraw=G.noAhead=true;const F=G.folk,F_=st.flags,Q=G.quests,tip=id=>{const q=(Q.QUEST||Q.LIST||[]).find(q=>q.id===id);return q?q.tip(F_):'?'};
// 打聽
const T=[['lampPoplar',0,'poplar',30,12,['oldchess','jargirl','fiddler'],['a_camel0','a_camel1','a_camel2']],['herbs',0,'poplar',30,12,['jargirl'],['a_date']],['herbs',0,'hotspring',20,10,['yamman'],['a_lotus']],['herbs',0,'drumvil',16,17,['herbboy'],['a_shroom']],['wolf','icepalace','hotspring',20,10,['shoveler'],['a_wolf']],['lampBell','gearworks','bellwork',22,12,['belltuner','coalboy','wheelbot'],['a_cog0','a_cog1','a_cog2']]];
for(const [q,b,m,x,y,ids,fl] of T){F_['s_'+q]=1;if(b)F_['boss_'+b]=true;await go(m,x,y);L.push('   '+q+' 前：'+tip(q));for(let i=0;i<ids.length;i++){const s=await talk(ids[i]);A(q+' '+ids[i]+' '+s.slice(0,30),F_[fl[i]]&&s.length>20);L.push('   → '+tip(q))}const s2=await talk(ids[0]);A(' 第二次講話不一樣 '+s2.slice(0,20),s2.length>5)}
F_.s_lampPoplar=F_.s_lampBell=0;F_.s_herbs=F_.s_wolf=0;
// 假夜明珠
await go('poplar',30,12);st.p.money=20;let s=await talk('gemman');A('錢不夠 '+s.slice(-24),st.p.money===20&&!F_.gem);st.p.money=40;await talk('gemman',1);A('選不用了 '+st.p.money,st.p.money===40&&!F_.gem);await talk('gemman');A('買了 '+st.p.money,st.p.money===10&&F_.gem===1);s=await talk('gemman');A('再講 '+s.slice(0,20)+' '+st.p.money,st.p.money===10);
await go('hub',19,16);await talk('fatkid',1);A('先不要',F_.gem===1);await talk('fatkid');A('換回 '+st.p.money,st.p.money===40&&F_.gem===2);s=await talk('fatkid');A('之後 '+s.slice(0,20)+' '+st.p.money,st.p.money===40);await go('poplar',30,12);s=await talk('gemman');A('老闆知道 '+s.slice(0,24),F_.gemTold);await talk('gemman');A('不再扣錢',st.p.money===40);
return L.join('\n');
