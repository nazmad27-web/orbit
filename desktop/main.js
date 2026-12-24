// Orbit for PC. Shows the same index.html as the phone version in its own window.
const { app, BrowserWindow, Menu, nativeTheme, net, protocol, session } = require('electron');
const path = require('path');
const { pathToFileURL } = require('url');

const WEB = app.isPackaged ? path.join(__dirname, 'web') : path.join(__dirname, '..');
const FILES = { '/': 'index.html', '/index.html': 'index.html', '/icon.png': 'icon.png' };
const HOME = 'app://orbit/';

protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);
// Being behind another window should not count as leaving the app; minimizing does, and locks it.
app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion');

let win = null;
function open() {
  win = new BrowserWindow({
    width: 1200, height: 800, minWidth: 380, minHeight: 600,
    title: 'Orbit Simulator', backgroundColor: '#190911', show: false,
    icon: path.join(WEB, 'icon.png'),
    webPreferences: { contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: false },
  });
  win.once('ready-to-show', () => win.show());
  win.on('closed', () => { win = null; });
  win.loadURL(HOME);
}

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  // The window only ever shows Orbit itself.
  app.on('web-contents-created', (_e, c) => {
    c.setWindowOpenHandler(() => ({ action: 'deny' }));
    c.on('will-navigate', (e, url) => { if (!url.startsWith(HOME)) e.preventDefault(); });
  });
  app.whenReady().then(() => {
    nativeTheme.themeSource = 'dark';
    Menu.setApplicationMenu(null);
    session.defaultSession.setPermissionRequestHandler((_c, _p, answer) => answer(false));
    protocol.handle('app', (req) => {
      const u = new URL(req.url), f = u.host === 'orbit' && FILES[u.pathname];
      return f ? net.fetch(pathToFileURL(path.join(WEB, f)).toString()) : new Response('Not found', { status: 404 });
    });
    open();
  });
  app.on('before-quit', () => session.defaultSession.flushStorageData());
  app.on('window-all-closed', () => app.quit());
}
