const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const Tracks = require('./public/js/tracks.js');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  pingTimeout: 60000,
  pingInterval: 25000
});

app.use(express.static(path.join(__dirname, 'public')));

const rooms = {};

const TRACKS = [
  { id: 1, name: 'Outback to Sydney', laps: 3 },
  { id: 2, name: 'Deep Sea Trench', laps: 3 },
  { id: 3, name: 'Tranquility Moon Base', laps: 3 }
];

const CAR_STATS = {
  'Dark Father': { topSpeed: 9.0, accel: 0.18, handling: 0.08, driftDecay: 0.94 },
  'Doc Clock': { topSpeed: 8.5, accel: 0.20, handling: 0.09, driftDecay: 0.95 },
  'Plumber Bro': { topSpeed: 8.2, accel: 0.22, handling: 0.10, driftDecay: 0.96 },
  'Cap\'n Sparrowhawk': { topSpeed: 8.7, accel: 0.16, handling: 0.07, driftDecay: 0.93 },
  'The Bat-Knight': { topSpeed: 9.5, accel: 0.17, handling: 0.08, driftDecay: 0.95 },
  'Martian Marvin': { topSpeed: 8.3, accel: 0.21, handling: 0.10, driftDecay: 0.96 },
  'Mad Maxine': { topSpeed: 9.3, accel: 0.19, handling: 0.07, driftDecay: 0.94 },
  'Ash Ketchup': { topSpeed: 8.4, accel: 0.23, handling: 0.10, driftDecay: 0.96 }
};

const AI_NAMES = ['Bot Stig', 'Turbo Tim', 'Nitro Ned', 'Speedy Sam', 'Flash Fran', 'Zoom Zoe', 'Racer Ray', 'Drift Dan'];

const ITEM_TYPES = ['Oil Slick', 'Marbles', 'Spring Boot', 'Boxing Glove'];

function getCheckpoints(trackIdx) {
  const waypoints = Tracks.getWaypoints(trackIdx);
  return waypoints.filter((_, idx) => idx % 2 === 0).map(pt => ({
    x: pt.x,
    y: pt.y,
    r: 220
  }));
}

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return rooms[code] ? generateRoomCode() : code;
}

