// q_dlg.js：全部台詞各排一次（有頭像、沒頭像），量每一行有沒有超出對話框、行首空格、英文字和數字拆成兩半、最後一行只剩一兩個字
// 用 dlg.sh 跑：台詞清單 DLG_ALL 由它放進來（英文用翻譯表，中文用全部文案）
const X=DLG_ALL,z=G.lang==='en'?7:8;let n=0,wide=0,sp=0,cutw=0,lost=0,rows=0,wid=0,pg=0,mx=0;const bad=[];
for(const s of X)for(const who of ['tudi',null]){D.say([s],null,{who});const d=st.dialog;n++;pg+=d.pg.length;const all=d.pg.flat();
 d.pg.forEach((p,i)=>{if(p.length>3)rows++;const x=(d.pw[i]?70:22);for(const l of p){const r=x+G.tw(l)*z;mx=Math.max(mx,r);if(r>303){wide++;bad.push('寬 '+Math.round(r)+' '+l)}if(/^\s/.test(l)&&l.trim())sp++}});
 for(let i=1;i<all.length;i++)if(/[A-Za-z0-9]$/.test(all[i-1])&&/^[A-Za-z0-9]/.test(all[i])&&G.lang!=='en'){cutw++;bad.push('拆字 '+all[i-1]+'｜'+all[i])}
 if(G.lang!=='en'&&all.length>1&&all[all.length-1].length<3){wid++;bad.push('尾巴 '+all.slice(-2).join('｜'))}
 const c=t=>t.replace(/\s/g,'');if(who===null&&!/[{＠]/.test(s)&&c(all.join(''))!==c(s)&&G.lang!=='en'){lost++;bad.push('字不一樣 '+s)}}
st.dialog=null;
A(G.lang+' 排了 '+n+' 次、'+pg+' 頁，最右邊到 '+Math.round(mx)+'（框內到 303）',n>500);A('沒有一行超出框 '+wide,!wide);A('一頁最多三行',!rows);A('行首沒有空格 '+sp,!sp);A('英文字、數字沒有拆成兩半 '+cutw,!cutw);A('字沒有少 '+lost,!lost);A('最後一行不只剩一兩個字 '+wid,wid<3);bad.slice(0,12).forEach(b=>L.push('　'+b));return L.join('\n')
