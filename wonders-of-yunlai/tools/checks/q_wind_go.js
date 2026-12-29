// 塔頂前廳：躲在四根柱子西側、趁風停往東走，走得到魔王大門（要約 20 秒）
const F_=st.flags;F_.windpearl=true;F_.peachT=1;const RX=60,put=async(x,y)=>{st.p.x=(RX+x)*16+8;st.p.y=y*16+13;await W(30)},calm=()=>G.windList(G.maps.tower)[0];
await go('tower',RX+9,4);A('房間 '+(st.room&&st.room.rx+','+st.room.ry),st.room&&st.room.rx===3&&st.room.ry===0);
const on=()=>G.windLive(calm(),st.t).on,until=async v=>{for(let i=0;i<400&&on()!==v;i++)await W(20)};

st.flags.drumwind=true;
// 從樓梯旁邊走到東門：躲在柱子西側（擋得住東邊來的風），風一停就走到下一根柱子
const hold=(c,d)=>dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c})),pos=()=>[(st.p.x-8)/16-RX,(st.p.y-13)/16];let blown=0;
const leg=async(...P)=>{for(const [x,y] of P){for(let i=0;i<260;i++){const [a,b]=pos();if(Math.abs(a-x)<0.2&&Math.abs(b-y)<0.2)break;hold('ArrowRight',a<x-0.12);hold('ArrowLeft',a>x+0.12);hold('ArrowDown',b<y-0.12);hold('ArrowUp',b>y+0.12);await W(16)}}for(const c of ['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'])hold(c,0);const x0=st.p.x;await until(true);await W(400);if(Math.abs(st.p.x-x0)>3)blown++;await until(false)};
const cross=async()=>{blown=0;await until(true);await until(false);await put(6,9);const t0=st.t;await leg([8.1,8.1]);await leg([8.1,6],[11,6],[12.1,5]);await leg([12.1,6],[15.1,6.1]);await leg([15.1,5],[17.8,5]);hold('ArrowDown',1);for(let i=0;i<60&&pos()[1]<6.1;i++)await W(16);hold('ArrowDown',0);hold('ArrowRight',1);for(let i=0;i<60&&pos()[0]<18.2;i++)await W(16);hold('ArrowRight',0);return [st.t-t0,blown,pos()]};
const wd0=calm();for(const bt of [wd0.beat].concat(typeof BEATS!=='undefined'?BEATS:[])){const keep=wd0.beat;wd0.beat=bt;const [t,n,e]=await cross();wd0.beat=keep;A('風 '+bt+'：躲四根柱子走到大門前 '+t.toFixed(1)+' 秒，躲好還被吹到 '+n+' 次，最後在 '+e.map(v=>v.toFixed(1)),e[0]>17.5&&n===0)}
return L.join('\n');
