const Tracks = {
  TRACK_WAYPOINTS_LIST: [
    // Track 1
    [{"x":332,"y":887},{"x":378,"y":719},{"x":577,"y":532},{"x":785,"y":447},{"x":973,"y":438},{"x":1257,"y":476},{"x":1522,"y":546},{"x":1692,"y":678},{"x":1742,"y":818},{"x":1605,"y":938},{"x":1442,"y":974},{"x":1222,"y":849},{"x":1027,"y":733},{"x":912,"y":748},{"x":615,"y":940},{"x":438,"y":954}],
    // Track 2
    [{"x":335,"y":784},{"x":358,"y":611},{"x":488,"y":399},{"x":748,"y":286},{"x":953,"y":268},{"x":1238,"y":293},{"x":1418,"y":344},{"x":1575,"y":414},{"x":1682,"y":524},{"x":1685,"y":726},{"x":1513,"y":814},{"x":1352,"y":839},{"x":1017,"y":616},{"x":908,"y":624},{"x":803,"y":754},{"x":633,"y":839},{"x":445,"y":849}],
    // Track 3
    [{"x":372,"y":817},{"x":248,"y":739},{"x":298,"y":541},{"x":477,"y":314},{"x":782,"y":173},{"x":958,"y":158},{"x":1105,"y":153},{"x":1255,"y":163},{"x":1612,"y":276},{"x":1695,"y":329},{"x":1840,"y":469},{"x":1847,"y":574},{"x":1828,"y":671},{"x":1778,"y":739},{"x":1662,"y":814},{"x":1478,"y":847},{"x":1375,"y":814},{"x":1188,"y":714},{"x":992,"y":564},{"x":912,"y":544},{"x":757,"y":686},{"x":563,"y":767}]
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
  showDebugOverlay: false,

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

      // Strict pink/magenta background stripping
      if ((r > 150 && b > 140 && g < 135) || Math.hypot(r - 220, g - 30, b - 180) < 120) {
        data[i + 3] = 0;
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
      this.kangarooSheet.onload = () => { this.cleanedKangaroo = this.cleanMagentaSprite(this.kangarooSheet); };
      if (this.kangarooSheet.complete && this.kangarooSheet.naturalWidth > 0) {
        this.cleanedKangaroo = this.cleanMagentaSprite(this.kangarooSheet);
      }
    }
    if (!this.crabSheet) {
      this.crabSheet = new Image();
      this.crabSheet.src = '/assets/crab_sheet.png';
      this.crabSheet.onload = () => { this.cleanedCrab = this.cleanMagentaSprite(this.crabSheet); };
      if (this.crabSheet.complete && this.crabSheet.naturalWidth > 0) {
        this.cleanedCrab = this.cleanMagentaSprite(this.crabSheet);
      }
    }
    if (!this.alienSheet) {
      this.alienSheet = new Image();
      this.alienSheet.src = '/assets/alien_sheet.png';
      this.alienSheet.onload = () => { this.cleanedAlien = this.cleanMagentaSprite(this.alienSheet); };
      if (this.alienSheet.complete && this.alienSheet.naturalWidth > 0) {
        this.cleanedAlien = this.cleanMagentaSprite(this.alienSheet);
      }
    }
  },

  drawTrackBackground(ctx, trackIdx, width, height) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    this.preloadAssets();

    // 1. By default, draw ONLY track1_bg.png, track2_bg.png, or track3_bg.png at 1920x1080
    const bgImg = this.trackImages[trackIdx];
    if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
      ctx.drawImage(bgImg, 0, 0, width, height);
    } else {
      ctx.fillStyle = '#111';
      ctx.fillRect(0, 0, width, height);
    }

    // 2. If showDebugOverlay is toggled ON, draw semi-transparent invisible track/checkpoints overlay
    if (this.showDebugOverlay) {
      const pts = this.getWaypoints(trackIdx);

      function drawOverlayCurve(ctx, widthPx, strokeStyle) {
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

      ctx.save();
      ctx.globalAlpha = 0.6;

      // Outer guardrail wall boundaries (roadHalfWidth + 55 = 140)
      drawOverlayCurve(ctx, 280, 'rgba(255, 0, 0, 0.4)');
      // Asphalt centerline
      drawOverlayCurve(ctx, 170, 'rgba(0, 255, 240, 0.6)');

      // Checkpoint gates & numbers
      pts.forEach((pt, idx) => {
        if (idx % 2 === 0) {
          ctx.fillStyle = '#ffff00';
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 12, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#000';
          ctx.font = 'bold 12px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(`CP${idx/2}`, pt.x, pt.y);
        }
      });

      // Bright cyan START/FINISH bar at waypoint 0
      const p0 = pts[0], p1 = pts[1];
      const angle = Math.atan2(p1.y - p0.y, p1.x - p0.x) + Math.PI / 2;
      ctx.save();
      ctx.translate(p0.x, p0.y);
      ctx.rotate(angle);
      ctx.fillStyle = '#00ffff';
      ctx.fillRect(-85, -6, 170, 12);
      ctx.restore();

      // Green dots for the 8 starting grid spots
      const startAngle = Math.atan2(p1.y - p0.y, p1.x - p0.x);
      const perpAngle = startAngle + Math.PI / 2;
      for (let i = 0; i < 8; i++) {
        const offset = ((i % 2) === 0 ? 1 : -1) * 28;
        const rowBack = Math.floor(i / 2) * 50;
        const gx = p0.x - Math.cos(startAngle) * rowBack + Math.cos(perpAngle) * offset;
        const gy = p0.y - Math.sin(startAngle) * rowBack + Math.sin(perpAngle) * offset;
        ctx.fillStyle = '#00ff00';
        ctx.beginPath();
        ctx.arc(gx, gy, 8, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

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