io.on('connection', (socket) => {
  socket.on('host-create-room', () => {
    const code = generateRoomCode();
    rooms[code] = {
      code,
      hostId: socket.id,
      state: 'lobby',
      players: {},
      aiFill: true,
      currentTrackIdx: 0,
      cupScores: {},
      raceResults: [],
      items: [],
      itemBoxes: [],
      projectiles: []
    };
    socket.join(code);
    socket.emit('room-created', { code });
  });

  socket.on('client-join-room', ({ code, nickname, carModel }) => {
    const room = rooms[code ? code.toUpperCase() : ''];
    if (!room) {
      return socket.emit('join-error', 'Room not found!');
    }
    socket.join(room.code);
    const waypoints = Tracks.getWaypoints(room.currentTrackIdx);
    const p0 = waypoints[0];
    const p1 = waypoints[1];
    const startAngle = Math.atan2(p1.y - p0.y, p1.x - p0.x);

    room.players[socket.id] = {
      id: socket.id,
      nickname: (nickname || 'Racer').substring(0, 12),
      carModel: CAR_STATS[carModel] ? carModel : 'Plumber Bro',
      isAi: false,
      x: p0.x,
      y: p0.y,
      vx: 0,
      vy: 0,
      angle: startAngle,
      speed: 0,
      steer: 0,
      gas: false,
      drift: false,
      driftCharge: 0,
      driftBoost: 0,
      autoGas: false,
      item: null,
      lap: 1,
      checkpoint: 0,
      distance: 0,
      finishTime: null,
      spinTimer: 0,
      invulnTimer: 0,
      wobbleTimer: 0,
      aiWaypointIdx: 1
    };
    socket.roomCode = room.code;
    
    socket.emit('join-success');
    io.to(room.code).emit('update-lobby', {
      players: Object.values(room.players),
      aiFill: room.aiFill
    });
  });

  socket.on('kick-player', ({ playerId }) => {
    const room = rooms[socket.roomCode] || Object.values(rooms).find(r => r.hostId === socket.id);
    if (room && room.players[playerId]) {
      delete room.players[playerId];
      io.to(playerId).emit('kicked');
      io.to(room.code).emit('update-lobby', {
        players: Object.values(room.players),
        aiFill: room.aiFill
      });
    }
  });

  socket.on('toggle-ai', ({ code, aiFill }) => {
    const room = rooms[code];
    if (room && room.hostId === socket.id) {
      room.aiFill = aiFill;
      io.to(room.code).emit('update-lobby', {
        players: Object.values(room.players),
        aiFill: room.aiFill
      });
    }
  });

  socket.on('start-cup', ({ code }) => {
    const room = rooms[code];
    if (room && room.hostId === socket.id) {
      room.currentTrackIdx = 0;
      room.cupScores = {};
      Object.keys(room.players).forEach(id => room.cupScores[id] = 0);
      startRace(room);
    }
  });

  socket.on('next-race', ({ code }) => {
    const room = rooms[code];
    if (room && room.hostId === socket.id) {
      room.currentTrackIdx++;
      if (room.currentTrackIdx < TRACKS.length) {
        startRace(room);
      } else {
        room.state = 'cup-podium';
        const sorted = Object.entries(room.cupScores).sort((a, b) => b[1] - a[1]);
        io.to(room.code).emit('cup-podium-screen', {
          standings: sorted.map(([id, pts]) => ({
            name: room.players[id]?.nickname || 'Racer',
            car: room.players[id]?.carModel || 'Plumber Bro',
            points: pts
          }))
        });
      }
    }
  });

  socket.on('player-input', (data) => {
    const room = rooms[socket.roomCode];
    if (!room || !room.players[socket.id]) return;
    const p = room.players[socket.id];
    p.steer = data.steer || 0;
    p.gas = !!data.gas;
    p.drift = !!data.drift;
    p.autoGas = !!data.autoGas;
  });

  socket.on('player-use-item', () => {
    const room = rooms[socket.roomCode];
    if (!room || !room.players[socket.id]) return;
    const p = room.players[socket.id];
    if (p.item && room.state === 'racing') {
      useItem(room, p);
      p.item = null;
      socket.emit('item-update', { item: null });
    }
  });

  socket.on('disconnect', () => {
    for (const code in rooms) {
      const room = rooms[code];
      if (room.players[socket.id]) {
        delete room.players[socket.id];
        if (socket.id === room.hostId) {
          delete rooms[code];
          io.to(code).emit('room-closed');
        } else {
          io.to(code).emit('update-lobby', {
            players: Object.values(room.players),
            aiFill: room.aiFill
          });
        }
      }
    }
  });
});

