// q_keys.js：WASD 和方向鍵都能走；Esc、Enter、1 都能開關選單；Ctrl 沒有作用；標題和對話時 Enter 是確定；改按鍵互換；舊設定自動換新預設
const p=st.p,KE=(t,c)=>dispatchEvent(new KeyboardEvent(t,{code:c,cancelable:true})),hold=async(c,ms)=>{KE('keydown',c);await W(ms);KE('keyup',c);await W(40)};
const cfg0=localStorage.getItem('yunlai_cfg');st.dialog=null;st.ents=st.ents.filter(e=>e.type!=='npc');
for(const c of['Escape','Enter','NumpadEnter','Digit1','Numpad1'])for(const d of['Escape','Enter','Digit1']){await hold(c,40);const o=!!st.pause;await hold(d,40);A(c+' 打開選單、'+d+' 關掉',o&&!st.pause)}
for(const[c,k,s]of[['ArrowLeft','x',-1],['KeyD','x',1],['KeyA','x',-1],['ArrowRight','x',1],['KeyS','y',1],['KeyW','y',-1],['ArrowDown','y',1],['ArrowUp','y',-1]]){const a=p[k];await hold(c,260);A(c+' 走 '+(p[k]-a).toFixed(0),(p[k]-a)*s>5&&!st.pause)}
await hold('ControlLeft',60);A('Ctrl 不開選單',!st.pause);
KE('keydown','KeyD');await W(60);dispatchEvent(new Event('blur'));await W(40);const x1=p.x;await W(200);A('切走視窗後不會一直走',Math.abs(p.x-x1)<1);KE('keyup','KeyD');
dispatchEvent(new Event('focus'));st.pause=null;// 上一步切走視窗會自動暫停，先關掉
await go('hub',21,18);await talk;const n=npc('tudi');if(n)await poke(n);if(st.dialog){const d=st.dialog;d.n=1e4;const i=d.i;await hold('Enter',40);A('對話時 Enter 換下一頁、不開選單',(st.dialog!==d||d.i>i)&&!st.pause)}else A('沒開到對話',0);st.dialog=null;
const src=await(await fetch(document.querySelector('script[src*="game.js"]').src)).text().catch(()=>''),a=src.indexOf('  const ACTS = [['),b=src.indexOf('  let keyWait = null;');
if(a<0||b<0)A('讀不到 game.js',0);else{const run=(save,ops)=>{let v=save;const ls={getItem:k=>k==='yunlai_cfg'?v:null,setItem:(k,s)=>v=s};return new Function('localStorage','down','ops',src.slice(a,b)+';ops&&ops(bindKey);return{CFG,KEY,kn}')(ls,{},ops)};
 const OLD={up:'KeyW',down:'KeyS',left:'KeyA',right:'KeyD',act:'KeyZ',magic:'KeyX',dash:'KeyC',red:'KeyV',green:'KeyB',fish:'KeyF',esc:'Escape',bgm:'KeyM'},V2=Object.assign({},OLD,{up:'ArrowUp',down:'ArrowDown',left:'ArrowLeft',right:'ArrowRight',esc:'KeyA'});
 const ok=r=>r.KEY.KeyA==='left'&&r.KEY.KeyW==='up'&&r.KEY.ArrowLeft==='left'&&['Escape','Enter','Digit1'].every(c=>r.KEY[c]==='esc')&&r.kn('esc')==='Esc';
 let r=run(null);A('全新的預設',ok(r));r=run(JSON.stringify({bgm:3,sfx:4,kv:2,keys:V2}));A('上一版沒改過按鍵：換成新的，音量換成新預設 '+r.CFG.bgm+'/'+r.CFG.sfx,ok(r)&&r.CFG.bgm===5&&r.CFG.sfx===5);
 r=run(JSON.stringify({keys:OLD}));A('更早的舊設定',ok(r));r=run(JSON.stringify({kv:2,keys:Object.assign({},V2,{magic:'KeyQ'})}));A('改過道具鍵：留著，其他換新',ok(r)&&r.KEY.KeyQ==='magic'&&!r.KEY.KeyX);
 r=run(JSON.stringify({kv:2,keys:Object.assign({},V2,{dash:'KeyD'})}));A('D 已經指定給衝刺：不搶',r.KEY.KeyD==='dash'&&r.KEY.ArrowRight==='right'&&r.KEY.KeyA==='left');
 r=run(JSON.stringify({kv:2,keys:Object.assign({},V2,{red:'Digit1'})}));A('以前把 1 給喝紅泉水：換回 V，1 開選單',r.KEY.KeyV==='red'&&r.KEY.Digit1==='esc'&&r.kn('red')==='V');
 r=run(JSON.stringify({kv:3,keys:V2}));A('新版自己選 A 當選單：不動',r.KEY.KeyA==='esc'&&r.KEY.Escape==='esc');r=run(null,bk=>bk('esc','KeyQ'));A('選單改成 Q',r.KEY.KeyQ==='esc'&&r.KEY.Escape==='esc'&&r.kn('esc')==='Q')}
if(cfg0==null)localStorage.removeItem('yunlai_cfg');else localStorage.setItem('yunlai_cfg',cfg0);
return L.join('\n');
