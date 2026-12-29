# 徽章（悟空和小龍女坐在筋斗雲上）和瀏覽器小圖示
#   badge_src.png：兩個人和雲的底圖（綠色是要去掉的背景；身體用本機繪圖程式畫，頭是定案的對話頭像，劍是手工畫）
#   ride()：大圖 384 點；tab(z)：24～64 點，月亮＋兩顆頭＋祥雲；i16()：16 點，手工排
from eng import *
from PIL import ImageFilter, ImageEnhance
FA=[Image.open(f'../faces/hero{i}.png').convert('RGBA') for i in (0,1)]
def cut(im,x,y,W,H,m):
    a=np.zeros((H,W,4)); A=np.asarray(im).astype(float); h,w=A.shape[:2]; X,Y=int(round(x)),int(round(y)); x0,y0,x1,y1=max(0,X),max(0,Y),min(W,X+w),min(H,Y+h); a[y0:y1,x0:x1]=A[y0-Y:y1-Y,x0-X:x1-X]; a[...,3]*=m; return a
def put(s,im,x,y,m=1,ol=0,oc=LINE):
    B=cut(im,x,y,s.W,s.H,m); a=(B[...,3]>127).astype(float)
    if ol: s.flat(s.grow(a>.5,ol)&(np.ones((s.H,s.W),bool) if np.isscalar(m) else m>0),oc)
    s.p=np.where(a[...,None]>0,B[...,:3],s.p); s.a=np.maximum(s.a,a)
def ring(s,cx,cy,R,w,C=RED):
    D=lambda r:s.ell(cx,cy,r); m=D(R); s.line(m,3); s.lit(m,GOLD,7,(.76,.42),.42); s.flat(D(R-7),LINE); s.lit(D(R-9),C,18,(.56,.36),.18); s.flat(D(R-w+6),LINE); s.lit(D(R-w+4),GOLD,5,(.5,.76),.35); s.flat(D(R-w),LINE); return D(R-w-2)
def back(s,k,R,g=(.45,.9)): s.lit(k,R,1,g,0)
def over(s,keep,k): s.p=np.where(k[...,None],keep[0],s.p); s.a=np.where(k,keep[1],s.a)
def img(s): return Image.fromarray(np.dstack([s.p.clip(0,255),s.a*255]).round().astype(np.uint8),'RGBA')
def clean(im,mn=1500): # 只留大塊，去掉雜點
    a=np.asarray(im).copy(); lb,n=nd.label(a[...,3]>0,np.ones((3,3))); z=nd.sum(a[...,3]>0,lb,range(1,n+1)); a[~np.isin(lb,[i+1 for i,q in enumerate(z) if q>mn])]=0; return Image.fromarray(a,'RGBA')
def key(n,w): # 綠底去背，不壓顏色
    a=np.asarray(Image.open(n).convert('RGB')).astype(float); g=(a[...,1]>200)&(a[...,0]<60)&(a[...,2]<60); A=np.where(g,0,255.); a[g]=0; P=np.dstack([a*(A/255)[...,None],A]); o=[np.asarray(Image.fromarray(P[...,i].astype(np.float32)).resize((w,w),Image.LANCZOS)) for i in range(4)]
    c=np.dstack([np.clip(q/np.maximum(o[3],1)*255,0,255) for q in o[:3]]); return Image.fromarray(np.dstack([c,np.where(o[3]>127,255,0)]).astype(np.uint8),'RGBA')
