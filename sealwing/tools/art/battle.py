# 戰鬥用的小人：同一張側面設計圖拆開，擺成拔劍、跑、揮砍、受傷、防禦、施術、勝利、倒下。一律面向左邊（敵人在左）。
# 用法：uv run --no-project --with pillow --with numpy --with scipy python tools/art/battle.py
import sys, math
sys.path.insert(0,'tools/art')
import actors as A
from actors import *
W,H,COLS=192,176,11; A.FW,A.FH,A.CW,A.CH=W,H,W*K,H*K; A.GY=GY=H*K-26
HAND=dict(doulun=(610,497),patia=(605,499),mil=(614,503),mil2=(614,503),mil3=(614,503),des=(614,524),bk=(614,524),kris=(614,524),alus=(616,530),knight=(616,524),claire=(614,512),jel=(614,503))           # 握刀的手心（底圖座標）
def blade(ln,w,curve,col=((236,240,250),(150,164,200),(40,36,58)),grip=(150,104,48)):   # 刀：從握把往下畫
    im=Image.new('RGBA',(A.CW,A.CH)); d=ImageDraw.Draw(im); n=14; L,R=[],[]
    for i in range(n+1):
        t=i/n; x=curve*t*t; k=w*(1-t**4*.95)/2; L.append((400+x-k,300+t*ln)); R.append((400+x+k,300+t*ln))
    d.polygon(L+R[::-1],fill=col[0]+(255,)); d.polygon([(a+(b-a)*.62,y) for (a,y),(b,_) in zip(L,R)]+R[::-1],fill=col[1]+(255,)); d.line(L+R[::-1]+[L[0]],fill=col[2]+(255,),width=7)
    d.rectangle((400-w*.35,262,400+w*.35,300),fill=(70,44,34,255)); d.rectangle((400-w*.95,292,400+w*.95,308),fill=grip+(255,),outline=col[2]+(255,),width=4); return im
