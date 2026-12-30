// q_ward.js：護身只在同一座迷宮裡有效：按錯不算、野外不算；被打、中毒、踩空、流沙都不扣；離開、讀檔、作夢都消失；存檔裡沒有
const p=st.p,KE=(t,c)=>dispatchEvent(new KeyboardEvent(t,{code:c,cancelable:true})),tap=async c=>{KE('keydown',c);await W(45);KE('keyup',c);await W(45)};
const SEQ=['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight'],type=async q=>{await tap('Escape');for(const c of q)await tap(c);const o=!!st.pause;st.pause=null;await W(40);return o};
const sock=()=>{p.inv=0;p.hp=p.maxHp=10;D.hurt(2,p.x+10,p.y);const a=10-p.hp;p.hp=10;p.inv=0;p.kt=0;return a};
await go('hub',19,16);st.dialog=null;await type(SEQ);A('鎮上按了沒用：扣 '+sock(),!st.ward&&sock()===2);
const en=G.maps.tower.ents.find(e=>e.type==='boss');D.loadMap('tower',5,57,1);await W(250);st.dialog=null;st.ents.forEach(e=>{if(e.enemy)e.dead=true});
await type(SEQ.slice(0,7).concat('ArrowLeft'));A('按錯一個沒用',!st.ward);await type(SEQ.slice(1));A('少按一個沒用',!st.ward);
const op=await type(['KeyW','KeyW','KeyS','KeyS','KeyA','KeyD','KeyA','KeyD']);A('WASD 也行，選單還開著、沒有動作',st.ward==='tower'&&op);A('被打扣 '+sock(),sock()===0);await tap('Escape');await tap('KeyM');st.pause=null;
p.hp=1;p.inv=0;D.hurt(4,p.x+5,p.y);A('剩半顆心也不會倒',p.hp===1&&!st.dialog);
D.loadMap('tower',en.x,en.y+4,1);await W(300);for(let i=0;i<60&&st.dialog;i++)await read();A('走進魔王房還在',st.ward==='tower'&&sock()===0);D.loadMap('tower',en.x,en.y+4,1);A('重新挑戰還在',st.ward==='tower');
D.loadMap('mountain',20,20,0);await W(80);A('離開迷宮就沒了：扣 '+sock(),!st.ward&&sock()===2);D.loadMap('tower',5,57,1);await W(80);A('再進來也沒有',!st.ward&&sock()===2);
for(const[m,t,c]of[['bogcave','p','毒沼'],['sandcity','y','流沙'],['gearworks',null,'踩空']]){const g=G.maps[m].base;let q=null;for(let y=3;y<g.length-2&&!q;y++)for(let x=2;x<g[0].length-2;x++){const k=G.tiles[g[y][x]]||{};if(t?g[y][x]===t&&g[y][x+1]===t&&g[y+1][x]===t&&g[y][x-1]===t&&g[y-1][x]===t:k.fall){q=[x,y];break}}if(!q){A(c+' 找不到格子',0);continue}
 for(const w of[0,1]){delete st.flags.poisonpearl;D.loadMap(m,q[0],q[1],1);st.ward=w?m:null;st.dialog=null;p.hp=p.maxHp=20;p.inv=0;p.kt=0;p.x=q[0]*16+8;p.y=q[1]*16+11;let low=20;for(let i=0;i<50;i++){await W(100);st.ents.forEach(e=>{if(e.enemy)e.dead=true});if(p.hp<low)low=p.hp;st.dialog=null}A(c+(w?'（護身）':'（平常）')+' 扣 '+(20-low),w?low===20:low<20)}}
D.loadMap('tower',5,57,1);await W(60);st.ward='tower';A('存檔資料裡沒有',!JSON.stringify([st.flags,p]).includes('ward'));
return L.join('\n');
