'use strict';
// 遊戲畫面只拿得到這幾個功能（window.PC），碰不到電腦的其他檔案
const { contextBridge, ipcRenderer } = require('electron');
const o = ipcRenderer.sendSync('load'); let full = o.full; ipcRenderer.on('full', (_, v) => { full = v; });
contextBridge.exposeInMainWorld('PC', {
  data: o.data, lang: o.lang, steam: o.steam,
  save: (k, v) => ipcRenderer.sendSync('save', k, v),
  isFull: () => full, setFull: v => { full = ipcRenderer.sendSync('full', !!v); return full; },
  quit: () => ipcRenderer.send('quit'), ach: id => ipcRenderer.send('ach', id)
});
