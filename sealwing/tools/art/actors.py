# 設計圖（ai-draw/sw 的三面圖）→ 走路圖集：把大張原圖拆成頭、身體、手、大腿、小腿，擺好姿勢再縮成像素小人
# 用法：uv run --no-project --with pillow --with numpy --with scipy python tools/art/actors.py
# 圖集：9 欄（第 0 格站著、1～8 走路）×4 列（正面、朝左、背面、朝右）。左右分開畫，劍才會一直掛在他的左腰。
import sys, math
sys.path.insert(0,'tools/art')
from props import *
from PIL import ImageDraw
FW,FH,K,N=48,72,12,8; CW,CH=FW*K,FH*K; GY=CH-14          # 大張畫布＝成品的 12 倍；GY 是腳底
def poly(shape,pts):
    im=Image.new('1',(shape[1],shape[0])); ImageDraw.Draw(im).polygon(pts,fill=1); return np.asarray(im).copy()
def rect(shape,x0,y0,x1,y1): m=np.zeros(shape[:2],bool); m[y0:y1,x0:x1]=1; return m
def layer(a,m): return Image.fromarray(np.dstack([a.clip(0,255),m*255]).astype('uint8'))
def fill(a,hole,src):                                    # 被手、劍蓋住的地方，用旁邊的衣服顏色補
    s=src&~hole&(a.sum(2)>130); i=ndi.distance_transform_edt(~s,return_distances=False,return_indices=True); o=a.copy(); o[hole]=a[i[0][hole],i[1][hole]]; return o
def mir(a,m,w): x=np.clip(w-np.arange(a.shape[1]),0,a.shape[1]-1); return layer(a[:,x],m[:,x])
def split(body,f,hy,hem):                                # 外套下襬以下才是腿；把腿往上延伸到胯部，擺腿時不會露出空洞
    sh=f.shape; tor=body&rect(sh,0,0,sh[1],hem); lg=body&rect(sh,0,hem,sh[1],sh[0]); f=f.copy(); row=hem+8
    if hem>hy+30:
        for y in range(hy-20,row): lg[y]=lg[row]; f[y]=f[row]
    return tor,lg,f
def M(ox,oy,ang=0,sx=1,sy=1,tx=None,ty=None):            # 以 (ox,oy) 為軸：縮放、轉 ang 度（正＝順時針），再把軸心放到 (tx,ty)
    c,s=math.cos(math.radians(ang)),math.sin(math.radians(ang)); tx=ox if tx is None else tx; ty=oy if ty is None else ty
    m=np.array([[c*sx,-s*sy,0],[s*sx,c*sy,0],[0,0,1.]]); m[:2,2]=np.array([tx,ty])-m[:2,:2]@np.array([ox,oy]); return m
def put(cv,ly,m,dim=1):
    i=np.linalg.inv(m); l=ly.transform((CW,CH),Image.AFFINE,(i[0,0],i[0,1],i[0,2],i[1,0],i[1,1],i[1,2]),Image.NEAREST)
    if dim!=1: b=np.asarray(l).copy(); b[...,:3]=(b[...,:3]*np.array([dim,dim*.98,min(1,dim*1.04)])).astype('uint8'); l=Image.fromarray(b)
    cv.alpha_composite(l)