def ride(W=384): # 月亮要整顆看得到、兩個人坐在前面
    s=L(W,W); C=W/384; cx=W/2; cy=176*C; sky=ring(s,cx,cy,172*C,22*C); back(s,sky,BLUE,(.05,.5)); k0=(s.p.copy(),s.a.copy()); s.glow(cx,150*C,175*C,'#fff0b0',.6); over(s,k0,~sky); mo=s.ell(cx,150*C,116*C); s.lit(mo,ramp('#e8c468 #f8e09c #fff4cc #fffcec',8),20,(.75,.6),.2)
    im=key('badge_src.png',round(412*C)); im=clean(im.crop(im.getbbox())); put(s,im,(W-im.width)//2,W-4-im.height,1,3); return s
def hd(i): # 只要頭：去掉身體、尾巴、劍
    q=np.asarray(FA[i]).copy(); yy,xx=np.mgrid[0:196,0:170]
    if i==0: q[(yy>=153)|((yy>=133)&(xx>=133))]=0
    else: q[(yy>=153)|((yy>=131)&(xx>=117))]=0
    lb,n=nd.label(q[...,3]>0,np.ones((3,3))); z=nd.sum(q[...,3]>0,lb,range(1,n+1)); q[lb!=1+int(np.argmax(z))]=0; return Image.fromarray(q)
HH=[hd(0),hd(1)]; EY=[((67.5,107),(112,107)),((68,114),(107,114))]
def boost(i,t):
    f=HH[i].copy(); d=ImageDraw.Draw(f)
    if i:
        for S in (1,-1):
            for w,c in ((t+8,'#1e1428'),(t,'#fff2d4')):
                for q in ([(24,54),(28,34),(40,18)],[(28,36),(14,30)]): q=[(87+S*x,y) for x,y in q]; d.line(q,fill=c,width=w,joint='curve'); [d.ellipse((x-w/2,y-w/2,x+w/2,y+w/2),fill=c) for x,y in q]
    else:
        q=[(32,85),(58,77),(90,73),(122,77),(140,85)]
        for w,c in ((t+5,'#7a4a10'),(t,'#ffd23c')): d.line(q,fill=c,width=w,joint='curve')
        d.ellipse((90-t*.7,74-t*.7,90+t*.7,74+t*.7),fill='#e8302c'); a=np.asarray(f).astype(float).copy(); m=np.mgrid[0:196,0:170][0]<68; a[m,:3]=np.clip(a[m,:3]*1.15+10,0,255); f=Image.fromarray(a.astype(np.uint8))
    return f
def tab(z,W=264,moon=True):
    k=z/W; B=Image.new('RGBA',(W,W)); d=ImageDraw.Draw(B); w=max(2,round(.8/k))
    if moon: d.ellipse((12,1,W-12,W-23),fill='#c8841c'); d.ellipse((12+w*1.2,1+w*1.2,W-12-w*1.2,W-23-w*1.2),fill='#ffe9a0')
    P=[(-10,W-206),(117,W-212)]; BT=[boost(i,max(7,round(1/k))) for i in (0,1)]
    for i in (1,0):
        A=np.asarray(BT[i])[...,3]>127; X,Y=P[i]; a=np.zeros((W,W),bool); h,ww=A.shape; y0,x0=max(0,Y),max(0,X); a[y0:Y+h,x0:min(W,X+ww)]=A[y0-Y:,x0-X:min(ww,W-X)]
        o=np.asarray(B).copy(); o[nd.distance_transform_edt(~a)<=w]=(30,20,40,255); B=Image.fromarray(o); B.paste(BT[i],P[i],Image.fromarray((A*255).astype(np.uint8)))
    yy,xx=np.mgrid[0:W,0:W]; c=np.zeros((W,W),bool)
    for x,y,r in ((30,244,32),(80,236,33),(132,243,37),(184,236,33),(234,244,32)): c|=((xx-x)/r)**2+((yy-y)/(r*.8))**2<=1
    c|=(yy>240)&(xx>8)&(xx<W-8); c&=yy<W-2; o=np.asarray(B).copy(); o[nd.distance_transform_edt(~c)<=w]=(30,20,40,255); o[c]=(232,184,76,255); n=max(1,round(z/20))*round(1/k); t=np.zeros_like(c); t[:-n]=c[n:]; o[t&c]=(255,246,208,255)
    a=o.astype(np.float32)/255; pm=np.dstack([a[...,:3]*a[...,3:],a[...,3]]); r=np.dstack([np.asarray(Image.fromarray(pm[...,i]).resize((z,z),Image.BOX)) for i in range(4)]); al=r[...,3]; rgb=r[...,:3]/np.maximum(al,1e-3)[...,None]
    q=ImageEnhance.Color(Image.fromarray((np.clip(rgb,0,1)*255).astype(np.uint8)).filter(ImageFilter.UnsharpMask(.7,70,0))).enhance(1.22); q.putalpha(Image.fromarray(np.where(al>.45,255,0).astype(np.uint8)))
    for i,(C1,C2) in enumerate((('#2a1410','#e09a1c'),('#143a90','#3a86e8'))):
        for ex,ey in EY[i]:
            x=int((P[i][0]+ex)*k); y=int((P[i][1]+ey)*k); h=max(2,round(z/12)); w_=max(1,round(z/20))
            for dy in range(h):
                for dx in range(w_): q.putpixel((x+dx,y-h//2+dy),tuple(int(v) for v in hx(C1 if dy<max(1,h*.6) else C2))+(255,))
            if z>=28: q.putpixel((x,y-h//2),(255,255,255,255))
    return q
def hand(M,R):
    im=Image.new('RGBA',(len(M[0]),len(M)))
    for y,r in enumerate(M):
        assert len(r)==len(M[0]),(y,len(r))
        for x,c in enumerate(r):
            if R[c]: im.putpixel((x,y),tuple(int(v) for v in hx(R[c]))+(255,))
    return im
PAL=dict(zip('.BoGrFehLapscWbYyMm',[None,'#7a3e1a','#b8702e','#f8c83c','#e0302c','#ffd4ac','#241018','#3465cc','#86b4f8','#f4e2b4','#f06aa8','#ffe0c8','#163c98','#ffffff','#58a8f0','#fff6d0','#e0a840','#a8603c','#d0706a']))
def i16(): return hand('''..B..B....a..a..
.BB.BB..aa..aa..
BBoBBoB.hhahhahh
BoBBoBBBhLhhhhLh
GGGrrGGGchhLLhhc
.BFFBFFBphLhhhhp
FBFeFeFBphshhshp
FBFeFeFBhscsscsh
.BFFFFFBhscsscsh
.BFFMFFBhssmmssh
..BFFFB.hhsssshh
.YYrGrYYhWWbbWWY
YYYYrYYYYYWbWYYY
YYYYYYYYYYYYYYYY
yYYYyyYYYYyyYYYy
.yyyy..yyyy.yyy.'''.split('\n'),{**PAL,'n':'#ffe08a'})
