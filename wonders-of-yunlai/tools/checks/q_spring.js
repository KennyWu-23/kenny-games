// q_spring.js：道具打機關要「看起來打到就打到」：站在泉眼、毒瘴、毒菇旁邊每個高度和左右位置往它射，看有沒有反應（毒瘴洞）
const DT=[[0,1],[0,-1],[-1,0],[1,0]],p0=()=>st.p;
const shoot=async(item,x,y,d,ok)=>{const p=st.p;p.x=x;p.y=y;p.dir=d;p.mp=99;p.inv=999;p.item=item;st.ents=st.ents.filter(e=>e.type!=='shot'&&!e.enemy);const n=st.ents.length;D.useItem?D.useItem():await key('KeyX',30);for(let i=0;i<9&&!ok();i++)await W(40);return ok()};
const scan=async(name,item,m,tx,ty,c,w,done)=>{D.loadMap(m,tx+3,ty,0);scan.rm='';await W(300);const T=16,cx=tx*T+8,R=[];
 for(const d of[2,3,1,0])for(let o=-12;o<=12;o+=4){let hit=0,x,y; // o＝偏離中心多少；左右射時是腳的高低，上下射時是左右
  for(const k of[22,26,30,36]){x=d>1?cx-DT[d][0]*k:cx+o;y=d>1?ty*T+12+o:ty*T+10-DT[d][1]*k;if(D.canStand(x,y))break;x=null}
  if(x==null)continue;const rm=Math.floor(x/320)+','+Math.floor(y/192);if(rm!==scan.rm){scan.rm=rm;st.p.x=x;st.p.y=y;await W(900)}st.grid[ty][tx]=c;done.reset();const r=await shoot(item,x,y,d,()=>st.grid[ty][tx]!==c);R.push([d,o,r])}
 const NM=['往下','往上','往左','往右'];for(const d of[2,3,1,0]){const q=R.filter(r=>r[0]===d);if(q.length)A(name+' '+NM[d]+'：'+q.map(r=>r[1]+(r[2]?'✓':'✗')).join(' '),q.filter(r=>r[1]>=-12&&r[1]<=w[d>1?1:0]).every(r=>r[2]))}};
const F={reset(){for(const k of Object.keys(st.flags))if(/^(sw_|az_|bw_|mk_)/.test(k))delete st.flags[k]}};
for(const k of ['vase','fire','ice','water'])if(!st.p.items.includes(k))st.p.items.push(k);
await scan('泉眼','vase','bogcave',31,30,'*',[12,12],F);
await scan('毒瘴','vase','bogcave',4,42,'a',[12,8],F);
await scan('巨大毒菇','fire','bogcave',18,30,'(',[12,8],F);
return L.join('\n');
