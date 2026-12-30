# 多倫扶著額頭、閉著眼睛（頭痛）：草稿用戰鬥小人的骨架擺，比例才會跟遊戲裡一樣
# 用法（都在 sealwing/ 底下跑）：
#   uv run --no-project --with pillow --with numpy --with scipy python tools/art/ache.py rough    → ai-draw/sw/dn/rough_ache.png，再用 down.py draw ache 強度 種子 畫細
#   uv run --no-project --with pillow --with numpy --with scipy python tools/art/ache.py 檔名     → game/assets/ache.png（兩格：吸氣、吐氣）
import sys; sys.path.insert(0,'tools/art'); arg=sys.argv[1]; sys.argv=['x','none']
from PIL import Image
import down as N
def rough():
    import battle as B
    B.WEAPON={k:Image.new('RGBA',(8,8)) for k in B.WEAPON}; d=B.rig('doulun',B.DU); cv=Image.new('RGB',(N.W,N.H),N.BG)
    for i,(lean,far,head,near) in enumerate([(-7,(-6,14,None),-12,(98,58,None)),(-10,(4,10,None),-16,(112,40,None))]):
        a=d(lean=lean,h=.95,feet=((-34,0),(44,0)),near=near,far=far,head=head,top=True); a=a.crop(a.getbbox()); print(a.size); cv.paste(a,(300+i*400,692-a.height),a)
    cv.save(N.D+'rough_ache.png')
if arg=='rough': rough()
else:
    c=N.cell(arg,(608,0,1216,704),96,152,colors=110,head=(252,222,.80,40)); w=c.getbbox(); print(w)
    o=Image.new('RGBA',(192,152)); o.paste(c,(0,0)); o.paste(c,(96,0)); cut=w[1]+62; top=c.crop((0,0,96,cut)); o.paste((0,0,0,0),(96,0,192,cut+1)); o.paste(top,(96,1)); o.save('game/assets/ache.png',optimize=True)      # 第二格：上半身低一個像素
