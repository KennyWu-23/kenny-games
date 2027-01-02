# 小瓶子的頭像，八種表情。跑：PYTHONUTF8=1 uv run --no-project --with resvg-py --with pillow python tools/heads/xiaopingzi.py
# 快 4 歲的小男生：黑色短髮（Kenny 說要短，頭頂和兩側都貼著頭）、瀏海斜斜撥到一邊、圓耳朵露出來、眼睛笑起來彎彎的、露牙大笑。臉的位置跟 juju.py 一樣；小孩的眼睛低一點、臉頰鼓一點、下巴短一點。
import io, os, resvg_py
from PIL import Image
from juju import INK
SKIN, SKIN2, SKIN3, HAIR, HAIR2, HAIR3, BROW = '#ffdcb8', '#f3ba90', '#d98f68', '#2a2328', '#453a44', '#6d5f6c', '#3a2b2c'
FACE = 'M118 300 C104 352 98 404 124 448 C158 506 244 554 328 555 C410 554 482 506 502 448 C518 402 520 350 508 296 L470 180 L170 180 Z'
EAR = 'M140 366 C112 324 60 340 64 392 C67 440 108 462 142 444 Z'
# 一頂服貼的短髮：瀏海從右上往左下斜，髮尾一束一束
HAIRP = 'M150 342 C136 336 126 322 122 304 C104 236 118 162 182 116 C202 102 224 93 250 88 C254 79 264 72 280 72 C280 77 284 81 292 81 C396 69 484 107 514 179 C528 218 530 262 520 300 C518 314 514 324 510 330 C508 304 504 280 495 256 C492 240 484 228 472 217 C468 228 460 234 447 237 C447 225 441 215 431 207 C423 221 408 233 386 240 C388 229 386 220 380 212 C362 232 336 247 304 253 C307 243 307 234 303 226 C281 248 250 262 214 268 C198 284 186 308 180 336 Z'
SHINE = ['M150 210 C164 150 212 104 274 86 C240 120 216 156 206 200 C190 192 168 194 150 210 Z', 'M258 178 C282 128 334 92 398 88 C366 112 344 142 334 178 C312 164 282 164 258 178 Z', 'M396 168 C414 138 446 124 482 134 C506 156 520 182 524 210 C506 198 488 196 472 204 C456 182 426 168 396 168 Z']

def eye(x, y, w, f):
    s = 1 if x < 330 else -1
    if f in ('win', 'sing'): return f'<path d="M{x-40*w} {y+18} Q{x} {y-36} {x+40*w} {y+18}" fill="none" stroke="{INK}" stroke-width="15" stroke-linecap="round"/>'
    if f in ('hurt', 'strain'): return f'<path d="M{x-30*s} {y-26} L{x+28*s} {y+2} L{x-30*s} {y+28}" fill="none" stroke="{INK}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>'
    if f == 'tease':                                             # 要閉不閉：眼皮垂下來蓋住一大半，眼珠往上飄，兩邊不一樣高
        h, t = (30, 2) if s > 0 else (20, 8); i = f'e{int(x)}'; slit = f'M{x-41*w} {y+t} Q{x} {y+t-7} {x+41*w} {y+t} C{x+38*w} {y+t+h*.9} {x+20*w} {y+t+h} {x} {y+t+h} C{x-20*w} {y+t+h} {x-38*w} {y+t+h*.9} {x-41*w} {y+t} Z'
        return f'''<path d="M{x-42*w} {y+t} C{x-38*w} {y-38} {x+38*w} {y-38} {x+42*w} {y+t} Z" fill="{SKIN2}"/><path d="M{x-36*w} {y-20} Q{x} {y-46} {x+36*w} {y-20}" fill="none" stroke="{SKIN3}" stroke-width="7" stroke-linecap="round"/><clipPath id="{i}"><path d="{slit}"/></clipPath><path d="{slit}" fill="#fff"/><g clip-path="url(#{i})"><ellipse cx="{x+4}" cy="{y+t-9}" rx="{26*w}" ry="25" fill="#2e1c1a"/><ellipse cx="{x+4}" cy="{y+t+5}" rx="{16*w}" ry="8" fill="#7d4c38"/></g><path d="{slit}" fill="none" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/><path d="M{x-45*w} {y+t+3} Q{x} {y+t-9} {x+45*w} {y+t+3}" fill="none" stroke="{INK}" stroke-width="14" stroke-linecap="round"/>'''
    mad = f == 'attack'; top = {'attack': -22, 'focus': -26}.get(f, -36); d = 13 * mad; t1, t2 = (top, top + d) if s == 1 else (top + d, top); i = f'e{int(x)}'; low = 44 if f != 'normal' else 38
    shape = f'M{x-41*w} {y+t1+14} Q{x} {y+top-14} {x+41*w} {y+t2+14} C{x+43*w} {y+22} {x+27*w} {y+low-1} {x} {y+low} C{x-27*w} {y+low-1} {x-43*w} {y+22} {x-41*w} {y+t1+14} Z'
    iy, r = y, (32, 41)
    star = f'<path d="M{x+14*w} {y-32} q3 16 18 19 q-15 3 -18 19 q-3 -16 -18 -19 q15 -3 18 -19 Z" fill="#fff"/>' if f == 'focus' else f'<circle cx="{x+15*w}" cy="{iy-13}" r="12" fill="#fff"/>'
    return f'''<clipPath id="{i}"><path d="{shape}"/></clipPath><path d="{shape}" fill="#fff"/><g clip-path="url(#{i})"><ellipse cx="{x+4}" cy="{iy+4}" rx="{r[0]*w}" ry="{r[1]}" fill="#2e1c1a"/><ellipse cx="{x+4}" cy="{iy+21}" rx="{22*w*r[0]/32}" ry="{19*r[1]/41}" fill="#7d4c38"/><ellipse cx="{x+4}" cy="{iy+2}" rx="{14*w*r[0]/32}" ry="{19*r[1]/41}" fill="#1a0f10"/><path d="M{x-50} {y+top-20} H{x+50} V{y+top+15} Q{x} {y+top+3} {x-50} {y+top+15} Z" fill="#6a4a50" opacity=".3"/>{star}<circle cx="{x-8*w}" cy="{iy+22}" r="6" fill="#fff" opacity=".9"/></g>
<path d="M{x-44*w} {y+t1+18} Q{x} {y+top-18} {x+44*w} {y+t2+18}" fill="none" stroke="{INK}" stroke-width="14" stroke-linecap="round"/>'''

