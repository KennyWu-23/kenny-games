# 倒地、撐起來、蹲著護人、法莉亞教徒：這些姿勢走路圖集裡沒有，各畫一張。草稿從三面圖剪下來轉個方向擺好，再交給本機繪圖模型畫細
# 用法（都在 sealwing/ 底下跑）：
#   uv run --no-project --with pillow --with numpy python tools/art/down.py rough             → 草稿 ai-draw/sw/dn/rough_名字.png
#   uv run --no-project --with pillow python tools/art/down.py draw 名字… 強度… 種子…（逗號分開） → ai-draw/sw/dn/名字_種子_強度.png，一次只跑一張
#   uv run --no-project --with pillow --with numpy --with scipy python tools/art/down.py         → game/assets/down.png、cult.png
import sys,os,subprocess,time
from PIL import Image,ImageDraw
D='C:/Users/user/ai-draw/sw/dn/'; ST='C:/Users/user/ai-draw/sw/st/'; BG=(184,60,124); W,H=1216,704
BASE=dict(knight='knightF',alus='alusF',jis='jisN_2602_.72',ian='ianN_2601_.72',doulun='doulunN_2502_.7',patia='patiaMN_2701_.4')
FACES='adult man'
LOOK=dict(
knight="a tough adult man in his thirties, holy knight soldier, round polished steel helmet with a golden ridge and a golden yellow brim, dark grey chainmail coif, long pale cream yellow cape with a crimson red winged heraldic emblem, steel breastplate, white sleeves with red stripes, golden belt, short white tunic skirt, dark grey trousers, dark grey steel boots",
alus="a slim adult man aged twenty-four, holy knight, glossy short straight black hair with dark teal highlights, high dark teal cloth collar, polished silver steel breastplate, layered silver steel pauldrons, crimson red tunic with a thin white trim along the hem, brown leather belt with a square gold buckle, plain long white sleeves, white gloves, plain white trousers, tall white leather boots",
jis="a rugged adult man in his thirties, short messy spiky dark brown hair, thick eyebrows, light stubble, plain ochre tan belted cloth tunic with a white collar, a yellow cloth strap across the chest, brown leather belt, white cuffs, brown gloves, off-white trousers, tan leather boots",
ian="an adult man in his thirties, neat golden blond hair with side-swept bangs, plain ochre tan belted cloth tunic with a white collar, a brown leather strap across the chest, brown leather belt, white cuffs, brown gloves, off-white trousers, tan leather boots")
PX="Pixel art style. High quality hand-pixelled JRPG character sprite sheet. Super-deformed three-heads-tall proportions with a large head, but clearly mature adults. Clean refined shading with smooth folds in the cloth, delicate hair strands, thin dark outlines, light from upper left. Plain flat solid magenta background, no shadow, no text, no border, no blood, no wounds. "
LIE="The same adult character collapsed on the ground, unconscious with closed eyes, drawn twice, one above the other, the whole body from head to feet lying flat horizontally, seen from the side and slightly from above. Top: lying on his back with the head at the left, one knee slightly bent, one arm resting on the belly and the other arm fallen loosely beside the body. Bottom: lying face down with the head at the left, back visible, one arm stretched out past the head. Character: "
TEXT={**{n+'L':LIE+LOOK[n]+'. No weapons.' for n in LOOK},
'alusU':"One single adult character waking up: sitting on the ground, seen from the side facing left, legs stretched out to the left with one knee raised, upper body leaning back, one straight arm propping him up on the ground behind his back, the other hand pressed against his forehead, dazed pained face with narrowed eyes. Character: "+LOOK['alus']+'. No weapons.',
'shelter':"Two adult characters crouching together on the ground, seen from the side, both facing left, bracing against an explosion coming from behind on the right. The man kneels on one knee on the right, bent forward, shielding the woman with his body and wrapping his arm protectively around her shoulders. The woman crouches low on the left in front of him, knees drawn up, head ducked down under his chest, both hands covering her head. The man: an adult man aged twenty-eight, lean athletic, short tousled spiky pale lavender-grey hair, bare arms, sleeveless muted teal vest with a white shirt collar, tan leather forearm bracers, brown leather belt, khaki trousers, tan-brown leather boots. The woman: an adult woman aged twenty-eight, shoulder-length straight sage green hair, wide white shawl collar, dark olive-brown long-sleeved jacket with white lace along the hem, plain straight white trousers, olive-brown ankle boots. No weapons.",
'ache':"The same adult man drawn twice side by side at the same size, full body, seen from the side facing left, standing still with a sudden headache: head bowed a little, eyes closed tightly, brows knitted in pain, one hand raised and pressed against his forehead over the bangs, the other arm hanging down beside the body. The man: an adult man aged twenty-eight, lean athletic, short tousled spiky pale lavender-grey hair, bare muscular arms, sleeveless muted teal vest with a white shirt collar, tan leather forearm bracers, brown leather belt, khaki trousers, tan-brown leather boots. No weapons.",
'cult':"Reference sheet: the same adult character drawn three times in a row at the same size, full body. Left: front view. Middle: side view facing left. Right: back view. Character: a mysterious hunched adult cultist, completely wrapped from head to the ground in heavy layered stone-grey cloth like bandages and a long draped robe with many deep folds, a smooth round tight stone-grey hood covering the whole head with a ragged cloth rim across the brow, thick cloth wrapped over nose, mouth and neck, only a narrow dark slit is open where two small glowing pink-red eyes are visible, both hands hidden inside wide joined sleeves in front of the chest as if praying, no feet visible, the robe spreads slightly on the ground. Muted grey with a slight green tint, looks like a carved stone statue. No weapons, no skin visible."}
def views(n): im=Image.open(ST+BASE[n]+'.png').convert('RGB'); return [im.crop(b) for b in ((40,40,390,700),(480,40,790,700),(830,40,1186,700))]
def cutout(im,tol=70):                                    # 去背
    import numpy as np
    a=np.asarray(im.convert('RGB')).astype(int); bg=np.median(np.concatenate([a[:6].reshape(-1,3),a[-6:].reshape(-1,3)]),0); d=np.abs(a-bg).sum(2); p=(a[...,0]-a[...,1]>40)&(a[...,2]-a[...,1]>30)&(d<230); return Image.fromarray(np.dstack([a,(~((d<tol)|p))*255]).astype('uint8'))
