# 第一章的特殊姿勢：多倫、聖職者、西斯、院長倒在地上；院長被抓著跪下；派蒂亞跪著牽手；多倫坐在地上；石像上浮出來的精靈
# 用法（都在 sealwing/ 底下跑，前面加 uv run --no-project --with pillow --with numpy --with scipy）：
#   python tools/art/poses.py rough          → 草稿 ai-draw/sw/dn/rough_名字.png（倒地的用三面圖轉 90 度，跪和坐用戰鬥小人的骨架）
#   python tools/art/poses.py draw [名字…]    → ai-draw/sw/dn/名字_種子.png，一次只畫一張
#   python tools/art/poses.py                → game/assets/pose.png（每格 136×112，順序看 CELLS）、game/assets/spirit.png
import os, sys, subprocess, time; sys.path.insert(0,'tools/art')
from PIL import Image, ImageDraw
import down as N
D='C:/Users/user/ai-draw/sw/dn/'; PP='C:/Users/user/ai-draw/sw/pp/'
DU="an adult man aged twenty-eight, lean athletic, short tousled spiky pale lavender-grey hair, bare arms, sleeveless muted teal vest with a white shirt collar, tan leather forearm bracers, brown leather belt, khaki trousers, tan-brown leather boots"
PA="an adult woman aged twenty-eight, shoulder-length straight sage green hair, wide white shawl collar, dark olive-brown long-sleeved jacket with white lace along the hem, plain straight white trousers, olive-brown ankle boots"
PR="a middle-aged clergyman, plain long cream white floor-length robe, short cream shoulder cape with a thin gold trim, short brown hair, clean-shaven mature face"
MO="a young adult monk, short tidy light brown hair, plain long off-white floor-length robe, short white shoulder cape with a pale green trim, green cord belt"
AB="an old abbot in his seventies, white hair, white bushy eyebrows and a full short white beard, long white floor-length robe, sage green shoulder cape with a gold trim"
ONE=" Medieval European clothing, no kimono, no crossed collar. No weapons."
LY={'doulunL':DU,'priestL':PR,'monkL':MO,'abbotL':AB}
TEXT={**{n:N.PX+N.LIE+t+'.'+ONE for n,t in LY.items()},
 'patiaK':N.PX+"One single adult character kneeling on both knees on the ground, seen from the side facing left, sitting back on her heels, upper body leaning forward a little, both arms stretched out forward and down to hold a hand, looking down with a worried face. Character: "+PA+'.'+ONE,
 'doulunS':N.PX+"One single adult character sitting on the ground, seen from the side facing left, back slightly bent, knees raised, forearms resting on the knees, head lowered, grim silent face. Character: "+DU+'.'+ONE,
 'abbotK':N.PX+"One single old character kneeling on both knees on the ground, seen from the side facing left, exhausted, upper body bent forward, head hanging a little, one hand on the ground. Character: "+AB+'.'+ONE,
 'spirit':"Pixel art style. Painterly 16-bit JRPG apparition sprite, a single tall winged spirit woman floating in the air, front view, completely white and pale ice blue like glowing mist, two large slender curved feathered wings raised upward on both sides, very long flowing hair, long modest flowing robe with wide sleeves that dissolves into wisps of light at the bottom without feet, calm face with closed eyes, hands folded at the chest. Plain flat solid black background, no text, no border."}
