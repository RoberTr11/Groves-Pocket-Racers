const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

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
  'Dark Father': { topSpeed: 8.5, accel: 0.18, handling: 0.08, driftDecay: 0.94 },
  'Doc Clock': { topSpeed: 8.0, accel: 0.20, handling: 0.09, driftDecay: 0.95 },
  'Plumber Bro': { topSpeed: 7.8, accel: 0.22, handling: 0.10, driftDecay: 0.96 },
  'Cap\'n Sparrowhawk': { topSpeed: 8.2, accel: 0.16, handling: 0.07, driftDecay: 0.93 },
  'The Bat-Knight': { topSpeed: 9.0, accel: 0.17, handling: 0.08, driftDecay: 0.95 },
  'Martian Marvin': { topSpeed: 7.9, accel: 0.21, handling: 0.10, driftDecay: 0.96 },
  'Mad Maxine': { topSpeed: 8.8, accel: 0.19, handling: 0.07, driftDecay: 0.94 },
  'Ash Ketchup': { topSpeed: 8.0, accel: 0.23, handling: 0.10, driftDecay: 0.96 }
};

const AI_NAMES = ['Bot Stig', 'Turbo Tim', 'Nitro Ned', 'Speedy Sam', 'Flash Fran', 'Zoom Zoe', 'Racer Ray', 'Drift Dan'];

// Full track spline check-points in 4000x3400 coordinate space
const CHECKPOINTS = [
  { x: 600, y: 1700, r: 350 },
  { x: 1200, y: 800, r: 350 },
  { x: 2400, y: 600, r: 400 },
  { x: 3400, y: 1200, r: 400 },
  { x: 3400, y: 2400, r: 400 },
  { x: 2400, y: 2800, r: 400 },
  { x: 1200, y: 2600, r: 400 }
];

const ITEM_TYPES = ['Oil Slick', 'Marbles', 'Spring Boot', 'Boxing Glove'];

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
      projectiles: [],
      hazards: []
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
    room.players[socket.id] = {
      id: socket.id,
      nickname: (nickname || 'Racer').substring(0, 12),
      carModel: CAR_STATS[carModel] ? carModel : 'Plumber Bro',
      isAi: false,
      x: 600 + Math.random() * 100,
      y: 1700 + Math.random() * 100,
      vx: 0,
      vy: 0,
      angle: 0,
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
      spinTimer: 0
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
      io.to(socket.id).emit('item-update', { item: null });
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

  // Remove existing AI
  Object.keys(room.players).forEach(id => {
    if (room.players[id].isAi) delete room.players[id];
  });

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
        x: 600,
        y: 1700 + i * 50,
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
        spinTimer: 0
      };
    }
  }

  // Grid start positions
  let idx = 0;
  for (const id in room.players) {
    const p = room.players[id];
    p.x = 500 + (idx % 2) * 80;
    p.y = 1500 + Math.floor(idx / 2) * 70;
    p.vx = 0;
    p.vy = 0;
    p.angle = 0;
    p.speed = 0;
    p.lap = 1;
    p.checkpoint = 0;
    p.distance = 0;
    p.finishTime = null;
    p.spinTimer = 0;
    p.item = null;
    idx++;
  }

  room.itemBoxes = [
    {x: 1200, y: 800, active: true, respawn: 0},
    {x: 2400, y: 600, active: true, respawn: 0},
    {x: 3400, y: 1800, active: true, respawn: 0},
    {x: 2400, y: 2800, active: true, respawn: 0},
    {x: 1200, y: 2600, active: true, respawn: 0}
  ];

  io.to(room.code).emit('start-race-screen', {
    track: TRACKS[room.currentTrackIdx],
    players: Object.values(room.players)
  });
}

function useItem(room, player) {
  const type = player.item;
  if (type === 'Oil Slick') {
    room.items.push({ type: 'oil', x: player.x - Math.cos(player.angle)*50, y: player.y - Math.sin(player.angle)*50, r: 35 });
  } else if (type === 'Marbles') {
    for(let i=0; i<3; i++) {
      room.items.push({ type: 'marble', x: player.x + (Math.random()-0.5)*80, y: player.y + (Math.random()-0.5)*80, r: 18 });
    }
  } else if (type === 'Spring Boot') {
    for(const id in room.players) {
      if(id === player.id) continue;
      const other = room.players[id];
      if(Math.hypot(other.x - player.x, other.y - player.y) < 120) {
        other.vx += Math.cos(player.angle) * 18;
        other.vy += Math.sin(player.angle) * 18;
        other.spinTimer = 40;
      }
    }
  } else if (type === 'Boxing Glove') {
    room.projectiles.push({
      x: player.x,
      y: player.y,
      vx: Math.cos(player.angle) * 20,
      vy: Math.sin(player.angle) * 20,
      ownerId: player.id,
      r: 16,
      life: 60
    });
  }
}

