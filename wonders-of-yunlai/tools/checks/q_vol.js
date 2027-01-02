// q_vol.js：音量設定：新玩家預設 5 格；以前存的格數換成 5、關掉的維持關；新的存檔照玩家選的；M 鍵關掉再打開回到原本格數；真的傳到音樂
const C=G.dev.cfg,KE=(t,c)=>dispatchEvent(new KeyboardEvent(t,{code:c,cancelable:true})),tapK=async c=>{KE('keydown',c);await W(60);KE('keyup',c);await W(120)};
const old=localStorage.getItem('yunlai_cfg'),near=(a,b)=>Math.abs(a-b)<1e-6,src=await(await fetch(document.querySelector('script[src*="game.js"]').src)).text().catch(()=>''),a=src.indexOf('  const ACTS = [['),b=src.indexOf('  let keyWait = null;');
if(a<0||b<0)A('讀不到 game.js',0);else{const run=save=>new Function('localStorage','down',src.slice(a,b)+';return CFG')({getItem:k=>k==='yunlai_cfg'?save&&JSON.stringify(save):null,setItem(){}},{});
 let c=run(null);A('新玩家 '+c.bgm+'／'+c.sfx,c.bgm===5&&c.sfx===5);c=run({bgm:10,sfx:1,kv:3});A('舊設定換成預設 '+c.bgm+'／'+c.sfx,c.bgm===5&&c.sfx===5&&c.va===3);c=run({bgm:0,sfx:0,lastBgm:10,kv:3});A('關掉的還是關、打開回到 '+c.lastBgm,c.bgm===0&&c.sfx===0&&c.lastBgm===5);c=run({bgm:10,sfx:1,va:3,kv:3});A('新設定照選的 '+c.bgm+'／'+c.sfx,c.bgm===10&&c.sfx===1)}
st.dialog=null;st.pause=null;C.bgm=4;C.sfx=5;await W(120);A('4 格的音量 '+G.music.vol().toFixed(3),near(G.music.vol(),Math.pow(.4,1.5)));
await tapK('KeyM');A('M 關掉',C.bgm===0&&G.music.vol()===0);await tapK('KeyM');A('M 打開回到 4 格',C.bgm===4&&near(G.music.vol(),Math.pow(.4,1.5)));A('存下來的有標記',JSON.parse(localStorage.getItem('yunlai_cfg')).va===3);
if(old==null)localStorage.removeItem('yunlai_cfg');else localStorage.setItem('yunlai_cfg',old);return L.join('\n');
