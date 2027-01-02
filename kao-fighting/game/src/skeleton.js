// 身材比例 → 骨架。畫面和打擊判定都用這裡算出來的同一組關節，所以看起來打到就是打到。
// 角度：0＝垂直往下、90＝往前、180＝往上（身體的 lean 是往前傾幾度）。
{
  const { sin, cos, clamp } = KAO;
  // body：cm 身高、head 頭的大小、build 胖瘦、belly 肚子、arms／legs 手腳長短（後面五個 1＝一般，肚子 0＝沒有）、feet 鞋子大小（可以不寫）。比例怎麼來的見 docs/character-art.md
  KAO.metrics = b => {
    const H = 214 + (b.cm - 165) - Math.max(0, 150 - b.cm) * 0.4;   // 大人之間的差距比真人收斂一點；小孩照真的比例縮小（102 公分大約是 165 公分的六成），不然幼稚園的會像小學生
    const headH = H * 0.56 * b.head, rest = H * 1.06 - headH, foot = H * 0.05 * (b.feet || 1), leg = rest * 0.56 * b.legs, w = Math.sqrt(b.build);
    return {
      H, headR: headH / 2, neck: -H * 0.02, foot, torso: rest - leg, thigh: (leg - foot) * 0.5, shin: (leg - foot) * 0.5, upper: rest * 0.22 * b.arms, fore: rest * 0.215 * b.arms,
      // 出招時手腳拉長的倍率：矮的、有肚子的拉多一點，不然手短的一定吃虧
      boost: clamp(2 + (229 - H) / 32 + b.belly * 0.6, 1.6, 5.2),
      half: H * 0.09 * b.build, belly: H * 0.07 * b.belly, limb: H * 0.072 * w, hand: H * 0.05 * w, shoe: H * 0.15 * (b.feet || 1),
      push: H * 0.255 * b.head + H * 0.03 * b.belly,    // 兩個人不能靠得比這個更近：頭最寬，兩顆頭不疊在一起
    };
  };
  const at = (o, a, l) => ({ x: o.x + sin(a) * l, y: o.y + cos(a) * l });
  // 算出所有關節的場地座標。(x, y) 是腳底的位置，dir 是面向（1 右、-1 左），aim 是出招時手腳往上抬幾度
  KAO.skeleton = (m, p, x, y, dir, aim = 0) => {
    const hip = { x: 0, y: 0 }, sh = at(hip, 180 - p.lean, m.torso), tilt = p.lean * 0.45 + p.head, d = m.half * 0.86, da = aim * p.aim, sa = 1 + (p.sa - 1) * m.boost, sl = 1 + (p.sl - 1) * m.boost;
    const arm = (o, a, b, s) => { const e = at(o, a, m.upper * s); return [o, e, at(e, b, m.fore * s)]; };
    const leg = (o, a, b, s) => { const k = at(o, a, m.thigh * s); return [o, k, at(k, b, m.shin * s)]; };
    const useLeg = p.sl > 1.02, tw = p.tw * m.half * 0.17, k = {
      hip, sh, neck: at(sh, 180 - tilt, m.neck),
      af: arm({ x: sh.x - d, y: sh.y + m.limb * 0.6 }, p.af1 + (useLeg ? 0 : da), p.af2 + (useLeg ? 0 : da), sa),
      ab: arm({ x: sh.x + d, y: sh.y + m.limb * 0.6 }, p.ab1, p.ab2, 1),
      lf: leg({ x: -d * 0.6, y: 0 }, p.lf1 + (useLeg ? da : 0), p.lf2 + (useLeg ? da : 0), sl),
      lb: leg({ x: d * 0.6, y: 0 }, p.lb1, p.lb2, 1),
    };
    // 轉腰：骨盆往一邊、肩膀往另一邊
    k.lf[0].x += tw; k.lb[0].x -= tw; k.af[0].x -= tw; k.af[1].x -= tw / 2; k.ab[0].x += tw; k.ab[1].x += tw / 2;
    const pts = [hip, sh, k.neck, ...k.af, ...k.ab, ...k.lf, ...k.lb];
    if (p.rot) for (const q of pts) { const a = q.x, b = q.y; q.x = a * cos(p.rot) - b * sin(p.rot); q.y = a * sin(p.rot) + b * cos(p.rot); }
    const nod = (tilt + p.rot) * 0.72; k.head = at(k.neck, 180 - nod, m.headR * 0.84); pts.push(k.head);
    // 最低的那一點貼地：腳是看腳跟或前腳掌真正碰到地的地方；躺下時換成身體或頭。不會浮起來，也不會陷進地板
    const sole = (f, t) => f.y + m.foot * cos(t) + m.shoe * (t < 0 ? 0.36 : 0.3) * Math.abs(sin(t));
    const low = Math.max(sole(k.lf[2], p.tf - p.rot), sole(k.lb[2], p.tb - p.rot), k.lf[1].y + m.limb / 2, k.lb[1].y + m.limb / 2, hip.y + m.half * 0.9, sh.y + m.half * 0.9, k.head.y + m.headR * 0.95);
    for (const q of pts) { q.x = x + dir * (q.x + p.step); q.y += y - low; }
    const on = v => y < 0 || Math.abs(p.rot) > 1 ? 0 : clamp(1 - v * 7, 0, 1);   // 這隻腳踩在地上的程度，畫前腳掌要不要折用
    return Object.assign(k, { tilt: nod * dir, rot: p.rot, tf: p.tf, tb: p.tb, gf: on(p.fy), gb: on(p.by), cross: p.cross > 0.6, front: p.front > 0.5, dir });
  };
  // 站著出拳搆得到多遠（從自己身體邊緣算起），給電腦判斷距離用
  KAO.reach = m => KAO.skeleton(m, KAO.POSES.punch1, 0, 0, 1).af[2].x - m.push;
  // 會被打到的範圍：頭、身體、兩條腿
  KAO.hurtShapes = (m, k) => [
    { a: k.head, b: k.head, r: m.headR * 0.92 }, { a: k.sh, b: k.hip, r: m.half + m.belly * 0.5 },
    { a: k.lf[0], b: k.lf[2], r: m.limb * 0.6 }, { a: k.lb[0], b: k.lb[2], r: m.limb * 0.6 },
  ];
  // 兩條粗線有沒有碰到；有的話回傳碰到的位置
  const near = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy, t = l ? clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / l, 0, 1) : 0; return { x: a.x + dx * t, y: a.y + dy * t }; };
  KAO.touch = (s, t) => {
    for (let i = 8; i >= 0; i--) {                       // 從拳頭、腳尖那一端開始找，火花才會冒在對的地方
      const p = { x: KAO.lerp(s.a.x, s.b.x, i / 8), y: KAO.lerp(s.a.y, s.b.y, i / 8) }, q = near(p, t.a, t.b);
      if (Math.hypot(p.x - q.x, p.y - q.y) < s.r + t.r) return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 };
    }
    return null;
  };
}
