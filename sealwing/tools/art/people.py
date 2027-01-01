# 第一章的新角色：市民團、修道院、小鎮居民。會走路的四個人（團員、迪斯伯特、黑騎士、克里斯）用 actors.py 的骨架，其他站著講話的人每人一張三面圖
# 用法（都在 sealwing/ 底下跑，前面加 uv run --no-project --with pillow --with numpy --with scipy）：
#   python tools/art/people.py rough               → 草稿 ai-draw/sw/pp/rough_名字.png
#   python tools/art/people.py draw [名字…]         → ai-draw/sw/pp/名字_種子.png，一次只畫一張（每個名字先畫第一個種子，再畫第二個）
#   python tools/art/people.py                      → game/assets/folk.png（每人 6 格：正面、側面、背面，各兩格呼吸）
import os, sys, subprocess, time; sys.path.insert(0,'tools/art')
import numpy as np
from PIL import Image, ImageDraw
from court import sh, el, folds, face, INK, SK, SKD, GO, GD, BG, PR, PX, V3
D='C:/Users/user/ai-draw/sw/pp/'; ST='C:/Users/user/ai-draw/sw/st/'
dk=lambda c,k=.68: tuple(int(v*k) for v in c); lt=lambda c,k=.4: tuple(int(v+(255-v)*k) for v in c)
# 一個人的草稿。v：f 正面、s 朝左、b 背面。top／low：上衣、下身顏色；kind：robe 長袍、gown 長裙、pants 長褲；hair：(顏色, 長短 short/long/bun/bald)；hat：none/veil/cap/hood/bonnet/point/scarf；k：身高（小孩 .74）
def doll(d,c,v,o):
    k=o.get('k',1); T,L=o['top'],o.get('low',o['top']); H,style=o.get('hair',((120,80,50),'short')); hat,hc=o.get('hat',('none',None)); kind=o['kind']; wide=o.get('w',1)
    B=684; hs=1 if k==1 else .9; hy=B-(684-190)*k; X=lambda x:c+x*wide*(k*.5+.5 if k<1 else 1); Y=lambda y:B-(684-y)*k; q=0 if v!='s' else -6
    s_=.74 if v=='s' else 1
    if style=='long' and v!='f': pass
    if style=='long' and v=='f': sh(d,[(c-70*hs,hy-40),(c+70*hs,hy-40),(c+78*hs,hy+190*k),(c-78*hs,hy+190*k)],H)
    if kind=='pants':
        for s in (-1,1):
            x=s*30*s_; sh(d,[(X(x-26),Y(500)),(X(x+26),Y(500)),(X(x+24),Y(612)),(X(x-24),Y(612))],L); sh(d,[(X(x-26),Y(600)),(X(x+26),Y(600)),(X(x+28-(10 if v=='s' else 0)),Y(680)),(X(x-30-(12 if v=='s' else 0)),Y(680))],o.get('boot',(120,80,46)))
        sh(d,[(X(-58*s_),Y(292)),(X(58*s_),Y(292)),(X(66*s_),Y(420)),(X(74*s_),Y(520)),(X(-74*s_),Y(520)),(X(-66*s_),Y(420))],T); d.rectangle((X(-64*s_),Y(424),X(64*s_),Y(444)),fill=o.get('belt',(96,60,34)),outline=INK,width=3)
    else:
        hem=1 if kind=='gown' else .96; sh(d,[(X(-50*s_),Y(300)),(X(50*s_),Y(300)),(X(52*s_),Y(410)),(X(112*hem*(.86 if v=='s' else 1)),Y(676)),(X(-112*hem*(.86 if v=='s' else 1)),Y(676)),(X(-52*s_),Y(410))],T)
        if L!=T: sh(d,[(X(-52*s_),Y(412)),(X(52*s_),Y(412)),(X(112*(.86 if v=='s' else 1)),Y(676)),(X(-112*(.86 if v=='s' else 1)),Y(676))],L)
        folds(d,c,(-44,-18,14,42),Y(440),Y(668),dk(L),1.8); d.line([(X(-52*s_),Y(414)),(X(52*s_),Y(414))],fill=o.get('belt',GO),width=10)
    if 'apron' in o and v!='b': sh(d,[(X(-34),Y(350)),(X(34),Y(350)),(X(52),Y(610)),(X(-52),Y(610))],o['apron'],3)
    if 'cape' in o: sh(d,[(X(-60*s_),Y(292)),(X(60*s_),Y(292)),(X(96*s_),Y(o.get('capey',430))),(X(-96*s_),Y(o.get('capey',430)))],o['cape']); d.line([(X(-94*s_),Y(o.get('capey',430)-6)),(X(94*s_),Y(o.get('capey',430)-6))],fill=o.get('trim',GO),width=9)
    arm=o.get('arm',T)
    if 'cape' not in o or o.get('capey',430)<400:
        for s in ((-1,1) if v!='s' else (0,)):
            x=s*78 if v!='s' else -4; sh(d,[(X(x-20),Y(306)),(X(x+20),Y(306)),(X(x+s*10+20),Y(480)),(X(x+s*10-20),Y(480))],arm); el(d,X(x+s*10)-17,Y(476),X(x+s*10)+17,Y(476)+36*max(k,.8),SK,3)
    # 頭
    r=74*hs
    if v=='b':
        el(d,c-r,hy-84*hs,c+r,hy+88*hs,H if style!='bald' else SK)
        if style=='long': sh(d,[(c-r,hy),(c+r,hy),(c+r+8,hy+(210 if hat=='none' else 150)*k),(c-r-8,hy+(210 if hat=='none' else 150)*k)],H); folds(d,c,(-44,-14,16,46),hy,hy+190*k,dk(H),1.05,6)
        if style=='bald': sh(d,[(c-r,hy+10),(c+r,hy+10),(c+r*.8,hy+80*hs),(c-r*.8,hy+80*hs)],H)
    elif v=='s':
        el(d,c-r+4,hy-78*hs,c+r-20,hy+80*hs,SK); sh(d,[(c-r+6,hy+4),(c-r-12,hy+36),(c-r+8,hy+42)],SK,3); d.ellipse((c-60,hy+6,c-44,hy+30),fill=o.get('eye',(70,80,110))); d.line([(c-68,hy-6),(c-40,hy-8)],fill=dk(H),width=6); d.line([(c-66,hy+58),(c-48,hy+56)],fill=(170,96,90),width=4)
        if style!='bald': sh(d,[(c-r+8,hy-36),(c-30,hy-84*hs),(c+34,hy-86*hs),(c+r+4,hy-34),(c+r+4,hy+50),(c+40,hy+80*hs),(c+8,hy+40),(c-6,hy-24),(c-44,hy-20)],H)
        else: sh(d,[(c+6,hy-10),(c+r,hy-20),(c+r-4,hy+60),(c+22,hy+76)],H)
        if style=='long': sh(d,[(c+4,hy),(c+r+6,hy-10),(c+r+22,hy+200*k),(c+20,hy+200*k)],H)
        if style=='bun': el(d,c+48,hy-60,c+112,hy+4,H)
    else:
        face(d,c,hy,o.get('eye',(70,80,110)),dk(H)) if k==1 else (el(d,c-60,hy-70,c+60,hy+70,SK),[el(d,c+s*26-11,hy+4,c+s*26+11,hy+30,o.get('eye',(70,80,110)),3) for s in (-1,1)],d.line([(c-10,hy+50),(c+10,hy+50)],fill=(176,96,92),width=4))
        if style!='bald': sh(d,[(c-r,hy+30),(c-r+2,hy-44),(c-32,hy-90*hs),(c+32,hy-90*hs),(c+r-2,hy-44),(c+r,hy+30),(c+r*.72,hy-14),(c+26,hy-34),(c-8,hy-16),(c-r*.72,hy-10)],H)
        else: [sh(d,[(c+s*58,hy-16),(c+s*78,hy+6),(c+s*66,hy+50),(c+s*52,hy+20)],H,3) for s in (-1,1)]
        if style=='bun': el(d,c-34,hy-124*hs,c+34,hy-70*hs,H)
    if 'beard' in o and v!='b': sh(d,[(c-46+q*4,hy+36),(c+46+q*5,hy+36),(c+30+q*5,hy+o['beard']),(c+q*6,hy+o['beard']+26),(c-30+q*5,hy+o['beard'])],H); d.line([(c-9+q*6,hy+58),(c+9+q*6,hy+58)],fill=(150,84,80),width=4)
    if hat=='cap': sh(d,[(c-78,hy-30),(c-66,hy-84),(c,hy-104),(c+66,hy-84),(c+78,hy-30)],hc); d.line([(c-78,hy-32),(c+78,hy-32)],fill=o.get('trim',GO),width=9)
    if hat in('veil','hood','scarf'):
        n={'veil':200,'hood':120,'scarf':96}[hat]*k
        if v=='f': sh(d,[(c-58,hy+20),(c-52,hy-46),(c,hy-66),(c+52,hy-46),(c+58,hy+20),(c+62,hy+n),(c+98,hy+n),(c+88,hy-20),(c+62,hy-86),(c,hy-108),(c-62,hy-86),(c-88,hy-20),(c-98,hy+n),(c-62,hy+n)],hc)
        if v=='s': sh(d,[(c-44,hy-50),(c-20,hy-104),(c+40,hy-104),(c+88,hy-40),(c+96,hy+n),(c-6,hy+n),(c+8,hy+50),(c-6,hy-34)],hc)
        if v=='b': sh(d,[(c-88,hy-20),(c-60,hy-90),(c,hy-108),(c+60,hy-90),(c+88,hy-20),(c+98,hy+n),(c-98,hy+n)],hc)
        if v!='b' and hat!='hood': d.line([(c-50+q*3,hy-52),(c+q,hy-72),(c+(50 if v=='f' else 30),hy-52)],fill=o.get('trim',lt(hc)),width=9)
    if hat=='bonnet': sh(d,[(c-82,hy-10),(c-76,hy-76),(c-30,hy-112),(c+30,hy-112),(c+76,hy-76),(c+82,hy-10),(c+50,hy-46),(c,hy-54),(c-50,hy-46)],hc); d.line([(c-80,hy-16),(c,hy-56),(c+80,hy-16)],fill=dk(hc,.86),width=8)
    if hat=='point': sh(d,[(c-120,hy-34),(c-60,hy-56),(c-34,hy-112),(c+40,hy-150),(c+84,hy-128),(c+48,hy-104),(c+60,hy-56),(c+120,hy-34),(c,hy-16)],hc)
    if 'prop' in o: o['prop'](d,c,v,X,Y)
