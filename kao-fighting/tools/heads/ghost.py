# 鬼兒的頭像，七種表情。跑：PYTHONUTF8=1 uv run --no-project --with resvg-py --with pillow python tools/heads/ghost.py
# 左眼頭到鼻樑之間有一顆小小的痣，是鬼兒的特徵，每個表情都要有。
# 黑色棒球帽、帽子上架著白框墨鏡、側邊一顆應援徽章（一粒米）；深棕色的長直髮從帽子下面垂到肩膀以下。臉的位置跟其他人一樣。
import io, os, resvg_py
from PIL import Image
from juju import INK
SKIN, SKIN2, SKIN3, HAIR, HAIR2, HAIR3, LIP = '#ffdfc8', '#f2bb9e', '#d98d70', '#3d2a2b', '#654640', '#94705f', '#e0707a'
FACE = 'M124 280 C106 356 110 428 152 478 C198 528 264 556 328 557 C390 556 448 526 482 474 C512 424 520 356 506 280 L470 160 L170 160 Z'
BACK = 'M330 60 C196 60 108 140 96 280 C86 390 96 480 82 566 C88 604 150 612 204 590 C244 574 276 562 300 548 L440 548 C456 562 468 576 482 588 C522 610 562 598 568 566 C552 480 566 390 556 280 C546 140 460 60 330 60 Z'
# 臉兩邊的直髮：從帽簷下面垂下來，髮尾齊齊的、往內一點點
LEFT = 'M214 226 C150 236 108 262 100 330 C90 420 102 490 84 564 C92 600 150 606 198 588 C210 580 212 574 208 564 C178 520 164 462 166 400 C168 340 186 290 232 250 Z'
RIGHT = 'M452 226 C512 232 546 262 554 326 C564 420 552 490 566 564 C560 598 514 602 476 586 C466 580 462 574 466 564 C494 520 504 462 502 400 C498 340 484 290 440 250 Z'
SHINE = ['M118 352 C126 330 142 318 158 318 C146 350 144 392 148 432 C138 420 122 418 112 430 C114 404 114 376 118 352 Z', 'M514 322 C530 326 540 340 542 360 C544 386 546 408 546 428 C538 418 526 420 518 430 C522 392 520 354 514 322 Z']
STRAND = ['M146 300 C122 372 134 470 114 582', 'M170 292 C140 380 150 480 166 590', 'M514 296 C536 380 522 480 540 580', 'M490 292 C520 380 514 490 500 586']
MOLE = '<circle cx="366" cy="397" r="6.5" fill="#4a2c28"/>'
DOME = 'M106 262 C88 128 186 16 336 14 C486 14 574 118 556 246 C480 214 300 204 106 262 Z'
BRIM = 'M110 262 C160 206 300 176 430 184 C540 190 622 226 626 272 C626 288 612 290 596 282 C520 250 400 242 290 254 C220 262 176 276 138 284 C116 288 100 280 110 262 Z'

