// q_icepath.js：毒瘴洞源頭③：站在左岸每個高度，用寒冰珠凍出冰路，按住右走過去，到小島用淨瓶淨化泉眼
const p=st.p,T=16;for(const k of['ice','vase'])if(!p.items.includes(k))p.items.push(k);
const down=c=>dispatchEvent(new KeyboardEvent('keydown',{code:c})),up=c=>dispatchEvent(new KeyboardEvent('keyup',{code:c}));
D.loadMap('bogcave',21,54,0);await W(500);const g0=st.grid.map(r=>[...r]);A([...Array(12)].map((_,j)=>[...st.grid[48+j]].slice(20,40).join('')).join('\n'),1);
let x0=0;for(let y=52*16;y<58*16;y+=6){let ok=0;for(let x=20*16+6;x<26*16;x+=2)if(D.canStand(x,y))x0=x,ok=1;else if(ok)break;if(!ok)continue;
 g0.forEach((r,j)=>r.forEach((c,i)=>{st.grid[j][i]=c}));st.ents=st.ents.filter(e=>!e.enemy&&e.type!=='shot');Object.assign(p,{x:x0,y,dir:3,mp:100,inv:99,item:'ice',ivx:0,ivy:0});await W(40);
 let n=0,t0=st.t;await key('KeyX',30);await W(700);down('ArrowRight');while(st.t-t0<3.6&&p.x<29.5*16){const a=p.x;await W(150);if(p.x-a<1&&n<4){up('ArrowRight');await W(60);p.dir=3;await key('KeyX',30);n++;await W(600);down('ArrowRight')}}up('ArrowRight');
 const at=[Math.round(p.x/16*10)/10,Math.round(p.y/16*10)/10];A('腳 '+(y/16).toFixed(1)+' 起點 '+(x0/16).toFixed(1)+'：走到 '+at+'，補射 '+n+' 次，法力剩 '+Math.round(p.mp),p.x>29.4*16)}
return L.join('\n');