WEAPON=dict(doulun=blade(330,34,-46),patia=blade(165,30,-10),mil=blade(215,32,-34),des=blade(300,30,0,grip=(196,160,70)),bk=blade(300,50,0,((176,180,196),(104,108,128),(28,26,38)),(90,76,60)),kris=blade(368,54,0,((206,190,206),(120,70,96),(38,16,30)),(170,40,44)))
WEAPON['alus']=blade(300,34,0,((232,238,248),(140,156,190),(36,38,58)),(206,166,72)); WEAPON['knight']=blade(290,34,0,((228,232,240),(140,150,176),(38,38,54)),(196,150,64))
WEAPON['claire']=blade(270,17,0,((250,244,232),(214,180,150),(70,46,60)),(236,184,70)); WEAPON['jel']=blade(255,30,0,((226,230,236),(140,150,170),(34,34,48)),(140,90,50))      # 克蕾亞：細劍、金色護手
WEAPON['mil2']=WEAPON['mil3']=WEAPON['mil']
def rig(name,P):
    P={k:v for k,v in P.items() if k!='calm'}            # 打架時維持認真的表情
    a,m=load(P); fl=P.get('sideflip'); L=parts(P,a[:,::-1] if fl else a,m[:,::-1] if fl else m); p=P['side']; ex,ey=p['elbow']; gx,gy=scale(HAND[name])
    ar=np.asarray(L['arm']).copy(); yy=np.arange(ar.shape[0])[:,None]; up,lo=ar.copy(),ar.copy(); up[...,3]=np.where(yy<ey+12,ar[...,3],0); lo[...,3]=np.where(yy>ey-14,ar[...,3],0); up,lo=Image.fromarray(up),Image.fromarray(lo); wr=p['hand']; lo,hd=cut(lo,wr,6); wx=np.where(ar[wr,:,3]>0)[0].mean(); ka=P['armk']      # 手臂縮短，跟地圖上的小人一樣
    hx,hy=p['hip']; kx,ky=p['knee']; ft=p['foot']; Ls,hs,bx=P['leg'],P['head'],P.get('bx',1); nx,ny=p['neck']; sx,sy=p['shoulder']; la,lb=(ky-hy)*Ls,(ft-ky)*Ls; wp=WEAPON[name]
    flat='snap' in P                                     # 腳掌自己會轉：前腳踩平、後腳踮腳尖。沒有的話整條小腿連著腳掌一起斜，腳尖會插進地裡
    if flat: an=ft-34; SH,FT=cut(L['sh'],an,7); SH=A.shin(SH,an) if 'under' in P else SH; qx=np.where(np.asarray(L['sh'])[an-24][:,3]>0)[0].mean(); fx_=np.where(np.asarray(FT)[...,3]>0)[1]; toe,heel,sole,lc=(qx-fx_.min())*.8*bx,(fx_.max()-qx)*.8*bx,(ft-an)*Ls,(an-ky)*Ls
    def ik2(dx,dy): D=min(math.hypot(dx,dy),la+lc-1); th=math.degrees(math.atan2(-dx,dy)); return th+math.degrees(math.acos(np.clip((la*la+D*D-lc*lc)/(2*la*D),-1,1))),th-math.degrees(math.acos(np.clip((lc*lc+D*D-la*la)/(2*lc*D),-1,1)))
    def ik(dx,dy):                                       # 腳放在哪裡 → 大腿、小腿的角度（膝蓋往前彎）
        D=min(math.hypot(dx,dy),la+lb-1); th=math.degrees(math.atan2(-dx,dy)); k=math.degrees(math.acos((la*la+D*D-lb*lb)/(2*la*D))); q=math.degrees(math.acos((lb*lb+D*D-la*la)/(2*lb*D))); return th+k,th-q
    def pose(lean=0,h=.93,feet=((-60,0),(70,0)),near=(20,50,110),far=(-20,40,40),head=0,shift=0,top=False,yaw=0,wind=0,ph=0):
        # yaw：近的那邊肩膀往前轉多少；lean：負＝往前傾；h：站多高；feet：（前腳、後腳）離身體多遠、離地多高；near/far：（上臂、手肘、刀）角度，0＝垂直往下、90＝朝敵人、180＝朝上
        cv=Image.new('RGBA',(A.CW,A.CH)); hY=GY-(la+lb)*h; cx=A.CW/2+shift; T=M(hx,hy,lean,bx,1,cx,hY); at=lambda x,y:(T@np.array([x,y,1]))[:2]
        def leg(f,dim,off):
            if flat:
                t=f[2] if len(f)>2 else -min(38,max(0,f[0]-40)*.42) if f[0]>0 else 0; dr=max(sole*A.cs(t)-toe*A.sn(t),sole*A.cs(t)+heel*A.sn(t)); t1,t2=ik2(f[0]-off,GY-f[1]-dr-hY); m1=M(hx,hy,t1,bx,Ls,cx+off,hY); q=m1@np.array([kx,ky,1]); m2=M(kx,ky,t2,bx,Ls,q[0],q[1]); e=m2@np.array([qx,an,1])
                A.put(cv,FT,M(qx,an,t,bx,Ls,e[0],e[1]),dim); A.put(cv,L['th'],m1,dim); A.put(cv,SH,m2,dim); return
            t1,t2=ik(f[0]-off,GY-f[1]-hY); m1=M(hx,hy,t1,bx,Ls,cx+off,hY); q=m1@np.array([kx,ky,1]); A.put(cv,L['th'],m1,dim); A.put(cv,L['sh'],M(kx,ky,t2,bx,Ls,q[0],q[1]),dim)
        def arm(q,dim,dx):
            s_,e_,w_=q; X,Y=at(sx,sy); m1=M(sx,sy,s_,bx,ka,X+dx,Y); e=m1@np.array([ex,ey,1]); m2=M(ex,ey,s_+e_,bx,ka,e[0],e[1]); h=m2@np.array([wx,wr,1]); m3=M(wx,wr,s_+e_,bx*.96,.96,h[0],h[1]); g=m3@np.array([gx,gy,1])
            A.put(cv,up,m1,dim)
            if w_ is not None: A.put(cv,wp,M(400,284,w_,1,1,g[0],g[1]),dim if dim==1 else .8)
            A.put(cv,hd,m3,dim); A.put(cv,lo,m2,dim)
        arm(far,.62,-12+yaw)
        if 'cloak' in P: X,Y=at(nx+6*A.SC,ny+14*A.SC); cv.alpha_composite(A.cloak(P['cloak'],'side',(X,Y),min(346*A.SC,(GY-Y)*1.02),(8+wind*1.0)*A.SC,ph,(3+wind*.07)*A.SC))
        leg(feet[1],.7,-6); leg(feet[0],1,4); A.put(cv,L['tor'],T); A.put(cv,L['over'],T) if name in ('doulun','knight','claire') else None
        arm(near,1,-yaw)
        if name=='patia': A.put(cv,L['over'],T)
        X,Y=at(nx,ny); A.put(cv,L['head'],M(nx,ny,lean*.35+head,hs*P.get('hx',1),hs,X,Y+P.get('sink',0))); arm(near,1,-yaw) if top else None; return cv      # top：手舉到臉前面，要蓋在頭上
    return pose
