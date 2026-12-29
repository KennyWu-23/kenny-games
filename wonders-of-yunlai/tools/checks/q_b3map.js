// 第 3 批新妖怪在真的地圖上：站得住、動得了、不出範圍（三張野外）
const p=st.p;
for(const [m,x,y,ty,n] of [['mountain',22,18,'boltkid',2],['swamp',30,16,'webspider',2],['skyway',20,14,'cloudram',2]]){
  await go(m,x,y);await W(150);const E=st.ents.filter(e=>e.type===ty&&!e.twin);A(m+' '+ty+' '+E.length+' 隻 '+E.map(e=>Math.floor(e.x/16)+','+Math.floor(e.y/16)),E.length===n);
  for(const e of E){const spots=[0,1,2,3].filter(d=>[1,2,3].every(k=>D.canStand(e.x+DV[d][0]*k*16,e.y+DV[d][1]*k*16))).length;A('　'+Math.floor(e.x/16)+','+Math.floor(e.y/16)+' 站得住、'+spots+' 個方向有三格空地',D.canStand(e.x,e.y)&&spots>=2);
    if(e.web)A('　　網 '+(e.web.x0/16).toFixed(1)+'～'+(e.web.x1/16).toFixed(1)+' 第 '+Math.floor(e.web.y/16)+' 列 接樹 '+e.web.a0+' '+e.web.a1,e.web.a0&&e.web.a1);
    for(const d of [0,1,2,3]){const X=e.x+DV[d][0]*46,Y=e.y+DV[d][1]*46;if(D.canStand(X,Y)){p.x=X;p.y=Y;break}}const x0=e.x,y0=e.y,a=st.t,z={},w={};let mv=0,bad=0;while(st.t-a<6){p.inv=9;for(const o of [e,e.mate])if(o){mv=Math.max(mv,Math.hypot(o.x-x0,o.y-y0));if(o.bounds&&(o.x<o.bounds[0]-3||o.x>o.bounds[2]+3||o.y<o.bounds[1]-3||o.y>o.bounds[3]+3))bad++}z[e.state]=1;if(e.wire)w[e.wire.s]=1;await W(50)}
    A('　　七秒動了 '+Math.round(mv)+' '+Object.keys(z)+' '+Object.keys(w)+' 出界 '+bad,(mv>4||ty==='webspider')&&!bad&&(ty!=='boltkid'||w.on));
    let k=0;while([e,e.mate].some(o=>o&&!o.dead)&&k++<70){const o=[e,e.mate].find(o=>o&&!o.dead&&o.state!=='out');p.inv=9;if(o&&near(o))D.attack();await W(230)}A('　　只用武器打 '+k+' 下',e.dead&&(!e.mate||e.mate.dead))}
}
return L.join('\n');
