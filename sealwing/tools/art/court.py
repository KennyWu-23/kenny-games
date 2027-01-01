# 皇宮三人：坐在桌子後面的克蕾亞、背對鏡頭的里歐和奧登巴克。草稿用畫的，再交給本機繪圖模型畫細，最後縮成小人
# 用法（都在 sealwing/ 底下跑，前面加 uv run --no-project --with pillow --with numpy --with scipy）：
#   python tools/art/court.py rough                 → ai-draw/sw/st/rough_claire.png、rough_rio.png、rough_oden.png
#   python tools/art/court.py draw 名字… 強度… 種子…   → ai-draw/sw/st/名字_種子_強度.png，一次只跑一張
#   python tools/art/court.py                       → game/assets/court.png
import os, sys, subprocess, time; sys.path.insert(0,'tools/art')
from PIL import Image, ImageDraw
ST='C:/Users/user/ai-draw/sw/st/'; BG=(184,60,124); INK=(46,36,44); SK,SKD=(238,200,172),(200,150,126); GO,GD=(228,186,84),(168,124,48)
def sh(d,p,c,w=4,o=INK): d.polygon(p,fill=c); d.line(p+[p[0]],fill=o,width=w,joint='curve')
def el(d,x0,y0,x1,y1,c,w=4): d.ellipse((x0,y0,x1,y1),fill=c,outline=INK,width=w)
def folds(d,c,xs,y0,y1,col,k=1.5,w=7): [d.line([(c+x,y0),(c+x*k,y1)],fill=col,width=w) for x in xs]
def face(d,c,y=196,iris=(70,96,130),brow=(150,110,50),shut=False,dy=0):
    el(d,c-62,y-74+dy,c+62,y+78+dy,SK)
    for s in (-1,1):
        x=c+s*28; d.line([(x-15,y-8+dy),(x+15,y-10+dy)],fill=brow,width=5)
        if shut: d.arc((x-15,y+2+dy,x+15,y+20+dy),10,170,fill=INK,width=5)
        else: d.ellipse((x-15,y+4+dy,x+15,y+24+dy),fill=(246,244,248)); d.ellipse((x-8,y+3+dy,x+8,y+24+dy),fill=iris); d.line([(x-17,y+5+dy),(x+17,y+4+dy)],fill=INK,width=5)
    d.line([(c-2,y+34+dy),(c+3,y+40+dy)],fill=SKD,width=4); d.line([(c-9,y+56+dy),(c+9,y+56+dy)],fill=(176,96,92),width=4)
