// 銅哨兵守的東大街：照規矩走（敲鑼時才走、回頭就停）不會受傷；直接衝過去會被射。走過去之後打掉它
const p=st.p;let hit=0;const until=async(c,ms)=>{const a=st.t;while(!c()&&st.t-a<ms/1000)await W(16);return c()};
const down=c=>dispatchEvent(new KeyboardEvent('keydown',{code:c})),up=c=>dispatchEvent(new KeyboardEvent('keyup',{code:c}));
const run=async(careful)=>{await go('gearcity',38,14);p.inv=0;p.hp=p.maxHp=20;const G_=st.ents.find(e=>e.type==='gongman');st.ents=st.ents.filter(e=>!e.enemy||e===G_);await until(()=>G_.state==='beat',4000);let k='';const t0=st.t;const R=[[38,15],[35,15],[35,14],[33,14],[33,15],[31,15],[31,14]];let i=0;
 while(i<R.length&&st.t-t0<22){const X=R[i][0]*16+8,Y=R[i][1]*16+12;const go_=!careful||(G_.state==='beat'&&!(G_.beats===0&&G_.st>0.15));const w=!go_?'':Math.abs(X-p.x)>3?(X<p.x?'ArrowLeft':'ArrowRight'):Math.abs(Y-p.y)>3?(Y<p.y?'ArrowUp':'ArrowDown'):'';if(go_&&!w){i++;continue}if(w!==k){if(k)up(k);if(w)down(w);k=w}await W(12)}if(k)up(k);
 return [i===R.length,(20-p.hp)/2,(st.t-t0).toFixed(1),G_]};
const a=await run(true);A('照規矩走：到得了 '+a[0]+'、扣 '+a[1]+' 顆心、'+a[2]+' 秒',a[0]&&a[1]===0);
const e=a[3];let n=0;const t=st.t;while(!e.dead&&st.t-t<22){if(e.state==='beat'&&!(e.beats===0&&e.st>0.1)&&!(e.flash>0)){p.x=e.x;p.y=e.y+14;p.dir=1;D.attack();n++}await W(120)}A('打掉它：'+n+' 下、'+(st.t-t).toFixed(1)+' 秒、又扣 '+((20-p.hp)/2-a[1])+' 顆心',e.dead);
const b=await run(false);A('不管它直接走：扣 '+b[1]+' 顆心、'+b[2]+' 秒',b[1]>0);
return L.join('\n');
