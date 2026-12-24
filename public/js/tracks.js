const Tracks = {
  drawTrackBackground(ctx, trackIdx, width, height) {
    ctx.save();
    if (trackIdx === 0) {
      // Track 1: Outback to Sydney
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, '#b84a26');
      grad.addColorStop(0.65, '#e07a5f');
      grad.addColorStop(1, '#00b4d8');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Red desert mesas & spinifex tufts on left
      ctx.fillStyle = '#8a3318';
      ctx.beginPath();
      ctx.arc(220, 250, 60, 0, Math.PI*2);
      ctx.arc(150, 950, 70, 0, Math.PI*2);
      ctx.fill();

      // Sparkling ocean waves on right
      ctx.fillStyle = 'rgba(0, 180, 216, 0.45)';
      for(let i=0; i<8; i++) {
        ctx.beginPath();
        ctx.arc(1650 + (i*35), 150 + (i*140), 90, 0, Math.PI);
        ctx.fill();
      }

      // Detailed Sydney Opera House Landmark Vector Art
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(1650, 280);
      ctx.quadraticCurveTo(1720, 140, 1820, 240);
      ctx.quadraticCurveTo(1750, 310, 1650, 280);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(1700, 290);
      ctx.quadraticCurveTo(1770, 160, 1870, 260);
      ctx.fill();
      ctx.fillStyle = '#dcdcdc';
      ctx.fillRect(1630, 290, 260, 15); // harbour podium
    } else if (trackIdx === 1) {
      // Track 2: Deep Sea Trench
      const grad = ctx.createRadialGradient(width/2, height/2, 200, width/2, height/2, width);
      grad.addColorStop(0, '#03045e');
      grad.addColorStop(0.5, '#023e8a');
      grad.addColorStop(1, '#0077b6');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Vibrant Coral Reef Clusters (Pink, Orange, Purple)
      ctx.fillStyle = '#ff007f';
      ctx.beginPath();
      ctx.arc(250, 300, 70, 0, Math.PI*2);
      ctx.arc(1650, 800, 80, 0, Math.PI*2);
      ctx.fill();

      ctx.fillStyle = '#ff70a6';
      ctx.beginPath();
      ctx.arc(320, 850, 55, 0, Math.PI*2);
      ctx.arc(1500, 250, 60, 0, Math.PI*2);
      ctx.fill();

      // Swaying Green Kelp Strands
      ctx.strokeStyle = '#38b000';
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      for(let i=0; i<6; i++) {
        const kx = 350 + i*280;
        ctx.beginPath();
        ctx.moveTo(kx, height);
        ctx.quadraticCurveTo(kx + Math.sin(Date.now()*0.002 + i)*50, height/2, kx, 80);
        ctx.stroke();
      }
    } else {
      // Track 3: Tranquility Moon Base
      ctx.fillStyle = '#0b090a';
      ctx.fillRect(0, 0, width, height);

      // Starry space sky
      ctx.fillStyle = '#fff';
      for(let i=0; i<50; i++) {
        ctx.fillRect((i * 137) % width, (i * 97) % (height/2), 3, 3);
      }

      // Shaded Earth & Sun Flare
      ctx.fillStyle = '#1d3557';
      ctx.beginPath();
      ctx.arc(1650, 150, 70, 0, Math.PI*2);
      ctx.fill();
      ctx.fillStyle = '#457b9d';
      ctx.beginPath();
      ctx.arc(1635, 135, 62, 0, Math.PI*2);
      ctx.fill();

      // Detailed Lunar Craters
      ctx.fillStyle = '#161a1d';
      ctx.beginPath();
      ctx.arc(450, 320, 120, 0, Math.PI*2);
      ctx.arc(1450, 220, 160, 0, Math.PI*2);
      ctx.arc(1050, 880, 140, 0, Math.PI*2);
      ctx.fill();
    }

    // Dark Textured Asphalt Road (#2b303a)
    ctx.strokeStyle = '#2b303a';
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

    // Alternating Red-and-White Racing Kerbs / Rumble Strips
    ctx.strokeStyle = '#ff0000';
    ctx.lineWidth = 142;
    ctx.setLineDash([22, 22]);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.setLineDash([22, 22]);
    ctx.lineDashOffset = 22;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.lineDashOffset = 0;

    // Dashed Yellow & White Center Lines
    ctx.strokeStyle = '#ffb703';
    ctx.lineWidth = 6;
    ctx.setLineDash([30, 30]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Bold Black-and-White Checkered Start/Finish Line
    ctx.fillStyle = '#fff';
    ctx.fillRect(260, 770, 22, 160);
    ctx.fillStyle = '#111';
    for(let i=0; i<8; i++) {
      if(i%2===0) ctx.fillRect(260, 770 + i*20, 22, 20);
    }

    ctx.restore();
  },

  drawHazards(ctx, trackIdx, time) {
    ctx.save();
    if (trackIdx === 0) {
      // Track 1 Hazard: Detailed Animated Brown Hopping Kangaroos
      const kx = 1200 + Math.sin(time * 2) * 220;
      const ky = 500 + Math.abs(Math.sin(time * 4)) * -45;
      ctx.fillStyle = '#a55a36';
      ctx.beginPath();
      ctx.ellipse(kx, ky, 22, 16, 0, 0, Math.PI*2); // body
      ctx.fill();
      ctx.beginPath();
      ctx.arc(kx + 12, ky - 14, 12, 0, Math.PI*2); // head
      ctx.fill();
      ctx.fillRect(kx - 18, ky + 4, 20, 8); // tail
    } else if (trackIdx === 1) {
      // Track 2 Hazard: Detailed Animated Red Scuttling Crabs
      const cx = 1300 + Math.cos(time * 3) * 280;
      const cy = 650;
      ctx.fillStyle = '#ff4500';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 24, 16, 0, 0, Math.PI*2); // shell
      ctx.fill();
      ctx.fillRect(cx - 32, cy - 10, 14, 8); // left claw
      ctx.fillRect(cx + 18, cy - 10, 14, 8); // right claw
    } else {
      // Track 3 Hazards: UFO, Apollo Lander with Footprints, Astronaut in lawn chair eating cheese, Alien laser
      // Crashed Green UFO
      ctx.fillStyle = '#32cd32';
      const ux = 800, uy = 450;
      ctx.beginPath();
      ctx.ellipse(ux, uy, 35, 16, 0, 0, Math.PI*2);
      ctx.fill();
      ctx.fillStyle = '#87cefa';
      ctx.beginPath();
      ctx.arc(ux, uy - 6, 12, 0, Math.PI);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,100,0,0.6)'; // smoke/fire
      ctx.beginPath();
      ctx.arc(ux - 25, uy + 5, 12, 0, Math.PI*2);
      ctx.fill();

      // Apollo Lunar Lander & Footprints
      ctx.fillStyle = '#c0c0c0';
      const lx = 1400, ly = 600;
      ctx.fillRect(lx - 20, ly - 20, 40, 40); // lander base
      ctx.fillStyle = '#d4af37';
      ctx.fillRect(lx - 24, ly, 48, 14); // gold foil stage
      // Boot footprints trail
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      for(let f=0; f<5; f++) {
        ctx.fillRect(lx - 60 - (f*18), ly + 40 + (f*12), 10, 6);
      }

      // Chill Astronaut in folding lawn chair eating cheese wedge
      ctx.fillStyle = '#ffffff';
      const ax = 1000, ay = 250;
      ctx.fillRect(ax - 12, ay - 10, 24, 28); // astronaut suit
      ctx.fillStyle = '#ffcc00';
      ctx.beginPath();
      ctx.arc(ax + 15, ay, 10, 0, Math.PI*2); // yellow cheese wedge
      ctx.fill();

      // Green Alien Firing Laser Bolt
      const alx = 1100;
      const aly = 550 + Math.sin(time * 4) * 160;
      ctx.fillStyle = '#32cd32';
      ctx.beginPath();
      ctx.arc(alx, aly, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#00ffcc';
      ctx.fillRect(alx + 20, aly - 4, 80 + Math.sin(time*15)*20, 8); // glowing laser beam
    }
    ctx.restore();
  }
};
