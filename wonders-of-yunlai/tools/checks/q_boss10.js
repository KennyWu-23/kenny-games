// 自動打十隻魔王：照實際進度給心數、燈籠、法寶，像人一樣有反應時間地躲招、用法寶破防、打破綻。CFG：[{i:第幾隻(0起),hero,runs,max,ex:碎片多換到的心}]
const CFG=__CFG__;
G.noDraw=true;G.noAhead=true;let F=null,ts=performance.now()+50;window.requestAnimationFrame=c=>{F=c;return 1};while(!F)await S(5);
const step=()=>{ts+=1000/60;const f=F;f(ts)},held={};
const set=(c,v)=>{if(!!held[c]===!!v)return;held[c]=v;dispatchEvent(new KeyboardEvent(v?'keydown':'keyup',{code:c}))};
const tap=c=>{set(c,true);step();set(c,false)};
const move=(dx,dy)=>{set('ArrowRight',dx>0);set('ArrowLeft',dx<0);set('ArrowDown',dy>0);set('ArrowUp',dy<0)};
const face=d=>{move(DV[d][0],DV[d][1]);step();step();move(0,0)};
const DIR9=[[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
const FL='cellar palace lavacave icepalace tomb sandcity tower bogcave gearworks cloudpalace'.split(' ');
const IT='bomb water fire mirror lamp fan flag vase ring'.split(' ');
const H=Math.hypot,TT=(X,Y)=>G.tiles[(st.grid[Math.floor(Y/16)]||[])[Math.floor(X/16)]]||{};
const line=(ox,oy,ux,uy,len,x,y)=>{const k=Math.max(0,Math.min(len,(x-ox)*ux+(y-oy)*uy));return H(x-ox-ux*k,y-oy-uy*k)};
for(const c of CFG){const R=[],map=c.map||FL[c.i],bd=G.maps[map].ents.find(o=>o.type==='boss'&&(c.kind?o.kind===c.kind:!o.guard));
 for(let r=0;r<c.runs;r++){
  for(const k in st.flags)if(/^clr_|^bk_|^sl_|^boss_|^lt_|^back_/.test(k))delete st.flags[k];FL.slice(0,c.i).forEach(k=>st.flags['boss_'+k]=true);st.flags.lampN=9;st.flags['ver_'+map]=G.maps[map].ver;if(c.i>=8)st.flags.poisonpearl=true;
  const p=st.p;p.hero=c.hero;p.maxHp=8+2*(c.i+(c.ex||0));p.hp=p.maxHp;p.mp=100;p.items=IT.slice();p.item='bomb';p.kt=0;p.atk=0;p.whirl=0;st.dialog=null;st.hold=null;st.shardT=0;st.fade=null;st.endT=0;
  let py=bd.y+4;D.loadMap(map,bd.x,py,1);for(let k=0;k<12&&!D.canStand(p.x,p.y);k++)p.y-=8;p.inv=0;
  const e=st.ents.find(o=>o.boss);if(!e){L.push('沒有魔王 '+map);break}if(c.hps&&c.hps[c.i])e.hp=e.max=c.hps[c.i];
  const K=e.kind,b=e.bounds,t0=st.t;let hits=0,lost=0,dead=0,lastHp=p.hp,dec=0,dir=[0,0],lastE=e.hp,open=0,cyc=0,wasOpen=false,ref=0,mpT=0,n=0,gold=0,green=0,wd=0,tin={},stage=[];
  const safe=(x,y)=>D.canStand(x,y)&&x>b[0]+4&&x<b[2]-4&&y>b[1]+6&&y<b[3]-1&&![[-5,0],[5,0],[-5,-6],[5,-6]].some(([a,q])=>{const t=TT(x+a,y+q);return t.lava||t.tide||t.fall||t.door})&&!(TT(x,y-3).poison&&K==='toad'&&!TT(p.x,p.y-3).poison);
  const back=()=>{let bq=1e9,q=null;for(let y=b[1]+8;y<b[3];y+=8)for(let x=b[0]+8;x<b[2];x+=8)if(safe(x,y)){const d=H(x-p.x,y-p.y);if(d<bq&&H(x-e.x,y-e.y)>44){bq=d;q=[x,y]}}return q};if(!safe(p.x,p.y)){const q=back();if(q)[p.x,p.y]=q}
  const LH=G.lampHp?G.lampHp[c.hero]:[p.maxHp-2,p.maxHp-1],lampG=()=>c.i>=3-(c.hero?1:0)&&p.hp>=LH[0],cres=()=>c.i>=5-(c.hero?1:0)&&p.hp>=LH[1]; // G.lampHp：燈籠亮的固定心數（舊版沒有，照滿血算）
  while(!e.dying&&!e.dead&&st.t-t0<(c.max||200)){
   if(st.dialog){st.dialog.n=1e4;tap('KeyZ');continue}
   if(p.hp<lastHp){hits++;lost+=lastHp-p.hp;const nr=st.ents.filter(o=>o!==e&&!o.dead&&(o.type==='shot'&&!o.friendly||o.type==='spike'||o.type==='thunder'||o.type==='trap'||o.type==='wave'||o.enemy)&&H(o.x-p.x,o.y-p.y)<26).sort((a,b)=>H(a.x-p.x,a.y-p.y)-H(b.x-p.x,b.y-p.y))[0],w_=st.ents.some(o=>o.type==='puddle'&&!o.dead&&Math.abs(p.x-o.x)<14&&Math.abs(p.y-o.y)<8)&&lastHp-p.hp===1?'POOL':H(e.x-p.x,e.y-p.y)<30?e.state+(e.fired?'!':''):(TT(p.x,p.y-2).poison?'BOG':0)||(nr?'*'+(nr.kind||nr.type):e.state+'~');tin[w_]=(tin[w_]||0)+1}
   if(!st.ents.includes(e)){L.push('!! 魔王被換掉了');break}
   if(p.hp<=(G.maps[map].bossDmg||2)+1){dead++;p.hp=p.maxHp}lastHp=p.hp;n++;if(lampG())gold++;if(cres())green++;if(st.t-t0>(c.dbg||200)&&n%120===0&&stage.length<4)stage.push([Math.round(st.t-t0),e.state,+e.st.toFixed(1),'ph'+e.phase,+e.hp.toFixed(1),e.elem,'t'+(e.tough||0).toFixed(1),Math.round(e.x)+','+Math.round(e.y),'p'+Math.round(p.x)+','+Math.round(p.y),'mp'+Math.round(p.mp),'d'+dir,safe(p.x,p.y),'ents'+st.ents.length,'idx'+st.ents.indexOf(e),JSON.stringify(Object.fromEntries(Object.entries(st).filter(([k,v])=>v&&['number','string','boolean'].includes(typeof v)))),JSON.stringify(Object.fromEntries(Object.entries(e).filter(([k,v])=>typeof v==='number'))),st.ents.map(o=>o.type+(o.dead?'x':'')+(o.kind||'')).join(',').slice(0,300)].join(' '));
   if(e.hp<lastE)lastE=e.hp;
   if(p.mp<25){mpT+=1/60;if(mpT>4){p.mp=80;ref++;mpT=0}}else mpT=0;   // 法力用光 4 秒：當作打破罐子或喝藍瓶
   const s=e.state,hit=!e.under&&(K==='bamboo'?s!=='rise':K==='crow'?true:!['rise','shift'].includes(s)),part=e.part&&!e.part.dead?e.part:null,calm=!(e.wake>0)&&['stun','fall','jam','pant','choke','blown','daze'].includes(s)||K==='wolf'&&(s==='stagger'||s==='pounce'&&e.fired===2)||(K==='crow'&&s==='fall');
   const weak=hit&&(K==='crow'?calm:K==='bamboo'?true:K==='wolf'?!e.armor:K==='general'?!!e.lit:K==='toad'?['stun','choke'].includes(s)||!e.bog:K==='queen'?s==='stun'||s==='daze':K==='demon'?s==='stun'||e.phase===1&&!e.barrier&&e.layers<=0:K==='mecha'?s==='jam'||!e.arms:s==='stun'),guard=e.tough>0&&!(K==='wolf'&&c.lure);if(weak||part){open++;if(!wasOpen)cyc++}wasOpen=weak||!!part;
   if(p.y>b[3]+3)p.y=b[3]+2;dec-=1/60;
   if(dec<=0){dec=0.12+Math.random()*0.1;
    const air=e.air||0,by=e.y-air-(K==='mecha'?26:K==='demon'?30:14),bw=K==='bamboo'?12:18;let gx=e.x,gy=e.y,act=null,want=0;
    const orb=st.ents.find(o=>o.type==='pick'&&!o.dead&&(o.kind==='orb'&&p.mp<80||o.kind==='heart'&&p.hp<p.maxHp));
    const far=q=>{const a=Math.atan2(p.y-e.y,p.x-e.x);gx=e.x+Math.cos(a)*q;gy=e.y+Math.sin(a)*q};
    // 站到跟目標對齊的位置（水平或垂直），對齊了就丟法寶
    const shoot=(item,mp,tx,ty,hw,hh,rng,ok=true)=>{const dx=tx-p.x,dy=ty-(p.y-7);let best=1e9;for(const [a,q] of [[-50,0],[50,0],[0,50],[0,-50],[-78,0],[78,0]]){const X=tx+a,Y=ty+7+q,dd=H(X-p.x,Y-p.y);if(safe(X,Y)&&dd<best){best=dd;gx=X;gy=Y}}
     if(ok&&p.mp>=mp){if(Math.abs(dy)<hh&&Math.abs(dx)<rng)act=[item,dx<0?2:3];else if(Math.abs(dx)<hw&&Math.abs(dy)<rng)act=[item,dy<0?1:0]}};
    if(part){const o=[[16,0],[-16,0],[0,17],[0,-15],[20,8],[-20,8],[12,14],[-12,14]].map(([a,q])=>[part.x+a,part.y+q]).filter(([x,y])=>safe(x,y)).sort((a,q)=>H(a[0]-p.x,a[1]-p.y)-H(q[0]-p.x,q[1]-p.y))[0];if(o)[gx,gy]=o}
    else if(hit&&(weak||K==='crow'&&(e.blaze>0||p.mp<25))||K==='bamboo'||hit&&!(e.wake>0)&&(guard||p.mp<20)&&K!=='catfish'){const far_=!calm&&K!=='bamboo'&&K!=='crow',o=(far_?[[33,0],[-33,0],[0,25],[0,-27]]:[[18+(K==='bamboo'?0:4),2],[-18-(K==='bamboo'?0:4),2],[0,20],[0,-14]]).map(([a,q])=>[e.x+a,e.y+q-(K==='crow'?air*0.6:0)]).filter(([x,y])=>safe(x,y)).sort((a,q)=>H(a[0]-p.x,a[1]-p.y)-H(q[0]-p.x,q[1]-p.y))[0];if(o)[gx,gy]=o}
    else if(orb)[gx,gy]=[orb.x,orb.y];
    else if(K==='crow'){if(['hover','fan','swoop','climb','rain'].includes(s)&&!(e.blaze>0))shoot('water',25,e.x,by,9,11,150);else far(60)}
    else if(K==='wolf'){if(c.lure&&e.armor===2){const P_=[];for(let y=Math.floor(b[1]/16);y<=b[3]/16;y++)for(let x=Math.floor(b[0]/16)+1;x<b[2]/16-1;x++)if((G.tiles[st.grid[y][x]]||{}).solid)P_.push([x*16+8,y*16+11]);const q=P_.sort((a,z)=>H(a[0]-p.x,a[1]-p.y)-H(z[0]-p.x,z[1]-p.y))[0],a=Math.atan2(e.y-q[1],e.x-q[0]);gx=q[0]+Math.cos(a)*24;gy=q[1]+Math.sin(a)*22}else shoot('fire',20,e.x,e.y-14,12,12,115,s!=='rise')} // lure：先引牠撞柱子，裂開後才用火
    else if(K==='general'){const T_=q=>{const r=[];for(let y=Math.floor(b[1]/16)-1;y<=b[3]/16;y++)for(let x=Math.floor(b[0]/16);x<=b[2]/16;x++)if(st.grid[y]&&st.grid[y][x]===q)r.push([x*16+8,y*16+12]);return r.sort((a,q)=>H(a[0]-p.x,a[1]-p.y)-H(q[0]-p.x,q[1]-p.y))},V=T_('V'),U_=T_('U');if(V.length){const a=Math.atan2(V[0][1]-e.y,V[0][0]-e.x);gx=V[0][0]+Math.cos(a)*22;gy=V[0][1]+Math.sin(a)*20}else if(U_.length&&p.mp>=20&&!st.ents.some(o=>o.burn&&!o.dead))shoot('fire',20,U_[0][0],U_[0][1]-10,9,9,120);else far(60)}
    else if(K==='queen'){if((['under','burrow'].includes(s)||s==='erupt'&&e.st<0.4)&&!(e.tough>0)){shoot('fan',10,e.x,e.y-10,20,20,80);far(46)}else far(72)}
    else if(K==='drum'){const P_=q=>{const r=[];for(let y=Math.floor(b[1]/16)-1;y<=b[3]/16;y++)for(let x=Math.floor(b[0]/16);x<=b[2]/16;x++)if(st.grid[y]&&st.grid[y][x]===q)r.push([x*16+8,y*16+12]);return r.sort((a,q)=>H(a[0]-p.x,a[1]-p.y)-H(q[0]-p.x,q[1]-p.y))},g_=P_('g')[0],e_=P_('e')[0];if(g_){const a=Math.atan2(e.y-g_[1],e.x-g_[0]);if(H(e.x-g_[0],e.y-g_[1])<70&&s!=='charge')far(90);else{gx=g_[0]+Math.cos(a)*27;gy=g_[1]+Math.sin(a)*25}}/* 站在有電的雷樁前面（牠跟雷樁中間）引牠；牠太靠近雷樁就先帶遠一點 */else if(e_&&e.drums){gx=e_[0]+(e_[0]<(b[0]+b[2])/2?-18:18);gy=e_[1]+4}else far(64)}
    else if(K==='toad'){if(air<4&&s!=='recover'&&!st.ents.some(o=>o.pure&&!o.dead)&&p.mp>=10)shoot('vase',10,e.x,e.y-7,14,8,95);else far(66)}
    else if(K==='mecha'){if(s==='spin'&&c.gear!==0&&!(e.tough>0))shoot('ring',0,e.x,e.y-26,16,24,80,e.fired&&!st.ents.some(o=>o.type==='ring'&&!o.dead));else far(s==='spin'?80:72)}
    else if(K==='catfish'){const S0=e.spot;if(S0&&(e.next==='inhale'&&['dive','surface','inhale'].includes(s))){const a=Math.atan2(S0.ly-S0.y,S0.lx-S0.x);gx=S0.lx+Math.cos(a)*8;gy=S0.ly+Math.sin(a)*8;if(s==='inhale'&&e.st<2.2&&H(e.x-p.x,e.y-8-p.y)<62&&!st.ents.some(o=>o.type==='bomb'&&!o.dead)){const dx=e.x-p.x,dy=e.y-8-p.y;act=['bomb',Math.abs(dx)>Math.abs(dy)?(dx<0?2:3):(dy<0?1:0)]}}else if(['gulp','fly'].includes(s)&&S0){gx=S0.lx+24;gy=S0.ly;if(!safe(gx,gy))gx=S0.lx-24}else{gx=p.x;gy=p.y}}
    else if(K==='demon'){const E={fire:['water',25],ice:['fire',20],poison:['vase',10],dark:['lamp',15]};
     if(e.barrier&&e.elem&&!['rise','shift','warp'].includes(s)){const q=E[e.elem];if(q[0]==='lamp'){far(60);if(p.mp>=15&&H(e.x-p.x,e.y-p.y)<120)act=['lamp',-1]}else shoot(q[0],q[1],e.x,e.y-air-28,12,24,100)}
     else if(s==='circle'){if(c.gear===1&&p.mp>=10&&!(e.tough>0)){gx=p.x;gy=p.y;act=['mirror',-1]}else{const o=[[24,4],[-24,4],[0,22],[0,-20]].map(([a,q])=>[e.x+a,e.y+q]).filter(([x,y])=>safe(x,y)).sort((a,q)=>H(a[0]-p.x,a[1]-p.y)-H(q[0]-p.x,q[1]-p.y))[0];if(o)[gx,gy]=o}}
     else if(s==='orb'&&e.orb){if(e.orb.fly){gx=p.x;gy=p.y}else far(90)}else far(70)}
    const out=!safe(p.x,p.y);if(out){const q=back();if(q)[gx,gy]=q}let best=1e9,stay=0;const sp=80;
    for(const d of DIR9){const q=d[0]&&d[1]?0.71:1;let cost=0;
     for(const t of [0.08,0.2,0.32,0.45]){const x=p.x+d[0]*q*sp*t,y=p.y+d[1]*q*sp*t;if((d[0]||d[1])&&(out?!D.canStand(x,y):!safe(x,y))){cost+=60;break}
      if(TT(x,y-3).poison&&!st.flags.poisonpearl)cost+=30;
      for(const o of st.ents){if(o.dead||o===e)continue;
       if(o.type==='shot'&&!o.friendly&&!(o.t<0.12)){const dd=H(o.x+o.vx*t-x,o.y+o.vy*t-(y-7));if(dd<15)cost+=90*(1-dd/22)}
       else if(o.type==='spike'){const dd=H(o.x-x,o.y-y);if(dd<18&&o.t+t>0)cost+=70}
       else if(o.type==='thunder'){const dd=H(o.x-x,o.y-y);if(dd<19&&!o.hit)cost+=70}
       else if(o.type==='trap'){if((o.warn||o.up||o.fire>0&&o.fire<1.6)&&H(o.x-x,o.y-2-y)<14)cost+=60}
       else if(o.type==='wave'){const rr=o.r0+(o.t+t)*o.v,dd=H(o.x-x,o.y-y);if(Math.abs(dd-rr)<9)cost+=40}
       else if(o.type==='puddle'){if(!st.flags.poisonpearl&&Math.abs(o.x-x)<15&&Math.abs(o.y-y)<9)cost+=22}
       else if(o.type==='bomb'){if(s!=='inhale'&&H(o.x-x,o.y-y)<34)cost+=60}
       else if(o.enemy&&o.type!=='bpart'&&o.hp>0&&!o.corpse&&!o.under){const dd=H(o.x-x,o.y-y);if(dd<16)cost+=60*(1-dd/22)}}
      const dd=H(e.x-x,(e.y-3-y)*1.3);if(!calm&&!e.under&&air<20&&!(K==='catfish')&&dd<(K==='bamboo'?14:27))cost+=(K==='bamboo'?30:70)*(1-dd/40);
      if((s==='charge'||s==='rush')&&e.st>(K==='drum'?(e.runs?0.3:0.45)*[1,0.85,0.7][e.phase-1]:0.2)&&e.dx!=null){const l=line(e.x,e.y,e.dx,e.dy,220,x,y);if(l<28)cost+=80*(1-l/40)}
      if(s==='pounce'&&e.land&&e.fired<2&&H(e.land[0]-x,(e.land[1]-y)*1.3)<30)cost+=80;
      if(s==='stab'&&e.ax!=null&&e.st>0.2){const l=line(e.x,e.y-14,e.ax,e.ay,100,x,y-7);if(l<15)cost+=80*(1-l/24)}
      if(s==='tongue'&&e.tx!=null&&e.st>0.2){const l=line(e.x,e.y-12,e.tx,e.ty,118,x,y-7);if(l<14)cost+=80*(1-l/24)}
      if(s==='punch'&&e.ax!=null){const l=line(e.x+e.arm*20,e.y-22,e.ax,e.ay,(e.reach||140)+8,x,y-8);if(l<17)cost+=80*(1-l/26)}
      if(s==='spin'){const D_=H(p.x-e.x,p.y-e.y)||1,v_=e.fired?55*t:0,X=e.x+(p.x-e.x)/D_*v_,Y=e.y+(p.y-e.y)/D_*v_,z=((X-x)/50)**2+((Y-y)/34)**2;if(z<1)cost+=60+60*(1-z)}
      if(s==='swipe'&&((e.x-x)/52)**2+((e.y-y)/30)**2<1)cost+=80;
      if(s==='sweep'&&H(e.x-x,e.y-y)<52&&(x-e.x)*e.face>-14&&Math.abs(y-e.y)<34)cost+=80;
      if((s==='erupt'||s==='under')&&H(e.x-x,(e.y-y)*1.4)<36)cost+=60;
      if(s==='leap'&&H(e.x-x,e.y-y)<34)cost+=60;
      
      if(s==='swoop'&&e.st>0.2){const tx=e.fired?e.ex:e.tx||p.x,ty=e.fired?e.ey:e.ty||p.y,L_=H(tx-e.x,ty-e.y)||1,l=line(e.x,e.y,(tx-e.x)/L_,(ty-e.y)/L_,L_*1.2,x,y);if(l<26)cost+=70*(1-l/34)}
      if(s==='reignite'&&!e.fired&&H(e.x-x,e.y-y)<40)cost+=60}
     if(e.wake>0&&H(e.x-p.x-d[0]*q*30,e.y-p.y-d[1]*q*30)<44)cost+=90-H(e.x-p.x-d[0]*q*30,e.y-p.y-d[1]*q*30);
     if(!d[0]&&!d[1])stay=cost;const x=p.x+d[0]*q*sp*0.3,y=p.y+d[1]*q*sp*0.3;cost+=H(x-gx,y-gy)*0.35+Math.random()*4;if(d===dir&&(d[0]||d[1]))cost-=9;if(cost<best){best=cost;dir=d}}
    if(act&&!(guard&&act[0]!=='ring'&&act[0]!=='bomb'&&act[0]!=='fan'||guard&&K==='mecha')&&best<70&&stay<90&&p.atk<=0.05){p.item=act[0];if(act[1]>=0&&act[1]!==p.dir)face(act[1]);tap('KeyX');dec=0.2}
    else if(part&&p.atk<=0.05&&!(part.flash>0)&&best<75&&stay<90&&[p.dir,0,1,2,3].some(q=>{const z=p.dir;p.dir=q;const h=D.swingAt(p,part);p.dir=z;if(h&&q!==p.dir)face(q);return h})){tap('KeyZ');dir=[0,0]}
    else if(hit&&p.atk<=0.05&&e.flash<=0.02&&best<75&&stay<90){let d=[p.dir,0,1,2,3].find(q=>{const o=p.dir;p.dir=q;const h=D.swingAt(p,e);p.dir=o;return h});if(d==null&&cres()){const dx=e.x-p.x,dy=by-(p.y-7);if(Math.abs(dy)<12&&Math.abs(dx)<120)d=dx<0?2:3;else if(Math.abs(dx)<bw&&Math.abs(dy)<110)d=dy<0?1:0}
     if(d!=null){if(d!==p.dir)face(d);tap('KeyZ');if(calm)dir=[0,0]}}
    else if(p.atk<=0.05){const o=st.ents.find(o=>o.enemy&&o!==e&&o.type!=='dclone'&&!o.dead&&o.hp>0&&!o.under&&[p.dir].concat([0,1,2,3]).some(q=>{const z=p.dir;p.dir=q;const h=D.swingAt(p,o);p.dir=z;return h}));if(o&&best<75){const dx=o.x-p.x,dy=o.y-p.y,d=Math.abs(dx)>Math.abs(dy)?(dx<0?2:3):(dy<0?1:0);if(d!==p.dir)face(d);tap('KeyZ')}}
   }
   if(K==='demon'&&e.orb&&e.orb.fly&&!e.orb.back&&p.atk<=0.02){const O=e.orb,dx=O.x-p.x,dy=O.y-(p.y-7),d=H(dx,dy);if(d<26+O.r*0.6&&d>6&&Math.random()<0.22){const q=Math.abs(dx)>Math.abs(dy)?(dx<0?2:3):(dy<0?1:0);if(q!==p.dir)face(q);tap('KeyZ')}}
   move(dir[0],dir[1]);step();if(n%600===0)await S(0);
  }
  move(0,0);for(const k in held)set(k,false);R.push({t:Math.round(st.t-t0),hits,lost:lost/2,dead,cyc,open:open/60,gold:Math.round(gold/n*100),green:Math.round(green/n*100),ref,left:e.dying||e.dead?0:+e.hp.toFixed(1),tin,stage});
 }
 if(!R.length)continue;const av=k=>(R.reduce((a,b)=>a+b[k],0)/R.length).toFixed(1);
 L.push(`${c.tag||''}${c.i+1}.${bd.name} ${c.hero?'龍女':'悟空'} ${4+c.i+(c.ex||0)}心 血${bd.hp||G.maps[map].bossHp}：${av('t')} 秒、被打 ${av('hits')} 次（${av('lost')} 顆心）、倒下 ${av('dead')}、破綻 ${av('cyc')} 次共 ${av('open')} 秒、金燈亮 ${av('gold')}%、綠燈亮 ${av('green')}%、沒打完 ${R.filter(o=>o.left).length}/${R.length}、補法 ${av('ref')}`);
 {const T={};R.forEach(o=>{for(const k in o.tin)T[k]=(T[k]||0)+o.tin[k]});L.push('   被打：'+Object.entries(T).sort((a,b)=>b[1]-a[1]).slice(0,9).map(([k,v])=>k+' '+(v/R.length).toFixed(1)).join('、'))}
 if(c.v)R.forEach(o=>{const {stage,...q}=o;if(o.left)L.push('   '+JSON.stringify(q),...stage)});
}
return L.join('\n')
