import base64,io
from PIL import Image
D=[('01','圓徽章＋金色毛筆字','最接近原作的組合：兩位主角擠在圓徽章裡、頭探出圈外，旁邊四個金色毛筆大字。','徽章可以單獨拿來當小圖示，用途最廣。'),
('02','石頭大字，站滿角色','照原作標題畫面的想法：厚厚的立體石字，悟空、小龍女、土地公和妖怪站在字上、躲在字下，底下換成我們的雲海。','最熱鬧，一看就知道遊戲裡有什麼。'),
('03','金色毛筆字＋金箍棒','只留字：「雲」寫得特別大，旁邊一顆鎮雲珠，金箍棒當底線，右上一枚朱印。','乾淨大方，放哪裡都好看。'),
('04','胖胖雲朵字','圓滾滾的藍白字浮在祥雲上，每個字歪一點點。','最可愛、最輕鬆，適合小朋友。'),
('05','金箍棒橫掃','尖銳的斜字配橘紅漸層，悟空踩在金箍棒頭上。','最有動作感，像街機遊戲。'),
('06','兩位主角各一半','「雲來」是悟空的火橘色，「奇談」是小龍女的水藍色，中間是鎮雲珠。','兩位主角一樣重要，一眼就懂可以選人。'),
('07','雲來鎮的牌匾','青瓦屋簷下掛著金字匾額，兩邊紅燈籠，主角和土地公站在門口。','最有小鎮的味道，跟遊戲裡的房子同一套。'),
('08','四盞花燈','四個字寫在四盞花燈上，掛成一串發著光。','呼應六鎮燈會的故事，放進遊戲還可以輕輕搖。'),
('09','破碎的鎮雲珠','裂開的翠綠大珠子在後面發光，九片碎片飛散，前面是厚實的金字。','直接講主線：找回九片碎片。'),
('10','朱紅大印','四個字刻成一枚印章，由右往左讀。','最簡單，縮得很小也認得出來。'),
('11','水墨卷軸','攤開的卷軸，墨字配遠山和紅日，兩位主角站在畫裡。','最像傳統故事書，「奇談」的感覺最重。'),
('12','筋斗雲','悟空和小龍女乘著筋斗雲飛過，雲尾巴拉成一道弧線托著字。','輕快，有出發冒險的感覺。')]
def uri(im,fmt='PNG',**k): b=io.BytesIO(); im.save(b,fmt,**k); return f'data:image/{fmt.lower()};base64,'+base64.b64encode(b.getvalue()).decode()
bg=Image.open('out/title_bg.png').convert('RGBA'); H=[]
for n,t,d,g in D:
    im=Image.open(f'out/{n}.png').convert('RGBA'); b=im.getbbox(); im=im.crop(b); q=im.copy(); s=min(1,262/q.height,860/q.width)
    if s<1: q=q.resize((round(q.width*s),round(q.height*s)),Image.LANCZOS)
    m=bg.copy(); m.alpha_composite(q,((960-q.width)//2,max(3,(268-q.height)//2))); sm=im.resize((150,round(im.height*150/im.width)),Image.LANCZOS)
    m.convert('RGB').save(f'out/m{n}.png')
    H.append(f'''<article id="l{n}"><h2><b>{n}</b>{t}</h2><p>{d}<br><span>{g}</span></p>
<div class="row"><figure class="big"><img src="{uri(im)}" width="{im.width}" height="{im.height}" alt="logo {n}：{t}"></figure>
<figure class="mock"><img src="{uri(m.convert('RGB'),'WEBP',quality=88)}" width="960" height="600" alt="{t}放在標題畫面"><figcaption>放進標題畫面的樣子</figcaption></figure>
<figure class="small"><img src="{uri(sm)}" width="{sm.width}" height="{sm.height}" alt=""><figcaption>縮小</figcaption></figure></div></article>''')
nav=''.join(f'<a href="#l{n}">{n} {t}</a>' for n,t,*_ in D)
open('../shots/logo_sample.html','w',encoding='utf8',newline='\n').write(f'''<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>雲來奇談：12 款 logo</title><style>
:root{{color-scheme:dark}}*{{box-sizing:border-box}}body{{margin:0;background:#1a1730;color:#ece8f8;font:17px/1.7 "Microsoft JhengHei","PingFang TC","Noto Sans TC",sans-serif}}main{{max-width:1480px;margin:auto;padding:32px 24px 80px}}h1{{font-size:30px;margin:0 0 6px}}
nav{{display:flex;flex-wrap:wrap;gap:8px;margin:20px 0 8px}}nav a{{color:#ffe08a;text-decoration:none;border:1px solid #4a4478;border-radius:6px;padding:3px 11px;font-size:15px}}nav a:hover,nav a:focus-visible{{background:#38325e}}
article{{border-top:1px solid #3a3560;padding:30px 0 34px;scroll-margin-top:8px}}h2{{font-size:23px;margin:0}}h2 b{{color:#ffd35a;font-size:30px;margin-right:12px}}article p{{margin:4px 0 16px;max-width:62em}}article p span{{color:#b9b2dc}}
.row{{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;position:relative}}figure{{margin:0;border-radius:10px;overflow:hidden}}.big{{background:#343c5c;display:grid;place-items:center;padding:20px;min-height:320px}}img{{max-width:100%;height:auto;display:block}}figcaption{{font-size:14px;color:#a8a2cc;padding:6px 2px}}
.small{{position:absolute;left:12px;bottom:44px;display:none}}@media(max-width:900px){{.row{{grid-template-columns:1fr}}}}</style>
<main><h1>雲來奇談：12 款 logo</h1><div>每款左邊是 logo 原圖，右邊是放進標題畫面的樣子。告訴我號碼就好，也可以混搭，例如「01 的徽章配 09 的字」。</div><nav>{nav}</nav>{''.join(H)}</main></html>''')
o=Image.new('RGB',(480*4,300*3)); [o.paste(Image.open(f'out/m{d[0]}.png').resize((480,300),Image.LANCZOS),(i%4*480,i//4*300)) for i,d in enumerate(D)]; o.save('mocks.png')
