# 地圖小人的底圖和站姿：草稿 ai-draw/sw/st/rough_名字.png → 本機繪圖模型圖生圖畫細，一次只跑一張
# 用法：cd C:/Users/user/ai-draw; uv run --no-project --with pillow python <這個檔> 名字… 強度… 種子…（逗號分開）→ sw/st/名字_種子_強度.png。名字後面加 S＝專屬站姿（草稿由 pose.py 產生），其他＝垂手的底圖
import os,sys,subprocess,time
os.chdir('C:/Users/user/ai-draw');sys.path.insert(0,'.')
import cool
SH="Pixel art style. High quality hand-pixelled JRPG character sprite reference sheet: the same adult character drawn three times in a row at the same size, full body from head to feet. Left: front view. Middle: side view facing left. Right: back view. Super-deformed three-heads-tall proportions with a large head, but clearly a mature adult face with narrow eyes, straight nose and defined jaw. Clean refined shading with smooth folds in the cloth, delicate hair strands, thin dark outlines, light from upper left. Plain flat solid magenta background, no shadow, no text, no border. Character: "
W=dict(
doulun=("an adult man aged twenty-eight, seasoned mercenary, lean athletic, short tousled spiky pale lavender-grey hair, thick stern eyebrows, small narrow amber eyes, bare arms, sleeveless muted teal vest laced at the chest with a white shirt collar, tan leather forearm bracers, wide brown leather belt with a white cloth sash hanging from it, khaki trousers, tall tan-brown leather boots.","standing relaxed and aloof with both arms firmly crossed over his chest, forearms folded, feet apart. In the back view the elbows are visible at both sides."),
patia=("a mature adult woman aged twenty-eight, professional thief, tall slender build with long slim straight legs, shoulder-length straight sage green hair with bangs, elegant slim oval adult face with small narrow half-lidded almond-shaped amber eyes, slim nose, rose lips, cool confident look, thin dark purple choker around her slender bare neck, open white shawl collar draped over the shoulders, dark olive-brown long-sleeved jacket fitted at the waist and ending at the hips with white lace embroidery along the hem and front, plain straight white trousers, olive-brown ankle boots. Modest practical clothing.",""),
jis=("a rugged adult man in his thirties, medieval fantasy town watch volunteer, short messy spiky dark brown hair, thick eyebrows, light stubble, plain ochre tan belted cloth tunic with a simple white collar, a yellow cloth strap across the chest, brown leather belt with a small pouch, white cuffs, brown gloves, off-white trousers, tan leather boots. No insignia, no badges, no medals, no pockets.",""),
ian=("a friendly adult man in his thirties, medieval fantasy town watch volunteer, neat golden blond hair with side-swept bangs, gentle long face, plain ochre tan belted cloth tunic with a simple white collar, a yellow cloth strap across the chest, brown leather belt, white cuffs, brown gloves, off-white trousers, tan leather boots. No insignia, no badges, no medals, no pockets.",""))
STAND=dict(
doulun="standing relaxed and aloof with both arms firmly crossed over his chest, one forearm resting on top of the other, hands tucked against the opposite upper arms, feet apart. In the side view the arms are crossed in front of the chest. In the back view only the elbows are visible at both sides.",
patia="standing relaxed with her weight on one leg, one hand resting on her hip with the elbow pointing out, the other arm hanging loosely at her side.",
jis="standing at ease with one hand resting on his belt with the elbow pointing out, the other arm hanging loosely at his side.",
ian="standing confidently with both hands resting on his belt at the hips, elbows pointing out, feet apart.")
for n in sys.argv[1].split(','):
  for st in sys.argv[2].split(','):
    for sd in sys.argv[3].split(','):
        out=f'sw/st/{n}_{sd}_{st}.png'
        if os.path.exists(out): continue
        cool.wait(); t=time.time(); a,b=W[n.rstrip('MNS')]; b='standing upright and relaxed, both arms hanging straight down at the sides and slightly away from the body, empty hands, feet slightly apart.' if not n.endswith('S') else STAND[n.rstrip('S')]
        r=subprocess.run(['C:/Users/user/ai-draw/bin/sd-cli.exe','--diffusion-model','models/z.gguf','--llm','models/qwen3-4b.gguf','--vae','models/ae.safetensors','--lora-model-dir','models/lora','-p',SH+a+' Pose: '+b+' No weapons.'+(' <lora:pixel:0.4>'),'--cfg-scale','1.0','--steps','14','-W','1216','-H','704','-i',f'sw/st/rough_{n}.png','--strength',st,'--diffusion-fa','--offload-to-cpu','-s',sd,'-o',out],capture_output=True,text=True,errors='ignore',cwd='C:/Users/user/ai-draw')
        print(n,st,sd,'ok' if r.returncode==0 else r.stderr[-400:],round(time.time()-t),'s',cool.temp(),'C',flush=True)