def brows(f):
    d = {'normal': ('M196 306 Q240 284 292 300', 'M384 298 Q428 282 466 304'), 'win': ('M194 292 Q240 262 294 282', 'M382 280 Q430 260 468 290'), 'attack': ('M188 284 Q246 290 304 324', 'M372 324 Q424 288 474 282'), 'focus': ('M190 294 Q244 284 300 308', 'M376 308 Q430 282 472 292'),
         'hurt': ('M192 316 Q236 302 286 278', 'M390 278 Q434 302 470 314'), 'sing': ('M192 284 Q240 250 294 272', 'M382 270 Q430 248 470 282'), 'tease': ('M194 292 Q242 262 294 284', 'M382 296 Q428 282 468 304'), 'strain': ('M188 300 Q246 304 302 330', 'M374 330 Q424 302 474 298')}[f]
    return ''.join(f'<path d="{p}" fill="none" stroke="{BROW}" stroke-width="15" stroke-linecap="round"/>' for p in d)

def mouth(f):
    def op(d, t, ty=548): return f'<clipPath id="m"><path d="{d}"/></clipPath><path d="{d}" fill="#96303a"/><g clip-path="url(#m)"><path d="{t}" fill="#fff"/><ellipse cx="350" cy="{ty}" rx="34" ry="19" fill="#f08a8a"/></g><path d="{d}" fill="none" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
    dim = f'<g fill="none" stroke="{SKIN3}" stroke-width="7" stroke-linecap="round"><path d="M264 472 Q257 480 261 491"/><path d="M430 464 Q438 472 435 483"/></g>'
    if f == 'normal': return op('M276 482 Q346 502 420 473 Q408 540 348 543 Q288 540 276 482 Z', 'M260 464 H430 V504 Q346 520 260 505 Z', 552) + dim
    if f == 'win': return op('M274 476 Q346 497 422 467 Q412 550 348 553 Q282 550 274 476 Z', 'M250 458 H440 V498 Q346 514 260 500 Z', 552) + dim
    if f == 'attack': return op('M300 494 Q350 472 398 488 Q412 544 352 548 Q292 544 300 494 Z', 'M280 468 H420 V500 Q350 507 280 502 Z', 554)
    if f == 'sing': return op('M292 486 Q350 452 406 480 Q430 558 352 562 Q272 560 292 486 Z', 'M270 440 H430 V482 Q350 476 270 492 Z', 560)
    if f == 'focus': return f'<path d="M302 500 Q352 530 404 484" fill="none" stroke="{INK}" stroke-width="10" stroke-linecap="round"/><path d="M398 478 q12 2 14 12" fill="none" stroke="{SKIN3}" stroke-width="7" stroke-linecap="round"/>'
    if f == 'tease': return f'<path d="M290 486 Q348 506 408 480" fill="none" stroke="{INK}" stroke-width="10" stroke-linecap="round"/><path d="M322 497 Q350 503 380 493 C388 530 378 566 352 568 C326 568 316 532 322 497 Z" fill="#f4848c" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/><path d="M351 506 Q353 526 351 540" fill="none" stroke="#c9505e" stroke-width="6" stroke-linecap="round"/>'
    if f == 'strain': return f'<path d="M322 512 Q338 496 352 510 Q366 496 380 508" fill="none" stroke="{INK}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>'
    return op('M304 514 Q350 474 396 508 Q404 546 352 549 Q298 548 304 514 Z', 'M290 470 H410 V496 Q350 490 290 502 Z', 554)