def basket(d,c,v,X,Y): x=c+(40 if v=='f' else -70 if v=='s' else -40); el(d,x-44,430,x+44,500,(168,120,64)); [el(d,x-36+i*22,410+(i%2)*10,x-12+i*22,434+(i%2)*10,[(230,90,110),(250,220,110),(240,240,250)][i%3],2) for i in range(4)]
def spear(d,c,v,X,Y):
    x=c+(-100 if v=='f' else 100 if v=='b' else -70); d.line([(x,682),(x,120)],fill=INK,width=14); d.line([(x,680),(x,120)],fill=(150,110,60),width=8); sh(d,[(x-14,130),(x,60),(x+14,130)],(220,226,236),3)
    if v!='b': y=c+(96 if v=='f' else 30); sh(d,[(y-44,390),(y+44,390),(y+44,480),(y,560),(y-44,480)],(70,110,190)); d.line([(y,396),(y,548)],fill=GO,width=8); d.line([(y-40,440),(y+40,440)],fill=GO,width=8)
def brush(d,c,v,X,Y):
    if v=='b': return
    x=c+(92 if v=='f' else -40); d.line([(x,500),(x+20,430)],fill=(120,80,40),width=8); el(d,c-120 if v=='f' else c-90,440,c-60 if v=='f' else c-30,490,(196,150,96),3)