# 握刀的規則：刀從拇指那一側出去，跟前臂夾 60～80 度（刀的角度＝上臂＋手肘＋60～80），不可以跟手臂連成一直線。派蒂亞的短刀可以直一點；單膝跪地那格是把刀插在地上撐著。main 會檢查
# 格子：待命 12、跑 12、第一刀 7（起手、舉到底、半路、砍中、過去、收到底、回來）、第二刀 7、被打中、防禦、起手、出手、打贏、倒下＝44 格（data.js 的 F）
def mix(a,b,t):                                          # 兩個姿勢中間補一格
    f=lambda x,y:None if x is None or y is None else tuple(map(f,x,y)) if isinstance(x,tuple) else x+(y-x)*t; d=dict(lean=0,h=.93,head=0,yaw=0); q={k:f(a.get(k,d.get(k)),b.get(k,d.get(k))) for k in {*a,*b}-{'top'}}; q['top']=bool((a if t<.5 else b).get('top')); return q
HEFT=dict(alus=1.15,patia=.9,knight=1.05,mil=.9,mil2=.9,mil3=.9,jel=1,des=1.15,bk=1.1,kris=1)      # 出刀多用力（蹲多低、身體衝多前面）
def frames(name):
    two,pa=name=='doulun',name in ('patia','claire'); F=lambda n,f:dict(near=n,far=f if two else (f[0],f[1],None)); g=lambda u,e,k:(u,e,u+e+k)      # g：上臂、手肘、刀跟前臂夾幾度
    st=dict(feet=((-86,0),(78,0)),h=.86,lean=-5); o=[]; idle=lambda b:dict(st,h=.865+.012*b,**F(g(22+3*b,48,70),g(-34+2*b,52,68)) if two else F(g(26+3*b,54,42 if pa else 70),(8,70,0)))
    for i in range(12): o.append(idle(math.sin(i*math.pi/6)))
    for i in range(12):                                  # 跑：身體前傾，手肘彎著，刀舉在身前；肩膀跟著手轉
        q=2*math.pi*i/12; z=math.sin(q); f=lambda z:(-104*math.sin(z)-6,max(0,46*math.cos(z+.5))); o.append(dict(lean=-16+1.5*math.cos(2*q),h=.88+.03*abs(z),yaw=-12*z,feet=(f(q),f(q+math.pi)),**F(g(-26-18*z,68-8*z,72),g(-26+18*z,68+8*z,70)) if two else F(g(-26-16*z,66-8*z,44 if pa else 72),(-26+24*z,70+8*z,0))))
    lung=dict(feet=((-128,0),(112,0)),h=.74)
    def press(d,h,lean,k=1,**kw): q=dict(d); q['h']=q.get('h',.93)+h; q['lean']=q.get('lean',0)+lean; f=q['feet']; q['feet']=((f[0][0]*k,*f[0][1:]),(f[1][0]*k,*f[1][1:])); q.update(kw); return q
    def cut(a,up,hit,end,b):
        if name in HEFT:            # 俐落有力，跟多倫同一套：蹲低蓄力 → 舉到底（前腳提起來）→ 身體先衝、手還在後面 → 砍中、壓低 → 停住
            w=HEFT[name]; m=mix(up,hit,.68); arm=mix(up,hit,.22); m['near'],m['far'],m['top']=arm['near'],arm['far'],up.get('top',False); f=up['feet']; e=press(end,-.065*w,-3*w,1.1)
            return [press(mix(a,up,.5),-.075*w,2*w),press(up,-.01,5*w,yaw=up.get('yaw',0)-5,feet=((f[0][0]*.9,22,12),f[1])),press(m,-.02,0),press(hit,-.055*w,-4*w,1.1),press(mix(hit,end,.55),-.075*w,-4*w,1.1),e,mix(e,b,.5)]
        return [mix(a,up,.55),up,mix(up,hit,.5),hit,mix(hit,end,.55),end,mix(end,b,.5)]
    up=dict(lean=7,h=.9,yaw=-14,feet=((-60,0),(76,0)),top=True,**F(g(158,16,68),g(-26,40,68))); hit=dict(lung,lean=-17,yaw=16,**F(g(34,8,68) if not pa else g(72,8,22),g(-44,50,68))); end=dict(lung,lean=-21,yaw=20,**F(g(-4,8,68),g(-50,52,70)))   # 第一刀：由上往下
    if two: u2=dict(lean=-9,h=.82,yaw=16,feet=((-104,0),(92,0)),near=g(-26,34,68),far=g(-14,20,68)); h2=dict(lung,lean=-13,yaw=-14,near=g(-38,46,68),far=g(56,12,68)); e2=dict(lung,h=.78,lean=-4,yaw=-20,near=g(-34,44,68),far=g(120,14,68))   # 第二刀：另一手由下往上挑
    elif pa: u2=dict(lean=-4,h=.86,yaw=-16,feet=((-96,0),(84,0)),near=(-46,96,96),far=(30,60,None)); h2=dict(lung,lean=-18,yaw=16,near=(80,6,92),far=(-40,30,None)); e2=dict(lung,lean=-14,yaw=10,near=(66,24,104),far=(-30,30,None))   # 短刀：刺
    else: u2=dict(lean=-9,h=.82,yaw=-14,feet=((-104,0),(92,0)),near=g(-30,40,68),far=(30,60,None)); h2=dict(lung,lean=-13,yaw=14,near=g(56,12,68),far=(-40,30,None)); e2=dict(lung,h=.78,lean=-4,yaw=8,near=g(120,14,68),far=(-30,30,None))   # 由下往上挑
    if name=='doulun':                                   # 俐落有力：先蹲低蓄力、重心壓到後腳、前腳提起來；揮的時候身體先衝出去、手還留在後面；砍到底整個人壓低；挑刀則是從低處整個人站起來。每一刀最後停住（battle.js 的 BEAT）
        lo=dict(feet=((-156,0),(140,0)))
        o+=[dict(lean=5,h=.79,yaw=-10,feet=((-80,0),(84,0)),**F(g(70,62,68),g(-30,50,68))), dict(lean=13,h=.90,yaw=-22,head=-5,feet=((-46,26,14),(88,0)),top=True,**F(g(166,22,68),g(-18,44,68))), dict(lean=-9,h=.83,yaw=2,feet=((-112,14),(108,0)),top=True,**F(g(128,10,68),g(-34,48,68))),
            dict(lo,h=.675,lean=-22,yaw=18,**F(g(44,6,68),g(-52,52,68))), dict(lo,h=.64,lean=-26,yaw=24,**F(g(6,6,68),g(-58,54,70))), dict(lo,h=.65,lean=-25,yaw=24,**F(g(-16,10,68),g(-58,56,70))), dict(feet=((-130,0),(112,0)),h=.73,lean=-16,yaw=18,near=g(-24,24,68),far=g(-36,36,69)),
            dict(feet=((-116,0),(102,0)),h=.73,lean=-15,yaw=20,near=g(-28,30,68),far=g(-28,30,72)), dict(feet=((-120,0),(104,0)),h=.655,lean=-20,yaw=24,near=g(-30,34,68),far=g(-36,36,76)), dict(feet=((-118,0),(100,0)),h=.75,lean=-10,yaw=2,near=g(-34,40,68),far=g(14,14,68)),
            dict(feet=((-120,0),(98,0)),h=.81,lean=-5,yaw=-16,near=g(-40,46,68),far=g(66,10,68)), dict(feet=((-116,0),(92,0)),h=.87,lean=3,yaw=-24,near=g(-42,48,68),far=g(112,12,68)), dict(feet=((-114,0),(92,0)),h=.885,lean=6,yaw=-26,near=g(-42,48,68),far=g(132,16,68)), mix(dict(feet=((-114,0),(92,0)),h=.88,lean=6,yaw=-26,near=g(-42,48,68),far=g(132,16,68)),idle(0),.6)]
    elif name=='claire':                                 # 西洋劍：用刺的，不用砍。劍尖一直指著敵人；收手蓄力 → 身體先衝 → 弓步直刺、手和劍打直 → 停住 → 收回。後面那隻手往後伸，維持平衡
        for i in range(12): b=math.sin(i*math.pi/6); o[i]=dict(feet=((-84,0),(76,0)),h=.875+.012*b,lean=-2,yaw=6,near=(22+3*b,56,97+b),far=(-48+2*b,92,None))
        B=dict(far=(-82,10,None))
        o+=[dict(lean=3,h=.81,yaw=-8,feet=((-78,0),(84,0)),near=(-34,112,93),far=(-46,92,None)), dict(lean=6,h=.84,yaw=-20,head=-4,feet=((-58,20,12),(88,0)),near=(-62,142,91),far=(-44,94,None)), dict(lean=-11,h=.80,yaw=4,feet=((-122,12,8),(108,0)),near=(-22,104,90),**B),
            dict(lean=-21,h=.675,yaw=24,feet=((-160,0),(142,0)),near=(82,5,89),**B), dict(lean=-24,h=.655,yaw=27,shift=-10,feet=((-162,0),(144,0)),near=(85,3,89),far=(-88,6,None)), dict(lean=-23,h=.66,yaw=26,shift=-8,feet=((-160,0),(142,0)),near=(84,4,89),far=(-86,8,None)), dict(lean=-8,h=.79,yaw=6,feet=((-118,0),(100,0)),near=(6,76,93),far=(-50,84,None))]      # 第一下：平刺
        o+=[dict(lean=-4,h=.76,yaw=-10,feet=((-88,0),(88,0)),near=(-44,104,98),far=(-46,92,None)), dict(lean=-3,h=.765,yaw=-22,feet=((-84,0),(92,0)),near=(-70,132,101),far=(-44,94,None)), dict(lean=-10,h=.77,yaw=2,feet=((-120,10,8),(106,0)),near=(-20,104,104),**B),
            dict(lean=-13,h=.735,yaw=22,feet=((-150,0),(130,0)),near=(100,6,111),**B), dict(lean=-15,h=.725,yaw=25,shift=-8,feet=((-152,0),(132,0)),near=(104,4,112),far=(-88,6,None)), dict(lean=-14,h=.73,yaw=24,shift=-6,feet=((-150,0),(130,0)),near=(103,5,112),far=(-86,8,None)), dict(lean=-5,h=.81,yaw=4,feet=((-112,0),(96,0)),near=(14,74,99),far=(-50,84,None))]   # 第二下：蹲低，往上刺咽喉
    else: o+=cut(idle(0),up,hit,end,u2 if two else idle(0))+cut(end if two else idle(0),u2,h2,e2,idle(0))
    o+=[dict(lean=15,h=.88,feet=((-46,0),(92,0)),head=8,**F(g(30,48,68),g(10,40,68))),                                   # 受傷
        dict(lean=-2,h=.80,feet=((-84,0),(84,0)),**F(g(52,54,70),g(42,52,72)) if two else F(g(48,56,44 if pa else 70),(60,70,0))),      # 防禦
        dict(lean=2,h=.93,feet=((-48,0),(56,0)),**F(g(76,52,68),g(-20,30,66)) if two else F(g(-20,50,44 if pa else 68),(74,66,0))),    # 特技：起手
        dict(lung,lean=-14,yaw=10,**F(g(62,14,66),g(44,12,68)) if two else F(g(-36,40,44 if pa else 68),(98,6,0))),                     # 特技：出手
        dict(lean=3,h=.97,feet=((-34,0),(44,0)),**F(g(108,34,68),g(-12,18,66)) if two else F(g(*(56,48,44) if pa else (104,34,68)),(-24,64,0))),   # 勝利
        dict(lean=-26,h=.56,feet=((-74,0),(118,0)),head=-10,**F((44,42,14),(30,52,10)))]                                 # 倒下（單膝跪地，刀插在地上撐著）
    if name=='claire':                                   # 第 44～50 格：往下刺，給很矮的敵人（battle.js 的 LOW）
        B=dict(far=(-82,10,None))
        o+=[dict(lean=3,h=.81,yaw=-8,feet=((-78,0),(84,0)),near=(-30,118,84),far=(-46,92,None)), dict(lean=5,h=.85,yaw=-20,head=-4,feet=((-58,20,12),(88,0)),near=(-52,146,76),far=(-44,94,None)), dict(lean=-13,h=.80,yaw=4,feet=((-122,12,8),(108,0)),near=(-16,104,72),**B),
            dict(lean=-25,h=.665,yaw=24,feet=((-160,0),(142,0)),near=(58,6,64),**B), dict(lean=-28,h=.645,yaw=27,shift=-10,feet=((-162,0),(144,0)),near=(60,4,64),far=(-88,6,None)), dict(lean=-27,h=.65,yaw=26,shift=-8,feet=((-160,0),(142,0)),near=(59,5,64),far=(-86,8,None)), dict(lean=-9,h=.79,yaw=6,feet=((-118,0),(100,0)),near=(2,76,84),far=(-50,84,None))]
    if name=='kris':                                     # 披風：待命時輕輕晃，跑和出刀時往後飛
        cutw=(20,8,64,104,84,52,24); W_=[0]*12+[92+8*math.sin(i*math.pi/3) for i in range(12)]+[*cutw,*cutw]+[-14,12,26,96,18,0]
        for i,f in enumerate(o): f.update(wind=W_[i]+(4*math.sin(i*math.pi/6) if i<12 else 0),ph=i*math.pi/(6 if i<12 else 3))
    for i,f in enumerate(o):
        for q in (f['near'],f['far']): d=abs(q[0]+q[1]-q[2]) if q[2] is not None else 60; assert pa or 60<=d<=80,(name,i,q)
    return o
