# 戰鬥用的小人：同一張側面設計圖拆開，擺成拔劍、跑、揮砍、受傷、防禦、施術、勝利、倒下。一律面向左邊（敵人在左）。
# 用法：uv run --no-project --with pillow --with numpy --with scipy python tools/art/battle.py
import sys, math
sys.path.insert(0,'tools/art')
import actors as A
from actors import *
W,H,COLS=192,176,11; A.FW,A.FH,A.CW,A.CH=W,H,W*K,H*K; A.GY=GY=H*K-26
HAND=dict(doulun=(610,497),patia=(605,499),mil=(614,503),mil2=(614,503),mil3=(614,503),des=(614,503),bk=(614,524),kris=(614,524))           # 握刀的手心（底圖座標）
def blade(ln,w,curve,col=((236,240,250),(150,164,200),(40,36,58)),grip=(150,104,48)):   # 刀：從握把往下畫
    im=Image.new('RGBA',(A.CW,A.CH)); d=ImageDraw.Draw(im); n=14; L,R=[],[]
    for i in range(n+1):
        t=i/n; x=curve*t*t; k=w*(1-t**4*.95)/2; L.append((400+x-k,300+t*ln)); R.append((400+x+k,300+t*ln))
    d.polygon(L+R[::-1],fill=col[0]+(255,)); d.polygon([(a+(b-a)*.62,y) for (a,y),(b,_) in zip(L,R)]+R[::-1],fill=col[1]+(255,)); d.line(L+R[::-1]+[L[0]],fill=col[2]+(255,),width=7)
    d.rectangle((400-w*.35,262,400+w*.35,300),fill=(70,44,34,255)); d.rectangle((400-w*.95,292,400+w*.95,308),fill=grip+(255,),outline=col[2]+(255,),width=4); return im
WEAPON=dict(doulun=blade(330,34,-46),patia=blade(165,30,-10),mil=blade(215,32,-34),des=blade(300,30,0,grip=(196,160,70)),bk=blade(300,50,0,((176,180,196),(104,108,128),(28,26,38)),(90,76,60)),kris=blade(390,54,0,((206,190,206),(120,70,96),(38,16,30)),(170,40,44)))
WEAPON['mil2']=WEAPON['mil3']=WEAPON['mil']
def rig(name,P):
    a,m=load(P); fl=P.get('sideflip'); L=parts(P,a[:,::-1] if fl else a,m[:,::-1] if fl else m); p=P['side']; ex,ey=p['elbow']; gx,gy=scale(HAND[name])
    ar=np.asarray(L['arm']).copy(); yy=np.arange(ar.shape[0])[:,None]; up,lo=ar.copy(),ar.copy(); up[...,3]=np.where(yy<ey+12,ar[...,3],0); lo[...,3]=np.where(yy>ey-14,ar[...,3],0); up,lo=Image.fromarray(up),Image.fromarray(lo); wr=p['hand']; lo,hd=cut(lo,wr,6); wx=np.where(ar[wr,:,3]>0)[0].mean(); ka=P['armk']      # 手臂縮短，跟地圖上的小人一樣
    hx,hy=p['hip']; kx,ky=p['knee']; ft=p['foot']; Ls,hs,bx=P['leg'],P['head'],P.get('bx',1); nx,ny=p['neck']; sx,sy=p['shoulder']; la,lb=(ky-hy)*Ls,(ft-ky)*Ls; wp=WEAPON[name]
    def ik(dx,dy):                                       # 腳放在哪裡 → 大腿、小腿的角度（膝蓋往前彎）
        D=min(math.hypot(dx,dy),la+lb-1); th=math.degrees(math.atan2(-dx,dy)); k=math.degrees(math.acos((la*la+D*D-lb*lb)/(2*la*D))); q=math.degrees(math.acos((lb*lb+D*D-la*la)/(2*lb*D))); return th+k,th-q
    def pose(lean=0,h=.93,feet=((-60,0),(70,0)),near=(20,50,110),far=(-20,40,40),head=0,shift=0,top=False):
        # lean：負＝往前傾；h：站多高；feet：（前腳、後腳）離身體多遠、離地多高；near/far：（上臂、手肘、刀）角度，0＝垂直往下、90＝朝敵人、180＝朝上
        cv=Image.new('RGBA',(A.CW,A.CH)); hY=GY-(la+lb)*h; cx=A.CW/2+shift; T=M(hx,hy,lean,bx,1,cx,hY); at=lambda x,y:(T@np.array([x,y,1]))[:2]
        def leg(f,dim,off):
            t1,t2=ik(f[0]-off,GY-f[1]-hY); m1=M(hx,hy,t1,bx,Ls,cx+off,hY); q=m1@np.array([kx,ky,1]); A.put(cv,L['th'],m1,dim); A.put(cv,L['sh'],M(kx,ky,t2,bx,Ls,q[0],q[1]),dim)
        def arm(q,dim,dx):
            s_,e_,w_=q; X,Y=at(sx,sy); m1=M(sx,sy,s_,bx,ka,X+dx,Y); e=m1@np.array([ex,ey,1]); m2=M(ex,ey,s_+e_,bx,ka,e[0],e[1]); h=m2@np.array([wx,wr,1]); m3=M(wx,wr,s_+e_,bx*.96,.96,h[0],h[1]); g=m3@np.array([gx,gy,1])
            A.put(cv,up,m1,dim)
            if w_ is not None: A.put(cv,wp,M(400,284,w_,1,1,g[0],g[1]),dim if dim==1 else .8)
            A.put(cv,hd,m3,dim); A.put(cv,lo,m2,dim)
        arm(far,.62,-12); leg(feet[1],.7,-6); leg(feet[0],1,4); A.put(cv,L['tor'],T); A.put(cv,L['over'],T) if name=='doulun' else None
        arm(near,1,0)
        if name=='patia': A.put(cv,L['over'],T)
        X,Y=at(nx,ny); A.put(cv,L['head'],M(nx,ny,lean*.35+head,hs*P.get('hx',1),hs,X,Y+P.get('sink',0))); arm(near,1,0) if top else None; return cv      # top：手舉到臉前面，要蓋在頭上
    return pose
