# 牧場的動物和橘子樹。豬、牛、小鹿各三格（game/assets/foe/名.webp）：抬頭、低頭一半、低頭吃草（頭和脖子繞著肩膀轉，腿不動）
#   uv run --no-project --with pillow --with numpy --with scipy python tools/art/farm.py
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
from horse import *
# 檔名：(高度, 縮圖→原圖的倍率, 頭的多邊形, 關節, 身體留多大一圈, 三個角度)
HERD=dict(opig=('opig_9531.png',1.0,768/450,[(24,70),(218,70),(222,150),(196,205),(165,236),(95,240),(24,210)],(196,160),62,(0,7,13)),
 ocow=('ocow_9542.png',1.6,960/450,[(26,58),(150,58),(146,104),(132,150),(112,190),(88,184),(26,184)],(132,130),30,(0,13,26)),
 odeer=('odeer_9551.png',1.1,768/450,[(98,86),(218,86),(218,150),(206,196),(186,232),(150,232),(150,198),(98,198)],(180,214),26,(0,17,34)))
def key2(f,far=70):                                          # 豬也是粉紅色的：照跟底色差多少去背，影子是暗一點的底色，也去掉
    a=np.asarray(Image.open(SW+f).convert('RGB')).astype(float); bg=np.median(a[:8].reshape(-1,3),0); n=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1); like=((n(a)*n(bg)).sum(-1)>.988)&(np.linalg.norm(a,axis=-1)>90); m=(np.abs(a-bg).sum(2)>far)&~like
    l,k=ndi.label(~m); e=set(np.concatenate([l[0],l[-1],l[:,0],l[:,-1]]))-{0}; out=np.isin(l,list(e))|(like&(ndi.uniform_filter(like.astype(float),9)>.6)); m=ndi.binary_opening(~out,iterations=1); l,k=ndi.label(m); m=l==1+int(np.argmax(ndi.sum(m,l,range(1,k+1)))); return Image.fromarray(np.dstack([a,m*255]).astype('uint8'))
def herd(name):
    f,h,k,poly,j,keep,turn=HERD[name]; im=key2(f)
    if name=='ocow': z=soft(Image.open(SW+f)); im=Image.fromarray(np.dstack([np.asarray(z),np.asarray(soft(Image.merge('RGB',[im.getchannel('A')]*3),2.8,2))[...,0]])); im=mute(mute(im,0,16,.55),244,255,.55)      # 原圖的色塊比較粗：修順；耳朵和乳房的紅淡一點
    a=np.asarray(im); J=(j[0]*k,j[1]*k); M=Image.new('L',im.size); ImageDraw.Draw(M).polygon([(x*k,y*k) for x,y in poly],fill=255); M=np.asarray(M)>0; Y,X=np.mgrid[:M.shape[0],:M.shape[1]]; near=(X-J[0])**2+(Y-J[1])**2<(keep*k)**2
    head=a.copy(); head[~M]=0; body=a.copy(); body[M&~near]=0; head,body=Image.fromarray(head),Image.fromarray(body); F=[]
    for t in turn: o=body.copy(); o.alpha_composite(head.rotate(t,Image.BICUBIC,center=J)) if t else o.alpha_composite(im); F.append(o)
    b=[q.getbbox() for q in F]; x0,y0,x1,y1=min(q[0] for q in b),min(q[1] for q in b),max(q[2] for q in b),max(q[3] for q in b); W=x1-x0+8; S=Image.new('RGBA',(W*3,y1-y0)); [S.paste(q.crop((x0,y0,x1,y1)),(i*W+4,0)) for i,q in enumerate(F)]; hd(S,h,name,3)
if __name__=='__main__':
    for n in HERD: herd(n)
    t=key2('orange_9561.png'); small(t.crop(t.getbbox()),3.6,'orange')
