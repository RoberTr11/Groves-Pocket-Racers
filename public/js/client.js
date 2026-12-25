const socket = io();

let steerState = 0;
let gasState = false;
let driftState = false;
let autoGasState = false;
let selectedCar = 'Dark Father';

window.addEventListener('load', () => {
  const code = sessionStorage.getItem('gp_code');
  const nick = sessionStorage.getItem('gp_nick');
  const car = sessionStorage.getItem('gp_car');
  if (code) document.getElementById('input-room-code').value = code;
  if (nick) document.getElementById('input-nickname').value = nick;
  if (car) {
    selectedCar = car;
    document.querySelectorAll('.car-option').forEach(el => {
      if (el.getAttribute('data-car') === car) {
        el.classList.add('selected');
      } else {
        el.classList.remove('selected');
      }
    });
  }
  renderCharacterPickerIcons();
});

// Render character selection cards with 96x60 transparent canvas icons
function renderCharacterPickerIcons() {
  const drivers = [
    'Dark Father', 'Doc Clock', 'Plumber Bro', 'Cap\'n Sparrowhawk',
    'The Bat-Knight', 'Martian Marvin', 'Mad Maxine', 'Ash Ketchup'
  ];

  const sheet = new Image();
  sheet.src = '/assets/cars_sheet.png';
  sheet.onload = () => {
    const cleanedSheet = Sprites.cleanMagentaSprite ? Sprites.cleanMagentaSprite(sheet) : sheet;

    document.querySelectorAll('.car-option').forEach((el, idx) => {
      if (idx < drivers.length) {
        const carName = drivers[idx];
        el.setAttribute('data-car', carName);
        
        const svgContainer = el.querySelector('svg');
        if (svgContainer) {
          const canvas = document.createElement('canvas');
          canvas.width = 96;
          canvas.height = 60;
          const ctx = canvas.getContext('2d');
          ctx.imageSmoothingEnabled = false;

          const sheetW = cleanedSheet.naturalWidth || cleanedSheet.width || 512;
          const sheetH = cleanedSheet.naturalHeight || cleanedSheet.height || 256;
          const cellW = sheetW / 4;
          const cellH = sheetH / 2;
          const col = idx % 4;
          const row = Math.floor(idx / 4);

          ctx.drawImage(cleanedSheet, col * cellW, row * cellH, cellW, cellH, 0, 0, 96, 60);
          svgContainer.replaceWith(canvas);
        }
      }
    });
  };

  if (sheet.complete && sheet.naturalWidth > 0) {
    const cleanedSheet = Sprites.cleanMagentaSprite ? Sprites.cleanMagentaSprite(sheet) : sheet;
    document.querySelectorAll('.car-option').forEach((el, idx) => {
      if (idx < drivers.length) {
        const carName = drivers[idx];
        el.setAttribute('data-car', carName);
        const svgContainer = el.querySelector('svg');
        if (svgContainer) {
          const canvas = document.createElement('canvas');
          canvas.width = 96;
          canvas.height = 60;
          const ctx = canvas.getContext('2d');
          ctx.imageSmoothingEnabled = false;

          const sheetW = cleanedSheet.naturalWidth || cleanedSheet.width || 512;
          const sheetH = cleanedSheet.naturalHeight || cleanedSheet.height || 256;
          const cellW = sheetW / 4;
          const cellH = sheetH / 2;
          const col = idx % 4;
          const row = Math.floor(idx / 4);

          ctx.drawImage(cleanedSheet, col * cellW, row * cellH, cellW, cellH, 0, 0, 96, 60);
          svgContainer.replaceWith(canvas);
        }
      }
    });
  }
}

// Character selection cards
document.querySelectorAll('.car-option').forEach(el => {
  el.addEventListener('click', () => {
    document.querySelectorAll('.car-option').forEach(o => o.classList.remove('selected'));
    el.classList.add('selected');
    selectedCar = el.getAttribute('data-car');
    sessionStorage.setItem('gp_car', selectedCar);
  });
});

document.getElementById('btn-submit-join').addEventListener('click', () => {
  const code = document.getElementById('input-room-code').value.trim().toUpperCase();
  const nickname = document.getElementById('input-nickname').value.trim() || 'Racer';
  if (!code || code.length !== 4) {
    alert('Please enter a valid 4-letter room code!');
    return;
  }
  socket.emit('client-join-room', { code, nickname, carModel: selectedCar });
  sessionStorage.setItem('gp_code', code);
  sessionStorage.setItem('gp_nick', nickname);
  showScreen('screen-lobby-wait');
});