def side(P,a,m):
    sh=a.shape; p=P['side']; X=m&rect(sh,p['x'][0],0,p['x'][1],sh[0])
    sw=X&poly(sh,p['sword']) if 'sword' in p else np.zeros(sh[:2],bool)
    arm=X&poly(sh,p['arm'])&~sw; over=X&poly(sh,p['over']) if 'over' in p else np.zeros(sh[:2],bool); arm&=~over
    sw&=~arm
    head=X&poly(sh,p['head']); hx,hy=p['hip']; kx,ky=p['knee']; body=X&~head
    keep=body&~arm&~sw; sil=body&poly(sh,p['sil']) if 'sil' in p else body; f=fill(a,(arm|sw)&sil,keep&~over)
    tor,lg,fl=split(sil,f,hy,p.get('hem',hy+26)); lg=lg if 'hem' in p else sil; th=lg&rect(sh,0,hy-22,sh[1],ky+10); shn=lg&rect(sh,0,ky-8,sh[1],sh[0])
    L=dict(head=layer(a,head),tor=layer(f,tor),th=layer(fl,th),sh=layer(fl,shn),arm=layer(a,arm),over=layer(a,over),sw=layer(a,sw))
    foot=p['foot']; Ls=P['leg']; hs=P['head']; bx=P.get('bx',1); nx,ny=p['neck']; sx,sy=p['shoulder']
    def pose(t,far_sword):
        cv=Image.new('RGBA',(CW,CH)); walk=t is not None; ph=0 if t is None else 2*math.pi*t; H=(foot-hy)*Ls
        def leg(q): 
            if not walk: return (0,0)
            return P['stride']*math.sin(q)+2, 5+P['bend']*max(0,math.cos(q+.45))
        legs=[leg(ph),leg(ph+math.pi)]
        def low(th_,b): a1,a2=math.radians(th_),math.radians(th_-b); return (ky-hy)*Ls*math.cos(a1)+(foot-ky)*Ls*math.cos(a2)
        d=(H-max(low(*q) for q in legs))*.6; hY=GY-H+K*round(d/K); cx=CW/2+p.get('cx',0); T=lambda x,y:(cx+(x-hx),hY+(y-hy))
        def drawleg(q,dim,off):
            th_,b=q; g=1 if not walk else (GY-hY)/max(low(*z) for z in legs)
            m1=M(hx,hy,th_,bx,Ls*g,cx+off,hY); k=m1@np.array([kx,ky,1]); put(cv,L['th'],m1,dim); put(cv,L['sh'],M(kx,ky,th_-b,bx,Ls*g,k[0],k[1]),dim)
        swing=P['arms']*math.sin(ph) if walk else 0; ax,ay=T(sx,sy); swm=lambda:put(cv,L['sw'],M(*p['swp'],(swing*.12),P['blade'],P['blade'],*T(*p['swp']))) if 'sword' in p else None
        put(cv,L['arm'],M(sx,sy,swing+4,bx,.97,ax-10,ay),.62)                        # 遠側的手：跟近側相反
        if far_sword: swm()
        drawleg(legs[1],.7,-6 if walk else -10); drawleg(legs[0],1,0)
        put(cv,L['tor'],M(hx,hy,0,bx,1,cx,hY))
        if not far_sword: swm()
        if 'sash' in P and far_sword: q,sp=P['sash']; put(cv,layer(a,m&poly(sh,q)),M(*sp,8-swing*.5,.9,.95,*T(*p['sash'])))
        put(cv,L['arm'],M(sx,sy,-swing,bx,.97,ax,ay)); put(cv,L['over'],M(hx,hy,0,bx,1,cx,hY)); put(cv,L['head'],M(nx,ny,0,hs*P.get('hx',1),hs,*T(nx,ny+P.get('sink',0)))); return cv
    return pose

