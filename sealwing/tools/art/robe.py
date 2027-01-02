# 貝加路思：長袍拖到地上，看不到腿，不能用 actors.py 拆關節的做法。身體整塊擺（前傾、上下、裙襬飄），鞋子和袖子另外擺
# 用法（都在 sealwing/ 底下跑，前面加 uv run --no-project --with pillow --with numpy --with scipy）：python tools/art/robe.py [walk|battle] → game/assets/hd/begg.webp（欄位跟 actors.py 一樣：站、走 24、跑 24、吸氣）、begg_b.webp（格子跟 battle.py 一樣）；OUT=資料夾/ 可以先輸出到別處
import math, os, sys; sys.path.insert(0,'tools/art')
import numpy as np
from multiprocessing import Pool
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
SRC='C:/Users/user/ai-draw/sw/pp/begg2_9511_.72.png'; GR=686; SH=(618,292); HA=(600,482); VIEW=dict(front=(218,64,392),side=(630,500,800),back=(1010,858,1160)); SLV=[(604,268),(634,266),(648,300),(655,400),(657,470),(641,530),(612,508),(582,500),(566,446),(584,370),(596,310)]
WHO=os.environ.get('ROBE','begg')                         # ROBE=fion：變年輕的菲奧林（同一件袍子，深褐長髮、沒有皺紋）→ fion.png、fion_b.png
def young():
    im=Image.open(SRC).convert('RGB'); a=np.asarray(im).astype(float); yy,xx=np.mgrid[:704,:a.shape[1]]; l=a.mean(2); sat=a.max(2)-a.min(2); head=(yy>104)&(yy<240)&(((xx>170)&(xx<268))|((xx>530)&(xx<575)&(yy<165))); hair=head&(sat<34)&(l>95)
    hair|=(yy>110)&(yy<160)&(xx>530)&(xx<560)&(l>120)&(a[...,1]>a[...,0]*.62)&(a[...,0]<a[...,2]+50); eye=(yy>151)&(yy<170)&(((xx>188)&(xx<212))|((xx>222)&(xx<246))); hair&=~eye; t=np.clip((l-95)/150,0,1)[...,None]; a=np.where(hair[...,None],np.array([46,30,26])*(1-t)+np.array([104,70,50])*t,a); im=Image.fromarray(a.clip(0,255).astype('uint8'))
    k=4; c=im.crop((100,60,720,320)).resize((620*k,260*k),Image.BICUBIC); d=ImageDraw.Draw(c); P=lambda L:[((x-100)*k,(y-60)*k) for x,y in L]; line=lambda L,f,w:d.line(P(L),fill=f,width=int(w*k),joint='curve'); poly=lambda L,f:d.polygon(P(L),fill=f); LN,SK,HR=(128,54,44),(246,184,132),(50,32,28)
    poly([(197,172),(237,172),(235,190),(217,196),(199,190)],SK); line([(210,184),(224,184)],LN,3.2)                                         # 嘴：平平的一條，不笑
    for s in (-1,1): X=lambda x:217+s*x; line([(X(8),149),(X(28),146)],HR,4.6); line([(X(8),155),(X(27),154)],HR,4); line([(X(30),152),(X(33),176),(X(34),206)],HR,7)            # 眉毛、兩邊垂下來的頭髮
    line([(552,149),(569,147)],HR,4.4); poly([(557,180),(572,174),(572,190),(557,190)],SK); line([(553,185),(562,185)],LN,3.2)
    im.paste(c.resize((620,260),Image.LANCZOS),(100,60)); return np.asarray(im).astype(float)
