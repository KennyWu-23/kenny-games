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
    a,m=load(P); fl=P.get('sideflip'); L=parts(P,a[:,::-1] if fl else a,m[:,::-1] if fl else m); p=P['side']; ex,ey=p['elbow']; gx,gy=scale(HAND[name])
    ar=np.asarray(L['arm']).copy(); yy=np.arange(ar.shape[0])[:,None]; up,lo=ar.copy(),ar.copy(); up[...,3]=np.where(yy<ey+12,ar[...,3],0); lo[...,3]=np.where(yy>ey-14,ar[...,3],0); up,lo=Image.fromarray(up),Image.fromarray(lo); wr=p['hand']; lo,hd=cut(lo,wr,6); wx=np.where(ar[wr,:,3]>0)[0].mean(); ka=P['armk']      # 手臂縮短，跟地圖上的小人一樣
    hx,hy=p['hip']; kx,ky=p['knee']; ft=p['foot']; Ls,hs,bx=P['leg'],P['head'],P.get('bx',1); nx,ny=p['neck']; sx,sy=p['shoulder']; la,lb=(ky-hy)*Ls,(ft-ky)*Ls; wp=WEAPON[name]
    def ik(dx,dy):                                       # 腳放在哪裡 → 大腿、小腿的角度（膝蓋往前彎）
        D=min(math.hypot(dx,dy),la+lb-1); th=math.degrees(math.atan2(-dx,dy)); k=math.degrees(math.acos((la*la+D*D-lb*lb)/(2*la*D))); q=math.degrees(math.acos((lb*lb+D*D-la*la)/(2*lb*D))); return th+k,th-q
    def pose(lean=0,h=.93,feet=((-60,0),(70,0)),near=(20,50,110),far=(-20,40,40),head=0,shift=0,top=False,yaw=0,wind=0,ph=0):
        # yaw：近的那邊肩膀往前轉多少；lean：負＝往前傾；h：站多高；feet：（前腳、後腳）離身體多遠、離地多高；near/far：（上臂、手肘、刀）角度，0＝垂直往下、90＝朝敵人、180＝朝上
        cv=Image.new('RGBA',(A.CW,A.CH)); hY=GY-(la+lb)*h; cx=A.CW/2+shift; T=M(hx,hy,lean,bx,1,cx,hY); at=lambda x,y:(T@np.array([x,y,1]))[:2]
        def leg(f,dim,off):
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
def frames(name):
    two,pa=name=='doulun',name in ('patia','claire'); F=lambda n,f:dict(near=n,far=f if two else (f[0],f[1],None)); g=lambda u,e,k:(u,e,u+e+k)      # g：上臂、手肘、刀跟前臂夾幾度
    st=dict(feet=((-86,0),(78,0)),h=.86,lean=-5); o=[]; idle=lambda b:dict(st,h=.865+.012*b,**F(g(22+3*b,48,70),g(-34+2*b,52,68)) if two else F(g(26+3*b,54,42 if pa else 70),(8,70,0)))
    for i in range(12): o.append(idle(math.sin(i*math.pi/6)))
    for i in range(12):                                  # 跑：身體前傾，手肘彎著，刀舉在身前；肩膀跟著手轉
        q=2*math.pi*i/12; z=math.sin(q); f=lambda z:(-104*math.sin(z)-6,max(0,46*math.cos(z+.5))); o.append(dict(lean=-16+1.5*math.cos(2*q),h=.88+.03*abs(z),yaw=-12*z,feet=(f(q),f(q+math.pi)),**F(g(-26-18*z,68-8*z,72),g(-26+18*z,68+8*z,70)) if two else F(g(-26-16*z,66-8*z,44 if pa else 72),(-26+24*z,70+8*z,0))))
    lung=dict(feet=((-128,0),(112,0)),h=.74)
    def cut(a,up,hit,end,b): return [mix(a,up,.55),up,mix(up,hit,.5),hit,mix(hit,end,.55),end,mix(end,b,.5)]
    up=dict(lean=7,h=.9,yaw=-14,feet=((-60,0),(76,0)),top=True,**F(g(158,16,68),g(-26,40,68))); hit=dict(lung,lean=-17,yaw=16,**F(g(34,8,68) if not pa else g(72,8,22),g(-44,50,68))); end=dict(lung,lean=-21,yaw=20,**F(g(-4,8,68),g(-50,52,70)))   # 第一刀：由上往下
    if two: u2=dict(lean=-9,h=.82,yaw=16,feet=((-104,0),(92,0)),near=g(-26,34,68),far=g(-14,20,68)); h2=dict(lung,lean=-13,yaw=-14,near=g(-38,46,68),far=g(56,12,68)); e2=dict(lung,h=.78,lean=-4,yaw=-20,near=g(-34,44,68),far=g(120,14,68))   # 第二刀：另一手由下往上挑
    elif pa: u2=dict(lean=-4,h=.86,yaw=-16,feet=((-96,0),(84,0)),near=(-46,96,96),far=(30,60,None)); h2=dict(lung,lean=-18,yaw=16,near=(80,6,92),far=(-40,30,None)); e2=dict(lung,lean=-14,yaw=10,near=(66,24,104),far=(-30,30,None))   # 短刀：刺
    else: u2=dict(lean=-9,h=.82,yaw=-14,feet=((-104,0),(92,0)),near=g(-30,40,68),far=(30,60,None)); h2=dict(lung,lean=-13,yaw=14,near=g(56,12,68),far=(-40,30,None)); e2=dict(lung,h=.78,lean=-4,yaw=8,near=g(120,14,68),far=(-30,30,None))   # 由下往上挑
    o+=cut(idle(0),up,hit,end,u2 if two else idle(0))+cut(end if two else idle(0),u2,h2,e2,idle(0))
    o+=[dict(lean=15,h=.88,feet=((-46,0),(92,0)),head=8,**F(g(30,48,68),g(10,40,68))),                                   # 受傷
        dict(lean=-2,h=.80,feet=((-84,0),(84,0)),**F(g(52,54,70),g(42,52,72)) if two else F(g(48,56,44 if pa else 70),(60,70,0))),      # 防禦
        dict(lean=2,h=.93,feet=((-48,0),(56,0)),**F(g(76,52,68),g(-20,30,66)) if two else F(g(-20,50,44 if pa else 68),(74,66,0))),    # 特技：起手
        dict(lung,lean=-14,yaw=10,**F(g(62,14,66),g(44,12,68)) if two else F(g(-36,40,44 if pa else 68),(98,6,0))),                     # 特技：出手
        dict(lean=3,h=.97,feet=((-34,0),(44,0)),**F(g(108,34,68),g(-12,18,66)) if two else F(g(*(56,48,44) if pa else (104,34,68)),(-24,64,0))),   # 勝利
        dict(lean=-26,h=.56,feet=((-74,0),(118,0)),head=-10,**F((44,42,14),(30,52,10)))]                                 # 倒下（單膝跪地，刀插在地上撐著）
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