W_,CR,GR=(240,238,244),(236,222,180),(150,150,156)
SPEC=dict(
priest=(dict(kind='robe',top=(236,230,214),cape=(244,240,228),capey=390,hair=((120,86,56),'short'),hat=('cap',(244,240,228)),belt=GO),'a middle-aged clergyman, plain long cream white floor-length robe that hides the feet, short cream shoulder cape with a thin gold trim, round flat cream white cap with a gold band, short brown hair, clean-shaven calm face, empty hands hanging at the sides.'),
nun=(dict(kind='robe',top=W_,hair=((206,176,120),'short'),hat=('veil',W_),belt=(150,196,160),trim=(150,196,160)),'a gentle adult nun in her thirties, long plain white floor-length habit that hides the feet, white veil covering her hair and falling over the shoulders with a pale green band across the forehead, pale green cord belt, kind calm mature face, hands hanging at the sides. Modest.'),
monk=(dict(kind='robe',top=(224,222,214),hair=((150,104,60),'short'),belt=(120,160,130),cape=(236,234,228),capey=370,trim=(150,196,160)),'a young adult monk in his early twenties, short tidy light brown hair, honest nervous face, plain long off-white floor-length robe that hides the feet, short white shoulder cape with a pale green trim, green cord belt.'),
abbot=(dict(kind='robe',top=(232,230,238),hair=((240,240,244),'short'),beard=110,cape=(214,222,212),capey=420,trim=(120,170,130)),'a warm-hearted old abbot in his seventies, thick white hair, white bushy eyebrows and a full short white beard, laughing wrinkles around the eyes, long white floor-length robe that hides the feet, sage green shoulder cape with a gold and green trim, simple wooden pendant on a cord.'),
raya=(dict(kind='robe',top=(214,212,222),hair=((230,230,236),'short'),hat=('veil',(228,226,236)),belt=(150,130,170),trim=(170,150,190),w=1.05),'a tiny very old nun aged eighty, deeply wrinkled friendly face, small round spectacles, white hair under a pale lavender-grey veil, long pale grey-lavender floor-length habit that hides the feet, slightly stooped shoulders, hands folded.'),
suesa=(dict(kind='robe',top=CR,hair=((228,190,104),'short'),hat=('veil',(246,238,210)),cape=(246,238,210),capey=380,belt=GO),'a serious adult church sister in her thirties, long pale cream yellow floor-length vestment that hides the feet with gold trim, cream shoulder cape, cream veil with a gold band, a few strands of blond hair, calm mature face, hands folded in front.'),
mage=(dict(kind='robe',top=(66,72,104),hair=((40,40,54),'short'),hat=('hood',(54,60,92)),belt=(150,130,180),trim=(110,110,150)),'a sinister adult sorcerer, long dark slate blue floor-length hooded robe that hides the feet, deep hood shading the upper half of his pale gaunt face, thin purple trim, wide sleeves, hands hidden.'),
evan=(dict(kind='robe',top=(150,140,196),hair=((236,236,242),'long'),beard=150,hat=('point',(120,108,176)),belt=GO),'a stubborn old wizard in his seventies, tall pointed soft lavender wizard hat with a wide brim, very long white beard and long white hair, long lavender floor-length robe that hides the feet, gold cord belt.'),
smith=(dict(kind='robe',top=(206,206,216),hair=((170,170,180),'bald'),beard=90,apron=(120,86,56),belt=(90,60,40)),'a grumpy old alchemist in his sixties, bald on top with bushy grey hair at the sides, thick grey moustache and short beard, round goggles pushed up on the forehead, long pale grey robe that hides the feet, scorched brown leather apron.'),
witch=(dict(kind='robe',top=(134,84,144),hair=((206,120,160),'long'),hat=('point',(120,64,132)),belt=GO),'a cheerful adult sorceress in her thirties, large floppy purple witch hat with a wide brim, long wavy rose pink hair, long modest plum purple floor-length robe that hides the feet, gold cord belt.'),
wife=(dict(kind='gown',top=(220,170,176),low=(236,200,202),apron=W_,hair=((176,120,74),'short'),hat=('bonnet',W_),arm=W_,belt=(170,110,120)),'a friendly plump housewife in her forties, white ruffled mob cap over light brown hair, modest dusty pink long floor-length dress with long white sleeves, clean white apron, warm smile.'),
maid=(dict(kind='gown',top=(110,136,190),low=(130,158,208),apron=W_,hair=((190,172,220),'long'),arm=W_,belt=(70,90,140)),'a young adult townswoman aged twenty-two, long straight pale lavender hair with a white hairband, modest long blue floor-length dress with white long sleeves, white apron, tired polite smile.'),
lida=(dict(kind='gown',top=(120,150,96),low=(150,176,120),hair=((206,130,80),'long'),hat=('scarf',(240,236,226)),arm=W_,prop=basket,belt=(90,110,70)),'a cheerful young adult flower seller aged twenty, white headscarf over long auburn hair, modest long moss green floor-length dress with white long sleeves, holding a round wicker basket full of red, yellow and white flowers.'),
elicia=(dict(kind='gown',top=(196,190,230),low=(226,222,244),hair=((186,176,224),'long'),belt=GO,arm=(236,234,248)),'a proud spoiled noble lady aged twenty-three, very long straight silvery lavender hair with a small jewelled hair clip, slim mature face with half-closed haughty eyes, elegant modest pale lavender and white floor-length gown with long sleeves, high collar and gold embroidery.'),
rosa=(dict(kind='gown',top=(196,50,52),low=(214,70,64),hair=((232,120,130),'bun'),belt=GO,arm=(236,200,190)),'a glamorous confident adult woman in her thirties, rose pink hair pinned up in a bun with a flower, modest long crimson red floor-length dress with a high collar and long sleeves, white lace shawl over the shoulders, playful smile.'),
girl=(dict(kind='gown',top=(60,62,76),low=(72,74,90),apron=W_,hair=((150,84,60),'bun'),belt=(40,40,52)),'an adult tavern waitress in her twenties, reddish brown hair in a neat bun, modest long black floor-length dress with long sleeves, long white apron, white collar, composed face.'),
man=(dict(kind='pants',top=(150,130,90),low=(120,104,84),arm=W_,hair=((112,74,48),'short'),boot=(96,64,40)),'an ordinary adult townsman in his thirties, short brown hair, light stubble, open olive brown vest over a white long-sleeved shirt, brown trousers, plain leather shoes, standing with arms at the sides.'),
elder=(dict(kind='pants',top=(110,124,146),low=(110,100,90),hair=((214,212,210),'short'),beard=96,hat=('cap',(120,96,70)),trim=(90,70,50),boot=(84,60,42)),'an old townsman in his sixties, flat brown wool cap, grey hair and short grey beard, blue-grey long wool coat reaching the knees, brown trousers, leather shoes, slightly bent back.'),
keeper=(dict(kind='pants',top=(236,232,222),low=(110,84,60),arm=W_,apron=(150,96,56),hair=((226,186,92),'short'),boot=(84,56,38)),'a sturdy friendly shopkeeper in his forties, short blond hair and blond moustache, white shirt with rolled-up sleeves, brown leather apron, brown trousers, leather shoes.'),
painter=(dict(kind='pants',top=(206,196,220),low=(90,90,120),hair=((230,190,90),'long'),hat=('cap',(140,50,60)),trim=(110,40,50),prop=brush,boot=(80,60,50)),'a lanky absent-minded painter in his thirties, soft dark red beret, long blond hair tied loosely at the back, pale lavender smock with small paint stains, dark blue trousers, holding a paintbrush and a small wooden palette.'),
maris=(dict(kind='robe',top=(196,160,84),hair=((90,66,44),'short'),hat=('hood',(180,140,66)),belt=(90,60,36),trim=(120,86,40)),'a sly adult information broker in his forties, ochre yellow hooded travelling cloak reaching the ground and hiding the feet, hood up, crooked knowing grin, thin moustache, small pouches on the belt.'),
clerk=(dict(kind='pants',top=(70,84,120),low=(60,60,76),hair=((90,70,60),'bald'),cape=(236,232,226),capey=330,trim=(200,196,190),w=1.16,boot=(50,44,44)),'a pompous fat government clerk in his fifties, bald on top with dark hair at the sides, small round spectacles, double chin, navy blue formal long coat with brass buttons, wide white collar, dark trousers, black shoes.'),
guard=(dict(kind='pants',top=(200,206,220),low=(70,90,150),arm=(200,206,220),hair=((60,50,50),'short'),hat=('cap',(200,206,220)),trim=(70,110,190),prop=spear,boot=(170,176,190)),'a stern adult castle gate guard, polished silver steel helmet with a blue band, silver steel breastplate over a royal blue tunic, steel greaves, holding a tall spear upright in one hand and a blue kite shield with a gold cross in the other.'),
boy=(dict(kind='pants',k=.74,top=(224,196,130),low=(130,104,80),arm=W_,hair=((236,196,100),'short'),boot=(110,76,46)),'a lively seven-year-old village boy, small child body, messy blond hair, white long-sleeved shirt with a mustard yellow vest, brown knee-length trousers, brown shoes.'),
kid=(dict(kind='pants',k=.74,top=(110,146,120),low=(120,100,80),arm=W_,hair=((120,80,54),'short'),boot=(100,70,46)),'a mischievous eight-year-old village boy, small child body, tousled brown hair, freckles, white long-sleeved shirt with a green vest, brown knee-length trousers, brown shoes.'),
sina=(dict(kind='gown',top=(238,236,232),low=(240,238,234),hair=((236,204,104),'long'),cape=(130,166,210),capey=400,arm=(130,166,210),belt=(210,206,200)),'a frail gentle adult young woman aged twenty, very long straight golden blond hair, modest plain white floor-length nightgown with a square neckline, soft light blue knitted cardigan over it, tired sad face, hands folded in front.'),
# 第二批：皇宮政變以後的人
aubon=(dict(kind='robe',top=(206,200,214),cape=(238,236,244),capey=470,hair=((232,212,150),'long'),beard=130,belt=GO,arm=(196,140,80)),'a powerful scheming duke in his fifties, lean long face, pale golden shoulder-length hair combed back, very long thick pointed golden beard reaching down to the middle of the chest, full golden moustache, sharp cold eyes, white long cape with a gold border over an ornate embroidered gold and orange floor-length coat, light blue silk neckcloth, wide jewelled gold belt, hands folded.'),
oden=(dict(kind='robe',top=(150,26,34),low=(150,26,34),cape=(168,34,40),capey=440,hair=((190,190,200),'short'),hat=('cap',(150,24,32)),belt=GO,trim=GO),'an imposing sinister archbishop in his fifties, large soft dark crimson beret-like hat with a triangular gold plate on the front, short silver-grey hair, stern hollow cheeks, crimson cape with a wide gold border over a long dark crimson floor-length vestment with a gold embroidered panel down the front.'),
und1=(dict(kind='pants',top=(176,146,84),low=(110,92,70),arm=(214,196,160),hair=((80,66,58),'short'),boot=(104,72,44)),'a tough scruffy adult man of the underground slums aged twenty-eight, messy dark grey-brown hair, stubble, short belted ochre tunic with frayed edges, white cloth bandages wrapped around both forearms, brown trousers, worn leather boots, wary eyes.'),
und2=(dict(kind='pants',top=(222,206,172),low=(140,116,82),arm=(222,206,172),hair=((226,192,104),'short'),boot=(120,84,52)),'a lean cheeky adult man of the underground slums aged twenty-five, short blond hair, patched beige sleeveless tunic with a rope belt, white cloth bandages around the forearms, rolled-up brown trousers, worn leather boots.'),
old=(dict(kind='robe',top=(170,160,156),cape=(120,88,62),capey=560,hair=((226,224,222),'short'),beard=80,belt=(90,64,44),trim=(90,64,44)),'a wise bent old man in his eighties, former king of the thieves, short white hair and short white beard, deep wrinkles, long worn brown overcoat over a grey floor-length robe, one hand resting on a plain wooden walking stick.'),
buck=(dict(kind='pants',top=(236,232,226),low=(120,110,110),arm=(236,232,226),cape=(228,212,160),capey=600,trim=(196,172,110),hair=((240,190,70),'short'),boot=(130,130,140)),'a stern strong-willed knight commander aged thirty-three, thick bright golden yellow bowl-shaped hair with centre-parted bangs covering the ears, tanned skin, narrow stern eyes, long pale cream yellow cape down to the calves with a crimson lion emblem on the back, dark reddish brown high collar, white surcoat with crossed red and brown leather belts, grey steel boots.'),
hyumi=(dict(kind='pants',k=.82,top=(160,40,44),low=(50,110,112),arm=(160,40,44),cape=(40,96,98),capey=400,trim=GO,hair=((240,204,110),'short'),boot=(206,160,70)),'a twelve-year-old boy king, small child body, short golden blond hair with thick bangs down to the ears, large anxious grey-blue eyes, dark teal high standing collar with white lining, crimson red formal coat with gold trim reaching the knees, small red jewel at the white collar, teal trousers, golden boots.'),
clown=(dict(kind='robe',top=(150,146,176),hair=((226,190,96),'short'),hat=('point',(120,120,160)),belt=(200,60,60),w=1.1),'a chubby short street clown, face painted white with a round red nose and a wide painted smile, blond curls, blue-grey jester hat with a red ball and a white ball, loose grey-violet costume with a big white ruffled collar and large red buttons.'),
lina=(dict(kind='gown',top=(40,120,122),low=(56,140,140),hair=((84,56,120),'long'),belt=GO,arm=(230,226,236)),'a beautiful calm adult female storyteller aged twenty-seven, very long straight deep purple hair, thin golden circlet on her forehead, modest long teal floor-length dress with white long sleeves and gold trim, gentle smile.'),
jessica=(dict(kind='gown',top=(60,140,136),low=(80,156,150),apron=W_,hair=((238,206,110),'long'),arm=W_,belt=(50,100,100)),'a worried adult townswoman aged twenty-four, long straight golden blond hair with a white hairband, modest long teal floor-length dress with white long sleeves, white apron.'),
gari=(dict(kind='robe',top=(236,224,190),cape=(244,234,204),capey=430,hair=((240,240,240),'short'),beard=140,hat=('cap',(240,222,160)),trim=GO,belt=GO),'a dignified church elder in his seventies, small round pale gold skullcap with a cross, white eyebrows and a long white beard, long cream beige floor-length vestment with a wide gold-trimmed shoulder cape and a golden tasselled stole.'),
serin=(dict(kind='gown',top=(196,226,212),low=(206,234,220),hair=((240,234,214),'long'),belt=(150,190,176),arm=(186,218,204)),'a beautiful calm distant adult woman aged twenty-six, very long straight creamy ivory-white hair parted in the middle reaching her waist, calm grey-blue eyes, modest long pale mint green floor-length dress with long sleeves and a high teal collar, standing very straight.'),
begg=(dict(kind='robe',top=(92,72,132),low=(92,72,132),hair=((236,236,240),'short'),hat=('hood',(82,62,122)),belt=(60,44,90),trim=(130,110,170)),'a confused anxious old wizard in his late sixties, long dusty deep purple hooded robe that hides the feet, hood up around his head, a little white hair on the forehead, grey-white knitted eyebrows, deeply wrinkled worried face, corners of the mouth turned down, wide sleeves, clean-shaven.'),
ding=(dict(kind='pants',top=(222,184,84),low=(120,88,60),arm=(222,184,84),beard=110,hair=((110,72,44),'short'),boot=(96,62,38)),'a gruff burly farmer in his forties, messy dark brown hair, big bushy brown beard, mustard yellow long-sleeved tunic with a wide leather belt, brown trousers, tall dark brown leather boots.'),
granny=(dict(kind='gown',top=(130,120,176),low=(146,136,190),apron=W_,hair=((206,206,212),'bun'),hat=('bonnet',W_),arm=(130,120,176),belt=(90,80,130)),'a tiny friendly grandmother aged seventy-five, white lace mob cap over grey hair, squinting eyes without glasses, modest long violet-blue floor-length dress, white apron, holding a piece of yellow knitting.'),
gyp=(dict(kind='pants',top=(232,220,190),low=(116,88,62),arm=(232,220,190),hair=((56,48,48),'short'),hat=('scarf',(240,238,230)),belt=(120,72,40),boot=(96,68,44)),'a tough adult male gypsy wanderer aged thirty, black hair under a white cloth headband with one white feather, loose cream shirt, wide brown leather belt, brown trousers, short leather boots, tanned skin, suspicious eyes.'),
gypw=(dict(kind='gown',top=(206,60,60),low=(196,54,56),hair=((70,50,46),'long'),hat=('scarf',(242,238,230)),arm=(238,226,206),belt=GO),'an adult gypsy woman in her thirties, white headscarf over long dark wavy hair, modest long red floor-length dress with cream long sleeves, colourful shawl, golden earrings, warm tired smile.'),
shaman=(dict(kind='robe',top=(236,190,206),hair=((120,70,90),'long'),hat=('point',(224,140,170)),belt=GO,trim=(240,220,230)),'a mysterious adult female fortune teller in her forties, tall pointed pink hat with a wide brim, long dark reddish hair, modest long pink and white floor-length robe with long sleeves, bead necklace, knowing smile.'),
frans=(dict(kind='pants',top=(232,226,204),low=(226,222,212),arm=(232,226,204),hair=((236,210,140),'short'),belt=(120,84,50),boot=(130,90,56)),'a panting frightened young adult man aged twenty-three, coachman and messenger, short pale golden hair, cream belted tunic, off-white trousers, brown leather boots.'),
simi=(dict(kind='pants',k=.68,top=(236,200,90),low=(90,140,80),arm=(236,200,90),hair=((150,110,190),'short'),boot=(50,46,50)),'a tearful six-year-old village boy, small child body, short purple hair, yellow long-sleeved shirt, green knee-length trousers, black shoes.'),
tail=(dict(kind='gown',k=.72,top=(214,90,96),low=(222,110,112),apron=W_,arm=W_,hair=((240,206,110),'long'),belt=(160,60,70)),'a seven-year-old village girl, small child body, golden blond hair in two long side ponytails with white ribbons, modest long red dress with white long sleeves and a white apron, holding nothing.'),
# 第三批：首都被攻破以後
oben=(dict(kind='pants',top=(232,226,214),low=(214,208,200),arm=(226,220,210),cape=(242,240,244),capey=610,trim=GO,hair=((240,202,96),'long'),beard=92,boot=(210,168,70)),'a proud tall knight grand commander in his fifties, long wavy golden blond hair falling to the shoulders, full golden moustache and short golden beard, tanned mature face with wrinkles, ornate white plate armour with dark blue enamel panels and gold filigree, long plain white cape hanging from both shoulders down to the calves with a thin gold border, white trousers, golden greaves and boots, white gloves, empty hands.'),
anni=(dict(kind='pants',top=(122,84,54),low=(104,76,54),arm=(240,238,232),hair=((116,76,48),'short'),boot=(70,48,36)),'a nervous loyal adult palace secretary aged thirty, short neat light brown hair, narrow eyes, clean-shaven slim face, white long-sleeved shirt with rolled cuffs under a fitted brown waistcoat, brown trousers, dark brown leather shoes, arms folded across the chest.'),
isol=(dict(kind='gown',top=(244,244,250),low=(248,248,252),hair=((226,226,238),'long'),belt=(214,210,226),arm=(244,244,250)),'a tall serene saintly adult woman like a marble statue, extremely long straight silver white hair flowing down her back all the way to the ground, calm sorrowful mature face with half-closed pale blue eyes, modest pure white draped floor-length robe with a closed round neckline, long wide sleeves and many soft folds that hides the feet, both hands folded in front of the waist.'),
hasi=(dict(kind='robe',top=(238,238,246),hair=((214,216,230),'long'),belt=(206,204,222),arm=(238,238,246)),'a tall serene saintly adult man like a marble statue, extremely long straight silver white hair flowing down his back all the way to the ground, calm worried mature masculine face with pale blue eyes and a defined jaw, clean-shaven, pure white draped floor-length robe with a closed high neckline, long wide sleeves and many soft folds that hides the feet, a white mantle over one shoulder, arms hanging at the sides.'),
rio=(dict(kind='robe',top=(206,198,220),hair=((236,236,244),'short'),belt=GO),'（里歐：用 redo.py 畫好的那張三面圖，跟書房裡的同一個人）'),
# 第四批：馬達里的馬克斯、賢人、西卡拉、塔裡夢到的人
max=(dict(kind='robe',top=(214,206,226),low=(214,206,226),cape=(244,242,246),capey=372,trim=(190,180,210),hair=((244,212,120),'long'),belt=(150,130,170)),'a gentle shy adult male scholar aged thirty, long straight pale golden blond hair down to the chest, both eyes calmly closed, slim mature masculine face with a defined jaw, thick white scarf wrapped around his neck, long plain pale lavender grey floor-length scholar robe with long sleeves that hides the feet, empty hands hanging at the sides.'),
emil=(dict(kind='gown',top=(240,242,240),low=(246,248,246),hair=((176,216,176),'long'),belt=(190,214,190),arm=(240,242,240)),'a calm kind adult woman aged twenty-five, very long straight pale mint green hair reaching her waist, soft grey-green eyes, modest plain long white floor-length dress with a high collar and long sleeves, thin pale green sash, hands hanging at the sides.'),
hali=(dict(kind='robe',top=(206,222,206),hair=((240,240,244),'long'),beard=130,cape=(224,232,220),capey=400,trim=(150,176,140),belt=(140,110,70)),'a hot-tempered tough old sage in his seventies, long white hair tied back, thick white eyebrows, long white beard, sun-tanned wrinkled face with a bold grin, pale green white long floor-length robe with wide sleeves and a brown rope belt, short pale shoulder cape.'),
joan=(dict(kind='pants',k=.80,top=(206,222,226),low=(120,110,96),arm=(206,222,226),cape=(84,110,160),capey=360,trim=(60,80,130),hair=((96,64,48),'short'),boot=(96,70,50)),'a determined thirteen-year-old village boy, child body, short dark brown hair with long bangs, serious brown eyes, pale grey-blue long-sleeved tunic with a blue high collar, short blue shoulder cape, grey-brown trousers, brown boots.'),
josen=(dict(kind='pants',k=.80,top=(150,116,80),low=(108,92,80),arm=(226,216,196),hair=((140,92,60),'short'),boot=(90,64,44)),'a friendly fourteen-year-old village boy, child body, tousled light brown hair, white long-sleeved shirt under a brown vest, grey-brown trousers, brown boots.'),
aino=(dict(kind='pants',k=.78,top=(84,128,150),low=(112,98,84),arm=(84,128,150),hair=((88,60,56),'short'),boot=(84,60,46)),'a sulky angry twelve-year-old village boy, child body, short dark reddish brown hair, frowning, teal blue long-sleeved tunic with a leather belt, brown trousers, brown boots.'),
rad=(dict(kind='pants',top=(118,124,140),low=(96,92,100),arm=(118,124,140),hair=((66,54,50),'short'),belt=(90,60,40),boot=(70,56,48)),'a burly suspicious adult village watchman in his thirties, short dark hair, thick eyebrows, grey-blue padded long-sleeved tunic with a wide brown belt, dark grey trousers, dark leather boots, arms hanging at the sides.'),
mayor=(dict(kind='pants',top=(120,76,70),low=(92,78,76),arm=(120,76,70),hair=((224,222,220),'bald'),beard=86,belt=(200,160,80),boot=(70,50,40)),'a smiling plump village mayor in his sixties, bald on top with white hair at the sides, short white beard, wine brown long coat reaching the knees with brass buttons, cream scarf, dark trousers, black shoes.'),
tomas=(dict(kind='robe',top=(104,78,140),hair=((60,50,66),'short'),beard=90,belt=GO,trim=(180,150,90)),'a smug adult magic shop owner in his forties, slicked back dark hair, pointed dark goatee, long rich violet floor-length robe with gold trim and wide sleeves that hides the feet.'),
leiyin=(dict(kind='pants',top=(96,146,90),low=(112,98,76),arm=(226,224,206),hat=('cap',(86,136,82)),trim=(60,100,60),hair=((214,170,96),'short'),boot=(96,70,46)),'a lively young adult man aged twenty-two, soft green cap, light golden brown hair, green vest over a cream long-sleeved shirt, brown trousers, brown boots.'),
dryad=(dict(kind='gown',top=(118,164,96),low=(122,88,58),arm=(190,210,150),hair=((96,170,84),'long'),belt=(150,190,110)),'a gentle adult tree spirit woman, long hair made entirely of fresh green leaves, pale green skin, modest high-necked tunic of overlapping green leaves with long leaf sleeves, from the waist down her body is a thick brown tree trunk with bark and roots spreading on the ground instead of legs, small twigs on the shoulders.'),
teri=(dict(kind='pants',top=(104,134,190),low=(226,222,214),arm=(226,222,230),hair=((244,214,120),'short'),belt=(110,76,46),boot=(150,110,70)),'a quiet handsome young adult prince aged twenty-four, short golden blond hair with bangs over the forehead, blue eyes, pale blue jacket with a white high collar and gold trim over a white shirt, white trousers, light brown leather boots, arms at the sides.'),
qilai=(dict(kind='gown',top=(244,240,236),low=(246,242,240),hair=((244,214,110),'long'),belt=(210,190,150),arm=(244,240,236)),'a cheerful gentle adult young woman aged twenty-two, long wavy golden blond hair, warm brown eyes, soft smile, modest plain white floor-length dress with a closed round neckline and long sleeves, thin golden belt.'),
olive=(dict(kind='gown',top=(186,54,56),low=(190,60,60),hair=((240,206,110),'long'),hat=('scarf',(238,232,224)),arm=(238,230,218),apron=(232,226,216),belt=(120,40,44)),'a worldly tired adult cleaning woman in her thirties, white headscarf over long golden blond hair, modest long red floor-length dress with cream long sleeves and a cream apron, a small wry smile.'),
spark=(dict(kind='gown',k=.84,top=(246,226,130),low=(250,236,160),hair=((250,222,96),'long'),belt=(230,180,60),arm=(246,226,130)),'a proud adult lightning fairy woman, short petite body, spiky long bright golden hair standing up like lightning bolts, long pointed elf ears, sharp golden eyes, mature haughty face, modest long pale yellow floor-length dress with a zigzag golden hem, high collar and long sleeves.'),
clara=(dict(kind='gown',k=.70,top=(200,190,226),low=(214,206,236),arm=(200,190,226),hair=((246,210,110),'long'),belt=GO),'a frightened seven-year-old princess girl, small child body, long straight golden blond hair, modest pale lavender floor-length dress with long sleeves and gold trim.'),
fion=(dict(kind='robe',top=(92,72,132),hair=((70,48,40),'short'),hat=('hood',(82,62,122)),belt=(60,44,90),trim=(130,110,170)),'a serious slim handsome adult man aged twenty-eight, long dusty deep purple hooded robe that hides the feet, hood up around his head, dark brown hair with bangs parted in the middle under the hood, narrow dark eyes, clean-shaven face, wide sleeves, hands hanging at the sides.'))
READY=('oden','rio','zeal')                              # zeal：灰袍的法莉亞信徒，從菲奧林的袍子改色
SPEC['zeal']=SPEC['fion']                                     # 已經有三面圖的人（redo.py 畫的）
BIG=dict(isol=1.18,hasi=1.22)                            # 比一般人高
# 會走路的四個人：拿現成的三面圖改顏色當草稿，部位的位置才會跟骨架一樣
RIG=dict(
mil=('ianN_2601_.72',"an adult man aged thirty, citizen militia volunteer, short messy chestnut brown hair, plain honest face, dark brown leather jerkin ending at the hips over a white long-sleeved shirt, plain wide brown leather belt, white cuffs, brown gloves, off-white trousers, brown leather boots. No strap across the chest, no buttons, no pockets, no insignia.",((104,68,48),(150,98,64),None),.62),
des=('ianN_2601_.72',"an aristocratic handsome adult man aged twenty-nine, captain of a militia, golden blond hair with long bangs falling between the eyes and short at the back, narrow cold blue-grey eyes, firm jaw, open steel blue high collar, white long-sleeved shirt with a pale tan leather breastplate ending at the hips, wide brown leather belt, white gloves, steel blue-grey trousers, tall white leather boots with straps.",((240,204,96),(214,190,150),(110,132,160)),.66),
bk=('alusF',"an adult black knight, completely covered in armour: closed dark gunmetal steel great helmet with a narrow horizontal eye slit and a small crest, no face visible, dark grey-black steel breastplate, layered dark steel pauldrons, black cloth tunic ending at the hips with a dull bronze trim, dark steel bracers and gauntlets, black trousers, dark steel greaves and boots.",((58,58,70),(60,60,72),(52,52,62)),.68),
claire=('patiaMN_2701_.4',"a brave dignified adult princess aged twenty-four, tall slender build, extremely long straight golden blond hair flowing down her back to below the waist, long bangs swept to one side, slim mature oval face, calm grey-blue eyes, pale lavender high collar, fitted lavender-grey long-sleeved bodice with thin gold trim, purple leather gloves, narrow white cloth skirt panel hanging in front from the waist to above the knees, long crimson red cape-like overskirt behind her reaching the calves, tall dark purple leather thigh boots. Modest.",None,.6),
jel=('ianN_2601_.72',"a dangerous handsome adult man aged thirty, king of the underground thieves, medium-length shaggy golden brown hair parted in the middle falling to the jaw, narrow sharp dark eyes, thick eyebrows, a long thin scar down one cheek, a loose dark red cloth scarf wrapped around his neck, short dark brown leather jerkin ending at the hips, white cloth bandages wrapped around both forearms, brown leather gloves, off-white trousers with cloth wrappings on the shins, brown leather boots.",((190,140,72),(110,74,52),(206,190,160)),.64),
kris=('alusF',"a cruel cold adult man aged thirty-two, commander of the black knights, long straight glossy dark purple-black hair parted in the middle falling to the middle of his back and over his shoulders, pale slim face, narrow violet eyes, black steel breastplate with crimson engraved lines, layered black steel pauldrons with crimson edges, crimson red tunic ending at the hips, black leather belt with a silver buckle, black sleeves, black steel gauntlets, black trousers, tall black steel boots.",((44,34,60),(70,40,50),(46,42,52)),.62))
SH="Pixel art style. High quality hand-pixelled JRPG character sprite reference sheet: the same adult character drawn three times in a row at the same size, full body from head to feet. Left: front view. Middle: side view facing left. Right: back view. Super-deformed three-heads-tall proportions with a large head, but clearly a mature adult face with narrow eyes, straight nose and defined jaw. Clean refined shading with smooth folds in the cloth, delicate hair strands, thin dark outlines, light from upper left. Plain flat solid magenta background, no shadow, no text, no border. Character: "
POSE=' Pose: standing upright and relaxed, both arms hanging straight down at the sides and slightly away from the body, empty hands, feet slightly apart. No weapons.'
def princess():                                            # 克蕾亞：派蒂亞的底圖換成金色長髮、淡紫上衣、白前襬、紅披裙、紫長靴
    a=np.asarray(Image.open(ST+'patiaMN_2701_.4.png').convert('RGB')).astype(float); h,w,_=a.shape; r,g,b=[a[...,i] for i in range(3)]; bg=(r-g>60)&(b-g>30); fg=~bg; l=a.mean(2)/255; y=np.arange(h)[:,None]*np.ones((1,w)); skin=(r>200)&(g>130)&(b>95)&(r-b>25)&(r-b<130); o=a.copy()
    hair=fg&(y<320)&(g-r>4)&(g>=b-2)&~skin
    for m,c in ((hair,(246,206,104)),(fg&(y>=262)&(y<500)&~skin&~hair,(176,166,206)),(fg&(y>=500)&~skin,(92,60,120))): k=(l/max(.05,np.percentile(l[m],85 if c[0]>200 or c[0]<100 else 45)))[...,None].clip(.45,1.25); o=np.where(m[...,None],np.array(c)*k,o)
    im=Image.fromarray(o.clip(0,255).astype('uint8')); d=ImageDraw.Draw(im); H,HD=(246,206,104),(204,150,56); RD,WH,GL=(176,40,46),(240,238,246),(96,62,126)
    shp=lambda p,c,t=3: sh(d,p,c,t)
    # 正面：身體兩邊露出後面的紅裙，前面一片白布；頭髮垂到腰
    c=210; [shp([(c+s*40,470),(c+s*84,500),(c+s*100,640),(c+s*70,646),(c+s*62,520)],RD) for s in (-1,1)]; shp([(c-40,464),(c+40,464),(c+46,586),(c,596),(c-46,586)],WH); folds(d,c,(-24,0,24),474,584,(196,192,214),1.1,4)
    [shp([(c+s*62,130),(c+s*86,200),(c+s*88,380),(c+s*66,392),(c+s*58,300),(c+s*56,220)],H) for s in (-1,1)]; [shp([(c+s*78,470),(c+s*118,476),(c+s*126,540),(c+s*92,540)],GL) for s in (-1,1)]
    # 側面（朝左）：頭髮在背後，紅裙往後飄
    c=618; shp([(634,470),(668,480),(712,636),(660,648),(636,560)],RD); shp([(572,470),(620,466),(612,590),(574,584)],WH); shp([(650,110),(708,140),(724,260),(716,430),(672,440),(652,330),(640,200)],H); folds(d,680,(-12,8,26),150,420,HD,1.1,4)
    # 背面：整片頭髮、整片紅裙
    c=1008; shp([(c-54,470),(c+54,470),(c+96,640),(c-96,640)],RD); folds(d,c,(-36,-12,12,36),490,630,(122,24,34),1.9,5); shp([(c-82,110),(c-50,72),(c+50,72),(c+82,110),(c+80,420),(c+30,452),(c-30,452),(c-80,420)],H); folds(d,c,(-54,-27,0,27,54),110,430,HD,1.0,4); [shp([(c+s*78,470),(c+s*118,476),(c+s*126,540),(c+s*92,540)],GL) for s in (-1,1)]
    return im
