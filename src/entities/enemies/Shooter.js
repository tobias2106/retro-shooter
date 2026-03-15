import { BaseEnemy } from './BaseEnemy.js';
import { angleBetween, distance } from '../../utils/math.js';

const PREFERRED_RANGE = 150;
const FIRE_COOLDOWN = 2.0;

export class Shooter extends BaseEnemy {
  constructor() {
    super(20, 20);
    this.health = 80;
    this.maxHealth = 80;
    this.speed = 50;
    this.scoreValue = 250;
    this.fireCooldown = FIRE_COOLDOWN * 0.5; // offset initial fire
    this.wantsToFire = false;
    this.fireAngle = 0;
    this.shootFlashTimer = 0;
  }

  resetState() {
    this.health = 80;
    this.maxHealth = 80;
    this.fireCooldown = FIRE_COOLDOWN * Math.random();
    this.wantsToFire = false;
    this.shootFlashTimer = 0;
  }

  update(dt, player) {
    if (this.isDead) {
      this.updateAnimation(dt);
      this.updateDeath(dt);
      return;
    }

    this.wantsToFire = false;
    const dist = distance(this.x, this.y, player.x, player.y);
    const angle = angleBetween(this.x, this.y, player.x, player.y);
    this.facing = angle;

    // Maintain preferred range
    if (dist < PREFERRED_RANGE - 20) {
      // Too close — back away
      this.vx = -Math.cos(angle) * this.speed;
      this.vy = -Math.sin(angle) * this.speed;
    } else if (dist > PREFERRED_RANGE + 20) {
      // Too far — move closer
      this.vx = Math.cos(angle) * this.speed * 0.6;
      this.vy = Math.sin(angle) * this.speed * 0.6;
    } else {
      this.vx = 0;
      this.vy = 0;
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Fire logic
    this.fireCooldown -= dt;
    this.shootFlashTimer = Math.max(0, this.shootFlashTimer - dt);
    if (this.fireCooldown <= 0 && dist < PREFERRED_RANGE + 80) {
      this.fireCooldown = FIRE_COOLDOWN;
      this.wantsToFire = true;
      this.fireAngle = angle;
      this.shootFlashTimer = 0.2;
    }

    this.updateAnimation(dt);
  }

  getAssetPrefix() { return 'shooter'; }
  getFrameCount() { return 1; }
  getWalkFrameName() { return this.shootFlashTimer > 0 ? 'shoot' : 'idle'; }
  getDeathFrameName() { return 'die0'; }
}
