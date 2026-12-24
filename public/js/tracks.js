const Tracks = {
  drawTrackBackground(ctx, trackIdx, width, height) {
    ctx.save();
    if (trackIdx === 0) {
      // Outback to Sydney: Red dirt transitioning to coastal blue
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, '#c25e38');
      grad.addColorStop(0.5, '#e07a5f');
      grad.addColorStop(1, '#1e90ff');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Sydney Opera House silhouette at top right
      ctx.fillStyle = '#rgba(255,255,255,0.2)';
      ctx.beginPath();
      ctx.arc(width - 200, 200, 100, Math.PI, 0);
      ctx.fill();
    } else if (trackIdx === 1) {
      // Deep Sea Trench: Underwater reef and glass tunnel
      const grad = ctx.createRadialGradient(width/2, height/2, 100, width/2, height/2, width);
      grad.addColorStop(0, '#0b3c5d');
      grad.addColorStop(1, '#011627');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Bubbles
      ctx.fillStyle = 'rgba(255,255,255,0.15)';
      for(let i=0; i<20; i++) {
        const bx = (i * 200 + Date.now() * 0.05) % width;
        const by = (i * 150 + Date.now() * 0.02) % height;
        ctx.beginPath();
        ctx.arc(bx, by, (i % 5) + 3, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Tranquility Moon Base: Cratered lunar circuit
      ctx.fillStyle = '#0a0a12';
      ctx.fillRect(0, 0, width, height);

      // Craters
      ctx.fillStyle = '#181824';
      ctx.beginPath();
      ctx.arc(300, 200, 80, 0, Math.PI * 2);
      ctx.arc(1200, 800, 120, 0, Math.PI * 2);
      ctx.arc(800, 2200, 100, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw Track Asphalt/Surface Spline Circuit
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 140;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(200, 300);
    ctx.lineTo(1200, 400);
    ctx.lineTo(2500, 600);
    ctx.lineTo(3500, 1800);
    ctx.lineTo(2200, 3000);
    ctx.lineTo(800, 2200);
    ctx.closePath();
    ctx.stroke();

    // Track Inner Curb / Color
    ctx.strokeStyle = trackIdx === 0 ? '#d4835c' : (trackIdx === 1 ? '#1d7874' : '#4a4e69');
    ctx.lineWidth = 120;
    ctx.stroke();

    // Center dash line
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 6;
    ctx.setLineDash([20, 20]);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.restore();
  },

  drawHazards(ctx, trackIdx) {
    ctx.save();
    const time = Date.now() * 0.002;
    if (trackIdx === 0) {
      // Hopping Kangaroos crossing track
      ctx.fillStyle = '#c86d51';
      const kx = 1500 + Math.sin(time) * 300;
      const ky = 600 + Math.cos(time) * 100;
      ctx.beginPath();
      ctx.arc(kx, ky, 25, 0, Math.PI * 2);
      ctx.fill();
    } else if (trackIdx === 1) {
      // Sideways-scuttling Crabs
      ctx.fillStyle = '#ff4500';
      const cx = 2500 + Math.sin(time * 2) * 200;
      const cy = 1800;
      ctx.fillRect(cx - 20, cy - 12, 40, 24);
    } else {
      // Alien shooting laser or Apollo lander
      ctx.fillStyle = '#00ffcc';
      ctx.beginPath();
      ctx.arc(2200 + Math.sin(time)*150, 3000, 15, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
};
