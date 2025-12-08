const { app, BrowserWindow, dialog, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 900,
    height: 680,
    icon: path.join(__dirname, 'icon.png'),
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  mainWindow.loadFile('index.html');
}

// Secure overwrite + delete
async function secureOverwriteAndDelete(filePath, passes = 3) {
  try {
    if (!fs.existsSync(filePath)) {
      return { success: false, message: `File does not exist: ${filePath}` };
    }

    const stats = fs.statSync(filePath);
    const fileSize = stats.size;

    for (let pass = 0; pass < passes; pass++) {
      const randomData = crypto.randomBytes(fileSize);
      const fd = fs.openSync(filePath, 'r+');
      fs.writeSync(fd, randomData, 0, randomData.length, 0);
      fs.closeSync(fd);
    }

    fs.unlinkSync(filePath);

    return {
      success: true,
      message: `Securely wiped & deleted: ${path.basename(filePath)}`
    };
  } catch (error) {
    return { success: false, message: `Error on ${path.basename(filePath)}: ${error.message}` };
  }
}

app.whenReady().then(() => {
  createWindow();

  // Multi‑file picker
  ipcMain.handle('open-file-dialog', async () => {
    const result = await dialog.showOpenDialog({
      properties: ['openFile', 'multiSelections']
    });

    if (!result.canceled && result.filePaths.length > 0) {
      return result.filePaths; // array
    } else {
      return [];
    }
  });

  // Wipe + delete multiple
  ipcMain.handle('wipe-and-delete', async (event, filePaths, wipeType) => {
    let passes = 1;
    if (wipeType === 'DoD 3-Pass') passes = 3;
    else if (wipeType === 'Gutmann 35-Pass') passes = 35;
    else if (wipeType === 'Cryptographic Erase') passes = 3;

    const results = [];
    for (const fp of filePaths) {
      const r = await secureOverwriteAndDelete(fp, passes);
      results.push(r);
    }
    return results;
  });

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') app.quit();
});
