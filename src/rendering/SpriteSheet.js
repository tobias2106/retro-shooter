export class SpriteSheet {
  /**
   * Builds an off-screen canvas from a 2D color-index array + palette.
   * @param {number[][]} frame - 2D array of palette indices
   * @param {string[]} palette - array of CSS color strings; index 0 = transparent
   * @param {number} scale - pixels per cell
   * @returns {HTMLCanvasElement}
   */
  static buildSprite(frame, palette, scale = 3) {
    const rows = frame.length;
    const cols = frame[0].length;
    const canvas = document.createElement('canvas');
    canvas.width = cols * scale;
    canvas.height = rows * scale;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const colorIdx = frame[r][c];
        if (colorIdx === 0 || palette[colorIdx] === 'transparent') continue;
        ctx.fillStyle = palette[colorIdx];
        ctx.fillRect(c * scale, r * scale, scale, scale);
      }
    }
    return canvas;
  }
}
