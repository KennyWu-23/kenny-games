# juju 的頭像，五種表情。跑：PYTHONUTF8=1 uv run --no-project --with resvg-py --with pillow python tools/heads/juju.py
# 一律面向右邊的四分之三側臉；畫布 640×640，臉的位置和大小每個人都要一樣，遊戲裡才對得上脖子。
import io, os, resvg_py
from PIL import Image
INK, SKIN, SKIN2, SKIN3 = '#2b1c22', '#fbd3ac', '#eeb185', '#d98f68'
HAIR, HAIR2, HAIR3, RIM, RIM2 = '#25222c', '#3d3a4c', '#5d5b76', '#6f9cbc', '#3f6685'
FACE = 'M118 296 C98 360 104 432 146 480 C190 528 262 552 324 553 C392 552 454 524 488 472 C518 422 522 356 508 290 L470 180 L170 180 Z'
# 頭髮：往上、往後梳的短髮，每一束有尖角；兩側推短
HAIRP = ('M152 360 C138 340 130 320 128 298 C112 290 100 276 96 256 C106 258 114 256 120 250 C100 222 96 186 108 152 C118 164 130 170 142 168 C142 122 168 80 214 58 C214 74 220 84 232 90 C262 46 316 20 376 24 C366 36 364 46 368 56 '
         'C424 44 488 58 530 102 C516 104 506 110 500 118 C544 144 566 190 560 244 C550 234 542 230 532 230 C540 262 534 290 520 312 C514 296 508 286 500 280 L497 306 C490 278 480 254 462 232 C454 240 446 242 436 240 C432 220 422 206 406 196 '
         'C396 210 382 216 364 216 C364 202 358 190 346 180 C330 206 304 222 272 224 C274 212 272 204 266 196 C250 222 228 240 202 248 C190 270 184 296 182 326 L170 362 Z')
SHINE = ['M152 190 C164 140 200 104 246 90 C222 116 206 146 200 180 C186 170 166 172 152 190 Z', 'M238 166 C262 122 312 92 372 86 C342 106 320 130 310 160 C286 146 258 148 238 166 Z', 'M352 148 C388 114 436 106 484 124 C452 130 430 142 416 164 C398 148 372 142 352 148 Z', 'M456 180 C484 164 514 172 534 196 C514 192 498 196 486 206 C480 192 470 184 456 180 Z']

def eye(x, y, w, f):
    if f == 'win': return f'<path d="M{x-40*w} {y+14} Q{x} {y-40} {x+40*w} {y+14}" fill="none" stroke="{INK}" stroke-width="15" stroke-linecap="round"/>'
    if f == 'hurt':
        s = 1 if x < 330 else -1
        return f'<path d="M{x-30*s} {y-28} L{x+28*s} {y+2} L{x-30*s} {y+30}" fill="none" stroke="{INK}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>'
    top = -34 if f == 'normal' else -24                          # 兇的時候上眼皮壓低
    inner = 1 if x < 330 else -1; t1, t2 = (top, top + 14 * (f == 'attack')) if inner == 1 else (top + 14 * (f == 'attack'), top)
    shape = f'M{x-42*w} {y+t1+10} Q{x} {y+top-14} {x+42*w} {y+t2+10} C{x+44*w} {y+20} {x+28*w} {y+42} {x} {y+43} C{x-28*w} {y+42} {x-44*w} {y+20} {x-42*w} {y+t1+10} Z'; i = f'e{int(x)}'
    return f'''<clipPath id="{i}"><path d="{shape}"/></clipPath><path d="{shape}" fill="#fff"/><g clip-path="url(#{i})"><ellipse cx="{x+5}" cy="{y+4}" rx="{29*w}" ry="40" fill="#33201c"/><ellipse cx="{x+5}" cy="{y+20}" rx="{20*w}" ry="18" fill="#80503a"/><ellipse cx="{x+5}" cy="{y+2}" rx="{13*w}" ry="19" fill="#1c1014"/><path d="M{x-50} {y+top-20} H{x+50} V{y+top+16} Q{x} {y+top+4} {x-50} {y+top+16} Z" fill="#6a4a50" opacity=".35"/><circle cx="{x+16*w}" cy="{y-13}" r="10" fill="#fff"/><circle cx="{x-6*w}" cy="{y+24}" r="5" fill="#fff" opacity=".85"/></g>
<path d="M{x-45*w} {y+t1+14} Q{x} {y+top-18} {x+45*w} {y+t2+14}" fill="none" stroke="{INK}" stroke-width="14" stroke-linecap="round"/><path d="M{x-22*w} {y+45} Q{x} {y+49} {x+22*w} {y+45}" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round" opacity=".7"/>'''

