# 新角色三面圖的草稿：拿吉絲的垂手底圖塗上新的頭髮、盔甲、披風，比例和站位才會跟大家一樣；再交給 pose_job.py 圖生圖畫細
# 用法：uv run --no-project --with pillow --with numpy python tools/art/rough.py  → ai-draw/sw/st/rough_alusN.png、rough_knightN.png；畫好以後再跑一次加 touch
import numpy as np
from PIL import Image, ImageDraw
ST='C:/Users/user/ai-draw/sw/st/'; BASE=np.asarray(Image.open(ST+'jisN_2602_.72.png').convert('RGB')).astype(float); H,W=BASE.shape[:2]; INK=(34,26,34)
bg=np.abs(BASE-BASE[2:8,2:8].mean((0,1))).sum(2)<70
def mask(p): im=Image.new('1',(W,H)); ImageDraw.Draw(im).polygon(p,fill=1); return np.asarray(im)
def tint(a,p,c,gain=1.0,only=None):                      # 保留原本的明暗，換顏色
    m=mask(p)&~bg; m&=only if only is not None else True; l=BASE.mean(2); k=np.clip(l/max(1,np.median(l[m])),.25,1.35)*gain; a[m]=(np.array(c)*k[...,None]).clip(0,255)[m]
def shape(d,p,c,w=3): d.polygon(p,fill=c); d.line(p+[p[0]],fill=INK,width=w,joint='curve')
box=lambda x0,y0,x1,y1:[(x0,y0),(x1,y0),(x1,y1),(x0,y1)]
mir=lambda p,c:[(2*c-x,y) for x,y in p]
def common(a,tunic,sleeve,pants,boot):
    for x0,x1 in ((60,360),(500,730),(860,1155)): tint(a,box(x0,284,x1,524),tunic); tint(a,box(x0,524,x1,618),pants,1); tint(a,box(x0,617,x1,690),boot)
    for p in ([(60,285),(132,285),(146,340),(140,400),(128,440),(126,500),(60,500)],[(360,285),(292,285),(277,340),(283,400),(296,440),(298,500),(360,500)],[(600,330),(645,330),(646,500),(592,500),(596,420)],[(870,285),(938,285),(950,340),(946,400),(930,440),(926,500),(870,500)],[(1150,285),(1078,285),(1066,340),(1072,400),(1088,440),(1092,500),(1150,500)]): tint(a,p,sleeve)
SIL,SILD,SILL=(168,178,188),(108,118,134),(224,232,238); RED,REDD=(172,40,40),(118,24,32); GOLD=(222,176,72)
def alus():
    a=BASE.copy(); common(a,RED,(232,230,234),(226,224,228),(222,218,222))
    for x0,x1,y in ((60,360,262),(500,730,275),(860,1155,275)):
        l=BASE.mean(2); hair=mask(box(x0,60,x1,y))&~bg&(l<115)&~((BASE[...,0]-BASE[...,2]>70)); a[hair]=(np.array((52,66,72))*np.clip(l/42,.45,2.1)[...,None]).clip(0,255)[hair]
    im=Image.fromarray(a.clip(0,255).astype('uint8')); d=ImageDraw.Draw(im); HR,HL=(38,48,54),(92,112,118)
    shape(d,[(146,150),(200,110),(262,128),(286,180),(290,238),(276,262),(268,226),(262,196),(248,214),(236,190),(222,214),(206,188),(192,206),(178,190),(168,214),(160,236),(146,250),(134,214)],HR); d.line([(180,130),(168,190)],fill=HL,width=6); d.line([(240,128),(262,178)],fill=HL,width=5)      # 正面：瀏海，右邊比較長
    shape(d,[(540,130),(600,92),(668,96),(712,150),(716,210),(692,262),(650,268),(636,246),(606,262),(598,224),(592,196),(578,212),(566,186),(548,196),(536,168)],HR); d.line([(600,112),(588,180)],fill=HL,width=6); d.line([(660,120),(676,190)],fill=HL,width=6)
    for x in (100,): pass
    # 高領、胸甲、肩甲、皮帶
    for c in (211,1008):
        shape(d,[(c-40,276),(c+40,276),(c+48,300),(c-48,300)],(70,104,120)); shape(d,[(c-54,300),(c+54,300),(c+58,350),(c+36,392),(c,410),(c-36,392),(c-58,350)],SIL); d.line([(c,312),(c,398)],fill=SILD,width=3); d.line([(c-40,318),(c-34,366)],fill=SILL,width=6)
        for s in (0,1):
            for k,(y0,y1) in enumerate(((290,322),(318,346),(342,366))): p=[(c-104-k*4,y0+10),(c-84,y0-4),(c-54,y0),(c-56-k*4,y1),(c-108-k*4,y1+4)]; shape(d,p if not s else mir(p,c),SIL if k<2 else SILD)
        shape(d,box(c-62,434,c+62,458),(112,74,40)); shape(d,box(c-14,430,c+14,462),GOLD) if c<500 else None
        d.line([(c-68,512),(c+68,512)],fill=(236,226,220),width=8)
    shape(d,[(590,276),(652,272),(660,300),(588,304)],(70,104,120)); shape(d,[(570,304),(662,300),(668,360),(652,400),(566,396),(556,350)],SIL)
    for k,(y0,y1) in enumerate(((300,330),(326,352),(348,370))): shape(d,[(598-k*2,y0),(628,y0-6),(654+k*2,y0),(656+k*2,y1),(596-k*2,y1)],SIL if k<2 else SILD)
    shape(d,box(552,434,592,458),(112,74,40)); shape(d,box(648,434,670,458),(112,74,40)); d.line([(554,512),(592,512)],fill=(236,226,220),width=8); d.line([(646,512),(670,512)],fill=(236,226,220),width=8)
    im.save(ST+'rough_alusN.png'); return im
