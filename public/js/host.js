const socket = io();

let currentRoom = null;
const urlParams = new URLSearchParams(window.location.search);
const isTemplateMode = urlParams.get('template') === '1';
const editParam = urlParams.get('edit');
const isEditMode = editParam === '1' || editParam === '2' || editParam === '3';
const editTrackIdx = isEditMode ? parseInt(editParam) - 1 : 0;

window.addEventListener('load', () => {
  if (isEditMode) {
    initEditMode();
  } else if (isTemplateMode) {
    initTemplateMode();
  } else if (document.getElementById('host-container')) {
    socket.emit('host-create-room');
  }
});

let clickedWaypoints = [];

function initEditMode() {
  document.body.innerHTML = `
    <div style="position: fixed; inset: 0; background: #000; display: flex; flex-direction: column; justify-content: center; align-items: center;">
      <h2 style="color: #00f5d4; margin-bottom: 10px;">Waypoint & Start-Line Tracer - Track ${editTrackIdx + 1}</h2>
      <p style="color: #aaa; margin-bottom: 10px; font-size: 0.95rem;">Click Point 1 directly on the painted Checkered Finish Line, Click Point 2 ahead in the racing direction, then click ~15–20 dots around the center of the road.</p>
      <canvas id="edit-canvas" width="1920" height="1080" style="width: 90vw; height: auto; max-height: 70vh; border: 2px solid #00f5d4; cursor: crosshair;"></canvas>
      <div style="margin-top: 15px; display: flex; gap: 15px;">
        <button id="btn-undo" class="btn" style="padding: 10px 20px; font-size: 1rem;">Undo Last Point</button>
        <button id="btn-copy" class="btn" style="padding: 10px 20px; font-size: 1rem; background: linear-gradient(135deg, #00f5d4, #7b2cbf);">Copy Waypoints JSON</button>
      </div>
    </div>
  `;

  const canvas = document.getElementById('edit-canvas');
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  const bgImg = new Image();
  bgImg.src = `/assets/track${editTrackIdx + 1}_bg.png`;
  bgImg.onload = () => {
    redrawEditCanvas();
  };

  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = 1920 / rect.width;
    const scaleY = 1080 / rect.height;
    const x = Math.round((e.clientX - rect.left) * scaleX);
    const y = Math.round((e.clientY - rect.top) * scaleY);
    clickedWaypoints.push({x, y});
    redrawEditCanvas();
  });

  document.getElementById('btn-undo').addEventListener('click', () => {
    clickedWaypoints.pop();
    redrawEditCanvas();
  });

  document.getElementById('btn-copy').addEventListener('click', () => {
    const jsonStr = JSON.stringify(clickedWaypoints);
    navigator.clipboard.writeText(jsonStr).then(() => {
      alert(`Track ${editTrackIdx + 1} Waypoints JSON copied to clipboard!`);
    });
  });

  function redrawEditCanvas() {
    ctx.clearRect(0, 0, 1920, 1080);
    if (bgImg.complete && bgImg.naturalWidth > 0) {
      ctx.drawImage(bgImg, 0, 0, 1920, 1080);
    } else {
      ctx.fillStyle = '#111';
      ctx.fillRect(0, 0, 1920, 1080);
    }

    if (clickedWaypoints.length > 0) {
      // Semi-transparent road width preview
      ctx.strokeStyle = 'rgba(0, 245, 212, 0.4)';
      ctx.lineWidth = 170;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(clickedWaypoints[0].x, clickedWaypoints[0].y);
      for (let i = 0; i < clickedWaypoints.length; i++) {
        const p1 = clickedWaypoints[i];
        const p2 = clickedWaypoints[(i + 1) % clickedWaypoints.length];
        const mx = (p1.x + p2.x) / 2;
        const my = (p1.y + p2.y) / 2;
        ctx.quadraticCurveTo(p1.x, p1.y, mx, my);
      }
      ctx.closePath();
      ctx.stroke();

      // If at least 2 points exist, draw bright cyan perpendicular Start/Finish line across Point 1 angled toward Point 2
      if (clickedWaypoints.length >= 2) {
        const p0 = clickedWaypoints[0];
        const p1 = clickedWaypoints[1];
        const startAngle = Math.atan2(p1.y - p0.y, p1.x - p0.x) + Math.PI / 2;
        ctx.save();
        ctx.translate(p0.x, p0.y);
        ctx.rotate(startAngle);
        ctx.fillStyle = '#00ffff';
        ctx.fillRect(-85, -8, 170, 16);
        ctx.restore();
      }

      // Numbered waypoint dots
      clickedWaypoints.forEach((pt, idx) => {
        ctx.fillStyle = idx === 0 ? '#00ff00' : '#ff0000';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 14px sans-serif';
        ctx.fillText(idx, pt.x + 12, pt.y + 4);
      });
    }
  }
}