def brows(f):
    d = {'normal': ('M178 290 Q226 262 300 284 L298 300 Q230 284 184 304 Z', 'M374 284 Q430 262 482 288 L478 302 Q430 284 376 300 Z'), 'win': ('M180 280 Q228 246 300 270 L298 286 Q232 268 186 294 Z', 'M374 270 Q430 246 480 278 L476 292 Q430 268 376 286 Z'),
         'attack': ('M172 262 Q240 266 316 312 L308 328 Q236 290 176 282 Z', 'M364 312 Q424 266 486 262 L482 282 Q432 290 372 328 Z'), 'focus': ('M174 270 Q240 272 312 304 L306 320 Q238 294 178 288 Z', 'M366 304 Q424 272 484 270 L480 288 Q432 294 372 320 Z'), 'hurt': ('M178 300 Q226 272 288 258 L292 274 Q236 290 186 314 Z', 'M386 258 Q438 272 480 300 L474 314 Q434 290 384 274 Z')}[f]
    return ''.join(f'<path d="{p}" fill="{HAIR}" stroke="{HAIR}" stroke-width="10" stroke-linejoin="round"/>' for p in d)

LENS = ('M222 310 H274 C306 310 320 326 320 352 V378 C320 408 302 424 272 424 H224 C194 424 176 408 176 378 V354 C176 326 190 310 222 310 Z', 'M404 310 H448 C476 310 490 326 490 352 V378 C490 408 474 424 448 424 H406 C380 424 364 408 364 378 V354 C364 326 376 310 404 310 Z')
def glasses(f):
    a = ''.join(f'<path d="{p}"/>' for p in LENS); extra = '<path d="M319 346 Q342 328 365 346"/><path d="M177 342 Q150 332 126 332"/>'
    g = f'<g fill="#e6f5ff">{a}</g><g fill="#a9d6f2"><path d="M206 422 L270 310 L298 314 L236 424 Z"/><path d="M390 423 L446 310 L470 316 L416 424 Z"/></g>' if f == 'focus' else '<g fill="#fff" opacity=".55"><ellipse cx="204" cy="336" rx="12" ry="6" transform="rotate(-40 204 336)"/><ellipse cx="390" cy="336" rx="11" ry="6" transform="rotate(-40 390 336)"/></g>'
    return g + f'<g fill="none" stroke="{INK}" stroke-width="13" stroke-linejoin="round" stroke-linecap="round">{a}{extra}</g><g fill="none" stroke="{RIM}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round">{a}{extra}</g>'

def mouth(f):
    def op(d, t): return f'<clipPath id="m"><path d="{d}"/></clipPath><path d="{d}" fill="#8e2c36"/><g clip-path="url(#m)"><path d="{t}" fill="#fff"/><ellipse cx="348" cy="548" rx="30" ry="18" fill="#e87a80"/></g><path d="{d}" fill="none" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
    if f == 'normal': return op('M298 486 Q344 496 398 480 Q390 528 346 530 Q306 528 298 486 Z', 'M280 470 H410 V502 Q344 512 280 504 Z')
    if f == 'win': return op('M286 476 Q344 490 408 470 Q400 544 348 548 Q296 544 286 476 Z', 'M270 460 H420 V498 Q344 510 270 500 Z')
    if f == 'attack': return op('M308 492 Q350 474 392 488 Q404 540 352 544 Q302 540 308 492 Z', 'M290 470 H410 V500 Q350 506 290 500 Z')
    if f == 'focus': return f'<path d="M322 510 Q356 520 392 498" fill="none" stroke="{INK}" stroke-width="9" stroke-linecap="round"/>'
    return f'<path d="M304 524 Q320 496 338 512 Q354 528 370 508 Q386 494 398 518" fill="none" stroke="{INK}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>'

