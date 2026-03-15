export class Particle {
  constructor() {
    this.x = 0;
    this.y = 0;
    this.vx = 0;
    this.vy = 0;
    this.color = '#ffffff';
    this.alpha = 1;
    this.size = 2;
    this.lifetime = 0;
    this.maxLifetime = 0.5;
    this.alive = false;
    this.gravity = 0;
  }

  reset() {
    this.alive = false;
    this.alpha = 1;
    this.lifetime = 0;
  }

  init(x, y, vx, vy, color, size, maxLifetime, gravity = 0) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.color = color;
    this.size = size;
    this.maxLifetime = maxLifetime;
    this.lifetime = 0;
    this.alpha = 1;
    this.alive = true;
    this.gravity = gravity;
  }

  update(dt) {
    if (!this.alive) return;
    this.lifetime += dt;
    const t = this.lifetime / this.maxLifetime;
    if (t >= 1) { this.alive = false; return; }
    this.alpha = 1 - t;
    this.vx *= 0.92;
    this.vy *= 0.92;
    this.vy += this.gravity * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
  }

  render(ctx) {
    if (!this.alive) return;
    ctx.globalAlpha = this.alpha;
    ctx.fillStyle = this.color;
    ctx.fillRect(
      Math.round(this.x - this.size / 2),
      Math.round(this.y - this.size / 2),
      this.size,
      this.size
    );
    ctx.globalAlpha = 1;
  }
}
