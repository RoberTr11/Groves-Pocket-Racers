const Sprites = {
  drawCar(ctx, carModel, color, angle, speed, isSpinning, driftCharge) {
    ctx.save();
    ctx.rotate(angle);

    if (isSpinning) {
      ctx.rotate(Math.random() * Math.PI * 2);
    }

    // Drop Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 26, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    // Drift Sparks
    if (driftCharge > 0) {
      ctx.fillStyle = driftCharge > 35 ? '#00ffff' : '#ffaa00';
      ctx.beginPath();
      ctx.arc(-22, -12 + Math.random() * 24, 6 + Math.random() * 4, 0, Math.PI * 2);
      ctx.fill();
    }

    if (carModel === 'Dark Father') {
      // Twin-Engine Pod Racer
      ctx.fillStyle = '#222';
      ctx.fillRect(-24, -18, 48, 8);
      ctx.fillRect(-24, 10, 48, 8);
      ctx.fillStyle = '#ff2222';
      ctx.fillRect(-14, -8, 28, 16);
      // Engine Glow Beams
      ctx.fillStyle = '#ff3300';
      ctx.fillRect(-34, -16, 10, 4);
      ctx.fillRect(-34, 12, 10, 4);
    } else if (carModel === 'Doc Clock') {
      // Gullwing DeLorean
      ctx.fillStyle = '#b0c4de';
      ctx.fillRect(-22, -12, 44, 24);
      ctx.fillStyle = '#00ffff';
      ctx.fillRect(-6, -14, 12, 28); // flux capacitor glow
    } else if (carModel === 'Plumber Bro') {
      // Red Pipe Kart
      ctx.fillStyle = '#e60012';
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0066cc';
      ctx.fillRect(-8, -8, 16, 16);
    } else if (carModel === 'Cap\'n Sparrowhawk') {
      // Wheeled Pirate Galleon
      ctx.fillStyle = '#8b4513';
      ctx.fillRect(-26, -14, 52, 28);
      ctx.fillStyle = '#f5deb3';
      ctx.fillRect(-10, -10, 20, 20);
    } else if (carModel === 'The Bat-Knight') {
      // Jet Tumbler with bat-wings
      ctx.fillStyle = '#1a1a1a';
      ctx.beginPath();
      ctx.moveTo(-25, -16);
      ctx.lineTo(25, -20);
      ctx.lineTo(25, 20);
      ctx.lineTo(-25, 16);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#333';
      ctx.beginPath();
      ctx.moveTo(-10, -25);
      ctx.lineTo(0, -15);
      ctx.lineTo(10, -25);
      ctx.fill();
    } else if (carModel === 'Martian Marvin') {
      // Retro UFO Saucer
      ctx.fillStyle = '#32cd32';
      ctx.beginPath();
      ctx.ellipse(0, 0, 24, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(135, 206, 250, 0.8)';
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
    } else if (carModel === 'Mad Maxine') {
      // Spiked V8 Interceptor
      ctx.fillStyle = '#333';
      ctx.fillRect(-24, -14, 48, 28);
      ctx.fillStyle = '#ff8c00';
      ctx.fillRect(-10, -6, 20, 12);
      ctx.fillStyle = '#aaa';
      ctx.fillRect(2, -4, 8, 8); // supercharger blower
    } else {
      // Ash Ketchup (Poké-Buggy)
      ctx.fillStyle = '#ffcc00';
      ctx.fillRect(-18, -12, 36, 24);
      ctx.fillStyle = '#ff0000';
      ctx.fillRect(-18, -12, 18, 24);
    }

    // Wheels
    ctx.fillStyle = '#111';
    ctx.fillRect(-14, -18, 10, 6);
    ctx.fillRect(4, -18, 10, 6);
    ctx.fillRect(-14, 12, 10, 6);
    ctx.fillRect(4, 12, 10, 6);

    ctx.restore();
  },

  drawItem(ctx, type, x, y) {
    ctx.save();
    ctx.translate(x, y);
    if (type === 'Oil Slick') {
      ctx.fillStyle = 'rgba(15, 15, 15, 0.85)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 24, 14, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === 'Marbles') {
      ctx.fillStyle = '#00ffff';
      for (let i = -8; i <= 8; i += 8) {
        ctx.beginPath();
        ctx.arc(i, Math.sin(i)*4, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (type === 'box') {
      ctx.fillStyle = '#ffd700';
      ctx.fillRect(-16, -16, 32, 32);
      ctx.strokeStyle = '#ff4500';
      ctx.lineWidth = 3;
      ctx.strokeRect(-16, -16, 32, 32);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 18px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('?', 0, 0);
    }
    ctx.restore();
  }
};
