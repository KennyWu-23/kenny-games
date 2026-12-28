const I0=0;
G.noDraw=G.noAhead=true;const B=G.folk.BOSS;
await go('hub',19,14);st.p.money=100;st.p.hp=5;st.p.mp=33;
let s=await talk('beggar',1);A('不給 '+s.slice(-40),!f().bowl&&st.p.money===100);
s=await talk('beggar');A('給 10 兩 '+s,f().bowl&&st.p.money===90);
s=await talk('beggar');A('還沒打過王 '+s.slice(0,40),!st.list);
for(const b of B)f()['boss_'+b]=true;f()['open_cellar_x']=1;f().playT=100;
const pickD=async i=>{await talk('beggar');if(!st.list){A('沒有清單',0);return}st.list.sel=i;const m=st.p.money;st.list.pick(i);await read();for(let k=0;k<200&&!(st.dream&&!st.fade);k++)await S(15);return m-st.p.money};
const snap=()=>{const p=Object.assign({},st.p);for(const k of ['inv','anim','walkN','t','face','idle','safe','x','y','dir'])delete p[k];const g=JSON.parse(JSON.stringify(f()));delete g.bowl;delete g.playT;return JSON.stringify([p,g])};
const wakeW=async()=>{for(let k=0;k<400&&(st.dream||st.fade);k++)await S(15);return await read()};
for(let i=I0;i<I0+5;i++){
 const o=npc('beggar');near(o);await W(50);st.dialog=null;const a=snap();const cost=await pickD(i);const boss=st.ents.find(e=>e.boss&&!e.guard);
 if(!boss){A(B[i]+' 沒有魔王 '+st.map,0);continue}
 const ok1=st.map===B[i]&&st.p.hp===st.p.maxHp&&st.p.mp===100&&D.canStand(st.p.x,st.p.y)&&Math.hypot(st.p.x-boss.x,st.p.y-boss.y)<170&&st.p.safe;
 await W(4200);const sv=JSON.stringify(Object.keys(localStorage).map(k=>localStorage[k].length));
 if(i%3===0){st.p.money+=9;st.p.hp=1;st.p.inv=0;D.playerDown()}else{boss.hp=0;boss.dying=0.1;await W(500)}
 const w=await wakeW();const b=snap();
 A(B[i]+' 花'+cost+' 進'+ok1+' 回'+(st.map)+' 還原'+(a===b||a.replace(/"money":\d+/,'')===b.replace(/"money":\d+/,''))+' $'+st.p.money+' '+w.slice(0,44),ok1&&st.map==='hub'&&!st.dream&&st.mode==='play'&&a.replace(/"money":\d+/,'')===b.replace(/"money":\d+/,''));
 if(a.replace(/"money":\d+/,'')!==b.replace(/"money":\d+/,''))L.push(a.slice(0,900)+'\n'+b.slice(0,900));
}
L.push(JSON.stringify(f().bowl)+' $'+st.p.money);
return L.join('\n');