def tint(name):                                           # 改顏色：頭髮、上衣、褲子靴子各給一個顏色，明暗留著
    if name=='claire': return princess()
    src,_,cols,_2=RIG[name]; a=np.asarray(Image.open(ST+src+'.png').convert('RGB')).astype(float); h,w,_=a.shape; bg=np.abs(a-np.array(a[3,3])).sum(2)<110; pink=(a[...,0]-a[...,1]>60)&(a[...,2]-a[...,1]>25); fg=~(bg|pink); y=np.arange(h)[:,None]*np.ones((1,w)); l=a.mean(2)/255; r,g,b=a[...,0],a[...,1],a[...,2]
    skin=(r>200)&(g>140)&(b>100)&(r-b>30)&(r-b<120)&(y>130); o=a.copy(); Z=[(fg&(y<262)&~skin,cols[0]),(fg&(y>=262)&(y<520)&~skin&(l<.86),cols[1]),(fg&(y>=520)&~skin,cols[2])]
    for m,c in Z:
        if c is None: continue
        k=(l/max(.05,np.percentile(l[m],80)))[...,None].clip(0,1.35); o=np.where(m[...,None],np.array(c)*k,o)
    im=Image.fromarray(o.clip(0,255).astype('uint8')); d=ImageDraw.Draw(im)
    if name=='kris':
        H=(44,34,60); sh(d,[(118,150),(100,380),(150,392),(160,300),(150,200)],H,3); sh(d,[(304,150),(322,380),(272,392),(262,300),(272,200)],H,3); sh(d,[(620,130),(700,150),(722,400),(640,410),(640,260)],H,3); sh(d,[(918,140),(1098,140),(1110,420),(906,420)],H,3); folds(d,1008,(-60,-30,0,30,60),150,410,(84,66,110),1.05,5)
    if name=='bk':
        for c in (211,1008): el(d,c-80,72,c+80,270,(74,76,90)); d.line([(c,74),(c,268)],fill=(110,112,128),width=8)
        d.rectangle((150,176,272,198),fill=(16,14,20)); el(d,530,72,694,270,(74,76,90)); d.rectangle((528,176,600,198),fill=(16,14,20))
    return im
