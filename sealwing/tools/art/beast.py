# 怪物的動作：原圖（一張站姿，有的多一兩張）拆成頭、手、腳、翅膀、尾巴，每個部位繞著關節轉，做出六組動作，每組 8 格
# 用法（在 sealwing/ 底下跑）：uv run --no-project --with pillow --with numpy --with scipy --with opencv-python-headless python tools/art/beast.py [名字…]
# 輸出 game/assets/foe/名字.webp：一格 176×128（圖是兩倍細，352×256）、一排 8 格；六排是 待命、走動、蓄力、出手、被打、倒下（順序跟 game/src/actor.js 的 Beast 一樣）。都面向右邊，腳底在格子最下面
# 單手拿武器的怪物（lefty.py 的 LEFT）多兩排：面向左邊的待命、走動，武器留在同一隻手
# 角度：正的＝順時針（面向右邊的怪物就是往前）。座標都是原圖的像素
import sys,os,math; sys.path.insert(0,os.path.dirname(__file__));
import numpy as np, cv2
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
from forest import cutout, plug, blobs, grab, trim, biggest
import actors as A
CW,CH,K,N=176,128,4,8; XT=64                               # XT：地面以下多畫幾像素（倒下、打滾時身體會先跑到地面下，畫完再整個往上推）
ROWS=('idle','walk','wind','strike','hurt','fall')
sn=math.sin; TA=2*math.pi
def poly(shape,p): m=np.zeros(shape,np.uint8); cv2.fillPoly(m,[np.array(p,np.int32)],1); return m>0
def disc(shape,c,r): y,x=np.ogrid[:shape[0],:shape[1]]; return (x-c[0])**2+(y-c[1])**2<=r*r
class Rig:
    # x：這個姿勢在原圖的左右範圍；cx：身體中間；gy：地面；unit：幾個像素是一個單位；parts：名字=(多邊形, 關節, 選項)
    # lk：前傾從腳慢慢彎到多高（身高的幾倍）。拿長劍的給 .5，手的高度以上整塊一起轉，劍才不會彎掉
    # 選項 r：關節附近多寬的範圍慢慢轉（尾巴、觸角給很大，整條就會彎）；z：-1 畫在身體後面；par：跟著哪個部位動；keep：身體在關節附近留多大一圈（轉開才不會有洞）；fill：部位後面的身體要補起來
    def __init__(s,f,x,cx,gy,unit,parts={},chop=0,flip=False,pre=None,low=.10,raw=None,lk=1.25):
        a,m=raw() if raw else cutout(f)
        if pre: a,m=pre(a,m)
        if not raw:
            bg=np.median(np.concatenate([a[:8].reshape(-1,3),a[-8:].reshape(-1,3)]),0); m&=np.abs(a-bg).sum(2)>64; m=plug(m,120); B=[b for b in blobs(m) if b[3]-b[1]>60 and x[0]<=(b[0]+b[2])/2<=x[1]]; b=(min(q[0] for q in B),min(q[1] for q in B),max(q[2] for q in B),max(q[3] for q in B)-chop); m,_=grab(a,m,b,low,7)
        s.whole=(a.astype(np.float32),m); s.a=a.astype(np.float32); s.m=m; s.cx,s.gy,s.u,s.flip=cx,gy,unit/80/K,flip; s.lk=lk; s.P={}; sh=m.shape; left=m.copy(); body=m.copy(); s.im={}
        for n,(p,j,o) in parts.items():
            q=left&poly(sh,p); left&=~q; o=dict(dict(r=16,z=1,par=None,keep=14,fill=False),**o); s.P[n]=(j,o); al=q|(m&poly(sh,p)&disc(sh,j,o['keep'])); s.im[n]=s.pre(s.a,al)
        whole=left.copy()                                    # join：fill 那塊當作是連著的，不然被刀切開的腿、腰布會被當成碎片
        for p,j,o in parts.values(): whole|=poly(sh,o['fill'])&m if o.get('join') else False
        l,k=ndi.label(whole); left=left&(l==1+np.argmax(ndi.sum(whole,l,range(1,k+1)))) if k>1 and parts else left      # 部位的框沒圈到的碎片不要留在身體上
        body=left.copy(); img=s.a.copy()
        for n,(p,j,o) in parts.items():
            o=s.P[n][1]; kd=m&poly(sh,p)&disc(sh,j,o['keep'])
            if o['par'] in (None,'body'): body|=kd
            else: q=s.im[o['par']]; g=kd&(q[...,3]==0); q[g,:3]=s.a[g]; q[g,3]=255      # 接在別的部位上（前臂接上臂）：關節那一圈留在上臂
            if o['fill']:
                if o.get('flat'): hole=poly(sh,o['fill'])&m; img[hole]=o['flat']; body|=hole; continue
                hole=poly(sh,o['fill'] if o['fill'] is not True else p)&m; ys,xs=np.where(hole); y0,y1,x0,x1=max(0,ys.min()-30),ys.max()+30,max(0,xs.min()-30),xs.max()+30; k=(hole|~m)[y0:y1,x0:x1]; near=cv2.inpaint(img[y0:y1,x0:x1].clip(0,255).astype(np.uint8),cv2.dilate(k.astype(np.uint8),np.ones((5,5))),9,cv2.INPAINT_TELEA); q=img[y0:y1,x0:x1]; q[hole[y0:y1,x0:x1]]=near[hole[y0:y1,x0:x1]]; body|=hole
        s.im['body']=s.pre(img,body); s.top=np.where(m.any(1))[0].min(); Y,X=np.mgrid[0:(CH+XT)*K,0:CW*K].astype(np.float32); s.X=cx+(X+.5-CW*K/2)*s.u; s.Y=gy+(Y+.5-CH*K)*s.u
    def pre(s,a,m): return np.dstack([a*m[...,None],m*255.]).astype(np.float32)
    def rot(s,x,y,j,t,r=0,sx=1,sy=1):                    # 反過來算：畫面上這一點是從原圖哪一點來的
        dx,dy=x-j[0],y-j[1]; k=1. if not r else np.clip(np.hypot(dx,dy)/r,0,1); k=k*k*(3-2*k) if r and r<60 else k; q=np.radians(t)*k; c,z=np.cos(q),np.sin(q); return j[0]+(dx*c+dy*z)/sx,j[1]+(-dx*z+dy*c)/sy
    def draw(s,q):
        x,y=s.X,s.Y; H=s.gy-s.top; x=x-q.get('dx',0); y=y-q.get('dy',0)
        if q.get('rot'): x,y=s.rot(x,y,q.get('rp',(s.cx,s.gy)),q['rot'])
        if q.get('lean'): x,y=s.rot(x,y,(s.cx,s.gy),q['lean'],H*s.lk)
        sx,sy=q.get('sx',1),q.get('sy',1); x=s.cx+(x-s.cx)/sx; y=s.gy-(s.gy-y)/sy
        if q.get('wave'): am,wl,ph=q['wave']; y=s.gy-(s.gy-y)/(1+am*np.sin(TA*((x-s.cx)/wl-ph)))
        out=np.zeros(((CH+XT)*K,CW*K,4),np.float32); order=[n for n,(j,o) in s.P.items() if o['z']<0]+['body']+[n for n,(j,o) in s.P.items() if o['z']>0]
        for n in order:
            ch=[]; k=n
            while k and k!='body': ch.append(k); k=s.P[k][1]['par']
            u,v=x,y
            for k in reversed(ch):
                t=q.get(k,0); t=t if isinstance(t,tuple) else (t,1,1); j,o=s.P[k]
                if t!=(0,1,1): u,v=s.rot(u,v,j,t[0],t[3] if len(t)>3 else o['r'],t[1],t[2])      # 第四個數字：這個姿勢自己的 r
            L=cv2.remap(s.im[n],np.float32(u),np.float32(v),cv2.INTER_LINEAR,borderValue=(0,0,0,0)); out=L+out*(1-L[...,3:]/255); bm=L[...,3]>120 if n=='body' else (bm if n!=order[0] else None)
        r=np.where((bm if q.get('bg') else out[...,3]>120).sum(1)>K)[0]; lo=r.max()-(CH*K-1) if len(r) else 0; g=q.get('gnd')      # gnd：躺下的，最低的一點貼到地面（1 以上＝再彈起來幾像素）；其他的只有踩到地面下才往上推。bg：只看身體，尾巴可以在地面下
        out=np.roll(out,-lo-int((g-1)*K) if g else -lo if lo>2*K else 0,0)[:CH*K]
        return out[:,::-1] if s.flip else out