def svg(f):
    red = f == 'strain'; cheek = f'<ellipse cx="190" cy="462" rx="{46 if red else 36}" ry="{30 if red else 20}" fill="#f4705e" opacity="{.6 if red else .42}"/><ellipse cx="470" cy="458" rx="{34 if red else 27}" ry="{28 if red else 18}" fill="#f4705e" opacity="{.6 if red else .42}"/>'
    sweat = '<path d="M508 236 C496 262 490 274 496 286 C504 300 524 298 528 284 C531 272 520 258 508 236 Z" fill="#a8e0ff" stroke="#2b1c22" stroke-width="8" stroke-linejoin="round"/>' if red else ''
    tear = '<path d="M196 404 C180 430 176 446 186 458 C198 468 214 458 212 442 C211 430 204 420 196 404 Z" fill="#8fd6ff" stroke="#3f8fd0" stroke-width="6" stroke-linejoin="round"/>' if f == 'hurt' else ''
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -14 640 640" width="640" height="640"><defs><clipPath id="h"><path d="{FACE}"/></clipPath><clipPath id="r"><path d="{HAIRP}"/></clipPath><linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset=".62" stop-color="{HAIR}"/><stop offset="1" stop-color="#7d6257"/></linearGradient></defs>
<g stroke="{INK}" stroke-linejoin="round"><path d="{FACE}" fill="{SKIN}" stroke-width="23"/><path d="{HAIRP}" fill="{HAIR}" stroke-width="34"/></g>
<path d="{EAR}" fill="{SKIN}" stroke="{INK}" stroke-width="13" stroke-linejoin="round"/><path d="M84 388 Q104 366 116 394 Q102 406 114 424" fill="none" stroke="{SKIN3}" stroke-width="8" stroke-linecap="round"/>
<path d="{FACE}" fill="{SKIN}"/><g clip-path="url(#h)"><path d="M80 300 L164 300 C150 400 196 500 330 560 L360 600 L40 600 Z" fill="{SKIN2}" opacity=".7"/><path d="M140 180 H530 V330 C520 282 504 254 480 232 C466 248 452 254 436 252 C420 250 398 258 376 258 C350 262 322 268 292 274 C262 280 238 286 220 292 C206 306 198 322 188 338 L140 338 Z" fill="{SKIN2}"/>{cheek}</g>
{brows(f)}<path d="{HAIRP}" fill="url(#fade)" stroke="url(#fade)" stroke-width="12" stroke-linejoin="round"/><g clip-path="url(#r)"><g transform="matrix(.93 0 0 .76 20 44)"><g fill="{HAIR2}">{''.join(f'<path d="{p}"/>' for p in SHINE)}</g><g fill="none" stroke="#17121a" stroke-width="6" stroke-linecap="round" opacity=".7"><path d="M392 84 C352 130 318 190 300 254"/><path d="M468 116 C440 150 410 200 384 238"/><path d="M262 92 C208 150 176 220 168 300"/><path d="M500 156 C490 180 482 210 478 238"/></g><g fill="none" stroke="{HAIR3}" stroke-width="11" stroke-linecap="round"><path d="M190 142 C202 126 216 114 234 106"/><path d="M318 110 C334 100 350 95 368 94"/></g></g></g>
{eye(248, 382, 1, f)}{eye(424, 382, .92, f)}{tear}<path d="M334 448 Q346 458 358 447" fill="none" stroke="{SKIN3}" stroke-width="8" stroke-linecap="round"/><g transform="translate(0 -10)">{mouth(f)}</g>{sweat}</svg>'''

if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__)); faces = ('normal', 'attack', 'hurt', 'win', 'focus', 'tease', 'strain', 'sing'); sheet = Image.new('RGB', (1600, 800), '#ffffff')
    for i, f in enumerate(faces):
        im = Image.open(io.BytesIO(bytes(resvg_py.svg_to_bytes(svg_string=svg(f))))).convert('RGBA'); im.resize((400, 400), Image.LANCZOS).save(os.path.join(here, '../../game/assets/heads', 'xiaopingzi.png' if f == 'normal' else f'xiaopingzi_{f}.png'), optimize=True); b = im.resize((396, 396), Image.LANCZOS); sheet.paste(b, (i % 4 * 400 + 2, i // 4 * 400 + 2), b)
    sheet.save(os.path.join(here, '../shots/xiaopingzi_heads.png'))
