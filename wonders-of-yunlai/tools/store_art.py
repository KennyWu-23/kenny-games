# Steam 商店圖：把 steam/art/src/ 的圖層（人物、夜空、魔君、直式底圖）配上標題，做出每一種尺寸和語言，存到 steam/art/<語言>/（共用的在 common/）
# 在 wonders-of-yunlai/ 跑：uv run --no-project --with pillow --with numpy --with opencv-python-headless python tools/store_art.py
# 標題用 tools/logo/nomoon.py（沒有月亮的版本，放在 steam/art/src/logo_*.png）和 docs/img/logo*.png
import os,cv2,numpy as np
from PIL import Image
L=Image.LANCZOS; S='steam/art/src/'; N=Image.NEAREST
op=lambda p: Image.open(p).convert('RGBA')
LG={l:op(f'{S}logo_{l}.png') for l in ('tw','cn','en')}; FULL={l:op(f'docs/img/logo{x}.png') for l,x in (('tw',''),('cn','-cn'),('en','-en'))}
def put(im,src,x,y,k): f=op(S+src) if isinstance(src,str) else src; f=f.resize((round(f.width*k),round(f.height*k)),L); im.alpha_composite(f,(max(0,round(x)),max(0,round(y))),(max(0,-round(x)),max(0,-round(y)))) 
def patch(im,polys): a=cv2.cvtColor(np.asarray(im.convert('RGB')),cv2.COLOR_RGB2BGR); m=np.zeros(a.shape[:2],np.uint8); [cv2.fillPoly(m,[np.array(p)],255) for p in polys]; return Image.fromarray(cv2.cvtColor(cv2.inpaint(a,m,5,cv2.INPAINT_TELEA),cv2.COLOR_BGR2RGB)).convert('RGBA')
def moon(W,H,cx,cy,r,s=3): # 大滿月：奶油色、邊緣深一點、幾塊月海、外面一圈光
    Y,X=np.mgrid[0:-(-H//s),0:-(-W//s)]*s; d=np.hypot(X-cx,Y-cy); o=np.zeros(d.shape+(4,)); g=np.clip(1-(d-r)/(r*.42),0,1)**2*.62; o[...,:3]=(236,232,190); o[...,3]=np.floor(g*9)/9*255
    rng=np.random.default_rng(7); n=cv2.GaussianBlur(rng.random(d.shape).astype(np.float32),(0,0),17/s*2.4); n=(n-n.mean())/n.std(); n2=cv2.GaussianBlur(rng.random(d.shape).astype(np.float32),(0,0),6/s*2); n2=(n2-n2.mean())/n2.std(); q=n+n2*.35
    c=np.zeros(d.shape+(3,)); c[:]=(255,249,220); c[q>.75]=(250,236,190); c[q>1.35]=(242,222,168); e=np.hypot(X-cx+r*.06,Y-cy-r*.02)>r*.93; c[e]=(249,232,176); m=d<r; o[m,:3]=c[m]; o[m,3]=255
    return Image.fromarray(o.clip(0,255).astype('uint8'),'RGBA').resize((X.shape[1]*s,X.shape[0]*s),N).crop((0,0,W,H))
def sky(): # 1280×608：先把底圖中間的人物、月亮、雲補成夜空（左右的屋頂和星星留著），再放大月亮和人物；右邊留給標題
    a=np.asarray(op(S+'sky.png').convert('RGB')).astype(float).copy(); o=a.copy(); lc,rc=np.median(o[:,186:216],1),np.median(o[:,1006:1036],1)
    lo,hi=np.median(o[:,186:216],1),np.median(o[:,886:940],1); hi[440:]=hi[430:440].mean(0); lo[400:]=lo[390:400].mean(0); ks=lambda c: np.stack([np.convolve(np.pad(c[:,i],12,'edge'),np.ones(25)/25,'valid') for i in range(3)],1); lo,hi=ks(lo),ks(hi)
    X=np.arange(1280); t=np.clip((X-222)/(880-222),0,1)[None,:,None]; sky=np.round((lo[:,None]*(1-t)+hi[:,None]*t)/3)*3
    m=np.zeros(a.shape[:2],np.uint8); m[:440,290:880]=1; m[440:506,222:1000]=1; m[500:566,322:400]|=(a[500:566,322:400,0]>a[500:566,322:400,2]+12).astype(np.uint8); m[502:,397:812]=1; m[502:552,322:398]=1; m[552:563,381:398]=1; m[502:549,812:890]=1; m[549:567,812:839]=1; m[400:440,222:290]=1
    w=cv2.GaussianBlur(m.astype(np.float32),(0,0),20)[...,None]; w=np.where(m[...,None]>0,1,np.where(np.arange(608)[:,None,None]<400,np.clip(w*2,0,1),0)); a=a*(1-w)+sky*w
    return Image.fromarray(a.clip(0,255).astype('uint8')).convert('RGBA')
def moonwide(): im=sky(); im.alpha_composite(moon(1280,608,346,262,292)); put(im,'cut_moon.png',10,14,.85); return im
def hero(): # 收藏庫大圖：完全沒有字，人物放正中間；先做 1920×620 再放大兩倍，像素大小才一致
    im=sky().resize((1920,912),L).crop((0,292,1920,912)); im.alpha_composite(moon(1920,620,960,292,300)); put(im,'cut_moon.png',960-787*.66/2,26,.66); return im.resize((3840,1240),N)
def page(): # 商店頁背景：只有夜空和屋頂，壓暗一點，不搶商店頁的字
    im=sky(); im=im.crop((100,0,1180,608)).resize((1438,810),L); b=np.asarray(im.convert('RGB'),float); return Image.fromarray((b*.62+np.array([14,18,48])*.38).astype('uint8'))
def fightwide(mx=148,gx=1034,k=.86): # 1536×720
    im=op(S+'demon.png'); put(im,'cut_monkey.png',mx,88,k); put(im,'cut_girl.png',gx,44,k); return im
def shade(im,x,y,w,h,a): W,H=im.size; Y,X=np.mgrid[0:H,0:W]; k=np.clip(1.25-np.hypot((X-x)/(w*.72),(Y-y)/h),0,1)[...,None]**1.2*a; b=np.asarray(im.convert('RGB'),float); return Image.fromarray((b*(1-k)+np.array([10,10,38])*k).astype('uint8')).convert('RGBA')
def title(im,l,w,cx,cy,a=.5,full=False): g=(FULL if full else LG)[l]; g=g.resize((w,round(g.height*w/g.width)),L); im=shade(im,cx,cy,g.width,g.height,a) if a else im; im.alpha_composite(g,(round(cx-g.width/2),round(cy-g.height/2))); return im
def fit(im,x,y,w,size): return im.crop((x,y,x+w,y+round(w*size[1]/size[0]))).resize(size,L)
def tall(k): return patch(op(S+'tall_moon.png'),[[(146,318),(190,318),(186,360),(150,362)]]) if k=='moon' else patch(op(S+'tall_fight.png'),[[(419,772),(452,772),(452,832),(434,830),(431,808),(419,800)]])
def small(l): W,H=462,174; a=moonwide(); b=fit(a,870,0,400,(W,H)); return title(b,l,404,231,87,0,True)
def make(l):
    M,F=moonwide(),fightwide(); head=title(fit(M,0,4,1280,(920,430)),l,404,708,176,.35)
    return dict(header=head,library_header=head,small=small(l),main=title(fit(F,140,0,1256,(1232,706)),l,560,616,592,.75),vertical=title(fit(tall('fight'),0,70,832,(748,896)),l,620,374,782,.7),library=title(fit(tall('moon'),0,0,832,(600,900)),l,540,300,765,.65))
def common(): # 三種語言共用：大圖、背景、圖示
    os.makedirs('steam/art/common',exist_ok=True); o='steam/art/common/'; hero().convert('RGB').save(o+'library_hero.png',optimize=True); page().save(o+'page_background.png',optimize=True)
    b=op('docs/img/badge.png'); b.resize((256,256),L).save(o+'shortcut_icon.png',optimize=True); op('game/icon-180.png').convert('RGB').resize((184,184),L).save(o+'community_icon.jpg',quality=95)
if __name__=='__main__':
    common()
    for l in LG:
        os.makedirs(f'steam/art/{l}',exist_ok=True)
        g=LG[l]; g.resize((1280,round(g.height*1280/g.width)),L).save(f'steam/art/{l}/library_logo.png',optimize=True)
        for k,im in make(l).items(): im.convert('RGB').save(f'steam/art/{l}/{k}.png',optimize=True); print(l,k,im.size) if l=='tw' else 0
    o=Image.new('RGB',(1900,1180),'#1b2838'); P=lambda k,x,y,w=None:(lambda i: o.paste(i.resize((w,round(i.height*w/i.width)),L) if w else i,(x,y)))(Image.open(f'steam/art/tw/{k}.png'))
    P('header',0,0); P('main',0,440); P('library',940,0,287); P('vertical',1250,440,600); P('small',1250,0); P('small',1250,200,120); o.save('tools/shots/cover/out/t.png')
