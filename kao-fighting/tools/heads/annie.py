# 安妮的頭像，七種表情。跑：PYTHONUTF8=1 uv run --no-project --with resvg-py --with pillow python tools/heads/annie.py
# 及肩直髮、中分、髮尾往內彎。臉的位置跟 juju.py 一樣；頭髮分兩層：臉後面一大片、臉前面左右各一片。
import io, os, resvg_py
from PIL import Image
from juju import INK
SKIN, SKIN2, SKIN3, HAIR, HAIR2, HAIR3, LIP = '#ffe0cc', '#f4bfa4', '#dd8f74', '#35242a', '#553a40', '#8a6266', '#e8707a'
FACE = 'M120 296 C100 360 108 424 150 472 C196 522 262 552 326 553 C388 552 448 522 482 470 C514 420 522 356 508 290 L470 160 L170 160 Z'
BACK = 'M336 30 C202 20 104 112 88 264 C78 372 78 456 92 530 C100 584 142 612 196 602 C244 592 272 574 294 546 L448 546 C464 578 506 602 542 586 C580 568 576 484 570 404 C566 334 568 286 554 226 C528 104 448 38 336 30 Z'
# 近的這邊（圖的左邊）蓋住耳朵；遠的那邊只露一條
LEFT = 'M366 54 C240 36 128 116 106 262 C94 364 86 448 100 522 C112 574 176 590 228 562 C216 560 206 554 200 546 C222 546 240 536 248 520 C196 492 172 436 178 382 C188 300 258 214 372 148 Z'
RIGHT = 'M352 54 C454 44 524 120 540 238 C554 330 560 414 556 490 C552 548 512 566 476 544 C486 542 494 536 498 528 C484 528 474 522 468 512 C512 474 526 410 516 352 C504 268 452 196 360 148 Z'
SHINE = ['M128 250 C146 162 208 102 288 86 C232 122 186 178 168 262 C158 242 142 238 128 250 Z', 'M420 90 C478 112 514 166 526 240 C516 230 504 230 494 240 C480 186 458 132 420 90 Z']
STRAND = ['M322 86 C236 118 164 198 142 320 C130 400 124 462 140 532', 'M300 128 C222 176 160 246 150 350 C146 430 158 500 196 546', 'M408 98 C474 142 518 214 526 320 C530 400 528 460 500 526']

