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
CL="an adult princess aged twenty-five, very long straight golden blonde hair reaching the waist, lavender-grey fitted long-sleeved coat ending at the hips, silver forearm guards, dark violet gloves, long white front panel over dark navy trousers, dark violet ankle boots, narrow crimson red cape hanging behind"
LY={'doulunL':DU,'priestL':PR,'monkL':MO,'abbotL':AB}
TEXT={**{n:N.PX+N.LIE+t+'.'+ONE for n,t in LY.items()},
 'patiaK':N.PX+"One single adult character kneeling on both knees on the ground, seen from the side facing left, sitting back on her heels, upper body leaning forward a little, both arms stretched out forward and down to hold a hand, looking down with a worried face. Character: "+PA+'.'+ONE,
 'doulunS':N.PX+"One single adult character sitting on the ground, seen from the side facing left, back slightly bent, knees raised, forearms resting on the knees, head lowered, grim silent face. Character: "+DU+'.'+ONE,
 'abbotK':N.PX+"One single old character kneeling on both knees on the ground, seen from the side facing left, exhausted, upper body bent forward, head hanging a little, one hand on the ground. Character: "+AB+'.'+ONE,
 'spirit':"Pixel art style. Painterly 16-bit JRPG apparition sprite, a single tall winged spirit woman floating in the air, front view, completely white and pale ice blue like glowing mist, two large slender curved feathered wings raised upward on both sides, very long flowing hair, long modest flowing robe with wide sleeves that dissolves into wisps of light at the bottom without feet, calm face with closed eyes, hands folded at the chest. Plain flat solid black background, no text, no border.",
 'claireF':N.PX+"One single adult character standing with bent knees, seen from the side facing left, terrified, shoulders hunched, head ducked, both hands pressed over her face covering her eyes, elbows up in front of the chest, her long hair swinging back to the right. Character: "+CL+'.'+ONE,
 'doulunX':N.PX+"One single adult character seen from the side facing left, leaning his back against an invisible wall on the right, both arms crossed over his chest, one knee bent with the sole of that foot resting against the wall behind him, cold bored face. Character: "+DU+'.'+ONE,
 'patiaS':N.PX+"One single adult character sitting on an invisible high seat, seen from the side facing left, back straight, thighs horizontal, both lower legs dangling straight down, one hand resting on the seat beside her hip, sulking face looking away. Character: "+PA+'.'+ONE,
 'alusZ':N.PX+"One single adult character sitting on the ground asleep, seen from the side facing left, back slightly bent, knees raised, forearms resting on the knees, head bowed deeply, eyes closed, peaceful tired face. Character: an adult holy knight aged twenty-four, glossy short straight black hair, high dark teal cloth collar, polished silver steel breastplate and pauldrons, crimson red tunic ending at the hips, brown belt with a square gold buckle, white sleeves, white trousers, tall white leather boots."+ONE,
 'claireZ':N.PX+"One single adult character sitting on the ground asleep, seen from the side facing left, back slightly bent, knees drawn up, hands resting on the knees, head bowed, eyes closed, peaceful face, long hair falling to the ground behind her. Character: "+CL+'.'+ONE,
 'patiaC':N.PX+"One single adult character crouching down low on both feet, seen from the side facing left, knees deeply bent, upper body leaning forward, one arm stretched out pointing forward and down, the other hand on the knee, excited curious face looking down. Character: "+PA+'.'+ONE,
 'hyumiS':N.PX+"One single twelve-year-old boy king sitting upright on an invisible seat, front view facing the viewer, knees together bent forward, feet hanging down, both hands on his knees, anxious worried face with eyebrows pulled down. Character: a twelve-year-old boy, short golden blond hair with full bangs, high dark green standing collar with white lace, crimson red coat with gold trim, dark green knee breeches, golden boots, long narrow dusty violet stole with gold hem hanging down the front."+ONE,
 'undine':"Pixel art style. Painterly 16-bit JRPG apparition sprite, a single tall gentle water spirit mermaid floating in the air, front view, translucent glowing pale aqua green like clear water, very long flowing hair like water, modest flowing dress of water and foam covering the whole torso, long slender curved fish tail with a wide fin instead of legs, both arms held forward and open at chest height, calm smiling face. Plain flat solid black background, no text, no border."}
SEED={n:9400+i for i,n in enumerate(TEXT)}; ST={'claireF':.7,'doulunX':.66,'patiaS':.66,'patiaK':.62,'doulunS':.66,'abbotK':.78,'spirit':1,'alusZ':.66,'claireZ':.66,'patiaC':.64,'hyumiS':.78}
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
    new(d,p,B,one); new2(cut)
    f=cut(Image.open(PP+'abbot_9203.png')).crop((470,40,760,704)); cv=N.new(); up=N.part(f,0,430); d2=ImageDraw.Draw(cv); d2.polygon([(560,520),(690,520),(790,640),(800,690),(520,690),(530,600)],fill=(222,220,230),outline=(40,34,40),width=4); N.put(cv,up,610,560,16,pivot=(150,420)); cv.save(D+'rough_abbotK.png')
