'use strict';
// 接 Steam：成就、遊戲語言、Shift＋Tab 介面。steam.json 的 appId 還是 null 的時候整個不啟動，遊戲照常能玩
const { appId } = require('./steam.json'); let api = null, client = null;
module.exports = {
  start() { // 回傳 false＝要關掉，讓 Steam 重新開
    if (!appId) return true;
    try { api = require('steamworks.js'); if (require('electron').app.isPackaged && api.restartAppIfNecessary(appId)) return false; client = api.init(appId); api.electronEnableSteamOverlay(); } catch (e) { client = null; console.error('Steam 沒有啟動：', e.message); }
    return true;
  },
  on: () => !!client,
  lang() { try { return client ? { tchinese: 'tw', schinese: 'cn', english: 'en' }[client.apps.currentGameLanguage()] || 'en' : null; } catch (e) { return null; } },
  unlock(id) { try { if (client && /^ACH_\w+$/.test(id) && !client.achievement.isActivated(id)) client.achievement.activate(id); } catch (e) { console.error('成就沒送出去', id, e.message); } }
};
