'use strict';
// 蘆灣村、聽雷村、暖泉村過日子的人的對話頭像：零件跟 faces3.js 一樣，造型照 npcs4.js 的小人
(function () {
  const { F, C, lock, el, st, eye, happy, nose, mouth, head, blush, strands, mouthC } = G.faceKit, { once, robe, apron, brows, lines, whiskers, back, cloth, CAP, RIM, fringe, crown, flower, pal } = G.faceKit2, { hazel, apr, rust, indigo, grey, leath, fur, iron, ink, teal, mint, moss, timber, slate } = pal;
  const sun = () => once('sun', ['#6e3c10', '#b0741c', '#e8b03a', '#fcd870', '#fff6c0']), straw = () => once('strawc', ['#5a3018', '#9a6428', '#d4a24a', '#f4d27c', '#fff6c4']), coral = () => once('coralc', ['#5a1c20', '#983834', '#d8644e', '#f4a084', '#ffdccc']), lilac = () => once('lilacc', ['#30224a', '#5a4484', '#8c74b8', '#bcaae0', '#efe6ff']), pink = () => once('pinkc', ['#6a2040', '#a43e64', '#dc7094', '#f6a8c0', '#ffe0ea']), wine = () => once('winec', ['#2e0e1e', '#5c1e38', '#943458', '#c86484', '#f4acc0']),
    green = () => once('greenc', ['#0e3a24', '#1e6e38', '#3ca454', '#80d480', '#d4f8c0']), lime = () => once('limec', ['#2a4a18', '#5a8a2c', '#90bc48', '#c8e484', '#f4ffcc'], 7), ice = () => once('icec', ['#2c4a68', '#4c7898', '#88b4cc', '#c2dee8', '#f8ffff']), ging = () => once('gingc', ['#6a3c18', '#a87034', '#dcae60', '#f4d898', '#fff6d8']), yam = () => once('yamc', ['#40142a', '#742c42', '#ac4c5c', '#d8888c', '#f8c8bc']), old = () => once('oldsk', ['#8a4c34', '#c48460', '#ecb890', '#fbdcb8', '#fff2dc']), orange = () => once('orangec', ['#5c2408', '#a04a14', '#e4802c', '#fcb464', '#ffe4b0']);
  const BANDF = 'M40,84 C60,72 112,72 131,85 L132,97 C112,85 60,85 40,97 Z', TAIL = ['M124,82 C138,78 148,86 158,82 C154,96 138,98 126,92 Z', 'M124,90 C136,96 140,106 150,114 C138,116 126,108 120,98 Z'];
  const bandana = (E, col, on, tail = 1) => { cloth(E, col, BANDF, on, { k: 0.6, r: 4 }); E.mod(st('M46,86 Q86,74 126,87', 1.6), 0.2, col); };
  const spikes = (E, hair, L) => { for (const q of L) E.fill(hair, q, { k: 0.44, r: 6 }); };
  const grin = (E, S, y = 138) => { mouth(E, 90, y, S.talk ? 19 : 18, S, { q: 6 }); if (!S.talk) E.flat('#fffaf0', `M83,${y + 0.6} Q90,${y + 4} 98,${y} L96,${y + 3} Q90,${y + 5.6} 85,${y + 3.4} Z`); };
  const smile = (E, S, y = 139, c = '#a03040') => { if (S.talk) mouth(E, 90, y, 16, S); else E.flat(c, st(`M81,${y - 0.6} Q90,${y + 5.6} 99,${y - 1.2}`, 2)); };
  const fist = (E, sk, x, y) => { E.fill(sk, el(x, y, 15, 12), { k: 0.62, r: 5 }); E.mod([st(`M${x - 8},${y - 3} L${x + 7},${y - 4}`), st(`M${x - 8},${y + 3} L${x + 7},${y + 2}`)], -0.14, sk); };
  const tache = (E, hair) => { E.fill(hair, 'M90,132 C81,130 72,133 66,138 C61,141 56,138 55,133 C52,144 64,149 74,143 C80,140 87,139 90,137 Z', { k: 0.5, r: 3 }); E.fill(hair, 'M92,132 C100,130 107,133 113,137 C118,140 122,136 122,131 C126,141 117,147 107,142 C101,139 95,139 92,137 Z', { k: 0.44, r: 3 }); };
  const chin = (E, sk) => { E.mod(['M52,126 C56,144 70,155 88,156 C106,155 118,144 122,124 C114,134 104,133 90,132 C76,133 62,136 52,126 Z'], -0.16, sk); }; // 刮過鬍子的青色下巴

  // ───── 蘆灣村 ─────
  // 阿海：土黃布巾包頭、曬黑的臉，手上捏著補網的針線，肩上披著一片網
  F.netmender = (E, S) => {
    const sk = C.tan, hair = C.brown, iris = hazel(), ye = sun(), net = (x, y) => (x + y) % 13 < 2 || (x - y + 400) % 13 < 2 ? -0.34 : 0;
    E.fill(ye, TAIL, { k: 0.44, r: 4 }); back(E, hair); head(E, sk, { jaw: 2 }); robe(E, C.blue, sk, null, 3); E.fill(apr(), 'M86,196 C96,178 124,164 150,172 L156,196 Z', { k: 0.5, r: 5, tex: net });
    eye(E, 68, 116, 18.5, 17, -1, S, { iris, ir: 6.2, wing: 1.8 }); eye(E, 107, 116, 15.5, 17, 1, S, { iris, ir: 5.6, wing: 1.8 }); brows(E, hair, 'flat'); nose(E, sk, 91, 127); blush(E, sk, 0.9); smile(E, S);
    fringe(E, hair, sk, [lock(49, 90, 44, 106, 49, 124, 12), lock(122, 90, 127, 104, 122, 120, 11), lock(70, 88, 64, 96, 68, 105, 12)]); cloth(E, ye, CAP, [sk, hair]); E.fill(ye, RIM, { k: 0.7, r: 3 }); E.fill(ye, el(126, 86, 7, 8), { k: 0.58, r: 4 }); strands(E, ye, [['M50,78 Q66,50 100,44', -0.2, 1.4], ['M64,78 Q84,56 116,58', -0.18, 1.4], ['M56,64 Q66,50 80,44', 0.26, 4]]);
    E.flat('#fffdf0', st('M32,150 C52,130 74,160 104,184', 1.4)); E.fill(timber(), 'M16,132 L38,154 L34,158 L14,136 Z', { k: 0.66, r: 2 }); fist(E, sk, 28, 172); E.fill(C.blue, 'M0,196 C4,182 40,180 46,190 L48,196 Z', { k: 0.5, r: 4 });
  };
  // 阿珠：長辮子垂在胸前、橘色髮帶別一片粉紅貝殼，舉著蒲扇
  F.fishmaid = (E, S) => {
    const sk = C.fair, hair = C.brown, iris = hazel(), co = coral(), or = orange();
    back(E, hair); head(E, sk, { ear: false, jaw: 1, chin: 151 }); robe(E, apr(), sk, co); for (let k = 0; k < 6; k++) E.fill(hair, el(126 + (k & 1 ? 3 : -2), 130 + k * 10, 9 - k * 0.5, 8), { k: k & 1 ? 0.5 : 0.42, r: 5 }); E.fill(or, el(127, 189, 7, 5), { k: 0.6, r: 3 });
    eye(E, 68, 116, 20, 19, -1, S, { iris, ir: 7, wing: 2.2 }); eye(E, 107, 116, 16.5, 19, 1, S, { iris, ir: 6.4, wing: 2.2 }); E.flat('#4a2414', [st('M57,101 Q68,97 78,102', 2), st('M98,102 Q107,97 116,101', 1.8)]); nose(E, sk, 91, 128); blush(E, sk, 1.3); smile(E, S, 139, '#c03840');
    fringe(E, hair, sk, [lock(49, 88, 43, 106, 48, 130, 13), lock(121, 88, 127, 104, 122, 126, 12), lock(66, 84, 59, 94, 58, 105, 17), lock(84, 82, 81, 93, 78, 104, 16), lock(104, 82, 109, 92, 112, 103, 17)]); crown(E, hair); cloth(E, or, 'M42,78 C62,64 110,64 129,79 L130,89 C110,76 62,76 41,89 Z', [hair, sk], { k: 0.6, r: 4 });
    E.fill(pink(), 'M58,80 C46,74 46,58 58,52 C70,58 72,72 66,80 Z', { k: 0.66, r: 5 }); E.mod([st('M61,79 L52,60'), st('M62,79 L59,55'), st('M63,79 L66,60')], -0.24, pink());
    E.fill(straw(), 'M30,164 C0,152 -2,112 24,104 C50,98 62,134 38,162 Z', { k: 0.6, r: 6 }); E.mod([st('M33,160 L10,126'), st('M33,160 L20,112'), st('M34,160 L34,106'), st('M35,160 L48,118'), st('M35,160 L52,136')], -0.22, straw()); E.fill(C.wood, 'M31,158 L38,158 L42,196 L34,196 Z', { k: 0.56, r: 2 }); fist(E, sk, 37, 180);
  };
  // 魚販：額頭綁藍條紋毛巾、下巴一片青青的鬍碴，張大嘴叫賣，肩上一根扁擔
  F.fishmonger = (E, S) => {
    const sk = C.tan, hair = C.dark, iris = hazel(), ik = ink();
    E.fill(C.wood, 'M-4,150 L170,142 L170,151 L-4,160 Z', { k: 0.5, r: 3 }); spikes(E, hair, [lock(60, 62, 52, 44, 44, 36, 24), lock(80, 54, 76, 34, 68, 24, 26), lock(100, 54, 104, 34, 114, 24, 26), lock(116, 64, 126, 48, 134, 42, 22)]); back(E, hair); head(E, sk, { jaw: 6, chin: 154 }); chin(E, sk); robe(E, ik, sk, C.white, 4);
    eye(E, 68, 115, 18, 16, -1, S, { iris, ir: 6, wing: 2 }); eye(E, 107, 115, 15, 16, 1, S, { iris, ir: 5.4, wing: 2 }); brows(E, hair, 'up'); nose(E, sk, 91, 127, true); blush(E, sk, 0.8); mouth(E, 90, 139, 21, S, { q: 7 });
    crown(E, hair); const tx = (x, y) => (x + y * 0.4) % 17 < 5 ? -0.2 : 0; cloth(E, C.white, 'M37,82 C58,66 114,66 133,83 L134,99 C114,85 58,85 37,99 Z', [hair, sk], { k: 0.66, r: 5 }); for (const x of [50, 68, 104, 121]) E.flat('#5a82c8', st(`M${x},${78 - Math.abs(x - 86) * -0.08} L${x - 3},${92 - Math.abs(x - 86) * -0.08}`, 3)); E.fill(C.white, [lock(86, 82, 76, 70, 68, 56, 13), lock(88, 82, 98, 70, 108, 58, 13)], { k: 0.6, r: 4 }); E.fill(C.white, el(87, 81, 11, 9), { k: 0.7, r: 5 }); void tx;
    fist(E, sk, 30, 158);
  };
  // 大浪、小浪：同一張臉。大浪藍背心橘頭帶、得意地笑；小浪橘背心藍頭帶、嘟著嘴不服氣
  const twin = (E, S, top, bd, up, proud) => {
    const sk = C.tan, hair = C.brown, iris = hazel(); spikes(E, hair, up); E.fill(bd, TAIL, { k: 0.44, r: 4 }); back(E, hair); head(E, sk, { jaw: 3, chin: 150 }); robe(E, top, sk, C.white, -2);
    eye(E, 67, 116, 20, 20, -1, S, { iris, ir: 7.2, wing: 1.8, up: proud }); eye(E, 107, 116, 17, 20, 1, S, { iris, ir: 6.6, wing: 1.8, up: proud }); brows(E, hair, proud ? 'up' : 'frown'); nose(E, sk, 91, 128); blush(E, sk, 1.2);
    if (proud) grin(E, S, 137); else if (S.talk) mouth(E, 90, 138, 15, S); else E.flat('#8a2c34', st('M82,142 Q89,136 97,141', 2.2));
    fringe(E, hair, sk, [lock(50, 90, 45, 104, 50, 118, 11), lock(121, 90, 126, 102, 121, 115, 10), lock(66, 88, 60, 97, 64, 105, 13), lock(86, 88, 88, 97, 94, 104, 14)]); crown(E, hair); bandana(E, bd, [hair, sk]);
    E.fill(slate(), el(26, 142, 20, 9, -0.2), { k: 0.62, r: 5 }); E.flat('#f4f8ff', st('M14,142 Q22,135 34,135', 2)); fist(E, sk, 27, 164);
  };
  F.bigwave = (E, S) => twin(E, S, C.blue, orange(), [lock(56, 66, 44, 48, 32, 44, 24), lock(76, 56, 70, 34, 58, 24, 26), lock(96, 54, 98, 32, 106, 18, 26), lock(116, 64, 130, 48, 142, 46, 22)], 1);
  F.smallwave = (E, S) => twin(E, S, orange(), C.blue, [lock(56, 66, 46, 52, 36, 50, 22), lock(78, 56, 74, 40, 64, 32, 24), lock(98, 56, 112, 30, 138, 12, 22), lock(116, 66, 130, 56, 142, 56, 20)], 0);
  // 漁家阿嬤：米白碎花頭巾在下巴打結，笑得眼睛瞇成一條線，手上一件縫到一半的小衣服
  F.fishgran = (E, S) => {
    const sk = old(), hair = once('snowh', ['#7c88a0', '#a8b4c8', '#d4dce8', '#f0f4fa', '#ffffff']), cr = apr(), dots = (x, y) => { const b = Math.round((y - 40) / 14), a = Math.round((x - 88 - (b & 1) * 9) / 18), u = x - 88 - (b & 1) * 9 - a * 18, v = y - 40 - b * 14; return u * u + v * v < 9 ? -0.36 : 0; };
    E.fill(cr, 'M34,140 C24,96 30,34 88,32 C146,34 150,94 138,140 C130,160 46,160 34,140 Z', { k: 0.44, r: 9 }); head(E, sk, { ear: false, jaw: 3, chin: 152 }); robe(E, indigo(), sk, C.white);
    happy(E, 68, 117, 20, -1, S); happy(E, 107, 117, 16, 1, S); E.flat('#98a0b4', [st('M57,103 Q67,98 78,102', 2.2), st('M98,102 Q107,98 115,102', 2)]); nose(E, sk, 91, 127, true); blush(E, sk, 1.3); lines(E, sk); E.mod([st('M57,126 Q60,130 64,132'), st('M117,125 Q115,129 111,131')], -0.14, sk); smile(E, S, 141);
    fringe(E, hair, sk, [lock(84, 72, 62, 82, 52, 108, 22), lock(90, 72, 112, 82, 120, 106, 20)]); const K = 'M88,30 C50,30 30,60 34,104 C36,130 48,150 70,160 C56,142 50,122 52,102 C54,84 68,74 88,73 C108,74 120,84 121,102 C123,122 118,142 104,160 C128,150 140,128 141,102 C144,58 124,30 88,30 Z'; E.cast(K, 1, 4, 0.18, [sk, hair]); E.fill(cr, K, { k: 0.62, r: 8, tex: dots });
    E.fill(cr, ['M84,158 C66,160 56,172 50,184 C66,184 80,176 88,164 Z', 'M90,158 C108,160 116,172 122,186 C106,184 96,176 88,164 Z'], { k: 0.58, r: 5 }); E.fill(cr, el(87, 160, 8, 7), { k: 0.7, r: 4 });
    E.fill(sun(), 'M2,160 L16,152 L36,152 L50,160 L46,172 L40,169 L41,196 L11,196 L12,169 L6,172 Z', { k: 0.58, r: 5 }); E.fill(C.red, 'M18,152 L34,152 L26,164 Z', { k: 0.6, r: 3 }); E.flat('#fffdf0', st('M36,178 C52,168 56,150 48,136', 1.4)); E.flat('#c8d0dc', st('M44,132 L53,142', 2.2));
  };

  // ───── 聽雷村 ─────
  // 薑農：寬邊草帽綠帽帶、綠毛巾圍在脖子上，瞇著眼睛聞手上那塊老薑
  F.gingerman = (E, S) => {
    const sk = C.tan, hair = C.brown, sw = straw(), gr = green(), gi = ging();
    back(E, hair); head(E, sk, { jaw: 3, chin: 153 }); robe(E, rust(), sk, null); E.fill(gr, ['M50,158 C66,176 108,176 124,158 L130,168 C112,190 64,190 44,168 Z', 'M96,178 L112,174 L118,196 L100,196 Z'], { k: 0.54, r: 5 });
    happy(E, 68, 117, 20, -1, S); happy(E, 107, 117, 16, 1, S); E.fill(hair, 'M53,106 Q65,98 79,103 L79,107 Q65,104 55,110 Z', { k: 0.34, r: 2 }); E.fill(hair, 'M97,103 Q108,98 118,105 L117,109 Q108,104 97,107 Z', { k: 0.3, r: 2 }); nose(E, sk, 91, 127, true); blush(E, sk, 1.2); lines(E, sk); smile(E, S, 141);
    fringe(E, hair, sk, [lock(48, 92, 43, 108, 48, 124, 13), lock(122, 92, 127, 106, 122, 120, 12)]); const c = 'M50,80 C48,46 64,28 88,28 C112,28 128,46 124,80 C106,70 68,70 50,80 Z', brim = 'M8,98 C26,78 54,68 88,68 C122,68 150,78 166,96 C146,96 124,88 88,88 C52,88 30,98 8,98 Z', wv = (x, y) => (x + y * 2) % 9 < 2 ? -0.14 : 0; E.cast(brim, 0, 7, 0.24, [sk, hair]); cloth(E, sw, c, [hair, sk], { tex: wv }); E.fill(gr, 'M49,72 C68,60 106,60 125,72 L125,82 C106,70 68,70 49,82 Z', { k: 0.56, r: 3 }); E.fill(sw, brim, { k: 0.64, r: 5, tex: wv });
    E.fill(gi, [el(26, 148, 20, 14, -0.3), el(42, 136, 10, 11, 0.4), el(12, 138, 8, 10, -0.4), el(34, 160, 11, 8, 0.2)], { k: 0.6, r: 6 }); E.mod([st('M16,144 Q22,150 20,158'), st('M30,140 Q36,146 35,155'), st('M40,130 Q46,134 47,140')], -0.24, gi); fist(E, sk, 28, 178);
  };
  // 藥鋪徒弟：綠色圓帽插兩片葉子、背後露出藥簍，皺著眉頭看手上那張藥單
  F.herbboy = (E, S) => {
    const sk = C.fair, hair = C.dark, iris = hazel(), li = lime(), gr = green();
    E.fill(straw(), 'M112,140 L164,132 L160,196 L118,196 Z', { k: 0.46, r: 6, tex: (x, y) => (x + y * 2) % 11 < 3 ? -0.2 : 0 }); for (const [x, y, a] of [[124, 126, -0.4], [140, 118, 0], [156, 124, 0.4]]) E.fill(li, el(x, y, 7, 15, a), { k: 0.56, r: 5 }); back(E, hair); head(E, sk, { jaw: 1, chin: 150 }); robe(E, li, sk, C.white, -2);
    eye(E, 67, 116, 19.5, 19, -1, S, { iris, ir: 7, wing: 1.6 }); eye(E, 107, 116, 16.5, 19, 1, S, { iris, ir: 6.4, wing: 1.6 }); E.flat('#241420', [st('M57,103 Q66,97 78,98', 2.4), st('M98,98 Q108,97 116,103', 2.2)]); nose(E, sk, 91, 127); blush(E, sk, 1); if (S.talk) mouth(E, 90, 138, 15, S); else E.flat('#8a2c34', st('M83,140 Q87,137.6 91,140 Q95,142.4 98,139.6', 2));
    fringe(E, hair, sk, [lock(49, 90, 44, 106, 49, 124, 12), lock(122, 90, 127, 104, 122, 120, 11), lock(70, 88, 63, 97, 66, 106, 14), lock(90, 88, 94, 97, 100, 104, 14)]); for (const [x, y, a] of [[80, 26, -0.6], [98, 22, 0.5]]) E.fill(li, el(x, y, 8, 16, a), { k: 0.6, r: 5 }); cloth(E, gr, CAP, [sk, hair], { k: 0.56 }); E.fill(C.white, RIM, { k: 0.66, r: 3 }); strands(E, gr, [['M86,40 L86,76', -0.18, 1.4], ['M66,44 Q56,60 55,80', -0.18, 1.4], ['M108,44 Q118,60 117,80', -0.18, 1.4]]);
    E.fill(apr(), 'M4,126 L46,120 L52,172 L10,178 Z', { k: 0.72, r: 4 }); for (let k = 0; k < 4; k++) E.flat('#4a3a4a', st(`M${13 + k},${136 + k * 9} L${(k & 1 ? 34 : 41) + k},${132 + k * 9}`, 1.8)); E.fill(sk, el(36, 178, 14, 10), { k: 0.62, r: 5 }); E.fill(li, 'M12,196 C16,184 48,182 56,190 L58,196 Z', { k: 0.5, r: 4 });
  };
  // 大力：寬下巴粗眉毛、頭頂一撮短髮、金色頭帶，紅背心一道閃電，露出厚厚的肩膀
  F.bigdrum = (E, S) => {
    const sk = C.tan, hair = C.dark, iris = hazel(), go = C.gold;
    spikes(E, hair, [lock(76, 52, 68, 36, 58, 30, 24), lock(88, 48, 88, 28, 90, 14, 28), lock(100, 52, 108, 36, 118, 32, 24)]); E.fill(go, TAIL, { k: 0.44, r: 4 }); back(E, hair); head(E, sk, { jaw: 10, chin: 156 }); E.fill(sk, 'M4,196 C6,180 28,170 60,167 L114,167 C146,170 168,180 170,196 Z', { k: 0.5, r: 12 }); E.fill(sk, 'M70,150 L70,176 L104,176 L104,150 Z', { k: 0.42, line: false }); E.mod('M66,154 L108,154 L104,168 Q88,174 70,168 Z', -0.18, sk); E.fill(C.red, 'M42,196 L46,174 L62,167 C70,184 104,184 112,167 L128,174 L132,196 Z', { k: 0.54, r: 7 }); E.fill(go, 'M94,180 L82,191 L90,191 L87,196 L97,196 L103,188 L95,188 L99,180 Z', { k: 0.66, r: 3 });
    eye(E, 68, 115, 18, 15, -1, S, { iris, ir: 5.8, wing: 2 }); eye(E, 107, 115, 15, 15, 1, S, { iris, ir: 5.2, wing: 2 }); E.fill(hair, 'M50,104 Q62,95 80,101 L80,108 Q64,103 52,110 Z', { k: 0.3, r: 2 }); E.fill(hair, 'M96,101 Q110,95 120,104 L118,110 Q108,103 96,108 Z', { k: 0.26, r: 2 }); nose(E, sk, 91, 127, true); blush(E, sk, 1); grin(E, S, 139); crown(E, hair); bandana(E, go, [hair, sk]);
  };
  // 大聲：豎得高高的棕髮、金色頭帶，嘴巴張得大大的，手上一節竹筒喇叭
  F.loudboy = (E, S) => {
    const sk = C.fair, hair = C.brown, iris = hazel(), go = C.gold, li = lime();
    spikes(E, hair, [lock(56, 66, 44, 44, 34, 34, 22), lock(72, 56, 64, 30, 56, 10, 25), lock(88, 52, 88, 26, 88, 2, 27), lock(104, 56, 112, 32, 122, 12, 25), lock(118, 66, 130, 46, 142, 38, 21)]); E.fill(go, TAIL, { k: 0.44, r: 4 }); back(E, hair); head(E, sk, { jaw: -1, chin: 154 }); robe(E, C.red, sk, C.white); E.fill(go, 'M96,174 L84,188 L93,188 L88,196 L98,196 L105,183 L96,183 L102,174 Z', { k: 0.66, r: 3 });
    eye(E, 68, 114, 19, 18, -1, S, { iris, ir: 6.2, wing: 1.8, up: 1 }); eye(E, 107, 114, 16, 18, 1, S, { iris, ir: 5.6, wing: 1.8, up: 1 }); brows(E, hair, 'up'); nose(E, sk, 91, 126); blush(E, sk, 1.1); E.fill(mouthC, 'M78,134 Q90,131 102,134 Q103,151 90,152 Q77,151 78,134 Z', { g: 0, k: 0.3 }); E.flat('#fffaf0', 'M80,134.6 Q90,132 100,134.6 L99,138 Q90,136 81,138 Z'); E.flat('#e07078', el(90, 148, 7, 3));
    fringe(E, hair, sk, [lock(49, 90, 45, 104, 49, 120, 11), lock(122, 90, 126, 102, 122, 116, 10), lock(80, 88, 78, 96, 82, 103, 12)]); crown(E, hair); bandana(E, go, [hair, sk]);
    E.fill(li, 'M22,146 L56,134 L62,168 L26,164 Z', { k: 0.58, r: 5 }); E.fill(li, el(59, 151, 6, 18, -0.14), { k: 0.3, r: 4 }); E.flat('#3a6420', [st('M34,142 L37,165', 2)]); fist(E, sk, 32, 172); for (const d of ['M70,128 L78,120', 'M72,170 L80,176']) E.flat('#fff0a0', st(d, 2.4));
  };
  // 數雷先生：黑方巾鑲一顆金扣、長長的灰鬍子，伸出手指在數，眼神很認真
  F.thundersage = (E, S) => {
    const sk = old(), hair = grey(), iris = hazel(), ik = ink(), li = lilac();
    E.fill(ik, ['M40,84 C28,100 24,124 28,150 L38,150 C36,126 42,108 50,96 Z', 'M130,84 C142,100 146,122 142,146 L133,146 C134,124 130,108 122,96 Z'], { k: 0.4, r: 5 }); back(E, hair); head(E, sk, { jaw: 0, chin: 152 }); robe(E, li, sk, C.white);
    eye(E, 68, 117, 18, 15, -1, S, { iris, ir: 5.8, wing: 1.8, lid: 1 }); eye(E, 107, 117, 15, 15, 1, S, { iris, ir: 5.2, wing: 1.8, lid: 1 }); E.fill(hair, 'M50,108 Q62,96 80,102 L79,108 Q64,103 54,112 Z', { k: 0.5, r: 2 }); E.fill(hair, 'M97,102 Q110,96 121,107 L118,111 Q109,103 98,108 Z', { k: 0.42, r: 2 }); nose(E, sk, 91, 127, true); blush(E, sk, 0.7); lines(E, sk); whiskers(E, hair, S, 190, [li, sk, C.white]);
    const cp = 'M44,90 L48,40 C58,30 116,30 126,40 L129,90 C110,76 64,76 44,90 Z'; E.cast(cp, 1, 5, 0.2, [sk, hair]); E.fill(ik, cp, { k: 0.5, r: 6 }); strands(E, ik, [['M54,46 L52,78', 0.22, 4], ['M66,38 L108,38', 0.2, 3]]); E.fill(li, 'M42,86 C62,72 112,72 131,86 L131,96 C112,83 62,83 42,96 Z', { k: 0.6, r: 3 }); E.fill(C.gold, el(87, 62, 9, 9), { k: 0.64, r: 5 });
    for (const [x, u, v] of [[18, 12, 124], [27, 26, 118], [36, 40, 122]]) E.fill(sk, `M${x - 4},160 L${u - 4},${v + 4} Q${u},${v - 4} ${u + 5},${v + 3} L${x + 5},160 Z`, { k: 0.64, r: 4 }); fist(E, sk, 27, 168); E.fill(li, 'M2,196 C4,176 48,174 54,186 L56,196 Z', { k: 0.5, r: 5 });
  };
  // 織布阿婆：白髮在頭頂挽一個髻、插木簪別一朵紅花，歪著頭聽你說話，手上一支梭子
  F.weavergran = (E, S) => {
    const sk = old(), hair = once('snowh', ['#7c88a0', '#a8b4c8', '#d4dce8', '#f0f4fa', '#ffffff']), pk = pink();
    E.fill(C.wood, 'M50,34 L122,22 L123,28 L51,41 Z', { k: 0.58, r: 2 }); E.fill(hair, el(88, 36, 24, 18), { k: 0.56, r: 8 }); strands(E, hair, [['M68,38 Q78,22 98,22', -0.18], ['M74,46 Q92,38 108,30', -0.18]]); back(E, hair); head(E, sk, { ear: false, jaw: 3, chin: 152 }); robe(E, pk, sk, C.white);
    happy(E, 68, 117, 20, -1, S); happy(E, 107, 117, 16, 1, S); E.flat('#98a0b4', [st('M56,103 Q67,96 79,100', 2.2), st('M97,100 Q108,96 116,103', 2)]); nose(E, sk, 91, 127, true); blush(E, sk, 1.4); lines(E, sk); E.mod([st('M57,127 Q60,132 65,134'), st('M117,126 Q115,131 110,133')], -0.14, sk); smile(E, S, 141);
    const B = ['M86,54 C62,56 44,78 45,110 C47,120 51,127 54,129 C54,112 60,102 70,94 C78,86 86,76 88,58 Z', 'M86,54 C112,56 127,78 126,108 C125,118 122,125 119,127 C119,112 115,102 107,94 C98,86 90,76 88,58 Z']; E.cast(B, 2, 4, 0.16, sk); E.fill(hair, B[1], { k: 0.5, r: 7 }); E.fill(hair, B[0], { k: 0.62, r: 7 }); strands(E, hair, [['M80,62 Q58,74 52,102', -0.18], ['M92,62 Q114,76 119,100', -0.18]]);
    for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283 - 1.57; E.fill(C.red, el(118 + Math.cos(a) * 9, 64 + Math.sin(a) * 9, 7, 7), { k: 0.6, r: 4 }); } E.fill(C.gold, el(118, 64, 5, 5), { k: 0.7, r: 3 });
    E.fill(C.wood, 'M2,152 C14,138 44,136 60,146 C46,160 14,164 2,152 Z', { k: 0.6, r: 5 }); E.fill(wine(), el(30, 149, 14, 5, -0.1), { k: 0.6, r: 3 }); E.flat('#f4acc0', [st('M22,146 L21,153'), st('M29,145 L28,153'), st('M36,144 L35,152')]); fist(E, sk, 32, 170); E.fill(pk, 'M6,196 C10,182 48,180 54,190 L56,196 Z', { k: 0.5, r: 4 });
  };

  // ───── 暖泉村 ─────
  const knit = (E, col, on) => { const rib = (x, y) => x % 9 < 3 ? -0.2 : 0; E.fill(C.white, el(87, 26, 17, 16), { k: 0.66, r: 8 }); strands(E, C.white, [['M76,24 Q84,14 96,18', -0.14], ['M78,34 Q88,28 100,32', -0.14]]); cloth(E, col, 'M42,86 C38,50 60,32 87,32 C114,32 134,50 130,86 C110,74 62,74 42,86 Z', on, { tex: rib }); E.fill(col, 'M36,92 C40,78 62,70 87,70 C112,70 132,78 136,92 C138,102 130,104 122,100 C102,88 70,88 50,102 C42,106 34,102 36,92 Z', { k: 0.62, r: 6, tex: rib }); };
  const scarf = (E, col, on) => { const d = 'M46,152 C62,170 110,170 126,150 C136,158 136,174 124,180 C104,190 68,190 50,180 C38,174 38,160 46,152 Z'; E.cast(d, 0, 4, 0.2, on); E.fill(col, d, { k: 0.56, r: 8 }); E.mod([st('M50,164 Q86,184 126,162', 1.4)], -0.24, col); E.fill(col, 'M96,176 L116,172 L122,196 L102,196 Z', { k: 0.5, r: 4 }); };
  // 鏟雪大叔：綠毛線帽一顆大白毛球、紅圍巾，下巴有鬍碴，扶著木雪鏟，笑得憨憨的
  F.shoveler = (E, S) => {
    const sk = C.fair, hair = C.brown, iris = hazel();
    E.fill(C.wood, 'M20,196 L20,92 L29,92 L30,196 Z', { k: 0.56, r: 3 }); E.fill(C.wood, 'M8,84 L42,84 L42,94 L8,94 Z', { k: 0.64, r: 4 }); back(E, hair); head(E, sk, { jaw: 7, chin: 154 }); chin(E, sk); robe(E, C.blue, sk, null, 4); scarf(E, C.red, [C.blue, sk]);
    eye(E, 68, 116, 18, 16, -1, S, { iris, ir: 6, wing: 1.6 }); eye(E, 107, 116, 15, 16, 1, S, { iris, ir: 5.4, wing: 1.6 }); E.fill(hair, 'M52,105 Q64,97 79,102 L79,107 Q64,103 54,110 Z', { k: 0.34, r: 2 }); E.fill(hair, 'M97,102 Q109,97 118,105 L117,109 Q108,103 97,107 Z', { k: 0.3, r: 2 }); nose(E, sk, 91, 127, true); blush(E, sk, 1.6); grin(E, S, 139);
    fringe(E, hair, sk, [lock(48, 94, 43, 108, 48, 124, 12), lock(122, 94, 127, 106, 122, 120, 11)]); knit(E, green(), [sk, hair]); E.fill(leath(), 'M10,142 C14,134 38,134 42,142 C44,158 36,164 26,164 C14,164 8,156 10,142 Z', { k: 0.6, r: 5 }); E.fill(C.white, 'M8,160 C16,168 36,168 44,160 L46,172 C36,178 16,178 6,172 Z', { k: 0.7, r: 5 }); E.fill(C.blue, 'M2,196 L8,172 C18,178 34,178 44,172 L50,196 Z', { k: 0.5, r: 5 });
  };
  // 小雪球：淺藍連帽棉襖、帽緣一圈白毛，臉頰凍得紅紅的，舉著一顆大雪球
  F.snowball = (E, S) => {
    const sk = C.fair, hair = C.brown, iris = hazel(), ic = ice(), tex = (x, y) => (x * 7 + y * 13) % 11 < 2 ? -0.1 : 0;
    E.fill(ic, 'M30,132 C22,66 48,28 88,28 C128,28 152,66 142,132 C138,160 36,160 30,132 Z', { k: 0.44, r: 12 }); head(E, sk, { ear: false, jaw: 5, chin: 151 }); robe(E, ic, null, null, 2); for (const y of [176, 192]) E.fill(C.white, el(88, y, 7, 6), { k: 0.7, r: 4 });
    eye(E, 67, 115, 20, 20, -1, S, { iris, ir: 7.4, wing: 1.6 }); eye(E, 107, 115, 17, 20, 1, S, { iris, ir: 6.8, wing: 1.6 }); E.flat('#4a2414', [st('M57,100 Q67,97 77,101', 2.2), st('M99,101 Q107,97 116,100', 2)]); nose(E, sk, 91, 127); blush(E, sk, 2); mouth(E, 90, 136, S.talk ? 18 : 16, S, { q: 5.6, c: '#b8303c' }); fringe(E, hair, sk, [lock(64, 76, 57, 90, 58, 103, 17), lock(84, 74, 82, 90, 84, 103, 18), lock(104, 76, 110, 90, 110, 102, 17)]);
    const R0 = 'M88,48 C54,48 36,74 38,110 C40,136 54,156 74,166 L88,158 L102,166 C122,156 134,134 135,108 C136,72 120,48 88,48 Z M88,72 C110,72 122,86 122,108 C122,130 112,146 88,153 C64,146 52,130 52,108 C52,86 66,72 88,72 Z'; const ring = []; for (let k = 0; k < 26; k++) { const a = k / 26 * 6.283; ring.push(el(87 + Math.cos(a) * 43, 109 + Math.sin(a) * (Math.sin(a) > 0 ? 47 : 46), 11, 11)); } void R0; E.cast(ring, 1, 3, 0.12, [sk, hair]); E.fill(C.white, ring, { k: 0.66, r: 7, tex });
    E.fill(C.white, el(24, 150, 22, 21), { k: 0.62, r: 11 }); E.mod([st('M14,158 Q24,166 36,158', 1.4)], -0.12, C.white); E.fill(C.red, 'M4,170 C10,160 40,160 46,170 C48,184 38,190 26,190 C12,190 2,184 4,170 Z', { k: 0.58, r: 6 });
  };
  // 烤地瓜伯：深綠帽滾毛邊、灰八字鬍、橘圍巾，掰開一條冒煙的烤地瓜
  F.yamman = (E, S) => {
    const sk = C.tan, hair = grey(), mo = moss(), fu = fur(), or = orange(), ya = yam(), tex = (x, y) => (x * 7 + y * 13) % 11 < 2 ? -0.14 : 0;
    back(E, hair); head(E, sk, { jaw: 8, chin: 154 }); robe(E, leath(), sk, null, 5); scarf(E, or, [leath(), sk]); happy(E, 68, 116, 20, -1, S); happy(E, 107, 116, 16, 1, S); E.fill(hair, 'M52,104 Q64,96 79,101 L79,106 Q64,102 54,109 Z', { k: 0.5, r: 2 }); E.fill(hair, 'M97,101 Q109,96 118,103 L117,108 Q108,102 97,106 Z', { k: 0.44, r: 2 }); nose(E, sk, 91, 126, true); blush(E, sk, 1.5); lines(E, sk); if (S.talk) mouth(E, 90, 142, 16, S); else E.flat('#7a2430', st('M82,142 Q90,146 98,141.6', 2)); tache(E, hair);
    fringe(E, hair, sk, [lock(48, 92, 43, 106, 48, 122, 12), lock(122, 92, 127, 104, 123, 118, 11)]); cloth(E, mo, 'M44,84 C42,50 60,34 88,34 C116,34 130,50 128,84 C108,72 66,72 44,84 Z', [hair, sk]); strands(E, mo, [['M66,42 Q58,56 58,74', -0.18], ['M108,42 Q116,56 115,74', -0.18], ['M54,60 Q60,48 74,41', 0.24, 5]]); E.fill(fu, 'M34,86 C40,74 62,68 88,68 C114,68 134,74 138,86 C140,96 132,100 122,96 C102,86 70,86 50,98 C40,102 32,96 34,86 Z', { k: 0.6, r: 6, tex });
    E.fill(ya, 'M-2,166 C4,146 20,140 32,146 L30,176 C16,184 2,180 -2,166 Z', { k: 0.54, r: 6 }); E.fill(sun(), el(32, 161, 7, 15, 0.06), { k: 0.74, r: 4 }); E.fill(ya, 'M66,160 C64,146 54,142 46,146 L45,174 C56,180 66,174 66,160 Z', { k: 0.5, r: 6 }); E.fill(sun(), el(45, 160, 6, 14, -0.06), { k: 0.8, r: 4 }); fist(E, sk, 14, 186); fist(E, sk, 58, 186);
    E.flat('#ffffff', [st('M24,136 C18,126 30,120 24,108', 2.4), st('M40,136 C34,124 46,118 40,104', 2.4)]);
  };
  // 雪妞的阿爹：頭頂綁一個髻、紅背心滾白毛，下巴有鬍碴，眼神溫和，拿著鐵鎚
  F.snowdad = (E, S) => {
    const sk = C.fair, hair = C.dark, iris = hazel(), sl = slate(), ir = iron(), tex = (x, y) => (x * 7 + y * 13) % 11 < 2 ? -0.1 : 0;
    E.fill(hair, el(87, 32, 21, 19), { k: 0.46, r: 8 }); strands(E, hair, [['M72,32 Q80,18 96,18', 0.24, 3], ['M74,40 Q90,34 104,26', -0.2]]); E.fill(C.red, el(87, 50, 17, 6), { k: 0.6, r: 3 }); back(E, hair); head(E, sk, { jaw: 4, chin: 154 }); chin(E, sk); robe(E, sl, sk, C.white, 3); for (const d of ['M26,196 C26,178 44,166 62,161 L76,196 Z', 'M112,161 C132,165 148,178 150,196 L100,196 Z']) E.fill(C.red, d, { k: 0.54, r: 7 }); for (const d of ['M58,158 L70,158 L84,196 L72,196 Z', 'M106,158 L117,158 L104,196 L93,196 Z']) E.fill(C.white, d, { k: 0.66, r: 5, tex });
    eye(E, 68, 116, 18.5, 16, -1, S, { iris, ir: 6, wing: 1.8 }); eye(E, 107, 116, 15.5, 16, 1, S, { iris, ir: 5.4, wing: 1.8 }); brows(E, hair, 'flat'); nose(E, sk, 91, 127, true); blush(E, sk, 0.9); smile(E, S, 141); fringe(E, hair, sk, [lock(49, 90, 45, 104, 50, 120, 11), lock(122, 90, 126, 102, 121, 116, 10), lock(80, 86, 72, 94, 72, 103, 12)]); crown(E, hair);
    E.fill(C.wood, 'M22,196 L30,124 L38,125 L32,196 Z', { k: 0.58, r: 3 }); E.fill(ir, 'M8,108 L48,112 C56,113 58,120 56,126 L46,128 L6,124 Z', { k: 0.58, r: 5 }); fist(E, sk, 29, 172);
  };
  // 泡腳大爺、二爺：兩兄弟都是光頭，頭上放一條摺好的毛巾。大爺圓臉白鬍子；二爺瘦臉長眉毛，抬著下巴不服輸
  const towel = (E, on) => { const d = 'M56,54 C58,38 66,30 86,30 C108,30 116,38 118,54 C102,62 72,62 56,54 Z'; E.cast(d, 0, 5, 0.16, on); E.fill(C.white, d, { k: 0.66, r: 6 }); E.flat('#5a82c8', [st('M58,48 Q87,57 117,47', 2.4), st('M60,42 Q87,50 115,41', 1.4)]); };
  const bald = (E, sk) => { E.fill(sk, 'M45,126 C38,72 58,42 87,42 C116,42 134,72 127,126 C116,136 58,136 45,126 Z', { k: 0.68, f: 0.14, r: 12, line: false }); E.mod('M62,62 Q74,50 92,52 Q74,58 66,72 Z', 0.16, sk); };
  const steam = E => E.flat('#ffffff', [st('M14,168 C6,154 22,146 14,130', 2.6), st('M36,172 C28,158 44,148 36,134', 2.6), st('M150,164 C142,152 158,144 150,128', 2.6)]);
  F.footone = (E, S) => {
    const sk = old(), hair = once('snowh', ['#7c88a0', '#a8b4c8', '#d4dce8', '#f0f4fa', '#ffffff']), hot = !!(G.st && G.st.flags && G.st.flags.s_lampSpring === 2), br = leath(), rug = (x, y) => x % 22 < 3 || y % 18 < 3 ? -0.2 : 0;
    E.fill(sk, 'M43,110 C36,66 58,41 87,41 C116,41 136,66 129,110 Z', { k: 0.6, r: 12 }); head(E, sk, { jaw: 9, chin: 154 }); bald(E, sk); robe(E, br, sk, C.white, 5); if (!hot) E.fill(C.red, ['M8,196 C10,170 36,156 62,154 C64,174 72,188 80,196 Z', 'M112,154 C140,158 162,172 164,196 L94,196 C102,188 110,172 112,154 Z'], { k: 0.54, r: 9, tex: rug });
    if (hot) { happy(E, 68, 116, 20, -1, S); happy(E, 107, 116, 16, 1, S); } else { eye(E, 68, 117, 17, 13, -1, S, { iris: hazel(), ir: 5.4, wing: 1.4, lid: 2 }); eye(E, 107, 117, 14, 13, 1, S, { iris: hazel(), ir: 4.8, wing: 1.4, lid: 2 }); } E.fill(hair, 'M52,105 Q64,97 79,102 L79,108 Q64,104 54,111 Z', { k: 0.7, r: 2 }); E.fill(hair, 'M97,102 Q109,97 118,104 L117,110 Q108,104 97,108 Z', { k: 0.62, r: 2 }); nose(E, sk, 91, 126, true); blush(E, sk, hot ? 2 : 1); lines(E, sk); whiskers(E, hair, S, 176, [br, sk, C.white]); if (hot) { towel(E, sk); steam(E); }
  };
  F.foottwo = (E, S) => {
    const sk = old(), hair = once('snowh', ['#7c88a0', '#a8b4c8', '#d4dce8', '#f0f4fa', '#ffffff']), hot = !!(G.st && G.st.flags && G.st.flags.s_lampSpring === 2), te = teal(), rug = (x, y) => x % 22 < 3 || y % 18 < 3 ? -0.2 : 0;
    E.fill(sk, 'M43,110 C36,66 58,41 87,41 C116,41 136,66 129,110 Z', { k: 0.6, r: 12 }); head(E, sk, { jaw: -3, chin: 155 }); bald(E, sk); robe(E, hot ? te : apr(), sk, C.white, -2); if (!hot) E.fill(te, ['M12,196 C14,170 38,156 62,154 C64,174 72,188 80,196 Z', 'M112,154 C138,158 158,172 160,196 L94,196 C102,188 110,172 112,154 Z'], { k: 0.54, r: 9, tex: rug });
    if (hot) { happy(E, 68, 117, 20, -1, S); happy(E, 107, 117, 16, 1, S); } else { eye(E, 68, 118, 17, 13, -1, S, { iris: hazel(), ir: 5.4, wing: 1.4, lid: 2 }); eye(E, 107, 118, 14, 13, 1, S, { iris: hazel(), ir: 4.8, wing: 1.4, lid: 2 }); } E.fill(hair, 'M80,103 C68,95 54,99 46,112 C43,122 44,130 47,134 C50,122 56,113 66,110 C72,108 77,109 80,108 Z', { k: 0.7, r: 3 }); E.fill(hair, 'M97,103 C106,95 117,99 123,110 C126,120 126,128 123,132 C120,121 115,113 108,110 C103,108 99,109 97,108 Z', { k: 0.62, r: 3 });
    nose(E, sk, 91, 128, true); blush(E, sk, hot ? 2 : 1); lines(E, sk); if (S.talk) mouth(E, 90, 142, 15, S); else E.flat('#7a2430', hot ? st('M81,141 Q90,147 99,140.4', 2) : st('M82,144 Q90,140.6 98,143.4', 2)); if (hot) { towel(E, sk); steam(E); }
  };
  G.faceKeys = Object.keys(F);
})();
