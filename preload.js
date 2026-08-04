const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('obito', {
  setClickable: (b) => ipcRenderer.send('set-clickable', b),
  menu: () => ipcRenderer.send('menu'),
  onAction: (cb) => ipcRenderer.on('action', (e, a) => cb(a))
});
