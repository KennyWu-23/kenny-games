// q_fps.js：「每秒格數」：各種更新率的螢幕上，選 60 時每秒畫幾格、選不限時每秒畫幾格、遊戲時間有沒有走得一樣快；設定頁切換、存得起來
const c0=localStorage.getItem('yunlai_cfg');st.dialog=null;st.p.inv=999;
const row=async()=>{st.pause={sel:7};await key('KeyZ');const c=st.cfgUI;for(let i=0;i<4;i++)await key('ArrowDown');return c},cf=()=>JSON.parse(localStorage.getItem('yunlai_cfg')||'{}').fps;
await row();await key('ArrowRight');A('按一下變成不限 '+cf(),cf()===0);await key('KeyZ');A('再按一下變回 60 '+cf(),cf()===60);await key('ArrowLeft');A('左鍵也能切 '+cf(),cf()===0);await key('ArrowLeft');await key('Escape');A('關得掉設定頁',!st.cfgUI);await key('Escape');st.pause=null;await S(80);
G.noDraw=G.noAhead=true;let F=null,ts=performance.now()+50;window.requestAnimationFrame=c=>{F=c;return 1};while(!F)await S(5);
const run=(hz,jit)=>{let n=0;const t0=st.t,a=ts;for(let i=0;i<hz*4;i++){ts+=1000/hz;const f=F,b=st.t;f(ts+(jit?Math.random()*jit:0));if(st.t!==b)n++}return[n/4,(st.t-t0)/((ts-a)/1000)]};
const set=async v=>{window.requestAnimationFrame=c=>{F=c;return 1};st.cfgUI={sel:4};const tap=c=>{dispatchEvent(new KeyboardEvent('keydown',{code:c}));for(let i=0;i<10;i++){ts+=1000/60;const f=F;f(ts)}dispatchEvent(new KeyboardEvent('keyup',{code:c}))};if(cf()!==v)tap('ArrowRight');st.cfgUI=null;return cf()};
await set(60);for(const[hz,lo,hi]of[[60,59.4,60.6],[59.94,59,60.6],[75,58,61],[120,58,61],[144,58,61],[165,58,61],[240,58,61]]){run(hz);const[n,k]=run(hz,.4);A(`選 60，${hz} Hz 螢幕：每秒 ${n.toFixed(1)} 格、時間 ${k.toFixed(3)} 倍`,n>=lo&&n<=hi&&Math.abs(k-1)<.02)}
{run(30);const[n,k]=run(30);A(`選 60，電腦慢、只跑得到 30：每秒 ${n.toFixed(1)} 格`,Math.abs(n-30)<1&&Math.abs(k-1)<.02)}
A('切成不限',await set(0)===0);for(const hz of[60,144,240]){run(hz);const[n,k]=run(hz);A(`不限，${hz} Hz 螢幕：每秒 ${n.toFixed(1)} 格、時間 ${k.toFixed(3)} 倍`,Math.abs(n-hz)<1.5&&Math.abs(k-1)<.02)}
if(c0==null)localStorage.removeItem('yunlai_cfg');else localStorage.setItem('yunlai_cfg',c0);return L.join('\n')
