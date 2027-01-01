# 剪預告片：uv run -q --no-project --with pillow --with imageio-ffmpeg --with numpy python tools/trailer.py tw|cn|en [--draft]
# 素材先用 pc/test/trailer.js 錄好（pc/test/out/trailer/<語言>_<名稱>.mp4、.json）；配樂和音效由這支自己算。輸出 pc/test/out/trailer/trailer_<語言>.mp4
import sys, json, subprocess, wave, pathlib, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import imageio_ffmpeg
FF = imageio_ffmpeg.get_ffmpeg_exe(); ROOT = pathlib.Path(__file__).resolve().parent.parent; D = ROOT / 'pc/test/out/trailer'; SR = 44100; FPS = 60
L = next((a for a in sys.argv[1:] if a in ('tw', 'cn', 'en')), 'tw'); DRAFT = '--draft' in sys.argv
TXT = {
 'tw': dict(crow='先澆熄牠身上的火', wolf='引牠撞碎自己的冰甲', drum='引牠撞上雷樁', demon='把黑氣打回去', fish='水邊釣魚', pet='摸摸小狗', skate='冰上滑一圈', town='六座小鎮，慢慢逛'),
 'cn': dict(crow='先浇熄它身上的火', wolf='引它撞碎自己的冰甲', drum='引它撞上雷桩', demon='把黑气打回去', fish='水边钓鱼', pet='摸摸小狗', skate='冰上滑一圈', town='六座小镇 慢慢逛'),
 'en': dict(crow='Put out its flames first', wolf='Bait it into smashing its own ice armor', drum='Lure it into the lightning rods', demon='Knock the dark orb back', fish='Fish by the water', pet='Pet the dog', skate='Skate a lap on the ice', town='Six towns to explore'),
}[L]
FONT = str(ROOT / 'pc/fonts' / dict(tw='WenKaiTC-Bold.ttf', cn='WenKaiTC-Bold.ttf', en='Gelasio.ttf')[L])
# 配樂：(曲名, 狀態, 起始小節, 結束小節, 一小節幾秒, 音量)
BAR = dict(b_drum=1.536, cloudpalace=3.158, town=2.5, b_demon=1.653, reedbay=2.449, festival=2.308)
def info(n): return json.loads((D / f'{L}_{n}.json').read_text('utf8'))
# 每段：(片段, 從第幾格, 秒數, 字幕, 字幕位置)
b = BAR['b_drum']; c = BAR['town'] / 2; d = BAR['b_demon'] * 2; e = BAR['reedbay']
CUT = json.loads((ROOT / 'pc/test/trailer_cut.json').read_text('utf8')); CUT.update(CUT.get(L, {})) # 每段從第幾格開始用（各語言的時間差一點，分開寫）
SEC = [
 dict(mus=('b_drum', '大招', 20, 24), vol=1.0, fo=0.15, shots=[(n, b, None) for n in ('a1', 'a2', 'a3', 'a4')]),
 dict(mus=('cloudpalace', '平常', 0, 2), vol=1.5, fi=0.35, fo=0.4, shots=[('b', 2 * BAR['cloudpalace'], None)]),
 dict(mus=('town', '白天', 32, 37), vol=1.0, fo=0.12, shots=[(f'c{i}', c, 'AREA') for i in range(1, 11)]),
 dict(mus=('b_demon', '大招', 20, 28), vol=1.0, fo=0.25, shots=[('d1', d, TXT['crow']), ('d2', d, TXT['wolf']), ('d3', d, TXT['drum']), ('d4', d, TXT['demon'])]),
 dict(mus=('reedbay', '白天', 4, 8), vol=1.15, fi=0.25, fo=0.25, shots=[('e1', e, TXT['fish']), ('e2', e, TXT['pet']), ('e3', e, TXT['skate']), ('e4', e, TXT['town'])]),
 dict(mus=('festival', '平常', 31, 36), vol=1.05, fi=0.4, fo=0.9, tail=1.4, shots=[('f', 5 * BAR['festival'] + 1.4, 'LOGO')]),
]
def caption(s, size, name):
    f = ImageFont.truetype(FONT, size)
    if L == 'en': f.set_variation_by_axes([700])
    x0, y0, x1, y1 = f.getbbox(s); p = 40; im = Image.new('RGBA', (x1 - x0 + 2 * p, y1 - y0 + 2 * p)); xy = (p - x0, p - y0)
    sh = Image.new('RGBA', im.size); ImageDraw.Draw(sh).text((xy[0], xy[1] + 4), s, font=f, fill=(0, 0, 0, 255), stroke_width=12, stroke_fill=(0, 0, 0, 255)); sh = sh.filter(ImageFilter.GaussianBlur(9))
    m = Image.new('L', im.size); ImageDraw.Draw(m).text(xy, s, font=f, fill=255); g = np.zeros((im.size[1], im.size[0], 4), np.uint8); t = np.linspace(0, 1, im.size[1])[:, None]; A, B = np.array([255, 240, 178]), np.array([240, 176, 74]); g[..., :3] = (A * (1 - t) + B * t)[:, None, :]; g[..., 3] = np.array(m)
    out = Image.alpha_composite(im, sh); ol = Image.new('RGBA', im.size); ImageDraw.Draw(ol).text(xy, s, font=f, fill=(58, 24, 10, 255), stroke_width=5, stroke_fill=(58, 24, 10, 255)); out = Image.alpha_composite(Image.alpha_composite(out, ol), Image.fromarray(g)); q = D / f'cap_{L}_{name}.png'; out.save(q); return q, out.size