def front(P,a,m,key_):
    sh=a.shape; p=P[key_]; X=m&rect(sh,p['x'][0],0,p['x'][1],sh[0]); cx0=p['mid']; hy=p['hip']; foot=p['foot']
    sw=X&poly(sh,p['sword']) if 'sword' in p else np.zeros(sh[:2],bool)
    arms=[X&~sw&poly(sh,q) for q in p['arms']]; head=X&poly(sh,p['head'])&~arms[0]&~arms[1]; over=X&poly(sh,p['over'])&~head if 'over' in p else np.zeros(sh[:2],bool)
    for q in arms: q&=~over
    if 'over' in p: over&=~head
    body=X&~head&~arms[0]&~arms[1]; f=a
    if 'sword' in p: sil=poly(sh,p['sil']); hole=sw&sil; f=fill(a,hole,body&~sw); body=(body&~sw)|hole
    tor,l0,fl=split(body,f,hy,p.get('hem',hy+14)); l0=l0 if 'hem' in p else body&rect(sh,0,hy-14,sh[1],sh[0]); lg=[l0&rect(sh,0,0,cx0,sh[0]),l0&rect(sh,cx0,0,sh[1],sh[0])]
    L=[layer(a,head),layer(f,tor),layer(fl,lg[0]),layer(fl,lg[1]),layer(a,arms[0]),layer(a,arms[1]) if 'mirror' not in p else mir(a,arms[0],2*p['mirror']),layer(a,over),layer(a,sw)]
    Ls,hs=P['leg'],P['head']; back=key_=='back'
    def pose(t):
        cv=Image.new('RGBA',(CW,CH)); walk=t is not None; ph=0 if t is None else 2*math.pi*t; H=(foot-hy)*Ls; cx=CW/2; bob=(5-5*math.cos(2*ph)) if walk else 0; hY=GY-H+(K*round((10-bob)/K) if walk else 0)
        fx,ap=P.get('fx',1),P.get('apart',-5); T=lambda x,y:(cx+(x-cx0)*fx,hY+(y-hy)); sg=[math.sin(ph),-math.sin(ph)]; lf=[max(0,math.cos(ph)),max(0,-math.cos(ph))]
        for i in ([0,1] if sg[0]<sg[1] else [1,0]):                                                                      # 往鏡頭跨的那隻腳畫在下面一點，抬起來的那隻縮短
            fy=GY+((8*sg[i]*(-1 if back else 1)-6)-22*lf[i] if walk else 0); s=(fy-hY)/(foot-hy); x=p['hipx'][i]; put(cv,L[2+i],M(x,hy,0,fx*P.get('legw',1)*(1 if not walk else .98),s,*T(x-(ap if i==0 else -ap),hy)),1 if not walk or lf[i]<.5 else .9)
        put(cv,L[1],M(cx0,hy,0,fx,1,cx,hY))
        if 'sword' in p: put(cv,L[7],M(*p['swp'],0,P['blade'],P['blade'],*T(*p['swp'])))
        for i in (0,1): x,y=p['sho'][i]; put(cv,L[4+i],M(x,y,(sg[i]*2) if walk else 0,fx,.97+(sg[i]*(.055 if back else -.055) if walk else 0),*T(x,y)))
        put(cv,L[6],M(cx0,hy,0,fx,1,cx,hY)); put(cv,L[0],M(*p['neck'],0,hs*P.get('hx',1),hs,*T(p['neck'][0],p['neck'][1]+P.get('sink',0)))); return cv
    return pose

def shrink(cv):
    a=np.asarray(cv).astype('float32'); A=a[...,3]/255; b=lambda z:z.reshape(FH,K,FW,K).mean((1,3)); al=b(A); C=np.stack([b(a[...,k]*A) for k in range(3)],2)/np.maximum(al,1e-3)[...,None]; return C,al
def build(P):
    im=Image.open(SRC+P['src']); a,m=key(im)
    if 'fix' in P: a,m=P['fix'](a,m)
    fs=front(P,a,m,'front'); bk=front(P,a,m,'back')
    fl=P.get('sideflip'); sd=side(P,a[:,::-1] if fl else a,m[:,::-1] if fl else m)
    ts=[None]+[(i+.5)/N for i in range(N)]; rows=[[fs(t) for t in ts],[sd(t,False) for t in ts],[bk(t) for t in ts],[sd(t,True).transpose(Image.FLIP_LEFT_RIGHT) for t in ts]]
    if P.get('backflip'): rows[2]=[c.transpose(Image.FLIP_LEFT_RIGHT) for c in rows[2]]
    C=np.zeros((FH*4,FW*9,3)); A=np.zeros((FH*4,FW*9))
    for r,R in enumerate(rows):
        for c,cv in enumerate(R): C[r*FH:(r+1)*FH,c*FW:(c+1)*FW],A[r*FH:(r+1)*FH,c*FW:(c+1)*FW]=shrink(cv)
    A=A>.5; lo=ndi.uniform_filter(C*A[...,None],(3,3,1))/np.maximum(ndi.uniform_filter(A.astype(float),3),.1)[...,None]; C=np.clip(C+(C-lo)*.35,0,255)*A[...,None]   # 縮小後補一點銳利
    pts=C[A].astype('uint8')[None]; pal=Image.fromarray(pts).quantize(P['colors'],dither=0); q=np.asarray(Image.fromarray(C.astype('uint8')).quantize(palette=pal,dither=0).convert('RGB'))
    out=np.dstack([q*A[...,None],A*255]).astype('uint8')
    if 'touch' in P: P['touch'](out)
    Image.fromarray(out).save(OUT+P['out']); print(P['out'],out.shape)

