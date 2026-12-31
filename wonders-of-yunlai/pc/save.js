'use strict';
// 存檔寫成檔案：%APPDATA%/WondersOfYunlai/saves/slot01.json～slot10.json（Steam 雲端同步這個資料夾），設定在 settings.json（每台電腦各自的，不同步）
// 每次先寫到暫存檔再換過去，並留一份上一次的 .bak：寫到一半停電，也不會整個壞掉
const fs = require('fs'), path = require('path');
const SLOT = /^kenny_games_adventure_slot(\d)$/, CONF = ['yunlai_cfg', 'yunlai_lang']; let dir, setf, set = {};
const slotFile = k => path.join(dir, 'slot' + String(+SLOT.exec(k)[1] + 1).padStart(2, '0') + '.json');
const parse = f => { try { const s = fs.readFileSync(f, 'utf8'), o = JSON.parse(s); return o && typeof o === 'object' ? s : null; } catch (e) { return null; } };
const read = f => parse(f) || parse(f + '.bak');
function write(f, s) {
  const t = f + '.tmp', fd = fs.openSync(t, 'w'); try { fs.writeFileSync(fd, s); fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
  if (parse(f)) fs.copyFileSync(f, f + '.bak'); // 現在這份是好的才拿來當備份
  fs.renameSync(t, f);
}
module.exports = {
  init(base) { dir = path.join(base, 'saves'); setf = path.join(base, 'settings.json'); fs.mkdirSync(dir, { recursive: true }); set = JSON.parse(read(setf) || '{}'); },
  all() { const o = {}; for (let i = 0; i < 10; i++) { const k = 'kenny_games_adventure_slot' + i, s = read(slotFile(k)); if (s) o[k] = s; } for (const k of CONF) if (typeof set[k] === 'string') o[k] = set[k]; return o; },
  put(k, v) { try { if (typeof v !== 'string') return false; if (SLOT.test(k)) { JSON.parse(v); write(slotFile(k), v); } else if (CONF.includes(k)) { set[k] = v; write(setf, JSON.stringify(set, null, 1)); } return true; } catch (e) { console.error('存檔失敗', k, e.message); return false; } },
  conf(k, v) { if (v === undefined) return set[k]; set[k] = v; try { write(setf, JSON.stringify(set, null, 1)); } catch (e) { /* 設定存不了也能玩 */ } }
};
