const socket = io();

let currentRoom = null;
let selectedCar = 'Plumber Bro';

document.getElementById('btn-host').addEventListener('click', () => {
  socket.emit('host-create-room');
});

socket.on('room-created', ({ code }) => {
  currentRoom = code;
  showScreen('screen-host-lobby');
  document.getElementById('display-room-code').innerText = code;
});

document.getElementById('btn-join-main').addEventListener('click', () => {
  showScreen('screen-client-join');
});

document.getElementById('btn-submit-join').addEventListener('click', () => {
  const code = document.getElementById('input-room-code').value.trim();
  const nickname = document.getElementById('input-nickname').value.trim() || 'Racer';
  if (!code) {
    alert('Please enter a room code!');
    return;
  }
  socket.emit('client-join-room', { code, nickname, carModel: selectedCar });
  sessionStorage.setItem('gp_code', code);
  sessionStorage.setItem('gp_nick', nickname);
  sessionStorage.setItem('gp_car', selectedCar);
  currentRoom = code;
});

socket.on('join-error', (msg) => {
  alert(msg);
});

// Car selection in lobby
document.querySelectorAll('.car-option').forEach(el => {
  el.addEventListener('click', (e) => {
    document.querySelectorAll('.car-option').forEach(o => o.style.border = '2px solid rgba(255,255,255,0.2)');
    el.style.border = '3px solid #00fff0';
    selectedCar = el.getAttribute('data-car');
  });
});

socket.on('update-lobby', ({ players, aiFill }) => {
  const grid = document.getElementById('host-player-grid');
  grid.innerHTML = '';
  players.forEach(p => {
    const card = document.createElement('div');
    card.className = 'player-card';
    card.innerHTML = `<h3>${p.nickname}</h3><p>${p.carModel}</p>`;
    grid.appendChild(card);
  });
  document.getElementById('ai-toggle-status').innerText = aiFill ? 'ON (Up to 8 Racers)' : 'OFF';
});

document.getElementById('btn-toggle-ai').addEventListener('click', () => {
  const currentStatus = document.getElementById('ai-toggle-status').innerText.includes('ON');
  socket.emit('toggle-ai', { code: currentRoom, aiFill: !currentStatus });
});

document.getElementById('btn-start-game').addEventListener('click', () => {
  socket.emit('start-cup', { code: currentRoom });
});

// Screens transition
function showScreen(screenId) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(screenId).classList.add('active');
}

// Race Start
socket.on('start-race-screen', ({ track, players }) => {
  showScreen('screen-host-race');
  initHostCanvas(track.id - 1);
});

let hostCanvas, hostCtx, gameActive = false, trackIndex = 0;
let latestPlayers = [], latestItems = [], latestItemBoxes = [], latestProjectiles = [];

function initHostCanvas(tIdx) {
  trackIndex = tIdx;
  hostCanvas = document.getElementById('game-canvas');
  hostCanvas.width = window.innerWidth;
  hostCanvas.height = window.innerHeight;
  hostCtx = hostCanvas.getContext('2d');
  gameActive = true;
  requestAnimationFrame(hostLoop);
}

socket.on('game-tick', ({ players, items, itemBoxes, projectiles }) => {
  latestPlayers = players;
  latestItems = items;
  latestItemBoxes = itemBoxes;
  latestProjectiles = projectiles;
});

function hostLoop() {
  if (!gameActive) return;

  hostCtx.clearRect(0, 0, hostCanvas.width, hostCanvas.height);

  // Camera follow lead or center
  hostCtx.save();
  // Simple world scaling / drawing
  Tracks.drawTrackBackground(hostCtx, trackIndex, hostCanvas.width, hostCanvas.height);
  Tracks.drawHazards(hostCtx, trackIndex);

  // Draw item boxes
  latestItemBoxes.forEach(box => {
    if (box.active) Sprites.drawItem(hostCtx, 'box', box.x, box.y);
  });

  // Draw items
  latestItems.forEach(item => {
    Sprites.drawItem(hostCtx, item.type, item.x, item.y);
  });

  // Draw Projectiles
  latestProjectiles.forEach(proj => {
    hostCtx.fillStyle = '#ff0000';
    hostCtx.beginPath();
    hostCtx.arc(proj.x, proj.y, proj.r, 0, Math.PI*2);
    hostCtx.fill();
  });

  // Draw Players / Cars
  latestPlayers.forEach(p => {
    hostCtx.save();
    hostCtx.translate(p.x, p.y);
    Sprites.drawCar(hostCtx, p.carModel, '#ff3333', p.angle, p.speed, p.spinTimer > 0);

    // Floating Player Name
    hostCtx.fillStyle = '#ffffff';
    hostCtx.font = 'bold 14px sans-serif';
    hostCtx.textAlign = 'center';
    hostCtx.fillText(p.nickname, 0, -35);
    hostCtx.restore();
  });

  hostCtx.restore();

  // Draw Mini Leaderboard Top Right
  hostCtx.fillStyle = 'rgba(0,0,0,0.6)';
  hostCtx.fillRect(hostCanvas.width - 250, 20, 230, 180);
  hostCtx.fillStyle = '#fff';
  hostCtx.font = 'bold 16px sans-serif';
  hostCtx.fillText('LEADERBOARD', hostCanvas.width - 135, 45);

  const sorted = [...latestPlayers].sort((a, b) => b.distance - a.distance);
  sorted.forEach((p, idx) => {
    hostCtx.font = '14px sans-serif';
    hostCtx.fillText(`${idx + 1}. ${p.nickname} (Lap ${p.lap})`, hostCanvas.width - 235, 75 + idx * 20);
  });

  if (gameActive) requestAnimationFrame(hostLoop);
}

// Podium Screen
socket.on('race-podium', ({ results, cupScores, players, trackIdx }) => {
  gameActive = false;
  showScreen('screen-host-podium');
  const list = document.getElementById('podium-results-list');
  list.innerHTML = '';
  results.forEach((r, idx) => {
    const li = document.createElement('li');
    li.style.fontSize = '1.5rem';
    li.style.margin = '10px 0';
    li.innerText = `${idx + 1}st/nd/rd: ${r.name} — ${r.car}`;
    list.appendChild(li);
  });
});

document.getElementById('btn-next-track').addEventListener('click', () => {
  socket.emit('next-race', { code: currentRoom });
});

socket.on('cup-podium-screen', ({ standings }) => {
  showScreen('screen-cup-podium');
  const container = document.getElementById('cup-podium-container');
  container.innerHTML = `<h2>🥇 1st: ${standings[0]?.name || ''} (${standings[0]?.points || 0} pts)</h2>` +
                        `<h3>🥈 2nd: ${standings[1]?.name || ''} (${standings[1]?.points || 0} pts)</h3>` +
                        `<h4>🥉 3rd: ${standings[2]?.name || ''} (${standings[2]?.points || 0} pts)</h4>`;
});
