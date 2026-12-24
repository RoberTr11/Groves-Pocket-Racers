const Tracks = {
  drawTrackBackground(ctx, trackIdx, width, height) {
    ctx.save();
    if (trackIdx === 0) {
      // Outback to Sydney: Textured red desert with rocks/cacti transitioning to sandy coast & animated ocean
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, '#b84a26');
      grad.addColorStop(0.65, '#e07a5f');
      grad.addColorStop(1, '#00b4d8');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Desert rocks & spinifex tufts on left
      ctx.fillStyle = '#8a3318';
      ctx.beginPath();
      ctx.arc(200, 200, 40, 0, Math.PI*2);
      ctx.arc(150, 900, 50, 0, Math.PI*2);
      ctx.fill();

      // Sparkling ocean waves on right
      ctx.fillStyle = 'rgba(0, 180, 216, 0.4)';
      for(let i=0; i<6; i++) {
        ctx.beginPath();
        ctx.arc(1700 + (i*40), 200 + (i*150), 80, 0, Math.PI);
        ctx.fill();
      }

      // Detailed Sydney Opera House landmark sails at top right
      ctx.fillStyle = '#f8f9fa';
      ctx.beginPath();
      ctx.moveTo(1700, 250);
      ctx.quadraticCurveTo(1750, 150, 1820, 220);
      ctx.quadraticCurveTo(1770, 280, 1700, 250);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(1730, 260);
      ctx.quadraticCurveTo(1780, 170, 1850, 240);
      ctx.fill();
    } else if (trackIdx === 1) {
      // Deep Sea Trench: Ocean floor with coral clusters, swaying kelp & glass tunnel arches
      const grad = ctx.createRadialGradient(width/2, height/2, 200, width/2, height/2, width);
      grad.addColorStop(0, '#03045e');
      grad.addColorStop(0.5, '#023e8a');
      grad.addColorStop(1, '#0077b6');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Bioluminescent coral clusters
      ctx.fillStyle = '#ff007f';
      ctx.beginPath();
      ctx.arc(250, 300, 55, 0, Math.PI*2);
      ctx.arc(1650, 800, 65, 0, Math.PI*2);
      ctx.fill();

      ctx.fillStyle = '#7209b7';
      ctx.beginPath();
      ctx.arc(300, 850, 45, 0, Math.PI*2);
      ctx.arc(1500, 250, 50, 0, Math.PI*2);
      ctx.fill();

      // Swaying Green Kelp
      ctx.strokeStyle = '#38b000';
      ctx.lineWidth = 12;
      ctx.lineCap = 'round';
      for(let i=0; i<5; i++) {
        const kx = 400 + i*300;
        ctx.beginPath();
        ctx.moveTo(kx, height);
        ctx.quadraticCurveTo(kx + Math.sin(Date.now()*0.002 + i)*40, height/2, kx, 100);
        ctx.stroke();
      }
    } else {
      // Tranquility Moon Base: Detailed lunar surface, Earth, Sun flare, crashed UFO & astronaut
      ctx.fillStyle = '#0b090a';
      ctx.fillRect(0, 0, width, height);

      // Starry sky dots
      ctx.fillStyle = '#fff';
      for(let i=0; i<40; i++) {
        ctx.fillRect((i * 147) % width, (i * 89) % (height/2), 3, 3);
      }

      // Shaded Earth & Sun Flare
      ctx.fillStyle = '#1d3557';
      ctx.beginPath();
      ctx.arc(1650, 150, 60, 0, Math.PI*2);
      ctx.fill();
      ctx.fillStyle = '#457b9d';
      ctx.beginPath();
      ctx.arc(1640, 140, 55, 0, Math.PI*2);
      ctx.fill();

      // Lunar Craters
      ctx.fillStyle = '#161a1d';
      ctx.beginPath();
      ctx.arc(450, 320, 110, 0, Math.PI*2);
      ctx.arc(1450, 220, 150, 0, Math.PI*2);
      ctx.arc(1050, 880, 130, 0, Math.PI*2);
      ctx.fill();
    }

    // Widescreen 1920x1080 Curvy Circuit Spline (Asphalt Road)
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 160;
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
    ctx.lineWidth = 132;
    ctx.stroke();

    // Red-and-White Racing Kerbs / Rumble Strips
    ctx.strokeStyle = '#ff0000';
    ctx.lineWidth = 142;
    ctx.setLineDash([20, 20]);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.setLineDash([20, 20]);
    ctx.lineDashOffset = 20;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.lineDashOffset = 0;

    // Center dash line
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 6;
    ctx.setLineDash([30, 30]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Start / Finish Checkered Line
    ctx.fillStyle = '#fff';
    ctx.fillRect(260, 770, 20, 160);
    ctx.fillStyle = '#111';
    for(let i=0; i<8; i++) {
      if(i%2===0) ctx.fillRect(260, 770 + i*20, 20, 20);
    }

    ctx.restore();
  },

  drawHazards(ctx, trackIdx, time) {
    ctx.save();
    if (trackIdx === 0) {
      // Outback: Animated Hopping Kangaroos
      ctx.fillStyle = '#c86d51';
      const kx = 1200 + Math.sin(time * 2) * 220;
      const ky = 500 + Math.abs(Math.sin(time * 4)) * -40;
      ctx.beginPath();
      ctx.arc(kx, ky, 30, 0, Math.PI * 2);
      ctx.fill();
      // Tail & Ears
      ctx.fillRect(kx - 35, ky - 10, 20, 8);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 15px sans-serif';
      ctx.fillText('🦘 KANGAROO', kx - 55, ky - 45);
    } else if (trackIdx === 1) {
      // Deep Sea: Animated Scuttling Red Crabs
      ctx.fillStyle = '#ff4500';
      const cx = 1300 + Math.cos(time * 3) * 280;
      const cy = 650;
      ctx.fillRect(cx - 28, cy - 16, 56, 32);
      // Claws
      ctx.fillRect(cx - 38, cy - 22, 14, 12);
      ctx.fillRect(cx + 24, cy - 22, 14, 12);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 15px sans-serif';
      ctx.fillText('🦀 CRAB', cx - 30, cy - 30);
    } else {
      // Moon Base: Crashed green UFO, Apollo lander footprints, Astronaut in lawn chair eating cheese, Alien laser
      ctx.fillStyle = '#32cd32';
      const lx = 1100;
      const ly = 550 + Math.sin(time * 4) * 160;
      ctx.beginPath();
      ctx.arc(lx, ly, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#00ffcc';
      ctx.font = 'bold 15px sans-serif';
      ctx.fillText('👽 ALIEN LASER', lx - 60, ly - 35);

      // Chill astronaut in folding lawn chair holding yellow wedge of cheese
      ctx.fillStyle = '#f8f9fa';
      ctx.fillRect(1020, 260, 20, 25); // astronaut suit
      ctx.fillStyle = '#ffcc00';
      ctx.beginPath();
      ctx.arc(1045, 270, 10, 0, Math.PI*2); // cheese wedge
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 13px sans-serif';
      ctx.fillText('👨‍🚀 LUNAR CHILL', 990, 245);
    }
    ctx.restore();
  }
};