function initTemplateMode() {
  document.body.innerHTML = `
    <div style="position: fixed; inset: 0; background: #000; display: flex; flex-direction: column; justify-content: center; align-items: center;">
      <canvas id="template-canvas" width="1920" height="1080" style="width: 90vw; height: auto; max-height: 80vh; border: 2px solid #333;"></canvas>
      <button id="btn-download-template" class="btn" style="margin-top: 20px;">Download Template PNG</button>
    </div>
  `;

  const canvas = document.getElementById('template-canvas');
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, 1920, 1080);

  const pts = Tracks.getWaypoints(0);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 168;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.closePath();
  ctx.stroke();

  document.getElementById('btn-download-template').addEventListener('click', () => {
    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = 'road_template.png';
    a.click();
  });
}

socket.on('room-created', ({ code }) => {
  if (isTemplateMode || isEditMode) return;
  currentRoom = code;
  showScreen('screen-host-lobby');
  const badge = document.getElementById('display-room-code');
  if (badge) badge.innerText = code;
});

const btnToggleAi = document.getElementById('btn-toggle-ai');
if (btnToggleAi) {
  btnToggleAi.addEventListener('click', () => {
    const statusSpan = document.getElementById('ai-toggle-status');
    const isCurrentlyOn = statusSpan.innerText.includes('ON');
    socket.emit('toggle-ai', { code: currentRoom, aiFill: !isCurrentlyOn });
  });
}

socket.on('update-lobby', ({ players, aiFill }) => {
  if (isTemplateMode || isEditMode) return;
  const grid = document.getElementById('host-player-grid');
  if (!grid) return;
  grid.innerHTML = '';
  players.forEach(p => {
    const card = document.createElement('div');
    card.className = 'player-card';
    card.innerHTML = `<h3>${p.nickname}</h3><p>${p.carModel}</p>` +
      (!p.isAi ? `<button class="btn btn-danger" style="padding: 4px 10px; font-size: 0.75rem; margin-top: 6px;" onclick="kickPlayer('${p.id}')">KICK</button>` : '');
    grid.appendChild(card);
  });
  const statusSpan = document.getElementById('ai-toggle-status');
  if (statusSpan) statusSpan.innerText = aiFill ? 'ON' : 'OFF';
});

window.kickPlayer = function(playerId) {
  socket.emit('kick-player', { playerId });
};

const btnStartGame = document.getElementById('btn-start-game');
if (btnStartGame) {
  btnStartGame.addEventListener('click', () => {
    socket.emit('start-cup', { code: currentRoom });
  });
}

function showScreen(screenId) {
  if (isTemplateMode || isEditMode) return;
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const target = document.getElementById(screenId);
  if (target) target.classList.add('active');
}

// Full 1920x1080 Widescreen Host Canvas Renderer
let hostCanvas, hostCtx, gameActive = false, trackIndex = 0;
let latestPlayers = [], latestItems = [], latestItemBoxes = [], latestProjectiles = [], latestTime = 0, latestHazardPos = {x: 0, y: 0};

socket.on('start-race-screen', ({ track }) => {
  if (isTemplateMode || isEditMode) return;
  showScreen('screen-host-race');
  initHostCanvas(track.id - 1);
});

socket.on('game-tick', ({ players, items, itemBoxes, projectiles, trackIdx, time, hazardPos }) => {
  if (isTemplateMode || isEditMode) return;
  latestPlayers = players;
  latestItems = items;
  latestItemBoxes = itemBoxes;
  latestProjectiles = projectiles;
  trackIndex = trackIdx;
  latestTime = time;
  if (hazardPos) latestHazardPos = hazardPos;
});

function initHostCanvas(tIdx) {
  trackIndex = tIdx;
  hostCanvas = document.getElementById('game-canvas');
  hostCanvas.width = 1920;
  hostCanvas.height = 1080;
  hostCtx = hostCanvas.getContext('2d');
  gameActive = true;
  requestAnimationFrame(hostLoop);
}