def put(cv,im,x,y,rot=0,sx=1,sy=1,pivot=None):              # 以 pivot 為中心轉、縮，再把 pivot 放到 (x,y)
    p=pivot or (im.width/2,im.height/2); big=Image.new('RGBA',(1600,1600)); big.paste(im,(round(800-p[0]),round(800-p[1]))); big=big.rotate(rot,Image.BICUBIC); w,h=round(1600*sx),round(1600*sy); big=big.resize((w,h),Image.LANCZOS); cv.paste(big,(round(x-w/2),round(y-h/2)),big)
def new(): return Image.new('RGB',(W,H),BG)
def part(im,y0,y1): q=im.copy(); q.paste((0,0,0,0),(0,0,im.width,y0)); q.paste((0,0,0,0),(0,y1,im.width,im.height)); return q
def rough():
    os.makedirs(D,exist_ok=True)
    for n in LOOK:
        f,s,b=[cutout(v) for v in views(n)]; cv=new(); put(cv,f,600,176,90,1,.74); put(cv,b,600,528,90,1,.70); cv.save(D+f'rough_{n}L.png')
    f,s,b=[cutout(v) for v in views('alus')]; cv=new(); hip=(130,430)
    put(cv,part(s,430,660),640,500,-78,pivot=hip); put(cv,part(s,430,660),640,500,-48,pivot=hip); put(cv,part(s,0,450),640,500,-18,pivot=hip); cv.save(D+'rough_alusU.png')
    f,s,b=[cutout(v) for v in views('doulun')]; f2,p,b2=[cutout(v) for v in views('patia')]; cv=new(); hip=(130,410); hp=(130,415); d=ImageDraw.Draw(cv)
    d.rounded_rectangle((690,560,900,650),40,fill=(196,184,120)); d.rounded_rectangle((830,590,1010,664),30,fill=(150,100,50)); d.rounded_rectangle((620,520,760,664),34,fill=(206,194,130))
    d.rounded_rectangle((400,560,600,664),40,fill=(232,230,238)); d.rounded_rectangle((380,630,470,668),16,fill=(84,82,60))
    put(cv,part(p,0,470),560,600,34,pivot=hp,sx=.96,sy=.96); put(cv,part(s,0,430),800,580,38,pivot=hip); cv.save(D+'rough_shelter.png')
    cv=new(); d=ImageDraw.Draw(cv); G,GD,GL,INK=(132,134,128),(84,86,82),(176,178,170),(36,34,38)
    for c,k in ((211,0),(608,1),(1008,2)):
        o=-14 if k==1 else 0; d.polygon([(c-62+o,300),(c+62+o,300),(c+96,460),(c+116,640),(c+124,684),(c-124,684),(c-116,640),(c-96,460)],fill=G,outline=INK,width=4)
        for x in (-80,-46,-10,30,70): d.line([(c+x*.5+o,360),(c+x*1.3,676)],fill=GD,width=9)
        for i,y in enumerate((292,318,346)): d.ellipse((c-84-i*8+o,y-34,c+84+i*8+o,y+38),fill=G,outline=GD,width=8)
        d.ellipse((c-84+o,96,c+84+o,282),fill=G,outline=INK,width=4); d.ellipse((c-50+o,112,c+14+o,160),fill=GL)
        if k==0: d.rounded_rectangle((c-64,208,c+64,236),12,fill=(30,24,30)); d.ellipse((c-44,214,c-20,230),fill=(238,92,112)); d.ellipse((c+20,214,c+44,230),fill=(238,92,112)); d.polygon([(c-88,204),(c+88,204),(c+80,180),(c-80,180)],fill=GL)
        if k==1: d.rounded_rectangle((c-98,208,c-20,236),12,fill=(30,24,30)); d.ellipse((c-84,214,c-60,230),fill=(238,92,112)); d.polygon([(c-102,204),(c+66,204),(c+60,180),(c-92,180)],fill=GL)
        if k==0: d.ellipse((c-70,384,c+70,470),fill=GL,outline=INK,width=4); d.line([(c,390),(c,464)],fill=GD,width=6)
        if k==1: d.ellipse((c-116,384,c-10,470),fill=GL,outline=INK,width=4)
    cv.save(D+'rough_cult.png')
