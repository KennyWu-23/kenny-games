# 劇情裡的連續動作：派蒂亞踩空、多倫拉她上來；爆炸瞬間護住她；阿路思伸手、白髮女子拉住他；她舉手指路。
# 做法：側面圖拆成部位，指定腰、腳、手放在哪一點（手腳用兩段骨頭算出手肘、膝蓋），寫幾個關鍵姿勢，中間用平滑曲線補滿。不經過繪圖模型，格子之間才接得順
# 用法（在 sealwing/ 底下跑，前面加 uv run --no-project --with pillow --with numpy --with scipy）：python tools/art/moves.py [slip] [shield] [hand] [point]
# 座標：成品像素，x 往右、y 往上，原點＝格子中間、地面。每張圖一排，格子大小和地面的高度寫在 SHEET，遊戲裡（main.js 的 moveSprite）要一樣
import sys, math; sys.path.insert(0,'tools/art')
import numpy as np
from PIL import Image
from scipy.interpolate import PchipInterpolator as PI
import actors as A
from actors import M, put, bone, K
SHEET=dict(still=(136,112,8),slip=(256,208,84),shield=(192,144,8),hand=(192,152,8),point=(96,152,8))        # 一格寬、高、地面離格子底多少
OUT=__import__('os').environ.get('OUT','game/assets/')
v2=lambda *a:np.array(a,float)
def canvas(n): w,h,g=SHEET[n]; A.FW,A.FH,A.CW,A.CH=w,h,w*K,h*K; return Image.new('RGBA',(A.CW,A.CH))
class Fig:                                               # 一個側面的人（底圖面向左）
    def __init__(s,P):
        a,m=A.load(P); fl=P.get('sideflip'); a,m=(a[:,::-1],m[:,::-1]) if fl else (a,m); L=A.parts(P,a,m); p=P['side']; s.P,s.p,s.L=P,p,L; ar=np.asarray(L['arm']); wr=p['hand']
        s.up,lo=A.joint(L['arm'],round(p['elbow'][1])); s.fa,s.hd=A.cut(lo,wr,6); s.wp=v2(np.where(ar[wr,:,3]>0)[0].mean(),wr); s.ep=v2(*p['elbow']); s.sp=v2(*p['shoulder']); s.palm=np.where(ar[...,3]>0)[0].max()-wr
        an=p['foot']-34; s.sh,s.ft=A.cut(L['sh'],an,7); q=np.asarray(L['sh'])[an-24]; s.ap=v2(np.where(q[:,3]>0)[0].mean(),an); s.kp=v2(*p['knee']); yy,xx=np.where(np.asarray(s.ft)[...,3]>0); s.fpt=np.stack([xx,yy,np.ones(len(xx))]).astype(float); s.hp=v2(*p['hip']); s.Ls=P['leg']; s.ka=P['armk']
        s.l1,s.l2=np.hypot(*(s.kp-s.hp))*s.Ls,np.hypot(*(s.ap-s.kp))*s.Ls; s.a1,s.a2=np.hypot(*(s.ep-s.sp))*s.ka,np.hypot(*(s.wp-s.ep))*s.ka; s.stand=(p['foot']-p['hip'][1])*s.Ls/K       # stand：站直時腰離地多高（像素）
    def draw(s,n,hip,lean=0,head=0,feet=((-6,0,0),(8,0,0)),near=None,far=None,yaw=0,flip=False,bend=(-1,-1),only=None,top=False,hair=0,sq=1,fdim=.66):
        # hip：(x,y)；lean：負＝往面向的方向傾；feet：近、遠兩隻腳 (腳踝 x, 腳掌最低點離地, 腳掌轉幾度：負＝腳跟抬起來、腳尖朝下；正＝腳尖翹起來，只有往前踏、腳跟先著地時才用)；near/far：手掌要碰到的點 (x,y)，或 ('a',上臂,手肘) 直接給角度；bend：手肘往哪邊彎（-1 才是人的手肘：手往前伸時手肘朝下、往後伸時朝上；1 會變成反折，不要用）；only：只畫這些部位 F遠手 L遠腳 l近腳 T身體 N近手 H頭
        cv=canvas(n); w,h,g=SHEET[n]; sg=-1 if flip else 1; G=lambda x,y:v2(A.CW/2+x*sg*K,A.CH-(g+y)*K); H=G(*hip); bx=s.P.get('bx',1); T=M(*s.hp,lean,bx,sq,*H); at=lambda q:(T@v2(*q,1))[:2]
        def two(S,E,l1,l2,b):                            # 兩段骨頭：從 S 伸到 E，中間的關節在哪裡
            D=E-S; d=max(1e-3,math.hypot(*D)); r=min(d,(l1+l2)*.995); E=S+D/d*r; c=(l1*l1-l2*l2+r*r)/(2*r); q=math.sqrt(max(0,l1*l1-c*c)); u=D/d; return S+u*c+v2(-u[1],u[0])*q*b,E
        def leg(f,dim,off):
            x,y,t=f; S=H+v2(off,0)
            for _ in range(3):                           # 腳掌最低的一點剛好在 y 這個高度；腳掌跟小腿的角度不可以超過人的腳踝（腳尖往上勾 20 度、往下壓 55 度）
                low=(M(*s.ap,t,bx,s.Ls,0,0)@s.fpt)[1].max(); Kn,E=two(S,G(x,y)-v2(0,low),s.l1,s.l2,1); d=E-Kn; sh=-math.degrees(math.atan2(d[0],d[1])); t=min(sh+20,max(sh-55,t))
            lim=A.CH-(g+5)*K; Kn=v2(Kn[0],min(Kn[1],lim)) if y>=0 else Kn; put(cv,s.ft,M(*s.ap,t,bx,s.Ls,*E),dim); bone(cv,s.sh,s.kp,s.ap,Kn,E,1,dim); bone(cv,s.L['th'],s.hp,s.kp,S,Kn,1,dim)
        def arm(q,dim,dx,b):
            S=at(s.sp)+v2(dx,0)
            if q[0]=='a': r=lambda t,l:v2(-math.sin(math.radians(t)),math.cos(math.radians(t)))*l; E=S+r(q[1],s.a1); W=E+r(q[1]+q[2],s.a2)
            else: E,W=two(S,G(*q),s.a1,s.a2+s.palm*.45,b); V=W-E; W=E+V/max(1e-3,math.hypot(*V))*s.a2
            V=(W-E)/max(1e-3,math.hypot(*(W-E))); bone(cv,s.up,s.sp,s.ep,S,E,1,dim); bone(cv,s.hd,s.wp,s.wp+v2(0,40),W,W+V*38,1,dim); bone(cv,s.fa,s.ep,s.wp,E,W,1,dim)
        near=near or ('a',2,8); far=far or ('a',-6,10); O=only or 'FLlTNH'; isp='over' in s.L and s.P['name']=='patia'
        for z in O:
            if z=='F': arm(far,fdim,-12+yaw,bend[1])
            if z=='L': leg(feet[1],.72,-6)
            if z=='l': leg(feet[0],1,4)
            if z=='T': put(cv,s.L['tor'],T); put(cv,s.L['over'],T)
            if z=='N': arm(near,1,-yaw,bend[0]); put(cv,s.L['over'],T) if isp and not top else None
            if z=='H':
                N=at((s.p['neck'][0],s.p['neck'][1])); N=np.round(N/K)*K if not lean else N; put(cv,s.L['head'],M(*s.p['neck'],lean*.35+head,1,1,*(N+v2(0,s.P.get('sink',0)))))
        return cv.transpose(Image.FLIP_LEFT_RIGHT) if flip else cv
