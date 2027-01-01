// 場景。draw(g, cam, t)：座標已經是場地座標（y＝0 是地板），cam.x 是鏡頭中間；遠的東西用 far() 捲慢一點。
// 目前兩個都是臨時的背景，之後換成正式的圖。
{
  const W = KAO.STAGE, box = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const far = (g, cam, k, fn) => { g.save(); g.translate((cam.x - W / 2) * k, 0); fn(); g.restore(); };
  const round = (g, x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  KAO.addStage({ id: 'living', name: '高家客廳', draw(g, cam) {
    box(g, -400, -900, W + 800, 900, '#e9d3b2'); for (let x = -400; x < W + 400; x += 90) box(g, x, -900, 44, 900, '#e4cba6');
    far(g, cam, 0.25, () => {
      for (const x of [420, 1380]) { round(g, x, -520, 270, 300, 10, '#8a5a3c'); round(g, x + 14, -506, 242, 272, 6, '#9fd3ea'); g.fillStyle = '#7db36a'; g.beginPath(); g.ellipse(x + 90, -230, 130, 60, 0, Math.PI, 0); g.fill(); box(g, x + 129, -506, 12, 272, '#8a5a3c'); box(g, x - 34, -540, 60, 350, '#c9604f'); box(g, x + 244, -540, 60, 350, '#c9604f'); }
      round(g, 830, -470, 340, 200, 12, '#26242c'); round(g, 844, -456, 312, 172, 6, '#3c5a78'); round(g, 780, -210, 440, 150, 10, '#a8734a'); for (const x of [800, 1010]) round(g, x, -192, 190, 112, 6, '#94613b');
      round(g, 60, -250, 300, 210, 34, '#5f8a7c'); round(g, 40, -140, 340, 110, 28, '#6f9d8e'); round(g, 1760, -330, 110, 290, 8, '#a8734a'); for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) box(g, 1772 + j * 18, -318 + i * 70, 13, 52, ['#c9604f', '#e0b04a', '#5b7fb0', '#6f9d8e'][(i + j) % 4]);
    });
    box(g, -400, -46, W + 800, 46, '#b98a5e'); box(g, -400, 0, W + 800, 300, '#c6935f'); g.strokeStyle = '#a97847'; g.lineWidth = 3; for (let y = 22, n = 0; y < 200; y += 30 + n * 8, n++) { g.beginPath(); g.moveTo(-400, y); g.lineTo(W + 400, y); g.stroke(); for (let x = -400 + (n % 2) * 120; x < W + 400; x += 240) { g.beginPath(); g.moveTo(x, y); g.lineTo(x - 8, y + 30 + n * 8); g.stroke(); } }
    g.fillStyle = 'rgba(176,64,64,.55)'; g.beginPath(); g.ellipse(W / 2, 46, 560, 30, 0, 0, 7); g.fill(); g.strokeStyle = '#f0d890'; g.stroke();
  } });
  KAO.addStage({ id: 'market', name: '巷口夜市', draw(g, cam, t) {
    const s = g.createLinearGradient(0, -700, 0, 0); s.addColorStop(0, '#1b1c3c'); s.addColorStop(1, '#5a3b66'); box(g, -400, -900, W + 800, 900, s);
    far(g, cam, 0.5, () => { for (let i = 0; i < 16; i++) { const h = 260 + (i * 97) % 190, x = -200 + i * 160; box(g, x, -h, 150, h, '#2b2746'); for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) if ((i * 7 + a * 3 + b * 5) % 4 < 2) box(g, x + 16 + a * 32, -h + 22 + b * 46, 18, 24, '#e8c26a'); } });
    far(g, cam, 0.2, () => { for (let i = 0; i < 7; i++) { const x = 20 + i * 300, c = ['#c94f4f', '#3f8f8a', '#d08a3a'][i % 3]; box(g, x + 10, -190, 220, 170, '#6a4a3a'); box(g, x + 22, -180, 196, 70, '#f4d28a'); box(g, x, -110, 240, 20, '#94613b'); for (let j = 0; j < 8; j++) { g.fillStyle = j % 2 ? '#f6ecd6' : c; g.beginPath(); g.moveTo(x - 10 + j * 32.5, -250); g.lineTo(x + 22.5 + j * 32.5, -250); g.lineTo(x + 22.5 + j * 32.5, -196); g.arc(x + 6 + j * 32.5, -196, 16.2, 0, Math.PI); g.fill(); } } });
    for (let i = 0; i < 15; i++) { const x = -100 + i * 160, y = -380 + Math.sin(i * 1.4) * 14 + Math.sin(t * 0.02 + i) * 3; g.fillStyle = 'rgba(255,150,80,.16)'; g.beginPath(); g.arc(x, y, 50, 0, 7); g.fill(); g.fillStyle = '#e0523c'; g.beginPath(); g.ellipse(x, y, 24, 20, 0, 0, 7); g.fill(); box(g, x - 9, y - 24, 18, 5, '#f0c860'); box(g, x - 9, y + 19, 18, 5, '#f0c860'); }
    box(g, -400, -22, W + 800, 22, '#3d3648'); box(g, -400, 0, W + 800, 300, '#4c4558'); for (let x = -400; x < W + 400; x += 130) box(g, x, 52, 70, 7, '#6b6378');
  } });
}
