// q_keys.js：選單鍵預設 A（Esc 也能用）：開關選單、方向鍵走路、A 不會讓人往左走、改按鍵互換；舊設定自動換新預設（把 game.js 的設定那段拿出來跑）
const p=st.p,KE=(t,c)=>dispatchEvent(new KeyboardEvent(t,{code:c})),hold=async(c,ms)=>{KE('keydown',c);await W(ms);KE('keyup',c);await W(40)};
const cfg0=localStorage.getItem('yunlai_cfg');st.dialog=null;st.ents=st.ents.filter(e=>e.type!=='npc');
for(const c of['KeyA','Escape'])for(const d of['KeyA','Escape']){await hold(c,40);const o=!!st.pause;await hold(d,40);A(c+' 打開選單、'+d+' 關掉',o&&!st.pause)}
let x=p.x;await hold('ArrowLeft',300);A('← 往左走 '+(p.x-x).toFixed(0),p.x<x-5);x=p.x;await hold('ArrowRight',300);A('→ 往右走 '+(p.x-x).toFixed(0),p.x>x+5);
x=p.x;await hold('KeyA',200);A('按住 A 人不會動、選單有開',p.x===x&&!!st.pause);await hold('KeyA',40);
const src=await(await fetch(document.querySelector('script[src*="game.js"]').src)).text().catch(()=>''),a=src.indexOf('  const ACTS = [['),b=src.indexOf('  let keyWait = null;');
if(a<0||b<0)A('讀不到 game.js',0);else{const run=(save,ops)=>{let v=save;const ls={getItem:k=>k==='yunlai_cfg'?v:null,setItem:(k,s)=>v=s};return new Function('localStorage','down','ops',src.slice(a,b)+';ops&&ops(bindKey);return{CFG,KEY,kn}')(ls,{},ops)};
 const OLD={up:'KeyW',down:'KeyS',left:'KeyA',right:'KeyD',act:'KeyZ',magic:'KeyX',dash:'KeyC',red:'KeyV',green:'KeyB',fish:'KeyF',esc:'Escape',bgm:'KeyM'};
 let r=run(null);A('全新：選單 '+r.kn('esc')+'、左 '+r.kn('left'),r.KEY.KeyA==='esc'&&r.KEY.Escape==='esc'&&r.KEY.ArrowLeft==='left');
 r=run(JSON.stringify({bgm:3,sfx:4,keys:OLD}));A('舊設定沒改過按鍵：換成 '+r.kn('esc')+'，音量留著 '+r.CFG.bgm+'/'+r.CFG.sfx,r.KEY.KeyA==='esc'&&r.CFG.bgm===3&&r.CFG.sfx===4);
 r=run(JSON.stringify({keys:Object.assign({},OLD,{magic:'KeyQ'})}));A('舊設定改過按鍵：照他改的，不動',r.KEY.KeyA==='left'&&r.KEY.KeyQ==='magic'&&r.KEY.Escape==='esc');
 r=run(null,bk=>bk('left','KeyA'));A('把「左」改成 A：選單提示變成 '+r.kn('esc'),r.KEY.KeyA==='left'&&r.KEY.Escape==='esc'&&r.kn('esc')==='Esc');
 r=run(null,bk=>bk('esc','KeyQ'));A('選單改成 Q',r.KEY.KeyQ==='esc'&&r.KEY.Escape==='esc'&&!r.KEY.KeyA)}
if(cfg0==null)localStorage.removeItem('yunlai_cfg');else localStorage.setItem('yunlai_cfg',cfg0);
return L.join('\n');