def svg(f):
    tilt = 'rotate(8 340 370) translate(4 10)' if f == 'hurt' else ''
    eyes = '' if f == 'focus' else eye(248, 368, 1, f) + eye(426, 368, .92, f)
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -14 640 640" width="640" height="640"><defs><clipPath id="h"><path d="{FACE}"/></clipPath><clipPath id="r"><path d="{HAIRP}"/></clipPath><linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset=".56" stop-color="{HAIR}"/><stop offset="1" stop-color="#6d5650"/></linearGradient></defs>
<g stroke="{INK}" stroke-linejoin="round"><path d="{FACE}" fill="{SKIN}" stroke-width="23"/><path d="{HAIRP}" fill="{HAIR}" stroke-width="40"/></g>
<path d="M132 356 C104 326 72 346 82 386 C90 424 118 440 140 430 Z" fill="{SKIN}" stroke="{INK}" stroke-width="12" stroke-linejoin="round"/><path d="M100 372 Q118 358 124 386 Q112 396 122 412" fill="none" stroke="{SKIN3}" stroke-width="8" stroke-linecap="round"/>
<path d="{FACE}" fill="{SKIN}"/><g clip-path="url(#h)"><path d="M90 300 L176 300 C168 400 200 500 330 560 L360 600 L60 600 Z" fill="{SKIN2}" opacity=".75"/><path d="M160 180 H520 V300 L500 318 C490 270 470 246 444 256 C436 232 420 214 412 212 C398 228 384 234 366 236 C364 214 358 200 352 196 C332 224 306 238 270 242 C262 224 236 258 206 266 C192 290 186 320 184 350 L150 380 Z" fill="{SKIN2}"/>
<ellipse cx="206" cy="458" rx="30" ry="15" fill="#f08c78" opacity=".45"/><ellipse cx="468" cy="454" rx="22" ry="14" fill="#f08c78" opacity=".45"/></g>
<path d="{HAIRP}" fill="url(#fade)" stroke="url(#fade)" stroke-width="18" stroke-linejoin="round"/><g clip-path="url(#r)"><g fill="{HAIR2}">{''.join(f'<path d="{p}"/>' for p in SHINE)}</g><g fill="none" stroke="{HAIR3}" stroke-width="11" stroke-linecap="round"><path d="M204 130 C214 116 228 106 244 100"/><path d="M302 122 C318 108 336 100 356 96"/><path d="M408 126 C426 118 444 118 460 122"/></g></g>
{eyes}<path d="M346 444 Q358 454 346 460" fill="none" stroke="{SKIN3}" stroke-width="8" stroke-linecap="round"/><g transform="{tilt}">{glasses(f)}</g>{brows(f)}<g transform="translate(0 -14)">{mouth(f)}</g></svg>'''

if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__)); sheet = Image.new('RGB', (2000, 400), '#ffffff')
    for i, f in enumerate(('normal', 'attack', 'hurt', 'win', 'focus')):
        im = Image.open(io.BytesIO(bytes(resvg_py.svg_to_bytes(svg_string=svg(f))))).convert('RGBA'); im.resize((400, 400), Image.LANCZOS).save(os.path.join(here, '../../game/assets/heads', 'juju.png' if f == 'normal' else f'juju_{f}.png'), optimize=True); b = im.resize((396, 396), Image.LANCZOS); sheet.paste(b, (i * 400 + 2, 2), b)
    sheet.save(os.path.join(here, '../shots/juju_heads.png'))