def touch(front,sidep):                                  # 臉太小，縮圖留不住眼睛和嘴：每格照頭的高度補上（座標是站立那格的）
    def f(o):
        for r in (0,1,3):
            top=lambda c:np.where(o[r*FH:(r+1)*FH,c*FW+22:c*FW+26,3].any(1))[0][0]
            t0=top(0); ds=[top(c)-t0 for c in range(9)]
            for c in range(9):
                for y,x,col in (front if r==0 else sidep):
                    X=FW-1-x if r==3 else x; o[r*FH+y+ds[c],c*FW+X]=(*col,255)
    return f
HS,HM,DK,SK,SS,WH=(92,100,146),(126,136,180),(38,32,46),(252,218,198),(224,158,130),(246,244,240); IB=(58,104,136); AM,AD,MO=(236,150,44),(176,84,28),(206,120,108)
def skin(a,pink=1.10):                                             # 膚色的陰影原圖偏大紅，改成自然的棕膚色
    r_,g,b=a[...,0],a[...,1],a[...,2]; red=(r_-g>62)&(r_-b>40)&(np.abs(g-b)<48)&(r_>110); a=a.astype(float); a[red]=np.stack([r_*.88,g*.72+r_*.24,b*.70+r_*.17],2)[red]
    y=(r_>215)&(g>165)&(b>105)&(r_-b>45)&(r_-b<125); a[y]*=np.array([.985,.945 if pink>1 else .97,pink]); return a.clip(0,255)
def merc(a,m):                                           # 頭髮收成淡紫灰、背心收成灰青、靴子收成皮革色，跟洞裡的光合得來
    r_,g,b=a[...,0],a[...,1],a[...,2]; h=(b-g>18)&(r_>g-6)&(b>r_); v=(g-r_>35); o=(r_-b>95)&(r_-g>45)&(r_-g<110); a=skin(a); l=a.mean(2,keepdims=True); n=(b-r_>6)&(b-g>6)&(l[...,0]>42)&(l[...,0]<135); a[n]=(l*np.array([1.28,1.2,1.55])+8)[n]
    a[h]=((a*.85+l*.15)*np.array([.97,.95,1.0]))[h]; a[v]=(a*.70+l*.30)[v]*.96; a[o]=((a*.76+l*.24)*np.array([.90,.92,.95]))[o]; return a.clip(0,255).astype(int),m
HG,LA,FS,FD=(92,140,112),(70,48,44),(255,232,204),(232,192,168)
HA,HB,SK2,SD=(134,126,172),(104,94,146),(248,212,182),(222,168,136)
DUT=touch([(24,20,HA),(24,25,HA),(25,19,HA),(25,20,HB),(25,21,SK2),(25,25,HB),(25,26,SK2),(25,27,HA),(26,18,HB),(26,19,HB),(26,20,SD),(26,21,SK2),(26,22,SK2),(26,23,HB),(26,24,HB),(26,25,SK2),(26,26,SK2),(26,27,SD),(26,28,HB),(26,29,HB),
    (27,18,HB),(27,19,LA),(27,20,LA),(27,21,LA),(27,22,SK2),(27,23,SK2),(27,24,SK2),(27,25,SK2),(27,26,LA),(27,27,LA),(27,28,LA),(27,29,HB),(28,18,HB),(28,19,SD),(28,20,WH),(28,21,AM),(28,22,SK2),(28,23,SK2),(28,24,SK2),(28,25,SK2),(28,26,AM),(28,27,WH),(28,28,SD),(28,29,HB),
    (29,19,SD),(29,20,SK2),(29,21,AD),(29,22,SK2),(29,23,SK2),(29,24,SK2),(29,25,SK2),(29,26,AD),(29,27,SK2),(29,28,SD)]+[(30,x,SK2) for x in range(20,28)]+[(31,x,SK2) for x in range(20,28)]+[(31,23,MO),(31,24,MO),(32,21,SK2),(32,22,SK2),(32,23,SK2),(32,24,SK2),(32,25,SK2),(32,26,SK2),(32,20,SD),(32,27,SD)],
  [(24,18,HA),(25,17,HA),(25,18,HB),(25,19,SK2),(25,20,HA),(26,17,HB),(26,18,SK2),(26,19,SK2),(26,20,HB),(27,18,LA),(27,19,LA),(27,20,LA),(27,17,HB),(28,18,SK2),(28,19,AM),(28,20,WH),(28,21,SK2),(29,18,SK2),(29,19,AD),(29,20,SK2),(29,21,SK2),(30,18,SK2),(30,19,SK2),(30,20,SK2),(30,21,SK2),(31,18,MO),(31,19,SK2),(32,19,SD)])
