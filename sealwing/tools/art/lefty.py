# 單手拿武器的怪物面向左邊的樣子：武器留在右手，不是把面向右邊的圖翻過來（翻過來武器會換手）
# 不用單獨跑，beast.py 做到 LEFT 裡的怪物時會自己接上
# 做法：在原圖上把武器搬到另一隻手（這時候還是面向右邊、左手拿），照 beast.py 做出待命、走動兩排，再整張翻面＝面向左邊、右手拿
import numpy as np, cv2
import beast as E, actors as A
from beast import Rig, poly, halo, tidy, N, CW, CH, K, D
from beasts import s_
def lift(a,m,p,tone=1): q=poly(m.shape,p)&m; return np.dstack([a*q[...,None]*tone,q*255.]).astype(np.float32)      # 剪下一塊
def put(L,src,dst,t=0,flip=False,k=1):                    # 剪下來的一塊：src 這一點搬到 dst，轉 t 度（正的＝順時針）、flip 左右翻
    c,s=np.cos(np.radians(t))*k,np.sin(np.radians(t))*k; f=-1 if flip else 1; M=np.float32([[c*f,-s,0],[s*f,c,0]]); M[:,2]=np.array(dst)-M[:,:2]@np.array(src,float); return cv2.warpAffine(L,M,(L.shape[1],L.shape[0]),flags=cv2.INTER_LINEAR)
def over(*Ls):                                           # 後面的疊在上面
    o=np.zeros_like(Ls[0])
    for L in Ls: o=L+o*(1-L[...,3:]/255)
    al=o[...,3]; return o[...,:3]/np.maximum(al/255,1e-3)[...,None],al>128
def cut(L,p): L=L.copy(); L[poly(L.shape[:2],p)]=0; return L
def clean(f,x,cx,GY,U,pre=None): R=Rig(f,x,cx,GY,U,pre=pre); return R.a,R.m
def mblade():
    G=540; a,m=clean('mblade_9591.png',(80,318),220,G,352); full=lift(a,m,[(0,0),(360,0),(360,576),(0,576)])
    sw=[(80,552),(84,500),(122,392),(116,364),(133,345),(156,345),(160,320),(180,316),(182,342),(168,366),(182,388),(160,400),(112,552)]; hn=[(281,346),(312,338),(314,392),(283,384)]
    S,H=lift(a,m,sw),lift(a,m,hn); b=cut(cut(full,sw),hn); el=[(258,270),(276,264),(283,288),(279,298),(262,296)]; dark=np.zeros_like(full); dark[poly(m.shape,el)]=(44,28,40,255); raw=over(dark,b,put(H,(291,344),(149,343),0,True),put(S,(150,346),(292,339),0,True))
    R=Rig(None,None,220,G,352,raw=lambda:raw,lk=.6,flip=True,parts=dict(
        oa=([(256,186),(284,204),(286,236),(280,268),(302,318),(330,352),(334,390),(364,500),(364,556),(322,556),(276,400),(262,384),(264,342),(262,294),(262,236)],(270,214),dict(r=18,keep=20)), sa=([(116,392),(124,262),(140,232),(138,210),(170,176),(194,182),(199,214),(176,236),(168,262),(166,300),(176,345),(172,392)],(182,214),dict(r=20,keep=24)),
        ln=([(186,326),(226,350),(208,420),(192,470),(182,552),(146,552),(152,460),(176,380)],(202,338),dict(r=22,keep=28)), lf=([(234,356),(268,334),(288,410),(278,500),(316,538),(316,552),(248,552),(240,460),(244,410)],(254,350),dict(r=20,z=-1,keep=26))))
    return dict(rig=R,raw=raw,box=(60,90,380,560),post=halo,idle=lambda t:dict(sy=1+.01*s_(t),oa=2.5*s_(t,1,.1),sa=-2*s_(t)),walk=lambda t:dict(ln=12*s_(t),lf=-12*s_(t),sa=-8*s_(t),oa=5*s_(t),dy=-6*abs(s_(t,1,.25)),lean=3))
