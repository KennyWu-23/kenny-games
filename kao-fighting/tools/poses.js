// 姿勢一覽：每個人（直的）× 每個姿勢（橫的）。用 shot.sh 的 {"poses":[…]} 叫出來。
window.showPoses = names => {
  const R = KAO.roster, cv = document.querySelector('#poses') || Object.assign(document.createElement('canvas'), { id: 'poses', width: 1280, height: 720 }), g = cv.getContext('2d'), row = 720 / R.length;
  cv.style.cssText = 'position:fixed;inset:0;z-index:9'; document.body.append(cv); g.fillStyle = '#cfd8dc'; g.fillRect(0, 0, 1280, 720);
  const face = n => /^(hurt|gut|knock|down)/.test(n) ? 'hurt' : n === 'win' ? 'win' : /^(punch|kick|cpunch|sweep|apunch|akick|cast|dash|rise)/.test(n) ? 'attack' : 'normal';
  names.forEach((n, i) => R.forEach((c, r) => { const m = KAO.metrics(c.body), z = Math.min(0.72, row / 250); g.save(); g.translate(60 + i * 1240 / names.length, (r + 1) * row - 10); g.scale(z, z); KAO.drawFighter(g, c, m, KAO.skeleton(m, c.poses[n] || c.poses.idle1, 0, 0, 1), { face: face(n) }); g.restore(); KAO.text(g, n, 60 + i * 1240 / names.length, 10, 13); }));
};