def draw(names,sts,sds):
    os.chdir('C:/Users/user/ai-draw'); sys.path.insert(0,'.'); import cool
    for n in names.split(','):
        for st in sts.split(','):
            for sd in sds.split(','):
                out=f'sw/dn/{n}_{sd}_{st}.png'
                if os.path.exists(out): continue
                cool.wait(); t=time.time(); r=subprocess.run(['C:/Users/user/ai-draw/bin/sd-cli.exe','--diffusion-model','models/z.gguf','--llm','models/qwen3-4b.gguf','--vae','models/ae.safetensors','--lora-model-dir','models/lora','-p',PX+TEXT[n]+' <lora:pixel:0.4>','--cfg-scale','1.0','--steps','14','-W',str(W),'-H',str(H),'-i',f'sw/dn/rough_{n}.png','--strength',st,'--diffusion-fa','--offload-to-cpu','-s',sd,'-o',out],capture_output=True,text=True,errors='ignore')
                print(n,st,sd,'ok' if r.returncode==0 else r.stderr[-400:],round(time.time()-t),'s',cool.temp(),'C',flush=True)
# 哪一格用哪張圖：(檔名, 縮成幾倍)
R1,R2=1/6,456/437/6/.92                                 # 新的姿勢都是 redo.py 畫的：用骨架擺的（一像素＝1/6 格），長袍和披風是整塊彎的（縮成 .92 畫）
CELLS=[('../rd/alusL_7501_.62',R1),('../rd/alusU_7401_.66',R1),('../rd/knightL_8101_.7',R2),('../rd/knightB_8201_.68',R2),('../rd/jisB_8301_.62',R1),('../rd/ianL_8401_.62',R1),('../rd/shelter_8001_.52',R1)]
def cell(f,box,FW,FH,mid=None,colors=110,drop=0,K=456/437/6,head=None):           # 去背、縮到跟走路小人同一個比例、放在格子底部中間（最下面留 8 像素）
    import numpy as np; from scipy import ndimage as ndi; sys.path.insert(0,'tools/art'); from props import key
    im=Image.open(D+f+'.png').convert('RGB'); im=im.crop(box) if box else im; a,m=key(im,84); r,g,b=[a[...,i] for i in range(3)]; m&=~((r-g>34)&(b-g>8)&(r+g+b<330)&(b-g>(r-g)*.30))      # 模型自己畫的紫色影子也去掉
    m=ndi.binary_opening(m,iterations=1)
    if head: import actors as A; a,m=A.smallhead(np.asarray(a),m,*head)      # head：頭太大的圖，縮頭（下巴 x、y，幾倍）
    l,n=ndi.label(ndi.binary_dilation(m,iterations=2)); sz=ndi.sum(m,l,range(1,n+1)); m&=np.isin(l,1+np.where(sz>sz.max()*.05)[0]); ys,xs=np.where(m)
    x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1; w,h=round((x1-x0)*K),round((y1-y0)*K); rs=lambda q:np.asarray(Image.fromarray(q.astype('float32')).crop((x0,y0,x1,y1)).resize((w,h),Image.BOX)); A=rs(m*1.); C=np.stack([rs(a[...,i]*m)/np.maximum(A,1e-3) for i in range(3)],2)
    lo=np.stack([ndi.uniform_filter(C[...,i]*A,3)/np.maximum(ndi.uniform_filter(A,3),.1) for i in range(3)],2); C=np.clip(C+(C-lo)*.35,0,255).astype('uint8'); q=np.asarray(Image.fromarray(C).quantize(colors,dither=0).convert('RGB')); out=Image.new('RGBA',(FW,FH)); s=Image.fromarray(np.dstack([q,((A>.5)*255).astype('uint8')])); print(f,s.size); out.paste(s,(round(FW/2-(mid*K if mid else w/2)),FH-8-h+drop),s); return out
def build():
    FW,FH=136,112; o=Image.new('RGBA',(FW*len(CELLS),FH))
    for i,(f,k) in enumerate(CELLS): o.paste(cell(f,None,FW,FH,K=k),(i*FW,0))
    o.save('game/assets/down.png',optimize=True); Image.open('game/assets/down.png'); c=cell('cult_3001_.72',(0,0,409,704),96,152,colors=60); d=ImageDraw.Draw(c); [(d.rectangle((x-1,61,x+1,62),fill=(255,74,112)),d.point((x,61),fill=(255,190,204))) for x in (42,52)];      # 粉紅眼睛縮圖後看不見，重新點上
    o=Image.new('RGBA',(192,152)); o.paste(c,(0,0)); top=c.crop((0,0,96,108)); o.paste(c,(96,0)); o.paste((0,0,0,0),(96,0,192,109)); o.paste(top,(96,1)); o.save('game/assets/cult.png',optimize=True)
if __name__=='__main__':
    if sys.argv[1:2]==['rough']: rough()
    elif sys.argv[1:2]==['draw']: draw(*sys.argv[2:5])
    else: build()
