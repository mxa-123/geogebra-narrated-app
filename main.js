// Electron 主进程：加载本地页面，GeoGebra applet 从官方 CDN 注入
const { app, BrowserWindow } = require('electron');

function createWindow() {
  const win = new BrowserWindow({
    width: 1440, height: 900,
    minWidth: 1100, minHeight: 700,
    title: '边画边讲 · GeoGebra',
    backgroundColor: '#010104',
    webPreferences: { nodeIntegration: false, contextIsolation: true },
  });
  win.loadFile('index.html');
  win.setMenu(null);
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
