# 每一格兩隻腳在哪裡、離地多高 → game/src/feet.js（腳底陰影用，見 shade.js）。不產圖，只用產圖時的走路公式算；站著和呼吸那兩格是另外畫的，從細圖量。
# 用法：uv run --no-project --with pillow --with numpy --with scipy python tools/art/feet.py
import sys, math, json
sys.argv=['feet','-']; sys.path.insert(0,'tools/art')
import numpy as np
from PIL import Image
import actors as A
from scipy import ndimage as ndi
WHO={k:A.PEOPLE[k] for k in ('doulun','patia','alus','claire','jis','ian','knight','mil','mil2','mil3','des','bk','kris','jel')}; K=A.K; out={}; made=[]
class Log(A.Gait):
    def __init__(g,*a): super().__init__(*a); made.append(g)
A.Gait=Log
def sole(g,t): q=g.leg(t); return g.la*A.cs(q[0])+g.lb*A.cs(q[1])+g.drop(q[2])      # 腳底最低的地方，離骨盆多遠
def foot(x,d,l): return [round(x,1),round(d,1),round(max(0,l),1)]                    # 離格子中間多遠（右＝正）、往鏡頭多遠（畫面上往下幾像素）、離地幾像素
def still(im,row):                                       # 站著：腳底最低那幾排，左右分成兩隻
    a=np.asarray(im)[row*304:(row+1)*304,:192,3]>128; b=np.where(a.any(1))[0][-1]; xs=np.where(a[b-7:b+1].any(0))[0]; w=np.split(xs,np.where(np.diff(xs)>3)[0]+1); w=sorted(sorted(w,key=len)[-2:],key=lambda q:q[0])
    if len(w)<2: m,h=(xs[0]+xs[-1])/2,(xs[-1]-xs[0])/2; w=[np.array([m-h*.18]),np.array([m+h*.18])] if row%2 else [xs[:len(xs)//2],xs[len(xs)//2:]]
    return [foot((q.mean()-95.5)/2,(np.where(a[:,int(q[0]):int(q[-1])+1].any(1))[0][-1]-(304-21))/2,0) for q in w]
for n,P in WHO.items():
    a,m=A.load(P); rows=[None]*4; im=Image.open(f'game/assets/hd/{n}.webp').convert('RGBA')
    for key in ('front','side','back'):
        made.clear(); fl=P.get('sideflip') and key=='side'; (A.side(P,a[:,::-1] if fl else a,m[:,::-1] if fl else m) if fl or key=='side' else A.front(P,a,m,key)); G={g.kind:g for g in made}; p=P[key]; R=[]
        for kind in ('walk','run'):
            g=G[kind]
            for i in range(A.N):
                t=i*8/A.N; two=[]
                for j,u in enumerate((t,t+4)):
                    q=g.leg(u); l=(g.at(g.h,t)-sole(g,u))/K; fx=(g.la*A.sn(q[0])+g.lb*A.sn(q[1])); two.append((j,fx,l))
                if key=='side': R.append([foot((p.get('cx',0)-fx-(g.f[0]-g.f[1])*.5+(-6 if j else 0))/K,0,l) for j,fx,l in two])
                else:
                    F=-1 if key=='back' else 1; ft=P.get('feet',(.52,.34))[kind=='run']; side=lambda i:i^(1 if key=='back' else 0); R.append([foot((p['hipx'][i]-p['mid'])*ft/K,.42*F*two[side(i)][1]/K,two[side(i)][2]) for i in (0,1)])
        if key=='back' and P.get('backflip'): R=[[[-q[0],*q[1:]] for q in r] for r in R]
        rows[dict(front=0,side=1,back=2)[key]]=R
    rows[3]=[[[-q[0],*q[1:]] for q in r] for r in rows[1]]
    out[n]=[[still(im,r)]+rows[r] for r in range(4)]
import battle as B
for n in WHO:
  if n not in ('jis','ian'): out[n+'_b']=[[foot(-f['feet'][0][0]*-1/K-1,0,f['feet'][0][1]/K),foot(f['feet'][1][0]/K-2,0,f['feet'][1][1]/K)] for f in B.frames(n)]
# 長袍兩人（robe.py）、白髮女子（lady.py）：走路公式跟主角不同，照那兩支程式的式子算；站著的位置從圖上量
def glide(t): q=t%1; return (1-2*q/.6,0) if q<.6 else (-math.cos((q-.6)/.4*math.pi),math.sin((q-.6)/.4*math.pi))      # 往前多少、抬多高
S1=A.SC/K
def strides(im,R,runs,lady):                             # R：朝左那一面的步幅、抬腳；回傳四列
    O=[]
    for r in range(3):
        b=still(im,r); mid=(b[0][0]+b[1][0])/2; row=[b]
        for run in range(1+runs):
            m=1.5 if run else 1
            for i in range(A.N):
                two=[]
                for j in (0,1):
                    go,up=glide(i/A.N+(.5 if (j==0)!=(lady and r!=1) else 0)); two.append(foot(mid-R[0]*m*go*S1,0,(R[1]+(8 if run else 0))*up*S1) if r==1 else foot(b[j][0],(7 if r==0 else -5 if lady else -4)*go*m*S1,(8 if lady else 9)*up*m*S1))
                row.append(two)
        if lady: row.append(b)
        O.append(row)
    return O+[[[[-q[0],*q[1:]] for q in c] for c in O[1]]]
import robe
for n in ('begg','fion'):
    im=Image.open(f'game/assets/hd/{n}.webp').convert('RGBA'); out[n]=strides(im,(30,8),1,False); b=out[n][1][0]; L=[]
    for f in robe.poses():
        m,t=f.get('t',('idle',0)); x=f.get('shift',0)/K
        if m=='run': g=[glide(t+h) for h in (.5,0)]; mid=(b[0][0]+b[1][0])/2; L.append([foot(x+mid-45*go*S1,0,16*up*S1) for go,up in g])
        else: L.append([foot(x+q[0],0,0) for q in b])
    out[n+'_b']=L
out['lady']=strides(Image.open('game/assets/hd/lady.webp').convert('RGBA'),(34,9),0,True)
flat=lambda v:[x for q in v for x in flat(q)] if isinstance(v,list) else [int(round(v*2))]
js='// tools/art/feet.py 產的，不要手改：每一格兩隻腳的（左右、往鏡頭、離地），單位是半個像素\nexport const FEET = {\n'+''.join(f"  {n}: {json.dumps(flat(v),separators=(',',':'))},\n" for n,v in out.items())+'};\n'
open('game/src/feet.js','w',encoding='utf8',newline='\n').write(js); print({k:len(flat(v)) for k,v in out.items()},len(js)); json.dump(out,open(sys.argv[2] if len(sys.argv)>2 else 'reference/sprint02/feet.json','w'))
