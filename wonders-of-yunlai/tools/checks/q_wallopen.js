// q_wallopen.js：機關樓羅盤那間：打開關之後，牆的畫面多久會真的消失、會不會卡一下
D.loadMap('gearworks',85,17,0);await W(1200);st.ents=st.ents.filter(e=>!e.enemy);const p=st.p;p.items.push('ring');Object.assign(p,{inv:99,item:'ring',x:91*16-6,y:18*16+14,dir:3});await W(500);
const cv=document.querySelector('canvas');let last=performance.now(),mx=0,go=1;const f=()=>{const n=performance.now();mx=Math.max(mx,n-last);last=n;if(go)requestAnimationFrame(f)};requestAnimationFrame(f);
await key('KeyX',40);const t0=performance.now();while(!st.flags.sw_gearworks_97_18&&performance.now()-t0<4000)await S(20);A('開關打中',!!st.flags.sw_gearworks_97_18);const t1=performance.now();await S(80);while(G.world.pending()&&performance.now()-t1<20000)await S(30);go=0;
A('牆消失花了 '+((performance.now()-t1)/1000).toFixed(1)+' 秒，最長一格 '+Math.round(mx)+' 毫秒',performance.now()-t1<20000);
return L.join('\n');
