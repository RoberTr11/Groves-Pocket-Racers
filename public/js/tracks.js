const Tracks = {
  drawTrackBackground(ctx, trackIdx, width, height) {
    ctx.save();
    if (trackIdx === 0) {
      // Outback to Sydney
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, '#c25e38');
      grad.addColorStop(0.6, '#d97d54');
      grad.addColorStop(1, '#1e90ff');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Sydney Opera House silhouette
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.arc(3500, 500, 150, Math.PI, 0);
      ctx.fill();
    } else if (trackIdx === 1) {
      // Deep Sea Trench
      const grad = ctx.createRadialGradient(2000, 1700, 200, 2000, 1700, 3000);
      grad.addColorStop(0, '#0b3c5d');
      grad.addColorStop(1, '#011627');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Bubbles
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      for (let i = 0; i < 30; i++) {
        const bx = (i * 300 + Date.now() * 0.04) % 4000;
        const by = (i * 200 + Date.now() * 0.02) % 3400;
        ctx.beginPath();
        ctx.arc(bx, by, (i % 6) + 4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Tranquility Moon Base
      ctx.fillStyle = '#0a0a14';
      ctx.fillRect(0, 0, width, height);

      // Craters
      ctx.fillStyle = '#181826';
      ctx.beginPath();
      ctx.arc(1000, 1000, 150, 0, Math.PI * 2);
      ctx.arc(3000, 800, 200, 0, Math.PI * 2);
      ctx.arc(2000, 2500, 180, 0, Math.PI * 2);
      ctx.fill();

      // Earth & Sun glint
      ctx.fillStyle = '#1e90ff';
      ctx.beginPath();
      ctx.arc(3500, 400, 60, 0, Math.PI * 2);
      ctx.fill();
    }

    // Main Asphalt Circuit Spline (4000 x 3400 world space)
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 180;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(600, 1700);
    ctx.lineTo(1200, 800);
    ctx.lineTo(2400, 600);
    ctx.lineTo(3400, 1200);
    ctx.lineTo(3400, 2400);
    ctx.lineTo(2400, 2800);
    ctx.lineTo(1200, 2600);
    ctx.closePath();
    ctx.stroke();

    // Colored Track Surface
    ctx.strokeStyle = trackIdx === 0 ? '#d4835c' : (trackIdx === 1 ? '#1d7874' : '#393e46');
    ctx.lineWidth = 150;
    ctx.stroke();

    // Center dashed line
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 8;
    ctx.setLineDash([30, 30]);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.restore();
  },

  drawHazards(ctx, trackIdx, time) {
    ctx.save();
    if (trackIdx === 0) {
      // Hopping Kangaroos crossing track
      ctx.fillStyle = '#c86d51';
      const kx = 2200 + Math.sin(time * 2) * 400;
      const ky = 1500;
      ctx.beginPath();
      ctx.arc(kx, ky, 35, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText('🦘 KANGAROO HAZARD', kx - 80, ky - 45);
    } else if (trackIdx === 1) {
      // Sideways-scuttling Crabs
      ctx.fillStyle = '#ff4500';
      const cx = 2000 + Math.cos(time * 3) * 500;
      const cy = 1800;
      ctx.fillRect(cx - 30, cy - 20, 60, 40);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText('🦀 CRAB HAZARD', cx - 50, cy - 30);
    } else {
      // Moon Base: Crashed UFO, Apollo lander, Astronaut eating cheese, Alien laser
      ctx.fillStyle = '#32cd32';
      const lx = 2500;
      const ly = 1600 + Math.sin(time * 4) * 300;
      ctx.beginPath();
      ctx.arc(lx, ly, 25, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff0000';
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText('👽 ALIEN LASER', lx - 60, ly - 35);
    }
    ctx.restore();
  }
};
