const Tracks = {
  TRACK_WAYPOINTS_LIST: [
    // Track 1: Outback to Sydney
    [{"x":330,"y":879},{"x":293,"y":819},{"x":352,"y":624},{"x":522,"y":421},{"x":652,"y":356},{"x":862,"y":291},{"x":1032,"y":283},{"x":1218,"y":304},{"x":1365,"y":344},{"x":1528,"y":386},{"x":1605,"y":426},{"x":1763,"y":596},{"x":1792,"y":704},{"x":1760,"y":829},{"x":1628,"y":894},{"x":1460,"y":894},{"x":1265,"y":792},{"x":1123,"y":696},{"x":1030,"y":669},{"x":862,"y":754},{"x":705,"y":867},{"x":607,"y":924},{"x":465,"y":919}],
    // Track 2: Deep Sea Trench
    [{"x":352,"y":809},{"x":335,"y":744},{"x":378,"y":524},{"x":415,"y":491},{"x":555,"y":354},{"x":625,"y":319},{"x":850,"y":236},{"x":905,"y":218},{"x":1158,"y":213},{"x":1215,"y":223},{"x":1578,"y":316},{"x":1658,"y":366},{"x":1783,"y":509},{"x":1795,"y":561},{"x":1795,"y":676},{"x":1762,"y":704},{"x":1620,"y":819},{"x":1602,"y":824},{"x":1405,"y":822},{"x":1338,"y":797},{"x":1102,"y":596},{"x":1032,"y":576},{"x":955,"y":609},{"x":685,"y":814},{"x":633,"y":842},{"x":468,"y":839}],
    // Track 3: Tranquility Moon Base
    [{"x":373,"y":789},{"x":265,"y":779},{"x":198,"y":711},{"x":218,"y":584},{"x":298,"y":431},{"x":392,"y":314},{"x":448,"y":248},{"x":618,"y":186},{"x":722,"y":153},{"x":855,"y":128},{"x":1037,"y":123},{"x":1132,"y":131},{"x":1342,"y":173},{"x":1518,"y":226},{"x":1602,"y":283},{"x":1688,"y":371},{"x":1742,"y":461},{"x":1725,"y":581},{"x":1662,"y":679},{"x":1573,"y":714},{"x":1417,"y":734},{"x":1275,"y":711},{"x":1098,"y":626},{"x":972,"y":551},{"x":888,"y":534},{"x":795,"y":594},{"x":682,"y":684},{"x":595,"y":734},{"x":498,"y":772}]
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
  showDebugOverlay: false, // Default unchecked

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

    const bgImg = this.trackImages[trackIdx];
    if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
      ctx.drawImage(bgImg, 0, 0, width, height);
    } else {
      ctx.fillStyle = '#111';
      ctx.fillRect(0, 0, width, height);
    }

    if (this.showDebugOverlay) {
      const pts = this.getWaypoints(trackIdx);

      function drawOverlayCurve(ctx, widthPx, strokeStyle, isDashed = false) {
        ctx.strokeStyle = strokeStyle;
        ctx.lineWidth = widthPx;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        if (isDashed) ctx.setLineDash([15, 15]);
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
        if (isDashed) ctx.setLineDash([]);
      }

      ctx.save();
      ctx.globalAlpha = 0.75;

      // 1. Outer guardrail walls (roadHalfWidth + 55 = 140) in dashed red
      drawOverlayCurve(ctx, 280, 'rgba(255, 50, 50, 0.7)', true);

      // 2. Invisible asphalt centerline in cyan
      drawOverlayCurve(ctx, 170, 'rgba(0, 245, 212, 0.5)');

      // 3. Every perpendicular checkpoint gate labeled CP 0, CP 1, ...
      pts.forEach((pt, idx) => {
        if (idx % 2 === 0) {
          const pPrev = pts[(idx - 1 + pts.length) % pts.length];
          const pNext = pts[(idx + 1) % pts.length];
          const angle = Math.atan2(pNext.y - pPrev.y, pNext.x - pPrev.x) + Math.PI / 2;

          ctx.save();
          ctx.translate(pt.x, pt.y);
          ctx.rotate(angle);
          ctx.fillStyle = 'rgba(255, 255, 0, 0.7)';
          ctx.fillRect(-85, -4, 170, 8); // perpendicular gate
          ctx.restore();

          ctx.fillStyle = '#ffff00';
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#000';
          ctx.font = 'bold 11px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(`CP${idx/2}`, pt.x, pt.y);
        }
      });

      // 4. Bright cyan Start/Finish line across waypoints angled toward waypoints
      const p0 = pts[0], p1 = pts[1];
      const startAngle = Math.atan2(p1.y - p0.y, p1.x - p0.x) + Math.PI / 2;
      ctx.save();
      ctx.translate(p0.x, p0.y);
      ctx.rotate(startAngle);
      ctx.fillStyle = '#00ffff';
      ctx.fillRect(-85, -8, 170, 16);
      ctx.restore();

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