def base():                                              # 照原作：瘦、圓兜帽、短白髮、沒有鬍子、帶笑。底圖的臉年輕了一點，補法令紋、凹頰、額頭皺紋；胸口的交叉領蓋掉（縮成小人一格大約是這裡 5 像素，所以畫得粗）
    im=Image.open(SRC).convert('RGB'); k=4; c=im.crop((100,60,720,320)).resize((620*k,260*k),Image.BICUBIC); d=ImageDraw.Draw(c); P=lambda L:[((x-100)*k,(y-60)*k) for x,y in L]; line=lambda L,f,w:d.line(P(L),fill=f,width=int(w*k),joint='curve'); poly=lambda L,f:d.polygon(P(L),fill=f)
    LN,WH,IN,PU,SK=(128,54,44),(240,240,240),(56,38,76),(96,70,132),(232,164,112)
    for s in (-1,1):                                     # 正面：垂在兩邊的長髮改成兜帽裡的陰影、白眉毛、往上翹的嘴角、凹頰
        X=lambda x:217+s*x; poly([(X(42),180),(X(32),183),(X(27),196),(X(18),206),(X(17),214),(X(26),238),(X(48),236),(X(46),205)],IN); line([(X(9),150),(X(19),146),(X(29),151)],WH,5); line([(X(25),176),(X(22),188)],(198,122,78),3)
    poly([(196,203),(205,205),(217,220),(229,205),(238,203),(232,218),(217,231),(202,218)],PU); poly([(192,176),(242,176),(238,192),(217,196),(196,192)],SK); line([(207,182),(212,185),(217,186),(222,185),(227,182)],LN,3.6)      # 嘴：小小的、嘴角往上，縮小後大約 4 像素寬；畫大了會變成一張大嘴
    line([(553,150),(561,146),(570,149)],WH,5); poly([(556,180),(570,176),(570,190),(556,190)],SK); line([(552,186),(558,185),(562,182)],LN,3.4); line([(573,172),(571,184)],(198,122,78),3); poly([(570,216),(585,212),(584,228),(572,232)],PU)
    im.paste(c.resize((620,260),Image.LANCZOS),(100,60)); a=np.asarray(im).astype(float) if WHO=='begg' else young(); r,g,b=[a[...,i] for i in range(3)]; l=a.mean(2); pink=(r>g+80)&(b>g+60)&(r>150); yy,xx=np.mgrid[:704,:a.shape[1]]; q=pink&(yy>300)&(((xx>640)&(xx<662)&(yy>338)&(yy<388))|((xx>935)&(xx<1085)&(yy<470))); a[ndi.binary_dilation(q,iterations=3)&(yy>300)]=(58,42,82); r,g,b=[a[...,i] for i in range(3)]; pur=(b>g+10)&(r<175)&(g<150)&(b<190)&(r-b<6)       # 袍子壓深一點、紫一點，跟頭像同色
    a=np.where(pur[...,None],a*np.array([.90,.85,.91]),a); return Image.fromarray(a.clip(0,255).astype('uint8'))
def edge(a,m):                                            # 邊緣沾到的粉紅底：往裡收一圈，最外面兩圈的顏色換成裡面的
    m=ndi.binary_erosion(m,iterations=1); core=ndi.binary_erosion(m,iterations=2); i=ndi.distance_transform_edt(~core,return_distances=False,return_indices=True); r,g,b=[a[...,c] for c in range(3)]; z=m&~core&(r>g+34)&(b>g+18); a[z]=a[i[0],i[1]][z]*.8; return m
def ankle(a,shoe,n=18):                                   # 鞋子上面多畫一截暗的，藏在袍子裡；腳抬起來時才不會看到背景
    a,s=a.copy(),shoe.copy()
    l,c=ndi.label(shoe)
    for i in range(1,c+1):                               # 側面只接在腳跟那一半，鞋尖不接
        q=l==i; xs=np.where(q.any(0))[0]; w=len(xs)
        for x in xs[int(w*(.45 if 480<xs[0]<800 else .16)):int(w*(1 if 480<xs[0]<800 else .84))]: y=np.where(q[:,x])[0][0]; a[y-n:y+2,x]=(36,24,50); s[y-n:y,x]=True
    return a,s