function startRace(room) {
  room.state = 'racing';
  room.raceResults = [];
  room.items = [];
  room.projectiles = [];

  Object.keys(room.players).forEach(id => {
    if (room.players[id].isAi) delete room.players[id];
  });

  const waypoints = Tracks.getWaypoints(room.currentTrackIdx);
  const humanKeys = Object.keys(room.players);
  if (room.aiFill) {
    const aiNeeded = Math.max(0, 8 - humanKeys.length);
    for (let i = 0; i < aiNeeded; i++) {
      const aiId = 'ai_' + Math.random().toString(36).substr(2, 6);
      const carKeys = Object.keys(CAR_STATS);
      const randomCar = carKeys[Math.floor(Math.random() * carKeys.length)];
      room.players[aiId] = {
        id: aiId,
        nickname: AI_NAMES[i % AI_NAMES.length],
        carModel: randomCar,
        isAi: true,
        x: waypoints[0].x,
        y: waypoints[0].y,
        vx: 0,
        vy: 0,
        angle: 0,
        speed: 0,
        steer: 0,
        gas: true,
        drift: false,
        driftCharge: 0,
        driftBoost: 0,
        autoGas: true,
        item: null,
        lap: 1,
        checkpoint: 0,
        distance: 0,
        finishTime: null,
        spinTimer: 0,
        invulnTimer: 0,
        wobbleTimer: 0,
        aiWaypointIdx: 1
      };
    }
  }

  const p0 = waypoints[0];
  const p1 = waypoints[1];
  const startAngle = Math.atan2(p1.y - p0.y, p1.x - p0.x);
  const perpAngle = startAngle + Math.PI / 2;

  let idx = 0;
  for (const id in room.players) {
    const p = room.players[id];
    const offset = ((idx % 2) === 0 ? 1 : -1) * 28;
    const rowBack = Math.floor(idx / 2) * 50;

    p.x = p0.x - Math.cos(startAngle) * rowBack + Math.cos(perpAngle) * offset;
    p.y = p0.y - Math.sin(startAngle) * rowBack + Math.sin(perpAngle) * offset;
    p.vx = 0;
    p.vy = 0;
    p.angle = startAngle;
    p.speed = 0;
    p.lap = 1;
    p.checkpoint = 0;
    p.distance = 0;
    p.finishTime = null;
    p.spinTimer = 0;
    p.invulnTimer = 0;
    p.wobbleTimer = 0;
    p.aiWaypointIdx = 1;
    p.item = null;
    idx++;
  }

  room.itemBoxes = [
    {x: waypoints[2].x, y: waypoints[2].y, active: true, respawn: 0},
    {x: waypoints[5].x, y: waypoints[5].y, active: true, respawn: 0},
    {x: waypoints[8].x, y: waypoints[8].y, active: true, respawn: 0},
    {x: waypoints[11].x, y: waypoints[11].y, active: true, respawn: 0},
    {x: waypoints[14].x, y: waypoints[14].y, active: true, respawn: 0}
  ];

  io.to(room.code).emit('start-race-screen', {
    track: TRACKS[room.currentTrackIdx],
    players: Object.values(room.players)
  });
}

function useItem(room, player) {
  const type = player.item;
  const expireTime = Date.now() + 15000;

  if (type === 'Oil Slick') {
    room.items.push({
      type: 'oil',
      x: player.x - Math.cos(player.angle) * 45,
      y: player.y - Math.sin(player.angle) * 45,
      r: 36,
      ownerId: player.id,
      dropTime: Date.now(),
      expiresAt: expireTime
    });
  } else if (type === 'Marbles') {
    for (let i = 0; i < 5; i++) {
      room.items.push({
        type: 'marble',
        x: player.x - Math.cos(player.angle) * 50 + (Math.random() - 0.5) * 80,
        y: player.y - Math.sin(player.angle) * 50 + (Math.random() - 0.5) * 80,
        r: 16,
        ownerId: player.id,
        dropTime: Date.now(),
        expiresAt: expireTime
      });
    }
  } else if (type === 'Spring Boot') {
    room.projectiles.push({
      type: 'boot',
      x: player.x,
      y: player.y,
      vx: Math.cos(player.angle) * 19,
      vy: Math.sin(player.angle) * 19,
      ownerId: player.id,
      r: 65,
      life: 16
    });
  } else if (type === 'Boxing Glove') {
    room.projectiles.push({
      type: 'glove',
      x: player.x,
      y: player.y,
      vx: Math.cos(player.angle) * 20,
      vy: Math.sin(player.angle) * 20,
      ownerId: player.id,
      r: 16,
      life: 45
    });
  }
}

function getTrackDistanceAndProjection(x, y, trackIdx) {
  const pts = Tracks.getWaypoints(trackIdx);
  let minDst = 999999;
  let nearestX = pts[0].x;
  let nearestY = pts[0].y;
  let tangentAngle = 0;

  for (let i = 0; i < pts.length; i++) {
    const p1 = pts[i];
    const p2 = pts[(i + 1) % pts.length];
    const proj = getSegmentProjection(x, y, p1.x, p1.y, p2.x, p2.y);
    if (proj.dst < minDst) {
      minDst = proj.dst;
      nearestX = proj.x;
      nearestY = proj.y;
      tangentAngle = Math.atan2(p2.y - p1.y, p2.x - p1.x);
    }
  }
  return { dst: minDst, nx: nearestX, ny: nearestY, tangentAngle };
}