def claire(d,c,shut):
    H,HD,HL=(246,206,98),(206,150,52),(255,236,164); W,WD=(246,244,250),(196,196,216); G,GDK=(176,204,168),(120,154,120); dy=10 if shut else 0
    d.rounded_rectangle((c-104,196,c+104,640),10,fill=(74,48,34),outline=INK,width=5)                                     # 椅背
    for x in (-88,88): d.rectangle((c+x-9,176,c+x+9,660),fill=(98,64,42),outline=INK,width=3); d.ellipse((c+x-13,156,c+x+13,184),fill=GO,outline=INK,width=3)
    d.rectangle((c-78,214,c+78,300),fill=(132,40,46))
    sh(d,[(c-74,150+dy),(c-48,104+dy),(c+48,104+dy),(c+74,150+dy),(c+82,300),(c+80,410),(c+44,420),(c-44,420),(c-80,410),(c-82,300)],H)
    sh(d,[(c-56,318),(c+56,318),(c+48,430),(c+118,520),(c+136,664),(c-136,664),(c-118,520),(c-48,430)],G); folds(d,c,(-70,-48,48,70),470,656,GDK,1.5)
    sh(d,[(c-34,440),(c+34,440),(c+64,664),(c-64,664)],W); folds(d,c,(-16,4,22),470,650,WD,1.8); sh(d,[(c-40,320),(c+40,320),(c+32,436),(c-32,436)],W)
    for s in (-1,1): sh(d,[(c+s*46,318),(c+s*88,342),(c+s*94,404),(c+s*54,410)],W); sh(d,[(c+s*90,400),(c+s*62,412),(c+s*14,452),(c+s*24,470),(c+s*86,436)],W); d.line([(c+s*92,404),(c+s*54,412)],fill=GO,width=7)
    el(d,c-26,440,c+26,476,SK); d.line([(c-6,446),(c+8,472)],fill=SKD,width=4)
    sh(d,[(c-24,270+dy),(c+24,270+dy),(c+26,310),(c-26,310)],SK); sh(d,[(c-84,312),(c-40,300),(c,318),(c+40,300),(c+84,312),(c+70,346),(c,358),(c-70,346)],W); d.line([(c-82,322),(c,350),(c+82,322)],fill=GD,width=6)
    face(d,c,192,(66,104,150),(196,144,56),shut,dy)
    sh(d,[(c-74,190+dy),(c-66,120+dy),(c-20,92+dy),(c+30,94+dy),(c+68,124+dy),(c+76,196+dy),(c+60,170+dy),(c+30,136+dy),(c-6,150+dy),(c-40,190+dy),(c-58,196+dy)],H); d.line([(c-44,122+dy),(c+36,118+dy)],fill=HL,width=9)
    for s in (-1,1): sh(d,[(c+s*58,176+dy),(c+s*80,176+dy),(c+s*88,300),(c+s*82,404),(c+s*62,398),(c+s*62,290)],H); d.line([(c+s*72,200+dy),(c+s*76,390)],fill=HD,width=5)
def rio(d,c,v):
    R,RD,RL=(196,190,204),(146,138,160),(232,228,238); H,HD=(238,236,242),(188,184,200); q={'f':0,'s':-6,'b':0}[v]
    sh(d,[(c-60,330),(c+60,330),(c+84,470),(c+112,640),(c+104,680),(c-104,680),(c-112,640),(c-84,470)],R); folds(d,c,(-58,-30,6,34,58),480,664,RD,1.6); d.line([(c-108,660),(c-40,674),(c+40,674),(c+108,660)],fill=GO,width=11)
    sh(d,[(c-66,296),(c+66,296),(c+104,380),(c+108,462),(c+60,476),(c,480),(c-60,476),(c-108,462),(c-104,380)],RL); folds(d,c,(-54,-24,10,44),330,464,RD,1.5,6); d.line([(c-106,456),(c-58,470),(c,474),(c+58,470),(c+106,456)],fill=GO,width=9)
    if v!='s': [el(d,c-62+i*21,466+int(14*(1-abs(i-3)/3)),c-42+i*21,484+int(14*(1-abs(i-3)/3)),GO,3) for i in range(7)]
    if v=='f': el(d,c-34,430,c+34,468,SK)
    if v=='s': el(d,c-92,420,c-40,460,SK)
    d.rounded_rectangle((c-54+q,268,c+54+q,304),12,fill=GO,outline=INK,width=4)
    if v=='f': face(d,c,190,(96,100,120),(214,212,222)); d.line([(c-40,232),(c-30,250)],fill=SKD,width=4); d.line([(c+40,232),(c+30,250)],fill=SKD,width=4); [sh(d,[(c+s*70,150),(c+s*82,200),(c+s*72,254),(c+s*54,236),(c+s*56,170)],H) for s in (-1,1)]; sh(d,[(c-72,170),(c-60,118),(c-20,96),(c+20,96),(c+60,118),(c+72,170),(c+46,140),(c,130),(c-46,140)],H)
    if v=='s': el(d,c-76,112,c+48,268,SK); sh(d,[(c-72,196),(c-88,226),(c-72,232)],SK); d.ellipse((c-62,196,c-46,218),fill=(96,100,120)); d.line([(c-70,190),(c-42,186)],fill=(214,212,222),width=6); d.line([(c-70,250),(c-52,248)],fill=(150,90,84),width=4); sh(d,[(c-64,140),(c-30,96),(c+30,96),(c+76,140),(c+84,210),(c+62,270),(c+22,268),(c+4,220),(c-6,160),(c-40,150)],H); el(d,c-12,186,c+14,224,SK,3); folds(d,c+40,(-10,10,28),130,254,HD,1.1,5)
    if v=='b': sh(d,[(c-76,190),(c-68,124),(c-26,92),(c+26,92),(c+68,124),(c+76,190),(c+68,250),(c+40,278),(c-40,278),(c-68,250)],H); el(d,c-34,100,c+34,142,(240,214,198),2); folds(d,c,(-54,-32,-10,14,36,56),160,264,HD,.9,5)