def eye(x, y, w, f):
    s = 1 if x < 330 else -1
    if f == 'win': return f'<path d="M{x-41*w} {y+14} Q{x} {y-36} {x+41*w} {y+14}" fill="none" stroke="{INK}" stroke-width="14" stroke-linecap="round"/><path d="M{x-43*w} {y+8} l-12 -9 M{x+43*w} {y+8} l12 -9" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>'
    if f == 'hurt' or f == 'yuck' and s < 0: return f'<path d="M{x-30*s} {y-28} L{x+28*s} {y+2} L{x-30*s} {y+30}" fill="none" stroke="{INK}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>'
    mad = f == 'attack'; top = {'attack': -22, 'focus': -20, 'yuck': -8, 'fan': -46}.get(f, -30); d = 14 * mad; t1, t2 = (top, top + d) if s == 1 else (top + d, top); i = f'e{int(x)}'
    shape = f'M{x-43*w} {y+t1+18} Q{x} {y+top-15} {x+43*w} {y+t2+18} C{x+44*w} {y+24} {x+28*w} {y+43} {x} {y+44} C{x-28*w} {y+43} {x-44*w} {y+24} {x-43*w} {y+t1+18} Z'
    out = -s; ox, oy = x + 45 * w * out, y + (t1 if out < 0 else t2) + 20
    star = lambda cx, cy, r: f'<path d="M{cx} {cy-r} Q{cx+r*.18} {cy-r*.18} {cx+r} {cy} Q{cx+r*.18} {cy+r*.18} {cx} {cy+r} Q{cx-r*.18} {cy+r*.18} {cx-r} {cy} Q{cx-r*.18} {cy-r*.18} {cx} {cy-r} Z" fill="#fff"/>'
    # fan：看到偶像的眼睛，藍色的光和星星
    iris = f'<ellipse cx="{x+3}" cy="{y+2}" rx="{34*w}" ry="46" fill="#26335e"/><ellipse cx="{x+3}" cy="{y+22}" rx="{26*w}" ry="24" fill="#5fc3f2"/>{star(x+4, y-10, 23)}{star(x-12*w, y+24, 11)}{star(x+17*w, y+22, 8)}' if f == 'fan' else f'<ellipse cx="{x+4}" cy="{y+5}" rx="{31*w}" ry="41" fill="#2c1b1b"/><ellipse cx="{x+4}" cy="{y+22}" rx="{22*w}" ry="19" fill="#7a4a38"/><ellipse cx="{x+4}" cy="{y+3}" rx="{14*w}" ry="19" fill="#1a0f12"/><path d="M{x-54} {y+top-20} H{x+54} V{y+top+17} Q{x} {y+top+4} {x-54} {y+top+17} Z" fill="#6a4a50" opacity=".3"/><circle cx="{x+16*w}" cy="{y-8}" r="11" fill="#fff"/><circle cx="{x-8*w}" cy="{y+25}" r="5.5" fill="#fff" opacity=".9"/>'
    return f'''<clipPath id="{i}"><path d="{shape}"/></clipPath><path d="{shape}" fill="#fff"/><g clip-path="url(#{i})">{iris}</g>
<path d="M{x-45*w} {y+t1+21} Q{x} {y+top-19} {x+45*w} {y+t2+21}" fill="none" stroke="{INK}" stroke-width="13" stroke-linecap="round"/><path d="M{ox} {oy} q{10*out} -2 {17*out} -10" fill="none" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>'''

def brows(f):
    d = {'normal': ('M196 314 Q240 294 300 304', 'M378 300 Q430 288 470 308'), 'win': ('M196 304 Q242 280 300 292', 'M378 290 Q430 274 470 298'), 'attack': ('M190 292 Q246 296 306 328', 'M370 328 Q424 296 474 290'), 'focus': ('M192 306 Q244 296 304 316', 'M374 316 Q428 294 472 304'),
         'hurt': ('M196 322 Q240 308 290 284', 'M388 282 Q434 306 470 320'), 'yuck': ('M192 324 Q240 318 300 334', 'M378 322 Q430 314 474 296'), 'fan': ('M196 296 Q242 272 300 284', 'M378 282 Q430 268 470 292')}[f]
    return ''.join(f'<path d="{p}" fill="none" stroke="#4a3230" stroke-width="13" stroke-linecap="round"/>' for p in d)

