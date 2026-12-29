# 頭像的眨眼、講話：在定好的 170×196 點陣圖上改。eyes=[(左,上,右,下)…] 整顆眼睛（含睫毛）；mouth=(中心x,中心y,寬,高)
import numpy as np
from PIL import Image
def load(p):return np.array(Image.open(p).convert('RGBA'))
def save(a,p):Image.fromarray(a.astype(np.uint8)).save(p)
def hx(s):return [int(s[i:i+2],16) for i in(1,3,5)]
def fill(a,box,mask=None,skin=None):
    # 用左右兩邊的皮膚色補平
    x0,y0,x1,y1=box
    for y in range(y0,y1+1):
        for x in range(x0,x1+1):
            if mask is not None and not mask(x,y):continue
            a[y,x,:3]=skin;a[y,x,3]=255
def skin_at(a,box):
    x0,y0,x1,y1=box;p=a[y0:y1+1,x0:x1+1].reshape(-1,4);p=p[p[:,3]>0][:,:3];u,c=np.unique(p,axis=0,return_counts=True)
    ok=(u[:,0]>150)&(u[:,0]>u[:,2]+20)&(u.max(1)<252);u,c=u[ok],c[ok];return u[c.argmax()]
def blink(a,eyes,skin=None,dark='#2a1016',curve=3.2,lash=True,happy=False):
    a=a.copy()
    for (x0,y0,x1,y1) in eyes:
        s=skin if skin is not None else skin_at(a,(x0,y1+1,x1,y1+5));cx,cy=(x0+x1)/2,(y0+y1)/2;rx,ry=(x1-x0)/2+.6,(y1-y0)/2+.6
        fill(a,(x0,y0,x1,y1),lambda x,y:abs((x-cx)/rx)**2.6+abs((y-cy)/ry)**2.6<=1.0,s)
        d=hx(dark);yy=y0+(y1-y0)*.62;W=(x1-x0)/2-1
        sh=(np.array(s)*.86).astype(int)
        for x in range(int(round(cx-W)),int(round(cx+W))+1):
            t=(x-cx)/W;y=yy+(1-t*t)*curve*(-1 if happy else 1)-(0 if happy else curve*.5)
            Y=int(round(y));a[Y,x,:3]=d;a[Y+(1 if abs(t)<.8 else 0),x,:3]=d
            if abs(t)<.7:a[Y-2,x,:3]=sh
        if lash:
            for sgn in(-1,1):
                xx=int(round(cx+sgn*W));Y=int(round(yy-curve*.5))
                a[Y,xx,:3]=d
                if (sgn<0)==(cx<85):a[Y,xx+sgn,:3]=d;a[Y-1,xx+sgn*2,:3]=d
    return a
def talk(a,m,skin=None,clear=None,line='#5a1a20',inn='#8e2a32',ton='#e2706a'):
    a=a.copy();cx,cy,w,h=m
    if clear:fill(a,clear,None,skin if skin is not None else skin_at(a,(clear[0],clear[3]+1,clear[2],clear[3]+4)))
    rx,ry=w/2,h/2
    for y in range(int(cy-ry)-1,int(cy+ry)+2):
        for x in range(int(cx-rx)-1,int(cx+rx)+2):
            v=(y-(cy-ry))/(2*ry);k=1-.10*(1-v)  # 上緣平、下緣圓
            q=((x-cx)/rx)**2+(((y-cy)/ry) if y>cy else ((y-cy)/ry)*.8)**2
            if q<=1:
                q2=((x-cx)/(rx-1.4))**2+((y-cy)/(ry-1.4))**2
                a[y,x,:3]=hx(line) if q2>1 else (hx(ton) if y>cy+ry*.28 else hx(inn));a[y,x,3]=255
    return a