def eye(x, y, w, f):
    if f == 'win': return f'<path d="M{x-40*w} {y+16} Q{x} {y-40} {x+40*w} {y+16}" fill="none" stroke="{INK}" stroke-width="14" stroke-linecap="round"/><path d="M{x-42*w} {y+10} l-13 -9 M{x+42*w} {y+10} l13 -9" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>'
    if f == 'roar':   # 用力到眼睛閉起來，眉眼往中間擠
        s = 1 if x < 330 else -1
        return f'<path d="M{x-40*w} {y-14*s+4} Q{x} {y+22} {x+40*w} {y+14*s+4}" fill="none" stroke="{INK}" stroke-width="15" stroke-linecap="round"/><path d="M{x-44*w*s} {y-14} l{-12*s} -12 M{x-34*w*s} {y+16} l{-16*s} 3" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>'
    if f == 'hurt':
        s = 1 if x < 330 else -1
        return f'<path d="M{x-30*s} {y-28} L{x+28*s} {y+2} L{x-30*s} {y+30}" fill="none" stroke="{INK}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>'
    mad = f in ('attack', 'gaze'); top = -24 if mad else -40; inner = 1 if x < 330 else -1; d = 14 * mad; t1, t2 = (top, top + d) if inner == 1 else (top + d, top); i = f'e{int(x)}'
    shape = f'M{x-40*w} {y+t1+14} Q{x} {y+top-14} {x+40*w} {y+t2+14} C{x+43*w} {y+22} {x+27*w} {y+44} {x} {y+45} C{x-27*w} {y+44} {x-43*w} {y+22} {x-40*w} {y+t1+14} Z'
    gaze = f == 'gaze'; star = '' if gaze else f'<path d="M{x+16*w} {y-34} q3 15 17 18 q-14 3 -17 18 q-3 -15 -17 -18 q14 -3 17 -18 Z" fill="#fff"/>' if f == 'focus' else f'<circle cx="{x+16*w}" cy="{y-14}" r="11.5" fill="#fff"/>'
    out = -1 if x < 330 else 1; ox, oy = x + 42 * w * out, y + (t1 if out < 0 else t2) + 16   # 眼尾往外翹的睫毛
    # 凝視：梅杜莎的眼睛，整顆發綠光，瞳孔是一條直的
    iris = f'<rect x="{x-60}" y="{y-70}" width="120" height="130" fill="#eaff9a"/><ellipse cx="{x+3}" cy="{y+2}" rx="{33*w}" ry="42" fill="#5fd66a"/><ellipse cx="{x+3}" cy="{y+2}" rx="{22*w}" ry="30" fill="#d8ff6a"/><path d="M{x+3} {y-34} Q{x+13*w} {y+2} {x+3} {y+38} Q{x-7*w} {y+2} {x+3} {y-34} Z" fill="#1a2f18"/>' if gaze else f'<ellipse cx="{x+4}" cy="{y+4}" rx="{32*w}" ry="43" fill="#2e1c1c"/><ellipse cx="{x+4}" cy="{y+22}" rx="{23*w}" ry="20" fill="#7d4c3c"/><ellipse cx="{x+4}" cy="{y+2}" rx="{14*w}" ry="20" fill="#1a0f12"/>'
    return f'''<clipPath id="{i}"><path d="{shape}"/></clipPath><path d="{shape}" fill="#fff"/><g clip-path="url(#{i})">{iris}<path d="M{x-50} {y+top-20} H{x+50} V{y+top+15} Q{x} {y+top+3} {x-50} {y+top+15} Z" fill="#6a4a50" opacity=".3"/>{star}<circle cx="{x-8*w}" cy="{y+24}" r="6" fill="#fff" opacity=".9"/></g>
<path d="M{x-42*w} {y+t1+17} Q{x} {y+top-18} {x+42*w} {y+t2+17}" fill="none" stroke="{INK}" stroke-width="13" stroke-linecap="round"/><path d="M{ox} {oy} q{9*out} -3 {15*out} -13 M{ox-7*out} {oy-9} q{7*out} -5 {11*out} -14" fill="none" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>'''

def brows(f):
    d = {'normal': ('M192 296 Q236 270 298 284', 'M378 284 Q432 270 470 292'), 'win': ('M192 286 Q238 256 298 270', 'M378 270 Q432 256 470 282'), 'attack': ('M188 274 Q246 278 306 314', 'M370 314 Q424 278 474 272'),
         'focus': ('M190 288 Q240 268 300 290', 'M376 290 Q430 266 472 284'), 'hurt': ('M192 302 Q238 288 288 262', 'M388 262 Q434 286 470 300'), 'roar': ('M184 282 Q240 286 306 330', 'M370 330 Q426 286 478 280'), 'gaze': ('M186 276 Q244 276 304 308', 'M372 308 Q426 276 476 274')}[f]
    return ''.join(f'<path d="{p}" fill="none" stroke="#4b3034" stroke-width="12" stroke-linecap="round"/>' for p in d)

def mouth(f):
    def op(d, t, ty=548): return f'<clipPath id="m"><path d="{d}"/></clipPath><path d="{d}" fill="#9c3240"/><g clip-path="url(#m)"><path d="{t}" fill="#fff"/><ellipse cx="350" cy="{ty}" rx="32" ry="18" fill="#f08a90"/></g><path d="{d}" fill="none" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
    if f == 'normal': return op('M304 488 Q348 500 396 482 Q386 522 348 524 Q312 522 304 488 Z', 'M280 470 H410 V502 Q346 514 280 504 Z', 540)
    if f == 'win': return op('M292 478 Q346 494 406 472 Q398 540 348 543 Q300 540 292 478 Z', 'M270 460 H420 V496 Q346 510 270 500 Z')
    if f == 'attack': return op('M308 492 Q350 474 392 488 Q404 538 352 542 Q302 538 308 492 Z', 'M290 470 H410 V500 Q350 506 290 500 Z')
    if f == 'roar': return op('M262 462 Q346 436 440 454 Q450 560 352 562 Q256 560 262 462 Z', 'M250 440 H450 V478 Q350 490 250 482 Z', 566)
    if f == 'gaze': return f'<path d="M318 510 Q352 498 392 504" fill="none" stroke="{INK}" stroke-width="10" stroke-linecap="round"/><path d="M334 528 Q352 532 372 526" fill="none" stroke="{LIP}" stroke-width="7" stroke-linecap="round"/>'
    if f == 'focus': return f'<path d="M314 498 Q352 524 396 486" fill="none" stroke="{INK}" stroke-width="9" stroke-linecap="round"/><path d="M336 524 Q352 530 370 521" fill="none" stroke="{LIP}" stroke-width="7" stroke-linecap="round"/>'
    return f'<path d="M306 522 Q322 496 340 512 Q356 528 372 508 Q386 494 396 516" fill="none" stroke="{INK}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>'

