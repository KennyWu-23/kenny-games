# 婷婷的頭像，六種表情。跑：PYTHONUTF8=1 uv run --no-project --with resvg-py --with pillow python tools/heads/ting.py
# 到鎖骨的深棕髮、帶一點紫紅；瀏海往兩邊撥開，髮尾往外翹；眉毛有弧度，笑起來露一排牙。臉的位置跟其他人一樣，頭髮分兩層。
import io, os, resvg_py
from PIL import Image
from juju import INK
SKIN, SKIN2, SKIN3, HAIR, HAIR2, HAIR3, LIP = '#ffdcc2', '#f2b797', '#d98a6c', '#4c2d36', '#764c5a', '#ab8490', '#e2686c'
FACE = 'M120 296 C100 360 106 428 148 476 C194 526 262 553 326 553 C390 553 452 524 486 472 C516 420 522 356 508 290 L470 160 L170 160 Z'
# 後面一大片：往下變寬，髮尾往外翹
BACK = 'M336 32 C208 24 114 112 102 252 C94 346 98 420 84 484 C76 520 58 540 34 546 C58 572 100 582 140 572 C134 584 126 592 116 598 C176 604 248 592 290 546 L452 546 C480 584 544 602 598 586 C588 582 580 574 574 564 C598 566 614 556 622 538 C592 532 574 506 570 462 C562 392 564 320 552 238 C530 108 450 38 336 32 Z'
# 前面兩片：從分線往兩邊撥的瀏海，接到臉旁邊的頭髮
LEFT = ('M384 46 C250 26 122 112 106 262 C98 352 104 420 92 486 C84 522 66 542 44 549 C72 566 110 564 142 550 C136 564 128 576 118 584 C164 582 212 564 232 530 C198 492 172 444 172 388 C172 356 174 328 180 302 '
        'C190 308 200 308 210 302 C206 297 204 292 203 286 C232 286 262 272 284 252 C280 250 277 247 275 243 C322 220 360 176 376 128 Z')
RIGHT = ('M362 48 C460 36 526 118 540 236 C552 330 546 400 556 464 C562 506 582 532 608 541 C590 553 570 553 552 544 C556 556 564 566 576 573 C532 576 488 560 470 528 C508 486 522 436 518 378 C516 344 510 316 502 294 C495 296 488 294 482 290 C484 286 485 282 484 276 C446 250 398 196 368 124 Z')
SHINE = ['M126 262 C142 168 206 104 296 92 C236 126 190 184 172 272 C162 252 144 248 126 262 Z', 'M424 92 C484 118 518 174 530 250 C520 240 508 240 498 250 C484 192 462 134 424 92 Z', 'M102 508 C124 510 148 494 160 464 C168 496 160 524 142 538 C130 536 114 528 102 508 Z', 'M500 488 C512 520 536 536 560 536 C548 554 526 560 508 548 C498 530 496 508 500 488 Z']
STRAND = ['M340 88 C262 110 190 180 158 292', 'M366 108 C340 178 284 232 222 270', 'M352 88 C300 150 250 204 194 240', 'M146 340 C140 420 150 490 128 552', 'M384 92 C424 170 462 228 496 268', 'M524 320 C530 400 522 470 546 546']