# 底圖都用成人體型（約六頭身）：頭放大、腿縮短，變成原作的三頭身；肩寬、腰身、窄臉都保留
A1,NM,PM=(186,122,44),(190,118,96),(190,98,92)
DUT=touch([(26,19,HB),(26,20,LA),(26,21,LA),(26,22,LA),(26,23,SK2),(26,24,SK2),(26,25,LA),(26,26,LA),(26,27,LA),(27,19,HB),(27,20,WH),(27,21,A1),(27,22,SD),(27,23,SK2),(27,24,SK2),(27,25,SD),(27,26,A1),(27,27,WH),
    (28,20,SD),(28,21,SK2),(28,22,SK2),(28,23,SK2),(28,24,SD),(28,25,SK2),(28,26,SK2),(28,27,SD),(29,21,SK2),(29,22,SK2),(29,23,SK2),(29,24,SD),(29,25,SK2),(29,26,SK2),(30,22,SK2),(30,23,SK2),(30,24,SK2),(30,25,SK2),(31,22,SK2),(31,23,NM),(31,24,NM),(31,25,SK2)],
  [(22,17,HB),(23,17,SK2),(24,17,SK2),(24,18,SK2),(25,17,SK2),(25,18,SK2),(25,19,HB),(26,17,SK2),(26,18,LA),(26,19,LA),(26,20,LA),(27,18,SK2),(27,19,A1),(27,20,WH),(27,21,SD),(28,17,SK2),(28,18,SK2),(28,19,SK2),(30,18,NM),(30,19,SK2)])
LB=(92,58,48)
PAT=touch([(25,21,HG),(26,20,HG),(26,21,HG),(26,26,HG),(26,27,HG),(26,25,HG),(27,20,HG),(27,21,HG),(27,22,FD),(27,23,FS),(27,24,FS),(27,25,FD),(27,26,HG),(27,27,HG),(28,20,LB),(28,21,LB),(28,22,FD),(28,23,FS),(28,24,FS),(28,25,FD),(28,26,LB),(28,27,LB),
    (29,20,WH),(29,21,AM),(29,22,FD),(29,23,FS),(29,24,FS),(29,25,FD),(29,26,AM),(29,27,WH),(30,20,FD),(30,27,FD),(32,23,PM),(32,24,PM),(36,22,LA),(36,23,LA),(36,24,LA),(36,25,LA)],
  [(25,18,HG),(26,18,HG),(27,18,HG),(27,19,HG),(27,20,HG),(28,18,FS),(28,19,LB),(28,20,LB),(29,18,FS),(29,19,AM),(29,20,WH),(30,18,FS),(30,19,FS),(32,18,PM)])