def rough():
    os.makedirs(D,exist_ok=True)
    for n,(o,_) in SPEC.items():
        im=Image.new('RGB',(1216,704),BG); d=ImageDraw.Draw(im); [doll(d,x,v,o) for x,v in ((211,'f'),(608,'s'),(1008,'b'))]; im.save(D+f'rough_{n}.png')
    for n in RIG: tint(n).save(D+f'rough_{n}.png')
SEED=dict(mil=(9101,9102),des=(9111,9112),bk=(9121,9122),kris=(9131,9132),claire=(9141,9142),jel=(9151,9152))
def draw(names):
    os.chdir('C:/Users/user/ai-draw'); sys.path.insert(0,'.'); import cool
    for k in (0,1):
        for n in names or list(RIG)+list(SPEC):
            s=(SEED.get(n) or (9200+list(SPEC).index(n),9300+list(SPEC).index(n)))[k]; out=f'sw/pp/{n}_{s}.png'
            if os.path.exists(out) or (k and not names and n in SPEC): continue
            kid=n in SPEC and SPEC[n][0].get('k',1)<1; more=' Medieval European fantasy clothing, no kimono, no crossed collar. Rich cloth shading with many soft folds, deep shadows and bright highlights, detailed shaded hair. '+('Lively child face.' if kid else 'Realistic mature adult face with defined cheekbones and jaw, narrow detailed eyes with eyelids, nose shadow, small lines around the mouth.')      # 草稿是平塗的：強度低會變成貼紙，.8 左右才有布料的明暗
            p,st=(SH+RIG[n][1]+POSE,RIG[n][3]) if n in RIG else ((SH.replace('adult ','').replace('three-heads-tall','child, two-and-a-half-heads-tall').replace(', but clearly a mature face with narrow eyes, straight nose and defined jaw','') if kid else SH)+SPEC[n][1]+more+' Left figure faces the viewer, middle figure is a pure profile facing left, right figure is seen from behind.',.8)
            cool.wait(72,120); t=time.time(); r=subprocess.run(['C:/Users/user/ai-draw/bin/sd-cli.exe','--diffusion-model','models/z.gguf','--llm','models/qwen3-4b.gguf','--vae','models/ae.safetensors','--lora-model-dir','models/lora','-p',p+' <lora:pixel:0.4>','--cfg-scale','1.0','--steps','14','-W','1216','-H','704','-i',f'sw/pp/rough_{n}.png','--strength',str(st),'--diffusion-fa','--offload-to-cpu','-s',str(s),'-o',out],capture_output=True,text=True,errors='ignore')
            print(n,s,'ok' if r.returncode==0 else r.stderr[-400:],round(time.time()-t),'s',cool.temp(),'C',flush=True)
