const socket = io();

let steerState = 0; // -1 left, 0 none, 1 right
let gasState = false;
let driftState = false;
let autoGasState = false;

// Auto-reconnect via sessionStorage
window.addEventListener('load', () => {
  const code = sessionStorage.getItem('gp_code');
  const nick = sessionStorage.getItem('gp_nick');
  const car = sessionStorage.getItem('gp_car');
  if (code && nick && car) {
    document.getElementById('input-room-code').value = code;
    document.getElementById('input-nickname').value = nick;
  }
});

document.addEventListener('visibilitychange', () => {
  if (!document.hidden && socket.disconnected) {
    socket.connect();
    const code = sessionStorage.getItem('gp_code');
    const nick = sessionStorage.getItem('gp_nick');
    const car = sessionStorage.getItem('gp_car');
    if (code && nick) {
      socket.emit('client-join-room', { code, nickname: nick, carModel: car || 'Plumber Bro' });
    }
  }
});

document.getElementById('btn-submit-join').addEventListener('click', () => {
  const code = document.getElementById('input-room-code').value.trim();
  const nickname = document.getElementById('input-nickname').value.trim() || 'Racer';
  if (!code) {
    alert('Enter room code!');
    return;
  }
  socket.emit('client-join-room', { code, nickname, carModel: 'Plumber Bro' });
  sessionStorage.setItem('gp_code', code);
  sessionStorage.setItem('gp_nick', nickname);
  showScreen('screen-controller');
});

socket.on('join-error', (msg) => {
  alert(msg);
});

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

// Controller buttons binding
const btnLeft = document.getElementById('btn-left');
const btnRight = document.getElementById('btn-right');
const btnGas = document.getElementById('btn-gas');
const btnDrift = document.getElementById('btn-drift');
const btnItem = document.getElementById('btn-item');
const autoGasToggle = document.getElementById('autogas-toggle');

btnLeft.addEventListener('pointerdown', () => { steerState = -1; btnLeft.classList.add('pressed'); sendInput(); });
btnLeft.addEventListener('pointerup', () => { steerState = 0; btnLeft.classList.remove('pressed'); sendInput(); });
btnLeft.addEventListener('pointerleave', () => { steerState = 0; btnLeft.classList.remove('pressed'); sendInput(); });

btnRight.addEventListener('pointerdown', () => { steerState = 1; btnRight.classList.add('pressed'); sendInput(); });
btnRight.addEventListener('pointerup', () => { steerState = 0; btnRight.classList.remove('pressed'); sendInput(); });
btnRight.addEventListener('pointerleave', () => { steerState = 0; btnRight.classList.remove('pressed'); sendInput(); });

btnGas.addEventListener('pointerdown', () => { gasState = true; btnGas.classList.add('pressed'); sendInput(); });
btnGas.addEventListener('pointerup', () => { gasState = false; btnGas.classList.remove('pressed'); sendInput(); });
btnGas.addEventListener('pointerleave', () => { gasState = false; btnGas.classList.remove('pressed'); sendInput(); });

btnDrift.addEventListener('pointerdown', () => { driftState = true; btnDrift.classList.add('pressed'); sendInput(); });
btnDrift.addEventListener('pointerup', () => { driftState = false; btnDrift.classList.remove('pressed'); sendInput(); });

btnItem.addEventListener('click', () => {
  socket.emit('player-use-item');
});

autoGasToggle.addEventListener('change', (e) => {
  autoGasState = e.target.checked;
  sendInput();
});

function sendInput() {
  socket.emit('player-input', {
    steer: steerState,
    gas: gasState || autoGasState,
    drift: driftState,
    autoGas: autoGasState
  });
}

socket.on('item-update', ({ item }) => {
  btnItem.innerText = item ? `ITEM:\n${item}` : 'USE ITEM';
  btnItem.style.background = item ? 'linear-gradient(135deg, #ff4b2b, #ff416c)' : 'linear-gradient(135deg, #00b09b, #96c93d)';
});