def sheet():
    from people import matte; from actors import smallhead
    a,m=matte(base()); a=a.astype(float); m=edge(a,m)
    for (c,x0,x1),cx in zip(VIEW.values(),(218,600,1010)): a,m=smallhead(a,m,cx,240,.88,60,x0,x1)
    l=a.mean(2); sat=a.max(2)-a.min(2); Y=np.arange(m.shape[0])[:,None]; shoe=m&(Y>646)&(sat<26); shoe=ndi.binary_dilation(shoe,iterations=2)&m&(Y>646); l_,c_=ndi.label(shoe); z_=ndi.sum(shoe,l_,range(1,c_+1)); shoe=np.isin(l_,1+np.where(z_>=80)[0])      # 太小的雜點不是鞋子
    im=Image.new('1',(m.shape[1],m.shape[0])); ImageDraw.Draw(im).polygon(SLV,fill=1); sl=np.asarray(im)&m; hole=ndi.binary_dilation(sl,iterations=3)&m; b=a.copy()
    ys=np.where(hole.any(1))[0]; good=lambda q:q[(q[:,2]>q[:,1]+14)&(q[:,0]<q[:,2]-6)&(q.sum(1)>200)]; E=np.full((2,len(ys),3),np.nan)      # 袖子拿掉以後，後面的袍子補起來：每一排左右兩邊的布料顏色，上下再抹平，才不會有一道一道的橫紋；不要沾到描邊、腰帶和粉紅底
    for n,y in enumerate(ys):
        x=np.where(hole[y])[0]
        for s,p in enumerate((a[y,x[0]-12:x[0]-3],a[y,x[-1]+4:x[-1]+13])): p=good(p); E[s,n]=np.median(p,0) if len(p) else np.nan
    for s in (0,1):
        for c in range(3): v=E[s,:,c]; k=~np.isnan(v); v=np.interp(np.arange(len(ys)),np.where(k)[0],v[k]); E[s,:,c]=ndi.gaussian_filter1d(ndi.median_filter(v,61,mode='nearest'),10)
    for n,y in enumerate(ys):
        x=np.where(hole[y])[0]; q=np.linspace(0,1,len(x))[:,None]; b[y,x]=(E[0,n]*(1-q)+E[1,n]*q)*(1-.08*np.sin(q*math.pi)) if not 354<=y<=370 else (62,44,88)
    im=Image.new('1',(m.shape[1],m.shape[0])); ImageDraw.Draw(im).polygon([(588,488),(660,470),(660,545),(606,545)],fill=1); X=np.arange(m.shape[1])[None,:]; z=(hole|np.asarray(im)&m)&(Y>370)      # 腰帶以下：照下襬原本的畫法，前面亮、後面暗，中間一條界線直直接上來；袖子畫在袍子上的影子也抹掉
    lo,hi=np.median(a[545:565,574:600].reshape(-1,3),0),np.median(a[545:565,622:645].reshape(-1,3),0); b=np.where(z[...,None],np.where((X<607)[...,None],lo,hi),b); b[(z&(np.abs(X-613)<1.5)&(Y>430))]=hi*.72
    rgba=lambda c,k:np.dstack([c.clip(0,255),k*255.]).astype('uint8')
    return rgba(a,m&~shoe),rgba(b,m&~shoe),rgba(*ankle(a,shoe)),rgba(a,sl)
S_=None
def src():
    global S_; S_=S_ or sheet(); return S_