def vary():                                               # 另外兩個團員：同一張圖換髮色和皮衣的顏色，才不會每個人都長一樣
    a=np.asarray(Image.open(D+'mil_9101.png').convert('RGB')).astype(float); h,w,_=a.shape; r,g,b=[a[...,i] for i in range(3)]; y=np.arange(h)[:,None]*np.ones((1,w)); bg=(r-g>50)&(b-g>30); brown=~bg&(r>=g)&(g>=b-6)&(r-b>14)&(r<186)|(~bg&(a.sum(2)<250)&(r-b>8)); hair=brown&(y<268); coat=brown&(y>=262)&(y<518); l=(a*[.3,.5,.2]).sum(2)/255
    for n,hc,cc in (('mil2',(236,190,120),(120,140,104)),('mil3',(92,96,120),(112,126,156))):
        o=a.copy()
        for m,c in ((hair,hc),(coat,cc)): k=(l[m]/np.percentile(l[m],88)).clip(0,1.25)[:,None]; o[m]=np.array(c)*k
        Image.fromarray(o.clip(0,255).astype('uint8')).save(D+n+'.png')
# 頭偏大的人縮頭：（下巴在三面圖的第幾列，縮成幾倍）。沒列的人本來就勻稱
HEAD=dict(simi=(402,.80),priest=(272,.78),monk=(259,.80),smith=(255,.85),wife=(238,.82),maid=(234,.88),lida=(217,.90),rosa=(236,.88),girl=(234,.88),man=(276,.76),elder=(266,.78),keeper=(266,.78),painter=(268,.80),clerk=(255,.82),guard=(251,.82),boy=(366,.88),kid=(366,.88),und1=(272,.80),und2=(272,.80),old=(250,.84),buck=(262,.84),ding=(246,.80),granny=(248,.86),clown=(230,.90),oden=(266,.86),begg=(240,.92),hyumi=(332,.90),frans=(258,.80),anni=(250,.76),rio=(250,.82),leiyin=(276,.78),rad=(278,.82),teri=(258,.80))
FLIP=('man','joan')                                                 # 側面畫成朝右的人，要翻過來
def matte(im):                                            # 去背：底色有漸層，用四邊擬合出來；只從外圍灌進去，碰到深色輪廓就停，紫色紅色的衣服才不會被挖空
    from scipy import ndimage as ndi
    a=np.asarray(im.convert('RGB')).astype(float); h,w=a.shape[:2]; yy,xx=np.mgrid[0:h,0:w]; e=np.zeros((h,w),bool); e[:24]=1; e[:,:24]=1; e[:,-24:]=1; e[:,(xx[0]>395)&(xx[0]<430)|(xx[0]>795)&(xx[0]<830)]=1; f=lambda X,Y:np.stack([np.ones(len(X)),X/w,Y/h,(X/w)**2,(Y/h)**2,X*Y/w/h],1); M=f(xx[e],yy[e]); T=a[e]; ok=np.ones(len(T),bool)
    for _ in range(4): C=np.linalg.lstsq(M[ok],T[ok],rcond=None)[0]; r=np.abs(T-M@C).sum(1); ok=r<max(24,np.percentile(r[ok],90))
    d=np.abs(a-(f(xx.ravel(),yy.ravel())@C).reshape(h,w,3)).sum(2); near=d<46; l,n=ndi.label(near); edge=np.unique(np.concatenate([l[0],l[-1],l[:,0],l[:,-1]])); sz=ndi.sum(near,l,range(1,n+1)); g=[1+i for i in range(n) if sz[i]>90 and d[l==1+i].mean()<16]; out=np.isin(l,[v for v in set(edge)|set(g) if v]); grow=ndi.binary_dilation(out,iterations=2)&(d<110); pink=ndi.binary_dilation(out,iterations=3)&(a[...,0]-a[...,1]>70)&(a[...,2]-a[...,1]>30)&(d<170)
    m=~(out|grow|pink); m=ndi.binary_opening(m,iterations=1); l,n=ndi.label(ndi.binary_dilation(m,iterations=2)); sz=ndi.sum(m,l,range(1,n+1)); return a,m&np.isin(l,1+np.where(sz>sz.max()*.02)[0])