def anger(f):
    return '<g clip-path="url(#h)"><ellipse cx="330" cy="400" rx="240" ry="130" fill="#ff7a5c" opacity=".26"/></g>' if f == 'roar' else ''

def vein(f):   # 生氣的符號，畫在頭髮上面
    return ''.join(f'<path d="M478 118 q4 28 -26 32 M506 118 q-2 28 28 32 M452 178 q28 2 26 32 M534 178 q-28 2 -28 32" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round"/>' for c, w in ((INK, 24), ('#ff5a48', 13))) if f == 'roar' else ''

def svg(f):
    hair = lambda p: f'<path d="{p}" fill="{HAIR}"/>'
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -14 640 640" width="640" height="640"><defs><clipPath id="h"><path d="{FACE}"/></clipPath><clipPath id="l"><path d="{LEFT}"/><path d="{RIGHT}"/></clipPath></defs>
<g stroke="{INK}" stroke-linejoin="round" stroke-width="22"><path d="{BACK}" fill="{INK}"/></g><path d="{BACK}" fill="#2a1b21"/>
<path d="{FACE}" fill="{SKIN}" stroke="{INK}" stroke-width="16"/><path d="{FACE}" fill="{SKIN}"/><g clip-path="url(#h)"><path d="M90 300 L170 300 C166 400 204 496 330 556 L360 600 L60 600 Z" fill="{SKIN2}" opacity=".7"/><path d="M366 128 C250 196 176 290 160 400 L196 400 C214 306 282 226 366 178 C446 226 490 290 506 400 L540 400 C540 270 470 180 366 128 Z" fill="{SKIN2}"/>
<ellipse cx="212" cy="450" rx="34" ry="17" fill="#f58a86" opacity=".5"/><ellipse cx="462" cy="446" rx="25" ry="16" fill="#f58a86" opacity=".5"/></g>
{anger(f)}{brows(f)}<g stroke="{INK}" stroke-width="12" stroke-linejoin="round">{hair(LEFT)}{hair(RIGHT)}</g>{hair(LEFT)}{hair(RIGHT)}<g clip-path="url(#l)"><g fill="{HAIR2}">{''.join(f'<path d="{p}"/>' for p in SHINE)}</g><g fill="none" stroke="#21141a" stroke-width="6" stroke-linecap="round" opacity=".8">{''.join(f'<path d="{p}"/>' for p in STRAND)}</g><g fill="none" stroke="{HAIR3}" stroke-width="10" stroke-linecap="round"><path d="M150 218 C160 186 176 160 198 142"/><path d="M494 154 C504 168 512 184 516 200"/></g></g>
{eye(250, 370, 1, f)}{eye(426, 370, .92, f)}<path d="M347 440 Q357 449 347 455" fill="none" stroke="{SKIN3}" stroke-width="7" stroke-linecap="round"/><g transform="translate(0 -14)">{mouth(f)}</g>{vein(f)}</svg>'''

if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__)); faces = ('normal', 'attack', 'hurt', 'win', 'focus', 'roar', 'gaze'); sheet = Image.new('RGB', (1600, 800), '#ffffff')
    for i, f in enumerate(faces):
        im = Image.open(io.BytesIO(bytes(resvg_py.svg_to_bytes(svg_string=svg(f))))).convert('RGBA'); im.resize((400, 400), Image.LANCZOS).save(os.path.join(here, '../../game/assets/heads', 'annie.png' if f == 'normal' else f'annie_{f}.png'), optimize=True); b = im.resize((396, 396), Image.LANCZOS); sheet.paste(b, (i % 4 * 400 + 2, i // 4 * 400 + 2), b)
    sheet.save(os.path.join(here, '../shots/annie_heads.png'))
