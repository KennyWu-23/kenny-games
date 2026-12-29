G.noDraw=G.noAhead=true;
await go('hub',19,14);const IDS=['sugarman','beggar','waterboy','washmaid','beanaunt','fatkid','polegirl','watchman','courier','villager'];
st.p.money=50;st.p.hp=st.p.maxHp-4;
for(const id of IDS){if(id==='beggar')continue;const m=st.p.money,h=st.p.hp;const s=await talk(id);A(id+' '+st.p.money+'/'+m+' hp'+h+'>'+st.p.hp+' '+s.slice(0,70),s.length>5&&st.mode==='play')}
A('更夫會再睡著 '+npc('watchman').spr,1);await W(4000);A('更夫 '+npc('watchman').spr,npc('watchman').spr==='watchman');
await go('inn',8,8);const s=await talk('peddler');A('行商 '+s.slice(0,60),s.length>5);
return L.join('\n');