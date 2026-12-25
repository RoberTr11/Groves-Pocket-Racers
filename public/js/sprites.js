const Sprites = {
  sheet: null,
  itemsSheet: null,
  loaded: false,

  init() {
    if (!this.sheet) {
      this.sheet = new Image();
      this.sheet.src = '/assets/cars_sheet.png';
    }
    if (!this.itemsSheet) {
      this.itemsSheet = new Image();
      this.itemsSheet.src = '/assets/items_sheet.png';
    }
  },

  drawCar(ctx, carModel, color, angle, speed, isSpinning, driftCharge, invulnTimer) {
    this.init();
    ctx.save();

    if (invulnTimer > 0 && Math.floor(invulnTimer / 4) % 2 === 0) {
      ctx.globalAlpha = 0.4;
    }

    const indexMap = {
      'Dark Father': 0,
      'Doc Clock': 1,
      'Plumber Bro': 2,
      'Cap\'n Sparrowhawk': 3,
      'The Bat-Knight': 4,
      'Martian Marvin': 5,
      'Mad Maxine': 6,
      'Ash Ketchup': 7
    };

    const idx = indexMap[carModel] !== undefined ? indexMap[carModel] : 2;
    const col = idx % 4;
    const row = Math.floor(idx / 4);

    const sheetW = this.sheet.naturalWidth || 512;
    const sheetH = this.sheet.naturalHeight || 256;
    const cellW = sheetW / 4;
    const cellH = sheetH / 2;

    const facingLeft = Math.cos(angle) < 0;
    const tilt = Math.sin(angle) * 0.2;

    ctx.translate(0, 0);
    ctx.rotate(angle + tilt);
    if (facingLeft) {
      ctx.scale(-1, 1);
    }

    if (isSpinning) {
      ctx.rotate(Math.random() * Math.PI * 2);
    }

    // Drop Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 32, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    // Drift Sparks
    if (driftCharge > 0) {
      ctx.fillStyle = driftCharge > 35 ? '#00ffff' : '#ffaa00';
      ctx.beginPath();
      ctx.arc(-26, -10 + Math.random() * 20, 6 + Math.random() * 4, 0, Math.PI * 2);
      ctx.fill();
    }

    if (this.sheet.complete && this.sheet.naturalWidth > 0) {
      ctx.drawImage(
        this.sheet,
        col * cellW, row * cellH, cellW, cellH,
        -36, -24, 72, 48
      );
    } else {
      // Fallback procedural
      ctx.fillStyle = color || '#ff3333';
      ctx.fillRect(-20, -12, 40, 24);
    }

    ctx.restore();
  },

  drawItem(ctx, type, x, y) {
    this.init();
    ctx.save();
    ctx.translate(x, y);

    const itemMap = {
      'box': 0,
      'Oil Slick': 1,
      'marble': 2,
      'Spring Boot': 3,
      'Boxing Glove': 4,
      'boot': 3,
      'oil': 1
    };

    const idx = itemMap[type] !== undefined ? itemMap[type] : 0;
    const sheetW = this.itemsSheet.naturalWidth || 320;
    const sheetH = this.itemsSheet.naturalHeight || 64;
    const cellW = sheetW / 5;
    const cellH = sheetH;

    if (this.itemsSheet.complete && this.itemsSheet.naturalWidth > 0) {
      ctx.drawImage(
        this.itemsSheet,
        idx * cellW, 0, cellW, cellH,
        -20, -20, 40, 40
      );
    } else {
      // Fallback
      if (type === 'oil') {
        ctx.fillStyle = 'rgba(10, 10, 10, 0.9)';
        ctx.beginPath();
        ctx.ellipse(0, 0, 24, 14, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = '#ffd700';
        ctx.fillRect(-16, -16, 32, 32);
      }
    }
    ctx.restore();
  }
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = Sprites;
}