def curve(keys):                                         # keys：[(第幾格, dict)]；每個欄位（數字或一串數字）各自補一條平滑曲線。文字、True/False 用前一個關鍵格的
    ts=[k for k,_ in keys]; D=[]; cur={}
    for _,d in keys: cur={**cur,**d}; D.append(cur)
    num=lambda v:isinstance(v,(int,float)) and not isinstance(v,bool) or isinstance(v,tuple) and all(num(q) for q in v)
    def at(t):
        o={}; i=max(j for j in range(len(ts)) if ts[j]<=t+1e-6)
        for k in D[i]:
            v=D[i][k]
            if not num(v): o[k]=v; continue
            a=i
            while a>0 and k in D[a-1] and num(D[a-1][k]) and np.shape(D[a-1][k])==np.shape(v): a-=1
            b=i
            while b+1<len(D) and num(D[b+1][k]) and np.shape(D[b+1][k])==np.shape(v): b+=1
            if b==a: o[k]=v; continue
            y=np.array([np.ravel(np.array(D[j][k],float)) for j in range(a,b+1)]); r=PI(ts[a:b+1],y)(min(t,ts[b])).reshape(np.shape(v)); o[k]=float(r) if r.ndim==0 else tuple(map(tuple,r)) if r.ndim==2 else tuple(r)
        return o
    return at
