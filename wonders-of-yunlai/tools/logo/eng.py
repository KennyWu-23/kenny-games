# 像素 logo 畫法：字和圖形先變成遮罩，再用跟遊戲一樣的「色階＋抖色＋深色輪廓」上色
import numpy as np, math
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as nd
SS=4; IMG='../../docs/img/'
BAY=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16-.47
F=dict(syuku='YujiSyuku-Regular',boku='YujiBoku-Regular',potta='PottaOne-Regular',dela='DelaGothicOne-Regular',reggae='ReggaeOne-Regular',mochi='MochiyPopOne-Regular',rock='RocknRollOne-Regular',antique='ShipporiAntique-Regular',kai='LXGWWenKaiTC-Bold',cinzel='CinzelDecorative-Bold',maru='HachiMaruPop-Regular',dot='DotGothic16-Regular')
def hx(c): c=c.lstrip('#'); return np.array([int(c[i:i+2],16) for i in (0,2,4)],float)
def ramp(cs,n=9):
    c=np.array([hx(x) for x in cs.split()]); t=np.linspace(0,len(c)-1,n); return np.array([np.interp(t,range(len(c)),c[:,k]) for k in range(3)]).T
GOLD=ramp('#5a2a10 #a85e18 #e8ac2c #ffe06a #fffbd8',11); RED=ramp('#3c0a1e #841826 #c8322c #ee6a44 #ffb488'); BLUE=ramp('#101848 #243c90 #3c74d4 #74b8f4 #d8f6ff',10)
CLOUD=ramp('#5a78b8 #92b4e4 #c8e0f8 #f2faff #ffffff',9); STONE=ramp('#3e4a62 #6c7c94 #a0b0be #d0dcdc #f8fcf4',10); JADE=ramp('#0c3c40 #1c7468 #44b492 #98e8bc #f0fff0',10); WOOD=ramp('#2a120e #562a18 #8a4c28 #b87840 #e4b478',10); PAPER=ramp('#8a6a40 #c8a870 #ecd8a4 #faf0d0 #fffcec',9); INKR=ramp('#0c0a14 #1c1824 #34303e #5a5664',6); ORANGE=ramp('#5c1410 #b03414 #f07820 #ffb840 #fff0a8',11); NIGHT=ramp('#0c0e2c #181c4c #2a3478 #4658a8',7); STEEL=ramp('#24304e #56709c #9cbce0 #e4f4ff',9)
LINE='#1a1020'
class L:
    def __init__(s,W,H): s.W,s.H=W,H; s.p=np.zeros((H,W,3)); s.a=np.zeros((H,W)); s.yy,s.xx=np.mgrid[0:H,0:W]; s.b=np.tile(BAY,(H//4+1,W//4+1))[:H,:W]
    # ── 遮罩 ──
    def _big(s): return Image.new('L',(s.W*SS,s.H*SS))
    def _dn(s,im): return np.asarray(im.resize((s.W,s.H),Image.BOX))>127
    def glyph(s,ch,font,size,cx,cy,rot=0,sx=1,sy=1,shear=0,fat=0):
        f=ImageFont.truetype(f'fonts/{F[font]}.ttf',int(size*SS)); b=f.getbbox(ch); w,h=b[2]-b[0],b[3]-b[1]; pad=int(size*SS*.5); t=Image.new('L',(w+pad*2,h+pad*2)); ImageDraw.Draw(t).text((pad-b[0],pad-b[1]),ch,font=f,fill=255,stroke_width=int(fat*SS))
        r=math.radians(rot); A=np.array([[math.cos(r),-math.sin(r)],[math.sin(r),math.cos(r)]])@np.array([[1,-shear],[0,1]])@np.diag([sx,sy]); I=np.linalg.inv(A); c=np.array([t.width/2,t.height/2]); o=np.array([cx*SS,cy*SS]); q=c-I@o
        return s._dn(t.transform((s.W*SS,s.H*SS),Image.AFFINE,(I[0,0],I[0,1],q[0],I[1,0],I[1,1],q[1]),Image.BICUBIC))
    def poly(s,pts): im=s._big(); ImageDraw.Draw(im).polygon([(x*SS,y*SS) for x,y in pts],fill=255); return s._dn(im)
    def ell(s,cx,cy,rx,ry=None): ry=ry or rx; return ((s.xx+.5-cx)/rx)**2+((s.yy+.5-cy)/ry)**2<=1
    def rect(s,x0,y0,x1,y1,r=0):
        im=s._big(); ImageDraw.Draw(im).rounded_rectangle((x0*SS,y0*SS,x1*SS-1,y1*SS-1),r*SS,fill=255); return s._dn(im)
    def stroke(s,pts,w,w1=None):
        im=s._big(); d=ImageDraw.Draw(im); w1=w if w1 is None else w1; P=[]
        for (a,b),(c,e) in zip(pts,pts[1:]):
            n=max(1,int(math.hypot(c-a,e-b)*2)); P+=[(a+(c-a)*i/n,b+(e-b)*i/n) for i in range(n)]
        P.append(pts[-1]); 
        for i,(x,y) in enumerate(P): r=(w+(w1-w)*i/max(1,len(P)-1))/2*SS; d.ellipse((x*SS-r,y*SS-r,x*SS+r,y*SS+r),fill=255)
        return s._dn(im)
    def puff(s,L): m=np.zeros((s.H,s.W),bool); [m.__ior__(s.ell(*c)) for c in L]; return m
    @staticmethod
    def grow(m,r): return nd.distance_transform_edt(~m)<=r
    @staticmethod
    def shift(m,dx,dy):
        o=np.zeros_like(m); H,W=m.shape; o[max(0,dy):H+min(0,dy),max(0,dx):W+min(0,dx)]=m[max(0,-dy):H-max(0,dy),max(0,-dx):W-max(0,dx)]; return o
    def ext(s,m,dx,dy,n): # 往 (dx,dy) 方向拉出厚度
        o=m.copy()
        for i in range(1,n+1): o|=s.shift(m,round(dx*i/n),round(dy*i/n))
        return o
    # ── 上色 ──
    def flat(s,m,c,a=1): c=hx(c) if isinstance(c,str) else c; k=m*a; A=k+s.a*(1-k); s.p=np.where(A[...,None]>0,(c*k[...,None]+s.p*(s.a*(1-k))[...,None])/np.maximum(A,1e-6)[...,None],s.p); s.a=A
    def lit(s,m,R,bev=6,g=(.72,.42),k=.42,tex=None,soft=1.0,d=.9): # g：上到下的亮度；bev：圓角多深；k：受光強度
        if not m.any(): return
        dt=nd.distance_transform_edt(m); t=np.clip(dt/bev,0,1); h=np.sqrt(1-(1-t)**2)*bev; h=nd.gaussian_filter(h,soft); gy,gx=np.gradient(h); q=np.sqrt(gx*gx+gy*gy+1); l=(gx*.55+gy*.83)/q
        ys=np.where(m.any(1))[0]; v=(s.yy-ys[0])/max(1,ys[-1]-ys[0]); L_=g[0]+(g[1]-g[0])*v+k*l
        if tex is not None: L_=L_+tex
        n=len(R); i=np.clip(np.round(L_*(n-1)+s.b*d),0,n-1).astype(int); col=R[i]; s.p=np.where(m[...,None],col,s.p); s.a=np.where(m,1,s.a)
    def line(s,m,r=2,c=LINE): s.flat(s.grow(m,r)&~m,c)
    def glow(s,cx,cy,r,c,a=.8,ry=None,pw=1.6):
        ry=ry or r; q=np.clip(1-np.hypot((s.xx-cx)/r,(s.yy-cy)/ry),0,1)**pw*a; q=np.clip(np.round(q*10+s.b)/10,0,1); s.flat(np.ones_like(q),c,q)
    def halo(s,m,r,c,a=.8): q=np.clip(1-nd.distance_transform_edt(~m)/r,0,1)**1.5*a; q=np.clip(np.round(q*10+s.b)/10,0,1); s.flat(np.ones_like(q),c,q)
    def spr(s,name,x,y,n=1,i=0,flip=False,crop=None,k=1,ol=0,clip=None): # x,y 腳底中央
        im=Image.open(IMG+name+'.png').convert('RGBA'); w=im.width//n; im=im.crop((i*w,0,i*w+w,im.height)); b=im.getbbox() if crop is None else crop; im=im.crop(b)
        if flip: im=im.transpose(0)
        if k!=1: im=im.resize((round(im.width*k),round(im.height*k)),0)
        A=np.asarray(im).astype(float); h,w=A.shape[:2]; X=int(x-w/2); Y=int(y-h); B=np.zeros((s.H,s.W,4)); x0,y0=max(0,X),max(0,Y); x1,y1=min(s.W,X+w),min(s.H,Y+h); B[y0:y1,x0:x1]=A[y0-Y:y1-Y,x0-X:x1-X]
        a=B[...,3]/255; 
        if clip is not None: a=a*clip
        if ol: s.flat(s.grow(a>.5,ol),LINE)
        s.p=np.where((a>0)[...,None],B[...,:3]*a[...,None]+s.p*(1-a[...,None]),s.p) if True else 0; s.a=a+s.a*(1-a)
    # ── 常用零件 ──
    def swirl(s,x,y,r,dr=1,c='#7ea6de',w=2,turn=1.6): # 祥雲的卷紋
        P=[(x+dr*math.cos(t)*r*(1-t/(turn*6.6)),y-math.sin(t)*r*(1-t/(turn*6.6))) for t in np.linspace(0,turn*6.283,60)]; s.flat(s.stroke(P,w,w*.6),c)
    def cloud(s,cs,R=CLOUD,ol=2,sw=(),olc='#2a3a78',bev=11): m=s.puff(cs); s.line(m,ol,olc); s.lit(m,R,bev,(.92,.5),.5); [s.swirl(*q) for q in sw]; return m
    def pearl(s,x,y,r,R=JADE,shard=True):
        m=s.ell(x,y,r); s.line(m,2); s.lit(m,R,r,(.62,.4),.5); s.flat(s.ell(x-r*.36,y-r*.42,r*.26,r*.17),'#ffffff')
        s.flat(s.ell(x,y,r)&~s.ell(x-r*.1,y-r*.12,r*.92),R[-2],.55)
    def staff(s,x0,y0,x1,y1,w): # 金箍棒：紅身、兩頭金箍
        L_=math.hypot(x1-x0,y1-y0); u=((x1-x0)/L_,(y1-y0)/L_); P=lambda t:(x0+u[0]*t,y0+u[1]*t); body=s.stroke([P(0),P(L_)],w); A=s.stroke([P(0),P(w*2.6)],w+3)|s.stroke([P(L_-w*2.6),P(L_)],w+3); B=s.stroke([P(w*3.6),P(w*3.8)],w+2)|s.stroke([P(L_-w*3.8),P(L_-w*3.6)],w+2)
        s.line(body|A|B,2); s.lit(body,RED,w*.55,(.55,.5),.5); s.lit(A|B,GOLD,w*.6,(.62,.55),.5); return body|A|B
    def star(s,x,y,r,c='#ffffff'): s.flat(s.poly([(x,y-r),(x+r*.2,y-r*.2),(x+r,y),(x+r*.2,y+r*.2),(x,y+r),(x-r*.2,y+r*.2),(x-r,y),(x-r*.2,y-r*.2)]),c)
    def seal(s,x,y,w,h,txt,font='antique',sz=None,c='#c42a26'):
        s.flat(s.rect(x-2,y-2,x+w+2,y+h+2,4),LINE); s.flat(s.rect(x,y,x+w,y+h,3),c); n=len(txt); sz=sz or min(w,h/n)*.82
        for i,ch in enumerate(txt): s.flat(s.glyph(ch,font,sz,x+w/2,y+h*(i+.5)/n),'#fff2dc')
    def save(s,n): Image.fromarray(np.dstack([s.p.clip(0,255),s.a*255]).round().astype(np.uint8),'RGBA').save(f'out/{n}.png')
T='雲來奇談'
WU=('heroes-09fe5f4d94',32); LO=('heroes-82d0c191b3',32); WUUP=('heroes-527fa7c9d6',16); LOUP=('heroes-b071163c92',16); WUA=('heroes-e3c890a858',20); LOA=('heroes-fcc29f1349',20)