function getSegmentProjection(x, y, x1, y1, x2, y2) {
  const A = x - x1;
  const B = y - y1;
  const C = x2 - x1;
  const D = y2 - y1;
  const dot = A * C + B * D;
  const lenSq = C * C + D * D;
  let param = -1;
  if (lenSq !== 0) param = dot / lenSq;
  let xx, yy;
  if (param < 0) { xx = x1; yy = y1; }
  else if (param > 1) { xx = x2; yy = y2; }
  else { xx = x1 + param * C; yy = y1 + param * D; }
  return { dst: Math.hypot(x - xx, y - yy), x: xx, y: yy };
}

// Anchor Moon Alien on-track for Track 3 (indices 11-14 near lander/astronaut)
function getHazardPosition(trackIdx, time) {
  const pts = Tracks.getWaypoints(trackIdx);
  if (trackIdx === 0) {
    const t = (time * 0.4) % (Math.PI * 2);
    const px = pts[3].x + Math.sin(t) * 250;
    const py = pts[3].y + Math.sin(t * 2) * 120;
    return { x: px, y: py };
  } else if (trackIdx === 1) {
    const t = (time * 0.35) % (Math.PI * 2);
    const px = pts[7].x + Math.cos(t) * 320;
    const py = pts[7].y + Math.sin(t) * 150;
    return { x: px, y: py };
  } else {
    // Track 3: Anchor Moon Alien along waypoints 11 to 14 near the astronaut/lander
    const w1 = pts[11] || pts[0];
    const w2 = pts[14] || pts[3];
    const progress = (Math.sin(time * 1.5) + 1) / 2; // 0 to 1 back and forth
    const px = w1.x + (w2.x - w1.x) * progress;
    const py = w1.y + (w2.y - w1.y) * progress;
    return { x: px, y: py };
  }
}

