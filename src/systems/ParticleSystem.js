import { Pool } from '../utils/pool.js';
import { Particle } from '../entities/Particle.js';
import { randomRange, randomInt } from '../utils/math.js';

export class ParticleSystem {
  constructor() {
    this.pool = new Pool(() => new Particle(), 500);
  }

  emitDeath(x, y, color, count = 16) {
    for (let i = 0; i < count; i++) {
      const p = this.pool.obtain();
      if (!p) break;
      const angle = Math.random() * Math.PI * 2;
      const speed = randomRange(40, 140);
      const size = randomInt(2, 4);
      p.init(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed,
             color, size, randomRange(0.4, 0.8));
    }
  }

  emitMuzzleFlash(x, y, angle) {
    const spread = Math.PI / 6;
    for (let i = 0; i < 5; i++) {
      const p = this.pool.obtain();
      if (!p) break;
      const a = angle + (Math.random() - 0.5) * spread;
      const speed = randomRange(60, 180);
      p.init(x, y, Math.cos(a) * speed, Math.sin(a) * speed,
             '#ffff88', randomInt(1, 3), randomRange(0.1, 0.2));
    }
  }

  emitHit(x, y) {
    for (let i = 0; i < 6; i++) {
      const p = this.pool.obtain();
      if (!p) break;
      const angle = Math.random() * Math.PI * 2;
      const speed = randomRange(30, 80);
      p.init(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed,
             '#ffffff', 2, randomRange(0.15, 0.35));
    }
  }

  emitScoreFloat(x, y, text, color = '#ffdd44') {
    // Use a single "text particle" stored as extra data on a particle
    const p = this.pool.obtain();
    if (!p) return;
    p.init(x, y - 10, 0, -30, color, 4, 1.0);
    p.isText = true;
    p.text = text;
  }

  update(dt) {
    this.pool.forEach((p, i) => {
      p.update(dt);
      if (!p.alive) this.pool.release(p);
    });
  }

  render(ctx) {
    this.pool.forEach(p => {
      if (!p.alive) return;
      if (p.isText) {
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(p.text, Math.round(p.x), Math.round(p.y));
        ctx.restore();
      } else {
        p.render(ctx);
      }
    });
  }
}
