const Tracks = {
  TRACK_WAYPOINTS: [
    {x: 300, y: 850}, {x: 350, y: 600}, {x: 500, y: 350}, {x: 750, y: 220},
    {x: 1000, y: 200}, {x: 1300, y: 240}, {x: 1600, y: 350}, {x: 1750, y: 550},
    {x: 1750, y: 750}, {x: 1600, y: 880}, {x: 1400, y: 900}, {x: 1180, y: 780},
    {x: 950, y: 600}, {x: 780, y: 780}, {x: 600, y: 900}, {x: 420, y: 920}
  ],

  drawTrackBackground(ctx, trackIdx, width, height) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;

    if (trackIdx === 0) {
      // Track 1: Outback to Sydney
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, '#b84a26');
      grad.addColorStop(0.55, '#e07a5f');
      grad.addColorStop(1, '#00b4d8');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Red desert mesas & spinifex
      ctx.fillStyle = '#8a3318';
      ctx.beginPath();
      ctx.arc(width * 0.18, height * 0.25, 110, 0, Math.PI * 2);
      ctx.arc(width * 0.12, height * 0.75, 130, 0, Math.PI * 2);
      ctx.fill();

      // Golden beach & ocean waves
      ctx.fillStyle = '#e9c46a';
      ctx.beginPath();
      ctx.moveTo(width * 0.55, height);
      ctx.quadraticCurveTo(width * 0.65, height * 0.4, width, height * 0.3);
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(0, 180, 216, 0.5)';
      for (let i = 0; i < 8; i++) {
        ctx.beginPath();
        ctx.arc(width * 0.75 + (i * 45), (i * 120), 120, 0, Math.PI);
        ctx.fill();
      }

      // Sydney Opera House landmark (x: 1520, y: 220)
      ctx.fillStyle = '#f8f9fa';
      ctx.beginPath();
      ctx.moveTo(1420, 280);
      ctx.quadraticCurveTo(1520, 120, 1620, 240);
      ctx.quadraticCurveTo(1550, 310, 1420, 280);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(1480, 290);
      ctx.quadraticCurveTo(1570, 140, 1680, 260);
      ctx.fill();
      ctx.fillStyle = '#dcdcdc';
      ctx.fillRect(1400, 290, 300, 18);
    } else if (trackIdx === 1) {
      // Track 2: Deep Sea Trench
      const grad = ctx.createRadialGradient(width / 2, height / 2, 250, width / 2, height / 2, width);
      grad.addColorStop(0, '#03045e');
      grad.addColorStop(0.6, '#023e8a');
      grad.addColorStop(1, '#0077b6');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Coral reefs
      ctx.fillStyle = '#ff007f';
      ctx.beginPath();
      ctx.arc(width * 0.2, height * 0.3, 110, 0, Math.PI * 2);
      ctx.arc(width * 0.85, height * 0.75, 120, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#7209b7';
      ctx.beginPath();
      ctx.arc(width * 0.25, height * 0.8, 95, 0, Math.PI * 2);
      ctx.arc(width * 0.8, height * 0.25, 105, 0, Math.PI * 2);
      ctx.fill();

      // Swaying kelp
      ctx.strokeStyle = '#38b000';
      ctx.lineWidth = 18;
      ctx.lineCap = 'round';
      for (let i = 0; i < 7; i++) {
        const kx = width * 0.15 + (i * 200);
        ctx.beginPath();
        ctx.moveTo(kx, height);
        ctx.quadraticCurveTo(kx + Math.sin(Date.now() * 0.002 + i) * 60, height / 2, kx, 60);
        ctx.stroke();
      }
    } else {
      // Track 3: Tranquility Moon Base
      ctx.fillStyle = '#0b090a';
      ctx.fillRect(0, 0, width, height);

      // Starry space sky
      ctx.fillStyle = '#fff';
      for (let i = 0; i < 60; i++) {
        ctx.fillRect((i * 137) % width, (i * 83) % (height * 0.28), 3, 3);
      }

      // Earth & Sun
      ctx.fillStyle = '#1d3557';
      ctx.beginPath();
      ctx.arc(width * 0.22, height * 0.14, 70, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffb703';
      ctx.beginPath();
      ctx.arc(width * 0.82, height * 0.12, 55, 0, Math.PI * 2);
      ctx.fill();

      // Lunar craters
      ctx.fillStyle = '#161a1d';
      ctx.beginPath();
      ctx.arc(width * 0.35, height * 0.45, 90, 0, Math.PI * 2);
      ctx.arc(width * 0.75, height * 0.35, 110, 0, Math.PI * 2);
      ctx.arc(width * 0.55, height * 0.82, 100, 0, Math.PI * 2);
      ctx.fill();
    }

    // 1. Draw Red-and-White Racing Kerbs FIRST (width: 168)
    const pts = this.TRACK_WAYPOINTS;
    ctx.strokeStyle = '#ff0000';
    ctx.lineWidth = 168;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.closePath();
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 168;
    ctx.setLineDash([25, 25]);
    ctx.stroke();
    ctx.setLineDash([]);

    // 2. Draw Dark Textured Asphalt Road ON TOP (width: 144)
    ctx.strokeStyle = '#2b303a';
    ctx.lineWidth = 144;
    ctx.stroke();

    // Center Dashed Yellow & White Line
    ctx.strokeStyle = '#ffb703';
    ctx.lineWidth = 6;
    ctx.setLineDash([30, 30]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Start / Finish Checkered Line (Perpendicular to waypoint 0 and 1)
    const p0 = pts[0], p1 = pts[1];
    const angle = Math.atan2(p1.y - p0.y, p1.x - p0.x) + Math.PI / 2;
    ctx.save();
    ctx.translate(p0.x, p0.y);
    ctx.rotate(angle);
    ctx.fillStyle = '#fff';
    ctx.fillRect(-72, -10, 144, 20);
    ctx.fillStyle = '#111';
    for (let i = -72; i < 72; i += 20) {
      if ((i / 20) % 2 === 0) ctx.fillRect(i, -10, 20, 20);
    }
    ctx.restore();

    ctx.restore();
  },

  drawHazards(ctx, trackIdx, time) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (trackIdx === 0) {
      // Kangaroos
      const kx = 1200 + Math.sin(time * 2) * 250;
      const ky = 500 + Math.abs(Math.sin(time * 4)) * -50;
      ctx.fillStyle = '#a55a36';
      ctx.beginPath();
      ctx.ellipse(kx, ky, 28, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(kx + 16, ky - 18, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(kx - 24, ky + 6, 26, 10);
      ctx.fillRect(kx + 10, ky - 36, 5, 14);
      ctx.fillRect(kx + 18, ky - 34, 5, 14);
    } else if (trackIdx === 1) {
      // Crabs
      const cx = 1300 + Math.cos(time * 3) * 300;
      const cy = 650;
      ctx.fillStyle = '#ff4500';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 30, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(cx - 42, cy - 26, 18, 14);
      ctx.fillRect(cx + 24, cy - 26, 18, 14);
    } else {
      // Moon Base: UFO, Lander, Astronaut, Alien Laser
      const ux = 800, uy = 450;
      ctx.fillStyle = '#32cd32';
      ctx.beginPath();
      ctx.ellipse(ux, uy, 45, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#87cefa';
      ctx.beginPath();
      ctx.arc(ux, uy - 8, 16, 0, Math.PI);
      ctx.fill();

      const lx = 1400, ly = 600;
      ctx.fillStyle = '#c0c0c0';
      ctx.fillRect(lx - 25, ly - 25, 50, 50);
      ctx.fillStyle = '#d4af37';
      ctx.fillRect(lx - 30, ly, 60, 18);

      const ax = 1000, ay = 250;
      ctx.fillStyle = '#f8f9fa';
      ctx.fillRect(ax - 15, ay - 12, 30, 35);
      ctx.fillStyle = '#ffcc00';
      ctx.beginPath();
      ctx.arc(ax + 20, ay, 14, 0, Math.PI * 2);
      ctx.fill();

      const alx = 1100;
      const aly = 550 + Math.sin(time * 4) * 180;
      ctx.fillStyle = '#32cd32';
      ctx.beginPath();
      ctx.arc(alx, aly, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#00ffcc';
      ctx.fillRect(alx + 25, aly - 5, 100 + Math.sin(time * 15) * 30, 10);
    }
    ctx.restore();
  }
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = Tracks;
}