def mrat():                                              # 近的手空著垂在身邊，遠的手伸在前面拿短劍。身體用舉劍那個姿勢（沒有被手臂擋住）來補
    from beasts import BEASTS; U=390; GY=486; B0=BEASTS['mrat']()['rig']; a,m=B0['a'].whole; H,W=m.shape; al=[(0,0),(W,0),(W,H),(0,H)]
    gone=[(184,300),(178,262),(188,238),(214,236),(228,246),(248,256),(262,262),(264,290),(276,296),(284,274),(302,274),(330,296),(425,235),(425,300),(330,366),(300,376),(276,386),(252,386),(252,364),(228,350),(204,326)]
    back=cut(put(lift(*B0['b'].whole,al),(570,486),(204,486)),[(0,0),(W,0),(W,244),(214,244),(214,262),(188,262),(188,H),(0,H)]); back=cut(back,[(0,390),(W,390),(W,H),(0,H)]); body=over(back,cut(lift(a,m,al),gone))
    near=lift(a,m,[(188,240),(200,235),(212,239),(222,250),(228,262),(232,280),(240,291),(262,316),(284,330),(300,329),(310,342),(310,358),(298,368),(278,362),(262,353),(232,341),(218,332),(203,318),(189,300),(180,280),(178,262)])
    far=lift(*B0['c'].whole,[(1046,264),(1075,262),(1090,270),(1112,268),(1130,268),(1140,276),(1144,292),(1138,303),(1108,299),(1046,303)],.84); blade=lift(a,m,[(284,316),(300,312),(312,322),(408,262),(418,264),(408,296),(336,346),(332,364),(316,360)])
    R=Rig(None,None,215,GY,U,raw=lambda:body,lk=.6,flip=True,parts=dict(
        tail=([(26,335),(62,335),(66,370),(100,388),(135,383),(142,408),(80,422),(26,392)],(140,394),dict(r=130,z=-1,keep=14)), head=([(238,156),(308,156),(388,215),(388,270),(300,264),(284,242),(250,226),(238,200)],(264,236),dict(r=16,keep=30)),
        ln=([(96,492),(96,455),(108,420),(135,405),(140,385),(200,375),(200,420),(182,447),(134,452),(152,475),(152,492)],(166,390),dict(r=0,z=-1,keep=22)), lf=([(256,482),(262,425),(254,395),(262,362),(290,362),(320,400),(314,432),(300,455),(332,468),(332,482)],(276,376),dict(r=0,z=-1,keep=22))))
    far=put(far,(1046,283),(266,300),10); blade=put(blade,(306,340),(360,314)); hand=lambda L:np.dstack([L[0]*L[1][...,None],L[1]*255.]).astype(np.float32); L=hand(over(far,blade)); R.P['far']=((262,290),dict(r=0,z=-1,par=None)); R.im['far']=L
    near=put(near,(205,262),(205,262),30); R.P['near']=((205,262),dict(r=0,z=1,par=None)); R.im['near']=near
    return dict(rig=R,raw=over(L,hand(body),near),box=(20,140,480,500),post=tidy,idle=lambda t:dict(sy=1+.018*s_(t),head=2.5*s_(t,1,.1),tail=8*s_(t),far=2*s_(t,1,.1),near=-2*s_(t)),walk=lambda t:dict(ln=17*s_(t),lf=-17*s_(t),dy=-9*abs(s_(t,1,.25)),head=2*s_(t,2),tail=11*s_(t),lean=3,near=-11*s_(t),far=3*s_(t)))
LEFT={f.__name__:f for f in (mblade,mrat)}

def rows(n):                                             # beast.py 接在原本六排的下面：第 7 排待命、第 8 排走動
    B=LEFT[n](); w,h,k=CW*D,CH*D,K//D; C=np.zeros((h*2,w*N,3)); S=np.zeros((h*2,w*N)); bad=[]
    for r,f in enumerate((B['idle'],B['walk'])):
        for c in range(N):
            g=B['rig'].draw(f(c/N)).reshape(h,k,w,k,4).mean((1,3)); a=g[...,3]/255; at=np.s_[r*h:r*h+h,c*w:c*w+w]; C[at]=g[...,:3]/np.maximum(a,1e-3)[...,None]; S[at]=a; e=a>.5; bad+=[(r,c)] if e[:,0].any() or e[:,-1].any() or e[0].any() else []
    C,al=E.seal(*B['post'](C.clip(0,255),S>.5)); print(n,'面向左邊、碰到邊的格：',bad); return A.crisp(C,E.soft(al,S),.35)