def bake(kind,t,lean=0,hs=1,W=96,H=152,gy=None,shift=0,sleeve=True):    # t：None 站、'in' 吸氣、('walk'|'run',0～1)、('idle',0～1)
    from actors import K,GY,SC
    whole,body,shoe,sl=src(); c,x0,x1=VIEW[kind]; g=gy or GY; CW,CH=W*K,H*K; Y,X=np.mgrid[0:CH,0:CW].astype('float32'); sy=GR-(g-Y)/SC/hs; sx=(X-CW/2-shift)/SC+c; mode,p=t if isinstance(t,tuple) else (None,0); w=mode in('walk','run'); r=mode=='run'; p*=2*math.pi; out=np.zeros((CH,CW,4),'uint8')
    def draw(L,qx,qy,dim=1):
        ix,iy=np.rint(qx).astype(int),np.rint(qy).astype(int); ok=(ix>=x0)&(ix<x1)&(iy>=0)&(iy<704); q=np.zeros_like(out); q[ok]=L[iy[ok],ix[ok]]; v=q[...,3]>0; out[v]=q[v]*np.array([dim]*3+[1]) if dim!=1 else q[v]
    A=1.5 if r else 1; gos=[]; from actors import BOB; cu=float(BOB((p/(2*math.pi)*8)%4)) if w else 0      # cu：跟主角同一條起伏，踩地時沉到底、離地時最高
    for i,h in enumerate((math.pi,0)):                       # 鞋子：踩地往後滑、抬起往前跨
        q=((p+h)/(2*math.pi))%1; st=q<.6; go=(1-2*q/.6) if st else -math.cos((q-.6)/.4*math.pi); up=0 if st else math.sin((q-.6)/.4*math.pi); go,up=go*w,up*w; gos.append(go)
        if kind=='side': draw(shoe,sx+30*A*go-(14 if i==0 else -8)*(not w)-(18 if i else 6),sy+(8+8*r)*up,.8 if i==0 else 1)
        else: half=(sx<c) if i==0 else (sx>=c); draw(shoe,np.where(half,sx,-9),sy-((7 if kind=='front' else -4)*go-9*up)*A)
    bob=(3+4.5*r)*cu if w else 1.6 if t=='in' else 1.3*math.sin(p) if mode=='idle' else 0
    by=sy+bob*np.clip((GR-sy)/250,0,1); k=np.clip((by-240)/(GR-240),0,1.1); far=np.clip(np.abs(sx-c)/90,0,1.3); ln=lean+(.13+.012*math.sin(2*p) if r else .02 if w else 0)*(kind=='side'); bx=sx+ln*np.clip(GR-by,0,None)
    if kind=='side': bk=np.clip((bx-(c+10))/80,0,1.3); d=A*w*(-(max(gos)-.45)*34*np.exp(-((k-.72)/.34)**2)*np.clip(1-bk,0,1)**.7+k**1.7*bk*(10+8*r+7*np.sin(p*2-k*2.6-.7)))      # 前面：膝蓋把袍子往前頂；後面：下襬慢半拍飄
    else: d=A*w*k**1.6*(6*np.sin(p-k*1.5)+far*np.sign(sx-c)*(2+3*np.sin(p*2-k*1.8)))
    if kind!='side' and w: by=by-A*5*np.clip(k,0,1.1)**2.5*math.sin(p)*np.clip((sx-c)/60,-1,1)      # 正面背面：踏出去那一側的下襬掀起來一點
    if t=='in' or mode=='idle': d=d+k*far*np.sign(sx-c)*1.4*(1 if t=='in' else math.sin(p))
    if kind=='side':
        import armswing as SW; g_=SW.ease(math.cos(p)); hand=lambda g,dx,dim:draw(sl,*SW.bend(bx-dx,by,616,SH[1],542,410,*SW.pose(g,'wide')),dim)
        if w and sleeve: hand(-g_,-7,.76)                  # 遠的那隻手，跟近的這隻一前一後（armswing.py，跟村民同一套）
        draw(whole if sleeve and not w else body,bx-d,by)
        if w and sleeve: hand(g_,0,1)
    else: arm=np.clip((np.abs(sx-c)-62)/46,0,1)*np.clip((by-300)/90,0,1)*np.clip((640-by)/90,0,1); draw(whole,bx-d,by-(12 if r else 11)*w*math.sin(p)*np.sign(sx-c)*arm)
    return Image.fromarray(out)
