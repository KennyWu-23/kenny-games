// q_cutrow.js：飛出去的月牙（悟空）、光點（小龍女）穿過草叢，一次割掉一整排，後面的妖怪也打得到；撞牆會停；擋路的竹筍割一個就停
const p=st.p,T=16,FL='cellar palace lavacave icepalace tomb sandcity tower bogcave gearworks cloudpalace'.split(' ');FL.forEach(k=>st.flags['boss_'+k]=true);st.flags.lampN=9;
const cr=()=>st.ents.filter(e=>e.kind==='crescent'&&!e.dead),V=[[0,1],[0,-1],[-1,0],[1,0]];
for(const hero of[0,1])for(const dir of[0,1,2,3])for(const c of dir>1?['b','1']:['b']){D.loadMap('hub',19,14,0);await W(400);for(let i=0;i<3;i++){st.dialog=st.hold=null;st.lampFx=null;await W(50)}
 st.ents=[];p.hero=hero;p.maxHp=p.hp=30;p.inv=99;p.dir=dir;p.atk=0;p.chg=false;const[a,b]=V[dir],x0=20-a*5,y0=16-b*4;
 for(let y=8;y<24;y++)for(let x=8;x<34;x++)st.grid[y][x]='s';const row=[];for(let i=2;i<=6;i++){const x=x0+a*i,y=y0+b*i;st.grid[y][x]=c;row.push([x,y])}
 const wx=x0+a*9,wy=y0+b*9;st.grid[wy][wx]='1';p.x=x0*T+8;p.y=y0*T+10;await W(40);
 await key('KeyZ',40);let k=0,far=0,m=null;while(k++<200){const e=cr()[0];if(e){m=e;far=Math.max(far,Math.abs(e.x-p.x)+Math.abs(e.y-p.y))}else if(m)break;await S(5)}
 const cut=row.filter(([x,y])=>st.grid[y][x]!==c).length;
 A('主角'+hero+' 方向'+dir+(c==='b'?' 草叢一排 5 格：割掉 ':' 竹筍一排 5 格：割掉 ')+cut+'，飛了 '+(far/T).toFixed(1)+' 格',c==='b'?cut===5&&far>7*T&&far<10*T:cut<=2)}
return L.join('\n');
