# 西倫森林和市民團據點外圍：本機繪圖模型的原圖（ai-draw/sw/job23.py 畫的）→ 遊戲用的小張像素圖（game/assets）。零件用 props.py 的
# 用法：uv run --no-project --with pillow --with numpy --with scipy python tools/art/forest.py
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
from props import *
from PIL import ImageDraw,ImageFont
PX=42; CELL=(136,96)                                                     # 擺設一個單位幾個像素；怪物一格的大小（一個單位 80 像素，跟小人一樣）
def cutout(f,thin=False):                                                # 背景有漸層的圖：從邊緣往裡面淹，碰到明顯的輪廓就停；被包住的背景色也去掉
    a=np.asarray(Image.open(SRC+f).convert('RGB')).astype(int); H,W,_=a.shape; r,g,b=a[...,0],a[...,1],a[...,2]
    if thin:                                                             # 細樹枝：跟附近的背景比，差很多的才是樹
        s=np.stack([ndi.zoom(ndi.median_filter(ndi.zoom(a[...,k].astype(float),.25,order=1),31,mode='nearest'),4,order=1)[:H,:W] for k in range(3)],2); s=np.pad(s,((0,H-s.shape[0]),(0,W-s.shape[1]),(0,0)),'edge'); d=np.abs(a-s).sum(2); return a,(d>62)
    G=np.zeros((H,W)); 
    for ax in (0,1):
        for k in range(3): G=np.maximum(G,np.abs(np.diff(a[...,k],axis=ax,prepend=np.take(a[...,k],[0],ax))))
    l,_=ndi.label(G<26); e=set(np.concatenate([l[0],l[-1],l[:,0],l[:,-1]]))-{0}; out=np.isin(l,list(e)); bg=np.median(a[out],0); n=a/np.maximum(np.linalg.norm(a,axis=2),1)[...,None]
    like=((n@(bg/np.linalg.norm(bg)))>.985)&(r-g>14)&(b-g>8); out=ndi.binary_dilation(out,iterations=2)|like; return a,~out
def flatkey(f):                                                          # 背景是一整片純色的圖
    a,m=key(Image.open(SRC+f)); return a,m
def plug(m,n=500): h=ndi.binary_fill_holes(m)&~m; l,k=ndi.label(h); s=ndi.sum(h,l,range(1,k+1)); return m|np.isin(l,1+np.where(np.asarray(s)<n)[0])      # 補上身體裡面的小洞
def ground(a,m,b,f=.1):                                                  # 腳下的影子：最下面一小段偏紫的都不要
    y=int(b[3]-(b[3]-b[1])*f); s=a[y:b[3]]; r,g,k=s[...,0],s[...,1],s[...,2]; bad=(r>g+6)&(k>g+14)&(s.sum(2)<330); m=m.copy(); m[y:b[3]]&=~bad; return m
def trim(m,b): ys,xs=np.where(m[b[1]:b[3],b[0]:b[2]]); return b[0]+xs.min(),b[1]+ys.min(),b[0]+xs.max()+1,b[1]+ys.max()+1
def biggest(m,it=3): l,n=ndi.label(ndi.binary_dilation(m,iterations=it)); return m&(l==1+np.argmax(ndi.sum(m,l,range(1,n+1))))
def grab(a,m,b,f=.1,it=2):
    q=np.zeros_like(m); q[b[1]:b[3],b[0]:b[2]]=m[b[1]:b[3],b[0]:b[2]]; q=ndi.binary_opening(q,iterations=1); q=ground(a,q,b,f); q=biggest(q,it); return q,trim(q,b)
