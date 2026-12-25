const Tracks = {
  TRACK_WAYPOINTS_LIST: [
    // Track 1: Traced coordinates
    [{"x":332,"y":887},{"x":378,"y":719},{"x":577,"y":532},{"x":785,"y":447},{"x":973,"y":438},{"x":1257,"y":476},{"x":1522,"y":546},{"x":1692,"y":678},{"x":1742,"y":818},{"x":1605,"y":938},{"x":1442,"y":974},{"x":1222,"y":849},{"x":1027,"y":733},{"x":912,"y":748},{"x":615,"y":940},{"x":438,"y":954}],
    // Track 2: Initialized with smooth curve
    [{"x":310,"y":840},{"x":360,"y":580},{"x":510,"y":340},{"x":750,"y":215},{"x":1000,"y":195},{"x":1300,"y":235},{"x":1600,"y":345},{"x":1750,"y":550},{"x":1750,"y":750},{"x":1600,"y":880},{"x":1400,"y":900},{"x":1180,"y":700},{"x":950,"y":510},{"x":780,"y":700},{"x":600,"y":885},{"x":420,"y":905}],
    // Track 3: Initialized with smooth curve
    [{"x":310,"y":840},{"x":360,"y":580},{"x":510,"y":340},{"x":750,"y":215},{"x":1000,"y":195},{"x":1300,"y":235},{"x":1600,"y":345},{"x":1750,"y":550},{"x":1750,"y":750},{"x":1600,"y":880},{"x":1400,"y":900},{"x":1180,"y":700},{"x":950,"y":510},{"x":780,"y":700},{"x":600,"y":885},{"x":420,"y":905}]
  ],

  getWaypoints(trackIdx) {
    return this.TRACK_WAYPOINTS_LIST[trackIdx] || this.TRACK_WAYPOINTS_LIST[0];
  },

  trackImages: [null, null, null],
  kangarooSheet: null,
  crabSheet: null,
  alienSheet: null,
  cleanedKangaroo: null,
  cleanedCrab: null,
  cleanedAlien: null,

  cleanMagentaSprite(img) {
    if (!img || !img.complete || img.naturalWidth === 0) return img;
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, 0, 0);

    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imgData.data;

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      const dist = Math.hypot(r - 220, g - 30, b - 180);
      if (dist < 105) {
        data[i + 3] = 0;
      } else if (dist < 130) {
        data[i + 3] = 90;
      }
    }

    ctx.putImageData(imgData, 0, 0);
    return canvas;
  },

  preloadAssets() {
    for (let i = 0; i < 3; i++) {
      if (!this.trackImages[i]) {
        const img = new Image();
        img.src = `/assets/track${i + 1}_bg.png`;
        this.trackImages[i] = img;
      }
    }
    if (!this.kangarooSheet) {
      this.kangarooSheet = new Image();
      this.kangarooSheet.src = '/assets/kangaroo_sheet.png';
      if (this.kangarooSheet.complete && this.kangarooSheet.naturalWidth > 0) {
        this.cleanedKangaroo = this.cleanMagentaSprite(this.kangarooSheet);
      } else {
        this.kangarooSheet.onload = () => { this.cleanedKangaroo = this.cleanMagentaSprite(this.kangarooSheet); };
      }
    }
    if (!this.crabSheet) {
      this.crabSheet = new Image();
      this.crabSheet.src = '/assets/crab_sheet.png';
      if (this.crabSheet.complete && this.crabSheet.naturalWidth > 0) {
        this.cleanedCrab = this.cleanMagentaSprite(this.crabSheet);
      } else {
        this.crabSheet.onload = () => { this.cleanedCrab = this.cleanMagentaSprite(this.crabSheet); };
      }
    }
    if (!this.alienSheet) {
      this.alienSheet = new Image();
      this.alienSheet.src = '/assets/alien_sheet.png';
      if (this.alienSheet.complete && this.alienSheet.naturalWidth > 0) {
        this.cleanedAlien = this.cleanMagentaSprite(this.alienSheet);
      } else {
        this.alienSheet.onload = () => { this.cleanedAlien = this.cleanMagentaSprite(this.alienSheet); };
      }
    }
  },

  drawTrackBackground(ctx, trackIdx, width, height) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    this.preloadAssets();

    const bgImg = this.trackImages[trackIdx];
    if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
      ctx.drawImage(bgImg, 0, 0, width, height);
    } else {
      ctx.fillStyle = '#111';
      ctx.fillRect(0, 0, width, height);
    }

    const pts = this.getWaypoints(trackIdx);

    function drawSmoothRoad(ctx, widthPx, strokeStyle) {
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = widthPx;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 0; i < pts.length; i++) {
        const p1 = pts[i];
        const p2 = pts[(i + 1) % pts.length];
        const mx = (p1.x + p2.x) / 2;
        const my = (p1.y + p2.y) / 2;
        ctx.quadraticCurveTo(p1.x, p1.y, mx, my);
      }
      ctx.closePath();
      ctx.stroke();
    }

    // Themed 16-bit pixel-art road textures and kerbs tailored to each track
    if (trackIdx === 0) {
      // Track 1: Outback to Sydney — Red-and-white pixel kerbs & asphalt with pixel grit speckles
      drawSmoothRoad(ctx, 192, '#ffffff');
      drawSmoothRoad(ctx, 170, '#2c303a');
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      for (let i = 0; i < 150; i++) {
        ctx.fillRect((i * 37) % width, (i * 73) % height, 3, 3);
      }
    } else if (trackIdx === 1) {
      // Track 2: Deep Sea Trench — Glowing cyan-and-coral pixel edge kerbs & glass tunnel roadway
      drawSmoothRoad(ctx, 192, '#00f5d4');
      drawSmoothRoad(ctx, 170, 'rgba(14, 42, 72, 0.84)');
      ctx.strokeStyle = 'rgba(0, 245, 212, 0.4)';
      ctx.lineWidth = 4;
      drawSmoothRoad(ctx, 150, 'rgba(0, 245, 212, 0.3)');
    } else {
      // Track 3: Moon Base — Gold-and-black NASA hazard-stripe kerbs & dark basalt rover track
      drawSmoothRoad(ctx, 192, '#ffb703');
      drawSmoothRoad(ctx, 170, '#222530');
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 180;
      ctx.setLineDash([20, 20]);
      drawSmoothRoad(ctx, 180, '#111');
      ctx.setLineDash([]);
      drawSmoothRoad(ctx, 170, '#222530');
    }

    // Center Dashed Line (Gold for Track 1, Cyan for Track 2, White for Track 3)
    ctx.strokeStyle = trackIdx === 0 ? '#ffb703' : (trackIdx === 1 ? '#00f5d4' : '#ffffff');
    ctx.lineWidth = 6;
    ctx.setLineDash([30, 30]);
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 0; i < pts.length; i++) {
      const p1 = pts[i];
      const p2 = pts[(i + 1) % pts.length];
      const mx = (p1.x + p2.x) / 2;
      const my = (p1.y + p2.y) / 2;
      ctx.quadraticCurveTo(p1.x, p1.y, mx, my);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.setLineDash([]);

    // Start / Finish Checkered Line
    const p0 = pts[0], p1 = pts[1];
    const angle = Math.atan2(p1.y - p0.y, p1.x - p0.x) + Math.PI / 2;
    ctx.save();
    ctx.translate(p0.x, p0.y);
    ctx.rotate(angle);
    ctx.fillStyle = '#fff';
    ctx.fillRect(-85, -10, 170, 20);
    ctx.fillStyle = '#111';
    for (let i = -85; i < 85; i += 20) {
      if ((i / 20) % 2 === 0) ctx.fillRect(i, -10, 20, 20);
    }
    ctx.restore();

    ctx.restore();
  },

  drawHazards(ctx, trackIdx, hazardPos, time) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    this.preloadAssets();

    if (trackIdx === 0) {
      const activeSheet = this.cleanedKangaroo || this.kangarooSheet;
      if (activeSheet && (activeSheet.complete || activeSheet instanceof HTMLCanvasElement)) {
        const sheetW = activeSheet.naturalWidth || activeSheet.width || 144;
        const sheetH = activeSheet.naturalHeight || activeSheet.height || 48;
        const cellW = sheetW / 3;
        const frame = Math.floor((time * 6) % 3);

        ctx.save();
        ctx.translate(hazardPos.x, hazardPos.y);
        ctx.drawImage(
          activeSheet,
          frame * cellW, 0, cellW, sheetH,
          -36, -36, 72, 72
        );
        ctx.restore();
      }
    } else if (trackIdx === 1) {
      const activeSheet = this.cleanedCrab || this.crabSheet;
      if (activeSheet && (activeSheet.complete || activeSheet instanceof HTMLCanvasElement)) {
        const sheetW = activeSheet.naturalWidth || activeSheet.width || 96;
        const sheetH = activeSheet.naturalHeight || activeSheet.height || 48;
        const cellW = sheetW / 2;
        const frame = Math.floor((time * 8) % 2);

        ctx.save();
        ctx.translate(hazardPos.x, hazardPos.y);
        ctx.drawImage(
          activeSheet,
          frame * cellW, 0, cellW, sheetH,
          -36, -36, 72, 72
        );
        ctx.restore();
      }
    } else {
      const activeSheet = this.cleanedAlien || this.alienSheet;
      if (activeSheet && (activeSheet.complete || activeSheet instanceof HTMLCanvasElement)) {
        const sheetW = activeSheet.naturalWidth || activeSheet.width || 96;
        const sheetH = activeSheet.naturalHeight || activeSheet.height || 48;
        const cellW = sheetW / 2;
        const frame = Math.sin(time * 5) > 0.3 ? 1 : 0;

        ctx.save();
        ctx.translate(hazardPos.x, hazardPos.y);
        ctx.drawImage(
          activeSheet,
          frame * cellW, 0, cellW, sheetH,
          -36, -36, 72, 72
        );
        if (frame === 1) {
          ctx.fillStyle = '#00ffcc';
          ctx.fillRect(30, -5, 100, 10);
        }
        ctx.restore();
      }
    }

    ctx.restore();
  }
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = Tracks;
}