// 30 FPS Physics & Hazard Engine
setInterval(() => {
  const time = Date.now() * 0.003;

  for (const code in rooms) {
    const room = rooms[code];
    if (room.state !== 'racing') continue;

    // AI steering
    for (const id in room.players) {
      const p = room.players[id];
      if (p.isAi && p.spinTimer <= 0) {
        const cp = CHECKPOINTS[p.checkpoint % CHECKPOINTS.length];
        const targetAngle = Math.atan2(cp.y - p.y, cp.x - p.x);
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
        p.angle += 0.45;
        p.speed *= 0.88;
        p.x += p.vx;
        p.y += p.vy;
        continue;
      }

      if (p.steer !== 0) {
        p.angle += p.steer * stats.handling * (Math.abs(p.speed) / stats.topSpeed + 0.4);
      }

      let targetSpeed = (p.gas || p.autoGas) ? stats.topSpeed : 0;

      // Track surfaces
      if (room.currentTrackIdx === 0) targetSpeed *= 0.9;
      else if (room.currentTrackIdx === 1) targetSpeed *= 0.95;
      else if (room.currentTrackIdx === 2) targetSpeed *= 1.15; // Moon boost

      if (p.drift) {
        p.driftCharge = Math.min(60, p.driftCharge + 1);
      } else if (p.driftCharge > 0) {
        if (p.driftCharge > 35) p.driftBoost = 25;
        p.driftCharge = 0;
      }

      if (p.driftBoost > 0) {
        p.driftBoost--;
        targetSpeed *= 1.45;
      }

      p.speed += (targetSpeed - p.speed) * stats.accel;
      p.vx = Math.cos(p.angle) * p.speed;
      p.vy = Math.sin(p.angle) * p.speed;

      p.x += p.vx;
      p.y += p.vy;

      // Checkpoints & Smooth Distance
      const cp = CHECKPOINTS[p.checkpoint % CHECKPOINTS.length];
      const distToCp = Math.hypot(cp.x - p.x, cp.y - p.y);
      if (distToCp < cp.r) {
        p.checkpoint++;
        if (p.checkpoint % CHECKPOINTS.length === 0) {
          p.lap++;
          if (p.lap > TRACKS[room.currentTrackIdx].laps && !p.finishTime) {
            p.finishTime = Date.now();
            room.raceResults.push(p);
            const rank = room.raceResults.length;
            const ptsTable = [15, 12, 10, 8, 6, 5, 4, 3, 2, 1];
            room.cupScores[p.id] = (room.cupScores[p.id] || 0) + (ptsTable[rank - 1] || 1);

            if (Object.values(room.players).every(pl => pl.finishTime !== null)) {
              room.state = 'podium';
              io.to(room.code).emit('race-podium', {
                results: room.raceResults.map(r => ({ name: r.nickname, car: r.carModel, time: r.finishTime })),
                cupScores: room.cupScores,
                players: room.players,
                trackIdx: room.currentTrackIdx
              });
            }
          }
        }
      }

      // Continuous distance calculation for smooth leaderboard ranking
      p.distance = (p.lap * CHECKPOINTS.length + p.checkpoint) * 1000 - distToCp;

      // Item box collection
      room.itemBoxes.forEach(box => {
        if (box.active && Math.hypot(box.x - p.x, box.y - p.y) < 50) {
          box.active = false;
          box.respawn = 120;
          if (!p.item && !p.isAi) {
            p.item = ITEM_TYPES[Math.floor(Math.random() * ITEM_TYPES.length)];
            io.to(p.id).emit('item-update', { item: p.item });
          }
        }
      });

      // Item drops collection / collision
      room.items.forEach((item, idx) => {
        if (Math.hypot(item.x - p.x, item.y - p.y) < item.r + 20) {
          p.spinTimer = 50;
          p.vx *= -0.4;
          p.vy *= -0.4;
          room.items.splice(idx, 1);
        }
      });
    }

    // Respawn item boxes
    room.itemBoxes.forEach(box => {
      if (!box.active) {
        box.respawn--;
        if (box.respawn <= 0) box.active = true;
      }
    });

    // Projectiles update
    room.projectiles.forEach((proj, idx) => {
      proj.x += proj.vx;
      proj.y += proj.vy;
      proj.life--;

      for (const id in room.players) {
        const p = room.players[id];
        if (p.id !== proj.ownerId && Math.hypot(p.x - proj.x, p.y - proj.y) < 35) {
          p.spinTimer = 50;
          p.vx += proj.vx * 0.7;
          p.vy += proj.vy * 0.7;
          room.projectiles.splice(idx, 1);
          break;
        }
      }

      if (proj.life <= 0 && room.projectiles[idx]) {
        room.projectiles.splice(idx, 1);
      }
    });

    // Track Hazards collision
    for (const id in room.players) {
      const p = room.players[id];
      if (room.currentTrackIdx === 0) {
        // Kangaroo hazard
        const kx = 2200 + Math.sin(time * 2) * 400;
        const ky = 1500;
        if (Math.hypot(kx - p.x, ky - p.y) < 45) {
          p.spinTimer = 60;
        }
      } else if (room.currentTrackIdx === 1) {
        // Crab hazard
        const cx = 2000 + Math.cos(time * 3) * 500;
        const cy = 1800;
        if (Math.hypot(cx - p.x, cy - p.y) < 45) {
          p.spinTimer = 60;
        }
      } else if (room.currentTrackIdx === 2) {
        // Alien Laser hazard
        const lx = 2500;
        const ly = 1600 + Math.sin(time * 4) * 300;
        if (Math.hypot(lx - p.x, ly - p.y) < 40) {
          p.spinTimer = 60;
        }
      }
    }

    io.to(room.code).emit('game-tick', {
      players: Object.values(room.players),
      items: room.items,
      itemBoxes: room.itemBoxes,
      projectiles: room.projectiles,
      trackIdx: room.currentTrackIdx,
      time
    });
  }
}, 1000 / 30);

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Groves-Pocket-Racers running on port ${PORT}`);
});