def oden(d,c,v):
    R,RD,RL=(150,36,40),(98,20,30),(188,58,56); q=-6 if v=='s' else 0
    def staff(x): d.line([(x,690),(x,150)],fill=INK,width=17); d.line([(x,688),(x,152)],fill=GO,width=10); d.arc((x-6,86,x+50,160),150,420,fill=INK,width=19); d.arc((x-4,89,x+47,157),150,420,fill=GO,width=11); el(d,x-13,166,x+13,192,GO,3)
    if v=='b': staff(c+104)
    sh(d,[(c-58,300),(c+58,300),(c+88,380),(c+100,520),(c+112,660),(c+60,684),(c-60,684),(c-112,660),(c-100,520),(c-88,380)],R); folds(d,c,(-66,-40,-10,24,58),400,670,RD,1.5,9); folds(d,c,(-50,-24,8,42),420,650,RL,1.55,4)
    if v=='b': d.line([(c-78,360),(c-40,388),(c-20,430),(c,500),(c+20,430),(c+40,388),(c+78,360)],fill=GO,width=10); [d.arc((c+s*48-22,352,c+s*48+22,396),0,360,fill=GO,width=7) for s in (-1,1)]
    else:
        w=(c-34,c+34) if v=='f' else (c-70,c-8); sh(d,[(w[0],310),(w[1],310),(w[1]+12,680),(w[0]-12,680)],(238,232,226)); 
        for x in w: d.line([(x,312),(x,676)],fill=GO,width=17)
        el(d,c+66 if v=='f' else c-112,404,c+100 if v=='f' else c-78,440,SK); staff(c+88 if v=='f' else c-96); el(d,c+72 if v=='f' else c-112,410,c+104 if v=='f' else c-80,438,SK)
    d.rounded_rectangle((c-58+q,276,c+58+q,314),14,fill=GO,outline=INK,width=4)
    if v=='f': face(d,c,196,(84,70,60),(196,190,190)); sh(d,[(c-8,262),(c+8,262),(c,286)],(70,50,46),2); [d.line([(c+s*42,226),(c+s*30,250)],fill=SKD,width=5) for s in (-1,1)]; [sh(d,[(c+s*62,170),(c+s*74,210),(c+s*62,240),(c+s*54,196)],(222,220,226),3) for s in (-1,1)]
    if v=='s': el(d,c-74,112,c+48,268,SK); sh(d,[(c-70,196),(c-90,230),(c-70,234)],SK); d.ellipse((c-60,198,c-44,216),fill=(84,70,60)); d.line([(c-70,190),(c-40,190)],fill=(196,190,190),width=6); d.line([(c-70,250),(c-52,248)],fill=(150,90,84),width=4); sh(d,[(c-62,262),(c-46,264),(c-58,284)],(70,50,46),2); el(d,c-6,186,c+20,226,SK,3); sh(d,[(c+16,170),(c+58,170),(c+56,250),(c+30,262)],(222,220,226),3)
    if v=='b': sh(d,[(c-62,180),(c+62,180),(c+60,250),(c+40,280),(c-40,280),(c-60,250)],(206,202,208)); folds(d,c,(-40,-16,10,36),196,270,(150,146,158),.9,5)
    if v!='b': d.polygon([(c-66+q,178),(c-56+q,136),(c+56+q,136),(c+66+q,178)],fill=GO); d.line([(c-66+q,178),(c+66+q,178)],fill=INK,width=4)
    sh(d,[(c-78+q,160),(c-96+q,120),(c-70+q,82),(c+q,66),(c+72+q,82),(c+98+q,122),(c+84+q,170 if v!='b' else 196),(c+44+q,146 if v!='b' else 206),(c+q,136 if v!='b' else 208),(c-44+q,146 if v!='b' else 206)],R); d.arc((c-70+q,80,c+66+q,170),200,320,fill=RL,width=9)