def main():
    for name,P in dict(doulun=DU,patia=PA,mil=MI,mil2=M2,mil3=M3,des=DE,bk=BK,kris=KR,alus=AL,knight=KN,claire=CL,jel=JE).items():
        if len(sys.argv)>1 and name not in sys.argv[1:]: continue
        ps=rig(name,P); fr=frames(name); big=[ps(**f) for f in fr]; R=-(-len(fr)//COLS); C=np.zeros((H*R,W*COLS,3)); Al=np.zeros((H*R,W*COLS))
        for i,f in enumerate(fr): r,c=divmod(i,COLS); C[r*H:(r+1)*H,c*W:(c+1)*W],Al[r*H:(r+1)*H,c*W:(c+1)*W]=shrink(big[i])
        out=finish(C,Al>.5,P.get('colors',250)); save(A.pale(out) if name=='claire' else A.black(out,176,104) if name=='jel' else out,OUT+name+'_b.png'); print(name,out.shape,len(fr))
        D=A.D; C=np.zeros((H*R*D,W*COLS*D,3),'float32'); Al=np.zeros(C.shape[:2],'float32'); w,h=W*D,H*D      # 兩倍細的
        for i,cv in enumerate(big): r,c=divmod(i,COLS); C[r*h:(r+1)*h,c*w:(c+1)*w],Al[r*h:(r+1)*h,c*w:(c+1)*w]=shrink(cv,K//D)
        o=A.crisp(C,Al); A.hdsave(A.pale(o) if name=='claire' else A.black(o,176*D,104*D) if name=='jel' else o,name+'_b')
main()
