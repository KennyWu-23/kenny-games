# 標題 logo「月下行雲」（2026-12-31 定案）：滿月、金色毛筆字、祥雲，三種語言。寫出 game/src/logo.js、game/lang/<語言>/logo.js、docs/img/logo*.png
# 在這個資料夾跑：uv run --no-project --with pillow --with numpy --with scipy python title.py tw cn en（後面加 out=資料夾 就只存圖、不換正式檔案）
import sys,io,base64
from eng import *
MOON=ramp('#8cb0dc #b8d4f0 #dceefc #fbfeff',8)
def puffs(x0,x1,y,h,n): # 一長條雲：中間高、兩頭低；回傳圓和卷紋
    cs=[]; q=[]
    for i in range(n):
        t=i/(n-1); k=math.sin(math.pi*(t*.86+.07)); x=x0+(x1-x0)*t; r=h*(.45+.55*k)*(1 if i%2 else .72); cs.append((x,y-r*.25,r*1.55,r))
        if i%2 and k>.4: q.append((x,y-r*.3,r*.5,1 if i%4==1 else -1))
    return cs+[((x0+x1)/2,y+h*.18,(x1-x0)*.5,h*.42)],q
def clouds(s,bars,h):
    C=[];Q=[]
    for b in bars: c,q=puffs(*b); C+=c; Q+=q
    s.cloud(C,olc='#24306c',sw=Q,bev=h*.6)
def back(s,cx=320,cy=114,r=106):
    s.glow(cx,cy+4,r*1.65,'#9cc4ff',.5,r*1.2,1.5); m=s.ell(cx,cy,r); s.line(m,3,'#24306c'); no=nd.gaussian_filter(np.random.default_rng(4).random((s.H,s.W)),13); no=(no-no.mean())/no.std(); s.lit(m,MOON,40,(.86,.6),.12,tex=np.where(no>.7,-.14,0))
def gold(s,m,d=6,bev=6):
    e=s.ext(m,2,d,d); s.line(e,3.4); s.flat(e,'#7c1c1c'); s.line(m,1,'#4a1010'); s.lit(m,GOLD,bev,(.98,.42),.36)
def zh(t):
    s=L(640,262); back(s); clouds(s,[(20,330,198,27,11),(300,622,195,27,11)],27); m=np.zeros((s.H,s.W),bool)
    for ch,x,y,z in zip(t,[106,252,384,530],[116,128,120,122],[178,138,134,158]): m|=tan(s,x,y,z) if ch=='谈' else s.glyph(ch,'boku',z,x,y,fat=2.2)
    gold(s,m); clouds(s,[(110,550,230,21,13)],21); return s
def tan(s,x,y,z): # 簡體的「谈」字型裡沒有：右半邊用同字型的「炎」，左邊的言字旁自己畫，筆畫粗細和斜度照毛筆字
    k=z/158; P=lambda *q:[(x+a*k,y+b*k) for a,b in q]; m=s.glyph('炎','boku',z,x+24*k,y,sx=.8,fat=2.2)
    m|=s.stroke(P((-57,-58),(-49,-50),(-40,-40)),7*k,17*k)                                   # 點
    m|=s.stroke(P((-72,-14),(-58,-16),(-44,-21)),12*k,13*k)|s.stroke(P((-44,-21),(-43,10),(-45,46)),16*k,12*k)  # 橫折
    m|=s.poly(P((-51,40),(-51,60),(-46,61),(-16,31),(-19,28),(-38,42)))                       # 提
    return m
def word(s,t,z,cx,y,gap,fat=1.6): # 英文：一個字母一個字母排，照同一條底線、中間對齊
    f=ImageFont.truetype(f"fonts/{F['reggae']}.ttf",int(z*SS)); B=[f.getbbox(c) for c in t]; W=[(b[2]-b[0])/SS for b in B]; x=cx-(sum(W)+gap*(len(t)-1))/2; base=f.getbbox('N'); my=(base[1]+base[3])/2; m=np.zeros((s.H,s.W),bool)
    for c,b,w in zip(t,B,W): m|=s.glyph(c,'reggae',z,x+w/2,y+((b[1]+b[3])/2-my)/SS,fat=fat); x+=w+gap
    return m
def en():
    s=L(640,262); back(s); clouds(s,[(20,330,204,25,11),(300,622,201,25,11)],25); m=word(s,'WONDERS',60,252,60,5,1.4)|word(s,'OF',60,508,60,5,1.4); gold(s,m,4,5); gold(s,word(s,'YUNLAI',122,320,146,9,2.4)); clouds(s,[(110,550,234,18,13)],18); return s
OUT=dict(tw=('雲來奇談','src/logo.js','logo.png'),cn=('云来奇谈','lang/cn/logo.js','logo-cn.png'),en=(None,'lang/en/logo.js','logo-en.png'))
if __name__=='__main__':
    only=[a[4:] for a in sys.argv[1:] if a.startswith('out=')]
    for l in [a for a in sys.argv[1:] if '=' not in a]:
        t,js,png=OUT[l]; s=zh(t) if t else en(); im=Image.fromarray(np.dstack([s.p.clip(0,255),s.a*255]).round().astype(np.uint8),'RGBA'); im=im.crop(im.getbbox())
        if only: im.save(f'{only[0]}/{l}.png'); print(l,im.size); continue
        b=io.BytesIO(); im.save(b,'PNG',optimize=True); open('../../docs/img/'+png,'wb').write(b.getvalue())
        open('../../game/'+js,'w',encoding='utf8',newline='\n').write(f"'use strict';\n// 標題畫面的 logo（{im.width}x{im.height}，一點＝螢幕上一點），由 tools/logo/title.py 產生。圖用 data URI 放在程式裡，直接開檔案玩也看得到\n(function () {{ const im = new Image(); im.src = 'data:image/png;base64,{base64.b64encode(b.getvalue()).decode()}'; G.logo = im; }})();\n"); print(l,im.size,len(b.getvalue()))