SASH=[(174,301),(197,301),(202,434),(174,432)]
DU=dict(touch=DUT,fix=merc,src='dut_9101_2.png',out='doulun.png',colors=120,head=2.05,hx=.93,leg=.67,bx=1.06,stride=22,bend=38,arms=17,blade=1,sash=(SASH,(186,303)),
  side=dict(x=(555,685),head=[(555,8),(685,8),(685,105),(664,118),(640,118),(630,112),(618,122),(604,127),(575,122),(555,95)],neck=(618,124),hip=(612,345),knee=(624,520),foot=688,shoulder=(636,180),sash=(584,318),
    arm=[(606,165),(625,153),(652,153),(664,175),(664,215),(660,260),(657,310),(645,370),(634,411),(590,411),(592,375),(606,360),(612,300),(618,250),(606,205)]),
  front=dict(x=(80,355),mid=217,hip=345,foot=688,hipx=(170,265),head=[(160,8),(272,8),(272,110),(262,126),(244,126),(234,122),(224,127),(208,127),(198,120),(190,122),(176,118),(160,105)],neck=(216,126),
    arms=[[(80,148),(136,148),(140,200),(150,235),(138,300),(130,360),(134,413),(80,413)],[(298,148),(355,148),(355,413),(300,413),(302,360),(296,300),(284,235),(294,200)]],sho=((125,165),(312,165)),
    sword=SASH,swp=(186,303),sil=[(150,130),(285,130),(275,300),(300,540),(130,540),(158,300)]),
  back=dict(x=(865,1135),mid=1000,hip=345,foot=688,hipx=(950,1052),head=[(940,8),(1060,8),(1060,110),(1040,124),(960,124),(940,110)],neck=(1000,123),
    arms=[[(865,148),(922,148),(926,205),(934,235),(920,300),(914,360),(917,413),(865,413)],[(1080,148),(1135,148),(1135,413),(1085,413),(1086,360),(1080,300),(1066,235),(1074,205)]],sho=((910,165),(1090,165))))
