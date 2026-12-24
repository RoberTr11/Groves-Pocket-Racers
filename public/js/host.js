const socket = io();

let currentRoom = null;
let selectedCar = 'Plumber Bro';

// Automatically create room on host.html load
window.addEventListener('load', () => {
  if (document.getElementById('host-container')) {
    socket.emit('host-create-room');
  }
});

socket.on('room-created', ({ code }) => {
  currentRoom = code;
  showScreen('screen-host-lobby');
  const badge = document.getElementById('display-room-code');
  if (badge) badge.innerText = code;
});

// Toggle AI Bot Fill
const btnToggleAi = document.getElementById('btn-toggle-ai');
if (btnToggleAi) {
  btnToggleAi.addEventListener('click', () => {
    const statusSpan = document.getElementById('ai-toggle-status');
    const isCurrentlyOn = statusSpan.innerText.includes('ON');
    socket.emit('toggle-ai', { code: currentRoom, aiFill: !isCurrentlyOn });
  });
}

socket.on('update-lobby', ({ players, aiFill }) => {
  const grid = document.getElementById('host-player-grid');
  if (!grid) return;
  grid.innerHTML = '';
  players.forEach(p => {
    const card = document.createElement('div');
    card.className = 'player-card';
    card.innerHTML = `<h3>${p.nickname}</h3><p>${p.carModel}</p>` +
      (!p.isAi ? `<button class="btn btn-danger" style="padding: 5px 10px; font-size: 0.8rem; margin-top: 8px;" onclick="kickPlayer('${p.id}')">KICK</button>` : '');
    grid.appendChild(card);
  });
  const statusSpan = document.getElementById('ai-toggle-status');
  if (statusSpan) statusSpan.innerText = aiFill ? 'ON' : 'OFF';
});

window.kickPlayer = function(playerId) {
  socket.emit('kick-player', { playerId });
};

// Start Cup (launches race even with 0 human players if AI fill is ON)
const btnStartGame = document.getElementById('btn-start-game');
if (btnStartGame) {
  btnStartGame.addEventListener('click', () => {
    socket.emit('start-cup', { code: currentRoom });
  });
}

// Screens transition helper
function showScreen(screenId) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const target = document.getElementById(screenId);
  if (target) target.classList.add('active');
}

// Active Race Canvas Scaling & Rendering (4000 x 3400 world space)
let hostCanvas, hostCtx, gameActive = false, trackIndex = 0;
let latestPlayers = [], latestItems = [], latestItemBoxes = [], latestProjectiles = [], latestTrackIdx = 0, latestTime = 0;

socket.on('start-race-screen', ({ track }) => {
  showScreen('screen-host-race');
  initHostCanvas(track.id - 1);
});

socket.on('game-tick', ({ players, items, itemBoxes, projectiles, trackIdx, time }) => {
  latestPlayers = players;
  latestItems = items;
  latestItemBoxes = itemBoxes;
  latestProjectiles = projectiles;
  latestTrackIdx = trackIdx;
  latestTime = time;
});

function initHostCanvas(tIdx) {
  trackIndex = tIdx;
  hostCanvas = document.getElementById('game-canvas');
  hostCanvas.width = window.innerWidth;
  hostCanvas.height = window.innerHeight;
  hostCtx = hostCanvas.getContext('2d');
  gameActive = true;
  requestAnimationFrame(hostLoop);
}

function hostLoop() {
  if (!gameActive) return;

  hostCtx.clearRect(0, 0, hostCanvas.width, hostCanvas.height);

  hostCtx.save();
  // Scale world 4000x3400 to fit screen cleanly
  const scale = Math.min(hostCanvas.width / 4000, hostCanvas.height / 3400);
  hostCtx.translate((hostCanvas.width - 4000 * scale) / 2, (hostCanvas.height - 3400 * scale) / 2);
  hostCtx.scale(scale, scale);

  Tracks.drawTrackBackground(hostCtx, trackIndex, 4000, 3400);
  Tracks.drawHazards(hostCtx, trackIndex, latestTime);

  latestItemBoxes.forEach(box => {
    if (box.active) Sprites.drawItem(hostCtx, 'box', box.x, box.y);
  });

  latestItems.forEach(item => {
    Sprites.drawItem(hostCtx, item.type, item.x, item.y);
  });

  latestProjectiles.forEach(proj => {
    hostCtx.fillStyle = '#ff0000';
    hostCtx.beginPath();
    hostCtx.arc(proj.x, proj.y, proj.r, 0, Math.PI * 2);
    hostCtx.fill();
  });

  latestPlayers.forEach(p => {
    hostCtx.save();
    hostCtx.translate(p.x, p.y);
    Sprites.drawCar(hostCtx, p.carModel, '#ff3333', p.angle, p.speed, p.spinTimer > 0);

    // Floating Player Name above car
    hostCtx.fillStyle = '#ffffff';
    hostCtx.font = 'bold 22px sans-serif';
    hostCtx.textAlign = 'center';
    hostCtx.fillText(p.nickname, 0, -45);
    hostCtx.restore();
  });

  hostCtx.restore();

  // Draw Live Mini-Leaderboard on TV Host Display
  hostCtx.fillStyle = 'rgba(0, 0, 0, 0.75)';
  hostCtx.fillRect(hostCanvas.width - 280, 20, 260, 220);
  hostCtx.fillStyle = '#00fff0';
  hostCtx.font = 'bold 18px sans-serif';
  hostCtx.fillText('LIVE LEADERBOARD', hostCanvas.width - 210, 50);

  const sorted = [...latestPlayers].sort((a, b) => b.distance - a.distance);
  sorted.forEach((p, idx) => {
    hostCtx.fillStyle = '#fff';
    hostCtx.font = '16px sans-serif';
    hostCtx.fillText(`${idx + 1}. ${p.nickname} (Lap ${p.lap})`, hostCanvas.width - 260, 85 + idx * 22);
  });

  if (gameActive) requestAnimationFrame(hostLoop);
}

socket.on('race-podium', ({ results }) => {
  gameActive = false;
  showScreen('screen-host-podium');
  const list = document.getElementById('podium-results-list');
  if (!list) return;
  list.innerHTML = '';
  results.forEach((r, idx) => {
    const li = document.createElement('li');
    li.style.fontSize = '1.8rem';
    li.style.margin = '12px 0';
    li.innerText = `${idx + 1}st Place: ${r.name} (${r.car})`;
    list.appendChild(li);
  });
});

const btnNextTrack = document.getElementById('btn-next-track');
if (btnNextTrack) {
  btnNextTrack.addEventListener('click', () => {
    socket.emit('next-race', { code: currentRoom });
  });
}

socket.on('cup-podium-screen', ({ standings }) => {
  showScreen('screen-cup-podium');
  const container = document.getElementById('cup-podium-container');
  if (container) {
    container.innerHTML = `<h2>🥇 1st: ${standings[0]?.name || ''} (${standings[0]?.points || 0} pts)</h2>` +
                          `<h3>🥈 2nd: ${standings[1]?.name || ''} (${standings[1]?.points || 0} pts)</h3>` +
                          `<h4>🥉 3rd: ${standings[2]?.name || ''} (${standings[2]?.points || 0} pts)</h4>`;
  }
});
