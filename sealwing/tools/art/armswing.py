# 側面的手怎麼甩：整隻手沿著一條彎線擺，肩膀不動、往下慢慢轉出去，往前時手肘再彎一點。folk.py、robe.py、lady.py 共用
import numpy as np
from scipy import ndimage as ndi
from scipy.spatial import cKDTree
SWING=dict(arm=(.37,.34,.44), sleeve=(.29,.27,.20), wide=(.21,.21,.09))      # 往前、往後最多轉多少（弧度）、往前時手肘多彎：一般的手、裙裝的長袖、寬袖長袍
def ease(c): return c*(1.55-.55*c*c)                     # 兩頭停久一點、中間快，跟主角一樣（actors.py 的 swing）
def pose(g,kind): f,b,e=SWING[kind]; return f*max(-g,0)-b*max(g,0),e*max(-g,0)**1.3+.05      # g：1＝最後面、-1＝最前面 → 肩膀、手肘的角度
def bend(sx,sy,ax,y0,y1,elbow,th,el,k=1):               # 畫面上的點 → 伸直的那隻手上的點。ax：手的中線；y0～y1：肩膀到指尖；elbow：手肘多高（朝左是往前）
    L=y1-y0; s=np.arange(0,L+30*k,1.5); u=lambda z:np.clip(z,0,1)**2*(3-2*np.clip(z,0,1)); e=max(elbow-y0,.2*L); t=th*u(s/min(50*k,.35*L))+el*u((s-e+24*k)/(48*k)); dx,dy=-np.sin(t)*1.5,np.cos(t)*1.5; cx=ax+np.r_[0,np.cumsum(dx)[:-1]]; cy=y0+np.r_[0,np.cumsum(dy)[:-1]]
    qx,qy=sx.copy(),sy.copy(); z=(sy>y0)&(sy<y1+40*k)&(np.abs(sx-ax)<L+70*k); i=cKDTree(np.c_[cx,cy]).query(np.c_[sx[z],sy[z]])[1]; px,py=sx[z]-cx[i],sy[z]-cy[i]; c,n=np.cos(t[i]),np.sin(t[i]); qx[z]=ax+px*c+py*n; qy[z]=y0+s[i]-px*n+py*c; qy[~z&(sy>y0)]=1e5; return qx,qy
def under(a,hole,src):                                   # 手底下的衣服：拿最近的衣服顏色（src：可以拿的地方），再抹掉細碎的條紋
    ys,xs=np.where(hole); u=np.s_[max(0,ys.min()-30):ys.max()+31,xs.min()-40:xs.max()+41]; i=ndi.distance_transform_edt(~src[u],sampling=(2.6,1),return_distances=False,return_indices=True); z=a[u][i[0],i[1]]; z=np.stack([ndi.median_filter(z[...,k],size=(19,9),mode='nearest') for k in range(3)],2); o=a.copy(); o[u]=np.where(hole[u][...,None],z,o[u]); return o
