# 簡中、英文版的標題 logo（跟 d1.py 的 n2 同一套石頭大字＋雲＋小人物）：out/02cn.png、out/02en.png。在這個資料夾跑：uv run --no-project --with pillow --with numpy --with scipy python langs.py cn en
from eng import *
import sys
WU=('heroes-8c9fc123af',32); LO=('heroes-5c1bdee558',32)
CLOUDS=dict(cs=[(34,250,26,17),(68,242,34,24),(104,250,40,20),(150,244,34,22),(204,252,40,18),(250,244,30,22),(300,250,42,20),(350,242,34,24),(400,252,40,18),(452,244,36,22),(506,250,40,20),(552,242,36,24),(590,248,32,20)],sw=[(52,240,11),(152,246,10,-1),(252,246,10),(350,244,11,-1),(452,246,10),(552,242,11,-1)])
def stone(s,m,d=12):
    rng=np.random.default_rng(3); no=nd.gaussian_filter(rng.random((s.H,s.W)),1.2); tex=(no-no.mean())*1.4
    e=s.ext(m,d,d,d); s.line(e,3); s.lit(e,ramp('#1c2848 #2c4070 #44609c #6484b8'),3,(.5,.3),.3); s.lit(m,STONE,5,(.86,.5),.34,tex)
def tan(s,x,y,z): # 簡體的「谈」：字型裡沒有，用「炎」加上自己畫的言字旁，粗細跟字型一樣
    k=z/134; m=s.glyph('炎','mochi',z,x+17*k,y,sx=.76,sy=1.0); w=17*k; X=x-46*k; Y=y-56*k
    m|=s.stroke([(X-3*k,Y+8*k),(X+8*k,Y+22*k)],w,w*1.05); m|=s.stroke([(X-12*k,Y+48*k),(X+8*k,Y+48*k),(X+8*k,Y+100*k),(X+20*k,Y+90*k)],w)
    return m
def cn():
    s=L(640,284); m=np.zeros((s.H,s.W),bool); X=[116,254,388,524]
    for ch,x in zip('云来奇',X): m|=s.glyph(ch,'mochi',134,x,150)
    m|=tan(s,X[3],150,134); stone(s,m); s.cloud(**CLOUDS); cast(s); s.save('02cn')
def cast(s):
    s.spr(WU[0],128,90,WU[1],0); s.spr('enemies-746e58ea67',206,97,23); s.spr(LO[0],372,88,LO[1],0); s.spr('enemies-d2ced75360',466,96,23,2); s.spr('enemies-86672458e3',560,84,23); low(s)
def low(s,god=578):
    s.spr('enemies-e59e73ead8',72,242,24); s.spr('enemies-4280cf8744',194,246,12); s.spr('enemies-3f278c2005',310,248,12); s.spr('enemies-a5abb3cb76',436,246,8); s.spr('npcs-3a6187d00e',god,250,32)
    s.spr('items-33edf6987f',252,238); s.spr('items-4147ada47b',42,128); s.spr('items-17636a5a12',406,238)
def word(s,t,font,z,cx,y,gap,sx=1,arc=0): # 一個字母一個字母排，中間對齊
    f=ImageFont.truetype(f'fonts/{F[font]}.ttf',int(z*SS)); W=[(f.getbbox(c)[2]-f.getbbox(c)[0])/SS*sx for c in t]; H0=f.getbbox('W')[3]; x=cx-(sum(W)+gap*(len(t)-1))/2; m=np.zeros((s.H,s.W),bool)
    for i,(c,w) in enumerate(zip(t,W)):
        b=f.getbbox(c); top=(b[1]-f.getbbox('W')[1])/SS; h=(b[3]-b[1])/SS; hw=(f.getbbox('W')[3]-f.getbbox('W')[1])/SS; m|=s.glyph(c,font,z,x+w/2,y-hw/2+top+h/2+arc*abs((i+.5)/len(t)*2-1)**2,sx=sx); x+=w+gap
    return m
def bar(s,m,z,y,gap): # 字尾的 I：字型的 I 有上下橫槓，下面被雲蓋住會看成 T，改用 L 的直劃
    x=np.nonzero(m.any(0))[0].max()/(m.shape[1]/640); k=s.glyph('L','dela',z,x+gap+40,y); c=np.nonzero(k.any(0))[0]; r=np.nonzero(k.any(1))[0]; stem=np.nonzero(k[r.min()+(r.max()-r.min())//4])[0]
    k=k.copy(); k[:,stem.max()+1:]=False; d=int(round((x+gap)*(m.shape[1]/640)))-c.min(); return np.roll(k,d,axis=1)
def en():
    s=L(640,284); m=word(s,'WONDERS','dela',54,268,112,3)|word(s,'OF','dela',54,532,112,3); stone(s,m,8); m=word(s,'YUNLA','dela',98,296,182,4); m|=bar(s,m,98,182,4); stone(s,m,9); s.cloud(**CLOUDS)
    s.spr(WU[0],112,91,WU[1],0); s.spr('enemies-746e58ea67',196,93,23); s.spr(LO[0],300,91,LO[1],0); s.spr('enemies-d2ced75360',388,97,23,2); s.spr('enemies-86672458e3',530,90,23); low(s,602); s.save('02en')
for f in sys.argv[1:]: globals()[f]()
import base64,io,os # 寫成 game/lang/<語言>/logo.js（index.html 會照語言載入）
for f in sys.argv[1:]:
    im=Image.open(f'out/02{f}.png').convert('RGBA'); im=im.crop(im.getbbox()); b=io.BytesIO(); im.save(b,'PNG',optimize=True); os.makedirs(f'../../game/lang/{f}',exist_ok=True)
    open(f'../../game/lang/{f}/logo.js','w',encoding='utf8',newline='\n').write(f"'use strict';\n// 標題 logo（{im.width}x{im.height}），由 tools/logo/langs.py 產生\n(function () {{ const im = new Image(); im.src = 'data:image/png;base64,{base64.b64encode(b.getvalue()).decode()}'; G.logo = im; }})();\n"); print(f,im.size,len(b.getvalue()))
