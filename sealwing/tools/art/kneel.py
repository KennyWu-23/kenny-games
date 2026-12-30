# 多倫護住派蒂亞的草稿：用戰鬥小人的骨架擺（battle.py），比例才會跟遊戲裡一樣 → ai-draw/sw/dn/rough_shelter.png，再用 down.py draw shelter .5 3101 畫細
# 用法：uv run --no-project --with pillow --with numpy --with scipy python tools/art/kneel.py
import sys; sys.path.insert(0,'tools/art'); sys.argv=['x','none']
import battle as B
from PIL import Image
D='C:/Users/user/ai-draw/sw/dn/'
B.WEAPON={k:Image.new('RGBA',(8,8)) for k in B.WEAPON}
d=B.rig('doulun',B.DU); p=B.rig('patia',B.PA)
def show(cv): b=cv.getbbox(); return cv.crop(b)
a=show(d(lean=-30,h=.60,feet=((-120,0),(190,0)),near=(66,34,None),far=(52,30,None),head=6))
c=show(p(lean=-36,h=.40,feet=((-90,0),(120,0)),near=(70,92,None),far=(60,96,None),head=-6))
cv=Image.new('RGB',(1216,704),(184,60,124)); print(a.size,c.size)
cv.paste(c,(300,690-c.height),c); cv.paste(a,(418,690-a.height),a); cv.save(D+'rough_shelter.png')
