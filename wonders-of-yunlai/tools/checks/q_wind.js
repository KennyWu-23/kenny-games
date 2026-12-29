// 塔頂前廳的鼓風：有定風珠也會被往西吹、柱子西側（背風處）不會、第一次有提示；沙漠的風有定風珠就不怕。走不走得到大門看 q_wind_go.js
const F_=st.flags;F_.windpearl=true;F_.peachT=1;const RX=60,put=async(x,y)=>{st.p.x=(RX+x)*16+8;st.p.y=y*16+13;await W(30)},calm=()=>G.windList(G.maps.tower)[0];
await go('tower',RX+9,4);A('房間 '+(st.room&&st.room.rx+','+st.room.ry),st.room&&st.room.rx===3&&st.room.ry===0);
const on=()=>G.windLive(calm(),st.t).on,until=async v=>{for(let i=0;i<400&&on()!==v;i++)await W(20)};
await until(false);await until(true);await put(9,4);const x0=st.p.x;await W(700);const d1=st.p.x-x0;A('沒地方躲：被往西吹 '+d1.toFixed(0)+' 點',d1<-30);A('提示過一次',F_.drumwind===true);
for(const [x,y] of [[8,8],[12,5],[15,6],[18,5]]){await until(false);await until(true);await put(x,y);const a=st.p.x;await W(500);A('柱子西側 '+x+','+y+' 吹不到 '+(st.p.x-a).toFixed(1),Math.abs(st.p.x-a)<1)}
await until(false);await until(true);await put(7,9);await W(1300);A('風不會把人吹上樓梯、送回樓下 '+((st.p.x-8)/16-RX).toFixed(1),st.p.x>(RX+5)*16&&!st.fade);
await go('sandcity',26,19);if(st.room){const a=st.p.x;await W(2500);A('沙漠古城有定風珠不會被吹 '+(st.p.x-a).toFixed(1),Math.abs(st.p.x-a)<1)}
return L.join('\n');
