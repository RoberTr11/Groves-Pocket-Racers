const Tracks = {
  TRACK_WAYPOINTS: [
    {"x":332,"y":887},{"x":378,"y":719},{"x":577,"y":532},{"x":785,"y":447},{"x":973,"y":438},{"x":1257,"y":476},{"x":1522,"y":546},{"x":1692,"y":678},{"x":1742,"y":818},{"x":1605,"y":938},{"x":1442,"y":974},{"x":1222,"y":849},{"x":1027,"y":733},{"x":912,"y":748},{"x":615,"y":940},{"x":438,"y":954}
  ],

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

    const pts = this.TRACK_WAYPOINTS;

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

    // 1. Draw outer red-and-white racing kerbs (width: 192)
    drawSmoothRoad(ctx, 192, '#ffffff');

    // 2. Draw dark asphalt road on top (#2b303a, width: 170)
    drawSmoothRoad(ctx, 170, '#2b303a');

    // Center Dashed Yellow Line
    ctx.strokeStyle = '#ffb703';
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
