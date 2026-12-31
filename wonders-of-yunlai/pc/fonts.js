'use strict';
// node fonts.js  下載 PC 版要附的字型（都是 OFL 授權，可以商用、可以跟遊戲一起發佈；授權書在 fonts/OFL-*.txt）。檔案大，不放進 git；用指紋確認拿到的是同一份
const fs = require('fs'), path = require('path'), crypto = require('crypto'), D = path.join(__dirname, 'fonts') + '/', B = 'https://raw.githubusercontent.com/google/fonts/main/ofl/';
const URL_ = { 'NotoSansTC.ttf': 'notosanstc/NotoSansTC%5Bwght%5D.ttf', 'NotoSansSC.ttf': 'notosanssc/NotoSansSC%5Bwght%5D.ttf', 'WenKaiTC-Bold.ttf': 'lxgwwenkaitc/LXGWWenKaiTC-Bold.ttf', 'Gelasio.ttf': 'gelasio/Gelasio%5Bwght%5D.ttf' };
const SUM = {
  'Gelasio.ttf': '4daecea457258c9ebeb8bc99ed3fd24353618bfad3ea4b93fa0b5d0468fc04e4',
  'NotoSansSC.ttf': 'a3041811a78c361b1de50f953c805e0244951c21c5bd412f7232ef0d899af0da',
  'NotoSansTC.ttf': '864727d210d54f2537bbe23b3a839436c3992af72de9322af5270897246bd44f',
  'WenKaiTC-Bold.ttf': '5c9feadfd928f3ae3860e7d001ad3d0d0c55b0157fff08cd4d51b51aca677f23',
};
const sum = b => crypto.createHash('sha256').update(b).digest('hex');
(async () => { for (const f in SUM) { if (fs.existsSync(D + f) && sum(fs.readFileSync(D + f)) === SUM[f]) { console.log('OK ' + f); continue; } const b = Buffer.from(await (await fetch(B + URL_[f])).arrayBuffer()); if (sum(b) !== SUM[f]) console.log('注意：' + f + ' 跟之前的版本不一樣，先看過再用（沒有存）'); else { fs.writeFileSync(D + f, b); console.log('下載好 ' + f); } } })();
