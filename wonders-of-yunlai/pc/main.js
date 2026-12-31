'use strict';
// PC 版外殼：開視窗、全螢幕、存檔寫成檔案、接 Steam。遊戲本體在 web/（build.js 從 game/ 複製過來），這裡不放遊戲規則
const { app, BrowserWindow, ipcMain, protocol, Menu, session, screen } = require('electron');
const fs = require('fs'), path = require('path'), store = require('./save.js'), steam = require('./steam.js');
const WEB = path.join(__dirname, 'web'), T = global.YUNLAI_TEST; // T：只有 test/ 的檢查程式會設
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.ico': 'image/x-icon', '.ttf': 'font/ttf', '.json': 'application/json' };

app.setName('Wonders of Yunlai');
app.setPath('userData', T ? T.dir : path.join(app.getPath('appData'), 'WondersOfYunlai'));
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required'); // 用手把按下去，瀏覽器核心不算「使用者操作」，不加這個會沒有聲音
protocol.registerSchemesAsPrivileged([{ scheme: 'yunlai', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);
if (!steam.start()) app.quit(); // 不是從 Steam 開的：交給 Steam 重開一次
else if (!T && !app.requestSingleInstanceLock()) app.quit(); // 開第二次就跳回原本的視窗，免得兩邊搶存檔
else run();

function run() {
  let win = null; store.init(app.getPath('userData'));
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.on('window-all-closed', () => app.quit());
  app.on('web-contents-created', (_, c) => { c.setWindowOpenHandler(() => ({ action: 'deny' })); c.on('will-navigate', (e, u) => { if (!u.startsWith('yunlai://game/')) e.preventDefault(); }); });

  const full = on => { win.setFullScreen(on); store.conf('fullscreen', on); };
  ipcMain.on('load', e => { e.returnValue = { data: store.all(), full: win.isFullScreen(), lang: steam.lang(), steam: steam.on() }; });
  ipcMain.on('save', (e, k, v) => { e.returnValue = store.put(k, v); }); // 用同步的：存好了才回報「已儲存」
  ipcMain.on('full', (e, on) => { full(!!on); e.returnValue = !!on; });
  ipcMain.on('quit', () => app.quit());
  ipcMain.on('ach', (_, id) => steam.unlock(id));

  app.whenReady().then(() => {
    Menu.setApplicationMenu(null); // 拿掉選單列，順便拿掉重新整理、關分頁、放大縮小這些瀏覽器快捷鍵
    protocol.handle('yunlai', r => {
      const f = path.normalize(path.join(WEB, decodeURIComponent(new URL(r.url).pathname))); if (!f.startsWith(WEB + path.sep)) return new Response('', { status: 403 });
      try { return new Response(fs.readFileSync(f), { headers: { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' } }); } catch (e) { return new Response('', { status: 404 }); }
    });
    session.defaultSession.webRequest.onBeforeRequest({ urls: ['http://*/*', 'https://*/*', 'ws://*/*', 'wss://*/*'] }, (_, cb) => cb({ cancel: true })); // 遊戲不連網路
    session.defaultSession.setPermissionRequestHandler((_, __, cb) => cb(false));
    const a = screen.getPrimaryDisplay().workAreaSize, k = Math.min(1, a.width * 0.9 / 1440, a.height * 0.9 / 900);
    win = new BrowserWindow({
      width: Math.round(1440 * k), height: Math.round(900 * k), minWidth: 640, minHeight: 400, useContentSize: true, backgroundColor: '#0c0a12', show: false,
      fullscreen: T ? false : store.conf('fullscreen') !== false, icon: path.join(WEB, 'icon.ico'), title: 'Wonders of Yunlai',
      webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, devTools: !app.isPackaged, spellcheck: false, backgroundThrottling: false, offscreen: !!T },
      ...(T && T.win)
    });
    if (!T) win.once('ready-to-show', () => win.show());
    win.webContents.on('before-input-event', (e, k_) => { // F11、Alt＋Enter 切換全螢幕
      if (k_.type === 'keyDown' && !k_.isAutoRepeat && (k_.key === 'F11' || (k_.key === 'Enter' && k_.alt))) { e.preventDefault(); full(!win.isFullScreen()); win.webContents.send('full', win.isFullScreen()); }
    });
    win.on('enter-full-screen', () => win.webContents.send('full', true)); win.on('leave-full-screen', () => win.webContents.send('full', false));
    win.webContents.on('render-process-gone', (_, d) => { if (d.reason !== 'clean-exit' && !T) win.reload(); });
    win.loadURL('yunlai://game/index.html');
  });
}
