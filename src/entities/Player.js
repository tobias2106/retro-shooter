import { Entity } from './Entity.js';
import { clamp, angleBetween } from '../utils/math.js';

const SPEED = 160;
const MAX_HEALTH = 100;
const SHOOT_COOLDOWN = 0.18;
const INVINCIBILITY_DURATION = 1.2;
const BULLET_DAMAGE = 25;

export class Player extends Entity {
  constructor() {
    super(0, 0, 22, 22);
    this.health = MAX_HEALTH;
    this.maxHealth = MAX_HEALTH;
    this.shootCooldown = 0;
    this.invincibilityTimer = 0;
    this.animState = 'idle'; // idle | walk | shoot | die
    this.animTimer = 0;
    this.animFrame = 0;
    this.walkFrameTime = 0.15;
    this.dead = false;
    this.shootFlashTimer = 0;
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.health = MAX_HEALTH;
    this.shootCooldown = 0;
    this.invincibilityTimer = 0;
    this.animState = 'idle';
    this.animTimer = 0;
    this.animFrame = 0;
    this.dead = false;
    this.alive = true;
    this.shootFlashTimer = 0;
  }

  update(dt, input, mouseWorldPos, worldWidth, worldHeight) {
    if (this.dead) {
      this.animTimer += dt;
      if (this.animTimer > 0.15) {
        this.animTimer = 0;
        this.animFrame = Math.min(this.animFrame + 1, 1);
      }
      return;
    }

    // Timers
    this.shootCooldown = Math.max(0, this.shootCooldown - dt);
    this.invincibilityTimer = Math.max(0, this.invincibilityTimer - dt);
    this.shootFlashTimer = Math.max(0, this.shootFlashTimer - dt);

    // Movement
    let dx = 0, dy = 0;
    if (input.isKeyDown('ArrowLeft')  || input.isKeyDown('KeyA')) dx -= 1;
    if (input.isKeyDown('ArrowRight') || input.isKeyDown('KeyD')) dx += 1;
    if (input.isKeyDown('ArrowUp')    || input.isKeyDown('KeyW')) dy -= 1;
    if (input.isKeyDown('ArrowDown')  || input.isKeyDown('KeyS')) dy += 1;

    const len = Math.sqrt(dx * dx + dy * dy);
    if (len > 0) { dx /= len; dy /= len; }

    this.vx = dx * SPEED;
    this.vy = dy * SPEED;
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Clamp to world
    const hw = this.width / 2, hh = this.height / 2;
    this.x = clamp(this.x, hw, worldWidth - hw);
    this.y = clamp(this.y, hh, worldHeight - hh);

    // Facing toward mouse
    this.facing = angleBetween(this.x, this.y, mouseWorldPos.x, mouseWorldPos.y);

    // Animation
    const moving = dx !== 0 || dy !== 0;
    if (this.shootFlashTimer > 0) {
      this.animState = 'shoot';
    } else if (moving) {
      this.animState = 'walk';
      this.animTimer += dt;
      if (this.animTimer >= this.walkFrameTime) {
        this.animTimer = 0;
        this.animFrame = (this.animFrame + 1) % 2;
      }
    } else {
      this.animState = 'idle';
      this.animFrame = 0;
      this.animTimer = 0;
    }
  }

  canShoot() {
    return !this.dead && this.shootCooldown <= 0;
  }

  onShoot() {
    this.shootCooldown = SHOOT_COOLDOWN;
    this.shootFlashTimer = 0.1;
  }

  takeDamage(amount) {
    if (this.dead || this.invincibilityTimer > 0) return false;
    this.health -= amount;
    this.invincibilityTimer = INVINCIBILITY_DURATION;
    if (this.health <= 0) {
      this.health = 0;
      this.dead = true;
      this.alive = false;
      this.animState = 'die';
      this.animFrame = 0;
      this.animTimer = 0;
    }
    return true;
  }

  isInvincible() { return this.invincibilityTimer > 0; }

  getSpriteName(assets) {
    if (this.dead) {
      return `player_die${this.animFrame}`;
    }
    switch (this.animState) {
      case 'shoot': return 'player_shoot';
      case 'walk':  return `player_walk${this.animFrame}`;
      default:      return 'player_idle';
    }
  }

  render(ctx, assets) {
    if (this.invincibilityTimer > 0) {
      // Blink during invincibility
      if (Math.floor(this.invincibilityTimer * 10) % 2 === 0) return;
    }

    const key = this.getSpriteName(assets);
    const bmp = assets.get(key);
    if (!bmp) return;

    ctx.save();
    ctx.translate(Math.round(this.x), Math.round(this.y));
    ctx.rotate(this.facing - Math.PI / 2);
    ctx.drawImage(bmp, -bmp.width / 2, -bmp.height / 2);
    ctx.restore();
  }
}

export { BULLET_DAMAGE as PLAYER_BULLET_DAMAGE };
