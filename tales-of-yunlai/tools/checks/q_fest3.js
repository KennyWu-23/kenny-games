G.noDraw=G.noAhead=true;const F_=st.flags;for(const q of ['lampHub','lampReed','lampThunder','lampSpring','lampPoplar','lampBell'])F_['s_'+q]=2;for(let i=0;i<6;i++)F_['qlamp'+i]=true;for(const b of ['bamboo','cellar','palace','fire','volcano','lava','icepalace','tomb','sandcity','tower','cave','poison','gearworks'])F_['boss_'+b]=true;
await go('hub',19,16);let mx=0;const iv=setInterval(()=>{if(st.fest)mx=Math.max(mx,st.ents.filter(e=>e.fest).length)},30);
let s='';for(let i=0;i<5&&F_.s_festival!==2;i++){s=await talk('tudi');L.push('  '+s.slice(0,60));await W(1500);s=await read();if(s)L.push('  … '+s.slice(0,60)+' … '+s.slice(-60))}
clearInterval(iv);A('燈會辦完 人數 '+mx,F_.s_festival===2&&mx===28);await W(1500);A('結束後恢復 fest='+!!st.fest+' mode='+st.mode,!st.fest&&st.mode==='play');
await go('hub',19,16);for(const id of ['fatkid','polegirl','beggar'])A(id+' 回到平常',!!npc(id)&&!npc(id).fest);return L.join('\n');
