const passwordInput = document.getElementById('password');
const loginBtn = document.getElementById('loginBtn');
const wiperUI = document.getElementById('wiperUI');
const logArea = document.getElementById('log');

const fileSelectBtn = document.getElementById('fileSelectBtn');
const fileInput = document.getElementById('fileInput');
const fileNameDisplay = document.getElementById('fileName');

const singlePassBtn = document.getElementById('singlePassBtn');
const dod3PassBtn = document.getElementById('dod3PassBtn');
const gutmannBtn = document.getElementById('gutmannBtn');
const cryptoBtn = document.getElementById('cryptoBtn');

const validPassword = "iloveyou";

let selectedFileName = null;
let selectedFileSize = null;

function log(text, type = 'normal') {
  const span = document.createElement('span');
  if(type === 'info') span.classList.add('info');
  else if(type === 'error') span.classList.add('error');
  span.textContent = text + "\n";
  logArea.appendChild(span);
  logArea.scrollTop = logArea.scrollHeight;
}

function clearLog() {
  logArea.textContent = '';
}

function pause(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Typing effect for log lines with slight delays
async function typeLog(lines) {
  for(let line of lines) {
    await pause(150);
    log(line);
  }
}

function enableWipeButtons(enable) {
  singlePassBtn.disabled = !enable;
  dod3PassBtn.disabled = !enable;
  gutmannBtn.disabled = !enable;
  cryptoBtn.disabled = !enable;
}

async function simulateWipe(type) {
  if(!selectedFileName){
    alert("Please select a file first!");
    return;
  }

  clearLog();
  log(`Starting ${type} wipe on file: ${selectedFileName} (${(selectedFileSize/1024).toFixed(2)} KB)`, 'info');

  if(type === "Single Pass") {
    await typeLog([
      "Writing zeros to entire file...",
      "Verifying...",
      "Wipe Complete."
    ]);
  } else if(type === "DoD 3-Pass") {
    const steps = [
      "Pass 1: Overwriting with 0xFF pattern...",
      "Pass 2: Overwriting with 0x00 pattern...",
      "Pass 3: Overwriting with random pattern...",
      "Verifying passes...",
      "Wipe Complete."
    ];
    await typeLog(steps);
  } else if(type === "Gutmann 35-Pass") {
    let steps = [];
    for(let i=1; i<=35; i++){
      steps.push(`Pass ${i}: Writing complex pattern to obscure data...`);
    }
    steps.push("Verifying all passes...");
    steps.push("Wipe Complete.");
    await typeLog(steps);
  } else if(type === "Cryptographic Erase") {
    await typeLog([
      "Encrypting file data with secure keys...",
      "Deleting encryption keys irreversibly...",
      "Wipe Complete."
    ]);
  }
}

loginBtn.addEventListener('click', () => {
  if(passwordInput.value === validPassword) {
    passwordInput.disabled = true;
    loginBtn.disabled = true;
    wiperUI.classList.remove('hidden');
    log("Access granted. Please select a file to wipe.", 'info');
  } else {
    alert("Incorrect password, try again.");
    passwordInput.value = '';
    passwordInput.focus();
  }
});

fileSelectBtn.addEventListener('click', () => {
  fileInput.value = ''; // reset to allow re-select
  fileInput.click();
});

fileInput.addEventListener('change', () => {
  if(fileInput.files.length > 0){
    selectedFileName = fileInput.files[0].name;
    selectedFileSize = fileInput.files[0].size;
    fileNameDisplay.textContent = `Selected file: ${selectedFileName} (${(selectedFileSize/1024).toFixed(2)} KB)`;
    enableWipeButtons(true);
    log(`File "${selectedFileName}" selected. Ready to wipe.`, 'info');
  } else {
    selectedFileName = null;
    selectedFileSize = null;
    fileNameDisplay.textContent = '';
    enableWipeButtons(false);
    log("File selection cleared.", 'error');
  }
});

singlePassBtn.addEventListener('click', () => simulateWipe("Single Pass"));
dod3PassBtn.addEventListener('click', () => simulateWipe("DoD 3-Pass"));
gutmannBtn.addEventListener('click', () => simulateWipe("Gutmann 35-Pass"));
cryptoBtn.addEventListener('click', () => simulateWipe("Cryptographic Erase"));

enableWipeButtons(false);
