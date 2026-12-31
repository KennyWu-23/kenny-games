# 成就圖示（256×256，steam/icons/）：拿設定集裡現成的遊戲圖，放進同一款金邊底框。先跑 char_docs.sh，再由 steam_docs.js 呼叫
# 用法：uv run -q --no-project --with pillow python tools/steam_icons.py 清單.json
import json, sys, os
from PIL import Image, ImageDraw, ImageFilter
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
BG = [((60, 34, 74), (24, 16, 44)), ((32, 70, 84), (14, 26, 48)), ((92, 34, 40), (34, 14, 30)), ((28, 62, 110), (14, 22, 54)), ((104, 74, 24), (40, 24, 26))]
S = 256
def tile(g):
    a, b = BG[g]; im = Image.new('RGB', (S, S)); d = im.load()
    for y in range(S):
        for x in range(S):
            k = min(1, (((x - 128) / 150) ** 2 + ((y - 118) / 150) ** 2) ** .5); d[x, y] = tuple(int(a[i] * (1 - k) + b[i] * k) for i in range(3))
    return im.convert('RGBA')
def art(j):
    im = Image.open(os.path.join(ROOT, 'docs', j['src'])).convert('RGBA'); n = j.get('n', 1)
    if n > 1: im = im.crop((0, 0, im.width // n, im.height))
    if 'crop' in j: im = im.crop(j['crop'])
    b = im.getbbox(); return im.crop(b) if b else im
for j in json.load(open(sys.argv[1], encoding='utf8')):
    im, a = tile(j['g']), art(j)
    if j.get('full'):  # 整塊畫面：填滿框
        k = max(236 / a.width, 236 / a.height); a = a.resize((round(a.width * k), round(a.height * k)), Image.NEAREST); x, y = (a.width - 236) // 2, (a.height - 236) // 2; im.alpha_composite(a.crop((x, y, x + 236, y + 236)), (10, 10))
    else:
        k = min(216 / a.width, 216 / a.height); k = int(k) if k >= 2 else k  # 放大用整數倍，像素才會整齊
        a = a.resize((max(1, round(a.width * k)), max(1, round(a.height * k))), Image.NEAREST if k >= 1 else Image.LANCZOS)
        x, y = (S - a.width) // 2, (S - a.height) // 2 + 2; sh = Image.new('RGBA', a.size, (0, 0, 0, 0)); sh.putalpha(a.getchannel('A').point(lambda v: v * 5 // 10)); lay = Image.new('RGBA', (S, S)); lay.alpha_composite(sh, (x + 3, y + 6)); im.alpha_composite(lay.filter(ImageFilter.GaussianBlur(4))); im.alpha_composite(a, (x, y))
    d = ImageDraw.Draw(im)
    for i, c in enumerate([(58, 30, 16), (120, 70, 24), (216, 152, 56), (255, 224, 138), (216, 152, 56), (150, 90, 30), (74, 40, 20)]): d.rounded_rectangle((i * 2, i * 2, S - 1 - i * 2, S - 1 - i * 2), 26 - i, outline=c + (255,), width=2)
    m = Image.new('L', (S, S), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, S - 1, S - 1), 26, fill=255); out = Image.new('RGB', (S, S), (16, 12, 24)); out.paste(im.convert('RGB'), (0, 0), m)
    out.quantize(200).save(os.path.join(ROOT, 'steam/icons', j['id'] + '.png'), optimize=True)
print('圖示', len(json.load(open(sys.argv[1], encoding='utf8'))), '張')
