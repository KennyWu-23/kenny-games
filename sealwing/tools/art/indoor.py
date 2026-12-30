# 皇宮書房的貼圖和擺設：本機繪圖模型的原圖（ai-draw/sw/job21.py 畫的）→ 遊戲用的小張像素圖（game/assets）。零件用 props.py 的
# 用法：uv run --no-project --with pillow --with numpy --with scipy python tools/art/indoor.py
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
from props import *
PX=60                                                                    # 擺設一個單位幾個像素
TEX=dict(marble=('pmarble_6201',(1,1,1),1.0),plaster=('pplaster_6211',(1,1,1),.8),green=('pgreen_6221',(1,1,1),1.0),wood=('pwood_6231',(1,1,1),.9))
ONE=dict(banner=('pbanner_6252',2.75,36),vase=('pvase_6262',1.95,36))      # 名字：原圖、多高（單位）、幾色
STUFF='pstuff_6271'; SMALL=dict(books=(.17,.27,.42),openbook=(.5,.27,.30),quill=(.83,.27,.44),scroll=(.5,.75,.24),globe=(.83,.75,1.25))      # 大概在圖上哪裡、多高
def alone(m,b): q=np.zeros_like(m); q[b[1]:b[3],b[0]:b[2]]=m[b[1]:b[3],b[0]:b[2]]; return q
def main():
    for k,(f,g,c) in TEX.items(): tex(f+'.png',k+'.png',256,40,g,c)
    im=Image.open(SRC+'pshelf_6241.png').convert('RGB'); im=im.crop(SHELF or (0,0,*im.size)).resize((282,196),Image.BOX).quantize(72,dither=0).convert('RGB'); im.save(OUT+'shelf.png')
    for k,(f,tall,colors) in ONE.items():
        a,m=key(Image.open(SRC+f+'.png')); m[:TOP.get(k,0)]=0; r,g,b=(a[...,i].astype(int) for i in range(3)); m&=~((b-g>22)&(r-g>14)&(b>r*.62)&(np.arange(len(m))[:,None]>LOW.get(k,9999))); m=ndi.binary_opening(m,iterations=2); l,n=ndi.label(ndi.binary_dilation(m,iterations=5)); m&=l==1+np.argmax(ndi.sum(m,l,range(1,n+1))); ys,xs=np.where(m); b=(xs.min(),ys.min(),xs.max()+1,ys.max()+1); h=round(tall*PX); w=round(h*(b[2]-b[0])/(b[3]-b[1])); down(a,m,b,w,h,colors,.42).save(OUT+k+'.png'); print(k,w,h)
    a,m=key(Image.open(SRC+STUFF+'.png')); H,W=m.shape; bs=blobs(m); print([(round((b[0]+b[2])/2/W,2),round((b[1]+b[3])/2/H,2)) for b in bs])
    for k,(x,y,tall) in SMALL.items(): b=min(bs,key=lambda b:abs((b[0]+b[2])/2-x*W)+abs((b[1]+b[3])/2-y*H)); h=round(tall*PX); w=round(h*(b[2]-b[0])/(b[3]-b[1])); down(a,m,b,w,h,24,.42).save(OUT+k+'.png'); print(k,w,h)
SHELF=None; TOP=dict(banner=124); LOW=dict(vase=780,banner=850)      # 掛毯上面多畫的蠟燭不要；花台腳下的影子不要（遊戲裡有自己的影子）
if __name__=='__main__': main()
