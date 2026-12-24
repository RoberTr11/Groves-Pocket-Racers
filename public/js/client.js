const socket = io();

let steerState = 0;
let gasState = false;
let driftState = false;
let autoGasState = false;
let selectedCar = 'Plumber Bro';

window.addEventListener('load', () => {
  const code = sessionStorage.getItem('gp_code');
  const nick = sessionStorage.getItem('gp_nick');
  const car = sessionStorage.getItem('gp_car');
  if (code) document.getElementById('input-room-code').value = code;
  if (nick) document.getElementById('input-nickname').value = nick;
  if (car) {
    selectedCar = car;
    document.querySelectorAll('.car-option').forEach(el => {
      if (el.getAttribute('data-car') === car) el.style.borderColor = '#00fff0';
    });
  }
});

// Car selection cards
document.querySelectorAll('.car-option').forEach(el => {
  el.addEventListener('click', () => {
    document.querySelectorAll('.car-option').forEach(o => o.style.borderColor = 'rgba(255,255,255,0.2)');
    el.style.borderColor = '#00fff0';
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
});

socket.on('join-success', () => {
  showScreen('screen-lobby-wait');
});

socket.on('kicked', () => {
  alert('You have been kicked by the host.');
  showScreen('screen-join');
});

socket.on('join-error', (msg) => {
  alert(msg);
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
  const body = document.body;
  body.className = `track-${trackId}`;
}

// Side-by-side landscape thumb controls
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

if (btnItem) {
  btnItem.addEventListener('click', () => {
    socket.emit('player-use-item');
  });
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