def cell2(a,m,FW,FH,colors=96,mid=None,K=456/437/6):                           # 縮到跟走路小人同一個比例，站在格子底部中間
    ys,xs=np.where(m); x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1; w,h=round((x1-x0)*K),round((y1-y0)*K); rs=lambda q:np.asarray(Image.fromarray(q.astype('float32')).crop((x0,y0,x1,y1)).resize((w,h),Image.BOX)); from scipy import ndimage as ndi
    A=rs(m*1.); C=np.stack([rs(a[...,i]*m)/np.maximum(A,1e-3) for i in range(3)],2); lo=np.stack([ndi.uniform_filter(C[...,i]*A,3)/np.maximum(ndi.uniform_filter(A,3),.1) for i in range(3)],2); C=np.clip(C+(C-lo)*.35,0,255).astype('uint8'); q=np.asarray(Image.fromarray(C).quantize(colors,dither=0).convert('RGB')); s=Image.fromarray(np.dstack([q,((A>.5)*255).astype('uint8')])); out=Image.new('RGBA',(FW,FH)); out.paste(s,(round(FW/2-((mid-x0)*K if mid else w/2)),FH-8-h),s); return out
def crook(im):                                            # 主教的手杖太細，縮成小人會斷成一截一截，先在底圖上描粗（手握住的那段留給手）
    d=ImageDraw.Draw(im); DK,GD=(104,66,20),(232,184,66)
    for x,s,h0,h1 in((322,1,254,296),(518,-1,250,292),(1122,1,254,286)):
        for w,c in((18,DK),(11,GD)): d.line([(x,120),(x,h0)],fill=c,width=w); d.line([(x,h1),(x,668)],fill=c,width=w); d.arc((x-14,48,x+42,108) if s>0 else (x-42,48,x+14,108),*((200,90) if s>0 else (90,340)),fill=c,width=w); d.line([(x,120),(x+s*14,108)],fill=c,width=w-3)
    return im
