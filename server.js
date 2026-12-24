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

// Game Rooms Store
const rooms = {};

const TRACKS = [
  { id: 1, name: 'Outback to Sydney', laps: 3 },
  { id: 2, name: 'Deep Sea Trench', laps: 3 },
  { id: 3, name: 'Tranquility Moon Base', laps: 3 }
];

const CAR_STATS = {
  'Dark Father': { topSpeed: 7.2, accel: 0.18, handling: 0.07, driftDecay: 0.94 },
  'Doc Clock': { topSpeed: 6.8, accel: 0.20, handling: 0.08, driftDecay: 0.95 },
  'Plumber Bro': { topSpeed: 6.5, accel: 0.22, handling: 0.09, driftDecay: 0.96 },
  'Cap\'n Sparrowhawk': { topSpeed: 7.0, accel: 0.16, handling: 0.06, driftDecay: 0.93 },
  'The Bat-Knight': { topSpeed: 7.5, accel: 0.17, handling: 0.07, driftDecay: 0.95 },
  'Martian Marvin': { topSpeed: 6.6, accel: 0.21, handling: 0.09, driftDecay: 0.96 },
  'Mad Maxine': { topSpeed: 7.4, accel: 0.19, handling: 0.06, driftDecay: 0.94 },
  'Ash Ketchup': { topSpeed: 6.7, accel: 0.23, handling: 0.09, driftDecay: 0.96 }
};

