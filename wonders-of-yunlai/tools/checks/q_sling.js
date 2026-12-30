// 彈弓屋「神射手」：在真的遊戲裡玩幾局，照當下速度抓提前量、手不抖的假人，應該大多打得中（練得起來）；燈籠真的忽快忽慢、比老手快
f().metOwner=true;await go('shop',10,8);let hit=0,shot=0,n=0;const t0=performance.now(),sp=[];
while(performance.now()-t0<36000){st.p.money=100;await talk0();if(!st.mini)break;n++;const m=st.mini,side=[];let last=m.shots,h=0;
 while(st.mini===m){const T=m.targets,o=T.map(q=>q.x),a=m.t;await S(4);const d=m.t-a;if(d<=0)continue;T.forEach((q,i)=>{const v=(q.x-o[i])/d;if(q.x>50&&q.x<270&&d>0.01)sp.push(Math.abs(v)/Math.abs(q.v));const e=q.x+v*0.455-168,w=side[i];side[i]=Math.sign(e);if(m.t>0.8&&!q.lit&&!m.stones.length&&m.shots&&w&&w!==side[i]&&Math.sign(v)===side[i]){dispatchEvent(new KeyboardEvent('keydown',{code:'KeyZ'}));setTimeout(()=>dispatchEvent(new KeyboardEvent('keyup',{code:'KeyZ'})),25)}});h=m.hits}
 hit+=h;shot+=3;await read()}
async function talk0(){const o=npc('owner');await poke(o);for(let i=0;i<60&&st.dialog&&!st.mini;i++){const d=st.dialog;d.n=1e4;if(d.choices&&d.i===d.pg.length-1)d.sel=2;await key('KeyZ',20);await S(30)}}
const lo=Math.min(...sp.filter(v=>v<3)),hi=Math.max(...sp.filter(v=>v<3));A('玩了 '+n+' 局、打中 '+hit+'／'+shot,n>=2&&hit/shot>=0.7);A('忽快忽慢 '+lo.toFixed(2)+'～'+hi.toFixed(2)+' 倍',lo<0.85&&lo>0.4&&hi>1.15&&hi<1.7);
return L.join('\n');
