// 真的按 Z 打：各個斜角、揮到一半走進來、只扣一次、分裂的小泥怪、貼身打中不被反咬
await go('forest',19,14);const p=st.p;let ok=null;
for(let y=6;y<34&&!ok;y++)for(let x=6;x<40;x++){let g=1;for(let j=-3;j<=3&&g;j++)for(let i=-3;i<=3;i++)if(!D.canStand(x*16+8+i*16,y*16+12+j*16)){g=0;break}if(g){ok=[x*16+8,y*16+12];break}}
A('找到空地 '+ok+' mode='+st.mode+' dlg='+!!st.dialog+' fade='+!!st.fade,ok);
const put=(type,dx,dy,o)=>{let e=D.spawn({type,x:1,y:1});if(e){if(!st.ents.includes(e))st.ents.push(e)}else e=st.ents[st.ents.length-1];Object.assign(e,{x:ok[0]+dx,y:ok[1]+dy,hp:9,kt:0,flash:0},o);return e};
const reset=(d,h=0)=>{st.ents=st.ents.filter(e=>!e.enemy&&e.type!=='sign'&&e.type!=='npc');p.hero=h;p.x=ok[0];p.y=ok[1];p.dir=d;p.atk=0;p.kt=0;p.inv=0;st.hitstop=0;p.hp=p.maxHp;st.dialog=null;p.chg=false};
const N=['下','上','左','右'];
for(const h of [0,1])for(const [d,dx,dy] of [[3,14,17],[3,14,-16],[3,2,0],[3,20,-14],[2,-14,17],[2,-14,-16],[2,-2,0],[0,17,10],[0,-17,10],[1,17,-10],[1,-17,-10]]){reset(d,h);const e=put('kappa',dx,dy,{fixed:true,cd:9});await key('KeyZ');await W(330);A((h?'龍女':'小飛')+' 面向'+N[d]+'，怪在 '+dx+','+dy+'：扣 '+(9-e.hp),e.hp===8)}
for(const [d,dx,dy] of [[3,0,17],[3,0,-17],[2,0,17],[0,18,0],[0,-18,0],[1,18,2],[1,-18,2],[0,17,-4],[3,14,28],[3,40,0],[3,-14,0],[2,14,0],[2,-14,-28],[0,0,-14],[1,0,16]]){reset(d);const e=put('kappa',dx,dy,{fixed:true,cd:9});await key('KeyZ');await W(330);A('碰不到的不算：面向'+N[d]+' '+dx+','+dy+' 扣 '+(9-e.hp),e.hp===9)}
reset(3);{const e=put('kappa',42,0,{fixed:true,cd:9});await key('KeyZ',30);const h0=e.hp;await W(40);e.x=ok[0]+20;await W(330);A('揮到一半走進來：先 '+h0+' 後 '+e.hp,h0===9&&e.hp===8)}
reset(3);{const e=put('kappa',42,0,{fixed:true,cd:9});await key('KeyZ',30);await W(210);e.x=ok[0]+24;await W(200);A('刀光收掉以後才進來不算 '+e.hp,e.hp===9)}
reset(3);{const e=put('mud',16,0,{hp:1,under:false,state:'walk'});L.push('前 '+JSON.stringify([e.under,e.state,e.fixed,e.flash,D.swingAt(p,e)]));await key('KeyZ');await W(330);const m=st.ents.filter(e=>/mud/.test(e.type)&&!e.dead).length;L.push(st.ents.filter(e=>e.enemy||/mud/.test(e.type)).map(e=>e.type+' hp'+e.hp).join());A('泥怪分裂後小泥怪還在 '+m,m===2)}
reset(3);{const e=put('kappa',5,2,{cd:9});const hp=p.hp;await key('KeyZ');await W(250);A('貼身打中沒被反咬：血 '+hp+'→'+p.hp+'，怪 '+e.hp+'，退到 '+(e.x-p.x).toFixed(0),p.hp===hp&&e.hp===8)}
reset(3);{const e=put('kappa',-6,2,{cd:9});const hp=p.hp;await W(200);A('背後碰到還是會受傷 '+hp+'→'+p.hp,p.hp<hp)}
reset(3);{let c=0;for(let i=0;i<20;i++){reset(i%2?0:0,0);const e=put('kappa',i%2?17:-17,10,{fixed:true,cd:9});await key('KeyZ');await W(200);if(e.hp===8)c++}A('面向下斜角 20 次打到 '+c,c===20);reset(3)}{const b=[];for(let i=0;i<10;i++)b.push(put('kappa',30,i*3-15,{fixed:true,cd:9}));p.atk=0.3;let t=performance.now();for(let i=0;i<500;i++)for(const e of b)D.swingAt(p,e);A('10 隻算一次 '+((performance.now()-t)/500).toFixed(3)+'ms',(performance.now()-t)/500<1)}
reset(3);{for(let i=0;i<3;i++){st.dialog=null;D.say(['一','二','三','四']);st.hitstop=0.3;st.dialog.n=1e4;const i0=st.dialog.i;await key('KeyZ');await S(150);}const d=st.dialog;A('停頓中對話不會連跳：第 '+(d&&d.i)+' 頁',d&&d.i<=1);st.dialog=null;st.hitstop=0}return L.join('\n')