function hostLoop() {
  if (!gameActive || isTemplateMode || isEditMode) return;

  hostCtx.clearRect(0, 0, hostCanvas.width, hostCanvas.height);

  Tracks.drawTrackBackground(hostCtx, trackIndex, 1920, 1080);
  Tracks.drawHazards(hostCtx, trackIndex, latestHazardPos, latestTime);

  latestItemBoxes.forEach(box => {
    if (box.active) Sprites.drawItem(hostCtx, 'box', box.x, box.y);
  });

  latestItems.forEach(item => {
    Sprites.drawItem(hostCtx, item.type, item.x, item.y);
  });

  latestProjectiles.forEach(proj => {
    if (proj.type === 'boot') {
      Sprites.drawItem(hostCtx, 'boot', proj.x, proj.y);
    } else if (proj.type === 'glove' || proj.type === 'Boxing Glove') {
      hostCtx.save();
      hostCtx.translate(proj.x, proj.y);
      hostCtx.rotate(Math.atan2(proj.vy, proj.vx));
      Sprites.drawItem(hostCtx, 'Boxing Glove', 0, 0);
      hostCtx.restore();
    } else {
      hostCtx.fillStyle = '#ff0000';
      hostCtx.beginPath();
      hostCtx.arc(proj.x, proj.y, proj.r, 0, Math.PI * 2);
      hostCtx.fill();
    }
  });

  latestPlayers.forEach(p => {
    hostCtx.save();
    hostCtx.translate(p.x, p.y);
    Sprites.drawCar(hostCtx, p.carModel, '#ff3333', p.angle, p.speed, p.spinTimer > 0, p.driftCharge, p.invulnTimer);

    // Floating Player Name above car
    hostCtx.fillStyle = '#ffffff';
    hostCtx.font = 'bold 18px sans-serif';
    hostCtx.textAlign = 'center';
    hostCtx.fillText(p.nickname, 0, -42);
    hostCtx.restore();
  });

  // Widescreen Mini-Leaderboard Top Right
  hostCtx.fillStyle = 'rgba(0, 0, 0, 0.75)';
  hostCtx.fillRect(1620, 30, 270, 240);
  hostCtx.fillStyle = '#00f5d4';
  hostCtx.font = 'bold 18px sans-serif';
  hostCtx.fillText('LEADERBOARD', 1690, 65);

  const sorted = [...latestPlayers].sort((a, b) => b.distance - a.distance);
  sorted.forEach((p, idx) => {
    hostCtx.fillStyle = '#fff';
    hostCtx.font = '15px sans-serif';
    const lapDisplay = p.finishTime ? 'FIN' : `Lap ${p.lap}/3`;
    hostCtx.fillText(`${idx + 1}. ${p.nickname} (${lapDisplay})`, 1640, 100 + idx * 24);
  });

  if (gameActive) requestAnimationFrame(hostLoop);
}

socket.on('race-podium', ({ results }) => {
  if (isTemplateMode || isEditMode) return;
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
  if (isTemplateMode || isEditMode) return;
  showScreen('screen-cup-podium');
  const container = document.getElementById('cup-podium-container');
  if (container) {
    container.innerHTML = `<h2>🥇 1st: ${standings[0]?.name || ''} (${standings[0]?.points || 0} pts)</h2>` +
                          `<h3>🥈 2nd: ${standings[1]?.name || ''} (${standings[1]?.points || 0} pts)</h3>` +
                          `<h4>🥉 3rd: ${standings[2]?.name || ''} (${standings[2]?.points || 0} pts)</h4>`;
  }
});

window.addEventListener('keydown', (e) => {
  if (e.key.toLowerCase() === 'd') {
    toggleDebugMenu();
  }
});

window.addEventListener('load', () => {
  if (isTemplateMode || isEditMode) return;
  Tracks.showDebugOverlay = false;

  const cog = document.createElement('button');
  cog.innerText = '⚙';
  cog.style.position = 'fixed';
  cog.style.bottom = '10px';
  cog.style.left = '10px';
  cog.style.zIndex = '9999';
  cog.style.background = 'rgba(0,0,0,0.5)';
  cog.style.color = '#fff';
  cog.style.border = 'none';
  cog.style.padding = '8px';
  cog.style.borderRadius = '50%';
  cog.style.cursor = 'pointer';
  cog.addEventListener('click', toggleDebugMenu);
  document.body.appendChild(cog);

  const menu = document.createElement('div');
  menu.id = 'debug-menu';
  menu.style.position = 'fixed';
  menu.style.bottom = '60px';
  menu.style.left = '10px';
  menu.style.zIndex = '9999';
  menu.style.background = 'rgba(0,0,0,0.85)';
  menu.style.padding = '15px';
  menu.style.borderRadius = '10px';
  menu.style.display = 'none';
  menu.innerHTML = `
    <button id="btn-skip-track" class="btn btn-danger" style="font-size: 0.9rem; padding: 6px 12px; margin-bottom: 8px; display: block; width: 100%;">Skip to Next Track ⏭</button>
    <label style="font-size: 0.85rem; color: #00f5d4; display: flex; align-items: center; gap: 8px; cursor: pointer;">
      <input type="checkbox" id="chk-show-road" style="width: 16px; height: 16px;"> Show Invisible Track & Checkpoints
    </label>
  `;
  document.body.appendChild(menu);

  document.getElementById('btn-skip-track').addEventListener('click', () => {
    socket.emit('next-race', { code: currentRoom });
    menu.style.display = 'none';
  });

  document.getElementById('chk-show-road').addEventListener('change', (e) => {
    Tracks.showDebugOverlay = e.target.checked;
  });
});

function toggleDebugMenu() {
  const m = document.getElementById('debug-menu');
  if (m) {
    m.style.display = m.style.display === 'none' ? 'block' : 'none';
  }
}
