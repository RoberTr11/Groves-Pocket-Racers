const Sprites = {
  drawCar(ctx, carModel, color, angle, speed, isSpinning, driftCharge, invulnTimer) {
    ctx.save();
    if (invulnTimer > 0 && Math.floor(invulnTimer / 4) % 2 === 0) {
      ctx.globalAlpha = 0.4;
    }
    ctx.rotate(angle);

    if (isSpinning) {
      ctx.rotate(Math.random() * Math.PI * 2);
    }

    // Drop Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 28, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    // Drift Sparks
    if (driftCharge > 0) {
      ctx.fillStyle = driftCharge > 35 ? '#00ffff' : '#ffaa00';
      ctx.beginPath();
      ctx.arc(-24, -12 + Math.random() * 24, 6 + Math.random() * 4, 0, Math.PI * 2);
      ctx.fill();
    }

    if (carModel === 'Dark Father') {
      ctx.fillStyle = '#222';
      ctx.fillRect(-26, -20, 52, 8);
      ctx.fillRect(-26, 12, 52, 8);
      ctx.fillStyle = '#ff2222';
      ctx.fillRect(-16, -10, 32, 20);
      ctx.fillStyle = '#ff3300';
      ctx.fillRect(-38, -18, 12, 4);
      ctx.fillRect(-38, 14, 12, 4);
    } else if (carModel === 'Doc Clock') {
      ctx.fillStyle = '#b0c4de';
      ctx.fillRect(-24, -14, 48, 28);
      ctx.fillStyle = '#00ffff';
      ctx.fillRect(-6, -16, 12, 32);
    } else if (carModel === 'Plumber Bro') {
      ctx.fillStyle = '#e60012';
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0066cc';
      ctx.fillRect(-9, -9, 18, 18);
    } else if (carModel === 'Cap\'n Sparrowhawk') {
      ctx.fillStyle = '#8b4513';
      ctx.fillRect(-28, -16, 56, 32);
      ctx.fillStyle = '#f5deb3';
      ctx.fillRect(-12, -12, 24, 24);
    } else if (carModel === 'The Bat-Knight') {
      ctx.fillStyle = '#1a1a1a';
      ctx.beginPath();
      ctx.moveTo(-28, -18);
      ctx.lineTo(28, -22);
      ctx.lineTo(28, 22);
      ctx.lineTo(-28, 18);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#333';
      ctx.beginPath();
      ctx.moveTo(-12, -28);
      ctx.lineTo(0, -18);
      ctx.lineTo(12, -28);
      ctx.fill();
    } else if (carModel === 'Martian Marvin') {
      ctx.fillStyle = '#32cd32';
      ctx.beginPath();
      ctx.ellipse(0, 0, 26, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(135, 206, 250, 0.85)';
      ctx.beginPath();
      ctx.arc(0, 0, 11, 0, Math.PI * 2);
      ctx.fill();
    } else if (carModel === 'Mad Maxine') {
      ctx.fillStyle = '#333';
      ctx.fillRect(-26, -15, 52, 30);
      ctx.fillStyle = '#ff8c00';
      ctx.fillRect(-11, -7, 22, 14);
      ctx.fillStyle = '#ccc';
      ctx.fillRect(2, -5, 9, 10);
    } else {
      ctx.fillStyle = '#ffcc00';
      ctx.fillRect(-20, -13, 40, 26);
      ctx.fillStyle = '#ff0000';
      ctx.fillRect(-20, -13, 20, 26);
    }

    // Wheels
    ctx.fillStyle = '#111';
    ctx.fillRect(-15, -20, 11, 7);
    ctx.fillRect(4, -20, 11, 7);
    ctx.fillRect(-15, 13, 11, 7);
    ctx.fillRect(4, 13, 11, 7);

    ctx.restore();
  },

  drawItem(ctx, type, x, y) {
    ctx.save();
    ctx.translate(x, y);
    if (type === 'oil') {
      ctx.fillStyle = 'rgba(10, 10, 10, 0.9)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 36, 22, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === 'marble') {
      const colors = ['#00ffff', '#ff00ff', '#ffff00', '#00ff00', '#ff4500'];
      for (let i = -12; i <= 12; i += 6) {
        ctx.fillStyle = colors[Math.abs(i) % colors.length];
        ctx.beginPath();
        ctx.arc(i, Math.sin(i * 0.5) * 4, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#111';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    } else if (type === 'boot') {
      ctx.fillStyle = '#8b4513';
      ctx.beginPath();
      ctx.moveTo(-16, -10);
      ctx.lineTo(12, -10);
      ctx.lineTo(24, 10);
      ctx.lineTo(-20, 10);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#d4af37';
      ctx.fillRect(-10, 4, 28, 8);
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-25, 0);
      ctx.lineTo(-35, 0);
      ctx.stroke();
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

if (typeof module !== 'undefined' && module.exports) {
  module.exports = Sprites;
}