def mix(a,b,t):                                          # 兩個姿勢中間
    o={}
    for k in {**a,**b}:
        u,v=a.get(k),b.get(k); d=1 if k in('sx','sy') else 0
        if k in('rp','gnd','rig','wave','bg'): o[k]=(v if t>=.5 else u) if u is not None and v is not None else (u if v is None else v); continue
        if isinstance(u,tuple) or isinstance(v,tuple): f=lambda z:z if isinstance(z,tuple) else (z or 0,1,1); o[k]=tuple(p+(w-p)*t for p,w in zip(f(u),f(v)))
        else: u,v=d if u is None else u,d if v is None else v; o[k]=u+(v-u)*t
    return o
def clips(B):                                            # B：idle(t)、walk(t)、W 蓄力、X 出手（W、X 都可以直接給一串 8 個）、H 被打、F 倒地、FM 倒到一半
    idle,walk=B['idle'],B['walk']; Z=idle(0); W,X,H,F=B['W'],B['X'],B['H'],B['F']; o=[[idle(i/N) for i in range(N)],[walk(i/N) for i in range(N)]]
    e=(.18,.5,.82,1,1.06,1,1.06,1); o.append(W if isinstance(W,list) else [mix(Z,W,k) for k in e])
    if isinstance(X,list): o.append(X)
    else: o.append([mix(W,X,.55),mix(Z,X,1.1),X,mix(Z,X,.96),mix(Z,X,.8),mix(Z,X,.5),mix(Z,X,.22),mix(Z,X,.06)])
    o.append([mix(Z,H,k) for k in (.7,1.1,.95,.75,.5,.28,.12,0)]); M=B.get('FM') or mix(H,F,.45); o.append([mix(Z,H,1),mix(H,M,.6),M,mix(M,F,.55),{**F,'gnd':1+B.get('bounce',10)*.5},F,F,F]); return o
