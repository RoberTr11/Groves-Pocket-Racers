const Sprites = {
  drawCar(ctx, carModel, color, angle, speed, isSpinning) {
    ctx.save();
    ctx.rotate(angle);

    if (isSpinning) {
      ctx.rotate(Math.random() * Math.PI * 2);
    }

    // Drop Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 32, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    if (carModel === 'Dark Father') {
      ctx.fillStyle = '#222';
      ctx.fillRect(-28, -22, 56, 10);
      ctx.fillRect(-28, 12, 56, 10);
      ctx.fillStyle = '#ff2222';
      ctx.fillRect(-18, -10, 36, 20);
    } else if (carModel === 'Doc Clock') {
      ctx.fillStyle = '#b0c4de';
      ctx.fillRect(-26, -14, 52, 28);
      ctx.fillStyle = '#333';
      ctx.fillRect(-6, -16, 12, 32);
    } else if (carModel === 'Plumber Bro') {
      ctx.fillStyle = '#e60012';
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0066cc';
      ctx.fillRect(-10, -10, 20, 20);
    } else if (carModel === 'Cap\'n Sparrowhawk') {
      ctx.fillStyle = '#8b4513';
      ctx.fillRect(-30, -16, 60, 32);
      ctx.fillStyle = '#f5deb3';
      ctx.fillRect(-12, -12, 24, 24);
    } else if (carModel === 'The Bat-Knight') {
      ctx.fillStyle = '#1a1a1a';
      ctx.beginPath();
      ctx.moveTo(-30, -18);
      ctx.lineTo(30, -24);
      ctx.lineTo(30, 24);
      ctx.lineTo(-30, 18);
      ctx.closePath();
      ctx.fill();
    } else if (carModel === 'Martian Marvin') {
      ctx.fillStyle = '#32cd32';
      ctx.beginPath();
      ctx.ellipse(0, 0, 28, 28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(135, 206, 250, 0.75)';
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
    } else if (carModel === 'Mad Maxine') {
      ctx.fillStyle = '#333';
      ctx.fillRect(-28, -16, 56, 32);
      ctx.fillStyle = '#ff8c00';
      ctx.fillRect(-12, -8, 24, 16);
      ctx.fillStyle = '#888';
      ctx.fillRect(2, -6, 10, 12);
    } else {
      // Ash Ketchup
      ctx.fillStyle = '#ffcc00';
      ctx.fillRect(-22, -14, 44, 28);
      ctx.fillStyle = '#ff0000';
      ctx.fillRect(-22, -14, 22, 28);
    }

    // Wheels
    ctx.fillStyle = '#111';
    ctx.fillRect(-16, -22, 12, 8);
    ctx.fillRect(6, -22, 12, 8);
    ctx.fillRect(-16, 14, 12, 8);
    ctx.fillRect(6, 14, 12, 8);

    ctx.restore();
  },

  drawItem(ctx, type, x, y) {
    ctx.save();
    ctx.translate(x, y);
    if (type === 'oil') {
      ctx.fillStyle = 'rgba(15, 15, 15, 0.9)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 30, 18, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === 'marble') {
      ctx.fillStyle = '#00ffff';
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === 'box') {
      ctx.fillStyle = '#ffd700';
      ctx.fillRect(-18, -18, 36, 36);
      ctx.strokeStyle = '#ff4500';
      ctx.lineWidth = 4;
      ctx.strokeRect(-18, -18, 36, 36);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('?', 0, 0);
    }
    ctx.restore();
  }
};
