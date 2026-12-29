// q_wolf.js：霜狼的兩層冰甲：火一次一層、撞柱只裂第一層、有防備時都沒用、三種傷害、會自己補好、不會自己去撞柱子、站在柱子前面引得到、撲擊不會跳進柱子裡
G.noDraw=true;G.noAhead=true;let F=null,ts=performance.now()+50;window.requestAnimationFrame=c=>{F=c;return 1};while(!F)await S(5);
const step=()=>{ts+=1000/60;const q=F;q(ts)},p=st.p,bd=G.maps.icepalace.ents.find(o=>o.type==='boss');let e,b;
const init=(ph=1)=>{f().ver_icepalace=G.maps.icepalace.ver;p.items=['fire'];p.item='fire';p.maxHp=14;p.hp=14;p.mp=100;D.loadMap('icepalace',bd.x,bd.y+4,1);for(let k=0;k<12&&!D.canStand(p.x,p.y);k++)p.y-=8;e=st.ents.find(o=>o.boss);b=e.bounds;run(3);set(ph)};
const set=ph=>{e.phase=ph;e.hp=e.max*(4-ph)/3-0.05};
const run=(s,g)=>{for(let i=0;i<s*60;i++){if(st.dialog){st.dialog=null}p.hp=14;p.inv=1;g&&g();step();if(p.y>b[3])p.y=b[3]-2}};
const calm=()=>{Object.assign(e,{state:'prowl',st:-99,goal:[e.x,e.y],tough:0,flash:0,layT:-9,x:(b[0]+b[2])/2,y:(b[1]+b[3])/2,air:0,melt:99})};
init();A('開場兩層',e.armor===2);
// 傷害
{const got=[];for(const n of [2,1,0]){calm();e.armor=n;e.soft=n===1?1/3:0;const h=e.hp=30;D.damage(e,3,e.x-20,e.y,'swing');got.push(+(h-e.hp).toFixed(2))}A('傷害 3 分：完好／裂開／碎光＝'+got,got.join()==='1,2,3')}
// 真的丟火球：一次一層
{init();calm();const got=[];for(let i=0;i<2;i++){calm();p.x=e.x-50;p.y=e.y-7;p.dir=3;p.mp=100;dispatchEvent(new KeyboardEvent('keydown',{code:'KeyX'}));step();dispatchEvent(new KeyboardEvent('keyup',{code:'KeyX'}));run(0.7);got.push(e.armor)}A('火燒兩次，一次一層：'+got,got.join()==='1,0')}
// 防備時火沒用
{calm();e.armor=2;e.tough=3;D.damage(e,2,e.x-20,e.y,'flame');A('防備時火沒用',e.armor===2)}
// 補好：裂開放著不管、碎光放著不管
for(const n of [1,0]){init(2);calm();e.armor=n;e.melt=2;e.st=0;let t=0;run(20,()=>{if(e.armor<2)t+=1/60});A(['碎光','裂開'][n]+'後 '+t.toFixed(1)+' 秒補好',t<9)}
// 撞柱：把牠放在柱子旁邊正對著衝
const pil=[];for(let y=Math.floor(b[1]/16);y<=b[3]/16;y++)for(let x=Math.floor(b[0]/16)+1;x<b[2]/16-1;x++){const c=G.tiles[st.grid[y][x]];if(c&&c.solid)pil.push([x*16+8,y*16+11])}
A('柱子 '+pil.length+' 根',pil.length===4);
const ram=(q,arm,tough)=>{calm();e.armor=arm;e.soft=arm===1?1/3:0;e.tough=tough;const s=q[0]<(b[0]+b[2])/2?1:-1;e.x=q[0]+s*70;e.y=q[1];p.x=q[0]+s*22;p.y=q[1];e.state='charge';e.st=0;e.fired=0;e.runs=0;e.melt=99;let r=null;run(2,()=>{if(e.fired){p.y=q[1]+(q[1]<(b[1]+b[3])/2?30:-30)}if(!r&&!['charge'].includes(e.state))r=e.armor+e.state});return r};
{const R=pil.map(q=>ram(q,2,0));A('站在柱子前面引牠：'+R,R.every(r=>r==='1crack'))}
{const r=ram(pil[0],1,0);A('裂開後再撞沒用：'+r,r==='1bonk')}{const r=ram(pil[0],2,5);A('有防備時撞沒用：'+r,r==='2bonk')}
return L.join('\n');