def rough():
    for n,f,xs in (('claire',claire,((360,False),(856,True))),('rio',rio,((211,'f'),(628,'s'),(1008,'b'))),('oden',oden,((211,'f'),(628,'s'),(1000,'b')))):
        im=Image.new('RGB',(1216,704),BG); d=ImageDraw.Draw(im); [f(d,x,v) for x,v in xs]; im.save(ST+f'rough_{n}.png')
PX="Pixel art style. High quality hand-pixelled JRPG character sprite reference sheet: "; PR=" Super-deformed three-heads-tall proportions with a large head, but clearly a mature adult face with narrow eyes, straight nose and defined jaw. Clean refined shading with smooth folds in the cloth, delicate hair strands, thin dark outlines, light from upper left. Plain flat solid magenta background, no shadow, no text, no border. Character: "
V3="the same adult character drawn three times in a row at the same size, full body from head to feet. Left: front view. Middle: side view facing left. Right: back view."
TEXT=dict(
claire=PX+"the same adult woman drawn twice side by side at the same size, seen from the front, sitting upright on a tall dark wooden royal chair with a crimson cushion. Left: eyes open, looking straight ahead. Right: head bowed slightly, eyes closed, sorrowful."+PR+"a dignified adult princess aged twenty-five, long perfectly straight golden blonde hair falling over the shoulders to the waist, side-swept bangs, slim mature face, narrow blue eyes, calm serious look, elegant modest floor-length gown with a wide white ruffled collar around the shoulders trimmed with gold, white bodice, long puffed white sleeves, pale sage green overskirt with gold trim opening over a white underskirt, both hands folded together on her lap. Modest, no crown.",
rio=PX+V3+PR+"a gentle wise old man in his seventies, short white hair with a thinning crown, wrinkled kind face, clean-shaven, heavy pale lavender-grey scholar robe that reaches the floor and hides the feet, short matching shoulder cape with gold trim, thick polished gold collar ring around the neck, gold chain belt hanging at the waist, gold trim along the hem. Pose: standing upright, hands joined in front inside the wide sleeves. In the back view the hands are not visible.",
oden=PX+V3+PR+"a gaunt sly old bishop in his sixties, lean sharp face with hollow cheeks, small pointed dark goatee, narrow cold eyes, short white hair at the sides, large soft crimson red cloth cap that droops over the back of the head, wide gold headband with an engraved geometric pattern on the forehead, long heavy crimson red cape that reaches the floor with ornate gold embroidery across the back forming a pointed V shape, thick gold collar, white robe with a gold stole in front. He holds a tall slender golden crosier staff with a curled top in one hand, the staff stands on the floor. In the back view the staff rises at the right side.")
def draw(names,sts,sds):
    os.chdir('C:/Users/user/ai-draw'); sys.path.insert(0,'.'); import cool
    for n in names.split(','):
        for st in sts.split(','):
            for sd in sds.split(','):
                out=f'sw/st/{n}_{sd}_{st}.png'
                if os.path.exists(out): continue
                cool.wait(); t=time.time(); r=subprocess.run(['C:/Users/user/ai-draw/bin/sd-cli.exe','--diffusion-model','models/z.gguf','--llm','models/qwen3-4b.gguf','--vae','models/ae.safetensors','--lora-model-dir','models/lora','-p',TEXT[n]+' <lora:pixel:0.4>','--cfg-scale','1.0','--steps','14','-W','1216','-H','704','-i',f'sw/st/rough_{n}.png','--strength',st,'--diffusion-fa','--offload-to-cpu','-s',sd,'-o',out],capture_output=True,text=True,errors='ignore')
                print(n,st,sd,'ok' if r.returncode==0 else r.stderr[-400:],round(time.time()-t),'s',cool.temp(),'C',flush=True)