def new(d,p,B,one):                                       # 第二十四段以後：克蕾亞摀臉、多倫抱胸靠著、派蒂亞坐在樹枝上
    c=B.rig('claire',B.CL); one('claireF',c(lean=-10,h=.84,feet=((-40,0),(56,0)),near=(92,122,None),far=(100,112,None),head=-4,top=True)); one('doulunX',d(lean=9,h=.95,feet=((-34,0),(52,96)),near=(-20,112,None),far=(0,100,None),head=-6)); one('patiaC',p(lean=-34,h=.40,feet=((-40,0),(40,14)),near=(64,8,None),far=(24,40,None),head=6)); one('patiaS',p(lean=2,h=.54,feet=((-120,0),(-96,8)),near=(-16,14,None),far=(20,30,None),head=0))
def new2(cut):                                            # 影片 7 以後：坐著睡的阿路思、克蕾亞，坐在王座上的修米絲
    import battle as B,actors as A; c,a=B.rig('claire',B.CL),B.rig('alus',B.AL); sh=lambda c:c.crop(c.getbbox())
    for n,q in (('alusZ',a(lean=-12,h=.34,feet=((-150,0),(-120,0)),near=(46,40,None),far=(52,36,None),head=-14)),('claireZ',c(lean=-10,h=.34,feet=((-140,0),(-112,0)),near=(46,40,None),far=(52,36,None),head=-12))): q=sh(q); cv=N.new(); cv.paste(q,(608-q.width//2,690-q.height),q); cv.save(D+f'rough_{n}.png')
    f=cut(Image.open(PP+'hyumi_9232.png')).crop((40,40,390,704)); cv=N.new(); q=N.part(f,0,520); g=f.crop((0,520,350,664)); q.paste((0,0,0,0),(0,500,350,664)); t=f.crop((0,440,350,664)).resize((350,170)); cv.paste(t,(433,500),t); cv.paste(q,(433,20),q); cv.save(D+'rough_hyumiS.png')
def draw(names):
    os.chdir('C:/Users/user/ai-draw'); sys.path.insert(0,'.'); import cool
    for n in names or TEXT:
        out=f'sw/dn/{n}_{SEED[n]}.png'
        if os.path.exists(out): continue
        img=[] if n in('spirit','undine') else ['-i',f'sw/dn/rough_{n}.png','--strength',str(ST.get(n,.74))]; W,H=(704,960) if n in('spirit','undine') else (1216,704)
        cool.wait(72,120); t=time.time(); r=subprocess.run(['C:/Users/user/ai-draw/bin/sd-cli.exe','--diffusion-model','models/z.gguf','--llm','models/qwen3-4b.gguf','--vae','models/ae.safetensors','--lora-model-dir','models/lora','-p',TEXT[n]+' <lora:pixel:0.4>','--cfg-scale','1.0','--steps','14' if img else '10','-W',str(W),'-H',str(H),*img,'--diffusion-fa','--offload-to-cpu','-s',str(SEED[n]),'-o',out],capture_output=True,text=True,errors='ignore')
        print(n,'ok' if r.returncode==0 else r.stderr[-400:],round(time.time()-t),'s',cool.temp(),'C',flush=True)
R1,R2,K0=1/6,456/437/6/.92,456/437/6                    # 縮成幾倍：骨架擺的、整塊彎的（草稿縮成 .92）、原本的
# (名字, 檔案, 縮幾倍, 縮頭：下巴 x、y、幾倍、往下幾像素收完)。順序要跟 world.js 的 POSE 一樣；L 結尾的（倒地）是 redo.py 畫的
CELLS=[('doulunL','../rd/doulunL_8501_.62',R1,None),('priestL','../rd/priestL_8601_.72',R2,None),('monkL','../rd/monkL_8701_.72',R2,None),('abbotL','../rd/abbotL_8801_.74',R2,None),('patiaK','patiaK_9404',K0,(560,385,.80,40)),('doulunS','../rd/doulunS_8901_.6',R1,None),('abbotK','../rd/abbotK_9001_.68',K0,None),('claireF','claireF_9408',K0,None),('doulunX','doulunX_9409',K0,None),('patiaS','patiaS_9410',K0,None),('alusZ','alusZ_9411',K0,None),('claireZ','claireZ_9412',K0,None),('patiaC','patiaC_9413',K0,None),('hyumiS','hyumiS_9414',K0*.86,None),('patiaL','../rd/patiaL_8511_.62',R1,None),('claireL','../rd/claireL_8511_.62',R1,None),('beggL','../rd/beggL_8601_.72',R1,None),('patiaG','patiaG',K0,None),('hyumiL','../rd/hyumiL_8651_.72',R1*.92,None),('obenL','../rd/obenL_8652_.72',R1,None),('claireK','patiaG',K0,None)]
def build():
    from people import matte,cell2; import numpy as np; FW,FH=136,112; o=Image.new('RGBA',(FW*len(CELLS),FH))
    for i,(n,f,kk,hd) in enumerate(CELLS):
        f=D+f+'.png'
        if not os.path.exists(f): print('缺',n); continue
        a,m=matte(Image.open(f)); r,g,b2=a[...,0],a[...,1],a[...,2]; k=m&~((r-g>34)&(b2-g>8)&(b2-g>(r-g)*.30)&((r>b2+12)|(n not in ('beggL','hyumiL','claireZ','claireF'))))      # 模型自己畫的紫紅色影子去掉
        if n=='patiaS': h=(g>=r)&(g>=b2)&(np.arange(a.shape[0])[:,None]<400); a=a.astype(float); a[h]=(a[h]*(.86,1.10,.90)).clip(0,255); a=a.astype('uint8')      # 頭髮調回鼠尾草綠
        if hd: import actors as A; a,k=A.smallhead(a,k,*hd)
        from scipy import ndimage as ndi; l,c=ndi.label(ndi.binary_dilation(k,iterations=3)); sz=ndi.sum(k,l,range(1,c+1)); k&=np.isin(l,1+np.where(sz>sz.max()*.06)[0]); o.paste(cell2(a,k,FW,FH,110,None,kk),(i*FW,0))
    a=np.asarray(o).copy()
    from actors import pale; import moves as MV, actors as AC      # 這幾張不用模型畫，用動作的骨架直接擺
    for n,c in MV.stills().items(): z,al=AC.shrink(c); i=[q[0] for q in CELLS].index(n)*FW; a[:,i:i+FW]=np.dstack([z.clip(0,255),(al>.5)*255.]).astype('uint8')
    i=[q[0] for q in CELLS].index('doulunS')*FW; a[100:,i+72:i+FW]=0      # 屁股底下多出來的一小塊
    for i,c in enumerate(CELLS):
        if c[0].startswith('claire'): a[:,i*136:i*136+136]=pale(a[:,i*136:i*136+136])      # 金髮跟頭像一樣淡
    i=[c[0] for c in CELLS].index('beggL')*136; c=a[:,i:i+136,:3].astype(float); r,g,b=[c[...,q] for q in range(3)]; pu=(b>r+10)&(b>g+10); sk=(r>g+20)&(g>=b-6); c=np.where(pu[...,None],c*(1.04,1.28,.98),np.where(sk[...,None],c*(1.06,1.0,.82),c)); a[:,i:i+136,:3]=c.clip(0,255)      # 貝加路思：紫袍和膚色調成跟站著的一樣
    i=[c[0] for c in CELLS].index('claireF')*136; c=a[:46,i:i+136]; r,g,b=[c[...,q].astype(int) for q in range(3)]; k=(r>120)&(r-g>70)&(r-b>30); c[k,:3]=(214,170,104)      # 臉和頭髮邊緣沾到的紅點
    i=[c[0] for c in CELLS].index('claireK')*136; c=a[:,i:i+136]; R=(c[...,0]>c[...,1]+70)&(c[...,3]>0); R[:60]=False; k=np.where(((c[...,3]>0)&~R).any(1))[0].max()-3; c[k+1:][R[k+1:]]=0; h=109-k-3; a[:,i:i+136]=np.roll(c,h,0) if h>0 else c      # 紅飾帶剪到膝蓋的高度，膝蓋才會貼著地
    a[a[...,3]==0]=0; Image.fromarray(a).save('game/assets/pose.png',optimize=True); f=D+f"spirit_{SEED['spirit']}.png"
    if os.path.exists(f):                                 # 精靈：黑底、發光的，縮小後直接用加亮的方式疊上去
        im=Image.open(f).convert('RGB').resize((176,240),Image.BOX); q=np.asarray(im).astype(float); q=np.clip(q-14,0,255); Image.fromarray(q.astype('uint8')).quantize(64,dither=0).convert('RGB').save('game/assets/spirit.png',optimize=True)
    f=D+f"undine_{SEED['undine']}.png"
    if os.path.exists(f):
        im=Image.open(f).convert('RGB').resize((176,240),Image.BOX); q=np.asarray(im).astype(float); q=np.clip(q-14,0,255); Image.fromarray(q.astype('uint8')).quantize(64,dither=0).convert('RGB').save('game/assets/undine.png',optimize=True)
if __name__=='__main__':
    if len(sys.argv)<2: build()
    if sys.argv[1:2]==['rough']: rough()
    elif sys.argv[1:2]==['draw']: draw(sys.argv[2:])