def eye(x, y, w, f):
    if f == 'win': return f'<path d="M{x-42*w} {y+14} Q{x} {y-34} {x+42*w} {y+14}" fill="none" stroke="{INK}" stroke-width="14" stroke-linecap="round"/><path d="M{x-44*w} {y+8} l-12 -9 M{x+44*w} {y+8} l12 -9" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>'
    if f == 'hurt':
        s = 1 if x < 330 else -1
        return f'<path d="M{x-30*s} {y-28} L{x+28*s} {y+2} L{x-30*s} {y+30}" fill="none" stroke="{INK}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>'
    mad = f in ('attack', 'focus'); top = -22 if mad else -32; inner = 1 if x < 330 else -1; d = (14 if f == 'attack' else 7) * mad; t1, t2 = (top, top + d) if inner == 1 else (top + d, top); i = f'e{int(x)}'
    shape = f'M{x-44*w} {y+t1+18} Q{x} {y+top-16} {x+44*w} {y+t2+18} C{x+44*w} {y+24} {x+28*w} {y+42} {x} {y+43} C{x-28*w} {y+42} {x-44*w} {y+24} {x-44*w} {y+t1+18} Z'
    out = -1 if x < 330 else 1; ox, oy = x + 46 * w * out, y + (t1 if out < 0 else t2) + 20
    return f'''<clipPath id="{i}"><path d="{shape}"/></clipPath><path d="{shape}" fill="#fff"/><g clip-path="url(#{i})"><ellipse cx="{x+4}" cy="{y+4}" rx="{31*w}" ry="40" fill="#2e1c1c"/><ellipse cx="{x+4}" cy="{y+21}" rx="{22*w}" ry="19" fill="#8a5038"/><ellipse cx="{x+4}" cy="{y+2}" rx="{14*w}" ry="19" fill="#1a0f12"/><path d="M{x-54} {y+top-20} H{x+54} V{y+top+16} Q{x} {y+top+3} {x-54} {y+top+16} Z" fill="#6a4a50" opacity=".3"/><circle cx="{x+16*w}" cy="{y-11}" r="11" fill="#fff"/><circle cx="{x-8*w}" cy="{y+24}" r="5.5" fill="#fff" opacity=".9"/></g>
<path d="M{x-46*w} {y+t1+21} Q{x} {y+top-20} {x+46*w} {y+t2+21}" fill="none" stroke="{INK}" stroke-width="13" stroke-linecap="round"/><path d="M{ox} {oy} q{9*out} -3 {15*out} -12 M{ox-8*out} {oy-9} q{7*out} -5 {10*out} -13" fill="none" stroke="{INK}" stroke-width="7" stroke-linecap="round"/><path d="M{x-26*w} {y+top-16+d/2} Q{x} {y+top-27+d/2} {x+26*w} {y+top-16+d/2}" fill="none" stroke="{SKIN3}" stroke-width="5" stroke-linecap="round" opacity=".8"/>'''

def brows(f):
    d = {'normal': ('M204 312 Q244 286 302 300', 'M378 288 Q430 266 472 294'), 'win': ('M204 304 Q244 272 302 288', 'M378 274 Q430 252 472 284'), 'attack': ('M192 282 Q246 284 308 318', 'M368 318 Q424 284 474 280'),
         'focus': ('M194 296 Q246 284 304 308', 'M372 308 Q426 284 472 292'), 'hurt': ('M200 316 Q244 304 294 278', 'M388 264 Q434 288 470 302'), 'shh': ('M204 302 Q244 272 302 286', 'M378 290 Q430 272 472 298')}[f]
    return ''.join(f'<path d="{p}" fill="none" stroke="#4a2f38" stroke-width="15" stroke-linecap="round"/>' for p in d)

def mouth(f):
    def op(d, t, ty=548, gap=''): return f'<clipPath id="m"><path d="{d}"/></clipPath><path d="{d}" fill="#9c3240"/><g clip-path="url(#m)"><path d="{t}" fill="#fff"/><ellipse cx="350" cy="{ty}" rx="32" ry="18" fill="#f08a90"/>{gap}</g><path d="{d}" fill="none" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
    if f == 'normal': return op('M290 482 Q348 496 408 474 Q400 522 350 527 Q302 524 290 482 Z', 'M270 460 H420 V506 Q346 520 270 508 Z', 556, f'<path d="M290 503 Q348 517 408 499" fill="none" stroke="#e7cfc8" stroke-width="4"/>')
    if f == 'win': return op('M280 472 Q346 490 416 464 Q408 540 350 544 Q292 540 280 472 Z', 'M260 450 H430 V496 Q346 512 260 500 Z')
    if f == 'attack': return op('M300 490 Q350 470 400 486 Q412 540 352 545 Q292 540 300 490 Z', 'M280 460 H420 V500 Q350 507 280 500 Z')
    if f == 'focus': return f'<path d="M312 504 Q356 520 400 486" fill="none" stroke="{INK}" stroke-width="10" stroke-linecap="round"/><path d="M402 476 q8 6 6 16" fill="none" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>'
    if f == 'shh': return f'<ellipse cx="356" cy="506" rx="20" ry="17" fill="{LIP}" stroke="{INK}" stroke-width="7"/><ellipse cx="356" cy="506" rx="7" ry="6" fill="#7a2432"/>'
    return f'<path d="M306 522 Q322 496 340 512 Q356 528 372 508 Q386 494 396 516" fill="none" stroke="{INK}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>'

