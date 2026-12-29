# 小鎮全景圖（docs/img/town-*.webp）：改了小鎮的居民、景物、地面之後，在 wonders-of-yunlai/ 跑
#   Q="&light=0" bash tools/map_shot.sh g hub reedbay drumvil hotspring poplar bellwork; uv run --no-project --with pillow python tools/town_docs.py
import os
from PIL import Image
R=dict(hub=(1920,1440,860),reedbay=(1920,1221,860),drumvil=(1224,1440,600),hotspring=(1920,1371,860),poplar=(1920,1085,860),bellwork=(1891,1440,860))
for k,(W,H,w) in R.items():
    o=Image.open(f'docs/img/town-{k}.webp').size; im=Image.open(f'tools/shots/g_{k}.png').convert('RGB').crop((0,0,W,H)); im=im.resize(o,Image.LANCZOS); p=f'docs/img/town-{k}.webp'; im.save(p,'WEBP',quality=84,method=6); print(k,o,os.path.getsize(p)//1024,'KB')