def frames(name):
    two=name=='doulun'; F=lambda n,f:dict(near=n,far=f if two else (f[0],f[1],None))
    st=dict(feet=((-86,0),(78,0)),h=.86,lean=-5); o=[]
    for i in range(4): b=math.sin(i*math.pi/2); o.append(dict(st,h=.865+.012*b,**F((26+3*b,48,112+4*b),(-34+2*b,52,58-3*b)) if two else F((34+3*b,64,124+4*b),(8,70,0))))
    for i in range(12):                                  # 跑：身體前傾，刀拖在後面
        q=2*math.pi*i/12; f=lambda z:(-104*math.sin(z)-6,max(0,46*math.cos(z+.5))); o.append(dict(lean=-16,h=.88+.03*abs(math.sin(q)),feet=(f(q),f(q+math.pi)),**F((-26+14*math.sin(q),30,-62),(-44-14*math.sin(q),30,-70))))
    lung=dict(feet=((-128,0),(112,0)),h=.74)
    o+=[dict(lean=6,h=.9,feet=((-60,0),(76,0)),**F((158,34,238),(-20,40,30))),dict(lung,lean=-17,**F((92,6,84),(-50,24,-30))),dict(lung,lean=-20,**F((42,12,18),(-56,24,-40)))]   # 第一刀：由上往下
    if two: o+=[dict(lean=-6,h=.84,feet=((-104,0),(92,0)),near=(-40,30,-60),far=(20,60,-20)),dict(lung,lean=-13,near=(-54,26,-64),far=(98,4,96)),dict(lung,lean=-6,near=(-50,26,-60),far=(138,10,160))]   # 第二刀：另一手由下往上挑
    else: o+=[dict(lean=-4,h=.86,feet=((-96,0),(84,0)),near=(-46,96,96),far=(30,60,None)),dict(lung,lean=-18,near=(80,6,88),far=(-40,30,None)),dict(lung,lean=-14,near=(66,24,100),far=(-30,30,None))]   # 刺
    o+=[dict(lean=15,h=.88,feet=((-46,0),(92,0)),head=8,**F((40,50,40),(20,40,20))),                                    # 受傷
        dict(lean=-2,h=.80,feet=((-84,0),(84,0)),**F((64,64,176),(56,60,150)) if two else F((74,70,160),(60,70,0))),     # 防禦
        dict(lean=2,h=.93,feet=((-48,0),(56,0)),**F((62,88,186),(-20,30,30)) if two else F((-20,60,60),(74,66,0))),      # 特技：起手
        dict(lung,lean=-14,**F((100,8,96),(84,8,74)) if two else F((-40,40,20),(98,6,0))),                               # 特技：出手
        dict(lean=3,h=.97,feet=((-34,0),(44,0)),**F((14,20,-150),(-12,18,-10)) if two else F((70,48,158),(-24,64,0))),  # 勝利
        dict(lean=-26,h=.56,feet=((-74,0),(118,0)),head=-10,**F((34,14,30),(20,20,30)))]                                 # 倒下（單膝跪地撐著）
    return o
def main():
    for name,P in dict(doulun=DU,patia=PA,mil=MI,mil2=M2,mil3=M3,des=DE,bk=BK,kris=KR).items():
        if len(sys.argv)>1 and name not in sys.argv[1:]: continue
        ps=rig(name,P); fr=frames(name); R=-(-len(fr)//COLS); C=np.zeros((H*R,W*COLS,3)); Al=np.zeros((H*R,W*COLS))
        for i,f in enumerate(fr): r,c=divmod(i,COLS); C[r*H:(r+1)*H,c*W:(c+1)*W],Al[r*H:(r+1)*H,c*W:(c+1)*W]=shrink(ps(**f))
        out=finish(C,Al>.5,P.get('colors',250)); save(out,OUT+name+'_b.png'); print(name,out.shape,len(fr))
main()
