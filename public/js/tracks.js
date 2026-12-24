const Tracks = {
  drawTrackBackground(ctx, trackIdx, width, height) {
    ctx.save();
    if (trackIdx === 0) {
      // Outback to Sydney: Red dirt desert transitioning into coastal blue ocean
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, '#c25e38');
      grad.addColorStop(0.7, '#d97d54');
      grad.addColorStop(1, '#1e90ff');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Sydney Opera House landmark
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.arc(width - 250, 180, 100, Math.PI, 0);
      ctx.fill();
    } else if (trackIdx === 1) {
      // Deep Sea Trench: Bioluminescent coral reefs, swaying kelp & bubbles
      const grad = ctx.createRadialGradient(width/2, height/2, 200, width/2, height/2, width);
      grad.addColorStop(0, '#0b3c5d');
      grad.addColorStop(1, '#011627');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Bubbles
      ctx.fillStyle = 'rgba(255,255,255,0.2)';
      for (let i = 0; i < 25; i++) {
        const bx = (i * 120 + Date.now() * 0.03) % width;
        const by = (i * 90 + Date.now() * 0.02) % height;
        ctx.beginPath();
        ctx.arc(bx, by, (i % 5) + 3, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Tranquility Moon Base: Lunar craters, Earth, glowing Sun, crashed UFO & astronaut
      ctx.fillStyle = '#0a0a14';
      ctx.fillRect(0, 0, width, height);

      // Craters
      ctx.fillStyle = '#181826';
      ctx.beginPath();
      ctx.arc(400, 300, 100, 0, Math.PI * 2);
      ctx.arc(1400, 200, 140, 0, Math.PI * 2);
      ctx.arc(1000, 850, 120, 0, Math.PI * 2);
      ctx.fill();

      // Earth & Sun
      ctx.fillStyle = '#1e90ff';
      ctx.beginPath();
      ctx.arc(1650, 120, 45, 0, Math.PI * 2);
      ctx.fill();
    }

    // Widescreen 1920x1080 Curvy Circuit Spline (Asphalt Road)
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 150;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(300, 850);
    ctx.bezierCurveTo(200, 400, 350, 250, 500, 350);
    ctx.bezierCurveTo(700, 450, 850, 100, 1000, 200);
    ctx.bezierCurveTo(1300, 350, 1500, 200, 1600, 350);
    ctx.bezierCurveTo(1850, 600, 1900, 900, 1750, 750);
    ctx.bezierCurveTo(1600, 600, 1400, 1000, 1400, 900);
    ctx.bezierCurveTo(1400, 800, 1100, 500, 950, 600);
    ctx.bezierCurveTo(800, 700, 400, 1000, 300, 850);
    ctx.closePath();
    ctx.stroke();

    // Colored Track Surface Core
    ctx.strokeStyle = trackIdx === 0 ? '#d4835c' : (trackIdx === 1 ? '#1d7874' : '#393e46');
    ctx.lineWidth = 126;
    ctx.stroke();

    // Rumble Strips / Kerbs & Center Dash
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 6;
    ctx.setLineDash([25, 25]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Start / Finish Checkered Line
    ctx.fillStyle = '#fff';
    ctx.fillRect(260, 780, 20, 140);
    ctx.fillStyle = '#111';
    for(let i=0; i<7; i++) {
      if(i%2===0) ctx.fillRect(260, 780 + i*20, 20, 20);
    }

    ctx.restore();
  },

  drawHazards(ctx, trackIdx, time) {
    ctx.save();
    if (trackIdx === 0) {
      // Outback: Hopping Kangaroos crossing track
      ctx.fillStyle = '#c86d51';
      const kx = 1200 + Math.sin(time * 2) * 200;
      const ky = 500;
      ctx.beginPath();
      ctx.arc(kx, ky, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText('🦘 KANGAROO', kx - 50, ky - 35);
    } else if (trackIdx === 1) {
      // Deep Sea: Sideways-scuttling Crabs
      ctx.fillStyle = '#ff4500';
      const cx = 1300 + Math.cos(time * 3) * 250;
      const cy = 650;
      ctx.fillRect(cx - 24, cp => cp, 48, 28);
      ctx.fillRect(cx - 24, cy - 14, 48, 28);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText('🦀 CRAB', cx - 30, cy - 22);
    } else {
      // Moon Base: Crashed UFO, Apollo lander, Astronaut in lawn chair eating cheese, Alien laser
      ctx.fillStyle = '#32cd32';
      const lx = 1100;
      const ly = 550 + Math.sin(time * 4) * 150;
      ctx.beginPath();
      ctx.arc(lx, ly, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#00ffcc';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText('👽 ALIEN LASER', lx - 55, ly - 30);

      // Chill astronaut in lawn chair eating cheese near crater
      ctx.fillStyle = '#ffcc00';
      ctx.fillRect(1000, 250, 30, 20); // cheese wedge
    }
    ctx.restore();
  }
};