// 30 FPS Physics & Boundary Engine
setInterval(() => {
  const time = Date.now() * 0.003;

  for (const code in rooms) {
    const room = rooms[code];
    if (room.state !== 'racing') continue;

    for (const id in room.players) {
      const p = room.players[id];
      if (p.invulnTimer > 0) p.invulnTimer--;
    }

    // AI steering
    for (const id in room.players) {
      const p = room.players[id];
      if (p.isAi && p.spinTimer <= 0) {
        const waypoints = Tracks.getWaypoints(room.currentTrackIdx);
        const targetPt = waypoints[p.aiWaypointIdx % waypoints.length];
        
        if (Math.hypot(targetPt.x - p.x, targetPt.y - p.y) < 110) {
          p.aiWaypointIdx = (p.aiWaypointIdx + 1) % waypoints.length;
        }

        const targetAngle = Math.atan2(targetPt.y - p.y, targetPt.x - p.x);
        let diff = targetAngle - p.angle;
        while (diff < -Math.PI) diff += Math.PI * 2;
        while (diff > Math.PI) diff -= Math.PI * 2;

        p.steer = diff > 0.08 ? 1 : (diff < -0.08 ? -1 : 0);
        p.gas = true;
      }
    }

    // Physics per player
    for (const id in room.players) {
      const p = room.players[id];
      const stats = CAR_STATS[p.carModel] || CAR_STATS['Plumber Bro'];

      if (p.spinTimer > 0) {
        p.spinTimer--;
        if (p.spinTimer === 0) {
          p.invulnTimer = 75;
        }
        p.angle += 0.45;
        p.speed *= 0.88;
        p.x += p.vx;
        p.y += p.vy;

        const roadHalfWidth = 85;
        const proj = getTrackDistanceAndProjection(p.x, p.y, room.currentTrackIdx);
        if (proj.dst > roadHalfWidth + 55) {
          const maxAllowed = roadHalfWidth + 50;
          const angleToCenter = Math.atan2(proj.ny - p.y, proj.nx - p.x);
          p.x = proj.nx - Math.cos(angleToCenter) * maxAllowed;
          p.y = proj.ny - Math.sin(angleToCenter) * maxAllowed;
          const currentSpeed = Math.hypot(p.vx, p.vy);
          p.vx = Math.cos(proj.tangentAngle) * currentSpeed * 0.7;
          p.vy = Math.sin(proj.tangentAngle) * currentSpeed * 0.7;
        }
        continue;
      }

      if (p.wobbleTimer > 0) {
        p.wobbleTimer--;
        p.angle += Math.sin(p.wobbleTimer) * 0.2;
      }

      if (p.steer !== 0) {
        p.angle += p.steer * stats.handling * (Math.abs(p.speed) / stats.topSpeed + 0.4);
      }

      let targetSpeed = (p.gas || p.autoGas) ? stats.topSpeed : 0;

      if (p.isAi) {
        const waypoints = Tracks.getWaypoints(room.currentTrackIdx);
        const targetPt = waypoints[p.aiWaypointIdx % waypoints.length];
        const targetAngle = Math.atan2(targetPt.y - p.y, targetPt.x - p.x);
        let diff = targetAngle - p.angle;
        while (diff < -Math.PI) diff += Math.PI * 2;
        while (diff > Math.PI) diff -= Math.PI * 2;
        if (Math.abs(diff) > 0.45) {
          targetSpeed *= 0.55;
        }
      }

      const roadHalfWidth = 85;
      const proj = getTrackDistanceAndProjection(p.x, p.y, room.currentTrackIdx);
      const trackDist = proj.dst;

      if (trackDist <= roadHalfWidth) {
        if (room.currentTrackIdx === 0) targetSpeed *= 0.92;
        else if (room.currentTrackIdx === 1) targetSpeed *= 0.96;
        else if (room.currentTrackIdx === 2) targetSpeed *= 1.15;
      } else if (trackDist <= roadHalfWidth + 55) {
        targetSpeed *= 0.65;
      } else {
        const maxAllowed = roadHalfWidth + 50;
        const angleToCenter = Math.atan2(proj.ny - p.y, proj.nx - p.x);
        p.x = proj.nx - Math.cos(angleToCenter) * maxAllowed;
        p.y = proj.ny - Math.sin(angleToCenter) * maxAllowed;
        
        const currentSpeed = Math.hypot(p.vx, p.vy);
        p.vx = Math.cos(proj.tangentAngle) * currentSpeed * 0.8;
        p.vy = Math.sin(proj.tangentAngle) * currentSpeed * 0.8;
        p.angle = proj.tangentAngle;
        targetSpeed *= 0.4;
      }

      if (p.drift) {
        p.driftCharge = Math.min(60, p.driftCharge + 1);
      } else if (p.driftCharge > 0) {
        if (p.driftCharge > 35) p.driftBoost = 25;
        p.driftCharge = 0;
      }

      if (p.driftBoost > 0) {
        p.driftBoost--;
        targetSpeed *= 1.4;
      }

      p.speed += (targetSpeed - p.speed) * stats.accel;
      p.vx = Math.cos(p.angle) * p.speed;
      p.vy = Math.sin(p.angle) * p.speed;

      p.x += p.vx;
      p.y += p.vy;

      // Checkpoints & Laps
      const checkpoints = getCheckpoints(room.currentTrackIdx);
      const cp = checkpoints[p.checkpoint % checkpoints.length];
      const distToCp = Math.hypot(cp.x - p.x, cp.y - p.y);
      if (distToCp < cp.r) {
        p.checkpoint++;
        if (p.checkpoint % checkpoints.length === 0) {
          if (p.lap < TRACKS[room.currentTrackIdx].laps) {
            p.lap++;
          } else if (!p.finishTime) {
            p.lap = TRACKS[room.currentTrackIdx].laps;
            p.finishTime = Date.now();
            room.raceResults.push(p);
            const rank = room.raceResults.length;
            const ptsTable = [15, 12, 10, 8, 6, 5, 4, 3, 2, 1];
            room.cupScores[p.id] = (room.cupScores[p.id] || 0) + (ptsTable[rank - 1] || 1);
          }
        }
      }

      p.distance = (p.lap * checkpoints.length + p.checkpoint) * 1000 - distToCp;

      const humans = Object.values(room.players).filter(pl => !pl.isAi);
      const allHumansFinished = humans.length > 0 && humans.every(pl => pl.finishTime !== null);
      const firstHumanFinished = humans.find(pl => pl.finishTime !== null);
      const timeoutReached = firstHumanFinished && (Date.now() - firstHumanFinished.finishTime > 8000);

      if ((allHumansFinished || timeoutReached) && room.state === 'racing') {
        room.state = 'podium';
        io.to(room.code).emit('race-podium', {
          results: room.raceResults.map(r => ({ name: r.nickname, car: r.carModel, time: r.finishTime })),
          cupScores: room.cupScores,
          players: room.players,
          trackIdx: room.currentTrackIdx
        });
      }

      // Item boxes collection
      room.itemBoxes.forEach(box => {
        if (box.active && Math.hypot(box.x - p.x, box.y - p.y) < 45) {
          box.active = false;
          box.respawn = 120;
          if (!p.item && !p.isAi) {
            p.item = ITEM_TYPES[Math.floor(Math.random() * ITEM_TYPES.length)];
            io.to(p.id).emit('item-update', { item: p.item });
          }
        }
      });

      // Item drops collection
      room.items.forEach((item, idx) => {
        if (item.expiresAt && Date.now() > item.expiresAt) {
          room.items.splice(idx, 1);
          return;
        }

        if (Math.hypot(item.x - p.x, item.y - p.y) < item.r + 15) {
          const isDropper = item.ownerId === p.id;
          const age = Date.now() - (item.dropTime || 0);
          if ((!isDropper || age > 1000) && p.spinTimer <= 0 && p.invulnTimer <= 0) {
            if (item.type === 'oil') {
              p.spinTimer = 50;
              p.vx *= -0.4;
              p.vy *= -0.4;
              room.items.splice(idx, 1);
            } else if (item.type === 'marble') {
              p.speed *= 0.45;
              p.spinTimer = 35;
              p.wobbleTimer = 45;
              room.items.splice(idx, 1);
            }
          }
        }
      });
    }

    room.itemBoxes.forEach(box => {
      if (!box.active) {
        box.respawn--;
        if (box.respawn <= 0) box.active = true;
      }
    });

    room.projectiles.forEach((proj, idx) => {
      proj.x += proj.vx;
      proj.y += proj.vy;
      proj.life--;

      for (const id in room.players) {
        const p = room.players[id];
        if (p.id !== proj.ownerId && Math.hypot(p.x - proj.x, p.y - proj.y) < proj.r) {
          if (p.spinTimer <= 0 && p.invulnTimer <= 0) {
            if (proj.type === 'boot') {
              p.vx += proj.vx * 1.2;
              p.vy += proj.vy * 1.2;
              p.spinTimer = 50;
            } else {
              p.spinTimer = 45;
              p.vx += proj.vx * 0.7;
              p.vy += proj.vy * 0.7;
            }
            room.projectiles.splice(idx, 1);
            break;
          }
        }
      }

      if (proj.life <= 0 && room.projectiles[idx]) {
        room.projectiles.splice(idx, 1);
      }
    });

    // Track Hazards Physical Collision
    const hazardPos = getHazardPosition(room.currentTrackIdx, time);
    for (const id in room.players) {
      const p = room.players[id];
      if (p.spinTimer <= 0 && p.invulnTimer <= 0 && Math.hypot(hazardPos.x - p.x, hazardPos.y - p.y) < 45) {
        p.spinTimer = 50;
      }
    }

    io.to(room.code).emit('game-tick', {
      players: Object.values(room.players),
      items: room.items,
      itemBoxes: room.itemBoxes,
      projectiles: room.projectiles,
      trackIdx: room.currentTrackIdx,
      time,
      hazardPos
    });
  }
}, 1000 / 30);

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Groves-Pocket-Racers running on port ${PORT}`);
});
