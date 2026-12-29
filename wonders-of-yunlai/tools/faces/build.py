# 把這個資料夾的頭像 png（名字.png 平常、名字_b.png 閉眼、名字_t.png 張嘴，170×196）打包成 game/src/facepics.js
# 閉眼和張嘴只存不一樣的那一塊。跑法：uv run -q --no-project --with pillow --with numpy --with scipy python tools/faces/build.py
import glob,os,io,base64,json
import numpy as np
from scipy import ndimage
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__));OUT=os.path.join(D,'..','..','game','src','facepics.js')
def enc(a):
    # 顏色不多，存成有色盤的 png（透明佔一格），檔案小很多
    h,w,_=a.shape;p=a.reshape(-1,4).copy();p[p[:,3]<128]=0;p[p[:,3]>=128,3]=255;u,i=np.unique(p,axis=0,return_inverse=True);assert len(u)<=256,len(u)
    im=Image.fromarray(i.reshape(h,w).astype(np.uint8),'P');im.putpalette(u[:,:3].astype(np.uint8).tobytes());b=io.BytesIO();im.save(b,'PNG',optimize=True,transparency=bytes(u[:,3].astype(np.uint8)));return base64.b64encode(b.getvalue()).decode()
L=lambda p:np.array(Image.open(p).convert('RGBA'))
# 遊戲裡頭的上半部可以超出框、下半部（147 以下）會被框切掉。拿在框邊的東西如果上下都有，就整塊沿著框切齊，才不會缺一角
def edge(a):
    m=np.zeros(a.shape[:2],bool)
    for xs in(slice(0,17),slice(153,170)):
        o=a[:,xs,3]>0;lab,n=ndimage.label(o,np.ones((3,3)))
        for i in range(1,n+1):
            k=lab==i
            if k[146].any() and k[149:].any():m[:,xs]|=k
    return m
o=[];ks=sorted(os.path.basename(p)[:-4] for p in glob.glob(D+'/*.png') if not p.endswith(('_b.png','_t.png')))
ks.sort(key=lambda k:(not k.startswith('hero'),k))
for k in ks:
    a=L(f'{D}/{k}.png');assert a.shape==(196,170,4),k;cut=edge(a);a[cut]=0;q={'a':enc(a)}
    for s in 'bt':
        f=f'{D}/{k}_{s}.png'
        if not os.path.exists(f):continue
        b=L(f);b[cut]=0;ys,xs=np.nonzero((a!=b).any(2));assert len(ys),k+s;y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1;q[s]=[int(x0),int(y0),enc(b[y0:y1,x0:x1])]
    o.append(f'  {k}: '+json.dumps(q).replace('"a"','a').replace('"b"','b',1).replace('"t"','t',1))
open(OUT,'w',encoding='utf8',newline='\n').write("'use strict';\n// 對話頭像的圖（tools/faces/build.py 從 tools/faces/*.png 打包出來的，不要直接改這個檔）\nG.FACEPICS = {\n"+',\n'.join(o)+'\n};\n')
print(len(ks),'張',os.path.getsize(OUT)//1024,'KB')
