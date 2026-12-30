# 阿路思背對鏡頭拔劍、舉劍、劈下去（劈牆那一幕）：把背面圖的手臂拆開重擺，劍用畫的；跟走路圖同一張底圖，換過去才不會跳
# 用法（在 sealwing/ 底下跑）：uv run --no-project --with pillow --with numpy --with scipy python tools/art/slash.py → game/assets/alus_slash.png（一格 144×152：0 握劍、1 舉高、2 劈下）
import sys; sys.path.insert(0,'tools/art')
import numpy as np
from PIL import Image, ImageDraw
import actors as A
W,H=144,152; K=A.K; A.CW=W*K; CX=1008; SC=A.SC; INK=(38,32,46)
P=lambda x,y,mid=CX:np.array((W*K/2+(x-mid)*SC, A.GY+(y-685)*SC))                   # 底圖座標 → 大張畫布
def sword(cv,hand,deg,L=196,dim=1):                                         # deg：劍尖朝哪（0＝右、90＝上）
    import math; c,s=math.cos(math.radians(deg)),-math.sin(math.radians(deg)); X,Y=hand; q=lambda u,v:tuple(P(X+c*u-s*v,Y+s*u+c*v)); d=ImageDraw.Draw(cv); k=lambda *t:tuple(int(z*dim) for z in t)
    d.line([q(-26,0),q(16,0)],fill=INK,width=20); d.line([q(-24,0),q(16,0)],fill=k(112,66,38),width=12); d.ellipse([q(-28,0)[0]-9,q(-28,0)[1]-9,q(-28,0)[0]+9,q(-28,0)[1]+9],fill=k(230,190,92),outline=INK,width=3)
    b=[q(18,-9),q(L-24,-8),q(L,0),q(L-24,8),q(18,9)]; d.polygon(b,fill=k(222,230,244)); d.polygon([q(18,0),q(L,0),q(L-24,8),q(18,9)],fill=k(150,164,192)); d.line([q(22,-3),q(L-30,-3)],fill=k(255,255,255),width=5); d.line(b+[b[0]],fill=INK,width=5,joint='curve')
    g=[q(12,-27),q(22,-27),q(22,27),q(12,27)]; d.polygon(g,fill=k(236,196,98)); d.line(g+[g[0]],fill=INK,width=5,joint='curve')
def main():
    a,m=A.load(A.AL); sh=m.shape; m=m&A.rect(sh,int(862*SC),0,int(1155*SC),sh[0]); s=lambda *q:np.array([z*SC for z in q]); B=A.AL['back']
    arms=[m&A.poly(sh,q) for q in B['arms']]; head=m&A.poly(sh,B['head'])&~arms[0]&~arms[1]; body=m&~arms[0]&~arms[1]&~head; yy,xx=np.mgrid[0:sh[0],0:sh[1]]
    f=a.copy(); legs=body&(yy>=524*SC); up=body&~legs; U=[s(925,302),s(1091,302)]; E=[s(908,418),s(1108,418)]; H_=[s(896,512),s(1120,512)]
    upper=[A.layer(f,q&(yy<430*SC)) for q in arms]; fore=[A.layer(f,q&(yy>=408*SC)) for q in arms]; lg,tb,hd=A.layer(f,legs),A.layer(f,up),A.layer(f,head)
    def cell(lean,left,right,deg,front,sw_first,hdeg=0,step=0):             # left、right：(手肘, 手)；front：右手在身體前面（從背後看會被身體擋住）；step：兩腳往外站開多少
        import math
        cv=Image.new('RGBA',(W*K,H*K)); hx,hy=1008,500; c,sn=math.cos(math.radians(lean)),math.sin(math.radians(lean)); T=lambda x,y:(hx+(x-hx)*c-(y-hy)*sn, hy+(x-hx)*sn+(y-hy)*c)
        def limb(i,el,ha,dim=1): S=T(925 if i==0 else 1091,302); A.bone(cv,fore[i],E[i],H_[i],P(*el),P(*ha),1/1,dim); A.bone(cv,upper[i],U[i],E[i],P(*S),P(*el),1/1,dim)
        if front: sword(cv,right[1],deg); limb(1,*right,dim=.9)
        for sx,cut in ((-1,xx<CX*SC),(1,xx>=CX*SC)): l=np.asarray(lg).copy(); l[~cut]=0; A.put(cv,Image.fromarray(l),A.M(*s(CX,524),-sx*step,1,1,*P(CX,524)))
        A.put(cv,tb,A.M(*s(hx,hy),lean,1,1,*P(hx,hy))); limb(0,*left)
        if not front: sword(cv,right[1],deg); limb(1,*right)
        n=T(1008,276); A.put(cv,hd,A.M(*s(1008,276),lean+hdeg,1,1,*P(*n))); return cv
    F=[cell(2,((888,408),(880,500)),((1128,404),(1150,488)),58,0,0,0,2),                                # 握著劍，劍尖斜斜朝上
       cell(6,((852,360),(790,400)),((1158,214),(1136,120)),104,0,0,3,4),                              # 舉過頭頂，左手張開保持平衡
       cell(-9,((802,378),(744,306)),((1000,420),(884,468)),216,1,0,-3,6)]                             # 劈到左下，右手橫過身體前面
    o=np.zeros((H,W*3,3)); al=np.zeros((H,W*3),bool)
    for i,c in enumerate(F):
        q=np.asarray(c).astype('float32'); z=q[...,3]/255; b=lambda v:v.reshape(H,K,W,K).mean((1,3)); t=b(z); o[:,i*W:(i+1)*W]=np.stack([b(q[...,k]*z) for k in range(3)],2)/np.maximum(t,1e-3)[...,None]; al[:,i*W:(i+1)*W]=t>.5
    A.save(A.finish(o,al,130),'game/assets/alus_slash.png')
main()