CR,CRD,CRI=(232,216,150),(196,174,108),(150,128,84)
def knight():
    cape=Image.fromarray(BASE.clip(0,255).astype('uint8')); d=ImageDraw.Draw(cape)
    shape(d,[(150,290),(272,290),(330,360),(356,560),(352,622),(70,622),(66,560),(92,360)],CRI); a=np.asarray(cape).astype(float).copy()       # 正面：披風在身體後面
    m=~bg&mask(box(60,0,360,704)); b=BASE.copy(); common(b,(226,220,222),(214,206,208),(96,94,104),(84,82,92)); a[m]=b[m]; m=~bg&mask(box(440,0,1216,704)); a[m]=b[m]
    im=Image.fromarray(a.clip(0,255).astype('uint8')); d=ImageDraw.Draw(im)
    for c in (211,):
        for s in (0,1):
            p=[(c-62,292),(c-84,300),(c-122,360),(c-146,560),(c-142,622),(c-128,622),(c-132,560),(c-112,420),(c-92,340)]; shape(d,p if not s else mir(p,c),CR)
            for y in (352,384,416): q=[(c-120-(y-352)//4,y),(c-86,y-6),(c-88,y+6),(c-122-(y-352)//4,y+12)]; d.polygon(q if not s else mir(q,c),fill=RED)
        shape(d,[(c-58,312),(c+58,312),(c+52,384),(c,404),(c-52,384)],(206,208,216)); d.polygon([(c-18,330),(c,376),(c+18,330),(c+8,344),(c,326),(c-8,344)],fill=RED); shape(d,box(c-64,434,c+64,458),(196,160,70)); shape(d,box(c-14,430,c+14,462),GOLD); shape(d,[(c+54,452),(c+72,452),(c+94,590),(c+80,596)],(190,38,36)); shape(d,[(c-66,284),(c+66,284),(c+74,306),(c,326),(c-74,306)],CR)
    shape(d,[(600,284),(660,280),(690,330),(712,470),(716,618),(640,622),(646,500),(650,420),(636,340),(596,312)],CR); d.polygon([(666,400),(690,420),(684,470),(700,500),(676,520),(664,470)],fill=RED); shape(d,box(552,434,592,458),(196,160,70)); shape(d,[(586,452),(602,452),(640,590),(626,596)],(190,38,36))
    for y in (352,384,416): d.polygon([(600,y),(640,y-4),(642,y+8),(598,y+12)],fill=RED)
    c=1008; shape(d,[(c-60,284),(c+60,284),(c+104,340),(c+134,520),(c+140,622),(c-140,622),(c-134,520),(c-104,340)],CR); shape(d,[(c-62,282),(c+62,282),(c+80,312),(c,334),(c-80,312)],CR)
    for x in (-90,-52,52,90): d.line([(c+x*.6,350),(c+x,612)],fill=CRD,width=5)
    for s in (0,1):
        for q in ([(c-6,520),(c-14,470),(c-60,420),(c-44,470),(c-66,460),(c-46,500),(c-60,500)],[(c-8,470),(c-30,400),(c-18,396),(c-4,450)]): d.polygon(q if not s else mir(q,c),fill=RED)
    d.polygon([(c-10,500),(c+10,500),(c,556)],fill=RED)
    # 頭盔：鋼盔、黃邊、鎖子甲護頸；臉留著
    for c in (211,1008):
        shape(d,[(c-78,150),(c-70,104),(c-36,76),(c,68),(c+36,76),(c+70,104),(c+78,150),(c+80,176),(c-80,176)],SIL); d.line([(c-44,96),(c-54,146)],fill=SILL,width=8); shape(d,[(c-9,68),(c+9,68),(c+10,160),(c-10,160)],GOLD); shape(d,[(c-88,150),(c,140),(c+88,150),(c+92,180),(c,170),(c-92,180)],(236,206,104))
    G=(92,92,106); shape(d,[(130,176),(158,172),(158,236),(176,262),(211,278),(246,262),(264,236),(264,172),(292,176),(288,262),(262,292),(160,292),(134,262)],G); shape(d,box(924,178,1092,260),G); shape(d,[(924,258),(1092,258),(1066,292),(950,292)],G)
    c=628; shape(d,[(544,160),(552,112),(590,78),(634,70),(676,84),(706,120),(712,180),(700,190),(660,178),(544,174)],SIL); d.line([(590,96),(574,140)],fill=SILL,width=8); d.arc((552,66,712,230),180,350,fill=GOLD,width=10); shape(d,[(532,150),(640,146),(718,172),(722,198),(640,176),(530,180)],(236,206,104)); shape(d,[(598,178),(640,176),(716,198),(704,262),(660,292),(600,290),(596,272),(612,250),(606,214)],G)
    im.save(ST+'rough_knightN.png'); return im
def touch():                                             # 模型畫好以後的小修：阿路思的紅手套改白、瀏海的青綠收暗；騎士側面的紅護腕改白 → alusF.png、knightF.png（actors.py 用這兩張）
    def white(a,b): x0,y0,x1,y1=b; q=a[y0:y1,x0:x1]; m=(q[...,0]-q[...,1]>45)&(q[...,0]-q[...,2]>35)&(q[...,2]<110); l=q.mean(2); q[m]=(np.array((236,234,240))*np.clip(.52+l/165,.5,1)[...,None])[m]
    a=np.asarray(Image.open(ST+'alusN_2601_.6.png').convert('RGB')).astype(float).copy()
    for b in ((78,498,136,552),(286,498,346,552),(588,500,642,552),(874,498,930,552),(1086,498,1142,552)): white(a,b)
    b=np.asarray(Image.open(ST+'alusN_2601_.72.png').convert('RGB')).astype(float); m=mask([(118,60),(298,60),(298,262),(262,276),(250,262),(172,262),(160,276),(118,262)]); old=mask(box(112,60,304,274))&~mask(box(182,252,240,274)); a[old]=a[4,4]; q=np.roll(m,10,0); a[q]=np.roll(b,10,0)[q]      # 正面的臉用另一張：眼睛沒被瀏海蓋住
    h=a[60:268]; m=(h[...,1]-h[...,0]>18)&(h[...,2]-h[...,0]>14); l=h.mean(2); h[m]=(h*.35+np.array((62,74,82))*np.clip(l/78,.4,1.5)[...,None]*.65)[m]; Image.fromarray(a.clip(0,255).astype('uint8')).save(ST+'alusF.png')
    a=np.asarray(Image.open(ST+'knightN_2601_.6.png').convert('RGB')).astype(float).copy(); white(a,(590,448,636,522)); Image.fromarray(a.clip(0,255).astype('uint8')).save(ST+'knightF.png')
if __name__=='__main__': touch() if 'touch' in __import__('sys').argv else (alus(),knight())