socket.on('join-error', (msg) => {
  alert(msg);
  showScreen('screen-join');
});

socket.on('start-race-screen', ({ track }) => {
  showScreen('screen-controller');
  applyTrackTheme(track.id);
});

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const target = document.getElementById(id);
  if (target) target.classList.add('active');
}

function applyTrackTheme(trackId) {
  document.body.className = `track-${trackId}`;
}

// Landscape touch controller bindings with preventDefault to stop iOS zoom/pan
const controllerScreen = document.getElementById('screen-controller');
if (controllerScreen) {
  controllerScreen.addEventListener('touchstart', (e) => {
    if (e.target.id !== 'autogas-toggle' && !e.target.closest('#autogas-toggle')) {
      e.preventDefault();
    }
  }, { passive: false });

  controllerScreen.addEventListener('touchmove', (e) => {
    if (e.target.id !== 'autogas-toggle' && !e.target.closest('#autogas-toggle')) {
      e.preventDefault();
    }
  }, { passive: false });
}

const btnLeft = document.getElementById('btn-left');
const btnRight = document.getElementById('btn-right');
const btnGas = document.getElementById('btn-gas');
const btnDrift = document.getElementById('btn-drift');
const btnItem = document.getElementById('btn-item');
const autoGasToggle = document.getElementById('autogas-toggle');

if (btnLeft) {
  btnLeft.addEventListener('pointerdown', () => { steerState = -1; btnLeft.classList.add('pressed'); sendInput(); });
  btnLeft.addEventListener('pointerup', () => { steerState = 0; btnLeft.classList.remove('pressed'); sendInput(); });
  btnLeft.addEventListener('pointerleave', () => { steerState = 0; btnLeft.classList.remove('pressed'); sendInput(); });
}

if (btnRight) {
  btnRight.addEventListener('pointerdown', () => { steerState = 1; btnRight.classList.add('pressed'); sendInput(); });
  btnRight.addEventListener('pointerup', () => { steerState = 0; btnRight.classList.remove('pressed'); sendInput(); });
  btnRight.addEventListener('pointerleave', () => { steerState = 0; btnRight.classList.remove('pressed'); sendInput(); });
}

if (btnGas) {
  btnGas.addEventListener('pointerdown', () => { gasState = true; btnGas.classList.add('pressed'); sendInput(); });
  btnGas.addEventListener('pointerup', () => { gasState = false; btnGas.classList.remove('pressed'); sendInput(); });
  btnGas.addEventListener('pointerleave', () => { gasState = false; btnGas.classList.remove('pressed'); sendInput(); });
}

if (btnDrift) {
  btnDrift.addEventListener('pointerdown', () => { driftState = true; btnDrift.classList.add('pressed'); sendInput(); });
  btnDrift.addEventListener('pointerup', () => { driftState = false; btnDrift.classList.remove('pressed'); sendInput(); });
}

let lastItemTrigger = 0;
function triggerUseItem(e) {
  if (e) e.preventDefault();
  const now = Date.now();
  if (now - lastItemTrigger < 300) return;
  lastItemTrigger = now;

  socket.emit('player-use-item');
  if (btnItem) {
    btnItem.innerText = 'USE ITEM';
    btnItem.style.background = 'linear-gradient(135deg, #00b09b, #96c93d)';
  }
}

if (btnItem) {
  btnItem.addEventListener('pointerdown', triggerUseItem);
  btnItem.addEventListener('touchstart', triggerUseItem, { passive: false });
  btnItem.addEventListener('click', triggerUseItem);
}

if (autoGasToggle) {
  autoGasToggle.addEventListener('change', (e) => {
    autoGasState = e.target.checked;
    sendInput();
  });
}

function sendInput() {
  socket.emit('player-input', {
    steer: steerState,
    gas: gasState || autoGasState,
    drift: driftState,
    autoGas: autoGasState
  });
}

socket.on('item-update', ({ item }) => {
  if (btnItem) {
    btnItem.innerText = item ? `ITEM:\n${item}` : 'USE ITEM';
    btnItem.style.background = item ? 'linear-gradient(135deg, #ff4b2b, #ff416c)' : 'linear-gradient(135deg, #00b09b, #96c93d)';
  }
});
