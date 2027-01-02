# 把 tools/shots/clip/名/*.jpg 合成 名.webp（動圖，編輯器裡直接會動）和 名.mp4（看片頁用）
# 用法：uv run --no-project --with pillow --with imageio-ffmpeg python tools/clip.py 名…
import sys, glob, subprocess, imageio_ffmpeg
from PIL import Image
D='tools/shots/clip/'
for n in sys.argv[1:]:
    F=sorted(glob.glob(D+n+'/*.jpg')); I=[Image.open(f).convert('RGB') for f in F]
    subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),'-y','-loglevel','error','-framerate','30','-i',D+n+'/%04d.jpg','-c:v','libx264','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',D+n+'.mp4'],check=True)
    I[0].save(D+n+'.webp',save_all=True,append_images=I[1:],duration=[33,33,34]*(len(I)//3)+[33]*(len(I)%3),loop=0,quality=82,method=2); print(n,len(I),'格')