# 哪一格用哪張圖的哪一塊：(檔名, 左, 右, 身體中心離左緣多遠, 吸氣時從哪一列以上往下沉 1 像素)
CELLS=[('../rd/claire_7801_.5',0,608,None,100),('../rd/claire_7801_.5',608,1216,None,100),('../rd/rio_7701_.8',820,1216,None,108),('../rd/rio_7701_.8',420,820,None,108),('../rd/oden_7201_.72',820,1216,190,106),('../rd/oden_7201_.72',420,820,210,106)]      # 圖是 redo.py 重畫的（照頭像）
HEAD={'../rd/rio_7701_.8':{820:(188,250,.82),420:(612-420,250,.82)}}      # 縮頭：（下巴 x、y，幾倍）。x 一定要是脖子的正中間，不然頭會歪一邊
def pale(a):                                              # 克蕾亞的金髮調淡、不要偏橘，跟頭像一樣；膚色和椅子的紅木不動
    import numpy as np
    h=np.asarray(Image.fromarray(np.asarray(a).astype('uint8')).convert('HSV')).astype(float); k=((h[...,0]>18)&(h[...,0]<44)&(h[...,1]>95)&(h[...,2]>120))*1.
    h[...,0]+=(33-h[...,0])*.6*k; h[...,1]*=1-.36*k; h[...,2]=np.minimum(255,h[...,2]*(1+.07*k)); return np.asarray(Image.fromarray(h.astype('uint8'),'HSV').convert('RGB')).astype(int)
def build():
    from people import matte,cell2; from props import key; import actors as A; import numpy as np
    FW,FH=144,152; o=Image.new('RGBA',(FW*2*len(CELLS),FH)); M={}
    for i,(f,x0,x1,mid,cut) in enumerate(CELLS):
        a,m=M[f]=M.get(f) or (key(Image.open(ST+f+'.png').convert('RGB'),84) if 'claire' in f else matte(Image.open(ST+f+'.png'))); m=m&~((a[...,0]-a[...,1]>44)&(a[...,2]-a[...,1]>24)) if i<2 else m; a,m=a[:,x0:x1],m[:,x0:x1]; h=HEAD.get(f,{}).get(x0)
        if h: a,m=A.smallhead(a,m,*h)
        if i==4: r,g,b_=[a[...,k].astype(int) for k in range(3)]; q=np.zeros_like(m); q[120:262,292:314]=((r>b_+30)&(g>b_+8))[120:262,292:314]; m=m|q      # 奧登巴克背面的手杖太細，去背時會斷一截，補回來
        if i<2: a=pale(a)
        c=cell2(a,m,FW,FH,90,mid); b=c.copy(); top=c.crop((0,0,FW,cut)); b.paste((0,0,0,0),(0,0,FW,cut)); b.paste(top,(0,1),top); o.paste(c,(i*2*FW,0)); o.paste(b,((i*2+1)*FW,0))
    a=np.asarray(o).copy(); a[a[...,3]==0]=0; o=Image.fromarray(a)
    o.save('game/assets/court.png',optimize=True)
if __name__=='__main__':
    if sys.argv[1:2]==['rough']: rough()
    elif sys.argv[1:2]==['draw']: draw(*sys.argv[2:5])
    else: build()