def sage(a,m):                                           # 頭髮偏灰綠；白褲、披肩壓一點，站在光裡才不會一片白
    r_,g,b=a[...,0],a[...,1],a[...,2]; l0=a.mean(2); h=(g-r_>12)&(g-b>12)&(l0>66); c=(b-r_>12)&(g>r_)&(l0>130); a=skin(a,.98); a[214:348,200:213]=np.where((np.arange(214,348)[:,None,None]//10%2>0)&(np.arange(200,213)[None,:,None]>206),150,226); l=a.mean(2,keepdims=True)
    a[h]*=np.array([.84,.93,1.02]); a[c]=(l*np.array([1.10,1.09,1.12]))[c]; w=(a.min(2)>205)&(np.ptp(a,2)<24); a[w]*=np.array([.93,.92,.90]); return a.clip(0,255).astype(int),m
PA=dict(touch=PAT,fx=1.14,bx=1.14,apart=5,legw=1.12,fix=sage,src='pat_9201_2.png',out='patia.png',colors=120,head=1.76,hx=.93,leg=.64,stride=21,bend=36,arms=15,
  side=dict(x=(530,675),head=[(530,8),(675,8),(675,136),(640,134),(620,112),(604,118),(594,150),(576,150),(572,130),(530,118)],neck=(596,127),hip=(598,320),hem=354,knee=(602,490),foot=688,shoulder=(612,215),
    arm=[(594,205),(632,205),(628,250),(616,300),(611,350),(609,398),(572,398),(574,355),(582,330),(590,270)],over=[(530,165),(560,138),(650,133),(650,213),(596,212),(592,207),(530,207)]),
  front=dict(x=(100,312),mid=206,hip=320,hem=360,foot=688,hipx=(170,242),head=[(145,8),(265,8),(265,130),(250,142),(232,152),(228,130),(218,125),(206,127),(194,125),(184,130),(180,152),(160,138),(145,130)],neck=(206,126),
    arms=[[(100,212),(160,212),(162,250),(150,300),(138,330),(136,362),(135,402),(100,402)],[(252,212),(312,212),(312,402),(277,402),(276,362),(274,330),(262,300),(250,250)]],sho=((146,215),(266,215)),over=[(115,136),(296,136),(296,214),(115,214)]),
  back=dict(x=(900,1110),mid=1004,hip=320,hem=360,foot=688,hipx=(967,1040),head=[(940,8),(1066,8),(1066,146),(940,146)],neck=(1004,130),
    arms=[[(900,214),(956,214),(960,250),(948,300),(938,330),(935,402),(900,402)],[(1050,214),(1110,214),(1110,402),(1075,402),(1072,330),(1062,300),(1048,250)]],sho=((944,216),(1066,216)),over=[(912,136),(1096,136),(1096,215),(912,215)]))
def coat(y0,k):                                          # 市民團的外套：提亮成土黃棕，暗的洞裡才看得清楚；頭髮（y0 以上）不動
    def f(a,m):
        r_,g,b=a[...,0],a[...,1],a[...,2]; l=a.mean(2); br=(r_-b>18)&(r_>g)&(l<118)&(l>22)&(g<r_*.72); br[:y0]=0; a=skin(a,.98); f=(a[...,0]>225)&(a[...,1]>150)&(a[...,2]>130)&(a[...,0]-a[...,2]>30); a[f]*=np.array([.98,1.0,.95]); a[br]=np.minimum(a[br]*np.array(k)+np.array([10,6,2]),255); w=(a.min(2)>205)&(np.ptp(a,2)<30); a[w]*=np.array([.92,.90,.86]); return a.clip(0,255).astype(int),m
    return f
MAN=dict(colors=110,hx=.95,leg=.66,bx=1.06,stride=22,bend=38,arms=16)
EY=(46,34,40)
JI=dict(MAN,touch=touch([],[(24,18,EY),(24,19,EY),(25,18,(250,210,184)),(25,19,EY),(25,20,WH),(26,19,(250,210,184))]),fix=coat(140,(1.42,1.36,1.10)),src='jis_1301_0.png',out='jis.png',head=1.86,
  side=dict(x=(535,675),head=[(545,8),(680,8),(680,136),(648,139),(632,139),(612,143),(598,150),(578,148),(560,146),(545,125)],neck=(608,144),hip=(600,350),hem=398,knee=(607,520),foot=679,shoulder=(632,190),
    arm=[(600,190),(612,180),(646,182),(655,195),(655,240),(652,300),(646,345),(646,388),(634,388),(634,440),(583,440),(583,388),(591,386),(591,352),(601,350),(604,300),(600,250)]),
  front=dict(x=(85,345),mid=216,hip=350,hem=398,foot=679,hipx=(177,252),head=[(155,8),(275,8),(275,115),(258,122),(246,134),(238,142),(232,150),(216,153),(200,150),(194,142),(186,134),(174,122),(155,115)],neck=(216,148),
    arms=[[(85,172),(134,172),(142,200),(148,232),(148,262),(142,300),(137,345),(137,380),(136,435),(85,435)],[(302,172),(345,172),(345,435),(296,435),(295,380),(293,345),(290,300),(285,262),(284,232),(292,200)]],sho=((130,185),(302,185))),
  back=dict(x=(873,1135),mid=1004,hip=350,hem=398,foot=679,hipx=(965,1045),head=[(940,8),(1062,8),(1062,120),(1040,140),(966,140),(945,120)],neck=(1004,140),
    arms=[[(873,180),(922,180),(932,205),(938,240),(938,270),(930,310),(928,350),(926,380),(924,438),(873,438)],[(1086,180),(1135,180),(1135,438),(1084,438),(1083,380),(1080,350),(1076,310),(1070,270),(1070,240),(1076,205)]],sho=((920,190),(1088,190))))
IA=dict(MAN,touch=touch([],[(26,18,(250,210,184)),(26,19,(60,84,120)),(26,20,WH),(25,19,(120,80,30)),(25,20,(120,80,30)),(27,19,(250,210,184))]),fix=coat(118,(1.40,1.50,1.70)),src='ian_1401_0.png',out='ian.png',head=1.98,
  side=dict(x=(538,678),head=[(543,8),(658,8),(658,116),(640,118),(622,120),(606,124),(592,128),(572,128),(560,122),(543,100)],neck=(604,122),hip=(600,345),hem=390,knee=(610,510),foot=679,shoulder=(630,175),
    arm=[(597,185),(606,165),(628,160),(648,168),(654,190),(652,230),(645,270),(640,310),(636,345),(634,382),(622,384),(622,422),(572,422),(574,385),(578,340),(592,338),(594,300),(593,240)]),
  front=dict(x=(98,360),mid=228,hip=345,hem=390,foot=680,hipx=(190,267),head=[(175,8),(280,8),(280,100),(264,106),(256,118),(246,126),(238,130),(218,130),(210,124),(202,114),(192,104),(175,100)],neck=(228,127),
    arms=[[(98,160),(140,160),(152,185),(160,215),(160,262),(157,290),(151,300),(151,340),(151,375),(150,420),(98,420)],[(312,160),(360,160),(360,420),(306,420),(304,375),(304,340),(303,300),(300,262),(299,230),(302,195)]],sho=((143,175),(316,175))),
  back=dict(x=(866,1126),mid=996,hip=345,hem=390,foot=682,hipx=(957,1035),head=[(948,8),(1044,8),(1044,104),(1030,114),(1022,118),(968,118),(955,104)],neck=(995,118),
    arms=[[(866,160),(902,160),(912,190),(924,225),(930,260),(926,300),(922,340),(922,380),(920,420),(866,420)],[(1092,160),(1126,160),(1126,420),(1073,420),(1071,380),(1071,340),(1066,300),(1060,260),(1068,225),(1080,190)]],sho=((908,175),(1084,175))))
def shell(im,i):                                          # 粉紅的陰影收成骨頭色；眼睛和牙齒縮圖後看不清楚，補幾點
    a=np.asarray(im).astype(float).copy(); l=a[...,:3].mean(2,keepdims=True); k=(l[...,0]>95); a[k,:3]=(a[...,:3]*.45+l*np.array([1.06,.99,.90])*.55)[k]; d=(l[...,0]<=95)&~((np.arange(a.shape[1])[None]>33)&(np.arange(a.shape[0])[:,None]>12)&bool(i)); a[d,:3]=(a[...,:3]*.25+l*np.array([1.15,.92,.95])*.75)[d]; a=a.clip(0,255).astype('uint8')
    if i:
        for y,x,c in SHELL: a[y,x]=(*c,255)
    return Image.fromarray(a)
EO,EH,TW,TS=(244,142,36),(255,226,128),(255,250,236),(206,190,190)
SHELL=[(y,x,EO) for y in (23,24,25,26) for x in (41,42,43,44)]+[(23,41,(40,16,44)),(26,44,(176,84,28)),(26,43,(176,84,28)),(24,42,EH),(24,43,(30,10,20)),(25,43,(30,10,20)),(23,43,EH)]+[(y,x,TW) for y,x in ((19,47),(20,47),(18,50),(19,50),(16,53),(17,53),(15,56),(16,56),(29,43),(28,46),(29,46),(28,49),(29,49),(28,52),(29,52),(28,55),(29,55))]
def clam():                                              # 巴宜：合殼、張口兩格；翻成面向右邊
    a,_=key(Image.open(SRC+'clam_1501_0.png')); bg=np.median(a[:12].reshape(-1,3),0); d=np.abs(a-bg).sum(2); l,n=ndi.label(d<74); m=~np.isin(l,np.unique(np.concatenate([l[0],l[-1],l[:,0],l[:,-1]])))|(l==0)
    m=ndi.binary_opening(m,iterations=3); m&=~((a.sum(2)<190)&(np.arange(a.shape[0])[:,None]>482)); W,H=74,48; o=Image.new('RGBA',(W*2,H)); s=.118
    for i,(x0,x1) in enumerate(((30,600),(655,1190))):
        q=m.copy(); q[:,:x0]=0; q[:,x1:]=0; l,n=ndi.label(q); q=l==1+np.argmax(ndi.sum(q,l,range(1,n+1))); ys,xs=np.where(q); b=(xs.min(),ys.min(),xs.max()+1,ys.max()+1); w,h=round((b[2]-b[0])*s),round((b[3]-b[1])*s); im=shell(down(a,q,b,w,h,40).transpose(Image.FLIP_LEFT_RIGHT),i); o.paste(im,(i*W+(W-w)//2,H-h)); print('clam',b,w,h)
    o.save(OUT+'clam.png')
if __name__=='__main__':
    want=sys.argv[1:]
    for n,P in dict(doulun=DU,patia=PA,jis=JI,ian=IA).items():
        if not want or n in want: build(P)
    if not want or 'clam' in want: clam()
