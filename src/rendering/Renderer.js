export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = false;
    this._bgCache = null;
    this._bgWidth = 0;
    this._bgHeight = 0;
    this._bgColor = '';
    this._tileColor = '';
  }

  buildBackground(worldWidth, worldHeight, bgColor, tileColor) {
    if (
      this._bgWidth === worldWidth &&
      this._bgHeight === worldHeight &&
      this._bgColor === bgColor &&
      this._tileColor === tileColor
    ) return; // Already built

    this._bgWidth = worldWidth;
    this._bgHeight = worldHeight;
    this._bgColor = bgColor;
    this._tileColor = tileColor;

    const offscreen = document.createElement('canvas');
    offscreen.width = worldWidth;
    offscreen.height = worldHeight;
    const ctx = offscreen.getContext('2d');

    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, worldWidth, worldHeight);

    // Draw tile grid
    const tileSize = 40;
    ctx.strokeStyle = tileColor;
    ctx.lineWidth = 1;
    for (let x = 0; x < worldWidth; x += tileSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, worldHeight);
      ctx.stroke();
    }
    for (let y = 0; y < worldHeight; y += tileSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(worldWidth, y);
      ctx.stroke();
    }

    // World border
    ctx.strokeStyle = '#444466';
    ctx.lineWidth = 3;
    ctx.strokeRect(1, 1, worldWidth - 2, worldHeight - 2);

    this._bgCache = offscreen;
  }

  clear() {
    this.ctx.fillStyle = '#000';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }

  drawBackground(camera) {
    if (!this._bgCache) return;
    // Camera transform is already applied via camera.begin(); draw at world origin
    this.ctx.drawImage(this._bgCache, 0, 0);
  }

  /**
   * Draw a list of renderable entities sorted by Y (painter's algorithm).
   */
  drawEntitiesSorted(entities, assets) {
    const sorted = [...entities].sort((a, b) => a.y - b.y);
    for (const e of sorted) {
      if (e.render) e.render(this.ctx, assets);
    }
  }

  get ctx2d() { return this.ctx; }
}