def svg(f):
    hair = lambda p: f'<path d="{p}" fill="{HAIR}"/>'; wink = f == 'shh'
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -14 640 640" width="640" height="640"><defs><clipPath id="h"><path d="{FACE}"/></clipPath><clipPath id="l"><path d="{LEFT}"/><path d="{RIGHT}"/></clipPath></defs>
<g stroke="{INK}" stroke-linejoin="round" stroke-width="20"><path d="{BACK}" fill="{INK}"/></g><path d="{BACK}" fill="#38212a"/>
<path d="{FACE}" fill="{SKIN}" stroke="{INK}" stroke-width="16"/><path d="{FACE}" fill="{SKIN}"/><g clip-path="url(#h)"><path d="M90 300 L170 300 C166 400 204 496 330 556 L360 600 L60 600 Z" fill="{SKIN2}" opacity=".7"/><path d="M150 180 H524 V330 C500 312 470 300 440 264 C414 234 392 202 376 168 C360 214 322 258 284 276 C262 292 236 304 212 310 C194 326 188 370 192 410 L150 410 Z" fill="{SKIN2}"/>
<ellipse cx="212" cy="452" rx="34" ry="17" fill="#f2867c" opacity=".5"/><ellipse cx="464" cy="448" rx="25" ry="16" fill="#f2867c" opacity=".5"/></g>
{brows(f)}<g stroke="{INK}" stroke-width="12" stroke-linejoin="round">{hair(LEFT)}{hair(RIGHT)}</g>{hair(LEFT)}{hair(RIGHT)}<g clip-path="url(#l)"><g fill="{HAIR2}">{''.join(f'<path d="{p}"/>' for p in SHINE)}</g><g fill="none" stroke="#2e1a21" stroke-width="6" stroke-linecap="round" opacity=".8">{''.join(f'<path d="{p}"/>' for p in STRAND)}</g><g fill="none" stroke="{HAIR3}" stroke-width="10" stroke-linecap="round"><path d="M150 226 C162 192 180 166 204 148"/><path d="M496 164 C506 178 514 194 518 210"/></g></g>
{eye(250, 372, 1, f)}{eye(426, 372, .92, 'win' if wink else f)}<path d="M345 436 Q360 448 346 457" fill="none" stroke="{SKIN3}" stroke-width="8" stroke-linecap="round"/><g transform="translate(0 -14)">{mouth(f)}</g></svg>'''

if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__)); faces = ('normal', 'attack', 'hurt', 'win', 'focus', 'shh'); sheet = Image.new('RGB', (1200, 800), '#ffffff')
    for i, f in enumerate(faces):
        im = Image.open(io.BytesIO(bytes(resvg_py.svg_to_bytes(svg_string=svg(f))))).convert('RGBA'); im.resize((400, 400), Image.LANCZOS).save(os.path.join(here, '../../game/assets/heads', 'ting.png' if f == 'normal' else f'ting_{f}.png'), optimize=True); b = im.resize((396, 396), Image.LANCZOS); sheet.paste(b, (i % 3 * 400 + 2, i // 3 * 400 + 2), b)
    sheet.save(os.path.join(here, '../shots/ting_heads.png'))
