import { Entity } from './Entity.js';

const BULLET_SPEED = 400;

export class Bullet extends Entity {
  constructor() {
    super(0, 0, 8, 8);
    this.owner = 'player'; // 'player' | 'enemy'
    this.dx = 0;
    this.dy = 0;
    this.damage = 25;
    this.alive = false;
    this.lifetime = 0;
    this.maxLifetime = 2.5;
  }

  reset() {
    this.alive = false;
    this.dx = 0;
    this.dy = 0;
    this.damage = 25;
    this.lifetime = 0;
  }

  init(x, y, angle, owner, damage) {
    this.x = x;
    this.y = y;
    this.dx = Math.cos(angle);
    this.dy = Math.sin(angle);
    this.owner = owner;
    this.damage = damage;
    this.alive = true;
    this.lifetime = 0;
    this.facing = angle;
  }

  update(dt) {
    if (!this.alive) return;
    this.x += this.dx * BULLET_SPEED * dt;
    this.y += this.dy * BULLET_SPEED * dt;
    this.lifetime += dt;
    if (this.lifetime >= this.maxLifetime) this.alive = false;
  }

  render(ctx, assets) {
    if (!this.alive) return;
    const key = this.owner === 'player' ? 'bullet_player_default' : 'bullet_enemy_default';
    const bmp = assets.get(key);
    if (bmp) {
      ctx.save();
      ctx.translate(Math.round(this.x), Math.round(this.y));
      ctx.rotate(this.facing);
      ctx.drawImage(bmp, -bmp.width / 2, -bmp.height / 2);
      ctx.restore();
    } else {
      // Fallback rect
      ctx.fillStyle = this.owner === 'player' ? '#00ffff' : '#ff4444';
      ctx.fillRect(this.x - 3, this.y - 3, 6, 6);
    }
  }
}