def build():                                              # folk.png：一排放兩個人，每人 6 格
    FW,FH=96,152; N=list(SPEC); o=Image.new('RGBA',(FW*12,FH*-(-len(N)//2)))
    for i,n in enumerate(N):
        f=[q for q in sorted(os.listdir(D)) if q.startswith(n+'_') and q.endswith('.png')]
        if not f and n not in READY: print('缺',n); continue
        if n=='zeal': f=[q for q in sorted(os.listdir(D)) if q.startswith('fion_')]
        a,fg=matte(crook(Image.open('C:/Users/user/ai-draw/sw/rd/oden_7201_.72.png').convert('RGB')) if n=='oden' else Image.open('C:/Users/user/ai-draw/sw/rd/rio_7701_.8.png') if n=='rio' else Image.open(D+f[0]))      # 奧登巴克用照頭像重畫的那張（紅兜帽、金頭冠），跟書房裡同一套
        if n=='hasi': fg=fg&~((a[...,0]-a[...,1]>24)&(a[...,2]-a[...,1]>14)&(np.arange(a.shape[0])[:,None]>a.shape[0]*.9)&(a.sum(2)<420))      # 腳邊的紫色影子線
        if n in ('rad','josen','aino'): fg=fg&~((a[...,0]-a[...,1]>50)&(a[...,2]-a[...,1]>18))      # 手臂和身體中間夾著的底色
        if n=='rosa': p=Image.new('L',(fg.shape[1],fg.shape[0])); ImageDraw.Draw(p).polygon([(538, 126), (584, 98), (631, 88), (657, 87), (693, 134), (698, 165), (693, 196), (678, 217), (636, 230), (632, 191), (628, 185), (610, 187), (590, 188), (563, 171), (542, 150)],fill=1); fg=fg|(np.asarray(p)>0)      # 側面後腦的暗粉紅頭髮跟底色太像，被去背吃掉，補回來
        if n in HEAD and n!='oden':                          # 主教那張頭已經夠小，再縮會把手杖切斷
            import actors as A
            for v,c in enumerate((211,608,1008)): ys,k=HEAD[n]; q=np.where(fg[ys-70:ys-10,c-110:c+110].any(0))[0]; c0=c-110+(q[0]+q[-1])/2 if v!=1 else c; a,fg=A.smallhead(a,fg,c0,ys,k,40,int(c-(196 if n in ('simi','leiyin') else 108)),int(c+(196 if n in ('simi','leiyin') else 108)))
        col=np.convolve(fg[60:690].sum(0),np.ones(5),'same'); cut=[0]+[int(q0+np.argmin(col[q0:q1])) for q0,q1 in ((320,500),(720,900))]+[1216]
        for v in range(3):
            x0,x1=cut[v],cut[v+1]; c=cell2(a[:,x0:x1],fg[:,x0:x1],FW,FH,K=456/437/6*BIG.get(n,1))
            if n in ('buck','clown','josen','aino','tomas'):                             # 腳下的紫色影子去掉
                q=np.asarray(c).astype(int).copy(); y=np.arange(q.shape[0])[:,None]; q[(q[...,0]-q[...,1]>38)&(q[...,2]-q[...,1]>8)&(y>(134 if n=='buck' else 139 if n in ('josen','aino') else 141))]=0; c=Image.fromarray(q.astype('uint8'))
            if v==1 and n in FLIP: c=c.transpose(Image.FLIP_LEFT_RIGHT)
            X,Y=(i%2*6+v*2)*FW,i//2*FH; o.paste(c,(X,Y)); o.paste(c,(X+FW,Y)); top=c.crop((0,0,FW,96)); o.paste((0,0,0,0),(X+FW,Y,X+FW*2,Y+97)); o.paste(top,(X+FW,Y+1))      # 第二格：胸口以上低一個像素＝呼吸
    for n in ('sina','buck'):                                 # 頭髮不要偏橘，跟頭像一樣是金黃色
        i=N.index(n); at=np.s_[i//2*FH:i//2*FH+(112 if n=='sina' else 76),i%2*6*FW:(i%2*6+6)*FW]; q=np.asarray(o).copy(); p=q[at]; h=np.asarray(Image.fromarray(p[...,:3]).convert('HSV')).astype(float); k=(h[...,0]>(17 if n=='sina' else 19))&(h[...,0]<40)&(h[...,1]>95)&(h[...,2]>70); h[...,0][k]=h[...,0][k]*.3+33*.7; h[...,1][k]*=.8 if n=='sina' else .95; p[...,:3]=np.asarray(Image.fromarray(h.astype('uint8'),'HSV').convert('RGB')); q[at]=p; o=Image.fromarray(q)
    i=N.index('zeal'); at=np.s_[i//2*FH:i//2*FH+FH,i%2*6*FW:(i%2*6+6)*FW]; q=np.asarray(o).astype(int).copy(); p=q[at]; on=p[...,3]>0; skin=on&(p[...,0]>p[...,2]+12); L=p[...,:3].mean(2); pal=np.array([(34,32,40),(54,54,62),(76,80,82),(98,104,100),(122,130,122),(146,152,142)]); p[...,:3]=np.where(on[...,None],pal[np.digitize(L,[38,54,72,88,104])],0)
    Y=np.arange(FH)[:,None]; p[skin&(Y<72),:3]=(26,20,28)                                     # 臉藏在兜帽的影子裡，只看得到兩點紅光
    for c in range(2):
        ys,xs=np.where((skin&(Y<72))[:,c*FW:c*FW+FW]); m=int(round(xs.mean())); y=int(np.percentile(ys,42)); 
        for s in (-1,1): p[y,c*FW+m+s*3]=(255,92,110,255); p[y,c*FW+m+s*3-s]=(190,40,64,255)
    for c in (2,3): ys,xs=np.where((skin&(Y<72))[:,c*FW:c*FW+FW]); y=int(np.percentile(ys,42)); x=int(xs[ys==y].min())+1; p[y,c*FW+x]=(255,92,110,255); p[y,c*FW+x+1]=(190,40,64,255)
    q[at]=p; o=Image.fromarray(q.astype('uint8'))
    b=Image.open('game/assets/begg.png').convert('RGBA'); i=N.index('begg'); n=b.width//96-1
    for c in range(6): o.paste(b.crop(((c%2)*n*96,(c//2)*152,(c%2)*n*96+96,(c//2)*152+152)),((i*6+c)%12*96,(i*6+c)//12*152))      # 貝加路思直接用隊伍裡的那張（robe.py），才會是同一張臉
    a=np.asarray(o).copy(); a[a[...,3]==0]=0; Image.fromarray(a).save('game/assets/folk.png',optimize=True); print(o.size,os.path.getsize('game/assets/folk.png'))
if __name__=='__main__':
    if sys.argv[1:2]==['vary']: vary(); sys.exit()
    if sys.argv[1:2]==['rough']: rough()
    elif sys.argv[1:2]==['draw']: draw(sys.argv[2:])
    else: build()
