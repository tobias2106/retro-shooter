export class GameLoop {
  constructor(updateFn, renderFn) {
    this.update = updateFn;
    this.render = renderFn;
    this.lastTime = 0;
    this.running = false;
    this._raf = null;
    this._tick = this._tick.bind(this);
  }

  start() {
    this.running = true;
    this.lastTime = performance.now();
    this._raf = requestAnimationFrame(this._tick);
  }

  stop() {
    this.running = false;
    if (this._raf) cancelAnimationFrame(this._raf);
  }

  _tick(timestamp) {
    if (!this.running) return;
    const rawDelta = (timestamp - this.lastTime) / 1000;
    this.lastTime = timestamp;
    const dt = Math.min(rawDelta, 1 / 20); // Cap at 50ms to prevent spiral of death
    this.update(dt);
    this.render();
    this._raf = requestAnimationFrame(this._tick);
  }
}
