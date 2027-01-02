# 只產遊戲用的細圖（assets/hd/人.webp），好幾個程序同時畫，比 actors.py 快很多。
# 用法：uv run --no-project --with pillow --with numpy --with scipy python tools/art/hd.py 輸出資料夾/ 人… [+snap]（+snap：還沒正式打開的人也用俐落跑法試產）
import sys
argv=sys.argv[:]; sys.argv=['hd','-']; sys.path.insert(0,'tools/art')
import numpy as np
from PIL import Image
from concurrent.futures import ProcessPoolExecutor
import actors as A
BASE=[None]+[(k,i) for k in ('walk','run') for i in range(A.N)]; CUT=3
def person(n,snap): P=dict(A.PEOPLE[n]); P.update(snap=A.SNAP) if snap else None; return P
def frames(P): return [('stand',1)]+BASE[1:] if 'snap' in P and 'cross' in P else BASE
def job(q):                                              # 一個方向的其中幾格
    n,snap,r,part=q; P=person(n,snap); T=frames(P); a,m=A.load(P); fl=P.get('sideflip'); ps=A.side(P,a[:,::-1] if fl else a,m[:,::-1] if fl else m) if r%2 else A.front(P,a,m,'back' if r else 'front'); o=[]
    for c in range(part,len(T),CUT):
        cv=ps(T[c],r==3) if r%2 else ps(T[c])
        if T[c] is None: cv=A.stand(P,[cv]*4)[r]
        o.append((r,c,*A.shrink(cv.transpose(Image.FLIP_LEFT_RIGHT) if r==3 or r==2 and P.get('backflip') else cv,A.K//A.D)))
    return o
if __name__=='__main__':
    out=argv[1]; snap='+snap' in argv; who=[x for x in argv[2:] if x[0]!='+']; w,h=A.FW*A.D,A.FH*A.D; A.OUT=out
    with ProcessPoolExecutor(8) as ex:
        L={n:[ex.submit(job,(n,snap,r,k)) for r in range(4) for k in range(CUT)] for n in who}
        for n in who:
            P=person(n,snap); N_=len(frames(P)); C=np.zeros((h*4,w*N_,3),'float32'); M=np.zeros(C.shape[:2],'float32')
            for f in L[n]:
                for r,c,x,y in f.result(): C[r*h:(r+1)*h,c*w:(c+1)*w],M[r*h:(r+1)*h,c*w:(c+1)*w]=x,y
            hd=A.crisp(C,M); idle=hd[:,:w].copy(); b=len(BASE)
            for q in range(4): y=q*h+round((A.GY-(P['side']['foot']-P['side']['hip'][1]))/A.K*A.D); idle[q*h+A.D:y]=hd[q*h:y-A.D,:w]
            hd=np.concatenate([hd[:,:b*w],idle,hd[:,b*w:]],1); A.hdsave(A.pale(hd,152*A.D) if P['out']=='claire.png' else A.black(hd,152*A.D,74*A.D) if P['out']=='jel.png' else hd,P['out'][:-4]); print(n,hd.shape)