def walk1(q): from actors import shrink,K,D; k,t=q; return shrink(bake(k,t),K//D)
def walk():
    import actors; from actors import crisp,hdsave,D; FW,FH=actors.FW*D,actors.FH*D; N=24; ts=[None]+[(m,i/N) for m in('walk','run') for i in range(N)]+['in']; n=len(ts); C=np.zeros((FH*4,FW*n,3)); A=np.zeros((FH*4,FW*n))
    with Pool(8) as po: R=po.map(walk1,[(k,t) for k in('front','side','back') for t in ts],6)
    for r,(j,f) in enumerate(((0,0),(1,0),(2,0),(1,1))):
        for i in range(n): c,al=R[j*n+i]; at=np.s_[r*FH:(r+1)*FH,i*FW:(i+1)*FW]; C[at]=c[:,::-1] if f else c; A[at]=al[:,::-1] if f else al
    hdsave(crisp(C,A),WHO)
# ── 戰鬥：一手拿著鑲寶石的枴杖
def staff():
    im=Image.new('RGBA',(300,620)); d=ImageDraw.Draw(im); d.line([(150,70),(150,600)],fill=(40,28,34,255),width=22); d.line([(150,70),(150,597)],fill=(126,84,52,255),width=13); d.line([(147,80),(147,590)],fill=(168,120,76,255),width=4)
    for a,b in (((150,100),(112,44)),((150,100),(188,44))): d.line([a,b],fill=(40,28,34,255),width=20); d.line([a,b],fill=(150,108,60,255),width=11)
    d.ellipse((118,14,182,78),fill=(40,24,56,255)); d.ellipse((124,20,176,72),fill=(150,96,214,255)); d.ellipse((132,27,152,46),fill=(236,214,255,255)); return im
def fight(q):
    import actors as A; from actors import K,SC,shrink
    A.FW,A.FH=192,176; W,H=192,176; g=H*K-26; m=q.get('t',('idle',0)); lean,hs,sh=q.get('lean',0),q.get('hs',1),q.get('shift',0)
    sl=src()[3]; cv=bake('side',m,lean,hs,W,H,g,sh,sleeve=False); r=m[0]=='run'; ln=lean+(.13 if r else 0)
    def fw(x,y): return W*K/2+sh+(x-ln*(GR-y)-630)*SC,g-(GR-y)*SC*hs
    def rot(im,px,py,ang,X,Y,s=SC):                          # 圖上的 (px,py) 轉 ang 度、放到畫布 (X,Y)；正的角度＝往左（敵人）抬
        t=math.radians(ang); co,si=math.cos(t)/s,math.sin(t)/s; return im.transform((W*K,H*K),Image.AFFINE,(co,si,px-co*X-si*Y,-si,co,py+si*X-co*Y),Image.BICUBIC)
    a=q.get('arm',18); X,Y=fw(*SH); t=math.radians(a); vx,vy=HA[0]-SH[0],HA[1]-SH[1]; hx=X+(vx*math.cos(t)-vy*math.sin(t))*SC*.96; hy=Y+(vx*math.sin(t)+vy*math.cos(t))*SC*.96
    hold=max(q.get('hold',330),602-(g+4-hy)/max(.2,math.cos(math.radians(q.get('st',0)))))      # 杖底不會插到地底下：手往上握一點
    st=rot(staff(),150,hold,-q.get('st',0),hx,hy,1.0); sm=rot(Image.fromarray(sl),*SH,a,X,Y,SC*.98)
    cv.alpha_composite(st); cv.alpha_composite(sm); return shrink(cv,K//A.D)
def poses():
    o=[]; mix=lambda a,b,t:{k:(a.get(k,D0[k])+(b.get(k,D0[k])-a.get(k,D0[k]))*t) for k in D0}; D0=dict(lean=.05,hs=.97,arm=46,st=10,shift=0)
    for i in range(12): z=math.sin(i*math.pi/6); o.append(dict(D0,t=('idle',i/12),arm=46+2.5*z,hs=.97+.006*z))
    for i in range(12): z=math.sin(i*math.pi/6); o.append(dict(t=('run',i/12),lean=.05,arm=34+14*z,st=26+6*z))
    up=dict(lean=-.06,hs=1,arm=132,st=-30,shift=14); hit=dict(lean=.20,hs=.92,arm=70,st=66,shift=60); end=dict(lean=.24,hs=.9,arm=40,st=88,shift=56); u2=dict(lean=.02,hs=.93,arm=-20,st=-40,shift=0); h2=dict(lean=.20,hs=.93,arm=62,st=62,shift=60); e2=dict(lean=.12,hs=.96,arm=108,st=20,shift=50)
    cut=lambda a,u,h,e,b:[mix(a,u,.55),dict(D0,**u),mix(u,h,.5),dict(D0,**h),mix(h,e,.55),dict(D0,**e),mix(e,b,.5)]
    o+=cut(D0,up,hit,end,D0)+cut(D0,u2,h2,e2,D0)
    o+=[dict(lean=-.16,hs=.95,arm=58,st=2,shift=20),dict(lean=.10,hs=.86,arm=72,st=6,shift=0),dict(lean=-.03,hs=1,arm=112,st=-4,shift=0),dict(lean=.14,hs=.96,arm=92,st=30,shift=30),dict(lean=-.02,hs=1,arm=128,st=-6,shift=0),dict(lean=.26,hs=.62,arm=66,st=34,shift=-6)]
    return o
def battle():
    import actors as A; W,H,COLS=192*A.D,176*A.D,11; ps=poses()
    with Pool(8) as po: R=po.map(fight,ps,3)
    n=-(-len(ps)//COLS); C=np.zeros((H*n,W*COLS,3)); Al=np.zeros((H*n,W*COLS))
    for i,(c,al) in enumerate(R): r,k=divmod(i,COLS); C[r*H:(r+1)*H,k*W:(k+1)*W]=c; Al[r*H:(r+1)*H,k*W:(k+1)*W]=al
    A.hdsave(A.crisp(C,Al),WHO+'_b')
if __name__=='__main__':
    import actors; actors.OUT=os.environ.get('OUT','game/assets/')
    for f in (sys.argv[1:] or ['walk','battle']): dict(walk=walk,battle=battle)[f]()
