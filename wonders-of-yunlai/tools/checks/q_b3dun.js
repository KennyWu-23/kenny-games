// 第 3 批新妖怪在迷宮裡：清房只用武器打得完、不會卡住（不用法寶；自動走過去打；體力不扣）
const p=st.p,R=(window.B2ROOMS||'tower,0,4;tower,5,1;bogcave,0,2;bogcave,4,3;cloudpalace,4,3').split(';').map(s=>s.split(','));
for(const [m,rx,ry] of R){
  st.dialog=null;D.loadMap(m,rx*20+10,ry*12+6,0);await W(300);st.p.inv=999;if(m==='tomb')st.ents=st.ents.filter(e=>!e.enemy||e.type==='paperdoll');const n0=st.ents.filter(e=>e.enemy).map(e=>e.type);f()['clr_'+m+'_'+rx+','+ry]=false;
  const a=st.t,real=performance.now();let k=0;
  while(st.t-a<70&&performance.now()-real<14000){const E=st.ents.filter(e=>e.enemy&&!e.dead&&!e.under&&!e.corpse&&!e.fake&&!['snowroll','web'].includes(e.type)&&e.state!=='out');if(!st.ents.some(e=>e.enemy&&!e.dead))break;
    p.inv=9;p.hp=p.maxHp;let e=E.sort((u,v)=>Math.hypot(u.x-p.x,u.y-p.y)-Math.hypot(v.x-p.x,v.y-p.y))[0];if(!e){await W(100);continue}
    if(e.type==='paperdoll'&&e.state!=='raise'&&!(e.seen>0)){p.dir=Math.abs(e.x-p.x)>Math.abs(e.y-p.y)?(e.x<p.x?3:2):(e.y<p.y?0:1);await W(80);continue}
    if(!near(e)){await W(80);continue}D.attack();k++;await W(230)}
  const left=st.ents.filter(e=>e.enemy&&!e.dead).map(e=>e.type+'@'+Math.round(e.x/16)+','+Math.round(e.y/16)+' '+(e.state||'')+' '+e.hp);
  A(m+' '+rx+','+ry+' ['+n0.join(' ')+'] '+(st.t-a).toFixed(0)+' 秒、揮 '+k+' 下，剩 '+left.join(' / '),!left.length);
}
return L.join('\n');