D=2                                                      # 遊戲用的圖比座標細幾倍（assets/foe/）
OUT=os.environ.get('OUT','game/assets/')
def build(n):
    from beasts import BEASTS; B=BEASTS[n](); R=B['rig']; R=R if isinstance(R,dict) else {'a':R}; fr=[R[q.get('rig','a')].draw(q) for row in clips(B) for q in row]; w,h,k=CW*D,CH*D,K//D
    C=np.zeros((h*6,w*N,3)); S=np.zeros((h*6,w*N)); bad=[]
    for i,f in enumerate(fr):
        r,c=divmod(i,N); g=f.reshape(h,k,w,k,4).mean((1,3)); a=g[...,3]/255; at=np.s_[r*h:r*h+h,c*w:c*w+w]; C[at]=g[...,:3]/np.maximum(a,1e-3)[...,None]*np.array(B.get('gain',(1,1,1))); S[at]=a; e=a>.5; bad+=[f'{ROWS[r]}{c}'] if e[:,0].any() or e[:,-1].any() or e[0].any() else []
    al=S>.5; C=C.clip(0,255); C,al=B['post'](C,al) if B.get('post') else (C,al); C,al=seal(C.clip(0,255),al); save(n,C,al,S); print(n,'碰到邊的格：',bad,os.path.getsize(f'{OUT}foe/{n}.webp')//1024,'KB',flush=True)
def soft(al,S): S=np.where(al,np.maximum(S,.6),np.where(ndi.binary_dilation(al),np.minimum(S,.5),0)); return np.where(ndi.binary_erosion(al,iterations=2),1,S)      # al：哪裡是身體；S：邊緣半透明的程度
def save(n,C,al,S): lf=__import__('lefty'); o=A.crisp(C,soft(al,S),.35); A.foe(OUT,np.vstack([o,lf.rows(n)]) if n in lf.LEFT else o,n)
def seal(C,al):                                          # 最後檢查：身體裡面透光的小洞補起來、飄在旁邊的零星點去掉
    l,k=ndi.label(~al); z=np.bincount(l.ravel()); h=~al&(z[l]<=60); i=ndi.distance_transform_edt(~al,return_distances=False,return_indices=True); C=np.where(h[...,None],C[i[0],i[1]],C); al=al|h; l,k=ndi.label(al,np.ones((3,3))); z=np.bincount(l.ravel()); return C,al&(z[l]>12)
def halo(C,al):                                          # 粉紅底留下的邊
    r,g,b=C[...,0],C[...,1],C[...,2]; return C,al&~((b>g+16)&(r>g+50))
def tidy(C,al): C,al=halo(C,al); l,k=ndi.label(al,np.ones((3,3))); z=np.bincount(l.ravel()); return C,al&(z[l]>36)      # 再去掉零星的點
def bug(cx,gy,top): c=(cx,(gy+top)/2); return dict(F=dict(rot=180,rp=c,gnd=True),FM=dict(rot=100,rp=c,dy=-60))      # 蟲子死掉：翻過來肚子朝天

if __name__=='__main__':
    from multiprocessing import Pool; from beasts import BEASTS
    L=sys.argv[1:] or list(BEASTS)
    with Pool(min(int(os.environ.get("JOBS",12)),len(L))) as p: p.map(build,L,1)