const AI_NAMES = ['Bot Stig', 'Turbo Tim', 'Nitro Ned', 'Speedy Sam', 'Flash Fran', 'Zoom Zoe', 'Racer Ray', 'Drift Dan'];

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
      state: 'lobby', // lobby, racing, podium, cup-podium
      players: {},
      aiFill: true,
      currentTrackIdx: 0,
      cupScores: {}, // socketId -> total GP points
      raceResults: [],
      items: [], // active items on track
      hazards: [], // active hazards
      itemBoxes: [],
      projectiles: []
    };
    socket.join(code);
    socket.emit('room-created', { code });
  });

  socket.on('client-join-room', ({ code, nickname, carModel }) => {
    const room = rooms[code.toUpperCase()];
    if (!room) {
      return socket.emit('join-error', 'Room not found!');
    }
    if (room.state !== 'lobby') {
      return socket.emit('join-error', 'Race already in progress!');
    }

    socket.join(room.code);
    room.players[socket.id] = {
      id: socket.id,
      nickname: nickname.substring(0, 12) || 'Racer',
      carModel: CAR_STATS[carModel] ? carModel : 'Plumber Bro',
      isAi: false,
      x: 200,
      y: 200,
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
      lap: 0,
      checkpoint: 0,
      distance: 0,
      finishTime: null,
      spinTimer: 0,
      points: 0
    };

    socket.roomCode = room.code;
    io.to(room.code).emit('update-lobby', {
      players: Object.values(room.players),
      aiFill: room.aiFill
    });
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
        // Calculate final standings
        const sorted = Object.entries(room.cupScores).sort((a, b) => b[1] - a[1]);
        io.to(room.code).emit('cup-podium-screen', {
          standings: sorted.map(([id, pts]) => ({
            name: room.players[id].nickname,
            car: room.players[id].carModel,
            points: pts
          }))
        });
      }
    }
  });

  // Player controls
  socket.on('player-input', (data) => {
    const room = rooms[socket.roomCode];
    if (!room || !room.players[socket.id]) return;
    const p = room.players[socket.id];
    p.steer = data.steer || 0; // -1, 0, 1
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
          // close room or assign new host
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
  
  // Fill AI bots if enabled up to 8
  const humanCount = Object.values(room.players.filter(p => !p.isAi)).length; // wait, filter objects
  const humanKeys = Object.keys(room.players).filter(id => !room.players[id].isAi);
  
  // Remove existing AI
  Object.keys(room.players).forEach(id => {
    if (room.players[id].isAi) delete room.players[id];
  });

  if (room.aiFill) {
    let aiNeeded = Math.max(0, 6 - humanKeys.length);
    for (let i = 0; i < aiNeeded; i++) {
      const aiId = 'ai_' + Math.random().toString(36).substr(2, 6);
      const carKeys = Object.keys(CAR_STATS);
      const randomCar = carKeys[Math.floor(Math.random() * carKeys.length)];
      room.players[aiId] = {
        id: aiId,
        nickname: AI_NAMES[i % AI_NAMES.length],
        carModel: randomCar,
        isAi: true,
        x: 200,
        y: 200,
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
        lap: 0,
        checkpoint: 0,
        distance: 0,
        finishTime: null,
        spinTimer: 0,
        points: 0
      };
    }
  }

  // Spawn positions on starting grid
  const startSpots = [
    {x: 200, y: 300}, {x: 240, y: 300},
    {x: 200, y: 340}, {x: 240, y: 340},
    {x: 200, y: 380}, {x: 240, y: 380},
    {x: 200, y: 420}, {x: 240, y: 420}
  ];

  let idx = 0;
  for (const id in room.players) {
    const p = room.players[id];
    const spot = startSpots[idx % startSpots.length];
    p.x = spot.x;
    p.y = spot.y;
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

  // Spawn item boxes
  room.itemBoxes = [
    {x: 800, y: 500, active: true, respawn: 0},
    {x: 1500, y: 1200, active: true, respawn: 0},
    {x: 2400, y: 800, active: true, respawn: 0},
    {x: 3200, y: 2200, active: true, respawn: 0},
    {x: 1800, y: 2800, active: true, respawn: 0}
  ];

  io.to(room.code).emit('start-race-screen', {
    track: TRACKS[room.currentTrackIdx],
    players: Object.values(room.players)
  });
}

// Physics Loop (30 FPS)
const CHECKPOINTS = [
  {x: 200, y: 300, r: 250},
  {x: 1200, y: 400, r: 300},
  {x: 2500, y: 600, r: 350},
  {x: 3500, y: 1800, r: 350},
  {x: 2200, y: 3000, r: 350},
  {x: 800, y: 2200, r: 300}
];

const ITEM_TYPES = ['Oil Slick', 'Marbles', 'Spring Boot', 'Boxing Glove'];

function useItem(room, player) {
  const type = player.item;
  if (type === 'Oil Slick') {
    room.items.push({ type: 'oil', x: player.x - Math.cos(player.angle)*40, y: player.y - Math.sin(player.angle)*40, r: 30 });
  } else if (type === 'Marbles') {
    for(let i=0; i<3; i++) {
      room.items.push({ type: 'marble', x: player.x + (Math.random()-0.5)*50, y: player.y + (Math.random()-0.5)*50, r: 15 });
    }
  } else if (type === 'Spring Boot') {
    // Shove nearest car
    for(const id in room.players) {
      if(id === player.id) continue;
      const other = room.players[id];
      const dist = Math.hypot(other.x - player.x, other.y - player.y);
      if(dist < 100) {
        other.vx += Math.cos(player.angle) * 15;
        other.vy += Math.sin(player.angle) * 15;
        other.spinTimer = 30;
      }
    }
  } else if (type === 'Boxing Glove') {
    room.projectiles.push({
      x: player.x,
      y: player.y,
      vx: Math.cos(player.angle) * 16,
      vy: Math.sin(player.angle) * 16,
      ownerId: player.id,
      r: 15,
      life: 60
    });
  }
}

setInterval(() => {
  for (const code in rooms) {
    const room = rooms[code];
    if (room.state !== 'racing') continue;

    // Update AI behavior
    for (const id in room.players) {
      const p = room.players[id];
      if (p.isAi && p.spinTimer <= 0) {
        // AI targets next checkpoint
        const cp = CHECKPOINTS[p.checkpoint % CHECKPOINTS.length];
        const targetAngle = Math.atan2(cp.y - p.y, cp.x - p.x);
        let diff = targetAngle - p.angle;
        while (diff < -Math.PI) diff += Math.PI * 2;
        while (diff > Math.PI) diff -= Math.PI * 2;
        p.steer = diff > 0.1 ? 1 : (diff < -0.1 ? -1 : 0);
        p.gas = true;
      }
    }

    // Physics update per player
    for (const id in room.players) {
      const p = room.players[id];
      const stats = CAR_STATS[p.carModel] || CAR_STATS['Plumber Bro'];

      if (p.spinTimer > 0) {
        p.spinTimer--;
        p.angle += 0.4;
        p.speed *= 0.9;
        p.x += p.vx;
        p.y += p.vy;
        continue;
      }

      // Steering
      if (p.steer !== 0) {
        p.angle += p.steer * stats.handling * (p.speed / stats.topSpeed + 0.5);
      }

      // Gas & Speed
      let targetSpeed = 0;
      if (p.gas || p.autoGas) {
        targetSpeed = stats.topSpeed;
      }

      // Terrain modifiers based on track
      let grip = stats.driftDecay;
      if (room.currentTrackIdx === 0) {
        // Outback dirt: reduced top speed
        targetSpeed *= 0.85;
      } else if (room.currentTrackIdx === 1) {
        // Deep Sea: slippery
        grip = 0.98;
      } else if (room.currentTrackIdx === 2) {
        // Moon: floaty / boost strips
        targetSpeed *= 1.1;
      }

      if (p.drift) {
        p.driftCharge = Math.min(60, p.driftCharge + 1);
      } else if (p.driftCharge > 0) {
        // Release drift spark boost
        if (p.driftCharge > 40) p.driftBoost = 30;
        else if (p.driftCharge > 20) p.driftBoost = 15;
        p.driftCharge = 0;
      }

      if (p.driftBoost > 0) {
        p.driftBoost--;
        targetSpeed *= 1.4;
      }

      p.speed += (targetSpeed - p.speed) * stats.accel;

      // Velocity vector
      p.vx = Math.cos(p.angle) * p.speed;
      p.vy = Math.sin(p.angle) * p.speed;

      p.x += p.vx;
      p.y += p.vy;

      // Checkpoint & Laps
      const cp = CHECKPOINTS[p.checkpoint % CHECKPOINTS.length];
      const distToCp = Math.hypot(cp.x - p.x, cp.y - p.y);
      if (distToCp < cp.r) {
        p.checkpoint++;
        p.distance += 1000;
        if (p.checkpoint % CHECKPOINTS.length === 0) {
          p.lap++;
          if (p.lap > TRACKS[room.currentTrackIdx].laps && !p.finishTime) {
            p.finishTime = Date.now();
            room.raceResults.push(p);
            
            // Assign Grand Prix points
            const rank = room.raceResults.length;
            const ptsTable = [15, 12, 10, 8, 6, 5, 4, 3, 2, 1];
            const pts = ptsTable[rank - 1] || 1;
            room.cupScores[p.id] = (room.cupScores[p.id] || 0) + pts;

            // Check if all players finished
            const activePlayers = Object.values(room.players);
            const finishedCount = activePlayer => activePlayer.finishTime !== null;
            if (activePlayers.every(finishedCount)) {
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

      // Item boxes collision
      room.itemBoxes.forEach(box => {
        if (box.active && Math.hypot(box.x - p.x, box.y - p.y) < 40) {
          box.active = false;
          box.respawn = 150;
          if (!p.item && !p.isAi) {
            p.item = ITEM_TYPES[Math.floor(Math.random() * ITEM_TYPES.length)];
            io.to(p.id).emit('item-update', { item: p.item });
          }
        }
      });

      // Item drops collision
      room.items.forEach((item, index) => {
        if (Math.hypot(item.x - p.x, item.y - p.y) < item.r + 20) {
          p.spinTimer = 45;
          p.vx *= -0.5;
          p.vy *= -0.5;
          room.items.splice(index, 1);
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

    // Update projectiles
    room.projectiles.forEach((proj, index) => {
      proj.x += proj.vx;
      proj.y += proj.vy;
      proj.life--;
      
      // Check collision with players
      for (const id in room.players) {
        const p = room.players[id];
        if (p.id !== proj.ownerId && Math.hypot(p.x - proj.x, p.y - proj.y) < 30) {
          p.spinTimer = 50;
          p.vx += proj.vx * 0.8;
          p.vy += proj.vy * 0.8;
          room.projectiles.splice(index, 1);
          break;
        }
      }

      if (proj.life <= 0 && room.projectiles[index]) {
        room.projectiles.splice(index, 1);
      }
    });

    // Broadcast Game State to Host & Clients
    io.to(room.code).emit('game-tick', {
      players: Object.values(room.players),
      items: room.items,
      itemBoxes: room.itemBoxes,
      projectiles: room.projectiles
    });
  }
}, 1000 / 30);

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Groves-Pocket-Racers server running on port ${PORT}`);
});
