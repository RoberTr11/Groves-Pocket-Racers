const Sprites = {
  drawCar(ctx, carModel, color, angle, speed, isSpinning) {
    ctx.save();
    ctx.rotate(angle);

    if (isSpinning) {
      ctx.rotate(Math.random() * Math.PI);
    }

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 26, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    // Car body specifics based on pop-culture parody
    if (carModel === 'Dark Father') {
      // Twin-Engine Pod Racer
      ctx.fillStyle = '#222';
      ctx.fillRect(-22, -18, 44, 8);
      ctx.fillRect(-22, 10, 44, 8);
      ctx.fillStyle = color || '#ff3333';
      ctx.fillRect(-15, -8, 30, 16);
    } else if (carModel === 'Doc Clock') {
      // Gullwing DeLorean
      ctx.fillStyle = '#silver';
      ctx.fillStyle = '#b0c4de';
      ctx.fillRect(-20, -12, 40, 24);
      ctx.fillStyle = '#333';
      ctx.fillRect(-5, -14, 10, 28); // flux capacitor strip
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
      ctx.fillRect(-24, -14, 48, 28);
      ctx.fillStyle = '#f5deb3';
      ctx.fillRect(-10, -10, 20, 20);
    } else if (carModel === 'The Bat-Knight') {
      // Jet Tumbler
      ctx.fillStyle = '#1a1a1a';
      ctx.beginPath();
      ctx.moveTo(-25, -15);
      ctx.lineTo(25, -20);
      ctx.lineTo(25, 20);
      ctx.lineTo(-25, 15);
      ctx.closePath();
      ctx.fill();
    } else if (carModel === 'Martian Marvin') {
      // Retro UFO Saucer
      ctx.fillStyle = '#32cd32';
      ctx.beginPath();
      ctx.ellipse(0, 0, 24, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(135, 206, 250, 0.7)';
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
    } else if (carModel === 'Mad Maxine') {
      // Spiked V8 Interceptor
      ctx.fillStyle = '#333';
      ctx.fillRect(-22, -14, 44, 28);
      ctx.fillStyle = '#ff8c00';
      ctx.fillRect(-10, -6, 20, 12);
      // blower scoop
      ctx.fillStyle = '#888';
      ctx.fillRect(2, -4, 8, 8);
    } else {
      // Ash Ketchup (Lightning Poké-Buggy)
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
    if (type === 'oil') {
      ctx.fillStyle = 'rgba(20, 20, 20, 0.85)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 25, 15, Math.sin(Date.now()*0.01), 0, Math.PI*2);
      ctx.fill();
    } else if (type === 'marble') {
      ctx.fillStyle = '#00ffff';
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI*2);
      ctx.fill();
    } else if (type === 'box') {
      ctx.fillStyle = '#ffd700';
      ctx.fillRect(-15, -15, 30, 30);
      ctx.strokeStyle = '#ff4500';
      ctx.lineWidth = 3;
      ctx.strokeRect(-15, -15, 30, 30);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 18px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('?', 0, 0);
    }
    ctx.restore();
  }
};
