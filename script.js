const { ipcRenderer } = require('electron');

const CORRECT_PASSWORD = "root";          // console lock
const VALID_LICENSE_KEY = "PRATHAM-299";  // jo tum WhatsApp se doge
let isProUnlocked = false;

let selectedFilePaths = [];

// DOM refs
const masterPasswordInput = document.getElementById('masterPassword');
const unlockBtn = document.getElementById('unlockBtn');
const mainSection = document.getElementById('mainSection');
const selectFileBtn = document.getElementById('selectFileBtn');
const selectedFileLabel = document.getElementById('selectedFileLabel');
const singlePassBtn = document.getElementById('singlePassBtn');
const dodBtn = document.getElementById('dodBtn');
const gutmannBtn = document.getElementById('gutmannBtn');
const cryptoBtn = document.getElementById('cryptoBtn');
const logArea = document.getElementById('logArea');

const proModal = document.getElementById('proModal');
const closeProModal = document.getElementById('closeProModal');

const licenseModal = document.getElementById('licenseModal');
const openLicenseBtn = document.getElementById('openLicenseBtn');
const closeLicenseModal = document.getElementById('closeLicenseModal');
const saveLicenseBtn = document.getElementById('saveLicenseBtn');
const licenseInput = document.getElementById('licenseInput');
const licenseStatus = document.getElementById('licenseStatus');

function log(message) {
  const stamp = new Date().toLocaleTimeString();
  logArea.value += `[${stamp}] ${message}\n`;
  logArea.scrollTop = logArea.scrollHeight;
}

// Unlock console
unlockBtn.addEventListener('click', () => {
  const entered = masterPasswordInput.value.trim();
  if (entered === CORRECT_PASSWORD) {
    log("Access granted. Console unlocked.");
    mainSection.classList.remove('hidden');
    masterPasswordInput.disabled = true;
    unlockBtn.disabled = true;
  } else {
    log("Incorrect password attempt blocked.");
    alert("Wrong password.");
  }
});

// File selection
selectFileBtn.addEventListener('click', async () => {
  const filePaths = await ipcRenderer.invoke('open-file-dialog');
  if (filePaths && filePaths.length > 0) {
    selectedFilePaths = filePaths;
    selectedFileLabel.textContent = filePaths.join(' | ');
    log(`Selected ${filePaths.length} file(s).`);
  } else {
    log("File selection cancelled.");
  }
});

// Generic free wipe runner
async function runFreeWipe(wipeType) {
  if (!selectedFilePaths || selectedFilePaths.length === 0) {
    alert("Please select at least one file first.");
    return;
  }

  log(`Starting ${wipeType} wipe for ${selectedFilePaths.length} file(s)...`);

  const results = await ipcRenderer.invoke('wipe-and-delete', selectedFilePaths, wipeType);

  let successCount = 0;
  for (const r of results) {
    log(r.message);
    if (r.success) successCount++;
  }

  alert(`${wipeType} completed. ${successCount}/${results.length} files wiped.`);
  selectedFilePaths = [];
  selectedFileLabel.textContent = "No files selected";
}

// Generic pro wipe runner
async function runProWipe(wipeType) {
  if (!isProUnlocked) {
    openProModal();
    return;
  }

  if (!selectedFilePaths || selectedFilePaths.length === 0) {
    alert("Please select at least one file first.");
    return;
  }

  log(`(PRO) Starting ${wipeType} wipe for ${selectedFilePaths.length} file(s)...`);

  const results = await ipcRenderer.invoke('wipe-and-delete', selectedFilePaths, wipeType);

  let successCount = 0;
  for (const r of results) {
    log(r.message);
    if (r.success) successCount++;
  }

  alert(`${wipeType} completed. ${successCount}/${results.length} files wiped.`);
  selectedFilePaths = [];
  selectedFileLabel.textContent = "No files selected";
}

// Button bindings
singlePassBtn.addEventListener('click', () => runFreeWipe('Single Pass'));
dodBtn.addEventListener('click', () => runFreeWipe('DoD 3-Pass'));
gutmannBtn.addEventListener('click', () => runProWipe('Gutmann 35-Pass'));
cryptoBtn.addEventListener('click', () => runProWipe('Cryptographic Erase'));

// Modal controls
function openProModal() {
  proModal.classList.remove('hidden');
}
function closePro() {
  proModal.classList.add('hidden');
}
closeProModal.addEventListener('click', closePro);

openLicenseBtn.addEventListener('click', () => {
  licenseStatus.textContent = "";
  licenseInput.value = "";
  licenseModal.classList.remove('hidden');
});

closeLicenseModal.addEventListener('click', () => {
  licenseModal.classList.add('hidden');
});

// Save / verify license
saveLicenseBtn.addEventListener('click', () => {
  const entered = licenseInput.value.trim();
  if (!entered) {
    licenseStatus.style.color = "#ff7676";
    licenseStatus.textContent = "Please enter a license key.";
    return;
  }

  if (entered === VALID_LICENSE_KEY) {
    isProUnlocked = true;
    licenseStatus.style.color = "#7dffb0";
    licenseStatus.textContent = "License verified. Pro features unlocked!";
    setTimeout(() => {
      licenseModal.classList.add('hidden');
    }, 800);
  } else {
    licenseStatus.style.color = "#ff7676";
    licenseStatus.textContent = "Invalid key. Check WhatsApp message and try again.";
  }
});
