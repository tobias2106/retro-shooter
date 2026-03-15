import { Entity } from '../Entity.js';

export class BaseEnemy extends Entity {
  constructor(width = 22, height = 22) {
    super(0, 0, width, height);
    this.health = 100;
    this.maxHealth = 100;
    this.speed = 60;
    this.scoreValue = 100;
    this.type = 'enemy';
    this.animFrame = 0;
    this.animTimer = 0;
    this.animFrameTime = 0.2;
    this.isDead = false;
    this.deathTimer = 0;
    this.deathDuration = 0.3;
    this.deathAnimFrame = 0;
    this.flashTimer = 0;
  }

  init(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.alive = true;
    this.isDead = false;
    this.deathTimer = 0;
    this.deathAnimFrame = 0;
    this.animFrame = 0;
    this.animTimer = 0;
    this.flashTimer = 0;
    this.resetState();
  }

  resetState() {}

  takeDamage(amount) {
    if (this.isDead) return false;
    this.health -= amount;
    this.flashTimer = 0.1;
    if (this.health <= 0) {
      this.health = 0;
      this.isDead = true;
      this.deathTimer = 0;
      return true; // killed
    }
    return false;
  }

  updateAnimation(dt) {
    this.animTimer += dt;
    if (this.animTimer >= this.animFrameTime) {
      this.animTimer = 0;
      this.animFrame = (this.animFrame + 1) % this.getFrameCount();
    }
    this.flashTimer = Math.max(0, this.flashTimer - dt);
  }

  updateDeath(dt) {
    this.deathTimer += dt;
    if (this.deathTimer >= this.deathDuration) {
      this.alive = false;
    }
  }

  getFrameCount() { return 2; }
  getWalkFrameName() { return `walk${this.animFrame}`; }
  getDeathFrameName() { return 'die0'; }
  getSpriteName() {
    return this.isDead ? this.getDeathFrameName() : this.getWalkFrameName();
  }
  getAssetPrefix() { return 'grunt'; }

  render(ctx, assets) {
    if (!this.alive) return;

    const key = `${this.getAssetPrefix()}_${this.getSpriteName()}`;
    const bmp = assets.get(key);
    if (!bmp) return;

    ctx.save();
    ctx.translate(Math.round(this.x), Math.round(this.y));
    ctx.rotate(this.facing - Math.PI / 2);

    if (this.flashTimer > 0) {
      ctx.globalAlpha = 0.5;
    }

    ctx.drawImage(bmp, -bmp.width / 2, -bmp.height / 2);
    ctx.globalAlpha = 1;
    ctx.restore();
  }
}
