// 開機：畫布縮放、固定每秒 60 格的迴圈。網址參數（測試用）：
// ?p1=人物id&p2=人物id 直接開打、&cpu=0～2 2P 給電腦、&auto=0～2 兩邊都給電腦、&stage=場景id、&seed=數字、&debug=1
if (typeof document !== 'undefined') (async () => {
  const cv = document.querySelector('canvas'), g = cv.getContext('2d'), kb = KAO.keyboard, q = new URLSearchParams(location.search);
  let scale = 1; const fit = () => { const r = devicePixelRatio || 1, k = Math.min(innerWidth / KAO.W, innerHeight / KAO.H); cv.style.width = KAO.W * k + 'px'; cv.style.height = KAO.H * k + 'px'; cv.width = Math.round(KAO.W * k * r); cv.height = Math.round(KAO.H * k * r); scale = cv.width / KAO.W; };
  addEventListener('resize', fit); fit(); kb.listen(window); KAO.sound.init(); await KAO.loadHeads();
  const app = window.__kao = { keyboard: kb, scene: new KAO.Title(), debug: q.has('debug'), t: 0, pads: [new KAO.Pad(), new KAO.Pad()], go(s) { this.scene = s; this.pads.forEach(p => p.clear()); } };
  if (q.has('p1')) { const c = ['p1', 'p2'].map(k => KAO.fighter(q.get(k)) || KAO.roster[0]), a = q.has('auto') ? +q.get('auto') : null; app.go(new KAO.Fight({ p: c, cpu: [a, a ?? (q.has('cpu') ? +q.get('cpu') : null)], stage: q.get('stage'), seed: q.has('seed') ? +q.get('seed') : undefined })); }
  const tick = () => {
    app.t++; if (kb.hit.size) KAO.sound.start(); const solo = app.scene.solo; app.pads[0].set(solo ? kb.both() : kb.raw(0)); app.pads[1].set(solo ? {} : kb.raw(1)); if (kb.ime > 0) kb.ime--;
    if (kb.tapped('Digit0')) app.debug = !app.debug; if (kb.tapped('KeyM')) KAO.sound.on = !KAO.sound.on;
    app.scene.step(app.pads, app); kb.endTick();
  };
  let last = performance.now(), acc = 0; const step = 1000 / KAO.FPS;
  const loop = now => { acc = Math.min(acc + now - last, step * 5); last = now; while (acc >= step) { acc -= step; tick(); } g.setTransform(scale, 0, 0, scale, 0, 0); app.scene.draw(g, app.t, app); if (kb.ime > 0) KAO.text(g, KAO.TEXT.ime, KAO.W / 2, 130, 34, { col: '#ffb0a0' }); requestAnimationFrame(loop); };
  requestAnimationFrame(loop); app.ready = true;
})();