def rd(p):
    w = wave.open(str(p)); a = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float32) / 32768; a = a.reshape(-1, w.getnchannels()); r = w.getframerate()
    if r != SR: n = int(len(a) * SR / r); X = np.arange(n) * r / SR; a = np.stack([np.interp(X, np.arange(len(a)), a[:, k]) for k in range(a.shape[1])], 1)
    return a if a.shape[1] == 2 else np.repeat(a, 2, 1)
inp, flt, cat, T, mus, fx = [], [], [], 0.0, [], []; k = 0; start = 0
for S in SEC:
    n0 = start; secs = sum(q[1] for q in S['shots']); mus.append((S, T, secs))
    for i, (name, sec, cap) in enumerate(S['shots']):
        J = info(name); a = CUT.get(name, 0); end = round((T + sec) * FPS); n = end - start; assert a + n <= J['n'], f'{name} 只有 {J["n"]} 格，要 {a + n}'
        fx += [((start + q[0] - a) / FPS + q[4], q[1], q[2], q[3]) for q in J['snd'] if a <= q[0] < a + n]
        inp += ['-i', str(D / f'{L}_{name}.mp4')]; v = f'[{k}:v]trim=start_frame={a}:end_frame={a + n},setpts=PTS-STARTPTS'; k += 1
        if i == 0 and S.get('fi'): v += f',fade=t=in:st=0:d={S["fi"]}'
        if i == len(S['shots']) - 1: v += f',fade=t=out:st={n / FPS - S["fo"]:.3f}:d={S["fo"]}'
        if cap and cap != 'LOGO':
            area = cap == 'AREA'; png, (w, h) = caption(J['name'] if area else cap, 76 if area else 62, name); x, y = (54, 1080 - h - 24) if area else ((1920 - w) // 2, 26 if name in (('e1', 'e3') if L != 'tw' else ('e1', 'e2', 'e3', 'e4')) else 1080 - h - 30); tl = n / FPS
            inp += ['-loop', '1', '-framerate', '60', '-t', f'{tl:.3f}', '-i', str(png)]; flt.append(f'[{k}:v]format=rgba,fade=t=in:st=0.05:d=0.16:alpha=1,fade=t=out:st={tl - 0.18:.3f}:d=0.16:alpha=1[c{k}]'); flt.append(v + f'[v{k}]'); flt.append(f'[v{k}][c{k}]overlay={x}:{y}:eof_action=pass,format=yuv420p[s{len(cat)}]'); k += 1
        elif cap == 'LOGO':
            im = Image.open(ROOT / f'docs/img/logo{"" if L == "tw" else "-" + L}.png').convert('RGBA'); im = im.crop(im.getbbox()); z = min(1180 / im.width, 620 / im.height); im = im.resize((round(im.width * z), round(im.height * z)), Image.LANCZOS)
            bg = Image.new('RGBA', (1920, 1080)); yy, xx = np.mgrid[0:1080, 0:1920]; r = np.hypot((xx - 960) / 960, (yy - 500) / 540); al = np.clip(0.72 - r * 0.28, 0.3, 0.72) * 255; bg.putalpha(Image.fromarray(al.astype(np.uint8))); bg.alpha_composite(im, ((1920 - im.width) // 2, 500 - im.height // 2)); png = D / f'end_{L}.png'; bg.save(png); at = 5.2
            inp += ['-loop', '1', '-framerate', '60', '-t', f'{n / FPS:.3f}', '-i', str(png)]; fo = n / FPS - S['fo']; flt.append(f'[{k}:v]format=rgba,fade=t=in:st={at}:d=0.9:alpha=1[c{k}]'); base, tail = v.rsplit(',fade=', 1); flt.append(base + f'[v{k}]'); flt.append(f'[v{k}][c{k}]overlay=0:0:eof_action=pass,fade={tail},format=yuv420p[s{len(cat)}]'); k += 1
        else: flt.append(v + f',format=yuv420p[s{len(cat)}]')
        cat.append(f'[s{len(cat)}]'); start = end; T += sec
N = round(T * SR); M = np.zeros((N + SR * 4, 2), np.float32); X = np.zeros_like(M)
(D / 'mus').mkdir(exist_ok=True); (D / 'snd').mkdir(exist_ok=True)
if not any((D / 'snd').iterdir()): subprocess.run(['node', 'tools/sound_check.js', str(D / 'snd')], cwd=ROOT, check=True, stdout=subprocess.DEVNULL)
for S, t, secs in mus:
    nm, mode, f, to = S['mus']; q = D / 'mus' / f'{nm}_{f}_{to}'; w = q / f'{nm}_{mode}.wav'
    if not w.exists(): q.mkdir(exist_ok=True); import os; subprocess.run(['node', 'tools/music_check.js', nm, mode, str(q)], cwd=ROOT, check=True, stdout=subprocess.DEVNULL, env={**os.environ, 'FROM': str(f), 'TO': str(to)})
    a = rd(w); a = a / max(1e-6, np.sqrt((a[:int(secs * SR)] ** 2).mean())) * 0.11 * S['vol']; n = min(len(a), round((secs + 0.5) * SR)); a = a[:n].copy(); z = np.ones(n); lim = round(secs * SR)
    if not S.get('tail') and n > lim: z[lim:] = np.linspace(1, 0, n - lim) ** 2   # 換段時餘音很快收掉
    if S.get('tail'): r = round(0.9 * SR); z[lim - r:lim] = np.linspace(1, 0, r); z[lim:] = 0
    s = round(t * SR); M[s:s + n] += a * z[:, None]
import glob; BANK = {}
for t, nm, v, p in fx:
    if nm not in BANK: BANK[nm] = [rd(x) for x in sorted(glob.glob(str(D / 'snd' / f'{nm}[0-9].wav')))]
    if not BANK[nm]: print('沒有音效', nm); continue
    a = BANK[nm][int(t * 7) % len(BANK[nm])]
    if abs(p - 1) > 0.01: n = int(len(a) / p); Y = np.arange(n) * p; a = np.stack([np.interp(Y, np.arange(len(a)), a[:, j]) for j in (0, 1)], 1)
    s = round(t * SR); n = min(len(a), len(X) - s); X[s:s + n] += a[:n] * v * 0.75
A = (M + X)[:N]; g = np.abs(A).max(1); win = int(0.005 * SR); pk = np.array([g[i:i + win].max() for i in range(0, N, win)]); gain = np.minimum(1, 0.86 / np.maximum(pk, 1e-6)); G2 = gain.copy()   # 只壓太大聲的瞬間，不會破音
for i in range(1, len(G2)): G2[i] = min(gain[i], G2[i - 1] + 0.02)
for i in range(len(G2) - 2, -1, -1): G2[i] = min(G2[i], G2[i + 1] + 0.12)
A = A * np.interp(np.arange(N), np.arange(len(G2)) * win + win / 2, G2)[:, None]; A[-int(0.05 * SR):] *= np.linspace(1, 0, int(0.05 * SR))[:, None]
print(f'{T:.2f} 秒；音樂平均 {20 * np.log10(np.sqrt((M[:N] ** 2).mean())):.1f} dB、音效 {20 * np.log10(np.sqrt((X[:N] ** 2).mean()) + 1e-9):.1f} dB、最大 {20 * np.log10(np.abs(A).max()):.1f} dB、被壓的時間 {(G2 < 0.99).mean() * 100:.0f}%')
w = wave.open(str(D / f'mix_{L}.wav'), 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(A, -1, 1) * 32767).astype('<i2').tobytes()); w.close()
fs = D / f'graph_{L}.txt'; fs.write_text(';\n'.join(flt) + ';\n' + ''.join(cat) + f'concat=n={len(cat)}:v=1:a=0' + (',scale=960:-2' if DRAFT else '') + '[v]', 'utf8')
out = D / 'draft.mp4' if DRAFT else ROOT / 'steam/trailer' / f'trailer_{L}.mp4'; out.parent.mkdir(exist_ok=True)
subprocess.run([FF, '-y', '-loglevel', 'error', *inp, '-i', str(D / f'mix_{L}.wav'), '-/filter_complex', str(fs), '-map', '[v]', '-map', f'{k}:a', '-c:v', 'libx264', '-preset', 'veryfast' if DRAFT else 'medium', '-profile:v', 'high', '-crf', '17', '-maxrate', '20M', '-bufsize', '40M', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', str(out)], check=True)
print(out, f'{out.stat().st_size / 1e6:.1f} MB')
