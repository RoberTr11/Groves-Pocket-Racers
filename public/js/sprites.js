const Sprites = {
  sheet: null,
  itemsSheet: null,
  cleanedSheet: null,
  cleanedItemsSheet: null,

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

      // Euclidean color distance from Bing's magenta background
      const dist = Math.hypot(r - 220, g - 30, b - 180);
      if (dist < 105) {
        data[i + 3] = 0;
      } else if (dist < 130) {
        data[i + 3] = 90; // smooth edge cleanup
      }
    }

    ctx.putImageData(imgData, 0, 0);
    return canvas;
  },

  init() {
    if (!this.sheet) {
      this.sheet = new Image();
      this.sheet.src = '/assets/cars_sheet.png';
      if (this.sheet.complete && this.sheet.naturalWidth > 0) {
        this.cleanedSheet = this.cleanMagentaSprite(this.sheet);
      } else {
        this.sheet.onload = () => {
          this.cleanedSheet = this.cleanMagentaSprite(this.sheet);
        };
      }
    }
    if (!this.itemsSheet) {
      this.itemsSheet = new Image();
      this.itemsSheet.src = '/assets/items_sheet.png';
      if (this.itemsSheet.complete && this.itemsSheet.naturalWidth > 0) {
        this.cleanedItemsSheet = this.cleanMagentaSprite(this.itemsSheet);
      } else {
        this.itemsSheet.onload = () => {
          this.cleanedItemsSheet = this.cleanMagentaSprite(this.itemsSheet);
        };
      }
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

    const activeSheet = this.cleanedSheet || this.sheet;
    const sheetW = activeSheet ? (activeSheet.naturalWidth || activeSheet.width) : 1536;
    const sheetH = activeSheet ? (activeSheet.naturalHeight || activeSheet.height) : 1024;
    const cellW = sheetW / 4;
    const cellH = sheetH / 2;

    const facingLeft = Math.cos(angle) < 0;

    // Keep 3/4 isometric cars upright: mirror horizontally if facing left, and apply subtle vertical pitch tilt
    if (facingLeft) {
      ctx.scale(-1, 1);
    }
    const pitchTilt = Math.sin(angle) * (facingLeft ? -0.22 : 0.22);
    ctx.rotate(pitchTilt);

    if (isSpinning) {
      ctx.rotate(Math.random() * Math.PI * 2);
    }

    // Drop Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 34, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    // Drift Sparks
    if (driftCharge > 0) {
      ctx.fillStyle = driftCharge > 35 ? '#00ffff' : '#ffaa00';
      ctx.beginPath();
      ctx.arc(-28, -10 + Math.random() * 20, 6 + Math.random() * 4, 0, Math.PI * 2);
      ctx.fill();
    }

    if (activeSheet && (activeSheet.complete || activeSheet instanceof HTMLCanvasElement)) {
      ctx.drawImage(
        activeSheet,
        col * cellW, row * cellH, cellW, cellH,
        -48, -32, 96, 64
      );
    } else {
      ctx.fillStyle = color || '#ff3333';
      ctx.fillRect(-24, -14, 48, 28);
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
      'oil': 1,
      'glove': 4
    };

    const idx = itemMap[type] !== undefined ? itemMap[type] : 0;
    const activeSheet = this.cleanedItemsSheet || this.itemsSheet;
    const sheetW = activeSheet ? (activeSheet.naturalWidth || activeSheet.width) : 1536;
    const sheetH = activeSheet ? (activeSheet.naturalHeight || activeSheet.height) : 512;
    const cellW = sheetW / 5;
    const cellH = sheetH;

    if (activeSheet && (activeSheet.complete || activeSheet instanceof HTMLCanvasElement)) {
      ctx.drawImage(
        activeSheet,
        idx * cellW, 0, cellW, cellH,
        -24, -24, 48, 48
      );
    } else {
      if (type === 'oil') {
        ctx.fillStyle = 'rgba(10, 10, 10, 0.9)';
        ctx.beginPath();
        ctx.ellipse(0, 0, 24, 14, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = '#ffd700';
        ctx.fillRect(-20, -20, 40, 40);
      }
    }
    ctx.restore();
  }
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = Sprites;
}
