G.noDraw=G.noAhead=true;const F=G.folk,F_=st.flags;let s;
// 阿快送信
for(const [q,m] of [['lampReed','reedbay'],['lampThunder','drumvil'],['lampSpring','hotspring'],['lampPoplar','poplar'],['lampBell','bellwork']]){await go('hub',19,16);A(m+' 還沒亮時阿快在雲來鎮',!!npc('courier'));F_['s_'+q]=2;await go('hub',19,16);A(' 亮了就不在雲來鎮',!npc('courier'));const e=G.maps[m];const c=e.ents.find(o=>o.id==='courier');await go(m,c.x|0,(c.y|0)+1);s=await talk('courier');A(m+' '+s.slice(0,24),F_['mail_'+m]);A(' 講完人還在',!!npc('courier'));}
await go('hub',19,16);for(const i of [1,2])await talk('courier',i===1?0:1);A('猜錯不算',!F_.lastmail);s=await talk('courier',2);A('猜對 '+s.slice(-30),F_.lastmail===1);await talk('courier');s=await talk('beggar');A('破碗爺 '+s.slice(0,40),F_.lastmail===2);s=await talk('beggar');A('之後照常 '+s.slice(0,24),s.length>4);s=await talk('courier');A('阿快之後 '+s.slice(0,24),s.length>4);
// 曲名
F_.s_festival=2;await go('poplar',30,12);await talk('fiddler',1);A('曲名 '+F_.tune,F_.tune===1);s=await talk('fiddler');A(s.slice(0,30),/趕路的人/.test(s));
// 換位置的人
for(const [m,id,x,y] of [['drumvil','mason',14,20],['hotspring','bathaunt',20,12],['poplar','camelman',30,12]]){for(const k of ['s_lampThunder','s_lampSpring','s_lampPoplar'])F_[k]=0;F_.cleared=false;await go(m,x,y);const a=npc(id)&&[npc(id).x/16,npc(id).y/16].map(v=>v.toFixed(1)).join();const n=st.ents.filter(e=>e.id===id).length;for(const k of ['s_lampThunder','s_lampSpring','s_lampPoplar'])F_[k]=2;D.syncEnts();const mid=st.ents.filter(e=>e.id===id).length;await go(m,x,y);const b=npc(id)&&[npc(id).x/16,npc(id).y/16].map(v=>v.toFixed(1)).join();A(id+' '+a+' → '+b+' 人數 '+n+'/'+mid,n===1&&mid===1&&a!==b)}
await go('hs_bath',9,7);A('泉娘在澡堂裡',!!npc('bathaunt'));
// 摸動物
for(const [m,k] of [['poplar','donkey'],['bellwork','napcat'],['hub','dog'],['reedbay','cat'],['drumvil','goat']]){await go(m,19,14);const e=st.ents.find(e=>e.type==='pet'&&e.k===k);if(!e){L.push('?? '+m+' 沒有 '+k+' 有 '+[...new Set(st.ents.filter(e=>e.type==='pet').map(e=>e.k))]);continue}let hit=0,said='';for(let i=0;i<4;i++){for(const d of [1,0,2,3])for(const r of [14,18]){const x=e.x-DV[d][0]*r,y=e.y-DV[d][1]*r;if(!D.canStand(x,y)||hit>i)continue;st.p.x=x;st.p.y=y;st.p.dir=d;if(D.tryInteract()&&!st.dialog)hit++;if(st.dialog)await read()}if(e.say)said=e.say;await W(300)}A('摸 '+k+' '+hit+' 次 '+said,hit>=3)}
return L.join('\n');
