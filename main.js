// Electron ke core modules ko import karna
const { app, BrowserWindow } = require('electron');

// Function jo window ko create karega
function createWindow() {
  // Nayi window banayein
  const win = new BrowserWindow({
    width: 600,  // window ki width
    height: 800, // window ki height
    webPreferences: {
      nodeIntegration: true, // Node.js features enable karna
      contextIsolation: false // context ko disable karta hai
    }
  });
  // index.html file load karein
  win.loadFile('index.html');

  // Window ka title set karein
  win.setTitle('Secure Data Wiper Desktop App');
}

// Jab Electron app ready ho jaye, tab window create karein
app.whenReady().then(createWindow);

// Sare windows band hone ke baad app quit karna
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// MacOS ke liye, jab app activate ho, nayi window banayein
app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
