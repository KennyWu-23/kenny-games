# 設定集的遊戲畫面（docs/img/*.webp）全部重拍：人物、比例尺、地圖改了以後跑一次
# 用法（在 sealwing/ 底下跑，先 npm run build）：uv run --no-project --with pillow python tools/guide_shots.py [段…]    不寫段就是全部；一段大約 20～60 秒，一段一個 Chrome，依序跑
#   加 look＝只截圖到 tools/shots/gs_名字.png，不換掉 docs/img
import json, os, subprocess, sys
from PIL import Image
BASH = next((p for p in ('C:/Program Files/Git/bin/bash.exe',) if os.path.exists(p)), 'bash')      # 要用 Git 的 bin/bash，usr/bin 那個找不到 node
ON, OFF = {'eval': 'void (window.quick=1)'}, {'eval': "void (window.quick=0,__sw.keys.delete('fast'))"}
PLAY = "__sw.g.mode==='play'"
HELP = """void (window.quick=0,window.want=null,document.querySelector('#hint').style.display='none',setInterval(()=>{if(window.quick)__sw.keys.add('fast');
const t=document.querySelector('#dlg .text').textContent;if(window.want&&__sw.talking()&&t.includes(window.want)){window.want=null;window.quick=0;__sw.keys.delete('fast');window.held=1}},4),
window.visit=async(k,x,z,d)=>{await __sw.g.need(k);__sw.g.calm=9999;__sw.g.enter(__sw.g[k]);__sw.g.fill(k,1);__sw.warp(x,z,d||'down')})"""
WIN = {'eval': "void (__sw.g.calm=9999,__sw.g.fought=[],__sw.g.fight=async o=>{__sw.g.fought.push(o.foes.join('+'));return 'win'})"}      # 不真的打，直接算贏
AUTO = {'eval': "void setInterval(()=>{const b=__sw.BT.state?.();if(window.auto&&b&&(b.go||b.menu&&b.menu.u!==window.stopAt))__sw.BT.key('KeyZ')},120)"}
def J(s): return {'eval': f'void ({s})'}
def U(c, ms=30000): return {'until': c, 'ms': ms}
def shot(n, wait=500): return [{'wait': wait}, {'shot': 'gs_' + n}]
def say(t, n=None, wait=500, ms=60000): return [J(f'window.held=0,window.want={json.dumps(t, ensure_ascii=False)},window.quick=1'), U('window.held===1', ms), U("document.querySelector('#dlg').classList.contains('end')", 9000)] + (shot(n, wait) if n else [])      # 快轉到這句台詞、等字出完、截圖
def warp(x, z, d='down', ms=0): return [{'warp': [x, z, d]}, {'wait': 120}] + ([{'hold': {'right': 'ArrowRight', 'left': 'ArrowLeft', 'up': 'ArrowUp', 'down': 'ArrowDown'}[d], 'ms': ms}] if ms else [])
def visit(k, x, z, n, d='down', wait=3600): return [J(f"visit('{k}',{x},{z},'{d}')"), U(f'__sw.map===__sw.g.{k}'), *shot(n, wait)]
play = [ON, U(PLAY), OFF]
def at(m): return [ON, U(f'__sw.map===__sw.g.{m}&&{PLAY}'), OFF]
L = {
 '1': [AUTO, *play, *shot('chest', 3400), J('__sw.g.opened=true'), J("window.auto=1,window.stopAt='多倫'"), ON, U("__sw.BT.state()?.menu?.u==='多倫'", 60000), OFF, *shot('battle', 300), J('window.stopAt=0'), ON, U("__sw.g.mode!=='battle'", 60000), *say('使得挺順手', 'talk'), ON, U(PLAY + '&&__sw.hero===__sw.g.du'), OFF, *shot('cave', 900)],
 '2': [*say('開什麼大會', 'hall', 2600), *say('新來的'), {'press': 'KeyZ'}, *say('……是。', 'alus'), *play, *warp(12.2, -2, 'right'), *shot('path', 900)],
 '3': [*play, *warp(5.6, -.4, 'right', 900), *say('哇啊', 'bridge', 2600), *play, *warp(23, -1.7, 'right', 500), *at('lair'), *warp(0, -1.8, 'right', 600), *say('這些異端', 'priest'), ON, U('__sw.view.gray>.4'), OFF, U('__sw.view.gray>.98'), *shot('stop', 1500), *say('為……為什麼', 'after'), *say('麻煩好不好', 'wisp', 900)],
 '4': [*say('開什麼玩笑', 'broken'), *play, *warp(4, -5.3, 'up', 500), *say('一直在搖', 'deep', 2600), ON, U('__sw.map===__sw.g.lair'), OFF, U("__sw.g.al.dir==='up'&&!__sw.g.al.moving&&__sw.g.al.x>18"), *shot('gap'), *play, *warp(4, -11.3, 'up', 500), *play, *warp(-11.6, 1, 'left', 500), *at('lair'), *warp(17.2, -3.2, 'right', 700), *at('nest'), J('__sw.g.calm=9999,__sw.g.roam.splice(1).forEach(b=>b.show(false))'), {'wait': 2800}, *warp(-1.4, -2.6, 'right', 250), *shot('nest', 100)],
 '5': [*play, *warp(4.6, -2.2, 'right', 500), U("__sw.g.mode==='cut'&&__sw.hero.dir==='up'"), *shot('stele', 250), *say('雙刃', 'verse', 2000), *say('你怎麼了', 'ache', 1200)],
 '6': [*say('女人……', 'meet'), *say('抓住我的手'), {'press': 'KeyZ'}, *shot('hold', 2300), *at('stele'), *warp(14, -2.6, 'right', 900), *at('fork'), *warp(-2.35, -5.5, 'up', 1000), *at('warren'), J('__sw.g.calm=9999,__sw.g.roam.splice(0).forEach(b=>b.show(false))'), *warp(8.4, .4, 'right', 700), *say('往這邊走', 'wall', 2600)],
 '7': [ON, U('__sw.g.blade.mesh.visible'), OFF, U('__sw.g.blade.tex.offset.x*24>16.5'), *shot('strike', 0), ON, U("__sw.g.la.dir==='up'&&__sw.g.la.z<-5&&__sw.g.al.dir==='right'"), OFF, *shot('broke', 1100), *play, J('__sw.g.calm=9999,__sw.g.roam.splice(0).forEach(b=>b.show(false))'), *warp(40, -.8, 'right'), {'hold': 'ArrowRight', 'ms': 700, 'shot': 'gs_runout'}],
 '8': [*shot('outside', 2600), ON, U('__sw.g.la.mesh.visible&&__sw.view.x>11.5'), OFF, *shot('itsyou'), ON, U('__sw.g.la.gone.value>.05'), OFF, U('__sw.g.la.gone.value>.25'), *shot('vanish', 0)],
 '9': [U('__sw.talking()'), {'wait': 900}, J("document.querySelector('#dlg').style.visibility='hidden'"), *shot('study', 300), J("document.querySelector('#dlg').style.visibility=''"), *say('喚醒了黑暗', 'lion', 1500)],
 '10': [WIN, *play, *shot('forest', 3600), *warp(17.2, -7.6, 'right'), *shot('spring', 900), *warp(-19.6, 14.6, 'down', 800), *at('camp'), *warp(-3.4, 1.4, 'up', 800), *say('是這裡嗎', 'camp', 3200)],
 '11': [*play, *warp(-3.4, -2.4, 'up'), *shot('lodge', 900)],
 '12': [*play, J('__sw.g.calm=9999'), *warp(-4.8, -1, 'right'), {'wait': 800}, *play, *warp(1.4, -3.5, 'up'), *at('lodge'), {'wait': 900}, *play, *warp(3.2, -4, 'up'), ON, U("__sw.g.mode==='battle'", 60000), OFF, U('__sw.BT.state()?.menu'), *shot('cellar', 1100)],
 '13': [WIN, *play, *shot('prowl', 1500)],
 '14': [ON, U('__sw.g.du.mesh.visible&&__sw.g.du.z>-2.4&&__sw.view.gray>.1', 60000), OFF, *shot('jump', 300), ON, U('__sw.g.stills[1]?.mesh.visible&&__sw.map.folk?.[1]?.sink', 60000), OFF, *shot('heal', 2000)],
 '16': [WIN, *play, *visit('vale', -1.6, 1.4, 'vale'), *visit('town', 0, -1.2, 'town'), *visit('church', 0, 1, 'church'), *visit('nave', 0, 1.6, 'nave'), *visit('inn', 3, 1.4, 'inn'), *visit('innup', 5.4, .3, 'elicia', 'right'),
        *visit('forge', 0, -1, 'x', 'up'), {'press': 'KeyZ'}, {'wait': 1500}, {'press': 'KeyZ'}, *shot('shop', 700), {'press': 'KeyX'}, {'wait': 400}, {'press': 'KeyX'}, *play, {'press': 'KeyC'}, *shot('status', 700)],
 '18': [WIN, *at('refect'), J("__sw.g.sig='out'"), U('__sw.map===__sw.g.garden'), *say('不太相稱', 'kris', 900), ON, U('__sw.g.fought.length>0', 60000), *say('看得見我的', 'angel', 600), ON, U('__sw.map===__sw.g.brink&&__sw.g.pa.mesh.visible', 60000), OFF, *shot('night', 3000)],
 '18b': [*at('refect'), J("__sw.g.calm=9999,__sw.g.sig='out'"), ON, U("__sw.g.mode==='battle'", 60000), OFF, *shot('fate', 4600)],
 '19': [WIN, *play, J('__sw.g.party.bag.pass=1,__sw.g.done.foundneck=1,__sw.g.done.rumor=1'), *warp(2.1, 22.6, 'down'), *at('town'), *warp(34, 4.3, 'right'), *at('east'), *warp(17.6, .4, 'right'), *say('可以過去', 'gate', 700)],
 '20': [WIN, *play, *warp(6.4, 1.2, 'up'), *shot('city', 900), *warp(6.4, -1.7, 'up', 400), *at('tavern'), *warp(-3.4, -2, 'up'), {'go': '__sw.g.done.room', 'ms': 15000}, *play, *warp(4, -.8, 'right'), {'go': '__sw.g.done.rosa', 'ms': 15000}, *play, *warp(7.2, -4.4, 'up'), U('__sw.map===__sw.g.suite'), *say('不要吵我', 'suite', 600), ON, U('__sw.map===__sw.g.inner&&__sw.g.al.mesh.visible', 60000), OFF, *shot('inner', 3600)],
}
if __name__ == '__main__':
    a = sys.argv[1:]; look = 'look' in a; bad = []
    for k in [x for x in a if x != 'look'] or L:
        S = [J(f"location.hash='#{k.rstrip('b')}'"), {'press': 'KeyZ'}, {'press': 'KeyH'}, {'eval': HELP}] + L[k]
        r = subprocess.run([BASH, 'tools/shot.sh', json.dumps(S, ensure_ascii=False), '1600x900'], capture_output=True, text=True, encoding='utf8', errors='ignore')
        out = [t for t in r.stdout.splitlines() if t.startswith(('ERR', '等不到', 'error', 'warn'))] + ([] if '每秒' in r.stdout else ['沒有跑完：' + (r.stderr or r.stdout)[-200:]]); print(k, 'OK' if not out else out, flush=True); bad += out
        for n in [s['shot'][3:] for s in L[k] if s.get('shot')]:
            if not look and n != 'x' and not out: Image.open(f'tools/shots/gs_{n}.png').convert('RGB').save(f'docs/img/{n}.webp', quality=84, method=6)
    print('有問題的段沒有換圖' if bad else '完成')