def monster(name,f,unit,order,gain=(1,1,1),colors=30,chop=0):                   # unit：圖上幾個像素是一個單位
    a,m=cutout(f); m=plug(m); bs=sorted([b for b in blobs(m) if b[3]-b[1]>60],key=lambda b:b[0]); W,H=CELL; o=Image.new('RGBA',(W*len(order),H)); print(name,bs)
    for i,k in enumerate(order):
        c=bs[k]; q,b=grab(a,m,(c[0],c[1],c[2],c[3]-chop),.10,7); s=80/unit; w,h=round((b[2]-b[0])*s),round((b[3]-b[1])*s); im=down(np.clip(a*np.array(gain),0,255).astype(int),q,b,w,h,colors,.45); o.paste(im,(W*i+(W-w)//2,H-h),im)
    o.save(OUT+name+'.png')
def prop(name,f,at,w=None,h=None,gain=(1,1,1),colors=26,thin=False,px=PX,f0=.08,holes=False,cover=.45,flat=False):
    a,m=flatkey(f) if flat else cutout(f,thin); H,W=m.shape
    if thin: L=a@np.array([.3,.6,.1]); a=np.clip(np.stack([L*1.10+8,L*.95+4,L*.78],2),0,255).astype(int)
    if at: b=min(blobs(m),key=lambda b:abs((b[0]+b[2])/2-at[0]*W)+abs((b[1]+b[3])/2-at[1]*H))
    else: b=(0,0,W,H)
    if holes: m=ndi.binary_fill_holes(m)
    if thin: m=biggest(m,2); b=trim(m,b); m[b[3]-int(H*.035):]&=np.abs(np.arange(W)-W*.50)[None]<W*.09; q=m; b=trim(q,b)
    else: q,b=grab(a,m,b,f0,3)
    if w: w=round(w*px); h=round(w*(b[3]-b[1])/(b[2]-b[0]))
    else: h=round(h*px); w=round(h*(b[2]-b[0])/(b[3]-b[1]))
    im=down(np.clip(a*np.array(gain),0,255).astype(int),q,b,w,h,colors,cover); im.save(OUT+name+'.png'); print(name,w,h); return im
# 路標：同一根木牌，每個路口寫不一樣的地名
SIGNS={'sign':('東北 拉林','西 市民團'),'signv':('東 市民團','南 馬達里'),'signy':('東 平原','西 修道院'),'signe':('東 首都','西 馬達里')}
def signpost(base,name,up,dn):
    im=base.copy(); W,H=im.size; d=ImageDraw.Draw(im); T=ImageFont.truetype('C:/Windows/Fonts/msjhbd.ttc',15); d.fontmode='1'
    for t,x,y in [(up,W*.44,H*.187),(dn,W*.48,H*.414)]:
        for dx,dy,c in [(1,1,(222,176,110)),(0,0,(52,30,18))]: d.text((x+dx,y+dy),t,font=T,anchor='mm',fill=c+(255,))
    im.save(OUT+name+'.png'); print(name)
def main():
    if sys.argv[1:]==['signs']:
        base=prop('sign','osign_7071.png',(.25,.5),h=2.0,px=72,gain=(.92,.9,.88),f0=.06)
        for name,(up,dn) in SIGNS.items(): signpost(base,name,up,dn)
        return
    monster('mcap','mcap_7001.png',330,[0,1,2],(.97,.95,.92),chop=22); monster('mbird','mbird_7011.png',310,[0,1,2],(.96,.94,.92)); monster('mworm','mworm_7021.png',285,[2,1,2]); monster('mbeet','mbeet_7031.png',262,[0,1,2])
    prop('fir','ofir_7041.png',None,h=5.8,gain=(.80,.80,.74),colors=34); prop('bare','obare_7051.png',None,h=5.4,gain=(1,1,1),colors=18,thin=True,cover=.30)
    F='oflora_7061.png'; prop('posy',F,(.18,.28),w=1.0,gain=(.95,.92,.95),holes=True,flat=True,colors=30); prop('berry',F,(.52,.28),w=.72,gain=(.9,.9,.86)); prop('blade',F,(.82,.28),w=.9,gain=(.95,.9,.8)); prop('stump',F,(.18,.72),w=1.0); prop('log',F,(.52,.72),w=1.35,gain=(.9,.92,.9)); prop('toad',F,(.82,.72),w=.6)
    C='ocamp_7081.png'; P=lambda *a,**k: prop(*a,flat=True,holes=True,**k); prop('barrel',C,(.2,.3),h=1.0,gain=(1.2,1.1,1),f0=.05); prop('barrels',C,(.5,.3),h=1.35,gain=(1.2,1.1,1),f0=.05); P('crate',C,(.82,.3),w=1.15,gain=(1.05,1,.95),f0=.05); P('crates',C,(.18,.72),w=1.15,gain=(1.05,1,.95),f0=.05); prop('logs',C,(.5,.72),w=1.6,f0=.05); prop('rack',C,(.82,.72),w=1.5,f0=.04)
    base=prop('sign','osign_7071.png',(.25,.5),h=2.0,px=72,gain=(.92,.9,.88),f0=.06)
    for name,(up,dn) in SIGNS.items(): signpost(base,name,up,dn)
    prop('board','osign_7071.png',(.73,.5),h=1.8,px=60,gain=(.92,.9,.88),f0=.06,flat=True)
    tex('oplank_7091.png','plank.png',256,28,(.62,.70,.74),.95); tex('oblock_7101.png','block.png',256,34,(1.05,1.0,.94),1.0)
    a=Image.open(SRC+'omist_7111.png').convert('RGB'); a.resize((608,352),Image.BOX).quantize(56,dither=0).convert('RGB').save(OUT+'canopy.png')
if __name__=='__main__': main()
