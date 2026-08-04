const { app, BrowserWindow, Menu, ipcMain, screen } = require('electron');
const path = require('path');

if (!app.requestSingleInstanceLock()) {
  app.quit();
}

let win = null;

function createWindow() {
  const area = screen.getPrimaryDisplay().workArea;

  win = new BrowserWindow({
    x: area.x,
    y: area.y,
    width: area.width,
    height: area.height,
    transparent: true,
    backgroundColor: '#00000000',
    frame: false,
    resizable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    hasShadow: false,
    roundedCorners: false,
    thickFrame: false,
    alwaysOnTop: true,
    // 'toolbar' lo esconde de la barra de tareas y alt-tab, pero no es un
    // tipo valido en macOS (Electron tira error al crear la ventana)
    ...(process.platform !== 'darwin' && { type: 'toolbar' }),
    title: 'Óbito',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      backgroundThrottling: false
    }
  });

  win.setAlwaysOnTop(true, 'screen-saver');
  win.setIgnoreMouseEvents(true, { forward: true });
  win.loadFile('index.html');

  win.webContents.on('console-message', (e, ...args) => {
    const msg = args.filter(a => typeof a === 'string').join(' ');
    if (msg) console.log('[obito]', msg);
  });

  screen.on('display-metrics-changed', () => {
    const a = screen.getPrimaryDisplay().workArea;
    win.setBounds({ x: a.x, y: a.y, width: a.width, height: a.height });
  });
}

ipcMain.on('set-clickable', (e, clickable) => {
  if (win) win.setIgnoreMouseEvents(!clickable, { forward: true });
});

ipcMain.on('menu', () => {
  Menu.buildFromTemplate([
    { label: '💃 Que baile', click: () => win.webContents.send('action', 'dance') },
    { label: '🎤 Que cante', click: () => win.webContents.send('action', 'sing') },
    { label: '🪦 A la tumba', click: () => win.webContents.send('action', 'sleep') },
    { type: 'separator' },
    { label: '✖ Chau, Óbito', click: () => app.quit() }
  ]).popup({ window: win });
});

app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
