// 魔王房：進去後每個門口都要關上、走不出去；打倒後全部打開、走得出去；打到一半被帶走再回來也進得去
const o=[],K=(c,v)=>dispatchEvent(new KeyboardEvent(v?'keydown':'keyup',{code:c}));const RW=G.ROOM.w,RH=G.ROOM.h;let bad=0;
for(const k in G.maps){const d=G.maps[k];if(!d.dungeon)continue;for(const b of d.ents.filter(e=>e.type==='boss')){const rx=Math.floor(b.x/RW),ry=Math.floor(b.y/RH),In=(x,y)=>Math.floor(x/RW)===rx&&Math.floor(y/RH)===ry;
 const D_=[];for(const S of d.passes)for(const i of[0,1])if(In(S[i][0],S[i][1]))D_.push([S[i],S[1-i]]);
 // 門都打開（大鑰匙門、石門當作開過了），從門外走進去
 for(const f in st.flags)if(/^(clr_|boss_|bk_|sl_)/.test(f))delete st.flags[f];
 const c0=D_[0],W_=c=>{for(const [A,B] of D_)for(const [x,y] of [A,B])for(const [X,Y] of [[x,y]]){if(G.tiles[st.grid[Y][X]].solid)st.grid[Y][X]='k'}};
 let enter;if(c0){const [A,B]=c0,dx=Math.sign(A[0]-B[2]||0);D.loadMap(k,B[2]!=null?B[2]:B[0],B[3]!=null?B[3]:B[1],1);W_();st.p.x=B[0]*16+8;st.p.y=B[1]*16+13;st.room=D.roomAt(st.p.x,st.p.y);D.enterRoom();W_();
  const V=[A[2]-A[0],A[3]-A[1]],kk=V[0]>0?'ArrowRight':V[0]<0?'ArrowLeft':V[1]>0?'ArrowDown':'ArrowUp',bk={ArrowRight:'ArrowLeft',ArrowLeft:'ArrowRight',ArrowDown:'ArrowUp',ArrowUp:'ArrowDown'}[kk];
  st.p.inv=99;K(kk,1);let t=0;while(t++<90&&!(st.room&&st.room.rx===rx&&st.room.ry===ry&&!st.slide))await W(50);K(kk,0);
  const inn=st.room.rx===rx&&st.room.ry===ry,cells=D_.map(q=>st.grid[q[0][1]][q[0][0]]).join('');
  const shut=D_.every(q=>G.tiles[st.grid[q[0][1]][q[0][0]]].solid);
  for(let i=0;i<5;i++){if(st.dialog){st.dialog.n=1e4;K('KeyZ',1);await W(40);K('KeyZ',0)}await W(60)}
  st.p.inv=99;K(bk,1);await W(900);K(bk,0);const stay=st.room.rx===rx&&st.room.ry===ry;
  // 被帶走再回來：門要開著
  const B2=B;st.p.x=B2[0]*16+8;st.p.y=B2[1]*16+13;st.room=D.roomAt(st.p.x,st.p.y);D.enterRoom();const back=D_.every(q=>!G.tiles[st.grid[q[0][1]][q[0][0]]].solid||q[0]!==A);
  st.p.x=A[2]*16+8+V[0]*16;st.p.y=A[3]*16+13+V[1]*16;st.room=D.roomAt(st.p.x,st.p.y);D.enterRoom();const again=D_.every(q=>G.tiles[st.grid[q[0][1]][q[0][0]]].solid);
  const e=st.ents.find(x=>x.boss);e.dead=true;st.ents=st.ents.filter(x=>!x.enemy);await W(300);const open=D_.every(q=>!G.tiles[st.grid[q[0][1]][q[0][0]]].solid);
  const ok=inn&&shut&&stay&&back&&again&&open;if(!ok)bad++;o.push((ok?'OK ':'NG ')+k+' '+b.name+' 走進去'+inn+' 關上'+shut+'('+cells+') 出不去'+stay+' 被帶走門開'+back+' 再進關上'+again+' 打倒打開'+open);
 }else o.push('-- '+k+' '+b.name+' 沒有門（走樓梯，打完才能走）')}}
return (bad?'NG '+bad+' 間':'全部 OK')+'\n'+o.join('\n');