def mouth(f):
    def op(d, t, ty=548): return f'<clipPath id="m"><path d="{d}"/></clipPath><path d="{d}" fill="#9c3240"/><g clip-path="url(#m)"><path d="{t}" fill="#fff"/><ellipse cx="350" cy="{ty}" rx="32" ry="18" fill="#f08a90"/></g><path d="{d}" fill="none" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
    line = lambda d, w=9: f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'
    if f == 'normal': return line('M302 500 Q350 528 402 494') + line('M406 486 q7 6 5 14 M298 492 q-7 5 -5 13', 6) + f'<path d="M334 528 Q352 534 370 526" fill="none" stroke="{LIP}" stroke-width="7" stroke-linecap="round"/>'
    if f == 'win': return op('M288 480 Q346 496 410 472 Q402 542 350 546 Q298 542 288 480 Z', 'M268 460 H424 V498 Q346 512 268 502 Z')
    if f == 'fan': return op('M298 476 Q350 486 404 470 Q408 552 352 556 Q296 552 298 476 Z', 'M276 456 H424 V492 Q350 502 276 496 Z', 560)
    if f == 'attack': return op('M306 492 Q350 474 394 488 Q406 540 352 544 Q300 540 306 492 Z', 'M288 470 H412 V502 Q350 508 288 502 Z')
    if f == 'focus': return line('M314 508 Q356 516 394 494')
    if f == 'yuck': return f'<path d="M334 512 Q338 556 362 556 Q386 554 382 508 Z" fill="#f08a90" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/><path d="M359 514 V536" stroke="#c9566a" stroke-width="5" stroke-linecap="round"/>' + line('M300 516 Q320 496 340 510 Q362 524 382 506 Q396 496 408 510')
    return line('M306 522 Q322 496 340 512 Q356 528 372 508 Q386 494 396 516')

def tint(f):
    if f == 'yuck': return f'<g clip-path="url(#h)"><path d="M90 260 H540 V400 Q330 330 90 400 Z" fill="#7fae8a" opacity=".38"/><g stroke="#6a9a86" stroke-width="7" stroke-linecap="round" opacity=".75"><path d="M168 300 V372 M188 300 V350 M482 300 V356 M466 300 V336"/></g></g>'
    return ''

def cap():
    lens = lambda x, y, w, a: f'<g transform="translate({x} {y}) rotate({a})"><rect x="{-w/2}" y="-36" width="{w}" height="74" rx="26" fill="#232b49" stroke="{INK}" stroke-width="30"/><rect x="{-w/2}" y="-36" width="{w}" height="74" rx="26" fill="#232b49" stroke="#f4f1ea" stroke-width="13"/><path d="M{-w/2+16} 8 L{-w/2+44} -24 H{-w/2+66} L{-w/2+24} 24 Z" fill="#7f9fd8" opacity=".85"/></g>'
    return f'''<g stroke="{INK}" stroke-linejoin="round"><path d="{DOME}" fill="#34323c" stroke-width="18"/></g><path d="{DOME}" fill="#34323c"/><clipPath id="d"><path d="{DOME}"/></clipPath>
<g clip-path="url(#d)"><path d="M80 300 C70 120 190 10 300 10 C190 70 150 170 160 300 Z" fill="#25232c"/><path d="M380 26 C470 40 526 100 536 190 C516 130 460 70 380 26 Z" fill="#5a5766"/><g fill="none" stroke="#201e27" stroke-width="6"><path d="M330 14 C300 80 296 150 300 230"/><path d="M200 60 C168 120 156 190 164 262"/><path d="M470 52 C500 110 506 170 500 232"/></g></g><ellipse cx="334" cy="16" rx="20" ry="10" fill="#4a4754" stroke="{INK}" stroke-width="8"/>
<path d="{BRIM}" fill="#3f3c49" stroke="{INK}" stroke-width="16" stroke-linejoin="round"/><path d="{BRIM}" fill="#3f3c49"/><path d="M150 250 C240 206 400 190 520 210 C560 218 590 234 604 254" fill="none" stroke="#6a6678" stroke-width="7" stroke-linecap="round"/><path d="M138 276 C240 242 440 232 600 276" fill="none" stroke="#2a2832" stroke-width="8" stroke-linecap="round"/>
<g><path d="M226 134 L128 168" stroke="{INK}" stroke-width="20" stroke-linecap="round"/><path d="M226 134 L128 168" stroke="#f4f1ea" stroke-width="9" stroke-linecap="round"/><path d="M344 122 Q356 108 370 120" fill="none" stroke="{INK}" stroke-width="26"/>{lens(286, 130, 104, -6)}{lens(428, 122, 100, 3)}<path d="M342 120 Q356 106 374 118" fill="none" stroke="#f4f1ea" stroke-width="12"/></g>
<g transform="translate(158 214) rotate(-14)"><circle r="31" fill="#5cb8ee" stroke="{INK}" stroke-width="9"/><circle r="31" fill="none" stroke="#fff" stroke-width="5"/><path d="M-4 -19 C12 -18 17 0 9 14 C3 22 -11 19 -14 8 C-17 -5 -13 -18 -4 -19 Z" fill="#fff"/><g fill="{INK}"><circle cx="-7" cy="2" r="2.6"/><circle cx="5" cy="2" r="2.6"/></g></g>'''