def over(*L):
    o=L[0].copy()
    for l in L[1:]: o.alpha_composite(l)
    return o
F_={}
def work(q):                                             # 一格交給一個行程畫（四個一起算）
    f,i=q; F_[f]=F_.get(f) or globals()[f](); return F_[f](i)
def run(f,n):
    from multiprocessing import Pool
    with Pool(4) as po: return po.map(work,[(f.__name__,i) for i in ((range(n)) if not PICK else PICK)],1)
PICK=[]                                                  # 只試畫幾格
COLS=16                                                  # 一排幾格
def hard(c): a=np.asarray(c).copy(); a[...,3]=np.where(a[...,3]>127,255,0); return a      # 底圖裡淡淡的殘影（一倍圖看不到）先去掉，縮小後邊緣還是平順的
def sheet(name,R,colors=250):
    w,h,_=SHEET[name.split('_')[0]]; canvas(name.split('_')[0]); D=A.D; w,h=w*D,h*D; q=[A.shrink(hard(c),K//D) for c in R]; n=-(-len(R)//COLS); c=min(COLS,len(R)); C=np.zeros((h*n,w*c,3)); al=np.zeros((h*n,w*c)); bad=[]
    for i,(z,a) in enumerate(q): r,k=divmod(i,COLS); at=np.s_[r*h:r*h+h,k*w:k*w+w]; C[at]=z; e=a>.5; al[at]=a; bad+=[i] if e[:,0].any() or e[:,-1].any() or e[0].any() or e[-1].any() else []
    o=A.crisp(C,al); A.foe(OUT,o,name); print(name,len(R),'格',o.shape[1],'x',o.shape[0],'碰到格子邊的格：',bad)
# ── 踩空：0～9 掉下去、10～21 吊著踢腳（循環）、22～29 多倫滑過來抓住、30～41 撐著（循環）、42～57 拉上來、58～69 喘氣（循環）、70～81 站起來
# 派蒂亞面向右、多倫面向左；原點是掉下去那片木板的正中間，木板寬約 46 像素
def slip():
    sheet('slip',run(slip_,82))
def slip_():
    P,D=Fig(A.PA),Fig(A.DU); sn=math.sin; TA=2*math.pi
    p=curve([(0,dict(hip=(-6,39.7),lean=-3,head=0,feet=((8,0,0),(-18,0,14)),near=(-6,37.4),far=(-8,37.6))),
        (2,dict(hip=(0,33),lean=-12,head=-8,feet=((10,-12,-14),(-16,0,26)),near=(22,64),far=(-22,68),top=True)),
        (4,dict(hip=(5,12),lean=-6,head=10,feet=((12,-24,-34),(-8,-20,-24)),near=(24,48),far=(-12,56))),
        (6.5,dict(hip=(11,-18),lean=-12,head=12,feet=((2,-56,-46),(18,-50,-30)),near=(31,4),far=(34,5),top=False)),
        (8,dict(hip=(11,-13),lean=-14,head=4,feet=((2,-52,-42),(17,-47,-34)))), (10,dict(hip=(11,-15),lean=-13,head=6,feet=((2,-54,-42),(17,-48,-34)))),
        (21.9,dict(hip=(11,-15),lean=-13,head=6,feet=((2,-54,-42),(17,-48,-34)),near=(31,4),far=(34,5))),
        (24,dict(hip=(10,-20),lean=-8,head=14,feet=((2,-58,-46),(18,-54,-34)),near=(27,3),far=(33,4))), (26,dict(hip=(10,-19),lean=-9,head=16,near=(30,10))), (28,dict(hip=(11,-17),lean=-11,head=14,feet=((2,-56,-42),(17,-50,-34)),near=(33,10),far=(34,4))),
        (41.9,dict(hip=(11,-17),lean=-11,head=14,feet=((2,-56,-42),(17,-50,-34)),near=(33,10),far=(34,4))),
        (44,dict(hip=(13,-12),lean=-14,head=10,feet=((2,-50,-50),(20,-41,-30)),near=(37,13),far=(35,4))), (45.5,dict(hip=(13,-13),lean=-14,feet=((3,-51,-50),(18,-42,-30)),near=(36,12))),
        (48.5,dict(hip=(22,4),lean=-26,head=8,feet=((10,-28,-60),(26,-10,-20)),near=(46,20),far=(37,3))), (51,dict(hip=(32,15),lean=-40,head=6,feet=((12,-8,-66),(24,0,-30)),near=(56,24),far=(48,2))),
        (54,dict(hip=(36,18.5),lean=-66,head=12,feet=((17,0,-76),(25,0,-76)),near=(63,3),far=(57,2))), (57,dict(hip=(35,18),lean=-78,head=10,feet=((17,0,-76),(25,0,-76)),near=(61,-1),far=(55,-1))),      # 雙手撐地、膝蓋跪著：大腿直直往下、小腿平放在後面，兩隻腳錯開，兩條腿都要看得到
        (69.9,dict(hip=(35,18),lean=-78,head=10,feet=((17,0,-76),(25,0,-76)),near=(61,-1),far=(55,-1))),
        (74,dict(hip=(36,24),lean=-22,head=4,feet=((48,0,0),(19,0,-70)),near=(48,26),far=(44,24))), (78,dict(hip=(37,37),lean=-9,head=0,feet=((43,0,0),(27,0,-22)),near=(41,38.5),far=(37,38.5))), (81,dict(hip=(38,39.7),lean=0,feet=((41,0,0),(33,0,0)),near=(37,37.4),far=(36,37.6)))])
    d=curve([(22,dict(hip=(92,36),lean=-18,head=2,feet=((76,2,8),(112,8,-46)),near=(74,50),far=(80,54))), (24,dict(hip=(78,26),lean=-24,feet=((58,0,0),(102,0,-58)),near=(58,34),far=(62,36))), (26,dict(hip=(66,18),lean=-34,head=6,feet=((46,0,0),(92,0,-74)),near=(40,18),far=(42,14))),
        (28,dict(hip=(61,17),lean=-40,head=8,feet=((44,0,0),(88,0,-76)),near=(33,10),far=(35,6))), (41.9,dict(hip=(61,17),lean=-40,head=8,feet=((44,0,0),(88,0,-76)),near=(33,10),far=(35,6))),
        (44,dict(hip=(65,18),lean=-30,near=(37,13),far=(40,10))), (45.5,dict(hip=(64,18),lean=-33,near=(36,12),far=(39,9))), (48.5,dict(hip=(74,20),lean=-14,head=4,feet=((46,0,0),(94,0,-70)),near=(46,20),far=(49,17))), (51,dict(hip=(86,17),lean=0,feet=((62,0,0),(98,0,-74)),near=(60,25),far=(63,22))),
        (54,dict(hip=(97,15),lean=6,head=-4,feet=((77,0,0),(106,0,-76)),near=(78,27),far=(80,25))), (57,dict(hip=(99,14),lean=2,head=-4,feet=((79,0,0),(108,0,-76)),near=(84,25),far=(84,24))), (69.9,dict(hip=(99,14),lean=2,head=-4,feet=((79,0,0),(108,0,-76)),near=(84,25),far=(84,24))),      # 往後一坐，坐在自己的腳跟上，一腳還踩在前面，手搭膝蓋喘氣（後腿不換到前面，才不會有幾格看起來少一隻腳）
        (74,dict(hip=(97,21),lean=-14,head=2,feet=((79,0,0),(111,0,-66)),near=(84,28),far=(84,26))), (78,dict(hip=(89,38),lean=-7,feet=((78,0,0),(98,0,-24)),near=(86,34),far=(88,35))), (81,dict(hip=(86,41.2),lean=0,head=0,feet=((80,0,0),(90,0,0)),near=(88,37.2),far=(89,38)))])
    def one(i):
        q=p(i); f=lambda v,dx,dy:tuple(z+w for z,w in zip(v,(dx,dy,0)))
        if 10<=i<22: a=TA*(i-10)/12; q['feet']=(f(q['feet'][0],4*sn(a),3*max(0,sn(a+1))),f(q['feet'][1],-4*sn(a+.5),3*max(0,-sn(a+1)))); q['hip']=(q['hip'][0]+1.4*sn(a),q['hip'][1]+.8*sn(2*a)); q['head']+=4*sn(a)
        if 30<=i<42: a=TA*(i-30)/12; q['feet']=(f(q['feet'][0],3*sn(a),2*max(0,sn(a+1))),f(q['feet'][1],-3*sn(a+.5),0)); q['hip']=(q['hip'][0],q['hip'][1]+1.1*sn(2*a))
        if 58<=i<70: a=TA*(i-58)/12; q['hip']=(q['hip'][0],q['hip'][1]+.5*sn(a)); q['lean']+=2.4*sn(a); q['head']+=2*sn(a+.6)
        c=P.draw('slip',flip=True,**q)
        if i>=22:
            e=d(i)
            if 30<=i<42: a=TA*(i-30)/12; e['hip']=(e['hip'][0]+1.2*sn(a),e['hip'][1]); e['lean']+=1.6*sn(a)
            if 58<=i<70: a=TA*(i-58)/12; e['lean']+=2.2*sn(a+2); e['head']+=2*sn(a+2.6)
            c=over(D.draw('slip',only='FL',**e),c,D.draw('slip',only='lTNH',**e))
        return c
    return one
# ── 護住：0～11 多倫從後面撲過來、把她壓低、整個人擋在她背後（爆炸在右邊）；12～15 衝擊波打到、往左推；16～27 撐住（循環）；28～37 慢慢抬頭；38～49 喘氣（循環）
def shield():
    sheet('shield',run(shield_,50))
def shield_():
    P,D=Fig(A.PA),Fig(A.DU); sn=math.sin; TA=2*math.pi
    # 兩個人都是雙膝跪地：派蒂亞的腿全部在左邊，多倫的腿全部在右邊，不可以交叉（以前多倫的前腳踩進她兩腿中間，看起來像三隻腳）
    KP,KD=((-3,0,-76),(-9,0,-76)),((29,0,-76),(23,0,-76))
    p=curve([(0,dict(hip=(-18,39.7),lean=0,head=0,feet=((-24,0,0),(-12,0,0)),near=(-17,37.4),far=(-15,37.6))), (3,dict(hip=(-18,37),lean=4,head=6,feet=((-20,0,0),(-10,0,-12)),near=(-28,50),far=(-26,52))),
        (6,dict(hip=(-16,29),lean=-14,head=-6,feet=((-10,0,-40),(-8,0,-48)),near=(-34,48),far=(-32,52))), (9,dict(hip=(-16,22),lean=-36,head=-14,feet=((0,0,-74),(-6,0,-74)),near=(-38,38),far=(-34,42))), (11,dict(hip=(-16,20),lean=-44,head=-20,feet=((1,0,-76),(-5,0,-76)),near=(-42,34),far=(-38,38))),
        (13,dict(hip=(-20,19),lean=-50,head=-24,feet=KP,near=(-47,30),far=(-43,34))), (27.9,dict(hip=(-20,19),lean=-50,head=-24,feet=KP,near=(-47,30),far=(-43,34))),
        (33,dict(hip=(-20,20),lean=-36,head=-8,near=(-42,34),far=(-38,36))), (37,dict(hip=(-20,21),lean=-22,head=4,feet=KP,near=(-36,24),far=(-34,24)))])
    d=curve([(0,dict(hip=(44,37),lean=-16,head=2,feet=((24,3,10),(66,9,-52)),near=(22,54),far=(28,56))), (3,dict(hip=(27,36),lean=-26,head=2,feet=((22,7,-10),(52,12,-54)),near=(-6,52),far=(-4,58))), (6,dict(hip=(17,31),lean=-32,head=0,feet=((29,8,-55),(38,6,-66)),near=(-24,46),far=(-24,52))),
        (9,dict(hip=(14,25),lean=-40,head=-8,feet=((34,0,-76),(28,0,-76)),near=(-36,38),far=(-36,44))), (11,dict(hip=(13,24),lean=-46,head=-14,feet=((34,0,-76),(28,0,-76)),near=(-42,32),far=(-44,38))), (13,dict(hip=(8,23),lean=-52,head=-18,feet=KD,near=(-49,28),far=(-52,34))),
        (27.9,dict(hip=(8,23),lean=-52,head=-18,feet=KD,near=(-49,28),far=(-52,34))), (33,dict(hip=(9,24),lean=-34,head=0,near=(-38,34),far=(-38,40))), (37,dict(hip=(10,25),lean=-20,head=6,feet=KD,near=(-27,40),far=(-27,46)))])
    def one(i):
        q,e=p(min(i,37)),d(min(i,37))
        if 14<=i<28: a=TA*(i-16)/12; j=.9*sn(a*3); [z.update(hip=(z['hip'][0]+j,z['hip'][1]+.4*sn(a*2)),lean=z['lean']+1.2*sn(a*2+k),head=z['head']+1.5*sn(a*3+k)) for k,z in ((0,q),(1,e))]
        if i>=38: a=TA*(i-38)/12; [z.update(hip=(z['hip'][0],z['hip'][1]+.4*sn(a+k)),lean=z['lean']+1.6*sn(a+k),head=z['head']+1.5*sn(a+k+.6)) for k,z in ((0,q),(1.5,e))]
        return over(D.draw('shield',only='FL',**e),P.draw('shield',**q),D.draw('shield',only='lTHN',**e))
    return one
# ── 白髮女子：身體用「伸手」那張底圖（手剪下來，兩段骨頭自己擺），裙襬和長髮照 lady.py 的走法擺；背對鏡頭舉手也一樣
class Lady:
    def __init__(s):
        import lady; from scipy import ndimage as ndi; s.L=lady; a,m=lady.sheet(lady.POSE); Y,X=np.mgrid[0:m.shape[0],0:m.shape[1]]; r,g,b=[a[...,i].astype(int) for i in range(3)]
        near=m&(X>440)&(X<586)&(Y>330)&(Y<430); l,n=ndi.label(near&(X<574)); near=l==1+np.argmax(ndi.sum(near,l,range(1,n+1))); s.a=a; s.m=m&~near; s.arm=near
        bk=m&(X>830)&(X<921)&(Y>190)&(Y<374); s.m&=~bk; s.barm=bk
        s.im,s.bim=[Image.fromarray(np.dstack([a,q*255]).astype('uint8')) for q in (near,bk)]
    def body(s,n,x,kind='side',t=None):                  # x：站在哪裡（像素）；t：None 站著、'in' 吸氣、0～1 走一輪的哪裡
        cv=canvas(n); A.GY=A.CH-SHEET[n][2]*K; raw=s.L.bake(s.a,s.m,*(s.L.P1 if kind=='side' else s.L.P2),kind,t,raw=True,arms=False); return Image.fromarray(np.roll(raw,round(x*K),1).clip(0,255).astype('uint8'))
    def at(s,n,x,c,q): return v2(A.CW/2+x*K+(q[0]-c)*A.SC*s.L.SX,A.CH-SHEET[n][2]*K+(q[1]-686)*A.SC*s.L.SY)      # 底圖上的點 → 大張畫布
    def reach(s,n,x,hand,bend=1):                        # 側面的手：從袖口伸到 hand（像素座標）
        cv=canvas(n); c=s.L.P1[0]; S=s.at(n,x,c,(586,350)); E=v2(A.CW/2+hand[0]*K,A.CH-(SHEET[n][2]+hand[1])*K); sp,ep,wp=v2(574,352),v2(520,382),v2(458,398); k=A.SC; l1,l2=np.hypot(*(ep-sp))*k*.96,np.hypot(*(wp-ep))*k*.96; D=E-S; d=max(1e-3,math.hypot(*D)); q=min(d,(l1+l2)*.995); u=D/d; E=S+u*q; w=(l1*l1-l2*l2+q*q)/(2*q); h=math.sqrt(max(0,l1*l1-w*w)); Kn=S+u*w+v2(-u[1],u[0])*h*-bend
        up,lo=[cutx(s.im,520,o) for o in (1,-1)]; bone(cv,lo,ep,wp,Kn,E,k*.98); bone(cv,up,sp,ep,S,Kn,k*.98); return cv
def cutx(im,x,side,o=7): a=np.asarray(im).copy(); X=np.arange(a.shape[1]); a[...,3]=np.where(X>x-o if side>0 else X<x+o,a[...,3],0); return Image.fromarray(a)
# ── 牽手，兩張圖疊在一起放（同一個原點，兩個人中間）。阿路思 hand_a：0～7 伸出手、8～12 收回、13～14 轉身（正面）、15～25 往左走、26～36 被拉住、37～39 整個人轉過來（正面）、40～47 面向右站好、48～59 站著（循環）、60～69 被帶著往前一步、70～79 放開
# 白髮女子 hand_b：同樣的時間軸
H1=(-12,48)                                              # 她抓住他的地方
# 手臂總長 29.7 像素、肩膀在腰上面 26 像素。手被往後拉的時候整條手臂要幾乎拉直（人的手肘不會往後折），所以腰的位置要跟著 H1 算
def ha_():
    F=Fig(A.AL); st=F.stand
    # 頭和身體永遠同一個方向。轉身＝側面 → 正面（TURN 那幾格）→ 另一個側面。被拉住的是他的左手：面向左時在靠鏡頭那側（near），轉成面向右以後在遠的那側（far）
    k=curve([(0,dict(hip=(-26,st),lean=0,head=0,feet=((-22,0,0),(-32,0,0)),near=(-28,34.4),far=(-27,35),flip=True,fdim=.66)), (4,dict(lean=-3,head=3,near=(-8,46))), (7,dict(lean=-6,head=5,near=(-1,55))), (9,dict(lean=-6,head=5,near=(-1,55))), (11,dict(lean=-3,head=3,near=(-10,45))), (13,dict(lean=0,head=0,near=(-28,34.4),far=(-27,35))),
        (14,dict(hip=(-26,st),flip=False,lean=0,feet=((-31,0,0),(-21,0,0)),near=(-24,34.4),far=(-26,35))), (18,dict(hip=(-30,st-1),lean=-3,feet=((-42,0,0),(-22,0,-20)),near=(-24,34.4),far=(-32,40))), (22,dict(hip=(-35,st),lean=-3,feet=((-40,0,0),(-32,5,-20)),near=(-15.5,41.5),far=(-44,39))), (25,dict(hip=(-39.6,st-1),lean=-5,feet=((-37,0,-10),(-51,0,6)),near=(-14,47),far=(-48,43))),
        (27,dict(hip=(-41.2,st-1.5),lean=-8,head=4,feet=((-37,0,-20),(-54,0,0)),near=(-16,48),far=(-52,46))), (29,dict(hip=(-41.7,st-1),lean=6,head=-4,feet=((-37,0,0),(-53,0,8)),near=(-10,49),far=(-45,44))), (33,dict(hip=(-41.9,st-.5),lean=3,head=-2,feet=((-37,0,0),(-51,0,0)),near=H1,far=(-43,36))), (36,dict(hip=(-40,st),lean=1,head=0,feet=((-38,0,0),(-46,0,0)))),
        (40,dict(hip=(-37,st),flip=True,lean=0,head=0,feet=((-32,0,0),(-42,0,0)),far=H1,near=(-39,34.4),fdim=.86)), (47,dict(hip=(-32,st),lean=-2,head=5,feet=((-28,0,0),(-38,0,0)),near=(-34,34.4))), (59.9,dict(hip=(-32,st),lean=-2,head=5,feet=((-28,0,0),(-38,0,0)),near=(-34,34.4),far=H1)),
        (63,dict(hip=(-28,st-1),lean=-6,head=2,feet=((-15,3,8),(-36,0,-12)),far=(-4,50),near=(-32,36))), (66,dict(hip=(-22,st-1),lean=-5,feet=((-14,0,0),(-34,3,-30)),far=(2,50),near=(-22,36))), (69,dict(hip=(-20,st),lean=-3,feet=((-15,0,0),(-25,0,0)),far=(2,50),near=(-22,34.4))), (72,dict(far=(1,49))), (76,dict(lean=-1,head=2,far=(-9,42))), (79,dict(hip=(-20,st),lean=0,head=0,far=(-21,35),near=(-22,34.4)))])
    TURN={13:(-26,None),14:(-26,None),37:(-41.5,H1),38:(-41,H1),39:(-40,H1)}
    a,m=A.load(A.AL)
    def one(i):
        if i in TURN:
            x,h=TURN[i]; canvas('hand'); A.GY=A.CH-SHEET['hand'][2]*K; P=dict(A.AL,reach={1:(h[0]-x,h[1])} if h else {}); return Image.fromarray(np.roll(np.asarray(A.front(P,a,m,'front')(None)),round(x*K),1))
        q=k(i); q['hip']=(q['hip'][0],q['hip'][1]+(.4*math.sin(2*math.pi*(i-48)/12) if 48<=i<60 else 0)); return F.draw('hand',**q)
    return one
def hb_():
    F=Lady(); hang=(17,30)
    k=curve([(0,dict(x=20,h=hang,b=0)), (15.9,dict(x=20,h=hang,b=0)), (18,dict(x=20,h=(4,34),b=.6)), (22,dict(x=11,h=(-10,43),b=.5)), (25,dict(x=6,h=(-14,47),b=.4)), (27,dict(x=5,h=(-16,48),b=0)), (29,dict(x=8,h=(-10,49),b=.3)), (33,dict(x=7,h=H1,b=.4)), (59.9,dict(x=7,h=H1,b=.4)), (63,dict(x=14,h=(-4,50),b=.6)), (66,dict(x=24,h=(2,50),b=.7)), (69,dict(x=26,h=(2,50),b=.8)), (72,dict(x=26,h=(1,49),b=.8)), (75,dict(x=26,h=(10,37),b=.8)), (79,dict(x=26,h=(23,30),b=0))])
    def one(i):
        q=k(i); t='in' if 40<=i%24<48 or (i%24>=12) else None; t=((i-18)/7*.5)%1 if 18<=i<25 else ((66-i)/9*.6)%1 if 60<=i<69 else t; return over(F.body('hand',q['x'],t=t),F.reach('hand',q['x'],q['h'],q['b'] and 1))
    return one
def hand(): sheet('hand_a',run(ha_,80)); sheet('hand_b',run(hb_,80),120)
# ── 背對鏡頭舉手指路：0～9 慢慢舉起來、10～21 停著（循環，會呼吸）
def pt_():
    F=Lady(); c=985; R0=v2(922,350); tip=v2(850,206)
    def one(i):
        e=min(1,i/9); e=e*e*(3-2*e); cv=canvas('point'); S=F.at('point',0,c,R0+v2(9+18*math.sin(math.pi*e)**.7,0)); d=-(1-e)*150+(1.2*math.sin(2*math.pi*(i-10)/12) if i>=10 else 0); put(cv,F.bim,M(*R0,d,A.SC,A.SC,*S)); return over(cv,F.body('point',0,'back','in' if i>=10 and (i-10)%12>5 else None))
    return one
def point(): sheet('point',run(pt_,22),110)
# ── 不動的劇情姿勢（poses.py 拼進 pose.png）：用同一副骨架擺，手腳的數量和關節才不會錯。都面向左
def stills():
    P,D,C=Fig(A.PA),Fig(A.DU),Fig(A.CL); d=lambda F,**q:F.draw('still',**q)
    return dict(claireK=d(C,hip=(8,21),lean=-12,head=-10,feet=((25,0,-76),(19,0,-76)),near=(-21,30),far=(-17,33)),             # 克蕾亞跪在弟弟旁邊
        patiaK=d(P,hip=(8,21),lean=-14,head=-8,feet=((25,0,-76),(19,0,-76)),near=(-22,34),far=(-19,38)),              # 兩膝跪著，雙手往前握住他的手
        patiaS=d(P,hip=(8,22),lean=0,head=0,feet=((-15,0,0),(-3,0,-14)),near=(12,22),far=(6,22)),                            # 坐在樹枝、石頭上
        patiaC=d(P,hip=(9,18),lean=-24,head=-2,feet=((-6,0,0),(21,0,-72)),near=(-31,33),far=(-6,24)),                     # 蹲下來，一手指著前面
        doulunX=d(D,hip=(4,36),lean=-16,head=-14,feet=((-8,0,0),(12,0,-14)),near=(-5,88),far=(-21,84),only='FLlTHN'),                   # 頭痛，雙手抱頭
        patiaG=d(P,hip=(12,10),lean=-8,head=-6,feet=((-6,0,0),(-18,0,0)),near=(-9,27),far=(-6,29)),                        # 坐在地上，雙手抱著膝蓋
        doulunS=d(D,hip=(12,10),lean=-10,head=-10,feet=((-8,0,0),(-20,0,0)),near=(-9,26),far=(-6,28)))                   # 坐在地上，不想說話
def pic(f): z,a=A.shrink(f,K//A.D); return Image.fromarray(A.crisp(z,a,.35))
def knee(im):                                            # down 第 1 格（阿路思坐起來）：遠的那隻小腿模型沒畫，用骨架補在後面
    w,h=136*A.D,112*A.D; c=im.crop((w,0,2*w,h)); g=np.asarray(pic(Fig(A.AL).draw('still',hip=(4,10),feet=((0,0,0),(-18,0,0)),only='L'))).copy(); g[:,62*A.D:]=0; g=Image.fromarray(g); g.alpha_composite(c); im.paste(g,(w,0))
def fix():                                               # ache（多倫頭痛）：手掌模型沒畫，整張用骨架擺
    D=Fig(A.DU); w=96*A.D; o=Image.new('RGBA',(w*2,152*A.D)); [o.paste(pic(D.draw('point',hip=(0,40-k*.6),lean=-5-k*1.2,head=-10-k*2,feet=((-4,0,0),(7,0,-8)),near=(-13-k,81-k),far=(-9,37),only='FLlTHN')),(w*k,0)) for k in (0,1)]; A.foe(OUT,np.asarray(o),'ache')
if __name__=='__main__':
    for n in sys.argv[1:] or ('slip','shield','hand','point'): globals()[n]()
