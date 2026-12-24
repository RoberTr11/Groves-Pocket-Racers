const Tracks = {
  drawTrackBackground(ctx, trackIdx, width, height) {
    ctx.save();
    if (trackIdx === 0) {
      // Track 1: Outback to Sydney
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, '#b84a26');
      grad.addColorStop(0.55, '#e07a5f');
      grad.addColorStop(1, '#00b4d8');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Left 55%: Terracotta red desert with layered Uluru sandstone mesas & boulders
      ctx.fillStyle = '#8a3318';
      ctx.beginPath();
      ctx.arc(width * 0.18, height * 0.25, 110, 0, Math.PI * 2);
      ctx.arc(width * 0.12, height * 0.75, 130, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#a54021';
      ctx.beginPath();
      ctx.ellipse(width * 0.25, height * 0.5, 180, 90, 0, 0, Math.PI * 2);
      ctx.fill();

      // Right 45%: Golden sandy beach curve meeting animated blue ocean waves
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

      // Large 220px-wide Sydney Opera House Landmark (x: 0.78*W, y: 0.22*H)
      ctx.fillStyle = '#f8f9fa';
      ctx.beginPath();
      ctx.moveTo(width * 0.72, height * 0.28);
      ctx.quadraticCurveTo(width * 0.78, height * 0.08, width * 0.88, height * 0.20);
      ctx.quadraticCurveTo(width * 0.81, height * 0.32, width * 0.72, height * 0.28);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(width * 0.76, height * 0.30);
      ctx.quadraticCurveTo(width * 0.83, height * 0.12, width * 0.94, height * 0.22);
      ctx.fill();
      ctx.fillStyle = '#dcdcdc';
      ctx.fillRect(width * 0.70, height * 0.28, width * 0.24, 18);
    } else if (trackIdx === 1) {
      // Track 2: Deep Sea Trench
      const grad = ctx.createRadialGradient(width / 2, height / 2, 250, width / 2, height / 2, width);
      grad.addColorStop(0, '#03045e');
      grad.addColorStop(0.6, '#023e8a');
      grad.addColorStop(1, '#0077b6');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Sandy Ocean Floor Ridges
      ctx.fillStyle = '#1b4965';
      ctx.beginPath();
      ctx.ellipse(width * 0.3, height * 0.85, 450, 120, 0, 0, Math.PI * 2);
      ctx.ellipse(width * 0.8, height * 0.2, 500, 150, 0, 0, Math.PI * 2);
      ctx.fill();

      // Clusters of bright pink brain coral, orange staghorn coral, purple sea fans (80px-130px)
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

      // Swaying Green Kelp Ribbons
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

      // Starry space sky (y < 0.28*H)
      ctx.fillStyle = '#fff';
      for (let i = 0; i < 60; i++) {
        ctx.fillRect((i * 137) % width, (i * 83) % (height * 0.28), 3, 3);
      }

      // 140px Shaded Blue-and-Green Earth (x: 0.22*W, y: 0.14*H)
      ctx.fillStyle = '#1d3557';
      ctx.beginPath();
      ctx.arc(width * 0.22, height * 0.14, 70, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#457b9d';
      ctx.beginPath();
      ctx.arc(width * 0.21, height * 0.13, 62, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2a9d8f'; // continents
      ctx.beginPath();
      ctx.ellipse(width * 0.23, height * 0.15, 30, 18, 0, 0, Math.PI * 2);
      ctx.fill();

      // Bright Golden Sun with Radiating Lens-Flare Beams (x: 0.82*W, y: 0.12*H)
      ctx.fillStyle = '#ffb703';
      ctx.beginPath();
      ctx.arc(width * 0.82, height * 0.12, 55, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 183, 3, 0.4)';
      ctx.lineWidth = 4;
      for (let a = 0; a < Math.PI * 2; a += Math.PI / 4) {
        ctx.beginPath();
        ctx.moveTo(width * 0.82, height * 0.12);
        ctx.lineTo(width * 0.82 + Math.cos(a) * 120, height * 0.12 + Math.sin(a) * 120);
        ctx.stroke();
      }

      // Lower 72% Textured Grey Lunar Regolith with 3D Craters (40px-110px)
      ctx.fillStyle = '#161a1d';
      ctx.beginPath();
      ctx.arc(width * 0.35, height * 0.45, 90, 0, Math.PI * 2);
      ctx.arc(width * 0.75, height * 0.35, 110, 0, Math.PI * 2);
      ctx.arc(width * 0.55, height * 0.82, 100, 0, Math.PI * 2);
      ctx.fill();
      // Crater rims (3D lighting)
      ctx.strokeStyle = '#282f35';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(width * 0.35, height * 0.45, 90, 0, Math.PI * 2);
      ctx.arc(width * 0.75, height * 0.35, 110, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Widescreen Curvy Circuit Asphalt Road (#2b303a)
    ctx.strokeStyle = '#2b303a';
    ctx.lineWidth = 170;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(width * 0.15, height * 0.78);
    ctx.bezierCurveTo(width * 0.1, height * 0.35, width * 0.2, height * 0.2, width * 0.32, height * 0.32);
    ctx.bezierCurveTo(width * 0.45, height * 0.42, width * 0.55, height * 0.1, width * 0.68, height * 0.18);
    ctx.bezierCurveTo(width * 0.85, height * 0.32, width * 0.9, height * 0.85, width * 0.82, height * 0.72);
    ctx.bezierCurveTo(width * 0.75, height * 0.58, width * 0.65, height * 0.92, height * 0.92, height * 0.85); // curved spline
    ctx.bezierCurveTo(width * 0.65, height * 0.85, width * 0.5, height * 0.45, width * 0.42, height * 0.55);
    ctx.bezierCurveTo(width * 0.35, height * 0.65, width * 0.2, height * 0.92, width * 0.15, height * 0.78);
    ctx.closePath();
    ctx.stroke();

    // Colored Track Surface Core
    ctx.strokeStyle = trackIdx === 0 ? '#d4835c' : (trackIdx === 1 ? '#1d7874' : '#393e46');
    ctx.lineWidth = 140;
    ctx.stroke();

    // Alternating Red-and-White Racing Kerbs
    ctx.strokeStyle = '#ff0000';
    ctx.lineWidth = 152;
    ctx.setLineDash([24, 24]);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.setLineDash([24, 24]);
    ctx.lineDashOffset = 24;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.lineDashOffset = 0;

    // Center Dashed Yellow & White Line
    ctx.strokeStyle = '#ffb703';
    ctx.lineWidth = 6;
    ctx.setLineDash([35, 35]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Start / Finish Checkered Line
    ctx.fillStyle = '#fff';
    ctx.fillRect(width * 0.13, height * 0.70, 24, 160);
    ctx.fillStyle = '#111';
    for (let i = 0; i < 8; i++) {
      if (i % 2 === 0) ctx.fillRect(width * 0.13, height * 0.70 + (i * 20), 24, 20);
    }

    ctx.restore();
  },

  drawHazards(ctx, trackIdx, time) {
    ctx.save();
    if (trackIdx === 0) {
      // Track 1: Large Brown Kangaroos (55px tall with long ears, snout, bent hind legs, thick tail)
      const kx = 1200 + Math.sin(time * 2) * 250;
      const ky = 500 + Math.abs(Math.sin(time * 4)) * -50;
      ctx.fillStyle = '#a55a36';
      ctx.beginPath();
      ctx.ellipse(kx, ky, 28, 20, 0, 0, Math.PI * 2); // body
      ctx.fill();
      ctx.beginPath();
      ctx.arc(kx + 16, ky - 18, 14, 0, Math.PI * 2); // head
      ctx.fill();
      ctx.fillRect(kx - 24, ky + 6, 26, 10); // thick tail
      // Long ears
      ctx.fillRect(kx + 10, ky - 36, 5, 14);
      ctx.fillRect(kx + 18, ky - 34, 5, 14);
    } else if (trackIdx === 1) {
      // Track 2: Large Red Scuttling Crabs (55px wide with oval carapace, raised pincers, eyestalks, 6 legs)
      const cx = 1300 + Math.cos(time * 3) * 300;
      const cy = 650;
      ctx.fillStyle = '#ff4500';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 30, 20, 0, 0, Math.PI * 2); // carapace
      ctx.fill();
      // Pincers
      ctx.fillRect(cx - 42, cy - 26, 18, 14);
      ctx.fillRect(cx + 24, cy - 26, 18, 14);
      // Eyestalks
      ctx.fillStyle = '#fff';
      ctx.fillRect(cx - 10, cy - 28, 4, 10);
      ctx.fillRect(cx + 6, cy - 28, 4, 10);
    } else {
      // Track 3: Tranquility Moon Base Detailed Scene (180px widescreen)
      const ux = 800, uy = 450;
      // Crashed green UFO saucer with glowing dome & smoke puffs
      ctx.fillStyle = '#32cd32';
      ctx.beginPath();
      ctx.ellipse(ux, uy, 45, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#87cefa';
      ctx.beginPath();
      ctx.arc(ux, uy - 8, 16, 0, Math.PI);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,100,0,0.6)';
      ctx.beginPath();
      ctx.arc(ux - 35, uy + 6, 16, 0, Math.PI * 2);
      ctx.fill();

      // Apollo Lunar Lander with gold foil legs & trail of grey boot footprints
      const lx = 1400, ly = 600;
      ctx.fillStyle = '#c0c0c0';
      ctx.fillRect(lx - 25, ly - 25, 50, 50);
      ctx.fillStyle = '#d4af37';
      ctx.fillRect(lx - 30, ly, 60, 18);
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      for (let f = 0; f < 6; f++) {
        ctx.fillRect(lx - 70 - (f * 20), ly + 50 + (f * 14), 12, 7);
      }

      // Astronaut lounging in striped folding lawn chair holding yellow cheese wedge
      ctx.fillStyle = '#f8f9fa';
      const ax = 1000, ay = 250;
      ctx.fillRect(ax - 15, ay - 12, 30, 35);
      ctx.fillStyle = '#ffcc00';
      ctx.beginPath();
      ctx.arc(ax + 20, ay, 14, 0, Math.PI * 2); // yellow cheese wedge
      ctx.fill();

      // Green Alien Firing Glowing Neon-Green Laser Bolts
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