SEED={n:9400+i for i,n in enumerate(TEXT)}; ST={'patiaK':.62,'doulunS':.66,'abbotK':.78,'spirit':1}
def rough():
    import people as P; from people import matte; import numpy as np
    def cut(im): a,m=matte(im); return Image.fromarray(np.dstack([a,m*255]).astype('uint8'))
    for n,src in dict(priestL='priest_9200',monkL='monk_9202',abbotL='abbot_9203').items():
        im=cut(Image.open(PP+src+'.png')); f,b=im.crop((60,40,360,704)),im.crop((860,40,1160,704)); cv=N.new(); N.put(cv,f,600,176,90,1,.74); N.put(cv,b,600,528,90,1,.70); cv.save(D+f'rough_{n}.png')
    im=[N.cutout(v) for v in N.views('doulun')]; cv=N.new(); N.put(cv,im[0],600,176,90,1,.74); N.put(cv,im[2],600,528,90,1,.70); cv.save(D+'rough_doulunL.png')
    sys.argv=['x','none']; import battle as B; B.WEAPON={k:Image.new('RGBA',(8,8)) for k in B.WEAPON}; sh=lambda c:c.crop(c.getbbox())
    def one(name,c): c=sh(c); cv=N.new(); cv.paste(c,(608-c.width//2,690-c.height),c); cv.save(D+f'rough_{name}.png')
    d,p=B.rig('doulun',B.DU),B.rig('patia',B.PA)
    one('patiaK',p(lean=-14,h=.36,feet=((-20,0),(130,0)),near=(50,14,None),far=(58,10,None),head=-8)); one('doulunS',d(lean=-12,h=.34,feet=((-150,0),(-120,0)),near=(46,40,None),far=(52,36,None),head=-10))
    f=cut(Image.open(PP+'abbot_9203.png')).crop((470,40,760,704)); cv=N.new(); up=N.part(f,0,430); d2=ImageDraw.Draw(cv); d2.polygon([(560,520),(690,520),(790,640),(800,690),(520,690),(530,600)],fill=(222,220,230),outline=(40,34,40),width=4); N.put(cv,up,610,560,16,pivot=(150,420)); cv.save(D+'rough_abbotK.png')
def draw(names):
    os.chdir('C:/Users/user/ai-draw'); sys.path.insert(0,'.'); import cool
    for n in names or TEXT:
        out=f'sw/dn/{n}_{SEED[n]}.png'
        if os.path.exists(out): continue
        img=[] if n=='spirit' else ['-i',f'sw/dn/rough_{n}.png','--strength',str(ST.get(n,.74))]; W,H=(704,960) if n=='spirit' else (1216,704)
        cool.wait(72,120); t=time.time(); r=subprocess.run(['C:/Users/user/ai-draw/bin/sd-cli.exe','--diffusion-model','models/z.gguf','--llm','models/qwen3-4b.gguf','--vae','models/ae.safetensors','--lora-model-dir','models/lora','-p',TEXT[n]+' <lora:pixel:0.4>','--cfg-scale','1.0','--steps','14' if img else '10','-W',str(W),'-H',str(H),*img,'--diffusion-fa','--offload-to-cpu','-s',str(SEED[n]),'-o',out],capture_output=True,text=True,errors='ignore')
        print(n,'ok' if r.returncode==0 else r.stderr[-400:],round(time.time()-t),'s',cool.temp(),'C',flush=True)
R1,R2,K0=1/6,456/437/6/.92,456/437/6                    # 縮成幾倍：骨架擺的、整塊彎的（草稿縮成 .92）、原本的
# (名字, 檔案, 縮幾倍, 縮頭：下巴 x、y、幾倍、往下幾像素收完)。順序要跟 world.js 的 POSE 一樣；L 結尾的（倒地）是 redo.py 畫的
CELLS=[('doulunL','../rd/doulunL_8501_.62',R1,None),('priestL','../rd/priestL_8601_.72',R2,None),('monkL','../rd/monkL_8701_.72',R2,None),('abbotL','../rd/abbotL_8801_.74',R2,None),('patiaK','patiaK_9404',K0,(560,385,.80,40)),('doulunS','../rd/doulunS_8901_.6',R1,None),('abbotK','../rd/abbotK_9001_.68',K0,None)]
def build():
    from people import matte,cell2; import numpy as np; FW,FH=136,112; o=Image.new('RGBA',(FW*len(CELLS),FH))
    for i,(n,f,kk,hd) in enumerate(CELLS):
        f=D+f+'.png'
        if not os.path.exists(f): print('缺',n); continue
        a,m=matte(Image.open(f)); r,g,b2=a[...,0],a[...,1],a[...,2]; k=m&~((r-g>34)&(b2-g>8)&(b2-g>(r-g)*.30))      # 模型自己畫的紫紅色影子去掉
        if hd: import actors as A; a,k=A.smallhead(a,k,*hd)
        from scipy import ndimage as ndi; l,c=ndi.label(ndi.binary_dilation(k,iterations=3)); sz=ndi.sum(k,l,range(1,c+1)); k&=np.isin(l,1+np.where(sz>sz.max()*.06)[0]); o.paste(cell2(a,k,FW,FH,110,None,kk),(i*FW,0))
    a=np.asarray(o).copy(); a[a[...,3]==0]=0; Image.fromarray(a).save('game/assets/pose.png',optimize=True); f=D+f"spirit_{SEED['spirit']}.png"
    if os.path.exists(f):                                 # 精靈：黑底、發光的，縮小後直接用加亮的方式疊上去
        im=Image.open(f).convert('RGB').resize((176,240),Image.BOX); q=np.asarray(im).astype(float); q=np.clip(q-14,0,255); Image.fromarray(q.astype('uint8')).quantize(64,dither=0).convert('RGB').save('game/assets/spirit.png',optimize=True)
if __name__=='__main__':
    if len(sys.argv)<2: build()
    if sys.argv[1:2]==['rough']: rough()
    elif sys.argv[1:2]==['draw']: draw(sys.argv[2:])