def svg(f):
    hair = lambda p: f'<path d="{p}" fill="{HAIR}"/>'
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -14 640 640" width="640" height="640"><defs><clipPath id="h"><path d="{FACE}"/></clipPath><clipPath id="l"><path d="{LEFT}"/><path d="{RIGHT}"/></clipPath></defs>
<path d="{BACK}" fill="{INK}" stroke="{INK}" stroke-linejoin="round" stroke-width="18"/><path d="{BACK}" fill="#2c1d1f"/>
<path d="{FACE}" fill="{SKIN}" stroke="{INK}" stroke-width="16"/><path d="{FACE}" fill="{SKIN}"/><g clip-path="url(#h)"><path d="M90 280 L172 280 C166 400 204 500 332 560 L360 600 L60 600 Z" fill="{SKIN2}" opacity=".7"/><path d="M90 200 H560 V300 Q330 262 90 312 Z" fill="{SKIN2}"/>
<ellipse cx="212" cy="456" rx="34" ry="17" fill="#f2867c" opacity=".45"/><ellipse cx="462" cy="452" rx="25" ry="16" fill="#f2867c" opacity=".45"/></g>{tint(f)}
{brows(f)}<g stroke="{INK}" stroke-width="12" stroke-linejoin="round">{hair(LEFT)}{hair(RIGHT)}</g>{hair(LEFT)}{hair(RIGHT)}<g clip-path="url(#l)"><g fill="{HAIR2}">{''.join(f'<path d="{p}"/>' for p in SHINE)}</g><g fill="none" stroke="#251719" stroke-width="6" stroke-linecap="round" opacity=".8">{''.join(f'<path d="{p}"/>' for p in STRAND)}</g><g fill="none" stroke="{HAIR3}" stroke-width="8" stroke-linecap="round"><path d="M128 342 q10 -12 22 -12"/></g></g>
{eye(250, 378, 1, f)}{eye(426, 378, .92, f)}{MOLE}<path d="M347 444 Q360 455 347 462" fill="none" stroke="{SKIN3}" stroke-width="7" stroke-linecap="round"/><g transform="translate(0 -12)">{mouth(f)}</g>{cap()}</svg>'''

if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__)); faces = ('normal', 'attack', 'hurt', 'win', 'focus', 'yuck', 'fan'); sheet = Image.new('RGB', (1600, 800), '#ffffff')
    for i, f in enumerate(faces):
        im = Image.open(io.BytesIO(bytes(resvg_py.svg_to_bytes(svg_string=svg(f))))).convert('RGBA'); im.resize((400, 400), Image.LANCZOS).save(os.path.join(here, '../../game/assets/heads', 'ghost.png' if f == 'normal' else f'ghost_{f}.png'), optimize=True); b = im.resize((396, 396), Image.LANCZOS); sheet.paste(b, (i % 4 * 400 + 2, i // 4 * 400 + 2), b)
    sheet.save(os.path.join(here, '../shots/ghost_heads.png'))
